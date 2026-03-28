# OpenSpec 指令

使用 OpenSpec 进行规范驱动开发的 AI 编码助手的指令。

## TL;DR 快速检查清单

- 搜索现有工作：`openspec spec list --long`，`openspec list`（仅使用 `rg` 进行全文搜索）
- 决定范围：新增功能 vs 修改现有功能
- 选择唯一的 `change-id`：连字符格式，动词开头（`add-`，`update-`，`remove-`，`refactor-`）
- 搭建框架：`proposal.md`，`tasks.md`，`design.md`（如有需要），以及受影响的每个功能的差分规范
- 编写差分：使用 `## ADDED|MODIFIED|REMOVED|RENAMED Requirements`；每个需求至少包含一个 `#### Scenario:`
- 验证：`openspec validate [change-id] --strict` 并修复问题
- 请求批准：在提案获得批准之前不要开始实施

## 三阶段工作流程

### 第一阶段：创建更改

当你需要创建更改时，请创建提案：
- 添加功能或功能
- 进行破坏性更改（API，模式）
- 改变架构或模式
- 优化性能（变更行为）
- 更新安全模式

触发条件（示例）：
- "帮我创建一个更改提案"
- "帮我计划一个更改"
- "帮我创建一个提案"
- "我想创建一个规范提案"
- "我想创建一个规范"

宽松匹配指南：
- 包含以下任一词：`proposal`，`change`，`spec`
- 包含以下任一词：`create`，`plan`，`make`，`start`，`help`

跳过提案的情况：
- 错误修复（恢复预期行为）
- 拼写错误、格式、注释
- 依赖更新（非破坏性）
- 配置更改
- 现有行为的测试

**工作流程**
1. 查阅 `openspec/project.md`，`openspec list` 和 `openspec list --specs` 以理解当前上下文。
2. 选择唯一的动词开头 `change-id` 并搭建 `proposal.md`，`tasks.md`，可选的 `design.md`，以及在 `openspec/changes/<id>/` 下的规范差分。
3. 使用 `## ADDED|MODIFIED|REMOVED Requirements` 搭建规范差分，每个需求至少包含一个 `#### Scenario:`。
4. 运行 `openspec validate <id> --strict` 并在分享提案之前解决所有问题。

### 第二阶段：实施更改

以 TODO 形式跟踪这些步骤并逐一完成。
1. **阅读 proposal.md** - 理解要构建的内容
2. **阅读 design.md**（如果存在）- 审查技术决策
3. **阅读 tasks.md** - 获取实施清单
4. **按顺序实施任务** - 依序完成
5. **确认完成** - 在更新状态之前确保 `tasks.md` 中的每项工作都已完成
6. **更新清单** - 所有工作完成后，将所有任务设置为 `- [x]` 以反映真实情况
7. **批准关卡** - 在提案被审查和批准之前不要开始实施

### 第三阶段：归档更改

部署后，创建单独的 PR：
- 将 `changes/[name]/` → `changes/archive/YYYY-MM-DD-[name]/`
- 如果功能已更改，更新 `specs/`
- 使用 `openspec archive <change-id> --skip-specs --yes` 仅工具更改（始终明确传递更改 ID）
- 运行 `openspec validate --strict` 确认归档的更改通过检查

## 在任何任务之前

**上下文检查清单：**
- [ ] 阅读 `specs/[capability]/spec.md` 中相关的规范
- [ ] 检查 `changes/` 中的待定更改以避免冲突
- [ ] 阅读 `openspec/project.md` 了解规范
- [ ] 运行 `openspec list` 查看活跃更改
- [ ] 运行 `openspec list --specs` 查看现有功能

**创建规范之前：**
- 始终检查功能是否已存在
- 优先修改现有规范而不是创建重复项
- 使用 `openspec show [spec]` 来审阅当前状态
- 如果请求不明确，在搭建前询问 1-2 个澄清问题

### 搜索指南
- 列出规范：`openspec spec list --long`（或 `--json` 用于脚本）
- 列出更改：`openspec list`（或 `openspec change list --json` - 已弃用但可用）
- 显示详情：
  - 规范：`openspec show <spec-id> --type spec`（使用 `--json` 进行过滤）
  - 更改：`openspec show <change-id> --json --deltas-only`
- 全文搜索（使用 ripgrep）：`rg -n "Requirement:|Scenario:" openspec/specs`

## 快速入门

### CLI 命令

```bash
# 基本命令
openspec list                  # 列出活跃更改
openspec list --specs          # 列出规范
openspec show [item]           # 显示更改或规范
openspec validate [item]       # 验证更改或规范
openspec archive <change-id> [--yes|-y]   # 部署后归档（添加 --yes 以非交互方式运行）

# 项目管理
openspec init [path]           # 初始化 OpenSpec
openspec update [path]         # 更新指令文件

# 交互模式
openspec show                  # 提示选择
openspec validate              # 批量验证模式

# 调试
openspec show [change] --json --deltas-only
openspec validate [change] --strict
```

### 命令标志

- `--json` - 机器可读输出
- `--type change|spec` - 区分项目
- `--strict` - 全面验证
- `--no-interactive` - 禁用提示
- `--skip-specs` - 归档时跳过规范更新
- `--yes`/`-y` - 跳过确认提示（非交互式归档）

## 目录结构

```
openspec/
├── project.md              # 项目规范
├── specs/                  # 当前真相 - 已构建的内容
│   └── [capability]/       # 单一集中的功能
│       ├── spec.md         # 需求和场景
│       └── design.md       # 技术模式
├── changes/                # 提案 - 应该更改的内容
│   ├── [change-name]/
│   │   ├── proposal.md     # 为什么，什么，影响
│   │   ├── tasks.md        # 实施清单
│   │   ├── design.md       # 技术决策（可选；见标准）
│   │   └── specs/          # 差分更改
│   │       └── [capability]/
│   │           └── spec.md # ADDED/MODIFIED/REMOVED
│   └── archive/            # 已完成的更改
```

## 创建更改提案

### 决策树

```
新的请求？
├─ 修复恢复规范行为的错误？→ 直接修复
├─ 拼写错误/格式/注释？→ 直接修复
├─ 新功能/功能？→ 创建提案
├─ 破坏性更改？→ 创建提案
├─ 架构更改？→ 创建提案
└─ 不清楚？→ 创建提案（更安全）
```

### 提案结构

1. **创建目录：** `changes/[change-id]/`（连字符格式，动词开头，唯一）
2. **编写 proposal.md:**
```markdown
## 为什么
[1-2 句话描述问题/机会]

## 什么更改
- [更改列表]
- [用 **BREAKING** 标记破坏性更改]

## 影响
- 受影响规范：[列出功能]
- 受影响代码：[关键文件/系统]
```

3. **创建规范差分：** `specs/[capability]/spec.md`
```markdown
## ADDED Requirements
### Requirement: 新功能
系统必须提供...

#### Scenario: 成功情况
- **WHEN** 用户执行操作
- **THEN** 预期结果

## MODIFIED Requirements
### Requirement: 现有功能
[完整的修改后需求]

## REMOVED Requirements
### Requirement: 旧功能
**原因**：[为什么移除]
**迁移**：[如何处理]
```

如果影响多个功能，在 `changes/[change-id]/specs/<capability>/spec.md` 下创建多个差分文件——每个功能一个。

4. **创建 tasks.md:**
```markdown
## 1. 实施
- [ ] 1.1 创建数据库模式
- [ ] 1.2 实现 API 端点
- [ ] 1.3 添加前端组件
- [ ] 1.4 编写测试
```

5. **在需要时创建 design.md：**
如果以下任一情况适用，请创建 `design.md`；否则省略：
- 跨切面更改（多个服务/模块）或新的架构模式
- 新的外部依赖或显著的数据模型更改
- 安全性、性能或迁移复杂性
- 在编码前需要技术决策来解决模糊性

最小的 `design.md` 框架：
```markdown
## 背景
[背景，约束，干系人]

## 目标 / 非目标
- 目标: [...]
- 非目标: [...]

## 决策
- 决策: [什么和为什么]
- 考虑的替代方案: [选项 + 理由]

## 风险 / 权衡
- [风险] → 缓解措施

## 迁移计划
[步骤，回滚]

## 开放问题
- [...]
```

## 规范文件格式

### 关键：场景格式化

**正确**（使用 #### 标题）：
```markdown
#### Scenario: 用户登录成功
- **WHEN** 提供有效的凭证
- **THEN** 返回 JWT 令牌
```

**错误**（不要使用项目符号或粗体）：
```markdown
- **Scenario: 用户登录**  ❌
**Scenario**: 用户登录     ❌
### Scenario: 用户登录      ❌
```

每个需求必须至少有一个场景。

### 需求措辞
- 对规范需求使用 SHALL/MUST（避免 should/may，除非有意非规范性）

### 差分操作

- `## ADDED Requirements` - 新功能
- `## MODIFIED Requirements` - 行为变更
- `## REMOVED Requirements` - 已弃用功能
- `## RENAMED Requirements` - 名称变更

标题使用 `trim(header)` - 忽略空白字符。

#### 何时使用 ADDED 与 MODIFIED
- ADDED：介绍了一个可以独立作为需求的新功能或子功能。当更改是正交的（例如，添加"斜杠命令配置"）而不是改变现有需求的语义时，优先使用 ADDED。
- MODIFIED：更改现有需求的行为、范围或验收标准。始终粘贴完整的、更新后的需求内容（标题+所有场景）。归档程序将用你提供的内容替换整个需求；部分差分将丢失之前细节。
- RENAMED：仅名称发生变化时使用。如果同时更改行为，使用 RENAMED（名称）加 MODIFIED（内容），并引用新名称。

常见陷阱：使用 MODIFIED 添加新内容而不包括之前文本。这会在归档时导致细节丢失。如果没有明确更改现有需求，请在 ADDED 下添加新需求。

正确编写 MODIFIED 需求：
1) 在 `openspec/specs/<capability>/spec.md` 中定位现有的需求。
2) 复制整个需求块（从 `### Requirement: ...` 到场景）。
3) 将其粘贴到 `## MODIFIED Requirements` 下并编辑以反映新行为。
4) 确保标题文本完全匹配（忽略空白）并保留至少一个 `#### Scenario:`。

示例 RENAMED：
```markdown
## RENAMED Requirements
- FROM: `### Requirement: 登录`
- TO: `### Requirement: 用户认证`
```

## 排错

### 常见错误

**"更改必须至少有一个差分"**
- 检查 `changes/[name]/specs/` 是否存在带有 .md 文件的目录
- 验证文件是否有操作前缀（## ADDED Requirements）

**"需求必须至少有一个场景"**
- 检查场景是否使用 `#### Scenario:` 格式（4个哈希）
- 不要对场景标题使用项目符号或粗体

**静默场景解析失败**
- 严格格式：`#### Scenario: Name`
- 调试：`openspec show [change] --json --deltas-only`

### 验证技巧

```bash
# 总是使用严格模式进行全面检查
openspec validate [change] --strict

# 调试差分解析
openspec show [change] --json | jq '.deltas'

# 检查特定需求
openspec show [spec] --json -r 1
```

## 快速路径脚本

```bash
# 1) 探索当前状态
openspec spec list --long
openspec list
# 可选全文搜索:
# rg -n "Requirement:|Scenario:" openspec/specs
# rg -n "^#|Requirement:" openspec/changes

# 2) 选择更改 ID 并搭建框架
CHANGE=add-two-factor-auth
mkdir -p openspec/changes/$CHANGE/{specs/auth}
printf "## Why\n...\n\n## What Changes\n- ...\n\n## Impact\n- ...\n" > openspec/changes/$CHANGE/proposal.md
printf "## 1. Implementation\n- [ ] 1.1 ...\n" > openspec/changes/$CHANGE/tasks.md

# 3) 添加差分（示例）
cat > openspec/changes/$CHANGE/specs/auth/spec.md << 'EOF'
## ADDED Requirements
### Requirement: 两步验证
用户在登录期间必须提供第二个因子。
#### Scenario: OTP 要求
- **WHEN** 提供有效凭证
- **THEN** 要求 OTP 挑战
EOF

# 4) 验证
openspec validate $CHANGE --strict
```

## 多功能示例

```
openspec/changes/add-2fa-notify/
├── proposal.md
├── tasks.md
└── specs/
    ├── auth/
    │   └── spec.md   # ADDED: 两步验证
    └── notifications/
        └── spec.md   # ADDED: OTP 邮件通知
```

auth/spec.md
```markdown
## ADDED Requirements
### Requirement: 两步验证
...
```

notifications/spec.md
```markdown
## ADDED Requirements
### Requirement: OTP 邮件通知
...
```

## 最佳实践

### 简单优先
- 默认 <100 行新代码
- 单文件实现直到证明不足
- 避免框架没有明确理由
- 选择简单、证明过的模式

### 复杂性触发器
仅在以下情况下添加复杂性：
- 性能数据表明当前解决方案太慢
- 具体规模要求（>1000 用户， >100MB 数据）
- 多个已证明的用例需要抽象

### 清晰引用
- 使用 `file.ts:42` 格式引用代码位置
- 引用规范为 `specs/auth/spec.md`
- 链接相关更改和 PR

### 功能命名
- 使用动词-名词：`user-auth`，`payment-capture`
- 每个功能单一目的
- 10 分钟可理解规则
- 如果描述需要 "AND" 则拆分

### 更改 ID 命名
- 使用连字符格式，短而描述性：`add-two-factor-auth`
- 优先动词开头前缀：`add-`，`update-`，`remove-`，`refactor-`
- 确保唯一性；如果已被占用，添加 `-2`，`-3` 等

## 工具选择指南

| 任务 | 工具 | 为什么 |
|------|------|-----|
| 根据模式查找文件 | Glob | 快速模式匹配 |
| 搜索代码内容 | Grep | 优化的正则搜索 |
| 读取特定文件 | Read | 直接文件访问 |
| 探索未知范围 | Task | 多步骤调查 |

## 错误恢复

### 更改冲突
1. 运行 `openspec list` 查看活跃更改
2. 检查重叠的规范
3. 与更改所有者协调
4. 考虑合并提案

### 验证失败
1. 使用 `--strict` 标志运行
2. 检查 JSON 输出了解详情
3. 验证规范文件格式
4. 确保场景格式正确

### 缺少上下文
1. 首先阅读 project.md
2. 检查相关规范
3. 查阅最近的归档
4. 要求澄清

## 快速参考

### 阶段标识
- `changes/` - 已提议，尚未构建
- `specs/` - 已构建并部署
- `archive/` - 已完成的更改

### 文件目的
- `proposal.md` - 为什么和什么
- `tasks.md` - 实施步骤
- `design.md` - 技术决策
- `spec.md` - 需求和行为

### CLI 必备
```bash
openspec list              # 在进行什么？
openspec show [item]       # 查看详情
openspec validate --strict # 正确吗？
openspec archive <change-id> [--yes|-y]  # 标记完成（添加 --yes 以自动化）
```

记住：规范是真理。更改是提案。保持它们同步。