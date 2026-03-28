import VueOptions from '../../options/vue.js';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 解析 detail.vue 模板中的源码
const formCode = readFileSync(join(__dirname, './form.vue'), 'utf-8');

export const formPrompt = {
  id: 'swift-form',
  name: '表单',
  description: '典型页面表单页',
  options: [
    ...VueOptions,
    // {
    //   name: '图片字段',
    //   id: 'img',
    //   type: 'image',
    //   description: '展示图片的字段',
    //   default: true,
    // },
  ],
  // 数据格式
  dataType: 'crud',
  code: formCode,
};
