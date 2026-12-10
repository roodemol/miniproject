# Exam Navigator — FastAPI application (DES-001, DEC-003).
# One FastAPI app serves the Jinja2 pages (home, training, about) and the JSON
# catalogue API. Page behaviour is refined in TASK-003; the catalogue is loaded
# by src/catalogue.py.
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from src import catalogue
from src.i18n import t

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR.parent / "data" / "amateurfunk-ilr"

templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))
templates.env.globals["t"] = t

app = FastAPI(title="Exam Navigator", version="0.1.0")
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
# The amateur-radio area assets (RL logos, question figures) are served from data/.
app.mount("/area/amateurfunk", StaticFiles(directory=str(DATA_DIR)), name="area-assets")

AUTHOR = "Gilles Risch - LX3GR"
RL_LOGO_SMALL = "rl_logo_26x60.gif"
RL_LOGO_LARGE = "RL_Logo_WhiteBorder_131x300.gif"
DEFAULT_LANG = "de"  # the app starts in German (user preference)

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
    # Home screen listing the exam areas (REQ-001); detailed behaviour in TASK-003.
    return templates.TemplateResponse(
        request,
        "home.html",
        {"areas": EXAM_AREAS, "lang": lang, "logo": None},
    )


@app.get("/amateurfunk", response_class=HTMLResponse)
async def area_levels(request: Request, lang: str = DEFAULT_LANG):
    # Licence-level selection inside the amateur-radio area (REQ-002, DEC-005).
    # Each level links to its training page and shows its derived question count.
    return templates.TemplateResponse(
        request,
        "levels.html",
        {"levels": AMATEURFUNK_LEVELS, "counts": catalogue.counts(), "lang": lang,
         "logo": RL_LOGO_SMALL},
    )


@app.get("/about", response_class=HTMLResponse)
async def about(request: Request, lang: str = DEFAULT_LANG):
    # About page — name, author, explanation, RL logo, licences, repo link (REQ-003).
    return templates.TemplateResponse(
        request,
        "about.html",
        {"version": app.version, "lang": lang, "author": AUTHOR, "logo": None,
         "area_logo": RL_LOGO_LARGE},
    )


@app.get("/amateurfunk/{level}/training", response_class=HTMLResponse)
async def training(request: Request, level: str, lang: str = DEFAULT_LANG):
    # Training page with the RL logo in the header (REQ-002 / REQ-003).
    return templates.TemplateResponse(
        request,
        "training.html",
        {"level": level.upper(), "lang": lang, "logo": RL_LOGO_SMALL},
    )


@app.get("/api/catalogue")
async def catalogue_api():
    # JSON catalogue API (REQ-004); real loading lands in TASK-002.
    return {"levels": catalogue.counts()}
