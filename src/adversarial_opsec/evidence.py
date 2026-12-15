"""Read-only evidence manifest and SHA-256 verification."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any

from .paths import UnsafePathError, resolve_package_path
from .results import ValidationReport

MANIFEST_VERSION = "1.0"


def sha256_file(path: Path, chunk_size: int = 1024 * 1024) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(chunk_size), b""):
            digest.update(chunk)
    return digest.hexdigest()


def verify_evidence(package_root: Path, metadata: dict[str, Any], report: ValidationReport) -> None:
    package_root = package_root.resolve(strict=True)
    evidence_entries = metadata.get("evidence", [])
    manifest_path = package_root / "evidence" / "manifest.json"

    if not manifest_path.is_file():
        report.add("evidence-manifest-present", "fail", "Required evidence/manifest.json is missing.", "evidence/manifest.json")
        return

    try:
        with manifest_path.open("r", encoding="utf-8-sig") as handle:
            manifest = json.load(handle)
    except (OSError, json.JSONDecodeError) as exc:
        report.add("evidence-manifest-json", "fail", f"Cannot read valid evidence manifest: {exc}", "evidence/manifest.json")
        return

    if not isinstance(manifest, dict) or manifest.get("manifest_version") != MANIFEST_VERSION or not isinstance(manifest.get("files"), list):
        report.add(
            "evidence-manifest-contract",
            "fail",
            "Manifest must contain manifest_version='1.0' and a files array.",
            "evidence/manifest.json",
        )
        return

    report.add("evidence-manifest-contract", "pass", "Evidence manifest has the supported 1.0 structure.", "evidence/manifest.json")
    manifest_by_path: dict[str, dict[str, Any]] = {}
    for index, item in enumerate(manifest["files"]):
        subject = f"evidence/manifest.json#/files/{index}"
        if not isinstance(item, dict) or not isinstance(item.get("path"), str):
            report.add("manifest-entry-shape", "fail", "Manifest file entry must be an object with a path.", subject)
            continue
        path_value = item["path"]
        if path_value in manifest_by_path:
            report.add("manifest-duplicate-path", "fail", "Manifest contains a duplicate path.", subject, path=path_value)
        manifest_by_path[path_value] = item
        if not isinstance(item.get("sha256"), str) or len(item["sha256"]) != 64:
            report.add("manifest-sha256-format", "fail", "Manifest SHA-256 must contain 64 hexadecimal characters.", subject)
        elif any(character not in "0123456789abcdefABCDEF" for character in item["sha256"]):
            report.add("manifest-sha256-format", "fail", "Manifest SHA-256 must contain 64 hexadecimal characters.", subject)
        if not isinstance(item.get("size_bytes"), int) or item["size_bytes"] < 0:
            report.add("manifest-size", "fail", "Manifest size_bytes must be a non-negative integer.", subject)

    metadata_by_path: dict[str, dict[str, Any]] = {}
    for entry in evidence_entries:
        if not isinstance(entry, dict) or not isinstance(entry.get("path"), str):
            report.add("metadata-evidence-entry", "fail", "Metadata evidence entry must include a path.", "meta.json#/evidence")
            continue
        path_value = entry["path"]
        if path_value in metadata_by_path:
            report.add("metadata-evidence-duplicate", "fail", "Metadata contains a duplicate evidence path.", "meta.json#/evidence", path=path_value)
        metadata_by_path[path_value] = entry

    if set(manifest_by_path) != set(metadata_by_path):
        report.add(
            "evidence-inventory-match",
            "fail",
            "Manifest paths must exactly match metadata evidence paths.",
            "evidence/manifest.json",
            manifest_only=sorted(set(manifest_by_path) - set(metadata_by_path)),
            metadata_only=sorted(set(metadata_by_path) - set(manifest_by_path)),
        )
    else:
        report.add("evidence-inventory-match", "pass", "Manifest paths match metadata evidence paths.", "evidence/manifest.json")

    for path_value, meta_entry in sorted(metadata_by_path.items()):
        subject = path_value
        manifest_entry = manifest_by_path.get(path_value)
        if manifest_entry is None:
            continue
        try:
            evidence_path = resolve_package_path(package_root, path_value, must_exist=True)
        except (UnsafePathError, OSError) as exc:
            report.add("evidence-path-safe", "fail", str(exc), subject)
            continue
        report.add("evidence-path-safe", "pass", "Evidence path resolves inside the challenge package.", subject)

        if str(manifest_entry.get("sha256", "")).lower() != str(meta_entry.get("sha256", "")).lower():
            report.add("evidence-declared-hash-match", "fail", "Metadata and manifest SHA-256 values differ.", subject)
            continue
        report.add("evidence-declared-hash-match", "pass", "Metadata and manifest SHA-256 values agree.", subject)

        actual_size = evidence_path.stat().st_size
        if manifest_entry.get("size_bytes") != actual_size:
            report.add(
                "evidence-size-match",
                "fail",
                f"File size is {actual_size} bytes; manifest declares {manifest_entry.get('size_bytes')}.",
                subject,
            )
        else:
            report.add("evidence-size-match", "pass", "Evidence file size matches manifest.", subject)

        try:
            actual_hash = sha256_file(evidence_path)
        except OSError as exc:
            report.add("evidence-readable", "fail", f"Cannot read evidence file: {exc}", subject)
            continue
        report.add("evidence-readable", "pass", "Evidence file was read successfully for hashing.", subject)
        if actual_hash.lower() != str(meta_entry.get("sha256", "")).lower():
            report.add("evidence-sha256", "fail", "SHA-256 mismatch; evidence integrity check failed.", subject)
        else:
            report.add("evidence-sha256", "pass", "SHA-256 matches metadata and manifest.", subject)

    if not metadata_by_path and not manifest_by_path:
        report.add("evidence-empty", "pass", "No evidence files are declared; empty evidence inventory is consistent.", "evidence/manifest.json")
