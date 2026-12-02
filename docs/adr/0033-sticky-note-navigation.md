# ADR 0033: Sticky-note navigation in place of the header bar

Status: Accepted by the human on 2026-12-02. Raised on 2026-12-02 at the human's request.

## Decision
The site header bar is replaced by three taped sticky notes (Home, About, Contact) along the top edge of every page. They are the site's navigation. On a client navigation with motion allowed, the clicked note falls off the page while the next page fades in. Every other way of navigating is plain.

## Gap
ADR 0020 gave the header an active-page mark through a small client component. The human wants the navigation to look and feel like the rest of the site (taped paper) and to use the notes as the only navigation, with a falling note as the transition. S10 proved that React's `<ViewTransition>` and `next/link`'s `transitionTypes` work in the static export with no configuration, with the limits that Back and Forward start no transition and Firefox and Safari fall back to a plain navigation.

## Proposal
- The header stays a `<header>` with a `<nav aria-label="Main">` of three real `next/link` links, first after the skip link. They work without JavaScript and by keyboard. Each target is at least 44 px high.
- The current note keeps `aria-current="page"` (ADR 0020, through `NavLink`) and is drawn flat and heavier, so the difference is not colour only.
- The fall: a transition type `note-fall` on the note's link, one `view-transition-name` per note, CSS only inside `prefers-reduced-motion: no-preference`, a reduce block that switches the default animation off, and no delay before the navigation.
- After a navigation started from a note, focus moves to the new page's h1, with the short-lived marker from S10.
- The `developer.about()` link on Home and its card morph (ADR 0032) stay.

## Why
The notes already match the look and the motion language of the pick up and the folder. Real links in a real `nav` keep the navigation reliable, which matters most because the notes are now the only navigation. A view transition animates the note without delaying or intercepting the navigation.

## Consequences
- Every page changes: the bar is gone and the notes take its place. The first screen of each page shifts by the height of the row.
- If the notes fail to render, the site has no navigation, so chunk 1 ships the notes as static links before any motion exists.
- Back, Forward, Firefox and Safari get no fall. The fall needs the human's browser check.
- ADR 0020 stays true: `NavLink` is reused. This ADR does not edit it.
- Contact will get a connector like `developer.about()` in a later story.

## Update 2026-12-02 (ADR 0034)
- The fall of the clicked note (this ADR's proposal and the first plan for chunk 2) was replaced by ADR 0034: the About note travels from the row to the About heading, and the About slot in the row stays empty on that page. The notes as navigation, the active-page mark, the sizes and the plain navigations in this ADR stay.
