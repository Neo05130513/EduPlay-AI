# 多 Sub-Agent 协作与任务派发方案（第一版）

更新时间：2026-04-09
适用场景：1 周 24 小时冲刺 / 多 Agent 并行开发 / 直接产出可交付成品

## 1. 文档目的
本文件用于统一 EduPlay AI 在“一周冲刺直接出成品”目标下的 Sub-Agent 设计方法、协作规则、任务边界与派发模板。

本文件解决 4 个问题：
1. 子 Agent 应该如何拆
2. 每个子 Agent 负责什么
3. 如何避免重复开发和互相覆盖
4. 你应该怎样给不同 Agent 下达任务

本文件默认与以下文档配套使用：
1. `docs/project_memory/01_项目总状态.md`
2. `docs/project_memory/03_当前处理进度.md`
3. `docs/project_memory/13_一周24小时冲刺交付方案_第一版.md`

---

## 2. 本周 Sub-Agent 设计原则

## 2.1 原则一：按“交付闭环”拆，不按“技术兴趣”拆
不要按“谁喜欢前端谁去做前端”这种方式拆。

应该按本周成品交付必须成立的闭环来拆：
- 学生端闭环
- 玩法承接闭环
- 内容数据闭环
- 教师端布置闭环
- 管理端解释闭环
- 最终验收闭环

这样拆的好处是：
- 每个 Agent 都在支撑最终交付
- 不容易出现大家都在做局部优化、但没人封版

## 2.2 原则二：按文件边界拆，减少冲突
优先让每个 Agent 修改不同目录或不同文件群。

例如：
- 一个 Agent 主要改 `frontend/src/pages/student/` 与 `frontend/src/components/student/`
- 一个 Agent 主要改 `frontend/src/data/`
- 一个 Agent 主要改 `frontend/src/pages/teacher/`
- 一个 Agent 主要改 `frontend/src/pages/admin/`
- 一个 Agent 主要做验收文档与统一收口

## 2.3 原则三：本周不允许自由扩展任务
所有子 Agent 都必须遵守：
- 不增加长期平台化需求
- 不扩写新系统
- 不做与本周成品无关的抽象优化
- 不重构与交付无关的代码
- 不自发新增大范围功能

## 2.4 原则四：先认领，再开工
所有 Agent 必须先声明：
1. 自己负责哪一个任务包
2. 将改动哪些文件
3. 本轮完成标准是什么

未经认领，不允许直接大范围修改。

---

## 3. 推荐的 Sub-Agent 结构
本周建议固定为 6 个子 Agent 角色。

## Agent A：学生端成品化 Agent
### 目标
把学生端从“可跑骨架”推进到“正式成品入口”。

### 核心职责
- 收口学生端主链路
- 优化选课、路径选择、三段式任务流、玩法回流、课程结算
- 清除学生端页面中的明显 demo / skeleton 表述
- 保证现场演示体验完整顺滑

### 主要文件范围
- `frontend/src/pages/student/StudentTodayTasksPage.tsx`
- `frontend/src/pages/student/PrototypeGamePage.tsx`
- `frontend/src/components/student/`
- `frontend/src/state/`
- `frontend/src/types/student.ts`

### 不能越界
- 不负责大规模任务映射重建
- 不负责教师端和管理端主功能开发
- 不新增长期后台逻辑

### 完成标准
- 学生端主链路完整可走通
- 任一已接课次能从选课走到结算
- 玩法进入与回流稳定
- 页面文案不再显得像半成品

---

## Agent B：玩法迁移与模板复用 Agent
### 目标
把已有 prototype 玩法能力稳定迁移到正式前端，并扩大模板玩法承接能力。

### 核心职责
- 维护核心玩法注册表
- 确保 4 个代表玩法稳定可演示
- 优先迁移已有 `prototype/games/` 能力，而不是重写
- 优化模板玩法在更多课次上的复用承接

### 主要文件范围
- `frontend/src/components/student/*Game.tsx`
- `frontend/src/data/prototypeGameRegistry.ts`
- 必要时参考 `prototype/games/*.html`

### 不能越界
- 不负责教师端业务设计
- 不负责管理端看板
- 不负责大批量课次映射策略制定

### 完成标准
- 4 个专属玩法在正式工程中稳定运行
- 模板玩法不出现明显断链或占位空壳感
- 玩法完成后的回流动作统一

---

## Agent C：内容绑定与任务映射 Agent
### 目标
确保本周交付范围内的课次，都能被正式前端正确消费。

### 核心职责
- 冻结本周成品课次清单
- 完善任务映射到前端的数据接入
- 补齐课次的 `learningGoals`、`stageGoals`、`reviewHint`、`playTemplate`
- 优先压缩高频课次中的占位比例

### 主要文件范围
- `frontend/src/data/`
- `data/task_mapping/`
- `scripts/build_task_mapping_layer.py`
- 必要时涉及 `data/structured_textbooks/`

### 不能越界
- 不负责学生端 UI 收口
- 不负责教师端交互设计
- 不负责大规模教材精修重构，除非是本周交付阻塞

### 完成标准
- 本周选定课次均可进入正式前端
- 大部分课次可进入模板或专属玩法闭环
- 数据字段完整，不出现大面积空态

---

## Agent D：教师端最小可用 Agent
### 目标
让老师可以完成“看课、筛课、选课、模拟布置、查看样本完成态”的最小闭环。

### 核心职责
- 升级教师端页面
- 让教师端不再只是展示样卡，而具备最小操作感
- 强化课次筛选、布置入口、完成态查看
- 保证老师能在演示中理解产品价值

### 主要文件范围
- `frontend/src/pages/teacher/TeacherDashboardPage.tsx`
- 教师端相关类型、样本数据文件
- 必要时补少量通用组件

### 不能越界
- 不负责玩法实现
- 不负责管理端主链路
- 不自行扩成完整教务系统

### 完成标准
- 教师端能完成一次模拟布置动作
- 老师能看懂哪些课次已接玩法
- 老师能看懂班级完成情况与待跟进学生

---

## Agent E：管理端与内容运营 Agent
### 目标
让管理端成为“本周交付解释面板”，能清晰说明已经做到了哪里、还缺什么。

### 核心职责
- 升级管理端覆盖面板
- 展示真实玩法 / 模板玩法 / 占位玩法比例
- 展示待迁移课次与优先级
- 展示绑定样本与内容运营视角

### 主要文件范围
- `frontend/src/pages/admin/AdminDashboardPage.tsx`
- `frontend/src/types/app.ts`
- `frontend/src/data/demoLessons.ts`
- 管理端相关数据组织逻辑

### 不能越界
- 不负责学生端主流程
- 不负责玩法组件实现
- 不扩成完整 CMS

### 完成标准
- 管理端可以一眼说明当前覆盖范围
- 管理端可以说明下一步优先迁移什么
- 页面不再只是“后续再接”的纯骨架感

---

## Agent F：总验收 / 视觉文案 / 封版 Agent
### 目标
做最后一道封版收口，负责统一体验和交付质量。

### 核心职责
- 统一全站文案口径
- 去除明显 skeleton / demo / placeholder 语气
- 验收学生端、教师端、管理端主路径
- 记录 P0 / P1 问题并推动修复
- 输出封版说明与演示顺序

### 主要文件范围
- `frontend/src/styles/global.css`
- 各页面文案
- `docs/project_memory/`
- 必要时改少量页面展示文案

### 不能越界
- 不大改核心架构
- 不另起新页面体系
- 不自发拓展新功能范围

### 完成标准
- 交付版本语言统一
- 演示路径清晰
- 已知问题有清单
- 版本可封版

---

## 4. 最佳协作顺序
推荐协作关系如下：

1. Agent C 先冻结内容范围和课次清单
2. Agent B 根据已冻结课次确认玩法承接策略
3. Agent A 并行收口学生端主链路
4. Agent D 并行做教师端最小可用闭环
5. Agent E 并行做管理端解释闭环
6. Agent F 最后做统一验收、文案收口和封版

### 依赖关系说明
- Agent A 依赖 Agent B / C 提供稳定的课次与玩法接入
- Agent D / E 依赖 Agent C 提供可靠样本数据
- Agent F 依赖 A / B / C / D / E 的结果进行收尾

---

## 5. 如何避免多个 Agent 互相打架

## 5.1 文件锁原则
每个任务派发时，都要写清楚“主文件范围”。

规则：
- 主文件范围内，该 Agent 拥有优先修改权
- 其他 Agent 如确需改动，必须先说明原因
- 尽量避免两个 Agent 同时大改同一文件

## 5.2 共享文件规则
以下文件很容易成为共享冲突点：
- `frontend/src/data/demoLessons.ts`
- `frontend/src/data/prototypeGameRegistry.ts`
- `frontend/src/pages/student/StudentTodayTasksPage.tsx`
- `frontend/src/styles/global.css`

处理原则：
- 只指定一个主负责人
- 其他 Agent 尽量提交建议，而不是同时修改

## 5.3 优先级原则
一旦时间不够，优先级固定为：
1. 学生端主链路
2. 核心玩法稳定
3. 内容绑定稳定
4. 教师端最小可用
5. 管理端解释闭环
6. 文案与视觉收口
7. 家长端或其他扩展

---

## 6. 任务派发模板
你给任何一个子 Agent 下任务时，建议直接用这个模板。

## 通用派发模板
```text
你现在负责 EduPlay AI 一周冲刺中的【任务包名称】。

先阅读以下文件：
1. docs/project_memory/01_项目总状态.md
2. docs/project_memory/03_当前处理进度.md
3. docs/project_memory/13_一周24小时冲刺交付方案_第一版.md
4. docs/project_memory/14_多Sub-Agent协作与任务派发方案_第一版.md

你的任务目标：
- （写清楚本轮目标）

你的主要文件范围：
- （写文件路径）

本轮必须完成：
1. ...
2. ...
3. ...

本轮不要做：
1. ...
2. ...
3. ...

开始前请先回复：
1. 你将修改哪些文件
2. 你本轮完成标准是什么
3. 你是否发现与其他 Agent 的冲突点

完成后请输出：
1. 已完成内容
2. 修改文件列表
3. 未完成项
4. 下一个 Agent 可以接什么
```

---

## 7. 可直接复制发送的 6 份任务派发内容

## 7.1 发给 Agent A：学生端成品化
```text
你现在负责 EduPlay AI 一周冲刺中的【学生端成品化任务包】。

先阅读以下文件：
1. docs/project_memory/01_项目总状态.md
2. docs/project_memory/03_当前处理进度.md
3. docs/project_memory/13_一周24小时冲刺交付方案_第一版.md
4. docs/project_memory/14_多Sub-Agent协作与任务派发方案_第一版.md

你的任务目标：
- 把学生端从当前骨架态/原型迁移态推进到正式成品态
- 保证学生端能完成“选课 -> 学习路径 -> 三段式任务流 -> 核心玩法 -> 回流复盘 -> 课程结算”的完整闭环
- 清理明显 demo / skeleton 表述

你的主要文件范围：
- frontend/src/pages/student/StudentTodayTasksPage.tsx
- frontend/src/pages/student/PrototypeGamePage.tsx
- frontend/src/components/student/
- frontend/src/state/
- frontend/src/types/student.ts

本轮必须完成：
1. 收口学生端主链路
2. 提升学生端页面的成品感
3. 确保已接课次能稳定进入与返回玩法页
4. 统一任务流和结算页文案

本轮不要做：
1. 不要改教师端和管理端主功能
2. 不要重写内容映射逻辑
3. 不要新增长期后台能力

开始前请先回复：
1. 你将修改哪些文件
2. 你本轮完成标准是什么
3. 你是否发现与其他 Agent 的冲突点
```

## 7.2 发给 Agent B：玩法迁移与模板复用
```text
你现在负责 EduPlay AI 一周冲刺中的【玩法迁移与模板复用任务包】。

先阅读以下文件：
1. docs/project_memory/01_项目总状态.md
2. docs/project_memory/03_当前处理进度.md
3. docs/project_memory/13_一周24小时冲刺交付方案_第一版.md
4. docs/project_memory/14_多Sub-Agent协作与任务派发方案_第一版.md

你的任务目标：
- 稳定 4 个核心样板玩法在正式前端中的运行
- 优先复用 prototype/games 中已有成果，不重复重写
- 提高模板玩法对更多课次的承接能力

你的主要文件范围：
- frontend/src/components/student/*Game.tsx
- frontend/src/data/prototypeGameRegistry.ts
- prototype/games/*.html（只读参考，必要时迁移思路）

本轮必须完成：
1. 保证 4 个专属玩法可稳定进入与完成
2. 统一玩法完成后的回流动作
3. 优化模板玩法的承接体验，减少空壳感

本轮不要做：
1. 不要大改学生端主页面结构
2. 不要开发教师端和管理端
3. 不要重建整套玩法体系

开始前请先回复：
1. 你将修改哪些文件
2. 你本轮完成标准是什么
3. 你是否发现与其他 Agent 的冲突点
```

## 7.3 发给 Agent C：内容绑定与任务映射
```text
你现在负责 EduPlay AI 一周冲刺中的【内容绑定与任务映射任务包】。

先阅读以下文件：
1. docs/project_memory/01_项目总状态.md
2. docs/project_memory/03_当前处理进度.md
3. docs/project_memory/13_一周24小时冲刺交付方案_第一版.md
4. docs/project_memory/14_多Sub-Agent协作与任务派发方案_第一版.md

你的任务目标：
- 冻结本周成品覆盖课次范围
- 让正式前端能稳定消费本周需要的课次数据
- 补齐课次的学习目标、阶段目标、复盘提示和模板绑定

你的主要文件范围：
- frontend/src/data/
- data/task_mapping/
- scripts/build_task_mapping_layer.py
- 必要时 data/structured_textbooks/

本轮必须完成：
1. 给出本周成品课次清单
2. 补齐高优先级课次数据字段
3. 降低高频课次的占位玩法比例
4. 避免正式前端出现大量空数据或断链

本轮不要做：
1. 不要主导学生端 UI 收口
2. 不要主导教师端页面设计
3. 不要发散做长期教材精修工程

开始前请先回复：
1. 你将修改哪些文件
2. 你本轮完成标准是什么
3. 你是否发现与其他 Agent 的冲突点
```

## 7.4 发给 Agent D：教师端最小可用
```text
你现在负责 EduPlay AI 一周冲刺中的【教师端最小可用任务包】。

先阅读以下文件：
1. docs/project_memory/01_项目总状态.md
2. docs/project_memory/03_当前处理进度.md
3. docs/project_memory/13_一周24小时冲刺交付方案_第一版.md
4. docs/project_memory/14_多Sub-Agent协作与任务派发方案_第一版.md

你的任务目标：
- 把教师端从当前骨架页升级为可演示、可模拟布置的最小可用版本
- 让老师能看懂哪些课可布置、哪些已接真实玩法、哪些学生需要跟进

你的主要文件范围：
- frontend/src/pages/teacher/TeacherDashboardPage.tsx
- frontend/src/types/app.ts
- frontend/src/data/demoLessons.ts（如需补教师端样本数据）

本轮必须完成：
1. 强化筛课能力
2. 增加模拟布置感
3. 强化班级完成情况与待跟进学生展示
4. 去掉明显骨架态表述

本轮不要做：
1. 不要扩成完整教务系统
2. 不要接管学生端主流程
3. 不要开发管理端功能

开始前请先回复：
1. 你将修改哪些文件
2. 你本轮完成标准是什么
3. 你是否发现与其他 Agent 的冲突点
```

## 7.5 发给 Agent E：管理端与内容运营
```text
你现在负责 EduPlay AI 一周冲刺中的【管理端与内容运营任务包】。

先阅读以下文件：
1. docs/project_memory/01_项目总状态.md
2. docs/project_memory/03_当前处理进度.md
3. docs/project_memory/13_一周24小时冲刺交付方案_第一版.md
4. docs/project_memory/14_多Sub-Agent协作与任务派发方案_第一版.md

你的任务目标：
- 把管理端从纯骨架页升级为本周交付解释面板
- 让内部人员能看懂当前覆盖率、绑定情况和迁移优先级

你的主要文件范围：
- frontend/src/pages/admin/AdminDashboardPage.tsx
- frontend/src/types/app.ts
- frontend/src/data/demoLessons.ts

本轮必须完成：
1. 展示真实玩法 / 模板玩法 / 占位玩法比例
2. 展示课次绑定样本
3. 展示待迁移优先级
4. 去掉明显“后续再接”的骨架语气

本轮不要做：
1. 不要扩成完整 CMS
2. 不要接管学生端或教师端主流程
3. 不要大改玩法实现

开始前请先回复：
1. 你将修改哪些文件
2. 你本轮完成标准是什么
3. 你是否发现与其他 Agent 的冲突点
```

## 7.6 发给 Agent F：总验收与封版收口
```text
你现在负责 EduPlay AI 一周冲刺中的【总验收与封版收口任务包】。

先阅读以下文件：
1. docs/project_memory/01_项目总状态.md
2. docs/project_memory/03_当前处理进度.md
3. docs/project_memory/13_一周24小时冲刺交付方案_第一版.md
4. docs/project_memory/14_多Sub-Agent协作与任务派发方案_第一版.md

你的任务目标：
- 作为最后一道收口 Agent，负责统一文案、统一体验、统一封版说明
- 验收学生端、教师端、管理端的主演示链路

你的主要文件范围：
- frontend/src/styles/global.css
- 各页面中的统一文案
- docs/project_memory/

本轮必须完成：
1. 清理 demo / skeleton / placeholder 等半成品语气
2. 输出一份明确的演示顺序与封版说明
3. 记录 P0 / P1 问题清单
4. 提升整体交付一致性

本轮不要做：
1. 不要大改核心数据逻辑
2. 不要扩展新功能范围
3. 不要单独重构页面架构

开始前请先回复：
1. 你将修改哪些文件
2. 你本轮完成标准是什么
3. 你是否发现与其他 Agent 的冲突点
```

---

## 8. 你作为总调度者的使用方法
你可以按下面顺序操作：

### 第一步：统一广播
先把下面这句话发给所有 Agent：

```text
当前项目已切换到“一周 24 小时冲刺直接出成品”模式。
请先阅读：
- docs/project_memory/01_项目总状态.md
- docs/project_memory/03_当前处理进度.md
- docs/project_memory/13_一周24小时冲刺交付方案_第一版.md
- docs/project_memory/14_多Sub-Agent协作与任务派发方案_第一版.md

你会收到各自独立任务包。未经认领确认，不要大范围修改共享文件。
```

### 第二步：分别派发
再把上面 6 份任务包分别发给对应 Agent。

### 第三步：要求回报
要求每个 Agent 开工前必须回报：
- 认领任务
- 计划改哪些文件
- 完成标准
- 是否和别人冲突

### 第四步：中途调度
若出现多个 Agent 都想改共享文件：
- 只保留一个主负责人
- 另一个 Agent 改为提建议或改周边文件

### 第五步：统一封版
最后由 Agent F 汇总：
- 已完成项
- P0 / P1 问题
- 演示路径
- 封版说明

---

## 9. 当前最推荐的实际派发方式
如果你现在就开始派，建议这样排：

- 先发 Agent C：冻结内容范围与高优先课次
- 同时发 Agent B：稳定 4 个玩法与模板承接
- 再发 Agent A：收口学生端主链路
- 并行发 Agent D：教师端最小可用
- 并行发 Agent E：管理端解释面板
- 最后发 Agent F：统一验收与封版

这是当前最稳的顺序。

---

## 10. 一句话结论
**最好的 Sub-Agent 方法，不是让大家自由发挥，而是按交付闭环拆角色、按文件边界拆责任、按封版目标拆任务。**
