'use client'
import * as React from 'react'
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  useActiveTooltipCoordinate,
  useActiveTooltipLabel,
  useIsTooltipActive,
  usePlotArea,
  useXAxisScale,
  useYAxisScale,
  ZIndexLayer,
  DefaultZIndexes,
  type DotProps,
  type TooltipContentProps,
} from 'recharts'
import { createPortal } from 'react-dom'
import { Table } from './table.js'
import { Button } from './button.js'
import { Popover } from './popover.js'
import { cx } from './parts.js'
import { useComponentDensity } from './sizing.js'
import { useLabels } from './label-context.js'
import { withUnit } from './format.js'
import {
  axisStep,
  cueAt,
  isNumber,
  Marker,
  roundStep,
  seriesColor,
  useFontReady,
  useFrameWidth,
  useTexture,
} from './chart-shared.js'

export type ChartDatum = {
  id: string
  /** What the readout and the table call the row, such as its full date and time. */
  label: string
  /** When the row was measured, in ms since the epoch or as a Date. Required for
   * xScale="time", where it places the row on the axis. */
  time?: number | Date
  values: Readonly<Record<string, number | null | undefined>>
}
export type ChartSeries = {
  key: string
  label: string
  /** A color of your own, such as var(--surf-chart-category-3), in place of the
   * palette's. Marks and dashes still tell the series apart. */
  color?: string
  /** A series the others are read against, such as a benchmark index or a plan:
   * drawn thinner, in muted ink and under the others. Its dash and marks still tell
   * it apart. */
  comparison?: boolean
  /** The key of the series this one plans, such as a target beside its actual: drawn
   * in that series' color and marker, dashed, thinner and under it, while the
   * series it plans stays solid. */
  planOf?: string
}
/** The difference between a series and the one it is read against, named on each
 * side. */
export type ChartDifference = {
  /** The series read against the other, such as a portfolio. */
  series: string
  /** The series it is read against, such as its benchmark. */
  against: string
  /** Names the side where series is above, such as "Ahead of the benchmark". */
  above: string
  /** Names the side where series is below, such as "Behind the benchmark". */
  below: string
}
/** @deprecated The earlier name for ChartDifference. */
export type ChartGap = ChartDifference
export type ChartTone = 'neutral' | 'caution' | 'danger'
/** A place on the x axis: a datum's id on a category axis, or a time, in ms or as a
 * Date, on a time axis. */
export type ChartPosition = string | number | Date
/** A threshold line at y, or a band from one value to another, such as a target
 * range; an event line at x, or a period from xFrom to xTo, such as a deploy or a
 * maintenance window. The legend names each with its value or its place. */
export type ChartReference =
  | { y: number; label: string; tone?: ChartTone }
  | { from: number; to: number; label: string; tone?: ChartTone }
  | { x: ChartPosition; label: string; tone?: ChartTone }
  | {
      xFrom: ChartPosition
      xTo: ChartPosition
      label: string
      tone?: ChartTone
    }
/** What every chart takes: its words, its rows and series, the legend, the readout
 * and the data table. */
export type ChartBaseProps = Omit<
  React.ComponentPropsWithoutRef<'figure'>,
  'children' | 'title'
> & {
  title: string
  description: string
  data: readonly ChartDatum[]
  series: readonly ChartSeries[]
  unit: string
  xLabel: string
  yLabel: string
  /** Plot height in px: 280 by default, 180 when compact. fill makes the chart take
   * its container's height, as in a stretched dashboard row, and the plot the room
   * its caption and legend leave, never less than the default. */
  height?: number | 'fill'
  /** categorical, the default, gives each series a hue in an order that keeps
   * neighbors apart for color-vision deficiencies too, with markers beside it; a
   * chart's only series draws in --surf-chart-accent. Past eight series, fold the
   * rest into an Other series or split the chart. neutral draws in ink and tells
   * series apart by dashes or fill patterns and markers, for a print-first or
   * monochrome house style. extended adds a second dozen hues, the same twelve a
   * step deeper. */
  palette?: 'neutral' | 'categorical' | 'extended'
  /** category spaces the rows evenly and names them by label. time places them by
   * data[].time and puts ticks on round times. */
  xScale?: 'category' | 'time'
  /** Thresholds and target bands over the plot, which the value axis reaches, and
   * events and periods across it, which inspecting a row names. */
  references?: readonly ChartReference[]
  /** compact keeps the plot, legend and floating values for a dashboard card; the
   * caption, keyboard help and readout stay for assistive technology. Without it the
   * chart follows a SizeProvider density. Its data table takes the same density. */
  density?: 'default' | 'compact'
  /** Leaves the marks alone, for a trend on a card: no axes, grid, legend or axis
   * names on screen. The readout, keyboard, references and data table stay, and the
   * axis names stay for assistive technology. */
  minimal?: boolean
  /** Labels the highest and lowest value of the first shown series with its value
   * and where it falls, such as a period's high and low. */
  extremes?: boolean
  /** Above the plot, beside the value axis name, or below it. */
  legendPosition?: 'top' | 'bottom'
  /** Shows this many series in the legend; the rest fold behind a "+N" button. auto
   * keeps the legend on one line: as many as fit the chart's width, the rest folded. */
  legendLimit?: number | 'auto'
  locale?: string
  /** The IANA time zone a time axis is read in, such as 'UTC': its ticks fall on round
   * times there, and the axis name says which zone it is. Without it, the runtime's
   * zone, unnamed. Pass it when rendering on the server, so the client draws the same
   * ticks. */
  timeZone?: string
  /** Charts given the same name inspect together: pointing at a time in one shows the
   * nearest row of each, so a spike in one panel lines up with the others. On a time
   * axis they match by time; on a category axis, by row id. */
  sync?: string
  /** Called with the start and end of a span dragged across a time axis, earliest
   * first, such as to zoom a dashboard into it. A TimeRangePicker beside the charts is
   * the way to the same range by keyboard. */
  onRangeSelect?: (from: number, to: number) => void
  /** Formats a value for the readout, the table and the value axis ticks. The unit
   * follows it in the readout and the table, and names the axis. */
  formatValue?: (value: number) => string
  /** Text the chart shows or announces; pass translations here. */
  labels?: Partial<ChartLabels>
  hiddenSeries?: readonly string[]
  defaultHiddenSeries?: readonly string[]
  onHiddenSeriesChange?: (keys: string[]) => void
  /** Keys of the series to read against the rest, such as the outlier among a
   * fleet: they keep their colors and draw on top, and every other series turns a
   * quiet context gray under them. Pointing at or focusing a legend entry does the
   * same for its series while it lasts; Alt or Option and a click shows that
   * series alone. */
  emphasis?: readonly string[]
  /** The order inspecting a row lists the series in: the legend's, or the highest
   * value first, to find which one is out of line. */
  readoutOrder?: 'series' | 'value'
  /** The least the value axis spans, such as [0, 100] for every chart in a grid of
   * small multiples, so they share one scale. A value or reference past it still
   * widens it; the ends round to steps as they do without it. */
  yDomain?: readonly [number, number]
}
/** How a line runs from row to row, on a line chart and along an area's top. */
type ChartLineProps = {
  /** Cycles a dash per series, so lines differ without color. On by default only
   * with palette="neutral", where ink alone can't tell them apart: elsewhere a dash
   * means a plan, a comparison or a threshold, so series stay solid. A plan keeps
   * its dash either way, which is what makes it a plan. Set
   * --surf-chart-line-width for the lines' weight, and
   * --surf-chart-line-quiet-ratio: 1 to give a comparison or plan the same weight
   * as the rest. */
  dashes?: boolean
  /** On a time axis, the longest wait between rows a line runs across, in ms;
   * past it the line breaks, as where sampling stopped. Twice the usual interval by
   * default. For closes on trading days, four days carries a line over weekends
   * and a holiday. A missing value still breaks it. */
  breakAfter?: number
  /** step holds each value until the next, for values sampled when they change. */
  curve?: 'linear' | 'step'
}
export type LineChartProps = ChartBaseProps &
  ChartLineProps & {
    /** Keeps 0 on the value axis. Turn it off for values far from zero, such as
     * prices, so the line uses the height. */
    includeZero?: boolean
    /** log suits values across orders of magnitude, such as prefill and decode
     * throughput. Zero and negative values stay off the plot and in the table. */
    yScale?: 'linear' | 'log'
    /** Shades the difference between two series, in the trend-up color where the
     * first is above and trend-down where it is below, such as a portfolio's lead
     * over its benchmark. The legend names both sides; inspecting a row says which
     * side it is on and by how much. */
    difference?: ChartDifference
  }
/** How bars and areas fill. */
type ChartFillProps = {
  /** Fills each series with its own pattern over its color, hatched or dotted, for
   * a chart that must read without color. Forced colors and print take the
   * patterns on their own; otherwise fills are plain. */
  texture?: boolean
}
export type AreaChartProps = ChartBaseProps &
  ChartLineProps &
  ChartFillProps & {
    /** Stacks the series, so the top of the stack is their total. A comparison or
     * a plan is read against the stack: it draws on its own, out of the total. */
    stacked?: boolean
  }
export type BarChartProps = ChartBaseProps &
  ChartFillProps & {
    /** Stacks the series, so the top of a bar is their total. A comparison or a
     * plan is read against the stack: it draws on its own, out of the total. */
    stacked?: boolean
  }
/** @deprecated Chart's props, every chart's at once; use LineChartProps,
 * AreaChartProps or BarChartProps. */
export type ChartProps = LineChartProps &
  Pick<AreaChartProps, 'stacked' | 'texture'> & {
    /** @deprecated Use LineChart, AreaChart or BarChart. */
    type?: 'line' | 'bar' | 'area'
    /** @deprecated The earlier name for difference. */
    gap?: ChartDifference
  }
export type ChartLabels = {
  missing: string
  empty: string
  noSeries: string
  showAll: string
  keyboardHelp: string
  values: (title: string) => string
  viewTable: string
  table: (title: string) => string
  tableCaption: (unit: string) => string
  /** The readout before any point is inspected. */
  inspectHint: string
  /** The data table's only row when there is no data. */
  noRows: string
  /** The legend list, given the chart's title. */
  legend: (title: string) => string
  /** A legend button that shows or hides a series. */
  series: (label: string) => string
  /** The button that opens the series past legendLimit. */
  moreSeries: (count: number) => string
  /** The "+N" button when the folded entries include references. */
  moreEntries: (count: number) => string
  /** The sum of stacked series in the readout. */
  total: string
  /** Names the highest value's label, with extremes. */
  high: string
  /** Names the lowest value's label, with extremes. */
  low: string
}
const chartLabels: ChartLabels = {
  missing: 'Not available',
  empty: 'No numeric measurements to display.',
  noSeries: 'No series selected.',
  showAll: 'Show all series',
  keyboardHelp:
    'Focus the chart and use Left/Right to inspect points. Escape clears details. The data table includes every series.',
  values: (title) => `${title} values`,
  viewTable: 'View data table',
  table: (title) => `${title} data table`,
  tableCaption: (unit) =>
    `All input measurements, including hidden series. Unit: ${unit}.`,
  inspectHint: 'Hover, touch or use chart arrow keys to inspect a measurement.',
  noRows: 'No rows.',
  legend: (title) => `${title} series`,
  series: (label) => `${label} series`,
  moreSeries: (count) => `${count} more series`,
  moreEntries: (count) => `${count} more in the legend`,
  total: 'Total',
  high: 'High',
  low: 'Low',
}
// None of them is a plan's or a reference's short even dash.
const lineDashes = [null, '9 3', '2 4', '10 3 2 3', '16 4', '10 3 2 3 2 3']
/** The dash a cue draws with; null is the solid line of each round. */
const lineDash = (cue: number) => lineDashes[cue % lineDashes.length]
// A plan's dash: short and even, as a target line reads.
const planDash = '5 4'
const trendColors = {
  above: 'var(--surf-trend-up-fg)',
  below: 'var(--surf-trend-down-fg)',
} as const
// A threshold or an event line, on the plot and in the legend alike.
const referenceWidth = 1.5
const toneColors = {
  neutral: 'var(--surf-ink-muted)',
  caution: 'var(--surf-status-caution-fg)',
  danger: 'var(--surf-status-danger-fg)',
} as const
const MINUTE = 60_000,
  HOUR = 60 * MINUTE,
  DAY = 24 * HOUR
type TimeUnit = 'minute' | 'hour' | 'day' | 'month' | 'year'
const timeSteps: [TimeUnit, number, number][] = [
  ['minute', 1, MINUTE],
  ['minute', 5, 5 * MINUTE],
  ['minute', 15, 15 * MINUTE],
  ['minute', 30, 30 * MINUTE],
  ['hour', 1, HOUR],
  ['hour', 3, 3 * HOUR],
  ['hour', 6, 6 * HOUR],
  ['hour', 12, 12 * HOUR],
  ['day', 1, DAY],
  ['day', 2, 2 * DAY],
  ['day', 7, 7 * DAY],
  ['month', 1, 30 * DAY],
  ['month', 3, 91 * DAY],
  ['month', 6, 182 * DAY],
  ['year', 1, 365 * DAY],
]
/** Ticks on round local times, such as every 6 hours or the first of each month: at
 * most six across the span, and no more than fit, so their steps stay even. */
function timeTicks(
  min: number,
  max: number,
  fits: (unit: TimeUnit, ms: number) => boolean = () => true,
) {
  const [unit, count] =
    timeSteps.find(
      ([stepUnit, , ms]) => (max - min) / ms <= 6 && fits(stepUnit, ms),
    ) ?? timeSteps[timeSteps.length - 1]
  const date = new Date(min)
  date.setSeconds(0, 0)
  if (unit === 'minute')
    date.setMinutes(Math.floor(date.getMinutes() / count) * count)
  else date.setMinutes(0)
  if (unit === 'hour')
    date.setHours(Math.floor(date.getHours() / count) * count)
  else if (unit !== 'minute') date.setHours(0)
  if (unit === 'month')
    date.setMonth(Math.floor(date.getMonth() / count) * count, 1)
  if (unit === 'year') date.setMonth(0, 1)
  const ticks: number[] = []
  while (date.getTime() <= max && ticks.length < 100) {
    if (date.getTime() >= min) ticks.push(date.getTime())
    if (unit === 'minute') date.setMinutes(date.getMinutes() + count)
    else if (unit === 'hour') date.setHours(date.getHours() + count)
    else if (unit === 'day') date.setDate(date.getDate() + count)
    else if (unit === 'month') date.setMonth(date.getMonth() + count)
    else date.setFullYear(date.getFullYear() + count)
  }
  return { ticks, unit }
}
const wallFormats = new Map<string, Intl.DateTimeFormat>()
/** An instant's wall-clock time in a time zone, as the UTC instant with the same date
 * and time, so UTC arithmetic on it steps the zone's calendar. */
function wallTime(ms: number, timeZone: string) {
  let format = wallFormats.get(timeZone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
    wallFormats.set(timeZone, format)
  }
  const field: Record<string, number> = {}
  for (const part of format.formatToParts(ms))
    field[part.type] = Number(part.value)
  return (
    Date.UTC(
      field.year,
      field.month - 1,
      field.day,
      field.hour,
      field.minute,
      field.second,
    ) +
    (((ms % 1000) + 1000) % 1000)
  )
}
/** The instant a wall-clock time in a zone names; in a daylight-saving gap, the
 * moment after it. */
function fromWallTime(wall: number, timeZone: string) {
  const guess = wall - (wallTime(wall, timeZone) - wall)
  return wall - (wallTime(guess, timeZone) - guess)
}
/** timeTicks on a named zone's calendar: the same steps, on round times there. */
function zonedTimeTicks(
  min: number,
  max: number,
  timeZone: string,
  fits: (unit: TimeUnit, ms: number) => boolean = () => true,
) {
  const [unit, count] =
    timeSteps.find(
      ([stepUnit, , ms]) => (max - min) / ms <= 6 && fits(stepUnit, ms),
    ) ?? timeSteps[timeSteps.length - 1]
  const date = new Date(wallTime(min, timeZone))
  date.setUTCSeconds(0, 0)
  if (unit === 'minute')
    date.setUTCMinutes(Math.floor(date.getUTCMinutes() / count) * count)
  else date.setUTCMinutes(0)
  if (unit === 'hour')
    date.setUTCHours(Math.floor(date.getUTCHours() / count) * count)
  else if (unit !== 'minute') date.setUTCHours(0)
  if (unit === 'month')
    date.setUTCMonth(Math.floor(date.getUTCMonth() / count) * count, 1)
  if (unit === 'year') date.setUTCMonth(0, 1)
  const ticks: number[] = []
  for (let step = 0; step < 200 && ticks.length < 100; step++) {
    const tick = fromWallTime(date.getTime(), timeZone)
    if (tick > max) break
    // A step into a skipped hour lands on the next one; keep it once.
    if (tick >= min && tick !== ticks[ticks.length - 1]) ticks.push(tick)
    if (unit === 'minute') date.setUTCMinutes(date.getUTCMinutes() + count)
    else if (unit === 'hour') date.setUTCHours(date.getUTCHours() + count)
    else if (unit === 'day') date.setUTCDate(date.getUTCDate() + count)
    else if (unit === 'month') date.setUTCMonth(date.getUTCMonth() + count)
    else date.setUTCFullYear(date.getUTCFullYear() + count)
  }
  return { ticks, unit }
}
/** The short name of a time zone in a locale, such as UTC or GMT+9. */
function zoneName(timeZone: string, locale: string | undefined, at: number) {
  return (
    dateFormat(locale, { timeZone, timeZoneName: 'short' })
      .formatToParts(at)
      .find((part) => part.type === 'timeZoneName')?.value ?? timeZone
  )
}
/** Powers of ten that span low to high, with 2 and 5 between them across one decade. */
function logTicks(low: number, high: number) {
  const bottom = Math.floor(Math.log10(low)),
    top = Math.max(Math.ceil(Math.log10(high)), bottom + 1)
  const ticks: number[] = []
  for (let power = bottom; power <= top; power++)
    for (const factor of top - bottom === 1 ? [1, 2, 5] : [1])
      if (power < top || factor === 1)
        ticks.push(Number((factor * 10 ** power).toPrecision(12)))
  return ticks
}
let measureCanvas: HTMLCanvasElement | undefined
/** How wide a tick label draws, in the font it draws in. */
function textWidth(text: string, font: string) {
  measureCanvas ??= document.createElement('canvas')
  const context = measureCanvas.getContext('2d')
  if (!context) return text.length * 7.5
  context.font = font
  return context.measureText(text).width
}
/** The gap Recharts keeps between tick labels. */
const TICK_GAP = 24
// Building an Intl.DateTimeFormat costs far more than using one, and a time axis
// tries several units on every data change; each locale and shape is built once.
const dateFormats = new Map<string, Intl.DateTimeFormat>()
function dateFormat(
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
) {
  const key = `${locale ?? ''}|${JSON.stringify(options)}`
  let format = dateFormats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(locale, options)
    dateFormats.set(key, format)
  }
  return format
}
/** The value axis and the plot's right margin: what the plot gives up of the frame. */
const PLOT_INSET = 56 + 20
// Recharts keys its caches on prop identity, so the props that never change are made
// once here rather than as new objects on every render.
const axisTick = { fill: 'var(--surf-ink-muted)', fontSize: 12 }
const axisLine = { stroke: 'var(--surf-line)' }
const tooltipCursor = {
  stroke: 'var(--surf-control-border)',
  fill: 'transparent',
}
const tooltipWrapper = {
  position: 'static',
  visibility: 'visible',
  pointerEvents: 'auto',
} as const
/** Recharts makes a function content into an element of that function, so a new
 * closure on every render is a new component type and remounts the readout on every
 * data change. As an element of this one type, the readout stays and updates. */
function TooltipReadout({
  render,
  ...tooltip
}: Partial<TooltipContentProps> & {
  render: (tooltip: TooltipContentProps) => React.ReactNode
}) {
  // Recharts clones the element with the whole of the tooltip's props.
  return render(tooltip as TooltipContentProps)
}
function Pattern({
  id,
  index,
  color,
}: {
  id: string
  index: number
  color: string
}) {
  return (
    <pattern id={id} patternUnits='userSpaceOnUse' width='8' height='8'>
      <rect width='8' height='8' fill={color} />
      {index % 3 === 1 ? (
        <path
          d='M-2 2L2-2M0 8L8 0M6 10L10 6'
          stroke='var(--surf-canvas)'
          strokeWidth='1.5'
        />
      ) : index % 3 === 2 ? (
        <circle cx='4' cy='4' r='1.4' fill='var(--surf-canvas)' />
      ) : null}
    </pattern>
  )
}

/** How a series draws. The plot, the legend and the floating values all read it,
 * so a key always looks like the marks it names. */
type SeriesLook = {
  /** The place its marker, dash and fill pattern cycle from (cueAt). */
  cue: number
  color: string
  /** The line's dash; null draws it solid. */
  dash: string | null
  /** Plans another series: a dashed line, or an unfilled dashed bar. */
  plan: boolean
  /** A comparison or a plan: the quiet share of the line weight, drawn under the
   * rest and kept out of a stack and its total. */
  quiet: boolean
  /** A bar or area fills with its pattern, not its plain color. */
  texture: boolean
  /** Context behind an emphasis: the quiet gray and weight, drawn first, without
   * dash or markers. */
  dimmed: boolean
}
/** A series' swatch, as the legend and the floating values draw it. */
function SeriesMark({
  type,
  pattern,
  look,
}: {
  type: 'line' | 'bar' | 'area'
  pattern: string
  look: SeriesLook
}) {
  const { cue, color, dash, plan, quiet, texture, dimmed } = look
  return (
    <svg
      className='surf-chart-mark'
      viewBox='0 0 32 20'
      aria-hidden='true'
      focusable='false'
    >
      {type === 'bar' && plan ? (
        <rect
          className='surf-chart-mark-plan'
          x='4.5'
          y='3.5'
          width='23'
          height='13'
          rx='2'
          fill='none'
          stroke={color}
          strokeDasharray={planDash}
        />
      ) : type === 'bar' ? (
        <>
          {texture && (
            <defs>
              <Pattern id={pattern} color={color} index={cue} />
            </defs>
          )}
          <rect
            x='4'
            y='3'
            width='24'
            height='14'
            rx='2'
            fill={texture ? `url(#${pattern})` : color}
          />
        </>
      ) : (
        <>
          <path
            className='surf-chart-mark-line'
            data-quiet={quiet || dimmed || undefined}
            d='M1 10h30'
            stroke={color}
            strokeDasharray={dash ?? undefined}
          />
          <Marker cx={16} cy={10} index={cue} color={color} />
        </>
      )}
    </svg>
  )
}
/** Shades the gap between two series, in the trend-up color where the first is above
 * the second and trend-down where it is below. A linear gap turns color where the lines
 * cross; a step gap holds each row's side until the next. A missing value breaks it,
 * as it breaks the lines. */
function SeriesGap({
  points,
  step,
}: {
  points: readonly { x: unknown; a: number | null; b: number | null }[]
  step: boolean
}) {
  const xScale = useXAxisScale()
  const yScale = useYAxisScale()
  if (!xScale || !yScale) return null
  const shapes: { side: 'above' | 'below'; d: string }[] = []
  let run: { x: number; a: number; b: number }[] = []
  const flush = () => {
    if (run.length < 2) return (run = [])
    // Each piece walks along the first series and back along the second.
    const shape = (part: typeof run) => {
      const top = part.map((p) => `${p.x},${p.a}`)
      const bottom = part.map((p) => `${p.x},${p.b}`).reverse()
      return `M${[...top, ...bottom].join('L')}Z`
    }
    // Pixel y grows downward, so the first series is above where its y is smaller.
    const sideOf = (p: (typeof run)[number]) =>
      p.a <= p.b ? ('above' as const) : ('below' as const)
    if (step) {
      for (let index = 0; index < run.length - 1; index++) {
        const p = run[index],
          next = run[index + 1]
        shapes.push({
          side: sideOf(p),
          d: shape([p, { ...p, x: next.x }]),
        })
      }
    } else {
      let part = [run[0]]
      for (let index = 1; index < run.length; index++) {
        const p = run[index - 1],
          next = run[index]
        const from = p.b - p.a,
          to = next.b - next.a
        if (from * to < 0) {
          // The lines cross between the rows: close the piece where they meet.
          const t = from / (from - to)
          const cross = {
            x: p.x + t * (next.x - p.x),
            a: p.a + t * (next.a - p.a),
            b: p.a + t * (next.a - p.a),
          }
          shapes.push({ side: sideOf(p), d: shape([...part, cross]) })
          part = [cross]
        }
        part.push(next)
      }
      shapes.push({
        side: sideOf(part.find((p) => p.a !== p.b) ?? part[0]),
        d: shape(part),
      })
    }
    run = []
  }
  for (const point of points) {
    const x = point.a === null || point.b === null ? undefined : xScale(point.x)
    if (x === undefined || !isNumber(x)) {
      flush()
      continue
    }
    run.push({ x, a: yScale(point.a)!, b: yScale(point.b)! })
  }
  flush()
  return (
    <ZIndexLayer zIndex={DefaultZIndexes.area - 1}>
      <g className='surf-chart-gap' aria-hidden='true'>
        {shapes.map((shape, index) => (
          <path
            key={index}
            d={shape.d}
            data-side={shape.side}
            fill={trendColors[shape.side]}
            fillOpacity={0.16}
            stroke='none'
          />
        ))}
      </g>
    </ZIndexLayer>
  )
}
/** A side of a gap, as the legend and the floating values draw it. */
function GapMark({ side }: { side: 'above' | 'below' }) {
  return (
    <svg
      className='surf-chart-mark'
      viewBox='0 0 32 20'
      aria-hidden='true'
      focusable='false'
    >
      <rect
        x='4'
        y='4'
        width='24'
        height='12'
        rx='2'
        fill={trendColors[side]}
        fillOpacity='0.32'
      />
    </svg>
  )
}
function ReferenceMark({ reference }: { reference: ChartReference }) {
  const color = toneColors[reference.tone ?? 'neutral']
  return (
    <svg
      className='surf-chart-mark'
      viewBox='0 0 32 20'
      aria-hidden='true'
      focusable='false'
    >
      {'y' in reference ? (
        <path
          d='M1 10h30'
          stroke={color}
          strokeWidth={referenceWidth}
          strokeDasharray='4 3'
        />
      ) : 'x' in reference ? (
        <path
          d='M16 1v18'
          stroke={color}
          strokeWidth={referenceWidth}
          strokeDasharray='4 3'
        />
      ) : 'xFrom' in reference ? (
        <rect
          x='10'
          y='2'
          width='12'
          height='16'
          rx='2'
          fill={color}
          fillOpacity='0.2'
        />
      ) : (
        <rect
          x='4'
          y='4'
          width='24'
          height='12'
          rx='2'
          fill={color}
          fillOpacity='0.2'
        />
      )}
    </svg>
  )
}
export type ChartSeriesMarkProps = {
  type?: 'line' | 'bar' | 'area'
  /** The series' place in the chart's series, which sets its dash, marker and color. */
  index: number
  palette?: 'neutral' | 'categorical' | 'extended'
  /** The swatch of a chart's only series, in --surf-chart-accent. */
  accent?: boolean
  color?: string
  /** The swatch of a comparison series (ChartSeries.comparison): muted ink, at the
   * quiet weight. */
  comparison?: boolean
  /** The swatch of a plan (ChartSeries.planOf): index is the planned series'. */
  plan?: boolean
  /** The chart's dashes: on by default with palette="neutral", as on the chart. */
  dashes?: boolean
  /** The chart's texture, for a bar's swatch. */
  texture?: boolean
}
/** A series' swatch as Chart's legend draws it, for a legend or key of your own. */
export function ChartSeriesMark({
  type = 'line',
  index,
  palette = 'categorical',
  accent = false,
  color,
  comparison = false,
  plan = false,
  dashes = palette === 'neutral',
  texture = false,
}: ChartSeriesMarkProps) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, '_')
  const cue = cueAt(index)
  return (
    <SeriesMark
      type={type}
      pattern={`${id}-mark`}
      look={{
        cue,
        color: seriesColor(
          index,
          palette,
          color ?? (comparison ? 'var(--surf-ink-muted)' : undefined),
          accent && !comparison,
        ),
        dash: plan ? planDash : dashes ? lineDash(cue) : null,
        plan,
        quiet: plan || comparison,
        texture,
        dimmed: false,
      }}
    />
  )
}
/** The active point's values beside it, for pointer and touch users. The readout
 * below the plot announces the same values, so this copy stays out of the
 * accessibility tree. It sits on the side of the point with more room and stays
 * inside the plot. */
function FloatingValues({
  host,
  hidden,
  render,
}: {
  host: HTMLElement | null
  hidden: boolean
  render: (label: string) => React.ReactNode | null
}) {
  const active = useIsTooltipActive()
  const label = useActiveTooltipLabel()
  const point = useActiveTooltipCoordinate()
  const plot = usePlotArea()
  const box = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)
  const shown = Boolean(
    host && !hidden && active && label !== undefined && point && plot,
  )
  React.useLayoutEffect(() => {
    if (shown && box.current) setWidth(box.current.offsetWidth)
  }, [shown, label, plot?.width])
  const content = shown ? render(String(label)) : null
  // A break in sampling has no values to show.
  if (!shown || !point || !plot || content === null) return null
  // The gap between the point and the box, in px: the --surf-space-3 step.
  const gap = 12
  const start = point.x > plot.x + plot.width / 2
  const left = Math.min(
    Math.max(start ? point.x - gap - width : point.x + gap, plot.x),
    plot.x + plot.width - width,
  )
  return createPortal(
    <div
      ref={box}
      className='surf-chart-tooltip'
      aria-hidden='true'
      style={{ left, top: plot.y, visibility: width ? undefined : 'hidden' }}
    >
      {content}
    </div>,
    host!,
  )
}

/** An extreme's label: above the highest point, below the lowest, turned inward near
 * either end of the plot so it never runs past it. Recharts passes the dot's box. */
function ExtremeLabel({
  viewBox,
  text,
  place,
  at,
  font,
}: {
  viewBox?: { x: number; y: number; width: number; height: number }
  text: string
  place: 'above' | 'below'
  at: number
  font?: string
}) {
  if (!viewBox) return null
  const x = viewBox.x + viewBox.width / 2
  const y = viewBox.y + viewBox.height / 2
  // The --surf-space-2 inset on each side, and the 20px box of a 12px line.
  const width = (font ? textWidth(text, font) : text.length * 7) + 16
  const height = 20
  const left = at < 0.3 ? x - 8 : at > 0.7 ? x - width + 8 : x - width / 2
  const top = place === 'above' ? y - height - 6 : y + 6
  return (
    <g>
      <rect
        x={left}
        y={top}
        width={width}
        height={height}
        rx={4}
        className='surf-chart-extreme-box'
      />
      <text
        x={left + width / 2}
        y={top + height / 2}
        dominantBaseline='central'
        textAnchor='middle'
        className='surf-chart-extreme-text'
      >
        {text}
      </text>
    </g>
  )
}

/** Cartesian trends with a persistent, keyboard-readable tooltip region and a
 * full data-table alternative. Missing values are gaps, never fabricated zeros.
 * LineChart, AreaChart and BarChart each give it the props their marks read. */
function ChartCore({
  title,
  description,
  data,
  series,
  unit,
  xLabel,
  yLabel,
  type = 'line',
  height,
  includeZero = true,
  palette = 'categorical',
  dashes = palette === 'neutral',
  texture: ownTexture = false,
  xScale = 'category',
  breakAfter,
  yScale = 'linear',
  curve = 'linear',
  stacked = false,
  references = [],
  difference,
  gap,
  density: ownDensity,
  minimal = false,
  extremes = false,
  legendPosition = 'top',
  legendLimit,
  locale,
  timeZone,
  sync,
  onRangeSelect,
  formatValue,
  labels,
  hiddenSeries,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  emphasis,
  readoutOrder = 'series',
  yDomain: ownDomain,
  className,
  ref,
  ...props
}: ChartProps & { ref?: React.Ref<HTMLElement> }) {
  const provided = useLabels<ChartLabels>('chart')
  const text: ChartLabels = { ...chartLabels, ...provided, ...labels }
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, '_')
  // A plan takes the color, marker and pattern of the series it plans, and the
  // plan's dash; the series it plans stays solid.
  const plannedIndex = (index: number) => {
    const key = series[index]?.planOf
    const planned = key ? series.findIndex((s) => s.key === key) : -1
    return planned >= 0 && planned !== index ? planned : index
  }
  // A chart of one series, besides its plans and comparisons, draws it in the data
  // accent, the color a lone metric takes in every chart, list and sparkline.
  const lone =
    palette !== 'neutral' &&
    series.filter((s) => !s.planOf && !s.comparison).length === 1
  const texture = useTexture(ownTexture)
  const colorFor = (index: number): string =>
    plannedIndex(index) !== index && !series[index]?.color
      ? colorFor(plannedIndex(index))
      : seriesColor(
          index,
          palette,
          series[index]?.color ??
            (series[index]?.comparison ? 'var(--surf-ink-muted)' : undefined),
          lone,
        )
  // A legend entry pointed at or focused lifts its series over the rest for as long
  // as it is; otherwise the caller's emphasis holds.
  const [lifted, setLifted] = React.useState<string | null>(null)
  const focus = lifted ? [lifted] : (emphasis ?? [])
  const looks: SeriesLook[] = series.map((s, index) => {
    const planned = plannedIndex(index)
    const plan = planned !== index
    // The cue steps once past each dozen (cueAt), so a series never shares its
    // marker, dash and pattern with the one a dozen before it as well as its hue.
    const cue = cueAt(planned)
    // A plan or a comparison of a series in focus stays with it.
    const dimmed =
      focus.length > 0 &&
      !focus.includes(s.key) &&
      !focus.includes(s.planOf ?? '')
    if (dimmed)
      return {
        cue,
        color: 'var(--surf-chart-context)',
        dash: plan ? planDash : null,
        plan,
        quiet: plan || Boolean(s.comparison),
        texture: false,
        dimmed,
      }
    return {
      cue,
      color: colorFor(index),
      // A plan keeps its dash even with dashes={false}: it marks what the line is,
      // a target beside its actual, while the cycled dashes only tell series apart.
      dash: plan
        ? planDash
        : !dashes || series.some((other) => other.planOf === s.key)
          ? null
          : lineDash(cue),
      plan,
      quiet: plan || Boolean(s.comparison),
      texture: texture && type !== 'line',
      dimmed,
    }
  })
  const timeScale = xScale === 'time'
  const logScale = yScale === 'log'
  const stacks = stacked && type !== 'line'
  const density = useComponentDensity(ownDensity)
  const compact = density === 'compact'
  const [internalHidden, setInternalHidden] =
    React.useState<readonly string[]>(defaultHiddenSeries)
  const hidden = new Set(hiddenSeries ?? internalHidden)
  const visible = series.filter((s) => !hidden.has(s.key))
  const [host, setHost] = React.useState<HTMLDivElement | null>(null)
  const fontsReady = useFontReady(host, data.map((d) => d.label).join(''))
  const [floatHost, setFloatHost] = React.useState<HTMLDivElement | null>(null)
  const [setFrame, frameWidth, frame] = useFrameWidth()
  // legendLimit='auto': lay every entry out, series, references and the difference's
  // sides alike, count those on the first line, then fold the rest, keeping room for
  // the "+N" button. A new width lays them out again.
  const legendList = React.useRef<HTMLUListElement>(null)
  const [legendFit, setLegendFit] = React.useState<number>()
  React.useLayoutEffect(() => {
    if (legendLimit === 'auto') setLegendFit(undefined)
  }, [legendLimit, frameWidth, series.length, references.length])
  React.useLayoutEffect(() => {
    if (legendLimit !== 'auto' || legendFit !== undefined) return
    const items = Array.from(
      legendList.current?.querySelectorAll<HTMLElement>(
        ':scope > [data-entry]',
      ) ?? [],
    )
    if (!items.length) return
    const line = items.filter(
      (item) => item.offsetTop === items[0].offsetTop,
    ).length
    setLegendFit(line >= items.length ? items.length : Math.max(1, line - 1))
  })
  const [dismissed, setDismissed] = React.useState(false)
  // The table renders once it is first opened, so a page of charts stays light.
  const [tableOpened, setTableOpened] = React.useState(false)
  const firstLegend = React.useRef<HTMLButtonElement>(null)
  const [restoreRequested, setRestoreRequested] = React.useState(false)
  React.useLayoutEffect(() => {
    if (!restoreRequested) return
    if (visible.length > 0) firstLegend.current?.focus()
    setRestoreRequested(false)
  }, [restoreRequested, visible.length])
  const number = React.useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }),
    [locale],
  )
  const compactNumber = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        notation: 'compact',
        maximumFractionDigits: 1,
      }),
    [locale],
  )
  const formatNumber = (value: number | null | undefined) =>
    isNumber(value)
      ? formatValue
        ? formatValue(value)
        : number.format(value)
      : null
  // The readout names the unit after each value; the table names it once, in the header.
  const format = (value: number | null | undefined) => {
    const formatted = formatNumber(value)
    return formatted === null ? text.missing : withUnit(formatted, unit)
  }
  const rows = React.useMemo(() => {
    const ids = new Set<string>(),
      keys = new Set<string>()
    for (const s of series) {
      if (!s.key || keys.has(s.key))
        throw new Error('Chart series keys must be non-empty and unique')
      keys.add(s.key)
    }
    const result = data.map((row) => {
      if (!row.id || ids.has(row.id))
        throw new Error('Chart datum IDs must be non-empty and unique')
      ids.add(row.id)
      const time = row.time === undefined ? undefined : Number(row.time)
      if (timeScale && !isNumber(time))
        throw new Error('Chart rows need a time when xScale is "time"')
      return {
        ...row,
        time,
        values: Object.fromEntries(
          series.map((s) => [
            s.key,
            isNumber(row.values[s.key]) ? row.values[s.key] : null,
          ]),
        ) as Record<string, number | null>,
      }
    })
    return timeScale ? result.sort((a, b) => a.time! - b.time!) : result
  }, [data, series, timeScale])
  type Row = (typeof rows)[number]
  const byId = React.useMemo(
    () => new Map(rows.map((row) => [row.id, row])),
    [rows],
  )
  const byTime = React.useMemo(
    () => new Map(rows.map((row) => [row.time, row])),
    [rows],
  )
  const formatCategory = React.useCallback(
    (value: unknown) => {
      const label = byId.get(String(value))?.label ?? String(value)
      // minTickGap already drops ticks that would overlap; the cap only keeps one
      // very long label from crowding the axis.
      return label.length > 24 ? label.slice(0, 23) + '…' : label
    },
    [byId],
  )
  const rowFor = (label: unknown) =>
    timeScale ? byTime.get(Number(label)) : byId.get(String(label))
  // An x reference's place: its time, or the index of the datum it names; null when
  // there is no such place, so it is left out.
  const indexOf = new Map(rows.map((row, index) => [row.id, index]))
  const axisAt = (position: ChartPosition) => {
    const at = timeScale ? Number(position) : indexOf.get(String(position))
    return isNumber(at) ? at : null
  }
  const plotAt = (position: ChartPosition) =>
    timeScale ? Number(position) : String(position)
  // Inspecting a row names the events nearest it and the periods around it.
  const referencesAt = new Map<string, ChartReference[]>()
  const rowAt = (row: Row, index: number) => (timeScale ? row.time! : index)
  for (const reference of references) {
    let hits: Row[] = []
    if ('x' in reference) {
      const at = axisAt(reference.x)
      if (at !== null && rows.length) {
        const first = rowAt(rows[0], 0),
          last = rowAt(rows[rows.length - 1], rows.length - 1)
        if (at >= first && at <= last) {
          let near = 0
          rows.forEach((row, index) => {
            if (
              Math.abs(rowAt(row, index) - at) <
              Math.abs(rowAt(rows[near], near) - at)
            )
              near = index
          })
          hits = [rows[near]]
        }
      }
    } else if ('xFrom' in reference) {
      const from = axisAt(reference.xFrom),
        to = axisAt(reference.xTo)
      if (from !== null && to !== null)
        hits = rows.filter((row, index) => {
          const at = rowAt(row, index)
          return at >= Math.min(from, to) && at <= Math.max(from, to)
        })
    }
    for (const row of hits)
      referencesAt.set(row.id, [...(referencesAt.get(row.id) ?? []), reference])
  }
  // On a time axis, a wait of more than twice the usual interval, or than
  // breakAfter, is a break in sampling: an empty row there keeps the line from
  // bridging it.
  const interval = React.useMemo(() => {
    if (!timeScale || rows.length < 3) return 0
    const steps = rows
      .slice(1)
      .map((row, index) => row.time! - rows[index].time!)
      .sort((a, b) => a - b)
    return steps[Math.floor(steps.length / 2)]
  }, [rows, timeScale])
  const plotRows = React.useMemo(() => {
    if (!interval) return rows
    const empty = Object.fromEntries(series.map((s) => [s.key, null]))
    return rows.flatMap((row, index) => {
      const next = rows[index + 1]
      return next && next.time! - row.time! > (breakAfter ?? interval * 2)
        ? [
            row,
            {
              ...row,
              id: `${row.id}-gap`,
              time: row.time! + interval,
              values: empty,
            },
          ]
        : [row]
    })
  }, [rows, series, interval, breakAfter])
  // Another chart in the sync group names the row it inspects; this one shows its
  // nearest: by time on a time axis, within a row's step of its ends, or by id.
  const syncMethod = React.useCallback(
    (_ticks: unknown, other: { activeLabel?: unknown }) => {
      const label = other.activeLabel
      if (label === undefined || label === null) return -1
      if (!timeScale)
        return plotRows.findIndex((row) => row.id === String(label))
      const at = Number(label)
      let best = -1,
        distance = Infinity
      plotRows.forEach((row, index) => {
        const gap = Math.abs((row.time ?? NaN) - at)
        if (gap < distance) {
          best = index
          distance = gap
        }
      })
      const span =
        plotRows.length > 1
          ? (plotRows[plotRows.length - 1].time! - plotRows[0].time!) /
            (plotRows.length - 1)
          : Infinity
      return distance <= span ? best : -1
    },
    [plotRows, timeScale],
  )
  // A span dragged across a time axis, from the row under the press to the row
  // under the release. The start is kept in a ref, so a quick drag whose moves
  // never rendered still ends where the pointer let go.
  const selectionStart = React.useRef<number | undefined>(undefined)
  const [selection, setSelection] = React.useState<{
    from: number
    to: number
  }>()
  const labelTime = (state: { activeLabel?: unknown } | null | undefined) => {
    const at = Number(state?.activeLabel ?? NaN)
    return Number.isFinite(at) ? at : undefined
  }
  const selecting = Boolean(onRangeSelect && timeScale)
  const selectStart = selecting
    ? (state: { activeLabel?: unknown } | null) => {
        const at = labelTime(state)
        selectionStart.current = at
        setSelection(at === undefined ? undefined : { from: at, to: at })
      }
    : undefined
  const selectMove = selecting
    ? (state: { activeLabel?: unknown } | null) => {
        const from = selectionStart.current,
          to = labelTime(state)
        if (from !== undefined && to !== undefined) setSelection({ from, to })
      }
    : undefined
  const selectEnd = selecting
    ? (state: { activeLabel?: unknown } | null) => {
        const from = selectionStart.current,
          to = labelTime(state) ?? selection?.to
        selectionStart.current = undefined
        setSelection(undefined)
        if (from !== undefined && to !== undefined && to !== from)
          onRangeSelect!(Math.min(from, to), Math.max(from, to))
      }
    : undefined
  const selectCancel = selecting
    ? () => {
        selectionStart.current = undefined
        setSelection(undefined)
      }
    : undefined
  const valueOf = (row: Row, key: string) => {
    const value = row.values[key]
    return value === null || (logScale && value <= 0) ? null : value
  }
  // One accessor per series for as long as its key and the scale stand. Recharts
  // registers a series by its props, so a new function on every render registered
  // every series again and drew the chart a second time on each update.
  const seriesKeys = series.map((s) => s.key).join('\n')
  const accessors = React.useMemo(() => {
    const map = new Map<string, (row: Row) => number | null>()
    for (const key of seriesKeys.split('\n'))
      map.set(key, (row) => {
        const value = row.values[key]
        return value === null || (logScale && value <= 0) ? null : value
      })
    return map
  }, [seriesKeys, logScale])
  // A stack sums the series that are parts of a whole: a comparison or a plan is
  // read against them, not added to them, so it draws on its own.
  const inStack = (s: ChartSeries) => stacks && !looks[series.indexOf(s)]?.quiet
  // The stack's last shown series draws on top, so its bars take the rounded end.
  const stackTop = [...visible].reverse().find(inStack)?.key
  // The value axis spans the visible values (their sums when stacked) and the
  // references, widened to round steps so its ticks read cleanly.
  const values = rows
    .flatMap((row) => visible.map((s) => valueOf(row, s.key)))
    .filter(isNumber)
  const sums = stacks
    ? rows.flatMap((row) => {
        const parts = visible
          .filter(inStack)
          .map((s) => valueOf(row, s.key))
          .filter(isNumber)
        return [
          parts.filter((v) => v > 0).reduce((a, b) => a + b, 0),
          parts.filter((v) => v < 0).reduce((a, b) => a + b, 0),
          ...visible
            .filter((s) => !inStack(s))
            .map((s) => valueOf(row, s.key))
            .filter(isNumber),
        ]
      })
    : values
  const referenceValues = references
    .flatMap((r) => ('y' in r ? [r.y] : 'from' in r ? [r.from, r.to] : []))
    .filter((v) => isNumber(v) && (!logScale || v > 0))
  const floor = (ownDomain ?? []).filter(
    (v) => isNumber(v) && (!logScale || v > 0),
  )
  const extent = [...sums, ...(values.length ? referenceValues : []), ...floor]
  // Bars grow from zero, so they always keep it on a linear axis.
  const keepZero = !logScale && (includeZero || type === 'bar')
  const start = keepZero ? 0 : (extent[0] ?? 0)
  const low = extent.reduce((a, b) => Math.min(a, b), start),
    high = extent.reduce((a, b) => Math.max(a, b), start)
  let min = low,
    max = high,
    ticks: number[] | undefined
  if (logScale) {
    ticks = logTicks(low > 0 ? low : 1, high > 0 ? high : 10)
    min = ticks[0]
    max = ticks[ticks.length - 1]
  } else {
    const step = axisStep(low, high)
    if (step) {
      min = Math.floor(low / step) * step
      max = Math.ceil(high / step) * step
      ticks = Array.from(
        { length: Math.round((max - min) / step) + 1 },
        // Rounded, so float steps never print as 0.30000000000000004.
        (_, index) => Number((min + index * step).toPrecision(12)),
      )
    }
  }
  // The same domain and ticks keep the same arrays from render to render.
  const yTicksKey = ticks?.join(',')
  const yTicks = React.useMemo(
    () => yTicksKey?.split(',').map(Number),
    [yTicksKey],
  )
  const yMax = max === min ? max + 1 : max
  const yDomain = React.useMemo(() => [min, yMax], [min, yMax])
  const formatY = React.useCallback(
    (value: unknown) =>
      formatValue
        ? formatValue(Number(value))
        : compactNumber.format(Number(value)),
    [formatValue, compactNumber],
  )
  const time = React.useMemo(() => {
    if (!timeScale || !rows.length) return undefined
    const first = rows[0].time!,
      last = rows[rows.length - 1].time!
    const formatFor = (unit: TimeUnit) =>
      dateFormat(locale, {
        timeZone,
        ...(unit === 'minute' || unit === 'hour'
          ? { hour: 'numeric', minute: '2-digit' }
          : unit === 'day'
            ? { month: 'short', day: 'numeric' }
            : unit === 'month'
              ? { month: 'short', year: 'numeric' }
              : { year: 'numeric' }),
      })
    // Pick the step from the plot's width and the width its labels draw at, so a
    // narrow chart steps every 2 or 3 hours instead of dropping uneven ticks.
    const plotWidth = frameWidth - PLOT_INSET
    const font =
      frame && fontsReady
        ? `12px ${getComputedStyle(frame).fontFamily}`
        : undefined
    const fits = (unit: TimeUnit, ms: number) => {
      if (plotWidth <= 0 || !font) return true
      const label = Math.max(
        textWidth(formatFor(unit).format(new Date(first)), font),
        textWidth(formatFor(unit).format(new Date(2026, 9, 24, 22, 30)), font),
      )
      const count = Math.floor((last - first) / ms) + 1
      return count * (label + TICK_GAP) - TICK_GAP <= plotWidth
    }
    const { ticks: timeAxisTicks, unit: timeUnit } = timeZone
      ? zonedTimeTicks(first, last, timeZone, fits)
      : timeTicks(first, last, fits)
    // The date and time a zone's calendar reads, as a Date whose UTC fields hold them.
    const wall = (ms: number) =>
      timeZone
        ? new Date(wallTime(ms, timeZone))
        : new Date(ms - new Date(ms).getTimezoneOffset() * MINUTE)
    // Bars sit on their time, so half an interval on each side keeps the end ones whole.
    const pad = type === 'bar' ? (interval || DAY) / 2 : 0
    const subDay = timeUnit === 'minute' || timeUnit === 'hour'
    const tickFormat = formatFor(timeUnit)
    const dayFormat = dateFormat(locale, {
      timeZone,
      month: 'short',
      day: 'numeric',
    })
    // A place on the axis, such as an x reference's, at the data's own precision
    // rather than the ticks': rows hours apart name the hour, and the day too when the
    // data spans more than one; rows days apart name the day; months apart, the month.
    // The year shows when the data crosses one.
    const step = interval || DAY
    const firstDate = wall(first),
      lastDate = wall(last)
    const oneDay =
      firstDate.toISOString().slice(0, 10) ===
      lastDate.toISOString().slice(0, 10)
    const oneYear = firstDate.getUTCFullYear() === lastDate.getUTCFullYear()
    const placeFormat = dateFormat(locale, {
      timeZone,
      ...(step < DAY
        ? oneDay
          ? { hour: 'numeric', minute: '2-digit' }
          : {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            }
        : step < 28 * DAY
          ? {
              month: 'short',
              day: 'numeric',
              year: oneYear ? undefined : 'numeric',
            }
          : { month: 'short', year: 'numeric' }),
    })
    return {
      domain: [first - pad, last + pad] as [number, number],
      ticks: timeAxisTicks,
      // Within a day the ticks name hours; one at midnight names the day instead.
      tickFormat: (value: unknown) => {
        const date = new Date(Number(value)),
          clock = wall(date.getTime())
        return subDay &&
          clock.getUTCHours() === 0 &&
          clock.getUTCMinutes() === 0
          ? dayFormat.format(date)
          : tickFormat.format(date)
      },
      place: (value: number) => placeFormat.format(new Date(value)),
      // The axis says which zone its times are in when the chart was given one.
      zone: timeZone ? zoneName(timeZone, locale, first) : undefined,
    }
  }, [
    rows,
    timeScale,
    type,
    interval,
    locale,
    timeZone,
    frameWidth,
    frame,
    fontsReady,
  ])
  const xName = time?.zone ? `${xLabel} (${time.zone})` : xLabel
  const hasValues = values.length > 0
  // The first shown series' highest and lowest values, where extremes labels them.
  const extremeRows = (() => {
    const key = visible[0]?.key
    if (!extremes || !key) return []
    let high: { row: Row; value: number; index: number } | undefined
    let low: typeof high
    rows.forEach((row, index) => {
      const value = row.values[key]
      if (!isNumber(value)) return
      if (!high || value > high.value) high = { row, value, index }
      if (!low || value < low.value) low = { row, value, index }
    })
    if (!high || !low) return []
    const share = (index: number) =>
      rows.length > 1 ? index / (rows.length - 1) : 0.5
    return [
      { ...high, kind: 'high' as const, at: share(high.index) },
      ...(low.row === high.row
        ? []
        : [{ ...low, kind: 'low' as const, at: share(low.index) }]),
    ]
  })()
  const changeHidden = (next: string[]) => {
    if (hiddenSeries === undefined) setInternalHidden(next)
    onHiddenSeriesChange?.(next)
  }
  const toggle = (key: string) =>
    changeHidden(
      series
        .filter((s) => (s.key === key ? !hidden.has(key) : hidden.has(s.key)))
        .map((s) => s.key),
    )
  // Shows one series alone, or everything again when it already is.
  const solo = (key: string) =>
    changeHidden(
      visible.length === 1 && visible[0].key === key
        ? []
        : series.filter((s) => s.key !== key).map((s) => s.key),
    )
  // The series in the order inspecting a row lists them.
  const inspected = (row: Row, list: readonly ChartSeries[]) =>
    readoutOrder === 'value'
      ? [...list].sort(
          (a, b) =>
            (row.values[b.key] ?? -Infinity) - (row.values[a.key] ?? -Infinity),
        )
      : list
  const fill = height === 'fill'
  const chartHeight =
    typeof height === 'number' && Number.isFinite(height)
      ? Math.max(compact ? 120 : 200, height)
      : compact
        ? 180
        : 280
  const total = (row: Row) =>
    visible
      .filter(inStack)
      .map((s) => row.values[s.key])
      .filter(isNumber)
      .reduce((a, b) => a + b, 0)
  // A difference shows on a line chart while both of its series do.
  const shaded = difference ?? gap
  const shownGap =
    shaded &&
    type === 'line' &&
    [shaded.series, shaded.against].every(
      (key) => series.some((s) => s.key === key) && !hidden.has(key),
    )
      ? shaded
      : undefined
  const gapAt = (row: Row) => {
    if (!shownGap) return null
    const a = valueOf(row, shownGap.series),
      b = valueOf(row, shownGap.against)
    if (a === null || b === null || a === b) return null
    return a > b
      ? { side: 'above' as const, label: shownGap.above, size: a - b }
      : { side: 'below' as const, label: shownGap.below, size: b - a }
  }
  const placeText = (position: ChartPosition) =>
    timeScale
      ? (time?.place(Number(position)) ?? String(position))
      : (byId.get(String(position))?.label ?? String(position))
  const referenceText = (r: ChartReference) =>
    'y' in r
      ? `${r.label} ${format(r.y)}`
      : 'from' in r
        ? `${r.label} ${formatNumber(r.from) ?? text.missing}–${format(r.to)}`
        : 'x' in r
          ? `${r.label} ${placeText(r.x)}`
          : `${r.label} ${placeText(r.xFrom)}–${placeText(r.xTo)}`
  const legendButton = (s: ChartSeries, index: number) => (
    <button
      ref={index === 0 ? firstLegend : undefined}
      type='button'
      className='surf-chart-legend-button'
      aria-label={text.series(s.label)}
      aria-pressed={!hidden.has(s.key)}
      onClick={(event) => (event.altKey ? solo(s.key) : toggle(s.key))}
      onPointerEnter={() => visible.length > 1 && setLifted(s.key)}
      onPointerLeave={() => setLifted(null)}
      onFocus={() => visible.length > 1 && setLifted(s.key)}
      onBlur={() => setLifted(null)}
    >
      <SeriesMark
        type={type}
        pattern={`${id}-legend-${index}`}
        look={looks[index]}
      />
      <span>{s.label}</span>
    </button>
  )
  // The legend's entries in order: series, then references, then the difference's
  // sides. A limit folds whatever is past it behind "+N".
  const entries: React.ReactNode[] = [
    ...series.map((s, index) => legendButton(s, index)),
    ...references.map((reference, index) => (
      <React.Fragment key={`reference-${index}`}>
        <ReferenceMark reference={reference} />
        <span>{referenceText(reference)}</span>
      </React.Fragment>
    )),
    ...(shownGap
      ? (['above', 'below'] as const).map((side) => (
          <React.Fragment key={side}>
            <GapMark side={side} />
            <span>{shownGap[side]}</span>
          </React.Fragment>
        ))
      : []),
  ]
  const kindOf = (index: number) =>
    index < series.length ? 'series' : 'reference'
  const limit = legendLimit === 'auto' ? legendFit : legendLimit
  const shownCount =
    limit !== undefined && limit < entries.length
      ? Math.max(0, limit)
      : entries.length
  const folded = entries.length - shownCount
  // Folded entries run to the end: they are only series when nothing follows them.
  const foldsSeriesOnly = entries.length === series.length
  const legend = (
    <ul
      ref={legendList}
      className='surf-chart-legend'
      aria-label={text.legend(title)}
    >
      {entries.slice(0, shownCount).map((entry, index) => (
        <li
          key={index}
          data-entry=''
          className={
            kindOf(index) === 'reference'
              ? 'surf-chart-legend-reference'
              : undefined
          }
        >
          {entry}
        </li>
      ))}
      {folded > 0 && (
        <li>
          <Popover.Root>
            <Popover.Trigger
              className='surf-chart-legend-button surf-chart-legend-more'
              aria-label={
                foldsSeriesOnly
                  ? text.moreSeries(folded)
                  : text.moreEntries(folded)
              }
            >
              +{folded}
            </Popover.Trigger>
            <Popover.Content size='small'>
              <ul className='surf-chart-legend-list'>
                {entries.slice(shownCount).map((entry, index) => (
                  <li
                    key={index}
                    className={
                      kindOf(shownCount + index) === 'reference'
                        ? 'surf-chart-legend-reference'
                        : undefined
                    }
                  >
                    {entry}
                  </li>
                ))}
              </ul>
            </Popover.Content>
          </Popover.Root>
        </li>
      )}
    </ul>
  )
  return (
    <figure
      {...props}
      ref={ref}
      data-density={density}
      data-height={fill ? 'fill' : undefined}
      data-minimal={minimal || undefined}
      style={
        fill
          ? ({
              '--surf-chart-plot-min': `${chartHeight}px`,
              ...props.style,
            } as React.CSSProperties)
          : props.style
      }
      className={cx('surf-chart', className)}
      aria-labelledby={`${id}-title`}
    >
      <figcaption className='surf-chart-caption'>
        <strong id={`${id}-title`}>{title}</strong>
        <p id={`${id}-summary`}>{description}</p>
      </figcaption>
      <div className='surf-chart-frame' ref={setFrame}>
        <div className='surf-chart-key'>
          <p className='surf-chart-axis-label'>
            {yLabel} ({unit})
          </p>
          {legendPosition === 'top' && !minimal && legend}
        </div>
        {hasValues ? (
          <>
            <div
              className='surf-chart-plot'
              onKeyDownCapture={(event) => {
                if (event.key === 'Escape') setDismissed(true)
                else if (
                  event.key === 'ArrowLeft' ||
                  event.key === 'ArrowRight'
                ) {
                  setDismissed(false)
                  // A key takes over from the pointer. Recharts shows a hover over
                  // the keyboard's point, so a chart clicked to focus it stayed on
                  // the clicked row: end the hover as the pointer leaving would.
                  event.currentTarget
                    .querySelector('.recharts-wrapper')
                    ?.dispatchEvent(
                      new MouseEvent('mouseout', {
                        bubbles: true,
                        relatedTarget: event.currentTarget,
                      }),
                    )
                }
              }}
              onMouseMoveCapture={() => setDismissed(false)}
              onTouchStartCapture={() => setDismissed(false)}
              onFocusCapture={() => setDismissed(false)}
            >
              <ResponsiveContainer
                width='100%'
                height={fill ? '100%' : chartHeight}
                minWidth={0}
                minHeight={fill ? chartHeight : undefined}
                initialDimension={{ width: 320, height: chartHeight }}
              >
                <ComposedChart
                  data={plotRows}
                  syncId={sync}
                  syncMethod={syncMethod}
                  onMouseDown={selectStart}
                  onMouseMove={selectMove}
                  onMouseUp={selectEnd}
                  onMouseLeave={selectCancel}
                  accessibilityLayer
                  role='application'
                  aria-label={title}
                  aria-describedby={`${id}-summary ${id}-keys`}
                  margin={
                    minimal
                      ? // Room above and below for the extremes' labels.
                        extremes
                        ? { top: 28, right: 4, bottom: 28, left: 4 }
                        : { top: 4, right: 4, bottom: 4, left: 4 }
                      : { top: 16, right: 20, bottom: 8, left: 0 }
                  }
                  baseValue={logScale ? min : undefined}
                >
                  {texture && type !== 'line' && (
                    <defs>
                      {series.map((s, index) => (
                        <Pattern
                          key={s.key}
                          id={`${id}-pattern-${index}`}
                          index={looks[index].cue}
                          color={looks[index].color}
                        />
                      ))}
                    </defs>
                  )}
                  {!minimal && (
                    <CartesianGrid vertical={false} stroke='var(--surf-line)' />
                  )}
                  {references.map((reference, index) =>
                    'from' in reference ? (
                      <ReferenceArea
                        key={index}
                        y1={reference.from}
                        y2={reference.to}
                        fill={toneColors[reference.tone ?? 'neutral']}
                        fillOpacity={0.12}
                        stroke='none'
                      />
                    ) : 'xFrom' in reference &&
                      axisAt(reference.xFrom) !== null &&
                      axisAt(reference.xTo) !== null ? (
                      <ReferenceArea
                        key={index}
                        x1={plotAt(reference.xFrom)}
                        x2={plotAt(reference.xTo)}
                        fill={toneColors[reference.tone ?? 'neutral']}
                        fillOpacity={0.12}
                        stroke='none'
                      />
                    ) : null,
                  )}
                  {time ? (
                    <XAxis
                      hide={minimal}
                      dataKey='time'
                      type='number'
                      scale='time'
                      domain={time.domain}
                      ticks={time.ticks}
                      tickFormatter={time.tickFormat}
                      tick={fontsReady && axisTick}
                      tickLine={false}
                      axisLine={axisLine}
                      minTickGap={24}
                      interval='preserveStartEnd'
                    />
                  ) : (
                    <XAxis
                      hide={minimal}
                      dataKey='id'
                      tickFormatter={formatCategory}
                      tick={fontsReady && axisTick}
                      tickLine={false}
                      axisLine={axisLine}
                      minTickGap={24}
                      interval='preserveStartEnd'
                    />
                  )}
                  <YAxis
                    hide={minimal}
                    width={56}
                    scale={logScale ? 'log' : 'auto'}
                    tickFormatter={formatY}
                    tick={axisTick}
                    tickLine={false}
                    axisLine={false}
                    domain={yDomain}
                    ticks={yTicks}
                    allowDataOverflow={logScale}
                  />
                  {/* Zero where values cross it. At the plot's edge the x axis is
                      the baseline already, and a minimal chart has none to show. */}
                  {!logScale && min < 0 && max > 0 && (
                    <ReferenceLine y={0} stroke='var(--surf-ink-muted)' />
                  )}
                  {selection && selection.to !== selection.from && (
                    <ReferenceArea
                      x1={Math.min(selection.from, selection.to)}
                      x2={Math.max(selection.from, selection.to)}
                      fill='var(--surf-brand)'
                      fillOpacity={0.12}
                      stroke='var(--surf-brand)'
                      strokeOpacity={0.5}
                    />
                  )}
                  {host && (
                    <Tooltip
                      portal={host}
                      isAnimationActive={false}
                      active={dismissed ? false : undefined}
                      filterNull={false}
                      cursor={dismissed ? false : tooltipCursor}
                      wrapperStyle={tooltipWrapper}
                      content={
                        <TooltipReadout
                          render={(tooltip) => {
                            const row =
                              tooltip.active && !dismissed
                                ? rowFor(tooltip.label)
                                : undefined
                            return (
                              <div
                                className='surf-chart-readout'
                                data-chart-readout={row?.id}
                              >
                                {row ? (
                                  <>
                                    <strong>{row.label}</strong>
                                    <ul>
                                      {inspected(row, visible).map((s) => (
                                        <li key={s.key}>
                                          {s.label}: {format(row.values[s.key])}
                                        </li>
                                      ))}
                                      {stacks && (
                                        <li>
                                          {text.total}: {format(total(row))}
                                        </li>
                                      )}
                                      {gapAt(row) && (
                                        <li>
                                          {gapAt(row)!.label}:{' '}
                                          {format(gapAt(row)!.size)}
                                        </li>
                                      )}
                                      {referencesAt
                                        .get(row.id)
                                        ?.map((reference, index) => (
                                          <li key={`reference-${index}`}>
                                            {reference.label}
                                          </li>
                                        ))}
                                    </ul>
                                  </>
                                ) : (
                                  <span>{text.inspectHint}</span>
                                )}
                              </div>
                            )
                          }}
                        />
                      }
                    />
                  )}
                  {shownGap && (
                    <SeriesGap
                      step={curve === 'step'}
                      points={plotRows.map((row) => ({
                        x: timeScale ? row.time : row.id,
                        a: valueOf(row, shownGap.series),
                        b: valueOf(row, shownGap.against),
                      }))}
                    />
                  )}
                  {/* Lines and areas draw comparisons and plans first, under the
                      series read against them. Bars stand side by side, so they
                      keep the legend's order. */}
                  {series
                    .map((s, index) => [s, index] as const)
                    .sort(([, a], [, b]) =>
                      type === 'bar'
                        ? 0
                        : Number(looks[b].dimmed) - Number(looks[a].dimmed) ||
                          Number(looks[b].quiet) - Number(looks[a].quiet),
                    )
                    .map(([s, index]) => {
                      const look = looks[index]
                      // The weight is the stylesheet's, from --surf-chart-line-width
                      // and --surf-chart-line-quiet-ratio, so one declaration sets
                      // every line's.
                      const seriesClass = cx(
                        'surf-chart-series',
                        (look.quiet || look.dimmed) &&
                          'surf-chart-series-quiet',
                        look.plan && 'surf-chart-series-plan',
                      )
                      // Recharts keeps a mark's layer from its first render, so the
                      // context behind an emphasis takes the layer just under the
                      // lines (400) or areas (100) rather than the drawing order.
                      const layer = look.dimmed
                        ? { zIndex: type === 'area' ? 99 : 399 }
                        : {}
                      const common = {
                        ...layer,
                        name: s.label,
                        dataKey: accessors.get(s.key)!,
                        hide: hidden.has(s.key),
                        isAnimationActive: false,
                        className: seriesClass,
                        stroke: look.color,
                        stackId: inStack(s) ? 'total' : undefined,
                      }
                      // A minimal chart draws the line alone; the readout names each
                      // point. Past 40 points the markers go too, so they don't
                      // crowd, where hue or dash still tells the lines apart. A
                      // neutral chart with its dashes off has only the markers left,
                      // so it keeps them.
                      const dot =
                        (rows.length > 40 &&
                          (dashes || palette !== 'neutral')) ||
                        minimal ||
                        look.dimmed
                          ? false
                          : (dot: Pick<DotProps, 'cx' | 'cy'>) => (
                              <Marker
                                cx={dot.cx}
                                cy={dot.cy}
                                color={look.color}
                                index={look.cue}
                              />
                            )
                      const shape = curve === 'step' ? 'stepAfter' : 'linear'
                      // A plan is a level to reach, not an amount: a bar's plan is its
                      // dashed outline and an area's its dashed line, unfilled.
                      const fill = look.plan
                        ? 'none'
                        : look.texture
                          ? `url(#${id}-pattern-${index})`
                          : look.color
                      return type === 'bar' ? (
                        <Bar
                          key={s.key}
                          {...common}
                          fill={fill}
                          strokeDasharray={look.plan ? planDash : undefined}
                          // Thin bars, rounded at the end that reads the value:
                          // the top of a stack, not each joint inside it.
                          maxBarSize={24}
                          radius={
                            !inStack(s) || s.key === stackTop ? [4, 4, 0, 0] : 0
                          }
                        />
                      ) : type === 'area' ? (
                        <Area
                          key={s.key}
                          {...common}
                          type={shape}
                          strokeDasharray={look.dash ?? undefined}
                          fill={fill}
                          fillOpacity={inStack(s) ? 0.32 : 0.12}
                          connectNulls={false}
                          dot={dot}
                          activeDot={false}
                        />
                      ) : (
                        <Line
                          key={s.key}
                          {...common}
                          type={shape}
                          strokeDasharray={look.dash ?? undefined}
                          connectNulls={false}
                          dot={dot}
                          activeDot={false}
                        />
                      )
                    })}
                  {references.map((reference, index) =>
                    'y' in reference ? (
                      <ReferenceLine
                        key={index}
                        y={reference.y}
                        stroke={toneColors[reference.tone ?? 'neutral']}
                        strokeWidth={referenceWidth}
                        strokeDasharray='4 3'
                      />
                    ) : 'x' in reference && axisAt(reference.x) !== null ? (
                      <ReferenceLine
                        key={index}
                        x={plotAt(reference.x)}
                        stroke={toneColors[reference.tone ?? 'neutral']}
                        strokeWidth={referenceWidth}
                        strokeDasharray='4 3'
                      />
                    ) : null,
                  )}
                  {extremes &&
                    extremeRows.map(({ row, value, kind, at }) => (
                      <ReferenceDot
                        key={kind}
                        x={timeScale ? row.time : row.id}
                        y={value}
                        r={3.5}
                        fill='var(--surf-ink)'
                        stroke='none'
                        className='surf-chart-extreme-dot'
                        label={
                          <ExtremeLabel
                            text={`${kind === 'high' ? text.high : text.low} ${formatNumber(value)} · ${row.label}`}
                            place={kind === 'high' ? 'above' : 'below'}
                            at={at}
                            font={
                              frame && fontsReady
                                ? `12px ${getComputedStyle(frame).fontFamily}`
                                : undefined
                            }
                          />
                        }
                      />
                    ))}
                  <FloatingValues
                    host={floatHost}
                    hidden={dismissed}
                    render={(label) => {
                      const row = rowFor(label)
                      if (!row) return null
                      return (
                        <>
                          <strong>{row.label}</strong>
                          <ul>
                            {inspected(row, visible).map((s) => {
                              const index = series.indexOf(s)
                              return (
                                <li key={s.key}>
                                  <SeriesMark
                                    type={type}
                                    pattern={`${id}-float-${index}`}
                                    look={looks[index]}
                                  />
                                  <span>{s.label}</span>
                                  <span className='surf-chart-tooltip-value'>
                                    {format(row.values[s.key])}
                                  </span>
                                </li>
                              )
                            })}
                            {stacks && (
                              <li className='surf-chart-tooltip-total'>
                                <span>{text.total}</span>
                                <span className='surf-chart-tooltip-value'>
                                  {format(total(row))}
                                </span>
                              </li>
                            )}
                            {gapAt(row) && (
                              <li className='surf-chart-tooltip-gap'>
                                <GapMark side={gapAt(row)!.side} />
                                <span>{gapAt(row)!.label}</span>
                                <span className='surf-chart-tooltip-value'>
                                  {format(gapAt(row)!.size)}
                                </span>
                              </li>
                            )}
                            {referencesAt
                              .get(row.id)
                              ?.map((reference, index) => (
                                <li
                                  key={`reference-${index}`}
                                  className='surf-chart-tooltip-reference'
                                >
                                  <ReferenceMark reference={reference} />
                                  <span>{reference.label}</span>
                                </li>
                              ))}
                          </ul>
                        </>
                      )
                    }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
              <div className='surf-chart-float' ref={setFloatHost} />
            </div>
            <p className='surf-chart-axis-label surf-chart-x-label'>{xName}</p>
          </>
        ) : (
          <div className='surf-chart-empty' role='status'>
            {visible.length === 0 && series.length > 0 ? (
              <>
                <p>{text.noSeries}</p>
                <Button
                  variant='outline'
                  onClick={() => {
                    setRestoreRequested(true)
                    changeHidden([])
                  }}
                >
                  {text.showAll}
                </Button>
              </>
            ) : (
              <p>{text.empty}</p>
            )}
          </div>
        )}
        {legendPosition === 'bottom' && !minimal && (
          <div className='surf-chart-key' data-position='bottom'>
            {legend}
          </div>
        )}
      </div>
      {hasValues && (
        <p className='surf-chart-help' id={`${id}-keys`}>
          {text.keyboardHelp}
        </p>
      )}
      <div
        className='surf-chart-inspector'
        ref={setHost}
        role='status'
        aria-live='polite'
        aria-atomic='true'
        aria-label={text.values(title)}
        hidden={!hasValues}
      />
      <details
        className='surf-chart-table'
        onToggle={(event) => {
          if (event.currentTarget.open) setTableOpened(true)
        }}
      >
        <summary>{text.viewTable}</summary>
        {tableOpened && (
          <Table.Container
            label={text.table(title)}
            orientation='both'
            scrollChain='contain'
          >
            <Table.Root density={density}>
              <Table.Caption>{text.tableCaption(unit)}</Table.Caption>
              <Table.Head>
                <Table.Row>
                  <Table.HeaderCell scope='col'>{xName}</Table.HeaderCell>
                  {series.map((s) => (
                    <Table.HeaderCell key={s.key} scope='col' numeric>
                      {s.label} ({unit})
                    </Table.HeaderCell>
                  ))}
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {rows.length ? (
                  rows.map((row) => (
                    <Table.Row key={row.id}>
                      <Table.HeaderCell scope='row'>
                        {row.label}
                      </Table.HeaderCell>
                      {series.map((s) => (
                        <Table.Cell key={s.key} numeric>
                          {formatNumber(row.values[s.key]) ?? text.missing}
                        </Table.Cell>
                      ))}
                    </Table.Row>
                  ))
                ) : (
                  <Table.Row>
                    <Table.Cell colSpan={series.length + 1}>
                      {text.noRows}
                    </Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
            </Table.Root>
          </Table.Container>
        )}
      </details>
    </figure>
  )
}

type ChartRef = { ref?: React.Ref<HTMLElement> }
/** Values along an ordered axis as lines, such as a temperature, a price or a
 * portfolio against its benchmark: the line's slope is what it says. */
export function LineChart(props: LineChartProps & ChartRef) {
  return <ChartCore {...props} type='line' />
}
/** Amounts along an ordered axis as filled areas, such as disk used or tokens by
 * project, stacked into their total. The fill is an amount, so it rises from zero
 * on a linear axis. */
export function AreaChart(props: AreaChartProps & ChartRef) {
  return <ChartCore {...props} type='area' includeZero yScale='linear' />
}
/** Amounts per row as bars, such as runs per day or tokens per bucket, stacked
 * into their total. A bar's length is its amount, so it starts at zero on a linear
 * axis. */
export function BarChart(props: BarChartProps & ChartRef) {
  return <ChartCore {...props} type='bar' includeZero yScale='linear' />
}
/** @deprecated Use LineChart, AreaChart or BarChart, which take only the props
 * their marks read; type picks one of them here. */
export const Chart = ChartCore
