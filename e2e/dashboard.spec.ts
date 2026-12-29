import type { Page } from '@playwright/test'
import { expect, kept, test } from './help'

/** The command center with records of a learner. Everything it says is compared with them. */
const hour = 36e5
const learner = (page: Page) => page.addInitScript((hour) => {
  if (localStorage.getItem('substrate')) return; const now = Date.now(), all = ['intro', 'simple', 'fundamentals', 'inside', 'visual', 'deep', 'world', 'parts', 'system', 'security', 'takeaways', 'check', 'next']
  localStorage.setItem('substrate', JSON.stringify({ version: 7, state: { theme: 'dark', lessons: { 'how-dns-works': { at: 'inside', seen: all.slice(0, 4), updated: now - 2 * hour }, 'what-is-electricity': { at: 'next', seen: all, updated: now - 50 * hour, done: now - 50 * hour } }, topics: { 'electric-charge': 'done' }, history: [{ href: '/how-things-work/smartphone', title: 'Smartphone', type: 'device', at: now - hour }] } }))
  localStorage.setItem('substrate-learning', JSON.stringify({ version: 1, state: { profile: { name: 'Alex', started: now - 9e8 } } }))
}, hour)

test('somebody new is shown where to begin, and no empty lists', async ({ page }) => {
  await page.goto('/learning'); const main = page.locator('main'); await expect(main.getByRole('region', { name: 'Begin', exact: true })).toContainText('first lesson')
  for (const name of ['How it is going', 'Recent activity', 'Goals and dates']) await expect(main.getByRole('heading', { name })).toHaveCount(0)
  await main.getByRole('link', { name: 'Start with electricity' }).click(); await expect(page).toHaveURL('/learn/what-is-electricity'); await expect(page.locator('main h1')).toHaveText('What is electricity?')
})
test('it knows the lesson one is in, and leads to each of its parts', async ({ page }) => {
  await learner(page); await page.goto('/learning'); const on = page.getByRole('region', { name: 'Continue learning' }); await expect(page.locator('main')).toContainText('Alex'); await expect(on).toContainText('How a name is looked up'); await expect(on).toContainText('4 of 13 parts read'); await expect(on.locator('[data-seen=true]')).toHaveCount(4)
  await on.getByRole('link', { name: /^The fundamentals/ }).click(); await expect(page).toHaveURL('/learn/how-dns-works#fundamentals')
  // Whoever looked at another part goes on from there.
  await expect(page.locator('#fundamentals')).toBeInViewport(); await expect.poll(async () => (await kept(page, 'substrate')).lessons['how-dns-works'].at).toBe('fundamentals'); await page.goBack()
  await expect(on).toContainText('The fundamentals'); await on.getByRole('link', { name: 'Continue' }).click(); await expect(page).toHaveURL('/learn/how-dns-works#fundamentals')
})
test('one suggestion with a reason, and another when asked', async ({ page }) => {
  await learner(page); await page.goto('/learning'); const next = page.getByRole('region', { name: 'Recommended next' }), title = next.getByRole('heading'), first = await title.textContent(); expect(first).not.toBe('How a name is looked up'); await expect(next).toContainText(/From|Needed|Before|For/)
  await next.getByRole('button', { name: 'Another' }).click(); await expect(title).not.toHaveText(first!); const second = await title.textContent(); await next.getByRole('link').first().click(); await expect(page.locator('main h1')).toHaveText(second!)
})
test('numbers, domains and activity agree with the records', async ({ page }) => {
  await learner(page); await page.goto('/learning'); const main = page.locator('main'); await expect(main.getByRole('link', { name: '1 lesson finished' })).toBeVisible(); await expect(main.getByRole('link', { name: '2 domains explored' })).toBeVisible()
  await main.getByRole('button', { name: /Networking and internet/ }).click(); await expect(main.locator('#ground-networking').getByRole('link', { name: /How a name is looked up/ })).toBeVisible()
  await expect(main.getByRole('listitem').filter({ hasText: 'Finished a lesson' })).toContainText('What is electricity?'); await expect(main.getByRole('listitem').filter({ hasText: 'ExploredSmartphone' })).toBeVisible()
})
test('the question has a drawing that runs, and turns to another one', async ({ page }) => {
  await learner(page); await page.goto('/learning'); const part = page.locator('[data-part=discover]'); await part.scrollIntoViewIfNeeded(); await expect(part.locator('svg.art')).toBeVisible({ timeout: 15_000 }); const q = part.locator('p.voice'), first = await q.textContent(); await part.getByRole('button', { name: 'Another question' }).click(); await expect(q).not.toHaveText(first!)
  for (const link of await part.locator('p').last().getByRole('link').evaluateAll((l) => l.map((a) => a.getAttribute('href')!))) { await page.goto(link); await expect(page.locator('main h1'), link).not.toHaveText(/nothing/i) }
})
test('parts can be moved and hidden, stay so, and go back', async ({ page }) => {
  await learner(page); await page.goto('/learning'); const order = () => page.locator('main [data-part]').evaluateAll((l) => l.map((x) => x.getAttribute('data-part'))); await expect(page.locator('[data-part=plans]')).toBeAttached(); const before = await order(); expect(before).toEqual(['overview', 'discover', 'lab', 'activity', 'plans'])
  await page.getByRole('button', { name: 'Arrange' }).click(); const box = page.getByRole('dialog', { name: 'Arrange this page' }); await box.getByRole('button', { name: 'Move “Into the lab” up' }).click(); await box.getByRole('switch', { name: /Goals and dates/ }).click(); await page.keyboard.press('Escape')
  const now = ['overview', 'lab', 'discover', 'activity']; await expect.poll(order).toEqual(now); await kept(page, 'substrate-learning'); await page.reload(); await expect(page.locator('[data-part=lab]')).toBeVisible(); await expect.poll(order).toEqual(now)
  await page.getByRole('button', { name: 'Arrange' }).click(); await box.getByRole('button', { name: 'Back to the beginning' }).click(); await page.keyboard.press('Escape'); await expect.poll(order).toEqual(before)
})
