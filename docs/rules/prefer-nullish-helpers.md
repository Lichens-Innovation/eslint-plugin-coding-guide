# coding-guide/prefer-nullish-helpers

Disallows manual comparisons to `null` and `undefined` — prefer `isNullish(x)` / `!isNullish(x)` from `@lichens-innovation/ts-common`.

Reported patterns:

- A `x !== null && x !== undefined` / `x === null || x === undefined` pair on the same expression, in either order, on either side of the operator, and anywhere inside a longer `&&` / `||` chain.
- A single `x === undefined` / `x !== null` (either side) when type information shows the other nullish value is impossible, so `isNullish(x)` behaves the same. Needs `parserOptions.projectService`.

Not reported: a single comparison when `x` can be both `null` and `undefined` (the distinction is intentional), `any`, `unknown`, type parameters, and the `typeof value === "object" && value !== null` narrowing idiom.

## ❌ Incorrect

```tsx
if (value !== null && value !== undefined) {
  use(value);
}
if (isReady && value !== null && value !== undefined) {
}
if (isAccepted === undefined) {
} // isAccepted: boolean | undefined
const isRunning = timer !== null; // timer: number | null
```

## ✅ Correct

```tsx
if (!isNullish(value)) {
  use(value);
}
if (isReady && !isNullish(value)) {
}
if (isNullish(isAccepted)) {
}
const isRunning = !isNullish(timer);
const isRecord = typeof value === "object" && value !== null;
```

## Options

This rule has no options.
