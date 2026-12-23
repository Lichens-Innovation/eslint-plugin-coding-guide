# coding-guide/no-helper-in-component-file

Disallows module-level helper functions in a `.tsx` file that declares a React function component. A helper is any module-level function that is neither a component (PascalCase returning JSX) nor a hook (`use*`, covered by [`no-hook-in-component-file`](no-hook-in-component-file.md)) and does not return JSX. Move it, with its types, to a sibling `<component-file-name>.utils.ts` and cover it with unit tests.

Purity doesn't matter: helpers with side effects (store setters, handlers) move out too, for testability and reuse. Only style factories (`*Styles`, e.g. `createStyles`) are exempt. Test files (`*.test.tsx`, `*.spec.tsx`) and `.tsx` files with no component are ignored. Functions declared inside the component body are not checked.

A component is a module-level function — `function X()`, `const X = () => …`, or one wrapped in `memo`/`forwardRef`/`observer` — whose name starts with an uppercase letter and that can return JSX (directly, from any `return`, or through a ternary / `&&` branch). Class components are not detected.

## ❌ Incorrect

```tsx
// widget.tsx
export const Widget = ({ isOn }: WidgetProps) => {
  return <div>{getLabel(isOn)}</div>;
};

const getLabel = (isOn: boolean): string => (isOn ? "on" : "off");
```

## ✅ Correct

```ts
// widget.utils.ts
export const getLabel = (isOn: boolean): string => (isOn ? "on" : "off");
```

```tsx
// widget.tsx
import { getLabel } from "./widget.utils";

export const Widget = ({ isOn }: WidgetProps) => {
  return <div>{getLabel(isOn)}</div>;
};
```

## Options

This rule has no options.
