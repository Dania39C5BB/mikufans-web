<template>
  <div class="video-panel">
    <div class="video-title-panel">
      <div class="video-title">我的视频</div>
      <MyTab
        v-model="activeTab"
        @clickHandler="loadVideoList"
        :tags="[{ name: '最新播放' }, { name: '最多播放' }, { name: '最多收藏' }]"
      ></MyTab>
    </div>
    <div v-if="loading" style="width: 100%">
      <Loading :loading="loading"></Loading>
    </div>
    <div v-else-if="(dataSource?.list && dataSource.list.length == 0) || !dataSource">
      <no-data msg="空间主人还没有投过视频哦~~"></no-data>
    </div>
    <data-grid-list :data-source="dataSource" v-else @load-data="loadVideoList">
      <template #default="{ data }">
        <VideoItem :data="data"></VideoItem>
      </template>
    </data-grid-list>
  </div>
</template>

<script setup lang="ts">
import VideoItem from './VideoItem.vue'
import type { VideoInfo } from '@/services/api/home'
import type { PaginationResponse } from '@/services/types/common'
import { uHomeVideoHttpRequest } from '@/services/api/uHome'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const loading = ref(true)
const route = useRoute()

const activeTab = ref(0)
const videoName = ref('')

const dataSource = ref<PaginationResponse<VideoInfo>>()

const loadVideoList = async () => {
  try {
    loading.value = true
    const result = await uHomeVideoHttpRequest({
      userId: route.params.userId as string,
      orderType: activeTab.value,
      pageNo: dataSource.value?.pageNo,
      VideoName: videoName.value
    })

    dataSource.value = result.data
  } catch (error) {
    console.error('加载投稿列表失败', error)
  } finally {
    loading.value = false
  }
}

watch(
  () => route.query.videoName,
  (newVal, oldVal) => {
    videoName.value = newVal as string
    loadVideoList()
  },
  { immediate: true, deep: true }
)
</script>

<style lang="less" scoped>
.video-panel {
  width: 100%;
  padding: 20px;
  background: #fff;
  border-radius: 5px;
  .video-title-panel {
    display: flex;
    align-items: center;
    .video-title {
      font-size: 18px;
    }
  }
}
</style>
