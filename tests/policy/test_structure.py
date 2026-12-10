# Policy test TST-014 — every source module has a header comment AND
# the test suite mirrors the structure of src/ (REQ-101, DEC-003).
# Static scan of the repository layout; no runtime.
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"
TESTS = ROOT / "tests"


def _source_files() -> list[Path]:
    return [
        p
        for p in SRC.rglob("*.py")
        if "__pycache__" not in p.parts and p.name != "__init__.py"
    ]


def _test_files() -> list[Path]:
    return [
        p
        for p in TESTS.rglob("test_*.py")
        if "__pycache__" not in p.parts
    ]


def _has_header(path: Path) -> bool:
    text = path.read_text(encoding="utf-8")
    first = next((line.strip() for line in text.splitlines() if line.strip()), "")
    return first.startswith("#") or first.startswith('"""') or first.startswith("'''")


def _is_mirrored(source: Path) -> bool:
    # A test mirrors a module when a test file with the same name, or with the
    # name of the module's package, exists anywhere under tests/.
    names = _test_files()
    module_name = f"test_{source.stem}.py"
    package_name = f"test_{source.parent.name}.py"
    return any(p.name in (module_name, package_name) for p in names)


def test_source_modules_carry_a_header():
    # TST-014
    assert SRC.is_dir(), "src/ directory is missing"
    without_header = [str(p.relative_to(ROOT)) for p in _source_files() if not _has_header(p)]
    assert without_header == [], f"modules without a header comment: {without_header}"


def test_tests_mirror_the_source_structure():
    # TST-014
    tests = _test_files()
    assert tests, "no test files found under tests/"
    missing = [str(p.relative_to(ROOT)) for p in _source_files() if not _is_mirrored(p)]
    assert missing == [], f"source modules without a mirroring test: {missing}"
