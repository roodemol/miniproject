"""Unit tests — FR/DE UI text lookup (REQ-003, TST-003)."""
from src import i18n
from src.i18n import t


def test_translation_differs_per_language():
    # TST-003 — a key whose FR and DE values differ must actually switch language.
    de = t("home.title", "de")
    fr = t("home.title", "fr")
    assert de and fr
    assert de != fr


def test_unknown_language_falls_back_to_first_language():
    # TST-003 — an unsupported language code falls back to the first language (FR).
    assert t("home.title", "xx") == t("home.title", "fr")


def test_key_missing_in_language_falls_back_to_first_language(monkeypatch):
    # TST-003 edge case — a key present in FR but absent in DE falls back to FR.
    monkeypatch.setattr(i18n, "_CACHE", {"fr": {"only.fr": "Bonjour"}, "de": {}})
    assert i18n.t("only.fr", "de") == "Bonjour"


def test_key_absent_everywhere_returns_the_key():
    # TST-003 edge case — a key absent from both languages returns the key itself.
    assert t("__missing__key__", "de") == "__missing__key__"
