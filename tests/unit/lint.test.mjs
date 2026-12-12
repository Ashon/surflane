import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lintCss, lintMarkup, rules } from '../../packages/lint/index.js'

const found = (findings) => findings.map(({ rule, text }) => `${rule} ${text}`)

test('stylesheet rules: raw colors and lengths, and styling a Surflane part', () => {
  const css = `
:root { --positive: #0c9668; --env-prod: oklch(from var(--surf-danger) l c h / 0.5); }
.toolbar { padding: 12px var(--surf-space-4); border: 1px solid var(--surf-line); }
.title { font-size: 13px; font-weight: 600; color: white; box-shadow: 0 0 0 1px rgb(0 0 0); }
.surf-dashboard-panel .surf-stat-group { gap: var(--surf-space-1); }
.surf-app-shell { --surf-app-shell-page-radius: 0; }
.card:has(.surf-badge) { margin-block: var(--surf-space-4, 16px); }
/* surflane-lint-ignore */
.legacy { margin: 7px; }
@media (forced-colors: active) { .row { color: CanvasText; outline: 1px solid; } }`
  assert.deepEqual(found(lintCss(css)), [
    'no-raw-color --positive: #0c9668',
    'no-raw-length padding: 12px',
    'no-raw-length font-size: 13px',
    'no-raw-length font-weight: 600',
    'no-raw-color color: white',
    'no-raw-color box-shadow: rgb(0 0 0)',
    'no-part-styling .surf-dashboard-panel .surf-stat-group { gap: … }',
  ])
})

test('class rules: arbitrary values, off-scale spacing, default palette and type', () => {
  const tsx = `
export function Page({ active }) {
  return (
    <div className="flex gap-1.5 p-4 -mt-2 text-xs font-semibold bg-red-500/50 text-ink-muted text-center">
      <span className={cn('text-[13px] md:p-7', active && 'bg-surface leading-tight')}>x</span>
      <span className="p-[var(--surf-space-4)] [--surf-app-shell-inset:0] data-[open]:bg-surface hover:text-caption font-medium" />
      {/* surflane-lint-ignore */}
      <span className="w-[37px]" />
    </div>
  )
}`
  assert.deepEqual(found(lintMarkup(tsx)), [
    'no-off-scale-spacing gap-1.5',
    'no-default-type text-xs',
    'no-default-type font-semibold',
    'no-default-palette bg-red-500/50',
    'no-arbitrary-value text-[13px]',
    'no-off-scale-spacing md:p-7',
    'no-default-type leading-tight',
  ])
})

test('every finding carries its rule and the place it was found', () => {
  const [finding] = lintMarkup('<b class="text-[13px]" />', 'page.html')
  assert.deepEqual(
    { ...finding, message: undefined },
    {
      file: 'page.html',
      line: 1,
      column: 11,
      rule: 'no-arbitrary-value',
      text: 'text-[13px]',
      message: undefined,
    },
  )
  assert.equal(finding.message, rules['no-arbitrary-value'])
})
