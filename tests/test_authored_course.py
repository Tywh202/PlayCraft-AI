"""A single authored packet must produce resumable native game saves."""
import pytest
from fastapi.testclient import TestClient

from backend.authored_course import publish
from backend.main import create_app


def history_packet():
    rows = [
        ("Volume standard", "A standard measure lets two markets record equal volumes of grain.",
         "Two markets collect grain with different buckets. What would make the totals comparable?",
         ["Use vessels checked against one measure", "Count the porters", "Give the sacks new names", "Raise both prices"]),
        ("Inscribed date", "An inscribed year helps date a vessel if the ruler's reign can be identified.",
         "A measure bears a ruler's name and a year of that reign. Which question can this address?",
         ["When the measure was marked", "How far it travelled", "Who bought its grain", "How many copies existed"]),
        ("Archaeological context", "The objects found together in an undisturbed layer help researchers interpret a find.",
         "Two similar vessels have different find records. Which record helps reconstruct their use?",
         ["The layer and associated tools", "The current ticket price", "The display case colour", "The visitor count"]),
    ]
    return [dict(term=term, definition=note, example=note, source_ref=f"Field notes, section {i}",
                 quote=note, questions=[dict(prompt=prompt, options=options, answer=0,
                        hint="Consider what the surviving evidence can tell us.",
                        explanation=note)]) for i,(term,note,prompt,options) in enumerate(rows,1)]


@pytest.mark.parametrize("game", ["court","lantern","noesis"])
def test_publish_and_resume_native_games(game,tmp_path,monkeypatch):
    monkeypatch.setenv("EDUGAME_MODE","offline")
    app=create_app(data_dir=tmp_path)
    with TestClient(app) as client:
        pack=dict(game=game,language="en",filename="Field notes.txt",lessons=history_packet())
        result=publish(app,pack)
        if game=="court":
            view=client.get("/games/"+result["game_id"]).json()
            assert view["title"]=="Field notes"
            assert {card["text"] for card in view["left_cards"]}=={l["questions"][0]["prompt"] for l in pack["lessons"]}
        elif game=="lantern":
            response=client.post("/rpg/expeditions",json={"eight_chapters":True,"game_ids":result["game_ids"],
                                 "source_material_ids":[result["material_id"]]})
            assert response.status_code==201,response.text
            assert response.json()["chapter_count"]==8
            assert client.get("/rpg/expeditions/"+response.json()["session_id"]).status_code==200
        else:
            response=client.get("/rpg/noesis/campaigns/"+result["campaign_id"]+"?lang=en")
            assert response.status_code==200,response.text
            view = response.json()
            assert view["course_title"] == "Field notes"
            prompts = {q["prompt"] for l in pack["lessons"] for q in l["questions"]}
            for ally in view["allies"]:
                assert ally["trial_questions"]
                assert all(q["prompt"] in prompts for q in ally["trial_questions"])

