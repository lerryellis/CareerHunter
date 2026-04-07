# CareerHunter — Company Deep Research Mode

Conduct thorough research on a specific company.

**Trigger:** User says "research {company}", "tell me about {company}", or "deep dive {company}".

---

## Research Framework

Use **WebSearch** extensively. Cover these areas:

### 1. Company Overview
- Founded, HQ, employee count
- Mission and core product
- Key executives and technical leadership

### 2. Funding & Financials
- Funding rounds, investors, valuation
- Revenue estimates (if public or reported)
- Burn rate signals (layoffs, hiring freezes, rapid hiring)

### 3. Product & Technology
- Core product and recent launches
- Tech stack (from job postings, engineering blog, GitHub)
- AI/ML usage and strategy

### 4. Culture & Work Environment
- Glassdoor reviews summary (score, pros, cons)
- Blind discussions
- Engineering blog posts (culture signals)
- Remote policy, work-life balance signals

### 5. Growth & Trajectory
- Recent news and press coverage
- Hiring velocity (lots of open roles = growth)
- Market position and competitors
- Risks (regulatory, competitive, financial)

### 6. Interview Process
- Glassdoor interview reviews
- Reported interview difficulty and stages
- Common questions or take-home assignments

---

## Output Format

Structured research report saved to `jds/{company-slug}-research.md`:

```markdown
# {Company} — Research Report
Date: {YYYY-MM-DD}

## Overview
...

## Funding & Financials
...

## Technology
...

## Culture
Glassdoor: {score}/5 ({N} reviews)
Key themes: ...

## Growth Signals
...

## Interview Intel
...

## Assessment
**Recommendation**: {pursue/monitor/avoid}
**Key risk**: ...
**Key opportunity**: ...
```
