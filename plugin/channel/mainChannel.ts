// 主线程侧通信工具：支持基于 type 的多处理器注册与取消

/**
 * 主线程与 UI 页面之间传递的标准消息结构。
 * @template T 消息负载的数据类型
 */
export type HostMessage<T = any> = {
  type: string
  data?: T
}

/**
 * 消息处理器签名。
 * @template T 处理的消息 data 类型
 * @param message 完整的消息对象
 */
type MessageHandler<T = any> = (message: HostMessage<T>) => void

class MainChannel {
  private handlers: Map<string, Set<MessageHandler>> = new Map()
  private installed = false

  constructor() {
    this.ensureDispatcher()
  }

  /**
   * 向 UI 页面发送消息。
   * @template T 消息负载类型
   * @param message 要发送的消息对象，包含 type 与 data
   */
  post<T = any>(message: HostMessage<T>) {
    console.log('向 UI 页面发送消息:', message)
    pixso.ui.postMessage(message)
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
    const off = this.on(type, (msg: HostMessage<T>) => {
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
   * 释放当前通道的内部状态（不移除 pixso.ui.onmessage）。
   * 清空所有 type 与 any 的处理器集合。
   */
  dispose() {
    // 主线程侧不移除 pixso.ui.onmessage（被其他模块依赖），仅清空处理器
    this.handlers.clear()
  }

  /**
   * 确保安装消息分发器：包装 pixso.ui.onmessage 并进行多处理器分发。
   * 若已安装则直接返回。
   * @private
   */
  private ensureDispatcher() {
    if (this.installed) return
    const original = pixso.ui.onmessage
    pixso.ui.onmessage = (msg: HostMessage) => {
      try {
        // type 分发
        const set = this.handlers.get(msg.type)
        if (set && set.size > 0) {
          set.forEach(fn => {
            try {
              fn(msg)
            } catch (_) {
              /* 忽略单个处理器错误 */
            }
          })
        }
        // 不再支持不区分 type 的订阅，必须指定 type
      } finally {
        // 允许保留原先单一处理器（如已有业务逻辑）
        if (typeof original === 'function') {
          try {
            ;(original as any)(msg as any)
          } catch (_) {
            /* 忽略 */
          }
        }
      }
    }
    this.installed = true
  }
}

export const mainChannel = new MainChannel()
