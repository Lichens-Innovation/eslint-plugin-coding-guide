import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import { getRootIdentifierName } from "../utils/ast.utils.js";
import { isTestFile, toPosixPath } from "../utils/file.utils.js";

const TEST_SUFFIX_RE = /\.(test|spec)\.[cm]?[jt]sx?$/;
const TEST_FUNCTIONS = new Set(["it", "test"]);
const DESCRIBE_FUNCTION = "describe";

type TopLevelCall = TSESTree.ExpressionStatement & { expression: TSESTree.CallExpression };

interface StaticTitle {
  node: TSESTree.StringLiteral | TSESTree.TemplateLiteral;
  value: string;
}

interface TopLevelCalls {
  describes: TopLevelCall[];
  tests: TopLevelCall[];
}

interface TitleFixArgs {
  sourceCode: Readonly<TSESLint.SourceCode>;
  title: StaticTitle;
  expected: string;
}

const toExpectedTitle = (filename: string): string =>
  (toPosixPath(filename).split("/").pop() ?? "").replace(TEST_SUFFIX_RE, "");

const isTopLevelCall = (statement: TSESTree.ProgramStatement): statement is TopLevelCall =>
  statement.type === "ExpressionStatement" && statement.expression.type === "CallExpression";

const getCalleeRoot = (statement: TopLevelCall): string => getRootIdentifierName(statement.expression.callee) ?? "";

const groupTopLevelCalls = (program: TSESTree.Program): TopLevelCalls => {
  const calls = program.body.filter(isTopLevelCall);

  return {
    describes: calls.filter((call) => getCalleeRoot(call) === DESCRIBE_FUNCTION),
    tests: calls.filter((call) => TEST_FUNCTIONS.has(getCalleeRoot(call))),
  };
};

const getStaticTitle = (node?: TSESTree.CallExpressionArgument): StaticTitle | null => {
  if (node?.type === "Literal" && typeof node.value === "string") {
    return { node: node as TSESTree.StringLiteral, value: node.value };
  }
  if (node?.type === "TemplateLiteral" && node.expressions.length === 0) {
    return { node, value: node.quasis[0].value.cooked ?? "" };
  }
  return null;
};

const toQuotedTitle = ({ sourceCode, title, expected }: TitleFixArgs): string => {
  const quote = sourceCode.getText(title.node).charAt(0);

  return `${quote}${expected}${quote}`;
};

const buildTitleFix =
  (args: TitleFixArgs): TSESLint.ReportFixFunction =>
  (fixer) =>
    fixer.replaceText(args.title.node, toQuotedTitle(args));

export default createRule({
  name: "require-filename-describe",
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: {
      description: "Require a single top-level `describe` named after the test file, wrapping the whole file",
    },
    schema: [],
    messages: {
      missingDescribe: 'Wrap this test file in a single top-level `describe("{{expected}}", () => { ... })`.',
      multipleDescribes:
        'Only one top-level `describe` is allowed — nest this block inside `describe("{{expected}}", ...)`.',
      testOutsideDescribe: 'Move this test inside the top-level `describe("{{expected}}", ...)`.',
      wrongTitle: 'The top-level `describe` must be named after the file: "{{expected}}".',
    },
  },
  defaultOptions: [],
  create(context) {
    if (!isTestFile(context.filename)) return {};

    const { sourceCode } = context;
    const expected = toExpectedTitle(context.filename);
    const data = { expected };

    const checkTitle = (describeCall: TSESTree.CallExpression): void => {
      const titleArg = describeCall.arguments[0];
      const title = getStaticTitle(titleArg);
      if (title?.value === expected) return;

      context.report({
        node: titleArg ?? describeCall,
        messageId: "wrongTitle",
        data,
        fix: title ? buildTitleFix({ sourceCode, title, expected }) : null,
      });
    };

    return {
      Program(program) {
        const { describes, tests } = groupTopLevelCalls(program);

        tests.forEach((call) => context.report({ node: call, messageId: "testOutsideDescribe", data }));

        const [wrapper, ...extras] = describes;
        if (!wrapper) {
          context.report({ node: program, loc: { line: 1, column: 0 }, messageId: "missingDescribe", data });
          return;
        }

        checkTitle(wrapper.expression);
        extras.forEach((call) => context.report({ node: call, messageId: "multipleDescribes", data }));
      },
    };
  },
});
