import type { Locale } from '../../i18n'

const en = {
  hosts: 'Hosts',
  open: (host: string) => `Open ${host}`,
  openShort: 'Open',
  state: 'State',
  gpus: 'GPUs',
  memory: 'Memory',
  zone: 'Zone',
  states: { up: 'Up', degraded: 'Degraded', down: 'Down' },
  hint: 'Drag the line between the panes, or focus it and use the arrow keys; Enter hides the host list and shows it again.',
}
export const text: Record<Locale, typeof en> = {
  en,
  ko: {
    hosts: '호스트',
    open: (host) => `${host} 열기`,
    openShort: '열기',
    state: '상태',
    gpus: 'GPU',
    memory: '메모리',
    zone: '구역',
    states: { up: '정상', degraded: '저하', down: '중단' },
    hint: '두 칸 사이의 선을 끌거나, 선에 초점을 두고 화살표 키를 쓰세요. Enter는 호스트 목록을 숨기고 다시 보여 줍니다.',
  },
}
