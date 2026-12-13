# coding-guide/no-boolean-literal-compare

Disallows comparing a boolean to `true` or `false`. `if (isAccepted === true)` says the same thing as `if (isAccepted)`, with more noise to read.

The rule needs type information (`parserOptions.projectService`) and only reports when the rewrite keeps the same behaviour:

- `x === true` → `x` and `x !== true` → `!x` when `x` is a boolean. For a nullable boolean (`| null | undefined`), `x !== true` → `!x` is always reported, but `x === true` only where just truthiness matters (`if` / `while` / `for` / ternary test, `!` operand, or an `&&`/`||` chain inside one) — elsewhere `=== true` converts the value to a strict `boolean`.
- `x === false` → `!x` and `x !== false` → `x` only when `x` can't be `null` or `undefined` (for `boolean | undefined`, `x === false` and `!x` differ on `undefined`).
- Not reported: `any`, `unknown`, type parameters, and unions with non-boolean members (`true | Error`), where the literal comparison is meaningful.

## ❌ Incorrect

```ts
if (isAccepted === true) {
} // isAccepted: boolean | undefined
const isKept = data.hasDefaultPassword !== true;
const isDisabled = editable === false; // editable: boolean
```

## ✅ Correct

```ts
if (isAccepted) {
}
const isKept = !data.hasDefaultPassword;
const isDisabled = !editable;
const isRejected = isAccepted === false; // isAccepted: boolean | undefined — kept on purpose
const hasAddon = loading === true; // loading: boolean | undefined — keeps `hasAddon` a strict boolean
```

## Options

This rule has no options. Autofixable.
