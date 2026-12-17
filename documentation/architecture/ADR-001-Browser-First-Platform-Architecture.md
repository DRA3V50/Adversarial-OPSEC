# ADR-001 — Browser-First Platform and Isolated Laboratory Architecture

| Field | Decision |
|---|---|
| Project | Adversarial-OPSEC |
| ADR | ADR-001 |
| Status | **Accepted for implementation planning** |
| Date | 2026-12-16 |
| Governing baseline | `Project_Blueprint.md` Version 1.0 |
| Scope | Participant experience, challenge discovery, adaptive instruction, tool access, laboratories, case automation, and publication |
| Supersedes | No existing implementation; this decision refines the repository-first initial implementation described in Blueprint §1.4 |

---

## 1. Decision summary

Adversarial-OPSEC will be developed as a **browser-first cybersecurity operations and training platform**, not merely as a repository of downloadable challenge folders.

GitHub remains the source-control, collaboration, continuous-integration, and public challenge-content foundation. The participant experience will be delivered through an interactive web application that reads validated challenge metadata and content. Technical tools will be made available through declared application integrations and, where a challenge requires an operating system or GUI, a controlled browser-accessible laboratory.

The platform will support all operational divisions and challenge difficulty levels defined by Blueprint Version 1.0. It will not be narrowed to CTFs, SOC exercises, one operating system, or one tool vendor.

The first implementation will be a real, working browser application using the existing challenge framework and BLUE-NET-001 as its first end-to-end content integration. It will not claim to provide accounts, private submissions, persistent scoring, or remote labs until those services have been implemented and tested.

## 2. Context and problem statement

The existing repository has a useful foundation:

- Version 1.0 project blueprint.
- Implementation architecture and challenge metadata schema.
- Python package and validation CLI.
- Automated test suite that has passed 24 tests in the current Windows development clone.
- BLUE-NET-001 challenge package with successful package and evidence-integrity validation in the current Windows development clone.

That foundation does not yet provide the intended participant experience. A participant should not need to browse repository folders, download ZIP files, manually copy evidence, or infer which tool to open for every challenge.

The target participant workflow is:

1. Open the Adversarial-OPSEC website.
2. Choose an operational division or integrated exercise.
3. Filter or browse challenges by difficulty, subject, prerequisites, operating environment, and required tools.
4. Open a challenge page generated from its validated metadata and content.
5. Read scenario-specific teaching material and complete guided or independent tasks appropriate to the selected difficulty.
6. Launch the required prepared workspace or open a supported web application from the challenge interface.
7. Work with real tools and authorized evidence or lab targets.
8. Submit declared artifacts through an approved private submission service when that service is available.
9. Receive automated validation, rubric-based feedback, and human review where technical judgment is required.
10. See challenge status, progress, and completion records where an authenticated participant service is available.

Newly approved challenges should appear in the browser catalog through the publication pipeline. Adding a challenge must not require a developer to manually design a new page for that challenge.

## 3. Goals

This decision establishes the following required product capabilities:

- A responsive, accessible, browser-based participant portal.
- Clickable operational divisions covering the complete Version 1.0 scope.
- Search, filtering, and discovery by division, subject, difficulty, prerequisites, operating environment, and required applications.
- Challenge pages rendered from validated, versioned metadata and content.
- Difficulty-aware instruction, hints, checkpoints, learning objectives, and assessment criteria.
- A consistent tool/application registry with functional launch or access actions.
- Browser-accessible Ubuntu/Linux and other declared lab workspaces for challenges that require them.
- Isolated and resettable environments for penetration testing, password-auditing, brute-force demonstrations, and other offensive exercises.
- Automated case-candidate generation, technical validation, approval, publication, and catalog refresh.
- A secure path to private participant submissions, evaluation, feedback, and progress records.
- Clear separation between public challenge materials and protected reference solutions, hidden tests, credentials, and participant submissions.
- Honest capability labels: proposed, in development, implemented, tested, and released.

## 4. Non-goals and boundaries

This ADR does not authorize:

- Arbitrary scanning, exploitation, password attacks, or brute-force activity against public or third-party systems.
- A public browser interface that executes arbitrary commands supplied by challenge metadata.
- Exposing a lab host, Docker daemon, SSH service, or management interface directly to unauthenticated participants.
- Publishing answer keys, private submissions, secrets, or hidden test data in the public repository.
- Automatically publishing unvalidated AI-generated or template-generated cases merely to satisfy a schedule.
- Claiming that a button launches a tool when it only opens an instruction page or placeholder.
- Deploying production infrastructure, cloud services, or paid licenses before their resource, security, and cost requirements are reviewed.

The initial portal may display public catalog data without requiring a participant account. Authenticated progress, private submission, scoring history, and per-user lab sessions require a backend and access-control implementation before they are advertised as available.

## 5. Architecture decision

### 5.1 Logical architecture

The platform will use the following logical components:

| Component | Responsibility | Initial implementation direction |
|---|---|---|
| Participant web application | Divisions, catalog, challenge pages, instruction panels, tool cards, progress interface | React + TypeScript frontend |
| Public challenge catalog | Validated, versioned challenge discovery data | Generated JSON catalog derived from challenge metadata |
| Challenge content renderer | Displays scenario, tasks, hints, learning modules, prerequisites, and submissions | Reusable frontend components driven by declared content |
| API/backend | Accounts, authorization, lab-session requests, submissions, scoring, audit events | Python FastAPI service when participant services are introduced |
| Structured data store | Users, challenge versions, sessions, submissions, assessment and audit records | PostgreSQL when persistent multi-user services are introduced |
| Artifact storage | Large evidence packages, private submissions, generated artifacts | Private object storage or equivalent protected storage; never public repository paths for private data |
| Challenge validation engine | Schema, package, dependency, evidence, and output validation | Existing Python `adversarial_opsec` package, extended through tested interfaces |
| Case-generation pipeline | Builds synthetic case candidates and supporting evidence | Versioned generators and deterministic scenario inputs |
| Publication pipeline | Validates, approves, publishes, and refreshes the catalog | GitHub Actions for CI/build/deploy and controlled release orchestration |
| Laboratory broker | Creates and terminates isolated participant workspaces | Kasm Workspaces is the preferred proof-of-concept candidate; validate before adoption |
| Workspace images/profiles | Prepared operating systems and tool sets for each challenge | Versioned Ubuntu/Linux and other environment images, built from documented profiles |
| Tool registry | Describes applications, versions, launch mode, workspace requirements, and documentation | Versioned machine-readable registry; no arbitrary executable commands from metadata |

The system should begin as a modular application, not as an unnecessarily distributed microservice fleet. Components may be separated into services when scale, isolation, or operational ownership demonstrates a need.

### 5.2 Frontend

The initial frontend will use React, TypeScript, and Vite unless a tested implementation finding justifies a change. The frontend will provide:

- A landing dashboard with the full set of operational divisions.
- Search and filters for difficulty, subject, tools, prerequisites, and execution model.
- Challenge cards generated from the catalog rather than hard-coded individual pages.
- A challenge detail view containing scenario, objectives, prerequisites, tools, operating environment, estimated duration, safety boundary, and submission requirements.
- A task workspace with instructions, learning explanations, hints, checkpoints, evidence links/viewers where supported, and report templates.
- Tool cards with real actions and clear availability status.
- Responsive layout and accessible keyboard navigation, descriptive controls, readable typography, and non-color-only status indicators.

The frontend must distinguish a public catalog/demo mode from authenticated participant services. It must not display fake progress, fabricated scores, or success states for unavailable backend functions.

### 5.3 Backend and data

When user-specific services are implemented, use a Python FastAPI backend with PostgreSQL for durable relational records. Store large evidence objects and private submissions in protected object storage rather than in public Git paths or database blobs by default.

The backend must enforce authorization server-side. Hiding a button in the frontend is not an access-control mechanism. Participant identity should be minimized; pseudonymous participant identifiers may be used where appropriate.

Submission records must bind to the exact challenge ID and version, submission ID, timestamps, artifact hashes, automated validation results, rubric version, and any human-review decision. Assessment history must be auditable.

### 5.4 Challenge-driven page generation

The browser catalog and challenge pages will be derived from validated metadata and associated content. A newly published challenge with supported metadata should appear in the catalog through the build/publication pipeline without hand-authoring a unique frontend page.

The existing `meta.json` contract remains the authoritative baseline. Learning-specific fields that are not currently represented must be introduced through a backward-compatible, versioned schema extension or a companion learning-content document. Do not silently add undocumented fields or break existing BLUE-NET-001 metadata.

The challenge page must use explicit metadata for:

- Division and category.
- Difficulty and prerequisites.
- Learning objectives and technical objectives.
- Supported operating environments.
- Required and optional tools, including versions where material.
- Execution model and whether a lab is required.
- Network scope and authorization restrictions.
- Evidence and starter files.
- Expected submissions and output formats.
- Automated and manual assessment criteria.
- Estimated duration and cleanup requirements.

### 5.5 Adaptive teaching model

The same platform will deliver different levels of guidance according to the challenge difficulty and the learner's declared or demonstrated prerequisites.

| Difficulty | Instruction model |
|---|---|
| Beginner | Foundational explanations, vocabulary, prerequisites, step-by-step guidance, demonstrations using safe sample data, frequent checkpoints, and contextual hints |
| Intermediate | Structured objectives, guided milestones, tool explanations, limited hints, and multi-step interpretation |
| Advanced | Reduced scaffolding, multi-source correlation, troubleshooting, independent method selection, and deeper technical deliverables |
| Expert | Minimal hints, complex or enterprise-style scenarios, independent execution, extensive evidence correlation, and rigorous technical assessment |

Adaptive teaching must not reveal protected answers or silently change the challenge's scoring rules. Hints should be tiered and, where scoring policy requires, their use may be recorded. The challenge version and rubric used for a participant session must remain fixed for that session unless a documented migration/correction policy applies.

The platform may recommend prerequisite lessons or alternate difficulty levels, but it must explain why a recommendation is made and allow the participant to navigate the catalog.

### 5.6 Tool and application registry

Tool access will be driven by a centrally maintained registry and challenge-specific tool declarations.

Each registry entry should identify:

- Stable tool ID and display name.
- Purpose and supported operating systems.
- Required or optional status for a challenge.
- Version or supported version range.
- Launch mode: browser URL, application inside a remote workspace, terminal command available within a prepared lab, or documented local application.
- Workspace image/profile required, if any.
- Documentation link and installation/availability check.
- License/account requirement and known limitations.
- Whether use can be technically verified or merely declared by the participant.

The frontend will show appropriate actions such as **Open Workspace**, **Open Tool**, **View Documentation**, **Check Availability**, or **Download Evidence**. A control must have a real implemented action. Unavailable integrations must be marked clearly and must not be styled as working launch buttons.

Challenge metadata may refer to an approved tool ID, but it must never contain an arbitrary shell command, executable path, URL redirect, or privilege instruction that the browser or launcher executes without server-side allow-list validation.

### 5.7 Browser-accessible laboratories

The preferred experience for challenges requiring Ubuntu/Linux, GUI tools, or isolated command-line tooling is a browser-launched remote workspace. This avoids requiring every participant to install every tool locally and allows the platform to provide a known, versioned environment.

**Kasm Workspaces is selected as the preferred proof-of-concept candidate**, subject to deployment, licensing, resource, security, and operational validation. Its documented model provides browser-accessible Linux desktops and applications through isolated sessions. Kasm documentation states that its deployment is not recommended on WSL/WSL2; therefore the Kasm control plane must be evaluated on a supported dedicated Linux VM or server, not installed inside the user's current WSL distribution. See references at the end of this ADR.

Apache Guacamole remains a viable alternative if the implementation needs a thinner browser gateway to existing SSH, RDP, or VNC systems rather than managed disposable workspaces. A small proof of concept should compare the operational effort, isolation, lifecycle management, file transfer, authentication, and cost/licensing implications before a production commitment.

A lab launch flow should be:

1. Participant opens a challenge page and selects **Launch Workspace**.
2. Backend checks participant authorization, challenge status, lab profile, capacity, and safety policy.
3. Lab broker creates or assigns a short-lived workspace for the challenge.
4. Workspace is provisioned from a versioned image/profile with only the required tools and datasets.
5. The browser receives a short-lived, authenticated session URL/token; management interfaces and raw host protocols remain private.
6. Lab networking restricts access to the challenge's explicitly authorized targets and services.
7. The participant uses the tools inside the remote browser session.
8. The participant submits required artifacts through the approved submission service.
9. The platform records session lifecycle events and then resets or destroys the workspace according to the challenge policy.

The initial lab proof of concept should be one Ubuntu workspace with a small, approved tool set. Additional Windows, Kali, forensic, SIEM, or multi-VM profiles should be added only with working images, validation, resource limits, reset procedures, and documented ownership.

### 5.8 Offensive-tool and brute-force lab controls

Hydra, password-auditing tools, penetration-testing utilities, and similar tools may be included when they support a legitimate learning objective. They must run only inside an explicitly authorized, isolated laboratory with synthetic or disposable accounts and targets.

Required controls include:

- Only lab-assigned target addresses/hostnames are reachable from the exercise network.
- Deny-by-default egress; no route from offensive workspaces to arbitrary public or third-party targets.
- Disposable credentials and synthetic datasets.
- Per-session resource, time, concurrency, and rate limits appropriate to the exercise.
- No participant-supplied arbitrary public target selection.
- Workspace reset and credential rotation between sessions.
- Auditable session creation, start/stop, and reset events without logging secrets.
- Clear rules of engagement, stop conditions, and scope display before launch.
- No privileged host access, host Docker socket exposure, or uncontrolled nested container privileges to participants.

A challenge that cannot enforce its declared safety boundary must not be published as an operational lab.

## 6. Automated case generation and browser updates

The platform will separate **candidate generation** from **approved publication**.

### 6.1 Case lifecycle automation

The target pipeline is:

1. Scheduler selects an eligible scenario template and deterministic generation inputs.
2. Case generator creates a synthetic case candidate, metadata, evidence, and provenance record.
3. Validators check schema, package structure, evidence hashes, references, dependencies, safety declarations, and duplicate identifiers.
4. Reference-solution tests run using protected maintainer materials in a protected execution context.
5. Quality checks inspect scenario consistency, difficulty, expected artifacts, and learner instructions.
6. Candidate is placed in a draft/review queue if any approval gate remains incomplete.
7. Authorized maintainer approval changes its release eligibility.
8. Publication pipeline publishes the approved version and regenerates the public catalog.
9. Website deployment refreshes the browser catalog; no individual page needs to be manually coded.
10. Failure, rollback, and deprecation status are visible to maintainers and must not leave a broken challenge advertised as active.

Daily generation may create a candidate when configured, but daily publication is not guaranteed. The system must not publish an unapproved or unvalidated case simply to meet a calendar schedule.

### 6.2 Automation placement

GitHub Actions will be used for repository CI, schema/package validation, frontend build/test, deployment, and controlled publication workflows. A scheduled GitHub Actions workflow may initiate low-risk candidate generation after the generation process is reproducible and tested.

Long-running, resource-intensive, participant-specific, or secret-bearing work should run in a separately controlled backend/worker environment rather than assuming a GitHub-hosted CI runner is a persistent case-management server.

The initial catalog can be a generated static JSON artifact deployed with the frontend. This allows a public catalog to update automatically when a validated challenge is approved and published, without requiring a backend for the public discovery view. Authenticated progress and private submissions remain backend capabilities.

## 7. Data and security boundaries

The platform will maintain separate trust zones:

| Zone | Contents | Exposure rule |
|---|---|---|
| Public source repository | Frontend source, public challenge instructions, approved public evidence, public schemas, validators, non-sensitive documentation | Public only after license, safety, and answer-leak review |
| Public web application | Approved catalog, challenge pages, public learning content, public tool documentation links | No secrets, answer keys, private scores, or private submissions |
| Protected maintainer area | Reference solutions, hidden tests, generation secrets, publication approval data | Access-controlled; never bundled into public builds |
| Participant service | Accounts/pseudonymous IDs, submissions, scores, progress, review notes | Authenticated and authorized; private by default |
| Laboratory network | Ephemeral workspaces, synthetic targets, challenge services, session data | Isolated, restricted, logged, resettable |
| CI/CD environment | Build artifacts, test results, protected deployment credentials | Least-privilege tokens, protected environments, reviewed workflows |

Security requirements:

- Server-side authorization for all private operations.
- Short-lived, scoped lab-session credentials.
- No direct browser access to lab management or host control interfaces.
- Strict network isolation and deny-by-default egress for offensive labs.
- No secrets in Git, public Actions logs, public artifacts, or challenge metadata.
- No public submission via GitHub Issues or public pull requests.
- Dependency pinning and vulnerability review for release builds.
- Audit events for approvals, publication, lab lifecycle, score changes, and manual-review decisions.
- Data retention and deletion rules for participant submissions and lab artifacts.
- Protected reference solutions and hidden tests stored outside public source paths.

## 8. Hosting and deployment strategy

The architecture will be delivered in stages.

### Stage A — Public browser demonstrator

A static frontend and generated public catalog may be hosted on GitHub Pages or another static hosting service. GitHub Pages does not execute server-side Python, so it cannot host the FastAPI backend, persistent participant database, private submission service, or lab broker. Those components require a separate runtime service.

Stage A must provide real navigation, metadata-driven challenge discovery, challenge detail pages, learning-content rendering, tool registry display, and honest lab availability states. It may use BLUE-NET-001 as a read-only demonstration case. It must not imply remote labs or participant scoring work until connected services exist.

### Stage B — Backend-backed participant services

Deploy the API, PostgreSQL, private artifact storage, identity integration, scoring/submission workflows, and audit records. Choose hosting only after security, budget, backup, scaling, and data-retention requirements are reviewed.

### Stage C — Isolated laboratory service

Deploy and validate Kasm or the selected alternative on suitable dedicated infrastructure. Add one Ubuntu workspace profile, then test authenticated launch, network isolation, session termination, reset, and artifact handoff before adding more profiles.

### Stage D — Automated case production and publication

Activate candidate generation, protected reference testing, approval, duplicate prevention, automatic catalog generation, and deployment. Start with manual approval; only consider scheduled automatic publication after the release-readiness criteria are demonstrably met.

## 9. Git and repository workflow

GitHub Desktop is the normal contributor workflow for this project:

1. Clone the repository once into a stable local development directory.
2. Create a feature branch for a logical change when the workflow is ready for branch-based reviews; until then, keep commits small and descriptive on the configured development branch.
3. Make changes in the local clone, not in an extracted ZIP backup.
4. Run targeted tests and the full applicable test suite.
5. Review the GitHub Desktop Changes list; do not commit `.venv`, local lab state, private submissions, generated secrets, or private reference answers.
6. Commit with a descriptive message and push to GitHub.
7. Let CI validate the pushed commit and deploy only through the approved workflow.

The current `.venv` is local development state and must remain ignored by Git. The old Downloads extraction remains a backup until the new clone is verified and backed up.

## 10. Implementation phases and exit criteria

### Phase A — Architecture and repository foundation

Deliver:
- This ADR recorded in `documentation/architecture/`.
- Frontend/backend/lab boundaries and public/private data rules.
- Local GitHub Desktop workflow and development environment.

Exit: ADR is committed; the new clone remains cleanly testable.

### Phase B — Clickable browser shell and dynamic catalog

Deliver:
- React/TypeScript frontend with accessible navigation.
- Division landing pages and challenge catalog.
- Search and filters for difficulty, prerequisites, tools, operating systems, and execution type.
- Challenge detail page rendered from BLUE-NET-001 metadata and files.
- Tool registry cards with real documentation links and honest launch status.
- Build/test workflow and static deployment proof of concept.

Exit: A participant can open the website, navigate divisions, filter challenges, open BLUE-NET-001, and read its content without manually navigating the Git repository.

### Phase C — Learning experience and metadata evolution

Deliver:
- Versioned learning-content contract or backward-compatible schema extension.
- Beginner/intermediate/advanced/expert instruction components.
- Contextual hints, checkpoints, prerequisites, and knowledge checks.
- Accessibility and responsive UI tests.

Exit: At least one challenge demonstrates the four difficulty-specific instruction modes without exposing protected answers or changing scoring rules unexpectedly.

### Phase D — Participant backend

Deliver:
- Identity or pseudonymous participant model.
- Challenge session and progress records.
- Private artifact submission service.
- Automated assessment interface and manual-review queue.
- Audit and retention policy.

Exit: A test participant can submit a challenge artifact privately and receive a correctly versioned validation result without exposing the submission publicly.

### Phase E — Browser laboratory proof of concept

Deliver:
- Kasm/alternative deployment decision based on a working proof of concept.
- One prepared Ubuntu workspace.
- Browser launch from a challenge page.
- Approved tools installed and versioned.
- Scoped synthetic target and network isolation.
- Session reset and artifact handoff.

Exit: An authorized test participant can launch the lab in a browser, execute the approved challenge task against only the synthetic lab target, submit output, and have the workspace reset.

### Phase F — Case generation and automatic catalog refresh

Deliver:
- Reproducible synthetic case generator.
- Evidence provenance and hash generation.
- Duplicate prevention and lifecycle state machine.
- Validation and protected reference testing.
- Approval queue and controlled release workflow.
- Generated catalog and automated website deployment.

Exit: An approved new case is published and becomes discoverable in the browser catalog without manually creating a unique page. Failed or unapproved candidates remain unpublished.

### Phase G — Expansion

Deliver:
- Additional Linux and Windows workspace profiles.
- Red Team, Blue Team, Purple Team, forensics, intelligence, vulnerability, cryptography, analytics, engineering, and specialized operational coverage.
- Multi-host enterprise scenarios only when lab capacity and isolation are validated.

Exit: Each new division or profile has a functioning challenge, technical tests, documentation, resource/cleanup rules, and maintenance ownership.

## 11. Acceptance criteria for the browser-first direction

The browser-first architecture is not considered implemented merely because a frontend folder or mockup exists. Acceptance requires demonstrated behavior:

- [ ] Website loads from its published URL over HTTPS.
- [ ] Operational divisions are clickable and lead to useful filtered content.
- [ ] Catalog entries are generated from validated challenge metadata.
- [ ] Difficulty, prerequisite, tool, and environment filters function.
- [ ] Challenge pages are data-driven and render the selected challenge's actual instructions and requirements.
- [ ] Beginner through Expert instruction modes differ meaningfully and are tested.
- [ ] Tool cards perform real declared actions or clearly state why unavailable.
- [ ] Browser lab launch is authenticated, scoped, and tested before being advertised.
- [ ] Offensive tools can reach only assigned isolated lab targets.
- [ ] Participant submissions are private and version-bound.
- [ ] Automated scoring checks only what they can reliably observe; human review is used for analytical judgment.
- [ ] New approved challenges update the browser catalog through the publication pipeline.
- [ ] Protected answers and submissions are absent from public repository content and build artifacts.
- [ ] Failed builds, broken challenges, and unavailable labs are visibly reported rather than silently advertised as working.

## 12. Consequences and trade-offs

### Benefits

- Participants get a consistent browser-based entry point rather than manually navigating repository folders.
- New challenges can appear through a generated catalog without bespoke page development.
- Prepared workspaces reduce participant installation friction and improve reproducibility.
- Isolated labs provide a safer place to teach penetration testing, Hydra, password auditing, and related tools.
- Difficulty-aware teaching makes the same platform useful to beginners and experienced practitioners.
- The current Python validator remains reusable and becomes part of the publication quality gate.

### Costs and limitations

- A static website alone cannot provide private submissions, user accounts, persistent scoring, or remote labs.
- A backend, database, artifact storage, hosting, identity controls, and ongoing maintenance will be required for the full service.
- Browser-delivered desktops require dedicated infrastructure, resource limits, session management, and network isolation.
- Remote labs increase operational and security complexity and may introduce hosting costs.
- Automated case generation requires quality assurance and approval; generation is not synonymous with publication.
- Tool versions, licenses, and workspace images require maintenance and regression testing.

These costs are accepted because they are necessary to deliver the intended platform. Implementation remains phased so that each cost is justified by a tested capability.

## 13. References

### Governing project requirements

- `Project_Blueprint.md` Version 1.0, especially §§1.4–1.5 (scope and principles), §§3 and 10 (operating environments and labs), §§6–8 (challenge lifecycle, participant workflow, metadata), §§11–12 (assessment and QA), §14 (security and authorization), §15 (GitHub and automation), §§18–21 (repository structure, roadmap, acceptance, and change control).
- Repository: https://github.com/DRA3V50/Adversarial-OPSEC

### Technical references consulted for this decision

- Kasm Workspaces user guide: https://docs.kasm.com/docs/develop/tutorials/user-guide/
- Kasm Workspaces Linux workspace overview: https://docs.kasm.com/docs/develop/how-to/workspaces-sessions/server-workspace/linux/
- Kasm Workspaces system requirements: https://docs.kasm.com/docs/develop/explanations/system-requirements
- Apache Guacamole overview: https://guacamole.apache.org/
- Apache Guacamole architecture manual: https://guacamole.apache.org/doc/gug/guacamole-architecture.html
- GitHub Pages site creation and server-side language limitation: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- GitHub Actions workflow syntax and scheduled workflow behavior: https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax

---

## 14. Implementation status record

At the date of this ADR:

- The Version 1.0 blueprint is present in the public repository.
- The Python validation framework is committed and its 24-test suite has passed in the user's new Windows development clone.
- BLUE-NET-001 package validation and evidence verification have passed in that clone.
- Wireshark 4.2.2 was used in the user's Ubuntu/WSL environment for initial packet-capture analysis.
- The browser portal, backend participant services, lab broker, automated case-generation pipeline, and browser-based tool launching are **not yet implemented**.

This ADR is an implementation decision and plan. It is not evidence that any future component has already been deployed or tested.
