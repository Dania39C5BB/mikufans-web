/**
 * 通用分页响应接口（泛型）
 * @template T - 列表项的具体类型（如 VideoInfo、User、Comment 等）
 */
export interface PaginationResponse<T> {
  totalCount: number // 总条数
  pageSize: number // 每页条数
  pageNo: number // 当前页码
  pageTotal: number // 总页数
  list: T[] // 列表数据（类型由泛型 T 指定）
}

/**
 * 用户行为类型
 */
export interface UserAction {
  actionId?: number
  videoId: string
  videoUserId: string
  commentId: number
  actionType: number
  actionCount: number
  userId: string
  actionTime: string
  videoCover: string
  videoName: string
}
