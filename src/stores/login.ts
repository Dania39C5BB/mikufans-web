import { ref } from 'vue'
import { defineStore } from 'pinia'
import { localCache } from '@/utils/cache'
export const useLoginStore = defineStore('login', () => {
  // const token = ref<string>(localCache.getCache('token') || '')
  const isLogin = ref<boolean>(false)
  const userInfo = ref<any>(localCache.getCache('userInfo') || null)

  // 用户登录
  const login = async () => {}

  // 设置登录状态（
  const setLogin = (status: boolean) => {
    isLogin.value = status
    // if (!status) clearAuth()
  }

  //保存用户信息
  const saveUserInfo = (userInfo: any) => {
    userInfo.value = userInfo
  }

  return { isLogin, userInfo, setLogin, saveUserInfo, login }
})
