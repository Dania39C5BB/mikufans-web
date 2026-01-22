<template>
  <div class="header">
    <router-link to="/" class="logo">主站</router-link>
    <div class="user-info">
      <Avatar
        class="avatar"
        :avatar="homeStore.userInfo?.avatar"
        :user-id="homeStore.userInfo?.userId"
        :width="35"
      ></Avatar>
    </div>
  </div>
  <div class="ucenter-body">
    <div class="left-side">
      <router-link to="/ucenter/postVideo" class="upload-btn iconfont icon-upload"
        >投稿</router-link
      >
      <div class="menu-list">
        <el-menu :router="true" :default-active="defaultActive" :default-openeds="defaultOpeneds">
          <template v-for="item in menuList" :key="item.path">
            <el-menu-item :index="item.path" v-if="!item.children">
              <span :class="['iconfont', 'icon-' + item.icon]"></span>
              <span class="title">{{ item.name }}</span>
            </el-menu-item>
            <el-sub-menu v-else :index="item.path">
              <template #title>
                <span :class="['iconfont', 'icon-' + item.icon]"></span>
                <span class="title">{{ item.name }}</span>
              </template>
              <el-menu-item v-for="sub in item.children" :key="sub.path" :index="sub.path">
                <span class="title">{{ sub.name }}</span>
              </el-menu-item>
            </el-sub-menu>
          </template>
        </el-menu>
      </div>
    </div>
    <div class="right-content">
      <div class="right-content-inner">
        <router-view></router-view>
      </div>
    </div>
  </div>
  <Account v-if="homeStore.isLogin"></Account>
</template>

<script setup lang="ts">
import { useHomeStore } from '@/stores/home'
import Account from '../account/Account.vue'
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const homeStore = useHomeStore()

const defaultActive = ref()
const defaultOpeneds = ref<any[]>([])

const menuList = [
  {
    name: '首页',
    path: '/ucenter/home',
    icon: 'home'
  },
  {
    name: '内容管理',
    path: '/ucenter/content',
    icon: 'content',
    children: [
      {
        name: '稿件管理',
        path: '/ucenter/video'
      }
    ]
  },
  {
    name: '互动管理',
    path: '/ucenter/hudong',
    icon: 'hudong',
    children: [
      {
        name: '评论管理',
        path: '/ucenter/comment'
      },
      {
        name: '弹幕管理',
        path: '/ucenter/danmu'
      }
    ]
  }
]

//默认展开
const init = () => {
  menuList.forEach((item) => {
    defaultOpeneds.value.push(item.path)
  })
}
init()

watch(
  () => route,
  (newVal, oldVal) => {
    defaultActive.value = route.path
  },
  { immediate: true, deep: true }
)
</script>

<style lang="less" scoped>
.header {
  width: 100%;
  background: #fff;
  height: 60px;
  position: fixed;
  box-shadow: 0 2px 10px 0 rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0px 20px;
  z-index: 100;
  .logo {
    text-decoration: none;
    color: var(--text);
    font-size: 16px;
  }
}
.ucenter-body {
  padding-top: 60px;
  display: flex;
  min-height: calc(100vh);
  .left-side {
    width: 200px;
    height: calc(100vh-60px);
    background-color: #fff;
    border-right: 1px solid #f4f4f4;
    text-align: center;
    overflow: auto;
    .upload-btn {
      background-color: var(--them_bg);
      display: inline-block;
      color: #fff;
      padding: 10px 40px;
      margin: 20px auto;
      text-decoration: none;
      cursor: pointer;
      &::before {
        margin-right: 5px;
      }
      &:hover {
        opacity: 0.8;
      }
    }
    .menu-list {
      :deep(.el-menu) {
        border-right: none;
      }
      .iconfont {
        font-size: 13px;
        display: flex;
        align-items: center;
        width: 20px;
        font-size: 18px;
        margin-right: 15px;
      }
      .sub-menu {
        padding-left: 36px;
      }
      :deep(.el-menu-item) {
        height: 46px;
        padding-left: 30px;
      }
      :deep(.el-sub-menu__title) {
        padding-left: 30px;
      }
    }
  }
  .right-content {
    flex: 1;
    height: calc(100vh - 60px);
    overflow: auto;
    .right-content-inner {
      width: 1300px;
      background-color: #fff;
      margin: 20px auto;
      padding-top: 20px;
      min-height: calc(100vh-100px);
    }
  }
}
</style>
