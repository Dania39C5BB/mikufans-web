<template>
  <!-- TODO 需要设置动态的max-width -->
  <div class="main-container" style="max-width: 2000px; min-width: 1250px">
    <div
      class="header"
      v-show="navActionStore.showHeader"
      :style="{
        'background-image': `url(${backgroundImage ? backgroundImage : getLocalImage('banner_bg.png')})`
      }"
    >
      <layout-header></layout-header>
    </div>
    <div
      class="header-fixed"
      v-if="(showFixedHeader && navActionStore.fixedHeader) || navActionStore.foceFixedHeader"
    >
      <layout-header :theme="'dark'"></layout-header>
    </div>
    <!-- 固定在顶部 -->
    <div
      class="category-fixed"
      v-show="navActionStore.fixedCategory && showFixedCategory"
      :style="{
        'max-width': homeStore.bodyMaxWidth + 'px',
        'min-width': homeStore.bodyMinWidth + 'px'
      }"
      @mouseover="lineCategoryMouseHandler(1)"
      @mouseout="lineCategoryMouseHandler(0)"
    >
      <div class="category-fixed-inner">
        <Category :show-type="1" :mouse-over="mouseOver" />
      </div>
    </div>
    <div
      class="body-container"
      :style="{
        'max-width': homeStore.bodyMaxWidth + 'px',
        'min-width': homeStore.bodyMinWidth + 'px'
      }"
    >
      <div class="category" v-show="navActionStore.showCategory">
        <Category :show-type="0" />
      </div>
      <div class="body-main">
        <router-view></router-view>
      </div>
    </div>
    <account></account>
  </div>
</template>

<script setup lang="ts">
import Account from '../account/Account.vue'
import LayoutHeader from '@/components/LayoutHeader.vue'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useHomeStore } from '@/stores/home'
import { useNavActionStore } from '@/stores/navAcrionStore'
import Category from './Category.vue'
import { mitter } from '@/eventbus/eventBus'
import { useCategoryStore } from '@/stores/category'
import { getLocalImage } from '@/utils/utilsFun'
const homeStore = useHomeStore()
const navActionStore = useNavActionStore()
const categoryStore = useCategoryStore()

const mouseOver = ref(false)
const lineCategoryMouseHandler = (type: number) => {
  // if (type == 1) {
  //   mouseOver.value = true
  // } else {
  //   mouseOver.value = false
  // }
  mouseOver.value = type == 1
}

const showFixedHeader = ref(false)
const showFixedCategory = ref(false)

onMounted(() => {
  window.addEventListener('scroll', windowScrpllHandler)
  window.addEventListener('resize', windowResizeHandler)
})

onUnmounted(() => {
  window.removeEventListener('scroll', windowScrpllHandler)
  window.removeEventListener('resize', windowResizeHandler)
})

const showFixedTopHandler = (curScrollTop: number) => {
  if (curScrollTop <= 40) {
    showFixedHeader.value = false
  } else {
    showFixedHeader.value = true
  }
  if (curScrollTop > 250) {
    showFixedCategory.value = true
  } else {
    showFixedCategory.value = false
  }
}

const windowScrpllHandler = () => {
  const curScrollTop = window.scrollY
  showFixedTopHandler(curScrollTop)
  mitter.emit('windowScroll', curScrollTop)
}

const windowResizeHandler = () => {
  mitter.emit('windowResize')
}

const backgroundImage = computed(() => {
  const background = categoryStore.currentPCategory?.background
  return background ? homeStore.sourcePath + background : null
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
    // background-image: url('@/assets/banner_bg.png');
  }
  .header-fixed {
    position: fixed;
    width: 100%;
    background-color: #fff;
    top: 0px;
    z-index: 1000;
  }
  .category-fixed {
    position: fixed;
    z-index: 1000;
    width: 100%;
    background-color: #fff;
    top: 64px;
    padding: 10px 150px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
    .category-fixed-inner {
      margin: 0px auto;
    }
  }
  .body-container {
    padding: 0px var(--bodyPadding);
    .category {
      margin-top: 20px;
    }
  }
}

@media screen and (max-width: 1500px) {
  .main-container {
    .body-container {
      padding: 0 60px;
    }
  }
}
</style>
