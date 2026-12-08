import { ROCKET, PREFIX, ABORT, START_COUNTDOWN, RELEASE_CLAMPS } from './support/answers.js'
import { test, expect, activate, expectAnnounced, codeFeedback, enterCode, pressColors, expectNoA11yViolations } from './support/helpers.js'

test.describe('manual control', () => {
  test.beforeEach(async ({ authedPage: page }) => {
    await page.goto('manual-control')
  })

  test('page is accessible', async ({ page }) => {
    await expectNoA11yViolations(page)
  })

  test('code feedback live region follows button presses and resets', async ({ page }) => {
    await expect(codeFeedback(page)).toHaveText('')
    await pressColors(page, ['blue', 'red'])
    await expect(codeFeedback(page)).toHaveText('code: blue red')
    await activate(page.getByRole('button', { name: 'Reset' }))
    await expect(codeFeedback(page)).toHaveText('')
  })

  test('wrong rocket', async ({ page }) => {
    await enterCode(page, { rocket: 'alpha', colors: [...PREFIX, ABORT] })
    await expectAnnounced(page, 'Selected rocket is not on launch pad. Code reset.')
    await expect(codeFeedback(page)).toHaveText('')
    await expectNoA11yViolations(page, '(wrong rocket message)')
  })

  test('no rocket selected', async ({ page }) => {
    await pressColors(page, [...PREFIX, ABORT])
    await activate(page.getByRole('button', { name: 'Execute Command' }))
    await expectAnnounced(page, 'Selected rocket is not on launch pad. Code reset.')
  })

  test('wrong code length', async ({ page }) => {
    await enterCode(page, { colors: PREFIX })
    await expectAnnounced(page, 'Error: invalid code length. Code reset.')
    await expect(codeFeedback(page)).toHaveText('')
  })

  test('wrong prefix', async ({ page }) => {
    await enterCode(page, { colors: ['green', 'green', 'green', ABORT] })
    await expectAnnounced(page, 'Error: Code invalid for rocket currently on launch pad. Code reset.')
  })

  test('start countdown command is rejected', async ({ page }) => {
    await enterCode(page, { colors: [...PREFIX, START_COUNTDOWN] })
    await expectAnnounced(page, 'Error: Launch Countdown already in progress. Code reset.')
  })

  test('release docking clamps command is rejected', async ({ page }) => {
    await enterCode(page, { colors: [...PREFIX, RELEASE_CLAMPS] })
    await expectAnnounced(page, 'Error: Docking clamps may not be released while countdown is in progress. Code reset.')
  })

  test('selected rocket survives a failed attempt', async ({ page }) => {
    await enterCode(page, { colors: [...PREFIX, START_COUNTDOWN] })
    await expect(page.getByLabel('Select Rocket Model:')).toHaveValue(ROCKET)
  })
})
