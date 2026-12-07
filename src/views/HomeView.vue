<template>

  <h1 tabindex="-1">Home</h1>

  <RouteNotice v-if="!authStore.isAuthenticated" />

  <div v-if="!authStore.isAuthenticated">
    <h2 tabindex="-1" ref="loggedOutHeading">Authenticate to access the Evil Rocket Control System</h2>
    <p>
      <em>
        Reminder: Do not write passwords on sticky notes.
      </em>
    </p>

    <form @submit="($event) => login($event)">
      <p>
        <label for="username">Username:</label>
        <input type="text" id="username" v-model="username" />
      </p>
      <p>
        <label for="password">Password:</label>
        <input type="password" id="password" v-model="password" />
        <button type="button" @click="passwordHint">Forgot password?</button>
      </p>
      <p>
        <button type="submit">Log In</button>
      </p>
    </form>
  </div>

  <div v-else>
    <h2 tabindex="-1" ref="loggedInHeading">Welcome Boss Evil, let's do some evil today!</h2>

    <p>Select from the navigation above to execute your diabolical deeds.</p>

    <button @click="logout" type="button">Logout</button>
  </div>
</template>

<script setup>
import { useAuthStore } from "@/stores/auth";
import { ref, nextTick } from "vue";
import { useCookies } from "vue3-cookies";
import { useMessagesStore } from '@/stores/messages'
import { saltedHash } from '@/utils/hash'
import RouteNotice from '@/components/RouteNotice.vue'
import { useNoticeStore } from '@/stores/notice'

// saltedHash() of the lowercased username and password
const USERNAME_HASH = "516546de7d1b8146a0277bb7b032f8b22593dbfa64e75c49f6b50a71d80c16b8";
const PASSWORD_HASH = "aaa63ceeb465e576136721198d2007d45a5ba94e534368400ddd552c82c18eb2";

const messagesStore = useMessagesStore()

const { cookies } = useCookies();

const authStore = useAuthStore();
const username = ref("");
const password = ref("");

const loggedInHeading = ref();
const loggedOutHeading = ref();

function isValidUsername(value) {
  return saltedHash(value.toLowerCase()).then((hash) => hash === USERNAME_HASH);
}

async function login(e) {
  e.preventDefault();
  const [usernameOk, passwordHash] = await Promise.all([
    isValidUsername(username.value),
    saltedHash(password.value.toLowerCase()),
  ]);
  if (usernameOk && passwordHash === PASSWORD_HASH) {
    authStore.login();
    useNoticeStore().clear();
    cookies.set("evilAuthCookie", "1");
    clearLogin();
    messagesStore.addMessage("Access granted!");
    nextTick(() => {
      loggedInHeading.value?.focus();
    });
  } else {
    messagesStore.addMessage("Unauthorized Access: Violators will be hunted for sport!");
  }
}
function logout() {
  authStore.logout();
  cookies.set("evilAuthCookie", "0");
  clearLogin();
  messagesStore.addMessage("Logout successful. Have an evil day!");
  nextTick(() => {
    loggedOutHeading.value?.focus();
  });
}

function clearLogin() {
  username.value = "";
  password.value = "";
}

async function passwordHint() {
  if (await isValidUsername(username.value)) {
    messagesStore.addMessage("Your password hint is: your pet name plus the year BossEvil Enterprises was founded");
  } else {
    messagesStore.addMessage("Enter a valid username to receive a password hint");
  }
}
</script>
