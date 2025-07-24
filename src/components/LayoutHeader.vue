<template>
  <div :class="['header-bar', 'header-bar-' + theme]">
    <div class="menu">
      <router-link to="/" class="iconfont icon-logo">首页</router-link>
    </div>
    <div class="search-body">
      <div class="search-panel">
        <div class="search-panel-inner">
          <div class="input-panel">
            <input type="text" />
            <div class="iconfont icon-search"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="user-panel">
      <div class="user-avatar" @click="login">
        <img src="../assets/user.png" />
      </div>
      <div class="user-panel-item">
        <div class="iconfont icon-message"></div>
        <div>消息</div>
      </div>
      <div class="user-panel-item">
        <div class="iconfont icon-collection"></div>
        <div>收藏</div>
      </div>
      <div class="user-panel-item">
        <div class="iconfont icon-history"></div>
        <div>历史</div>
      </div>
      <div class="user-panel-item">
        <div class="iconfont icon-light"></div>
        <div>创作中心</div>
      </div>
      <div class="btn-upload">
        <el-button type="primary" size="large">
          <span class="iconfont icon-upload"></span>
          <span>投稿</span>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLoginStore } from '@/stores/login'
import { withDefaults } from 'vue'
interface PropsType {
  theme?: 'light' | 'dark'
}

const loginStore = useLoginStore()

const props = withDefaults(defineProps<PropsType>(), {
  theme: 'light'
})

//登录
const login = () => {
  loginStore.setLogin(true)
}
</script>

<style lang="less" scoped>
.header-bar {
  width: 100%;
  height: 64px;
  padding: 0 25px;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  .menu {
    display: flex;
    align-items: center;
    a {
      text-decoration: none;
    }
    .icon-logo {
      font-size: 16px;
      &::before {
        float: left;
        margin-top: -1px;
        font-size: 25px;
        margin-right: 5px;
      }
    }
  }
  .search-body {
    color: #61666d;
    .search-panel {
      margin: 0px auto;
      position: relative;
      max-width: 80%;
      .search-panel-inner {
        width: 100%;
        position: absolute;
        top: 10px;
        left: 0px;
        border: 1px solid #e3e5e7;
        border-radius: 8px;
        overflow: hidden;
        z-index: 1001;
        .input-panel {
          display: flex;
          align-items: center;
          background: #f1f2f3;
          width: 100%;
          input {
            width: 100%;
            border: none;
            background: #f1f2f3;
            border-radius: 5px;
            padding: 8px 5px;
            margin: 3px 10px 3px 10px;
            &:focus {
              outline: none;
            }
          }
          .iconfont {
            font-size: 20px;
            margin-left: 10px;
            color: #2f3238;
            width: 35px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 5px;
            cursor: pointer;
            &:hover {
              background-color: #ddd;
            }
          }
        }
      }
    }
  }
  .user-panel {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    .user-avatar {
      width: 35px;
      height: 35px;
      img {
        width: 100%;
        border-radius: 50%;
      }
    }
    .user-panel-item {
      text-align: center;
      cursor: pointer;
      padding: 0 13px;
      color: #fff;
      .iconfont {
        text-align: center;
        font-size: 20px;
        font-weight: normal;
      }
    }
    .btn-upload {
      margin-left: 10px;
      .el-button {
        background: #fb7299;
        border-radius: 8px;
        padding: 0 20px;
        border: 0;
        .iconfont {
          &::before {
            margin-right: 5px;
          }
        }
      }
    }
  }
}
.header-bar-light {
  color: #fff;
  .menu {
    color: #fff;
  }
  a {
    color: #fff;
  }
}
.header-bar-dark {
  color: #61666d;
  .menu {
    color: #61666d;
  }
  a {
    color: #61666d;
  }
}
</style>
