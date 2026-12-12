'use client'
import * as React from 'react'
import { cx } from './class-names.js'

export type SplitPaneProps = Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'onResize'
> & {
  /** Names the pane the separator resizes, such as "Runs": the separator reads it. */
  label: string
  /** The two panes, in reading order. */
  children: [React.ReactNode, React.ReactNode]
  /** horizontal puts the panes side by side; vertical stacks them and needs a height
   * from its container. */
  orientation?: 'horizontal' | 'vertical'
  /** The pane that keeps its size while the other takes the rest: start, such as a
   * list beside its detail, or end, such as an inspector. */
  sized?: 'start' | 'end'
  /** The sized pane's size in px. */
  size?: number
  defaultSize?: number
  onSizeChange?: (size: number) => void
  /** The sized pane's least and greatest size in px. */
  min?: number
  max?: number
  /** The least size of the other pane in px, kept as the container narrows. */
  minRest?: number
  /** Lets Enter and a double click on the separator hide the sized pane and show it
   * again at its size. */
  collapsible?: boolean
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  ref?: React.Ref<HTMLDivElement>
}
const step = 16
const bigStep = 64
/** Two panes in the page's flow with a separator between them that a pointer drags
 * and the arrow keys move, such as a list beside its detail or a table above a log.
 * Each pane is a region its components measure. In a container narrower than 40rem
 * the panes stack and the separator leaves. */
export function SplitPane({
  label,
  children,
  orientation = 'horizontal',
  sized = 'start',
  size: sizeProp,
  defaultSize = 320,
  onSizeChange,
  min = 200,
  max = 640,
  minRest = 240,
  collapsible = false,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  style,
  ref,
  ...props
}: SplitPaneProps) {
  const id = React.useId()
  const [sizeState, setSizeState] = React.useState(defaultSize)
  const size = sizeProp ?? sizeState
  const setSize = (next: number) => {
    const rounded = Math.round(next)
    if (rounded === size) return
    if (sizeProp === undefined) setSizeState(rounded)
    onSizeChange?.(rounded)
  }
  const [collapsedState, setCollapsedState] = React.useState(defaultCollapsed)
  const collapsed = collapsible && (collapsedProp ?? collapsedState)
  const setCollapsed = (next: boolean) => {
    if (next === collapsed) return
    if (collapsedProp === undefined) setCollapsedState(next)
    onCollapsedChange?.(next)
  }
  const track = React.useRef<HTMLDivElement>(null)
  // The track's length, for the most the sized pane can take while the other
  // keeps its least size. The pane's own size follows from it and the state, as
  // the CSS lays it out, so a key press never reads a size a frame old.
  const [trackSize, setTrackSize] = React.useState<number>()
  const horizontal = orientation === 'horizontal'
  React.useLayoutEffect(() => {
    const element = track.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const read = () => {
      const box = element.getBoundingClientRect()
      setTrackSize(horizontal ? box.width : box.height)
    }
    read()
    const observer = new ResizeObserver(read)
    observer.observe(element)
    return () => observer.disconnect()
  }, [horizontal])
  const greatest = () =>
    Math.max(min, Math.min(max, (trackSize ?? Infinity) - minRest))
  const clamp = (next: number) => Math.min(greatest(), Math.max(min, next))
  const shown = collapsed ? 0 : clamp(size)
  // Dragging the separator toward the rest grows the sized pane. Right-to-left
  // flips the inline direction, so a start pane then grows leftward.
  const direction = (element: HTMLElement) => {
    const rtl = horizontal && getComputedStyle(element).direction === 'rtl'
    return (sized === 'start' ? 1 : -1) * (rtl ? -1 : 1)
  }
  const drag = React.useRef<{ from: number; size: number; sign: number }>(
    undefined,
  )
  const [dragging, setDragging] = React.useState(false)
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus()
    drag.current = {
      from: horizontal ? event.clientX : event.clientY,
      size: collapsed ? 0 : shown,
      sign: direction(event.currentTarget),
    }
    setDragging(true)
  }
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    if (!start) return
    const at = horizontal ? event.clientX : event.clientY
    const next = start.size + (at - start.from) * start.sign
    // A collapsed pane comes back once it is dragged past half its least size.
    if (collapsed && next < min / 2) return
    if (collapsed) setCollapsed(false)
    setSize(clamp(next))
  }
  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    drag.current = undefined
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId)
  }
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const sign = direction(event.currentTarget)
    const grow = horizontal
      ? { ArrowRight: sign, ArrowLeft: -sign }
      : { ArrowDown: sign, ArrowUp: -sign }
    const by = (grow as Record<string, number | undefined>)[event.key]
    if (by !== undefined) {
      event.preventDefault()
      if (collapsed) {
        if (by > 0) setCollapsed(false)
        return
      }
      setSize(clamp(shown + by * (event.shiftKey ? bigStep : step)))
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      if (collapsed) setCollapsed(false)
      setSize(event.key === 'Home' ? min : greatest())
    } else if (event.key === 'Enter' && collapsible) {
      event.preventDefault()
      setCollapsed(!collapsed)
    }
  }
  const panes = React.Children.toArray(children)
  const paneFor = (index: 0 | 1) => {
    const isSized = (index === 0) === (sized === 'start')
    return (
      <div
        id={isSized ? `${id}-sized` : undefined}
        className='surf-split-pane-pane'
        data-sized={isSized ? '' : undefined}
        hidden={isSized && collapsed}
      >
        {panes[index]}
      </div>
    )
  }
  return (
    <div
      {...props}
      ref={ref}
      className={cx('surf-split-pane', className)}
      data-orientation={orientation}
      data-sized={sized}
      data-collapsed={collapsed ? '' : undefined}
      data-dragging={dragging ? '' : undefined}
      style={
        {
          ...style,
          '--surf-split-pane-size': `${size}px`,
          '--surf-split-pane-min': `${min}px`,
          '--surf-split-pane-max': `${max}px`,
          '--surf-split-pane-rest': `${minRest}px`,
        } as React.CSSProperties
      }
    >
      <div ref={track} className='surf-split-pane-track'>
        {paneFor(0)}
        <div
          role='separator'
          tabIndex={0}
          aria-label={label}
          aria-controls={`${id}-sized`}
          aria-orientation={horizontal ? 'vertical' : 'horizontal'}
          // The value is the sized pane's size in px, which the server knows too.
          aria-valuenow={Math.round(shown)}
          aria-valuemin={collapsible ? 0 : min}
          aria-valuemax={Math.round(greatest())}
          className='surf-split-pane-handle'
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onDoubleClick={() => collapsible && setCollapsed(!collapsed)}
          onKeyDown={onKeyDown}
        />
        {paneFor(1)}
      </div>
    </div>
  )
}
