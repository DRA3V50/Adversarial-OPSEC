from __future__ import annotations

import hashlib
import json
from pathlib import Path

from adversarial_opsec.evidence import verify_evidence
from adversarial_opsec.results import ValidationReport


def test_valid_evidence_hash_passes(challenge_package: Path, example_metadata: dict) -> None:
    payload = b"synthetic evidence fixture\n"
    evidence_file = challenge_package / "evidence" / "sample.log"
    evidence_file.write_bytes(payload)
    digest = hashlib.sha256(payload).hexdigest()
    example_metadata["evidence"] = [{
        "path": "evidence/sample.log",
        "format": "log",
        "provenance": "synthetic",
        "sha256": digest,
        "description": "Synthetic log used only for validator tests.",
    }]
    (challenge_package / "evidence" / "manifest.json").write_text(
        json.dumps({"manifest_version": "1.0", "files": [{"path": "evidence/sample.log", "sha256": digest, "size_bytes": len(payload)}]}),
        encoding="utf-8",
    )
    report = ValidationReport("verify-evidence", "0.1.0")
    verify_evidence(challenge_package, example_metadata, report)
    assert report.overall_status == "pass", report.to_dict()


def test_hash_mismatch_fails(challenge_package: Path, example_metadata: dict) -> None:
    evidence_file = challenge_package / "evidence" / "sample.log"
    evidence_file.write_text("changed", encoding="utf-8")
    declared = "0" * 64
    example_metadata["evidence"] = [{"path": "evidence/sample.log", "format": "log", "provenance": "synthetic", "sha256": declared}]
    (challenge_package / "evidence" / "manifest.json").write_text(
        json.dumps({"manifest_version": "1.0", "files": [{"path": "evidence/sample.log", "sha256": declared, "size_bytes": evidence_file.stat().st_size}]}),
        encoding="utf-8",
    )
    report = ValidationReport("verify-evidence", "0.1.0")
    verify_evidence(challenge_package, example_metadata, report)
    assert report.overall_status == "fail"
    assert any(check.check_id == "evidence-sha256" and check.status == "fail" for check in report.checks)
