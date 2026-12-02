# Portfolio site

A single-page, mobile-first portfolio for Rory Dilks (Year 12): "I tell AI what to build, then check it". It has three counted proof points, a "What I bring" section, a case study for each of the four apps (opened as a sheet), a short "How I work" section, a "Download my CV" button for his public one-page CV, and one primary action, a "Get in touch" mailto button.

**Live:** https://rory-dilks-portfolio.lifts-220f.workers.dev

Designed and directed by Rory Dilks, built with AI agents.

<p>
  <img src="web/images/econ-today.png" width="230" alt="Revision app">
  <img src="web/images/fitness-home.png" width="230" alt="Gym app">
  <img src="web/images/pay-home.png" width="230" alt="Money app">
</p>

This repository is a sanitised copy of the source, published on GitHub as a portfolio piece. It does not include secrets, Cloudflare account or database ids, `node_modules`, deploy caches or design-review screenshots.

Current version: **v4.2** (2 December 2026): "View the code" links to all five public GitHub repos (v4.1 added the first four). v4 (live 2 December 2026) rebuilt the page around the employer argument; v3 added the phone-stack scroll hero and the richer page motion.

## What I directed

Rory Dilks chose the wording, the live app links, lifeguarding in the Pay & Goals text and the contact button. He asked for the same feel and fonts as his tutoring site, with its own colour scheme, then a phone-stack hero like that site's full-screen motion. An AI agent, Digby, built and tested the site. Critiquito reviewed the design, and those fixes were shipped. Rory did not write the code himself.

## Look

Layout, motion and fonts follow the feel of the tutoring site (Source Serif 4 headings, Instrument Sans body, floating pill header), with a different palette on purpose: stone paper, near-black ink and a deep sea accent. Each app section has a 3px top rule in that app's own button colour. App screenshots swipe sideways on a phone, and each case study opens as a bottom sheet on a phone or a side panel on a laptop (it opens in place with no JS, and prints open). Reveals only apply to headings and screenshot strips, and everything is visible with no JS or with `prefers-reduced-motion`. No emojis.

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
