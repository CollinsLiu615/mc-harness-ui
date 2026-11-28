# dsh-plugin-mc-harness-ui

> Turns the DeepSeek Harness Web UI into a block world — grass blocks, chests, pickaxes,
> ores for reasoning levels.
> This is not a mockup: it is a client plugin you install. The palette, the fonts and every
> decoration go through DSH's own extension points, so **install it and you get a skin,
> remove it and you get the original back.**

**English** · [简体中文](README.zh.md)

![version](https://img.shields.io/github/v/tag/CollinsLiu615/mc-harness-ui?label=version&color=7bd15c)
![license](https://img.shields.io/github/license/CollinsLiu615/mc-harness-ui?color=7bd15c)
![npm](https://img.shields.io/npm/v/dsh-plugin-mc-harness-ui?color=7bd15c)
![dsh client plugin](https://img.shields.io/badge/dsh_client_plugin-web-3fd9c8)
![platform](https://img.shields.io/badge/platform-DeepSeek%20Harness%20Web-f6c445)

![New session page](docs/app-hero.png)

## Screenshots

| Conversation | Model menu |
| --- | --- |
| ![Conversation](docs/app-chat.png) | ![Reasoning effort](docs/app-model-menu.png) |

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

Requires DSH `0.2.2-rc.3` or newer and Node `>= 20` (declared in `engines`, so an install on an
unverified host is refused). Tested on `0.2.2-rc.5`.

## What shows up in the UI

Dark reads as a cave, light reads as plains. All 126 theme tokens are rewritten, every corner
radius is zeroed, shadows become hard offsets, and borders are assembled from four corners plus
four edges into a notched nine-slice — not a `border`.

On top of that layer, six places get something:

| Where | What |
| --- | --- |
| Sidebar top-left, new-session page centre | A grass block, drawn pixel by pixel with `<rect>` |
| Bottom status bar | Full-width HUD: grass block + DEEPSEEK HARNESS + game-mode badge + worlds/sessions/running + ten hearts |
| Sidebar workspaces | A chest (in the wood colours of the vanilla chest texture) |
| Sidebar session rows | A tool, grouped by folder; **a running task swings its tool left and right** |
| Under the composer | A hotbar: ten hearts + an XP track + `EXP 32%`, and that track *is* context usage |
| Model menu | Reasoning effort becomes a row of ores |

### Every task wears a tool

Each workspace counts as one piece of work: sessions inside a folder share one tool, and
neighbouring folders never repeat it — wood / stone / copper / iron / gold / diamond / netherite
× sword / axe / pickaxe / shovel / hoe / spear, 42 of them dealt in order. The local build
uses the game's own item textures; the published bundle draws all 42 from six hand-drawn
silhouettes and seven material palettes, so no two rows share a picture. While a session runs,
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

## Vanilla textures (optional)

The repository ships hand-drawn icons and contains zero Mojang pixels, which is why it can be
public. If you own Minecraft, you can swap in the real 16×16 item textures:

```bash
node scripts/extract-items.mjs   # finds .minecraft on its own; a jar or a directory also works
node build.mjs                   # inlines the ore and tool textures into client.js
```

`assets/items/` is git-ignored and only exists in a local build. Details in
[THIRD-PARTY.md](THIRD-PARTY.md).

> **The npm build is the drawn one.** The published package contains no Mojang pixels — the ores
> and tools in the sidebar are hand-drawn 16×16 icons:
>
> ![Hand-drawn tools](docs/drawn-tools.png)
>
> To use the real textures, clone the repo, run the two commands above, then
> `dsh plugin --profile web add link:<repo path>`.

The chest is the exception: a Minecraft chest is a 3D block model, and
`textures/entity/chest/normal.png` holds six unfolded faces rather than a 16×16 icon. So the
chest is hand-drawn and only borrows the vanilla wood colours (`#a07020` / `#c08a2e`).

## FAQ

**Will this break my UI?**
No. It does three things: override theme tokens, register six slots, register a dictionary.
Disable or uninstall it and everything is back to normal.

**Why does text on buttons look a little soft?**
The pixel font is natively 12px and is scaled up at 14px body size. If it bothers you, swap the
font stack in `client.js` back to a system stack.

**After upgrading DSH, some borders disappeared.**
Built-in components use CSS Modules, and their class names carry a build hash. The token, font
and slot layers never break; the class-name layer (bubbles, panel borders) degrades silently —
edges vanish, nothing crashes. Follow the new hashes and it comes back.

## Build it yourself

```bash
node build.mjs          # inline assets/skin.css and the base64 fonts into the BUILD block of client.js
node build.mjs --public # same, but force the hand-drawn icons (the shape that gets published)
node test/smoke.mjs     # offline self-check: render the six decorations with real React and assert
scripts/release.sh "what changed"   # bump + tag + push + publish, in one command
```

`client.js` is the hand-written plugin source; `build.mjs` only rewrites the part between
`/* BUILD:BEGIN … */` and `/* BUILD:END */` (the font and stylesheet text). The Host's asset route
serves images only, so CSS and woff2 have to be inlined — which is why that file is one and a half
megabytes.

Deeper notes on the design, where each token comes from and the traps along the way:
[docs/DETAIL.md](docs/DETAIL.md).

## Credits

MIT, see [LICENSE](LICENSE). Ark Pixel and Press Start 2P are SIL OFL; all graphics are drawn by
hand; Minecraft is a trademark of Mojang Synergies AB, and this project is not affiliated with
Mojang or Microsoft. Every third-party detail is in [THIRD-PARTY.md](THIRD-PARTY.md).
