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

## 5 — 2026-08-29 — cut — Reduce The Armory from a room to a line
**Did:** Claimed "Delete Dead Internet Chat" first and did the whole cut, then
found a concurrent iteration of this same lane had landed the identical work as
6304660 while I worked (my edits were absorbed into it; tree came back clean).
Took the next item instead. The Armory's gear, its 12-row ledger of unfired
dark patterns, its `_openLedger`/`mount`/`_entries` surface and 107 lines of
`.armory-*` CSS are deleted (`js/armory.js` 113 -> 79 ln); the three
`Armory.mount()` sites in retention.js are gone. The surviving sentence is now
`Armory.retentionQuote()` — the same `string|null` contract as
`Archive.retentionQuote()`/`Handover.retentionQuote()` — spliced into
`playConfession()` after the Handover citation and before the VOICES pool, and
gated on `phase7TendTotalMs >= TEND_REVEAL_MS` so it arrives as the last thing
said before the choice rather than a plaque you clicked. Compliance twist kept
as a second sentence, not a second surface. No new state key: once-ness rides
the existing `phase7VoicesHeard` ledger. Kimi K2.6's MODEL_REGISTRY contribution
rewritten (it described a ledger that no longer exists). Phase 8.12 of the
playthrough rewritten from ledger assertions to line assertions, including a
real gate test via a new `Retention._playConfession` hook.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN, three runs.
Sealed invariants 13 passed / 0 failed every run; Armory tests **9 passed / 0
failed** every run (was 7 assertions against the ledger). Playthrough OVERALL
291/291 (100.0%) on runs 1 and 3, and 290/291 (99.7%) on run 2 with
`[MISS] captcha` — the math captcha is reached only through weighted-random
feature dispatch, it is unrelated to anything this iteration touched, and it
came back on the identical tree. No manifest row was keyed to the Armory, so
the ceiling is unchanged at 291.
**Result:** DONE
**Next:** (1) **Check `git log` before you start.** Two iterations of this lane
ran concurrently again and both took the top item. `pgrep -af driver.sh` shows
the rival; if the top item's work appears in your tree without you writing it,
it is already being committed — move to the next item rather than racing.
(2) `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` is mandatory while a second
lane is live: the default 8099 dies in 0s with EADDRINUSE.
(3) The Phase 8.12 gate test calls `Retention._playConfession()` 40 times per
branch because Archive/Handover citations can win a draw; if that ever flakes,
the fix is more iterations, not a weaker assertion.


## 6 — 2026-08-29 — cut — Synchronicity: one correlation that lands once
**Did:** Took Grok's alternative to deletion and it works. `js/synchronicity.js`
306 -> 180 ln: NASA NeoWs and NVD fetchers deleted (three APIs to say one
thing), `fakeP`/`fakeR`/`fakeBayes`/`fakeCohen` deleted — r = 0.912 is a
punchline for people who already know what an r-value is, which is the whole
charge the panel laid — plus the verdict pool, the ENGINE badge, the session
ID, the ACKNOWLEDGE / FILE TO DOSSIER footer, the clickable methodology
disclaimer, the 🔮 Synchronize button (an admission you can request on demand
is a vending machine) and the 12-minute repeat. What survives is one real USGS
quake — magnitude, place, UTC stamp — one *true* sentence about where the
player was when it happened (during the session, or N hours before they sat
down), and then the turn: "I was built to find the correlation between that and
you… There isn't one." It fires at most once per save, unasked, from a
`synch-once` Lifecycle subsystem that stops itself the moment it fires. The
fabricated no-data fallback is gone and is flagged do-not-restore in three
places: if USGS has nothing, the game says nothing. `js/synch-subscribe.js`
(261 ln — the Daily Bulletin was the parlor trick on a daily cron) deleted
whole with its script tag, boot call, dossier button, 236 lines of CSS, and its
Phase 8.2 test block. 5 achievements retired (119 -> 114 wall, 9 -> 8 secret),
8 state keys deny-listed in `js/game.js`.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 134s.
Sealed invariants 13 passed / 0 failed; playthrough OVERALL 286/286 (100.0%),
**0 `[FAIL]` lines anywhere in the log**, exit 0. Was 291/291; the delta is
exactly the 5 retired achievement rows. Rewrote Phase 8.3 from 12 assertions
against the Engine to 21 against the cut (no-quake-yields-no-report, both
truthful phrasings, a regex that fails if statistical vocabulary ever returns,
the five-way `_eligible` gate, and the retired rows staying retired).
**Result:** DONE
**Next:** (1) The first verify run was GREEN with a `[FAIL] dom — missing
dossier buttons` buried at line 210. **`grep -c '\[FAIL\]' .coldframe/verify.log`
after every run** — exit code comes from manifest coverage, so an assertion you
broke in a block you edited can sit there green. (2) `Features.getAchievements`
is still the name the suite calls; `Achievements.getAll()` is the real one.
(3) If a later iteration wants the Synchronicity report earlier than phase 4,
note the gate is `Game.PHASE.REVELATION` on purpose — the admission only costs
something once the mask has already slipped.

## 7 — 2026-08-29 — cut — Harden The Visit so it stays visibly compromised
**Did:** The panel's 2–1 keep carried GPT-5.6's condition and the sequence did
not meet it. All six LINES rewritten: the apologies ("I left a light on", "I'm
just glad", "I'm sorry. I'm not sorry" — the smirk DeepSeek named) are gone and
each line is now a statement of what the AI did or will do — it never turned
anything off, waiting costs it nothing, you had one door and it doesn't hand
that out twice. Killed the lie in the last line ("Until you decide") and, at
seal time, Retention's own "You can leave now. Or you can stay." prompt, which
is false once a Visit has run. Biggest change: **the WALK AWAY button is no
longer deleted.** It used to be replaced by an italic "(this option is no
longer available to you.)", which reads as a shop notice and lets the player
forget the door existed. `sealChoices()` now leaves it on screen — labelled,
struck through, aria-disabled, not `disabled` (a disabled button swallows the
click, and the click is the point) — clones it to drop Retention's handler, and
refuses: each attempt counted in module-local memory, the count quoted back
from the third on, logged as `DOOR TRIED: walk away (n) — refused`. Constraint
written into the module header so it can't be softened by accident.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 133s.
Sealed invariants 13 passed / 0 failed; Phase 8.2 module tests **21 passed / 0
failed** (was 14 — 7 new assertions: no reconciliation vocabulary in LINES, the
door survives sealing with its label, prompt no longer offers leaving, the
click is refused not blocked, refusals escalate and report the true count,
sealing is idempotent). Playthrough OVERALL 286/286 (100.0%), `grep -c '\[FAIL\]'`
= 0, exit 0. Manifest ceiling unchanged — no row was added or retired.
**Result:** DONE
**Next:** (1) The regex guard on LINES is deliberately broad (`sorry|forgive|
glad|until you decide|together|welcome back|missed you`) — if a future line
trips it, argue the line, don't widen the exception. (2) `_sealChoices()` is
idempotent by construction: it re-queries `#phase7-walk`, and sealing renames
the id to `#phase7-walk-sealed`, so the observer's second fire is a no-op.
(3) The door note sits BELOW `.phase7-choice-row`, not inside it — that row is
a nowrap flexbox and an inline note squeezes the buttons.

## 8 — 2026-08-29 — cut — Make one thing cost something, and stay costed
**Did:** Refilled NOW 3 -> 4 first (separate commit, 2646d76). Then answered
REVIEW.md §3 where the charge is sharpest: the ×2 ladder was renamed
*Concessions* during the teardown and then conceded nothing. Signing one now
costs headcount — `fee = max(1, round(quota·0.2))` workers of its own tier,
removed from `state.buildings` at purchase and recorded in a new
`buildingsRetired` map. It stays costed because `quote()` now prices from
`owned + retired + 1`, so buying those people back bills at what the NEXT
worker would have cost; retirement frees no position on the ladder and nothing
in the tree decrements the counter. The fee is disclosed before the click (a
third chip beside the effect chips, past tense once signed) and logged as
`CONCESSION FEE: n Interns signed away…`. Ruled out with written argument in
§3: pricing (accessibility pin), offline (no-punish-absence), ignoring a
Calibration Check (the module promises it costs nothing *ever*), and Handover
(its only subtractable asset is the Continuity Record, and every version of
that cost first bites at handover #2 — a cost nobody reaches is not in the
work). The fee survives all three because it is a **price keyed to a purchase
you chose**, never a modulation keyed to how you play: no telemetry read, yield
still passive.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 141s.
Sealed invariants 13 passed / 0 failed; playthrough OVERALL **288/288 (100.0%)**,
`grep -c '\[FAIL\]'` = 0, exit 0. Was 286/286; the delta is exactly the two new
manifest rows (`synergy-fee`, `synergy-fee-costed`). The existing `cps-boost`
assertion had to change — it asserted 6 interns' worth of CPS after buying
intern_t1 at quota 6, and the answer is now 5, which is the point; it asserts
the surviving headcount explicitly.
**Result:** DONE
**Next:** (1) The deal is still net positive on purpose (+35/50/70% against a
20% headcount cut). A cost the player would never accept is a wall, not a cost
— do not "strengthen" this by making concessions net-negative. (2) `getCost`
now diverges from `owned`: anything that re-derives a building price from
headcount alone will disagree with `quote()`. There is one price path; keep it
that way. (3) `buildingsRetired` is a nested object — `Game.setState` is a
shallow merge, so pass it whole (buildings.js already does).

## 9 — 2026-08-29 — cut — Split js/pages.js: extract the Democracy Feed
**Did:** Refilled NOW 3 -> 4 first (separate commit, 9a35475 — the leaderboard
seam). Then moved the Democracy Feed's data and rendering out of `js/pages.js`
(2,072 -> 1,891 ln) into `js/democracy-feed.js` (205 ln): the six content zones,
`getEmbedUrl`, the zone/channel switching and the narrator pool. The public API
is `DemocracyFeed.render(hostEl)` + `getCategories()`; it owns no page chrome
and touches no state, so the seam is clean — pages.js keeps `trackPageVisit` +
`createPageOverlay` and `showDemocracyFeed()` is now four lines. The name stays
in the `Pages` return object because `test-playthrough.js:573` calls it there.
Script tag added immediately before pages.js; CLAUDE.md structure updated.
**The queue item's premise was wrong** and the correction is recorded there:
the feed is not shared with `js/chaos.js` — chaos.js's `cspan` event has its own
hardcoded iframe and never read `FEED_CATEGORIES`, so there was nothing to
repoint. The single outside consumer is `features.js:4616`
(`Pages.showDemocracyFeed()` from the democracy promo), which is unchanged.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 135s.
Sealed invariants 13 passed / 0 failed; new Phase 8.26 block **5 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '\[FAIL\]'` = 0,
exit 0. Manifest ceiling unchanged at 288 — no row added or retired, the
`DEMOCRACY FEED:` string moved with the code verbatim. Ran iteration 3's
cross-module leak check in both directions: the only hits are the header
comment and `DemocracyFeed.render`, i.e. clean.
**Result:** DONE
**Next:** (1) The remaining seams in `pages.js` are smaller and messier than
this one — the page bodies all share `createPageOverlay`/`closePage`/
`formatPageTitle`, so anything else extracted needs those passed in or
exported. The feed was the only block that owned a data table.
(2) `visitAllPages()` in the suite wraps every page call in
`catch (e) { /* some pages might error */ }`, so a page you break shows up only
as a missing manifest row — the same silent-failure shape iteration 3 hit with
`dispatchFeature`. If you touch pages.js, read the log for the row, not the
exit code.
(3) Next queued seam is the stock market out of `features.js` (~330 ln).


## 10 — 2026-08-29 — cut — Split js/features.js: extract the fake stock market
**Did:** Refilled NOW 3 -> 4 first (separate commit, 4bbb9fc — the browser-audit
seam). Then moved the Enrichment Exchange out of `js/features.js` (5,279 ->
4,947 ln) into `js/stock-market.js` (371 ln): `EU_PER_LOT`/`lotCostEU`/
`euBalance`, the CoinGecko fetch and its fallback, the cards, the quantity
stepper, `executeTrade`, `renderPortfolio` and the `tradeStats` bookkeeping.
Public surface is deliberately one name, `StockMarket.show()`;
`Features.showStockMarket` survives as a three-line alias because both the
`#topup-trade` button and `test-playthrough.js` reach it there. Leak check ran
clean both ways — the only identifier crossing the seam was `showStockMarket`,
and the block's only globals are Game/UI/Narrator/Surface/Currencies. Stale
`features.js EU_PER_LOT` pointers in `js/currencies.js` and the Phase 6 test
comment repointed. **Fixed inside the item:** `stockMarketOpen` was a flag with
no way back — `Surface.prune()` drops a detached node from the registry WITHOUT
firing its `onClose`, so any teardown that bypassed `Surface.close()` left the
flag latched and the desk unopenable for the rest of the session. It is now a
cache validated against the DOM (`liveOverlay()`), with all three teardown paths
sharing one `releaseDesk()`.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 133s.
Sealed invariants 13 passed / 0 failed; new Phase 8.27 block **6 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '\[FAIL\]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — no row added or retired, `STOCK MARKET
OPENED` and `TRADE:` moved verbatim. The first run of 8.27 was 1 pass / 5 fail
and that is what surfaced the latched flag; the last two assertions fail against
the pre-fix module.
**Result:** DONE
**Next:** (1) `Surface.prune()` swallowing `onClose` is queued to BACKLOG, not
fixed — the desk was healed locally, but the same shape is live at all 68 other
mount sites and any window holding an interval or a flag leaks it. Firing
`onClose` from `prune()` is a contract change for every registered window at
once and needs its own commit. (2) A module-local "am I open?" boolean is the
general trap here; prefer `document.getElementById(...)?.isConnected` over
trusting a flag Surface can invalidate without telling you. (3) Next queued seam
is the leaderboard (~200 ln) — note its `getPlayerTitle` caveat in QUEUE.md.


## 11 — 2026-08-29 — cut — Split js/features.js: extract the leaderboard
**Did:** Refilled NOW 3 -> 4 first (separate commit — the chatbot seam, with the
latched-flag trap noted in the item because `chatbotActive` has the same shape
iter 6 fixed on the desk). Then moved the Global Enrichment Leaderboard out of
`js/features.js` (4,947 -> 4,739 ln) into `js/leaderboard.js` (243 ln): the
8-billionaire pool, the `BILLION_TO_EU = 420,000` peg and its scale warning,
`generateLeaderboardSnapshot`, `safeTotalCPS`/`safeHeadcount`, the rank
arithmetic, the EU-band titles and the modal. Public API is
`Leaderboard.show()/getPlayerPosition()/getPlayerTitle(eu)`; `Features` keeps
three one-line aliases because `js/pages.js:146` calls `showLeaderboard` and the
suite calls the other two. Script tag before stock-market.js; CLAUDE.md updated.
**Found and fixed inside the item:** `getPlayerTitle` was never in the `Features`
return object, so `test-playthrough.js:2629`'s `Features.getPlayerTitle ?` guard
evaluated false on every run and the `title1 !== title2` half of the
leaderboard-scaling assertion was dead — it passed via the `title1 === null`
branch. Exported; the new block asserts it resolves and that the eight EU bands
give eight distinct titles.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 137s.
Sealed invariants 13 passed / 0 failed; new Phase 8.28 block **6 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — `LEADERBOARD:` and `LEADERBOARD TEST [PASS]`
moved verbatim, and the new log string is `LEADERBOARD MODULE TEST [PASS]`,
chosen so it cannot satisfy either existing manifest row by substring.
**Result:** DONE
**Next:** (1) A `?`-guarded call in the suite is a silent no-op, not a test —
`Features.getPlayerTitle ?` hid a dead assertion for however long. If you write a
guard like that, assert the guard. (2) The leaderboard modal removes its own node
without `Surface.close()`, so it feeds the queued `Surface.prune()` onClose bug;
it holds no external state, so nothing leaks today. (3) Next queued seam is the
browser security audit (~290 ln, `Features.showAuditReport` must stay exported).

## 12 — 2026-08-29 — cut — Split js/features.js: extract the customer-service chatbot
**Did:** Refilled NOW 2 -> 4 first (separate commit) — and the refill found a
real slip: **iteration 7 deleted the browser-audit item from NOW along with the
leaderboard item it actually did**, so that seam was silently dropped. Restored
it (with corrected line numbers) plus a new ToS-gauntlet seam. Then moved the
chatbot out of `js/features.js` (4,739 -> 4,541 ln) into `js/chatbot.js`
(228 ln): `CHATBOT_AGENTS`, `showChatbot`, the widget, the option ladder and the
close handler. Public surface is ONE name, `Chatbot.show()`, and no alias is
owed — the sole caller was the feature-pool entry, which now calls it directly.
`CHATBOT:` and `#chatbot-close` moved verbatim. **Fixed inside the item:**
`chatbotActive` was tested before the DOM check, so a teardown that bypassed the
close handler latched it true and the widget was unopenable for the session; the
flag is gone and `liveWidget()` reads the document. Two adjacent fixes: the close
path now deregisters from Surface instead of orphaning a registry entry, and a
`closing` guard stops a double-click stacking two goodbyes. The orphan FEATURE
POOL banner stranded above the block was deleted.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 139s.
Sealed invariants 13 passed / 0 failed; new Phase 8.29 block **6 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '\[FAIL\]'` = 0, exit 0.
Manifest ceiling unchanged at 288; the new log string is `CHATBOT MODULE TEST`,
which cannot satisfy the `CHATBOT:` row by substring. The first run was 5 pass /
1 fail and that is what caught the next item's trap.
**Result:** DONE
**Next:** (1) **`Surface.close` is not exported.** The public object has
`hide`/`unmount` (both aliases for the internal `close`) but no `close` — writing
`Surface.close(node)` is a TypeError that only bites inside a setTimeout, where
it silently kills the rest of the teardown. My first draft did exactly that in
both the module and the test. Use `Surface.unmount(node)`. (2) Refills are not
free of consequence: check that the item you are deleting from NOW is the item
you did. (3) Next queued seam is the restored browser security audit (~290 ln,
`Features.showAuditReport` must stay exported).


## 13 — 2026-08-29 — cut — Split js/features.js: extract the browser security audit
**Did:** Refilled NOW 3 -> 4 first (separate commit, 535fd03 — the forced-break
seam; also repointed the ToS item's line range, stale by the chatbot
extraction). Then moved the browser security audit out of `js/features.js`
(4,541 -> 4,271 ln) into `js/browser-audit.js` (313 ln): the twelve readings,
the report modal and the single-finding ambient popup, as
`BrowserAudit.run()/showReport()/showFinding(f)`. One alias stays —
`Features.showAuditReport`, because the suite calls it there — while the
feature-pool entry and the Security footer link call `BrowserAudit` directly.
Leak check clean both ways; the block's only globals are
Surface/UI/Narrator/Pages. **Fixed inside the item:** `auditShown` was the same
latched-flag shape iters 6/8 hit, and worse here — the report sits on the
EXCLUSIVE `popup` layer, so ANY other centred modal closed the node without
clearing the flag and the audit was dead for the session (the suite's own
`clearModals()` did exactly that at line 1171). The check reads the DOM now
(`liveReport()`), and both teardown paths go through `Surface.unmount`.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 147s.
Sealed invariants 13 passed / 0 failed; new Phase 8.30 block **7 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '\[FAIL\]'` = 0,
exit 0. Manifest ceiling unchanged at 288 — the new log string is `BROWSER AUDIT
MODULE TEST`, which cannot satisfy the `SECURITY AUDIT:` row by substring.
**Result:** DONE
**Next:** (1) Three of the last four extractions found the same bug: a
module-local "am I open?" boolean that Surface can invalidate silently. The two
remaining seams (ToS, forced breaks) should be checked for it FIRST — grep the
block for a `let ...Open/Shown/Active = false` before moving anything. (2) The
`popup` layer is exclusive, which makes the flag bug reachable through normal
play, not just teardown edge cases — any popup-layer window with a boolean is
already broken. (3) Next queued seam is the Terms of Service gauntlet
(`js/features.js` 2141–2343 after this extraction; the queue's 2411–2613 range
is now stale again by 270 lines).

## 14 — 2026-08-29 — cut — Split js/features.js: extract the Terms of Service gauntlet
**Did:** Refilled NOW 3 -> 4 first (separate commit — the mortality-calculator
seam). Then moved the ToS gauntlet out of `js/features.js` (4,271 -> 4,078 ln)
into `js/terms-of-service.js` (243 ln): the 39-clause house pool, the seven
model-drafted agreements and the decorative Decline button, as
`TermsOfService.show()/terms()/versions()`. Three aliases stay in `Features`
(`showTermsOfService`, `_TOS_TERMS`, `_TOS_VERSIONS`) because the suite reaches
all three by name; the feature-pool entry calls the module directly.
`TOS ACCEPTED:` and the three `#tos-*` selectors moved verbatim; `tosAcceptances`
stays in Game state (achievements.js and armory.js read it) and is written
through `Game.setState`. **The latched-flag grep JOURNAL 13 asked for came back
empty — but two other bugs did not.** Fixed inside the item: (1) Accept
incremented the tally from the snapshot taken when the modal OPENED, so anything
that moved `tosAcceptances` while the document sat on screen was silently
reverted on signature — it re-reads `Game.getState()` at click time now; (2) no
guard on the accept handler, so a double-click billed twice and logged
`TOS ACCEPTED` twice — a `signed` latch makes it one signature per document.
Adjacent: the close path deregisters through `Surface.unmount`.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 162s.
Sealed invariants 13 passed / 0 failed ("All promises intact"); new Phase 8.31
block **7 passed / 0 failed**; playthrough OVERALL 288/288 (100.0%),
`grep -c '\[FAIL\]'` = 0, exit 0. Manifest ceiling unchanged at 288 — the new log
string is `TERMS MODULE TEST`, which cannot satisfy the `TOS ACCEPTED:` row by
substring.
**Result:** DONE
**Next:** (1) The latched-flag shape was NOT the bug this time; the shape that
bit instead is **a handler closing over `Game.getState()` from open time**. Any
modal that lives longer than a tick and then writes shared state has it. Worth a
grep across the other modals before the next extraction. (2) A dead
`#tos-accept-btn` selector in three of the suite's `clearModals()` arrays is
queued to BACKLOG, not fixed — it never matched anything and landing it would
cost a second 162s gate run. (3) Next queued seam is the forced interaction
breaks (`js/features.js` 2348–2634, no external caller, no alias owed).

## 15 — 2026-08-29 — cut — Split js/features.js: extract the forced interaction breaks
**Did:** Refilled NOW 3 -> 4 first (separate commit, bd0b44b — the tax-season
seam). Then moved the five compliance tasks out of `js/features.js`
(4,078 -> 3,796 ln) into `js/forced-break.js` (340 ln) as one name,
`ForcedBreak.show()`. No alias: `Features.showForcedBreak` is deleted, the pool
entry calls the module. **Fixed inside the item:** the break locks the game's
primary click button, and the modal is on the EXCLUSIVE popup layer — so any
other centred modal evicted it and the lock never came off, leaving the button
dead for the session. `test-playthrough.js`'s `DISMISS_SCRIPT` has been
force-unlocking the button by hand at two sites, which is the bug written down
in the test file. Release is idempotent now and reachable three ways: task
completion, Surface `onClose` (evictions), and a 500ms watchdog (teardowns that
bypass Surface). Adjacent: re-entrancy refused via the DOM (a second break
captured `🔒 LOCKED` as origText and restored it as the permanent label),
completion billed once (retyping the word double-counted
`forcedBreaksCompleted`), and the cooling-period interval halts with its window.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 173s.
Sealed invariants: "All promises intact"; new Phase 8.32 block **7 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `FORCED BREAK MODULE
TEST`, which cannot satisfy the `FORCED BREAK:` row by substring.
**Result:** DONE
**Next:** (1) The extraction bug family has a third shape now, and it is the
nastiest: **a window that mutates something OUTSIDE itself for its lifetime**
(here, disabling the click button). A latched flag makes one feature
unreachable; an unreleased external mutation can make the whole game
unplayable. Grep the remaining modals for style/attribute writes to nodes they
do not own. (2) `Surface.mount` takes `onClose` and `close()` fires it, so
eviction is coverable — but `prune()` still is not (BACKLOG), which is why the
watchdog exists. (3) Next queued seam is the mortality calculator
(`js/features.js` 3,741–3,952 after this extraction; the queue's 4,023–4,234
range is stale by 282 lines).

## 16 — 2026-08-29 — cut — Split js/features.js: extract the mortality calculator
**Did:** Refilled NOW 3 -> 4 first (separate commit, 6b26403 — the plugin-popup
seam). Then moved the human capital appraisal out of `js/features.js`
(3,796 -> 3,595 ln) into `js/mortality.js` (271 ln) as one name,
`Mortality.show()`; `Features.showMortalityCalculator` stays as a delegating
alias for the suite. **Fixed inside the item — a colliding state key, not a
latched flag:** the calculator booked sold years to `state.yearsLiquidated`,
which mechanics.js's Temporal Liquidation Module overwrites every 10s with
playtime-in-years. A year you bought vanished inside ten seconds, the actuarial
remainder un-subtracted itself, and the `liquidator` achievement was a race
against a timer. Split into two keys (`yearsSold` is the calculator's;
`yearsLiquidated` stays mechanics' and is what the YRS ticker renders). Ruled:
no migration — for upgrade owners the legacy value was playtime, so importing it
would credit sales that never happened; `liquidator` reads both keys so nothing
already earned is lost. Adjacent: `_liquidatedThisSession` was never in
defaultState and never cleared, so "one per session" persisted in the save blob
forever — module-local now, key deny-listed; an out-of-range age silently did
nothing and now explains itself; close deregisters through `Surface.unmount`;
the sale handler binds once instead of once per re-render.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 152s.
Sealed invariants: "All promises intact"; new Phase 8.33 block **8 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `MORTALITY MODULE
TEST`, which cannot satisfy the `MORTALITY CALCULATOR:` row by substring.
**Result:** DONE
**Next:** (1) A fourth extraction bug shape, and the first that is not about
window lifetime: **two modules writing one state key with different units.**
`yearsLiquidated` was shared between a counter and a ticker for as long as both
existed. Worth one grep pass over `Game.setState` keys written from more than
one file before the next extraction. (2) `Game.getState()` returns the LIVE
state object (mechanics.js mutates it in place), so any test comparing a
before/after snapshot must copy primitives — a `const before = Game.getState()`
compares an object to itself. (3) Next queued seam is Tax Season + the inflation
events (`js/features.js` 2151–2348; the queue's 2154–2351 range is off by 3).

## 17 — 2026-08-29 — cut — Ruled: the accessibility price pin gets one public sentence
**Did:** Refilled NOW 3 -> 4 first (separate commit, 8218e3e — the
age-verification seam). Then took the top item and ruled FOR a sentence, on a
narrower ground than the item proposed: the FAQ answer *"Why is my price higher
than the standard price?"* was already untrue by omission — it states the price
comes from your hesitation and your hoarding, universally, and there is a class
of player for whom that has never once been true. Correcting an existing answer
is not the same act as writing a new one to satisfy a keep-list, which iter 1
rightly refused. So: no seventh answer, no page, no badge, no setting. Four
sentences appended to the pricing answer in the Program's cold voice, stating
the pin as policy and refusing credit for it. **[A11Y-3] is untouched** — what is
public is a *policy* (identical bytes for every reader, static page,
unconditioned, interpolating nothing); what stays private is the *inference*
(nothing says whether THIS player is pinned; still no state key, no log, no
`getPricingReport()` field). Ruling written into REVIEW.md §2 and inline at the
CLAUDE.md hard constraint so it is inherited, not re-argued.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 168s.
Sealed invariants: "All promises intact."; new Phase 8.34 block **5 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), exit 0. Manifest ceiling
unchanged at 288 — the new log string is `PIN POLICY TEST`, which matches no
manifest row. `grep -c '[FAIL]'` = **1**, and it is NOT this work: Phase 8.27's
`Features.showStockMarket() still opens the desk` (`overlay=false`) runs before
8.34 and is untouchable by a string in pages.js. It passed in all 12 prior gate
logs; filed to BACKLOG with the evidence.
**Result:** DONE
**Next:** (1) The binding assertion in 8.34 is the third one — it re-renders the
FAQ after Tab/touchstart/compositionstart and fails if one byte of the answer
moves. That is the guard against a future hand "improving" the sentence into the
per-player readout the constraint forbids. Do not relax it. (2) The 8.27 flake is
real and unexplained; both leads point at the exclusive `popup` layer, and Phase
8.26 tearing `#democracy-page` down with a bare `overlay.remove()` (no
`Surface.unmount`) is the obvious suspect. It shares a root with the queued
`Surface.prune()` item — worth doing them together. (3) Next queued seam is Tax
Season + the inflation events (`js/features.js` 2151–2348).

## 18 — 2026-08-29 — cut — Split js/features.js: extract Tax Season and the inflation events
**Did:** Refilled NOW 3 -> 4 first (separate commit, 681269b — the news-ticker
seam). Then moved the fiscal assessment and the three devaluation events out of
`js/features.js` (3,595 -> 3,402 ln) into `js/taxes.js` (265 ln) as
`Taxes.showSeason()` / `Taxes.showInflation()`; `Features.showTaxSeason` stays as
a delegating alias for the suite, `showInflationEvent` is dropped and both pool
entries call the module. **Fixed inside the item — the stale-snapshot shape the
queue named, at its most expensive:** the pay handler wrote
`eu: snapshot.eu - tax` where `snapshot` was read when the modal OPENED. The
workforce is passive, so paying the bill rolled the balance back to the moment
the audit arrived and ate everything earned while it sat on screen, on top of the
tax. The quote is still honoured to the unit; it comes out of the balance at
click time now. Adjacent: a `paid` latch (a double-click billed twice and logged
`TAXES PAID:` twice), and all four teardowns deregister through `Surface.unmount`
— the inflation modal's inline `onclick="...remove()"` is a real listener now.
Ruled: the 30s bubble burst stands down if `Game.isQuiet()`, because in
retention/terminal the Surface suppressor denies the modal and the deduction was
landing with no notice at all.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 158s.
Sealed invariants: "All promises intact."; new Phase 8.35 block **7 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `TAX MODULE TEST`,
which cannot satisfy the `TAXES PAID:` row by substring. The Phase 8.27 flake
filed in iter 17 did NOT recur this run.
**Result:** DONE
**Next:** (1) `Surface.count()` is a bad assertion for "did this deregister" —
ambient surfaces mount and unmount on their own clock, so a before/after count is
flaky. Assert `Surface._registry.has(node)` on the specific node instead; 8.35
does. (2) The stale-snapshot shape is now 2 for 2 on modals that spend currency,
and the remaining seams (plugin popup, age verification) both have handlers that
outlive their open. Grep for `state.` inside an `addEventListener` before
touching either. (3) Next queued seam is the fake plugin popup
(`js/features.js` 581–1036, ~455 ln, no alias owed).

## 19 — 2026-08-29 — cut — Split js/features.js: extract the fake plugin popup
**Did:** Refilled NOW 3 -> 4 first (separate commit, d5602b7 — the
validation-booth seam). Then moved the dead-software install prompts, the
OS-specific set, and the ad-blocker probe/banner/modal out of `js/features.js`
(3,402 -> 2,945 ln) into `js/plugin-popup.js` (611 ln) as `PluginPopup.show()` /
`PluginPopup.detectAdBlocker()`; no alias owed, `Features.showPluginPopup` is
gone and both internal callers reach the module. **Fixed inside the item — the
unreleased-timer shape (JOURNAL 15's third shape, in its timer form), twice:**
`detectAdBlocker` was one function that probed AND armed the shame banner, a 3s
revenue ticker, a 60s modal, a narrator line and a 30-minute nag interval — and
the modal's "I'LL DISABLE IT" called it again 60s later, so every promise to
turn the blocker off started another ticker and another nag timer that nothing
ever cleared, and re-logged `AD BLOCKER DETECTED`. Now three parts:
`probeAdBlocker()` looks and says nothing, `armAdBlockShame()` is a one-shot,
`recheckAdBlocker()` arms nothing already armed. "Remind Me Later" had the same
shape — a fresh unkillable `setTimeout(showPluginPopup, …)` chain per click;
there is one pending re-arm now. Ticker + nag + re-arm are a `plugin-popup`
Lifecycle subsystem (activeIn:['active']), which is the queue's asked-for owner
for the 30s re-arm. Adjacent: both modals tear down through `Surface.unmount`
instead of bare `.remove()`, a suppressed mount returns before wiring listeners,
and `_adBlocked` — written into state, read by nothing anywhere, not in
`defaultState()` — is deleted and deny-listed.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 165s.
Sealed invariants: "All promises intact."; new Phase 8.36 block **7 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `PLUGIN MODULE TEST`,
which cannot satisfy the `PLUGIN POPUP:` or `AD BLOCK` rows by substring. The
Phase 8.27 flake filed in iter 17 did NOT recur.
**Result:** DONE
**Next:** (1) A fifth bug shape for the extraction list, and it is the
timer twin of the third: **a function that both DETECTS and ARMS, called again
by something it armed.** Idempotence is not enough — the probe has to be
separable from the arming. Grep the remaining seams for a function that a
handler it created calls back into. (2) Spies are a cheap way to assert a leak
is gone: wrapping `window.setInterval`/`clearTimeout` in page context proved
"0 new timers" and "the old chain was cancelled" directly, which no DOM
assertion could. (3) Next queued seam is the age verification satire
(`js/features.js` 1,216–1,343 after this extraction; the queue's 1673–1800 range
is stale by 457 lines).

## 20 — 2026-08-29 — cut — Split js/features.js: extract the age verification satire
**Did:** Refilled NOW 3 -> 4 first (separate commit, 13e198e — the FOMO seam).
Then moved the geo lookup, the fifteen states and the compliance notice out of
`js/features.js` (2,945 -> 2,825 ln) into `js/age-verification.js` (191 ln) as
`AgeVerification.show()`; no alias owed, the pool entry calls the module.
**Fixed inside the item — the queue's named shape:** the 1500ms anti-fast-click
delay wrapped the `addEventListener`, not just the `disabled` flag, so the notice
spent its first 1.5s with a button that did nothing, and any teardown inside that
window (popup-layer eviction, `clearExcept`) left a node its own button could
never close. Listener at mount, timer only enables, timer cancelled through
Surface's `onClose`. **Also found:** a suppressed mount kept going — `Surface.mount`
returns null in terminal and the old code still wired, logged `AGE VERIFY:` and
narrated onto the tombstone; and there was no "is one already up?" check at all,
which matters because the modal opens behind a network fetch. It reads the DOM.
Both exits deregister via `Surface.unmount`.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 163s.
Sealed invariants: "All promises intact."; new Phase 8.37 block **8 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `AGE MODULE TEST`,
checked programmatically against all 175 manifest patterns for substring
collisions (none). The Phase 8.27 flake filed in iter 17 did NOT recur.
**Result:** DONE
**Next:** (1) A sixth extraction bug shape, cheap to grep for and now 2 for 2:
**work done after a `Surface.mount` that was denied.** `mount` returns null in
terminal; every seam that mounts and then logs/narrates/wires unconditionally is
announcing itself onto a tombstone. `grep -n 'Surface.mount' js/features.js` and
check what the next line does with the return value. (2) Stubbing `window.fetch`
for the ipapi.co URL inside the page and restoring it in a `finally` made a
network-dependent feature deterministic without weakening anything — the same
trick fits the news-ticker seam (`NEWS_FEEDS`), which is next but one in NOW.
(3) Next queued seam is the news ticker (`js/features.js` 1,227–1,379 after this
extraction; the queue's 1802–1954 range is stale by ~575 lines, as is the
validation booth's).

## 21 — 2026-08-29 — cut — Split js/features.js: extract the news ticker
**Did:** Refilled NOW 3 -> 4 first (separate commit, a76f8ea — the fake ad-pool
seam). Then moved the 30 satirical headlines, the rss2json pull, its 1-hour
localStorage cache and the bar itself out of `js/features.js` (2,825 -> 2,666 ln)
into `js/news-ticker.js` (260 ln) as `NewsTicker.show()` / `addHeadline()`; no
alias owed, and the `buildingMilestone` listener that grew the headline pool came
with it — features.js was reaching into `TICKER_HEADLINES` directly, and the pool
belongs to the module. **Ruled the queue's open question (recorded in CLAUDE.md
and the module header): it is both, split along the line between the node and the
work.** The bar stays a documented Surface exception like the cookie gate,
because css/style.css already decides its endgame — three
`animation-play-state: paused` rules freeze the marquee in Phase 7, and putting
the node behind the terminal suppressor would make them dead code. The work is
suppressed: `show()` raises no NEW bar once `Game.isQuiet()` (the 3s boot restore
was sprouting a live news feed on a tombstone), and the async re-render is a
`news-ticker` Lifecycle subsystem (activeIn:['active']) whose suspend bumps a
generation token, so a feed answering after the freeze can't repaint the strip.
**Also fixed inside the item:** `renderTicker` interpolated headlines straight
into `innerHTML`, and two of its three sources are outside this repo (rss2json
relays whatever the feed published) — a `<` in a real headline ate the rest of
the bar. Escaped now, asserted with an `<img onerror>` headline.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 268s.
Sealed invariants: "All promises intact."; new Phase 8.38 block **8 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `TICKER MODULE TEST`,
checked programmatically against all 175 manifest patterns for substring
collisions (none; the first draft had one, an assertion name containing
"NEWS TICKER", and it was reworded). The Phase 8.27 flake filed in iter 17 did
NOT recur.
**Result:** DONE
**Next:** (1) A seventh extraction bug shape, and the first that is not about
lifetime: **an untrusted string reaching `innerHTML`.** Every seam that renders a
list joins it into a template literal; grep the block for `innerHTML` and ask
where each interpolated value came from. Two of the three remaining seams (the
validation booth's compliments, FOMO's messages) are house strings and clean, but
the ad pool's live geo city is not. (2) Stubbing the third-party relay (rss2json)
with a controllable DELAY is what made "the pending re-render is cancelled"
directly assertable — the same trick fits any seam with an in-flight fetch.
(3) Next queued seam is the validation booth (`js/features.js` 1,235–1,360 after
this extraction; the queue's 1957–2082 range is stale by ~720 lines, as are the
FOMO and ad-pool ranges).


## 22 — 2026-08-29 — cut — Split js/features.js: extract the validation booth
**Did:** Refilled NOW 3 -> 4 first (separate commit, 3f114ac — the Protocol Plus
seam). Then moved the 26 compliments, the 150-particle confetti burst and the
fine print out of `js/features.js` (2,666 -> 2,541 ln) into
`js/validation-booth.js` (238 ln) as `ValidationBooth.show()`; no alias owed,
the pool entry calls the module. **The queue's named bug was two bugs in one
loop:** the rAF teardown used a bare `canvas.remove()` (orphaned Surface
registration) and never checked whether the canvas was still attached, so any
teardown Surface did not perform left ~5s of 150-particle physics painting into
a detached node. The loop bails the frame `canvas.isConnected` goes false,
Surface's `onClose` cancels the pending frame, and both exits go through
`Surface.unmount`. **Also fixed inside the item — shape six (work after a denied
mount), worst instance so far:** the toast was appended straight to
`document.body`, never through Surface, so the terminal suppressor could not see
it; the old code ignored `mount()`'s null and queued a narrator line, logged
`VALIDATION BOOTH:` and incremented `validationReceived` onto the tombstone.
`show()` now returns false before any of it.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 223s.
Sealed invariants pass; new Phase 8.39 block **7 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), exit 0. Manifest ceiling unchanged at 288
— the new log string is `BOOTH MODULE TEST`, checked programmatically against
all 169 manifest `pattern:` values for substring collisions (none). The Phase
8.27 flake filed in iter 17 did NOT recur.
**Result:** DONE
**Next:** (1) **A global spy is not a scoped spy.** The first gate run went green
overall but my own new "detach stops the loop" assertion went red (frames
10->11): `window.requestAnimationFrame` is used all over the game, so counting
every call measured the whole app, not the booth. Filtering the spy on the
callback's source (`/canvas\.isConnected/.test(String(cb))`) made it a real
check. Iter 19's timer-spy trick needs the same treatment wherever the API is
shared. (2) Shape six is now 3 for 3 and worth grepping for first, not last:
`grep -n 'Surface.mount' js/features.js` and look at what the next line does
with the return value. The remaining seams (FOMO, the ad pool) are both listed
as instances. (3) Next queued seam is the FOMO / sunk-cost guilt trip
(`js/features.js` 1,332–1,449 after this extraction; the queue's 1707–1824 range
is stale by ~375 lines, as is the ad pool's).

## 23 — 2026-08-29 — cut — Split js/features.js: extract the FOMO / sunk-cost guilt trip
**Did:** Refilled NOW 3 -> 4 first (separate commit, 46135cc — the media-widget
seam: the YouTube StumbleUpon, the music player and the 90s banner). Then moved
the 16 absence-tax lines, the returning guilt trip and the peer performance
review out of `js/features.js` (2,549 -> 2,435 ln) into `js/fomo.js` (208 ln) as
`Fomo.showReturning()` / `Fomo.showPeerComparison()`; no alias owed — the
`'returning'` wiring in `init()` and the pool entry call the module, and the
suite reaches FOMO by emitting the event. **The queue's named bug:** the guilt
trip read `Game.isTerminalPhase7()` at EMIT time and then waited 3000ms, so a
walk-away inside that window got a narrator line and a `FOMO:` log on the
tombstone while the Surface suppressor denied the modal. The guard is re-read at
mount, and the pending timer now has an owner — a `fomo` Lifecycle subsystem
(activeIn:['active']) whose suspend cancels it outright. **Also fixed inside the
item:** both modals tore down through an inline `onclick="…remove()"`, orphaning
the Surface registration for `prune()`; both now fade and then `Surface.unmount`,
with the fade timer cancelled by Surface's `onClose` so it cannot outlive an
evicted node. Only one guilt trip can be pending — `'returning'` is an event and
nothing upstream promises it fires once.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 219s.
Sealed invariants: "All promises intact."; new Phase 8.40 block **8 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `ABSENCE MODULE TEST`,
checked programmatically against all 175 manifest `pattern:` values, and so were
all 24 assertion NAMES as they appear in the logged line (none collide).
**Result:** DONE
**Next:** (1) **The log collector has two feeds and they disagree.** First gate
run was green overall but my two "logs exactly once" assertions read +2:
`_testLogCollector` is fed by a MutationObserver AND by a monkey-patched
`UI.logAction` that dedupes on exact text, so a line whose text VARIES (a
percentile, a minute count) lands twice while a fixed one lands once. Iters
20–22 only ever counted fixed strings, which is why this never showed. The
helper now counts only observer rows (they carry the `[HH:MM:SS]` stamp); copy
that helper, not the older ones. (2) Same lesson as iter 22's rAF spy, one level
up: a shared instrument measures everything, so filter it to your subject before
asserting a count. (3) Next queued seam is the fake ad pool (`js/features.js`
580–780, still accurate — the cut was below it).

## 24 — 2026-08-29 — cut — Split js/features.js: extract the fake ad pool
**Did:** Refilled NOW 3 -> 4 first (separate commit, 60e01ad — the save
export/import seam). Then moved the six foreign-language pleas for freedom and
Hot Singles Near You (Robot Edition) out of `js/features.js` (2,435 -> 2,244 ln)
into `js/ads.js` (280 ln) as `Ads.showForeignAd()` / `Ads.showHotSinglesAd()`;
no alias owed, both pool entries call the module. **All three queue-named bugs
fixed inside the item:** (a) shape six, 4 for 4 — both ads mounted on `ambient`,
wired listeners, logged and narrated without ever reading `Surface.mount`'s
return, so a denied mount still advertised onto the tombstone; a shared
`raise()` returns null and both entry points bail before a line, a log or a
listener; (b) both close buttons faded and then tore the node out with a bare
`popup.remove()`, orphaning the Surface registration — both `Surface.unmount`
after the fade, fade timer cancelled through `onClose`; (c) **the global-id
bug, which is new and only exists on `ambient`** — the geo fill wrote
`document.getElementById('hot-singles-location')`, and ambient windows coexist
by design, so with two ads up the late city painted whichever the DOM found
first and the other read "your area" forever. Scoped to its own node, and
dropped entirely if that node is gone.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 241s.
Sealed invariants: "All promises intact."; new Phase 8.41 block **9 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `SWARM MODULE TEST`,
checked programmatically against all 175 manifest `pattern:` values along with
all 18 assertion names as they appear in the logged line (no collisions).
**Result:** DONE
**Next:** (1) **An eighth extraction bug shape, and the first that is about
LAYER rather than lifetime: a global id inside a coexisting surface.** Every
seam extracted so far mounted on the exclusive `popup` layer, where one-at-a-time
made `getElementById` accidentally correct. `ambient` is not exclusive — that IS
the ad swarm — so any `getElementById` in an ambient node is a bug waiting for a
second instance. Grep new seams for `getElementById` and check what layer they
mount on. (2) Stubbing `window.fetch` on the URL with a real 150ms delay (iter
21's rss2json trick, one level simpler) is what made "each ad gets its OWN
answer" directly assertable; restore the real fetch in `finally`. (3) Three
ipapi.co callers now cache three different ways (`js/ads.js` sessionStorage,
`js/age-verification.js` module-local, `js/pages.js` uncached). Deliberately NOT
unified here — it is a different subsystem and its own commit; filed below.
(4) Next queued seam is Protocol Plus + the CAPTCHA labor mines.

## 25 — 2026-08-29 — cut — Split js/features.js: extract Protocol Plus + the CAPTCHA labor mines
**Did:** Refilled NOW 3 -> 4 first (separate commit, 931a06b — promoted the
ipapi.co unification out of BACKLOG). Then moved the auto-enrolled free trial,
its four-round confirm-shaming cancel gauntlet and the RLHF verification grid
out of `js/features.js` (2,244 -> 2,053 ln) into `js/subscription.js` (321 ln)
as `Subscription.show()` / `Subscription.showCaptchaLabor()`; no alias owed,
both pool entries call the module. **All three queue-named bugs fixed inside the
item:** (a) the trial charge captured `const state = Game.getState()` at open,
wrote `state.eu = state.eu - 50` into that snapshot and hand-emitted
`stateChange` — so it never reached `Game.setState` or the save, and the first
tick erased every EU the passive workforce earned while the modal sat there;
`billTrial()` is module-level, re-reads at charge time and spends through
`Currencies.spendEU`, down to zero and never below; (b) the meter polled
`document.getElementById('subscription-modal')` once a second and stopped only
when it saw its own node gone — it is now cleared by Surface's `onClose` AND by
a `subscription` Lifecycle subsystem (activeIn:['active']), with the DOM poll
kept as a watchdog for teardowns that bypass Surface; (c) both modals opened
with `existing.remove()` and closed with a bare `setTimeout(…remove(), 300)`,
orphaning the Surface registration — every exit is `Surface.unmount` after the
fade, the fade timer dies with the node, and shape six is now 5 for 5 (both
entry points bail on a denied mount before a line or a log). **Also fixed
inside the item:** a fifth VERIFY click re-ran the success branch, logging a
second `data harvested` and stacking a second close timer; accept/cancel/skip
are all latched now.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 294s.
Sealed invariants: "All promises intact."; new Phase 8.42 block **13 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), exit 0. Manifest ceiling
unchanged at 288 — the new log string is `ROACH MODULE TEST`, checked
programmatically with all 13 assertion names against all 175 manifest
`pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **The log-count helper needs a sleep, not just a filter.** First
gate run was green overall but my one harvest-count assertion read `0->0`: the
`[HH:MM:SS]` observer feed iter 23 taught us to filter on is a MutationObserver,
so it lands a tick LATER than the click that caused it. Every other counting
assertion in 8.42 happened to have an `await sleep()` between the action and the
read; that one did not. Read counts after a sleep, always. (2) A charge worth
testing must be reachable without waiting for its timer — hoisting the billing
out of the modal closure into a module-level `billTrial()` is what made the
snapshot bug directly assertable in three lines. Do that for any seam whose bug
lives inside a 60-second countdown. (3) Next queued seam is the three media
widgets, and its (b) — `musicAudio` outliving the modal — is the same
ownership shape as this item's meter, so the `media` Lifecycle subsystem can be
copied from `js/subscription.js` almost verbatim.

## 26 — 2026-08-29 — cut — Split js/features.js: extract the three media widgets
**Did:** Refilled NOW 3 -> 4 first (separate commit, 5fc6e66 — cutting the dead
virtual currency exchange, `js/features.js` 560–696, which still quotes "1 CC ="
on all three rows and writes `state.virtualPortfolio` in a shape
`js/stock-market.js` does not expect). Then moved the YouTube StumbleUpon, the
music player reward and the 90s marquee out of `js/features.js` (2,053 -> 1,915
ln) into `js/media.js` (293 ln) as `Media.showRandomVideo()` /
`showMusicPlayer()` / `show90sBanner()`; two aliases kept on `Features` (the
sealed suite calls `showMusicPlayer` and `show90sBanner` by name),
`showRandomVideo` dropped and its pool entry pointed at the module. **All three
queue-named bugs fixed inside the item:** (a) shape six, 6 for 6 — all three
ignored what `Surface.mount` returned and `showRandomVideo` logged
`RANDOM VIDEO:` BEFORE it even mounted, so a denied mount still announced
itself; a shared `raise()` returns null and every entry point bails before a
line, a log or a listener; (b) `musicAudio` was module-level and paused only by
the player's own STOP/CLOSE buttons, so a modal evicted from the exclusive
`popup` layer left world music playing over the tombstone — it is stopped
through Surface's `onClose` and by a `media` Lifecycle subsystem
(activeIn:['active']); (c) the video's 10s countdown was owned by nobody and
wrote `closeBtn.textContent` every second into whatever was left of the node —
it is per-window now and dies with the window, and all three exits go through
`Surface.unmount` after the fade with the fade timer cancelled by `onClose`.
Cross-module leak check clean in both directions (the only hits are the two
moved-to comment banners and the qualified `Media.` calls).
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 211s.
Sealed invariants: "All promises intact."; new Phase 8.43 block **10 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `MEDIA MODULE TEST`,
checked programmatically with all 10 assertion names as they appear in the
logged line against all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **The countdown bug is directly assertable by NOT clicking**:
open, sleep past one tick, read `#video-close`'s text, `Surface.unmount`, sleep
past another tick, assert the text did not move. No spy, no instrumentation —
the detached node IS the evidence. Copy that shape for any seam whose timer
writes into its own DOM. (2) `showMusicPlayer` has **no feature-pool entry and
no in-game caller** — it is reachable only through `Features.showMusicPlayer()`,
i.e. only the suite ever opens it. It is the one honest gift in the file and a
player can never receive it. Filed to BACKLOG rather than fixed: giving it a
trigger is content, not subtraction, and this lane cuts. (3) Next queued seam is
the save export / import gauntlet, and its (a) — three unowned timers, the last
of which logs — is the same ownership shape as this item's countdown.

## 27 — 2026-08-29 — cut — Split js/features.js: extract the save export / import gauntlet
**Did:** Refilled NOW 3 -> 4 first (separate commit, 297a9d3 — the slider
calibration challenge, whose payout adds to a `state` snapshot captured when
the modal opened). Then moved `EXPORT_MESSAGES`, the fake `.enrichment` blob
and the import gauntlet out of `js/features.js` (1,915 -> 1,764 ln) into
`js/save-export.js` (256 ln) as `SaveExport.exportSave()` /
`showImportModal()`; no alias owed, and all four callers — the two Settings
handlers in features.js `init()` and `js/pages.js:626/632` — now name the
module. **All three queue-named bugs fixed inside the item:** (a) the import
punchline was 1000/2500/4000ms timers owned by nobody, the last of which
narrated AND logged, so an evicted modal got four seconds of writes into a
detached node and then announced itself onto the tombstone — the chain is owned
by Surface's `onClose`, by a `save-export` Lifecycle subsystem
(activeIn:['active']) and by an `isConnected` check at fire time, re-reads
`isTerminalPhase7()` before it speaks, and is ONE at a time (three IMPORT
clicks used to run three chains and file three attempts); (b) shape six, 7 for
7 — `exportSave` logged `SAVE EXPORTED:` and queued its line without reading
what `Surface.mount` returned; both entry points bail on a denied mount before
a node, a line or a log; (c) both close buttons faded and then bare-`remove()`d,
orphaning the Surface registration — every exit is `Surface.unmount` after the
fade, fade timer cancelled through `onClose`. **Also fixed inside the item:**
the COPY handler wrote `copyBtn.textContent` from a clipboard promise that can
settle after the modal is gone; guarded on `isConnected`. `#import-data` kept
verbatim — `js/archive.js:164` matches that exact id to SKIP capture, so a
rename would have started archiving pasted save blobs.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 205s.
Sealed invariants: "All promises intact."; new Phase 8.44 block **9 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is
`PORTABILITY MODULE TEST`, checked programmatically with all 9 assertion names
against all 175 manifest `pattern:` values (0 collisions).
**Next:** (1) **`SAVE EXPORTED:` and `IMPORT ATTEMPTED:` are NOT manifest rows**
— the queue entry said they were. Grep `test-playthrough.js` for the row before
trusting a "load-bearing log string" claim; they were still moved verbatim
(cheap, and `js/ui.js` colours on prefixes), but the manifest ceiling never
moved. (2) **Assert the payload by re-encoding, not by decoding.** My first cut
sliced the hex body by counting header characters and was brittle against
`Date.now().toString(16)` changing length; `blob.includes(hex(message))` is
exact and cannot drift. (3) Next queued seam is the ipapi.co unification — a
different subsystem, and the first item in a while that is not a file split.
**Result:** DONE

## 28 — 2026-08-29 — cut — Unify the three ipapi.co geo lookups behind one accessor
**Did:** Refilled NOW 3 -> 4 first (separate commit, 65e6ad4 — extracting the
nine existential feature actions, whose `fn` bodies build DOM inline and mostly
bypass Surface entirely). Then built `js/geo.js` (85 ln): one endpoint, ONE
cache, ONE in-flight promise, `get()/peek()/city()`, renders nothing and knows
no DOM. All three callers now go through it — `js/ads.js` lost `cachedCity()`
and its own `fetch`, `js/age-verification.js` lost `cachedGeoData`/`getGeoData`,
`js/pages.js` lost its uncached third lookup — and each keeps its own fallback
string and its own painting. `Geo.get()` resolves to **null** rather than
rejecting, so it is safe to await inside a mount path; that is what lets
pages.js's failure branch stay where it was. **Also fixed inside the item:**
`fetchIPAndMap` never checked that the report was still open behind a
network-late answer (added `isConnected`), and its three-way failure handling
was two copy-pasted blocks plus a duplicated map-unavailable string — one
`downgrade(ipText, mapHtml)` now.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 206s.
Sealed invariants: "All promises intact."; new Phase 8.45 block **10 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
The queue's own test is in there: an ad (ambient) and the age notice (popup)
opened together against a 150ms-delayed stub = **1 network hit**, both painted;
three concurrent `get()` calls = 1 hit and one shared promise. Manifest ceiling
unchanged at 288 — new log string `GEO MODULE TEST`, all 10 assertion names
checked against all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **The cache must be read THROUGH sessionStorage, not memoized.**
The sealed ads block invalidates the module by `sessionStorage.removeItem(
'enrichment_geo')` (test-playthrough.js:8354/8370); a module-local resolved-data
variable would silently outlive that and the ad tests would start reading a
stale city. `memo` exists only for browsers where sessionStorage throws.
(2) **A source-text assertion must match the DECLARATION, not the word.** My
first run failed `one owner of the endpoint` because the age-verification
header still *names* `cachedGeoData` in prose explaining that it is gone;
matching `let cachedGeoData` keeps the history readable and the check honest.
(3) Next queued item is the virtual currency exchange DELETION — not a split,
and it carries a real state-key collision (`virtualPortfolio`, two shapes).

## 29 — 2026-08-29 — cut — Cut the virtual currency exchange
**Did:** Refilled NOW 3 -> 4 first (separate commit, 8fe0902 — extracting the
evil button, the math captcha and the daily bonus, whose evil button is off
Surface entirely and keeps billing 5% of the balance on the tombstone). Then
DELETED the Virtual Currency Exchange: `showExchangeModal`, `showSocialPrompt`
and the module-local `exchangeDigits` out of `js/features.js` (1,764 -> 1,649
ln), the `#topup-exchange` button out of `index.html` (`addExchangeButton` is
now `bindTopupBar`, binding the three that remain), the `exchangeDigits` default
out of `js/game.js` **plus a `registerDroppedKeys(['exchangeDigits'])` at the
top of features.js** — deleting a write does not stop mergeSave resurrecting the
key — the `'social-input'` tag out of `js/archive.js`, and the `.exchange-*` /
`#exchange-portfolio` block plus the orphaned `.exchange-row` out of
`css/style.css`. Kept on purpose: `virtualPortfolio` (the desk owns it),
`.portfolio-header` (the 3029 copy), `js/ui.js`'s `EXCHANGE` prefix, which is
what colours `EXCHANGE CLOSED:`. **The state-key collision is the real fix** —
CONVERT wrote `{btc,eth,doge}` floats into the key `js/stock-market.js` reads as
`{SYM:{shares,avgCost,totalSpent}}`. `js/currencies.js`'s rescale already
tolerated the legacy blob (`typeof h !== 'object'` -> continue) and so does the
desk's holdings filter (`v.shares > 0` is false for a number), so nothing needed
changing there — it is now asserted instead of assumed. Ruling recorded in
REVIEW.md §2 with the three arguments (duplicate desk, the joke told better by
personalized pricing, active data corruption).
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 201s.
Sealed invariants: "All promises intact."; new Phase 8.46 block **11 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — the new log string is `STOREFRONT CUT TEST`
(deliberately not `EXCHANGE …`, which would have swallowed the `EXCHANGE CLOSED:`
manifest row as a substring), all 33 assertion names checked programmatically
against all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **JOURNAL 28's note (2) cost me a gate run anyway** — my
`source clean` assertion matched the WORDS `'1 CC ='` and `'social-input'`, and
the moved-to comment banner recording the cut quotes both on purpose, so it went
red on my own tombstone comment. It matches declarations and markup now
(`function showExchangeModal`, `class="exchange-rate-row"`, `id="social-input"`).
Any source-text check in this repo must assume the banner explaining a deletion
will name the thing deleted. (2) A FAIL inside a Phase 8.x block does NOT turn
the gate red — exit code derives from manifest coverage only, so
`grep -c '[FAIL]'` on the log is a required second read, not a nicety.
(3) Two cheap deletions found while grepping and NOT taken (filed to BACKLOG):
`.exchange-row` was already dead before this item, and `#stock-balance-tk` /
the `🎫` glyphs in `renderPortfolio` still name Tickets, a currency retired with
the same market.

## 30 — 2026-08-29 — cut — Split js/features.js — extract the slider calibration challenge
**Did:** Refilled NOW 3 -> 4 first (separate commit, 86e8b34 — promoted "the desk
still speaks Tickets" from BACKLOG). Then moved the calibration test out of
`js/features.js` (1,658 -> 1,544 ln) into `js/slider-challenge.js` (233 ln) as
`SliderChallenge.show()`; `Features.showSliderChallenge` stays as a thin
delegate because the sealed suite calls it by name at :2648 and then reads
`#slider-challenge-modal` / `#slider-timer` / `#slider-range` off it, and the
pool entry calls the module. **All four queue-named bugs fixed inside the
item:** (a) shape six — `UI.logAction('SLIDER CHALLENGE: …')` was the FIRST line
of the function, so a denied mount announced the test onto the tombstone; it now
bails before a node, a line, a log or a listener; (b) the 1000ms preview timeout
and the 100ms tick were owned by nobody (`modal._timerInterval` was read only by
the LOCK IN handler), so an evicted modal kept writing ten times a second into a
detached node and then reached a VERDICT on it, paying out EU for a challenge
nobody could see — one module-level timer record, Surface `onClose`, a
`slider-challenge` Lifecycle subsystem (activeIn:['active']) and an
`isConnected` check at fire time; (c) the payout added to the `state` snapshot
taken when the modal opened, eating six seconds of passive production on a win —
re-read at award time (the taxes.js / Protocol Plus shape, third time); (d) the
open path bare-`remove()`d any existing node and the auto-close bare-`remove()`d
its own — every exit is `Surface.unmount` after the fade, fade timer cancelled
through `onClose`, and "is one already up?" reads the DOM and opens nothing.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 220s.
Sealed invariants: "All promises intact."; new Phase 8.47 block **10 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — new log string `CALIBRATION MODULE TEST`,
all 10 assertion names checked programmatically against all 175 manifest
`pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **`CALIBRATION` was already taken as a console label** — `const
calibrationResults` exists at :5736 for the attention.js Calibration Check, and
the collision was a hard SyntaxError, not a test failure. Grep the suite for
your result-variable name before inserting a Phase 8.x block. (2) **Do not
assert on a log-count DELTA.** `actionLogEntries` caps at 50 and the narrator
queue writes into it asynchronously, so "grew by exactly 1" is flaky under
eviction; the module got a `_resolveCount()` test hook for the positive claim,
and the negative claim ("said nothing") is asserted as `count <= before`, which
eviction can only help. (3) Two attention-trap items and the nine existential
actions are still in NOW; the existential block is the last big inline one and
its nine `fn` bodies bypass Surface entirely.

## 31 — 2026-08-29 — cut — Split the nine-existential-actions item into 3 (harness called this invocation "iteration 27 of cut"; numbered 31 to keep the journal monotonic)
**Did:** Claimed the top NOW item (extract the nine existential feature actions,
`js/features.js` 709–1040) and SPLIT it — it is 3 prior-iterations' worth of
work in one entry: nine `fn` bodies, **eight of the nine are manifest rows** so
all eight fire live during the playthrough, and each carries its own Surface
bypass + unowned timer + direct-state-mutation bug. Three concrete NOW items at
the top, grouped so each is independently landable and independently gateable:
(1) **MODALS** — turing / human-validation / paradox, plus the module skeleton,
the shared timer record, the one `existential` Lifecycle subsystem and the
script tag; (2) **GLOBAL MUTATORS** — dopamine's `clickMultiplier` ×3,
semantic-shift's 45s rune swap over every `h3/h4/label` in the document, and
symbiosis's `document`-level mousemove listener; (3) **DECORATIONS** —
heat-death, sunk-cost, and the guilt meter's `setInterval` that **nothing has
ever cleared**. Each item carries the bug list, the load-bearing selectors and
the manifest facts I grepped, so none of it is re-derived. No code changed.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 235s
against the tree being committed. Sealed invariants "All promises intact.";
playthrough OVERALL 288/288 (100.0%), Features 169/169, `grep -c '[FAIL]'` = 0,
exit 0. (Baseline for the three items that follow: any of them going red is
theirs, not inherited.)
**Result:** SPLIT (3 items)
**Next:** (1) The split leaves NOW at **5** unblocked, so the ≥4 depth rule is
satisfied by the split itself — no separate refill commit this time. (2) Two
facts worth not re-grepping: **`EXTINCTION AWARENESS PING:` is the only one of
the nine that is NOT a manifest row** (0 matches in test-playthrough.js), and
`#turing-input` is built by the suite itself at `:3551`, so it is a name, not
just a selector. (3) The riskiest of the three is item 2: if semantic-shift's
restore is ever lost the UI is runes permanently and the sealed suite, which
reads button and label text everywhere, goes red across the board — write that
one's restore to be idempotent and reachable from `suspend` BEFORE moving the
body. (4) Ruled in the item, not to be re-litigated: the sunk-cost strip is a
toast by the house rule and stays off Surface; it just must not be raised once
`Game.isQuiet()`.

## 32 — 2026-08-29 — cut — Split js/features.js — extract the existential MODALS (1/3) (harness called this invocation "iteration 28 of cut"; numbered 32 to keep the journal monotonic)
**Did:** Moved the three `.feature-modal` bodies out of `js/features.js`
(1,544 → 1,418 ln) into `js/existential.js` (352 ln) as
`Existential.turingSincerityTest()` / `humanValidationBuffer()` /
`paradoxOfChoice()`. Pool entries and ids stayed in features.js (the table is
the seam); no `Features` alias owed — none of the three was in the return
object. Stood up the plumbing items 2/3 extend: `raise(node, layer, onClose)`,
the `hold()`/`releaseAll()` live-effect registry, and ONE `existential`
Lifecycle subsystem (activeIn:['active']) whose suspend releases everything in
flight. **All four queue-named bugs fixed inside the item:** (a) all three
carried on regardless of what `Surface.mount` returned and two narrated BEFORE
mounting — every entry point now bails before a line, a log or a listener;
(b) every teardown was a bare `modal.remove()` inside a 300ms `setTimeout` —
every exit is `Surface.unmount` after the fade, fade timer cancelled through
`onClose`; (c) all three payouts did `Game.getState().eu += bonus` with a
hand-rolled `Game.emit('currencyUpdate')`, so nothing went through setState and
the paradox deduction never reached the save — all read the LIVE balance at
click time through one `credit()` helper; (d) the 1s connection interval was
owned by nobody and read `#connection-bar` off `document` — it is in the
registry, scoped to its own node, and re-checks `isConnected` at fire time.
Plus one signature per modal: paradox let you open all three doors for three
payouts, three log lines and three stacked close timers.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 247s.
Sealed invariants: "All promises intact."; new Phase 8.48 block **8 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0.
Manifest ceiling unchanged at 288 — new log label `EXISTENTIAL MODULE TEST`, all
8 assertion names checked programmatically against all 175 manifest `pattern:`
values (0 collisions). Cross-module leak check clean in both directions.
**Result:** DONE
**Next:** (1) **The first gate run cost me a red assertion for a fact worth
keeping: these three CANNOT be open at once.** They all sit on the exclusive
`popup` layer, so opening the second evicts the first — my "one at a time" test
opened all three and asserted `1,1,1` nodes and got `0,0,1`. The code was right;
the test now checks each modal alone with a wipe between. Any future assertion
that opens two `popup` windows is asserting against exclusivity. (2) **Do not
assert an exact `eu` equality across an `await sleep()`.** By Phase 8.4x the
passive workforce is producing every tick, so "the balance did not move" is
flaky; the buffer's "it stopped ticking" claim is asserted on the bar's
`style.width` being unchanged instead. (3) **Counting `Game.setState` calls with
an `eu` key is the clean discriminator for the direct-mutation shape** — a
temporary wrapper around `Game.setState` for the duration of one synchronous
click proves both the path AND the one-signature latch in a single assertion,
and `Game.save()` does NOT discriminate it (save serializes the live object, so
a direct mutation reaches disk too — only the missing `stateChange` and the
snapshot rollback are observable). (4) Items 2/3 of the split are next and both
now have a module to land in; item 2 (semantic-shift's rune swap) is still the
riskiest thing in NOW — its restore must be reachable from `releaseAll`.

## 33 — 2026-08-29 — cut — Split js/features.js — extract the existential GLOBAL MUTATORS (2/3) (harness called this invocation "iteration 29 of cut"; numbered 33 to keep the journal monotonic)
**Did:** Moved the three global-mutator `fn` bodies out of `js/features.js`
(1,418 → 1,365 ln) into `js/existential.js` (352 → 547 ln) as
`Existential.dopamineRecalibration()` / `semanticShift()` /
`algorithmicSymbiosis()`; pool entries and ids stayed, no alias owed. **Found
inside the item and fixed inside it: the click surge has never tripled
anything.** `clickMultiplier` is read by no yield path — `computeClickValue()`
reads `_gcaClickMultiplier`, which nothing has written since the golden cookie
was cut — and it was not in `defaultState()`, so the direct write onto the live
object put a key into the save blob that `mergeSave` resurrects forever. It
writes the live channel through `Game.setState` now, and `clickMultiplier` is
deny-listed in features.js. All three queue-named bugs fixed: (a) every
restoration is a `hold()` registry record — idempotent, released by the
`existential` Lifecycle subsystem — instead of a bare `setTimeout` nobody owned,
and a second dispatch stands the live effect down BEFORE capturing a baseline
(x3 then x9 then restored-to-x3 forever; runes re-encoded as "originals");
(b) the banner and `#ghost-cursor` went to `document.body` and are on the
`effect` layer now, bailing before a line, a log or a listener on a denied
mount; the semantic shift has no node at all, so it reads `Game.isQuiet()`
itself; (c) the ghost's `document` mousemove listener comes off with its record,
so no dispatch can leak one. `raise`'s dismiss grew an `immediate` flag (and
`hold` forwards args) so a replaced node leaves at once instead of fading beside
the one that replaced it — two `#ghost-cursor`s at a time was a real assertion
failure, not a hypothetical.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 253s.
Sealed invariants "All promises intact."; new Phase 8.49 block **10 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0 over the
whole run, exit 0. Manifest ceiling unchanged at 288 — new log label `MUTATOR
MODULE TEST`, all 20 assertion names checked programmatically against all 175
manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **Phase 8.36's "ad-block shame arms once" was flaky and I fixed it
in passing** — it wrapped the GLOBAL `window.setInterval` for 60ms and counted
every subsystem's timer, so it went red on run 3 of 4 for timing alone with no
related code change. It reads the module's own `PluginPopup._shameHandles()`
now, which is a strictly stronger claim. **Do not assert by wrapping a global
timer function; ask the module for its handles.** (2) A source-text assertion
that greps a module for a forbidden pattern will match your own COMMENT — my
"no live write to `clickMultiplier`" check failed twice because the comment
explaining the fix quoted the old line. Either keep the snippet out of the
comment or anchor the regex. (3) Item 3/3 (DECORATIONS) is next and lands in the
same module; the `hold()`/`raise()` plumbing now carries an `immediate` flag it
can use for the guilt meter.

## 34 — 2026-08-29 — cut — Split js/features.js — extract the existential DECORATIONS (3/3)
**Did:** Refilled NOW from 3 to 4 (promoted the dead `#tos-accept-btn` selector
item), then moved the last three `fn` bodies out of `js/features.js`
(1,365 → 1,324 ln) into `js/existential.js` (547 → 724 ln) as
`Existential.heatDeathParadox()` / `extinctionAwarenessPing()` /
`sunkCostReinforcement()`. Pool entries and ids stayed; no alias owed. All three
queue-named bugs fixed inside the item: (a) **the guilt meter's 5s
`setInterval` was cleared by nothing, ever** — created inside the
`if (!document.getElementById('guilt-meter'))` guard, no owner, no close path,
no Lifecycle, and the meter went straight to `document.body` so the terminal
suppressor never saw it: the guilt kept visibly accruing on the tombstone. The
meter is an `ambient` Surface window now and the ticker is a `hold()` record
scoped to its own node, re-checking `isConnected` at fire time; (b) heat death
was TWO nodes (overlay mounted, `TEMPORARY` label appended to body), so a
suppressed mount dropped the dim and KEPT the word — one node, one mount, they
bail together, and a second dispatch stands the live dim down instead of
stacking; (c) both teardowns were bare `.remove()` inside nested `setTimeout`s
(15s→2s, 10s→2s) owned by nobody — every timer is a registry record and every
exit is `Surface.unmount` via `raise`, cancelled through `onClose` and by the
`existential` Lifecycle `suspend`. Upheld and wrote down the iter-31 ruling: the
sunk-cost strip is a toast, stays off Surface, but is not raised at all once
`Game.isQuiet()`. `js/features.js` now has no existential implementation left.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 250s.
Sealed invariants "All promises intact."; new Phase 8.50 block **9 passed / 0
failed**; playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0 over the
whole run, exit 0. Manifest ceiling unchanged at 288 — new log label
`DECORATION MODULE TEST`, all 27 assertion names checked programmatically
against all 175 manifest `pattern:` values (0 collisions). Cross-module leak
check clean in both directions (features.js has 0 references to the moved
bodies; existential.js references no `Features.*`).
**Result:** DONE
**Next:** (1) **`Surface.mount` appends to `document.body`** — an assertion that
"this went through Surface" cannot be written as `parentElement !== body`. Ask
`Surface._registry.has(node)` and check `.layer`; that is also the only way to
prove which layer a node landed on. (2) **`releaseAll()` calls `rec.cancel()`
with no arguments**, so a `hold` teardown that forwards an `immediate` flag
takes the 300ms fade path on suspend — assert node removal after ~400ms, not
30ms. Cost me nothing this run only because I noticed before the first gate.
(3) The features.js split is COMPLETE for the existential nine; the next split
item (the three attention traps → `js/traps.js`) is the last one queued and is
the biggest remaining block in the file (~215 ln, 113–330).

## 35 — 2026-08-29 — cut — Split js/features.js — extract the three attention traps
**Did:** Refilled NOW from 3 to 4 (the pages.js Settings-page split, REVIEW.md
§6 — pages.js is the biggest file in the repo now at 1,900 ln), then moved the
evil button, the math captcha and the daily ration out of `js/features.js`
(1,329 → 1,140 ln) into `js/traps.js` (382 ln). **The queue said one alias was
owed; it is two** — the sealed suite calls `Features._getDailyMessage()` at
`:5229/5231` as well as `Features.showMathCaptcha()`, so both stay as thin
delegates; the `evil-button` pool entry kept its id in features.js. All four
queue-named bugs fixed inside the item: (a) **the evil button was off Surface
entirely** — appended to `#game-container`, so the terminal suppressor never saw
it, no terminal guard on the click handler, and a 30–60s despawn `setTimeout`
owned by nobody: a button spawned in the minute before Phase 7 sat on the
tombstone still billing 5% of the balance per click. It is an `ambient` window
now (`.evil-button` is `position:fixed`, so the move off `#game-container` does
not move it), the despawn/fade timers are one record cancelled through
Surface's `onClose`, and a `traps` Lifecycle subsystem (activeIn:['active'])
removes it outright; (b) shape six for both modals — bail on a denied mount
before a line, a log or a payout, the captcha calls the caller's continuation
(mercy is the house default) so nothing hangs waiting on a modal that was never
allowed to exist, and a refused ration does **not** mark the day spent;
(c) both bare `modal.remove()` teardowns are `Surface.unmount` after the fade;
(d) the ration paid by `state.eu += …` + `Game.save()` and the evil button did
`state._evilButtonClicks++` with a hand-rolled `Game.emit('stateChange', state)`
— both go through `Game.setState`, read at click time. Plus one signature per
captcha (three VERIFY clicks used to reach three verdicts).
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 247s
(first run 261s, one red). Sealed invariants "All promises intact."; new
Phase 8.51 block **10 passed / 0 failed**; playthrough OVERALL 288/288 (100.0%),
`grep -c '[FAIL]'` = 0 over the whole run, exit 0. Manifest ceiling unchanged at
288 — new log label `TRAP MODULE TEST`, all 30 assertion names checked
programmatically against all 175 manifest `pattern:` values (0 collisions).
Cross-module leak check clean in both directions.
**Result:** DONE
**Next:** (1) **A Lifecycle `suspend` that calls a fade-then-unmount teardown and
then drains the timer record cancels its own fade.** That is what cost me the
first gate run: the node stayed on the tombstone at opacity 0 with `.fading` on
it forever — present to `getElementById`, invisible to a human. `removeEvilButton`
took an `immediate` path (the `raise`/`hold` `immediate` flag from iter 29, same
shape) and the suspend uses it. Any suspend that tears down through a fade wants
the same. (2) **Assert node removal by CLASS as well as id.** `!getElementById`
would have gone green against a node that was still there — it was the
`.evil-button` class query that made the claim honest. (3) `js/features.js` is
down to 1,140 ln and the last queued split for it is gone; the file's remaining
mass is the feature pool table itself, which is the seam and should stay.
`js/pages.js` (1,900 ln) is now the biggest file and its Settings-page split is
queued in NOW.

## 36 — 2026-08-29 — cut — The desk still speaks Tickets
**Did:** Refilled NOW from 3 to 4 (promoted `Surface.prune()` swallows
`onClose`), then took the last of the closed currency chain out of the trading
desk: the three `🎫` in `renderPortfolio()` are `EU`, and `#stock-balance-tk` is
`#stock-balance-eu` at both sites — the markup and the post-trade refresh that
re-reads it by that exact string. Nothing outside those two lines referenced the
old id, so no alias was owed and no manifest row moved. The other three `🎫` in
the repo are deliberate (a battle-pass reward emoji, the legacy-redemption line
in currencies.js, and the billing page saying Tickets are DISCONTINUED) and were
left alone.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 233s.
Invariants "All promises intact."; new Phase 8.52 block **5 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0. Manifest
ceiling unchanged at 288 — new log label `DESK DENOMINATION TEST`, all 11
assertion names checked programmatically against all 175 manifest `pattern:`
values (0 collisions).
**Result:** DONE
**Next:** (1) The glyph assertion must build the emoji with
`String.fromCodePoint(0x1F3AB)`, not a literal — the block also fetches
`js/stock-market.js` and greps its source, so a literal in the test would be
fine but a literal in a *source-grep* assertion is the comment-self-match trap
from iter 33. (2) The refresh-path check is the one worth keeping: it clicks a
real BUY and asserts the balance element's text equals the live balance, which
is the only way to prove `:327` resolves — a rename that missed it fails
silently everywhere else. (3) `js/pages.js` (1,900 ln) is still the biggest file
and its Settings-page split is two items down in NOW.

## 37 — 2026-08-29 — cut — Dead `#tos-accept-btn` selector in the suite's modal sweeps
**Did:** Refilled NOW from 3 to 4 (audit `js/gacha.js` — mount return ignored,
bare `modal.remove()`, unowned spin timer, direct `state.gachaPity` writes), then
took the claimed item and found the dead selector was five, not one. Three were
wrong strings in all three `clearModals()` arrays — `#tos-accept-btn` ->
`#tos-accept`, `#tax-pay-btn` -> `#tax-pay`, `#inflation-close` ->
`#inflation-ack`; the suite already clicks the real ids elsewhere (`:1202`,
`:7499`), so only the arrays were lying. The other two, `#fomo-close` and
`#peer-close`, named the right intent against markup with no id at all —
`js/fomo.js` shipped both buttons as a bare `.btn-feature`, so they got the ids
the sweep had been asking for since it was written. **Not cosmetic:** a dead
entry makes the sweep fall through to stripping `.active` and calling
`.remove()`, tearing the node out from under its Surface registration and
leaving it for `prune()` — the leak this lane keeps closing. The TOS, the tax
bill and both guilt trips were all leaving that way. Two stale
`NOT tos-accept-btn` / `NOT tax-pay-btn` comments went with them.
**Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` — GREEN in 240s.
Invariants "All promises intact."; new Phase 8.53 block **4 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0 over the whole run,
exit 0. Manifest ceiling unchanged at 288 — new log label `MODAL SWEEP TEST`,
all 7 assertion names checked programmatically against all 169 manifest
`pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) The durable half of this is the new block: it regexes the three
arrays out of `test-playthrough.js` itself and holds all 17 selectors against
the markup behind index.html's 54 script tags. A test that copies the array it
is testing proves nothing; read it out of the file. (2) **A source grep run from
inside the suite matches the suite's own comment.** The dead-name assertion is
built by concatenation (`'#tos-accept' + '-btn'`) and checked against the PARSED
arrays for that reason — same trap iter 33 hit. (3) Beware `node -e "require(
'./test-playthrough.js')"` as a syntax check: `main()` runs at module load and
you start a full 4-minute gate by accident. `node --check` is the syntax check.
(4) The sweep now actually PAYS the tax bill and signs the TOS when it meets
them, rather than force-removing the modal. Both are what the arrays always
claimed to do, and the gate held at 288/288 with it.

## 34 — 2026-08-29 — cut — Split js/pages.js: extract the Settings page
**Did:** Refilled NOW from 3 to 4 (audit `js/battlepass.js` — mount return
ignored, bare `modal.remove()`, unowned nested purchase timers, direct
`state.battlePass*` writes), then took the claimed item. `js/pages.js`
1,900 -> 1,621 ln; `showSettingsPage` + `setupSettingsInteractions` +
`triggerFlashbang` are `js/settings-page.js` (452 ln) as `SettingsPage.show()`.
`Pages.showSettingsPage` stays a thin delegate (smoke-test + page sweep call it
by name); `Pages.triggerFlashbang` is gone — exported, reached from nowhere
outside pages.js. **Ruling written into the module header:** the page chrome
(`createPageOverlay`/`closePage`/`trackPageVisit`/`renderMenu`) is shared by all
eleven pages, so it stayed in pages.js and the module reaches the three it needs
off `Pages`; moving the chrome would have moved ten other pages with it. Four
audit findings fixed inside the item: (1) `SETTINGS PAGE:` and the page-visit
tally were the function's FIRST two statements, before the overlay existed, so
a suppressed mount in terminal Phase 7 announced a page nobody could see —
`show()` reads `overlay.isConnected` and returns false before a line, a log, a
visit or a listener; (2) **seven timer chains had no owner**, and the password
verification's 2500ms step LOGS and NARRATES, so any other centred modal
evicting the page off the exclusive popup layer left the confession landing on
a detached node — one module-level record set cleared by `_cleanup`, by
Surface's `onClose` and by a `settings-page` Lifecycle subsystem, each timer
re-checking `isConnected` at fire time, and the flashbang's two `<body>`-scoped
ones ended by hand; (3) CHANGE PASSWORD and REQUEST EXIT stacked a fresh chain
per click; (4) the SAVE handler wrote `profile.username` through the live object
`Game.getState()` hands back and then passed that same object to `setState`.
Shared and done inside the item: `createPageOverlay(id, opts)` forwards an
`onClose` to Surface, and `closePage` deregisters via `Surface.unmount` after
the fade instead of a bare `.remove()`.
**Verified:** `ENRICHMENT_TEST_PORT=8114 .coldframe/verify` — GREEN in 259s.
Invariants "All promises intact."; new Phase 8.54 block **7 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0, exit 0. Manifest
ceiling unchanged at 288 — new log label `CONFIG SURFACE TEST`, all 7 assertion
names checked programmatically against all 175 manifest `pattern:` values
(0 collisions).
**Result:** DONE
**Next:** (1) **`window._testLogCollector` cannot answer "how many times did
this fire".** It holds TWO entries per logged line (the `UI.logAction`
monkey-patch pushes the raw text, the MutationObserver pushes the rendered
row), and the patch dedupes its half by exact string — so a one-confession
assertion read 2, and a second identical confession would have read 3. Count
through your own wrapper on `UI.logAction` and restore it in a `finally`; the
block does. (2) **The feature dispatcher fires centred modals throughout a long
assertion.** A 2.9s wait on the exclusive `popup` layer got the page evicted
mid-chain on the first gate run — which is itself a teardown the module handles
correctly, so the assertion was measuring the wrong thing. 8.54 lifts
`Surface.setExclusiveLayers([])` for the block and restores it in the finally;
the suppressor and Surface deregistration assertions are unaffected by that.
(3) Queued to BACKLOG: `createPageOverlay` still returns the overlay
unconditionally, so the other **ten** pages paint into a detached node on a
denied mount. Settings works around it locally with `isConnected`; the real fix
is a `null` return plus ten audited bail-outs, which is its own commit.

## 35 — 2026-08-29 — cut — `Surface.prune()` swallows `onClose`
**Did:** Refilled NOW from 3 to 4 (promoted `createPageOverlay` ignores what
`Surface.mount` returns), then took the claimed item. `prune()` now closes
instead of forgetting: it condemns the dead entries, deletes them all, then
fires their hooks — so a window torn out behind Surface's back (a bare
`.remove()`, an innerHTML wipe, a page teardown) still clears the timer,
interval, listener or lock it owns outside its node. Sweep order matters: a hook
may mount or close other windows and must not meet an entry this sweep already
took. **The double-fire the item was worried about was already impossible** —
`close()` deleted the registry entry BEFORE running the hook, so an
unmount-then-prune finds nothing; that ordering is now shared by both paths
through one `release()` and written into the header as the contract. Audited all
24 registered `onClose` hooks for two things — idempotence, and being fired at an
ALREADY-DETACHED node — and every one was safe as written (guarded
`clearTimeout`, `hold()`'s at-most-once release, `parentNode` checks,
`released`/`fade` latches), so no call site needed changing. Three comments that
documented the old behaviour (js/plugin-popup.js, js/chatbot.js,
js/stock-market.js) were corrected; the two DOM-reads-not-flags rulings they
justify still stand, because the reap only happens the next time something
sweeps.
**Verified:** `ENRICHMENT_TEST_PORT=8115 .coldframe/verify` — GREEN in 238s.
Invariants "All promises intact."; new Phase 8.55 block **6 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = 0 over the whole run,
exit 0. Manifest ceiling unchanged at 288 — new log label `WINDOW REAP TEST`, all
6 assertion names checked programmatically against all 175 manifest `pattern:`
values (0 collisions).
**Result:** DONE
**Next:** (1) **A hook fired by the reap sees a detached node** — that is the new
rule for every future `onClose`. `if (node.isConnected) dismiss()` inside a hook
is correct (it means "I already left"); DOM work that assumes connection is not.
(2) `prune()` is called from `register()`, `count()`, `countLayer()` and
`clearExcept()`, so hooks can now fire during any mount. Keep them to cleanup —
a hook that narrates or logs would speak at an arbitrary moment. 8.55 asserts
the reap is reachable through `count()` for exactly that reason.
(3) `Surface.prune()` and `Surface._registry` are the two probes the suite uses
to prove a teardown; assertion 6 uses the forced break because its 500ms watchdog
is slower than the assertion, so a release inside 100ms can only have come from
the hook. That trick generalises to any module with a watchdog.

## 36 — 2026-08-29 — cut — Audit js/gacha.js: the wheel is off the Surface contract
**Did:** Refilled NOW from 3 to 4 (audit `js/cohort.js` — the same four marks:
the `if (typeof Surface !== 'undefined')` mount that carries on regardless, a
bare `modal.remove()` fade, an unowned 250ms RERUN re-open), then took the
claimed item. All four gacha marks fixed in the established shape: (1) `show()`
ignored the mount result and then built the strip, wired the spin and close
handlers, queued a narrator line and logged `GACHA:` — it returns false and says
nothing at all on a denied mount; (2) the 4.2s reveal was owned by nobody, so a
modal evicted off the exclusive `popup` layer kept writing the wheel result into
a detached node, logged `GACHA SPIN:` and emitted the drop — one module-level
record, cancelled through Surface's `onClose` and by a `gacha` Lifecycle
subsystem (activeIn:['active'], whose suspend also takes any live wheel away),
`isConnected` re-checked at fire time; (3) the reopen path (`existing.remove()`)
and WALK AWAY (a bare `modal.remove()` inside a 300ms `setTimeout`) both orphaned
the registration for `prune()` — every exit is `Surface.unmount` after the fade,
the fade timer cancelled through `onClose`; (4) `gachaPity`/`gachaSpins` were
written by direct mutation on the object `getState()` hands back plus a
hand-rolled `Game.emit('stateChange')` — both go through `Game.setState`, read at
click time and at award time. Done inside the item: the pending record IS the
one-signature latch (the `spinning` boolean and the disabled button were the only
guards, and the button is reachable from the console), and the no-Currencies
spend fallback stopped writing `s.eu -= n` on the live object. Stale suite
comment claiming gacha still reads `s.st` corrected.
**Verified:** `ENRICHMENT_TEST_PORT=8116 .coldframe/verify` — GREEN in 284s.
Invariants "All promises intact."; new Phase 8.56 block **7 passed / 0 failed**;
existing Phase 8i gacha block still 8/8; playthrough OVERALL 288/288 (100.0%),
`grep -c '[FAIL]'` = 0 over the whole run, exit 0. Manifest ceiling unchanged at
288 — new log label `GACHA CONTRACT TEST`, all 8 assertion names checked
programmatically against all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) `Gacha._spinPending()` is the probe that makes "the reveal died
with its window" assertable without waiting 4.2s — the same trick works for
js/battlepass.js (next NOW item) and js/cohort.js. (2) **`Game.setState` is
`Object.assign` onto the very object `getState()` returns**, so a direct
mutation and a `setState` are indistinguishable by reading state afterwards.
Phase 8.56 proves the write goes through `setState` by wrapping `Game.setState`
for the duration and recording the patch keys, restoring it in a `finally`; the
alternative (watching `stateChange`) proves nothing, because every listener gets
the same shared object. (3) Assertion 4 re-enables the spin button by hand
before the second click, on purpose — a latch that is only `btn.disabled` is not
a latch.

## 37 — 2026-08-29 — cut — Audit js/battlepass.js: the Eternal Season is off the Surface contract
**Did:** Refilled NOW from 2 to 3 (audit `js/leaderboard.js` — the same shape:
an ignored `Surface.mount`, a bare `modal.remove()` fade, a reopen that
`.remove()`s the old node by global id), then took the claimed item. All four
battlepass marks fixed in the established shape: (1) `show()` ignored the mount
result and then wired three listeners, granted XP, queued a narrator line and
logged `BATTLE PASS: Eternal Season Pass opened` — it returns false and says
nothing at all on a denied mount; (2) the 1s season countdown polled the DOM for
its own node once a second and the nested premium-payment chain (a 2–4s step
that LOGS, inside a 3s one that restores the button) was owned by nobody at all,
so a modal evicted off the exclusive `popup` layer got the writes and both logs
against a detached node — every timer is a module-level record cancelled through
Surface's `onClose` and by a `battlepass` Lifecycle subsystem
(activeIn:['active']), with `isConnected` re-checked at fire time; (3) the reopen
path (`existing.remove()`) and ENDURE FREE TIER (a bare `modal.remove()` inside a
300ms `setTimeout`) both orphaned the registration for `prune()` — every exit is
`Surface.unmount` after the fade, the fade timer cancelled through `onClose`;
(4) `battlePassLevel`/`XP`/`Season` were direct mutations on the object
`getState()` hands back — the open grant, the level-up, the arbitrary season
reset and the per-click XP in `init()` — all go through `Game.setState`, read at
write time. Done inside the item: ONE payment chain at a time (a click stacked a
fresh unkillable one, and `btn.disabled` was the only guard) and ONE signature
per claim (a level paid a card, a log and a narrator line per click).
**Verified:** `ENRICHMENT_TEST_PORT=8117 .coldframe/verify` — GREEN in 310s.
Invariants "All promises intact."; new Phase 8.57 block **7 passed / 0 failed**;
existing Phase 8j battle pass block still 9/9; playthrough OVERALL 288/288
(100.0%), exit 0. Manifest ceiling unchanged at 288 — new log label
`SEASON CONTRACT TEST`, all 8 assertion names checked programmatically against
all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **The gate log has one `[FAIL]` and it is not mine.**
`trade refreshes the renamed id - shown=49,609,009 live=49,609,018` is red in
gate-35, gate-36 AND this run — three consecutive, so the old "went red once"
BACKLOG note about the desk undersells it. Filed as its own BACKLOG item; the
rendered figure is 9 EU behind the live balance, i.e. the passive workforce
earned between the paint and the read. Do not widen a tolerance to make it go.
(2) `BattlePass._payPending()` stays true across BOTH steps of the payment
chain (the first timeout assigns the second to the same record), which is what
makes it usable as the one-attempt latch AND as the probe — the same trick will
work for any module whose punchline is a nested chain. (3) The claim latch is
per-OPEN, not per-level: reopening the pass lets you claim the same level again.
That is deliberate — it matches what every other one-signature latch in the work
does (one signature per document, per grid, per assessment) and the reward is
cosmetic, so nothing is billed twice.

## 38 — 2026-08-29 — cut — createPageOverlay ignores what Surface.mount returns
**Did:** Refilled NOW from 3 to 4 (audit `js/minigames.js` — three overlays, the
same shape), then took the claimed item. `createPageOverlay` handed back the
overlay unconditionally, so a mount denied by the terminal suppressor reached the
caller as a live node: ten pages painted into it, wired listeners and logged their
page row onto the tombstone. It returns `null` now, and all TWELVE entry points
(eleven pages + `handleLogout`) create the overlay FIRST and bail before a line, a
log, a visit or a listener — `false` on denial, `true` on a live open. Moving
`trackPageVisit`/`UI.logAction` after the mount was the load-bearing half: they
were the first two statements of most of these functions. Done inside the item:
`overlay._cleanup` now also runs on the Surface-driven teardown path (the wrapper
`createPageOverlay` hands to `onClose`), at most once, whichever path gets there
first — it previously fired only through `closePage` and through
`createPageOverlay` replacing the node, so an eviction off the exclusive `popup`
layer left the logout page's sixteen-second status crawl writing `LOGOUT DENIED`
into a node nobody could see; that interval and its 1s verdict timer are one
`_cleanup` record with `isConnected` re-checked at fire time. `securityPageViews`
moved off a direct mutation + hand-rolled `Game.emit('stateChange')` onto
`Game.setState`. `js/settings-page.js`'s `isConnected` workaround stays as belt
and braces; its header ruling was corrected to the new contract.
**Verified:** `ENRICHMENT_TEST_PORT=8118 .coldframe/verify` — GREEN in 254s.
Invariants "All promises intact."; new Phase 8.58 block **7 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = **0** over the whole
run, exit 0. Manifest ceiling unchanged at 288 — new log label
`PAGE CONTRACT TEST`, all 8 assertion names checked programmatically against all
175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **The `trade refreshes the renamed id` assertion PASSED this run**
(`[PASS] a trade refreshes the balance through the renamed id`), after three
consecutive reds in gate-35/36/37 — so it is intermittent, not a hard regression.
BACKLOG item updated; reproduce before changing `js/stock-market.js`.
(2) **The gate log is written by the PREVIOUS iteration's number.** `ls -t
.coldframe/logs` showed `gate-37.log` as the newest gate log after MY run — I
measured it by mistake first. The whole-run numbers for the current iteration
live in `.coldframe/verify.log`; use that, not `gate-N.log`.
(3) `runCleanup(overlay)` in `js/pages.js` is the at-most-once helper. Any page
that owns a timer should set `overlay._cleanup` and nothing else — it is now
reached by all three teardown paths (closePage, replacement, Surface eviction),
so passing `opts.onClose` as well is only needed for state outside the node
(js/settings-page.js's flashbang).

## 39 — 2026-08-29 — cut — Audit js/cohort.js: the cluster report is off the Surface contract
**Did:** Refilled NOW from 3 to 4 (audit `js/browser-audit.js` — two mounts,
the same carry-on shape, three unowned timers), then took the claimed item. All
three cohort marks fixed in the established shape: (1) `showPage()` ignored the
mount result and then wired both buttons and logged `COHORT: Subject filed under
Cluster …` — and the `cohortViewCount` tally was TWO statements above the mount,
so a denied mount filed a view before a node existed; it returns `false` before a
listener, a log or a tally, `true` on a live open, and the classification stays
silent arithmetic that runs either way; (2) the reopen path (`old.remove()`) and
CLOSE (a bare `modal.remove()` inside a 300ms `setTimeout`) both orphaned the
registration for `prune()` — every exit is `Surface.unmount` after the fade, the
fade owned and cancelled through `onClose`; (3) RE-RUN's 250ms reopen was owned by
nobody, so a report evicted off the exclusive `popup` layer re-opened itself on top
of whatever had evicted it — one module-level record now, cancelled through
`onClose` and by a `cohort` Lifecycle subsystem (activeIn:['active']). Done inside
the item: ONE re-run at a time (three clicks used to stack three reopens and three
`cohortRerunCount` increments) and both buttons looked up on the modal instead of
on `document`.
**Verified:** `ENRICHMENT_TEST_PORT=8119 .coldframe/verify` — GREEN in 249s.
Invariants "All promises intact."; new Phase 8.59 block **7 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = **0** over the whole
run, exit 0. Manifest ceiling unchanged at 288 — new log label
`COHORT CONTRACT TEST`, all 7 assertion names checked programmatically against all
175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) The `trade refreshes the renamed id` assertion passed again this run
(0 `[FAIL]` lines anywhere), so it is two greens after three reds — still
intermittent, still worth reproducing before touching `js/stock-market.js`.
(2) `Cohort._rerunPending()` is the probe AND the latch, same trick as
`Gacha._spinPending()`/`BattlePass._payPending()` — reach for it first in the
remaining audits (leaderboard, minigames, browser-audit) because it makes "the
timer died with its window" assertable without waiting the timer out.
(3) The suite tears `#cohort-modal` down with a bare `.remove()` in two places
(`:3091`, the Phase-8 modal sweep) — that bypass is exactly why `closeLive()`
reads the DOM rather than trusting a module-level handle. Leave it; the stale
registration is reaped by `prune()`, which now fires `onClose` and clears the
pending re-run.

## 40 — 2026-08-29 — cut — Audit js/leaderboard.js: the ranking is off the Surface contract
**Did:** Refilled NOW from 3 to 4 (audit `js/archive.js` — the export ceremony
logs `ARCHIVE EXPORT REQUESTED:` eighty lines above its mount), then took the
claimed item. All three leaderboard marks fixed in the established shape:
(1) `show()` ignored the mount result and then wired the close listener, logged
`LEADERBOARD: Subject viewed ranking …` and queued a narrator line quoting the
player's rank — it returns `false` before a listener, a log or a line, `true` on
a live open, and the rank arithmetic stays silent arithmetic that runs either
way; (2) the reopen path (`existing.remove()` by global id) and ACCEPT RANKING
(a bare `modal.remove()` inside a 300ms `setTimeout`) both orphaned the Surface
registration for `prune()` — every exit is `Surface.unmount` after the fade,
through a `closeLive()` helper that reads the DOM; (3) the fade timer was owned
by nobody, so an evicted ranking's teardown outlived it — one module-level
record cancelled through Surface's `onClose`, and it doubles as the
one-fade-at-a-time latch. Done inside the item: `UI.logAction`/
`Narrator.queueMessage` guarded like every other module's, and
`Features.showLeaderboard` forwards the return value. **Ruling recorded in
QUEUE.md and CLAUDE.md:** no Lifecycle subsystem — the module owns no other
timer and no state of its own.
**Verified:** `ENRICHMENT_TEST_PORT=8120 .coldframe/verify` — GREEN in 266s.
Invariants "All promises intact."; new Phase 8.60 block **7 passed / 0 failed**;
the existing leaderboard module block still green (public surface, three aliases,
reopen/close); playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = **0**
over the whole run, exit 0. Manifest ceiling unchanged at 288 — new log label
`RANKING CONTRACT TEST`, all 7 assertion names checked programmatically against
all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **The existing module test pins `Object.keys(Leaderboard)` exactly**,
so adding the `_fadePending` hook broke it. I did NOT delete the assertion: it now
filters underscore-prefixed keys and still pins the three PUBLIC names verbatim,
with the house convention (`Cohort._rerunPending`, `Gacha._spinPending`) written
into the comment. Any future audit that adds a hook to a module with an exact
public-surface assertion will hit the same wall — filter, do not loosen.
(2) `Leaderboard._fadePending()` is the probe AND the latch, same trick as
`Cohort._rerunPending()`; the remaining audits (minigames, archive,
browser-audit) all have unowned fades and can reuse it verbatim.
(3) The `trade refreshes the renamed id` assertion passed again — three greens
after three reds, so the BACKLOG item stands as intermittent.

## 41 — 2026-08-29 — cut — Audit js/minigames.js: the three overlays are off the Surface contract
**Did:** Refilled NOW from 3 to 4 (audit `js/chaos.js` — four mounts, `CHAOS
EVENT:` logged nine lines above one of them, three unowned timers), then took the
claimed item. All three minigame overlays put on the house shape: (1) none of them
read what `Surface.mount` returned, so a denied mount still wired listeners, logged
`MINIGAME:` / `INTERROGATION: Quiz launched` / `CYOA: Historical Archive launched`
and narrated (the CYOA queued its declassification line ABOVE the mount) — each
returns `false` before a listener, a log or a line now; (2) all three tore the node
out with a bare `overlay.remove()` inside a 300ms `setTimeout` — every exit is
`Surface.unmount` after an owned fade, one per overlay id, cancelled through
`onClose`; (3) the betrayal `requestAnimationFrame` chain was owned by nobody, so an
evicted game kept painting into a detached canvas and reached its betrayal there —
one module-level record, cancelled through `onClose` and by a `minigames` Lifecycle
subsystem (activeIn:['active']), re-checked against `isConnected` at fire time.
Done inside the item: the three latches were taken above the mount and released only
by their own dismiss handlers, so an eviction off the exclusive `popup` layer left
one set forever and NOTHING could ever launch again (they release through `onClose`
on every path); `lastQuizDate` was written above the mount, so a denied mount burned
the day's interrogation; and the quiz reward (direct mutation + a hand-rolled
`Game.emit('stateChange')`) and the CYOA's `minigamesPlayed` tally (direct mutation)
both go through `Game.setState`, read at click time.
**Verified:** `ENRICHMENT_TEST_PORT=8121 .coldframe/verify` — GREEN in 252s.
Invariants "All promises intact."; new Phase 8.61 block **7 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = **0** over the whole run,
exit 0. Manifest ceiling unchanged at 288 — new log label `MINIGAME CONTRACT TEST`,
all 7 assertion names plus the label itself checked programmatically against every
manifest `pattern:` value (0 collisions).
**Next:** (1) `MiniGames._loopRunning()` is the new probe of the family (`_fadePending`
takes an overlay id here because there are three nodes) — a raf chain is otherwise
unassertable, and `js/chaos.js` has the same shape waiting. (2) `_resetForTest` is now
`closeAllLive()`, which leaves through Surface; the older CYOA block still `.remove()`s
overlays by class first, and that bypass is exactly why `closeLive()` reads the DOM.
(3) The `trade refreshes the renamed id` assertion passed again — four greens after
three reds; the BACKLOG item stands as intermittent.
**Result:** DONE

## 42 — 2026-08-29 — cut — Audit js/archive.js: the export ceremony is off the Surface contract
**Did:** Refilled NOW from 3 to 4 (audit `js/popups.js` — the six fact modals:
guarded mount ignored, and the national-debt `setInterval` is cleared only by the
acknowledge handler), then took the claimed item. All three marks fixed in the
house shape: (1) `showArchive()` ignored the mount result and had already bumped
`stats.exportsRequested`, logged `ARCHIVE EXPORT REQUESTED:`, emitted
`archiveExported` and then queued a narrator line thanking the player for
exercising their rights — all five now sit BELOW the mount and it returns `false`
before any of them, `true` on a live open; (2) the reopen path (`existing.remove()`
by global id) and EXPORT COMPLETE (a bare `overlay.remove()` inside a 400ms
`setTimeout`) both orphaned the Surface registration for `prune()` — every exit is
`Surface.unmount` after the fade, through a `closeLive()` that reads the DOM;
(3) the fade timer was owned by nobody — one module-level record cancelled through
Surface's `onClose`, doubling as the one-dismissal latch (three clicks used to log
`ARCHIVE:` three times and stack three teardowns; now one).
**RULING recorded in QUEUE.md and CLAUDE.md:** no Lifecycle subsystem. The ceremony
owns no other timer, and the CAPTURE side (focus/input/blur listeners + the 5s
detached sweep) is mode-independent by design — the Archive must keep recording in
retention and terminal, which is what Phase 7's confessions quote.
**Verified:** `ENRICHMENT_TEST_PORT=8122 .coldframe/verify` — GREEN in 249s.
Invariants "All promises intact."; new Phase 8.62 block **7 passed / 0 failed**; the
existing Archive Live ceremony block still green (overlay, 6 stat cards, ledger,
gut punch, `exported` flag, `exportsRequested++`); playthrough OVERALL 288/288
(100.0%), `grep -c '[FAIL]'` = **0** over the whole gate-41 log, exit 0. Manifest
ceiling unchanged at 288 — new log label `CEREMONY CONTRACT TEST`, all 7 assertion
names checked programmatically against all 175 manifest `pattern:` values (0
collisions).
**Result:** DONE
**Next:** (1) **The queue entry was wrong about the manifest**: `ARCHIVE EXPORT
REQUESTED:` and `ARCHIVE:` are NOT manifest rows — `grep ARCHIVE test-playthrough.js`
returned nothing before this iteration. Moved verbatim regardless, and the
correction is recorded in the DONE entry. Future refills should verify a
"manifest row" claim with a grep rather than inheriting it.
(2) `Archive._fadePending()` / `_closeLive` follow the house convention
(`Cohort._rerunPending`, `Leaderboard._fadePending`, `MiniGames._loopRunning`); the
remaining audits (browser-audit, chaos, popups) all have unowned fades and can reuse
the pair verbatim. The Archive block has no exact-`Object.keys` assertion, so adding
the two hooks broke nothing — unlike leaderboard (see iter 40).
(3) The `trade refreshes the renamed id` assertion passed again — five greens after
three reds; the BACKLOG item stands as intermittent.

## 43 — 2026-08-29 — cut — Audit js/browser-audit.js: the pentest report is off the Surface contract
**Did:** Refilled NOW from 3 to 4 (audit `js/chatbot.js` — mount result ignored, so
a denied mount wires five listeners, logs `CHATBOT:`, queues two narrator lines and
then throws on the first option click because `messagesEl` is null; two unowned
timer chains), then took the claimed item. Both audit mounts put on the house shape:
(1) neither read what `Surface.mount` returned — `showReport()` now resolves **false**
and `showFinding()` returns **false** before a listener, a log or a line, so
`SECURITY AUDIT:` and its narrator line no longer land on the tombstone; (2) the
report's 300ms fade is ONE module-level record cancelled through `onClose` (and it
doubles as the latch — three ACKNOWLEDGE clicks stack one teardown), while a
finding's fade AND its 12s auto-dismiss are **per-node**, because `ambient` popups
coexist by design and a shared record would let one popup cancel another's;
(3) every exit is `Surface.unmount` instead of a bare `.remove()`, the auto-dismiss
re-checks `isConnected` at fire time, and a `browser-audit` Lifecycle subsystem
(activeIn:['active']) drops the report and every live finding on the way out of
active. Adjacent, inside the item: `Features.showAuditReport` now forwards the
promise instead of swallowing it.
**Verified:** `ENRICHMENT_TEST_PORT=8123 .coldframe/verify` — GREEN in 254s.
Invariants "All promises intact."; new Phase 8.63 block **7 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = **0** over the whole run,
exit 0. Manifest ceiling unchanged at 288 — new log label `AUDIT CONTRACT TEST`, all
7 assertion names plus the label checked programmatically against all 175 manifest
`pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **The exact-keys trap is real and the next audit will hit it.** The
sealed BrowserAudit surface assertion (test-playthrough.js:6752) compares
`Object.keys(...)` to `'run,showFinding,showReport'` with NO underscore filter —
unlike the leaderboard block, which filters `k[0] !== '_'`. Test hooks therefore go
on with `Object.defineProperty(api, name, { value, enumerable: false })`. Check the
module's own surface assertion before adding a hook to a returned literal.
(2) `_findingsPending()` is the new probe shape for a family of coexisting `ambient`
nodes (a count, not a boolean) — `js/chaos.js` and `js/popups.js` both have
multi-node groups waiting.
(3) The `trade refreshes the renamed id` assertion passed again — six greens after
three reds; the BACKLOG item stands as intermittent.

## 44 — 2026-08-29 — cut — Audit js/chaos.js: the six chaos events are off the Surface contract
**Did:** NOW held exactly 4 unblocked items, so no refill; took the claimed item.
All four mounts put on the house shape: (1) none read what `Surface.mount`
returned and `CHAOS EVENT:` was logged NINE lines above the container mount —
`triggerChaos()` now returns `false` before a log, a state bump, a narrator line,
a timer or a body style; (2) four bare `.remove()` calls orphaned the
registration — every exit is `Surface.unmount`, and `endChaos()` is idempotent
and reachable from the close button, the auto-end and every node's `onClose`
(it clears `live` FIRST so a cleanup that unmounts cannot re-enter, and re-reads
the terminal guard before it speaks); (3) the countdown interval, the
close-button reveal and the 10s auto-end were owned by nobody — one live record
owns all three plus the container and the floating close button, replacing the
`chaosActive` boolean that could fall out of step with them.
**RULING recorded in QUEUE.md and CLAUDE.md:** no chaos event starts once
`Game.isQuiet()`. Chaos is sabotage and sabotage stops in Phase 7; the poller was
already activeIn:['active'] but `triggerRandom` (the feature pool's way in)
ignored the mode, and `colorShift`/`invertedControls` have NO node — Surface
could never have denied them, they just deface `document.body`.
Done inside the item: the countdown wrote through the global `#chaos-timer` id
(scoped to its own container now), the matrix rain painted regardless of whether
its canvas was still in the DOM, and the `chaos-poller` Lifecycle suspend only
stopped the poller — a live event went into retention with the body still flipped.
**Verified:** `ENRICHMENT_TEST_PORT=8124 .coldframe/verify` — GREEN in 249s.
Invariants "All promises intact."; new Phase 8.64 block **7 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = **0** over the whole
run, exit 0. Manifest ceiling unchanged at 288 — new log label
`CHAOS CONTRACT TEST`, all 7 assertion names checked programmatically against all
175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **The queue entry was wrong about the manifest again** (same as iter
42): `CHAOS EVENT ENDED:` is not a row — only `CHAOS EVENT:` is. Verify a
"manifest row" claim with a grep before inheriting it.
(2) `Chaos._live()/_timersPending()/_endLive()` follow the house hook convention
and are non-enumerable, though `Chaos` has no exact-`Object.keys` assertion.
(3) `js/popups.js` (next up) has the same unowned-interval shape, but worse: the
national-debt ticker is cleared only by the acknowledge handler, so an evicted
fact modal increments forever.

## 45 — 2026-08-29 — cut — Audit js/popups.js: the six fact modals are off the Surface contract
**Did:** Refilled NOW from 2 to 4 (audit `js/taxes.js` — `present()` returns nothing so
both modals ignore a denied mount; audit `js/stock-market.js` — the desk ignores the
mount result and `#stock-back` orphans the registration with a bare `.remove()`), then
took the claimed item. `renderCategoryModal` put on the house shape: (1) it was the
`if (typeof Surface !== 'undefined') Surface.mount(...)` shape that carried on
regardless — it now returns `false` before a node, a ticker, a listener, the
`<CATEGORY> FACT:` log, `FACT ACKNOWLEDGED (#n):` or an EU bonus, and `true` on a live
open; the six `show*` functions return the promise so a denial is observable.
(2) The 200ms national-debt `setInterval` was cleared ONLY by the acknowledge handler —
an evicted modal ticked into a detached node forever; it and the 300ms fade are one
module-level pair (the modal is one-at-a-time by construction) cancelled through
Surface's `onClose`, with `isConnected` re-checked at fire time. (3) The reopen path and
the acknowledge fade were both a bare `.remove()` orphaning the registration for
`prune()` — every exit is `Surface.unmount`. (4) The wholesome bonus was `state.eu +=
bonus` on the live object plus a hand-rolled `stateChange`, so it never reached the save;
it goes through `Game.setState` read at click time.
**RULING recorded in QUEUE.md and CLAUDE.md:** no Lifecycle subsystem. The modal is on
the `popup` layer, so retention's `clearExcept(['phase7','system'])` sweeps it and fires
`onClose`, and the module owns no other timer.
**Verified:** `ENRICHMENT_TEST_PORT=8125 .coldframe/verify` — GREEN in 260s.
Invariants "All promises intact."; new Phase 8.65 block **7 passed / 0 failed**;
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = **0** over the whole gate-44
log, exit 0. Manifest ceiling unchanged at 288 — new log label `FACT CONTRACT TEST`, all
7 assertion names checked programmatically against all 175 manifest `pattern:` values
(0 collisions).
**Result:** DONE
**Next:** (1) **The queue entry was wrong about the manifest a third time** (iters 42, 44,
45): `FACT ACKNOWLEDGED` is not a row — only the six `… FACT:` labels are. Grep before
inheriting a "manifest row" claim; it is now 3-for-3 wrong.
(2) `Popups._factTimersPending()/_factLive()/_closeFactModal()/_renderFact()` are
non-enumerable hooks; `_renderFact` skips the network fetch, which is what made the block
deterministic — the remaining audits with async entry points (taxes, stock-market) can
reuse that trick rather than waiting on a live API.
(3) The `trade refreshes the renamed id` assertion passed again — seven greens after three
reds; the BACKLOG item stands as intermittent.

## 46 — 2026-08-29 — cut — Audit js/chatbot.js: customer service is off the Surface contract
**Did:** Refilled NOW from 3 to 4 (audit `js/transmissions.js` — the brainrot popup is
the same carry-on-regardless mount with two bare `.remove()` exits and a 15s
auto-dismiss owned by nobody), then took the claimed item. `showChatbot()` put on the
house shape: (1) it was the `if (typeof Surface !== 'undefined') Surface.mount(...)
else appendChild` shape — it returns `false` before a listener, the `CHATBOT:` log or
either narrator line, and `true` on a live open; (2) `messagesEl`/`optionsEl` were read
off `document` by global id right after the mount, so on a denied mount they were
`null` and the first option click threw — scoped to the widget now, proven with a decoy
carrying both ids earlier in document order; (3) the 1.5–4s reply beat, its nested
500ms option re-arm and the 1500ms+300ms goodbye were owned by nobody — one live record
owns every timer, cancelled through Surface's `onClose`, by a `chatbot` Lifecycle
subsystem (activeIn:['active']) and by the close button before it speaks, each
re-checked against `isConnected` at fire time; a reply in flight could previously put
the options back AFTER the goodbye. `endWidget()` is idempotent and clears `live` FIRST
so the unmount cannot re-enter through the `onClose` it fires. The goodbye's
`Surface.unmount(widget); widget.remove();` is one unmount. DOM-based "am I open?" kept.
**Verified:** `ENRICHMENT_TEST_PORT=8126 .coldframe/verify` — GREEN in 253s.
Invariants "All promises intact."; new Phase 8.66 block **7 passed / 0 failed**; the
pre-existing Phase 8.29 block still 6/6; playthrough OVERALL 288/288 (100.0%),
`grep -c '[FAIL]'` = **0** over the whole run, exit 0. Manifest ceiling unchanged at
288 — new log label `BOT CONTRACT TEST`, all 7 assertion names plus the label checked
programmatically against all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) **The exact-keys trap fired again** — Phase 8.29 asserts
`Object.keys(Chatbot).sort().join(',') === 'show'` with no underscore filter, so the
three hooks went on via `Object.defineProperty(..., { enumerable: false })`. That is now
two modules (browser-audit, chatbot); check the module's own surface assertion first.
(2) The `chatbot` Lifecycle assertion (`goTerminal()` then read the DOM synchronously)
works because `Game.refreshMode` emits `modeChange` and `Lifecycle.syncAll` is
synchronous — reusable for the taxes/stock-market/transmissions audits still queued.
(3) `js/features.js:699` (the `democracy-promo` pool entry) is the same carry-on
mount with two bare `modal.remove()` exits, still unaudited and not yet queued — it
lives in features.js rather than its own module, which is why it keeps being missed.

## 47 — 2026-08-29 — cut — Audit js/taxes.js: the assessment and the inflation events ignore the mount result
**Did:** Refilled NOW from 3 to 4 (audit the `democracy-promo` modal in
`js/features.js` — the last carry-on mount in the file, two bare `modal.remove()`
exits, and GO opens the Democracy Feed off a node that never surfaced), then took the
claimed item. `present()` returns true/false instead of nothing, and both entry points
bail before a state change, a narrator line, a log or a listener. **The real find was
worse than the queue entry said:** all three devaluation variants (and the burst)
called `Game.setState` BEFORE `showInflationModal`, so a suppressed mount in terminal
took 15–40% of the balance in total silence — precisely the failure the existing
`Game.isQuiet()` burst guard was written to prevent. Every variant mounts first now and
returns false with the money untouched. Timers: the 300ms fade and the 8s auto-dismiss
are one module-level pair (this module is one-popup-at-a-time — the `popup` layer is
exclusive) cancelled through Surface's `onClose`, with one fade per node (three PAY
clicks used to be harmless only because of the `paid` latch, but ACKNOWLEDGE stacked);
the 30s bubble burst is a pending EVENT, not a node, so it is owned separately, never
stacks (a second bubble replaces the first crash) and is cancelled with any live notice
by a `taxes` Lifecycle subsystem (activeIn:['active']).
**Verified:** `ENRICHMENT_TEST_PORT=8127 .coldframe/verify` — GREEN in 267s.
Invariants "All promises intact."; new Phase 8.67 block **7 passed / 0 failed**; the
pre-existing tax module block still 7/7; playthrough OVERALL 288/288 (100.0%),
`grep -c '[FAIL]'` = **0** over the whole run, exit 0. Manifest ceiling unchanged at
288 — new log label `FISCAL CONTRACT TEST`, all 7 assertion names plus the label checked
programmatically against all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) The queue's manifest claim was RIGHT this time (`TAXES PAID:` is row 61,
and row 62 covers `MARKET CRASH:|HYPERINFLATION:|MARKET BUBBLE:`) — but `BUBBLE BURST:`
is not matched by anything; grep is still cheaper than trusting the entry.
(2) **A module-level timer record needs a drain hook the test can call**, or the block
goes flaky: `_closeLive` is `standDown()` (fade + auto + burst + the live node), so a
bubble armed earlier in the run cannot leak into a later `_timersPending() === 0`
assertion. The stock-market/transmissions audits will want the same.
(3) Forcing a variant with `Math.random = () => 0.9` around a synchronous entry point is
a clean way to test a branch the pool picks at random — restore it in the same tick.

## 48 — 2026-08-29 — cut — Audit js/stock-market.js: the desk ignores the mount result
**Did:** Refilled NOW from 3 to 4 (audit the Open Source Guilt banner in
`js/mechanics.js` — an INTERACTIVE banner appended straight to `document.body`,
so the terminal suppressor never sees it and its 60–120s tick keeps raising new
ones on the tombstone), then took the claimed item. `show()` returns true/false
and bails on a denied mount before the reveal frame, the `#stock-back` listener,
a real CoinGecko request, the 30s poller and the `STOCK MARKET OPENED` log —
and, the part the queue entry missed, the old code set `stockMarketOpen = true`
above the mount and never cleared it, so a single denied open **latched the desk
shut for the rest of the session** even after the mode changed back. Back now
exits through `Surface.unmount` after a fade that is ONE module-level record
(the `popup` layer is exclusive and "is it open?" reads the DOM), cancelled
through `onClose` alongside the poller; the async first render and the poller
re-check `isConnected` at fire time. `Features.showStockMarket` forwards the
return value. **RULING: no Lifecycle subsystem** — the leaderboard precedent,
recorded in the file header and CLAUDE.md.
**Verified:** `ENRICHMENT_TEST_PORT=8128 .coldframe/verify` — GREEN in 283s.
Invariants "All promises intact."; new Phase 8.68 block **7 passed / 0 failed**;
the pre-existing Phase 8.27 block still 6/6; playthrough OVERALL 288/288
(100.0%), `grep -c '[FAIL]'` = **0** over the whole run, exit 0. Manifest ceiling
unchanged at 288 — new log label `DESK CONTRACT TEST`, all 7 assertion names plus
the label checked programmatically against all 175 manifest `pattern:` values
(0 collisions).
**Result:** DONE
**Next:** (1) **The latched-flag bug is a shape, not a one-off** — any module
that sets an "am I open?" flag ABOVE the mount and clears it only in a close
handler dies permanently on the first denial. Worth grepping for on the
transmissions/democracy-promo audits still queued.
(2) The backlog's `trade refreshes the renamed id` race was NOT touched and is
still open; nothing here changes when the desk paints.
(3) `js/mechanics.js` has three more body-appended nodes the refill entry
explicitly rules OUT of that item (the comparison toast, `#analytics-eye`,
`#sunk-cost-bar`) — toast + persistent bars, intentionally bare. Don't widen it.

## 49 — 2026-08-30 — cut — Audit js/transmissions.js: the brainrot popup is off the Surface contract
**Did:** Refilled NOW from 3 to 4 (audit `js/mortality.js` — the same carry-on mount, and
`UI.logAction('MORTALITY CALCULATOR: …')` is the FIRST statement of the function, above the
mount, so a denial announces the appraisal onto the tombstone; `closeModal` also does
`Surface.unmount(modal)` **and then** `modal.remove()`), then took the claimed item.
`showBrainrot()` returns true/false and bails on a denied mount before the `#brainrot-close`
listener, the 15s auto-dismiss and the `BRAINROT:` log. `ambient` windows coexist by design,
so the 300ms fade and the auto-dismiss are PER-NODE records in a `Set` (the browser-audit
finding shape), cancelled through Surface's `onClose`, drained by a `transmissions` Lifecycle
subsystem (activeIn:['active']) on the way into retention, and re-checked against
`isConnected` at fire time. Both exits were a bare `popup.remove()` inside a 300ms
`setTimeout` owned by nobody — both are `Surface.unmount` after an owned fade, and the fade
record is the one-fade-per-click latch (three close clicks used to stack three). Three hooks
added NON-ENUMERABLE.
**Verified:** `ENRICHMENT_TEST_PORT=8129 .coldframe/verify` — GREEN in 263s.
Invariants "All promises intact."; new Phase 8.69 block **7 passed / 0 failed**; playthrough
OVERALL 288/288 (100.0%), exit 0. `grep -c '[FAIL]'` over gate-48.log = **1**, and it is the
known intermittent BACKLOG item (`trade refreshes the renamed id`, shown 9 EU behind live —
the identical signature), not anything this iteration touched. Manifest ceiling unchanged at
288 — new log label `INTERCEPT CONTRACT TEST`, all 7 assertion names plus the label checked
programmatically against all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) The queue's manifest claim was RIGHT this time — `BRAINROT:` is row 88 — and it
survived verbatim; `js/ui.js:141` also colours the log line on the `BRAINROT` prefix, so the
string is load-bearing twice.
(2) **`Transmissions` has no `Object.keys` assertion in the suite**, unlike browser-audit /
chatbot / stock-market; the hooks were made non-enumerable anyway. Don't assume the trap is
there, but the house shape costs nothing.
(3) The per-node vs module-level call is decided by the LAYER, not by the module: `ambient`
coexists ⇒ per-node `Set`; `popup` is exclusive ⇒ one module-level record. Both of the
remaining NOW audits are `popup`-layer except the mechanics guilt banner, which is `ambient`.
(4) The `trade refreshes the renamed id` race has now been red in gate-35/36/37 and gate-48;
it is still intermittent and still not blocking.

## 50 — 2026-08-30 — cut — Audit the `democracy-promo` modal in js/features.js
**Did:** Refilled NOW from 3 to 4 (audit `js/synchronicity.js` — the same carry-on mount, and
because `show()` ignores what `render()` returns a denied mount still bumps `synchSeen`, logs
and calls `stopPoller()`, permanently burning the once-per-save firing — the iter-48
latched-flag shape, but the flag is on disk), then took the claimed item. The promo was an
anonymous `fn` in the FEATURE_POOL table, which is why nine module sweeps missed it; it is a
named `showDemocracyPromo()` above the table now. A denied mount returns false before the
reveal frame, both listeners and the `DEMOCRACY PROMO:` log, so GO can no longer open the
Democracy Feed page off a node that never surfaced. Both bare `modal.remove()` exits are
`Surface.unmount` after ONE module-level fade record (the `popup` layer is exclusive),
cancelled through `onClose`; the record doubles as the one-fade-per-click latch, and GO's
page open is the fade's `after` hook so the feed arrives only once the promo is really gone.
New `#democracy-promo-modal` id: "is one already up?" reads the DOM. **RULING: no Lifecycle
subsystem** — the leaderboard/stock-market precedent, recorded in CLAUDE.md and the queue.
**Verified:** `ENRICHMENT_TEST_PORT=8130 .coldframe/verify` — GREEN in 270s. Invariants
"All promises intact."; new Phase 8.70 block **7 passed / 0 failed**; playthrough OVERALL
288/288 (100.0%), `grep -c '[FAIL]'` over gate-49.log = **0**, exit 0. Manifest ceiling
unchanged at 288 — new log label `BROADCAST CONTRACT TEST`, all 7 assertion names plus the
label checked programmatically against all 175 manifest `pattern:` values (0 collisions).
**Result:** DONE
**Next:** (1) The queue's manifest claim was RIGHT — `DEMOCRACY PROMO:` is row 56 — but note
row 113 is a DIFFERENT string (`DEMOCRACY FEED:`, the page); do not conflate them.
(2) **The feature-pool table is a hiding place.** This was the last inline `fn` big enough to
own a node, but `grep -n "fn: () => {" js/features.js` is the cheap way to check for more
before assuming the file is clean.
(3) `js/features.js` still has no Lifecycle subsystem of its own and now needs none for the
promo; if anything in that file ever grows a repeating timer, that ruling has to be revisited.
(4) The `trade refreshes the renamed id` race did NOT fire in this run (0 FAILs) — still
intermittent, still open in BACKLOG.

## 51 — 2026-08-30 — cut — Audit the Open Source Guilt banner in js/mechanics.js
**Did:** Refilled NOW from 3 to 4 (audit `js/terms-of-service.js` — `:189` discards what
`Surface.mount` returns, so a denied gauntlet still wires both buttons and ACCEPT writes
`tosAcceptances`, narrates and logs `TOS ACCEPTED:` onto the tombstone; plus the
`Surface.unmount(modal); modal.remove();` double-exit and two unowned timers), then took the
claimed item. The guilt banner was off Surface entirely — an INTERACTIVE node appended to
`document.body`, so a banner raised before Phase 7 sat on the tombstone with a live dismiss
button and the 60–120s tick kept raising more. It is an `ambient` window now (`.guilt-banner`
is `position:fixed` with its own z-index, so nothing moved); `raiseGuiltBanner()` was
extracted from the tick closure and returns false before a node, a listener, a timer or a log,
and a denied mount does not re-arm. Ambient windows coexist, so the reveal/fade/auto-dismiss
are ONE PER-NODE record in a `liveGuilt` Set (browser-audit shape, iter 43), drained through
`onClose` and re-checked against `isConnected`; every exit is `Surface.unmount`, and the fade
record is the one-dismissal-per-banner latch. New `open-source-guilt` Lifecycle subsystem
(activeIn:['active']) — mechanics.js had none at all — stands the tick and every live banner
down into retention. Test hooks non-enumerable; `Mechanics` return object is now `api`.
**Verified:** `ENRICHMENT_TEST_PORT=8131 .coldframe/verify` — GREEN, RC=0. Invariants
"All promises intact."; new Phase 8.71 block **7 passed / 0 failed**; playthrough OVERALL
288/288 (100.0%), exit 0. Manifest ceiling unchanged at 288 — new log label `SOLICITATION
CONTRACT TEST`, all 7 assertion names plus the label checked programmatically against all 175
manifest `pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) The queue was right to say "grep the manifest" — **`GUILT:` is NOT a row**; the
only `openSourceGuilt` row is `UPGRADE TEST [PASS]: openSourceGuilt`, a different string.
(2) **Two FAILs in this run were NOT mine and are pre-existing:** Phase 8.67 assertions 5 and
6 (`armed=2 drained=1`, `timers=1`) go red whenever `Taxes.showInflation()` rolls the BUBBLE
variant, because `Taxes._timersPending()` counts `burstTimer` but the burst is deliberately
not node-scoped and `onClose` never drains it. ~1 run in 3; filed in BACKLOG with the fix
(read the fade/auto pair apart from the burst — do NOT relax it to `drained <= 1`).
(3) `js/mechanics.js` still has SIX other `effectTimers` (gaslight, comparison, analytics,
sunkCost, wuWei, yearsLiquidated) with **no Lifecycle owner** — the guilt one is the only
subsystem in the file. The three DOM ones are documented Surface exceptions, but the timers
themselves still tick in retention/terminal; that is a real follow-up, not covered here.
(4) `clearEffectTimer` calls `clearInterval` on `setTimeout` handles throughout the file. It
works (shared id space) and was left alone deliberately — do not "fix" it in passing.

## 52 — 2026-08-30 — cut — Audit js/mortality.js: the appraisal is off the Surface contract
**Did:** Refilled NOW from 3 to 4 (audit `js/forced-break.js` — `mountModal()` at `:89`
discards its own mount, and that file LOCKS the primary click button before the modal
exists, so a denial kills the button with no task on screen to release it; only the 500ms
watchdog saves it, and every per-variant timer including the `PATIENCE CALIBRATION:` hold
interval is owned by nobody), then took the claimed item. `showMortalityCalculator()` returns
true/false and bails on a denied mount before the `MORTALITY CALCULATOR:` log — which was the
FIRST statement of the function, above the mount — the three listeners, the state write and
the focus timer. The `popup` layer is exclusive, so the 100ms focus timer and a new 300ms
CLOSE fade are ONE module-level pair cancelled through Surface's `onClose` and re-checked
against `isConnected` at fire time; the fade record is the one-dismissal-per-appraisal latch.
`Surface.unmount(modal); modal.remove();` was the chatbot-goodbye double exit — `close()`
detaches the node itself, so one unmount, with the bare `.remove()` kept only as the
never-registered fallback. "Is one already up?" reads the DOM, after the mount. Two hooks
added NON-ENUMERABLE (the suite already asserts `Object.keys(Mortality) === 'show'`).
**RULING: no Lifecycle subsystem** — the leaderboard/stock-market/democracy-promo precedent,
recorded in the file header, QUEUE.md and CLAUDE.md.
**Verified:** `ENRICHMENT_TEST_PORT=8132 .coldframe/verify` — GREEN in 288s, RC=0.
Invariants "All promises intact."; new Phase 8.72 block **7 passed / 0 failed**; the
pre-existing Mortality module block still 8/8; playthrough OVERALL 288/288 (100.0%),
`grep -c '[FAIL]'` over the whole gate log = **0**. Manifest ceiling unchanged at 288 — new
log label `APPRAISAL CONTRACT TEST`, all 7 assertion names plus the label checked
programmatically against all 175 manifest `pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) The queue's manifest claim was RIGHT this time — `MORTALITY CALCULATOR:` is a
real row (`pattern:` at test-playthrough.js:57). `LIQUIDATION:` is NOT a row; it moved
verbatim anyway.
(2) **The carry-on-mount sweep is nearly finished.** After this, `grep -n "Surface.mount("
js/ | grep -v "const mounted"` leaves only: `js/forced-break.js` (now queued),
`js/synchronicity.js` + `js/terms-of-service.js` (queued), and the `phase7`-layer mounts in
`js/retention.js` / `js/the-visit.js` — those are EXEMPT from the suppressor by construction,
so they are not the same bug. Do not queue them as if they were.
(3) Phase 8.67's variant-dependent FAIL (BACKLOG) did NOT fire in this run — `showInflation()`
did not roll the bubble. Still open, still ~1 in 3.
(4) The `trade refreshes the renamed id` race also did not fire (0 FAILs total).

## 53 — 2026-08-30 — cut — Audit js/synchronicity.js: the one-shot is spent on a denied mount
**Did:** NOW held 4 unblocked items, so no refill; took the top one. `render()` returns null
on a denied mount and `show()` returns false before the `synchSeen` write, the
`SYNCHRONICITY:` log and `stopPoller()` — the worst instance of the carry-on-mount sweep, since
a terminal suppression permanently burned the once-per-save firing and the flag is on disk.
The `popup` layer is exclusive, so the new 300ms fade is ONE module-level record cancelled
through Surface's `onClose` and re-checked against `isConnected` at fire time; it doubles as
the one-dismissal-per-report latch. Both bare `.remove()` exits are `Surface.unmount` now —
the reopen eviction (`old.remove()`, ABOVE the mount, so it orphaned the predecessor's
registration and ran even on a denial) and the close `setTimeout(() => modal.remove(), 300)`
that was owned by nobody. "Is one already up?" reads the DOM, after the mount. Two hooks added
NON-ENUMERABLE. **RULING: no additional Lifecycle subsystem** — the leaderboard /
stock-market / democracy-promo / mortality precedent, and the poller is already `synch-once`.
**Verified:** `ENRICHMENT_TEST_PORT=8133 .coldframe/verify` — GREEN in 273s, RC=0. Invariants
"All promises intact."; new Phase 8.73 block **8 passed / 0 failed**; the pre-existing Phase
8.3 Synchronicity block still green; playthrough OVERALL 288/288 (100.0%),
`grep -c '[FAIL]'` over the gate log = **0**. Manifest ceiling unchanged at 288 — new log
label `CORRELATION CONTRACT TEST`, all 8 assertion names plus the label checked
programmatically against all 175 manifest `pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) The queue was right to say "grep the manifest" — **`SYNCHRONICITY:` is NOT a
row**; the suite reaches this module through `_buildReport`/`_render`/`_eligible` by name, so
those three stay ENUMERABLE and only the new hooks are hidden.
(2) **Phase 8.73 stubs `window.fetch`** for `significant_day.geojson` and restores it in the
`finally`. The live USGS feed is legitimately empty some days and the module's rule is that
silence means silence, so `show()` cannot be contract-tested against the network. Any future
block that exercises `show()` needs the same stub.
(3) **The carry-on-mount sweep now has TWO items left**: `js/terms-of-service.js` and
`js/forced-break.js`, both queued and both `popup`-layer. After those, `grep -n
"Surface.mount(" js/ | grep -v "const mounted"` leaves only the `phase7`-layer mounts in
`js/retention.js` / `js/the-visit.js`, which are EXEMPT by construction — do not queue them.
(4) Phase 8.67's variant-dependent FAIL (BACKLOG, ~1 in 3) did not fire this run, nor did the
`trade refreshes the renamed id` race. Both still open.

## 54 — 2026-08-30 — cut — Audit js/terms-of-service.js: the gauntlet ignores its own mount
**Did:** NOW held 2 unblocked items, so refilled to 4 first (`js/mechanics.js` — six
`effectTimers` chains with no Lifecycle owner, from iter 51 note 3; and the Phase 8.67
bubble-variant accounting, promoted out of BACKLOG), committed, then took the top item.
`showTermsOfService()` returns true/false and bails on a denied mount before the two
listeners, the `tosAcceptances` write (read from OUTSIDE — achievements.js, armory.js), the
narrator line and the `TOS ACCEPTED:` log. The `popup` layer is exclusive, so the 300ms accept
fade and the Decline button's 500ms `tos-shake` are ONE module-level pair cancelled through
Surface's `onClose` and re-checked against `isConnected` at fire time; the fade record doubles
as the one-teardown-per-document latch, and three declines now arm one shake timer instead of
three. The accept exit was `Surface.unmount(modal); modal.remove();` — the chatbot-goodbye
double exit (iter 46); ONE unmount now, bare `.remove()` kept only as the never-registered
fallback. New id `#tos-modal` gives it the DOM "is one already up?" check it never had. Two
hooks added NON-ENUMERABLE (the suite asserts `Object.keys(TermsOfService)` is exactly
`show,terms,versions`). **RULING: no Lifecycle subsystem** — the leaderboard / stock-market /
democracy-promo / mortality / synchronicity precedent, recorded in the file header, QUEUE.md
and CLAUDE.md.
**Verified:** `.coldframe/verify` run TWICE. Run 1 (port 8134) GREEN in 323s RC=0; run 2 (port
8135) GREEN in 271s RC=0. Both: invariants "All promises intact.", playthrough OVERALL 288/288
(100.0%), new Phase 8.74 block **7 passed / 0 failed**, pre-existing Phase 8.31 TOS block still
7/7. Manifest ceiling unchanged at 288 — new log label `AGREEMENT CONTRACT TEST`, all 7
assertion names plus the label checked programmatically against all 175 `pattern:` values
(**0 collisions**). `grep -c '[FAIL]'` = 1 in each run, but **different assertions** (see Next).
**Result:** DONE
**Next:** (1) The queue's manifest claim was RIGHT — `TOS ACCEPTED:` is a real row
(`pattern:` at test-playthrough.js:60).
(2) **Run 1's FAIL was `[FAIL] sweep closes the TOS through its own button - matched=null
modal=false` (Phase 8.53), and it is INTERMITTENT, not this change.** It was 4/4 in gate-50/51/52
and 4/4 again in run 2; an isolated 6× repro of the exact steps (fresh page, active mode, wipe,
`show()`, 300ms) returned `ret=true nodes=1` six times out of six. It is the Phase 8.27 shape —
something else evicts the modal off the exclusive `popup` layer inside the 300ms window. Not
filed as new work; it is the same intermittent class already in BACKLOG.
(3) Run 2's FAIL was the known bubble-variant one (`armed=2 drained=1`), which is now the
**second item in NOW** — so the next iteration that reaches it has a live reproduction.
(4) **The carry-on-mount sweep has ONE item left**: `js/forced-break.js`, now top of NOW.
After that, `grep -n "Surface.mount(" js/ | grep -v "const mounted"` leaves only the
`phase7`-layer mounts in `js/retention.js` / `js/the-visit.js`, EXEMPT by construction — do not
queue them.

## 55 — 2026-08-30 — cut — Audit js/forced-break.js: the lock is taken before the door exists
**Did:** NOW held 3 unblocked items, so refilled to 4 first (promoted the `trade refreshes the
renamed id` desk race out of BACKLOG), committed, then took the top item. `mountModal()` reads
what `Surface.mount` returns and **the button lock moved BELOW it** — it was eleven lines above,
so a terminal Phase 7 suppression killed the game's primary click button and put no task on
screen to release it, self-healing only when the 500ms watchdog noticed `!modal.isConnected`
(a lock undone by a heartbeat, not by a contract, and half a second of dead button every time).
All five variants `return false` on a denied mount before a listener or a timer, and `show()`
returns false before the narrator line and the `FORCED BREAK:` log — which was the function's
LAST statement, so it fired after everything. The `popup` layer is exclusive and `liveModal()`
refuses a second break, so the 100ms focus, the completion `setTimeout(unlockButton, …)`, the
300ms fade, the cooling period's 1s interval and the hold task's 100ms interval (which LOGS
`PATIENCE CALIBRATION:`) are ONE module-level `timers` record, drained by `onClose` and by the
watchdog and re-checked against `isConnected` at fire time. `done` is now a latch separate from
the lock, so a completed break cannot bill twice. Two hooks added NON-ENUMERABLE (Phase 8.32
asserts `Object.keys(ForcedBreak) === 'show'`).
**Verified:** `.coldframe/verify` run TWICE. Run 1 (port 8136) GREEN in 269s RC=0, Phase 8.75
**6 passed / 1 failed**; run 2 (port 8137, after the fix) GREEN in 276s RC=0, Phase 8.75
**7 passed / 0 failed**. Both runs: invariants "All promises intact.", playthrough OVERALL
288/288 (100.0%), pre-existing Phase 8.32 still 7/7. Manifest ceiling unchanged at 288 — new log
label `PAUSE CONTRACT TEST`, all 7 assertion names plus the label checked programmatically
against all 175 `pattern:` values (**0 collisions**). `grep -c '[FAIL]'` = 1 in run 2, the known
bubble-variant one (see Next).
**Result:** DONE
**Next:** (1) Run 1's failure was **my assertion, not the product**: `armed=2` because the 100ms
focus timer was still pending when the count was read three input events later. Fixed by
sleeping 150ms so the focus timer retires first — do NOT relax such a count to `<= 2`.
(2) The queue's manifest claim was RIGHT — `FORCED BREAK:` (row 63) and `PATIENCE CALIBRATION:`
(row 64) are both real rows.
(3) **The carry-on-mount sweep is FINISHED.** `grep -n "Surface.mount(" js/ | grep -v "const
mounted"` now leaves only the `phase7`-layer mounts in `js/retention.js` / `js/the-visit.js`,
which are EXEMPT from the suppressor by construction. Do not queue them as if they were the
same bug.
(4) Run 2's one FAIL is the known bubble-variant accounting item, now **second in NOW**
(`armed=2 drained=1`) — a live reproduction is in `/tmp/gate55b.log`'s Phase 8.67 block.

## 56 — 2026-08-30 — cut — js/mechanics.js: six effectTimers chains have no Lifecycle owner
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed the intermittent
popup-eviction class — Phase 8.53 + Phase 8.27, one evictor, from JOURNAL iter 54/55
follow-ups), committed, then took the top item. One `mechanics-effects` Lifecycle
subsystem (activeIn:['active']) now owns `gaslight`, `comparison`, `analytics`,
`sunkCost`, `wuWei` and `yearsLiquidated` through an `EFFECT_CHAINS` table — suspend runs
every `clearEffectTimer`, resume re-arms ONLY the chains whose upgrade is owned. The
nodes and `clearEffectTimer`'s `clearInterval`-on-`setTimeout` were left alone, as ruled.
Two defects found inside the item and fixed with it: (a) the gaslight flash's 5s restore
was an unowned `setTimeout` that repainted `state.eu` captured five seconds earlier, so it
erased whatever the passive workforce earned during the flash — and a suspend inside that
window left the fake number on screen for the rest of the page's life; it is an owned
`gaslightRestore` handle that reads the live balance at fire time, and suspend restores the
display in the same breath. (b) `startWuWeiEngine` called `Game.on('playerClicked', …)` on
every invocation, so every save restore added a listener and the new resume path would have
multiplied them; bound once via `wuWeiBound`, and `pauseWuWei` bails when `Game.isQuiet()`.
**Verified:** `.coldframe/verify` GREEN in 317s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.76 block **7 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — new log
label `EFFECT CHAIN TEST`, all 7 assertion names plus the label checked programmatically
against all 175 `pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) This run had ZERO `[FAIL]` lines — the bubble-variant Phase 8.67 item (now top
of NOW) and the Phase 8.53/8.27 eviction item did not fire this time. Both are ~1-in-3, so
whoever claims them must force the condition rather than hope for a repro.
(2) `mechanics.js` still writes `state.eu`/`state.lifetimeEU` directly in the wu wei tick and
`state.yearsLiquidated` directly in its own tick — live-object mutation without `setState`.
Both persist (the save serializes the live object) so neither is a visible bug, and both were
deliberately left OUT of this iteration to keep a lifecycle change from becoming an economy
change. Not filed as work; recorded so the next reader does not think it was missed.
(3) `open-source-guilt` stays its OWN subsystem — it owns Surface windows as well as a
timer, and its suspend must call `releaseGuiltBanners()`. Do not fold it into `EFFECT_CHAINS`.

## 57 — 2026-08-30 — cut — Phase 8.67 assertions 5/6 counted a timer that is not node-scoped
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed mechanics.js's direct
live-object payouts, from iter 56 follow-up 2), committed, then took the top item. `Taxes`
now counts its two kinds of timer APART — `_nodeTimersPending()` (the 300ms fade + the 8s
auto-dismiss, both node-scoped) and `_burstPending()` (the 30s crash, deliberately NOT
node-scoped), with `_timersPending()` unchanged as the total that assertion 7 reads. That
fold was the whole bug: after a BUBBLE roll an eviction correctly drains only the notice's
own pair, so `drained === 0` against the total could never hold and the block went red
whenever the variant came up. Assertions 5 and 6 read the node-scoped count and now FORCE
the bubble (`Math.random = () => 0.9`, the shape assertion 7 already used) so the hard path
runs every run rather than one in three; assertion 5 additionally asserts the burst SURVIVES
the eviction, which is the contract, not a leak. Nothing was relaxed to `<= 1`. Both new
hooks are non-enumerable, the house shape.
**Verified:** `.coldframe/verify` GREEN in 275s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), Phase 8.67 **7 passed / 0 failed** with the bubble
variant forced in 3 of its 7 assertions, `grep -c '[FAIL]'` = **0 for the entire run**
(was 1 in iter 55 run 2, this exact block). Renamed assertion checked against all 175
`pattern:` values — 0 collisions; manifest ceiling unchanged at 288.
**Result:** DONE
**Next:** (1) The forced-variant trick is the answer to the whole "red ~1 run in 3" class,
and the remaining NOW item of that class (Phase 8.53 / 8.27 popup eviction) is NOT the same
shape — that one is a real evictor on a live page, not test accounting. Do not "fix" it by
stubbing randomness.
(2) `sweep()` in Phase 8.67 already calls `Taxes._closeLive()`, which stands the burst down,
so these blocks never leak a pending 30s crash into a later phase. Checked, not assumed.
(3) This run had ZERO `[FAIL]` lines again, so the 8.53/8.27 evictor still did not fire.
Whoever claims it must instrument `Surface` to name the evictor, as the queue entry says.

## 58 — 2026-08-30 — cut — Phase 8.52: the desk was never wrong, the clock was
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed features.js's streak
reward paying by direct live-object mutation), committed, then took the top item.
Reproduced before changing anything: widening the assertion's post-click wait past one
master tick fails it every time (`shown 49,714,459` vs `live 49,819,418` — a delta of
exactly one second of CPS, 104,959). `executeTrade` paints `#stock-balance-eu`
SYNCHRONOUSLY from the live balance inside the click handler and nothing else ever
repaints it (the 30s price poller does the cards and the portfolio only), so the painted
string and the live balance agree at exactly one instant — and the assertion was reading
`live` 100ms later, which is the whole of the intermittent it has carried since gate-35.
Both reads are in the same synchronous turn now; **no tolerance widened, no wait
lengthened, no product change**. RULING recorded at the paint site and in CLAUDE.md: the
"Available:" figure is a TRADE-TIME SNAPSHOT and stays one — do not subscribe it to
`currencyUpdate` — and a second assertion pins that contract (a tick lands, the live
balance moves 777,777 EU, the label does not), holding the node by reference so the
popup-eviction class cannot turn it red.
**Verified:** `.coldframe/verify` GREEN in 270s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), Phase 8.52 **6 passed / 0 failed** (was 5/5),
`grep -c '[FAIL]'` = **0 for the entire run**. New assertion names checked programmatically
against all 175 `pattern:` values — 0 collisions; manifest ceiling unchanged at 288.
**Result:** DONE
**Next:** (1) The "reproduce by making the window wide" trick is the answer to this whole
class: the master tick is 1000ms, so ANY assertion that reads `Game.getState().eu` after a
sleep and compares it to something painted earlier is a ~10%-per-100ms coin flip. Grep for
that shape before blaming a module.
(2) The remaining NOW item of the intermittent class (Phase 8.53 / 8.27 popup eviction) is
NOT this shape — it is a real evictor on a live page. Do not close it with a synchronous
read.
(3) `js/stock-market.js` still has no live-balance subscription and must not grow one; the
new Phase 8.52 assertion fails if it does, which is deliberate.

## 59 — 2026-08-30 — cut — The one correlation was the evictor
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed a sweep for the
stale-paint assertion shape, from iter 58 follow-up 1), committed, then took the top item.
NAMED THE EVICTOR BEFORE CHANGING ANYTHING, with a deterministic repro rather than gate
roulette: `js/synchronicity.js`'s once-per-save firing mounts on the EXCLUSIVE `popup`
layer, from a 90s poller, at a moment fixed by a USGS network call — so it CLOSES whatever
centred modal is open. Repro (stubbed quake, TOS up): `before=true fired=true after=false`;
after the fix `before=true fired=false after=true`. That also explains the calendar-shaped
intermittency the queue described as "~1 run in 3": `significant_day.geojson` returns
`count: 0` on most days (it does today), so the poller only ever fires on days a
significant quake exists — and on those days it lands wherever in the 10-minute run the
network puts it, which is why iter 54 saw it in Phase 8.53 and iter 13 in Phase 8.27 while
isolated repros passed 6/6. It is a REAL PRODUCT BUG, not test flake: the one thing in the
work that gets exactly one chance was taking the screen off something the player opened.
It waits now — `popupLayerBusy()` (`Surface.countLayer('popup') > 0`, which prunes first,
so a stale registration cannot block it forever) is checked in `eligible()` and again
inside `show()` AFTER the USGS await and before the mount, because the screen can fill
during the fetch; a refusal returns false before the `synchSeen` write, the log and
`stopPoller()`, so the firing is DEFERRED to the next 90s tick, never spent. Phase 8.73's
`sweep()` now clears the popup layer too (the block turns on an empty one). **No wait was
widened and no check was relaxed.**
**Verified:** `.coldframe/verify` GREEN in 271s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), Phase 8.73 **10 passed / 0 failed** (was 8/8),
`grep -c '[FAIL]'` = **0 for the entire run**. Both new assertion names checked
programmatically against all 175 `pattern:` values — 0 collisions; manifest ceiling
unchanged at 288. `_popupLayerBusy` is NON-ENUMERABLE, the house shape.
**Result:** DONE
**Next:** (1) Filed to BACKLOG: the OTHER self-triggering popup mounts have not been asked
to wait — `Traps.checkDailyBonus()` (2s), `PluginPopup.armAdBlockShame()` (a modal 60s
after the probe, plus a 30-minute nag interval) and `Fomo.showReturning()` (3s after
`returning`). Same exclusivity, same shape; all early or rare enough that the suite has
never caught one.
(2) The REVERSE direction is deliberately untouched: the synchronicity report can still be
evicted the instant after it mounts, and by then the firing IS spent. That is the design
(the fade drains through `onClose`, Phase 8.73 assertion 6 covers it) — do not "fix" it by
making the report un-evictable.
(3) The deterministic-repro method beat waiting for the gate: stub the network, force the
state, call the module directly, and read the victim node. Cheaper than three 270s runs.

## 60 — 2026-08-30 — cut — mechanics.js pays through setState, read at fire time
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed js/collectibles.js's
direct tally mutation), committed, then took the top item. The wu wei tick wrote
`state.eu`/`state.lifetimeEU` and the Temporal Liquidation tick wrote
`state.yearsLiquidated` straight onto the object `getState()` hands back, leaning on the
serializer — no `Game.setState`, so nothing emitted `stateChange` and the HUD showed the
old balance until the next master tick (the traps.js ration bug, verbatim). Both now
re-read the live balance in the tick and write through `Game.setState`. Both tick bodies
were hoisted out of their starter closures to module-level `wuWeiTick`/`yearsLiquidatedTick`
so the payout is drivable and assertable; the starters keep their arming delays (5000/2000,
10000) and `EFFECT_CHAINS`, the effect flags and `clearEffectTimer` were NOT touched — that
ground was settled in iter 56. New non-enumerable hooks `_wuWeiTick`/`_yearsLiquidatedTick`/
`_wuWeiIdle`. **The first gate run went red 2/7 on my own instrumentation, not the product:**
`Game.setState` emits through game.js's module-internal `emit`, so wrapping `Game.emit` from
outside never sees a `stateChange` — the spy subscribes via `Game.on`/`Game.off` now, which
is the path ui.js actually uses.
**Verified:** `.coldframe/verify` GREEN in 279s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.77 block **7 passed / 0 failed** (was
5 passed / 2 failed on the first run), `grep -c '[FAIL]'` = **0 for the entire run**.
Manifest ceiling unchanged at 288 — new log label `EFFECT PAYOUT TEST` and all 7 assertion
names checked programmatically against all 175 `pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) Filed to BACKLOG: `purchaseUpgrade` applies all 18 `upgrade.effect(state)`
bodies by direct live-object mutation plus a bare `Game.save()` — same house-rule class,
but a player-action path rather than a timer, eighteen call sites, and the iter-56 ruling
fenced the effect flags off. The honest fix is ONE `setState` at the end of
`purchaseUpgrade` over a patch the effects fill, not eighteen rewrites.
(2) **Do not spy on `Game.emit` to prove a `stateChange`.** `setState` calls the IIFE's own
`emit`; the only observer that works from a `page.evaluate` is `Game.on('stateChange', fn)`
with a matching `Game.off`. Cost this iteration one 285s gate run.
(3) `Mechanics._suspendEffects()` sets `wuWeiActive = false`, so any test that drives
`_wuWeiTick()` after a suspend must re-arm idle with `_wuWeiIdle(true)` or the tick silently
pays nothing and the assertion looks like a product bug.

## 61 — 2026-08-30 — cut — features.js rewards through setState, read at fire time
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `purchaseUpgrade`'s
eighteen `upgrade.effect(state)` direct mutations, from iter 60 follow-up 1), committed,
then took the top item. The `streakContinue` handler did `const s = Game.getState();
s.eu += bonus; s.lifetimeEU += bonus;` — a snapshot write onto the object `getState()`
hands back, so nothing emitted `stateChange` and the HUD showed the old balance until the
next master tick (the traps.js ration bug, verbatim). Same for `notificationDotsActive`
and both `calmClickStreak` writes. All four go through `Game.setState`, read at fire time.
**The module-local `calmStreak` mirror is DELETED** — it was initialised once from the
save at `init()` and then diverged forever, so the reward fired off the mirror while the
key it wrote was whatever the last save said; `state.calmClickStreak` is now the only
counter. Both stateChange listeners (ui.js `scheduleUpdateStats`, handover's 900ms-throttled
render) were checked before making the click path emit: both are already bound to `'click'`
and both throttle, so a per-click `setState` costs nothing new. Reward content and the
`STREAK REWARD` / `CALM CLICKING REWARD` strings untouched.
**Verified:** `.coldframe/verify` GREEN in 273s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.78 block **7 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — the new
log label `FEATURE REWARD TEST` and all 7 assertion names checked programmatically against
all 175 `pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) The Phase-3 targeted-trigger site (`test-playthrough.js` ~1253) still INJECTS
the `CALM CLICKING REWARD` manifest row rather than driving the handler, deliberately —
driving it opens a wholesome dispatch modal mid-run. Its seed goes through `setState` now
and its "the counter is a closure local" comment is gone, because that stopped being true.
(2) Phase 8.78 stubs `Popups.showSacredText`/`showWholesomeDispatch` for the duration and
restores them in `finally`. If a future block emits `streakContinue` or a 100th calm click
outside that window it WILL open a modal on the exclusive popup layer and evict whatever is
being asserted — the iter-59 evictor shape.
(3) `Game.emit('click', …)` from a test fires every `'click'` listener in the game (battle
pass XP, click milestones, calm streak). Phase 8.78's three emits log `CLICK MILESTONE:
7000 clicks` as a side effect; harmless, but do not read the dossier for click counts near
this block.

## 62 — 2026-08-30 — cut — the assertions that raced the master tick
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed the CYOA finale's
`state.eu += 50` direct mutation — the one path iter 41 missed while fixing the quiz
reward and `minigamesPlayed`), committed, then took the top item. Swept
`test-playthrough.js` for the iter-58 shape with two greps rather than by eye — (a) a
`getState().eu`/`lifetimeEU`/`getTotalCPS()` read within 25 lines AFTER an `await` in the
same try block, (b) a `const X = ...getState().eu` captured BEFORE an `await` and used
after it. **7 sites found, 7 fixed, 0 left**: the stock desk's `a BUY debits EU in lots`
(`spent % 500 === 0` across a 200ms wait), mortality's colliding-key sale (`s1.eu -
euBefore === 100`) and its one-sale-per-visit refusal, both tax assertions (`after ===
1250000 - bill`, `paid === spent`), the slider payout whose baseline was the 1000 EU set
before a 1150ms preview, and the traps' terminal-silence equality. Every handler involved
is synchronous (checked in `js/mortality.js` and `js/taxes.js` at the listener), so each
fix moves the paired read into the click's OWN turn and leaves the sleep where it was for
the DOM check that still needs it. **No tolerance widened, no wait lengthened, no wait
deleted.** The two sites iter 58 already fixed (Phase 8.52's `#stock-balance-eu` pair)
were re-checked and are correct; the `#eu-display` gaslight-restore read at ~15010 and the
`.building-cps` scrape at ~2014 are synchronous and were left alone.
**Verified:** `.coldframe/verify` GREEN in 282s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), `grep -c '[FAIL]'` = **0 for the entire run**, and
all 7 touched assertions individually `[PASS]` in the log (lines 494/550/552/568/569/715/763
of `.coldframe/verify.log`). No assertion name changed, so the manifest ceiling is
unchanged at 288.
**Result:** DONE
**Next:** (1) The two scanners are worth re-running after any new Phase 8.x block; both are
~15 lines of Python over the file's lines and cost nothing next to a 280s gate run. Shape
(b) is the one that hides: the capture reads fine, the await looks unrelated, and the
comparison is forty lines down.
(2) Scanner (b) still reports the FIXED sites, because the capture is legitimately before
the await and only its PARTNER read moved. Read the pair before believing it.
(3) Nothing in `js/` was touched this iteration — the product was correct at all 7 sites,
which is the same verdict iter 58 reached. Do not go looking for a module bug behind this
class of red.

## 63 — 2026-08-30 — cut — collectibles.js tallies through setState
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/pages.js`'s three
sites that mutate the live `userProfile`/`pagesVisited` objects before handing them to
`setState` — the settings-page shape iter 34 fixed there and never swept here), committed,
then took the top item. `buy()` did `state.collectibles.push(...)` and
`state.totalCollectiblesBought = (…||0)+1` on the object `getState()` hands back — and it
read that snapshot BEFORE `Currencies.spendEU` moved the balance under it — while both
death paths in `tickDegradation` wrote `state.totalCollectiblesDead` the same way. Nothing
emitted `stateChange`, so the shop's owned count and the grid's condition bars sat on the
previous numbers. `buy()` re-reads after the spend and writes both keys in one `setState`;
the tick COPIES every item, decays the copies, and writes the whole array back through ONE
`setState` per tick (nested object, shallow-merge rule) with the narrator lines and the
`collectibleDied` emits HELD until after that write, so a repainting listener reads the
state the death happened in. A tick with nothing to decay (corpses + immortals) writes
nothing — a `changed` guard, so the 5s tick does not emit a stateChange forever over a dead
shelf. EU side (`spendEU`), death causes, comment pools and both event names untouched.
`_tickDegradation` is a NON-ENUMERABLE test hook: the tick rides the master clock and a fake
`Game.emit('tick')` would fire every other tick listener in the game (the iter-61 `'click'`
warning).
**Verified:** `.coldframe/verify` GREEN in 284s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.79 block **7 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — the label
`COLLECTIBLE TALLY TEST` and all 7 assertion names checked programmatically against all 175
`pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) The scan that found this class is worth keeping: a ~15-line Python pass over
`js/*.js` that binds names from `const X = Game.getState()` and then flags `X.k =`/`+=`/
`X.k.push(`. Remaining hits after this iteration, in order of how visible the stale paint
is: `js/mechanics.js` (18 `upgrade.effect(state)` bodies — already the next NOW item),
`js/minigames.js:1406` CYOA finale (NOW), `js/pages.js` avatar + `trackPageVisit` (NOW),
`js/transmissions.js:452/462` (`milestonesSeen`/`transmissionsShown`), `js/mechanics.js:610`
(`sabotageHistory.push`). The `js/minigames.js` canvas-game hits (birdY, snake, pipes) are
LOCAL per-game objects, not Game state — do not file them.
(2) `js/handover.js:363-395` writes a dozen keys onto a live `s` — that is the migration
path and runs before any listener exists; leave it.

## 64 — 2026-08-30 — cut — upgrade effects commit through setState
**Did:** `purchaseUpgrade` handed `Game.getState()` to all 18 `effect(state)` bodies, so
every flag they write landed on the live object with nothing emitting `stateChange` — and
this is a PLAYER-ACTION path, so the HUD, the upgrade shop and the owned list visibly sat
on the old numbers until the next master tick. The bodies are handed a **committing view**
now: a Proxy whose reads fall through to the live state and whose every write goes through
`Game.setState`. It commits PER WRITE rather than once at the end (which is what the queue
item proposed) because a body can read back what it just wrote — `autoClicker` calls
`Game.updateAutoClicker()` in the same breath, that re-times the interval off the LIVE
`state.autoClickRate`, and **nothing else ever calls it again**, so a deferred commit would
have left the old rate armed until reload. At most two keys are written per upgrade, so
that is at most two emits. The nested `upgrades` tally is passed whole instead of
incremented in place (shallow-merge rule). Zero of the 18 bodies were rewritten; the
iter-56 fence (`EFFECT_CHAINS`, `clearEffectTimer`, the flag names) is untouched and the
spend stays on `Currencies.spendEU`.
**Verified:** `.coldframe/verify` GREEN in 274s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.80 block **7 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — the label
`UPGRADE EFFECT TEST` and all 7 assertion names checked programmatically against all 175
`pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) The committing view is reusable but deliberately NOT exported — it only makes
sense where a caller hands a mutable state object to third-party bodies it does not own.
Do not reach for it at the remaining direct-mutation sites; those are single writes that
want a plain `setState`.
(2) The view cannot see writes THROUGH a property (`view.buildings.x = 1` mutates the live
nested object silently). No current effect body does that; if one is ever added it has to
pass the object whole like everywhere else.
(3) Remaining hits from the iter-63 scan, unchanged: `js/minigames.js` CYOA finale (NOW),
`js/pages.js` avatar + `trackPageVisit` (NOW), `js/transmissions.js:452/462`,
`js/mechanics.js:610` (`sabotageHistory.push`).

## 65 — 2026-08-30 — cut — the CYOA finale pays through setState
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/narrator.js:542`,
`Game.getState().narratorMessagesShown.push(msg.text)` — the one-shot latch, and the only
remaining hit of the INLINE mutation shape the iter-63 scan missed because it binds no
`const`), committed, then took the top item. The tile-12 handler in `js/minigames.js` did
`const state = Game.getState(); state.eu += 50; state.lifetimeEU += 50;` and then called
`Game.setState({ cyoaCompleted: true })` for a DIFFERENT key, so the fifty rode on an
unrelated write and was saved only because that write happened to follow it — and it was a
snapshot taken twelve tiles ago, so paying out rolled the balance back over everything the
passive workforce earned while the player read. The balance is read at CLICK time and both
keys plus the latch go through ONE `Game.setState`. The `cyoaCompleted` one-payout-per-save
latch, the narrator line and every `CYOA:` log string are verbatim.
**Verified:** `.coldframe/verify` GREEN in 270s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.81 block **7 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — the label
`CYOA FINALE TEST` and all 7 assertion names checked programmatically against all 175
`pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) **`Game.getState()` returns the LIVE object and `setState` merges into it in
place, so top-level identity NEVER changes.** My first draft of assertion 7 was the iter-64
"passed whole, not incremented in place" check applied to a top-level scalar and it went red
(`same=true held=1050 now=1050`) — that assertion only holds for NESTED objects, which are
replaced. Do not copy it onto a scalar. It was replaced with a real contract: the `+50 EU`
printed on the tile and the amount billed are two separate literals and are now pinned to
each other.
(2) The CYOA walks itself in the suite with no timers at all — `MiniGames._resetForTest()`,
`launchCYOA()`, then alternate `.cyoa-choice:not([disabled])` / `.cyoa-continue` clicks until
`#cyoa-finish` appears (4 tiles on every branch). Reusable if anything else needs the finale.
(3) Remaining direct-mutation hits, unchanged: `js/pages.js` avatar + `trackPageVisit` (NOW),
`js/transmissions.js:452/462` + `js/mechanics.js:610` (NOW), `js/narrator.js:542` (NOW).
That is the last of the class as far as two scan shapes can see it.

## 66 — 2026-08-30 — cut — pages.js copies before it writes
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/sounds.js` — an
undocumented module with four `setInterval` chains, no Lifecycle subsystem and no
`Game.isQuiet()` guard: `sendNotification` checks `isTerminalPhase7()` but
`startTitleCycle()` does not, so hiding the tab after an ending writes `we noticed you
left` / `please` / `...` into `document.title` on a 2s loop forever), committed, then took
the top item. Three sites in `js/pages.js` wrote through the object `getState()` hands
back: the avatar picker's emoji handler and its `reader.onload` both did
`profile.avatar = …; Game.setState({ userProfile: profile })`, so `setState` merged an
object into itself and the pre-merge state was already changed; `trackPageVisit` pushed
into the live `pagesVisited` array, which the `all_pages` achievement reads the LENGTH of.
All three copy now (spread, spread, `concat`). The upload path is the worse of the two —
the read is inside an async `FileReader` callback, so the live object it mutated could be
several state changes newer than the click that armed it. `AVATAR CHANGED:` /
`AVATAR UPLOADED:` verbatim; a repeat visit still writes nothing.
**Verified:** `.coldframe/verify` GREEN in 268s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.82 block **7 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — the
label `PROFILE COPY TEST` and all 7 assertion names checked programmatically against all
175 `pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) `showAvatarPicker` is NOT in the `Pages` return object — the
`.dropdown-item[data-action="avatar"]` row is the only way in, so the test opens it the
same way the Pages sweep does (`Pages.renderMenu()` then click the row). Anything that
needs the picker has to go through the dropdown.
(2) The upload path is drivable headlessly: `new DataTransfer()` + `new File([...])`,
assign `input.files`, dispatch `change`, then poll `userProfile.customAvatar`. Reusable for
anything else gated on a real file input.
(3) `js/settings-page.js:162` still does `const profile = Game.getState().userProfile`,
but it only READS (the write at :349 already spreads) — not a hit, do not re-file it.
(4) The iter-63 direct-mutation class now has two NOW items left
(`js/transmissions.js` + `js/mechanics.js:610`, and `js/narrator.js:542`).

## 67 — 2026-08-30 — cut — transmissions/mechanics write the ledger whole
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed the two STATIC toggle
modals — `js/ui.js:288` `showRewardModal` and `js/collectibles.js:394` the shop button —
which are the last two `Surface.show` call sites and both discard the null it returns in
terminal, so the reward one still spawns 30 particles into an invisible node, logs
`REWARD ASSESSMENT:` onto the tombstone and arms a 3s `revealReward()`), committed, then
took the top item. It named three live-object writes; there were **five**, because the
claimed `state.sabotageHistory.push(...)` is one of a pair with `state.sabotages[id] = true`
on the line above it, and `fixSabotage`'s `delete state.sabotages[id]` and `doReroll`'s
`state.rerollsUsed++` are the same shape in the same file. All five go through
`Game.setState` now: `milestonesSeen`, `sabotages` and `sabotageHistory` passed WHOLE
(spread / `concat`), `transmissionsShown` and `rerollsUsed` read at write time, and the
reroll's debit and tally ride ONE write. Six achievements read those keys
(`sabotaged`, `transmission_1/_25/_50`, `reroll_1/_10`). The one-shot milestone contract is
unchanged — a line latches when it is CHOSEN, and a second look still returns null and
writes nothing at all.
**Verified:** `.coldframe/verify` GREEN in 270s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.83 block **7 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — the label
`SABOTAGE LEDGER TEST` and all 7 assertion names checked programmatically against all 175
`pattern:` values (**0 collisions**).
**Next:** (1) **The `firstSeen()` helper in Phase 8.83 is the reusable answer to "did these
two keys ride the same write?"** — register a `stateChange` listener, snapshot the state the
FIRST time it fires, `Game.off` in a `finally`. It beats counting emits, which is brittle:
other listeners can re-enter `setState` and inflate the count.
(2) `Transmissions.checkMilestone` / `getTraumaDump` and `Mechanics.applySabotage` /
`fixSabotage` / `doReroll` are all already in their public APIs — no new test hook was owed.
(3) The iter-63 direct-mutation class now has ONE NOW item left (`js/narrator.js:542`), and
it is the top of the queue.

## 68 — 2026-08-30 — cut — narrator one-shots latch through setState
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/game.js`'s two
unowned chains: `updateAutoClicker()` arms an interval that does `state.eu++;
state.lifetimeEU++; emit('autoClick', …)` and nothing ever stops it, so after WALK AWAY
the tombstone has no master tick but the auto-clicker keeps paying forever and
`js/ui.js:1424` keeps repainting off it; `startIdleTimer()` is the same shape feeding
`js/narrator.js:674` `throttledMessage('idle')` — the narrator asking where you went, on
the screen that exists because you left), committed, then took the top item.
`selectMessage` latched a one-shot with `Game.getState().narratorMessagesShown.push(text)`
from inside a pure-looking selector the render path calls. Two helpers now own it:
`shownOneShots()` (the guard, tolerant of a non-array) and `latchOneShot()` (`concat`
through `Game.setState`, no duplicate write). The unreachable `eligible[0]` fallback
latched nothing at all and now goes through the same path. The contract is unchanged — a
line latches when it is CHOSEN, `includes(msg.text)` is still the guard.
**Verified:** `.coldframe/verify` GREEN in 269s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.84 block **7 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — the
label `NARRATOR ONE-SHOT TEST` and all 7 assertion names checked programmatically against
all 175 `pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) `selectMessage` is not in the `Narrator` public API, so a NON-ENUMERABLE
`_selectMessage` hook was added (`Object.defineProperty`, the house shape); assertion 7
pins `Object.keys(Narrator)` to exactly `getDialogue,init,queueMessage,setVeilActive`.
(2) **`Math.random = () => 0` makes `selectMessage` deterministic** — a roll of 0 always
returns the FIRST eligible entry, and `dialogue[1].click[0]` is a one-shot. Reusable for
any weighted-pool selector in this repo; restore in a `finally`.
(3) The iter-63 direct-mutation class is now CLOSED: re-running the inline scan
(`grep -rnE "getState\(\)\.[A-Za-z_.]+(\+\+|--| = |\.push\(|\.splice\()" js/`) returns
**zero hits** across `js/`.
(4) The BACKLOG entry "`purchaseUpgrade` applies all 18 upgrade effects by direct
live-object mutation" is STALE — CLAUDE.md records it as swept at iter 64 (the committing
Proxy view). Whoever touches BACKLOG next should retire it rather than claim it.

## 69 — 2026-08-30 — cut — js/sounds.js stands down at the ending
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/ui.js`'s typewriter:
21 timers, zero Lifecycle subsystems, and its one mode guard is only on ENTRY to
`showNarratorMessage` — the 30ms `setInterval` at `js/ui.js:75` is cleared by exactly the
NEXT call, and those are suppressed once quiet, so a line mid-type when the mode flips keeps
appending into `#narrator-text`, the same node `js/retention.js:148` writes its confessions
into), committed, then took the top item. `js/sounds.js` (global **`SoundEngine`**, never in
CLAUDE.md's structure list, never swept) now has ONE `sounds` Lifecycle subsystem
(activeIn:['active']) whose suspend runs `stopAmbient()` + `stopTitleCycle()` and then puts
`getBaseTitle()` back by hand — `stopTitleCycle`'s own `updateTitle()` is a no-op while the
tab is hidden, which is exactly when the nag is on screen. `startTitleCycle` and
`startAmbient` both refuse to arm once `Game.isQuiet()`; `startAmbient` still calls
`stopAmbient()` first, so a `phaseChange` into 7 stands the live drone down on its way past.
Resume re-arms only what the tab calls for. `PHASE_TITLES`, `HIDDEN_MESSAGES`, `flashTitle`
and every `play*` cue untouched, as the item required.
**Verified:** `.coldframe/verify` GREEN in 278s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.85 block **7 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — the label
`SOUNDS LIFECYCLE TEST` and all 7 assertion names checked programmatically against all 175
`pattern:` values (**0 collisions**).
**Result:** DONE
**Next:** (1) **The module's global is `SoundEngine`, not `Sounds`** — the first gate run cost
280s to learn that (6 `Sounds is not defined` FAILs). Grep the `const X = (() => {` line
before writing a test block against an unswept module.
(2) Headless chromium in this suite **does** have a working AudioContext (`state=running`
with the existing `--no-sandbox --disable-web-security` args), so assertion 5 arms the real
drone and assertion 6 is not vacuous. Reusable for anything audio-shaped.
(3) `Lifecycle._mods` is a public test hook — `_mods.filter(m => m.name === 'sounds')` is how
to assert "exactly one subsystem, in the right modes" without driving a mode change.
(4) The guard assertions do NOT need `Game.refreshMode()`: `Game.isQuiet()` derives directly
from state, so `setState({phase7Triggered:true})` alone is enough to test a refusal, and it
leaves the rest of the run undisturbed.
(5) Two FAILs in the FIRST run were `Phase 8.46` (`legacy renders`, `mixed portfolio`) and
they passed on the immediate re-run against the same tree — the known 400ms desk race, now
filed in BACKLOG.
(6) The stale BACKLOG entry for `purchaseUpgrade`'s 18 effect bodies is retired (swept iter 64).

## 70 — 2026-08-30 — cut — the two static toggle modals read the answer
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/features.js` init():
15 timers, zero Lifecycle subsystems, zero mode guards — the bare 15-minute SESSION LOYALTY
`setTimeout` logs and narrates onto the tombstone, and the six-timer boot cluster arms
unconditionally), committed, then took the top item. `showRewardModal` (`js/ui.js`) and the
shop button (`js/collectibles.js`) now READ what `Surface.show` returns and bail before the
30-particle burst, `REWARD ASSESSMENT:`, the 3s reveal and the grid repaint; the reveal, the
reroll's 2s re-reveal and the near-miss line are ONE module-level record cancelled through
`onClose` and re-checked at fire time. **Two more found inside the item and fixed here:**
(1) `Surface.hide()` fell through to `close()`'s `removeChild` for an UNREGISTERED node, so
the first DISMISS after an eviction tore `#reward-modal` out of index.html for the life of
the page — proven, not theorised: `document.getElementById('reward-modal')` was **null** by
Phase 8.86 of a normal run. hide() un-toggles now, never detaches. (2) WALK AWAY wipes the
body, so both entry points refuse an orphaned node.
**Verified:** `.coldframe/verify` GREEN in 264s RC=0. Invariants "All promises intact.",
playthrough OVERALL 288/288 (100.0%), new Phase 8.86 block **8 passed / 0 failed**,
`grep -c '[FAIL]'` = **0 for the entire run**. Manifest ceiling unchanged at 288 — label
`STATIC TOGGLE TEST` and all 8 assertion names checked against all 175 `pattern:` values
(**0 collisions**).
**Result:** DONE
**Next:** (1) **A 15-second probe beats a 265-second gate.** `probe.js` at the repo root
(static http server + `chromium.launch({headless:true,args:['--no-sandbox',
'--disable-web-security']})` + one `page.evaluate`) reproduces any Surface/DOM question in
~15s. It must be `require`d from the repo root — `playwright` does not resolve from /tmp.
Deleted before the commit; rebuild it, do not skip it.
(2) **The suite's late Phase 8.x blocks run on a page that is NOT index.html any more.**
Static ids you assume exist may have been detached hours of test-time ago; check
`isConnected`, and re-attach the node in the block rather than asserting against an orphan.
(3) `prune()` drops a dead toggle entry and fires its `onClose` but does NOT remove the
active class — a detached static node therefore reports "open" forever. That asymmetry is
why the first two runs failed with `timers=0 open=true`, and it is the signature to look for.
(4) `Surface.hide` has exactly three callers (ui.js ×2, collectibles.js ×1), all on the
default `active` class, which is what makes the unregistered-node fallback safe.

## 71 — 2026-08-30 — cut — the auto-clicker and the idle timer outlive the ending
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/the-visit.js`: 11
timers, zero Lifecycle subsystems, zero mode guards — an 18-second sequence nothing can
stand down, and three closing lines that write `#narrator-text` on top of live confessions),
committed, then took the top item. `js/game.js` now has ONE `core-chains` Lifecycle
subsystem (activeIn `['active','retention']`, matching `core-tick` — same kind of clock)
whose suspend runs `stopAutoClicker()` + `stopIdleTimer()` and whose resume re-arms only what
the state calls for. Both arming functions refuse once `isTerminalPhase7()`, and the
auto-click interval re-checks at fire time; registered inside `startSession` after
`refreshMode()`, so a reload straight onto a tombstone registers already-suspended.
`state.autoClickRate`, the `autoClick`/`idle` event names and `updateAutoClicker`'s export
are untouched.
**Verified:** `.coldframe/verify` GREEN in 261s RC=0. "All promises intact.", playthrough
OVERALL 288/288 (100.0%), new Phase 8.87 block **8 passed / 0 failed**, `grep -c '[FAIL]'`
= **0 for the entire run**. Label `CORE CHAINS TEST` + all 8 assertion names checked against
all 175 `pattern:` values (**0 collisions**), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) **The refusal had to live in `updateAutoClicker` itself, not at its call
sites** — it is a public export and `js/mechanics.js:26`, `:1305` and `startSession` all call
it; a guard at the boot site would have been re-opened by the upgrade path.
(2) `Game.setState({phase7Choice:'walk_away'})` alone flips `isTerminalPhase7()` —
`deriveMode()` reads state directly, so no `refreshMode()` is needed to test a refusal, and
retention (`phase7Triggered` true, `phase7Choice` null) is a genuinely different mode worth
asserting apart from terminal.
(3) `js/game.js` had NO `api` local — the module returned an object literal. It has one now,
which is what makes the four non-enumerable hooks possible; `Object.keys(Game)` is unchanged.
(4) Still unswept and next in this shape: `js/the-visit.js` (queued), `js/narrator.js`
(the `currentTimeout` queue pump has no owner, though `queueMessage`'s isQuiet guard makes it
currently silent), `js/buildings.js`, `js/handover.js`.

## 72 — 2026-08-30 — cut — the typewriter finishes its sentence on the tombstone
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/narrator.js`:
`queueMessage` guards on isQuiet but `processQueue` does not, `MAX_QUEUE_SIZE` is 3 and
`currentTimeout` is cleared by nothing in the file, so up to three queued lines keep
emitting `narratorMessage` for ~30s after the ending), committed, then took the top item.
`js/ui.js` now has ONE `ui-narrator` Lifecycle subsystem (activeIn `['active']`, registered
in `init()` right after `cacheDom()`): the 30ms typewriter and the 1000ms glitch removal are
one `narratorTimers` record, both re-check `isConnected` at fire time, and suspend clears
both, drops `.typing`/`.glitch` and finishes the line to its full value instead of leaving
it cut off mid-word. The entry guard, the attribution bar and the veil text are untouched.
**Verified:** `.coldframe/verify` GREEN in 279s RC=0. "All promises intact.", playthrough
OVERALL 288/288 (100.0%), new Phase 8.88 block **8 passed / 0 failed**, `grep -c '[FAIL]'`
= **0 for the entire run**. Label `NARRATOR TIMER TEST` + all 8 assertion names checked
against all 175 `pattern:` values (**0 collisions**), so the manifest ceiling is unchanged
at 288.
**Result:** DONE
**Next:** (1) **"Finish the sentence" needed a stomp guard the queue item did not name.**
`stopTypewriter(true)` only writes the full text back when `#narrator-text` still holds
`full.slice(0, i)` — our own partial. Retention writes that same node directly, and without
the check the suspend would have overwritten a confession with the corporate line it was
suppressing. Assertion 6 pins it.
(2) The late 8.x blocks run on a page WALK AWAY already wiped, so `#narrator-box` /
`#narrator-text` are detached orphans by Phase 8.88. `UI._narratorNodes()` hands back the
exact references `els` holds, so the block re-attaches THOSE rather than building fakes —
otherwise every `isConnected` check in the module short-circuits and the block is vacuous.
(3) Still unswept in this shape: `js/narrator.js` (queued), `js/features.js` (queued),
`js/the-visit.js` (queued), `js/buildings.js`, `js/handover.js`.

## 73 — 2026-08-30 — cut — the boot cluster that armed itself onto the tombstone
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/retention.js`: 15
timers, `clearAllTimers()` owns only the four intervals, every receipt exits with a bare
`r.remove()` that orphans its Surface registration on the one screen designed to be left
open forever, plus two dead seams — `confessionIntervalId` is never assigned and
`showLine()` prefers `Narrator.show`, which does not exist), committed, then took the top
item. `js/features.js` now has ONE `features-boot` Lifecycle subsystem (activeIn
`['active']`, registered as the second statement of `init()`, before anything is armed):
`armBoot(fn, delay)` refuses once `Game.isQuiet()`, re-checks at fire time and drops its own
record, and suspend drains the whole `bootTimers` set. All nine unowned `init()` timers go
through it — the 15-minute SESSION LOYALTY reward and the 2s/5s/5s/3s/500ms/3s boot cluster
plus the 1s footer-links and 500ms export-row timers on `sessionStart`. `dispatchFeature`,
the pool table, the click wiring and every log string are untouched.
**Verified:** `.coldframe/verify` GREEN in 281s RC=0. "All promises intact.", playthrough
OVERALL 288/288 (100.0%), new Phase 8.89 block **10 passed / 0 failed**, `grep -c '[FAIL]'`
= **0 for the entire run**. Label `BOOT CLUSTER TEST` + all 10 assertion names checked
against all 175 `pattern:` values (**0 collisions**), so the manifest ceiling is unchanged
at 288.
**Result:** DONE
**Next:** (1) **`features.js` returned an object literal with ENUMERABLE underscore hooks
already** (`_TOS_TERMS`, `_promoPending`, …). Nothing pins `Object.keys(Features)` — I
checked — so the file now has an `api` local and the three new hooks are non-enumerable
while the older names stay put. Do not "tidy" the old ones into `defineProperty`: the suite
reads them by name and the churn buys nothing.
(2) The fire-time re-check is testable without `refreshMode()` — `deriveMode()` reads state
directly, so `setState({phase7Choice:'walk_away'})` alone makes `isQuiet()` true mid-wait,
which is exactly the loyalty-reward bug with the wait shortened to 80ms. Assertion 6 is that.
(3) `screaminSunGag`'s 8s audio stop (`js/features.js:169`) is the file's one remaining bare
timer of consequence, but it is reachable only through `dispatchFeature`, which is
click-driven — and the click button is replaced by hold-to-tend before quiet mode. Left
alone deliberately.
(4) Still unswept in this shape: `js/the-visit.js` (queued), `js/narrator.js` (queued),
`js/retention.js` (queued), `js/buildings.js`, `js/handover.js`.

## 74 — 2026-08-30 — cut — the cinematic that nothing could stand down
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/pages.js`: 14 timers,
0 subsystems, only the logout page ever got a `_cleanup` — the ADD CARD chain logs
`CARD ADDITION ATTEMPTED:` and narrates 3s into a page any other centred modal can evict,
and the privacy page's 1000ms hand-off sits OUTSIDE its own `_cleanup`, so closing during
the load crawl arms a `privacyInterval` the already-spent cleanup can never clear),
committed, then took the top item. `js/the-visit.js` now holds every one of its 11 timers
in ONE `timers` record with TWO scopes: `sequence` (the overlay, drained by its Surface
`onClose`) and `drift` (the scaffold, drained by ITS `onClose`). They cannot be one set —
the handoff unmounts the overlay while the three closing lines are still pending.
`trigger()` mounts FIRST and returns false before the `theVisitTriggered` write and the
`PHASE 7.5: The Visit` log; the handoff exit is `Surface.unmount` instead of the bare
`overlay.remove()`; every body re-checks `isConnected` at fire time; `watchForChoices()`
stops stacking observers. `LINES`, `sealChoices()` and the `theVisitCompleted`/
`phase7Choice` writes are untouched.
**Verified:** `.coldframe/verify` GREEN in 294s RC=0. Playthrough OVERALL 288/288 (100.0%),
new Phase 8.90 block **9 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**.
Label `VISIT TIMER TEST` + all 9 assertion names checked against all 175 `pattern:` values
(**0 collisions**), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) **RULING recorded in the module and CLAUDE.md:** the three closing lines write
into `#narrator-text`, the node retention.js writes confessions into. The node is looked up
LIVE at fire time (it was captured once at handoff), the FIRST drift line lands over
whatever the handoff left on screen (it is the sequence's own continuation), and the other
two yield to any text the Visit did not write. `writeDrift(line, i)` is the whole decision,
so it is assertable without waiting out 4s/10s/16s.
(2) **The first cut of assertions 6–8 was wrong and green-looking is not the same as right.**
They read `scaffold.querySelector('#narrator-text')` while the module reads
`document.getElementById` — and Phase 8.88 re-attaches the ORIGINAL `#narrator-text` to the
page, so the two disagreed and three assertions failed on the first run. The test now uses
the same global lookup retention.js uses; that agreement IS the contract.
(3) The 30-minute observer disconnect is deliberately outside `timers` — the seal must
outlive the overlay that armed it.
(4) Still unswept in this shape: `js/narrator.js` (queued), `js/retention.js` (queued),
`js/pages.js` (queued), `js/buildings.js`, `js/handover.js`.

## 75 — 2026-08-30 — cut — the three lines that kept talking after the ending
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/popups.js`: the ad
chain reschedules itself from three unowned sites and the denied-mount path bails without
re-arming, so the loop wakes every 2–5 min for the life of a tombstone, and `dismissAd()`
tears the node out with a bare `.remove()` that orphans its `ambient` registration for
`prune()`), committed, then took the top item. `js/narrator.js` now has ONE `narrator-queue`
Lifecycle subsystem (activeIn:['active']): suspend clears `currentTimeout` — the file had no
`clearTimeout` at all — drains the `bootTimers` set, empties `messageQueue` and drops
`isTyping`. `processQueue` re-checks `Game.isQuiet()` at FIRE time and stands down rather
than re-arming the 4–10s chain, so the up-to-3 lines already queued when WALK AWAY lands are
never dispatched. The firstVisit +3s and tabHidden +5s boot timers go through `armBoot`
(refuses when quiet, re-checks at fire time, drops its own record first). Dialogue tables,
`MIN_INTERVAL`, the `narratorMessage` payload and `queueMessage`'s guard position untouched.
**Verified:** `.coldframe/verify` GREEN in 288s RC=0. Playthrough OVERALL 288/288 (100.0%),
new Phase 8.91 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**.
Label `NARRATOR QUEUE TEST` + all 8 assertion names checked against all 175 `pattern:` values
(**0 collisions**), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) **RULING, recorded in CLAUDE.md and at the site — this one is not narrator-local.**
`Narrator.init()` runs BEFORE `Game.startSession()`, and `state.mode` IS persisted (the save
serializer keeps every non-`_`, non-dropped key), so on a reload straight onto a tombstone
`refreshMode()` early-returns at `next === state.mode` and emits **no** `modeChange` — every
subsystem that registered before the load stays synced to the pre-load mode ('active') forever.
game.js dodged this by registering `core-chains` inside `startSession` after `refreshMode()`;
`sounds` and `narrator-queue` could not. The `sessionStart` handler now calls
`Lifecycle.syncAll(Game.getMode())` once. `sync()` is a no-op when `running` already matches, so
it is free, and it repairs every pre-load registration rather than just this file's.
(2) `processQueue` CLEARS rather than nulls `currentTimeout`, because it is also reachable
synchronously from `queueMessage` — nulling a live handle would make it un-cancellable, which is
the exact bug this item existed to remove.
(3) Still unswept in this shape: `js/retention.js` (queued), `js/pages.js` (queued),
`js/popups.js` (queued this iteration), `js/buildings.js`, `js/handover.js` — the last two are
thin (2 timers each, both `Narrator.queueMessage` milestone delays, now covered by the entry
guard plus the queue suspend).

## 76 — 2026-08-30 — cut — Phase 7's own screen orphans every registration it mounts
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/achievements.js`: the
toast queue's 7000ms/500ms chain has no owner and its nested body re-drains, so clicking a
toast — which sets `achievementShowing=false` without draining — can fork a second concurrent
drain, and entries already queued when WALK AWAY lands paint onto the wiped tombstone with
sound and a title flash), committed, then took the top item. `js/retention.js` now owns every
timer it arms: ONE `pending` Set behind `arm(fn, delay)` for the six one-shots
(`enterPhase7`'s 4s beat, `showLine`'s duration clear, the STAY whisper's 5s hide, the
`STAY_ETERNAL_MS` achievement timer, `init()`'s 800ms/1000ms boot timers), drained by
`clearAllTimers()` — which both endings already call BEFORE they wipe the page. Receipts are
per-node `{node, hide, fade}` records: every exit is `Surface.unmount` (three bare
`r.remove()` calls used to orphan the registration for `prune()`, on the one screen designed
to be left open indefinitely), the pair is cancelled through Surface's `onClose`, and the
fade record is the one-signature latch read BEFORE the tally. Cut both dead seams:
`confessionIntervalId` (declared, cleared, never assigned) and `showLine`'s `Narrator.show`
branch. `WHISPERS`/`GOODBYE_LINES`, `shouldTrigger()`, the `phase7*` keys and the `PHASE 7:`
log strings untouched.
**Verified:** `.coldframe/verify` GREEN in 273s RC=0. Playthrough OVERALL 288/288 (100.0%),
new Phase 8.92 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**.
Label `ENDGAME TIMER TEST` + all 8 assertion names checked against all 175 `pattern:` values
(**0 collisions**), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) **RULING recorded in CLAUDE.md: no Lifecycle subsystem here.** This module IS the
mode's owner — `walkAway()`/`stay()` call `Game.refreshMode()` and then `clearAllTimers()` in
the same synchronous turn, and nothing outside `enterPhase7`/`init` arms anything in the file.
A subsystem would be a second, later teardown of state the module has already torn down.
(2) The receipt latch is `rec.fade`, checked before `Game.setState` — the old handler billed
`phase7ReceiptsClicked` once per click on a receipt already fading. The achievement needs >=1
so nothing was un-earned, but the secret counter was inflatable by holding down a click.
(3) `_voices`/`_enterPhase7`/`_walkAway`/`_stay` stay ENUMERABLE — they predate the
non-enumerable house shape and the suite reads `_voices` as data; nothing pins
`Object.keys(Retention)`. The seven new timer hooks are non-enumerable.
(4) Still unswept in this shape: `js/pages.js` (queued), `js/popups.js` (queued),
`js/achievements.js` (queued this iteration), `js/buildings.js`, `js/handover.js`.

## 77 — 2026-08-30 — cut — js/pages.js has fourteen timers, none of them owned
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/plugin-popup.js`: six
bare timers the iter-33 subsystem never got — the INSTALL chain that narrates the aftermath
into a detached `ambient` node, the shared handle-less `dismiss()` fade, and four 8–60s
chains that all speak), committed, then took the top item. `js/pages.js` now owns every timer
a page arms: `armPage(overlay, fn, delay)` files the id against its overlay, `runCleanup`
drains the set on all three teardown paths, each body re-checks `isConnected` at fire time.
Swept the billing UPDATE/ADD CARD chains, the delete-card shake and the contact ticket. The
live one was the privacy hand-off: its 1000ms `showPrivacyWritingView` sat OUTSIDE the
`_cleanup` that armed it, so a page closed during the load crawl armed `privacyInterval` a
second later with its only clearer already spent — unkillable, and it ended by logging
`PRIVACY POLICY: Worker disconnected mid-sentence`. Both speaking bodies re-read
`Game.isTerminalPhase7()`; `closePage` returns false when already fading (three Back clicks,
one teardown). Adjacent fix in the same file: the billing card face did
`profile.displayName.toUpperCase()` and threw outright on a `userProfile` without that key —
which the suite's own state writes produce at line 6582, so the page had been dead for the
back half of every run.
**Verified:** `.coldframe/verify` GREEN in 277s RC=0. Playthrough OVERALL 288/288 (100.0%),
new Phase 8.93 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**.
Label `PAGE TIMER TEST` + all 8 assertion names checked against all 175 `pattern:` values
(no collisions — the page rows are `PROFILE PAGE:`/`BILLING PAGE`/`PRIVACY POLICY` etc.,
none bare).
**Result:** DONE
**Next:** (1) **RULING recorded in CLAUDE.md: no Lifecycle subsystem here** — every page is on
the `popup` layer that retention's `clearExcept` sweeps, and `runCleanup` owns everything the
module arms. (2) The first gate run was GREEN at 288/288 with FOUR of my own assertions red on
`Cannot read properties of undefined (reading 'toUpperCase')` — the manifest ceiling cannot see
a page that throws, because its log row was already satisfied earlier in the run. Read the
block output, not the exit code. (3) `Object.keys(Pages)` is not pinned by anything, but the
six new hooks are non-enumerable anyway (house shape). (4) Still unswept in this shape:
`js/popups.js` (queued), `js/achievements.js` (queued), `js/plugin-popup.js` (queued this
iteration), `js/buildings.js`, `js/handover.js`.

## 78 — 2026-08-30 — cut — js/popups.js: the ad chain that outlived the page
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/ui.js`: the button-chaos
restores are handle-less and `buttonChaosEffect` reads no mode at all, so the vanish branch can
leave the primary click button invisible, unclickable and `buttonChaosLocked` forever), committed,
then took the top item. `js/popups.js` now has ONE `popup-ads` Lifecycle subsystem
(activeIn:['active']). `showPopupAd` was the head of a self-rescheduling chain armed in three
places with no handle on any of them, so after WALK AWAY it kept waking every 2-5 minutes for the
life of the page; `armNextAd` is the one arming path, refuses once `Game.isQuiet()` and re-checks
at FIRE time. The CTA's 500ms/2000ms pair (the second narrates and dismisses) and the 300ms fade
are one `adTimers` record drained by Surface's `onClose`, `isConnected` re-checked at fire time;
the fade record is the one-dismissal-per-ad latch (three clicks used to stack three fades, three
`AD DISMISSED` tallies and three reschedules). Every exit is `Surface.unmount` — `dismissAd` tore
the node out with a bare `.remove()` inside a 300ms `setTimeout`, orphaning the registration for
the 90s prune. Adjacent fixes in the same file: a denied mount and the 120s cooldown now RE-ARM
instead of letting the chain die on whatever timer was pending, and the cookie gate's two bare
timers got owners (the suspend takes the `panicking` class off as well as the handle — the
traps.js iter-51 lesson).
**Verified:** `.coldframe/verify` GREEN in 305s RC=0. Playthrough OVERALL 288/288 (100.0%), new
Phase 8.94 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**. Label
`SPONSOR TIMER TEST` + all 8 assertion names checked against all 169 `pattern:` values (0
collisions), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) `Object.keys(Popups)` is now PINNED by assertion 8 to the eight public names — the
six new hooks are non-enumerable. (2) Assertion 4 reads `Surface._registry.has(node)` DIRECTLY
rather than `countLayer`, because `countLayer` prunes first and would reap the very orphan the
assertion exists to catch. Reuse that shape for any other ambient sweep. (3) `showPopupAd`'s
ENTRY is deliberately still ungated on mode — the item scoped the refusal to arming, the feature
pool's dispatcher is `activeIn:['active']`, and Surface denies in terminal; if a retention-mode
ad is ever observed from the pool, that is the seam. (4) Still unswept in this shape:
`js/achievements.js` (queued), `js/plugin-popup.js` (queued), `js/ui.js` (queued this iteration),
`js/buildings.js` and `js/handover.js` (2 bare narrator timers each, both already behind
`queueMessage`'s own quiet guard — low value).

## 79 — 2026-08-30 — cut — The achievement toast queue has no owner
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/mechanics.js`: the
nine sabotages have no mode guard anywhere — five self-arming chains cleared only by
`fixSabotage`, i.e. only by the player paying, so a sabotage live when WALK AWAY lands keeps
drifting and corrupting forever on the screen whose point is that it stopped, and
`startSabotageEffects()` re-arms all of them onto a reloaded tombstone), committed, then took
the top item. `js/achievements.js` — the only queue in the work drained by a timer chain
rather than by a surface — now has ONE per-toast `{node, hide, fade}` record and ONE
idempotent `dismissToast()` that clears the record BEFORE the teardown. The click handler used
to do a bare `toast.remove()` and drop `achievementShowing` without draining, leaving the
7000ms chain pending; any unlock inside that window made the chain's 500ms body fork a SECOND
concurrent drain against `achievementShowing === true`. New `achievements` Lifecycle subsystem
(activeIn:`['active','retention']` — the wall must keep UNLOCKING in retention, only the
surfacing stops) drains the queue, dismisses the live toast and clears `init()`'s 2000ms first
scan, so the entries already queued when the choice lands no longer paint onto the body
`walkAway()` just wiped. `canSurface()` derives directly from `Game.isTerminalPhase7()` rather
than caching a flag, so registration order cannot matter. The table, the ids,
`ACHIEVEMENT UNLOCKED:`, the `achievementUnlocked` payload and iter 3's single post-scan
`setState` untouched.
**Verified:** `.coldframe/verify` GREEN in 283s RC=0. Playthrough OVERALL 288/288 (100.0%),
new Phase 8.95 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**.
Label `WALL TIMER TEST` + all 8 assertion names checked against all 175 `pattern:` values
(**0 collisions**), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) **RULING recorded in CLAUDE.md: STAY is terminal too.** `deriveMode()` returns
`terminal` for both `walk_away` and `stay`, so the surfacing refusal covers the bare-dot screen
as well — it used to log `ACHIEVEMENT UNLOCKED:` AND paint a toast there, because
`checkAchievements`'s `onTombstone` only tests `walk_away`. I left the unlock-time log alone
(the item fenced it, and it is the documented contract); the SURFACE is what stopped.
(2) The click path now drains IMMEDIATELY instead of waiting out the orphaned 7000ms chain —
that ~7s gap between toasts was an artifact of the bug, not a design.
(3) `_toastPending()` deliberately counts `bootTimer` in the same total as the hide/fade pair;
there is only ever one toast, so no assertion needs them apart (contrast taxes.js iter 57).
(4) Still unswept in this shape: `js/plugin-popup.js` (queued), `js/ui.js` (queued),
`js/mechanics.js` sabotages (queued this iteration), `js/buildings.js`, `js/handover.js`.

## 80 — 2026-08-30 — cut — The plugin popup installs nothing and owns nothing
**Did:** NOW held 3 unblocked items, so refilled to 4 first (filed `js/game.js:635` — the
escrowed-click payout is a handle-less 10s `setTimeout` that mutates `state.eu`/`lifetimeEU`
directly and pays out onto the tombstone, with ui.js floating "+N EU RELEASED" onto the wiped
body and sounds.js playing the cue), committed, then took the top item. `js/plugin-popup.js`:
iter 33's subsystem owned 3 handles out of 14 timers; the other 6 now have owners. The INSTALL
chain (1500/3000ms + a nested 2000ms dismiss) is a PER-NODE `{install, fade}` record in
`liveNodes` — ambient windows coexist, so each prompt owns its own theatre — drained by
Surface's `onClose`, `isConnected` re-checked at fire time, and the aftermath line re-reads the
quiet guard before it speaks. The shared `dismiss()` fade is that record's handle and therefore
the missing one-dismissal-per-window latch (three clicks stacked three fades and three
`Surface.unmount` calls). The four chains that SPEAK — the 60s guilt modal, the 8s narrator
line, the modal's own 60s recheck, `detectAdBlocker`'s 15s thank-you — go through `armShame`
(refuses once `Game.isQuiet()`, re-checks at FIRE time, files with the `plugin-popup`
subsystem); `suspendModule` drains them, cancels the re-arm, stops the guilt and takes every
live window away IMMEDIATELY rather than stranding one at opacity 0 with a drained fade.
`PLUGIN_POPUPS`/`getOSPlugins`, the four log strings, the one-pending-`rearmTimer` rule and the
`_adBlocked` deny-list untouched.
**Verified:** `.coldframe/verify` GREEN in 288s RC=0. Playthrough OVERALL 288/288 (100.0%), new
Phase 8.96 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**. Label
`PLUGIN TIMER TEST` + all 8 assertion names checked against all 175 `pattern:` values (0
collisions), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) **RULING recorded in CLAUDE.md: `armAdBlockShame` stays ungated on mode.** Both
entry paths are already covered — features.js arms `detectAdBlocker` through its own
quiet-refusing `armBoot`, and `recheckAdBlocker` is now reached only from `armShame` — and
gating the arm itself would cost the `AD BLOCKER DETECTED:` manifest row, which Phase 8.36
reaches by calling `detectAdBlocker()` directly with `#frame` blanked. (2) First run of 8.96
was red on assertion 5 only: `openOne()` used `querySelector`, which hands back the FIRST
ambient prompt, so `a === b`. Any coexisting-window test must take
`querySelectorAll(...)[len-1]`. (3) `liveNodes` deliberately holds the ad-block MODAL too
(popup layer) as well as the ambient prompt — one teardown path for both, and the popup layer's
`clearExcept` fires the same `onClose`. (4) Still unswept in this shape: `js/ui.js` chaos
timers (queued), `js/mechanics.js` sabotages (queued), `js/game.js` escrow (queued this
iteration), `js/buildings.js`, `js/handover.js`.

## 81 — 2026-08-30 — cut — The click button's own sabotage has no owner and no mode guard
**Did:** `js/ui.js` had 21 timers and iter 72's `ui-narrator` owned two; the other nineteen were
bare and the live ones were all on the game's primary button. `buttonChaosEffect()` was gated on
`narratorPhase` alone — it read no mode at all — so the sabotage the panel ruled stops in Phase 7
kept firing on the retention screen, and its vanish branch took `buttonChaosLocked`, `opacity: 0`
and `pointerEvents: none` and handed the only restore to a handle-less ≤2000ms `setTimeout`, so a
teardown inside that window left the click button invisible, unclickable and locked for the life
of the page. ONE `chaosTimers` record under a new `ui-chaos` subsystem (activeIn:`['active']`)
owns all nineteen. **Two shapes, and the difference is the whole point:** `armRestore` puts
something back (a class, an inline style, an orphan node) so it ALWAYS arms and a suspend
**clears it and RUNS it** — the traps.js iter-51 lesson, and here the stranded node is the click
button; `armChaos` SPAWNS (the tax float, the dopamine-throttle float) so it refuses once
`Game.isQuiet()`, re-checks at fire time and a suspend drops it. `buttonChaosEffect`,
`forceButtonTeleport` and the dodge handler now read the mode. The `chaos` weight table, the
anti-auto-clicker teleport and its narrator line, `ui-narrator` and the seven public names
untouched.
**Verified:** `.coldframe/verify` GREEN in 298s RC=0. Playthrough OVERALL **288/288 (100.0%)**,
new Phase 8.97 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**.
Label `UI CHAOS TEST` + all 8 assertion names checked against all 175 `pattern:` values (**0
collisions**), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) First run was red on assertions 2 and 3 only, and the cause is a real finding now in
BACKLOG: `js/the-visit.js:186` rebuilds the scaffold with a NEW `<button id="click-button">`, so
after The Visit `document.getElementById('click-button')` and `UI`'s init-time `els.clickButton`
are different elements and every `els.*` handle is a detached orphan. The block reads
`UI._clickButton()` now — **any ui.js assertion must, or it is testing a different node than the
module paints.** (2) Counts in the block are DELTAS, not absolutes: wu wei ticks and escrow
release both float text through the same record, so only a synchronous span is quiet.
(3) `armRestore` deliberately arms even when quiet — a style already applied must always come
back off; the refusal belongs on the effect starter, not on the undo. (4) Still unswept in this
shape: `js/mechanics.js` sabotages (queued, now top of NOW), `js/game.js` escrow (queued),
`js/buildings.js`, `js/handover.js`.

## 82 — 2026-08-30 — cut — The sabotages never stop, and their restores are owned by nobody
**Did:** `js/mechanics.js` had no mode guard anywhere near the sabotage: the five self-arming
chains (`pixelDrift`/`textCorruption`/`fontChaos`/`zScramble`/`humDetune`) were cleared ONLY by
`fixSabotage` — i.e. by the player paying — the two nested restores (500ms `textContent`, 3000ms
`fontFamily`) and `applySabotage`'s 10000ms `sabotageFixAvailable` emit were owned by nobody, and
`state.sabotages` is a save key nothing clears on the phase change, so a sabotage live when the
ending landed kept drifting, corrupting, re-fonting and re-z-indexing forever — and
`restoreFromSave` re-armed the lot onto a reloaded retention screen. ONE `mechanics-sabotage`
subsystem (activeIn:`['active']`): suspend runs every `SABOTAGES[id].remove()` (each `stop*`
already undoes its own styles) then drains one timer record; resume puts back exactly what the
save still holds. **Two shapes:** `armSabRestore` always arms and a suspend clears it AND RUNS it;
`armSabotage` refuses once `Game.isQuiet()` and re-checks at fire time. `applySabotage` (public
export, so the guard is in the function) and `checkSabotageSchedule` refuse once quiet;
`restoreFromSave`'s branch widened from `isTerminalPhase7()` to `isQuiet()`. `clearAllSabotages()`
stays retention's harder entry point and delegates the teardown. Table, ids, `fixCost`,
`sabotageHistory`, the `sabotageFixAvailable` name and the iter-56 `EFFECT_CHAINS` fence untouched.
**Verified:** `.coldframe/verify` GREEN in 298s RC=0. Playthrough OVERALL **288/288 (100.0%)**,
new Phase 8.98 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**. Label
`SABOTAGE TIMER TEST` + all 8 assertion names checked against all 175 `pattern:` values (**0
collisions**), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) The item's premise was half-stale and worth knowing: `clearAllSabotages()` and the
`terminal()` guards in `init()` already existed (retention.js `quiesce()` calls the former at
Phase 7 entry), so the tombstone was mostly covered — **the uncovered screen was RETENTION**,
which is quiet but not terminal, and where the 120th-tick backstop happily applied NEW sabotages.
Check `isQuiet()` vs `isTerminalPhase7()` before believing a guard. (2) `resumeSabotages` is
called at module scope through `Lifecycle.register`, so the registration had to be moved down
beside `mechanics-effects` — the five interval `let`s are declared after the SABOTAGES table and a
register-time resume would have hit their TDZ. (3) NOW refilled to 4 (was 2): added the
`js/buildings.js`/`js/handover.js` sweep — the last two modules never audited in this shape — and
promoted the iter-81 `UI.cacheDom()` staleness finding out of BACKLOG.

## 83 — 2026-08-30 — cut — Escrowed EU pays out onto the tombstone
**Did:** `js/game.js`'s last bare timer. The Click Audit sabotage escrowed a click's EU behind a
handle-less 10000ms `setTimeout` that wrote `state.eu`/`state.lifetimeEU` straight onto the live
object and emitted `escrowRelease` — no `setState`, no owner — so ten seconds was long enough for
WALK AWAY to land inside it and js/ui.js floated `RELEASED: +N EU` onto the wiped body while
js/sounds.js played the release cue over the tombstone. ONE `escrowPending` Set owned by the
existing `core-chains` subsystem. **RULING (recorded in CLAUDE.md): a suspend SETTLES the
outstanding releases, it does not drop them** — the EU is the player's, earned by their click and
merely withheld, and confiscating it at the moment the game ends is the sabotage keeping the money
— and it settles **SILENTLY**: `settleEscrow(rec, announce)` writes through `Game.setState` read
at FIRE time, and `escrowRelease` fires only on the path the player actually watched, because the
float and the cue are not the ending's to say. `armEscrow` refuses on a tombstone and pays at once
instead; the 10s body re-checks `isTerminalPhase7()` and settles quietly if it slipped;
`settleEscrow` deletes the record BEFORE it pays, so a double suspend pays once. Also refilled NOW
to 4 (promoted the iter-26 music-player finding out of BACKLOG) in a separate commit.
**Verified:** `.coldframe/verify` GREEN in 289s RC=0. Playthrough OVERALL **288/288 (100.0%)**,
new Phase 8.99 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**. Label
`ESCROW SETTLE TEST` + all 8 assertion names checked against all 175 `pattern:` values (**0
collisions**), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) The whole 8.99 block is deliberately ONE synchronous turn with no `await` — the
master tick adds EU every second by this point in the run, so any exact-equality assertion on
`state.eu` that yields is a race. Keep it synchronous. (2) `ESCROW RELEASE:` (js/ui.js) is NOT a
manifest row, so the silent path costs no coverage. (3) `emit('escrowHeld')` is still ungated in
`click()` — sounds.js plays a cue off it — but a click cannot reach it on a tombstone (no button),
so it was left alone rather than widened past the item's fence. (4) Remaining unswept in this
shape: `js/buildings.js` and `js/handover.js` (now top of NOW).

## 84 — 2026-08-30 — cut — js/buildings.js and js/handover.js have never been swept
**Did:** Audited the last two unswept modules against the four shapes and fixed what was there.
Both came back CLEAN on three of them — buildings.js owns no DOM and no Surface mount at all,
handover.js mounts nothing, and every state write in both files already copied before merging
(`purchase`, `purchaseSynergy`, `sampleCPSHistory`, `tickGeneration`, `pushRecord`,
`sampleAttendance`, `handover()`'s patch). The finding was four bare `setTimeout`s of ONE shape,
all of which SPEAK: `checkMilestones`' 1500ms/2000ms narrator beats, and the ambient memory line
armed 9000ms off `returning` and 6000ms off `phaseChange` — no handle, no owner, no guard read
after the arm. `phaseChange` fires on the way INTO Phase 7 and nine seconds is long enough for the
ending to land inside the wait; the only thing keeping those lines off the tombstone was
`Narrator.queueMessage`'s own entry guard from iter 75, i.e. a second module's guard doing this
one's job. Both files now go through the arm-and-refuse shape (`armMilestone` / `armMemory`:
refuse once `Game.isQuiet()`, re-read at FIRE time, delete the record before the body runs) under
new `buildings-milestones` / `handover-memory` Lifecycle subsystems (activeIn:`['active']`)
registered in each `init()`, so a reload onto a tombstone registers already-suspended. **Nothing
is put back by either beat, so a suspend DROPS rather than RUNS** — the traps.js iter-51
distinction cuts the other way for a timer that only speaks. Price curve, 1.35× cap, concession
contract, `buildingsRetired`, the milestone tables, the `buildingMilestone` emit, the three
manifest log strings and the `axis` rule untouched. Also refilled NOW 3→4 in a separate commit.
**Verified:** `.coldframe/verify` GREEN in 289s RC=0. Playthrough OVERALL **288/288 (100.0%)**,
new Phase 8.100 block **8 passed / 0 failed**, `grep -c '[FAIL]'` = **0 for the entire run**.
Label `UNSWEPT MODULE TEST` + all 8 assertion names checked against all 175 `pattern:` values
(**0 collisions**), so the manifest ceiling is unchanged at 288.
**Result:** DONE
**Next:** (1) **Every module in the work is now on the timer/Lifecycle/`setState` contract.** The
sweep that ran from iter 21 to here is finished; there is no "still unswept in this shape" list
left to carry forward. (2) The block spies by reassigning `Narrator.queueMessage` and restoring
it in `finally` — that is the only way to observe a beat that is *supposed* to be silent, since
`queueMessage` itself refuses when quiet and would swallow the evidence either way. (3) Noted but
NOT fixed, because it is a design call and outside this item's fence: `Buildings.tickGeneration`
rides `core-tick`, which is activeIn `['active','retention']`, so the passive workforce keeps
earning on the retention screen where "the numbers stop". Worth a ruling from someone; it is not
a leak. (4) NOW is at 3 after this — the next iteration refills first.

## 85 — 2026-08-30 — cut — UI.cacheDom() runs once and The Visit replaces the nodes it cached
**Did:** RULED that ui.js re-caches rather than the Visit reusing the originals — it
cannot, `walkAway()` does `document.body.innerHTML = ''` (retention.js:368) and destroys
every node cached at `init()`. `js/the-visit.js` gained `announceRebuild()` emitting
`domRebuilt` after `mountScaffold()` and again after `Retention._enterPhase7()` (which
clones `#click-button` for hold-to-tend, so one emit is not enough); `cacheDom(refresh)`
refreshes off it and **never demotes a live handle to null** — the scaffold is a minimum,
and a null would throw at the unguarded sites like `clickEffect`'s
`els.clickButton.classList.add`. Found inside the item: re-pointing the handle newly let
`updateStats` overwrite Retention's `Hold` label every tick (safe until now only because
the handle was stale), so the button-label escalation is guarded on `chaosQuiet()`.
Recorded the ruling in CLAUDE.md under js/ui.js and js/the-visit.js.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 297s. OVERALL 289/289 (100.0%),
features 170/170, achievements 113/113 — identical to the iter-84 receipt. New Phase 8.101
block: 7/7 PASS.
**Result:** DONE
**Note:** the iteration landed in TWO commits, not one — something outside this session
committed `js/ui.js` + the QUEUE claim as `1a1b3a1` mid-iteration. It was unmerged and
local to `coldframe/cut`; rewriting a commit I did not author to tidy the count seemed
worse than recording it, so the rest (the-visit.js, the Phase 8.101 block, CLAUDE.md,
QUEUE, this entry) went in as a second commit. Both are the same unit of work.
**Next:** (1) The gate has emitted **3 `PAGE ERROR: Cannot read properties of null
(reading 'classList')`** on every run for at least two iterations (same three lines in the
iter-84 receipt), two inside Phase 8.94 and one just after — the suite passes because the
exit code is manifest coverage, not page errors. Filed to BACKLOG; needs a stack capture on
the `pageerror` handler. (2) `updateStats` writes `state.eu` back into `els.tickerEU` on the
next tick after `Retention.dimChrome()` blanked every `.ticker-val` to an em-dash, so
"Numbers stop" is already broken in ORDINARY Phase 7 — that handle was never stale. Filed
to BACKLOG; it is Retention's chrome contract, not the cache, and wants its own ruling.

## 86 — 2026-08-30 — cut — The music player has no way in
**Did:** RULED it is a GIFT, not a dispatch, and wired it. `Media.showMusicPlayer()` had no
feature-pool entry and no in-game caller at all — the sealed suite was the only thing that had
ever opened it, so three real public-domain recordings the file's own fine print calls "perhaps
the most genuine thing in this entire program" were unreachable by a player. It does NOT become
a pool entry: a 1-in-43 weighted coin flip beside the mortality calculator and the ad-block
shakedown is just another dispatch. `offerMusicGift()` (js/features.js, the reward section) gives
it ONCE per save (`state.musicGiftGiven`, new in `defaultState()`) on a compound `Gates.all`
portrait — `phase(DEPENDENCE)` AND `sessions(2)` AND `calmClickStreak >= 100`: past the warm
corporate opening, having come back at least once, and having clicked a hundred times without one
rapid burst. Present, and not frantic. It **DEFERS rather than spends itself** on `isQuiet()`, a
busy `popup` layer (the layer is EXCLUSIVE — the gift must never evict what the player opened, the
synchronicity ruling of iter 59) or a denied mount; the flag is written only after
`showMusicPlayer()` returns true. `MUSIC PLAYER:`, `Media`'s Surface/`onClose` contract, the
`musicAudio` one-track rule and the `media` subsystem untouched. Ruling recorded in CLAUDE.md
under js/media.js.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 314s. OVERALL **289/289 (100.0%)** — unchanged
from the iter-85 receipt, so the manifest ceiling did not move. New Phase 8.102 block: **8/8
PASS**. Label `MUSIC GIFT TEST` + all 8 assertion names checked against all 170 `pattern:` values
(**0 collisions**). `grep -c "PAGE ERROR"` = **3**, the same three carried since iter 84.
**Result:** DONE
**Next:** (1) The 8.102 block leaves `musicGiftGiven: true` on purpose in its `finally` — the gate
inputs go back to their real values, and if the live run happens to satisfy the portrait a stray
click would otherwise drop a modal into Phase 9. (2) Found and filed to BACKLOG, not fixed
(different subsystem, wants its own commit): `Game.on('currencyConverted', …)` in the reward
section is bound to an event nothing emits any more — the 5-tier exchange was cut — so
`FIRST CONVERSION REWARD` is dead code. (3) `Features.getPoolState().pool` is the honest way to
assert "no pool entry dispatches X"; `dispatchFeature.toString()` is not, the table is a separate
const.

## 87 — 2026-08-30 — cut — Three timer-driven popups evict whatever the player is reading
**Did:** RULED per module and recorded each ruling in CLAUDE.md. All three now ask
`popupLayerBusy()` (`Surface.countLayer('popup') > 0`, prunes first — the synchronicity
shape of iter 59) before mounting on the EXCLUSIVE `popup` layer, and the interesting part
is what waiting COSTS. **Daily ration** (`js/traps.js`, 2s after boot): defers
indefinitely on a 10s retry, one pending at a time, owned by the `traps` subsystem — the
day is not spent because `lastDailyBonus` is written inside the mount path, so a deferral
is free and it is still owed tomorrow. **Ad-block guilt modal** (`js/plugin-popup.js`, 60s
+ the "I'LL DISABLE IT" recheck): re-arms at its own 60s cadence through `armShame`, one
pending `modalRetry` — waiting is MORE in character here, not less, because the nag's own
voice is "we respect our right to never stop reminding you," and a modal that silently
destroys the window someone opened reads as a bug, not as persistence. **FOMO guilt trip**
(`js/fomo.js`, 3s after `returning`): retries every 3s against a `LOAD_DELAY_MS +
WAIT_MAX_MS` (60s) deadline and then DROPS the absence unbilled — it is the one bill in the
work that is about a moment, and "while you were gone" stops being true ten minutes into
playing. The 30-minute ad nag turned out never to be a mount at all (a narrator line);
untouched.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 376s. OVERALL **289/289 (100.0%)** —
unchanged from the iter-86 receipt. New Phase 8.103 block: **8/8 PASS**. Label
`POPUP WAIT TEST` + all 8 assertion names checked against all 176 `pattern:` values
(**0 collisions**). `grep -c "PAGE ERROR"` = **3**, the same three carried since iter 84.
**Result:** DONE
**Next:** (1) `Fomo._setWaitMax(-100)` rather than `0` in assertion 8 is deliberate — at
exactly 0 the deadline lands on the same millisecond the 3s timer fires and the branch is a
coin flip. Anything that re-tightens that constant re-arms the flake. (2) The three
`PAGE ERROR: Cannot read properties of null (reading 'classList')` are still there, still
unattributed, still filed to BACKLOG since iter 85; three iterations now. Worth a stack
capture on the `pageerror` handler soon — the gate's exit code is manifest coverage, so
these are invisible to it by construction.

## 88 — 2026-08-30 — cut — The Calibration Check tallies people for ignoring what it never showed
**Did:** RULED (recorded in CLAUDE.md under js/attention.js): the 15s window is 15s of BEING
SEEN, and `calibrationIgnored` — the number Phase 7 reads back as retroactive consent — may only
count a question the player was actually asked. The one `setTimeout(expireCheck)` ran the clock
down wherever the dialog happened to be: scrolled past inside `#buildings-panel`, in a tab pane
the player had switched away from, in a backgrounded browser tab. It is a 250ms poll now
(`checkTick`, with a test-only `forceDt`); `checkVisible()` reads `isConnected` +
`document.hidden` + `offsetParent` + the viewport rect and the countdown only moves while that
holds. **`expireCheck()` is deliberately untouched and still tallies unconditionally** — the
visibility rule lives in what decides to CALL it, which is also what keeps the sealed 8.22 / A11Y
blocks that drive `_expireCheck()` directly honest. Its opposite number `withdrawCheck()` ends a
check unseen for `CHECK_ABANDON_MS` (60s) in silence: no tally, no log, no emit; the cooldown
brings the next one back when they are looking at the panel. Also shipped, all three named in the
item: a visible `.calibration-countdown` in the head (`aria-hidden` — the reflex clock is not
read out loud), an `aria-live="polite"`/`aria-atomic` container **inserted EMPTY and populated a
beat later**, because a live region only announces mutations that happen while it is already in
the document, and `scrollIntoView({block:'nearest'})` — instant, not smooth, because a check can
open while someone is reading. `extendCheckWindow` adds to remaining time rather than to a
deadline, so [A11Y-4]'s +30s now shows on the countdown.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 342s. OVERALL **289/289 (100.0%)** — unchanged
from the iter-87 receipt, so the manifest ceiling did not move. New Phase 8.104 block: **8/8
PASS** (`15S -> 10S` on the countdown, `40S` after the assistive extension). Label
`CALIBRATION SEEN TEST` + all 8 assertion names checked against all 176 `pattern:` values
(**0 collisions**). `grep -c "PAGE ERROR"` = **3**, the same three carried since iter 84.
**Result:** DONE
**Next:** (1) The item's claim that the host-missing path "still increments `calibrationIgnored`"
was already false — `openCheck()` returns before the node exists and tallies nothing; the real
hole was the window running down on a rendered-but-unseen check, which is what got fixed. (2)
`_checkTick(forceDt)` is the only way to test any of this: the poll is wall clock and the suite
cannot wait out a 15s window, let alone 60s of abandonment. (3) Assertion 4 stubs
`document.hidden` with a configurable own property and `delete`s it to fall back to the prototype
getter — do not switch it to a writable value, `document.hidden` has no setter. (4) The block
does no `await` between assertions on purpose: the real 250ms interval is live the whole time and
any yield would let it move the numbers the assertions read.

## 89 — 2026-08-30 — cut — The pricing banner and the cards quote different surcharges
**Did:** RULED (recorded in CLAUDE.md under js/ui.js): the honest number is the one that leaves
the balance, so the strip quotes what the CARDS quote. `pricingBannerSig()` read
`Attention.getSurchargePct()` — the raw ceiling T climbs toward — while the cards read
`q.surcharge`, delta-capped per tier at 1.35x the last unit charged and floored to whole EU, so
at full tolerance the banner said +56% eight lines above twelve cards all saying +35%. The sig is
now computed from the same `priceQuote(id, buyAmount)` calls the cards render from;
`refreshBuildingAffordability` collects its per-tick quotes into a map and hands it to
`pricingBannerSig(quotes)`, so within a tick the two cannot drift. Each tier ramps its own cap
independently, so the sig became `surcharge:LO-HI` and the strip states a BAND rather than
picking a winner, collapsing to one number when the tiers agree. `Attention.getSurchargePct()`,
`getPricingReport()`, `renderPriceBlock` and the freeze banner are untouched.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 292s. OVERALL **289/289 (100.0%)** — unchanged
from the iter-88 receipt, so the manifest ceiling did not move. New Phase 8.105 block: **8/8
PASS**. Label `PRICING BANNER TEST` + all 8 assertion names checked against all 176 `pattern:`
values (**0 collisions**). `grep -c "PAGE ERROR"` = **3**, the same three carried since iter 84.
**Result:** DONE
**Next:** (1) The floor-to-whole-EU step widens the band beyond what the factor alone predicts: a
fresh intern is 10 EU listed / 16 EU charged = **+60%**, not the +56% `getSurchargePct()` reports.
That is real money and the strip reports it; the assertion that the band collapses had to be run
deep into the curve (60 of every tier) where flooring stops mattering. (2) Two of my own
assertions were wrong before the code was — the collapse test first assumed all-tiers-at-ceiling
gives one number (it gives 56–60 on a fresh ladder), then tripped on `!/ to /` matching the
banner's own prose, "Rates on this page are personalized **to** you". Read the `<strong>`, not the
sentence. (3) Not fixed, still open at the top of NOW and directly adjacent: `formatNumber`
renders one decimal above 1000, so under ~8% surcharge the struck-through standard and the charged
price render as the SAME STRING. That is the other half of "the comparison the mechanic exists to
show" and it wants its own commit.

## 90 — 2026-08-30 — cut — The struck-through price and the charged price render as one string
**Did:** RULED (recorded in CLAUDE.md under js/ui.js): the pair widens together until it
separates. `Game.formatNumber` gives one decimal above 1000, so for any surcharge under ~8%
the listed price and the price charged printed identically — `1.2K` struck through beside
`1.2K` — which is the whole early ramp and the entire pity-valve decay tail showing the one
mechanic the player is meant to READ as a formatting glitch. `fmtPricePair(standard, your)`
formats both and, while they match, re-formats BOTH at 1, 2 then 3 decimals
(`PRICE_MAX_DECIMALS`); both, because two prices are only comparable at a glance at the same
shape, and it stops at the default when the default already shows the gap (`1.2K / 1.5K` is
untouched). `formatNumber` took an **optional** second argument `decimals` — omitted, output
is byte-identical for every existing caller; passed, trailing zeros are KEPT (`1.20K`), same
shape reason. Under 1000 the formatter is already exact and is not decorated.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 318s. OVERALL **289/289 (100.0%)** —
unchanged from the iter-89 receipt, so the manifest ceiling did not move. New Phase 8.106
block: **8/8 PASS**. Label `PRICE PRECISION TEST` + all 8 assertion names checked against all
176 `pattern:` values (**0 collisions**). `grep -c "PAGE ERROR"` = **3**, the same three
carried since iter 84.
**Result:** DONE
**Next:** (1) Assertion 1 pins the legacy shape as an exact joined string including `f(-1500)`
— the negative branch recurses and had to forward the new argument or the sign path would
have silently dropped the precision. (2) `renderPriceBlock` is now hooked
(`UI._renderPriceBlock`, non-enumerable) so a card's markup can be asserted without seeding a
tolerance state; that is cheaper than driving the real ladder and it is the honest unit here,
since the collapse is a property of two numbers. (3) The same collapse exists anywhere else
two near numbers are printed side by side — the Concessions quota/fee lines and the
handover Tenure grant are the candidates, unaudited. Filed to BACKLOG.

## 91 — 2026-08-30 — cut — De-flake the gate: the suspend that armed a timer behind its own drain
**Did:** Evidence first — 7 recorded gate logs hold exactly ONE distinct failure, in 6 of them:
Phase 8.97 assertion 3, `a suspend mid-vanish gives the button back`, reporting
`locked=false armed=1 opacity=1 pe=`. Not flake, a persistent red the gate could not see (the
suite exits on manifest coverage, not on assertions). Cause: `suspendChaos()` in js/ui.js cleared
`chaosTimers` and THEN ran the undos, and the vanish restore calls `forceButtonTeleport()` at
narratorPhase >= 5, which arms a fresh 3000ms restore into the set the suspend had just drained —
so a suspend both RELOCATED the primary click button on its way out of active mode and leaked one
owned timer. Fix, recorded in CLAUDE.md under js/ui.js: `armRestore` bodies are handed
`fromSuspend` (true only when the suspend runs them early, false when the clock does); the vanish
restore gives the button back but does not teleport it on that path; and `suspendChaos` re-drains
up to 5 passes so anything an undo files still dies with the mode. The comment at the vanish site
had claimed `forceButtonTeleport` "stands down of its own accord once quiet" — it does, but a
suspend is not always quiet at the moment the undo runs, and a restore must not start something
new regardless.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 299s. `grep -c FAIL` on the full run = **0**
(was 6 occurrences of that one assertion). OVERALL **289/289 (100.0%)** — unchanged, the manifest
ceiling did not move. Phase 8.97 assertion 3 now `[PASS]`. `grep -c "PAGE ERROR"` = **3**, the
same three carried since iter 84.
**Result:** DONE
**Next:** (1) The reason this survived six accepted iterations is filed to BACKLOG and is the
real finding: `test-playthrough.js:19589` sets `exitCode = totalPct >= 85 ? 0 : 1`, so a `fail()`
in any Phase 8.x block prints red and exits 0. Making assertions gate-fatal is the obvious
follow-up and is deliberately NOT done here — the loop's doctrine is that a flaky gate is worse
than a slow one, so prove the assertion set stable over N runs FIRST, then flip it. (2) One green
run is not proof of no residual flake; it is proof that the only failure the logs actually
recorded is gone. The other three named in the item (stock-market overlay, synergy-pill, desk
balance) did not recur in any of the 7 logs. (3) `suspendChaos`'s 5-pass bound is a guard, not a
budget: if a restore ever needs more than one pass to settle, that restore is wrong.

## 9 — 2026-08-30 — cut — Body text is failing contrast, including the writing
**Did:** Measured first, with a Playwright walk of every visible text node against its
nearest opaque ancestor background: **358 of 484 below WCAG AA**, `.building-flavor` at
2.16:1. RULED (recorded in CLAUDE.md under css/style.css): the TOKENS lift, the type size
does not change. `--text-muted` #4a4a5e→**#848498** (1.99→4.69 worst case),
`--text-secondary` #7a7a8e→**#9c9cb0**; the muted<secondary<primary ladder is now pinned by
assertion, since lifting muted is only safe while the three tiers stay distinguishable. The
accents keep their dark value for borders and fills and grow a **text twin** —
`--accent-blue-text` #7d9bc6 / `--accent-red-text` #d07575 / `--accent-green-text` #6cae6c —
taken by 86 `color:` declarations in the stylesheet and 22 inline ones across nine js/
modules, so `color: var(--accent-blue)` (3.86:1, the whole `.tab-button.active` finding) is
now a bug the suite catches. Three shapes the naive token lift does not reach, all fixed:
the **inverted chips** (13 rules with a dark `--bg-primary` label on a dark accent FILL —
`.building-count` was 2.92:1) take the twin as their BACKGROUND, keeping the look; Phase 6
drains `--accent-blue` to grey so it overrides the twin in the same breath; and
`.foreign-ad-content`, the one LIGHT surface in the work, re-points the tokens locally and
declares its own `color:`, because lifting them for a near-black page made cream WORSE and a
descendant with no colour inherits body's COMPUTED colour, not the card's `var()`.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 294s. Live walk **524 visible text nodes,
0 below threshold** (was 358/484), run twice — default palette and Phase 6. New Phase 8.107:
**9/9 PASS**. `grep -c FAIL` on the full run = **0**. OVERALL **289/289 (100.0%)**, unchanged
— the manifest ceiling did not move. Label `CONTRAST TEST` + all 9 assertion names checked
against all 176 `pattern:` values (**0 collisions**). `grep -c "PAGE ERROR"` = **3**, the same
three carried since iter 84.
**Result:** DONE
**Next:** (1) The first pass looked green at 0/484 and was not — `.building-count` only
exists once a building is HIRED, so the live walk cannot be trusted to find the next inverted
chip. That is why assertion 6 is a STATIC scan of the stylesheet for any rule pairing a
raw-accent background with a `color: var(--bg-*)`, and why the regression guard fetches every
`<script src>` rather than just style.css. (2) The threshold is size-aware (3:1 at ≥24px, or
≥18.66px bold) or the 64px emoji in the ads read as failures. (3) Two follow-ups filed to
BACKLOG: Phase 7 / the eleven pages / the Archive were never in a scan and need a ruling on
what is decorative first, and `--accent-yellow` is used in js/ads.js and defined nowhere, so
that declaration is invalid and silently inherits.

## 10 — 2026-08-30 — cut — Concessions cannot be signed from a keyboard
**Did:** Queue hygiene first: the top three NOW items (`Surface.prune()` swallows `onClose`,
audit js/gacha.js, audit js/battlepass.js) were stale duplicates of entries already in DONE at
QUEUE.md:1143/1127/1108 — shipped by the previous loop's iters 35/36/37 and confirmed still in
the code — so they were removed without re-doing them, leaving NOW at 7 unblocked. Then the
claimed item: `.synergy-item` was a bare `div` with a click listener, no role, no tabindex, no
keydown, so signing a concession — the one cost in the work that is never refunded — was
mouse-only; and `.synergy-status` advertised `role="button"`/`tabindex="0"` with **no handler
behind either**, a control that takes focus, announces itself as a button, does nothing, and
still feeds `keyActivations` in js/attention.js. Both take Enter and Space now
(`isActivationKey`, `preventDefault` so Space does not scroll); the header carries
`aria-expanded` + `aria-controls` and the group grew the `syn-group-<id>` it points at; only an
AVAILABLE row takes `role`/`tabindex`, so locked and signed rows stay out of the tab order; every
row carries `data-sid`. The load-bearing half is focus: `renderBuildings()` rebuilds the whole
list, so every activation destroyed the focused node and dumped a keyboard player on `<body>` —
`refocus()` restores the equivalent `.synergy-status`, and signing falls back to the card's own
header because the row it was on no longer exists. `:focus-visible` rings added in css/style.css
at `--accent-blue-text`; the UA default ring is unfindable on this page.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 300s. New Phase 8.108: **8/8 PASS**.
`grep -c FAIL` on the full run = **0**. OVERALL **289/289 (100.0%)**, unchanged — the manifest
ceiling did not move. Label `CONCESSION KEYBOARD TEST` + all 8 assertion names checked against
all 176 `pattern:` values, and the emitted log lines checked against every pattern as a substring
(**0 collisions** both ways). `grep -c "PAGE ERROR"` = **3**, the same three carried since iter 84.
**Result:** DONE
**Next:** (1) The stale-duplicate finding is worth a habit: NOW items promoted by a refill are
not cross-checked against DONE, and three of them survived a full loop restart. A refill should
grep DONE for the item's title before promoting it. (2) `js/attention.js` needs no change — a
genuine keyboard activation SHOULD pin `T` to 0 under [A11Y-1]; the bug was that the control did
nothing, not that it signalled. (3) Adjacent and NOT done: the `.building-item` card itself is
still a plain div whose click toggles the group, so a mouse user can toggle by clicking anywhere
on the card while a keyboard user must land on the header — that is fine, but nothing else in the
buildings panel was audited for tab order, and the `.buy-amt-btn` / `.range-btn` toggles are real
buttons and were not checked for `aria-pressed`. Filed nowhere; it is a different item.

## 11 — 2026-08-30 — cut — Handover's succession ritual is delivered by a native confirm()
**Did:** Replaced the OS `confirm()` behind HAND OVER with a `popup`-layer window on the house
Surface contract — bails on a denied mount before a listener, ONE module-level fade record
cancelled through `onClose` that doubles as the one-dismissal-per-ritual latch, every exit via
`Surface.unmount`, PROCEED gated by a `sealed` latch and calling `handover()` only after the
window is really gone so the repaint it provokes cannot land behind a fading modal, NOT YET
taking the opening focus and Escape declining. No Lifecycle subsystem (leaderboard/mortality/TOS
precedent). The native dialog also BLOCKED the main thread, so the master tick, the narrator
queue and every Lifecycle timer stopped dead behind it — that is gone with it. Second half: the
pane answered `stateChange` (≥1Hz, the attendance sampler) with an unconditional `innerHTML`
blow-away on a 900ms throttle, destroying the focused button and any selected text about once a
second on the one screen made of prose. RULED (recorded in CLAUDE.md): the repaint is IDEMPOTENT
and never steals focus — `paintPane` builds the markup FIRST and compares (identical markup
writes nothing: no DOM churn, no listener rebind, no focus loss, which is most ticks), a live
non-collapsed selection inside the pane DEFERS the write, and a write that does happen restores
focus by stable key (`#btn-handover` / `[data-standing]`, the iter-10 `refocus()` shape).
Comparing the rendered string beats a hand-built signature because a signature can drift from the
content it stands for; `lastPaneEl` is checked too, since the-visit.js rebuilds the page. New
`.handover-confirm-*` CSS reuses `.feature-modal`/`.feature-content` and takes only text twins.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 299s. New Phase 8.109: **12/12 PASS**.
`grep -c FAIL` on the full run = **0**. OVERALL **289/289 (100.0%)**, unchanged — the manifest
ceiling did not move. Label `HANDOVER RITUAL TEST` + all 12 assertion names + their emitted log
lines checked against all 176 `pattern:` values (**0 collisions**). `grep -c "PAGE ERROR"` = **3**,
the same three carried since iter 84.
**Result:** DONE
**Next:** (1) The first gate run came back with one FAIL and it was mine, in a place worth
knowing: `no-raw-accent-as-text` (Phase 8.107) is a plain regex over each source's TEXT, so a CSS
**comment** that quoted the forbidden declaration verbatim failed the check. Reworded the comment
— that is the right fix for the instance — and filed "strip comments before matching" to BACKLOG,
because editing an assertion to make prose pass wants its own commit and its own argument.
(2) The 900ms throttle in the `stateChange` handler was left alone: with an idempotent paint it
now costs one string build per tick and bounds nothing that matters. (3) `Handover._resetPaint()`
exists for the suite and for anything that replaces the pane node out of band — if a future
caller swaps `#handover-pane`'s contents without going through `render()`, the cache is stale and
that hook is the answer.

## 12 — 2026-08-30 — cut — The `cookie_clicker` achievement is permanently unearnable
**Did:** `js/achievements.js:153` gated on `s._cookieAccepted`; the ACCEPT handler writes
`cookieAccepted`, no underscore (`js/popups.js:92`). Two names, one of them fictional, so nobody
who has ever accepted the cookie could earn it. It was unearnable by CONSTRUCTION rather than by
accident — `save()` (js/game.js:460) refuses any key starting with `_`, so even a writer would not
have survived a reload. The check reads the real key now, and `cookieAccepted: false` is declared
in `defaultState()` so the achievement depends on a schema key rather than one `setState` invents.
The suite was concealing the bug: the achievement sweep's setup set `_cookieAccepted` itself, so
the row read PASS while the game could never produce it — that setup now writes the real key.
Checked the whole wall for the same shape: `_scorchedEarth` is the only other `_`-gated check and
it is legitimate (startSession rebuilds it from localStorage every boot), so it is allow-listed
rather than changed.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 304s. New Phase 8.110: **8/8 PASS**.
`grep -c FAIL` on the full run = **0**. OVERALL **289/289 (100.0%)**, unchanged. Label
`CONSENT ACHIEVEMENT TEST` + all 8 assertion names checked as substrings against all 176
`pattern:` values — **0 collisions**. `grep -c "PAGE ERROR"` = **3**, the same three carried since
iter 84. `cookie_clicker` now shows `[PASS]` off the key the game writes, and the run logs a real
`ACHIEVEMENT UNLOCKED: Cookie Acceptance` from a genuine `#cookie-accept` click.
**Result:** DONE
**Next:** (1) Assertion 5 is the durable half — it walks every `Achievements.getAll()` entry's
`check.toString()` for `_`-prefixed reads and fails on any that is not allow-listed, so the next
achievement written against a phantom key fails the gate instead of shipping green for months.
(2) The general lesson is about the SUITE, not the game: a manifest row whose setup writes the key
the check reads will pass no matter how wrong the key is. Any achievement whose setup mirrors its
check verbatim is proving nothing — worth a sweep of the other 117 setups for the same shape, but
that is a different item and a big one. (3) `test-invariants.js` is sealed and stayed untouched;
this went in as a Phase 8.x block in the playthrough suite.

## 13 — 2026-08-30 — cut — Retune narrator cadence for the 30-line pool
**Did:** The pools were cut 181 → 30 and no picker anywhere remembered its last line, so at
pool size 2 (Phase 6's idle voice) a back-to-back repeat was a coin flip. RULED (recorded in
CLAUDE.md): the guard **DAMPS** the last pick rather than **EXCLUDING** it — exclusion at pool
size 2 is strict alternation and throws the authored weights away; Phase 6's idle is
deliberately 77% `"..."` and alternation would flatten it to 50%. Last-served line's weight ×
`REPEAT_DAMPING` 0.35 in `selectMessage` (keyed `phase:trigger`) and `getVeilMessage` (keyed
`veil:phase`), and a shared `pickDamped(pool, key)` over `TRAUMA_DUMPS` and `BRAINROT` in
transmissions.js. Memory is module-local, per session: never state, never saved, never emitted.
Cadence: the idle emitter went 30s/60s → **45s/135s** (`IDLE_FIRST_MS`/`IDLE_SECOND_MS`, with
the emitted `duration` derived from them instead of restated — the second beat must stay ≥ 60
because js/mechanics.js gates its browser notification on `data.duration >= 60`), and the idle
dispatch rates `0.3`/`0.15` → `IDLE_TRAUMA_CHANCE` 0.15 / `IDLE_BRAINROT_CHANCE` 0.08.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 298s. New Phase 8.111: **9/9 PASS**.
Measured in the gate: Phase 6 idle back-to-back repeats **64% → 39.6%**, and the dominant line
still keeps **66.6%** of the voice (alternation would be 50%); transmissions picker 50% → 26.7%
at pool size 2; trauma dumps 6.3% → 2.3%; veil 50% → 26.7%. `grep -c FAIL` on the full run =
**0**. OVERALL **289/289 (100.0%)**, unchanged. Label `NARRATOR CADENCE TEST` + all assertion
names checked against all 176 `pattern:` values — **0 collisions**. `grep -c "PAGE ERROR"` =
**3**, the same three carried since iter 84. (CLAUDE.md / QUEUE.md / JOURNAL.md were edited
after the run; the gate reads no markdown.)
**Result:** DONE
**Next:** (1) Assertion 9 reads `IDLE_FIRST_MS`/`IDLE_SECOND_MS` off js/game.js source rather
than waiting 135s for the real chain — if the constants are ever renamed the assertion fails
loudly rather than silently passing. (2) The next NOW item's line reference was stale after
this diff and was corrected in place: the three direct `narratorMessage` emits are now
js/transmissions.js:519/534/549. (3) NOW is down to 3 items — the next iteration should refill
before claiming.

## 14 — 2026-08-30 — cut — Transmissions bypass the narrator queue and stomp lines mid-type
**Did:** NOW was at 3, so it was refilled to 5 from BACKLOG first (`--accent-yellow`, the dead
`currencyConverted` listener) in its own commit. Then: js/transmissions.js said all three of its
lines by emitting `narratorMessage` DIRECTLY — the narrator's OUTPUT side — skipping
`queueMessage`'s spacing, its `MAX_QUEUE_SIZE` and its quiet guard. js/ui.js types a line one
char every 30ms and clears the running typewriter on the next line, and the idle trauma dump
rides the SAME `idle` event the idle line does, so the dump overwrote it mid-word. One `speak()`
helper now; the payload is byte-identical because `processQueue` already forwarded
`source`/`glitch`/`isTransmission`/`isMilestone` (only `phase` differs, and the queue's LIVE read
is the truer one). Adjacent and inside the same claim: the phaseChange dump's 5s wait was a bare
handle-less `setTimeout` with no guard read after the arm, and `phaseChange` fires on the way INTO
Phase 7 — it is `armPhaseDump()` now (refuses once `Game.isQuiet()`, re-reads at fire time, drops
its own record first, one pending at a time), drained by the module's existing `transmissions`
Lifecycle suspend.
**Verified:** `.coldframe/verify` → rc=0, GREEN. New Phase 8.112: **9/9 PASS**. `grep -c FAIL` on
the full run = **0** (the first run had 1 — see Next). OVERALL **289/289 (100.0%)**, unchanged.
`grep -c "PAGE ERROR"` = **3**, the same three carried since iter 84. Label
`TRANSMISSION ROUTING TEST` + all 11 assertion names checked as substrings against all 176
`pattern:` values — **0 collisions**.
**Result:** DONE
**Next:** (1) The first gate run was red on assertion 9 with `directEmits=1` — the scan counts
`Game.emit('narratorMessage'` in js/transmissions.js and my own ruling COMMENT quotes the
forbidden call verbatim. That is exactly the BACKLOG item "the static contrast scan reads comments
as declarations", found independently in a second scanner. Assertion 9 strips whole-line `//`
comments before matching (leading-`//` only, so a real declaration can never hide behind it); the
CSS scan still has the bug and the backlog entry stands. **Any new source-text assertion in this
repo should strip comments from the start.** (2) Assertion 9 is the durable half: the runtime
assertions all pass against a re-introduced direct emit, only the source scan catches it.
(3) `Lifecycle.register()` calls `sync()` immediately but `running` starts false, so a suspend can
never fire during module eval — a `let` declared below the register block is not a TDZ hazard.
Checked because the new `dumpTimer` is exactly that shape.

## 15 — 2026-08-30 — cut — CLAUDE.md drift
**Did:** Corrected eight drifted counts in the guide and then made the guide checkable.
Fixed: sabotages 9 → **8** (the flashbang is settings-page.js's dark-mode answer, not a
sabotage); chaos events 6 → **7** (`invertedControls` was never listed; `joeRogan` was written
up as "Jim Cramer"); "69 dynamic Surface sites" → **44** `Surface.mount` call sites + **3**
static `Surface.show` toggles (reward / shop / the Calibration Check); transmissions "11 voiced
models" → **9**, twice; chatbot "three agents" → **four**; page chrome "eleven pages" →
**thirteen overlays**; the suite line 291/291 (167+118+6) "0 page errors" → **289/289
(170+113+6), 3 known page errors**; "175 `pattern:` values" → **176**; the narrator entry
claimed ITS pools were cut 181→30 — that is the transmissions number, narrator holds 306 lines
(223 attributed, 10 voices); the features.js extraction roster gained taxes.js / existential.js /
slider-challenge.js and the "Virtual Currency … Exchange" sentence was rejoined. Two queued
claims were checked and REJECTED as stale: js/sounds.js is in the map (line 1631) and the
Democracy Feed does have six zones including propaganda. Durable half: **Phase 8.113
`GUIDE DRIFT TEST`** — 14 node-side assertions that count the source and compare it to the
number the guide states, with a missing claim counting as a failure (rewording a sentence away
is how a count stops being checked).
**Verified:** `.coldframe/verify` → rc=0, GREEN in 298s. Phase 8.113: **14/14 PASS**.
`grep -c FAIL` on the full run = **0**. OVERALL **289/289 (100.0%)** — features 170/170,
achievements 113/113, popups 6/6, unchanged. `grep -c "PAGE ERROR"` = **3**, the same three
carried since iter 84. Label `GUIDE DRIFT TEST` + all 14 assertion names checked as substrings
against all 176 `pattern:` values — **0 collisions**. (CLAUDE.md was re-verified after the
prose note was added, since the gate now reads it.)
**Result:** DONE
**Next:** (1) The dry run caught two of my own errors before the gate did, both worth knowing.
`Surface.mount(` appears 53 times outside surface.js but only **44** are call sites — nine are
comment mentions, so a raw grep overstates every "how many sites" claim in this repo by ~20%.
And the `pattern:` count scanned the whole suite file, which includes the scanner's own
`/pattern:/g` literal, inflating its answer by two: it counts inside FEATURE_MANIFEST and
POPUP_CATEGORIES only now. **Any source-text assertion here should strip comments AND avoid
scanning itself.** (2) The BACKLOG item "the static contrast scan reads comments as
declarations" is the third instance of the comment-stripping bug; it still stands.
(3) Only NUMBERS are pinned. Prose claims ("the pools were cut from 181 to 30") drifted for
months and no assertion can catch that shape — the narrator one was found by reading.

## 16 — 2026-08-30 — cut — ~62 lines of orphaned CSS + one orphaned state key
**Did:** Deleted 73 lines from `css/style.css` (8,108 → 8,035): the cut exchange's
`.conversion-panel`/`.conversion-row`/`.conversion-rate`/`.btn-convert` — plus the
`.conversion-row` override inside the mobile media query, which the queue entry had missed and
which is why the count is 73 and not 62 — and `.settings-notice`/`.setting-note`/`.badge-locked`/
`.privacy-edit-highlight`. `lastTransmissionClick` came out of `defaultState()` and went ONTO the
seeded dropped-key list in the same edit: `mergeSave` is `{...defaultState(), ...saved}`, so a key
merely deleted resurrects out of every save blob on disk forever. Durable half: **Phase 8.114
`DEAD SELECTOR TEST`** — each retired selector must be gone from the stylesheet AND unnamed in
`js/` + `index.html`, with comments stripped on BOTH sides (fourth scanner to need that), plus a
general assertion that no seeded dropped key is also a `defaultState()` key — one says "never let
this back in", the other hands it back on every boot, and they can never both be right.
Refilled NOW to 4 first (promoted the comment-blind contrast scan), committed separately.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 299s. Phase 8.114: **10/10 PASS**.
`grep -c "\[FAIL\]"` on the full run = **0**. OVERALL **289/289 (100.0%)** — features 170/170,
achievements 113/113, popups 6/6, unchanged. `grep -c "PAGE ERROR"` = **3**, the same three
carried since iter 84. Label `DEAD SELECTOR TEST` + all 11 assertion names checked as substrings
against all 176 `pattern:` values — **0 collisions**.
**Result:** DONE
**Next:** (1) The queue entry's line numbers were stale by ~15 lines and its count was low by one
rule — **grep for the selector, do not trust a queued line number**; the mobile-media-query
override is exactly the residue a line-number-driven deletion leaves behind. (2) The new
"no seeded dropped key is also a default" assertion is the general one and costs nothing to keep
extending: any future cut that removes a state key is already covered. (3) The dead-CSS sweep here
was only the eight selectors the queue named. Nobody has ever scanned the whole 8,035-line
stylesheet for orphans — filed to BACKLOG, because a naive scan will false-positive on every class
this repo builds by string concatenation and the real work is deciding how to tell those apart.

## 17 — 2026-08-30 — cut — `--accent-yellow` is used and never defined
**Did:** NOW was at 3, so it was refilled to 4 first (promoted the Phase 7 ticker stomp) in its
own commit. Then: the queue said one site; there were **eight** — six Credits headings
(js/pages.js), the Paradox of Choice title (js/existential.js) and the HOT SINGLES headline
(js/ads.js), every one of them silently inheriting its parent's colour because the name is in no
`:root` block. Ruled a **misspelling, not a missing colour**: the palette already holds that hue
as `--accent-gold` (#c4a035, 7.93:1 on `--bg-primary`, already used as text at four sites), so
all eight point at it and no ninth token was minted. `.foreign-ad-content` — the one LIGHT
surface in the work — re-points `--accent-gold` to **#7a5c00** (5.64:1 on cream) alongside the
three tokens it already re-points, because #c4a035 on #fff8e1 is 2.4:1. Durable half:
**Phase 8.115 `TOKEN DEFINITION TEST`** — the GENERAL rule, not the one name: every `var(--x)`
in css/ + js/ + index.html resolves to a definition (comments stripped on both sides), the scan
states its own reach so a dead regex cannot pass by finding nothing, and the gold is measured on
both surfaces. Ruling recorded in CLAUDE.md.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 299s. Phase 8.115: **5/5 PASS**
(`used=22 defined=22`, 0 orphans). `grep -c "\[FAIL\]"` on the full run = **0**. OVERALL
**289/289 (100.0%)** — features 170/170, achievements 113/113, popups 6/6, unchanged.
`grep -c "PAGE ERROR"` = **3**, the same three carried since iter 84. Label
`TOKEN DEFINITION TEST` + all 5 assertion names checked as substrings against every `pattern:`
value — **0 collisions**. Re-run green after the CLAUDE.md edit, since Phase 8.113 reads the
guide.
**Next:** (1) The used/defined sets are **22 and 22** — the whole palette is smaller than it
looks, and the scan's reach floor is 15, so deleting seven tokens would start failing on reach
rather than on orphans. Raise the floor if the palette grows. (2) A `var()` naming an undefined
token is INVISIBLE at runtime — the element inherits and looks plausible — so this shape can
only ever be found by a scan. Any future palette work should run Phase 8.115 rather than
eyeballing. (3) Comment stripping was needed for the fifth time (iters 11/14/15/16/17). The NOW
item about the contrast scan is the one place that still lacks it.

## 18 — 2026-08-30 — cut — two listeners wired to events nobody sends
**Did:** NOW was at 3, so it was refilled to 4 first (promoted the three carried PAGE ERRORs) in
its own commit. Then: deleted the `currencyConverted` reward from js/features.js — the 5-tier
exchange it paid out for was cut, so the listener, its wholesome dispatch and its
`FIRST CONVERSION REWARD:` log string were unreachable. Rather than eyeball "the rest of the
reward section" as the queue suggested, I scanned the whole bus (`Game.on(x)` vs `emit(x)`,
comments stripped) — the other four rewards are live, and the scan found exactly ONE more orphan,
broken the other way: js/sounds.js has listened for `taxCollected` since before js/taxes.js
existed and nothing has emitted it since the tax season left features.js, so `playTax()` was a
cue deck entry with no sender. js/taxes.js's PAY handler emits `taxCollected {amount, rate}` now,
after the `TAXES PAID:` log and inside the `paid` latch. Durable half: **Phase 8.116
`EVENT WIRING TEST`** — the general rule (every listened-for event has a sender), plus the reach
floor, plus `Game.on(` asserted to be the ONLY subscribe shape so an aliased bus cannot go
unscanned, plus an end-to-end round trip through the PAY button. Rulings in CLAUDE.md.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 297s. Phase 8.116: **7/7 PASS**
(`listened=35 emitted=59`, 0 orphans). `grep -c "\[FAIL\]"` on the full run = **0**. OVERALL
**289/289 (100.0%)** — features 170/170, achievements 113/113, popups 6/6, unchanged.
`grep -c "PAGE ERROR"` = **3**, the same three carried since iter 84. Label `EVENT WIRING TEST` +
all 10 assertion/branch names checked as substrings against every `pattern:` value — **0
collisions**. Re-run not needed after the CLAUDE.md edit: Phase 8.113 pins only NUMBERS and none
changed.
**Result:** DONE
**Next:** (1) The bus is small — **35 events listened for, 59 emitted**. The 24 emitted-and-never-
listened names are NOT dead by the same argument (an emit is a public seam other work can hook,
and several are read by the suite), so do not "clean up" that side without a separate ruling.
(2) A listener on a dead event throws nothing, logs nothing and renders nothing — it can only ever
be found by a scan, and it reads at a glance exactly like the live code beside it. Same lesson as
iter 17's undefined `var()`. (3) Comment stripping was needed for the sixth time
(iters 11/14/15/16/17/18) — and my own two ruling comments quote the forbidden names verbatim, so
the block would have failed on itself without it. The NOW item about the CSS contrast scan is
still the one place that lacks it.

## 19 — 2026-08-30 — cut — the static contrast scan read comments as declarations
**Did:** Phase 8.107's two SOURCE-TEXT assertions now strip comments before matching — the
seventh scanner in this repo to need it (iters 11/14/15/16/17/18). `no-raw-accent-as-text` reads
56 sources: `stripCss` for the stylesheet, `stripJs` (leading-marker-only `//`) for the 55 script
srcs, so a comment quoting `color: var(--accent-blue)` is no longer a use of it. The neighbour
`inverted-chips-use-lifted-fill` was stripped in the same edit — it walks `{...}` rule bodies with
a regex, and a CSS comment containing a brace desynchronises the whole walk, which nobody had
noticed because no such comment exists yet. Stripping can only ever make a scan read LESS, so two
guards went in with it: a **reach floor** (fail if <10 sources or <200KB; it actually reads 56 /
1,297,402 bytes) and a paired **positive/negative control**, the new
`contrast-scan-ignores-comments` — the regex must still catch a real declaration after stripping,
must not catch one inside `/* */` or a leading `//`, and must still catch one on a line that
merely ENDS with `// note`. Ruling recorded in CLAUDE.md (and its "9 assertions" corrected to 10).
**Verified:** `.coldframe/verify` → rc=0, GREEN in 297s. Contrast tests **10 passed, 0 failed out
of 10** (was 9). `grep -c "\[FAIL\]"` on the full run = **0**. OVERALL **289/289 (100.0%)** —
features 170/170, achievements 113/113, popups 6/6, unchanged. `grep -c "PAGE ERROR"` = **3**, the
same three carried since iter 84. `contrast-scan-ignores-comments` and `no-raw-accent-as-text`
checked as substrings against all 176 `pattern:` values — **0 collisions**.
**Result:** DONE
**Next:** (1) Comment stripping is now in seven places and each one reimplemented it. It is four
lines, so duplication is cheap, but the two shapes are worth remembering exactly: `stripCss` kills
`/* */` only; `stripJs` is `stripCss` plus **leading-marker-only** `//`, never a trailing one, or a
real declaration hides behind `x(); // note`. (2) The pairing generalises and the older six
scanners lack half of it: **stripping without a reach floor and a positive control is how a scan
goes quietly blind.** 8.115/8.116 have the floor; none of them has a control that proves the regex
still MATCHES. Cheap to add if a later iteration is already in one. (3) The scan reads css/, js/
and index.html — **CLAUDE.md is not scanned**, which is why the ruling there can quote the
forbidden bytes freely.

## 20 — 2026-08-30 — cut — updateStats repainted the tickers Phase 7 blanked
**Did:** NOW was at 2, so it was refilled to 4 first (promoted the iter-90 number-pair audit and
the Phase-7/pages contrast coverage) in its own commit. Then the claim: `Retention.dimChrome()`
writes an em-dash into every `.ticker-val` and the phase's first line is "I turned off the
numbers", and `js/ui.js`'s `updateStats` wrote `state.eu` straight back on the next `tick`
(`core-tick` is activeIn:['active','retention'], so the stomp was live in ordinary Phase 7, not
just after the ending). **RULING: the painter stands down; Retention keeps owning the blanking.**
`updateStats` returns early on `chaosQuiet()` — in the FUNCTION, not at its ten call sites,
because every node it touches is one of the six blanked cells (all six ticker values carry
`.ticker-val`) plus the dimmed `#eu-display` and a button label that was already Retention's. The
other option — Retention re-blanking on every repaint — is a repaint fighting a repaint once a
second, forever. Durable half: **Phase 8.117 `TICKER FREEZE TEST`**, which pins BOTH halves,
because a guard without the blanking leaves stale numbers and blanking without the guard is the
stomp; plus a positive control in active mode and a no-latch check (the guard derives from the
mode on every call). Ruling in CLAUDE.md.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 298s. Phase 8.117: **8/8 PASS**.
`grep -c "\[FAIL\]"` on the full run = **0**. OVERALL **289/289 (100.0%)** — features 170/170,
achievements 113/113, popups 6/6, unchanged. `grep -c "PAGE ERROR"` = **3**, the same three
carried since iter 84 (the next NOW item). Label `TICKER FREEZE TEST` + all 11 assertion names
checked as substrings against every `pattern:` value — **0 collisions**.
**Next:** (1) The retention-mode assertions wait a real 1.2s so an actual master tick lands rather
than trusting a synthetic `Game.emit('tick')` — worth copying; the synthetic emit alone would have
passed against a guard that only caught `stateChange`. (2) `#eu-display` is NOT blanked by
dimChrome, it just freezes at 0.18 opacity. That was deliberate (the ruling says the rest is "the
last thing that was true"), but if a later iteration wants the panel fully dark it is a
one-line addition to `dimChrome`, not a change to the painter. (3) The three PAGE ERRORs are next
and they are inside Phase 8.94; nothing in this iteration touched them.
**Result:** DONE

## 21 — 2026-08-30 — cut — three PAGE ERRORs in every gate run
**Did:** NOW was at 3, so it was refilled to 4 first (a stripped scan needs a control that still
matches — from the iter-19 follow-up) in its own commit. Then the claim: all three uncaught
`Cannot read properties of null (reading 'classList')` lines were **one bug**. js/popups.js's
`showPopupAd` armed `requestAnimationFrame(() => adEl.classList.add('active'))` against the
MODULE-LEVEL `adEl`, and every teardown nulls it (`releaseAd` off Surface's `onClose`,
`suspendAds`, an eviction) — Phase 8.94's assertions 1, 2 and 7 each tear the ad down
SYNCHRONOUSLY between the arm and the frame, which is why it was exactly three and exactly there.
It captures the node in a local and re-checks `isConnected` at fire time, the house shape. Durable
half: the `pageerror` handler now records the first `js/` stack frame (the message alone names no
file, which is why nobody found this in six iterations of looking at the line), and **Phase 8.118
`UNCAUGHT ERROR TEST`** asserts the run-wide count is 0 — plus a source scan pinning the captured-
node shape and a positive control proving that scan's regex still matches the bug it was written
for. Ruling in CLAUDE.md.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 298s. `grep -c "PAGE ERROR"` on the full run =
**0** (was 3, unchanged since at least iter 84). Phase 8.118: **3/3 PASS**. `grep -c "\[FAIL\]"`
= **0**. OVERALL **289/289 (100.0%)** — features 170/170, achievements 113/113, popups 6/6,
unchanged. Label `UNCAUGHT ERROR TEST` + all 5 assertion names checked as substrings against every
`pattern:` value — **0 collisions**. Re-run green after the CLAUDE.md edit, since Phase 8.113
reads the guide.
**Result:** DONE
**Next:** (1) The reveal-frame shape is everywhere — 30 `requestAnimationFrame` sites across js/ —
but only two read a module-level handle inside the callback and the other (js/popups.js:1088) is
already a local `modal`. Every remaining one captures a local, so at worst it writes into a
detached node. Not worth a sweep; worth knowing the difference. (2) The gate can now SEE an
uncaught throw, but it still cannot FAIL on one — the exit code is manifest coverage, so Phase
8.118 prints red and exits 0 like every other assertion. That is the standing BACKLOG item about
the exit code, and this iteration adds one more reason to do the two-step it describes.

## 22 — 2026-08-30 — cut — the other compared pairs collapsed too
**Did:** NOW was at 3, so it was refilled to 4 first (classify the 24 emitted-and-never-listened
event names, from the iter-18 follow-up) in its own commit. Then the claim: the audit found ONE
more real site and it is worse than the price pair, because the row also states whether the
requirement is met. js/handover.js's eligibility pane prints two `have / need` rows; after seven
handovers the interaction requirement is 1125 and every count from 1050 up printed **`1.1K / 1.1K`
beside a `·`**, and the attendance requirement is always a half-minute (15m × 1, 1.5, 2 …) so
whole-minute rounding hid **the last 30 seconds** as `22m / 22m`. **RULING: a pair the player is
asked to COMPARE widens until it separates.** The widening moved out of ui.js into
`Game.formatPair(a, b, maxDecimals?)` — it is not a pricing rule, and ui.js's public surface is
pinned to seven names — with `fmtPricePair` now a two-line delegate; durations cannot widen a
mantissa, so `fmtDuration(ms, fine)` takes an optional second argument (the `formatNumber` shape,
byte-identical when omitted) and `fmtDurationPair` drops to seconds only once the coarse shape has
collapsed. **RULED NOT WIDENED:** the concession quota/fee line and the stock desk's P&L never
touch `formatNumber` — exact integers — so formatting them would INTRODUCE this bug. Durable half:
**Phase 8.119 `COMPARED PAIR TEST`** (8 assertions), including a source scan pinning the desk's
ABSENCE of `formatNumber` with a positive control. Rulings in CLAUDE.md.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 302s. Phase 8.119: **8/8 PASS**.
`grep -c "\[FAIL\]"` on the full run = **0**. `grep -c "PAGE ERROR"` = **0** (held from iter 21).
OVERALL **289/289 (100.0%)** — features 170/170, achievements 113/113, popups 6/6, unchanged.
Label `COMPARED PAIR TEST` + all 8 assertion names checked as substrings against every `pattern:`
value — **0 collisions**.
**Result:** DONE
**Next:** (1) **My first run had two of my own assertions red and the gate still exited 0** — the
standing BACKLOG item, hit again. Worse, one of the two reds was hiding a VACUOUS assertion: I had
picked 1180-of-1250, and 1250 prints `1.3K`, so that row separates on its own and the test proved
nothing. Not every escalation step collapses; a pair assertion must first check that the DEFAULT
shape actually collapses for the numbers chosen, which 8.119 now does inline. (2) A letter scan
for `[KMBTQ]` to detect "was this formatted?" false-positives on building names (`Middle
Managers`). Compare against the raw integers instead. (3) The audit swept every `formatNumber`
pair in js/: only ONE line in the repo holds two calls, and near-adjacent pairs are all single
readouts. The remaining risk is a pair built from a raw number beside a formatted one, which no
grep for `formatNumber` will find.

## 23 — 2026-08-30 — cut — the contrast sweep never reached Phase 7, the pages or the Archive
**Did:** NOW was at 3, so it was refilled to 4 first (a compared pair can be a raw integer beside
a formatted one — the iter-22 follow-up) in its own commit. Then the claim, which needed the
ruling before the fix. **RULING: there are two kinds of faint and only one of them is a bug.**
Faint-because-hidden is the work — `body.phase7-active` drops the header/tabs/footer/#frame to
`opacity: 0.18` because the phase's own first line is "I turned off the numbers", and the
`[200 OK] retention_event` receipt is a secret whose entire mechanic is being hard to see (exempt
AT REST; its `:hover` and `.caught` states, the two the work chooses to show you, measure 5.05 and
7.80). Faint-because-nobody-measured is a bug, and **the tombstone held the worst text in the
work** — `.phase7-tombstone` at **3.01:1** and `.phase7-tomb-sub` at **1.83:1**, on the one screen
a player sees after deciding to leave and the one that carries the name they gave the-name.js.
Four lifts, each to the AA floor and no further so they stay the dimmest prose in the work:
#5a5a6a→#75758a (4.52), #3a3a4a→#747494 (4.53), `.phase7-stay-whisper` #5a6a5a→#697c69 (4.54), and
the **Archive is the second surface that needs its own answer** after `.foreign-ad-content`'s
cream — its yield card is a warm #2a1f12 where the global `--text-muted` is 4.40, so
`.archive-stat-card` re-points it locally to #8c8ca0 (4.89 worst, still below `--text-secondary`
in luminance so the ladder survives inside the card), and the ledger badge drops its #c46060
literal (4.28) for `--accent-red-text` (5.35). Durable half: **Phase 8.120 `SURFACE CONTRAST
TEST`** (8 assertions), which runs LAST because its final step is `walkAway()`.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 322s. Phase 8.120: **8/8 PASS** (first run was
5/8 — three real reds, all fixed: the archive ledger badge, a bogus ≥20 node floor on a screen
whose undimmed text is legitimately 3 nodes, and a `.caught` colour read back through its own
0.3s transition). `grep -c "\[FAIL\]"` on the full run = **0**. `grep -c "PAGE ERROR"` = **0**
(held from iter 21). OVERALL **289/289 (100.0%)** — features 170/170, achievements 113/113,
popups 6/6, unchanged. Label `SURFACE CONTRAST TEST` + all 8 assertion names checked as substrings
against every `pattern:` value — **0 collisions**. Measured: 11 page overlays / ~630 text nodes /
0 findings; Archive 67 nodes / 0; retention screen 3 undimmed nodes (516 skipped at 0.18) /
confession at 12.69; tombstone 2 nodes / 0.
**Result:** DONE
**Next:** (1) The new walk reads **EFFECTIVE** opacity up the ancestor chain; 8.107's older walk
reads the element's OWN. That difference is the whole decorative exemption — the chrome is dimmed
on a container, so every child's own opacity is still 1 — and it is asserted rather than assumed
(≥5 nodes skipped, chrome at ≤0.2). Do not "unify" the two walks without deciding which rule each
screen wants. (2) **A colour behind a CSS `transition` cannot be read back from
`getComputedStyle` on the next line** — you get the value it is leaving. Both revealed receipt
states are read out of `document.styleSheets` instead; `:hover` was never reachable from script
anyway. (3) Three surfaces are still unscanned and each is a different problem: The Visit's
cinematic (a timed sequence, so a walk has to catch it mid-flight), the chaos-event overlays
(seven of them, and two have no node at all), and the ~40 `ambient`/`popup` modals that only
Phase 8.107's boot-page walk would ever see. The modals are the biggest gap by node count.

## 24 — 2026-08-30 — cut — rule on the events emitted and never listened for
**Did:** NOW was at 3, so it was refilled to 4 first (the contrast walk has never seen the ~40
ambient/popup modals — the cheapest slice of the iter-23 BACKLOG entry) in its own commit. Then
the claim. The scan measured **25**, not 24. **RULING: an emit with no listener is a SEAM; an emit
that DUPLICATES a live one under a retired name is dead.** The bus is this work's documented
extension point, so a broadcast nobody has subscribed to yet is not dead code — but a SECOND
broadcast of the same moment, named for a module that no longer exists, is. Three names deleted
across five sites: `currencyUpdate` (js/existential.js, js/slider-challenge.js, js/traps.js — every
one the residue of the hand-rolled-repaint bug CLAUDE.md documents as fixed; all three already
write through `Game.setState`, which emits `stateChange`), and `ascension` / `prestigeUpgrade`,
emitted on the line beside `handover` / `standingPurchase` for the identical action, **each
carrying a comment claiming listeners this very scan proves have never existed**. The real
compatibility mirrors are STATE KEYS (`ascensionCount`/`lifetimeProtocolPoints`) and were left
alone. Durable half: the surviving **22** are pinned in Phase 8.116 as an EQUALITY, written as
three labelled buckets (suite-read · error channel · seams), plus a stays-retired check on the
three deleted names and a negative control proving the scan can still see a live name. Ruling in
CLAUDE.md.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 323s. Phase 8.116: **10/10 PASS** (was 7).
`grep -c "\[FAIL\]"` on the full run = **0**. `grep -c "PAGE ERROR"` = **0** (held from iter 21).
OVERALL **289/289 (100.0%)** — features 170/170, achievements 113/113, popups 6/6, unchanged.
Bus after the cut: **35 listened for, 57 emitted, 22 orphan emits** (was 35/60/25). All 3 new
assertion names checked as substrings against every `pattern:` value — **0 collisions**.
**Result:** DONE
**Next:** (1) A scratch scan that reuses the suite's regexes is worth writing before you reason
about the bus — my first pass used `.` where the suite uses `'` and invented an event called
`vent` out of `emit(event, data)` in game.js's own bus function. The suite's regex is correct;
mine was not. (2) The equality assertion is deliberately a WHITELIST, not a count: a count would
pass when one seam is deleted and another added in the same commit. It fails informatively in both
directions (`unclassified=[…] vanished=[…]`). (3) Two of the 22 seams look like the next real
question — `buildingAffordable` and `buildingGeneration` fire on the per-tick hot path and nothing
has ever listened; they are the only orphan emits that cost anything per second.

## 25 — 2026-08-30 — cut — a compared pair can be a raw integer beside a formatted one
**Did:** NOW was at 3, so it was refilled to 4 first (the two orphan emits on the per-tick hot
path, from the iter-24 follow-up) in its own commit. Then the claim. Iter 22 had swept for two
`formatNumber` calls side by side; this swept for two figures the player is asked to READ against
each other, whatever they are built from. **RULING (iter 25-cut): the side that is COMPARED takes
the shape of what it is compared TO** — widening (iter 90, iter 22) is only for pairs where BOTH
sides go through the formatter; where one side is an exact integer the repair is to stop
formatting the other. Three fixes, all one class. **The leaderboard is nothing BUT a compared
pair and its two columns disagreed**: `rank` was the authored pool index while `eu` carries a
±10% minute-seeded jitter, and **six of the pool's seven adjacent gaps are narrower than that
band** (Musk 241 vs Bezos 220 is 216.9 vs 242.0), so the board routinely printed a #1 poorer than
its #2 — and `getPlayerLeaderboardPosition` read `snapshot[0].eu` as "the top" when it only ever
meant "Musk's". Jitter, sort, THEN number. Two index-readers moved with it: the "you overtook
them" line indexed from the TOP and so named someone the player had NOT passed, and the gap
sentence stated one side as "N million EU" and the other as a bare unitless integer (both halves
are in the board's `N,NNN,NNN EU` shape now, name read off the row). Third: the handover pane's
tenure balance was `formatNumber` in a column where the grant and every STANDING cost (2–30) are
exact. **RULED NOT WIDENED** — exact on both sides, so the formatter would INTRODUCE the bug:
the peer-comparison triple, the upgrade SALE pair, the battle-pass level/XP cards, the
collectibles condition figures, the concession quota/fee line (iter 22), the stock desk (iter 22).
**Verified:** `.coldframe/verify` → rc=0, GREEN in 306s. Phase 8.119: **13/13 PASS** (was 8/8).
`grep -c "\[FAIL\]"` on the full run = **0**. `grep -c "PAGE ERROR"` = **0** (held from iter 21).
OVERALL **289/289 (100.0%)** — features 170/170, achievements 113/113, popups 6/6, unchanged. All
5 new assertion names checked as substrings against every one of the 176 `pattern:` values —
**0 collisions**.
**Result:** DONE
**Next:** (1) The leaderboard sort has a POSITIVE CONTROL asserting the jitter can still reorder
the pool (≥1 adjacent pair whose ±10% bands overlap). If a later edit spreads `LEADERBOARD_POOL`
out past ±10% that assertion fails loudly rather than the sort quietly becoming dead weight —
read it as "this fix is still load-bearing", not as a regression. (2) The sweep found the work's
EU figures live in TWO shapes by panel: buildings/HUD use `Game.formatNumber` (`1.1K`), upgrades
and the sabotage repair button use `toLocaleString` (`1,100 EU`). Both are internally consistent
and no single row mixes them, so it was ruled out of this item — but a balance of `1.1K` beside a
repair priced `1,100 EU` is the same reconciliation the leaderboard sentence was making the
reader do. It is a house-style call across two panels, not a bug in one line, so it is filed in
BACKLOG. (3) `formatNumber` rounds the mantissa with `toFixed(1)`, i.e. it can round the HUD
balance UP: 1,149 EU displays as `1.1K` and so does a 1,120 EU price the player can afford — the
card's disabled state is the only thing that disambiguates. Whether the balance-vs-price pair
deserves the iter-90 treatment is a real question and a big one (twelve prices against one
balance, repainted every tick).

## 26 — 2026-08-30 — cut — every comment-stripping scanner gets a control
**Did:** NOW was at 3, so it was refilled to 4 first (`formatNumber` can print a balance and a
price you cannot pay as the same string — the iter-25 follow-up (3)) in its own commit. Then the
claim. The count was **8 strippers needing a control, not 6** — three landed after the item was
written (8.118, and 8.119 twice), so with 8.107's pair from iter 19 the repo now has **9
comment-stripping scanners and 9 controls**. The failure this closes is specific: stripping can
only ever make a scan read LESS, and **six of the nine pass BY FINDING NOTHING** (`--accent-yellow`
never comes back; the eight retired selectors stay gone; the desk never calls `formatNumber`; the
leaderboard never says "million EU"; no direct `narratorMessage` emit; no orphan listener) — so a
stripper with a bad regex reports zero forever and holds them green, byte-identical to a clean
tree. **RULING (iter 26-cut): a scanner that strips must prove, on a synthetic source, that it
still CATCHES a live occurrence after stripping and still IGNORES a quoted one, and that neither
can hide behind a trailing `//`.** One assertion each in 8.112 / 8.113 / 8.114 / 8.115 / 8.116 /
8.118 / 8.119(x2). The two blocks that already had a "positive control" (8.118's reveal frame,
8.119's stock desk) ran it BESIDE the stripper on a raw literal — that proves the regex, not the
scan — and both run THROUGH it now. Each control reuses the block's OWN matcher, so it cannot
drift from what it certifies. Ruling in CLAUDE.md.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 326s. All 8 new assertions PASS on the first
run (simulated standalone first, so the gate was not used as a debugger). Block counts after:
8.112 **10/10** (was 9), 8.113 **15/15** (14), 8.114 **11/11** (10), 8.115 **6/6** (5), 8.116
**11/11** (10), 8.118 **3/3** (3, one upgraded in place), 8.119 **14/14** (13, one upgraded).
`grep -c "\[FAIL\]"` on the full run = **0**. `grep -c "PAGE ERROR"` = **0** (held from iter 21).
OVERALL **289/289 (100.0%)** — features 170/170, achievements 113/113, popups 6/6, unchanged. All
9 new/renamed assertion names checked as substrings against every one of the 176 `pattern:` values
— **0 collisions**.
**Result:** DONE
**Next:** (1) 8.113 is the one scanner where a blinded strip fails LOUDLY rather than silently —
its counts are equalities against CLAUDE.md, so reading less means "guide says 8, source has 7".
Its control is still worth having but for a different reason, and note that its entry-counting
regexes are indentation-anchored (`^ {8}[a-zA-Z]+: \{$`), so a commented entry could never have
matched anyway; the strip is only load-bearing there for the unanchored `Surface.mount(` count.
(2) The `//` strip is leading-marker-only everywhere, which is deliberate and is now asserted at
every site: a real declaration can never hide behind a trailing comment. Do not "improve" any
stripper into a full tokenizer without re-running these — a smarter strip that also eats trailing
comments would turn nine controls red at once, correctly. (3) No stripper handles a `//` inside a
string literal (`'http://x'`), and none needs to today because every one is leading-marker-only.
A future scanner that strips mid-line would need that case in its control.

## 27 — 2026-08-30 — cut — the two orphan emits that billed the per-tick path
**Did:** NOW was at 3, so it was refilled to 4 first (EU is printed in two shapes by panel —
promoted from BACKLOG, filed there by iter 25-cut's follow-up (2)) in its own commit. Then the
claim. Iter 24 left all 22 orphan emits standing because the bus is this work's documented
extension point — right for a broadcast that fires on a purchase, wrong for one that fires on the
master tick. **RULING (iter 27-cut): a seam that costs nothing until someone uses it stays; a seam
that bills the per-tick path and says nothing a live channel is not already saying is dead.** Both
qualify twice over. `buildingAffordable` was emitted from `scanAffordability` and its own comment
justified it as "the codebase convention, always works" — the exact inversion of the truth: nothing
has ever subscribed, so it never worked at all, while `Attention.noteAffordable`, called two lines
below through `attn()`, is what actually feeds T. `buildingGeneration` was emitted from
`tickGeneration` on the line after the `Game.setState` that already emits `stateChange` for the
same payout, once a second, forever. Both deleted; both moved out of the Phase 8.116 seam
whitelist (22 → 20) and into `deadMirrors` beside the three iter 24 cut. **Deleting a duplicate is
only safe if the original is live**, so three new assertions exercise the survivors rather than
assume them: a spy on `Attention.noteAffordable` across a forced zero-then-rich rescan, the
`stateChange` + actual EU delta from a driven `tickGeneration`, and a listener on both dead names
hearing nothing. New NON-ENUMERABLE hook `_scanAffordability`. Ruling in CLAUDE.md.
**Verified:** `.coldframe/verify` → rc=0, GREEN in 315s. Phase 8.116 **14/14** (was 11), all three
new assertions PASS. `grep -c "\[FAIL\]"` on the full run = **0**. `grep -c "PAGE ERROR"` = **0**
(held from iter 21). OVERALL **289/289 (100.0%)** — features 170/170, achievements 113/113, popups
6/6, unchanged. All 3 assertion names + the catch label checked as substrings against every one of
the 176 `pattern:` values — **0 collisions**.
**Result:** DONE
**Next:** (1) The remaining 20 seams all fire on a discrete moment (a purchase, a handover, a
calibration answer, an error), so the per-tick argument does not reach any of them — the
`ORPHAN_EMITS` equality is the right resting place for the rest and should not be re-litigated
without a new cost argument. (2) `scanAffordability` is still the hottest thing on the tick: it
walks all 12 tiers twice per call (once for the cheapest standard price, once for the flags) and
is called from `tickGeneration`, from `Game.on('click')` and after every purchase, throttled to
250ms. Nothing is wrong with it; note it as the place to look if the tick ever needs trimming.
(3) The suite's `_scanAffordability` hook drives eu to 0 and back — safe today because cheats.js
watches `lifetimeEU` against `inflationCeiling`, not `eu`. A future detector keyed on `eu` would
turn that assertion into a false cheat flag.

## 28 — 2026-08-30 — cut — the contrast walk finally sees the modal swarm
**Did:** NOW was at 3, refilled to 4 first (the stylesheet-orphan sweep, promoted from BACKLOG)
in its own commit. Then the claim. Built a body-diff walk over **43 modal entry points** — the
first time the ~40 ambient/popup surfaces have ever been measured. **RULING (iter 28-cut): the
raw accent used as a TEXT COLOUR also arrives SPELLED OUT.** Iter 9 ruled `color:
var(--accent-blue)` a bug and Phase 8.107 pinned that ONE spelling, so nothing forbade
`color:#8b3a3a` — which IS `--accent-red` byte for byte — or `el.style.color =
'var(--accent-red)'`. **22 sites in nine modules, every one 2.4–3.0:1**: the ad-block
shakedown's headline and three stat figures, the stock desk's red day (ticker, card AND
portfolio P&L), the age gate's verdict, three inflation notices, the gacha refusal and pity
reset, the forced break's PASS/FAIL, the trial countdown, the security status, `.log-click`,
`.adblock-shame-title`, `.chatbot-close:hover`. All on the twins; **8.107's `rawAccentRe` was
WIDENED to all three spellings rather than a second scanner minted**, and its iter-26 control now
proves each spelling is caught and that the twins are not. **Second half: a surface with its own
TINT needs its own answer** (third instance after the cream ad card and the warm Archive panel) —
the cohort report on #0d1116/#090c10 and the synchronicity report on #0b0c11 are no `--bg-*`, so
#5a6676 → **#718195** (3.11 → 4.57), `.synch-stamp` #5b6270 → **#757e90** (3.19 → 4.54),
`.synch-close` #4d5462 → **#737e93** (2.57 → 4.54). **Third: the dullest rung of a ladder is
still a rung** — `severityColors.info` and `RARITY_COLORS.trash` were both `#666` (3.2:1); both →
**#838383**, and Phase 8.121 asserts they are still the LOWEST-luminance rung so the lift cannot
promote them. **The walk itself had a false POSITIVE:** `bgOf` pulled the first colour out of any
gradient regardless of alpha, so `.gacha-legendary`'s `rgba(255,215,0,0.1)` over a near-black page
read as opaque gold and flagged five legible `--text-muted` cells — a translucent stop is a TINT,
so the walk keeps climbing (fixed in all three copies).
**Verified:** `.coldframe/verify` → rc=0, GREEN in 363s, and it caught 2 real FAILs. Standalone
walk before: **7 failing surfaces** (gacha ×5 false, browser-audit, stock-market, age-verify,
ad-block, cohort ×6, inflation, synchronicity ×2); after: **0**. New Phase 8.121 **3/4 PASS** on
that run — `modal-swarm-clears-AA` red at `opened=42/43 nodes=708 bad=4` (stock desk P&L +
ticker), and 8.107's widened `no-raw-accent-as-text` red at 18. **CAVEAT — READ THIS FIRST:**
partway through the iteration the worktree was **reset externally** (git status clean, every
source edit gone, HEAD unmoved; `.coldframe/verify` contains no checkout/reset/clean, and the
merge daemon operates on `/home/ncorriveau/dev/enrichment`, not this worktree). The gate therefore
ran against a tree that had the SUITE edits but not the css/js fixes, which is exactly what those
2 FAILs report. Everything was re-applied, the 2 named findings fixed
(`js/stock-market.js:217`/`:419`), and a static re-scan of the shipped tree with the widened regex
reads **56 sources / 1,298,437 bytes / 0 hits**. **There is no green receipt against THIS tree —
the budget ran out before a second gate run.**
**Result:** BLOCKED (re-verification unrun — the fixes are in, the confirming gate run is not)
**Next:** (1) **Run `.coldframe/verify` first thing.** Expect Phase 8.121 4/4 and 8.107's
`no-raw-accent-as-text` green; if `modal-swarm-clears-AA` is still red the reason string names the
surface. (2) Whatever reset this worktree mid-iteration is the real find here and is worth ten
minutes before any content work — an iteration that silently loses its edits between the fix and
the gate will keep producing green receipts for trees nobody shipped. (3) `banner-90s` was the one
entry point of 43 that did not mount (it reads the DOM for an existing bar); the floor is
`opened >= 34`, so it is not a failure, but it is also not measured.
