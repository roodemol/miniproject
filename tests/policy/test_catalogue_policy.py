# Policy tests — structural rules on the catalogue codebase (static scan, no runtime).
# TST-015: catalogue data is read from data/, never embedded in src/.
# TST-016: the figure path is built from an integer question number only.
from pathlib import Path

from src import catalogue

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"


def _source_files() -> list[Path]:
    return [
        p for p in SRC.rglob("*.py")
        if "__pycache__" not in p.parts
    ]


def test_catalogue_text_is_not_embedded_in_source():
    # TST-015 — no question text from the catalogue appears anywhere in src/.
    texts = []
    for question in catalogue.questions()[:80]:
        for key in ("fr", "de"):
            if question.get(key):
                texts.append(question[key])
    offenders = []
    for path in _source_files():
        source = path.read_text(encoding="utf-8")
        if any(text in source for text in texts):
            offenders.append(str(path.relative_to(ROOT)))
    assert offenders == [], f"catalogue text embedded in source: {offenders}"


def test_licence_counts_are_not_hard_coded_in_source():
    # TST-015 / RVW-020 — the per-licence counts must not appear as standalone integer
    # literals in the source (a word-boundary match avoids false positives such as a
    # port number or a value inside a longer token).
    import re

    pattern = re.compile(r"(?<![\w.])(?:509|235|77)(?![\w.])")
    offenders = []
    for path in _source_files():
        source = path.read_text(encoding="utf-8")
        if pattern.search(source):
            offenders.append(str(path.relative_to(ROOT)))
    assert offenders == [], f"licence counts hard-coded in source: {offenders}"


def test_catalogue_is_read_from_the_data_folder():
    # TST-015 — the reader must resolve its file inside data/amateurfunk-ilr/.
    data_file = str(catalogue.DATA_FILE).replace("\\", "/")
    assert data_file.endswith("data/amateurfunk-ilr/ilr-questions.data.json")


def test_figure_path_takes_an_int_and_derives_the_folder():
    # TST-016 — figure_path receives an int; the folder is derived from the number
    # (questions/qNNN); no user string is concatenated into the path.
    source = (SRC / "catalogue.py").read_text(encoding="utf-8")
    assert "def figure_path(question_number: int)" in source
    assert "q{question_number:03d}" in source
