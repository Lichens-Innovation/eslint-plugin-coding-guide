import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./no-hook-in-component-file.js";

describe("no-hook-in-component-file", () => {
  ruleTester.run("no-hook-in-component-file", rule, {
    valid: [
      {
        code: "export const useCounter = () => useState(0);",
        filename: "use-counter.ts",
      },
      {
        code: "export const useCounter = () => useState(0);",
        filename: "use-counter.tsx",
      },
      {
        code: "import { useCounter } from './use-counter';\nexport const Widget = () => { const [count] = useCounter(); return <div>{count}</div>; };",
        filename: "widget.tsx",
      },
      {
        code: "const useFixture = () => useState(0);\nit('works', () => { render(<div />); });",
        filename: "widget.test.tsx",
      },
      {
        code: "export const Widget = () => { const useLocal = () => 1; return <div>{useLocal()}</div>; };",
        filename: "widget.tsx",
      },
    ],
    invalid: [
      {
        name: "component returning a ternary of JSX",
        code: "const useItems = () => useState([]);\nexport const List = ({ isLoading }: Props) => (isLoading ? <Spinner /> : <ul />);",
        filename: "list.tsx",
        errors: [{ messageId: "moveHook", data: { name: "useItems", hookFile: "use-items.ts" } }],
      },
      {
        name: "component returning JSX from a nested branch",
        code: "const useItems = () => useState([]);\nexport function List({ items }: Props) { if (items.length > 0) { return <ul />; } return null; }",
        filename: "list.tsx",
        errors: [{ messageId: "moveHook", data: { name: "useItems", hookFile: "use-items.ts" } }],
      },
      {
        code: "const useWidgetState = () => useState(0);\nexport const Widget = () => { const [count] = useWidgetState(); return <div>{count}</div>; };",
        filename: "src/features/widget.tsx",
        errors: [{ messageId: "moveHook", data: { name: "useWidgetState", hookFile: "use-widget-state.ts" } }],
      },
      {
        code: "function useLabel(on: boolean) { return useMemo(() => (on ? 'on' : 'off'), [on]); }\nexport function Widget() { return <div>{useLabel(true)}</div>; }",
        filename: "widget.tsx",
        errors: [{ messageId: "moveHook", data: { name: "useLabel", hookFile: "use-label.ts" } }],
      },
      {
        code: "export const Widget = observer(() => <div />);\nexport const useWidgetStore = () => useContext(StoreContext);",
        filename: "widget.tsx",
        errors: [{ messageId: "moveHook", data: { name: "useWidgetStore", hookFile: "use-widget-store.ts" } }],
      },
      {
        code: "export const ThemeProvider = ({ children }: PropsWithChildren) => <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;\nexport const useTheme = () => useContext(ThemeContext);",
        filename: "theme-provider.tsx",
        errors: [{ messageId: "moveHook", data: { name: "useTheme", hookFile: "use-theme.ts" } }],
      },
      {
        code: "const useA = () => 1;\nconst useHTTPClient = () => 2;\nexport const Widget = () => <div>{useA() + useHTTPClient()}</div>;",
        filename: "widget.tsx",
        errors: [
          { messageId: "moveHook", data: { name: "useA", hookFile: "use-a.ts" } },
          { messageId: "moveHook", data: { name: "useHTTPClient", hookFile: "use-http-client.ts" } },
        ],
      },
    ],
  });
});
