<template>
  <!-- TODO 需要设置动态的max-width -->
  <div class="main-container" style="max-width: 2000px; min-width: 1250px">
    <div class="header">
      <layout-header></layout-header>
    </div>
    <div class="header-fixed" v-if="showFixedHeader">
      <layout-header :theme="'dark'"></layout-header>
    </div>
    <account></account>
  </div>
</template>

<script setup lang="ts">
import Account from './account/Account.vue'
import LayoutHeader from '@/components/LayoutHeader.vue'
import { onMounted, ref } from 'vue'

const showFixedHeader = ref(false)

const windowScrpllHandler = () => {
  const curScrollTop = window.scrollY
  if (curScrollTop <= 40) {
    showFixedHeader.value = false
  } else {
    showFixedHeader.value = true
  }
}

onMounted(() => {
  window.addEventListener('scroll', windowScrpllHandler)
})
</script>

<style>
body {
  background-color: #ededed !important;
}
</style>
<style lang="less" scoped>
.main-container {
  margin: 0px auto;
  background-color: #fff;
  min-height: calc(100vh);
  .header {
    margin: 0px auto;
    height: 180px;
    background-position: center;
    background-repeat: no-repeat;
    width: 100%;
    position: relative;
    background-image: url('../assets/banner_bg.png');
  }
  .header-fixed {
    position: fixed;
    width: 100%;
    background-color: #fff;
    top: 0px;
  }
}
</style>
