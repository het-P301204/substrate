/** Follows every link inside the app, and looks at each page: does it exist, does it throw, does it fit the width?
 *  npm run build, npm run preview -- --port 5191, then:  npm run crawl -- --port 5191 --width 390 [--only /learn] [--minutes 5] */
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const arg = (n, or) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? or : process.argv[i + 1] }
const base = `http://localhost:${arg('port', '4173')}`, width = Number(arg('width', 1300)), only = arg('only', ''), tabs = Number(arg('tabs', 8)), until = Date.now() + Number(arg('minutes', 15)) * 60000, part = arg('part', ''), out = arg('out', '')
const known = [/THREE\.Clock/, /GPU stall/]
// Every address once. What follows the question mark matters only where it chooses another page.
const plain = (href) => { const u = new URL(href, base); if (u.origin !== base) return; const p = u.pathname.replace(/\/$/, '') || '/'; return ['/paths', '/learning/map'].includes(p) && u.search ? p + u.search : p }
const [which, of] = part ? part.split('/').map(Number) : [1, 1], mine = (p) => { let h = 0; for (const c of p) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % of === which - 1 }
const seeds = ['/', '/learn', '/learn/lessons', '/learn/tutor', '/fields', '/reference', '/reference/glossary', '/reference/diagrams', '/lab/experiments', '/lab/workspaces', '/how-things-work/scenarios', '/how-things-work/case-studies', '/settings', '/settings/data', '/learning/saved', '/learning/history', '/learning/topics', '/explore', '/paths', '/projects', '/about', '/lab', '/visualizations', '/engineering', '/engineering/handbook', '/engineering/design', '/engineering/lifecycle', '/engineering/references', '/systems', '/systems/tables', '/systems/tools', '/systems/references', '/networks', '/networks/protocols', '/networks/tables', '/networks/tools', '/networks/calculator', '/networks/troubleshoot', '/networks/references', '/security', '/security/tables', '/security/toolkit', '/security/flaws', '/security/soc', '/security/cases', '/security/threat-model', '/security/risk', '/security/crypto', '/security/references', '/how-things-work', '/how-things-work/compare', '/atlas', '/learning', '/learning/paths', '/learning/skills']
const found = new Map(seeds.map((s) => [s, 'start'])), queue = [...seeds], problems = [], looked = new Set()
const browser = await chromium.launch({ channel: (process.env.PW_CHANNEL ?? 'chrome') || undefined }), context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block', reducedMotion: 'reduce' })
let busy = 0
const work = async () => {
  const page = await context.newPage(); let said = []
  page.on('pageerror', (e) => said.push(`threw ${e.message.slice(0, 140)}`)); page.on('console', (m) => { if (m.type() === 'error' && !known.some((k) => k.test(m.text()))) said.push(`said ${m.text().slice(0, 140)}`) })
  for (;;) {
    const path = queue.shift(); if (!path) { if (!busy || Date.now() > until) break; await new Promise((r) => setTimeout(r, 100)); continue }
    if (Date.now() > until) break
    // Hubs are read by every part, because they hold the links. Other pages are shared out.
    if (!mine(path) && !seeds.includes(path) && !/^\/learn\/(electronics|digital-logic|computer-architecture|embedded|operating-systems|networking|wireless|infrastructure|security|iot|robotics|emerging)$|^\/lab\/[a-z-]+$/.test(path)) continue
    if (only && !path.startsWith(only) && !seeds.includes(path)) continue
    busy++; said = []
    try {
      await page.goto(base + path, { waitUntil: 'load', timeout: 20000 }); await page.waitForSelector('main h1, main h2, main h3', { state: 'attached', timeout: 10000 }); await page.waitForTimeout(120)
      const r = await page.evaluate(() => {
        const w = document.documentElement.clientWidth, over = document.documentElement.scrollWidth > w + 1
        const culprits = over ? [...document.querySelectorAll('main *')].filter((e) => { const b = e.getBoundingClientRect(); if (b.right <= w + 1 || !b.width) return false; for (let q = e.parentElement; q; q = q.parentElement) if (['auto', 'scroll', 'hidden', 'clip'].includes(getComputedStyle(q).overflowX)) return false; return true }).slice(0, 2).map((e) => `${e.tagName}.${e.getAttribute('class')}`) : []
        const dead = [...document.querySelectorAll('main button:not([disabled]), main a')].filter((e) => !(e.textContent?.trim() || e.getAttribute('aria-label') || e.labels?.length || e.title || e.querySelector('[aria-label], title, img[alt]') || e.closest('[aria-hidden=true]') || e.getAttribute('aria-hidden') || e.closest('[inert]'))).length
        return { over, culprits, dead, text: document.querySelector('main')?.innerText.slice(0, 200) ?? '', title: document.title, links: [...document.querySelectorAll('main a[href]')].map((a) => a.getAttribute('href')) }
      })
      if (/There is nothing at this address/.test(r.text)) problems.push(`MISSING ${path}  linked from ${found.get(path)}`)
      if (/could not be shown/.test(r.text)) problems.push(`BROKEN ${path}: ${r.text.replace(/\s+/g, ' ')}`)
      if (r.over) problems.push(`WIDE ${path} ${r.culprits.join(' ')}`); if (r.dead) problems.push(`NAMELESS ${path} ${r.dead} controls`); if (!/ · Substrate$|^Substrate$/.test(r.title)) problems.push(`TITLE ${path} “${r.title}”`)
      for (const x of new Set(said)) problems.push(`ERROR ${path} ${x}`)
      looked.add(path)
      for (const href of r.links) { const p = href.startsWith('/') ? plain(href) : undefined; if (p && !found.has(p)) { found.set(p, path); queue.push(p) } }
    } catch (e) { problems.push(`FAILED ${path} ${String(e).split('\n')[0].slice(0, 160)}`) }
    busy--
  }
  await page.close()
}
await Promise.all(Array.from({ length: tabs }, work)); await browser.close()
if (out) writeFileSync(out, JSON.stringify({ looked: [...looked], problems }))
console.log(`${looked.size} pages at ${width} px${part ? `, part ${part}` : ''}, ${problems.length} problems${Date.now() > until ? ', stopped by the clock' : ''}`); for (const p of problems.slice(0, 60)) console.log(p)
process.exitCode = problems.length ? 1 : 0
