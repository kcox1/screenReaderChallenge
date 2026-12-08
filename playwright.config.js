import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

// Tests run against the production build (served by `vite preview`) so the
// `base` path and the 404.html deep-link fallback behave as they do on GitHub
// Pages. localhost is a secure context, which Web Crypto (answer hashing)
// needs.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    // Trailing slash matters: page.goto('about') resolves under the base path.
    baseURL: `http://localhost:${PORT}/screenReaderChallenge/`,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/screenReaderChallenge/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
