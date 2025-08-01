import { ref } from 'vue'

export function useStorage() {
  const STORAGE_KEY = 'not-todo-data'

  // データをローカルストレージに保存
  const saveMonthData = (monthKey, data) => {
    try {
      const existingData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      existingData[monthKey] = data
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existingData))
      return true
    } catch (error) {
      console.error('データの保存に失敗しました:', error)
      return false
    }
  }

  // データをローカルストレージから読み込み
  const loadMonthData = (monthKey) => {
    try {
      const existingData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      return existingData[monthKey] || null
    } catch (error) {
      console.error('データの読み込みに失敗しました:', error)
      return null
    }
  }

  // 特定の月のデータを削除
  const deleteMonthData = (monthKey) => {
    try {
      const existingData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      delete existingData[monthKey]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existingData))
      return true
    } catch (error) {
      console.error('データの削除に失敗しました:', error)
      return false
    }
  }

  // 全データをクリア
  const clearAllData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
      return true
    } catch (error) {
      console.error('全データのクリアに失敗しました:', error)
      return false
    }
  }

  return {
    saveMonthData,
    loadMonthData,
    deleteMonthData,
    clearAllData
  }
}