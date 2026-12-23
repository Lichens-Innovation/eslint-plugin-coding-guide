A dead store is a value assigned and then overwritten (or the scope ends) before anything reads it: `let status = "idle"; status = compute();`. The first assignment is wasted work at best; more often it is a sign of a bug — a branch that should have used the value, a variable reused for two meanings, or a leftover from a refactor.

**Fix**:

1. Leftover: delete the useless assignment, or declare the variable where its real value is known (`const status = compute()`).
2. Variable reused for two meanings: split into two `const`s with distinct names.
3. A value that _should_ have been read: that is the real bug — fix the logic that skipped it.

**AVOID**: adding an artificial read (`console.log(x)`, `void x`, passing it to a no-op) to make the store "used" — it hides the question the rule raised instead of answering it.

{% include "includes/line_level_issues.md" %}
