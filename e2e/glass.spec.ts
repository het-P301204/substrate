import { expect, test } from './help'

const pages = ['/', '/learn', '/explore', '/labs', '/learning', '/explore/networking', '/how-things-work/smartphone', '/learn/how-dns-works', '/visualizations/cpu-cycle', '/lab/networking', '/lab/networking/arp-resolution', '/atlas', '/learning/map', '/security', '/settings', '/learning/analytics']

/** A blurred surface sees only what lies inside the nearest thing around it that is drawn separately. Then sharp words shine through the glass, and no other test notices. */
test('nothing cuts a glass surface off from what lies behind it', async ({ page }) => {
  test.setTimeout(120_000); const cut: string[] = []
  for (const path of pages) {
    await page.goto(path); await expect(page.locator('main h1').first()).toBeVisible(); await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' })); await page.waitForTimeout(500)
    cut.push(...await page.evaluate((path) => [...document.querySelectorAll('[data-glass]')].filter((e) => /blur\((?!0)/.test(getComputedStyle(e).backdropFilter)).flatMap((e) => {
      for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) {
        // The top layer lies above everything, and `main` holds the whole page that its own surfaces lie on.
        if (p.matches('main, [popover], dialog') || e.matches('[popover], dialog')) return []
        const c = getComputedStyle(p), why = c.viewTransitionName !== 'none' ? 'view-transition-name' : c.filter !== 'none' ? 'filter' : /blur\((?!0)/.test(c.backdropFilter) ? 'glass' : +c.opacity < 1 ? 'opacity' : c.maskImage !== 'none' ? 'mask' : c.mixBlendMode !== 'normal' ? 'blend' : ''
        if (why) return [`${path}: ${e.tagName}.${e.className} inside ${p.tagName}.${p.className} (${why})`]
      }
      return []
    }), path))
  }
  expect(cut).toEqual([])
})
test('the header is clear at the top of a page, and glass once words pass below it', async ({ page }) => {
  await page.goto('/explore'); const header = page.locator('header[data-glass]'); await expect(header).toHaveCSS('backdrop-filter', /blur\(0px\)/)
  await page.evaluate(() => scrollTo({ top: 400, behavior: 'instant' })); await expect(header).toHaveCSS('backdrop-filter', /blur\((1|2)\dpx\)/)
})
