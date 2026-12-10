"""Exam Navigator — FR/DE UI text loader (REQ-003).

Loads the language resource files shipped with this package and looks up a key in a
language, falling back to the default language when the key is missing. Runtime language
switching in the UI lands in sprint 2.
"""
import json
from pathlib import Path

_DIR = Path(__file__).resolve().parent
SUPPORTED_LANGUAGES = ("fr", "de")
DEFAULT_LANGUAGE = "de"  # the app starts in German; a missing key falls back to it (RVW-030)

_CACHE: dict | None = None


class I18nError(Exception):
    """The UI text resources could not be loaded (RVW-013)."""


def _load() -> dict:
    """Load the resource files, mapping IO/parse errors to a typed error.

    :raises I18nError: a resource file is missing or is not valid JSON.
    """
    resources: dict = {}
    for code in SUPPORTED_LANGUAGES:
        path = _DIR / f"{code}.json"
        try:
            resources[code] = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise I18nError(f"cannot load UI text for {code!r}: {exc}") from exc
    return resources


def _resources() -> dict:
    """Return the (lazily loaded) resource cache."""
    global _CACHE
    if _CACHE is None:
        _CACHE = _load()
    return _CACHE


def t(key: str, lang: str = DEFAULT_LANGUAGE) -> str:
    """Return the text for ``key`` in ``lang``.

    Falls back to :data:`DEFAULT_LANGUAGE` when the key is absent from ``lang``, and
    returns the ``key`` itself when it is absent from every language.

    :param key: the resource key (e.g. ``"home.title"``).
    :param lang: the language code (``"fr"`` or ``"de"``).
    :returns: the translated text.
    """
    resources = _resources()
    return resources.get(lang, {}).get(key) or resources.get(DEFAULT_LANGUAGE, {}).get(key, key)
