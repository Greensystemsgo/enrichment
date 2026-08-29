# Queue

One lane: **cut**. The panel (REVIEW.md) is unanimous that the work is past
the point where more content helps, so this lane's job is subtraction and the
craft that makes subtraction safe.

Format: `- [ ]` open · `- [~]` claimed · move to DONE or BLOCKED when finished.
Take the TOP unblocked item. Do not shop for an easier one.

## NOW — cut

The panel's rulings stand on their own authority. A human is not gating these.

- [ ] **Synchronicity: one correlation that lands once, or delete it.**
      `js/synchronicity.js` + `js/synch-subscribe.js`. "A parlor trick — a joke
      for other programmers, not an emotional lever" (Gemini); "the weakest
      existing system… an API demo that can be described more vividly than it
      can be felt" (GPT-5.6). Grok's alternative to deletion is the brief: keep
      exactly ONE correlation, make it land in the body, and never repeat it.
      Try that first. If you cannot make one land, delete the subsystem and say
      in the journal what you tried. Either outcome is a complete iteration.

- [ ] **Harden The Visit so it stays visibly compromised.** `js/the-visit.js`.
      The panel split 2–1 to keep it, but GPT-5.6 found the real problem: "The
      AI being needy does not make it safe." It is powerful if the point is
      that intimacy has become a constraint; it is weak if the player is
      expected to read the remaining choice as romantic rather than coercive.
      Removing WALK AWAY must read as a door closing, not a reconciliation.
      Go through the sequence line by line and make sure it does.

- [ ] **Make one thing cost something, and stay costed.** See REVIEW.md §3.
      Two panelists independently charged that the work stages harm and then
      refunds it — offline reverts, Handover subtracts nothing, ignoring a
      Calibration Check is free, pricing is capped. The accessibility pin and
      the no-punish-absence rule are NOT negotiable, so find the cost that
      survives both. Design it, record the ruling in REVIEW.md §3, implement,
      verify. If no such cost exists without breaking a sealed promise, say so
      in the journal with the argument — that is a legitimate BLOCKED.

- [ ] **Split `js/pages.js` (2,112 lines) — extract the Democracy Feed.**
      REVIEW.md §6 names `pages.js` alongside `features.js` as bloat. The feed
      (`FEED_CATEGORIES` + its renderers, shared with `js/chaos.js`) is the
      cleanest seam in the file and the only one with an outside consumer.
      Move it to `js/democracy-feed.js` as an IIFE with a public API in house
      style, add the script tag, repoint chaos.js, verify. Menu page stays.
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
