// Builds css/site.css, the portfolio's own stylesheet, from the CSS source files that belong to this repository.
//
// In short: css/site.css = the 11 portfolio-specific components (css/components/, listed in PORTFOLIO_COMPONENTS) + css/site/*.
// Hope itself (tokens, reset, Core components) comes from the CDN, pinned by tag: see scripts/pin-hope.mjs and design-organization/FROZEN.md.
//
// Run: npm run css:build            (writes css/site.css)
//      node scripts/build-css.mjs --check   (exit 1 when css/site.css is out of date)
//
// Hope itself (tokens, reset and the 35 Core components) is NOT built here any more: the pages load a pinned release from the CDN,
// see design-organization/FROZEN.md for the tag and the single place it is changed. This file builds only what Hope does not ship:
//   1. css/components/*.css listed in PORTFOLIO_COMPONENTS   the Portfolio and Unmatched components (brand-list, case-card, ...),
//                                                            alphabetical, as they were in the old aggregate
//   2. css/site/*.css, in the ORDER LISTED BELOW             site layout and page styles: the original source order of layout.css.
//                                                            It loads after the components layer because it overrides .btn,
//                                                            .logo-strip, .testimonial-card, .icon and .case-section__body.
//   3. css/site/animations.css                               last, as before.
// Pages load: css/output.css (Tailwind), then the Hope CDN stylesheet, then css/site.css.
// css/auth.css is NOT in the aggregate: js/auth.js loads it only on protected pages.
// css/site.css is generated: never edit it by hand.
//
// sources() still returns the complete list (Hope files included, as they sit in this repository): the docs scripts use it to read the
// CSS source files. Only siteSources() is what css/site.css is built from.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CSS = path.join(ROOT, 'css');
export const OUTPUT = path.join(CSS, 'site.css');

// Portfolio-owned components: not part of Hope (design-organization/FROZEN.md), so they are not in the CDN stylesheet.
const PORTFOLIO_COMPONENTS = [
  'brand-list', 'case-card', 'case-lead', 'case-section', 'cs-figure', 'logo-strip', 'persona', 'result-card', 'skill-card',
  'testimonial-card', 'text-highlight',
];

const SITE_ORDER = [
  'container', 'header', 'sections', 'hero', 'logo-strip-spacing', 'content-grids', 'about-snippet', 'footer',
  'about-bridge', 'case-hero', 'case-body', 'case-phase-break', 'case-callout', 'case-toc', 'case-content',
  'case-teams', 'case-figure-bleed', 'about-experience', 'animations',
];

function checkSiteDir() {
  const siteFiles = fs.readdirSync(path.join(CSS, 'site')).filter((n) => n.endsWith('.css')).map((n) => n.replace(/\.css$/, ''));
  const unlisted = siteFiles.filter((n) => !SITE_ORDER.includes(n));
  const missing = SITE_ORDER.filter((n) => !siteFiles.includes(n));
  if (unlisted.length || missing.length) {
    throw new Error(`css/site/ and SITE_ORDER in scripts/build-css.mjs disagree. Not listed: ${unlisted.join(', ') || 'none'}. Missing files: ${missing.join(', ') || 'none'}.`);
  }
  const noFile = PORTFOLIO_COMPONENTS.filter((n) => !fs.existsSync(path.join(CSS, 'components', `${n}.css`)));
  if (noFile.length) throw new Error(`PORTFOLIO_COMPONENTS in scripts/build-css.mjs lists files that do not exist: ${noFile.join(', ')}.`);
}

// What css/site.css is built from.
export function siteSources() {
  checkSiteDir();
  return [...PORTFOLIO_COMPONENTS.map((n) => `css/components/${n}.css`), ...SITE_ORDER.map((n) => `css/site/${n}.css`)];
}

// Every CSS source file in the repository, Hope's included (the old aggregate order). Used by the docs scripts, not by the build.
export function sources() {
  checkSiteDir();
  const comps = fs.readdirSync(path.join(CSS, 'components')).filter((n) => n.endsWith('.css')).sort().map((n) => `css/components/${n}`);
  return ['css/tokens.css', 'css/reset.css', ...comps, ...SITE_ORDER.map((n) => `css/site/${n}.css`)];
}

export function buildCss() {
  const list = siteSources();
  const parts = list.map((rel) => {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n').replace(/\s+$/, '\n');
    return `/* ===== ${rel} ===== */\n${text}`;
  });
  const header = `/* ============================================================
   PORTFOLIO STYLES: site.css
   GENERATED FILE. Do not edit by hand.
   Built by scripts/build-css.mjs (npm run css:build) from ${list.length} source files:
   the portfolio components (css/components/) and css/site/*. Edit the sources, then rebuild.
   Hope (tokens, reset, Core components) is loaded from the CDN before this file.
   css/auth.css (loaded by js/auth.js) and css/output.css (Tailwind) stay separate.
   ============================================================ */

`;
  return header + parts.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const built = buildCss();
  if (process.argv.includes('--check')) {
    const current = fs.existsSync(OUTPUT) ? fs.readFileSync(OUTPUT, 'utf8').replace(/\r\n/g, '\n') : null;
    if (current !== built) {
      console.error('css/site.css is out of date with its sources. Run: npm run css:build');
      process.exit(1);
    }
    console.log('css/site.css is up to date');
  } else {
    fs.writeFileSync(OUTPUT, built);
    console.log(`css/site.css: ${siteSources().length} sources, ${built.length} bytes`);
  }
}
