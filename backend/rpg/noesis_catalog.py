"""Static catalog and built-in 6-Chapter, 36-Node university campaign for NOESIS MATRIX."""

from __future__ import annotations

from typing import Any

from .history_course import COURSE_NAME, course_chapters, recruit_questions
from .noesis_i18n import (
    ARCHETYPES_EN,
    DEFAULT_COURSE_TITLE_EN,
    localize_ally,
    localize_boss,
    localize_faction,
    normalize_lang,
)

DEFAULT_COURSE_TITLE = COURSE_NAME[0]

ARCHETYPES: list[str] = [
    "概念与辨析型",
    "公式与定理型",
    "机制与流程型",
    "因果与鉴别型",
    "文本与阐释型",
]

FACTIONS: dict[str, dict[str, Any]] = {
    "lumina": {
        "id": "lumina",
        "name": "启明先驱",
        "en_name": "LUMINA VANGUARD",
        "mode_label": "预习流 // 零基础先导",
        "tagline": "先搭直觉框架，再进实战演练",
        "commander": "林汐 LINSI",
        "portrait": "./assets/cmd-lumina.png",
        "theme": "#38bdf8",
        "core_shape": "prism",
        "passive_name": "先知护盾",
        "passive_desc": "先知护盾（新知识点首战自带 3 点护盾）",
        "ultimate_name": "全知透视",
        "ultimate_en": "OMNI-INSIGHT",
        "ultimate_desc": "全知透视（消耗 2 能量：答对回复 3 HP、额外造成 +2 伤害并揭示题干直觉与排除 1 错项）",
        "base_hp": 14,
        "base_atk": 2,
        "starting_credits": 100,
    },
    "axiom": {
        "id": "axiom",
        "name": "格物阵列",
        "en_name": "AXIOM ARRAY",
        "mode_label": "学习流 // 体系精研与推导",
        "tagline": "深挖公式机制，构建严密知识矩阵",
        "commander": "顾衡 LUCIAN",
        "portrait": "./assets/cmd-axiom.png",
        "theme": "#f5c56b",
        "core_shape": "astrolabe",
        "passive_name": "推演共鸣",
        "passive_desc": "推演共鸣（公式/机制题伤害 +1，连击叠加共鸣）",
        "ultimate_name": "定理超载",
        "ultimate_en": "THEOREM OVERDRIVE",
        "ultimate_desc": "定理超载（消耗 2 能量：本回合答对打出 2× 爆发伤害并彻底击碎敌方全部护盾）",
        "base_hp": 12,
        "base_atk": 2,
        "starting_credits": 120,
    },
    "arbiter": {
        "id": "arbiter",
        "name": "裁决穹顶",
        "en_name": "AEGIS ARBITER",
        "mode_label": "复习流 // 考前冲刺与斩魔",
        "tagline": "直击薄弱裂隙，高频暴击收割考点",
        "commander": "雷恩 KARN",
        "portrait": "./assets/cmd-arbiter.png",
        "theme": "#f43f5e",
        "core_shape": "reactor",
        "passive_name": "逆熵审理",
        "passive_desc": "逆熵审理（清除心魔/错题双倍声望，连击 2+ 必暴击 +2 伤）",
        "ultimate_name": "逆熵处决",
        "ultimate_en": "ENTROPY EXECUTION",
        "ultimate_desc": "逆熵处决（消耗 2 能量：造成 ATK + 连击×2 + 护盾 的穿透巨额伤害）",
        "base_hp": 12,
        "base_atk": 3,
        "starting_credits": 120,
    },
}

ALLIES: dict[str, dict[str, Any]] = {
    "sora": {
        "id": "sora",
        "name": "白羽 SORA",
        "portrait": "./assets/ally-sora.png",
        "role": "随队医务官",
        "cost": 80,
        "talent_name": "跨界诊疗",
        "talent_en": "CROSS-DOMAIN TRIAGE",
        "assist_desc": "答对后恢复 4 HP 并立刻净化 1 道错题心魔",
        "bonus_atk": 0,
        "bonus_hp": 2,
        "faction_origin": "neutral",
        "trial_questions": recruit_questions("sora", "zh"),
    },
    "orion": {
        "id": "orion",
        "name": "奥瑞恩 ORION",
        "portrait": "./assets/ally-orion.png",
        "role": "前线重装战术架构师",
        "cost": 100,
        "talent_name": "铁壁阵列",
        "talent_en": "AEGIS PHALANX",
        "assist_desc": "答对后获得 5 点逻辑护盾并反击造成 2 点穿透伤害",
        "bonus_atk": 1,
        "bonus_hp": 2,
        "faction_origin": "neutral",
        "trial_questions": recruit_questions("orion", "zh"),
    },
    "cmd_lumina": {
        "id": "cmd_lumina",
        "name": "林汐 LINSI",
        "portrait": "./assets/cmd-lumina.png",
        "role": "启明先驱跨阵营客座指挥官",
        "cost": 140,
        "talent_name": "先导星幕",
        "talent_en": "AURORA VEIL",
        "assist_desc": "答对后回复 3 HP、获得 3 点护盾并揭示下一题直觉",
        "bonus_atk": 0,
        "bonus_hp": 2,
        "faction_origin": "lumina",
        "trial_questions": recruit_questions("cmd_lumina", "zh"),
    },
    "cmd_axiom": {
        "id": "cmd_axiom",
        "name": "顾衡 LUCIAN",
        "portrait": "./assets/cmd-axiom.png",
        "role": "格物阵列跨阵营客座总师",
        "cost": 140,
        "talent_name": "矩阵破盾",
        "talent_en": "MATRIX BREAKER",
        "assist_desc": "答对后直接击碎敌方 4 点护盾并造成 3 点精密伤害",
        "bonus_atk": 1,
        "bonus_hp": 1,
        "faction_origin": "axiom",
        "trial_questions": recruit_questions("cmd_axiom", "zh"),
    },
    "cmd_arbiter": {
        "id": "cmd_arbiter",
        "name": "雷恩 KARN",
        "portrait": "./assets/cmd-arbiter.png",
        "role": "裁决穹顶跨阵营客座元帅",
        "cost": 140,
        "talent_name": "重剑断罪",
        "talent_en": "CRIMSON VERDICT",
        "assist_desc": "答对后追加 4 点穿透伤害并使连击 +1",
        "bonus_atk": 1,
        "bonus_hp": 1,
        "faction_origin": "arbiter",
        "trial_questions": recruit_questions("cmd_arbiter", "zh"),
    },
    "vera": {
        "id": "vera",
        "name": "绯夜 VERA",
        "portrait": "./assets/ally-vera.png",
        "role": "中立特遣审理剑士",
        "cost": 110,
        "talent_name": "绯影瞬斩",
        "talent_en": "SCARLET FLASH",
        "assist_desc": "答对后追加 3 点穿透伤害并立即返还 1 点能量",
        "bonus_atk": 1,
        "bonus_hp": 1,
        "faction_origin": "neutral",
        "trial_questions": recruit_questions("vera", "zh"),
    },
}

BOSSES: dict[str, dict[str, Any]] = {
    "cipher": {
        "id": "cipher",
        "name": "密文守望者 CIPHER-01",
        "title": "第一道关口的看守",
        "portrait": "./assets/boss-cipher.png",
        "theme": "#38bdf8",
        "quote": "看见门上的锁了吗？答对我的问题，我亲手给你开门。",
    },
    "arbiter_boss": {
        "id": "arbiter_boss",
        "name": "零号代行者 ARBITER-09",
        "title": "巡查星图的裁判官",
        "portrait": "./assets/boss-arbiter.png",
        "theme": "#f5c56b",
        "quote": "你挑了这个答案。说说看，哪条线索帮你选的？",
    },
    "architect": {
        "id": "architect",
        "name": "熵构筑师 ARCHITECT-Ω",
        "title": "守在星图尽头的建造者",
        "portrait": "./assets/boss-architect.png",
        "theme": "#f43f5e",
        "quote": "这座城的门锁是我装的。带好手记，来开最后一道。",
    },
}


def get_builtin_chapters(lang: str = "zh") -> list[dict[str, Any]]:
    """Build a fresh graph without sharing mutable questions between players."""
    return course_chapters(normalize_lang(lang))


BUILTIN_CHAPTERS = get_builtin_chapters()


def get_catalog_payload(lang: str = "zh") -> dict[str, Any]:
    """Public static catalog payload served by GET /rpg/noesis/catalog."""
    eff = normalize_lang(lang)
    is_en = eff == "en"
    course_title = DEFAULT_COURSE_TITLE_EN if is_en else DEFAULT_COURSE_TITLE
    chapters_src = get_builtin_chapters(eff)
    chapters_summary = []
    total_nodes = 0
    for ch in chapters_src:
        nodes = ch["nodes"]
        total_nodes += len(nodes)
        chapters_summary.append({
            "id": ch["id"],
            "index": ch["index"],
            "code": ch["code"],
            "name": ch["name"],
            "subtitle": ch["subtitle"],
            "discipline": ch["discipline"],
            "boss_id": ch["boss_id"],
            "boss": localize_boss(BOSSES[ch["boss_id"]], eff),
            "boss_hp": ch["boss_hp"],
            "pos3d": list(ch["pos3d"]),
            "prereq_chapters": list(ch["prereq_chapters"]),
            "node_count": len(nodes),
        })
    return {
        "title": "NOESIS MATRIX" if is_en else "NOESIS MATRIX // 智域矩阵",
        "default_course_title": course_title,
        "factions": [localize_faction(FACTIONS[k], eff) for k in ("lumina", "axiom", "arbiter")],
        "allies": [localize_ally(ALLIES[k], eff) for k in ("sora", "orion", "vera", "cmd_lumina", "cmd_axiom", "cmd_arbiter")],
        "bosses": [localize_boss(BOSSES[k], eff) for k in ("cipher", "arbiter_boss", "architect")],
        "archetypes": list(ARCHETYPES_EN if is_en else ARCHETYPES),
        "builtin_course": {
            "course_title": course_title,
            "chapter_count": len(chapters_src),
            "node_count": total_nodes,
            "chapters": chapters_summary,
        },
    }
