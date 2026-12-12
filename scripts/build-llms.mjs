// Writes llms.txt (llmstxt.org), llms-full.txt and a Markdown copy of every catalog page
// into demo/public, so the catalog serves them next to the pages they describe. The
// catalog is a single-page app: a crawler or an AI tool fetching a page gets an empty
// shell, so the docs are generated here from the same data the pages render.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'demo/public')
const site = 'https://surflane.page'
const generated = [
  'llms.txt',
  'llms-full.txt',
  'tokens.md',
  'design-tokens.json',
  'docs',
  'components',
  'charts',
  'patterns',
  'foundations',
]

const vite = await createServer({
  root: join(root, 'demo'),
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true },
})
const {
  catalog,
  charts,
  componentPages,
  patterns,
  foundations,
  itemHref,
  stageLabels,
} = await vite.ssrLoadModule('/catalog.ts')
const { componentDocs } = await vite.ssrLoadModule('/componentDocs.ts')
// Each foundation page's English text, for its principles and rule tables.
const foundationText = {}
const contentSamples = {}
for (const item of foundations) {
  if (item.id === 'tokens') continue
  const name =
    item.id === 'themes' ? 'Theme' : item.id[0].toUpperCase() + item.id.slice(1)
  const module = await vite.ssrLoadModule(`/i18n/pages/${name}Foundation.ts`)
  foundationText[item.id] = module.text.en
  if (item.id === 'content')
    Object.assign(contentSamples, {
      templates: module.templateSamples,
      terms: module.glossaryTerms,
    })
}
const layoutText = {
  grid: (await vite.ssrLoadModule('/i18n/pages/LayoutGridGuide.ts')).text.en,
  collections: (await vite.ssrLoadModule('/i18n/pages/CollectionGuide.ts')).text
    .en,
}
// Table's Guidelines section: each rule list the page shows beside a working design.
const tableGuidelines = (
  await vite.ssrLoadModule('/i18n/pages/TableGuidelines.ts')
).text.en
await vite.close()
const tokens = JSON.parse(
  readFileSync(join(root, 'packages/tokens/catalog.json'), 'utf8'),
)
const pkg = JSON.parse(
  readFileSync(join(root, 'packages/ui/package.json'), 'utf8'),
)
const frameworks = readFileSync(join(root, 'docs/frameworks.md'), 'utf8')

const cell = (value) =>
  String(value).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, ' ')
const text = (value) =>
  Array.isArray(value) ? value.map((item) => `- ${item}`).join('\n') : value
const page = (item) => `${site}${itemHref(item)}`
const markdownUrl = (item) => `${page(item)}.md`
const available = (items) => items.filter((item) => item.stage === 'available')

// The README and the coverage doc state the catalog's size. Write it from the registry,
// so the numbers cannot drift; CI fails when the committed text is stale.
const counts = `${available(foundations).length} foundations, ${available(componentPages).length} components, ${available(charts).length} charts and ${available(patterns).length} patterns`
for (const file of ['README.md', 'docs/catalog-coverage.md']) {
  const path = join(root, file)
  const source = readFileSync(path, 'utf8')
  const marker = /<!-- catalog-counts -->[^<]*<!-- \/catalog-counts -->/
  if (!marker.test(source))
    throw new Error(`${file} lacks the <!-- catalog-counts --> marker`)
  const next = source.replace(
    marker,
    `<!-- catalog-counts -->${counts}<!-- /catalog-counts -->`,
  )
  if (next !== source) writeFileSync(path, next)
}

// Token tables by category; the first variant is the default (dark) context.
const tokenTable = (categories) => {
  const rows = tokens.tokens.filter((token) =>
    categories.includes(token.category),
  )
  if (!rows.length) return ''
  const light = (token) =>
    token.variants.find((variant) => variant.context.includes('light'))
      ?.value ?? ''
  return [
    '| Token | Tier | Default (dark) | Light | Description |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map(
      (token) =>
        `| \`${token.name}\` | ${token.tier} | ${cell(token.variants[0].value)} | ${cell(light(token))} | ${cell(token.description)} |`,
    ),
  ].join('\n')
}
const foundationTokens = {
  layout: ['Layout', 'Spacing'],
  typography: ['Typography'],
  color: ['Color', 'Status'],
  interaction: ['Controls'],
  motion: ['Motion'],
  layers: ['Layers'],
  iconography: ['Shape'],
}

const ruleTable = (headers, rows) =>
  [
    `| ${headers.map(cell).join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`),
  ].join('\n')
const list = (items) => items.map((item) => `- ${item}`).join('\n')
// The rules a foundation page states beyond its principles, as text an agent can read.
const foundationRules = {
  content: () => {
    const t = foundationText.content
    return [
      `## ${t.sections.writing}`,
      '',
      ruleTable(
        [t.writingColumns[0], t.writingColumns[3]],
        t.copyExamples.map((row) => [row.context, row.review]),
      ),
      '',
      `${t.writingErrorBefore}[${t.writingErrorLink}](${site}/foundations/accessibility.md)${t.writingErrorAfter}`,
      '',
      t.writingKorean,
      '',
      `## ${t.sections.templates}`,
      '',
      t.templatesIntro,
      '',
      ruleTable(
        t.templateColumns,
        t.templates.map((situation, index) => [
          situation,
          ...contentSamples.templates[index],
        ]),
      ),
      '',
      `## ${t.sections.glossary}`,
      '',
      t.glossaryIntro,
      '',
      ruleTable(
        t.glossaryColumns,
        t.glossary.map((concept, index) => [
          concept,
          ...contentSamples.terms[index],
        ]),
      ),
      '',
      `## ${t.sections.formatting}`,
      '',
      t.formattingRules,
      '',
      t.truncationNote,
      '',
      `## ${t.sections.direction}`,
      '',
      t.directionIntro.replace(/ The RTL preview checks layout only\.$/, ''),
      '',
      `## ${t.sections.labels}`,
      '',
      t.labelsIntro,
      '',
      t.labelsOrder,
      '',
      t.labelsServer,
    ]
  },
  hierarchy: () => {
    const t = foundationText.hierarchy
    return [
      `## ${t.sections.order}`,
      '',
      t.orderIntro,
      '',
      ruleTable(
        ['Step', 'Tier', 'Role'],
        t.tiers.map((tier) => [tier.step, tier.name, tier.role]),
      ),
      '',
      `## ${t.sections.planes}`,
      '',
      list(t.planeRules),
      '',
      `## ${t.sections.elevation}`,
      '',
      list(t.elevationRules),
      '',
      `## ${t.sections.lines}`,
      '',
      list(t.lineRules),
      '',
      `## ${t.sections.points}`,
      '',
      list(t.pointRules),
    ]
  },
  accessibility: () => {
    const t = foundationText.accessibility
    return [
      `## ${t.sections.responsibilities}`,
      '',
      t.responsibilitiesIntro,
      '',
      ruleTable(
        [t.areaHeader, t.buildHeader, t.checkHeader],
        t.responsibilities,
      ),
      '',
      `## ${t.sections.recovery}`,
      '',
      t.recoveryNotes,
      '',
      `## ${t.sections.announcements}`,
      '',
      list(t.announcements),
      '',
      `## ${t.sections.testing}`,
      '',
      list(t.testing),
      '',
      t.testingClosing,
    ]
  },
  layout: () => {
    const t = foundationText.layout
    const { grid, collections } = layoutText
    return [
      `## ${t.sections.containers}`,
      '',
      t.containersIntro,
      '',
      ruleTable(
        [t.containerHeader, t.maxWidthHeader, t.tokenHeader, t.useHeader],
        t.containers,
      ),
      '',
      `## ${t.sections['grid-system']}`,
      '',
      grid.intro,
      '',
      ruleTable(
        [grid.viewport, grid.layoutTracks, grid.defaultGutter, grid.equalCards],
        grid.rows,
      ),
      '',
      grid.autoColumns,
      '',
      grid.bleed,
      '',
      `## ${t.sections.density}`,
      '',
      t.densityIntro,
      '',
      ruleTable([t.densityPartHeader, t.densityCompactHeader], t.densityRows),
      '',
      t.densityUse,
      '',
      t.densityFloor,
      '',
      `## ${t.sections.collections}`,
      '',
      collections.intro,
      '',
      ruleTable(
        [collections.partHeader, collections.ruleHeader],
        collections.rules,
      ),
    ]
  },
}

function itemMarkdown(item) {
  const head = [
    `# ${item.name}`,
    '',
    `> ${item.summary}`,
    '',
    `${item.kind[0].toUpperCase()}${item.kind.slice(1)} · ${stageLabels[item.stage]} · ${page(item)}`,
  ]
  const doc = componentDocs[item.id]
  if (item.kind === 'foundation') {
    const table = tokenTable(foundationTokens[item.id] ?? [])
    const principles = foundationText[item.id]?.principles ?? []
    const rules = foundationRules[item.id]?.() ?? []
    return [
      ...head,
      ...(principles.length
        ? [
            '',
            '## Principles',
            '',
            ...principles.map(([title, body]) => `- **${title}** ${body}`),
          ]
        : []),
      ...(rules.length ? ['', ...rules] : []),
      '',
      'The page shows these rules with live examples.',
      ...(table ? ['', '## Tokens', '', table] : []),
    ].join('\n')
  }
  if (!doc) return head.join('\n')
  const guidelines = item.id === 'table' ? tableGuidelineMarkdown() : []
  return [
    ...head,
    '',
    '## Usage',
    '',
    text(doc.usage),
    '',
    text(doc.avoid),
    '',
    '## Anatomy',
    '',
    '```text',
    doc.anatomy,
    '```',
    '',
    '## Keyboard and accessibility',
    '',
    text(doc.keyboard),
    '',
    '## API',
    '',
    '| Prop | Contract | Default |',
    '| --- | --- | --- |',
    ...doc.props.map((row) => `| ${row.map(cell).join(' | ')} |`),
    '',
    '## Tokens',
    '',
    doc.tokens.map((token) => `- \`${token}\``).join('\n'),
    '',
    '## Example',
    '',
    '```tsx',
    doc.code,
    '```',
    ...guidelines,
  ].join('\n')
}

// Every titled rule list of Table's Guidelines, in the page's order.
function tableGuidelineMarkdown() {
  const t = tableGuidelines
  const sections = Object.keys(t)
    .filter(
      (key) =>
        key.endsWith('Title') && Array.isArray(t[`${key.slice(0, -5)}Rules`]),
    )
    .map((key) => [t[key], t[`${key.slice(0, -5)}Rules`]])
  return [
    '',
    '## Guidelines',
    '',
    t.intro,
    ...sections.flatMap(([title, rules]) => [
      '',
      `### ${title}`,
      '',
      list(rules),
    ]),
  ]
}

const intro = [
  '# Surflane',
  '',
  `> A design system for platform development: OKLCH design tokens (@surflane/design-tokens) and accessible React 19 components built on Base UI (@surflane/ui), with tested application patterns. Version ${pkg.version}.`,
  '',
  'Install the packages and Base UI: `npm install @surflane/ui @surflane/design-tokens @surflane/css @base-ui/react`. They are ESM-only and need React 19.',
  '',
  '- Import the CSS once: `@surflane/ui/all.css` brings every stylesheet in its cascade layer. With Tailwind CSS v4, import it with `layer(components)`.',
  '- Set `data-theme="light"` or `"dark"` on `<html>` before paint. Any element can carry `data-theme` to re-theme its subtree.',
  '- In React Server Components, use flat part names such as `DialogRoot` instead of `Dialog.Root`.',
  '- LineChart, AreaChart, BarChart, DatePicker, Markdown and Tree import from `@surflane/ui/chart`, `/date-picker`, `/markdown` and `/tree`, and need their optional peers: `recharts`, `react-aria-components`, `react-markdown` with `remark-gfm`, and `@headless-tree/core` with `@headless-tree/react` and `@tanstack/react-virtual`. Code highlights only inside `<SyntaxHighlighting>` from `@surflane/ui/syntax-highlighting`, which needs `shiki`.',
  '- `SizeProvider size="small"` resizes a whole composition, including portals.',
  '- Style with tokens through `var(--token-name)`, never raw values. With Tailwind CSS v4, import `@surflane/design-tokens/tailwind.css`.',
  '- To theme, import a preset with the stylesheets, such as `@surflane/design-tokens/themes/stone.css` or `themes/accent-violet.css`, or generate CSS with `createTheme` and `themeCss` from `@surflane/design-tokens/theme-builder`. For shadcn/ui, import `@surflane/design-tokens/shadcn.css`.',
  '- Give each control a name that describes its purpose, connect errors to their controls, and signal state with more than color.',
  '',
  '## Rules for screens',
  '',
  '- Build hierarchy in this order, heaviest first: planes (tone regions) >> elevation (what floats over the work) >> lines (control edges) >> points (type, icons, color on one word). Reach for the next tier only when the one before cannot do the job; never nest a card in a card.',
  '- One primary action per area. Name actions by verb and object (Restart service), not OK or Submit.',
  "- Consoles run at compact density: `SizeProvider density='compact'` on a whole region, never on single parts. Forms, documents and phone-first screens stay at the default density. Density moves space; on touch every target stays 44px.",
  '- A component follows its region, the shell follows the window: AppShell.Page, Dialog, Sheet and Drawer bodies and Dashboard.Panel are regions, and parts in one narrower than 30rem reflow as on a phone.',
  "- A missing value shows a dash (—, `missingValue`), never 0: zero is a value. Format numbers with `formatNumber`, `formatCurrency` and `formatPercent`, sizes, rates and spans with `formatBytes`, `formatBitRate` and `formatDuration`, and times with `formatDateTime` and `formatRelativeTime`, all from `@surflane/ui/format`; pass the reader's locale (and, for dates, time zone) explicitly so the server and client agree. A unit follows the locale's spacing: 1.5 GiB in English, 1.5GiB in Korean.",
  '- An error names the cause and the fix and keeps what the reader entered. Report success only when the work is done. Announce a change that does not move focus in a role=status region, once.',
  '- For a Korean app, wrap it in `KoreanLabels` from `@surflane/ui/labels-ko`, so every built-in name and announcement is Korean. Korean copy describes with -합니다 and instructs with -하세요.',
  '- Status always pairs color with an icon or a word. Charts take the categorical palette; a series is never told apart by color alone in forced colors or print.',
]

const links = (items) =>
  available(items).map(
    (item) => `- [${item.name}](${markdownUrl(item)}): ${item.summary}`,
  )
const index = [
  ...intro,
  '',
  '## Docs',
  '',
  `- [Framework setup](${site}/docs/frameworks.md): install, CSS imports, theme, Tailwind CSS v4, Server Components, Next.js, React Router, Astro, and Vite`,
  `- [Design tokens](${site}/tokens.md): every token with its dark and light values`,
  `- [Full documentation](${site}/llms-full.txt): every page below in one file`,
  '',
  '## Foundations',
  '',
  ...links(foundations.filter((item) => item.id !== 'tokens')),
  '',
  '## Components',
  '',
  ...links(componentPages),
  '',
  '## Charts',
  '',
  ...links(charts),
  '',
  '## Patterns',
  '',
  ...links(patterns),
  '',
  '## Optional',
  '',
  `- [Token catalog (JSON)](${site}/design-tokens.json): token names, values per theme, aliases, and source lines`,
  '- [Changelog](https://github.com/Ashon/surflane/blob/main/CHANGELOG.md): release notes',
  '- [Source](https://github.com/Ashon/surflane): repository, examples, and tests',
  '',
].join('\n')

const tokensPage = [
  '# Design tokens',
  '',
  `> ${tokens.tokens.length} CSS custom properties. Reference them with \`var(--token-name)\`; never copy raw values into product code.`,
  '',
  'Each token has a tier. Reference tokens, the `--surf-gray-*` ramp, are for deriving your own semantics; components never read them. A base is a hue or scale step other tokens derive from, such as `--surf-danger` or `--surf-space-4`: override it, and everything derived from it follows. A role names what a value is for, and a component token tunes one component. Override the lowest tier that holds the change.',
  '',
  ...tokens.categories.flatMap((category) => [
    `## ${category}`,
    '',
    tokenTable([category]),
    '',
  ]),
].join('\n')

for (const path of generated)
  rmSync(join(out, path), { recursive: true, force: true })
const write = (path, content) => {
  mkdirSync(dirname(join(out, path)), { recursive: true })
  writeFileSync(
    join(out, path),
    content.endsWith('\n') ? content : content + '\n',
  )
}
const pages = available(catalog).filter((item) => item.id !== 'tokens')
for (const item of pages)
  write(`${itemHref(item).slice(1)}.md`, itemMarkdown(item))
write('tokens.md', tokensPage)
write('docs/frameworks.md', frameworks)
write('design-tokens.json', JSON.stringify(tokens, null, 2))
write('llms.txt', index)
write(
  'llms-full.txt',
  [
    ...intro,
    '',
    frameworks.replace(/^# .*\n/, '# Framework setup\n'),
    ...pages.map(itemMarkdown),
    tokensPage,
  ].join('\n\n'),
)
console.log(
  `llms.txt: ${pages.length} pages, ${tokens.tokens.length} tokens (demo/public)`,
)
