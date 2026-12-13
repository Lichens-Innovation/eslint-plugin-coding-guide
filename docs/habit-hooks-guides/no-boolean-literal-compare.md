`isAccepted === true` reads as if `isAccepted` might be something other than a boolean, so the reader stops to check its type. When it is a boolean, the comparison is noise: `if (isAccepted)` says the same thing.

**What triggers**: a boolean compared with `===`/`!==` to `true` or `false`. For a nullable boolean (`| null | undefined`): `!== true` always, `=== true` only in a condition (`if`/`while`/`for`/ternary test, `!` operand, `&&`/`||` chain inside one), and `false` comparisons never. Needs type information; `any`, `unknown`, generics and unions like `true | Error` are not reported. Autofix rewrites to `x` or `!x`.

**Fix**:

1. Run the autofix, or rewrite by hand: `x === true` → `x`, `x !== true` → `!x`, `x === false` → `!x`, `x !== false` → `x`.
2. For a nullable boolean compared to `false`, keep the comparison — `x === false` deliberately excludes `undefined`. Outside conditions, `const isOn = x === true` is kept too: it turns `boolean | undefined` into a strict `boolean`.

**AVOID**:

- `!!x === true` or `Boolean(x) === true` — still a literal comparison.
- Widening the type to `unknown` or `any` to silence the rule.

{% include "includes/line_level_issues.md" %}
