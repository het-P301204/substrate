import { readFile } from 'node:fs/promises'
import { expect, kept, test } from './help'

/** The journeys of a learner, in the order of the plan. Each begins with an empty browser. */
test('home, a domain, a lesson, both ways of explaining it', async ({ page }) => {
  await page.goto('/'); await expect(page.locator('h1')).toContainText('Understand')
  await page.goto('/explore'); await page.locator('main').getByRole('link', { name: 'Networking', exact: false }).first().click()
  await expect(page).toHaveURL(/\/explore\/networking/)
  await page.goto('/explore/networking?subject=addressing'); await page.locator('main').getByRole('link', { name: /Subnetting/ }).first().click()
  await page.goto('/learn/subnetting'); await expect(page.locator('h1')).toBeVisible()
  const text = () => page.locator('article').innerText(), before = await text()
  await page.getByRole('radio', { name: 'Technical' }).first().check({ force: true }); await expect.poll(async () => (await text()).length !== before.length).toBe(true)
  expect((await kept(page, 'substrate')).mode).toBe('technical')
})

test('a drawing reacts, steps and starts over', async ({ page }) => {
  await page.goto('/visualizations/dns-lookup'); const main = page.locator('main'); await expect(main.locator('svg').first()).toBeVisible()
  const state = () => main.innerText(), start = await state()
  await main.getByRole('button', { name: /next/i }).first().click(); await expect.poll(async () => (await state()) !== start).toBe(true)
  await main.getByRole('button', { name: 'Start the tour again' }).click(); await expect(main.getByRole('button', { name: 'Previous stop' })).toBeDisabled()
})

test('questions, finishing a lesson, and what follows from it', async ({ page }) => {
  await page.goto('/learn/subnetting'); const check = page.locator('[data-section=check]'); await check.scrollIntoViewIfNeeded()
  await check.locator('fieldset label').first().click(); await expect(check.locator('[data-state]').first()).toBeVisible()
  await page.getByRole('button', { name: 'Finish this lesson' }).click(); await expect(page.getByRole('button', { name: 'Lesson finished' })).toBeVisible()
  const main = await kept(page, 'substrate'), learning = await kept(page, 'substrate-learning'); expect(main.lessons.subnetting.done).toBeGreaterThan(0); expect(learning.cards.length).toBeGreaterThan(2)
  // Opening it again adds nothing twice.
  await page.reload(); await expect(page.getByRole('button', { name: 'Lesson finished' })).toBeVisible(); const again = await kept(page, 'substrate-learning'); expect(again.cards.length).toBe(learning.cards.length); expect(Object.keys((await kept(page, 'substrate')).lessons)).toEqual(['subnetting'])
  // Unfinished and finished once more: still no double cards.
  await page.getByRole('button', { name: 'Lesson finished' }).click(); await page.getByRole('button', { name: 'Finish this lesson' }).click(); expect((await kept(page, 'substrate-learning')).cards.length).toBe(learning.cards.length)
  await page.goto('/learning'); await expect(page.locator('main')).toContainText('Subnetting')
})

test('an experiment is worked through, reset, and stays finished', async ({ page }) => {
  await page.goto('/lab/networking/subnetting'); const main = page.locator('main'); await expect(main.getByText('Simulation').first()).toBeVisible()
  for (const box of await main.locator('input[type=checkbox]').all()) { if (await box.isEnabled() && !(await box.isChecked())) await box.check({ force: true }).catch(() => {}) }
  await page.getByRole('button', { name: 'Finish this experiment' }).click(); await expect(page.getByRole('button', { name: 'Experiment finished' })).toBeVisible()
  expect((await kept(page, 'substrate-lab')).runs.subnetting.done).toBeGreaterThan(0)
  await page.reload(); await expect(page.getByRole('button', { name: 'Experiment finished' })).toBeVisible()
})

test('a note, a bookmark and a goal', async ({ page }) => {
  await page.goto('/learn/how-dns-works'); await page.getByRole('button', { name: 'Save to library' }).click()
  await page.locator('header').getByRole('button', { name: 'Write a note' }).click(); await page.getByRole('textbox', { name: 'Note' }).fill('The root knows only the top.'); await page.getByRole('button', { name: 'Save note' }).click()
  const main = await kept(page, 'substrate'); expect(main.notes[0]).toMatchObject({ body: 'The root knows only the top.', about: { href: '/learn/how-dns-works' } }); expect(main.bookmarks[0].href).toBe('/learn/how-dns-works')
  await page.goto('/learning/notes'); await expect(page.locator('main')).toContainText('The root knows only the top.')
  await page.goto('/library/saved'); await expect(page.locator('main')).toContainText('How a name')
  await page.goto('/learning/goals'); await page.getByRole('button', { name: 'New goal' }).first().click(); await page.getByLabel('Name', { exact: true }).fill('Two lessons a week'); await page.getByRole('button', { name: 'Add the goal' }).click()
  await expect(page.locator('main')).toContainText('Two lessons a week'); expect((await kept(page, 'substrate-learning')).goals).toHaveLength(1)
})

test('the analytics show what was really done', async ({ page }) => {
  await page.goto('/learning/analytics'); await expect(page.locator('main')).toContainText('Lessons finished'); await expect(page.locator('dl').first()).toContainText('0')
  await page.goto('/learn/subnetting'); await page.getByRole('button', { name: 'Finish this lesson' }).click(); await page.waitForTimeout(500)
  await page.goto('/learning/analytics'); await expect(page.locator('dt', { hasText: 'Lessons finished' }).locator('xpath=following-sibling::dd')).toHaveText('1')
})

test('search finds, forgives a typo, and opens with the keyboard', async ({ page }) => {
  await page.goto('/explore'); await expect(page.locator('h1')).toBeVisible(); await page.keyboard.press('Control+k'); const box = page.getByRole('combobox', { name: 'Search everything' }); await box.fill('subnet')
  await expect(page.getByRole('dialog').getByRole('option').first()).toContainText(/subnet/i); await box.fill('trasnistor'); await page.getByRole('button', { name: /Search for .transistor/ }).click(); await expect(page.getByRole('dialog').getByRole('option').first()).toContainText(/transistor/i)
  await box.press('ArrowDown'); await box.press('ArrowUp'); await box.press('Enter'); await expect(page.locator('h1')).toContainText(/transistor/i)
})

test('from a device to a lesson about security', async ({ page }) => {
  await page.goto('/how-things-work'); await page.locator('main').getByRole('link', { name: /Smartwatch/ }).first().click(); await expect(page.locator('h1')).toContainText(/watch/i); await expect(page.locator('main svg').first()).toBeVisible()
  await page.goto('/explore/security'); await page.locator('main').getByRole('link').filter({ hasText: /cybersecurity/i }).first().click(); await expect(page.locator('h1')).toBeVisible()
  await page.goto('/learn/what-is-cybersecurity'); await expect(page.locator('[data-section=security]')).toBeAttached()
})

test('a copy of the data is complete and can be brought back', async ({ page }) => {
  await page.goto('/learn/subnetting'); await page.getByRole('button', { name: 'Finish this lesson' }).click(); await page.waitForTimeout(600)
  await page.goto('/learning/data'); const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a copy' }).click()]), path = await file.path(), copy = JSON.parse(await readFile(path, 'utf8'))
  expect(copy).toMatchObject({ format: 'substrate-backup', version: 1 }); expect(JSON.stringify(copy)).toContain('subnetting'); expect(JSON.stringify(copy)).not.toContain('substrate-tutor')
  await page.evaluate(() => localStorage.clear()); await page.goto('/learning/data'); await page.locator('input[type=file]').first().setInputFiles({ name: 'copy.json', mimeType: 'application/json', buffer: await readFile(path) })
  await page.getByRole('button', { name: /^Add it|Add to/ }).first().click(); await expect.poll(async () => !!(await kept(page, 'substrate')).lessons?.subnetting?.done).toBe(true)
})

test('a path keeps its order, and revision its dates', async ({ page }) => {
  await page.goto('/learning/tracks/networking-complete'); await page.getByRole('button', { name: 'Start this path' }).click(); await expect(page).toHaveURL(/learning\/paths\//)
  const order = async () => (await kept(page, 'substrate-learning')).paths[0].items.map((x: { ref: string }) => x.ref), first = await order(); await page.reload(); expect(await order()).toEqual(first)
  await page.goto('/learn/subnetting'); await page.getByRole('button', { name: 'Finish this lesson' }).click(); await page.goto('/learning/revision'); await page.getByRole('button', { name: /^Revise / }).first().click(); await page.getByRole('button', { name: 'Show the answer' }).click(); await page.getByRole('button', { name: /^Good/ }).click()
  const card = (await kept(page, 'substrate-learning')).cards.find((c: { history: unknown[] }) => c.history.length), tomorrow = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }); expect(card.schedule).toMatchObject({ due: tomorrow, interval: 1, reps: 1 })
})

test('themes, text size and other wishes stay', async ({ page }) => {
  await page.goto('/settings'); await expect(page).toHaveURL(/preferences/); await page.getByRole('radio', { name: 'Light' }).check({ force: true }); await page.getByRole('radio', { name: 'Larger' }).check({ force: true }); await page.waitForTimeout(600); await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light'); expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('18px')
})
