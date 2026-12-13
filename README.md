# SkillLedger — Evidence-Backed Student Placement & Skill-Gap Analyzer

Built for **Rack It Up 2026** (Theme: **Student Life & Learning**) by **Team Agents** (*Krushna Jadhav, Nishant Bhalsing, Ritesh Thorat*).

## Problem
Engineering students across India apply to campus placement drives with static PDF resumes full of unverified skill claims, while T&P eligibility filters rely on rigid rules and students discover missing skills too late in hiring season.

## Solution
**SkillLedger** turns public GitHub repositories and live project links into a verifiable placement readiness report:
1. **Live GitHub Evidence Fetcher:** Pulls public repositories, languages, topics, and stars via the GitHub REST API (plus 1-click sample student profiles).
2. **3-State Skill Verification (`VERIFIED` / `CLAIMED` / `MISSING`):** Matches target Job Description skills against real code repositories vs resume-only claims.
3. **7-Day Focused Prep & Proof Roadmap:** Generates actionable daily milestones to convert `CLAIMED` and `MISSING` skills into shipped repository proof.
4. **Campus Drive Eligibility & Evidence Appeal:** Explains exact pass/fail drive rules (CGPA, backlogs, verified evidence coverage) and lets students submit proof links for missing skills.
5. **Exportable Recruiter Proof Card:** Generates a structured JSON proof card linking every verified skill directly to its repository URL.

## Tech Stack
- **Frontend:** React 18, Vite, Lucide Icons
- **Evidence API:** GitHub REST API (`api.github.com`)
- **Analysis Engine:** Deterministic skill-taxonomy matcher, JD gap scorer, 7-day roadmap generator

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
```
Deploy `dist/` to Vercel, Netlify, Cloudflare Pages, or Rack'Em.
