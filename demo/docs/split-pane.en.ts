import type { ComponentDoc } from '../componentDocs'
export const doc: ComponentDoc = {
  usage:
    "Put two panes side by side in the page's flow, such as a list beside the item it opens, or a table above a run's log. One pane keeps its size and the other takes the rest; a person drags the line between them or moves it with the arrow keys, and with collapsible, Enter hides the sized pane and shows it again. Each pane is a region, so the components in it lay out for the pane's width. In a container narrower than 40rem the panes stack and the line leaves. Give the split a height to scroll each pane on its own.",
  avoid: [
    "Don't use SplitPane for a passing task over the page, such as editing one item. Use Sheet.",
    "Don't nest more than one split in a pane. Three or more panes read better as a Dashboard or as tabs.",
    "Don't keep the size only in state if people come back to the screen. Store it from onSizeChange.",
  ],
  keyboard:
    'The separator is one Tab stop between the panes. The arrow keys across the line grow and shrink the sized pane by 16px, with Shift by 64px; Home sets its least size and End its greatest. With collapsible, Enter hides the sized pane and shows it again, as a double click on the line does. The separator reads its label and its size in px.',
  anatomy:
    'div.surf-split-pane (container) → track (grid) → pane (region) + div(role=separator, tabindex 0, aria-controls the sized pane) + pane (region)',
  tokens: [
    '--surf-line',
    '--surf-interaction-focus',
    '--surf-focus-ring-width',
  ],
  code: `import { SplitPane } from '@surflane/ui'

<SplitPane label='Hosts' defaultSize={320} min={240} max={480} collapsible>
  <HostList />
  <HostDetail />
</SplitPane>`,
  props: [
    ['label', 'names the sized pane; the separator reads it', 'required'],
    ['children', 'the two panes, in reading order', 'required'],
    [
      'orientation',
      'horizontal side by side, or vertical stacked, which needs a height',
      'horizontal',
    ],
    [
      'sized',
      'the pane that keeps its size: start, or end for an inspector',
      'start',
    ],
    [
      'size / defaultSize / onSizeChange',
      "the sized pane's size in px",
      '— / 320 / —',
    ],
    [
      'min / max',
      "the sized pane's least and greatest size in px",
      '200 / 640',
    ],
    ['minRest', "the other pane's least size in px", '240'],
    [
      'collapsible / collapsed / defaultCollapsed / onCollapsedChange',
      'lets Enter and a double click hide the sized pane and show it again',
      'false',
    ],
  ],
}
