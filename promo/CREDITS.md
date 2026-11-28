# 宣传片素材与署名

这条片子的画面全部由本仓库自己的东西拼出来：没有 Mojang 的贴图、没有别人的界面截图。
唯一的第三方素材是背景音乐。

| 用途 | 素材 | 来源 | 许可 |
| --- | --- | --- | --- |
| BGM | Chiptune One | [freesound.org/s/427513](https://freesound.org/s/427513/) by CarlosCarty | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| 冲击 / 转场音效 | 内置 whoosh.wav / impact.wav | DrawAI 运行时自带 | — |

## 发布时请带上这一行

> BGM: “Chiptune One” by CarlosCarty, CC BY 4.0 — https://freesound.org/s/427513/

CC BY 允许商用与修改，但要求署名。发在 B 站时把上面这行放在简介里即可；
不想署名就把 BGM 换成 CC0 的曲子（工程里 `motion_audio` 换一条就行，画面不用重做）。

## 画面素材从哪来

- `components/tools.tsx` — 42 件工具的像素图，数据从 `client.js` 的 `TOOL_SHAPES` / `MATERIAL_PALETTE` 抽出来，
  和插件里 `toolUri()` 是同一份剪影，所以片子里看到的每一把铲子都和用户屏幕上的一模一样。
- `assets/hero.png`、`assets/chat.png` — 插件真实运行时的截图（draw 版图标）。
- 其余版面（方块墙、矿物轨道、环绕卡阵、终端）都是场景里现画的 React/CSS。
