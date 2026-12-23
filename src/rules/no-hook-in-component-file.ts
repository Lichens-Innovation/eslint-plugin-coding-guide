import type { TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import { collectModuleLevelFunctions, isComponent } from "../utils/component-file.utils.js";
import { isTestFile, isTsxFile } from "../utils/file.utils.js";
import { isHookName } from "../utils/react.utils.js";

const toHookFilename = (hookName: string): string =>
  `${hookName
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()}.ts`;

export default createRule({
  name: "no-hook-in-component-file",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow module-level custom hooks in a component .tsx file — move each one to its own use-*.ts file",
    },
    schema: [],
    messages: {
      moveHook:
        "'{{name}}' is a hook declared in a component file — move it to '{{hookFile}}' so it can be reused and tested on its own.",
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

        for (const { name, node } of functions.filter((fn) => isHookName(fn.name))) {
          context.report({ node, messageId: "moveHook", data: { name, hookFile: toHookFilename(name) } });
        }
      },
    };
  },
});
