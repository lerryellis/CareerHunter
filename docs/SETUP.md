# Setup Guide

## Quick Start (5 Steps)

### 1. Install Dependencies

```bash
git clone https://github.com/lerryellis/CareerHunter.git
cd CareerHunter
npm install
npx playwright install chromium
```

### 2. Create Your Profile

```bash
cp config/profile.example.yml config/profile.yml
```

Edit `config/profile.yml` with your details: name, email, target roles, compensation range, and preferences.

### 3. Add Your CV

Create `cv.md` in the project root with your CV in markdown format. See `examples/cv-example.md` for the expected structure.

Options:
- Paste your existing CV text
- Let CareerHunter extract from your LinkedIn profile
- Describe your background and let CareerHunter create it

### 4. Configure Portals

```bash
cp templates/portals.example.yml portals.yml
```

Customize `portals.yml`:
- Add or remove tracked companies
- Adjust keyword filters for your target roles
- Add custom search queries

### 5. Open in Claude Code

Open the project in Claude Code and start with:
- **Evaluate a role**: Paste a job URL or description
- **Scan portals**: Find new opportunities from tracked companies
- **View pipeline**: Check your application status

## Verify Setup

```bash
npm run doctor
```

This checks all prerequisites and configuration files.

## Optional: Dashboard

If you have Go installed, compile the TUI dashboard:

```bash
cd dashboard
go mod tidy
go build -o careerhunter
./careerhunter
```

## Prerequisites

- **Node.js 18+** — for scripts and PDF generation
- **Playwright** — for browser automation and PDF rendering
- **Go 1.22+** — only needed for the TUI dashboard (optional)
- **Claude Code** — the AI agent that powers everything
