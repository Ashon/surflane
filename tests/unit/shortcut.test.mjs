// Which key events a shortcut takes, and how aria-keyshortcuts writes it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { matchCommand, matchesShortcut, shortcutAria } from '@surflane/ui'

const key = (init) => ({
  key: '',
  code: '',
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  ...init,
})

test('mod is ⌘ or Ctrl, either one but not both', () => {
  assert.equal(
    matchesShortcut(key({ key: 'k', metaKey: true }), ['mod', 'k']),
    true,
  )
  assert.equal(
    matchesShortcut(key({ key: 'k', ctrlKey: true }), ['mod', 'k']),
    true,
  )
  assert.equal(
    matchesShortcut(key({ key: 'k', metaKey: true, ctrlKey: true }), [
      'mod',
      'k',
    ]),
    false,
  )
  assert.equal(matchesShortcut(key({ key: 'k' }), ['mod', 'k']), false)
})

test('the modifiers must be exactly the shortcut’s', () => {
  assert.equal(
    matchesShortcut(key({ key: 'K', metaKey: true, shiftKey: true }), [
      'mod',
      'k',
    ]),
    false,
  )
  assert.equal(
    matchesShortcut(key({ key: 'k', ctrlKey: true, altKey: true }), [
      'mod',
      'k',
    ]),
    false,
  )
  assert.equal(
    matchesShortcut(key({ key: 'K', ctrlKey: true, shiftKey: true }), [
      'mod',
      'shift',
      'k',
    ]),
    true,
  )
  // ctrl is Ctrl alone, never ⌘.
  assert.equal(
    matchesShortcut(key({ key: 'b', metaKey: true }), ['ctrl', 'b']),
    false,
  )
  assert.equal(
    matchesShortcut(key({ key: 'b', ctrlKey: true }), ['ctrl', 'b']),
    true,
  )
  // A key without modifiers takes none.
  assert.equal(matchesShortcut(key({ key: 'g' }), ['g']), true)
  assert.equal(matchesShortcut(key({ key: 'g', ctrlKey: true }), ['g']), false)
})

test('a character typed with Shift carries it, and named keys match by name', () => {
  assert.equal(matchesShortcut(key({ key: '?', shiftKey: true }), ['?']), true)
  assert.equal(
    matchesShortcut(key({ key: 'Enter', metaKey: true }), ['mod', 'enter']),
    true,
  )
  assert.equal(matchesShortcut(key({ key: 'ArrowUp' }), ['up']), true)
  assert.equal(matchesShortcut(key({ key: 'u' }), ['up']), false)
})

test('a letter matches by its physical key under a non-Latin layout', () => {
  assert.equal(
    matchesShortcut(key({ key: 'ㅏ', code: 'KeyK', ctrlKey: true }), [
      'mod',
      'k',
    ]),
    true,
  )
  assert.equal(
    matchesShortcut(key({ key: 'ㅏ', code: 'KeyJ', ctrlKey: true }), [
      'mod',
      'k',
    ]),
    false,
  )
  assert.equal(
    matchesShortcut(key({ key: 'Shift', shiftKey: true }), ['shift']),
    false,
  )
})

test('aria-keyshortcuts writes mod both ways, the same on the server', () => {
  assert.equal(shortcutAria(['mod', 'k']), 'Control+K Meta+K')
  assert.equal(
    shortcutAria(['mod', 'shift', 'enter']),
    'Control+Shift+Enter Meta+Shift+Enter',
  )
  assert.equal(shortcutAria(['ctrl', 'b']), 'Control+B')
  assert.equal(shortcutAria('?'), '?')
})

test('a command matches every word of the query in any of its text', () => {
  const item = {
    id: 'runs',
    label: 'Training runs',
    description: 'Every run on the cluster',
    group: 'Pages',
    keywords: ['jobs'],
  }
  assert.equal(matchCommand(item, ''), true)
  assert.equal(matchCommand(item, 'RUNS cluster'), true)
  assert.equal(matchCommand(item, 'jobs pages'), true)
  assert.equal(matchCommand(item, 'runs hosts'), false)
  // Full-width letters fold to their ASCII forms.
  assert.equal(matchCommand(item, 'ｒｕｎｓ'), true)
})
