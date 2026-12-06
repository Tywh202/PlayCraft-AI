# 从文物读中国历史 / Chinese History Through Objects

课程用六件文物或遗产地练习阅读铭文、地图、图像和馆藏记录。点开智域矩阵任一节点的手记，在“查阅来源”一栏可打开对应馆藏或遗产档案。六章各有六个知识点，每点有两道问题。题目、解释和英文笔记由项目为这些练习重新编写。网页上的藏品图像未被复制到游戏内。

The course teaches students how to read inscriptions, maps, pictures and museum records. Each of its six chapters has six topics, with two questions per topic. Each node links to its source in the study notes. The team wrote the lesson text, questions and English edition for this project. The museum images remain on the museums’ websites.

| 章节 / Chapter | 用档案核查什么 / What to check | 来源 / Sources |
| --- | --- | --- |
| 秦国的一升有多大 / Measuring a Qin sheng | 分开看公元前344年造器、公元前221年补刻诏文。区分量器、诏文与实地执行的证据。 / Separate manufacture from the later decree, and imperial policy from evidence of local use. | [上海博物馆“商鞅方升”](https://www.shanghaimuseum.net/mu/show/202411/4335e32d-3cce-4602-955b-17ed7e0b9e59/), [中国国家博物馆“秦始皇、秦二世双诏版”](https://www.chnmuseum.cn/zp/zpml/csp/202008/t20200826_247416.shtml) |
| 长安与天山 / The Silk Roads | 在长安—天山廊道上定位绿洲、驿站、关隘和寺院。联合国教科文组织这项遗产认定涵盖33个组成部分。 / Trace a corridor through oases, relay stations, passes and shrines. The 33 components belong to this specific World Heritage inscription. | [UNESCO, Routes Network of Chang’an–Tianshan Corridor](https://whc.unesco.org/en/list/1442/) |
| 莫高窟 / Mogao | 比较壁画、彩塑与第17窟保存的文书。把制作时间、发现地点和今天的收藏地点分别记录。 / Compare wall paintings, sculpture and materials from Cave 17. Catalogue date, findspot and present collection separately. | [UNESCO, Mogao Caves](https://whc.unesco.org/en/list/440/), [International Dunhuang Programme, What Was Stored in Cave 17?](https://idp.bl.uk/discover/learning/dunhuang/dunhuang-articles/cave-17-the-library-cave/what-was-stored-in-cave-17/) |
| 大运河 / The Grand Canal | 追踪各时期的水网，说明运粮、连接水系、调节水位所需的设施。 / Examine how existing reaches were linked, how grain moved and how locks handled differences in water level. | [UNESCO, The Grand Canal](https://whc.unesco.org/en/list/1443/) |
| 一卷印于868年的《金刚经》 / A printed Diamond Sutra | 在卷首、接缝和题记寻找印刷、形制、年代和施主的证据。馆藏编号 Or.8210/P.2。 / Look for evidence of production, construction, date and dedication. Shelfmark Or.8210/P.2. | [International Dunhuang Programme, object record](https://idp.bl.uk/collection/51FDAEAFB4A24E2E9981692A98130BC8/), [IDP, Buddhist texts: The Diamond Sutra](https://idp.bl.uk/discover/learning/buddhism-on-the-silk-roads/articles/buddhism-on-the-ground/buddhist-texts-the-diamond-sutra/) |
| 跟张择端进汴京 / A walk through Song Kaifeng | 随《清明上河图》手卷从郊外走向汴河、虹桥和城门。把图像所画与人口等需要其他记录的推断分开。 / Follow the painted journey into Kaifeng, tracing what is pictured and where a historian would need a second source. | [故宫博物院“张择端清明上河图卷”](https://www.dpm.org.cn/collection/paint/228226.html), [故宫博物院院刊“张择端《清明上河图》卷新探”](https://www.dpm.org.cn/journal/247214.html) |

## 另外两款游戏 / The other two games

灯路远征的内置手册选取其中32条，每个地区四条。历史练习和游戏里的人物各有各的身份。赤翎、灰冠与沿途村镇属于远征故事中的虚构人物和地点。投篮热身选用四个便于读篮板的问题，分别考容量单位、运河船闸、印本题记和北宋都城。

Lantern Road uses a pocket edition of 32 topics, four per region. Kestrel, Ashcrown and the places in the adventure are fictional. The basketball warm-up uses four short questions about a unit of capacity, navigation locks, a printed colophon and the Northern Song capital.

六章编辑文件在 `backend/rpg/history/`。更新后运行 `python scripts/refresh_history_samples.py`，可同步两种语言的灯路随身手册和独立战场示例。篮球四题按篮板字数另行编辑，保存在 `backend/fixtures/court-zh.json` 与 `court-en.json`。

The chapter files live in `backend/rpg/history/`. After editing them, run `python scripts/refresh_history_samples.py` to rebuild the two pocket guides and standalone battle handouts. The shorter basketball questions live in `backend/fixtures/court-zh.json` and `court-en.json`.
