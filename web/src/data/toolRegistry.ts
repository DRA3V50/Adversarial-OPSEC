/**
 * Adversarial-OPSEC central tool registry — first catalog increment.
 *
 * This file describes tools and their intended uses. It does NOT install,
 * launch, or verify any application. All entries remain documentation-only
 * until a separately tested adapter or isolated workspace is implemented.
 * Never add arbitrary shell commands, executable paths, or user-controlled
 * URLs to registry records.
 */

export type ToolAccessMode =
  | 'local-desktop'
  | 'local-cli'
  | 'browser'
  | 'remote-workspace'
  | 'local-service';

export type ToolLaunchState =
  | 'documentation-only'
  | 'workspace-not-connected';

export interface ToolCategory {
  id: string;
  name: string;
  description: string;
  safetyBoundary: string;
}

export interface ToolRegistryEntry {
  id: string;
  name: string;
  categoryId: string;
  purpose: string;
  softwareOrigin: 'separately-maintained-application';
  accessMode: ToolAccessMode;
  launchState: ToolLaunchState;
  supportedOperatingSystems: string[];
  licenseNote: string;
  proposedWorkspaceProfile: string;
  safetyBoundary: string;
  integrationStatus: 'catalog-only';
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'information-gathering',
    name: 'Information Gathering',
    description: 'Authorized asset discovery, reconnaissance, and collection of public or lab-scoped information.',
    safetyBoundary: 'Use only approved public-data exercises or explicitly assigned lab assets. Do not enumerate third-party targets without authorization.',
  },
  {
    id: 'vulnerability-analysis',
    name: 'Vulnerability Analysis',
    description: 'Identify, validate, prioritize, and document security weaknesses in approved assets.',
    safetyBoundary: 'Scan only challenge-provided targets or assets for which explicit authorization is recorded.',
  },
  {
    id: 'web-application-analysis',
    name: 'Web Application Analysis',
    description: 'Inspect web application behavior, configuration, and security controls in intentionally supplied applications.',
    safetyBoundary: 'Use isolated vulnerable applications or explicitly authorized test environments; no public-site testing.',
  },
  {
    id: 'database-assessment',
    name: 'Database Assessment',
    description: 'Assess database configuration, access controls, exposure, auditability, and application-to-database security.',
    safetyBoundary: 'Use synthetic databases, disposable accounts, and lab-only data. Never test production or third-party databases.',
  },
  {
    id: 'password-security',
    name: 'Password Attacks & Auditing',
    description: 'Teach password-strength assessment, hash auditing, and authentication-control validation.',
    safetyBoundary: 'Credential-auditing tools run only against synthetic hashes and disposable accounts inside isolated labs.',
  },
  {
    id: 'wireless-security',
    name: 'Wireless Security Testing',
    description: 'Study wireless configuration, protocol behavior, monitoring, and security controls.',
    safetyBoundary: 'Use prerecorded captures, simulated access points, or dedicated shielded/isolated lab hardware. Never target nearby networks.',
  },
  {
    id: 'reverse-engineering',
    name: 'Reverse Engineering',
    description: 'Inspect binaries, file formats, program behavior, and software structure using benign or purpose-built samples.',
    safetyBoundary: 'Use challenge-provided binaries and safe samples. Malware analysis, where included, must use isolated non-routed environments.',
  },
  {
    id: 'exploitation',
    name: 'Exploitation Frameworks',
    description: 'Understand vulnerability validation and exploit behavior against intentionally vulnerable lab targets.',
    safetyBoundary: 'Exploit execution is restricted to assigned, disposable lab targets with deny-by-default egress and documented reset procedures.',
  },
  {
    id: 'sniffing-spoofing-phishing',
    name: 'Sniffing, Spoofing & Phishing Analysis',
    description: 'Analyze packet captures, protocol behavior, spoofing indicators, and simulated phishing telemetry.',
    safetyBoundary: 'Use supplied captures and synthetic traffic. Phishing functionality is limited to controlled simulations with test recipients.',
  },
  {
    id: 'post-exploitation',
    name: 'Post-Exploitation Assessment',
    description: 'Study privilege boundaries, identity relationships, configuration exposure, and post-compromise risk in a lab.',
    safetyBoundary: 'All activities remain inside the assigned lab. No persistence, credential collection, or lateral movement outside the synthetic scope.',
  },
  {
    id: 'digital-forensics',
    name: 'Digital Forensics',
    description: 'Acquire, preserve, examine, correlate, and report on synthetic disk, memory, file-system, and event evidence.',
    safetyBoundary: 'Use challenge-provided forensic images and datasets. Preserve originals and document hashes and chain of custody.',
  },
  {
    id: 'social-engineering',
    name: 'Social Engineering & Awareness Simulation',
    description: 'Evaluate human-security controls through fictional scenarios, awareness exercises, and controlled simulations.',
    safetyBoundary: 'Use fictional identities and test participants who have consented to the exercise. No real credential harvesting or unsolicited targeting.',
  },
  {
    id: 'system-services',
    name: 'System Services & Administration',
    description: 'Inspect and harden operating-system services, remote administration, service exposure, and host configuration.',
    safetyBoundary: 'Change services only on challenge-owned virtual machines or containers. Provide reset instructions for configuration exercises.',
  },
  {
    id: 'security-analytics-reporting',
    name: 'Security Analytics & Reporting',
    description: 'Correlate telemetry, investigate alerts, build dashboards, and produce evidence-based operational reporting.',
    safetyBoundary: 'Use synthetic or explicitly approved datasets. Do not upload confidential organizational or personal data to public services.',
  },
];

const catalogOnly = 'documentation-only' as const;
const workspacePending = 'workspace-not-connected' as const;
const linux = ['Ubuntu Linux', 'Kali Linux (lab profile only)'];
const crossPlatform = ['Linux', 'Windows (where supported)', 'macOS (where supported)'];
const reviewLicense = 'License, account, and redistribution terms must be reviewed before deployment.';

export const TOOL_REGISTRY: ToolRegistryEntry[] = [
  // Information gathering
  { id: 'nmap', name: 'Nmap', categoryId: 'information-gathering', purpose: 'Network discovery and service inventory for approved lab assets.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: crossPlatform, licenseNote: 'Open-source project; review distribution terms for packaged images.', proposedWorkspaceProfile: 'ubuntu-network-assessment', safetyBoundary: 'Assigned lab targets only; no arbitrary public target input.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'owasp-amass', name: 'OWASP Amass', categoryId: 'information-gathering', purpose: 'Asset and attack-surface mapping for authorized scopes and training datasets.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'ubuntu-recon', safetyBoundary: 'Only explicitly scoped domains or offline datasets.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'theharvester', name: 'theHarvester', categoryId: 'information-gathering', purpose: 'Demonstrate collection and analysis of publicly available organization-related data.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'ubuntu-recon', safetyBoundary: 'Use fictional organizations or approved collection scopes.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'recon-ng', name: 'Recon-ng', categoryId: 'information-gathering', purpose: 'Structured reconnaissance workflow training using controlled datasets.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'ubuntu-recon', safetyBoundary: 'Use fictional or explicitly authorized scopes only.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Vulnerability analysis
  { id: 'nessus', name: 'Tenable Nessus', categoryId: 'vulnerability-analysis', purpose: 'Vulnerability assessment and remediation-priority analysis.', accessMode: 'local-desktop', launchState: catalogOnly, supportedOperatingSystems: ['Windows', 'Linux', 'macOS (edition-dependent)'], licenseNote: 'Commercial licensing or account may be required; verify edition terms.', proposedWorkspaceProfile: 'vulnerability-assessment', safetyBoundary: 'Only scan authorized lab assets.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'greenbone-openvas', name: 'Greenbone / OpenVAS', categoryId: 'vulnerability-analysis', purpose: 'Open vulnerability assessment and findings review.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: linux, licenseNote: 'Review Community Edition and feed/service terms.', proposedWorkspaceProfile: 'greenbone-lab', safetyBoundary: 'Only scan isolated challenge targets.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'nuclei', name: 'Nuclei', categoryId: 'vulnerability-analysis', purpose: 'Template-driven security checks against explicitly scoped lab services.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'vulnerability-assessment', safetyBoundary: 'Use allow-listed lab hosts and approved templates only.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Web application analysis
  { id: 'burp-suite', name: 'Burp Suite', categoryId: 'web-application-analysis', purpose: 'Inspect and assess web application requests, responses, and security controls.', accessMode: 'local-desktop', launchState: catalogOnly, supportedOperatingSystems: ['Windows', 'Linux', 'macOS'], licenseNote: 'Community and paid editions have different capabilities; verify license requirements.', proposedWorkspaceProfile: 'web-app-assessment', safetyBoundary: 'Use intentionally vulnerable or explicitly authorized applications.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'owasp-zap', name: 'OWASP ZAP', categoryId: 'web-application-analysis', purpose: 'Web application security testing and passive analysis.', accessMode: 'local-desktop', launchState: catalogOnly, supportedOperatingSystems: crossPlatform, licenseNote: 'Open-source project; review add-on terms where applicable.', proposedWorkspaceProfile: 'web-app-assessment', safetyBoundary: 'Active testing only against assigned lab applications.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'nikto', name: 'Nikto', categoryId: 'web-application-analysis', purpose: 'Web server configuration and known-issue assessment in a lab.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'web-app-assessment', safetyBoundary: 'Use only on assigned lab web servers.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Database assessment
  { id: 'sqlmap', name: 'SQLmap', categoryId: 'database-assessment', purpose: 'Teach SQL injection detection and database security assessment on intentionally vulnerable applications.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'database-security-lab', safetyBoundary: 'Only use against the challenge-provided vulnerable application and synthetic database.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'oracle-dbsat', name: 'Oracle Database Security Assessment Tool', categoryId: 'database-assessment', purpose: 'Assess Oracle database security configuration and hardening posture.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: ['Linux', 'Windows (tool/version dependent)'], licenseNote: 'Oracle product and database license terms must be reviewed.', proposedWorkspaceProfile: 'database-security-lab', safetyBoundary: 'Use a disposable training database with synthetic records.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Password security
  { id: 'hydra', name: 'Hydra', categoryId: 'password-security', purpose: 'Demonstrate authentication-resilience testing against disposable lab accounts.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'password-audit-lab', safetyBoundary: 'Synthetic accounts and lab-only services; strict rate, time, and concurrency limits.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'john-the-ripper', name: 'John the Ripper', categoryId: 'password-security', purpose: 'Offline password-hash strength auditing with synthetic training hashes.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: crossPlatform, licenseNote: 'Review core and Jumbo edition terms.', proposedWorkspaceProfile: 'password-audit-lab', safetyBoundary: 'Use only challenge-provided synthetic hashes or explicitly authorized audit data.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'hashcat', name: 'Hashcat', categoryId: 'password-security', purpose: 'Offline password-hash auditing and password policy demonstrations.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: ['Linux', 'Windows', 'macOS (hardware-dependent)'], licenseNote: reviewLicense, proposedWorkspaceProfile: 'password-audit-lab', safetyBoundary: 'Use synthetic hashes; enforce lab resource and time limits.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Wireless security
  { id: 'aircrack-ng', name: 'Aircrack-ng', categoryId: 'wireless-security', purpose: 'Wireless protocol and configuration security assessment using approved captures or lab hardware.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: ['Linux', 'Windows (feature-dependent)', 'macOS (feature-dependent)'], licenseNote: reviewLicense, proposedWorkspaceProfile: 'wireless-security-lab', safetyBoundary: 'Use prerecorded captures or isolated lab access points; never nearby networks.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'kismet', name: 'Kismet', categoryId: 'wireless-security', purpose: 'Wireless monitoring and discovery for dedicated lab radios or prerecorded data.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'wireless-security-lab', safetyBoundary: 'Capture only from designated lab equipment or supplied datasets.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'wifite', name: 'Wifite', categoryId: 'wireless-security', purpose: 'Demonstrate wireless security testing workflow in a controlled hardware lab.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'wireless-security-lab', safetyBoundary: 'Requires dedicated lab hardware and isolated RF environment.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Reverse engineering
  { id: 'ghidra', name: 'Ghidra', categoryId: 'reverse-engineering', purpose: 'Static analysis, disassembly, and decompilation of challenge-provided binaries.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: ['Windows', 'Linux', 'macOS'], licenseNote: 'Open-source project; review release and extension terms.', proposedWorkspaceProfile: 'reverse-engineering-lab', safetyBoundary: 'Use benign challenge binaries; dynamic malware analysis requires a separate isolated profile.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'radare2', name: 'Radare2', categoryId: 'reverse-engineering', purpose: 'Binary inspection and reverse-engineering exercises.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: crossPlatform, licenseNote: reviewLicense, proposedWorkspaceProfile: 'reverse-engineering-lab', safetyBoundary: 'Analyze challenge-provided binaries only.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'binwalk', name: 'Binwalk', categoryId: 'reverse-engineering', purpose: 'Inspect firmware images and embedded file structures supplied by a challenge.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'reverse-engineering-lab', safetyBoundary: 'Use challenge-provided firmware images; do not extract or execute unknown content outside a sandbox.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Exploitation
  { id: 'metasploit-framework', name: 'Metasploit Framework', categoryId: 'exploitation', purpose: 'Teach exploit validation and vulnerability behavior against deliberately vulnerable lab systems.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: linux, licenseNote: 'Framework and commercial product terms differ; review before deployment.', proposedWorkspaceProfile: 'authorized-exploitation-lab', safetyBoundary: 'Only assigned disposable targets; deny-by-default egress and enforced teardown.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'searchsploit', name: 'SearchSploit', categoryId: 'exploitation', purpose: 'Research publicly documented vulnerability and exploit references for defensive understanding.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'authorized-exploitation-lab', safetyBoundary: 'Research and validation must remain within approved challenge scope.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Sniffing, spoofing, and phishing analysis
  { id: 'wireshark', name: 'Wireshark', categoryId: 'sniffing-spoofing-phishing', purpose: 'Inspect packet captures and reconstruct DNS, TCP, and application-layer activity.', accessMode: 'local-desktop', launchState: workspacePending, supportedOperatingSystems: crossPlatform, licenseNote: 'Open-source project; review packaging and redistribution terms.', proposedWorkspaceProfile: 'ubuntu-network-analysis', safetyBoundary: 'Analyze supplied captures or traffic from explicitly authorized lab networks.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'tshark', name: 'TShark', categoryId: 'sniffing-spoofing-phishing', purpose: 'Optional command-line packet analysis and structured packet export.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: crossPlatform, licenseNote: 'Open-source project; review packaging and redistribution terms.', proposedWorkspaceProfile: 'ubuntu-network-analysis', safetyBoundary: 'Read supplied captures or inspect authorized lab traffic only.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'tcpdump', name: 'tcpdump', categoryId: 'sniffing-spoofing-phishing', purpose: 'Capture and inspect packets in approved lab environments.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: 'Open-source project; review packaging and redistribution terms.', proposedWorkspaceProfile: 'ubuntu-network-analysis', safetyBoundary: 'Capture only traffic on designated lab interfaces.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'bettercap', name: 'Bettercap', categoryId: 'sniffing-spoofing-phishing', purpose: 'Study network monitoring and protocol-security concepts in an isolated lab.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'network-security-lab', safetyBoundary: 'Use only isolated lab networks and assigned devices.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Post-exploitation
  { id: 'impacket', name: 'Impacket', categoryId: 'post-exploitation', purpose: 'Understand Windows network protocol behavior and administrative security in synthetic lab domains.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'windows-domain-lab', safetyBoundary: 'Synthetic domain and disposable identities only; no external systems.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'bloodhound', name: 'BloodHound', categoryId: 'post-exploitation', purpose: 'Visualize identity relationships and attack-path risk in a synthetic directory environment.', accessMode: 'browser', launchState: catalogOnly, supportedOperatingSystems: ['Browser client; lab services required'], licenseNote: 'Review Community/Enterprise licensing and hosting requirements.', proposedWorkspaceProfile: 'windows-domain-lab', safetyBoundary: 'Use synthetic directory data and explicitly assigned lab identities.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Digital forensics
  { id: 'autopsy', name: 'Autopsy', categoryId: 'digital-forensics', purpose: 'Graphical examination of challenge-provided disk images and file-system evidence.', accessMode: 'local-desktop', launchState: catalogOnly, supportedOperatingSystems: ['Windows', 'Linux'], licenseNote: 'Open-source project; review add-on and redistribution terms.', proposedWorkspaceProfile: 'digital-forensics-lab', safetyBoundary: 'Use read-only copies of supplied forensic images; preserve originals.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'volatility3', name: 'Volatility 3', categoryId: 'digital-forensics', purpose: 'Analyze supplied memory images and document process, module, and system artifacts.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'digital-forensics-lab', safetyBoundary: 'Analyze only supplied or explicitly authorized memory images.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'sleuth-kit', name: 'The Sleuth Kit', categoryId: 'digital-forensics', purpose: 'Command-line file-system and disk-image forensic analysis.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: crossPlatform, licenseNote: reviewLicense, proposedWorkspaceProfile: 'digital-forensics-lab', safetyBoundary: 'Use verified forensic copies and maintain evidence integrity.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'plaso', name: 'Plaso', categoryId: 'digital-forensics', purpose: 'Construct timelines from synthetic forensic artifacts and event sources.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'digital-forensics-lab', safetyBoundary: 'Use challenge-provided forensic artifacts only.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Social engineering and phishing simulation
  { id: 'gophish', name: 'GoPhish', categoryId: 'social-engineering', purpose: 'Run consent-based phishing-awareness simulations using fictional identities and test recipients.', accessMode: 'browser', launchState: workspacePending, supportedOperatingSystems: ['Linux server; browser administration'], licenseNote: reviewLicense, proposedWorkspaceProfile: 'awareness-simulation-lab', safetyBoundary: 'Test recipients only; no real credential collection, impersonation of real organizations, or unsolicited delivery.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'social-engineer-toolkit', name: 'Social-Engineer Toolkit (SET)', categoryId: 'social-engineering', purpose: 'Demonstrate social-engineering risk and awareness concepts in a non-delivering simulation profile.', accessMode: 'remote-workspace', launchState: workspacePending, supportedOperatingSystems: linux, licenseNote: reviewLicense, proposedWorkspaceProfile: 'awareness-simulation-lab', safetyBoundary: 'Simulation-only profile; disable external delivery and credential capture.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // System services
  { id: 'openssh', name: 'OpenSSH', categoryId: 'system-services', purpose: 'Practice secure remote administration, host-key validation, and SSH service hardening.', accessMode: 'local-service', launchState: catalogOnly, supportedOperatingSystems: ['Linux', 'Windows', 'macOS'], licenseNote: 'Open-source project; platform packaging varies.', proposedWorkspaceProfile: 'linux-system-services', safetyBoundary: 'Use lab-only accounts and hosts; no real credentials.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'systemd', name: 'systemd Service Management', categoryId: 'system-services', purpose: 'Inspect Linux service configuration, dependencies, status, and hardening.', accessMode: 'local-cli', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: 'Included with many Linux distributions; exact components vary by distribution.', proposedWorkspaceProfile: 'linux-system-services', safetyBoundary: 'Apply changes only to disposable lab virtual machines or containers.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'nginx', name: 'NGINX', categoryId: 'system-services', purpose: 'Configure and assess a lab web service, TLS settings, and service exposure.', accessMode: 'local-service', launchState: catalogOnly, supportedOperatingSystems: linux, licenseNote: 'Open-source and commercial offerings differ; review applicable terms.', proposedWorkspaceProfile: 'linux-system-services', safetyBoundary: 'Use challenge-owned services and synthetic configuration.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },

  // Security analytics and reporting
  { id: 'splunk', name: 'Splunk Enterprise', categoryId: 'security-analytics-reporting', purpose: 'Search, correlate, and visualize synthetic machine data and security events.', accessMode: 'browser', launchState: catalogOnly, supportedOperatingSystems: ['Browser client; supported server platform required'], licenseNote: 'License and account requirements depend on edition and deployment.', proposedWorkspaceProfile: 'siem-lab', safetyBoundary: 'Use synthetic logs and approved lab data only.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'microsoft-sentinel', name: 'Microsoft Sentinel', categoryId: 'security-analytics-reporting', purpose: 'Practice cloud SIEM analytics, incident triage, and detection content with a controlled tenant.', accessMode: 'browser', launchState: catalogOnly, supportedOperatingSystems: ['Browser client; Azure tenant required'], licenseNote: 'Azure subscription, tenant, and service charges may apply.', proposedWorkspaceProfile: 'sentinel-training-tenant', safetyBoundary: 'Use a dedicated training tenant and synthetic data; no production tenant access.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'wazuh', name: 'Wazuh', categoryId: 'security-analytics-reporting', purpose: 'Explore open-source security monitoring, endpoint telemetry, and alert analysis.', accessMode: 'browser', launchState: catalogOnly, supportedOperatingSystems: ['Linux server; browser client'], licenseNote: 'Open-source components; review component licenses and hosting requirements.', proposedWorkspaceProfile: 'siem-lab', safetyBoundary: 'Use isolated lab agents and synthetic endpoint telemetry.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
  { id: 'thehive', name: 'TheHive', categoryId: 'security-analytics-reporting', purpose: 'Manage synthetic incident cases, observables, tasks, and analyst workflows.', accessMode: 'browser', launchState: catalogOnly, supportedOperatingSystems: ['Browser client; server deployment required'], licenseNote: 'Review Community/Commercial edition and deployment terms.', proposedWorkspaceProfile: 'case-management-lab', safetyBoundary: 'Use synthetic incident data and lab-only accounts.', softwareOrigin: 'separately-maintained-application', integrationStatus: 'catalog-only' },
];

export function findTool(toolName: string): ToolRegistryEntry | undefined {
  const normalized = toolName.toLowerCase().replace(/[^a-z0-9]/g, '');
  return TOOL_REGISTRY.find((tool) =>
    tool.id.toLowerCase().replace(/[^a-z0-9]/g, '') === normalized
    || tool.name.toLowerCase().replace(/[^a-z0-9]/g, '') === normalized,
  );
}

export function findToolsByCategory(categoryId: string): ToolRegistryEntry[] {
  return TOOL_REGISTRY.filter((tool) => tool.categoryId === categoryId);
}
