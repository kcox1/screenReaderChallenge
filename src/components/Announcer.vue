<script setup>
import { useMessagesStore } from '@/stores/messages'

const store = useMessagesStore()
</script>

<template>
  <div aria-live="polite" aria-atomic="true">
    <div v-for="message in store.messages" :key="message.id">
      {{ message.text }}
    </div>
  </div>
</template>
