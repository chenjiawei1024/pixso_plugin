import Router from 'koa-router';
import { chat, generateCode, image, imageCode } from '../controllers/chat.controller.js';

const router = new Router({
  prefix: '/swift/ui',
});

router.post('/chat', chat);

/**
 * 生成代码
 * @param {string} id - 模板ID
 * @param {array} options - 配置选项
 * @param {array} data - 数据
 * @param {string} content - 页面功能
 */
router.post('/generate', generateCode);

/**
 * 图片解析，输出提示词
 */
router.post('/image', image);

/**
 * 图片解析，输出代码
 */
router.post('/image-code', imageCode);

export default router;
