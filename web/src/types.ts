export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type ChallengeStatus = 'draft' | 'technical-testing' | 'qa-review' | 'approved' | 'published' | 'deprecated' | 'retired';

export interface OperatingEnvironment {
  platform: string;
  versions: string[];
  architectures: string[];
  offline_supported: boolean;
  notes?: string;
}

export interface ChallengeTool {
  name: string;
  requirement: 'required' | 'optional';
  version?: string;
  purpose: string;
  license_or_account_required?: boolean;
  notes?: string;
}

export interface ChallengeEvidence {
  path: string;
  format: string;
  provenance: string;
  description: string;
  download_url: string;
}

export interface ChallengeDocuments {
  readme: string;
  scenario: string;
  execution: string;
  submission: string;
}

export interface ChallengeSubmission {
  name: string;
  description: string;
  formats: string[];
  required: boolean;
  template_url?: string;
}

export interface Challenge {
  challenge_id: string;
  title: string;
  challenge_version: string;
  status: ChallengeStatus;
  division: string;
  category: string;
  difficulty: Difficulty;
  summary: string;
  scenario: string;
  objectives: string[];
  execution_model: string[];
  execution_classifications: string[];
  operating_environments: OperatingEnvironment[];
  tools: ChallengeTool[];
  network_requirements: {
    connectivity: string;
    internet_access_required: boolean;
  };
  estimated_duration: {
    minimum_minutes: number;
    maximum_minutes: number;
    assumptions: string;
  };
  evidence: ChallengeEvidence[];
  submissions: ChallengeSubmission[];
  safety: {
    scope: string;
    external_target_testing_permitted: boolean;
    prohibited_actions: string[];
  };
  known_limitations: string[];
  documents: ChallengeDocuments;
  source_url: string;
  demo_only: boolean;
}

export interface PublicCatalog {
  catalog_schema_version: string;
  generated_from: string;
  challenges: Challenge[];
}
