# CareerHunter — Tracker Viewer Mode

View, filter, and manage the application pipeline.

**Trigger:** User says "tracker", "show applications", "pipeline status", or "dashboard".

---

## Display

Read `data/applications.md` and display as a formatted table.

### Default View
Show all entries sorted by date (newest first):
```
| # | Date | Company | Role | Score | Status | PDF | Notes |
```

### Statistics
- Total applications: N
- By status: evaluated (N), applied (N), interview (N), etc.
- Average score: X.X
- Top score: X.X (Company — Role)
- With PDF: N
- Actionable (evaluated + applied + responded): N

---

## Filters

User can filter by:
- **Status**: `tracker --status=applied`
- **Score range**: `tracker --min-score=4.0`
- **Company**: `tracker --company=anthropic`
- **Date range**: `tracker --since=2026-01-01`
- **Has PDF**: `tracker --with-pdf`

## Sort Options

- `--sort=score` (default, descending)
- `--sort=date` (descending)
- `--sort=company` (alphabetical)
- `--sort=status`

---

## Actions

From the tracker view, user can:
1. **Update status**: change a row's status to a canonical state
2. **Open report**: read the linked report file
3. **Generate PDF**: trigger PDF generation for a specific entry
4. **Remove entry**: mark as discarded
5. **Open dashboard**: launch the Go TUI with `cd dashboard && go run .`

---

## Health Checks

When viewing the tracker, automatically note:
- Entries without reports
- Entries without PDFs
- Non-canonical statuses
- Potential duplicates
- Stale "evaluated" entries (>7 days without action)
