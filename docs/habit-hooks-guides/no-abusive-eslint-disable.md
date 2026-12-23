A bare `/* eslint-disable */` or `// eslint-disable-next-line` with no rule name switches off _every_ rule for that file or line — including the ones nobody was thinking about. It hides the finding you wanted to silence plus every future bug on that line, and it leaves no trace of _which_ rule was judged wrong or why.

**Fix**:

1. Fix the code. A lint finding is almost always cheaper to resolve than to justify — read the rule's guide and apply it.
2. If one exception is genuinely warranted, scope it to the single rule and the single line, with the reason after `--`: `// eslint-disable-next-line sonarjs/no-selector-parameter -- public API, kept for backwards compatibility`.
3. If a whole path legitimately breaks a rule (generated code, a vendored file), use a per-file override in the ESLint config or `coding-guide snooze`, where it is visible in review.

**AVOID**: a file-wide `/* eslint-disable */` at the top of a file to get a commit through, or listing every rule that fires just to make the comment "specific" — both switch the checks off instead of answering them.

{% include "includes/line_level_issues.md" %}
