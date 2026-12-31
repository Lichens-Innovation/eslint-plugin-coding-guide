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
      {
        name: "style hook next to its component",
        code: "export const Widget = () => { const styles = useStyles(); return <View style={styles.root} />; };\nconst useStyles = () => { const theme = useAppTheme(); return StyleSheet.create({ root: { padding: theme.spacing(1) } }); };",
        filename: "widget.tsx",
      },
      {
        name: "named style hook with parameters, below its component",
        code: "export const Card = ({ isSelected }: Props) => <View style={useCardStyles(isSelected)} />;\nfunction useCardStyles(isSelected: boolean) { return useMemo(() => ({ opacity: isSelected ? 1 : 0.5 }), [isSelected]); }",
        filename: "card.tsx",
      },
      {
        name: "exported style hook below a function-declaration component",
        code: "export function Widget() { return <View style={useStyles().root} />; }\nexport const useStyles = () => StyleSheet.create({ root: {} });",
        filename: "widget.tsx",
      },
      {
        name: "style hook below a memo-wrapped component calling it from a callback",
        code: "export const Widget = memo(() => { const render = () => useStyles().root; return <View style={render()} />; });\nconst useStyles = () => StyleSheet.create({ root: {} });",
        filename: "widget.tsx",
      },
      {
        name: "style hook below every component calling it",
        code: "const Header = () => <View style={useStyles().header} />;\nexport const Widget = () => <View style={useStyles().root}><Header /></View>;\nconst useStyles = () => StyleSheet.create({ header: {}, root: {} });",
        filename: "widget.tsx",
      },
      {
        name: "unused style hook below the first component",
        code: "export const Widget = () => <View />;\nconst useStyles = () => StyleSheet.create({ root: {} });",
        filename: "widget.tsx",
      },
      {
        name: "style hook below the sub-component that calls it, above a later component",
        code: "const Row = () => <View style={useRowStyles().row} />;\nconst useRowStyles = () => StyleSheet.create({ row: {} });\nexport const List = () => <View><Row /></View>;",
        filename: "list.tsx",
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
      {
        name: "style hook exempt, logic hook in the same file still reported",
        code: "const useStyleOptions = () => useState({});\nexport const Widget = () => <View style={useStyles().root} />;\nconst useStyles = () => StyleSheet.create({ root: {} });",
        filename: "widget.tsx",
        errors: [{ messageId: "moveHook", data: { name: "useStyleOptions", hookFile: "use-style-options.ts" } }],
      },
      {
        name: "style hook declared above its component",
        code: "const useStyles = () => StyleSheet.create({ root: {} });\nexport const Widget = () => <View style={useStyles().root} />;",
        filename: "widget.tsx",
        errors: [{ messageId: "styleHookBelowComponent", data: { name: "useStyles", component: "Widget" } }],
      },
      {
        name: "style hook above the component that calls it, below an unrelated one",
        code: "const Header = () => <View />;\nfunction useStyles() { return StyleSheet.create({ root: {} }); }\nexport const Widget = () => <View style={useStyles().root}><Header /></View>;",
        filename: "widget.tsx",
        errors: [{ messageId: "styleHookBelowComponent", data: { name: "useStyles", component: "Widget" } }],
      },
      {
        name: "style hook between two components calling it",
        code: "const Header = () => <View style={useStyles().header} />;\nconst useStyles = () => StyleSheet.create({ header: {}, root: {} });\nexport const Widget = () => <View style={useStyles().root}><Header /></View>;",
        filename: "widget.tsx",
        errors: [{ messageId: "styleHookBelowComponent", data: { name: "useStyles", component: "Widget" } }],
      },
      {
        name: "exported style hook function above its component",
        code: "export function useStyles(compact: boolean) { return StyleSheet.create({ root: { padding: compact ? 4 : 8 } }); }\nexport const Widget = () => <View style={useStyles(true).root} />;",
        filename: "widget.tsx",
        errors: [{ messageId: "styleHookBelowComponent", data: { name: "useStyles", component: "Widget" } }],
      },
      {
        name: "names that only look like style hooks are still moved out",
        code: "const useStyle = () => ({});\nconst useStylesheet = () => ({});\nexport const Widget = () => <View style={[useStyle(), useStylesheet()]} />;",
        filename: "widget.tsx",
        errors: [
          { messageId: "moveHook", data: { name: "useStyle", hookFile: "use-style.ts" } },
          { messageId: "moveHook", data: { name: "useStylesheet", hookFile: "use-stylesheet.ts" } },
        ],
      },
      {
        name: "unused style hook above the first component",
        code: "const useStyles = () => StyleSheet.create({ root: {} });\nexport const Widget = () => <View />;",
        filename: "widget.tsx",
        errors: [{ messageId: "styleHookBelowComponent", data: { name: "useStyles", component: "Widget" } }],
      },
    ],
  });
});
