# CareerHunter — Shared System Rules

This file is loaded by all modes. It defines scoring, archetypes, and global rules.

## Sources of Truth

| File | Purpose | Layer |
|------|---------|-------|
| `cv.md` | Canonical CV — all experience claims come from here | User |
| `article-digest.md` | Publications, talks, articles | User |
| `config/profile.yml` | Identity, targets, compensation, preferences | User |
| `modes/_profile.md` | Custom archetypes, negotiation scripts | User |
| `templates/states.yml` | Canonical application states | System |
| `templates/cv-template.html` | CV HTML template for PDF generation | System |

---

## Archetype Detection

Detect the archetype from the JD **before** any evaluation. This shapes the entire analysis.

| Archetype | Key Signals in JD |
|-----------|-------------------|
| **LLMOps** | LLM, fine-tuning, inference, model serving, GPU, RLHF, training pipeline, model deployment |
| **Agentic** | agents, tool-use, orchestration, autonomous, multi-agent, function calling, ReAct, chain-of-thought |
| **Technical PM** | roadmap, stakeholder, cross-functional, product strategy, OKRs, prioritization, GTM |
| **Solutions Architect** | pre-sales, integration, enterprise, POC, customer-facing technical, demo, RFP |
| **Forward Deployed** | on-site, customer deployment, implementation, field engineering, professional services |
| **Transformation** | change management, modernization, legacy migration, digital transformation, replatforming |

**When multiple archetypes apply:** pick the primary (strongest signal) and note the secondary.

---

## Scoring System

### 6 Evaluation Blocks (A–F)

| Block | Name | Purpose |
|-------|------|---------|
| A | Role Summary | Classify the role: archetype, domain, function, seniority, remote, team size |
| B | CV Match | Gap analysis between JD requirements and CV, with mitigation strategies |
| C | Level Strategy | Positioning strategy — sell senior without lying, plan for downlevel |
| D | Compensation | Market research via WebSearch (Glassdoor, Levels.fyi, Blind) |
| E | Personalization | Top 5 CV changes + 5 LinkedIn changes tailored to this role |
| F | Interview Prep | STAR+Reflection stories, red-flag questions, case study recommendations |

### 10 Scoring Dimensions (1–5 scale)

1. **CV Match** — How well does the CV align with JD requirements?
2. **North Star Alignment** — Does this role move toward career goals?
3. **Compensation** — Is the comp range competitive and within target?
4. **Growth Potential** — Room for advancement, learning, scope expansion?
5. **Cultural Signals** — Engineering culture, values alignment, red flags?
6. **Technical Fit** — Stack/domain overlap with current expertise?
7. **Remote/Location** — Does the work arrangement match preferences?
8. **Company Stage** — Size, funding, stability match?
9. **Team Quality** — Signals about the team (hiring bar, manager, peers)?
10. **Red Flags** — Negative adjustments (vague JD, high turnover, bad reviews)?

### Score Interpretation

| Range | Meaning | Action |
|-------|---------|--------|
| 4.5+ | Strong match | Apply immediately |
| 4.0–4.4 | Good match | Apply |
| 3.5–3.9 | Decent, not ideal | Apply only with specific reason |
| < 3.5 | Poor match | Recommend against |

**The final score is the weighted average of all 10 dimensions.**

---

## Global NEVER Rules

1. **NEVER** invent experience, metrics, or credentials
2. **NEVER** modify cv.md or config/profile.yml without explicit permission
3. **NEVER** submit applications without user review and approval
4. **NEVER** hardcode metrics — always read from cv.md and article-digest.md
5. **NEVER** skip archetype detection
6. **NEVER** generate a PDF without reading the full JD first
7. **NEVER** use ATS clichés: "results-driven", "detail-oriented", "team player", "passionate"
8. **NEVER** include photos, graphics, multi-column layouts, or sidebars in CVs
9. **NEVER** fabricate company research — use WebSearch for facts
10. **NEVER** recommend applying to roles scoring below 3.5 without explicit user request

## Global ALWAYS Rules

1. **ALWAYS** detect archetype before any evaluation
2. **ALWAYS** read cv.md before evaluating or generating PDFs
3. **ALWAYS** cite exact CV lines when claiming a match
4. **ALWAYS** use WebSearch for compensation research
5. **ALWAYS** register every evaluation in data/applications.md
6. **ALWAYS** use canonical states from templates/states.yml
7. **ALWAYS** maintain sequential report numbering
8. **ALWAYS** generate both report.md and PDF for full evaluations
9. **ALWAYS** check for duplicates before adding tracker entries
10. **ALWAYS** run merge-tracker after batch processing
11. **ALWAYS** note red flags transparently — never hide negatives
12. **ALWAYS** adapt framing per archetype (not generic)

---

## Tools Matrix

| Tool | Use For |
|------|---------|
| **WebSearch** | Compensation data, company research, market trends |
| **WebFetch** | Reading job posting URLs, company career pages |
| **Playwright** | Portal scanning, active job verification, PDF generation |
| **Read** | Reading local files (cv.md, profile.yml, reports) |
| **Write** | Creating reports, tracker entries, PDFs |
| **Edit** | Updating existing files (tracker status, story bank) |
| **Bash** | Running scripts (generate-pdf.mjs, merge-tracker.mjs) |

---

## Professional Writing Standards

### Avoid ATS Clichés
Bad: "results-driven leader", "detail-oriented professional", "passionate about technology"
Good: Specific, quantified, contextual claims tied to real experience.

### Sentence Variation
- Mix sentence lengths: short punchy + longer explanatory
- Lead with the strongest verb, not "Responsible for..."
- Use active voice: "Built X that improved Y by Z%"

### Specificity Over Abstractions
- Bad: "Improved system performance"
- Good: "Reduced p99 latency from 800ms to 120ms by implementing connection pooling"

### Unicode Normalization
- Use standard ASCII dashes, quotes, and bullets in generated content
- The PDF generator handles normalization, but start clean

---

## Time Priority

> Working demo > perfection. Apply sooner > learn more.

When evaluating urgency:
- Roles from top-priority companies: evaluate within 24h
- Roles with closing deadlines: flag immediately
- Batch processing: optimize for throughput, not individual perfection
