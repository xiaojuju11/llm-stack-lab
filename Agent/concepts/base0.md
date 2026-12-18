# 一次agent调用背后发生了什么？
你：“帮我把src/utils.ts 文件中的 formatDate 函数重构一下，用dayjs库替换moment库”

1. agent会思考决定要做什么：
  先读utils.ts、再看formatDate函数、再看package.json文件中是否有dayjs库，如果没有，就先安装dayjs库，然后再改代码，改完再跑测试...

 - 【想一步、做一步、看一步】 循环，Agent Loop 这个循环是agent的心跳

2. agent能读文件、跑命令：
  - agent需要调用 Read 工具读文件、调用Bash 工具跑命令、调用Edit 工具写文件
  - 这些工具的定义、调度、权限、并发控制等，组成了agent中的 Tool System


3. 它得记住前面做了什么：
  - 每个步骤执行前都要记住前面做了什么，包括文件内容、命令输出、工具调用结果等。
  - 但是LLM的上下文长度有限，前面的信息太多会塞不下。Context-Engineering 上下文工程。


4. 它得记住你是谁：
  - 你最开始跟agent说这个项目要用"pnpm"不要用"npm"，agent会记住这个信息。下次你开一个新会话，agent会自动用"pnpm"安装依赖。
  - Memory System，跨会话的长期记忆

5. 复杂的任务，一个agent搞不定：
  - 需要多个agent来合作完成任务。

6. 权限、Hook等：
  - 如果agent要跑 rm -rf 命令，应该由用户权限来执行。


## Harness Engineering 驾驭工程

# Agent Loop
while (true) {
  think
  act
  observe
}
1. 模型输出截断了
2. 陷入死循环：
  - 单个工具重复调用
  - 轮询结果是否无进展
  - 两个工具重复交替调用
  - 设置最大循环次数
3. API挂了
  - 指数退避策略 + 随机抖动
  - 流式输出降级成非流式输出
  - 模型降级

# Tool System
 - 要让模型知道有什么工具函数可用，需要在跟模型通信时，将工具列在系统提示词中，并且在tools参数中做好工具函数的描述
 - 工具数量多了带来的问题：
  1. 模型选择工具的正确率会下降
  2. Deferred Tool Loading设计（延迟加载工具）：只在系统提示词中列工具函数的描述，不在tools参数中放完整的 JSON Schema。做一个专门用于搜索工具函数的元工具，ToolSearch


# Context Engineering
 - 上下文窗口你不是越大越好：Lost in the Middle
 - 不是想怎么让模型接受更过的上下文，而是要想怎么让模型在有限的注意力预算内看到更多最关键的信息
   1. 卸载 -- 将信息搬到上下文之外，用文件存储
   2. 压缩 -- 将信息压缩起来，只保留必要的信息
   3. RAG 


# Memory System
 - 跨会话的长期记忆，claudeCode 直接采取 MEMORY.md 文件存储。openClaw 采用 SQLite + 向量混合检索，BM25 关键词检索 30% 的权重 + 向量检索 70% 的权重， MMR去重


# Multi-Agent
 - 主会话在工作中，创建一个子会话，来隔离上下文去做子任务。让每个子agent在干净的上下文环境中运行，互不干扰。

 - git worktree 



# 权限、Hook、Harness Engineering
  - claudeCode 做了6种权限模式、Bash 命令专用风险分类器、危险操作模式检测(rm -rf / , fork bomb, sudo ), 14种Hook 类型


# ChatBot  vs  Copilot  vs Agent

```
你：帮我把项目从 Express 迁移到 Hono
AI：（开始思考）好，我需要先看一下现在的路由结构……
AI：（读文件）读取 src/routes/index.ts
AI：（分析）发现 15 个路由，3 个中间件……
AI：（跑命令）pnpm add hono
AI：（改文件）重写 src/routes/index.ts
AI：（跑测试）pnpm test
AI：（发现报错）有两个测试挂了，看看是什么问题……
AI：（修 bug）修复类型不匹配的问题
AI：（再跑测试）全部通过
AI：搞定了，一共改了 8 个文件。
```

- 核心就是：谁掌握循环

# Token
"Hello World" 
["Hello","World"]

"人工智能改变世界"
['人' '工' '智能' '改变' '世' '界']

- 大部分模型的分词器 采用的是 BPE （Byte Pair Encoding）算法

# 自回归生成
- 模型先生成一个token，然后加入输入，再生成第二个token，以此类推

1. 流式响应式天然的

2. 工具调用的JSON要“攒完”才能解析 
  {"na
  me": "rea
  d_file":,
  xxxx
  }

3. response prefill 能操控模型的行为
 {"name": "browser_



# 注意力机制 和 KV Cache 
 - 注意力机制：Query、key、value
  Query(查询)：“我需要什么信息来决定下一个词？”
  key(索引)：“我包含什么类型的信息？”
  value(内容)： “这是我的具体信息”

  "小明昨天去了北京，今天他去了"  -》 ”谁去了哪里？“


 - KV Cache：缓存已经计算过的结果，避免重复计算



# 模型是怎么选词的？
- 解码约束：
 1. 给所有的候选词打分：原始分（logits）
 2. 把分数变成概率：softmax
 3. 根据概率采样：Sampling
 

# LangChain 框架
 - 链式调用：一个组件的输出作为另一个组件的输入，形成一个链
 A -> B -> C -> D

# LangGraph 框架
 - 图式调用：一个组件的输出作为另一个组件的输入，形成一个图

  