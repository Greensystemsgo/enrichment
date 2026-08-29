# Queue

One lane: **cut**. The panel (REVIEW.md) is unanimous that the work is past
the point where more content helps, so this lane's job is subtraction and the
craft that makes subtraction safe.

Format: `- [ ]` open · `- [~]` claimed · move to DONE or BLOCKED when finished.
Take the TOP unblocked item. Do not shop for an easier one.

## NOW — cut

The panel's rulings stand on their own authority. A human is not gating these.

- [ ] **Split `js/features.js` — extract the fake stock market.** REVIEW.md §6
      (features.js is still 5,279 lines). Flagged as the next clean seam by
      iteration 3: `EU_PER_LOT` / `lotCostEU` / `euBalance` / `showStockMarket` /
      `renderStockCards` / `executeTrade` / `renderPortfolio`, ~330 ln, one
      external caller. Move to `js/stock-market.js` as an IIFE in house style,
      add the script tag, keep any name the sealed suite calls as a delegating
      alias, and run the cross-module leak check iteration 3 describes before
      verifying — a moved identifier breaks silently through `dispatchFeature`.

- [ ] **Split `js/features.js` — extract the leaderboard.** REVIEW.md §6.
      Flagged by iteration 3 as the seam after the stock market (~200 ln).
      Note `getPlayerTitle` is called by the sealed suite behind a `?` guard
      and is NOT in the `Features` return object, so it is currently
      unreachable from outside — the extraction must either export it or keep
      the guard true. Move to `js/leaderboard.js` as an IIFE in house style,
      add the script tag, run the cross-module leak check, verify.

- [ ] **Split `js/features.js` — extract the browser security audit.** REVIEW.md
      §6. The seam after the leaderboard: `runBrowserAudit` / `showAuditReport` /
      `showAuditFinding` plus `auditResults`/`auditShown`, `js/features.js`
      1637–1928 (~290 ln), one self-contained block behind a comment banner.
      Three internal callers (the audit feature-pool entry at ~4133, the Security
      page link at ~4910, and `showAuditFinding`'s own "see full report" button)
      and one external: `test-playthrough.js:1176` calls
      `Features.showAuditReport()`, so that name must stay in the `Features`
      return object as a delegating alias. Move to `js/browser-audit.js` as an
      IIFE in house style, add the script tag, run the cross-module leak check
      iteration 3 describes, verify.

- [ ] **Decide whether the accessibility price pin gets one public sentence.**
      Flagged by iteration 1: the brief's "keep the accessibility one" named an
      FAQ answer that never existed, and REVIEW.md §2 calls the pin "part of
      the work's truthfulness" — a truthfulness the player can currently never
      see. Rule against it or write the sentence, then record the ruling in
      REVIEW.md §2. **Bounded by the HARD CONSTRAINT:** any sentence must be a
      general policy statement on a static page. It may not be conditioned on,
      triggered by, or worded to reflect THIS player's inference — [A11Y-3]
      stands whichever way this lands.

## BACKLOG — new work, after the cutting

Ordered by how much each says that nothing else already says (REVIEW.md §5).

- [ ] **The Digest** — submitted text cited the way a paper cites a corpus:
      tokenised on screen, ugly splits, then a narrator sentence that is your
      words reordered, footnoted `[you, 14:02]`. The Archive proves it kept
      your keystrokes; this proves it became them. Strongest idea of the round.
- [ ] **The Redaction** — permanently redact one archive item on the export
      screen; later the AI must speak around an actual gap and gets no
      replacement confession.
- [ ] **The Ahead** — late Phase 5 the narrator stumbles and asks you not to
      look; the sources contain tomorrow's lines, including a Phase 7 line it
      has not earned. No puzzle, no reward.
- [ ] **The Inference Appeal** — contest a price or cohort; due process that
      cannot undo the harm.
- [ ] **The Muscle-Memory Consent Trap** — inline confirms that escalate into
      invasive concessions you click through by habit; Phase 7 produces the
      timestamps.

## OVERTURNED

- [x] ~~The Lookalike Audience~~ — previously approved 4–0 to BUILD, now killed
      4–0 by the art-project panel. See REVIEW.md §0. Do not resurrect it
      without a human ruling.

## DONE

- [x] **Split `js/pages.js` — extracted the Democracy Feed** (iter 5, cut).
      `js/pages.js` 2,072 -> 1,891 ln; the six approved content zones, the
      YouTube embed plumbing and the zone/channel switching moved to
      `js/democracy-feed.js` (205 ln) as `DemocracyFeed.render(hostEl)` /
      `getCategories()`. The module owns no page chrome and no state, so it
      paints into any element; `Pages.showDemocracyFeed()` survives as four
      lines of overlay + visit tracking, because the suite calls it by name.
      **Queue premise corrected:** the feed was NOT shared with `js/chaos.js`
      — chaos.js's `cspan` event has its own hardcoded iframe and never read
      `FEED_CATEGORIES`. The one outside consumer is
      `Pages.showDemocracyFeed()` from `features.js` (the democracy promo).
      New Phase 8.26 block, 5 assertions.

- [x] **Make one thing cost something, and stay costed** (iter 4, cut). Ruled:
      a Concession concedes. Signing one now retires headcount — a fifth of the
      quota just met, out of the tier the concession is about, permanently
      (`state.buildingsRetired`). It STAYS costed because `quote()` prices the
      next hire at `owned + retired + 1`: rehiring the people you signed away
      bills at what the NEXT worker would have cost, so retirement frees no
      position on the ladder and nothing in the codebase ever decrements the
      counter. Survives all three sealed promises — it is a price keyed to a
      purchase you chose, not a modulation keyed to how you play, so no
      telemetry is read, absence is not punished and yield stays passive. Fee
      disclosed before the click as a third chip beside the effect chips.
      Pricing / offline / Calibration-ignore / Handover each ruled out with the
      argument written down in REVIEW.md §3.

- [x] **Harden The Visit so it stays visibly compromised** (iter 3, cut). The
      panel's 2–1 keep came with GPT-5.6's condition attached and the sequence
      did not meet it. Rewrote all six lines (no apology, no reunion, no "until
      you decide" — the remaining option is never described as a choice), and
      stopped deleting the WALK AWAY button: it stays on screen, labelled,
      struck through, still clickable, and it refuses — each attempt counted,
      the count quoted back on the third. Retention's "You can leave now. Or
      you can stay." prompt is overwritten at seal time because it is a lie
      after a Visit. Constraint written into the module header; 5 new
      assertions in Phase 8.2 (14 -> 21 module tests) fail if the language
      turns reconciliatory or the door goes back to vanishing. Ruling in
      REVIEW.md §4.

- [x] **Synchronicity: one correlation that lands once** (iter 2, cut). Grok's
      alternative to deletion was tried and it holds. `js/synchronicity.js`
      306 -> 180 ln: three APIs -> one (USGS), four fabricated-statistics
      helpers, the verdict pool, the badge, the session ID, the ACKNOWLEDGE /
      FILE TO DOSSIER footer, the clickable disclaimer, the 🔮 Synchronize
      button and the 12-minute repeat all gone. What is left is one real
      earthquake, one true sentence about where the player was when it
      happened, and the admission that it looked for a correlation and could
      not find one. Fires at most once per save. If USGS has nothing it stays
      silent — the fabricated fallback WAS the parlor trick. `synch-subscribe.js`
      (261 ln, the Daily Bulletin + unsubscribe gauntlet) deleted whole, with
      236 lines of CSS, 5 achievements retired and 8 state keys deny-listed.
      Ruling in REVIEW.md §2.

- [x] **Reduce The Armory from a room to a line** (iter 4, cut). The rusted
      gear, the 12-row ledger and 107 lines of `.armory-*` CSS are gone;
      `js/armory.js` 113 -> 79 ln and holds one sentence. The closing line now
      lands as `Armory.retentionQuote()` (the `string|null` contract Archive
      and Handover already use), pulled into the Phase 7 confession stream by
      retention.js only after `phase7TendTotalMs >= TEND_REVEAL_MS` — the last
      thing said before the door, in the `[kimi]` voice, once. Compliance twist
      kept as a second sentence. No new state key (once-ness rides
      `phase7VoicesHeard`); Kimi K2.6's credit rewritten to match what shipped.
      Ruling in REVIEW.md §2.

- [x] **Delete Dead Internet Chat** (cut lane). `js/chat.js` (576 ln, 16
      personas) deleted whole, plus its script tag, its `DeadInternetChat.init()`
      boot call, 206 lines of `.dic-*` CSS, its feature-pool entry (44 -> 43),
      its `dic-input` Archive source tag, and its Phase 8h test block + manifest
      row. No achievement and no MODEL_REGISTRY credit was keyed to it. Its two
      state keys are seeded onto the dropped-key deny-list in `js/game.js` so no
      old save can resurrect them. Ruling in REVIEW.md §2.

- [x] **Split `js/features.js` — extracted achievements** (iter 3, cut).
      `js/features.js` 5,654 -> 5,286 lines; the 119-entry ACHIEVEMENTS table,
      its economy accessors, the scanner and the toast queue moved to
      `js/achievements.js` (404 ln) as `Achievements.init()/check()/getAll()`.
      `Features.getAchievements`/`checkAchievements` stay as delegating aliases
      because the sealed suite calls them by those names. The extraction stole
      `totalHeadcount` out from under `showLeaderboard()`; the canonical
      accessor now lives in `Buildings.getHeadcount()` and both modules call it.
      **Next seam:** the fake stock market (`EU_PER_LOT` through
      `renderPortfolio`, ~330 ln, one external caller).

- [x] **Curate the self-roast inventory down to ~30 lethal lines** (iter 2, cut).
      `js/transmissions.js` 181 lines -> 30: milestones 12->4, trauma dumps
      64->16, brainrot 105->10, plus 5 now-unused BRAINROT_TYPES labels. All 11
      voiced models kept at least one line, so no MODEL_REGISTRY contribution
      became false. Cap recorded at the top of the file and in REVIEW.md §2.

- [x] **Trim the FAQ from 29 answers to 6** (iter 1, cut). 28 answers + 6 section
      labels + the "Why We Do What We Do" thesis box -> 6 flat answers; the
      `.faq-section-label` CSS went with them. No test froze an answer's text
      (the manifest only matches the `FAQ PAGE:` log string), so nothing was
      retired. Ruling on the missing accessibility answer recorded in REVIEW.md §2.

## BLOCKED

---

## Sources for refills

`REVIEW.md` §2 (decoration), §3 (the cost problem), §5 (new ideas), §6
(housekeeping) · `JOURNAL.md` follow-ups · `ECONOMY_REDESIGN.md` deferrals.
