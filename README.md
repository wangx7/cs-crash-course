# 图文版课程

把视频课程整理成一课一页的图文网页：正文据原课字幕整理，配手绘示意图，关键处附可以动手点的小演示，每篇末尾有小结和自测题。

在线阅读：<https://wangx7.github.io/cs-crash-course/>

## 目前的课程

| 目录 | 课程 | 说明 |
| --- | --- | --- |
| `cs/` | 计算机科学速成课（Crash Course Computer Science） | 原课 40 集逐集整理 + 7 集原创续集（2017 年之后的新变化）；`cs/dijkstra/` 是 Dijkstra 算法专题 |
| `java/` | Java 后端 · 图文课 | 原创课，没有对应视频。从一个请求讲起，走到语言、并发、数据库，再到 Spring 和微服务；计划约 86 篇，陆续更新中 |
| `ai-fluency/` | AI Fluency：框架与基础 · 图文版 | Anthropic 官方 AI 流畅度课程 14 课逐课收录：保留官方第一人称中文台词与讲义，并附 SVG 示意图、互动演示与课末自测 |
| `ai-capabilities/` | AI 能力与局限 · 图文版 | 《AI Fluency》官方姊妹篇（10 课）：原版第一人称中文台词 + 两阶段训练、四大核心属性、U 形记忆实验与故障诊断交互演示 |
| `claude-code/` | Claude Code 实战 · 图文版 | Anthropic 官方高阶 AI 编程课（9 课）：长会话引导、CLAUDE.md、验证技能、权限模式、Hooks、定时任务/Headless、GitHub Actions、无人值守验收与团队插件打包 |
| `ai-sdlc/` | AI 原生 SDLC 实践手册 · 图文版 | Anthropic 官方团队级研发转型手册（14 课）：覆盖规划、设计、构建、测试、部署与维护六大阶段，附完整模板、图解与自测 |
| `agent-core/` | Agent 工程核心三件套 · 图文版 | 三门原子级工程专题合集（14 课）：《Evals 入门》（4 课）+《智能体技能入门》（6 课）+《子代理简介》（4 课） |
| `mcp/` | MCP 协议从入门到进阶 · 图文版 | 官方 MCP 入门 + 高级主题双部曲合集（18 课）：Tools/Resources/Prompts、Sampling、Roots、STDIO 与 StreamableHTTP 传输层 |
| `tool-use/` | 使用 Messages API 进行工具使用 · 图文版 | Anthropic 官方 API 工具调用实战课（9 课）：Strict Tool Use、并行/流式调用、代码执行/网络搜索/Computer Use 与降本策略 |
| `context-engineering/` | 给 Claude 正确的上下文 · 中文汉化版 | 官方纯英文上下文工程神课完整汉化（11 课）：Files API、Citations、RAG、Prompt Caching、Batch API、Compaction 与 Memory Tool |
| `prompting/` | Claude 提示最佳实践 · 纯中文提示词版 | Anthropic 官方提示工程综合指南：保留完整技术要点，将全部英文示例提示词与安全指令块改写为可直接复制的纯中文版 |

## 目录结构

```
index.html            首页：全部课程
404.html              旧地址（根目录下的 NN.html、dijkstra/）自动跳到新位置
assets/cc.css, cc.js  所有课程共用的样式（含暗色模式）和交互辅助函数
cs/                   计算机科学速成课
java/                 Java 后端 · 图文课（原创）
ai-fluency/           AI Fluency：框架与基础（Anthropic 官方课程图文版）
ai-capabilities/      AI 能力与局限（Anthropic 官方课程图文版）
claude-code/          Claude Code 实战（Anthropic 官方课程图文版）
ai-sdlc/              AI 原生 SDLC 实践手册（Anthropic 官方课程图文版）
agent-core/           Agent 工程核心三件套：Evals × Skills × Subagents（合集图文版）
mcp/                  MCP 协议从入门到进阶（官方双部曲合集图文版）
tool-use/             使用 Messages API 进行工具使用（Anthropic 官方课程图文版）
context-engineering/  给 Claude 正确的上下文：上下文工程实战（官方英文神课中文汉化版）
prompting/            Claude 提示最佳实践（纯中文提示词版）
transcripts/<课程>/   逐集字幕文本（目前是黑马 Java 上部和 JavaWeb，备用）
docs/java-roadmap.md  Java 学习路线和课程清单
docs/java-course-outline.md  Java 后端课的主线和取舍依据
tools/bili-transcripts/  B 站合集 → 字幕文本的工具（字幕下载 + 本地 whisper 转写）
```

纯静态页面，没有构建步骤，直接打开 `index.html`，或在仓库根目录运行 `python3 -m http.server`。新增一门课的步骤见 `CLAUDE.md` 的 "Adding a new course"。

## 来源与协议

- **计算机科学速成课**：原作 Crash Course Computer Science（PBS Digital Studios），中英字幕来自 [1c7/Crash-Course-Computer-Science-Chinese](https://github.com/1c7/Crash-Course-Computer-Science-Chinese)。图文版以 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans) 协议发布，与原作一致，见 `LICENSE`。第 41–47 集续集是本项目的原创内容，不是 Crash Course 官方作品，同样以 CC BY-NC-SA 4.0 发布。
- **Java 后端 · 图文课**：原创内容，随本仓库以 CC BY-NC-SA 4.0 发布。文中引用的 [SpringBlade](https://github.com/chillzhuang/SpringBlade) 代码版权归原作者所有，按 Apache License 2.0 引用。各篇写作者见篇末署名。
- **AI Fluency：框架与基础**：原作 [AI Fluency: Framework & Foundations](https://academy.claude.com/zh-CN/courses/ai-fluency-framework-foundations)（© 2025 Rick Dakan, Joseph Feller, and Anthropic，CC BY-NC-SA 4.0）。图文版保留官方公开中文文字记录与讲义，同样以 CC BY-NC-SA 4.0 发布。
- **AI 能力与局限**：原作 [AI Capabilities and Limitations](https://academy.claude.com/zh-CN/courses/ai-capabilities-and-limitations)（© 2026 Anthropic PBC），正文保留官方公开中文文字记录与讲义，配套示意图、互动实验与自测仅供个人学习交流。
- **Claude Code 实战**：原作 [Claude Code in Action](https://academy.claude.com/zh-CN/courses/claude-code-in-action)（© 2026 Anthropic PBC），正文保留官方公开中文讲义与代码配置，配套示意图、互动演示与自测仅供个人学习交流。
- **AI 原生 SDLC 实践手册**：原作 [The AI-Native SDLC Playbook](https://academy.claude.com/zh-CN/courses/ai-native-sdlc-playbook)（© 2026 Anthropic PBC），正文保留官方公开中文实践手册与配置模板，配套示意图、互动演示与自测仅供个人学习交流。
- **Agent 工程核心三件套**：原作来自 Anthropic Claude Academy《Introduction to Evals》《Introduction to Agent Skills》《Introduction to Subagents》（© 2026 Anthropic PBC），正文保留官方公开中文台词与讲义，配套图解、互动速查与自测仅供个人学习交流。
- **MCP 协议从入门到进阶**：原作来自 Anthropic Claude Academy《Introduction to Model Context Protocol》与《Model Context Protocol: Advanced Topics》（© 2026 Anthropic PBC），正文保留官方公开中文讲义与示例代码，配套协议图解、互动选型与自测仅供个人学习交流。
- **使用 Messages API 进行工具使用**：原作 [Tool Use with the Messages API](https://academy.claude.com/zh-CN/courses/tool-use-with-the-messages-api)（© 2026 Anthropic PBC），正文保留官方公开中文讲义与示例代码，配套示意图、互动对比与自测仅供个人学习交流。
- **给 Claude 正确的上下文（上下文工程实战）**：原作 [Give Claude the right context](https://academy.claude.com/courses/give-claude-the-right-context)（© 2026 Anthropic PBC），正文由官方英文原课逐段完整汉化，配套示意图、互动速查与自测仅供个人学习交流。
- **Claude 提示最佳实践 · 纯中文提示词版**：原文来自 Anthropic [Claude Platform Docs](https://platform.claude.com/docs/zh-CN/build-with-claude/prompt-engineering/claude-prompting-best-practices)，本仓库将其中的英文提示词示例完整汉化以便中文查阅与复制，仅供个人学习。
- **`transcripts/` 里的字幕文本**：来自黑马程序员在 B 站发布的视频（BV17F411T7Ao 等），视频和字幕版权归原作者所有，仅供个人学习。
- 示意图、交互演示和“补充”内容的制作署名见各篇篇末。
