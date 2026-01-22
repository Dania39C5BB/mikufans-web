/**
 * 将 base64 字符串转换为 File 对象
 * @param base64String - base64 字符串
 * @param fileName - 文件名（可选）
 * @returns File 对象
 */
export const base64ToFile = (base64String: string, fileName?: string): File => {
  if (!base64String || !base64String.startsWith('data:')) {
    throw new Error('无效的 base64 字符串')
  }

  try {
    // 分割 base64 字符串
    const arr = base64String.split(',')
    const mimeMatch = arr[0].match(/:(.*?);/)

    if (!mimeMatch) {
      throw new Error('无法解析 MIME 类型')
    }

    const mime = mimeMatch[1]
    const bstr = atob(arr[1])
    const u8arr = new Uint8Array(bstr.length)

    for (let i = 0; i < bstr.length; i++) {
      u8arr[i] = bstr.charCodeAt(i)
    }

    // 生成文件名
    let finalFileName = fileName || 'cover.jpg'
    if (!fileName) {
      const ext = getExtensionFromMime(mime)
      finalFileName = `cover_${Date.now()}.${ext}`
    }

    return new File([u8arr], finalFileName, { type: mime })
  } catch (error) {
    console.error('base64 转换失败:', error)
    throw error
  }
}
/**
 * 根据 MIME 类型获取文件扩展名
 * @param mime - MIME 类型
 * @returns 文件扩展名
 */
const getExtensionFromMime = (mime: string): string => {
  const mimeToExt: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'image/bmp': 'bmp',
    'image/svg+xml': 'svg'
  }

  return mimeToExt[mime] || 'jpg'
}

/**
 * 生成默认封面 File 对象
 * 当视频封面生成失败时使用
 * @param fileName - 文件名（可选）
 * @returns Promise<File> - 默认封面 File 对象
 */
export const generateDefaultCoverFile = async (
  fileName: string = 'default_cover.jpg'
): Promise<File> => {
  return new Promise((resolve) => {
    // 创建画布
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 360

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      // 如果无法获取上下文，返回空的 File 对象
      resolve(new File([], fileName, { type: 'image/jpeg' }))
      return
    }

    // 绘制渐变背景
    const gradient = ctx.createLinearGradient(0, 0, 640, 360)
    gradient.addColorStop(0, '#667eea')
    gradient.addColorStop(1, '#764ba2')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 640, 360)

    // 绘制图标
    ctx.fillStyle = 'white'
    ctx.font = '48px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('🎬', 320, 160)

    // 绘制文字
    ctx.font = '24px Arial'
    ctx.fillText('视频封面', 320, 220)

    // 转换为 Blob 再转换为 File
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(new File([], fileName, { type: 'image/jpeg' }))
          return
        }

        const file = new File([blob], fileName, {
          type: 'image/jpeg',
          lastModified: Date.now()
        })

        resolve(file)
      },
      'image/jpeg',
      0.9
    )
  })
}

/**
 * 将 File 对象转换为 DataURL（Base64）
 * 辅助函数，用于生成预览或其他需要 Base64 的场景
 * @param file - File 对象
 * @returns Promise<string> - Base64 字符串
 */
export const fileToDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      resolve(reader.result as string)
    }

    reader.onerror = () => {
      reject(new Error('文件读取失败'))
    }

    reader.readAsDataURL(file)
  })
}
