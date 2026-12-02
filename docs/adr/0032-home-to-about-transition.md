# ADR 0032: A "run it" control and a view transition from Home to About

Status: Accepted by the human on 2026-12-02. Raised on 2026-12-02 at the human's request.

## Decision
Home gets a link under the code card, `▶ developer.about()`. Using it navigates to About, and on a client navigation with motion allowed the Home card moves into a small card on About as a view transition. Everywhere else it is a plain navigation.

## Gap
Home and About are joined only by the site header. The human wants an interactive object on Home that leads to About with a transition that suits the notebook look. The page-turn spike showed that React's `<ViewTransition>` works in the static export, with limits (no transition on Back or Forward, no focus move, no support tested in Firefox or Safari). ADR 0023 says the static HTML is the finished state and motion starts only after hydration.

## Proposal
- The control is a real `next/link` to `/about/`, with the visible text `developer.about()` and an accessible name that contains it. It shows after the typing ends, and at once under reduced motion.
- About gets a small static card with `> developer.about()` above its heading, as the landing piece.
- A named view transition (`hero-card` to `about-echo`) with the `::view-transition-*` CSS inside `prefers-reduced-motion: no-preference`. The type is set by `transitionTypes` on this link only.
- After the navigation by this control, focus moves to About's h1.
- If the mechanism needs a flag in `next.config.mjs`, the builder stops and the human decides first, with the flag's removal as the rollback.

## Why
A real link keeps the static HTML complete and works without JavaScript. Limiting the transition to this one link keeps every other navigation unchanged. A shared element reuses the paper-flying idea of the pick up.

## Consequences
- Back and Forward do not play the transition. Firefox and Safari navigate plainly.
- The transition needs the human's browser check; jsdom cannot show it, so a real-Chrome script proves it runs and is deleted afterwards.
- A small new element appears on About, above the heading.
- The page turn between all pages stays a separate story.

## Update 2026-12-02 (while building chunk 3)
- The browser pairs the old and new element by the same name, so the Home card and the About card carry ONE name, `hero-card`, not two (the line above names two). No flag in `next.config.mjs` was needed: Next 16.4.6 supports view transitions with no configuration and `next/link` has a `transitionTypes` prop.
- Only the navigation started by this link runs the morph, through the transition type `run-about`; every other navigation, including the header links, Back and Forward, stays plain.
- Focus moves to the About heading only when this link started the navigation, through a short-lived marker in `sessionStorage`.

## Update 2026-12-02 (ADR 0034)
- The card morph and the `developer.about()` link described here were replaced by ADR 0034 (the About note travels from the row to its heading). The link, the card and the morph were removed in S11 chunk 2. The focus marker and the view-transition CSS pattern from this ADR are kept and reused.
