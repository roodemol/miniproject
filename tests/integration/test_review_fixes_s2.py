# Regression tests for sprint-2 review findings.
# S2-001: the labels block handed to the client script must use the keys the script reads
# (`labels.correct`, `labels.wrong`, `labels.question_word`, …), not the full i18n keys.
import json
import re

from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)

# The label keys the client script (src/static/training.js) reads from the labels block.
CLIENT_LABEL_KEYS = (
    "correct",
    "wrong",
    "correct_answer",
    "question_word",
    "of_word",
    "finished",
    "error",
    "empty",
    "retry",
    "loading",
    "figure_alt",
)


def _labels(html: str, lang: str = "de") -> dict:
    match = re.search(r'<script id="training-labels"[^>]*>(.*?)</script>', html, re.S)
    assert match, "the training page must expose a training-labels block"
    data = json.loads(match.group(1))
    # Sprint 5 (DES-010): both language label sets are embedded; the client picks one at runtime.
    assert set(data) == {"fr", "de"}, "the labels block must carry both language sets"
    return data[lang]


def _training_html() -> str:
    resp = client.get("/amateurfunk/harec/training")
    assert resp.status_code == 200
    return resp.text


def test_s2_001_labels_expose_the_keys_the_client_reads():
    # S2-001 — without these keys the client renders "undefined".
    labels = _labels(_training_html())
    missing = [key for key in CLIENT_LABEL_KEYS if key not in labels]
    assert not missing, f"the client would read undefined for: {missing}"


def test_s2_001_label_values_are_non_empty():
    # S2-001 — every label the client uses must resolve to real text.
    labels = _labels(_training_html())
    for key in CLIENT_LABEL_KEYS:
        assert labels.get(key), f"label {key!r} must be a non-empty string"
