from __future__ import annotations

import json
from pathlib import Path

from adversarial_opsec.metadata import validate_metadata
from adversarial_opsec.results import ValidationReport


def test_example_metadata_passes_schema(schema_path: Path, tmp_path: Path, example_metadata: dict) -> None:
    metadata_path = tmp_path / "meta.json"
    metadata_path.write_text(json.dumps(example_metadata), encoding="utf-8")
    _, report = validate_metadata(metadata_path, schema_path)
    assert report.overall_status == "pass", report.to_dict()


def test_missing_required_property_fails(schema_path: Path, tmp_path: Path, example_metadata: dict) -> None:
    example_metadata.pop("title")
    metadata_path = tmp_path / "meta.json"
    metadata_path.write_text(json.dumps(example_metadata), encoding="utf-8")
    _, report = validate_metadata(metadata_path, schema_path)
    assert report.overall_status == "fail"
    assert any(check.check_id == "metadata-schema" for check in report.checks)


def test_unknown_property_fails(schema_path: Path, tmp_path: Path, example_metadata: dict) -> None:
    example_metadata["unapproved_extra"] = "not allowed"
    metadata_path = tmp_path / "meta.json"
    metadata_path.write_text(json.dumps(example_metadata), encoding="utf-8")
    _, report = validate_metadata(metadata_path, schema_path)
    assert report.overall_status == "fail"


def test_scoring_total_mismatch_fails(schema_path: Path, tmp_path: Path, example_metadata: dict) -> None:
    example_metadata["scoring"]["criteria"][0]["points"] += 1
    metadata_path = tmp_path / "meta.json"
    metadata_path.write_text(json.dumps(example_metadata), encoding="utf-8")
    _, report = validate_metadata(metadata_path, schema_path)
    assert report.overall_status == "fail"
    assert any(check.check_id == "scoring-total" for check in report.checks)


def test_invalid_json_reports_actionable_error(schema_path: Path, tmp_path: Path) -> None:
    metadata_path = tmp_path / "meta.json"
    metadata_path.write_text('{"schema_version":', encoding="utf-8")
    _, report = validate_metadata(metadata_path, schema_path)
    assert report.overall_status == "fail"
    assert "line" in report.checks[0].message


def test_invalid_enum_fails(schema_path: Path, tmp_path: Path, example_metadata: dict) -> None:
    example_metadata["difficulty"] = "master"
    metadata_path = tmp_path / "meta.json"
    metadata_path.write_text(json.dumps(example_metadata), encoding="utf-8")
    _, report = validate_metadata(metadata_path, schema_path)
    assert report.overall_status == "fail"
    assert any(check.check_id == "metadata-schema" and "difficulty" in check.subject for check in report.checks)


def test_unsupported_schema_version_fails(schema_path: Path, tmp_path: Path, example_metadata: dict) -> None:
    example_metadata["schema_version"] = "2.0"
    metadata_path = tmp_path / "meta.json"
    metadata_path.write_text(json.dumps(example_metadata), encoding="utf-8")
    _, report = validate_metadata(metadata_path, schema_path)
    assert report.overall_status == "fail"
    assert any(check.check_id == "metadata-schema" and check.subject == "/schema_version" for check in report.checks)
