import { describe } from "vitest";

import { ruleTester } from "../rule-tester.js";
import rule from "./max-mutable-refs.js";

const mutableRefs = (count: number): string =>
  Array.from({ length: count }, (_, index) => `const ref${index} = useRef(0);\n  ref${index}.current = 1;`).join(
    "\n  "
  );

describe("max-mutable-refs", () => {
  ruleTester.run("max-mutable-refs", rule, {
    valid: [
      {
        name: "three mutable refs (at the default limit)",
        code: `const useThing = () => {\n  ${mutableRefs(3)}\n};`,
      },
      {
        name: "element refs that are only attached, never written",
        code: `
          const Form = () => {
            const a = useRef(null);
            const b = useRef(null);
            const c = useRef(null);
            const d = useRef(null);
            return <View><TextInput ref={a} /><TextInput ref={b} /><TextInput ref={c} /><TextInput ref={d} /></View>;
          };
        `,
      },
      {
        name: "refs read through .current but never written",
        code: `
          const useThing = () => {
            const a = useRef(0); const b = useRef(0); const c = useRef(0); const d = useRef(0);
            return a.current + b.current + c.current + d.current;
          };
        `,
      },
      {
        name: "mutable refs spread across separate hooks",
        code: `
          const useFirst = () => {\n  ${mutableRefs(3)}\n};
          const useSecond = () => {\n  ${mutableRefs(3)}\n};
        `,
      },
      {
        name: "writes to a nested property of .current do not count",
        code: `
          const useThing = () => {
            const a = useRef({ x: 0 }); const b = useRef({ x: 0 }); const c = useRef({ x: 0 }); const d = useRef({ x: 0 });
            a.current.x = 1; b.current.x = 1; c.current.x = 1; d.current.x = 1;
          };
        `,
      },
      {
        name: "custom max",
        code: `const useThing = () => {\n  ${mutableRefs(5)}\n};`,
        options: [{ max: 5 }],
      },
    ],
    invalid: [
      {
        name: "four mutable refs in an arrow hook",
        code: `const useThing = () => {\n  ${mutableRefs(4)}\n};`,
        errors: [{ messageId: "tooManyMutableRefs", data: { name: "useThing", count: 4, max: 3 } }],
      },
      {
        name: "writes inside nested callbacks, update and compound assignments, React.useRef",
        code: `
          function Player() {
            const timer = React.useRef(null);
            const offset = useRef(0);
            const count = useRef(0);
            const latest = useRef<number>(0);
            useEffect(() => {
              timer.current = setInterval(() => { count.current++; offset.current += 1; }, 100);
              latest.current = 2;
            }, []);
            return null;
          }
        `,
        errors: [{ messageId: "tooManyMutableRefs", data: { name: "Player", count: 4, max: 3 } }],
      },
      {
        name: "component wrapped in observer, only mutable refs counted",
        code: `
          const Map = observer(() => {
            const container = useRef(null);
            ${mutableRefs(4)}
            return <div ref={container} />;
          });
        `,
        errors: [{ messageId: "tooManyMutableRefs", data: { name: "Map", count: 4, max: 3 } }],
      },
      {
        name: "custom max",
        code: `const useThing = () => {\n  ${mutableRefs(2)}\n};`,
        options: [{ max: 1 }],
        errors: [{ messageId: "tooManyMutableRefs", data: { name: "useThing", count: 2, max: 1 } }],
      },
    ],
  });
});
