# EduPlay-AI

EduPlay AI 是一个面向低年级学习场景的游戏化教学项目，包含前端原型、教师/学生/家长/管理端页面、后端动作存储接口，以及教材处理与内容生成脚本。

## Project Structure

- `frontend/`：Vite + React 前端工程
- `backend/`：Dashboard API 与本地存储 Provider
- `prototype/`：游戏化学习原型页面
- `scripts/`：教材处理、内容生成与交付验证脚本
- `docs/`：项目记忆与设计文档
- `data/`：结构化教学资料数据

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

启动后端：

```bash
node backend/server.js
```

也可以使用：

```bash
scripts/run_dev_stack.sh
```
