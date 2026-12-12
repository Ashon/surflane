import { useEffect, useState } from 'react'
import { ChoiceLabel, Stack, Switch } from '@surflane/ui'
import { LogStream, type LogLine } from '@surflane/ui/log-stream'
import { useLocale } from './i18n'
import { text } from './i18n/pages/LogStreamExample'

const start = Date.UTC(2026, 9, 17, 2, 0)
const sources = ['api', 'scheduler', 'worker-1', 'worker-2']
// A day of a training job's log, the same on every load: mostly info, some debug,
// a warning every few dozen lines and the odd error, with ANSI colors in a few.
function line(index: number): LogLine {
  const level =
    index % 97 === 41
      ? 'error'
      : index % 23 === 7
        ? 'warn'
        : index % 5 === 0
          ? 'debug'
          : 'info'
  const step = 1200 + index
  const loss = (2.4 * Math.exp(-index / 900) + 0.18).toFixed(4)
  const message =
    level === 'error'
      ? `\x1b[31mcheckpoint upload failed\x1b[0m: s3://runs/llm-7b/step-${step}.pt: connection reset by peer (attempt 1 of 3)`
      : level === 'warn'
        ? `gradient norm 14.2 above clip 10.0 at step ${step}; clipped`
        : level === 'debug'
          ? `dataloader prefetch queue 7/8, shard ${index % 64}`
          : index % 50 === 0
            ? `\x1b[32m✓\x1b[0m saved checkpoint step-${step} (\x1b[1m3.1 GiB\x1b[0m) in 4.2s`
            : `step ${step} loss ${loss} lr 3.0e-4 tokens/s 18,420`
  return {
    id: `l${index}`,
    time: start + index * 1370,
    level,
    source: sources[index % sources.length],
    message,
  }
}
const initial = Array.from({ length: 2000 }, (_, index) => line(index))
export function LogStreamExample() {
  const { locale } = useLocale()
  const t = text[locale]
  const [lines, setLines] = useState(initial)
  const [live, setLive] = useState(false)
  // While live, a line arrives about twice a second, as a running job writes.
  useEffect(() => {
    if (!live) return
    const timer = window.setInterval(
      () => setLines((current) => [...current, line(current.length)]),
      500,
    )
    return () => window.clearInterval(timer)
  }, [live])
  return (
    <Stack gap={4}>
      <ChoiceLabel
        control={
          <Switch.Root checked={live} onCheckedChange={setLive}>
            <Switch.Thumb />
          </Switch.Root>
        }
      >
        {t.live}
      </ChoiceLabel>
      <LogStream
        label={t.label}
        lines={lines}
        timeZone='UTC'
        locale={locale === 'ko' ? 'ko-KR' : 'en-US'}
        height={360}
      />
    </Stack>
  )
}
