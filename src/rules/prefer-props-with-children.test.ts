import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./prefer-props-with-children.js";

describe("prefer-props-with-children", () => {
  ruleTester.run("prefer-props-with-children", rule, {
    valid: [
      { code: `interface CardProps { title: string; }` },
      { code: `type CardProps = PropsWithChildren<{ title: string }>;` },
    ],
    invalid: [
      {
        code: `interface CardProps { title: string; children: ReactNode; }`,
        errors: [{ messageId: "preferPropsWithChildren", data: { name: "CardProps" } }],
      },
    ],
  });
});
