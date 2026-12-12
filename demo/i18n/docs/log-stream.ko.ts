import type { DocKo } from './types'
export const doc: DocKo = {
  usage:
    "실행, 파드, 서비스의 로그를 쓰이는 대로 보여 주세요. 줄마다 도구 막대가 이름을 쓴 시간대의 시각, 점과 낱말로 쓴 수준, 출처, 메시지를 읽고, 메시지 안의 ANSI 색은 상태 잉크로 그립니다. 로그는 새 줄을 따라가고, 위로 스크롤하면 멈추며, 그동안 들어온 줄 수를 버튼이 셉니다. 검색은 맞는 곳을 강조하고 Enter로 차례로 옮겨 가며, 줄 바꿈을 켜면 옆으로 스크롤하는 대신 줄을 접습니다. 보이는 줄만 그리므로 수만 줄도 빠릅니다. 높이를 정하는 패널 안에서는 height='fill'을 주세요.",
  avoid: [
    '출력 몇 줄에는 LogStream을 쓰지 마세요. CodeBlock을 쓰세요.',
    '배포나 장애처럼 사람이 다루는 구조화된 사건에는 LogStream을 쓰지 마세요. Timeline이나 Table을 쓰세요.',
    '줄마다 알리지 마세요. 로그는 라이브 영역이 아니며, 멈춘 동안 새 줄 수를 보여 줍니다.',
  ],
  keyboard:
    '로그는 도구 막대 다음의 Tab 정지점 하나입니다. 위아래 화살표는 현재 줄을, Page Up과 Page Down은 한 화면씩 옮기고, Home은 첫 줄로, End는 마지막 줄로 가서 다시 새 줄을 따라갑니다. 선택한 글이 없을 때 Ctrl이나 Cmd와 C는 줄 복사처럼 현재 줄을 복사합니다. 검색에서 Enter는 다음 결과로, Shift와 Enter는 이전 결과로 갑니다. 현재 줄은 번호와 함께 알립니다.',
  props: {
    label: '로그의 이름',
    lines:
      '읽기 전용 {id, time?, level?, source?, message}[]. level은 trace, debug, info, notice, warn, error, fatal 중 하나이고, message 안의 ANSI 색 코드는 그려집니다',
    'timeZone / locale':
      '시각을 쓸 IANA 시간대. 도구 막대에 이름이 나옵니다 / Intl 날짜 locale',
    'follow / defaultFollow / onFollowChange':
      '마지막 줄을 보이게 둡니다. 위로 스크롤하면 멈추고 끝까지 스크롤하면 다시 따라갑니다',
    defaultWrap: '긴 줄을 옆으로 스크롤하는 대신 접습니다',
    height: '로그의 높이(px) 또는 fill',
    labels:
      'search, matches(count), wrap, follow, newLines(count), copyLine, timeZone(zone), keyboardHelp, empty, line(index, total, text), levels',
  },
}
