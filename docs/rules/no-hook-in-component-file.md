# coding-guide/no-hook-in-component-file

Disallows module-level custom hooks (`use[A-Z]...`) in a `.tsx` file that declares a React function component. Move each hook to its own `use-<hook-name>.ts` file (`useWidgetState` → `use-widget-state.ts`): the filename advertises it for reuse, it can be tested on its own, and the component file stays focused on rendering.

The only exception is style hooks (`*Styles`, e.g. `useStyles`): like the style factories exempted by [`no-helper-in-component-file`](no-helper-in-component-file.md), they are component styling, not reusable logic, so they stay in the component file — declared **below** every component that calls them, so the file reads rendering first, styling last. Only direct calls from a component body count: a style hook called only by another hook, or not called at all, must sit below the first component. Everything else moves out — a one-line `useTheme = () => useContext(ThemeContext)` next to its `ThemeProvider` too. Exported and non-exported hooks are both reported. Test files (`*.test.tsx`, `*.spec.tsx`) and `.tsx` files with no component are ignored. Functions declared inside the component body are not checked.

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

### Style hooks

❌ Declared above its component:

```tsx
// widget.tsx
const useStyles = () => {
  const theme = useAppTheme();
  return StyleSheet.create({ root: { padding: theme.spacing(1) } });
};

export const Widget = () => {
  const styles = useStyles();
  return <View style={styles.root} />;
};
```

✅ Declared below its component:

```tsx
// widget.tsx
export const Widget = () => {
  const styles = useStyles();
  return <View style={styles.root} />;
};

const useStyles = () => {
  const theme = useAppTheme();
  return StyleSheet.create({ root: { padding: theme.spacing(1) } });
};
```

## Options

This rule has no options.
