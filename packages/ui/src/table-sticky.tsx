'use client'
import * as React from 'react'

// A sticky header or first column. A header of more than one row sticks each row
// where it sits under the rows above it. Row heights follow their content and fonts
// that load late, so the offsets are measured and kept current; at rest nothing
// moves. The container also learns how much of it the sticky parts cover, so a
// control that takes focus is scrolled clear of them rather than under them
// (WCAG 2.4.11). The table and its container render on the server; only this
// measuring runs in the browser.
export function StickyHeadRows() {
  const marker = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    const content = marker.current?.parentElement
    const viewport = content?.closest<HTMLElement>('.surf-scroll-viewport')
    const table = content?.querySelector<HTMLTableElement>(
      'table:is([data-sticky-header], [data-sticky-column])',
    )
    if (!table || !viewport) return
    const head = table.hasAttribute('data-sticky-header') ? table.tHead : null
    const column = table.hasAttribute('data-sticky-column')
    const place = () => {
      if (head && head.rows.length) {
        const top = head.rows[0].offsetTop
        if (head.rows.length > 1)
          for (const row of head.rows)
            row.style.setProperty(
              '--surf-table-sticky-top',
              `${row.offsetTop - top}px`,
            )
        viewport.style.setProperty(
          '--surf-table-sticky-block',
          `${head.offsetHeight}px`,
        )
      }
      if (column) {
        const cell =
          table.tBodies[0]?.rows[0]?.cells[0] ?? head?.rows[0]?.cells[0]
        viewport.style.setProperty(
          '--surf-table-sticky-inline',
          `${cell?.offsetWidth ?? 0}px`,
        )
      }
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(table)
    return () => {
      observer.disconnect()
      viewport.style.removeProperty('--surf-table-sticky-block')
      viewport.style.removeProperty('--surf-table-sticky-inline')
    }
  })
  return <span ref={marker} hidden />
}
