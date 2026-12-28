import { expect, test as base, type Page } from '@playwright/test'

/** Notes known by the project: they come from a library, and say nothing about this app. */
const known = [/THREE\.Clock/, /GPU stall due to ReadPixels/]
/** Every test fails when the page throws, writes an error, or is stopped by the content policy. */
export const test = base.extend<{ calm: void }>({
  calm: [async ({ page }, use) => {
    const trouble: string[] = []
    page.on('pageerror', (e) => trouble.push(`threw: ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error' && !known.some((k) => k.test(m.text()))) trouble.push(`said: ${m.text()}`) })
    await use(); expect(trouble, 'the page stayed calm').toEqual([])
  }, { auto: true }],
})
export { expect }
/** What is kept, read from the browser. Writing waits for a pause, so this waits too. */
export const kept = async (page: Page, name: 'substrate' | 'substrate-learning' | 'substrate-lab') => { await page.waitForTimeout(600); return page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{"state":{}}').state, name) }
export const wide = (page: Page) => page.evaluate(() => {
  const w = document.documentElement.clientWidth; if (document.documentElement.scrollWidth <= w + 1) return []
  return [...document.querySelectorAll('body *')].filter((e) => { const b = e.getBoundingClientRect(); if (b.right <= w + 1 || !b.width) return false; for (let q = e.parentElement; q; q = q.parentElement) if (['auto', 'scroll', 'hidden', 'clip'].includes(getComputedStyle(q).overflowX)) return false; return true }).slice(0, 3).map((e) => `${e.tagName}.${e.getAttribute('class')}`)
})
