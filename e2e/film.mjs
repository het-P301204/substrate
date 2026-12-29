/** Records the demonstrations of the README from the built app: `node e2e/film.mjs --port 5191 --out docs/assets [name …]`. Needs Chrome and ffmpeg.
 *  Every picture is one that the browser drew, at the moment it drew it. The pointer is drawn by this script, because a recording of a page has none. */
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from '@playwright/test'

const all = process.argv.slice(2), arg = (n, or) => { const i = all.indexOf(`--${n}`); return i < 0 ? or : all.splice(i, 2)[1] }
const port = arg('port', 4173), out = arg('out', 'docs/assets'), only = all

/** A made-up learner, so that the personal pages have something to show. */
const records = () => {
  const now = Date.now(), day = (n) => { const d = new Date(now - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }, done = (id, ago) => [id, { at: 'next', seen: ['intro', 'simple'], updated: now - ago, done: now - ago }]
  return {
    main: { lessons: { ...Object.fromEntries([done('what-is-electricity', 5e8), done('understanding-binary', 4e8), done('what-is-a-computer', 2e8)]), 'how-dns-works': { at: 'inside', seen: ['intro', 'simple', 'fundamentals', 'inside'], updated: now - 7e6 } }, topics: { electricity: 'done', 'binary-numbers': 'done', 'ohms-law': 'started' },
      history: [{ href: '/how-things-work/smartphone', title: 'Smartphone', type: 'device', at: now - 4e6 }, { href: '/explore/networking', title: 'Networking', type: 'domain', at: now - 9e6 }, { href: '/lab/networking/arp-resolution', title: 'Follow an ARP request', type: 'lab', at: now - 3e7 }] },
    learning: { profile: { name: 'Alex', started: now - 9e8 }, time: { [day(0)]: { 'lesson:how-dns-works': 24 }, [day(1)]: { 'lesson:how-dns-works': 41 }, [day(3)]: { 'lesson:what-is-electricity': 18 }, [day(5)]: { 'lesson:understanding-binary': 33 } } },
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
/** Moves, points and presses like a hand: visibly, and not at once. */
function hand(page) {
  const to = (x, y, steps = 22) => page.mouse.move(x, y, { steps })
  const point = async (target) => { const l = typeof target === 'string' ? page.locator(target) : target; await l.first().scrollIntoViewIfNeeded(); const b = await l.first().boundingBox(); await to(b.x + Math.min(b.width / 2, 160), b.y + b.height / 2) }
  return {
    to, point, wait,
    press: async (target, after = 700) => { await point(target); await wait(140); await page.mouse.down(); await wait(70); await page.mouse.up(); await wait(after) },
    roll: async (by, ms = 900) => { const n = Math.round(ms / 16); for (let i = 0; i < n; i++) { await page.evaluate((d) => scrollBy({ top: d, behavior: 'instant' }), (by / n) * (Math.PI / 2) * Math.sin((Math.PI * (i + 0.5)) / n)); await wait(16) } },
    drag: async (target, fx, tx, ms = 1200) => { const b = await (typeof target === 'string' ? page.locator(target) : target).first().boundingBox(), h = b.y + b.height / 2; await to(b.x + b.width * fx, h); await page.mouse.down(); const n = Math.round(ms / 25); for (let i = 1; i <= n; i++) { await page.mouse.move(b.x + b.width * (fx + ((tx - fx) * i) / n), h); await wait(25) } await page.mouse.up() },
    type: async (text) => { await page.keyboard.type(text, { delay: 95 }) }, key: (k) => page.keyboard.press(k),
  }
}

const films = {
  // Where the ground moves, every picture is new. Fewer of them, and fewer colours, keep the file small.
  home: { at: '/', fps: 9, colours: 88, width: 780, play: async (h, p) => {
    await h.wait(900); await h.to(880, 330); await h.wait(1100); const side = p.getByRole('navigation', { name: 'Main' }).first()
    await h.press(side.getByRole('link', { name: 'Explore' }), 1300); await h.press(side.getByRole('link', { name: 'Labs' }), 1200)
    await h.key('Control+k'); await h.wait(500); await h.type('router'); await h.wait(1300); await h.key('ArrowDown'); await h.wait(350); await h.key('ArrowDown'); await h.wait(700); await h.key('Enter'); await h.wait(1600)
  } },
  lesson: { at: '/learn/how-a-cpu-executes-instructions', play: async (h, p) => {
    await h.wait(700); await h.press(p.getByText('Technical', { exact: true }), 1100); await h.press(p.getByText('Simple', { exact: true }), 700)
    await p.getByRole('button', { name: 'Machine code' }).evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - 210, behavior: 'smooth' })); await h.wait(1100)
    await h.press(p.getByRole('button', { name: 'Machine code' }), 900); await h.press(p.getByRole('button', { name: 'Assembly', exact: true }), 900)
    const next = p.getByRole('button', { name: 'Next', exact: true }).first(); await next.evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - 560, behavior: 'smooth' })); await h.wait(1200)
    for (let i = 0; i < 4; i++) await h.press(next, 1150)
  } },
  visualization: { at: '/visualizations/cpu-cycle', play: async (h, p) => {
    await h.wait(700); const next = p.getByRole('button', { name: 'Next', exact: true }).first(); for (let i = 0; i < 5; i++) await h.press(next, 1350)
    await h.press(p.getByRole('main').getByText('Explore', { exact: true }), 800); await h.press(p.getByRole('button', { name: 'ALU', exact: true }), 1300)
  } },
  lab: { at: '/lab/networking/arp-resolution', play: async (h, p) => {
    await h.wait(700); await h.press(p.getByRole('button', { name: 'Send', exact: true }), 5200);
    const part = p.locator('.react-flow__node').filter({ hasText: /SW1/ }).first(); if (await part.count()) await h.press(part, 1600)
  } },
  device: { at: '/how-things-work/smartphone', settle: 4500, play: async (h, p) => {
    await h.wait(500); const box = await p.locator('main canvas').first().boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2
    await h.to(cx - 60, cy); await p.mouse.down(); for (let i = 0; i <= 50; i++) { await p.mouse.move(cx - 60 + i * 5, cy - Math.sin(i / 16) * 26); await h.wait(26) } await p.mouse.up(); await h.wait(500)
    const apart = p.locator('main input[type=range]').first(); await h.drag(apart, 0.5, 0.96, 1500); await h.wait(700); for (const part of ['Battery', 'Main board', 'Camera module']) await h.press(p.getByRole('button', { name: part, exact: true }), 1300)
  } },
  dashboard: { at: '/learning', fps: 9, colours: 88, width: 780, seed: true, play: async (h, p) => {
    await h.wait(1100); await h.to(760, 430); await h.wait(900); await h.roll(560, 1000); await h.wait(1300); await h.roll(560, 1000); await h.wait(1300); await h.roll(620, 1000); await h.wait(1200); await h.roll(-1800, 1100); await h.wait(300)
    await h.press(p.getByRole('button', { name: 'Arrange' }), 1700)
  } },
  phone: { at: '/', fps: 9, colours: 88, width: 270, phone: true, seed: true, play: async (h, p) => {
    const bar = p.getByRole('navigation', { name: 'Main' }).first(); await h.wait(900); await h.roll(420, 800); await h.wait(700)
    await h.press(bar.getByRole('link', { name: 'Learn', exact: true }), 1100); await h.roll(520, 900); await h.wait(600); await h.press(bar.getByRole('link', { name: 'Labs' }), 1200); await h.roll(420, 800); await h.wait(500); await h.press(bar.getByRole('link', { name: 'My Learning' }), 1300); await h.roll(520, 900); await h.wait(900)
  } },
  glass: { at: '/explore', fps: 9, colours: 96, width: 780, play: async (h, p) => {
    await h.wait(900); await h.to(700, 480); await h.roll(700, 1500); await h.wait(400); await h.key('Control+k'); await h.wait(700); await h.type('cpu'); await h.wait(1100); await h.key('Escape'); await h.wait(500)
    await h.press(p.getByRole('button', { name: /settings and data/i }), 1100); const light = p.getByRole('button', { name: /light/i }).or(p.getByRole('radio', { name: /light/i })).first(); if (await light.count()) await h.press(light, 1300); await h.key('Escape'); await h.wait(400); await h.roll(500, 1000); await h.wait(900)
  } },
}

const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=default', '--ignore-gpu-blocklist', '--hide-scrollbars'] })
mkdirSync(out, { recursive: true })
for (const [name, film] of Object.entries(films)) {
  if (only.length && !only.includes(name)) continue
  const size = film.phone ? { width: 390, height: 780 } : { width: 1280, height: 780 }, context = await browser.newContext({ viewport: size, isMobile: !!film.phone, hasTouch: !!film.phone, deviceScaleFactor: 1, serviceWorkers: 'block', colorScheme: 'dark' })
  await context.addInitScript(([seed, phone]) => {
    if (!localStorage.getItem('substrate')) { localStorage.setItem('substrate', JSON.stringify({ state: { theme: 'dark', ...seed?.main }, version: 7 })); if (seed) localStorage.setItem('substrate-learning', JSON.stringify({ state: seed.learning, version: 1 })) }
    addEventListener('DOMContentLoaded', () => {
      const dot = document.createElement('div'); dot.setAttribute('aria-hidden', 'true'); dot.popover = 'manual'
      dot.style.cssText = `position:fixed;inset:auto;left:0;top:0;margin:0;padding:0;overflow:visible;border:0;background:none;pointer-events:none;width:26px;height:26px;z-index:2147483647`
      dot.innerHTML = phone ? '<svg width="26" height="26"><circle cx="13" cy="13" r="10" fill="#fff6" stroke="#fffc" stroke-width="1.5"/></svg>' : '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M4 2 L4 20 L9 15.6 L12.2 22.6 L15.3 21.2 L12.2 14.4 L18.6 14 Z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>'
      document.documentElement.append(dot); const up = () => { try { dot.hidePopover() } catch { /* not open yet */ } try { dot.showPopover() } catch { /* no popovers */ } }; up()
      addEventListener('mousemove', (e) => { dot.style.transform = phone ? `translate(${e.clientX - 13}px,${e.clientY - 13}px)` : `translate(${e.clientX - 4}px,${e.clientY - 2}px)` }, true)
      // Dialogs open in the top layer, so the pointer goes there again.
      addEventListener('toggle', (e) => { if (e.target !== dot && e.newState === 'open') up() }, true); addEventListener('mousedown', () => { dot.firstChild.style.scale = '.8' }, true); addEventListener('mouseup', () => { dot.firstChild.style.scale = '1' }, true)
    })
  }, [film.seed ? records() : undefined, !!film.phone])
  const page = await context.newPage(); page.on('pageerror', (e) => console.log(name, 'threw', e.message)); await page.goto(`http://localhost:${port}${film.at}`); await page.waitForSelector('main h1'); await page.evaluate(() => document.fonts.ready); await wait(film.settle ?? 2500)
  const h = hand(page); await h.to(film.phone ? 200 : 640, film.phone ? 500 : 420, 1)
  const folder = mkdtempSync(join(tmpdir(), `film-${name}-`)), frames = [], cdp = await context.newCDPSession(page)
  let open = true; cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { if (!open) return; frames.push(metadata.timestamp); writeFileSync(join(folder, `${frames.length}.jpg`), Buffer.from(data, 'base64')); cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}) })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, everyNthFrame: 2 }); const from = Date.now(); await film.play(h, page); open = false; await cdp.send('Page.stopScreencast'); const end = frames[0] + (Date.now() - from) / 1000
  writeFileSync(join(folder, 'list.txt'), frames.map((at, i) => `file '${i + 1}.jpg'\nduration ${Math.max(0.001, (frames[i + 1] ?? end) - at).toFixed(4)}`).join('\n') + `\nfile '${frames.length}.jpg'\n`)
  const file = join(out, `${name}.gif`), width = film.width ?? 860
  const made = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(folder, 'list.txt'), '-vf', `fps=${film.fps ?? 12},scale=${width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=${film.colours ?? 160}:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`, '-loop', '0', file], { encoding: 'utf8' })
  if (made.status !== 0) console.log(name, made.error?.message ?? made.stderr); else console.log(`${file}  ${((Date.now() - from) / 1000).toFixed(1)} s  ${frames.length} pictures  ${(statSync(file).size / 1e6).toFixed(1)} MB`)
  rmSync(folder, { recursive: true, force: true }); await context.close()
}
await browser.close()
