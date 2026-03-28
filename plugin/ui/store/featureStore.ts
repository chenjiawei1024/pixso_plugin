import { create } from 'zustand'
import { nanoid } from 'nanoid'
import { setStore } from '../../channel/uiChannel' // 旧逻辑：同步到主线程 serverStorage
import { getApiConfig } from '../utils/api-config'

/**
 * 功能选项接口
 */
export interface FeatureOption {
  /** 选项 ID */
  id: string
  /** 是否默认选择 */
  isDefault: boolean
  /** 选项名称 */
  name: string
  /** 选项描述 */
  description: string
}

/**
 * 功能配置项接口
 */
export interface Feature {
  /** 功能 ID */
  id: string
  /** 功能名称 */
  name: string
  /** 提示词 */
  prompt: string
  /** 功能选项列表 */
  options?: FeatureOption[]
  /** 更新时间 */
  updatedAt: string
}

/**
 * 功能配置状态接口
 */
interface FeatureState {
  /** 功能列表 */
  features: Feature[]
  /** 添加功能 */
  addFeature: (feature: Omit<Feature, 'id' | 'updatedAt'>) => Promise<void>
  /** 更新功能 */
  updateFeature: (id: string, feature: Partial<Omit<Feature, 'id' | 'updatedAt'>>) => Promise<void>
  /** 删除功能 */
  deleteFeature: (id: string) => Promise<void>
  /** 复制功能 */
  duplicateFeature: (id: string) => Promise<void>
  /** 从 serverStorage 加载配置 */
  loadFromStorage: (data: any) => void
  /** 同步到 serverStorage */
  syncToStorage: () => Promise<void>
  /** 加载默认功能（如果功能列表为空） */
  loadDefaultFeatures: () => Promise<void>
}

/**
 * 功能配置状态管理 Store
 */
export const useFeatureStore = create<FeatureState>((set, get) => ({
  features: [],
  addFeature: async feature => {
    const newFeature = {
      ...feature,
      id: nanoid(),
      updatedAt: new Date().toISOString()
    }
    set(state => ({
      features: [...state.features, newFeature]
    }))
    // 同步到 serverStorage
    await get().syncToStorage()
  },
  updateFeature: async (id, feature) => {
    set(state => ({
      features: state.features.map(item =>
        item.id === id ? { ...item, ...feature, updatedAt: new Date().toISOString() } : item
      )
    }))
    // 同步到 serverStorage
    await get().syncToStorage()
  },
  deleteFeature: async id => {
    set(state => ({
      features: state.features.filter(item => item.id !== id)
    }))
    // 同步到 serverStorage
    await get().syncToStorage()
  },
  duplicateFeature: async id => {
    const state = get()
    const feature = state.features.find(item => item.id === id)
    if (!feature) return

    const newFeature = {
      ...feature,
      id: nanoid(),
      name: `${feature.name} (副本)`,
      options: feature.options
        ? feature.options.map(opt => ({
            ...opt,
            id: nanoid()
          }))
        : undefined,
      updatedAt: new Date().toISOString()
    }

    set({
      features: [...state.features, newFeature]
    })
    // 同步到 serverStorage
    await get().syncToStorage()
  },
  loadFromStorage: data => {
    if (data && typeof data === 'object' && Array.isArray(data.features)) {
      set({ features: data.features })
    } else if (data && typeof data === 'string') {
      try {
        const parsed = JSON.parse(data)
        if (Array.isArray(parsed)) {
          set({ features: parsed })
        } else if (parsed && Array.isArray(parsed.features)) {
          set({ features: parsed.features })
        }
      } catch (e) {
        console.error('Failed to parse features from storage:', e)
      }
    }
  },
  syncToStorage: async () => {
    const { features } = get()
    // 旧逻辑：同步到主线程 serverStorage
    await setStore('features', JSON.stringify(features))
    // localStorage.setItem('features', JSON.stringify(features))
  },
  loadDefaultFeatures: async () => {
    const { features } = get()
    // 如果功能列表不为空，直接返回
    if (features && features.length > 0) {
      return
    }

    try {
      const apiConfig = getApiConfig('/api/code/getDefaultFeatures')
      const response = await fetch(apiConfig.url, {
        method: 'GET',
        headers: apiConfig.headers
      })

      if (response.ok) {
        const result = await response.json()
        if (result.code === 0 && result.data && Array.isArray(result.data)) {
          // 转换数据格式并添加到 store
          const defaultFeatures = result.data.map((item: any) => ({
            id: item.id,
            name: item.name,
            prompt: item.prompt || '',
            options: item.options || [],
            updatedAt: new Date().toISOString()
          }))

          // 直接设置到 store
          set({ features: defaultFeatures })
          // 同步到 serverStorage
          await get().syncToStorage()
        }
      }
    } catch (err) {
      console.error('Error fetching default features:', err)
    }
  }
}))
