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
    # TST-001 — recompute the counts from the RAW catalogue file with an independent
    # method (sets of question numbers), and check they agree with counts().
    import json

    raw = json.loads(catalogue.DATA_FILE.read_text(encoding="utf-8"))
    numbers = {licence: set() for licence in catalogue.LICENCES}
    for category in raw["categories"]:
        for question in category["questions"]:
            for licence in catalogue.LICENCES:
                if question["L"].get(licence):
                    numbers[licence].add(question["qn"])
    expected = {licence: len(values) for licence, values in numbers.items()}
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


def test_figure_url_points_to_the_mount():
    # RVW-023 — the serving contract is a mount-relative URL, not an on-disk path.
    assert catalogue.figure_url(34) == "/area/amateurfunk/questions/q034/figure.png"


def test_figure_url_none_when_no_figure():
    # RVW-023 — a question without a figure has no serving URL.
    qn = next(q["qn"] for q in catalogue.questions() if "image" not in q)
    assert catalogue.figure_url(qn) is None


def test_answer_image_url_resolves_a_picture_answer():
    # RVW-052/RVW-053 — a plain file name resolves through the single URL contract.
    assert catalogue.answer_image_url(65, "a.png") == "/area/amateurfunk/questions/q065/a.png"


def test_answer_image_url_rejects_a_non_basename():
    # RVW-053 — external catalogue data can never shape a traversal-like path.
    assert catalogue.answer_image_url(65, "../q066/a.png") is None
    assert catalogue.answer_image_url(65, "sub/a.png") is None
    assert catalogue.answer_image_url(65, None) is None


def test_answer_image_url_is_cached():
    # RVW-047 — the picture URL is resolved once and then served from the cache.
    catalogue.reset_cache()
    catalogue.answer_image_url(65, "a.png")
    assert (65, "a.png") in catalogue._ANSWER_IMAGE_URLS


def test_validate_rejects_a_question_whose_cat_does_not_match_its_category(tmp_path):
    # RVW-045 — the single membership rule is enforced at load time.
    import json

    bad = {
        "categories": [
            {"catid": "1.1", "questions": [
                {"qn": 1, "cat": "1.2", "L": {"HAREC": True}, "type": "mcsa"}
            ]}
        ]
    }
    path = tmp_path / "bad.json"
    path.write_text(json.dumps(bad), encoding="utf-8")
    try:
        catalogue.load(path)
    except catalogue.CatalogueMalformed:
        pass
    else:  # pragma: no cover - the load must fail
        raise AssertionError("a question whose cat does not match its category must be rejected")
