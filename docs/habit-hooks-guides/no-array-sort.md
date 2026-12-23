`Array#sort()` sorts **in place** and returns the same array. Sorting a prop, a store value or React state mutates data someone else owns: React may skip the re-render (same reference), memoized selectors return stale results, and the caller's array silently changes order.

**Fix**: use `toSorted()`, which returns a new sorted array and leaves the original untouched — `const sorted = items.toSorted(byName)`. Always pass a comparator for anything that is not plain strings (`(a, b) => a.price - b.price`, `a.name.localeCompare(b.name)`).

If the array is genuinely local and freshly built (no one else holds a reference), `toSorted()` is still the clearer choice: it reads as a pure transformation and keeps the code safe if the array later comes from elsewhere.

**AVOID**: `[...items].sort()` or `items.slice().sort()` just to dodge the rule — it works, but `toSorted()` says the same thing directly; and never "fix" the warning by sorting the state array in place and then calling `setState` with it.

{% include "includes/line_level_issues.md" %}
