import moment from 'moment'
/**
 * 获取本地图片地址
 * @param image 图片名字
 * @returns 图片的本地地址
 */
export const getLocalImage = (image: string) => {
  return new URL(`../assets/${image}`, import.meta.url).href
}

/**
 * 获取时间
 * @param timestamp Date类型的时间
 * @returns 返回时间YYYY-MM-DD或昨天或dddd或HH：mm
 */
export const formateDate = (timestamp: string) => {
  const timestampTime = moment(timestamp)
  const days =
    Number.parseInt(moment().format('YYYYMMDD')) - Number.parseInt(timestampTime.format('YYYYMMDD'))
  if (days == 0) {
    return timestampTime.format('HH:mm')
  } else if (days == 1) {
    return '昨天'
  } else if (days >= 2 && days < 7) {
    return timestampTime.format('dddd')
  } else if (days >= 7) {
    return timestampTime.format('YYYY-MM-DD')
  }
}

/**
 * 获取时分秒
 */
export const convertSecondsToHMS = (seconds: number) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSecibds = seconds % 60

  return (
    (hours == 0 ? '' : hours.toString().padStart(2, '0') + ':') +
    minutes.toString().padStart(2, '0') +
    ':' +
    remainingSecibds.toString().padStart(2, '0')
  )
}

/**
 *
 */
export const resetHtmlContent = (data: string) => {
  if (!data) {
    return
  }
  data = data.replace(/\r\n/g, '<br>')
  data = data.replace(/\n/g, '<br>')
  return data
}
