// What the toast() helper asks of the manager: errors, and toasts that offer an
// action, stay until dismissed (WCAG 2.2.1); other tones take the Toaster's default.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createToaster } from '@surflane/ui/toast'

function record() {
  const toast = createToaster()
  const added = []
  toast.manager[' subscribe']((event) => {
    if (event.action === 'add') added.push(event.options)
  })
  return { toast, added }
}

test('errors and toasts with an action stay until dismissed', () => {
  const { toast, added } = record()
  toast.error('Restart failed')
  toast.info('Item archived', { action: { label: 'Undo', onClick() {} } })
  toast('Item archived', { actionProps: { children: 'Undo' } })
  toast.loading('Restarting')
  for (const options of added)
    assert.equal(options.timeout, 0, String(options.title))
})

test('other toasts take the default, and an own timeout always wins', () => {
  const { toast, added } = record()
  toast.success('Copied')
  toast.info('Synced')
  toast.warning('Quota near')
  toast.error('Restart failed', { timeout: 8000 })
  toast.info('Archived', {
    timeout: 3000,
    action: { label: 'Undo', onClick() {} },
  })
  assert.deepEqual(
    added.map((options) => options.timeout),
    [undefined, undefined, undefined, 8000, 3000],
  )
})
