import type { TSESTree } from "@typescript-eslint/utils";

import { createRule } from "../create-rule.js";
import {
  collectModuleLevelFunctions,
  isComponent,
  isStyleName,
  type NamedFunction,
} from "../utils/component-file.utils.js";
import { isTestFile, isTsxFile } from "../utils/file.utils.js";
import { isHookName } from "../utils/react.utils.js";

const toHookFilename = (hookName: string): string =>
  `${hookName
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()}.ts`;

const contains = (outer: TSESTree.Node, inner: TSESTree.Node): boolean =>
  outer.range[0] <= inner.range[0] && inner.range[1] <= outer.range[1];

export default createRule({
  name: "no-hook-in-component-file",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow module-level custom hooks in a component .tsx file — move each one to its own use-*.ts file (style hooks stay, below their component)",
    },
    schema: [],
    messages: {
      moveHook:
        "'{{name}}' is a hook declared in a component file — move it to '{{hookFile}}' so it can be reused and tested on its own.",
      styleHookBelowComponent:
        "'{{name}}' is declared above '{{component}}' — move it below the component so the file reads rendering first, styling last.",
    },
  },
  defaultOptions: [],
  create(context) {
    // The last component calling the hook, so the hook sits below every caller; the first component when none calls it directly. habit-hooks-disable non-essential-comment
    const findOwnerComponent = (hook: NamedFunction, components: NamedFunction[]): NamedFunction | undefined => {
      const variable = context.sourceCode.getDeclaredVariables(hook.node).find(({ name }) => name === hook.name);
      const references = variable?.references ?? [];
      const callers = components.filter((component) =>
        references.some(({ identifier }) => contains(component.node, identifier))
      );
      return callers.at(-1) ?? components[0];
    };

    return {
      "Program:exit"(program: TSESTree.Program) {
        const { filename } = context;
        if (!isTsxFile(filename) || isTestFile(filename)) return;

        const functions = collectModuleLevelFunctions(program.body);
        const components = functions.filter(isComponent);
        if (components.length === 0) return;

        for (const hook of functions.filter((fn) => isHookName(fn.name))) {
          const { name, node } = hook;
          if (!isStyleName(name)) {
            context.report({ node, messageId: "moveHook", data: { name, hookFile: toHookFilename(name) } });
            continue;
          }

          const owner = findOwnerComponent(hook, components);
          if (owner && node.range[0] < owner.node.range[0]) {
            context.report({ node, messageId: "styleHookBelowComponent", data: { name, component: owner.name } });
          }
        }
      },
    };
  },
});
