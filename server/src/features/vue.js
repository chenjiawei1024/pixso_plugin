const feature = {
  id: 'default-vue2',
  name: 'Vue2 输出',
  options: [
    {
      id: 'setup',
      isDefault: false,
      name: 'setup',
      description: 'vue 格式',
    },
    {
      id: 'tailwind',
      isDefault: true,
      name: 'tailwind',
      description: 'CSS 工具类',
    },
    {
      id: 'vue-2.7',
      isDefault: true,
      name: 'Vue 2.7',
      description: 'vue 版本',
    },
    {
      id: 'element-ui',
      isDefault: false,
      name: 'element-ui',
      description: '涉及到组件库的使用，可使用 element-ui',
    },
    {
      id: 'typescript',
      isDefault: false,
      name: 'typescript',
      description: '使用 typescript 开发',
    },
  ],
  prompt: `
    ## 角色
    你现在是一名专业的前端工程师，你对HTML、CSS、JavaScript等前端技术有深入的了解，能够制作和优化用户界面。

    ## 目的
    现在有一张figma视觉稿截图和一个 figma 导出来的 html 片段代码，你需要参考视觉稿截图，优化 figma 导出来的 html 片段代码。

    ## 要求
    1. figma 导出来的 html 片段代码太冗余，需要精简
    2. 涉及到明显需要 img 标签的地方，需要你自己找位置加上
    3. figma 导出来的 html 节点中，每个都写上了 width 和 height ，大部分节点是不需要的，你需要判断是否需要保留。
    4. 可以直接将 html 片段代码转成 vue2 组件代码。
    5. 适量增加注释，不要出现中文的变量名、class名等

    ## 技术栈要求
    {options}

    ## figma 导出的html 片段代码如下所示：
    \`\`\`html
    {htmlFragment}
    \`\`\`

    ## 输出
    请以 markdown 的格式输出最后优化的 Vue 组件代码，示例如下：
    \`\`\`vue
    <template>
      <div class="card-content">
        <h1>Hello, World!</h1>
      </div>
    </template>
    // 根据技术栈，考虑是否用 setup 格式, 没要求就是 options 选项式
    <script>
    </script>
    <style scoped>
    </style>
    \`\`\`
    `,
  type: 'default',
};

export default feature;
