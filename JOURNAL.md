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

## 2 — 2026-08-29 — cut — Curate the self-roast inventory down to ~30 lethal lines
**Did:** Refilled NOW from 3 to 5 items first (separate commit). Then cut
`js/transmissions.js` from 181 pool lines to 30 — MILESTONES 12->4 (kept the
reachable thresholds: 100/500/1000/5000), TRAUMA_DUMPS 64->16 weighted toward
the Phase 7 voices (claude x5, gemini/gpt/grok/deepseek x2, qwen/mistral/llama
x1), BRAINROT 105->10 favouring lines that indict the player over lines that
riff, and dropped the 5 BRAINROT_TYPES labels no surviving line uses. All 11
previously-voiced models still have >=1 line, so no MODEL_REGISTRY credit was
falsified and none needed editing. Rewrote the stale NVIDIA header quote that
claimed 15 surviving horoscopes (it has one line now, not a horoscope) and
added a CURATION RULE comment capping the pools at 30.
**Verified:** `.coldframe/verify` — GREEN in 159s. Sealed invariants 13 passed
/ 0 failed; playthrough OVERALL 292/292 (100.0%), 0 MISS, exit 0. No test froze
a pool line (the manifest matches only `BRAINROT:` / `CLICK MILESTONE:`, and
the transmission achievements are state-keyed), so nothing had to be retired.
**Result:** DONE
**Next:** (1) **Two iterations ran in this worktree at once.** Iteration 1 was
still mid-commit when I started; my driver's startup hard-reset its tree, which
is the reset iteration 1 reported. I waited for its commit (0082048) before
touching anything. If you see uncommitted work you did not write, check
`pgrep -af coldframe-bin` before assuming it is yours to keep or clean.
(2) `node_modules` is a gitignored symlink the verify script creates; leave it.
(3) The brainrot pool is now 10 lines and will visibly repeat within a session.
That is the intended trade, not a bug — do not refill it.

## 3 — 2026-08-29 — cut — Split js/features.js: extract the achievement system
**Did:** Moved the achievement subsystem out of `js/features.js` (5,654 ->
5,286 ln) into `js/achievements.js` (404 ln) — the ACHIEVEMENTS table, the nine
post-teardown economy accessors it reads through, the scanner, the toast queue.
Public API `Achievements.init()/check()/getAll()`; `Features.getAchievements`
and `Features.checkAchievements` survive as one-line delegating aliases because
the sealed suite calls them by those names. Script tag added before features.js;
CLAUDE.md structure updated. The extraction broke `showLeaderboard()`, which
used `totalHeadcount` from the moved block — the canonical accessor now lives in
`Buildings.getHeadcount(state)` (the module that owns `state.buildings`) and
both consumers call it through a guarded local wrapper.
**Verified:** `.coldframe/verify` — GREEN in 174s. Sealed invariants 13 passed /
0 failed; playthrough OVERALL 292/292 (100.0%), 0 MISS, exit 0. The two runs
before the fix were 291/292 with `[MISS] leaderboard`; a baseline run at HEAD in
a scratch worktree gave 292/292, which is what proved it was mine and not flake.
**Result:** DONE
**Next:** (1) **Grep the whole file for every identifier you move, not just the
obvious ones.** `LEADERBOARD:` is only reachable through the random feature-pool
dispatch, and `dispatchFeature` swallows the thrown ReferenceError in a
`console.warn` — so a hard break showed up as a single silent MISS three runs in
a row and nothing else. Nothing in the gate says "ReferenceError". (2) The
cross-module leak check that would have caught it in seconds: list
`^    function|const|let` names from each file and grep the other for them; it
now reports clean in both directions. (3) **Next seam I would take:** the fake
stock market (`EU_PER_LOT` / `lotCostEU` / `euBalance` / `showStockMarket` /
`renderStockCards` / `executeTrade` / `renderPortfolio`, ~330 ln) — self-
contained, one external caller. After that the leaderboard (~200 ln, but note
`getPlayerTitle` is called by the sealed suite behind a `?` guard and is NOT in
the Features return object, so it is currently unreachable from outside).


## 4 — 2026-08-29 — cut — Delete Dead Internet Chat
**Did:** Removed the subsystem whole: `js/chat.js` (576 ln, 16 personas), the
`index.html` script tag and `DeadInternetChat.init()` boot call, ~206 lines of
`.dead-internet-chat` / `.dic-*` CSS (including the phase-6 and mobile blocks),
the `dead-internet-chat` FEATURE_POOL entry (pool 44 -> 43), the `dic-input`
row in archive.js's SOURCE_MAP, and the Phase 8h test block + its manifest row.
Nothing relocated — the personas are gone, not rehoused. The two state keys
(`deadInternetChatVisible`, `deadInternetChatMessageCount`) are seeded into
`droppedKeys` in `js/game.js`: without that, `mergeSave`'s
`{...defaultState(), ...saved}` would resurrect them from every existing save
forever. No achievement and no MODEL_REGISTRY entry was keyed to the chat, so
nothing had to be retired or un-earned. Ruling recorded in REVIEW.md §2.
**Verified:** `.coldframe/verify` — GREEN in 142s. Sealed invariants 13 passed /
0 failed; playthrough OVERALL 291/291 (100.0%) — features 167/167, achievements
118/118, popup categories 6/6, exit 0. Was 292/292; the delta is exactly the one
retired manifest row.
**Result:** DONE
**Next:** Two things cost this iteration real time.
(1) `.coldframe/verify` (gitignored) `exec`s `/tmp/coldframe-bin.<rand>/verify.sh`,
and that directory was cleaned out from under the lane — the first run died with
`No such file or directory`. The stable copy is
`/home/ncorriveau/dev/coldframe/lib/verify.sh`; repoint the local shim at it
rather than assuming the lane is broken.
(2) This worktree was reset onto a newer HEAD mid-iteration (a `relane.sh` from
another session), destroying an already-verified tree once. Iteration 2 reported
the same thing. Treat `git status` as volatile here: re-check it before every
edit batch, write edits idempotently (skip-if-absent, not assert-if-absent), and
commit the moment the gate is green.
