import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import config from './config/index.js';
import { errorHandler } from './middlewares/error.middleware.js';
import serve from 'koa-static';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// 获取 __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 导入路由(隐藏无用路由)
// import chatRoutes from './routes/chat.routes.js';
// import healthRoutes from './routes/health.routes.js';
// import templateRoutes from './routes/template.routes.js';
// import mcpRoutes from './routes/mcp.routes.js';
import codeRoutes from './routes/code.routes.js';
const app = new Koa();

// 中间件
app.use(errorHandler);
app.use(
  bodyParser({
    jsonLimit: '50mb',
    formLimit: '50mb',
    textLimit: '50mb',
    strict: false,
    onerror: function (err, ctx) {
      console.error('body parser error:', err);
      ctx.throw(422, 'body parse error');
    },
  })
);

// 静态文件服务
app.use(serve(path.join(__dirname, '../views')));

// 添加专门处理 /swift/static 路径的静态文件服务
app.use(async (ctx, next) => {
  if (ctx.path.startsWith('/swift/static')) {
    ctx.path = ctx.path.replace('/swift/static', '/static');
    await serve(path.join(__dirname, '../views'))(ctx, next);
  } else {
    await next();
  }
});

// 创建静态文件处理函数
const serveIndexHtml = async ctx => {
  ctx.response.type = 'html';
  ctx.response.body = await fs.promises.readFile(
    path.join(__dirname, '../views/index.html'),
    'utf8'
  );
};

const servePluginHtml = async ctx => {
  ctx.response.type = 'html';
  ctx.response.body = await fs.promises.readFile(
    path.join(__dirname, '../views/plugin.html'),
    'utf8'
  );
};

// 前端路由处理
app.use(async (ctx, next) => {
  const shouldServeIndex = path => {
    // 不需要再排除静态资源路径，因为已经在上面处理了
    if (
      path.startsWith('/swift/ui') ||
      path.startsWith('/swift/sse') ||
      path.startsWith('/swift/messages') ||
      path.startsWith('/swift/api')
    ) {
      return false;
    }
    return path.startsWith('/swift');
  };

  if (ctx.path === '/') {
    ctx.redirect('/swift');
  } else if (ctx.path.startsWith('/swift/plugin.html')) {
    await servePluginHtml(ctx);
  } else if (shouldServeIndex(ctx.path)) {
    await serveIndexHtml(ctx);
  } else {
    await next();
  }
});

// ui 路由
// app.use(chatRoutes.routes()).use(chatRoutes.allowedMethods());
// app.use(healthRoutes.routes()).use(healthRoutes.allowedMethods());
// app.use(templateRoutes.routes()).use(templateRoutes.allowedMethods());
// app.use(mcpRoutes.routes()).use(mcpRoutes.allowedMethods());
app.use(codeRoutes.routes()).use(codeRoutes.allowedMethods());

// 启动服务器
app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
