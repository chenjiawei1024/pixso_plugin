import { mainChannel } from '../channel/mainChannel'

/**
 * 处理获取存储数据的请求
 * @param msg 消息对象，包含可选的 key 参数
 * @param pixso Pixso 实例
 */
export async function handleGetStore(msg: any, pixso: any): Promise<void> {
  try {
    const key = msg.data?.key as string | undefined
    const value = await pixso.serverStorage.getAsync(key || '')
    console.log('getStore value:', value)

    mainChannel.post({
      type: 'store-data',
      data: {
        key,
        value
      }
    })
  } catch (error) {
    console.error('Error getting store data:', error)
    mainChannel.post({
      type: 'store-error',
      data: {
        error: error instanceof Error ? error.message : '获取存储数据失败'
      }
    })
  }
}

/**
 * 处理设置存储数据的请求
 * @param msg 消息对象，包含 key 和 value 参数
 * @param pixso Pixso 实例
 */
export async function handleSetStore(msg: any, pixso: any): Promise<void> {
  try {
    const { key, value } = msg.data || {}

    if (!key) {
      mainChannel.post({
        type: 'store-error',
        data: {
          error: 'key 参数是必需的'
        }
      })
      return
    }

    // 根据 API 文档，value 需要是 string 类型
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value)

    await pixso.serverStorage.setAsync(key, stringValue)

    mainChannel.post({
      type: 'store-set-success',
      data: {
        key,
        value: stringValue
      }
    })
  } catch (error) {
    console.error('Error setting store data:', error)
    mainChannel.post({
      type: 'store-error',
      data: {
        error: error instanceof Error ? error.message : '设置存储数据失败'
      }
    })
  }
}
