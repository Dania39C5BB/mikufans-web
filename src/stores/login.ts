import { ref } from 'vue'
import { defineStore } from 'pinia'
import { localCache } from '@/utils/cache'

// 类型声明
export interface UserInfo {
  avatar?: string | undefined | File
  currentCoinCount: number
  expireTime: number
  fansCount?: number | null
  focusCount?: number | null
  nickName: string
  token: string
  userId: string
}

type UserInfoOrEmpty = UserInfo | null

export const useLoginStore = defineStore('login', () => {
  const isLogin = ref<boolean>(false)
  const userInfo = ref<UserInfoOrEmpty>()

  // 用户登录
  const login = async () => {}

  // 设置登录状态（
  const setLogin = (status: boolean) => {
    isLogin.value = status
  }

  //保存用户信息
  const saveUserInfo = (userInfoData: UserInfoOrEmpty) => {
    userInfo.value = userInfoData
  }

  return { isLogin, userInfo, setLogin, saveUserInfo, login }
})
