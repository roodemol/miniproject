# Quick-path test: the 404 page shows the RL "Frequency not found" cartoon (TASK-014).
from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)


def test_404_page_shows_the_cartoon_with_alt_text():
    resp = client.get("/nope")
    assert resp.status_code == 404
    assert "Error%20404.jpeg" in resp.text
    assert 'alt="' in resp.text
    assert "not-found-figure" in resp.text
