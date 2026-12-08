// Checks the Hope DS docs site against the real CSS.
//
//   npm run docs:check
//
// Exits non-zero (errors) if:
//   1. a docs page uses a class that is not defined in css/*.css. Live demos
//      (markup between <!-- demo:start --> and <!-- demo:end -->, on pages under
//      docs/components/) may use ONLY css/*.css classes and no inline style.
//      The rest of every docs page may also use the chrome classes in docs/docs.css.
//   2. a docs page lacks <meta name="robots" content="noindex">.
//   3. a docs page does not link css/hope.css (the generated aggregate).
//   4. the header chrome of docs/*.html differs between pages.
//   5. docs/docs.css contains a hardcoded color (it must use Hope tokens).
//  11. a docs page lacks the layout markers (docs-ds-layout, docs-ds-sidebar, docs-ds-content).
//  10. docs/docs.css, a docs page or a docs generator contains a monospace font stack (Hope is Plus Jakarta Sans only).
//   8. a docs page lacks the theme switch (Light, Dark, System) or its boot script.
//   7. docs/components/review.html (the temporary review page): exists, lists every unit of
//      docs/data/figma-components-inventory.json exactly once, has one "Still to create"
//      row per unit, links the stylesheets listed in docs/data/css-sources.json, and its demo
//      classes exist in THOSE stylesheets.
//   9. docs/data/components-content.json or components-code-notes.json is missing while component
//      pages exist, or a slug in components-content.json has no docs/components/<slug>.html.
//  13. a typography token (--fw-*, --lh-*, --ls-*) is missing from css/tokens.css, differs from docs/data/figma-text-styles.json, or a
//      var(--fw|lh|ls-*) used in the CSS or the page styles is not defined (D-48, D-49).
//  14. an id attribute appears more than once in the same docs page (D housekeeping, 2.18.0).
//  15. a font-weight, line-height or letter-spacing (or the weight or line height inside a font shorthand) in the css/ sources, docs/*.css, the
//      style blocks and the style attributes of the pages is a literal equal to a typography token (use the token), a token of another property,
//      or a literal that equals no token and has no scope "rule" entry (with property) in docs/data/accepted-divergences.json (D-52). Pending entries
//      pass and are listed. css/preflight-nomono.css (vendored Tailwind preflight) is not scanned, and is printed as such.
//  16. a font-size in the same files (and the size inside a font shorthand) is a literal equal to a --fs-* token value (use the token), is
//      not a --fs-* token, a CSS-wide keyword or a var() of another custom property and has no scope "rule" entry with property "font-size" in
//      docs/data/accepted-divergences.json, is any other keyword, or a --fs-* token is used in a property other than font-size (D-70).
//  12. text-transform: uppercase appears outside the single Label definition in css/reset.css (D-46), or a string styled with
//      the Label style (the selectors of that rule) has more than three words in the static HTML of the site and the docs.
//   6. docs/data/components-map.json names a CSS rule or class that is not in
//      css/*.css, is internally inconsistent, or disagrees with
//      docs/data/components-code-notes.json (counts differ: error).
//
// Reports only (no failure): CSS component blocks that have no demo yet.
// A demo is any page under docs/components/.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sources as cssSourceList, buildCss, OUTPUT as HOPE_CSS } from './build-css.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
// CSS source files (not the generated css/hope.css, not Tailwind output): the token, reset, component and
// site files listed by scripts/build-css.mjs, plus css/auth.css (loaded by js/auth.js).
const CSS_SOURCES = [...cssSourceList(), 'css/auth.css'];
const readCss = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const REQUIRED_CSS = ['hope.css'];
const isBlockSource = (rel) => rel.startsWith('css/components/') || rel.startsWith('css/site/');

const errors = [];
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

function stripCss(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/url\([^)]*\)/g, '')
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
}

function classesIn(cssText) {
  const out = new Set();
  const re = /\.(-?[_a-zA-Z][_a-zA-Z0-9-]*)/g;
  let m;
  const text = stripCss(cssText);
  while ((m = re.exec(text))) out.add(m[1]);
  return out;
}

function walk(dir, filter, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, filter, acc);
    else if (filter(p)) acc.push(p);
  }
  return acc;
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/* ---- CSS class inventory ---- */
const siteClasses = new Set();
const blockSource = new Map(); // block -> file
/* ---- css/hope.css must be up to date with its sources ---- */
if (!fs.existsSync(HOPE_CSS) || fs.readFileSync(HOPE_CSS, 'utf8').replace(/\r\n/g, '\n') !== buildCss()) {
  errors.push('css/hope.css is out of date with its source files (run npm run css:build)');
}

for (const f of CSS_SOURCES) {
  const cls = classesIn(readCss(f));
  cls.forEach((c) => siteClasses.add(c));
  if (isBlockSource(f)) {
    for (const c of cls) {
      if (/^(is|has|js)-/.test(c) || /^reveal/.test(c) || /^animate-/.test(c)) continue;
      const block = c.split('__')[0].split('--')[0];
      if (!blockSource.has(block)) blockSource.set(block, f);
    }
  }
}

/* ---- css-sources.json: the stylesheets the review page loads ---- */
const SOURCES_FILE = path.join(DOCS, 'data', 'css-sources.json');
let cssSources = null;
const sourceClasses = new Set();
if (fs.existsSync(SOURCES_FILE)) {
  try {
    cssSources = JSON.parse(fs.readFileSync(SOURCES_FILE, 'utf8')).sources;
    if (!Array.isArray(cssSources) || !cssSources.length) throw new Error('"sources" must be a non-empty array');
    for (const src of cssSources) {
      const f = path.join(ROOT, src);
      if (!fs.existsSync(f)) errors.push(`docs/data/css-sources.json: ${src} does not exist`);
      else classesIn(fs.readFileSync(f, 'utf8')).forEach((c) => sourceClasses.add(c));
    }
  } catch (err) {
    errors.push(`docs/data/css-sources.json is invalid: ${err.message}`);
    cssSources = null;
  }
}

const docsCssPath = path.join(DOCS, 'docs.css');
const docsCssText = fs.existsSync(docsCssPath) ? fs.readFileSync(docsCssPath, 'utf8') : '';
const docsClasses = classesIn(docsCssText);

/* ---- docs.css lint: no hardcoded colors ---- */
{
  const text = stripCss(docsCssText);
  const bad = text.match(/#[0-9a-fA-F]{3,8}\b|\b(rgb|rgba|hsl|hsla)\(/g);
  if (bad) errors.push(`docs/docs.css: hardcoded color(s) ${[...new Set(bad)].join(', ')}; use Hope tokens`);
}

/* ---- no monospace font stack in docs.css, docs pages or the docs generators (Hope uses Plus Jakarta Sans only) ---- */
{
  const MONO = /font(?:-family)?\s*:[^;{}]*(?:\b(?:monospace|ui-monospace|SFMono-Regular|SF Mono|Menlo|Consolas|Courier(?: New)?|Monaco|Lucida Console)\b|var\(\s*--font-mono)/i;
  const monoFiles = [
    path.join(DOCS, 'docs.css'),
    ...walk(DOCS, (p) => p.endsWith('.html')),
    ...['docs-layout', 'build-tokens-doc', 'build-components-doc', 'build-review-page'].map((n) => path.join(ROOT, 'scripts', n + '.mjs')),
  ];
  for (const f of monoFiles) {
    if (!fs.existsSync(f)) continue;
    const text = fs.readFileSync(f, 'utf8');
    const m = MONO.exec(text);
    if (m) errors.push(`${rel(f)}:${lineOf(text, m.index)}: monospace font stack (${m[0].trim().slice(0, 60)}); Hope uses var(--font-body) only`);
  }
}

/* ---- docs pages ---- */
const pages = walk(DOCS, (p) => p.endsWith('.html'));
const isComponentPage = (p) => rel(p).startsWith('docs/components/');
const DEMO_RE = /<!-- demo:start -->([\s\S]*?)<!-- demo:end -->/g;
let demoCount = 0;
const demoBlocks = new Set();
const headers = new Map();

for (const file of pages) {
  const text = fs.readFileSync(file, 'utf8');
  const name = rel(file);
  const isReview = path.basename(file) === 'review.html' && isComponentPage(file);

  // 1. classes. Demo regions: css/*.css only, no inline style. Everything else: css or docs.css.
  const demoRanges = [];
  let dm;
  DEMO_RE.lastIndex = 0;
  while ((dm = DEMO_RE.exec(text))) {
    demoRanges.push([dm.index, dm.index + dm[0].length]);
    demoCount++;
    if (/\sstyle\s*=/.test(dm[1])) errors.push(`${name}:${lineOf(text, dm.index)}: demo markup has an inline style`);
  }
  const unmatched = (text.match(/<!-- demo:start -->/g) || []).length !== (text.match(/<!-- demo:end -->/g) || []).length;
  if (unmatched) errors.push(`${name}: unbalanced demo:start and demo:end markers`);
  const inDemo = (idx) => demoRanges.some(([a, b]) => idx >= a && idx < b);
  const re = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(text))) {
    const raw = m[1] ?? m[2];
    for (const c of raw.split(/\s+/).filter(Boolean)) {
      const inSite = siteClasses.has(c);
      const inDemoSources = (isReview && cssSources ? sourceClasses : siteClasses).has(c);
      const inDocs = docsClasses.has(c);
      if (inDemo(m.index)) {
        if (!inDemoSources) errors.push(`${name}:${lineOf(text, m.index)}: demo uses class "${c}" which is not defined in ${isReview && cssSources ? 'the stylesheets listed in docs/data/css-sources.json' : 'css/*.css'}`);
        else demoBlocks.add(c.split('__')[0].split('--')[0]);
      } else if (!inSite && !inDocs) {
        errors.push(`${name}:${lineOf(text, m.index)}: class "${c}" is not defined in css/*.css or docs/docs.css`);
      }
    }
  }

  // 2b. theme switch (Light, Dark, System) and its boot script on every docs page
  for (const choice of ['light', 'dark', 'system']) {
    if (!text.includes(`data-theme-choice="${choice}"`)) errors.push(`${name}: theme switch is missing the "${choice}" button`);
  }
  if (!text.includes('class="docs-theme"')) errors.push(`${name}: theme switch container (.docs-theme) is missing`);
  if (!text.includes("'hope-docs-theme'")) errors.push(`${name}: theme boot script (hope-docs-theme) is missing`);

  // 2c. layout markers: every docs page uses the one layout (side menu and content area, scripts/docs-layout.mjs)
  for (const marker of ['docs-ds-layout', 'docs-ds-sidebar', 'docs-ds-content']) {
    if (!text.includes(`class="${marker}`)) errors.push(`${name}: layout marker "${marker}" is missing (regenerate with the docs scripts)`);
  }

  // 2. noindex
  if (!/<meta\s+name="robots"\s+content="noindex"\s*\/?>/i.test(text)) errors.push(`${name}: missing <meta name="robots" content="noindex">`);

  // 3. stylesheets. The review page must link exactly the files listed in css-sources.json.
  if (isReview && cssSources) {
    const linked = [...text.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map((x) => x[1]).filter((h) => !/^https?:/.test(h) && !h.endsWith('docs.css'));
    const resolved = linked.map((h) => path.relative(ROOT, path.resolve(path.dirname(file), h)).split(path.sep).join('/'));
    if (JSON.stringify(resolved) !== JSON.stringify(cssSources)) errors.push(`${name}: stylesheets ${JSON.stringify(resolved)} differ from docs/data/css-sources.json ${JSON.stringify(cssSources)}`);
  }
  for (const css of isReview ? [] : REQUIRED_CSS) {
    const hrefRe = new RegExp(`<link[^>]+href="([^"]*css/${css.replace('.', '\\.')})"`, 'i');
    const hm = text.match(hrefRe);
    if (!hm) {
      errors.push(`${name}: does not link css/${css}`);
    } else if (!fs.existsSync(path.resolve(path.dirname(file), hm[1]))) {
      errors.push(`${name}: link to ${hm[1]} does not resolve to a file`);
    }
  }

  // 4. header chrome. Pages one folder down (docs/components/) carry one extra "../"
  //    in every href and src, which is removed before comparing.
  {
    const hm = text.match(/<header class="site-header"[\s\S]*?<\/header>/);
    if (!hm) errors.push(`${name}: no site header found`);
    else {
      let h = hm[0].replace(/ nav__link--active/g, '').replace(/ aria-current="page"/g, '');
      if (isComponentPage(file)) h = h.replace(/(href|src)="\.\.\//g, '$1="');
      headers.set(name, h.replace(/\s+/g, ' '));
    }
  }
}

/* ---- review page checks ---- */
{
  const invFile = path.join(DOCS, 'data', 'figma-components-inventory.json');
  const reviewFile = path.join(DOCS, 'components', 'review.html');
  if (fs.existsSync(invFile)) {
    let inv = null;
    try {
      inv = JSON.parse(fs.readFileSync(invFile, 'utf8'));
    } catch (err) {
      errors.push(`docs/data/figma-components-inventory.json is not valid JSON: ${err.message}`);
    }
    if (inv && !fs.existsSync(reviewFile)) errors.push('docs/components/review.html does not exist (run npm run docs:review)');
    else if (inv) {
      const text = fs.readFileSync(reviewFile, 'utf8');
      const slug = (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const units = inv.components || [];
      for (const u of units) {
        const n = (text.match(new RegExp(`id="unit-${slug(u.name)}"`, 'g')) || []).length;
        if (n !== 1) errors.push(`docs/components/review.html: unit "${u.name}" appears ${n} times as a section, expected 1`);
        const r = (text.match(new RegExp(`data-unit-row="${u.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g')) || []).length;
        if (r !== 1) errors.push(`docs/components/review.html: unit "${u.name}" has ${r} rows in the Still to create table, expected 1`);
      }
      const unitSections = (text.match(/id="unit-[a-z0-9-]+"/g) || []).filter((x) => !x.endsWith('-title"')).length;
      if (unitSections !== units.length) errors.push(`docs/components/review.html: ${unitSections} unit sections for ${units.length} inventory units`);
      const rows = (text.match(/data-unit-row="/g) || []).length;
      if (rows !== units.length) errors.push(`docs/components/review.html: ${rows} table rows for ${units.length} inventory units`);
      if ((text.match(/data-totals-row/g) || []).length !== 1) errors.push('docs/components/review.html: expected exactly one totals row');
      console.log(`review page: ${units.length} inventory units, ${unitSections} unit sections, ${rows} table rows`);
    }
  }
}

const headerValues = [...headers.values()];
if (new Set(headerValues).size > 1) {
  errors.push(`header chrome differs between pages: ${[...headers.keys()].join(', ')} (regenerate with npm run docs:tokens)`);
}

/* ---- component data files must exist while component pages exist ---- */
{
  const compDir = path.join(DOCS, 'components');
  const pageNames = fs.existsSync(compDir) ? fs.readdirSync(compDir).filter((n) => n.endsWith('.html') && n !== 'index.html' && n !== 'review.html') : [];
  if (pageNames.length) {
    for (const f of ['components-content.json', 'components-code-notes.json']) {
      if (!fs.existsSync(path.join(DOCS, 'data', f))) errors.push(`docs/data/${f} is missing, but component pages exist in docs/components/ (restore the file; npm run docs:components needs it)`);
    }
    const contentFile = path.join(DOCS, 'data', 'components-content.json');
    if (fs.existsSync(contentFile)) {
      try {
        const slugs = (JSON.parse(fs.readFileSync(contentFile, 'utf8')).components || []).map((c) => c.slug);
        for (const slug of slugs) if (!pageNames.includes(`${slug}.html`)) errors.push(`components-content.json lists "${slug}" but docs/components/${slug}.html does not exist (run npm run docs:components)`);
      } catch (err) {
        errors.push(`docs/data/components-content.json is not valid JSON: ${err.message}`);
      }
    }
  }
}

/* ---- components-map.json: every selector must exist in the CSS ---- */
{
  const mapFile = path.join(DOCS, 'data', 'components-map.json');
  const notesFile = path.join(DOCS, 'data', 'components-code-notes.json');
  if (fs.existsSync(mapFile)) {
    let map;
    try {
      map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
    } catch (err) {
      errors.push(`docs/data/components-map.json is not valid JSON: ${err.message}`);
    }
    if (map) {
      const cssText = CSS_SOURCES.map(readCss)
        .join('\n')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\s+/g, ' ');
      const ruleExists = (rule) => new RegExp('(?:^|[\\s,}{])' + rule.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s*[,{])').test(cssText);
      let notes = null;
      if (fs.existsSync(notesFile)) {
        try {
          notes = JSON.parse(fs.readFileSync(notesFile, 'utf8'));
        } catch (err) {
          errors.push(`docs/data/components-code-notes.json is not valid JSON: ${err.message}`);
        }
      }
      const total = { figma: 0, impl: 0 };
      for (const [key, comp] of Object.entries(map.components || {})) {
        const variants = comp.variants || [];
        const withSel = variants.filter((v) => v.selector);
        total.figma += variants.length;
        total.impl += withSel.length;
        if (withSel.length !== comp.implemented) errors.push(`components-map.json: ${key} says ${comp.implemented} implemented but ${withSel.length} variants have a selector`);
        if (variants.length !== comp.figmaVariants) errors.push(`components-map.json: ${key} says ${comp.figmaVariants} Figma variants but lists ${variants.length}`);
        const rules = new Set([...(comp.globalRules || []), ...withSel.map((v) => v.rule).filter(Boolean)]);
        if (comp.base) rules.add(comp.base);
        for (const r of rules) if (!ruleExists(r)) errors.push(`components-map.json: ${key} rule "${r}" is not in css/*.css`);
        for (const v of withSel) {
          for (const c of v.selector.split('.').filter(Boolean)) if (!siteClasses.has(c)) errors.push(`components-map.json: ${key} selector "${v.selector}" uses class "${c}" which is not in css/*.css`);
        }
        const notesImpl = notes && notes.coverage && notes.coverage.implementedInCss ? notes.coverage.implementedInCss[key] : undefined;
        const notesFigma = notes && notes.coverage && notes.coverage.figmaVariants ? notes.coverage.figmaVariants[key] : undefined;
        if (notesImpl !== undefined && notesImpl !== withSel.length) errors.push(`components-map.json: ${key} has ${withSel.length} implemented but components-code-notes.json says ${notesImpl}`);
        if (notesFigma !== undefined && notesFigma !== variants.length) errors.push(`components-map.json: ${key} lists ${variants.length} Figma variants but components-code-notes.json says ${notesFigma}`);
      }
      for (const c of map.codeOnly || []) if (!ruleExists(c.selector)) errors.push(`components-map.json: code-only selector "${c.selector}" is not in css/*.css`);
      console.log(`components-map.json: ${total.impl} of ${total.figma} Figma variants have a CSS selector (${Object.entries(map.components || {}).map(([k, c]) => `${k} ${c.implemented}/${c.figmaVariants}`).join(', ')})`);
    }
  }
}

/* ---- 12. all caps (D-46): the Label style is the only place where text-transform: uppercase is allowed, and only for labels of up to three words ---- */
{
  const LABEL_RULE_FILE = 'css/reset.css';
  const listFiles = (dir, ext, skip = () => false) => {
    const out = [];
    const walk = (d) => {
      for (const n of fs.readdirSync(d)) {
        const f = path.join(d, n);
        if (skip(f)) continue;
        if (fs.statSync(f).isDirectory()) walk(f);
        else if (n.endsWith(ext)) out.push(f);
      }
    };
    if (fs.existsSync(dir)) walk(dir);
    return out;
  };
  const noComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const UPPER = /text-transform\s*:\s*uppercase/g;

  // (a) uppercase appears only in the Label definition (css/reset.css, once). Scope: css/ sources, docs/ (css and the style
  // blocks and attributes of the pages), and the pages of the site that carry inline styles. css/hope.css, css/site.css and css/output.css
  // (generated: the aggregates of the sources below, and the Tailwind .uppercase utility) are not scanned.
  const cssFiles = [
    ...listFiles(path.join(ROOT, 'css'), '.css', (f) => ['hope.css', 'site.css', 'output.css'].includes(path.basename(f))),
    ...listFiles(DOCS, '.css'),
  ];
  let labelDefs = 0;
  for (const f of cssFiles) {
    const text = noComments(fs.readFileSync(f, 'utf8'));
    for (const m of text.matchAll(UPPER)) {
      if (rel(f) === LABEL_RULE_FILE) labelDefs += 1;
      else errors.push(`${rel(f)}:${lineOf(text, m.index)}: text-transform: uppercase outside the Label definition in ${LABEL_RULE_FILE} (D-46); use the .text-label class or the Label selector group`);
    }
  }
  if (labelDefs !== 1) errors.push(`${LABEL_RULE_FILE}: expected exactly one text-transform: uppercase (the Label definition), found ${labelDefs}`);

  const htmlFiles = [
    ...fs.readdirSync(ROOT).filter((n) => n.endsWith('.html')).map((n) => path.join(ROOT, n)),
    ...listFiles(path.join(ROOT, 'case-studies'), '.html'),
    ...listFiles(DOCS, '.html', (f) => f.includes(`${path.sep}docs${path.sep}case`)),
  ];
  for (const f of htmlFiles) {
    const text = fs.readFileSync(f, 'utf8');
    const styled = [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => ({ body: noComments(m[1]), at: m.index }))
      .concat([...text.matchAll(/\sstyle\s*=\s*"([^"]*)"/g)].map((m) => ({ body: m[1], at: m.index })));
    for (const st of styled) if (UPPER.test(st.body)) { UPPER.lastIndex = 0; errors.push(`${rel(f)}:${lineOf(text, st.at)}: inline text-transform: uppercase (D-46); use the .text-label class`); } else UPPER.lastIndex = 0;
  }

  // (b) a string styled with the Label style has at most three words. The selectors are read from the Label rule in css/reset.css.
  // A word is a token with a letter or a digit, or a standalone "&"; a dash or a colon is not a word. Static HTML only: text added
  // by JavaScript or by CSS content is not seen (documented in DESIGN.md).
  const resetCss = noComments(fs.readFileSync(path.join(ROOT, LABEL_RULE_FILE), 'utf8'));
  const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
  let selectorList = '';
  for (const m of resetCss.matchAll(ruleRe)) if (UPPER.test(m[2])) { selectorList = m[1]; UPPER.lastIndex = 0; break; } else UPPER.lastIndex = 0;
  const labelSelectors = selectorList.split(',').map((x) => x.trim()).filter((x) => x && !x.includes('::')).map((sel) => {
    const compounds = sel.split(/\s+/).map((c) => ({ tag: (/^[a-z][a-z0-9]*/i.exec(c) || [''])[0].toLowerCase(), classes: [...c.matchAll(/\.([\w-]+)/g)].map((x) => x[1]) }));
    return { text: sel, target: compounds[compounds.length - 1], ancestors: compounds.slice(0, -1) };
  });
  const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
  const wordCount = (t) => t.replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w) || w === '&').length;
  let labelStrings = 0;
  for (const f of htmlFiles) {
    const text = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' ')).replace(/<(script|style)[\s\S]*?<\/\1>/gi, (m) => m.replace(/[^\n]/g, ' '));
    const stack = [];
    const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+)/g;
    let m;
    while ((m = tokenRe.exec(text))) {
      if (m[4] !== undefined) { for (const el of stack) el.text += m[4]; continue; }
      const close = m[1] === '/'; const tag = m[2].toLowerCase();
      if (!close) {
        if (VOID.has(tag) || /\/\s*$/.test(m[3])) continue;
        const cm = /\sclass\s*=\s*"([^"]*)"/.exec(m[3]);
        stack.push({ tag, classes: cm ? cm[1].split(/\s+/) : [], text: '', line: lineOf(text, m.index) });
      } else {
        let i = stack.length - 1;
        while (i >= 0 && stack[i].tag !== tag) i -= 1;
        if (i < 0) continue;
        const el = stack[i];
        const anc = stack.slice(0, i);
        stack.length = i;
        for (const sel of labelSelectors) {
          const t = sel.target;
          if (t.tag && t.tag !== el.tag) continue;
          if (!t.classes.every((c) => el.classes.includes(c))) continue;
          if (!t.tag && !t.classes.length) continue;
          if (!sel.ancestors.every((a) => anc.some((x) => (!a.tag || x.tag === a.tag) && a.classes.every((c) => x.classes.includes(c))))) continue;
          labelStrings += 1;
          const n = wordCount(el.text);
          if (n > 3) errors.push(`${rel(f)}:${el.line}: Label style (${sel.text}) on a string of ${n} words ("${el.text.replace(/\s+/g, ' ').trim().slice(0, 60)}"); the limit is 3, use the sentence case style (.text-body-xs-semibold) (D-46)`);
          break;
        }
      }
    }
  }
  console.log(`all caps (D-46): one Label definition in ${LABEL_RULE_FILE}; ${labelStrings} Label strings checked for the three-word limit`);
}

/* ---- 13. typography tokens (D-48, D-49): --fw-*, --lh-*, --ls-* exist with the values of the Figma text styles snapshot ---- */
{
  const TS_FILE = path.join(DOCS, 'data', 'figma-text-styles.json');
  if (!fs.existsSync(TS_FILE)) {
    errors.push('docs/data/figma-text-styles.json is missing (the typography token check reads it)');
  } else {
    let ts = null;
    try {
      ts = JSON.parse(fs.readFileSync(TS_FILE, 'utf8'));
    } catch (err) {
      errors.push(`docs/data/figma-text-styles.json is not valid JSON: ${err.message}`);
    }
    if (ts) {
      const tokensCss = stripCss(readCss('css/tokens.css'));
      const declared = new Map();
      for (const m of tokensCss.matchAll(/(?:^|[;{\s])(--[a-z0-9-]+)\s*:\s*([^;}]+)/g)) if (!declared.has(m[1])) declared.set(m[1], m[2].trim());
      const ratio = (p) => String(Math.round(p) / 100);
      const em = (p) => (p === 0 ? '0' : `${Math.round(p) / 100}em`);
      const expect = [];
      for (const [name, w] of Object.entries(ts.weights || {})) expect.push([name, String(w.value), `${w.figmaVariable} (${w.style})`]);
      for (const [name, t] of Object.entries(ts.tokens || {})) expect.push([name, t.property === 'line-height' ? ratio(t.percent) : em(t.percent), `${t.percent}% ${t.property}`]);
      for (const [name, want, what] of expect) {
        if (!declared.has(name)) errors.push(`css/tokens.css: ${name} is missing (Figma ${what}, expected ${want})`);
        else if (declared.get(name) !== want) errors.push(`css/tokens.css: ${name} is ${declared.get(name)} but the Figma text styles snapshot says ${what}, which is ${want}`);
      }
      // every line height and letter spacing used by a text style has a token, so a new Figma value cannot slip in without one
      const lhPct = new Set(Object.values(ts.tokens || {}).filter((t) => t.property === 'line-height').map((t) => t.percent));
      const lsPct = new Set(Object.values(ts.tokens || {}).filter((t) => t.property === 'letter-spacing').map((t) => t.percent));
      for (const st of ts.styles || []) {
        if (!lhPct.has(st.lineHeightPct)) errors.push(`docs/data/figma-text-styles.json: ${st.name} has line height ${st.lineHeightPct}% and no --lh-* token for it`);
        if (!lsPct.has(st.letterSpacingPct)) errors.push(`docs/data/figma-text-styles.json: ${st.name} has letter spacing ${st.letterSpacingPct}% and no --ls-* token for it`);
      }
      // every var(--fw-*), var(--lh-*), var(--ls-*) in the CSS sources, docs.css and the page styles resolves to a defined token
      const files = [...CSS_SOURCES.map((f) => path.join(ROOT, f)), path.join(DOCS, 'docs.css')];
      const used = new Set();
      const scanVars = (text, where) => {
        for (const m of text.matchAll(/var\(\s*(--(?:fw|lh|ls)-[a-z0-9-]+)/g)) {
          used.add(m[1]);
          if (!declared.has(m[1])) errors.push(`${where}: var(${m[1]}) is not defined in css/tokens.css`);
        }
      };
      for (const f of files) if (fs.existsSync(f)) scanVars(stripCss(fs.readFileSync(f, 'utf8')), rel(f));
      const pagesToScan = [...fs.readdirSync(ROOT).filter((n) => n.endsWith('.html')).map((n) => path.join(ROOT, n)), ...pages].filter((f) => typeof f === 'string' && fs.existsSync(f));
      for (const f of new Set(pagesToScan)) {
        const text = fs.readFileSync(f, 'utf8');
        for (const m of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) scanVars(m[1], rel(f));
        for (const m of text.matchAll(/\sstyle\s*=\s*"([^"]*)"/g)) scanVars(m[1], rel(f));
      }
      console.log(`typography tokens (D-48, D-49): ${expect.length} tokens checked against the text styles snapshot of ${ts.source && ts.source.readAt}; ${used.size} distinct var(--fw|lh|ls-*) used, all defined`);
    }
  }
}

/* ---- report: blocks without a demo ---- */
const blocks = [...blockSource.keys()].sort();
const withDemo = blocks.filter((b) => demoBlocks.has(b));
const without = blocks.filter((b) => !demoBlocks.has(b));

/* ---- 14. duplicate ids: an id attribute appears once per docs page (a repeated id breaks anchors and aria-labelledby) ---- */
{
  for (const file of pages) {
    const text = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '');
    const seen = new Map();
    for (const m of text.matchAll(/<[a-zA-Z][^<>]*?\sid="([^"]+)"/g)) seen.set(m[1], (seen.get(m[1]) || 0) + 1);
    for (const [id, n] of seen) if (n > 1) errors.push(`${rel(file)}: id="${id}" appears ${n} times`);
  }
  console.log(`duplicate ids: ${pages.length} docs pages checked`);
}

/* ---- 15. typography literals (D-52): font-weight, line-height and letter-spacing use a --fw-*, --lh-* or --ls-* token, or an accepted literal ---- */
{
  // Vendored files, not scanned (same treatment as the generated css/hope.css, css/site.css and css/output.css, which are not scanned either).
  // css/preflight-nomono.css is the local copy of the Tailwind 4.3.0 preflight: it must stay identical to upstream and is re-synced on
  // every Tailwind upgrade, so its literals (line-height 1.5, font-weight bolder, ...) are not ours to change or to accept.
  const TYPO_VENDORED = ['css/preflight-nomono.css'];
  const TYPO_GENERATED = ['css/hope.css', 'css/site.css', 'css/output.css'];
  const PROPS = ['font-weight', 'line-height', 'letter-spacing'];
  const PFX = { 'font-weight': 'fw', 'line-height': 'lh', 'letter-spacing': 'ls' };

  const listTypoFiles = (dir, ext, skip = () => false) => {
    const out = [];
    const walkDir = (d) => {
      for (const n of fs.readdirSync(d)) {
        const f = path.join(d, n);
        if (skip(f)) continue;
        if (fs.statSync(f).isDirectory()) walkDir(f);
        else if (n.endsWith(ext)) out.push(f);
      }
    };
    if (fs.existsSync(dir)) walkDir(dir);
    return out;
  };
  // Same scope as verification 12: css/ sources, docs/*.css, and the style blocks and style attributes of the root pages,
  // case-studies/ and docs/ (not docs/case).
  for (const v of TYPO_VENDORED) if (!fs.existsSync(path.join(ROOT, v))) errors.push(`${v}: listed as vendored in the typography literals check (15) but the file does not exist`);
  const typoCss = [
    ...listTypoFiles(path.join(ROOT, 'css'), '.css', (f) => TYPO_GENERATED.some((g) => rel(f) === g) || TYPO_VENDORED.some((g) => rel(f) === g)),
    ...listTypoFiles(DOCS, '.css'),
  ];
  const typoHtml = [
    ...fs.readdirSync(ROOT).filter((n) => n.endsWith('.html')).map((n) => path.join(ROOT, n)),
    ...listTypoFiles(path.join(ROOT, 'case-studies'), '.html'),
    ...listTypoFiles(DOCS, '.html', (f) => f.includes(`${path.sep}docs${path.sep}case`)),
  ];

  // Blank comments, strings and url() with spaces of the same length (newlines kept): braces and semicolons inside them are inert.
  const mask = (t) => t
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/url\([^)]*\)/gi, (m) => m.replace(/[^\n]/g, ' '));
  const WATCHED = new Set([...PROPS, 'font']);

  // Declarations of a CSS text with their selector. Descriptors of @font-face (font-weight: 200 800) are not declarations of use.
  const cssDecls = (text, baseLine) => {
    const t = mask(text);
    const out = [];
    const stack = [];
    let buf = '';
    let bufAt = -1;
    const flush = () => {
      const b = buf; const at = bufAt;
      buf = ''; bufAt = -1;
      if (!stack.length || at < 0) return;
      const ci = b.indexOf(':');
      if (ci < 0) return;
      const prop = b.slice(0, ci).trim().toLowerCase();
      if (stack.some((s) => /^@font-face\b/i.test(s))) return;
      const sel = [...stack].reverse().find((s) => !s.startsWith('@')) || '';
      out.push({ prop, value: b.slice(ci + 1).trim().replace(/\s+/g, ' '), line: baseLine + t.slice(0, at).split('\n').length - 1, selector: sel.replace(/\s+/g, ' ') });
    };
    for (let i = 0; i < t.length; i += 1) {
      const c = t[i];
      if (c === '{') { stack.push(buf.trim().replace(/\s+/g, ' ')); buf = ''; bufAt = -1; }
      else if (c === '}') { flush(); stack.pop(); }
      else if (c === ';') flush();
      else { if (bufAt < 0 && !/\s/.test(c)) bufAt = i; buf += c; }
    }
    flush();
    return out;
  };
  const htmlDecls = (text) => {
    const clean = text
      .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '))
      .replace(/<script\b[\s\S]*?<\/script>/gi, (m) => m.replace(/[^\n]/g, ' '));
    const lineAt = (i) => clean.slice(0, i).split('\n').length;
    const out = [];
    for (const m of clean.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      for (const d of cssDecls(m[1], lineAt(m.index + m[0].indexOf('>') + 1))) out.push({ ...d, origin: 'style block' });
    }
    const noStyle = clean.replace(/<style\b[\s\S]*?<\/style>/gi, (m) => m.replace(/[^\n]/g, ' '));
    for (const m of noStyle.matchAll(/<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*?)\sstyle\s*=\s*"([^"]*)"/g)) {
      for (const part of mask(m[3]).split(';')) {
        const ci = part.indexOf(':');
        if (ci < 0) continue;
        const prop = part.slice(0, ci).trim().toLowerCase();
        if (prop) out.push({ prop, value: part.slice(ci + 1).trim().replace(/\s+/g, ' '), line: lineAt(m.index), selector: '(inline style)', tag: m[1].toLowerCase(), origin: 'inline style' });
      }
    }
    return out;
  };
  // Every declaration of the scanned files; 15 keeps the watched typography properties, 16 the font-size ones and the --fs-* uses.
  const allDecls = [];
  for (const f of typoCss) for (const d of cssDecls(fs.readFileSync(f, 'utf8'), 1)) allDecls.push({ ...d, file: rel(f), origin: 'css' });
  for (const f of typoHtml) for (const d of htmlDecls(fs.readFileSync(f, 'utf8'))) allDecls.push({ ...d, file: rel(f) });
  const decls = allDecls.filter((d) => WATCHED.has(d.prop));

  // Token values from css/tokens.css (verification 13 checks them against the Figma snapshot).
  const tokenText = mask(readCss('css/tokens.css'));
  const tokenDecl = new Map();
  for (const m of tokenText.matchAll(/(?:^|[;{\s])(--[a-z0-9-]+)\s*:\s*([^;}]+)/g)) if (!tokenDecl.has(m[1])) tokenDecl.set(m[1], m[2].trim());
  const tokenNum = (name, raw) => (name.startsWith('--ls-') ? (raw === '0' ? 0 : Number(raw.replace(/em$/, ''))) : Number(raw));
  const tokens = { 'font-weight': [], 'line-height': [], 'letter-spacing': [] };
  for (const [name, raw] of tokenDecl) for (const p of PROPS) if (name.startsWith(`--${PFX[p]}-`)) tokens[p].push({ name, n: tokenNum(name, raw) });
  const same = (a, b) => Math.abs(a - b) < 1e-9;

  // Numbers with an optional unit: "0.08em" and ".08em" are the same value.
  const parseNum = (s) => {
    const m = /^(-?\d*\.?\d+)(em|rem|px|%|ch)?$/i.exec(String(s).trim());
    return m ? { n: Number(m[1]), unit: (m[2] || '').toLowerCase() } : null;
  };
  const CSS_WIDE = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);
  // group: a token of its own property, w token of another property, b neutral, o var() of a custom property that is not a typography
  // token (not followed: limit documented in DESIGN.md), c literal equal to a token, d literal equal to no token.
  const classify = (prop, raw) => {
    const v = raw.replace(/\s*!important\s*$/i, '').trim().toLowerCase();
    const only = /^var\(\s*(--[a-z0-9-]+)\s*(?:,[^()]*)?\)$/.exec(v);
    if (only) {
      if (/^--(fw|lh|ls|fs)-/.test(only[1])) return only[1].startsWith(`--${PFX[prop]}-`) ? { group: 'a', token: only[1] } : { group: 'w', token: only[1] };
      return { group: 'o' };
    }
    if (/var\(/.test(v)) return { group: 'o' };
    if (CSS_WIDE.has(v) || v === 'normal') return { group: 'b' };
    let n = null;
    if (prop === 'font-weight') n = v === 'bold' ? 700 : parseNum(v) && !parseNum(v).unit ? parseNum(v).n : null;
    else if (prop === 'line-height') { const p = parseNum(v); if (p && !p.unit) n = p.n; else if (p && p.unit === '%') n = p.n / 100; }
    else { const p = parseNum(v); if (p && (p.unit === 'em' || p.n === 0)) n = p.n; if (p && p.n === 0) return { group: 'b' }; }
    if (prop === 'line-height' && n === 1 && /^1(\.0+)?$/.test(v)) return { group: 'b' };
    if (n === null) return { group: 'd' };
    const hit = tokens[prop].find((t) => same(t.n, n));
    return hit ? { group: 'c', token: hit.name } : { group: 'd' };
  };
  // font shorthand: [style] [variant] [weight] [stretch] size[/line-height] family. Only the weight and the line-height are checked.
  const fontParts = (value) => {
    const v = value.replace(/\s*!important\s*$/i, '').trim();
    if (CSS_WIDE.has(v.toLowerCase()) || /^(caption|icon|menu|message-box|small-caption|status-bar)$/i.test(v)) return { neutral: true };
    const toks = [];
    let depth = 0; let cur = '';
    for (const ch of v.replace(/\s*\/\s*/g, '/')) {
      if (ch === '(') depth += 1;
      if (ch === ')') depth -= 1;
      if (/\s/.test(ch) && depth === 0) { if (cur) toks.push(cur); cur = ''; } else cur += ch;
    }
    if (cur) toks.push(cur);
    const PRE = /^(italic|oblique|normal|small-caps|bold|bolder|lighter|(ultra|extra|semi)-(condensed|expanded)|condensed|expanded)$/i;
    let si = -1;
    for (let i = 0; i < toks.length; i += 1) {
      const t = toks[i];
      if (PRE.test(t) || /^\d{1,4}(\.\d+)?$/.test(t) || /^var\(\s*--fw-/i.test(t)) continue;
      const head = t.split('/')[0];
      if (/^(xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|smaller|larger)$/i.test(head) || /^-?\d*\.?\d+(px|em|rem|%|vw|vh|pt|ch|ex)$/i.test(head) || /^(calc|clamp|min|max|var)\(/i.test(head)) si = i;
      break;
    }
    if (si < 0) return { neutral: false, unparsed: true };
    const sizeTok = toks[si];
    return {
      neutral: false,
      size: sizeTok.split('/')[0],
      lh: sizeTok.includes('/') ? sizeTok.slice(sizeTok.indexOf('/') + 1) : null,
      weight: toks.slice(0, si).find((t) => /^(bold|bolder|lighter)$/i.test(t) || /^\d{1,4}(\.\d+)?$/.test(t) || /^var\(/i.test(t)) || null,
    };
  };
  const uses = [];
  for (const d of decls) {
    if (d.prop !== 'font') { uses.push({ ...d, shorthand: false, cls: classify(d.prop, d.value) }); continue; }
    const p = fontParts(d.value);
    if (p.neutral || p.unparsed) { uses.push({ ...d, shorthand: true, cls: { group: p.neutral ? 'b' : 'o' } }); continue; }
    if (p.weight) uses.push({ ...d, prop: 'font-weight', value: p.weight, shorthand: true, cls: classify('font-weight', p.weight) });
    if (p.lh) uses.push({ ...d, prop: 'line-height', value: p.lh, shorthand: true, cls: classify('line-height', p.lh) });
    if (!p.weight && !p.lh) uses.push({ ...d, shorthand: true, cls: { group: 'b' } });
  }

  // Accepted literals: scope "rule" entries of docs/data/accepted-divergences.json whose rules carry an explicit "property".
  // A rule matches a declaration by file, selector (or, for "(inline style)", the tag of the last compound), property and value,
  // compared as numbers. A rule with "count" must match exactly that many declarations.
  const acceptedRules = [];
  const fsRules = [];
  const acceptedFile = path.join(DOCS, 'data', 'accepted-divergences.json');
  if (fs.existsSync(acceptedFile)) {
    let list = [];
    try { list = JSON.parse(fs.readFileSync(acceptedFile, 'utf8')); } catch (err) { errors.push(`docs/data/accepted-divergences.json is not valid JSON: ${err.message}`); }
    const normSel = (s) => s.replace(/\s+/g, ' ').replace(/\s*([>+~,])\s*/g, '$1').trim();
    for (const e of list) {
      if (e.scope !== 'rule') continue;
      for (const r of e.rules || []) {
        if (!r.property) continue;
        if (r.property === 'font-size') {
          const inlineFs = /\(inline style\)\s*$/.test(r.selector);
          const selectorFs = normSel(r.selector.replace(/\s*\(inline style\)\s*$/, ''));
          const lastFs = selectorFs.split(/[\s>+~]+/).filter(Boolean).pop() || '';
          fsRules.push({ entry: e.name, status: e.status, file: r.file, selector: selectorFs, inline: inlineFs, tag: (/^[a-z][a-z0-9-]*/i.exec(lastFs) || [''])[0].toLowerCase(), text: String(r.value || '').toLowerCase().replace(/\s+/g, ''), count: r.count, matched: [], normSel });
          continue;
        }
        if (!PROPS.includes(r.property)) { errors.push(`docs/data/accepted-divergences.json: "${e.name}": rule ${r.selector} has property "${r.property}"; allowed: ${[...PROPS, 'font-size'].join(', ')}`); continue; }
        const lit = String(r.value || '').replace(/\(.*?\)/g, ' ').replace(/^(font-weight|line-height|letter-spacing)\b/, ' ').replace(/--[a-z0-9-]+/g, ' ');
        const values = [...lit.matchAll(/-?\d*\.?\d+(?:em|rem|px|%)?/g)].map((m) => parseNum(m[0])).filter(Boolean);
        const inline = /\(inline style\)\s*$/.test(r.selector);
        const selector = normSel(r.selector.replace(/\s*\(inline style\)\s*$/, ''));
        const last = selector.split(/[\s>+~]+/).filter(Boolean).pop() || '';
        acceptedRules.push({ entry: e.name, status: e.status, file: r.file, selector, inline, tag: (/^[a-z][a-z0-9-]*/i.exec(last) || [''])[0].toLowerCase(), prop: r.property, values, count: r.count, matched: [], normSel });
      }
    }
  }
  const covering = (u) => {
    const p = parseNum(u.value.replace(/\s*!important\s*$/i, ''));
    if (!p) return null;
    for (const a of acceptedRules) {
      if (a.file !== u.file || a.prop !== u.prop || !a.values.some((x) => same(x.n, p.n) && x.unit === p.unit)) continue;
      if (a.inline) { if (u.origin === 'inline style' && (!a.tag || a.tag === u.tag)) return a; }
      else if (u.origin !== 'inline style' && u.selector.split(',').map(a.normSel).includes(a.selector)) return a;
    }
    return null;
  };

  const tally = { a: 0, b: 0, o: 0, accepted: 0, pending: 0 };
  const pendingList = [];
  for (const u of uses) {
    const where = `${u.file}:${u.line}: ${u.selector}: ${u.prop}${u.shorthand ? ' (in the font shorthand)' : ''}: ${u.value}`;
    const g = u.cls.group;
    if (g === 'a') tally.a += 1;
    else if (g === 'b') tally.b += 1;
    else if (g === 'o') tally.o += 1;
    else if (g === 'w') errors.push(`${where} uses ${u.cls.token}, a token of another property; use a --${PFX[u.prop]}-* token (D-52)`);
    else if (g === 'c') errors.push(`${where} equals ${u.cls.token}; use var(${u.cls.token}) (D-52)`);
    else {
      const a = covering(u);
      if (!a) errors.push(`${where} equals no token and has no accepted entry; add a scope "rule" entry with this file, selector, property and value to docs/data/accepted-divergences.json, or use a token (D-52)`);
      else {
        a.matched.push(u);
        if (a.status === 'pending') { tally.pending += 1; pendingList.push(`${u.file}:${u.line} ${u.selector} ${u.prop}: ${u.value} (${a.entry})`); } else tally.accepted += 1;
      }
    }
  }
  for (const a of acceptedRules) {
    if (a.count !== undefined && a.matched.length !== a.count) {
      errors.push(`docs/data/accepted-divergences.json: "${a.entry}": ${a.file} ${a.selector} (${a.prop} ${a.values.map((x) => x.n + x.unit).join(', ')}) is expected ${a.count} time(s), found ${a.matched.length} (${a.matched.map((m) => `line ${m.line}`).join(', ') || 'none'})`);
    }
  }
  const unmatched = acceptedRules.filter((a) => a.values.length && !a.matched.length);
  console.log(`typography literals (D-52): ${uses.length} uses of font-weight, line-height and letter-spacing checked in ${typoCss.length + typoHtml.length} files; token ${tally.a}, neutral ${tally.b}, var() of other properties not followed ${tally.o}, accepted literals ${tally.accepted}, pending literals ${tally.pending}`);
  console.log(`  not scanned, vendored: ${TYPO_VENDORED.join(', ')} (Tailwind 4.3.0 preflight, re-synced on upgrade); not scanned, generated: ${TYPO_GENERATED.join(', ')}`);
  if (pendingList.length) {
    console.log(`  pending, not accepted (${pendingList.length}):`);
    for (const p of pendingList) console.log(`    ${p}`);
  }
  for (const a of unmatched) console.log(`  notice: the accepted rule ${a.file} ${a.selector} (${a.prop}) matches no declaration any more; update or remove it in accepted-divergences.json`);

  /* ---- 16. font-size (D-70): a --fs-* token, a CSS-wide keyword, or an accepted literal ---- */
  {
    // Every value a --fs-* token can take: the px numbers in its declarations, media overrides and clamp() bounds included.
    const fsTokens = [];
    for (const m of tokenText.matchAll(/(?:^|[;{\s])(--fs-[a-z0-9-]+)\s*:\s*([^;}]+)/g)) {
      for (const n of m[2].matchAll(/(-?\d*\.?\d+)px/g)) fsTokens.push({ name: m[1], px: Number(n[1]) });
    }
    const namesFor = (px) => [...new Set(fsTokens.filter((x) => Math.abs(x.px - px) < 1e-9).map((x) => x.name))];
    const fsUses = [];
    for (const d of allDecls) {
      if (d.prop === 'font-size') fsUses.push({ ...d, shorthand: false });
      else if (d.prop === 'font') {
        const p = fontParts(d.value);
        if (!p.neutral && !p.unparsed && p.size) fsUses.push({ ...d, shorthand: true, value: p.size });
      }
    }
    const tallyFs = { token: 0, wide: 0, other: 0, accepted: 0, pending: 0 };
    const pendingFs = [];
    const keywordsSeen = new Set();
    for (const u of fsUses) {
      const where = `${u.file}:${u.line}: ${u.selector}: font-size${u.shorthand ? ' (in the font shorthand)' : ''}: ${u.value}`;
      const v = u.value.replace(/\s*!important\s*$/i, '').trim().toLowerCase();
      const only = /^var\(\s*(--[a-z0-9-]+)\s*(?:,[^()]*)?\)$/.exec(v);
      if (only) {
        if (only[1].startsWith('--fs-')) tallyFs.token += 1; else tallyFs.other += 1;
        continue;
      }
      if (CSS_WIDE.has(v)) { tallyFs.wide += 1; keywordsSeen.add(v); continue; }
      if (/^[a-z][a-z-]*$/.test(v)) {
        errors.push(`${where} is a keyword that is not neutral (only ${[...CSS_WIDE].join(', ')} pass); ask the owner whether to use a --fs-* token or add an accepted entry (D-70)`);
        continue;
      }
      const px = /^(-?\d*\.?\d+)(px|rem)$/.exec(v);
      if (px) {
        const n = Number(px[1]) * (px[2] === 'rem' ? 16 : 1);
        const names = namesFor(n);
        if (names.length) { errors.push(`${where} equals ${names.join(' and ')}; use var(${names[0]}) (D-70)`); continue; }
      }
      const norm = v.replace(/\s+/g, '');
      const a = fsRules.find((r) => r.file === u.file && r.text === norm && (r.inline ? u.origin === 'inline style' && (!r.tag || r.tag === u.tag) : u.origin !== 'inline style' && u.selector.split(',').map(r.normSel).includes(r.selector)));
      if (!a) { errors.push(`${where} equals no --fs-* token and has no accepted entry; add a scope "rule" entry with this file, selector, property "font-size" and the exact value to docs/data/accepted-divergences.json, or use a token (D-70)`); continue; }
      a.matched.push(u);
      if (a.status === 'pending') { tallyFs.pending += 1; pendingFs.push(`${u.file}:${u.line} ${u.selector} font-size: ${u.value} (${a.entry})`); } else tallyFs.accepted += 1;
    }
    for (const a of fsRules) {
      if (a.count !== undefined && a.matched.length !== a.count) errors.push(`docs/data/accepted-divergences.json: "${a.entry}": ${a.file} ${a.selector} (font-size ${a.text}) is expected ${a.count} time(s), found ${a.matched.length}`);
      if (!a.matched.length) console.log(`  notice: the accepted rule ${a.file} ${a.selector} (font-size) matches no declaration any more; update or remove it in accepted-divergences.json`);
    }
    // A --fs-* token is for font-size. Like 15, only a value that is the token itself is read: a token inside calc() (field.css min-height) is not followed. 15 already reports the three typography properties; custom properties pass through.
    let misuse = 0;
    for (const d of allDecls) {
      if (d.prop === 'font-size' || d.prop === 'font' || d.prop.startsWith('--') || PROPS.includes(d.prop)) continue;
      const m = /^var\(\s*(--fs-[a-z0-9-]+)\s*(?:,[^()]*)?\)$/.exec(d.value.replace(/\s*!important\s*$/i, '').trim());
      if (m) { misuse += 1; errors.push(`${d.file}:${d.line}: ${d.selector}: ${d.prop}: ${d.value} uses ${m[1]}, a font-size token, in another property (D-70)`); }
    }
    console.log(`font-size (D-70): ${fsUses.length} uses checked; token ${tallyFs.token}, CSS-wide keywords ${tallyFs.wide} (${[...keywordsSeen].join(', ') || 'none'}), var() of other properties not followed ${tallyFs.other}, accepted literals ${tallyFs.accepted}, pending literals ${tallyFs.pending}, --fs-* in another property ${misuse}`);
    console.log(`  not scanned, vendored: ${TYPO_VENDORED.join(', ')}; not scanned, generated: ${TYPO_GENERATED.join(', ')}`);
    for (const p of pendingFs) console.log(`    pending, not accepted: ${p}`);
  }
}

console.log(`docs pages checked: ${pages.length} (${pages.filter(isComponentPage).length} component pages, ${demoCount} live demos)`);
console.log(`CSS blocks (css/components + css/site): ${blocks.length}; with a demo: ${withDemo.length}; without: ${without.length}`);
if (without.length) {
  const byFile = {};
  for (const b of without) (byFile[blockSource.get(b)] ||= []).push(b);
  for (const [f, list] of Object.entries(byFile)) console.log(`  no demo, ${f} (${list.length}): ${list.join(', ')}`);
}

if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log('\nOK: no errors.');
