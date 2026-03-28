import dotenv from 'dotenv';
dotenv.config();

export default {
  port: process.env.PORT || 3000,
  ali: {
    apiKey: process.env.ALI_API_KEY,
    apiUrl: process.env.ALI_API_URL,
    modelName: process.env.ALI_MODEL_NAME,
  },
  mass: {
    apiKey: process.env.MASS_API_KEY,
    apiUrl: process.env.MASS_API_URL,
  },
  modelName: {
    QwenVL72B: process.env.QWEN_VL_72B_MODEL_NAME,
    Qwen72B: process.env.QWEN_72B_MODEL_NAME,
    DeepSeekR1: process.env.DEEPSEEK_R1_MODEL_NAME,
    DeepSeekR170B: process.env.DEEPSEEK_R170B_MODEL_NAME,
    DeepSeekV3: process.env.DEEPSEEK_V3_MODEL_NAME,
  },
};
