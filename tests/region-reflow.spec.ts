import { test, expect } from '@playwright/test'
import { waitForCatalogReady } from './catalog-ready'

// A component follows its region, the shell follows the window. A side sheet's
// body on a wide screen is as narrow as a phone, so what it holds reflows as on
// a phone; the same parts on the page beside it keep their wide layout.
test.use({ reducedMotion: 'reduce' })

const parts = `
  <ul class="surf-list">
    <li class="surf-list-item">
      <div class="surf-list-content">
        <span class="surf-list-title">checkout-api</span>
        <span class="surf-list-description">Deployed 4 minutes ago to production</span>
      </div>
      <div class="surf-list-actions">
        <button class="surf-button" data-variant="outline">Restart</button>
        <button class="surf-button" data-variant="outline">Roll back</button>
      </div>
    </li>
  </ul>
  <div class="surf-grid" data-columns="3">
    <div>One</div><div>Two</div><div>Three</div>
  </div>
`

const measure = (host: string) =>
  `(() => {
    const host = document.querySelector('${host}')
    const row = host.querySelector('.surf-list-item')
    const style = getComputedStyle(row)
    const inner = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    const content = host.querySelector('.surf-list-content').getBoundingClientRect()
    const actions = host.querySelector('.surf-list-actions').getBoundingClientRect()
    const cells = [...host.querySelectorAll('.surf-grid > div')].map((cell) => Math.round(cell.getBoundingClientRect().top))
    return {
      wrapped: actions.top >= content.bottom - 1,
      actionsFull: Math.abs(actions.width - inner) < 2,
      gridRows: new Set(cells).size,
    }
  })()`

test('parts in a narrow region reflow as on a phone, and the page keeps its layout', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/install')
  await waitForCatalogReady(page)
  await page.evaluate((html) => {
    for (const [id, className, width] of [
      ['sheet', 'surf-panel-body', '440px'],
      ['middle', 'surf-panel-body', '640px'],
      ['wide', 'surf-app-shell-page', '1100px'],
    ]) {
      const host = document.createElement('div')
      host.id = id
      host.className = className
      host.style.cssText = `inline-size: ${width}; box-sizing: border-box; padding: 24px`
      host.innerHTML = html
      document.querySelector('main')!.prepend(host)
    }
  }, parts)
  // A 440px sheet's body is under 30rem: the actions take their own line and
  // the grid one column.
  expect(await page.evaluate(measure('#sheet'))).toEqual({
    wrapped: true,
    actionsFull: true,
    gridRows: 3,
  })
  // A 640px region keeps the list's row and caps the grid at two columns.
  expect(await page.evaluate(measure('#middle'))).toEqual({
    wrapped: false,
    actionsFull: false,
    gridRows: 2,
  })
  // A wide page keeps every part's wide layout.
  expect(await page.evaluate(measure('#wide'))).toEqual({
    wrapped: false,
    actionsFull: false,
    gridRows: 1,
  })
})
