# swift-code-admin

swift-code-admin 包含了 swift-code 的 admin 端和 Pixso 插件，使用 pnpm workspace 进行包管理，采用前后端分离的架构设计。

## 项目结构

```
.
├── ui/          # 管理后台前端项目
├── plugin/      # Pixso 插件项目
├── server/      # 后端服务
└── pnpm-workspace.yaml
```

## 技术栈

- 包管理工具：pnpm
- 前端框架：React + TanStack Router + Vite
- 后端框架：Node.js + koa

## 开发环境要求

- Node.js >= 18
- pnpm >= 10

## 快速开始

1. 安装依赖

```bash
pnpm install
```

2. 配置环境变量
到 server 目录中，复制一份 .env.example 到当前位置并改名为 .env，配置相关的环境变量

3. 启动开发服务器

```bash
# 启动前端开发服务器
pnpm --filter ui dev

# 启动 Pixso 插件开发服务器
pnpm --filter plugin dev

# 启动后端开发服务器
pnpm --filter server dev
```

## 构建

```bash
# 构建前端项目
pnpm --filter ui build

# 构建 Pixso 插件
pnpm --filter plugin build
```

## 项目说明

- `ui/`: 前端项目目录，包含 Vue 组件、页面和资源文件
- `server/`: 后端服务目录，提供 API 接口和数据处理逻辑
- `plugin/`: Pixso 插件目录，包含 Pixso 插件的代码和资源文件

## 贡献指南

1. Fork 本仓库
2. 创建您的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交您的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启一个 Pull Request
