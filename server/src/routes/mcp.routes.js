import Router from 'koa-router';
import { sse, messages } from '../controllers/mcp.controller.js';

const router = new Router({
  prefix: '/swift',
});

router.get('/sse', sse);
router.post('/messages', messages);

export default router;
