Without a file-level wrapper, a test file's blocks land at the root of the report next to every other file's blocks: titles like `"utils"` or `"renders"` collide, and a failure does not say which file it comes from. One top-level `describe` named after the file gives every test a stable, greppable prefix.

**What triggers**: in a `*.test.*` / `*.spec.*` file — no top-level `describe`, more than one top-level `describe`, a top-level `it` / `test`, or a top-level `describe` whose title is not the file name minus `.test.<ext>` / `.spec.<ext>` (`collect-support-info.utils.test.ts` → `"collect-support-info.utils"`). Autofix only renames a static title.

**Fix**:

1. Wrap the whole file body in `describe("<file-name>", () => { ... })`.
2. Keep existing `describe` blocks as nested blocks inside it — their titles stay meaningful as sub-groups.
3. Imports, `vi.mock(...)`, helpers and hooks may stay outside the wrapper.

**AVOID**: renaming one of several top-level `describe` blocks to the file name and leaving the others as siblings — they must all move inside the single wrapper.

{% include "includes/line_level_issues.md" %}
