<template>
  <div class="video-list-panel">
    <div class="video-title">视频列表</div>
    <VueDraggable
      class="video-list"
      v-model="videoSeriesList"
      @update="changeSort"
      draggable=".list-item"
    >
      <template v-for="item in videoSeriesList" :key="item.seriesId">
        <div class="video-item-add" @click="showVideoSeries" v-if="item.seriesId == 'add'">
          <div class="iconfont icon-add"></div>
          <div class="add-info">新建视频列表</div>
        </div>
        <div class="list-item" v-else>
          <div class="cover">
            <div class="move-handler iconfont icon-move" v-if="mysefl"></div>
            <Cover @click="jump(item)" :source="item.cover as string"></Cover>
          </div>
          <div class="list-name">{{ item.seriesName }}</div>
          <div class="create-time">{{ formateDate(item.updateTime as string) }}</div>
        </div>
      </template>
    </VueDraggable>
    <no-data v-if="videoSeriesList.length == 0" msg="暂无视频列表"></no-data>
    <VideoSeriesEdit ref="videoSeriesEditRef" @reload="loadVideoSeries"></VideoSeriesEdit>
  </div>
</template>

<script setup lang="ts">
import {
  uHomeSeriesListHttpRequest,
  uHomeUpdateSeriesSort,
  type UserVideoSeriesList
} from '@/services/api/uHome'
import { useHomeStore } from '@/stores/home'
import { formateDate } from '@/utils/utilsFun.ts'
import { ref, computed } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import { useRoute, useRouter } from 'vue-router'
import VideoSeriesEdit from './VideoSeriesEdit.vue'
import message from '@/utils/message'

const route = useRoute()
const router = useRouter()
const loginStore = useHomeStore()

const videoSeriesList = ref<UserVideoSeriesList[]>([])

//当前登录的用户ID
const currentUserId = route.params.userId as string

const mysefl = computed(() => {
  return loginStore.userInfo?.userId == currentUserId
})

const loadVideoSeries = async () => {
  const result = await uHomeSeriesListHttpRequest(route.params.userId as string)
  videoSeriesList.value = result.data
  if (mysefl.value) {
    videoSeriesList.value.unshift({
      seriesId: 'add'
    })
  }
}
loadVideoSeries()

//更改排序
const changeSort = async () => {
  let seriesIds = videoSeriesList.value.map((item) => {
    return item.seriesId
  })
  seriesIds.splice(0, 1)
  const result = await uHomeUpdateSeriesSort(seriesIds.join(','))

  if (result.code == 200) {
    message.success('排序成功')
  }
}

const videoSeriesEditRef = ref()
//显示新增
const showVideoSeries = () => {
  videoSeriesEditRef.value.showVideoSeriesEdit()
}

//跳转对应的合集
const jump = (item: UserVideoSeriesList) => {
  router.push(`/user/${route.params.userId}/series/${item.seriesId}`)
}
</script>

<style lang="less" scoped>
.video-list-panel {
  width: 100%;
  padding: 20px;
  border-radius: 5px;
  background: #fff;
  .video-title {
    font-size: 18px;
  }
  .video-list {
    margin-top: 20px;
    display: grid;
    grid-gap: 20px;
    grid-template-columns: repeat(6, 1fr);
    .video-item-add {
      border-radius: 5px;
      width: 100%;
      height: auto;
      border: 2px dashed #ddd;
      color: var(--text3);
      cursor: pointer;
      text-align: center;
      .icon-add {
        font-size: 40px;
        padding-top: 40px;
      }
    }
    .list-item {
      .cover {
        position: relative;
        .move-handler {
          width: 100%;
          height: 30px;
          cursor: move;
          position: absolute;
          left: 0;
          top: 0;
          background: #fff;
          z-index: 100;
          border-radius: 5px 5px 0px 0px;
          border: 1px solid #ddd;
          display: flex;
          align-items: center;
          justify-content: center;
          display: none;
        }
        &:hover {
          .move-handler {
            display: flex;
          }
        }
      }
      .list-name {
        margin-top: 5px;
      }
      .create-time {
        margin-top: 5px;
        color: var(--text3);
      }
    }
  }
}
</style>
