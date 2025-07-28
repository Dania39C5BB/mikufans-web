/**
 * 获取本地图片地址
 * @param image 图片名字
 * @returns 图片的本地地址
 */
export const getLocalImage = (image: string) => {
  return new URL(`../assets/${image}`, import.meta.url).href
}
