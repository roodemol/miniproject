# Regression tests for review findings (RVW-002, RVW-027).
# RVW-002: `level` and `lang` inputs are validated; RVW-027: unknown URLs get a styled 404.
from html import unescape

from fastapi.testclient import TestClient

from src import catalogue
from src.app import app

client = TestClient(app)


def test_rvw002_unknown_level_returns_404():
    # /amateurfunk/{level}/training must reject a level that is not BASE/NOVICE/HAREC.
    resp = client.get("/amateurfunk/banana/training")
    assert resp.status_code == 404
    assert "BANANA" not in resp.text


def test_rvw002_known_levels_still_work():
    for level in ("base", "novice", "harec"):
        resp = client.get(f"/amateurfunk/{level}/training")
        assert resp.status_code == 200
        assert level.upper() in resp.text


def test_rvw002_unknown_lang_falls_back_to_default():
    # An unsupported ?lang value must fall back to the default language (German),
    # not render a half-empty page.
    resp = client.get("/?lang=xx")
    assert resp.status_code == 200
    assert '<html lang="de"' in resp.text
    assert "Amateurfunk" in resp.text  # the area label is rendered (not blank)


def test_rvw027_unknown_url_returns_html_404_page():
    resp = client.get("/nope")
    assert resp.status_code == 404
    assert "text/html" in resp.headers["content-type"]


def test_rvw003_private_data_files_are_not_served():
    # RVW-003: the raw catalogue and the internal index files must NOT be publicly reachable.
    for path in (
        "/area/amateurfunk/ilr-questions.data.json",
        "/area/amateurfunk/answers_index.json",
        "/area/amateurfunk/figure_blocklist.json",
    ):
        assert client.get(path).status_code == 404, path


def test_rvw003_public_assets_still_served():
    # RVW-003: only the RL logos and the question figures stay reachable.
    assert client.get("/area/amateurfunk/rl/img/rl_logo_26x60.gif").status_code == 200
    assert client.get("/area/amateurfunk/questions/q034/figure.png").status_code == 200


def test_rvw032_figure_is_served_over_http():
    # RVW-032 — a referenced figure is reachable over HTTP (REQ-004 AC2 "is served").
    url = catalogue.figure_url(34)
    assert url is not None
    resp = client.get(url)
    assert resp.status_code == 200
    assert resp.headers["content-type"].startswith("image/")


def test_req003_language_switch_changes_the_ui_text():
    # REQ-003 AC3 (+ RVW-012) — switching FR/DE changes the UI text.
    de = unescape(client.get("/?lang=de").text)
    fr = unescape(client.get("/?lang=fr").text)
    assert "Wählen Sie einen Prüfungsbereich" in de
    assert "Choisissez un domaine d'examen" in fr

