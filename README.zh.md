# dsh-plugin-mc-harness-ui

> 把 DeepSeek Harness 的 Web 界面换成方块世界的样子——草方块、箱子、镐子、矿物档位。
> 它不是一张效果图，是一支能装的客户端插件：色板、字体、每个装饰都走 DSH 自己的扩展点，
> **装上是皮肤，卸掉是原样。**

[English](README.md) · **简体中文**

![version](https://img.shields.io/github/v/tag/CollinsLiu615/mc-harness-ui?label=version&color=7bd15c)
![license](https://img.shields.io/github/license/CollinsLiu615/mc-harness-ui?color=7bd15c)
![npm](https://img.shields.io/npm/v/dsh-plugin-mc-harness-ui?color=7bd15c)
![dsh client plugin](https://img.shields.io/badge/dsh_client_plugin-web-3fd9c8)
![platform](https://img.shields.io/badge/platform-DeepSeek%20Harness%20Web-f6c445)

![新会话页](docs/app-hero.png)

## 先看图

| 对话 | 模型菜单 |
| --- | --- |
| ![对话](docs/app-chat.png) | ![推理强度](docs/app-model-menu.png) |

## 装一下

```bash
# npm（推荐，装完重启 dsh 即可）
dsh plugin --profile web add dsh-plugin-mc-harness-ui

# 从 GitHub 装：npm 会跑 prepare，字体和样式在安装时就地内联
dsh plugin --profile web add github:CollinsLiu615/mc-harness-ui

# 自己改着玩：profile 里变成 link，改文件立刻生效
dsh plugin --profile web add link:~/path/to/mc-harness-ui
```

不要了：

```bash
dsh plugin --profile web remove dsh-plugin-mc-harness-ui
```

装完重启 `dsh --profile web`。皮肤只覆盖 Web，终端那边不受影响。

要求：DSH `0.2.2-rc.3` 及以上、Node `>= 20`（写在 `engines` 里，不满足的宿主机装不进来；
在 `0.2.2-rc.5` 上验证）。

## 界面里多出来什么

深色像洞穴，浅色像平原。126 个主题 token 全部重写，圆角一律归零，
阴影换成硬偏移，边框用四角 + 四边拼成带缺口的九宫格——不是 `border`。

在这层底子上，六个位置各放了一样东西：

| 位置 | 是什么 |
| --- | --- |
| 侧栏左上、新会话页正中 | 草方块，逐像素 `<rect>` 画的 |
| 底部状态条 | 全宽 HUD：草方块 + DEEPSEEK HARNESS + 游戏模式徽章 + 世界/会话/运行中 + 十颗心 |
| 侧栏工作区 | 箱子（原版箱子贴图的木色） |
| 侧栏会话行 | 一件工具，按文件夹分组；**正在跑的任务会把工具左右抡起来** |
| 输入框下方 | hotbar：十颗心 + XP 轨 + `EXP 32%`，这条轨道就是上下文占用 |
| 模型菜单 | 推理强度换成一排矿物 |

### 任务穿工具

每个工作区算一件活儿，同一文件夹里的会话共用一件工具，相邻文件夹不重样：
木 / 石 / 铜 / 铁 / 金 / 钻石 / 下界合金 × 剑 / 斧 / 镐 / 锹 / 锄 / 矛，42 种排着发。
本地构建用的是游戏自己的物品贴图；发布出去那份是手绘的——六种剪影 × 七套材质配色，
42 格找不到两张一样的图。
会话跑起来的时候，那件工具会在物品格里左一下右一下地抡，停一下再抡——
用的是 `steps()` 离散动画，所以它不会变成平滑旋转，`prefers-reduced-motion` 下不抡。

### 推理强度是矿物

档位按**含义**对到矿物，不按位置：`off` 是煤炭、`minimal` 是铁锭、`low` 是金锭、
`medium` 是红石、`high` 是青金石、`xhigh` 是钻石、`max` 永远是下界合金锭。
四档模型拿到的是煤炭 / 金锭 / 青金石 / 下界合金锭，认不出的 id 才退化成均匀分配。
档位名和当前值都从 `modelDirectories` 读，模型没有推理档位时整行不出现。
内置那行「推理等级」被 CSS 隐掉了，免得同一件事出现两次。

### 游戏模式 = 权限

底部那个徽章读当前会话的权限预设：

| 权限 | 徽章 |
| --- | --- |
| 仅可查看 `read-only` | `SPECTATOR` 旁观（灰） |
| 工作区内修改 `workspace-write` | `SURVIVAL` 生存（草绿） |
| 完全权限 `full-access` | `CREATIVE` 创造（青） |

读不到就不显示。宁缺勿假。

### 底部那些数字

`世界 9 · 会话 199 · 运行中 0` 来自真实的 `useWorkspaces` / `useSessionStatus` 快照，
不是写死的装饰。之前官方的圆圈上下文表被藏了，改成 XP 轨上的 `EXP 32%`——
同一个数字不必在角落再出现一次。

## 换成原版贴图（一条命令）

仓库里带的是手绘图标，一个 Mojang 像素都不含——所以这个仓库、npm 包、GitHub Release
都能光明正大地公开。你电脑上装了正版 Minecraft，就没必要看我画的：

```bash
node scripts/extract-items.mjs      # 自己去找游戏，把 49 张物品贴图抽出来并重新构建
dsh plugin --profile web add link:$(pwd)   # 让 DSH 直接用本地这份构建
```

脚本会自己找 `~/Library/Application Support/minecraft`、`%APPDATA%\.minecraft`、`~/.minecraft`；
指哪读哪也行：

```bash
node scripts/extract-items.mjs ~/Library/Application\ Support/minecraft
node scripts/extract-items.mjs path/to/client.jar
node scripts/extract-items.mjs --from 某个装满 png 的目录
```

新版启动器把贴图放在 `assets/objects/` 里、用 `assets/indexes/*.json` 索引，老版本还塞在
jar 里——两条路都认，读到的文件会先按索引里的 sha1 校验一遍，下坏的跳过不写。
抽完直接重新构建，重启 DSH 就换成游戏原版的矿石和工具了。

抽不到的不会报错也不会留空：你的版本没有的东西（比如铜制工具、各种长矛，原版本来就没有）
继续用手绘的那张，所以任何版本都不会开天窗。`assets/items/` 在 `.gitignore` 里，
只在你本地存在。

> 想留在 npm 那条路上也行：`cd node_modules/dsh-plugin-mc-harness-ui && node scripts/extract-items.mjs`。
> 但 pnpm 的目录在升级插件时会被清掉，重跑一次就好。

没有正版也无所谓，这就是那 42 张手绘图，六种剪影 × 七套材质配色：

![手绘工具](docs/drawn-tools.png)

箱子是个例外：Minecraft 的箱子是 3D 实体模型，`textures/entity/chest/normal.png`
是拆开的六个面，没有 16×16 图标。所以箱子永远是手绘的，只借了原版木色（`#a07020` / `#c08a2e`）。

## 常见问题

**会不会把我的界面搞坏？**
不会。它只做三件事：覆盖主题 token、注册六个插槽、注册字典。禁用或卸载就回到原样。

**为什么按钮上的字有点糊？**
像素字体原生就是 12px，正文 14px 时是放大显示。介意的话把 `client.js` 里的字体栈换回系统栈。

**升级 DSH 之后某些边框没了？**
内置组件用 CSS Modules，类名带构建哈希。token、字体、插槽这三层不会失效；
靠类名的那层（气泡、面板边框）会静默降级——边没了，但不炸。跟到新哈希就好了。

## 自己改

```bash
node build.mjs          # 把 assets/skin.css 和字体 base64 写进 client.js 的 BUILD 块
node build.mjs --public # 同上，但强制手绘图标（发布出去的形态）
node test/smoke.mjs     # 离线自检：用真 React 渲出六个装饰再断言
scripts/release.sh "这次改了什么"   # bump + 打 tag + 推 GitHub + 发 npm，一条命令
```

`client.js` 是手写的插件源码；`build.mjs` 只负责 `/* BUILD:BEGIN … */ … /* BUILD:END */`
之间那段（字体 + 样式文本）。Host 的资源路由只发图片，所以 CSS 和 woff2 只能内联，
这也是这个文件一兆半的原因。

更深一层的设计说明、每个 token 的来历、踩过的坑，在 [docs/DETAIL.md](docs/DETAIL.md)。

## 说明

MIT，见 [LICENSE](LICENSE)。Ark Pixel 与 Press Start 2P 是 SIL OFL；
图形手绘；Minecraft 是 Mojang Synergies AB 的商标，本项目与 Mojang / Microsoft 没有关系。
第三方素材的全部细节见 [THIRD-PARTY.md](THIRD-PARTY.md)。
