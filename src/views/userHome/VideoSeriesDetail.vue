<template>
  <div class="video-list-panel">
    <div class="video-title">
      <router-link :to="`/user/${route.params.userId}/series`" class="a-link">视频列表</router-link>
      &gt;
      {{ seriesInfo?.seriesName }}
    </div>

    <div class="detail-panel">
      <div class="video-detail">
        <div class="count-info">
          <div>{{ videoList.length }}个视频</div>
          <el-divider direction="vertical" />
          <div>{{ formateDate(seriesInfo?.updateTime as string) }}更新</div>
        </div>
        <div class="description">
          {{ seriesInfo?.seriesDescription }}
        </div>
      </div>
      <!-- 如果是自己显示编辑删除 -->
      <template v-if="mysefl">
        <el-button type="primary" @click="editSeries">编辑</el-button>
        <el-button type="danger" @click="delSeries">删除</el-button>
      </template>
    </div>

    <VueDraggable
      class="video-list"
      v-model="videoList"
      @update="changeSort"
      handle="move-handler"
      draggable=".list-item"
    >
      <template v-for="item in videoList" :key="item.seriesId">
        <div class="video-item-add" @click="addVideo" v-if="item.seriesId == 'add'">
          <div class="iconfont icon-add"></div>
          <div class="add-info">添加视频</div>
        </div>
        <div v-else class="list-item">
          <div class="cover">
            <div class="move-handler iconfont icon-move" v-if="mysefl"></div>
            <Cover @click="jump(item)" :source="item.videoCover"></Cover>
          </div>
          <div class="list-name" @click="jump(item)">{{ item.videoName }}</div>
          <div class="play-count-info">
            <div class="play-count iconfont icon-play2">
              <span class="count">{{ item.playCount }}</span>
            </div>
            <div class="create-time">{{ formateDate(item.createTime) }}</div>
            <el-dropdown>
              <div class="iconfont icon-more" @click.stop v-show="mysefl"></div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click.stop="delVideo(item)">删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </template>
    </VueDraggable>

    <no-data v-if="videoList.length == 0" msg="暂无视频"></no-data>

    <VideoSeriesEdit ref="videoSeriesEditRef" @reload="loadSeriesDetail"></VideoSeriesEdit>
  </div>
</template>

<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus'
import VideoSeriesEdit from './VideoSeriesEdit.vue'
import {
  uHomeSeriesSaveVideoSeries,
  uHomeDelSeriesVideo,
  uHomeUpdateSeriesDetail,
  type UserVideoSeries,
  type UserVideoSeriesVideo
} from '@/services/api/uHome'
import { useHomeStore } from '@/stores/home'
import { formateDate } from '@/utils/utilsFun'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import message from '@/utils/message'
import { confirmDelete } from '@/utils/confirm'

const route = useRoute()
const router = useRouter()
const loginStore = useHomeStore()

const seriesInfo = ref<UserVideoSeries>()
const videoList = ref<UserVideoSeriesVideo[]>([])
const videoSeriesEditRef = ref()

//拿当前登录的用户ID 跟你跳转路由的用户ID做对比 查看是否是自己
const mysefl = computed(() => {
  return loginStore.userInfo?.userId == route.params.userId
})

//获取视频合集详情
const loadSeriesDetail = async () => {
  const res = await uHomeUpdateSeriesDetail(route.params.seriesId as unknown as number)

  seriesInfo.value = res.data.userVideoSeries
  videoList.value = res.data.seriesVideoList
  if (mysefl.value) {
    videoList.value.unshift({
      seriesId: 'add'
    } as UserVideoSeriesVideo)
  }
}
loadSeriesDetail()

//删除合集
const delSeries = () => {
  confirmDelete(`${seriesInfo.value?.seriesName}合集系列`, async () => {
    const res = await uHomeDelSeriesVideo(route.params.seriesId as unknown as number)
    if (res.code == 200) {
      message.success('删除视频成功')
      router.push(`/user/${route.params.userId}/series`)
    }
  })
}
//编辑合集
const editSeries = () => {
  console.log(seriesInfo.value)

  videoSeriesEditRef.value.showVideoSeriesEdit(seriesInfo.value, 1)
}

//排序视频
const changeSort = async () => {
  let videoIds = videoList.value.map((item) => {
    return item.videoId
  })
  videoIds.splice(0, 1)

  const res = await uHomeSeriesSaveVideoSeries({
    seriesId: route.params.seriesId as unknown as number,
    videoIds: videoIds.join(',')
  })
  if (res.code == 200) {
    message.success('排序成功')
  }
}

//在合集中添加视频
const addVideo = () => {
  videoSeriesEditRef.value.showVideoSeriesEdit(seriesInfo.value, 2)
}

const jump = (item: UserVideoSeriesVideo) => {}

//删除视频
const delVideo = (item: UserVideoSeriesVideo) => {
  confirmDelete(`${item.videoName}视频`, async () => {
    const res = await uHomeDelSeriesVideo(route.params.seriesId as unknown as number, item.videoId)
    if (res.code == 200) {
      message.success('删除视频成功')
      loadSeriesDetail()
    }
  })
}
</script>

<style lang="less" scoped>
.video-list-panel {
  width: 100%;
  padding: 20px;
  border-radius: 5px;
  background-color: #fff;
  .video-title {
    font-size: 16px;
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
      text-align: center;
      color: var(--text3);
      cursor: pointer;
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
          background-color: #fff;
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
        cursor: pointer;
        font-size: 13px;
        margin-top: 5px;
        height: 40px;
        line-height: 23px;
        color: var(--text2);
        display: -webkit-box;
        overflow: hidden;
        -webkit-box-orient: vertical;
        text-overflow: -o-ellipsis-lastline;
        text-overflow: ellipsis;
        word-break: break-all !important;
        word-break: break-all;
        line-break: anywhere;
        -webkit-line-clamp: 2;
      }
      .play-count-info {
        margin-top: 5px;
        display: flex;
        color: var(--text3);
        align-items: center;
        font-size: 12px;
        .play-count {
          flex: 1;
          .count {
            font-size: 14px;
          }
          &::before {
            margin-right: 5px;
          }
        }
        .icon-more {
          margin-left: 5px;
          cursor: pointer;
        }
      }
    }
  }
}

.detail-panel {
  padding: 20px 0;
  font-size: 13px;
  color: var(--text3);
  border-bottom: 1px solid #ddd;
  display: flex;
  .video-detail {
    flex: 1;
    .count-info {
      display: flex;
      align-items: center;
    }
    .description {
      margin-top: 10px;
    }
  }
}
</style>
