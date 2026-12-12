/** Number formatting shared by every screen: one place decides the locale, the sign and
 * the precision of values, money, percentages and compact figures. Pass `locale` when
 * rendering on the server, so the client formats the same text. */
export type NumberFormatOptions = {
  /** A BCP 47 locale such as 'ko-KR'. Defaults to the runtime's. */
  locale?: string | string[]
  /** Digits after the decimal point: an exact count, or a [minimum, maximum] range. */
  precision?: number | readonly [number, number]
  /** Shows + before gains and − before losses. Zero stays unsigned. */
  signed?: boolean
  /** Shortens large values: 1.2K and 3.4M, or 1.2만 in Korean. */
  compact?: boolean
  /** Text for a missing value: null, undefined or a non-finite number. */
  missing?: string
}
/** The default text for a missing value. Zero is a value; missing is not. */
export const missingValue = '—'

const cache = new Map<string, Intl.NumberFormat>()
function formatter(
  locale: string | string[] | undefined,
  options: Intl.NumberFormatOptions,
) {
  const key = JSON.stringify([locale ?? null, options])
  let format = cache.get(key)
  if (!format) {
    format = new Intl.NumberFormat(locale, options)
    cache.set(key, format)
  }
  return format
}
function digits(precision: NumberFormatOptions['precision']) {
  if (precision === undefined) return {}
  const [minimumFractionDigits, maximumFractionDigits] =
    typeof precision === 'number' ? [precision, precision] : precision
  return { minimumFractionDigits, maximumFractionDigits }
}
function format(
  value: number | null | undefined,
  base: Intl.NumberFormatOptions,
  {
    locale,
    precision,
    signed,
    compact,
    missing = missingValue,
  }: NumberFormatOptions,
) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return missing
  const parts = formatter(locale, {
    ...base,
    ...(compact ? { notation: 'compact' as const } : {}),
    ...(signed ? { signDisplay: 'exceptZero' as const } : {}),
    ...digits(precision),
  }).formatToParts(value)
  // Intl writes a hyphen-minus; the minus sign is as wide as + in tabular figures,
  // so signed columns line up.
  return parts
    .map((part) => (part.type === 'minusSign' ? '\u2212' : part.value))
    .join('')
}

/** A plain number: 1,234.5. */
export function formatNumber(
  value: number | null | undefined,
  options: NumberFormatOptions = {},
) {
  return format(value, {}, options)
}
/** An amount of money in an ISO 4217 currency: ₩1,200 or $12.50. The currency sets the
 * default precision. */
export function formatCurrency(
  value: number | null | undefined,
  currency: string,
  options: NumberFormatOptions = {},
) {
  return format(value, { style: 'currency', currency }, options)
}
/** A ratio as a percentage: 0.032 is 3.2%. Up to one decimal place unless `precision`
 * says otherwise. */
export function formatPercent(
  value: number | null | undefined,
  options: NumberFormatOptions = {},
) {
  return format(value, { style: 'percent' }, { precision: [0, 1], ...options })
}

// Units ------------------------------------------------------------------------------

/** How a quantity's prefixes step: by 1024 (KiB, MiB) or by 1000 (kB, MB). */
export type UnitBase = 'iec' | 'si'
export type UnitFormatOptions = Omit<NumberFormatOptions, 'compact'>
const bytePrefixes = ['', 'K', 'M', 'G', 'T', 'P', 'E']
/** One prefix for a value, or for a whole axis given its largest value: what to divide
 * by, and the symbol to write after the quotient. */
export type UnitScale = { unit: string; factor: number }
function scale(
  value: number | null | undefined,
  step: number,
  symbol: (index: number) => string,
): UnitScale {
  const size =
    typeof value === 'number' && Number.isFinite(value) ? Math.abs(value) : 0
  let index = 0
  while (index < bytePrefixes.length - 1 && size >= step ** (index + 1)) index++
  // 1023.96 KiB would round up to 1,024 KiB: write it as 1 MiB instead.
  if (
    index < bytePrefixes.length - 1 &&
    Math.round((size / step ** index) * 10) / 10 >= step
  )
    index++
  return { unit: symbol(index), factor: step ** index }
}
const byteSymbol = (base: UnitBase) => (index: number) =>
  index === 0
    ? 'B'
    : base === 'iec'
      ? `${bytePrefixes[index]}iB`
      : `${index === 1 ? 'k' : bytePrefixes[index]}B`
const bitRateSymbol = (index: number) =>
  `${index === 0 ? '' : index === 1 ? 'k' : bytePrefixes[index]}b/s`
/** The prefix for an amount of bytes: KiB, MiB and GiB by default, or kB, MB and GB when
 * `base` is 'si'. Give it an axis's largest value so every tick shares one prefix. */
export function byteScale(
  value: number | null | undefined,
  { base = 'iec' }: { base?: UnitBase } = {},
): UnitScale {
  return scale(value, base === 'iec' ? 1024 : 1000, byteSymbol(base))
}
/** The prefix for a rate in bits per second: b/s, kb/s, Mb/s, Gb/s. */
export function bitRateScale(value: number | null | undefined): UnitScale {
  return scale(value, 1000, bitRateSymbol)
}
// Formats a quotient with a symbol, placing and spacing the symbol as the locale writes
// a unit: 1.5 GiB in English, 1.5GiB in Korean, 1,5 GiB in German.
function withSymbol(
  value: number,
  { unit, factor }: UnitScale,
  intlUnit: string,
  { locale, precision, signed }: UnitFormatOptions,
) {
  const parts = formatter(locale, {
    style: 'unit',
    unit: intlUnit,
    ...(signed ? { signDisplay: 'exceptZero' as const } : {}),
    ...digits(precision ?? (factor === 1 ? 0 : [0, 1])),
  }).formatToParts(value / factor)
  return parts
    .map((part) =>
      part.type === 'unit'
        ? unit
        : part.type === 'minusSign'
          ? '−'
          : part.value,
    )
    .join('')
}
/** An amount of bytes with the prefix that fits it: 512 B, 1.5 GiB, or 1.5 GB when `base`
 * is 'si'. Pass `unit` from byteScale to keep one prefix down a column. */
export function formatBytes(
  value: number | null | undefined,
  {
    base = 'iec',
    unit,
    missing = missingValue,
    ...options
  }: UnitFormatOptions & { base?: UnitBase; unit?: UnitScale } = {},
) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return missing
  return withSymbol(value, unit ?? byteScale(value, { base }), 'byte', options)
}
/** A rate in bits per second with the prefix that fits it: 120 Mb/s. */
export function formatBitRate(
  value: number | null | undefined,
  {
    unit,
    missing = missingValue,
    ...options
  }: UnitFormatOptions & { unit?: UnitScale } = {},
) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return missing
  return withSymbol(
    value,
    unit ?? bitRateScale(value),
    'bit-per-second',
    options,
  )
}

// Time -------------------------------------------------------------------------------

const durationUnits = [
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
  ['second', 1000],
] as const
const lists = new Map<string, Intl.ListFormat>()
function list(
  locale: string | string[] | undefined,
  style: Intl.ListFormatStyle,
) {
  const key = JSON.stringify([locale ?? null, style])
  let format = lists.get(key)
  if (!format) {
    format = new Intl.ListFormat(locale, { type: 'unit', style })
    lists.set(key, format)
  }
  return format
}
export type DurationFormatOptions = {
  locale?: string | string[]
  /** 1h 23m (narrow, the default), 1 hr, 23 min (short) or 1 hour, 23 minutes (long). */
  style?: 'narrow' | 'short' | 'long'
  /** How many units a duration of a minute or more shows, largest first. Defaults to 2. */
  units?: number
  missing?: string
}
/** A length of time in milliseconds, in the units that fit it: 850ms, 12.4s, 1h 23m,
 * 3d 4h. Under a minute it shows one unit with up to one decimal; from a minute up, the
 * largest `units` units, rounded to the last. */
export function formatDuration(
  value: number | null | undefined,
  {
    locale,
    style = 'narrow',
    units = 2,
    missing = missingValue,
  }: DurationFormatOptions = {},
) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return missing
  const sign = value < 0 ? '−' : ''
  const size = Math.abs(value)
  const unit = (
    name: string,
    amount: number,
    precision: NumberFormatOptions['precision'],
  ) =>
    formatter(locale, {
      style: 'unit',
      unit: name,
      unitDisplay: style,
      ...digits(precision),
    }).format(amount)
  // Each step compares the rounded amount, so 999.7ms reads 1s and 59.97s reads 1m.
  if (size === 0) return unit('second', 0, 0)
  if (size < 0.9995) return sign + unit('microsecond', size * 1000, 0)
  if (size < 999.5)
    return sign + unit('millisecond', size, size < 9.95 ? [0, 1] : 0)
  if (size < 59_950) return sign + unit('second', size / 1000, [0, 1])
  let rest = Math.max(size, 60_000),
    first = 0,
    last = 0
  // Rounding to the last unit can carry into a larger one (59m 59.6s is 1h), which
  // moves the units shown; a second pass settles it.
  for (let pass = 0; pass < 2; pass++) {
    first = durationUnits.findIndex(([, ms]) => rest >= ms)
    last = Math.min(first + Math.max(1, units) - 1, durationUnits.length - 1)
    rest = Math.round(rest / durationUnits[last][1]) * durationUnits[last][1]
  }
  const shown: string[] = []
  for (let index = first; index <= last; index++) {
    const [name, ms] = durationUnits[index]
    const amount = Math.floor(rest / ms)
    rest -= amount * ms
    if (amount > 0 || shown.length === 0) shown.push(unit(name, amount, 0))
  }
  return sign + list(locale, style).format(shown)
}
const relativeSteps = [
  ['year', 365 * 86_400_000],
  ['month', 30 * 86_400_000],
  ['week', 7 * 86_400_000],
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
  ['second', 1000],
] as const
export type RelativeTimeFormatOptions = {
  locale?: string | string[]
  /** The time to measure from. Pass it when rendering on the server, so the client
   * renders the same text; it defaults to the current time. */
  now?: Date | number
  /** 3 minutes ago (long, the default), 3 min. ago (short) or 3m ago (narrow). */
  style?: Intl.RelativeTimeFormatStyle
  missing?: string
}
/** How long before or after now a time is, in the largest whole unit: now, 3 minutes ago,
 * in 2 hours, yesterday. Under ten seconds reads as now. */
export function formatRelativeTime(
  value: Date | number | null | undefined,
  {
    locale,
    now = Date.now(),
    style = 'long',
    missing = missingValue,
  }: RelativeTimeFormatOptions = {},
) {
  const time = value instanceof Date ? value.getTime() : value
  if (typeof time !== 'number' || !Number.isFinite(time)) return missing
  const difference = time - (now instanceof Date ? now.getTime() : now)
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style })
  if (Math.abs(difference) < 10_000) return format.format(0, 'second')
  const [name, ms] =
    relativeSteps.find(([, ms]) => Math.abs(difference) >= ms) ??
    relativeSteps[relativeSteps.length - 1]
  return format.format(Math.round(difference / ms), name)
}
export type DateTimeFormatOptions = {
  locale?: string | string[]
  /** An IANA time zone such as 'UTC' or 'Asia/Seoul'. Pass it on the server and the
   * client, so both render the same text. Defaults to the runtime's. */
  timeZone?: string
  /** What to show: the date and time (the default), the date, or the time. */
  show?: 'datetime' | 'date' | 'time'
  /** Adds seconds to the time. */
  seconds?: boolean
  /** Names the zone after the time: 10:42 UTC. On by default when `timeZone` is set. */
  zone?: boolean
  missing?: string
}
/** A point in time in the reader's locale and a named time zone: Oct 17, 2026, 10:42 AM
 * UTC. */
export function formatDateTime(
  value: Date | number | null | undefined,
  {
    locale,
    timeZone,
    show = 'datetime',
    seconds = false,
    zone = timeZone !== undefined,
    missing = missingValue,
  }: DateTimeFormatOptions = {},
) {
  const time = value instanceof Date ? value.getTime() : value
  if (typeof time !== 'number' || !Number.isFinite(time)) return missing
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    ...(show !== 'time'
      ? { year: 'numeric', month: 'short', day: 'numeric' }
      : {}),
    ...(show !== 'date'
      ? {
          hour: 'numeric',
          minute: '2-digit',
          ...(seconds ? { second: '2-digit' } : {}),
          ...(zone ? { timeZoneName: 'short' } : {}),
        }
      : {}),
  }).format(time)
}
/** Writes a value and its unit as one string: symbols and Korean units attach to the
 * number (45%, 20°C, 1,200원); other units follow a space (12 ms, 3 GiB). */
export function withUnit(value: string, unit: string) {
  if (!unit) return value
  return /^[%‰°′″\u3131-\u318E\uAC00-\uD7A3]/.test(unit)
    ? `${value}${unit}`
    : `${value} ${unit}`
}
