<template>
  <div class="search-body">
    <div class="search-panel">
      <el-input placeholder="请输入关键字" v-model="keyword" size="default" @keyup.enter="search">
        <template #prefix>
          <span class="iconfont icon-search"></span>
        </template>
        <template #suffix>
          <el-button type="primary" @click="search" class="search-btn">搜索</el-button>
        </template>
      </el-input>
    </div>
    <div class="order-btns">
      <div
        :class="['btn', order == item.order ? 'active' : '']"
        v-for="item in orderBtns"
        @click="changeOrder(item)"
      >
        {{ item.name }}
      </div>
    </div>
    <div class="data-list">
      <data-grid-list :data-source="dataSource" :grid-count="6">
        <template #default="{ data }">
          <video-item :data="data"></video-item>
        </template>
      </data-grid-list>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { VideoInfo } from '@/services/api/home'
import { searchVideo } from '@/services/api/search'
import type { PaginationResponse } from '@/services/types/common'
import { useHistoryStore } from '@/stores/history'
import { useNavActionStore } from '@/stores/navAcrionStore'
import { ref, reactive, nextTick, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()
const histroyStore = useHistoryStore()
const navActionStore = useNavActionStore()
interface OrderBtnsType {
  name: string
  order: string | null
  orderType: number | null
}

const loadingData = ref(false)
const keyword = ref(route.query.keyword as string)
const order = ref(route.query.order)

const orderBtns = ref<OrderBtnsType[]>([
  { name: '综合排序', order: null, orderType: null },
  { name: '最多播放', order: 'play', orderType: 0 },
  { name: '最新发布', order: 'latest', orderType: 1 },
  { name: '最多弹幕', order: 'danmu', orderType: 2 },
  { name: '最多收藏', order: 'collection', orderType: 3 }
])

const dataSource = ref<PaginationResponse<VideoInfo>>()

const loadDataList = async () => {
  const orderTypeBtn = orderBtns.value.find((item) => {
    return route.query.order == item.order
  })

  const pageNo = dataSource.value?.pageNo || 1
  const keyword = route.query.keyword as string
  const orderType = orderTypeBtn?.orderType

  loadingData.value = true
  const res = await searchVideo(keyword, orderType, pageNo)
  loadingData.value = false

  const dataList = dataSource.value?.list
  dataSource.value = Object.assign({}, res.data)
  if (res.data.pageNo > 1 && dataList) {
    dataSource.value.list = dataList.concat(res.data.list)
  }
}
loadDataList()

watch(
  () => route.query.keyword,
  (newVal, oldVal) => {
    if (!newVal) {
      console.log(newVal)

      histroyStore.addHistory(newVal as string)

      loadDataList()
    }
  },
  { immediate: true, deep: true }
)

const search = () => {
  if (!keyword.value) {
    return
  }
  router.push({
    path: '/search',
    query: {
      keyword: keyword.value,
      order: order.value
    }
  })
}
//点击按钮选择排序的类型
const changeOrder = (item: OrderBtnsType) => {
  order.value = item.order
  search()
}

onMounted(() => {
  navActionStore.setFixedCategory(false)
  navActionStore.setFixedHeader(false)
  navActionStore.setShowHeader(false)
  navActionStore.setShowCategory(false)
  navActionStore.setFoceFixedHeader(true)
})
</script>

<style lang="less" scoped>
.search-body {
  padding-top: 80px;
  .search-panel {
    margin: 20px auto;
    width: 700px;
    :deep(.el-input) {
      height: 55px;
    }
    .icon-search {
      color: var(--blue);
      font-weight: bold;
      font-size: 20px;
    }
    .search-btn {
      padding: 20px 35px;
    }
  }

  .order-btns {
    display: flex;
    margin-right: 10px;
    .btn {
      padding: 5px 10px;
      cursor: pointer;
      color: var(--text2);
      font-size: 14px;
      &:hover {
        color: var(--blue);
      }
    }
    .active {
      background-color: #dff6fd;
    }
  }
  .data-list {
    margin-top: 20px;
  }
}
</style>
