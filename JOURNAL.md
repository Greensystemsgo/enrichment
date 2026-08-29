# Journal

One entry per iteration. Newest at the bottom.

## 1 — 2026-08-29 — cut — Trim the FAQ from 29 answers to 6
**Did:** `js/pages.js` FAQ page: 28 answers across 6 section labels -> 6 flat
answers (the localStorage-safety lie the Archive contradicts, personalized
pricing, ignoring a Calibration Check, Handover-not-Ascension, the collectible
death clock, "Can I actually win?"). Also deleted the "Why We Do What We Do"
thesis box on that page — same fault the cut was aimed at — and the now-unused
`.faq-section-label` CSS. No test froze an answer's text (the manifest matches
only the `FAQ PAGE:` log string), so nothing had to be retired.
**Verified:** `.coldframe/verify` — GREEN in 158s. Invariants 13 passed / 0
failed; playthrough OVERALL 292/292 (100.0%), 0 MISS, exit 0.
**Result:** DONE
**Next:** Two things that cost me time. (1) A fresh lane worktree has no
`node_modules`, so the gate dies instantly on `Cannot find module 'playwright'`
— `ln -s ../enrichment/node_modules node_modules` (gitignored) before you run
it. (2) The worktree was hard-reset + cleaned underneath me mid-iteration
(reflog: `reset: moving to HEAD`), losing an applied, verified edit. Commit as
soon as the gate is green; do not leave work sitting in the tree.
**Ruling recorded:** REVIEW.md §2 — the brief's "keep the accessibility one"
referred to an FAQ answer that never existed. A subtraction lane does not write
one to satisfy a keep-list; if the a11y price pin deserves a public sentence it
is a new NOW item.
