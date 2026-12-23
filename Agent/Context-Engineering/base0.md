# 上下文工程
 - 上下文过长导致：
  1. 模型的注意力被稀释
  2. Token开销增加

## 把信息搬到上下文之外
  加入agent在第一轮读文件读到了3000token，这个结果放在了上下文中，等到agent执行到第30轮时，这3000token大概率已经用不上了，还让它留在上下文中，就会浪费掉这些token。我们可以将它写入到文件系统，上下文里就保留一个引用（“文件内容已经存到/temp/auth.json”），需要时再读取文件。
 
## 就低压缩
  1. Compaction（紧凑化）：
    - 不改变对话结构，只缩小内容，比如把工具结果替换成一个占位符 （[old tool result cleared]），或者把工具的参数缩短 （去掉context字段，只保留path）

  2. Summarization（摘要化）：把整段历史对话交给LLM，让LLM生成一段总结文字。对话结构会被破坏，信息丢失大，token回收多。


## 按需检索
 - 上下文里缺失了LLM需要的信息
  1. RAG


## 上下文隔离
 - 多agent协作

## 复用计算结果
 - KV Cache

# System Prompt
 - 当你的agent是一个真实的产品时，system prompt就不该是手写的一段话，而应该要被当成一个工程来设计。

 ## Agent的System Prompt  和 chatBox 的System Prompt
  1. chatBox：只求回答质量
  2. agent：追求行为稳定性 --- 模型可能联系执行50轮，每一轮都要做出正确的选择

  ```
  你是一个代码助手。帮用户完成编程任务。先读文件再修改。不要加没有被要求的功能。执行危险命令要确认。输出要简洁，不要用emoji....
  ```

  // 每个 section 是一个独立的字符串，最后拼成数组
  const systemPrompt = [
    identitySection(),      // "你是 XX，负责 YY"
    systemRulesSection(),   // 环境约束：权限、压缩、标签
    taskGuidelines(),       // 做事方式：先读再改、不过度发挥
    riskGuidelines(),       // 行动准则：什么操作要确认
    toolUsageGuide(tools),  // 工具指南：根据实际工具列表动态生成
    outputStyle(),          // 输出风格：简洁、格式要求

    // ======== 分界线 ========

    // ---- 动态部分：每会话不同 ----
    envInfo(cwd, gitStatus),  // 工作目录、Git 状态
    userConfig(claudeMd),     // 用户自定义规则
    languagePref(lang),       // 语言偏好
    memoryContext(memories),  // Memory 内容
  ]

  ### 模块化system prompt 对缓存友好
   在静态和动态之间画一条明确的分界线
  

# 用户怎么自定义Agent的行为？
 - 需要提供一种机制让用户可以注入自己的规则，比如“这个项目用pnpm 安装依赖， 不要用npm”

 1. .claude/CLAUDE.md  || .claude/AGENTS.md  （全局配置）
  - 叫我主人
  - 不要自动 git commit

 2. 项目目录下的 .claude/AGENTS.md  （项目配置）
   - 前端技术栈 用 react
   - 后端技术栈 用 node.js
   - 用pnpm 不用 npm

 3. AGENTS.local.md  （本地配置）
   - 启用3000端口

# 压缩

- 上下文中有什么？
 1. system prompt
 2. 对话历史 （messages）
 3. 工具调用结果

## claudeCode中的压缩
  1. Microcompact（微压缩）
    老工具的结果 替换为占位符 （[old tool result cleared]）

  2. Snip (剪切)
    从头部开始删除 -》 永久丢失 -》 插入边界标记

  3. Summarization（摘要化）
    把整段历史对话交给LLM，让LLM生成一段总结文字


## openClaw 中的压缩
 1. Tool Result Guard (截断工具结果)
 2. History Limiting (截断历史对话)
 3. Summarization (摘要化)
 4. Overflow Retry (溢出重试)

# 信息应该什么时候进入到上下文
 1. 全量预填充
 2. JIT ： 记住内容在哪里，而不是记住内容 ---- 按需加载
   - RAG
   - 运行时工具探索
   - Context Offloading(主动卸载+按需恢复)

## 1. 实现 Glob ---- 最便宜的探索工具
  - 按文件名进行搜索，只返回路径不读取文件内容 (递归)

## 2. 加Grep ---- 按内容定位
  - 按文件内容进行搜索，返回命中的行

## 3. 加read --- 按需读取完整内容


# 记忆系统 （Memory System 跨会话长期记忆）
 ```
 你： ”这个项目用pnpm 不要用npm， commit message 用中文“
 ```

## 热数据 + 冷数据模式
  cpu寄存器           当前token的注意力
  L1/L2缓存           上下文窗口（工作记忆）
  RAM                 会话内的对话历史
  磁盘                长期记忆 （文件、数据库）
  虚拟内存             RAG
 

## 到底哪些信息需要存？
- 哪些不需要存？
  1. 能从代码中推导出来的信息，不存 （技术栈、文件结构）
  2. 能从git推导出来的信息，不存 （项目历史、代码变更）
  3. 能从文件中推导出来的信息，不存 （文件内容）

- 哪些需要存？
 1. 只存在于对话中、其他地方无法推导获得的信息
  比如：用户说”我是后端开发，前端不太熟“
  比如：用户说”git commit 的 message 用中文，不能用英文“

### claudeCode中的四种记忆类型
 1. user （用户画像）
 2. feedback （行为反馈）
 3. project  （项目动态）
 4. reference （参考信息）


### claudeCode中的记忆文件 MEMORY.md
  1. MEMORY.md (索引)
  ```
    - [用户偏好](user_preferences.md) — 后端出身，前端不熟，偏好简洁代码
    - [项目规范](project_conventions.md) — pnpm，vitest，commit 用中文
    - [部署拉闸](deploy_freeze.md) — 2026-04-15 前不合并非关键 PR
  ```

  2. 独立记忆文件
  ```
    ---
    name: 项目规范
    description: 包管理器、测试框架、commit 规范等项目约定
    type: feedback
    ---

    用 pnpm 不要用 npm。
    **Why:** 用户明确要求，团队统一规范。
    **How to apply:** 所有 install/add 命令用 pnpm。

    测试用 vitest 不要用 jest。
    **Why:** 项目已配好 vitest，jest 会引入额外依赖。
  ```


### 记忆谁来写？
 - Agent来写
 * 记忆的质量完全取决于 prompt 的设计，而不是代码逻辑



## openClaw 的记忆系统
  SQLite + 向量方案（sqlite-vec）+ FTS5（BM25 算法）

  70% 的向量权重 + 30% 的文本权重
 
