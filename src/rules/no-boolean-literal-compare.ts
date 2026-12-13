import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import {
  createTypeResolver,
  hasNullishMember,
  isBooleanishType,
  isResolvedType,
  type TypeResolver,
} from "../utils/type.utils.js";

const COMPARISON_OPERATORS = ["===", "!==", "==", "!="];
const INEQUALITY_OPERATORS = ["!==", "!="];
const SELF_DELIMITED_TYPES = ["Identifier", "MemberExpression", "ChainExpression", "CallExpression", "ThisExpression"];

type BooleanLiteral = TSESTree.BooleanLiteral;

const isBooleanLiteral = (node: TSESTree.Node): node is BooleanLiteral =>
  node.type === "Literal" && typeof node.value === "boolean";

interface BooleanComparison {
  operand: TSESTree.Expression;
  literal: BooleanLiteral;
}

const getBooleanComparison = (node: TSESTree.BinaryExpression): BooleanComparison | undefined => {
  const { left, right } = node;
  if (left.type === "PrivateIdentifier") return undefined;
  if (isBooleanLiteral(right) && !isBooleanLiteral(left)) return { operand: left, literal: right };
  if (isBooleanLiteral(left) && !isBooleanLiteral(right)) return { operand: right, literal: left };
  return undefined;
};

const TEST_OWNER_TYPES = ["IfStatement", "WhileStatement", "DoWhileStatement", "ForStatement", "ConditionalExpression"];

const isTestOf = (owner: TSESTree.Node, node: TSESTree.Node): boolean =>
  TEST_OWNER_TYPES.includes(owner.type) && "test" in owner && owner.test === node;

/** True when only the truthiness of the node matters (condition, `!` operand, or `&&`/`||` chain inside one). habit-hooks-disable non-essential-comment */
const isInConditionPosition = (node: TSESTree.Node): boolean => {
  const { parent } = node;
  if (!parent) return false;
  if (parent.type === "UnaryExpression" && parent.operator === "!") return true;
  if (parent.type === "LogicalExpression" && parent.operator !== "??") return isInConditionPosition(parent);
  return isTestOf(parent, node);
};

interface IsSafeToSimplifyArgs {
  getTypeAtNode: TypeResolver;
  comparison: BooleanComparison;
  isTruthyCheck: boolean;
  node: TSESTree.BinaryExpression;
}

// Nullable booleans: `=== false` / `!== false` differ from `!x` / `x`, and `=== true` → `x` widens a value to `boolean | undefined`, so it is only reported where just truthiness matters. habit-hooks-disable non-essential-comment
const isSafeToSimplify = ({ getTypeAtNode, comparison, isTruthyCheck, node }: IsSafeToSimplifyArgs): boolean => {
  const type = getTypeAtNode(comparison.operand);
  if (!isResolvedType(type) || !isBooleanishType(type)) return false;
  if (!hasNullishMember(type)) return true;
  if (!comparison.literal.value) return false;
  return !isTruthyCheck || isInConditionPosition(node);
};

interface FixTextArgs {
  sourceCode: Readonly<TSESLint.SourceCode>;
  operand: TSESTree.Expression;
  isTruthyCheck: boolean;
}

const getFixText = ({ sourceCode, operand, isTruthyCheck }: FixTextArgs): string => {
  const text = sourceCode.getText(operand);
  const safeText = SELF_DELIMITED_TYPES.includes(operand.type) ? text : `(${text})`;
  return isTruthyCheck ? safeText : `!${safeText}`;
};

export default createRule({
  name: "no-boolean-literal-compare",
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: {
      description: "Disallow comparing a boolean to `true`/`false` — use the value or its negation directly",
    },
    schema: [],
    messages: {
      preferTruthy: "Comparing a boolean to a literal — use `{{expr}}` directly.",
      preferFalsy: "Comparing a boolean to a literal — use `!{{expr}}` instead.",
    },
  },
  defaultOptions: [],
  create(context) {
    const sourceCode = context.sourceCode;
    const getTypeAtNode = createTypeResolver(sourceCode);

    return {
      BinaryExpression(node) {
        if (!COMPARISON_OPERATORS.includes(node.operator)) return;

        const comparison = getBooleanComparison(node);
        if (!comparison) return;

        const isInequality = INEQUALITY_OPERATORS.includes(node.operator);
        const isTruthyCheck = comparison.literal.value !== isInequality;
        if (!isSafeToSimplify({ getTypeAtNode, comparison, isTruthyCheck, node })) return;

        const { operand } = comparison;

        context.report({
          node,
          messageId: isTruthyCheck ? "preferTruthy" : "preferFalsy",
          data: { expr: sourceCode.getText(operand) },
          fix: (fixer) => fixer.replaceText(node, getFixText({ sourceCode, operand, isTruthyCheck })),
        });
      },
    };
  },
});
