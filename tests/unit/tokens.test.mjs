// Token contracts: the namespace, theme selectors and the contrast each role promises.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { converter, differenceEuclidean } from 'culori'
import { contrast, rawValue, resolve } from './token-colors.mjs'

// How far two colors sit apart, and every pair of a list's places.
const separate = differenceEuclidean('oklab')
function* combinations(length) {
  for (let a = 0; a < length; a++)
    for (let b = a + 1; b < length; b++) yield [a, b]
}

const tokensDir = new URL('../../packages/tokens/', import.meta.url)
const read = (file) => readFileSync(new URL(file, tokensDir), 'utf8')
// Tailwind's and shadcn's own names stay theirs: those bridges map onto --surf-*.
const ownFiles = [
  'tokens.css',
  'foundation-tokens.css',
  'typography-rendering.css',
  'motion.css',
  ...readdirSync(new URL('themes/', tokensDir)).map((file) => `themes/${file}`),
]

test('every custom property the token files declare is --surf-*', () => {
  for (const file of ownFiles) {
    const foreign = [...read(file).matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)]
      .map((match) => match[1])
      .filter((name) => !name.startsWith('--surf-'))
    assert.deepEqual([...new Set(foreign)], [], file)
  }
})

test('data-theme selectors name only dark or light', () => {
  for (const file of [...ownFiles, 'shadcn.css']) {
    const loose = read(file).match(
      /\[data-theme(?=[\]=])(?!=['"](?:dark|light)['"]\])[^\]]*\]/g,
    )
    assert.equal(loose, null, `${file}: ${loose}`)
  }
})

// [foreground, background, minimum ratio]: the targets the color foundation states.
const pairs = [
  ['--surf-ink', '--surf-canvas', 4.5],
  ['--surf-ink-body', '--surf-canvas', 4.5],
  ['--surf-ink-muted', '--surf-canvas', 4.5],
  ['--surf-control-border', '--surf-canvas', 3],
  ...['success', 'caution', 'danger', 'info', 'progress', 'neutral'].flatMap(
    (tone) => [
      [`--surf-status-${tone}-fg`, `--surf-status-${tone}-bg`, 4.5],
      [`--surf-status-${tone}-border`, '--surf-canvas', 3],
      // A BottomNavigation badge's count, in canvas color on the tone's fill.
      ['--surf-canvas', `--surf-status-${tone}-fg`, 4.5],
      // A Stat's status text, and its value past a threshold, on a card.
      [`--surf-status-${tone}-fg`, '--surf-surface', 4.5],
    ],
  ),
  // Every categorical chart color reads as a mark on the sheet and on a card.
  ...Array.from({ length: 24 }, (_, index) => [
    [`--surf-chart-category-${index + 1}`, '--surf-canvas', 3],
    [`--surf-chart-category-${index + 1}`, '--surf-surface', 3],
  ]).flat(),
]
for (const theme of ['dark', 'light'])
  for (const [foreground, background, minimum] of pairs)
    test(`${foreground} on ${background} reaches ${minimum}:1 in ${theme}`, () => {
      const ratio = contrast(foreground, background, theme)
      assert.ok(ratio >= minimum, `${ratio.toFixed(2)}:1`)
    })

// Contrast says a mark is visible; it does not say two marks differ. The categorical
// ramp must also keep its colors apart, or a twenty-four series chart reads as a
// repeat. 0.05 in OKLab is what a set that large can be: the twenty hues designers
// reach for, Tableau's, sit at 0.054 at its closest pair. The twelve reach 0.092
// dark and 0.087 light; the second dozen hold the floor.
test('the categorical ramp keeps every pair of its colors apart', () => {
  for (const theme of ['dark', 'light']) {
    const colors = Array.from({ length: 24 }, (_, index) =>
      resolve(`--surf-chart-category-${index + 1}`, theme),
    )
    for (const [a, b] of combinations(colors.length)) {
      const away = separate(colors[a], colors[b])
      assert.ok(
        away >= 0.05,
        `category-${a + 1} and category-${b + 1} in ${theme}: ${away.toFixed(3)}`,
      )
    }
  }
})
// A series' color comes from its place in the order, so the colors that sit beside
// each other in a legend must also differ for the one reader in twelve who sees red
// and green alike. Machado et al. (2009) at full severity simulates protanopia and
// deuteranopia; the order keeps neighbors 0.12 apart in OKLab under both, where
// 0.08 is the floor a chart can rely on color alone, and 0.15 apart to everyone.
// The first eight are the series a chart colors before it folds the rest away.
const toLinear = converter('lrgb')
const deficiencies = [
  [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
]
const simulate = (color, matrix) => {
  const { r, g, b } = toLinear(color)
  const [x, y, z] = matrix.map(([u, v, w]) =>
    Math.min(1, Math.max(0, u * r + v * g + w * b)),
  )
  return { mode: 'lrgb', r: x, g: y, b: z }
}
test('neighbors in the categorical order stay apart with protanopia and deuteranopia', () => {
  for (const theme of ['dark', 'light']) {
    const colors = Array.from({ length: 8 }, (_, index) =>
      resolve(`--surf-chart-category-${index + 1}`, theme),
    )
    for (let index = 1; index < colors.length; index++) {
      const [a, b] = [colors[index - 1], colors[index]]
      const seen = separate(a, b)
      assert.ok(
        seen >= 0.15,
        `category-${index} and category-${index + 1} in ${theme}: ${seen.toFixed(3)}`,
      )
      for (const matrix of deficiencies) {
        const away = separate(simulate(a, matrix), simulate(b, matrix))
        assert.ok(
          away >= 0.12,
          `category-${index} and category-${index + 1} in ${theme} with a color-vision deficiency: ${away.toFixed(3)}`,
        )
      }
    }
  }
})
test('brand as a mark reads at 3:1 on the light canvas', () => {
  assert.ok(contrast('--surf-brand-mark', '--surf-canvas', 'light') >= 3)
})

test('a brand mark reads 3:1 on either recessed track, and beside a selected fill', () => {
  // A track is --surf-recessed: the surface on the sheet, the canvas in a card. A
  // range end sits beside in-range days on --surf-selected.
  for (const theme of ['dark', 'light']) {
    assert.ok(contrast('--surf-brand-mark', '--surf-surface', theme) >= 3)
    assert.ok(contrast('--surf-brand-mark', '--surf-canvas', theme) >= 3)
    assert.ok(contrast('--surf-brand-mark', '--surf-selected', theme) >= 3)
  }
})

test('a status mark without words reads 3:1 on the sheet, on a card and beside a selected fill', () => {
  // A dot or an avatar's marker has no words to carry its tone: it is a graphic,
  // held to the non-text contrast of 3:1 on every plane it sits on.
  for (const theme of ['dark', 'light'])
    for (const tone of [
      'success',
      'danger',
      'caution',
      'info',
      'progress',
      'neutral',
    ])
      for (const plane of [
        '--surf-canvas',
        '--surf-surface',
        '--surf-selected',
      ]) {
        const ratio = contrast(`--surf-status-${tone}-mark`, plane, theme)
        assert.ok(
          ratio >= 3,
          `${theme} ${tone} on ${plane}: ${ratio.toFixed(2)}`,
        )
      }
})

test("a selected row's edge reads 3:1 against its fill and the sheet", () => {
  for (const theme of ['dark', 'light']) {
    assert.ok(contrast('--surf-selected-edge', '--surf-selected', theme) >= 3)
    assert.ok(contrast('--surf-selected-edge', '--surf-canvas', theme) >= 3)
  }
})

test('a focus ring drawn inside a filled day reads 3:1 on that fill', () => {
  // Calendar days ring inside themselves: the shared color on a selected day,
  // the color written on brand on a range end.
  for (const theme of ['dark', 'light']) {
    assert.ok(
      contrast('--surf-interaction-focus', '--surf-selected', theme) >= 3,
    )
    assert.ok(contrast('--surf-on-brand', '--surf-brand-mark', theme) >= 3)
  }
})

test('a skeleton stays visible on the canvas in both themes', () => {
  // --surf-surface was 1.07:1 on white; the skeleton tokens keep a visible shape.
  for (const theme of ['dark', 'light'])
    assert.ok(contrast('--surf-skeleton-base', '--surf-canvas', theme) >= 1.2)
})

test('selected text stays visible on a selected row', () => {
  for (const theme of ['dark', 'light'])
    assert.ok(
      contrast('--surf-selection-background', '--surf-selected', theme) > 1.2,
    )
})

test('success is green, apart from the brand cyan', () => {
  const success = resolve('--surf-success', 'dark'),
    brand = resolve('--surf-brand', 'dark')
  assert.ok(success.h > 120 && success.h < 170, `hue ${success.h}`)
  assert.ok(Math.abs(success.h - brand.h) > 40)
})

// A relative color converts its origin to oklch, and converting a mix Chrome 157 drops
// the hue of a color under about 0.02 chroma and paints it as red: a mix stays a plain
// color-mix(), and an origin is an oklch color or a mix that keeps a clear hue.
function* relativeOrigins(value) {
  for (const match of value.matchAll(/oklch\(\s*from\s+/g)) {
    const start = match.index + match[0].length
    const open = value.indexOf('(', start)
    const word = /^[\w-]+/.exec(value.slice(start))[0]
    if (open !== start + word.length) {
      yield word
      continue
    }
    let depth = 0
    for (let i = open; i < value.length; i++) {
      if (value[i] === '(') depth++
      else if (value[i] === ')' && --depth === 0) {
        yield value.slice(start, i + 1)
        break
      }
    }
  }
}
function originKind(expression, theme) {
  const value = expression.trim()
  const alias = /^var\((--surf-[\w-]+)\)$/.exec(value)
  if (alias) return originKind(rawValue(alias[1], theme), theme)
  if (value.startsWith('oklch(')) return 'oklch'
  if (value.startsWith('color-mix(')) return 'mix'
  return value
}
function assertOrigin(origin, theme, where) {
  const kind = originKind(origin, theme)
  if (kind === 'oklch') return
  assert.equal(kind, 'mix', `${where}: origin ${origin} is ${kind}`)
  const { c } = resolve(origin, theme)
  assert.ok(c >= 0.03, `${where}: origin ${origin} has ${c.toFixed(4)} chroma`)
}
test('a relative color takes an oklch origin, or a mix that keeps its hue', () => {
  const catalog = JSON.parse(read('catalog.json'))
  // A token only a scope sets, like the density roles, has no theme value to read.
  const themed = catalog.tokens.filter(({ variants }) =>
    variants.some((variant) => variant.context === ':root'),
  )
  for (const { name } of themed)
    for (const theme of ['dark', 'light']) {
      const value = rawValue(name, theme)
      for (const origin of relativeOrigins(value))
        assertOrigin(origin, theme, `${name} (${theme})`)
    }
  const sheets = [
    ...['css/foundations/', 'css/presentation/', 'ui/src/'].flatMap((folder) =>
      readdirSync(new URL(`../${folder}`, tokensDir))
        .filter((file) => file.endsWith('.css'))
        .map((file) => new URL(`../${folder}${file}`, tokensDir)),
    ),
    new URL('shadcn.css', tokensDir),
  ]
  for (const sheet of sheets)
    for (const origin of relativeOrigins(readFileSync(sheet, 'utf8')))
      for (const theme of ['dark', 'light'])
        assertOrigin(origin, theme, sheet.pathname.split('/packages/')[1])
})

test("a placeholder reads 4.5:1 in its field, and stays apart from the field's value", () => {
  // The placeholder is its own role, so an empty field can be told from a filled
  // one at a glance: in light it is Gray 60, well under the value's near-black.
  for (const theme of ['dark', 'light']) {
    assert.ok(
      contrast(
        '--surf-control-placeholder',
        '--surf-control-background',
        theme,
      ) >= 4.5,
    )
    assert.ok(
      contrast('--surf-ink', '--surf-control-placeholder', theme) >= 1.4,
      theme,
    )
  }
  // Light secondary text sits a clear step under body text, not a near-black.
  assert.ok(contrast('--surf-ink-body', '--surf-ink-muted', 'light') >= 2)
})
