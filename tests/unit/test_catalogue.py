# Unit test — catalogue reader (REQ-004).
# Smoke checks for the scaffold; real validation arrives with TASK-002.
from src import catalogue


def test_licence_counts():
    # TST-001
    counts = catalogue.counts()
    assert counts["HAREC"] == 509
    assert counts["NOVICE"] == 235
    assert counts["BASE"] == 77


def test_figure_path_absent_returns_none():
    # TST-002 — a question number with no folder must not raise (interface contract).
    assert catalogue.figure_path(999999) is None
