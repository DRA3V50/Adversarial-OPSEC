from __future__ import annotations

import json
from pathlib import Path
import shutil

import pytest

ROOT = Path(__file__).resolve().parents[1]
SCHEMA_SOURCE = ROOT / "tests" / "fixtures" / "challenge.schema.json"
EXAMPLE_SOURCE = ROOT / "tests" / "fixtures" / "BLUE-NET-001.meta.example.json"


@pytest.fixture

def schema_path() -> Path:
    return SCHEMA_SOURCE


@pytest.fixture

def example_metadata() -> dict:
    return json.loads(EXAMPLE_SOURCE.read_text(encoding="utf-8"))


@pytest.fixture

def challenge_package(tmp_path: Path, example_metadata: dict) -> Path:
    root = tmp_path / example_metadata["challenge_id"]
    (root / "instructions").mkdir(parents=True)
    (root / "evidence").mkdir()
    (root / "README.md").write_text("# Test fixture only\n", encoding="utf-8")
    (root / "meta.json").write_text(json.dumps(example_metadata, indent=2) + "\n", encoding="utf-8")
    (root / "instructions" / "scenario.md").write_text("Synthetic test scenario.\n", encoding="utf-8")
    (root / "instructions" / "execution.md").write_text("Offline test instructions.\n", encoding="utf-8")
    (root / "instructions" / "submission.md").write_text("Submit a Markdown report.\n", encoding="utf-8")
    (root / "evidence" / "manifest.json").write_text(
        json.dumps({"manifest_version": "1.0", "files": []}, indent=2) + "\n",
        encoding="utf-8",
    )
    return root
