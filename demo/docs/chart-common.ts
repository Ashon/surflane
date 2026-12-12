import type { ComponentDoc } from '../componentDocs'

type Row = ComponentDoc['props'][number]
type Marks = 'line' | 'area' | 'bar'
// LineChart, AreaChart and BarChart are one engine: they share the keyboard, the
// readout, the data table and most props. Each page adds what its marks read.
export const chartAnatomy =
  'figure → figcaption(title + summary) + legend toggle buttons + named axes + responsive Recharts ComposedChart + persistent inline value readout + details → Table.Container → full data table + keyboard help, shown while keyboard focus is in the chart'
export const chartTokens = [
  '--surf-chart-line-width',
  '--surf-chart-line-quiet-ratio',
  '--surf-chart-series-1',
  '--surf-chart-series-2',
  '--surf-chart-series-3',
  '--surf-chart-category-1',
  '--surf-ink-muted',
  '--surf-line',
  '--surf-canvas',
  '--surf-surface',
  '--surf-interaction-hover-bg',
  '--surf-interaction-focus',
  '--surf-space-3',
  '--surf-radius-md',
]
export const chartKeyboard = (marks: Marks): string[] => [
  'Tab reaches the legend buttons, the chart, and the data table toggle.',
  'With the chart focused, Left and Right move between data points.',
  "Enter or Space on a legend button shows or hides its series, and aria-pressed reports whether it's shown. Hidden series stay in the data table.",
  'View data table is a native details element that Enter or Space expands. Long tables scroll on both axes. Each series header names the unit once, and the cells hold full values aligned at the end.',
  'Escape clears the details, and an arrow key shows them again.',
  "Pointer, touch and the arrow keys show the point's values in a box beside it, which turns to whichever side has more room and stays inside the plot. The same values fill the details region below the plot, a polite live region that never covers the marks; the box itself stays out of the accessibility tree.",
  ...(marks === 'bar'
    ? [
        'Fill patterns tell the bars apart beyond color, and the legend draws the same ones. They remain in high contrast mode.',
      ]
    : [
        `Circle, square, and triangle markers and line patterns${marks === 'area' ? ', with the fill patterns under them,' : ''} tell series apart beyond color. They remain in high contrast mode.`,
        'With dashes off the markers carry that difference alone, so a chart drawn solid keeps its markers even past 40 points, where a chart drawn with dashes drops them.',
        'Above 40 points, the plot omits markers to reduce overlap. Legend markers, line patterns, details, and the table remain.',
      ]),
  'Animation is off by default.',
  "While the chart's room keeps changing, as while a sidebar slides or a window edge is dragged, the plot holds the width it was drawn at, clipped to the chart, and redraws once the room settles. A single change of room draws at once.",
  'Test real assistive technology usability separately after product integration.',
]
const planRow: Record<Marks, string> = {
  line: 'the key of the series this one plans, such as a target beside its actual: its color and marker, dashed, at the quiet line weight and under it, while the series it plans stays solid',
  area: 'the key of the series this one plans, such as a target beside its actual: a level to reach, not an amount, so its dashed line alone, in its color and marker, at the quiet line weight, under it and out of a stack',
  bar: "the key of the series this one plans, such as a target beside its actual: a level to reach, not an amount, so an unfilled dashed bar in its color beside it, at the quiet line weight, in the legend's order and out of a stack",
}
const comparisonRow: Record<Marks, string> = {
  line: 'a series the others are read against, such as a benchmark: muted ink at the quiet line weight, drawn under the others',
  area: 'a series the others are read against, such as a benchmark: muted ink at the quiet line weight, drawn under the others and out of a stack',
  bar: "a series the others are read against, such as last year's: muted ink, in the legend's order and out of a stack",
}
/** The rows every chart page lists, in the table's order; extra rows for the page's
 * own marks go in after the series. */
export const chartProps = (marks: Marks, own: Row[]): Row[] => [
  [
    'title / description / xLabel / yLabel / unit',
    'required string labels, a factual summary, and a shared unit',
    'required',
  ],
  [
    'data',
    'readonly {id, label, values: Record<seriesKey, number | null | undefined>}[]; unique non-empty id',
    'required',
  ],
  [
    'series',
    "readonly {key, label, color?}[]; unique non-empty key; color replaces the palette's for one series",
    'required',
  ],
  ['series[].comparison', comparisonRow[marks], 'false'],
  ['series[].planOf', planRow[marks], '—'],
  ...own,
  [
    'height',
    "finite pixel height, minimum 200 (120 when compact); 'fill' takes the container's height, as in a stretched dashboard panel, and gives the plot what the caption and legend leave, never less than the default",
    '280 / 180 compact',
  ],
  [
    'xScale / data[].time',
    marks === 'bar'
      ? 'category spaces rows evenly by label; time places them by time (ms or Date), each bar centered on its own, and ticks on round times'
      : 'category spaces rows evenly by label; time places them by time (ms or Date), ticks on round times and breaks the line across a gap of more than twice the usual interval',
    'category',
  ],
  [
    'references',
    'readonly ({y, label, tone?} | {from, to, label, tone?} | {x, label, tone?} | {xFrom, xTo, label, tone?})[]: threshold lines and bands the value axis reaches, and event lines and periods at a datum id or a time, in neutral, caution or danger. The legend names each with its value or place; inspecting a row names the events and periods at it',
    '[]',
  ],
  [
    'density',
    'default | compact: at default the keyboard help shows while keyboard focus is inside the chart, and the readout keeps its room but shows only while a row is inspected; compact keeps the plot, legend and floating values, and caption, help and readout stay for assistive technology',
    'default',
  ],
  [
    'minimal',
    "the marks alone, for a trend on a card: no axes, grid, legend or axis names on screen; the readout, keyboard, references and data table stay, the axis names stay for assistive technology, and the table's disclosure shows only when keyboard focus reaches it",
    'false',
  ],
  [
    'extremes',
    "labels the highest and lowest value of the first shown series with its value and its row's label, such as a period's high and low",
    'false',
  ],
  [
    'legendPosition / legendLimit',
    'top | bottom / how many entries the legend shows, series first, then references and the difference\'s sides, before folding the rest behind a "+N" popover; auto shows as many as fit one line',
    'top / every series',
  ],
  [
    'palette',
    marks === 'bar'
      ? "categorical | neutral | extended: categorical gives each series a hue, in an order whose neighbors stay apart with protanopia and deuteranopia too, and a chart's only series the data accent, --surf-chart-accent; neutral draws in ink told apart by fill patterns, for a print-first house style; extended adds a second dozen hues, the same twelve a step along the ramp. Past eight series, fold the rest into Other or split the chart"
      : "categorical | neutral | extended: categorical gives each series a hue, in an order whose neighbors stay apart with protanopia and deuteranopia too, with markers beside it, and a chart's only series the data accent, --surf-chart-accent; neutral draws in ink told apart by dashes and markers, for a print-first house style; extended adds a second dozen hues, the same twelve a step along the ramp. Past eight series, fold the rest into Other or split the chart",
    'categorical',
  ],
  ...(marks === 'bar'
    ? ([
        [
          '--surf-chart-line-width / --surf-chart-line-quiet-ratio',
          "tokens: a plan's dashed outline draws at their product, the weight of a plan's line on the other charts",
          '2 / 0.75',
        ],
      ] satisfies Row[])
    : ([
        [
          '--surf-chart-line-width',
          "token: a series line's weight, which the legend's swatches follow; set it on :root for every chart, or on one chart",
          '2',
        ],
        [
          '--surf-chart-line-quiet-ratio',
          'token: the share of that weight a comparison or a plan draws at; 1 gives every line on the plot the same weight',
          '0.75',
        ],
      ] satisfies Row[])),
  [
    'locale / formatValue',
    "Intl number and date locale, as the number helpers take; pass it when the server renders the chart, so its text matches the browser's / optional finite-value formatter (unit appended: %, ° and Korean units attach, others follow a space)",
    "the runtime's / maximum 2 fractional digits",
  ],
  [
    'timeZone',
    "the IANA zone a time axis is read in, such as 'UTC': ticks fall on round times there and the axis name says the zone, as in Time (UTC); pass it when the server renders the chart",
    "the runtime's, unnamed",
  ],
  [
    'sync / onRangeSelect',
    'a name that charts inspecting together share: pointing at a time in one shows the nearest row of each, matched by time on a time axis and by row id otherwise / called with the start and end of a span dragged across a time axis, earliest first, such as to zoom a dashboard; a TimeRangePicker beside the charts reaches the same range by keyboard',
    '—',
  ],
  [
    'hiddenSeries / defaultHiddenSeries / onHiddenSeriesChange',
    'controlled or uncontrolled hidden keys; callback requests the next keys. Alt or Option and a click on a legend entry shows its series alone, and again shows every series',
    'uncontrolled / []',
  ],
  [
    'emphasis',
    'readonly series keys to read against the rest, such as the outlier among a fleet: they keep their colors and draw on top, and every other series turns the quiet context gray, --surf-chart-context, under them. Pointing at or focusing a legend entry does the same for its series while it lasts',
    '—',
  ],
  [
    'readoutOrder',
    "series | value: the order inspecting a row lists the series in, the legend's or the highest value first",
    'series',
  ],
  [
    'yDomain',
    '[min, max]: the least the value axis spans, such as [0, 100] for every chart in a grid of small multiples, so they share one scale; a value or reference past it still widens it',
    '—',
  ],
  [
    'labels',
    'text the chart shows or announces: missing, empty, noSeries, showAll, keyboardHelp, values, viewTable, table, tableCaption, inspectHint, noRows, legend(title), series(label), moreSeries(count), moreEntries(count), total, high, low',
    'English',
  ],
  [
    'ChartSeriesMark',
    `{type, index, palette, accent, color, comparison, plan, dashes, texture}: a series' swatch as the legend draws it, for a key of your own; give it type='${marks}', the chart's palette, dashes and texture, accent for a chart's only series, and the flags of the series it keys`,
    'line / categorical / dashed with neutral',
  ],
  [
    'ref / className / figure props',
    'root HTMLElement ref and native figure attributes',
    'optional',
  ],
  [
    'Chart',
    "deprecated: LineChart, AreaChart and BarChart in one, picked by type='line' | 'bar' | 'area', taking every chart's props whether its marks read them or not",
    '—',
  ],
]
