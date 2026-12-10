# Exam Navigator — FastAPI application (DES-001, DEC-003).
# One FastAPI app serves the Jinja2 pages (home, licence levels, training, about) and the
# JSON catalogue API. The catalogue is loaded by src/catalogue.py.
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from starlette.exceptions import HTTPException as StarletteHTTPException

from src import catalogue
from src.i18n import t

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR.parent / "data" / "amateurfunk-ilr"

templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))
templates.env.globals["t"] = t

app = FastAPI(title="Exam Navigator", version="0.1.0")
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


# Licence levels offered inside the amateur-radio area (REQ-002). The question
# count shown for each level is derived from the catalogue (never hard-coded).
AMATEURFUNK_LEVELS = ["BASE", "NOVICE", "HAREC"]

# Exam areas — amateur radio enabled, the others greyed out (REQ-001).
EXAM_AREAS = [
    {
        "id": "amateurfunk",
        "label_fr": "Radioamateur",
        "label_de": "Amateurfunk",
        "enabled": True,
        "levels": ["BASE", "NOVICE", "HAREC"],
    },
    {
        "id": "binnenfunk",
        "label_fr": "Navigation interieure",
        "label_de": "Binnenschifffahrt",
        "enabled": False,
        "levels": [],
    },
    {
        "id": "fuehrerschein",
        "label_fr": "Theorie du permis",
        "label_de": "Fuehrerscheintheorie",
        "enabled": False,
        "levels": [],
    },
]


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


@app.get("/amateurfunk/{level}/training", response_class=HTMLResponse)
async def training(request: Request, level: str, lang: str = DEFAULT_LANG):
    """Training page for the chosen licence level (REQ-002 / REQ-003).

    An unknown level is rejected with 404 (RVW-002).
    """
    lang = _lang(lang)
    level_code = level.upper()
    if level_code not in AMATEURFUNK_LEVELS:
        raise HTTPException(status_code=404, detail="Unknown licence level")
    return templates.TemplateResponse(
        request,
        "training.html",
        {"level": level_code, "lang": lang, "logo": RL_LOGO_SMALL},
    )


@app.get("/api/catalogue")
async def catalogue_api():
    """JSON catalogue API returning the per-licence question counts (REQ-004)."""
    return {"levels": catalogue.counts()}


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """Render a styled 404 page for unknown URLs (RVW-027); other HTTP errors stay JSON."""
    if exc.status_code == 404:
        lang = _lang(request.query_params.get("lang", DEFAULT_LANG))
        return templates.TemplateResponse(
            request, "404.html", {"lang": lang, "logo": None}, status_code=404
        )
    return JSONResponse({"detail": exc.detail}, status_code=exc.status_code)
