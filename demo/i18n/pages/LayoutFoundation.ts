import type { Locale } from '../../i18n'

const en = {
  labTitle: 'Layout',
  principles: [
    [
      'Space by relationship.',
      'Related items sit closer than separate tasks, so gaps alone show the groups.',
    ],
    [
      'Take every gap from the scale.',
      'Spacing tokens step in multiples of 4px, so edges line up across screens. Only inside a control do sizes take 2px half steps.',
    ],
    [
      'Give each gap one owner.',
      "The parent's gap spaces children and the container's padding spaces its inside; children add no margins.",
    ],
    [
      'Set one size per composition.',
      'SizeProvider sizes a whole form, table, or menu, so neighboring controls match.',
    ],
    [
      'Reflow without reordering.',
      'On narrow screens, regions stack in DOM order, so focus order matches the screen.',
    ],
    [
      'A component follows its region; the shell follows the window.',
      "AppShell.Page, a Dialog, Sheet or Drawer body and a Dashboard.Panel are regions. A List, DescriptionList, FilterBar, Banner, Tabs, OtpField, FileUpload, EmptyState, Pagination or Grid in a region narrower than 30rem (480px) reflows as it does on a phone, so a side sheet on a wide screen reads like one; a Grid in a region under 48rem (768px) keeps at most two columns. The shell's rail, mobile header and page inset, and every touch target, still follow the window and the pointer.",
    ],
  ],
  sections: {
    containers: 'Containers',
    'grid-system': 'Grid',
    spacing: 'Spacing',
    'component-sizes': 'Component sizes',
    density: 'Density',
    collections: 'Collections',
    direction: 'Reading direction',
  },
  containersIntro:
    'Pick a container by task. It fills the available width up to its maximum and centers beyond it.',
  containersTableLabel: 'Container widths',
  containersCaption: 'Maximum width by container',
  containerHeader: 'Container',
  maxWidthHeader: 'Maximum width',
  tokenHeader: 'Token',
  useHeader: 'Use',
  containers: [
    [
      'Workspace',
      '75rem',
      '--surf-layout-workspace',
      'Operations screens and dashboards',
    ],
    ['Reading', '52rem', '--surf-layout-reading', 'Documents and long forms'],
    ['Wide', '96rem', '--surf-layout-wide', 'Comparisons and wide tables'],
  ],
  measureStart: 'Inside any container, reading text wraps at the line length ',
  measureLink: 'Typography',
  measureEnd: ' sets.',
  layoutProfile: 'Layout profile',
  profileWorkspace: 'Workspace / operations',
  profileReading: 'Reading / documentation',
  profileWide: 'Wide / comparison',
  density: 'Density',
  densityComfortable: 'Comfortable / 24px',
  densityCompact: 'Compact / 12px',
  layoutBreadcrumb: 'Layout preview breadcrumb',
  platformServices: 'Platform services',
  crumbDocumentation: 'Documentation',
  crumbDeployments: 'Deployments',
  pageHeadingEnvAccess: 'Environment access',
  pageHeadingWorkspace: 'Platform workspace',
  pageDescEnvAccess: 'Read the rules for environment access and deployment.',
  pageDescWorkspace: 'Review pipeline runs and deployment results.',
  gridGuides: 'Grid guides',
  statEnvironments: 'Environments',
  statEnvironmentsDesc: 'Development, staging, production',
  statServiceChecks: 'Service checks',
  statServiceChecksDesc: 'Ready for review',
  statRecentRuns: 'Recent runs',
  statRecentRunsDesc: 'Pipeline runs and build logs',
  statClusters: 'Clusters',
  statClustersDesc: 'Compared by cluster',
  readingPara1:
    'Documentation and operations tools share one design language at different densities. Documentation favors the rhythm of long reading.',
  readingHeading: 'How services move between environments',
  readingPara2Intro:
    'Review service permissions against the deployment policy. Identifiers such as',
  readingPara2Tail: 'use a monospace face.',
  readingPara3:
    'This preview keeps the reading measure apart from the workspace width.',
  densityIntro:
    "Density is a second axis beside size. Size sets how big a thing is; density sets how close things sit. SizeProvider density='compact' packs a region people scan more than they edit, such as a monitoring dashboard or an admin table: the space between and inside its blocks tightens, and its controls, text and parts stay as they are.",
  densityRulesLabel: 'Density rules',
  densityRulesCaption: 'What density keeps and what it moves',
  densityRulesHeaders: ['Rule', 'What it means'],
  densityRules: [
    [
      'Density moves space, never size',
      "Gaps, paddings and collection rows tighten. A control keeps its size's height, text keeps its role and every part stays. Only the forms in the last table change more.",
    ],
    [
      'Space grows from the inside out',
      'At either density, the gap between items is smaller than an inset, an inset is smaller than a padding, a padding is no larger than the gap between blocks, and that gap is smaller than a section. What belongs together still sits closer than what does not.',
    ],
    [
      'Compact never makes anything larger',
      'Every part measures the same or smaller in compact, and every value is on the 4px grid. A test measures each part in both densities.',
    ],
    [
      'One region, one density',
      "Set density on a region, and everything in it follows, popups included: they carry it out of the region. density='default' inside a compact region restores every default.",
    ],
    [
      'Bonds stay',
      'The space inside one part reads as one unit and stays at either density: a label to its control, a title to its description or summary, an icon to its text, the buttons inside a Toolbar.',
    ],
    [
      'Targets keep their floor',
      'Compact rows and controls keep at least 24px, the WCAG 2.2 AA minimum, under a mouse. On touch screens every control grows to 44px, compact ones too: density sets how close things sit, not how big a press is.',
    ],
    [
      'A set value wins',
      "A prop or a part's own token, such as Stack's gap, --surf-surface-padding or --surf-panel-inset, keeps its value in either density. gap='section' names a role, not a value, so it follows the density.",
    ],
  ],
  densityRolesIntro:
    'Components read compact space through seven roles. A compact scope sets them, and a default scope clears them, so each part falls back to its own default.',
  densityTableLabel: 'Compact density by role',
  densityCaption: 'What compact changes',
  densityRolesHeaders: ['Role', 'Compact', 'Where it applies'],
  densityRoles: [
    [
      '--surf-ui-density-item',
      '4px',
      'Between items in a run: action buttons, list items, the controls of a panel toolbar',
    ],
    [
      '--surf-ui-density-inset',
      '8px',
      'Between the parts of a block: card and panel contents, a panel header, FilterBar fields, PageHeader, Stat.Group, a chart and its legend',
    ],
    [
      '--surf-ui-density-padding',
      '12px',
      'Inside a surface: Card, Dialog, Sheet, Drawer, Popover, Toast, EmptyState, code; the AppShell page and sidebar; the sides of a table cell',
    ],
    [
      '--surf-ui-density-gap',
      '12px',
      'Between blocks: Dashboard panels, the gutter of Grid and Stack, the fields of a Form',
    ],
    [
      '--surf-ui-density-section',
      '24px',
      "Between sections: the layout section gap, which Stack and Grid's gap='section' read",
    ],
    [
      '--surf-ui-density-row-padding',
      '4px',
      'Above and below a data row: Table cells, List items, Timeline events, Banner',
    ],
    [
      '--surf-ui-density-row',
      '32px',
      'A collection row: Menu, Select and Combobox options, sidebar and vertical navigation links, DescriptionList rows, Accordion triggers',
    ],
  ],
  densityFormsLabel: 'Compact forms by part',
  densityFormsCaption: 'Parts with a compact form of their own',
  densityPartHeader: 'Part',
  densityCompactHeader: 'Compact',
  densityRows: [
    [
      'Card and Dashboard.Panel titles',
      'The label role, as a repeated surface takes',
    ],
    [
      'LineChart, AreaChart, BarChart',
      "Caption, keyboard help, readout and x-axis name left to assistive technology, unless density='default'. On touch screens its legend keys and table disclosure keep the 44px target.",
    ],
    [
      'Tree rows',
      "A compact table row's height and pitch, 30px rows 32px apart",
    ],
    [
      'PageHeader title',
      'The page role, 24px, where the default is the title role',
    ],
    [
      'Stat values and metric text',
      "The section role, 20px; Stat size='small' keeps its 16px",
    ],
    [
      'Table sort controls',
      "The row's line and padding, 28px, as a sortable header is a body row's height at either density",
    ],
    ['AppShell rail', '32px links, square on a 56px rail'],
    ['Controls on touch screens', 'The 44px target, as at the default density'],
  ],
  densityUse:
    "Keep forms, documents and phone-first screens at the default density. Set compact on a whole region, not on single parts, so neighboring blocks match; a table people read closely opts back with density='default'.",
  densityFloor:
    'Compact never takes a target under 24px, the WCAG 2.2 AA minimum. On touch screens its controls grow to 44px as default ones do; to keep them at their size on touch too, set --surf-control-target-size to var(--surf-control-target-size-min) on the region.',
  directionIntro:
    "Components mirror for right-to-left languages when two things are set: dir='rtl' on the page or region turns the layout, and DirectionProvider direction='rtl' around it turns arrow keys and the popups that render outside the region. Every side in the stylesheets is logical, so padding, alignment and docked parts follow the reading direction.",
  directionTableLabel: 'Right-to-left behavior by part',
  directionCaption: 'What follows the reading direction',
  directionPartHeader: 'Part',
  directionRtlHeader: 'Right to left',
  directionRows: [
    ['Layout, padding and alignment', 'Mirrors'],
    [
      'Menu, Select, Popover and Tooltip popups',
      "Take the provider's direction",
    ],
    ['Arrow keys in Tabs, Toolbar, Menubar and Slider', 'Swap left and right'],
    ['Chevrons, back arrows and breadcrumb separators', 'Mirror'],
    ['Scroll fades, the Switch thumb and Tree toggles', 'Mirror'],
    ["A chart's key and legend", 'Sit at the inline end'],
    ["A chart's plot", 'Runs as drawn, left to right'],
    ['Arrow keys written with Kbd', 'Stay: they name physical keys'],
    [
      "A centered Dialog, a Sheet's side, a horizontal scrollbar",
      'Stay physical',
    ],
  ] as [string, string][],
  directionTextStart:
    'For text that mixes directions, such as names and identifiers, see ',
  directionTextLink: 'Content and localization',
  directionTextEnd: '.',
  directionPreviewLabel: 'The same parts left to right and right to left',
  directionLtr: 'Left to right',
  directionRtl: 'Right to left',
  directionCrumbs: ['Projects', 'platform-api', 'Deployments'],
  directionNotify: 'Notify on failure',
  directionTrail: (side: string) => `Breadcrumb, ${side}`,
}
export const text: Record<Locale, typeof en> = {
  en,
  ko: {
    labTitle: '레이아웃',
    principles: [
      [
        '관계에 따라 간격을 두세요.',
        '관련 항목을 다른 작업보다 가깝게 두면 간격만으로 묶음이 보입니다.',
      ],
      [
        '모든 간격은 스케일에서 고르세요.',
        '간격 토큰은 4px 배수로 늘어나므로 화면이 달라도 가장자리가 맞습니다. 컨트롤 안쪽에서만 2px 반 단계를 씁니다.',
      ],
      [
        '간격마다 주인을 하나만 두세요.',
        '자식 사이는 부모의 gap이, 안쪽은 컨테이너 패딩이 맡습니다. 자식에는 여백을 더하지 않습니다.',
      ],
      [
        '구성 단위로 크기를 정하세요.',
        'SizeProvider로 폼, 테이블, 메뉴 전체의 크기를 정하면 이웃한 컨트롤이 서로 맞습니다.',
      ],
      [
        '순서는 두고 배치만 바꾸세요.',
        '좁은 화면에서 영역은 DOM 순서대로 쌓여 포커스 순서가 화면과 같습니다.',
      ],
      [
        '컴포넌트는 영역을, 셸은 창을 따릅니다.',
        'AppShell.Page, Dialog·Sheet·Drawer의 본문, Dashboard.Panel은 영역입니다. 30rem(480px)보다 좁은 영역에 놓인 List, DescriptionList, FilterBar, Banner, Tabs, OtpField, FileUpload, EmptyState, Pagination, Grid는 휴대폰에서처럼 배치를 바꿉니다. 그래서 넓은 화면의 사이드 시트도 휴대폰처럼 읽힙니다. 48rem(768px)보다 좁은 영역의 Grid는 최대 두 열입니다. 셸의 레일, 모바일 헤더, 페이지 여백과 모든 터치 대상은 여전히 창과 포인터를 따릅니다.',
      ],
    ],
    sections: {
      containers: '컨테이너',
      'grid-system': '그리드',
      spacing: '간격',
      'component-sizes': '컴포넌트 크기',
      density: '밀도',
      collections: '컬렉션',
      direction: '읽기 방향',
    },
    containersIntro:
      '작업에 맞는 컨테이너를 고르세요. 컨테이너는 최대 너비까지 공간을 채우고, 그보다 넓으면 가운데에 놓입니다.',
    containersTableLabel: '컨테이너 너비',
    containersCaption: '컨테이너별 최대 너비',
    containerHeader: '컨테이너',
    maxWidthHeader: '최대 너비',
    tokenHeader: '토큰',
    useHeader: '용도',
    containers: [
      ['작업 공간', '75rem', '--surf-layout-workspace', '운영 화면, 대시보드'],
      ['읽기', '52rem', '--surf-layout-reading', '문서, 긴 폼'],
      ['와이드', '96rem', '--surf-layout-wide', '비교 화면, 넓은 테이블'],
    ],
    measureStart: '어느 컨테이너에서든 읽기 텍스트는 ',
    measureLink: '타이포그래피',
    measureEnd: '에서 정한 줄 길이에서 줄을 바꿉니다.',
    layoutProfile: '레이아웃 프로필',
    profileWorkspace: '작업 공간 / 운영',
    profileReading: '읽기 / 문서',
    profileWide: '와이드 / 비교',
    density: '밀도',
    densityComfortable: '여유 / 24px',
    densityCompact: '촘촘 / 12px',
    layoutBreadcrumb: '레이아웃 미리보기 브레드크럼',
    platformServices: '플랫폼 서비스',
    crumbDocumentation: '문서',
    crumbDeployments: '배포',
    pageHeadingEnvAccess: '환경 접근',
    pageHeadingWorkspace: '플랫폼 작업 공간',
    pageDescEnvAccess: '환경 접근과 배포 규칙을 읽어 보세요.',
    pageDescWorkspace: '파이프라인 실행과 배포 결과를 검토하세요.',
    gridGuides: '그리드 가이드',
    statEnvironments: '환경',
    statEnvironmentsDesc: '개발, 스테이징, 프로덕션',
    statServiceChecks: '서비스 점검',
    statServiceChecksDesc: '검토 준비 완료',
    statRecentRuns: '최근 실행',
    statRecentRunsDesc: '파이프라인 실행과 빌드 로그',
    statClusters: '클러스터',
    statClustersDesc: '클러스터별 비교',
    readingPara1:
      '문서와 운영 도구는 디자인 언어 하나를 다른 밀도로 씁니다. 문서는 긴 글을 읽는 리듬을 우선합니다.',
    readingHeading: '서비스가 환경 사이를 옮겨 가는 방식',
    readingPara2Intro: '배포 정책에 맞춰 서비스 권한을 검토하세요.',
    readingPara2Tail: '같은 식별자는 고정폭 글꼴로 씁니다.',
    readingPara3: '이 미리보기는 읽기 폭을 작업 공간 너비와 따로 둡니다.',
    densityIntro:
      "밀도는 크기 옆의 두 번째 축입니다. 크기는 무언가가 얼마나 큰지를, 밀도는 무언가가 얼마나 가까이 놓이는지를 정합니다. SizeProvider density='compact'는 모니터링 대시보드나 관리용 표처럼 편집보다 훑어보는 영역을 촘촘하게 만듭니다. 블록 사이와 블록 안쪽의 공간이 줄고, 컨트롤과 글자와 부품은 그대로 남습니다.",
    densityRulesLabel: '밀도 규칙',
    densityRulesCaption: '밀도가 지키는 것과 옮기는 것',
    densityRulesHeaders: ['규칙', '뜻'],
    densityRules: [
      [
        '밀도는 공간만 옮기고 크기는 바꾸지 않습니다',
        '간격, 패딩, 컬렉션 줄이 좁아집니다. 컨트롤은 크기에 맞는 높이를, 글자는 제 역할을 지키고, 부품은 하나도 빠지지 않습니다. 마지막 표의 형태만 그보다 더 바뀝니다.',
      ],
      [
        '공간은 안에서 밖으로 커집니다',
        '어느 밀도에서든 항목 사이 간격은 인셋보다, 인셋은 패딩보다 작고, 패딩은 블록 사이 간격보다 크지 않으며, 블록 사이 간격은 섹션 간격보다 작습니다. 함께 묶인 것은 여전히 그렇지 않은 것보다 가까이 놓입니다.',
      ],
      [
        'compact는 무엇도 키우지 않습니다',
        '모든 부품은 compact에서 같거나 작아지고, 모든 값은 4px 격자 위에 있습니다. 테스트가 두 밀도에서 부품을 하나하나 잽니다.',
      ],
      [
        '한 영역에는 한 밀도',
        "밀도는 영역에 정하고, 영역 안의 모든 것이 따릅니다. 팝업도 밀도를 영역 밖으로 가지고 나갑니다. compact 영역 안의 density='default'는 모든 기본값을 되돌립니다.",
      ],
      [
        '결속은 그대로입니다',
        '한 부품 안의 공간은 한 덩어리로 읽히므로 어느 밀도에서든 그대로입니다. 레이블과 컨트롤, 제목과 설명이나 요약, 아이콘과 글자, Toolbar 안의 단추들이 그렇습니다.',
      ],
      [
        '대상은 하한을 지킵니다',
        'compact의 줄과 컨트롤은 마우스에서 WCAG 2.2 AA 최소치인 24px 이상을 지킵니다. 터치 화면에서는 compact 컨트롤도 모두 44px로 커집니다. 밀도는 얼마나 가까이 놓는지를 정하지, 누르는 크기를 정하지 않습니다.',
      ],
      [
        '정해 둔 값이 이깁니다',
        "Stack의 gap, --surf-surface-padding, --surf-panel-inset처럼 prop이나 부품 자체 토큰으로 정한 값은 어느 밀도에서든 그대로입니다. gap='section'은 값이 아니라 역할을 가리키므로 밀도를 따릅니다.",
      ],
    ],
    densityRolesIntro:
      '컴포넌트는 일곱 가지 역할로 compact의 공간을 읽습니다. compact 범위가 역할을 정하고 default 범위가 지우므로, 부품은 저마다 제 기본값으로 돌아갑니다.',
    densityTableLabel: '역할별 촘촘한 밀도',
    densityCaption: 'compact가 바꾸는 것',
    densityRolesHeaders: ['역할', 'compact', '쓰이는 곳'],
    densityRoles: [
      [
        '--surf-ui-density-item',
        '4px',
        '나란한 항목 사이: 작업 단추, 목록 항목, 패널 툴바의 컨트롤',
      ],
      [
        '--surf-ui-density-inset',
        '8px',
        '블록 안의 부분 사이: 카드와 패널 내용, 패널 머리글, FilterBar 필드, PageHeader, Stat.Group, 차트와 범례',
      ],
      [
        '--surf-ui-density-padding',
        '12px',
        '표면 안쪽: Card, Dialog, Sheet, Drawer, Popover, Toast, EmptyState, 코드, AppShell 페이지와 사이드바, 표 칸의 좌우',
      ],
      [
        '--surf-ui-density-gap',
        '12px',
        '블록 사이: Dashboard 패널, Grid와 Stack의 거터, Form의 필드',
      ],
      [
        '--surf-ui-density-section',
        '24px',
        "섹션 사이: Stack과 Grid의 gap='section'이 읽는 레이아웃 섹션 간격",
      ],
      [
        '--surf-ui-density-row-padding',
        '4px',
        '데이터 줄의 위아래: Table 칸, List 항목, Timeline 사건, Banner',
      ],
      [
        '--surf-ui-density-row',
        '32px',
        '컬렉션 줄: Menu, Select, Combobox 선택지, 사이드바와 세로 내비게이션 링크, DescriptionList 줄, Accordion 트리거',
      ],
    ],
    densityFormsLabel: '부품별 촘촘한 형태',
    densityFormsCaption: '자기만의 촘촘한 형태가 있는 부품',
    densityPartHeader: '부품',
    densityCompactHeader: 'compact',
    densityRows: [
      ['Card와 Dashboard.Panel 제목', '반복되는 표면이 쓰는 레이블 역할'],
      [
        'LineChart, AreaChart, BarChart',
        "캡션, 키보드 도움말, 값 읽기, x축 이름은 보조 기술에 맡김. density='default'면 그대로. 터치 화면에서 범례 키와 표 펼침 단추는 44px 대상을 지킴",
      ],
      ['Tree 줄', 'compact 표 줄의 높이와 간격. 30px 줄이 32px마다'],
      ['PageHeader 제목', '페이지 역할 24px. 기본은 타이틀 역할'],
      [
        'Stat 값과 지표 텍스트',
        "섹션 역할 20px. Stat size='small'은 16px 그대로",
      ],
      [
        'Table 정렬 컨트롤',
        '줄의 한 줄 높이와 패딩, 28px. 정렬 헤더는 어느 밀도에서나 본문 줄 높이',
      ],
      ['AppShell 레일', '32px 링크, 56px 레일 위의 정사각형'],
      ['터치 화면의 컨트롤', '기본 밀도처럼 44px 대상'],
    ],
    densityUse:
      "폼, 문서, 휴대폰 중심 화면은 기본 밀도로 두세요. compact는 부품 하나가 아니라 영역 전체에 정해서 이웃한 블록이 서로 맞게 하세요. 자세히 읽는 표는 density='default'로 되돌립니다.",
    densityFloor:
      'compact는 대상을 WCAG 2.2 AA 최소치인 24px 밑으로 줄이지 않습니다. 터치 화면에서는 기본 컨트롤처럼 44px로 커집니다. 터치에서도 제 크기를 지키려면 그 영역에 --surf-control-target-size를 var(--surf-control-target-size-min)으로 주세요.',
    directionIntro:
      "두 가지를 정하면 컴포넌트가 오른쪽에서 왼쪽으로 쓰는 언어에 맞게 뒤집힙니다. 페이지나 영역의 dir='rtl'은 레이아웃을, 그것을 감싼 DirectionProvider direction='rtl'은 화살표 키와 영역 밖에 그려지는 팝업을 뒤집습니다. 스타일시트의 모든 방향은 논리 속성이라서 패딩, 정렬, 붙어 있는 부품이 읽기 방향을 따릅니다.",
    directionTableLabel: '부품별 오른쪽에서 왼쪽 동작',
    directionCaption: '읽기 방향을 따르는 것',
    directionPartHeader: '부품',
    directionRtlHeader: '오른쪽에서 왼쪽',
    directionRows: [
      ['레이아웃, 패딩, 정렬', '뒤집힙니다'],
      ['Menu, Select, Popover, Tooltip 팝업', 'Provider의 방향을 따릅니다'],
      [
        'Tabs, Toolbar, Menubar, Slider의 화살표 키',
        '왼쪽과 오른쪽이 바뀝니다',
      ],
      ['갈매기표, 뒤로 화살표, 브레드크럼 구분자', '뒤집힙니다'],
      ['스크롤 페이드, Switch 손잡이, Tree 토글', '뒤집힙니다'],
      ['차트의 키와 범례', '인라인 끝에 놓입니다'],
      ['차트의 플롯', '그린 대로 왼쪽에서 오른쪽으로'],
      ['Kbd로 적은 화살표 키', '그대로: 물리 키를 가리킵니다'],
      ['가운데 Dialog, Sheet의 side, 가로 스크롤 막대', '물리 방향 그대로'],
    ],
    directionTextStart: '이름이나 식별자처럼 방향이 섞인 글은 ',
    directionTextLink: '콘텐츠와 현지화',
    directionTextEnd: '를 보세요.',
    directionPreviewLabel: '같은 부품의 왼쪽에서 오른쪽, 오른쪽에서 왼쪽',
    directionLtr: '왼쪽에서 오른쪽',
    directionRtl: '오른쪽에서 왼쪽',
    directionCrumbs: ['프로젝트', 'platform-api', '배포'],
    directionNotify: '실패하면 알림',
    directionTrail: (side: string) => `브레드크럼, ${side}`,
  },
}
