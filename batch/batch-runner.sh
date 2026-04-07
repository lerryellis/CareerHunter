#!/usr/bin/env bash

# CareerHunter Batch Runner
# Orchestrates parallel job evaluations using claude workers.
#
# Usage:
#   ./batch-runner.sh [OPTIONS] <urls-file>
#   cat urls.txt | ./batch-runner.sh [OPTIONS]
#
# Options:
#   --max-workers=N     Max parallel workers (default: 3, max: 5)
#   --retry-failed      Re-run failed entries from batch-state.tsv
#   --help              Show this help

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
STATE_FILE="$SCRIPT_DIR/batch-state.tsv"
ADDITIONS_DIR="$SCRIPT_DIR/tracker-additions"
LOGS_DIR="$SCRIPT_DIR/logs"
PROMPT_FILE="$SCRIPT_DIR/batch-prompt.md"

MAX_WORKERS=3
RETRY_FAILED=false
URLS_FILE=""

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --max-workers=*)
      MAX_WORKERS="${1#*=}"
      if (( MAX_WORKERS > 5 )); then MAX_WORKERS=5; fi
      if (( MAX_WORKERS < 1 )); then MAX_WORKERS=1; fi
      shift
      ;;
    --retry-failed)
      RETRY_FAILED=true
      shift
      ;;
    --help)
      head -15 "$0" | tail -12
      exit 0
      ;;
    *)
      URLS_FILE="$1"
      shift
      ;;
  esac
done

# Ensure directories
mkdir -p "$ADDITIONS_DIR" "$LOGS_DIR"

echo ""
echo "  CareerHunter Batch Runner"
echo "  ─────────────────────────"
echo "  Max workers: $MAX_WORKERS"
echo ""

# Collect URLs
declare -a URLS=()

if [ "$RETRY_FAILED" = true ] && [ -f "$STATE_FILE" ]; then
  echo "  Retrying failed entries..."
  while IFS=$'\t' read -r id url status rest; do
    if [ "$status" = "failed" ]; then
      URLS+=("$url")
    fi
  done < "$STATE_FILE"
elif [ -n "$URLS_FILE" ] && [ -f "$URLS_FILE" ]; then
  while IFS= read -r url; do
    url="$(echo "$url" | xargs)" # trim whitespace
    if [ -n "$url" ] && [[ "$url" != \#* ]]; then
      URLS+=("$url")
    fi
  done < "$URLS_FILE"
elif [ ! -t 0 ]; then
  while IFS= read -r url; do
    url="$(echo "$url" | xargs)"
    if [ -n "$url" ] && [[ "$url" != \#* ]]; then
      URLS+=("$url")
    fi
  done
else
  echo "  Error: No URLs provided."
  echo "  Usage: ./batch-runner.sh <urls-file>"
  echo "         cat urls.txt | ./batch-runner.sh"
  exit 1
fi

TOTAL=${#URLS[@]}
echo "  URLs to process: $TOTAL"
echo ""

if [ "$TOTAL" -eq 0 ]; then
  echo "  Nothing to process."
  exit 0
fi

# Initialize state file
if [ ! -f "$STATE_FILE" ] || [ "$RETRY_FAILED" = false ]; then
  echo -e "id\turl\tstatus\treport_num\tscore\terror\tretries" > "$STATE_FILE"
fi

# Track running workers
declare -A PIDS=()
COMPLETED=0
FAILED=0
IDX=0

# Worker launcher
launch_worker() {
  local id=$1
  local url=$2
  local log_file="$LOGS_DIR/worker-${id}.log"

  echo -e "${id}\t${url}\trunning\t\t\t\t0" >> "$STATE_FILE"

  # Launch claude worker in background
  (
    cd "$PROJECT_DIR"
    if command -v claude &> /dev/null; then
      echo "Evaluating: $url" > "$log_file"
      claude -p "$(cat "$PROMPT_FILE")" "Evaluate this job: $url. Report number: $id" >> "$log_file" 2>&1
      echo "exit_code=$?" >> "$log_file"
    else
      echo "Error: 'claude' CLI not found. Install Claude Code to use batch processing." > "$log_file"
    fi
  ) &

  PIDS[$id]=$!
  echo "  [Worker $id] Started: $url"
}

# Process URLs with worker pool
while [ $IDX -lt $TOTAL ] || [ ${#PIDS[@]} -gt 0 ]; do
  # Launch workers up to max
  while [ $IDX -lt $TOTAL ] && [ ${#PIDS[@]} -lt $MAX_WORKERS ]; do
    IDX=$((IDX + 1))
    launch_worker "$IDX" "${URLS[$((IDX-1))]}"
  done

  # Wait for any worker to finish
  if [ ${#PIDS[@]} -gt 0 ]; then
    for id in "${!PIDS[@]}"; do
      if ! kill -0 "${PIDS[$id]}" 2>/dev/null; then
        wait "${PIDS[$id]}" 2>/dev/null || true
        log_file="$LOGS_DIR/worker-${id}.log"

        if grep -q '"success": true' "$log_file" 2>/dev/null; then
          echo "  [Worker $id] Completed successfully"
          COMPLETED=$((COMPLETED + 1))
        else
          echo "  [Worker $id] Failed (check $log_file)"
          FAILED=$((FAILED + 1))
        fi

        unset "PIDS[$id]"
      fi
    done
    sleep 1
  fi
done

# Summary
echo ""
echo "  ─────────────────────────"
echo "  Batch Complete"
echo "  Total:     $TOTAL"
echo "  Succeeded: $COMPLETED"
echo "  Failed:    $FAILED"
echo ""
echo "  Next steps:"
echo "    node merge-tracker.mjs    # Merge results into tracker"
echo "    node verify-pipeline.mjs  # Verify pipeline integrity"
echo ""
