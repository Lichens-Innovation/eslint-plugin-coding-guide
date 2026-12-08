import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import { isIdentifierCall, isInlineFunction, type InlineFunction } from "../utils/ast.utils.js";

const EFFECT_HOOK_NAMES = ["useEffect", "useLayoutEffect"];

const CLEANUP_NAME = "onUnmount";

type MessageId = "nameUnmountCleanup";

interface AnonymousCleanup {
  cleanup: InlineFunction;
  replaced: TSESTree.Node;
}

const isEffectHookCall = (node: TSESTree.CallExpression): boolean =>
  EFFECT_HOOK_NAMES.some((name) => isIdentifierCall({ node, name }));

const hasEmptyDeps = (node: TSESTree.CallExpression): boolean => {
  const deps = node.arguments[1];
  return deps?.type === "ArrayExpression" && deps.elements.length === 0;
};

const findAnonymousCleanup = (callback: InlineFunction): AnonymousCleanup | null => {
  if (isInlineFunction(callback.body)) return { cleanup: callback.body, replaced: callback.body };
  if (callback.body.type !== "BlockStatement" || callback.body.body.length !== 1) return null;

  const [statement] = callback.body.body;
  if (statement?.type !== "ReturnStatement" || !isInlineFunction(statement.argument)) return null;

  return { cleanup: statement.argument, replaced: statement };
};

interface BuildFixArgs {
  sourceCode: Readonly<TSESLint.SourceCode>;
  anonymousCleanup: AnonymousCleanup;
}

const isParenthesized = (sourceCode: Readonly<TSESLint.SourceCode>, node: TSESTree.Node): boolean =>
  sourceCode.getTokenBefore(node)?.value === "(" && sourceCode.getTokenAfter(node)?.value === ")";

const getConciseBodyRange = (sourceCode: Readonly<TSESLint.SourceCode>, body: TSESTree.Node): TSESLint.AST.Range => {
  if (!isParenthesized(sourceCode, body)) return body.range;

  const openParen = sourceCode.getTokenBefore(body);
  const closeParen = sourceCode.getTokenAfter(body);
  return [openParen?.range[0] ?? body.range[0], closeParen?.range[1] ?? body.range[1]];
};

const getLeadingIndent = (sourceCode: Readonly<TSESLint.SourceCode>, node: TSESTree.Node): string => {
  const line = sourceCode.lines[node.loc.start.line - 1] ?? "";
  return line.slice(0, node.loc.start.column).replace(/\S/g, " ");
};

const buildFix = ({ sourceCode, anonymousCleanup }: BuildFixArgs): TSESLint.ReportFixFunction | null => {
  const { cleanup, replaced } = anonymousCleanup;
  const cleanupText = sourceCode.getText(cleanup);
  if (new RegExp(`\\b${CLEANUP_NAME}\\b`).test(cleanupText)) return null;
  if (sourceCode.getCommentsInside(replaced).length > sourceCode.getCommentsInside(cleanup).length) return null;

  const declaration = `const ${CLEANUP_NAME} = ${cleanupText};`;
  const returnStatement = `return ${CLEANUP_NAME};`;

  if (replaced.type === "ReturnStatement") {
    const indent = getLeadingIndent(sourceCode, replaced);
    return (fixer) => fixer.replaceText(replaced, `${declaration}\n${indent}${returnStatement}`);
  }

  const range = getConciseBodyRange(sourceCode, replaced);
  return (fixer) => fixer.replaceTextRange(range, `{\n${declaration}\n${returnStatement}\n}`);
};

export default createRule<[], MessageId>({
  name: "require-named-unmount-cleanup",
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: {
      description: `Require an unmount-only effect to return a cleanup named \`${CLEANUP_NAME}\` instead of an anonymous function`,
    },
    schema: [],
    messages: {
      nameUnmountCleanup: `This effect only runs a cleanup on unmount — name it: \`const ${CLEANUP_NAME} = () => { … }; return ${CLEANUP_NAME};\`.`,
    },
  },
  defaultOptions: [],
  create(context) {
    return {
      CallExpression(node) {
        if (!isEffectHookCall(node) || !hasEmptyDeps(node)) return;

        const [callback] = node.arguments;
        if (!isInlineFunction(callback) || callback.async) return;

        const anonymousCleanup = findAnonymousCleanup(callback);
        if (!anonymousCleanup) return;

        const fix = buildFix({ sourceCode: context.sourceCode, anonymousCleanup });
        context.report({ node, messageId: "nameUnmountCleanup", ...(fix && { fix }) });
      },
    };
  },
});
