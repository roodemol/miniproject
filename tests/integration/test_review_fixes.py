# Regression tests for review findings (RVW-002, RVW-027).
# RVW-002: `level` and `lang` inputs are validated; RVW-027: unknown URLs get a styled 404.
from fastapi.testclient import TestClient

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
