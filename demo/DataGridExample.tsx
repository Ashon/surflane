import {
  StatusBadge,
  formatDateTime,
  formatNumber,
  type StatusTone,
} from '@surflane/ui'
import { DataGrid, type DataGridColumn } from '@surflane/ui/data-grid'
import { useLocale } from './i18n'
import { text } from './i18n/pages/DataGridExample'

type Run = {
  id: string
  name: string
  state: 'running' | 'succeeded' | 'failed' | 'queued'
  owner: string
  gpuHours: number
  started: number
  note: string
}
const owners = ['mina', 'jae', 'sora', 'hyun', 'dana']
const states: Run['state'][] = [
  'succeeded',
  'succeeded',
  'running',
  'failed',
  'queued',
]
const tones: Record<Run['state'], StatusTone> = {
  running: 'progress',
  succeeded: 'success',
  failed: 'danger',
  queued: 'neutral',
}
// Ten thousand runs, the same on every load.
const runs: Run[] = Array.from({ length: 10000 }, (_, index) => ({
  id: `run-${index}`,
  name: `llm-${(index % 7) + 1}b-${['pretrain', 'eval', 'finetune'][index % 3]}-${String(index).padStart(5, '0')}`,
  state: states[(index * 7) % states.length],
  owner: owners[index % owners.length],
  gpuHours: Math.round(((index * 37) % 900) + 12.5 * (index % 4)) / 10,
  started: Date.UTC(2026, 9, 17) - index * 913_000,
  note:
    index % 11 === 0
      ? 'checkpoint upload retried twice after a connection reset by peer'
      : 'nominal',
}))
export function DataGridExample() {
  const { locale } = useLocale()
  const t = text[locale]
  const intl = locale === 'ko' ? 'ko-KR' : 'en-US'
  const columns: DataGridColumn<Run>[] = [
    {
      id: 'name',
      header: t.run,
      cell: (run) => run.name,
      width: 240,
      minWidth: 160,
    },
    {
      id: 'state',
      header: t.state,
      cell: (run) => (
        <StatusBadge tone={tones[run.state]}>{t.states[run.state]}</StatusBadge>
      ),
      width: 140,
    },
    { id: 'owner', header: t.owner, cell: (run) => run.owner, width: 120 },
    {
      id: 'gpu',
      header: t.gpuHours,
      cell: (run) => formatNumber(run.gpuHours, { locale: intl, precision: 1 }),
      width: 120,
      numeric: true,
    },
    {
      id: 'started',
      header: t.started,
      cell: (run) => (
        <time dateTime={new Date(run.started).toISOString()}>
          {formatDateTime(run.started, {
            locale: intl,
            timeZone: 'UTC',
            zone: false,
          })}
        </time>
      ),
      width: 200,
    },
    { id: 'note', header: t.note, cell: (run) => run.note },
  ]
  return (
    <DataGrid
      label={t.label}
      columns={columns}
      rows={runs}
      getRowId={(run) => run.id}
      height={420}
      stickyColumn
    />
  )
}
