import { isBlank } from "@lichens-innovation/ts-common";
import type { TSESTree } from "@typescript-eslint/utils";

import { isInlineFunction, type FunctionLike } from "./ast.utils.js";
import { functionReturnsJsx, unwrapComponentFunction } from "./react.utils.js";

export interface NamedFunction {
  name: string;
  node: TSESTree.Node;
  fn: FunctionLike;
}

export const isPascalCase = (name: string): boolean => /^[A-Z]/.test(name);

export const isComponent = ({ name, fn }: NamedFunction): boolean => isPascalCase(name) && functionReturnsJsx(fn);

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
  switch (statement.type) {
    case "ExportNamedDeclaration":
    case "ExportDefaultDeclaration":
      return statement.declaration;
    default:
      return statement;
  }
};

export const collectModuleLevelFunctions = (programBody: readonly TSESTree.ProgramStatement[]): NamedFunction[] =>
  programBody.flatMap((statement) => fromDeclaration(unwrapExport(statement)));

export const getFileBasename = (filename: string): string => filename.split(/[\\/]/).pop() ?? filename;
