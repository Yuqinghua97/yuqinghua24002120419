<!-- 姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash -->

# 极简艺术画廊（Minimal Art Gallery）

高级网页设计课程项目 · 项目类别：自选

- 姓名：于清华
- 学号：24002120419

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（无第三方库、无 CDN）
- 后端：Node.js + Express（RESTful + MVC，接口统一以 `/api/` 为前缀）
- 数据库：MySQL（凭据见 `backend/.env`）

## 目录结构

```
yqh111/
├─ frontend/            前端静态资源
│  ├─ css/              yqh_ 前缀样式文件
│  ├─ js/               yqh_ 前缀脚本文件
│  ├─ fonts/            iconfont 图标（如有）
│  ├─ images/           图片资源
│  └─ index.html        首页
├─ backend/             后端服务
│  ├─ server.js         Express 入口（端口 8419）
│  └─ .env              数据库凭据（不提交）
├─ AGENTS.md            项目开发规则
├─ yqh_prompt.md        开发指令记录
└─ readme.md
```

## 运行

```bash
cd backend
npm i
npm start
```

浏览器访问 <http://localhost:8419>。

## 敏感信息保护

API Key 与数据库密码只存放在 `backend/.env`，该文件已被 `.gitignore` 排除，前端代码与 Git 历史中均不含 Key。

![backend/.env 配置（Key 已打码）](./docs/yqh_env_masked.png)

截图仅保留 Key 的前 8 位与后 4 位，数据库密码全部隐藏。

### 可能的泄露点（自查结论）

1. **`backend/.env` 明文文件**：Key 与数据库密码以明文保存，一旦把整个项目目录压缩提交、拷给别人，或在演示时直接打开该文件，就会泄露；已通过 `.gitignore` + 文档打码降低风险。
2. **作业文档 / 演示截图**：直接截取 `.env`、编辑器、终端（如 curl 命令带 `Authorization` 头）会暴露完整 Key；本文档统一使用打码截图，记录类文件（`yqh_interface.md`、`yqh_prompt.md`）中的示例也不含真实 Key。
3. **前端源码与控制台**：如果为了省事在 JS 里写 Key 或用 `fetch` 直连大模型服务，浏览器“查看源代码 / Network / Console”都能看到；本项目所有请求都走后端 `/api/ai/chat`，前端只传 `messages`，Key 由服务端从 `.env` 读取并添加请求头。

