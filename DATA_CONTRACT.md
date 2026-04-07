# Data Contract

CareerHunter separates files into two layers to protect your personal data while allowing system updates.

## User Layer (NEVER auto-updated)

These files contain your personal data and customizations. The system will **never** modify them without explicit permission.

| File | Purpose |
|------|---------|
| `cv.md` | Your canonical CV in markdown |
| `config/profile.yml` | Personal identity, targets, compensation |
| `modes/_profile.md` | Custom archetypes, negotiation scripts |
| `article-digest.md` | Publications and articles |
| `interview-prep/story-bank.md` | STAR+Reflection stories |
| `portals.yml` | Your tracked companies and keywords |
| `data/*` | Application tracker, pipeline, scan history |
| `reports/*` | Evaluation reports |
| `output/*` | Generated PDFs |
| `jds/*` | Saved job descriptions |

## System Layer (safe to auto-update)

These files define system behavior and can be updated without risk to your data.

| File | Purpose |
|------|---------|
| `modes/_shared.md` | Core scoring rules and archetypes |
| `modes/*.md` (other) | Skill mode definitions |
| `CLAUDE.md` | Agent instructions |
| `*.mjs` | Utility scripts |
| `dashboard/*` | Go TUI source code |
| `templates/*` | CV template, states, portal config template |
| `batch/*` | Batch processing orchestration |

## Rules

1. **User layer files are sacrosanct** — ask before modifying
2. **System layer files are expendable** — update freely
3. When in doubt, treat a file as user layer
4. Backups of user files should be created before any migration
