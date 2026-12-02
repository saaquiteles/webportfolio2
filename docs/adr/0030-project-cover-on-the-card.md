# ADR 0030: A cover on the project card, details in the overlay

Status: Accepted by the human on 2026-12-02. Raised on 2026-12-02 by the human's request after the first browser look at the Home cards.

## Decision
A Home project card shows a cover image on top, then the year and the title, then the Pick up button. The summary, tags and the Repository and Paper links are shown only in the overlay that Pick up opens. The cover is the card's one link, to the case study page.

## Gap
ADR 0028 left the full text on the card and repeated it in the overlay, so the card had a title link, two external links and a button for the same project. The human asked for a calmer card where the picture leads and the details come on Pick up. `Project.cover` exists but is optional and unused (ADR 0012), and the human has no images.

## Proposal
- **Card.** Cover, year, `h2` title (plain text), Pick up. The cover is a link to `/projects/<slug>/` with the accessible name "<title> case study"; the picture inside is hidden from assistive technology.
- **Cover source.** If `Project.cover` is set, show that image with its `alt`. Otherwise show an original inline SVG illustration for the project's slug, drawn with theme tokens. A project with neither shows no cover, and a test fails so that a new project cannot ship without one.
- **Overlay.** Unchanged, apart from anything missing from what it already shows (year, title, summary, tags, links, case study link).
- **Static first.** The cover link is in the static HTML, so with JavaScript off the card still leads to the case study. Pick up stays `hidden` until hydration (ADR 0023, ADR 0028).

## Why
The overlay already holds all the details, so the card can be a cover. An inline SVG uses the colour tokens, so it would follow a dark theme if one is added later (ADR 0004 says there is none for now). It adds no image download and needs no licence. A cover with the link on it keeps one clear way in without JavaScript.

## Consequences
- Home's static HTML no longer contains each project's summary and tags; the case study pages still do. This is a small loss for search snippets on Home.
- The covers are illustrations, not screenshots. Real screenshots can replace them through `Project.cover` with no code change.
- `docs/design.md` and the tests of the card change. `docs/spec.md` does not change.
- The feel and the layout need the human's browser check.
