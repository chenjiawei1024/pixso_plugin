import VueOptions from '../../options/vue.js';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 解析 table.vue 模板中的源码
const tableCode = readFileSync(join(__dirname, './table.vue'), 'utf-8');

export const tablePrompt = {
  id: 'swift-table',
  name: '表格',
  description: '典型页面表格页',
  options: [
    ...VueOptions,
    {
      name: '侧边栏',
      id: 'sidebar',
      type: 'switch',
      description: '表格左侧的侧边栏',
      default: true,
    },
    {
      name: '搜索栏',
      id:'searchbar',
      type: 'switch',
      description: '表格上方的搜索栏',
      default: true,
    },
  ],
  // 数据格式
  dataType: 'crud',
  code: tableCode,
};
