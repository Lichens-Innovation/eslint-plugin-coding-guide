import type { TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";

const BOUNDARY_TYPES = new Set<string>([
  "Program",
  "VariableDeclarator",
  "PropertyDefinition",
  "AccessorProperty",
  "SwitchCase",
  "CatchClause",
  "StaticBlock",
  "Decorator",
  "ArrowFunctionExpression",
  "FunctionExpression",
]);

const isBoundary = (node: TSESTree.Node): boolean =>
  BOUNDARY_TYPES.has(node.type) || node.type.endsWith("Statement") || node.type.endsWith("Declaration");

const findExpressionRoot = (node: TSESTree.Node): TSESTree.Node => {
  let current = node;
  while (current.parent && !isBoundary(current.parent)) {
    current = current.parent;
  }
  return current;
};

export default createRule({
  name: "no-multiple-await-in-expression",
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow more than one `await` in a single expression, as in `(await a()) ?? (await b())`",
    },
    schema: [],
    messages: {
      multipleAwait:
        "Avoid several `await` in one expression — await each promise in its own statement, into a named variable.",
    },
  },
  defaultOptions: [],
  create(context) {
    const awaitCountByRoot = new Map<TSESTree.Node, number>();

    return {
      AwaitExpression(node) {
        const root = findExpressionRoot(node);
        const count = (awaitCountByRoot.get(root) ?? 0) + 1;
        awaitCountByRoot.set(root, count);
        if (count !== 2) return;

        context.report({ node, messageId: "multipleAwait" });
      },
    };
  },
});
