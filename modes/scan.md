# CareerHunter — Portal Scanner Mode

Discover new job opportunities from tracked companies and job boards.

**Trigger:** User says "scan", "find jobs", or "check portals".

---

## Prerequisites

- `portals.yml` must exist with tracked companies and search queries
- `data/scan-history.tsv` for deduplication (created automatically)
- `data/pipeline.md` for output (created automatically)

---

## 3-Level Discovery Strategy

### Level 1 — Playwright Direct (Most Reliable)

For each company in `portals.yml` with a `careers_url`:
1. Navigate to the careers page using Playwright
2. Wait for job listings to load
3. Extract job titles and URLs
4. Apply title filters (positive/negative keywords from portals.yml)
5. Apply seniority boost scoring

### Level 2 — Greenhouse API (Fast, Structured)

For companies using Greenhouse:
1. Fetch JSON from `https://boards-api.greenhouse.io/v1/boards/{company}/jobs`
2. Parse job objects for title, location, URL
3. Apply title filters

### Level 3 — WebSearch (Broad, May Be Stale)

Run each search query from `portals.yml`:
1. Execute WebSearch with the query
2. Parse results for job URLs
3. Apply title filters
4. Note: results may include closed/filled positions

---

## Title Filtering

For each discovered job:
1. Check against **positive_keywords** — must contain at least one
2. Check against **negative_keywords** — discard if any match
3. Apply **seniority_boost** — increase relevance score if seniority keyword found

---

## Deduplication

Before adding to pipeline:
1. Check `data/scan-history.tsv` — skip if URL was seen before
2. Check `data/applications.md` — skip if company+role already tracked
3. Check `data/pipeline.md` — skip if already in pipeline

---

## Output

### New opportunities → `data/pipeline.md`
```
| URL | Company | Role | Source | Date |
|-----|---------|------|--------|------|
| {url} | {company} | {role} | {level} | {date} |
```

### Scan log → `data/scan-history.tsv`
```
{date}\t{company}\t{role}\t{url}\t{source}
```

---

## Post-Scan Report

Summarize:
- Companies scanned: N
- New opportunities found: N
- Duplicates skipped: N
- By archetype estimate: LLMOps (N), Agentic (N), etc.

Offer to:
1. Process pipeline (run evaluations on new finds)
2. View pipeline contents
3. Batch evaluate top matches
