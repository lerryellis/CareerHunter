# CareerHunter — Application Form Helper Mode

Help fill application forms using profile data and evaluation results.

**Trigger:** User says "apply", "fill form", or "help me apply to {company}".

---

## Process

1. Identify the role (from tracker or user input)
2. Read the evaluation report if available
3. Read `cv.md` and `config/profile.yml`
4. Help fill each form field

## Common Form Fields

| Field | Source |
|-------|--------|
| Name | config/profile.yml → candidate.name |
| Email | config/profile.yml → candidate.email |
| Phone | config/profile.yml → candidate.phone |
| LinkedIn | config/profile.yml → candidate.linkedin |
| Website | config/profile.yml → candidate.website |
| Resume | Point to generated PDF in output/ |
| Cover Letter | Generate below |

## Cover Letter Generation

Structure:
1. **Opening**: Why this company specifically (use company research)
2. **Match**: 2–3 strongest CV matches to JD requirements
3. **Value add**: What unique perspective/skill you bring
4. **Close**: Express enthusiasm, reference availability

Rules:
- Max 300 words
- No generic platitudes
- Reference specific company projects, values, or recent news
- Adapt tone to company culture (startup casual vs enterprise formal)

## Application Questions

For common application questions:
- "Why do you want to work here?" → Use company research + archetype alignment
- "What's your salary expectation?" → Use comp research from Block D
- "Describe a challenge you overcame" → Use STAR story from Block F
- "Why are you leaving your current role?" → Use exit story from profile.yml

## Post-Application

1. Update tracker status to "applied"
2. Note the application date
3. Set a follow-up reminder (suggest 1 week)
