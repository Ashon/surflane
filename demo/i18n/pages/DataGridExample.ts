import type { Locale } from '../../i18n'

const en = {
  label: 'Training runs',
  run: 'Run',
  state: 'State',
  owner: 'Owner',
  gpuHours: 'GPU hours',
  started: 'Started (UTC)',
  note: 'Note',
  states: {
    running: 'Running',
    succeeded: 'Succeeded',
    failed: 'Failed',
    queued: 'Queued',
  },
}
export const text: Record<Locale, typeof en> = {
  en,
  ko: {
    label: '학습 실행',
    run: '실행',
    state: '상태',
    owner: '담당',
    gpuHours: 'GPU 시간',
    started: '시작(UTC)',
    note: '메모',
    states: {
      running: '실행 중',
      succeeded: '성공',
      failed: '실패',
      queued: '대기',
    },
  },
}
