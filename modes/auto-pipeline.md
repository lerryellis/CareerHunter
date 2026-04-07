# CareerHunter — Auto Pipeline Mode

One-command full evaluation: evaluate + PDF + tracker for a single URL.

**Trigger:** User provides a URL and wants the full pipeline run automatically.

---

## Process

This mode combines `oferta.md` and `pdf.md` into a single flow:

1. **Fetch JD** — WebFetch or Playwright to get the job description
2. **Save JD** — Store in `jds/{company-slug}-{role-slug}.md`
3. **Detect Archetype** — Identify the role type
4. **Full A–F Evaluation** — Run all 6 blocks (see `oferta.md`)
5. **Save Report** — Write to `reports/{###}-{company-slug}-{date}.md`
6. **Generate PDF** — Create tailored CV (see `pdf.md`)
7. **Update Tracker** — Add row to `data/applications.md`
8. **Summary** — Display score, recommendation, and next steps

## Output

After completion, display:
```
Evaluation Complete
───────────────────
Company:    {name}
Role:       {title}
Archetype:  {type}
Score:      {X.X}/5
Status:     evaluated
Report:     reports/{filename}
PDF:        output/{filename}
Action:     {recommendation}
```

## Options

- `--no-pdf` — Skip PDF generation
- `--quick` — Abbreviated evaluation (blocks A, B, D only)
