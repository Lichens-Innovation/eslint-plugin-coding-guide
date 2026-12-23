import type { TSESTree } from "@typescript-eslint/utils";

import {
  getChildNodes,
  isFunctionNode,
  isInlineFunction,
  isJsxNode,
  unwrapTypeExpression,
  type FunctionLike,
  type InlineFunction,
} from "./ast.utils.js";

const HOOK_NAME_RE = /^use[A-Z]/;

export const isHookName = (name: string): boolean => HOOK_NAME_RE.test(name);

export const startsWithUppercase = (name: string): boolean => /^[A-Z]/.test(name);

const yieldsJsx = (node?: TSESTree.Node | null): boolean => {
  if (!node) return false;

  const unwrapped = unwrapTypeExpression(node);
  switch (unwrapped.type) {
    case "ConditionalExpression":
      return yieldsJsx(unwrapped.consequent) || yieldsJsx(unwrapped.alternate);
    case "LogicalExpression":
      return yieldsJsx(unwrapped.left) || yieldsJsx(unwrapped.right);
    default:
      return isJsxNode(unwrapped);
  }
};

const containsJsxReturn = (node: TSESTree.Node): boolean => {
  if (node.type === "ReturnStatement") return yieldsJsx(node.argument);

  return getChildNodes(node).some((child) => !isFunctionNode(child) && containsJsxReturn(child));
};

export const functionReturnsJsx = (fn?: FunctionLike | null): boolean => {
  if (!fn) return false;
  if (fn.body.type !== "BlockStatement") return yieldsJsx(fn.body);

  return containsJsxReturn(fn.body);
};

// HOCs that take the component function as first argument: memo, forwardRef (react) and observer (mobx-react-lite). habit-hooks-disable non-essential-comment
const COMPONENT_WRAPPER_NAMES = new Set(["memo", "forwardRef", "observer"]);

const getCalleeName = (callee: TSESTree.Expression): string | undefined => {
  if (callee.type === "Identifier") return callee.name;
  if (callee.type === "MemberExpression" && callee.property.type === "Identifier") return callee.property.name;
  return undefined;
};

const isComponentWrapperCall = (node: TSESTree.Node): node is TSESTree.CallExpression =>
  node.type === "CallExpression" && COMPONENT_WRAPPER_NAMES.has(getCalleeName(node.callee) ?? "");

export const unwrapComponentFunction = (node?: TSESTree.Node | null): InlineFunction | null => {
  if (!node) return null;
  if (isInlineFunction(node)) return node;
  if (!isComponentWrapperCall(node)) return null;

  const [firstArgument] = node.arguments;
  return firstArgument ? unwrapComponentFunction(firstArgument) : null;
};
