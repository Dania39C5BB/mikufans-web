<!--
 * @Author: 街角的向阳花屋
 * @Data: Do not edit
 * @LastEditTime: 2025-11-19 11:46:09
 * @LastEditors: Do not edit
 * @FilePath: \mikufans-web\src\views\userHome\HomeVideoList.vue
-->
<template>
  <!-- 加载状态 -->
  <div v-if="loading">
    <Loading :loading="loading"></Loading>
  </div>
  <div class="no-data-parent" v-else-if="dataSource?.list && dataSource.list.length == 0">
    <no-data msg="空间主人还没有投过视频哦~~"></no-data>
  </div>
  <div class="part-item" v-else>
    <div class="part-title">
      <div class="title-panel">
        <router-link class="title" :to="`/user/${route.params.userId}/video`">TA的视频</router-link>
        <div class="count-info">{{ dataSource?.totalCount || 0 }}</div>
      </div>
      <router-link class="op-btn" :to="`/user/${route.params.userId}/video`">更多&gt;</router-link>
    </div>
    <div class="video-list5">
      <VideoItem :data="item" v-for="item in dataSource?.list"></VideoItem>
    </div>
  </div>
  <HomeSeries></HomeSeries>
</template>

<script setup lang="ts">
import '@/assets/scss/uhome.scss'
import VideoItem from './VideoItem.vue'
import type { VideoInfo } from '@/services/api/home'
import { uHomeVideoHttpRequest } from '@/services/api/uHome'
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import HomeSeries from './HomeSeries.vue'
import type { PaginationResponse } from '@/services/types/common'

const route = useRoute()
const loading = ref(true)

const dataSource = ref<PaginationResponse<VideoInfo>>()

const loadVideoList = async () => {
  try {
    loading.value = true
    const result = await uHomeVideoHttpRequest({
      userId: route.params.userId as string,
      type: 0
    })
    dataSource.value = result.data
  } catch (error) {
    console.error('加载视频列表失败:', error)
    // 可以在这里处理错误，例如显示错误信息
  } finally {
    loading.value = false
  }
}
loadVideoList()
</script>

<style lang="less" scoped>
.no-data-parent {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}
</style>
