import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { waitForCatalogReady } from './catalog-ready'

test.use({ reducedMotion: 'reduce' })

test('the command dialog searches grouped items, counts results, and runs onSelect after it closes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/components/command-dialog')
  await waitForCatalogReady(page)
  const trigger = page.getByRole('button', { name: 'Go to…', exact: true })
  await expect(trigger).toHaveAttribute('aria-keyshortcuts', 'Control+K Meta+K')
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Go to', exact: true })
  const search = dialog.getByRole('combobox', {
    name: 'Search runs and actions',
  })
  await expect(search).toBeFocused()
  await expect(dialog).toHaveAttribute('aria-modal', 'true')
  const count = dialog.getByRole('status', { name: 'Result count' })
  await expect(count).toHaveText('5 results')
  await expect(dialog.getByText('Recent runs', { exact: true })).toBeVisible()
  await expect(dialog.getByText('Actions', { exact: true })).toBeVisible()
  await expect(
    dialog.getByRole('option', { name: /^Stop all runs/ }),
  ).toHaveAttribute('aria-disabled', 'true')
  // An item's shortcut is written at its end.
  await expect(
    dialog.getByRole('option', { name: /^New run/ }).locator('kbd.surf-kbd'),
  ).toBeVisible()
  expect(
    (
      await new AxeBuilder({ page })
        .include('[role="dialog"]')
        .exclude('[data-base-ui-focus-guard]')
        .analyze()
    ).violations,
  ).toEqual([])

  // Search finds descriptions too.
  await search.fill('dgx')
  await expect(count).toHaveText('1 result')
  await search.fill('llm')
  await expect(count).toHaveText('2 results')
  await search.press('Enter')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText('Chose “llm-7b pretrain”.')).toBeVisible()
  await expect(trigger).toBeFocused()

  await search.page().keyboard.press('Control+k')
  await expect(search).toBeFocused()
  await search.fill('zz')
  await expect(count).toHaveText('0 results')
  await expect(dialog.getByText('No results.')).toBeVisible()
  await search.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('useShortcut stands aside while typing, composing, on repeat and behind a modal', async ({
  page,
}) => {
  await page.goto('/components/command-dialog')
  await waitForCatalogReady(page)
  const dialog = page.getByRole('dialog', { name: 'Go to', exact: true })
  const status = page.getByText(/^Chose “New run”\.$|^Nothing chosen yet\.$/)
  // ⌘K and Ctrl+K both open it.
  await page.keyboard.press('Meta+k')
  await expect(dialog).toBeVisible()
  // Behind the open dialog, the screen's own shortcut waits.
  await page.keyboard.press('Control+Enter')
  await expect(status).toHaveText('Nothing chosen yet.')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)

  // Not while typing in a field.
  await page.evaluate(() => {
    const field = document.createElement('input')
    field.setAttribute('aria-label', 'Typing probe')
    document.querySelector('main')!.append(field)
    field.focus()
  })
  await page.keyboard.press('Control+k')
  await expect(dialog).toHaveCount(0)
  await page.keyboard.press('Control+Enter')
  await expect(status).toHaveText('Nothing chosen yet.')
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())

  // Not while an input method composes, nor on a held key's repeats.
  for (const init of [{ isComposing: true }, { repeat: true }])
    await page.evaluate(
      (init) =>
        document.body.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'k',
            code: 'KeyK',
            ctrlKey: true,
            bubbles: true,
            cancelable: true,
            ...init,
          }),
        ),
      init,
    )
  await expect(dialog).toHaveCount(0)
  // A Korean layout sends ㅏ for the K key; the physical key still matches.
  await page.evaluate(() =>
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ㅏ',
        code: 'KeyK',
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  )
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.keyboard.press('Control+Enter')
  await expect(status).toHaveText('Chose “New run”.')
})

test('the Korean command dialog writes its counts, help and names in Korean', async ({
  page,
}) => {
  await page.goto('/ko/components/command-dialog')
  await waitForCatalogReady(page)
  await page.getByRole('button', { name: '이동…', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: '이동', exact: true })
  await expect(
    dialog.getByRole('combobox', { name: '실행과 작업 검색' }),
  ).toBeFocused()
  await expect(dialog.getByRole('status', { name: '결과 수' })).toHaveText(
    '결과 5개',
  )
  await expect(dialog.getByRole('region', { name: '결과' })).toBeVisible()
  await expect(dialog).toContainText('선택')
  await expect(dialog.getByRole('button', { name: '닫기' })).toBeVisible()
})
