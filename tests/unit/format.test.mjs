// The number formatting every screen shares: locale, sign, precision and missing values.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  bitRateScale,
  byteScale,
  formatBitRate,
  formatBytes,
  formatCurrency,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  missingValue,
  withUnit,
} from '@surflane/ui'

test('numbers follow the locale', () => {
  assert.equal(formatNumber(1234.5, { locale: 'en-US' }), '1,234.5')
  assert.equal(formatNumber(1234.5, { locale: 'de-DE' }), '1.234,5')
})

test('a missing value reads as missing, and zero is a value', () => {
  assert.equal(missingValue, '—')
  for (const value of [null, undefined, Number.NaN, Infinity])
    assert.equal(formatNumber(value), missingValue)
  assert.equal(formatNumber(undefined, { missing: 'n/a' }), 'n/a')
  assert.equal(formatNumber(0, { locale: 'en-US' }), '0')
})

test('signed values mark gains and losses, and zero stays unsigned', () => {
  assert.equal(formatPercent(0.05, { signed: true, locale: 'en-US' }), '+5%')
  assert.equal(
    formatPercent(-0.05, { signed: true, locale: 'en-US' }),
    '\u22125%',
  )
  assert.equal(formatNumber(0, { signed: true, locale: 'en-US' }), '0')
})

test('precision takes an exact count or a range', () => {
  assert.equal(formatNumber(3.14159, { precision: 2, locale: 'en-US' }), '3.14')
  assert.equal(formatNumber(2, { precision: [0, 2], locale: 'en-US' }), '2')
  assert.equal(formatPercent(0.123, { locale: 'en-US' }), '12.3%')
})

test('compact figures shorten by the locale’s own units', () => {
  assert.equal(formatNumber(1200, { compact: true, locale: 'en-US' }), '1.2K')
  assert.equal(formatNumber(12000, { compact: true, locale: 'ko-KR' }), '1.2만')
})

test('currency places its symbol by locale', () => {
  assert.equal(formatCurrency(1200, 'KRW', { locale: 'ko-KR' }), '₩1,200')
  assert.equal(formatCurrency(12.5, 'USD', { locale: 'en-US' }), '$12.50')
})

test('bytes take the prefix that fits, written as the locale writes a unit', () => {
  assert.equal(formatBytes(0, { locale: 'en-US' }), '0 B')
  assert.equal(formatBytes(512, { locale: 'en-US' }), '512 B')
  assert.equal(formatBytes(1.5 * 2 ** 30, { locale: 'en-US' }), '1.5 GiB')
  assert.equal(formatBytes(1.5 * 2 ** 30, { locale: 'ko-KR' }), '1.5GiB')
  assert.equal(formatBytes(1.5 * 2 ** 30, { locale: 'de-DE' }), '1,5 GiB')
  assert.equal(formatBytes(1.5e9, { locale: 'en-US', base: 'si' }), '1.5 GB')
  assert.equal(formatBytes(-2048, { locale: 'en-US' }), '−2 KiB')
  // Rounding up to the next prefix writes it with that prefix.
  assert.equal(formatBytes(1023.97 * 1024, { locale: 'en-US' }), '1 MiB')
  assert.equal(formatBytes(null), missingValue)
})

test('a scale keeps one prefix down a column or an axis', () => {
  assert.deepEqual(byteScale(3e9), { unit: 'GiB', factor: 2 ** 30 })
  assert.deepEqual(byteScale(3e9, { base: 'si' }), { unit: 'GB', factor: 1e9 })
  assert.deepEqual(byteScale(null), { unit: 'B', factor: 1 })
  const unit = byteScale(3e9)
  assert.equal(formatBytes(5e8, { locale: 'en-US', unit }), '0.5 GiB')
  assert.deepEqual(bitRateScale(1.2e8), { unit: 'Mb/s', factor: 1e6 })
  assert.equal(formatBitRate(1.2e8, { locale: 'en-US' }), '120 Mb/s')
  assert.equal(formatBitRate(800, { locale: 'ko-KR' }), '800b/s')
})

test('durations show the units that fit, rounded to the last one shown', () => {
  const en = (ms, options) =>
    formatDuration(ms, { locale: 'en-US', ...options })
  assert.equal(en(0), '0s')
  assert.equal(en(0.4), '400μs')
  assert.equal(en(2.5), '2.5ms')
  assert.equal(en(850), '850ms')
  assert.equal(en(999.7), '1s')
  assert.equal(en(12_400), '12.4s')
  assert.equal(en(59_970), '1m')
  assert.equal(en(5_023_000), '1h 24m')
  assert.equal(en(5_023_000, { units: 3 }), '1h 23m 43s')
  assert.equal(en(5_023_000, { style: 'long' }), '1 hour, 24 minutes')
  assert.equal(en(3_599_999), '1h')
  assert.equal(en(-90_000), '−1m 30s')
  assert.equal(formatDuration(5_023_000, { locale: 'ko-KR' }), '1시간 24분')
  assert.equal(formatDuration(undefined), missingValue)
})

test('relative times count from now, which a server render passes', () => {
  const now = Date.UTC(2026, 11, 12, 10, 42)
  const en = (ms) => formatRelativeTime(ms, { locale: 'en-US', now })
  assert.equal(en(now - 3000), 'now')
  assert.equal(en(now - 3 * 60_000), '3 minutes ago')
  assert.equal(en(now + 2 * 3_600_000), 'in 2 hours')
  assert.equal(en(new Date(now - 86_400_000)), 'yesterday')
  assert.equal(
    formatRelativeTime(now - 3 * 60_000, { locale: 'ko-KR', now }),
    '3분 전',
  )
  assert.equal(formatRelativeTime(Number.NaN), missingValue)
})

test('a date and time names the zone it is written in', () => {
  const at = Date.UTC(2026, 11, 12, 10, 42)
  assert.equal(
    formatDateTime(at, { locale: 'en-US', timeZone: 'UTC' }),
    'Dec 12, 2026, 10:42 AM UTC',
  )
  assert.equal(
    formatDateTime(at, {
      locale: 'en-US',
      timeZone: 'Asia/Seoul',
      show: 'time',
    }),
    '7:42 PM GMT+9',
  )
  assert.equal(
    formatDateTime(at, { locale: 'en-US', timeZone: 'UTC', show: 'date' }),
    'Dec 12, 2026',
  )
  assert.equal(formatDateTime(null), missingValue)
})

test('a unit attaches or follows a space as each language writes it', () => {
  assert.equal(withUnit('45', '%'), '45%')
  assert.equal(withUnit('20', '°C'), '20°C')
  assert.equal(withUnit('1,200', '원'), '1,200원')
  assert.equal(withUnit('12', 'ms'), '12 ms')
  assert.equal(withUnit('12', ''), '12')
})
