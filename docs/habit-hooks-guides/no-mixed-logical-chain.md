`(!type || event.type === type) && (!needle || format(event).includes(needle))` packs four conditions and two levels of boolean algebra into one expression. To know when an event passes, a reader has to distribute the `&&` over each `||` group in their head — and there's no place to name or comment any of the decisions.

**What triggers**: an outermost logical chain mixing at least two of `&&`, `||` and `??`, with more conditions than `maxOperands` (default `2`; a mix always has at least 3 conditions, so by default every mix triggers). A condition is any operand that is not itself a logical expression: `(!type || event.type === type) && (!needle || match(event))` has 4. Parenthesized groups, `!(...)` negations, `await` and `as`/`!`/`satisfies` wrappers are looked through, so `a && !(b || c)` and `a && (await (b || c))` both trigger. Anything else starts a new chain, checked on its own: a ternary, a call argument (`a && check(b || c)`), an object/array literal, a nested function. Pure chains (`a && b && c`) never trigger. No autofix.

Related: `max-conditional-chain-complexity` counts _computed_ operands (arithmetic, ternaries, calls with arguments) in any chain, mixed or not. This rule counts _operator mixes_, whatever the operands are. A chain can trip both.

**Fix**:

1. Turn the expression into a named function with early returns — one `if` per guard: `if (type && event.type !== type) return false;`, `if (!needle) return true;`, then the final check.
2. In a callback (`filter`, `some`, `find`), extract that function and pass it: `events.filter((event) => matchesCameraEvent(event, matcher))`.
3. In an `if` or JSX condition, give each group a named boolean (`const matchesType = !type || event.type === type;`) and combine only names with a single operator.

**AVOID**:

- Moving the whole mixed chain unchanged into one `const` — same algebra, just relocated.
- Replacing it with nested ternaries — still hidden branching.
- Raising `maxOperands` locally instead of splitting the expression — the option exists for gradual adoption across a codebase, not as a per-file escape hatch.

{% include "includes/line_level_issues.md" %}
