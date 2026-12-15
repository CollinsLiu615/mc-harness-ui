// 关于这份脚本
// 用 Playwright 在真跑着的 DSH 实例上截 0.4.1 宣传片用的图。
// 只截，不造：界面里每一处都来自正在运行的 mc-harness-ui。
//
//   DSH_URL="http://127.0.0.1:PORT/?token=…" node promo/tools/capture-0.4.1.mjs
//
// 输出到当前画布的剪辑工程 assets/（PROJECT_DIR 可覆盖）。
import { chromium } from '/Users/liuyinchen/.dsh/profiles/web/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'

const URL = process.env.DSH_URL
if (!URL) throw new Error('DSH_URL missing')
const OUT = process.env.PROJECT_DIR || '/Users/liuyinchen/Documents/deepseek-harness/default-workspace/.drawai-motion/v2/canvas-100eb341-e6d4-436f-8463-9833364c8267/assets'
mkdirSync(OUT, { recursive: true })
const EXE = '/Users/liuyinchen/Library/Caches/ms-playwright/chromium_headless_shell-1187/chrome-mac/headless_shell'

const browser = await chromium.launch({ headless: true, executablePath: EXE })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
await page.goto(URL, { waitUntil: 'domcontentloaded' })
await page.waitForSelector('button[aria-label="新建会话"]', { timeout: 60000 })
await page.waitForTimeout(6000)

// 1) 新会话页（深色）
await page.screenshot({ path: OUT + '/app-hero.png' })
console.log('hero ok')

// 2) 侧栏：展开一个工作区，让会话行（工具）露出来
const minecraft = page.locator('[class*="projectRow"]').filter({ hasText: 'Minecraft' }).first()
if (await minecraft.count()) {
  await minecraft.click()
  await page.waitForTimeout(2500)
}
await page.screenshot({ path: OUT + '/app-sidebar.png', clip: { x: 0, y: 0, width: 280, height: 871 } })
console.log('sidebar ok')

// 3) 底部 HUD：取最底下 29 个 CSS 像素
await page.screenshot({ path: OUT + '/app-hud.png', clip: { x: 0, y: 871, width: 1440, height: 29 } })
console.log('hud ok')

// 4) 模型菜单（菜单很小，用 3 倍重截一张，放大进片子里才不糊）
const page3 = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 })
await page3.goto(URL, { waitUntil: 'domcontentloaded' })
await page3.waitForSelector('button[aria-label="新建会话"]', { timeout: 60000 })
await page3.waitForTimeout(6000)
await page3.locator('button[aria-label^="选择模型"]').first().click()
await page3.waitForTimeout(900)
const menu = page3.locator('[role="menu"]').first()
const box = await menu.boundingBox()
console.log('menu box', box)
await page3.locator('[role="menu"]').first().screenshot({ path: OUT + '/app-menu.png' })
const effortTitles = await page3.evaluate(() => Array.from(document.querySelectorAll('[role="menu"] button[aria-label]')).map(b => b.getAttribute('aria-label')))
console.log('effort', JSON.stringify(effortTitles))
await browser.close()
