<template>
  <div class="home">
    <VideoUploader></VideoUploader>
  </div>
</template>

<script setup lang="ts">
import VideoUploader from './VideoUploader.vue'
import { useHomeStore } from '@/stores/home'
import { useRoute } from 'vue-router'

const route = useRoute()
const homeStore = useHomeStore()
</script>

<style lang="less" scoped></style>
