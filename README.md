# Calculadora de Boleta de Honorarios

Free calculator for Chilean *boletas de honorarios*: gross to net, or the gross amount needed to
receive a given net, with the Ley 21.133 withholding schedule (2025 14.5%, 2026 15.25%, 2027 16%,
2028 17%). It links to the paid spreadsheet "Control de Boletas de Honorarios 2027" on Gumroad.
Site: https://calculadora-boleta-honorarios.pages.dev

Part of RM Studio's portal experiment and the logic-spreadsheet line
(see `studio-docs/products/planillas/README.md`).

## Stack

Plain static site, no dependencies and no build step: `public/` is deployed as is.

- `public/calc.js`: withholding rules, pure and DOM-free (rounding to the peso, net-to-gross search).
- `public/app.js`: the page (input formatting, rendering, last input kept in `localStorage`).
- `tests/`: `node --test` on the rules.
- `tools/og.html`: source of `public/og.png` (screenshot at 1200×630).

## Run

```
pnpm test        # or: node --test tests/*.test.js
pnpm dev         # serves public/ on http://localhost:8080
```

## Deploy

Cloudflare Pages connected to `main`: no build command, output directory `public`,
project name `calculadora-boleta-honorarios`. Then add the site to Google Search Console and
submit `sitemap.xml`.

## Yearly upkeep

Rates are fixed by law until 2028. Each December, check the SII page, update `RATES` and the
page copy if needed, and bump the year in the title and the Gumroad link.
