# ADR 0031: The code card as the Home hero

Status: Accepted by the human on 2026-12-02. Raised on 2026-12-02 at the human's request after the first browser look at the snippet card (S9 chunk 4).

## Decision
The Home hero shows the code-snippet card as its main visual, with a CSS typing reveal. The big headline sentence is no longer shown on screen; `profile.headline` stays in the HTML as the h1, hidden visually.

## Gap
ADR 0025 made the Home headline the settling hero. The human now prefers the personality of the snippet card and wants it to replace the headline, with motion like typing. An h1 is still needed for the page outline, screen readers and search.

## Proposal
- The h1 keeps `profile.headline` and is screen-reader-only. The meta description and the résumé still use `profile.headline`.
- The card is larger and each character is an inline `span` with a growing `--type-delay`. The reveal is CSS only, inside `prefers-reduced-motion: no-preference` (ADR 0025 and ADR 0023). A cursor blinks after the last character.
- The text is real text in the DOM from the first paint, so screen readers read it whole and find and copy work. Reduced motion shows it all at once.
- The hand-drawn arrow points at the card. (Replaced, see the update below: the arrow was removed.)
- `KineticHeadline` stays in the repo but is no longer used on Home.

## Why
CSS needs no hydration logic, no timers and no layout shift, and it follows the rule the headline and arrow already follow. Keeping a screen-reader-only h1 keeps the page outline and the search text without showing a second statement to sighted visitors.

## Consequences
- Sighted visitors no longer see the plain statement "I build full-stack apps with Spring Boot and React." The tagline was later removed from Home too (see the update below).
- About 180 small spans appear in the Home HTML for the card.
- The hero needs the human's browser check at 360, 768 and 1280 px, with motion on and off.
- ADR 0025's headline part no longer applies to Home. This ADR does not edit ADR 0025.

## Update 2026-12-02 (the human's later changes, before the first commit of this ADR)
- The hand-drawn arrow, the name tag, the tagline and the email link were removed from Home, so the arrow no longer points at the card. The name is now the first property of the snippet, the role reads "Programmer/Analyst", and the visible caption was removed (the figure keeps its accessible name). The card fills the page width with the largest type that keeps its longest line on one line from `md` up.
- The email stays on the Contact page. The arrow, `KineticHeadline`, the tagline field and the email-only option of the contact links remain in the repo, unused on Home, and are listed in `docs/follow-ups.md`.
- Update 2026-12-02 (later): the hero card now tilts toward a fine pointer like the project cards (`TiltCard`, up to 4 degrees) in place of the pointer-depth drift mentioned in ADR 0024, and the typing cursor blinks for 6 times (about 4.8 s, so under the 5 s limit of WCAG 2.2.2) and then stays as a steady block. Both are static under reduced motion or touch.
