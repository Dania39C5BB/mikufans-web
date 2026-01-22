<template>
  <div class="fans-main">
    <div class="fans-main-head">
      <div class="fans-main-title">我的粉丝</div>
    </div>
    <div class="relation-content">
      <UserList :data="data"></UserList>
    </div>
  </div>
</template>

<script setup lang="ts">
import UserList from './UserList.vue'

const props = withDefaults(
  defineProps<{
    data: any[]
  }>(),
  {
    //提供默认值
    data: () => []
  }
)
</script>

<style lang="less" scoped>
.fans-main {
  .fans-main-head {
    display: flex;
    align-items: center;
    margin-bottom: 30px;
    .fans-main-title {
      flex-shrink: 0;
      font-size: 24px;
      line-height: 36px;
      font-weight: 600;
    }
  }
  .items {
  }
}
</style>
