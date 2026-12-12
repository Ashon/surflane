import type { DocKo } from './types'
export const doc: DocKo = {
  usage:
    '이름 일부를 입력해 페이지, 레코드, 작업으로 바로 가게 하세요. 대화상자는 트리거와, 화면 어디서나 ⌘K나 Ctrl+K로 열립니다. 다만 필드에 입력하는 중이거나 다른 모달 뒤에서는 열리지 않습니다. 항목마다 레이블, 설명, 그룹, 배지, 키워드를 찾고, 결과를 그룹 아래에 두고, 결과 수를 알리며, 대화상자가 닫히고 초점이 돌아온 뒤 고른 항목으로 onSelect를 실행합니다. 비활성 항목도 목록에 남아 있어 사람들이 그 항목이 있다는 것을 압니다. 다른 단축키는 같은 규칙을 지키는 useShortcut으로 걸고, 항목의 단축키는 shortcut으로 옆에 적으세요.',
  avoid: [
    'CommandDialog를 페이지로 가는 유일한 길로 두지 마세요. 내비게이션은 그대로 두고 대화상자는 빠른 길로 쓰세요.',
    '항목을 수백 개 넘게 넣지 마세요. 서버에서 찾아 결과를 넘기세요.',
    '⌘L, ⌘F, Ctrl+A처럼 브라우저나 텍스트 필드가 쓰는 단축키를 가져가지 마세요.',
  ],
  keyboard:
    '⌘K나 Ctrl+K로 엽니다. 다만 초점이 텍스트 필드에 있거나, 입력기가 조합 중이거나, 다른 모달이 열려 있으면 열리지 않습니다. 초점은 검색 필드에서 시작하고, 위아래 화살표로 결과를 옮기고, Enter로 고르며, Escape로 닫으면 초점이 돌아옵니다. 결과 수는 바뀔 때마다 읽습니다.',
  props: {
    'title / description': '대화상자의 이름과 설명',
    items:
      '읽기 전용 {id, label, description?, group?, badge?, keywords?, shortcut?, disabled?}[]',
    onSelect: '대화상자가 닫히고 초점이 돌아온 뒤 고른 항목으로 실행합니다',
    'open / defaultOpen / onOpenChange': '대화상자가 열려 있는지',
    shortcut: '여는 키. Kbd가 쓰는 이름으로 적고, 없으면 false',
    trigger: '트리거 버튼의 내용. 트리거가 없으면 false',
    filter: '(item, query) => boolean',
    labels:
      'trigger, search, placeholder, results(count), resultCount, resultList, empty, close, choose, open, dismiss',
    'useShortcut(keys, onKey, {enabled, whileEditing, whileModal})':
      '같은 규칙으로 단축키를 겁니다',
  },
}
