# 投稿到 awesome-dsh-plugin

收录规则（`contributing.md`）：仓库创建满 1 天、带 `dsh-plugin` topic、`package.json` 里有
`dsh.bundle`、只加一个 `data/plugins/<owner>__<repo>.yml` 文件，README 由脚本生成别手改。

## 步骤

```bash
# 1. fork 并克隆
gh repo fork awesome-dsh-plugin/awesome-dsh-plugin --clone
# 或者手动 fork 后：
git clone git@github.com:CollinsLiu615/awesome-dsh-plugin.git

cd awesome-dsh-plugin
git checkout -b add/mc-harness-ui

# 2. 只加这一个文件（内容就是本目录的 awesome-dsh-plugin.yml）
cp ../mc-harness-ui/contrib/awesome-dsh-plugin.yml \
   data/plugins/CollinsLiu615__mc-harness-ui.yml   # 文件名必须等于 url 推出的 slug

# 3. 提交
git add data/plugins/CollinsLiu615__mc-harness-ui.yml
git commit -m "Add CollinsLiu615/mc-harness-ui"
git push -u origin add/mc-harness-ui
```

## PR 标题

`Add CollinsLiu615/mc-harness-ui (theme)`

## PR 正文

```markdown
Adds **mc-harness-ui**, a Minecraft material skin for the DSH Web client.

- Category: `theme` (Themes & Appearance)
- `package.json` declares `dsh.bundle` → `./cordis.patch.yml`; installs with
  `dsh plugin add github:CollinsLiu615/mc-harness-ui`
- What it does: 126 theme tokens in a cave/plains pair, 2px edges and inset
  bevels, inlined pixel fonts (SIL OFL), six slot decorations (brand marks, HUD
  strip, per-session blocks, composer hotbar, ore-shaped reasoning levels), and a
  status-bar game-mode badge read from the session's permission preset
  (read-only → SPECTATOR, workspace-write → SURVIVAL, full-access → CREATIVE).
- The game's 49 item textures ship in `assets/items/` for fidelity; they remain
  Mojang's property and sit outside the project licence. `node build.mjs --public`
  builds the drawn-stand-in variant instead.
- CC BY-NC 4.0 (Mojang textures carved out), tests: `node test/smoke.mjs` (renders every decoration with the real React).
```

## 建仓库后要记得

- Settings → Topics 加 `dsh-plugin`
- Release：`git tag v0.3.25 && git push --tags`（可选，列表支持 `tarball`，我们走源码安装不需要）
