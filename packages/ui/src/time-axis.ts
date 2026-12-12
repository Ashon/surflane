// Time axes: ticks on round times in the runtime's zone or a named one, and the
// formats that label them. Charts and the timelines that read alongside them share
// these, so their axes step and read alike.
export const MINUTE = 60_000,
  HOUR = 60 * MINUTE,
  DAY = 24 * HOUR
export type TimeUnit = 'minute' | 'hour' | 'day' | 'month' | 'year'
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
export function timeTicks(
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
export function wallTime(ms: number, timeZone: string) {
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
export function fromWallTime(wall: number, timeZone: string) {
  const guess = wall - (wallTime(wall, timeZone) - wall)
  return wall - (wallTime(guess, timeZone) - guess)
}
/** timeTicks on a named zone's calendar: the same steps, on round times there. */
export function zonedTimeTicks(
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
export function zoneName(
  timeZone: string,
  locale: string | undefined,
  at: number,
) {
  return (
    dateFormat(locale, { timeZone, timeZoneName: 'short' })
      .formatToParts(at)
      .find((part) => part.type === 'timeZoneName')?.value ?? timeZone
  )
}
let measureCanvas: HTMLCanvasElement | undefined
/** How wide a tick label draws, in the font it draws in. */
export function textWidth(text: string, font: string) {
  measureCanvas ??= document.createElement('canvas')
  const context = measureCanvas.getContext('2d')
  if (!context) return text.length * 7.5
  context.font = font
  return context.measureText(text).width
}
/** The gap Recharts keeps between tick labels. */
export const TICK_GAP = 24
// Building an Intl.DateTimeFormat costs far more than using one, and a time axis
// tries several units on every data change; each locale and shape is built once.
const dateFormats = new Map<string, Intl.DateTimeFormat>()
export function dateFormat(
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
/** The format a tick of this unit is written in. */
export function timeFormatFor(
  unit: TimeUnit,
  locale: string | undefined,
  timeZone: string | undefined,
) {
  return dateFormat(locale, {
    timeZone,
    ...(unit === 'minute' || unit === 'hour'
      ? { hour: 'numeric', minute: '2-digit' }
      : unit === 'day'
        ? { month: 'short', day: 'numeric' }
        : unit === 'month'
          ? { month: 'short', year: 'numeric' }
          : { year: 'numeric' }),
  })
}
/** The date and time a zone's calendar reads, as a Date whose UTC fields hold them;
 * without a zone, the runtime's. */
export function wallDate(ms: number, timeZone?: string) {
  return timeZone
    ? new Date(wallTime(ms, timeZone))
    : new Date(ms - new Date(ms).getTimezoneOffset() * MINUTE)
}
/** Labels for ticks of a unit: within a day they name hours, and one at midnight
 * names the day instead. */
export function timeTickLabel(
  unit: TimeUnit,
  locale: string | undefined,
  timeZone: string | undefined,
) {
  const tickFormat = timeFormatFor(unit, locale, timeZone)
  const dayFormat = dateFormat(locale, {
    timeZone,
    month: 'short',
    day: 'numeric',
  })
  const subDay = unit === 'minute' || unit === 'hour'
  return (value: unknown) => {
    const date = new Date(Number(value)),
      clock = wallDate(date.getTime(), timeZone)
    return subDay && clock.getUTCHours() === 0 && clock.getUTCMinutes() === 0
      ? dayFormat.format(date)
      : tickFormat.format(date)
  }
}
