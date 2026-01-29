<template>
  <!--  :style="{
        'background-image': `url(${backgroundImage ? backgroundImage : getLocalImage('banner_bg.png')})`
      }" -->
  <!-- TODO 需要设置动态的max-width -->
  <div class="main-container" style="max-width: 2000px; min-width: 1250px">
    <div class="header" v-show="navActionStore.showHeader">
      <layout-header :hotSearchList="hotSearchList"></layout-header>
      <header>
        <!-- 动画效果头图，文件资源版权归bilibili官方所有，本项目仅用作学习，无商业用途！ -->
        <div class="view">
          <img src="@/assets/bilibili/bilibili-winter-view-1.jpg" class="morning" alt="" />
          <img src="@/assets/bilibili/bilibili-winter-view-2.jpg" class="afternoon" alt="" />
          <video autoplay loop muted class="evening">
            <source src="@/assets/bilibili/bilibili-winter-view-3.webm" type="video/webm" />
          </video>
          <img
            src="@/assets/bilibili/bilibili-winter-view-3-snow.png"
            class="window-cover"
            alt=""
          />
        </div>
        <div class="tree">
          <img src="@/assets/bilibili/bilibili-winter-tree-1.png" class="morning" alt="" />
          <img src="@/assets/bilibili/bilibili-winter-tree-2.png" class="afternoon" alt="" />
          <img src="@/assets/bilibili/bilibili-winter-tree-3.png" class="evening" alt="" />
        </div>
        <!-- <div class="header-banner__inner">
          <div class="logo-box">
            <img src="~assets/img/teriteri-white.png" alt="" />
          </div>
        </div> -->
        <div class="taper-line"></div>
      </header>
    </div>
    <div
      class="header-fixed"
      v-if="(showFixedHeader && navActionStore.fixedHeader) || navActionStore.foceFixedHeader"
    >
      <layout-header :theme="'dark'" :hotSearchList="hotSearchList"></layout-header>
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
    <!-- <account></account> -->
  </div>
</template>

<script setup lang="ts">
import LayoutHeader from '@/components/LayoutHeader.vue'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useHomeStore } from '@/stores/home'
import { useNavActionStore } from '@/stores/navAcrionStore'
import Category from './Category.vue'
import { mitter } from '@/eventbus/eventBus'
import { useCategoryStore } from '@/stores/category'
import { getLocalImage } from '@/utils/utilsFun'
import { getHotKeyWord } from '@/services/api/home'
import { getNoReadCount } from '@/services/api/message'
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
  initHeader()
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

const hotSearchList = ref<string[]>([
  '搜索热词',
  '搜索热词',
  '搜索热词',
  '搜索热词',
  '搜索热词',
  '搜索热词'
])
//获取当天的搜索热词
const getSearchHotKeyWordTop = async () => {
  const res = await getHotKeyWord()
  hotSearchList.value = res.data
}
getSearchHotKeyWordTop()

const loadNoReadCount = async () => {
  const res = await getNoReadCount()
  //未登录的情况下
  if (homeStore.userInfo && Object.keys(homeStore.userInfo).length == 0) {
    return
  }
  //登录的情况下保存未读消息数量
  homeStore.saveMessageNoReadCount(res.data)
}

watch(
  () => homeStore.userInfo,
  (newVal, oldVal) => {
    if (newVal) {
      loadNoReadCount()
    }
  },
  { immediate: true, deep: true }
)

// 初始化头图效果
const initHeader = () => {
  let startingPoint: any
  let isMoving = false
  const header = document.querySelector('header') as HTMLElement
  const handleMouseMove = (e: any) => {
    const headerRect = header.getBoundingClientRect() // 动态获取header的位置
    if (
      e.clientX >= headerRect.left &&
      e.clientX <= headerRect.right &&
      e.clientY >= headerRect.top &&
      e.clientY <= headerRect.bottom
    ) {
      // 当鼠标进入头图范围就开始动态效果
      if (!isMoving) {
        startingPoint = e.clientX
        header.classList.add('moving')
        isMoving = true
      }
      let percentage = (e.clientX - startingPoint) / window.outerWidth + 0.5
      header.style.setProperty('--percentage', percentage as any)
    } else {
      // 鼠标移出头图范围，效果复原
      if (isMoving) {
        header.classList.remove('moving')
        header.style.setProperty('--percentage', 0.5 as any)
        isMoving = false
      }
    }
  }

  const handleMouseOut = (e: any) => {
    if (e.relatedTarget === null) {
      // 鼠标离开窗口时，头图回到原位
      header.classList.remove('moving')
      header.style.setProperty('--percentage', 0.5 as any)
      isMoving = false
    }
  }

  // 监听窗口鼠标移动事件，触发头图转变效果
  document.addEventListener('mousemove', handleMouseMove)
  // 检测鼠标是否离开窗口
  document.addEventListener('mouseout', handleMouseOut)
}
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
    height: auto;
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
    z-index: 10001;
    .header-bar {
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
      background-color: #fff;
    }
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
      margin: 10px auto;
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
header {
  position: relative;
  z-index: 0;
  display: flex;
  -ms-flex-pack: center;
  justify-content: center;
  margin: 0 auto;
  min-width: 1000px;
  min-height: 155px;
  height: 9.375vw;
  max-height: 240px;
  background-color: #e3e5e7;
  background-position: center 0;
  background-size: cover;
  background-repeat: no-repeat;
  overflow: hidden;
  --percentage: 0.5;
}
header .view,
header .tree {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}
header .view img,
header .view video,
header .tree img {
  position: absolute;
  display: block;
  width: 120%;
  height: 100%;
  object-fit: cover;
}
header .morning {
  z-index: 20;
  opacity: calc(1 - (var(--percentage) - 0.25) / 0.25);
}

header .afternoon {
  z-index: 10;
  opacity: calc(1 - (var(--percentage) - 0.5) / 0.5);
}

header .view {
  transform: translatex(calc(var(--percentage) * 100px));
}

header .tree {
  transform: translatex(calc(var(--percentage) * 50px));
  filter: blur(3px);
}

header .view,
header .tree,
header .morning,
header .afternoon {
  transition: 0.2s all ease-in;
}

header.moving .view,
header.moving .tree,
header.moving .morning,
header.moving .afternoon {
  transition: none;
}

header .window-cover {
  opacity: calc((var(--percentage) - 0.9) / 0.1);
}

.taper-line {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  width: 100%;
  height: 100px;
  background: linear-gradient(rgba(0, 0, 0, 0.4), transparent);
  pointer-events: none;
}
</style>
