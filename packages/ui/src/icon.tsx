import * as React from 'react'
import { cx } from './class-names.js'
import type { ComponentSize } from './size.js'
// Each shape is one path on the 24 by 24 grid, stroked in currentColor: circles and
// rounded rectangles are written as arcs, so a shape costs its path data and no more.
const shapes = {
  search: 'M4 10.5a6.5 6.5 0 1013 0 6.5 6.5 0 10-13 0M16 16l4 4',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12l4 4L19 6',
  info: 'M3 12a9 9 0 1018 0 9 9 0 10-18 0M12 11v6m0-10v1',
  alert: 'M3 12a9 9 0 1018 0 9 9 0 10-18 0M12 7v6m0 3v1',
  warning: 'M12 3l10 18H2L12 3ZM12 9v4m0 3v1',
  menu: 'M4 6h16M4 12h16M4 18h16',
  sidebar:
    'M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2h-14a2 2 0 01-2-2v-12a2 2 0 012-2M9 4v16',
  more: 'M4 12a1 1 0 102 0 1 1 0 10-2 0M11 12a1 1 0 102 0 1 1 0 10-2 0M18 12a1 1 0 102 0 1 1 0 10-2 0',
  sun: 'M8 12a4 4 0 108 0 4 4 0 10-8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M20.5 13.2A8.5 8.5 0 0 1 10.8 3.5 8.5 8.5 0 1 0 20.5 13.2Z',
  monitor:
    'M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2h-14a2 2 0 01-2-2v-9a2 2 0 012-2M8 21h8m-4-4v4',
  minus: 'M5 12h14',
  'minus-circle': 'M3 12a9 9 0 1018 0 9 9 0 10-18 0M8 12h8',
  clock: 'M3 12a9 9 0 1018 0 9 9 0 10-18 0M12 7v6l4 2',
  'chevron-down': 'M7 10l5 5 5-5',
  'chevron-forward': 'M9 6l6 6-6 6',
  'chevron-back': 'M15 6l-6 6 6 6',
  'arrow-back': 'M20 12H4m7-7-7 7 7 7',
  'arrow-up': 'M12 19V5m-6 6 6-6 6 6',
  'arrow-down': 'M12 5v14m-6-6 6 6 6-6',
  refresh: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v4h-4',
  sort: 'M8 9l4-4 4 4m-8 6 4 4 4-4',
  'external-link':
    'M14 3h7v7m0-7L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5',
  copy: 'M10 8h8a2 2 0 012 2v9a2 2 0 01-2 2h-8a2 2 0 01-2-2v-9a2 2 0 012-2M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3',
  play: 'M7 3l14 9-14 9V3Z',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5',
  calendar:
    'M6 5h12a3 3 0 013 3v10a3 3 0 01-3 3h-12a3 3 0 01-3-3v-10a3 3 0 013-3M7 3v4m10-4v4M3 11h18m-12 4h2',
  user: 'M8 8a4 4 0 108 0 4 4 0 10-8 0M4 21v-2a8 8 0 0 1 16 0v2',
  settings: 'M4 6h16M4 12h16M4 18h16M9 3v6m6 0v6m-6 0v6',
  // What a product runs on: machines, storage, links, power and model tokens.
  server:
    'M5 4h14a2 2 0 012 2v3a2 2 0 01-2 2h-14a2 2 0 01-2-2v-3a2 2 0 012-2M5 13h14a2 2 0 012 2v3a2 2 0 01-2 2h-14a2 2 0 01-2-2v-3a2 2 0 012-2M7 7.5h3m-3 9h3',
  database:
    'M4 6a8 3 0 1016 0 8 3 0 10-16 0M4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3',
  disk: 'M3 14 5.6 5.4A2 2 0 0 1 7.5 4h9a2 2 0 0 1 1.9 1.4L21 14M5 14h14a2 2 0 012 2v2a2 2 0 01-2 2h-14a2 2 0 01-2-2v-2a2 2 0 012-2M7 17h2',
  chip: 'M8 6h8a2 2 0 012 2v8a2 2 0 01-2 2h-8a2 2 0 01-2-2v-8a2 2 0 012-2M10.5 9.5h3a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-3a1 1 0 011-1M9.5 2.5V6m5-3.5V6m-5 12v3.5m5-3.5v3.5M2.5 9.5H6m-3.5 5H6m12-5h3.5M18 14.5h3.5',
  memory:
    'M4 7h16a2 2 0 012 2v6a2 2 0 01-2 2h-16a2 2 0 01-2-2v-6a2 2 0 012-2M6 17v3m4-3v3m4-3v3m4-3v3M7 10.5v3m5-3v3m5-3v3',
  network:
    'M10 3h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3a1 1 0 011-1M4 16h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3a1 1 0 011-1M16 16h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3a1 1 0 011-1M12 8v4M6 16v-4h12v4',
  bolt: 'M13 2.5 4.5 13.5H12l-1 8 8.5-11H12l1-8Z',
  token:
    'M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9L12 3ZM9 12a3 3 0 106 0 3 3 0 10-6 0',
  thermometer: 'M14 14.5V5a2 2 0 0 0-4 0v9.5a4 4 0 1 0 4 0ZM12 9v7.5',
  // View controls: keep an item in place, and show a list or a grid.
  pin: 'M9 3h6l-1 6 4 4H6l4-4-1-6ZM12 13v8',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  grid: 'M5 4h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4a1 1 0 011-1M15 4h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4a1 1 0 011-1M5 14h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4a1 1 0 011-1M15 14h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4a1 1 0 011-1',
  // Actions on a resource: change, remove, filter, fetch and look.
  edit: 'M4 20v-4L15 5l4 4L8 20H4ZM13 7l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  filter: 'M4 5h16l-6 7.5V19l-4 2v-8.5L4 5Z',
  download: 'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
  eye: 'M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7ZM9 12a3 3 0 106 0 3 3 0 10-6 0',
  // Access and notice: a locked resource, a credential and an alert to read.
  lock: 'M7 11h10a2 2 0 012 2v6a2 2 0 01-2 2h-10a2 2 0 01-2-2v-6a2 2 0 012-2M8 11V7a4 4 0 0 1 8 0v4',
  key: 'M3.5 16a4.5 4.5 0 109 0 4.5 4.5 0 10-9 0M11.2 12.8 20 4m-3 3 3 3m-5.5-.5L17 12',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2ZM10 21h4',
  // Resources: files, folders, a shell, a branch, a cloud and a region.
  file: 'M6 3h8l4 4v14H6V3ZM14 3v4h4',
  folder:
    'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6Z',
  terminal:
    'M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2h-14a2 2 0 01-2-2v-12a2 2 0 012-2M7 9l3 3-3 3m5 0h5',
  'git-branch':
    'M4 5a2 2 0 104 0 2 2 0 10-4 0M4 19a2 2 0 104 0 2 2 0 10-4 0M16 6a2 2 0 104 0 2 2 0 10-4 0M6 7v10m12-9v1a5 5 0 0 1-5 5H9a3 3 0 0 0-3 3',
  cloud: 'M7.5 19a4.5 4.5 0 0 1-.9-8.9A6 6 0 0 1 18.2 9a5 5 0 0 1-.7 10H7.5Z',
  globe:
    'M3 12a9 9 0 1018 0 9 9 0 10-18 0M3 12h18M12 3c2.5 2.5 3.8 5.6 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.6-3.8-9S9.5 5.5 12 3Z',
}
export type IconName = keyof typeof shapes
export const iconNames: readonly IconName[] = Object.keys(shapes) as IconName[]
// These point along the reading direction, so they mirror in right-to-left text.
const directionalNames = new Set<IconName>([
  'chevron-forward',
  'chevron-back',
  'arrow-back',
])
type Semantics =
  { decorative?: true; label?: never } | { decorative: false; label: string }
type Shape =
  | { name: IconName; glyph?: never; directional?: never }
  | {
      name?: never
      /**
       * Your own shapes on the 24 by 24 grid, drawn with strokes, such as the paths of
       * another 24px outline set. They take Icon's size, stroke width and color, so a
       * glyph Surflane doesn't have still matches the ones it does.
       */
      glyph: React.ReactNode
      /** Mirrors the glyph in right-to-left text, as an arrow along the reading direction does. */
      directional?: boolean
    }
export type IconProps = Omit<
  React.ComponentPropsWithoutRef<'svg'>,
  | 'children'
  | 'name'
  | 'role'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-hidden'
  | 'tabIndex'
  | 'focusable'
  | 'width'
  | 'height'
  | 'viewBox'
  | 'strokeWidth'
  | 'fill'
  | 'stroke'
  | 'title'
> &
  Semantics &
  Shape & {
    /** 14, 16 or 20px; 16px when omitted. */
    size?: ComponentSize
  }
/** Static SVG only. Actions, focus, accessible button names and hit targets belong to the parent control. */
export const Icon = function Icon({
  name,
  glyph,
  directional,
  size,
  decorative = true,
  label,
  className,
  ref,
  ...props
}: IconProps & { ref?: React.Ref<SVGSVGElement> }) {
  return (
    <svg
      {...props}
      ref={ref}
      className={cx('surf-icon', className)}
      data-size={size}
      data-directional={
        (name ? directionalNames.has(name) : directional) ? 'true' : undefined
      }
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      focusable='false'
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
    >
      {name ? <path d={shapes[name]} /> : glyph}
    </svg>
  )
}
