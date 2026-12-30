import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import { getDeclaratorName, isFunctionNode, unwrapTypeExpression, type FunctionLike } from "../utils/ast.utils.js";

const DEFAULT_MAX = 3;

export interface Options {
  max?: number;
}

const isUseRefCallee = (callee: TSESTree.Expression): boolean => {
  if (callee.type === "Identifier") return callee.name === "useRef";
  return (
    callee.type === "MemberExpression" && callee.property.type === "Identifier" && callee.property.name === "useRef"
  );
};

const isUseRefDeclarator = (declarator: TSESTree.VariableDeclarator): boolean => {
  if (declarator.id.type !== "Identifier" || !declarator.init) return false;

  const init = unwrapTypeExpression(declarator.init);
  return init.type === "CallExpression" && isUseRefCallee(init.callee);
};

const isCurrentMember = (node: TSESTree.Node): node is TSESTree.MemberExpression =>
  node.type === "MemberExpression" &&
  !node.computed &&
  node.property.type === "Identifier" &&
  node.property.name === "current";

const isWriteTarget = (member: TSESTree.MemberExpression): boolean => {
  const { parent } = member;
  if (parent.type === "AssignmentExpression") return parent.left === member;
  return parent.type === "UpdateExpression";
};

const isCurrentWrite = (reference: TSESLint.Scope.Reference): boolean => {
  const { parent } = reference.identifier;
  return isCurrentMember(parent) && parent.object === reference.identifier && isWriteTarget(parent);
};

const findEnclosingFunction = (node: TSESTree.Node): FunctionLike | null => {
  let current = node.parent;
  while (current && !isFunctionNode(current)) {
    current = current.parent;
  }
  return current ?? null;
};

const getFunctionName = (fn: FunctionLike): string => {
  if (fn.type === "FunctionDeclaration" && fn.id) return fn.id.name;

  let current: TSESTree.Node | undefined = fn.parent;
  while (current?.type === "CallExpression") {
    current = current.parent;
  }
  return current?.type === "VariableDeclarator" ? (getDeclaratorName(current) ?? "anonymous") : "anonymous";
};

export default createRule<[Options], "tooManyMutableRefs">({
  name: "max-mutable-refs",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Limit the number of mutable `useRef` values (written through `.current`) in a single component or hook",
    },
    schema: [
      {
        type: "object",
        properties: {
          max: { type: "integer", minimum: 1 },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      tooManyMutableRefs:
        "'{{name}}' holds {{count}} mutable refs (max {{max}}) — move this state into a class instance (`useState(() => new X())`) or split it into dedicated hooks.",
    },
  },
  defaultOptions: [{}],
  create(context, [options]) {
    const max = options.max ?? DEFAULT_MAX;
    const mutableRefsByFunction = new Map<FunctionLike, TSESTree.VariableDeclarator[]>();

    const isMutableRef = (declarator: TSESTree.VariableDeclarator): boolean =>
      context.sourceCode
        .getDeclaredVariables(declarator)
        .some((variable) => variable.references.some((reference) => isCurrentWrite(reference)));

    const record = (declarator: TSESTree.VariableDeclarator): void => {
      const fn = findEnclosingFunction(declarator);
      if (!fn) return;

      mutableRefsByFunction.set(fn, [...(mutableRefsByFunction.get(fn) ?? []), declarator]);
    };

    const reportFunction = (fn: FunctionLike, declarators: TSESTree.VariableDeclarator[]): void => {
      if (declarators.length <= max) return;

      context.report({
        node: declarators[max],
        messageId: "tooManyMutableRefs",
        data: { name: getFunctionName(fn), count: declarators.length, max },
      });
    };

    return {
      VariableDeclarator(declarator) {
        if (isUseRefDeclarator(declarator) && isMutableRef(declarator)) record(declarator);
      },
      "Program:exit"() {
        mutableRefsByFunction.forEach((declarators, fn) => reportFunction(fn, declarators));
      },
    };
  },
});
