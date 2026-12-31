A custom hook declared next to a component in its `.tsx` file is effectively private: nobody looking for a reusable hook will find it inside a UI file, it can only be tested by rendering the component, and it makes the component file longer and harder to read.

**What triggers**: in a `.tsx` file that declares at least one module-level component, every module-level function named like a hook (`use[A-Z]…`) — `const useX = () => …` or `function useX()`, exported or not. No exception for logic hooks, not even a one-line `useContext` wrapper next to its Provider. Only style hooks (`*Styles`, e.g. `useStyles`) stay, declared below every component that calls them (below the first component when none calls them directly); otherwise they are reported until moved below. Test files and functions nested inside the component body are skipped. A component is a module-level function — `function X()`, `const X = () => …`, or one wrapped in `memo`/`forwardRef`/`observer` — whose name starts with an uppercase letter and that can return JSX (directly, from any `return`, or through a ternary / `&&` branch). Class components are not detected. No autofix.

**Fix**:

1. Create `use-<hook-name>.ts` next to the component (`useWidgetState` → `use-widget-state.ts`).
2. Move the hook there along with the types only it uses, export it, and import it back in the component.
3. If the hook holds logic worth covering, add `use-<hook-name>.test.ts` using `renderHook`.

**AVOID**: dodging the rule by renaming the hook without the `use` prefix (it breaks the rules of hooks), by inlining its body into the component (the component gets heavier, the opposite of the goal), or by moving it inside the component body.

{% include "includes/line_level_issues.md" %}
