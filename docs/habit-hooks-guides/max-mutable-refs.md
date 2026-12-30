A component or hook juggling many refs written through `.current` is an object in disguise: mutable state plus the functions that update it, scattered across closures. Nothing groups them, nothing names the concept, and each new behaviour adds another ref.

**What triggers**: more than `max` (default `3`) `useRef` / `React.useRef` bindings in the same function whose `.current` is assigned (`=`, `+=`, `++`…), including from nested callbacks. Refs only passed to `ref={…}` or only read are not counted. No autofix.

**Fix** — pick the one matching what the refs hold:

1. **State + behaviour, not rendered** (scroll offsets, timers, measurements): move it into a class with private fields and arrow-function handlers, instantiated once with `const [x] = useState(() => new X())`. Pass `x.onSomething` directly to JSX props.
2. **State that drives rendering**: same, but a MobX class (`makeAutoObservable`) read by an `observer` component.
3. **Unrelated concerns in one place**: split into dedicated hooks (`useTimer`, `useScrollTracking`…), each owning its own few refs.
4. **Refs mirroring props** (`onChangeRef.current = onChange` to dodge effect dependencies): replace them with a single `useLatest(value)` helper hook.

**AVOID**: bundling the refs into one `useRef({ a, b, c, d })` object just to get under the limit — same hidden object, now untyped per field. Don't raise `max` for one file: if the state is genuinely cohesive, that's exactly the case for a class.

{% include "includes/line_level_issues.md" %}
