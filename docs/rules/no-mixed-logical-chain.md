# coding-guide/no-mixed-logical-chain

Disallows expressions that mix `&&`, `||` and `??`. A mixed chain forces the reader to evaluate boolean algebra in their head; naming each condition or branching with early returns makes every decision explicit.

The chain is followed through parenthesized groups, `!(...)` negations, `await` and `as`/`!`/`satisfies` wrappers: `a && !(b || c)` and `a && (await (b || c))` are one mixed chain. Anything else starts a new chain checked on its own — a ternary, a call argument (`a && check(b || c)` is fine), an object/array literal, a nested function. Each outermost chain is reported once. Pure chains (`a && b && c`, `a || b || c`, `a ?? b ?? c`) are never reported.

Related: [`max-conditional-chain-complexity`](max-conditional-chain-complexity.md) limits _computed_ operands (arithmetic, ternaries, calls with arguments) in any `||`/`&&`/`??` chain, mixed or not; this rule limits _operator mixes_ whatever the operands. A chain can trip both.

## ❌ Incorrect

```ts
export const filterCameraEvents = (events: CameraEvent[], { filterText, type }: CameraEventsFilter): CameraEvent[] => {
  const needle = filterText.trim().toLowerCase();

  return events.filter(
    (event) => (!type || event.type === type) && (!needle || formatCameraEvent(event).toLowerCase().includes(needle))
  );
};
```

## ✅ Correct

```ts
const matchesCameraEvent = (event: CameraEvent, { type, needle }: CameraEventMatcher): boolean => {
  if (type && event.type !== type) return false;
  if (!needle) return true;

  return formatCameraEvent(event).toLowerCase().includes(needle);
};

export const filterCameraEvents = (events: CameraEvent[], { filterText, type }: CameraEventsFilter): CameraEvent[] => {
  const needle = filterText.trim().toLowerCase();

  return events.filter((event) => matchesCameraEvent(event, { type, needle }));
};
```

## Options

- `{ maxOperands: number }` — the maximum number of conditions (operands that are not themselves logical expressions) a mixed chain may have. Minimum `2`. Defaults to `2`, so every mix is reported (a mix always has at least 3 conditions). Raising it is meant for gradual adoption: `3` tolerates `a && (b || c)` while still reporting `(a || b) && (c || d)`. Pure chains are never reported, whatever the value.
