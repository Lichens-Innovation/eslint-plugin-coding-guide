# coding-guide/no-multiple-await-in-expression

Disallows more than one `await` in a single expression, as in `(await a()) ?? (await b())`, `save(await a(), await b())` or `flag ? await a() : await b()`. Packing several awaited steps into one expression hides the order in which they run, the control flow between them (fallback, short-circuit, branch) and every intermediate result. Await each promise in its own statement, into a named variable.

The whole expression of a statement counts: operands of `??`, `||`, `&&`, ternary branches, call arguments, array/object/template literals and nested `await (await x).y` all add up. An `await` inside a nested function belongs to that function and is counted separately. A single `await Promise.all([...])` is fine.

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
