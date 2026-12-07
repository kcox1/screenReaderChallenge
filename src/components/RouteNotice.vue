<script setup>
import { useNoticeStore } from '@/stores/notice'

const notice = useNoticeStore()
</script>

<template>
  <p v-if="notice.current">{{ notice.current.text }}</p>
</template>
