import type { DocKo } from './types'
export const doc: DocKo = {
  usage:
    '여러 대상의 상태가 시간에 따라 어떻게 바뀌었는지 보여 주세요. 호스트의 정상·저하·중단이나 서비스의 배포와 장애 같은 것입니다. 줄마다 한 시간 축 위의 띠이고, 구간은 그 상태의 상태 색으로 칠하며, 범례가 모든 상태의 이름을 써서 색만으로 읽는 구간이 없습니다. 어떤 구간도 덮지 않는 시간은 띠의 빈 곳이며, 상태가 아니라 데이터 없음입니다. 줄이 범위 안에서 시작하거나 끝나면 from과 to로 범위를 주고, 시각이 어떤 시간대에 속하면 차트처럼 timeZone을 주세요. 구간을 살피면 줄, 상태, 시각, 길이를 읽고, 데이터 표에는 모든 구간이 나옵니다.',
  avoid: [
    '시간에 따른 측정값에는 StateTimeline을 쓰지 마세요. LineChart나 AreaChart를 쓰고 한도는 기준선으로 그리세요.',
    '실행 단계를 차례로 보여 줄 때는 StateTimeline을 쓰지 마세요. 사건을 글과 함께 늘어놓는 Timeline을 쓰세요.',
    '상태가 아닌 분류에 상태 톤을 쓰지 마세요. 상태 색은 어디서나 성공, 주의, 위험을 뜻합니다.',
  ],
  keyboard:
    '타임라인은 Tab 정지점 하나이며, 키보드 도움말이 붙은 application입니다. 위아래 화살표는 줄 사이를, 왼쪽·오른쪽 화살표는 한 줄의 구간을 차례로 옮기고, Home과 End는 첫 구간과 마지막 구간으로 갑니다. Escape는 살피기를 멈춥니다. 읽기 영역이 구간을 알립니다. 데이터 표 보기 아래의 표에 같은 구간이 글로 나옵니다.',
  props: {
    'title / description': '타임라인의 이름 / 제목 아래 한 줄',
    rows: '읽기 전용 {id, label, segments: {from, to, state}[]}[]. from과 to는 ms 단위 시각이나 Date이고, 어떤 구간도 덮지 않는 시간은 데이터가 없습니다',
    states:
      '{[key]: {label, tone}}: 상태마다의 이름과 보여 줄 상태(success, caution, danger, info, neutral, progress). 범례에 이 순서로 나옵니다',
    'from / to': '축이 보여 줄 범위',
    'timeZone / locale':
      '시각을 읽을 IANA 시간대. 차트의 시간 축처럼 읽고 축에 이름을 씁니다 / Intl 날짜 locale',
    labels:
      '타임라인이 보여 주거나 알리는 텍스트: states, time, keyboardHelp, inspectHint, values(title), viewTable, table(title), row, state, from, to, duration',
  },
}
