#!/usr/bin/env node

/**
 * CareerHunter Cloud Sync
 * Parses local data/applications.md and reports/*.md, then upserts to Supabase.
 *
 * Usage: node sync-to-cloud.mjs
 *
 * Requires SUPABASE_URL and SUPABASE_SERVICE_KEY in .env or environment.
 */

import { readFileSync, readdirSync, existsSync } from "fs";
import { resolve, join } from "path";

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

// --- Config ---

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error(`${RED}Error: Set SUPABASE_URL and SUPABASE_SERVICE_KEY environment variables.${RESET}`);
  console.error(`${DIM}Example: SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_KEY=eyJ... node sync-to-cloud.mjs${RESET}`);
  process.exit(1);
}

console.log(`\n${CYAN}  CareerHunter Cloud Sync${RESET}`);
console.log(`  ${"─".repeat(24)}\n`);

// --- Parse applications.md ---

function parseApplications() {
  const trackerPath = resolve("data/applications.md");
  if (!existsSync(trackerPath)) {
    console.log(`  ${YELLOW}!${RESET} No data/applications.md found. Nothing to sync.`);
    return [];
  }

  const content = readFileSync(trackerPath, "utf-8");
  const lines = content.split("\n");
  const apps = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|") || trimmed.startsWith("| #") || trimmed.startsWith("|--") || trimmed.startsWith("| -")) continue;

    const parts = trimmed.split("|").map(p => p.trim()).filter(Boolean);
    if (parts.length < 6) continue;

    const num = parseInt(parts[0]);
    if (isNaN(num)) continue;

    const scoreMatch = parts[4]?.match(/(\d+\.?\d*)/);
    const score = scoreMatch ? parseFloat(scoreMatch[1]) : null;

    const pdfField = (parts[6] || "").toLowerCase();
    const hasPdf = ["yes", "✓", "true", "✅"].includes(pdfField);

    const reportMatch = (parts[7] || "").match(/\[(\d+)\]\((reports\/[^)]+)\)/);
    const reportPath = reportMatch ? reportMatch[2] : null;

    apps.push({
      number: num,
      date: parts[1],
      company: parts[2],
      role: parts[3],
      score,
      status: (parts[5] || "evaluated").toLowerCase(),
      has_pdf: hasPdf,
      report_path: reportPath,
      notes: parts[8] || null,
    });
  }

  console.log(`  ${GREEN}✓${RESET} Parsed ${apps.length} applications from tracker.`);
  return apps;
}

// --- Parse a report file ---

function parseReport(reportPath) {
  const fullPath = resolve(reportPath);
  if (!existsSync(fullPath)) return null;

  const content = readFileSync(fullPath, "utf-8");
  const report = { raw_markdown: content };

  // Extract Block A fields from tables
  const tableFields = {
    archetype: /archetype\s*\|([^|]+)/i,
    domain: /domain\s*\|([^|]+)/i,
    function_type: /function\s*\|([^|]+)/i,
    seniority: /seniority\s*\|([^|]+)/i,
    remote: /remote\s*\|([^|]+)/i,
    team_size: /team.size\s*\|([^|]+)/i,
    tldr: /tl;?dr\s*\|([^|]+)/i,
  };

  for (const [key, regex] of Object.entries(tableFields)) {
    const match = content.match(regex);
    if (match) report[key] = match[1].trim().replace(/\*\*/g, "");
  }

  // Extract scoring dimensions
  const scoreFields = {
    score_cv_match: /CV Match\s*\|\s*(\d+\.?\d*)/i,
    score_north_star: /North Star\s*\|\s*(\d+\.?\d*)/i,
    score_compensation: /Compensation\s*\|\s*(\d+\.?\d*)/i,
    score_growth: /Growth\s*\|\s*(\d+\.?\d*)/i,
    score_culture: /Culture\s*\|\s*(\d+\.?\d*)/i,
    score_technical: /Technical\s*(?:Fit)?\s*\|\s*(\d+\.?\d*)/i,
    score_remote: /Remote\s*(?:\/Location)?\s*\|\s*(\d+\.?\d*)/i,
    score_company_stage: /Company Stage\s*\|\s*(\d+\.?\d*)/i,
    score_team_quality: /Team Quality\s*\|\s*(\d+\.?\d*)/i,
    score_red_flags: /Red Flags\s*\|\s*(\d+\.?\d*)/i,
  };

  for (const [key, regex] of Object.entries(scoreFields)) {
    const match = content.match(regex);
    if (match) report[key] = parseFloat(match[1]);
  }

  // Final score
  const finalMatch = content.match(/Final Score:\s*(\d+\.?\d*)/i);
  if (finalMatch) report.final_score = parseFloat(finalMatch[1]);

  // Compensation fields
  const compFields = {
    market_range: /Market Range\s*\|([^|]+)/i,
    company_range: /Company Range\s*\|([^|]+)/i,
    target_range: /Target Range\s*\|([^|]+)/i,
    comp_score: /Comp Score\s*\|\s*(\d+\.?\d*)/i,
  };

  for (const [key, regex] of Object.entries(compFields)) {
    const match = content.match(regex);
    if (match) {
      report[key] = key === "comp_score" ? parseFloat(match[1]) : match[1].trim();
    }
  }

  // Level strategy
  const levelMatch = content.match(/Downlevel Risk:\s*(\w+)/i);
  if (levelMatch) report.downlevel_risk = levelMatch[1];

  return report;
}

// --- Supabase REST API helpers ---

async function supabaseRequest(table, method, body, query = "") {
  const url = `${SUPABASE_URL}/rest/v1/${table}${query}`;
  const res = await fetch(url, {
    method,
    headers: {
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      "Prefer": method === "POST" ? "resolution=merge-duplicates,return=representation" : "return=representation",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase ${method} ${table}: ${res.status} ${text}`);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// --- Main ---

async function main() {
  const apps = parseApplications();
  if (apps.length === 0) {
    console.log(`\n  ${DIM}Nothing to sync.${RESET}\n`);
    return;
  }

  let synced = 0;
  let reportsSynced = 0;
  let errors = 0;

  for (const app of apps) {
    try {
      // Upsert application
      const { report_path, ...appData } = app;
      const result = await supabaseRequest("applications", "POST", appData, "?on_conflict=number");

      if (result && result[0]) {
        synced++;
        const appId = result[0].id;

        // Sync report if exists
        if (report_path) {
          const reportData = parseReport(report_path);
          if (reportData) {
            reportData.application_id = appId;
            await supabaseRequest("reports", "POST", reportData, "?on_conflict=application_id");
            reportsSynced++;
          }
        }
      }
    } catch (err) {
      console.log(`  ${RED}✗${RESET} Error syncing #${app.number} ${app.company}: ${err.message}`);
      errors++;
    }
  }

  console.log();
  console.log(`  ${"─".repeat(24)}`);
  console.log(`  Applications synced: ${GREEN}${synced}${RESET}`);
  console.log(`  Reports synced: ${GREEN}${reportsSynced}${RESET}`);
  if (errors > 0) console.log(`  Errors: ${RED}${errors}${RESET}`);
  console.log();
}

main().catch((err) => {
  console.error(`  ${RED}Fatal error: ${err.message}${RESET}`);
  process.exit(1);
});
