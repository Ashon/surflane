import type { ComponentDoc } from '../componentDocs'
export const doc: ComponentDoc = {
  usage:
    "Show thousands of records people scan and compare, such as runs or hosts, when a Table's every row would be too many to render. The header stays while the rows scroll, only the rows in view are rendered, and each cell holds one line in its column's width, ending in an ellipsis. People resize a column by dragging the line at its header's end, or by focusing it and using the arrow keys; double-clicking it returns the column to its width. Store the widths from onColumnWidthsChange to keep them. The last column takes the room left. Sorting, filtering and selection are the product's: pass the rows in the order and set to show, and put a Table.SortHeader in a header.",
  avoid: [
    "Don't use DataGrid for a few dozen rows. Use Table, which wraps text and needs no height.",
    "Don't put actions people must reach in every row without a way to reach them from the keyboard. Put a button in the first column, or open the row in a SplitPane.",
    "Don't hide the grid's height in a page that scrolls. Give it a height, or fill in a panel that sets one.",
  ],
  keyboard:
    'The rows scroll as one Tab stop with the arrow keys and Page Up and Page Down. Each column resize handle is a Tab stop in the header; Left and Right resize the column by 16px, with Shift by 64px, and Home and End set its least and greatest width. Assistive technology reads each row with its number of the whole.',
  anatomy:
    'div.surf-data-grid → Table.Container (region, scrolls) → table(aria-rowcount, fixed layout, sticky header) → colgroup; thead → th + div(role=separator, resize); tbody → spacer + rows (aria-rowindex, virtualized) + spacer',
  tokens: [
    '--surf-line',
    '--surf-interaction-focus',
    '--surf-focus-ring-width',
    '--surf-space-2',
  ],
  code: `import { DataGrid } from '@surflane/ui/data-grid'

<DataGrid
  label='Training runs'
  rows={runs}
  getRowId={(run) => run.id}
  columns={[
    { id: 'name', header: 'Run', cell: (run) => run.name, width: 240 },
    { id: 'gpu', header: 'GPU hours', cell: (run) => run.gpuHours, numeric: true },
    { id: 'note', header: 'Note', cell: (run) => run.note },
  ]}
  height='fill'
/>`,
  props: [
    ['label', 'names the grid', 'required'],
    [
      'columns',
      'readonly {id, header, cell(row, index), label?, width?, minWidth?, maxWidth?, numeric?, align?, resizable?}[]',
      'required',
    ],
    [
      'rows / getRowId',
      'the rows, in the order to show, and each row’s id',
      'required',
    ],
    ['height', "the grid's height in px, or fill", '480'],
    [
      'columnWidths / defaultColumnWidths / onColumnWidthsChange',
      'the widths people set, by column id, in px',
      '— / {} / —',
    ],
    ['density', "Table.Root's", '—'],
    [
      'variant',
      'lined | grid: lines between rows, or rows and columns',
      'lined',
    ],
    [
      'stickyColumn',
      'keeps the first column in place while the grid scrolls sideways',
      'false',
    ],
    ['labels', 'resize(column)', 'English'],
  ],
}
