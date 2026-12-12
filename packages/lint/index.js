// Surflane's rules for application code. Inside the packages the same rules are gates
// (scripts/check-package.mjs); an app gets them here, so a product built on Surflane
// keeps to the tokens without an honor system. Each finding names its rule, and a line
// can opt out with a `surflane-lint-ignore` comment on it or on the line before, so
// every exception is visible in the code.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import postcss from 'postcss'

/** Each rule and what it asks for. */
export const rules = {
  'no-raw-color':
    'Take a color from a token, such as var(--surf-ink-muted), or derive one from a token with color-mix() or a relative color.',
  'no-raw-length':
    'Take spacing, radius, type and shadow from tokens, such as var(--surf-space-4) for 16px.',
  'no-part-styling':
    'A rule that selects a Surflane part sets only custom properties. Change the part through its props, data attributes or tokens.',
  'no-arbitrary-value':
    'An arbitrary value skips the tokens. Use a named utility, or a token as [var(--surf-…)].',
  'no-off-scale-spacing':
    'Spacing utilities take the token steps 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16 and 20.',
  'no-default-palette':
    "Tailwind's default palette is outside the theme. Use a Surflane color, such as bg-surface or text-ink-muted.",
  'no-default-type':
    "Tailwind's default type scale and weights are outside the theme. Use a role, such as text-body or text-caption, and font-regular or font-medium.",
}

/** The steps of --surf-space-*, which are also the strict Tailwind spacing names. */
export const spaceSteps = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20]

const ignoreMark = 'surflane-lint-ignore'

function position(source, index) {
  const before = source.slice(0, index)
  const line = before.split('\n').length
  return { line, column: index - before.lastIndexOf('\n') }
}

function ignored(lines, line) {
  return (
    lines[line - 1]?.includes(ignoreMark) ||
    lines[line - 2]?.includes(ignoreMark)
  )
}

// The text inside the parentheses that open at `open`, or the rest of the value.
function group(text, open) {
  let depth = 0
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '(') depth += 1
    else if (text[i] === ')') {
      depth -= 1
      if (depth === 0) return text.slice(open + 1, i)
    }
  }
  return text.slice(open + 1)
}

// A value with every var() removed, so a token's fallback isn't read as a literal.
function withoutVars(value) {
  let out = value
  for (let at = out.indexOf('var('); at !== -1; at = out.indexOf('var(')) {
    const inner = group(out, at + 3)
    out = `${out.slice(0, at)}${out.slice(at + 4 + inner.length + 1)}`
  }
  return out
}

const colorProperty =
  /^(color|background(-color|-image)?|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?|outline(-color)?|fill|stroke|(box|text)-shadow|caret-color|accent-color|text-decoration(-color)?|column-rule(-color)?|stop-color|flood-color|scrollbar-color)$/
const namedColor =
  /(^|[\s,(])(white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|silver|maroon|navy|teal|olive|lime|aqua|fuchsia)(?=$|[\s,)])/i
const colorFunction = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi

function rawColor(property, value) {
  const hex = value.match(/(^|[\s,(])(#[0-9a-f]{3,8})\b/i)
  if (hex) return hex[2]
  for (const match of value.matchAll(colorFunction)) {
    const inner = group(value, match.index + match[0].length - 1)
    // A color derived from a token, such as oklch(from var(--surf-danger) l c h / 0.5).
    if (inner.includes('var(')) continue
    return `${match[1]}(${inner})`
  }
  if (!property.startsWith('--')) {
    const named = value.match(namedColor)
    if (named) return named[2]
  }
  return null
}

const lengthProperty =
  /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left|font-size|line-height|letter-spacing|word-spacing|border(-(start|end|top|bottom)-(start|end|left|right))?-radius|box-shadow|text-shadow|outline-offset|text-indent|scroll-margin|scroll-padding)(-[a-z-]+)?$/
const literalLength = /(?<![\w.#-])-?\d*\.?\d+(?:px|rem|em)\b/g
const hairline = new Set(['0px', '1px', '-1px', '0rem', '0em'])

// The last compound of a selector, without what functional pseudo-classes hold: the
// element the rule styles.
function subject(selector) {
  let depth = 0
  let start = 0
  for (let i = 0; i < selector.length; i += 1) {
    const char = selector[i]
    if (char === '(' || char === '[') depth += 1
    else if (char === ')' || char === ']') depth -= 1
    else if (depth === 0 && /[\s>+~]/.test(char)) start = i + 1
  }
  let compound = selector.slice(start)
  for (let at = compound.search(/:[\w-]+\(/); at !== -1;) {
    const open = compound.indexOf('(', at)
    const inner = group(compound, open)
    compound = `${compound.slice(0, open)}${compound.slice(open + inner.length + 2)}`
    at = compound.search(/:[\w-]+\(/)
  }
  return compound
}

/**
 * Lints a stylesheet.
 * @param {string} source
 * @param {string} [file]
 */
export function lintCss(source, file = 'input.css') {
  const lines = source.split('\n')
  const findings = []
  const report = (node, rule, text, message = rules[rule]) => {
    const { line, column } = node.source.start
    if (ignored(lines, line)) return
    findings.push({ file, line, column, rule, text, message })
  }
  const root = postcss.parse(source, { from: file })
  root.walkDecls((decl) => {
    if (decl.parent?.type === 'atrule' && decl.parent.name === 'property')
      return
    const property = decl.prop.toLowerCase()
    if (property.startsWith('--') || colorProperty.test(property)) {
      const color = rawColor(property, decl.value)
      if (color) report(decl, 'no-raw-color', `${decl.prop}: ${color}`)
    }
    if (property === 'font-weight' && /^\d{3}$/.test(decl.value.trim()))
      report(
        decl,
        'no-raw-length',
        `${decl.prop}: ${decl.value}`,
        'Take a weight from a token, such as var(--surf-weight-medium).',
      )
    if (!lengthProperty.test(property)) return
    for (const length of withoutVars(decl.value).match(literalLength) ?? [])
      if (!hairline.has(length))
        report(decl, 'no-raw-length', `${decl.prop}: ${length}`)
  })
  root.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && /keyframes$/.test(rule.parent.name))
      return
    const sets = rule.nodes.filter(
      (node) => node.type === 'decl' && !node.prop.startsWith('--'),
    )
    if (!sets.length) return
    const parts = rule.selectors.filter((selector) =>
      /\.surf-[\w-]+/.test(subject(selector)),
    )
    if (parts.length)
      report(rule, 'no-part-styling', `${parts[0]} { ${sets[0].prop}: … }`)
  })
  return findings
}

// String literals in a chunk of code, with their offsets; a template's ${…} parts are
// left out.
function literals(code, offset) {
  const found = []
  for (const match of code.matchAll(/'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g)) {
    const value = (match[1] ?? match[2] ?? match[3]).replace(
      /\$\{[^}]*\}/g,
      (part) => ' '.repeat(part.length),
    )
    found.push({ value, index: offset + match.index + 1 })
  }
  return found
}

function balanced(source, open, close, from) {
  let depth = 0
  for (let i = from; i < source.length; i += 1) {
    if (source[i] === open) depth += 1
    else if (source[i] === close) {
      depth -= 1
      if (depth === 0) return source.slice(from, i + 1)
    }
  }
  return source.slice(from)
}

// Every class string in a file: class and className attributes, and the arguments of
// the usual class helpers.
function classStrings(source) {
  const found = new Map()
  const add = (items) => {
    for (const item of items) found.set(item.index, item)
  }
  for (const match of source.matchAll(/\b(?:className|class)\s*=\s*/g)) {
    const at = match.index + match[0].length
    const char = source[at]
    if (char === '"' || char === "'") {
      const end = source.indexOf(char, at + 1)
      add([{ value: source.slice(at + 1, end), index: at + 1 }])
    } else if (char === '{') add(literals(balanced(source, '{', '}', at), at))
  }
  for (const match of source.matchAll(
    /\b(?:cn|clsx|cx|classnames|classNames|twMerge|twJoin|cva|tv)\s*\(/g,
  )) {
    const at = match.index + match[0].length - 1
    add(literals(balanced(source, '(', ')', at), at))
  }
  return [...found.values()]
}

const spacingUtility =
  /^-?(p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|right|bottom|left|start|end|scroll-m[xytrblse]?|scroll-p[xytrblse]?)-(\d+(?:\.\d+)?)$/
const colorUtility =
  '(bg|text|border(?:-[xytrblse])?|ring|ring-offset|outline|fill|stroke|from|via|to|divide|placeholder|caret|accent|decoration|shadow|inset-shadow|inset-ring)'
const paletteUtility = new RegExp(
  `^${colorUtility}-((slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|[1-9]00|950)|white|black)(/\\d+)?$`,
)
const typeUtility =
  /^(text-(xs|sm|base|lg|xl|[2-9]xl)(\/\S+)?|font-(thin|extralight|light|normal|semibold|bold|extrabold|black)|leading-(none|tight|snug|normal|relaxed|loose|\d+(\.\d+)?))$/

// The utility a class token applies, without its variants and important mark.
function utility(token) {
  let depth = 0
  let start = 0
  for (let i = 0; i < token.length; i += 1) {
    if (token[i] === '[' || token[i] === '(') depth += 1
    else if (token[i] === ']' || token[i] === ')') depth -= 1
    else if (depth === 0 && token[i] === ':') start = i + 1
  }
  return token.slice(start).replace(/^!|!$/g, '')
}

function classFinding(name) {
  const bracket = name.indexOf('[')
  if (bracket !== -1) {
    const inner = name.slice(bracket + 1, name.lastIndexOf(']'))
    // A token as the value, or a custom property set through an arbitrary property.
    if (/^var\(--surf-[\w-]+\)$/.test(inner) || /^--[\w-]+:/.test(inner))
      return null
    return 'no-arbitrary-value'
  }
  const spacing = name.match(spacingUtility)
  if (spacing && !spaceSteps.includes(Number(spacing[2])))
    return 'no-off-scale-spacing'
  if (paletteUtility.test(name)) return 'no-default-palette'
  if (typeUtility.test(name)) return 'no-default-type'
  return null
}

/**
 * Lints the class strings of a component or page file: TSX, JSX, JS, HTML, Vue,
 * Svelte or Astro.
 * @param {string} source
 * @param {string} [file]
 */
export function lintMarkup(source, file = 'input.tsx') {
  const lines = source.split('\n')
  const findings = []
  for (const { value, index } of classStrings(source))
    for (const match of value.matchAll(/\S+/g)) {
      const rule = classFinding(utility(match[0]))
      if (!rule) continue
      const { line, column } = position(source, index + match.index)
      if (ignored(lines, line)) continue
      findings.push({
        file,
        line,
        column,
        rule,
        text: match[0],
        message: rules[rule],
      })
    }
  return findings
}

const markupExtensions = new Set([
  '.tsx',
  '.jsx',
  '.ts',
  '.js',
  '.mjs',
  '.html',
  '.vue',
  '.svelte',
  '.astro',
  '.mdx',
])
const skipped = new Set(['node_modules', 'dist', 'build', '.git', '.next'])

/** The CSS and markup files under each path, skipping dependencies and build output. */
export function collectFiles(paths) {
  const files = []
  const visit = (path) => {
    if (statSync(path).isDirectory()) {
      for (const name of readdirSync(path).sort())
        if (!skipped.has(name)) visit(join(path, name))
    } else if (extname(path) === '.css' || markupExtensions.has(extname(path)))
      files.push(path)
  }
  for (const path of paths) visit(path)
  return files
}

/** Lints one file by its extension. */
export function lintFile(file) {
  const source = readFileSync(file, 'utf8')
  return extname(file) === '.css'
    ? lintCss(source, file)
    : lintMarkup(source, file)
}
