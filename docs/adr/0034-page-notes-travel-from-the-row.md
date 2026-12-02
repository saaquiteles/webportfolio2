# ADR 0034: The page's note travels from the row to its heading

Status: Accepted by the human on 2026-12-02. Raised on 2026-12-02 at the human's request, after the first look at the sticky-note row (S11 chunk 1).

## Decision
A page that has a heading note takes its note out of the top row. The About page's `h1` is drawn as a taped sticky note placed above the photo, and the row on About shows only Home and Contact, with an empty place where the About note was. Pressing a note on any page moves the About note between the row and the heading as a view transition. The `developer.about()` link, the `> developer.about()` card and the card morph are removed.

## Gap
ADR 0032 connected Home to About with a link and a card-to-card morph. ADR 0033 made the three notes the navigation and planned a fall for the clicked note. The human saw the About page with the small `> developer.about()` card above a large "About" heading, and proposed that the About note itself becomes the heading, as if a person had stuck it near the picture, with the About note removed from the top row on that page and used for the transition. They also asked for the same on Contact later.

## Proposal
- The About `h1` is a real heading with the visible text "About", styled as a taped note. It is not a link.
- On About the nav lists Home and Contact only. The About slot stays as an invisible, `aria-hidden`, non-focusable place of the same size, so the other notes do not move between pages. Home keeps its own note in the row as the current page, because Home has no heading note. Contact will get the same treatment as About in a later chunk.
- One `view-transition-name`, `note-about`, on the row's About note and on the heading note. Every note link sets the transition type `note-nav`; the morph (about 0.5 s) plays only for that type. Back, Forward, JavaScript off, Firefox, Safari and reduced motion navigate plainly. All animation rules stay inside `prefers-reduced-motion: no-preference`, with the reduce block switching the default off (ADR 0032's pattern).
- After a note click, focus moves to the new page's h1 with the short-lived marker already in the code.
- The code card stays as the Home hero. `RunAbout`, `AboutEcho` and `HeroCardTransition` and their CSS are deleted.

## Why
The note becomes one object that exists in two places, which is clearer than a link that leads to a different card. The heading carries the same visual language as the navigation, and the page title is not repeated. It uses the mechanism ADR 0032 proved.

## Consequences
- This replaces the card morph of ADR 0032 and the fall of ADR 0033 (its plan's old chunk 2). The agent has not edited either ADR's status line; the human decides whether to mark them superseded in part.
- The nav on About has two links instead of three. The remaining links keep their order (WCAG 3.2.3). The current page is represented by the heading note.
- The note's text changes size during the move, so the browser cross-fades the label.
- Part of S10 (chunks 2 and 3's visible pieces) is removed; the focus marker and the view-transition CSS pattern are kept.
- The About page's first screen changes: the heading is a note and the small card is gone.
