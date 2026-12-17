export interface Division {
  id: string;
  label: string;
  description: string;
  group: 'Core operations' | 'Specialized operations';
  short: string;
}

export const DIVISIONS: Division[] = [
  { id: 'red-team', label: 'Red Team', short: 'RT', group: 'Core operations', description: 'Authorized adversary simulation, reconnaissance, penetration testing, and attack-path assessment.' },
  { id: 'blue-team', label: 'Blue Team', short: 'BT', group: 'Core operations', description: 'Security monitoring, threat hunting, incident response, endpoint defense, and investigation.' },
  { id: 'purple-team', label: 'Purple Team', short: 'PT', group: 'Core operations', description: 'Adversary emulation, detection engineering, ATT&CK mapping, and control validation.' },
  { id: 'digital-forensics', label: 'Digital Forensics & IR', short: 'DF', group: 'Specialized operations', description: 'Evidence acquisition, preservation, timeline reconstruction, and incident response.' },
  { id: 'threat-intelligence', label: 'Threat Intelligence & OSINT', short: 'TI', group: 'Specialized operations', description: 'Intelligence collection, source evaluation, indicator analysis, and reporting.' },
  { id: 'vulnerability-management', label: 'Vulnerability Management', short: 'VM', group: 'Specialized operations', description: 'Authorized vulnerability assessment, prioritization, validation, and remediation tracking.' },
  { id: 'network-security', label: 'Network Security & Traffic', short: 'NS', group: 'Specialized operations', description: 'Network architecture, packet analysis, traffic correlation, and defensive controls.' },
  { id: 'cryptography', label: 'Cryptography', short: 'CR', group: 'Specialized operations', description: 'Cryptographic operations, certificate analysis, key management, and protocol review.' },
  { id: 'security-engineering', label: 'Security Engineering', short: 'SE', group: 'Specialized operations', description: 'Secure system design, automation, hardening, and security control implementation.' },
  { id: 'security-analytics', label: 'Security Analytics', short: 'SA', group: 'Specialized operations', description: 'Security data analysis, dashboards, correlation, metrics, and operational reporting.' },
  { id: 'specialized-investigations', label: 'Specialized Investigations', short: 'SI', group: 'Specialized operations', description: 'Complex investigations across technical, operational, and evidentiary disciplines.' },
  { id: 'operational-support', label: 'Operational Support', short: 'OS', group: 'Specialized operations', description: 'Operational coordination, information management, and technical support.' },
  { id: 'safety-preparedness', label: 'Safety & Preparedness', short: 'SP', group: 'Specialized operations', description: 'Operational safety, readiness, continuity, and exercise preparedness.' },
  { id: 'documentation-compliance', label: 'Documentation & Compliance', short: 'DC', group: 'Specialized operations', description: 'Auditability, documentation standards, policy alignment, and accountability.' },
];

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced', 'expert'] as const;
