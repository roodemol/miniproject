# Exam Navigator — catalogue reader (DES-002, DEC-004).
# Single access point for the ILR question data (REQ-004). Parses and validates
# data/amateurfunk-ilr/ilr-questions.data.json, derives the per-licence counts
# and resolves a question's figure from its own folder (DEC-007). No catalogue
# text or count is ever embedded here: everything comes from the data files.
import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "amateurfunk-ilr"
DATA_FILE = DATA_DIR / "ilr-questions.data.json"
QUESTION_DIR = DATA_DIR / "questions"

LICENCES = ("BASE", "NOVICE", "HAREC")

# Parsed catalogue, kept in memory after the first read (read-only data).
_CACHE: dict | None = None


class CatalogueError(Exception):
    # Base class for catalogue problems (DES-002 interface contract).
    pass


class CatalogueNotFound(CatalogueError):
    # The catalogue file is missing on disk.
    pass


class CatalogueMalformed(CatalogueError):
    # The catalogue file is unreadable or does not match the expected schema.
    pass


def _read_raw() -> dict:
    # Read and JSON-parse the catalogue file, mapping IO/parse errors to our types.
    try:
        text = DATA_FILE.read_text(encoding="utf-8")
    except FileNotFoundError as exc:
        raise CatalogueNotFound(str(DATA_FILE)) from exc
    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise CatalogueMalformed(f"invalid JSON in {DATA_FILE.name}: {exc}") from exc
    if not isinstance(data, dict):
        raise CatalogueMalformed("catalogue root must be a JSON object")
    return data


def _validate(data: dict) -> dict:
    # Validate the structural invariants the reader relies on (REQ-004).
    categories = data.get("categories")
    if not isinstance(categories, list):
        raise CatalogueMalformed("'categories' must be a list")
    seen: set[int] = set()
    for category in categories:
        if not isinstance(category, dict):
            raise CatalogueMalformed("each category must be a JSON object")
        if "catid" not in category:
            raise CatalogueMalformed("category missing 'catid'")
        questions = category.get("questions")
        if not isinstance(questions, list):
            raise CatalogueMalformed(f"category {category.get('catid')} has no 'questions' list")
        for question in questions:
            if not isinstance(question, dict):
                raise CatalogueMalformed("each question must be a JSON object")
            for field in ("qn", "cat", "L"):
                if field not in question:
                    raise CatalogueMalformed(f"question missing '{field}'")
            if not isinstance(question["L"], dict):
                raise CatalogueMalformed(f"question {question['qn']} 'L' must be an object")
            qn = question["qn"]
            if qn in seen:
                raise CatalogueMalformed(f"duplicate question number {qn}")
            seen.add(qn)
    return data


def load() -> dict:
    # Parse and validate the whole catalogue ({version, source, categories}), cached.
    global _CACHE
    if _CACHE is None:
        _CACHE = _validate(_read_raw())
    return _CACHE


def questions() -> list[dict]:
    # Flatten the catalogue into a single list of question entries.
    return [question for category in load()["categories"] for question in category["questions"]]


def _by_number() -> dict[int, dict]:
    return {question["qn"]: question for question in questions()}


def counts() -> dict:
    # Per-licence question counts, DERIVED from the data (REQ-002) — never hard-coded.
    tally = {licence: 0 for licence in LICENCES}
    for question in questions():
        levels = question.get("L", {})
        for licence in LICENCES:
            if levels.get(licence):
                tally[licence] += 1
    return tally


def figure_path(question_number: int) -> str | None:
    # Resolve a question's figure from its own folder (REQ-004, DEC-007).
    # The folder is derived from the integer number only; the file name comes from
    # the question's own data. Returns None when the question or the file is absent.
    question = _by_number().get(question_number)
    if question is None:
        return None
    image = question.get("image")
    if not image:
        return None
    candidate = QUESTION_DIR / f"q{question_number:03d}" / image
    return str(candidate) if candidate.exists() else None
