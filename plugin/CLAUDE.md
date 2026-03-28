<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:

- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:

- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->

# 开发核心规范

## 技术栈

- TypeScript 5.5
- React 19.2.0
- Tailwind CSS 4.1.16
- Shadcn/UI 4.0.0 (new-york风格), 引入地址 @/components/ui
- Vercel AI SDK 和 @ai-sdk/react 库, 引入地址 @/components/ai-elements
- Zustand 5.0.8
- Radix UI组件库
- Lucide React 图标库
- Recharts 2.15.4
- Framer Motion 12.23.24
- Shiki 3.14.0
- Zod 4.1.12
- React Hook Form 7.65.0

## 代码规范

- 使用TypeScript进行类型安全开发
- 遵循Airbnb代码风格指南
- 组件命名使用PascalCase，文件名使用kebab-case
- 使用Tailwind CSS进行样式编写
- 代码注释遵循JSDoc规范
- 组件结构采用函数式组件和Hooks
- 遵循组件化开发原则，保持组件的可复用性

## 架构模式

- 插件基于Pixso Plugin CLI标准架构，ui 文件夹下是插件页面，与 pixso 的交互则在 main.ts 文件中实现，双方通过自定义的 channel 通信。
- 采用React函数式组件 + Hooks模式
- 使用Zustand进行轻量级状态管理
- 集成AI功能使用Vercel AI SDK模式，引入 @ai-sdk/react 库，使用 @/components/ai-elements 组件库
- UI组件基于Radix UI和Shadcn风格，引入 @/components/ui 组件库
- 遵循单一职责原则，模块间解耦
- 支持可扩展的插件架构

## Git工作流程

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

# 回复语言

- 回复语言请用中文。
