# CareerHunter — Compare Offers Mode

Compare 2+ previously evaluated offers side-by-side.

**Trigger:** User says "compare" or provides multiple report numbers/companies.

---

## Process

1. Identify which evaluations to compare (by report number, company name, or "last N")
2. Read each report from `reports/`
3. Build comparison table

## Comparison Table

| Dimension | {Company A} | {Company B} | {Company C} |
|-----------|-------------|-------------|-------------|
| Archetype | | | |
| Score | | | |
| Seniority | | | |
| Remote | | | |
| Comp Range | | | |
| CV Match | | | |
| Growth | | | |
| Culture | | | |
| Red Flags | | | |

## Analysis

For each offer:
- **Pros**: top 3 advantages
- **Cons**: top 3 concerns
- **Unique value**: what makes this one different

## Recommendation

Rank the offers and provide a clear recommendation:
1. **Top pick**: {company} — because {reason}
2. **Runner-up**: {company} — because {reason}
3. **Consider only if**: {company} — because {specific condition}

## Decision Framework

Help the user weigh:
- Compensation vs growth
- Brand value vs day-to-day work
- Remote flexibility vs team quality
- Short-term vs long-term career impact
