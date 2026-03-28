import aiSdkService from '../services/ai-sdk.service.js';
import Response from '../utils/response.js';
import { Readable } from 'stream';
import { defaultFeatures } from '../features/index.js';

class CodeController {
  async chat(ctx) {
    /**
     * 请求参数示例：
     * {
     *   "messages": [
     *     { "role": "system", "content": "你是一个有用的AI助手。" },
     *     { "role": "user", "content": "请帮我写一个JavaScript函数" }
     *   ],
     *   "apiKey": "sk-xxxxxxxxxxxxxxxxxxxxx",
     *   "modelName": "Qwen3-VL-235B-A22B-Instruct" // 可选，默认值
     * }
     *
     * messages 格式说明：
     * - role: "system" | "user" | "assistant"
     * - content: string (消息内容)
     */
    const { messages, apiKey, modelName } = ctx.request.body;
    // 注意：userName 参数暂时用不到，但可以从 ctx.request.body 中获取

    // 参数验证
    if (!messages) {
      ctx.body = Response.validationError('messages 不能为空');
      return;
    }

    if (!apiKey) {
      ctx.body = Response.validationError('apiKey 不能为空');
      return;
    }

    // 设置默认模型名称
    const finalModelName = modelName || 'Qwen3-VL-235B-A22B-Instruct';

    try {
      // 获取流式响应结果
      const result = aiSdkService.streamChat(messages, apiKey, finalModelName);

      // 使用 AI SDK 的 toTextStreamResponse() 方法获取 Web Response 对象
      const response = result.toUIMessageStreamResponse();

      // 设置响应头
      ctx.set({
        'Content-Type': response.headers.get('content-type') || 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no', // 禁用 Nginx 缓冲
        'Transfer-Encoding': 'chunked',
        'Access-Control-Allow-Origin': '*',
      });

      // 将 Web Streams API 的 ReadableStream 转换为 Node.js Readable Stream
      // Readable.fromWeb() 会自动处理流式传输，Koa 会将流式数据实时发送给客户端
      const nodeStream = Readable.fromWeb(response.body);

      // 处理流错误，避免未捕获的错误导致应用崩溃
      nodeStream.on('error', error => {
        console.error('Stream error:', error);
        // 如果响应还未发送，可以尝试发送错误信息
        if (!ctx.res.headersSent) {
          ctx.body = Response.error(`流式传输错误: ${error.message}`);
        }
      });

      ctx.body = nodeStream;
    } catch (error) {
      console.error('Stream chat error:', error);
      ctx.body = Response.error(`流式聊天失败: ${error.message}`);
    }
  }

  // 默认功能列表获取
  async getDefaultFeatures(ctx) {
    ctx.body = Response.success(defaultFeatures);
  }

  /**
   * 测试 API Key 是否有效
   * 请求参数示例：
   * {
   *   "apiKey": "sk-xxxxxxxxxxxxxxxxxxxxx",
   *   "modelName": "Qwen3-VL-235B-A22B-Instruct" // 可选，默认值
   * }
   */
  async testApiKey(ctx) {
    const { apiKey, modelName } = ctx.request.body;

    // 参数验证
    if (!apiKey) {
      ctx.body = Response.validationError('apiKey 不能为空');
      return;
    }

    // 设置默认模型名称
    const finalModelName = modelName || 'Qwen3-VL-235B-A22B-Instruct';

    try {
      // 测试 API key 是否有效
      const isValid = await aiSdkService.testApiKey(apiKey, finalModelName);
      console.log(isValid);

      ctx.body = Response.success({
        valid: isValid,
        message: isValid ? 'API Key 有效' : 'API Key 无效',
      });
    } catch (error) {
      ctx.body = Response.fail(`API Key 测试失败: ${error.message}`);
    }
  }
}

export const chat = new CodeController().chat;
export const getDefaultFeatures = new CodeController().getDefaultFeatures;
export const testApiKey = new CodeController().testApiKey;
