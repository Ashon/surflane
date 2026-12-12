import type { Locale } from '../../i18n'

const en = {
  hosts: 'Host status',
  hostsDescription:
    'Each host over October 17, 2026, in UTC. dgx-002 was down for its driver update.',
  states: {
    up: 'Up',
    degraded: 'Degraded',
    down: 'Down',
    maintenance: 'Maintenance',
  },
  requests: 'Requests by hour',
  requestsDescription:
    'Inference requests in an average week, by weekday and hour in UTC.',
  weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  showValues: 'Show values',
}
export const text: Record<Locale, typeof en> = {
  en,
  ko: {
    hosts: '호스트 상태',
    hostsDescription:
      '2026년 10월 17일 하루 동안 호스트마다의 상태입니다(UTC). dgx-002는 드라이버를 업데이트하느라 내려가 있었습니다.',
    states: {
      up: '정상',
      degraded: '저하',
      down: '중단',
      maintenance: '점검',
    },
    requests: '시간대별 요청',
    requestsDescription:
      '평균적인 한 주의 추론 요청을 요일과 시각(UTC)별로 센 값입니다.',
    weekdays: ['월', '화', '수', '목', '금', '토', '일'],
    showValues: '값 보기',
  },
}
