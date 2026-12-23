A `.skip`, `xit` or `xdescribe` turns a red test into a silent one: the suite goes green, the behaviour it protected is no longer checked, and nobody is told. `.only`/`fit`/`fdescribe` is worse — every _other_ test in the file stops running, so the green you see covers a fraction of the suite.

**Fix**:

1. A failing test means either the code or the test is wrong. Find which and fix it.
2. If the test checks behaviour that no longer exists, delete it — a deletion is visible in the diff and reviewable; a skip just rots.
3. `.only` is a local debugging aid: remove it before committing.
4. If a test truly must wait (blocked by an external fix), skip it with a reason and a ticket the reader can follow: `it.skip("syncs offline edits — blocked by ABC-123", ...)`.

**AVOID**: adding `.skip` (or commenting the test out, or loosening its assertions) to make a commit or a CI run pass — that is the exact failure this rule exists to stop: hiding a regression instead of fixing it.

{% include "includes/line_level_issues.md" %}
