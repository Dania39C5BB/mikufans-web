// 如果你需要支持嵌套对象或更复杂的数据结构
// const objectToFormData = (
//   data: Record<string, any>,
//   formData = new FormData(),
//   parentKey = ''
// ): FormData => {
//   for (const key in data) {
//     if (Object.prototype.hasOwnProperty.call(data, key)) {
//       const value = data[key]
//       const fullKey = parentKey ? `${parentKey}[${key}]` : key

//       if (Array.isArray(value)) {
//         value.forEach((item, index) => {
//           const arrayKey = `${fullKey}[${index}]`
//           if (item instanceof File || item instanceof Blob) {
//             formData.append(arrayKey, item)
//           } else if (typeof item === 'object' && item !== null) {
//             objectToFormData(item, formData, arrayKey) // 递归处理嵌套对象
//           } else {
//             formData.append(arrayKey, String(item))
//           }
//         })
//       } else if (value instanceof File || value instanceof Blob) {
//         formData.append(fullKey, value)
//       } else if (typeof value === 'object' && value !== null) {
//         objectToFormData(value, formData, fullKey) // 递归处理嵌套对象
//       } else {
//         formData.append(fullKey, String(value))
//       }
//     }
//   }

//   return formData
// }

/**
 * 将对象转换为 FormData
 * @param data 需要转换的对象
 * @returns 返回 FormData 实例
 */
function objectToFormData(data: Record<string, any>): FormData {
  const formData = new FormData()

  // 遍历对象的每个属性
  for (const key in data) {
    if (data[key] === undefined || data[key] === null) {
      delete data[key]
    }
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      const value = data[key]

      // 如果值是数组，遍历数组并添加到 FormData
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          formData.append(`${key}[${index}]`, item)
        })
      } else if (value instanceof File || value instanceof Blob) {
        // 如果值是文件或 Blob，直接添加
        formData.append(key, value)
      } else {
        // 其他情况，将值转换为字符串并添加
        formData.append(key, String(value))
      }
    }
  }

  return formData
}

export default objectToFormData
