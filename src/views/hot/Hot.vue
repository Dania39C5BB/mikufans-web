<template>
  <div class="hot-panel">
    <div class="hot-part-title-panel">
      <div class="hot-24">
        <div class="iconfont icon-hot"></div>
        <div>24小时热榜</div>
      </div>
    </div>
    <div class="data-list">
      <data-load-more-list
        :data-source="dataSource"
        :loading="loadingData"
        @load-data="loadDataList"
        :grid-count="2"
      >
        <template #default="{ data }">
          <video-item :data="data" :margin-top="20" :layout-type="2"></video-item>
        </template>
      </data-load-more-list>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { VideoInfo } from '@/services/api/home'
import { getHotVideoList } from '@/services/api/hot'
import type { PaginationResponse } from '@/services/types/common'
import { da } from 'element-plus/es/locales.mjs'
import { ref, reactive, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()

const loadingData = ref(false)

const dataSource = ref<PaginationResponse<VideoInfo>>()

const loadDataList = async () => {
  let params = {
    pageNo: dataSource.value?.pageNo
  }
  loadingData.value = true
  const res = await getHotVideoList(params.pageNo as number)
  loadingData.value = false

  const dataList = dataSource.value?.list
  dataSource.value = Object.assign({}, res.data)
  if (res.data.pageNo > 1 && dataList) {
    dataSource.value.list = dataList.concat(res.data.list)
  }
}
loadDataList()
</script>

<style lang="less" scoped>
.hot-panel {
  margin: 20px auto 0px;
  min-width: 1070px;
  max-width: 1286px;
  .hot-part-title-panel {
    border-bottom: 1px solid #ddd;
    padding: 10px 0px 20px 0px;
    display: flex;
    .hot-24 {
      font-size: 20px;
      display: flex;
      align-items: center;
      position: relative;
      &::after {
        content: '';
        position: absolute;
        border-bottom: 2px solid var(--blue);
        width: 100%;
        bottom: -20px;
      }
      .icon-hot {
        width: 46px;
        height: 46px;
        background-color: #f07775;
        color: #fff;
        font-size: 20px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 10px;
      }
    }
  }
  .data-list {
    margin-top: 10px;
  }
}
</style>
