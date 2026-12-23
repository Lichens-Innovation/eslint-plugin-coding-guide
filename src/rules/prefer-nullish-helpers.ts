import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import { flattenLogicalChain, isNullLiteral, isNullOrUndefined } from "../utils/ast.utils.js";
import {
  createTypeResolver,
  hasNullMember,
  hasUndefinedMember,
  isResolvedType,
  type TypeResolver,
} from "../utils/type.utils.js";

type MessageId = "preferNotNullish" | "preferNullish" | "preferIsNotNullishSingle" | "preferIsNullishSingle";
type ComparisonOperator = "!==" | "===";
type LogicalOperator = "&&" | "||";

interface PairKind {
  operator: ComparisonOperator;
  logicalOperator: LogicalOperator;
  messageId: MessageId;
}

const PAIR_KINDS: PairKind[] = [
  { operator: "!==", logicalOperator: "&&", messageId: "preferNotNullish" },
  { operator: "===", logicalOperator: "||", messageId: "preferNullish" },
];

const LOGICAL_OPERATORS: LogicalOperator[] = ["&&", "||"];

interface NullishComparison {
  node: TSESTree.BinaryExpression;
  subject: TSESTree.Expression;
  literal: TSESTree.Expression;
}

const getNullishComparison = (node: TSESTree.Node): NullishComparison | undefined => {
  if (node.type !== "BinaryExpression") return undefined;
  if (node.operator !== "===" && node.operator !== "!==") return undefined;
  const { left, right } = node;
  if (isNullOrUndefined(right) && !isNullOrUndefined(left)) return { node, subject: left, literal: right };
  if (isNullOrUndefined(left) && !isNullOrUndefined(right)) return { node, subject: right, literal: left };
  return undefined;
};

interface RuleState {
  context: Readonly<TSESLint.RuleContext<MessageId, []>>;
  sourceCode: Readonly<TSESLint.SourceCode>;
  getTypeAtNode: TypeResolver;
  pairedComparisons: Set<TSESTree.Node>;
}

interface PairCandidateArgs {
  state: RuleState;
  first?: NullishComparison;
  second?: NullishComparison;
}

const isMatchingPair = ({ state, first, second }: PairCandidateArgs): boolean =>
  !!first &&
  !!second &&
  isNullLiteral(first.literal) !== isNullLiteral(second.literal) &&
  state.sourceCode.getText(first.subject) === state.sourceCode.getText(second.subject);

interface CheckChainArgs {
  state: RuleState;
  node: TSESTree.LogicalExpression;
  kind: PairKind;
}

const isNestedInSameChain = ({ node, kind }: Omit<CheckChainArgs, "state">): boolean =>
  node.parent.type === "LogicalExpression" && node.parent.operator === kind.logicalOperator;

const getChainComparisons = ({ node, kind }: Omit<CheckChainArgs, "state">): (NullishComparison | undefined)[] =>
  flattenLogicalChain({ node, operator: kind.logicalOperator }).map((operand) => {
    const comparison = getNullishComparison(operand);
    return comparison?.node.operator === kind.operator ? comparison : undefined;
  });

const checkChainForPairs = ({ state, node, kind }: CheckChainArgs): void => {
  if (node.operator !== kind.logicalOperator || isNestedInSameChain({ node, kind })) return;

  const comparisons = getChainComparisons({ node, kind });
  comparisons.forEach((first, index) => {
    const second = comparisons[index + 1];
    if (!first || !second || !isMatchingPair({ state, first, second })) return;
    if (state.pairedComparisons.has(first.node)) return;

    state.pairedComparisons.add(first.node).add(second.node);
    state.context.report({
      node,
      loc: { start: first.node.loc.start, end: second.node.loc.end },
      messageId: kind.messageId,
      data: { expr: state.sourceCode.getText(first.subject) },
    });
  });
};

interface ComparisonArgs {
  state: RuleState;
  comparison: NullishComparison;
}

/** A single `=== undefined` (or `=== null`) only matches `isNullish` when the other nullish value is impossible. habit-hooks-disable non-essential-comment */
const isSingleComparisonEquivalent = ({ state, comparison }: ComparisonArgs): boolean => {
  const type = state.getTypeAtNode(comparison.subject);
  if (!isResolvedType(type)) return false;
  return isNullLiteral(comparison.literal) ? !hasUndefinedMember(type) : !hasNullMember(type);
};

const getTopLogicalExpression = (node: TSESTree.Node): TSESTree.Expression | undefined => {
  let top: TSESTree.Node = node;
  while (top.parent?.type === "LogicalExpression") top = top.parent;
  return top.type === "LogicalExpression" ? top : undefined;
};

interface IsTypeofCheckArgs {
  state: RuleState;
  node: TSESTree.Node;
  subjectText: string;
}

const isTypeofCheckOn = ({ state, node, subjectText }: IsTypeofCheckArgs): boolean =>
  node.type === "BinaryExpression" &&
  [node.left, node.right].some(
    (side) =>
      side.type === "UnaryExpression" &&
      side.operator === "typeof" &&
      state.sourceCode.getText(side.argument) === subjectText
  );

/** `typeof value === "object" && value !== null` is the idiomatic `unknown` narrowing — left alone. habit-hooks-disable non-essential-comment */
const isGuardedByTypeof = ({ state, comparison }: ComparisonArgs): boolean => {
  const top = getTopLogicalExpression(comparison.node);
  if (!top) return false;

  const subjectText = state.sourceCode.getText(comparison.subject);
  return LOGICAL_OPERATORS.flatMap((operator) => flattenLogicalChain({ node: top, operator })).some((node) =>
    isTypeofCheckOn({ state, node, subjectText })
  );
};

interface CheckSingleArgs {
  state: RuleState;
  node: TSESTree.BinaryExpression;
}

const checkSingleComparison = ({ state, node }: CheckSingleArgs): void => {
  if (state.pairedComparisons.has(node)) return;

  const comparison = getNullishComparison(node);
  if (!comparison || !isSingleComparisonEquivalent({ state, comparison })) return;
  if (isGuardedByTypeof({ state, comparison })) return;

  state.context.report({
    node,
    messageId: node.operator === "===" ? "preferIsNullishSingle" : "preferIsNotNullishSingle",
    data: {
      expr: state.sourceCode.getText(comparison.subject),
      literal: state.sourceCode.getText(comparison.literal),
    },
  });
};

export default createRule({
  name: "prefer-nullish-helpers",
  meta: {
    type: "suggestion",
    docs: {
      description: "Prefer isNullish/!isNullish over manual comparisons to null and undefined",
    },
    schema: [],
    messages: {
      preferNotNullish: "Manual `!== null && !== undefined` pair — use `!isNullish({{expr}})` instead.",
      preferNullish: "Manual `=== null || === undefined` pair — use `isNullish({{expr}})` instead.",
      preferIsNotNullishSingle: "Manual `!== {{literal}}` check — use `!isNullish({{expr}})` instead.",
      preferIsNullishSingle: "Manual `=== {{literal}}` check — use `isNullish({{expr}})` instead.",
    },
  },
  defaultOptions: [],
  create(context) {
    const sourceCode = context.sourceCode;
    const state: RuleState = {
      context,
      sourceCode,
      getTypeAtNode: createTypeResolver(sourceCode),
      pairedComparisons: new Set(),
    };

    return {
      LogicalExpression: (node) => PAIR_KINDS.forEach((kind) => checkChainForPairs({ state, node, kind })),
      BinaryExpression: (node) => checkSingleComparison({ state, node }),
    };
  },
});
