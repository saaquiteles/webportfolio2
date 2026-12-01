# ADR 0029: About page folder, stickers and résumé pocket

Status: Accepted by the human on 2026-12-02. Raised on 2026-12-01, when story S8 (physical interactions, part 2: the About page) started. The human approved the plan for S8 on 2026-12-01; this note records the decisions in it so the human can accept or change them.

## Decision
The About page gets three physical interactions, built with CSS 3D and `framer-motion` only, on top of static HTML that is already complete:
- an **Experience folder**: the Experience entries are documents in a manila folder with a cover (chunk 1, built);
- **Skill stickers**: each skill is a sticker that can be chosen, with a note about where it was used (chunk 2, not built yet);
- a **résumé pocket**: a résumé sheet slides out of a pocket and flies into a dialog, the same flight as a project note (chunk 3, not built yet).

## Gap
`docs/spec.md` lists the About page and the animation components, but not these three, a list of skills, or a résumé file. ADR 0023 says the static HTML and the first render are the finished state, and ADR 0028 built the pickup on a native `dialog`. The new pieces must follow both. Two new pieces of data are needed (the skills and a path to a résumé PDF), and the résumé PDF is personal data once it is public.

## Proposal
- **Static first (ADR 0023).** Without JavaScript, before hydration and with reduced motion, the folder is open and every document is readable. Every button that needs JavaScript is in the static HTML as `hidden` and shows after hydration, like the Pick up button. Motion starts only after hydration and only when the visitor allows it.
- **Experience folder (R4).** When motion is allowed, the folder closes at once after hydration, with no animation and no layout change (the cover sits over the tray), the way the design prototype starts. This is the one place where the page after hydration differs from the static HTML in content and not only in motion, so it is written down here. If the human sees an open-then-closed flash on a real reload, the fallback is to stay open until the visitor closes it.
- **Folder controls.** "Open the folder" and "Close the folder" is one real button with `aria-expanded` and `aria-controls`; a click on the cover also opens it. Each document has a "Bring forward" button (no `aria-pressed`: the label "Put it down" while forward carries the state, so a screen reader does not announce it twice): one document at a time, Escape puts it down. Closed means the documents are `inert`; open means the cover is `inert`.
- **R1 Drift check.** The new `SkillGroup` interface and the new `Profile` field are not hidden from `src/lib/spec-drift.test.ts` (for example with a `type` alias). This note carries the exact spec lines below; the human pastes them before the type lands.
- **R2 Skills shape.** One interface, `SkillGroup`, in `src/lib/types.ts`. The data goes in `src/data/experience.ts`, next to `Education` and `Highlight`, as ADR 0011 did. No new file. Every skill and note is one the human confirmed; an unconfirmed item is left out.
- **R3 Résumé file.** An optional `Profile.resume`, a path under `public/`, with the file at `public/resume.pdf` (no new folder) and a test that a set path has a file. The résumé sheet shows only data that is already public on the site, read from `src/data` and never from `private/`. The PDF is redacted by the human (not boxes drawn over private text) and published only after the human says so in the session.
- **R5 One flight, shared.** `ProjectOverlay` is split into a content-agnostic `PickupDialog` and a thin `ProjectOverlay` only in chunk 3, when the résumé needs it, with every S7 overlay test unchanged as the guard. Chunk 1 only moved the pure flight helpers to `pickupFlight.ts`, the board context to `boardState.ts` and `useHydrated` to its own file, so `NeighbourField` and `TiltCard` no longer import the overlay chain.
- **R6 Manila colours.** Three theme tokens, `manila` `#EADFC4`, `manila-in` `#E2D5B6` and `manila-edge` `#CBBB97`, used through Tailwind utilities (the style guard bans raw hex). Contrast was computed on 2026-12-01 and is in `docs/design.md`: ink on manila 12.94, muted on manila 5.61, blueprint (the focus ring) on manila 4.86 and on manila-in 4.42, all passing.
- **R7 Springs from the interaction map.** Folder cover 150/17, documents and stickers 260/21, flight 120/16, press 520/20. The return keeps S7's tuned spring. Stiffness and damping are the two numbers of a spring; "150/17" means stiffness 150, damping 17.
- **R8 Sticker angles** are fixed per position, not random, so tests are stable.
- **Only transforms and opacity, no new dependency, no 3D library.**

## Why
The prototype shows the three interactions on About. Keeping the static HTML complete means a visitor without JavaScript, or with reduced motion, loses nothing. Sharing the pure flight helpers and the springs keeps the site feeling like one set of paper objects instead of three separate effects. Leaving unconfirmed skills out and keeping the résumé sheet on public data means nothing private or invented can reach the page by accident.

## Consequences
- About gets heavier: it did not load `framer-motion` before. There is no About Lighthouse baseline yet; the human runs Lighthouse on About later, and it is not a gate for this story.
- jsdom has no layout and no real frames, so the tests inject boxes and prove order and "not stuck", not speed or look. The feel, the cover's hinge look, the open-then-closed flash on a real reload and the 360 px layout are the human's browser check after each chunk.
- The closed folder is as tall as the open one, because the cover sits over the full tray. If About feels too long on a phone, a shorter closed folder is a later change.
- The résumé PDF cannot be recalled once pushed; chunk 3 has its own rollback note for that.
- Chunk 1 added (all tracked once the human commits): `src/components/animations/ExperienceFolder.tsx`, `pickupFlight.ts`, `boardState.ts`, `useHydrated.ts` and their tests, `src/components/sections/ExperienceDocument.tsx`, three manila tokens in `src/app/globals.css`, an exported `LIFT_SCALE` in `Elevation.tsx`, `src/app/about/page.tsx` using the folder, and `docs/design.md`. The agent did not edit `docs/spec.md`, `docs/glossary.md` or any other ADR.
- **Lines for the human to paste into `docs/spec.md`** (the agent does not edit that file):
  - Data shapes, a new paragraph after the `Experience` line (before chunk 2):
    `` `SkillGroup` (in `src/data/experience.ts`, list `skills`): `name`, `skills: { name: string; usedIn?: string }[]`. The list order is the display order. Every skill and note is confirmed by the human (ADR 0029). ``
  - Data shapes, the `Profile` line becomes (before chunk 3):
    `` `Profile` (in `src/data/profile.ts`): `name`, `headline`, `tagline`, `intro`, `email`, `links: { linkedin, github }`, `photo?: { src, alt }`, `resume?: string` (path under `/public` to the redacted résumé PDF the human approved, ADR 0029). Everything in it is public. ``
  - Folder layout, the `public/` line becomes (before chunk 3):
    `` public/, public/images/   (web-sized images only), public/resume.pdf (redacted, approved by the human) ``
  - Animation components, new bullets:
    - `` `ExperienceFolder`: the Experience entries as documents in a folder with a cover listing roles and dates; "Open the folder" and "Bring forward" buttons. Open in the static HTML, without JavaScript and with reduced motion; closes at once after hydration when motion is allowed (ADR 0029). ``
    - `` `SkillStickers`: each skill a sticker; choosing one peels, turns and re-sticks it and shows where it was used. No motion under reduced motion; works without JavaScript (ADR 0029). ``
    - `` `PickupDialog`: the native dialog and the flight shared by `ProjectOverlay` and `ResumePocket`. `ResumePocket`: the résumé sheet slides out of a pocket and flies into the dialog; it shows only data already on the site. ``
    - `` Hooks: `useHydrated` (true only after hydration; buttons that need JavaScript are `hidden` until then). ``
- Words proposed for `docs/glossary.md` (the human decides; the agent has not added them). They assume ADR 0028's proposed "Sheet" and "Pickup", which are still undecided:

| Term | Meaning | Avoid |
|---|---|---|
| Experience folder | The folder on About that holds the Experience entries as documents; its cover lists roles and dates. | accordion |
| Document | One Experience entry shown as a paper inside the Experience folder. | card |
| Skill group | One titled group of skills on About. | category |
| Skill sticker | One skill shown as a sticker that can be chosen. | chip, tag (project tags are already drawn as stickers) |
| Résumé pocket | The back-cover pocket on About that holds the résumé sheet. | |
| Résumé sheet | The paper that slides out of the pocket and flies into the dialog. | preview |

- Rollback: `git revert` of each chunk's commit, newest first. Chunk 1 removes the folder and the refactor together; Home goes back to the S7 files. The spec lines the human pasted stay until the human removes them.
- Still open for the human: Q1 (how a sticker works without JavaScript; recommended a native `details` and `summary` per sticker), the skill list line by line, and the redacted résumé PDF with the explicit approval to publish it.
