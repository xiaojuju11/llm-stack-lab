# 模型是怎么学会调用你写的工具的？
```
你说： "南昌今天的天气怎么样？"
LLM: {
  "type": "tool_calls",
  "name": "get_weather",
  "input": { "city": "南昌" }
}
```

## Function Calling 真实过程
  1. 我们在LLM的API请求里塞了一份“工具菜单“ --- 一组JSON Schema，其中每个Schema描述了一个工具叫什么、干什么的、参数长什么样子。
  2. LLM看到菜单后，结合用户的问题，判断是否需要调用某个工具。
  3. 如果要用，`LLM会生成一段 Schema 的 JSON`  --- 函数调用
  4. 我们的`代码`解析这段JSON，执行真正的工具函数。
  5. 执行结果塞回对话，模型看待结果后继续生成回复。

### 怎么保证LLM输出的JSON是合法的？
 1. 训练
 2. 约束解码：做自回归生成时，把不合法的选项排除掉 
   - 把JSON Schema作为一套语法规则
   - 每生成一个Token，检查：接下来的哪些Token在语法上合法
   - 不合法的Token概率设为0
   - 剩下的合法的Token重新归一化，正常采样


### 工具越多越好？
 - 工具越多，模型选错工具的概率就越高。
 1. 注意力稀释：工具越多，模型的注意力就越分散，选错工具的概率就越高。
 2. 语义碰撞：工具越多，工具的描述就难免出现相似的情况。
 3. 预算挤压：工具越多，占用上下文空间就越多，留给用户消息和对话历史的空间就越少。

 - claudeCode 内部只有30几个工具，且不会一次性把所有工具的JSON Schema都塞到上下文中。它打造了一套 Tool Search 机制。把不常用的工具打上一个标记”defer_loading“，只在模型需要的时候才去发现它。


### 模型会幻觉出不存在的参数
 1. 用enum 约束可选值
 {
  "action": {
    "type": "string",
    "enum": ["read", "write", "delete"]
  }
 }
 2. 执行前校验：在执行真正的工具函数之前，先校验参数是否符合要求。如果参数不符合要求，就返回带有建议的错误信息。

# 一次工具函数调用背后经历了什么？
 - 从模型表达意图 到 工具真正执行 这中间需要有一个处理管线
  1. 验证
  2. 校准
  3. 拦截
  4. 授权

## 这条管线
1. 参数格式验证：Zod 校验
const ReadSchema = z.object({
  file_id: z.string(),
  start: z.number().int().optional(),
  end: z.number().int().optional(),
})
2. 业务逻辑校验：检查参数是否符合业务逻辑要求

3. 输入补全和标准化
 {file_path: "src/index.js"} 
 我们需要主动将相对路径转换为绝对路径。

4. 前置Hook：在工具执行之前可以：
  - 修改输入
  - 阻止执行
  - 注入上下文

5. 权限检查：用户授权，工具函数需要检查是否有足够的权限来执行该操作。

6. 真正执行工具函数

7. 后置Hook：在工具执行之后可以：
  - 修改输出
  - 触发后续操作： 例如，记录日志、更新数据库等。


# 工具函数过多，怎么办？
1. 延迟加载
  在系统提示词中增加：
  ```
  以下工具可用，但是需要先通过ToolSearch 来获取完整的定义：
  WebSearch、WebFetch、...
  ```
  - ToolSearch （元工具）
   1. 精确选择：直接按照名字取
   2. 模糊匹配：根据名字的关键词进行匹配
   3. 必选+排序：名字里面必须包含xxx，且按xxx排序
   

  - MCP服务带来的工具函数统一需要延迟加载


2. 按场景预选
  - 基础场景
  - 编程场景
  - 通讯场景
  - 全部能力


3. 小工具集（直接从源头上控制工具数量）
  - 遇到解决不了的问题，直接写脚本


# KV Cache
 - 工具列表不能随意变化，否则会导致缓存失效


# 知识分发系统
- skills：一个markdown文件，放的就是提示词

- Skills是一个精巧的设计，模型读文件 （与其教模型怎么使用新的协议，还不如用它最擅长的方式直接读文件）

- MCP带来的工具函数过多，可以做工具的延迟加载，Skills过多怎么办？
  1. skills 一定存在一个 frontmatter （永远加载）
  ---
  name: 即梦
  description: 视频制作最佳实践
  when_to_use: 当用户需要创建、编辑或渲染视频时
  ---

  2. skills 一定存在的第二块：完整内容 （按需加载）

  3. skills 一定存在的第三块：引用文件 （按需加载）



# ClaudeCode 的 Skills 系统
  ---
    name: deploy-prod
    description: 部署当前分支到生产环境
    when_to_use: 当用户明确要求部署到生产时
    allowed-tools:
      - Bash(git:*)
      - Bash(kubectl:*)
    disable-model-invocation: true
    context: fork
    model: sonnet
    hooks:
      PreToolUse:
        - matcher: Bash
          hooks:
            - command: "echo '即将执行: '$TOOL_INPUT' ' >&2 && exit 2"
    paths:
      - deploy/**
      - k8s/**
    ---


# openClaw 的 Skills 系统
---
openclaw:
  install:
    - kind: brew
      formula: sherpa-onnx
      bins: [sherpa-onnx-offline-tts]
    - kind: node
      package: playwright
      bins: [playwright]
    - kind: go
      module: github.com/example/tool@latest
    - kind: uv
      package: some-python-tool
    - kind: download
      url: https://github.com/.../release.tar.gz
      extract: true
  os: [macos, linux]
  requires: 
    bins: xxxxx
---




# 有了 Skills ，还需要 MCP 吗？
 - 区别：
  1. MCP只提供“能力”，模型知道能调用xx工具，但是不知道工具内部执行了什么操作
  2. Skills 提供“知识 + 能力”，模型对当前知识点完全了解

 - 分场景：
   1. 本地Agent：Skills + CLI
   2. 云端Agent：没有本地文件系统 MCP + Skills
  
