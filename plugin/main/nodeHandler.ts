import { mainChannel } from '../channel/mainChannel'
import { safeNodeToJSON } from './utils/node-to-json'
import { jsonToHTMLFragment } from './utils/json-to-html'

const nodeDataCache = new Map<string, any>()

const setNodeDataCache = (id: string, data: any) => {
  nodeDataCache.set(id, data)
}

export const getNodeDataCache = (id: string) => {
  return nodeDataCache.get(id)
}

/**
 * Convert Uint8Array to base64 string (optimized for performance)
 */
function uint8ArrayToBase64(uint8Array: Uint8Array): string {
  const base64Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const result: string[] = []
  const length = uint8Array.length
  let i = 0

  // Process 3 bytes at a time
  while (i < length - 2) {
    const a = uint8Array[i++]
    const b = uint8Array[i++]
    const c = uint8Array[i++]

    const bitmap = (a << 16) | (b << 8) | c

    result.push(
      base64Chars.charAt((bitmap >> 18) & 63),
      base64Chars.charAt((bitmap >> 12) & 63),
      base64Chars.charAt((bitmap >> 6) & 63),
      base64Chars.charAt(bitmap & 63)
    )
  }

  // Handle remaining bytes
  if (i < length) {
    const a = uint8Array[i++]
    const b = i < length ? uint8Array[i++] : 0

    const bitmap = (a << 16) | (b << 8)

    result.push(base64Chars.charAt((bitmap >> 18) & 63), base64Chars.charAt((bitmap >> 12) & 63))

    if (i < length) {
      result.push(base64Chars.charAt((bitmap >> 6) & 63))
    } else {
      result.push('=')
    }
    result.push('=')
  }

  return result.join('')
}

/**
 * Node data fetching handler for Pixso plugin
 */
export async function handleFetchNodeData(msg: any, pixso: any): Promise<void> {
  console.log('[Pixso Plugin] handleFetchNodeData 被调用')
  // 获取当前选中的节点
  const selection = pixso.currentPage.selection
  console.log('[Pixso Plugin] 当前选中的节点:', selection)
  console.log('[Pixso Plugin] selection 长度:', selection?.length || 0)

  if (!selection || selection.length === 0) {
    mainChannel.post({ type: 'error', data: { error: '请在Pixso中选择一个元素' } })
    return
  }

  // 获取选中节点的数据
  const node = selection[0]
  console.log('[Pixso Plugin] 选中节点详情:', node)
  console.log('[Pixso Plugin] 节点类型:', node.type)
  console.log('[Pixso Plugin] 节点属性列表:', Object.keys(node))

  // 打印节点的完整 JSON 结构（用于调试）
  let nodeJson = null
  try {
    nodeJson = safeNodeToJSON(node)

    // 打印简化版节点信息（更易读）
    console.log(
      '%c========== 节点基本信息 ==========',
      'color: #2196F3; font-size: 14px; font-weight: bold;'
    )
    console.log('📋 节点名称:', nodeJson.name)
    console.log('🏷️ 节点类型:', nodeJson.type)
    console.log('🆔 节点ID:', nodeJson.id)
    console.log(
      '📐 尺寸:',
      nodeJson.absoluteBoundingBox?.width,
      'x',
      nodeJson.absoluteBoundingBox?.height
    )
    console.log(
      '📍 位置:',
      `(${nodeJson.absoluteBoundingBox?.x}, ${nodeJson.absoluteBoundingBox?.y})`
    )
    console.log('👁️ 可见性:', nodeJson.visible)
    console.log('🔒 锁定:', nodeJson.locked)

    // 打印关键样式属性
    console.log(
      '%c========== 样式属性 ==========',
      'color: #4CAF50; font-size: 14px; font-weight: bold;'
    )
    if (nodeJson.fills && nodeJson.fills.length > 0) {
      console.log(
        '🎨 填充:',
        nodeJson.fills
          .map(
            (f: any) =>
              `${f.type}${f.color ? ` (rgba(${Math.round((f.color.r || 0) * 255)}, ${Math.round((f.color.g || 0) * 255)}, ${Math.round((f.color.b || 0) * 255)}, ${f.color.a || 1})` : ''})`
          )
          .join(', ')
      )
    }
    if (nodeJson.strokes && nodeJson.strokes.length > 0) {
      console.log(
        '✏️ 描边:',
        nodeJson.strokes.map((s: any) => `${s.type} ${nodeJson.strokeWeight}px`).join(', ')
      )
    }
    if (nodeJson.cornerRadius) {
      console.log('🔘 圆角:', nodeJson.cornerRadius, 'px')
    }
    if (nodeJson.effects && nodeJson.effects.length > 0) {
      console.log('✨ 效果:', nodeJson.effects.map((e: any) => e.type).join(', '))
    }
    if (nodeJson.opacity !== undefined && nodeJson.opacity !== 1) {
      console.log('👻 透明度:', nodeJson.opacity)
    }

    // 打印布局信息
    if (nodeJson.layoutMode) {
      console.log(
        '%c========== 布局信息 ==========',
        'color: #FF9800; font-size: 14px; font-weight: bold;'
      )
      console.log('📐 布局模式:', nodeJson.layoutMode)
      console.log('↔️ 主轴对齐:', nodeJson.primaryAxisAlignItems)
      console.log('↕️ 交叉轴对齐:', nodeJson.counterAxisAlignItems)
      console.log(
        '📏 内边距:',
        `上${nodeJson.paddingTop || 0} 右${nodeJson.paddingRight || 0} 下${nodeJson.paddingBottom || 0} 左${nodeJson.paddingLeft || 0}`
      )
      console.log('↔️ 间距:', nodeJson.itemSpacing || 0)
    }

    // 打印文本信息
    if (nodeJson.type === 'TEXT' && nodeJson.characters) {
      console.log(
        '%c========== 文本信息 ==========',
        'color: #9C27B0; font-size: 14px; font-weight: bold;'
      )
      console.log(
        '📝 文本内容:',
        nodeJson.characters.substring(0, 100) + (nodeJson.characters.length > 100 ? '...' : '')
      )
      console.log('🔤 字体:', nodeJson.style?.fontName?.family)
      console.log('📏 字号:', nodeJson.style?.fontSize, 'px')
    }

    // 打印子节点信息
    if (nodeJson.children && nodeJson.children.length > 0) {
      console.log(
        '%c========== 子节点 ==========',
        'color: #607D8B; font-size: 14px; font-weight: bold;'
      )
      console.log(`共有 ${nodeJson.children.length} 个子节点:`)
      nodeJson.children.forEach((child: any, index: number) => {
        console.log(`  ${index + 1}. [${child.type}] ${child.name}`)
      })
    }

    console.log('%c========== 完整JSON数据 ==========', 'color: #795548; font-size: 12px;')
    console.log('完整数据（用于复制）:', JSON.stringify(nodeJson, null, 2))
  } catch (err) {
    console.error('[Pixso Plugin] 转换节点 JSON 失败:', err)
  }

  setNodeDataCache(node.id, node)
  const code = ''
  const id = node.id
  const name = node.name

  // 获取节点截图
  let screenshotData: string | null = null
  if (node && node.exportAsync) {
    try {
      const exportResult = await node.exportAsync({
        format: 'PNG',
        quality: 1
      })
      console.log(
        '[Pixso Plugin] 截图导出结果类型:',
        typeof exportResult,
        '是否为 Uint8Array:',
        exportResult instanceof Uint8Array
      )

      if (exportResult instanceof Uint8Array) {
        const base64 = uint8ArrayToBase64(exportResult)
        screenshotData = 'data:image/png;base64,' + base64
        console.log('[Pixso Plugin] 截图 base64 长度:', screenshotData.length)
      } else if (typeof exportResult === 'string') {
        screenshotData = exportResult
        console.log('[Pixso Plugin] 截图字符串长度:', screenshotData.length)
      }

      console.log('[Pixso Plugin] 发送 node-data 消息到 UI')
      mainChannel.post({
        type: 'node-data',
        data: {
          screenshot: screenshotData,
          data: code,
          id: id,
          name: name
        }
      })
    } catch (err) {
      console.error('[Pixso Plugin] 导出截图失败:', err)

      mainChannel.post({
        type: 'node-data',
        data: {
          screenshot: null,
          data: code,
          id: id,
          name: name
        }
      })
    }
  } else {
    // 发送结构化数据但不包括截图（如果无法获取）
    console.log('[Pixso Plugin] 节点不支持 exportAsync，发送无截图数据')

    mainChannel.post({
      type: 'node-data',
      data: {
        screenshot: null,
        data: code,
        id: id,
        name: name
      }
    })
  }
}
