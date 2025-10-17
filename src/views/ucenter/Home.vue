<template>
  <el-card class="box-card">
    <div slot="header">
      <div class="part-title">视频数据</div>
    </div>
    <div class="video-data-list">
      <div
        :class="[
          'video-data-item',
          item.preDataType == currentDataPart.preDataType ? 'active' : ''
        ]"
        v-for="item in dataPartList"
        @click="loadWeekDataHandler(item)"
      >
        <div class="video-data-title">
          <div :class="['name iconfont', item.icon]">{{ item.name }}</div>
          <div class="pre-count">{{ item.preCount }}</div>
        </div>
        <div class="total-count">{{ item.totalCount }}</div>
      </div>
    </div>
  </el-card>

  <el-card class="week-data-panel">
    <div ref="chartRef" class="data-chart"></div>
  </el-card>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref, shallowRef } from 'vue'
import * as echarts from 'echarts'
import {
  getActualTimeStatisticsInfoHttpRequest,
  getWeekStatisticsInfoHttpRequest
} from '@/services/api/ucenter'

// 定义数据项的接口类型
interface DataPartItem {
  name: string
  icon: string
  totalCountKey: string
  preDataType: number
  totalCount: number
  preCount: number
}

const dataPartList = ref<DataPartItem[]>([
  {
    name: '粉丝',
    icon: 'icon-fans',
    totalCountKey: 'fansCount', //可能是userCount
    preDataType: 1,
    totalCount: 0,
    preCount: 0
  },
  {
    name: '播放',
    icon: 'icon-play-solid',
    totalCountKey: 'playCount',
    preDataType: 0,
    totalCount: 0,
    preCount: 0
  },
  {
    name: '评论',
    icon: 'icon-comment-solid',
    totalCountKey: 'commentCount',
    preDataType: 5,
    totalCount: 0,
    preCount: 0
  },
  {
    name: '弹幕',
    icon: 'icon-danmu-solid',
    totalCountKey: 'danMuCount',
    preDataType: 6,
    totalCount: 0,
    preCount: 0
  },
  {
    name: '点赞',
    icon: 'icon-like-solid',
    totalCountKey: 'likeCount',
    preDataType: 2,
    totalCount: 0,
    preCount: 0
  },
  {
    name: '收藏',
    icon: 'icon-collection-solid',
    totalCountKey: 'collectCount',
    preDataType: 3,
    totalCount: 0,
    preCount: 0
  },
  {
    name: '投币',
    icon: 'icon-toubi',
    totalCountKey: 'coinCount',
    preDataType: 4,
    totalCount: 0,
    preCount: 0
  }
])

const currentDataPart = ref(dataPartList.value[0])

const chartRef = ref()
const dataChart = shallowRef()
const init = () => {
  nextTick(() => {
    dataChart.value = echarts.init(chartRef.value)
    loadWeekData()
  })
}

init()

const loadWeekDataHandler = (item: DataPartItem) => {
  currentDataPart.value = item
  loadWeekData()
}

//获取以周为单位的数据(折线图)
const loadWeekData = async () => {
  const res = await getWeekStatisticsInfoHttpRequest(currentDataPart.value.preDataType)

  const dateArray: string[] = []
  const dataCountArray: number[] = []

  res.data.forEach((item) => {
    dateArray.push(item.statisticsDate)
    dataCountArray.push(item.statisticsCount)
  })
  console.log(res, currentDataPart.value.preDataType)

  const option = {
    title: {
      text: `近7天${currentDataPart.value.name}量`
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: [currentDataPart.value.name]
    },
    toolbox: {
      show: true,
      feature: {
        mark: { show: true },
        dataView: { show: true, readOnly: false },
        magicType: { show: true, type: ['line', 'bar'] },
        restore: { show: true },
        saveAsImage: { show: true }
      }
    },
    calculable: true,
    xAxis: [
      {
        type: 'category',
        boundaryGap: false,
        data: dateArray
      }
    ],
    yAxis: [
      {
        type: 'value',
        axisLabel: {
          formatter: '{value}'
        }
      }
    ],
    series: [
      {
        name: currentDataPart.value.name,
        type: 'line',
        data: dataCountArray,
        smooth: true,
        itemStyle: {
          normal: {
            color: '#ff6699'
          }
        }
      }
    ]
  }

  dataChart.value.setOption(option, true)
}

//获取初始化统计信息数据
const actualTimeStatisticsInfo = async () => {
  const res = await getActualTimeStatisticsInfoHttpRequest()
  const totalCountInfo = res.data.totalStatisticsInfo
  const preDayData = res.data.beforeDayDateData

  //把昨天跟全部的统计信息赋值给 dataPartList 对应的字段
  dataPartList.value.forEach((item) => {
    item.totalCount = totalCountInfo[item.totalCountKey]
    item.preCount = preDayData[item.preDataType] ? preDayData[item.preDataType] : 0
  })
}

onMounted(() => {
  actualTimeStatisticsInfo()
})
</script>

<style lang="less" scoped>
.part-title {
  font-size: 18px;
  margin-bottom: 20px;
}
.video-data-list {
  display: grid;
  grid-gap: 20px;
  grid-template-columns: repeat(4, 1fr);
  padding-bottom: 10px;
  .video-data-item {
    cursor: pointer;
    background-color: #f5fcfe;
    padding: 20px;
    border-radius: 5px;
    .video-data-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      .iconfont {
        color: var(--text3);
        font-size: 14px;
        &::before {
          font-size: 20px;
          margin-right: 5px;
          float: left;
        }
      }
      .pre-count {
        color: #ff4684;
      }
    }
    .total-count {
      margin-top: 10px;
      font-weight: bold;
      color: var(--blue);
      font-size: 20px;
    }
  }
  .active {
    background: #ff4684;
    .video-data-title {
      .iconfont {
        color: #fff;
      }
      .pre-count {
        color: #fff;
      }
    }
    .total-count {
      color: #fff;
    }
  }
}

.data-chart {
  height: 400px;
}

.week-data-panel {
  margin-top: 10px;
}
</style>
