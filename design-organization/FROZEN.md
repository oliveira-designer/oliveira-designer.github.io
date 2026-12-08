# FROZEN

These files are a frozen copy of the Hope Design System at the version in `css/tokens.css` (v2.24.0, frozen on 2026-12-05). The source now lives in the `hope-ds` repository. Do not edit them here.

- `css/tokens.css` and `css/reset.css`
- the 35 Core files in `css/components/`: accordion, alert, avatar, badge, bar-row, bottom-sheet, breadcrumb, button, chart, checkbox, empty-state, field, icon, icon-button, input, lightbox, link, logo, menu, modal, pagination, popover, progress, radio, select, separator, skeleton, spinner, switch, table, tabs, tag, textarea, toast, tooltip
- `css/hope.css`, a build output: never edit it by hand
- the 11 Hope scripts in `js/`: accordion, bottom-sheet, lightbox, menu, modal, overlay, popover, position, tabs, tag, tooltip
- `docs/`
- `design-organization/`, except `PATTERNS.md`

Every other file belongs to the portfolio and stays editable, including `design-organization/PATTERNS.md`, `css/site/`, the Portfolio and Unmatched component files in `css/components/` (brand-list, case-card, case-lead, case-section, cs-figure, logo-strip, persona, result-card, skill-card, testimonial-card, text-highlight), `css/auth.css` and the Tailwind files (`css/tailwind.css`, `css/output.css`, `css/preflight-nomono.css`).

`design-organization/` is excluded from the Vercel deploy.

## Status as of 2026-12-08

The site pages (`index.html`, `about.html`, `design-system.html` and `case-studies/*.html`) no longer load the local copy. They load Hope v2.27.0 from jsDelivr, pinned to the tag and protected by SRI, followed by `css/site.css` (the 11 portfolio components plus `css/site/*`, built by `npm run css:build`).

The local copy at v2.24.0 stays only because `docs/` still loads `css/hope.css`. What happens to `docs/` and to the local copy is undecided. Until it is decided, nothing in the frozen list above is removed.

To change the Hope version, run `npm run hope:pin -- vX.Y.Z`, review the diff, then run `npm run hope:check`. The tag and the integrity hashes live in the pages, and only that command changes them. The full procedure is in `scripts/README.md`.

## Exception to the freeze

`scripts/check-docs.mjs` was edited on 2026-12-08, although it belongs to the frozen docs tooling. The change adds `css/site.css` to its lists of generated files (the all caps scan and the typography scan). Without it the check treated the generated `css/site.css` as a source, so every typography literal in `css/components` and `css/site` was counted twice and `docs:check` failed with errors on the generated file. The token rules still run on the source files: a planted violation in `css/site/` or `css/components/` still fails `docs:check`. No other frozen file was changed.
