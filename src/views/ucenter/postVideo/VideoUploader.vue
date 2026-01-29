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
                <div v-else class="item iconfont icon-pause" @click="pauseUpload(item.uid)"></div>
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
    <!-- 用于裁剪视频封面的元素 -->
    <video :src="videoURL" ref="uploadVideoElement" style="display: none"></video>
    <!-- <img :src="saveCoverURL" style="height: 270px" alt="" /> -->
    <!-- <el-button type="primary" @click="openDialog">封面</el-button> -->

    <!-- 封面选择弹出框 -->
    <div class="cover-dialog">
      <el-dialog
        v-model="dialogVisible"
        :close-on-click-modal="false"
        destroy-on-close
        align-center
      >
        <div class="cover-dialog-header">
          <div class="header-tab">
            <div
              class="header-tab-item"
              :class="coverType == 1 ? 'currentTab' : ''"
              @click="coverType = 1"
              v-if="!isEditMode"
            >
              <div class="tab-text">截取封面</div>
              <div class="tab-line"></div>
            </div>
            <div
              class="header-tab-item"
              :class="coverType == 2 ? 'currentTab' : ''"
              @click="coverType = 2"
            >
              <div class="tab-text">上传封面</div>
              <div class="tab-line"></div>
            </div>
          </div>
        </div>
        <div class="cover-dialog-body">
          <div
            class="cover-cut-content"
            :class="coverType == 1 ? 'pick-version' : 'upload-version'"
          >
            <div class="cover-cut-content-pick" :style="coverType == 1 ? '' : 'display: none;'">
              <!-- 裁剪组件 -->
              <CropperComp
                :imgURL="coverImageURL"
                v-model:cutOrder="cutOrder1"
                :title="title"
                @cut="changeCover"
              ></CropperComp>

              <div class="select-p-file">
                <div class="current-p">点击分P按钮切换到不同的分P封面</div>
                <div class="current-p">当前分P：P{{ currentPartitionIndex + 1 }}</div>
                <el-button
                  @click="switchPartition(index, true)"
                  :type="currentPartitionIndex == index ? 'primary' : 'info'"
                  v-for="(item, index) in fileList"
                  :key="item.uid"
                  >P{{ index + 1 }}</el-button
                >
              </div>

              <!-- 进度条组件 -->
              <div class="cover-cut-content-pick-bar">
                <div class="cover-slider" ref="coverSlider">
                  <PlayerProgress
                    style="top: 20px; visibility: hidden"
                    :currentPer="currentPer"
                    @changeCurrent="changeCurrentPer"
                  ></PlayerProgress>
                  <div
                    class="slider-handle"
                    ref="sliderHandle"
                    :style="`left: ${currentPer * 100}%;`"
                  ></div>
                  <!-- TODOv-if="sliderImages.length == 7" 出现问题滑动会增加sliderImages长度 -->
                  <div class="cover-slider-image-list" v-if="sliderImages.length">
                    <div
                      class="cover-slider-image"
                      v-for="index in 7"
                      :key="index"
                      :style="`background: url(${sliderImages[index - 1]}) center center / cover no-repeat;`"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
            <div class="cover-cut-content-upload" :style="coverType == 2 ? '' : 'display: none;'">
              <!-- 选择文件界面 -->
              <div
                class="upload-body-content"
                style="top: 73px; width: 600px"
                :style="picURL ? 'display: none;' : ''"
              >
                <div class="upload-wrp" style="margin-top: 0">
                  <div class="pic-input">
                    <div
                      class="pic-input-wrapper"
                      @dragover.prevent
                      @dragenter.prevent
                      @dragleave.prevent
                      @drop.prevent
                      @drop="handlePicDrop"
                      @click="selectPic"
                    >
                      <el-icon size="60"><Upload /></el-icon>
                      <div class="upload-tips-text">拖拽图片到此处或者点击上传</div>
                      <div class="upload-btn">选择图片</div>
                      <input
                        type="file"
                        accept="image/png, image/jpg, image/jpeg"
                        ref="picInput"
                        @change="handlePicChange"
                        style="display: none"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <!-- 裁剪组件 -->
              <CropperComp
                v-if="picURL"
                :imgURL="picURL"
                v-model:cutOrder="cutOrder2"
                :title="title"
                @cut="changeCover"
              ></CropperComp>
              <!-- 更换图片按钮 -->
              <div class="reselect">
                <div class="file-status-manage refresh" v-if="picURL" @click="selectPic">
                  <!-- <i class="iconfont icon-genghuan"></i> -->
                  <span>重新选择</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="cover-dialog-footer">
          <div class="cover-dialog-submit" @click="sendOrder" v-if="coverType == 1 || picURL">
            <span>完成</span>
          </div>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import VideoUploadStart from './VideoUploadStart.vue'
import CropperComp from './CropperComp.vue'
import PlayerProgress from './PlayerProgress.vue'
import type { UploadRawFile, UploadRequestOptions } from 'element-plus'
import { mitter } from '@/eventbus/eventBus'
import { vDraggable } from 'vue-draggable-plus'
import { getFileName, sizeToStr } from '@/utils/utilsFun'
import { useSysSettingStore } from '@/stores/sysSetting'
import message from '@/utils/message'
import {
  delUploadVideoHttpRequest,
  preUploadVideoHttpRequest,
  uploadVideoHttpRequest
} from '@/services/api/video'
import { base64ToFile, generateDefaultCoverFile, fileToDataURL } from '@/utils/fileUtils'
import { localCache } from '@/utils/cache'

const emit = defineEmits(['saveFile'])
const sysSettingStore = useSysSettingStore()
//视频本地路径
const videoURL = ref('')
//上传文件能接受的后缀
const videoAccept = ref('.mp4,.avi,.rmvb,.mkv,.mov')
//弹出框
const dialogVisible = ref(false)
// 当前显示封面裁剪类型，1 视频帧截取 2 上传裁剪
const coverType = ref(1)
const cutOrder1 = ref(false)
const cutOrder2 = ref(false)
//上传图片的url
const picURL = ref('')
// 当前封面的视频时间占总时长的百分比 进度条百分比 小数0~1
const currentPer = ref(0.00001)
// 滑块预览的7张图
const sliderImages = ref<any[]>([])
//视频总时长
const duration = ref(0)
const coverSlider = ref()
const sliderHandle = ref()
const picInput = ref()
//视频标题
const title = ref('')
//分片大小
const CHUNK_SIZE = 1024 * 128
//同时最大上传数量
const MAX_UPLOADING = 3
// 当前选中的分P索引
const currentPartitionIndex = ref(0)
// 当前选中的封面信息
const selectedCoverInfo = ref<{
  url: string
  partitionIndex: number
  source: string
} | null>(null)

// 存储所有分P的封面信息
const allPartitionCovers = ref<
  Array<{
    partitionIndex: number
    covers: string[]
    fileName: string
    uid: number
    duration: number
  }>
>([])

type StatusItem = {
  icon: string
  value?: string
  desc?: string
  color?: string
}

type FileType = {
  file: UploadRawFile
  edit?: boolean
  fileName: string
  uid: number
  status: string //文件状态
  totalSize: number //文件总大小
  uploadSize: number // 文件上传的大小
  uploadPercent: number //文件上传进度
  pause: boolean //文件是否暂停上传
  uploadId?: string //文件预上传ID
  errorMsg?: string //失败信息
  del?: boolean
  chunkIndex?: number
  fileId?: string
  duration?: number
  coverImages?: any[]
  // 存储当前分P的自定义封面
  customCoverUrl?: string
  // 标记是否使用自定义封面（区分初始封面/自定义封面）
  useCustomCover?: boolean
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
const startUpload = ref(false)

//文件列表
const fileList = ref<Array<FileType>>([])
// 保存用户最后选择的分P索引（初始值为0，默认最新一个分P）
const lastSelectedPartitionIndex = ref(-1)

//找到当前文件
const getFileByUid = (uid: number): FileType => {
  const currentFile = fileList.value.find((item) => {
    return item.uid == uid
  })
  return currentFile as FileType
}

//添加文件
const addFile = (file: UploadRequestOptions) => {
  currentPer.value = 0.00001
  lastSelectedPartitionIndex.value = fileList.value.length
  //初始化封面
  initCoverAndGetFile(file.file)
  // 获取原始文件对象
  const rawFile = file.file as UploadRawFile

  // 检查文件数量限制
  if (fileList.value.length >= (sysSettingStore.sysSetting?.videoCount ?? 0)) {
    message.warning(`最多只能添加${sysSettingStore.sysSetting?.videoCount}个视频`)
  }

  // 获取文件名
  const fileName = getFileName(rawFile.name)

  //开始上传文件
  const fileItem = {
    file: rawFile,
    uid: rawFile.uid,
    fileName,
    status: STATUS.waiting.value as string,
    uploadSize: 0,
    totalSize: rawFile.size,
    uploadPercent: 0,
    pause: false,
    chunkIndex: 0, //文件分片
    errorMsg: undefined
  }
  //把文件添加到列表中
  fileList.value.push(fileItem)
  //文件信息判断
  if (fileItem.totalSize == 0) {
    fileItem.status = STATUS.emptyfile.value as string
    return Promise.resolve()
  }
  //超过规定的最大限制
  if (
    sysSettingStore.sysSetting &&
    fileItem.totalSize > sysSettingStore.sysSetting.videoSize * 1024 * 1024
  ) {
    fileItem.status = STATUS.largefile.value as string
    return Promise.resolve()
  }
  // 检查当前正在上传的文件数量
  let uploadingFiles = fileList.value.filter((item) => {
    return item.status == STATUS.uploading.value
  })
  // 超过最大同时上传数量
  if (uploadingFiles.length > MAX_UPLOADING) {
    return Promise.resolve()
  }
  // 开始上传文件（传入文件UID）
  uploadFile(fileItem.uid)
  console.log(rawFile, '文件信息')
  return Promise.resolve()
}
//上传文件（分片上传）
const uploadFile = async (uid: number, chunkIndex?: number) => {
  // 获取当前文件对象
  const cureentFile = getFileByUid(uid)
  cureentFile.status = STATUS.uploading.value as string // 更新状态为上传中

  // 设置当前分片索引（默认为0）
  chunkIndex = chunkIndex ? chunkIndex : 0

  const file = cureentFile.file
  const fileSize = cureentFile.totalSize // 当前文件总大小
  const chunks = Math.ceil(fileSize / CHUNK_SIZE) // 计算总分片数

  //如果没有预上传文件ID
  if (!cureentFile.uploadId) {
    let resultData = await preUploadVideoHttpRequest(cureentFile.fileName, chunks)
    if (resultData.code != 200) {
      cureentFile.status = STATUS.fail.value as string
      cureentFile.errorMsg = resultData.info
      return
    }

    // 保存预上传ID
    cureentFile.uploadId = resultData.data
  }

  // 分片上传循环
  for (let i = chunkIndex; i < chunks; i++) {
    console.log(i, '@@@')

    //如果当前文件已经暂停或者点击了删除就暂停上传
    if (cureentFile.pause || cureentFile.del) {
      break
    }

    // 计算当前分片的起始和结束位置
    let start = i * CHUNK_SIZE
    let end = start + CHUNK_SIZE >= fileSize ? fileSize : start + CHUNK_SIZE

    // 获取分片数据
    let chunkFile = file.slice(start, end)

    //上传分片视频
    let uploadResult = await uploadVideoHttpRequest(
      {
        chunkFile: chunkFile,
        uploadId: cureentFile.uploadId,
        chunkIndex: i
      },
      {
        progressCallback: (progress) => {
          // 更新进度条显示
          let loaded = progress.loaded
          if (loaded > fileSize) {
            loaded = fileSize
          }
          // 更新上传进度
          cureentFile.uploadSize = i * CHUNK_SIZE + loaded
          cureentFile.uploadPercent = Math.floor((cureentFile.uploadSize / fileSize) * 100)
        },
        errorCallback: (error) => {
          cureentFile.status = STATUS.fail.value as string
          cureentFile.errorMsg = error
        }
      }
    )

    // 上传失败处理
    if (uploadResult.code != 200) {
      return
    }

    // 更新当前分片索引
    cureentFile.chunkIndex = i

    // 如果是最后一个分片
    if (i < chunks - 1) {
      continue
    }

    // 上传完成处理
    cureentFile.status = STATUS.success.value as string
    cureentFile.uploadPercent = 100
    // 自动开始下一个等待中的文件上传
    const nextItem = fileList.value.find((item) => item.status == STATUS.waiting.value)
    if (nextItem) uploadFile(nextItem.uid)
  }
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
  console.log(startUpload.value, '事件')
  fileList.value = []
})
//文件封面
const saveCoverURL = ref('')
const coverImageURL = ref('')
const saveCoverFile = ref<File>()
const uploadVideoElement = ref<any>()

/**
 * 从视频文件生成封面图片（返回 File 对象）
 * 功能：截取视频第一秒画面，返回 File 对象而不是 Base64
 * @param file - 视频文件对象
 * @param coverFileName - 封面文件名（可选）
 * @returns Promise<File> - 解析为 File 对象的 Promise
 */
const generateCoverFileFromVideo = (file: any, coverFileName?: string): Promise<File> => {
  return new Promise((resolve, reject) => {
    // 为视频文件创建临时内存URL
    const videoURL = URL.createObjectURL(file)

    // 获取模板中的video元素引用
    const video = uploadVideoElement.value
    console.log(video)
    // 处理视频加载错误
    video.onerror = () => {
      URL.revokeObjectURL(videoURL)
      reject(new Error('视频加载失败，请检查文件格式'))
    }

    // 设置超时，防止视频加载过久
    const timeout = setTimeout(() => {
      URL.revokeObjectURL(videoURL)
      reject(new Error('封面生成超时，请重试'))
    }, 100000) // 10秒超时

    // 视频元数据加载完成后的回调
    video.onloadeddata = () => {
      clearTimeout(timeout) // 清除超时

      // 处理视频时长小于1秒的情况
      const targetTime = video.duration < 1 ? 0 : 1
      video.currentTime = targetTime
      video.oncanplay = async () => {
        // 获取视频总时长
        duration.value = video.duration
      }
      //  视频跳转到指定时间点后的回调
      video.onseeked = () => {
        // 创建画布元素用于绘制视频帧
        const canvas = document.createElement('canvas')

        // 设置画布尺寸（可以限制最大尺寸以优化性能）
        const maxWidth = 1920
        let canvasWidth = video.videoWidth
        let canvasHeight = video.videoHeight

        // 如果视频宽度超过最大限制，等比例缩放
        if (canvasWidth > maxWidth) {
          const scale = maxWidth / canvasWidth
          canvasWidth = maxWidth
          canvasHeight = Math.floor(canvasHeight * scale)
        }

        canvas.width = canvasWidth
        canvas.height = canvasHeight

        // 获取2D渲染上下文
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          //不能在这里释放资源 如果释放的话滑块截图就会找不到资源
          // URL.revokeObjectURL(videoURL)
          reject(new Error('无法获取画布上下文'))
          return
        }

        // 将视频当前帧绘制到画布上
        ctx.drawImage(video, 0, 0, canvasWidth, canvasHeight)

        // 将画布转换为 Blob（异步）
        canvas.toBlob(
          (blob) => {
            // 释放内存中的视频URL
            // URL.revokeObjectURL(videoURL)

            if (!blob) {
              reject(new Error('封面生成失败，无法创建图片'))
              return
            }

            // 生成封面文件名
            const originalName = file.name || 'video'
            const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '') // 移除扩展名
            const fileName = coverFileName || `${nameWithoutExt}_cover.jpg`

            //  将 Blob 包装成 File 对象
            const coverFile = new File([blob], fileName, {
              type: 'image/jpeg',
              lastModified: Date.now()
            })

            resolve(coverFile)
          },
          'image/jpeg', // 图片格式
          0.9 // 图片质量（0-1，默认0.92）
        )
      }

      // 处理跳转失败的情况
      video.onerror = () => {
        clearTimeout(timeout)
        URL.revokeObjectURL(videoURL)
        reject(new Error('视频帧截取失败'))
      }
    }

    // 设置video元素属性
    video.src = videoURL
    video.crossOrigin = 'anonymous'
  })
}

/**
 * 初始化视频封面函数（返回 File 对象版本）
 * 功能：处理用户上传的视频文件，生成封面 File 对象和预览 URL
 * @param file - 上传的视频文件对象
 */
const initCoverAndGetFile = async (file: UploadRawFile) => {
  console.log('初始化封面并获取 File 对象', file)
  try {
    //  生成封面 File 对象
    const coverFile = await generateCoverFileFromVideo(file)

    console.log('封面 File 对象:', coverFile)

    // 创建本地预览 URL（用于页面显示）
    const previewURL = URL.createObjectURL(coverFile)
    // 同时保存封面数据 Base64格式 （用于页面显示）
    const base64URL = await fileToDataURL(coverFile)

    // 保存封面 File 对象（用于后续上传）
    saveCoverFile.value = coverFile

    // 保存预览 URL
    saveCoverURL.value = base64URL
    coverImageURL.value = base64URL

    //给父组件发送Base文件数据
    emit('saveFile', saveCoverURL.value)

    // console.log('封面预览 URL:', previewURL)
    // console.log('封面 Base64（备用）:', base64URL.substring(0, 50) + '...')

    setTimeout(() => {
      // 为当前分P生成封面列表
      const partitionIndex = fileList.value.length - 1
      initPartitionCoverImages(partitionIndex)
      // initSliderImages()
    }, 100)
    // 返回结果对象（根据需要）
    return {
      file: coverFile,
      previewURL,
      base64URL
    }
  } catch (error) {
    console.error('封面生成失败:', error)

    // 生成默认封面文件作为备选
    const defaultCover = await generateDefaultCoverFile()
    const previewURL = URL.createObjectURL(defaultCover)

    saveCoverFile.value = defaultCover
    saveCoverURL.value = previewURL
    coverImageURL.value = previewURL

    throw error // 可以选择是否继续抛出错误
  }
}

// 发送裁剪指令
const sendOrder = () => {
  if (coverType.value === 1) {
    cutOrder1.value = true
  } else {
    cutOrder2.value = true
  }
  // currentPartitionIndex.value = currentPartitionIndex.value
  // console.log(currentPartitionIndex.value, '完成')
}
// 截取滑块预览的7张图(所有分P)
const initPartitionCoverImages = async (partitionIndex: number) => {
  const video = uploadVideoElement.value
  //当前文件
  const currentFile = fileList.value[partitionIndex]
  if (!video || !currentFile) return
  console.log(currentFile, '当前文件')
  video.crossOrigin = 'anonymous'
  // 获取视频时长
  video.onloadeddata = () => {
    currentFile.duration = video.duration
  }

  const coverImages: string[] = []
  // 生成7张封面
  for (let i = 1; i < 14; i += 2) {
    video.currentTime = duration.value * (i * 0.07143)
    await new Promise<void>((resolve) => {
      video.onseeked = () => {
        // 创建画布元素用于绘制视频帧
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        const context = canvas.getContext('2d')
        context?.drawImage(video, 0, 0, canvas.width, canvas.height)
        const url = canvas.toDataURL('image/jpeg')
        coverImages.push(url)
        resolve()
      }
    })
  }
  // 保存到当前分P
  currentFile.coverImages = coverImages
  // 保存到所有分P封面列表
  allPartitionCovers.value.push({
    partitionIndex,
    covers: coverImages,
    fileName: currentFile.fileName,
    uid: currentFile.uid,
    duration: currentFile.duration || 0
  })
  console.log(allPartitionCovers.value, '所有封面')
}
// 截取滑块预览的7张图
const initSliderImages = async () => {
  // 获取视频元素
  const video = uploadVideoElement.value
  video.crossOrigin = 'anonymous' // 解决跨域问题，也就是提示污染资源无法转换视频
  video.currentTime = 0
  for (let i = 1; i < 14; i += 2) {
    // const timePoint = duration.value * (i / (7 - 1))

    // await seekToTime(video, timePoint)
    // 截取当前帧并转换为base64
    // const imageUrl = captureVideoFrame(video)
    // if (imageUrl) {
    //   sliderImages.value.push(imageUrl)
    //   console.log(`第${i}张截图完成，时间点：${timePoint.toFixed(2)}s`)
    // }
    // 截中间的7张
    video.currentTime = duration.value * (i * 0.07143)
    await new Promise<void>((resolve) => {
      video.onseeked = () => {
        // 创建画布元素用于绘制视频帧
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        const context = canvas.getContext('2d')
        context?.drawImage(video, 0, 0, canvas.width, canvas.height)
        const url = canvas.toDataURL('image/jpeg')
        sliderImages.value.push(url)
        resolve()
      }
    })
  }
}

const seekToTime = (video: any, time: any) => {
  return new Promise<void>((resolve) => {
    // 移除之前的事件监听，避免覆盖
    video.removeEventListener('seeked', onSeeked)

    function onSeeked() {
      video.removeEventListener('seeked', onSeeked) // 执行后移除，避免重复触发
      resolve()
    }

    video.currentTime = time
    video.addEventListener('seeked', onSeeked)
  })
}
// 封装：截取视频当前帧为base64
const captureVideoFrame = (video: any) => {
  try {
    const canvas = document.createElement('canvas')
    // 可选：缩小画布尺寸，减少base64体积（根据需求调整）
    const scale = 0.5 // 缩放到50%，可自定义
    canvas.width = video.videoWidth * scale
    canvas.height = video.videoHeight * scale

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      console.error('获取canvas上下文失败')
      return null
    }

    // 绘制视频帧到画布
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    // 转换为base64（jpeg格式，质量0.8平衡体积和画质）
    const base64Url = canvas.toDataURL('image/jpeg', 0.8)

    // 释放画布资源
    canvas.remove()
    return base64Url
  } catch (error) {
    console.error('截取视频帧失败：', error)
    return null
  }
}
// 处理图片选择事件
const handlePicChange = (event: any) => {
  const file = event.target.files[0]
  const maxSizeInBytes = 5 * 1024 * 1024 // 5MB
  if (!file) {
    return
  }
  if (file.size <= maxSizeInBytes) {
    // 文件大小符合要求，可以继续处理上传逻辑
    const reader = new FileReader()
    reader.onload = (e: any) => {
      picURL.value = e.target.result
    }
    reader.readAsDataURL(file)
  } else {
    // 文件大小超出限制
    message.error('只能上传5M的图片哦')
  }
}
const handlePicDrop = (event: any) => {
  event.preventDefault()
  const file = event.dataTransfer.files[0]
  const maxSizeInBytes = 5 * 1024 * 1024 // 5MB
  if (!file) {
    return
  }
  if (file.type != 'image/png' && file.type != 'image/jpeg') {
    message.error('图片只接收jpg或png格式哦')
    return
  }
  if (file.size <= maxSizeInBytes) {
    // 文件大小符合要求，可以继续处理上传逻辑
    const reader = new FileReader()
    reader.onload = (e: any) => {
      picURL.value = e.target.result
    }
    reader.readAsDataURL(file)
  } else {
    // 文件大小超出限制
    message.error('只能上传5M的图片哦')
  }
}
// 触发图片选择对话框
const selectPic = () => {
  picInput.value.click()
}
const changeCover = (url: string) => {
  console.log(url, '图片')
  saveCoverURL.value = url
  emit('saveFile', url)
  // 换完源后关闭对话框
  dialogVisible.value = false
  // 初始化上传的图片
  picURL.value = ''
}
const changeCurrentPer = (curr: number) => {
  currentPer.value = curr
  const currentTime = curr * duration.value
  selectCoverSlice(currentTime)
}
//初始化拖动滑块选择视频帧
const initDrag = () => {
  const coverSliderRef = coverSlider.value
  const sliderHandleRef = sliderHandle.value
  if (!coverSliderRef || !sliderHandleRef) {
    return
  }

  let isDragging = false // 是否正在拖动
  let offsetX, currPer
  // 鼠标按下事件处理程序
  sliderHandleRef.addEventListener('mousedown', () => {
    isDragging = true
  })

  // 移动端 按下
  sliderHandleRef.addEventListener('touchstart', () => {
    isDragging = true
  })

  // 鼠标移动事件处理程序
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return
    offsetX = e.clientX - coverSliderRef.getBoundingClientRect().left // 鼠标相对进度条左侧的X偏移
    currPer = offsetX / coverSliderRef.getBoundingClientRect().width // 计算进度比例
    // 边界值判定
    currPer = Math.max(0.00001, currPer)
    currPer = Math.min(0.99999, currPer)
    currentPer.value = currPer // 更新
    const currentTime = currPer * duration.value
    selectCoverSlice(currentTime)
  })

  // 移动端 移动
  document.addEventListener(
    'touchmove',
    (e) => {
      if (!isDragging) return
      e.preventDefault()
      offsetX = e.touches[0].clientX - coverSliderRef.getBoundingClientRect().left
      currPer = offsetX / coverSliderRef.getBoundingClientRect().width // 计算进度比例
      // 边界值判定
      currPer = Math.max(0.00001, currPer)
      currPer = Math.min(0.99999, currPer)
      currentPer.value = currPer // 更新
      const currentTime = currPer * currentPer.value
      selectCoverSlice(currentTime)
    },
    { passive: false }
  )

  // 鼠标释放事件处理程序
  document.addEventListener('mouseup', () => {
    isDragging = false
  })

  // 移动端 松开
  document.addEventListener('touchend', () => {
    isDragging = false
  })
}
// 选择视频帧
const selectCoverSlice = (time: any) => {
  // 获取视频元素
  const video = uploadVideoElement.value
  video.crossOrigin = 'anonymous' // 解决跨域问题，也就是提示污染资源无法转换视频
  video.currentTime = time
  // 在视频可以播放时获取这一秒图像
  video.oncanplay = () => {
    // 获取画布元素
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    // 将视频的这一帧绘制到画布上
    const context = canvas.getContext('2d')
    context?.drawImage(video, 0, 0, canvas.width, canvas.height)
    // 将画布内容转换为图像数据URL
    coverImageURL.value = canvas.toDataURL('image/jpeg')
    // emit('saveFile', coverImageURL.value)
  }
}
//切换分P
const switchPartition = async (index: number, isReset: boolean) => {
  currentPartitionIndex.value = index
  // 保存当前选择的分P索引
  lastSelectedPartitionIndex.value = index
  const currentFile = fileList.value[index]

  if (currentFile && currentFile.coverImages) {
    //重置当前分P中的选择进度
    if (isReset) {
      currentPer.value = 0.00001
      const coverFile = await generateCoverFileFromVideo(fileList.value[index].file)
      const base64URL = await fileToDataURL(coverFile)
      selectCoverSlice(currentPer.value)
      emit('saveFile', base64URL)
    }
    // 更新当前封面列表
    sliderImages.value = currentFile.coverImages
    // 重新初始化拖拽
    setTimeout(() => {
      initDrag()
    }, 100)
  }
}
//打开封面选择帧
const openDialog = async () => {
  dialogVisible.value = true
  // 要使用的分P索引
  let targetIndex = lastSelectedPartitionIndex.value
  console.log('要使用的分P索引', targetIndex)

  if (targetIndex === -1 || targetIndex >= fileList.value.length) {
    targetIndex = fileList.value.length - 1
  }
  // 切换到上次选中的分P
  currentPartitionIndex.value = targetIndex
  await switchPartition(currentPartitionIndex.value, false)
  // setTimeout(() => {
  //   initDrag()
  // }, 100)
}
// //初始化封面函数
// const initCover = (file: UploadRawFile) => {
//   console.log('初始化封面', file)
//   //生成封面
//   generateCoverFromFile(file).then((coverURL) => {
//     let url = coverURL as unknown as string
//     saveCoverURL.value = url
//     coverImageURL.value = url
//     console.log(coverURL, '封面')
//   })
// }
// //生成封面函数
// const generateCoverFromFile = (file: any) => {
//   return new Promise((resolve) => {
//     const videoURL = URL.createObjectURL(file)
//     const video = uploadVideoElement.value
//     video.src = videoURL
//     video.crossOrigin = 'anonymous'
//     video.onloadeddata = () => {
//       video.currentTime = 1
//       video.onseeked = () => {
//         const canvas = document.createElement('canvas')
//         canvas.width = video.videoWidth
//         canvas.height = video.videoHeight
//         const ctx = canvas.getContext('2d')
//         ctx?.drawImage(video, 0, 0)
//         const coverURL = canvas.toDataURL('image/jpeg')

//         URL.revokeObjectURL(videoURL) // 释放内存
//         resolve(coverURL)
//       }
//     }
//   })
// }

//删除上传好之后的文件   正在上传的文件或已经
const delFile = async (index: number) => {
  //删除视频封面资源
  //记录被删除的索引
  const deletedIndex = index

  //拿到你当前点击的文件
  const cureentFile = fileList.value[index]
  cureentFile.del = true
  fileList.value.splice(index, 1)
  console.log(fileList.value.length, '长度')

  if (fileList.value.length > 0) {
    //删除的视频如果跟我当前的封面所属的分P索引是一个 就刷新封面
    if (fileList.value.length == deletedIndex)
      await switchPartition(fileList.value.length - 1, true)
  }
  if (cureentFile.fileId) {
    return
  }
  //删除视频文件
  const delRes = await delUploadVideoHttpRequest(cureentFile.uploadId as string)
  console.log(delRes)
}
//继续上传
const restartUpload = (uid: number) => {
  const cureentFile = getFileByUid(uid)
  cureentFile.pause = false
  //重新启动上传
  uploadFile(uid, cureentFile.chunkIndex)
}
//暂停上传
const pauseUpload = (uid: number) => {
  const cureentFile = getFileByUid(uid)
  cureentFile.pause = true
}

// 获取可提交的上传文件列表
const getUploadFileList = () => {
  let failCount = 0 // 统计失败文件数量
  let noUploadCount = 0 // 统计未完成上传文件数量

  // 遍历文件列表进行检查
  for (let i = 0, item; (item = fileList.value[i]), i < fileList.value.length; i++) {
    // 检查失败状态的文件（上传失败或空文件）
    if (item.status == STATUS.fail.value || item.status == STATUS.emptyfile.value) {
      failCount++
      continue
    }

    // 检查未完成状态的文件（正在上传或等待上传）
    if (item.status == STATUS.uploading.value || item.status == STATUS.waiting.value) {
      noUploadCount++
      continue
    }
  }

  // 存在失败文件时的处理
  if (failCount > 0) {
    message.warning('请删除上传失败的文件')
    return null
  }

  // 存在未完成上传文件时的处理
  if (noUploadCount > 0) {
    message.warning('文件还未上传完成无法提交')
    return null
  }

  // 构建可提交的文件列表（只包含必要字段）
  const uploadFileList = fileList.value.map((item) => {
    return {
      uploadId: item.uploadId,
      fileId: item.fileId,
      fileName: item.fileName
    }
  })

  return uploadFileList
}
//是否为编辑页面
const isEditMode = ref(false)
const initUploader = (_startUpload: boolean, videoList: any) => {
  startUpload.value = _startUpload
  if (videoList && videoList.length > 0) {
    isEditMode.value = true
    coverType.value = 2 // 强制默认为“上传封面”模式
  } else {
    isEditMode.value = false
    coverType.value = 1
  }
  fileList.value.splice(0, fileList.value.length)
  videoList.forEach((item: any) => {
    //如果转码成功
    if (item.transferResult == 1) {
      item.status = STATUS.success.value
    } else {
      item.status = STATUS.fail.value
    }
    item.uid = item.fileId
    item.uploadPercent = 100
    fileList.value.push(item)
  })
}

defineExpose({
  getUploadFileList,
  initUploader,
  openDialog
})

onMounted(() => {})

onUnmounted(() => {
  mitter.off('startUpload')
})
</script>

<style lang="less" scoped>
.select-p-file {
  margin-top: 10px;
  .current-p {
    margin-bottom: 10px;
  }
}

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
        color: var(--them_bg);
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

.cover-dialog-header,
.cover-dialog-body,
.cover-dialog-footer {
  width: 800px;
}

.cover-dialog-header {
  border-bottom: 1px solid #e7e7e7;
}

.cover-dialog-footer {
  height: 86px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-dialog-submit {
  width: 128px;
  font-size: 16px;
  padding: 12px 16px;
  color: #fff;
  background-color: var(--brand_pink);
  display: inline-block;
  text-align: center;
  cursor: pointer;
  border-radius: 4px;
  position: relative;
  line-height: 1;
}

.reselect {
  background-color: var(--them_bg);
  color: var(--text_white);
  border-radius: 4px;
  margin-top: 8px;
  width: 100px;
  line-height: 40px;
}
.file-status-manage {
  text-align: center;
  width: 100%;
}

.reselect .iconfont {
  font-size: 20px;
  margin-right: 8px;
}

/* element 元素 */
.cover-dialog :deep(.el-dialog__body) {
  margin: -30px 0 0 0;
  padding: 0;
}
.cover-dialog :deep(.el-dialog) {
  width: auto;
}
.header-tab {
  padding: 0 32px;
  height: 61px;
  display: flex;
}

.header-tab-item {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-right: 29px;
}

.tab-text {
  color: #18191c;
  font-weight: 500;
  font-size: 16px;
  padding: 20px 0 18px 0;
}

.tab-line {
  height: 3px;
  width: 66px;
}

.currentTab .tab-text {
  color: var(--brand_pink);
}

.currentTab .tab-line {
  background-color: var(--brand_pink);
}

.cover-cut-content-pick-bar {
  margin-top: 20px;
  margin-left: 12px;
  width: 704px;
  height: 60px;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}
.cover-slider {
  position: relative;
  background: #e7e7e7;
  box-shadow:
    0 0 2px rgba(0, 0, 0, 0.04),
    0 4px 10px rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  height: 60px;
}

.cover-slider-image-list {
  display: flex;
  position: absolute;
  top: 0;
  width: 100%;
  justify-content: center;
}

.cover-slider-image {
  height: 60px;
  width: 100px;
  border: 1px solid var(--them_bg);
}

.upload-body-content {
  max-width: 830px;
  margin: 0 auto;
  position: relative;
  width: 80%;
}

.upload-wrp {
  margin-top: 20px;
  position: relative;
  border: 2px dashed #ccc;
}

.video-input {
  margin-top: 62px;
  margin-bottom: 32px;
  display: flex;
  justify-content: center;
  position: relative;
  color: #999;
  font-size: 14px;
  text-align: center;
}

.pic-input {
  display: flex;
  justify-content: center;
  position: relative;
  color: #999;
  font-size: 14px;
  text-align: center;
}

.video-input-wrapper {
  flex: 1;
  cursor: pointer;
  padding-bottom: 20px;
  display: inline-block;
}

.pic-input-wrapper {
  flex: 1;
  cursor: pointer;
  padding: 70px 0;
  display: inline-block;
}

.icon-shangchuan {
  font-size: 40px;
}

.slider-handle {
  position: absolute;
  z-index: 5;
  width: 12px;
  height: 66px;
  cursor: pointer;
  background: url('@/assets/slider-handle.png');
  box-sizing: border-box;
  background-size: cover;
  border-radius: 4px;
  top: -3px;
  transform: translateX(-50%);
}

.upload-tips-text {
  font-size: 13px;
  color: #999;
  margin-top: 6px;
}

.upload-btn {
  color: #fff;
  margin: 20px auto;
  width: 200px;
  height: 44px;
  cursor: pointer;
  background: var(--brand_pink);
  border-radius: 4px;
  text-align: center;
  line-height: 44px;
  white-space: nowrap;
}
</style>
