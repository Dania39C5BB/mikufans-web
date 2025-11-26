<template>
  <div class="my-video-list-title" v-if="seriesList.length > 0">
    <router-link class="title" :to="`/user/${route.params.userId}/series`"
      >我的视频列表</router-link
    >
    <span class="iconfont icon-add op-btn new-btn" @click="showVideoSeries" v-if="mysefl"
      >新建</span
    >
  </div>

  <div class="part-item" v-for="item in seriesList">
    <div class="part-title">
      <div class="title-panel">
        <router-link class="title" :to="`/user/${route.params.userId}/series/${item.seriesId}`">{{
          item.seriesName
        }}</router-link>
        <div class="count-info">{{ item.videoInfoList?.length || 0 }}</div>
      </div>
    </div>
    <div class="video-list5">
      <VideoItem :data="video" v-for="video in item.videoInfoList"></VideoItem>
    </div>
  </div>

  <VideoSeriesEdit ref="videoSeriesEditRef" @reload="loadSeriesList"></VideoSeriesEdit>
</template>

<script setup lang="ts">
import { uHomeSeriesVideoHttpRequest, type UserVideoSeriesList } from '@/services/api/uHome'
import { useHomeStore } from '@/stores/home'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import VideoItem from './VideoItem.vue'
import VideoSeriesEdit from './VideoSeriesEdit.vue'

const route = useRoute()
const loginStore = useHomeStore()

const seriesList = ref<UserVideoSeriesList[]>([])

//当前登录的用户ID
const currentUserId = route.params.userId as string

const mysefl = computed(() => {
  return loginStore.userInfo?.userId == currentUserId
})

const loadSeriesList = async () => {
  const result = await uHomeSeriesVideoHttpRequest(route.params.userId as string)
  seriesList.value = result.data
}
loadSeriesList()

const videoSeriesEditRef = ref()
const showVideoSeries = () => {
  videoSeriesEditRef.value.showVideoSeriesEdit()
}
</script>

<style lang="less" scoped>
.my-video-list-title {
  margin-top: 15px;
  .title {
    text-decoration: none;
    color: var(--text);
    font-size: 16px;
  }
  .new-btn {
    margin-left: 10px;
    padding: 5px 10px;
  }
}

.part-title {
  .title-panel {
    .title {
      font-size: 15px;
    }
  }
}
</style>
