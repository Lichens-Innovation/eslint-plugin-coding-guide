import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./no-helper-in-component-file.js";

describe("no-helper-in-component-file", () => {
  ruleTester.run("no-helper-in-component-file", rule, {
    valid: [
      {
        code: "export const Widget = () => <div />;\nconst useStyles = () => ({ root: {} });",
        filename: "widget.tsx",
      },
      {
        code: "export const formatLabel = (label: string): string => label.trim();",
        filename: "widget.utils.ts",
      },
      {
        code: "export const formatLabel = (label: string): string => label.trim();",
        filename: "labels.tsx",
      },
      {
        code: "export const Widget = () => { const format = (v: string) => v.trim(); return <div>{format('a')}</div>; };",
        filename: "widget.tsx",
      },
      {
        code: "const createStyles = () => StyleSheet.create({});\nexport const Widget = () => <div style={createStyles()} />;",
        filename: "widget.tsx",
      },
      {
        code: "const render = () => <span />;\nexport const Widget = () => <div>{render()}</div>;",
        filename: "widget.tsx",
      },
      {
        code: "const helper = () => 1;\nit('works', () => { render(<div />); });",
        filename: "widget.test.tsx",
      },
    ],
    invalid: [
      {
        code: "const setIp = (ip: string) => store.setIp(ip);\nconst onSave = () => store.save();\nexport const Widget = () => <input onChange={setIp} onBlur={onSave} />;",
        filename: "widget.tsx",
        errors: [
          { messageId: "moveHelper", data: { name: "setIp", utilsFile: "widget.utils.ts" } },
          { messageId: "moveHelper", data: { name: "onSave", utilsFile: "widget.utils.ts" } },
        ],
      },
      {
        code: "export const Widget = () => <div>{getLabel(true)}</div>;\nconst getLabel = (on: boolean): string => (on ? 'on' : 'off');",
        filename: "src/features/widget.tsx",
        errors: [{ messageId: "moveHelper", data: { name: "getLabel", utilsFile: "widget.utils.ts" } }],
      },
      {
        code: "function getLabel(on: boolean): string { return on ? 'on' : 'off'; }\nexport function Widget() { return <div>{getLabel(true)}</div>; }",
        filename: "widget.tsx",
        errors: [{ messageId: "moveHelper", data: { name: "getLabel", utilsFile: "widget.utils.ts" } }],
      },
      {
        code: "export const Widget = observer(() => <div />);\nexport const toKey = (id: string): string => `k-${id}`;",
        filename: "widget.tsx",
        errors: [{ messageId: "moveHelper", data: { name: "toKey", utilsFile: "widget.utils.ts" } }],
      },
    ],
  });
});
