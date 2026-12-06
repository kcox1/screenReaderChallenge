import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { useCookies } from 'vue3-cookies'

export const useAuthStore = defineStore('auth', () => {
  const { cookies } = useCookies();
  // Restore login from the cookie at store creation so the router guard
  // sees the correct state on the very first navigation (e.g. a page refresh).
  const auth = ref(cookies.get('evilAuthCookie') === '1');
  const isAuthenticated = computed(() => auth.value);
  // Set only when the correct abort code is entered; gates the win page.
  // Kept in memory, so it resets on page refresh.
  const won = ref(false);
  const hasWon = computed(() => won.value);
  function login() {
    auth.value = true;
  }
  function logout() {
    auth.value = false;
    won.value = false;
  }
  function markWon() {
    won.value = true;
  }

  return { login, logout, isAuthenticated, hasWon, markWon }
})
