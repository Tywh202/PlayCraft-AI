"""Bilingual lessons and assessment items for the built-in Chinese history course."""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

DATA = Path(__file__).with_name("history")
COURSE_NAME = ("从文物读中国历史", "Chinese History Through Objects")
CHAPTER_BOSSES = ("cipher", "cipher", "arbiter_boss", "arbiter_boss", "architect", "architect")
BOSS_HP = (10, 12, 14, 16, 18, 22)
ORBITS = ((-6, .3, -2.5), (-3, .8, 3.8), (3, .3, 3.8), (6, .8, -2.5), (3, .3, -5.6), (-3, .8, -5.6))
ROLES = ("beacon", "beacon", "mine", "drill", "drill", "fortress")
DEPENDENCIES = ((), (), (1,), (2,), (3, 4), (4, 5))
POSITIONS = ((-.82, -.44), (-.82, .44), (-.22, -.58), (-.14, .38), (.36, -.18), (.84, .04))
ARCHETYPES = (
    ("概念与辨析型", "Concept & Distinction"), ("机制与流程型", "Mechanism & Pipeline"),
    ("文本与阐释型", "Text & Interpretation"), ("因果与鉴别型", "Causality & Diagnosis"),
    ("机制与流程型", "Mechanism & Pipeline"), ("文本与阐释型", "Text & Interpretation"),
)


@lru_cache
def lessons():
    return [json.loads(path.read_text(encoding="utf-8")) for path in sorted(DATA.glob("*.json"))]


def course_chapters(lang="zh"):
    language = int(lang == "en")
    chapters = []
    for index, lesson in enumerate(lessons(), 1):
        cid = f"ch-{index}"
        nodes = []
        for n, topic in enumerate(lesson["nodes"], 1):
            nid = f"l{index}-n{n}"
            manual = {key: topic[key][language] for key in ("intuition", "core", "example", "pitfall")}
            source = lesson["sources"][topic.get("source_index", 0)]
            manual.update(source=source["label"][language], source_url=source["url"])
            qs = []
            for qi, test in enumerate(topic["questions"], 1):
                # The authored key is the first choice. Rotate its slot without changing saved question IDs across languages.
                options = [item[language] for item in test["options"]]
                correct = (index + n + qi) % len(options)
                options = options[-correct:] + options[:-correct] if correct else options
                qs.append(dict(id=f"{nid}-q{qi}", difficulty="easy" if qi == 1 else "medium",
                               prompt=test["prompt"][language], options=options, correct=correct,
                               hint=test["hint"][language], explanation=test["explanation"][language]))
            nodes.append(dict(id=nid, code=f"C{index}-{n:02}", chapter_id=cid,
                              name=topic["topic"][language], topic=topic["topic"][language],
                              archetype=ARCHETYPES[n-1][language], role=ROLES[n-1],
                              prereq=[f"l{index}-n{p}" for p in DEPENDENCIES[n-1]],
                              pos2d=list(POSITIONS[n-1]), manual=manual, questions=qs))
        chapters.append(dict(id=cid, index=index, code=f"SECTOR {index:02}", name=lesson["title"][language],
                             subtitle=lesson["subtitle"][language], discipline=COURSE_NAME[language],
                             boss_id=CHAPTER_BOSSES[index-1], boss_hp=BOSS_HP[index-1], pos3d=list(ORBITS[index-1]),
                             prereq_chapters=[f"ch-{index-1}"] if index > 1 else [], nodes=nodes))
    return chapters


def recruit_questions(ally, lang):
    recruits = ("sora", "orion", "vera", "cmd_lumina", "cmd_axiom", "cmd_arbiter")
    index = recruits.index(ally)
    if not lessons():
        return []
    # Once the squad panel opens each recruit offers a different evidence-reading exercise.
    chapter = course_chapters(lang)[index % len(lessons())]
    items = [chapter["nodes"][0]["questions"][0], chapter["nodes"][1]["questions"][1]]
    return [dict(item, id=f"trial-{ally.replace('cmd_', '')}-{i}") for i, item in enumerate(items, 1)]



def fieldbook_entries():
    # Four entries per RPG region. Retain every object chapter in this shorter edition.
    return [node for chapter_index, chapter in enumerate(lessons())
            for node_index, node in enumerate(chapter["nodes"])
            if not (1 <= chapter_index <= 4 and node_index == 3)]
