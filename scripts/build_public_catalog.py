#!/usr/bin/env python3
"""Build the public browser catalog from validated challenge metadata.

Only approved/published challenges are normally discoverable. BLUE-NET-001 is
explicitly allowlisted as a public read-only demonstration while it remains a
draft. Scoring, verification targets, and protected reference material are
intentionally excluded from the browser catalog.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path, PurePosixPath
from typing import Any
from urllib.parse import quote

try:
    from jsonschema import Draft202012Validator
except ImportError as exc:  # pragma: no cover - environment-specific message
    raise SystemExit(
        "Missing dependency 'jsonschema'. Install the project first with "
        "python -m pip install -e ."
    ) from exc

REPOSITORY_URL = "https://github.com/DRA3V50/Adversarial-OPSEC"
RAW_CONTENT_URL = "https://raw.githubusercontent.com/DRA3V50/Adversarial-OPSEC/main"
DRAFT_DEMO_ALLOWLIST = {"BLUE-NET-001"}
PUBLIC_STATUSES = {"approved", "published"}
DOCUMENTS = {
    "readme": "README.md",
    "scenario": "instructions/scenario.md",
    "execution": "instructions/execution.md",
    "submission": "instructions/submission.md",
}


def safe_relative_path(value: str) -> PurePosixPath:
    """Reject absolute paths, traversal, and empty path components."""
    path = PurePosixPath(value.replace("\\", "/"))
    if path.is_absolute() or not path.parts or any(part in {"", ".", ".."} for part in path.parts):
        raise ValueError(f"Unsafe repository-relative path: {value!r}")
    return path


def read_public_document(challenge_dir: Path, relative_path: str) -> str:
    path = safe_relative_path(relative_path)
    resolved = (challenge_dir / Path(*path.parts)).resolve()
    root = challenge_dir.resolve()
    if root not in resolved.parents:
        raise ValueError(f"Document escapes challenge directory: {relative_path}")
    if not resolved.is_file():
        return ""
    return resolved.read_text(encoding="utf-8")


def raw_url(challenge_id: str, relative_path: str) -> str:
    safe_path = safe_relative_path(relative_path)
    encoded = "/".join(quote(part, safe="-._~") for part in safe_path.parts)
    return f"{RAW_CONTENT_URL}/challenges/{quote(challenge_id, safe='-')}/{encoded}"


def validate_metadata(meta: dict[str, Any], schema: dict[str, Any], source: Path) -> None:
    validator = Draft202012Validator(schema)
    errors = sorted(validator.iter_errors(meta), key=lambda err: list(err.absolute_path))
    if errors:
        details = "; ".join(
            f"{'.'.join(str(part) for part in error.absolute_path) or '<root>'}: {error.message}"
            for error in errors[:8]
        )
        raise ValueError(f"Metadata validation failed for {source}: {details}")


def build_challenge(repo_root: Path, challenge_dir: Path, meta: dict[str, Any]) -> dict[str, Any]:
    challenge_id = meta["challenge_id"]
    evidence_items: list[dict[str, Any]] = []
    for item in meta.get("evidence", []):
        relative = safe_relative_path(item["path"])
        resolved = (challenge_dir / Path(*relative.parts)).resolve()
        if challenge_dir.resolve() not in resolved.parents or not resolved.is_file():
            raise ValueError(f"Declared public evidence is missing or unsafe: {challenge_id}/{item['path']}")
        evidence_items.append(
            {
                "path": item["path"],
                "format": item.get("format", "file"),
                "provenance": item.get("provenance", "unspecified"),
                "description": item.get("description", ""),
                "download_url": raw_url(challenge_id, item["path"]),
            }
        )

    submissions: list[dict[str, Any]] = []
    for item in meta.get("submissions", []):
        submission = {
            "name": item.get("name", "submission"),
            "description": item.get("description", ""),
            "formats": item.get("formats", []),
            "required": bool(item.get("required", False)),
        }
        template_path = item.get("template_path")
        if template_path:
            template = safe_relative_path(template_path)
            template_file = (challenge_dir / Path(*template.parts)).resolve()
            if challenge_dir.resolve() in template_file.parents and template_file.is_file():
                submission["template_url"] = raw_url(challenge_id, template_path)
        submissions.append(submission)

    documents = {
        key: read_public_document(challenge_dir, path)
        for key, path in DOCUMENTS.items()
    }

    environments = []
    for environment in meta.get("operating_environments", []):
        environments.append(
            {
                "platform": environment.get("platform", "unspecified"),
                "versions": environment.get("versions", []),
                "architectures": environment.get("architectures", []),
                "offline_supported": bool(environment.get("offline_supported", False)),
                "notes": environment.get("notes", ""),
            }
        )

    safety = meta.get("safety", {})
    network = meta.get("network_requirements", {})
    duration = meta.get("estimated_duration", {})

    return {
        "challenge_id": challenge_id,
        "title": meta["title"],
        "challenge_version": meta["challenge_version"],
        "status": meta["status"],
        "division": meta["division"],
        "category": meta["category"],
        "difficulty": meta["difficulty"],
        "summary": meta["summary"],
        "scenario": meta["scenario"],
        "objectives": meta.get("objectives", []),
        "execution_model": meta.get("execution_model", []),
        "execution_classifications": meta.get("execution_classifications", []),
        "operating_environments": environments,
        "tools": [
            {
                "name": tool["name"],
                "requirement": tool["requirement"],
                "version": tool.get("version", ""),
                "purpose": tool.get("purpose", ""),
                "license_or_account_required": bool(tool.get("license_or_account_required", False)),
                "notes": tool.get("notes", ""),
            }
            for tool in meta.get("tools", [])
        ],
        "network_requirements": {
            "connectivity": network.get("connectivity", "unspecified"),
            "internet_access_required": bool(network.get("internet_access_required", False)),
        },
        "estimated_duration": {
            "minimum_minutes": duration.get("minimum_minutes", 0),
            "maximum_minutes": duration.get("maximum_minutes", 0),
            "assumptions": duration.get("assumptions", ""),
        },
        "evidence": evidence_items,
        "submissions": submissions,
        "safety": {
            "scope": safety.get("scope", ""),
            "external_target_testing_permitted": bool(safety.get("external_target_testing_permitted", False)),
            "prohibited_actions": safety.get("prohibited_actions", []),
        },
        "known_limitations": meta.get("known_limitations", []),
        "documents": documents,
        "source_url": f"{REPOSITORY_URL}/tree/main/challenges/{challenge_id}",
        "demo_only": meta["status"] == "draft",
    }


def generate_catalog(repo_root: Path, output_path: Path) -> dict[str, Any]:
    schema_path = repo_root / "schemas" / "challenge.schema.json"
    challenges_root = repo_root / "challenges"
    if not schema_path.is_file():
        raise FileNotFoundError(f"Challenge schema not found: {schema_path}")
    if not challenges_root.is_dir():
        raise FileNotFoundError(f"Challenges directory not found: {challenges_root}")

    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    Draft202012Validator.check_schema(schema)
    catalog_items: list[dict[str, Any]] = []
    rejected: list[str] = []

    for meta_path in sorted(challenges_root.glob("*/meta.json")):
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        challenge_id = meta.get("challenge_id", meta_path.parent.name)
        if meta_path.parent.name != challenge_id:
            raise ValueError(
                f"Challenge folder '{meta_path.parent.name}' does not match ID '{challenge_id}'."
            )

        status = meta.get("status")
        is_public = status in PUBLIC_STATUSES
        is_allowlisted_demo = status == "draft" and challenge_id in DRAFT_DEMO_ALLOWLIST
        if not (is_public or is_allowlisted_demo):
            rejected.append(f"{challenge_id}: skipped (status={status!r}, not public/allowlisted)")
            continue

        validate_metadata(meta, schema, meta_path)
        catalog_items.append(build_challenge(repo_root, meta_path.parent, meta))

    catalog_items.sort(key=lambda item: (item["division"], item["difficulty"], item["challenge_id"]))
    catalog = {
        "catalog_schema_version": "1.0",
        "generated_from": "validated challenge metadata; private assessment internals excluded",
        "challenges": catalog_items,
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Public catalog generated: {output_path}")
    print(f"Included challenges: {len(catalog_items)}")
    for item in catalog_items:
        label = "draft demonstration" if item["demo_only"] else item["status"]
        print(f"  - {item['challenge_id']}: {item['title']} [{label}]")
    for message in rejected:
        print(f"  - {message}")
    return catalog


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo-root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument(
        "--output",
        type=Path,
        default=None,
        help="Optional output path (default: web/public/catalog/challenges.json).",
    )
    args = parser.parse_args()
    repo_root = args.repo_root.resolve()
    output = args.output.resolve() if args.output else repo_root / "web" / "public" / "catalog" / "challenges.json"
    try:
        generate_catalog(repo_root, output)
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        print(f"Catalog generation failed: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
