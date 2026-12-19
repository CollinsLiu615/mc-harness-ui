/**
 * Take the item sprites out of a copy of Minecraft you own and inline them into
 * the local build, replacing the hand-drawn stand-ins this plugin ships with.
 *
 * Nothing is downloaded and nothing is published: the textures land in
 * `assets/items/`, which is git-ignored, and the bundle is rebuilt in place.
 * Whatever your version does not ship keeps its drawn silhouette.
 *
 *   node scripts/extract-items.mjs                       # find the game itself
 *   node scripts/extract-items.mjs ~/Library/Application\ Support/minecraft
 *   node scripts/extract-items.mjs path/to/client.jar
 *   node scripts/extract-items.mjs --from ~/Downloads/vanilla-items
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/* The seven reasoning levels, and the 42 tools the folders wear. Newer versions
   carry more of these than older ones; a name nobody finds stays drawn. */
const ORES = ['coal', 'iron_ingot', 'gold_ingot', 'redstone', 'lapis_lazuli', 'diamond', 'netherite_ingot'];
const MATERIALS = ['wooden', 'stone', 'copper', 'iron', 'golden', 'diamond', 'netherite'];
const KINDS = ['sword', 'axe', 'pickaxe', 'shovel', 'hoe', 'spear'];
/* The clock a scheduled task wears is an item too (it animates in-game as
   `clock_00 … clock_63`; the first frame is the one an inventory shows). */
const CLOCK = ['clock'];
/* The interface's own glyphs are items as well — new session, search, thinking,
   running a command. build.mjs maps each `data-icon` name to one of these. */
const UI_ICONS = [
  'amethyst_shard', 'apple', 'arrow', 'bamboo', 'barrier', 'bell', 'blaze_powder', 'bone',
  'book', 'breeze_rod', 'brewing_stand', 'brush', 'bundle', 'cauldron', 'charcoal',
  'chest_minecart', 'clock', 'comparator', 'cookie', 'echo_shard', 'emerald', 'enchanted_book',
  'ender_eye', 'ender_pearl', 'experience_bottle', 'feather', 'filled_map', 'firework_rocket',
  'glass_bottle', 'glowstone_dust', 'golden_apple', 'gunpowder', 'honey_bottle', 'hopper',
  'iron_door', 'iron_pickaxe', 'item_frame', 'knowledge_book', 'lantern', 'lava_bucket', 'lead',
  'leather', 'map', 'minecart', 'music_disc_13', 'name_tag', 'nether_star', 'netherite_ingot',
  'oak_door', 'painting', 'paper', 'phantom_membrane', 'rabbit_foot', 'redstone', 'repeater',
  'rotten_flesh', 'shears', 'slime_ball', 'sniffer_egg', 'spectral_arrow', 'spyglass', 'stick',
  'string', 'sugar', 'trial_key', 'turtle_scute', 'water_bucket', 'wheat', 'wind_charge',
  'writable_book', 'written_book'
];
/* one entry per name: an interface glyph may reuse an ore or a tool */
const WANTED = [
  ...new Set([
    ...ORES,
    ...MATERIALS.flatMap((m) => KINDS.map((k) => `${m}_${k}`)),
    ...CLOCK,
    ...UI_ICONS,
  ]),
];

const argv = process.argv.slice(2);
const after = (name) => {
  const at = argv.indexOf('--' + name);
  return at < 0 ? null : argv[at + 1] || null;
};
const from = after('from');
const out = resolve(here, after('out') || join('assets', 'items'));
const positional = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--from' && argv[i - 1] !== '--out')[0];

const isPng = (buf) => buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
const found = new Map();
const take = (name, bytes, where) => {
  if (!bytes || !isPng(bytes)) return false;
  writeFileSync(join(out, `${name}.png`), bytes);
  found.set(name, where);
  return true;
};

const GAME_ROOTS = [
  join(homedir(), 'Library/Application Support/minecraft'),
  process.env.APPDATA ? join(process.env.APPDATA, '.minecraft') : null,
  join(homedir(), '.minecraft'),
].filter(Boolean);

const explicit = positional ? resolve(positional) : null;
const gameRoots = explicit && !explicit.endsWith('.jar') ? [explicit]
  : explicit ? [] : GAME_ROOTS.filter((r) => existsSync(r));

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

/* Newest asset index first: it names the layout the game actually uses today. */
function indexOf(root) {
  const dir = join(root, 'assets', 'indexes');
  let files = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  } catch {
    return null;
  }
  const newest = files.map((f) => join(dir, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
  if (!newest) return null;
  try {
    return { file: newest, objects: JSON.parse(readFileSync(newest, 'utf8')).objects || {} };
  } catch {
    return null;
  }
}

const indexes = gameRoots.map((root) => ({ root, ...indexOf(root) })).filter((entry) => entry.objects);
const jars = explicit && explicit.endsWith('.jar') ? [explicit] : gameRoots.flatMap((r) => [...walkJars(r)]);

/** Loose PNGs by file name, for someone holding an extracted asset dump. */
function folderIndex(dir, map = new Map()) {
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return map;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) folderIndex(full, map);
    else if (entry.name.toLowerCase().endsWith('.png') && !map.has(entry.name.toLowerCase())) {
      map.set(entry.name.toLowerCase(), full);
    }
  }
  return map;
}

const loose = from ? folderIndex(resolve(from)) : null;
const jarEntry = (jar, entry) => {
  try {
    return execFileSync('unzip', ['-p', jar, entry], { maxBuffer: 1 << 22 });
  } catch {
    return null;
  }
};

mkdirSync(out, { recursive: true });
if (!loose && !indexes.length && !jars.length) {
  console.error(
    'nothing to read from — point me at your copy of the game:\n'
    + '  node scripts/extract-items.mjs ~/Library/Application\\ Support/minecraft\n'
    + '  node scripts/extract-items.mjs path/to/client.jar\n'
    + '  node scripts/extract-items.mjs --from a/folder/of/pngs',
  );
  process.exit(1);
}

/* Modern versions keep textures out of the jar: they sit in a content-addressed
   store, named by the version's asset index. Older jars hold them directly. */
const indexKeys = (name) => [`minecraft:items/${name}`, `minecraft:item/${name}`];
const jarPaths = (name) => [`assets/minecraft/items/${name}.png`, `assets/minecraft/textures/item/${name}.png`];

let copied = 0;
for (const name of WANTED) {
  if (loose) {
    const file = loose.get(name.toLowerCase() + '.png');
    if (file && take(name, readFileSync(file), file)) { copied++; continue; }
  }
  let hit = false;
  for (const entry of indexes) {
    if (hit) break;
    for (const key of indexKeys(name)) {
      const hash = entry.objects[key] && entry.objects[key].hash;
      if (!hash) continue;
      const file = join(entry.root, 'assets', 'objects', hash.slice(0, 2), hash);
      if (!existsSync(file)) continue;
      const bytes = readFileSync(file);
      /* The index names each file by its hash, so a half-downloaded object is
         obvious here and is not worth writing into the bundle. */
      if (createHash('sha1').update(bytes).digest('hex') !== hash) continue;
      if (take(name, bytes, file)) { hit = true; break; }
    }
  }
  for (const jar of jars) {
    if (hit) break;
    for (const path of jarPaths(name)) {
      const bytes = jarEntry(jar, path);
      if (bytes && take(name, bytes, `${basename(jar)}!${path}`)) { hit = true; break; }
    }
  }
  if (hit) copied++;
}

for (const name of WANTED) if (!found.has(name)) console.log('  stays drawn: ' + name);
console.log(`${copied}/${WANTED.length} sprites read from your own copy → ${out}`);
if (!copied) process.exit(1);

execFileSync(process.execPath, [join(here, 'build.mjs')], { stdio: 'inherit', cwd: here });
console.log('rebuilt — restart DSH and the rows wear the game’s own items');
