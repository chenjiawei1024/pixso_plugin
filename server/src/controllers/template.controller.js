import { templates } from '../prompt/index.js';
import Response from '../utils/response.js';
class TemplateController {
  async getTemplate(ctx) {
    ctx.body = Response.success(templates);
  }
}

export default new TemplateController();
