import { tablePrompt } from './template/table/table.js';
import { detailPrompt } from './template/detail/detail.js';
import { hirobotPrompt } from './template/hirobot/index.js';
import { formPrompt } from './template/form/form.js';
import { shuiliPrompt } from './template/shuili/index.js';
import vue from './options/vue.js';

// 内置的所有模板
export const templates = [tablePrompt, detailPrompt, hirobotPrompt, formPrompt, shuiliPrompt];

// 根据模板生成提示词
export const getCodePrompt = (
  promptConfig,
  prePrompt = '你是个熟练的前端开发工程师，你需要根据用户的需求，生成最合适的代码。'
) => {
  // promptConfig 包含以下内容, 系统提示词、配置选项、数据
  const { id, options, data, content } = promptConfig;
  const template = templates.find(template => template.id === id);

  if (!template) {
    throw new Error(`模板 ${id} 不存在`);
  }

  const { name, code, codeType, description } = template;

  let codePrompt = '';

  if (codeType === 'md') {
    codePrompt = `
    ## 用户需求
    用户想要生成一个 ${description}, 要求如下:
    ${parseOptions(options)}
    主要功能：${content}

    ## 模板代码要求
    ${code}
    `;
  } else {
    codePrompt = `
    ## 用户需求
    用户想要生成一个 ${name} 页面, 需求如下:
    ${parseOptions(options)}
    页面功能：${content}

    ## 模板代码
    \`\`\`vue
    ${code}
    \`\`\`

    `;
  }

  // 根据配置选项和数据生成提示词
  const prompt = `
    ${prePrompt}

    ## 职能
    1. 我会结合用户需求和模板代码,在模板代码的基础上，生成最适合的实现代码。
    2. 我会根据实际需求调整非必需的功能组件。
    3. 我将直接输出源代码,并添加必要的业务注释,方便理解。
    4. 我会确保代码规范、无语法错误,并删除无用的代码。
    5. 模板代码中和业务无关的注释，我会去掉，例如模板内部注释。
    6. 如果用户提供了数据，我会参考数据中的内容，结合模板生成代码。

    ## 数据
    ${data}

    ${codePrompt}

    ## 输出格式
    1. 请使用 markdown 格式输出。
    2. 生成代码时，需要在代码里写入文件名，将文件名写在代码里的第一行。例如 
    \`\`\`vue
    fileName: 'personManage.vue'
    ...
    \`\`\`
  `;

  return prompt;
};

// 根据模板生成提示词, promptConfig 包含以下内容,
// promptConfig: {id,options,data,content}，
// 是否直接生成代码，还是生成图片解析信息
export const getImagePrompt = (promptConfig, generateCode = false) => {
  // promptConfig 包含以下内容, id
  const { id } = promptConfig;
  const template = templates.find(template => template.id === id);

  if (!template) {
    throw new Error(`模板 ${id} 不存在`);
  }

  const { name, code, options } = template;

  let prompt = '';

  if (generateCode) {
    prompt = getCodePrompt(
      promptConfig,
      '你是个熟练的前端开发工程师，你需要根据用户上传的UI视觉图片，解析出图片中所传达的信息。'
    );
  } else {
    prompt = `
    你是个熟练的前端开发工程师，你需要根据用户上传的UI视觉图片，解析出图片中所传达的信息。

    ## 职能
    1. 我会结合用户需求、模板代码、UI 图片，生成详细的信息，包括 options 选项 、content 描述，这些信息将会提供给下一个模型。
    2. 用户可能会有一些选项,例如 vue版本、是否存在侧边栏，如果能从图片中解析出来，则需要将这些选项填好，并返回给用户。例如 options:[{name: '侧边栏', value: true}]
    3. 如果图片中不能确定这些选项选什么，则不要返回这些选项。
    4. 结合用户需求、模板代码、UI 图片，生成 content 描述，这个描述是要给下个大模型用，请结合模版代码，生成详细的描述，不要脱离模版代码。例如 content: '这是一个包含侧边栏的页面,搜索框在顶部,搜索框下面是表格,表格下面是分页器，搜索条件有xxxx，表格列有xxx'。
    5. 直接以 json 格式返回，不要输出其他内容，例如 {options:[...],content:'...'}。
    6. content 中不要直接输出代码，只要生成描述即可。

    ## 用户需求
    用户想要生成一个 ${name} 页面, 选项如下:
    ${options}

    ## 模板代码
    \`\`\`vue
    ${code}
    \`\`\`
    `;
  }

  return prompt;
};

// 解析 prompt 中的 options, options 里是个数组, 数组里每个元素是一个对象, 对象数据结构如下
// {
//   name: 'Vue版本',
//   type: 'select',
//   description: '用户选择的 Vue 版本',
//   required: true,
//   options: ['2.6.x', '2.7.x', '3.x'],
//   value: '2.7.x',
// }
export const parseOptions = options => {
  // 遍历 options 数组, 将每个元素的 name 和 value 拼接成字符串
  const optionsStr = options.map(option => `${option.name}: ${option.value || ''}`).join('\n');

  return `
  ${optionsStr}
  `;
};
