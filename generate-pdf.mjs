#!/usr/bin/env node

/**
 * CareerHunter PDF Generator
 * Converts HTML CV to ATS-optimized PDF using Playwright
 *
 * Usage: node generate-pdf.mjs <input.html> <output.pdf> [--format=letter|a4]
 */

import { readFileSync, writeFileSync, statSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// --- CLI Argument Parsing ---

const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h") || args.length < 2) {
  console.log(`
CareerHunter PDF Generator

Usage:
  node generate-pdf.mjs <input.html> <output.pdf> [--format=letter|a4]

Options:
  --format=letter   US Letter (8.5 x 11 in) — default
  --format=a4       A4 (210 x 297 mm)
  --help, -h        Show this help message

Examples:
  node generate-pdf.mjs /tmp/cv-anthropic.html output/cv-anthropic.pdf
  node generate-pdf.mjs /tmp/cv-mistral.html output/cv-mistral.pdf --format=a4
`);
  process.exit(args.includes("--help") || args.includes("-h") ? 0 : 1);
}

const inputPath = resolve(args[0]);
const outputPath = resolve(args[1]);

let paperFormat = "letter";
for (const arg of args) {
  const match = arg.match(/^--format=(letter|a4)$/i);
  if (match) {
    paperFormat = match[1].toLowerCase();
  }
}

// --- Page Dimensions ---

const pageDimensions = {
  letter: { width: "8.5in", height: "11in" },
  a4: { width: "210mm", height: "297mm" },
};

const margins = {
  top: "0.6in",
  bottom: "0.6in",
  left: "0.6in",
  right: "0.6in",
};

// --- ATS Unicode Normalization ---

function normalizeForATS(html) {
  const replacements = [
    // Dashes
    [/\u2013/g, "-"],        // en-dash
    [/\u2014/g, "--"],       // em-dash
    [/\u2015/g, "--"],       // horizontal bar
    // Quotes
    [/\u2018/g, "'"],        // left single quote
    [/\u2019/g, "'"],        // right single quote
    [/\u201C/g, '"'],        // left double quote
    [/\u201D/g, '"'],        // right double quote
    [/\u201A/g, ","],        // single low-9 quote
    [/\u201E/g, '"'],        // double low-9 quote
    // Spaces
    [/\u00A0/g, " "],        // non-breaking space
    [/\u200B/g, ""],          // zero-width space
    [/\u200C/g, ""],          // zero-width non-joiner
    [/\u200D/g, ""],          // zero-width joiner
    [/\uFEFF/g, ""],          // BOM / zero-width no-break space
    // Symbols
    [/\u2026/g, "..."],      // ellipsis
    [/\u2022/g, "-"],        // bullet
    [/\u00B7/g, "-"],        // middle dot
  ];

  let normalized = html;
  for (const [pattern, replacement] of replacements) {
    normalized = normalized.replace(pattern, replacement);
  }
  return normalized;
}

// --- Font Path Resolution ---

function resolveFontPaths(html, htmlDir) {
  // Convert relative ./fonts/ paths to absolute file:// URLs
  return html.replace(
    /url\(['"]?\.\/fonts\//g,
    `url('file://${resolve(htmlDir, "fonts")}/`
  );
}

// --- Human-readable File Size ---

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// --- Count PDF Pages ---

function countPdfPages(pdfBuffer) {
  const text = pdfBuffer.toString("latin1");
  const matches = text.match(/\/Type\s*\/Page[^s]/g);
  return matches ? matches.length : 1;
}

// --- Main ---

async function main() {
  console.log(`\n  CareerHunter PDF Generator`);
  console.log(`  ─────────────────────────`);
  console.log(`  Input:  ${inputPath}`);
  console.log(`  Output: ${outputPath}`);
  console.log(`  Format: ${paperFormat}\n`);

  // Read HTML
  let html;
  try {
    html = readFileSync(inputPath, "utf-8");
  } catch (err) {
    console.error(`  Error: Cannot read input file: ${inputPath}`);
    console.error(`  ${err.message}`);
    process.exit(1);
  }

  // Resolve font paths
  const htmlDir = dirname(inputPath);
  html = resolveFontPaths(html, __dirname);

  // ATS normalization
  html = normalizeForATS(html);

  // Launch Playwright
  let chromium;
  try {
    const pw = await import("playwright");
    chromium = pw.chromium;
  } catch {
    console.error("  Error: Playwright is not installed.");
    console.error("  Run: npm install && npx playwright install chromium");
    process.exit(1);
  }

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    // Load HTML content
    await page.setContent(html, { waitUntil: "networkidle" });

    // Wait for fonts to settle
    await page.waitForTimeout(500);

    // Generate PDF
    const dim = pageDimensions[paperFormat];
    const pdfBuffer = await page.pdf({
      width: dim.width,
      height: dim.height,
      margin: margins,
      printBackground: true,
      preferCSSPageSize: false,
    });

    // Write PDF
    writeFileSync(outputPath, pdfBuffer);

    // Report stats
    const fileSize = formatFileSize(statSync(outputPath).size);
    const pageCount = countPdfPages(pdfBuffer);

    console.log(`  Generated successfully!`);
    console.log(`  Pages: ${pageCount}`);
    console.log(`  Size:  ${fileSize}`);
    console.log(`  Path:  ${outputPath}\n`);
  } catch (err) {
    console.error(`  Error generating PDF: ${err.message}`);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

main();
