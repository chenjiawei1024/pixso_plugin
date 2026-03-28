import { create } from 'zustand'
import { setStore } from '../../channel/uiChannel' // 旧逻辑：同步到主线程 serverStorage

/**
 * 大模型配置状态接口
 */
interface ModelState {
  /** MASS KEY */
  massKey: string
  /** 设置 MASS KEY */
  setMassKey: (key: string) => void
  /** 从 serverStorage 加载配置 */
  loadFromStorage: (data: any) => void
  /** 同步到 serverStorage */
  syncToStorage: () => Promise<void>
}

/**
 * 大模型配置状态管理 Store
 */
export const useModelStore = create<ModelState>((set, get) => ({
  massKey: '',
  setMassKey: async key => {
    set({ massKey: key })
    // 同步到 serverStorage
    await get().syncToStorage()
  },
  loadFromStorage: data => {
    if (data && typeof data === 'object') {
      set({
        massKey: data.massKey || ''
      })
    } else if (data && typeof data === 'string') {
      try {
        const parsed = JSON.parse(data)
        set({
          massKey: parsed.massKey || ''
        })
      } catch (e) {
        console.error('Failed to parse model config from storage:', e)
      }
    }
  },
  syncToStorage: async () => {
    const { massKey } = get()
    // 旧逻辑：同步到主线程 serverStorage
    await setStore('modelConfig', JSON.stringify({ massKey }))
    // localStorage.setItem('modelConfig', JSON.stringify({ massKey }))
  }
}))
