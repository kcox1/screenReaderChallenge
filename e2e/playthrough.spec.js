import { ABORT, PREFIX } from './support/answers.js'
import { test, expect, activate, announcer, enterCode, expectNoA11yViolations, logIn, SITE_TITLE } from './support/helpers.js'

test('full game: log in, enter the abort code, win', async ({ page }) => {
  await logIn(page)

  await activate(page.getByRole('link', { name: 'Manual Control' }))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Manual Rocket Control')

  await enterCode(page, { colors: [...PREFIX, ABORT] })

  // The win page's h1 carries the outcome; no announcer message is made.
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toHaveText('Launch aborted. Rocket countdown halted at 2 seconds to launch.')
  await expect(page).toHaveTitle(`Launch Aborted | ${SITE_TITLE}`)
  await expect(page.locator('main')).toBeFocused()
  await expect(announcer(page)).toHaveText('Launch Aborted')
  await expectNoA11yViolations(page, '(win page)')
})

test('logout clears the won flag', async ({ page }) => {
  await logIn(page)
  await activate(page.getByRole('link', { name: 'Manual Control' }))
  await enterCode(page, { colors: [...PREFIX, ABORT] })
  await expect(page).toHaveURL(/\/win$/)

  await activate(page.getByRole('link', { name: 'Home' }))
  await activate(page.getByRole('button', { name: 'Logout' }))
  await logIn(page)
  await page.goto('win')
  await expect(page).toHaveURL(/manual-control$/)
})
