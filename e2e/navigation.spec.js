import { test, expect, activate, announcer, expectNoA11yViolations, logIn, SITE_TITLE } from './support/helpers.js'

// Link text, title, and h1 (which must match; see AGENTS.md).
const PAGES = [
  { link: 'About', title: 'About Boss Evil' },
  { link: 'Launch Control Dashboard', title: 'Launch Control Dashboard' },
  { link: 'Manual Control', title: 'Manual Rocket Control' },
  { link: 'Rocket Models', title: 'Rocket Model Guide' },
  { link: 'Code Book', title: 'Code Book' },
  { link: 'Help', title: 'Evil Help' },
]

test.describe('navigation', () => {
  for (const { link, title } of PAGES) {
    test(`${link}: title, h1, focus, announcement, a11y`, async ({ page }) => {
      await logIn(page)
      await activate(page.getByRole('navigation', { name: 'primary navigation' }).getByRole('link', { name: link, exact: true }))
      await expect(page).toHaveTitle(`${title} | ${SITE_TITLE}`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
      await expect(page.locator('main')).toBeFocused()
      await expect(announcer(page)).toHaveText(title)
      await expectNoA11yViolations(page)
    })
  }

  test('previous page messages are not carried to the next page', async ({ page }) => {
    await logIn(page) // leaves "Access granted!" in the announcer
    await activate(page.getByRole('link', { name: 'Help' }))
    await expect(announcer(page)).toHaveText('Evil Help')
  })

  test('skip link moves to main without announcing', async ({ authedPage: page }) => {
    await page.goto('about')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
    await expect(announcer(page)).toHaveText('')
  })

  test('code book sections toggle aria-expanded', async ({ authedPage: page }) => {
    await page.goto('code-book')
    const abort = page.getByRole('button', { name: 'Abort Launch' })
    await expect(abort).toHaveAttribute('aria-expanded', 'false')
    await activate(abort)
    await expect(abort).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('Command code: green')).toBeAttached()
    for (const name of ['Alpha Rocket', 'Beta Rocket', 'Omega Rocket', 'Delta Rocket', 'Start Launch Countdown', 'Release Docking Clamps']) {
      await activate(page.getByRole('button', { name }))
    }
    await expectNoA11yViolations(page, '(all sections expanded)')
  })

  test('logged-out nav hides authenticated links', async ({ page }) => {
    await page.goto('')
    const nav = page.getByRole('navigation', { name: 'primary navigation' })
    await expect(nav.getByRole('link')).toHaveText(['Home', 'About'])
  })
})
