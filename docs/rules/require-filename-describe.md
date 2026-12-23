# coding-guide/require-filename-describe

Requires every test file to be wrapped by exactly one top-level `describe` whose title is the file name without its `.test` / `.spec` suffix and extension. The test report then groups results by file, and the wrapper title always tells which file a failing test lives in.

`collect-support-info.utils.test.ts` → `describe("collect-support-info.utils", () => { ... })`.

Only applies to `*.test.*` / `*.spec.*` files. Reported:

- no top-level `describe` (including files that only call `ruleTester.run(...)`);
- a second top-level `describe` (any `describe.*` chain counts);
- an `it` / `test` call at the top level;
- a top-level `describe` whose title does not match the file name — autofixed when the title is a static string.

Imports, `vi.mock(...)`, helpers, constants and hooks (`beforeEach`, `afterAll`…) may stay outside the wrapper.

## ❌ Incorrect

```ts
// collect-support-info.utils.test.ts
describe("collectSupportInfo", () => {
  it("collects the app version", () => {});
});

describe("formatSupportInfo", () => {
  it("formats as markdown", () => {});
});
```

## ✅ Correct

```ts
// collect-support-info.utils.test.ts
describe("collect-support-info.utils", () => {
  describe("collectSupportInfo", () => {
    it("collects the app version", () => {});
  });

  describe("formatSupportInfo", () => {
    it("formats as markdown", () => {});
  });
});
```

## Options

This rule has no options.
