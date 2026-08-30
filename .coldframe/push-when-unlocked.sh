#!/usr/bin/env bash
# One-shot: push main as soon as an ssh identity becomes available.
# Authorised by the user ("push and keep going"); the key is passphrase-
# protected so this waits for them to unlock it rather than nagging.
# Fast-forward only, clean tree only, exits after one successful push.
set -uo pipefail
REPO=/home/ncorriveau/dev/enrichment
LOG="$REPO/.coldframe/push.log"
cd "$REPO" || exit 1
say(){ printf '[%s] %s\n' "$(date +%H:%M:%S)" "$*" >>"$LOG"; }
say "waiting for an ssh identity (up to 24h)"
for _ in $(seq 1 2880); do
  if ssh-add -l >/dev/null 2>&1; then
    say "identity available"
    [ -n "$(git status --porcelain)" ] && { say "tree dirty — waiting"; sleep 30; continue; }
    if git push origin main >>"$LOG" 2>&1; then
      say "pushed main -> origin ($(git rev-parse --short main))"
      exit 0
    fi
    say "push failed; will retry"
  fi
  sleep 30
done
say "gave up after 24h"
