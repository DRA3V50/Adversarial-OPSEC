# Adversarial-OPSEC Browser Portal — Stage A

This folder contains the first React + TypeScript + Vite browser demonstrator required by ADR-001.

## Current capabilities

- Responsive browser dashboard.
- Clickable operational-division navigation covering all 14 Version 1.0 divisions.
- Search and filters for challenge difficulty, tools, and operating environment.
- Challenge detail pages generated from the public catalog.
- Scenario, execution, and submission instruction rendering from challenge package Markdown.
- Public evidence and template links.
- Tool documentation links driven by a small allowlisted registry.
- Explicit draft labels and honest laboratory/backend availability states.
- Adaptive-guidance profile preview for Beginner, Intermediate, Advanced, and Expert.

## Explicit limitations

This is a public, read-only browser demonstrator. It does not yet provide participant accounts, persistent progress, private submissions, automated grading of participant work, a remote workspace broker, or desktop application launching. The Laboratories page describes the target design and shows that the service is not deployed. No button claims to start a lab when no lab service exists.

BLUE-NET-001 is included as an allowlisted **draft demonstration**. It is not represented as an approved or published challenge.

## Requirements

- Node.js 22.12 or later (Vite 8 requirement; Node 22 LTS is recommended).
- npm.
- Python 3.11 or later and the Adversarial-OPSEC project dependency `jsonschema` for rebuilding the catalog.

## First-time setup on Windows PowerShell

From the repository root:

```powershell
node --version
npm --version
py -3.14 --version
```

Then enter the web folder and install frontend dependencies:

```powershell
Set-Location .\web
npm install
```

Generate the public catalog from challenge metadata (run from `web`):

```powershell
py -3.14 ..\scripts\build_public_catalog.py
```

Start the local development server:

```powershell
npm run dev
```

Vite prints a local URL, usually `http://127.0.0.1:5173/`. Open that address in a browser. Stop the server with `Ctrl+C` in the PowerShell window.

## First-time setup on Ubuntu/Linux

From the repository root:

```bash
node --version
npm --version
python3 --version
```

Then:

```bash
cd web
npm install
python3 ../scripts/build_public_catalog.py
npm run dev
```

Open the local URL printed by Vite. Stop with `Ctrl+C`.

## Rebuild after adding or updating a challenge

1. Update the challenge package and its `meta.json` under `challenges/`.
2. Set the challenge lifecycle status appropriately. Only `approved` and `published` challenges enter the normal public catalog. `BLUE-NET-001` is the only draft allowlisted as a demonstration.
3. Run the catalog builder from `web`:
   - Windows: `py -3.14 ..\scripts\build_public_catalog.py`
   - Ubuntu/Linux: `python3 ../scripts/build_public_catalog.py`
4. Review `web/public/catalog/challenges.json`.
5. Run `npm run build` and inspect the result before committing.

The generator validates eligible challenge metadata against `schemas/challenge.schema.json` and deliberately omits scoring criteria, automated verification targets, and reference-solution material from the browser catalog.

## Production build

From `web`:

```bash
npm run build
```

The static site is written to `web/dist/`. This first increment is not yet deployed. GitHub Pages deployment, backend APIs, private submission services, and laboratory provisioning are separate milestones and must not be advertised as available until implemented and tested.
