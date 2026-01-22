<template>
  <div class="focus-main">
    <div class="focus-main-head">
      <div class="focus-main-title">全部关注</div>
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
.focus-main {
  .focus-main-head {
    display: flex;
    align-items: center;
    margin-bottom: 30px;
    .focus-main-title {
      flex-shrink: 0;
      font-size: 24px;
      line-height: 36px;
      font-weight: 600;
    }
  }
  .relation-content-header {
    display: flex;
    justify-content: space-between;
    font-size: 14px;
  }
}
</style>
