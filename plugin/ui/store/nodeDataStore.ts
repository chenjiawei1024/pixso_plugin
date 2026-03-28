import { create } from 'zustand'

/**
 * Node 数据项接口
 */
export interface NodeData {
  /** 节点 ID */
  id: string | null
  /** 节点名称 */
  name: string | null
  /** 截图数据（base64 字符串） */
  screenshot: string | null
  /** 结构化数据 */
  structuredData: any | null
}

/**
 * 初始 Node 数据
 */
export const initialNodeData: NodeData = {
  id: null,
  name: null,
  screenshot: null,
  structuredData: null
}

/**
 * 当前选中的 Node 数据状态接口
 */
interface SelectedNodeDataState {
  /** 当前选中的 Node 数据 */
  selectedNodeData: NodeData
  /** 错误信息 */
  error: string | null
  /** 设置当前选中的 Node 数据 */
  setSelectedNodeData: (data: Partial<NodeData>) => void
  /** 设置错误信息 */
  setError: (error: string | null) => void
  /** 重置数据 */
  reset: () => void
}

/**
 * 当前处理的 Node 数据状态接口
 */
interface ProcessingNodeDataState {
  /** 当前处理的 Node 数据 */
  processingNodeData: NodeData
  /** 错误信息 */
  error: string | null
  /** 设置当前处理的 Node 数据 */
  setProcessingNodeData: (data: Partial<NodeData>) => void
  /** 设置错误信息 */
  setError: (error: string | null) => void
  /** 重置数据 */
  reset: () => void
}

/**
 * 当前选中的 Node 数据状态管理 Store
 */
export const useSelectedNodeDataStore = create<SelectedNodeDataState>(set => ({
  selectedNodeData: { ...initialNodeData },
  error: null,
  setSelectedNodeData: data =>
    set(state => ({
      selectedNodeData: { ...state.selectedNodeData, ...data }
    })),
  setError: error => set({ error }),
  reset: () =>
    set({
      selectedNodeData: { ...initialNodeData },
      error: null
    })
}))

/**
 * 当前处理的 Node 数据状态管理 Store
 */
export const useProcessingNodeDataStore = create<ProcessingNodeDataState>(set => ({
  processingNodeData: { ...initialNodeData },
  error: null,
  setProcessingNodeData: data =>
    set(state => ({
      processingNodeData: { ...state.processingNodeData, ...data }
    })),
  setError: error => set({ error }),
  reset: () =>
    set({
      processingNodeData: { ...initialNodeData },
      error: null
    })
}))
