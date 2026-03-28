import Router from 'koa-router';
import TemplateController from '../controllers/template.controller.js';

const router = new Router({
  prefix: '/swift/ui',
});

router.get('/template', TemplateController.getTemplate);

export default router;
