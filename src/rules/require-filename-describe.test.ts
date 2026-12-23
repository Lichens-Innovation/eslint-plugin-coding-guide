import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./require-filename-describe.js";

const UTILS_TEST = "src/collect-support-info.utils.test.ts";

describe("require-filename-describe", () => {
  ruleTester.run("require-filename-describe", rule, {
    valid: [
      {
        code: `describe("collect-support-info.utils", () => { it("works", () => {}); });`,
        filename: UTILS_TEST,
      },
      {
        code: `import { vi } from "vitest";
vi.mock("./api");
const buildInfo = () => ({ id: 1 });
beforeEach(() => vi.resetAllMocks());

describe("collect-support-info.utils", () => {
  describe("nested", () => {
    it("works", () => expect(buildInfo()).toBeDefined());
  });
});`,
        filename: UTILS_TEST,
      },
      { code: "describe('user-card', () => { test('renders', () => {}); });", filename: "src/user-card.spec.tsx" },
      { code: "describe.skip(`sum`, () => {});", filename: "C:\\repo\\src\\sum.test.ts" },
      { code: "export const sum = (a, b) => a + b;", filename: "src/sum.ts" },
    ],
    invalid: [
      {
        code: `it("works", () => {});`,
        filename: UTILS_TEST,
        errors: [{ messageId: "testOutsideDescribe" }, { messageId: "missingDescribe" }],
      },
      {
        code: `ruleTester.run("sum", rule, { valid: [], invalid: [] });`,
        filename: "src/sum.test.ts",
        errors: [{ messageId: "missingDescribe", data: { expected: "sum" } }],
      },
      {
        code: `describe("collect-support-info.utils", () => {});
describe("other", () => {});`,
        filename: UTILS_TEST,
        errors: [{ messageId: "multipleDescribes" }],
      },
      {
        code: `describe("collect-support-info.utils", () => {});
test.each([1])("works %s", () => {});`,
        filename: UTILS_TEST,
        errors: [{ messageId: "testOutsideDescribe" }],
      },
      {
        code: `describe("utils", () => {});`,
        output: `describe("collect-support-info.utils", () => {});`,
        filename: UTILS_TEST,
        errors: [{ messageId: "wrongTitle", data: { expected: "collect-support-info.utils" } }],
      },
      {
        code: "describe('loadConfig', () => {});",
        output: "describe('load-config', () => {});",
        filename: "src/load-config.test.ts",
        errors: [{ messageId: "wrongTitle" }],
      },
      {
        code: "describe(`sum`, () => {});",
        output: "describe(`sum.utils`, () => {});",
        filename: "src/sum.utils.spec.mts",
        errors: [{ messageId: "wrongTitle" }],
      },
      {
        code: "describe(TITLE, () => {});",
        output: null,
        filename: "src/sum.test.ts",
        errors: [{ messageId: "wrongTitle" }],
      },
      {
        code: "describe(() => {});",
        output: null,
        filename: "src/sum.test.ts",
        errors: [{ messageId: "wrongTitle" }],
      },
    ],
  });
});
