#!/usr/bin/env node

/**
 * CareerHunter Tracker Deduplication
 * Removes duplicate entries from data/applications.md.
 * Key: company + role (case-insensitive). Keeps highest score or most recent.
 *
 * Usage: node dedup-tracker.mjs
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve } from "path";

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

const trackerPath = resolve("data/applications.md");

console.log(`\n${CYAN}  CareerHunter Tracker Dedup${RESET}`);
console.log(`  ${"─".repeat(28)}\n`);

if (!existsSync(trackerPath)) {
  console.log(`  ${DIM}No tracker file found. Nothing to deduplicate.${RESET}\n`);
  process.exit(0);
}

const content = readFileSync(trackerPath, "utf-8");
const lines = content.split("\n");

const headerLines = [];
const dataLines = [];

for (const line of lines) {
  const trimmed = line.trim();
  if (
    trimmed.startsWith("| #") ||
    trimmed.startsWith("|--") ||
    trimmed.startsWith("| -") ||
    trimmed === "" ||
    !trimmed.startsWith("|")
  ) {
    if (dataLines.length === 0) {
      headerLines.push(line);
    }
    continue;
  }
  dataLines.push(line);
}

// Parse and dedup
const seen = new Map();
let duplicates = 0;

for (const line of dataLines) {
  const parts = line.split("|").map((p) => p.trim()).filter(Boolean);
  if (parts.length < 4) continue;

  const company = parts[2].toLowerCase();
  const role = parts[3].toLowerCase();
  const key = `${company}|${role}`;

  // Extract score
  const scoreMatch = parts[4]?.match(/(\d+\.?\d*)/);
  const score = scoreMatch ? parseFloat(scoreMatch[1]) : 0;

  if (seen.has(key)) {
    const existing = seen.get(key);
    if (score > existing.score) {
      console.log(`  ${YELLOW}!${RESET} Replacing duplicate: ${parts[2]} — ${parts[3]} (${existing.score} → ${score})`);
      seen.set(key, { line, score });
    } else {
      console.log(`  ${YELLOW}!${RESET} Removing duplicate: ${parts[2]} — ${parts[3]} (score: ${score}, keeping: ${existing.score})`);
    }
    duplicates++;
  } else {
    seen.set(key, { line, score });
  }
}

if (duplicates === 0) {
  console.log(`  ${GREEN}No duplicates found.${RESET}\n`);
  process.exit(0);
}

// Rebuild file
const uniqueLines = Array.from(seen.values()).map((e) => e.line);
const newContent = headerLines.join("\n") + "\n" + uniqueLines.join("\n") + "\n";
writeFileSync(trackerPath, newContent);

console.log();
console.log(`  ${"─".repeat(28)}`);
console.log(`  ${GREEN}Removed ${duplicates} duplicate(s).${RESET}`);
console.log(`  ${DIM}Remaining entries: ${uniqueLines.length}${RESET}\n`);
