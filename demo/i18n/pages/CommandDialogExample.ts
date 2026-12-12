import type { Locale } from '../../i18n'

const en = {
  title: 'Go to',
  trigger: 'Go to…',
  search: 'Search runs and actions',
  placeholder: 'Run, model or action…',
  recentRuns: 'Recent runs',
  actionsGroup: 'Actions',
  nothingChosen: 'Nothing chosen yet.',
  chose: (label: string) => `Chose “${label}”.`,
  runs: [
    { label: 'llm-7b pretrain', description: 'Running on dgx-001, step 3,199' },
    { label: 'llm-7b eval', description: 'Finished 2 hours ago' },
    { label: 'vision-base finetune', description: 'Queued behind 2 runs' },
  ],
  actions: [
    {
      label: 'New run',
      description: 'Start a run from a template',
      shortcut: ['mod', 'enter'],
      disabled: false,
    },
    {
      label: 'Stop all runs',
      description: 'Needs the operator role',
      shortcut: undefined,
      disabled: true,
    },
  ] as {
    label: string
    description: string
    shortcut?: string[]
    disabled: boolean
  }[],
}
export const text: Record<Locale, typeof en> = {
  en,
  ko: {
    title: '이동',
    trigger: '이동…',
    search: '실행과 작업 검색',
    placeholder: '실행, 모델, 작업…',
    recentRuns: '최근 실행',
    actionsGroup: '작업',
    nothingChosen: '아직 고른 것이 없습니다.',
    chose: (label) => `“${label}”을(를) 골랐습니다.`,
    runs: [
      {
        label: 'llm-7b pretrain',
        description: 'dgx-001에서 실행 중, 3,199단계',
      },
      { label: 'llm-7b eval', description: '2시간 전 끝남' },
      { label: 'vision-base finetune', description: '실행 2개 뒤에서 대기 중' },
    ],
    actions: [
      {
        label: '새 실행',
        description: '템플릿으로 실행을 시작합니다',
        shortcut: ['mod', 'enter'],
        disabled: false,
      },
      {
        label: '모든 실행 중지',
        description: '운영자 역할이 필요합니다',
        shortcut: undefined,
        disabled: true,
      },
    ],
  },
}
