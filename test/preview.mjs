/**
 * Generate docs/preview.svg from the values the plugin actually writes.
 *
 * The board is drawn from the token layer itself, not from a hand-copied
 * palette, so it cannot drift from client.js.
 *
 *   node test/preview.mjs
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(`${process.env.HOME}/.dsh/profiles/web/package.json`);

let entry = null;
globalThis.document = {
  baseURI: 'http://127.0.0.1:3080/',
  head: { appendChild() {} },
  createElement: () => ({ id: '', textContent: '', remove() {} }),
  getElementById: () => null,
};
globalThis.window = { __ModuleLoader__: { load: (e) => { entry = e; } } };
await import(resolve(here, '../client.js'));

let React;
try {
  React = require('react');
} catch {
  const req = createRequire(`${process.env.HOME}/.dsh/drawai-video-runtime/v1-darwin-x64-node24-1bd4fc352323/node_modules/package.json`);
  React = req('react');
}

let layer = null;
const ctx = {
  effect: (fn) => fn(),
  theme: { overrideTokens: (source, overrides) => { layer = overrides; return () => {}; } },
  locale: { register: () => () => {}, bind: () => (k) => k },
  slots: { inject: () => () => {}, register: () => () => {} },
};
entry.factory((n) => React).apply(ctx);

const v = (name, mode) => layer[name][mode];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* svg helpers */
const rect = (x, y, w, h, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const text = (x, y, s, { size = 12, fill = '#8c8f86', weight = 500, anchor = 'start', mono = true } = {}) =>
  `<text x="${x}" y="${y}" font-family="${mono ? 'ui-monospace, SFMono-Regular, Menlo, monospace' : '-apple-system, PingFang SC, sans-serif'}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="0.02em">${esc(s)}</text>`;

const SWATCHES = [
  ['--dsw-alias-bg-base', '岩底'],
  ['--dsw-alias-bg-layer-1', '面板'],
  ['--dsw-alias-label-primary', '主文字'],
  ['--dsw-alias-brand-primary', '草方块'],
  ['--dsw-alias-state-warn-primary', '金锭'],
  ['--dsw-alias-state-error-primary', '红石'],
  ['--dsw-alias-markdown-code-block', '代码'],
  ['--dsw-specific-bubble', '木头'],
];

function column(x, mode, title, subtitle) {
  const w = 470;
  const bg = v('--dsw-alias-bg-base', mode);
  const surface = v('--dsw-alias-bg-layer-1', mode);
  const edge = v('--dsw-alias-border-l2', mode);
  const ink = v('--dsw-alias-label-primary', mode);
  const dim = v('--dsw-alias-label-tertiary', mode);
  const grass = v('--dsw-alias-brand-primary', mode);
  const onGrass = v('--dsw-alias-label-on-color', mode);
  const out = [];

  out.push(`<g transform="translate(${x},0)">`);
  out.push(rect(0, 64, w, 372, bg, `stroke="${edge}"`));
  out.push(text(20, 92, title, { size: 15, weight: 700, fill: ink, mono: false }));
  out.push(text(w - 20, 92, subtitle, { size: 11, fill: dim, anchor: 'end' }));

  /* sidebar + main */
  out.push(rect(16, 108, 132, 244, v('--dsw-specific-sidebar-fill', mode), `stroke="${edge}"`));
  out.push(rect(24, 118, 18, 18, grass));
  out.push(rect(24, 124, 18, 12, '#8c5b34'));
  out.push(rect(50, 122, 64, 5, ink, 'opacity="0.75"'));
  for (let i = 0; i < 4; i += 1) {
    out.push(rect(24, 152 + i * 26, i === 1 ? 96 : 78, 6, ink, `opacity="${i === 1 ? 0.55 : 0.22}"`));
    if (i === 1) out.push(rect(20, 148, 2, 14, grass));
  }
  out.push(rect(24, 300, 104, 6, ink, 'opacity="0.18"'));
  out.push(rect(24, 314, 116, 6, ink, 'opacity="0.18"'));
  out.push(rect(24, 328, 82, 6, grass, 'opacity="0.85"'));

  out.push(rect(160, 108, 294, 152, surface, `stroke="${edge}"`));
  out.push(rect(174, 122, 26, 26, grass));
  out.push(rect(174, 130, 26, 18, '#8c5b34'));
  out.push(rect(212, 128, 150, 7, ink, 'opacity="0.85"'));
  out.push(rect(212, 142, 96, 6, dim, 'opacity="0.9"'));
  out.push(rect(174, 162, 254, 6, ink, 'opacity="0.28"'));
  out.push(rect(174, 176, 232, 6, ink, 'opacity="0.22"'));
  out.push(rect(174, 190, 244, 6, ink, 'opacity="0.22"'));
  out.push(rect(174, 210, 266, 34, v('--dsw-alias-markdown-code-block', mode), `stroke="${v('--dsw-alias-border-l3', mode)}"`));
  out.push(rect(184, 220, 92, 5, grass, 'opacity="0.8"'));
  out.push(rect(184, 231, 140, 5, ink, 'opacity="0.3"'));

  /* composer */
  out.push(rect(160, 270, 294, 82, v('--dsw-alias-bg-layer-2', mode), `stroke="${edge}"`));
  out.push(rect(174, 296, 180, 6, ink, 'opacity="0.3"'));
  out.push(rect(174, 310, 120, 6, ink, 'opacity="0.18"'));
  out.push(rect(372, 300, 62, 28, grass));
  out.push(text(403, 318, '发送', { size: 11, weight: 700, fill: onGrass, anchor: 'middle', mono: false }));
  /* hud hearts */
  for (let i = 0; i < 10; i += 1) {
    const hx = 170 + i * 11;
    const color = i < 9 ? v('--dsw-alias-state-error-primary', mode) : dim;
    /* 7×6 heart: two bumps, then a point */
    out.push(`<path d="M${hx + 1} 334h2v-1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1v-1z" fill="${color}" opacity="0.8"/>`);
  }
  out.push(text(300, 342, '生存模式', { size: 9, fill: dim, mono: false }));

  /* swatch row */
  SWATCHES.forEach(([name, label], i) => {
    const sx = 16 + i * 56;
    out.push(`<g><title>${name}</title>`);
    out.push(rect(sx, 362, 44, 34, v(name, mode), `stroke="${edge}"`));
    out.push(text(sx, 410, label, { size: 9, fill: dim, mono: false }));
    out.push('</g>');
  });

  out.push('</g>');
  return out.join('\n');
}

function geometry(y) {
  const out = [];
  out.push(text(24, y, '几何：圆角归零，阴影改硬偏移', { size: 12, weight: 700, fill: '#e9e4d4', mono: false }));
  const top = y + 16;
  const cap = y + 90;
  const panel = (x, fill = '#18211d') => rect(x, top, 120, 56, fill, 'stroke="#2a3730"');

  out.push(panel(24).replace('/>', ' rx="28"/>'));
  out.push(text(84, cap, '--dsw-radius-panel: 28px', { size: 10, fill: '#6d7763', anchor: 'middle' }));
  out.push(text(168, top + 34, '→', { size: 18, fill: '#7bd15c', anchor: 'middle' }));
  out.push(panel(212));
  out.push(text(272, cap, '--dsw-radius-panel: 0px', { size: 10, fill: '#7bd15c', anchor: 'middle' }));

  /* blurred shadow first (behind), then the surface */
  out.push(`<defs><filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter></defs>`);
  out.push(`<rect x="392" y="${top + 12}" width="120" height="56" fill="#000" opacity="0.8" filter="url(#soft)"/>`);
  out.push(panel(388));
  out.push(text(448, cap, '模糊 0 4px 12px', { size: 10, fill: '#6d7763', anchor: 'middle' }));

  out.push(rect(566, top + 10, 120, 56, '#000', 'opacity="0.82"'));
  out.push(panel(560));
  out.push(text(620, cap, '硬偏移 0 4px 0', { size: 10, fill: '#7bd15c', anchor: 'middle' }));

  out.push(rect(700, top, 276, 56, '#101714', 'stroke="#2a3730"'));
  out.push(text(714, top + 22, '--dsw-shadow-lv1: 0 2px 0 rgba(0,0,0,.55)', { size: 9, fill: '#8c8f86' }));
  out.push(text(714, top + 38, '--dsw-shadow-lv1-blur: 0 0 0 transparent', { size: 9, fill: '#8c8f86' }));
  return out.join('\n');
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="620" viewBox="0 0 1000 620" role="img" aria-label="Minecraft 材质皮肤写入的色板与几何">
${rect(0, 0, 1000, 620, '#0c1110')}
${text(24, 34, 'MINECRAFT 材质皮肤', { size: 18, weight: 700, fill: '#e9e4d4', mono: false })}
${text(24, 52, '写入 DSH 主题层的真实取值 —— 由 client.js 生成', { size: 11, fill: '#6d7763', mono: false })}
${column(24, 'dark', '洞穴 / 深色', 'cave')}
${column(514, 'light', '平原 / 浅色', 'plains')}
${rect(24, 456, 952, 1, '#1d2723')}
${geometry(486)}
${text(24, 606, '色取自方块：草、土、石、钻石、金锭、红石、黑曜石。方块没有弧线，所以圆角是 0，阴影不虚。', { size: 10, fill: '#4f594f', mono: false })}
</svg>
`;

writeFileSync(resolve(here, '../docs/preview.svg'), svg);
console.log(`docs/preview.svg  ${svg.length} bytes  ${Object.keys(layer).length} tokens`);
