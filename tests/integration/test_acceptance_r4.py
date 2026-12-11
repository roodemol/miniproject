# Acceptance/integration tests for R4 — progress persistence and the runtime FR/DE switch
# (REQ-009, REQ-010, TASK-006, DES-009, DES-010).
#
# ATDD (testing.strategy: auto → acceptance test first): written before the feature exists, so
# every test here fails until the training page carries the progress hook, the summary live
# region, the reset dialog and the in-place language switch. The *client behaviour* itself is
# covered by the DOM-free node tests (tests/js/progress.test.js, training.test.js); these checks
# cover the server-rendered page contract the feature is built on.
import json
import re
from html import unescape

from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)


def _training(lang: str = "de") -> str:
    resp = client.get(f"/amateurfunk/harec/training?lang={lang}")
    assert resp.status_code == 200
    return resp.text


# --- TST-040 — the page exposes the area and the progress summary live region (REQ-009 AC1) ---


def test_tst_040_the_training_page_exposes_the_area_and_a_progress_summary_live_region():
    html = _training()
    assert 'data-area="amateurfunk"' in html, "the training page must name its exam area"
    summary = re.search(r'<p[^>]*id="progress-summary"[^>]*>', html)
    assert summary, "the progress summary element is missing"
    tag = summary.group(0)
    assert 'role="status"' in tag, "the summary must be a status live region"
    # RVW-216 — role="status" already implies aria-live=polite; the redundant attribute is gone.
    assert 'aria-live' not in tag, "the redundant aria-live must be dropped"


# --- TST-042 — the reset control and its confirmation dialog (REQ-009 AC3, RVW-194/195) ---


def test_tst_042_the_training_page_renders_the_reset_control_and_confirmation_dialog():
    html = _training()
    assert 'id="reset-progress"' in html, "the reset control is missing"
    dialog = re.search(r"<[^>]*role=\"dialog\"[^>]*>", html)
    assert dialog, "the confirmation dialog (role=dialog) is missing"
    tag = dialog.group(0)
    assert 'aria-modal="true"' in tag, "the dialog must be modal (RVW-194)"
    assert 'aria-labelledby="reset-dialog-title"' in tag, "the dialog must be labelled (RVW-194)"
    # RVW-304 — the dialog is associated with its consequence text.
    assert 'aria-describedby="reset-dialog-body"' in tag, "the dialog must describe its consequence"
    assert 'id="reset-dialog-title"' in html, "the dialog title element is missing"
    assert 'id="reset-confirm"' in html and 'id="reset-cancel"' in html


# --- TST-046 — an in-place language switch (buttons, role=group, aria-pressed) (REQ-010 AC1) ---


def test_tst_046_the_training_page_renders_an_in_place_language_switch():
    html = _training(lang="de")
    assert 'class="lang-switch"' in html, "the language switch group is missing"
    assert 'role="group"' in html, "the switch must be a labelled group (RVW-190)"
    assert re.search(r'<button[^>]*data-lang="fr"[^>]*aria-pressed=', html), "FR button missing"
    assert re.search(r'<button[^>]*data-lang="de"[^>]*aria-pressed="true"', html), (
        "the current language must be marked aria-pressed (RVW-191)"
    )
    # On the training page the switch is real buttons, not anchors — so it can switch in place.
    switch = re.search(r'<div class="lang-switch".*?</div>', html, re.DOTALL)
    assert switch, "the in-place switch block is missing"
    assert "<a " not in switch.group(0), "the in-place switch must not be a reload link"


# --- RVW-189 — both language label sets are embedded for the in-place re-render (DES-010) ---


def test_rvw_189_the_training_page_embeds_both_language_label_sets():
    html = unescape(_training())
    block = re.search(
        r'<script id="training-labels" type="application/json">(.*?)</script>', html, re.DOTALL
    )
    assert block, "the non-executable labels block is missing"
    data = json.loads(block.group(1))
    assert set(data) == {"fr", "de"}, "both language label sets must be embedded"
    for code in ("fr", "de"):
        assert data[code]["reset_button"], f"the {code} reset label is missing"
        assert data[code]["progress_answered"], f"the {code} summary word is missing"
    assert data["de"]["reset_button"] != data["fr"]["reset_button"], "the two languages must differ"


def test_rvw_189_the_labels_block_stays_non_executable():
    # RVW-189 — both label sets stay in the type="application/json" block; no inline script, no
    # CSP relaxation is required to add the second language.
    html = _training()
    assert 'type="application/json"' in html
    assert "application/json" in html


def test_rvw_332_the_training_page_offers_a_practise_again_control():
    # RVW-332 — a fresh-session affordance beside the reset, so re-practising does not cost the stats.
    html = _training()
    assert 'id="practice-again"' in html, "the practise-again control is missing"


# --- i18n completeness — every new string exists in both languages (REQ-010) ---


def test_the_new_interface_strings_exist_in_both_languages():
    # RVW-281/215 — assert resource membership directly: t() falls back to DE, so
    # `t(key, lang) != key` would pass even for a missing FR key.
    from src.i18n import _resources

    resources = _resources()
    keys = [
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
    ]
    for key in keys:
        for lang in ("fr", "de"):
            assert key in resources[lang], f"missing i18n key {key!r} for {lang}"
