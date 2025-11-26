import { ref } from 'vue'
import { defineStore } from 'pinia'
import { get, set } from 'vue-cookies'
// 类型声明

export const useHistoryStore = defineStore('history', () => {
  const searchHistory = ref<string[]>([])

  const initHistory = () => {
    searchHistory.value = get('searchHistory') || []
  }

  const addHistory = (data: string) => {
    if (searchHistory.value?.includes(data)) {
      return
    }
    if (searchHistory.value.length >= 0) {
      searchHistory.value.pop()
    }
    searchHistory.value.unshift(data)
    set('searchHistory', searchHistory.value)
  }
  const delHistory = (data: string) => {
    searchHistory.value = searchHistory.value.filter((item) => {
      return item != data
    })
    set('searchHistory', searchHistory.value)
  }

  const cleanHistory = () => {
    searchHistory.value = []
    set('searchHistory', [])
  }

  return {
    searchHistory,
    initHistory,
    addHistory,
    delHistory,
    cleanHistory
  }
})
