# coding-guide/max-mutable-refs

Limits the number of **mutable** `useRef` values declared in a single component or hook. A ref is mutable when the code writes to it through `.current` (`ref.current = x`, `ref.current += x`, `ref.current++`), anywhere in the function including nested callbacks.

Past a handful, those refs are a hidden object: plain mutable state with methods spread across closures. A class instance (created once with `useState(() => new X())`) or a few dedicated hooks make that state and its behaviour explicit.

Not counted: refs only attached through `ref={…}` or only read, and writes to nested properties (`ref.current.x = …`). The error is reported on the first ref past the limit.

## ❌ Incorrect

```tsx
const useFollowCaret = ({ lineHeight }: Args) => {
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const viewportHeight = useRef(0);
  const scrollY = useRef(0);
  const caretY = useRef(0);

  const onViewportLayout = (event: LayoutChangeEvent) => {
    viewportHeight.current = event.nativeEvent.layout.height;
    // …
  };
  // scrollY.current = …, caretY.current = …, scrollViewRef via ref={} (not counted)
};
```

## ✅ Correct

```tsx
class CaretFollower {
  private viewportHeight = 0;
  private scrollY = 0;
  private caretY = 0;

  onViewportLayout = (event: LayoutChangeEvent): void => {
    this.viewportHeight = event.nativeEvent.layout.height;
    // …
  };
}

const [caretFollower] = useState(() => new CaretFollower(lineHeight));
```

## Options

- `max` (`number`) — the maximum number of mutable refs per component or hook. Defaults to `3`.

```js
{
  rules: {
    "coding-guide/max-mutable-refs": ["error", { max: 2 }],
  },
}
```
