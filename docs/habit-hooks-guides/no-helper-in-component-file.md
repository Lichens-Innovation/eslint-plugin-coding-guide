A helper function — pure or not — sitting next to a component in its `.tsx` file pollutes the component module and hides logic that deserves its own unit tests: to test it you would have to export it from a UI file, or render the whole component just to reach its logic, and no other module can reuse it.

**What triggers**: in a `.tsx` file that declares at least one module-level component, every other module-level function — `const x = () => …` or `function x()`, exported or not — whose name is not PascalCase, not a hook (`use[A-Z]…`) and which does not return JSX. Impure helpers count too (store setters, module-level handlers). Only style factories (`*Styles`) are exempt. Test files and functions nested inside the component body are skipped. A component is a module-level function — `function X()`, `const X = () => …`, or one wrapped in `memo`/`forwardRef`/`observer` — whose name starts with an uppercase letter and that can return JSX (directly, from any `return`, or through a ternary / `&&` branch). Class components are not detected. No autofix.

**Fix**:

1. Create `<component-file-name>.utils.ts` next to the component (`widget.tsx` → `widget.utils.ts`).
2. Move the helper there along with the types only it uses (its `…Args` interface, etc.), export it, and import it back in the component.
3. Add `<component-file-name>.utils.test.ts` covering its branches.

**AVOID**: dodging the rule by moving the helper inside the component body (it is recreated every render and still untested), or by renaming it PascalCase / `use*`. Impure isn't an excuse: mock the store/service in the utils test. If the helper needs React context or hooks, make it a hook in its own `use-*.ts` file instead.

{% include "includes/line_level_issues.md" %}
