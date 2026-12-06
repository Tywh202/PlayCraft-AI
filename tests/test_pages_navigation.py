from deploy.pages import build


def test_pages_relocates_navigation_but_preserves_game_values(tmp_path, monkeypatch):
    public = tmp_path / "public"
    public.mkdir()
    source = """const template = '<a href="/">Studio</a>';
location.assign('/?warmup=1');
location.replace('/#upload');
number.querySelector('small').textContent = '/' + max;
const promptKey = session + '/' + prompt;
"""
    (public / "battle.js").write_text(source, encoding="utf-8")
    monkeypatch.setattr(build, "ROOT", tmp_path)
    site = tmp_path / "site"
    build.frontend(site)

    expected = source.replace('href="/"', 'href="/PlayCraft-AI/studio/"')
    expected = expected.replace("'/?warmup", "'/PlayCraft-AI/studio/?warmup")
    expected = expected.replace("'/#upload", "'/PlayCraft-AI/studio/#upload")
    assert (site / "battle.js").read_text(encoding="utf-8") == expected
