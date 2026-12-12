import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { waitForCatalogReady } from './catalog-ready'

test.use({ reducedMotion: 'reduce' })
test('dashboard panels are named groups that show loading, refreshing, error and empty states', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const gpu = page.getByRole('group', { name: 'GPU temperature' })
  await expect(gpu).not.toHaveAttribute('aria-busy')
  await expect(
    gpu.getByRole('application', { name: 'GPU temperature' }),
  ).toBeVisible()
  // Titles line up across a row and come from the small size scheme; a collapsible
  // one's text lines up inside its taller toggle.
  const tops = await page
    .locator('.surf-dashboard-panel')
    .evaluateAll((panels) =>
      panels.map(
        (panel) =>
          (
            panel.querySelector('.surf-dashboard-panel-title-text') ??
            panel.querySelector('.surf-card-title')!
          ).getBoundingClientRect().top - panel.getBoundingClientRect().top,
      ),
    )
  expect(new Set(tops).size).toBe(1)
  // A compact dashboard titles its panels with the label role.
  await expect(gpu.locator('.surf-card-title')).toHaveCSS('font-size', '14px')
  // The description opens from the info button.
  await gpu.getByRole('button', { name: 'About GPU temperature' }).click()
  await expect(page.locator('.surf-popover')).toContainText(
    'The hottest GPU on each node',
  )
  await page.keyboard.press('Escape')
  await expect(
    gpu.getByRole('button', { name: 'About GPU temperature' }),
  ).toBeFocused()
  await expect(page.getByRole('group', { name: 'Failed jobs' })).toContainText(
    'No failed jobs in this range.',
  )
  await page.getByRole('button', { name: 'Refreshing', exact: true }).click()
  await expect(gpu).toHaveAttribute('aria-busy', 'true')
  const spinner = gpu.locator('.surf-dashboard-panel-header [role="status"]')
  await expect(spinner).toHaveText('Refreshing')
  // The values stay while new ones come.
  await expect(
    gpu.getByRole('application', { name: 'GPU temperature' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Loading', exact: true }).click()
  await expect(gpu.locator('.surf-skeleton')).toBeVisible()
  await expect(gpu).toHaveAttribute('aria-busy', 'true')
  await page.getByRole('button', { name: 'Error', exact: true }).click()
  await expect(gpu).toContainText('The metrics service did not answer.')
  await gpu.getByRole('button', { name: 'Retry' }).click()
  await expect(
    gpu.getByRole('application', { name: 'GPU temperature' }),
  ).toBeVisible()
  expect(
    (await new AxeBuilder({ page }).include('[data-preview-size]').analyze())
      .violations,
  ).toEqual([])
})
test('a dashboard names its region, caps its columns, titles in full and keeps stale values', async ({
  page,
}) => {
  await page.setViewportSize({ width: 2560, height: 1200 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const region = page.getByRole('region', { name: 'Cluster overview' })
  await expect(region).toBeVisible()
  // columns={3}: at 2000px, where six 20rem panels would fit, it still lays out three.
  expect(
    await region.evaluate((el) => {
      el.style.inlineSize = '2000px'
      const count = getComputedStyle(el).gridTemplateColumns.split(' ').length
      el.style.inlineSize = ''
      return count
    }),
  ).toBe(3)
  const disk = page.getByRole('group', { name: 'Free disk', exact: true })
  // A cut title shows in full on hover.
  await expect(disk.locator('.surf-card-title')).toHaveAttribute(
    'title',
    'Free disk',
  )
  // The group keeps a name of its own; the title already shows the measure.
  await expect(
    disk.getByRole('group', { name: 'Free disk by node', exact: true }),
  ).toBeVisible()
  await expect(disk.locator('.surf-stat-group-label')).toHaveCount(0)
  // A failed refresh keeps the last values under a caution with retry, and says
  // when they are from, in the dashboard's time zone.
  await page
    .getByRole('button', { name: 'Refresh failed', exact: true })
    .click()
  await expect(disk).toContainText(
    'These are the values from Oct 17, 2026, 11:30 PM UTC: the panel could not refresh.',
  )
  await expect(disk.locator('time')).toHaveAttribute(
    'datetime',
    '2026-10-17T23:30:00.000Z',
  )
  await expect(disk).toContainText('24 GiB')
  await expect(disk.getByRole('button', { name: 'Retry' })).toBeVisible()
})
test('a collapsible panel folds to its title and summary, and remembers it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const disk = page.getByRole('group', { name: 'Free disk', exact: true })
  const toggle = disk.getByRole('button', { name: 'Free disk', exact: true })
  const body = disk.locator('.surf-dashboard-panel-body')
  const summary = disk.locator('.surf-dashboard-panel-summary')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(toggle).toHaveAttribute(
    'aria-controls',
    (await body.getAttribute('id'))!,
  )
  await expect(summary).toHaveCount(0)
  const openHeight = await disk.evaluate((el) => el.offsetHeight)
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).not.toHaveAttribute('aria-controls')
  // Folded, the content is not there at all, and the summary says what matters.
  await expect(body).toHaveCount(0)
  await expect(summary).toHaveText('dgx-001 24 GiB, below the limit')
  // It keeps its own height instead of stretching to the row.
  const folded = await disk.evaluate((el) => ({
    height: el.offsetHeight,
    align: getComputedStyle(el).alignSelf,
  }))
  expect(folded.height).toBeLessThan(openHeight)
  expect(folded.align).toBe('start')
  // Folded, the panel is its header and its padding: no gap is left for the body.
  const fold = await disk.evaluate((el) => {
    const style = getComputedStyle(el)
    const header = el.querySelector('.surf-dashboard-panel-header')!
    return {
      height: el.getBoundingClientRect().height,
      inner:
        header.getBoundingClientRect().height +
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom),
    }
  })
  expect(fold.height).toBe(fold.inner)
  // The title stays whole while the summary takes what is left of the row.
  const title = disk.locator('.surf-dashboard-panel-title-text')
  expect(await title.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  )
  // A reload remembers it.
  await page.reload()
  await waitForCatalogReady(page)
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(body).toHaveCount(0)
  // Enter and Space unfold and fold from the keyboard.
  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(disk.getByText('24 GiB', { exact: true })).toBeVisible()
  await expect(toggle).toBeFocused()
  const chevron = disk.locator('.surf-dashboard-panel-chevron')
  await expect(chevron).toHaveCSS('rotate', '90deg')
  await page.keyboard.press('Space')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(chevron).toHaveCSS('rotate', 'none')
  // Right to left, the folded chevron points the reading way and opens downward.
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
  await page.keyboard.press('Space')
  await expect(chevron).toHaveCSS('rotate', '-90deg')
  await page.evaluate(() => (document.documentElement.dir = 'ltr'))
  expect(
    (await new AxeBuilder({ page }).include('[data-preview-size]').analyze())
      .violations,
  ).toEqual([])
})
test('a compact density tightens the dashboard and keeps controls at their size on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const panel = page.getByRole('group', { name: 'Free disk', exact: true })
  await expect(page.locator('.surf-dashboard')).toHaveCSS('row-gap', '12px')
  await expect(panel).toHaveCSS('padding-top', '12px')
  await expect(panel).toHaveCSS('row-gap', '8px')
  // Titles take the label role, 14/20px.
  await expect(panel.locator('.surf-card-title')).toHaveCSS('font-size', '14px')
  // Charts follow the density without a prop of their own.
  await expect(page.locator('.surf-chart').first()).toHaveAttribute(
    'data-density',
    'compact',
  )
  // On a phone the small controls stay 32px instead of growing to 44px.
  await page.setViewportSize({ width: 390, height: 900 })
  const refresh = page.getByRole('button', { name: 'Refresh now' })
  expect((await refresh.boundingBox())!.height).toBe(32)
})
test('dashboard panels share columns, span where they fit and stack on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const box = (name: string) =>
    page.getByRole('group', { name, exact: true }).boundingBox()
  const [gpu, disk, tokens] = await Promise.all([
    box('GPU temperature'),
    box('Free disk'),
    box('Tokens by project'),
  ])
  expect(disk!.y).toBe(tokens!.y)
  expect(gpu!.width).toBeCloseTo(tokens!.x + tokens!.width - disk!.x, 0)
  await page.setViewportSize({ width: 390, height: 900 })
  const [narrowGpu, narrowDisk] = await Promise.all([
    box('GPU temperature'),
    box('Free disk'),
  ])
  expect(narrowGpu!.x).toBe(narrowDisk!.x)
  expect(narrowGpu!.width).toBe(narrowDisk!.width)
  expect(
    await page
      .locator('.catalog-document-scroll')
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true)
})
test("a compact chart's view-table line is as compact as its table", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const summary = page
    .locator(".surf-chart[data-density='compact'] .surf-chart-table summary")
    .first()
  await expect(summary).toHaveCSS('font-size', '12px')
  // 18px caption leading and 4px above and below: over the 24px floor.
  expect(Math.round((await summary.boundingBox())!.height)).toBe(26)
})

test("a chart with height='fill' takes a stretched panel's room", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1200 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const panel = page.locator('.surf-dashboard-panel').first()
  const plot = panel.locator('.surf-chart-plot')
  const before = (await plot.boundingBox())!.height
  await panel.evaluate(
    (el) => ((el as HTMLElement).style.minBlockSize = '640px'),
  )
  await expect
    .poll(async () => (await plot.boundingBox())!.height)
    .toBeGreaterThan(before + 200)
  const [body, chart] = await Promise.all([
    panel.locator('.surf-dashboard-panel-body').boundingBox(),
    panel.locator('.surf-chart').boundingBox(),
  ])
  expect(
    Math.abs(body!.y + body!.height - (chart!.y + chart!.height)),
  ).toBeLessThan(2)
})
test("a panel's toolbar follows its title, takes the next line when the panel is narrow, and a refresh moves nothing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const tokens = page.getByRole('group', { name: 'Tokens by project' })
  const order = tokens.getByRole('group', { name: 'Order' })
  const title = tokens.locator('.surf-card-title')
  const room = tokens.locator('.surf-dashboard-panel-refresh')
  const at = async () => {
    const [toolbar, heading] = await Promise.all([
      order.boundingBox(),
      title.boundingBox(),
    ])
    return { toolbar: toolbar!, title: heading! }
  }
  // Right after the title, on its line; the spinner's room is kept between them.
  const ready = await at()
  expect(ready.toolbar.x).toBeGreaterThan(ready.title.x + ready.title.width)
  expect(
    Math.abs(
      ready.toolbar.y +
        ready.toolbar.height / 2 -
        (ready.title.y + ready.title.height / 2),
    ),
  ).toBeLessThanOrEqual(1)
  await expect(room).toHaveCSS('inline-size', '14px')
  await expect(room.getByRole('status')).toHaveCount(0)
  // It acts on the content.
  const labels = () => tokens.locator('.surf-bar-list-name').allTextContents()
  expect(await labels()).toEqual(['Harbor', 'Beacon', 'Tideline', 'Anchor'])
  await order.getByRole('button', { name: 'A–Z' }).click()
  await expect.poll(labels).toEqual(['Anchor', 'Beacon', 'Harbor', 'Tideline'])
  // A refresh fills the kept room: the toolbar stays where it was.
  const before = await at()
  await page.getByRole('button', { name: 'Refreshing', exact: true }).click()
  await expect(room.getByRole('status')).toHaveText('Refreshing')
  expect((await at()).toolbar).toEqual(before.toolbar)
  // A panel too narrow for both takes the toolbar to the next line, at the start.
  await tokens.evaluate((panel) => {
    panel.style.inlineSize = '200px'
  })
  const narrow = await at()
  expect(narrow.toolbar.y).toBeGreaterThanOrEqual(
    narrow.title.y + narrow.title.height,
  )
  expect(Math.abs(narrow.toolbar.x - narrow.title.x)).toBeLessThanOrEqual(1)
})

test('a span steps down when its dashboard is narrower than the columns it asks for', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  // A dashboard beside an open sidebar, or in a split pane: narrower than three
  // columns although the window is wide.
  const widths = await page.evaluate(async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const result: Record<number, number[]> = {}
    for (const width of [560, 700, 900]) {
      host.style.inlineSize = `${width}px`
      host.innerHTML = `<div class="surf-dashboard" data-columns="3" style="--surf-dashboard-columns: 3">
        ${['3', '2', '1', '1']
          .map(
            (span) =>
              `<section class="surf-dashboard-panel" data-span="${span}"><div>panel</div></section>`,
          )
          .join('')}
      </div>`
      await new Promise(requestAnimationFrame)
      result[width] = [...host.querySelectorAll('.surf-dashboard-panel')].map(
        (panel) => panel.getBoundingClientRect().width,
      )
    }
    host.remove()
    return result
  })
  for (const [width, panels] of Object.entries(widths))
    for (const panel of panels)
      expect(panel, `${width}px dashboard`).toBeGreaterThanOrEqual(
        Math.min(320, Number(width)) - 1,
      )
})
test('dashboard time charts read the same time in UTC and zoom together', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const gpu = page.locator('.surf-chart').first()
  const latency = page.locator('.surf-chart').nth(1)
  // The axis names the zone the times are read in.
  await expect(gpu.locator('.surf-chart-x-label')).toHaveText('Time (UTC)')
  await expect(latency.locator('.surf-chart-x-label')).toHaveText('Time (UTC)')
  const plot = (await gpu.locator('.recharts-wrapper').boundingBox())!
  const y = plot.y + plot.height / 2
  // Pointing at a time in one chart shows the same time in the other.
  await page.mouse.move(plot.x + plot.width * 0.3, y)
  const readout = gpu.locator('.surf-chart-readout')
  await expect(readout).toContainText(/October 17, 2026, \d\d:\d\d UTC/)
  const at = (await readout.textContent())!.match(
    /October 17, 2026, \d\d:\d\d UTC/,
  )![0]
  await expect(latency.locator('.surf-chart-readout')).toContainText(at)
  // A span dragged across one chart zooms both; the dashboard says so and offers
  // the way back.
  await page.mouse.down()
  await page.mouse.move(plot.x + plot.width * 0.6, y, { steps: 8 })
  await expect(gpu.locator('.recharts-reference-area')).toHaveCount(1)
  await page.mouse.up()
  const status = page.getByRole('status').filter({ hasText: /^Showing / })
  await expect(status).toHaveText(/^Showing \d\d:\d\d–\d\d:\d\d UTC\.$/)
  const ticks = (chart: typeof gpu) =>
    chart.locator('.recharts-xAxis-tick-labels text').allTextContents()
  expect(await ticks(gpu)).toEqual(await ticks(latency))
  expect(await ticks(gpu)).not.toContain('6:00 PM')
  await page.getByRole('button', { name: 'Show the whole day' }).click()
  await expect(status).toHaveCount(0)
  await expect.poll(() => ticks(gpu)).toContain('6:00 PM')
})
