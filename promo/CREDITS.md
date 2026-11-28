# 宣传片素材与署名

画面里出现的每一件东西都能指回来源：贴图是游戏原版，界面是真截图和真录屏，其余版面是场景代码现画的。
唯一的第三方音频是背景音乐。

| 用途 | 素材 | 来源 | 许可 |
| --- | --- | --- | --- |
| 片头图标 / 字标 | `第八像素` `EIGHTH PIXELS` 图标与中英文名 | 工作室（第八像素）提供 | 归工作室所有 |
| BGM | Chiptune One | [freesound.org/s/427513](https://freesound.org/s/427513/) by CarlosCarty | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| 冲击 / 转场音效 | 内置 whoosh.wav / impacts.wav | DrawAI 运行时自带 | — |
| 物品贴图 | 49 张 16×16 原版贴图 | Minecraft（Mojang） | [CC BY-NC 4.0](https://www.minecraft.net/en-us/usage-guidelines) |
| 字体 | Press Start 2P（OFL）、Ark Pixel 12（OFL）、Noto Sans SC（OFL） | Google Fonts / TakWolf / Google | OFL 1.1 |

## 发布时请带上这一段

> BGM: “Chiptune One” by CarlosCarty, CC BY 4.0 — https://freesound.org/s/427513/
>
> 物品贴图版权归 Mojang 所有，本项目为同人作品，与 Mojang / Microsoft 无关；
> 贴图随插件以 CC BY-NC 4.0 分发，仅用于非商业用途。

CC BY 允许商用与修改，但要求署名。发在 B 站时把 BGM 这一行放进简介即可。
不想署名就把 BGM 换成 CC0 的曲子（`timeline.json` 里 `cue-bgm` 换个文件，画面不用重做）。

## 界面素材怎么来的

| 文件 | 内容 | 怎么来的 |
| --- | --- | --- |
| `shots/hero.png` | 深色新会话页 | Playwright 截图，DPR 2，2880×1800 |
| `shots/hero-light.png` | 同一屏浅色 | 删 `data-ds-dark-theme` 属性 + 清掉 body 上的 `--dsw-*` 内联变量（只删属性会半深半浅） |
| `shots/session.png` | 真实对话 + 工具体卡 | 打开既有会话截图 |
| `shots/sidebar.png` | 工作区行 + 会话行 | 侧栏元素单独截 |
| `shots/hud.png` | 底部状态条 | 元素截图，2880×58 |
| `shots/composer.png` | 成本行 + 输入区 + hotbar + EXP | 元素截图 |
| `shots/menu.png` | 模型 / 团队协作 / 推理强度菜单 | 点开模型选择器后截 |
| `assets/studio-*.png` | 工作室图标与中英文名 | 工作室提供，2.5 秒片头用 | 归工作室 |
| `assets/live.webm` | 实机三段 | CDP `Page.startScreencast` 逐帧抓，21fps，按真实时间戳重排到 30fps |
| `assets/items/*.png` | 42 件工具 + 7 块矿物 | 本仓库 `assets/items/`（插件运行时用的同一批） |

其余版面（极光场、方块场、矿物轨道、玻璃终端、收尾环阵）都是场景里用 React/CSS/WebGL2 现画的，
没有用任何图库素材。
