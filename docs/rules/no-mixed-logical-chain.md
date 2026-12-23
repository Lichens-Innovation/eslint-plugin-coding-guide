# coding-guide/no-mixed-logical-chain

Disallows expressions that mix `&&`, `||` and `??` (parenthesized groups, `!(...)` negations and `as`/`!`/`satisfies` wrappers included). A mixed chain forces the reader to evaluate boolean algebra in their head; naming each condition or branching with early returns makes every decision explicit.

Each outermost chain is reported once. A ternary or a call argument starts a new chain. Pure chains (`a && b && c`, `a || b || c`, `a ?? b ?? c`) are never reported.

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

- `{ maxOperands: number }` — the maximum number of conditions a mixed chain may have. Defaults to `2`, so every mix is reported (a mix always has at least 3 conditions). Set it to `3` to tolerate `a && (b || c)`.
