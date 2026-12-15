![The plugin's own components rendered with the palette it writes](parts.png)

![新会话页，套上材质层之后](app-hero.png)

![模型菜单里的推理强度：原版物品当作等级](app-model-menu.png)

# Minecraft 材质皮肤

把 DeepSeek Harness 换成方块世界的界面语言。不是贴图，是把设计系统的取值换掉。

上面那张不是设计稿：是插件真的会挂上去的那几个组件（品牌方块、每行一颗的世界方块、底部 HUD 条），
用两层色板的真实取值渲染出来的。

- **色板**：深色是洞穴（`#0c1110` 岩底、草绿 `#7bd15c` 作强调），浅色是平原（`#eef1e4` 纸面、`#3f8a2c` 草地）。错误、警告、成功分别取红石、金锭、草方块。
- **几何**：所有圆角 token 归零，阴影改成硬偏移（`0 2px 0`），不再有模糊。方块没有曲线。
- **标记**：侧栏与新建会话页的品牌位换成草方块，逐像素绘制；侧栏每个会话行前也有一颗，按它所属的世界染色。
- **字**：`Ark Pixel 12`（SIL OFL，含中文）接正文与代码，`Press Start 2P` 接品牌行；字体随插件走，由 Host 的 `/plugins/<包名>/assets/` 路由提供，不连外部 CDN。
- **HUD 条**：整帧底部一条 26px 的条，世界 / 会话 / 运行中三个数字都来自真实快照，不是装饰。
- **图标**：能对上号的 `data-icon` 线条图标换成游戏物品——新会话是书与笔、搜索是望远镜、思考是紫水晶碎片、执行命令是镐；菜单改成不透明木板底，0.3.0 的毛玻璃材质不再透出来。

它只通过三个扩展点工作：`ctx.theme.overrideTokens()` 叠一层 token、一段 `@font-face` 声明、七个插槽装饰。
除字体外不改别人的 DOM、不接管组件样式；卸载即恢复原样。

![一段真实对话：石块工具卡、木板气泡、底部状态条](app-chat.png)

![The token values the skin writes](preview.svg)
