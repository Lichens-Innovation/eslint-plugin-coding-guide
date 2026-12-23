# coding-guide/no-double-negation

Disallows double negations. They add mental load for no reason: the reader has to flip the meaning twice. Use the positive form instead. When the negation guards an `if`, invert the condition and swap the branches so the code reads naturally.

Reported patterns:

- `!` applied to a negatively named boolean, function or member (`isNot…`, `hasNo…`, `canNot…`, `shouldNot…`, …): `!isNotBlank(x)` → `isBlank(x)`, `!user.hasNoPermissions` → `user.hasPermissions`.
- `!` applied to an inequality: `!(a !== b)` → `a === b`.
- A declared name made of a negation plus a negative word (variables, functions, class members, interface members): `isNotDisabled` → `isEnabled`, `isNotInvalidEmail` → `isValidEmail`.
- `!` applied to a `const` whose initializer is a `!` negation: `const isQuickOnly = !isFullScanDue(); if (!isQuickOnly)` → store `const isFullScan = isFullScanDue()` and negate it where needed. Each negated read is reported; the declaration and plain reads are not. `let` bindings and `const x = !!y` coercions are not reported.

`!!value` (boolean coercion) is never reported.

## ❌ Incorrect

```ts
if (!isNotBlank(name)) {
  showError();
} else {
  save(name);
}

if (!(status !== "ready")) {
  start();
}

const isNotDisabled = !props.disabled;

const isQuickOnly = !isFullScanDue();
if (!isQuickOnly) {
  markFullScan();
}
scan({ isQuickOnly });
```

## ✅ Correct

```ts
if (isBlank(name)) {
  showError();
} else {
  save(name);
}

if (status === "ready") {
  start();
}

const isEnabled = !props.disabled;

const isFullScan = isFullScanDue();
if (isFullScan) {
  markFullScan();
}
scan({ isQuickOnly: !isFullScan });
```

## Options

- `antonyms` (`Record<string, string>`) — extra negative words and their positive counterpart, merged with the defaults. Used to detect and suggest a rename for `isNot<Word>` names.

  Defaults: `Disabled`→`Enabled`, `Disallowed`→`Allowed`, `Disconnected`→`Connected`, `Hidden`→`Visible`, `Inactive`→`Active`, `Incomplete`→`Complete`, `Incorrect`→`Correct`, `Invalid`→`Valid`, `Invisible`→`Visible`, `Unauthorized`→`Authorized`, `Unavailable`→`Available`, `Unchecked`→`Checked`, `Undefined`→`Defined`, `Unknown`→`Known`, `Unselected`→`Selected`, `Unverified`→`Verified`.

```ts
"coding-guide/no-double-negation": ["error", { antonyms: { Archived: "Active" } }]
```
