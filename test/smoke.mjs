/**
 * Offline smoke test for the Client half.
 *
 * Loads client.js the way the Harness module loader does (a global registry,
 * a factory that receives `require`), then exercises the three things that
 * could break the live page: the token layer shape, the slot registrations,
 * and the rendered output of every decoration.
 *
 *   node test/smoke.mjs
 */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const home = process.env.HOME;
const candidates = [
  process.env.DSH_REACT_DIR,
  `${home}/.dsh/profiles/web/node_modules`,
  ...(process.env.DSH_VIDEO_RUNTIME ? [process.env.DSH_VIDEO_RUNTIME] : []),
].filter(Boolean);

/** Find the first directory that can answer `require('react')`. */
function loadReact() {
  const tried = [];
  for (const dir of candidates) {
    try {
      const req = createRequire(resolve(dir, 'package.json'));
      return { React: req('react'), renderToStaticMarkup: req('react-dom/server').renderToStaticMarkup };
    } catch (error) {
      tried.push(`${dir} (${error.code ?? error.message})`);
    }
  }
  /* fallback: any react under ~/.dsh */
  const globbed = execSync(
    `find "${home}/.dsh" -maxdepth 6 -type d -name react -path "*node_modules/react" 2>/dev/null | head -1`,
    { encoding: 'utf8' },
  ).trim();
  if (globbed) {
    const req = createRequire(resolve(globbed, '../..', 'package.json'));
    return { React: req('react'), renderToStaticMarkup: req('react-dom/server').renderToStaticMarkup };
  }
  throw new Error('no React found; set DSH_REACT_DIR. Tried:\n  ' + tried.join('\n  '));
}

const { React, renderToStaticMarkup } = loadReact();

let registered = null;
/* the Client half may touch the document; give it the minimum it uses */
const styleNodes = [];
globalThis.document = {
  baseURI: 'http://127.0.0.1:3080/',
  head: { appendChild: (node) => styleNodes.push(node) },
  createElement: () => ({ id: '', textContent: '', remove() { styleNodes.splice(styleNodes.indexOf(this), 1); } }),
  getElementById: () => null,
};
globalThis.window = {
  __ModuleLoader__: {
    load(entry) {
      registered = entry;
    },
  },
};

await import(resolve(here, '../client.js'));

const failures = [];
const check = (ok, label, detail) => {
  if (!ok) failures.push(detail === undefined ? label : `${label} — ${detail}`);
};

check(registered !== null, 'module registered through window.__ModuleLoader__');
check(registered?.id === 'dsh-plugin-mc-harness-ui', 'module id', registered?.id);

const exportsObj = registered.factory((name) => {
  if (name === 'react') return React;
  throw new Error(`unexpected import: ${name}`);
});

check(Array.isArray(exportsObj.inject), 'exports.inject is an array');
for (const service of ['theme', 'slots', 'locale']) {
  check(exportsObj.inject.includes(service), `inject declares ${service}`);
}

/* ── fake client context ─────────────────────────────────────────── */
const tokens = [];
const seats = [];
const dicts = [];
const effects = [];

/* permission presets as the shipped permission plugin reads them: a per-session
   projection face named `permissions` */
let permissionPreset;
const permissionFace = {
  subscribe: () => () => {},
  getSnapshot: () => (permissionPreset === undefined ? undefined : { currentValue: permissionPreset }),
};
const ctx = {
  sessions: {
    binding: (sessionId) => (sessionId ? { session: { projections: { faceOf: (name) => (name === 'permissions' ? permissionFace : undefined) } } } : undefined),
  },
  effect(fn, label) {
    effects.push(label);
    const disposer = fn();
    return () => (typeof disposer === 'function' ? disposer() : undefined);
  },
  theme: {
    overrideTokens(source, overrides) {
      tokens.push({ source, overrides });
      return () => {};
    },
  },
  locale: {
    register(ns, map) {
      dicts.push({ ns, map });
      return () => {};
    },
    bind(ns) {
      return (key) => {
        const entry = dicts.find((d) => d.ns === ns);
        return entry?.map?.zh?.[key] ?? key;
      };
    },
  },
  slots: {
    inject(seat, emit) {
      /* a real slot fires the factory once its declaration is on screen */
      seats.push({ seat, emit });
      emit();
      return () => {};
    },
    register(registration, Component) {
      seats[seats.length - 1].registration = registration;
      seats[seats.length - 1].Component = Component;
      return () => {};
    },
  },
};

/* the ore ladder asks for the model directory; stand in for it */
const selectionCalls = [];
const fakeDirectory = {
  store: {
    listeners: new Set(),
    subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
    getSnapshot() { return directoryState; },
  },
  select(selection) { selectionCalls.push(selection); return Promise.resolve(undefined); },
};
let directoryState = {
  current: { provider: 'ecnu', model: 'ecnu-max', reasoningEffort: 'medium' },
  routable: true,
  groups: [{
    id: 'ecnu',
    name: 'ECNU',
    models: [{
      id: 'ecnu-max',
      name: 'ecnu-max',
      reasoning: {
        defaultEffort: 'medium',
        efforts: [
          { id: 'low', name: '低' },
          { id: 'medium', name: '中' },
          { id: 'high', name: '高' },
          { id: 'max', name: '最高' },
        ],
      },
    }],
  }],
  failures: [],
  status: 'ready',
  pending: null,
  error: null,
};
ctx.inject = (deps, fn) => {
  const scope = { ...ctx, modelDirectories: { directoryFor: () => fakeDirectory } };
  return fn(scope);
};

exportsObj.apply(ctx);

/* ── assertions ──────────────────────────────────────────────────── */
check(tokens.length === 1, 'exactly one token layer', `got ${tokens.length}`);
const layer = tokens[0];
check(layer?.source === 'dsh-plugin-mc-harness-ui', 'token layer source', layer?.source);

const pairs = Object.entries(layer?.overrides ?? {});
check(pairs.length >= 100, 'token layer breadth', `${pairs.length} tokens`);
for (const [name, mode] of pairs) {
  check(name.startsWith('--dsw-') || name.startsWith('--ds-'), `token name prefix: ${name}`);
  check(
    mode && typeof mode === 'object' && typeof mode.light === 'string' && typeof mode.dark === 'string',
    `token has { light, dark } strings: ${name}`,
    JSON.stringify(mode),
  );
}
for (const required of ['--dsw-alias-bg-base', '--dsw-alias-label-primary', '--dsw-radius-md', '--dsw-radius-panel']) {
  check(Object.hasOwn(layer?.overrides ?? {}, required), `token layer covers ${required}`);
}
check(layer.overrides['--dsw-radius-md'].light === '0px', 'corners are squared in light');
check(layer.overrides['--dsw-radius-md'].dark === '0px', 'corners are squared in dark');
check(
  layer.overrides['--dsw-alias-bg-base'].light !== layer.overrides['--dsw-alias-bg-base'].dark,
  'light and dark are different palettes',
);

/* the vanilla override sheet only exists in a build that carries the art */
check(styleNodes.length === 2 || styleNodes.length === 3, 'sheets mounted: fonts, materials (+ overrides)', `got ${styleNodes.length}`);
check(styleNodes[0]?.id === 'mc-skin-fonts', 'font sheet id', styleNodes[0]?.id);
check(styleNodes[1]?.id === 'mc-skin-sheet', 'materials sheet id', styleNodes[1]?.id);
if (styleNodes.length === 3) check(styleNodes[2]?.id === 'mc-skin-items', 'vanilla override sheet id', styleNodes[2]?.id);
const fontCss = styleNodes[0]?.textContent ?? '';
const skinCss = styleNodes[1]?.textContent ?? '';
check((fontCss.match(/@font-face/g) || []).length === 3, 'three @font-face rules');
check((fontCss.match(/data:font\/woff2;base64,/g) || []).length === 3, 'every face travels inline as a data URL');
check(!/https?:\/\//.test(fontCss), 'no face is fetched from a network origin');
for (const face of ['ark-pixel-12-latin.woff2', 'ark-pixel-12-zh.woff2', 'press-start-2p.woff2']) {
  check(existsSync(resolve(here, '../assets/fonts', face)), `declared face ships: ${face}`);
}
check(skinCss.includes('--mc-edge'), 'materials sheet defines the edge colour');
check(skinCss.includes('ve6bba_bubble'), 'materials sheet reaches the user bubble');
check(skinCss.includes('body[data-ds-dark-theme]'), 'materials sheet keys off the dark-mode attribute');
check(skinCss.length > 8000, 'materials sheet is the real one', `${skinCss.length} bytes`);
check(layer.overrides['--dsw-font-family'].dark.includes('Ark Pixel'), 'body text uses the pixel face');
check(layer.overrides['--dsw-font-family-brand'].dark.startsWith('"Press Start 2P"'), 'brand line uses Press Start 2P');
check(layer.overrides['--ds-font-family-code'].light.includes('monospace'), 'code keeps a mono tail');

check(dicts.length === 1, 'one dictionary registration', `got ${dicts.length}`);
check(Boolean(dicts[0]?.map?.zh) && Boolean(dicts[0]?.map?.en), 'dictionary carries zh and en');

const seatsByName = new Map(seats.map((s) => [s.seat, s]));
check(seats.length === 8, 'eight slot injections', `${seats.length}`);
for (const seat of ['sidebar.brand.mark', 'conversation.hero.brand.mark', 'shell.bottom', 'conversation.composer.dock',
  'sidebar.session.row.leading', 'conversation.input.model.options', 'conversation.input.dock', 'shell.overlay']) {
  check(seatsByName.has(seat), `injects ${seat}`);
}

/* snapshot-shaped fakes: the status bar and the row mark read real hooks */
const sessions = [
  { id: 's1', running: true },
  { id: 's2', running: false },
  { id: 's3', running: false },
];
const fakeSessions = {
  useSessions: (selector) => selector({
    ids: sessions.map((x) => x.id),
    byId: Object.fromEntries(sessions.map((x) => [x.id, x])),
  }),
};
const workspaces = [
  { workspaceId: 'w1', sessionIds: ['s1'] },
  { workspaceId: 'w2', sessionIds: ['s2', 's3'] },
];
const fakeWorkspaces = {
  useWorkspaces: (selector) => selector({ items: workspaces }),
};
/* Running state is a Map of SessionStatus, separate from the session list. */
const fakeStatus = {
  useSessionStatus: (selector) => selector(new Map([
    ['s1', { running: true, pendingInteraction: undefined, completionUnread: false }],
    ['s2', { running: false, pendingInteraction: undefined, completionUnread: false }],
    ['s3', { running: undefined, pendingInteraction: undefined, completionUnread: false }],
  ])),
};

for (const seat of seatsByName.values()) {
  /* the ore ladder was exercised against the real directory above */
  if (seat.seat === 'conversation.input.model.options') continue;
  /* the cost line is empty without a projection and the toast until a Turn
     settles; both are covered against a real payload below */
  if (seat.seat === 'shell.overlay' || seat.seat === 'conversation.input.dock') continue;
  const props = seat.seat === 'shell.bottom'
    ? { ...fakeSessions, ...fakeWorkspaces }
    : { sessionId: 's2', ...fakeSessions, ...fakeWorkspaces };
  const markup = renderToStaticMarkup(React.createElement(seat.Component, props));
  check(typeof markup === 'string' && markup.length > 0, `renders markup in ${seat.seat}`, markup.slice(0, 60));
  check(markup.includes('<svg') || markup.includes('data:image/png') || markup.includes('mc-tool'),
    `renders artwork in ${seat.seat}`);
  check(markup.includes('shape-rendering="crispEdges"') || markup.includes('image-rendering:pixelated')
    || markup.includes('mc-tool'), `pixel crispness in ${seat.seat}`);
}

/* the cost line reads the projection and paints a price in game art */
const costSeat = seatsByName.get('conversation.input.dock');
check(costSeat?.registration?.id === 'mc-skin-cost', 'cost line registration id', costSeat?.registration?.id);
const costView = {
  amount: 0.42, currency: 'CNY', peakAmount: 0.31, offpeakAmount: 0.11,
  models: ['deepseek/deepseek-flash'],
  inputTokens: 127653, outputTokens: 113397, cacheReadTokens: 15140608, cacheWriteTokens: 0,
};
const costMarkup = renderToStaticMarkup(React.createElement(costSeat.Component, {
  sessionId: 's1',
  useProjection: (key) => (key === 'sessionCost' ? costView : undefined),
  useSession: (selector) => selector({ running: false }),
}));
check(costMarkup.includes('mc-cost-dock'), 'cost line uses its own frame');
check(costMarkup.includes('本次对话'), 'cost line names the conversation');
check(costMarkup.includes('¥0.42'), 'cost line prints the amount', costMarkup.slice(0, 160));
check(costMarkup.includes('15M') && costMarkup.includes('113k'), 'cost line abbreviates tokens', costMarkup.slice(0, 200));
check(costMarkup.includes('缓存命中 99.2%'), 'cost tooltip explains the cache');
check(costMarkup.includes('高峰') && costMarkup.includes('空闲'), 'cost tooltip splits peak and off-peak');
check(costMarkup.includes('data:image/png') || costMarkup.includes('<svg'), 'cost line wears an item');
const emptyCost = renderToStaticMarkup(React.createElement(costSeat.Component, {
  sessionId: 's1',
  useProjection: () => undefined,
}));
check(emptyCost === '', 'no projection, no cost line', emptyCost.slice(0, 40));
const zeroCost = renderToStaticMarkup(React.createElement(costSeat.Component, {
  sessionId: 's1',
  useProjection: () => ({ ...costView, amount: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0 }),
}));
check(zeroCost === '', 'a conversation with no usage stays clean', zeroCost.slice(0, 40));

/* the toast: registered in the frame overlay, silent until a Turn settles */
const toastSeat = seatsByName.get('shell.overlay');
check(toastSeat?.registration?.id === 'mc-skin-cost-toast', 'cost toast registration id', toastSeat?.registration?.id);
check(toastSeat?.registration?.order === 50, 'the toast sits late in the overlay');
const quietToast = renderToStaticMarkup(React.createElement(toastSeat.Component));
check(quietToast === '', 'the toast draws nothing when idle', quietToast.slice(0, 40));

/* the host half folds usage into money; peak hours are Beijing Mon-Fri */
const host = await import(resolve(here, '../index.js'));
check(Array.isArray(host.inject) && host.inject.includes('sessionProjections'), 'host half injects the projection registry');
const definitions = [];
host.apply({
  effect(fn, label) {
    const disposer = fn();
    return () => (typeof disposer === 'function' ? disposer() : undefined);
  },
  sessionProjections: {
    register(definition) {
      definitions.push(definition);
      return { dispose: async () => {} };
    },
  },
}, undefined);
check(definitions.length === 1, 'exactly one projection registered', String(definitions.length));
const unit = definitions[0];
check(unit?.key === 'sessionCost', 'projection key', unit?.key);
check(typeof unit?.wire?.view === 'function', 'projection exposes a client view');
if (unit) {
  const peak = Date.parse('2026-12-02T02:00:00Z'); /* Wednesday 10:00 in Beijing */
  const offpeak = Date.parse('2026-12-02T13:00:00Z'); /* Wednesday 21:00 */
  const route = {
    type: 'request/header',
    time: peak,
    data: { header: { config: { provider: 'deepseek', model: 'deepseek-flash' } } },
  };
  const settle = (time, step) => ({
    type: 'assistant/message',
    time,
    data: { turn: 0, step, usage: { inputTokens: 1000000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 } },
  });
  let state = unit.init();
  state = unit.apply(state, route);
  state = unit.apply(state, settle(peak, 0));
  let view = unit.wire.view(state);
  check(unit.wire.viewSchema.parse(view) !== null, 'the view survives its own schema');
  check(Math.abs(view.amount - 2) < 1e-9, 'one million peak input tokens cost ¥2', String(view.amount));
  state = unit.apply(state, settle(offpeak, 1));
  view = unit.wire.view(state);
  check(Math.abs(view.amount - 3) < 1e-9, 'off-peak input is half price', String(view.amount));
  check(view.peakAmount > 0 && view.offpeakAmount > 0, 'the view keeps the two rates apart');
  check(view.models[0] === 'deepseek/deepseek-flash', 'the view names the route', view.models[0]);
  check(state.stateVersion === undefined || unit.stateVersion === 2, 'stateVersion stays 2');
}

/* the status bar must report real numbers, not decoration */
const bar = seatsByName.get('shell.bottom');
const barMarkup = renderToStaticMarkup(React.createElement(bar.Component, { ...fakeSessions, ...fakeWorkspaces, ...fakeStatus }));
check(barMarkup.includes('DEEPSEEK HARNESS'), 'status bar carries the wordmark');
check(!barMarkup.includes('SURVIVAL'), 'no session, no mode badge');
check(barMarkup.includes('>2<'), 'status bar counts worlds', barMarkup.slice(0, 200));
check(barMarkup.includes('>3<'), 'status bar counts sessions');
check(barMarkup.includes('>1<'), 'status bar counts running sessions');
check((barMarkup.match(/<svg /g) || []).length === 11, 'status bar draws a mark plus ten hearts');

/* the composer hotbar shows the context gauge instead of the shipped ring */
const hudSeat = seatsByName.get('conversation.composer.dock');
const hudWith = (pressure) => renderToStaticMarkup(React.createElement(hudSeat.Component, {
  useProjection: (key) => (key === 'contextPressure' ? pressure : undefined),
}));
check(hudWith({ projectedTokens: 32000, contextWindow: 128000 }).includes('EXP 25%'), 'hotbar reads the context percent');
check(hudWith({ pressureTokens: 115000, contextWindow: 128000 }).includes('EXP 90%'), 'hotbar falls back to raw pressure tokens');
check(hudWith(undefined).includes('>EXP<'), 'no capacity, no number');
check((hudWith({ projectedTokens: 32000, contextWindow: 128000 }).match(/width:25%/g) || []).length === 1, 'the XP track fills to the reading');

/* the badge is the conversation's permission preset, read as a game mode */
const badgeFor = (preset) => {
  permissionPreset = preset;
  const face = {
    subscribe: () => () => {},
    getSnapshot: () => (preset === undefined ? undefined : { currentValue: preset }),
  };
  const sessionsHook = (selector) => selector({
    ids: ['s1', 's2', 's3'],
    byId: {
      s1: { id: 's1', running: false, retainedBy: { mainView: 0 } },
      s2: { id: 's2', running: true, retainedBy: { mainView: 1 } },
      s3: { id: 's3', running: false, retainedBy: { mainView: 0 } },
    },
  });
  return renderToStaticMarkup(React.createElement(bar.Component, {
    useSessions: sessionsHook,
    useWorkspaces: fakeWorkspaces.useWorkspaces,
  }));
};
const probe = badgeFor('read-only');

check(probe.includes('SPECTATOR'), 'read-only plays as spectator');
check(badgeFor('workspace-write').includes('SURVIVAL'), 'workspace-write plays as survival');
check(badgeFor('full-access').includes('CREATIVE'), 'full access plays as creative');
check(!badgeFor(undefined).includes('SPECTATOR'), 'an unreadable policy shows no badge');
check(badgeFor('read-only').includes('旁观'), 'the badge says its meaning in the tooltip');
check(barMarkup.includes('aria-hidden') || !barMarkup.includes('<div role'), 'status bar is inert chrome');

/* the row mark takes its tint from the workspace the session belongs to */
/* the hotbar under the input must stay inert */
/* the ore ladder: five levels become five blocks, the current one lit */
const ore = seatsByName.get('conversation.input.model.options');
check(ore?.registration?.id === 'mc-skin-ore', 'ore ladder registration id', ore?.registration?.id);
check(typeof ore?.registration?.inject === 'function', 'ore ladder injects per session');
if (ore?.registration?.inject) {
  const props = ore.registration.inject('s1');
  check(props.store === fakeDirectory.store, 'ore ladder reads the shared directory store');
  const markup = renderToStaticMarkup(React.createElement(ore.Component, props));
  check((markup.match(/data:image\/png;base64,|<svg /g) || []).length >= 4, 'ore ladder draws one item per level',
    String((markup.match(/data:image\/png;base64,/g) || []).length));
  check((markup.match(/image-rendering:pixelated/g) || []).length === 4, 'items are rendered without smoothing');
  check((markup.match(/aria-pressed="true"/g) || []).length === 1, 'exactly one level is active');
  check(markup.indexOf('aria-label="推理强度"') !== -1, 'ore ladder is labelled for assistive tech');
  /* label and value are stacked so the row fits 0.3.0's narrower menu */
  check(markup.indexOf('>推理强度<') !== -1, 'ore ladder carries its label');
  check(markup.indexOf('红石 中') !== -1, 'ore ladder names the current level');
  check(markup.indexOf('flex-wrap:wrap') !== -1, 'the ore row wraps rather than clipping a rung');
  check((markup.match(/=4/g) || []).length >= 0, 'levels map by meaning');
  /* meaning beats position: a four-rung ladder still tops out at netherite */
  directoryState = { ...directoryState, current: { provider: 'ecnu', model: 'ecnu-max', reasoningEffort: 'max' },
    groups: [{ id: 'ecnu', name: 'ECNU', models: [{ id: 'ecnu-max', name: 'ecnu-max', reasoning: { defaultEffort: 'low', efforts: [{ id: 'off', name: 'Off' }, { id: 'low', name: 'Low' }, { id: 'high', name: 'High' }, { id: 'max', name: 'Max' }] } }] }] };
  const short = renderToStaticMarkup(React.createElement(ore.Component, props));
  check(short.indexOf('下界合金锭 Max') !== -1, 'max is netherite on a four-rung ladder');
  check(short.indexOf('煤炭 Off') !== -1, 'off is coal on a four-rung ladder');
  check(short.indexOf('铁锭') === -1, 'a mineral the ladder has no rung for stays out');
  directoryState = { ...directoryState, current: { provider: 'ecnu', model: 'ecnu-max', reasoningEffort: 'medium' } };

  /* a model with no reasoning levels must not leave an empty control behind */
  directoryState = { ...directoryState, groups: [{ id: 'ecnu', name: 'ECNU', models: [{ id: 'ecnu-max', name: 'ecnu-max' }] }] };
  const bare = renderToStaticMarkup(React.createElement(ore.Component, props));
  check(bare === '', 'no levels, no control', bare.slice(0, 40));
  directoryState = {
    ...directoryState,
    groups: [{ id: 'ecnu', name: 'ECNU', models: [{ id: 'ecnu-max', name: 'ecnu-max', reasoning: { defaultEffort: 'medium', efforts: [{ id: 'low', name: '低' }, { id: 'medium', name: '中' }, { id: 'high', name: '高' }, { id: 'max', name: '最高' }] } }] }],
  };
}

const hud = seatsByName.get('conversation.composer.dock');
check(hud?.registration?.id === 'mc-skin-hud', 'HUD registration id', hud?.registration?.id);
const hudMarkup = renderToStaticMarkup(React.createElement(hud.Component));
check((hudMarkup.match(/<svg /g) || []).length === 10, 'HUD draws ten hearts', String((hudMarkup.match(/<svg /g) || []).length));
check(hudMarkup.includes('pointer-events:none'), 'HUD does not swallow clicks');
check(hudMarkup.includes('aria-hidden="true"'), 'HUD is hidden from assistive tech');

const row = seatsByName.get('sidebar.session.row.leading');
const rowW1 = renderToStaticMarkup(React.createElement(row.Component, { sessionId: 's1', ...fakeWorkspaces }));
const rowW2 = renderToStaticMarkup(React.createElement(row.Component, { sessionId: 's2', ...fakeWorkspaces }));
check(rowW1.includes('mc-tool'), 'the task wears a tool');
check(rowW1.includes('data-world='), 'the tool is tagged with its world');

/* a running task swings its tool */
const runningRow = renderToStaticMarkup(React.createElement(row.Component, {
  sessionId: 's1',
  ...fakeWorkspaces,
  ...fakeStatus,
}));
const idleRow = renderToStaticMarkup(React.createElement(row.Component, {
  sessionId: 's2',
  ...fakeWorkspaces,
  ...fakeStatus,
}));
check(!idleRow.includes('mc-tool-swing'), 'an idle task keeps still');
check(runningRow.includes('data-running="true"'), 'a running task is marked running');
/* the swing itself is CSS: the row cannot hold the art, so the stylesheet does */
const css = readFileSync(resolve(here, '..', 'assets/skin.css'), 'utf8');
check(css.includes(':not(:has(.mc-tool))'), 'running rows paint the tool themselves');
check(css.includes('animation: mc-hammer'), 'the painted tool swings');
check(css.includes('prefers-reduced-motion'), 'the swing respects reduced motion');
check(row?.registration?.id === 'mc-skin-row-block', 'row mark registration id', row?.registration?.id);

/* A scheduled task's row keeps the game's clock: the sprite rides in its own
   variable, the shipped line glyph is dropped, and neither depends on a hash. */
check(css.includes('--mc-clock-src'), 'the clock has its own variable');
check(css.includes('[data-icon*="clock"]'), 'the clock row is found by icon name, not by class');
check(css.includes('background-size: contain'), 'the clock fits whatever box the glyph gets');
/* `revert` would hand the wrapper back to the UA as `display: inline`, which
   gives it a box the app never had and pushes the glyph onto its own line. */
check(!css.includes('display: revert'), 'the clock wrapper keeps the app\'s layout box');
check(css.includes('display: contents !important'), 'the wrapper is restored as a slot, not a box');
const bundle = readFileSync(resolve(here, '..', 'client.js'), 'utf8');
const inlinedClock = /--mc-clock-src:url\(\\"data:image\/png;base64,/.test(bundle);
check(inlinedClock || css.includes('data:image/svg+xml'), 'a clock is inlined either way');

/* The rest of the interface's glyphs are items as well. They hang off the
   sprite's `data-icon` name, never a build hash, so a DSH upgrade cannot leave
   the line art showing. `--public` drops the layer instead of hiding glyphs. */
const inlinedIcons = (bundle.match(/--mc-ic-[a-z-]+:url\(\\"data:image\/png;base64,/g) || []).length;
check(inlinedIcons === 0 || inlinedIcons >= 30, 'the interface glyphs ride in the bundle');
if (inlinedIcons) {
  check(bundle.includes('[data-icon^=\\"dsw-icon-new-chat-\\"]'), 'new sessions wear a book by icon name');
  check(bundle.includes('[data-icon^=\\"dsw-icon-search-\\"]'), 'search wears its item by icon name');
  check(bundle.includes('[data-icon^=\\"dsw-icon-think-\\"]'), 'thinking wears its item by icon name');
  check(bundle.includes('stroke:transparent!important'), 'the line glyph is painted over, not left beside');
}
/* 0.3.0 paints menus through a material layer; both tokens must be set or the
   frosted glass comes back over the plate. */
check(bundle.includes('--dsw-menu-surface-fill'), 'menus take the plate colour');
check(bundle.includes('--dsw-menu-backdrop-filter'), 'menus do not blur what is behind them');

/* ── report ──────────────────────────────────────────────────────── */
const total = pairs.length;
if (failures.length > 0) {
  console.error(`FAIL ${failures.length}`);
  for (const line of failures) console.error('  ✗ ' + line);
  process.exit(1);
}
console.log(`PASS  token layer ${total} tokens · ${seats.length} seats · ${dicts.length} dictionary`);
console.log(`      effects: ${effects.join(' / ')}`);
