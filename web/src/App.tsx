import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { DIVISIONS, DIFFICULTIES } from './data/divisions';
import { findTool, TOOL_CATEGORIES, TOOL_REGISTRY } from './data/toolRegistry';
import { buildAopsecToolGuide } from './data/toolGuides';
import type { Challenge, Difficulty, PublicCatalog } from './types';
import './styles.css';

type View = 'overview' | 'challenges' | 'learning' | 'labs' | 'tools';
type DetailTab = 'overview' | 'instructions' | 'evidence' | 'tools';

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 5.5V22M8 7h8M8 11h8"/></>,
    terminal: <><path d="m4 17 6-5-6-5"/><path d="M12 19h8"/></>,
    network: <><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="m10.7 7.1-4.4 9.7m7-9.7 4.4 9.7M7.5 19h9"/></>,
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    external: <><path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"/></>,
    download: <><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></>,
    sliders: <><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
    monitor: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name] ?? paths.grid}</svg>;
}

function titleCase(value: string): string {
  return value.split(/[-_]/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
}

function formatDuration(minimum: number, maximum: number): string {
  const format = (minutes: number) => minutes >= 60 ? `${minutes / 60}h` : `${minutes}m`;
  return `${format(minimum)}–${format(maximum)}`;
}

function toolAccessLabel(mode: string): string {
  const labels: Record<string, string> = {
    'local-desktop': 'Local desktop application',
    'local-cli': 'Command-line application',
    browser: 'Browser application',
    'remote-workspace': 'Remote laboratory workspace',
    'local-service': 'Local system service',
  };
  return labels[mode] ?? titleCase(mode);
}

function renderInlineMarkdown(value: string, keyPrefix: string): ReactNode[] {
  // Render a deliberately small, safe Markdown subset without injecting HTML.
  // This also normalizes escaped Markdown punctuation found in some authored documents.
  const text = value.replace(/\\([\\`*_{}\[\]()#+.!|>~-])/g, '$1');
  const tokenPattern = /\*\*[^*]+?\*\*|`[^`]+`|\*[^*]+?\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\)/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let index = 0;
  for (const match of text.matchAll(tokenPattern)) {
    const token = match[0];
    const position = match.index ?? 0;
    if (position > cursor) nodes.push(text.slice(cursor, position));

    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(<strong key={`${keyPrefix}-${index++}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(<code key={`${keyPrefix}-${index++}`}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(<em key={`${keyPrefix}-${index++}`}>{token.slice(1, -1)}</em>);
    } else {
      const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(token);
      if (link) {
        const candidate = link[2];
        const isAopsecOwnedLink = /^https:\/\/github\.com\/DRA3V50\/Adversarial-OPSEC(?:[/?#]|$)/.test(candidate)
          || /^https:\/\/raw\.githubusercontent\.com\/DRA3V50\/Adversarial-OPSEC\//.test(candidate);
        if (isAopsecOwnedLink) nodes.push(<a key={`${keyPrefix}-${index++}`} href={candidate} target="_blank" rel="noreferrer">{link[1]}</a>);
        else nodes.push(link[1]);
      } else nodes.push(token);
    }
    cursor = position + token.length;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

function MarkdownBlock({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let ordered = false;
  let code: string[] = [];
  let inCode = false;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(<p key={`p-${blocks.length}`}>{renderInlineMarkdown(paragraph.join(' '), `p-${blocks.length}`)}</p>);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      const ListTag = ordered ? 'ol' : 'ul';
      blocks.push(<ListTag key={`list-${blocks.length}`}>{list.map((item, index) => <li key={index}>{renderInlineMarkdown(item, `li-${blocks.length}-${index}`)}</li>)}</ListTag>);
      list = [];
    }
  };

  lines.forEach((line, lineIndex) => {
    if (line.trim().startsWith('```')) {
      flushParagraph();
      flushList();
      if (inCode) {
        blocks.push(<pre key={`code-${blocks.length}`}><code>{code.join('\n')}</code></pre>);
        code = [];
        inCode = false;
      } else {
        inCode = true;
      }
      return;
    }
    if (inCode) { code.push(line); return; }

    if (/^\s*---+\s*$/.test(line)) {
      flushParagraph();
      flushList();
      blocks.push(<hr key={`hr-${lineIndex}`} />);
      return;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      const children = renderInlineMarkdown(heading[2], `heading-${lineIndex}`);
      if (level === 1) blocks.push(<h3 key={`h-${lineIndex}`}>{children}</h3>);
      else if (level === 2) blocks.push(<h4 key={`h-${lineIndex}`}>{children}</h4>);
      else blocks.push(<h5 key={`h-${lineIndex}`}>{children}</h5>);
      return;
    }

    const bullet = /^\s*[-*]\s+(.+)$/.exec(line);
    const number = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    if (bullet || number) {
      flushParagraph();
      const nextOrdered = Boolean(number);
      if (list.length && ordered !== nextOrdered) flushList();
      ordered = nextOrdered;
      list.push((bullet ?? number)![1]);
      return;
    }

    if (!line.trim()) { flushParagraph(); flushList(); return; }
    paragraph.push(line.trim());
  });

  flushParagraph();
  flushList();
  if (inCode) blocks.push(<pre key="unclosed-code"><code>{code.join('\n')}</code></pre>);
  return <div className="markdown-content">{blocks}</div>;
}

function StatusPill({ status, demo = false }: { status: string; demo?: boolean }) {
  const label = demo ? 'Draft demonstration' : titleCase(status);
  const style = demo || status === 'draft' ? 'warning' : status === 'published' ? 'success' : 'neutral';
  return <span className={`status-pill ${style}`}><span className="status-dot" />{label}</span>;
}

function EmptyState({ title, message, actionLabel, onAction }: { title: string; message: string; actionLabel?: string; onAction?: () => void }) {
  return <div className="empty-state"><div className="empty-icon"><Icon name="search" size={22}/></div><h3>{title}</h3><p>{message}</p>{actionLabel && onAction && <button className="secondary-button empty-action" onClick={onAction}>{actionLabel}</button>}</div>;
}

function ChallengeCard({ challenge, onOpen }: { challenge: Challenge; onOpen: (challenge: Challenge) => void }) {
  const division = DIVISIONS.find((item) => item.id === challenge.division);
  return (
    <article className="challenge-card">
      <div className="card-topline">
        <span className="eyebrow">{division?.label ?? titleCase(challenge.division)}</span>
        <StatusPill status={challenge.status} demo={challenge.demo_only}/>
      </div>
      <div className="card-title-row">
        <div className="challenge-type-icon"><Icon name="network" size={21}/></div>
        <div><h3>{challenge.title}</h3><span className="challenge-id">{challenge.challenge_id} · v{challenge.challenge_version}</span></div>
      </div>
      <p className="card-summary">{challenge.summary}</p>
      <div className="card-meta">
        <span><Icon name="layers" size={14}/>{titleCase(challenge.difficulty)}</span>
        <span><Icon name="clock" size={14}/>{formatDuration(challenge.estimated_duration.minimum_minutes, challenge.estimated_duration.maximum_minutes)}</span>
        <span><Icon name="monitor" size={14}/>{challenge.operating_environments.map((env) => titleCase(env.platform)).join(', ')}</span>
      </div>
      <div className="card-footer">
        <span className="tool-count">{challenge.tools.length} declared tools</span>
        <button className="text-button" onClick={() => onOpen(challenge)}>Inspect demo <Icon name="arrow" size={15}/></button>
      </div>
    </article>
  );
}

function ToolCard({ name, requirement, version, purpose }: { name: string; requirement: string; version?: string; purpose: string }) {
  const registry = findTool(name);
  return (
    <div className="tool-card">
      <div className="tool-mark"><Icon name={name.toLowerCase() === 'wireshark' ? 'network' : 'terminal'} size={20}/></div>
      <div className="tool-copy"><div className="tool-title-row"><strong>{name}</strong><span className={`requirement ${requirement}`}>{requirement}</span></div><p>{purpose}</p><span className="muted-small">{version || 'Version not specified'}</span></div>
      {registry ? <span className="muted-small">Original AOPSEC guide available in Tool Library</span> : <span className="muted-small">Registry entry pending</span>}
    </div>
  );
}

function ChallengeDetail({ challenge, tab, setTab, onBack, onBrowseTools }: { challenge: Challenge; tab: DetailTab; setTab: (tab: DetailTab) => void; onBack: () => void; onBrowseTools: () => void }) {
  const division = DIVISIONS.find((item) => item.id === challenge.division);
  const primaryEnv = challenge.operating_environments[0];
  return (
    <section className="detail-page">
      <button className="back-button" onClick={onBack}><span className="back-arrow">←</span> Back to challenge catalog</button>
      <div className="detail-hero">
        <div className="detail-hero-copy">
          <div className="detail-kickers"><span>{division?.label ?? titleCase(challenge.division)}</span><span className="dot-separator">•</span><span>{challenge.challenge_id}</span><span className="dot-separator">•</span><span>v{challenge.challenge_version}</span></div>
          <div className="detail-title-row"><h1>{challenge.title}</h1><StatusPill status={challenge.status} demo={challenge.demo_only}/></div>
          <p>{challenge.summary}</p>
          <div className="detail-quick-meta"><span><Icon name="layers" size={15}/>{titleCase(challenge.difficulty)}</span><span><Icon name="clock" size={15}/>{formatDuration(challenge.estimated_duration.minimum_minutes, challenge.estimated_duration.maximum_minutes)}</span><span><Icon name="network" size={15}/>{titleCase(challenge.network_requirements.connectivity)}</span></div>
        </div>
        <div className="detail-hero-stamp"><Icon name="shield" size={32}/><span>OPERATIONS<br/>TRAINING</span></div>
      </div>
      {challenge.demo_only && <div className="draft-banner"><Icon name="info" size={17}/><div><strong>Read-only draft demonstration</strong><span>This challenge is still in draft status. The portal can display its public learning materials, but participant sessions, submissions, scoring, and remote lab launch are not enabled.</span></div></div>}
      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-tabs" role="tablist" aria-label="Challenge sections">
            {(['overview', 'instructions', 'evidence', 'tools'] as DetailTab[]).map((item) => <button key={item} role="tab" aria-selected={tab === item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{titleCase(item)}</button>)}
          </div>
          {tab === 'overview' && <div className="tab-panel">
            <div className="panel-section"><div className="section-heading"><span className="section-index">01</span><div><h2>Scenario briefing</h2><p>Challenge context from the validated metadata.</p></div></div><div className="briefing-box">{challenge.scenario}</div></div>
            <div className="panel-section"><div className="section-heading"><span className="section-index">02</span><div><h2>Learning and technical objectives</h2><p>Outcomes declared by this challenge.</p></div></div><div className="objective-list">{challenge.objectives.map((objective, index) => <div className="objective-row" key={objective}><span>{String(index + 1).padStart(2, '0')}</span><p>{objective}</p><Icon name="check" size={16}/></div>)}</div></div>
            <div className="panel-section"><div className="section-heading"><span className="section-index">03</span><div><h2>Operating requirements</h2><p>Declared execution environment and connectivity.</p></div></div><div className="requirement-grid"><div><span className="meta-label">Environment</span><strong>{primaryEnv ? titleCase(primaryEnv.platform) : 'Not specified'}</strong><small>{primaryEnv?.versions.join(' · ')}</small></div><div><span className="meta-label">Connectivity</span><strong>{titleCase(challenge.network_requirements.connectivity)}</strong><small>{challenge.network_requirements.internet_access_required ? 'Internet required' : 'No internet required'}</small></div><div><span className="meta-label">Execution model</span><strong>{challenge.execution_model.map(titleCase).join(', ')}</strong><small>{challenge.execution_classifications.map(titleCase).join(', ')}</small></div></div></div>
          </div>}
          {tab === 'instructions' && <div className="tab-panel instruction-panel">
            <div className="learning-note"><Icon name="book" size={18}/><div><strong>Instruction profile: {titleCase(challenge.difficulty)}</strong><span>This first portal increment displays the challenge-authored instructions. Difficulty-adaptive lessons, tracked checkpoints, and personalized hints are a later learning-content implementation.</span></div></div>
            <div className="document-block"><h2>Scenario</h2><MarkdownBlock content={challenge.documents.scenario || challenge.scenario}/></div>
            <div className="document-block"><h2>Execution instructions</h2><MarkdownBlock content={challenge.documents.execution || 'No execution instructions are present in the generated catalog.'}/></div>
            <div className="document-block"><h2>Submission instructions</h2><MarkdownBlock content={challenge.documents.submission || 'No submission instructions are present in the generated catalog.'}/></div>
          </div>}
          {tab === 'evidence' && <div className="tab-panel">
            <div className="panel-intro"><h2>Evidence package</h2><p>Public challenge evidence declared in metadata. Original evidence files are not modified by the portal.</p></div>
            <div className="evidence-list">{challenge.evidence.map((item) => <div className="evidence-row" key={item.path}><div className="file-icon"><Icon name="file" size={19}/></div><div className="evidence-copy"><strong>{item.path.split('/').pop()}</strong><span>{item.description}</span><small>{item.format.toUpperCase()} · {titleCase(item.provenance)} provenance</small></div><a className="download-link" href={item.download_url} target="_blank" rel="noreferrer"><Icon name="download" size={15}/> Open file</a></div>)}</div>
            <div className="integrity-callout"><Icon name="shield" size={18}/><div><strong>Evidence integrity requirement</strong><p>Use the repository's SHA-256 verifier before analysis. The browser catalog does not replace the local evidence verification command.</p></div></div>
          </div>}
          {tab === 'tools' && <div className="tab-panel">
            <div className="panel-intro"><h2>Required and optional applications</h2><p>Tool requirements are rendered from this challenge metadata. Original Adversarial-OPSEC learning guides are available through the Tool Library.</p></div>
            <div className="tool-list">{challenge.tools.map((tool) => <ToolCard key={tool.name} {...tool}/>)}</div>
            <div className="tool-library-link-row"><div><strong>Need another application?</strong><span>Browse the complete cybersecurity tool registry and its supported environments.</span></div><button className="secondary-button" onClick={onBrowseTools}>Open Tool Library <Icon name="arrow" size={15}/></button></div>
            <div className="lab-unavailable"><div className="lab-unavailable-icon"><Icon name="monitor" size={20}/></div><div><strong>Browser laboratory not connected</strong><p>This challenge declares a local-offline workflow. The remote Ubuntu workspace service has not been deployed; the portal will not pretend to launch a desktop tool.</p></div><span className="status-pill neutral">Not connected</span></div>
          </div>}
        </div>
        <aside className="detail-aside">
          <div className="aside-card"><span className="aside-label">CHALLENGE STATUS</span><StatusPill status={challenge.status} demo={challenge.demo_only}/><div className="aside-divider"/><span className="aside-label">ESTIMATED TIME</span><strong className="aside-big">{formatDuration(challenge.estimated_duration.minimum_minutes, challenge.estimated_duration.maximum_minutes)}</strong><div className="aside-divider"/><span className="aside-label">SUBMISSION</span>{challenge.submissions.map((submission) => <div className="submission-mini" key={submission.name}><strong>{titleCase(submission.name)}</strong><span>{submission.formats.map((format) => format.toUpperCase()).join(' / ')}{submission.required ? ' · Required' : ' · Optional'}</span>{submission.template_url && <a href={submission.template_url} target="_blank" rel="noreferrer">Open template <Icon name="external" size={13}/></a>}</div>)}</div>
          <div className="aside-card safety-card"><span className="aside-label">SCOPE & SAFETY</span><p>{challenge.safety.scope}</p><div className="safety-state"><Icon name="lock" size={15}/>{challenge.safety.external_target_testing_permitted ? 'External testing explicitly scoped' : 'No external-target testing'}</div></div>
          <a className="source-link" href={challenge.source_url} target="_blank" rel="noreferrer">View source package on GitHub <Icon name="external" size={14}/></a>
        </aside>
      </div>
    </section>
  );
}

type LabStatus = {
  controller: string;
  distribution: string;
  vnc: boolean;
  websockify: boolean;
  desktop_url: string | null;
  binding: string;
  deployment: string;
};

function App() {
  const [catalog, setCatalog] = useState<PublicCatalog | null>(null);
  const [loadError, setLoadError] = useState('');
  const [view, setView] = useState<View>('overview');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>('overview');
  const [activeDivision, setActiveDivision] = useState('all');
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [tool, setTool] = useState('all');
  const [environment, setEnvironment] = useState('all');
  const [showAllDivisions, setShowAllDivisions] = useState(false);
  const [learningLevel, setLearningLevel] = useState<Difficulty>('beginner');
  const [toolSearch, setToolSearch] = useState('');
  const [toolCategory, setToolCategory] = useState('all');
  const [toolPlatform, setToolPlatform] = useState('all');
  const [selectedToolId, setSelectedToolId] = useState('nmap');
  const [labStatus, setLabStatus] = useState<LabStatus | null>(null);
  const [labBusy, setLabBusy] = useState(false);
  const [labError, setLabError] = useState('');
  const [labMessage, setLabMessage] = useState('');

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}catalog/challenges.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
        return response.json() as Promise<PublicCatalog>;
      })
      .then((data) => setCatalog(data))
      .catch((error: unknown) => setLoadError(error instanceof Error ? error.message : 'Unable to load public challenge catalog.'));
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    let active = true;

    const refreshLabStatus = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8765/api/lab/status');
        if (!response.ok) {
          throw new Error(`Lab controller returned HTTP ${response.status}.`);
        }

        const data = await response.json() as LabStatus;

        if (active) {
          setLabStatus(data);
          setLabError('');
        }
      } catch (error) {
        if (active) {
          setLabStatus(null);
          setLabError(error instanceof Error ? error.message : 'Unable to reach the local lab controller.');
        }
      }
    };

    void refreshLabStatus();
    const interval = window.setInterval(() => {
      void refreshLabStatus();
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const challenges = catalog?.challenges ?? [];
  const availableTools = useMemo(() => Array.from(new Set(challenges.flatMap((challenge) => challenge.tools.map((item) => item.name)))).sort(), [challenges]);
  const availableEnvironments = useMemo(() => Array.from(new Set(challenges.flatMap((challenge) => challenge.operating_environments.map((item) => item.platform)))).sort(), [challenges]);
  const divisionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    challenges.forEach((challenge) => counts.set(challenge.division, (counts.get(challenge.division) ?? 0) + 1));
    return counts;
  }, [challenges]);

  const filteredChallenges = useMemo(() => challenges.filter((challenge) => {
    const text = `${challenge.challenge_id} ${challenge.title} ${challenge.summary} ${challenge.category} ${challenge.tools.map((item) => item.name).join(' ')}`.toLowerCase();
    const divisionMatch = activeDivision === 'all' || challenge.division === activeDivision;
    const difficultyMatch = difficulty === 'all' || challenge.difficulty === difficulty;
    const toolMatch = tool === 'all' || challenge.tools.some((item) => item.name === tool);
    const environmentMatch = environment === 'all' || challenge.operating_environments.some((item) => item.platform === environment);
    return divisionMatch && difficultyMatch && toolMatch && environmentMatch && text.includes(search.toLowerCase().trim());
  }), [challenges, activeDivision, difficulty, tool, environment, search]);

  const filteredToolEntries = useMemo(() => {
    const normalizedSearch = toolSearch.trim().toLowerCase();
    return TOOL_REGISTRY.filter((entry) => {
      const category = TOOL_CATEGORIES.find((item) => item.id === entry.categoryId);
      const searchable = [
        entry.name,
        entry.id,
        entry.purpose,
        entry.licenseNote,
        entry.proposedWorkspaceProfile,
        entry.safetyBoundary,
        ...(category ? [category.name, category.description] : []),
        ...entry.supportedOperatingSystems,
      ].join(' ').toLowerCase();
      const categoryMatch = toolCategory === 'all' || entry.categoryId === toolCategory;
      const platformMatch = toolPlatform === 'all'
        || entry.supportedOperatingSystems.some((platform) => platform.toLowerCase().includes(toolPlatform));
      return categoryMatch && platformMatch && (!normalizedSearch || searchable.includes(normalizedSearch));
    });
  }, [toolSearch, toolCategory, toolPlatform]);

  const selectedRegistryTool = filteredToolEntries.find((entry) => entry.id === selectedToolId)
    ?? filteredToolEntries[0]
    ?? null;

  const resetToolFilters = () => {
    setToolSearch('');
    setToolCategory('all');
    setToolPlatform('all');
    setSelectedToolId('nmap');
  };

  const performLabAction = async (action: 'start' | 'stop' | 'reset') => {
    if (!import.meta.env.DEV || labBusy) return;

    setLabBusy(true);
    setLabError('');
    setLabMessage('');

    try {
      const response = await fetch(`http://127.0.0.1:8765/api/lab/${action}`, {
        method: 'POST',
      });
      const data = await response.json() as LabStatus & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || `Lab ${action} request failed (${response.status}).`);
      }

      setLabStatus(data);
      setLabMessage(
        action === 'start'
          ? 'Local Kali laboratory started.'
          : action === 'stop'
            ? 'Local laboratory stopped.'
            : 'Local laboratory reset request completed.'
      );
    } catch (error) {
      setLabError(error instanceof Error ? error.message : 'The lab operation failed.');
    } finally {
      setLabBusy(false);
    }
  };

  const chooseDivision = (division: string) => {
    setActiveDivision(division);
    setSelectedChallenge(null);
    setView('challenges');
  };

  const openChallenge = (challenge: Challenge) => {
    setSelectedChallenge(challenge);
    setDetailTab('overview');
  };

  const resetFilters = () => {
    setActiveDivision('all'); setDifficulty('all'); setTool('all'); setEnvironment('all'); setSearch('');
  };

  const visibleDivisions = showAllDivisions ? DIVISIONS : DIVISIONS.slice(0, 3);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><div className="brand-emblem"><Icon name="shield" size={22}/></div><div><strong>ADVERSARIAL<span>-OPSEC</span></strong><small>OPERATIONS PLATFORM</small></div></div>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Primary navigation">
          <button className={view === 'overview' && !selectedChallenge ? 'selected' : ''} onClick={() => {setView('overview'); setSelectedChallenge(null);}}><Icon name="grid"/>Overview</button>
          <button className={view === 'challenges' && !selectedChallenge ? 'selected' : ''} onClick={() => {setView('challenges'); setSelectedChallenge(null);}}><Icon name="layers"/>Challenge catalog<span className="nav-count">{challenges.length}</span></button>
          <button className={view === 'learning' ? 'selected' : ''} onClick={() => {setView('learning'); setSelectedChallenge(null);}}><Icon name="book"/>Learning paths</button>
          <button className={view === 'tools' ? 'selected' : ''} onClick={() => {setView('tools'); setSelectedChallenge(null);}}><Icon name="layers"/>Tool library<span className="nav-count">{TOOL_REGISTRY.length}</span></button>
          <button className={view === 'labs' ? 'selected' : ''} onClick={() => {setView('labs'); setSelectedChallenge(null);}}><Icon name="terminal"/>Laboratories<span className="nav-soon">POC</span></button>
        </nav>
        <div className="sidebar-label division-label">OPERATIONAL DIVISIONS <button aria-label="Toggle all divisions" onClick={() => setShowAllDivisions((value) => !value)}>{showAllDivisions ? 'Less' : 'All 14'}</button></div>
        <nav className="division-nav" aria-label="Operational divisions">
          <button className={activeDivision === 'all' && view === 'challenges' ? 'division-active' : ''} onClick={() => chooseDivision('all')}><span className="division-icon all-icon">◎</span>All divisions<span className="division-count">{challenges.length}</span></button>
          {visibleDivisions.map((division) => <button key={division.id} className={activeDivision === division.id && view === 'challenges' ? 'division-active' : ''} onClick={() => chooseDivision(division.id)}><span className="division-icon">{division.short}</span><span className="division-name">{division.label}</span><span className="division-count">{divisionCounts.get(division.id) ?? 0}</span></button>)}
          {!showAllDivisions && <button className="show-all" onClick={() => setShowAllDivisions(true)}>Show remaining {Math.max(0, DIVISIONS.length - 3)} divisions <Icon name="chevron" size={14}/></button>}
        </nav>
        <div className="sidebar-bottom"><div className="system-indicator"><span className="pulse-dot"/><span>PUBLIC CATALOG ONLINE</span></div><div className="sidebar-version">Platform preview · v0.1.0</div></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumbs"><span>Adversarial-OPSEC</span><Icon name="chevron" size={14}/><strong>{selectedChallenge ? selectedChallenge.challenge_id : titleCase(view)}</strong></div><div className="topbar-right"><span className="public-mode"><span/>PUBLIC DEMO MODE</span><a href="https://github.com/DRA3V50/Adversarial-OPSEC" target="_blank" rel="noreferrer" className="github-link">Repository <Icon name="external" size={14}/></a><div className="avatar">AO</div></div></header>
        <div className="content-wrap">
          <div className="service-notice"><Icon name="info" size={16}/><span><strong>Demonstrator build:</strong> public catalog and challenge content are active. Participant accounts, private submissions, persistent scoring, and remote lab sessions are not connected yet.</span></div>

          {loadError && <div className="error-banner"><Icon name="info"/><div><strong>Challenge catalog could not be loaded</strong><p>{loadError} Run the catalog-generation command described in the web portal README, then refresh this page.</p></div></div>}
          {!catalog && !loadError && <div className="loading-state"><div className="spinner"/><span>Loading validated challenge catalog…</span></div>}

          {catalog && selectedChallenge && <ChallengeDetail challenge={selectedChallenge} tab={detailTab} setTab={setDetailTab} onBack={() => {setSelectedChallenge(null); setView('challenges');}} onBrowseTools={() => {setSelectedChallenge(null); setView('tools');}}/>}

          {catalog && !selectedChallenge && view === 'overview' && <>
            <section className="welcome-block"><div className="welcome-copy"><div className="overline"><span className="overline-line"/>CYBERSECURITY OPERATIONS & INTELLIGENCE</div><h1>Mission control for<br/><span>security operations.</span></h1><p>Explore practical investigations, technical assessments, and adversarial security training across the full operational landscape.</p><div className="welcome-actions"><button className="primary-button" onClick={() => {setView('challenges'); resetFilters();}}>Explore challenge catalog <Icon name="arrow" size={16}/></button><button className="secondary-button" onClick={() => setView('learning')}>Explore learning paths</button></div></div><div className="welcome-visual"><div className="radar-grid"><div className="radar-ring ring-one"/><div className="radar-ring ring-two"/><div className="radar-ring ring-three"/><div className="radar-sweep"/><div className="radar-center"><Icon name="shield" size={32}/></div><span className="radar-label label-top">DEFENSIVE OPERATIONS</span><span className="radar-label label-right">THREAT ANALYSIS</span><span className="radar-label label-bottom">CONTROL VALIDATION</span><span className="radar-node node-one"/><span className="radar-node node-two"/><span className="radar-node node-three"/></div><div className="visual-caption"><span className="pulse-dot"/>SYSTEM OVERVIEW <span>·</span> SYNTHETIC DATA ONLY</div></div></section>
            <section className="metric-grid"><div className="metric-card"><span className="metric-label">OPERATIONAL DIVISIONS</span><strong>14</strong><span className="metric-foot">Full Version 1.0 scope</span></div><div className="metric-card"><span className="metric-label">DIFFICULTY TIERS</span><strong>04</strong><span className="metric-foot">Beginner through Expert</span></div><div className="metric-card"><span className="metric-label">CATALOG ENTRIES</span><strong>{challenges.length.toString().padStart(2, '0')}</strong><span className="metric-foot">{challenges.filter((item) => item.demo_only).length} draft demonstration</span></div><div className="metric-card"><span className="metric-label">REMOTE LAB SESSIONS</span><strong>00</strong><span className="metric-foot">Lab service not connected</span></div></section>
            <section className="section-block"><div className="section-header"><div><div className="overline small-overline">DISCOVER & DEPLOY</div><h2>Operational divisions</h2><p>Choose a discipline to explore its available training and investigations.</p></div><button className="quiet-link" onClick={() => { setShowAllDivisions(true); setActiveDivision('all'); setView('challenges'); }}>View all divisions <Icon name="arrow" size={15}/></button></div><div className="division-cards">{DIVISIONS.slice(0, 6).map((division, index) => <button className="division-card" key={division.id} onClick={() => chooseDivision(division.id)}><span className="division-card-index">{String(index + 1).padStart(2, '0')}</span><span className="division-card-icon"><Icon name={index === 0 ? 'shield' : index === 1 ? 'search' : index === 2 ? 'layers' : index === 3 ? 'file' : index === 4 ? 'network' : 'sliders'} size={20}/></span><strong>{division.label}</strong><p>{division.description}</p><span className="division-card-bottom">{divisionCounts.get(division.id) ?? 0} available catalog entries <Icon name="arrow" size={14}/></span></button>)}</div></section>
            <section className="section-block featured-section"><div className="section-header"><div><div className="overline small-overline">FIRST CONTENT INTEGRATION</div><h2>Featured demonstration</h2><p>The first challenge package connected to the browser catalog.</p></div><button className="quiet-link" onClick={() => setView('challenges')}>Open catalog <Icon name="arrow" size={15}/></button></div><div className="featured-grid">{challenges.slice(0, 1).map((challenge) => <ChallengeCard challenge={challenge} onOpen={openChallenge} key={challenge.challenge_id}/>)}<div className="future-card"><div className="future-card-icon"><Icon name="layers" size={23}/></div><span className="eyebrow">NEXT PLATFORM CAPABILITY</span><h3>Case-driven learning</h3><p>Challenge pages will be generated from validated metadata and learning content. New approved cases will appear through the catalog publication pipeline.</p><button className="text-button" onClick={() => setView('learning')}>Explore learning model <Icon name="arrow" size={15}/></button></div></div></section>
          </>}

          {catalog && !selectedChallenge && view === 'challenges' && <section className="catalog-page"><div className="page-heading"><div><div className="overline small-overline">DISCOVER & INVESTIGATE</div><h1>Challenge catalog</h1><p>Find exercises by division, difficulty, operating environment, and required tools.</p></div><span className="catalog-total">{filteredChallenges.length} <small>matching entries</small></span></div><div className="filter-panel"><div className="search-field"><Icon name="search" size={18}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search challenges, subjects, tools…" aria-label="Search challenges"/></div><div className="filter-row"><label><span>Operational division</span><select value={activeDivision} onChange={(event) => setActiveDivision(event.target.value)}><option value="all">All divisions</option>{DIVISIONS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label><label><span>Difficulty</span><select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="all">All difficulties</option>{DIFFICULTIES.map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}</select></label><label><span>Required / optional tool</span><select value={tool} onChange={(event) => setTool(event.target.value)}><option value="all">All tools</option>{availableTools.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label><span>Environment</span><select value={environment} onChange={(event) => setEnvironment(event.target.value)}><option value="all">All environments</option>{availableEnvironments.map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}</select></label><button className="clear-filters" onClick={resetFilters}><Icon name="close" size={14}/> Clear filters</button></div></div><div className="active-filter-line"><span>{activeDivision === 'all' ? 'All operational divisions' : DIVISIONS.find((item) => item.id === activeDivision)?.label}</span><span className="filter-divider">/</span><span>{difficulty === 'all' ? 'All difficulty levels' : titleCase(difficulty)}</span></div>{filteredChallenges.length ? <div className="challenge-grid">{filteredChallenges.map((challenge) => <ChallengeCard key={challenge.challenge_id} challenge={challenge} onOpen={openChallenge}/>)}</div> : <EmptyState title="No matching challenges" message="No current catalog entries match these filters. Clear the filters to see every available challenge, or check back when additional challenges are approved and published." actionLabel="Clear all filters" onAction={resetFilters}/>}</section>}

          {catalog && !selectedChallenge && view === 'tools' && <section className="tool-library-page">
            <div className="page-heading">
              <div><div className="overline small-overline">APPLICATION ECOSYSTEM</div><h1>Cybersecurity Tool Library</h1><p>Browse the applications associated with Adversarial-OPSEC training, investigations, and proposed laboratory profiles.</p></div>
              <span className="catalog-total">{TOOL_REGISTRY.length} <small>registered tools</small></span>
            </div>
            <div className="tool-library-notice"><Icon name="info" size={17}/><div><strong>Registry catalog — integrations not yet connected</strong><span>Application records identify separately maintained software; AOPSEC does not claim authorship or bundle third-party application code. Every profile uses original AOPSEC-authored learning guidance. No third-party GitHub repository or vendor-documentation links are embedded. Installation detection, browser launching, and remote workspace sessions are not implemented yet.</span></div></div>
            <div className="tool-library-filter-panel">
              <div className="search-field"><Icon name="search" size={18}/><input value={toolSearch} onChange={(event) => setToolSearch(event.target.value)} placeholder="Search tools, capabilities, environments…" aria-label="Search cybersecurity tools"/></div>
              <div className="tool-library-filter-row">
                <label><span>Tool category</span><select value={toolCategory} onChange={(event) => setToolCategory(event.target.value)}><option value="all">All 14 categories</option>{TOOL_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                <label><span>Operating environment</span><select value={toolPlatform} onChange={(event) => setToolPlatform(event.target.value)}><option value="all">All environments</option><option value="linux">Linux / Ubuntu / Kali</option><option value="windows">Windows</option><option value="macos">macOS</option><option value="browser">Browser / hosted service</option></select></label>
                <button className="clear-filters" onClick={resetToolFilters}><Icon name="close" size={14}/> Clear filters</button>
              </div>
            </div>
            <div className="tool-category-strip" aria-label="Tool category filters">
              <button className={toolCategory === 'all' ? 'active' : ''} onClick={() => setToolCategory('all')}>All categories <span>{TOOL_REGISTRY.length}</span></button>
              {TOOL_CATEGORIES.map((category) => <button key={category.id} className={toolCategory === category.id ? 'active' : ''} onClick={() => setToolCategory(category.id)}>{category.name}<span>{TOOL_REGISTRY.filter((entry) => entry.categoryId === category.id).length}</span></button>)}
            </div>
            <div className="tool-library-layout">
              <div className="tool-library-results">
                <div className="tool-result-heading"><div><h2>Registered applications</h2><p>Choose an application to inspect its requirements and laboratory boundary.</p></div><span>{filteredToolEntries.length} results</span></div>
                {filteredToolEntries.length ? <div className="registry-tool-grid">{filteredToolEntries.map((entry) => {
                  const category = TOOL_CATEGORIES.find((item) => item.id === entry.categoryId);
                  return <button type="button" key={entry.id} className={`registry-tool-card ${selectedRegistryTool?.id === entry.id ? 'selected' : ''}`} onClick={() => setSelectedToolId(entry.id)} aria-pressed={selectedRegistryTool?.id === entry.id}>
                    <div className="registry-tool-topline"><span>{category?.name ?? titleCase(entry.categoryId)}</span><span className="registry-state">CATALOG ONLY</span></div>
                    <h3>{entry.name}</h3>
                    <p>{entry.purpose}</p>
                    <div className="registry-tool-tags"><span>{toolAccessLabel(entry.accessMode)}</span><span>{entry.supportedOperatingSystems.slice(0, 2).join(' · ')}</span></div>
                  </button>;
                })}</div> : <EmptyState title="No tools match these filters" message="Try a different search term, operating environment, or category." actionLabel="Clear tool filters" onAction={resetToolFilters}/>}
              </div>
              <aside className="registry-tool-detail">
                {selectedRegistryTool ? <>
                  <div className="registry-detail-kicker">{TOOL_CATEGORIES.find((item) => item.id === selectedRegistryTool.categoryId)?.name ?? titleCase(selectedRegistryTool.categoryId)}</div>
                  <h2>{selectedRegistryTool.name}</h2>
                  <p className="registry-detail-purpose">{selectedRegistryTool.purpose}</p>
                  <div className="registry-detail-status"><span className="status-dot"/><div><strong>Catalog entry — integration not verified</strong><small>This is a separately maintained application. AOPSEC does not claim authorship or bundle its source code.</small></div></div>
                  <div className="registry-detail-block"><span className="meta-label">ACCESS MODEL</span><strong>{toolAccessLabel(selectedRegistryTool.accessMode)}</strong></div>
                  <div className="registry-detail-block"><span className="meta-label">SUPPORTED ENVIRONMENTS</span><strong>{selectedRegistryTool.supportedOperatingSystems.join(' · ')}</strong></div>
                  <div className="registry-detail-block"><span className="meta-label">PROPOSED WORKSPACE PROFILE</span><strong>{selectedRegistryTool.proposedWorkspaceProfile}</strong></div>
                  <div className="registry-detail-block"><span className="meta-label">LICENSING / ACCOUNT NOTES</span><p>{selectedRegistryTool.licenseNote}</p></div>
                  <div className="registry-safety"><Icon name="lock" size={16}/><div><strong>Safety boundary</strong><p>{selectedRegistryTool.safetyBoundary}</p></div></div>
                  <details className="aopsec-tool-guide">
                    <summary><span>AOPSEC ORIGINAL LEARNING MATERIAL</span><strong>Open Adversarial-OPSEC guide</strong></summary>
                    {(() => { const guide = buildAopsecToolGuide(selectedRegistryTool); return <div className="aopsec-tool-guide-content">
                      <p>{guide.overview}</p>
                      <h4>Learning objectives</h4><ul>{guide.objectives.map((item) => <li key={item}>{item}</li>)}</ul>
                      <h4>Prerequisites</h4><ul>{guide.prerequisites.map((item) => <li key={item}>{item}</li>)}</ul>
                      <h4>Guided workflow</h4><ol>{guide.workflow.map((item) => <li key={item}>{item}</li>)}</ol>
                      <h4>Evidence to retain</h4><ul>{guide.evidence.map((item) => <li key={item}>{item}</li>)}</ul>
                      <div className="aopsec-guide-exercise"><strong>AOPSEC practice activity</strong><p>{guide.exercise}</p></div>
                      <div className="aopsec-guide-boundary"><strong>Scope and safety</strong><p>{guide.safetyBoundary}</p></div>
                    </div>; })()}
                  </details>
                  <div className="registry-launch-state"><Icon name="info" size={15}/><span>{selectedRegistryTool.launchState === 'workspace-not-connected' ? 'Proposed remote workspace is not connected.' : 'No local detection or launch adapter is connected.'} This entry cannot launch the application yet.</span></div>
                </> : <EmptyState title="Select a tool" message="Choose a registered application to view its details."/>}
              </aside>
            </div>
          </section>}

          {catalog && !selectedChallenge && view === 'learning' && <section className="learning-page"><div className="page-heading"><div><div className="overline small-overline">INSTRUCTION MODEL</div><h1>Adaptive learning paths</h1><p>The portal is designed to adjust instruction depth to the selected difficulty and the learner's prerequisites.</p></div><span className="stage-pill">IMPLEMENTATION IN PROGRESS</span></div><div className="learning-level-selector"><span>Preview guidance level</span><div className="level-buttons">{DIFFICULTIES.map((level) => <button key={level} className={learningLevel === level ? 'active' : ''} onClick={() => setLearningLevel(level)}>{titleCase(level)}</button>)}</div></div><div className="learning-preview"><div className="learning-preview-heading"><div className="learning-icon"><Icon name="book" size={24}/></div><div><span className="eyebrow">{titleCase(learningLevel)} INSTRUCTION PROFILE</span><h2>{learningLevel === 'beginner' ? 'Build a strong foundation.' : learningLevel === 'intermediate' ? 'Connect the evidence.' : learningLevel === 'advanced' ? 'Work independently across sources.' : 'Demonstrate expert judgment.'}</h2></div></div><div className="learning-columns"><div><h3>Guidance model</h3><ul>{(learningLevel === 'beginner' ? ['Foundational terminology and prerequisites','Step-by-step tool demonstrations using safe sample data','Frequent checkpoints and contextual hints','Explanations of why each step matters'] : learningLevel === 'intermediate' ? ['Structured objectives and investigation milestones','Tool-specific guidance with limited hints','Multi-step evidence interpretation','Explicit separation of observations and inference'] : learningLevel === 'advanced' ? ['Reduced scaffolding and independent method selection','Multi-source correlation and troubleshooting','Deeper technical deliverables','Focused feedback on evidence quality'] : ['Minimal hints and complex enterprise-style scenarios','Independent execution and extensive evidence correlation','Defensible technical decisions under uncertainty','Rigorous assessment and professional reporting']).map((item) => <li key={item}>{item}</li>)}</ul></div><div><h3>Current implementation status</h3><p>The difficulty selector and this guidance preview are interactive. The versioned learning-content contract, contextual hint engine, tracked checkpoints, and personalized prerequisite recommendations are not implemented yet.</p><div className="implementation-note"><Icon name="info" size={16}/> No fake completion, participant score, or persistent progress is displayed.</div></div></div></div></section>}

          {catalog && !selectedChallenge && view === 'labs' && (
            <section className="labs-page">
              <div className="page-heading">
                <div>
                  <div className="overline small-overline">ISOLATED EXECUTION ENVIRONMENTS</div>
                  <h1>Laboratory workspaces</h1>
                  <p>Locally controlled browser-based Linux laboratory environment.</p>
                </div>
                <span className="stage-pill">
                  {import.meta.env.DEV ? 'LOCAL LAB POC' : 'LOCAL DEVELOPMENT ONLY'}
                </span>
              </div>

              <div className="lab-feature">
                <div className="lab-feature-symbol">
                  <Icon name="terminal" size={32}/>
                </div>
                <div>
                  <span className="eyebrow">LOCAL WORKSPACE</span>
                  <h2>Kali Linux browser desktop</h2>
                  <p>
                    This proof of concept launches an isolated Kali Linux desktop
                    through WSL2, TigerVNC, and noVNC. The controller and desktop
                    services bind to localhost only. This is a local development
                    integration, not a deployed multi-user remote workspace.
                  </p>
                  <div className="lab-tags">
                    <span>Kali Linux</span>
                    <span>WSL2</span>
                    <span>Localhost only</span>
                    <span>noVNC</span>
                    <span>Manual session control</span>
                  </div>
                </div>
              </div>

              <div className="lab-status-grid">
                <div>
                  <span className="meta-label">LAB CONTROLLER</span>
                  <strong>{labStatus?.controller === 'online' ? 'Online' : 'Unavailable'}</strong>
                  <small>127.0.0.1:8765</small>
                </div>

                <div>
                  <span className="meta-label">KALI VNC DESKTOP</span>
                  <strong>{labStatus?.vnc ? 'Running' : 'Stopped'}</strong>
                  <small>Local VNC service · Port 5901</small>
                </div>

                <div>
                  <span className="meta-label">BROWSER CONNECTION</span>
                  <strong>{labStatus?.websockify ? 'Available' : 'Unavailable'}</strong>
                  <small>Local noVNC gateway · Port 6080</small>
                </div>
              </div>

              <div className="lab-controls">
                <div className="section-heading">
                  <span className="section-index">01</span>
                  <div>
                    <h2>Workspace controls</h2>
                    <p>Manage your local Kali laboratory.</p>
                  </div>
                </div>

                {!import.meta.env.DEV && (
                  <div className="lab-unavailable">
                    <Icon name="info" size={20}/>
                    <div>
                      <strong>Local development connection only</strong>
                      <p>
                        The localhost controller is not accessed by the public
                        production portal. No remote laboratory service is deployed.
                      </p>
                    </div>
                  </div>
                )}

                {import.meta.env.DEV && (
                  <>
                    <div className="lab-action-row">
                      <button
                        className="primary-button"
                        disabled={labBusy || (labStatus?.vnc === true && labStatus?.websockify === true)}
                        onClick={() => void performLabAction('start')}
                      >
                        <Icon name="terminal" size={16}/>
                        {labBusy ? 'Working...' : 'Start laboratory'}
                      </button>

                      <button
                        className="secondary-button"
                        disabled={labBusy || !labStatus?.vnc}
                        onClick={() => void performLabAction('stop')}
                      >
                        Stop laboratory
                      </button>

                      <button
                        className="secondary-button"
                        disabled={labBusy || !labStatus}
                        onClick={() => void performLabAction('reset')}
                      >
                        Reset laboratory
                      </button>

                      <a
                        className={`secondary-button ${labStatus?.vnc && labStatus?.websockify && labStatus.desktop_url ? '' : 'lab-launch-disabled'}`}
                        href={labStatus?.desktop_url || undefined}
                        target="_blank"
                        rel="noreferrer"
                        aria-disabled={!labStatus?.vnc || !labStatus?.websockify || !labStatus?.desktop_url}
                        onClick={(event) => {
                          if (!labStatus?.vnc || !labStatus?.websockify || !labStatus.desktop_url) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <Icon name="monitor" size={16}/>
                        Open Kali desktop
                        <Icon name="external" size={14}/>
                      </a>
                    </div>

                    {labMessage && (
                      <div className="lab-feedback success-feedback">
                        <Icon name="check" size={16}/>
                        {labMessage}
                      </div>
                    )}

                    {labError && (
                      <div className="lab-feedback error-feedback">
                        <Icon name="info" size={16}/>
                        {labError}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="safety-panel">
                <Icon name="lock" size={19}/>
                <div>
                  <strong>Isolation and authorization requirements</strong>
                  <p>
                    This local proof of concept does not authorize testing against
                    public systems. Security tools must be used only against explicitly
                    authorized isolated lab targets. The local VNC and controller
                    services must remain bound to localhost and must never be exposed
                    through public port forwarding.
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>
        <footer className="footer"><span>ADVERSARIAL-OPSEC <span className="footer-separator">/</span> BROWSER PORTAL PREVIEW</span><span>Public catalog · No accounts or remote labs connected</span></footer>
      </main>
    </div>
  );
}

export default App;
