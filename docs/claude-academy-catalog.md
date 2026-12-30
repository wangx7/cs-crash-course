# Claude Academy 课程调研与下一阶段选题规划

> 调研日期：2026-12-30  
> 数据来源：`https://academy.claude.com/sitemap.xml` 与 `https://academy.claude.com/zh-CN/courses` 实测抓取  
> 关联进度：已完成首门图文课 [`ai-fluency/`](../ai-fluency/index.html)（对应 `ai-fluency-framework-foundations`，14 课）

---

## 一、平台摸底结论

1. **资源体量**：
   - 正式课程：**32 门**（其中 **30 门有完整 `/zh-CN/` 中文版**，仅 `give-claude-the-right-context` 与 `build-an-mcp-server` 目前为纯英文）
   - 专题合集（Collections）：**12 个**
   - 教程（Tutorials）：**131 篇**（127 篇中文）
   - 用例（Use Cases）：**151 个**
2. **技术提取可行性（已验证）**：
   - 抽查 `/zh-CN/courses/claude-code-in-action/steering-long-sessions` 与 `/zh-CN/courses/ai-native-sdlc-playbook/plan-mode` 确认：其它课程页面同样使用**公开的静态编译 MDX JS 模块**（`/assets/v1/content/zh-CN/courses/<slug>/lessons/...js`）。
   - 意味着无需登录，直接复用并泛化 [`tools/fetch-ai-fluency.mjs`](../tools/fetch-ai-fluency.mjs) 即可批量提取完整中文讲义与文字记录。
3. **本机 Chrome 连接配置（方案 A 已落盘）**：
   - 已安装 Chrome DevTools 插件，并在 `~/.gemini/antigravity/mcp_config.json` 中写入 `chrome-devtools`（`npx chrome-devtools-mcp@latest --autoConnect`）。
   - 后续需要查看登录后页面（如核对测验交互、徽章、协议说明或会员专属视图）时，只需：
     1. 在 MCP 设置中刷新服务使工具生效；
     2. 在本机 Chrome 打开 `chrome://inspect/#remote-debugging` 并勾选 **Enable remote debugging**。

---

## 二、下一阶段选题建议（按优先级排序）

结合本仓库「**一课一页 + 示意图 + 交互小演示 + 小结自测**」的定位，推荐以下 4 个优先方向：

### 优先级 P0：顺承 `ai-fluency`，补齐「底层原理」
- **候选课程**：**《AI 能力与局限》**（`ai-capabilities-and-limitations`｜13 课 + 1 测验｜3.5h｜中文齐全）
- **为什么最合适**：
  - 与刚完成的《AI Fluency：框架与基础》构成「**方法论 + 底层心智模型**」姊妹篇，读者衔接零门槛。
  - 主题天然适合做**交互式小演示**（Next-token 概率采样演示、上下文工作记忆窗口演示、多特性冲突场景演示）。
- **完整课时脉络**：
  `intro-to-ai-capabilities-and-limitations` → `what-we-mean-by-ai` → `how-ai-gets-its-character` → `next-token-prediction`（+ 实践）→ `knowledge`（+ 实践）→ `working-memory`（+ 实践）→ `steerability`（+ 实践）→ `when-properties-collide` → `next-steps` → `course-quiz`

### 优先级 P1：切入当下最热的「AI 编程工程实战」
二选一或连续做成「Claude Code 工程系列」：
1. **《Claude Code 实战》**（`claude-code-in-action`｜9 课 + 1 测验｜1h｜中文齐全）
   - 体量小、干货密度最高，跳过安装入门，直奔长会话引导、有效 `CLAUDE.md`、验证型 Skills、权限模式、Hooks、Headless/定时例程、GitHub Actions 审查、无人值守运行的可信验证、Plugins。
   - 若面向更广的初学者，可前置或合并 **《Claude Code 101》**（12 课｜Explore-Plan-Code-Commit、Context Management、`CLAUDE.md`、Subagents、Skills、MCP、Hooks）。
2. **《AI 原生 SDLC 实践手册》**（`ai-native-sdlc-playbook`｜14 课｜1.5h｜中文齐全）
   - 篇幅与 `ai-fluency`（14 课）一致，站在团队软件工程全生命周期视角，把 Plan Mode、`CLAUDE.md`、Skills 沉淀组织知识、并行子代理、反馈闭环、CI 持续评测、Hooks 审批闸门与度量指标串成完整闭环。

### 优先级 P2：打包一套「Agent 工程核心三件套」（合计 14 课，全中文）
将三门短小精悍的原子专题课合为一个合集（或各自独立小专题）：
- **《Evals 入门》**（`introduction-to-evals`｜4 课 + 1 测验｜1h）：选型 → 最小可用 Eval → 先改 Prompt 再升模型 → 生产 Evals。
- **《智能体技能入门》**（`introduction-to-agent-skills`｜6 课｜1h）：Skills 编写、多文件结构、特性对比、分享与排错。
- **《子代理简介》**（`introduction-to-subagents`｜4 课｜30m）：独立上下文并行拆任务的边界与设计。

### 优先级 P3：硬核技术专题（Context Engineering / MCP / 科研工作流）
- **《Give Claude the right context》**（11 课｜2h｜⚠️ 纯英文，需翻译整理）：Files API、Citations、Prompt Caching、Batch API、Token 消耗排查、长周期 Agent 的 **Compaction** 与 **Memory Tool**。工程价值极高。
- **MCP 系列**：`introduction-to-model-context-protocol`（10 课，中文）+ `model-context-protocol-advanced-topics`（11 课，中文，含 Sampling / Notifications / Roots / StreamableHTTP）+ `build-an-mcp-server`（13 课，纯英文）。
- **《面向科学家的 AI 熟练度（测试版）》**（`ai-fluency-for-scientists`｜40 课｜3h｜中文）：体量偏长但心法极细（反向采访、先干活再提炼 Skill、给 Skill 写 Eval、做小 Benchmark 跑两次验证），适合提炼为高阶工作流专题，不必 40 课逐篇硬翻。

---

## 三、全站 32 门课程完整清单

### 1. AI Fluency & 底层心智模型（12 门，全中文）

| Slug | 官方中文名 | 课时 / 测验 | 时长 | 中文 | 备注 |
| --- | --- | --- | --- | --- | --- |
| `ai-fluency-framework-foundations` | AI Fluency：框架与基础 | 14 课 · 1 测验 | 4h | ✅ | **已完成**（`ai-fluency/`，CC BY-NC-SA 4.0） |
| `ai-capabilities-and-limitations` | AI 能力与局限 | 13 课 · 1 测验 | 3.5h | ✅ | **P0 推荐**：大模型底层心智模型 |
| `ai-fluency-for-builders` | AI Fluency：面向开发者 | 9 课 · 1 测验 | — | ✅ | 代码甄别、UX 甄别、为产出负责 |
| `ai-fluency-for-scientists` | 面向科学家的 AI 熟练度（测试版） | 40 课 | 3h | ✅ | 宝藏长课：Skill 提炼、Eval、小 Benchmark |
| `ai-fluency-for-creative-work` | AI Fluency：用于创意工作 | 8 课 · 1 测验 | — | ✅ | 创意与内容生产场景 |
| `ai-fluency-for-students` | AI Fluency：面向学生 | 5 课 · 1 测验 | — | ✅ | 学术与求职场景 |
| `ai-fluency-for-small-businesses` | AI Fluency：面向小型企业 | 8 课 · 1 测验 | — | ✅ | 小微企业落地 |
| `ai-fluency-for-nonprofits` | AI Fluency：面向非营利组织 | 9 课 · 1 测验 | — | ✅ | 非营利组织场景 |
| `ai-fluency-for-educators` | AI Fluency：面向教育工作者 | 4 课 · 1 测验 | — | ✅ | 高等教育教师 |
| `ai-fluency-for-k-12-educators` | AI Fluency：面向 pK–12 教育工作者 | 10 课 · 1 测验 | — | ✅ | 基础教育教师 |
| `ai-fluency-for-pk-12-train-the-trainer` | AI Fluency：面向 pK–12 培训师培训 | 4 课 | — | ✅ | 师资培训 |
| `teaching-ai-fluency` | AI Fluency：面向引导者 | 7 课 · 1 测验 | — | ✅ | 课程设计与教学评估 |

### 2. Claude Code & Agent 工程（6 门，全中文）

| Slug | 官方中文名 | 课时 / 测验 | 时长 | 中文 | 核心看点 |
| --- | --- | --- | --- | --- | --- |
| `claude-code-101` | Claude Code 101 | 12 课 · 1 测验 | 1.5h | ✅ | Explore-Plan-Code-Commit、上下文、`CLAUDE.md`、Hooks |
| `claude-code-in-action` | Claude Code 实战 | 9 课 · 1 测验 | 1h | ✅ | **P1 推荐**：长会话、验证 Skill、Headless、CI 审查、无人值守 |
| `ai-native-sdlc-playbook` | AI 原生 SDLC 实践手册 | 14 课 | 1.5h | ✅ | **P1 推荐**：全生命周期 AI 原生研发闭环 |
| `introduction-to-agent-skills` | 智能体技能入门 | 6 课 | 1h | ✅ | **P2 推荐**：可复用指令包编写、多文件与排错 |
| `introduction-to-subagents` | 子代理简介 | 4 课 | 30m | ✅ | **P2 推荐**：独立上下文并行委派 |
| `introduction-to-evals` | Evals 入门 | 4 课 · 1 测验 | 1h | ✅ | **P2 推荐**：最小 Eval、先调 Prompt 再换模型 |

### 3. 上下文工程、工具调用 & MCP 协议（5 门，3 门中文 / 2 门纯英文）

| Slug | 官方中文名 / 英文名 | 课时 / 测验 | 时长 | 中文 | 核心看点 |
| --- | --- | --- | --- | --- | --- |
| `give-claude-the-right-context` | Give Claude the right context | 11 课 · 1 测验 | 2h | ❌ | Files API、Caching、Batch、Token 排查、Compaction、Memory Tool |
| `tool-use-with-the-messages-api` | 使用 Messages API 进行工具使用 | 9 课 · 1 测验 | 1.5h | ✅ | Strict Tool Use、并行/流式调用、Code/Web/Computer Use、降本 |
| `introduction-to-model-context-protocol` | 模型上下文协议简介 | 10 课 · 1 测验 | 1h | ✅ | Python SDK 手写 Server/Client、Tools/Resources/Prompts、Inspector |
| `model-context-protocol-advanced-topics` | Model Context Protocol: 高级主题 | 11 课 · 1 测验 | 1.5h | ✅ | Sampling、Notifications、Roots、stdio vs StreamableHTTP |
| `build-an-mcp-server` | Build an MCP server | 13 课 · 1 测验 | 2.5h | ❌ | 封装外部 API、工具描述、可操作报错、HTTP 部署与鉴权 |

### 4. 人机协作与新产品工作流（3 门，全中文）

| Slug | 官方中文名 | 课时 / 测验 | 时长 | 中文 | 核心看点 |
| --- | --- | --- | --- | --- | --- |
| `building-effective-human-agent-teams` | 构建高效的人机协作团队（测试版） | 5 课 · 1 测验 | 45m | ✅ | 从 Single-player 到 Multiplayer AI 团队检查清单 |
| `introduction-to-claude-cowork` | Claude Cowork 简介 | 14 课 · 1 测验 | 2.5h | ✅ | 定时任务、Task Loop、大规模调研、插件、Chrome/M365 |
| `introduction-to-claude-tag` | Claude Tag 简介 | 11 课 · 1 测验 | 2.5h | ✅ | 团队频道协作、主动回复（Proactivity）、周期工作 |

### 5. 入门通识、企业部署与 API 全家桶（6 门，全中文）

| Slug | 官方中文名 | 课时 / 测验 | 时长 | 中文 | 核心看点 |
| --- | --- | --- | --- | --- | --- |
| `claude-101` | Claude 101 | 9 课 · 1 测验 | 1.5h | ✅ | 日常上手、Projects、Artifacts、Skills、工具连接 |
| `claude-platform-101` | Claude Platform 101 | 13 课 · 1 测验 | 1.5h | ✅ | API 入门、Agent Loop、Thinking、**Managed Agents** |
| `deploying-claude-enterprise-with-confidence` | 自信地部署 Claude Enterprise：塑造您的推广方案的五个决策 | 14 课 · 1 测验 | 2.5h | ✅ | 身份、访问、治理、成本、可见性五大企业落地决策 |
| `building-with-the-claude-api` | 使用 Claude API 构建 | 67 课 · 8 测验 | 9h | ✅ | 旗舰大课：API/Eval/Prompt/Tool Use/RAG+BM25/MCP/Agents 编排 |
| `claude-with-amazon-bedrock` | 通过 Amazon Bedrock 使用 Claude | 65 课 · 8 测验 | 8h | ✅ | AWS Bedrock 对应版 |
| `claude-with-google-cloud-s-vertex-ai` | 在 Google Cloud 上使用 Claude | 66 课 · 9 测验 | 8.5h | ✅ | Google Vertex AI 对应版 |

---

## 四、重点候选课详细课时清单（可直接用于排期与拆章）

<details>
<summary>点击展开 6 门高优先级课程的官方课时 slug</summary>

### 1. `ai-capabilities-and-limitations`（14 页）
1. `intro-to-ai-capabilities-and-limitations`
2. `what-we-mean-by-ai`
3. `how-ai-gets-its-character`
4. `next-token-prediction` / `try-it-out`
5. `knowledge` / `try-it-out-31vzkl2dgi907`
6. `working-memory` / `try-it-out-q7hdjm9twcbt`
7. `steerability` / `try-it-out-y02xgkpa6wa7`
8. `when-properties-collide`
9. `next-steps` / `course-quiz`

### 2. `claude-code-in-action`（10 页）
1. `steering-long-sessions`
2. `a-claude-md-that-follows`
3. `verification-skills`
4. `permission-modes`
5. `hooks`
6. `routines-and-headless`
7. `github-actions-and-code-review`
8. `trust-it-verifying-unsupervised-runs`
9. `plugins`
10. `course-quiz`

### 3. `ai-native-sdlc-playbook`（14 页）
1. `introduction`
2. `capture-intent`
3. `requirements-and-design`
4. `plan-mode`
5. `claude-md`
6. `skills-as-institutional-knowledge`
7. `parallel-sessions-and-subagents`
8. `give-claude-a-feedback-loop`
9. `continuous-evals-in-ci`
10. `ai-in-the-pr-review-loop`
11. `hooks-as-approval-gates`
12. `ci-cd-integration-and-deployment`
13. `closing-the-loop-on-metrics`
14. `closing-thoughts-and-resources`

### 4. `introduction-to-evals`（5 页）
1. `when-to-use-what-model`
2. `build-a-minimum-viable-eval`
3. `iterate-the-prompt-before-you-upgrade-the-model`
4. `evals-in-production`
5. `course-quiz`

### 5. `introduction-to-agent-skills`（6 页）+ `introduction-to-subagents`（4 页）
- Skills：`what-are-skills` → `creating-your-first-skill` → `configuration-and-multi-file-skills` → `skills-vs-other-claude-code-features` → `sharing-skills` → `troubleshooting-skills`
- Subagents：`what-are-subagents` → `creating-a-subagent` → `designing-effective-subagents` → `using-subagents-effectively`

### 6. `give-claude-the-right-context`（12 页，纯英文）
1. `send-an-image-or-a-pdf`
2. `reuse-a-file-by-its-id`
3. `turn-on-citations`
4. `pass-retrieved-passages-as-search-results`
5. `count-tokens-before-you-send`
6. `cache-the-part-every-request-shares`
7. `cache-a-long-conversation`
8. `send-many-requests-in-one-batch`
9. `find-where-an-agents-tokens-go`
10. `add-compaction-to-a-long-running-agent`
11. `add-the-memory-tool-to-a-long-running-agent`
12. `course-quiz`

</details>

---

## 五、接下来的工作准备清单（Action Items）

1. **定下下一门课的选题**：
   - 推荐优先从 **《AI 能力与局限》**（接 `ai-fluency`）或 **《Claude Code 实战》 / 《AI 原生 SDLC 实践手册》**（接工程热点）中选一门先开干。
2. **核对目标课程的版权/开源协议（发布前必做）**：
   - `ai-fluency-framework-foundations` 明确采用 **CC BY-NC-SA 4.0**，允许合规整理发布；
   - 其余课程（尤其是工程类）在动笔前先核实页面/讲义中的版权声明：若为 CC 协议可沿用「据官方文字记录整理」模式；若为 All Rights Reserved，则改为**参考知识框架的原创图文课**（类似 `java/` 目录的做法），仅标注参考来源。
3. **升级通用抓取脚本**：
   - 基于 [`tools/fetch-ai-fluency.mjs`](../tools/fetch-ai-fluency.mjs) 抽出一份通用版 `tools/fetch-claude-academy.mjs <course-slug> [--lang zh-CN|en]`：
     - 自动从 `sitemap.xml` 或课程首页读取课时列表，免去手动维护 `LESSONS` 数组；
     - 为 `curl` 加上 `--http1.1` 与自动重试机制（本次实测 macOS LibreSSL 偶发 `SSL_ERROR_SYSCALL`，加退避重试即可稳定拉取）。
4. **启用本机 Chrome MCP（按需）**：
   - 刷新 MCP 配置后，在 Chrome 打开 `chrome://inspect/#remote-debugging` 勾选 **Enable remote debugging**，即可让 Agent 直接读取你已登录的 Chrome 页面，方便核查互动组件、测验题目和页面视觉参考。
