<template>
  <div class="items">
    <div class="item" v-for="item in localData">
      <div class="relation-card">
        <div class="relation-card-avatar">
          <router-link :to="`/user/${item.otherUserId}`" target="_blank">
            <div class="b-avatar" style="height: 80px; width: 80px">
              <div class="b-avatar__canvas">
                <div class="b-avatar__layers center">
                  <div class="b-avatar__layer">
                    <div class="b-avatar__layer__res">
                      <Avatar :avatat="item.otherAvatar" :userId="item.otherUserId"></Avatar>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </router-link>
        </div>
        <div class="relation-card-info">
          <router-link
            :to="`/user/${item.otherUserId}`"
            target="_blank"
            class="relation-card-info__uname"
            >{{ item.otherNickName }}
          </router-link>
          <div class="relation-card-info__sign">
            {{ item.otherPersonIntroduction || '这个人很懒，什么都没有写哦~' }}
          </div>
          <div class="relation-card-info-option">
            <div :class="['follow-btn ', getButtonClass(item)]" @click.prevent.stop="focus(item)">
              <span>
                <el-icon
                  v-if="route.name == 'uhomeFocus'"
                  style="margin-right: 5px; margin-top: 1px"
                  ><Menu
                /></el-icon>
                {{ getButtonText(item) }}
              </span>
              <div class="operation" v-if="route.name == 'uhomeFocus' && item.focusType === 1">
                <div class="operation__panel-item" @click.stop="cancelFocus(item)">取消关注</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { UserFocus } from '@/services/api/uHome'
import { ref, reactive, nextTick, inject, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()

const props = withDefaults(
  defineProps<{
    data: UserFocus[]
  }>(),
  {
    //提供默认值
    data: () => []
  }
)
const localData = ref<UserFocus[]>([])
console.log(localData)

watch(
  () => props.data,
  (newData) => {
    localData.value = [...newData]
  },
  { immediate: true, deep: true }
)

// 获取按钮类名
const getButtonClass = (item: UserFocus): string => {
  if (item.focusType === 1) {
    return 'gray' // 已互粉
  } else {
    return 'be-followed' // 未互粉
  }
}

// 获取按钮文本
const getButtonText = (item: UserFocus): string => {
  if (route.name === 'uhomeFocus') {
    // 关注列表页面
    // 如果 focusType 为 1，显示已互粉或已关注；如果为 0，显示关注
    return item.focusType === 1 ? '已互粉' : '关注'
  } else if (route.name === 'uhomeFans') {
    // 粉丝列表页面
    // 1=已互粉，0=回关
    return item.focusType === 1 ? '已互粉' : '回关'
  }
  return '关注'
}

type FocusUserFn = (userId: string, callback?: () => void) => Promise<void>
type CancelFocusUserFn = (userId: string, callback?: () => void) => Promise<void>

const cancelFocusUser = inject<CancelFocusUserFn>('cancelFocusUser', async () => {})
const focusUser = inject<FocusUserFn>('focusUser', async () => {})

//取消关注
const cancelFocus = async (item: UserFocus) => {
  // 在 localData 中找到该用户
  const index = localData.value.findIndex((user) => user.otherUserId === item.otherUserId)

  if (index !== -1) {
    // 立即更新本地状态，触发视图更新
    // 将 focusType 设置为 0 (代表未关注状态，样式会变回蓝色)
    localData.value[index].focusType = 0
  }
  await cancelFocusUser(item.otherUserId, () => {})
}

//关注
const focus = async (item: UserFocus) => {
  //  在 localData 中找到该用户
  const index = localData.value.findIndex((user) => user.otherUserId === item.otherUserId)

  if (index !== -1) {
    // 如果已经是关注状态(1)，再次点击通常不处理
    // 如果当前是未关注(0)，则改为已关注(1)
    if (localData.value[index].focusType !== 1) {
      localData.value[index].focusType = 1
    }
  }
  await focusUser(item.otherUserId, () => {})
}
</script>

<style lang="less" scoped>
.items {
  margin-top: 30px;
  column-gap: 32px;
  row-gap: 20px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  .relation-card {
    display: flex;
    height: 118px;
    flex: none;
    align-items: center;
    justify-content: space-between;
    padding: 16px 0 18px;
    .relation-card-avatar {
      cursor: pointer;
      width: 80px;
      height: 80px;
      .b-avatar {
        position: relative;
        pointer-events: none;
      }
      .b-avatar__canvas {
        width: 120px;
        height: 120px;
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        .b-avatar__layers {
          position: absolute;
          left: 0;
          right: 0;
          top: 0;
          bottom: 0;
          .b-avatar__layer {
            width: 80px;
            height: 80px;
            opacity: 1;
            border-radius: 50%;
          }
          .b-avatar__layer__res {
            width: 100%;
            height: 100%;
            isolation: isolate;
            overflow: hidden;
            background-size: cover;
            background-repeat: no-repeat;
            background-position: center;
          }
        }
        .center {
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
        }
      }
    }
    .relation-card-info {
      margin-left: 20px;
      display: flex;
      flex-direction: column;
      flex: 1;
      padding-top: 15px;
      .relation-card-info__uname {
        font-size: 16px;
        font-weight: 500;
        color: var(--text);
        transition: color 0.2s;
        display: -webkit-box;
        overflow: hidden;
        word-break: break-all;
        line-break: anywhere;
        text-overflow: ellipsis;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        &:hover {
          color: var(--brand_blue) !important;
        }
      }
      .relation-card-info__sign {
        margin-top: 6px;
        margin-bottom: 8px;
        font-size: 12px;
        color: var(--text2);
        display: -webkit-box;
        overflow: hidden;
        word-break: break-all;
        line-break: anywhere;
        text-overflow: ellipsis;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
      }
      .relation-card-info-option {
        display: flex;
        align-items: center;
        position: relative;
        .operation {
          opacity: 0;
          transition: all 0.2s;
          position: absolute;
          min-width: 122px;
          padding: 5px 0;
          border-radius: 8px;
          text-align: center;
          top: 100%;
          margin-top: 5px;
          background-color: var(--text_white);
          border: 1px solid var(--v_line_regular);
          -webkit-box-shadow: 0 8px 40px 0 rgba(0, 0, 0, 0.1);
          box-shadow: 0 8px 40px rgba(0, 0, 0, 0.1);
          .operation__panel-item {
            margin: 5px;
            height: 35px;
            line-height: 35px;
            transition: all 0.2s;
            border-radius: 5px;
            &:hover {
              background-color: var(--v_line_regular);
            }
          }
        }
        .follow-btn {
          cursor: pointer;
          display: flex;
          justify-content: center;
          align-items: center;
          width: 96px;
          height: 35px;
          border-radius: 6px;
          color: var(--text_white);
          background-color: var(--brand_blue);
          transition: background-color 0.3s;
          span {
            display: flex;
            align-items: center;
            font-size: 14px;
            font-weight: 700;
          }
          &:hover .operation {
            opacity: 1;
          }
        }
        .gray {
          background-color: var(--graph_bg_thin);
          color: var(--text3);
        }
        .be-followed {
          color: var(--brand_blue);
          border: 1px solid var(--brand_blue);
          background-color: transparent;
          &:hover {
            background-color: var(--brand_blue_thin);
          }
        }
      }
    }
  }
  :deep(.avatar) {
    width: 100%;
    height: 100%;
    a {
      display: block;
      width: 100%;
      height: 100%;
    }
    .cover {
      width: 100% !important;
      height: 100% !important;
    }
  }
}
@media (min-width: 1340px) {
  .items {
    column-gap: 38px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }
  .items > *:nth-child(1) {
    display: block !important;
  }
}
@media (min-width: 1100px) {
  .items {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }
  .items > *:nth-child(1) {
    display: block !important;
  }
}
@media (min-width: 0) {
  .items {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
  .items > *:nth-child(1) {
    display: block !important;
  }
}
.user-list {
}
</style>
