`(await probeQuick()) ?? (await scanAll())` packs two asynchronous steps and the fallback between them into one expression. The order of execution, the short-circuit (`scanAll` only runs when `probeQuick` yields nothing) and the intermediate result are all implicit: nothing to name, log or break on.

**What triggers**: two or more `await` anywhere in the same statement-level expression — operands of `??` / `||` / `&&`, ternary branches, call arguments, array/object/template literals, arithmetic, nested `await (await x).y`. An `await` inside a nested function is counted with that function. A single `await Promise.all([...])` is not reported. No autofix.

**Fix**:

1. Await the first promise on its own line into a named variable: `const quickResult = await probeQuick();`
2. Make the control flow explicit: `if (quickResult) return quickResult;` then `return await scanAll();`
3. For independent promises, start them together: `const [a, b] = await Promise.all([loadA(), loadB()]);`

**AVOID**: moving the expression into a `.then()` chain or a one-line helper like `const resolve = async () => (await a()) ?? (await b())` — the steps are still hidden in one expression.

{% include "includes/line_level_issues.md" %}
