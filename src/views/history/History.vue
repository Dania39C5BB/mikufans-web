<template>
  <div class="history-list">
    <div class="top-info">
      <div class="title">
        <div class="iconfont icon-wating"></div>
        <div class="text">历史记录</div>
      </div>
      <div>
        <el-button type="primary" @click="clearHistory">清空历史记录</el-button>
      </div>
    </div>
    <el-timeline>
      <div class="data-list">
        <data-load-more-list
          :data-source="dataSource"
          :loading="loadingData"
          :loading-more="loadingMore"
          layout-type="line"
          @load-data="loadDataList"
        >
          <template #default="{ data }">
            <el-timeline-item center :timestamp="formateDate(data.lastUpdateTime)" placement="top">
              <el-card>
                <div class="history-item">
                  <div class="cover" @click="goDetail(data.videoId)">
                    <Cover :source="data.videoCover"></Cover>
                  </div>
                  <div class="video-info">
                    <div @click="goDetail(data.videoId)">
                      {{ data.videoName || '已失效视频' }}
                    </div>
                  </div>
                  <div class="op-btns">
                    <div class="iconfont icon-delete" @click="delHistory(data.videoId)"></div>
                  </div>
                </div>
              </el-card>
            </el-timeline-item>
          </template>
        </data-load-more-list>
      </div>
    </el-timeline>
  </div>
</template>

<script setup lang="ts">
import {
  cleanHistoryVideo,
  deleteHistoryVideo,
  historyLoadDataList,
  type VideoPlayHistory
} from '@/services/api/history'
import type { PaginationResultVO } from '@/services/api/video'
import { useNavActionStore } from '@/stores/navAcrionStore'
import { confirmDelete } from '@/utils/confirm'
import message from '@/utils/message'
import { formateDate } from '@/utils/utilsFun'
import { ref, reactive, nextTick, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const navActionStore = useNavActionStore()
const route = useRoute()
const router = useRouter()

const loadingMore = ref(true)
const loadingData = ref(true)
const dataSource = ref<PaginationResultVO<VideoPlayHistory>>({
  totalCount: 0,
  pageSize: 0,
  pageNo: 0,
  pageTotal: 0,
  list: []
})

const loadDataList = async (isMore?: boolean) => {
  if (!isMore) {
    dataSource.value.list = []
    loadingData.value = true
  } else {
    loadingMore.value = true
  }
  // 计算正确的页码
  const nextPageNo = isMore ? dataSource.value?.pageNo || 1 : 1
  try {
    const res = await historyLoadDataList(nextPageNo)

    // 关键：直接更新现有对象的属性，不创建新对象
    if (isMore) {
      // 加载更多：合并列表
      dataSource.value.list = [...dataSource.value.list, ...res.data.list]
      console.log(dataSource.value.list, '数据')
    } else {
      // 初始加载：替换列表
      dataSource.value.list = res.data.list
    }

    // 更新其他分页属性
    dataSource.value.pageNo = res.data.pageNo
    dataSource.value.pageSize = res.data.pageSize
    dataSource.value.pageTotal = res.data.pageTotal
    dataSource.value.totalCount = res.data.totalCount
  } catch (error) {
    console.error('加载失败:', error)
  } finally {
    loadingData.value = false
    loadingMore.value = false
  }

  // loadingData.value = true
  // const res = await historyLoadDataList(params.pageNo)
  // loadingData.value = false

  // const dataList = dataSource.value?.list || []
  // //合并数据包含分页信息
  // //1. 合并分页信息里面包含第一页的完整数据
  // dataSource.value = Object.assign({}, res.data)
  // //2. 如果合并数据的时候页码大于1就代表有更多数据这时候我只需要合并里面的列表数据就可以
  // if (dataSource.value.pageNo > 1) {
  //   // 合并历史记录的数据列表
  //   dataSource.value.list = dataList.concat(res.data.list)
  // }
}
loadDataList()

// 清空历史记录
const clearHistory = async () => {
  confirmDelete('所有记录', async () => {
    await cleanHistoryVideo()
    message.success('清除成功')
  })
}

const goDetail = (videoId: string) => {
  router.push(`/video/${videoId}`)
}

//删除单个视频的记录
const delHistory = async (videoId: string) => {
  confirmDelete('该视频的播放记录', async () => {
    await deleteHistoryVideo(videoId)
    message.success('删除成功')
    //过滤掉我删除的视频
    if (dataSource.value?.list) {
      dataSource.value.list = dataSource.value?.list.filter((item) => item.videoId != videoId)
    }
  })
}

onMounted(() => {
  navActionStore.setShowHeader(true)
  navActionStore.setFixedHeader(true)
  navActionStore.setFixedCategory(false)
  navActionStore.setShowCategory(false)
})
</script>

<style lang="less" scoped>
.history-list {
  margin: 20px auto 0px;
  width: 1200px;
  .top-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    .title {
      display: flex;
      align-items: center;
      font-size: 16px;
    }
    .icon-wating {
      font-size: 16px;
      padding-top: 4px;
      &::before {
        margin-right: 5px;
        font-size: 22px;
        color: #e3936c;
        float: left;
      }
    }
  }
  .data-list {
    .history-item {
      margin-top: 10px;
      display: flex;
      align-items: center;
      .cover {
        width: 200px;
      }

      .video-info {
        flex: 1;
        margin-left: 10px;
        cursor: pointer;
        color: var(--blue3);
      }
      .op-btns {
        .iconfont {
          cursor: pointer;
          color: #e3936c;
        }
      }
    }
  }
}
</style>
