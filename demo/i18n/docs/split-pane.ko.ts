import type { DocKo } from './types'
export const doc: DocKo = {
  usage:
    '목록과 그 목록에서 연 항목, 표와 실행 로그처럼 두 칸을 페이지 흐름 안에 나란히 두세요. 한 칸은 크기를 지키고 다른 칸이 나머지를 차지합니다. 두 칸 사이의 선은 끌거나 화살표 키로 옮기고, collapsible을 주면 Enter로 크기를 지키는 칸을 숨기고 다시 보여 줍니다. 칸마다 영역이므로 안의 컴포넌트는 칸 너비에 맞춰 놓입니다. 40rem보다 좁은 컨테이너에서는 두 칸이 위아래로 쌓이고 선은 빠집니다. 칸마다 따로 스크롤하려면 분할에 높이를 주세요.',
  avoid: [
    '항목 하나 편집처럼 페이지 위에서 잠깐 하는 일에는 SplitPane을 쓰지 마세요. Sheet를 쓰세요.',
    '한 칸 안에 분할을 두 번 넘게 겹치지 마세요. 세 칸 이상은 Dashboard나 탭이 읽기 쉽습니다.',
    '사람들이 다시 찾는 화면이라면 크기를 상태에만 두지 마세요. onSizeChange로 저장하세요.',
  ],
  keyboard:
    '구분선은 두 칸 사이의 Tab 정지점 하나입니다. 선을 가로지르는 화살표 키는 크기를 지키는 칸을 16px씩, Shift와 함께면 64px씩 늘리고 줄입니다. Home은 가장 작은 크기로, End는 가장 큰 크기로 둡니다. collapsible이면 Enter는 선을 두 번 누를 때처럼 그 칸을 숨기고 다시 보여 줍니다. 구분선은 레이블과 크기(px)를 읽습니다.',
  props: {
    label: '크기를 지키는 칸의 이름. 구분선이 읽습니다',
    children: '두 칸. 읽는 순서대로',
    orientation: 'horizontal은 나란히, vertical은 위아래이며 높이가 필요합니다',
    sized: '크기를 지키는 칸: start, 또는 검사 패널처럼 end',
    'size / defaultSize / onSizeChange': '크기를 지키는 칸의 크기(px)',
    'min / max': '크기를 지키는 칸의 가장 작은 크기와 가장 큰 크기(px)',
    minRest: '다른 칸의 가장 작은 크기(px)',
    'collapsible / collapsed / defaultCollapsed / onCollapsedChange':
      'Enter와 두 번 누르기로 크기를 지키는 칸을 숨기고 다시 보여 줍니다',
  },
}
