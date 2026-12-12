import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { waitForCatalogReady } from './catalog-ready'

test.use({ reducedMotion: 'reduce' })

test('a log stream follows its end, renders only the lines in view, and reads each line from the keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/components/log-stream')
  await waitForCatalogReady(page)
  const stream = page.getByRole('region', { name: 'llm-7b training log' })
  const log = stream.getByRole('log', { name: 'llm-7b training log' })
  // The log is not a live region: a busy log would talk over everything.
  await expect(log).toHaveAttribute('aria-live', 'off')
  await expect(stream.getByText('Times in UTC')).toBeVisible()
  // It follows: the newest of 2,000 lines is in view, and only a screen's worth
  // of lines is rendered.
  await expect(log.getByText('step 3199 loss', { exact: false })).toBeVisible()
  expect(await log.locator('.surf-log-stream-line').count()).toBeLessThan(60)
  // A line reads its time, its level in words, its source and its message.
  const last = log.locator('.surf-log-stream-line').last()
  await expect(last.locator('time')).toHaveText('02:45:38.630')
  await expect(last.locator('.surf-log-stream-level')).toHaveText('info')
  // ANSI colors are drawn as status inks, and their codes are not written.
  const error = await page.evaluate(() => {
    const viewport = document.querySelector('.surf-log-stream-viewport')!
    viewport.scrollTop = 41 * 20 - 100
    return new Promise<string[]>((resolve) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const red = viewport.querySelector(
            ".surf-log-stream-message [data-tone='danger']",
          )!
          resolve([
            red.textContent!,
            red.closest('.surf-log-stream-line')!.textContent!,
          ])
        }),
      ),
    )
  })
  expect(error[0]).toBe('checkpoint upload failed')
  expect(error[1]).not.toContain('\x1b')
  // Scrolling away from the end paused following.
  await expect(stream.getByRole('button', { name: 'Follow' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )

  await log.focus()
  // The keyboard help shows while focus is in the log.
  await expect(stream.locator('.surf-log-stream-help')).toHaveCSS(
    'clip-path',
    'none',
  )
  await page.keyboard.press('Home')
  const readout = stream.locator('.surf-log-stream-readout')
  await expect(readout).toHaveText(
    'Line 1 of 2,000: 02:00:00.000 debug api dataloader prefetch queue 7/8, shard 0',
  )
  await page.keyboard.press('ArrowDown')
  await expect(readout).toHaveText(/^Line 2 of 2,000: 02:00:01\.370 info /)
  await expect(log.locator('[data-active]')).toHaveCount(1)
  // End goes to the latest line and follows again.
  await page.keyboard.press('End')
  await expect(readout).toHaveText(/^Line 2,000 of 2,000:/)
  await expect(stream.getByRole('button', { name: 'Follow' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  const results = await new AxeBuilder({ page })
    .include('.surf-log-stream')
    .analyze()
  expect(results.violations).toEqual([])
})

test('search marks its matches and Enter steps through them; wrapping and copy work on the current line', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium’s')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/components/log-stream')
  await waitForCatalogReady(page)
  const stream = page.getByRole('region', { name: 'llm-7b training log' })
  const search = stream.getByRole('searchbox', { name: 'Search the log' })
  await search.fill('upload failed')
  await expect(stream.locator('.surf-log-stream-count')).toHaveText(
    '21 matching lines',
  )
  await search.press('Enter')
  const readout = stream.locator('.surf-log-stream-readout')
  await expect(readout).toHaveText(
    /^Line 42 of 2,000: 02:00:56\.170 error scheduler checkpoint/,
  )
  await expect(
    stream.locator('[data-active] .surf-log-stream-match'),
  ).toHaveText('upload failed')
  await search.press('Enter')
  await expect(readout).toHaveText(/^Line 139 of 2,000:/)
  await search.press('Shift+Enter')
  await expect(readout).toHaveText(/^Line 42 of 2,000:/)
  // Copy line copies the current line as text.
  await stream.getByRole('button', { name: 'Copy line' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
    /^02:00:56\.170 error scheduler checkpoint upload failed: s3:\/\//,
  )
  // Wrapping trades sideways scrolling for wrapped lines.
  await page.setViewportSize({ width: 700, height: 900 })
  const viewport = stream.locator('.surf-log-stream-viewport')
  const overflows = () =>
    viewport.evaluate((element) => element.scrollWidth > element.clientWidth)
  await expect.poll(overflows).toBe(true)
  await stream.getByRole('button', { name: 'Wrap lines' }).click()
  await expect(viewport).toHaveAttribute('data-wrap', '')
  await expect.poll(overflows).toBe(false)
})

test('while paused, lines that arrive are counted on a button that resumes following', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/components/log-stream')
  await waitForCatalogReady(page)
  const stream = page.getByRole('region', { name: 'llm-7b training log' })
  await stream.getByRole('button', { name: 'Follow' }).click()
  await expect(stream.getByRole('button', { name: 'Follow' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await page.getByText('Stream new lines').click()
  const more = stream.getByRole('button', { name: /^Show \d+ new lines?$/ })
  await expect(more).toBeVisible({ timeout: 3000 })
  await more.click()
  await expect(more).toHaveCount(0)
  await expect(stream.getByRole('button', { name: 'Follow' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  // Following again, the newest line is the last in view.
  const viewport = stream.locator('.surf-log-stream-viewport')
  await expect
    .poll(() =>
      viewport.evaluate(
        (element) =>
          element.scrollHeight - element.scrollTop - element.clientHeight,
      ),
    )
    .toBeLessThan(4)
})

test('the Korean log stream names its controls, counts and lines in Korean', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/ko/components/log-stream')
  await waitForCatalogReady(page)
  const stream = page.getByRole('region', { name: 'llm-7b 학습 로그' })
  await expect(stream.getByText('시각 기준: UTC')).toBeVisible()
  const search = stream.getByRole('searchbox', { name: '로그 검색' })
  await search.fill('upload failed')
  await expect(stream.locator('.surf-log-stream-count')).toHaveText(
    '맞는 줄 21개',
  )
  await search.press('Enter')
  await expect(stream.locator('.surf-log-stream-readout')).toHaveText(
    /^2,000줄 중 42번째 줄: 02:00:56\.170 error scheduler /,
  )
  await expect(
    stream.getByRole('button', { name: '따라가기' }),
  ).toHaveAttribute('aria-pressed', 'false')
})
