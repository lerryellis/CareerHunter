# CareerHunter — Batch Processing Mode

Evaluate multiple job offers in parallel using worker processes.

**Trigger:** User says "batch", provides a list of URLs, or wants to process the pipeline.

---

## Two Modes of Operation

### Mode A — Conductor with Chrome

Use when you have a live browser session:
1. Navigate portals with Playwright
2. Extract job URLs from career pages
3. Spawn worker processes for each URL
4. Collect results

### Mode B — Script Standalone

Use with pre-collected URLs:
1. User provides a file with URLs (one per line) or uses pipeline.md
2. Run `batch/batch-runner.sh` to orchestrate workers
3. Each worker is a `claude -p` process with `batch/batch-prompt.md` as system prompt

---

## Architecture

```
Conductor (main session)
  ├── Worker 1: claude -p < batch-prompt.md (URL 1)
  ├── Worker 2: claude -p < batch-prompt.md (URL 2)
  ├── Worker 3: claude -p < batch-prompt.md (URL 3)
  └── ... (up to max-workers)
```

### Worker Output
Each worker produces:
- `reports/{###}-{company-slug}-{date}.md` — evaluation report
- `output/cv-{company}-{date}.pdf` — tailored CV
- `batch/tracker-additions/{id}.tsv` — tracker row

### State Tracking
`batch/batch-state.tsv` tracks:
```
id\turl\tstatus\treport_num\tscore\terror\tretries
```
Statuses: pending, running, done, failed

---

## Usage

### From pipeline.md
```
/batch --from-pipeline [--max-workers=3]
```

### From URL file
```
/batch urls.txt [--max-workers=3] [--retry-failed]
```

### Resume failed
```
/batch --retry-failed
```

---

## Post-Batch

After batch completes:
1. Run `node merge-tracker.mjs` to merge TSV additions into applications.md
2. Run `node verify-pipeline.mjs` to check integrity
3. Report summary: total, succeeded, failed, average score, top matches

---

## Limits

- Default max workers: 3
- Maximum workers: 5
- Each worker timeout: 5 minutes
- Retry limit: 1 per URL
