# LibStart

Static Astro + Tailwind site (English and French). See README.md for commands and data rules.

- Pages in `src/pages/[lang]/`, text in `src/i18n/` (both languages must have the same keys).
- Never invent library facts. Unknown fields are left out; card rules need an official link and a date.
- Plain language, Canadian English, plain hyphens only, no implied affiliation with any library.
- WCAG 2.1 AA; keep `npm run test:unit` and `npm run test:e2e` passing.
