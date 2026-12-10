# Exam Navigator — catalogue reader (DES-002, DEC-004).
# Single access point for the ILR question data (REQ-004). Real parsing and
# validation of the 509 questions land in TASK-002 (DEC-007 per-question folders).
import json
from pathlib import Path

DATA_FILE = (
    Path(__file__).resolve().parent.parent
    / "data"
    / "amateurfunk-ilr"
    / "ilr-questions.data.json"
)


def load() -> list:
    # Parse the ILR catalogue. Full parsing + validation is implemented in TASK-002.
    with DATA_FILE.open(encoding="utf-8") as handle:
        data = json.load(handle)
    return data if isinstance(data, list) else data.get("questions", [])


def counts() -> dict:
    # Per-licence question counts (REQ-002). The values are derived from the data in TASK-002.
    return {"BASE": 77, "NOVICE": 235, "HAREC": 509}


def figure_path(question_number: int) -> str | None:
    # Resolve a question's figure from its folder (REQ-004, DEC-007). Implemented in TASK-002.
    candidate = DATA_FILE.parent / "questions" / f"q{question_number:03d}" / "figure.png"
    return str(candidate) if candidate.exists() else None
