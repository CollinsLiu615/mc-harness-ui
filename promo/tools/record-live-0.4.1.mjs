// 录一段真的：在真跑着的 DSH 实例里，新建会话、敲一句话、发出去、等它读文件、回话。
// 用 CDP Page.startScreencast 抓屏，按真实时间戳重排到 30fps，最后编成 webm。
//
//   DSH_URL="http://127.0.0.1:PORT/?token=…" node promo/tools/record-live-0.4.1.mjs
//
// 输出：$OUT（默认 promo-work/live-capture）下的 raw/*.jpg + timestamps.json + live.webm
import { chromium } from '/Users/liuyinchen/.dsh/profiles/web/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync, readdirSync, copyFileSync, rmSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const URL = process.env.DSH_URL
if (!URL) throw new Error('DSH_URL missing')
const OUT = process.env.OUT || '/Users/liuyinchen/Documents/deepseek-harness/default-workspace/promo-work/live-capture'
const RAW = join(OUT, 'raw')
rmSync(RAW, { recursive: true, force: true })
mkdirSync(RAW, { recursive: true })
const PROMPT = '读一下 mc-harness-ui/README.zh.md 和 package.json，用一句话介绍这个插件。'
const EXE = '/Users/liuyinchen/Library/Caches/ms-playwright/chromium_headless_shell-1187/chrome-mac/headless_shell'
const FFMPEG = '/Users/liuyinchen/.dsh/drawai-ffmpeg/darwin-x64/ffmpeg'

const browser = await chromium.launch({ headless: true, executablePath: EXE })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const page = await context.newPage()
await page.goto(URL)
await page.waitForSelector('button[aria-label="新建会话"]', { timeout: 60000 })
await page.waitForTimeout(6000)

// 先把工作区选成「默认工作区」（真点，不预设状态）
const chip = page.locator('button[aria-label^="选择工作区"]').first()
if (await chip.count()) {
  const label = (await chip.textContent()) || ''
  if (!label.includes('默认工作区')) {
    await chip.click()
    await page.waitForTimeout(700)
    const item = page.locator('[role="menuitem"]').filter({ hasText: /^默认工作区$/ }).first()
    await item.click()
    await page.waitForTimeout(1500)
  }
}
// 等输入框可用
await page.waitForSelector('[role="textbox"]:not([contenteditable="false"])', { timeout: 30000 })
console.log('composer', await page.evaluate(() => { const el = document.querySelector('[role="textbox"]'); return el ? { ce: el.getAttribute('contenteditable'), aria: el.getAttribute('aria-label'), ph: el.getAttribute('data-placeholder'), cls: (el.getAttribute('class')||'').slice(0,60) } : null }))

// 开始抓屏
const client = await context.newCDPSession(page)
await client.send('Page.enable')
const frames = []
let firstTs = 0
client.on('Page.screencastFrame', async (event) => {
  try {
    if (!firstTs) firstTs = event.metadata.timestamp
    const index = frames.length + 1
    const file = join(RAW, 'f-' + String(index).padStart(6, '0') + '.jpg')
    frames.push({ index, ts: event.metadata.timestamp, file })
    await writeFile(file, Buffer.from(event.data, 'base64'))
    await client.send('Page.screencastFrameAck', { sessionId: event.sessionId }).catch(() => {})
  } catch (error) { console.error('frame', error.message) }
})
await client.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1440, maxHeight: 900, everyNthFrame: 1 })
const startedAt = Date.now()
while (!frames.length && Date.now() - startedAt < 15000) await page.waitForTimeout(100)

// 打字
const box = page.locator('[role="textbox"]').first()
await box.click()
await page.waitForTimeout(700)
await page.keyboard.type(PROMPT, { delay: 60 })
await page.waitForTimeout(600)
console.log('typed', await page.evaluate(() => document.querySelector('[role="textbox"]')?.textContent?.slice(0, 120)))
await page.keyboard.press('Enter')

// 等它跑完：运行中 1 → 0
const phaseStarted = Date.now()
let started = false
let done = false
let sawTool = false
while (Date.now() - phaseStarted < 240000) {
  const st = await page.evaluate(() => {
    const text = document.body.innerText
    const running = /运行中\s*(\d+)/.exec(text)
    const stop = Array.from(document.querySelectorAll('button')).some((b) => /停止|stop/i.test((b.getAttribute('aria-label') || '') + (b.textContent || '')))
    const approval = /批准|需要批准|授权|approve/i.test(text)
    return { running: running ? Number(running[1]) : null, stop, approval, tail: text.slice(-120) }
  })
  if (st.running !== null && st.running > 0) started = true
  if (st.approval && !sawTool) { sawTool = true; console.log('APPROVAL TEXT SEEN', st.tail) }
  if (Date.now() - phaseStarted > 5000) console.log('wait', Math.round((Date.now() - phaseStarted) / 1000) + 's', JSON.stringify(st))
  if (started && st.running === 0 && !st.stop) { done = true; break }
  await page.waitForTimeout(600)
}
console.log('done', done, 'frames', frames.length, 'secs', ((Date.now() - phaseStarted) / 1000).toFixed(1))
await page.waitForTimeout(5000)

// 收尾截图 + 关抓屏
await page.screenshot({ path: join(OUT, 'session-final.png') })
await client.send('Page.stopScreencast').catch(() => {})
await page.waitForTimeout(500)
await browser.close()

const lastFrame = frames[frames.length - 1]
const span = frames.length ? lastFrame.ts - firstTs : 0
writeFileSync(join(OUT, 'timestamps.json'), JSON.stringify({ firstTs, frames: frames.map((f) => ({ index: f.index, ts: f.ts })) }, null, 2))
console.log('capture', frames.length, 'frames over', span.toFixed(1) + 's')

// 重排到 30fps：每个输出帧取「时间戳不晚于它」的最后一帧
const fps = 30
const total = Math.max(1, Math.round(span * fps))
const seqDir = join(OUT, 'seq')
rmSync(seqDir, { recursive: true, force: true })
mkdirSync(seqDir)
let cursor = 0
for (let i = 0; i < total; i += 1) {
  const t = firstTs + i / fps
  while (cursor + 1 < frames.length && frames[cursor + 1].ts <= t) cursor += 1
  const name = 's-' + String(i + 1).padStart(6, '0') + '.jpg'
  copyFileSync(frames[cursor].file, join(seqDir, name))
}
console.log('seq', total, 'frames,', (total / fps).toFixed(2) + 's')

const out = join(OUT, 'live.webm')
const args = ['-y', '-framerate', String(fps), '-i', join(seqDir, 's-%06d.jpg'), '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '28',
  '-deadline', 'good', '-cpu-used', '2', '-row-mt', '1', '-pix_fmt', 'yuv420p', out]
execFileSync(FFMPEG, args, { stdio: 'inherit' })
console.log('wrote', out)
