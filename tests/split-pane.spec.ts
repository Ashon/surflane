import { test, expect, type Locator } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { waitForCatalogReady } from './catalog-ready'

test.use({ reducedMotion: 'reduce' })

const width = (locator: Locator) =>
  locator.evaluate((element) =>
    Math.round(element.getBoundingClientRect().width),
  )

test('the separator resizes the sized pane from the keyboard, within its least and greatest size, and Enter collapses it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/components/split-pane')
  await waitForCatalogReady(page)
  const split = page.locator('.surf-split-pane').first()
  const separator = split.getByRole('separator', { name: 'Hosts' })
  const list = split.locator('.surf-split-pane-pane[data-sized]')
  await expect(separator).toHaveAttribute('aria-orientation', 'vertical')
  await expect(separator).toHaveAttribute('aria-valuenow', '320')
  await expect(separator).toHaveAttribute('aria-valuemin', '0')
  await expect(separator).toHaveAttribute('aria-valuemax', '480')
  expect(await width(list)).toBe(320)
  // The pane is a region its components measure.
  expect(
    await list.evaluate((element) => getComputedStyle(element).containerName),
  ).toBe('surf-region')

  await separator.focus()
  await page.keyboard.press('ArrowRight')
  await expect(separator).toHaveAttribute('aria-valuenow', '336')
  await page.keyboard.press('Shift+ArrowRight')
  await expect(separator).toHaveAttribute('aria-valuenow', '400')
  await page.keyboard.press('ArrowLeft')
  await expect(separator).toHaveAttribute('aria-valuenow', '384')
  await page.keyboard.press('End')
  await expect(separator).toHaveAttribute('aria-valuenow', '480')
  await expect.poll(() => width(list)).toBe(480)
  await page.keyboard.press('Home')
  await expect(separator).toHaveAttribute('aria-valuenow', '240')
  await page.keyboard.press('ArrowLeft')
  await expect(separator).toHaveAttribute('aria-valuenow', '240')

  // Enter hides the list and shows it again at its size.
  await page.keyboard.press('Enter')
  await expect(list).toBeHidden()
  await expect(separator).toHaveAttribute('aria-valuenow', '0')
  await expect(separator).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(list).toBeVisible()
  await expect(separator).toHaveAttribute('aria-valuenow', '240')

  const results = await new AxeBuilder({ page })
    .include('.surf-split-pane')
    .analyze()
  expect(results.violations).toEqual([])
})

test('a pointer drags the separator, a double click collapses, and right to left mirrors the keys', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/components/split-pane')
  await waitForCatalogReady(page)
  const split = page.locator('.surf-split-pane').first()
  const separator = split.getByRole('separator', { name: 'Hosts' })
  const list = split.locator('.surf-split-pane-pane[data-sized]')
  await separator.scrollIntoViewIfNeeded()
  const box = (await separator.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 60, y, { steps: 4 })
  await expect(split).toHaveAttribute('data-dragging', '')
  await page.mouse.move(x + 100, y, { steps: 4 })
  await page.mouse.up()
  await expect(split).not.toHaveAttribute('data-dragging', '')
  await expect(separator).toHaveAttribute('aria-valuenow', '420')
  expect(await width(list)).toBe(420)
  // Past the greatest size, the pane stops there.
  await page.mouse.move(x + 100, y)
  await page.mouse.down()
  await page.mouse.move(x + 400, y, { steps: 4 })
  await page.mouse.up()
  await expect(separator).toHaveAttribute('aria-valuenow', '480')

  await separator.dblclick()
  await expect(list).toBeHidden()
  await separator.dblclick()
  await expect(list).toBeVisible()

  // Right to left, the start pane sits on the right and ArrowLeft grows it.
  await split.evaluate((element) => element.setAttribute('dir', 'rtl'))
  await separator.focus()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowLeft')
  await expect(separator).toHaveAttribute('aria-valuenow', '256')
  const [paneBox, separatorBox] = await Promise.all([
    list.boundingBox(),
    separator.boundingBox(),
  ])
  expect(paneBox!.x).toBeGreaterThan(separatorBox!.x)
})

test('in a container narrower than 40rem the panes stack and the separator leaves', async ({
  page,
}) => {
  await page.setViewportSize({ width: 560, height: 900 })
  await page.goto('/ko/components/split-pane')
  await waitForCatalogReady(page)
  const split = page.locator('.surf-split-pane').first()
  await expect(split.getByRole('separator', { name: '호스트' })).toBeHidden()
  const [list, detail] = await Promise.all([
    split.locator('.surf-split-pane-pane').first().boundingBox(),
    split.locator('.surf-split-pane-pane').last().boundingBox(),
  ])
  expect(detail!.y).toBeGreaterThanOrEqual(list!.y + list!.height)
  expect(Math.round(list!.width)).toBe(Math.round(detail!.width))
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
})
