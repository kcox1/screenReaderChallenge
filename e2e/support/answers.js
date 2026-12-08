// Plaintext answers for the game. The app only stores saltedHash() values
// (see HomeView.vue and ManualControlView.vue); this file mirrors them. If a
// hash in the app changes, update the matching value here, or the login and
// playthrough tests will fail. Keeping these in plain text is deliberate: the
// obfuscation in the app discourages casual cheating, and the project doesn't
// need to hide answers from people reading the repo.
export const USERNAME = 'bossevil'
export const PASSWORD = 'kitty1987'

// The rocket on the launch pad (see Rocket Models) and its Code Book prefix.
export const ROCKET = 'omega'
export const PREFIX = ['red', 'red', 'blue']

// Command codes (Code Book). Only ABORT wins.
export const ABORT = 'green'
export const START_COUNTDOWN = 'red'
export const RELEASE_CLAMPS = 'blue'
