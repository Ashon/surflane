import type { ComponentDoc } from '../componentDocs'
export const doc: ComponentDoc = {
  usage:
    "Show one measure over two dimensions, such as requests by weekday and hour, load by host and time, or a latency histogram over time. Each cell is a step on one hue, from the light end for the scale's lowest value to the strong end for its highest, and the legend writes both ends. A missing value is an empty cell, named in the legend, never a zero. Turn on showValues when the grid is small enough to read in figures; otherwise the readout and each cell's own text give the value. Set min and max when several heatmaps are compared, so they share a scale.",
  avoid: [
    "Don't use Heatmap to compare a few values exactly. Use BarList or a Table: color steps are read roughly.",
    "Don't use Heatmap for states such as up and down. Use StateTimeline, which names them.",
    "Don't color a signed measure, such as change against last week, on one hue. A heatmap's scale runs one way.",
  ],
  keyboard:
    'Heatmap is a table with role grid and one Tab stop. The arrow keys move between cells, Home and End go to the ends of a row, and Ctrl with Home or End to the first and last cell. Each cell reads its row, column and value. Column names past every labelEvery-th stay for assistive technology.',
  anatomy:
    'figure(aria-labelledby) → figcaption; div(role=group, scale): low, ramp (aria-hidden), high, no-data swatch; table(role=grid) → thead: corner, th(scope=col) per column; tbody → tr: th(scope=row), td per value (tabindex roving) → value text; p help, shown while keyboard focus is in the grid; p readout (aria-hidden)',
  tokens: [
    '--surf-chart-scale-low',
    '--surf-chart-scale-high',
    '--surf-recessed',
    '--surf-ink-muted',
  ],
  code: `import { Heatmap, formatNumber } from '@surflane/ui'

<Heatmap
  title='Requests by hour'
  columns={hours.map((hour) => ({ id: hour, label: hour }))}
  rows={weekdays.map((day) => ({ id: day, label: day, values: counts[day] }))}
  formatValue={(value) => formatNumber(value, { compact: true })}
  labelEvery={3}
/>`,
  props: [
    [
      'title / description',
      'names the heatmap / a line under its title',
      'required / —',
    ],
    [
      'columns',
      'readonly {id, label}[]: the buckets across, such as hours',
      'required',
    ],
    [
      'rows',
      'readonly {id, label, values}[]: one value per column, null where there is none',
      'required',
    ],
    [
      'min / max',
      "the values the scale's light and strong ends stand for; share them across heatmaps you compare",
      '0, or the smallest value below 0 / the largest value',
    ],
    [
      'unit / formatValue / locale',
      'the unit after each value, spaced as the locale writes it / writes a value / Intl number locale',
      "— / up to 2 fractional digits / the runtime's",
    ],
    ['showValues', 'writes each value in its cell', 'false'],
    [
      'labelEvery',
      'names every nth column on the axis',
      'at most 12 names across',
    ],
    [
      '--surf-chart-scale-low / --surf-chart-scale-high',
      "tokens: the scale's light and strong ends; set them on the heatmap or any element above it",
      'the accent faint on the canvas / the accent, deep on a light theme',
    ],
    ['labels', 'scale, noData, inspectHint, keyboardHelp', 'English'],
  ],
}
