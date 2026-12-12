import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { waitForCatalogReady } from './catalog-ready'

test.use({ reducedMotion: 'reduce' })
async function open(page: Page, chart: 'line' | 'area' | 'bar' = 'line') {
  await page.goto(`/charts/${chart}-chart`)
  await waitForCatalogReady(page)
  await expect(
    page.getByRole('application', { name: 'Pipeline activity' }),
  ).toBeVisible()
}
async function choose(page: Page, name: string, value: string) {
  await page.getByRole('combobox', { name, exact: true }).click()
  await page.getByRole('option', { name: value, exact: true }).click()
  // The option list can open over the plot: move the pointer off it, so the chart
  // isn't left hovering the row under the option picked.
  await page.mouse.move(0, 0)
}
/** Every plotted line's weight in px, in the order the plot draws them, or every
 * line swatch's in the legend's order. A quiet line's weight multiplies two tokens,
 * and Chromium leaves such a computed length as calc(…), so measure it rather than
 * parse the string. */
async function lineWidths(
  page: Page,
  selector = '.surf-chart-plot .recharts-line-curve',
) {
  return page.locator(selector).evaluateAll((paths) =>
    paths.map((path) => {
      const weight = getComputedStyle(path).strokeWidth
      if (!weight.includes('calc')) return Number.parseFloat(weight)
      const probe = document.createElement('div')
      probe.style.cssText = `position:absolute;visibility:hidden;width:${weight}`
      document.body.append(probe)
      const px = probe.getBoundingClientRect().width
      probe.remove()
      return px
    }),
  )
}
test('keyboard values retain missing data, escape clears the readout and the complete table keeps hidden series', async ({
  page,
}) => {
  await open(page)
  const chart = page.getByRole('application', {
    name: 'Pipeline activity',
  })
  const readout = page.getByRole('status', {
    name: 'Pipeline activity values',
  })
  await expect(chart).toHaveAttribute('aria-describedby', /summary.*keys/)
  await chart.focus()
  await chart.press('ArrowRight')
  await expect(readout).toContainText('October 2, 2026')
  await chart.press('ArrowRight')
  await expect(readout).toContainText('Inventory: Not available')
  await expect(readout).toContainText('Workspace: 14 runs')
  await chart.press('Escape')
  await expect(readout).not.toContainText('October 3')
  await expect(chart).toBeFocused()
  await chart.press('ArrowLeft')
  await expect(readout).toContainText('October 2, 2026')
  const paths = await page
    .locator('.recharts-line-curve')
    .evaluateAll((elements) => elements.map((el) => el.getAttribute('d') ?? ''))
  expect(paths[1].match(/M/g)).toHaveLength(2)
  await page
    .getByRole('button', { name: 'Inventory series', exact: true })
    .click()
  await expect(
    page.getByRole('button', { name: 'Inventory series', exact: true }),
  ).toHaveAttribute('aria-pressed', 'false')
  await page.getByText('View data table', { exact: true }).click()
  const table = page.getByRole('table').first()
  await expect(
    table.getByRole('columnheader', { name: 'Inventory (runs)' }),
  ).toBeVisible()
  const row = table.getByRole('row', { name: /October 3, 2026/ })
  await expect(
    row.getByRole('cell', { name: 'Not available', exact: true }),
  ).toBeVisible()
  // The unit is named once, in the header; cells hold numbers at the end.
  await expect(
    row.getByRole('cell', { name: '14', exact: true }),
  ).toHaveAttribute('data-numeric', 'true')
  await expect(
    table.getByRole('columnheader', { name: 'Inventory (runs)' }),
  ).toHaveAttribute('data-numeric', 'true')
})

test('legend supports all-hidden recovery and calling-owner rejection without moving focus', async ({
  page,
}) => {
  await open(page)
  const workspace = page.getByRole('button', {
    name: 'Workspace series',
    exact: true,
  })
  await workspace.click()
  await expect(workspace).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('checkbox', { name: 'Lock series selection' }).check()
  await workspace.click()
  await expect(workspace).toBeFocused()
  await expect(workspace).toHaveAttribute('aria-pressed', 'false')
  await expect(
    page.getByRole('status', { name: 'Chart selection result' }),
  ).toContainText('rejected')
  await page.getByRole('checkbox', { name: 'Lock series selection' }).uncheck()
  for (const name of ['Inventory series', 'Documentation series'])
    await page.getByRole('button', { name, exact: true }).click()
  await expect(
    page.getByText('No series selected.', { exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('application')).toHaveCount(0)
  await page.getByRole('button', { name: 'Show all series' }).click()
  await expect(workspace).toHaveAttribute('aria-pressed', 'true')
  await expect(workspace).toBeFocused()
  await expect(page.getByRole('application')).toBeVisible()
})

test('bar and area modes preserve zero, negatives, non-color patterns and data changes', async ({
  page,
}) => {
  await open(page, 'bar')
  await choose(page, 'Chart data', 'Negative and zero values')
  await expect(page.locator('.recharts-bar')).toHaveCount(3)
  const geometry = await page.locator('.surf-chart-plot').evaluate((plot) => {
    const zero = plot.querySelector(
      '.recharts-reference-line-line',
    ) as SVGLineElement
    const y = Number(zero.getAttribute('y1'))
    const boxes = Array.from(
      plot.querySelectorAll<SVGGraphicsElement>('.recharts-bar-rectangle path'),
    ).map((el) => el.getBBox())
    return {
      positive: boxes.some(
        (b) => b.y < y - 1 && Math.abs(b.y + b.height - y) < 1,
      ),
      negative: boxes.some((b) => b.height > 1 && Math.abs(b.y - y) < 1),
    }
  })
  expect(geometry).toEqual({ positive: true, negative: true })
  // Plain fills by default; patterns are for a chart that must read without color.
  await expect(page.locator('.surf-chart-plot pattern')).toHaveCount(0)
  await page.getByRole('checkbox', { name: 'Fill patterns' }).click()
  await expect(page.locator('.surf-chart-plot pattern path')).toHaveCount(1)
  await expect(page.locator('.surf-chart-plot pattern circle')).toHaveCount(1)
  await page.getByText('View data table', { exact: true }).click()
  await expect(
    page
      .getByRole('table')
      .first()
      .getByRole('cell', { name: '0', exact: true }),
  ).toHaveCount(3)
  await open(page, 'area')
  await choose(page, 'Chart data', 'Negative and zero values')
  await expect(page.locator('.recharts-area-area')).toHaveCount(3)
  const app = page.getByRole('application')
  await app.focus()
  await app.press('ArrowRight')
  await expect(page.locator('.surf-chart-inspector')).toContainText('resources')
  await choose(page, 'Chart data', 'Trend with a missing value')
  await app.focus()
  await app.press('ArrowRight')
  await expect(page.locator('.surf-chart-inspector')).toContainText('runs')
  await expect(page.locator('.surf-chart-inspector')).not.toContainText(
    'resources',
  )
})

test('new data updates the readout in its live region rather than inserting a new one', async ({
  page,
}) => {
  await open(page, 'line')
  const readout = page.locator('[aria-live] .surf-chart-readout')
  await expect(readout).toHaveCount(1)
  await readout.evaluate((node) => {
    ;(window as unknown as { readout: Element }).readout = node
  })
  await choose(page, 'Chart data', 'Negative and zero values')
  await expect(page.locator('.recharts-line')).not.toHaveCount(0)
  expect(
    await readout.evaluate(
      (node) => node === (window as unknown as { readout: Element }).readout,
    ),
  ).toBe(true)
})

test('a chart mounted after its fonts have loaded draws its axis labels in its first frame', async ({
  page,
}) => {
  // The area chart's labels load the faces they need; back on it from another page,
  // they are loaded already.
  await open(page, 'area')
  await page.evaluate(() => document.fonts.ready)
  await page.getByRole('link', { name: 'Line chart', exact: true }).click()
  await expect(page.locator('.recharts-line').first()).toBeVisible()
  await expect(page.locator('.recharts-area')).toHaveCount(0)
  // Record the x axis labels of the first area plot the moment it is inserted, before
  // the browser paints it.
  await page.evaluate(() => {
    const state = window as unknown as { firstLabels?: number }
    new MutationObserver((_, observer) => {
      const area = document.querySelector('.recharts-area')
      if (!area) return
      state.firstLabels = area
        .closest('svg')!
        .querySelectorAll(
          '.recharts-xAxis-tick-labels .recharts-cartesian-axis-tick-value',
        ).length
      observer.disconnect()
    }).observe(document.body, { childList: true, subtree: true })
  })
  await page.getByRole('link', { name: 'Area chart', exact: true }).click()
  await expect(page.locator('.recharts-area').first()).toBeVisible()
  expect(
    await page.evaluate(
      () => (window as unknown as { firstLabels?: number }).firstLabels,
    ),
  ).toBeGreaterThan(0)
})

test('all-missing and empty data never fabricate measurements and table scrolling contains dense data', async ({
  page,
}) => {
  await open(page)
  await choose(page, 'Chart data', 'All values unavailable')
  await expect(page.getByRole('application')).toHaveCount(0)
  await expect(
    page.getByText('No numeric measurements to display.', { exact: true }),
  ).toBeVisible()
  await page.getByText('View data table', { exact: true }).click()
  await expect(
    page
      .getByRole('table')
      .first()
      .getByRole('cell', { name: 'Not available', exact: true }),
  ).toHaveCount(6)
  await choose(page, 'Chart data', 'No rows')
  await expect(page.getByRole('table').first()).toContainText('No rows.')
  await choose(page, 'Chart data', '120 long resource labels')
  await expect(page.locator('.recharts-line-dots circle')).toHaveCount(0)
  const viewport = page.getByRole('region', {
    name: 'Pipeline activity data table',
    exact: true,
  })
  await expect(viewport.getByRole('rowheader')).toHaveCount(120)
  const sizes = await viewport.evaluate((el) => {
    el.scrollTop = 600
    return { height: el.clientHeight, scroll: el.scrollTop }
  })
  expect(sizes.height).toBeLessThanOrEqual(320)
  expect(sizes.scroll).toBeGreaterThan(0)
  await expect(viewport.getByRole('rowheader').last()).toHaveText(
    /resource-with-a-long-identifier-120/,
  )
})

test('pointer readout, responsive themes, high contrast and reduced motion keep the chart usable', async ({
  page,
}) => {
  for (const width of [1440, 320])
    for (const theme of ['light', 'dark']) {
      await page.context().addCookies([
        {
          name: 'surflane-theme',
          value: theme,
          url: 'http://127.0.0.1:8066',
        },
      ])
      await page.setViewportSize({ width, height: 1000 })
      await open(page)
      const app = page.getByRole('application')
      await app.scrollIntoViewIfNeeded()
      const box = await app.boundingBox()
      expect(box!.width).toBeGreaterThan(100)
      await app.hover({ position: { x: box!.width / 2, y: box!.height / 2 } })
      await expect(page.locator('[data-chart-readout]')).toBeVisible()
      await choose(page, 'Chart data', '120 long resource labels')
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await page.getByText('View data table', { exact: true }).click()
      const violations = (
        await new AxeBuilder({ page }).include('#preview').analyze()
      ).violations
      expect(violations).toEqual([])
      await page
        .locator('.surf-chart')
        .screenshot({ path: `.data/chart-${width}-${theme}.png` })
    }
  await page.emulateMedia({ forcedColors: 'active' })
  await open(page, 'bar')
  expect(
    await page
      .locator('.surf-chart')
      .evaluate((el) =>
        getComputedStyle(el).getPropertyValue('--surf-chart-category-1').trim(),
      ),
  ).toBe('CanvasText')
  // Forced colors take the patterns on their own, so bars still differ.
  await expect(page.locator('.surf-chart-plot pattern path')).toHaveCount(1)
  await page.getByRole('application').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-chart-readout]')).toBeVisible()
})

test('touch exposes the same complete values without relying on hover', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await open(page)
  const app = page.getByRole('application')
  await app.scrollIntoViewIfNeeded()
  const box = await app.boundingBox()
  await page.touchscreen.tap(
    box!.x + box!.width * 0.6,
    box!.y + box!.height / 2,
  )
  await expect(page.locator('[data-chart-readout]')).toBeVisible()
  await expect(page.locator('.surf-chart-inspector')).toContainText(
    'Workspace:',
  )
  // A tap focuses the plot, or the Recharts layer the finger lands nearest, but draws
  // no ring; the browser's SVG styles would.
  const tapped = page.locator('.surf-chart-plot :focus')
  await expect(tapped).toHaveCount(1)
  await expect(tapped).toHaveCSS('outline-style', 'none')
  // A tap on a point focuses the Recharts layer it sits in, which draws no ring either.
  const point = await page
    .locator('.surf-chart-plot .recharts-line-dots circle')
    .nth(3)
    .boundingBox()
  await page.touchscreen.tap(
    point!.x + point!.width / 2,
    point!.y + point!.height / 2,
  )
  const focused = page.locator('.surf-chart-plot g[tabindex="-1"]:focus')
  await expect(focused).toHaveCount(1)
  await expect(focused).toHaveCSS('outline-style', 'none')
  await context.close()
})

test('a key takes over from the pointer, so a chart clicked to focus it steps with the arrows', async ({
  page,
}) => {
  await open(page)
  const chart = page.getByRole('application', { name: 'Pipeline activity' })
  const readout = page.locator('.surf-chart-readout')
  await page.locator('.surf-chart-plot').scrollIntoViewIfNeeded()
  const plot = (await page.locator('.surf-chart-plot').boundingBox())!
  // Clicking the second row hovers it and focuses the plot.
  await page.mouse.click(plot.x + plot.width * 0.155, plot.y + plot.height / 2)
  await expect(chart).toBeFocused()
  await expect(readout).toContainText('October 2, 2026')
  // The pointer stays on the plot, and the arrows still move the readout.
  for (let step = 0; step < 3; step++) await chart.press('ArrowRight')
  await expect(readout).not.toContainText('October 2, 2026')
  await expect(readout).toContainText('October 4, 2026')
})
test('the plot rings for keyboard focus only', async ({ page }) => {
  await open(page)
  const surface = page.locator('.surf-chart-plot .recharts-surface')
  await surface.click({ position: { x: 120, y: 80 } })
  await expect(surface).toBeFocused()
  await expect(surface).toHaveCSS('outline-style', 'none')
  await page.locator('.surf-chart-legend-button').last().focus()
  await page.keyboard.press('Tab')
  await expect(surface).toBeFocused()
  await expect(surface).toHaveCSS('outline-style', 'solid')
})

test('the key sits on the plot and the active values float beside the point', async ({
  page,
}) => {
  await open(page)
  // The value axis name and the legend share the row right above the plot.
  const frame = page.locator('.surf-chart-frame')
  await expect(frame.locator('> *')).toHaveCount(3)
  await expect(frame.locator('> :nth-child(1)')).toHaveClass('surf-chart-key')
  await expect(frame.locator('> :nth-child(2)')).toHaveClass('surf-chart-plot')
  const key = await frame.locator('.surf-chart-key').boundingBox()
  const plot = await frame.locator('.surf-chart-plot').boundingBox()
  expect(plot!.y - (key!.y + key!.height)).toBeLessThanOrEqual(1)

  const chart = page.getByRole('application', { name: 'Pipeline activity' })
  const tip = page.locator('.surf-chart-tooltip')
  await chart.focus()
  await chart.press('ArrowRight')
  await chart.press('ArrowRight')
  await expect(tip).toHaveAttribute('aria-hidden', 'true')
  await expect(tip).toContainText('October 3, 2026')
  await expect(tip.locator('li')).toHaveText([
    /Workspace\s*14 runs/,
    /Inventory\s*Not available/,
    /Documentation\s*6 runs/,
  ])
  // Each row carries its series' mark, as the legend draws it.
  await expect(tip.locator('li svg.surf-chart-mark')).toHaveCount(3)
  for (const index of [1, 4]) {
    for (let step = 0; step < index; step++) await chart.press('ArrowRight')
    const box = await tip.boundingBox()
    expect(box!.x).toBeGreaterThanOrEqual(plot!.x - 0.5)
    expect(box!.x + box!.width).toBeLessThanOrEqual(plot!.x + plot!.width + 0.5)
  }
  await chart.press('Escape')
  await expect(tip).toHaveCount(0)
  // A hidden series leaves the box too.
  await chart.press('ArrowLeft')
  await page.getByRole('button', { name: 'Inventory series' }).click()
  await chart.focus()
  await chart.press('ArrowLeft')
  await expect(tip.locator('li')).toHaveCount(2)
})
test('a time axis ticks on round times and breaks lines where sampling stopped', async ({
  page,
}) => {
  await open(page)
  await choose(page, 'Chart data', 'GPU temperature over a day')
  const plot = page.locator('.surf-chart-plot')
  const ticks = plot.locator('.recharts-xAxis-tick-labels text')
  await expect(ticks.first()).toHaveText('Oct 17')
  await expect(ticks.nth(1)).toHaveText('6:00 AM')
  // The exporter stopped from 03:00 to 04:00, so each line has two segments.
  const paths = await plot
    .locator('.recharts-line-curve')
    .evaluateAll((elements) => elements.map((el) => el.getAttribute('d') ?? ''))
  expect(paths.map((d) => d.match(/M/g)?.length)).toEqual([2, 2])
  // Thresholds draw over the plot and the legend names them with their values. Zero
  // is the plot's edge, where the x axis is the baseline, so it draws no line.
  await expect(plot.locator('.recharts-reference-line')).toHaveCount(2)
  const legend = page.getByRole('list', { name: 'Pipeline activity series' })
  await expect(legend.locator('.surf-chart-legend-reference')).toHaveText([
    'Warning 70°C',
    'Limit 85°C',
  ])
  // Keys step through measurements by their own labels.
  const chart = page.getByRole('application', { name: 'Pipeline activity' })
  await chart.focus()
  await chart.press('ArrowRight')
  await expect(page.locator('.surf-chart-readout')).toContainText(
    'October 17, 2026, 00:10',
  )
})
test('x references mark events and periods where they happened, and inspecting a row names them', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await open(page)
  const plot = page.locator('.surf-chart-plot')
  const legend = page.getByRole('list', { name: 'Pipeline activity series' })
  const chart = page.getByRole('application', { name: 'Pipeline activity' })
  const readout = page.locator('.surf-chart-readout')
  // On a category axis an event names the datum it falls on.
  await choose(page, 'Chart data', 'Latency far from zero')
  await expect(legend.locator('.surf-chart-legend-reference')).toHaveText([
    'Cache on October 4, 2026',
  ])
  await expect(plot.locator('.recharts-reference-line')).toHaveCount(1)
  await chart.focus()
  for (let step = 0; step < 3; step++) await chart.press('ArrowRight')
  await expect(readout).toContainText('October 4, 2026')
  await expect(readout).toContainText('Cache on')
  // On a time axis it sits at its time, and a period spans its two.
  await choose(page, 'Chart data', 'Disk used, hourly steps')
  await expect(legend.locator('.surf-chart-legend-reference')).toHaveText([
    'Model sync 5:00 AM',
    'Cleanup window 11:00 AM–1:00 PM',
  ])
  // The event is a line; the period is a band under the series.
  await expect(plot.locator('.recharts-reference-line')).toHaveCount(1)
  await expect(plot.locator('.recharts-reference-area')).toHaveCount(1)
  // Both sit at their times: 05:00 is five sixths of the way from midnight to 06:00.
  const geometry = await plot.evaluate((element) => {
    const ticks = [
      ...element.querySelectorAll('.recharts-xAxis-tick-labels text'),
    ].map((text) => Number(text.getAttribute('x')))
    const line = element.querySelector<SVGLineElement>(
      '.recharts-reference-line-line',
    )!
    const band = (
      element.querySelector(
        '.recharts-reference-area path',
      ) as SVGGraphicsElement
    ).getBBox()
    // An SVGRect does not serialize, so its numbers come back on their own.
    return {
      ticks,
      line: Number(line.getAttribute('x1')),
      band: { x: band.x, width: band.width },
    }
  })
  const [midnight, six, noon] = geometry.ticks
  const hour = (six - midnight) / 6
  expect(Math.abs(geometry.line - (midnight + 5 * hour))).toBeLessThan(1)
  expect(Math.abs(geometry.band.x - (six + 5 * hour))).toBeLessThan(1)
  expect(
    Math.abs(geometry.band.x + geometry.band.width - (noon + hour)),
  ).toBeLessThan(1)
  // Inspecting 05:00 names the event; 12:00 is inside the period. The inspected
  // row carries over from the latency data, the fourth.
  await chart.focus()
  for (let step = 0; step < 2; step++) await chart.press('ArrowRight')
  await expect(readout).toContainText('October 17, 2026, 05:00')
  await expect(readout).toContainText('Model sync')
  await expect(page.locator('.surf-chart-tooltip')).toContainText('Model sync')
  await chart.press('ArrowRight')
  await expect(readout).not.toContainText('Model sync')
  for (let step = 0; step < 6; step++) await chart.press('ArrowRight')
  await expect(readout).toContainText('October 17, 2026, 12:00')
  await expect(readout).toContainText('Cleanup window')
  expect(
    (await new AxeBuilder({ page }).include('.surf-chart').analyze())
      .violations,
  ).toEqual([])
})
test('a gap shades which series leads, and a comparison series draws quieter and under', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await open(page)
  await choose(page, 'Chart data', 'A basket against its benchmark')
  const plot = page.locator('.surf-chart-plot')
  const legend = page.getByRole('list', { name: 'Pipeline activity series' })
  await expect(legend.locator('.surf-chart-legend-reference')).toHaveText([
    'Base 100 pt',
    'Ahead of the benchmark',
    'Behind the benchmark',
  ])
  // Each side in its trend color; the basket leads, falls behind and leads again.
  const pieces = await plot
    .locator('.surf-chart-gap path')
    .evaluateAll((paths) =>
      paths.map((path) => [
        path.getAttribute('data-side'),
        path.getAttribute('fill'),
      ]),
    )
  expect(pieces.map(([side]) => side)).toEqual(['above', 'below', 'above'])
  for (const [side, fill] of pieces)
    expect(fill).toBe(
      side === 'above'
        ? 'var(--surf-trend-up-fg)'
        : 'var(--surf-trend-down-fg)',
    )
  // Where the lines cross, one side ends where the next begins.
  const ends = await plot.locator('.surf-chart-gap path').evaluateAll((paths) =>
    paths.map((path) => {
      const xs = (path.getAttribute('d') ?? '')
        .replace(/[MLZ]/g, ' ')
        .trim()
        .split(/\s+/)
        .map((pair) => Number(pair.split(',')[0]))
      return [Math.min(...xs), Math.max(...xs)]
    }),
  )
  expect(Math.abs(ends[0][1] - ends[1][0])).toBeLessThan(0.01)
  expect(Math.abs(ends[1][1] - ends[2][0])).toBeLessThan(0.01)
  // The benchmark is thinner, in muted ink, drawn first; the gap is under both.
  // The weight is the stylesheet's, from --surf-chart-line-width and its quiet
  // ratio, so it is read where it computes to, not from an attribute.
  const weights = await lineWidths(page)
  const order = await plot.evaluate((element) => {
    const lines = [...element.querySelectorAll('.recharts-line-curve')]
    const gap = element.querySelector('.surf-chart-gap')!
    return {
      strokes: lines.map((line) => line.getAttribute('stroke')),
      gapFirst: Boolean(
        gap.compareDocumentPosition(lines[0]) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    }
  })
  expect(weights).toEqual([1.5, 2])
  expect(order.strokes[0]).toBe('var(--surf-ink-muted)')
  expect(order.gapFirst).toBe(true)
  // Inspecting a row says which side it is on and by how much.
  const chart = page.getByRole('application', { name: 'Pipeline activity' })
  const readout = page.locator('.surf-chart-readout')
  await chart.focus()
  await expect(readout).toContainText('October 1, 2026')
  await expect(readout).not.toContainText('benchmark:')
  await chart.press('ArrowRight')
  await expect(readout).toContainText('Ahead of the benchmark: 1.9 pt')
  for (let step = 0; step < 8; step++) await chart.press('ArrowRight')
  await expect(readout).toContainText('October 10, 2026')
  await expect(readout).toContainText('Behind the benchmark: 6 pt')
  await expect(page.locator('.surf-chart-tooltip-gap')).toContainText(
    'Behind the benchmark',
  )
  // Hiding either series takes the gap and its legend away.
  await page.getByRole('button', { name: 'Benchmark series' }).click()
  await expect(plot.locator('.surf-chart-gap')).toHaveCount(0)
  await expect(legend.locator('.surf-chart-legend-reference')).toHaveText([
    'Base 100 pt',
  ])
  expect(
    (await new AxeBuilder({ page }).include('.surf-chart').analyze())
      .violations,
  ).toEqual([])
})
test('stacked bars read their total, a log axis spans decades and a step line holds its value', async ({
  page,
}) => {
  await open(page, 'bar')
  await choose(page, 'Chart data', 'Tokens by kind, stacked')
  const chart = page.getByRole('application', { name: 'Pipeline activity' })
  await chart.focus()
  await chart.press('ArrowRight')
  await expect(page.locator('.surf-chart-readout')).toContainText(
    'Total: 9.4 M tokens',
  )
  await open(page)
  await choose(page, 'Chart data', 'Prefill and decode, log scale')
  await expect(
    page.locator('.surf-chart-plot .recharts-yAxis-tick-labels text'),
  ).toHaveText(['10', '100', '1K', '10K'])
  await open(page, 'area')
  await choose(page, 'Chart data', 'Disk used, hourly steps')
  const points = await page
    .locator('.surf-chart-plot .recharts-area-curve')
    .first()
    .evaluate((el) =>
      (el.getAttribute('d') ?? '')
        .replace(/[MLZ]/g, ' ')
        .trim()
        .split(/\s+/)
        .map((pair) => pair.split(',').map(Number)),
    )
  // Every segment is level or upright: the value holds until the next measurement.
  for (let index = 1; index < points.length; index++) {
    const [[x1, y1], [x2, y2]] = [points[index - 1], points[index]]
    expect(Math.abs(x1 - x2) < 0.01 || Math.abs(y1 - y2) < 0.01).toBe(true)
  }
})
test('a legend limit folds the remaining series into a popover that still toggles them', async ({
  page,
}) => {
  await open(page)
  await choose(page, 'Chart data', 'Twelve projects')
  const legend = page.getByRole('list', { name: 'Pipeline activity series' })
  await expect(legend.getByRole('button', { pressed: true })).toHaveCount(4)
  await legend.getByRole('button', { name: '8 more series' }).click()
  const project = page.getByRole('button', { name: 'Project L series' })
  await expect(project).toHaveAttribute('aria-pressed', 'true')
  await project.click()
  await expect(project).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.surf-chart-plot .recharts-line')).toHaveCount(11)
})
test("legendLimit='auto' keeps the legend on one line at any width", async ({
  page,
}) => {
  await open(page)
  await choose(page, 'Chart data', 'Twelve projects')
  await choose(page, 'Legend limit', 'One line')
  const legend = page.getByRole('list', { name: 'Pipeline activity series' })
  const lines = () =>
    legend.evaluate(
      (list) =>
        new Set(
          Array.from(list.children)
            .filter(
              (item) => !item.classList.contains('surf-chart-legend-reference'),
            )
            .map((item) => (item as HTMLElement).offsetTop),
        ).size,
    )
  const shown = () => legend.locator('[data-entry]').count()
  await expect(
    legend.getByRole('button', { name: /more series$/ }),
  ).toBeVisible()
  expect(await lines()).toBe(1)
  const wide = await shown()
  await page.setViewportSize({ width: 600, height: 900 })
  await expect.poll(lines).toBe(1)
  expect(await shown()).toBeLessThan(wide)
})
test('a chart drawn once its room settles: a slide redraws it twice, not on every frame', async ({
  page,
}) => {
  await open(page)
  const figure = page.getByRole('figure', { name: 'Pipeline activity' })
  const result = await figure.evaluate(async (chart) => {
    const frame = chart.querySelector<HTMLElement>('.surf-chart-frame')!
    const surface = () =>
      chart.querySelector('.surf-chart-plot .recharts-surface')!
    const box = chart.parentElement!
    const start = box.getBoundingClientRect().width
    box.style.inlineSize = `${start}px`
    const nextFrame = () => new Promise((done) => requestAnimationFrame(done))
    await nextFrame()
    let draws = 0
    const watch = new MutationObserver(() => draws++)
    watch.observe(surface(), { attributeFilter: ['width'] })
    // A sidebar's slide: the room narrows by 160px over 16 frames.
    let held = false
    for (let step = 1; step <= 16; step++) {
      box.style.inlineSize = `${start - step * 10}px`
      await nextFrame()
      held ||= frame.hasAttribute('data-resizing')
    }
    const overflow = chart.scrollWidth - chart.clientWidth
    await new Promise((done) => setTimeout(done, 400))
    watch.disconnect()
    return {
      draws,
      held,
      overflow,
      settled: frame.hasAttribute('data-resizing'),
      surface: Number(surface().getAttribute('width')),
      plot: chart.querySelector('.surf-chart-plot')!.getBoundingClientRect()
        .width,
    }
  })
  expect(result.held).toBe(true)
  // The held plot is clipped to the narrower frame, never wider than it.
  expect(result.overflow).toBe(0)
  expect(result.settled).toBe(false)
  expect(result.draws).toBeGreaterThan(0)
  expect(result.draws).toBeLessThanOrEqual(2)
  expect(Math.abs(result.surface - result.plot)).toBeLessThanOrEqual(1)
})
test('time ticks keep even steps at any width', async ({ page }) => {
  await page.goto('/patterns/dashboard')
  await waitForCatalogReady(page)
  const chart = page.locator('.surf-chart').first()
  const steps = () =>
    chart.locator('.recharts-xAxis-tick-labels text').evaluateAll((labels) => {
      const xs = labels.map(
        (label) =>
          label.getBoundingClientRect().x +
          label.getBoundingClientRect().width / 2,
      )
      return xs.slice(1).map((x, index) => Math.round(x - xs[index]))
    })
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 })
    await expect
      .poll(async () => {
        const gaps = await steps()
        return gaps.length > 0 && Math.max(...gaps) - Math.min(...gaps) <= 2
      })
      .toBe(true)
  }
})
test('compact keeps the plot and legend and leaves the caption and readout to assistive technology', async ({
  page,
}) => {
  await open(page)
  const figure = page.locator('figure.surf-chart')
  // The table renders when it is first opened.
  await expect(figure.getByRole('table')).toHaveCount(0)
  await choose(page, 'Density', 'Compact')
  await expect(figure).toHaveAttribute('data-density', 'compact')
  await expect(
    page.getByRole('figure', { name: 'Pipeline activity' }),
  ).toBeVisible()
  for (const part of [
    '.surf-chart-caption',
    '.surf-chart-help',
    '.surf-chart-inspector',
  ])
    expect((await figure.locator(part).boundingBox())!.height, part).toBe(1)
  const button = figure.locator('.surf-chart-legend-button').first()
  expect((await button.boundingBox())!.height).toBe(24)
  await figure.getByText('View data table', { exact: true }).click()
  await expect(figure.getByRole('table')).toHaveCount(1)
})
test('right to left, the legend moves to the inline end of the key', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/charts/line-chart')
  await waitForCatalogReady(page)
  const chart = page.locator('main .surf-chart').first()
  const edges = () =>
    chart.evaluate((el) => {
      const key = el.querySelector('.surf-chart-key')!.getBoundingClientRect()
      const legend = el
        .querySelector('.surf-chart-legend')!
        .getBoundingClientRect()
      return {
        right: Math.round(key.right - legend.right),
        left: Math.round(legend.left - key.left),
      }
    })
  expect((await edges()).right).toBe(0)
  await chart.evaluate((el) => el.setAttribute('dir', 'rtl'))
  expect((await edges()).left).toBe(0)
})

test('a legend limit folds references with the series, and a plan is dashed in its series color', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await open(page)
  await choose(page, 'Chart data', 'GPU temperature over a day')
  const legend = page.getByRole('list', { name: 'Pipeline activity series' })
  await expect(legend.locator('.surf-chart-legend-reference')).toHaveCount(2)
  await choose(page, 'Legend limit', 'One line')
  await expect(legend.locator('.surf-chart-legend-reference')).toHaveCount(0)
  await expect(
    legend.getByRole('button', { name: /more in the legend$/ }),
  ).toBeVisible()
  await page.setViewportSize({ width: 1280, height: 900 })
  await choose(page, 'Chart data', 'Allocation against its targets')
  const lines = await page
    .locator('.surf-chart-plot .recharts-line-curve')
    .evaluateAll((paths) =>
      paths.map((path) => [
        path.getAttribute('stroke'),
        path.getAttribute('stroke-dasharray'),
      ]),
    )
  // Plans draw first, under their series: growth target, income target, growth, income.
  const [growthPlan, incomePlan, growth, income] = lines
  expect(growthPlan).toEqual([growth[0], '5 4'])
  expect(incomePlan).toEqual([income[0], '5 4'])
  expect(growth[1]).toBeNull()
  expect(income[1]).toBeNull()
})

test("a plan is a level, not an amount: an unfilled dashed bar in the legend's order, outside the stack and its total", async ({
  page,
}) => {
  await open(page, 'bar')
  await choose(page, 'Chart data', 'Allocation against its targets')
  const plot = page.locator('.surf-chart-plot')
  // Bars stand side by side in the legend's order: each target beside its bucket,
  // an outline in the bucket's color, dashed and unfilled.
  const bars = await plot.locator('.recharts-bar').evaluateAll((layers) =>
    layers.map((layer) => {
      const bar = layer.querySelector('.recharts-rectangle')!
      return [
        bar.getAttribute('fill'),
        bar.getAttribute('stroke'),
        bar.getAttribute('stroke-dasharray'),
      ]
    }),
  )
  const [growth, growthPlan, income, incomePlan] = bars
  // A series fills with its plain hue; its plan leaves the fill empty.
  expect(growth[0]).toMatch(/^var\(--surf-chart-category-/)
  expect(income[0]).toMatch(/^var\(--surf-chart-category-/)
  expect(growthPlan).toEqual(['none', growth[1], '5 4'])
  expect(incomePlan).toEqual(['none', income[1], '5 4'])
  // Their swatches are the same outlines, at the quiet weight.
  const legend = page.getByRole('list', { name: 'Pipeline activity series' })
  await expect(legend.locator('.surf-chart-mark-plan')).toHaveCount(2)
  expect(
    await lineWidths(page, '.surf-chart-legend .surf-chart-mark-plan'),
  ).toEqual([1.5, 1.5])
  // An area's plan is its dashed line alone.
  await open(page, 'area')
  await choose(page, 'Chart data', 'Allocation against its targets')
  const fills = await plot
    .locator('.recharts-area-area')
    .evaluateAll((areas) => areas.map((area) => area.getAttribute('fill')))
  expect(fills.filter((fill) => fill === 'none')).toHaveLength(2)
  // Stacked, the buckets add up and their targets stay out of the total: focus reads
  // week 1, 52 % and 34 % against targets of 55 % and 30 %.
  await page.getByRole('checkbox', { name: 'Stack the series' }).click()
  await page.getByRole('application', { name: 'Pipeline activity' }).focus()
  const readout = page.locator('.surf-chart-readout')
  await expect(readout).toContainText('Week 1')
  await expect(readout).toContainText('Total: 86%')
})

test('more series than the categorical twelve take the extended ramp, solid, and dashes on cycle by place', async ({
  page,
}) => {
  await open(page)
  await choose(page, 'Chart data', 'Sixteen services on one plot')
  const plot = page.locator('.surf-chart-plot')
  const strokes = await plot
    .locator('.recharts-line-curve')
    .evaluateAll((paths) => paths.map((path) => path.getAttribute('stroke')))
  // Sixteen lines, and the thirteenth is the second dozen's own hue: the first
  // color a step deeper, not a repeat of the twelve.
  expect(strokes).toHaveLength(16)
  expect(strokes[0]).toBe('var(--surf-chart-category-1)')
  expect(strokes[11]).toBe('var(--surf-chart-category-12)')
  expect(strokes[12]).toBe('var(--surf-chart-category-13)')
  expect(strokes[15]).toBe('var(--surf-chart-category-16)')
  // Hues tell them apart, so they draw solid: a dash would read as a plan.
  const solid = await plot
    .locator('.recharts-line-curve')
    .evaluateAll((paths) =>
      paths.map((path) => path.getAttribute('stroke-dasharray')),
    )
  expect(solid).toEqual(solid.map(() => null))
  // Every line keeps its markers beside its hue: seven rows each.
  await expect(plot.locator('.recharts-line-dots *')).toHaveCount(16 * 7)
  // Dashes turned on cycle by place; none is a plan's or a threshold's dash.
  await page.getByRole('checkbox', { name: 'Dashed series' }).click()
  const dashed = await plot
    .locator('.recharts-line-curve')
    .evaluateAll((paths) =>
      paths.map((path) => path.getAttribute('stroke-dasharray')),
    )
  expect(new Set(dashed)).toEqual(
    new Set([null, '9 3', '2 4', '10 3 2 3', '16 4', '10 3 2 3 2 3']),
  )
  // The second dozen step once into the dashes and markers, so the thirteenth line
  // never shares all its cues with the first, whose hue family it repeats.
  const cues = await plot.evaluate((element) => {
    const dashes = [...element.querySelectorAll('.recharts-line-curve')].map(
      (curve) => curve.getAttribute('stroke-dasharray'),
    )
    // Recharts draws the markers in a layer of their own, above the lines, in the
    // order the series are drawn.
    const shapes = [...element.querySelectorAll('.recharts-line-dots')].map(
      (dots) => dots.firstElementChild?.tagName ?? null,
    )
    return dashes.map((dash, index) => [dash, shapes[index]])
  })
  expect(cues[12][0]).not.toEqual(cues[0][0])
  expect(cues[12][1]).not.toEqual(cues[0][1])
})

test('past 40 points markers go, except on neutral ink drawn solid, where they are all that is left', async ({
  page,
}) => {
  await open(page)
  await choose(page, 'Chart data', 'Daily closes on trading days')
  const plot = page.locator('.surf-chart-plot')
  // 44 rows: the markers would crowd the line, and the hue tells it apart.
  await expect(plot.locator('.recharts-line-dots *')).toHaveCount(0)
  await choose(page, 'Palette', 'Neutral')
  // Neutral ink is dashed by default, so the markers still stay out.
  await expect(plot.locator('.recharts-line-dots *')).toHaveCount(0)
  await page.getByRole('checkbox', { name: 'Dashed series' }).click()
  // Solid ink: the markers are the only thing left telling series apart.
  await expect(plot.locator('.recharts-line-dots *')).toHaveCount(44)
})

test("the line weight is a token the legend's swatches follow, and a quiet ratio of 1 draws the benchmark as thick as its series", async ({
  page,
}) => {
  await open(page)
  await choose(page, 'Chart data', 'A basket against its benchmark')
  const swatches = '.surf-chart-legend .surf-chart-mark-line'
  // The benchmark is the quieter line, at three quarters of the weight, and its
  // swatch with it. The plot draws it first; the legend keeps the series' order.
  expect(await lineWidths(page)).toEqual([1.5, 2])
  expect(await lineWidths(page, swatches)).toEqual([2, 1.5])
  // A house style sets the tokens once, on the root, for every chart.
  await page.addStyleTag({
    content: ':root { --surf-chart-line-quiet-ratio: 1 }',
  })
  expect(await lineWidths(page)).toEqual([2, 2])
  expect(await lineWidths(page, swatches)).toEqual([2, 2])
  // One chart takes a weight of its own, and the quiet line follows it.
  await page.addStyleTag({
    content: '.surf-chart { --surf-chart-line-width: 3 }',
  })
  expect(await lineWidths(page)).toEqual([3, 3])
  expect(await lineWidths(page, swatches)).toEqual([3, 3])
})

test('a minimal chart keeps the marks, labels the high and low, and stays inspectable', async ({
  page,
}) => {
  await open(page)
  await page.getByRole('checkbox', { name: 'Minimal, for a card' }).click()
  await page.getByRole('checkbox', { name: 'Label the high and low' }).click()
  const chart = page.locator('figure.surf-chart')
  await expect(chart).toHaveAttribute('data-minimal', 'true')
  // No axes, grid, legend or markers on screen; the axis names stay for assistive
  // technology.
  await expect(chart.locator('.recharts-xAxis, .recharts-yAxis')).toHaveCount(0)
  await expect(chart.locator('.recharts-cartesian-grid')).toHaveCount(0)
  await expect(chart.locator('.surf-chart-legend')).toHaveCount(0)
  await expect(chart.locator('.recharts-line-dots *')).toHaveCount(0)
  // Zero is the plot's edge, and with no axis to show there is no line for it.
  await expect(chart.locator('.recharts-reference-line')).toHaveCount(0)
  expect(
    (await chart.locator('.surf-chart-key').boundingBox())!.width,
  ).toBeLessThanOrEqual(1)
  // The first series' highest value is labeled above its point, the lowest below.
  const labels = await chart
    .locator('.surf-chart-extreme-text')
    .evaluateAll((texts) =>
      texts.map((text) => ({
        text: text.textContent,
      })),
    )
  expect(labels.map((label) => label.text)).toEqual([
    expect.stringMatching(/^High [\d,.]+ · .+$/),
    expect.stringMatching(/^Low [\d,.]+ · .+$/),
  ])
  const dots = await chart
    .locator('.surf-chart-extreme-dot circle')
    .evaluateAll((marks) =>
      marks.map((mark) => {
        const box = mark.getBoundingClientRect()
        return box.top + box.height / 2
      }),
    )
  const boxes = await chart
    .locator('.surf-chart-extreme-box')
    .evaluateAll((rects) =>
      rects.map((rect) => {
        const box = rect.getBoundingClientRect()
        return { top: box.top, bottom: box.bottom }
      }),
    )
  expect(boxes[0].bottom).toBeLessThan(dots[0])
  expect(boxes[1].top).toBeGreaterThan(dots[1])
  // The readout still names each row by keyboard.
  await page.getByRole('application', { name: 'Pipeline activity' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(
    page.getByRole('status', { name: 'Pipeline activity values' }),
  ).not.toContainText('Hover, touch')
})

test('breakAfter keeps closes on trading days one line, and a minimal chart shows its table disclosure on focus', async ({
  page,
}) => {
  await open(page)
  await choose(page, 'Chart data', 'Daily closes on trading days')
  // Weekends have no rows; four days of breakAfter carries the line over them.
  const curve = page.locator('figure.surf-chart .recharts-line-curve').first()
  await expect(curve).toBeVisible()
  expect(((await curve.getAttribute('d')) ?? '').match(/M/g)?.length).toBe(1)
  // Minimal keeps the disclosure off the card until keyboard focus reaches it.
  await page.getByRole('checkbox', { name: 'Minimal, for a card' }).click()
  const disclosure = page.locator('figure.surf-chart .surf-chart-table')
  expect((await disclosure.boundingBox())!.width).toBeLessThanOrEqual(1)
  await page.getByRole('application', { name: 'Pipeline activity' }).focus()
  await page.keyboard.press('Tab')
  await expect(disclosure.locator('summary')).toBeFocused()
  expect((await disclosure.boundingBox())!.width).toBeGreaterThan(40)
})

test('the data table disclosure is a full target on a phone, compact or not', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await open(page)
  const summary = page.locator('figure.surf-chart .surf-chart-table summary')
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await choose(page, 'Density', 'Compact')
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44)
})

test('after inspecting from the keyboard, a click on the data table summary opens it: the help that hides moves nothing above it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await open(page)
  const figure = page.locator('figure.surf-chart')
  await figure.getByRole('application').first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(figure.locator('.surf-chart-help')).toHaveCSS(
    'clip-path',
    'none',
  )
  await figure.locator('.surf-chart-table summary').click()
  await expect(figure.locator('.surf-chart-table')).toHaveAttribute('open', '')
})

test('emphasis keeps a series in color over the rest in context gray, and a legend entry lifts or solos its own', async ({
  page,
}) => {
  await open(page)
  await choose(page, 'Chart data', 'Twelve projects')
  const plot = page.locator('.surf-chart-plot')
  const strokes = () =>
    plot
      .locator('.recharts-line-curve')
      .evaluateAll((paths) => paths.map((path) => path.getAttribute('stroke')))
  // Twelve hues, one per project, in order.
  expect((await strokes()).slice(0, 2)).toEqual([
    'var(--surf-chart-category-1)',
    'var(--surf-chart-category-2)',
  ])
  await page
    .getByRole('checkbox', { name: 'Emphasize the first series' })
    .click()
  // The rest draw first, under it, in the context gray; the first keeps its hue.
  await expect
    .poll(async () => (await strokes()).at(-1))
    .toBe('var(--surf-chart-category-1)')
  const emphasized = await strokes()
  expect(new Set(emphasized.slice(0, -1))).toEqual(
    new Set(['var(--surf-chart-context)']),
  )
  // Inspecting a row lists the series from the highest value down.
  await page.getByRole('application', { name: 'Pipeline activity' }).focus()
  await page.keyboard.press('ArrowRight')
  const values = await page
    .locator('[data-chart-readout] li')
    .evaluateAll((items) =>
      items.map((item) => Number(item.textContent!.split(': ')[1])),
    )
  expect(values).toEqual([...values].sort((a, b) => b - a))
  await page
    .getByRole('checkbox', { name: 'Emphasize the first series' })
    .click()
  // Pointing at a legend entry lifts its series for as long as it lasts.
  const legend = page.locator('.surf-chart-legend')
  const second = legend.getByRole('button', {
    name: (await legend.getByRole('button').nth(1).getAttribute('aria-label'))!,
  })
  await second.hover()
  // Recharts may take a frame to move a mark to its new layer.
  await expect
    .poll(async () => (await strokes()).at(-1))
    .toBe('var(--surf-chart-category-2)')
  const lifted = await strokes()
  expect(lifted.filter((s) => s === 'var(--surf-chart-context)')).toHaveLength(
    lifted.length - 1,
  )
  await page.mouse.move(0, 0)
  await expect
    .poll(async () => (await strokes()).includes('var(--surf-chart-context)'))
    .toBe(false)
  // Alt and a click shows it alone; again, every series.
  await second.click({ modifiers: ['Alt'] })
  await expect(legend.getByRole('button', { pressed: true })).toHaveCount(1)
  await second.click({ modifiers: ['Alt'] })
  await expect(page.locator('.surf-chart-plot .recharts-line')).toHaveCount(12)
  // The legend shows four entries, the rest folded behind "+8".
  await expect(legend.getByRole('button', { pressed: true })).toHaveCount(4)
})
