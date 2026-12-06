# 课游工坊的四轮 AI 协作记录

四名同学共同开发了课游工坊。引文摘自同学给 AI 的关键 Prompt。第一轮涉及两位组内试玩者，一位亲自上传了试卷，另一位的结果由同伴附截图转述。文中分别标明了试玩中发生的事，以及后来用于复查的测试样例。

## 第一轮　一道题究竟在考什么？

> “我放进去一个物理试卷作为测试，题目居然在考察前言部分，而且句子也不完整”
>
> “明明选择中文，但题干居然是英文的”

**试玩时看到了什么**　一位同学用英文物理卷生成中文关卡，游戏竟然问到试卷前言和题干的上下句。另一位同学的截图里，系统把课件标题塞进英文题干，让人在课程号、Goal 和 Lecture 1 之间选答案。熟悉这门课的人仍然无从下手。把这道题翻成中文，考的也依然是封面。

**我们怎样改要求**　我们把“根据课件出题”拆成三个可以单独核对的问题。选中的内容值得考吗？解题所需的条件和所求量齐全吗？学生能用自己选的语言读懂题干、选项和解析吗？Codex 据此修改试卷读取和出题流程。原题的条件与小问一起保留。公开版要求模型用玩家选定的语言写题，另交一段原文作为依据。服务端会到指定段落里逐字查找这段引文。线上指令中有一句原话：“Preserve the substance of past exam questions but never test sentence continuation, page headers, chapter numbers or phrasing.” 这条要求保留原题考查的内容，也直接点出了试玩时遇到的续句问题。[试卷读取与回归样例](../tests/test_exam_material.py#L12)｜[语言回归](../tests/test_question_language.py)｜[线上模型的指令和校验](../deploy/course-service/worker.mjs)

**怎么判断改对了**　我们用一份专门构造的四页英文卷复现问题。前两页放考试时间和公式摘要，第三页给出飞轮的角加速度以及第 4 秒的角速度，第四页接着问角位移。第一小题的中文题干仍要问“初始角速度”，答案应为 4 rad/s。第二小题要能追溯到第 3–4 页。另一个样例把课程号、Lecture 1、Goal 和一句关于计算器的有效定义放在一起，检查最后保留下来的证据确实出自正文第 4 行。这两份都是回归样例，方便其他人重跑。[四页试卷的预期结果](../tests/test_exam_material.py#L27)｜[封面与正文混排测试](../tests/test_course_sources.py#L13)

## 第二轮　第一次接触这个概念，答题前能去哪里学？

> “我们现在的做题模式，需要用户先学习过相关知识，才能知道题目如何作答。”
>
> “玩家收集后，可以在战斗中打开笔记查看这些知识点，来作答。”

**试玩时看到了什么**　原型已经能出题、判分、播放攻击动画。遇到陌生概念时，玩家面对四个选项，沿路搜集的剧情线索却帮不上忙。团队把验收顺序往前挪了一步。我们先看玩家能否在提交答案前找到依据，再看游戏怎样判分。

**我们和 AI 分别做了什么**　团队指定了两个学习时机。玩家在地图上遇到人物或调查地点时学一条，交手时可以随时翻回去。出题模型根据同一段课程资料撰写解释、例子和应用题。Codex 把条目接入人物对话、地点和随身手记，并保留原文出处。我们要求合上手记后回到刚才那道题，保留已经点过的选项。手记里显示方法和出处，答案序号留给判分程序。玩家可以先猜一个答案，读完再决定要不要改。[手记的收集与检索](../backend/rpg/course_notes.py)｜[收集和读档测试](../tests/test_expedition_http.py#L53)

**怎么判断改对了**　浏览器用例放入两张内容固定的笔记“怎样算动能”和“合力改变速度”。测试先跟人物交谈，再去调查地点。进入战斗后先点一个选项，翻手记看公式，再合上。逐项比对前后的题目、选项、人物状态和回合记录，刷新后还能找回两条笔记。这验证了玩家确实可以边查边答。学习成绩是否因此提高，还需要由初学者做前后测。[战斗中翻手记的完整操作](../tests/browser/rpg-course-notes.spec.js#L29)

## 第三轮　把物理讲义换成历史材料，哪些东西随它改变？

> “玩家输入的课件必然有不同学科、不同知识点，那这三个例子就都不能用”
>
> “如果你想让玩家上传课件之后，Agent 自动在地图上生成对应实验场景，这也几乎不可能，因为这需要比较强力的Agent消耗不少时间才能完成，而且不能保证质量。所以你需要想通用的架构。”

**我们为什么推翻最初的设想**　讨论魔法学院时，AI 接连用光的反射举例。组员指出了这些例子的共同前提。只要把讲义换成历史，原来围绕反射设计的交互就得重做。如果每换一个知识点都要生成场景、交互规则和判分方式，团队很难在玩家开局前检查玩法是否成立。

**最终的分工**　团队决定让 AI 负责随课件变化的部分，包括概念、解释、例子、题目和出处。开发者负责地图、移动、战斗、计分和存档。以“两个市场怎样比较交来的粮食数量”为例，一条知识可以写成“先用同一标准校准量器”。投篮把问题放在球上，玩家要找写有相应做法的篮板。远征把方法写进手记，留到遇敌时查阅。智域矩阵把概念放到星图据点，学过后可以挑战。玩家只需选择想玩的那款。[三款游戏如何接收课程内容](../backend/authored_course.py)

**怎么判断改对了**　我们固定一份包含量器标准、器物铭年和出土环境的历史材料，分别交给三款游戏。测试检查球上是否出现输入的原题、这份材料能否开启八章远征、星图里的伙伴试炼题是否确实来自输入的题目。固定输入可以把“模型这次写了什么”和“游戏有没有接对内容”分开检查。另一次公开页面实测把关于抽样框、随机抽样和调查无应答的英文 Word、PPT 和 PDF 一起上传，选择中文后，智域矩阵生成了五条学习内容，出处覆盖三份文件。[历史样例和三个存档的断言](../tests/test_authored_course.py)

## 第四轮　评委从报名链接进来，能用自己的资料玩到哪一步？

> “我们项目的核心是让 AI 根据课件生成游戏内容，我希望评委从报名链接进去，也能用自己的资料体验两款 RPG。”
>
> “若临时key在测试时反复失败，也要提供给评委一个填写自定义key的机会（包括选取协议类型、baseurl、api-key）”

**报名页暴露的问题**　早期公开首页有三张游戏卡片，评委能打开三个内置演示，但用自己的讲义生成练习的入口只通向投篮。随后，公开课程服务的自动检查又报错了。团队由此定下一个发布条件。评委要能在自己选的游戏里认出刚上传的内容，并且真的用它完成一次操作。

**我们怎样取舍**　团队把“第一次来、没有账号、手上只有一份课件”定为正常试玩条件。Codex 在每张卡片上接了“用我的课件”，由服务端使用项目方凭证调用官方 DeepSeek Flash。默认服务连接失败时，系统会尝试备用线路。两条线路都失败，页面会保留已选文件，展开自定义模型设置。是否改用自己的密钥由评委决定。启用后可选协议、填服务地址和模型名，密钥从浏览器直接发给所选服务商。[上传页与失败后的处理](../deploy/portal/course/course.js)｜[模型请求与凭证去向](../deploy/portal/course/custom-provider.js)

**怎么判断改对了**　最后一次公开验收分别从三张卡片进入，上传同一份测试用的市场史讲义，调用真实模型，逐条核对返回的引文。验收脚本随后读取刚建的存档，在投篮里提交一次投球并取得判定，在远征里领到一条标有上传文件名的手记，在智域矩阵里打开新据点并完成一个判分回合。三个动作都成功才算通过。另一次故障演练让默认服务返回错误，检查改用自定义服务时仍能用原先选好的文件继续。区域备用服务有闲置休眠时间，部署说明保留了恢复步骤。[早期故障修复后的重测](https://github.com/Tywh202/PlayCraft-AI/actions/runs/47650060298/attempts/2)｜[三款游戏公开验收结果](https://github.com/Tywh202/PlayCraft-AI/actions/runs/47653499736)｜[验收脚本与测试讲义](../tests/release/anonymous-course.mjs)｜[部署与恢复说明](../deploy/README.md)

<details>
<summary>English reading guide</summary>

1. **What does the question actually test?** One student uploaded an English mechanics exam, selected Chinese and received questions about introductory text. Another showed a screenshot with a course code and slide headings as answer choices. The team checked the source, the conditions needed to solve each problem and the chosen language separately. A four-page regression exam puts a flywheel problem after two pages of front matter. Its Chinese version must still ask for initial angular velocity, yield 4 rad/s and preserve the page references for the follow-up question.
2. **Where can a beginner learn before answering?** The game could already grade a guess. A student asked for something a new player could read first. The team put source-based notes into conversations and landmarks, then made those notes available during combat. A browser test collects two controlled notes and selects an answer, opens the notebook, checks the formula and closes it. The question, selection and turn survive. This tests the opportunity to study during play. Learning gains would require a separate study with students.
3. **What changes when the subject changes?** The AI kept proposing optics experiments for a game expected to accept any course. A team member challenged the cost and reliability of generating a new interactive scene for every topic. The team kept the mechanics in code and let the model write the educational content. A fixed history packet tests what each game does with the same ideas. A separate live upload of English research-methods materials produced five Chinese study entries in Noesis Matrix with references to all three files.
4. **Can a judge play using their own handout?** All three demos opened, but only basketball exposed the upload route at first. A failed service check also showed why a recording alone would be weak evidence. The team made project-funded generation the default on all three cards and kept custom credentials optional. The public browser check uploaded a synthetic market-history handout through each card. It verified source quotations, a graded basketball attempt, a collected expedition note carrying the filename and a graded Matrix battle turn.

</details>

