import openaiService from '../services/openai.service.js';
import langchainService from '../services/langchainService.js';
import Response from '../utils/response.js';
import { getCodePrompt, getImagePrompt } from '../prompt/index.js';

class ChatController {
  async chat(ctx) {
    const { id, options, data, content } = ctx.request.body;

    if (!id) {
      ctx.body = Response.validationError('消息内容不能为空');
      return;
    }

    const prompt = getCodePrompt({ id, options, data, content });
    // const response = await langchainService.chat(message);
    const response = await openaiService.chat(prompt);
    ctx.body = Response.success(response);
  }

  // 生成代码
  async generateCode(ctx) {
    const { id, options, data, content } = ctx.request.body;

    if (!id) {
      ctx.body = Response.validationError('消息内容不能为空');
      return;
    }

    ctx.status = 200;

    // 设置 SSE 相关的响应头
    ctx.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no', // 禁用 Nginx 缓冲
      'Access-Control-Allow-Origin': '*',
    });

    const prompt = getCodePrompt({ id, options, data, content });

    try {
      const stream = await langchainService.streamChat(prompt);

      // 使用 LangChain 的解析
      for await (const chunk of stream) {
        if (chunk) {
          // 使用 SSE 格式发送数据
          ctx.res.write(`data: ${JSON.stringify(chunk)}\n\n`);
        }
      }
    } catch (error) {
      console.error('Stream error:', error);
      // 发送错误信息
      try {
        ctx.res.write(`data: ${JSON.stringify({ error: '输出中断' })}\n\n`);
      } catch (writeError) {
        console.error('Error writing error message:', writeError);
      }
    } finally {
      try {
        ctx.res.end();
      } catch (endError) {
        console.error('Error ending response:', endError);
      }
    }
  }

  // 图片解析
  async image(ctx) {
    // image 为 base64 编码的图片
    const { id, image } = ctx.request.body;

    const prompt = getImagePrompt({ id });

    const response = await langchainService.imageChat(image, prompt);

    const content = response.content || '';
    const options = response.options || [];

    ctx.body = Response.success({ content, options });
  }

  async imageCode(ctx) {
    const { id, image, options, data, content } = ctx.request.body;

    ctx.status = 200;

    // 设置 SSE 相关的响应头
    ctx.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no', // 禁用 Nginx 缓冲
      'Access-Control-Allow-Origin': '*',
    });

    const generateCode = true;
    const prompt = getImagePrompt({ id, options, data, content }, generateCode);

    try {
      const stream = await langchainService.streamImageChat(image, prompt);

      // 使用 LangChain 的解析
      for await (const chunk of stream) {
        if (chunk) {
          // 使用 SSE 格式发送数据
          ctx.res.write(`data: ${JSON.stringify(chunk)}\n\n`);
        }
      }
    } catch (error) {
      console.error('Stream error:', error);
      // 发送错误信息
      try {
        ctx.res.write(`data: ${JSON.stringify({ error: '输出中断' })}\n\n`);
      } catch (writeError) {
        console.error('Error writing error message:', writeError);
      }
    }
  }
}

export const chat = new ChatController().chat;
export const generateCode = new ChatController().generateCode;
export const image = new ChatController().image;
export const imageCode = new ChatController().imageCode;
