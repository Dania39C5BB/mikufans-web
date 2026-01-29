<template>
  <!-- TODO 需要设置动态的max-width -->
  <div class="main-container" style="max-width: 2000px; min-width: 1250px">
    <div
      class="user-info-head"
      :style="{
        'background-image': `url(${getLocalImage('uhome-bg/' + userInfo.theme + '.png')})`
      }"
    >
      <LayoutHeader></LayoutHeader>
      <div class="header-upinfo-bg-shadow">
        <div class="top"></div>
        <div class="bottom"></div>
      </div>
      <div class="user-info-panel">
        <div class="user-info-avatar">
          <Avatar :width="80" :avatar="userInfo?.avatar"></Avatar>
          <!-- 后期可以仿照BiliBili的功能重新修改一下 -->
          <div v-if="mysefl" class="change-avatar-btn" @click="updateUserInfo">更换头像</div>
        </div>
        <div style="width: 100%; display: flex; align-items: self-end">
          <div class="user-info-detail">
            <div class="user-name">
              <div>{{ userInfo?.nickName }}</div>
              <!-- <div class="iconfont icon-edit" @click="updateUserInfo" v-if="mysefl"></div> -->
            </div>
            <div class="introduction">
              <div class="editable">
                <input
                  class="editable-input"
                  type="text"
                  :placeholder="userInfo?.personIntroduction || '请编辑个性签名'"
                />
              </div>
            </div>
          </div>
          <div class="user-info-them-btn" @click="switchThem" v-if="mysefl">
            <img src="@/assets/pf.svg" style="width: 20px" alt="" />
          </div>
        </div>
      </div>
    </div>
  </div>
  <div
    class="user-home-body-container"
    :style="{
      'max-width': 2000 + 'px',
      'min-width': 1250 + 'px'
      // 'background-image': `url(${getLocalImage('uhome-bg/' + userInfo.theme + '.png')})`
    }"
  >
    <div class="user-home-body">
      <div class="nav-bar__main-left">
        <div class="nav-tab">
          <router-link
            :class="[
              'nav-item iconfont',
              item.icon,
              item.pathNames.includes(route.name as string) ? 'active' : ''
            ]"
            v-for="item in navList"
            :to="item.path"
          >
            {{ item.name }}
          </router-link>
        </div>
      </div>
      <div class="search">
        <el-input
          placeholder="搜视频"
          style="width: 200px"
          v-model="videoName"
          @keyup.enter="searchVideo"
        >
          <template #suffix>
            <div class="iconfont icon-search"></div>
          </template>
        </el-input>
      </div>
      <div class="nav-bar__main-right">
        <div class="count-info">
          <router-link class="count-item" v-if="mysefl" :to="`/user/${currentUserId}/focus`">
            <div class="title-info">关注数</div>
            <div class="count-value">{{ userInfo?.focusCount || 0 }}</div>
          </router-link>
          <div class="count-item" v-else>
            <div class="title-info">关注数</div>
            <div class="count-value">{{ userInfo?.focusCount || 0 }}</div>
          </div>
          <router-link class="count-item" v-if="mysefl" :to="`/user/${currentUserId}/fans`">
            <div class="title-info">粉丝数</div>
            <div class="count-value">{{ userInfo?.fansCount || 0 }}</div>
          </router-link>
          <div class="count-item" v-else>
            <div class="title-info">粉丝数</div>
            <div class="count-value">{{ userInfo?.fansCount || 0 }}</div>
          </div>
          <div class="count-item">
            <div class="title-info">获赞数</div>
            <div class="count-value">{{ userInfo?.likeCount || 0 }}</div>
          </div>
          <div class="count-item">
            <div class="title-info">播放数</div>
            <div class="count-value">{{ userInfo?.playCount || 0 }}</div>
          </div>
        </div>
      </div>
      <!-- <div class="user-info-panel">
        <div class="avatar">
          <Avatar :width="80" :avatar="userInfo?.avatar" @click="updateUserInfo"></Avatar>
        </div>
        <div class="user-info">
          <div class="user-name">
            <div>{{ userInfo?.nickName }}</div>
            <div
              :class="['iconfont', userInfo?.sex == 0 ? 'icon-sexw' : 'icon-sexm']"
              v-if="userInfo?.sex == 0 || userInfo?.sex == 1"
            ></div>
            <div v-else>未知性别</div>
            <div class="iconfont icon-edit" @click="updateUserInfo" v-if="mysefl"></div>
          </div>
          <div class="introduction">
            {{ userInfo?.personIntroduction || '这个人很懒~什么都没有' }}
          </div>
        </div>

        <div class="focus-panel" v-if="!mysefl">
          <div
            v-if="userInfo?.haveFocus"
            class="btn-focus btn-cancel-focus"
            @click="cancelFocusUser(currentUserId)"
          >
            取消关注
          </div>
          <div v-else class="btn-focus" @click="focusUser(currentUserId)">关注</div>
        </div>
      </div>
      <div class="home-nav">
        <div class="nav-panel">
          <router-link
            :class="[
              'nav-item iconfont',
              item.icon,
              item.pathNames.includes(route.name as string) ? 'active' : ''
            ]"
            v-for="item in navList"
            :to="item.path"
          >
            {{ item.name }}
          </router-link>
        </div>
        <div class="search">
          <el-input
            placeholder="搜视频"
            style="width: 200px"
            v-model="videoName"
            @keyup.enter="searchVideo"
          >
            <template #suffix>
              <div class="iconfont icon-search"></div>
            </template>
          </el-input>
        </div>
       
      </div>
      <div class="user-home-content">
        <router-view></router-view>
      </div> -->
    </div>
    <!-- 切换主题 -->
    <!-- <div class="change-them-btn" @click="switchThem" v-if="mysefl"></div> -->
  </div>
  <div
    class="user-home-body-container"
    :style="{
      'max-width': 2000 + 'px',
      'min-width': 1250 + 'px',
      border: 'none'
      // 'background-image': `url(${getLocalImage('uhome-bg/' + userInfo.theme + '.png')})`
    }"
  >
    <div class="user-home-content">
      <router-view></router-view>
    </div>
  </div>

  <UserInfoEdit ref="userInfoEditRef" @reload="loadUserInfo"></UserInfoEdit>
  <UserHomeThem ref="userHomeThemRef" @change-theme="changeTheme"></UserHomeThem>
</template>

<script setup lang="ts">
import UserInfoEdit from './UserInfoEdit.vue'
import UserHomeThem from './UserHomeThem.vue'
import LayoutHeader from '@/components/LayoutHeader.vue'
import type { UserInfoVO } from '@/services/api/uHome'
import {
  cancelFocusUserHttpRequest,
  focusUserHttpRequest,
  userInfoHttpRequest
} from '@/services/api/uHome'
import { getLocalImage } from '@/utils/utilsFun'
import { computed, provide, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHomeStore } from '@/stores/home'

const route = useRoute()
const router = useRouter()
const loginStore = useHomeStore()

//当前登录的用户ID
const currentUserId = route.params.userId as string

const videoName = ref('')

//导航列表
const navList = [
  {
    path: '/user/' + currentUserId,
    name: '主页',
    icon: 'icon-home',
    pathNames: ['uhome', 'uhomeFans', 'uhomeFocus']
  },
  {
    path: '/user/' + currentUserId + '/video',
    name: '投稿',
    icon: 'icon-play',
    pathNames: ['uhomeMyVideo']
  },
  {
    path: '/user/' + currentUserId + '/series',
    name: '视频列表',
    icon: 'icon-playlist',
    pathNames: ['uhomeSeries', 'uhomeSeriesDetail']
  },
  {
    path: '/user/' + currentUserId + '/collection',
    name: '收藏',
    icon: 'icon-collection',
    pathNames: ['collection']
  }
]

//拿当前登录的用户ID 跟你跳转路由的用户ID做对比 查看是否是自己
const mysefl = computed(() => {
  return loginStore.userInfo?.userId == currentUserId
})
const userInfo = ref<UserInfoVO>({} as UserInfoVO)

provide('userInfo', userInfo)

//获取用户信息
const loadUserInfo = async () => {
  const res = await userInfoHttpRequest(currentUserId)

  userInfo.value = res.data
}
loadUserInfo()

//更新用户信息 userHomeThemRef
const userInfoEditRef = ref()
const updateUserInfo = () => {
  userInfoEditRef.value?.show(userInfo.value)
}

//取消关注
const cancelFocusUser = async (userId: string, changeCountType = 0, fn?: Function) => {
  await cancelFocusUserHttpRequest(userId)
  if (changeCountType == 0) {
    userInfo.value.haveFocus = false
    userInfo.value.fansCount--
  } else {
    userInfo.value.focusCount--
  }
  if (fn) {
    fn()
  }
}

//关注
const focusUser = async (userId: string, changeCountType = 0, fn?: Function) => {
  //判断有没有登录
  if (!loginStore.userInfo) {
    loginStore.setLogin(true)
    return
  }
  const res = await focusUserHttpRequest(userId)
  if (changeCountType == 0) {
    userInfo.value.haveFocus = true
    userInfo.value.fansCount++
  } else {
    userInfo.value.focusCount++
  }
  if (fn) {
    fn()
  }
}

const searchVideo = () => {
  router.push({
    path: `/user/${route.params.userId}/video`,
    query: {
      videoName: videoName.value
    }
  })
}

//切换主题背景
const userHomeThemRef = ref()
const switchThem = () => {
  userHomeThemRef.value?.show(userInfo.value.theme)
}
const changeTheme = (theme: number) => {
  userInfo.value.theme = theme
}

provide('cancelFocusUser', (userId: string, fn: Function) => {
  cancelFocusUser(userId, 1, fn)
})

provide('focusUser', (userId: string, fn: Function) => {
  focusUser(userId, 1, fn)
})
</script>

<style lang="less" scoped>
.user-info-head {
  position: relative;
  height: 200px;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  // background-attachment: fixed;
  margin: 0px auto;
  .header-upinfo-bg-shadow {
    pointer-events: none;
    z-index: 1;
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    .top {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: 106px;
      background: linear-gradient(180deg, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0));
    }
    .bottom {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 117px;
      background: linear-gradient(180deg, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.5));
    }
  }
  .user-info-panel {
    position: absolute;
    z-index: 2;
    left: 50%;
    transform: translateX(-50%);
    bottom: 20px;
    min-width: 1250px;
    display: flex;
    align-items: center;
    .user-info-avatar {
      margin-right: 10px;
      position: relative;
      .change-avatar-btn {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-size: 14px;
        opacity: 0;
        transition: opacity 0.3s;
      }
      &:hover {
        .change-avatar-btn {
          opacity: 1;
        }
      }
    }
    .user-info-them-btn {
      cursor: pointer;
      width: 34px;
      height: 34px;
      color: #fff;
      border-radius: 6px;
      display: flex;
      justify-content: center;
      align-items: center;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background-color: rgba(255, 255, 255, 0.24);
      transition: all 0.3s;
      &:hover {
        background-color: rgba(255, 255, 255, 0.4);
      }
    }
    .user-info-detail {
      width: 100%;
      flex: 1;
      display: flex;
      flex-direction: column;
      color: #fff;
      margin-right: 50px;
      .user-name {
        font-weight: bold;
        font-size: 20px;
        padding: 0 4px;
        margin-bottom: 8px;
      }
      .introduction {
        flex: 1;
        width: 100%;
        .editable-input {
          color: #fff;
          width: 100%;
          height: 100%;
          padding: 0 4px;
          background-color: transparent;
          transition:
            background-color 0.3s,
            color 0.3s;
          color: #fff;
          overflow: hidden;
          word-break: break-all;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          line-clamp: 1;
          -webkit-box-orient: vertical;
          outline: 0;
          border: none;
          font-size: inherit;
          font-family: inherit;
          font-weight: bold;
          font-size: 13px;
          &::placeholder {
            color: #fff;
          }
          &:hover {
            background-color: rgba(255, 255, 255, 0.2);
            box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.5);
          }
        }
      }
    }
  }
}

// .header-fixed {
//   background-color: #fff;
//   height: 64px;
//   margin: 0px auto;
//   box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
// }

.user-home-body-container {
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  margin: 0px auto;
  border-bottom: 1px solid #eeeeee;
  .user-home-content {
    width: 1250px;
    display: flex;
    margin: 20px auto;
    align-items: center;
    justify-content: space-between;
    :deep(.home-body) {
      width: 100%;
    }
    :deep(.left-content) {
      padding-top: 0;
    }
  }
  .user-home-body {
    margin: 0px auto;
    position: relative;
    // min-height: calc(100vh - 64px);
    width: 1250px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 64px;
    .nav-bar__main-right {
      flex: 1;
      display: flex;
      justify-content: flex-end;
      .count-info {
        display: flex;
        text-align: center;
        font-size: 13px;
        a:hover {
          .title-info {
            transition: all 0.5s;
            color: var(--blue2);
          }
          transition: all 0.5s;
          color: var(--blue2);
        }

        .count-item {
          padding: 0px 10px;
          cursor: pointer;
          text-decoration: none;

          .title-info {
            color: var(--text3);
          }

          .count-value {
            margin-top: 5px;
          }
        }
      }
    }
    .nav-tab {
      display: flex;
      align-items: center;
      margin-right: 50px;
    }
    .nav-item {
      text-decoration: none;
      margin-right: 35px;
      position: relative;
      display: flex;
      align-items: center;
      color: var(--text2);
      line-height: 50px;
      font-size: 14px;

      &::before {
        margin-right: 5px;
        font-size: 20px;
      }

      &:hover {
        color: var(--blue);
      }
    }
    .active {
      color: var(--blue);

      &::after {
        content: '';
        border: 2px solid var(--blue);
        position: absolute;
        top: 100%;
        margin-top: 5px;
        left: 0;
        width: 100%;
      }
    }

    // .header {
    //   width: 250px;
    //   overflow: hidden;
    // }

    // .user-info-panel {
    //   background: #fff;
    //   position: relative;
    //   padding: 5px 30px 15px 0px;
    //   border-radius: 0px 0px 5px 5px;
    //   display: flex;
    //   align-items: center;

    //   .avatar {
    //     position: absolute;
    //     left: 5px;
    //     top: -10px;
    //   }

    //   .user-info {
    //     flex: 1;
    //     color: var(--text);
    //     margin-left: 100px;

    //     .user-name {
    //       font-size: 16px;
    //       display: flex;
    //       align-items: center;
    //       font-weight: bold;
    //       .iconfont {
    //         font-weight: normal;
    //         margin-left: 10px;
    //         color: var(--text3);
    //         cursor: pointer;
    //       }
    //       .icon-sexw {
    //         font-size: 20px;
    //         color: #f25d8e;
    //       }
    //       .icon-sexm {
    //         font-size: 20px;
    //         color: #5fd4f2;
    //       }
    //     }

    //     .introduction {
    //       color: var(--text3);
    //       margin-top: 5px;
    //       min-height: 20px;
    //     }
    //   }

    //   .focus-panel {
    //     .btn-focus {
    //       background-color: #f25d8e;
    //       color: #fff;
    //       padding: 8px 25px;
    //       border-radius: 5px;
    //       cursor: pointer;
    //       &:hover {
    //         opacity: 0.7;
    //       }
    //     }

    //     .btn-cancel-focus {
    //       background-color: #fff;
    //       color: var(--text);
    //       border: 1px solid #ddd;
    //     }
    //   }
    // }

    // .home-nav {
    //   top: 0;
    //   position: static;
    //   margin-top: 10px;
    //   background: #fff;
    //   border-radius: 5px;
    //   display: flex;
    //   align-items: center;
    //   padding: 0px 20px;
    //   z-index: 1000;
    //   box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);

    //   .nav-panel {
    //     display: flex;
    //     align-items: center;

    //     .nav-item {
    //       text-decoration: none;
    //       margin-right: 35px;
    //       position: relative;
    //       display: flex;
    //       align-items: center;
    //       color: var(--text2);
    //       line-height: 50px;
    //       font-size: 14px;

    //       &::before {
    //         margin-right: 5px;
    //         font-size: 20px;
    //       }

    //       &:hover {
    //         color: var(--blue);

    //         &::after {
    //           content: '';
    //           border: 2px solid var(--blue);
    //           position: absolute;
    //           bottom: 0;
    //           left: 0;
    //           width: 100%;
    //         }
    //       }
    //     }
    //     .active {
    //       color: var(--blue);

    //       &::after {
    //         content: '';
    //         border: 2px solid var(--blue);
    //         position: absolute;
    //         bottom: 0;
    //         left: 0;
    //         width: 100%;
    //       }
    //     }
    //   }

    //   .search {
    //     margin-left: 20px;
    //     flex: 1;
    //   }
  }
}

// .change-them-btn {
//   position: absolute;
//   top: 64px;
//   right: 0;
//   width: 58px;
//   height: 49px;
//   background-image: url('../../assets/theme-trigger.png');
//   background-position: 0px 0px;
//   background-repeat: no-repeat;
//   cursor: pointer;
//   &:hover {
//     background-position: -522px 0px;
//   }
// }
</style>
