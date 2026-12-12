'use client'
import * as React from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { cx } from './class-names.js'
import { useLabels } from './label-context.js'
import { Table, type TableDensity } from './table.js'

export type DataGridColumn<Row> = {
  id: string
  /** The header cell's content. */
  header: React.ReactNode
  /** Names the column for its resize handle when the header is not plain text. */
  label?: string
  cell: (row: Row, index: number) => React.ReactNode
  /** The column's width in px. */
  width?: number
  minWidth?: number
  maxWidth?: number
  /** Aligns to the end with tabular figures. */
  numeric?: boolean
  align?: 'start' | 'center' | 'end'
  /** false keeps the column's width. The last column takes the room that is
   * left, so it has no handle. */
  resizable?: boolean
}
export type DataGridLabels = {
  /** Names a column's resize handle. */
  resize: (column: string) => string
}
const dataGridLabels: DataGridLabels = {
  resize: (column) => `Resize ${column}`,
}
export type DataGridProps<Row> = Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /** Names the grid, such as "Runs". */
  label: string
  columns: readonly DataGridColumn<Row>[]
  rows: readonly Row[]
  getRowId: (row: Row) => string
  /** The grid's height in px, or fill to take its container's. */
  height?: number | 'fill'
  /** The widths people set, by column id, in px. */
  columnWidths?: Readonly<Record<string, number>>
  defaultColumnWidths?: Readonly<Record<string, number>>
  onColumnWidthsChange?: (widths: Record<string, number>) => void
  density?: TableDensity
  /** lined draws lines between rows, grid between rows and columns. Rows meet
   * edge to edge, so the rows out of view keep their exact height. */
  variant?: 'lined' | 'grid'
  /** Keeps the first column in place while the grid scrolls sideways. */
  stickyColumn?: boolean
  labels?: Partial<DataGridLabels>
  ref?: React.Ref<HTMLDivElement>
}
const defaultWidth = 160
const defaultMin = 64
const defaultMax = 960
const step = 16
const bigStep = 64
/** A table for thousands of rows: the header stays as the rows scroll, only the
 * rows in view are rendered, and people resize each column by dragging the line at
 * its header's end or with the arrow keys. Columns keep their widths as rows
 * change; the last takes what room is left. */
export function DataGrid<Row>({
  label,
  columns,
  rows,
  getRowId,
  height = 480,
  columnWidths,
  defaultColumnWidths,
  onColumnWidthsChange,
  density,
  variant = 'lined',
  stickyColumn,
  labels,
  className,
  style,
  ref,
  ...props
}: DataGridProps<Row>) {
  const text = {
    ...dataGridLabels,
    ...useLabels<DataGridLabels>('dataGrid'),
    ...labels,
  }
  const [widthState, setWidthState] = React.useState<Record<string, number>>(
    () => ({ ...defaultColumnWidths }),
  )
  const set = columnWidths ?? widthState
  const widthOf = (column: DataGridColumn<Row>) =>
    Math.min(
      column.maxWidth ?? defaultMax,
      Math.max(
        column.minWidth ?? defaultMin,
        set[column.id] ?? column.width ?? defaultWidth,
      ),
    )
  const resize = (column: DataGridColumn<Row>, next: number) => {
    const width = Math.round(
      Math.min(
        column.maxWidth ?? defaultMax,
        Math.max(column.minWidth ?? defaultMin, next),
      ),
    )
    if (width === widthOf(column)) return
    const widths = { ...set, [column.id]: width }
    if (columnWidths === undefined) setWidthState(widths)
    onColumnWidthsChange?.(widths)
  }
  const viewport = React.useRef<HTMLDivElement | null>(null)
  const setViewport = React.useCallback(
    (node: HTMLDivElement | null) => {
      viewport.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: rows.length,
    getScrollElement: () => viewport.current,
    estimateSize: () => 38,
    getItemKey: (index) => getRowId(rows[index]),
    overscan: 10,
    initialRect: {
      height: typeof height === 'number' ? height : 480,
      width: 0,
    },
  })
  const items = virtualizer.getVirtualItems()
  const before = items[0]?.start ?? 0
  const after = virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0)
  const last = columns.length - 1
  // The fixed columns' sum; the last column takes the rest of the table's width.
  const fixed = columns
    .slice(0, last)
    .reduce((sum, column) => sum + widthOf(column), 0)
  const lastMin = columns[last] ? widthOf(columns[last]) : 0
  // Dragging a header's end line resizes its column; right to left, the end is on
  // the left, so the drag flips.
  const drag = React.useRef<
    | { column: DataGridColumn<Row>; from: number; width: number; sign: number }
    | undefined
  >(undefined)
  const [dragging, setDragging] = React.useState<string>()
  const handle = (column: DataGridColumn<Row>, name: string) => {
    const width = widthOf(column)
    return (
      <div
        role='separator'
        tabIndex={0}
        aria-orientation='vertical'
        aria-label={text.resize(name)}
        aria-valuenow={width}
        aria-valuemin={column.minWidth ?? defaultMin}
        aria-valuemax={column.maxWidth ?? defaultMax}
        className='surf-data-grid-resize'
        data-dragging={dragging === column.id ? '' : undefined}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
          event.currentTarget.focus()
          drag.current = {
            column,
            from: event.clientX,
            width,
            sign:
              getComputedStyle(event.currentTarget).direction === 'rtl'
                ? -1
                : 1,
          }
          setDragging(column.id)
        }}
        onPointerMove={(event) => {
          const start = drag.current
          if (!start) return
          resize(
            start.column,
            start.width + (event.clientX - start.from) * start.sign,
          )
        }}
        onPointerUp={() => {
          drag.current = undefined
          setDragging(undefined)
        }}
        onLostPointerCapture={() => {
          drag.current = undefined
          setDragging(undefined)
        }}
        onDoubleClick={() => resize(column, column.width ?? defaultWidth)}
        onKeyDown={(event) => {
          const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
          const by =
            event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
          if (by) {
            event.preventDefault()
            resize(
              column,
              width + by * (rtl ? -1 : 1) * (event.shiftKey ? bigStep : step),
            )
          } else if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault()
            resize(
              column,
              event.key === 'Home'
                ? (column.minWidth ?? defaultMin)
                : (column.maxWidth ?? defaultMax),
            )
          }
        }}
      />
    )
  }
  return (
    <div
      {...props}
      className={cx('surf-data-grid', className)}
      data-height={height === 'fill' ? 'fill' : undefined}
      data-resizing={dragging ? '' : undefined}
      style={style}
    >
      <Table.Container
        ref={setViewport}
        label={label}
        orientation='both'
        style={typeof height === 'number' ? { blockSize: height } : undefined}
      >
        <Table.Root
          aria-label={label}
          aria-rowcount={rows.length + 1}
          layout='fixed'
          nowrap
          stickyHeader
          stickyColumn={stickyColumn}
          density={density}
          variant={variant}
          style={{ inlineSize: `max(${fixed + lastMin}px, 100%)` }}
        >
          <Table.Columns>
            {columns.map((column, index) => (
              <Table.Column
                key={column.id}
                width={index === last ? undefined : `${widthOf(column)}px`}
              />
            ))}
          </Table.Columns>
          <Table.Head>
            <Table.Row aria-rowindex={1}>
              {columns.map((column, index) => (
                <Table.HeaderCell
                  key={column.id}
                  scope='col'
                  numeric={column.numeric}
                  align={column.align}
                >
                  {typeof column.header === 'string' ? (
                    <span className='surf-data-grid-header-label'>
                      {column.header}
                    </span>
                  ) : (
                    column.header
                  )}
                  {index < last &&
                    column.resizable !== false &&
                    handle(
                      column,
                      column.label ??
                        (typeof column.header === 'string'
                          ? column.header
                          : column.id),
                    )}
                </Table.HeaderCell>
              ))}
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {before > 0 && (
              <tr
                aria-hidden='true'
                className='surf-data-grid-spacer'
                style={{ blockSize: before }}
              />
            )}
            {items.map((item) => {
              const row = rows[item.index]
              return (
                <Table.Row
                  key={item.key}
                  ref={virtualizer.measureElement}
                  data-index={item.index}
                  aria-rowindex={item.index + 2}
                >
                  {columns.map((column) => (
                    <Table.Cell
                      key={column.id}
                      numeric={column.numeric}
                      align={column.align}
                    >
                      {column.cell(row, item.index)}
                    </Table.Cell>
                  ))}
                </Table.Row>
              )
            })}
            {after > 0 && (
              <tr
                aria-hidden='true'
                className='surf-data-grid-spacer'
                style={{ blockSize: after }}
              />
            )}
          </Table.Body>
        </Table.Root>
      </Table.Container>
    </div>
  )
}
