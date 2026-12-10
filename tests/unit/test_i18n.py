"""Unit tests — FR/DE UI text lookup (REQ-003, TST-003)."""
from src import i18n
from src.i18n import t


def test_translation_differs_per_language():
    # TST-003 — a key whose FR and DE values differ must actually switch language.
    de = t("home.title", "de")
    fr = t("home.title", "fr")
    assert de and fr
    assert de != fr


def test_unknown_language_falls_back_to_the_default_language():
    # TST-003 / RVW-030 — an unsupported language code falls back to the app default (DE).
    assert t("home.title", "xx") == t("home.title", "de")


def test_key_missing_in_language_falls_back_to_the_default(monkeypatch):
    # TST-003 edge case — a key present in DE but absent in FR falls back to DE.
    monkeypatch.setattr(i18n, "_CACHE", {"de": {"only.de": "Hallo"}, "fr": {}})
    assert i18n.t("only.de", "fr") == "Hallo"


def test_key_absent_everywhere_returns_the_key():
    # TST-003 edge case — a key absent from both languages returns the key itself.
    assert t("__missing__key__", "de") == "__missing__key__"
