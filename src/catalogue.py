"""Exam Navigator — catalogue reader (DES-002, DEC-004, DEC-007).

Single access point for the ILR question data (REQ-004). Parses and validates
``data/amateurfunk-ilr/ilr-questions.data.json``, derives the per-licence counts and
resolves a question's figure from its own folder (``questions/qNNN/``). No catalogue
text or count is embedded here: everything comes from the data files.
"""
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data" / "amateurfunk-ilr"
DATA_FILE = DATA_DIR / "ilr-questions.data.json"
QUESTION_DIR = DATA_DIR / "questions"

# Mount point under which the question figures are served (RVW-023): the reader exposes
# figure URLs relative to this prefix, never an on-disk path.
AREA_URL_PREFIX = "/area/amateurfunk/questions"

LICENCES = ("BASE", "NOVICE", "HAREC")

# Parsed catalogue, kept in memory after the first read (read-only data).
_CACHE: dict | None = None
# Question index by number, cached alongside the catalogue (RVW-014).
_BY_NUMBER: dict[int, dict] | None = None
# Resolved figure URLs, cached per question to avoid a filesystem stat per request (S2-007).
_FIGURE_URLS: dict[int, str | None] = {}
# Resolved answer-picture URLs, cached per (question, file) (RVW-047): the mcsa answers are on
# the /api/questions hot path, so they get the same shielding as the figures (S2-007).
_ANSWER_IMAGE_URLS: dict[tuple[int, str], str | None] = {}


class CatalogueError(Exception):
    """Base class for catalogue problems (DES-002 interface contract)."""


class CatalogueNotFound(CatalogueError):
    """The catalogue file is missing on disk."""


class CatalogueMalformed(CatalogueError):
    """The catalogue file is unreadable or does not match the expected schema."""


def _read_raw(path: Path = DATA_FILE) -> dict:
    """Read and JSON-parse a catalogue file, mapping IO/parse errors to typed errors.

    :param path: the catalogue file to read (defaults to the current data file).
    :returns: the parsed JSON object.
    :raises CatalogueNotFound: the file does not exist.
    :raises CatalogueMalformed: the file is not valid JSON or its root is not an object.
    """
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError as exc:
        raise CatalogueNotFound(str(path)) from exc
    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise CatalogueMalformed(f"invalid JSON in {path.name}: {exc}") from exc
    if not isinstance(data, dict):
        raise CatalogueMalformed("catalogue root must be a JSON object")
    return data


def _validate(data: dict) -> dict:
    """Validate the structural invariants the reader relies on (REQ-004).

    Checks that ``categories`` is a list of objects with a ``catid`` and a ``questions``
    list, that every question is an object carrying ``qn``, ``cat`` and an object ``L``,
    that each question's ``cat`` matches its enclosing ``catid`` (single membership rule,
    RVW-045), and that no question number repeats.

    :raises CatalogueMalformed: any of the above invariants is violated.
    """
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
            if question["cat"] != category.get("catid"):
                raise CatalogueMalformed(
                    f"question {question['qn']} 'cat' {question['cat']!r} does not match "
                    f"category {category.get('catid')!r}"
                )
            qn = question["qn"]
            if qn in seen:
                raise CatalogueMalformed(f"duplicate question number {qn}")
            seen.add(qn)
    return data


def load(path: Path | None = None) -> dict:
    """Return the parsed, validated catalogue (``{version, source, categories}``).

    The result is cached in memory for the default data file. Passing ``path`` bypasses
    the cache and validates that file directly (used by tests).

    :param path: an alternative catalogue file to read, or ``None`` for the default.
    :raises CatalogueNotFound | CatalogueMalformed: see :func:`_read_raw` / :func:`_validate`.
    """
    global _CACHE
    if path is not None:
        return _validate(_read_raw(path))
    if _CACHE is None:
        _CACHE = _validate(_read_raw(DATA_FILE))
    return _CACHE


def reset_cache() -> None:
    """Forget the in-memory catalogue, question index and figure URLs (tests, data update)."""
    global _CACHE, _BY_NUMBER
    _CACHE = None
    _BY_NUMBER = None
    _FIGURE_URLS.clear()
    _ANSWER_IMAGE_URLS.clear()


def questions() -> list[dict]:
    """Flatten the catalogue into a single list of question entries."""
    return [
        question
        for category in load()["categories"]
        for question in category["questions"]
    ]


def _by_number() -> dict[int, dict]:
    """Index the questions by their number (``qn``), cached on first use (RVW-014)."""
    global _BY_NUMBER
    if _BY_NUMBER is None:
        _BY_NUMBER = {question["qn"]: question for question in questions()}
    return _BY_NUMBER


def counts() -> dict:
    """Return the per-licence question counts, DERIVED from the data (REQ-002).

    The numbers are never hard-coded: they are recomputed from every question's ``L``
    map on each call, so a change to the catalogue file is reflected automatically.
    """
    tally = {licence: 0 for licence in LICENCES}
    for question in questions():
        levels = question.get("L", {})
        for licence in LICENCES:
            if levels.get(licence):
                tally[licence] += 1
    return tally


def _asset_url(question_number: int, filename: str) -> str:
    """Build the serving URL for a file in a question's folder (single URL contract, RVW-052).

    Both the figure and the answer-picture resolvers delegate here, so the mount/URL shape is
    written once. The file name is always a basename (never a path).

    :param question_number: the question number (``qn``).
    :param filename: the file's basename (e.g. ``figure.png``).
    :returns: a URL such as ``/area/amateurfunk/questions/q034/figure.png``.
    """
    return f"{AREA_URL_PREFIX}/q{question_number:03d}/{filename}"


def figure_path(question_number: int) -> str | None:
    """Resolve a question's figure from its own folder (REQ-004, DEC-007).

    The folder is derived from the integer number alone; the file name comes from the
    question's own data. Returns ``None`` when the question exists but has no figure, or
    when the referenced file is not present on disk.

    :param question_number: the question number (``qn``).
    :returns: the path to the figure, or ``None``.
    """
    question = _by_number().get(question_number)
    if question is None:
        return None
    image = question.get("image")
    if not image:
        return None
    candidate = QUESTION_DIR / f"q{question_number:03d}" / image
    return str(candidate) if candidate.exists() else None


def figure_url(question_number: int) -> str | None:
    """Return the serving URL for a question's figure (the stable HTTP contract).

    The URL is relative to the application mount (:data:`AREA_URL_PREFIX`); the folder is
    derived from the integer number alone. The on-disk path from :func:`figure_path` is an
    implementation detail and is never exposed to HTTP consumers. The result is cached per
    question (S2-007), so a session load does not stat the filesystem per question.

    :param question_number: the question number (``qn``).
    :returns: a URL such as ``/area/amateurfunk/questions/q034/figure.png``, or ``None``.
    """
    if question_number not in _FIGURE_URLS:
        path = figure_path(question_number)
        _FIGURE_URLS[question_number] = (
            None if path is None else _asset_url(question_number, Path(path).name)
        )
    return _FIGURE_URLS[question_number]


def answer_image_url(question_number: int, image: str | None) -> str | None:
    """Return the serving URL for one answer's picture (REQ-005, TASK-015).

    The picture lives in the question's own folder; the URL is relative to the application
    mount (:data:`AREA_URL_PREFIX`). Only a plain file name is accepted (RVW-053): a value
    that is not a basename (contains ``/`` or ``\\``, or is ``.``/``..``) is rejected, so the
    catalogue's external data can never shape a traversal-like path. The result is cached per
    ``(question, file)`` (RVW-047), so the answers API does not stat the filesystem per request.

    :param question_number: the question number (``qn``).
    :param image: the catalogue answer's ``image`` file name (e.g. ``a.png``), or ``None``.
    :returns: a URL such as ``/area/amateurfunk/questions/q065/a.png``, or ``None``.
    """
    if not image:
        return None
    name = Path(image).name
    if name != image or name in (".", ".."):
        return None  # not a plain file name — refuse rather than build a traversal-shaped URL
    key = (question_number, name)
    if key not in _ANSWER_IMAGE_URLS:
        candidate = QUESTION_DIR / f"q{question_number:03d}" / name
        _ANSWER_IMAGE_URLS[key] = _asset_url(question_number, name) if candidate.exists() else None
    return _ANSWER_IMAGE_URLS[key]


def _questions_of(code: str, question_type: str) -> list[dict]:
    """Return a level's questions of one type, in catalogue order (the shared domain predicate).

    The ``type`` + licence-level rule is written once here and reused by :func:`questions_for`
    and :func:`categories_for`, so the reader holds a single definition of "this level's
    questions of this type" (RVW-045).

    :param code: the upper-case licence code (BASE / NOVICE / HAREC).
    :param question_type: the catalogue ``type`` value (mcsa / match-text / open-text).
    :returns: the matching question entries (empty when none match).
    """
    return [
        question
        for question in questions()
        if question.get("type") == question_type and question.get("L", {}).get(code)
    ]


def questions_for(level: str, question_type: str, categories: list[str] | None = None) -> list[dict]:
    """Return a level's questions of one type, in catalogue order (the domain rule, S2-008).

    This is the filter the JSON API and any future caller share; keeping it here means the
    catalogue schema is read in exactly one place.

    :param level: the licence code (BASE / NOVICE / HAREC), case-insensitive.
    :param question_type: the catalogue ``type`` value (mcsa / match-text / open-text).
    :param categories: an optional set of ``catid`` values; when given, only questions whose
        ``cat`` is in the set are returned (REQ-006 topic filtering). ``None`` means all.
    :returns: the matching question entries (empty when none match).
    """
    code = level.upper()
    wanted = set(categories) if categories else None
    return [
        question
        for question in _questions_of(code, question_type)
        if wanted is None or question.get("cat") in wanted
    ]


def categories_for(level: str, question_type: str = "mcsa") -> list[dict]:
    """Return the level's topic categories that hold questions of the given type (REQ-006).

    A category is listed only when it holds at least one question of ``question_type`` for the
    requested ``level``; the count is that number. Membership is decided by the question's
    ``cat`` field — the same rule :func:`questions_for` uses — never by the enclosing folder
    (RVW-045). The names come from the catalogue, never hard-coded here.

    :param level: the licence code (BASE / NOVICE / HAREC), case-insensitive.
    :param question_type: the catalogue ``type`` value (default ``mcsa``).
    :returns: a list of ``{catid, text_fr, text_de, count}`` dicts, in catalogue order.
    """
    code = level.upper()
    by_cat: dict[str, int] = {}
    for question in _questions_of(code, question_type):
        cat = question.get("cat")
        by_cat[cat] = by_cat.get(cat, 0) + 1
    listed: list[dict] = []
    for category in load()["categories"]:
        count = by_cat.get(category["catid"], 0)
        if count:
            listed.append(
                {
                    "catid": category["catid"],
                    "text_fr": category.get("fr"),
                    "text_de": category.get("de"),
                    "count": count,
                }
            )
    return listed
