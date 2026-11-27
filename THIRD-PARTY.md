# Third-party notices

| What | Where | Licence |
| --- | --- | --- |
| Ark Pixel 12px (CJK + Latin) | `assets/fonts/ark-pixel-12-*.woff2` | SIL Open Font License 1.1 |
| Press Start 2P | `assets/fonts/press-start-2p.woff2` | SIL Open Font License 1.1 |
| Item sprites, block marks, hearts, HUD art | `client.js`, `icon.svg` | MIT, drawn for this plugin |
| Minecraft item textures (optional, local only) | `assets/items/` — git-ignored | Mojang property, **not** redistributed here |

The skin imitates Minecraft's visual grammar — 16px sprites, 2px black edges,
inset bevels, hard offset shadows, pixel type — but it contains no Minecraft
code and no Mojang pixel data. Minecraft is a trademark of Mojang Synergies AB;
this project is not affiliated with or endorsed by Mojang or Microsoft.

`scripts/extract-items.mjs` copies seven 16×16 item textures out of a Minecraft
installation **you own** into a git-ignored folder so a local build can use them.
Nothing it writes is committed, published, or redistributed.
