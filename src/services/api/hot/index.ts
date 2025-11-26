import HttpRequestAPI from '@/services'
import type { PaginationResponse } from '@/services/types/common'
import type { VideoInfo } from '../home'
//TS 类型声明

/**
 * 分类数据类型
 */
export interface CategoryInfo {
  categoryId: number
  categoryCode: string
  categoryIdName: string
  pCategoryId: number
  icon: string
  background: string
  sort: number
  children?: CategoryInfo[]
}
export type CategoryList = CategoryInfo[]

/**
 *
 * @param 获取24小时热门视频
 * @returns <PaginationResponse<VideoInfo>>
 */
export const getHotVideoList = (pageNo: number) => {
  return HttpRequestAPI.get<PaginationResponse<VideoInfo>>({
    url: `/web/video/getHotVideoList?pageNo=${pageNo}`
  })
}
