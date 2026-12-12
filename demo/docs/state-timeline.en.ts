import type { ComponentDoc } from '../componentDocs'
export const doc: ComponentDoc = {
  usage:
    "Show how each of several things changed state over time, such as hosts up, degraded and down, or a service's deploys and incidents. Each row is a band on one time axis, its spans colored by their state's status, and the legend names every state, so no span is read by color alone. A time no span covers is a gap in the band: no data, not a state. Give the span with from and to when the rows start or end inside it, and timeZone when the times belong to a zone, as a chart takes it. Inspecting a span reads its row, state, times and length, and the data table lists every span.",
  avoid: [
    "Don't use StateTimeline for a measured value over time. Use LineChart or AreaChart, and a reference line for its limit.",
    "Don't use StateTimeline for a run's steps one after another. Use Timeline, which lists events with their text.",
    "Don't reuse status tones for categories that are not states. Status colors mean success, caution and danger everywhere.",
  ],
  keyboard:
    'The timeline is one Tab stop, an application with its keyboard help. Up and Down move between rows, Left and Right step through the spans of a row, Home and End go to its first and last, and Escape stops inspecting. The readout announces the span. The data table under View data table lists the same spans in text.',
  anatomy:
    'figure(aria-labelledby) → figcaption: title, description; ul(aria-label states): swatch + state; div(role=application, tabindex 0) → rows (aria-hidden): label, track → segments, cursor; axis; x label; p readout(role=status); details → summary + Table; p help, shown while keyboard focus is in the timeline',
  tokens: [
    '--surf-status-success-mark',
    '--surf-status-caution-mark',
    '--surf-status-danger-mark',
    '--surf-status-info-mark',
    '--surf-status-neutral-mark',
    '--surf-recessed',
    '--surf-ink',
    '--surf-ink-muted',
  ],
  code: `import { StateTimeline } from '@surflane/ui'

<StateTimeline
  title='Host status'
  rows={[
    {
      id: 'dgx-001',
      label: 'dgx-001',
      segments: [
        { from: '2026-10-17T00:00Z', to: '2026-10-17T09:40Z', state: 'up' },
        { from: '2026-10-17T09:40Z', to: '2026-10-17T10:25Z', state: 'degraded' },
      ].map((s) => ({ ...s, from: Date.parse(s.from), to: Date.parse(s.to) })),
    },
  ]}
  states={{
    up: { label: 'Up', tone: 'success' },
    degraded: { label: 'Degraded', tone: 'caution' },
    down: { label: 'Down', tone: 'danger' },
  }}
  timeZone='UTC'
/>`,
  props: [
    [
      'title / description',
      'names the timeline / a line under its title',
      'required / —',
    ],
    [
      'rows',
      'readonly {id, label, segments: {from, to, state}[]}[]: from and to are times in ms or Dates; a time no segment covers has no data',
      'required',
    ],
    [
      'states',
      "{[key]: {label, tone}}: what each state is called and the status it shows (success, caution, danger, info, neutral or progress), in the legend's order",
      'required',
    ],
    [
      'from / to',
      'the span the axis shows',
      'the earliest and latest segment ends',
    ],
    [
      'timeZone / locale',
      "the IANA zone the times are read in, as a chart's time axis reads it, and named on the axis / Intl date locale",
      "the runtime's",
    ],
    [
      'labels',
      'text the timeline shows or announces: states, time, keyboardHelp, inspectHint, values(title), viewTable, table(title), row, state, from, to, duration',
      'English',
    ],
  ],
}
