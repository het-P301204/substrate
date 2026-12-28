/** Pictures of pages for a look by eye, and for the README: `node e2e/shots.mjs --port 5191 --out folder --width 1440 --theme dark name=/path …` A `#n` in front of the path scrolls n pixels down. */
import { chromium } from '@playwright/test'
const all = process.argv.slice(2), arg = (n, or) => { const i = all.indexOf(`--${n}`); return i < 0 ? or : all.splice(i, 2)[1] }
const moving = all.includes('--moving'), port = arg('port', 4173), out = arg('out', '.'), width = +arg('width', 1440), height = +arg('height', width < 600 ? 844 : 900), theme = arg('theme', 'dark'), wait = arg("wait", 1500), type = arg('type', 'png')
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=default', '--ignore-gpu-blocklist'] })
const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block', reducedMotion: moving ? 'no-preference' : 'reduce', deviceScaleFactor: 1 })
await context.addInitScript((theme) => { if (!localStorage.getItem('substrate')) localStorage.setItem('substrate', JSON.stringify({ state: { theme }, version: 5 })) }, theme)
await Promise.all(all.filter((x) => x.includes('=')).map(async (x) => {
  const [name, rest] = [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)], [, down, path] = rest.match(/^(?:~(\d+))?(.*)$/)
  const page = await context.newPage(); page.on('pageerror', (e) => console.log(name, 'ERROR', e.message))
  await page.goto(`http://localhost:${port}${path}`); await page.waitForSelector('main h1', { timeout: 15000 }); await page.waitForTimeout(+wait)
  if (down) { await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), +down); await page.waitForTimeout(1500) }
  await page.screenshot({ path: `${out}/${name}.${type}`, type, ...(type === 'jpeg' && { quality: 82 }) }); await page.close()
}))
await browser.close()
