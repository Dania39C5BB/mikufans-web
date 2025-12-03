import HttpRequestAPI from '@/services'
import type { PaginationResponse } from '@/services/types/common'
//TS 类型声明

interface UserMessageExtendDto {
  messageContent: string
  messageContentReply: string
  auditStatus: number
}
interface UserMessageCountDto {
  messageCount: number
  messageType: number
}
/**
 * 消息数据类型
 */
export interface UserMessage {
  messageId: number
  userId: string
  videoId: string
  messageType: number
  sendUserId: string
  readType: number
  createTime: string
  extendJson: string
  sendUserName: string
  sendUserAvatar: string
  videoName: string
  videoCover: string
  extendDto: UserMessageExtendDto
}

/**
 *
 * @param 获取消息列表分页
 * @returns PaginationResponse<UserMessage[]>
 */
export const loadMessageList = (messageType: number, pageNo: number) => {
  return HttpRequestAPI.get<PaginationResponse<UserMessage[]>>({
    url: `/interact/message/loadMessageList?messageType=${messageType}&pageNo=${pageNo}`
  })
}

/**
 *
 * @param 读取消息（全部）
 * @returns null
 */
export const readAllMessage = (messageType: number) => {
  return HttpRequestAPI.put<null>({
    url: `/interact/message/readAllMessage?messageType=${messageType}`
  })
}

/**
 *
 * @param 获取未读消息数量（类型分组）
 * @returns UserMessageCountDto[]
 */
export const getNoReadCountGroup = () => {
  return HttpRequestAPI.get<UserMessageCountDto[]>({
    url: `/interact/message/getNoReadCountGroup`
  })
}

/**
 *
 * @param 获取未读消息数量
 * @returns number
 */
export const getNoReadCount = () => {
  return HttpRequestAPI.get<number>({
    url: `/interact/message/getNoReadCount`
  })
}
