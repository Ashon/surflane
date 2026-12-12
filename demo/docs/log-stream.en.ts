import type { ComponentDoc } from '../componentDocs'
export const doc: ComponentDoc = {
  usage:
    "Show a run's, a pod's or a service's log as it is written. Each line reads its time in the zone the toolbar names, its level as a dot and a word, its source and its message, with ANSI colors drawn as the status inks. The log follows new lines; scrolling up pauses it, and a button counts the lines that arrived since. Search highlights its matches and Enter steps through them; Wrap lines trades sideways scrolling for wrapped text. Only the lines in view are rendered, so tens of thousands of lines stay quick. Give it height='fill' inside a panel that sets the height.",
  avoid: [
    "Don't use LogStream for a few lines of output. Use CodeBlock.",
    "Don't use LogStream for structured events people act on, such as deploys and incidents. Use Timeline or a Table.",
    "Don't announce every line. The log is not a live region; the count of new lines is shown while it is paused.",
  ],
  keyboard:
    'The log is one Tab stop after its toolbar. Up and Down move the current line, Page Up and Page Down by a screen, Home to the first line and End to the latest, which follows new lines again. Ctrl or Cmd with C copies the current line when no text is selected, as Copy line does. Enter in the search goes to the next match and Shift with Enter to the one before. The current line is announced with its number.',
  anatomy:
    'section(aria-label) → toolbar: search Input, match count(status), zone, Wrap and Follow Toggles, Copy line; frame → div(role=log, tabindex 0) → lines (virtualized): time, level (StatusDot + word), source, message (ANSI runs, marks); new-lines Button; p help; p readout(status)',
  tokens: [
    '--surf-font-code',
    '--surf-type-code-size',
    '--surf-recessed',
    '--surf-selected',
    '--surf-selected-edge',
    '--surf-status-caution-bg',
    '--surf-status-danger-fg',
  ],
  code: `import { LogStream } from '@surflane/ui/log-stream'

<LogStream
  label='llm-7b training log'
  lines={lines}
  timeZone='UTC'
  height='fill'
/>`,
  props: [
    ['label', 'names the log', 'required'],
    [
      'lines',
      'readonly {id, time?, level?, source?, message}[]: level is trace, debug, info, notice, warn, error or fatal; ANSI color codes in message are drawn',
      'required',
    ],
    [
      'timeZone / locale',
      'the IANA zone the times are written in, named in the toolbar / Intl date locale',
      "the runtime's",
    ],
    [
      'follow / defaultFollow / onFollowChange',
      'keeps the latest line in view; scrolling up pauses it and scrolling to the end resumes it',
      '— / true / —',
    ],
    ['defaultWrap', 'wraps long lines instead of scrolling sideways', 'false'],
    ['height', "the log's height in px, or fill", '320'],
    [
      'labels',
      'search, matches(count), wrap, follow, newLines(count), copyLine, timeZone(zone), keyboardHelp, empty, line(index, total, text), levels',
      'English',
    ],
  ],
}
