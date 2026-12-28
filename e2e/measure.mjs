/** Measures the built app in a real browser: `npm run build && npm run preview`, then `node e2e/measure.mjs --port 4173`. Prints numbers, asserts nothing. */
import { chromium } from '@playwright/test'
import os from 'node:os'

const arg = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1] }
const root = `http://localhost:${arg('port', 4173)}`, slow = Number(arg('slow', 1)), headed = process.argv.includes('--headed')
const browser = await chromium.launch({ channel: 'chrome', headless: !headed, args: ['--js-flags=--expose-gc', '--enable-precise-memory-info'] })
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })).newPage()
const cdp = await page.context().newCDPSession(page)
if (slow > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow })
console.log(`${os.cpus()[0].model}, ${Math.round(os.totalmem() / 2 ** 30)} GB, ${os.release()}, Chrome ${browser.version()}, ${headed ? 'with a window' : 'headless'}, processor slowed ${slow} times`)
const middle = (list) => list.toSorted((a, b) => a - b)[list.length >> 1], round = (n) => Math.round(n * 10) / 10

/** From the click on a link in the running app until the heading of the new page is drawn. */
async function go(path) {
  return page.evaluate(async (path) => {
    const old = document.querySelector('main h1'), from = performance.now()
    // What the router itself does after a click on a link, without waiting for a mouse.
    history.pushState({ idx: (history.state?.idx ?? 0) + 1, key: Math.random().toString(36).slice(2) }, '', path); dispatchEvent(new PopStateEvent('popstate', { state: history.state }))
    while (performance.now() - from < 6000) { await new Promise(requestAnimationFrame); const now = document.querySelector('main h1'); if (now && now !== old) { const took = performance.now() - from; if (/There is nothing/.test(now.textContent)) throw new Error('No page at ' + path); return took } }
    return NaN
  }, path)
}
await page.goto(root); await page.waitForSelector('main h1'); await page.waitForTimeout(1500)
const routes = { 'Lesson': ['/learn/how-dns-works', '/learn/what-is-a-cpu', '/learn/how-wifi-works'], 'Lab experiment': ['/lab/networking/arp-resolution', '/lab/networking/subnetting', '/lab/wireless/cellular-handover'], 'Visualization': ['/visualizations/cellular-handover', '/visualizations/memory-hierarchy'], 'Device': ['/how-things-work/smartphone', '/how-things-work/smart-lock'], 'Dashboard': ['/learning'], 'Analytics': ['/learning/analytics'], 'Explore': ['/explore'], 'Projects': ['/projects'] }
for (const [name, paths] of Object.entries(routes)) {
  const cold = [], warm = []
  for (const p of paths) { cold.push(await go(p)); await page.waitForTimeout(250); await go('/about'); warm.push(await go(p)); await go('/about') }
  console.log(name.padEnd(16), 'first', round(middle(cold)), 'ms, again', round(middle(warm)), 'ms', `(${paths.length} pages)`)
}
// Search: each key until the list has changed.
await go('/explore'); await page.keyboard.press('Control+k'); await page.waitForSelector('dialog[open] input')
const keys = []
for (const word of ['transistor', 'how does dns work', 'esp32 sleep']) {
  await page.fill('dialog[open] input', '')
  for (const key of word) keys.push(await page.evaluate((key) => new Promise((done) => { const input = document.querySelector('dialog[open] input'), from = performance.now(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, input.value + key); input.dispatchEvent(new Event('input', { bubbles: true })); requestAnimationFrame(() => setTimeout(() => done(performance.now() - from))) }), key))
}
console.log('Search'.padEnd(16), 'typical key', round(middle(keys)), 'ms, slowest', round(Math.max(...keys)), 'ms', `(${keys.length} keys)`)
await page.keyboard.press('Escape')
// A 3D model: from the change of page until its canvas is there and has drawn twice. A bench: from a click until the page has drawn the answer.
const model = await page.evaluate(async (path) => { const from = performance.now(); history.pushState({ idx: history.state.idx + 1, key: 'm' }, '', path); dispatchEvent(new PopStateEvent('popstate', { state: history.state })); while (!document.querySelector('main canvas') && performance.now() - from < 15000) await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); return performance.now() - from }, '/visualizations/robot-model')
console.log('3D model'.padEnd(16), 'ready after', round(model), 'ms')
const clicks = {}
for (const [name, path, button] of [['Lab, network', '/lab/networking/arp-resolution', 'Send'], ['Lab, cache', '/lab/memory-scheduling/cache-hits', 'One step'], ['Lab, scheduling', '/lab/memory-scheduling/cpu-scheduling-lab', 'To the end']]) {
  await go(path); await page.waitForTimeout(600); const list = []
  for (let i = 0; i < 5; i++) { const t = await page.evaluate((button) => new Promise((done) => { const b = [...document.querySelectorAll('main button:not([disabled])')].find((x) => x.textContent.trim() === button); if (!b) return done(NaN); const from = performance.now(); b.click(); requestAnimationFrame(() => setTimeout(() => done(performance.now() - from))) }), button); if (t === t) list.push(t); await page.waitForTimeout(150) }
  clicks[name] = `${round(middle(list))} ms (${list.length} clicks)`
}
for (const [name, text] of Object.entries(clicks)) console.log(name.padEnd(16), 'answer drawn after', text)
// A long session: the same tour again and again. Memory after a forced clean-up must level off.
const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); const { metrics } = await cdp.send('Performance.getMetrics'); const m = Object.fromEntries(metrics.map((x) => [x.name, x.value])); return `${Math.round(m.JSHeapUsedSize / 2 ** 20)} MB, ${m.Nodes} nodes, ${m.JSEventListeners} listeners` }
await cdp.send('Performance.enable')
const tour = ['/', '/learn/how-dns-works', '/how-things-work/smartwatch', '/visualizations/circuit-board-model', '/lab/networking/arp-resolution', '/learning/analytics', '/visualizations', '/learning/map']
for (let i = 1; i <= Number(arg('tours', 6)); i++) {
  let contexts = 0
  for (const p of tour) { await go(p); await page.waitForTimeout(450); contexts = Math.max(contexts, await page.locator('canvas').count()) }
  await go('/about'); await page.waitForTimeout(300)
  console.log(`After tour ${i}`.padEnd(16), await heap(), `, canvases left ${await page.locator('canvas').count()}, most at once ${contexts}`)
}
await browser.close()
