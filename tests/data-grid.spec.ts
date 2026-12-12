import { test, expect, type Locator } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { waitForCatalogReady } from './catalog-ready'

test.use({ reducedMotion: 'reduce' })

const width = (locator: Locator) =>
  locator.evaluate((element) =>
    Math.round(element.getBoundingClientRect().width),
  )

test('a data grid renders only the rows in view, numbers them of the whole, and keeps its header', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/components/data-grid')
  await waitForCatalogReady(page)
  const grid = page.getByRole('table', { name: 'Training runs' })
  await expect(grid).toHaveAttribute('aria-rowcount', '10001')
  const rows = grid.locator('tbody tr:not([aria-hidden])')
  expect(await rows.count()).toBeLessThan(60)
  await expect(rows.first()).toHaveAttribute('aria-rowindex', '2')
  await expect(rows.first().locator('td').first()).toHaveText(
    'llm-1b-pretrain-00000',
  )
  // Scrolled to the end, the last row is there and the header still sits on top.
  const viewport = page.locator('.surf-data-grid .surf-scroll-viewport')
  await viewport.evaluate(
    (element) => (element.scrollTop = element.scrollHeight),
  )
  const last = grid.locator('tbody tr[aria-rowindex="10001"]')
  await expect(last).toBeVisible()
  await expect(last.locator('td').first()).toHaveText('llm-4b-pretrain-09999')
  const [header, top] = await Promise.all([
    grid.locator('thead th').first().boundingBox(),
    viewport.boundingBox(),
  ])
  expect(Math.abs(header!.y - top!.y)).toBeLessThan(2)
  // A long note ends in an ellipsis within its cell.
  const note = grid.locator('tbody tr td:last-child').first()
  expect(
    await note.evaluate((element) => getComputedStyle(element).textOverflow),
  ).toBe('ellipsis')
  const results = await new AxeBuilder({ page })
    .include('.surf-data-grid')
    .analyze()
  expect(results.violations).toEqual([])
})

test('a column resizes from its header handle by keyboard and pointer, within its least and greatest width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/components/data-grid')
  await waitForCatalogReady(page)
  const grid = page.getByRole('table', { name: 'Training runs' })
  const runHeader = grid.locator('thead th').first()
  const handle = grid.getByRole('separator', { name: 'Resize Run' })
  await expect(handle).toHaveAttribute('aria-valuenow', '240')
  await expect(handle).toHaveAttribute('aria-valuemin', '160')
  expect(await width(runHeader)).toBe(240)
  await handle.focus()
  await page.keyboard.press('ArrowRight')
  await expect(handle).toHaveAttribute('aria-valuenow', '256')
  expect(await width(runHeader)).toBe(256)
  await page.keyboard.press('Shift+ArrowRight')
  await expect(handle).toHaveAttribute('aria-valuenow', '320')
  await page.keyboard.press('Home')
  await expect(handle).toHaveAttribute('aria-valuenow', '160')
  await page.keyboard.press('ArrowLeft')
  await expect(handle).toHaveAttribute('aria-valuenow', '160')
  // The last column takes the room left, so it has no handle.
  await expect(grid.getByRole('separator')).toHaveCount(5)
  await expect(
    grid.getByRole('separator', { name: 'Resize Note' }),
  ).toHaveCount(0)

  const owner = grid.getByRole('separator', { name: 'Resize Owner' })
  const box = (await owner.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 80, y, { steps: 5 })
  await page.mouse.up()
  await expect(owner).toHaveAttribute('aria-valuenow', '200')
  expect(await width(grid.locator('thead th').nth(2))).toBe(200)
  // A double click returns the column to its width.
  await owner.dblclick()
  await expect(owner).toHaveAttribute('aria-valuenow', '120')
})

test('the Korean data grid names its handles in Korean', async ({ page }) => {
  await page.goto('/ko/components/data-grid')
  await waitForCatalogReady(page)
  const grid = page.getByRole('table', { name: '학습 실행' })
  await expect(
    grid.getByRole('separator', { name: '실행 너비 조절' }),
  ).toBeVisible()
  await expect(grid.locator('thead th').nth(4)).toHaveText(/^시작\(UTC\)/)
})
