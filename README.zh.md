# dsh-plugin-mc-harness-ui

> 把 DeepSeek Harness 的 Web 界面换成方块世界的样子——草方块、箱子、镐子、矿物档位。
> 它不是一张效果图，是一支能装的客户端插件：色板、字体、每个装饰都走 DSH 自己的扩展点，
> **装上是皮肤，卸掉是原样。**

[English](README.md) · **简体中文**

![version](https://img.shields.io/github/v/tag/CollinsLiu615/mc-harness-ui?label=version&color=7bd15c)
![license](https://img.shields.io/badge/license-CC%20BY--NC%204.0-7bd15c)
![npm](https://img.shields.io/npm/v/dsh-plugin-mc-harness-ui?color=7bd15c)
![dsh client plugin](https://img.shields.io/badge/dsh_client_plugin-web-3fd9c8)
![platform](https://img.shields.io/badge/platform-DeepSeek%20Harness%20Web-f6c445)

![新会话页](docs/app-hero.png)

## 先看图

| 对话 | 模型菜单 |
| --- | --- |
| ![对话](docs/app-chat.png) | ![推理强度](docs/app-model-menu.png) |

## 宣传片（87 秒 / 30fps）

[接触表](promo/storyboard-sheet.png) · [怎么做的](promo/README.md)

2.5 秒工作室片头、双拍片名、12 个正片镜头和终章，共 15 镜。片子里出现的每一屏界面，
要么是跑着的插件的截图，要么是它被使用时的真录屏 —— 真的敲了一句话、真的看着它想、真的读回回答。
mp4 本身在本地渲染、不进仓库（约 42 MB）；BGM 是《Pixel Launch》Warm 交响乐-电子（87 秒整片铺满），
`promo/README.md` 里有声音笔记、重建命令和完整分镜。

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

要求：DSH `0.3.0-rc.2` 及以上、Node `>= 20`（写在 `engines` 里，不满足的宿主机装不进来；
在 `0.3.0-rc.2` 上验证）。

## 界面里多出来什么

深色像洞穴，浅色像平原。129 个主题 token 全部重写，圆角一律归零，
阴影换成硬偏移，边框用四角 + 四边拼成带缺口的九宫格——不是 `border`。

在这层底子上，这些位置各放了一样东西：

| 位置 | 是什么 |
| --- | --- |
| 侧栏左上、新会话页正中 | 草方块，逐像素 `<rect>` 画的 |
| 底部状态条 | 全宽 HUD：草方块 + DEEPSEEK HARNESS + 游戏模式徽章 + 世界/会话/运行中 + 十颗心 |
| 侧栏工作区 | 箱子（原版箱子贴图的木色） |
| 侧栏会话行 | 一件工具，按文件夹分组；**正在跑的任务会把工具左右抡起来** |
| 输入框下方 | hotbar：十颗心 + XP 轨 + `EXP 32%`，这条轨道就是上下文占用 |
| 模型菜单 | 推理强度换成一排矿物 |
| 输入框上方 | 本次对话花了多少钱，前面是游戏里的金锭 |
| 右侧上方，一轮结束后 | 一条「成就达成」样式的花费提示 |
| 界面里的图标 | 线条图标换成物品：新会话是书与笔、搜索是望远镜、思考是紫水晶碎片、执行命令是镐 |

### 任务穿工具

每个工作区算一件活儿，同一文件夹里的会话共用一件工具，相邻文件夹不重样：
木 / 石 / 铜 / 铁 / 金 / 钻石 / 下界合金 × 剑 / 斧 / 镐 / 锹 / 锄 / 矛，42 种排着发。
贴的就是游戏里原版的 16×16 物品贴图，`image-rendering: pixelated` 放大，
不糊不描边。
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

### 本次对话花了多少

输入框上方那行，读的是整个会话的持久日志，用 DeepSeek 官方价目算出来——
`本次对话 ≈ ¥32.03 · 输入 608M · 输出 975k`。鼠标停在上面能看到完整拆解：
未缓存输入 / 缓存读取 / 缓存写入 / 输出、缓存命中率、实际走的提供方与模型，以及高峰 / 空闲两段的价格。
一轮对话结束，右上角会弹一条提示，报总额和这一轮新增的金额，七秒后自己走。

价格是 DeepSeek 的：每百万 token 多少人民币，**高峰时段按北京时间（UTC+8）周一到周五
09:00–12:00 与 14:00–18:00**，其余时间半价。缓存写入不计费。
每一笔用量按它结算那一刻的费率记账，所以跨过时段边界的会话是分段算的，
而不是整段按一个价重算。

两件值得知道的事：

- 价目表里没有的路由（`subq/…`、本地模型）会按 flash 那一档估，对它们来说这个数只是粗略的。
  想改就在 profile 的 `cordis.patch.yml` 里覆盖：

  ```yaml
  - id: mc-harness-ui
    config:
      currency: CNY
      offPeakFactor: 0.5
      default: { input: 2, output: 8, cacheRead: 0.04, cacheWrite: 0 }
      models:
        'subq/subq-savant-1.4': { input: 0.6, output: 2.4, cacheRead: 0.06, cacheWrite: 0 }
  ```

- 算的是这个会话自己的日志（含 fork 继承的历史），不含子代理会话。
  用量是提供方报的原始数字，只有价目表和高峰 / 空闲的判定是估算。

这块本来是作者单独的 `@local/dsh-session-cost` 插件，现在并进皮肤里了，
所以那个可以关掉（两边注册的是同一个 projection key，留着也不会冲突，只是会看到两行）：

```bash
# 从 ~/.dsh/profiles/web/package.json 的 bundles 里删掉 "@local/dsh-session-cost"
# 然后重启 dsh --profile web
```

## 图标是从哪来的

`assets/items/` 里是 **117 张原版 16×16 物品贴图**——7 种矿物 + 42 件工具 + 一只钟 + 67 张图标物品
（新会话、搜索、思考、执行命令、文件夹、面板……），直接就是游戏里的样子，不是照着画的。它们**不是**这个项目的
版权，也不在 [LICENSE](LICENSE) 的范围内，详见 [THIRD-PARTY.md](THIRD-PARTY.md)。

界面自己的图标挂在 `data-icon` 名上（`dsw-icon-new-chat-…`、`dsw-icon-search-…`），不靠构建哈希：
每一族换成对应物品，底下的线条图隐掉，一件物品可以顶几族。`node build.mjs --public` 会把这一层
连同贴图一起去掉，没有贴图的构建仍然显示 DSH 的线条图标，不会画出一堆空方块。

游戏更新了、想出新的贴图，或者你想换成自己材质的资源包版：

```bash
node scripts/extract-items.mjs      # 自己去找游戏，抽完自动重新构建
node scripts/extract-items.mjs ~/Library/Application\ Support/minecraft
node scripts/extract-items.mjs path/to/client.jar
node scripts/extract-items.mjs --from 某个装满 png 的目录
```

脚本会自己找 `~/Library/Application Support/minecraft`、`%APPDATA\.minecraft`、`~/.minecraft`。
新版启动器把贴图放在 `assets/objects/` 里、用 `assets/indexes/*.json` 索引，老版本还塞在
jar 里——两条路都认，读到的文件会先按索引里的 sha1 校验一遍，下坏的跳过不写。

抽不到的不会留空：原版没有的东西（比如铜制工具、各种长矛）自动退回手绘的那张——
六种剪影 × 七套材质配色，42 格找不到两张一样的图：

![手绘兜底](docs/drawn-tools.png)

箱子是个例外：Minecraft 的箱子是 3D 实体模型，`textures/entity/chest/normal.png`
是拆开的六个面，没有 16×16 图标。所以箱子是手绘的，只借了原版木色（`#a07020` / `#c08a2e`）。

## 常见问题

**会不会把我的界面搞坏？**
不会。它只做三件事：覆盖主题 token、注册七个插槽、注册字典。禁用或卸载就回到原样。

**为什么按钮上的字有点糊？**
像素字体原生就是 12px，正文 14px 时是放大显示。介意的话把 `client.js` 里的字体栈换回系统栈。

**升级 DSH 之后某些边框没了？**
内置组件用 CSS Modules，类名带构建哈希。token、字体、插槽这三层不会失效；
靠类名的那层（气泡、面板边框）会静默降级——边没了，但不炸。跑一条命令就知道哪些选择器过期了：

```bash
npm run check
```

它会列出每个对不上的选择器，并给出当前该用的类名。右侧边栏那几条规则故意不用类名，而是挂在
`data-sidebar-right-panel` / `data-sidebar-right-open` 上：那条规则失效不会只是「丢一条边」，
而是把一整块不透明面板重新盖到对话上。

从 0.3.0 起，应用还会在每个插件的 CSS modules 加载之后才注入，同优先级的规则谁后到谁赢。
现在皮肤会盯着 `<head>`，一有新样式表就把自己的两张表重新挪到末尾，规则始终压在最后。
这只是层叠顺序的修补，不是哈希的修补——类名换了还是靠 `npm run check` 找出来。

## 自己改

```bash
node build.mjs          # 把 assets/skin.css 和字体 base64 写进 client.js 的 BUILD 块
node build.mjs --public # 同上，但强制用手绘图标（想发一份不含贴图的构建时）
node test/smoke.mjs     # 离线自检：用真 React 渲出每个装饰再断言
scripts/release.sh "这次改了什么"   # bump + 打 tag + 推 GitHub + 发 npm，一条命令
```

`client.js` 是手写的插件源码；`build.mjs` 只负责 `/* BUILD:BEGIN … */ … /* BUILD:END */`
之间那段（字体 + 样式文本）。Host 的资源路由只发图片，所以 CSS 和 woff2 只能内联，
这也是这个文件一兆半的原因。

更深一层的设计说明、每个 token 的来历、踩过的坑，在 [docs/DETAIL.md](docs/DETAIL.md)。

## 说明

代码与手绘图形是 **CC BY-NC 4.0**（署名—非商业性使用），见 [LICENSE](LICENSE)；
`assets/items/` 里的原版物品贴图归 Mojang 所有，不在这个协议范围内。
Ark Pixel 与 Press Start 2P 是 SIL OFL。Minecraft 是 Mojang Synergies AB 的商标，
本项目与 Mojang / Microsoft 没有关系。
第三方素材的全部细节见 [THIRD-PARTY.md](THIRD-PARTY.md)。
