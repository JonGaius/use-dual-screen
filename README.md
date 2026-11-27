# use-dual-screen

**Your page on a foldable: two screens, one hinge, and usually a layout cut in half.**

`use-dual-screen` tells you when the page spans two screens (Surface Duo, Galaxy Fold, Pixel Fold…), how they are arranged, and exactly where the hinge is — in React and in SCSS.

![The demo spanned across two screens (emulated in Chrome): one pane per screen, the hinge drawn where the hook reports it](docs/dual-screen.png)

```tsx
import { useDualScreen } from 'use-dual-screen'

function Layout() {
  const { spanning, segments, hinge } = useDualScreen()
  if (spanning === 'side-by-side') return <><List /><Detail /></> // one per screen
  return <List />
}
```

```scss
@use 'use-dual-screen/dual-screen' as dual;

.page {
  @include dual.split-on-hinge;   // two columns, gutter = the hinge
}
.sidebar {
  @include dual.compact(900px) {  // narrow screen OR spanning: each screen is only half wide
    display: none;
  }
}
```

## What you get

- **`useDualScreen()`** → `{ spanning: 'none' | 'side-by-side' | 'stacked', isDual, segments, hinge }`
- **`useSegment(0 | 1)`** → the rectangle of one screen
- **`getDualScreen()`** — outside React
- SCSS: `side-by-side`, `stacked`, `compact($bp)`, `split-on-hinge`

## Why a library

Foldable support on the web has gone through three APIs in five years. This hook tries them all, newest first:

1. the **Viewport Segments API** — `window.viewport.segments`
2. the legacy **Window Segments API** — `window.getWindowSegments()` (early Surface Duo browsers)
3. **media queries** — `horizontal-viewport-segments` / `vertical-viewport-segments`, and the legacy `screen-spanning`

and re-renders when the device is folded, unfolded or rotated.

## Try it without a foldable

Chrome DevTools → device toolbar → pick a dual-screen or foldable device, or use the *Device posture* emulation. Then:

```bash
pnpm install
pnpm dev
```

## License

[MIT](LICENSE) © 2026 Jonathan Gaius Kambire
