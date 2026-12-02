# webportfolio2

My personal web portfolio: a creative showcase plus a general site (about, projects, contact).

**Status:** in development. The home (a code-snippet card that types itself out, with the project index below it), about and contact pages and the case studies are written. The styled look (graph-paper notebook, taped cards and sticky notes) is done, and so is a good part of the motion: the card on Home tilts toward the pointer, the project cards tilt, carry an original cover illustration and pick up into an overlay and put back, the navigation is three taped sticky notes, and a scroll ruler runs down the page. The About page is a small physical desk too: the Experience is a folder that opens, the skills are stickers that peel and re-stick, and the résumé slides out of a pocket, with a Download link for the PDF. The blog and the remaining physical interactions (the About note travelling from the top row to its heading, the blueprint unfold, the page turn and the Contact writing) are planned, and the deployment to GitHub Pages is on hold.

## What is in it

| Page | Route |
|---|---|
| Home (showcase and project index) | `/` |
| About (experience folder, education, photo, skills, résumé download) | `/about/` |
| Case study, one per project | `/projects/[slug]/` |
| Contact (links only, no form) | `/contact/` |

Projects are typed data in `src/data/projects.ts` plus one MDX case study each in `content/projects/`. A test fails if the two disagree. Adding a project means adding those two things and no other code.

## Built with

Next.js (App Router, static export), TypeScript, Tailwind CSS v4, Velite with MDX, Framer Motion (the card tilt, the project pickup and the small motion pieces), Vitest and Testing Library, ESLint.

## Getting started

You need Node 22.12 or a newer 22.x, or Node 24.

```bash
npm install
npm run dev      # start the dev server at http://localhost:3000
npm run check    # type check, lint, tests, hook self-test and the static build
npm run publish-review   # the diff against origin/main of everything that becomes public
```

`npm run content` turns the MDX files into typed data in `.velite/`. It runs by itself before `dev`, `build`, `test` and `typecheck`. The static site is written to `out/`.

## Folders

| Folder | What lives there |
|---|---|
| `src/app` | Pages and layout |
| `src/components` | `global/` (header, footer), `sections/` (page parts) and `animations/` (the motion pieces: tilt, pickup overlay, Experience folder, skill stickers, résumé pocket) |
| `src/data` | Profile, experience and project data |
| `src/lib` | Shared types and small helpers |
| `content/projects` | MDX case studies |
| `docs` | Requirements, spec, standards, glossary and decision records (`docs/adr`) |
| `.claude` | Not published: the author's local rules, agents, commands and hooks for the Claude Code workflow |

## How it is built

Every code change is made test first with Claude Code, in small functionality modules. Each module passes `npm run check`, and a second agent reviews it before it is committed. The rules live in `CLAUDE.md` and `docs/standards.md`.

## Privacy

My original resume and photos are kept in a git-ignored `private/` folder and are never committed. What is published is the small web copy of the photo and one redacted PDF export of the resume (`public/resume.pdf`), with the phone number and home address removed. A test (`src/lib/privacy.test.ts`) fails if a phone number or an unapproved email address appears in a tracked text file, and the About tests check the rendered text for phone numbers, emails and street words. A script (`npm run check-pdf`) and a test read the PDF's text layer for a phone number, an email address and an address, and its contents are also checked by hand before it is published.

## Credits

- The agentic workflow was simplified with ideas from [Matt Pocock's skills](https://github.com/mattpocock/skills).
- Credits for the assets used in each project are on its case study page.
- Fonts, all under the [SIL Open Font License, Version 1.1](https://openfontlicense.org):
  - Bricolage Grotesque, Copyright 2022 The Bricolage Grotesque Project Authors ([source](https://github.com/ateliertriay/bricolage)).
  - Inter, Copyright (c) 2016 The Inter Project Authors ([source](https://github.com/rsms/inter)).
  - JetBrains Mono, Copyright 2020 The JetBrains Mono Project Authors ([source](https://github.com/JetBrains/JetBrainsMono)).
