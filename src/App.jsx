import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  GitBranch,
  GraduationCap,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  ROLE_PRESETS,
  SAMPLE_CANDIDATES,
  analyzeSkillLedger,
  fetchGitHubEvidence,
} from './utils/skillEngine';

export default function App() {
  const [activeTab, setActiveTab] = useState('analyze');
  const [studentName, setStudentName] = useState(SAMPLE_CANDIDATES.fullstack_student.name);
  const [college, setCollege] = useState(SAMPLE_CANDIDATES.fullstack_student.college);
  const [cgpa, setCgpa] = useState(SAMPLE_CANDIDATES.fullstack_student.cgpa);
  const [backlogs, setBacklogs] = useState(SAMPLE_CANDIDATES.fullstack_student.backlogs);
  const [githubInput, setGithubInput] = useState('krushna081');
  const [claimedSkills, setClaimedSkills] = useState(
    SAMPLE_CANDIDATES.fullstack_student.claimedSkills
  );
  const [repos, setRepos] = useState(SAMPLE_CANDIDATES.fullstack_student.repos);
  const [repoSourceLabel, setRepoSourceLabel] = useState('Sample Student Profile');

  const [roleKey, setRoleKey] = useState('fullstack');
  const [jdText, setJdText] = useState(ROLE_PRESETS.fullstack.jd);
  const [minCgpa, setMinCgpa] = useState(ROLE_PRESETS.fullstack.minCgpa);
  const [maxBacklogs, setMaxBacklogs] = useState(ROLE_PRESETS.fullstack.maxBacklogs);

  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState('ALL');
  const [appealedSkills, setAppealedSkills] = useState([]);
  const [appealSkillName, setAppealSkillName] = useState('');
  const [appealProofUrl, setAppealProofUrl] = useState('');

  const analysis = useMemo(
    () =>
      analyzeSkillLedger({
        repos,
        claimedSkillsText: claimedSkills,
        jdText,
        cgpa,
        backlogs,
        minCgpa,
        maxBacklogs,
        appealedSkills,
      }),
    [repos, claimedSkills, jdText, cgpa, backlogs, minCgpa, maxBacklogs, appealedSkills]
  );

  async function handleFetchGitHub() {
    setIsFetching(true);
    setFetchError('');
    try {
      const liveRepos = await fetchGitHubEvidence(githubInput);
      setRepos(liveRepos);
      setRepoSourceLabel(`Live GitHub: @${githubInput.trim().replace(/^@/, '')}`);
    } catch (err) {
      setFetchError(err.message || 'Unable to fetch GitHub repositories.');
    } finally {
      setIsFetching(false);
    }
  }

  function loadSample(key) {
    const c = SAMPLE_CANDIDATES[key];
    setFetchError('');
    setStudentName(c.name);
    setCollege(c.college);
    setCgpa(c.cgpa);
    setBacklogs(c.backlogs);
    setClaimedSkills(c.claimedSkills);
    setRepos(c.repos);
    setRepoSourceLabel(`Sample Profile: ${c.name}`);
    setAppealedSkills([]);
  }

  function handleRoleChange(nextKey) {
    setRoleKey(nextKey);
    const preset = ROLE_PRESETS[nextKey];
    if (preset) {
      setJdText(preset.jd);
      setMinCgpa(preset.minCgpa);
      setMaxBacklogs(preset.maxBacklogs);
    }
  }

  function handleAddAppeal(e) {
    e.preventDefault();
    const skill = appealSkillName || analysis.breakdown.find((b) => b.state !== 'VERIFIED')?.skill;
    if (!skill || !appealProofUrl.trim()) return;
    setAppealedSkills((prev) => [...prev.filter((a) => a.skill !== skill), { skill, proofUrl: appealProofUrl.trim() }]);
    setAppealProofUrl('');
  }

  function exportProofCard() {
    const payload = {
      generatedAt: new Date().toISOString(),
      candidate: { studentName, college, cgpa, backlogs, repoSourceLabel },
      targetRole: ROLE_PRESETS[roleKey]?.title || 'Custom Role',
      readinessScore: analysis.readinessScore,
      evidenceCoverage: analysis.evidenceCoverage,
      eligibleForDrive: analysis.eligible,
      skills: analysis.breakdown.map((b) => ({
        skill: b.skill,
        state: b.state,
        proofRepos: b.evidenceRepos.map((r) => r.html_url),
        appealProof: b.appealNote,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillledger-proof-${studentName.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filteredBreakdown = analysis.breakdown.filter(
    (b) => ledgerFilter === 'ALL' || b.state === ledgerFilter
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1>SkillLedger</h1>
            <p>Evidence-Backed Student Skill Verification, JD Gap Analyzer & Placement Proof Card</p>
          </div>
        </div>
        <div className="topbar-right">
          <span className="pill mint">
            <GitBranch size={14} /> {repoSourceLabel}
          </span>
          <span className="pill">
            Team: <strong className="mono">Agents</strong>
          </span>
        </div>
      </header>

      <nav className="nav-tabs">
        <button
          className={`tab-btn ${activeTab === 'analyze' ? 'active' : ''}`}
          onClick={() => setActiveTab('analyze')}
        >
          <Search size={16} /> Skill & JD Gap Analyzer
        </button>
        <button
          className={`tab-btn ${activeTab === 'ledger' ? 'active' : ''}`}
          onClick={() => setActiveTab('ledger')}
        >
          <FileCheck2 size={16} /> Recruiter Proof Card ({analysis.verifiedCount}/{analysis.total})
        </button>
        <button
          className={`tab-btn ${activeTab === 'eligibility' ? 'active' : ''}`}
          onClick={() => setActiveTab('eligibility')}
        >
          <Award size={16} /> Drive Eligibility & Appeals
        </button>
      </nav>

      <section className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Placement Readiness</div>
          <div className="kpi-value mint">{analysis.readinessScore}%</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Verified Skills (Repo Proof)</div>
          <div className="kpi-value mint">
            {analysis.verifiedCount} / {analysis.total}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Claimed Only (Needs Proof)</div>
          <div className="kpi-value amber">{analysis.claimedOnlyCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Missing JD Gaps</div>
          <div className="kpi-value danger">{analysis.missingCount}</div>
        </div>
      </section>

      {activeTab === 'analyze' && (
        <main className="main-grid">
          <section className="panel">
            <div className="panel-header">
              <h2>1. Student Evidence & Target JD</h2>
            </div>

            <div className="sample-strip">
              <button className="btn sm" onClick={() => loadSample('fullstack_student')}>
                <Sparkles size={14} /> Load Full-Stack Student
              </button>
              <button className="btn sm" onClick={() => loadSample('aiml_student')}>
                <Sparkles size={14} /> Load AI/ML Student
              </button>
            </div>

            <div className="field">
              <label>Fetch Live Public GitHub Repos</label>
              <div className="inline-row">
                <input
                  value={githubInput}
                  onChange={(e) => setGithubInput(e.target.value)}
                  placeholder="GitHub username (e.g. krushna081)"
                />
                <button className="btn primary" onClick={handleFetchGitHub} disabled={isFetching}>
                  <RefreshCw size={14} /> {isFetching ? 'Fetching...' : 'Fetch GitHub'}
                </button>
              </div>
            </div>

            {fetchError && <div className="error-box">{fetchError}</div>}

            <div className="grid-2">
              <div className="field">
                <label>Student Name</label>
                <input value={studentName} onChange={(e) => setStudentName(e.target.value)} />
              </div>
              <div className="field">
                <label>CGPA / Active Backlogs</label>
                <div className="inline-row">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={cgpa}
                    onChange={(e) => setCgpa(Number(e.target.value))}
                  />
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={backlogs}
                    onChange={(e) => setBacklogs(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <div className="field">
              <label>Resume Claimed Skills (Comma-Separated)</label>
              <input value={claimedSkills} onChange={(e) => setClaimedSkills(e.target.value)} />
            </div>

            <div className="field">
              <label>Target Placement Role Preset</label>
              <select value={roleKey} onChange={(e) => handleRoleChange(e.target.value)}>
                <option value="fullstack">Full-Stack SDE (TechScale India)</option>
                <option value="backend">Backend & Cloud Engineer (CloudPulse Labs)</option>
                <option value="aiml">Applied AI / ML Engineer (IndicAI Systems)</option>
              </select>
            </div>

            <div className="field">
              <label>Job Description (Editable)</label>
              <textarea value={jdText} onChange={(e) => setJdText(e.target.value)} />
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label>Detected Public Repositories ({repos.length})</label>
              <div className="repo-list">
                {repos.slice(0, 6).map((repo) => (
                  <div key={repo.name} className="repo-item">
                    <div className="repo-item-top">
                      <a href={repo.html_url} target="_blank" rel="noreferrer">
                        {repo.name}
                      </a>
                      <span className="mono" style={{ fontSize: '0.75rem', color: '#7EE0B8' }}>
                        {repo.language || 'Code'} · ★{repo.stargazers_count}
                      </span>
                    </div>
                    <p>{repo.description || 'Public GitHub repository'}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>2. Skill Verification Matrix & 7-Day Roadmap</h2>
              <span className="pill mint">
                <Target size={14} /> Evidence Coverage: {analysis.evidenceCoverage}%
              </span>
            </div>

            <div className="skill-grid">
              {analysis.breakdown.map((item) => (
                <div key={item.skill} className={`skill-card ${item.state}`}>
                  <div className="skill-top">
                    <span className="skill-name">{item.skill}</span>
                    <span className={`badge ${item.state}`}>
                      {item.state === 'VERIFIED' && <CheckCircle2 size={12} />}
                      {item.state === 'CLAIMED' && <AlertTriangle size={12} />}
                      {item.state === 'MISSING' && <ShieldAlert size={12} />}
                      {item.state}
                    </span>
                  </div>
                  <div className="skill-proof">
                    {item.state === 'VERIFIED' && item.evidenceRepos.length > 0 && (
                      <>
                        Backed by{' '}
                        <strong className="mono" style={{ color: '#F3F5F0' }}>
                          {item.evidenceRepos.map((r) => r.name).slice(0, 2).join(', ')}
                        </strong>
                      </>
                    )}
                    {item.state === 'VERIFIED' && item.appealNote && (
                      <>
                        Verified via appeal proof:{' '}
                        <span className="mono">{item.appealNote}</span>
                      </>
                    )}
                    {item.state === 'CLAIMED' &&
                      'Listed on resume, but zero matching public GitHub commits or demos yet.'}
                    {item.state === 'MISSING' &&
                      'Required by target JD; not found on resume or public repositories.'}
                  </div>
                </div>
              ))}
            </div>

            <div className="panel-header" style={{ marginTop: 10 }}>
              <h2>7-Day Proof-Building Prep Plan</h2>
            </div>

            <div className="roadmap-list">
              {analysis.roadmap.map((step) => (
                <div key={step.day} className="roadmap-row">
                  <div className="day-pill mono">{step.day}</div>
                  <div>
                    <h4>{step.focus}</h4>
                    <p>{step.task}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {activeTab === 'ledger' && (
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>{studentName} — Verified Skill Proof Card</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#8AA39A' }}>
                {college} · CGPA {Number(cgpa).toFixed(2)} · {repoSourceLabel}
              </p>
            </div>
            <div className="inline-row">
              <select
                value={ledgerFilter}
                onChange={(e) => setLedgerFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: '#0b1c17',
                  color: '#f3f5f0',
                }}
              >
                <option value="ALL">All Skills</option>
                <option value="VERIFIED">Verified Only</option>
                <option value="CLAIMED">Claimed Only</option>
                <option value="MISSING">Missing Only</option>
              </select>
              <button className="btn primary" onClick={exportProofCard}>
                <Download size={14} /> Export Proof JSON
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Required Skill</th>
                  <th>Evidence State</th>
                  <th>Resume Claim</th>
                  <th>Linked Proof Artifact</th>
                </tr>
              </thead>
              <tbody>
                {filteredBreakdown.map((row) => (
                  <tr key={row.skill}>
                    <td>
                      <strong>{row.skill}</strong>
                    </td>
                    <td>
                      <span className={`badge ${row.state}`}>{row.state}</span>
                    </td>
                    <td>{row.isClaimedOnResume ? 'Yes' : 'No'}</td>
                    <td>
                      {row.evidenceRepos.length > 0 ? (
                        row.evidenceRepos.slice(0, 2).map((r) => (
                          <a
                            key={r.name}
                            href={r.html_url}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: '#7EE0B8', marginRight: 12, textDecoration: 'none' }}
                          >
                            {r.name} <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
                          </a>
                        ))
                      ) : row.appealNote ? (
                        <span className="mono">{row.appealNote}</span>
                      ) : (
                        <span style={{ color: '#8AA39A' }}>No public repo proof linked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'eligibility' && (
        <section className="panel">
          <div className="panel-header">
            <h2>Campus Placement Drive Rule Check & Evidence Appeal</h2>
            <span className={`badge ${analysis.eligible ? 'VERIFIED' : 'MISSING'}`}>
              {analysis.eligible ? 'ELIGIBLE FOR DRIVE' : 'NOT YET ELIGIBLE'}
            </span>
          </div>

          {analysis.rules.map((rule) => (
            <div key={rule.id} className="rule-row">
              <div>
                <strong>{rule.label}</strong>
                <div style={{ fontSize: '0.82rem', color: '#8AA39A', marginTop: 2 }}>{rule.actual}</div>
              </div>
              <span className={`badge ${rule.passed ? 'VERIFIED' : 'MISSING'}`}>
                {rule.passed ? 'PASSED' : 'FAILED RULE'}
              </span>
            </div>
          ))}

          <div className="panel" style={{ marginTop: 18, background: '#0b1c17' }}>
            <div className="panel-header">
              <h2>Submit Skill Evidence Appeal</h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#8AA39A', marginTop: 0 }}>
              Have a live deployment, private internship repo, or hackathon project proving a Missing/Claimed skill? Attach its proof link to update your SkillLedger score.
            </p>
            <form onSubmit={handleAddAppeal} className="grid-2">
              <div className="field">
                <label>Skill to Verify</label>
                <select
                  value={appealSkillName}
                  onChange={(e) => setAppealSkillName(e.target.value)}
                >
                  <option value="">Select gap skill...</option>
                  {analysis.breakdown
                    .filter((b) => b.state !== 'VERIFIED')
                    .map((b) => (
                      <option key={b.skill} value={b.skill}>
                        {b.skill} ({b.state})
                      </option>
                    ))}
                </select>
              </div>
              <div className="field">
                <label>Project / Demo Proof URL</label>
                <div className="inline-row">
                  <input
                    value={appealProofUrl}
                    onChange={(e) => setAppealProofUrl(e.target.value)}
                    placeholder="https://github.com/..."
                  />
                  <button className="btn primary" type="submit">
                    Verify Proof
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
