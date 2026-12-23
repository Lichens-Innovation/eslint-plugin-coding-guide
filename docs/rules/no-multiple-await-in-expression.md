# coding-guide/no-multiple-await-in-expression

Disallows more than one `await` in a single expression, as in `(await a()) ?? (await b())`, `save(await a(), await b())` or `flag ? await a() : await b()`. Packing several awaited steps into one expression hides the order in which they run, the control flow between them (fallback, short-circuit, branch) and every intermediate result. Await each promise in its own statement, into a named variable.

All `await` inside one expression add up: operands of `??`, `||`, `&&`, ternary branches, call arguments, array/object/template literals and nested `await (await x).y`. One expression is an expression statement, a `return`/`throw` argument, an `if`/loop/`switch` condition, a single declarator's initializer, or one part of a `for` header (init, test and update are counted separately). Separate declarators are separate expressions, so `const a = await x(), b = await y();` is not reported — each result already has a name. An `await` inside a nested function belongs to that function and is counted separately. A single `await Promise.all([...])` is fine.

## ❌ Incorrect

```tsx
const result = (await probeQuickCandidates(quickCandidates, progress)) ?? (await scanSubnetHosts(scanHosts, progress));

const isAllowed = (await hasRole(user)) && (await hasLicense(user));
const value = useCache ? await readCache(key) : await fetchValue(key);
save(await loadA(), await loadB());
```

## ✅ Correct

```tsx
const quickResult = await probeQuickCandidates(quickCandidates, progress);
if (quickResult) return quickResult;

return await scanSubnetHosts(scanHosts, progress);

const hasUserRole = await hasRole(user);
const isAllowed = hasUserRole && (await hasLicense(user));

const [a, b] = await Promise.all([loadA(), loadB()]);
save(a, b);
```

## Options

This rule has no options.
