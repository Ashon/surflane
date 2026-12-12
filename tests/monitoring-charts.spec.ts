import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { waitForCatalogReady } from './catalog-ready'

test.use({ reducedMotion: 'reduce' })

test('a state timeline names its states, reads each span from the keyboard and lists them in a table', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/charts/state-timeline')
  await waitForCatalogReady(page)
  const figure = page.getByRole('figure', { name: 'Host status' })
  // The legend names every state, so no band is read by color alone.
  await expect(
    figure.getByRole('list', { name: 'States' }).getByRole('listitem'),
  ).toHaveText(['Up', 'Degraded', 'Down', 'Maintenance'])
  // Each band takes its status's mark.
  const down = figure.locator(
    ".surf-state-timeline-row:nth-child(2) [data-tone='danger']",
  )
  expect(
    await down.evaluate((element) => getComputedStyle(element).backgroundColor),
  ).toBe(
    await page.evaluate(() => {
      const probe = document.createElement('i')
      probe.style.color = 'var(--surf-status-danger-mark)'
      document.body.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }),
  )
  // The time axis names its zone and keeps its first and last names inside the band.
  await expect(figure.getByText('Time (UTC)')).toBeVisible()
  const track = await figure
    .locator('.surf-state-timeline-track')
    .first()
    .boundingBox()
  const ticks = await figure
    .locator('.surf-state-timeline-axis > span')
    .evaluateAll((spans) =>
      spans.map((span) => {
        const box = span.getBoundingClientRect()
        return { left: box.left, right: box.right }
      }),
    )
  expect(ticks.length).toBeGreaterThan(2)
  expect(ticks[0].left).toBeGreaterThanOrEqual(track!.x - 0.5)
  expect(ticks.at(-1)!.right).toBeLessThanOrEqual(track!.x + track!.width + 0.5)

  const plot = figure.getByRole('application', { name: 'Host status' })
  const readout = figure.getByRole('status', { name: 'Host status span' })
  await plot.focus()
  // The keyboard help shows while focus is in the timeline.
  await expect(figure.locator('.surf-state-timeline-help')).toHaveCSS(
    'clip-path',
    'none',
  )
  await page.keyboard.press('ArrowRight')
  await expect(readout).toHaveText(
    'dgx-001: Up, Oct 17, 12:00 – 9:40 AM (9h 40m)',
  )
  await page.keyboard.press('ArrowRight')
  await expect(readout).toHaveText(
    'dgx-001: Degraded, Oct 17, 9:40 – 10:25 AM (45m)',
  )
  // Down keeps the time: dgx-002 was up through the morning.
  await page.keyboard.press('ArrowDown')
  await expect(readout).toHaveText(
    'dgx-002: Up, Oct 17, 4:10 AM – 6:05 PM (13h 55m)',
  )
  await expect(figure.locator('[data-active]')).toHaveCount(2)
  await expect(figure.locator('.surf-state-timeline-cursor')).toHaveCount(4)
  // A span across midnight names both days.
  await page.keyboard.press('ArrowDown')
  await expect(readout).toHaveText(
    'dgx-003: Up, Oct 17, 12:00 AM – Oct 18, 12:00 AM (1d)',
  )
  await page.keyboard.press('Escape')
  await expect(readout).toHaveText(
    'Hover, touch or use the arrow keys to inspect a state.',
  )

  await figure.getByText('View data table').click()
  const table = figure.getByRole('table')
  await expect(table.getByRole('columnheader')).toHaveText([
    'Row',
    'State',
    'From (UTC)',
    'To (UTC)',
    'Duration',
  ])
  await expect(table.getByRole('row').nth(2)).toHaveText(
    /dgx-001\s*Degraded\s*Oct 17, 9:40 AM\s*Oct 17, 10:25 AM\s*45m/,
  )
  const results = await new AxeBuilder({ page })
    .include('.surf-state-timeline')
    .analyze()
  expect(results.violations).toEqual([])
})

test('a heatmap is a table: one hue from faint to strong, arrow keys between cells, missing cells apart from zero', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/charts/heatmap')
  await waitForCatalogReady(page)
  const figure = page.getByRole('figure', { name: 'Requests by hour' })
  const grid = figure.getByRole('grid', { name: 'Requests by hour' })
  await expect(grid.getByRole('rowheader')).toHaveText([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
    'Sun',
  ])
  await expect(grid.getByRole('columnheader')).toHaveCount(24)
  // The scale writes both ends, and names the cells that have no data.
  const scale = figure.getByRole('group', { name: 'Scale' })
  await expect(scale).toContainText('0')
  await expect(scale).toContainText('42K')
  await expect(scale).toContainText('No data')
  // Every cell is the one hue: the strongest is the scale's high end, a quiet hour
  // sits near the low end, and a missing hour takes the recessed plane, not a step.
  const colors = await page.evaluate(() => {
    const read = (value: string) => {
      const probe = document.createElement('i')
      probe.style.color = value
      document.querySelector('.surf-heatmap')!.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }
    const cell = (at: string) =>
      getComputedStyle(document.querySelector(`[data-cell='${at}']`)!)
        .backgroundColor
    return {
      // The same color, written in the space the cells mix in.
      high: read(
        'color-mix(in oklab, var(--surf-chart-scale-high) 100%, var(--surf-chart-scale-low))',
      ),
      recessed: read('var(--surf-recessed)'),
      peak: cell('4-14'),
      missing: cell('6-23'),
    }
  })
  expect(colors.peak).toBe(colors.high)
  expect(colors.missing).toBe(colors.recessed)

  const first = grid.locator("[data-cell='0-0']")
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1)
  await first.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await expect(grid.locator(':focus')).toHaveAttribute('data-cell', '1-1')
  await expect(figure.locator('.surf-heatmap-readout')).toHaveText(
    'Tue, 01:00: 4K',
  )
  await page.keyboard.press('Control+End')
  await expect(grid.locator(':focus')).toHaveAttribute('data-cell', '6-23')
  await expect(grid.locator(':focus')).toHaveText('No data')
  await page.keyboard.press('Home')
  await expect(grid.locator(':focus')).toHaveAttribute('data-cell', '6-0')
  // Values written in the cells: a strong cell writes in the canvas color, and a
  // missing one shows a dash.
  await page.getByText('Show values').click()
  const strong = grid.locator("[data-cell='4-14']")
  await expect(strong).toHaveText('42K')
  expect(await strong.evaluate((cell) => getComputedStyle(cell).color)).toBe(
    await page.evaluate(() => {
      const probe = document.createElement('i')
      probe.style.color = 'var(--surf-canvas)'
      document.querySelector('.surf-heatmap')!.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }),
  )
  expect(
    await grid
      .locator("[data-cell='6-23']")
      .evaluate((cell) => getComputedStyle(cell, '::after').content),
  ).toContain('–')
  const results = await new AxeBuilder({ page })
    .include('.surf-heatmap')
    .analyze()
  expect(results.violations).toEqual([])
})

test('both read in Korean, with Korean durations and compact numbers', async ({
  page,
}) => {
  await page.goto('/ko/charts/state-timeline')
  await waitForCatalogReady(page)
  const timeline = page.getByRole('figure', { name: '호스트 상태' })
  await expect(
    timeline.getByRole('list', { name: '상태' }).getByRole('listitem'),
  ).toHaveText(['정상', '저하', '중단', '점검'])
  await timeline.getByRole('application').focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(
    timeline.getByRole('status', { name: '호스트 상태 구간' }),
  ).toContainText('저하')
  await expect(
    timeline.getByRole('status', { name: '호스트 상태 구간' }),
  ).toContainText('(45분)')
  await page.goto('/ko/charts/heatmap')
  await waitForCatalogReady(page)
  const heatmap = page.getByRole('figure', { name: '시간대별 요청' })
  await expect(heatmap.getByRole('group', { name: '척도' })).toContainText(
    '4.2만',
  )
  await expect(heatmap.getByRole('grid').getByRole('rowheader')).toHaveText([
    '월',
    '화',
    '수',
    '목',
    '금',
    '토',
    '일',
  ])
})
