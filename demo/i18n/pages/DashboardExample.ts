import type { Locale } from '../../i18n'

const en = {
  dashboardTime: 'Dashboard time',
  overview: 'Cluster overview',
  gpu: 'GPU temperature',
  gpuDescription:
    'The hottest GPU on each node, measured every 30 minutes. 85°C is the limit.',
  disk: 'Free disk',
  diskSummary: 'dgx-001 24 GiB, below the limit',
  diskByNode: 'Free disk by node',
  tokens: 'Tokens by project',
  tokensDescription: 'Prompt and completion tokens this week.',
  order: 'Order',
  orders: [
    ['most', 'Most'],
    ['name', 'A–Z'],
  ] as ['most' | 'name', string][],
  jobs: 'Failed jobs',
  latency: 'Request latency',
  belowLimit: 'Below 30 GiB',
  noFailures: 'No failed jobs in this range.',
  offline: 'The metrics service did not answer.',
  time: 'Time',
  limit: 'Limit',
  latencyDescription:
    'p95 of inference requests every 30 minutes. Pointing at a time shows it on the GPU chart too; drag across either chart to zoom both.',
  zoomed: (from: string, to: string) => `Showing ${from}–${to} UTC.`,
  showDay: 'Show the whole day',
  stateLabel: 'Panel states',
  states: {
    ready: 'Ready',
    loading: 'Loading',
    refreshing: 'Refreshing',
    stale: 'Refresh failed',
    error: 'Error',
  },
}
export const text: Record<Locale, typeof en> = {
  en,
  ko: {
    dashboardTime: '대시보드 시간',
    overview: '클러스터 개요',
    gpu: 'GPU 온도',
    gpuDescription:
      '노드마다 가장 뜨거운 GPU를 30분마다 잰 값입니다. 85°C가 한계입니다.',
    disk: '남은 디스크',
    diskSummary: 'dgx-001 24GiB, 한계 미만',
    diskByNode: '노드별 남은 디스크',
    tokens: '프로젝트별 토큰',
    tokensDescription: '이번 주 프롬프트와 응답 토큰입니다.',
    order: '순서',
    orders: [
      ['most', '많은 순'],
      ['name', '이름순'],
    ],
    jobs: '실패한 작업',
    latency: '요청 지연 시간',
    belowLimit: '30GiB 미만',
    noFailures: '이 기간에 실패한 작업이 없습니다.',
    offline: '지표 서비스가 응답하지 않았습니다.',
    time: '시간',
    limit: '한계',
    latencyDescription:
      '추론 요청의 p95를 30분마다 잰 값입니다. 한 시각을 가리키면 GPU 차트에도 같은 시각이 보이고, 어느 차트에서든 끌어서 고르면 두 차트가 함께 확대됩니다.',
    zoomed: (from: string, to: string) => `${from}–${to} UTC를 보고 있습니다.`,
    showDay: '하루 전체 보기',
    stateLabel: '패널 상태',
    states: {
      ready: '준비됨',
      loading: '불러오는 중',
      refreshing: '새로고침 중',
      stale: '새로고침 실패',
      error: '오류',
    },
  },
}
