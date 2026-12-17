from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest

SCRIPT_DIR = Path(__file__).resolve().parents[1] / "scripts"
sys.path.insert(0, str(SCRIPT_DIR))

from build_public_catalog import generate_catalog  # noqa: E402


def make_repo(tmp_path: Path, *, challenge_id: str = "BLUE-NET-001", status: str = "draft") -> Path:
    (tmp_path / "schemas").mkdir(parents=True)
    (tmp_path / "challenges" / challenge_id / "instructions").mkdir(parents=True)
    (tmp_path / "challenges" / challenge_id / "evidence").mkdir(parents=True)
    (tmp_path / "schemas" / "challenge.schema.json").write_text(
        json.dumps({
            "$schema": "https://json-schema.org/draft/2020-12/schema",
            "type": "object",
            "required": ["challenge_id", "title", "challenge_version", "status", "division", "category", "difficulty", "summary", "scenario"],
            "properties": {
                "challenge_id": {"type": "string"},
                "title": {"type": "string"},
                "challenge_version": {"type": "string"},
                "status": {"enum": ["draft", "approved", "published", "retired"]},
                "division": {"type": "string"},
                "category": {"type": "string"},
                "difficulty": {"type": "string"},
                "summary": {"type": "string"},
                "scenario": {"type": "string"}
            },
            "additionalProperties": True
        }), encoding="utf-8"
    )
    evidence = tmp_path / "challenges" / challenge_id / "evidence" / "sample.txt"
    evidence.write_text("synthetic sample", encoding="utf-8")
    challenge_dir = tmp_path / "challenges" / challenge_id
    (challenge_dir / "README.md").write_text("# Demo\n", encoding="utf-8")
    (challenge_dir / "instructions" / "scenario.md").write_text("# Scenario\nSynthetic scenario.", encoding="utf-8")
    meta = {
        "challenge_id": challenge_id,
        "title": "Network Evidence Correlation",
        "challenge_version": "1.0.0",
        "status": status,
        "division": "blue-team",
        "category": "network-investigation",
        "difficulty": "intermediate",
        "summary": "Correlate synthetic network evidence.",
        "scenario": "Analyze only the synthetic sample.",
        "objectives": ["Correlate evidence."],
        "tools": [{"name": "Wireshark", "requirement": "required", "purpose": "Inspect packets."}],
        "evidence": [{"path": "evidence/sample.txt", "format": "txt", "provenance": "synthetic", "description": "Synthetic evidence."}],
        "submissions": [],
        "scoring": {"maximum_points": 100, "criteria": [{"answer": "must not be public"}]},
        "verification": {"hidden_test": "must not be public"},
    }
    (challenge_dir / "meta.json").write_text(json.dumps(meta), encoding="utf-8")
    return tmp_path


def test_allowlisted_draft_is_included_and_marked_demo(tmp_path: Path) -> None:
    repo = make_repo(tmp_path)
    catalog = generate_catalog(repo, repo / "web" / "public" / "catalog" / "challenges.json")
    assert len(catalog["challenges"]) == 1
    assert catalog["challenges"][0]["demo_only"] is True
    assert catalog["challenges"][0]["status"] == "draft"


def test_scoring_and_verification_are_not_exported(tmp_path: Path) -> None:
    repo = make_repo(tmp_path)
    catalog = generate_catalog(repo, repo / "out.json")
    challenge = catalog["challenges"][0]
    assert "scoring" not in challenge
    assert "verification" not in challenge
    assert "must not be public" not in json.dumps(challenge)


def test_unlisted_draft_is_skipped(tmp_path: Path) -> None:
    repo = make_repo(tmp_path, challenge_id="RED-TEST-001", status="draft")
    catalog = generate_catalog(repo, repo / "out.json")
    assert catalog["challenges"] == []


def test_published_challenge_is_included(tmp_path: Path) -> None:
    repo = make_repo(tmp_path, challenge_id="RED-TEST-001", status="published")
    catalog = generate_catalog(repo, repo / "out.json")
    assert len(catalog["challenges"]) == 1
    assert catalog["challenges"][0]["demo_only"] is False


def test_unsafe_evidence_path_is_rejected(tmp_path: Path) -> None:
    repo = make_repo(tmp_path)
    meta_path = repo / "challenges" / "BLUE-NET-001" / "meta.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    meta["evidence"][0]["path"] = "../outside.txt"
    meta_path.write_text(json.dumps(meta), encoding="utf-8")
    with pytest.raises(ValueError, match="Unsafe repository-relative path"):
        generate_catalog(repo, repo / "out.json")


def test_folder_name_must_match_challenge_id(tmp_path: Path) -> None:
    repo = make_repo(tmp_path, challenge_id="BLUE-NET-001", status="published")
    meta_path = repo / "challenges" / "BLUE-NET-001" / "meta.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    meta["challenge_id"] = "BLUE-NET-002"
    meta_path.write_text(json.dumps(meta), encoding="utf-8")
    with pytest.raises(ValueError, match="does not match ID"):
        generate_catalog(repo, repo / "out.json")


def test_public_document_is_included_as_text(tmp_path: Path) -> None:
    repo = make_repo(tmp_path)
    catalog = generate_catalog(repo, repo / "out.json")
    assert "Synthetic scenario." in catalog["challenges"][0]["documents"]["scenario"]
