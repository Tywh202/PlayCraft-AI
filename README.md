2026 AI Vibe Coding 大赛  
主办单位｜香港中文大学（深圳）人文社科学院跨文化交流学科部

2026 AI Vibe Coding Competition  
Presented by the Division of Intercultural Communication  
School of Humanities and Social Science  
The Chinese University of Hong Kong, Shenzhen

# PlayCraft AI / 课游工坊

把一份课件变成可以玩的练习。学生用自己的讲义预习、复习，教师可以拿一段教材组织课堂热身。每个人带来的资料不同，游戏里的笔记、题目、提示和解析也随之变化。[打开作品](https://tywh202.github.io/PlayCraft-AI/)

## 评委试玩

在首页任选一款游戏，点 **用我的课件**，选择文件和题目语言，再点 **生成并进入游戏**。支持含正文的 PDF、PPTX、DOCX、TXT 和 Markdown。可选一至四个文件，每份上限 24 MiB。若资料只有扫描图片，请先导出带文字层的版本。长课件会抽样，专练某一章时可以单独上传那一章。手边没有课件时，可以从首页直接进入内置课程。

| 游戏 | 进游戏后可以做什么 |
| --- | --- |
| 智域矩阵 | 选学派，在星图上选一个知识点。读据点手册、答题出招、训练伙伴，再去挑战首领。内置课程《从文物读中国历史》从器物铭文、地图和档案入手。[史料来源](docs/history-sources.md) |
| 灯路远征 | 用 WASD 走近角色，按 F 交谈。沿途收集课程笔记，遇敌时打开手记，回到题目作答。E 打开背包。远征分八章，另有伙伴与试炼塔。 |
| 投篮配对 | 读球上的题目，瞄准写有答案的篮板投球。赛后看逐题结果，重练薄弱的知识点。 |

**资料和费用**　浏览器提取所选文件的正文。点击生成后，项目服务把抽取的片段和出处交给官方 DeepSeek Flash，请求由项目方的服务端凭证支付。评委无需登录或填写密钥。原文件留在浏览器，模型会收到用于出题的文字。生成的游戏和进度保存在当前浏览器中。选择语言会改变教学内容的语言，原文引句保留原样。若资料缺少正文或模型暂时不可用，界面会说明原因，可以重试或切回内置课程。

**自定义模型**　上传页默认使用项目的 DeepSeek Flash。若生成服务报错，可以重试，也可以展开“自定义模型”，勾选“使用我自己的模型服务”。选择 OpenAI Chat Completions、Anthropic Messages 或 Gemini generateContent，填写你信任的服务商提供的 HTTPS Base URL、模型 ID 和 API Key，再次生成。此时浏览器把凭证直接发给你指定的服务商，凭证仅在本页内存中使用。该服务商需要允许浏览器跨域访问。

## 试玩反馈和开发分工

四名同学合作制作了大学课程项目，随后为比赛整理和改进了这个公开版本。团队负责 Agent 与工具调用、资料理解、游戏交互、系统集成。我们使用 ChatGPT 讨论玩法，使用 Codex 和 Antigravity 中的 Gemini 编写代码、调试和做实机测试。模型生成内容后，团队决定哪些改动可以进入游戏。

- **组内试玩者 A** 上传英文力学卷，选中文，却被问到考试前言和题干相邻的句子。团队改为保留一道题的完整条件、单位和出处，并把出题语言纳入校验。
- **组内试玩者 B** 的截图里，课程号和幻灯片标题都成了答案。团队过滤封面、目录和教学目标，又把笔记放进战斗，让第一次见到概念的人也能查到依据。第二条反馈由同伴附截图转述。[四轮对话与代码](docs/AI-COLLABORATION.md)

## English

PlayCraft AI turns course materials into games for students preparing for class or revising, and for teachers running a short class exercise. Open the site, choose **English**, pick a game, and select **Use my course**. Choose one to four files, set the language for the notes and questions, and select **Generate and play**. Searchable PDF, DOCX, PPTX, TXT and Markdown files are supported, up to 24 MiB per file. Long documents are sampled. Upload one chapter to practise that chapter in detail. Each card also offers a built-in game. [Open the games](https://tywh202.github.io/PlayCraft-AI/)

- **Noesis Matrix** builds a star map with a manual and challenges at each stop. Choose a faction, study a topic, recruit allies and fight bosses. The built-in course explores Chinese history through objects and primary evidence.
- **Lantern Road** is an eight-chapter expedition. Use WASD to walk, F to talk and E to open the inventory. Collect course notes and consult them during combat.
- **Basketball Match** puts a course question on the ball and the choices on the backboards. Review the results after playing and practise the concepts you missed.

The browser reads the files locally. Generating a course sends selected passages and source labels to the project's service and the official DeepSeek Flash API. The project pays for these requests. Players can start without an API key or account. Game progress is stored in the same browser. Image-only documents require a text layer for the public upload route.

If the project service is unavailable, open **Custom model (optional)** on the upload screen and enable your own service. Choose OpenAI Chat Completions, Anthropic Messages or Gemini generateContent, enter the trusted HTTPS Base URL, model ID and API key, then generate again using the same files. This route sends your key directly to your provider and keeps it in page memory. The provider must allow cross-origin requests from a browser.

Four classmates developed the original course project and prepared this edition for the competition. We used ChatGPT for design discussions, Codex and Gemini in Antigravity for implementation and testing. One student encountered an English exam preface in a Chinese-language game. Another shared a screenshot of slide headings presented as answers. Their feedback led to complete source-based questions, language checks, cover-page filtering and notes that can be read during battle. [Playtest decisions and implementation](docs/AI-COLLABORATION.md)

## 本地开发 / Local development

需要 Python 3.11 或更新版本。下列命令在仓库根目录执行，启动后终端会给出本机地址。

~~~sh
python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
# macOS / Linux
# source .venv/bin/activate
python -m pip install -r requirements.txt
python run.py
~~~

本地 FastAPI 的首页是投篮工作台，页头有两个 RPG 入口。公开三款游戏的选择页在 `deploy/portal/`。本机可通过服务端环境变量 `DEEPSEEK_API_KEY` 启用文本模型。图像资料需要另配视觉服务。The native app serves the basketball studio at its root with both RPGs in the header. The public portal and its browser runtime are under `deploy/`.

| 目录 | 用途 / Contents |
| --- | --- |
| `agent/`、`backend/` | 工具调用、资料读取、题目校验、存档、战斗规则 / agents, ingestion, persistence and game rules |
| `public/` | 可操作的三款游戏、素材及其出处 / playable clients and asset credits |
| `deploy/` | 公开入口、浏览器运行组件和课程服务 / portal, browser runtime and course service |
| `docs/`、`schemas/`、`tests/` | 协作日志、接口协议、合同样例和回归测试 / development records, data contracts and regression checks |

[发布、模型服务与验收 / Hosting and release checks](deploy/README.md)
