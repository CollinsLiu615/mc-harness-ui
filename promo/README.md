# MC Harness UI 宣传片（v2 · 76 秒）

`mc-harness-ui-promo.mp4` · 1920×1080 · **60fps** · 75.6s · H.264 + AAC

这一版是重做的：背景换成 WebGL2 写的极光场，界面全部换成**真截图 + 真录屏**，
镜头做成「推近—停一下—拉回」的走位。开头 2.5 秒是工作室片头（第八像素），
之后 13 个镜头，零硬切。

画布是这份目录里的 `promo.drawai`：一个主视频节点 + 一个片头节点 + 13 张镜头卡 + 【分镜表】+【风格】。
片子在画布上点播放就能看（已回填到节点），改完再渲一次会覆盖同一个 clip。

## 14 段

| 帧区间 | 时间 | 这一段在干什么 |
| --- | --- | --- |
| 0–149 | 0–2.5s | **片头**：八个彩色像素块从画外落到脚下一排，图标落定，`第八像素` 从右揭开，`EIGHTH PIXELS` 浮上来 |
| 150–449 | 2.5–7.5s | 极光里浮出 16 块半透草方块，中央那块落定，`MINECRAFT × DEEPSEEK HARNESS` 字标进来 |
| 450–809 | 7.5–13.5s | 真实新会话页整屏滑到正面（玻璃卡），四角标出 126 / 0 / 2PX / 49 四个硬数字 |
| 810–1139 | 13.5–19.0s | **宏观推轨**：同一张截图推近工作区行 → 输入框与 hotbar → 右下状态条，每处停一下再退回全景 |
| 1140–1439 | 19.0–24.0s | 真实 token 名逐行上滚，左边四条硬规矩：126 个 token / 0 圆角 / 2px 硬边 / 9 宫格 |
| 1440–1799 | 24.0–30.0s | 真实侧栏在左，右边 42 件原版贴图逐颗落位（7 材质 × 6 工具），其中一把在抡 |
| 1800–2189 | 30.0–36.5s | 三枚徽章 SPECTATOR / SURVIVAL / CREATIVE —— 权限就是游戏模式；底部真 HUD 条 |
| 2190–2489 | 36.5–41.5s | 七块矿物沿轨道砸下：煤炭 = off，下界合金 = max；右侧真实模型菜单同框 |
| 2490–2849 | 41.5–47.5s | **实机 01**：新建会话 → 打字 → 发送 → 界面自己变；中途推近输入框 |
| 2850–3179 | 47.5–53.0s | **实机 02**：上下文注入行、深度思考中、工具卡逐条出现；推近工具卡区 |
| 3180–3479 | 53.0–58.0s | **实机 03**：回答逐字落定，右下角「运行中 1」真实在变；推近状态条 |
| 3480–3809 | 58.0–63.5s | 深色洞穴 / 浅色平原两块玻璃板并排，中间一根草绿箭头 |
| 3810–4109 | 63.5–68.5s | 42 件贴图在背后漂，中间玻璃终端逐字打出 `npm i dsh-plugin-mc-harness-ui` |
| 4110–4529 | 68.5–75.5s | 四十多件东西飞入围成合影，字标落下，命令 + 五个徽章 + 仓库地址 |

## 片头是单独渲的，再拼上去

片头（2.5s）在**独立的视频工程**里渲，因为它是工作室的资产、跟产品的 13 镜没有关系，
以后换片头不用动正片：

```
promo.drawai → 节点「片头 · 第八像素」→ .drawai-motion/v2/80af36…/（150 帧）
渲染 → .out/film.mp4（带自己的一记落点 + 进片子的 whoosh）
```

拼：

```bash
ffmpeg -i 片头.mp4 -i 正片.mp4 \
  -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart mc-harness-ui-promo.mp4
```

两段都是 1920×1080 / 60fps / h264 / aac，直接 concat 不用转规格，只重编一次。
**BGM 刻意从 2.5 秒（正片第一帧）才开始**，片头只有那记落点和一道 whoosh ——
音乐跟着字标一起进来，比从头铺到尾更像片子。


## 哪些是「真的」

这条片子的说服力全押在这一点上，所以把来源写清楚：

- **界面截图**：`shots/*.png` 是用 Playwright 在真跑着的 DSH 实例上截的（DPR 2，深色是默认）。
  不是画出来的，也不是旧版本。
- **实机三段**：`assets/live.webm` 是用 CDP `Page.startScreencast` 逐帧抓的真录屏 ——
  在 3099 那个实例里真的新建会话、真的打了一句话、真的发出去，AI 真的想了想、读了两个文件、
  吐了回答。21fps 抓、按真实时间戳重排到 30fps，所以打字速度和真机一致。
  （用 `<Video>` 而不是 `<OffthreadVideo>`：后者要 Remotion 的 Rust 合成器解帧，
  那玩意在这台 macOS 12 上 dyld 就崩，见下。）
- **42 件工具**：`assets/items/` 里 49 张原版 16×16 贴图，一根像素没改。
- **数字**：世界 9 / 会话 217–220 / 运行中 0–1 / EXP 20% / 十颗心，都来自截图和录屏当下那一帧。
- **片头**：`assets/studio-icon.png` / `studio-name-zh.png` / `studio-name-en.png` 是工作室给的原图，
  一个字没重排（名字按源图 1/2 落在 1920×1080 上，像素对齐不糊；黑字图用 `invert(1)` 变白）。

## 重渲

```bash
motion_preview   # 挑几帧看（frames 是绝对帧号，60fps 下 1 秒 = 60 帧）
motion_render    # 整片；渲完 motion_render apply 回填到画布节点
motion_qa        # 帧检：黑场、静止、响度
```

两个工程：正片 `.drawai-motion/v2/cfb503e8…/`（13 镜 / 4380 帧）、片头 `.drawai-motion/v2/80af36eb…/`
（150 帧）。渲完正片再按上面那条 ffmpeg 拼一次，就得到交付的 75.6 秒版本。
正片工程里的 `.out/film.mp4` 是 13 镜原片，`film-with-stinger.mp4` 是拼好的完整版。

正片的共用件（片头工程里也放了同样三份）：

- `components/aurora.tsx` — WebGL2 片元着色器：7 团加性光斑 24–40s 漂移 + 场扭曲 + 暗角 + 1/255 抖动。
  用 `delayRender` 保证着色器编译完才截帧，`preserveDrawingBuffer` 保证截图拿得到像素。
- `components/kit.tsx` — `Stage`（极光 + 光 + HUD 网格 + 暗角 + 颗粒）、`Glass`、`Screen`、
  `rise()`、`camAt()`（关键帧 + sine 缓动）、`Caption`。
- `components/demo.tsx` — 实机镜的外壳：玻璃卡 + 推近/拉回 + 真值标签。
- `components/fonts.tsx` — Press Start 2P / Ark Pixel 12 / Noto Sans SC 三张脸，
  用 `FontFace.load()` 显式加载后 `document.fonts.add`，**并且改了家族名**（`MC Press` 等）。
  原因：运行时会把还没加载的 `@font-face` 同名注册进去，复用原名会解析到空脸 → 悄悄退回衬线体。

## 这台机器上渲视频要打的两个补丁

**1. Remotion 的 Rust 合成器在 macOS 12 上崩**

```
dyld: Symbol not found: (_AVCaptureDeviceTypeContinuityCamera)
  Referenced from: .../compositor-darwin-x64/libavdevice.dylib
```

只要时间轴上有音频、或者用 `<OffthreadVideo>`，Remotion 就要调它的 ffmpeg/ffprobe。
`~/.dsh/drawai-video-runtime/*/node_modules/@remotion/compositor-darwin-x64/` 里已经换过了
（原文件留 `.dyld-orig` 备份）：`ffmpeg` 是一层 bash 包装转调静态 `ffmpeg.static`，
顺手把 `-c:a libfdk_aac` 改写成原生 `aac`；`ffprobe` 换成静态版。
重装/升级运行时会被覆盖，按上面两条重打。

**2. Playwright 的录屏要它自己的 ffmpeg**

`RecordVideo` 找 `~/Library/Caches/ms-playwright/ffmpeg-1013/ffmpeg-mac`，
而这台机器上只有 mac12 特供的 `ffmpeg_mac12_special-1010`。拷一份过去就行。
（最后没用 `RecordVideo`：截图循环只有 4fps，改用 CDP screencast 拿到 21fps。）

## 素材与署名

见 [CREDITS.md](CREDITS.md)。BGM 是 CC BY 4.0，发布时请带上署名那一行。
