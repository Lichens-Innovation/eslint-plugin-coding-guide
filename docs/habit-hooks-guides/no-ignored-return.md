Calling a side-effect-free function and dropping its result does nothing. `name.trim()`, `text.replace("a", "b")`, `items.map(format)`, `items.concat(more)`, `date.toISOString()` all **return** a new value — the original is unchanged. The line looks like it does work, so the bug survives review.

**Fix**:

1. Use the result: `const cleanName = name.trim()`, `return items.map(format)`.
2. If you meant to iterate for side effects, use `for...of` instead of `map`/`filter`.
3. If the call is dead (leftover from a refactor), delete it.

**AVOID**: prefixing with `void`, assigning to an unused variable, or wrapping in a no-op to silence the rule — the call still has no effect; the bug is still there.

{% include "includes/line_level_issues.md" %}
