import HttpRequestAPI from '@/services'
import type { PaginationResultVO } from '../video'
//TS 类型声明

/**
 * 分类数据类型
 */
export interface VideoPlayHistory {
  userId: string
  videoId: string
  fileIndex: number
  lastUpdateTime: string
  videoCover: string
  videoName: string
}

/**
 *
 * @param 历史视频列表
 * @returns
 */
export const historyLoadDataList = (pageNo: number) => {
  return HttpRequestAPI.get<PaginationResultVO<VideoPlayHistory>>({
    url: `/web/history/loadHistoryVideo?pageNo=${pageNo}`
  })
}

/**
 *
 * @param 清空历史记录的视频
 * @returns
 */
export const cleanHistoryVideo = () => {
  return HttpRequestAPI.delete<null>({
    url: `/web/history/cleanHistoryVideo`
  })
}

/**
 *
 * @param 删除单个历史记录的视频
 * @returns
 */
export const deleteHistoryVideo = (videoId: string) => {
  return HttpRequestAPI.delete<null>({
    url: `/web/history/deleteHistoryVideo?videoId=${videoId}`
  })
}
