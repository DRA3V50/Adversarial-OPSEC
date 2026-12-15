"""Read-only challenge package validation."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from .evidence import verify_evidence
from .metadata import validate_metadata
from .paths import UnsafePathError, resolve_package_path
from .results import ValidationReport

REQUIRED_FILES = (
    "README.md",
    "meta.json",
    "instructions/scenario.md",
    "instructions/execution.md",
    "instructions/submission.md",
    "evidence/manifest.json",
)


def validate_package(package_root: Path, schema_path: Path, report: ValidationReport | None = None) -> ValidationReport:
    report = report or ValidationReport(command="validate-package", framework_version="0.1.0")
    try:
        package_root = package_root.resolve(strict=True)
    except OSError as exc:
        report.add("package-root", "fail", f"Cannot access challenge directory: {exc}", str(package_root))
        return report

    if not package_root.is_dir():
        report.add("package-root", "fail", "Challenge path is not a directory.", str(package_root))
        return report
    report.add("package-root", "pass", "Challenge directory is accessible.", ".")

    for relative in REQUIRED_FILES:
        try:
            candidate = resolve_package_path(package_root, relative, must_exist=True)
            report.add("package-required-file", "pass", "Required package file is present.", relative)
        except (UnsafePathError, OSError) as exc:
            report.add("package-required-file", "fail", str(exc), relative)

    metadata_path = package_root / "meta.json"
    metadata, report = validate_metadata(metadata_path, schema_path, report)
    if metadata is None:
        return report

    challenge_id = metadata.get("challenge_id")
    report.challenge_id = challenge_id
    report.challenge_version = metadata.get("challenge_version")
    if challenge_id and package_root.name != challenge_id:
        report.add(
            "package-directory-id",
            "fail",
            f"Package directory must be named {challenge_id!r} to match meta.json.",
            ".",
            actual=package_root.name,
            expected=challenge_id,
        )
    else:
        report.add("package-directory-id", "pass", "Package directory name matches challenge_id.", ".")

    for index, evidence_entry in enumerate(metadata.get("evidence", [])):
        if isinstance(evidence_entry, dict) and isinstance(evidence_entry.get("path"), str):
            try:
                resolve_package_path(package_root, evidence_entry["path"], must_exist=True)
            except (UnsafePathError, OSError) as exc:
                report.add("metadata-evidence-path", "fail", str(exc), f"meta.json#/evidence/{index}/path")

    for index, submission in enumerate(metadata.get("submissions", [])):
        if isinstance(submission, dict) and submission.get("template_path"):
            try:
                resolve_package_path(package_root, submission["template_path"], must_exist=True)
                report.add("submission-template", "pass", "Submission template exists inside package.", submission["template_path"])
            except (UnsafePathError, OSError) as exc:
                report.add("submission-template", "fail", str(exc), f"meta.json#/submissions/{index}/template_path")

    verify_evidence(package_root, metadata, report)
    return report
