import { describe } from "vitest";

import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "./no-boolean-literal-compare.js";

const typedRuleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      projectService: { allowDefaultProject: ["*.ts"] },
      tsconfigRootDir: import.meta.dirname,
    },
  },
});

describe("no-boolean-literal-compare", () => {
  typedRuleTester.run("no-boolean-literal-compare", rule, {
    valid: [
      { code: `declare const isAccepted: boolean; if (isAccepted) doSomething();` },
      { code: `declare const isAccepted: boolean | undefined; if (isAccepted === false) doSomething();` },
      { code: `declare const isAccepted: boolean | null; if (isAccepted !== false) doSomething();` },
      { code: `declare const result: true | Error; if (result !== true) doSomething();` },
      { code: `declare const value: unknown; const isOn = value === true;` },
      { code: `declare const value: any; const isOn = value === true;` },
      { code: `declare const count: number; if (count === 1) doSomething();` },
      { code: `const read = <T,>(value: T) => value === true;` },
      { code: `declare const loading: boolean | undefined; const hasAddon = loading === true;` },
      {
        code: `declare const icon: string | undefined; declare const loading: boolean | undefined; const hasAddon = !!icon || loading === true;`,
      },
      { code: `declare const flag: boolean | undefined; const value = flag ?? flag === true;` },
    ],
    invalid: [
      {
        code: `declare const isAccepted: boolean; if (isAccepted === true) doSomething();`,
        output: `declare const isAccepted: boolean; if (isAccepted) doSomething();`,
        errors: [{ messageId: "preferTruthy", data: { expr: "isAccepted" } }],
      },
      {
        code: `declare const isAccepted: boolean | undefined; if (isAccepted === true) doSomething();`,
        output: `declare const isAccepted: boolean | undefined; if (isAccepted) doSomething();`,
        errors: [{ messageId: "preferTruthy", data: { expr: "isAccepted" } }],
      },
      {
        code: `declare const data: { isDefault?: boolean }; const isKept = data.isDefault !== true;`,
        output: `declare const data: { isDefault?: boolean }; const isKept = !data.isDefault;`,
        errors: [{ messageId: "preferFalsy", data: { expr: "data.isDefault" } }],
      },
      {
        code: `declare const editable: boolean; const isDisabled = false === editable;`,
        output: `declare const editable: boolean; const isDisabled = !editable;`,
        errors: [{ messageId: "preferFalsy", data: { expr: "editable" } }],
      },
      {
        code: `declare const isOn: boolean; const isKept = isOn !== false;`,
        output: `declare const isOn: boolean; const isKept = isOn;`,
        errors: [{ messageId: "preferTruthy", data: { expr: "isOn" } }],
      },
      {
        code: `declare const a: boolean; declare const b: boolean; const isOff = (a && b) === false;`,
        output: `declare const a: boolean; declare const b: boolean; const isOff = !(a && b);`,
        errors: [{ messageId: "preferFalsy", data: { expr: "a && b" } }],
      },
      {
        code: `declare const get: () => boolean | undefined; if (get() === true) doSomething();`,
        output: `declare const get: () => boolean | undefined; if (get()) doSomething();`,
        errors: [{ messageId: "preferTruthy", data: { expr: "get()" } }],
      },
      {
        code: `declare const a: boolean; declare const b: boolean | undefined; if (a && b === true) doSomething();`,
        output: `declare const a: boolean; declare const b: boolean | undefined; if (a && b) doSomething();`,
        errors: [{ messageId: "preferTruthy", data: { expr: "b" } }],
      },
      {
        code: `declare const flag: boolean | undefined; const label = flag === true ? "on" : "off";`,
        output: `declare const flag: boolean | undefined; const label = flag ? "on" : "off";`,
        errors: [{ messageId: "preferTruthy", data: { expr: "flag" } }],
      },
      {
        code: `declare const flag: boolean | undefined; const isOff = flag !== true;`,
        output: `declare const flag: boolean | undefined; const isOff = !flag;`,
        errors: [{ messageId: "preferFalsy", data: { expr: "flag" } }],
      },
      {
        code: `declare const flag: boolean; const isOn = flag === true;`,
        output: `declare const flag: boolean; const isOn = flag;`,
        errors: [{ messageId: "preferTruthy", data: { expr: "flag" } }],
      },
    ],
  });
});
