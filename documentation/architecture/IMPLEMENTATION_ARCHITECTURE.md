# Adversarial-OPSEC — Implementation Architecture

**Architecture baseline:** Project Blueprint Version 1.0  
**Specification version:** 1.0.0  
**Status:** Phase 1 engineering specification — proposed for implementation  
**Repository:** `DRA3V50/Adversarial-OPSEC`

This document translates the approved project vision into a buildable first architecture. It does not claim that any component described below has already been implemented.

## 1. Architectural decisions

### 1.1 Repository-first, local-first delivery

The first release will be a local command-line framework backed by versioned challenge packages in the Git repository. A hosted participant portal, centralized accounts, remote lab orchestration, or cloud scoring service is explicitly out of scope for the initial implementation.

### 1.2 Modular monolith for the framework

The framework will begin as one installable application with clearly separated internal modules. It will not begin as microservices. This keeps the first release testable and maintainable on a single Windows or Ubuntu workstation while preserving component boundaries for later expansion.

### 1.3 Python for framework orchestration, not as a platform limitation

The framework CLI and validation components will use Python because it is suitable for cross-platform file, JSON, hashing, and process-orchestration tasks. This does **not** make challenges Python-only. Individual challenges may require Wireshark/TShark, Nmap, PowerShell, Bash, C#, SQL, Splunk, Sentinel, QRadar, Autopsy, or other declared tools when the objective genuinely requires them.

The initial framework runtime target is Python 3.11 or later. Exact supported interpreter versions will be pinned and tested when the project creates its package configuration and CI matrix. Challenge-specific tool versions remain independently declared in each challenge's metadata.

### 1.4 Declarative challenge packages

Challenge metadata describes requirements and expected deliverables. It must not contain shell commands that the framework blindly executes. Environment checks use explicit, allow-listed probes implemented in framework code. Challenge execution remains governed by each challenge's documented instructions and safety boundary.

### 1.5 Contract-first validation

The JSON Schema at `schemas/challenge.schema.json` is the authoritative structural contract for `meta.json` schema version `1.0`. Additional semantic checks—such as checking that evidence files exist, that rubric points add up, or that two version fields are compatible—belong in the validator because JSON Schema cannot reliably enforce all cross-file and cross-field rules.

## 2. Logical architecture

| Component | Responsibility | Initial implementation boundary |
|---|---|---|
| Challenge catalog | Discover and index challenge IDs, versions, divisions, status, and prerequisites. | Read metadata files and produce a deterministic catalog; no web service. |
| Challenge package | Hold metadata, instructions, evidence, starter assets, public validators, and report templates. | Versioned directory with a documented package contract. |
| Metadata validator | Validate `meta.json` against the versioned JSON Schema. | Structural validation plus clear path-based error messages. |
| Package validator | Check required files, safe relative paths, package layout, and references. | Read-only filesystem inspection. |
| Environment checker | Check declared OS, runtime, dependency, tool, and permission prerequisites. | Explicit probes only; never execute arbitrary metadata content. |
| Evidence verifier | Check evidence inventory, provenance fields, file presence, and SHA-256 integrity. | Stream file hashing; no evidence modification. |
| Assessment adapter | Run objective public checks and record manual-review requirements. | Automated checks are limited to facts they can actually establish. |
| Reporting component | Produce machine-readable and human-readable validation results. | JSON output first; readable terminal output second. |
| Lab adapter boundary | Describe setup, isolation, reset, and teardown for lab-dependent challenges. | Documentation and explicit adapters later; no VM orchestration in the first slice. |
| Automation layer | Run repeatable checks and controlled release workflows. | Deferred until local commands and tests are reliable. |

These are logical modules, not separate services. Each module should expose small Python interfaces and be independently unit-tested.

## 3. Proposed source layout

Create only the paths needed by the implementation being committed. The first framework increment should introduce the following files as real, tested functionality rather than empty folders:

```text
Adversarial-OPSEC/
├── documentation/
│   └── architecture/
│       └── IMPLEMENTATION_ARCHITECTURE.md
├── schemas/
│   └── challenge.schema.json
├── src/
│   └── adversarial_opsec/
│       ├── __init__.py
│       ├── cli.py
│       ├── catalog.py
│       ├── metadata.py
│       ├── package_validation.py
│       ├── environment.py
│       ├── evidence.py
│       └── results.py
├── tests/
│   ├── test_metadata.py
│   ├── test_package_validation.py
│   ├── test_evidence.py
│   └── fixtures/
├── pyproject.toml
├── README.md
├── LICENSE
└── Project_Blueprint.md
```

The first implementation does not need to create the complete target tree from Version 1.0. Challenge division directories, lab profiles, reporting templates, and GitHub workflows should appear only when their first working use case is ready.

## 4. CLI contract

The CLI executable name is provisionally `aopsec`. Its first command contract is:

| Command | Purpose | Must not do |
|---|---|---|
| `aopsec validate-meta <meta.json>` | Validate one metadata document against its declared schema version. | Execute challenge code or infer tool usage. |
| `aopsec validate-package <challenge-directory>` | Validate package structure, metadata, safe paths, and declared files. | Modify the package or follow paths outside it. |
| `aopsec verify-evidence <challenge-directory>` | Verify evidence entries and SHA-256 hashes. | Rewrite evidence or silently accept a mismatch. |
| `aopsec check-environment <challenge-directory>` | Report required tools, versions, OS, runtime, and dependency readiness. | Install software or run arbitrary commands without explicit user consent. |
| `aopsec build-catalog <challenges-root>` | Generate a deterministic catalog from valid challenge metadata. | Include draft or invalid challenges in a published catalog. |

All commands should support a stable process exit code and a machine-readable JSON result option. Exact flags and exit codes are to be fixed in the CLI implementation and documented with tests before release.

## 5. Package contract

Each challenge is a self-contained, versioned package unless it intentionally references a separately versioned shared dataset.

```text
<CHALLENGE-ID>/
├── README.md
├── meta.json
├── instructions/
│   ├── scenario.md
│   ├── execution.md
│   └── submission.md
├── evidence/
│   ├── manifest.json
│   └── <evidence files>
├── starter/
│   └── <safe starter files, when required>
├── validation/
│   └── <public non-sensitive validators, when required>
├── references/
│   └── <public technical references, when required>
└── reports/
    └── <templates, when required>
```

Optional directories are omitted when not needed. No package may contain private submissions, credentials, hidden answer keys, or protected reference solutions.

## 6. Metadata and catalog contracts

- Every package contains one `meta.json` conforming to `schemas/challenge.schema.json`.
- `schema_version` identifies the metadata contract, not the challenge release.
- `challenge_version` uses semantic versioning and changes when challenge content, evidence, dependencies, scoring, or expected results materially change.
- `challenge_id` is stable across challenge versions.
- Status is controlled: `draft`, `technical-testing`, `qa-review`, `approved`, `published`, `deprecated`, or `retired`.
- The public catalog is derived from validated metadata. It is not a second manually maintained source of truth.
- Only approved and release-eligible challenges may be included in a publication catalog. Draft and testing items may appear in maintainer-only validation output, not public release output.
- A later schema version must be introduced deliberately. The validator must not silently reinterpret an existing field.

### Catalog format

The first catalog should be a deterministic JSON document generated from the challenge packages. Each entry should contain only discovery fields: `challenge_id`, `title`, `challenge_version`, `status`, `division`, `category`, `difficulty`, `summary`, `execution_model`, `estimated_duration`, and a repository-relative package path. The generator must reject duplicate `(challenge_id, challenge_version)` pairs and conflicting duplicate IDs where the project's version policy disallows them.

## 7. Validation layers and result model

Validation is layered so a failure is attributable and understandable:

1. **Metadata:** JSON parsing, schema version, required properties, types, enumerations, and value patterns.
2. **Package:** required documents, expected directories, relative path safety, and referenced-file existence.
3. **Evidence:** manifest consistency, file size/readability, provenance metadata, and SHA-256 equality.
4. **Environment:** declared platform, supported version, runtime, tool, dependency, and privilege readiness.
5. **Assessment:** output format, required fields, expected values, cross-source consistency, and manual-review routing.
6. **Release:** lifecycle status, QA evidence, safety approval, and public/protected content separation.

Each result should record: `check_id`, `status` (`pass`, `fail`, `warning`, or `not_applicable`), `message`, `subject` (relative path or requirement), and optional `details`. A summary should include the command, framework version, challenge ID/version when known, timestamp in UTC, overall status, and individual checks. Do not place secret values or protected expected answers in public logs.

## 8. Evidence and filesystem security

- Resolve every metadata path relative to the challenge root.
- Reject absolute paths, parent-directory traversal, and symlink resolution outside the challenge root.
- Do not extract archives as part of the initial validator. Archive inspection, if later required, must have size and path-traversal safeguards.
- Hash evidence in streaming blocks so large PCAP/PCAPNG and forensic files do not need to be loaded entirely into memory.
- Treat supplied challenge packages and participant submissions as untrusted input.
- Validation must be read-only by default. Any future repair or setup command must be separate, explicit, and documented.
- SHA-256 in evidence manifests proves file integrity against the recorded digest; it does not establish provenance by itself. Provenance and licensing remain separately documented.

## 9. Security and assessment boundaries

- The framework validates declarations; it does not authorize real-world testing.
- Offensive exercises must use intentionally created, isolated, authorized targets and documented reset procedures.
- The first network investigation challenge is offline and evidence-based. It does not scan or contact public targets.
- Never execute code merely because a package references it in metadata.
- Do not publish reference solutions, private answer keys, or participant submissions.
- A hash of a guessable answer is not a sufficient secrecy mechanism. Protected solutions belong in access-controlled maintainer storage.
- Automated checks may verify artifacts and data properties; they must not claim to prove a named GUI application was used unless the assessment obtains defensible evidence of that fact.
- Judgment-dependent conclusions require manual review and a recorded rationale.

## 10. Dependencies and test strategy

The framework should have a deliberately small runtime dependency set. The initial metadata validator needs a standards-compliant JSON Schema implementation. Test tooling belongs in development dependencies, not challenge runtime dependencies. Exact dependency versions and lock strategy will be committed with `pyproject.toml` when implementation begins.

Required test coverage for the first framework increment:

- Valid metadata passes.
- Missing required properties fail with actionable paths.
- Invalid enum values, patterns, and unknown fields fail.
- Unsupported schema versions fail explicitly.
- Duplicate challenge identifiers/version combinations are detected by catalog validation.
- Missing evidence files fail package validation.
- Hash mismatches fail evidence validation.
- Parent traversal, absolute paths, and escaping symlinks are rejected.
- Validation does not modify challenge files.
- Same inputs produce deterministic catalog and JSON results, except explicitly time-stamped fields.

Run tests on Windows and Ubuntu for the framework components that claim cross-platform support. Tool-specific challenges require separate environment tests; GitHub-hosted runners must not be treated as substitutes for licensed desktop software or persistent virtual laboratories.

## 11. Implementation order and exit gates

### Phase 1A — Metadata contract

1. Commit `schemas/challenge.schema.json`.
2. Add positive and negative schema fixtures.
3. Implement `validate-meta` and tests.

**Exit:** valid and invalid fixtures produce the expected outcomes on Windows and Ubuntu.

### Phase 1B — Package and catalog contract

1. Implement package layout checks and safe path resolution.
2. Implement evidence manifest checks and SHA-256 verification.
3. Define and generate the public JSON catalog.
4. Add tests for duplicate IDs, missing files, and integrity failures.

**Exit:** a complete sample challenge package passes package validation; intentionally broken fixtures fail for the correct reasons.

### Phase 1C — Challenge template and authoring instructions

1. Add the package template only after the required files and validation rules are implemented.
2. Document dependency declaration, environment requirements, evidence provenance, submissions, scoring, and safety rules.
3. Run the complete validation sequence on the package template.

**Exit:** the template is a tested starting point, not an empty placeholder.

### Phase 2 — First complete vertical slice

Develop `BLUE-NET-001 — Network Evidence Correlation` as the first demonstrator, subject to evidence generation and QA. It should use reproducible synthetic network evidence; require meaningful PCAP/PCAPNG examination with Wireshark or TShark; correlate packet observations with a supporting log or structured dataset; and require an incident report with evidence references. The challenge must state which tool is genuinely required and what evidence can and cannot prove about tool use.

**Exit:** an independent tester can prepare the declared environment, perform the investigation, submit artifacts, receive automated checks and rubric-based evaluation, and clean up using the published instructions.

This first demonstrator is one vertical slice, not a narrowing of the overall platform to Blue Team or network analysis.

## 12. Decisions deliberately deferred

The following are not needed to prove the first vertical slice and should not be implemented prematurely:

- Hosted participant portal, authentication, or multi-tenant scoring service.
- Remote lab orchestration and automatic VM provisioning.
- Commercial SIEM tenant integrations requiring credentials or subscriptions.
- Daily/scheduled challenge publication.
- Large-scale multi-participant job scheduling.
- Enterprise Active Directory lab automation.
- Division-wide challenge catalog expansion.

Each may be revisited through a documented implementation decision when the platform has a demonstrated requirement and a safe test arrangement.

## 13. Acceptance checklist

- [ ] Schema version 1.0 is committed and has positive/negative test fixtures.
- [ ] Metadata validator is implemented and tested.
- [ ] Package validator safely checks relative paths and required files.
- [ ] Evidence verifier validates SHA-256 without modifying data.
- [ ] Catalog generator is deterministic and rejects invalid/duplicate entries.
- [ ] Windows and Ubuntu tests pass for supported framework features.
- [ ] A real sample package passes the complete validation sequence.
- [ ] Public/protected material boundaries are documented and tested.
- [ ] No workflow publishes a challenge before approval and release checks.

---

**Status note:** This is a proposed Phase 1 implementation specification. Commit it only after review. Its presence does not mean the source code, commands, tests, or challenge have been implemented.
