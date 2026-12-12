<a href="https://surflane.page"><img src="https://surflane.page/brand/lockup-light.png" alt="Surflane" width="228" /></a>

# @surflane/lint

Surflane's rules for application code. Inside Surflane the same rules gate every release; this package brings them to an app built on [`@surflane/ui`](https://www.npmjs.com/package/@surflane/ui), so screens keep to the tokens without review catching every value.

```sh
npm install --save-dev @surflane/lint
npx surflane-lint src
```

It reads CSS files, and the class strings of TSX, JSX, HTML, Vue, Svelte and Astro files: `class` and `className` attributes and the arguments of `cn`, `clsx`, `cva` and similar helpers. It exits with 1 when it finds anything, so it can gate CI; `--json` prints the findings as JSON.

## Rules

| Rule                   | Flags                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `no-raw-color`         | A hex, `rgb()`, `oklch()` or named color, in a property or a custom property. A color derived from a token passes.  |
| `no-raw-length`        | A px, rem or em length in spacing, radius, type and shadow properties, and a numeric `font-weight`. 0 and 1px pass. |
| `no-part-styling`      | A rule whose selected element is a `.surf-*` part and that sets anything but custom properties.                     |
| `no-arbitrary-value`   | `text-[13px]`, `w-[37px]`. A token as `p-[var(--surf-space-4)]` and an arbitrary custom property pass.              |
| `no-off-scale-spacing` | A spacing utility off the token steps (0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20), such as `gap-1.5` or `p-7`.         |
| `no-default-palette`   | Tailwind's palette colors, such as `bg-red-500` and `text-white`.                                                   |
| `no-default-type`      | `text-xs` to `text-9xl`, weights other than `font-regular` and `font-medium`, and `leading-*`.                      |

To keep an exception, put a `surflane-lint-ignore` comment on the line or on the line before it, so the exception stays visible in the code. With Tailwind CSS v4, import `@surflane/design-tokens/tailwind-strict.css` as well: it removes Tailwind's own scales, so most of these classes don't compile in the first place.

## API

```js
import {
  lintCss,
  lintMarkup,
  lintFile,
  collectFiles,
  rules,
} from '@surflane/lint'

lintCss('.toolbar { padding: 12px }', 'app.css')
// [{ file: 'app.css', line: 1, column: 12, rule: 'no-raw-length', text: 'padding: 12px', message: '…' }]
```

## License

MIT OR Apache-2.0
