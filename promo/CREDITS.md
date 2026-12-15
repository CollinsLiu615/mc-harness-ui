# 宣传片素材与署名

画面里出现的每一件东西都能指回来源：贴图是游戏原版，界面是真截图和真录屏，其余版面是场景代码现画的。
**本片没有第三方音乐**；音效只有 DrawAI 运行时内置的 whoosh / impact。

| 用途 | 素材 | 来源 | 许可 |
| --- | --- | --- | --- |
| 片头图标 / 字标 | `第八像素` / `EIGHTH PIXELS` 的图标与中英文名 | 工作室（第八像素）提供 | 归工作室所有 |
| 冲击 / 转场音效 | `whoosh.wav` ×14 / `impact.wav` ×10 | DrawAI 运行时内置 | 随 DrawAI 运行时提供 |
| 物品贴图 | 82 张 16×16 原版贴图（7 矿物 + 42 工具 + 1 只钟 + 32 张图标物品） | Minecraft（Mojang） | 版权归 Mojang；不在本项目 CC BY-NC 4.0 范围内，仅作非商业同人使用 |
| 字体 | Noto Serif SC（© 2017–2023 Adobe）、Noto Sans SC（© 2014–2021 Adobe）、Press Start 2P（© 2012 The Press Start 2P Project Authors） | Google Fonts / Adobe / Cody（zone38） | SIL OFL 1.1 |
| 片子的代码与手绘版面 | 场景、动效、排版 | 本项目 | CC BY-NC 4.0（见根目录 `LICENSE`） |

## 发布时请带上这一段

> 物品贴图版权归 Mojang 所有；Minecraft 是 Mojang Synergies AB 的商标。
> 本项目为同人作品，与 Mojang / Microsoft 无关；贴图仅用于非商业用途。
>
> 本片未使用第三方音乐。如发布方自行配乐，请按所选音乐的许可署名。

这张片本身没有 BGM 署名要带；发到 B 站时，把上面的贴图 / 非官方声明放进简介即可。

## 界面素材怎么来的

| 文件 | 内容 | 怎么来的 |
| --- | --- | --- |
| `shots/app-hero.png` | 深色新会话页 | Playwright 截图，1440×900 视口 / DPR 2（2880×1800） |
| `shots/app-hero-light.png` | 同一屏浅色版 | 去掉 body 上的深色属性与 `--dsw-*` 内联变量后重截 |
| `shots/app-session.png` | 真实会话：提示词、回答、本次对话成本、底部 HUD | 真跑着的 0.4.1 实例；录屏同一轮会话的收尾截图 |
| `shots/session-sidebar.png` | `app-session.png` 裁出的侧栏 | 源像素裁切 `(0, 0, 560, 1800)` |
| `shots/session-cost.png` | 输入框整带与成本行 | 源像素裁切 `(660, 1380, 1600, 360)` |
| `shots/session-hud.png` | 右下状态条：心、EXP 轨、世界 / 会话 / 运行中 | 源像素裁切 `(1720, 1640, 1160, 160)` |
| `shots/live-sheet.png` | 真录屏的 8 帧接触表 | 从工程 `assets/live.webm` 抽帧 |
| `assets/app-*.png`、`assets/live.webm`（工程内） | 片中实际用的截图与录屏 | 见 `tools/capture-0.4.1.mjs`、`tools/record-live-0.4.1.mjs` |
| `assets/studio-*.png`（工程内） | 工作室图标与中英文名 | 工作室提供，用于片头 |
| `assets/items/*.png`（工程内） | 82 张原版物品贴图 | 仓库 `assets/items/` 的同一批文件 |

录屏用 CDP `Page.startScreencast` 逐帧抓，按真实时间戳重排到 30fps；原录屏 1440×900 / 24.33s。
片子里取 0.5–6.0、6.0–11.0、18.2–24.2 三个连续段落，未改内容。
字体的许可全文与版权声明在工程的 `assets/fonts/DRAWAI-NOTICES.txt`。

其余版面（近黑材质场、物品栏、41 格图标对照表、模式卡、矿物轨、终端、终章椭圆轨道）都是场景里
用 React / CSS 现画的，没有用图库素材，也没有画出来的「界面」。
