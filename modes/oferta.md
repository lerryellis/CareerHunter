# CareerHunter — Job Evaluation Mode

Evaluate a single job offer with the full A–F block structure.

**Trigger:** User provides a job URL, job description text, or says "evaluate".

---

## Input Handling

1. If user provides a **URL**: use WebFetch to retrieve the JD. If WebFetch fails, try Playwright.
2. If user **pastes text**: treat it as the JD directly.
3. If **ambiguous**: ask the user to clarify.

Always save the JD to `jds/{company-slug}-{role-slug}.md` for reference.

---

## Step 0 — Archetype Detection

Before any analysis, identify the primary archetype from the JD.
Refer to the archetype table in `_shared.md`.

Output: `Detected archetype: **{type}**` (with secondary if applicable)

---

## Block A — Role Summary

Create a summary table:

| Field | Value |
|-------|-------|
| **Archetype** | {detected type} |
| **Domain** | {industry/vertical} |
| **Function** | {engineering, product, solutions, etc.} |
| **Seniority** | {junior, mid, senior, staff, principal, director, VP} |
| **Remote** | {remote, hybrid, on-site} + location requirements |
| **Team Size** | {estimated or stated} |
| **TL;DR** | {one-sentence role summary} |

---

## Block B — CV Match

Read `cv.md` and analyze alignment with JD requirements.

For each major requirement in the JD:
1. **Match**: cite the exact CV line that demonstrates this
2. **Gap**: identify missing experience
3. **Mitigation**: suggest how to frame adjacent experience

Adapt the framing per archetype:
- **LLMOps**: emphasize infrastructure, scale, latency metrics
- **Agentic**: emphasize system design, tool integration, autonomy
- **Technical PM**: emphasize leadership, roadmap ownership, stakeholder management
- **Solutions Architect**: emphasize customer wins, POCs, integration expertise
- **Forward Deployed**: emphasize delivery, adaptability, customer relationship
- **Transformation**: emphasize change management, migration outcomes

---

## Block C — Level Strategy

Analyze the seniority level:
1. Is the candidate at, above, or below the listed level?
2. **Sell senior without lying**: frame experience to match the level
3. **Downlevel plan**: if likely to be downleveled, prepare talking points
4. **Uplevel opportunity**: if underleveled, note the growth angle

---

## Block D — Compensation & Market Research

Use **WebSearch** to research:
- Glassdoor salary data for this company + role
- Levels.fyi compensation data
- Blind discussions about comp at this company
- Regional market rates

Output:
| Metric | Value |
|--------|-------|
| Market Range | $X–$Y |
| Company Range (if found) | $X–$Y |
| Target Range (from profile) | $X–$Y |
| Comp Score | {1-5} |

---

## Block E — Personalization Plan

Based on the archetype and JD analysis:

**Top 5 CV Changes:**
1. {specific change to professional summary}
2. {specific bullet to add/reorder}
3. {skill to highlight}
4. {project to feature}
5. {keyword to inject}

**Top 5 LinkedIn Changes:**
1. {headline update}
2. {about section tweak}
3. {experience bullet to add}
4. {skill endorsement to seek}
5. {post/article to share}

---

## Block F — Interview Prep

### STAR+Reflection Stories (3–5 relevant stories)

For each story:
- **Situation**: context
- **Task**: what needed to happen
- **Action**: what you did
- **Result**: outcome with metrics
- **Reflection**: what you learned

### Red-Flag Questions to Prepare For
- {question the interviewer might ask about gaps}
- {question about job-hopping or career changes}
- {technical question about weak areas}

### Case Study Recommendation
Suggest a relevant take-home or case study topic based on the role.

---

## Post-Evaluation

### Score Calculation
Calculate the weighted average across all 10 dimensions (from `_shared.md`).

### Report Output
Save as: `reports/{###}-{company-slug}-{YYYY-MM-DD}.md`

The report number should be the next sequential number after the last entry in `data/applications.md`.

### Tracker Registration
Add a row to `data/applications.md`:
```
| {num} | {date} | {company} | {role} | {score}/5 | evaluated | | [{num}](reports/{filename}) | {brief notes} |
```

### Recommendation
Based on the score:
- 4.5+: "**Strong match** — recommend applying immediately"
- 4.0–4.4: "**Good match** — recommend applying"
- 3.5–3.9: "**Decent match** — apply only if {specific reason}"
- < 3.5: "**Below threshold** — recommend against unless {exception}"

### Next Steps
Offer to:
1. Generate a tailored PDF CV
2. Draft a cover letter
3. Research the company further
4. Add to batch processing
