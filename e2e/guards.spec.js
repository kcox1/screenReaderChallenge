import { test, expect, activate, expectAnnounced, expectNoA11yViolations, SITE_TITLE } from './support/helpers.js'

test.describe('route guards and notices', () => {
  test('protected page on first load redirects home with a notice in content and title', async ({ page }) => {
    await page.goto('manual-control')
    await expect(page).toHaveURL(/\/screenReaderChallenge\/$/)
    await expect(page).toHaveTitle(`Access denied: Home | ${SITE_TITLE}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Home')
    await expect(page.getByText('Access denied. Log in to continue.')).toBeAttached()
    await expectNoA11yViolations(page, '(access denied notice)')
  })

  test('/win without winning redirects to manual control with a notice', async ({ authedPage: page }) => {
    await page.goto('win')
    await expect(page).toHaveURL(/manual-control$/)
    await expect(page).toHaveTitle(`Launch not aborted: Manual Rocket Control | ${SITE_TITLE}`)
    await expect(page.getByText('Launch has not been aborted. Use manual control.')).toBeAttached()
    await expectNoA11yViolations(page, '(launch not aborted notice)')
  })

  test('in-app redirect announces the page title and notice', async ({ page }) => {
    await page.goto('about')
    // Navigate in-app to a protected route while logged out.
    await page.evaluate(() => {
      history.pushState({}, '', '/screenReaderChallenge/help')
      dispatchEvent(new PopStateEvent('popstate'))
    })
    await expect(page).toHaveTitle(`Access denied: Home | ${SITE_TITLE}`)
    await expectAnnounced(page, 'Home. Access denied. Log in to continue.')
  })

  test('notice clears on the next navigation', async ({ page }) => {
    await page.goto('manual-control')
    await expect(page.getByText('Access denied. Log in to continue.')).toBeAttached()
    await activate(page.getByRole('link', { name: 'About' }))
    await expect(page).toHaveTitle(`About Boss Evil | ${SITE_TITLE}`)
    await expect(page.getByText('Access denied. Log in to continue.')).toHaveCount(0)
  })

  test('unknown paths redirect to home', async ({ page }) => {
    await page.goto('no-such-page')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Home')
  })

  test('deep links load directly (404.html fallback)', async ({ page }) => {
    await page.goto('about')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('About Boss Evil')
  })
})
