# Adversarial-OPSEC Tool Library — Provenance and Documentation Policy

## Ownership boundaries

Adversarial-OPSEC owns this platform's user interface, registry metadata, learning guides, assessment content, challenge scenarios, lab orchestration, and integration code. These materials must be written and maintained as original AOPSEC work.

Applications listed in the Tool Library are separately maintained third-party software unless an entry is explicitly marked as an AOPSEC-developed component. Listing an application does not transfer ownership of that software to AOPSEC and does not mean its source code is bundled or redistributed.

## Documentation policy

The participant-facing Tool Library must not link to third-party GitHub accounts or repositories. It must not present third-party README files, wikis, or manuals as AOPSEC documentation. Tool profiles open original AOPSEC-authored learning guidance maintained in this repository.

This policy does not prohibit accurate plain-text identification of an application's publisher or license where needed for attribution and compliance. It prohibits using external repository links as the participant's documentation experience.

## Installation and licensing

No application may be represented as installed, launchable, or verified until its exact version, installation source, license, dependencies, operating-system compatibility, and lab integration have been checked. License and redistribution terms must be reviewed before any application is packaged into a workspace image.

## Safety and laboratory scope

Offensive, password, wireless, exploitation, post-exploitation, and social-engineering applications may only be enabled in explicitly authorized, isolated AOPSEC labs with synthetic or disposable targets, restricted egress, session limits, logging, and reset controls. A catalog entry alone does not grant execution capability.

## Release checks

Before a Tool Library release, verify that:

1. The registry contains the approved AOPSEC tool categories and entries.
2. The registry contains no third-party documentation URLs or GitHub repository links.
3. Every tool profile opens AOPSEC-authored guidance.
4. Third-party application provenance and licensing are clearly distinguished from AOPSEC-authored materials.
5. No tool is described as installed, detected, or launchable without a tested integration.
6. Relevant tests and the production build pass.
