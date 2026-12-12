'use client'
import * as React from 'react'
import { cx } from './class-names.js'
import { formatNumber, missingValue, withUnit } from './format.js'
import { useLabels } from './label-context.js'

export type HeatmapColumn = {
  id: string
  /** The bucket, such as an hour or a day. */
  label: string
}
export type HeatmapRow = {
  id: string
  /** What the row measures, such as a host or a weekday. */
  label: string
  /** One value per column, in the columns' order; null when there is none. */
  values: readonly (number | null | undefined)[]
}
export type HeatmapLabels = {
  /** Names the color scale. */
  scale: string
  noData: string
  inspectHint: string
  keyboardHelp: string
}
const heatmapLabels: HeatmapLabels = {
  scale: 'Scale',
  noData: 'No data',
  inspectHint: 'Hover, touch or use the arrow keys to read a cell.',
  keyboardHelp:
    'The arrow keys move between cells; Home and End go to the ends of a row.',
}
export type HeatmapProps = Omit<
  React.ComponentPropsWithoutRef<'figure'>,
  'children' | 'title'
> & {
  /** Names the heatmap, such as "Requests by hour". */
  title: string
  description?: React.ReactNode
  columns: readonly HeatmapColumn[]
  rows: readonly HeatmapRow[]
  /** The value the lightest cell stands for. Defaults to 0, or to the smallest value
   * when one is below 0. */
  min?: number
  /** The value the strongest cell stands for. Defaults to the largest value. */
  max?: number
  unit?: string
  /** Writes a value; the unit follows it as the locale spaces it. */
  formatValue?: (value: number) => string
  locale?: string
  /** Writes each value in its cell, for a grid small enough to read that way. */
  showValues?: boolean
  /** Names every nth column on the axis, such as every 6th of 24 hours. Defaults to
   * at most 12 names across. */
  labelEvery?: number
  labels?: Partial<HeatmapLabels>
  ref?: React.Ref<HTMLElement>
}
const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)
/** Values in a grid of rows and columns, such as requests by hour and weekday or
 * load by host and time, each cell's color a step on one hue from light to strong.
 * It is a table: the arrow keys move between cells, and each cell reads its value. */
export function Heatmap({
  title,
  description,
  columns,
  rows,
  min,
  max,
  unit,
  formatValue,
  locale,
  showValues = false,
  labelEvery,
  labels,
  className,
  ref,
  ...props
}: HeatmapProps) {
  const id = React.useId()
  const text = {
    ...heatmapLabels,
    ...useLabels<HeatmapLabels>('heatmap'),
    ...labels,
  }
  const values = rows.flatMap((row) => row.values.filter(finite))
  const low = min ?? Math.min(0, ...values)
  const high = max ?? Math.max(low, ...values)
  const share = (value: number) =>
    high > low ? Math.min(1, Math.max(0, (value - low) / (high - low))) : 1
  const write = (value: number | null | undefined) => {
    if (!finite(value)) return missingValue
    const number = formatValue
      ? formatValue(value)
      : formatNumber(value, { locale, precision: [0, 2] })
    return unit ? withUnit(number, unit) : number
  }
  const every = labelEvery ?? Math.max(1, Math.ceil(columns.length / 12))
  const missing = rows.some((row) =>
    columns.some((_, index) => !finite(row.values[index])),
  )
  const [active, setActive] = React.useState<[number, number]>()
  const [focus, setFocus] = React.useState<[number, number]>([0, 0])
  const table = React.useRef<HTMLTableElement>(null)
  const cellAt = (row: number, column: number) =>
    table.current?.querySelector<HTMLElement>(`[data-cell='${row}-${column}']`)
  const move = (row: number, column: number) => {
    const next: [number, number] = [
      Math.min(rows.length - 1, Math.max(0, row)),
      Math.min(columns.length - 1, Math.max(0, column)),
    ]
    setFocus(next)
    setActive(next)
    cellAt(...next)?.focus()
  }
  const onKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-cell]',
    )
    if (!cell) return
    const [row, column] = cell.dataset.cell!.split('-').map(Number)
    const rtl = getComputedStyle(cell).direction === 'rtl'
    const keys: Record<string, [number, number] | undefined> = {
      ArrowUp: [row - 1, column],
      ArrowDown: [row + 1, column],
      ArrowLeft: [row, column + (rtl ? 1 : -1)],
      ArrowRight: [row, column + (rtl ? -1 : 1)],
      Home: event.ctrlKey ? [0, 0] : [row, 0],
      End: event.ctrlKey
        ? [rows.length - 1, columns.length - 1]
        : [row, columns.length - 1],
    }
    const next = keys[event.key]
    if (!next) return
    event.preventDefault()
    move(...next)
  }
  const inspected = active
    ? `${rows[active[0]]?.label}, ${columns[active[1]]?.label}: ${
        finite(rows[active[0]]?.values[active[1]])
          ? write(rows[active[0]].values[active[1]])
          : text.noData
      }`
    : undefined
  return (
    <figure
      {...props}
      ref={ref}
      className={cx('surf-heatmap', className)}
      aria-labelledby={`${id}-title`}
    >
      <figcaption className='surf-heatmap-caption'>
        <strong id={`${id}-title`}>{title}</strong>
        {description && <p>{description}</p>}
      </figcaption>
      <div className='surf-heatmap-legend' role='group' aria-label={text.scale}>
        <span>{write(low)}</span>
        <span className='surf-heatmap-ramp' aria-hidden='true' />
        <span>{write(high)}</span>
        {missing && (
          <span className='surf-heatmap-legend-missing'>
            <span className='surf-heatmap-swatch' aria-hidden='true' />
            {text.noData}
          </span>
        )}
      </div>
      <div className='surf-heatmap-frame'>
        <table
          ref={table}
          className='surf-heatmap-table'
          role='grid'
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-keys`}
          data-values={showValues ? '' : undefined}
          onKeyDown={onKeyDown}
          onPointerLeave={() => setActive(undefined)}
        >
          <thead>
            <tr>
              <td className='surf-heatmap-corner' />
              {columns.map((column, index) => (
                <th
                  key={column.id}
                  scope='col'
                  data-named={index % every === 0 ? '' : undefined}
                >
                  <span>{column.label}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row.id}>
                <th scope='row'>{row.label}</th>
                {columns.map((column, columnIndex) => {
                  const value = row.values[columnIndex]
                  const has = finite(value)
                  const current =
                    focus[0] === rowIndex && focus[1] === columnIndex
                  return (
                    <td
                      key={column.id}
                      data-cell={`${rowIndex}-${columnIndex}`}
                      data-missing={has ? undefined : ''}
                      data-active={
                        active?.[0] === rowIndex && active[1] === columnIndex
                          ? ''
                          : undefined
                      }
                      data-strong={has && share(value) > 0.7 ? '' : undefined}
                      tabIndex={current ? 0 : -1}
                      style={
                        has
                          ? ({
                              '--surf-heatmap-share': share(value),
                            } as React.CSSProperties)
                          : undefined
                      }
                      onPointerEnter={() => setActive([rowIndex, columnIndex])}
                      onFocus={() => {
                        setFocus([rowIndex, columnIndex])
                        setActive([rowIndex, columnIndex])
                      }}
                    >
                      <span className='surf-heatmap-value'>
                        {has ? write(value) : text.noData}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className='surf-heatmap-help' id={`${id}-keys`}>
        {text.keyboardHelp}
      </p>
      {/* The focused cell already reads its row, column and value; the readout
          shows the same for the eye, and for the pointer. */}
      <p
        className='surf-heatmap-readout'
        aria-hidden='true'
        data-active={inspected ? '' : undefined}
      >
        {inspected ?? text.inspectHint}
      </p>
    </figure>
  )
}
