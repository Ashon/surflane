import type { ComponentDoc } from '../componentDocs'
export const doc: ComponentDoc = {
  usage:
    "Fit long content, such as tables, diffs, or logs, into limited space. Scrollbars appear while scrolling or when the pointer comes within 24px of their edge. They stay operable during drag and keyboard scrolling. Given a height, or a flex or grid track, the region fills it and scrolls; without one it takes its content's height. Each edge that hides content fades, the top and bottom too, so a cut-off list reads as more to come. A page's own scroller, such as an AppShell's content, sets fade=\"none\".",
  avoid:
    "Don't split the page into needless nested scroll regions. Use a single scroll region instead. Give a label to any region whose content scrolls out of view.",
  keyboard:
    'While its content overflows, Tab focuses the region, and arrow keys and Page Up or Page Down scroll it. While everything fits, it is neither a Tab stop nor a landmark. Wheel and touch scrolling keep working. label gives the region its accessible name.',
  anatomy: 'ScrollArea(label) → Root / Viewport + Scrollbar / Thumb / Corner',
  tokens: [
    '--surf-scrollbar-indicator-size',
    '--surf-scrollbar-thumb',
    '--surf-scrollbar-track',
  ],
  code: `import { ScrollArea } from '@surflane/ui'

<ScrollArea label='Build logs' orientation='both' style={{ maxHeight: 240 }}>
  <table>...</table>
</ScrollArea>`,
  props: [
    [
      'label',
      'accessible region name; the area is a region and a Tab stop only while its content overflows',
      '—',
    ],
    [
      'orientation',
      'vertical | horizontal | both; limits native scrolling and visible bars to those axes',
      'horizontal',
    ],
    [
      'scrollChain',
      'auto passes wheel/touch to parent at an edge; contain isolates the enabled axes',
      'auto',
    ],
    [
      'fade',
      "both | start | end | none: which edges fade while they hide content, on each axis that scrolls; turn one off where something stays over it, and set none on a page's own scroller",
      'both',
    ],
    ['style / className', 'viewport attributes', '—'],
    ['rootStyle / rootClassName', 'outer sizing and flex/grid placement', '—'],
    [
      'tabIndex',
      'override the named viewport default when required',
      '0 for named regions',
    ],
  ],
}
