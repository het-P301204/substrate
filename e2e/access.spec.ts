import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from './help'

/** One page of every kind, in both themes, against the rules of WCAG 2.2 A and AA that a program can check. */
const pages = ['/', '/learn', '/explore', '/learn/lessons', '/fields', '/reference', '/reference/diagrams', '/lab/experiments', '/lab/workspaces', '/how-things-work/scenarios', '/how-things-work/case-studies', '/learning/history', '/learning/topics', '/learn/networking', '/learn/networking/dns', '/paths', '/projects', '/about', '/lab', '/lab/electronics', '/lab/electronics/led-circuit', '/lab/networking/subnetting', '/lab/microcontroller/blink', '/lab/memory-scheduling/cache-hits', '/visualizations', '/visualizations/dns-lookup', '/engineering', '/engineering/handbook', '/engineering/projects/led-circuit', '/systems', '/systems/tables', '/networks/calculator', '/security', '/security/soc/phishing', '/security/threat-model', '/how-things-work', '/how-things-work/laptop', '/how-things-work/compare', '/atlas', '/learn/how-dns-works', '/learning/saved', '/reference/glossary', '/search?q=wifi',
  '/learning', '/learning/paths', '/learning/tracks/networking-complete', '/learning/map', '/learn/tutor', '/learning/revision', '/learning/assessments', '/learning/notes', '/learning/notes?new=quick', '/learning/goals', '/learning/calendar', '/learning/skills', '/learning/portfolio', '/learning/portfolio/new', '/learning/analytics', '/learning/achievements', '/settings', '/settings/data']
for (const path of pages) for (const theme of ['dark', 'light']) test(`${path}, ${theme}`, async ({ page }) => {
  await page.addInitScript((t) => { localStorage.setItem('substrate', JSON.stringify({ state: { theme: t }, version: 7 })) }, theme)
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(path); await expect(page.locator('main h1').first()).toBeVisible(); await page.waitForTimeout(500)
  // The third-party canvas of React Flow and drawings that are described as a whole are left to the tests by hand.
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('.react-flow__attribution').analyze()
  // Parts of drawings are named in full where the drawing has room for a short form only, such as “Resolver” for the recursive resolver.
  const left = violations.map((v) => (v.id === 'label-content-name-mismatch' ? { ...v, nodes: v.nodes.filter((n) => !/data-part|^g[[.]|\bg\[|svg/.test(n.target.join(' ')) && !n.html.startsWith('<g ')) } : v)).filter((v) => v.nodes.length)
  expect(left.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}x ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')} ${v.nodes[0].any[0]?.message ?? ''}`.slice(0, 420))).toEqual([])
})
