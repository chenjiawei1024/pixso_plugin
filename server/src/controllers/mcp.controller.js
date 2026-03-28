import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { createMcpServer } from '../services/mcp.service.js';

// Store transports for each session type
const transports = {
  sse: {},
};

class MCPController {
  async sse(ctx) {
    ctx.request.socket.setTimeout(0);
    ctx.req.socket.setNoDelay(true);
    ctx.req.socket.setKeepAlive(true);

    // 设置SSE响应头
    ctx.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    });

    // 告诉Koa不要处理响应
    ctx.respond = false;

    // 创建SSE传输
    const transport = new SSEServerTransport('/swift/messages', ctx.res);
    transports.sse[transport.sessionId] = transport;

    // 为每个客户端创建独立的MCP服务器实例并连接
    const server = createMcpServer();

    // 当连接关闭时，删除对应的transport
    ctx.req.on('close', () => {
      delete transports.sse[transport.sessionId];
      console.log(`SSE connection closed for session: ${transport.sessionId}`);
    });

    ctx.req.on('error', err => {
      // 忽略客户端正常断开连接的错误
      if (err.code === 'ECONNRESET' || err.code === 'EPIPE' || err.message === 'aborted') {
        console.log(`SSE connection closed by client for session: ${transport.sessionId}`);
      } else {
        console.error('SSE connection error:', err);
      }
      delete transports.sse[transport.sessionId];
    });

    await server.connect(transport);
  }

  async messages(ctx) {
    const sessionId = ctx.request.query.sessionId;
    const transport = transports.sse[sessionId];

    if (transport) {
      await transport.handlePostMessage(ctx.req, ctx.res, ctx.request.body);
    } else {
      ctx.status = 400;
      ctx.body = 'No transport found for sessionId';
    }
  }
}

export const sse = new MCPController().sse;
export const messages = new MCPController().messages;
