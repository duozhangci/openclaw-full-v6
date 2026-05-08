# OpenClaw FULL STACK v6.3

> Relationship Intelligence SaaS — 关系智能全栈应用

## 🏗️ 架构概览

```
┌──────────────────────────────────────────────────────┐
│                 React Native (Expo)                   │
│   Onboarding │ Dashboard │ Chat │ Timeline │ Insights │
└──────────────────────┬───────────────────────────────┘
                       │ HTTP / WebSocket
┌──────────────────────▼───────────────────────────────┐
│                FastAPI Backend                        │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐             │
│  │ Persona  │ │ Pipeline  │ │  Memory  │             │
│  │ Builder  │ │ Engine    │ │  Store   │             │
│  └─────────┘ └──────────┘ └──────────┘             │
│  ┌─────────────────────────────────────┐             │
│  │ Classifier │ Emotion │ Timing │ Risk │             │
│  │ Policy │ Message │ Bias │ Analyzer │             │
│  └─────────────────────────────────────┘             │
└──────────────────────┬───────────────────────────────┘
                       │ SQL + pgvector
┌──────────────────────▼───────────────────────────────┐
│           Supabase (PostgreSQL + Auth)                │
│   Users │ Personas │ Relationships │ Memories │ ...   │
└──────────────────────────────────────────────────────┘
```

## 📁 项目结构

```
openclaw-full-v6/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI 入口
│   │   ├── api.py               # REST API 路由
│   │   ├── pipeline.py          # 核心决策管线
│   │   ├── persona/
│   │   │   ├── builder.py       # 人设构建器
│   │   │   ├── analyzer.py      # 兼容性分析
│   │   │   └── bias_engine.py   # 偏见引擎
│   │   ├── engines/
│   │   │   ├── classifier.py     # 关系分类器
│   │   │   ├── emotion.py        # 情感分析
│   │   │   ├── timing.py         # 时机分析
│   │   │   ├── risk.py           # 风险评估
│   │   │   ├── policy.py         # 策略矩阵
│   │   │   └── message.py        # 消息模板
│   │   └── memory/
│   │       ├── vector_store.py   # FAISS 向量存储
│   │       ├── embedder.py       # 确定性哈希嵌入
│   │       ├── retriever.py      # 语义检索
│   │       └── writer.py         # 记忆写入
│   ├── data/
│   │   └── memory.json           # 记忆持久化
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── screens/             # 页面组件
│   │   ├── components/          # UI 组件
│   │   ├── navigation/           # 导航配置
│   │   ├── services/             # API & Supabase
│   │   ├── hooks/                # React Hooks
│   │   └── theme/                # 主题色彩
│   ├── App.tsx
│   ├── package.json
│   ├── app.json
│   └── tsconfig.json
├── supabase/
│   └── schema.sql               # 数据库 Schema
├── docker-compose.yml
└── README.md
```

## 🚀 快速启动

### Docker 部署 (推荐)

```bash
# 1. 克隆仓库
git clone https://github.com/duozhangci/openclaw-full-v6.git
cd openclaw-full-v6

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env 填入你的配置

# 3. 启动所有服务
docker-compose up -d

# 4. 验证服务
curl http://localhost:8000/api/relationship-types
```

### 本地开发

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm install
npx expo start
```

## 🔧 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `SUPABASE_URL` | Supabase 地址 | `http://supabase:8000` |
| `SUPABASE_KEY` | Supabase 密钥 | - |
| `POSTGRES_PASSWORD` | 数据库密码 | `openclaw_secret` |
| `JWT_SECRET` | JWT 签名密钥 | - |
| `VECTOR_DIM` | 嵌入向量维度 | `768` |
| `LOG_LEVEL` | 日志级别 | `info` |

## 📡 API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/analyze` | 全链路分析 |
| POST | `/api/persona` | 创建人设档案 |
| POST | `/api/memory/store` | 存储记忆 |
| POST | `/api/memory/search` | 搜索记忆 |
| GET | `/api/relationship-types` | 关系类型列表 |
| GET | `/api/risk-levels` | 风险等级列表 |
| GET | `/api/persona/traits` | 人设特质列表 |

## 🧠 核心引擎

### 关系决策管线

```
输入消息 → 人设加载 → 记忆检索 → 分类器 → 情感分析 → 时机评估 → 风险评估 → 策略决策 → 消息建议
```

### 人设偏见引擎

基于依恋理论（Attachment Theory）:
- **安全型**: 平衡决策，适度风险
- **焦虑型**: 高情感反应，低风险容忍
- **回避型**: 延迟响应，高退避倾向
- **混合型**: 矛盾行为，不稳定决策

## 📱 移动端页面

- **Onboarding**: 人设档案创建（名字/生日/特质）
- **Dashboard**: 关系概览、统计卡片、快捷操作
- **Chat**: 对话分析（输入互动消息，获取策略建议）
- **Timeline**: 关系时间线（事件/洞察/里程碑/预警）
- **Insights**: 关系洞察（健康度/信任度/沟通质量）
- **Profile**: 人设档案详情和行为画像

## 🛡️ 安全

- Supabase Auth 用户认证
- Row Level Security 数据隔离
- pgvector 相似度搜索索引
- CORS 配置

## 📄 License

MIT