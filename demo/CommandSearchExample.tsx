import { useState } from 'react'
import {
  CommandDialog,
  Inline,
  Stack,
  Text,
  type CommandItem,
} from '@surflane/ui'
import { catalog, itemHref, type CatalogItem } from './catalog'
import { navigate } from './router'
import { useLocale } from './i18n'
import { text } from './i18n/pages/CommandSearchExample'

type Command = CommandItem & { href?: string; action?: 'theme' }
export function CommandSearchExample({
  toggleTheme,
}: {
  toggleTheme: () => void
}) {
  const t = text[useLocale().locale]
  const commands: Command[] = [
    {
      id: 'rotate-theme',
      label: t.switchThemeLabel,
      description: t.switchThemeDescription,
      badge: t.actionCategory,
      action: 'theme',
    },
    ...catalog.map((item: CatalogItem) => {
      const category = `${item.kind} / ${item.group}`
      const disabled = item.stage !== 'available'
      return {
        id: `${item.kind}/${item.id}`,
        label: item.name,
        description: item.summary,
        badge: disabled ? t.planned : category,
        keywords: [category],
        disabled,
        href: itemHref(item),
      }
    }),
  ]
  const [notice, setNotice] = useState(t.noCommandExecuted)
  return (
    <Stack gap={5} className='command-search-example'>
      <Text color='secondary'>{t.intro}</Text>
      <Inline>
        <CommandDialog
          title={t.commandSearchTitle}
          description={t.commandSearchDescription}
          items={commands}
          trigger={t.searchDocumentation}
          labels={{
            search: t.searchPagesAndActions,
            placeholder: t.searchPlaceholder,
            results: t.results,
            resultCount: t.searchResultsCount,
            resultList: t.commandResults,
            empty: t.noResults,
            close: t.closeCommandSearch,
            choose: t.keyChoose,
            open: t.keyOpen,
            dismiss: t.keyClose,
          }}
          onSelect={(command) => {
            if (command.action === 'theme') {
              toggleTheme()
              setNotice(t.appearanceUpdated)
            } else if (command.href) navigate(command.href)
          }}
        />
      </Inline>
      <Text color='secondary' role='status' aria-label={t.commandResult}>
        {notice}
      </Text>
    </Stack>
  )
}
