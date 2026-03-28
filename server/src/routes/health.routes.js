import Router from 'koa-router';

const router = new Router({
  prefix: '/health',
});

router.get('/', async ctx => {
  ctx.body = {
    status: 'ok',
    timestamp: new Date().toISOString(),
  };
});

export default router;
