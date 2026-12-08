# coding-guide/require-named-unmount-cleanup

Requires a `useEffect` / `useLayoutEffect` with empty deps (`[]`) whose only job is a cleanup to name that cleanup `onUnmount`. The anonymous `() => () => { … }` form is easy to misread as a mount effect; a named function states the intent without a comment.

## ❌ Incorrect

```tsx
useEffect(
  () => () => {
    state.dispose();
  },
  []
);

useEffect(() => {
  return () => state.dispose();
}, []);
```

## ✅ Correct

```tsx
useEffect(() => {
  const onUnmount = () => {
    state.dispose();
  };
  return onUnmount;
}, []);
```

Not reported: effects with non-empty or missing deps, effects that do setup work before returning their cleanup, `async` callbacks, and member calls such as `React.useEffect`.

## Options

This rule has no options. Autofixable, except when the cleanup already references an `onUnmount` identifier or a comment sits between `return` and the cleanup.
