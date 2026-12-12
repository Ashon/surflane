import { useState } from 'react'
import {
  DescriptionList,
  Heading,
  List,
  SplitPane,
  Stack,
  StatusBadge,
  Text,
  Toggle,
  type StatusTone,
} from '@surflane/ui'
import { useLocale } from './i18n'
import { text } from './i18n/pages/SplitPaneExample'

type Host = {
  id: string
  state: 'up' | 'degraded' | 'down'
  gpus: number
  memory: number
  zone: string
}
const hosts: Host[] = [
  { id: 'dgx-001', state: 'up', gpus: 8, memory: 2048, zone: 'rack-a' },
  { id: 'dgx-002', state: 'degraded', gpus: 7, memory: 2048, zone: 'rack-a' },
  { id: 'dgx-003', state: 'up', gpus: 8, memory: 2048, zone: 'rack-b' },
  { id: 'gateway', state: 'down', gpus: 0, memory: 256, zone: 'edge' },
]
const tones: Record<Host['state'], StatusTone> = {
  up: 'success',
  degraded: 'caution',
  down: 'danger',
}
export function SplitPaneExample() {
  const { locale } = useLocale()
  const t = text[locale]
  const [selected, setSelected] = useState('dgx-002')
  const host = hosts.find((item) => item.id === selected)!
  return (
    <SplitPane
      label={t.hosts}
      defaultSize={320}
      min={240}
      max={480}
      collapsible
      style={{ blockSize: 360 }}
    >
      <List.Root aria-label={t.hosts}>
        {hosts.map((item) => (
          <List.Item key={item.id} selected={item.id === selected}>
            <List.Content>
              <List.Title>{item.id}</List.Title>
              <List.Description>
                <StatusBadge tone={tones[item.state]}>
                  {t.states[item.state]}
                </StatusBadge>
              </List.Description>
            </List.Content>
            <List.Actions>
              <Toggle
                size='small'
                aria-label={t.open(item.id)}
                pressed={item.id === selected}
                onPressedChange={(pressed) => pressed && setSelected(item.id)}
              >
                {t.openShort}
              </Toggle>
            </List.Actions>
          </List.Item>
        ))}
      </List.Root>
      <Stack gap={4} style={{ padding: 'var(--surf-space-6)' }}>
        <Heading level={3}>{host.id}</Heading>
        <DescriptionList.Root>
          <DescriptionList.Item>
            <DescriptionList.Term>{t.state}</DescriptionList.Term>
            <DescriptionList.Value>
              <StatusBadge tone={tones[host.state]}>
                {t.states[host.state]}
              </StatusBadge>
            </DescriptionList.Value>
          </DescriptionList.Item>
          <DescriptionList.Item>
            <DescriptionList.Term>{t.gpus}</DescriptionList.Term>
            <DescriptionList.Value>{host.gpus}</DescriptionList.Value>
          </DescriptionList.Item>
          <DescriptionList.Item>
            <DescriptionList.Term>{t.memory}</DescriptionList.Term>
            <DescriptionList.Value>{host.memory} GiB</DescriptionList.Value>
          </DescriptionList.Item>
          <DescriptionList.Item>
            <DescriptionList.Term>{t.zone}</DescriptionList.Term>
            <DescriptionList.Value>{host.zone}</DescriptionList.Value>
          </DescriptionList.Item>
        </DescriptionList.Root>
        <Text variant='caption' color='muted'>
          {t.hint}
        </Text>
      </Stack>
    </SplitPane>
  )
}
