import type { TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import { unwrapTypeExpression } from "../utils/ast.utils.js";

const DEFAULT_MAX_OPERANDS = 2;

interface Options {
  maxOperands?: number;
}

interface ChainSummary {
  operators: Set<TSESTree.LogicalExpression["operator"]>;
  count: number;
}

const unwrapOperand = (node: TSESTree.Node): TSESTree.Node => {
  const unwrapped = unwrapTypeExpression(node);
  if (unwrapped.type === "UnaryExpression" && unwrapped.operator === "!") return unwrapOperand(unwrapped.argument);
  if (unwrapped.type === "AwaitExpression") return unwrapOperand(unwrapped.argument);
  return unwrapped;
};

const isLogicalExpression = (node?: TSESTree.Node | null): node is TSESTree.LogicalExpression =>
  node?.type === "LogicalExpression";

const isNestedInLogicalChain = (node: TSESTree.LogicalExpression): boolean => {
  let parent: TSESTree.Node | undefined = node.parent;

  while (parent && unwrapOperand(parent) !== parent) {
    parent = parent.parent;
  }

  return isLogicalExpression(parent);
};

const summarizeChain = (node: TSESTree.Node): ChainSummary => {
  const operand = unwrapOperand(node);
  if (!isLogicalExpression(operand)) return { operators: new Set(), count: 1 };

  const left = summarizeChain(operand.left);
  const right = summarizeChain(operand.right);

  return {
    operators: new Set([operand.operator, ...left.operators, ...right.operators]),
    count: left.count + right.count,
  };
};

const formatOperators = (operators: Set<string>): string => {
  const quoted = [...operators].toSorted().map((operator) => `\`${operator}\``);
  const last = quoted.pop();
  return `${quoted.join(", ")} and ${last}`;
};

export default createRule<[Options], "mixedLogicalChain">({
  name: "no-mixed-logical-chain",
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow expressions mixing `&&`, `||` and `??` — name each condition or use early returns",
    },
    schema: [
      {
        type: "object",
        properties: {
          maxOperands: { type: "integer", minimum: 2 },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      mixedLogicalChain:
        "Expression mixes {{operators}} across {{count}} conditions — name each condition or use early returns.",
    },
  },
  defaultOptions: [{}],
  create(context, [options]) {
    const maxOperands = options.maxOperands ?? DEFAULT_MAX_OPERANDS;

    return {
      LogicalExpression(node) {
        if (isNestedInLogicalChain(node)) return;

        const { operators, count } = summarizeChain(node);
        if (operators.size < 2 || count <= maxOperands) return;

        context.report({
          node,
          messageId: "mixedLogicalChain",
          data: { operators: formatOperators(operators), count },
        });
      },
    };
  },
});
