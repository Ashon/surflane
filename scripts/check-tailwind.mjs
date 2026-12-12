// Compiles @surflane/design-tokens/tailwind.css with Tailwind CSS v4 the way
// docs/frameworks.md recommends, then checks every mapped utility, that Tailwind
// never redefines a Surflane token, and in Chromium the layer contract: utilities
// override Surflane, Surflane overrides Preflight, a theme preset overrides the
// tokens, unlayered application CSS overrides everything, and dark: follows
// data-theme.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import tailwind from '@tailwindcss/postcss'
import { chromium } from 'playwright'
import {
  accentPresets,
  createTheme,
} from '@surflane/design-tokens/theme-builder'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const bridge = readFileSync(
  resolve(root, 'packages/tokens/tailwind.css'),
  'utf8',
)
const catalog = JSON.parse(
  readFileSync(resolve(root, 'packages/tokens/catalog.json'), 'utf8'),
)
const mappings = [
  ...bridge
    .slice(bridge.indexOf('@theme inline reference'))
    .matchAll(/^ {2}(--[\w-]+): var\((--[\w-]+)\);$/gm),
].map(([, theme, token]) => ({ theme, token }))

// The utility each theme variable produces, and the declaration it must contain.
const expectations = []
for (const { theme, token } of mappings) {
  const [, namespace, name] = theme.match(/^--([a-z]+(?:-weight)?)-?(.*)$/)
  const value = `var(${token})`
  const expect = (utility, declaration) =>
    expectations.push({ utility, declaration })
  if (namespace === 'color') expect(`bg-${name}`, `background-color: ${value}`)
  else if (namespace === 'spacing' && name)
    expect(`p-${name}`, `padding: ${value}`)
  else if (namespace === 'spacing')
    expect('p-10', `padding: calc(${value} * 10)`)
  else if (namespace === 'container')
    expect(`max-w-${name}`, `max-width: ${value}`)
  else if (namespace === 'radius')
    expect(`rounded-${name}`, `border-radius: ${value}`)
  else if (namespace === 'shadow') expect(`shadow-${name}`, value)
  else if (namespace === 'font-weight')
    expect(`font-${name}`, `font-weight: ${value}`)
  else if (namespace === 'font') expect(`font-${name}`, `font-family: ${value}`)
  else if (namespace === 'text' && /--(line-height|letter-spacing)$/.test(name))
    expect(`text-${name.replace(/--(line-height|letter-spacing)$/, '')}`, value)
  else if (namespace === 'text') expect(`text-${name}`, `font-size: ${value}`)
  else if (namespace === 'tracking')
    expect(`tracking-${name}`, `letter-spacing: ${value}`)
  else if (namespace === 'ease')
    expect(`ease-${name}`, `transition-timing-function: ${value}`)
  else throw new Error(`No expectation for ${theme}`)
}
const browserUtilities = [
  'surf-button',
  'px-8',
  'rounded-sheet',
  'text-ink-muted',
  'text-title',
  'font-display',
  'dark:bg-surface',
  'md:flex',
  'max-md:hidden',
  'phone:block',
]
const source = [
  ...new Set([...expectations.map((e) => e.utility), ...browserUtilities]),
]

const compile = (imports) =>
  postcss([tailwind({ base: root, optimize: false })]).process(
    `@import 'tailwindcss';\n${imports}\n@source inline("${source.join(' ')}");\n`,
    { from: resolve(root, 'check-tailwind.css') },
  )

// 1. Only Tailwind and the bridge: Tailwind must not declare any Surflane token.
const alone = (await compile("@import '@surflane/design-tokens/tailwind.css';"))
  .css
for (const { name } of catalog.tokens)
  assert(
    !new RegExp(`(^|[\\s;{])${name}\\s*:`).test(alone),
    `Tailwind declares the Surflane token ${name}`,
  )
assert(
  !/--([\w-]+)\s*:\s*var\(--\1\)/.test(alone),
  'Tailwind emits a self-referencing theme variable',
)
const rule = (css, utility) => {
  // Tailwind escapes every character a class selector cannot hold as it is.
  const selector = `.${utility.replace(/[^\w-]/g, '\\$&')}`
  const start = css.indexOf(`${selector} {`)
  return start < 0 ? '' : css.slice(start, css.indexOf('}', start))
}
for (const { utility, declaration } of expectations)
  assert(
    rule(alone, utility).includes(declaration),
    `${utility} should contain "${declaration}"`,
  )

// Breakpoints: md starts at 761px, where Surflane's phone layout (760px and
// narrower) ends, and phone: is that range.
const inMedia = (css, query, utility) => {
  const start = css.indexOf(query)
  return start >= 0 && rule(css.slice(start), utility) !== ''
}
assert(
  inMedia(alone, '@media (width >= 47.5625rem)', 'md:flex'),
  'md: should start at 47.5625rem (761px)',
)
assert(
  inMedia(alone, '@media (width < 47.5625rem)', 'max-md:hidden'),
  'max-md: should end before 47.5625rem',
)
assert(
  inMedia(alone, '@media (max-width: 760px)', 'phone:block'),
  'phone: should apply at 760px and narrower',
)

// 1b. The strict bridge: only Surflane's names make utilities, and spacing takes the
// token steps by name.
const kept = {
  'p-4': 'padding: var(--surf-space-4)',
  'gap-12': 'gap: var(--surf-space-12)',
  'm-0': 'margin: var(--surf-space-0)',
  'p-page': 'padding: var(--surf-layout-page-inset)',
  'bg-surface': 'background-color: var(--surf-surface)',
  'text-ink-muted': 'color: var(--surf-ink-muted)',
  'text-caption': 'font-size: var(--surf-type-caption-size)',
  'font-medium': 'font-weight: var(--surf-weight-medium)',
  'rounded-sheet': 'border-radius: var(--surf-radius-sheet)',
  'ease-out': 'transition-timing-function: var(--surf-ease-out)',
}
const cleared = [
  'p-1.5',
  'p-7',
  'gap-9',
  'text-xs',
  'text-lg',
  'font-semibold',
  'font-sans',
  'leading-tight',
  'tracking-wide',
  'bg-red-500',
  'bg-white',
  'text-black',
  'rounded-xl',
  'shadow-lg',
  'ease-in-out',
]
const strict = (
  await postcss([tailwind({ base: root, optimize: false })]).process(
    `@import 'tailwindcss';\n@import '@surflane/design-tokens/tailwind-strict.css';\n@source inline("${[...Object.keys(kept), ...cleared].join(' ')}");\n`,
    { from: resolve(root, 'check-tailwind.css') },
  )
).css
for (const { name } of catalog.tokens)
  assert(
    !new RegExp(`(^|[\\s;{])${name}\\s*:`).test(strict),
    `The strict bridge declares the Surflane token ${name}`,
  )
for (const [utility, declaration] of Object.entries(kept))
  assert(
    rule(strict, utility).includes(declaration),
    `strict: ${utility} should contain "${declaration}"`,
  )
for (const utility of cleared)
  assert.equal(
    rule(strict, utility),
    '',
    `strict: ${utility} should make nothing`,
  )
console.log(
  `tailwind-strict.css: ${Object.keys(kept).length} Surflane utilities kept, ${cleared.length} Tailwind defaults and off-step spacings cleared`,
)

// 2. The documented setup: every Surflane stylesheet, a theme preset and the shadcn
// bridge in Tailwind's components layer, utilities last. The preset loads before the
// tokens here on purpose: its layer, not its position, makes it win.
const { css } =
  await compile(`@import '@surflane/design-tokens/themes/accent-violet.css' layer(components);
@import '@surflane/ui/all.css' layer(components);
@import '@surflane/design-tokens/shadcn.css' layer(components);
@import '@surflane/design-tokens/tailwind.css';`)
const violet = createTheme({ accent: accentPresets.violet }).light[
  '--surf-brand'
]
// Each stylesheet arrives once: Tailwind keeps duplicate imports, so a nested import
// graph would repeat their rules and multiply the output. A shared base rule and a
// component rule appear once, and the whole stays under a bound that a second copy of
// the components would pass.
for (const selector of [
  '@keyframes surf-progress-pulse',
  '.surf-card-footer {',
])
  assert.equal(
    css.split(selector).length - 1,
    1,
    `Tailwind output should hold ${selector} once`,
  )
assert(
  css.length < 480 * 1024,
  `Tailwind output is ${Math.round(css.length / 1024)} KB; Surflane stylesheets repeat`,
)

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.setContent(`<!doctype html>
<html data-theme="light"><head><style>${css}</style>
<style>.app-padding { padding-inline: 2px }</style></head>
<body class="surf-typography">
  <button id="button" class="surf-button px-8 rounded-sheet" data-variant="primary">Run</button>
  <button id="plain" class="surf-button" data-variant="primary">Plain</button>
  <button id="app" class="surf-button app-padding">App</button>
  <i id="violet" style="color: ${violet}"></i>
  <i id="primary" style="color: var(--primary)"></i>
  <p id="text" class="text-ink-muted text-title font-display">Title</p>
  <div data-theme="dark"><span id="dark" class="dark:bg-surface">Dark</span>
    <div data-theme="light"><span id="island" class="dark:bg-surface">Light island</span></div>
  </div>
  <span id="light" class="dark:bg-surface">Light</span>
  <i id="tokens" style="color: var(--surf-ink-muted); border-radius: var(--surf-radius-sheet); font-size: var(--surf-type-title-size)"></i>
  <div data-theme="dark"><i id="surface" style="background: var(--surf-surface)"></i></div>
</body></html>`)
  const style = (id, property) =>
    page.$eval(
      `#${id}`,
      (el, property) => getComputedStyle(el)[property],
      property,
    )
  // A utility in the utilities layer overrides the component layer.
  assert.equal(
    await style('button', 'paddingLeft'),
    '32px',
    'px-8 overrides .surf-button',
  )
  // Surflane in the components layer overrides Preflight's button reset in base.
  assert.notEqual(
    await style('plain', 'paddingLeft'),
    '0px',
    '.surf-button overrides Preflight',
  )
  // A theme preset overrides the tokens, whichever loads first.
  const brand = await style('violet', 'color')
  assert.equal(
    await style('plain', 'backgroundColor'),
    brand,
    'the accent preset sets --surf-brand',
  )
  assert.equal(await style('primary', 'color'), brand, 'shadcn --primary')
  // Unlayered application CSS overrides every layer.
  assert.equal(
    await style('app', 'paddingLeft'),
    '2px',
    'unlayered CSS overrides .surf-button',
  )
  assert.equal(
    await style('button', 'borderTopLeftRadius'),
    await style('tokens', 'borderTopLeftRadius'),
    'rounded-sheet uses --surf-radius-sheet',
  )
  assert.equal(
    await style('text', 'color'),
    await style('tokens', 'color'),
    'text-ink-muted',
  )
  assert.equal(
    await style('text', 'fontSize'),
    await style('tokens', 'fontSize'),
    'text-title',
  )
  const surface = await style('surface', 'backgroundColor')
  assert.equal(
    await style('dark', 'backgroundColor'),
    surface,
    'dark: inside data-theme="dark"',
  )
  for (const id of ['island', 'light'])
    assert.equal(
      await style(id, 'backgroundColor'),
      'rgba(0, 0, 0, 0)',
      `dark: must not apply to #${id}`,
    )
  // Without a theme attribute the tokens follow the system, and so does dark:.
  for (const colorScheme of ['dark', 'light']) {
    const system = await browser.newPage({ colorScheme })
    await system.setContent(`<!doctype html>
<html><head><style>${css}</style></head>
<body><span id="system" class="dark:bg-surface">System</span>
  <div data-theme="light"><span id="island" class="dark:bg-surface">Light</span></div>
</body></html>`)
    const background = (id) =>
      system.$eval(`#${id}`, (el) => getComputedStyle(el).backgroundColor)
    assert.equal(
      (await background('system')) !== 'rgba(0, 0, 0, 0)',
      colorScheme === 'dark',
      `dark: follows a ${colorScheme} system setting`,
    )
    assert.equal(
      await background('island'),
      'rgba(0, 0, 0, 0)',
      'dark: skips a light region',
    )
    await system.close()
  }
} finally {
  await browser.close()
}
console.log(
  `Tailwind bridge: ${mappings.length} theme variables, ${expectations.length} utilities and the browser contract verified`,
)
