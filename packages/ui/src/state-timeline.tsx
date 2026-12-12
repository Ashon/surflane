'use client'
import * as React from 'react'
import { cx } from './class-names.js'
import { formatDuration } from './format.js'
import { useLabels } from './label-context.js'
import { useComponentDensity } from './sizing.js'
import type { StatusTone } from './status.js'
import { Table } from './table.js'
import {
  TICK_GAP,
  type TimeUnit,
  dateFormat,
  textWidth,
  timeFormatFor,
  timeTickLabel,
  timeTicks,
  zoneName,
  zonedTimeTicks,
} from './time-axis.js'

export type StateTimelineState = {
  /** What the state is called, such as Up or Degraded. */
  label: string
  /** The status the state shows, drawn in that status's mark color. */
  tone: StatusTone
}
export type StateTimelineSegment = {
  from: number | Date
  to: number | Date
  /** A key of `states`. */
  state: string
}
export type StateTimelineRow = {
  id: string
  /** What the row follows, such as a host or a service. */
  label: string
  /** The row's states in time order. A time no segment covers has no data. */
  segments: readonly StateTimelineSegment[]
}
export type StateTimelineLabels = {
  /** Names the legend of states. */
  states: string
  time: string
  keyboardHelp: string
  inspectHint: string
  /** The readout's name, from the timeline's title. */
  values: (title: string) => string
  viewTable: string
  table: (title: string) => string
  row: string
  state: string
  from: string
  to: string
  duration: string
}
const stateTimelineLabels: StateTimelineLabels = {
  states: 'States',
  time: 'Time',
  keyboardHelp:
    'Up and Down move between rows; Left and Right step through their states.',
  inspectHint: 'Hover, touch or use the arrow keys to inspect a state.',
  values: (title) => `${title} span`,
  viewTable: 'View data table',
  table: (title) => `${title} data`,
  row: 'Row',
  state: 'State',
  from: 'From',
  to: 'To',
  duration: 'Duration',
}
export type StateTimelineProps = Omit<
  React.ComponentPropsWithoutRef<'figure'>,
  'children' | 'title'
> & {
  /** Names the timeline, such as "Host status". */
  title: string
  description?: React.ReactNode
  rows: readonly StateTimelineRow[]
  /** The states the segments name, in the legend's order. */
  states: Readonly<Record<string, StateTimelineState>>
  /** The span the timeline shows. Defaults to the earliest and latest segment ends. */
  from?: number | Date
  to?: number | Date
  /** The IANA zone the times are read in, as charts take it. */
  timeZone?: string
  locale?: string
  labels?: Partial<StateTimelineLabels>
  ref?: React.Ref<HTMLElement>
}
type Placed = {
  row: StateTimelineRow
  segments: { from: number; to: number; state: string }[]
}
const at = (value: number | Date) => Number(value)
/** A content box's width, kept as it changes. */
function useWidth() {
  const [element, setElement] = React.useState<HTMLElement | null>(null)
  const [width, setWidth] = React.useState(0)
  React.useLayoutEffect(() => {
    if (!element) return
    setWidth(element.clientWidth)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return [setElement, width, element] as const
}
/** Rows of states over time, such as each host's up, degraded and down: a band per
 * row, colored by its status, on a shared time axis. The legend names every state,
 * inspecting one reads its span, and the data table lists them all. */
export function StateTimeline({
  title,
  description,
  rows,
  states,
  from,
  to,
  timeZone,
  locale,
  labels,
  className,
  ref,
  ...props
}: StateTimelineProps) {
  const id = React.useId()
  const density = useComponentDensity()
  const text = {
    ...stateTimelineLabels,
    ...useLabels<StateTimelineLabels>('stateTimeline'),
    ...labels,
  }
  const placed: Placed[] = rows.map((row) => ({
    row,
    segments: row.segments
      .map((s) => ({ from: at(s.from), to: at(s.to), state: s.state }))
      .filter((s) => s.to > s.from),
  }))
  const ends = placed.flatMap((p) => p.segments.flatMap((s) => [s.from, s.to]))
  const start = from === undefined ? Math.min(...ends) : at(from)
  const end = to === undefined ? Math.max(...ends) : at(to)
  const span = end > start ? end - start : 1
  const place = (time: number) =>
    Math.min(100, Math.max(0, ((time - start) / span) * 100))
  const [setAxis, axisWidth, axis] = useWidth()
  const [active, setActive] = React.useState<{ row: number; index: number }>()
  const [cursor, setCursor] = React.useState<number>()
  const [tableOpened, setTableOpened] = React.useState(false)
  // Ticks on round times, as a chart's time axis steps: as many as fit the width.
  const axisTicks = React.useMemo(() => {
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start)
      return { ticks: [] as number[], label: (v: unknown) => String(v) }
    const font = axis ? `12px ${getComputedStyle(axis).fontFamily}` : undefined
    const fits = (unit: TimeUnit, ms: number) => {
      if (!font || axisWidth <= 0) return true
      const format = timeFormatFor(unit, locale, timeZone)
      const label = Math.max(
        textWidth(format.format(new Date(start)), font),
        textWidth(format.format(new Date(2026, 9, 24, 22, 30)), font),
      )
      const count = Math.floor((end - start) / ms) + 1
      return count * (label + TICK_GAP) - TICK_GAP <= axisWidth
    }
    const { ticks, unit } = timeZone
      ? zonedTimeTicks(start, end, timeZone, fits)
      : timeTicks(start, end, fits)
    return { ticks, label: timeTickLabel(unit, locale, timeZone) }
  }, [start, end, axisWidth, axis, locale, timeZone])
  // Every time names its day, since a span may cross midnight; a span read out
  // names the day once when both ends share it.
  const placeFormat = dateFormat(locale, {
    timeZone,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
  const when = (time: number) => placeFormat.format(new Date(time))
  const zone = timeZone ? zoneName(timeZone, locale, start) : undefined
  const xName = zone ? `${text.time} (${zone})` : text.time
  const segmentText = (row: StateTimelineRow, s: Placed['segments'][number]) =>
    `${row.label}: ${states[s.state]?.label ?? s.state}, ${placeFormat.formatRange(new Date(s.from), new Date(s.to))} (${formatDuration(s.to - s.from, { locale })})`
  const inspected =
    active && placed[active.row]?.segments[active.index]
      ? segmentText(
          placed[active.row].row,
          placed[active.row].segments[active.index],
        )
      : undefined
  // The segment under a time in a row, or the nearest one when the time has no data.
  const segmentAt = (row: number, time: number) => {
    const segments = placed[row]?.segments ?? []
    if (!segments.length) return undefined
    let best = 0
    segments.forEach((s, index) => {
      const distance =
        time < s.from ? s.from - time : time > s.to ? time - s.to : 0
      const bestSegment = segments[best]
      const bestDistance =
        time < bestSegment.from
          ? bestSegment.from - time
          : time > bestSegment.to
            ? time - bestSegment.to
            : 0
      if (distance < bestDistance) best = index
    })
    return best
  }
  const timeAt = (clientX: number, track: Element) => {
    const box = track.getBoundingClientRect()
    const rtl = getComputedStyle(track).direction === 'rtl'
    const share = (clientX - box.left) / box.width
    return start + (rtl ? 1 - share : share) * span
  }
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = (event.target as Element).closest<HTMLElement>(
      '.surf-state-timeline-track',
    )
    if (!track) return
    const row = Number(track.dataset.row)
    const time = timeAt(event.clientX, track)
    const index = segmentAt(row, time)
    setCursor(time)
    setActive(index === undefined ? undefined : { row, index })
  }
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!placed.length) return
    const current = active ?? { row: 0, index: -1 }
    const navigation = [
      'ArrowRight',
      'ArrowLeft',
      'ArrowDown',
      'ArrowUp',
      'Home',
      'End',
    ]
    // The first key starts at the first row's first state.
    if (!active && navigation.includes(event.key)) {
      event.preventDefault()
      const segment = placed[0].segments[0]
      setActive(segment ? { row: 0, index: 0 } : undefined)
      setCursor(segment ? (segment.from + segment.to) / 2 : undefined)
      return
    }
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    const step = (delta: number) => {
      const segments = placed[current.row].segments
      if (!segments.length) return current
      return {
        row: current.row,
        index: Math.min(
          segments.length - 1,
          Math.max(0, current.index + delta),
        ),
      }
    }
    const toRow = (row: number) => {
      const target = Math.min(placed.length - 1, Math.max(0, row))
      const segment = placed[current.row]?.segments[current.index]
      const time = segment ? (segment.from + segment.to) / 2 : start
      return { row: target, index: segmentAt(target, time) ?? -1 }
    }
    const next =
      event.key === 'ArrowRight'
        ? step(rtl ? -1 : 1)
        : event.key === 'ArrowLeft'
          ? step(rtl ? 1 : -1)
          : event.key === 'ArrowDown'
            ? toRow(current.row + 1)
            : event.key === 'ArrowUp'
              ? toRow(current.row - 1)
              : event.key === 'Home'
                ? { row: current.row, index: 0 }
                : event.key === 'End'
                  ? {
                      row: current.row,
                      index: placed[current.row].segments.length - 1,
                    }
                  : undefined
    if (event.key === 'Escape' && active) {
      event.preventDefault()
      setActive(undefined)
      setCursor(undefined)
      return
    }
    if (!next) return
    event.preventDefault()
    const segment = placed[next.row].segments[next.index]
    setActive(segment ? next : undefined)
    setCursor(segment ? (segment.from + segment.to) / 2 : undefined)
  }
  return (
    <figure
      {...props}
      ref={ref}
      className={cx('surf-state-timeline', className)}
      aria-labelledby={`${id}-title`}
    >
      <figcaption className='surf-state-timeline-caption'>
        <strong id={`${id}-title`}>{title}</strong>
        {description && <p>{description}</p>}
      </figcaption>
      <ul className='surf-state-timeline-legend' aria-label={text.states}>
        {Object.entries(states).map(([key, state]) => (
          <li key={key}>
            <span
              className='surf-state-timeline-swatch'
              data-tone={state.tone}
              aria-hidden='true'
            />
            {state.label}
          </li>
        ))}
      </ul>
      <div
        className='surf-state-timeline-plot'
        role='application'
        tabIndex={0}
        aria-label={title}
        aria-describedby={`${id}-keys`}
        onKeyDown={onKeyDown}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          setActive(undefined)
          setCursor(undefined)
        }}
        onBlur={() => {
          setActive(undefined)
          setCursor(undefined)
        }}
      >
        <div className='surf-state-timeline-rows' aria-hidden='true'>
          {placed.map(({ row, segments }, rowIndex) => (
            <div className='surf-state-timeline-row' key={row.id}>
              <span className='surf-state-timeline-label' title={row.label}>
                {row.label}
              </span>
              <div className='surf-state-timeline-track' data-row={rowIndex}>
                {segments.map((s, index) => {
                  const left = place(s.from)
                  return (
                    <span
                      key={index}
                      className='surf-state-timeline-segment'
                      data-tone={states[s.state]?.tone ?? 'neutral'}
                      data-active={
                        active?.row === rowIndex && active.index === index
                          ? ''
                          : undefined
                      }
                      style={{
                        insetInlineStart: `${left}%`,
                        inlineSize: `${place(s.to) - left}%`,
                      }}
                    />
                  )
                })}
                {cursor !== undefined && (
                  <i
                    className='surf-state-timeline-cursor'
                    style={{ insetInlineStart: `${place(cursor)}%` }}
                  />
                )}
              </div>
            </div>
          ))}
          <div className='surf-state-timeline-axis' ref={setAxis}>
            {axisTicks.ticks.map((tick) => (
              <span
                key={tick}
                data-edge={
                  place(tick) < 4
                    ? 'start'
                    : place(tick) > 96
                      ? 'end'
                      : undefined
                }
                style={{ insetInlineStart: `${place(tick)}%` }}
              >
                {axisTicks.label(tick)}
              </span>
            ))}
          </div>
          <span className='surf-state-timeline-x-label'>{xName}</span>
        </div>
      </div>
      <p
        className='surf-state-timeline-readout'
        role='status'
        aria-live='polite'
        aria-atomic='true'
        aria-label={text.values(title)}
        data-active={inspected ? '' : undefined}
      >
        {inspected ?? text.inspectHint}
      </p>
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
              <Table.Head>
                <Table.Row>
                  <Table.HeaderCell scope='col'>{text.row}</Table.HeaderCell>
                  <Table.HeaderCell scope='col'>{text.state}</Table.HeaderCell>
                  <Table.HeaderCell scope='col'>
                    {text.from}
                    {zone ? ` (${zone})` : ''}
                  </Table.HeaderCell>
                  <Table.HeaderCell scope='col'>
                    {text.to}
                    {zone ? ` (${zone})` : ''}
                  </Table.HeaderCell>
                  <Table.HeaderCell scope='col' numeric>
                    {text.duration}
                  </Table.HeaderCell>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {placed.flatMap(({ row, segments }) =>
                  segments.map((s, index) => (
                    <Table.Row key={`${row.id}-${index}`}>
                      <Table.HeaderCell scope='row'>
                        {row.label}
                      </Table.HeaderCell>
                      <Table.Cell>
                        {states[s.state]?.label ?? s.state}
                      </Table.Cell>
                      <Table.Cell>
                        <time dateTime={new Date(s.from).toISOString()}>
                          {when(s.from)}
                        </time>
                      </Table.Cell>
                      <Table.Cell>
                        <time dateTime={new Date(s.to).toISOString()}>
                          {when(s.to)}
                        </time>
                      </Table.Cell>
                      <Table.Cell numeric>
                        {formatDuration(s.to - s.from, { locale })}
                      </Table.Cell>
                    </Table.Row>
                  )),
                )}
              </Table.Body>
            </Table.Root>
          </Table.Container>
        )}
      </details>
      {/* Last, so that showing it while focus is in the timeline moves nothing a
          pointer is about to press. */}
      <p className='surf-state-timeline-help' id={`${id}-keys`}>
        {text.keyboardHelp}
      </p>
    </figure>
  )
}
