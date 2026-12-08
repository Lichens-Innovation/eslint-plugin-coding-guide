`useEffect(() => () => { … }, [])` hides its intent in a double arrow: the effect itself does nothing, and the inner function only runs on unmount. Readers skim it as a mount effect, or reach for a comment to explain it. Naming the returned function `onUnmount` says the same thing in code.

**What triggers**: `useEffect` / `useLayoutEffect` with an empty deps array (`[]`) whose callback either has a concise body that is a function (`() => () => …`) or a block body made of a single `return <inline function>`. Effects with setup statements before the return, non-empty deps, no deps array, `async` callbacks, or member calls (`React.useEffect`) are not reported. Autofix wraps the cleanup in `const onUnmount = …; return onUnmount;` (skipped when the cleanup already references `onUnmount` or a comment sits between `return` and the cleanup).

**Fix**:

1. Run the autofix, or rewrite by hand:
   ```tsx
   useEffect(() => {
     const onUnmount = () => {
       state.dispose();
     };
     return onUnmount;
   }, []);
   ```
2. Keep any `// eslint-disable-next-line react-hooks/exhaustive-deps -- …` justification, but drop wording such as "on unmount only" that the name now carries.

**AVOID**:

- Another vague name (`cleanup`, `fn`, `dispose`) — the rule only accepts code that no longer returns an inline function, but the point is `onUnmount`.
- Moving the cleanup out of the effect into a component-level function just to dodge the rule — it then reads stale props/state the same way, with less locality.

{% include "includes/line_level_issues.md" %}
