import { test as base, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { USERNAME, PASSWORD, ROCKET } from './answers.js'

export { expect }

// Every axe scan uses the same rule set. Any violation fails the test. Only
// add `disableRules` entries for a genuine axe false positive, with a comment
// explaining why; never to make a real issue go away.
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

export async function expectNoA11yViolations(page, state = '') {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  const report = results.violations.map((v) =>
    [
      `[${v.impact}] ${v.id}: ${v.help}`,
      ...v.nodes.map((n) => `    ${n.target.join(' ')}`),
      `    ${v.helpUrl}`,
    ].join('\n'))
  expect(report, `axe violations on ${page.url()} ${state}`.trim()).toEqual([])
}

// The global announcer live region (Announcer.vue), after the footer.
export const announcer = (page) => page.locator('footer ~ [aria-live="polite"]')
// The announcer queues messages (see AGENTS.md), so earlier ones may still be
// present. Check that a message is among them.
export const expectAnnounced = (page, text) => expect(announcer(page)).toContainText(text)
// The code-entry live region on Manual Control.
export const codeFeedback = (page) => page.locator('main [aria-live="polite"]')

export const SITE_TITLE = 'Evil Intranet'

// The whole UI is parked off-screen (.no-cheating), so mouse clicks can't
// reach it. Activate with the keyboard instead, as a screen reader user would.
export async function activate(locator) {
  await locator.focus()
  await locator.page().keyboard.press('Enter')
}

export async function logIn(page) {
  await page.goto('')
  await page.getByLabel('Username:').fill(USERNAME)
  await page.getByLabel('Password:').fill(PASSWORD)
  await activate(page.getByRole('button', { name: 'Log In' }))
  await expectAnnounced(page, 'Access granted!')
}

export async function pressColors(page, colors) {
  for (const c of colors) {
    await activate(page.getByRole('button', { name: new RegExp(`^${c}$`, 'i') }))
  }
}

export async function enterCode(page, { rocket = ROCKET, colors }) {
  await page.getByLabel('Select Rocket Model:').selectOption(rocket)
  await pressColors(page, colors)
  await activate(page.getByRole('button', { name: 'Execute Command' }))
}

export const test = base.extend({
  // A page that is already logged in (auth cookie set before first load).
  authedPage: async ({ page, context, baseURL }, use) => {
    await context.addCookies([{ name: 'evilAuthCookie', value: '1', url: baseURL }])
    await use(page)
  },
})
