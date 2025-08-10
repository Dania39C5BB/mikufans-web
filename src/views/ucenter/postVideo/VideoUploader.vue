<template>
  <div v-show="!startUpload" class="uploader-start-panel">
    <VideoUploadStart @addFile="addFile"></VideoUploadStart>
  </div>
  <!-- 上传文件 -->
  <div v-if="startUpload">
    <div class="file-list" v-draggable="[fileList, { animation: 150, handle: '.video-p' }]">
      <div class="file-item" v-for="(item, index) in fileList" :key="index">
        <div class="video-p">
          <div class="iconfont icon-video"></div>
          <div class="video-p-info">P{{ index + 1 }}</div>
        </div>
        <div class="video-info">
          <div class="video-title">
            <div class="upload-info">
              <div class="title">
                <el-input
                  v-show="item.edit"
                  v-model="item.fileName"
                  :id="'file-input' + item.uid"
                  size="small"
                  @blur="editEnd(index)"
                ></el-input>
                <div v-show="!item.edit" class="title-show" @click="editFileName(index)">
                  {{ item.fileName }}
                </div>
              </div>
              <div class="upload-status">
                <span v-if="item.status == 'uploading'">
                  已上传：{{ sizeToStr(item.uploadSize as number) }} /
                  {{ sizeToStr(item.totalSize as number) }}
                </span>
                <span
                  v-else
                  :class="['iconfont', 'icon-' + STATUS[item.status].icon]"
                  :style="{
                    color: STATUS[item.status].color
                  }"
                >
                  {{ STATUS[item.status].desc }}
                </span>
              </div>
            </div>
            <div class="op">
              <div class="item percent" v-if="item.status == 'uploading'">
                {{ item.uploadPercent }} %
              </div>
              <template v-if="item.status == 'uploading'">
                <div
                  v-if="item.pause"
                  class="item iconfont icon-play3"
                  @click="restartUpload(item.uid)"
                ></div>
                <div v-else class="item iconfont icon-play3" @click="pauseUpload(item.uid)"></div>
              </template>
              <div class="item iconfont icon-del" @click="delFile(index)"></div>
            </div>
          </div>
          <div class="video-progress" v-if="item.status == 'uploading' || item.status == 'success'">
            <el-progress
              :percentage="item.uploadPercent"
              :show-text="false"
              :stroke-width="3"
              :status="item.status == 'uploading' ? '' : 'success'"
            ></el-progress>
          </div>
        </div>
      </div>
    </div>
    <div
      class="add-video-btn"
      v-if="fileList.length < (sysSettingStore.sysSetting?.videoPCount || 0)"
    >
      <el-upload multiple :show-file-list="false" :http-request="addFile" :accept="videoAccept">
        <el-button type="primary">添加分P</el-button>
      </el-upload>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import VideoUploadStart from './VideoUploadStart.vue'
import type { UploadRequestOptions } from 'element-plus'
import { mitter } from '@/eventbus/eventBus'
import { vDraggable } from 'vue-draggable-plus'
import { sizeToStr } from '@/utils/utilsFun'
import { useSysSettingStore } from '@/stores/sysSetting'

const sysSettingStore = useSysSettingStore()

//上传文件能接受的后缀
const videoAccept = ref('.mp4,.avi,.rmvb,.mkv,.mov')

type StatusItem = {
  icon: string
  value?: string
  desc?: string
  color?: string
}

const STATUS: Record<string, StatusItem> = {
  emptyfile: {
    icon: 'error'
  },
  largefile: {
    value: 'largefile',
    desc: '文件超过大小' + sysSettingStore.sysSetting?.videoSize + 'MB',
    color: '#F75000',
    icon: 'error'
  },
  waiting: {
    value: 'waiting',
    desc: '等待上传',
    color: '#e6a23c',
    icon: 'waiting'
  },
  uploading: {
    value: 'uploading',
    desc: '上传中',
    color: '#409eff',
    icon: 'upload'
  },
  fail: {
    value: 'fail',
    desc: '上传失败',
    color: '#F75000',
    icon: 'error'
  },
  success: {
    value: 'success',
    desc: '上传完成',
    color: '#67c23a',
    icon: 'success'
  }
}

//是否显示上传文件页面
const startUpload = ref(true)

const fileList = ref<
  Array<{
    edit?: boolean
    fileName: string
    uid: number
    status: string
    totalSize: number
    uploadSize: number
    uploadPercent: number
    pause?: boolean
  }>
>([
  {
    uid: 123,
    fileName: '测试视频1',
    status: 'uploading',
    uploadSize: 1024,
    totalSize: 10240,
    uploadPercent: 10
  }
])

//添加文件
const addFile = (file: UploadRequestOptions) => {
  console.log(file.filename)
  return Promise.resolve()
}

//失焦事件
const editEnd = (index: number) => {
  const cureentFile = fileList.value[index]
  cureentFile.edit = false
}
//获取焦点
const editFileName = (index: number) => {
  const cureentFile = fileList.value[index]
  cureentFile.edit = true
  nextTick(() => {
    const input = document.querySelector('#file-input' + cureentFile.uid) as HTMLInputElement
    input?.focus()
  })
}

mitter.on('startUpload', () => {
  startUpload.value = true
  fileList.value = []
})

const delFile = (index: number) => {}
const restartUpload = (uid: number) => {}
const pauseUpload = (uid: number) => {}

onMounted(() => {})

onUnmounted(() => {
  mitter.off('startUpload')
})
</script>

<style lang="less" scoped>
.file-list {
  background-color: #f6f7f8;
  border-radius: 5px;
  margin: 0 200px 0 20px;
  .file-item {
    padding: 10px;
    display: flex;
    margin-bottom: 10px;
    .video-p {
      flex-shrink: 0;
      position: relative;
      width: 44px;
      height: 40px;
      cursor: move;
      .icon-video {
        font-size: 40px;
        color: #a6def1;
        padding: 0;
      }
      .video-p-info {
        width: 35px;
        line-height: 40px;
        text-align: center;
        color: #fff;
        left: 0;
        top: 0;
        z-index: 1;
        position: absolute;
      }
    }
    .video-info {
      flex: 1;
      min-width: 0;
      padding-left: 10px;
      .video-title {
        display: flex;
        width: 100%;
        align-items: center;
        .upload-info {
          width: 100%;
          min-width: 0;
          flex: 1;
          .title {
            width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            .title-show {
              line-height: 24px;
              padding-left: 7px;
            }
          }
          .upload-status {
            margin-top: 5px;
            color: #999;
            font-size: 12px;
            .iconfont {
              font-size: 12px;
              &::before {
                font-size: 16px;
                margin-right: 2px;
              }
            }
          }
        }
        .op {
          margin-left: 10px;
          display: flex;
          align-items: center;
          color: #909090;
          .item {
            margin-right: 10px;
            font-size: 13px;
          }
          .percent {
            // width: 30px;
          }
          .iconfont {
            cursor: pointer;
            font-size: 20px;
            color: #909090;
          }
        }
      }
      .video-progress {
        margin-top: 5px;
      }
    }
  }
}
.add-video-btn {
  padding-left: 20px;
  margin-bottom: 10px;
}
</style>
