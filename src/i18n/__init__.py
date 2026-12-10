# Exam Navigator — FR/DE UI text loader (REQ-003).
# Loads the language resource files and looks up a key with fallback to the area's
# first language; runtime language switching in the UI lands in sprint 2.
import json
from pathlib import Path

_DIR = Path(__file__).resolve().parent
FIRST_LANGUAGE = "fr"

_CACHE = {
    code: json.loads((_DIR / f"{code}.json").read_text(encoding="utf-8"))
    for code in ("fr", "de")
}


def t(key: str, lang: str = FIRST_LANGUAGE) -> str:
    # Falls back to the area's first language when a key is missing (REQ-003).
    return _CACHE.get(lang, {}).get(key) or _CACHE[FIRST_LANGUAGE].get(key, key)
