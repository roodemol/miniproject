# Exam Navigator — FastAPI application (DES-001, DEC-003).
# One FastAPI app serves the Jinja2 pages (home, licence levels, training, about) and the
# JSON catalogue API. The catalogue is loaded by src/catalogue.py.
from pathlib import Path

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.responses import HTMLResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from starlette.exceptions import HTTPException as StarletteHTTPException

from src import catalogue
from src.i18n import t

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = catalogue.DATA_DIR  # single source for the data location (RVW-022)

templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))
templates.env.globals["t"] = t

app = FastAPI(title="Exam Navigator", version="0.3.0")  # keep in step with the release tag (DELIVER)
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
# Only the needed data subdirectories are served (RVW-003): the RL logos and the
# per-question figures. The raw catalogue, the index files and the source PDFs stay private.
app.mount("/area/amateurfunk/rl", StaticFiles(directory=str(DATA_DIR / "rl")), name="area-branding")
app.mount("/area/amateurfunk/questions", StaticFiles(directory=str(DATA_DIR / "questions")), name="area-questions")

AUTHOR = "Gilles Risch - LX3GR"
RL_LOGO_SMALL = "rl_logo_26x60.gif"
RL_LOGO_LARGE = "RL_Logo_WhiteBorder_131x300.gif"
DEFAULT_LANG = "de"  # the app starts in German (user preference)
SUPPORTED_LANGS = ("fr", "de")


def _lang(lang: str) -> str:
    """Return a supported UI language code, falling back to the default (RVW-002)."""
    return lang if lang in SUPPORTED_LANGS else DEFAULT_LANG


# Licence levels offered inside the amateur-radio area (REQ-002). Derived from the single
# source in the reader (RVW-015); the count per level comes from the catalogue, never hard-coded.
AMATEURFUNK_LEVELS = list(catalogue.LICENCES)

# The catalogue's question types the questions API can serve (S2-016): an unknown type is
# rejected instead of silently returning an empty session.
KNOWN_QUESTION_TYPES = ("mcsa", "match-text", "open-text")

# UI labels handed to the client training script (REQ-005). The text comes from the i18n
# resources at render time, never hard-coded in the JavaScript.
TRAINING_LABELS = (
    "training.answers",
    "training.submit",
    "training.next",
    "training.correct",
    "training.wrong",
    "training.correct_answer",
    "training.loading",
    "training.error",
    "training.question_word",
    "training.of_word",
    "training.finished",
    "training.empty",
    "training.retry",
    "training.figure_alt",
    "training.noscript",
    "training.sidebar",
    "training.status_neutral",
    "training.status_correct",
    "training.status_partial",
    "training.status_wrong",
    "training.answer_word",
    "training.answer_label",
    "training.match_hint",
    "training.open_hint",
    "training.reveal",
    "training.solution",
    "training.assess_question",
    "training.assess_correct",
    "training.assess_partial",
    "training.assess_wrong",
    "training.assess_recorded",
    # Sprint 5 — progress summary, reset control/dialog and the runtime language switch (REQ-009,
    # REQ-010, DES-009, DES-010).
    "training.title",
    "training.progress_answered",
    "training.progress_correct",
    "training.reset_button",
    "training.reset_dialog_title",
    "training.reset_dialog_body",
    "training.reset_confirm",
    "training.reset_cancel",
    "training.lang_group",
    "training.lang_fr",
    "training.lang_de",
    "training.lang_changed",
    "training.practice_again",
)

# Exam areas — amateur radio enabled, the others greyed out (REQ-001). The visible
# labels come from the i18n resources (key `area.<id>`), never hard-coded here.
EXAM_AREAS = [
    {"id": "amateurfunk", "enabled": True},
    {"id": "binnenfunk", "enabled": False},
    {"id": "fuehrerschein", "enabled": False},
]

# The single enabled area is the one the training flow lives in (RVW-217): derived from the list
# above rather than a second hard-coded "amateurfunk" string.
DEFAULT_AREA = next(area["id"] for area in EXAM_AREAS if area["enabled"])

# Study modes listed on the mode-selection screen (REQ-008, DES-007). The first is active and
# links to the existing topic flow; the other five are inert placeholders (no href) until their
# sprints ship (DEC-020). The visible labels come from the i18n resources at render time
# (key `modes.label.<id>`), never hard-coded in the template.
STUDY_MODES = (
    {"id": "thementraining", "enabled": True},
    {"id": "zufaellige_fragen", "enabled": False},
    {"id": "wiederholung", "enabled": False},
    {"id": "einzelne_frage", "enabled": False},
    {"id": "pruefungssimulation", "enabled": False},
    {"id": "merkblaetter", "enabled": False},
)


@app.get("/", response_class=HTMLResponse)
async def home(request: Request, lang: str = DEFAULT_LANG):
    """Home screen listing the exam areas (REQ-001)."""
    lang = _lang(lang)
    return templates.TemplateResponse(
        request,
        "home.html",
        {"areas": EXAM_AREAS, "lang": lang, "logo": None},
    )


@app.get("/amateurfunk", response_class=HTMLResponse)
async def area_levels(request: Request, lang: str = DEFAULT_LANG):
    """Licence-level selection inside the amateur-radio area (REQ-002, DEC-005).

    Each level links to its training page and shows its derived question count.
    """
    lang = _lang(lang)
    return templates.TemplateResponse(
        request,
        "levels.html",
        {"levels": AMATEURFUNK_LEVELS, "counts": catalogue.counts(), "lang": lang,
         "logo": RL_LOGO_SMALL},
    )


@app.get("/about", response_class=HTMLResponse)
async def about(request: Request, lang: str = DEFAULT_LANG):
    """About page — name, author, explanation, RL logo, licences, repo link (REQ-003)."""
    lang = _lang(lang)
    return templates.TemplateResponse(
        request,
        "about.html",
        {"version": app.version, "lang": lang, "author": AUTHOR, "logo": None,
         "area_logo": RL_LOGO_LARGE},
    )


@app.get("/amateurfunk/{level}/modes", response_class=HTMLResponse)
async def modes(request: Request, level: str, lang: str = DEFAULT_LANG):
    """Study-mode selection screen — the entry point after the licence level (REQ-008, DES-007).

    Six mode tiles styled like the licence-level page: Thementraining links to the existing
    topic-selection flow, the other five are inert placeholders until their sprints ship
    (DEC-020). An unknown level is rejected with 404, mirroring the topics/training routes
    (RVW-115); every tile href is built from the validated upper-case code, never the raw
    path segment. The labels come from :data:`STUDY_MODES` + the i18n resources.
    """
    lang = _lang(lang)
    level_code = level.upper()
    if level_code not in AMATEURFUNK_LEVELS:
        raise HTTPException(status_code=404, detail="Unknown licence level")
    return templates.TemplateResponse(
        request,
        "modes.html",
        {
            "level": level_code,
            "lang": lang,
            "logo": RL_LOGO_SMALL,
            "modes": [
                {
                    "id": mode["id"],
                    "enabled": mode["enabled"],
                    "label": t(f"modes.label.{mode['id']}", lang),
                }
                for mode in STUDY_MODES
            ],
            "labels": {
                "coming_soon": t("modes.coming_soon", lang),
                "open": t("modes.open", lang),
                "topics_subtitle": t("modes.subtitle.thementraining", lang),
            },
        },
    )


@app.get("/amateurfunk/{level}/topics", response_class=HTMLResponse)
async def topics(request: Request, level: str, lang: str = DEFAULT_LANG):
    """Topic selection page for a licence level (REQ-006, DES-006).

    Lists the level's topic categories (with their question counts) as checkboxes; submitting
    the form starts a training session restricted to the chosen categories.
    """
    lang = _lang(lang)
    level_code = level.upper()
    if level_code not in AMATEURFUNK_LEVELS:
        raise HTTPException(status_code=404, detail="Unknown licence level")
    return templates.TemplateResponse(
        request,
        "topics.html",
        {"level": level_code, "lang": lang, "logo": RL_LOGO_SMALL,
         "categories": catalogue.categories_for(level_code)},
    )


@app.get("/amateurfunk/{level}/training", response_class=HTMLResponse)
async def training(
    request: Request,
    level: str,
    lang: str = DEFAULT_LANG,
    category: list[str] | None = Query(None),
):
    """Training page for the chosen licence level (REQ-002 / REQ-003 / REQ-005 / REQ-006).

    Renders the mcsa session shell (DES-005): the client script fetches the level's
    questions from the questions API, optionally restricted to the chosen topic
    ``category`` values (REQ-006). An unknown level is rejected with 404 (RVW-002).
    """
    lang = _lang(lang)
    level_code = level.upper()
    if level_code not in AMATEURFUNK_LEVELS:
        raise HTTPException(status_code=404, detail="Unknown licence level")
    # The training page is inside the amateur-radio area; its progress is scoped to that area
    # (REQ-009, DEC-024). Both languages' labels are embedded so the runtime switch re-renders
    # in place without a server round-trip (REQ-010, DES-010, RVW-189).
    area = DEFAULT_AREA
    labels = {
        code: {key.split(".")[-1]: t(key, code) for key in TRAINING_LABELS}
        for code in SUPPORTED_LANGS
    }
    for code in SUPPORTED_LANGS:
        labels[code]["area_label"] = t(f"area.{area}", code)
    return templates.TemplateResponse(
        request,
        "training.html",
        {"level": level_code, "lang": lang, "logo": RL_LOGO_SMALL,
         "area": area, "area_label": t(f"area.{area}", lang),
         "categories": category or [],
         # The client script reads short keys (labels.correct, …), so strip the
         # "training." prefix when building the dict (S2-001).
         "labels": labels},
    )


@app.get("/api/catalogue")
async def catalogue_api():
    """JSON catalogue API returning the per-licence question counts (REQ-004)."""
    return {"levels": catalogue.counts()}


@app.get("/api/categories")
async def categories_api(level: str):
    """JSON categories API — a level's topic categories (REQ-006, DES-006).

    The categories that hold at least one ``mcsa`` question for the requested ``level``, each
    with its ``catid``, its FR/DE name and its question count. An unknown level is rejected
    with 404 (mirrors the questions API).
    """
    level_code = level.upper()
    if level_code not in AMATEURFUNK_LEVELS:
        raise HTTPException(status_code=404, detail="Unknown licence level")
    listed = catalogue.categories_for(level_code)
    return {"level": level_code, "count": len(listed), "categories": listed}


@app.get("/api/questions")
async def questions_api(
    level: str,
    qtype: str = Query("mcsa", alias="type"),
    category: list[str] | None = Query(None),
):
    """JSON questions API — a level's questions of a given type (REQ-005, REQ-006, DES-005).

    Type-aware endpoint feeding the client-side training session: the questions of the
    requested ``type`` (optional, default ``mcsa``) that belong to the requested licence
    ``level``, optionally restricted to one or more ``category`` ``catid`` values (REQ-006).
    An unknown level or type is rejected with 404 (RVW-002 / S2-016); an unknown category
    simply yields an empty session. mcsa questions carry their ``answers`` (each with a
    ``correct`` flag); the other types carry their answer in ``solution`` (S2-003). The answers
    keep their catalogue order (the client shuffles); a question contributes its figure URL
    when it has one.
    """
    level_code = level.upper()
    if level_code not in AMATEURFUNK_LEVELS:
        raise HTTPException(status_code=404, detail="Unknown licence level")
    if qtype not in KNOWN_QUESTION_TYPES:
        raise HTTPException(status_code=404, detail="Unknown question type")
    selected = catalogue.questions_for(level_code, qtype, category)
    return {
        "level": level_code,
        "type": qtype,
        "categories": category or [],
        "count": len(selected),
        "questions": [_question_payload(question) for question in selected],
    }


def _question_payload(question: dict) -> dict:
    """Shape one catalogue question for the JSON questions API (REQ-005, DES-005, S2-003, TASK-015).

    mcsa questions expose their ``answers`` (each with a ``correct`` flag and, when the answer
    is a picture rather than text, an ``image_url``); the match-text and open-text questions
    expose their answer in ``solution`` instead.
    """
    payload = {
        "number": question["qn"],
        "type": question.get("type"),
        "text_fr": question.get("fr"),
        "text_de": question.get("de"),
        "answers": [
            {
                "text_fr": answer.get("fr"),
                "text_de": answer.get("de"),
                "image_url": catalogue.answer_image_url(question["qn"], answer.get("image")),
                "correct": bool(answer.get("correct")),
            }
            for answer in question.get("answers", [])
        ],
        "figure_url": catalogue.figure_url(question["qn"]),
    }
    solution = question.get("solution")
    if solution:
        payload["solution"] = {"text_fr": solution.get("fr"), "text_de": solution.get("de")}
    return payload


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    """Add baseline security headers to every response, and withhold the marked-answer images.

    The questions directory is served with ``StaticFiles`` for the figures and answer pictures,
    but each question folder also holds ``question.png`` — the marked solution, which the app
    never references and must not expose (RVW-050). Any request for it is answered 404 here,
    before the static mount, so the withheld file is never served.
    """
    path = request.url.path
    if path.startswith("/area/amateurfunk/questions/") and path.rsplit("/", 1)[-1] == "question.png":
        response = Response(status_code=404)
    else:
        response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "same-origin"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; img-src 'self' data:; object-src 'none'; "
        "frame-ancestors 'none'; base-uri 'self'"
    )
    return response


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """Render a styled 404 page for unknown URLs (RVW-027); other HTTP errors stay JSON."""
    if exc.status_code == 404:
        lang = _lang(request.query_params.get("lang", DEFAULT_LANG))
        return templates.TemplateResponse(
            request, "404.html", {"lang": lang, "logo": None}, status_code=404
        )
    return JSONResponse({"detail": exc.detail}, status_code=exc.status_code)
