"""The 32 entries in the Lantern Road pocket edition and their source-bound exercises."""
import re
import unicodedata

from .encounter_cards import drill_card
from .history_course import fieldbook_entries, lessons


def history_drills(question, item, language):
    receipt = re.fullmatch(r"lantern-history-(zh|en)\.txt\s*/\s*(?:第\s*(\d+)\s*行|line\s+(\d+))",
                           item.source_ref, re.I)
    if not receipt or item.exam_question or item.knowledge_id != question.knowledge_id or language not in {"zh", "en"}:
        return []
    entries = fieldbook_entries()
    row = int(receipt[2] or receipt[3]) - 1
    if not 0 <= row < len(entries):
        return []
    node = entries[row]
    edition = int(receipt[1].lower() == "en")
    term = node["topic"][edition]
    printed = f'{term}：{node["core"][edition]}'
    if item.term != term or unicodedata.normalize("NFKC", item.evidence or "").strip() != unicodedata.normalize("NFKC", printed):
        return []
    lang = int(language == "en")
    cards = []
    for number, exercise in enumerate(node["questions"], 1):
        cards.append(drill_card(question, f"history-{row+1}-{number}", exercise["prompt"][lang],
                                [choice[lang] for choice in exercise["options"][:3]],
                                exercise["hint"][lang], exercise["explanation"][lang]))
    prompt = (f'你在整理「{node["topic"][0]}」的展览导览。哪一条说明应该放在这一站？',
              f'Which label belongs at the stop on {node["topic"][1]} in your exhibition guide?')
    choices = [entries[(row + delta) % len(entries)]["core"][lang] for delta in (0, 9, 19)]
    cards.append(drill_card(question, f"history-{row+1}-3", prompt[lang], choices,
                            node["intuition"][lang], node["example"][lang]))
    if row == len(entries) - 1:
        # The final chapter asks players to find the museum record they would consult next.
        prompt = ("想在馆藏目录中核对张择端原卷的尺寸，应该先看哪篇记录？",
                  "Which catalogue record would you open to verify the measurements of Zhang Zeduan’s handscroll?")
        choices = [lessons()[i]["sources"][0]["label"][lang] for i in (5, 0, 4)]
        cards.append(drill_card(question, "history-kaifeng-catalogue", prompt[lang], choices,
                                ("找收藏原卷的机构。", "Look for the museum holding the scroll.")[lang],
                                ("故宫博物院的馆藏记录列出画卷纵横尺寸及材质。", "The Palace Museum’s object entry lists the dimensions and the material.")[lang]))
    return cards

