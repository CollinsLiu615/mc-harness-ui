# MC Harness UI 宣传片（v3 · 87 秒）

`mc-harness-ui-promo.mp4` · 1920×1080 · **30fps** · 87.0s（2610 帧）· H.264 + AAC

这一版只拍 0.4.1 的「材质」：129 个主题 token、82 张 16×16 原版贴图、
41 族界面图标映射到 34 件不同物品、七档推理强度到七种矿物、三档权限到三种游戏模式。
界面全部来自真截图和真录屏。黑曜石底、骨白字，草绿只做标点；中文标题用 Noto Serif SC，
说明用 Noto Sans SC，编号用 Press Start 2P。

没有旁白，也没有现成 BGM：音轨里只有 24 条很轻的 whoosh / impact，
音乐槽从 2.5 秒留给发布方（见下文）。

## 15 个镜头

切点都在 **0.5 秒网格**上；每场头尾各做 7 帧（0.23 秒）黑场淡入淡出，
镜头之间不做叠化。

| 帧区间（30fps） | 时间 | 章 / 号 | 这一镜在干什么 |
| --- | --- | --- | --- |
| 0–75 | 0–2.5s | 片头 | 黑底，第八像素的彩色图标与中英文名安静亮相；`A FILM BY 出品` |
| 75–345 | 2.5–11.5s | 片名 · 两拍 | 第一拍「把工作台，搬进方块世界。」；第二拍 `VERSION 0.4.1` / `MC HARNESS UI` /「不是效果图，是一支真的能装上的插件。」背后是 82 件贴图压成的淡纸纹 |
| 345–555 | 11.5–18.5s | I — THE SKIN · 01 THE SURFACE | 真实新会话页整屏；四角是 129 / 82 / 0 / 2PX；「装上去，就是这样。」 |
| 555–735 | 18.5–24.5s | I — THE SKIN · 02 DETAILS | 同一张会话页裁出侧栏、输入框/成本行、右下状态条三个局部；「细节，藏在每个像素里。」 |
| 735–900 | 24.5–30s | II — MATERIAL · 03 THEME | `129` 个 token；右边真实 token 名竖排滚动；「全部重写。」「不是换一层皮。是把整套界面，重新定义一遍。」 |
| 900–1050 | 30–35s | II — MATERIAL · 04 TEXTURES | `82` 张原版贴图；84 格物品栏按光点亮；「把整个物品栏，装进一个插件。」 |
| 1050–1200 | 35–40s | II — MATERIAL · 05 ICONOGRAPHY | `41` 族图标 → `34` 件不同物品，7 次复用，41 格对照表；「界面里的每个符号，都有出处。」 |
| 1200–1395 | 40–46.5s | III — THE WORLD · 06 MODES | SPECTATOR / SURVIVAL / CREATIVE 三张权限卡；下方世界 15 · 会话 353 · 运行中 0；「游戏模式，就是权限。」 |
| 1395–1560 | 46.5–52s | III — THE WORLD · 07 ORES | 七档 effort → 七种矿物：煤炭·铁锭·金锭·红石·青金石·钻石·下界合金锭；「你花了多少力气，就挖出什么矿。」 |
| 1560–1725 | 52–57.5s | IV — LIVE · 08 | 真录屏 I：输入、发送、第一轮上下文注入；「把话说完，按下回车。」 |
| 1725–1875 | 57.5–62.5s | IV — LIVE · 09 | 真录屏 II：上下文注入 ×3、思考一轮、查找文件 ×2；「想一下，然后去翻文件。」 |
| 1875–2055 | 62.5–68.5s | IV — LIVE · 10 | 真录屏 III：回答落定，本轮 `+¥0.0191`、输入 39.8k、输出 403；「然后，把账摊开。」 |
| 2055–2220 | 68.5–74s | V — TWO PALETTES · 11 | 深色 / 浅色的新会话页并排；「深色是洞穴，浅色是平原。」 |
| 2220–2370 | 74–79s | VI — INSTALL · 12 | 终端打出 `dsh plugin --profile web add dsh-plugin-mc-harness-ui`；「一条命令，换一个世界。」 |
| 2370–2610 | 79–87s | FINALE | 82 件物品沿椭圆轨道转动；`MC HARNESS UI 0.4.1`、GitHub 地址、`A FILM BY 第八像素` |

章节与切点：OPENING 0–2.5（片头）+ 2.5–11.5（片名）；I 11.5–24.5；II 24.5–40；
III 40–52；IV 52–68.5；V 68.5–74；VI 74–79；FINALE 79–87。

## 声音与 BGM 槽

**交付的 mp4 里没有 BGM。** 音轨里只有 24 条 SFX，全部 `role: "sfx"`，全部很轻：

- `impact` ×10：0.4、2.5、6.97、11.5、24.5、40、52、68.5、74、79.0 秒
  （0.4 / 2.5 / 79.0 是 −18 / −9 / −9 dB，其余 −15 dB；时长 0.4s）
- `whoosh` ×14：2.1、11.1、18.1、24.1、29.6、34.6、39.6、45.1、51.6、57.1、62.1、68.1、73.6、78.6 秒
  （−18 dB，时长 0.6s）

**BGM 槽：2.5 秒 → 87.0 秒，共 84.5 秒。** 片头 0–2.5 秒刻意没有音乐，
只有片头 impact（0.4 秒）和进片子的 whoosh（2.1 秒）—— 音乐要跟着片名一起进来。

给配乐者的要求：8-bit / chiptune / 像素质感的**器乐**，明亮、有推进感、无人声。
画面本身很克制，音乐不要每拍都砸；让 2.5 秒的片名、11.5 / 24.5 / 40 / 52 / 68.5 / 74
的章节转入有明确的段落感。79.0 秒是终章字标，可以给最大的一击；80.5 秒之后留余韵，
到 87.0 秒收尾淡出。切点全在 0.5 秒网格上，**120 BPM 可以直接全对齐**；
只有片名第二拍的重音在 6.97 秒（画面自己的落点，比 7.0 秒早 1 帧）。
片名两拍之间（约 6.3–8.3 秒）留了一个长呼吸，音乐不要停，可以用 riser 或持续音接住第二拍。

加音乐（在工程里加一条 role 为 bgm 的 cue，然后重渲）：

```js
motion_audio {
  action: "add",
  path: "mc-harness-ui/promo/promo.drawai",
  file: "<你的音乐文件>",
  role: "bgm", at: 2.5, duration: 84.5,
  gainDb: -11, fadeIn: 3, fadeOut: 5, loop: false, duck: true
}
motion_render { action: "start", path: "mc-harness-ui/promo/promo.drawai" }
```

`duck` 是为旁白让路用的，这条片子没有旁白，留着不影响。
整片渲染时会把混音归一到 −14 LUFS（这次实测 −14.2 LUFS），只影响整体响度，
不改变各条 SFX 的相对电平。加完音乐后，`motion_qa` 做帧检，`motion_audio_verify` 对音画误差。

## 重建

画布是 `promo.drawai`；真正的镜头、时长和声音在 **剪辑工作台的时间轴**。
这次用的工程在：

```
<default-workspace>/.drawai-motion/v2/canvas-100eb341-e6d4-436f-8463-9833364c8267/
```

时间轴是 15 个 clip、1920×1080 / 30fps / 2610 帧。画布上放的是这版的分镜表与风格说明，
不参与时间线定位。常用命令：

```bash
motion_preview  # 抽帧看（frames 是绝对帧号，30fps 下 1 秒 = 30 帧）
motion_render   # 整片；完成后成片在工程的 .out/jobs/<jobId>/film.mp4
motion_qa       # 帧检：黑场、静止、响度等
```

这支片子是近黑底加低运动的长停留；`motion_qa` 的自动阈值会把近黑底和 7 帧黑场呼吸
标成「黑场 / 幻灯片」。抽帧核对过，不是渲染事故 —— 见 `storyboard-sheet.png`。

整片渲染不会回填画布。把 `.out/jobs/<jobId>/film.mp4` 复制到本目录的
`mc-harness-ui-promo.mp4`（这个 mp4 被 `.gitignore` 排除，不进仓库）。

复用的源在工程目录里：`scene-bumper.tsx`、`scene-pv1.tsx` … `scene-pv14.tsx`、
共享的 `components/pv.tsx`、`assets/`（真实截图、`live.webm`、82 张物品贴图、
工作室图标与字标）。本目录的 `shots/` 是这些素材的出处证明与裁切记录，不是渲染依赖。

## 哪些是真的

这条片子的说服力全押在这一点上，所以把来源写清楚：

- **界面截图**：本目录 `shots/` 里的 `app-hero.png` / `app-hero-light.png` /
  `app-session.png` 是 Playwright 在真跑着的 DSH + mc-harness-ui 0.4.1 实例上截的
  （1440×900，DPR 2，所以是 2880×1800）。不是画出来的，也不是旧版本。
- **实机三段**：`assets/live.webm` 是用 CDP `Page.startScreencast` 逐帧抓的真录屏：
  真的新建会话、真的敲进「读一下 mc-harness-ui/README.zh.md 和 package.json，用一句话介绍这个插件。」、
  真的等它读文件并回答。源录屏 24.33s / 30fps；片子里取 0.5–6.0、6.0–11.0、18.2–24.2 三个连续段落，
  按原速放，只剪了不要的时间，没有改内容。
- **数字**：129 / 82 / 0 / 2PX、41 → 34、七档七矿、三档模式，来自 0.4.1 的代码与当前界面；
  世界 15 / 会话 353 / 运行中 0、本轮 ¥0.0191 / 输入 39.8k / 输出 403、
  那轮回答和十颗心、EXP 轨，来自同一次真实运行。
- **82 件物品**：`assets/items/` 里 82 张原版 16×16 贴图（7 矿物 + 42 工具 + 1 只钟 + 32 张图标物品），
  一根像素没改；41 族界面图标映射到其中 34 件不同物品。
- **片头**：`assets/studio-icon.png` / `studio-name-zh.png` / `studio-name-en.png`
  是工作室给的原图，黑字图用 `brightness(0) invert(1)` 转白；像素对齐，不糊。
- **其余版面**：材质场、物品栏、41 格对照表、模式卡、矿物轨、终端、终章椭圆轨道，
  都是场景里用 React / CSS 现画的。

## 渲染环境注记

- 这台 macOS 12 上，Remotion 的 Rust 合成器会在碰音频或 `<OffthreadVideo>` 时崩在
  `compositor-darwin-x64/libavdevice.dylib` 的 `_AVCaptureDeviceTypeContinuityCamera`。
  已替换 `~/.dsh/drawai-video-runtime/*/node_modules/@remotion/compositor-darwin-x64/`
  下的 `ffmpeg`（bash 包装，转调静态 `ffmpeg.static`，顺手把 `-c:a libfdk_aac` 改成原生 `aac`）
  和 `ffprobe`（静态版）。重装运行时会被覆盖，需要重打。
- 录屏走 CDP screencast，不走 Playwright `RecordVideo`，所以不需要它自带的那份 ffmpeg。
- 渲染前会扫字体是否被注册。新片的三个字体在 `components/pv.tsx` 里用 FontFace 显式加载，
  同时写了一段字面量 `@font-face` 供预检识别；家族名故意用 `PV Serif` / `PV Sans` / `PV Press`，
  避免和运行时注入的同名但未加载的 `@font-face` 撞车（撞上会悄悄退回系统衬线体）。
  改字体名时，`FACES`、字面量 `@font-face` 和场景里的 `fontFamily` 三处要一致，否则会被预检拦下。

## 文件

- `mc-harness-ui-promo.mp4` — 87.0 秒成片（约 40 MB；本地文件，不进仓库）
- `storyboard-sheet.png` — 16 帧接触表（4×4）
- `shots/` — 0.4.1 的截图、裁切与真录屏接触表，`manifest.json` 记着每一张的来源
- `tools/capture-0.4.1.mjs` / `tools/record-live-0.4.1.mjs` — 截图与录屏脚本
- `promo.drawai` — 画布分镜表；工程与时间轴在上面的 `.drawai-motion` 路径
- `README.md` / `CREDITS.md` — 本文件和素材署名

见 [CREDITS.md](CREDITS.md)。**本片没有第三方音乐，不需要 BGM 署名**；
如果发布方自己配乐，请按所选音乐的许可署名。
