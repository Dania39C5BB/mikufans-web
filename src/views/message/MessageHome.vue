<template>
  <div class="message-panel">
    <div class="left-panel">
      <div class="message-title">消息中心</div>
      <div
        v-for="item in messageNav"
        @click="selectMessageType(item)"
        :class="['message-part', route.params.messageType == item.messageTypeCode ? 'active' : '']"
      >
        <div :class="['iconfont', item.icon]">{{ item.name }}</div>
        <div class="message-count" v-if="item.noReadCount > 0">
          {{ item.noReadCount > 99 ? '99+' : item.noReadCount }}
        </div>
      </div>
    </div>
    <div class="right-panel">
      <div class="home" v-if="!route.params.messageType">
        <div class="iconfont icon-message"></div>
      </div>
      <div class="message-list" v-else>
        <data-grid-list :gridCount="0" :data-source="dataSource" @load-data="loadDataList">
          <template #default="{ data }">
            <MessageSysType
              v-if="data.messageType == 1"
              :data="data"
              @delMessage="delMessage"
            ></MessageSysType>
          </template>
        </data-grid-list>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  getNoReadCountGroup,
  loadMessageList,
  readAllMessage,
  type UserMessage
} from '@/services/api/message'
import type { PaginationResponse } from '@/services/types/common'
import { useHomeStore } from '@/stores/home'
import { ref, reactive, nextTick, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MessageSysType from './MessageSysType.vue'
import { useNavActionStore } from '@/stores/navAcrionStore'
const navAcrionStore = useNavActionStore()
navAcrionStore.setShowCategory(false)
// 定义消息导航项接口
interface MessageNavItem {
  name: string
  messageTypeCode: string
  messageType: number
  noReadCount: number
  icon: string
}
const route = useRoute()
const router = useRouter()

const loginStore = useHomeStore()

const messageNav = ref([
  {
    name: '系统通知',
    messageTypeCode: 'sys',
    messageType: 1,
    noReadCount: 0,
    icon: 'icon-sys-message'
  },
  {
    name: '收到的赞',
    messageTypeCode: 'like',
    messageType: 2,
    noReadCount: 0,
    icon: 'icon-good'
  },
  {
    name: '收到收藏',
    messageTypeCode: 'collection',
    messageType: 3,
    noReadCount: 0,
    icon: 'icon-collection'
  },
  {
    name: '评论和@',
    messageTypeCode: 'comment',
    messageType: 4,
    noReadCount: 0,
    icon: 'icon-comment'
  }
])

const curMessageNav = ref({} as MessageNavItem)

const selectMessageType = (item: MessageNavItem) => {
  readAll(item)
  loginStore.readMessageCount(item.noReadCount)
  curMessageNav.value = item
  router.push(`/message/${item.messageTypeCode}`)
  loadDataList()
}

const dataSource = ref<PaginationResponse<UserMessage[]>>()

const loadDataList = async () => {
  let params = {
    messageType: curMessageNav.value.messageType,
    pageNo: dataSource.value?.pageNo || 1
  }
  const res = await loadMessageList(params.messageType, params.pageNo)
  dataSource.value = res.data
}

const readAll = async (item: MessageNavItem) => {
  if (item.noReadCount == 0) {
    return
  }
  await readAllMessage(item.messageType)
  item.noReadCount = 0
}

onMounted(() => {
  if (!route.params.messageType) {
    return
  }
  curMessageNav.value = messageNav.value.find((item) => {
    return item.messageTypeCode == route.params.messageType
  }) as MessageNavItem
  loadDataList()
})
//获取每个类型的消息未读数量
const getMessageNoReadCount = async () => {
  const res = await getNoReadCountGroup()

  messageNav.value.forEach((nav) => {
    const messageTypeData = res.data.find((item) => {
      return item.messageType == nav.messageType
    })
    if (messageTypeData) {
      nav.noReadCount = messageTypeData.messageCount
    }
  })
}
getMessageNoReadCount()

const delMessage = (id: number) => {}
</script>

<style lang="less" scoped>
.message-panel {
  display: flex;
  height: calc(100vh - 180px);
  width: 1200px;
  margin: 0px auto;
  .left-panel {
    background-image: url(../../assets/creation_bg.png);
    background-repeat: no-repeat;
    background-size: 100% auto;
    background-color: #fff;
    width: 200px;
    border-radius: 5px;
    padding: 20px 10px;
    border: 1px solid #ddd;
    margin: 10px 0px;
    .message-title {
      font-size: 20px;
      line-height: 45px;
      padding-left: 10px;
      font-weight: 600;
      color: #262626;
    }
    .message-part {
      cursor: pointer;
      line-height: 50px;
      border-radius: 5px;
      padding: 0px 10px;
      align-items: center;
      display: flex;
      align-items: center;
      font-size: 14px;
      &:hover {
        background-color: #f8f8f8;
      }
      .iconfont {
        &::before {
          margin-right: 5px;
        }
      }

      .message-count {
        background-color: #f56c6c;
        color: #fff;
        padding: 0px 4px;
        height: 20px;
        min-width: 20px;
        line-height: 20px;
        display: inline-block;
        border-radius: 5px;
        text-align: center;
        margin-left: 5px;
        font-size: 12px;
      }
    }
    .active {
      color: var(--blue);
      background-color: #f8f8f8;
    }
  }
  .right-panel {
    flex: 1;
    margin-left: 10px;
    background-color: #fff;
    border-radius: 5px;
    border: 1px solid #ddd;
    margin: 10px 0px;
    margin-left: 10px;
    .home {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      .iconfont {
        font-size: 200px;
        color: #ececec;
      }
    }
    .message-list {
      height: 100%;
      padding: 10px;
      overflow: auto;
    }
  }
}
</style>
