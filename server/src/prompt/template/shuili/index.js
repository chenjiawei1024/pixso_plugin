import VueOptions from '../../options/vue.js';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 解析 table.vue 模板中的源码
const tableCode = readFileSync(join(__dirname, './code.md'), 'utf-8');

export const shuiliPrompt = {
  id: 'swift-shuili',
  name: '水利诸城',
  description: '水利诸城项目开发规范',
  type: 'other',
  options: [...VueOptions],
  // 数据格式
  dataType: '',
  code: tableCode,
  codeType: 'md',
};
