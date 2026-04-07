# Customization Guide

CareerHunter is designed to be customized by you and by Claude itself.

## Profile Configuration

Edit `config/profile.yml` to set your:

- **candidate**: Name, email, phone, LinkedIn, GitHub, website
- **target_roles**: Primary roles and archetype fit levels
- **narrative**: Headline, exit story, superpowers, proof points
- **compensation**: Target range, currency, absolute minimum
- **location**: Country, timezone, visa, remote preference
- **lifestyle**: Deal-breakers, company size preference, culture signals

## Archetype Customization

Edit `modes/_shared.md` to modify archetype definitions:

- Add new archetypes for your specific niche
- Adjust detection signals
- Change scoring weights per archetype

Or create `modes/_profile.md` (from `modes/_profile.template.md`) for personal overrides.

## Portal Configuration

Edit `portals.yml` to customize:

### Title Filters
```yaml
title_filter:
  positive_keywords:
    - "Your Target Keyword"
  negative_keywords:
    - "Exclude This"
  seniority_boost:
    - Senior
    - Lead
```

### Adding Companies
```yaml
tracked_companies:
  - name: New Company
    careers_url: "https://company.com/careers"
    platform: greenhouse  # ashby, greenhouse, lever, custom
    notes: "Why this company interests you"
```

### Search Queries
```yaml
search_queries:
  - "site:jobs.ashbyhq.com your custom search"
```

## CV Template

Edit `templates/cv-template.html` to change:

- **Colors**: Modify CSS custom properties (`:root` block)
- **Fonts**: Replace `@font-face` declarations (add new woff2 files to `fonts/`)
- **Layout**: Adjust margins, spacing, section order
- **Paper format**: Set default via `{{PAPER_FORMAT}}`

## Application States

Edit `templates/states.yml` to add custom states or aliases for your workflow.

## Negotiation Scripts

Add or modify negotiation frameworks in `modes/_profile.md`.

## Language

- Default: English
- German (DACH): Available in `modes/de/`
- Add your own language by creating a new directory under `modes/` with translated mode files
