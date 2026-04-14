<template>
  <!-- <div class="main__layout"> -->
  <div class="recommended-container">
    <div class="container">
      <!-- 轮播图 -->
      <div class="recommended-swipe">
        <div class="recommended-swipe-core">
          <!-- 骨架屏 -->
          <div class="recommended-swipe-shim">
            <div class="video-card" v-for="index in 2" :key="index">
              <div class="video-card__skeleton">
                <div class="video-card__skeleton--cover"></div>
                <div class="video-card__skeleton--info">
                  <div class="video-card__skeleton--right">
                    <p class="video-card__skeleton--text"></p>
                    <p class="video-card__skeleton--text short"></p>
                    <p class="video-card__skeleton--light"></p>
                  </div>
                </div>
              </div>
            </div>
            <div class="shim-card"></div>
            <div class="shim-card"></div>
          </div>
          <!-- 轮播图主体 -->
          <div class="recommended-swipe-body">
            <div class="carousel-area">
              <img src="@/assets/uhome-bg/10.png" />
            </div>
          </div>
        </div>
      </div>
      <!-- 随机推荐 -->
      <div
        class="feed-card"
        v-for="index in loadingRandom ? 6 : commendVideoList.length"
        :key="index"
      >
        <div class="video-card">
          <!-- 骨架屏 -->
          <div class="video-card__skeleton" :class="loadingRandom ? 'loading_animation' : 'hide'">
            <div class="video-card__skeleton--cover"></div>
            <div class="video-card__skeleton--info">
              <div class="video-card__skeleton--right">
                <p class="video-card__skeleton--text"></p>
                <p class="video-card__skeleton--text short"></p>
                <p class="video-card__skeleton--light"></p>
              </div>
            </div>
          </div>
          <!-- 实体内容 -->
          <div class="video-list" v-if="!loadingRandom && commendVideoList[index - 1]">
            <VideoItem :data="commendVideoList[index - 1]" />
          </div>
        </div>
      </div>
    </div>
    <div class="add-container">
      <div class="video-card" v-for="(item, index) in cumulativeVideos.list" :key="index">
        <!-- 骨架屏 -->
        <div class="video-card__skeleton loading_animation hide">
          <div class="video-card__skeleton--cover"></div>
          <div class="video-card__skeleton--info">
            <div class="video-card__skeleton--right">
              <p class="video-card__skeleton--text"></p>
              <p class="video-card__skeleton--text short"></p>
              <p class="video-card__skeleton--light"></p>
            </div>
          </div>
        </div>
        <!-- 实体内容 -->
        <VideoItem :data="item"></VideoItem>
      </div>
      <!-- 骨架屏 -->
      <div
        class="video-card"
        v-for="index in 10"
        :key="index"
        :style="hasMore ? '' : 'display: none;'"
      >
        <div class="video-card__skeleton loading_animation">
          <div class="video-card__skeleton--cover"></div>
          <div class="video-card__skeleton--info">
            <div class="video-card__skeleton--right">
              <p class="video-card__skeleton--text"></p>
              <p class="video-card__skeleton--text short"></p>
              <p class="video-card__skeleton--light"></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- </div> -->
  <!-- <VideoList></VideoList> -->
</template>

<script setup lang="ts">
import VideoList from '../videoList/VideoList.vue'
import { onMounted, onUnmounted, ref } from 'vue'
import { useHomeStore } from '@/stores/home'
import { mitter } from '@/eventbus/eventBus'
import {
  loadVideoListHttpRequest,
  recommendVideoHttpRequest,
  type VideoInfo
} from '@/services/api/home'
import VideoItem from '@/components/VideoItem.vue'
import { useNavActionStore } from '@/stores/navAcrionStore'
import type { PaginationResponse } from '@/services/types/common'

//是否正在随机推荐视频 控制骨架屏
const loadingRandom = ref(true)

const navActionStore = useNavActionStore()
const homeStore = useHomeStore()

const carouselWidth = ref<number>(0)
// 左边的轮播图列表
const carouselVideoList = ref<VideoInfo[]>([])
//推荐视频列表
const commendVideoList = ref<VideoInfo[]>([])

//获取首页推荐视频列表
const loadRecommendVideo = async () => {
  const res = await recommendVideoHttpRequest()
  if (!res.data) {
    return
  }
  const allVideoList = res.data
  commendVideoList.value = allVideoList
  loadingRandom.value = false
  console.log(commendVideoList.value)
  //默认展示 5个其余的在右边显示
  // if (allVideoList.length > homeStore.carouseMaxCount) {
  //   console.log('条件')
  //   carouselVideoList.value = allVideoList.slice(0, homeStore.carouseMaxCount)
  //   //homeStore.carouseMaxCount +6 最多让他展示6个
  //   commendVideoList.value = allVideoList.slice(
  //     homeStore.carouseMaxCount,
  //     homeStore.carouseMaxCount + 6
  //   )
  //   loadingRandom.value = false
  //   console.log(allVideoList)
  // } else {
  //   carouselVideoList.value = res.data
  // }
}
loadRecommendVideo()

//更多视频列表
const cumulativeVideos = ref<PaginationResponse<VideoInfo>>({
  totalCount: 0,
  pageSize: 0,
  pageNo: 0,
  pageTotal: 0,
  list: []
})
//是否还有更多数据
const hasMore = ref(true)
// 是否正在加载更多视频中
const loadingMore = ref(false)
//控制网络报错等异常时是否加载骨架屏 防止一直请求接口
const errorSkeleton = ref(true)
let bottomDistance: number
//滑动滚动条
const handleScroll = async () => {
  // 计算页面底部距离
  const windowHeight = window.innerHeight
  const documentHeight = document.documentElement.scrollHeight
  bottomDistance = documentHeight - (window.scrollY + windowHeight)
  console.log(loadingMore.value, '是否加载更多数据')
  // 当距离底部小于800且有更多数据时触发加载数据的函数
  if (bottomDistance < 800 && hasMore.value && !loadingMore.value && errorSkeleton.value) {
    await getCumulativeVideos()
  }
}
//加载更多视频
const getCumulativeVideos = async () => {
  // 防止重复加载
  if (loadingMore.value) return
  loadingMore.value = true
  try {
    const nextPage = (cumulativeVideos.value?.pageNo || 0) + 1
    const params = {
      pageNo: nextPage
    }

    console.log('请求页码:', nextPage)
    const res = await loadVideoListHttpRequest(params)
    if (!res.data || !res.data.list) {
      hasMore.value = false
      return
    }
    const newList = res.data.list
    const oldList = cumulativeVideos.value?.list || []

    // 更新分页信息
    cumulativeVideos.value = {
      ...res.data,
      // 确保合并列表而不是覆盖
      list: nextPage > 1 ? [...oldList, ...newList] : newList
    }

    // 判断是否有更多数据
    hasMore.value =
      res.data.list.length === res.data.pageSize && res.data.pageNo < res.data.pageTotal

    console.log('当前页码:', res.data.pageNo, '是否有更多:', hasMore.value)
  } catch (error) {
    console.error('加载更多视频失败:', error)
    errorSkeleton.value = false
  } finally {
    loadingMore.value = false
  }
}
const carouselIndex = ref(0)
//点击轮播图时的触发方法
const carouselChange = (e: any) => {
  carouselIndex.value = e
}

const resetCarouseWidth = () => {
  let width = (document.documentElement.clientWidth - homeStore.bodyPadding * 2) * 0.4218
  if (width < 400) {
    width = 400
  }
  carouselWidth.value = width
}

const carouselRef = ref()

//下一张图片
const nextCarousel = () => {
  carouselRef.value.next()
}
// 上一张图片
const preCarousel = () => {
  carouselRef.value.prev()
}

const setCarousel = (index: any) => {
  carouselRef.value.setActiveItem(index - 1 + '')
}

onMounted(async () => {
  // mitter.on('windowResize', () => {
  //   resetCarouseWidth()
  // })
  // resetCarouseWidth()
  window.addEventListener('scroll', handleScroll)
  await handleScroll()
  // while (bottomDistance < 800 && hasMore.value) {
  //   await handleScroll()
  // }
  //TODO 待查证可能要做修改
  navActionStore.setShowHeader(true)
  navActionStore.setFixedHeader(true)
  navActionStore.setFixedCategory(true)
  navActionStore.setShowCategory(true)
  navActionStore.setFoceFixedHeader(false)
})

onUnmounted(() => {
  // mitter.off('windowResize')
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style lang="less" scoped>
.recommended-container {
  padding-bottom: 60px;
}
.container {
  grid-gap: 20px;
  display: grid;
  position: relative;
  width: 100%;
  margin-bottom: 30px;
}
.add-container {
  grid-gap: 20px;
  display: grid;
  position: relative;
  width: 100%;
}
.commend-panel {
  display: flex;
  margin-top: 20px;
  .carousel-panel {
    margin-right: 20px;
    border-radius: 5px;
    flex-shrink: 0;
    overflow: hidden;
    position: relative;
    .roll-image {
      position: relative;
      background: #e9e9e9;
      text-align: center;
      a {
        display: block;
      }
      img {
        max-width: 100%;
      }
    }
  }
  .carousel-bottom {
    position: absolute;
    bottom: 0;
    width: 100%;
    height: 65px;
    background: rgba(0, 0, 0, 0.6);
    padding: 10px;
    .name-op {
      display: flex;
      justify-content: space-between;
      align-items: center;
      .video-name {
        flex: 1;
        color: #fff;
        text-overflow: ellipsis;
        overflow: hidden;
        white-space: nowrap;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
      }
      .change-btn {
        margin-left: 10px;
        width: 60px;
        display: flex;
        justify-content: space-between;
        .iconfont {
          cursor: pointer;
          width: 25px;
          text-align: center;
          line-height: 25px;
          font-size: 20px;
          background-color: rgba(255, 255, 255, 0.1);
          border-radius: 5px;
          color: #fff;
        }
      }
    }
    .dtos {
      display: flex;
      margin-top: 5px;
      align-items: center;
      .dto-item {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #b0b0b0;
        cursor: pointer;
        margin-right: 10px;
      }
      .active {
        width: 15px;
        height: 15px;
        background-color: #fff;
      }
    }
  }
}

.recommend-list {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-gap: 20px;
}

.recommended-swipe {
  position: relative;
  grid-column: 1/3;
  /* 跨越从第1列到第3列，占据两个网格列的宽度，等价于 grid-column: span 2; */
  grid-row: 1/3;
  /* 跨越从第1行到第3行，占据两个网格行的高度 */
}

.recommended-swipe-core {
  position: relative;
  width: 100%;
}

.recommended-swipe-shim {
  opacity: 0;
  visibility: hidden;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  pointer-events: none;
  grid-column: span 2;
  grid-row: span 2;
  grid-template-columns: repeat(2, 1fr);
  grid-gap: 20px;
  width: 100%;
  display: grid;
}

.shim-card {
  width: 100%;
  height: 0;
  padding-top: 56.25%;
}

.recommended-swipe-body {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  transform: translateZ(0);
  /* 没有视觉效果的平移，它可以触发 GPU 加速，以提高性能和动画平滑度 */
  border-radius: 6px;
  overflow: hidden;
  background-color: var(--graph_bg_regular);
  .carousel-area {
    position: relative;
    width: 100%;
    height: 100%;
    flex-shrink: 0;
    z-index: 0;
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

@media (max-width: 1399.9px) {
  .container,
  .add-container {
    grid-column: span 4;
    grid-template-columns: repeat(4, 1fr);
  }

  .container > *:nth-of-type(n + 6),
  .add-container > *:nth-of-type(n + 5) {
    margin-top: 40px;
  }

  .container .feed-card:nth-of-type(n + 10),
  .add-container .feed-card:nth-of-type(n + 10) {
    display: none;
  }
}

@media (min-width: 1400px) {
  .container,
  .add-container {
    grid-column: span 5;
    grid-template-columns: repeat(5, 1fr);
  }

  .container > *:nth-of-type(n + 8),
  .add-container > *:nth-of-type(n + 6) {
    margin-top: 40px;
  }
}
</style>
