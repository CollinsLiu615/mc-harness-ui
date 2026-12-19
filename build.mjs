/**
 * Inline the skin's text assets into client.js.
 *
 * The Host serves a package's `assets/` route for images only (svg/png/webp/
 * jpg), so a stylesheet and a woff2 cannot be fetched from it. Both therefore
 * travel inside the client bundle: the stylesheet as <style> text, the faces as
 * base64 data URLs. `assets/skin.css` stays the editable source of truth — run
 * this after changing it.
 *
 *   node build.mjs
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(resolve(here, p));
const b64 = (p) => read(p).toString('base64');

const css = read('assets/skin.css').toString('utf8');
const latin = b64('assets/fonts/ark-pixel-12-latin.woff2');
const zh = b64('assets/fonts/ark-pixel-12-zh.woff2');
const press = b64('assets/fonts/press-start-2p.woff2');

/* The game's own 16×16 item sprites, inlined as data URLs. They are Mojang's
   property, not ours: the project licence does not cover them (THIRD-PARTY.md).
   `--public` swaps in the hand-drawn set for a build that carries none of it;
   `scripts/extract-items.mjs` refreshes the real ones from a local install. */
const ITEM_NAMES = [
  'coal', 'iron_ingot', 'gold_ingot', 'redstone',
  'lapis_lazuli', 'diamond', 'netherite_ingot',
];
/* Not part of the mineral ladder: a scheduled task's row shows the game's
   clock where a tool would sit, so the clock travels on its own variable. */
const CLOCK = 'clock';
/* A task is a conversation, and it wears a tool. Every material and every kind
   gets used once across the list, so two rows never show the same tool until
   the whole set has gone by: 7 materials × 6 kinds = 42. */
const TOOL_MATERIALS = ['wooden', 'stone', 'copper', 'iron', 'golden', 'diamond', 'netherite'];
const TOOL_KINDS = ['sword', 'axe', 'pickaxe', 'shovel', 'hoe', 'spear'];
const TOOL_NAMES = TOOL_MATERIALS.flatMap((m) => TOOL_KINDS.map((k) => m + '_' + k));
/* `--public` forces the hand-drawn art, for a build with no Mojang textures;
   is committed in, so no Mojang texture data ever lands in the repository. */
const PUBLIC = process.argv.includes('--public');
const present = (name) => !PUBLIC && existsSync(resolve(here, 'assets/items/' + name + '.png'));
const ITEMS = ITEM_NAMES.filter(present);
const TOOLS = TOOL_NAMES.filter(present);
const CLOCK_URI = present(CLOCK) ? 'data:image/png;base64,' + b64('assets/items/clock.png') : null;
/* The sheet declares a drawn clock so a build without the game's art still
   has one; the real sprite is mounted after it and wins the cascade. */
const clockCss = CLOCK_URI ? ':root{--mc-clock-src:url("' + CLOCK_URI + '")}' : '';

/* The rest of the interface's glyphs: DSH draws its icons as line art through
   the `dsw-icon-*` sprite, and that name — not a build hash — is the hook.
   Each glyph named here is swapped for a game item that says the same thing
   (a book for a new session, a spyglass for search, a pickaxe for a command).
   One item may serve several related glyphs. The rules are generated instead
   of living in skin.css so that `--public` can drop them together with the
   art: a rule whose sprite is missing would hide the glyph and paint nothing. */
const ICON_MAP = {
  /* an agent and its tools */
  'agent-preset': 'experience_bottle',
  'agents': 'sniffer_egg',
  'api': 'iron_pickaxe',
  'terminal': 'iron_pickaxe',
  'think': 'amethyst_shard',
  'sparkle': 'nether_star',
  'enhance': 'blaze_powder',
  'goal': 'ender_eye',
  'plan': 'map',
  'checklist': 'knowledge_book',
  'skill': 'enchanted_book',
  'context-injection': 'ender_pearl',
  'data': 'echo_shard',
  'database': 'emerald',
  'gauge': 'rabbit_foot',
  'globe': 'filled_map',
  'hub': 'brewing_stand',
  /* plugins and the plugin pages */
  'plugin': 'redstone',
  'plugin-pinwheel': 'redstone',
  'cordis-plugin': 'repeater',
  'code': 'repeater',
  'settings': 'comparator',
  'sliders-two': 'comparator',
  'apps-add': 'bundle',
  'project-add': 'chest_minecart',
  'queue': 'minecart',
  'archive': 'hopper',
  'unarchive': 'hopper',
  'trash': 'lava_bucket',
  /* documents and the things you do to them */
  'browse': 'book',
  'info': 'book',
  'deliver-doc': 'written_book',
  'save': 'written_book',
  'quote': 'written_book',
  'copy': 'paper',
  'question': 'paper',
  'mail-read': 'paper',
  'mail-unread': 'paper',
  'paperclip': 'name_tag',
  'new-chat': 'writable_book',
  'edit': 'feather',
  'list-pen': 'feather',
  'files-diff': 'leather',
  'compare-split': 'shears',
  'flat-list': 'bone',
  'compact': 'cauldron',
  /* looking and finding */
  'search': 'spyglass',
  'eye': 'spyglass',
  'eye-off': 'phantom_membrane',
  'inspect': 'brush',
  /* panels and windows */
  'panel-left': 'item_frame',
  'fullscreen': 'painting',
  'screenshot': 'painting',
  'window': 'glass_bottle',
  'layers': 'turtle_scute',
  'workspace-tree': 'lantern',
  'folder-close': 'iron_door',
  'folder-open': 'oak_door',
  /* theme */
  'dark': 'charcoal',
  'light': 'glowstone_dust',
  'followsystem': 'clock',
  'personalization': 'leather',
  /* controls */
  'chevron-down': 'arrow',
  'chevron-left': 'arrow',
  'chevron-right': 'arrow',
  'chevron-up': 'arrow',
  'chevrons-up-down': 'spectral_arrow',
  'triangle-right-fill': 'arrow',
  'right-up': 'arrow',
  'cursor': 'arrow',
  'plus': 'slime_ball',
  'ellipsis': 'sugar',
  'refresh': 'breeze_rod',
  'loading': 'breeze_rod',
  'download': 'water_bucket',
  'upload': 'wind_charge',
  'send': 'firework_rocket',
  'paper-plane': 'firework_rocket',
  'drag-handle': 'stick',
  'drag-dots-fill': 'stick',
  'tree-corner': 'stick',
  'nowrap-fill': 'stick',
  'wrap-fill': 'string',
  'wrap-lines': 'string',
  'keyboard': 'trial_key',
  'play': 'arrow',
  'pause': 'honey_bottle',
  'stop-fill': 'barrier',
  'speaker': 'music_disc_13',
  'microphone': 'bell',
  /* state */
  'check': 'wheat',
  'close': 'barrier',
  'warning': 'gunpowder',
  'shield': 'netherite_ingot',
  'wifi': 'ender_pearl',
  'wifi-off': 'phantom_membrane',
  /* people */
  'user': 'apple',
  'users': 'cookie',
  /* keeping and sharing */
  'pin': 'lead',
  'link': 'string',
  'share': 'cookie',
  'remote-connection': 'lead',
  'branch': 'bamboo',
  'like': 'golden_apple',
  'dislike': 'rotten_flesh',
};
const ICON_PAIRS = Object.entries(ICON_MAP)
  .filter(([, item]) => present(item))
  .map(([base, item]) => [base, 'data:image/png;base64,' + b64('assets/items/' + item + '.png')]);
const iconCss = ICON_PAIRS.length === 0 ? '' : [
  ':root{' + ICON_PAIRS.map(([base, uri]) => '--mc-ic-' + base + ':url("' + uri + '")').join(';') + '}',
  ICON_PAIRS.map(([base]) => '[data-icon^="dsw-icon-' + base + '-"]{background-image:var(--mc-ic-' + base + ')}').join('\n'),
  ICON_PAIRS.map(([base]) => '[data-icon^="dsw-icon-' + base + '-"]').join(',')
    + '{background-repeat:no-repeat;background-position:center;background-size:16px 16px;'
    + 'image-rendering:pixelated;color:transparent!important;width:16px!important;height:16px!important;flex:none}',
  ICON_PAIRS.map(([base]) => '[data-icon^="dsw-icon-' + base + '-"] :where(use,path,circle,rect,line,polyline,g)').join(',')
    + '{stroke:transparent!important;fill:transparent!important}',
].join('\n');
const itemCss = clockCss + iconCss;

const fontCss = `@font-face{font-family:"Ark Pixel";font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,${latin}) format("woff2");unicode-range:U+0000-00FF,U+0100-024F,U+2000-206F,U+2190-21FF,U+25A0-25FF;}
@font-face{font-family:"Ark Pixel";font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,${zh}) format("woff2");unicode-range:U+2E80-303F,U+3400-4DBF,U+4E00-9FFF,U+FF00-FFEF;}
@font-face{font-family:"Press Start 2P";font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,${press}) format("woff2");unicode-range:U+0000-00FF,U+2000-206F;}`;

const clientPath = resolve(here, 'client.js');
const source = readFileSync(clientPath, 'utf8');

const BEGIN = '    /* BUILD:BEGIN fonts+sheet — generated by build.mjs, do not edit here */';
const END = '    /* BUILD:END */';
const start = source.indexOf(BEGIN);
const stop = source.indexOf(END);
if (start < 0 || stop < 0) throw new Error('client.js is missing the BUILD markers');

const block = [
  BEGIN,
  '    const FONT_CSS = ' + JSON.stringify(fontCss) + ';',
  '',
  '    const SKIN_CSS = ' + JSON.stringify(css) + ';',
  '',
  '    /** Vanilla overrides for the sheet: keeps the game art out of the CSS file. */',
  '    const ITEM_CSS = ' + JSON.stringify(itemCss) + ';',
  '',
  '    /** Vanilla item sprites, inlined: the asset route serves images only. */',
  '    const ITEMS = {',
  ...ITEMS.map((name) => '      ' + name + ': "data:image/png;base64,' + b64('assets/items/' + name + '.png') + '",'),
  '    };',
  '',
  '',
  '    /** Every kind of tool in every material, inlined like the ores. */',
  '    const TOOL_NAMES = ' + JSON.stringify(TOOL_NAMES) + ';',
  '',
  '    const TOOLS = {',
  ...TOOLS.map((name) => '      ' + name + ': "data:image/png;base64,' + b64('assets/items/' + name + '.png') + '",'),
  '    };',
  '',
  '    /** Mount the faces and the materials sheet; the disposer takes them out. */',
  '    function mountFonts() {',
  '      const added = [];',
  '      const mount = (id, text) => {',
  '        if (document.getElementById(id)) return;',
  '        const node = document.createElement(\'style\');',
  '        node.id = id;',
  '        node.textContent = text;',
  '        document.head.appendChild(node);',
  '        added.push(node);',
  '      };',
  '      mount(\'mc-skin-fonts\', FONT_CSS);',
  '      mount(\'mc-skin-sheet\', SKIN_CSS);',
  '      if (ITEM_CSS) mount(\'mc-skin-items\', ITEM_CSS);',
  '',
  '      /* DSH 0.3 loads a client module\'s CSS when the module mounts — after',
  '         this sheet. An equal-specificity rule in a later sheet wins, so the',
  '         module skins below would silently fall back to the stock look. Keep',
  '         the materials sheets last in <head> as those sheets arrive. */',
  '      const sheet = document.getElementById(\'mc-skin-sheet\');',
  '      const items = ITEM_CSS ? document.getElementById(\'mc-skin-items\') : null;',
  '      const keepLast = () => {',
  '        const head = document.head;',
  '        if (!sheet || sheet.parentNode !== head) return;',
  '        const itemsThere = items && items.parentNode === head;',
  '        if (head.lastElementChild === (itemsThere ? items : sheet)) return;',
  '        head.appendChild(sheet);',
  '        if (itemsThere) head.appendChild(items);',
  '      };',
  '      let order = null;',
  '      try {',
  '        order = new MutationObserver(keepLast);',
  '        order.observe(document.head, { childList: true });',
  '        keepLast();',
  '      } catch (error) {',
  '        /* no live DOM to observe (the smoke test); the sheets above are still mounted */',
  '      }',
  '      return () => {',
  '        if (order) order.disconnect();',
  '        added.forEach((node) => node.remove());',
  '      };',
  '    }',
  ' ',
  END,
].join('\n');

const next = source.slice(0, start) + block + source.slice(stop + END.length);
writeFileSync(clientPath, next);
console.log(
  `client.js  ${(next.length / 1024).toFixed(0)} KB  (css ${(css.length / 1024).toFixed(1)} KB, fonts ${(
    (latin.length + zh.length + press.length) / 1024
  ).toFixed(0)} KB base64, vanilla items ${ITEMS.length}/7, tools ${TOOLS.length}/${TOOL_NAMES.length}, clock ${CLOCK_URI ? 'vanilla' : 'drawn'}, icons ${ICON_PAIRS.length}/${Object.keys(ICON_MAP).length})`,
);
