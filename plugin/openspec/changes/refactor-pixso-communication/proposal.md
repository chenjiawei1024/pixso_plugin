## 为什么

当前代码实现将 Pixso 插件通信逻辑与 UI 逻辑混合在同一个文件 `ui/MainApp.tsx` 中，这违反了关注点分离原则。Pixso 插件通信应该在主线程 (`main.ts`) 中处理，而 UI 只负责展示和交互。这种架构限制了可维护性、测试能力和扩展性。

## 什么更改

- **重构文件结构**：将 Pixso 插件通信相关逻辑从 `ui/MainApp.tsx` 中分离到 `main.ts` 中
- **引入新的通信机制**：通过 `postMessage` 和 `onmessage` 实现 UI 与主线程的通信
- **创建专门的插件通信模块**：在 `/src/plugins/pixso.ts` 中创建 Pixso 插件通信工具
- **分离 UI 组件逻辑**：UI 组件只处理展示和用户交互，不再直接访问 Pixso API
- **更新主入口文件**：调整 `main.ts` 和 `ui/MainApp.tsx` 的职责分工

## 影响

- **受影响规范**：插件架构、Pixso 集成
- **受影响代码**：
  - `ui/MainApp.tsx`（需要移除 Pixso 通信逻辑）
  - `main.ts`（需要添加 Pixso 通信逻辑和接口）
  - 添加 `src/plugins/pixso.ts`（新的插件通信模块）
  - 更新 `ui/index.tsx` 中的入口逻辑