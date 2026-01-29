<!--
 * @Author: 街角的向阳花屋
 * @Data: Do not edit
 * @LastEditTime: 2025-11-19 17:44:49
 * @LastEditors: Do not edit
 * @FilePath: \mikufans-web\src\views\userHome\FocusFansList.vue
-->
<template>
  <div class="body-container">
    <div class="relation-aside">
      <div class="vui_collapse">
        <div class="vui_collapse_item" v-for="(item, index) in sidebarList" :key="index">
          <div class="vui_collapse_item_header">{{ item.sidebarName }}</div>
          <div class="vui_collapse_item_content">
            <div class="relation-collapse-creatr" v-if="item.sidebarName == '全部关注'">
              新建分组。。。。。
            </div>
            <div class="vui_sidebar">
              <div
                :class="[
                  'follow-sidebar-item',
                  route.name == item.sidebarActive ? 'vui_sidebar-item--active' : ''
                ]"
                @click="goFansOrFansList(item)"
              >
                <div class="vui_sidebar-item">
                  <div class="vui_sidebar-item-title">
                    <div class="svg"></div>
                    <div class="text" style="-webkit-line-clamp: 1">{{ item.name }}</div>
                  </div>
                  <div class="vui_sidebar-item-right">
                    {{
                      item.sidebarActive == 'uhomeFocus' ? sidebarCounts.focus : sidebarCounts.fans
                    }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- <div class="body-title">
        {{ route.name == 'uhomeFocus' ? '我的关注' : '我的粉丝' }}
      </div> -->
    </div>

    <Focus v-if="route.name == 'uhomeFocus'" :data="dataSource?.list"></Focus>
    <Fans v-else :data="dataSource?.list"></Fans>
    <!-- <DataList :data-source="dataSource" @load-data="loadDataList">
      <template #default="{ data }">
        <div class="data-item">
          <Avatar :avatat="data.otherAvatar" :userId="data.otherUserId"></Avatar>
          <div class="user-info">
            <div class="nick-name">
              <router-link :to="`/user/${data.otherUserId}`" target="_blank" class="a-link">
                {{ data.otherNickName }}
              </router-link>
            </div>
            <div class="introduction">
              {{ data.otherPersonIntroduction || '这个人还没有填写简介~~' }}
            </div>
          </div>
          <div class="op-btns">
            <div class="focus-eachother" v-if="data.focusType == 1">已互粉</div>
            <el-button
              v-if="route.name == 'uhomeFocus' || data.focusType == 1"
              type="primary"
              link
              @click="cancelFocus(data.otherUserId)"
            >
              取消关注
            </el-button>
            <el-button
              v-if="route.name == 'uhomeFans' && data.focusType == 0"
              type="primary"
              @click="focus(data.otherUserId)"
            >
              关注
            </el-button>
          </div>
        </div>
      </template>
    </DataList> -->
  </div>
</template>

<script setup lang="ts">
import { uHomeLoadFocusList, uHomeLoadFansList, type UserFocus } from '@/services/api/uHome'
import type { PaginationResponse } from '@/services/types/common'
import { ref, reactive, nextTick, watch, inject, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Focus from './Focus.vue'
import Fans from './Fans.vue'
const route = useRoute()
const router = useRouter()

const sidebarList = ref([
  { sidebarName: '我的关注', name: '全部关注', path: '', sidebarActive: 'uhomeFocus' },
  { sidebarName: '我的粉丝', name: '我的粉丝', path: '', sidebarActive: 'uhomeFans' }
])

const sidebarCounts = reactive({
  focus: 0,
  fans: 0
})

const dataSource = ref<PaginationResponse<UserFocus>>({} as PaginationResponse<UserFocus>)

const loadDataList = async () => {
  let params = {
    pageNo: dataSource.value.pageNo || 1
  }
  if (route.name == 'uhomeFans') {
    // 如果是粉丝页
    const result = await uHomeLoadFansList(params.pageNo)
    dataSource.value = result.data
    // 单独更新粉丝数
    sidebarCounts.fans = result.data.totalCount
  } else {
    // 如果是关注页
    const result = await uHomeLoadFocusList(params.pageNo)
    dataSource.value = result.data
    // 单独更新关注数
    sidebarCounts.focus = result.data.totalCount
  }
}

// 初始化粉丝和关注数量
// 防止用户刚进来时，只加载了当前页面的数字，另一个页面的数字是0
const initAllCounts = async () => {
  // 并行请求一次第一页的数据，只为了获取 totalCount
  const [focusRes, fansRes] = await Promise.all([uHomeLoadFocusList(1), uHomeLoadFansList(1)])

  if (focusRes.data) sidebarCounts.focus = focusRes.data.totalCount
  if (fansRes.data) sidebarCounts.fans = fansRes.data.totalCount
}
onMounted(() => {
  initAllCounts()
})

watch(
  () => route.name,
  (newVal) => {
    if (newVal == 'uhomeFans' || newVal == 'uhomeFocus') {
      console.log(route)
      loadDataList()
    }
  },
  { immediate: true, deep: true }
)

type FocusUserFn = (userId: string, callback?: () => void) => Promise<void>
type CancelFocusUserFn = (userId: string, callback?: () => void) => Promise<void>

const cancelFocusUser = inject<CancelFocusUserFn>('cancelFocusUser', async () => {})
const focusUser = inject<FocusUserFn>('focusUser', async () => {})

const cancelFocus = async (userId: string) => {
  await cancelFocusUser(userId, () => {
    loadDataList()
  })
}
const focus = async (userId: string) => {
  await focusUser(userId, () => {
    loadDataList()
  })
}
// item: (typeof sidebarList.value)[number]  //索引访问类型写法，用于从数组中提取元素类型
const goFansOrFansList = (item: (typeof sidebarList.value)[number]) => {
  if (item.sidebarName == '我的粉丝') {
    router.push({
      path: `/user/${route.params.userId}/fans`
    })
  } else {
    router.push({
      path: `/user/${route.params.userId}/focus`
    })
  }
}
</script>

<style lang="less" scoped>
.relation-aside {
  max-height: calc(100vh - 84px);
  padding-bottom: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-gutter: stable;
  flex-shrink: 0;
  margin-right: 16px;
  width: var(--aside-width);
  --aside-width: 195px;
  .vui_collapse_item {
    transition: 0.3s;
    border-bottom: 1px solid #e3e5e7;
    padding-bottom: 15px;
  }
  .vui_collapse_item_header {
    line-height: 48px;
    font-size: 20px;
  }
  .vui_sidebar {
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 14px;
    .follow-sidebar-item {
      font-size: 14px;
      height: 52px;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-radius: 6px;
      cursor: pointer;
      margin-bottom: 10px;
    }
    .vui_sidebar-item {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      height: 100%;
      border-radius: 6px;
      transition: all 0.3s;
      &:hover {
        background: #e3e5e7;
      }
    }
    .vui_sidebar-item-right {
    }
    .vui_sidebar-item-title {
      .vui_sidebar-item-title {
        .text {
          max-width: 145px;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      }
    }
    .vui_sidebar-item--active {
      color: var(--text_white);
      background-color: var(--brand_blue);
      &:hover {
        .vui_sidebar-item {
          background-color: var(--brand_blue) !important;
        }
      }
    }
  }
}
.body-container {
  background-color: #fff;
  border-radius: 5px;
  display: flex;
  .body-title {
    font-size: 18px;
    color: #6d757a;
    border-bottom: 1px solid #e5e9ef;
    padding: 0px 0px 10px 0px;
  }
  .data-item {
    display: flex;
    align-items: center;
    padding: 10px;
    .user-info {
      flex: 1;
      margin: 0px 10px;
      .introduction {
        margin-top: 10px;
        font-size: 13px;
        color: #6d757a;
        overflow: hidden;
        white-space: nowrap;
        width: 100%;
        text-overflow: ellipsis;
        padding-right: 10px;
      }
    }
    .op-btns {
      display: flex;
      align-items: center;
      .focus-eachother {
        margin-right: 10px;
        color: var(--text3);
      }
    }
  }
}
</style>
