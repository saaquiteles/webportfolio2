# Design: Lab Notebook (APPROVED direction, details are first drafts)

Chosen by the human from three options. The look was drawn as a comp (a visual mock-up) and approved on 2026-10-27; the tokens live in `src/app/globals.css`, which is the source of truth for the hex values.

## Concept
A warm paper notebook with a graph-paper grid and sticker-like labels. The quirky doodles are drawn with precise engineering marks: arrows, measurements, margin notes. Playful on the surface, technical underneath.

## Palette (Tailwind theme tokens, `ST-05`)
| Token | Hex | Use |
|---|---|---|
| `paper` | `#FBF5E9` | Page background |
| `surface` | `#FFFFFF` | Cards, labels |
| `ink` | `#1E1B18` | Text |
| `tomato` | `#C8321E` | Accent (underlines, graphics) |
| `blueprint` | `#1F5FA8` | Links, secondary accent, focus ring, tape |
| `muted` | `#5C544B` | Secondary text (years, captions) |
| `rule` | `#D8CDB8` | Card borders, dividers |
| `grid` | `#E4E7EC` | Graph-paper lines on the body |
| `manila` | `#EADFC4` | The Experience folder's cover |
| `manila-in` | `#E2D5B6` | The Experience folder's tray (the inside) |
| `manila-edge` | `#CBBB97` | The folder's borders and tab, and the rules on its cover |

`muted`, `rule` and `grid` are derived tokens added while building. They are not in the first palette. The three manila tokens were added in S8 (ADR 0029) from the design prototype's folder colours.

Contrast ratios, recomputed on 2026-11-08 from the hex values above with the WCAG relative-luminance formula (AA needs 4.5 for body text, 3 for large text and graphics):

| Text on background | Ratio | Verdict |
|---|---|---|
| ink on paper | 15.79 | passes |
| ink on surface | 17.14 | passes |
| ink on grid | 13.83 | passes |
| muted on paper | 6.85 | passes |
| muted on surface | 7.43 | passes |
| muted on grid | 6.00 | passes |
| blueprint on paper | 5.93 | passes |
| blueprint on surface | 6.44 | passes |
| blueprint on grid | 5.20 | passes |
| tomato on paper | 4.92 | passes |
| tomato on surface | 5.34 | passes |
| tomato on grid | 4.31 | fails for small text |

Manila rows, computed on 2026-12-01 the same way (the folder, ADR 0029):

| Text or graphic on background | Ratio | Verdict |
|---|---|---|
| ink on manila (cover text) | 12.94 | passes |
| muted on manila (cover dates) | 5.61 | passes |
| ink on manila-in | 11.78 | passes |
| muted on manila-in | 5.11 | passes |
| blueprint on manila (focus ring, needs 3) | 4.86 | passes |
| blueprint on manila-in (focus ring, needs 3) | 4.42 | passes |
| muted on a document stepped back to 90% opacity over manila-in | 5.89 | passes |

The documents themselves are `surface` (white), so their text and focus rings use the `surface` rows above (ink 17.14, muted 7.43, blueprint 6.44). `manila-edge` is only a decorative border (1.43 on manila, no text sits in it).

Tomato is not used as body text. Over the grid it falls under 4.5, so it stays an underline, a rule or a graphic. `rule` on paper is 1.45, which is fine because it is a decorative border and no text sits in it.
The grid lines stay very faint so they never hurt legibility (`A11Y-05`). The grid is a 32 px square, drawn as a body background with two linear gradients.

## Type
- Headings: Bricolage Grotesque (SIL OFL)
- Body: Inter (OFL)
- Mono (annotations, labels, cursor readout): JetBrains Mono (OFL)

## Home page hero
A graph-paper page where one big taped code card (see "Hero code card") opens the page. It holds the name; there is no name tag, no arrow, no tagline and no email on Home (the email is on the Contact page). The headline is the one `h1`, kept in the HTML for screen readers and search but not drawn on screen (`sr-only`); the card carries the first impression. Small mono margin notes read like "fig. 1". Project cards sit taped on at slight angles.

Copy (text approved by the human; never invent facts about the human, see `portfolio-safety.md`). It lives in `src/data/profile.ts` and `src/data/projects.ts`, which are the source of truth:
- Headline: "I build full-stack apps with Spring Boot and React."
- Tagline: "Programmer/Analyst · Spring Boot, React and React Three Fiber · Metro Manila" (data only; not shown on Home since S9 chunk 5)
- Project cards: the real project titles, thesis first (see `src/data/projects.ts`)

Still a placeholder until the human supplies the text:
- Margin notes: `TODO(human): fig. 1 caption` (deferred until the human supplies the text)

## Hero code card
A big taped note, the only visible element of the Home hero (`HeroSnippet`, text in `src/data/hero-snippet.ts`, the human's own words). A white `surface` card with a `border-2 border-rule`, `Tape`, an `aria-label` "About me, as code" (the accessible name only, nothing visible, so nothing extra is copied) and a `pre` > `code` in mono. Ink on white, with tokens for the kinds: `tomato` keyword, `blueprint` property, `ink` string, `muted` punctuation (all AA on white). Long lines wrap inside the card, so nothing scrolls sideways. The mono type steps up with the screen (16.8 px below 640 px, then 18, 23.2, 32.8 and 43.2 px from 640, 768, 1024 and 1280 px: `text-code-sm sm:text-lg md:text-code-md lg:text-code-lg xl:text-code-xl`, the custom steps being theme tokens). The longest line is 42 characters. With a classic 17 px scrollbar counted, at the thinnest point of each step it fits on one line with at least 20 px to spare (text box vs line: 491 vs 454 px at 640, 619 vs 585 at 768, 859 vs 827 at 1024, 1115 vs 1089 at 1280); a test checks this arithmetic. Below 640 px the lines wrap. The card hugs its code (`w-fit max-w-full mx-auto`), so its left and right padding are equal and it stays centred; it takes the full width only on phones. The padding steps up with the type (`p-6`, then `lg:p-8`) and is the same on all four sides. On Home the container is wider than the page column (`PageShell wide`, `max-w-wide`, 90rem) so the type can grow on big screens; the projects sit in an inner `max-w-page-inner` column, so they keep their width. The text is all in the static HTML; after load each character fades in one after another, about 14 ms apart and at most 2.6 seconds in all (`type-in` in `globals.css`, a per-character `--type-delay`, opacity only, so the card never changes size). The cursor stays hidden until the last character has appeared, then blinks 6 times (about 4.8 seconds, under the 5 second limit of WCAG 2.2.2) and stays as a steady visible block. CSS only, no timers. The card tilts toward a fine pointer up to 4 degrees with the lift shadow (`TiltCard` with `maxTilt={4}`, wrapper `mx-auto w-fit max-w-full` so the shadow hugs the card); under reduced motion or without a fine pointer it stays still. The run about link sits outside the tilt wrapper. Under reduced motion all the text shows at once and there is no cursor. No highlight library. The h1 stays the headline, screen-reader-only.

## Run about control (S10 chunk 2, ADR 0032)
A taped label under the hero card, `▶ developer.about()` in mono (`RunAbout`, a `next/link` to `/about/`), the way into the About page. The triangle is `aria-hidden`; an sr-only part gives the accessible name "developer.about(), opens the About page" (the visible text is inside it). It is centred, tilted a little against the card, `text-lg`, with `mt-8` between it and the card. It shows when the typing ends: `[data-run]` in the no-preference block runs `run-reveal` (visibility and opacity, 0.3 s, fill `both`) after `--run-delay`, the same value as the cursor delay (`typingEndMs`). Visibility is animated as well as opacity so the link cannot be focused or clicked while it is invisible. Under reduced motion, without CSS animation or without JavaScript it shows at once. Its navigation is the one that plays the Home to About transition (next section).

## Note navigation (S11 chunk 1, ADR 0033)
The header bar is gone (no bottom border, no strip background, no underline tabs). The navigation is three taped sticky notes in one row along the top of every page: Home, About, Contact (`SiteHeader`, `NavLink`). The `header` and `nav` named Main are the same, and each note is a real `next/link`, so the links work without JavaScript. A note is a `surface` card with `border-4 border-rule` (the same border width on every note, so the box does not change between pages; the bold label of the current note can still add a pixel or two), a narrower `Tape` (`w-12`) and a small tilt (`-rotate-2`, `rotate-1`, `-rotate-1`), `px-4`, `min-h-11` (a 44 px target). The current page's note (`aria-current="page"`) is flat, has an ink border (`border-ink`) and a bold label, so it differs by more than colour. The row sits in the page column (`max-w-page`, same side padding as the content), centred above the centred hero card, with a `gap-4` (`gap-8` from 640 px) and top padding for the tape. It stays on one line at 360 px (about 270 px of notes and 32 px of gaps in 328 px, with the tapes about 50 px apart). The focus ring is the global one. Nothing moves yet; motion comes in S11 chunk 2.

## Approved comp decisions (2026-11-08)
- Page width 1120 px (the `page` container token, 70rem).
- Grid 32 px, drawn on the body.
- Headings are bold Bricolage Grotesque with tight letter spacing. Base sizes: h1 2.875rem, h2 2rem (2.5rem from 768 px), h3 1.625rem. The project-card title is 24 px (`text-2xl`) at every width, by the human's choice.
- Borders: the comp draws 1.5 px borders. The build uses `border-2` (2 px), because `ST-05` forbids arbitrary values such as `border-[1.5px]`. If the 0.5 px ever matters, add a border-width token instead.
- No dark theme (ADR 0004).

## Project cards
- A white `surface` card with a `border-2 border-rule`, padding, and a translucent blueprint tape strip (`Tape`, `bg-blueprint/30`, slightly rotated) at the top.
- In the grid the cards alternate `rotate-1` and `-rotate-1` (at most 2 degrees), so they look taped on by hand.
- Content order: tape, the cover, year line (mono, `muted`), the title as plain text, then the Pick up button on Home. The cover is the one link to the case study (its name is "<title> case study"). The summary, tags and the repository and paper links are not on the card; they are in the Pick up overlay (ADR 0030).
- The covers are original illustrations drawn in the theme colours (`ProjectCover`), not screenshots; a project can set a real `cover` image later.
- Tags (in the overlay) are stickers: a `surface` fill, a 1 px ink border, mono text.
- Home holds the grid (`ProjectGrid`) with every project and its Pick up button.

## 3D tilt on project cards
`TiltCard` (`src/components/animations/TiltCard.tsx`) wraps each card. ADR 0003 is partly accepted: `TiltCard`, `ScrollRuler` and `KineticHeadline` (the latter no longer on Home, S9 chunk 5; the component stays unused, see follow-ups); the crosshair cursor, the word swap and scroll-driven drawing are still Proposed. `framer-motion` stays inside `src/components/animations/` (`ST-02`).
- With a fine pointer, the card tilts toward the pointer in 3D (at most 10 degrees) and its shadow grows with the lift (`Elevation`: one spring drives the lift and the shadow's opacity, so the shadow never switches on in one frame). It settles when the pointer leaves.
- Keyboard focus on the cover link gives an equivalent lift, and the focus ring stays visible.
- With reduced motion, or on touch (no fine pointer), the visitor gets the static card with no transform (`A11Y-03`).

## Pick up a project note (S7, ADR 0028 Accepted)
On Home each project card has a "Pick up" button. It is in the static HTML as `hidden` and is shown only after the page hydrates, so a visitor without JavaScript never sees a dead control. The cover link still opens the case study, with or without JavaScript.
- **Overlay.** Pick up opens a native `dialog` (`ProjectOverlay`) with the project's year, title, summary, tags, repository and paper links, and a "Read the full case study" link. It shows only data that already exists. "Put back", Escape and a click on the backdrop close it; a click inside the panel does not. Focus moves to "Put back" on open and returns to the Pick up button on close. The page behind is inert and its scroll is locked in CSS (`html:has(dialog[open])`, with `scrollbar-gutter: stable` on `html`). No history entry is added.
- **Flight (pick up).** A paper sheet inside the dialog starts at the card's measured place. The card dips, one tape end peels to about 50 degrees, the sheet lifts with a growing shadow, swings toward the viewer with a small overshoot and lands in the panel (about 0.8 s after the click). The details fade in after it lands, so text never scales. The grid card goes invisible but keeps its space.
- **Flight (put back).** The sheet flies back to the card's current place, measured again at close time, turns to the card's resting tilt, its shadow shrinks and the tape presses flat. The dialog closes only after it lands (about 0.8 s). Extra presses during the return are ignored, a close during the opening reverses from where the sheet is, and a bare browser `close` event resets everything at once.
- **Neighbours make room.** When a card is lifted by hover or focus, the other cards ease up to 6 px away from it (measured from the real card centres, so it is vertical in one column) and drift back. It is translate only, on the same wrapper as the tilt (`NeighbourField` and `useMakeRoom`), so the grid items and their tilt classes are unchanged. Nothing moves under reduced motion or touch, and the field pauses while the overlay is open (it reads that from `PickupBoard`). After the overlay closes, the focused Pick up button lifts its card but the neighbours stay at rest until the next lift.
- **Only transforms and opacity**, springs, `framer-motion` plus CSS 3D. No React Three Fiber and no new dependency.
- **Reduced motion:** the overlay opens and closes at once, with no flight (the pickup is still available). **Touch:** the cards do not tilt, lift or make room, but the flight still plays when Pick up is tapped (a tap is not a hover). **No layout or zero-size card:** the overlay opens at once.
- Files: `PickupBoard` (button and open state), `PickupDialog` (the dialog and both flights, shared with the résumé pocket), `ProjectOverlay` (the project's content inside it), `Elevation` (lift and shadow spring), `NeighbourField` (the neighbours' room, `useMakeRoom`), `TiltCard` (tilt, lift and the card's part in the neighbour field), `useMediaQuery` (the shared media-query hook under the reduced-motion and fine-pointer hooks), `pickupFlight` (the pure flight maths: boxes, the plan, the sheet's transform), `boardState` (the open-state context the neighbour field reads), `useHydrated` (shows the controls only after hydration), and `ProjectDetail` (the overlay's content), in `src/components/animations/` and `src/components/sections/`.

## Experience folder (S8 chunk 1, ADR 0029 Accepted)
On About the Experience entries are documents in a manila folder (`ExperienceFolder`). The `h2` "Experience" and the page's other sections are unchanged.
- **What the visitor sees (motion allowed).** After the page hydrates the folder is closed: a manila cover, laid over the tray, lists each role with its organisation and dates. "Open the folder" (or a click on the cover) tips the cover back, hinged at the top, so it falls away behind. The documents slide out of a pile to their places, one after the other (about 0.85 s in all). "Close the folder" reverses it (about 0.95 s): the documents go back to the pile and the cover comes down over them.
- **Open is the static state.** In the static HTML, without JavaScript, before hydration and with reduced motion the folder is open: every document is visible and the cover is `hidden`. The toggle and the Bring forward buttons are in the HTML as `hidden` and show after hydration (like Pick up), so a visitor without JavaScript never sees a dead control. With motion allowed the folder then closes at once, with no animation and no layout change, because the cover sits over the tray (decision R4: if the human sees an open-then-closed flash on a real reload, the fallback is to stay open until the visitor closes it).
- **Controls.** "Open the folder" and "Close the folder" is one real button with `aria-expanded` and `aria-controls`. Each document has a Bring forward button (no `aria-pressed`: the label carries the state and becomes "Put it down"): one document at a time lifts for reading while the others step back a little. Escape, pressed inside the forward document, puts it down and returns focus to its button. Closing puts a forward document down first. Closing with focus inside a document moves focus to the toggle first. Presses during the motion are ignored. These are the only new visible words.
- **Closed and open for assistive technology.** Closed: the documents are `inert`, and the cover's list of roles and dates is what a screen reader reads. Open: the cover is `inert` and hidden.
- **Springs** (from the design prototype's interaction map): cover 150/17, documents 260/21, the lift reuses `Elevation`. Only transforms and opacity. Measured in jsdom with real timers: open settles at about 0.84 s and close at about 0.95 s from the press; the human tunes them in the browser.
- **Reduced motion.** Starts open; the toggle opens and closes at once (the cover appears or goes at once, the documents stay put); a forward document is lifted at once with no spring. Turning reduced motion on during a transition jumps to the end state. **No layout, or a zero-size document:** opens and closes at once. **No entries:** nothing is rendered. **One entry:** works, and no other document steps back.
- Files: `ExperienceFolder` (the folder, its cover and its documents), `ExperienceDocument` (the document's text), `Elevation` (the lift), `useHydrated` (a hook that is true only after hydration), and `pickupFlight.ts` (`hasSize`, `clamp01`), in `src/components/animations/` and `src/components/sections/`.

## Skills stickers (S8 chunk 2, ADR 0029)
On About, after "Also", an `h2` "Skills" holds five skill groups (an `h3` each: Back end, Front end and 3D, Data and vision, Testing and practice, Systems and tools). Each skill is a sticker. The list is `skills` in `src/data/experience.ts`; its order is the display order, and every skill and note was confirmed by the human.
- **What the visitor sees.** A sticker is a white `surface` label with a 2 px ink border, rounded corners, a soft shadow and a slight tilt (1 to 2 degrees, fixed by its position in the group, never random). A skill with a "used in" note is a sticker you can choose; choosing it shows the note on the group's note line, under the stickers. With motion allowed the sticker also peels up, turns to a second fixed angle (3 to 4 degrees away) and presses back with one corner still lifted (a small folded flap at the bottom right). Choosing it again, or another sticker in the group, re-sticks it flat. Only one is chosen per group.
- **Without JavaScript.** Each noted sticker is a native `details` with a `summary`, so choosing it opens its note with no JavaScript (Enter and Space work). The `name` attribute keeps one open per group in current browsers; a small click handler does the same for older ones. A chosen sticker is shown by CSS alone (a tomato border on `paper`). A skill with no note is a plain sticker: no disclosure, no control (never a dead control). The static HTML is the finished state (ADR 0023): the same elements before and after hydration.
- **No layout shift.** The note is placed on the group's note line, which has space reserved (two lines at 360 px), so choosing a sticker moves nothing. A long skill name wraps inside its sticker.
- **Motion (after hydration, motion allowed).** Springs 260/21 for the peel, the turn and the re-stick, 520/20 for the press back; the hover lift (fine pointer only) is `Elevation`'s spring. The turn starts 0.12 s and the press 0.27 s after the choice. Transforms and opacity only: the sticker's translate, scale and rotate, and the corner's scale (0 at rest; the corner is present in every state, so no node is added or removed). Measured in jsdom with real timers: a choice settles at about 0.7 s and re-sticking at about 0.45 s; the human tunes them in the browser.
- **Reduced motion:** no lift, peel or turn; the note still appears and the chosen look still shows. **Touch:** no hover lift; a tap still chooses. **Keyboard:** each noted sticker is reachable with Tab and has the standard focus ring; the hover lift does not follow keyboard focus (the ring is the cue). **Empty group:** not rendered. **No skills:** no Skills heading.
- **Not the project tags.** Project tags (see "Project cards") are small, flat, square-cornered mono labels with a 1 px border. Stickers are bigger (44 px tall), sans, semibold, rounded, shadowed and tilted, and they can be chosen. Do not style one like the other. The only new visible words are the skill names, the notes and the "Skills" heading (the group names are the plan's).
- **Colours.** Tokens only. Text: ink on `surface` 17.14, ink on `paper` (a chosen sticker) 15.79, the note in `muted` on `paper` 6.85 (the rows above). The tomato chosen border is a graphic (needs 3): tomato on `paper` 4.92.
- Files: `SkillsSection` (the heading and the empty case), `SkillStickers` (the groups, the markup and the motion), `Elevation`, `useHydrated`, `useReducedMotion` and `useFinePointer`, in `src/components/sections/` and `src/components/animations/`; data in `src/data/experience.ts`.

## Résumé pocket (S8 chunk 3, ADR 0029)
On About, last, an `h2` "Résumé" holds a manila back-cover pocket with the top of a paper sheet showing above it, a "Pull out the résumé" button, and, only when the file exists, a "Download résumé (PDF)" link.
- **What the visitor sees (motion allowed).** "Pull out the résumé" slides the sheet up out of the pocket (96 px, about 0.2 s), then the same flight as a project note brings it to the viewer in an overlay (`PickupDialog`), and the details fade in after it lands. The sheet has no tape. "Put back", Escape and a click on the backdrop fly it back to the pocket, the dialog closes after it lands, and the sheet slides down into the pocket. Focus moves to "Put back" on open and returns to "Pull out the résumé" on close. No history entry is added. Measured in jsdom with real timers, from the press: the sheet is out of the pocket at about 0.35 s (0.21 s of it is the spring), landed at about 1.0 s, details readable at about 1.2 s; on put back the dialog closes at about 0.78 s and the sheet is in the pocket at about 1.0 s. The human tunes them in the browser.
- **The sheet (`ResumeSheet`) shows only data already on the site**, read from `src/data`: the name and headline, then Experience (role, organisation, dates, summary), Education, Also and Skills (each group's skill names). The section names are the page's own headings. It never shows a phone number, an address, an ID number, or the email. The only new visible words are "Résumé", "Pull out the résumé", "Put back" and "Download résumé (PDF)". The privacy tests (`ResumeSheet.test.tsx`, `about/page.test.tsx`) list what it renders and check for phone-like numbers, `@` and street-address words.
- **The file.** `Profile.resume` is a path under `public/` (`/resume.pdf`, the human's redacted export). The page link and the sheet link both use `withBasePath` and the `download` attribute, and `src/lib/resume-file.test.ts` fails if the file is missing. If `Profile.resume` were unset there would be no Download link at all, never a dead one. The PDF was published on 2026-12-01 after the human redacted it and approved it (`docs/follow-ups.md`).
- **Without JavaScript and before hydration.** The section is `hidden` when there is no file (nothing to do without JavaScript), and the button is `hidden` until hydration. With a file the section shows and the page link works without JavaScript. The dialog is not in the HTML: it is mounted only after a press. The tree is the same before and after hydration (TE-04).
- **Reduced motion:** the dialog opens and closes at once, the sheet stays in the pocket, no flight. **Zero-size pocket sheet:** opens at once, with no slide. **Zero-size panel:** opens after the slide with no flight. **A close during the opening** reverses from where the sheet is (as the project note). **Extra presses during the return** are ignored. **A bare `close` event** resets everything at once. **A long sheet on a 360 px phone** scrolls inside the panel (`max-h-11/12`).
- **Pocket look.** The pocket is 300 by 256 px: a `manila` front with a `manila-edge` border, and a white `surface` sheet with grey `rule` bars, tilted 1 degree. The whole sheet wrapper is hidden while the sheet is away and shown again in the same task as `close()`. Colours are tokens only. The sheet's text sits on `surface` (ink 17.14, muted 7.43, blueprint link 6.44, the rows above). The pocket front carries no text.
- Files: `ResumePocket` (the pocket, the slide, the button, the open state), `PickupDialog` (the dialog and both flights), `ResumeSheet` (the sheet's content and the Download link), `Elevation` (the shadow grows as the sheet is pulled), `useHydrated`, `useReducedMotion` and `pickupFlight`, in `src/components/animations/` and `src/components/sections/`; data in `src/data/`.

## About photo
The profile photo is a taped print: a `surface` frame with `border-2`, a slight `rotate-1` and tape on top. The file and its alt text are the ones the human approved.

## About echo card
A small taped card at the very top of About, above the `h1`, that shows the one command line `> developer.about()` in mono type with the hero code colours (prompt and punctuation `muted`, `developer` `ink`, `about` `blueprint`). It is text in the HTML, not a heading, adds no landmark, and is hidden from assistive technology (`aria-hidden`) because it only echoes the command on Home; the page title is the `h1`. It is the landing piece for the Home to About transition in ADR 0032 (chunk 3): it is the card Home morphs into. It has no motion of its own.

## Home to About transition (S10 chunk 3, ADR 0032)
Pressing `developer.about()` morphs the hero code card into the small About echo card in about 0.5 s (ease-out) while the rest of the page cross-fades in 0.25 s. Both cards carry the same view transition name, `hero-card` (`HeroCardTransition`, React `ViewTransition`): on Home the `figure` that is the card box (inside the tilt wrapper, so the lift shadow and the tilt wrapper are not part of the snapshot), on About the `data-echo` div. The link is tagged `transitionTypes={['run-about']}`, and the morph and the cross-fade play only for that type, so the note links, Back and Forward navigate plainly (the browser makes no animation for them; the named elements are set to `none`). The rules live in `globals.css` inside the no-preference block (`.morph` group, image pair, old and new; `:active-view-transition-type(run-about)` for the page cross-fade). Under reduced motion a separate block sets `animation: none` on every view transition pseudo-element, so the browser's default cross-fade cannot play either, and the link just navigates. A browser without view transitions (Firefox and Safari at the time of writing) navigates plainly. Focus: the link sets a flag in `sessionStorage` on a plain click; `ArrivalFocus` on About reads and clears it after mount and, if it was set, focuses the `h1` (made focusable with `tabindex="-1"`). A direct visit or any other navigation never moves focus. The static HTML of both pages is unchanged by all of this. The browser's default root cross-fade is switched off for every other navigation, so a future page turn between all pages must reverse that rule.

## Case-study body (MDX map)
`MdxContent` passes a `components` map to the compiled MDX (`src/components/sections/MdxContent.tsx`), so case studies are styled with token classes and standard utilities, not hand-written CSS: `h2` gets a tomato top rule, lists get bullets or numbers with spacing, links are blueprint and underlined. The body is capped at `max-w-prose`.

## Motion
Shared rule (ADR 0023): the static HTML and the first browser render are the finished state. Motion only starts after the page has hydrated and only when the visitor allows it, so without JavaScript, before hydration and with reduced motion the page looks complete.

Built (S6, M1 to M5):
| Piece | What it does |
|---|---|
| 3D tilt on project cards | `TiltCard`, described above. |
| Scroll progress ruler | `ScrollRuler`: a thin bar at the left edge of Home that fills as you scroll. Decorative (`aria-hidden`). Hidden under reduced motion. |
| Hero arrow draw | `SketchArrow` with `drawIn` draws on load with a CSS stroke animation (`sketch-draw` in `globals.css`). No longer on Home (S9 chunk 5); the component stays unused, see follow-ups. |
| Code card typing | `HeroSnippet` with `typed`: each character fades in by CSS (`type-in`), then a cursor blinks 6 times and stays visible. Reduced motion shows all text at once. |
| Pointer depth on the hero | `PointerDepthField` with `PointerDepthLayer`: no longer used on Home (the hero card tilts with `TiltCard` instead). Translate only. |

Built (S7, physical interactions part 1; described under "Pick up a project note" above):
| Piece | What it does |
|---|---|
| Shadow follows the lift | `Elevation`: the card's shadow grows and shrinks with the lift spring. |
| Pick up and put back | `PickupBoard` and `ProjectOverlay`: the note flies from its card into an overlay and back. |
| Neighbours make room | `NeighbourField`: the cards next to a lifted card ease up to 6 px away. |

Built (S8 chunk 1, physical interactions part 2; described under "Experience folder" above):
| Piece | What it does |
|---|---|
| Experience folder | `ExperienceFolder`: the cover tips back from its top edge, the documents slide out of a pile, and Bring forward lifts one document. Open and static without JavaScript, before hydration and with reduced motion. |

Built (S8 chunk 2; described under "Skills stickers" above):
| Piece | What it does |
|---|---|
| Skills stickers | `SkillStickers`: a chosen sticker peels, turns and presses back with one corner lifted; hover lifts it on a fine pointer. Native `details`, so choosing works without JavaScript; no motion under reduced motion. |

Built (S8 chunk 3; described under "Résumé pocket" above):
| Piece | What it does |
|---|---|
| Résumé pocket | `ResumePocket` and `PickupDialog`: the sheet slides out of the pocket, flies into a dialog and back. No tape. Instant under reduced motion. |

Not built yet (see "Next motion story" in `docs/follow-ups.md`):
| Piece | Plan |
|---|---|
| Crosshair cursor | An overlay with a live x/y readout; the normal cursor is kept. |
| Tagline word swap | Cycles only the three stack names already in the tagline. No longer applies on Home, which shows no tagline (S9 chunk 5). |
| Page transitions | Probably enter-only, decided after a spike. |
| Card corner peel | Not started. |
| Scroll-driven draw | A `framer-motion` wrapper for later sketches. |

All `framer-motion` code lives in wrappers under `src/components/animations/` (`ST-02`); the code card typing is plain CSS (the arrow draw and the headline settle are plain CSS too, but no longer on Home, S9 chunk 5).

## Fallbacks
| Situation | Behaviour |
|---|---|
| `prefers-reduced-motion` (`A11Y-03`) | The finished static state: the card shows all its text at once with no cursor, the ruler is hidden, there is no tilt and no depth drift. Pick up still opens the overlay, instantly and with no flight. The Experience folder starts open, and its toggle and Bring forward work at once with no motion. Skills stickers do not lift, peel or turn, and the note still appears. The résumé sheet stays in the pocket and the dialog opens and closes at once. |
| Touch device or no fine pointer | The static hero and static cards: no tilt, no depth effect, no shadow change. The scroll ruler stays. Pick up still works. |
| Keyboard focus (`A11Y-02`) | Every hover effect also triggers on focus, with a visible focus ring, except the pointer depth effect and the Skills stickers' hover lift. The hero card's tilt is also hover-only: the card has no focusable content, so focus never lifts it. Those are decorative: they carry no information and no action, so a keyboard visitor loses nothing. A sticker is operated with Enter or Space, its focus ring is the cue, and its note and chosen look still show. |

## Risks to watch
- Lots of SVG drawing is the most effort. Start with a few reusable sketches.
- Faint grid behind text: test legibility on real screens.
- Test scroll effects on a mid-range phone before adding more.

## Not yet decided
- Dark theme (R-10, "should have"): see `docs/adr/0004-dark-theme.md`.
- Hosting: deploying to GitHub Pages is on hold. The `basePath` is set by one env var (`NEXT_PUBLIC_BASE_PATH`, read in `next.config.mjs`); unset or empty means no prefix.
