/**
 * Copy the seven reasoning-level item sprites out of a local Minecraft client
 * jar into `assets/items/`, then run `node build.mjs` to inline them.
 *
 * The plugin ships hand-drawn stand-ins; these are the real textures from a
 * copy of the game you own, used locally only. `assets/items/` is git-ignored.
 *
 *   node scripts/extract-items.mjs [path/to/client.jar | path/to/.minecraft]
 *   node build.mjs
 */
import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ORES = ['coal', 'iron_ingot', 'gold_ingot', 'redstone', 'lapis_lazuli', 'diamond', 'netherite_ingot'];
/* Every material × every kind: 42 tools, one per project folder. Recent versions
   also ship copper tools and spears, older jars simply supply fewer of these. */
const MATERIALS = ['wooden', 'stone', 'copper', 'iron', 'golden', 'diamond', 'netherite'];
const KINDS = ['sword', 'axe', 'pickaxe', 'shovel', 'hoe', 'spear'];
const TOOLS = MATERIALS.flatMap((m) => KINDS.map((k) => `${m}_${k}`));
const WANTED = [...ORES, ...TOOLS];
const CANDIDATE_ROOTS = [
  join(homedir(), 'Library/Application Support/minecraft'),
  join(homedir(), '.minecraft'),
  join(homedir(), 'Desktop/Minecraft/.minecraft'),
];

/** Every jar that might carry the default assets, newest version last. */
function candidateJars(explicit) {
  if (explicit) {
    if (explicit.endsWith('.jar')) return [explicit];
    return [...walkJars(explicit)];
  }
  const jars = [];
  for (const root of CANDIDATE_ROOTS) if (existsSync(root)) jars.push(...walkJars(root));
  return jars.sort((a, b) => readFileSync(a).length - readFileSync(b).length);
}

function* walkJars(dir) {
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walkJars(full);
    else if (entry.name.endsWith('.jar')) yield full;
  }
}

const target = resolve(here, 'assets/items');
mkdirSync(target, { recursive: true });
const jar = candidateJars(process.argv[2])[0];
if (!jar) {
  console.error('no Minecraft client jar found — pass one explicitly');
  process.exit(1);
}
console.log('reading', jar);
for (const name of WANTED) {
  const entry = `assets/minecraft/textures/item/${name}.png`;
  try {
    const data = execFileSync('unzip', ['-p', jar, entry], { maxBuffer: 1 << 22 });
    createWriteStream(join(target, `${name}.png`)).end(data);
    console.log('  ' + name);
  } catch {
    console.warn('  ' + name + ' — not in this jar');
  }
}
console.log('done — now run: node build.mjs');
