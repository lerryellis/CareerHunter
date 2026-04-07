# Evaluation Report #042 — Anthropic, Senior Software Engineer

**Date:** 2026-04-07
**URL:** https://www.anthropic.com/careers/senior-software-engineer

---

## Block A — Role Summary

| Field | Value |
|-------|-------|
| **Archetype** | Agentic |
| **Domain** | AI Safety / LLM |
| **Function** | Engineering |
| **Seniority** | Senior |
| **Remote** | Hybrid (San Francisco) |
| **Team Size** | ~8-12 (estimated) |
| **TL;DR** | Build agent infrastructure for Claude, working on tool-use, orchestration, and reliability at scale |

---

## Block B — CV Match

### Strong Matches
- **Distributed systems**: CV shows 8+ years building distributed systems, p99 < 85ms inference platform (cv.md, line 18)
- **ML Platform**: Led ML platform team, directly relevant (cv.md, line 17)
- **Production ML**: Track record of research-to-production pipeline (cv.md, line 12)
- **Python/Go**: Both listed as primary languages (cv.md, line 48)

### Gaps
- **AI Safety**: No direct safety research experience
  - *Mitigation*: Frame ML monitoring and data quality work as safety-adjacent (preventing harmful model outputs)
- **LLM-specific**: Experience is broader ML, not LLM-focused
  - *Mitigation*: LLM Gateway project demonstrates hands-on LLM infrastructure (cv.md, line 58)

### Gap Score: 4/5

---

## Block C — Level Strategy

**Assessment:** Candidate is at Senior level, matching the listed position.

**Positioning:**
- Lead with scale metrics (50M+ daily predictions)
- Emphasize team leadership and mentoring (4 direct reports)
- Frame LLM Gateway project as proof of LLM-specific expertise

**Downlevel Risk:** Low — experience level matches well.

---

## Block D — Compensation

| Metric | Value |
|--------|-------|
| **Market Range** | $200K–$350K total comp (Senior SWE, SF) |
| **Anthropic Range** | $230K–$310K base + equity (Levels.fyi) |
| **Target Range** | $150K–$220K (from profile) |
| **Comp Score** | 5/5 — well above candidate's target |

Sources: Levels.fyi, Glassdoor, Blind (searched 2026-04-07)

---

## Block E — Personalization Plan

### Top 5 CV Changes
1. Rewrite summary to emphasize "agent infrastructure" and "tool-use systems"
2. Move LLM Gateway project to first position
3. Add "AI safety" framing to monitoring/quality work
4. Inject keywords: "agent", "tool-use", "orchestration", "reliability", "LLM"
5. Highlight mentoring experience (Anthropic values collaborative culture)

### Top 5 LinkedIn Changes
1. Update headline: "Senior ML Engineer | Agent Infrastructure | LLM Systems"
2. Add LLM Gateway project to featured section
3. Post about agent design patterns
4. Connect with Anthropic engineers
5. Add "AI Safety" to interests

---

## Block F — Interview Prep

### STAR Stories

**Story 1: Inference Platform at Scale**
- **Situation:** TechCorp needed real-time predictions for 50M daily users
- **Task:** Design system with sub-100ms p99 latency
- **Action:** Designed microservices architecture with model caching, connection pooling, and async preprocessing
- **Result:** Achieved p99 < 85ms, reduced infra costs 35%
- **Reflection:** Learned that optimization at the system level often matters more than model-level improvements

**Story 2: Feature Store Design**
- **Situation:** Data science team spending 60% of time on feature engineering
- **Task:** Build a centralized feature store serving 15 models
- **Action:** Designed dual-mode (batch + real-time) feature store with versioning
- **Result:** Reduced feature engineering time by 60%, served 200+ features
- **Reflection:** The hardest part was getting buy-in from teams with existing pipelines

**Story 3: Data Quality Incident Prevention**
- **Situation:** Production ML models receiving corrupted input data
- **Task:** Build automated data quality monitoring
- **Action:** Implemented statistical drift detection and schema validation
- **Result:** Prevented 12 production incidents, achieved 99.9% data SLA
- **Reflection:** Proactive monitoring is a form of safety engineering

### Red-Flag Questions
- "Why haven't you worked directly on LLMs before?"
  - *Prep*: Point to LLM Gateway project, frame ML platform work as transferable
- "What's your experience with AI safety?"
  - *Prep*: Frame data quality and monitoring as safety practices

### Case Study Recommendation
Design an agent orchestration system that handles tool failures gracefully at scale.

---

## Scoring

| Dimension | Score | Notes |
|-----------|-------|-------|
| CV Match | 4/5 | Strong infrastructure match, minor LLM gap |
| North Star | 5/5 | Dream company alignment |
| Compensation | 5/5 | Well above target |
| Growth | 5/5 | Cutting-edge AI, massive scope |
| Culture | 4/5 | Strong engineering culture signals |
| Technical Fit | 4/5 | Good stack overlap |
| Remote/Location | 3/5 | Hybrid in SF, prefer remote |
| Company Stage | 5/5 | Well-funded, category leader |
| Team Quality | 5/5 | World-class team |
| Red Flags | 4/5 | Minor: fast-paced, high expectations |

### **Final Score: 4.4/5**

---

## Recommendation

**Good match** — recommend applying. Strong infrastructure background compensates for the LLM-specific gap. The LLM Gateway project provides credibility. Compensation significantly exceeds target. Only concern is the hybrid requirement vs. remote preference.

### Next Steps
1. Generate tailored PDF CV with agent/LLM keyword injection
2. Research the specific team and hiring manager
3. Draft LinkedIn outreach to Anthropic engineers
