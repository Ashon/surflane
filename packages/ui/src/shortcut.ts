'use client'
import * as React from 'react'
import type { KbdKey } from './kbd.js'

export type Shortcut = KbdKey | readonly KbdKey[]
export type ShortcutOptions = {
  /** Listens only while true. */
  enabled?: boolean
  /** Also fires while focus is in a field that takes text. Off, so that typing is
   * never taken for a command; a shortcut with mod is the usual exception. */
  whileEditing?: boolean
  /** Also fires while a modal dialog is open. Off, so a shortcut behind a dialog
   * waits for it to close. */
  whileModal?: boolean
}

/** The keys Kbd names, as KeyboardEvent.key writes them. */
export const namedKeys: Record<string, string> = {
  enter: 'Enter',
  escape: 'Escape',
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
}
export const shortcutKeys = (keys: Shortcut) =>
  (typeof keys === 'string' ? [keys] : keys) as readonly KbdKey[]
/** Whether focus is somewhere that takes text: typing there is never a command. */
const editing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.matches(
      'input:not([type=checkbox],[type=radio]),textarea,select,[role=textbox],[role=searchbox],[role=combobox]',
    ))
/** Whether a key event is this shortcut: its key, and exactly its modifiers. mod
 * is the command modifier, ⌘ or Ctrl, either one: Kbd writes ⌘ on Apple platforms
 * and Ctrl elsewhere, and a Mac with a PC keyboard presses Ctrl. A letter also
 * matches by its physical key, so it works with a Korean or other non-Latin
 * layout active. */
export function matchesShortcut(event: KeyboardEvent, keys: Shortcut) {
  const all = shortcutKeys(keys)
  const key = all.find((part) => !/^(mod|ctrl|alt|shift)$/.test(part))
  if (!key) return false
  const wants = (name: string) => all.includes(name)
  const command = wants('mod')
    ? event.metaKey !== event.ctrlKey
    : !event.metaKey && event.ctrlKey === wants('ctrl')
  // A character that takes Shift to type, such as ?, carries its Shift.
  const symbol = key.length === 1 && !/[a-z0-9]/i.test(key)
  if (
    !command ||
    event.altKey !== wants('alt') ||
    (!symbol && event.shiftKey !== wants('shift'))
  )
    return false
  if (namedKeys[key]) return event.key === namedKeys[key]
  if (event.key.toLowerCase() === key.toLowerCase()) return true
  return /^[a-z]$/i.test(key) && event.code === `Key${key.toUpperCase()}`
}

/** Runs onKey when the shortcut is pressed anywhere in the document. It stands
 * aside while an input method composes (Korean, Japanese), on a held key's
 * repeats, when something nearer such as an editor took the key, while focus is
 * in a text field and while a modal dialog is open, unless the options say
 * otherwise. It prevents the browser's own use of the keys when it runs. */
export function useShortcut(
  keys: Shortcut,
  onKey: (event: KeyboardEvent) => void,
  {
    enabled = true,
    whileEditing = false,
    whileModal = false,
  }: ShortcutOptions = {},
) {
  const latest = React.useRef(onKey)
  React.useLayoutEffect(() => {
    latest.current = onKey
  })
  // The keys as one string, so a new array each render does not listen again.
  const signature = shortcutKeys(keys).join(' ')
  React.useEffect(() => {
    if (!enabled) return
    const parts = signature.split(' ')
    const listener = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.repeat ||
        !matchesShortcut(event, parts) ||
        (!whileEditing && editing(event.target)) ||
        (!whileModal &&
          document.querySelector('[aria-modal=true],dialog:modal'))
      )
        return
      event.preventDefault()
      latest.current(event)
    }
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [enabled, whileEditing, whileModal, signature])
}
