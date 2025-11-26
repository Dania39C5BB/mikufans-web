<template>
  <div class="message-item">
    <Avatar :avatar="data.sendUserAvatar" :user-id="data.userId" />
    <div class="user-info-panel">
      <div class="user-info">
        <router-link :to="`/user/${data.sendUserId}`" class="user-name" target="_blank">
          {{ data.sendUserName }}
        </router-link>
        <span class="title-info">
          {{ convertTitle() }}
        </span>
      </div>
      <template v-if="data.messageType == 4">
        <div class="comment">{{ data.extendDto.messageContent }}</div>
        <div class="reply" v-if="data.extendDto.messageContentReply">
          {{ data.extendDto.messageContentReply }}
        </div>
      </template>
      <div class="send-time">
        {{ formateDate(data.createTime) }}
        <span class="iconfont icon-delete" @click="delMessage(data.messageId)"></span>
      </div>
    </div>

    <div class="video-cover">
      <router-link :to="`/video/${data.videoId}`" target="_blank">
        <Cover :source="data.videoCover"></Cover>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { UserMessage } from '@/services/api/message'
import { formateDate } from '@/utils/utilsFun'
import { ref, reactive, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()
const emit = defineEmits(['delMessage'])

const props = defineProps<{ data: UserMessage }>()

const MESSAGE_TYPE = {
  2: '点赞',
  3: '收藏',
  4: '评论'
}

const convertTitle = () => {
  if (props.data.messageType == 4) {
    if (props.data.extendDto.messageContentReply) {
      return '在视频中回复了你的评论'
    }
    return '在视频中发表了评论'
  } else {
    //我们使用的索引是对象的键之一，即keyof typeof MESSAGE_TYPE 它表示的是对象MESSAGE_TYPE的所有键的联合类型
    return `${MESSAGE_TYPE[props.data.messageType as keyof typeof MESSAGE_TYPE]}了视频`
  }
}

const delMessage = (messageId: number) => {
  emit('delMessage', messageId)
}
</script>

<style lang="less" scoped>
.message-item {
  display: flex;
  padding: 10px 5px;
  border-bottom: 1px solid #ddd;
  align-items: center;
  .user-info-panel {
    margin-left: 10px;
    flex: 1;
    .user-info {
      .user-name {
        font-weight: bold;
        color: var(--text);
        text-decoration: none;
      }
      .title-info {
        margin-left: 5px;
        color: var(--text3);
        font-size: 13px;
      }
    }
    .comment {
      font-size: 13px;
      margin-top: 5px;
      color: var(--text2);
    }
    .reply {
      border-left: 1px solid #ddd;
      padding-left: 5px;
      font-size: 12px;
      margin-top: 5px;
    }
    .send-time {
      margin-top: 5px;
      font-size: 12px;
      color: var(--text3);
    }
    .icon-delete {
      font-size: 14px;
      cursor: pointer;
      margin-left: 10px;
    }
  }
  .video-cover {
    margin-left: 10px;
    width: 100px;
  }
}
</style>
