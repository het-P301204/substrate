/** Draws the banner of the README and the picture for shared links, with the fonts, colours and model of the app: `node e2e/banner.mjs --port 5191`. */
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
const at = process.argv.indexOf('--port'), port = at > 0 ? process.argv[at + 1] : 4173, mark = readFileSync('public/mark.svg', 'utf8')
const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] })
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, serviceWorkers: 'block', bypassCSP: true })
await context.addInitScript(() => localStorage.setItem('substrate', JSON.stringify({ state: { theme: 'dark' }, version: 7 })))
const page = await context.newPage(); await page.goto(`http://localhost:${port}/`); await page.waitForSelector('main canvas'); await page.waitForTimeout(3500)
/** The model alone: the page around it is made invisible, not removed, so its size stays. */
await page.locator('main canvas').last().evaluate((e) => { e.dataset.model = '' })
await page.addStyleTag({ content: 'body *{visibility:hidden!important} canvas[data-model]{visibility:visible!important} html,body,#root{background:transparent!important}' })
const canvas = page.locator('main canvas').last(), chip = await canvas.screenshot({ omitBackground: true })
const card = (w, h, big) => `<div id="card" style="visibility:visible;position:fixed;inset:0 auto auto 0;z-index:99999;width:${w}px;height:${h}px;overflow:hidden;background:radial-gradient(90% 120% at 82% 40%,#2a2f6e88,transparent 60%),radial-gradient(70% 110% at 10% 110%,#0f4a5c66,transparent 60%),#0b1020;color:#f1f5f9;font-family:'Mona Sans Variable'">
  <div style="visibility:visible;position:absolute;inset:0;background-image:linear-gradient(#ffffff0b 1px,transparent 1px),linear-gradient(90deg,#ffffff0b 1px,transparent 1px);background-size:40px 40px;mask-image:linear-gradient(100deg,transparent 20%,#000)"></div>
  <img src="data:image/png;base64,${chip.toString('base64')}" style="visibility:visible;position:absolute;right:${big ? 10 : 40}px;top:50%;translate:0 -50%;height:${big ? 86 : 118}%">
  <div style="visibility:visible;position:absolute;left:64px;top:50%;translate:0 -50%;display:grid;gap:18px;max-width:640px">
    <div style="visibility:visible;display:flex;align-items:center;gap:16px"><span style="visibility:visible;width:52px;height:52px;display:block">${mark.replace('<svg', '<svg style="width:100%;height:100%"')}</span><b style="visibility:visible;font-size:34px;font-weight:640;letter-spacing:-.02em">Substrate</b></div>
    <strong style="visibility:visible;font-size:${big ? 64 : 56}px;line-height:1.02;font-weight:680;font-stretch:112%;letter-spacing:-.035em">Understand the technology around you.</strong>
    <span style="visibility:visible;font-size:21px;line-height:1.45;color:#b6c0d6;max-width:540px">From moving charge to machines that learn. Read it, see it, take it apart, try it.</span></div></div>`
for (const [file, w, h, big] of [['docs/assets/banner.jpg', 1280, 440, false], ['public/share.jpg', 1200, 630, true]]) {
  await page.evaluate((html) => { document.getElementById('card')?.remove(); document.body.insertAdjacentHTML('beforeend', html); for (const e of document.querySelectorAll('#card, #card *')) e.style.setProperty('visibility', 'visible', 'important') }, card(w, h, big)); await page.waitForTimeout(500)
  await page.screenshot({ path: file, type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: w, height: h }, scale: file.startsWith('public') ? 'css' : 'device' })
}
await browser.close()
