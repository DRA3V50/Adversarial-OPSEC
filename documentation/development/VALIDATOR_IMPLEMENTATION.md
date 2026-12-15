# Adversarial-OPSEC — Initial Validator Implementation

**Framework version:** 0.1.0  
**Architecture baseline:** `Project_Blueprint.md` Version 1.0  
**Status:** Initial implementation candidate; review and test on Windows and Ubuntu before release.

## Scope

This increment implements the local-first CLI and the first validation layers: JSON Schema metadata validation, cross-field checks, read-only package structure validation, safe relative path resolution, evidence manifest/SHA-256 verification, limited environment readiness checks, and deterministic public catalog generation.

It does not execute challenge code, install tools, scan networks, call cloud services, validate commercial licenses, provision virtual machines, grade analyst judgment, or claim that an output proves a GUI tool was used.

## Install in a clean development environment

```bash
python -m venv .venv
# Windows PowerShell:
.venv\\Scripts\\Activate.ps1
# Ubuntu/Linux:
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
```

The repository must contain the committed `schemas/challenge.schema.json` at its root. The example metadata in `examples/BLUE-NET-001.meta.example.json` is a draft metadata example, not yet a complete published challenge package.

## Commands

```bash
aopsec validate-meta examples/BLUE-NET-001.meta.example.json
aopsec validate-meta examples/BLUE-NET-001.meta.example.json --json

aopsec validate-package challenges/BLUE-NET-001
aopsec verify-evidence challenges/BLUE-NET-001
aopsec check-environment challenges/BLUE-NET-001
aopsec build-catalog challenges --output build/catalog.json
```

All commands accept `--schema PATH` to override the default schema location. Validation commands are read-only. `build-catalog` is the only command in this increment that writes output, and it writes only to the explicitly selected output path.

## Exit codes

- `0`: no failed checks (warnings may be present).
- `1`: one or more validation checks failed.
- `2`: command-line usage or unhandled input error.

## Evidence manifest contract 1.0

Each challenge package contains `evidence/manifest.json`:

```json
{
  "manifest_version": "1.0",
  "files": [
    {
      "path": "evidence/network_capture.pcapng",
      "sha256": "<64 hexadecimal characters>",
      "size_bytes": 12345
    }
  ]
}
```

`path` is package-relative and must be present in both `meta.json`'s `evidence` list and the manifest. The two SHA-256 values must agree. The validator computes the actual digest in streaming blocks and checks the byte size. Provenance and licensing remain metadata fields; a matching hash does not independently prove provenance.

The empty manifest `{"manifest_version":"1.0","files":[]}` is valid only when `meta.json` also declares an empty evidence array. This supports metadata-only tests and does not make a challenge complete or publishable.

## Catalog policy

Only `status: "published"` packages are emitted into the public catalog. Draft, technical-testing, QA, approved-but-not-published, deprecated, and retired packages are excluded. Entries are sorted by challenge ID and version; invalid packages are not cataloged.

## Current environment probe limits

The initial checker can identify Windows or Ubuntu Linux, confirm Python 3.11+, and check executable presence for a short explicit allow-list. It does not trust metadata to provide arbitrary probe commands. It does not verify exact GUI application versions, license entitlements, or cloud account access. Those checks need purpose-built, allow-listed adapters and separate tests.

## Required verification before merge

Run from repository root:

```bash
python -m pytest
python -m pip install -e .
aopsec validate-meta examples/BLUE-NET-001.meta.example.json
```

Test the same steps on Windows and Ubuntu. The included `tests/fixtures`-style temporary packages are validator test fixtures only; they are not challenge releases. Do not publish `BLUE-NET-001` until reproducible evidence has been generated, recorded, and independently QA-tested.
