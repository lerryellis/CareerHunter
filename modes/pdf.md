# CareerHunter — PDF Generation Mode

Generate an ATS-optimized CV tailored to a specific job description.

**Trigger:** User says "pdf", "generate cv", or "create resume" for a specific role.

---

## Prerequisites

- A completed evaluation (or at minimum, a JD to work from)
- `cv.md` must exist
- `templates/cv-template.html` must exist

---

## 14-Step Pipeline

### 1. Read CV
Read `cv.md` to get the canonical experience, skills, and projects.

### 2. Extract Keywords
Extract 15–20 high-value keywords from the JD:
- Technical skills, tools, frameworks
- Domain-specific terminology
- Soft skills mentioned multiple times
- Seniority signals

### 3. Detect Language & Paper Format
- Language: English (default) unless JD is in another language
- Paper: Letter (US/Canada) or A4 (Europe/rest of world)

### 4. Detect Archetype
Use the archetype table from `_shared.md` to frame the CV appropriately.

### 5. Rewrite Professional Summary
- Inject top 5 keywords naturally
- Frame around the detected archetype
- Lead with the strongest relevant claim
- 3–4 sentences max

### 6. Select Top Projects
Choose 3–4 projects from cv.md most relevant to this JD.
Reorder to put the best match first.

### 7. Reorder Experience Bullets
For each work experience entry:
- Move the most JD-relevant bullets to the top
- Ensure the first bullet per role contains a keyword

### 8. Build Competency Grid
Create a skills section with 6–8 skill categories, each with 3–5 items.
Prioritize JD keywords.

### 9. Inject Keywords Ethically
- Distribute keywords: Summary (top 5), first bullet per role, Skills section
- **NEVER invent** skills or experience
- Only inject keywords the candidate actually possesses

### 10. Generate HTML
Read `templates/cv-template.html` and replace all placeholders:
- `{{NAME}}`, `{{EMAIL}}`, `{{PHONE}}`, `{{LOCATION}}`
- `{{LINKEDIN}}`, `{{GITHUB}}`, `{{WEBSITE}}`
- `{{SUMMARY}}`, `{{EXPERIENCE}}`, `{{EDUCATION}}`
- `{{SKILLS}}`, `{{CERTIFICATIONS}}`, `{{PROJECTS}}`
- `{{PAPER_FORMAT}}`: "letter" or "a4"

### 11. Write HTML
Save to `/tmp/cv-{candidate}-{company}.html`

### 12. Generate PDF
Run: `node generate-pdf.mjs /tmp/cv-{candidate}-{company}.html output/cv-{company}-{date}.pdf --format={letter|a4}`

### 13. Report Results
- File path
- Page count (should be 1–2 pages)
- Keyword coverage percentage

### 14. Update Tracker
Set the PDF column to "✓" for this entry in `data/applications.md`.

---

## ATS Design Rules

- **Single column** — no sidebars, no two-column layouts
- **Standard headers**: Professional Summary, Work Experience, Education, Skills, Certifications, Projects
- **No images, SVGs, or graphics** — ATS can't parse them
- **UTF-8, selectable text** — every character must be copy-pasteable
- **Standard fonts** — Space Grotesk (headings), DM Sans (body)
- **Consistent formatting** — same bullet style, date format, spacing throughout

## Typography

- **Headings**: Space Grotesk, 600–700 weight
- **Body**: DM Sans, 400–500 weight
- **Primary color**: hsl(187, 74%, 32%) — cyan
- **Accent color**: hsl(270, 70%, 45%) — purple
- **Margins**: 0.6in all sides
- **Background**: white
