<script setup>
import { watchEffect } from "vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { useNoticeStore } from "@/stores/notice";
import Announcer from "@/components/Announcer.vue";
import { isDebug } from "@/debug";

const authStore = useAuthStore();
const route = useRoute();
const notice = useNoticeStore();

// Page title: "<Page> | Evil Control Panel", prefixed by any redirect notice
// (e.g. "Access denied: Home | Evil Control Panel"). Screen readers read the
// title on page load, so the prefix is heard immediately. Reactive, so it
// updates when the route changes or the notice is cleared.
const SITE_TITLE = "Evil Control Panel";
watchEffect(() => {
  const pageTitle = route.meta.title ? `${route.meta.title} | ${SITE_TITLE}` : SITE_TITLE;
  document.title = notice.current ? `${notice.current.title}: ${pageTitle}` : pageTitle;
});
</script>

<template>
  <div :class="{ 'no-cheating': !isDebug }">
    <a href="#main">Skip to main content</a>
    <header aria-label="header">
      <img src="@/assets/no-cheating.svg" alt="Boss Evil Logo" />
      <nav aria-label="primary navigation">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/about">About</RouterLink>
        <template v-if="authStore.isAuthenticated">
          <RouterLink to="/launch-control-dashboard"
            >Launch Control Dashboard</RouterLink
          >
          <RouterLink to="/manual-control">Manual Control</RouterLink>
          <RouterLink to="/rocket-models">Rocket Models</RouterLink>
          <RouterLink to="/code-book">Code Book</RouterLink>
          <RouterLink to="/help">Help</RouterLink>
        </template>
      </nav>
    </header>
    <main tabindex="-1" id="main">
      <RouterView />
    </main>
    <footer aria-label="footer">
      &copy; 2026 BossEvil Enterprises, a subsidiary of the Evil League of Evil Inc.
    </footer>
    <Announcer />
  </div>
</template>

<style scoped>
.no-cheating{
  position: absolute;
  left: -1000px;
  overflow: hidden;
  width: 0px;
  height: 0px;
  margin: -1px;
  padding: 0;
  border: 0;
  clip: rect(0 0 0 0);
  font-size: 0;
  line-height: 0;
}
</style>
