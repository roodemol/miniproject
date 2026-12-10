"""Exam Navigator — FR/DE UI text loader (REQ-003).

Loads the language resource files shipped with this package and looks up a key in a
language, falling back to the area's first language when the key is missing. Runtime
language switching in the UI lands in sprint 2.
"""
import json
from pathlib import Path

_DIR = Path(__file__).resolve().parent
FIRST_LANGUAGE = "fr"

_CACHE = {
    code: json.loads((_DIR / f"{code}.json").read_text(encoding="utf-8"))
    for code in ("fr", "de")
}


def t(key: str, lang: str = FIRST_LANGUAGE) -> str:
    """Return the text for ``key`` in ``lang``.

    Falls back to :data:`FIRST_LANGUAGE` when the key is absent from ``lang``, and
    returns the ``key`` itself when it is absent from every language.

    :param key: the resource key (e.g. ``"home.title"``).
    :param lang: the language code (``"fr"`` or ``"de"``).
    :returns: the translated text.
    """
    return _CACHE.get(lang, {}).get(key) or _CACHE[FIRST_LANGUAGE].get(key, key)
