<template>
  <div
    :class="[layoutType == 'grid' ? 'data-list-grid' : '']"
    :style="{
      'grid-template-columns': `repeat(${gridCount} , 1fr)`
    }"
  >
    <div
      class="container"
      :style="{ display: ['line', 'list'].includes(layoutType) ? 'block' : '' }"
    >
      <!-- 网格布局骨架屏 -->
      <template v-if="layoutType === 'grid' && delayedLoading && dataSource.list.length === 0">
        <div class="video-card" v-for="n in 15" :key="`skeleton-${n}`">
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
      </template>
      <!-- 时间线布局骨架屏 -->
      <!-- <template v-else-if="layoutType === 'line' && delayedLoading && dataSource.list.length === 0">
        <div class="timeline-skeleton-item" v-for="n in 3" :key="`skeleton-line-${n}`">
          <div class="timeline-skeleton-time"></div>
          <div class="timeline-skeleton-content">
            <div class="timeline-skeleton-cover loading_line_animation"></div>
            <div class="timeline-skeleton-info">
              <div class="timeline-skeleton-title loading_line_animation"></div>
              <div class="timeline-skeleton-desc loading_line_animation"></div>
              <div class="timeline-skeleton-meta loading_line_animation"></div>
            </div>
            <div class="timeline-skeleton-action"></div>
          </div>
        </div>
      </template> -->
      <template v-else>
        <div class="video-card" v-for="(item, index) in dataSource?.list" :key="item.id || index">
          <slot :data="item" name="default"></slot>
        </div>
      </template>
      <!-- <div
        class="video-card"
        v-for="(item, index) in loading ? 15 : dataSource.list.length"
        :key="index"
      >
        <div class="video-card__skeleton" :class="loading ? 'loading_animation' : 'hide'">
          <div class="video-card__skeleton--cover"></div>
          <div class="video-card__skeleton--info">
            <div class="video-card__skeleton--right">
              <p class="video-card__skeleton--text"></p>
              <p class="video-card__skeleton--text short"></p>
              <p class="video-card__skeleton--light"></p>
            </div>
          </div>
        </div>
        <template v-if="dataSource.list.length">
          <slot :data="dataSource.list[index as number] || []" name="default"></slot>
        </template>
      </div> -->
    </div>
  </div>
  <!-- 底部加载更多数据时候的骨架屏 -->
  <div
    class="bottom-loading container"
    :style="{ display: ['line', 'list'].includes(layoutType) ? 'block' : '' }"
  >
    <template v-if="layoutType === 'grid'">
      <div
        class="video-card"
        v-for="index in 10"
        :key="index"
        :style="!loadingMore ? 'display: none;' : ''"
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
    </template>
    <template v-if="layoutType === 'line'">
      <div
        class="timeline-skeleton-item"
        v-for="n in 3"
        :key="`skeleton-line-${n}`"
        :style="!loadingMore ? 'display: none;' : ''"
      >
        <div class="timeline-skeleton-time"></div>
        <div class="timeline-skeleton-content">
          <div class="timeline-skeleton-cover loading_line_animation"></div>
          <div class="timeline-skeleton-info">
            <div class="timeline-skeleton-title loading_line_animation"></div>
            <div class="timeline-skeleton-desc loading_line_animation"></div>
            <div class="timeline-skeleton-meta loading_line_animation"></div>
          </div>
          <div class="timeline-skeleton-action"></div>
        </div>
      </div>
    </template>
    <template v-if="layoutType === 'list' && loading">
      <img :src="getLocalImage('playing.gif')" alt="" /> 数据加载中......
    </template>
  </div>

  <div
    class="reach-bottom"
    v-if="
      (dataSource?.pageNo ?? 0) >= (dataSource?.pageTotal ?? 1) &&
      loadEnd &&
      dataSource?.list?.length
    "
  >
    {{ loadEnd }}
  </div>
  <no-data v-if="!loading && dataSource?.list && dataSource?.list.length == 0" />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { getLocalImage } from '@/utils/utilsFun'
import { mitter } from '@/eventbus/eventBus'
import { useRouter, useRoute } from 'vue-router'
const router = useRouter()
const route = useRoute()
const props = withDefaults(
  defineProps<{
    dataSource: any
    loading?: boolean
    loadEnd?: string
    layoutType?: string
    gridCount?: number
    loadingMore?: boolean
  }>(),
  {
    dataSource: undefined,
    loadEnd: '已经到底了~~',
    layoutType: 'grid',
    gridCount: 5,
    loadingMore: false
  }
)
const emits = defineEmits(['loadData'])
const scrollHandler = (curScrollTop: number) => {
  console.log(window.innerHeight + curScrollTop, document.body.offsetHeight)
  if (window.innerHeight + curScrollTop < document.body.offsetHeight) {
    return
  }

  //如果是正在加载中(避免来回拖动到底部重复加载)
  if (props.loading || props.dataSource.pageNo >= props.dataSource.pageTotal) {
    return
  }
  //因为我是修改props里面的属性 没有修改dataSource这个数据
  //使用注释绕过检查
  // eslint-disable-next-line vue/no-mutating-props
  props.dataSource.pageNo++
  console.log('加载数据x')
  emits('loadData', true)
}
// --- 核心优化：防抖 Loading ---
const delayedLoading = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

watch(
  () => props.loading,
  (newVal) => {
    if (newVal) {
      // 如果 200ms 内接口没回来，才显示骨架屏
      timer = setTimeout(() => {
        delayedLoading.value = true
      }, 200)
    } else {
      // 接口回来得快，直接清除定时器，delayedLoading 永远为 false，骨架屏就不会闪现
      if (timer) clearTimeout(timer)
      delayedLoading.value = false
    }
  },
  { immediate: true }
)

onMounted(() => {
  //监听滚动条
  mitter.on('windowScroll', (curScrollTop: any) => {
    scrollHandler(curScrollTop)
  })
})

onUnmounted(() => {
  mitter.off('windowScroll')
})
</script>

<style lang="less" scoped>
/* 时间线布局骨架屏样式 */
.timeline-skeleton-container {
  margin: 20px 0;
}

.timeline-skeleton-item {
  display: flex;
  margin-bottom: 30px;
  position: relative;
}

.timeline-skeleton-item::before {
  content: '';
  position: absolute;
  left: 120px;
  top: 0;
  bottom: -30px;
  width: 2px;
  background: #f0f0f0;
}

.timeline-skeleton-time {
  width: 120px;
  height: 20px;
  background: #f0f0f0;
  border-radius: 4px;
  margin-right: 30px;
  margin-top: 10px;
}

.timeline-skeleton-content {
  flex: 1;
  display: flex;
  align-items: center;
  background: #fff;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.timeline-skeleton-cover {
  width: 200px;
  height: 120px;
  background: #f0f0f0;
  border-radius: 6px;
  margin-right: 20px;
}

.timeline-skeleton-info {
  flex: 1;
}

.timeline-skeleton-title {
  width: 60%;
  height: 24px;
  background: #f0f0f0;
  border-radius: 4px;
  margin-bottom: 12px;
}

.timeline-skeleton-desc {
  width: 80%;
  height: 18px;
  background: #f0f0f0;
  border-radius: 4px;
  margin-bottom: 8px;
}

.timeline-skeleton-meta {
  width: 40%;
  height: 16px;
  background: #f0f0f0;
  border-radius: 4px;
}

.timeline-skeleton-action {
  width: 30px;
  height: 30px;
  background: #f0f0f0;
  border-radius: 50%;
  margin-left: 20px;
}
/* 加载动画 */
.loading_line_animation {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.data-list-grid {
  display: grid;
  grid-gap: 20px;
  padding-bottom: 10px;
}

.reach-bottom {
  text-align: center;
  line-height: 40px;
  color: var(--text3);
}
.bottom-loading {
  // height: 40px;
  // display: flex;
  // align-items: center;
  // justify-content: center;
  // color: var(--text3);
  img {
    width: 20px;
    margin-right: 10px;
  }
}

.container {
  grid-gap: 20px;
  display: grid;
  position: relative;
  width: 100%;
  margin-bottom: 30px;
}

@media (max-width: 1399.9px) {
  .container {
    grid-column: span 4;
    grid-template-columns: repeat(4, 1fr);
  }

  .container > *:nth-of-type(n + 6) {
    margin-top: 40px;
  }

  .container .feed-card:nth-of-type(n + 10) {
    display: none;
  }
}

@media (min-width: 1400px) {
  .container {
    grid-column: span 5;
    grid-template-columns: repeat(5, 1fr);
  }

  .container > *:nth-of-type(n + 6) {
    margin-top: 40px;
  }
}
</style>
