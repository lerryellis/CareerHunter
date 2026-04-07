#!/usr/bin/env node

/**
 * CareerHunter Status Normalizer
 * Maps status aliases to canonical values using templates/states.yml.
 *
 * Usage: node normalize-statuses.mjs
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve } from "path";

const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

const trackerPath = resolve("data/applications.md");
const statesPath = resolve("templates/states.yml");

console.log(`\n${CYAN}  CareerHunter Status Normalizer${RESET}`);
console.log(`  ${"─".repeat(32)}\n`);

if (!existsSync(trackerPath)) {
  console.log(`  ${DIM}No tracker found.${RESET}\n`);
  process.exit(0);
}

// Build alias → canonical map from states.yml
const aliasMap = new Map();

if (existsSync(statesPath)) {
  const statesContent = readFileSync(statesPath, "utf-8");
  let currentState = null;

  for (const line of statesContent.split("\n")) {
    const nameMatch = line.match(/^\s*- name:\s*(\w+)/);
    if (nameMatch) {
      currentState = nameMatch[1].toLowerCase();
      aliasMap.set(currentState, currentState);
      continue;
    }
    const aliasMatch = line.match(/^\s*- (.+)/);
    if (aliasMatch && currentState && !line.includes("name:") && !line.includes("description:")) {
      const alias = aliasMatch[1].trim().replace(/["']/g, "").toLowerCase();
      if (alias && alias !== currentState) {
        aliasMap.set(alias, currentState);
      }
    }
  }
}

console.log(`  Loaded ${aliasMap.size} status mappings.\n`);

// Process tracker
const content = readFileSync(trackerPath, "utf-8");
const lines = content.split("\n");
let normalized = 0;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (!line.trim().startsWith("|") || line.includes("| #") || line.includes("|--")) continue;

  const parts = line.split("|");
  if (parts.length < 7) continue;

  const statusField = parts[6]?.trim().toLowerCase();
  if (statusField && aliasMap.has(statusField)) {
    const canonical = aliasMap.get(statusField);
    if (statusField !== canonical) {
      parts[6] = ` ${canonical} `;
      lines[i] = parts.join("|");
      console.log(`  ${YELLOW}!${RESET} Row: "${statusField}" → "${canonical}"`);
      normalized++;
    }
  }
}

if (normalized > 0) {
  writeFileSync(trackerPath, lines.join("\n"));
}

console.log();
console.log(`  ${"─".repeat(32)}`);
if (normalized === 0) {
  console.log(`  ${GREEN}All statuses are canonical.${RESET}\n`);
} else {
  console.log(`  ${GREEN}Normalized ${normalized} status(es).${RESET}\n`);
}
