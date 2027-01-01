import { test as plain } from '@playwright/test'
import { expect, test, wide, writeNote } from './help'

const pages = ['/', '/learn', '/learn/lessons', '/fields', '/reference', '/reference/diagrams', '/explore', '/how-things-work/scenarios', '/how-things-work/case-studies', '/lab/experiments', '/lab/workspaces', '/learning/topics', '/learn/wireless', '/paths', '/projects', '/about', '/lab', '/lab/memory-scheduling', '/visualizations', '/engineering', '/engineering/handbook', '/systems', '/systems/tables', '/networks', '/networks/calculator', '/security', '/security/soc', '/how-things-work', '/how-things-work/compare', '/atlas', '/search', '/learning/saved', '/reference/glossary', '/learning/history',
  '/learning', '/learning/paths', '/learning/map', '/learn/tutor', '/learning/revision', '/learning/assessments', '/learning/notes', '/learning/goals', '/learning/calendar', '/learning/skills', '/learning/portfolio', '/learning/analytics', '/learning/achievements', '/settings', '/settings/data']

test('every main page opens for a new learner, with a heading, a title of its own, and no sideways scrolling', async ({ page }) => {
  test.slow()
  const titles = new Set<string>()
  for (const path of pages) {
    await page.goto(path); await expect(page.locator('main h1').first(), path).toBeVisible(); await expect(page.locator('main h1'), path).toHaveCount(1)
    await expect(page.locator('main'), path).not.toContainText(/undefined|NaN|\[object/); expect(await wide(page), path).toEqual([]); titles.add(await page.title())
  }
  expect(titles.size).toBe(pages.length)
})

test('older and short addresses still lead somewhere', async ({ page }) => {
  for (const [from, to] of [['/library', '/learning/saved'], ['/library/notes', '/learning/notes'], ['/library/glossary?term=adc', '/reference/glossary?term=adc'], ['/explore/networking/dns', '/learn/networking/dns'], ['/explore/electronics', '/learn/electronics'], ['/explore#fields', '/fields'], ['/how-things-work#scenarios', '/how-things-work/scenarios'], ['/learning/preferences', '/settings'], ['/learning/data', '/settings/data'], ['/learning/tutor', '/learn/tutor']]) { await page.goto(from); await expect(page, from).toHaveURL(to); await expect(page.locator('main h1'), from).not.toHaveText(/nothing/i) }
})

test('an address that does not exist says so and helps on', async ({ page }) => {
  for (const path of ['/nothing', '/learn/nothing', '/lab/nothing', '/lab/networking/nothing', '/how-things-work/nothing', '/visualizations/nothing', '/learn/networking/nothing', '/learning/reports/nothing']) { await page.goto(path); await expect(page.locator('main h1'), path).toBeVisible(); await expect(page.locator('main a, main button').first(), path).toBeVisible() }
})

test('the server sends its protective headers, and nothing the pages need is stopped by them', async ({ page, request }) => {
  for (const path of ['/', '/learn/how-dns-works']) { const h = (await request.get(path)).headers(); expect(h['content-security-policy']).toContain("default-src 'self'"); expect(h['content-security-policy']).not.toContain('unsafe-eval'); expect(h['x-content-type-options']).toBe('nosniff') }
  // A formula and drawings, a 3D model, an editor with a program, real cryptography. The fixture fails on any complaint of the browser.
  await page.goto('/learn/how-mobile-networks-work'); const technical = page.getByRole('radio', { name: 'Technical' }).or(page.getByRole('button', { name: 'Technical' })).first(); await technical.click(); await expect(page.locator('.katex').first()).toBeAttached()
  await page.goto('/lab/assembly/bench'); await expect(page.locator('.cm-editor')).toBeVisible()
  await page.goto('/visualizations/circuit-board-model'); await expect(page.locator('main canvas')).toBeVisible({ timeout: 15_000 })
  await page.goto('/security/crypto'); await expect(page.locator('main h1')).toBeVisible()
})

test('nothing leaves the device while somebody learns', async ({ page, baseURL }) => {
  const others: string[] = []; page.on('request', (r) => { if (/^(https?|wss?):/.test(r.url()) && !r.url().startsWith(baseURL!)) others.push(r.url()) })
  for (const path of ['/', '/learn/how-dns-works', '/how-things-work/smartphone', '/lab/networking/arp-resolution', '/learn/tutor', '/learning/analytics', '/reference/glossary']) { await page.goto(path); await expect(page.locator('main h1').first()).toBeVisible(); await page.mouse.wheel(0, 4000); await page.waitForTimeout(250) }
  expect(others).toEqual([]); expect(await page.context().cookies()).toEqual([])
})

test('without 3D graphics a drawing takes the place of the model', async ({ page }) => {
  await page.addInitScript(() => { const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) { return kind.startsWith('webgl') ? null : (real as (...x: unknown[]) => unknown).call(this, kind, ...rest) } as typeof real })
  const model = page.getByRole('group', { name: /A processor, separated/ })
  await page.goto('/'); await expect(model.locator('svg').first()).toBeVisible(); await expect(model.locator('canvas')).toHaveCount(0)
  // The moving ground of the page needs the same graphics, and stays a still wash.
  await page.waitForTimeout(1500); await expect(page.locator('main section').first().locator('canvas')).toHaveCount(0)
})

test('leaving Explore from its end takes the 3D labels away without an error', async ({ page }) => {
  await page.goto('/explore'); await page.getByRole('heading', { name: 'Nothing here stands alone' }).scrollIntoViewIfNeeded(); await page.waitForTimeout(2500)
  await page.locator('main').getByRole('link', { name: 'The atlas' }).click(); await expect(page).toHaveURL(/\/atlas$/); await expect(page.locator('main h1')).toBeVisible(); await page.waitForTimeout(1200)
})

test('a page does without its decoration when that cannot be loaded', async ({ page }) => {
  await page.route(/assets\/(RippleGrid|ScrollReveal|SplitText|Waves|WebThreads|LineWaves)-.*\.js/, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: 'throw 0' }))
  await page.goto('/'); await expect(page.locator('main h1')).toBeVisible()
  await page.goto('/explore'); await expect(page.locator('main h1')).toHaveText('Explore'); await page.getByRole('heading', { name: 'Nothing here stands alone' }).scrollIntoViewIfNeeded(); await expect(page.getByRole('heading', { name: /Every device you own/ })).toBeAttached()
})

test('damaged data does not stop the app, and is not thrown away', async ({ page }) => {
  await page.goto('/about'); await page.evaluate(() => localStorage.setItem('substrate', '{"state":{"notes":[{'))
  await page.goto('/settings/data'); await expect(page.locator('main h1')).toBeVisible(); await expect(page.locator('main')).toContainText('Earlier data could not be read')
})

test('a note that is not saved yet survives closing and reloading', async ({ page }) => {
  const open = () => writeNote(page), box = page.getByRole('textbox', { name: 'Note' })
  await page.goto('/learn/how-dns-works'); await open(); await box.fill('Half a thought'); await page.keyboard.press('Escape'); await page.reload(); await open(); await expect(box).toHaveValue('Half a thought')
  await page.getByRole('button', { name: 'Save note' }).click(); await page.reload(); await open(); await expect(box).toHaveValue('')
})

// These two make the page complain on purpose, so they do without the rule that it has to stay calm.
plain('a part that cannot be loaded gives a clear message, and is noted without leaving the device', async ({ page }) => {
  await page.goto('/about'); await page.route(/assets\/Atlas-.*\.js/, (r) => r.abort())
  await page.goto('/atlas'); await expect(page.getByRole('heading', { level: 1, name: 'This page could not be shown' })).toBeVisible(); await expect(page.getByRole('button', { name: 'Reload the page' })).toBeVisible()
  await expect(page.locator('main')).not.toContainText(/\bat .*\.js|TypeError/)
  await page.goto('/settings/data'); const faults = page.locator('#faults, section:has(h2:text("If something goes wrong"))').first(); await expect(faults).toContainText('/atlas'); await faults.getByRole('button', { name: 'Clear it' }).click(); await expect(faults).toContainText('No fault has been noted')
})

test('a page is printed on white, without what floats above it, and the screen is as before', async ({ page }) => {
  await page.goto('/learn/how-dns-works'); await expect(page.locator('main h1')).toBeVisible(); const root = page.locator('html'); await expect(root).toHaveAttribute('data-theme', 'dark'); await page.emulateMedia({ media: 'print' })
  await page.evaluate(() => dispatchEvent(new Event('beforeprint'))); await expect(root).toHaveAttribute('data-theme', 'light'); await expect(page.locator('header[data-glass]')).toBeHidden(); expect(await page.locator('[data-glass=floating]:visible').count()).toBe(0)
  await page.evaluate(() => dispatchEvent(new Event('afterprint'))); await page.emulateMedia({ media: null }); await expect(root).toHaveAttribute('data-theme', 'dark')
})

plain.describe('without a connection', () => {
  plain.use({ serviceWorkers: 'allow' })
  plain('pages that were opened still work, and others say why they do not', async ({ page, context }) => {
    await page.goto('/'); await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await page.goto('/learn/how-dns-works'); await expect(page.locator('main h1')).toHaveText(/How a name is looked up/); await page.waitForTimeout(800)
    await context.setOffline(true)
    await page.goto('/learn/how-dns-works'); await expect(page.locator('main h1')).toHaveText(/How a name is looked up/)
    await page.goto('/security/crypto'); await expect(page.getByRole('heading', { level: 1, name: /not saved on this device/ })).toBeVisible()
  })
  plain('the words of a search stay in the browser, also after a reload', async ({ page, context }) => {
    await page.goto('/'); await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    // What the worker asks for is what reaches the server. The page itself is answered by the worker.
    const sent: string[] = []; context.on('request', (r) => { if (r.serviceWorker()) sent.push(new URL(r.url()).pathname + new URL(r.url()).search) })
    const answer = await page.goto('/search?q=my+private+words'); expect(answer!.fromServiceWorker()).toBe(true); await expect(page.locator('main input').first()).toHaveValue('my private words'); expect(new URL(page.url()).search).toBe('?q=my+private+words')
    await page.reload(); await page.goto('/learning/notes?note=1234'); expect(sent).toContain('/index.html'); expect(sent.filter((x) => /private|1234|\?/.test(x))).toEqual([])
  })
})
