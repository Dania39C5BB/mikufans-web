<!--
 * @Author: 街角的向阳花屋
 * @Data: Do not edit
 * @LastEditTime: 2025-11-19 16:45:10
 * @LastEditors: Do not edit
 * @FilePath: \mikufans-web\src\views\userHome\Home.vue
-->
<template>
  <div class="home-body">
    <div class="left-content">
      <HomeVideoList></HomeVideoList>
    </div>
    <div class="right-content">
      <div class="part-item">
        <div class="part-title">公告</div>
        <div class="part-content" v-html="userInfo?.noticeInfo || '暂无公告'"></div>
      </div>
      <div class="part-item part-item2">
        <div class="part-title">个人资料</div>
        <div class="part-content">
          <div class="user-info-panel">
            <div class="user-info-item">
              <div class="label">UID</div>
              <div class="value">{{ userInfo?.userId }}</div>
            </div>
            <div class="user-info-item" v-if="userInfo?.birthday">
              <div class="label">生日</div>
              <div class="value">{{ userInfo?.birthday }}</div>
            </div>
            <div class="user-info-item">
              <div class="label">学校</div>
              <div class="value">{{ userInfo?.school || '暂无' }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { UserInfoVO } from '@/services/api/uHome'
import HomeVideoList from './HomeVideoList.vue'
import { useHomeStore } from '@/stores/home'
import { inject } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const homeStore = useHomeStore()
const userInfo = inject<UserInfoVO>('userInfo')
</script>

<style lang="less" scoped>
.home-body {
  display: flex;
  .left-content {
    flex: 1;
    background-color: #fff;
    border-radius: 5px;
    padding: 20px;
  }
  .right-content {
    width: 350px;
    margin-left: 20px;
    .part-item {
      border: 1px solid #f2f2f2;
      border-radius: 5px;
      background-color: #fff;
      padding: 20px;
      margin-bottom: 15px;
      .part-title {
        font-size: 15px;
        font-weight: bold;
        border-bottom: 1px solid #ddd;
        padding-bottom: 15px;
        color: var(--text2);
      }
      .part-content {
        padding-top: 15px;
        color: var(--text2);
        font-size: 13px;
        .user-info-panel {
          .user-info-item {
            margin-top: 8px;
            display: flex;
            .value {
              margin-left: 10px;
              flex: 1;
            }
          }
        }
      }
    }
  }
}
</style>
