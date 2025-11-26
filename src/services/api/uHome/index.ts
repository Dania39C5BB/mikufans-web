import HttpRequestAPI from '@/services'
import type { VideoInfo } from '../home'
import type { PaginationResponse, UserAction } from '@/services/types/common'

//TS 类型声明

/**
 * 视频详情类型
 */
// 用户信息类型
export interface UserInfoVO {
  userId: string
  nickName: string
  avatar: string
  sex: number
  personIntroduction: string
  noticeInfo: string
  grade: string
  birthday: string
  school: string
  fansCount: number
  focusCount: number
  likeCount: number
  playCount: number
  haveFocus: boolean
  theme: number
}

/**
 * 更新用户信息Dto
 */
export interface UpdateUserInfoDto {
  userId: string
  nickName: string
  avatar: string
  sex: number
  personIntroduction: string
  noticeInfo: string
  birthday: string
  school: string
}

/**
 * 个人主页的视频合集列表
 */
export interface UserVideoSeriesList {
  seriesId: number | string
  seriesName?: string
  seriesDescription?: string
  userId?: string
  sort?: number
  updateTime?: string
  cover?: string
  videoInfoList?: VideoInfo[]
}

/**
 * 视频合集详情
 */
export interface UserVideoSeriesVideo {
  seriesId: number | string
  videoId: string
  userId: string
  sort: number
  videoName: string
  videoCover: string
  playCount: string
  createTime: string
}
export interface UserVideoSeries {
  seriesId: number
  seriesName: string
  seriesDescription: string
  userId: string
  sort: number
  updateTime: string
  cover: string
  videoInfoList: VideoInfo[]
}
export interface VideoSeriesDetailVO {
  userVideoSeries: UserVideoSeries
  seriesVideoList: UserVideoSeriesVideo[]
}

/**
 * 关注和粉丝列表
 */
export interface UserFocus {
  userId: string
  focusUserId: string
  focusTime: string
  otherNickName: string
  otherUserId: string
  otherAvatar: string
  otherPersonIntroduction: string
  focusType: number
}

/**
 * 获取用户信息
 * @returns UserInfoVO
 */
export const userInfoHttpRequest = (userId: string) => {
  return HttpRequestAPI.get<UserInfoVO>({
    url: `/web/uHome/getUserInfo?userId=${userId}`
  })
}

/**
 * 取消关注用户
 * @returns null
 */
export const cancelFocusUserHttpRequest = (focusUserId: string) => {
  const data = new FormData()
  data.append('focusUserId', String(focusUserId))
  return HttpRequestAPI.post<null>({
    url: `/web/uHome/cancelFocusUser`,
    data
  })
}

/**
 * 关注用户
 * @returns null
 */
export const focusUserHttpRequest = (focusUserId: string) => {
  const data = new FormData()
  data.append('focusUserId', String(focusUserId))
  return HttpRequestAPI.post<null>({
    url: `/web/uHome/focusUser`,
    data
  })
}

/**
 * 更新用户信息
 * @returns null
 */
export const updateUserInfoHttpRequest = (data: UpdateUserInfoDto) => {
  return HttpRequestAPI.post<null>({
    url: `/web/uHome/updateUserInfo`,
    data
  })
}

/**
 * 获取主页下的视频列表
 * @returns PaginationResponse
 */
export const uHomeVideoHttpRequest = (params: {
  userId: string
  pageNo?: number
  type?: number
  orderType?: number
  VideoName?: string
}) => {
  return HttpRequestAPI.get<PaginationResponse<VideoInfo>>({
    url: `/web/uHome/loadVideoList`,
    params
  })
}

/**
 * /获取个人主页的视频合集列表
 * @returns UserVideoSeriesList[]
 */
export const uHomeSeriesVideoHttpRequest = (userId: string) => {
  return HttpRequestAPI.get<UserVideoSeriesList[]>({
    url: `/web/uHome/series/loadUserVideoSeries?userId=${userId}`
  })
}

/**
 * 获取视频列表的合集
 * @returns UserVideoSeriesList[]
 */
export const uHomeSeriesListHttpRequest = (userId: string) => {
  return HttpRequestAPI.get<UserVideoSeriesList[]>({
    url: `/web/uHome/series/loadVideoSeries?userId=${userId}`
  })
}

/**
 * 根据合集ID获取视频列表(如果没有合集ID 那么就是用户的所有视频列表)
 * @returns VideoInfo[]
 */
export const uHomeSeriesIdVideoListHttpRequest = (seriesId: number) => {
  return HttpRequestAPI.get<VideoInfo[]>({
    url: `/web/uHome/series/loadAllVideo`,
    params: { seriesId }
  })
}

/**
 * 创建视频合集并添加视频到合集
 * @returns null
 */
export const uHomeSeriesSaveSeriesVideo = (dataForm: {
  seriesId?: number
  seriesName: string
  seriesDescription: string
  videoIds?: string
}) => {
  const data = new FormData()
  if (dataForm.seriesId) {
    data.append('seriesId', String(dataForm.seriesId))
  }
  data.append('seriesName', String(dataForm.seriesName))
  data.append('description', String(dataForm.seriesDescription))
  data.append('videoIds', String(dataForm.videoIds))

  return HttpRequestAPI.post<null>({
    url: `/web/uHome/series/saveVideoSeries`,
    data: data
  })
}

/**
 * 在视频集合里面添加视频
 * @returns null
 */
export const uHomeSeriesSaveVideoSeries = (data: { seriesId: number; videoIds: string }) => {
  return HttpRequestAPI.post<null>({
    url: `/web/uHome/series/saveSeriesVideo`,
    data
  })
}

/**
 *  更新视频合集的排序
 * @returns null
 */
export const uHomeUpdateSeriesSort = (seriesIds: string) => {
  const formData = new FormData()
  formData.append('seriesIds', String(seriesIds))
  return HttpRequestAPI.post<null>({
    url: `/web/uHome/series/updateSeriesSort`,
    data: formData
  })
}

/**
 *  获取视频合集详情
 * @returns VideoSeriesDetailVO
 */
export const uHomeUpdateSeriesDetail = (seriesId: number) => {
  return HttpRequestAPI.get<VideoSeriesDetailVO>({
    url: `/web/uHome/series/loadVideoSeriesDetail?seriesId=${seriesId}`
  })
}

/**
 *  删除合集中的视频
 * @returns null
 */
export const uHomeDelSeriesVideo = (seriesId: number, videoId?: string) => {
  return HttpRequestAPI.delete<null>({
    url: `/web/uHome/series/deleteSeriesInVideo?seriesId=${seriesId}&videoId=${videoId}`
  })
}

/**
 *  获取我的收藏列表
 * @returns <PaginationResponse<UserAction>>
 */
export const uHomeLoadUserCollectList = (userId: string, pageNo?: number) => {
  return HttpRequestAPI.get<PaginationResponse<UserAction>>({
    url: `/interact/uHome/loadUserCollectList?userId=${userId}&pageNo=${pageNo}`
  })
}
/**
 *  获取关注列表
 * @returns <PaginationResponse<UserFocus>>
 */
export const uHomeLoadFocusList = (pageNo?: number) => {
  return HttpRequestAPI.get<PaginationResponse<UserFocus>>({
    url: `/web/uHome/loadFocusList?pageNo=${pageNo}`
  })
}
/**
 *  获取粉丝列表
 * @returns <PaginationResponse<UserFocus>>
 */
export const uHomeLoadFansList = (pageNo?: number) => {
  return HttpRequestAPI.get<PaginationResponse<UserFocus>>({
    url: `/web/uHome/loadFansList?pageNo=${pageNo}`
  })
}

/**
 *  修改主题
 * @returns null
 */
export const uHomeEditTheme = (theme: number) => {
  return HttpRequestAPI.put<null>({
    url: `/web/uHome/saveTheme?theme=${theme}`
  })
}
