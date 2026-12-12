import type { DocKo } from './types'
export const doc: DocKo = {
  usage:
    '실행이나 호스트처럼 사람들이 훑고 비교하는 레코드가 수천 개라서 Table로 모든 줄을 그리기 어려울 때 쓰세요. 줄이 스크롤되는 동안 머리글은 남고, 보이는 줄만 그리며, 셀마다 열 너비 안에 한 줄로 두고 넘치면 말줄임표로 끝냅니다. 열 너비는 머리글 끝의 선을 끌거나, 선에 초점을 두고 화살표 키로 바꿉니다. 두 번 누르면 열의 원래 너비로 돌아갑니다. 너비를 남기려면 onColumnWidthsChange로 저장하세요. 마지막 열은 남은 자리를 차지합니다. 정렬, 필터, 선택은 제품이 맡습니다. 보여 줄 순서와 집합으로 줄을 넘기고, 머리글에는 Table.SortHeader를 두세요.',
  avoid: [
    '줄이 수십 개라면 DataGrid를 쓰지 마세요. 글을 줄바꿈하고 높이가 필요 없는 Table을 쓰세요.',
    '줄마다 꼭 닿아야 하는 작업을 키보드로 닿을 길 없이 두지 마세요. 첫 열에 버튼을 두거나, 줄을 SplitPane에서 여세요.',
    '스크롤되는 페이지 안에서 그리드의 높이를 정하지 않은 채 두지 마세요. 높이를 주거나, 높이를 정하는 패널 안에서 fill을 주세요.',
  ],
  keyboard:
    '줄은 하나의 Tab 정지점으로 화살표 키와 Page Up, Page Down으로 스크롤됩니다. 열 너비 조절 손잡이는 머리글 안의 Tab 정지점이며, 왼쪽과 오른쪽 화살표는 열을 16px씩, Shift와 함께면 64px씩 바꾸고, Home과 End는 가장 좁은 너비와 가장 넓은 너비로 둡니다. 보조 기술은 줄마다 전체 중 몇 번째인지 읽습니다.',
  props: {
    label: '그리드의 이름',
    columns:
      '읽기 전용 {id, header, cell(row, index), label?, width?, minWidth?, maxWidth?, numeric?, align?, resizable?}[]',
    'rows / getRowId': '보여 줄 순서대로의 줄과 줄마다의 id',
    height: '그리드의 높이(px) 또는 fill',
    'columnWidths / defaultColumnWidths / onColumnWidthsChange':
      '사람들이 정한 너비. 열 id별 px',
    density: 'Table.Root와 같습니다',
    variant: 'lined | grid: 줄 사이, 또는 줄과 열 사이에 선을 긋습니다',
    stickyColumn: '그리드가 옆으로 스크롤되는 동안 첫 열을 제자리에 둡니다',
    labels: 'resize(column)',
  },
}
