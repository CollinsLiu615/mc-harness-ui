# mc-harness-ui

给 [DeepSeek Harness](https://github.com/deepseek-ai) 换一套**方块世界**的界面语言：2px 黑边、零圆角、内嵌斜面、硬偏移投影、16×16 贴图、像素字体，暗色是洞穴、亮色是平原。

它是一支客户端插件，不是静态稿：色板、几何、字体和每个装饰都走 DSH 自己的扩展点，**装上是皮肤，卸掉是原样**。

![新会话页](docs/app-hero.png)

## 安装

```bash
# 从 GitHub 装（npm 会跑 prepare，字体与样式在安装时就地内联）
dsh plugin --profile web add github:CollinsLiu615/mc-harness-ui

# 本地改着玩：profile 里变成 link，改文件立刻生效
dsh plugin --profile web add link:~/path/to/mc-harness-ui
```

卸载：

```bash
dsh plugin --profile web remove @local/mc-harness-ui
```

包名带 `@local/` 前缀是因为它最早是从本地磁盘装进 profile 的；从 GitHub 装也按这个包名登记，
`cordis.patch.yml` 里的 id 与之对应。

## 长什么样

| | |
| --- | --- |
| ![对话](docs/app-chat.png) | ![推理强度](docs/app-model-menu.png) |

- **126 个主题 token**，深浅各一套。深色取自洞穴（岩底 `#0c1110`、草绿 `#7bd15c`、金 `#f6c445`、红石 `#e2443a`），浅色取自平原（纸面 `#eef1e4`、草地 `#3f8a2c`）。`--dsw-radius-*` 全部归零，`--dsw-shadow-lv*` 换成硬偏移。
- **九宫格边框**：侧栏、右栏、状态行、面板用 4 角 + 4 边拼出带缺口的方框，不是 `border`。
- **木质气泡**：助手气泡是木板渐变 + 2px 边，工具卡是石框，代码块是黑曜石。
- **像素字体**：Ark Pixel 12（中文 + 拉丁）与 Press Start 2P（品牌字），base64 内联进 bundle，不走 CDN，`font-display: swap`，加载失败退回系统栈。
- **HUD**：输入框下一条 hotbar（十颗心 + XP 轨 + 模式徽章），底部状态条给出世界数、会话数、运行中数，数字来自真实的 `useWorkspaces` / `useSessions` 快照。

## 六个插槽装饰

| 插槽 | 内容 |
| --- | --- |
| `sidebar.brand.mark`（单格，priority 10） | 16×16 草方块，逐像素 `<rect>` 拼出 |
| `conversation.hero.brand.mark`（单格） | 44px 草方块，带硬投影 |
| `shell.bottom`（单格，priority 10） | 全宽 HUD 条：草方块 + DEEPSEEK HARNESS + ↑游戏模式徽章 + 世界/会话/运行中 + 十颗心 |
| `sidebar.session.row.leading`（列表，order 5） | 每个会话（任务）戴一件工具：钻石镐 / 铁镐 / 金镐 / 钻石斧 / 铁锹 / 钻石剑，按所属工作区轮换；**任务正在运行时工具会左右锤击**（`steps()` 离散动画，`prefers-reduced-motion` 下停止）；行处于活动状态时官方状态点优先，它自动让位 |
| `conversation.composer.dock`（列表，order 90） | 输入框下的 hotbar，`pointer-events: none`，不抢点击 |
| `conversation.input.model.options`（列表，order 20） | 模型菜单里的推理强度，用矿物表示（见下） |

### 推理强度 = 矿物等级

七个矿物 ⇄ Host 目录里真实的推理档位，**按含义对应而不是按位置**：

| 等级 id | 矿物 |
| --- | --- |
| off / none / disabled | 煤炭 |
| minimal / min | 铁锭 |
| low / mild | 金锭 |
| medium / normal / default | 红石 |
| high | 青金石 |
| xhigh / veryhigh | 钻石 |
| max / maximum / highest | 下界合金锭 |

所以四档模型拿到的是「煤炭 / 金锭 / 青金石 / 下界合金锭」，`max` 永远是下界合金锭；
认不出的 id 才退化成均匀分配。档位名、当前值、可选值全部读 `modelDirectories`，
模型没有推理档位时整行不出现；点击即 `directory.select({ reasoningEffort })` 并关闭菜单。
内置那行 `推理等级` 由 `assets/skin.css` 隐去，避免同一件事出现两次。

### 游戏模式 = 权限设置

底部状态条的徽章读当前会话的权限预设（`projections.faceOf('permissions')`）：

| 权限 | 徽章 |
| --- | --- |
| 仅可查看 `read-only` | `SPECTATOR` 旁观（灰） |
| 工作区内修改 `workspace-write` | `SURVIVAL` 生存（草绿） |
| 完全权限 `full-access` | `CREATIVE` 创造（青） |

读不到就**不显示**——宁缺勿假。

## 开发

```bash
node build.mjs          # 把 assets/skin.css 与字体 base64 写进 client.js 的 BUILD 块
node build.mjs --public # 同上，但强制用手绘图标（发布用的形态）
node test/smoke.mjs     # 离线自检
node test/preview.mjs   # 重新生成 docs/preview.svg
```

`client.js` 是手写的插件源码，`build.mjs` 只在 `/* BUILD:BEGIN … */ … /* BUILD:END */`
之间生成「字体 + 样式文本」，别手动改那一段。Host 的资源路由只发图片，
所以 CSS 和 woff2 只能内联进 bundle，这也解释了为什么这个文件有一兆半。

`smoke.mjs` 用真 React 把六个装饰渲染成 HTML 断言：token 形状、字体 URL、
插槽数量、每档一个矿物、`aria-pressed` 唯一、状态条数出真实数量、
权限 → 游戏模式的三种映射。

### 原版贴图（可选，本地）

仓库带的是手绘的 7 个 16×16 矿物图标，不含任何 Mojang 像素数据，所以可以公开。
装了正版 Minecraft 的机器上可以换成原版物品贴图——本地生成，不进仓库：

```bash
node scripts/extract-items.mjs   # 自动找 .minecraft，或传 jar/目录路径
node build.mjs                   # 把 7 张 16×16 贴图内联进 client.js
```

`assets/items/` 在 `.gitignore` 里，详见 [THIRD-PARTY.md](THIRD-PARTY.md)。

工具（镐/斧/锹/剑）同样来自这几张原版 16×16 贴图；箱子没有对应的原版文件——
Minecraft 的箱子是 3D 实体模型（`textures/entity/chest/normal.png` 是拆开的六个面），
没有 16×16 图标，所以箱子是手绘的，但木色取自那份贴图（`#a07020` / `#c08a2e`）。

## 已知边界

- **只改设计系统的取值，不改别人的 DOM。** 内置组件用 CSS Modules，类名带构建哈希
  （`hHd-Xa_panelRow`、`_bubble_1sgyj_1`、`_7KE1Ra_menu`…）。token、字体、插槽这三层
  永不失效；`[class]` 那一层在升级后**静默降级**——边没了，但不炸。想长期稳定就跟到
  DSH 的新哈希，或推动上游把这些位置做成插槽。
- 像素字原生 12px，正文 14px 时是放大显示。觉得糊可以把 `client.js` 里的字体栈换回系统栈。
- 皮肤只覆盖 Web（`dsh.web`）。

## 踩过的坑

右侧面板关闭时，DSH 只把面板**内容**移出去（`[data-dockkit-host]` 上 `translateX` + `visibility: hidden`），
面板盒子本身仍以 648px 宽停在原位。皮肤给内层 surface 加了不透明底色，
于是那块空面板变成压在对话上的黑板，主界面看起来「只有一半」。
修法：`[aria-hidden="true"]` 的关闭态面板整块 `visibility: hidden`，样式只在
`[data-sidebar-right-open]` 时生效。

## 许可

MIT（见 [LICENSE](LICENSE)）。第三方素材与商标说明见 [THIRD-PARTY.md](THIRD-PARTY.md)：
Ark Pixel 与 Press Start 2P 是 SIL OFL，图形手绘，
Minecraft 是 Mojang Synergies AB 的商标，本项目与 Mojang / Microsoft 无隶属关系。
