# SDD （Spec-Driven Development, 规格驱动开发）(https://specdd.ai/)
- SDD的核心，是一个简单的观念转变：不要再把提示词当作事实来源。提示词是临时的、片面的，而且很容易丢失。别把「你跟 AI 说的话」当成真相，它太容易丢。真正该当真相的，是仓库里那份能被审查、能跨会话留存的规格文件。

- SDD = Spec-Driven Development，规格驱动开发。 它不是一个新语言，也不是一个框架，更像是「一套写文档的纪律」：把技术项目的意图、边界、行为、完成标准，写成源码旁边一个个小的 .sdd 文件。
"SpecDD is a framework and reference format for organizing file-based technical projects around source-adjacent specification files. It gives humans and AI agents a shared source of truth for intent, requirements, boundaries, and completion criteria."
—— SpecDD 官方

1. 关键词 1：source-adjacent —— 源码旁边
Spec 不是放在某个没人打开的文档系统里，而是和代码躺在同一目录、跟着代码一起提交。
好处很实在：你改代码时一定会看到它，AI 读代码时也一定会读到它。文档和代码「同生共死」，就不会出现「代码改了、文档还停留在三个月前」这种事。
2. 关键词 2：shared source of truth —— 共同真相源
同一份 Spec，对三种人/物各有用途：
- 人：用它表达「我到底想要什么」；
- AI：用它作为「我该照着做什么」的依据；
- 测试：用它作为「做完算不算达标」的尺子。
三方看的是同一份东西，就不会出现「你说的」「AI 以为的」「测试验的」三套标准打架。
3. 关键词 3：contract —— 契约，不是可选文档
"Treat SpecDD specs as source-adjacent development contracts, not optional documentation."
契约和文档的区别：文档是「有空可以看」，契约是「不照着做就是错」。 SDD 把 Spec 当成有约束力的东西——AI 实现完，要拿 Spec 逐条核对；需求变了，要先改 Spec 再改代码。

这三个关键词叠起来，就是 SDD 的全部内核。剩下的 21 个字段、一堆规则，都是围绕它展开的。

#  最小起步：一个 Spec 可以短到只有一行
新手最容易被「21 个字段」吓住。先吃颗定心丸：官方明确说，不是每个 Spec 都要写全所有字段。
最小合法的 Spec，只需要一行：
Spec: Itinerary Filter

稍微有用一点，加上「 Purpose（目的）」——为什么要做这个东西：
Spec: Itinerary Filter
Purpose:
  Filter visible itinerary items by trip day.

字段是工具，不是作业。哪个字段对你这个模块有实际价值，才写哪个；没有就别硬凑。

# 21 个字段
这是全文的核心。官方把 21 个 section 分成 5 组

分组	                                                包含字段	                                            这组在回答什么问题
身份 Identity	                                Spec、Platform、Purpose	                                   这是谁？基于什么技术？为什么做？
范围与权限 Scope & ownership	    Structure、Owns、Can modify、Can read、References	                    哪些代码归我？我能改哪些、只能看哪些？
要求 Requirements	                            Must、Must not、Forbids	                                   必须做什么？绝不能做什么？
契约 Contracts	                    Depends on、Exposes、Accepts、Returns、Raises、Handles	                依赖谁、对外给什么、输入输出是什么、异常怎么处理？
流程与行为 Workflow & behavior	            Tasks、Done when、Scenario、Example	                             分几步做？怎么算完成？典型行为长什么样？

共 3 + 5 + 3 + 6 + 4 = 21 个
## 身份组：这个模块是谁
- Spec —— 名字
Spec 的名字。写在冒号后面，是唯一允许「冒号后必须有文字」的字段之一。
Spec: 取茶 PickupScreen
什么时候用：永远。这是最小 Spec 的唯一必需字段。
- Platform —— 技术栈
这个项目/模块基于什么技术。同样是冒号后直接写文字。
Platform: Kotlin / Jetpack Compose / Material 3 / Navigation 3
什么时候用：多技术栈、需要 AI 明确用哪套 API 时。写清「用 Compose 不用 View」，AI 就不会给错方案。
- Purpose —— 目的
为什么要做这个东西，解决谁的什么问题。注意：写「问题」，不写「方案」。
Purpose:
  用户在门店下单后，需要一个集中查看「哪些茶已经做好、可以凭什么码去取」的入口，
  避免在多笔订单里翻找取茶凭证、错过取茶时机。

什么时候用：几乎总是。它是 AI 理解「意图」的入口，也是你审查时判断「AI 有没有理解偏」的基准。

提示：Purpose 里不要写「用一个 LazyColumn 加凭证卡实现」——那是方案，不是目的。检验方法：把句子里的技术词删掉，看问题还成不成立。

## 范围与权限组：哪些代码归我管（这组是 SDD 最有价值的部分之一，也是它和普通文档最大的区别：它明确授权「谁能改什么」。）
- Structure —— 结构清单
列出这个模块相关的文件，以及每个文件是干嘛的。
Structure:
  ./pickup.sdd: 本模块 Spec
  ./impl/.../PickupScreen.kt: 取茶页根 Composable、各区块编排
  ./impl/.../PickupCatalog.kt: 订单静态数据与索引兜底

什么时候用：模块有多个文件、需要 AI 知道「文件地图」时。
- Owns —— 我拥有哪些符号
列出这个 Spec **拥有（负责定义）**的代码符号。符号统一用 @ 前缀标注。
Owns:
  @PickupScreen: 取茶页根 Composable
  @PickupCatalog: 静态订单目录与索引兜底
  @PickupStatus: 订单状态枚举，READY 待取茶 / PREPARING 制作中

什么时候用：模块有核心组件/函数时。这是「追溯关系」的关键——代码里的关键符号，都在 Spec 里登记在案，将来改需求能一眼找到受影响的符号。
- Can modify —— 我能改哪些文件
明确列出 AI 被授权修改的文件路径。
Can modify:
  ./impl/src/main/kotlin/com/example/androidspec/feature/pickup/impl/PickupScreen.kt
  ./impl/src/main/res/values/strings.xml

什么时候用：凡是 AI 要动代码，就该写。它是一道护栏——AI 不该改这里以外的文件。
- Can read —— 我只能看哪些文件
列出可以参考但不能修改的文件。设计稿、别人的模块、导航容器都放这里。
Can read:
  ./api/.../PickupNavKey.kt: 导航键，本模块不修改
  /app/.../ui/TeaApp.kt: 导航容器，本模块只读
  ./design/pickup-screen.png: 视觉设计稿，仅用于比对

什么时候用：有依赖但又不能乱动的东西。设计稿一定放这里，不能放 Owns。
- References —— 引用了谁
列出本模块引用到的、需要 AI 去读的上下文（通常是别的模块或挂载点）。
References:
  /app/.../ui/TeaApp.kt: 取茶页在导航图中的挂载位置

什么时候用：需要 AI 理解「我在整个系统里处于什么位置」时。

提示：这一组字段合起来，就是给 AI 画了一张「权限地图」——哪些是我的、我能改哪些、哪些只能看、我看谁的。没有这张图，AI 就可能「顺手改了不该改的」，这正是很多团队审查队列爆炸的原因。

## 要求组：必须做什么？绝不能做什么？
- Must —— 必须满足
正向的行为要求。这是验收时逐条核对的清单。
Must:   
  页面能同时呈现多笔待取茶订单，每笔展示订单号、门店、饮品名称与规格、当前状态、取茶码。
  用户在多笔订单之间切换查看时，取茶码与订单详情随所选订单同步变化。

什么时候用：凡是「不做就不算完成」的行为，都写进来。要写得可验证——「页面好看」不行，「每笔订单展示订单号、门店、状态、取茶码」才行。
- Must not —— 不能做
反向约束，防止 AI「过度实现」。
Must not:
  不实现真实下单、支付、订单状态轮询或核销业务逻辑。
  不引入网络请求、数据仓库或远端依赖。

什么时候用：AI 很容易「顺手把相关的都做了」，这一组就是画红线。
- Forbids —— 明确禁止触碰
比 Must not 更硬：直接点名哪个文件或依赖绝对不能碰。
Forbids:
  /app/.../ui/TeaApp.kt: 不得在取茶模块内修改导航容器
  任何网络请求与数据仓库依赖

什么时候用：有明确的「禁区文件」时。审查时只要 diff 里出现这些路径，就是越界。

小结：Must 说「要做什么」，Must not 说「别多做」，Forbids 说「这些地方碰都别碰」。三者合起来，把行为边界围得清清楚楚。

## 契约组：模块之间怎么对接(这组字段描述模块的「技术契约」——输入输出、依赖、异常。写清楚它，AI 生成的函数签名和错误处理才不会跑偏。)
- Depends on —— 依赖谁
本模块依赖的外部组件、库、别的模块。
Depends on:
  @PickupNavKey: 取茶页导航键，来自 :feature:pickup:api
  junit:junit 4.13.2: 本地单测

- Exposes —— 对外暴露什么
本模块给外部用的东西。
Exposes:
  @pickupEntry

- Accepts —— 接收什么输入
函数/组件接收哪些参数。
Accepts:    
  @PickupScreen 接收可选的订单列表（测试可注入空列表验证空状态）与 Modifier

- Returns —— 返回什么
函数返回什么结果。
Returns:
  @PickupScreen 无返回值，直接绘制 UI

- Raises —— 会抛什么异常
可能出现哪些异常、什么情况下抛。
Raises: 
  当前实现不抛出业务异常；@safeOrderIndex 对空列表与越界索引安全兜底

- Handles —— 处理了什么情况
记录实现中实际处理的边界、异常、踩过的坑。这是「实现快照」里最贴近实战的一段。
Handles:    
  订单切换联动凭证卡取茶码，选中态用 rememberSaveable 保存可跨配置变化
  test-first 过程中 @safeOrderIndex 空列表边界曾以 IllegalArgumentException 失败，已修复并回归

什么时候用：这一组不是每个模块都要写全——有对外接口、有异常处理、有函数签名要约束时才写。但对架构层代码（比如网络配置抓取、协程异常处理），这组字段几乎是必填，因为它决定了异常分级、失败降级这些关键行为。

小结：如果 Must 是在描述「用户看到什么」，那这组就是在描述「代码怎么对接」。用户不关心函数签名，但 AI 关心——写清楚它，AI 才不会自己瞎编一个接口。

## 流程与行为组：怎么算做完
- Tasks —— 任务清单
把工作拆成可勾选的条目。这是唯一带任务状态标记的字段。

Tasks:
  [x] #1 意图层 Spec 完成并摊开假设/开放问题
  [ ] #2 实现取茶页核心交互
状态一共 6 种，官方固定：

标记	        含义	        什么时候用
[ ]	        open，未开始	    刚列出来
[x] / [X]	done，完成	        行为已实现且检查通过
[-]	        skipped，跳过	    明确不做了
[!]	        blocked，阻塞	    被依赖的任务卡住了
[?]	    needs decision，待决策	有设计决策没定

有一条铁律：不能只因为「代码写完了」就标 [x]。官方明确要求，标记完成的前提是相关改动和检查都已完成。

- Done when —— 完成标准
列出「做到什么程度算完成」。这是验收时用的尺子。
Done when:
  启动应用切换到取茶页签，订单与取茶凭证相关区块完整显示。
  每个核心 Scenario 都有对应的本地单测与 UI 测试，并全部通过。
  assembleDebug 构建成功且无编译错误。

什么时候用：几乎总是。没有它，AI 说「完成」你没法验。
- Scenario —— 场景（Gherkin 格式）
用 Given / When / Then 描述一个具体行为场景。这是 SDD 里最接近测试的字段。
Scenario: 切换订单查看取茶码    
  Given 取茶页已显示且至少有两笔订单
  When 用户点击另一笔订单
  Then 取茶码与订单详情随之切换为所选订单
  And 页面重建后选中态保持不变

官方原话：
"Scenarios are especially useful as test inputs."
也就是说，每个 Scenario 都应该能直接变成一个测试用例。这是 SDD 把「需求」和「测试」缝在一起的关键。
- Example —— 举例数据
给出具体的样例数据，让抽象要求变得可判定。
Example: 取茶页静态占位数据
  order count: 3
  order status set: 制作中 / 待取茶
  sample order id: TC20261220001
  click feedback: 功能开发中

什么时候用：有具体数据、枚举值、边界样例时。写清楚「3 笔订单」「两种状态」，AI 就不会自由发挥成 5 种状态。

小结：这组的逻辑是——Scenario 描述行为，Example 给出数据，Tasks 拆解步骤，Done when 定义完成。注意：SDD 里没有专门的 Tests 或 Verification 字段，测试意图就是靠这四个字段承载的。别自己造一个 Verification: 字段，那是非法 section，校验会不通过。

# 语法规则：写 .sdd 的 8 条铁律
- 铁律 1：section 顶格，body 缩进两格
Purpose:              ← 顶格，从第 0 列开始
  这是正文，缩进两格   ← 两个空格
    这是续行，四格以上  ← 四个或更多空格
用空格，不要用 tab。
- 铁律 2：只有 4 个字段能在冒号后直接写文字
Spec、Platform、Scenario、Example 可以冒号后带内联值；其他所有字段的冒号后面必须空着，内容写到下一行。
Spec: 取茶 PickupScreen       ✅ 合法，冒号后有文字
Purpose:                      ✅ 合法，冒号后空着
  用户在门店下单后……            ← 内容写在下一行

Purpose: 用户在门店下单后……     ❌ 非法，Purpose 不能带内联值

其中 Spec 和 Platform 是 inline-only——只能内联，不能像 Purpose 那样换行写。
- 铁律 3：代码符号用 @ 前缀
任何代码符号、有对外意义的代码契约，都要写 @符号名，不管在不在反引号里。
Owns:
  @PickupScreen: 取茶页根 Composable
  @safeOrderIndex: 索引安全兜底函数

这样 AI 和工具能识别「这是一个代码符号」，实现时就知道要在代码里创建它。
- 铁律 4：路径必须用 ./、../ 或 / 开头
./design/pickup-screen.png                    ✅ 相对本 Spec 所在目录
/app/src/main/kotlin/.../TeaApp.kt            ✅ 相对项目根
PickupScreen.kt                               ❌ 没前缀，被当成普通文本，不会解析成路径

- 铁律 5：路径必须真实可解析
写了 Structure/Can modify/Can read 里的路径，文件就得真的存在。这也是为什么实现快照要等代码写完才回填——提前写死一个还不存在的路径，校验会失败。
- 铁律 6：字段不是越多越好，最小只要 Spec
再强调一次：Not every section is required for every spec. 没有实际内容的字段，别写。
- 铁律 7：父 Spec 自动继承，兄弟 Spec 不自动继承
路径解析规则里有一条：垂直继承是隐式的，横向引用是显式的。

父目录的 Spec，子模块自动读到；
兄弟模块的 Spec，不会自动读到，要用 References 或 Can read 显式声明。

- 铁律 8：任务状态只在验证通过后改
回到铁律级的提醒：[x] 只能在「行为已实现 + 测试通过」后标记。这也是 SDD 流程最后一道闸门。

# 完整流程：从一行 Spec 到可验证的交付
前面讲的是「怎么写」，现在讲「按什么顺序用」

- 官方的 5 步循环
SpecDD 推荐的是一个 spec-first 的循环，精神上类似 BDD（行为驱动开发）：
"The recommended SpecDD workflow is a spec-first spec-driven development loop, similar in spirit to behavior-driven development (BDD)."

1. 写或更新相关的 .sdd Spec
2. 审查并修改 Spec，直到它清楚表达了预期行为和边界
3. 让 AI 或开发者基于审查过的 Spec 去实现
4. 运行测试与检查
5. 按需更新 tasks 和 Spec


注意第 2 步——审查 Spec 是强制环节。官方强调：AI 起草的 Spec 在人工审查前，只是「planning aid（辅助规划）」，不是可以照着做的契约。

我把它落地成了「三段式 + 四关卡」
在真实项目里，我把一份 Spec 写成了三段，并在流程里设了四道关卡。先看三段式：
┌─────────────────────────────────────────────┐
│ 阶段一 · 意图层（编码前写）                     │
│ Purpose / Must / Must not / Forbids /       │
│ Done when / Scenario / Example              │
│ —— 只写「问题」和「行为」，不出现方法名包名         │
├─────────────────────────────────────────────┤
│ 阶段二 · 实施计划（编码前定稿）                  │
│ 改动文件 / 实施顺序 / 风险 / 验证方式            │
│ —— 计划没通过，一行代码都不写                    │
├─────────────────────────────────────────────┤
│ 阶段三 · 实现快照（编码后回填）                  │
│ Structure / Owns / Depends on / Tasks 勾选   │
│ —— 符号名、依赖版本、勾选状态，事后登记           │
└─────────────────────────────────────────────┘

为什么分三段？因为定义阶段你不该被要求写出方法名、包名——对着一张设计稿，没人能预言要抽一个叫 safeOrderIndex 的函数。意图层是「事前契约」，实现快照是「事后登记」，职责完全不同。分开放，Spec 才既可信又可追溯。

再看四道关卡，这是我在参考了 Anthropic 的 AI Native SDLC 方法后补进流程的：
① intent 关卡  →  ② plan 关卡  →  ③ test-first  →  ④ 独立 verifier
   摊开假设           未过不动代码      先红后绿           只报告不修复

1.  intent 关卡：需求阶段先写「问题而非方案」，把 AI 脑补的假设逐条摊开给你确认。关键点：AI 遇到信息空白时不会留白，它会自己填上；假设清单就是把它的「默认填充」摊到桌面上让你逐条否决。我曾在一个需求里列了 6 条假设、4 个开放问题，用户拍板后才动工——其中「有没有设计稿」这一问，直接避免了我按自造结构做完再返工。
2.  plan 关卡：Spec 审查通过后、写代码前，先出实施计划（改哪些文件、按什么顺序、风险在哪、怎么验证）。验收标准很朴素：一个没参与对话的工程师，只看计划就能独立完成任务。
3.  test-first 关卡：修 bug 时，先写一个能复现 bug 的失败测试，确认它按预期失败，提交；然后只许改业务代码让它变绿，不许改测试。先于修复存在、且改不了的测试，才是「bug 已修复」的证明。
4.  独立 verifier 关卡：声称完成后，用一个全新会话、只读 Spec 和 git diff，逐条核对完成标准、抓出范围外的越界改动，只报告不修复。为什么必须新会话？同一个会话里的 AI 会为自己的产出辩护——它带着自己的推理路径，倾向于确认自己没错。

把三段式和四关卡合起来，完整流程是这样：
text 代码解读复制代码定义意图层 → 摊开假设确认 → 写实施计划 → plan 审查通过
     ↓
追加实现快照骨架 → AI 按契约实现 → test-first 补测试
     ↓
跑测试 + 构建（全绿）→ 独立 verifier 验收 → 修复 → 复验
     ↓
勾选 tasks → Spec 与代码同提交 → 需求变了回到同一份 Spec

# 真实走一遍：从 Spec 到代码到验收
光讲规则太抽象，用一个真实模块把它串起来。这个项目里有个「取茶页」，用户只给了一个 Tab 名，没有设计稿、没有 PRD。
1. 第 1 步：Spec 的意图层（片段）
```
Spec: 取茶 PickupScreen
Platform: Kotlin / Jetpack Compose / Material 3 / Navigation 3

Purpose:
  用户在门店下单后，需要一个集中查看「哪些茶已经做好、可以凭什么码去取」的入口，
  避免在多笔订单里翻找取茶凭证、错过取茶时机。

Must:
  页面能同时呈现多笔待取茶订单，每笔订单展示订单号、所属门店、饮品名称与规格、
  当前状态、取茶码。
  用户在多笔订单之间切换查看时，取茶码与订单详情随所选订单同步变化。

Must not:
  不实现真实下单、支付、订单状态轮询或核销业务逻辑。

Forbids:
  /app/src/main/kotlin/.../ui/TeaApp.kt: 不得在取茶模块内修改导航容器

Done when:
  每笔订单的订单号、门店、饮品规格、状态、取茶码清晰可见。
  每个核心 Scenario 都有对应的本地单测与 UI 测试，并全部通过。

Scenario: 切换订单查看取茶码
  Given 取茶页已显示且至少有两笔订单
  When 用户点击另一笔订单
  Then 取茶码与订单详情随之切换为所选订单
```
注意：这一段里没有任何方法名、包名、类名。它只说「用户要什么、看到什么、不能做什么」。
2. 第 2 步：摊开假设，让人拍板
因为没有设计稿和 PRD，AI 把脑补的产品决策全部摊开：
```
【AI 做出的假设】
  A1 页面结构：取茶凭证卡在上、待取茶订单列表在下、提示信息在底部。
  A2 订单状态：只区分「制作中 / 待取茶」两态。
  A3 订单切换：点击订单即切换取茶码与详情。
  A6 数据来源：全部为静态占位数据，不接后端。

【开放问题】
  Q1 是否有取茶页设计稿？
  Q2 状态是否只需两态？
  Q3 取茶码是否需要点击放大？
```
用户逐条确认后，这些假设才写进 Spec 生效。确认前不进入编码。
3. 第 3 步：实施计划（片段）
```
【改动文件清单】
  修改 .../PickupScreen.kt —— 占位页替换为取茶页实现
  新建 .../PickupCatalog.kt —— 订单静态数据与索引兜底
  新建 .../PickupScreenTest.kt —— 覆盖核心 Scenario 的 UI 测试
  【明确不改】/app/.../ui/TeaApp.kt —— 导航已注册，无需改动

【风险点】
  R1 无设计稿：视觉结构依赖 A1 假设，故 Q1 必须编码前确认。
  R2 UI 测试重复文案节点：用 assertCountEquals(n) 而非 assertIsDisplayed()。

【验证方式】
  V1 本地单测：:feature:pickup:impl:testDebugUnitTest
  V2 UI 测试：:feature:pickup:impl:connectedDebugAndroidTest
```
4. 第 4 步：真实代码片段
数据模型（用 @StringRes 让文案集中到资源文件，符合「不硬编码中文」的约定）：
```
internal data class PickupOrder(
    val id: String,
    @StringRes val storeRes: Int,
    @StringRes val drinkRes: Int,
    val status: PickupStatus,
    val code: String,
)

internal object PickupCatalog {
    val orders = listOf(/* 三笔静态订单 */)

    // 索引安全兜底：空列表返回 0，避免 coerceIn(0, -1) 抛异常
    fun safeOrderIndex(index: Int, size: Int): Int =
        if (size == 0) 0 else index.coerceIn(0, size - 1)
}
```
核心组件——把「功能开发中」的反馈做成可注入回调，这样测试能真正验证它：
```
@Composable
internal fun PickupScreen(
    orders: List<PickupOrder> = PickupCatalog.orders,
    onComingSoon: () -> Unit = {},   // 测试注入，验证 Toast 是否被触发
    modifier: Modifier = Modifier,
) {
    var selectedIndex by rememberSaveable { mutableIntStateOf(0) }
    val safeIndex = PickupCatalog.safeOrderIndex(selectedIndex, orders.size)
    val selectedOrder = orders.getOrNull(safeIndex)

    // 点击未实现入口 → 触发反馈而非跳转
    fun showComingSoon() = onComingSoon()
}
```
这里有两个值得说的设计：rememberSaveable 让选中态在页面重建后不丢失（对应 Must）；onComingSoon 作为可注入回调，是为了解决「测试怎么验证 Toast」这个问题——下面会看到它的价值。
测试片段——每个 Scenario 对应一个测试：
```
@Test   
fun safeOrderIndex_handlesEmptyList() {
    assertEquals(0, PickupCatalog.safeOrderIndex(0, 0))   // 空列表兜底
}

@Test
fun clickingNonSwitchEntries_triggersComingSoonFeedback() {
    var feedbackCount = 0
    composeTestRule.setContent {
        PickupScreen(onComingSoon = { feedbackCount++ })
    }
    composeTestRule.onNodeWithText("扫码取茶").performClick()
    assertEquals(1, feedbackCount)   // 真的验证了反馈被触发
}
```
注意第二个测试：它背后有个教训。第一版测试名叫 showsComingSoonToast，实际上却只断言「页面还在」——是个空断言。独立 verifier 抓出了这个问题，才有了现在这个真正计数验证的版本。测试全绿不等于验收通过，测试可能是空的。

5. 第 5 步：独立 verifier 抓出的问题
全新会话、只读验收，首轮给了 FAIL，抓出三个自检漏掉的问题：
```
❌ 门店未逐笔展示：spec 的 Must 要求「每笔订单展示门店」，
   实现只在凭证卡显示了一次
❌ Toast 测试空断言：测试名说验证 Toast，实际只断言页面存在
❌ 重建保持测试名不副实：名字带 KeepsSelection，却没模拟配置变化
```
修复后复验 PASS。最终：单测 5/5、UI 测试 7/7、构建成功、启动无崩溃。
这个故事说明一件事：自己写的测试要自己审，很容易灯下黑；换一双眼睛，才看得见「契约没逐条落地」。

# 最容易踩的 6 个坑
坑 1：把方案写进意图层。
在 Purpose/Must 里写「用一个 LazyColumn 加凭证卡实现」。检验方法：把技术词删掉，看需求还成不成立。不成立，说明你写的是方案。
坑 2：先写代码再补 Spec。
这样补出来的 Spec 看起来像「我先知先觉全写好了」，其实是把事后才知道的东西伪装成事前定义。正确顺序是先意图、后实现、再回填快照。
坑 3：自己造一个 Verification: 或 Tests: 字段。
SDD 没有这两个 section，硬写就是非法字段，校验不通过。测试意图用 Scenario/Example/Done when/Tasks 承载。
坑 4：把设计稿放错位置。
设计稿是只读参照，放 Can read，不是 Owns；而且只能按路径引用，不能把图片内联进 Spec。
坑 5：需求变更新开一份 Spec。
这会造成「双份真相」，AI 不知道该信哪份。正确做法是改同一份 Spec，追加 task 从 [ ] 开始，同步更新 Must/Scenario/Done when。
坑 6：测试全绿就说完成。
这次的教训就在眼前——5 个测试全绿，但其中一个是空断言。绿灯只说明「测试通过了」，不说明「测试验对了东西」。


不用等工具、不用搭平台，今天就能做：

给下一个小需求写一份最小 Spec：一行 Spec: 加一段 Purpose:，再写两条 Must 和一条 Done when。就这么多。
把「先 Spec 后代码」卡成硬规矩：哪怕只想改一行，也先在 Spec 里追加一个 [ ] 任务，做完、验过再标 [x]。
给你现有的 AI 工作流加一道验收：下次 AI 说「完成了」，拿 Done when 逐条核对一遍，再决定要不要信。

工具的门槛很低，纪律的门槛才高。SDD 的全部难点，就是在你想跳过的时候，不跳过。

