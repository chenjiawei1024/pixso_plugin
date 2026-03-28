## ADDED Requirements

### Requirement: Pixso 插件通信架构
系统必须将 Pixso 插件通信逻辑从 UI 逻辑中分离，以满足关注点分离的设计原则。

#### Scenario: UI 与主线程通信
- **WHEN** 如何在 UI 和主线程之间传递数据
- **THEN** 系统使用 postMessage 和 message 事件进行通信

### Requirement: 插件通信工具模块
系统必须提供一个通用的 Pixso 插件通信工具模块，简化插件交互。

#### Scenario: 使用 Pixso 通信工具
- **WHEN** UI 组件需要访问 Pixso 数据
- **THEN** UI 组件调用 PixsoPlugin 工具类的方法

## MODIFIED Requirements

### Requirement: Pixso 插件功能实现
系统的 Pixso 插件功能必须通过重构获得更好的可维护性和可扩展性。

#### Scenario: 获取节点数据
- **WHEN** 用户请求获取选中节点的数据
- **THEN** UI 发送消息到主线程，主线程通过 Pixso API 获取数据并返回

#### Scenario: 生成代码
- **WHEN** 用户请求生成代码
- **THEN** UI 发送生成代码请求到主线程，主线程返回生成的代码

## ADDED Specifications

### Specification: PixsoPlugin 工具类
PixsoPlugin 工具类应当提供编解码器，以支持请求和响应的序列化和反序列化。

#### Scenario: 调用成功响应
- **WHEN** 不同组件调用系列化工具
- **THEN** 返回对应的请求及相应的响应数据结构

### Specification: 消息协议
系统应当定义标准的消息协议来在 UI 和主线程之间通信。

#### Scenario: 消息类型定义
- **WHEN** 消息协议定义
- **THEN** 包含 fetch-node-data、generate-code、response、error 等类型

## MODIFIED Specifications

### Specification: Pixso 插件数据获取流程
该流程必须从直接调用 pixso API 改为通过 postMessage 调用主线程处理。

#### Scenario: 数据获取重构前
- **WHEN** 直接在 UI 中调用 pixso API
- **THEN** 根据当前选择的元素获取结构化数据

#### Scenario: 数据获取重构后
- **WHEN** UI 发送 fetch-node-data 消息
- **THEN** 主线程处理 pixso API 调用并返回结构化数据