# Policy tests for sprint 3 (TST-026): no mcsa answer is served without text or a picture.
# This guards the invariant behind the picture-answer defect (advisor ticket #4).
from src import catalogue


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
