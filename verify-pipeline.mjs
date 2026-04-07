#!/usr/bin/env node

/**
 * CareerHunter Pipeline Health Check
 * Validates tracker integrity, references, and consistency.
 *
 * Usage: node verify-pipeline.mjs
 */

import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

const trackerPath = resolve("data/applications.md");
const statesPath = resolve("templates/states.yml");

let issues = 0;
let warnings = 0;

function issue(msg) {
  console.log(`  ${RED}✗${RESET} ${msg}`);
  issues++;
}

function ok(msg) {
  console.log(`  ${GREEN}✓${RESET} ${msg}`);
}

function warn(msg) {
  console.log(`  ${YELLOW}!${RESET} ${msg}`);
  warnings++;
}

console.log(`\n${CYAN}  CareerHunter Pipeline Verification${RESET}`);
console.log(`  ${"─".repeat(36)}\n`);

// Check tracker exists
if (!existsSync(trackerPath)) {
  issue("data/applications.md not found");
  console.log(`\n  ${RED}Cannot verify pipeline without tracker file.${RESET}\n`);
  process.exit(1);
}

// Parse tracker
const content = readFileSync(trackerPath, "utf-8");
const lines = content.split("\n").filter((l) => l.trim().startsWith("|"));

// Skip header and separator
const dataLines = lines.filter((l) => {
  const trimmed = l.trim();
  return !trimmed.startsWith("| #") && !trimmed.startsWith("|--") && !trimmed.startsWith("| -");
});

ok(`Tracker found with ${dataLines.length} entries`);

// Parse canonical states
let canonicalStates = new Set(["evaluated", "applied", "responded", "interview", "offer", "rejected", "discarded", "skip"]);
if (existsSync(statesPath)) {
  try {
    const statesContent = readFileSync(statesPath, "utf-8");
    const nameMatches = statesContent.matchAll(/^\s*- name:\s*(\w+)/gm);
    const parsed = new Set();
    for (const m of nameMatches) parsed.add(m[1].toLowerCase());
    if (parsed.size > 0) canonicalStates = parsed;
  } catch {}
}

// Verify entries
const seen = new Map(); // company+role -> number
const numbers = new Set();
let prevNum = 0;

for (const line of dataLines) {
  const parts = line.split("|").map((p) => p.trim()).filter(Boolean);
  if (parts.length < 6) {
    issue(`Malformed row: ${line.substring(0, 60)}...`);
    continue;
  }

  const num = parseInt(parts[0]);
  const date = parts[1];
  const company = parts[2];
  const role = parts[3];
  const status = parts[5]?.toLowerCase();

  // Check sequential numbering
  if (!isNaN(num)) {
    if (numbers.has(num)) {
      issue(`Duplicate number: ${num}`);
    }
    numbers.add(num);
    if (num !== prevNum + 1 && prevNum > 0) {
      warn(`Gap in numbering: ${prevNum} → ${num}`);
    }
    prevNum = num;
  }

  // Check duplicate company+role
  const key = `${company.toLowerCase()}|${role.toLowerCase()}`;
  if (seen.has(key)) {
    warn(`Duplicate entry: ${company} — ${role} (rows ${seen.get(key)} and ${num})`);
  }
  seen.set(key, num);

  // Check canonical status
  if (status && !canonicalStates.has(status)) {
    warn(`Non-canonical status "${status}" in row ${num}. Run: npm run normalize`);
  }

  // Check report reference
  const reportMatch = line.match(/\[(\d+)\]\((reports\/[^)]+)\)/);
  if (reportMatch) {
    const reportPath = resolve(reportMatch[2]);
    if (!existsSync(reportPath)) {
      issue(`Missing report: ${reportMatch[2]} (row ${num})`);
    }
  }

  // Check PDF reference
  const pdfField = parts[6]?.toLowerCase();
  if (pdfField === "yes" || pdfField === "✓" || pdfField === "true") {
    // Could check for PDF existence in output/ but filename format varies
  }
}

console.log();
console.log(`  ${"─".repeat(36)}`);
console.log(`  Total entries: ${dataLines.length}`);
console.log(`  Issues: ${issues === 0 ? GREEN + "0" + RESET : RED + issues + RESET}`);
console.log(`  Warnings: ${warnings === 0 ? GREEN + "0" + RESET : YELLOW + warnings + RESET}`);

if (issues === 0 && warnings === 0) {
  console.log(`\n  ${GREEN}Pipeline is healthy!${RESET}\n`);
} else {
  console.log(`\n  ${DIM}Fix issues above to maintain pipeline integrity.${RESET}\n`);
}

process.exit(issues > 0 ? 1 : 0);
