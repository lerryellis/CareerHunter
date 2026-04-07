# CareerHunter — Pipeline Processor Mode

Process pending URLs from the pipeline inbox.

**Trigger:** User says "process pipeline", "run pipeline", or "evaluate pending".

---

## Process

1. Read `data/pipeline.md` for pending URLs
2. For each URL:
   a. Fetch the JD (WebFetch or Playwright)
   b. Run full A–F evaluation (see `oferta.md`)
   c. Generate tailored PDF (see `pdf.md`)
   d. Update tracker
   e. Mark as processed in pipeline.md
3. Report summary when done

## Pipeline File Format

```
| URL | Company | Role | Source | Date | Processed |
|-----|---------|------|--------|------|-----------|
```

Mark entries as processed by adding a date to the Processed column.

## Options

- `--limit=N` — Process only the first N entries
- `--min-priority=high` — Only process high-priority entries
- `--dry-run` — Fetch and preview JDs without evaluating
