# Integration test — per-question folders and referenced figures (TST-017, REQ-004).
# Checks the real data on disk: every question has its own folder questions/qNNN/
# and every figure it references exists inside that folder (DEC-007).
from src import catalogue


def _referenced_images(question: dict) -> list[str]:
    refs = []
    if question.get("image"):
        refs.append(question["image"])
    for answer in question.get("answers", []):
        if answer.get("image"):
            refs.append(answer["image"])
    return refs


def test_every_question_has_its_own_folder():
    # TST-017 — every question's materials live under questions/qNNN/ (one folder per question).
    problems = []
    for question in catalogue.questions():
        folder = catalogue.QUESTION_DIR / f"q{question['qn']:03d}"
        if not folder.is_dir():
            problems.append(f"q{question['qn']:03d} (question {question['qn']})")
    assert problems == [], f"questions without a folder: {problems[:10]}"


def test_every_referenced_figure_exists_in_its_folder():
    # TST-017 — every figure referenced by a question (or an answer) is present.
    missing = []
    referenced = 0
    for question in catalogue.questions():
        folder = catalogue.QUESTION_DIR / f"q{question['qn']:03d}"
        for ref in _referenced_images(question):
            referenced += 1
            if not (folder / ref).is_file():
                missing.append(f"q{question['qn']:03d}/{ref}")
    assert missing == [], f"referenced figures not found: {missing[:10]}"
    assert referenced > 0, "the catalogue should reference at least one figure"


def test_a_question_without_an_image_still_has_a_folder():
    # TST-017 edge case — a question with no image reference still needs its folder.
    qn = next(q["qn"] for q in catalogue.questions() if "image" not in q)
    assert (catalogue.QUESTION_DIR / f"q{qn:03d}").is_dir()
