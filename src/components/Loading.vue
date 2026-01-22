<template>
  <div class="loading-container">
    <div class="loading" v-loading="loading"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick } from 'vue'
const props = defineProps<{
  loading: boolean
}>()
</script>

<style lang="less" scoped>
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  height: 100%;
  .loading {
    width: 100%;
    height: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
