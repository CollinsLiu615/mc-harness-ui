# Third-party notices

| What | Where | Rights |
| --- | --- | --- |
| Ark Pixel 12px (CJK + Latin) | `assets/fonts/ark-pixel-12-*.woff2` | SIL Open Font License 1.1 |
| Press Start 2P | `assets/fonts/press-start-2p.woff2` | SIL Open Font License 1.1 |
| Vanilla item textures (117 × 16px) | `assets/items/*.png`, inlined in `client.js` | © Mojang — **not** covered by this project's licence |
| Everything else — plugin code, chest, block marks, hearts, HUD art | `client.js`, `index.js`, `icon.svg` | CC BY-NC 4.0, this project |

## Minecraft assets

`assets/items/` holds 117 of the game's own item textures — seven ores, 42 tools, the clock and 67
interface glyphs (a book for a new session, a spyglass for search, an amethyst shard for thinking,
a pickaxe for a command, a door for a folder, …) — so the interface shows the items you actually
know instead of an imitation. They were read out of a Minecraft installation you own, they remain Mojang's property,
and this project claims no rights over them. **They are not covered by [LICENSE](LICENSE)**, they
may not be extracted from this package for use in another project, and if you redistribute this
package you are redistributing Mojang's art along with it.

If that is a problem for your use, run `node build.mjs --public` — that build has the textures
stripped and substitutes drawn stand-ins for the tools and ores (and leaves DSH's own line icons
for the interface glyphs), which is the only part of this project that is entirely its own work.

The skin imitates Minecraft's visual grammar — 16px sprites, 2px black edges, inset bevels,
hard offset shadows, pixel type — but it contains no Minecraft code and no game files other
than those item textures. Minecraft is a trademark of Mojang Synergies AB; this project is not
affiliated with or endorsed by Mojang or Microsoft.

`scripts/extract-items.mjs` reads item textures out of a Minecraft installation on your own
machine, using either the launcher's `assets/indexes` + `assets/objects` store or the older
jar layout, and verifies each file against the sha1 the index names. Its list covers the ores,
tools, the clock and the interface glyph items, so one run refreshes every sprite the skin uses.
Run it when the game adds new items or when you want a different resource pack's art.
