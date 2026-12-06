# 四轮试玩怎样改变了课游工坊

以下引文摘自团队的开发对话。两位组内试玩者亲自操作过原型，其中一位的结果由同伴附截图转述。我们把当时的问题和今天仍可检查的代码、测试放在一起。

## 1　卷子上的文字，哪些可以出题？

> “我放进去一个物理试卷作为测试，题目居然在考察前言部分，而且句子也不完整；并且明明选择中文，但题干居然是英文的——我猜仅仅因为原资料是英文的。”

试玩者接着指出，游戏在问他“有没有把整个试卷、甚至前言都背下来”。另一位成员给出的截图更容易复现：界面选了中文，英文题干却让人从课程号、Goal 和 Lecture 1 里选答案。题目在语法上可以成立，玩家掌握了课程知识也很难答。

**团队决定**　拿试卷首页和一道有完整条件的小问一起测。首页的时长、目录、授课目标应当被过滤。小问里的条件、数值、单位和出处应当保留。选择中文后，题干、提示和解析都要能用中文读。

**AI 协作与核验**　Codex 修改资料筛选和原题读取，团队用同一份材料复查。公开出题服务还会在原始片段中逐字查找题目引用的证据，找不到就退回这条内容。[封面与讲义测试](../tests/test_course_sources.py)　[模型出题服务](../deploy/course-service/worker.mjs)

## 2　第一次见到知识点，玩家靠什么判断？

> “我们现在的做题模式，需要用户先学习过相关知识，才能知道题目如何作答。”

> “玩家收集后，可以在战斗中打开笔记查看这些知识点，来作答。”

原先沿途收集的线索主要推进剧情。碰到陌生概念时，玩家手里只有四个选项。团队要求先让一个初学者找到解题依据，再讨论战斗特效。沿路能学到课程笔记，进战斗仍可以翻阅。答完后能看解析，再到原文核对。测试条件是玩家可以在同一场交手里完成“查笔记、回来作答”。[课程手记](../backend/rpg/course_notes.py)　[战斗手记浏览器用例](../tests/browser/rpg-battle-notes.js)

## 3　战斗结算时，角色究竟站在哪里？

> “战斗结束后，直接返回了初始点，不应在原位（触发战斗的地方）吗？”

这句话给了工程上可以定位的条件。小组先从出生点走到守卫面前，记住自己站的位置，再打完这场仗。胜利之后，回到交手处才能接着探索。本章的守卫和出口各管一步，玩家可以决定什么时候走向下一章。团队用这个走法核对场景切换和章节推进。[地图与操作说明](lantern-road.md)　[远征浏览器测试](../tests/browser/lantern-road.spec.js)

## 4　换一门课，游戏还能成立吗？

> “玩家输入的课件必然有不同学科、不同知识点，那这三个例子就都不能用；如果你想让玩家上传课件之后，Agent 自动在地图上生成对应实验场景，这也几乎不可能，因为这需要比较强力的Agent消耗不少时间才能完成，而且不能保证质量。所以你需要想通用的架构。”

团队保留三套可重复游玩的规则。模型读资料，写出带出处的知识条目和应用题。投篮把选项放在篮板上，远征把知识条目放进随身手记，星图把同一类条目变成可选的据点。换课之后，玩家已学会的操作仍然有效。到参赛版，团队又发现公开入口曾只允许投篮用自己的材料，于是在每款游戏卡片上都加了“用我的课件”。[三款游戏的入档代码](../backend/authored_course.py)　[同一份材料进入三款游戏的测试](../tests/test_authored_course.py)

## English reading guide

The team made four decisions after playtesting. First, an English mechanics paper exposed two independent defects. The generator had selected introductory text and had ignored the player's language choice. A second tester shared a screenshot of a question whose options were a course code and slide headings. The team made source evidence, complete questions and the requested teaching language separate acceptance criteria.

Second, players encountering a new topic needed something to read before answering. Lantern Road now keeps course notes accessible during combat. Third, a tester specified exactly where a hero should stand after winning. The team checked the return to the encounter point and the walk to the chapter exit. Finally, the team rejected building a bespoke simulation for every uploaded topic. The three games share an authored lesson format and keep their own battle rules, controls and save files. The linked tests allow another developer to repeat these checks.

