# Integration tests — smoke checks of the app's HTTP pages and JSON API
# (REQ-001, REQ-002, REQ-003, REQ-004). Detailed page behaviour is finalised in TASK-003.
from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)


def test_app_has_title():
    assert app.title == "Exam Navigator"


def test_expected_routes_exist():
    paths = {route.path for route in app.routes}
    assert "/" in paths
    assert "/about" in paths
    assert "/api/catalogue" in paths


def test_home_page_renders():
    # TST-004
    resp = client.get("/")
    assert resp.status_code == 200
    assert "Amateurfunk" in resp.text
    # A disabled area is rendered inert (no anchor) with the "disabled" style (RVW-024:
    # `aria-disabled` on a plain <li> has no assistive-tech effect, so it is dropped).
    assert 'class="area disabled"' in resp.text


def test_about_page_shows_identity_and_licences():
    # TST-006 (+ RVW-036)
    resp = client.get("/about")
    assert resp.status_code == 200
    assert "Exam Navigator" in resp.text
    assert "EUPL v1.2" in resp.text
    assert "ILR" in resp.text
    assert "Gilles Risch - LX3GR" in resp.text
    assert "Vibe Coding" in resp.text  # the AI-assisted creation is disclosed


def test_training_route_serves_level():
    # TST-008
    resp = client.get("/amateurfunk/harec/training")
    assert resp.status_code == 200
    assert "HAREC" in resp.text


def test_catalogue_api_returns_counts():
    # TST-007
    resp = client.get("/api/catalogue")
    assert resp.status_code == 200
    assert resp.json() == {"levels": {"BASE": 77, "NOVICE": 235, "HAREC": 509}}
