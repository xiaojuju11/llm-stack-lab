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