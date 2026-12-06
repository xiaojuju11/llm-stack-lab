# llm-stack-lab

AI + 全栈技术实战学习仓库：打通编程语言基础、Web 前后端工程与大模型应用开发（LLM / Ollama / LangChain / LangGraph / Agent）全链路。

## 目录结构

所有技术栈在仓库根目录平级展开，内部按主题目录组织（不加数字序号，学习顺序与进度由本导航统一维护）：

### AI 与大模型应用

| 模块 | 说明 | 目录 |
| --- | --- | --- |
| **Ollama** | 本地部署大模型（Ollama + Qwen）最小聊天机器人实战 | [`Ollama/`](./Ollama/) |
| **LangChain** | LangChain 框架入门、Model IO、异步流式与批处理调用 | [`LangChain/`](./LangChain/) |
| **LangGraph** | 状态图与复杂 Agent 工作流编排（持续补充中） | [`LangGraph/`](./LangGraph/) |
| **Agent** | Agent 核心概念、Agent Loop、流式响应、API 排查与 WebSocket 通信示例 | [`Agent/`](./Agent/) |

### Web 全栈工程

| 模块 | 说明 | 目录 |
| --- | --- | --- |
| **WebBasics** | 网络地址、HTTP 与服务端交互基础 | [`WebBasics/`](./WebBasics/) |
| **FastAPI** | FastAPI 接口开发练习与进阶资料 | [`FastAPI/`](./FastAPI/) |
| **MySQL** | MySQL 数据库笔记与参考文档 | [`MySQL/`](./MySQL/) |
| **React** | React 前端框架学习笔记 | [`React/`](./React/) |

### 编程语言基础

| 模块 | 说明 | 目录 |
| --- | --- | --- |
| **Python** | Python 语言基础笔记 | [`Python/`](./Python/) |
| **Go** | Go 语言基础与模块练习 | [`Go/`](./Go/) |

## 仓库规范

- **顶层平铺**：新增技术栈（如 `RAG/`、`MCP/`、`Docker/`、`Redis/`、`NextJS/` 等）直接放在根目录，保持大驼峰 / 专有名词命名。
- **语义化子目录**：技术栈内部按主题分目录，不硬编码序号，方便后续扩展与调整。
- **敏感信息隔离**：所有 `.env`、`node_modules/`、`.idea/`、`__pycache__/` 均由根目录 [`.gitignore`](./.gitignore) 统一忽略。
