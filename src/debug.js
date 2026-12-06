import { useCookies } from 'vue3-cookies'

// Debug mode for manual testing: shows the normally hidden UI and drops the
// background image. Enable from the browser console, then reload:
//   document.cookie = "evilDebug=1; path=/"
// Disable:
//   document.cookie = "evilDebug=; path=/; max-age=0"
export const isDebug = useCookies().cookies.get('evilDebug') === '1'
