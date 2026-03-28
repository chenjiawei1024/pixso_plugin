import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { streamText, generateText, convertToModelMessages } from 'ai';
import config from '../config/index.js';

class AISDKService {
  /**
   * 流式聊天
   * @param {Array} messages - 消息数组
   * @param {string} apiKey - API密钥
   * @param {string} modelName - 模型名称，默认为 Qwen3-VL-235B-A22B-Instruct
   * @returns {AsyncIterable} 流式响应
   */
  streamChat(messages, apiKey, modelName = 'Qwen3-VL-235B-A22B-Instruct') {
    try {
      // 检查 API URL 是否配置
      const baseURL = config.mass.apiUrl || process.env.MASS_API_URL;
      if (!baseURL) {
        throw new Error('MASS_API_URL 未配置，请在 .env 文件中设置 MASS_API_URL');
      }

      // 创建 OpenAI 客户端，使用自定义 baseURL
      // baseURL 应该指向 API 根路径，SDK 会自动添加 /chat/completions 等路径
      const provider = createOpenAICompatible({
        name: 'mass',
        apiKey,
        baseURL,
      });

      // 使用 streamText 进行流式输出
      // streamText 是同步函数，立即返回结果对象，不需要 await
      // 流式传输会在消费 textStream 时自动开始
      // 将 UIMessage[] 转换为 ModelMessage[] 格式
      const modelMessages = convertToModelMessages(messages);
      // console.log('modelMessages', JSON.stringify(modelMessages));
      const result = streamText({
        model: provider(modelName),
        messages: modelMessages,
      });

      return result;
    } catch (error) {
      console.error('AI SDK stream chat error:', error);
      throw new Error(`AI SDK 流式聊天失败: ${error.message}`);
    }
  }

  /**
   * 测试 API Key 是否有效
   * @param {string} apiKey - API密钥
   * @param {string} modelName - 模型名称，默认为 Qwen3-VL-235B-A22B-Instruct
   * @returns {Promise<boolean>} API Key 是否有效
   */
  async testApiKey(apiKey, modelName = 'Qwen3-VL-235B-A22B-Instruct') {
    try {
      // 检查 API URL 是否配置
      const baseURL = config.mass.apiUrl || process.env.MASS_API_URL;
      if (!baseURL) {
        throw new Error('MASS_API_URL 未配置，请在 .env 文件中设置 MASS_API_URL');
      }

      // 创建 OpenAI 客户端
      const provider = createOpenAICompatible({
        name: 'mass',
        apiKey,
        baseURL,
      });

      // 使用一个简单的测试消息来验证 API key
      const testMessages = [{ role: 'user', content: '你好！' }];

      // 使用 generateText 进行非流式测试，更轻量
      const { text } = await generateText({
        model: provider(modelName),
        messages: testMessages,
        maxTokens: 10, // 只生成1个token，减少资源消耗
      });

      return !!text;
    } catch (error) {
      // 检查是否是认证错误
      if (
        error.statusCode === 401 ||
        error.message?.includes('401') ||
        error.message?.includes('unauthorized')
      ) {
        return false;
      }
      // 其他错误也视为无效
      throw new Error(`API Key 测试失败: ${error.message}`);
    }
  }
}

export default new AISDKService();
