import Response from '../utils/response.js';

export const errorHandler = async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    // 记录错误日志
    console.error('Error:', err);

    // 根据错误类型返回不同的响应
    if (err.name === 'ValidationError') {
      ctx.body = Response.validationError(err.message);
      return;
    }

    if (err.name === 'UnauthorizedError') {
      ctx.body = Response.unauthorized(err.message);
      return;
    }

    if (err.name === 'NotFoundError') {
      ctx.body = Response.notFound(err.message);
      return;
    }

    // 默认服务器错误
    ctx.body = Response.serverError(err.message);
  }
};
