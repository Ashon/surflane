import type { Locale } from '../../i18n'

// Bilingual samples, the same on both pages, so a reader compares the two languages
// line by line. Each template row is [English, Korean]; each term is [English,
// Korean, the Korean word it replaces].
export const templateSamples = [
  ['Restart service', '서비스 다시 시작'],
  ['Deploying checkout-api…', 'checkout-api 배포 중…'],
  [
    'Deployed checkout-api to production.',
    'checkout-api를 프로덕션에 배포했습니다.',
  ],
  [
    "Couldn't deploy checkout-api. The image tag v2.4.1 doesn't exist. Check the tag and deploy again.",
    'checkout-api를 배포하지 못했습니다. 이미지 태그 v2.4.1이 없습니다. 태그를 확인하고 다시 배포하세요.',
  ],
  [
    'Restarted 9 of 12 services. 3 failed; retry them from the list.',
    '서비스 12개 중 9개를 다시 시작했습니다. 실패한 3개는 목록에서 다시 시도하세요.',
  ],
  [
    "You can't change billing. Ask a workspace owner for access.",
    '결제 설정을 바꿀 권한이 없습니다. 워크스페이스 소유자에게 권한을 요청하세요.',
  ],
  [
    'Showing values from 10:42. Reconnecting…',
    '10:42 기준 값입니다. 다시 연결하는 중…',
  ],
  [
    "Delete checkout-api? Its 4 deployments and their logs are deleted too, and this can't be undone. [Delete service]",
    'checkout-api를 삭제할까요? 배포 4개와 로그도 함께 삭제되며 되돌릴 수 없습니다. [서비스 삭제]',
  ],
  [
    'Type checkout-api to delete it for all 6 members of Payments.',
    'Payments 팀원 6명 모두에게서 삭제하려면 checkout-api를 입력하세요.',
  ],
  ['Archived 3 runs. [Undo]', '실행 3개를 보관했습니다. [실행 취소]'],
  [
    'No services yet. Create one to deploy it.',
    '아직 서비스가 없습니다. 서비스를 만들어 배포하세요.',
  ],
  [
    'No services match "billing". Clear the filter to see all services.',
    '"billing"과 일치하는 서비스가 없습니다. 필터를 지워 전체 서비스를 확인하세요.',
  ],
  [
    "— in a dense cell; Not set for a setting no one chose; Not available when the source can't report it",
    '밀집된 칸에는 —, 아무도 정하지 않은 설정에는 설정 안 됨, 출처가 알려 주지 못하는 값에는 없음',
  ],
  ['Notify owners when a run fails', '실행이 실패하면 담당자에게 알림'],
  ['e.g. checkout-api', '예: checkout-api'],
] as const
export const glossaryTerms = [
  ['Retry', '다시 시도', '재시도'],
  ['Load, Loading', '불러오기, 불러오는 중', '로드'],
  ['Refresh', '새로고침', '새로 고침'],
  ['Label', '레이블', '라벨'],
  ['Upload', '업로드', '올리기'],
  ['Remove', '제거', '빼기'],
  ['Delete', '삭제', '제거'],
  ['Archive', '보관', '삭제'],
  ['Deploy', '배포', '릴리스'],
  ['Release', '릴리스', '배포'],
  ['Run', '실행', '작업'],
  ['Job', '작업', '실행'],
  ['Cancel', '취소', '중지'],
  ['Stop', '중지', '취소'],
  ['Copied', '복사됨', '복사함'],
] as const

const en = {
  principles: [
    [
      'Use one term for each thing.',
      'An action, state, or object keeps its name on every screen, so two words never seem to mean two things.',
    ],
    [
      'Lead with the outcome, then the next step.',
      'Readers act on the first words they see, so keep error codes and internal terms in details.',
    ],
    [
      'Translate whole sentences.',
      'Word order and plurals differ by language, so never build a sentence from fragments.',
    ],
    [
      "Format values in the reader's locale and time zone.",
      'Pass both to Intl explicitly, with the same values on the server and the client, so the first render matches.',
    ],
  ],
  sections: {
    writing: 'Interface text',
    templates: 'Copy templates',
    glossary: 'Terms',
    formatting: 'Numbers, dates, and time zones',
    direction: 'Language and direction',
    labels: 'Component labels',
  },
  writingTableLabel: 'Interface writing examples',
  writingTableCaption: 'The same complete sentences in English and Korean',
  writingColumns: ['Context', 'English', 'Korean sample', 'Check'],
  copyExamples: [
    { context: 'Action', review: 'The specific action and object' },
    { context: 'Progress', review: 'Not described as done' },
    { context: 'Empty result', review: 'No data told apart from no matches' },
    {
      context: 'Permission',
      review: 'The cause and a path the reader can take',
    },
    {
      context: 'Partial failure',
      review: 'The scope and the next step, not mistaken for success',
    },
  ],
  writingErrorBefore:
    'A recoverable error names the cause and the fix, and keeps what the reader entered. Report success only when the work is done. ',
  writingErrorLink: 'Accessibility',
  writingErrorAfter: ' covers where results stay and how they are announced.',
  writingKorean:
    'Korean copy describes with -합니다 and instructs with -하세요, attaches a counter to its numeral (검사 2개), and avoids translationese such as -에 대한 and -을 통해.',
  templatesIntro:
    "Most of a console's text is states, errors and confirmations, written by whoever builds the screen. Start from these. Brackets mark a button.",
  templatesLabel: 'Copy templates',
  templatesCaption: 'A template for each situation, in English and Korean',
  templateColumns: ['Situation', 'English', 'Korean'],
  templates: [
    'Action: a verb and its object',
    'In progress: an ellipsis, never past tense',
    'Done: past tense, once the work is done',
    'Failure: what failed, why, and the next step',
    'Partial: the count, the failures, the way on',
    'Permission: who can grant it',
    'Stale: the time of the values shown',
    'Destructive: the object, what goes with it, whether it can be undone, and a button that names the action',
    'Affects others: type the name, and say who',
    'Reversible: act, then offer undo, instead of a confirmation',
    'Empty on first use: what to create',
    'Empty after a filter: the filter, and how to clear it',
    'Missing value: zero is a value; missing is not',
    'Setting: name the on state',
    'Placeholder: an example, never the label',
  ],
  glossaryIntro:
    "One word for each concept, in both languages. The last column is the word that drifts in, or that means something else: don't use it for this concept.",
  glossaryLabel: 'Interface terms',
  glossaryCaption:
    'The English and Korean word for each concept, and the word not to use',
  glossaryColumns: ['Concept', 'English', 'Korean', 'Not'],
  glossary: [
    'Try a failed action again',
    'Fetch data to show',
    'Fetch the latest values again',
    'The name a control shows',
    'Send a file',
    'Take out of a list, keeping the data',
    'Destroy data for good',
    'Put out of sight, restorable',
    'Put a build into an environment',
    'Publish a version',
    'One execution of a job',
    'What runs, defined once',
    "Stop what hasn't started, or close a dialog",
    'Halt what is running',
    'Put on the clipboard',
  ],
  formattingIntro:
    "The locale sets number and date formats, and the time zone sets an instant's local time. Change both below, and compare the times around a DST change with the UTC source. Currency stays USD.",
  formattingLocaleLabel: 'Formatting locale',
  localeEnglish: 'English / United States',
  localeKorean: 'Korean / South Korea',
  displayTimeZoneLabel: 'Display time zone',
  sourceInstantLabel: 'Source instant (UTC)',
  instantBeforeSpringDst: 'Before spring DST change',
  instantAfterSpringDst: 'After spring DST change',
  instantFirstAutumn: 'First autumn 01:30',
  instantSecondAutumn: 'Second autumn 01:30',
  runCountLabel: 'Recorded run count',
  localizedFormatPreview: 'Localized format preview',
  sourceNoteBefore: 'Source: ',
  sourceNoteAfter:
    '. The relative time uses a fixed reference, not the current time.',
  formattingRules:
    "Validate invalid dates, NaN, and unsupported locales at the data boundary, and treat them as errors. Don't show zero or the current time for a missing value. Never parse a display string back into a value. Write a unit the locale's way: English spaces it from the number, as in 1.5 GiB, and Korean attaches it, as in 1.5GiB; bytes count in powers of 1024 and bit rates in powers of 1000.",
  codeLabel: 'Locale-aware formatting',
  directionIntro:
    'lang sets the language, and dir sets the reading direction. Isolate names that readers enter with dir="auto", and Latin identifiers with bdi dir="ltr". The RTL preview checks layout only.',
  rtlPreview: 'RTL preview',
  resourceNameLabel: 'Resource name preview',
  resourceNameDescription:
    'Try a long name, Korean or Arabic text, or text that looks like HTML. It shows as text and is never sent.',
  mixedDirectionPreview: 'Mixed direction preview',
  previewProject: 'Project:',
  untitledPreview: 'Untitled preview',
  previewResourceId: 'Resource ID:',
  truncationNote:
    "Wrap text instead of truncating it, and use start and end spacing. Where like items keep one height, such as the last message on each card of a collection, Text lines={2} clamps it, and the whole text shows where the item opens. Don't hide names, amounts, or identifiers behind an ellipsis in errors and confirmations.",
  ecma402: 'ECMA-402 — Intl formatting',
  w3cLanguage: 'W3C — Language declarations',
  w3cDirection: 'W3C — Text direction',
  labelsIntro:
    "Components write some text of their own: the names of close and copy buttons, the announcements of an upload, a chart's data table. Translate it once for the app with LabelsProvider, instead of on every instance. KoreanLabels from @surflane/ui/labels-ko writes all of it in Korean.",
  labelsCodeLabel: 'Translating component labels',
  labelsOrder:
    "A component's own props win over the provider's labels, and those over the component's English defaults. A provider inside another changes the groups it names and keeps the rest.",
  labelsServer:
    'KoreanLabels takes no functions, so a Server Component can render it. Breadcrumbs and Spinner render on the server and take their names as props.',
}
export const text: Record<Locale, typeof en> = {
  en,
  ko: {
    principles: [
      [
        '하나에는 용어 하나만 쓰세요.',
        '동작, 상태, 대상의 이름이 모든 화면에서 같아야 두 단어가 서로 다른 것처럼 보이지 않습니다.',
      ],
      [
        '결과를 먼저, 다음 단계를 이어서 쓰세요.',
        '읽는 사람은 첫머리를 보고 움직이므로 오류 코드와 내부 용어는 세부 정보에 두세요.',
      ],
      [
        '문장 단위로 번역하세요.',
        '어순과 복수 표현은 언어마다 다르므로 조각을 이어 문장을 만들지 마세요.',
      ],
      [
        '값은 사용자의 로케일과 시간대로 표시하세요.',
        '첫 렌더링이 일치하도록 서버와 클라이언트 모두 Intl에 둘을 명시해 전달하세요.',
      ],
    ],
    sections: {
      writing: '인터페이스 문구',
      templates: '문구 템플릿',
      glossary: '용어',
      formatting: '숫자, 날짜, 시간대',
      direction: '언어와 방향',
      labels: '컴포넌트 레이블',
    },
    writingTableLabel: '인터페이스 문구 예시',
    writingTableCaption: '영어와 한국어로 쓴 같은 완전한 문장',
    writingColumns: ['상황', '영어', '한국어 예시', '확인할 것'],
    copyExamples: [
      { context: '동작', review: '구체적인 동작과 대상' },
      { context: '진행 중', review: '완료처럼 쓰지 않음' },
      { context: '빈 결과', review: '데이터 없음과 결과 없음의 구분' },
      { context: '권한', review: '원인과 사용자가 할 수 있는 방법' },
      { context: '부분 실패', review: '범위와 다음 단계, 성공으로 오해 없음' },
    ],
    writingErrorBefore:
      '복구할 수 있는 오류는 원인과 해결 방법을 알리고 입력값을 유지합니다. 성공은 작업이 실제로 끝났을 때만 알리세요. 결과를 어디에 남기고 어떻게 알릴지는 ',
    writingErrorLink: '접근성',
    writingErrorAfter: '에서 다룹니다.',
    writingKorean:
      '한국어 문구는 설명에 -합니다, 안내에 -하세요를 쓰고, 단위는 숫자에 붙이며(검사 2개), -에 대한이나 -을 통해 같은 번역투를 피합니다.',
    templatesIntro:
      '콘솔 문구는 대부분 상태, 오류, 확인이고, 화면을 만드는 사람이 씁니다. 이 틀에서 시작하세요. 대괄호는 버튼입니다.',
    templatesLabel: '문구 템플릿',
    templatesCaption: '상황마다 영어와 한국어로 쓴 템플릿',
    templateColumns: ['상황', '영어', '한국어'],
    templates: [
      '동작: 동사와 대상',
      '진행 중: 말줄임표, 과거형은 쓰지 않음',
      '완료: 작업이 끝난 뒤 과거형',
      '실패: 무엇이, 왜 실패했고 다음에 할 일',
      '일부 실패: 개수, 실패한 것, 이어 갈 방법',
      '권한: 누가 권한을 줄 수 있는지',
      '오래된 값: 보이는 값의 시각',
      '삭제: 대상, 함께 사라지는 것, 되돌릴 수 있는지, 동작을 말하는 버튼',
      '다른 사람에게 영향: 이름 입력과 영향받는 사람',
      '되돌릴 수 있음: 확인 대신 실행하고 실행 취소 제공',
      '처음 빈 상태: 무엇을 만들지',
      '필터 후 빈 상태: 필터와 지우는 방법',
      '빈 값: 0은 값이고 빈 값은 값이 아님',
      '설정: 켜진 상태를 말함',
      '플레이스홀더: 레이블이 아닌 예시',
    ],
    glossaryIntro:
      '개념마다 두 언어에서 한 단어만 씁니다. 마지막 열은 섞여 들어오거나 뜻이 다른 단어이니 이 개념에는 쓰지 마세요.',
    glossaryLabel: '인터페이스 용어',
    glossaryCaption: '개념마다 쓰는 영어와 한국어 단어, 쓰지 않는 단어',
    glossaryColumns: ['개념', '영어', '한국어', '쓰지 않음'],
    glossary: [
      '실패한 동작을 다시 함',
      '보여 줄 데이터를 가져옴',
      '최신 값을 다시 가져옴',
      '컨트롤에 보이는 이름',
      '파일을 보냄',
      '목록에서 빼되 데이터는 남김',
      '데이터를 완전히 없앰',
      '안 보이게 두되 되살릴 수 있음',
      '빌드를 환경에 올림',
      '버전을 공개함',
      '작업을 한 번 실행한 것',
      '실행되는 것, 한 번 정의함',
      '시작 전인 것을 멈추거나 대화상자를 닫음',
      '실행 중인 것을 멈춤',
      '클립보드에 넣음',
    ],
    formattingIntro:
      '로케일은 숫자와 날짜 형식을, 시간대는 순간의 현지 시각을 정합니다. 아래에서 둘을 바꾸고 DST 변경 전후 시각을 UTC 원본과 비교해 보세요. 통화는 USD로 고정입니다.',
    formattingLocaleLabel: '표기 로케일',
    localeEnglish: '영어 / 미국',
    localeKorean: '한국어 / 대한민국',
    displayTimeZoneLabel: '표시 시간대',
    sourceInstantLabel: '원본 순간 (UTC)',
    instantBeforeSpringDst: '봄 DST 변경 전',
    instantAfterSpringDst: '봄 DST 변경 후',
    instantFirstAutumn: '가을 첫 번째 01:30',
    instantSecondAutumn: '가을 두 번째 01:30',
    runCountLabel: '기록된 실행 수',
    localizedFormatPreview: '현지화된 표기 미리보기',
    sourceNoteBefore: '원본: ',
    sourceNoteAfter: '. 상대 시간은 현재 시각이 아닌 고정된 기준을 씁니다.',
    formattingRules:
      '잘못된 날짜, NaN, 지원하지 않는 로케일은 데이터 경계에서 검증하고 오류로 처리하세요. 빈 값을 0이나 현재 시각으로 표시하지 마세요. 표시용 문자열을 다시 값으로 파싱하지 마세요. 단위는 로케일대로 쓰세요. 영어는 1.5 GiB처럼 숫자와 띄우고, 한국어는 1.5GiB처럼 붙입니다. 바이트는 1024의 거듭제곱으로, 비트레이트는 1000의 거듭제곱으로 셉니다.',
    codeLabel: '로케일을 따르는 표기',
    directionIntro:
      'lang은 언어를, dir은 읽는 방향을 정합니다. 사용자가 입력한 이름은 dir="auto"로, 라틴 문자 식별자는 bdi dir="ltr"로 격리하세요. RTL 미리보기는 레이아웃만 확인합니다.',
    rtlPreview: 'RTL 미리보기',
    resourceNameLabel: '리소스 이름 미리보기',
    resourceNameDescription:
      '긴 이름, 한국어나 아랍어, HTML처럼 보이는 텍스트를 넣어 보세요. 텍스트로만 표시되고 전송되지 않습니다.',
    mixedDirectionPreview: '혼합 방향 미리보기',
    previewProject: '프로젝트:',
    untitledPreview: '제목 없는 미리보기',
    previewResourceId: '리소스 ID:',
    truncationNote:
      '텍스트는 자르지 말고 줄을 바꾸고, 여백은 start와 end 방향으로 주세요. 컬렉션 카드마다 놓인 마지막 메시지처럼 비슷한 항목이 같은 높이를 지켜야 하면 Text lines={2}로 줄 수를 제한하고, 전체 글은 항목을 여는 곳에서 보여 주세요. 오류와 확인 문구에서 이름, 금액, 식별자를 말줄임표로 숨기지 마세요.',
    ecma402: 'ECMA-402 — Intl 형식',
    w3cLanguage: 'W3C — 언어 선언',
    w3cDirection: 'W3C — 텍스트 방향',
    labelsIntro:
      '컴포넌트는 닫기·복사 버튼의 이름, 업로드 알림, 차트의 데이터 표처럼 직접 쓰는 글이 있습니다. 인스턴스마다 넘기지 말고 LabelsProvider로 앱에서 한 번 번역하세요. @surflane/ui/labels-ko의 KoreanLabels는 이 글을 모두 한국어로 씁니다.',
    labelsCodeLabel: '컴포넌트 레이블 번역',
    labelsOrder:
      '컴포넌트에 직접 준 속성이 provider의 레이블보다, provider의 레이블이 컴포넌트의 영어 기본값보다 우선합니다. provider 안의 provider는 이름을 준 묶음만 바꾸고 나머지는 그대로 둡니다.',
    labelsServer:
      'KoreanLabels는 함수를 받지 않아서 Server Component에서 렌더링할 수 있습니다. Breadcrumbs와 Spinner는 서버에서 렌더링되므로 이름을 속성으로 받습니다.',
  },
}
