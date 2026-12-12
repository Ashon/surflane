'use client'
import * as React from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { StatusDot } from './badge.js'
import { Button } from './button.js'
import { cx } from './class-names.js'
import { CopyButton } from './copy-button.js'
import { Icon } from './icon.js'
import { Input } from './input.js'
import { useLabels } from './label-context.js'
import type { StatusTone } from './status.js'
import { dateFormat, zoneName } from './time-axis.js'
import { Toggle } from './toggle.js'

export type LogLevel =
  'trace' | 'debug' | 'info' | 'notice' | 'warn' | 'error' | 'fatal'
export type LogLine = {
  id: string
  time?: number | Date
  level?: LogLevel
  /** Where the line came from, such as a service, a pod or a step. */
  source?: string
  /** The line's text. ANSI color codes in it are drawn, not written. */
  message: string
}
export type LogStreamLabels = {
  search: string
  /** The count of lines that match the search. */
  matches: (count: number) => string
  wrap: string
  follow: string
  /** The button that shows lines that arrived while following was paused. */
  newLines: (count: number) => string
  copyLine: string
  /** Names the zone the times are in. */
  timeZone: (zone: string) => string
  keyboardHelp: string
  empty: string
  /** The line the keyboard is on, for assistive technology. */
  line: (index: number, total: number, text: string) => string
  levels: Record<LogLevel, string>
}
const logStreamLabels: LogStreamLabels = {
  search: 'Search the log',
  matches: (count) =>
    count === 0
      ? 'No matching lines'
      : count === 1
        ? '1 matching line'
        : `${count.toLocaleString()} matching lines`,
  wrap: 'Wrap lines',
  follow: 'Follow',
  newLines: (count) =>
    count === 1
      ? 'Show 1 new line'
      : `Show ${count.toLocaleString()} new lines`,
  copyLine: 'Copy line',
  timeZone: (zone) => `Times in ${zone}`,
  keyboardHelp:
    'Up and Down move between lines, Page Up and Page Down by a screen, Home to the first and End to the latest, which follows new lines again. Enter in the search goes to the next match.',
  empty: 'No lines yet.',
  line: (index, total, text) =>
    `Line ${index.toLocaleString()} of ${total.toLocaleString()}: ${text}`,
  levels: {
    trace: 'trace',
    debug: 'debug',
    info: 'info',
    notice: 'notice',
    warn: 'warn',
    error: 'error',
    fatal: 'fatal',
  },
}
const levelTones: Record<LogLevel, StatusTone> = {
  trace: 'neutral',
  debug: 'neutral',
  info: 'info',
  notice: 'info',
  warn: 'caution',
  error: 'danger',
  fatal: 'danger',
}
// ANSI SGR colors, drawn as the status inks: a log's red, green, yellow and blue mean
// what those statuses mean, and the rest keep the line's own ink.
const ansiTones: Record<number, StatusTone> = {
  31: 'danger',
  32: 'success',
  33: 'caution',
  34: 'info',
  36: 'info',
  91: 'danger',
  92: 'success',
  93: 'caution',
  94: 'info',
  96: 'info',
}
type Run = { text: string; tone?: StatusTone; bold?: boolean; dim?: boolean }
const sgr = /\x1b\[([0-9;]*)m/g
/** A message split into runs of one style, with its ANSI codes read and removed. */
export function ansiRuns(message: string): Run[] {
  const runs: Run[] = []
  let style: Omit<Run, 'text'> = {}
  let last = 0
  for (const match of message.matchAll(sgr)) {
    if (match.index > last)
      runs.push({ text: message.slice(last, match.index), ...style })
    last = match.index + match[0].length
    for (const code of (match[1] || '0').split(';').map(Number)) {
      if (code === 0) style = {}
      else if (code === 1) style = { ...style, bold: true }
      else if (code === 2) style = { ...style, dim: true }
      else if (code === 22) style = { ...style, bold: false, dim: false }
      else if (code === 39) style = { ...style, tone: undefined }
      else if ((code >= 30 && code <= 37) || (code >= 90 && code <= 97))
        style = { ...style, tone: ansiTones[code] }
    }
  }
  if (last < message.length) runs.push({ text: message.slice(last), ...style })
  return runs
}
const plain = (message: string) => message.replace(sgr, '')
// Runs cut where the search matches, the matching parts marked.
function highlight(runs: Run[], query: string, key: string) {
  const lower = query.toLowerCase()
  return runs.flatMap((run, runIndex) => {
    const parts: React.ReactNode[] = []
    const text = run.text
    const search = text.toLowerCase()
    let from = 0
    let at = lower ? search.indexOf(lower) : -1
    while (at >= 0) {
      if (at > from) parts.push(text.slice(from, at))
      parts.push(
        <mark
          key={`${key}-${runIndex}-${at}`}
          className='surf-log-stream-match'
        >
          {text.slice(at, at + lower.length)}
        </mark>,
      )
      from = at + lower.length
      at = search.indexOf(lower, from)
    }
    if (from < text.length) parts.push(text.slice(from))
    return run.tone || run.bold || run.dim ? (
      <span
        key={`${key}-${runIndex}`}
        data-tone={run.tone}
        data-bold={run.bold || undefined}
        data-dim={run.dim || undefined}
      >
        {parts}
      </span>
    ) : (
      <React.Fragment key={`${key}-${runIndex}`}>{parts}</React.Fragment>
    )
  })
}
export type LogStreamProps = Omit<
  React.ComponentPropsWithoutRef<'section'>,
  'children'
> & {
  /** Names the log, such as "Build log" or "api-7f9c logs". */
  label: string
  lines: readonly LogLine[]
  /** The IANA zone the times are written in, named in the toolbar. */
  timeZone?: string
  locale?: string
  /** Keeps the latest line in view as lines arrive. Scrolling up pauses it, and
   * scrolling back to the end, End or the new-lines button resumes it. */
  follow?: boolean
  defaultFollow?: boolean
  onFollowChange?: (follow: boolean) => void
  /** Wraps long lines instead of scrolling them sideways. */
  defaultWrap?: boolean
  /** The log's height in px, or fill to take its container's. */
  height?: number | 'fill'
  labels?: Partial<LogStreamLabels>
  ref?: React.Ref<HTMLElement>
}
/** A stream of log lines in one monospace column: each line's time in a named zone,
 * its level as a dot and a word, its source and its message, with ANSI colors drawn.
 * It follows new lines, pauses when scrolled up, searches with highlights, wraps on
 * request and copies a line; only the lines in view are rendered. */
export function LogStream({
  label,
  lines,
  timeZone,
  locale,
  follow: followProp,
  defaultFollow = true,
  onFollowChange,
  defaultWrap = false,
  height = 320,
  labels,
  className,
  style,
  ref,
  ...props
}: LogStreamProps) {
  const id = React.useId()
  const text = {
    ...logStreamLabels,
    ...useLabels<LogStreamLabels>('logStream'),
    ...labels,
  }
  const levels = { ...logStreamLabels.levels, ...text.levels }
  const [followState, setFollowState] = React.useState(defaultFollow)
  const follow = followProp ?? followState
  const setFollow = (next: boolean) => {
    if (next === follow) return
    if (followProp === undefined) setFollowState(next)
    onFollowChange?.(next)
  }
  const [wrap, setWrap] = React.useState(defaultWrap)
  const [query, setQuery] = React.useState('')
  // Lines are held by id, so a log that drops its oldest lines keeps the current
  // line and the count of new ones right.
  const [activeId, setActiveId] = React.useState<string>()
  // The newest line when following paused, to count the lines that arrived since.
  const [pausedAfter, setPausedAfter] = React.useState<string>()
  const viewport = React.useRef<HTMLDivElement>(null)
  const lastTop = React.useRef(0)
  const indexById = React.useMemo(
    () => new Map(lines.map((line, index) => [line.id, index])),
    [lines],
  )
  const active = activeId === undefined ? undefined : indexById.get(activeId)
  const setActive = (index: number | undefined) =>
    setActiveId(index === undefined ? undefined : lines[index]?.id)
  const newest = lines.at(-1)
  const timeFormat = dateFormat(locale, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
    hourCycle: 'h23',
  })
  const zone = timeZone
    ? zoneName(timeZone, locale, Number(newest?.time ?? 0))
    : undefined
  const matches = React.useMemo(() => {
    const lower = query.trim().toLowerCase()
    if (!lower) return []
    const found: number[] = []
    lines.forEach((line, index) => {
      if (plain(line.message).toLowerCase().includes(lower)) found.push(index)
    })
    return found
  }, [lines, query])
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: lines.length,
    getScrollElement: () => viewport.current,
    estimateSize: () => 20,
    getItemKey: (index) => lines[index].id,
    overscan: 8,
    initialRect: {
      height: typeof height === 'number' ? height : 320,
      width: 0,
    },
  })
  const scrollTo = (index: number, align: 'auto' | 'end' = 'auto') =>
    virtualizer.scrollToIndex(index, { align })
  // Following keeps the newest line in view as lines arrive.
  React.useLayoutEffect(() => {
    if (follow && lines.length) scrollTo(lines.length - 1, 'end')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [follow, newest?.id])
  React.useEffect(() => {
    setPausedAfter(follow ? undefined : (at) => at ?? newest?.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [follow])
  // Scrolling up pauses following and scrolling down to the end resumes it. The
  // direction tells a person's scroll from following's own, which only goes down.
  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const element = event.currentTarget
    const top = element.scrollTop
    const atEnd = element.scrollHeight - top - element.clientHeight < 4
    if (follow && top < lastTop.current - 1 && !atEnd) setFollow(false)
    else if (!follow && top > lastTop.current && atEnd) setFollow(true)
    lastTop.current = top
  }
  const lineText = (line: LogLine) =>
    [
      line.time === undefined ? '' : timeFormat.format(new Date(line.time)),
      line.level ? levels[line.level] : '',
      line.source ?? '',
      plain(line.message),
    ]
      .filter(Boolean)
      .join(' ')
  const goTo = (index: number) => {
    const next = Math.min(lines.length - 1, Math.max(0, index))
    if (next < 0) return
    setActive(next)
    scrollTo(next)
    if (next < lines.length - 1) setFollow(false)
  }
  const page = () =>
    Math.max(1, Math.floor((viewport.current?.clientHeight ?? 320) / 20) - 1)
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!lines.length) return
    // Without a current line, the arrows start from the last line in view.
    const element = viewport.current
    const current =
      active ??
      (element &&
        virtualizer.getVirtualItemForOffset(
          element.scrollTop + element.clientHeight - 1,
        )?.index) ??
      lines.length - 1
    const keys: Record<string, number | undefined> = {
      ArrowDown: active === undefined ? current : current + 1,
      ArrowUp: active === undefined ? current : current - 1,
      PageDown: current + page(),
      PageUp: current - page(),
      Home: 0,
      End: lines.length - 1,
    }
    if (event.key === 'Escape' && active !== undefined) {
      event.preventDefault()
      setActive(undefined)
      return
    }
    if (
      (event.metaKey || event.ctrlKey) &&
      event.key.toLowerCase() === 'c' &&
      active !== undefined &&
      !window.getSelection()?.toString()
    ) {
      event.preventDefault()
      void navigator.clipboard?.writeText(lineText(lines[active]))
      return
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    goTo(next)
    if (event.key === 'End') setFollow(true)
  }
  const nextMatch = (backward: boolean) => {
    if (!matches.length) return
    const from = active ?? (backward ? lines.length : -1)
    const found = backward
      ? [...matches].reverse().find((index) => index < from)
      : matches.find((index) => index > from)
    goTo(found ?? (backward ? matches.at(-1)! : matches[0]))
  }
  const newCount =
    pausedAfter === undefined
      ? 0
      : lines.length - 1 - (indexById.get(pausedAfter) ?? -1)
  const items = virtualizer.getVirtualItems()
  return (
    <section
      {...props}
      ref={ref}
      className={cx('surf-log-stream', className)}
      data-height={height === 'fill' ? 'fill' : undefined}
      aria-label={label}
      style={style}
    >
      <div className='surf-log-stream-toolbar'>
        <Input
          type='search'
          size='small'
          aria-label={text.search}
          placeholder={text.search}
          aria-describedby={`${id}-matches`}
          wrapperClassName='surf-log-stream-search'
          leadingIcon={<Icon name='search' />}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            nextMatch(event.shiftKey)
          }}
        />
        <span
          className='surf-log-stream-count'
          id={`${id}-matches`}
          role='status'
        >
          {query.trim() ? text.matches(matches.length) : ''}
        </span>
        {zone && (
          <span className='surf-log-stream-zone'>{text.timeZone(zone)}</span>
        )}
        <Toggle size='small' pressed={wrap} onPressedChange={setWrap}>
          {text.wrap}
        </Toggle>
        <Toggle
          size='small'
          pressed={follow}
          onPressedChange={(pressed) => setFollow(pressed)}
        >
          {text.follow}
        </Toggle>
        <CopyButton
          size='small'
          variant='outline'
          value={() => (active === undefined ? '' : lineText(lines[active]))}
          disabled={active === undefined}
          labels={{ copy: text.copyLine }}
        />
      </div>
      <div className='surf-log-stream-frame'>
        <div
          ref={viewport}
          className='surf-log-stream-viewport'
          role='log'
          aria-live='off'
          aria-label={label}
          aria-describedby={`${id}-keys`}
          tabIndex={0}
          data-wrap={wrap ? '' : undefined}
          style={typeof height === 'number' ? { blockSize: height } : undefined}
          onScroll={onScroll}
          onKeyDown={onKeyDown}
        >
          {lines.length === 0 ? (
            <p className='surf-log-stream-empty'>{text.empty}</p>
          ) : (
            <div
              className='surf-log-stream-lines'
              style={{ blockSize: virtualizer.getTotalSize() }}
            >
              {items.map((item) => {
                const line = lines[item.index]
                return (
                  <div
                    key={item.key}
                    ref={virtualizer.measureElement}
                    data-index={item.index}
                    className='surf-log-stream-line'
                    data-active={active === item.index ? '' : undefined}
                    style={{ transform: `translateY(${item.start}px)` }}
                    onClick={() => setActive(item.index)}
                  >
                    {line.time !== undefined && (
                      <time
                        className='surf-log-stream-time'
                        dateTime={new Date(line.time).toISOString()}
                      >
                        {timeFormat.format(new Date(line.time))}
                      </time>
                    )}
                    {line.level && (
                      <span
                        className='surf-log-stream-level'
                        data-level={line.level}
                      >
                        <StatusDot tone={levelTones[line.level]} />
                        {levels[line.level]}
                      </span>
                    )}
                    {line.source && (
                      <span className='surf-log-stream-source'>
                        {line.source}
                      </span>
                    )}
                    <span className='surf-log-stream-message'>
                      {highlight(ansiRuns(line.message), query.trim(), line.id)}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
        {!follow && newCount > 0 && (
          <Button
            size='small'
            className='surf-log-stream-latest'
            onClick={() => {
              setFollow(true)
              viewport.current?.focus()
            }}
          >
            {text.newLines(newCount)}
          </Button>
        )}
      </div>
      <p className='surf-log-stream-help' id={`${id}-keys`}>
        {text.keyboardHelp}
      </p>
      <p className='surf-log-stream-readout' role='status' aria-live='polite'>
        {active === undefined
          ? ''
          : text.line(active + 1, lines.length, lineText(lines[active]))}
      </p>
    </section>
  )
}
