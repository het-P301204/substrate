import { expect, kept, test } from './help'

test('timed: when the time is over, written answers are compared first and the result follows', async ({ page }) => {
  await page.clock.install()
  await page.goto('/learning/assessments?kind=domain&ref=networking&n=5&forms=short&mode=timed')
  await page.getByRole('button', { name: /^Start \d+ questions/ }).click()
  await page.getByLabel('Your answer, in a few sentences').fill('An address names an interface, and the mask says which part of it is the network.')
  await page.clock.runFor('02:00:00')
  await expect(page.getByRole('heading', { name: 'Compare your written answers' })).toBeVisible()
  const result = page.getByRole('button', { name: 'See the result' }); await expect(result).toBeDisabled()
  await page.getByRole('group', { name: /How well does yours match/ }).getByRole('button').first().click()
  await expect(result).toBeEnabled(); await result.click(); await expect(page).toHaveURL(/\/learning\/assessments\/[\w-]+$/)
  await page.clock.runFor(2000); const { attempts } = await kept(page, 'substrate-learning')
  expect(attempts).toHaveLength(1); expect(attempts[0].mode).toBe('timed'); expect(attempts[0].responses).toHaveLength(5)
})

test('practice: each answer is judged at once, and the attempt is kept with its score', async ({ page }) => {
  await page.goto('/learning/assessments?kind=domain&ref=digital-logic&n=5&forms=truefalse&mode=practice')
  await page.getByRole('button', { name: /^Start \d+ questions/ }).click()
  // Saying how sure you are is what checks the answer.
  const many = Number(/of (\d+)/.exec(await page.getByRole('heading', { name: /^Question 1 of/ }).innerText())![1])
  for (let i = 0; i < many; i++) {
    await page.getByRole('main').getByRole('radio').first().check()
    await page.getByRole('button', { name: 'Not sure' }).click(); const said = page.getByRole('group', { name: 'Result' }); await expect(said).toBeFocused(); await expect(said).toHaveText(/^(Right|Not right)\./)
    await page.getByRole('button', { name: i < many - 1 ? /^Next/ : /result/i }).click()
  }
  await expect(page).toHaveURL(/\/learning\/assessments\/[\w-]+$/); const { attempts } = await kept(page, 'substrate-learning')
  expect(attempts[0].responses).toHaveLength(many); await page.reload(); await expect(page.getByRole('main')).toContainText(/%/)
})
