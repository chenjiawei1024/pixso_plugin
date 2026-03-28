# Swift Code Admin UI - Claude 项目指南

本文档为 AI 助手（如 Claude）提供项目上下文和开发指南，帮助快速理解项目结构和开发规范。

## 项目概述

Swift Code Admin UI 是一个基于 React + Vite 的现代化管理后台前端项目，采用 TypeScript 开发，集成了当前主流的前端技术栈。

## 技术栈

### 核心框架

- **React 19** - UI 框架，使用最新的 React 特性
- **Vite** - 构建工具，使用 `rolldown-vite@7.2.5` 版本
- **TypeScript** - 类型支持，版本 `~5.9.3`

### 路由管理

- **TanStack Router** - 文件系统路由，支持自动代码分割
  - 路由文件位于 `src/routes/` 目录
  - 使用 `createFileRoute` 创建路由
  - 自动生成 `routeTree.gen.ts` 文件

### 数据获取

- **TanStack Query (React Query)** - 数据获取和缓存
  - 配置文件：`src/lib/query-client.ts`
  - 默认配置：5分钟 staleTime，关闭窗口聚焦时重新获取，重试1次

### 状态管理

- **Zustand** - 轻量级状态管理
  - Store 文件位于 `src/stores/` 目录
  - 示例：`useDemoStore.ts`

### 样式方案

- **Tailwind CSS 4** - 原子化 CSS 框架
  - 使用 `@tailwindcss/vite` 插件
  - 配置文件：`src/index.css`

### UI 组件库

- **Shadcn UI** - 基于 Radix UI 的组件库
  - 组件位于 `src/components/ui/` 目录
  - 使用 `cn()` 工具函数合并类名（`src/lib/utils.ts`）

### 表单处理

- **React Hook Form** - 表单状态管理
- **Zod** - 表单验证
- **@hookform/resolvers** - 集成 Zod 验证器

### 其他工具

- **dayjs** - 日期处理
- **lucide-react** - 图标库

## 项目结构

```text
src/
├── components/        # UI 组件
│   └── ui/          # Shadcn UI 组件（按钮、表单、卡片等）
├── routes/          # 路由页面（TanStack Router 文件系统路由）
│   ├── __root.tsx   # 根路由布局
│   ├── index.tsx    # 首页路由
│   ├── demo.tsx     # Demo 页面
│   └── about.tsx    # 关于页面
├── lib/             # 工具函数和配置
│   ├── api.ts       # API 请求函数（目前注释，待后端接入）
│   ├── query-client.ts  # TanStack Query 配置
│   └── utils.ts     # 通用工具函数（cn 函数等）
├── hooks/           # 自定义 React Hooks
│   └── use-mobile.ts  # 移动端检测 Hook
├── stores/          # Zustand 状态管理
│   └── useDemoStore.ts  # 示例 Store
├── router.tsx       # 路由配置入口
├── main.tsx         # 应用入口文件
├── index.css        # 全局样式
└── routeTree.gen.ts # 自动生成的路由树（不要手动编辑）
```

## 代码规范

### 文件路径别名

- `@/` 指向 `src/` 目录
- 示例：`import { Button } from '@/components/ui/button'`

### 组件命名

- 组件文件使用 kebab-case：`button.tsx`, `user-card.tsx`
- 组件导出使用 PascalCase：`export function Button() {}`

### 路由创建

使用 TanStack Router 的文件系统路由：

```typescript
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/path')({
  component: ComponentName,
})
```

### 创建 Store

使用 Zustand 创建 Store：

```typescript
import { create } from 'zustand'

interface StoreState {
  count: number
  increment: () => void
}

export const useStore = create<StoreState>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}))
```

### 样式类名合并

使用 `cn()` 函数合并 Tailwind 类名：

```typescript
import { cn } from '@/lib/utils'

<div className={cn('base-class', condition && 'conditional-class')} />
```

### API 调用模式

使用 TanStack Query 进行数据获取：

```typescript
import { useQuery } from '@tanstack/react-query'
import { queryClient } from '@/lib/query-client'

// 在组件中使用
const { data, isLoading, error } = useQuery({
  queryKey: ['users'],
  queryFn: fetchUsers,
})
```

## 开发指南

### 添加新路由

1. 在 `src/routes/` 目录下创建新文件，例如 `users.tsx`
2. 使用 `createFileRoute('/users')` 创建路由
3. 运行 `pnpm dev`，路由会自动注册

### 添加新组件

1. 在 `src/components/` 目录下创建组件文件
2. 如果是 UI 基础组件，放在 `src/components/ui/` 目录
3. 使用 TypeScript 和函数式组件

### 添加新 Store

1. 在 `src/stores/` 目录下创建 Store 文件
2. 使用 Zustand 的 `create` 函数
3. 导出 Hook，命名格式：`useXxxStore`

### 添加 API 调用

1. 在 `src/lib/api.ts` 中定义 API 函数
2. 使用 TypeScript 接口定义请求和响应类型
3. 在组件中使用 `useQuery` 或 `useMutation` 调用

### 使用 UI 组件

从 `@/components/ui/` 导入 Shadcn UI 组件：

```typescript
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
```

## 常见任务

### 创建表格页面

1. 使用 `Table` 组件（`@/components/ui/table`）
2. 使用 `useQuery` 获取数据
3. 添加分页、搜索、筛选功能

### 创建表单页面

1. 使用 `Form` 组件（`@/components/ui/form`）
2. 使用 React Hook Form + Zod 验证
3. 使用 `useMutation` 提交数据

### 创建详情页面

1. 使用路由参数获取 ID：`Route.useParams()`
2. 使用 `useQuery` 获取详情数据
3. 使用 `Card` 组件展示信息

### 添加导航链接

使用 TanStack Router 的 `Link` 组件：

```typescript
import { Link } from '@tanstack/react-router'

<Link to="/users">用户列表</Link>
```

## 构建和运行

### 开发环境

```bash
pnpm dev
```

### 构建生产版本

```bash
pnpm build
```

### 预览构建结果

```bash
pnpm preview
```

### 类型检查

```bash
pnpm build  # 包含 TypeScript 类型检查
```

### 代码检查

```bash
pnpm lint
```

## 注意事项

1. **路由文件**：`routeTree.gen.ts` 是自动生成的，不要手动编辑
2. **API 文件**：`src/lib/api.ts` 目前被注释，等待后端接口接入
3. **React Compiler**：项目启用了 React Compiler（babel-plugin-react-compiler）
4. **Vite 版本**：使用自定义的 `rolldown-vite` 版本，不要随意升级
5. **路径别名**：始终使用 `@/` 别名而不是相对路径

## 开发建议

1. **组件复用**：优先使用 `src/components/ui/` 中的基础组件
2. **类型安全**：充分利用 TypeScript 类型系统，为所有数据定义接口
3. **错误处理**：在 API 调用中添加适当的错误处理
4. **性能优化**：使用 React Query 的缓存机制，避免不必要的请求
5. **代码组织**：保持文件结构清晰，相关功能放在同一目录

## 相关文件

- `README.md` - 项目基本说明
- `package.json` - 依赖和脚本配置
- `vite.config.ts` - Vite 构建配置
- `tsconfig.json` - TypeScript 配置
- `components.json` - Shadcn UI 配置
