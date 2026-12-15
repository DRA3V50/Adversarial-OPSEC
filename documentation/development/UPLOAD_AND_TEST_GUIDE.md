# Phase 1B — Upload and Test Guide

This implementation bundle is intended to be merged into the existing repository root.

## Preserve existing files

Do **not** replace or rename the already committed:

- `Project_Blueprint.md`
- `schemas/challenge.schema.json`
- `examples/BLUE-NET-001.meta.example.json`
- `README.md`
- `LICENSE`
- `.gitignore`

The JSON Schema and metadata sample copies under `tests/fixtures/` are test fixtures. They are not replacements for the canonical repository files.

## Add these bundle paths

Upload the following paths with their folder structure preserved:

- `pyproject.toml`
- `src/adversarial_opsec/` (all Python files)
- `tests/` (all tests and `tests/fixtures/`)
- `documentation/development/VALIDATOR_IMPLEMENTATION.md`
- `documentation/development/UPLOAD_AND_TEST_GUIDE.md`

Do not upload the ZIP archive itself. Extract it first and upload the contents above.

## Test on Windows PowerShell

Run from the repository root after the files are committed or merged locally:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
python -m pytest -q

aopsec validate-meta examples\BLUE-NET-001.meta.example.json
```

## Test on Ubuntu/Linux

Run from the repository root:

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
python -m pytest -q

aopsec validate-meta examples/BLUE-NET-001.meta.example.json
```

Both platforms require access to the configured Python package index for the first dependency installation unless the dependencies are already cached or provided through an approved internal package mirror.

## Expected result

- The automated tests complete with all tests passing.
- `validate-meta` reports `PASS` for the committed BLUE-NET-001 draft metadata example.
- The example remains marked `draft`; it is not yet a complete challenge package and must not be treated as published.

## Commit message

`Implement initial validation framework and tests`

The framework must be tested on both Windows and Ubuntu before declaring the cross-platform exit gate complete. A local test pass on one operating system is not a substitute for the second platform's test run.
