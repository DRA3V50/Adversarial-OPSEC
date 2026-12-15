"""JSON parsing, JSON Schema validation, and cross-field metadata checks."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator
from jsonschema.exceptions import SchemaError

from .results import ValidationReport


class MetadataLoadError(ValueError):
    """Raised when metadata or its schema cannot be loaded."""


def load_json(path: Path) -> Any:
    try:
        with path.open("r", encoding="utf-8-sig") as handle:
            return json.load(handle)
    except json.JSONDecodeError as exc:
        raise MetadataLoadError(f"Invalid JSON at line {exc.lineno}, column {exc.colno}: {exc.msg}") from exc
    except OSError as exc:
        raise MetadataLoadError(f"Cannot read {path}: {exc}") from exc


def validate_metadata(
    metadata_path: Path,
    schema_path: Path,
    report: ValidationReport | None = None,
) -> tuple[dict[str, Any] | None, ValidationReport]:
    report = report or ValidationReport(command="validate-meta", framework_version="0.1.0")
    metadata_path = metadata_path.resolve()
    schema_path = schema_path.resolve()

    try:
        metadata = load_json(metadata_path)
    except MetadataLoadError as exc:
        report.add("metadata-json", "fail", str(exc), str(metadata_path))
        return None, report

    if not isinstance(metadata, dict):
        report.add("metadata-root-object", "fail", "Metadata root must be a JSON object.", str(metadata_path))
        return None, report

    try:
        schema = load_json(schema_path)
        Draft202012Validator.check_schema(schema)
        validator = Draft202012Validator(schema)
    except (MetadataLoadError, SchemaError) as exc:
        report.add("schema-load", "fail", f"Cannot load a valid JSON Schema: {exc}", str(schema_path))
        return metadata, report

    errors = sorted(validator.iter_errors(metadata), key=lambda error: (list(error.absolute_path), error.message))
    if errors:
        for error in errors:
            path = "/" + "/".join(str(part) for part in error.absolute_path) if error.absolute_path else "/"
            report.add("metadata-schema", "fail", error.message, path, validator=error.validator)
    else:
        report.add("metadata-schema", "pass", "Metadata conforms to the declared JSON Schema.", str(metadata_path))

    _validate_semantics(metadata, report)
    report.challenge_id = metadata.get("challenge_id")
    report.challenge_version = metadata.get("challenge_version")
    return metadata, report


def _validate_semantics(metadata: dict[str, Any], report: ValidationReport) -> None:
    """Validate cross-field rules that are awkward or impossible in JSON Schema."""
    duration = metadata.get("estimated_duration")
    if isinstance(duration, dict):
        minimum = duration.get("minimum_minutes")
        maximum = duration.get("maximum_minutes")
        if isinstance(minimum, int) and isinstance(maximum, int):
            if minimum > maximum:
                report.add(
                    "duration-range",
                    "fail",
                    "minimum_minutes must not exceed maximum_minutes.",
                    "estimated_duration",
                )
            else:
                report.add("duration-range", "pass", "Estimated duration range is consistent.", "estimated_duration")

    scoring = metadata.get("scoring")
    if isinstance(scoring, dict):
        maximum_points = scoring.get("maximum_points")
        criteria = scoring.get("criteria")
        if isinstance(maximum_points, int) and isinstance(criteria, list):
            criterion_points = [item.get("points") for item in criteria if isinstance(item, dict)]
            if len(criterion_points) == len(criteria) and all(isinstance(value, int) for value in criterion_points):
                actual = sum(criterion_points)
                if actual != maximum_points:
                    report.add(
                        "scoring-total",
                        "fail",
                        f"Scoring criteria total {actual}, but maximum_points is {maximum_points}.",
                        "scoring.criteria",
                        actual=actual,
                        expected=maximum_points,
                    )
                else:
                    report.add("scoring-total", "pass", "Scoring criteria add up to maximum_points.", "scoring.criteria")

            ids = [item.get("criterion_id") for item in criteria if isinstance(item, dict)]
            comparable_ids = [json.dumps(value, sort_keys=True, ensure_ascii=False) for value in ids]
            if len(comparable_ids) != len(set(comparable_ids)):
                report.add("scoring-unique-ids", "fail", "criterion_id values must be unique.", "scoring.criteria")
            else:
                report.add("scoring-unique-ids", "pass", "Scoring criterion identifiers are unique.", "scoring.criteria")

    submissions = metadata.get("submissions")
    if isinstance(submissions, list):
        names = {item.get("name") for item in submissions if isinstance(item, dict) and isinstance(item.get("name"), str)}
        checks = metadata.get("verification", {}).get("automated", []) if isinstance(metadata.get("verification"), dict) else []
        if not isinstance(checks, list):
            checks = []
        missing_targets = [
            item.get("target") for item in checks
            if isinstance(item, dict) and item.get("type") in {"file-exists", "file-format"}
            and (not isinstance(item.get("target"), str) or item.get("target") not in names)
        ]
        if missing_targets:
            report.add(
                "verification-targets",
                "fail",
                "File verification targets must reference declared submission names.",
                "verification.automated",
                missing_targets=missing_targets,
            )
        elif checks:
            report.add("verification-targets", "pass", "File verification targets reference declared submissions.", "verification.automated")

    safety = metadata.get("safety")
    network = metadata.get("network_requirements")
    if isinstance(safety, dict) and isinstance(network, dict):
        if network.get("connectivity") == "offline" and network.get("internet_access_required") is True:
            report.add(
                "offline-network-consistency",
                "fail",
                "Connectivity is declared offline but internet_access_required is true.",
                "network_requirements",
            )
        else:
            report.add(
                "offline-network-consistency",
                "pass",
                "Network connectivity declarations are internally consistent.",
                "network_requirements",
            )
        if safety.get("external_target_testing_permitted") is True and safety.get("authorized_environment_only") is True:
            report.add(
                "safety-scope-review",
                "warning",
                "External target testing is permitted; confirm the documented authorization and scope before release.",
                "safety",
            )
