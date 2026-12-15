from __future__ import annotations

import json
from pathlib import Path

from adversarial_opsec.catalog import build_catalog, write_catalog
from adversarial_opsec.results import ValidationReport


def _write_package(package_root: Path, metadata: dict) -> None:
    (package_root / "instructions").mkdir(parents=True)
    (package_root / "evidence").mkdir()
    (package_root / "README.md").write_text("# Test fixture only\n", encoding="utf-8")
    (package_root / "meta.json").write_text(json.dumps(metadata), encoding="utf-8")
    for name in ("scenario.md", "execution.md", "submission.md"):
        (package_root / "instructions" / name).write_text("Test fixture only.\n", encoding="utf-8")
    (package_root / "evidence" / "manifest.json").write_text(
        json.dumps({"manifest_version": "1.0", "files": []}), encoding="utf-8"
    )


def test_catalog_excludes_drafts_and_includes_published(tmp_path: Path, schema_path: Path, example_metadata: dict) -> None:
    challenges = tmp_path / "challenges"
    challenges.mkdir()

    draft_metadata = dict(example_metadata)
    draft_metadata["status"] = "draft"
    _write_package(challenges / draft_metadata["challenge_id"], draft_metadata)

    published_metadata = dict(example_metadata)
    published_metadata["status"] = "published"
    published_metadata["challenge_id"] = "BLUE-NET-002"
    _write_package(challenges / "BLUE-NET-002", published_metadata)

    report = ValidationReport("build-catalog", "0.1.0")
    entries = build_catalog(challenges, schema_path, report)
    assert [entry["challenge_id"] for entry in entries] == ["BLUE-NET-002"]
    assert report.overall_status == "pass", report.to_dict()

    output = tmp_path / "catalog.json"
    write_catalog(entries, output)
    assert json.loads(output.read_text(encoding="utf-8"))["challenges"] == entries


def test_catalog_rejects_published_package_with_missing_evidence_manifest(
    tmp_path: Path, schema_path: Path, example_metadata: dict
) -> None:
    challenges = tmp_path / "challenges"
    challenges.mkdir()
    metadata = dict(example_metadata)
    metadata["status"] = "published"
    _write_package(challenges / metadata["challenge_id"], metadata)
    (challenges / metadata["challenge_id"] / "evidence" / "manifest.json").unlink()

    report = ValidationReport("build-catalog", "0.1.0")
    entries = build_catalog(challenges, schema_path, report)
    assert entries == []
    assert report.overall_status == "fail"
    assert any(check.check_id == "catalog-package-release-gate" and check.status == "fail" for check in report.checks)
