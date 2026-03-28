# 项目上下文

## 目的
本项目旨在构建一个Pixso AI代码生成插件，能够将Pixso设计稿自动转换为高质量的前端代码。通过集成AI能力，用户可以快速实现从设计到代码的无缝转换，提升开发效率。

## 项目愿景
成为设计师和开发者之间最高效的协作工具，通过智能化的代码生成技术，消除设计到实现的障碍，让创意快速变为现实。

## 技术栈
- TypeScript 5.5
- React 19.2.0
- Node.js 21.7.2
- Pixso Plugin CLI
- Tailwind CSS 4.1.16
- Shadcn/UI 4.0.0 (new-york风格), 引入地址 @/components/ui
- Vercel AI SDK 和 @ai-sdk/react 库, 引入地址 @/components/ai-elements
- Zustand 5.0.8
- Radix UI组件库
- Lucide React图标库
- Recharts 2.15.4
- Framer Motion 12.23.24
- Shiki 3.14.0
- Zod 4.1.12
- React Hook Form 7.65.0

## 项目规范

### 代码风格
- 使用TypeScript进行类型安全开发
- 遵循Airbnb代码风格指南
- 组件命名使用PascalCase，文件名使用kebab-case
- 使用Tailwind CSS进行样式编写
- 代码注释遵循JSDoc规范
- 组件结构采用函数式组件和Hooks
- 遵循组件化开发原则，保持组件的可复用性

### 架构模式
- 插件基于Pixso Plugin CLI标准架构，ui 文件夹下是插件页面，与 pixso 的交互则在 main.ts 文件中实现，双方通过 postMessage 通信。
- 采用React函数式组件 + Hooks模式
- 使用Zustand进行轻量级状态管理
- 集成AI功能使用Vercel AI SDK模式，引入 @ai-sdk/react 库，使用 @/components/ai-elements 组件库
- UI组件基于Radix UI和Shadcn风格，引入 @/components/ui 组件库
- 遵循单一职责原则，模块间解耦
- 支持可扩展的插件架构

### 测试策略
- 单元测试: 使用Jest和React Testing Library
- 集成测试: 使用Playwright进行端到端测试
- UI测试: 使用Cypress进行组件测试
- 代码覆盖率: 保持在85%以上
- 自动化测试: CI/CD流程集成测试检查
- 端到端测试: 验证从设计稿到代码生成的完整流程

### Git 工作流程
- 主分支: main(用于发布版本)
- 开发分支: develop(用于日常开发)
- 功能分支: feature/<feature-name>
- 修复分支: hotfix/<issue-number>
- 提交规范:
  - feat: 新功能
  - fix: Bug修复
  - docs: 文档更新
  - style: 代码格式调整
  - refactor: 代码重构
  - test: 测试相关
  - chore: 构建过程或辅助工具的变动

## 领域上下文
本项目专注于前端代码生成领域，是针对Pixso设计工具的插件开发。
需要理解 pixso 的插件 API 设计，以及设计稿到代码的转换逻辑，包括像素级精度还原、组件映射规则、样式转化规则等。
同时也要求对AI编码能力有深入理解，能实现高质量的代码输出。

## 重要限制
- 仅支持Pixso设计文件的导入
- 代码生成基于预定义的组件库和样式规范
- 需要稳定互联网连接以使用AI功能
- 仅支持主流浏览器的插件运行环境
- 生成代码需要人工审核和微调

## 外部依赖
- Pixso Plugin API
- Vercel AI SDK
- Radix UI组件库
- Shadcn/UI组件库
- Tailwind CSS
- Lucide React图标库
- Recharts图表库
- Framer Motion动画库
- Shiki代码高亮库