/**
 * Original Adversarial-OPSEC learning guidance.
 * This content is authored for this platform and is not a copy of vendor manuals.
 * Third-party applications remain separately maintained software; this repository
 * does not bundle their source code or link to their GitHub repositories.
 */
import type { ToolRegistryEntry } from './toolRegistry';

export interface AopsecToolGuide {
  title: string;
  overview: string;
  objectives: string[];
  prerequisites: string[];
  workflow: string[];
  evidence: string[];
  exercise: string;
  safetyBoundary: string;
}

interface GuideProfile {
  overview: string;
  objectives: string[];
  prerequisites: string[];
  workflow: string[];
  evidence: string[];
  exercise: string;
}

const GUIDE_PROFILES: Record<string, GuideProfile> = {
  "information-gathering": {
    "overview": "Use this application to organize information about an explicitly assigned fictional asset set or supplied dataset. AOPSEC exercises focus on scope discipline, evidence quality, and reproducible collection.",
    "objectives": [
      "Translate the exercise scope into an explicit allow-list.",
      "Distinguish directly observed data from inferred relationships.",
      "Record source, timestamp, collection method, and confidence for each finding."
    ],
    "prerequisites": [
      "An AOPSEC challenge scope sheet or supplied offline dataset.",
      "A clean workspace and a place to record collection timestamps.",
      "Explicit confirmation that every queried asset is in scope."
    ],
    "workflow": [
      "Read the assigned scope and exclusions before collecting anything.",
      "Load only the fictional targets or supplied data assigned to the exercise.",
      "Review results for duplicates, stale data, and unsupported assumptions.",
      "Save a concise inventory with source references and confidence notes."
    ],
    "evidence": [
      "Scope identifier and collection time.",
      "Normalized asset or observation list.",
      "Source references and analyst confidence.",
      "Any excluded or unresolved results."
    ],
    "exercise": "Build a small, evidence-backed inventory from the supplied fictional organization dataset. Do not query real organizations or unassigned domains."
  },
  "vulnerability-analysis": {
    "overview": "Use this application to assess a challenge-owned, intentionally vulnerable service and translate observations into prioritized remediation guidance.",
    "objectives": [
      "Confirm the assigned target and permitted test window.",
      "Differentiate scanner output from a manually validated finding.",
      "Explain severity, exposure, evidence, and remediation without overstating impact."
    ],
    "prerequisites": [
      "An AOPSEC-provided disposable target or offline scan result.",
      "A written allow-list and test window.",
      "A remediation note template."
    ],
    "workflow": [
      "Verify the target identifier against the challenge allow-list.",
      "Begin with the challenge-prescribed non-destructive assessment profile.",
      "Review candidate findings and validate only through the approved lab procedure.",
      "Record affected component, evidence, severity rationale, and remediation."
    ],
    "evidence": [
      "Target and lab session identifier.",
      "Assessment profile and timestamp.",
      "Finding identifiers and supporting observations.",
      "False-positive notes and remediation priorities."
    ],
    "exercise": "Review a supplied synthetic vulnerability report and prioritize findings for a fictional lab host. No scanning outside the assigned lab is permitted."
  },
  "web-application-analysis": {
    "overview": "Use this application to understand request/response behavior and evaluate a purpose-built training application. AOPSEC material emphasizes controlled testing, reproducibility, and clear evidence.",
    "objectives": [
      "Map the assigned application surface from the exercise materials.",
      "Inspect requests, responses, session behavior, and security controls.",
      "Document reproducible observations and practical defensive recommendations."
    ],
    "prerequisites": [
      "An intentionally vulnerable AOPSEC web application or supplied HTTP capture.",
      "A disposable test account if the scenario requires authentication.",
      "The challenge-defined test cases and exclusions."
    ],
    "workflow": [
      "Confirm the application hostname belongs to the assigned lab.",
      "Review baseline pages and normal request/response behavior.",
      "Perform only the challenge-authorized test cases.",
      "Preserve sanitized requests, responses, and findings; recommend mitigations."
    ],
    "evidence": [
      "Lab application identifier and build.",
      "Sanitized request/response pairs.",
      "Reproduction conditions and observed behavior.",
      "Recommended control and retest criteria."
    ],
    "exercise": "Analyze a provided request/response set from a fictional training application and identify control weaknesses without testing public websites."
  },
  "database-assessment": {
    "overview": "Use this application to inspect a synthetic database environment, focusing on configuration, access boundaries, auditability, and data minimization.",
    "objectives": [
      "Identify the supplied database engine and schema context.",
      "Review roles, privileges, and configuration evidence.",
      "Explain the risk and a least-privilege remediation."
    ],
    "prerequisites": [
      "A disposable AOPSEC training database or supplied configuration export.",
      "Synthetic records only.",
      "Read-only access unless the challenge expressly defines a reversible change."
    ],
    "workflow": [
      "Verify the database instance is the challenge-owned target.",
      "Review schema and configuration artifacts using the assigned read-only method.",
      "Compare observed permissions with the exercise expected role model.",
      "Document excessive privileges or insecure settings and their remediation."
    ],
    "evidence": [
      "Database and lab instance identifier.",
      "Sanitized schema/configuration observations.",
      "Role and privilege comparison.",
      "Remediation recommendation."
    ],
    "exercise": "Assess a supplied synthetic role-and-permission export. Do not connect to production or third-party databases."
  },
  "password-security": {
    "overview": "Use this application to study password strength and authentication resilience using synthetic hashes and disposable lab accounts only.",
    "objectives": [
      "Recognize the distinction between online authentication testing and offline hash auditing.",
      "Understand how password policy, rate limits, and MFA affect risk.",
      "Report results without exposing reusable credentials."
    ],
    "prerequisites": [
      "AOPSEC-provided synthetic hashes or a disposable lab service.",
      "Explicit authorization for the exact lab target.",
      "Defined rate, time, and resource limits."
    ],
    "workflow": [
      "Confirm that the account or hash set was generated for the current exercise.",
      "Select only the challenge-authorized audit mode and resource limits.",
      "Observe the lab lockout, rate-limit, and monitoring controls.",
      "Record aggregate results and defensive recommendations; do not retain recovered secrets."
    ],
    "evidence": [
      "Synthetic dataset identifier and hash type where applicable.",
      "Configured safety limits and session identifier.",
      "Aggregate results and policy observations.",
      "Recommendations for MFA, rate limiting, and credential hygiene."
    ],
    "exercise": "Compare the strength of supplied synthetic password hashes and evaluate authentication safeguards in the isolated lab. Never test real accounts."
  },
  "wireless-security": {
    "overview": "Use this application to study wireless protocol behavior and configuration with supplied captures, simulated access points, or dedicated isolated RF equipment.",
    "objectives": [
      "Identify the provided wireless dataset or lab radio.",
      "Interpret relevant protocol and configuration observations.",
      "Recommend secure wireless configuration changes."
    ],
    "prerequisites": [
      "A supplied wireless capture or dedicated AOPSEC lab access point.",
      "Compatible lab radio only when hardware exercises are explicitly assigned.",
      "Confirmation that no nearby or third-party network is in scope."
    ],
    "workflow": [
      "Start with the supplied offline capture when available.",
      "If hardware is required, verify the isolated test network and designated equipment.",
      "Perform only the exercise-defined observations or configuration checks.",
      "Record protocol findings and defensive configuration recommendations."
    ],
    "evidence": [
      "Capture or lab AP identifier.",
      "Tool version and radio/interface details when relevant.",
      "Sanitized protocol observations.",
      "Configuration findings and remediation."
    ],
    "exercise": "Analyze a provided wireless capture and explain its security properties. Do not interact with nearby networks."
  },
  "reverse-engineering": {
    "overview": "Use this application to inspect challenge-provided binaries, firmware samples, and file structures in a non-routed analysis environment.",
    "objectives": [
      "Verify sample identity and integrity before analysis.",
      "Identify file structure, imports, strings, and relevant program behavior.",
      "Separate static observations from conclusions that would require dynamic analysis."
    ],
    "prerequisites": [
      "A challenge-provided sample with a recorded hash.",
      "A disposable, non-routed analysis workspace.",
      "A rule prohibiting execution of unknown samples on the host."
    ],
    "workflow": [
      "Verify the sample hash and record its provenance.",
      "Begin with file-type and static structure inspection.",
      "Document relevant functions, strings, metadata, or embedded objects.",
      "Use dynamic analysis only if the challenge explicitly provides an isolated workflow."
    ],
    "evidence": [
      "Sample filename, size, and SHA-256.",
      "Analysis environment and tool version.",
      "Annotated static observations.",
      "Limitations and confidence statement."
    ],
    "exercise": "Inspect a benign AOPSEC sample and produce a short structural analysis. Do not execute unknown files on the host operating system."
  },
  "exploitation": {
    "overview": "Use this application to understand vulnerability validation against disposable, intentionally vulnerable AOPSEC targets. The learning objective is to prove and explain a lab finding while minimizing impact.",
    "objectives": [
      "Identify the exact vulnerable component in the supplied target.",
      "Understand preconditions and exploitability in the controlled scenario.",
      "Record minimal proof and a clear remediation path."
    ],
    "prerequisites": [
      "A dedicated disposable target created for the challenge.",
      "An explicit target allow-list and isolated network.",
      "A reset procedure and session logging."
    ],
    "workflow": [
      "Verify the lab session and assigned target before testing.",
      "Review the challenge vulnerability description and expected conditions.",
      "Execute only the approved proof-of-concept step supplied by the lab.",
      "Capture minimal evidence, stop after proof, and reset the target."
    ],
    "evidence": [
      "Target image/version and session identifier.",
      "Vulnerability identifier and preconditions.",
      "Minimal proof output and timestamp.",
      "Impact limitations and remediation."
    ],
    "exercise": "Validate a deliberately vulnerable local training service using the challenge-provided procedure. No public or third-party target is permitted."
  },
  "sniffing-spoofing-phishing": {
    "overview": "Use this application to analyze supplied network captures and synthetic traffic. Any spoofing or phishing content is restricted to controlled simulations and must not reach real users or networks.",
    "objectives": [
      "Identify protocol conversations and relevant packet fields.",
      "Correlate network observations with the challenge timeline.",
      "Recognize spoofing or phishing indicators in supplied synthetic artifacts."
    ],
    "prerequisites": [
      "AOPSEC-provided PCAP, synthetic traffic, or an explicitly isolated simulation.",
      "A defined observation window and evidence handling procedure.",
      "No external traffic generation or delivery."
    ],
    "workflow": [
      "Verify the capture file and its hash.",
      "Apply challenge-defined filters and isolate relevant conversations.",
      "Correlate timestamps, addresses, ports, and application-layer evidence.",
      "Document observations separately from assumptions about intent."
    ],
    "evidence": [
      "Capture hash and packet references.",
      "Relevant timestamps, endpoints, and protocol fields.",
      "Sanitized payload excerpts where permitted.",
      "Correlation notes and limitations."
    ],
    "exercise": "Analyze an offline capture supplied by a challenge. Phishing simulations use fictional recipients and never collect real credentials."
  },
  "post-exploitation": {
    "overview": "Use this application to assess identity relationships, privilege boundaries, and system configuration in a synthetic domain or disposable lab after an authorized exercise.",
    "objectives": [
      "Understand the lab identity and trust model.",
      "Identify excessive privileges or risky relationships from synthetic data.",
      "Recommend containment and hardening without establishing persistence."
    ],
    "prerequisites": [
      "A synthetic directory export or disposable lab domain.",
      "Temporary challenge identities.",
      "A documented reset and teardown procedure."
    ],
    "workflow": [
      "Confirm the domain and identity dataset belongs to the current challenge.",
      "Inspect supplied relationships and configuration evidence.",
      "Map only the challenge-defined privilege paths.",
      "Record defensive implications and remove temporary lab artifacts during reset."
    ],
    "evidence": [
      "Synthetic domain/session identifier.",
      "Sanitized relationship or configuration findings.",
      "Privilege boundary observations.",
      "Containment and hardening recommendations."
    ],
    "exercise": "Review a synthetic identity graph and identify excessive privileges. Do not use real organizational identities or attempt persistence."
  },
  "digital-forensics": {
    "overview": "Use this application to preserve and examine challenge-provided disk, memory, and file-system evidence while maintaining reproducibility and chain of custody.",
    "objectives": [
      "Verify evidence identity and integrity.",
      "Use read-only working copies for analysis.",
      "Document artifacts, timeline decisions, and alternative explanations."
    ],
    "prerequisites": [
      "Challenge-provided forensic image or event dataset.",
      "Recorded original hash and evidence identifier.",
      "A read-only or disposable working copy."
    ],
    "workflow": [
      "Record the evidence identifier, source, size, and hash.",
      "Create or use the challenge-approved working copy.",
      "Perform the assigned examination and record artifact references.",
      "Re-check integrity where applicable and produce a defensible timeline/report."
    ],
    "evidence": [
      "Original and working-copy hashes.",
      "Tool version and examination notes.",
      "Artifact paths, offsets, or timestamps.",
      "Chain-of-custody and limitation notes."
    ],
    "exercise": "Examine a synthetic forensic image without changing the original evidence. Preserve hashes and cite artifacts in the final report."
  },
  "social-engineering": {
    "overview": "Use this application to study human-security risks through fictional scenarios, awareness exercises, and simulations involving consenting test participants only.",
    "objectives": [
      "Identify the persuasion or impersonation indicators in a scenario.",
      "Evaluate reporting and verification controls.",
      "Measure awareness outcomes without collecting real passwords or sensitive data."
    ],
    "prerequisites": [
      "A fictional scenario or approved test-recipient list.",
      "Documented consent and simulation boundaries.",
      "Credential capture and external delivery disabled."
    ],
    "workflow": [
      "Review the scenario, audience consent, and simulation restrictions.",
      "Use only the supplied fictional content and approved test recipients.",
      "Observe only permitted training metrics.",
      "Debrief participants and document control improvements."
    ],
    "evidence": [
      "Scenario identifier and consent scope.",
      "Sanitized simulation events.",
      "Awareness outcomes without secrets.",
      "Recommended verification and reporting controls."
    ],
    "exercise": "Review a fictional social-engineering scenario and design a safe awareness response. No unsolicited messages or credential harvesting."
  },
  "system-services": {
    "overview": "Use this application to inspect and harden operating-system services on disposable AOPSEC virtual machines or containers.",
    "objectives": [
      "Identify service purpose, state, exposure, and dependencies.",
      "Compare configuration with a defined baseline.",
      "Apply reversible hardening changes and verify their effect."
    ],
    "prerequisites": [
      "A disposable lab VM/container or supplied configuration snapshot.",
      "A baseline configuration and recovery snapshot.",
      "Lab-only accounts and network access."
    ],
    "workflow": [
      "Record the system image and service baseline.",
      "Inspect enabled services and relevant configuration.",
      "Apply only the challenge-authorized configuration changes.",
      "Verify expected behavior and restore the lab snapshot if required."
    ],
    "evidence": [
      "Image/version and baseline reference.",
      "Service status and configuration observations.",
      "Change record and verification result.",
      "Rollback or reset confirmation."
    ],
    "exercise": "Review a fictional Linux service baseline and recommend hardening actions. Apply changes only inside the assigned disposable VM."
  },
  "security-analytics-reporting": {
    "overview": "Use this application to investigate synthetic telemetry, correlate events, and communicate findings through reproducible queries and visual analysis.",
    "objectives": [
      "Identify relevant data sources and field semantics.",
      "Build a repeatable event correlation or detection hypothesis.",
      "Communicate findings, false positives, and confidence clearly."
    ],
    "prerequisites": [
      "AOPSEC synthetic logs or approved lab telemetry.",
      "A documented time range and field dictionary.",
      "A saved query or analysis notebook."
    ],
    "workflow": [
      "Load only the challenge dataset into the assigned workspace.",
      "Validate timestamps, field names, and data completeness.",
      "Build a query or visualization to answer the exercise question.",
      "Record the query logic, result references, false positives, and next steps."
    ],
    "evidence": [
      "Dataset and time-window identifiers.",
      "Saved query or analysis steps.",
      "Result counts and representative event references.",
      "Interpretation, confidence, and limitations."
    ],
    "exercise": "Correlate synthetic authentication and endpoint events and prepare an evidence-backed analyst summary."
  }
};

export function buildAopsecToolGuide(tool: ToolRegistryEntry): AopsecToolGuide {
  const profile = GUIDE_PROFILES[tool.categoryId];
  if (!profile) {
    return {
      title: `${tool.name} — Adversarial-OPSEC guide`,
      overview: tool.purpose,
      objectives: ['Confirm the assigned scope.', 'Use only challenge-provided data or an explicitly authorized lab.', 'Record reproducible observations.'],
      prerequisites: ['Read the challenge scope and safety requirements.'],
      workflow: ['Verify the lab and tool status.', 'Use only the challenge-authorized workflow.', 'Preserve output and record limitations.'],
      evidence: ['Challenge identifier.', 'Tool/version and session details.', 'Sanitized findings and confidence notes.'],
      exercise: 'Complete the activity using only the assigned AOPSEC lab resources.',
      safetyBoundary: tool.safetyBoundary,
    };
  }

  return {
    title: `${tool.name} — Adversarial-OPSEC learning guide`,
    overview: `${tool.purpose} ${profile.overview}`,
    objectives: profile.objectives,
    prerequisites: profile.prerequisites,
    workflow: profile.workflow,
    evidence: profile.evidence,
    exercise: profile.exercise,
    safetyBoundary: tool.safetyBoundary,
  };
}
