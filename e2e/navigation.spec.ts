import type { Page } from '@playwright/test'
import { places } from '../src/components/shell/nav'
import { expect, test } from './help'

/** Everything here compares what is on the screen with the one list in `nav.ts`. */
const small = (page: Page) => (page.viewportSize()?.width ?? 1300) <= 860
const main = (page: Page) => page.getByRole('navigation', { name: 'Main', exact: true }), heading = (page: Page) => page.locator('main h1')
/** On a phone they are there and not shown: the arrow with the name of the last step takes their place. */
const crumbs = (page: Page) => page.locator('nav[aria-label=Breadcrumb] li')

test('five places, and each opens a page with its own name', async ({ page }) => {
  await page.goto('/'); await expect(main(page).locator(small(page) ? 'a' : ':scope > ul > li > div > a')).toHaveText(places.map((p) => p.label))
  for (const p of places.slice(1)) { await main(page).getByRole('link', { name: p.label, exact: true }).click(); await expect(page).toHaveURL(p.to); await expect(heading(page)).toHaveText(p.label); await expect(main(page).getByRole('link', { name: p.label, exact: true })).toHaveAttribute('aria-current', /page|true/) }
  await main(page).getByRole('link', { name: 'Home', exact: true }).click(); await expect(page).toHaveURL('/')
})

for (const p of places.filter((x) => x.ways.length)) test(`every entry below ${p.label} opens the page it names, by the sidebar or by the doors of its front page`, async ({ page }) => {
  for (const w of p.ways) {
    await page.goto(p.to); await expect(heading(page)).toBeVisible()
    await (small(page) ? page.getByRole('navigation', { name: `In ${p.label}` }) : main(page)).getByRole('link', { name: small(page) ? new RegExp(`^${w.label}`) : w.label, exact: !small(page) }).click()
    await expect(page, w.label).toHaveURL(w.to); await expect(heading(page), w.label).toHaveText(w.tabs && w.tabs[0].label !== 'Cards' ? w.tabs[0].label : w.label)
    if (!small(page)) { await expect(main(page).locator('[aria-current=page]'), w.label).toHaveText(w.label); await expect(crumbs(page)).toHaveText(['Home', p.label, w.label]) }
    else { await page.getByRole('link', { name: `Back to ${p.label}` }).click(); await expect(page).toHaveURL(p.to) }
  }
})

test('tabs join the pages of My Learning that belong together', async ({ page }) => {
  for (const w of places.at(-1)!.ways) for (const t of w.tabs ?? []) {
    await page.goto(w.to); const tabs = page.getByRole('navigation', { name: w.label }); await expect(tabs.getByRole('link')).toHaveCount(w.tabs!.length)
    await tabs.getByRole('link', { name: t.label }).click(); await expect(page, t.label).toHaveURL(t.to); await expect(heading(page), t.label).toHaveText(t.label === 'Cards' ? 'Revision' : t.label)
  }
})

const deep = ['/learn/networking/dns', '/learn/how-dns-works', '/paths?path=computer-from-zero', '/engineering', '/engineering/areas/electronics', '/engineering/handbook/resistor', '/networks/protocols', '/security/cases/smartphone', '/reference/glossary', '/how-things-work/smartwatch', '/how-things-work/scenarios/smart-home', '/how-things-work/case-studies/raspberry-pi-5', '/how-things-work/compare', '/visualizations/ohms-law',
  '/lab/networking', '/lab/networking/arp-resolution', '/lab/networking/bench', '/lab/signal', '/security/soc/phishing', '/networks/troubleshoot/dns-failure', '/networks/calculator', '/engineering/design/led-resistor', '/engineering/projects/led-circuit', '/networks/projects/vlan-segmentation', '/learning/tracks/networking-complete', '/learning/skills', '/settings/data', '/about', '/search']
test('every page says where it stands, and every step of the way is a real page', async ({ page }) => {
  test.slow(); const steps = new Map<string, string>()
  for (const path of deep) {
    await page.goto(path); await expect(heading(page), path).toBeVisible(); await expect(heading(page), path).not.toHaveText(/nothing/i)
    await expect(crumbs(page).first(), path).toHaveText('Home')
    const list = await crumbs(page).evaluateAll((all) => all.map((li) => ({ name: li.textContent!, to: li.querySelector('a')?.getAttribute('href') ?? '' }))); expect(list[0]).toEqual({ name: 'Home', to: '/' }); expect(list.length, path).toBeGreaterThan(1); expect(list.at(-1)!.to, `${path}: the last step is the page itself`).toBe('')
    for (const x of list.slice(0, -1)) { expect(x.to, `${path}: ${x.name}`).not.toBe(''); steps.set(x.to, x.name) }
  }
  for (const [to, name] of steps) { await page.goto(to); await expect(heading(page), to).toBeVisible(); await expect(heading(page), `${name} leads to ${to}`).not.toHaveText(/nothing/i) }
})

test('studying: from Learn down to a lesson, on to a drawing and an experiment, and back', async ({ page }) => {
  await page.goto('/learn'); await page.locator('main').getByRole('link', { name: /Computer architecture/ }).first().click(); await expect(page).toHaveURL('/learn/computer-architecture')
  await page.goto('/learn/how-a-cpu-executes-instructions'); const go = page.getByRole('region', { name: 'Keep going' }); await go.scrollIntoViewIfNeeded()
  await go.getByRole('link', { name: /Fetch, decode, execute/ }).click(); await expect(page).toHaveURL('/visualizations/cpu-cycle')
  // The address changes a moment before the page is redrawn, and both pages have a "Keep going".
  await expect(heading(page)).toHaveText(/Fetch, decode, execute/)
  const again = page.getByRole('region', { name: 'Keep going' }); await again.scrollIntoViewIfNeeded(); await again.locator('[data-place=labs] a').first().click(); await expect(page).toHaveURL(/\/lab\//)
  await page.goBack(); await expect(page).toHaveURL('/visualizations/cpu-cycle'); await expect(heading(page)).toHaveText(/Fetch, decode, execute/)
  await page.goBack(); await expect(page).toHaveURL('/learn/how-a-cpu-executes-instructions'); await expect(heading(page)).toHaveText(/How a CPU executes/)
  await page.goForward(); await expect(page).toHaveURL('/visualizations/cpu-cycle'); await expect(heading(page)).toHaveText(/Fetch, decode, execute/)
})

test('exploring: from a device to a lesson and to a bench', async ({ page }) => {
  await page.goto('/explore'); await page.locator('main').getByRole('navigation', { name: 'In Explore' }).getByRole('link', { name: /^Devices/ }).click(); await expect(heading(page)).toHaveText('Devices')
  await page.goto('/how-things-work/smartwatch'); await expect(heading(page)).toHaveText('Smartwatch'); const band = page.getByRole('region', { name: 'Learn it, see it, try it' }); await band.scrollIntoViewIfNeeded()
  for (const place of ['learn', 'explore', 'labs']) await expect(band.locator(`[data-place=${place}] a`).first(), place).toBeVisible()
  await band.locator('[data-place=learn] a').first().click(); await expect(page).toHaveURL(/\/learn\//); await expect(heading(page)).toBeVisible()
})

test('one search: grouped by place, by keyboard alone', async ({ page }) => {
  await page.goto('/'); await expect(heading(page)).toBeVisible(); await page.keyboard.press('Control+k'); const dialog = page.getByRole('dialog'), box = dialog.getByRole('combobox'); await expect(dialog.getByRole('group', { name: 'Search in' }).getByRole('button')).toHaveText(['Everything', ...places.slice(1).map((p) => p.label)])
  await box.fill('router'); for (const name of ['Best match', 'Learn', 'Explore', 'Labs']) await expect(dialog.getByRole('listbox').getByRole('group', { name, exact: true })).toBeAttached()
  await box.press('Alt+ArrowRight'); await box.press('Alt+ArrowRight'); await expect(dialog.getByRole('button', { name: 'Explore' })).toHaveAttribute('aria-pressed', 'true'); await box.press('ArrowDown'); const name = (await dialog.locator('[role=option][aria-selected=true] strong').textContent())!; await box.press('Enter'); await expect(dialog).toBeHidden(); await expect(heading(page)).toContainText(name)
  await page.keyboard.press('Control+k'); await expect(page.getByRole('dialog')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toBeHidden()
})

test('settings, data and the theme stand behind one button', async ({ page }) => {
  await page.goto('/learn'); const open = () => page.getByRole('button', { name: /settings and data/i }).click(); await open(); await page.getByRole('link', { name: 'Settings', exact: true }).click(); await expect(page).toHaveURL('/settings'); await expect(heading(page)).toHaveText('Settings')
  await open(); await page.getByRole('link', { name: 'Your data', exact: true }).first().click(); await expect(page).toHaveURL('/settings/data'); await open(); await page.getByRole('button', { name: 'Light theme' }).click(); await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('the sidebar folds, stays folded, unfolds one place at a time, and works by keyboard', async ({ page, browserName }) => {
  test.skip(small(page), 'A phone has no sidebar.'); await page.goto('/learn')
  const more = main(page).getByRole('button', { name: 'What is in Labs' }); await more.focus(); await page.keyboard.press('Enter'); await expect(more).toHaveAttribute('aria-expanded', 'true'); await expect(main(page).getByRole('button', { name: 'What is in Learn' })).toHaveAttribute('aria-expanded', 'false')
  // Safari passes over links with Tab unless its owner allows it in the settings.
  if (browserName === 'webkit') await main(page).getByRole('link', { name: 'Experiments' }).focus(); else await page.keyboard.press('Tab')
  await expect(main(page).getByRole('link', { name: 'Experiments' })).toBeFocused(); await page.keyboard.press('Enter'); await expect(page).toHaveURL('/lab/experiments')
  await page.getByRole('button', { name: 'Collapse sidebar' }).click(); await expect(main(page).getByRole('link')).toHaveCount(5)
  // The links become narrow while it folds. A pointer that came too early would stand beside them.
  const explore = main(page).getByRole('link', { name: 'Explore' }); await expect.poll(async () => (await explore.boundingBox())!.width).toBeLessThan(80); await explore.hover(); await expect(page.getByText('See how things work', { exact: true })).toBeVisible()
  await page.reload(); await expect(main(page).getByRole('link')).toHaveCount(5); await page.getByRole('button', { name: 'Expand sidebar' }).click(); await expect(main(page).getByRole('link', { name: 'Workspaces' })).toBeVisible()
})
