/**
 * Render the plugin's own components — the exact markup the seats mount — into
 * a standalone sheet, using the palette the token layer writes. This is not a
 * screenshot of the app; it is the plugin's output with the app's tokens.
 *
 *   node test/render-parts.mjs   →  docs/parts.png
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const req = createRequire(`${process.env.HOME}/.dsh/drawai-video-runtime/v1-darwin-x64-node24-1bd4fc352323/node_modules/package.json`);
const React = req('react');
const { renderToStaticMarkup } = req('react-dom/server');

let entry = null;
globalThis.document = {
  baseURI: 'http://127.0.0.1:3080/',
  head: { appendChild() {} },
  createElement: () => ({ id: '', textContent: '', remove() {} }),
  getElementById: () => null,
};
globalThis.window = { __ModuleLoader__: { load: (e) => { entry = e; } } };
await import(resolve(here, '../client.js'));

let layer = null;
const seats = [];
const ctx = {
  effect: (fn) => fn(),
  theme: { overrideTokens: (source, overrides) => { layer = overrides; return () => {}; } },
  locale: { register: () => () => {}, bind: () => (k) => k },
  slots: { inject: (seat, emit) => { emit(); return () => {}; }, register: (reg, C) => { seats.push({ seat: reg.name, C, reg }); return () => {}; } },
};
entry.factory((n) => React).apply(ctx);

const bySeat = new Map(seats.map((s) => [s.seat, s.C]));
const StatusBar = bySeat.get('shell.bottom');
const RowMark = bySeat.get('sidebar.session.row.leading');
const GrassMark = bySeat.get('sidebar.brand.mark');
const HeroMark = bySeat.get('conversation.hero.brand.mark');

const sessions = [
  { id: 's1', running: true },
  { id: 's2', running: false },
  { id: 's3', running: false },
  { id: 's4', running: false },
  { id: 's5', running: false },
  { id: 's6', running: false },
];
const sessionApi = {
  useSessions: (sel) => sel({
    ids: sessions.map((x) => x.id),
    byId: Object.fromEntries(sessions.map((x) => [x.id, x])),
  }),
};
const workspaceApi = {
  useWorkspaces: (sel) => sel({
    items: [
      { workspaceId: 'w1', title: 'landing', sessionIds: ['s1', 's2'] },
      { workspaceId: 'w2', title: 'harness', sessionIds: ['s3'] },
      { workspaceId: 'w3', title: 'notes', sessionIds: ['s4'] },
      { workspaceId: 'w4', title: 'drawai', sessionIds: ['s5'] },
      { workspaceId: 'w5', title: 'sandbox', sessionIds: ['s6'] },
    ],
  }),
};

const vars = (mode) => Object.entries(layer)
  .map(([name, pair]) => `${name}:${pair[mode]};`)
  .join('');

const rows = [
  ['首页改版 · landing', 's2', '12 分钟前'],
  ['周报生成器', 's3', '1 小时前'],
  ['爬虫修缮', 's4', '3 小时前'],
  ['论文排版', 's5', '昨天 22:10'],
  ['字体子集化', 's6', '昨天 18:02'],
];

const column = (mode, title, note) => `
  <section class="panel" style="${vars(mode)}">
    <header>
      <div class="brand">${renderToStaticMarkup(React.createElement(GrassMark))}<b>DEEPSEEK&nbsp;HARNESS</b></div>
      <span class="note">${note}</span>
    </header>
    <div class="body">
      <div class="side">
        ${rows.map(([label, id, time]) => `
          <div class="row">
            ${renderToStaticMarkup(React.createElement(RowMark, { sessionId: id, ...workspaceApi }))}
            <div class="meta"><span class="t">${label}</span><span class="u">${time}</span></div>
          </div>`).join('')}
      </div>
      <div class="main">
        <div class="hero">${renderToStaticMarkup(React.createElement(HeroMark))}
          <div><b>从一个世界开始</b><p>说出你要做的事，Harness 会先看目录再动手。</p></div>
        </div>
        <div class="bubble">把 hero 换成草方块绿，顺便看看构建为什么挂了。</div>
      </div>
    </div>
    <div class="bar">${renderToStaticMarkup(React.createElement(StatusBar, { ...sessionApi, ...workspaceApi }))}</div>
  </section>`;

const html = `<!doctype html><meta charset="utf-8">
<style>
  @font-face{font-family:"Ark Pixel";src:url("file://${resolve(here, '../assets/fonts/ark-pixel-12-latin.woff2')}") format("woff2");}
  @font-face{font-family:"Press Start 2P";src:url("file://${resolve(here, '../assets/fonts/press-start-2p.woff2')}") format("woff2");}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#070a09;padding:20px;display:flex;gap:20px;font-family:"Ark Pixel",system-ui;font-size:12px;color:#e9e4d4}
  .panel{width:600px;height:420px;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l2);overflow:hidden}
  header{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--dsw-specific-sidebar-fill);border-bottom:1px solid var(--dsw-alias-border-l2)}
  .brand{display:flex;align-items:center;gap:8px;font-family:"Press Start 2P",monospace;font-size:9px;letter-spacing:.04em;color:var(--dsw-alias-label-primary)}
  .note{font-size:10px;color:var(--dsw-alias-label-tertiary)}
  .body{flex:1;display:flex;min-height:0}
  .side{width:232px;border-right:1px solid var(--dsw-alias-border-l2);padding:8px;background:var(--dsw-specific-sidebar-fill);overflow:hidden}
  .row{display:flex;align-items:center;gap:8px;padding:6px 8px;color:var(--dsw-alias-label-secondary)}
  .row:nth-child(2){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);border-left:2px solid var(--dsw-alias-brand-primary)}
  .meta{display:flex;flex-direction:column;gap:2px;min-width:0}
  .t{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .u{font-size:9px;color:var(--dsw-alias-label-tertiary)}
  .main{flex:1;padding:14px;display:flex;flex-direction:column;gap:14px;background:var(--dsw-alias-bg-base)}
  .hero{display:flex;gap:14px;align-items:center;padding:12px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2)}
  .hero b{font-size:15px;color:var(--dsw-alias-label-primary)}
  .hero p{margin-top:6px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
  .bubble{margin-left:auto;max-width:300px;padding:10px 12px;background:var(--dsw-specific-bubble);border:1px solid var(--dsw-alias-border-l2);font-size:12px;color:var(--dsw-alias-label-primary)}
  .bar{border-top:1px solid var(--dsw-alias-border-l2)}
</style>
${column('dark', '洞穴', 'cave · 深色')}
${column('light', '平原', 'plains · 浅色')}
`;

const file = resolve(here, '../docs/parts.html');
writeFileSync(file, html);
console.log('wrote', file);
