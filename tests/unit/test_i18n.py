# Unit test — FR/DE UI text lookup (REQ-003).
from src.i18n import t


def test_translation_returns_key_text_in_language():
    # TST-003
    assert t("app.name", "de") == "Exam Navigator"


def test_unknown_key_returns_the_key_itself():
    # TST-003
    # A key absent from both languages falls back to the key itself (i18n contract).
    assert t("__missing__key__", "de") == "__missing__key__"
