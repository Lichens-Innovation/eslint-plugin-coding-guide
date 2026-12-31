import type { TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import {
  collectModuleLevelFunctions,
  isComponent,
  isStyleName,
  type NamedFunction,
} from "../utils/component-file.utils.js";
import { getFileBasename, isTestFile, isTsxFile } from "../utils/file.utils.js";
import { functionReturnsJsx, isHookName, startsWithUppercase } from "../utils/react.utils.js";

const isHelper = ({ name, fn }: NamedFunction): boolean =>
  !startsWithUppercase(name) && !isHookName(name) && !isStyleName(name) && !functionReturnsJsx(fn);

const toUtilsFilename = (filename: string): string => getFileBasename(filename).replace(/\.tsx$/, ".utils.ts");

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
