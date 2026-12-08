import { USERNAME, PASSWORD } from './support/answers.js'
import { test, expect, activate, announcer, expectAnnounced, expectNoA11yViolations, logIn } from './support/helpers.js'

test.describe('login', () => {
  test('home page is accessible', async ({ page }) => {
    await page.goto('')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Home')
    await expectNoA11yViolations(page, '(logged out)')
  })

  test('wrong credentials are rejected', async ({ page }) => {
    await page.goto('')
    await page.getByLabel('Username:').fill(USERNAME)
    await page.getByLabel('Password:').fill('wrong')
    await activate(page.getByRole('button', { name: 'Log In' }))
    await expectAnnounced(page, 'Unauthorized Access: Violators will be hunted for sport!')
    await expect(page.getByLabel('Username:')).toBeAttached()
    await expectNoA11yViolations(page, '(after failed login)')
  })

  test('password hint needs a valid username', async ({ page }) => {
    await page.goto('')
    const hint = page.getByRole('button', { name: 'Forgot password?' })
    await activate(hint)
    await expectAnnounced(page, 'Enter a valid username to receive a password hint')
    await page.getByLabel('Username:').fill(USERNAME)
    await activate(hint)
    await expect(announcer(page)).toContainText('Your password hint is: your pet name plus the year BossEvil Enterprises was founded')
  })

  test('login is case-insensitive and focuses the welcome heading', async ({ page }) => {
    await page.goto('')
    await page.getByLabel('Username:').fill(USERNAME.toUpperCase())
    await page.getByLabel('Password:').fill(PASSWORD.toUpperCase())
    await activate(page.getByRole('button', { name: 'Log In' }))
    await expectAnnounced(page, 'Access granted!')
    await expect(page.getByRole('heading', { level: 2 })).toBeFocused()
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(/Welcome Boss Evil/)
    await expectNoA11yViolations(page, '(logged in)')
  })

  test('logout returns to the login form and focuses its heading', async ({ page }) => {
    await logIn(page)
    await activate(page.getByRole('button', { name: 'Logout' }))
    await expectAnnounced(page, 'Logout successful. Have an evil day!')
    await expect(page.getByRole('heading', { level: 2 })).toBeFocused()
    await expect(page.getByLabel('Username:')).toBeVisible()
  })

  test('login survives a refresh', async ({ page }) => {
    await logIn(page)
    await page.reload()
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible()
  })
})
