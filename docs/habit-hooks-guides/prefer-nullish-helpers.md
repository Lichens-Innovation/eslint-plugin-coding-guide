`value !== null && value !== undefined` says "isn't nullish" in the longest possible way, and it's easy to get subtly wrong (typo one side into `===`, or compare against the wrong variable on the second clause) without it looking obviously broken. A lone `value === undefined` raises the question "what about `null`?" even when the type rules it out.

**What triggers**:

- `x !== null && x !== undefined` and `x === null || x === undefined` — either order, either side of the operator, also inside a longer `&&` / `||` chain.
- A single `x === undefined` / `x !== null` (either side) when the type of `x` can't hold the other nullish value, so `isNullish` is equivalent. Not reported for `any`, `unknown`, generics, types that hold both `null` and `undefined`, or `typeof value === "object" && value !== null`.

No autofix.

**Fix**: `import { isNullish } from "@lichens-innovation/ts-common";` then replace `=== null` / `=== undefined` checks (or the `||` pair) with `isNullish(value)`, and `!==` checks (or the `&&` pair) with `!isNullish(value)`. There is no `isNotNullish` helper, so use `!isNullish(...)`.

**AVOID**: inventing an `isNotNullish` helper, or using this helper for a check that isn't purely nullish — `value === "" || value === undefined` is a blank-or-missing check, so use `isBlank`/`isNotBlank` from the same package. In `.filter()` callbacks, keep the type narrowing: `.filter((item): item is Item => !isNullish(item))`.

{% include "includes/line_level_issues.md" %}
