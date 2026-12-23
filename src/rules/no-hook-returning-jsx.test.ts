import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./no-hook-returning-jsx.js";

describe("no-hook-returning-jsx", () => {
  ruleTester.run("no-hook-returning-jsx", rule, {
    valid: [
      { code: "function useCounter() { return 1; }" },
      { code: "const useCounter = () => 1;" },
      { code: "function Widget() { return <div />; }" },
      { code: "function useRenderer() { return () => <div />; }" },
    ],
    invalid: [
      {
        code: "function useWidget() { return <div />; }",
        errors: [{ messageId: "hookReturnsJsx", data: { name: "useWidget" } }],
      },
      {
        code: "const useWidget = () => <div />;",
        errors: [{ messageId: "hookReturnsJsx", data: { name: "useWidget" } }],
      },
      {
        code: "const useBadge = (count: number) => (count > 0 ? <span>{count}</span> : null);",
        errors: [{ messageId: "hookReturnsJsx", data: { name: "useBadge" } }],
      },
      {
        code: "function useBanner(isOn: boolean) { if (isOn) { return <div />; } return null; }",
        errors: [{ messageId: "hookReturnsJsx", data: { name: "useBanner" } }],
      },
    ],
  });
});
