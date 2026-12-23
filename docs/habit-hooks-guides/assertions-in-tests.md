A test with no assertion cannot fail on wrong behaviour — it only fails if the code throws. It inflates coverage and gives a green check that proves nothing about what the code returns, renders or changes.

**Fix**: every test asserts the observable outcome of the action it performs.

1. Name what should be true after the `// act` step — returned value, rendered text, called collaborator, stored state — and `expect` it in the `// assert` section.
2. A "does not throw" test asserts it explicitly: `expect(() => parse(input)).not.toThrow()`.
3. An async test awaits its assertion: `await expect(load()).resolves.toEqual(...)`.

**AVOID**: assertions that cannot fail — `expect(true).toBe(true)`, `expect(result).toBeDefined()` on a value that is always defined, or snapshotting a mock — added only so the rule stops complaining. Assert the behaviour the test name promises, or delete the test.

{% include "includes/line_level_issues.md" %}
