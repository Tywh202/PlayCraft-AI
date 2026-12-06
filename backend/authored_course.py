"""Import one source-grounded course into the same save format as a native game."""
from __future__ import annotations

import json
from pathlib import PureWindowsPath
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, Field

from .db import connection
from .games import store_game
from .models import GameConfigInternal, KnowledgeItem, MatchingPair, MatchingPlan, MaterialResult, UserPreferences
from .rpg import noesis_engine
from .rpg.games import store_rpg_game
from .rpg.lesson_author import LearningUnit, _publication
from .rpg.models import HintText, LessonExercise, OptionText, RPGPreferences
from .rpg.noesis_ingest import _assign_chapter_layout
from .rpg.offline import assemble_plan, local_plan


class Question(BaseModel):
    prompt: str = Field(min_length=1, max_length=800)
    options: list[OptionText] = Field(min_length=4, max_length=4)
    answer: int = Field(strict=True, ge=0, le=3)
    hint: HintText
    explanation: str = Field(min_length=1, max_length=1200)

    def exercise(self) -> LessonExercise:
        return LessonExercise(correct_index=self.answer, **self.model_dump(exclude={"answer"}))


class Lesson(BaseModel):
    term: str = Field(min_length=1, max_length=120)
    definition: str = Field(min_length=1, max_length=1000)
    example: str = Field(min_length=1, max_length=1000)
    quote: str = Field(min_length=1, max_length=1000)
    source_ref: str = Field(min_length=1, max_length=500)
    questions: list[Question] = Field(min_length=1, max_length=5)

    def knowledge_item(self) -> KnowledgeItem:
        return KnowledgeItem(
            knowledge_id=uuid4().hex, term=self.term, definition=self.definition,
            evidence=self.quote, example=self.example, source_ref=self.source_ref,
        )

    def notebook_entry(self) -> LearningUnit:
        note = self.definition
        if self.example != note and len(note) + len(self.example) < 1200:
            note += "\n" + self.example
        return LearningUnit(title=self.term, note=note, questions=[q.exercise() for q in self.questions])


class Course(BaseModel):
    filename: str = Field(min_length=1, max_length=255)
    language: Literal["zh", "en"]
    game: Literal["court", "lantern", "noesis"]
    lessons: list[Lesson] = Field(min_length=1, max_length=160)
    faction_id: Literal["lumina", "axiom", "arbiter"] = "lumina"


def _save_plan(conn, material_id, game_type, plan, preferences):
    plan_id = uuid4().hex
    conn.execute(
        """INSERT INTO plans(id,material_id,game_type,confirmed_at,config_json,preferences_json,scope_json)
           VALUES(?,?,?,CURRENT_TIMESTAMP,?,?,?)""",
        (plan_id, material_id, game_type, plan.model_dump_json(),
         preferences.model_dump_json(), json.dumps(plan.knowledge_ids)),
    )
    return plan_id


def _save_noesis(conn, course, title):
    nodes = []
    for lesson in course.lessons:
        nodes.append({
            "topic": lesson.term, "facility_name": lesson.term,
            "manual": {
                "intuition": lesson.definition, "core": lesson.quote, "example": lesson.example,
                "pitfall": lesson.questions[0].explanation, "source": lesson.source_ref,
            },
            "questions": [
                {"correct": q.answer, **q.model_dump(exclude={"answer"})} for q in lesson.questions
            ],
        })
    groups = [nodes[i:i + 6] for i in range(0, len(nodes), 6)]
    chapters = []
    for number, group in enumerate(groups, 1):
        chapter = {"chapter_name": title if len(groups) == 1 else f"{title} {number}",
                   "subtitle": " / ".join(n["topic"] for n in group[:3]), "nodes": group}
        chapters.append(_assign_chapter_layout(number, len(groups), chapter, course.language))

    state = noesis_engine.create_campaign(course.faction_id, chapters=chapters, course_title=title,
                                          course_source="uploaded", content_lang=course.language)
    campaign_id = "nm-" + uuid4().hex[:16]
    state.update(campaign_id=campaign_id, lang=course.language)
    conn.execute(
        "INSERT INTO noesis_campaigns(id,faction_id,course_title,state_json) VALUES(?,?,?,?)",
        (campaign_id, course.faction_id, title, json.dumps(state, ensure_ascii=False)),
    )
    return {"campaign_id": campaign_id}


def _court_lessons(course):
    if len(course.lessons) > 1:
        return course.lessons[:12]
    # A single concept can still offer distinct situations on two basketballs.
    lesson = course.lessons[0]
    if len(lesson.questions) < 2:
        raise ValueError("Add a passage for a second question." if course.language == "en" else
                         "请补充一段课程正文，球场至少需要两道不同的题。")
    return [lesson.model_copy(update={"questions": [q]}) for q in lesson.questions[:2]]


def _save_court(conn, mid, title, language, lessons, items):
    prefs = UserPreferences(question_language=language, pair_count=len(items))
    plan = MatchingPlan(title=title, question_language=language, difficulty=prefs.difficulty,
                        knowledge_ids=[item.knowledge_id for item in items])
    pid = _save_plan(conn, mid, "matching", plan, prefs)
    pairs = []
    for lesson, item in zip(lessons, items, strict=True):
        question = lesson.questions[0]
        pairs.append(MatchingPair(
            pair_id=uuid4().hex, knowledge_id=item.knowledge_id, study_term=item.term,
            left=question.prompt, right=question.options[question.answer],
            distractors=[v for index, v in enumerate(question.options) if index != question.answer],
            explanation=question.explanation, hint=question.hint, source_ref=item.source_ref,
        ))
    gid = store_game(conn, GameConfigInternal(title=title, pairs=pairs), pid)
    conn.execute("UPDATE plans SET game_id=? WHERE id=?", (gid, pid))
    return {"game_id": gid, "material_id": mid}


def _save_lantern(conn, mid, title, language, lessons, items):
    games = []
    for start in range(0, len(items), 8):
        group = items[start:start + 8]
        prefs = RPGPreferences(question_language=language, theme="fantasy", challenge_count=len(group),
                               scene_count=min(4, len(group)), difficulty="medium")
        plan = assemble_plan(prefs, group, local_plan(prefs, group), []).model_copy(update={"title": title})
        units = {item.knowledge_id: lesson.notebook_entry()
                 for item, lesson in zip(group, lessons[start:start + 8], strict=True)}
        result, repairs = _publication(units, group, plan, None)
        if repairs or not result.config:
            raise ValueError("The expedition review found an issue. Generate the questions again."
                             if language == "en" else "题目未通过远征校验，请重新生成。")
        pid = _save_plan(conn, mid, "rpg_quest", plan, prefs)
        gid = store_rpg_game(conn, result.config, pid)
        conn.execute("UPDATE plans SET game_id=? WHERE id=?", (gid, pid))
        games.append(gid)
    return {"game_ids": games, "material_id": mid}


def publish(app, payload):
    course = Course.model_validate(payload)
    filename = PureWindowsPath(course.filename).name
    title = PureWindowsPath(filename).stem[:110] or ("Course" if course.language == "en" else "课程")
    with connection(app, write=True) as conn:
        if course.game == "noesis":
            return _save_noesis(conn, course, title)
        lessons = _court_lessons(course) if course.game == "court" else course.lessons
        items = [lesson.knowledge_item() for lesson in lessons]
        mid = uuid4().hex
        conn.execute(
            "INSERT INTO materials(id,original_name,path,media_type,result_json) VALUES(?,?,?,?,?)",
            (mid, filename, "browser-course/" + mid, "text/plain", MaterialResult(knowledge=items).model_dump_json()),
        )
        if course.game == "court":
            return _save_court(conn, mid, title, course.language, lessons, items)
        return _save_lantern(conn, mid, title, course.language, lessons, items)

