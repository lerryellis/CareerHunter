#!/usr/bin/env node

/**
 * CareerHunter CV/Config Sync Check
 * Validates consistency between cv.md and config/profile.yml.
 *
 * Usage: node cv-sync-check.mjs
 */

import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

let issues = 0;
let warnings = 0;

function ok(msg) { console.log(`  ${GREEN}✓${RESET} ${msg}`); }
function issue(msg) { console.log(`  ${RED}✗${RESET} ${msg}`); issues++; }
function warn(msg) { console.log(`  ${YELLOW}!${RESET} ${msg}`); warnings++; }

console.log(`\n${CYAN}  CareerHunter CV Sync Check${RESET}`);
console.log(`  ${"─".repeat(28)}\n`);

const cvPath = resolve("cv.md");
const profilePath = resolve("config/profile.yml");

// Check cv.md
if (!existsSync(cvPath)) {
  issue("cv.md not found");
} else {
  const cv = readFileSync(cvPath, "utf-8");
  if (cv.trim().length === 0) {
    issue("cv.md is empty");
  } else {
    ok(`cv.md exists (${cv.split("\n").length} lines)`);

    // Check for essential sections
    const sections = ["experience", "education", "skills"];
    for (const section of sections) {
      if (cv.toLowerCase().includes(section)) {
        ok(`cv.md contains ${section} section`);
      } else {
        warn(`cv.md may be missing ${section} section`);
      }
    }
  }
}

console.log();

// Check profile.yml
if (!existsSync(profilePath)) {
  issue("config/profile.yml not found — run: cp config/profile.example.yml config/profile.yml");
} else {
  const profile = readFileSync(profilePath, "utf-8");
  if (profile.trim().length === 0) {
    issue("config/profile.yml is empty");
  } else {
    ok(`config/profile.yml exists`);

    // Check for placeholder values
    const placeholders = ["Your Name", "your@email.com", "your-profile", "your-username", "your-site.com"];
    for (const ph of placeholders) {
      if (profile.includes(ph)) {
        warn(`config/profile.yml contains placeholder: "${ph}"`);
      }
    }

    // Check name consistency
    const nameMatch = profile.match(/name:\s*["']?([^"'\n]+)/);
    if (nameMatch) {
      const profileName = nameMatch[1].trim();
      if (existsSync(cvPath)) {
        const cv = readFileSync(cvPath, "utf-8");
        const cvFirstLine = cv.split("\n").find((l) => l.trim().startsWith("#"));
        if (cvFirstLine && !cvFirstLine.includes(profileName) && profileName !== "Your Name") {
          warn(`Name mismatch: profile says "${profileName}" but CV heading is "${cvFirstLine.replace(/^#+\s*/, "").trim()}"`);
        }
      }
    }
  }
}

console.log();
console.log(`  ${"─".repeat(28)}`);
if (issues === 0 && warnings === 0) {
  console.log(`  ${GREEN}All synced!${RESET}\n`);
} else {
  console.log(`  ${issues > 0 ? RED + issues + " issue(s)" + RESET : ""}${issues > 0 && warnings > 0 ? " and " : ""}${warnings > 0 ? YELLOW + warnings + " warning(s)" + RESET : ""}\n`);
}

process.exit(issues > 0 ? 1 : 0);
