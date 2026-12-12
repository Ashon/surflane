'use client'
import * as React from 'react'
import { Button } from './button.js'
import { Card } from './card.js'
import { Icon } from './icon.js'
import { Popover } from './popover.js'
import { Spinner } from './spinner.js'
import { cx } from './class-names.js'
import { DataState } from './data-state.js'
import { useLabels } from './label-context.js'

// The zone and locale the panels write their times in, from Dashboard.Root.
const TimeContext = /* @__PURE__ */ React.createContext<{
  timeZone?: string
  locale?: string
}>({})
export type DashboardRootProps = React.ComponentPropsWithoutRef<'div'> & {
  /** Names the dashboard as a region of the page, such as "Cluster overview". */
  label?: string
  /** The IANA time zone every panel writes its times in, such as 'UTC', and names. */
  timeZone?: string
  /** The BCP 47 locale every panel writes its times in. */
  locale?: string
  /** The most columns a wide screen shows, so a row planned for that many keeps its
   * proportions and a span keeps its meaning. Narrower screens still fit fewer. */
  columns?: number
}
/** The panels of a dashboard on a responsive grid: as many columns as fit panels of
 * --surf-dashboard-panel-min-width (20rem), up to columns, one column on a phone. */
const Root = function DashboardRoot({
  label,
  columns,
  timeZone,
  locale,
  className,
  style,
  ref,
  ...props
}: DashboardRootProps & { ref?: React.Ref<HTMLDivElement> }) {
  const time = React.useMemo(() => ({ timeZone, locale }), [timeZone, locale])
  return (
    <TimeContext.Provider value={time}>
      <div
        role={label ? 'region' : undefined}
        aria-label={label}
        {...props}
        ref={ref}
        data-columns={columns}
        style={
          columns
            ? ({
                ...style,
                '--surf-dashboard-columns': columns,
              } as React.CSSProperties)
            : style
        }
        className={cx('surf-dashboard', className)}
      />
    </TimeContext.Provider>
  )
}
export type DashboardPanelLabels = {
  /** The button that shows the description, given the title. */
  about: (title: string) => string
  loading: string
  refreshing: string
  error: string
  /** Above the last values when a refresh failed. */
  stale: string
  /** Above the last values when a refresh failed and updatedAt says when they are
   * from, given that time. */
  staleSince: (time: React.ReactNode) => React.ReactNode
  retry: string
  empty: string
}
const panelLabels: DashboardPanelLabels = {
  about: (title) => `About ${title}`,
  loading: 'Loading',
  refreshing: 'Refreshing',
  error: 'This panel could not load.',
  stale: 'These are the last values: the panel could not refresh.',
  staleSince: (time) => (
    <>These are the values from {time}: the panel could not refresh.</>
  ),
  retry: 'Retry',
  empty: 'No data in this range.',
}
export type DashboardPanelProps = Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'title'
> & {
  title: string
  /** What the panel shows and how it is measured, behind an info button by the title. */
  description?: React.ReactNode
  /** The heading level of the title. */
  level?: 2 | 3 | 4 | 5 | 6
  /** loading shows a placeholder until the first data arrives; error and empty
   * replace the content with a message; stale keeps the last content under a caution
   * that a refresh failed, with retry. */
  state?: 'ready' | 'loading' | 'error' | 'empty' | 'stale'
  /** The loading placeholder's height, as tall as the content will be, so the
   * panels below don't move when the data arrives. 96px without it. */
  placeholderHeight?: number | string
  /** New data is on its way: the content stays, a spinner shows by the title and the
   * panel is busy for assistive technology. A panel that refreshes passes false
   * between refreshes rather than leaving it out: it then keeps the spinner's room,
   * so its toolbar and the rest of the header stay put when the spinner shows. */
  refreshing?: boolean
  /** Shows a retry button in the error message. */
  onRetry?: () => void
  /** When the values shown were fetched. A stale panel names this time, in the
   * dashboard's time zone. */
  updatedAt?: Date | number
  /** Why it failed or why it is empty, in place of the default text. */
  message?: React.ReactNode
  /** Controls that act on the panel's content, such as how its items are grouped,
   * right after the title. On a narrow panel they take the next line; a folded panel
   * hides them with its content. */
  toolbar?: React.ReactNode
  /** Controls at the end of the header, such as a menu. */
  actions?: React.ReactNode
  /** Columns the panel spans where they fit; a phone shows one. */
  span?: 1 | 2 | 3 | 'full'
  labels?: Partial<DashboardPanelLabels>
  /** Folds the panel to its title row: the title becomes a button that shows or
   * hides the content, and a folded panel does not render its content at all. */
  collapsible?: boolean
  /** Whether a collapsible panel is open. Pass it to control the state. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** A localStorage key that remembers whether the panel is open across visits. */
  persist?: string
  /** What a folded panel still says, in a line after its title, such as its value.
   * The title stays whole; the summary is cut short where the row is narrow. */
  summary?: React.ReactNode
}
/** One panel of a dashboard: a card with its title, an optional description, the
 * states of its data and the content. The content takes the room the row gives it. */
const Panel = function DashboardPanel({
  title,
  description,
  level = 3,
  state = 'ready',
  refreshing,
  onRetry,
  updatedAt,
  message,
  toolbar,
  actions,
  span,
  placeholderHeight,
  labels,
  collapsible = false,
  open,
  defaultOpen = true,
  onOpenChange,
  persist,
  summary,
  className,
  children,
  ref,
  ...props
}: DashboardPanelProps & { ref?: React.Ref<HTMLDivElement> }) {
  const provided = useLabels<DashboardPanelLabels>('dashboardPanel')
  const text = { ...panelLabels, ...provided, ...labels }
  const { timeZone, locale } = React.useContext(TimeContext)
  const id = React.useId()
  const busy = state === 'loading' || refreshing === true
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const [own, setOwn] = React.useState(defaultOpen)
  // A remembered state is read before paint, so the first frame is already right on
  // the client; a server render shows defaultOpen.
  React.useLayoutEffect(() => {
    if (!collapsible || !persist || open !== undefined) return
    try {
      const stored = localStorage.getItem(persist)
      if (stored) setOwn(stored === 'open')
    } catch {}
  }, [collapsible, persist, open])
  const isOpen = !collapsible || (open ?? own)
  const toggle = () => {
    const next = !isOpen
    if (open === undefined) setOwn(next)
    onOpenChange?.(next)
    if (persist)
      try {
        localStorage.setItem(persist, next ? 'open' : 'closed')
      } catch {}
  }
  return (
    <Card.Root
      role='group'
      aria-labelledby={`${id}-title`}
      aria-busy={busy || undefined}
      {...props}
      ref={ref}
      data-span={span}
      data-state={state}
      data-open={collapsible ? String(isOpen) : undefined}
      className={cx('surf-dashboard-panel', className)}
    >
      <div
        className='surf-dashboard-panel-header'
        data-toolbar={isOpen && toolbar != null ? '' : undefined}
      >
        {/* The title and what belongs to it stay on one line: a narrow panel cuts the
            title short, the full one showing on hover, and a toolbar wraps first. */}
        <div
          className='surf-dashboard-panel-lead'
          data-summary={!isOpen && summary != null ? '' : undefined}
        >
          <Card.Title
            level={level}
            id={`${id}-title`}
            title={title}
            ref={titleRef}
            tabIndex={-1}
          >
            {collapsible ? (
              <button
                type='button'
                className='surf-dashboard-panel-toggle'
                aria-expanded={isOpen}
                aria-controls={isOpen ? `${id}-body` : undefined}
                onClick={toggle}
              >
                <Icon
                  name='chevron-forward'
                  className='surf-dashboard-panel-chevron'
                />
                <span className='surf-dashboard-panel-title-text'>{title}</span>
              </button>
            ) : (
              title
            )}
          </Card.Title>
          {!isOpen && summary != null && (
            <span className='surf-dashboard-panel-summary'>{summary}</span>
          )}
          {description && (
            <Popover.Root>
              <Popover.Trigger
                render={
                  <Button
                    variant='ghost'
                    size='icon-small'
                    aria-label={text.about(title)}
                  />
                }
              >
                <Icon name='info' />
              </Popover.Trigger>
              <Popover.Content size='small'>
                <Popover.Description>{description}</Popover.Description>
              </Popover.Content>
            </Popover.Root>
          )}
          {refreshing !== undefined ? (
            // The spinner's room, kept between refreshes so nothing after it moves.
            <span className='surf-dashboard-panel-refresh'>
              {refreshing && state !== 'loading' && (
                <Spinner size='small' label={text.refreshing} />
              )}
            </span>
          ) : null}
        </div>
        {isOpen && toolbar != null && (
          <div className='surf-dashboard-panel-toolbar'>{toolbar}</div>
        )}
        {actions && (
          <div className='surf-dashboard-panel-actions'>{actions}</div>
        )}
      </div>
      {/* Folded, the content is not rendered: nothing inside runs or draws. */}
      {isOpen && (
        <DataState
          id={`${id}-body`}
          className='surf-dashboard-panel-body'
          state={state}
          message={message}
          onRetry={onRetry}
          placeholderHeight={placeholderHeight}
          retryFocus={titleRef}
          updatedAt={updatedAt}
          timeZone={timeZone}
          locale={locale}
          labels={{
            loading: text.loading,
            error: text.error,
            stale: text.stale,
            staleSince: text.staleSince,
            retry: text.retry,
            empty: text.empty,
          }}
        >
          {children}
        </DataState>
      )}
    </Card.Root>
  )
}
export const Dashboard = { Root, Panel }

// Flat names for React Server Components, which cannot dot into client exports.
export const { Root: DashboardRoot, Panel: DashboardPanel } = Dashboard
