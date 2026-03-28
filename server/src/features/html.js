const feature = {
  id: 'default-html',
  name: 'html 输出',
  options: [
    {
      id: 'tailwind',
      isDefault: false,
      name: 'tailwind',
      description: 'CSS 工具类',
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
      4. 适量增加注释，不要出现中文的变量名、class名等


      ## 技术栈要求
      {options}

      ## figma 导出的html 片段代码如下所示：
      \`\`\`html
      {htmlFragment}
      \`\`\`

      ## 输出
      请以 markdown 的格式输出最后优化的片段代码，包括 html 和 css（如果没有用到 css，则不输出 css），示例如下：
      \`\`\`html
      <div class="container">
        <div style="color: red;">
          <h1>Hello, World!</h1>
        </div>
      </div>
      \`\`\`
      \`\`\`css
      .container {
        width: 100%;
        height: 100%;
      }
      \`\`\`
    `,
  type: 'default',
};

export default feature;
