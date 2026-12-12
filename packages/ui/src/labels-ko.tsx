'use client'
import * as React from 'react'
import {
  LabelsProvider,
  type LabelOverrides,
  type SurflaneLabels,
} from './labels.js'

// A file's size as formatBytes writes it in Korean, 1.5MiB, written here so the
// Korean labels load on their own, without the formatters' chunk.
const fileSize = (bytes: number) => {
  let value = bytes,
    step = 0
  while (step < 4 && Math.round(Math.abs(value) * 10) / 10 >= 1024) {
    value /= 1024
    step++
  }
  return `${new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 }).format(value)}${['B', 'KiB', 'MiB', 'GiB', 'TiB'][step]}`
}
// A span in its largest whole unit: 15분, 1시간, 7일.
const span = (ms: number) =>
  ms % 86_400_000 === 0
    ? `${ms / 86_400_000}일`
    : ms % 3_600_000 === 0
      ? `${ms / 3_600_000}시간`
      : ms % 60_000 === 0
        ? `${ms / 60_000}분`
        : `${ms / 1000}초`
/** Korean labels for every group. Modifier key names stay English, as Korean
 * keyboards print them. */
export const koLabels: SurflaneLabels = {
  appShell: {
    collapse: '사이드바 접기',
    expand: '사이드바 펼치기',
    menu: '내비게이션 열기',
    skip: '본문으로 건너뛰기',
    closeMenu: '메뉴 닫기',
  },
  autocomplete: { trigger: '제안 보기', clear: '입력 지우기' },
  banner: { dismiss: '닫기' },
  chart: {
    missing: '없음',
    empty: '표시할 숫자 측정값이 없습니다.',
    noSeries: '선택한 시리즈가 없습니다.',
    showAll: '모든 시리즈 보기',
    keyboardHelp:
      '차트에 포커스를 두고 왼쪽/오른쪽 화살표로 지점을 살펴보세요. Escape는 자세히 보기를 지웁니다. 데이터 표에는 모든 시리즈가 있습니다.',
    values: (title) => `${title} 값`,
    viewTable: '데이터 표로 보기',
    table: (title) => `${title} 데이터 표`,
    tableCaption: (unit) =>
      `숨긴 시리즈를 포함한 모든 측정값입니다. 단위: ${unit}.`,
    inspectHint:
      '마우스를 올리거나 터치하거나 차트 화살표 키로 측정값을 살펴보세요.',
    noRows: '행이 없습니다.',
    legend: (title) => `${title} 시리즈`,
    series: (label) => `${label} 시리즈`,
    moreSeries: (count) => `시리즈 ${count}개 더 보기`,
    moreEntries: (count) => `범례 ${count}개 더 보기`,
    total: '합계',
    high: '고점',
    low: '저점',
  },
  scatterChart: {
    missing: '없음',
    empty: '표시할 점이 없습니다.',
    keyboardHelp:
      '차트에 포커스를 두고 왼쪽/오른쪽 화살표로 점을 왼쪽부터 차례로 살펴보세요. Home과 End는 처음과 마지막 점입니다. Escape는 자세히 보기를 지웁니다. 데이터 표에는 모든 점이 있습니다.',
    values: (title) => `${title} 값`,
    viewTable: '데이터 표로 보기',
    table: (title) => `${title} 데이터 표`,
    tableCaption: '두 값이 다 없는 점까지 모든 점입니다.',
    inspectHint:
      '마우스를 올리거나 터치하거나 차트 화살표 키로 점을 살펴보세요.',
    noRows: '행이 없습니다.',
    legend: (title) => `${title} 범례`,
    group: '그룹',
    quadrant: '사분면',
  },
  combobox: { trigger: '옵션 보기', clear: '선택 지우기' },
  codeBlock: {
    label: '코드',
    copy: '코드 복사',
    copied: '복사됨',
    copyError: '복사할 수 없음',
  },
  copyButton: { copy: '복사', copied: '복사됨', copyError: '복사할 수 없음' },
  dashboardPanel: {
    about: (title) => `${title} 설명`,
    loading: '불러오는 중',
    refreshing: '새로고침 중',
    error: '이 패널을 불러오지 못했습니다.',
    stale: '마지막으로 받은 값입니다. 패널을 새로고침하지 못했습니다.',
    staleSince: (time) => (
      <>{time} 기준 값입니다. 패널을 새로고침하지 못했습니다.</>
    ),
    retry: '다시 시도',
    empty: '이 기간에 데이터가 없습니다.',
  },
  dataState: {
    loading: '불러오는 중',
    refreshing: '새로고침 중',
    error: '불러오지 못했습니다.',
    stale: '마지막으로 받은 값입니다. 새로고침하지 못했습니다.',
    staleSince: (time) => <>{time} 기준 값입니다. 새로고침하지 못했습니다.</>,
    retry: '다시 시도',
    empty: '아직 보여 줄 것이 없습니다.',
  },
  descriptionList: {
    empty: '설정 안 됨',
    copy: '복사',
    copied: '복사됨',
    copyError: '복사할 수 없음',
  },
  dialog: { close: '대화상자 닫기', focusBoundary: '대화상자 탐색 계속' },
  fileUpload: {
    choose: '파일 선택',
    drop: '또는 여기에 파일을 놓으세요',
    upload: '업로드',
    retry: '다시 시도',
    cancel: '취소',
    remove: '제거',
    status: {
      ready: '준비됨',
      uploading: '업로드 중',
      success: '업로드됨',
      error: '실패',
      canceled: '취소됨',
    },
    rejection: ({ file, reason }) =>
      `${file.name}: ${reason === 'type' ? '받지 않는 파일 형식입니다' : reason === 'size' ? '파일이 너무 큽니다' : reason === 'count' ? '파일 개수 한도에 닿았습니다' : '이미 고른 파일입니다'}.`,
    changed: (count) => `파일 ${count}개를 골랐습니다.`,
    complete: (file) => `${file.name}: 업로드했습니다.`,
    canceled: (file) => `${file.name}: 업로드를 취소했습니다.`,
    failed: (file) => `${file.name}: 업로드하지 못했습니다.`,
    reset: '파일을 비웠습니다.',
    progress: (file) => `${file.name} 업로드 진행`,
    uploadError: '업로드하지 못했습니다. 다시 시도하세요.',
    size: fileSize,
    fileAction: (action, file) => `${file.name} ${action}`,
  },
  heatmap: {
    scale: '척도',
    noData: '데이터 없음',
    inspectHint:
      '마우스를 올리거나 터치하거나 화살표 키로 칸의 값을 읽어 보세요.',
    keyboardHelp:
      '화살표 키로 칸 사이를 옮기고, Home과 End로 줄의 양 끝으로 갑니다.',
  },
  kbd: {
    command: 'Command',
    control: 'Control',
    option: 'Option',
    shift: 'Shift',
    up: '위쪽 화살표',
    down: '아래쪽 화살표',
    left: '왼쪽 화살표',
    right: '오른쪽 화살표',
  },
  commandDialog: {
    trigger: '검색',
    search: '검색',
    placeholder: '',
    results: (count) => `결과 ${count.toLocaleString('ko-KR')}개`,
    resultCount: '결과 수',
    resultList: '결과',
    empty: '결과가 없습니다.',
    close: '닫기',
    choose: '선택',
    open: '열기',
    dismiss: '닫기',
  },
  dataGrid: {
    resize: (column) => `${column} 너비 조절`,
  },
  logStream: {
    search: '로그 검색',
    matches: (count) =>
      count === 0
        ? '맞는 줄 없음'
        : `맞는 줄 ${count.toLocaleString('ko-KR')}개`,
    wrap: '줄 바꿈',
    follow: '따라가기',
    newLines: (count) => `새 줄 ${count.toLocaleString('ko-KR')}개 보기`,
    copyLine: '줄 복사',
    timeZone: (zone) => `시각 기준: ${zone}`,
    keyboardHelp:
      '위아래 화살표로 줄을, Page Up과 Page Down으로 한 화면씩 옮기세요. Home은 첫 줄로, End는 마지막 줄로 가서 다시 새 줄을 따라갑니다. 검색에서 Enter는 다음 결과로 갑니다.',
    empty: '아직 줄이 없습니다.',
    line: (index, total, text) =>
      `${total.toLocaleString('ko-KR')}줄 중 ${index.toLocaleString('ko-KR')}번째 줄: ${text}`,
    // Log levels stay as logs write them.
    levels: {
      trace: 'trace',
      debug: 'debug',
      info: 'info',
      notice: 'notice',
      warn: 'warn',
      error: 'error',
      fatal: 'fatal',
    },
  },
  markdown: {
    label: '마크다운 콘텐츠',
    code: (label, line) => `${label}: ${line}행의 코드`,
    table: (label, line) => `${label}: ${line}행의 표`,
    task: '할 일 항목',
    copy: '코드 복사',
    copied: '복사됨',
    copyError: '복사할 수 없음',
  },
  numberField: { increment: '값 늘리기', decrement: '값 줄이기' },
  pagination: {
    label: '페이지 탐색',
    previous: '이전 페이지',
    next: '다음 페이지',
    page: (page) => `${page}페이지`,
    more: '더 많은 페이지',
    summary: (page, pageCount) => `${pageCount}페이지 중 ${page}페이지`,
  },
  panel: { close: '패널 닫기', focusBoundary: '패널 탐색 계속' },
  select: { all: '전체', none: '없음', count: (count) => `${count}개 선택` },
  stateTimeline: {
    states: '상태',
    time: '시각',
    keyboardHelp:
      '위아래 화살표로 줄 사이를 옮기고, 왼쪽/오른쪽 화살표로 그 줄의 상태를 차례로 살펴보세요.',
    inspectHint: '마우스를 올리거나 터치하거나 화살표 키로 상태를 살펴보세요.',
    values: (title) => `${title} 구간`,
    viewTable: '데이터 표로 보기',
    table: (title) => `${title} 데이터 표`,
    row: '줄',
    state: '상태',
    from: '시작',
    to: '끝',
    duration: '길이',
  },
  syntaxHighlighter: { label: '강조된 소스' },
  themeSwitch: {
    label: '테마',
    light: '라이트',
    dark: '다크',
    system: '시스템',
    next: (current, next) => `테마 ${current}, 누르면 ${next}`,
  },
  timeRangePicker: {
    range: '시간 범위',
    refresh: '새로고침 간격',
    refreshNow: '지금 새로고침',
    rangeOption: (ms) => `최근 ${span(ms)}`,
    intervalOption: (ms) => (ms === 0 ? '끔' : `${span(ms)}마다`),
  },
  toast: { region: '알림', close: '알림 닫기' },
  tree: {
    expand: (label) => `${label} 펼치기`,
    collapse: (label) => `${label} 접기`,
    scrollArea: (label) => `${label} 스크롤 영역`,
    empty: '항목이 없습니다.',
  },
}

/** Writes every component inside it in Korean. It takes no functions, so a Server
 * Component can render it; labels changes some over the Korean ones. */
export function KoreanLabels({
  labels,
  children,
}: {
  labels?: LabelOverrides
  children: React.ReactNode
}) {
  const merged = React.useMemo(() => {
    if (!labels) return koLabels
    const result: Record<string, object> = { ...koLabels }
    for (const [group, entries] of Object.entries(labels))
      result[group] = { ...result[group], ...entries }
    return result as LabelOverrides
  }, [labels])
  return <LabelsProvider labels={merged}>{children}</LabelsProvider>
}
