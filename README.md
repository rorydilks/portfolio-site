# Portfolio site

A single-page, mobile-first portfolio for Rory Dilks (Year 12): "Five live apps. 46 versions. 28 days. That's what my AI team ships when I'm in charge." It has a counted proof point, a "What I bring" section, a case study for each of the five apps (opened as a sheet), a short "How I work" section, a "Download my CV" button for his public one-page CV, and one primary action, a "Get in touch" mailto button.

**Live:** https://rory-dilks-portfolio.lifts-220f.workers.dev

Designed and directed by Rory Dilks, built with AI agents.

<p>
  <img src="web/images/econ-today.png" width="230" alt="Revision app">
  <img src="web/images/fitness-home.png" width="230" alt="Gym app">
  <img src="web/images/pay-home.png" width="230" alt="Money app">
  <img src="web/images/maths-home.png" width="230" alt="Maths app">
</p>

This repository is a sanitised copy of the source, published on GitHub as a portfolio piece. It does not include secrets, Cloudflare account or database ids, `node_modules`, deploy caches or design-review screenshots.

Current version: **v4.8.1 (draft, not live)** (7 December 2026): the Download my CV file is the new public CV, which says “five live apps” and adds a Maths revision app bullet under Projects. The hero standfirst now says “Five live apps I designed and directed”, to match the headline. v4.8 (7 December 2026): the Maths revision app is added everywhere the other apps appear (a fifth phone in the hero, its own case study, a Working on sheet and What I bring). The headline is now “Five live apps. 46 versions. 28 days.” (app releases 9 Nov to 6 Dec). Economics and Spanish case studies include v1.2.2 and v1.5.1. How I work says that since 4 December 2026 Rory also makes small changes to this site himself in Grok Build and checks each change before it goes live, and shows 180+ Critiquito findings. The Grok Build sheet records his second edit. Critiquito's v4.8 review found no blockers (items 76 to 85); Rory applied item 77 and swapped the headline order, and left item 76 and the other findings alone. Workings for every changed number are in `docs/v4.8-figures.md`. v4.7 (7 December 2026): How I work now has three evidence lines (150+ Critiquito findings, 1,251 Spanish cards, and 33 passes on the tutoring site). Rory wrote this in Grok Build. Critiquito items 72 to 75 applied: the list is left-aligned, the figure is "33", the GitHub chevron follows the last word, and there is space above the GitHub link. The headline stays “42 versions. Four live apps. 24 days.” v4.6 (6 December 2026): How I work now says that since 4 December 2026 he also makes small edits himself in Grok Build. What I'm working on is updated 6 December, adds a “Learning to code with Grok Build” sheet (idea, decided, result, next step), and the Spanish vocab next step records 8 classmates signed up. Critiquito items 55 to 58 applied. The headline stays “42 versions. Four live apps. 24 days.” (still the four apps, 9 Nov to 2 Dec). v4.5.2 (6 December 2026): the How I work Check step now says “Nothing ships without my sign-off.” v4.5.1 (3 December 2026): the four app repos are private, so the case studies no longer have “View the code” links. The How I work line is now one phrase, “The code for this site is public on GitHub”, and it points at the portfolio-site repo. The Economics sheet labels its checks as 17 unit, 18 server and 183 end-to-end. v4.5 (2 December 2026): Critiquito's v4.4 live-site fixes, re-checked and passed, then two last tweaks Rory approved. Live dots are one dark teal (#0C4E63), and the Working on intro is two short lines. The hero says 42 versions, and Economics lessons are about photos and notes. v4.4 dropped the line that no one had said yes to a website pitch yet. v4.3 added What I'm working on and the header CV link.

## What I directed

Rory Dilks chose the wording, the live app links, lifeguarding in the Pay & Goals text and the contact button. He asked for the same feel and fonts as his tutoring site, with its own colour scheme, then a phone-stack hero like that site's full-screen motion. An AI agent, Digby, built and tested the site. Critiquito reviewed the design, and those fixes were shipped. Rory did not write the code himself. Since 4 December 2026 he has made small HTML edits to this site in Grok Build, using its AI agent and checking each diff; his edits shipped in v4.5.2 and v4.7.

## Look

Layout, motion and fonts follow the feel of the tutoring site (Source Serif 4 headings, Instrument Sans body, floating pill header), with a different palette on purpose: stone paper, near-black ink and a deep sea accent. The hero stacks one phone per app (five) and lays them out in two rows on a phone. Each app section has a 3px top rule in that app's own button colour. App screenshots swipe sideways on a phone, and each case study opens as a bottom sheet on a phone or a side panel on a laptop (it opens in place with no JS, and prints open). Reveals only apply to headings and screenshot strips, and everything is visible with no JS or with `prefers-reduced-motion`. No emojis.

Screenshots in `web/images/` are from test or empty accounts, resized to 720px wide. The Pay & Goals split is demo data, not a real payslip.

## Tech

- Plain HTML, CSS and JavaScript in `web/`, served by a Cloudflare Worker (`rory-dilks-portfolio`) with static assets.
- No database and no accounts. The Worker just passes requests to the assets binding.
- The draft banner and the `noindex, nofollow` tag sit inside `<!-- build:draft:start -->` and `<!-- build:draft:end -->` blocks in `web/index.html`. `npm run deploy` copies the site to `.deploy-web`, removes every such block, refuses to continue if any draft text is left, and then runs Wrangler. The local preview keeps both.

## Local preview

Open `web/index.html` in a browser, or serve the `web/` folder. The local copy still has the draft banner and noindex tag. Those are stripped only when deploying. `npm run build:check` builds the stripped copy in `.deploy-web` and stops without deploying.

## Deploy

```bash
npm run deploy
```

That is the same as `node tools/deploy.mjs`. It needs Wrangler credentials in the environment. No account or database ids are stored here. This repository is a source copy and is not wired to anyone's Cloudflare account.

The live Worker is `rory-dilks-portfolio` at https://rory-dilks-portfolio.lifts-220f.workers.dev.

## Layout

```
web/                 the site (HTML, CSS, JS, images, public CV PDF)
worker/src/index.js  passes requests to the assets binding
wrangler.toml        Worker name rory-dilks-portfolio (no account id)
tools/deploy.mjs     strips the draft blocks, then deploys (--dry-run stops before deploying)
```

## Licence

All rights reserved. The source is public so it can be read as a portfolio piece; it is not licensed for reuse. Fonts load from Google Fonts (SIL Open Font License); none are self-hosted here.
