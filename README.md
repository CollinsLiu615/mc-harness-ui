# dsh-plugin-mc-harness-ui

> Turns the DeepSeek Harness Web UI into a block world — grass blocks, chests, pickaxes,
> ores for reasoning levels.
> This is not a mockup: it is a client plugin you install. The palette, the fonts and every
> decoration go through DSH's own extension points, so **install it and you get a skin,
> remove it and you get the original back.**

**English** · [简体中文](README.zh.md)

![version](https://img.shields.io/github/v/tag/CollinsLiu615/mc-harness-ui?label=version&color=7bd15c)
![license](https://img.shields.io/badge/license-CC%20BY--NC%204.0-7bd15c)
![npm](https://img.shields.io/npm/v/dsh-plugin-mc-harness-ui?color=7bd15c)
![dsh client plugin](https://img.shields.io/badge/dsh_client_plugin-web-3fd9c8)
![platform](https://img.shields.io/badge/platform-DeepSeek%20Harness%20Web-f6c445)

![New session page](docs/app-hero.png)

## Screenshots

| Conversation | Model menu |
| --- | --- |
| ![Conversation](docs/app-chat.png) | ![Reasoning effort](docs/app-model-menu.png) |

## Trailer (87s, 30fps)

[Contact sheet](promo/storyboard-sheet.png) · [how it was made](promo/README.md)

A 2.5s studio sting, a two-beat title, 12 numbered shots and a finale — 15 shots in all.
Every interface frame is a screenshot of the running plugin or a screen recording of it
being used: typing a prompt, watching it think, reading the answer. The mp4 itself is
rendered locally and not stored in this repo (about 42 MB), scored wall to wall by
*Pixel Launch — Warm Symphonic Electronic*; `promo/README.md` has the sound notes,
rebuild commands and full shot list.

## Install

```bash
# npm (recommended) — restart dsh afterwards
dsh plugin --profile web add dsh-plugin-mc-harness-ui

# from GitHub: npm runs prepare, so the fonts and CSS are inlined at install time
dsh plugin --profile web add github:CollinsLiu615/mc-harness-ui

# hack on it: the profile entry becomes a link, edits take effect immediately
dsh plugin --profile web add link:~/path/to/mc-harness-ui
```

To remove it:

```bash
dsh plugin --profile web remove dsh-plugin-mc-harness-ui
```

Restart `dsh --profile web` after installing. The skin only covers the Web UI; the terminal
is untouched.

Requires DSH `0.3.0-rc.2` or newer and Node `>= 20` (declared in `engines`, so an install on an
unverified host is refused). Tested on `0.3.0-rc.2`.

## What shows up in the UI

Dark reads as a cave, light reads as plains. All 129 theme tokens are rewritten, every corner
radius is zeroed, shadows become hard offsets, and borders are assembled from four corners plus
four edges into a notched nine-slice — not a `border`.

On top of that layer, a few places get something:

| Where | What |
| --- | --- |
| Sidebar top-left, new-session page centre | A grass block, drawn pixel by pixel with `<rect>` |
| Bottom status bar | Full-width HUD: grass block + DEEPSEEK HARNESS + game-mode badge + worlds/sessions/running + ten hearts |
| Sidebar workspaces | A chest (in the wood colours of the vanilla chest texture) |
| Sidebar session rows | A tool, grouped by folder; **a running task swings its tool left and right** |
| Under the composer | A hotbar: ten hearts + an XP track + `EXP 32%`, and that track *is* context usage |
| Model menu | Reasoning effort becomes a row of ores |
| Above the composer | What this conversation has cost, wearing the game's gold ingot |
| Top right, after a Turn settles | An advancement-style toast reporting the spend |
| Every icon in the chrome | A line glyph becomes a game item: new session a book and quill, search a spyglass, thinking an amethyst shard, a command a pickaxe |

### Every task wears a tool

Each workspace counts as one piece of work: sessions inside a folder share one tool, and
neighbouring folders never repeat it — wood / stone / copper / iron / gold / diamond / netherite
× sword / axe / pickaxe / shovel / hoe / spear, 42 of them dealt in order. The icons are the
game's own item textures at 16×16, blown up with `image-rendering: pixelated` — no redrawing, no
outline pass. While a session runs,
its tool swings left, swings right, pauses, swings again — a discrete `steps()` animation, so it
never turns into a smooth spin, and nothing swings under `prefers-reduced-motion`.

### Reasoning effort is an ore

Levels map to minerals **by meaning**, not by position: `off` is coal, `minimal` an iron ingot,
`low` gold, `medium` redstone, `high` lapis, `xhigh` diamond, `max` always netherite. A model with
four levels gets coal / gold / lapis / netherite; only an id it cannot place falls back to an even
spread. Level names and the current value come from `modelDirectories`; when a model has no
reasoning levels at all, the row does not render. The built-in "reasoning effort" row is hidden
with CSS so the same setting never appears twice.

### Game mode is the permission preset

The badge at the bottom reads the session's permission preset:

| Permission | Badge |
| --- | --- |
| `read-only` | `SPECTATOR` (grey) |
| `workspace-write` | `SURVIVAL` (grass green) |
| `full-access` | `CREATIVE` (cyan) |

Unreadable means hidden. Never invent a value.

### The numbers at the bottom

`worlds 9 · sessions 199 · running 0` comes from real `useWorkspaces` / `useSessionStatus`
snapshots, not decoration. The stock circular context meter is hidden, and that same figure
appears once, as `EXP 32%` on the XP track — there is no reason to show it twice.

### What the conversation cost

A line above the composer reads the session's whole durable log and prices it with the official
DeepSeek table — `本次对话 ≈ ¥32.03 · 输入 608M · 输出 975k`. Hovering it opens the full
breakdown: uncached input / cache read / cache write / output, the cache hit rate, the provider and
model actually used, and the peak / off-peak split. When a Turn settles, a toast in the top right
repeats the total plus what that Turn added, then leaves after seven seconds.

Prices are DeepSeek's, in CNY per 1M tokens, with **peak hours as Beijing time (UTC+8), Monday to
Friday, 09:00–12:00 and 14:00–18:00**; off-peak is half price. Cache writes are not a billed
category. The split is recorded per usage sample at the rate in force when it settled, so a
session that ran across the boundary is priced correctly rather than re-priced as a whole.

Two things worth knowing:

- A route the table does not know (`subq/…`, a local model) is priced with the flash row, so the
  number is a rough guess for those. Override it in the profile's `cordis.patch.yml`:

  ```yaml
  - id: mc-harness-ui
    config:
      currency: CNY
      offPeakFactor: 0.5
      default: { input: 2, output: 8, cacheRead: 0.04, cacheWrite: 0 }
      models:
        'subq/subq-savant-1.4': { input: 0.6, output: 2.4, cacheRead: 0.06, cacheWrite: 0 }
  ```

- It measures the session's own log (fork-inherited history included) and leaves subagent sessions
  out. Usage is exactly what the provider reported; only the price table and the peak / off-peak
  classification are estimates.

This was the author's standalone `@local/dsh-session-cost` plugin; it now ships inside the skin, so
that one can be turned off (both register the same projection key, so leaving it on is harmless,
but you would see the line twice):

```bash
# drop the "@local/dsh-session-cost" entry from ~/.dsh/profiles/web/package.json
# then restart dsh --profile web
```

## Where the icons come from

`assets/items/` holds **117 vanilla 16×16 item textures** — seven ores, 42 tools, the clock and 67
glyph items (new session, search, thinking, running a command, folders, panels, and so on) —
exactly as the game shows them, not redrawn. They are **not** this project's property and are **not** covered by
[LICENSE](LICENSE); see [THIRD-PARTY.md](THIRD-PARTY.md).

For the interface's own glyphs the hook is the icon's `data-icon` name (`dsw-icon-new-chat-…`,
`dsw-icon-search-…`), never a build hash: each mapped family is repainted as its item and the line
art underneath is hidden. One item can serve several related glyphs. `node build.mjs --public`
drops that layer together with the art, so a build without the textures keeps DSH's line icons
instead of painting empty squares.

When the game adds items, or you want your own resource pack's art in there:

```bash
node scripts/extract-items.mjs      # finds the game, pulls the textures, rebuilds
node scripts/extract-items.mjs ~/Library/Application\ Support/minecraft
node scripts/extract-items.mjs path/to/client.jar
node scripts/extract-items.mjs --from some/folder/of/pngs
```

It looks in `~/Library/Application Support/minecraft`, `%APPDATA%\.minecraft` and `~/.minecraft`
on its own. Modern launchers keep textures in `assets/objects/` described by
`assets/indexes/*.json`, older versions still carry them inside the jar — both paths are handled,
and every file read from the object store is checked against the sha1 the index names, so a
half-finished download is skipped instead of baked in.

Nothing opens a hole: names vanilla never had (copper tools, spears) fall back to a drawn icon —
six silhouettes × seven material palettes, no two of the 42 alike:

![Drawn fallbacks](docs/drawn-tools.png)

The chest is the exception: a Minecraft chest is a 3D block model, and
`textures/entity/chest/normal.png` holds six unfolded faces rather than a 16×16 icon. So the
chest is hand-drawn and only borrows the vanilla wood colours (`#a07020` / `#c08a2e`).

## FAQ

**Will this break my UI?**
No. It does three things: override theme tokens, register seven slots, register a dictionary.
Disable or uninstall it and everything is back to normal.

**Why does text on buttons look a little soft?**
The pixel font is natively 12px and is scaled up at 14px body size. If it bothers you, swap the
font stack in `client.js` back to a system stack.

**After upgrading DSH, some borders disappeared.**
Built-in components use CSS Modules, and their class names carry a build hash. The token, font
and slot layers never break; the class-name layer (bubbles, panel borders) degrades silently —
edges vanish, nothing crashes. Run

```bash
npm run check
```

and it names every selector that stopped matching, with the current class to use instead. The
right-hand panel is styled through `data-sidebar-right-panel` / `data-sidebar-right-open` rather
than a class name on purpose: a rule that silently stops matching there would not drop a border,
it would paint an opaque panel back over the conversation.

Since 0.3.0 the app also injects each plugin's CSS modules after the skin sheet, and same-
specificity rules lost to whichever arrived last. The skin now watches `<head>` and re-appends
its two sheets at the end whenever another one lands, so its rules stay on top. That is a
cascade fix, not a hash fix — `npm run check` is still how you find a renamed class.

## Build it yourself

```bash
node build.mjs          # inline assets/skin.css and the base64 fonts into the BUILD block of client.js
node build.mjs --public # same, but force the drawn icons (for a build without the textures)
node test/smoke.mjs     # offline self-check: render every decoration with real React and assert
scripts/release.sh "what changed"   # bump + tag + push + publish, in one command
```

`client.js` is the hand-written plugin source; `build.mjs` only rewrites the part between
`/* BUILD:BEGIN … */` and `/* BUILD:END */` (the font and stylesheet text). The Host's asset route
serves images only, so CSS and woff2 have to be inlined — which is why that file is one and a half
megabytes.

Deeper notes on the design, where each token comes from and the traps along the way:
[docs/DETAIL.md](docs/DETAIL.md).

## Credits

Code and drawn graphics are **CC BY-NC 4.0** (Attribution-NonCommercial), see
[LICENSE](LICENSE). The vanilla item textures in `assets/items/` belong to Mojang and are outside
that licence. Ark Pixel and Press Start 2P are SIL OFL. Minecraft is a trademark of Mojang
Synergies AB, and this project is not affiliated with Mojang or Microsoft. Every third-party
detail is in [THIRD-PARTY.md](THIRD-PARTY.md).
