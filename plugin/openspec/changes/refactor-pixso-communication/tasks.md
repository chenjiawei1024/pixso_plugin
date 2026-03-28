## 1. 实施

### 第一阶段：创建插件通信模块

- [x] 1.1 创建 `src/plugins/pixso.ts` 文件用于 Pixso 通信工具
- [x] 1.2 实现 Pixso 通信工具的接口定义

### 第二阶段：重构主程序文件

- [x] 2.1 修改 `main.ts` 文件以处理 Pixso 插件通信
- [x] 2.2 移除 `ui/MainApp.tsx` 中的 Pixso 通信逻辑
- [x] 2.3 更新 `ui/MainApp.tsx` 以通过 postMessage 与主线程通信

### 第三阶段：完善和测试

- [x] 3.1 更新 `ui/index.tsx` 入口文件
- [x] 3.2 测试 UI 与主线程的消息传递
- [x] 3.3 验证插件功能完整性