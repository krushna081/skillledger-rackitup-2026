/**
 * SkillLedger Evidence Engine
 * Fetches live public GitHub repositories (with graceful fallback),
 * extracts verified skill evidence vs resume-only claims,
 * scores JD readiness, and generates a 7-day proof-building roadmap.
 */

export const SKILL_TAXONOMY = [
  { name: 'React', aliases: ['react', 'reactjs', 'react.js', 'jsx'] },
  { name: 'Next.js', aliases: ['next', 'nextjs', 'next.js'] },
  { name: 'TypeScript', aliases: ['typescript', 'ts'] },
  { name: 'JavaScript', aliases: ['javascript', 'js', 'es6'] },
  { name: 'Node.js', aliases: ['node', 'nodejs', 'node.js', 'express'] },
  { name: 'Python', aliases: ['python', 'py', 'django', 'flask', 'fastapi'] },
  { name: 'FastAPI', aliases: ['fastapi'] },
  { name: 'SQL / PostgreSQL', aliases: ['sql', 'postgres', 'postgresql', 'mysql', 'sqlite', 'supabase'] },
  { name: 'MongoDB', aliases: ['mongodb', 'mongo', 'mongoose'] },
  { name: 'REST APIs', aliases: ['rest', 'api', 'apis', 'graphql', 'backend'] },
  { name: 'Docker', aliases: ['docker', 'dockerfile', 'container'] },
  { name: 'Git & CI/CD', aliases: ['git', 'github', 'actions', 'ci/cd', 'workflow'] },
  { name: 'Cloud / Deploy', aliases: ['aws', 'vercel', 'netlify', 'render', 'cloud', 'linux'] },
  { name: 'Machine Learning', aliases: ['ml', 'machine learning', 'scikit', 'pytorch', 'tensorflow', 'llm', 'rag', 'ai'] },
  { name: 'Testing', aliases: ['jest', 'vitest', 'pytest', 'playwright', 'unit test', 'testing'] },
  { name: 'HTML / CSS', aliases: ['html', 'css', 'tailwind', 'scss'] },
];

export const ROLE_PRESETS = {
  fullstack: {
    title: 'Full-Stack SDE (Fresher / Intern)',
    company: 'TechScale India',
    minCgpa: 7.0,
    maxBacklogs: 0,
    jd: `Looking for a Full-Stack Developer skilled in React, JavaScript, TypeScript, Node.js, REST APIs, SQL / PostgreSQL, Git & CI/CD, Testing, and Cloud / Deploy (Vercel or AWS). Must show working deployed projects and clean GitHub commit history.`,
  },
  backend: {
    title: 'Backend & Cloud Engineer',
    company: 'CloudPulse Labs',
    minCgpa: 7.5,
    maxBacklogs: 0,
    jd: `Hiring Backend Engineers proficient in Node.js or Python, FastAPI, REST APIs, SQL / PostgreSQL, MongoDB, Docker, Git & CI/CD, Testing, and Cloud / Deploy.`,
  },
  aiml: {
    title: 'Applied AI / ML Engineer',
    company: 'IndicAI Systems',
    minCgpa: 7.0,
    maxBacklogs: 0,
    jd: `Seeking Applied AI builders with Python, FastAPI, Machine Learning, REST APIs, SQL / PostgreSQL, Docker, React, and Git & CI/CD.`,
  },
};

export const SAMPLE_CANDIDATES = {
  fullstack_student: {
    name: 'Aarav Kulkarni',
    college: 'Pune Institute of Computer Technology',
    branch: 'B.E. Computer Engineering (Sem 7)',
    cgpa: 8.2,
    backlogs: 0,
    githubUser: 'aarav-dev-sample',
    claimedSkills: 'React, JavaScript, TypeScript, Node.js, Docker, SQL / PostgreSQL, Testing, AWS',
    repos: [
      {
        name: 'campus-queue-tracker',
        html_url: 'https://github.com/example/campus-queue-tracker',
        description: 'Live canteen & lab queue manager built with React, Node.js, Express and REST APIs deployed on Vercel.',
        language: 'JavaScript',
        topics: ['react', 'nodejs', 'rest', 'vercel'],
        stargazers_count: 14,
        updated_at: '2026-12-10T10:00:00Z',
        has_live: true,
      },
      {
        name: 'hostel-expense-splitter',
        html_url: 'https://github.com/example/hostel-expense-splitter',
        description: 'Mobile-first expense ledger in React, HTML / CSS, Tailwind and localStorage with GitHub Actions.',
        language: 'HTML',
        topics: ['react', 'tailwind', 'css', 'github', 'actions'],
        stargazers_count: 8,
        updated_at: '2026-11-28T16:20:00Z',
        has_live: true,
      },
      {
        name: 'notes-api-starter',
        html_url: 'https://github.com/example/notes-api-starter',
        description: 'Express REST API with PostgreSQL schema and JWT auth.',
        language: 'JavaScript',
        topics: ['nodejs', 'postgresql', 'api'],
        stargazers_count: 5,
        updated_at: '2026-10-15T12:00:00Z',
        has_live: false,
      },
    ],
  },
  aiml_student: {
    name: 'Sneha Deshmukh',
    college: 'VJTI Mumbai',
    branch: 'B.Tech IT (Sem 7)',
    cgpa: 8.7,
    backlogs: 0,
    githubUser: 'sneha-ai-sample',
    claimedSkills: 'Python, FastAPI, Machine Learning, Docker, SQL / PostgreSQL, React, Git',
    repos: [
      {
        name: 'marathi-ocr-invoice-helper',
        html_url: 'https://github.com/example/marathi-ocr-invoice-helper',
        description: 'Python & FastAPI service for bill extraction with Machine Learning OCR and PyTorch classifier.',
        language: 'Python',
        topics: ['python', 'fastapi', 'ml', 'pytorch', 'api'],
        stargazers_count: 23,
        updated_at: '2026-12-11T09:00:00Z',
        has_live: true,
      },
      {
        name: 'rag-syllabus-bot',
        html_url: 'https://github.com/example/rag-syllabus-bot',
        description: 'LLM & RAG study assistant built with Python, SQLite and GitHub Actions.',
        language: 'Python',
        topics: ['rag', 'llm', 'sqlite', 'github'],
        stargazers_count: 11,
        updated_at: '2026-12-01T14:30:00Z',
        has_live: false,
      },
    ],
  },
};

export async function fetchGitHubEvidence(username) {
  const clean = username.trim().replace(/^@/, '');
  if (!clean) {
    throw new Error('Enter a GitHub username to fetch live repository evidence.');
  }

  const res = await fetch(`https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=30`, {
    headers: { Accept: 'application/vnd.github+json' },
  });

  if (!res.ok) {
    if (res.status === 404) throw new Error(`GitHub user "${clean}" was not found.`);
    if (res.status === 403) throw new Error('GitHub API rate limit reached. Try a sample profile or wait a minute.');
    throw new Error(`GitHub API error (${res.status}).`);
  }

  const raw = await res.json();
  const repos = raw
    .filter((r) => !r.fork)
    .slice(0, 20)
    .map((r) => ({
      name: r.name,
      html_url: r.html_url,
      description: r.description || '',
      language: r.language || '',
      topics: Array.isArray(r.topics) ? r.topics : [],
      stargazers_count: r.stargazers_count || 0,
      updated_at: r.updated_at,
      has_live: Boolean(r.homepage),
      homepage: r.homepage || '',
    }));

  return repos;
}

function textMatchesSkill(text, skillObj) {
  const lower = ` ${text.toLowerCase()} `;
  return skillObj.aliases.some((alias) => {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i');
    return re.test(lower);
  });
}

export function analyzeSkillLedger({
  repos,
  claimedSkillsText,
  jdText,
  cgpa,
  backlogs,
  minCgpa,
  maxBacklogs,
  appealedSkills = [],
}) {
  // 1. Extract required skills from JD
  const requiredSkills = SKILL_TAXONOMY.filter((s) => textMatchesSkill(jdText, s));
  const targetSkills = requiredSkills.length > 0 ? requiredSkills : SKILL_TAXONOMY.slice(0, 8);

  // 2. Parse claimed skills
  const claimedSet = new Set(
    SKILL_TAXONOMY.filter((s) => textMatchesSkill(claimedSkillsText, s)).map((s) => s.name)
  );

  // 3. Match each required skill against actual GitHub repos
  const breakdown = targetSkills.map((skill) => {
    const matchingRepos = repos.filter((repo) => {
      const combined = [repo.name, repo.description, repo.language, ...(repo.topics || [])].join(' ');
      return textMatchesSkill(combined, skill);
    });

    const appealed = appealedSkills.find((a) => a.skill === skill.name);

    let state = 'MISSING';
    if (matchingRepos.length > 0 || appealed) {
      state = 'VERIFIED';
    } else if (claimedSet.has(skill.name)) {
      state = 'CLAIMED';
    }

    return {
      skill: skill.name,
      state,
      evidenceRepos: matchingRepos,
      appealNote: appealed ? appealed.proofUrl : null,
      isClaimedOnResume: claimedSet.has(skill.name),
    };
  });

  const verifiedCount = breakdown.filter((b) => b.state === 'VERIFIED').length;
  const claimedOnlyCount = breakdown.filter((b) => b.state === 'CLAIMED').length;
  const missingCount = breakdown.filter((b) => b.state === 'MISSING').length;
  const total = breakdown.length || 1;

  // Verified skills earn full weight (1.0), claimed-only earn partial (0.35), missing earn 0
  const readinessScore = Math.round(((verifiedCount + claimedOnlyCount * 0.35) / total) * 100);
  const evidenceCoverage = Math.round((verifiedCount / total) * 100);

  // 4. Generate 7-Day Focused Prep & Proof Roadmap from actual gaps
  const gaps = breakdown.filter((b) => b.state !== 'VERIFIED');
  const roadmap = buildSevenDayRoadmap(gaps);

  // 5. Campus T&P Eligibility Rules check
  const rules = [
    {
      id: 'cgpa',
      label: `Minimum CGPA ≥ ${minCgpa.toFixed(1)}`,
      actual: `Student CGPA: ${Number(cgpa).toFixed(2)}`,
      passed: Number(cgpa) >= Number(minCgpa),
    },
    {
      id: 'backlogs',
      label: `Active Backlogs ≤ ${maxBacklogs}`,
      actual: `Active Backlogs: ${backlogs}`,
      passed: Number(backlogs) <= Number(maxBacklogs),
    },
    {
      id: 'evidence',
      label: 'Verified Evidence Coverage ≥ 60%',
      actual: `Verified Coverage: ${evidenceCoverage}% (${verifiedCount}/${total} skills)`,
      passed: evidenceCoverage >= 60,
    },
    {
      id: 'repos',
      label: 'At least 2 Public Project Repositories',
      actual: `Public Repos Found: ${repos.length}`,
      passed: repos.length >= 2,
    },
  ];

  const eligible = rules.every((r) => r.passed);

  return {
    breakdown,
    verifiedCount,
    claimedOnlyCount,
    missingCount,
    total,
    readinessScore,
    evidenceCoverage,
    roadmap,
    rules,
    eligible,
  };
}

function buildSevenDayRoadmap(gaps) {
  if (gaps.length === 0) {
    return [
      { day: 'Day 1–2', focus: 'Polish Live Demos & READMEs', task: 'Add architecture diagrams and live preview links to top 2 repositories.' },
      { day: 'Day 3–4', focus: 'System Design & Trade-off Prep', task: 'Document API latency, schema choices, and edge cases from your projects.' },
      { day: 'Day 5–7', focus: 'Mock Technical Walkthroughs', task: 'Practice 3-minute live project demos and Q&A for recruiter interviews.' },
    ];
  }

  const days = [
    'Day 1–2',
    'Day 3–4',
    'Day 5',
    'Day 6',
    'Day 7',
  ];

  return gaps.slice(0, 5).map((gap, i) => {
    const action =
      gap.state === 'CLAIMED'
        ? `Upgrade "${gap.skill}" from Claimed-Only to Verified by pushing a working module + README to GitHub.`
        : `Build a focused mini-artifact demonstrating "${gap.skill}" and commit with tests and screenshots.`;
    return {
      day: days[i] || `Day ${i + 1}`,
      focus: `${gap.skill} (${gap.state === 'CLAIMED' ? 'Needs Proof' : 'Missing Gap'})`,
      task: action,
    };
  });
}
