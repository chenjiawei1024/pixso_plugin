import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser, JsonOutputParser } from '@langchain/core/output_parsers';
import config from '../config/index.js';

const TEMPERATURE = 0.3;

class LangChainService {
  constructor() {
    this.model = new ChatOpenAI({
      modelName: config.modelName.Qwen72B,
      temperature: TEMPERATURE,
      configuration: {
        baseURL: config.mass.apiUrl,
        apiKey: config.mass.apiKey,
      },
      maxTokens: 20 * 1000,
    });
    this.modelR1 = new ChatOpenAI({
      modelName: config.modelName.DeepSeekV3,
      temperature: TEMPERATURE,
      configuration: {
        baseURL: config.mass.apiUrl,
        apiKey: config.mass.apiKey,
      },
      maxTokens: 20 * 1000,
    });
    this.modelAli = new ChatOpenAI({
      modelName: config.ali.modelName,
      temperature: TEMPERATURE,
      configuration: {
        baseURL: config.ali.apiUrl,
        apiKey: config.ali.apiKey,
      },
      maxTokens: 20 * 1000,
    });
    this.modelQWVL = new ChatOpenAI({
      modelName: config.modelName.QwenVL72B,
      temperature: TEMPERATURE,
      configuration: {
        baseURL: config.mass.apiUrl,
        apiKey: config.mass.apiKey,
      },
      maxTokens: 20 * 1000,
    });
  }

  async chat(message) {
    try {
      const prompt = ChatPromptTemplate.fromMessages([['human', '{input}']]);

      const chain = prompt.pipe(this.model).pipe(new StringOutputParser());
      const response = await chain.invoke({
        input: message,
      });

      return response;
    } catch (error) {
      console.error('LangChain chat error:', error);
      throw new Error(`LangChain API 调用失败: ${error.message}`);
    }
  }

  async streamChat(message) {
    try {
      const prompt = ChatPromptTemplate.fromMessages([['human', '{input}']]);

      const chain = prompt.pipe(this.modelR1).pipe(new StringOutputParser());
      const stream = await chain.stream({
        input: message,
      });

      return stream;
    } catch (error) {
      console.error('LangChain stream chat error:', error);
      throw new Error(`LangChain API 调用失败: ${error.message}`);
    }
  }

  async chatAliStream(message) {
    try {
      const prompt = ChatPromptTemplate.fromMessages([['human', '{input}']]);

      const chain = prompt.pipe(this.modelAli).pipe(new StringOutputParser());
      const stream = await chain.stream({
        input: message,
      });

      return stream;
    } catch (error) {
      console.error('LangChain Ali chat error:', error);
      throw new Error(`LangChain Ali API 调用失败: ${error.message}`);
    }
  }

  // LLM 解析图片 image (base64), message(提示词)
  async imageChat(image, message) {
    try {
      // 创建包含图片和文本的消息模板
      const prompt = ChatPromptTemplate.fromMessages([
        [
          'human',
          [
            {
              type: 'text',
              text: '{input}',
            },
            {
              type: 'image_url',
              image_url: {
                url: image,
              },
            },
          ],
        ],
      ]);

      // 使用支持图片处理的模型
      const chain = prompt.pipe(this.modelQWVL).pipe(new JsonOutputParser());

      // 调用 API 并获取响应
      const response = await chain.invoke({
        input: message,
      });

      return response;
    } catch (error) {
      console.error('LangChain image chat error:', error);
      throw new Error(`LangChain 图片处理失败: ${error.message}`);
    }
  }

  // LLM 流式解析图片 image (base64), message(提示词)
  async streamImageChat(image, message) {
    try {
      // 创建包含图片和文本的消息模板
      const prompt = ChatPromptTemplate.fromMessages([
        [
          'human',
          [
            {
              type: 'text',
              text: '{input}',
            },
            {
              type: 'image_url',
              image_url: {
                url: image,
              },
            },
          ],
        ],
      ]);

      // 使用支持图片处理的模型，使用 StringOutputParser 进行流式输出
      const chain = prompt.pipe(this.modelQWVL).pipe(new StringOutputParser());

      // 调用 API 并获取流式响应
      const stream = await chain.stream({
        input: message,
      });

      return stream;
    } catch (error) {
      console.error('LangChain stream image chat error:', error);
      throw new Error(`LangChain 图片流式处理失败: ${error.message}`);
    }
  }
}

export default new LangChainService();
