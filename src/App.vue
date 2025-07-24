<template>
  <el-config-provider :locale="zhCn" :message="config">
    <router-view></router-view>
  </el-config-provider>
</template>

<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { ref } from 'vue'

//当前配置 message 可以让你使用的当前组件库的消息框上限提示为1次 不会重复叠加显示
const config = ref({
  max: 1
})
</script>

<style lang="less" scoped></style>
