from __future__ import annotations

from pathlib import Path

from adversarial_opsec.package_validation import validate_package


def test_complete_fixture_package_passes(challenge_package: Path, schema_path: Path) -> None:
    report = validate_package(challenge_package, schema_path)
    assert report.overall_status == "pass", report.to_dict()


def test_missing_required_document_fails(challenge_package: Path, schema_path: Path) -> None:
    (challenge_package / "instructions" / "execution.md").unlink()
    report = validate_package(challenge_package, schema_path)
    assert report.overall_status == "fail"
    assert any(check.check_id == "package-required-file" and check.status == "fail" for check in report.checks)


def test_directory_must_match_challenge_id(challenge_package: Path, schema_path: Path, tmp_path: Path) -> None:
    renamed = tmp_path / "wrong-name"
    challenge_package.rename(renamed)
    report = validate_package(renamed, schema_path)
    assert report.overall_status == "fail"
    assert any(check.check_id == "package-directory-id" for check in report.checks)


def test_validation_is_read_only(challenge_package: Path, schema_path: Path) -> None:
    before = {p.relative_to(challenge_package).as_posix(): p.read_bytes() for p in challenge_package.rglob("*") if p.is_file()}
    validate_package(challenge_package, schema_path)
    after = {p.relative_to(challenge_package).as_posix(): p.read_bytes() for p in challenge_package.rglob("*") if p.is_file()}
    assert before == after


def test_missing_declared_evidence_file_fails(challenge_package: Path, schema_path: Path, example_metadata: dict) -> None:
    import json

    digest = "a" * 64
    example_metadata["evidence"] = [{
        "path": "evidence/not-present.log",
        "format": "log",
        "provenance": "synthetic",
        "sha256": digest,
        "description": "Synthetic fixture deliberately missing from disk.",
    }]
    (challenge_package / "meta.json").write_text(json.dumps(example_metadata), encoding="utf-8")
    (challenge_package / "evidence" / "manifest.json").write_text(
        json.dumps({"manifest_version": "1.0", "files": [{"path": "evidence/not-present.log", "sha256": digest, "size_bytes": 10}]}),
        encoding="utf-8",
    )
    report = validate_package(challenge_package, schema_path)
    assert report.overall_status == "fail"
    assert any(check.check_id == "evidence-path-safe" and check.status == "fail" for check in report.checks)
