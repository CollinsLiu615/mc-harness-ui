Adds `CollinsLiu615/mc-harness-ui` under **Themes & Appearance** (`category: theme`).

One file: `data/plugins/CollinsLiu615__mc-harness-ui.yml`.

**What it is.** A client skin plugin for the Web UI, installed with
`dsh plugin --profile web add dsh-plugin-mc-harness-ui` (also published on npm as
`dsh-plugin-mc-harness-ui`). It declares `dsh.bundle` + `dsh.client` and ships a
`cordis.patch.yml`, so `dsh plugin add` handles it directly — no build step for users.

**Claims in the description, all checkable in the repo:**
- two palettes (cave dark / plains light): 126 theme tokens overridden in `client.js`
- hard 2px edges and bevels: `assets/skin.css`, radius tokens zeroed
- inlined pixel fonts: Ark Pixel 12 + Press Start 2P, base64 inside `client.js` (the Host asset route serves images only)
- chests for projects, one tool per task: `sidebar.session.row.leading` seat, the 49 vanilla item textures (7 ores + 42 tools), `image-rendering: pixelated`
- swinging tool while a task runs: CSS `steps()` animation, respects `prefers-reduced-motion`
- permission-driven game-mode badge: `projections.faceOf('permissions')` → SPECTATOR / SURVIVAL / CREATIVE
- reasoning effort as ores: `conversation.input.model.options`, seven minerals mapped by meaning (off=coal … max=netherite)

**Bundled Mojang textures, disclosed.** `assets/items/` ships the game's own 49 item textures so the rows look like the items users know; they stay Mojang's property and are explicitly outside the project licence (see `THIRD-PARTY.md`). `node build.mjs --public` produces a build with drawn stand-ins instead, for anyone who does not want them. `scripts/extract-items.mjs` re-reads textures from a local installation when the game adds items.

**Requirements declared:** `engines: { node: ">=20", dsh: ">=0.2.2-rc.3" }`, tested on `0.2.2-rc.5`.
Repo topic `dsh-plugin` added; repo is past the 1-day bar.

CC BY-NC 4.0 for the plugin's own code and art (Mojang's textures carved out), zero runtime dependencies.
