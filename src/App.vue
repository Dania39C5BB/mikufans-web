<template>
  <el-config-provider :locale="zhCn" :message="config">
    <router-view></router-view>
  </el-config-provider>
</template>

<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { onBeforeMount, ref } from 'vue'
import { autoLoginHttpRequest } from './services/api/home'
// import { cookies } from '@/utils/useCookies'

import { useLoginStore, type UserInfo } from './stores/login'
import { get } from 'vue-cookies'
const loginStore = useLoginStore()
//当前配置 message 可以让你使用的当前组件库的消息框上限提示为1次 不会重复叠加显示
const config = ref({
  max: 1
})

//校验自动登录(如果长时间没有登录则会失效)
//如果当你快距离过期时间小于1天他会重新续期
const autoLogin = async () => {
  const token = get('token')
  console.log(token)
  if (!token) {
    return
  }
  const res = await autoLoginHttpRequest()
  saveLoginInfo(res.data)
  console.log(res)
}

const saveLoginInfo = (loginInfo: UserInfo) => {
  if (!loginInfo) {
    loginStore.saveUserInfo(null)
  } else {
    loginStore.saveUserInfo(loginInfo)
  }
}
onBeforeMount(() => {
  autoLogin()
})
</script>

<style lang="less" scoped></style>
