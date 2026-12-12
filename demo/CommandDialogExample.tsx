import { useState } from 'react'
import {
  CommandDialog,
  Inline,
  Stack,
  Text,
  useShortcut,
  type CommandItem,
} from '@surflane/ui'
import { useLocale } from './i18n'
import { text } from './i18n/pages/CommandDialogExample'

export function CommandDialogExample() {
  const t = text[useLocale().locale]
  const items: CommandItem[] = [
    ...t.runs.map((run, index) => ({
      id: `run-${index}`,
      label: run.label,
      description: run.description,
      group: t.recentRuns,
    })),
    ...t.actions.map((action, index) => ({
      id: `action-${index}`,
      label: action.label,
      description: action.description,
      group: t.actionsGroup,
      shortcut: action.shortcut,
      disabled: action.disabled,
    })),
  ]
  const [chosen, setChosen] = useState(t.nothingChosen)
  // An item's shortcut is written beside it; the screen binds it, as here.
  const newRun = t.actions[0]
  useShortcut(newRun.shortcut!, () => setChosen(t.chose(newRun.label)))
  return (
    <Stack gap={4}>
      <Inline>
        <CommandDialog
          title={t.title}
          items={items}
          shortcut={['mod', 'k']}
          trigger={t.trigger}
          labels={{ search: t.search, placeholder: t.placeholder }}
          onSelect={(item) => setChosen(t.chose(item.label))}
        />
      </Inline>
      <Text color='secondary' role='status'>
        {chosen}
      </Text>
    </Stack>
  )
}
