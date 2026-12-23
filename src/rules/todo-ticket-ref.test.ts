import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./todo-ticket-ref.js";

describe("todo-ticket-ref", () => {
  ruleTester.run("todo-ticket-ref", rule, {
    valid: [
      { code: `// TODO: JIRA-1234 fix this` },
      { code: `// TODO: https://example.atlassian.net/browse/JIRA-1234 fix this` },
      { code: `// TODO: see TBDT2-173` },
      { code: `// just a regular comment` },
    ],
    invalid: [
      {
        code: `// TODO: fix this`,
        errors: [
          {
            messageId: "missingTicket",
            data: { term: "TODO", pattern: "([A-Z0-9]+-\\d+)" },
          },
        ],
      },
    ],
  });
});
