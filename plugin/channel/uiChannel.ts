// UI 侧通信工具：支持基于 type 的多处理器注册与取消

/**
 * UI 页面与主线程之间传递的标准消息结构。
 * @template T 消息负载的数据类型
 */
export type UiMessage<T = any> = {
  type: string
  data?: T
}

/**
 * 消息处理器签名。
 * @template T 处理的消息 data 类型
 * @param message 完整的消息对象
 */
type MessageHandler<T = any> = (message: UiMessage<T>) => void

class UiChannel {
  private handlers: Map<string, Set<MessageHandler>> = new Map()
  private installed = false
  private original: ((this: Window, ev: MessageEvent) => any) | null = null

  constructor() {
    this.installDispatcher()
  }

  /**
   * 向主线程发送消息。
   * @template T 消息负载类型
   * @param message 要发送的消息对象，包含 type 与 data
   */
  post<T = any>(message: UiMessage<T>) {
    parent.postMessage({ pluginMessage: message }, '*')
  }

  /**
   * 订阅指定 type 的消息。
   * @template T 处理的消息 data 类型
   * @param type 要订阅的消息类型
   * @param handler 对应的处理函数
   * @returns 取消当前订阅的函数
   */
  on<T = any>(type: string, handler: MessageHandler<T>) {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set())
    }
    this.handlers.get(type)!.add(handler as MessageHandler)
    return () => this.off(type, handler)
  }

  /**
   * 仅处理一次指定 type 的消息，回调执行后自动取消订阅。
   * @template T 处理的消息 data 类型
   * @param type 要订阅的消息类型
   * @param handler 一次性处理函数
   * @returns 取消当前一次性订阅的函数
   */
  once<T = any>(type: string, handler: MessageHandler<T>) {
    const off = this.on(type, (msg: UiMessage<T>) => {
      off()
      handler(msg)
    })
    return off
  }

  /**
   * 取消订阅指定 type 的消息。
   * @template T 处理的消息 data 类型
   * @param type 要取消的消息类型
   * @param handler 可选，若提供则仅移除该处理器；否则移除该 type 下所有处理器
   */
  off<T = any>(type: string, handler?: MessageHandler<T>) {
    const set = this.handlers.get(type)
    if (!set) return
    if (handler) {
      set.delete(handler as MessageHandler)
      if (set.size === 0) this.handlers.delete(type)
    } else {
      this.handlers.delete(type)
    }
  }

  /**
   * 释放当前通道的内部状态（不还原 window.onmessage）。
   * 清空所有 type 与 any 的处理器集合。
   */
  dispose() {
    // 不还原 window.onmessage，避免影响外部；仅清空处理器
    this.handlers.clear()
  }

  /**
   * 安装消息分发器，拦截 window.onmessage 并进行多处理器分发。
   * 若已安装则直接返回。
   * @private
   */
  private installDispatcher() {
    if (this.installed) return
    this.original = window.onmessage
    window.onmessage = (event: MessageEvent) => {
      console.log('UI 收到消息:', event)
      this.handleIncoming(event)
      // 调用原始处理器（若存在）
      if (typeof this.original === 'function') {
        try {
          this.original.call(window, event)
        } catch (_) {
          /* 忽略 */
        }
      }
    }
    this.installed = true
  }

  /**
   * 处理进入 UI 页面窗口的 postMessage 事件，
   * 先按 type 分发，再分发给 any 处理器。
   * @param event Window 消息事件
   * @private
   */
  private handleIncoming(event: MessageEvent) {
    const payload = event.data.pluginMessage as UiMessage | undefined
    if (!payload || typeof payload !== 'object' || !('type' in payload)) return

    // 先派发给 type 匹配的处理器
    const set = this.handlers.get(payload.type)
    if (set && set.size > 0) {
      set.forEach(fn => {
        try {
          fn(payload)
        } catch (_) {
          /* 忽略单个处理器错误 */
        }
      })
    }

    // 不再支持不区分 type 的订阅，必须指定 type
  }
}

export const uiChannel = new UiChannel()

/**
 * 便捷方法：向主线程请求代码生成，并等待异步结果返回。
 * @param payload 生成代码所需的参数对象
 * @returns 解析为生成结果字符串的 Promise
 */
export async function generateCode(payload: Record<string, any>): Promise<string> {
  const resultType = 'generate-code:result'
  const wait = new Promise<string>(resolve => {
    const off = uiChannel.once(resultType, (msg: UiMessage<string>) => {
      off()
      resolve(msg.data ?? '')
    })
  })
  uiChannel.post({ type: 'generate-code', data: payload })
  return await wait
}

/**
 * 便捷方法：从 serverStorage 获取存储数据
 * @param key 可选的存储键，不传则获取所有数据
 * @returns 解析为存储数据的 Promise
 */
export async function getStore(key?: string): Promise<any> {
  const resultType = 'store-data'
  const wait = new Promise<any>(resolve => {
    const off = uiChannel.once(resultType, (msg: UiMessage<{ key?: string; value: any }>) => {
      off()
      resolve(msg.data?.value)
    })
  })
  uiChannel.post({ type: 'get-store', data: key ? { key } : '' })
  return await wait
}

/**
 * 便捷方法：向 serverStorage 设置存储数据
 * @param key 存储键
 * @param value 存储值（会自动转换为 string）
 * @returns Promise<void>
 */
export async function setStore(key: string, value: any): Promise<void> {
  const resultType = 'store-set-success'
  const wait = new Promise<void>(resolve => {
    const off = uiChannel.once(resultType, () => {
      off()
      resolve()
    })
  })
  const stringValue = typeof value === 'string' ? value : JSON.stringify(value)
  uiChannel.post({ type: 'set-store', data: { key, value: stringValue } })
  return await wait
}

/**
 * 便捷方法：根据节点 id 获取节点的 HTML 代码
 * @param nodeId 节点 id
 * @returns 解析为 HTML 代码字符串的 Promise
 */
export async function getNodeHtml(nodeId: string): Promise<string> {
  const resultType = 'get-node-html:result'
  const wait = new Promise<string>((resolve, reject) => {
    const timeout = setTimeout(() => {
      off()
      reject(new Error('获取节点 HTML 代码超时'))
    }, 30000) // 30秒超时

    const off = uiChannel.once(resultType, (msg: UiMessage<{ html: string; error?: string }>) => {
      clearTimeout(timeout)
      off()
      if (msg.data?.error) {
        reject(new Error(msg.data.error))
      } else {
        resolve(msg.data?.html ?? '')
      }
    })
  })
  uiChannel.post({ type: 'get-node-html', data: { nodeId } })
  return await wait
}
