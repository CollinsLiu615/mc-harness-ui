#!/usr/bin/env node
/**
 * Which of the skin's hashed selectors still exist in the DSH that is installed
 * right now?
 *
 * DSH's modules are CSS modules: every class name carries a build hash, so the
 * skin's structural selectors are pinned to one build. Upgrading DSH rewrites
 * them; the CSS keeps parsing, the rules quietly stop matching, and the skin
 * degrades into "no borders" at best. This script tells you which ones rotted
 * before a user does.
 *
 *   node scripts/check-selectors.mjs                  # check the installed DSH
 *   node scripts/check-selectors.mjs --dir ~/dsh     # check another DSH tree
 *   node scripts/check-selectors.mjs --list           # print every selector
 *
 * Exit code 1 when a selector no longer matches anything, 0 otherwise.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKIN = join(ROOT, 'assets', 'skin.css');

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

/* ── where is DSH? ─────────────────────────────────────────────────────── */

const hasFrontend = (dir) => existsSync(join(dir, 'node_modules', '@deepseek-ai', 'dsh-web-frontend'));

function findDsh() {
  const explicit = value('--dir');
  if (explicit) {
    const dir = resolve(explicit.replace(/^~/, homedir()));
    return hasFrontend(dir) ? dir : null;
  }
  const candidates = [];
  /* an npx cache keeps one directory per install */
  const npx = join(homedir(), '.npm', '_npx');
  if (existsSync(npx)) {
    for (const entry of readdirSync(npx)) candidates.push(join(npx, entry));
  }
  /* a profile installs the frontend's peers under its own node_modules */
  const profiles = join(homedir(), '.dsh', 'profiles');
  if (existsSync(profiles)) {
    for (const entry of readdirSync(profiles)) candidates.push(join(profiles, entry));
  }
  try {
    const globalRoot = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
    candidates.push(dirname(globalRoot), globalRoot);
  } catch {
    /* npm not on PATH: the caches above are enough */
  }
  return candidates.find(hasFrontend) ?? null;
}

/* ── every class name the installed DSH can apply ───────────────────────── */

const CLASS = /\.(-?[_a-zA-Z][\w-]*)/g;

function classesIn(file) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return [];
  }
  return [...text.matchAll(CLASS)].map((m) => m[1]);
}

function walk(dir, out, filter, depth = 0) {
  if (depth > 4 || !existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.git') continue;
    const full = join(dir, entry);
    let info;
    try {
      info = statSync(full);
    } catch {
      continue;
    }
    if (info.isDirectory()) walk(full, out, filter, depth + 1);
    else if (filter.test(entry)) out.push(full);
  }
  return out;
}

function collect(dshDir) {
  const known = new Set();
  const frontend = join(dshDir, 'node_modules', '@deepseek-ai', 'dsh-web-frontend');
  /* the shell's own sheet, plus every client bundle — a plugin keeps its CSS
     modules inside its client.js, which is why grepping the shell sheet alone
     reports live selectors as dead */
  for (const file of walk(join(frontend, 'dist'), [], /\.(css|js)$/)) {
    for (const cls of classesIn(file)) known.add(cls);
  }
  const ai = join(dshDir, 'node_modules', '@deepseek-ai');
  if (existsSync(ai)) {
    for (const pkg of readdirSync(ai)) {
      const dir = join(ai, pkg);
      if (!statSync(dir).isDirectory()) continue;
      for (const file of walk(dir, [], /\.(css|js)$/)) {
        for (const cls of classesIn(file)) known.add(cls);
      }
    }
  }
  return known;
}

/* ── the skin's selectors ──────────────────────────────────────────────── */

/** `_panel_123xe_26` → { hash: '123xe', local: 'panel' } */
const MODERN = /^_([A-Za-z][\w-]*?)_([a-z0-9]{4,6})_(\d+)$/;
/** `P3OORG_panel` (older builds) → hash first */
const LEGACY = /^([A-Za-z0-9]{5,8})_([A-Za-z][\w-]*)$/;

function parse(cls) {
  const modern = MODERN.exec(cls);
  if (modern) return { local: modern[1], style: 'module' };
  const legacy = LEGACY.exec(cls);
  if (legacy && /[A-Z]/.test(legacy[1])) return { local: legacy[2], style: 'legacy' };
  return null;
}

function skinSelectors() {
  const css = readFileSync(SKIN, 'utf8');
  const out = new Set();
  /* comments describe the old class names; only real selectors count */
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of bare.matchAll(/\.([_a-zA-Z][\w-]*)/g)) {
    if (parse(m[1])) out.add(m[1]);
  }
  return [...out];
}

/* ── report ────────────────────────────────────────────────────────────── */

const dshDir = findDsh();
if (!dshDir) {
  console.error('No DSH install found. Pass --dir <dir> pointing at a tree that has node_modules/@deepseek-ai/dsh-web-frontend.');
  process.exit(2);
}

let version = '?';
try {
  version = JSON.parse(readFileSync(join(dshDir, 'node_modules', '@deepseek-ai', 'dsh', 'package.json'), 'utf8')).version;
} catch {
  /* the dsh package is optional for this check */
}

const known = collect(dshDir);
const selectors = skinSelectors();
const dead = [];
const alive = [];

for (const cls of selectors) {
  if (known.has(cls)) alive.push(cls);
  else dead.push(cls);
}

if (flag('--list')) for (const cls of selectors) console.log(known.has(cls) ? `  ok    ${cls}` : `  dead  ${cls}`);

console.log(`skin.css   ${selectors.length} hashed selectors`);
console.log(`DSH        ${version}  (${dshDir})`);
console.log(`alive      ${alive.length}`);
console.log(`dead       ${dead.length}`);

if (!dead.length) {
  console.log('\nEvery selector still matches this DSH. Nothing to do.');
  process.exit(0);
}

/* suggest a replacement by local name: the module may have moved, the local
   part of the name usually survives a rebuild */
const byLocal = new Map();
for (const cls of known) {
  const p = parse(cls);
  if (!p) continue;
  if (!byLocal.has(p.local)) byLocal.set(p.local, []);
  byLocal.get(p.local).push(cls);
}

console.log('\nThese no longer exist in the installed DSH:');
for (const cls of dead) {
  const p = parse(cls);
  const same = (p && byLocal.get(p.local)) ?? [];
  const hint = same.length ? `  →  ${same.slice(0, 4).join(' ')}` : '  →  no obvious replacement; drop or re-target the rule';
  console.log(`  ${cls.padEnd(28)}${hint}`);
}
console.log('\nUpdate assets/skin.css, then `npm run build`.');
process.exit(1);
