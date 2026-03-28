import OpenAI from 'openai';
import config from '../config/index.js';

class OpenAIService {
  constructor() {
    this.client = new OpenAI({
      apiKey: config.mass.apiKey,
      baseURL: config.mass.apiUrl,
    });
    this.modelQWVL = new OpenAI({
      apiKey: config.mass.apiKey,
      baseURL: config.mass.apiUrl,
    });
  }

  async chat(message) {
    try {
      const completion = await this.client.chat.completions.create({
        model: config.modelName.Qwen72B,
        messages: [{ role: 'user', content: message }],
        max_tokens: 20 * 1000,
      });
      return completion.choices[0].message.content;
    } catch (error) {
      throw new Error(`OpenAI API 调用失败: ${error.message}`);
    }
  }

  async streamChat(message) {
    try {
      const stream = await this.client.chat.completions.create({
        model: config.modelName.DeepSeekV3,
        messages: [{ role: 'user', content: message }],
        stream: true,
        max_tokens: 20 * 1000,
        timeout: 600000, // 设置600秒超时
      });
      return stream;
    } catch (error) {
      if (error.response) {
        console.error('API响应状态:', error.response.status);
        console.error('API响应数据:', error.response.data);
      }
    }
  }

  // LLM 解析图片 image (base64), message(提示词)
  async imageChat(image, message) {
    try {
      // 创建包含图片和文本的消息模板
      const messages = [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: message,
            },
            {
              type: 'image_url',
              image_url: {
                url: image,
              },
            },
          ],
        },
      ];

      // 直接调用模型
      const completion = await this.modelQWVL.chat.completions.create({
        model: config.modelName.QwenVL72B,
        messages: messages,
        max_tokens: 20 * 1000,
      });

      console.log('completion', completion);

      return completion;
    } catch (error) {
      console.error('image chat error:', error);
      throw new Error(`图片处理失败: ${error.message}`);
    }
  }
}

export default new OpenAIService();
