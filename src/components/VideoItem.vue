<template>
  <div
    :class="['video-item', layoutType == 1 ? 'video-item2' : ' ']"
    :style="{ 'margin-top': marginTop + 'px' }"
  >
    <router-link :to="`/video/${data?.videoId}`" target="_blank">
      <div class="cover">
        <Cover :source="data!.videoCover" fit="cover" />
        <div class="shade">
          <div class="play-count" v-show="layoutType == 0">
            <div class="play">
              <span class="iconfont icon-play2"></span>
              <span class="text">&nbsp;{{ data?.playCount }}</span>
            </div>
            <div class="danmu">
              <span class="iconfont icon-danmu"></span>
              <span class="text">&nbsp;{{ data?.damnuCount || 0 }}</span>
            </div>
          </div>
          <div class="play-time">
            <!-- {{ data. }} -->
          </div>
        </div>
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
      <router-link class="user-name" :to="`/user/${data?.userId}`" target="_blank">
        <span class="iconfont icon-upzhu">{{ data?.nickName }} </span>
        <span class="time">· &nbsp;{{ formateDate(data?.createTime as string) }}</span>
      </router-link>
      <div class="play-count" v-show="layoutType == 1">
        <div class="iconfont icon-play2">{{ data?.playCount }}</div>
        <div class="iconfont icon-danmu">{{ data?.damnuCount }}</div>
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
    layoutType?: number
    marginTop?: number
  }>(),
  {
    data: null,
    layoutType: 0,
    marginTop: 0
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
    .image-style {
      width: 100%;
      height: 100%;
      overflow: hidden;
      border-radius: 5px;
    }
    .shade {
      position: absolute;
      bottom: 0;
      left: 0;
      z-index: 1;
      box-sizing: border-box;
      padding: 8px 8px 6px;
      width: 100%;
      height: 35px;
      border-bottom-right-radius: 6px;
      border-bottom-left-radius: 6px;
      background-image: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.8) 100%);
      color: #fff;
      opacity: 1;
      display: -webkit-flex;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .play-count {
        position: relative;
        display: flex;
        align-items: center;
        .text {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
        }
        .play,
        .danmu {
          position: relative;
          display: flex;
          .iconfont {
            font-size: 18px !important;
          }
          .icon-danmu {
            padding-bottom: 1px;
            font-size: 19px !important;
          }
          .icon-play2 {
            padding-bottom: 3px;
            margin-right: 30px;
          }
        }
        .play .text {
          left: 20px;
          bottom: -7px;
        }
        .danmu .text {
          right: -15px;
          bottom: -6px;
        }
        .iconfont {
          // font-size: 16px;
          &::before {
            // font-size: 16px;
            margin-right: 2px;
          }
        }
        .icon-danmu {
          margin-left: 15px;
        }
      }
    }
  }
  .video-info {
    cursor: pointer;
    .title {
      height: 40px;
      line-height: 23px;
      color: var(--text2);
      font-size: 14px;
      margin-top: 10px;
      margin-bottom: 5px;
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
      :deep(.highlight) {
        color: red !important;
      }
    }
    .user-name {
      // margin-top: 5px;
      color: #9499a0;
      font-size: 13px;
      cursor: pointer;
      text-decoration: none;
      &:hover {
        color: var(--blue);
      }
      .time {
        vertical-align: middle;
      }
      .iconfont {
        vertical-align: middle;
        margin-right: 10px;
        &::before {
          font-size: 18px;
          margin-right: 3px;
          float: left;
        }
        font-size: 13px;
      }
    }
  }
}
.video-item2 {
  display: flex;
  .cover {
    width: 190px;
    .shade {
      justify-content: end;
    }
  }
  .video-info {
    flex: 1;
    margin-left: 15px;
    .title {
      margin-top: 0px;
    }
    .play-count {
      display: flex;
      width: 100%;
      margin-top: 5px;
      color: #9499a0;
      .iconfont {
        font-size: 14px;
        &::before {
          font-size: 16px;
          margin-right: 2px;
        }
      }
      .icon-danmu {
        margin-left: 15px;
      }
    }
  }
}
</style>
