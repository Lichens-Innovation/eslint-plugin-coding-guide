A boolean parameter that picks between two behaviours (`save(user, true)`, `renderRow(item, isCompact)`) means the function does two jobs behind one name. Call sites read as `true`/`false` with no meaning, each branch is tested through the other's signature, and every new case adds another flag and another combination.

**Fix**:

1. Split the function in two, each named for what it does: `save(user, true)` → `saveAndNotify(user)` / `save(user)`. Shared steps go into a helper both call.
2. For a React component, prefer two components (or a parent that picks one) over a flag that swaps the whole render tree.
3. If the flag only tweaks one value rather than the flow, pass that value directly instead of a boolean that computes it inside.

**AVOID**: replacing the boolean with a string union (`mode: "compact" | "full"`) or an options object `{ isCompact }` while keeping the same `if` inside — the function still does two jobs; only the call site changed.

{% include "includes/line_level_issues.md" %}
