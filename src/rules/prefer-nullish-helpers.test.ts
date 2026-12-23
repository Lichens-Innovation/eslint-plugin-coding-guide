import { describe } from "vitest";

import { RuleTester } from "@typescript-eslint/rule-tester";

import { ruleTester } from "../rule-tester.js";
import rule from "./prefer-nullish-helpers.js";

const typedRuleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      projectService: { allowDefaultProject: ["*.ts"] },
      tsconfigRootDir: import.meta.dirname,
    },
  },
});

describe("prefer-nullish-helpers", () => {
  ruleTester.run("prefer-nullish-helpers", rule, {
    valid: [
      { code: `if (isNullish(value)) doSomething();` },
      { code: `if (value !== null && other !== undefined) doSomething();` },
      { code: `if (value !== null && value !== 0) doSomething();` },
      { code: `if (value === undefined) doSomething();` },
    ],
    invalid: [
      {
        code: `if (value !== null && value !== undefined) doSomething();`,
        errors: [{ messageId: "preferNotNullish", data: { expr: "value" } }],
      },
      {
        code: `if (value === null || value === undefined) doSomething();`,
        errors: [{ messageId: "preferNullish", data: { expr: "value" } }],
      },
      {
        code: `if (undefined === value || null === value) doSomething();`,
        errors: [{ messageId: "preferNullish", data: { expr: "value" } }],
      },
      {
        code: `if (isReady && value !== null && value !== undefined) doSomething();`,
        errors: [{ messageId: "preferNotNullish", data: { expr: "value" } }],
      },
      {
        code: `if (value !== null && value !== undefined && isReady) doSomething();`,
        errors: [{ messageId: "preferNotNullish", data: { expr: "value" } }],
      },
    ],
  });

  typedRuleTester.run("prefer-nullish-helpers (typed)", rule, {
    valid: [
      { code: `declare const value: string | null | undefined; if (value === undefined) doSomething();` },
      { code: `declare const value: string | null | undefined; if (value !== null) doSomething();` },
      { code: `declare const value: unknown; if (value === undefined) doSomething();` },
      { code: `declare const value: any; if (value === null) doSomething();` },
      { code: `const read = <T,>(value: T) => value === undefined;` },
      { code: `declare const value: unknown; const isRecord = typeof value === "object" && value !== null;` },
    ],
    invalid: [
      {
        code: `declare const isAccepted: boolean | undefined; if (isAccepted === undefined) doSomething();`,
        errors: [{ messageId: "preferIsNullishSingle", data: { expr: "isAccepted", literal: "undefined" } }],
      },
      {
        code: `declare const timer: number | null; if (timer !== null) doSomething();`,
        errors: [{ messageId: "preferIsNotNullishSingle", data: { expr: "timer", literal: "null" } }],
      },
      {
        code: `declare const config: { serial?: string }; if (undefined !== config.serial) doSomething();`,
        errors: [{ messageId: "preferIsNotNullishSingle", data: { expr: "config.serial", literal: "undefined" } }],
      },
      {
        code: `declare const value: string | null | undefined; if (value !== null && value !== undefined) doSomething();`,
        errors: [{ messageId: "preferNotNullish", data: { expr: "value" } }],
      },
    ],
  });
});
