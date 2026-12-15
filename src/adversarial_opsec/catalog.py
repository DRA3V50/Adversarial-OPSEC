"""Deterministic catalog generation from valid, published challenge packages."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from .metadata import validate_metadata
from .package_validation import validate_package
from .results import ValidationReport

CATALOG_FIELDS = (
    "challenge_id",
    "title",
    "challenge_version",
    "status",
    "division",
    "category",
    "difficulty",
    "summary",
    "execution_model",
    "estimated_duration",
)


def build_catalog(challenges_root: Path, schema_path: Path, report: ValidationReport) -> list[dict[str, Any]]:
    entries: list[dict[str, Any]] = []
    seen_pairs: set[tuple[str, str]] = set()
    seen_ids: dict[str, str] = {}

    if not challenges_root.is_dir():
        report.add("catalog-root", "fail", "Challenges root directory does not exist.", str(challenges_root))
        return entries

    report.add("catalog-root", "pass", "Challenges root directory is accessible.", str(challenges_root))
    for metadata_path in sorted(challenges_root.glob("*/meta.json"), key=lambda path: path.as_posix().casefold()):
        package_root = metadata_path.parent
        metadata, metadata_report = validate_metadata(metadata_path, schema_path)
        if metadata is None or metadata_report.overall_status == "fail":
            report.add("catalog-challenge-valid", "fail", "Challenge metadata is invalid and cannot enter the catalog.", package_root.name)
            continue
        if metadata.get("status") != "published":
            report.add("catalog-publication-status", "not_applicable", "Challenge is not published; excluded from public catalog.", package_root.name, challenge_status=metadata.get("status"))
            continue

        # A published package must pass the full read-only package and evidence checks.
        package_report = validate_package(package_root, schema_path)
        if package_report.overall_status == "fail":
            report.add("catalog-package-release-gate", "fail", "Published package failed package/evidence validation and was excluded.", package_root.name)
            continue
        report.add("catalog-package-release-gate", "pass", "Published package passed structural and evidence validation.", package_root.name)

        challenge_id = metadata["challenge_id"]
        version = metadata["challenge_version"]
        pair = (challenge_id, version)
        if pair in seen_pairs:
            report.add("catalog-duplicate-pair", "fail", "Duplicate challenge_id/challenge_version pair.", package_root.name)
            continue
        if challenge_id in seen_ids and seen_ids[challenge_id] == version:
            report.add("catalog-duplicate-id", "fail", "Conflicting duplicate challenge identifier/version.", package_root.name)
            continue
        seen_pairs.add(pair)
        seen_ids[challenge_id] = version

        entry = {field: metadata[field] for field in CATALOG_FIELDS}
        entry["package_path"] = package_root.relative_to(challenges_root.parent).as_posix()
        entries.append(entry)
        report.add("catalog-challenge-valid", "pass", "Published challenge added to catalog.", package_root.name)

    entries.sort(key=lambda item: (item["challenge_id"], item["challenge_version"], item["package_path"]))
    report.add("catalog-deterministic-order", "pass", "Catalog entries are sorted deterministically.", str(challenges_root))
    return entries


def write_catalog(entries: list[dict[str, Any]], output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    document = {"catalog_version": "1.0", "challenges": entries}
    output_path.write_text(json.dumps(document, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
