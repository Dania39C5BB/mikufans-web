<template>
  <div class="data-list">
    <data-load-more-list
      :dataSource="dataSource"
      :loading="loadingData"
      :loadingMore="loadingMore"
      @loadData="loadDataList"
    >
      <template #default="{ data }">
        <video-item :data="data"></video-item>
      </template>
    </data-load-more-list>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { loadVideoListHttpRequest, type VideoInfo } from '@/services/api/home'
import { useRoute } from 'vue-router'
import { useCategoryStore } from '@/stores/category'
import type { PaginationResponse } from '@/services/types/common'

const route = useRoute()
const dataSource = ref<PaginationResponse<VideoInfo>>({
  totalCount: 0,
  pageSize: 0,
  pageNo: 0,
  pageTotal: 0,
  list: []
})
const loadingData = ref(true)
const loadingMore = ref(true)

const loadDataList = async (isMore?: boolean) => {
  if (!isMore) {
    dataSource.value.list = []
    loadingData.value = true
  } else {
    loadingMore.value = true
  }
  // 计算正确的页码
  const nextPageNo = isMore ? dataSource.value?.pageNo || 1 : 1

  // loadingMore.value = !!isMore
  // if (!isMore) {
  //   loadingData.value = true
  // }

  const params = {
    pageNo: nextPageNo,
    ...categoryIdInfo.value
  }

  try {
    const res = await loadVideoListHttpRequest(params)

    // 关键：直接更新现有对象的属性，不创建新对象
    if (isMore) {
      // 加载更多：合并列表
      dataSource.value.list = [...dataSource.value.list, ...res.data.list]
      console.log(dataSource.value.list, '数据')
    } else {
      // 初始加载：替换列表
      dataSource.value.list = res.data.list
    }

    // 更新其他分页属性
    dataSource.value.pageNo = res.data.pageNo
    dataSource.value.pageSize = res.data.pageSize
    dataSource.value.pageTotal = res.data.pageTotal
    dataSource.value.totalCount = res.data.totalCount
  } catch (error) {
    console.error('加载失败:', error)
  } finally {
    loadingData.value = false
    loadingMore.value = false
  }
}

const initData = () => {
  convertCodeToId(route.params.pCategoryCode, route.params.categoryCode)
  loadDataList()
}

const categoryStore = useCategoryStore()
const categoryInit = ref(false)
const categoryIdInfo = ref<any>({})

const categoryMap = categoryStore.categoryMap
const convertCodeToId = (pCategoryCode: any, categoryCode: any) => {
  let pCategoryId = ''
  let categoryId = ''
  if (pCategoryCode) {
    pCategoryId = categoryMap[pCategoryCode] ? categoryMap[pCategoryCode].categoryId : ''
  }
  if (categoryCode) {
    categoryId = categoryMap[categoryCode] ? categoryMap[categoryCode].categoryId : ''
  }
  categoryIdInfo.value = {
    pCategoryId,
    categoryId
  }
}

watch(
  () => route.params,
  (newVal, oldVal) => {
    if (newVal) {
      // 如果分类数据未初始化，则跳过
      if (!categoryInit.value) return
      // 保存当前父分类代码到Store
      categoryStore.saveCurrentPCategory(route.params.pCategoryCode)
      // 初始化/刷新数据
      initData()
    }
  },
  { immediate: true, deep: true }
)

watch(
  () => categoryStore.categoryMap,
  (newVal, oldVal) => {
    // 如果分类数据为空则跳过
    if (!newVal || Object.keys(newVal).length == 0) {
      return
    }
    // 标记分类数据已初始化 防止上面的监听又加载一边数据
    categoryInit.value = true
    // 保存当前父分类代码到Store
    categoryStore.saveCurrentPCategory(route.params.pCategoryCode)
    initData()
  },
  { immediate: true, deep: true }
)
</script>

<style lang="less" scoped>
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

  .container > *:nth-of-type(n + 8) {
    margin-top: 40px;
  }
}
</style>
