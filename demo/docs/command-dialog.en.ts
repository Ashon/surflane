import type { ComponentDoc } from '../componentDocs'
export const doc: ComponentDoc = {
  usage:
    "Let people jump to a page, a record or an action by typing part of its name. The dialog opens from its trigger and from ⌘K or Ctrl+K anywhere on the screen, except while typing in a field or behind another modal; it searches each item's label, description, group, badge and keywords, lists the results under their groups, says how many there are, and runs onSelect with the chosen item once it has closed and focus is back. Disabled items stay listed, so people learn they exist. Bind other shortcuts with useShortcut, which keeps the same rules, and write an item's shortcut beside it with shortcut.",
  avoid: [
    "Don't use CommandDialog as the only way to reach a page. Keep the navigation, and let the dialog be the fast path.",
    "Don't put more than a few hundred items in it. Search the server and pass the results.",
    "Don't take a shortcut that the browser or a text field needs, such as ⌘L, ⌘F or Ctrl+A.",
  ],
  keyboard:
    '⌘K or Ctrl+K opens it, unless focus is in a text field, an input method is composing, or another modal is open. Focus starts in the search field; Up and Down move through the results, Enter chooses one, and Escape closes the dialog and returns focus. The count of results is read as it changes.',
  anatomy:
    'Button trigger (aria-keyshortcuts) + Kbd → Dialog(aria-modal) → Title, Description → Field + Combobox.Input → status count → ScrollArea(region) → Combobox.List → Group + GroupLabel → Item: title, description, Badge, Kbd; key help',
  tokens: ['--surf-space-3'],
  code: `import { CommandDialog, useShortcut } from '@surflane/ui'

<CommandDialog
  title='Go to'
  trigger='Go to…'
  items={[
    { id: 'runs', label: 'Runs', group: 'Pages' },
    { id: 'new', label: 'New run', group: 'Actions', shortcut: ['mod', 'enter'] },
  ]}
  onSelect={(item) => router.push(item.id)}
/>

useShortcut(['mod', 'enter'], () => startRun())`,
  props: [
    ['title / description', 'names and describes the dialog', 'required / —'],
    [
      'items',
      'readonly {id, label, description?, group?, badge?, keywords?, shortcut?, disabled?}[]',
      'required',
    ],
    [
      'onSelect',
      'runs with the chosen item after the dialog closes and focus is back',
      'required',
    ],
    [
      'open / defaultOpen / onOpenChange',
      'whether the dialog is open',
      '— / false / —',
    ],
    [
      'shortcut',
      'the keys that open it, as Kbd writes them; false for none',
      "['mod', 'k']",
    ],
    [
      'trigger',
      "the trigger button's content, or false for no trigger",
      'labels.trigger',
    ],
    ['filter', '(item, query) => boolean', 'every word in the item’s text'],
    [
      'labels',
      'trigger, search, placeholder, results(count), resultCount, resultList, empty, close, choose, open, dismiss',
      'English',
    ],
    [
      'useShortcut(keys, onKey, {enabled, whileEditing, whileModal})',
      'binds a shortcut with the same rules',
      '—',
    ],
  ],
}
