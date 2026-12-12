import type { DocKo } from './types'
export const doc: DocKo = {
  usage:
    "모니터링 화면의 데이터 패널을 한 격자에 두세요. Dashboard.Root는 20rem 패널이 들어가는 만큼 열을 두고, 폰에서는 한 열입니다. Dashboard.Panel은 카드 한 장에 제목, 정보 버튼 뒤의 설명(선택), 제목 바로 뒤에 놓는 내용용 컨트롤(항목을 묶는 방식 같은), 머리글 끝의 동작, 데이터 상태를 담습니다. 첫 데이터가 오기 전에는 자리표시자를, 실패하면 다시 시도가 있는 메시지를, 기간이 비면 문장을 보여 줍니다. 새로고침하는 동안에는 내용을 그대로 두고 제목 옆에 스피너를 띄웁니다. 새로 고치는 패널은 그 사이에도 refreshing={false}를 주어 스피너 자리를 지키게 하면, 뒤의 툴바가 움직이지 않습니다. 보조 패널은 collapsible로 제목과 요약 한 줄로 접고, 방문이 바뀌어도 기억하게 할 수 있습니다. 접힌 패널은 제 높이를 지키므로 더 높은 패널 옆에서는 줄의 나머지가 빈 채로 남습니다. 촘촘한 대시보드는 SizeProvider size='small' density='compact'로 감싸세요. 패널 간격과 안쪽 여백이 12px이 되고, 제목은 label 역할을 쓰며, 안의 차트와 표도 compact가 됩니다.",
  avoid: [
    '새로고침하는 동안 패널을 비우지 마세요. 마지막 값을 두고 refreshing을 주세요.',
    '페이지의 다른 구획을 패널에 넣지 마세요. 모든 블록이 카드인 곳은 대시보드뿐입니다.',
    '촘촘한 차트에 패널 제목을 되풀이하지 마세요. 차트 제목은 보조 기술에만 남습니다.',
  ],
  keyboard:
    '패널마다 제목이 이름인 묶음이고, 불러오거나 새로고침하는 동안 busy입니다. 정보 버튼은 설명을 팝오버로 열고 Escape가 닫습니다. 다시 시도와 머리글 동작은 보통 버튼입니다. 다시 시도로 오류가 사라져 버튼이 없어지면 포커스는 패널 제목으로 옮겨 갑니다. 접을 수 있는 패널의 제목은 펼침 여부를 알리는 버튼이고, Enter나 Space로 접고 펼칩니다.',
  props: {
    'Root.label':
      '대시보드를 "클러스터 개요"처럼 페이지의 영역으로 이름 붙입니다',
    'Root.columns':
      '넓은 화면에서 보일 최대 열 수. 그만큼으로 짠 줄이 비율을 지킵니다',
    'Root.timeZone / locale':
      '모든 패널이 시각을 적을 IANA 시간대와 로케일. 시각 뒤에 시간대 이름을 붙입니다',
    'Root style --surf-dashboard-panel-min-width':
      '격자가 열을 하나 줄이기 전까지 패널의 가장 좁은 폭',
    'Panel.title / level':
      '제목과 제목 레벨. 잘린 제목은 마우스를 올리면 전체가 보입니다',
    'Panel.description':
      '패널이 보여 주는 것과 재는 방법. 정보 버튼 뒤에 둡니다',
    'Panel.state':
      'ready | loading | error | empty | stale. stale은 새로고침에 실패했다는 주의와 다시 시도 아래에 마지막 내용을 둡니다',
    'Panel.placeholderHeight':
      '로딩 자리표시자의 높이. 내용만큼 잡아 두면 아래 패널이 밀리지 않습니다',
    'Panel.refreshing':
      '내용을 두고 제목 옆에 스피너를 띄우며 패널을 busy로 표시합니다. 빼지 않고 false를 주면 새로고침 사이에도 스피너 자리를 지킵니다',
    'Panel.onRetry / message':
      '오류 메시지의 다시 시도 버튼 / 오류나 빈 상태 문장',
    'Panel.updatedAt':
      '값을 받아 온 시각. 오래된 패널이 이 시각을 적어서 마지막 값이 얼마나 오래됐는지 알 수 있습니다',
    'Panel.toolbar':
      '항목을 묶는 방식처럼 패널 내용에 작용하는 컨트롤. 제목 바로 뒤에 놓이고, 좁은 패널에서는 다음 줄로 내려가며, 접힌 패널에서는 숨습니다',
    'Panel.actions': '머리글 끝의 컨트롤',
    'Panel.span': '1 | 2 | 3 | full: 들어가는 곳에서 차지할 열. 폰에서는 하나',
    'Panel.collapsible':
      '제목이 패널을 제목 줄로 접는 버튼이 됩니다. 접힌 패널은 내용을 렌더링하지 않습니다',
    'Panel.open / defaultOpen / onOpenChange':
      '접을 수 있는 패널이 열려 있는지. 제어하거나 맡겨 둡니다',
    'Panel.persist': '방문이 바뀌어도 열림 여부를 기억할 localStorage 키',
    'Panel.summary':
      '접힌 패널이 제목 뒤에 남기는 말, 가장 나쁜 값 같은 것. 좁은 줄에서는 잘립니다',
    'Panel.labels':
      'about(title), loading, refreshing, error, stale, staleSince(time), retry, empty',
  },
}
