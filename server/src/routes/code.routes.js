import Router from 'koa-router';
import { chat, getDefaultFeatures, testApiKey } from '../controllers/code.controller.js';

const router = new Router({
  prefix: '/swift/api',
});

router.post('/code/chat', chat);
router.get('/code/getDefaultFeatures', getDefaultFeatures);
router.post('/code/testApiKey', testApiKey);

export default router;
