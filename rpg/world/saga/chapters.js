// Choice and speaker IDs are saved. Dialogue and its English edition share each beat.
const spoken = (speaker, zh, en) => ({speaker, text: [zh, en]});

export const acts = [
  {
    title: ["把桨手带上岸", "Get the rowers ashore"], art: "saga/ferry",
    speaker: ["守渡人苇舟", "Reed, the ferryman"],
    arrival: ["赤翎的马拴在柳下，人已上了逆流而上的灰冠军船。每喊一个名字，岸上就有人扔下行李去划桨。", "Kestrel’s horse waits by the willow. She is aboard Ashcrown’s ship heading upstream. Each name called sends a villager dropping their bags to take an oar."],
    conversation: [
      spoken("reed", "赤翎跳上了船。听船底那三长一短的敲击声，像不像她小时候叫你开门？", "Kestrel boarded the ship. Hear those three long knocks and one short under the hull? Just like when your sister used to knock on your door?"),
      spoken("reed", "拿着这半块虎符。你娘说孩子总会回来要它。我撑船，你去敲回去。", "Take this half-seal. Your mother said her children would return for it. I’ll hold the skiff. You knock back."),
      spoken("kestrel", "我在底下！桨手被铐成一排。脚边有把锁，船头有枚帅印。你能拿到哪个？", "Down here! Rowers are chained in a line. A lock at your feet, an officer’s seal on the prow. Which can you reach?"),
    ],
    choices: [
      {
        id: "ferry_child",
        label: ["砸开船牢", "Break open the brig"],
        reply: spoken("kestrel", "最后一个桨手上来了。抓紧我的手！得赶在白汐港的钟响之前离开，否则他们还会被抓回去。", "That’s the last rower. Take my hand! We need to get to Salt Harbor before the bell calls them back."),
        outcome: ["锁沉入水底。赤翎把桨手一个个推上小艇，最后才伸手拉你。「下游白汐港。那口钟再响，他们就完了。」", "The lock sinks. Kestrel pushes each rower into the skiff, then takes your hand. “Salt Harbor downstream. If that bell rings again, they’re done.”"],
        echo: ["获救的桨手熟悉水路，趁落潮送你们抵达钟楼脚下。", "The freed rowers know these shoals. They guide you to the bell tower at low tide."],
      },
      {
        id: "ferry_decree",
        label: ["夺下帅印，命令停船", "Seize the seal and halt the ship"],
        reply: spoken("reed", "桨停了。收好帅印。下游若有人问船归谁管，亮出它就行。", "The oars have stopped. Keep the seal. If the harbor watch asks whose boat this is, show them."),
        outcome: ["你按下停船令。所有桨手松手。赤翎爬上来，袖口滴水。「留着这印子。前面还有座水寨要过。」", "You stamp the halt order. All oars drop. Kestrel climbs out, water dripping from sleeves. “Keep that seal. A harbor gate lies ahead.”"],
        echo: ["水寨哨兵看见船头的帅印，立刻放行。", "The harbor watch sees the seal on your prow and opens the gate."],
      },
    ],
  },
  {
    title: ["让港钟停下", "Silence the harbor bell"], art: "region-art/salt_harbor",
    speaker: ["盐港弩长", "The harbor bow captain"],
    arrival: ["钟楼里空着，声音却从浮标下面传来。每响一下，码头上的弩手就把弩朝岸上的家人抬高一点。", "The bell tower is empty. The sound comes from beneath a buoy. With each stroke the bowmen on the pier raise their crossbows a little higher toward their families."],
    conversation: [
      spoken("bow", "钟一响，我手底下的人就朝岸上举弩。穿黄衣裳的那个，是我儿子。", "When the bell rings, my men aim for the bank. The boy in yellow is my son."),
      spoken("bow", "先替我握住弓。你妹妹蹲在浮标边上，她能看见钟链。", "Hold my bow a moment. Your sister is out by the buoy. She can see the bell chain."),
      spoken("kestrel", "退潮露出钟锤。我拉住链条。你去割断弩手的控制索，还是跟我一起卸掉锤子？", "Low tide reveals the hammer. I hold the chain. Do you cut the archers' control lines, or help me remove the hammer?"),
    ],
    choices: [
      {
        id: "harbor_choir",
        label: ["割断弩手的腕索", "Cut the bowmen loose"],
        reply: spoken("bow", "绳子断了。儿子认出了我！去赤铆车场，那里的铸缝是我学徒时修的。", "Lines are cut. My son knows me! Go to Copper Yard. I repaired casting seams there as an apprentice."),
        outcome: ["弩长抱起儿子。军械员从水里捞出一截带厂记的钟链。", "The captain hugs his son. His armorer pulls a stamped bell chain from the water."],
        echo: ["弩长带你穿过运煤小门，他记得这里的每一条路。", "The captain leads you through the coal gate. He knows every path here."],
      },
      {
        id: "harbor_bell",
        label: ["卸下钟锤", "Take the hammer off the bell"],
        reply: spoken("kestrel", "扶稳锤子。盐擦掉后露出了字。赤铆车场。去找铸造者。", "Hold the hammer. Salt wipes off to reveal text. Copper Yard. Find the caster."),
        outcome: ["铜锤吊上码头，钟声停止。赤翎擦净锤头，露出「赤铆车场」字样。", "The copper hammer rests on the wharf. Silence falls. Kestrel cleans the head, revealing 'Copper Yard'."],
        echo: ["你扛着钟锤来到车场，满脸煤灰的工匠认出了自己的印记。", "You carry the hammer to the yard. A soot-stained craftsman recognizes his mark."],
      },
    ],
  },
  {
    title: ["把炉工接回车场", "Bring the foundry crew home"], art: "saga/forge",
    speaker: ["铁匠铆青", "Flint, the smith"],
    arrival: ["矿车正往山上运新钟。炉工被锁在尾车。灰冠要给沿途城镇装点名钟。", "Ore cars haul new bells uphill. The smiths are locked in the rear car. Ashcrown plans to install muster bells in every town."],
    conversation: [
      spoken("flint", "看那列上山的车。前面是钟，后面关着我的伙计。", "See that train? The bells are in the first car. My crew are locked in the last one."),
      spoken("flint", "听见车厢里敲铁皮了吗？我的人还活着。我去扳道岔，你盯住最后一节车。", "Hear them banging on the side? My crew are alive. I’ll take the switch. Keep your eye on the last car."),
      spoken("flint", "他们在敲车门数人头。我只能扳一次道岔。救尾车回站，还是撞开藏图纸的铁柜？", "They’re tapping the door to count heads. I can throw the switch once. Bring the rear car home, or smash the cabinet holding the armor plans?"),
    ],
    choices: [
      {
        id: "forge_knight",
        label: ["接回装着炉工的尾车", "Bring the smiths’ car home"],
        reply: spoken("flint", "尾车停了！老邱还攥着饭盒。带他们出车场，下一趟车去追粮船。", "Rear car stopped! Old Qiu still holds his lunch tin. Get them out. We’ll take the next train after the grain ship."),
        outcome: ["尾车撞进煤堆，门弹开。最年长的炉工拎着空饭盒喊：「悬帆梯田有人等粮，快跟上！」", "The rear car hits the coal heap and doors spring open. The oldest smith grabs his empty tin: “Grain waits at Sail Terraces. Move!”"],
        echo: ["炉工用饭盒敲出船工节奏。山脊上的粮船放下了一根绳。", "A smith taps a deckhand’s rhythm on his tin. A rope drops from the grain ship above."],
      },
      {
        id: "forge_mask",
        label: ["撞开铁柜，抢军械图", "Ram the cabinet and take the plans"],
        reply: spoken("kestrel", "拿到军械图了。票背还有调令，叫飞骑去梯田扣粮船。抢在他们前头上山！", "Got the plans. An order on the ticket tells riders to seize the terraces’ ship. Beat them up the mountain!"),
        outcome: ["铁柜倒地，图纸散落。你卷起胸甲图。车票背面写着调令：飞骑去扣梯田粮船。", "The cabinet falls, scattering plans. You roll up the breastplate drawing. The waybill orders riders to seize the terraces’ grain ship."],
        echo: ["照着抢来的调令，你们先一步赶到了粮船换帆的地方。", "Following the seized order, you reach the sail-change spot before they do."],
      },
    ],
  },
  {
    title: ["把粮送到梯田", "Get the grain to the terraces"], art: "region-art/sail_terraces",
    speaker: ["领航员阿帆", "Reef, the navigator"],
    arrival: ["梯田旁的锅里只剩清水。头顶传来绳索绷紧的响声，一只巨鸢正把满载粮袋的船拖向敌营。", "Pots simmer with nothing but water. A rope creaks overhead. A giant kite is towing a ship piled with grain sacks toward the enemy camp."],
    conversation: [
      spoken("reef", "闻见烟味没？锅里全是水。粮就在头顶那艘船上。", "Smell that wood smoke? They’ve lit the stoves, but all they have to boil is water. Look up. Our grain is on that ship."),
      spoken("reef", "台阶旁那堆火是我女儿生的。她今晚掌勺。我答应过她，天黑前把米带回去。", "See the little fire by the steps? My daughter’s cooking tonight. I’d like to put something in her pot."),
      spoken("kestrel", "风向变了！粮舱在脚下，航图在舵手处。守舱还是抢图？", "The wind’s turned! We can reach the grain hatch or the chart at the helm. Which way?"),
    ],
    choices: [
      {
        id: "sail_seed",
        label: ["守住舱口，放下第一袋粮", "Hold the hatch and lower the first sack"],
        reply: spoken("reef", "接住了！女儿拿碗来舀。袋底怎么缝着名牌？盖的是复写馆印章。", "Got it! My girl’s brought a bowl. Hang on. Who sewed name tags into this sack? That’s the archive seal."),
        outcome: ["粮袋落地，孩子提碗去盛。袋底名牌均盖有复写馆红印。", "The sack lands. While the girl fills her bowl, you turn over a tag from the seam. It bears the archive’s red stamp."],
        echo: ["女儿用装粮布包了两个饭团递给你。布角红印与馆门一致。", "Reef’s daughter wraps two rice balls for you. Later you see the same red stamp on the archive door."],
      },
      {
        id: "sail_chart",
        label: ["登上驾驶台，夺取航图", "Take the chart from the wheelhouse"],
        reply: spoken("kestrel", "船头转向了。翻过图看看……这是我的签名。我没签过这张纸。去复写馆。", "We’ve got her turning. Let me see the back of that chart. That’s my name. Who signed it for me? The archive will have the original."),
        outcome: ["你接过舵，把船头转向谷地。赤翎把航图翻过来。背面抄满了名字，角落里盖着复写馆的红印。", "You take the helm and turn the ship back toward the valley. The back of the chart is covered in names. Kestrel recognizes the handwriting and the archive stamp."],
        echo: ["航图与门口调令墨迹吻合。有人在馆内批量印制。", "The ink matches the orders pinned to the door. Follow the trail inside and you’ll find the press."],
      },
    ],
  },
  {
    title: ["找出失踪者的原名册", "Find the original muster roll"], art: "region-art/palimpsest",
    speaker: ["编目员阿简", "Wren, the archivist"],
    arrival: ["灰冠的底册锁在复写馆。门外二十七名老兵守着，胸牌刻着你母亲连队的番号。", "Ashcrown's master roll is locked in the scriptorium. Twenty-seven veterans guard the door, wearing badges from your mother's old company."],
    conversation: [
      spoken("wren", "这是征名底册。灰冠每印一页，就多一船人替他划桨。门外那二十七个人，是我当年的战友。", "This is the master roll. Every page Ashcrown prints adds another boatload of rowers. The twenty-seven guards outside are my old comrades."),
      spoken("wren", "你腰间的半块虎符我认得。你娘是我连长。她折了这份战报的角，看看她留了什么话。", "I know that seal on your belt. Your mother was my captain. She used to fold down a corner when she wanted you to read something. Look here."),
      spoken("mother", "我在镜雪山口给后队留了路。等灰冠胸炉一开，朝炉心打。来换班的弟兄，记得多带几捆麻绳。", "I left a trail for the rearguard at Mirror Pass. Strike the core when Ashcrown opens his chest furnace. Bring extra coils of rope if you relieve me."),
    ],
    choices: [
      {
        id: "archive_names",
        label: ["按原册给老兵点名", "Call the veterans by their names"],
        reply: spoken("wren", "二十七声到，一个都齐了。你先带他们出去，我知道仓库里那几捆绳搁在哪儿。", "Twenty-seven replies. All accounted for. Lead them out. I know where we stored those rope coils."),
        outcome: ["头一个名字出口，白头兵立刻站直。二十七人答了二十七声到。阿简收笔去仓库取绳。", "At the first name, a white-haired soldier snaps to attention. Twenty-seven names, twenty-seven replies. Wren puts down his pen and heads for the rope."],
        echo: ["被叫回来的老兵摸了摸山口木桩，手比眼睛先认出老连长留下的绳结。", "A recalled veteran touches a trail post. His fingers recognize his captain's knot before his eyes do."],
      },
      {
        id: "archive_pact",
        label: ["取走灰冠的换炉令", "Take the furnace orders"],
        reply: spoken("kestrel", "换炉时辰我抄好了。印板下有张运人名单，娘那一栏空着。去镜雪山口，咱们自己找。", "I copied the furnace times. There's an evacuation list under the plate. Mum's line is blank. Let's go to Mirror Pass and find her ourselves."),
        outcome: ["赤翎把换炉时刻抄在护腕内侧。你掀起印板，底下压着去山口运人的名单。母亲那一栏还空着。", "Kestrel writes the changeover times inside her bracer. Under the printing plate, you find the evacuation list for the pass. Your mother's line is blank."],
        echo: ["按偷来的换炉令出发，你们在山口守军换岗的空当进了山。", "Using the stolen changeover time, you slip into the pass between watches."],
      },
    ],
  },
  {
    title: ["接应冰下的斥候", "Bring the scouts up from the ice"], art: "saga/mirror",
    speaker: ["斥候队长赤翎", "Kestrel, scout captain"],
    arrival: ["镜雪山口脚印重叠。冰层深处传来三长一短敲击声。赤翎趴伏贴耳：“是我的人，还活着。”", "Tracks overlap at Mirror Pass. Three long knocks, one short, echo from deep ice. Kestrel presses her ear down: “My scouts. Still alive.”"],
    conversation: [
      spoken("kestrel", "别踩碎冰。听这节奏，三长一短。他们被困在冰底了。", "Don't crack the ice. Listen to that rhythm. Three long, one short. They're trapped below."),
      spoken("kestrel", "看见那圈皮绳了吗？我小时候缠的。娘把刀楔进石缝做锚点，十九年了还撑得住。", "See that leather loop? I wound it as a kid. Mum wedged her blade into the rock as an anchor. It’s held for nineteen years."),
      spoken("kestrel", "绳子绷紧了！我拉人，你接应。若能换根新桩，顺手把娘的刀也取回来。", "The rope is taut! I’ll haul, you catch them. If you can set a new anchor, grab Mum’s blade too."),
    ],
    choices: [
      {
        id: "pass_echo",
        label: ["拉斥候上来", "Pull the scouts up"],
        reply: spoken("kestrel", "全上来了。听听鼓手的声音。他手冻僵了，敲起七桥接应鼓点却分毫不差。", "They’re all up. Hear the drummer? His hands are numb, but he plays the Seven Bridges signal perfectly."),
        outcome: ["最后一名背着战鼓的斥候爬出冰洞。他坐在雪地里喘息，手中鼓槌已敲出接应暗号。", "The last scout climbs out with his war drum. He sits in the snow, catching breath, while his sticks beat the rescue signal."],
        echo: ["获救鼓手敲响信号。河对岸守城人回应了最后两拍。", "The rescued drummer beats the signal. Across the river, defenders answer with the final two strokes."],
      },
      {
        id: "pass_blade",
        label: ["换好绳桩，取回军刀", "Set a new anchor and recover the sword"],
        reply: spoken("kestrel", "给我看看刀柄。嗯，缠得还是歪的。当年娘说这就合手，便带着它上了山。", "Let me see the hilt. Still crooked there. Mum said this grip fit her hand best, so she took it up the mountain."),
        outcome: ["木桩吃紧绳索。军刀顺崖缝滑入你手中。赤翎瞥了一眼刀柄：“上面那圈皮，是我给她缠的。”", "The post holds the rope tight. The sword slides free into your hand. Kestrel glances at the hilt: “I put that leather wrap on.”"],
        echo: ["母亲的刀楔入第一道桥锁。赤翎踩着刀背翻越，从内侧开了闩。", "Your mother’s blade jams into the first bridge lock. Kestrel steps on its spine, vaults over, and lifts the latch."],
      },
    ],
  },
  {
    title: ["放下吊桥", "Lower the drawbridge"], art: "region-art/bell_bridges",
    speaker: ["修钟匠阿铜", "Copper, the bell tender"],
    arrival: ["七座吊桥悬空。灰冠铸师正砸锤收缆，齿轮快崩了。天台就在对面。", "Seven bridges hang loose. Ashcrown’s founder hammers the winch, tightening cables until gears strain. The Orrery waits across."],
    conversation: [
      spoken("copper", "看那家伙，每砸一下，索就紧一圈。再半圈，我的齿轮全碎。", "Watch him. Each strike tightens the cable. Half a turn more and my gears shatter."),
      spoken("copper", "音叉响三声，他换手。我钻下去松簧。桥一落，你带人过，别管我。", "Three notes on the fork, he switches hands. I’ll slip under to trip the spring. When the bridge drops, move your people. Leave me."),
      spoken("kestrel", "桥落了！头车卡缝里，敌人摸到绞盘了。我护车还是抢盘？", "Bridge down! Lead cart wedged in the gap. Enemies at the winch. Shield the carts or seize the wheel?"),
    ],
    choices: [
      {
        id: "bell_feast",
        label: ["举盾护送车队", "Escort the carts under shields"],
        reply: spoken("copper", "军医车全过了。他没解缰绳就回头接伤员。快上天台！", "Surgeon’s carts are clear. He turns back for wounded without unhitching. Get to the Orrery!"),
        outcome: ["你把盾垫轴下，抬车过缝。最后一辆是军医的。过桥后他调头接伤员。", "You wedge shield under axle, lift cart over gap. Surgeon drives last one. Across, he turns back for wounded."],
        echo: ["军医车跟到天台脚。伤员包扎好，有人接过他们的旗。", "Surgeon’s cart follows to Orrery base. Wounded dressed, others take their flags."],
      },
      {
        id: "bell_duel",
        label: ["冲过桥去夺绞盘", "Rush the winch across the span"],
        reply: spoken("kestrel", "绞盘卡住了。后队看旗！踩脚印跑，直冲天台！", "Winch jammed. Rearguard, watch flag! Follow tracks. Run straight to Orrery!"),
        outcome: ["你跑过晃桥，把绞盘卡在最低格。赤翎挥旗，队伍踩脚印直奔天台。", "You sprint swaying span, jam winch lowest notch. Kestrel waves flag. Column follows tracks to Orrery."],
        echo: ["夺下的绞盘还咬在最低格。增援跑过七桥，在城坡追上你。", "Captured winch holds low. Reinforcements cross Seven Bridges, catch you on slope."],
      },
    ],
  },
  {
    title: ["关掉征名炉", "Shut down the muster furnace"], art: "region-art/orrery",
    speaker: ["斥候队长赤翎", "Kestrel, scout captain"],
    arrival: ["赤翎抓住名册的一角，纸已经开始冒烟。灰冠抬手把她推开。胸甲间露出一截铜管，直通炉口。", "Kestrel catches a corner of the roll. The paper is already smoking. Ashcrown pushes her away. Between the plates on his chest, a copper pipe runs straight into the furnace."],
    conversation: [
      spoken("kestrel", "看那些车。他们把名册往他胸前的炉子里送。每添一次，他都得掀开胸甲。", "Watch the carts. Every bundle of names goes into that furnace in his chest. He has to open the plates to feed it."),
      spoken("kestrel", "娘的战报上有指印。他吸气时举盾。落空后，抬头看我的旗。", "That’s Mum’s thumbprint beside this line. It says to raise your shield when he draws breath. When he misses, watch for my flag."),
      spoken("kestrel", "我们的人还在坡下，他的最后一块胸甲还压在机子里。先接人，还是先让机子停下来？你给我个手势。", "Our people are still down the slope. His last armor plate is in the press. Shall we bring them up first or stop the machine? Give me a sign."),
    ],
    choices: [
      {
        id: "star_girl",
        label: ["接应赤翎的后队", "Bring Kestrel’s rearguard through"],
        reply: spoken("kestrel", "人到齐了。举高盾……好，旗插这儿。我一挥，你带队冲。", "Everyone’s here. Lift your shield a little. There, the flag will hold. When I wave, take them in."),
        outcome: ["你举盾回到坡口。赤翎最后入阵，红旗插在盾沿。「这下好了。抬头就能看见。」", "You return to the ramp with shield raised. Kestrel enters last, planting her red flag on the rim. “Good. Look up and you’ll see it.”"],
        echo: null,
      },
      {
        id: "star_key",
        label: ["卡住敌军的铸甲机", "Jam the armor press"],
        reply: spoken("kestrel", "卡住了！你看他胸前，炉火都透出来了。跟着我的旗，冲！", "The seal’s jammed the press! See the light through his armor? Follow my flag!"),
        outcome: ["你将半块虎符塞进齿缝。压机停转，灰冠侧身，一线橙红炉光透出。赤翎挥旗。", "You drive the half-seal between the teeth of the press. It stops. As Ashcrown turns, orange light spills from a gap in his armor. Kestrel drops her flag."],
        echo: null,
      },
    ],
  },
];

export const speakers = Object.fromEntries(
  ['reed', 'bow', 'flint', 'reef', 'wren', 'kestrel', 'copper', 'mother'].map((id, frame) => [
    id,
    { frame, name: id === 'mother' ? ['先锋连长的手令', 'The captain’s dispatch'] : acts[frame].speaker },
  ]),
);

export function portraitPosition(frame) {
  return (frame % 4) * 100 / 3 + '% ' + Math.floor(frame / 4) * 100 + '%';
}

export const endings = [
  {
    "id": "shatter_crown",
    "title": [
      "砸掉铁冠",
      "Break the crown"
    ],
    "text": [
      "苇舟把铁砧抬到你面前。最后一声锤响过后，岸上的桨手各自去找家人了。",
      "Reed sets the anvil in front of you. When the last hammer blow falls, the rowers leave the quay to find their families."
    ],
    "short": [
      "你砸掉铁冠。赤翎解开船缆，等最后一个伤员上船才离岸。",
      "You break the crown. Kestrel unties the boat and waits for the last wounded rower before pushing off."
    ]
  },
  {
    "id": "keep_watch",
    "title": [
      "留下守星门",
      "Take the gate watch"
    ],
    "shortTitle": [
      "留下值第一班",
      "Take the first watch"
    ],
    "text": [
      "赤翎领车队下山。你接过值班册，在母亲褪色的签名下面写下今天的日期。",
      "Kestrel leads the convoy downhill. You take the watch book and date a new entry beneath your mother’s faded signature."
    ],
    "short": [
      "你腾出船上的位置，留下守夜。天亮时赤翎带着一碗热粥来接班。",
      "You give up your place on the boat and take the night watch. At dawn Kestrel brings a bowl of hot porridge and takes over."
    ]
  },
  {
    "id": "wake_towns",
    "title": [
      "通知各站截住残军",
      "Signal the other posts"
    ],
    "text": [
      "七桥打来回旗。你守住山口，赤翎带队穿过星门，拆掉最后一座征名炉。",
      "Seven Bridges returns your signal. You hold the pass while Kestrel leads the others through the gate to dismantle the last muster furnace."
    ],
    "short": [
      "河湾升起回旗。守站的人拦住了追兵，伤员的船趁天亮顺流而下。",
      "A flag goes up at the bend. The outpost holds off the pursuit while the wounded travel downstream at first light."
    ]
  }
];

export function arrivalEcho(view) {
  const previous = view.map?.[view.region_index - 1];
  const mark = view.story_marks?.[previous?.region_id];
  if (!mark) return null;
  const prior = acts[view.region_index - 1]?.choices.find((choice) => choice.id === mark);
  return prior?.echo || null;
}
