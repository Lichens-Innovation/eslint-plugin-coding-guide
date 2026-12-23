import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./no-mixed-logical-chain.js";

const AND_OR = "`&&` and `||`";

describe("no-mixed-logical-chain", () => {
  ruleTester.run("no-mixed-logical-chain", rule, {
    valid: [
      { name: "pure && chain", code: "const ok = a && b && c;" },
      { name: "pure || chain", code: "const ok = a || b || c;" },
      { name: "pure ?? chain", code: "const value = a ?? b ?? c;" },
      { name: "ternary separates the chains", code: "const value = a && b ? x : y || z;" },
      { name: "chain inside a call argument is its own tree", code: "const ok = a && check(b || c);" },
      { name: "chain inside an awaited call argument is its own tree", code: "const ok = a && (await check(b || c));" },
      {
        name: "early returns instead of a mixed chain",
        code: `
        const matches = (event, type, needle) => {
          if (type && event.type !== type) return false;
          if (!needle) return true;
          return format(event).includes(needle);
        };
      `,
      },
      {
        name: "small mix tolerated by maxOperands",
        code: "const ok = a && (b || c);",
        options: [{ maxOperands: 3 }],
      },
    ],
    invalid: [
      {
        name: "&& containing ||",
        code: "const ok = a && (b || c);",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: AND_OR, count: 3 } }],
      },
      {
        name: "|| group on the left",
        code: "const ok = (a || b) && c;",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: AND_OR, count: 3 } }],
      },
      {
        name: "negated group",
        code: "const ok = !(a || b) && c;",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: AND_OR, count: 3 } }],
      },
      {
        name: "type wrapper around a group",
        code: "const ok = (a || b as boolean) && c;",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: AND_OR, count: 3 } }],
      },
      {
        name: "?? mixed with ||",
        code: "const value = (a ?? b) || c;",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: "`??` and `||`", count: 3 } }],
      },
      {
        name: "?? mixed with &&",
        code: "const ok = (a ?? b) && c;",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: "`&&` and `??`", count: 3 } }],
      },
      {
        name: "three operators",
        code: "const ok = (a ?? b) && (c || d);",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: "`&&`, `??` and `||`", count: 4 } }],
      },
      {
        name: "filter predicate with two guard groups",
        code: `
        const filtered = events.filter(
          (event) => (!type || event.type === type) && (!needle || format(event).toLowerCase().includes(needle))
        );
      `,
        errors: [{ messageId: "mixedLogicalChain", data: { operators: AND_OR, count: 4 } }],
      },
      {
        name: "filter predicate still reported above maxOperands",
        code: "const filtered = events.filter((event) => (!type || event.type === type) && (!needle || match(event)));",
        options: [{ maxOperands: 3 }],
        errors: [{ messageId: "mixedLogicalChain", data: { operators: AND_OR, count: 4 } }],
      },
      {
        name: "awaited group",
        code: "const ok = a && (await (b || c));",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: AND_OR, count: 3 } }],
      },
      {
        name: "if condition",
        code: "if (a && (b || c)) { run(); }",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: AND_OR, count: 3 } }],
      },
      {
        name: "JSX short-circuit",
        code: "const el = <div>{(a || b) && <span />}</div>;",
        errors: [{ messageId: "mixedLogicalChain", data: { operators: AND_OR, count: 3 } }],
      },
    ],
  });
});
