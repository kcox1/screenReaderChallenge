// Light obfuscation so answers aren't readable in the JS bundle. Not real
// security: the game runs entirely in the browser.
const SALT = 'boss-evil:'

export async function saltedHash(value) {
  const bytes = new TextEncoder().encode(SALT + value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}
