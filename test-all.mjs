#!/usr/bin/env node

/**
 * CareerHunter Test Suite
 * Runs all verification scripts.
 *
 * Usage: node test-all.mjs
 */

import { execSync } from "child_process";
import { existsSync } from "fs";
import { resolve } from "path";

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

let passed = 0;
let failed = 0;

function runTest(name, script, condition = true) {
  if (!condition) {
    console.log(`  ${DIM}⊘ ${name} — skipped (prerequisite missing)${RESET}`);
    return;
  }

  try {
    execSync(`node ${script}`, { stdio: "pipe", cwd: process.cwd() });
    console.log(`  ${GREEN}✓${RESET} ${name}`);
    passed++;
  } catch (err) {
    console.log(`  ${RED}✗${RESET} ${name}`);
    if (err.stdout) {
      const output = err.stdout.toString().trim();
      const lastLines = output.split("\n").slice(-3).join("\n");
      console.log(`    ${DIM}${lastLines}${RESET}`);
    }
    failed++;
  }
}

console.log(`\n${CYAN}  CareerHunter Test Suite${RESET}`);
console.log(`  ${"─".repeat(24)}\n`);

// Run checks
runTest("Doctor (setup verification)", "doctor.mjs");
runTest("CV Sync Check", "cv-sync-check.mjs", existsSync(resolve("cv.md")));
runTest("Pipeline Verification", "verify-pipeline.mjs", existsSync(resolve("data/applications.md")));
runTest("Version Check", "update-system.mjs check");

console.log();
console.log(`  ${"─".repeat(24)}`);
console.log(`  Passed: ${GREEN}${passed}${RESET} | Failed: ${failed === 0 ? GREEN + "0" + RESET : RED + failed + RESET}`);

if (failed === 0) {
  console.log(`\n  ${GREEN}All tests passed!${RESET}\n`);
} else {
  console.log(`\n  ${RED}${failed} test(s) failed. Review output above.${RESET}\n`);
}

process.exit(failed > 0 ? 1 : 0);
