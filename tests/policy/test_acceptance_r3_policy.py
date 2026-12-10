# Policy tests for sprint 3 (TST-026): no mcsa answer is served without text or a picture.
# This guards the invariant behind the picture-answer defect (advisor ticket #4).
from pathlib import Path

from src import catalogue

QUESTIONS_DIR = catalogue.QUESTION_DIR


def test_tst_026_every_mcsa_answer_has_text_or_a_picture():
    for level in catalogue.LICENCES:
        for question in catalogue.questions_for(level, "mcsa"):
            for answer in question.get("answers", []):
                has_text = bool(answer.get("fr") or answer.get("de"))
                has_image = bool(answer.get("image"))
                assert has_text or has_image, (
                    f"level {level} question {question['qn']}: "
                    "answer with neither text nor picture"
                )


def test_tst_026_every_referenced_answer_picture_exists_on_disk():
    # RVW-059 — a referenced picture that is missing would render an unanswerable blank, so
    # every catalogue answer image must resolve under the question's own folder.
    for level in catalogue.LICENCES:
        for question in catalogue.questions_for(level, "mcsa"):
            for answer in question.get("answers", []):
                image = answer.get("image")
                if image:
                    candidate = QUESTIONS_DIR / f"q{question['qn']:03d}" / Path(image).name
                    assert candidate.is_file(), (
                        f"question {question['qn']}: answer picture {image} is missing on disk"
                    )
