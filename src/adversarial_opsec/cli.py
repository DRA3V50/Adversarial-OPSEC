"""Command-line interface for the initial Adversarial-OPSEC validator."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys

from . import __version__
from .catalog import build_catalog, write_catalog
from .environment import check_environment
from .metadata import validate_metadata
from .package_validation import validate_package
from .results import ValidationReport
from .evidence import verify_evidence


def _schema_default() -> Path:
    return Path.cwd() / "schemas" / "challenge.schema.json"


def _add_common(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("--schema", type=Path, default=_schema_default(), help="Path to schemas/challenge.schema.json")
    parser.add_argument("--json", action="store_true", dest="json_output", help="Print machine-readable JSON result")


def _print_report(report: ValidationReport, json_output: bool) -> None:
    if json_output:
        print(json.dumps(report.to_dict(), indent=2, ensure_ascii=False))
        return
    print(f"{report.command}: {report.overall_status.upper()}")
    if report.challenge_id:
        print(f"Challenge: {report.challenge_id} ({report.challenge_version or 'version unknown'})")
    for check in report.checks:
        print(f"[{check.status.upper():>14}] {check.check_id}: {check.message} — {check.subject}")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="aopsec", description="Validate Adversarial-OPSEC challenge packages without executing challenge content.")
    subparsers = parser.add_subparsers(dest="command", required=True)

    meta = subparsers.add_parser("validate-meta", help="Validate one meta.json document")
    meta.add_argument("metadata", type=Path)
    _add_common(meta)

    package = subparsers.add_parser("validate-package", help="Validate package structure, metadata, and evidence")
    package.add_argument("challenge_directory", type=Path)
    _add_common(package)

    evidence = subparsers.add_parser("verify-evidence", help="Verify evidence manifest and SHA-256 digests")
    evidence.add_argument("challenge_directory", type=Path)
    _add_common(evidence)

    environment = subparsers.add_parser("check-environment", help="Check OS/runtime/tool readiness without installing software")
    environment.add_argument("challenge_directory", type=Path)
    _add_common(environment)

    catalog = subparsers.add_parser("build-catalog", help="Build deterministic public catalog from published packages")
    catalog.add_argument("challenges_root", type=Path)
    catalog.add_argument("--output", type=Path, default=Path("catalog.json"))
    _add_common(catalog)
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    report = ValidationReport(command=args.command, framework_version=__version__)

    if args.command == "validate-meta":
        _, report = validate_metadata(args.metadata, args.schema, report)
    elif args.command == "validate-package":
        report = validate_package(args.challenge_directory, args.schema, report)
    elif args.command == "verify-evidence":
        metadata_path = args.challenge_directory / "meta.json"
        metadata, report = validate_metadata(metadata_path, args.schema, report)
        if metadata is not None and report.overall_status != "fail":
            verify_evidence(args.challenge_directory, metadata, report)
    elif args.command == "check-environment":
        metadata, report = validate_metadata(args.challenge_directory / "meta.json", args.schema, report)
        if metadata is not None and report.overall_status != "fail":
            check_environment(metadata, report)
    elif args.command == "build-catalog":
        entries = build_catalog(args.challenges_root, args.schema, report)
        if report.overall_status != "fail":
            try:
                write_catalog(entries, args.output)
                report.add("catalog-written", "pass", f"Catalog written to {args.output}.", str(args.output), challenge_count=len(entries))
            except OSError as exc:
                report.add("catalog-written", "fail", f"Could not write catalog: {exc}", str(args.output))

    _print_report(report, args.json_output)
    return 1 if report.overall_status == "fail" else 0


if __name__ == "__main__":
    sys.exit(main())
