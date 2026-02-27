# 栖心 (The Inner Anchor) - Frontend

Next.js 全栈应用 + Vercel Serverless 部署

## 技术栈

- **框架**: Next.js 15 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS (新中式极简美学)
- **状态管理**: Zustand
- **音频**: Howler.js
- **LLM**: OpenAI / Codex 兼容 API
- **部署**: Vercel

## 色彩规范

- **糙米白** `#F2EAD3` - 背景主色调
- **烟墨黑** `#2B2B2B` - 文字与核心视觉
- **沉香金** `#A89B82` - 交互反馈
- **远山灰** `#D4CFC5` - 辅助色

## 本地开发

1. **安装依赖**
```bash
npm install
```

2. **配置环境变量**
```bash
cp .env.local.example .env.local
# 编辑 .env.local 填入 OPENAI_API_KEY
# 如使用中转站，再填 OPENAI_BASE_URL
```

3. **启动开发服务器**
```bash
npm run dev
```

访问 http://localhost:3000

## API 路由

### 健康检查
```
GET /api/health
```

### 公案 Mock API（第三阶段）
```
POST /api/koan
Content-Type: application/json

{
  "userInput": "我很焦虑"
}
```

响应：
```json
{
  "koanKey": "wind_banner",
  "timestamp": 1234567890
}
```

**特性：**
- Mock 模拟延迟 1 秒
- 根据输入长度返回 5 个固定公案之一
- 暂未接入真实 LLM

### 禅师对话（完整版 - 待启用）
```
POST /api/dialogue
Content-Type: application/json

{
  "userInput": "我最近很焦虑",
  "sessionId": "optional-uuid"
}
```

响应：
```json
{
  "zenReply": "观此烦恼,如观水中月。何处是根?",
  "sessionId": "uuid",
  "timestamp": 1234567890
}
```

## 项目结构

```
src/
├── app/
│   ├── api/              # Serverless API Routes
│   │   ├── health/       # 健康检查
│   │   └── dialogue/     # 禅师对话
│   ├── layout.tsx        # 根布局
│   ├── page.tsx          # 首页
│   └── globals.css       # 全局样式
├── components/           # React 组件
└── lib/                  # 工具函数
    ├── llm.ts           # LLM 配置
    └── types.ts         # TypeScript 类型
```

## 部署到 Vercel

1. **推送到 GitHub**
```bash
git push origin main
```

2. **导入到 Vercel**
   - 访问 vercel.com
   - Import Git Repository
   - 配置环境变量 `OPENAI_API_KEY`
   - 如使用中转站，再配置 `OPENAI_BASE_URL`

3. **自动部署**
   - 每次 push 到 main 分支会自动触发部署

## 开发规范

详见根目录 `project_context.md`：
- 生命周期管理（防内存泄漏）
- 样式隔离与克制
- Serverless 优先原则
- 渐进式实现策略
