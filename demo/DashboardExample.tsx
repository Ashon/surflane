import { useState } from 'react'
import {
  Button,
  Inline,
  Stack,
  BarList,
  formatBytes,
  SizeProvider,
  Stat,
  ToggleGroup,
  Toggle,
  SegmentedControl,
} from '@surflane/ui'
import { Dashboard } from '@surflane/ui/dashboard'
import { LineChart, type ChartDatum } from '@surflane/ui/chart'
import {
  TimeRangePicker,
  timeRangeOptions,
} from '@surflane/ui/time-range-picker'
import { useLocale } from './i18n'
import { text } from './i18n/pages/DashboardExample'
import { text as timeText } from './i18n/pages/TimeRangeExample'

// Instants in UTC, which the charts and the panels read and name as UTC.
const at = (hour: number, minute = 0) => Date.UTC(2026, 9, 17, hour, minute)
const clock = (index: number) =>
  `${String(Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`
const row = (index: number, values: Record<string, number>): ChartDatum => ({
  id: `t-${index}`,
  label: `October 17, 2026, ${clock(index)} UTC`,
  time: at(Math.floor(index / 2), (index % 2) * 30),
  values,
})
const gpu = Array.from({ length: 48 }, (_, index) =>
  row(index, {
    'dgx-001': Math.round(62 + 9 * Math.sin(index / 5)),
    'dgx-002': Math.round(70 + 12 * Math.sin(index / 4 + 1)),
  }),
)
// Request latency rises with the hotter node, as a throttled GPU slows down.
const latency = Array.from({ length: 48 }, (_, index) =>
  row(index, {
    p95: Math.round(160 + 36 * Math.sin(index / 4 + 1) + 8 * Math.sin(index)),
  }),
)
const nodes = [
  { key: 'dgx-001', label: 'dgx-001' },
  { key: 'dgx-002', label: 'dgx-002' },
]
// When the panels last had values: a failed refresh says so.
const updatedAt = at(23, 30)
const projects = [
  ['Harbor', 18.4],
  ['Beacon', 9.7],
  ['Tideline', 6.2],
  ['Anchor', 3.1],
] as const
type Demo = 'ready' | 'loading' | 'refreshing' | 'stale' | 'error'
export function DashboardExample() {
  const { locale } = useLocale()
  const t = text[locale]
  const intl = locale === 'ko' ? 'ko-KR' : 'en-US'
  const [demo, setDemo] = useState<Demo>('ready')
  const [range, setRange] = useState(24 * 3_600_000)
  const [order, setOrder] = useState<'most' | 'name'>('most')
  // A span dragged across a chart zooms every chart.
  const [zoom, setZoom] = useState<[number, number]>()
  const within = (rows: ChartDatum[]) =>
    zoom
      ? rows.filter(
          (r) => Number(r.time) >= zoom[0] && Number(r.time) <= zoom[1],
        )
      : rows
  const hour = (ms: number) => new Date(ms).toISOString().slice(11, 16)
  const chart = {
    series: nodes,
    xLabel: t.time,
    xScale: 'time',
    timeZone: 'UTC',
    sync: 'nodes',
    onRangeSelect: (from: number, to: number) => setZoom([from, to]),
    height: 'fill',
    locale: intl,
  } as const
  const time = timeText[locale]
  const ranges = timeRangeOptions.map((option, index) => ({
    ...option,
    label: time.ranges[index],
  }))
  const state =
    demo === 'loading' || demo === 'error' || demo === 'stale' ? demo : 'ready'
  const panel = {
    state,
    refreshing: demo === 'refreshing',
    onRetry: () => setDemo('ready'),
    updatedAt,
  } as const
  return (
    <Stack gap={5}>
      <ToggleGroup
        aria-label={t.stateLabel}
        value={[demo]}
        onValueChange={(value) => value[0] && setDemo(value[0] as Demo)}
      >
        {(Object.keys(t.states) as Demo[]).map((key) => (
          <Toggle key={key} value={key}>
            {t.states[key]}
          </Toggle>
        ))}
      </ToggleGroup>
      {/* A dense dashboard: small controls, compact density for the panels, their
          titles, charts and tables, and controls that keep their size on touch. */}
      <SizeProvider size='small' density='compact'>
        <Inline gap={3}>
          <TimeRangePicker
            label={t.dashboardTime}
            range={range}
            onRangeChange={(next) => {
              setRange(next)
              setZoom(undefined)
            }}
            ranges={ranges}
            onRefresh={() => {
              // The panels keep their values while new ones are on the way.
              setDemo('refreshing')
              setTimeout(() => setDemo('ready'), 1500)
            }}
          />
          {zoom && (
            <>
              <span role='status'>
                {t.zoomed(hour(zoom[0]), hour(zoom[1]))}
              </span>
              <Button variant='outline' onClick={() => setZoom(undefined)}>
                {t.showDay}
              </Button>
            </>
          )}
        </Inline>
        <Dashboard.Root
          label={t.overview}
          columns={3}
          timeZone='UTC'
          locale={intl}
        >
          <Dashboard.Panel
            title={t.gpu}
            description={t.gpuDescription}
            span={2}
            {...panel}
            message={demo === 'error' ? t.offline : undefined}
          >
            <LineChart
              {...chart}
              title={t.gpu}
              description={t.gpuDescription}
              data={within(gpu)}
              unit='°C'
              yLabel={t.gpu}
              references={[{ y: 85, label: t.limit, tone: 'danger' }]}
            />
          </Dashboard.Panel>
          {/* A secondary panel folds to its title and a summary, and remembers it. */}
          <Dashboard.Panel
            title={t.disk}
            collapsible
            persist='surflane-preview-disk'
            summary={t.diskSummary}
            {...panel}
          >
            {/* The panel title already names the measure. */}
            <Stat.Group label={t.diskByNode} labelHidden>
              <Stat.Root>
                <Stat.Label>dgx-001 /srv</Stat.Label>
                <Stat.Value>
                  {formatBytes(24 * 2 ** 30, { locale: intl })}
                </Stat.Value>
                <Stat.Status tone='danger'>{t.belowLimit}</Stat.Status>
              </Stat.Root>
              <Stat.Root>
                <Stat.Label>dgx-002 /srv</Stat.Label>
                <Stat.Value>
                  {formatBytes(212 * 2 ** 30, { locale: intl })}
                </Stat.Value>
              </Stat.Root>
            </Stat.Group>
          </Dashboard.Panel>
          {/* A control that acts on the panel's content sits right after its title. */}
          <Dashboard.Panel
            title={t.tokens}
            description={t.tokensDescription}
            toolbar={
              <SegmentedControl.Root
                aria-label={t.order}
                value={order}
                onValueChange={setOrder}
              >
                {t.orders.map(([value, label]) => (
                  <SegmentedControl.Item key={value} value={value}>
                    {label}
                  </SegmentedControl.Item>
                ))}
              </SegmentedControl.Root>
            }
            {...panel}
          >
            <BarList
              label={t.tokens}
              sorted={order === 'most'}
              items={(order === 'name'
                ? [...projects].sort(([a], [b]) => a.localeCompare(b))
                : projects
              ).map(([label, value]) => ({
                id: label,
                label,
                value,
                text: `${value}M`,
              }))}
            />
          </Dashboard.Panel>
          <Dashboard.Panel
            title={t.jobs}
            state={demo === 'loading' || demo === 'error' ? demo : 'empty'}
            onRetry={() => setDemo('ready')}
            message={demo === 'error' ? t.offline : t.noFailures}
          />
          {/* Every time chart on the dashboard reads the same time: pointing at one
              shows it on the others, and a span dragged across one zooms them all. */}
          <Dashboard.Panel
            title={t.latency}
            description={t.latencyDescription}
            {...panel}
            message={demo === 'error' ? t.offline : undefined}
          >
            <LineChart
              {...chart}
              title={t.latency}
              description={t.latencyDescription}
              data={within(latency)}
              series={[{ key: 'p95', label: 'p95' }]}
              unit='ms'
              yLabel={t.latency}
            />
          </Dashboard.Panel>
        </Dashboard.Root>
      </SizeProvider>
    </Stack>
  )
}
