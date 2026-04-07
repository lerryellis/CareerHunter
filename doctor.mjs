#!/usr/bin/env node

/**
 * CareerHunter Setup Verification
 * Checks all prerequisites and configuration files.
 *
 * Usage: node doctor.mjs
 */

import { existsSync } from "fs";
import { execSync } from "child_process";
import { resolve } from "path";

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

const PASS = `${GREEN}✓${RESET}`;
const FAIL = `${RED}✗${RESET}`;
const WARN = `${YELLOW}!${RESET}`;

let issues = 0;
let warnings = 0;

function check(label, condition, suggestion) {
  if (condition) {
    console.log(`  ${PASS} ${label}`);
  } else {
    console.log(`  ${FAIL} ${label}`);
    if (suggestion) console.log(`    ${DIM}→ ${suggestion}${RESET}`);
    issues++;
  }
}

function warn(label, condition, suggestion) {
  if (condition) {
    console.log(`  ${PASS} ${label}`);
  } else {
    console.log(`  ${WARN} ${label} ${DIM}(optional)${RESET}`);
    if (suggestion) console.log(`    ${DIM}→ ${suggestion}${RESET}`);
    warnings++;
  }
}

function commandExists(cmd) {
  try {
    execSync(`which ${cmd}`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function getNodeVersion() {
  try {
    const version = execSync("node --version", { encoding: "utf-8" }).trim();
    const major = parseInt(version.replace("v", "").split(".")[0]);
    return major;
  } catch {
    return 0;
  }
}

console.log(`\n${CYAN}  CareerHunter Doctor${RESET}`);
console.log(`  ${"─".repeat(30)}\n`);

// --- Prerequisites ---
console.log(`  ${CYAN}Prerequisites${RESET}`);

const nodeVersion = getNodeVersion();
check("Node.js >= 18", nodeVersion >= 18, "Install Node.js 18+ from https://nodejs.org");
check("npm installed", commandExists("npm"), "npm comes with Node.js");

let playwrightOk = false;
try {
  await import("playwright");
  playwrightOk = true;
} catch {}
check("Playwright installed", playwrightOk, "Run: npm install");

warn("Go installed", commandExists("go"), "Install Go from https://go.dev (only needed for dashboard)");

console.log();

// --- Required Directories ---
console.log(`  ${CYAN}Directories${RESET}`);

const requiredDirs = ["data", "reports", "output", "jds", "modes", "config", "templates", "batch"];
for (const dir of requiredDirs) {
  check(`${dir}/`, existsSync(resolve(dir)), `Run: mkdir -p ${dir}`);
}

console.log();

// --- Required Files ---
console.log(`  ${CYAN}Configuration${RESET}`);

check("config/profile.yml", existsSync(resolve("config/profile.yml")),
  "Run: cp config/profile.example.yml config/profile.yml");

check("portals.yml", existsSync(resolve("portals.yml")),
  "Run: cp templates/portals.example.yml portals.yml");

check("cv.md", existsSync(resolve("cv.md")),
  "Create cv.md with your CV in markdown format");

check("data/applications.md", existsSync(resolve("data/applications.md")),
  "The tracker will be created on first evaluation");

console.log();

// --- Optional Files ---
console.log(`  ${CYAN}Optional${RESET}`);

warn("article-digest.md", existsSync(resolve("article-digest.md")),
  "Add your publications for richer evaluations");

warn("modes/_profile.md", existsSync(resolve("modes/_profile.md")),
  "Copy modes/_profile.template.md for custom archetypes");

warn("interview-prep/story-bank.md", existsSync(resolve("interview-prep/story-bank.md")),
  "Stories accumulate across evaluations");

console.log();

// --- Summary ---
console.log(`  ${"─".repeat(30)}`);
if (issues === 0 && warnings === 0) {
  console.log(`  ${GREEN}All checks passed! Ready to go.${RESET}\n`);
} else if (issues === 0) {
  console.log(`  ${GREEN}All required checks passed.${RESET} ${YELLOW}${warnings} optional item(s) missing.${RESET}\n`);
} else {
  console.log(`  ${RED}${issues} issue(s)${RESET} and ${YELLOW}${warnings} warning(s)${RESET} found. Fix required items above.\n`);
}

process.exit(issues > 0 ? 1 : 0);
