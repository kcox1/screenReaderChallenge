import { ref } from 'vue'
import { defineStore } from 'pinia'

// How long messages stay in the live region after the most recent one is added.
const CLEAR_DELAY_MS = 5000

export const useMessagesStore = defineStore('messages', () => {
  const messages = ref([])
  let nextId = 0
  let clearTimer = null

  // Append rather than replace so no announcement is ever dropped. Because the
  // live region is aria-atomic, appending re-announces all current messages.
  // Each new message restarts the clear timer.
  function addMessage(text) {
    messages.value.push({ id: nextId++, text })
    if (clearTimer) clearTimeout(clearTimer)
    clearTimer = setTimeout(clearMessages, CLEAR_DELAY_MS)
  }

  function clearMessages() {
    if (clearTimer) {
      clearTimeout(clearTimer)
      clearTimer = null
    }
    messages.value = []
  }

  return { messages, addMessage, clearMessages }
})
