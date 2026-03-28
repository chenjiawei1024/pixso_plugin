class Response {
  // 状态码常量
  static CODE = {
    SUCCESS: 0,
    FAIL: -1,
    UNAUTHORIZED: -2,
    FORBIDDEN: -3,
    NOT_FOUND: -4,
    VALIDATION_ERROR: -5,
    SERVER_ERROR: -6,
  };

  // 默认消息
  static MESSAGE = {
    SUCCESS: '操作成功',
    FAIL: '操作失败',
    UNAUTHORIZED: '未授权访问',
    FORBIDDEN: '禁止访问',
    NOT_FOUND: '资源不存在',
    VALIDATION_ERROR: '参数验证失败',
    SERVER_ERROR: '服务器内部错误',
  };

  static success(data = null, message = Response.MESSAGE.SUCCESS) {
    return {
      code: Response.CODE.SUCCESS,
      message,
      data,
    };
  }

  static fail(message = Response.MESSAGE.FAIL, code = Response.CODE.FAIL) {
    return {
      code,
      message,
      data: null,
    };
  }

  static unauthorized(message = Response.MESSAGE.UNAUTHORIZED) {
    return Response.fail(message, Response.CODE.UNAUTHORIZED);
  }

  static forbidden(message = Response.MESSAGE.FORBIDDEN) {
    return Response.fail(message, Response.CODE.FORBIDDEN);
  }

  static notFound(message = Response.MESSAGE.NOT_FOUND) {
    return Response.fail(message, Response.CODE.NOT_FOUND);
  }

  static validationError(message = Response.MESSAGE.VALIDATION_ERROR) {
    return Response.fail(message, Response.CODE.VALIDATION_ERROR);
  }

  static serverError(message = Response.MESSAGE.SERVER_ERROR) {
    return Response.fail(message, Response.CODE.SERVER_ERROR);
  }
}

export default Response;
