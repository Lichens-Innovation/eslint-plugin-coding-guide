import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./no-tests-in-dunder-folder.js";

describe("no-tests-in-dunder-folder", () => {
  ruleTester.run("no-tests-in-dunder-folder", rule, {
    valid: [{ code: "test('x', () => {});", filename: "widget.test.ts" }],
    invalid: [
      {
        code: "test('x', () => {});",
        filename: "src/__tests__/widget.test.ts",
        errors: [{ messageId: "colocate" }],
      },
    ],
  });
});
