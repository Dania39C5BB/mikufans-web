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
 * @param 获取搜索视频的结果
 * @returns <PaginationResponse<VideoInfo>>
 */
export const searchVideo = (
  keyword: string,
  orderType: number | null | undefined,
  pageNo: number
) => {
  return HttpRequestAPI.get<PaginationResponse<VideoInfo>>({
    url: `/web/video/search?keyword=${keyword}&orderType=${orderType}?pageNo=${pageNo}`
  })
}
