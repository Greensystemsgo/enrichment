#!/usr/bin/env bash
# Periodically land the cut lane on main — but only what it can prove.
#
# The lane runs indefinitely, so there is no "wait for it to finish". This
# wakes on an interval, merges if the lane is ahead, VERIFIES the merged
# result, and hard-resets main if the merge is red. A green lane gate proves
# the lane's tree; it does not prove the merge.
#
# Detached on purpose: a watcher meant to run for days must not be a child of
# a terminal or a chat session. That mistake cost us 31 unmerged commits.
set -uo pipefail
REPO=/home/ncorriveau/dev/enrichment
LOG="$REPO/.coldframe/merge-daemon.log"
INTERVAL=${MERGE_INTERVAL:-1800}
PORT=${MERGE_PORT:-8129}

say() { printf '[%s] %s\n' "$(date +%H:%M:%S)" "$*" >>"$LOG"; }
cd "$REPO" || exit 1
say "daemon up — every ${INTERVAL}s, verifying on port $PORT"

while true; do
  sleep "$INTERVAL"

  [ -f "$REPO/.coldframe/MERGE_STOP" ] && { say "MERGE_STOP present — exiting"; exit 0; }
  git rev-parse --verify coldframe/cut >/dev/null 2>&1 || { say "no lane branch"; continue; }
  [ -n "$(git status --porcelain)" ] && { say "main is dirty — skipping"; continue; }
  [ -n "$(git ls-files --unmerged)" ] && { say "merge already in progress — skipping"; continue; }

  ahead=$(git rev-list --count main..coldframe/cut 2>/dev/null || echo 0)
  [ "$ahead" -eq 0 ] && continue

  before=$(git rev-parse HEAD)
  say "merging $ahead commit(s) from the lane"
  if ! git merge --no-ff coldframe/cut -m "merge(cut): lane work ($ahead commits)" >>"$LOG" 2>&1; then
    files=$(git diff --name-only --diff-filter=U | tr '\n' ' ')
    git merge --abort 2>/dev/null
    say "CONFLICT in: $files — aborted, left main clean. needs a human."
    continue
  fi

  if ! node test-invariants.js >>"$LOG" 2>&1; then
    say "INVARIANTS RED — a sealed promise broke in the merge. resetting main."
    git reset --hard "$before" >>"$LOG" 2>&1
    continue
  fi

  if ! ENRICHMENT_TEST_PORT=$PORT timeout 1500 node test-playthrough.js >/tmp/merge-verify.log 2>&1; then
    say "SUITE RED on the merged result — resetting main to $before"
    git reset --hard "$before" >>"$LOG" 2>&1
    continue
  fi

  fails=$(grep -c '\[FAIL\]' /tmp/merge-verify.log || true)
  overall=$(grep -o 'OVERALL: [0-9/]* ([0-9.]*%)' /tmp/merge-verify.log | tail -1)
  if [ "${fails:-0}" -gt 0 ]; then
    say "MERGED BUT $fails failing assertion(s) — $overall. resetting main; needs a human."
    git reset --hard "$before" >>"$LOG" 2>&1
    continue
  fi
  say "landed $ahead commit(s) — $overall, 0 failing assertions"
done
