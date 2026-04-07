#!/usr/bin/env node

/**
 * CareerHunter Tracker Merger
 * Merges batch TSV additions into data/applications.md.
 *
 * Note: TSV format has status BEFORE score.
 * applications.md has score BEFORE status. This script handles the swap.
 *
 * Usage: node merge-tracker.mjs
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync, renameSync, existsSync } from "fs";
import { resolve, join } from "path";

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

const trackerPath = resolve("data/applications.md");
const additionsDir = resolve("batch/tracker-additions");
const processedDir = resolve("batch/tracker-additions/processed");

console.log(`\n${CYAN}  CareerHunter Tracker Merger${RESET}`);
console.log(`  ${"─".repeat(28)}\n`);

// Ensure directories exist
if (!existsSync(additionsDir)) {
  console.log(`  ${DIM}No tracker-additions directory found. Nothing to merge.${RESET}\n`);
  process.exit(0);
}

// Find TSV files
const tsvFiles = readdirSync(additionsDir).filter((f) => f.endsWith(".tsv"));

if (tsvFiles.length === 0) {
  console.log(`  ${DIM}No .tsv files found in batch/tracker-additions/. Nothing to merge.${RESET}\n`);
  process.exit(0);
}

console.log(`  Found ${tsvFiles.length} TSV file(s) to merge.\n`);

// Parse existing tracker for dedup
let existingKeys = new Set();
if (existsSync(trackerPath)) {
  const tracker = readFileSync(trackerPath, "utf-8");
  for (const line of tracker.split("\n")) {
    if (!line.trim().startsWith("|") || line.includes("| #")) continue;
    const parts = line.split("|").map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 4) {
      const key = `${parts[2].toLowerCase()}|${parts[3].toLowerCase()}`;
      existingKeys.add(key);
    }
  }
}

let added = 0;
let skipped = 0;
let newLines = [];

for (const file of tsvFiles) {
  const content = readFileSync(join(additionsDir, file), "utf-8");
  for (const line of content.split("\n")) {
    if (!line.trim()) continue;

    // TSV columns: num, date, company, role, status, score, pdf, report, notes
    const parts = line.split("\t");
    if (parts.length < 6) continue;

    const [num, date, company, role, status, score, pdf, report, notes] = parts.map((p) => p.trim());

    // Dedup check
    const key = `${company.toLowerCase()}|${role.toLowerCase()}`;
    if (existingKeys.has(key)) {
      console.log(`  ${YELLOW}!${RESET} Skipped duplicate: ${company} — ${role}`);
      skipped++;
      continue;
    }

    // Swap: TSV has status before score, applications.md has score before status
    const mdLine = `| ${num} | ${date} | ${company} | ${role} | ${score} | ${status} | ${pdf || ""} | ${report || ""} | ${notes || ""} |`;
    newLines.push(mdLine);
    existingKeys.add(key);
    added++;
  }
}

// Append to tracker
if (newLines.length > 0) {
  if (!existsSync(trackerPath)) {
    // Create tracker with headers
    const header = `| # | Date | Company | Role | Score | Status | PDF | Report | Notes |\n|---|------|---------|------|-------|--------|-----|--------|-------|\n`;
    writeFileSync(trackerPath, header + newLines.join("\n") + "\n");
  } else {
    let tracker = readFileSync(trackerPath, "utf-8");
    if (!tracker.endsWith("\n")) tracker += "\n";
    writeFileSync(trackerPath, tracker + newLines.join("\n") + "\n");
  }
}

// Move processed files
if (!existsSync(processedDir)) {
  mkdirSync(processedDir, { recursive: true });
}
for (const file of tsvFiles) {
  renameSync(join(additionsDir, file), join(processedDir, file));
}

console.log();
console.log(`  ${"─".repeat(28)}`);
console.log(`  ${GREEN}Added: ${added}${RESET} | ${YELLOW}Skipped: ${skipped}${RESET}`);
console.log(`  ${DIM}TSV files moved to batch/tracker-additions/processed/${RESET}\n`);
