import { ref } from 'vue'
import { defineStore } from 'pinia'

// Explains why a router guard redirected the player. A guard sets `pending`;
// the router's afterEach promotes it to `current` for the page the player
// lands on, so any later navigation clears it. Shown as page content
// (RouteNotice) and as a document title prefix (App.vue), both of which work
// on an initial page load where a live region announcement would not.
export const useNoticeStore = defineStore('notice', () => {
  const pending = ref(null)
  const current = ref(null)

  function setPending(title, text) {
    pending.value = { title, text }
  }

  function promotePending() {
    current.value = pending.value
    pending.value = null
  }

  function hasPending() {
    return pending.value !== null
  }

  function discardPending() {
    pending.value = null
  }

  function clear() {
    current.value = null
  }

  return { current, setPending, promotePending, hasPending, discardPending, clear }
})
