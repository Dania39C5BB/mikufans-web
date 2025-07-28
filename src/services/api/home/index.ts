import HttpRequestAPI from '@/services'
import type { UserInfo } from '@/stores/login'
//TS 类型声明

/**
 * 登录
 */
interface LoginUserDto {
  email: string
  password: string
  checkCode: string
  checkCodeKey: string
}
/**
 * 用户信息
 */
interface TokenUserInfoDto {
  userId: string
  nickName: string
  avatar: string
  // token过期时间戳，单位：毫秒
  expireTime: number
  token: string
  fansCount: number
  currentCoinCount: number
  focusCount: number
}
/**
 * 注册
 */
export interface UserInfoDto {
  nickName: string
  email: string
  password: string
  checkCode: string
  checkCodeKey: string
}
/**
 * 用户的硬币数 粉丝数 关注数等信息
 */
export interface UserCountInfoDto {
  fansCount: number
  focusCount: number
  currentCoinCount: number
}

/**
 *
 * @param 获取验证码接口
 * @returns
 */
export const getCodeApi = () => {
  return HttpRequestAPI.get<{
    checkCode: string
    checkCodeKey: string
  }>({
    url: '/web/account/checkCode',
    data: { showLoading: true }
  })
}

/**
 *
 * @param data 登录接口信息
 * @returns
 */
export const loginHttpRequest = (data: LoginUserDto) => {
  return HttpRequestAPI.post<TokenUserInfoDto>({
    url: '/web/account/login',
    data
  })
}

/**
 *
 * @param data 注册接口
 * @returns
 */
export const registerHttpRequest = (data: UserInfoDto) => {
  return HttpRequestAPI.post<UserInfo>({
    url: '/web/account/register',
    data: { showLoading: true, ...data }
  })
}

/**
 * 获取用户的硬币数 粉丝数 关注数等信息
 * @returns
 */
export const getUserCountInfo = () => {
  return HttpRequestAPI.get<UserCountInfoDto>({
    url: '/web/account/getUserCountInfo'
  })
}

/**
 * 自动登录
 * @returns
 */
export const autoLoginHttpRequest = () => {
  return HttpRequestAPI.get<UserInfo>({
    url: '/web/account/autoLogin'
  })
}

/**
 * 退出登录
 * @returns
 */
export const logoutLoginHttpRequest = () => {
  return HttpRequestAPI.get<UserInfo>({
    url: '/web/account/logout'
  })
}
