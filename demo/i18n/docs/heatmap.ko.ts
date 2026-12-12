import type { DocKo } from './types'
export const doc: DocKo = {
  usage:
    '요일과 시각별 요청, 호스트와 시간별 부하, 시간에 따른 지연 시간 분포처럼 측정 하나를 두 차원에 걸쳐 보여 주세요. 칸마다 한 색조의 단계이며, 척도의 가장 낮은 값은 옅은 끝, 가장 높은 값은 진한 끝이고 범례가 양 끝 값을 씁니다. 빈 값은 0이 아니라 빈 칸이며 범례에 이름이 나옵니다. 격자가 숫자로 읽을 만큼 작으면 showValues를 켜고, 아니면 읽기 영역과 칸마다의 글이 값을 알려 줍니다. 히트맵 여럿을 견주면 min과 max를 주어 척도를 맞추세요.',
  avoid: [
    '값 몇 개를 정확히 비교할 때는 Heatmap을 쓰지 마세요. BarList나 Table을 쓰세요. 색 단계는 대략으로 읽힙니다.',
    '정상과 중단 같은 상태에는 Heatmap을 쓰지 마세요. 상태에 이름을 붙이는 StateTimeline을 쓰세요.',
    '지난주 대비 변화처럼 부호 있는 측정을 한 색조로 칠하지 마세요. 히트맵의 척도는 한 방향입니다.',
  ],
  keyboard:
    'Heatmap은 role grid인 표이고 Tab 정지점은 하나입니다. 화살표 키는 칸 사이를 옮기고, Home과 End는 줄의 양 끝으로, Ctrl과 함께 누르면 첫 칸과 마지막 칸으로 갑니다. 칸마다 줄, 열, 값을 읽습니다. labelEvery번째가 아닌 열 이름은 보조 기술을 위해 남습니다.',
  props: {
    'title / description': '히트맵의 이름 / 제목 아래 한 줄',
    columns: '읽기 전용 {id, label}[]: 시각처럼 가로로 놓일 구간',
    rows: '읽기 전용 {id, label, values}[]: 열마다 값 하나, 값이 없으면 null',
    'min / max':
      '척도의 옅은 끝과 진한 끝이 나타내는 값. 견주는 히트맵끼리 같게 주세요',
    'unit / formatValue / locale':
      '값 뒤의 단위. 로케일대로 띄우거나 붙입니다 / 값을 쓰는 함수 / Intl 숫자 locale',
    showValues: '칸마다 값을 씁니다',
    labelEvery: '축에 n번째 열마다 이름을 씁니다',
    '--surf-chart-scale-low / --surf-chart-scale-high':
      '토큰: 척도의 옅은 끝과 진한 끝. 히트맵이나 그 위의 어느 요소에든 주세요',
    labels: 'scale, noData, inspectHint, keyboardHelp',
  },
}
