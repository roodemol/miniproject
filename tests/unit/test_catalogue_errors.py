"""Unit tests — catalogue reader error paths (RVW-004, REQ-004).

The reader is a validating parser; these tests exercise the failure modes that the
happy-path tests never reach (missing file, malformed JSON, schema violations).
"""
import json

import pytest

from src import catalogue
from src.catalogue import CatalogueMalformed, CatalogueNotFound


def _write(tmp_path, payload) -> "object":
    """Write ``payload`` as JSON to a temporary catalogue file and return its path."""
    path = tmp_path / "ilr-questions.data.json"
    path.write_text(json.dumps(payload), encoding="utf-8")
    return path


def test_missing_file_raises_not_found(tmp_path):
    with pytest.raises(CatalogueNotFound):
        catalogue.load(tmp_path / "missing.json")


def test_invalid_json_raises_malformed(tmp_path):
    path = tmp_path / "bad.json"
    path.write_text("{ not valid json", encoding="utf-8")
    with pytest.raises(CatalogueMalformed):
        catalogue.load(path)


def test_non_object_root_raises_malformed(tmp_path):
    with pytest.raises(CatalogueMalformed):
        catalogue.load(_write(tmp_path, ["not", "an", "object"]))


def test_missing_categories_raises_malformed(tmp_path):
    with pytest.raises(CatalogueMalformed):
        catalogue.load(_write(tmp_path, {"version": 1}))


def test_category_without_questions_list_raises_malformed(tmp_path):
    payload = {"version": 1, "categories": [{"catid": "1.1"}]}
    with pytest.raises(CatalogueMalformed):
        catalogue.load(_write(tmp_path, payload))


def test_question_missing_required_field_raises_malformed(tmp_path):
    payload = {"version": 1, "categories": [{"catid": "1.1", "questions": [{"qn": 1, "cat": "1.1"}]}]}
    with pytest.raises(CatalogueMalformed):
        catalogue.load(_write(tmp_path, payload))


def test_duplicate_question_number_raises_malformed(tmp_path):
    payload = {
        "version": 1,
        "categories": [
            {
                "catid": "1.1",
                "questions": [
                    {"qn": 1, "cat": "1.1", "L": {"HAREC": True}},
                    {"qn": 1, "cat": "1.1", "L": {"HAREC": True}},
                ],
            }
        ],
    }
    with pytest.raises(CatalogueMalformed):
        catalogue.load(_write(tmp_path, payload))
