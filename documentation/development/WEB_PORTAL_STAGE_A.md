# Browser Portal Stage A — Developer Notes

## Purpose

Stage A implements the first browser demonstrator described in ADR-001. It is a metadata-driven static frontend, not the production participant platform.

## Files

- `web/`: React + TypeScript + Vite frontend.
- `web/public/catalog/challenges.json`: generated public catalog consumed by the frontend.
- `scripts/build_public_catalog.py`: validates eligible metadata and builds the public catalog.

## Public catalog rules

The generator:

1. Reads `schemas/challenge.schema.json`.
2. Scans `challenges/*/meta.json`.
3. Includes `approved` and `published` challenges.
4. Allows `BLUE-NET-001` as an explicitly identified draft demonstration only.
5. Excludes all other draft, technical-testing, QA-review, deprecated, and retired entries.
6. Copies only public display fields, public challenge instructions, public evidence references, and declared submissions.
7. Excludes scoring criteria and verification internals from the generated catalog.
8. Rejects unsafe or missing declared evidence paths and unsafe document paths.

The catalog is static. It updates when the generator runs and the resulting catalog is built/deployed. Automatic scheduled generation, approval workflows, and automatic website deployment are not implemented in Stage A.

## Tool-access behavior

The tool registry currently contains only Wireshark and TShark because those are the tools declared by BLUE-NET-001. The available actions open official documentation. The frontend does not claim to detect installed desktop tools or launch them. Browser-based remote workspaces require the later laboratory service milestone.

## Security boundaries

- The public catalog does not include scoring rubrics, answer keys, private participant submissions, or hidden reference data.
- Markdown challenge content is rendered as text-derived React elements, not injected as raw HTML.
- Evidence URLs are constructed from validated challenge IDs and repository-relative paths.
- The public frontend cannot execute arbitrary shell commands.
- No backend, user data store, or lab management API is embedded in the static application.

## Stage A acceptance criteria

- Dashboard loads its catalog from `public/catalog/challenges.json`.
- All 14 operational divisions are navigable.
- Challenge search and filters operate on catalog data.
- Challenge details render from catalog data without challenge-specific hard-coded frontend pages.
- Draft demonstrations are visibly labelled and cannot be mistaken for published challenges.
- Evidence and documentation links open real repository/project resources.
- Laboratory launch is clearly unavailable until a secure lab broker is implemented.
- Responsive layout remains usable at desktop and mobile viewport widths.
