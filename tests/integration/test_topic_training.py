# Page-level checks for the topic-training slice (REQ-006, TASK-005).
# The sidebar behaviour itself is covered by the DOM-free session tests (TST-024); these
# checks confirm the pages render the topic selection and the sidebar shell.
from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)


def test_topics_page_lists_the_levels_categories_as_checkboxes():
    resp = client.get("/amateurfunk/harec/topics")
    assert resp.status_code == 200
    assert 'name="category" value="1.1"' in resp.text
    assert "108" in resp.text  # the HAREC count for category 1.1


def test_topics_page_rejects_an_unknown_level():
    assert client.get("/amateurfunk/bogus/topics").status_code == 404


def test_training_page_carries_the_chosen_categories_and_the_sidebar_shell():
    resp = client.get("/amateurfunk/harec/training?category=1.1&category=1.2")
    assert resp.status_code == 200
    assert 'data-categories="1.1,1.2"' in resp.text
    assert 'id="question-sidebar"' in resp.text


def test_training_page_without_categories_has_an_empty_filter():
    resp = client.get("/amateurfunk/harec/training")
    assert resp.status_code == 200
    assert 'data-categories=""' in resp.text
