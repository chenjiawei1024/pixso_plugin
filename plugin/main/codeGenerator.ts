import { safeNodeToJSON } from './utils/node-to-json'
import { jsonToHTMLFragment } from './utils/json-to-html'
import { mainChannel } from '../channel/mainChannel'
import { getNodeDataCache } from './nodeHandler'

// 设置 node-code 缓存
const nodeCodeCache = new Map<string, string>()

// 设置 node-code 缓存
const setNodeCodeCache = (id: string, code: string) => {
  nodeCodeCache.set(id, code)
}

/**
 * 生成代码
 * @param msg 消息对象，包含 data.id 或直接是 id 字符串
 * @param _pixso Pixso 实例（未使用，但保留以保持接口一致性）
 */
export function handleGenerateCode(msg: any, _pixso: any): void {
  const id = typeof msg === 'string' ? msg : msg?.data?.id || msg?.id
  if (!id) {
    return
  }

  let code = ''
  if (nodeCodeCache.has(id)) {
    code = nodeCodeCache.get(id)
  } else {
    const node = getNodeDataCache(id)
    if (!node) {
      mainChannel.post({
        type: 'node-code',
        data: {
          id,
          code: ''
        }
      })
      return
    }
    const nodeJson = safeNodeToJSON(node)
    code = jsonToHTMLFragment(nodeJson)
    setNodeCodeCache(node.id, code)
  }

  mainChannel.post({
    type: 'node-code',
    data: {
      id,
      code: code
    }
  })
}

/**
 * 根据节点 id 获取节点的 HTML 代码
 * @param msg 消息对象，包含 data.nodeId
 * @param _pixso Pixso 实例（未使用，但保留以保持接口一致性）
 */
export async function handleGetNodeHtml(msg: any, _pixso: any): Promise<void> {
  try {
    const nodeId = msg?.data?.nodeId
    if (!nodeId) {
      mainChannel.post({
        type: 'get-node-html:result',
        data: {
          html: '',
          error: '节点 id 不能为空'
        }
      })
      return
    }

    let html = ''
    if (nodeCodeCache.has(nodeId)) {
      html = nodeCodeCache.get(nodeId) || ''
    } else {
      const node = getNodeDataCache(nodeId)
      if (!node) {
        mainChannel.post({
          type: 'get-node-html:result',
          data: {
            html: '',
            error: '未找到节点数据，请先选择节点'
          }
        })
        return
      }

      const nodeJson = safeNodeToJSON(node)
      html = jsonToHTMLFragment(nodeJson)
      setNodeCodeCache(node.id, html)
    }

    mainChannel.post({
      type: 'get-node-html:result',
      data: {
        html
      }
    })
  } catch (error) {
    console.error('Error getting node HTML:', error)
    mainChannel.post({
      type: 'get-node-html:result',
      data: {
        html: '',
        error: error instanceof Error ? error.message : '获取节点 HTML 代码失败'
      }
    })
  }
}
