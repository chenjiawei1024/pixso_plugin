import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { templates } from '../prompt/index.js';

// 创建MCP服务器工厂函数
export function createMcpServer() {
  const server = new McpServer({
    name: 'swift-page',
    version: '1.0.0',
  });

  server.registerTool(
    '典型页面代码',
    {
      title: '典型页面代码',
      description:
        '当用户需要获取典型页面代码规范时，我会根据用户需求提供对应的典型页面的代码规范，例如：表格页、表单页、详情页',
      inputSchema: {
        pageType: z.array(z.enum(['表格', '表单', '详情', '其他'])),
      },
    },
    ({ pageType }) => {
      const results = pageType.map(type => {
        const template = templates.find(template => template.name === type);
        return template
          ? { type: 'text', text: template.code }
          : { type: 'text', text: `没有找到${type}对应的模板` };
      });
      return { content: results };
    }
  );

  server.registerTool(
    '业务规范代码',
    {
      title: '业务规范代码',
      description:
        '当用户需要获取业务规范代码时，我会根据用户需求提供对应的业务规范，例如：水利诸城',
      inputSchema: {
        pageType: z.array(z.enum(['水利诸城'])),
      },
    },
    ({ pageType }) => {
      const results = pageType.map(type => {
        const template = templates.find(template => template.name === type);
        return template
          ? { type: 'text', text: template.code }
          : { type: 'text', text: `没有找到${type}对应的模板` };
      });
      return { content: results };
    }
  );

  server.registerTool(
    '小海插件',
    {
      title: '小海插件',
      description: '当用户需要初始化一个小海插件时，我会根据用户需求提供对应的插件代码规范',
    },
    () => {
      const template = templates.find(template => template.name === '小海组件');
      if (!template) {
        return { content: [{ type: 'text', text: '没有找到小海插件对应的模板' }] };
      }
      return { content: [{ type: 'text', text: template.code }] };
    }
  );

  return server;
}

// 保持向后兼容的默认导出
export default createMcpServer();
