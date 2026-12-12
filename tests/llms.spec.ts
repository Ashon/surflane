import { test, expect } from '@playwright/test'
import { waitForCatalogReady } from './catalog-ready'
import { catalog, itemHref } from '../demo/catalog'
import { componentDocs } from '../demo/componentDocs'

test('llms.txt indexes every available page as Markdown and the footer links to it', async ({
  page,
  request,
}) => {
  const index = await (await request.get('/llms.txt')).text()
  expect(index.startsWith('# Surflane\n\n> ')).toBe(true)
  for (const item of catalog.filter(
    (item) => item.stage === 'available' && item.id !== 'tokens',
  )) {
    const href = `${itemHref(item)}.md`
    expect(index, item.id).toContain(`(https://surflane.page${href})`)
    // The dev server answers unknown paths with the app shell, so check the content.
    const markdown = await (await request.get(href)).text()
    expect(markdown.startsWith(`# ${item.name}\n`), href).toBe(true)
    const doc = componentDocs[item.id]
    if (doc) {
      expect(markdown, href).toContain('## Keyboard and accessibility')
      expect(markdown, href).toContain(doc.code.split('\n')[0])
    }
  }
  for (const [path, start] of [
    ['/llms-full.txt', '# Surflane'],
    ['/tokens.md', '# Design tokens'],
    ['/docs/frameworks.md', '#'],
    ['/design-tokens.json', '{'],
  ])
    expect(
      (await (await request.get(path)).text()).startsWith(start),
      path,
    ).toBe(true)
  await page.goto('/')
  await waitForCatalogReady(page)
  await expect(
    page
      .locator('.catalog-site-footer')
      .getByRole('link', { name: 'llms.txt', exact: true }),
  ).toHaveAttribute('href', '/llms.txt')
})

// The markdown copies carry the rules a page states, not only its principles, so an
// agent that reads them builds screens by the same rules as a person reading the page.
test('the markdown copies carry each foundation rule and the screen rules', async ({
  request,
}) => {
  const read = async (path: string) => (await request.get(path)).text()
  const index = await read('/llms.txt')
  expect(index).toContain('## Rules for screens')
  for (const rule of ['planes', "density='compact'", 'KoreanLabels', '30rem'])
    expect(index, rule).toContain(rule)
  for (const [path, sections] of [
    [
      '/foundations/content.md',
      [
        '## Interface text',
        '## Numbers, dates, and time zones',
        '## Component labels',
      ],
    ],
    [
      '/foundations/hierarchy.md',
      ['## Hierarchy order', '## Planes', '## Points'],
    ],
    [
      '/foundations/accessibility.md',
      ['## Errors and recovery', '## Announcements', '## Testing'],
    ],
    [
      '/components/table.md',
      ['## Guidelines', '### Sorting', '### Row actions'],
    ],
  ] as const) {
    const markdown = await read(path)
    for (const section of sections) expect(markdown, path).toContain(section)
  }
  expect(await read('/llms-full.txt')).toContain('KoreanLabels')
})
