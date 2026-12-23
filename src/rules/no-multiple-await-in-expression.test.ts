import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./no-multiple-await-in-expression.js";

const errors = [{ messageId: "multipleAwait" as const }];

describe("no-multiple-await-in-expression", () => {
  ruleTester.run("no-multiple-await-in-expression", rule, {
    valid: [
      { code: "const response = await fetch(url);" },
      { code: "const [a, b] = await Promise.all([loadA(), loadB()]);" },
      {
        code: `
        const quick = await probeQuickCandidates(quickCandidates, progress);
        const result = quick ?? (await scanSubnetHosts(scanHosts, progress));
      `,
      },
      {
        code: `
        const a = await loadA();
        const b = await loadB();
        return a + b;
      `,
      },
      { code: "await run(async () => { await step(); });" },
      { code: "const items = await Promise.all(ids.map(async (id) => await load(id)));" },
      { code: "for await (const chunk of await openStream()) { consume(chunk); }" },
      { code: "if (await isReady()) { await start(); }" },
      { code: "const value = (await getValue()) ?? fallback;" },
      { code: "const a = await loadA(), b = await loadB();" },
      { code: "for (let page = await first(); page; page = await next(page)) { consume(page); }" },
    ],
    invalid: [
      {
        code: "const result = (await probeQuickCandidates(quickCandidates, progress)) ?? (await scanSubnetHosts(scanHosts, progress));",
        errors,
      },
      { code: "const ok = (await isA()) || (await isB());", errors },
      { code: "const ok = (await isA()) && (await isB());", errors },
      { code: "const value = flag ? await loadA() : await loadB();", errors },
      { code: "const total = (await countA()) + (await countB());", errors },
      { code: "save(await loadA(), await loadB());", errors },
      { code: "const pair = [await loadA(), await loadB()];", errors },
      { code: "const state = { a: await loadA(), b: await loadB() };", errors },
      { code: "const label = `${await loadA()}-${await loadB()}`;", errors },
      { code: "const data = await (await fetch(url)).json();", errors },
      { code: "return (await loadA()) ?? (await loadB());", errors },
      { code: "if ((await isA()) && (await isB())) { start(); }", errors },
      { code: "target.value = (await loadA()) ?? (await loadB());", errors },
      {
        code: "const value = (await loadA()) ?? (await loadB()) ?? (await loadC());",
        errors,
      },
      {
        code: "const handler = async () => (await loadA()) ?? (await loadB());",
        errors,
      },
    ],
  });
});
