# Where this was left — 2026-08-30

Paused for quota, not for trouble. Everything is green and merged.

## State at pause

- `main` is green: **289/289**, 0 failing assertions, invariants **13/13**.
- The `cut` lane was stopped gracefully (`coldframe stop`) — it finished its
  iteration and exited. Nothing was killed mid-work.
- The merge daemon was stopped. It had already landed and verified everything
  the lane produced.
- Pushed. `origin/main` == `main`. **Pushing is a human step here, on purpose** —
  see "Keys" below. There is no push automation and there should not be one.

## Why it was paused

Measured, not estimated, from 117 lane transcripts: **~280k tokens per
iteration** (input + output + cache-create), at **~3 iterations/hour**.
With 76 hours to the weekly reset that projected to ~229 iterations and ~64M
tokens — twice what the loop had spent in its entire life — against 31%
remaining headroom, with the +50% promo expiring Aug 31.

## To resume

```
cd ~/dev/enrichment
~/dev/coldframe/coldframe start --lanes cut          # the lane
(setsid nohup .coldframe/merge-daemon.sh >/dev/null 2>&1 &)   # the merger
```

**Before restarting, decide the throttle.** `coldframe.toml` currently reads
`model = "opus"`, `sleep = 30`. The recommendation on pause was `sleep = 1800`
(30 min) keeping opus: ~76 iterations, ~21M tokens, comfortably inside a fresh
week. Opus was kept deliberately — this lane's value has come from judgment
rather than throughput, and the work at the top of the queue is judgment work.

## What the loop should pick up first

`QUEUE.md` NOW, top item: **the Calibration Check tallies people for ignoring
something they were never shown.** `js/attention.js:662` increments
`calibrationIgnored` whether or not the check ever rendered, and Phase 7 cites
that tally back as retroactive consent. The game is manufacturing evidence of a
choice it never offered. That is the one thing this work is not allowed to do
by accident.

Then: the banner and the cards quote different surcharges (+56% vs +35%);
`formatNumber` collapses the struck-through comparison to the same string below
~8%; body text failing contrast at 2.16:1.
