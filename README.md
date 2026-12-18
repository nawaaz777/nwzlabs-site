# NWZ Labs site

Editorial site for [NWZ Labs](https://nwzlabs.com) and Fireroom, the weekly figures assistant for South African owner-operators. Static Astro site. Prices, WhatsApp links, and the sample week live in one file.

## Run

```bash
npm install
npm run dev
```

Dev server: http://127.0.0.1:4321

Production build:

```bash
npm run build
npm run preview
```

`npm run build` writes the static site to `dist/`. `node_modules/`, `dist/`, and `.astro/` are gitignored.

## Where things are

| Path | What it is |
| --- | --- |
| `src/pages/index.astro` | Home page and section order |
| `src/data/house.ts` | Prices, contact details, sample week, WhatsApp links |
| `src/styles/global.css` | Visual system: parchment, ink, ember, type |
| `src/scripts/site.ts` | Header, menu, sample questions, FAQ |
| `src/pages/` | Home, contact, terms, refunds, privacy, business details, 404 |
| `marketing/fireroom-90-day-marketing-plan.md` | 90-day marketing plan for Fireroom |

Pages: `/`, `/contact/`, `/terms/`, `/refunds/`, `/privacy/`, `/business/`.
