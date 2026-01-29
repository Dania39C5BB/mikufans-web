<template>
  <commonDialog
    :show="dialogConfig.show"
    :title="dialogConfig.title"
    :buttons="dialogConfig.buttons"
    width="500px"
    :show-cancel="false"
    :padding="dialogConfig.padding"
    @close="dialogConfig.show = false"
  >
    <el-form :model="formData" :rules="rules" ref="formDataRef" label-width="80px" @submit.prevent>
      <!-- 第一步 -->
      <template v-if="step == 1">
        <el-form-item label="列表名称" prop="">
          <el-input
            clearable
            placeholder="请填写名称"
            v-model="formData.seriesName"
            :maxlength="100"
            show-word-limit
          ></el-input>
        </el-form-item>
        <el-form-item label="列表简介" prop="">
          <el-input
            type="textarea"
            clearable
            placeholder="请填写简介(选填)"
            v-model="formData.seriesDescription"
            :maxlength="200"
            resize="none"
            :rows="5"
            show-word-limit
          ></el-input>
        </el-form-item>
      </template>

      <!-- 第二步 -->
      <template v-if="step == 2">
        <el-scrollbar max-height="400px">
          <el-checkbox-group v-model="formData.videoIdsArr">
            <div class="video-item" v-for="item in videoList">
              <div class="check">
                <el-checkbox :value="item.videoId" />
              </div>
              <div class="cover">
                <Cover :source="item.videoCover"></Cover>
              </div>
              <div class="video-info">
                <div class="video-name">{{ item.videoName }}</div>
                <div class="play-info">
                  <div class="iconfont icon-play2">{{ item.playCount }}</div>
                  <div class="create-time">格式化时间</div>
                </div>
              </div>
            </div>
          </el-checkbox-group>
        </el-scrollbar>
      </template>

      <!-- opType三种情况的操作 -->
    </el-form>
    <div class="op-btns">
      <el-button type="default" @click="cancel" v-if="step == 1 || opType == 2">取消</el-button>
      <el-button type="primary" @click="nextStep" v-if="step == 1 && opType != 1">下一步</el-button>
      <el-button type="primary" @click="preStep" v-if="step == 2 && opType != 2">上一步</el-button>
      <el-button type="primary" @click="submit" v-if="step == 2 || opType == 1">确定</el-button>
    </div>
  </commonDialog>
</template>

<script setup lang="ts">
import type { VideoInfo } from '@/services/api/home'
import {
  uHomeSeriesIdVideoListHttpRequest,
  uHomeSeriesSaveSeriesVideo,
  uHomeSeriesSaveVideoSeries
} from '@/services/api/uHome'
import message from '@/utils/message'
import { ref, nextTick } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const emit = defineEmits(['reload'])

type FormData = {
  seriesDescription: string
  seriesName: string
  videoIdsArr?: (string | number)[]
  videoIds: string
  seriesId: number
}

const show = ref(false)
const formData = ref({} as FormData)
const formDataRef = ref()
const step = ref(1) //默认第一步
//在新建合集的时候是否需要显示下一步和上一步的操作按钮
const opType = ref(0) //0：新增系列和增加视频 1：编辑系列 2：增加视频

const rules = {
  seriesName: [{ required: true, message: '请输入名称' }]
}

const dialogConfig = ref({
  show: false,
  title: '标题',
  buttons: [],
  padding: 0
})

//显示视频集合弹窗 并且重置表单
// [[AnchorID|showVideoSeriesEdit]]
const showVideoSeriesEdit = async (data: any, _opType = 0) => {
  await loadVideoList() //在这里弹窗显示的时候调用只需要调一次
  opType.value = _opType
  if (_opType == 0 || _opType == 1) {
    step.value = 1
  } else if (_opType == 2) {
    step.value = 2
  }
  dialogConfig.value.show = true
  nextTick(() => {
    formDataRef.value.resetFields()
    formData.value = Object.assign({}, data)
    formData.value.videoIdsArr = []
    formData.value.videoIds = ''
  })
}

//下一步
const nextStep = () => {
  formDataRef.value.validate(async (valid: boolean) => {
    if (!valid) {
      return
    }

    step.value = 2
    //加载视频列表 如果在这里调用的话每次都会频繁调用(在弹窗刚开始加载的时候就调用只需要一次)[[#AnchorID|showVideoSeriesEdit]]
    // loadVideoList()
  })
}

//上一步
const preStep = () => {
  step.value = 1
}

//取消
const cancel = () => {
  dialogConfig.value.show = false
}

//确定
const submit = () => {
  formDataRef.value.validate(async (valid: boolean) => {
    if (!valid) {
      return
    }

    let params = Object.assign({}, formData.value)

    if (params.videoIdsArr?.length == 0 && step.value == 2) {
      message.warning('请选择视频')
      return
    }

    params.videoIds = params.videoIdsArr?.join(',') as string
    delete params.videoIdsArr
    console.log(opType.value)
    //根据操作类型 添加视频合集或者在合集里面添加视频
    const res =
      opType.value == 2
        ? await uHomeSeriesSaveVideoSeries(params)
        : await uHomeSeriesSaveSeriesVideo(params)
    if (res.code == 200) {
      message.success('保存成功')
    }
    dialogConfig.value.show = false
    emit('reload')
  })
}

const videoList = ref<VideoInfo[]>([])

const loadVideoList = async () => {
  const res = await uHomeSeriesIdVideoListHttpRequest(route.params.seriesId as unknown as number)

  videoList.value = res.data
}

defineExpose({
  showVideoSeriesEdit
})
</script>

<style lang="less" scoped>
:deep(.el-checkbox-group) {
  font-size: 13px;
  line-height: normal;
}
.op-btns {
  text-align: right;
}

.video-item {
  display: flex;
  margin-bottom: 10px;
  padding-right: 15px;
  align-items: center;
  .check {
    width: 30px;
  }
  .cover {
    width: 100px;
  }
  .video-info {
    flex: 1;
    margin-left: 5px;
    min-width: 0;
    .video-name {
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .play-info {
      margin-top: 5px;
      font-size: 13px;
      color: var(--text3);
      display: flex;
      justify-content: space-between;
      .iconfont {
        font-size: 13px;
        &::before {
          font-size: 16px;
          margin-right: 3px;
        }
      }
    }
  }
}
</style>
