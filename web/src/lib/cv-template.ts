/**
 * Default ATS CV structure the AI tailoring prompt is anchored to.
 *
 * Extracted from docs/ATS_CV_MIS_Associate_Genser_Energy.docx — that file
 * is a fill-in-the-blank template for MIS/Business Analyst roles
 * specifically (Power Apps, Power BI, etc.). What we actually want as a
 * *default* is its structure and formatting conventions, generalized so
 * they apply to any candidate/domain, and expressed in the markdown this
 * app stores/renders/downloads CVs as (the rest of the pipeline — the CV
 * editor, the HTML/PDF export, role-suggestion parsing — all expect
 * standard `#`/`##` markdown headings and `- ` bullets, not the docx's
 * plain ALL-CAPS headers):
 *   - a name heading, a one-line contact line under it
 *   - sections in this order, in ALL-CAPS-style section titles
 *   - a pipe-separated competencies/skills line rather than a bulleted list
 *   - a dedicated "Selected Projects" section using Problem/Solution/Impact
 *     bullets (only when the candidate actually has projects worth calling
 *     out — never fabricated to fill the section)
 *
 * This is a skeleton, not a script — the AI fills it with the candidate's
 * real content and omits any section that doesn't apply to them.
 */
export const DEFAULT_CV_TEMPLATE_SKELETON = `# [Full Name]
[Target role title / professional headline]
[City, Country] | [Phone] | [Email] | [LinkedIn/portfolio URL]

## Professional Summary
2-4 sentences: years of experience, core domain, standout strengths, what kind of value the candidate brings — grounded only in what's actually in their background.

## Core Competencies
Competency area | Competency area | Competency area | ... (pipe-separated on one line, not a bulleted list)

## Professional Experience

### [Job Title] — [Company Name] ([City], [Month Year] – [Month Year / Present])
- Action-verb bullet describing a real responsibility, with quantified impact only if that number already exists in the source CV
- ...

### [Previous Job Title] — [Company Name] ([City], [Month Year] – [Month Year])
- ...

## Selected Projects
*(only include this section if the candidate has real, describable projects — never invented to fill the section)*

### [Project Name] — [Tools/Tech actually used] ([Year])
- **Problem:** one sentence on the real situation/need
- **Solution:** what was actually built/done
- **Impact:** the real, stated outcome — never an invented number

## Education
### [Degree] — [Institution] ([City, Country], [Year])

## Certifications
*(only if the candidate has any)*
- [Certification] ([Year])

## Technical Skills
**[Category]:** tool, tool, tool | **[Category]:** tool, tool, tool

## Leadership & Additional Information
*(only if relevant — team leadership, languages, availability, etc.)*`;
