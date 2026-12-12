import { useState } from 'react'
import {
  ChoiceLabel,
  formatNumber,
  Heatmap,
  StateTimeline,
  Stack,
  Switch,
} from '@surflane/ui'
import { useLocale } from './i18n'
import { text } from './i18n/pages/MonitoringExamples'

const at = (hour: number, minute = 0) => Date.UTC(2026, 9, 17, hour, minute)
// Each host's day as [state, from hour, from minute] steps; the last runs to midnight.
const days: [string, [string, number, number][]][] = [
  [
    'dgx-001',
    [
      ['up', 0, 0],
      ['degraded', 9, 40],
      ['up', 10, 25],
    ],
  ],
  [
    'dgx-002',
    [
      ['up', 0, 0],
      ['maintenance', 2, 0],
      ['down', 2, 30],
      ['up', 4, 10],
      ['degraded', 18, 5],
      ['up', 18, 50],
    ],
  ],
  ['dgx-003', [['up', 0, 0]]],
  [
    'gateway',
    [
      ['up', 0, 0],
      ['degraded', 13, 15],
      ['up', 13, 35],
    ],
  ],
]
const rows = days.map(([host, steps]) => ({
  id: host,
  label: host,
  segments: steps.map(([state, hour, minute], index) => ({
    state,
    from: at(hour, minute),
    to: steps[index + 1]
      ? at(steps[index + 1][1], steps[index + 1][2])
      : at(24),
  })),
}))
// Requests through a week: a working-day rise, a lunch dip and quieter weekends.
const load = (day: number, hour: number) => {
  const daytime = Math.max(0, Math.sin(((hour - 6) / 16) * Math.PI))
  const weekend = day >= 5 ? 0.45 : 1
  const lunch = hour === 12 ? 0.8 : 1
  return Math.round((4 + 38 * daytime * weekend * lunch) * 10) * 100
}
const hours = Array.from({ length: 24 }, (_, hour) => ({
  id: `h${hour}`,
  label: `${String(hour).padStart(2, '0')}:00`,
}))
export function MonitoringExample({ id }: { id: string }) {
  const { locale } = useLocale()
  const t = text[locale]
  const intl = locale === 'ko' ? 'ko-KR' : 'en-US'
  const [values, setValues] = useState(false)
  if (id === 'heatmap')
    return (
      <Stack gap={4}>
        <ChoiceLabel
          control={
            <Switch.Root checked={values} onCheckedChange={setValues}>
              <Switch.Thumb />
            </Switch.Root>
          }
        >
          {t.showValues}
        </ChoiceLabel>
        <Heatmap
          title={t.requests}
          description={t.requestsDescription}
          columns={hours}
          rows={t.weekdays.map((day, index) => ({
            id: `d${index}`,
            label: day,
            // Sunday's last hours had not reported yet.
            values: hours.map((_, hour) =>
              index === 6 && hour > 21 ? null : load(index, hour),
            ),
          }))}
          formatValue={(value) =>
            formatNumber(value, { locale: intl, compact: true })
          }
          showValues={values}
          labelEvery={3}
          locale={intl}
        />
      </Stack>
    )
  return (
    <StateTimeline
      title={t.hosts}
      description={t.hostsDescription}
      rows={rows}
      states={{
        up: { label: t.states.up, tone: 'success' },
        degraded: { label: t.states.degraded, tone: 'caution' },
        down: { label: t.states.down, tone: 'danger' },
        maintenance: { label: t.states.maintenance, tone: 'info' },
      }}
      from={at(0)}
      to={at(24)}
      timeZone='UTC'
      locale={intl}
    />
  )
}
