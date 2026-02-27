# 栖心 (The Inner Anchor)

一款针对现代人精神内耗的身心灵（MBS）Web 应用。以"科学为骨，传统为皮"，融合禅宗意境与现代心理学认知疗法。

## 架构

**Next.js 全栈 + Vercel Serverless 架构**

- 前端：Next.js 15 (App Router) + React 18 + TypeScript
- 样式：Tailwind CSS (新中式极简美学)
- 后端：Next.js Serverless API Routes
- LLM：OpenAI / Codex 兼容 API
- 部署：Vercel

## 项目结构

```
feel_your_feeling/
├── project_context.md    # 项目全局架构与开发规范
├── .env.example          # 环境变量模板
└── frontend/             # Next.js 全栈应用
    ├── src/
    │   ├── app/          # App Router + API Routes
    │   ├── components/   # React 组件
    │   └── lib/          # 工具函数与类型
    ├── public/           # 静态资源
    └── README.md         # 前端详细文档
```

## 快速开始

```bash
cd frontend
npm install
cp .env.local.example .env.local
# 编辑 .env.local 填入 OPENAI_API_KEY
# 如使用中转站，再填 OPENAI_BASE_URL
npm run dev
```

访问 http://localhost:3000

## 核心功能模块

### 1. 初心·空镜 (The Void of Shoshin)
无痕的 AI 禅意对话空间，配合 WebGL 水墨流体背景

### 2. 动态自适应声景 (Adaptive Soundscape)
基于 Howler.js 的全局音频系统，根据用户输入动态混音

### 3. 无门关 (The Gateless Gate)
禅宗 CBT 认知疗法，三境界状态机可视化

## 色彩规范

- **糙米白** `#F2EAD3` - 背景主色调
- **烟墨黑** `#2B2B2B` - 文字与核心视觉
- **沉香金** `#A89B82` - 交互反馈
- **远山灰** `#D4CFC5` - 辅助色

## 开发规范

详见 `project_context.md`：
- 生命周期管理（防内存泄漏）
- 样式隔离与克制
- Serverless 优先原则
- 渐进式实现策略

## 部署

推送到 GitHub 后，在 Vercel 导入仓库即可自动部署。

记得在 Vercel 项目设置中配置环境变量 `OPENAI_API_KEY`（如使用中转站，再配置 `OPENAI_BASE_URL`）。
