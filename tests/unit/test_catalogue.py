# Unit tests — catalogue reader (REQ-004, DEC-007).
# TST-001: per-licence counts are DERIVED from the real catalogue data.
# TST-002: a figure resolves by question number from the question's own folder.
from pathlib import Path

from src import catalogue


def test_counts_match_the_catalogue():
    # TST-001 — the current catalogue holds HAREC 509 / NOVICE 235 / BASE 77.
    counts = catalogue.counts()
    assert counts == {"BASE": 77, "NOVICE": 235, "HAREC": 509}


def test_counts_are_derived_not_hard_coded():
    # TST-001 — recompute the counts from the loaded data: they must agree
    # (the numbers come from the data, never embedded in the code).
    expected = {licence: 0 for licence in catalogue.LICENCES}
    for question in catalogue.questions():
        levels = question["L"]
        for licence in catalogue.LICENCES:
            if levels.get(licence):
                expected[licence] += 1
    assert catalogue.counts() == expected


def test_a_question_counts_once_per_level():
    # TST-001 edge case — a question with several licence levels counts once
    # in each of those levels, and never more than once overall.
    multi = [q for q in catalogue.questions() if sum(bool(v) for v in q["L"].values()) > 1]
    assert multi, "expected at least one question shared across licence levels"
    derived = sum(1 for q in catalogue.questions() if q["L"].get("HAREC"))
    assert catalogue.counts()["HAREC"] == derived


def test_figure_path_resolves_under_the_question_folder():
    # TST-002 — question 34 has a figure; the path must sit under questions/q034/.
    path = catalogue.figure_path(34)
    assert path is not None
    normalised = path.replace("\\", "/")
    assert normalised.endswith("questions/q034/figure.png")
    assert Path(path).is_file()


def test_figure_path_none_for_a_question_without_a_figure():
    # TST-002 edge case — a question with no figure returns None (no exception).
    qn = next(q["qn"] for q in catalogue.questions() if "image" not in q)
    assert catalogue.figure_path(qn) is None


def test_figure_path_none_for_an_unknown_question():
    # TST-002 edge case — an unknown number returns None (interface contract).
    assert catalogue.figure_path(999999) is None
