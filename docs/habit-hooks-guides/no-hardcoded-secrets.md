A secret written in source (API key, token, password, private key) is shared with everyone who can read the repository, every fork, every CI log and every bundle shipped to a browser — and it stays in git history even after the line is deleted. Rotating it then means finding every place it leaked.

**Fix**:

1. Read the value from the environment at runtime through one named getter (e.g. `getApiKey()` in the project's environment utils), never inline.
2. Keep real values in an untracked `.env` / secret manager / CI secret; commit only a `.env.example` with placeholder names.
3. Client-side code cannot keep a secret at all: move the call behind a server endpoint.
4. If the secret was already committed, treat it as compromised: rotate it, then remove it.

**AVOID**: renaming the variable, splitting the string, base64-encoding it or building it from fragments so the detector misses it — the secret is just as exposed, only harder to find.

{% include "includes/line_level_issues.md" %}
