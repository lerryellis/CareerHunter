# Architecture

## System Overview

```
┌─────────────────────────────────────────────────────┐
│                    Claude Code                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │ Evaluate  │  │   Scan   │  │  Batch   │          │
│  │  (A-F)   │  │ Portals  │  │ Workers  │          │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘          │
│       │              │              │                │
│       ▼              ▼              ▼                │
│  ┌──────────────────────────────────────────┐       │
│  │           Data Layer                      │       │
│  │  cv.md  profile.yml  applications.md      │       │
│  │  reports/  output/  jds/  pipeline.md     │       │
│  └──────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────┘
         │                              │
         ▼                              ▼
┌─────────────────┐          ┌──────────────────┐
│  PDF Generator   │          │   TUI Dashboard  │
│  (Playwright)    │          │   (Go/Bubbletea) │
└─────────────────┘          └──────────────────┘
```

## Data Flow

### Single Evaluation
```
Job URL/JD → Archetype Detection → A-F Evaluation → Report + PDF + Tracker Entry
```

### Portal Scan
```
portals.yml → Playwright/API/WebSearch → Title Filter → Dedup → pipeline.md
```

### Batch Processing
```
URL List → batch-runner.sh → N × claude workers → reports/ + output/ + TSV
         → merge-tracker.mjs → applications.md
```

## File Naming Conventions

| Type | Pattern | Example |
|------|---------|---------|
| Reports | `reports/{###}-{company-slug}-{YYYY-MM-DD}.md` | `reports/042-anthropic-2026-04-07.md` |
| PDFs | `output/cv-{company}-{YYYY-MM-DD}.pdf` | `output/cv-anthropic-2026-04-07.pdf` |
| JDs | `jds/{company-slug}-{role-slug}.md` | `jds/anthropic-senior-engineer.md` |
| Batch TSV | `batch/tracker-additions/{id}.tsv` | `batch/tracker-additions/001.tsv` |
| Batch Logs | `batch/logs/worker-{id}.log` | `batch/logs/worker-001.log` |

## Pipeline Integrity Tools

| Script | Purpose |
|--------|---------|
| `verify-pipeline.mjs` | Health check: numbering, references, statuses |
| `dedup-tracker.mjs` | Remove duplicate company+role entries |
| `normalize-statuses.mjs` | Map aliases to canonical states |
| `merge-tracker.mjs` | Merge batch TSV additions into tracker |
| `cv-sync-check.mjs` | Validate CV and profile consistency |
| `doctor.mjs` | Check all prerequisites |

## Component Relationships

```
CLAUDE.md ──reads──▶ modes/_shared.md (scoring, archetypes, rules)
                   ▶ modes/*.md (specific mode instructions)
                   ▶ config/profile.yml (user identity)
                   ▶ cv.md (candidate experience)

modes/pdf.md ──uses──▶ templates/cv-template.html
                     ▶ generate-pdf.mjs (Playwright)
                     ▶ fonts/ (Space Grotesk, DM Sans)

modes/scan.md ──reads──▶ portals.yml (companies, keywords)
              ──writes─▶ data/pipeline.md
              ──writes─▶ data/scan-history.tsv

modes/batch.md ──uses──▶ batch/batch-runner.sh
                       ▶ batch/batch-prompt.md
               ──writes▶ batch/tracker-additions/*.tsv

dashboard/ ──reads──▶ data/applications.md
           ──reads──▶ reports/*.md
```
