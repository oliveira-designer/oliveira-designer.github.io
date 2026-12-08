// Pins the Hope release the site pages load from jsDelivr, and checks the pin.
//
//   npm run hope:pin -- vX.Y.Z    rewrites the tag and the integrity (SRI) attribute in every page that loads Hope from the CDN
//   npm run hope:check            writes nothing; fails when a page disagrees with the files the CDN serves
//   --root <dir>                  work on another checkout or a copy (used to test the script); default: this repository
//
// Pages are found by pattern, not from a list: any .html file with a <link> or <script> whose URL matches
//   https://cdn.jsdelivr.net/gh/<owner>/<repo>@vX.Y.Z/dist/{hope.min.css | hope.min.js | js/lightbox.min.js}
// docs/ is never read or written: its pages load the frozen local copy (design-organization/FROZEN.md).
// Only Node built-ins: fetch and crypto. SRI is sha384 in base64, computed from the bytes the CDN serves.
// A published tag is never moved (GOVERNANCE 11.1 in hope-ds), so a pin that passes hope:check keeps passing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = ['hope.min.css', 'hope.min.js', 'js/lightbox.min.js']; // under dist/
const SKIP_DIRS = new Set(['node_modules', '.git', '.snapshots', '.vercel', 'docs']);
const URL_RE = /https:\/\/cdn\.jsdelivr\.net\/gh\/([\w.-]+)\/([\w.-]+)@(v\d+\.\d+\.\d+)\/dist\/(hope\.min\.css|hope\.min\.js|js\/lightbox\.min\.js)/;
const TAG_RE = /<(?:link|script)\b[^>]*>/g;
const INTEGRITY_RE = /(\bintegrity=")(sha384-[A-Za-z0-9+/=]+)(")/;

// fail() throws; the bottom of the file prints the message and sets the exit code. No process.exit(): on Windows it can abort
// Node (a libuv assertion) while a fetch is still closing, which turns exit 1 into a crash code.
class PinError extends Error {}
function fail(message) {
  throw new PinError(message);
}

function findPages(root) {
  const out = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name)); continue; }
      if (!e.name.endsWith('.html')) continue;
      const file = path.join(dir, e.name);
      if (URL_RE.test(fs.readFileSync(file, 'utf8'))) out.push(file);
    }
  })(root);
  return out.sort();
}

// Every CDN tag in a page: { start, end, text, owner, repo, tag, file, integrity }
function cdnTags(text) {
  const found = [];
  for (const m of text.matchAll(TAG_RE)) {
    const u = m[0].match(URL_RE);
    if (!u) continue;
    const i = m[0].match(INTEGRITY_RE);
    found.push({ index: m.index, text: m[0], owner: u[1], repo: u[2], tag: u[3], file: u[4], integrity: i ? i[2] : null });
  }
  return found;
}

async function fetchSri(owner, repo, tag) {
  const result = {};
  for (const f of FILES) {
    const url = `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${tag}/dist/${f}`;
    let res;
    try { res = await fetch(url, { signal: AbortSignal.timeout(30000) }); } catch (e) { fail(`could not fetch ${url}: ${e.message}`); }
    if (res.status !== 200) fail(`${url} answered HTTP ${res.status}, expected 200. Is ${tag} a published tag of ${owner}/${repo}? Nothing was written.`);
    const body = Buffer.from(await res.arrayBuffer());
    if (!body.length) fail(`${url} is empty. Nothing was written.`);
    result[f] = 'sha384-' + crypto.createHash('sha384').update(body).digest('base64');
  }
  return result;
}

function load(root) {
  const pages = findPages(root);
  if (!pages.length) fail(`no page under ${root} loads Hope from cdn.jsdelivr.net/gh/<owner>/<repo>@<tag>/dist/`);
  const all = pages.map((file) => {
    const text = fs.readFileSync(file, 'utf8');
    return { file, text, tags: cdnTags(text) };
  });
  const repos = new Set(all.flatMap((p) => p.tags.map((t) => `${t.owner}/${t.repo}`)));
  if (repos.size > 1) fail(`the pages load Hope from more than one repository: ${[...repos].join(', ')}`);
  const [owner, repo] = [...repos][0].split('/');
  return { all, owner, repo, rel: (f) => path.relative(root, f).split(path.sep).join('/') };
}

async function pin(root, tag) {
  if (!/^v\d+\.\d+\.\d+$/.test(tag || '')) fail('usage: npm run hope:pin -- vX.Y.Z (an exact release tag, for example v2.27.0)');
  const { all, owner, repo, rel } = load(root);
  const sri = await fetchSri(owner, repo, tag); // fails here, before any write, if a file is not HTTP 200
  const changes = [];
  for (const p of all) {
    let next = p.text;
    // from the end, so the indexes of the earlier tags stay valid
    for (const t of [...p.tags].reverse()) {
      if (!t.integrity) fail(`${rel(p.file)}: a ${t.file} tag has no integrity attribute: ${t.text.slice(0, 100)}`);
      const fixed = t.text.replace(URL_RE, (_, o, r, _t, f) => `https://cdn.jsdelivr.net/gh/${o}/${r}@${tag}/dist/${f}`).replace(INTEGRITY_RE, `$1${sri[t.file]}$3`);
      next = next.slice(0, t.index) + fixed + next.slice(t.index + t.text.length);
    }
    if (next !== p.text) changes.push({ file: p.file, next });
  }
  for (const c of changes) {
    if (rel(c.file).startsWith('docs/')) fail(`refusing to write ${rel(c.file)}`);
    fs.writeFileSync(c.file, c.next);
  }
  if (changes.length) { console.log(`pinned ${owner}/${repo}@${tag}; changed ${changes.length} file(s):`); changes.forEach((c) => console.log(`  ${rel(c.file)}`)); }
  else console.log(`already pinned to ${owner}/${repo}@${tag}; nothing changed (${all.length} page(s) checked)`);
}

async function check(root) {
  const { all, owner, repo, rel } = load(root);
  const problems = [];
  const tags = new Set(all.flatMap((p) => p.tags.map((t) => t.tag)));
  if (tags.size > 1) problems.push(`the pages use more than one tag: ${[...tags].join(', ')}`);
  const tag = [...tags].sort().pop();
  const sri = await fetchSri(owner, repo, tag);
  let n = 0;
  for (const p of all) for (const t of p.tags) {
    n += 1;
    if (!t.integrity) problems.push(`${rel(p.file)}: ${t.file} has no integrity attribute`);
    else if (t.integrity !== sri[t.file]) problems.push(`${rel(p.file)}: ${t.file} integrity ${t.integrity} is not the hash the CDN serves for ${tag} (${sri[t.file]})`);
    if (!/\bcrossorigin="anonymous"/.test(t.text)) problems.push(`${rel(p.file)}: ${t.file} has no crossorigin="anonymous" (SRI needs it)`);
  }
  if (problems.length) fail(`mismatch (hope:check):\n  ${problems.join('\n  ')}\nRun: npm run hope:pin -- <tag>`);
  console.log(`hope:check ok: ${all.length} page(s), ${n} tag(s), all on ${owner}/${repo}@${tag}, integrity matches the served files`);
}

const args = process.argv.slice(2);
const rootAt = args.indexOf('--root');
const root = rootAt >= 0 ? path.resolve(args.splice(rootAt, 2)[1] || '') : REPO_ROOT;
const [cmd, arg] = args;
try {
  if (cmd === 'pin') await pin(root, arg);
  else if (cmd === 'check') await check(root);
  else fail('usage: node scripts/pin-hope.mjs pin <vX.Y.Z> | check [--root <dir>]');
} catch (e) {
  if (!(e instanceof PinError)) throw e;
  console.error(`hope-pin: ${e.message}`);
  process.exitCode = 1;
}
