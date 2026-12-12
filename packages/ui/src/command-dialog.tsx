'use client'
import * as React from 'react'
import { Badge } from './badge.js'
import { Button } from './button.js'
import { cx } from './class-names.js'
import { Combobox } from './combobox.js'
import { Dialog } from './dialog.js'
import { Field } from './field.js'
import { Kbd } from './kbd.js'
import { useLabels } from './label-context.js'
import { ScrollArea } from './scroll-area.js'
import {
  namedKeys,
  shortcutKeys,
  useShortcut,
  type Shortcut,
} from './shortcut.js'

const ariaKey = (part: string) =>
  part === 'ctrl'
    ? 'Control'
    : part === 'alt'
      ? 'Alt'
      : part === 'shift'
        ? 'Shift'
        : (namedKeys[part] ?? (part.length === 1 ? part.toUpperCase() : part))
/** The shortcut as aria-keyshortcuts writes it: with mod, both of its forms, such
 * as "Control+K Meta+K", the same on the server and in the browser. */
export function shortcutAria(keys: Shortcut) {
  const all = shortcutKeys(keys)
  const write = (mod: string) =>
    all.map((part) => (part === 'mod' ? mod : ariaKey(part))).join('+')
  return all.includes('mod')
    ? `${write('Control')} ${write('Meta')}`
    : write('')
}
import { Text } from './typography.js'

export type CommandItem = {
  id: string
  label: string
  description?: string
  /** The heading the item is listed under. Items keep their order within it. */
  group?: string
  /** A short tag at the item's end, such as its kind. Search finds it too. */
  badge?: string
  /** More words search finds the item by. */
  keywords?: readonly string[]
  /** The item's own shortcut, written at its end. */
  shortcut?: Shortcut
  /** Listed, but not chosen, such as a page that is not there yet. */
  disabled?: boolean
}
export type CommandDialogLabels = {
  /** The trigger button's text. */
  trigger: string
  /** The search field's label. */
  search: string
  placeholder: string
  /** The count of results, read when it changes. */
  results: (count: number) => string
  /** Names the count. */
  resultCount: string
  /** Names the list of results. */
  resultList: string
  empty: string
  close: string
  /** The key help's words after ↑ ↓, Enter and Esc. */
  choose: string
  open: string
  dismiss: string
}
const commandDialogLabels: CommandDialogLabels = {
  trigger: 'Search',
  search: 'Search',
  placeholder: '',
  results: (count) => (count === 1 ? '1 result' : `${count} results`),
  resultCount: 'Result count',
  resultList: 'Results',
  empty: 'No results.',
  close: 'Close',
  choose: 'Choose',
  open: 'Open',
  dismiss: 'Close',
}
const normalized = (value: string) =>
  value.normalize('NFKC').toLocaleLowerCase().trim()
/** Whether every word of the query is in the item's label, description, group,
 * badge or keywords, ignoring case and width. */
export function matchCommand(item: CommandItem, query: string) {
  const text = normalized(
    [
      item.label,
      item.description,
      item.group,
      item.badge,
      ...(item.keywords ?? []),
    ].join(' '),
  )
  return normalized(query)
    .split(/\s+/)
    .every((term) => text.includes(term))
}
export type CommandDialogProps<Item extends CommandItem> = {
  /** Names the dialog, such as "Command search". */
  title: string
  description?: React.ReactNode
  items: readonly Item[]
  /** Runs with the chosen item once the dialog has closed and focus is back. */
  onSelect: (item: Item) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Opens the dialog from anywhere on the page while it is mounted, except while
   * typing or behind another modal; false for none. */
  shortcut?: Shortcut | false
  /** The trigger button's content, or false to open it only by shortcut or open. */
  trigger?: React.ReactNode | false
  filter?: (item: Item, query: string) => boolean
  labels?: Partial<CommandDialogLabels>
  className?: string
}
type Group<Item> = { value: string; items: Item[] }
/** A search over commands and pages in a modal dialog: a field, a count of the
 * results that assistive technology reads as it changes, the results under their
 * headings with the arrow keys between them, and Enter to choose. It opens from a
 * trigger and a shortcut, ⌘K or Ctrl+K by default. */
export function CommandDialog<Item extends CommandItem>({
  title,
  description,
  items,
  onSelect,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  shortcut = ['mod', 'k'],
  trigger,
  filter = matchCommand,
  labels,
  className,
}: CommandDialogProps<Item>) {
  const text = {
    ...commandDialogLabels,
    ...useLabels<CommandDialogLabels>('commandDialog'),
    ...labels,
  }
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const [query, setQuery] = React.useState('')
  const chosen = React.useRef<Item | null>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const change = (next: boolean) => {
    if (next === open) return
    if (next) {
      setQuery('')
      chosen.current = null
    }
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }
  useShortcut(shortcut || [], () => change(true), {
    enabled: shortcut !== false && !open,
  })
  const grouped = React.useMemo(() => {
    if (!items.some((item) => item.group)) return undefined
    const groups: Group<Item>[] = []
    for (const item of items) {
      const value = item.group ?? ''
      const group = groups.find((each) => each.value === value)
      if (group) group.items.push(item)
      else groups.push({ value, items: [item] })
    }
    return groups
  }, [items])
  const count = items.filter((item) => filter(item, query)).length
  const option = (item: Item) => (
    <Combobox.Item key={item.id} value={item} disabled={item.disabled}>
      <Combobox.ItemContent>
        <Combobox.ItemTitle>{item.label}</Combobox.ItemTitle>
        {item.description && (
          <Combobox.ItemDescription>
            {item.description}
          </Combobox.ItemDescription>
        )}
      </Combobox.ItemContent>
      {item.badge && <Badge>{item.badge}</Badge>}
      {item.shortcut && <Kbd keys={item.shortcut} />}
    </Combobox.Item>
  )
  return (
    <Combobox.Root<Item>
      inline
      open={open}
      onOpenChange={change}
      items={(grouped ?? items) as readonly Item[]}
      filter={filter}
      value={null}
      inputValue={query}
      onInputValueChange={setQuery}
      itemToStringLabel={(item) => item.label}
      isItemEqualToValue={(a, b) => a.id === b.id}
      autoHighlight
      onValueChange={(item) => {
        if (!item || item.disabled || chosen.current) return
        chosen.current = item
        change(false)
      }}
    >
      <Dialog.Root
        open={open}
        onOpenChange={change}
        onOpenChangeComplete={(isOpen) => {
          const item = chosen.current
          if (isOpen || !item) return
          chosen.current = null
          onSelect(item)
        }}
      >
        {trigger !== false && (
          <Dialog.Trigger
            render={
              <Button
                variant='outline'
                aria-keyshortcuts={
                  shortcut ? shortcutAria(shortcut) : undefined
                }
              />
            }
          >
            {trigger ?? text.trigger}
            {/* aria-keyshortcuts names the shortcut; the key caps are for sight. */}
            {shortcut && <Kbd keys={shortcut} aria-hidden='true' />}
          </Dialog.Trigger>
        )}
        <Dialog.Content
          className={cx('surf-command-dialog', className)}
          closeLabel={text.close}
          aria-modal='true'
          initialFocus={input}
        >
          <Dialog.Header>
            <Dialog.Title>{title}</Dialog.Title>
            {description && (
              <Dialog.Description>{description}</Dialog.Description>
            )}
          </Dialog.Header>
          <Dialog.Body className='surf-command-dialog-body'>
            <Field.Root>
              <Field.Label>{text.search}</Field.Label>
              <Combobox.Input
                ref={input}
                placeholder={text.placeholder || undefined}
                autoComplete='off'
              />
            </Field.Root>
            <Text
              as='div'
              role='status'
              aria-label={text.resultCount}
              variant='caption'
              color='muted'
            >
              {text.results(count)}
            </Text>
            <ScrollArea
              orientation='vertical'
              label={text.resultList}
              tabIndex={-1}
              scrollChain='contain'
              rootClassName='surf-command-dialog-results'
            >
              <Combobox.Empty>{text.empty}</Combobox.Empty>
              <Combobox.List aria-label={text.resultList}>
                {grouped
                  ? (group: Group<Item>) => (
                      <Combobox.Group key={group.value} items={group.items}>
                        {group.value && (
                          <Combobox.GroupLabel>
                            {group.value}
                          </Combobox.GroupLabel>
                        )}
                        <Combobox.Collection>
                          {(item: Item) => option(item)}
                        </Combobox.Collection>
                      </Combobox.Group>
                    )
                  : (item: Item) => option(item)}
              </Combobox.List>
            </ScrollArea>
            <Text variant='caption' color='muted'>
              <Kbd keys='up' /> <Kbd keys='down' /> {text.choose} ·{' '}
              <Kbd keys='enter' /> {text.open} · <Kbd keys='escape' />{' '}
              {text.dismiss}
            </Text>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
    </Combobox.Root>
  )
}
