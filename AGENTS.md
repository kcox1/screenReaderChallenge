# Screen Reader Challenge - Project Architecture

## High-Level Purpose

A **gamified screen reader training application**. Players use a screen reader (VoiceOver) to log in to Boss Evil's intranet and stop a rocket launch by entering a color code, without being able to see the screen.

**Accessibility is the top priority.** Players learn screen reader habits from this app, so it must model correct patterns (focus management, live regions, headings, page titles). Treat accessibility regressions as bugs.

## Tech Stack

- **Vue 3** (`<script setup>`), **Vue Router**, **Pinia**, **vue3-cookies**
- **Vite** build; deployed to **GitHub Pages** by `.github/workflows/deploy.yml` on every push to `main`
- Node 22 (`package.json` engines `^22.12.0`, `.nvmrc`, CI `node-version`)
- **Playwright** + **@axe-core/playwright** e2e tests (`e2e/`), **Husky** `pre-push` hook
- ESLint 9 flat config (`eslint.config.mjs`: `@eslint/js` recommended + `eslint-plugin-vue` essential). `npm run lint` auto-fixes.

## Structure

```
src/
├── App.vue              Layout: skip link, header/nav, main, footer, <Announcer>; page title
├── main.js              App setup; adds body.debug class in debug mode
├── debug.js             isDebug flag (from the evilDebug cookie)
├── router/index.js      Routes, auth/win guards, redirect notices, route announcement + focus
├── stores/auth.js       Login state (restored from cookie) and won flag
├── stores/messages.js   Announcer messages with 5s auto-clear
├── stores/notice.js     Redirect notice (why a guard sent the player here)
├── utils/hash.js        saltedHash() for answer checks
├── components/
│   ├── Announcer.vue    Global polite live region
│   ├── Expandable.vue   Disclosure button (aria-expanded)
│   └── RouteNotice.vue  Shows the current redirect notice (after the h1)
└── views/               One component per route (below)
```

## Tests and Gates

- `e2e/*.spec.js` cover the full game and the accessibility patterns below: login/logout, route guards and notices, navigation (title, `<h1>`, focus on `<main>`, announcement), every Manual Control failure message, and the winning playthrough. `npm run test:e2e` builds the app and runs it against `vite preview` on port 4173, so the production `base` path and `404.html` fallback are exercised.
- **axe-core runs inside the specs**, on every page and on states such as error messages, expanded Code Book sections and the win page. `expectNoA11yViolations()` (`e2e/support/helpers.js`) fails on any violation (WCAG 2.0 to 2.2 A/AA plus best-practice). Treat a failure as a real a11y regression; only disable a rule for a genuine axe false positive, with a comment saying why. Axe can't judge VoiceOver behavior, so manual VoiceOver testing is still needed.
- **The UI is off-screen, so mouse clicks can't reach it.** Tests activate controls with the keyboard (`activate()`: focus, then Enter), which is also how a screen reader user operates them. Text at `font-size: 0` counts as hidden to Playwright, so use `toBeAttached()` or text matchers rather than `toBeVisible()`.
- The announcer queues messages (see below), so earlier ones may still be present: assert with `expectAnnounced()` (contains), not exact text. The 5-second auto-clear is deliberately untested.
- **Plaintext answers live in `e2e/support/answers.js`** and mirror the hashes in `HomeView.vue` and `ManualControlView.vue`. If you change an answer or its hash, update both. This is deliberate: the app's obfuscation only discourages casual cheating.
- **Gates:** a Husky `pre-push` hook runs `npm run lint:check` and `npm run test:e2e`. `.github/workflows/e2e.yml` runs the same checks in CI (pull requests, non-`main` pushes, and as the first job of `deploy.yml`, which `needs` it). The hook can be skipped with `--no-verify`; CI cannot. The `e2e` check should be marked required in the `main` branch protection rules (a repo setting).
- `npm run lint` auto-fixes; use `npm run lint:check` to only report.

## Routes and Game Flow

| Route | View | Access | Purpose |
|---|---|---|---|
| `/` | HomeView | Public | Login form, password hint button, logout |
| `/about` | AboutView | Public | "About Boss Evil": holds the password clue |
| `/launch-control-dashboard` | LaunchControlView | Login | "Down for maintenance", points to manual control |
| `/manual-control` | ManualControlView | Login | **Main gameplay**: pick a rocket, enter a 4-color code |
| `/code-book` | CodeBookView | Login | Code prefixes per rocket and command codes (Expandable sections) |
| `/rocket-models` | RocketModelsView | Login | Background on each rocket; reveals which is on the launch pad |
| `/help` | HelpView | Login | Instructions for the authenticated pages |
| `/win` | WinView | Login + won | Victory page |

Unknown paths redirect to `/`.

1. **Login.** The username is Boss Evil's name. The password hint (Home's "Forgot password?" button) says it is his pet's name plus the year BossEvil Enterprises was founded; both are on the About page.
2. **Find the code.** Rocket Models says which rocket is on the launch pad. Code Book gives that rocket's 3-color prefix and the 1-color command code for "Abort Launch".
3. **Manual Control.** Select the rocket, press the 4 color buttons, then Execute. Wrong rocket, wrong length, wrong prefix, and the other two command codes each produce a specific announcer message and reset the code.
4. **Win.** The correct code sets the won flag and navigates immediately to `/win`.

## Answer Checking (Light Obfuscation)

Credentials and the abort code are stored only as `saltedHash()` values (SHA-256 of `"boss-evil:" + value`, via Web Crypto) so answers aren't readable in the JS bundle. This is **deliberately not real security**: the goal is to discourage casual cheating, not stop determined players. Keep anti-cheat measures simple.

- Login (`HomeView.vue`): lowercased username and password are hashed and compared.
- Abort code (`ManualControlView.vue`): hashes of `"rocket"`, `"rocket:c1,c2,c3"` (prefix) and `"rocket:c1,c2,c3,c4"` (full code). The two wrong-command messages are looked up by full-code hash so the winning color can't be deduced by elimination.
- Generate a new hash: `printf '%s' 'boss-evil:value' | shasum -a 256`
- Web Crypto requires a secure context (HTTPS or `localhost`).

## Auth and Guards

- Login sets the `evilAuthCookie=1` cookie; `stores/auth.js` reads it when the store is created, so guards see the right state on the first navigation (including refreshes).
- `router.beforeEach`: routes with `meta.requiresAuth` redirect logged-out users to Home ("Access denied"). `/win` also has `meta.requiresWin` and redirects to Manual Control unless the won flag is set ("Launch not aborted").
- **Redirect notices** (`redirectWithNotice` in the router, `stores/notice.js`, `RouteNotice.vue`): the reason is shown on the destination page right after its `<h1>` and as a title prefix (`"Access denied: Home | Evil Intranet"`), because screen readers read the title on page load but don't announce a live region that is created with text already in it. For in-app redirects, `afterEach` also announces the notice after the page title (e.g. "Home. Access denied. Log in to continue."). The notice clears on the next navigation, and on login.
  - A guard redirect to the page you're already on ends as a "duplicated" navigation failure; `afterEach` still shows its notice. Any other failure discards it.
  - A new redirect target needs `<RouteNotice />` after its `<h1>`.
- The won flag is in memory only (refreshing `/win` sends you back to Manual Control). Logout clears it.

## Accessibility Patterns

- **Everything is visually hidden** by the `.no-cheating` class in `App.vue` (off-screen, clipped). Sighted players see only the background image. This is intentional.
- **Placeholder images** all use `src/assets/no-cheating.svg` (a full-page "No Cheating" sign) with descriptive `alt` text written as if the image were real.
- **SPA route announcement and focus** are centralized in `router.afterEach`. After an in-app page change it:
  1. clears the announcer's messages, so the previous page's aren't re-read,
  2. moves focus to `<main>` (`tabindex="-1"`), so keyboard users start at the page content,
  3. after `ANNOUNCE_DELAY_MS` (300ms), announces the page's `meta.title`, plus any redirect notice, through the announcer.

  Focusing the `<h1>` directly was sometimes not announced, and Safari VoiceOver drops a live-region update made at the same moment as a focus move; hence the delay. Focus goes to `<main>` rather than the heading so the title isn't read twice. A newer page change cancels a pending announcement. It skips the initial page load, failed navigations, and hash-only changes (the skip link); a guard redirect back to the current page announces only its notice, with no focus move. Views must not focus their own headings on mount. HomeView additionally focuses its `<h2>` after login/logout.
- **Page titles**: a `watchEffect` in `App.vue` sets `document.title` to `"<meta.title> | Evil Intranet"`, prefixed by any redirect notice. Keep `meta.title` in sync with the view's `<h1>`: it's also what's announced on navigation.
- **Announcer** (`Announcer.vue` + `stores/messages.js`): one global `aria-live="polite" aria-atomic="true"` region. Screen readers don't reliably handle several live-region updates in quick succession: later ones can replace earlier ones before they're spoken. So messages are queued: each new message is appended (never replacing the others) and restarts a 5-second timer that clears them all, and because the region is atomic, every queued message is re-announced together. Hearing a message twice is an accepted trade-off for never losing important information; the accessibility vendor reviewed this design and preferred it to dropping messages. Don't "fix" it by replacing the message text. A page change clears the queue (see route announcement above): queued messages are about the page being left, and hearing them on the new page would be confusing. Use `useMessagesStore().addMessage(text)`.
- **Don't announce right before navigating.** The page change clears the announcer and moves focus, so the message would be dropped or cut off. Put the outcome in the destination's `<h1>` instead (see WinView).
- **Code entry feedback** (`ManualControlView.vue`): a separate polite, atomic live region after the color buttons shows `code: blue red …`. It's bound to the entered sequence (cleared by Reset or Execute), not the announcer, so it doesn't time out.
- Skip link (`#main`), labelled form fields, `aria-expanded` disclosures, `aria-labelledby` sections.

## Debug Mode

For manual testing, set a cookie and reload to show the hidden UI without the background image (images shrink to 100×100):

```js
document.cookie = "evilDebug=1; path=/"          // enable
document.cookie = "evilDebug=; path=/; max-age=0" // disable
```

## Deployment and URLs

- `vite.config.js` sets `base: '/screenReaderChallenge/'`, which must match the GitHub Pages path (the repo name). The router uses it via `import.meta.env.BASE_URL`. Update it if the repo is renamed or a custom domain is added.
- The build copies `dist/index.html` to `dist/404.html` so GitHub Pages boots the SPA for deep links (refresh, bookmarks).
- Local dev runs at `http://localhost:5173/screenReaderChallenge/`.

## Known Open Issues

- Code Book Expandable buttons lack `aria-controls`.
