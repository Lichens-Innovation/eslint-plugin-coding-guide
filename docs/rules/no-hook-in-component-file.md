# coding-guide/no-hook-in-component-file

Disallows module-level custom hooks (`use[A-Z]...`) in a `.tsx` file that declares a React function component. Move each hook to its own `use-<hook-name>.ts` file (`useWidgetState` → `use-widget-state.ts`): the filename advertises it for reuse, it can be tested on its own, and the component file stays focused on rendering.

There are no exceptions — a one-line `useTheme = () => useContext(ThemeContext)` next to its `ThemeProvider` moves out too. Exported and non-exported hooks are both reported. Test files (`*.test.tsx`, `*.spec.tsx`) and `.tsx` files with no component are ignored. Functions declared inside the component body are not checked.

A component is a module-level function — `function X()`, `const X = () => …`, or one wrapped in `memo`/`forwardRef`/`observer` — whose name starts with an uppercase letter and that can return JSX (directly, from any `return`, or through a ternary / `&&` branch). Class components are not detected.

## ❌ Incorrect

```tsx
// widget.tsx
const useWidgetState = () => {
  const [count, setCount] = useState<number>(0);
  return { count, increment: () => setCount((previous) => previous + 1) };
};

export const Widget = () => {
  const { count, increment } = useWidgetState();
  return <button onClick={increment}>{count}</button>;
};
```

## ✅ Correct

```ts
// use-widget-state.ts
export const useWidgetState = () => {
  const [count, setCount] = useState<number>(0);
  return { count, increment: () => setCount((previous) => previous + 1) };
};
```

```tsx
// widget.tsx
import { useWidgetState } from "./use-widget-state";

export const Widget = () => {
  const { count, increment } = useWidgetState();
  return <button onClick={increment}>{count}</button>;
};
```

## Options

This rule has no options.
