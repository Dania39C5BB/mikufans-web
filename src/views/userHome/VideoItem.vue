<template>
  <div :class="['video-item']" :style="{ 'margin-top': marginTop + 'px' }">
    <router-link :to="`/video/${data?.videoId}`" target="_blank">
      <div class="cover">
        <Cover :source="data!.videoCover" fit="cover" />
      </div>
    </router-link>
    <div class="video-info">
      <router-link
        class="title"
        :to="`/video/${data?.videoId}`"
        v-html="data?.videoName"
        target="_blank"
      >
      </router-link>
      <div class="play-count">
        <div class="iconfont icon-play2">{{ data?.playCount }}</div>
        <div class="create-time">{{ formateDate(data?.createTime as string) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { VideoInfo } from '@/services/api/home'
import { formateDate } from '@/utils/utilsFun.ts'
const props = withDefaults(
  defineProps<{
    data: VideoInfo | null
    marginTop?: number
  }>(),
  {
    data: null,
    marginTop: 20
  }
)
</script>

<style lang="less" scoped>
.video-item {
  width: 100%;
  overflow: hidden;
  .cover {
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  .video-info {
    cursor: pointer;
    .title {
      // height: 35px;
      color: var(--text2);
      font-size: 13px;
      margin-top: 10px;
      display: -webkit-box;
      overflow: hidden;
      text-decoration: none;
      -webkit-box-orient: vertical;
      text-overflow: -o-ellipsis-lastline;
      text-overflow: ellipsis;
      word-break: break-word !important;
      word-break: break-all;
      line-break: anywhere;
      -webkit-line-clamp: 2;
      cursor: pointer;
      &:hover {
        color: var(--blue);
      }
    }
  }
}

.play-count {
  display: flex;
  width: 100%;
  margin-top: 5px;
  font-size: 13px;
  justify-content: space-between;
  color: var(--text3);
  .icon-play2 {
    font-size: 13px;
    &::before {
      margin-right: 5px;
    }
  }
}
</style>
