import { isBlank } from "@lichens-innovation/ts-common";
import type { TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import { isInlineFunction, type FunctionLike } from "../utils/ast.utils.js";
import { isTestFile, isTsxFile } from "../utils/file.utils.js";
import { functionReturnsJsx, isHookName, unwrapComponentFunction } from "../utils/react.utils.js";

interface NamedFunction {
  name: string;
  node: TSESTree.Node;
  fn: FunctionLike;
}

const isPascalCase = (name: string): boolean => /^[A-Z]/.test(name);

// Style factories (createStyles) are component styling, not helper logic; impure helpers still move out. habit-hooks-disable non-essential-comment
const STYLE_FACTORY_NAME_RE = /Styles$/;

const isComponent = ({ name, fn }: NamedFunction): boolean => isPascalCase(name) && functionReturnsJsx(fn);

const isHelper = ({ name, fn }: NamedFunction): boolean =>
  !isPascalCase(name) && !isHookName(name) && !STYLE_FACTORY_NAME_RE.test(name) && !functionReturnsJsx(fn);

const fromVariableDeclaration = (declaration: TSESTree.VariableDeclaration): NamedFunction[] =>
  declaration.declarations.flatMap((declarator) => {
    if (declarator.id.type !== "Identifier") return [];
    const fn = isInlineFunction(declarator.init) ? declarator.init : unwrapComponentFunction(declarator.init);
    return fn ? [{ name: declarator.id.name, node: declarator, fn }] : [];
  });

const fromDeclaration = (declaration?: TSESTree.Node | null): NamedFunction[] => {
  if (declaration?.type === "FunctionDeclaration") {
    const name = declaration.id?.name;
    return isBlank(name) ? [] : [{ name, node: declaration, fn: declaration }];
  }
  if (declaration?.type === "VariableDeclaration") return fromVariableDeclaration(declaration);
  return [];
};

const unwrapExport = (statement: TSESTree.ProgramStatement): TSESTree.Node | null => {
  if (statement.type === "ExportNamedDeclaration" || statement.type === "ExportDefaultDeclaration") {
    return statement.declaration;
  }
  return statement;
};

const collectModuleLevelFunctions = (programBody: readonly TSESTree.ProgramStatement[]): NamedFunction[] =>
  programBody.flatMap((statement) => fromDeclaration(unwrapExport(statement)));

const toUtilsFilename = (filename: string): string => {
  const basename = filename.split(/[\\/]/).pop() ?? filename;
  return basename.replace(/\.tsx$/, ".utils.ts");
};

export default createRule({
  name: "no-helper-in-component-file",
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow module-level helper functions in a component .tsx file — move them to a .utils.ts file",
    },
    schema: [],
    messages: {
      moveHelper:
        "'{{name}}' is a helper, not a component or hook — move it (and its types) to '{{utilsFile}}' and unit-test it there.",
    },
  },
  defaultOptions: [],
  create(context) {
    return {
      "Program:exit"(program: TSESTree.Program) {
        const { filename } = context;
        if (!isTsxFile(filename) || isTestFile(filename)) return;

        const functions = collectModuleLevelFunctions(program.body);
        if (!functions.some(isComponent)) return;

        const utilsFile = toUtilsFilename(filename);
        for (const { name, node } of functions.filter(isHelper)) {
          context.report({ node, messageId: "moveHelper", data: { name, utilsFile } });
        }
      },
    };
  },
});
