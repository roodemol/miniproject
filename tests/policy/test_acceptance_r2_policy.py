"""Policy test — every mcsa question has exactly one correct answer (REQ-005, TST-022).

A data-level scan of the catalogue (no runtime): the training feedback relies on each mcsa
question having exactly one answer flagged ``correct``.
"""
from src import catalogue


def test_tst022_every_mcsa_question_has_exactly_one_correct_answer():
    mcsa = [q for q in catalogue.questions() if q.get("type") == "mcsa"]
    assert mcsa, "the catalogue must contain mcsa questions"

    correct_counts = {
        q["qn"]: sum(1 for a in q.get("answers", []) if a.get("correct"))
        for q in mcsa
    }
    offenders = {qn: n for qn, n in correct_counts.items() if n != 1}
    assert offenders == {}, f"mcsa questions without exactly one correct answer: {offenders}"
