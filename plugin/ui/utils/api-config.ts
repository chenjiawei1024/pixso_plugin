/**
 * API 配置工具
 * 用于统一处理 API 路径和请求头
 */

/**
 * API 配置返回类型
 */
export interface ApiConfig {
  /** 完整的 API URL */
  url: string
  /** 请求头 */
  headers: Record<string, string>
}

/**
 * API 响应类型
 */
export interface ApiResponse<T = any> {
  /** 响应码，0 表示成功 */
  code: number
  /** 响应消息 */
  message?: string
  /** 响应数据 */
  data?: T
}

// 根据环境变量获取基础 URL
const baseUrl =
  process.env.NODE_ENV === 'development'
    ? '/swift'
    : 'https://pixso.hikvision.com.cn/hik-plugin/swift-code'

/**
 * 获取 API 配置
 * @param relativePath API 相对路径，例如 '/swift/api/code/chat'
 * @returns 包含完整 URL 和 headers 的配置对象
 */
export function getApiConfig(relativePath: string): ApiConfig {
  // 构建完整的 API URL
  const url = baseUrl + relativePath

  // 构建请求头
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    userName: 'admin'
  }

  return {
    url,
    headers
  }
}

/**
 * 测试 API Key
 * @param apiKey 要测试的 API Key
 * @returns Promise<ApiResponse> 返回测试结果
 */
export async function testApiKey(apiKey: string): Promise<ApiResponse> {
  const apiConfig = getApiConfig('/api/code/testApiKey')

  try {
    const response = await fetch(apiConfig.url, {
      method: 'POST',
      headers: apiConfig.headers,
      body: JSON.stringify({
        apiKey
      })
    })

    if (!response.ok) {
      return {
        code: -1,
        message: `请求失败: ${response.status} ${response.statusText}`
      }
    }

    const result: ApiResponse = await response.json()
    return result
  } catch (error) {
    return {
      code: -1,
      message: error instanceof Error ? error.message : '未知错误'
    }
  }
}
