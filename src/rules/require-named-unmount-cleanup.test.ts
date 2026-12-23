import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./require-named-unmount-cleanup.js";

describe("require-named-unmount-cleanup", () => {
  ruleTester.run("require-named-unmount-cleanup", rule, {
    valid: [
      {
        code: `
        useEffect(() => {
          const onUnmount = () => {
            state.dispose();
          };
          return onUnmount;
        }, []);
      `,
      },
      {
        code: `
        useEffect(() => {
          const id = setInterval(tick, 1000);
          return () => clearInterval(id);
        }, []);
      `,
      },
      { code: "useEffect(() => () => scheduler.dispose(), [scheduler]);" },
      { code: "useEffect(() => () => scheduler.dispose());" },
      { code: "useEffect(() => dispose, []);" },
      { code: "useMemo(() => () => dispose(), []);" },
      { code: "useEffect(async () => () => dispose(), []);" },
    ],
    invalid: [
      {
        code: "useEffect(() => () => state.dispose(), []);",
        output: "useEffect(() => {\nconst onUnmount = () => state.dispose();\nreturn onUnmount;\n}, []);",
        errors: [{ messageId: "nameUnmountCleanup" }],
      },
      {
        code: "useLayoutEffect(() => () => { state.dispose(); }, []);",
        output: "useLayoutEffect(() => {\nconst onUnmount = () => { state.dispose(); };\nreturn onUnmount;\n}, []);",
        errors: [{ messageId: "nameUnmountCleanup" }],
      },
      {
        code: `
useEffect(() => {
  return () => {
    state.dispose();
  };
}, []);
      `,
        output: `
useEffect(() => {
  const onUnmount = () => {
    state.dispose();
  };
  return onUnmount;
}, []);
      `,
        errors: [{ messageId: "nameUnmountCleanup" }],
      },
      {
        code: "useEffect(function () { return function () { state.dispose(); }; }, []);",
        output:
          "useEffect(function () { const onUnmount = function () { state.dispose(); };\n                        return onUnmount; }, []);",
        errors: [{ messageId: "nameUnmountCleanup" }],
      },
      {
        code: "useEffect(() => (() => state.dispose()), []);",
        output: "useEffect(() => {\nconst onUnmount = () => state.dispose();\nreturn onUnmount;\n}, []);",
        errors: [{ messageId: "nameUnmountCleanup" }],
      },
      {
        code: "useEffect(() => {\n\treturn () => state.dispose();\n}, []);",
        output: "useEffect(() => {\n\tconst onUnmount = () => state.dispose();\n\treturn onUnmount;\n}, []);",
        errors: [{ messageId: "nameUnmountCleanup" }],
      },
      {
        code: "useEffect(() => {\n  return /* keep */ () => state.dispose();\n}, []);",
        output: null,
        errors: [{ messageId: "nameUnmountCleanup" }],
      },
      {
        code: "useEffect(() => () => onUnmount(), []);",
        output: null,
        errors: [{ messageId: "nameUnmountCleanup" }],
      },
    ],
  });
});
