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
| 智域矩阵 | 选学派，在星图上选一个知识点。读据点手册、答题出招、训练伙伴，再去挑战首领。内置课程《从文物读中国历史》从器物铭文、地图和档案入手。[史料来源](https://www.google.com/search?q=docs/history-sources.md) |
| 灯路远征 | 用 WASD 走近角色，按 F 交谈。沿途收集课程笔记，遇敌时打开手记，回到题目作答。E 打开背包。远征分八章，另有伙伴与试炼塔。 |
| 投篮配对 | 读球上的题目，瞄准写有答案的篮板投球。赛后看逐题结果，重练薄弱的知识点。 |

**资料和费用** 浏览器提取所选文件的正文。点击生成后，项目服务把抽取的片段和出处交给官方 DeepSeek Flash，请求由项目方的服务端凭证支付。评委无需登录或填写密钥。原文件留在浏览器，模型会收到用于出题的文字。生成的游戏和进度保存在当前浏览器中。选择语言会改变教学内容的语言，原文引句保留原样。若资料缺少正文或模型暂时不可用，界面会说明原因，可以重试或切回内置课程。

**自定义模型** 上传页默认使用项目的 DeepSeek Flash。若生成服务报错，可以重试，也可以展开“自定义模型”，勾选“使用我自己的模型服务”。选择 OpenAI Chat Completions、Anthropic Messages 或 Gemini generateContent，填写你信任的服务商提供的 HTTPS Base URL、模型 ID 和 API Key，再次生成。此时浏览器把凭证直接发给你指定的服务商，凭证仅在本页内存中使用。该服务商需要允许浏览器跨域访问。

## 试玩反馈和开发分工

三名同学合作制作该项目，团队负责 Agent 与工具调用、资料理解、游戏交互、系统集成。我们使用 ChatGPT 讨论玩法，使用 Codex 和 Antigravity 中的 Gemini 编写代码、调试和做实机测试。模型生成内容后，团队决定哪些改动可以进入游戏。

* **试玩者 A** 上传英文力学卷，选中文，却被问到考试前言和题干相邻的句子。团队改为保留一道题的完整条件、单位和出处，并把出题语言纳入校验。
* **试玩者 B** 的截图里，课程号和幻灯片标题都成了答案。团队过滤封面、目录和教学目标，又把笔记放进战斗，让第一次见到概念的人也能查到依据。第二条反馈由同伴附截图转述。[四轮对话与代码](https://www.google.com/search?q=docs/AI-COLLABORATION.md)

## English

Turn a set of course materials into a playable exercise. Students can use their own handouts to preview or review, while teachers can use a textbook excerpt for a classroom warm-up. Depending on the materials each person brings, the in-game notes, questions, hints, and explanations adapt accordingly. [Open the project](https://tywh202.github.io/PlayCraft-AI/)

### Judge Playtest

Pick any game on the home page, click **Use my course**, select your files and question language, and then click **Generate and play**. Supports text-based PDF, PPTX, DOCX, TXT, and Markdown files. You can select one to four files, up to 24 MiB each. If your material consists only of scanned images, please export a version with a text layer first. Long course materials are sampled; to focus on a specific chapter, upload that chapter alone. If you don't have materials on hand, you can jump straight into a built-in course from the home page.

| Game | What you can do in-game |
| --- | --- |
| Noesis Matrix | Choose a faction and pick a knowledge point on the star map. Read the stronghold manual, answer questions to attack, train allies, and challenge the boss. The built-in course, *Reading Chinese History Through Artifacts*, starts with artifact inscriptions, maps, and archives. [Historical sources](https://www.google.com/search?q=docs/history-sources.md) |
| Lantern Road | Use WASD to approach characters and press F to talk. Collect course notes along the way; when encountering enemies, open your journal and return to the questions to answer. Press E to open your inventory. The expedition spans eight chapters, plus allies and a Trial Tower. |
| Basketball Match | Read the question on the ball and shoot at the backboard displaying the correct answer. Review question-by-question results after the match and re-practise weak knowledge points. |

**Data and Costs** The browser extracts text from your selected files. After clicking generate, the project service sends the extracted passages and sources to the official DeepSeek Flash API, paid for using the project's server-side credentials. Judges do not need to log in or enter an API key. Original files remain in the browser, while the model receives the text used for question generation. Generated games and progress are saved in the current browser. Selecting a language changes the language of the instructional content, while original quotes remain as-is. If the material lacks extractable text or the model is temporarily unavailable, the interface will explain why, and you can retry or switch back to a built-in course.

**Custom Model** The upload page uses the project's DeepSeek Flash by default. If the generation service returns an error, you can retry, or expand **Custom model** and check **Use my own model service**. Choose OpenAI Chat Completions, Anthropic Messages, or Gemini generateContent, enter the HTTPS Base URL, Model ID, and API Key from a provider you trust, and generate again. In this mode, the browser sends your credentials directly to your specified provider, keeping them strictly in current page memory. The provider must allow cross-origin (CORS) requests from a browser.

### Playtest Feedback and Development Roles

Three classmates collaborated on this project, taking charge of agents and tool calling, material comprehension, game interaction, and system integration. We used ChatGPT to brainstorm gameplay mechanics, and Codex along with Gemini in Antigravity to write code, debug, and run on-device testing. After models generated content, the team decided which changes made it into the game.

* **Playtester A** uploaded an English mechanics exam paper, selected Chinese, and was asked questions about sentences adjacent to the exam preface and question stems. The team updated the logic to preserve a question's complete conditions, units, and source, and added output language verification.
* **Playtester B** shared a screenshot where course codes and slide titles turned into answer choices. The team filtered out cover pages, tables of contents, and learning objectives, and made notes accessible during combat so even those encountering a concept for the first time can look up the evidence. The second piece of feedback was relayed by a teammate with an attached screenshot. [Four rounds of dialogue and code](https://www.google.com/search?q=docs/AI-COLLABORATION.md)

## 本地开发 / Local development

需要 Python 3.11 或更新版本。下列命令在仓库根目录执行，启动后终端会给出本机地址。

Python 3.11 or newer is required. Run the following commands in the repository root directory; the terminal will display the local address once started.

```sh
python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
# macOS / Linux
# source .venv/bin/activate
python -m pip install -r requirements.txt
python run.py

```

本地 FastAPI 的首页是投篮工作台，页头有两个 RPG 入口。公开三款游戏的选择页在 `deploy/portal/`。本机可通过服务端环境变量 `DEEPSEEK_API_KEY` 启用文本模型。图像资料需要另配视觉服务。

The local FastAPI home page is the basketball studio, with two RPG entry points in the header. The selection page for the three public games is located in `deploy/portal/`. Locally, the text model can be enabled via the server-side environment variable `DEEPSEEK_API_KEY`. Image-based materials require a separate vision service configuration.

| 目录 / Directory | 用途 / Contents |
| --- | --- |
| `agent/`、`backend/` | 工具调用、资料读取、题目校验、存档、战斗规则 / Tool calling, material reading, question verification, save states, and combat rules |
| `public/` | 可操作的三款游戏、素材及其出处 / Playable versions of the three games, assets, and their credits |
| `deploy/` | 公开入口、浏览器运行组件和课程服务 / Public portal, browser runtime components, and course service |
| `docs/`、`schemas/`、`tests/` | 协作日志、接口协议、合同样例和回归测试 / Collaboration logs, interface protocols, contract samples, and regression tests |

[发布、模型服务与验收 / Hosting and release checks](https://www.google.com/search?q=deploy/README.md)
