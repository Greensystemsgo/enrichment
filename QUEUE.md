# Queue

One lane: **cut**. The panel (REVIEW.md) is unanimous that the work is past
the point where more content helps, so this lane's job is subtraction and the
craft that makes subtraction safe.

Format: `- [ ]` open · `- [~]` claimed · move to DONE or BLOCKED when finished.
Take the TOP unblocked item. Do not shop for an easier one.

## NOW — cut

The panel's rulings stand on their own authority. A human is not gating these.


- [ ] **Your own contrast sweep is red on two counts.** `modal-swarm-clears-AA`
      reports `opened=42/43 nodes=704 bad=1: stock-market:span.@2.26` and
      `missing=[banner-90s]`. Two separate things: (a) one span in the stock
      market sits at 2.26:1 — it is state-dependent, a probe of the freshly
      opened desk at 50M EU finds nothing, so it likely needs prices loaded or
      a loss-coloured P&L to appear; (b) the 90s banner modal could not be
      opened by the sweep at all, so 1 of 43 surfaces is unchecked rather than
      passing. Fix both; do not narrow the sweep to make it green.
      (The rest of the sweep is genuinely good news — `.building-flavor` went
      from 2.16:1 at the audit to 5.09:1 measured now.)
- [ ] **The contrast walk has never seen the ~40 ambient/popup modals.**
      (refill, iter 24-cut; the cheapest slice of the iter-23 BACKLOG entry
      "Three surfaces the contrast walk still cannot reach", which stays in
      BACKLOG for its other two slices.) Phase 8.107's live walk measures the
      BOOT page and whatever the suite happened to leave open; Phase 8.120
      added the eleven pages, the Archive and the Phase 7 screens. That leaves
      the modals — the gacha wheel, the ToS gauntlet, the forced break, the
      captcha, the mortality appraisal, the ad swarm, the chatbot, the reward
      modal — which is the biggest remaining gap BY NODE COUNT and the place
      most of the game's prose actually lives. Reuse the Phase 8.120 loop
      (open, walk EFFECTIVE opacity, `Surface.unmount`) over a list of mount
      entry points, rule on each finding, and lift only to the AA floor.
      Modals that are deliberately unreadable (the mirrored cookie text) need
      a stated exemption, not a lift.

- [ ] **`formatNumber` can print a balance and a price you cannot pay as the
      same string.** (refill, iter 26-cut; from the iter-25 journal follow-up
      (3).) The mantissa goes through `toFixed(1)`, which rounds to nearest —
      so a balance of 1,180 EU and a building priced 1,240 EU both render
      `1.2K`, and the ONLY thing telling the player they cannot afford it is
      the card's disabled state. This is the iter-90 / iter-22 / iter-25
      compared-pair family again, but it is the hardest member: it is twelve
      prices against one balance, repainted every tick, and the two sides are
      rendered by different functions in different panels. Rule on it before
      widening anything — the honest answer may be that the BALANCE is what
      stops being formatted (the iter-25 ruling: the side that is compared
      takes the shape of what it is compared to), not that twelve prices start
      widening against a moving number.

- [ ] **EU is printed in two shapes by panel.** (refill, iter 27-cut; promoted
      from BACKLOG, where it was filed by iter 25-cut's journal follow-up (2).)
      The buildings panel and the HUD balance go through `Game.formatNumber`
      (`1.1K`); the upgrades panel and the sabotage repair button go through
      `toLocaleString` (`1,100 EU`, and `fixCost` reaches 1100). Each panel is
      internally consistent and no single ROW mixes them, which is why iter 25
      ruled it outside its item — but a balance reading `1.1K` beside a repair
      priced `1,100 EU` makes the reader do the same reconciliation the
      leaderboard's gap sentence was making them do, and `formatNumber` rounds
      to nearest, so `1.1K` can mean 1,051 or 1,149. Rule on the house shape
      before changing anything: this is subtraction (two shapes become one),
      not a new formatter, and the iter-25 ruling — the side that is COMPARED
      takes the shape of what it is compared to — is the precedent to apply.

- [ ] **Nothing has ever swept the whole stylesheet for orphans.** (refill,
      iter 28-cut; promoted from BACKLOG, where it was filed by iter 16-cut.)
      Iter 16 deleted the eight dead selectors the queue happened to NAME, out
      of 8,035 lines nobody has ever scanned — so the repo knows those eight
      are gone (Phase 8.114 pins them) and knows nothing at all about the rest.
      The blocker is stated and is the real work: a naive "defined in css/,
      named nowhere in js/" scan false-positives on every class this repo
      builds by concatenation (`.tier-${n}`, `.synergy-tier-badge.tier-1/3`,
      `syn-group-<id>`, the `body[data-phase]` theming), so the item is a
      RULING about how a scan tells a constructed name from a dead one, plus
      whatever that ruling finds. Grow Phase 8.114's per-selector shape rather
      than replacing it, and it strips comments, so it needs the iter-26
      control. If the ruling alone is a session, SPLIT — the sweep is the
      second half.

## BACKLOG — new work, after the cutting

- [ ] **Three surfaces the contrast walk still cannot reach.** Found iter
      23-cut while extending it to Phase 7, the pages and the Archive. Each is
      a different problem, which is why they are one entry and not one fix:
      **The Visit** is a timed eighteen-second cinematic, so a walk has to
      catch it mid-flight rather than open it; the **seven chaos overlays**
      deface the body and two of them (`colorShift`, `invertedControls`) have
      no node at all; and the **~40 ambient/popup modals** are only ever seen
      by Phase 8.107's boot-page walk, i.e. whichever ones the suite happened
      to leave open. The modals are the biggest gap by node count and the
      cheapest to do — the Phase 8.120 page loop (open, walk, `Surface.unmount`)
      is the shape to reuse. **Queued rather than fixed** because forty mounts
      is its own commit and its own gate run, and each finding is a CSS ruling.

- [x] **Nothing has ever swept the whole stylesheet for orphans.** Found
      iter 16-cut. PROMOTED TO NOW (iter 28-cut); this entry is kept only for
      the diagnosis. It deleted the eight selectors the queue happened to
      name — out of 8,035 lines nobody has scanned. **Queued rather than
      fixed** because a naive "class defined in CSS, named nowhere in js/"
      scan will false-positive on every class this repo builds by string
      concatenation (`.tier-${n}`, `.synergy-tier-badge.tier-1/3`,
      `syn-group-<id>`, the phase/category theming), and the real work is
      deciding how a scan tells a constructed name from a dead one. Phase
      8.114's per-selector shape is the assertion to grow, not replace.

- [ ] **Achievement setups that mirror their own check prove nothing.** Found
      iter 12-cut. `cookie_clicker` read `PASS` in every run for months while
      being unearnable, because the suite's setup wrote the same phantom key
      the check read. There are 117 other rows in the achievement sweep and any
      whose `setup` is the check restated is a tautology — it proves the table
      is internally consistent, not that the game can reach the state. Sweep
      them: for each, name the module and line that actually writes the key.
      **Queued rather than fixed** because it is 118 rows across a dozen
      subsystems and each real finding is its own fix with its own writer to
      wire up — it would blow an iteration, and Phase 8.110 assertion 5 already
      fences the specific `_`-prefixed variant of the bug.

- [x] **The contrast sweep did not cover Phase 7 or the pages.** (iter 9-cut.)
      PROMOTED TO NOW (iter 20-cut); this entry is kept only for the diagnosis.
      The live walk in Phase 8.107 measures whatever is on screen when it runs
      — 524 nodes, the boot page plus whatever the suite left open — and a
      separate manual sweep opened 15 modals at Phase 6. The **Phase 7 /
      retention / tombstone / STAY** screens, the eleven `js/pages.js`
      overlays and the Archive ceremony were never in a scan. They are
      deliberately low-contrast in places (the tombstone is meant to be bare,
      `body.phase7-active` drops the whole chrome to `opacity: 0.18`), so this
      needs a RULING about which of those are decorative before it is a fix —
      which is why it is queued rather than done.

- [ ] **The gate's exit code cannot see a failed assertion.** Found iter 8-cut
      while de-flaking. `test-playthrough.js:19589` — `exitCode = report.totalPct
      >= 85 ? 0 : 1`, i.e. FEATURE_MANIFEST coverage only, so a `fail()` in any
      Phase 8.x block prints red and exits 0. That is how `a suspend mid-vanish
      gives the button back` stayed broken across six consecutive accepted
      iterations. Queued rather than fixed because flipping it is a real design
      call with a real risk: the loop's own doctrine says a flaky gate is worse
      than a slow one, and making assertions gate-fatal while any residual flake
      is unproven would start throwing away good iterations. The honest sequence
      is (1) run the suite N times and prove the assertion set is stable, then
      (2) make `fails > 0` exit 1. Do not do (2) before (1).

- [x] **Audit the other side-by-side number pairs for the iter-90 collapse.**
      PROMOTED TO NOW (iter 20-cut); this entry is kept only for the diagnosis.
      Found while fixing the price pair; queued rather than fixed because it is a
      different render path per site and each wants its own assertion. `formatNumber`
      still flattens any two numbers within ~8% of each other above 1000, and the
      building card is not the only place the work prints two of them next to each
      other: the Concessions quota-vs-fee line, the handover Tenure grant beside the
      cost, and the stock desk's P&L. `UI._fmtPricePair` is the shape to reuse.

Ordered by how much each says that nothing else already says (REVIEW.md §5).

- [x] **Three `PAGE ERROR: … (reading 'classList')` in every gate run.**
      PROMOTED TO NOW (iter 18-cut); this entry is kept only for the diagnosis.
      Found iter 85; the same three appear at the same points in the iter-84
      receipt, so this is not new.

- [x] **`updateStats` repaints the tickers Phase 7 deliberately blanked.**
      PROMOTED TO NOW (iter 17-cut); this entry is kept only for the diagnosis.
      Found iter 85, adjacent to the re-cache work. `Retention.dimChrome()`
      sets every `.ticker-val` to an em-dash — "Numbers stop" is the phase's
      thesis — and then `updateStats` writes `state.eu` straight back into
      `els.tickerEU` on the very next `tick` (core-tick is
      activeIn:['active','retention']). Unlike the button label this handle was
      never stale, so the stomp is live in ordinary Phase 7 today. **Queued
      rather than fixed** because it is Retention's chrome contract, not the
      cache: the call is whether `updateStats` stands down wholesale once
      `Game.isQuiet()` or whether Retention owns the blanking on a repaint,
      and the suite reads ticker text in places. Record the ruling in CLAUDE.md.

- [x] **Phase 8.67 assertions 5 and 6 are variant-dependent and red ~1 run in 3.**
      PROMOTED TO NOW (iter 54); this entry is kept only for the diagnosis.
      Found iter 51 (gate log: `an eviction drains the 8s auto-dismiss ... armed=2
      drained=1` and `ACKNOWLEDGE deregisters the notice ... timers=1`; both were
      PASS in gate-49 and gate-50). `Taxes._timersPending()` counts
      `fadeTimer + autoTimer + burstTimer`, but the **bubble burst is deliberately
      NOT node-scoped** — it is a pending EVENT cancelled by the `taxes` Lifecycle
      suspend, never by `onClose` (CLAUDE.md says so explicitly). So whenever
      `showInflation()` randomly rolls the bubble variant, the assertion's
      `drained === 0` can never hold and the block goes red. **The product is
      correct; the accounting is wrong.** The fix is to have the assertion read the
      fade/auto pair apart from the burst — do NOT relax it to `drained <= 1`, which
      would stop catching a genuinely leaked auto-dismiss. **Queued rather than
      fixed** because it is another module's sealed-adjacent test block and needs
      its own commit plus a run that actually rolls a bubble to prove the fix.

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

- [ ] **Phase 8.46's two portfolio assertions went red once, and it is the
      400ms desk race again.** Found iter 69's first gate run:
      `[FAIL] legacy renders — no portfolio element` and
      `[FAIL] mixed portfolio — untouched=true html=`, in a run where the
      assertion immediately above them (`the TRADE button still opens the
      Enrichment Exchange`) PASSED — so the desk did open, and then the block's
      own teardown (`Surface.unmount` + `n.remove()` over every `.page-overlay`)
      plus a re-click plus `sleep(400)` did not get `#stock-portfolio` back in
      time. **It passed on the immediate re-run** (0 FAILs, same tree), so it is
      intermittent, not a regression: `js/stock-market.js`'s first render is
      async behind a real CoinGecko request, and 400ms is a bet on the network.
      Same family as the Phase 8.27 entry below and the same trap — the tempting
      fix is widening the wait, which is weakening a check. The honest fix is to
      poll for the element instead of sleeping a fixed 400ms. **Queued rather
      than fixed** because it is another module's sealed-adjacent test block,
      needs its own commit, and reproducing it means several ~280s gate runs.

- [x] **The other unannounced popup mounts have not been asked to wait.**
      PROMOTED TO NOW (iter 84); this entry is kept only for the diagnosis. Found
      iter 59 while naming the synchronicity evictor. The `popup` layer is
      EXCLUSIVE, so anything that mounts there off a TIMER rather than off a
      player action closes whatever centred modal is open. Synchronicity's 90s
      poller is fixed; the remaining self-triggering popup mounts are
      `Traps.checkDailyBonus()` (2s after init), `PluginPopup.armAdBlockShame()`
      (a modal 60s after the probe) and its 30-minute nag interval, and
      `Fomo.showReturning()` (3s after the `returning` event). All of them are
      early or rare enough that the suite has never caught one, which is exactly
      why they should be checked deliberately rather than waited for. **Queued
      rather than fixed** because it is three other modules and the honest
      question — is "wait for an empty screen" the right rule for an ad-block nag,
      or is interrupting the joke? — is a design call per module, not a cleanup.

      **Queued rather than fixed** because giving it a trigger is content, and
      this lane subtracts; the honest options are a pool entry (a reward gated
      on something earned, not a random dispatch) or deleting it outright, and
      that is a design call, not a cleanup.

- [x] **Phase 8.x `trade refreshes the renamed id` has been red for three gate
      runs.** PROMOTED TO NOW (iter 55); this entry is kept only for the history. `[FAIL] trade refreshes the renamed id - buy=true threw=null
      shown=49,609,009 live=49,609,018 was=50,000,000` in gate-35, gate-36 and
      iter 37's run — the first three logs that carry it, so it is not the old
      once-only intermittent, it started around iter 35. The rendered figure is
      **9 EU behind** the live balance: the desk paints, and then the passive
      workforce earns before the assertion reads. Either the desk re-renders
      from a snapshot taken before the trade settles, or the assertion compares
      a painted string against a balance that has moved — and which one it is
      decides whether the fix is in `js/stock-market.js` or nowhere. The gate
      is exit 0 at 288/288 because the exit code derives from manifest coverage,
      so this does not block, which is exactly why it has survived three runs.
      **Queued rather than fixed** (iter 37) because it is a different subsystem
      from the item being claimed and needs its own commit and its own gate run;
      and because the tempting fix — widening a tolerance — would be weakening a
      check that is catching something. **UPDATE (iter 38): it passed in this
      lane's gate run** (`[PASS] a trade refreshes the balance through the
      renamed id`), so it is intermittent, not a hard regression — the race is
      real but the workforce does not always earn inside the window. Whoever
      takes it should reproduce it before changing anything.

- [ ] **Phase 8.27 `Features.showStockMarket() still opens the desk` went red once.**
      Seen in iter 13's gate run: `alias=function overlay=false` — the alias
      resolved but `#stock-market-page` was not in the DOM 400ms after the call.
      The very next assertion in the same block ("show() is idempotent while the
      desk is open") passed, so the desk did open; it was gone, or not yet there,
      at the moment the first check looked. **It passed in all 12 prior gate
      logs** (`.coldframe/logs/gate-1..12.log`) and the gate stayed exit 0 at
      288/288, so it does not block. Two leads, both about the exclusive `popup`
      layer: Phase 8.26 tears `#democracy-page` down with a bare `overlay.remove()`
      and leaves a stale Surface registration behind, and the desk mount evicts
      whatever else is on that layer. **Queued rather than fixed** because the
      honest fix is diagnosing an intermittent — several gate runs at ~168s each —
      and because widening the 400ms wait would be weakening a check that has
      just caught something, which is the one thing the loop forbids. Related:
      the `Surface.prune()` item below.

- [x] **`purchaseUpgrade` applies all 18 upgrade effects by direct live-object
      mutation.** RETIRED (iter 69) — **STALE**: swept at iter 64 by the
      committing Proxy view (`purchaseUpgrade` hands the effect bodies a Proxy
      whose every write goes through `Game.setState`, committing per write).
      CLAUDE.md's mechanics.js entry records it. Kept only for the diagnosis. Found iter 60 while routing the two paying mechanics ticks
      through `Game.setState`. `purchaseUpgrade` does `state.upgrades[id] = …;
      upgrade.effect(state);` on the object `Game.getState()` hands back and then
      a bare `Game.save()` — so eighteen `effect(state)` bodies (`autoClickRate`,
      `streakShieldActive`, `hasSeenVeil`, `clickDepreciation`,
      `existentialTaxRate`, `yearsLiquidated`, `retroactiveSadness`,
      `clickAuditActive`, `showSunkCost`, `comparisonEngine`, `dopamineThrottle`,
      …) each write straight onto it and nothing emits `stateChange`. **Queued
      rather than fixed** because it is a different path from the timer ticks
      (a player action, not a chain), it is eighteen call sites plus the shared
      applier, and the iter-56 ruling explicitly fenced the effect flags off — so
      it needs its own commit and its own gate run. The honest shape is one
      `setState` at the end of `purchaseUpgrade` over a patch the effects fill,
      not eighteen separate rewrites.

## OVERTURNED

- [x] ~~The Lookalike Audience~~ — previously approved 4–0 to BUILD, now killed
      4–0 by the art-project panel. See REVIEW.md §0. Do not resurrect it
      without a human ruling.

## DONE

- [x] **Two orphan emits fire on the per-tick hot path** (iter 27, cut).
      `buildingAffordable` (from `scanAffordability`) and `buildingGeneration`
      (from `tickGeneration`) deleted from js/buildings.js. RULING: a seam that
      costs nothing until someone uses it stays; a seam that bills the per-tick
      path and duplicates a live channel for the same moment is dead — the
      affordable flag is `Attention.noteAffordable` two lines below, the
      generation payout is the `Game.setState` on the line above, which emits
      `stateChange`. Both moved out of the Phase 8.116 seam whitelist (22 → 20)
      into `deadMirrors`, and both survivors are now exercised live.

- [x] **Every comment-stripping scanner now carries a control** (iter 26-cut).
      The count was 8, not 6 — three more strippers landed after the item was
      written (8.118, and 8.119 twice). One assertion each in Phase 8.112 /
      8.113 / 8.114 / 8.115 / 8.116 / 8.118 / 8.119(x2), the pair 8.107 has
      carried since iter 19: a live occurrence must still be CAUGHT after
      stripping, a quoted one must not leak, and neither may hide behind a
      trailing `//`. **Six of the nine scanners pass by finding NOTHING**, so a
      blinded strip held them green — that is the failure this closes. The two
      that already had a positive control ran it BESIDE the stripper on a raw
      literal, which proves the regex and not the scan; both run THROUGH it now.
      Ruling in CLAUDE.md.

- [x] **A compared pair can be a raw integer beside a formatted one.** (iter 25-cut.)
      Swept every compared pair in the work. RULING: the side that is COMPARED takes
      the shape of what it is compared TO — widening is only for pairs where BOTH
      sides go through `formatNumber`. Three fixes, all in the class: the
      leaderboard's rank column was built from the authored pool order while its EU
      column carries a ±10% jitter (six of seven adjacent pool gaps are narrower than
      that band), so the board printed a #1 poorer than its #2 — rank follows the
      jitter now; the "you overtook them" line named someone the player had NOT
      passed; the gap sentence said "N million EU" against a bare unitless integer;
      and the handover pane's tenure balance was the only rounded figure in a column
      of exact ones. RULED NOT WIDENED (exact on both sides, so the formatter would
      INTRODUCE the bug): the peer-comparison triple, the upgrade SALE pair, the
      battle-pass level/XP cards, the collectibles condition figures, the concession
      quota/fee line, the stock desk. Phase 8.119 8 -> 13 assertions.

- [x] **Rule on the 24 events that are emitted and never listened for.**
      (iter 24-cut.) The scan measured 25, not 24. **RULING: an emit with no
      listener is a SEAM; an emit that DUPLICATES a live one under a retired
      name is dead.** The bus is this work's documented extension point, so a
      broadcast nobody has subscribed to yet is not dead code — but a SECOND
      broadcast of the same moment, named for a module that no longer exists,
      is. Three deleted (5 sites): `currencyUpdate` ×3, the residue of the
      hand-rolled-repaint bug at sites that already write through
      `Game.setState`; and `ascension` / `prestigeUpgrade`, emitted on the line
      beside `handover` / `standingPurchase` for the identical action, each
      with a comment claiming listeners the scan proves never existed. The real
      compatibility mirrors are STATE KEYS and were left alone. The surviving
      22 are pinned in Phase 8.116 as an EQUALITY in three labelled buckets
      (suite-read · error channel · seams), with a negative control, so a new
      unclassified broadcast fails the gate instead of joining a pile.

- [x] **The contrast sweep never covered Phase 7 or the eleven pages.**
      (iter 23-cut.) **RULING: there are two kinds of faint and only one is a
      bug.** Faint-because-hidden is the work — `body.phase7-active` drops the
      chrome to `opacity: 0.18` because the phase's first line is "I turned off
      the numbers", and the `[200 OK]` receipt is a secret whose mechanic is
      being hard to see (exempt at rest; its `:hover` 5.05 and `.caught` 7.80
      states clear AA). Faint-because-nobody-measured is a bug, and the
      tombstone was the worst text in the work at **3.01:1** and **1.83:1** —
      the screen that carries the work's last sentence and the name the player
      gave. Four lifts, each to the AA floor and no further: `.phase7-tombstone`
      #75758a, `.phase7-tomb-sub` #747494, `.phase7-stay-whisper` #697c69, and
      the Archive — the SECOND surface needing its own answer after the cream ad
      card — re-points `--text-muted` to #8c8ca0 on `.archive-stat-card` (its
      warm tint made the global token 4.40) with the ledger badge onto
      `--accent-red-text`. The eleven pages and the retention screen measured
      CLEAN. Phase 8.120, 8/8; the walk reads EFFECTIVE opacity and asserts the
      decorative skip rather than taking it on faith.


- [x] **Audit the other side-by-side number pairs for the iter-90 collapse.**
      (iter 22-cut.) One more site collapsed, and it was worse than the price
      one because the row also states whether the requirement is met: the
      handover pane's two `have / need` rows. After seven handovers the
      interaction requirement is 1125 and every count from 1050 up printed
      `1.1K / 1.1K` beside a `·`; the attendance requirement is always a
      half-minute, so whole-minute rounding hid the last 30 seconds as
      `22m / 22m`. The widening moved to `Game.formatPair` (ui.js's
      `fmtPricePair` is now a delegate) and `fmtDuration(ms, fine)` +
      `fmtDurationPair` do the duration half. RULED NOT WIDENED: the concession
      quota/fee line and the stock desk's P&L never touch `formatNumber` —
      exact integers, so formatting them would introduce the bug. Phase 8.119,
      8/8.



- [x] **`updateStats` repaints the tickers Phase 7 deliberately blanked**
      (iter 20, cut). `Retention.dimChrome()` blanks every `.ticker-val` to an
      em-dash and Phase 7's own first line is "I turned off the numbers"; then
      `js/ui.js`'s `updateStats` wrote `state.eu` back into the ticker on the
      next `tick`, because `core-tick` is activeIn:['active','retention'].
      **RULING: the PAINTER stands down, Retention keeps the blanking** —
      `updateStats` returns early on `chaosQuiet()`, in the FUNCTION rather than
      at its ten call sites, because every node it touches is one of the six
      blanked cells plus the dimmed `#eu-display` and a button label that was
      already Retention's. Blanking on every repaint would be a repaint fighting
      a repaint once a second, forever. Phase 8.117 pins BOTH halves, 8/8; gate
      289/289.

- [x] **The static contrast scan read comments as declarations** (iter 19, cut).
      Phase 8.107's two source-text assertions strip comments before they
      match — `stripCss` for the stylesheet, `stripJs` (leading-marker-only)
      for the 55 script sources — so prose that quotes a banned declaration is
      no longer that declaration. The rule-body walk behind
      `inverted-chips-use-lifted-fill` was stripped too: a CSS comment
      containing a brace desynchronises it. Because stripping can only ever
      make a scan read LESS, two guards were added in the same edit: a reach
      floor (10 sources / 200KB — it actually reads 56 / 1,297,402) and a
      paired positive/negative control (`contrast-scan-ignores-comments`)
      proving the regex still catches a real declaration after stripping,
      still ignores one inside a comment on both syntaxes, and still catches
      one on a line that merely ENDS with `//`. 10/10, was 9/9.

- [x] **Two listeners wired to events nobody sends** (iter 18, cut). The
      `currencyConverted` reward in js/features.js was deleted whole — the
      5-tier exchange it rewarded was cut, so the wholesome dispatch and the
      `FIRST CONVERSION REWARD:` log string were unreachable. A general scan
      (`Game.on(x)` vs `emit(x)`, comments stripped) found exactly one more,
      broken the other way: js/sounds.js listens for `taxCollected` and nothing
      had emitted it since the tax season left features.js, so `playTax()` was a
      cue with no sender — js/taxes.js's PAY handler emits it now, inside the
      `paid` latch. Durable half: **Phase 8.116 `EVENT WIRING TEST`** (7
      assertions), which also pins `Game.on(` as the only subscribe shape so an
      aliased bus cannot go unscanned. Rulings in CLAUDE.md.

- [x] **`--accent-yellow` is used and never defined** (iter 17, cut). Not one
      site but **eight** — six Credits headings in `js/pages.js`, the Paradox of
      Choice title in `js/existential.js` and the HOT SINGLES headline in
      `js/ads.js` — all silently inheriting. Ruled a misspelling rather than a
      missing colour: the palette already holds that hue as `--accent-gold`
      (7.93:1 on `--bg-primary`), so all eight point at it and no ninth token
      was minted. `.foreign-ad-content` re-points it to #7a5c00 like the three
      tokens it already re-points, because gold on cream is 2.4:1. Phase 8.115
      pins the general rule: every `var(--x)` resolves to a definition.

- [x] **~62 lines of orphaned CSS** (iter 16, cut). 73 lines out of
      `css/style.css` (8,108 -> 8,035): the exchange's `.conversion-panel`/
      `.conversion-row`/`.conversion-rate`/`.btn-convert` (plus the
      `.conversion-row` mobile override the queue entry had not spotted), and
      `.settings-notice`/`.setting-note`/`.badge-locked`/
      `.privacy-edit-highlight`. `lastTransmissionClick` left `defaultState()`
      AND went onto the seeded dropped-key deny-list — deleting it alone would
      have let `mergeSave` resurrect it out of every save on disk forever.
      Phase 8.114 `DEAD SELECTOR TEST`, 10/10: each selector gone from the
      stylesheet and unnamed in `js/` + `index.html` (comments stripped on both
      sides), no seeded dropped key is also a default, and the new key is
      deny-listed. Gate GREEN, 289/289, 0 `[FAIL]`, 0 pattern collisions.

- [x] **CLAUDE.md drift** (iter 15-cut) — corrected and, more importantly, PINNED.
      Fixed: sabotage system 9 → **8** (the flashbang is settings-page.js's dark-mode
      answer, not a sabotage); chaos events 6 → **7** (`invertedControls` was never
      listed, and `joeRogan` was written up as "Jim Cramer"); Surface sites
      "69 dynamic" → **44** `Surface.mount` call sites + **3** static `Surface.show`
      toggles; transmissions "11 voiced models" → **9** (two places); chatbot
      "three agents" → **four**; page chrome "eleven pages" → **thirteen overlays**
      (the eleven menu pages plus the logout crawl and the avatar picker); the suite
      line 291/291 (167+118+6) with "0 page errors" → **289/289 (170+113+6) with 3
      known page errors**; "175 `pattern:` values" → **176**; the narrator entry
      claimed ITS pools were cut 181 → 30, which is the transmissions number — the
      dialogue table holds 306 lines, 223 attributed, 10 voices; the features.js
      extraction roster gained taxes.js / existential.js / slider-challenge.js and the
      "Virtual Currency … Exchange" sentence was rejoined (a bold block had been
      wedged through the middle of it).
      **Stale claims, checked and rejected:** `js/sounds.js` IS in the module map
      (line 1631; 760 ln, not 710) and the Democracy Feed DOES have six zones
      including propaganda. Verified-correct while in there: 12 buildings, 36
      concessions, 18 upgrades, 43 feature-pool entries, 114 achievements, 26
      compliments, 5 minigames, 25 quiz questions, 11 menu pages, "300+ narrator
      lines / 10 voiced models / 223 attributed".
      **Durable half:** Phase 8.113 (`GUIDE DRIFT TEST`, 14 assertions) counts the
      source and compares it to the number CLAUDE.md states, and a claim that has
      been reworded away fails too. The drift existed because nothing read the guide
      back.

- [x] **Transmissions bypass the narrator queue and stomp lines mid-type.**
      DONE iter 14-cut. All three emits (click milestone, idle trauma dump,
      phaseChange dump) go through `Narrator.queueMessage` via a `speak()`
      helper; the payload ui.js receives is byte-identical because
      `processQueue` already forwarded `source`/`glitch`/`isTransmission`/
      `isMilestone`. The phaseChange dump's 5s wait is an owned `armPhaseDump()`
      (arm-and-refuse, one pending at a time) drained by the existing
      `transmissions` Lifecycle suspend. Phase 8.112, 9/9.


- [x] (iter 13-cut) **Retune narrator cadence for the 30-line pool.** RULED: the
      guard DAMPS the last pick (weight x0.35), it does not EXCLUDE it — exclusion at
      pool size 2 is strict alternation and would throw the authored weights away
      (Phase 6's idle voice is deliberately 77% "..."). `selectMessage` +
      `getVeilMessage` (narrator.js) and `pickDamped` over TRAUMA_DUMPS/BRAINROT
      (transmissions.js). Idle emitter 30s/60s -> 45s/135s; idle dispatch rates
      0.3/0.15 -> 0.15/0.08. Measured: phase 6 idle repeats 64% -> 39.6%, dominant
      line keeps 66.6%. Phase 8.111, 9/9.

- [x] (iter 12-cut) **The `cookie_clicker` achievement is permanently unearnable**
      — DONE. `js/achievements.js` reads `s.cookieAccepted` now, the key the
      ACCEPT handler actually writes. The misspelling was unearnable by
      CONSTRUCTION, not just by accident: `save()` refuses any key starting
      with `_`, so even a writer would not have survived a reload. Declared
      `cookieAccepted: false` in `defaultState()` so the achievement depends on
      a real schema key rather than one `setState` invents. The suite was
      hiding it — the achievement sweep set the fictional key itself — so that
      setup now exercises the real one. New Phase 8.110 (8 assertions) pins the
      end-to-end path (the real `#cookie-accept` button earns it), the
      negative (the underscore key earns nothing), the reason (a save round
      trip drops `_`-keys and keeps this one), and the GENERAL guard: no
      achievement's `check` may read a `_`-prefixed key, with `_scorchedEarth`
      allow-listed because game.js's `startSession()` rebuilds it from
      localStorage every boot, i.e. it is session-local on purpose.

- [x] (iter 11-cut) **Handover's succession ritual is delivered by a native `confirm()`**
      — DONE. The ritual is a `popup`-layer window on the full Surface
      contract (denied mount returns false before a listener; one fade record
      through `onClose`, which is also the one-dismissal latch; every exit is
      `Surface.unmount`; PROCEED seals through a `sealed` latch and only after
      the window is gone; NOT YET takes focus, Escape declines). No Lifecycle
      subsystem — the leaderboard/mortality/TOS precedent. The 900ms pane
      rebuild is now idempotent (`paintPane` compares the built markup and
      writes nothing when it matches), defers on a live selection, and restores
      focus by stable key when it does write. Phase 8.109, 12/12.


- [x] (iter 10-cut) **Concessions cannot be signed from a keyboard.** The row
      was a bare `div` with a click listener — no role, no tabindex, no keydown
      — so the one permanent, unrefundable decision in the work was mouse-only.
      `.synergy-status` was the opposite failure: `role="button"` + `tabindex="0"`
      with NO handler behind either, a control that takes focus, says it is a
      button and does nothing, while the dead keypress still fed `keyActivations`
      in js/attention.js.
      **Done.** Enter/Space on both; `aria-expanded` + `aria-controls` on the
      header and a `syn-group-<id>` on the group; `role`/`tabindex` only on
      AVAILABLE rows, so locked and signed ones stay out of the tab order;
      `data-sid` on every row; `refocus()` puts focus back after
      `renderBuildings()` tears the list down, falling back to the card header
      when the signed row is gone; `:focus-visible` rings at `--accent-blue-text`
      because the UA default is unfindable on a near-black page. Phase 8.108, 8/8.

- [x] (iter 9-cut) **Body text is failing contrast, including the writing.** Measured on the
      real page: `.building-flavor` and `.synergy-flavor` at **2.16:1** and
      **2.29:1** (11px), `.chart-empty` 2.29:1, `.tab-button` 3.86:1,
      `.building-cps` 4.44:1. AA wants 4.5:1. The flavour text is where most of
      the game's voice lives — "They work for exposure. You work for EU." is
      currently almost invisible. Fix in `css/style.css` by lifting the muted
      tokens, not by enlarging type. Note the irony worth avoiding: this work
      enforces a hard accessibility rule about pricing while its own prose
      fails the basic one.
      **Done.** 358/484 visible text nodes below AA → **0/524**. `--text-muted`
      #4a4a5e→#848498, `--text-secondary` #7a7a8e→#9c9cb0, three `--accent-*-text`
      twins for the 108 `color:` declarations that used the decorative accents,
      13 inverted chips lifted at the FILL, and `.foreign-ad-content` re-points
      the tokens locally because it is the one light surface. Phase 8.107, 9/9.


- [x] (iter 8) **De-flake the gate — it is failing a different test almost every run.**
      Four consecutive full runs produced: stock-market overlay (terminal-mode
      contamination), synergy-pill + ready-cue (state left zeroed by a
      neighbour), the desk balance (live-tick drift), minigame `launch — overlay
      not active`, and avatar-picker `an emoji click writes the avatar` (`btn=false` — the dropdown item or #avatar-grid is absent by the time it runs; VERIFIED working in isolation via Pages.renderMenu() -> [data-action="avatar"] -> #avatar-grid .avatar-option, which writes correctly, so the feature is fine and the ordering is not). Two are now fixed; find the rest. A flaky gate is worse than
      a slow one here — a false red costs the loop an iteration and can block a
      merge. The known causes are (a) tests asserting exact values against a
      tick that never stops, and (b) blocks that leave `narratorPhase` or
      `phase7*` set for whoever runs next.
      **Fixed:** the one reproducible failure left, red on 6 of the 7 recorded
      gate runs and invisible because the suite's exit code keys on manifest
      coverage, not on assertion results: Phase 8.97 assertion 3, `a suspend
      mid-vanish gives the button back` (`locked=false armed=1 opacity=1 pe=`).
      `suspendChaos()` cleared `chaosTimers` and THEN ran the undos, and the
      vanish restore calls `forceButtonTeleport()` at phase >= 5, which arms a
      fresh 3000ms restore into the set the suspend had already drained — so a
      suspend both relocated the button on its way out and leaked one owned
      timer. `armRestore` bodies now take `fromSuspend`, the vanish restore
      skips the teleport on that path, and `suspendChaos` re-drains (bounded,
      5 passes) so nothing filed by an undo survives. Full run after: **0 FAIL**
      lines, 289/289, 3 PAGE ERRORs (the carried baseline).

- [x] (iter 90) **`formatNumber` collapses the comparison the mechanic exists to show.**
      `js/game.js:976-994` + `js/ui.js:526-556`. Above 1000 it renders one
      decimal, so for any surcharge under ~8% the struck-through standard and
      the price charged render as the SAME STRING: `1.2K` beside `1.2K`. The
      whole early ramp and the entire pity-valve decay tail show a strikethrough
      that visibly changes nothing. `fmtRate` already solved this for sub-10
      CPS; the price path needs the same treatment.
      → `fmtPricePair` in js/ui.js widens both numbers together until they
        separate; `Game.formatNumber` grew an optional `decimals` argument that
        changes nothing when omitted. Phase 8.106, 8/8.

- [x] (iter 89) **The pricing banner and the cards quote different surcharges.**
      RULED: the honest number is the one that leaves the balance. The strip is
      computed from the same `priceQuote` calls the cards render from and states
      a band (`surcharge:LO-HI`) when tiers are on different cap ramps. Phase
      8.105, 8/8. Note found on the way: whole-EU flooring widens the real band
      past the factor (fresh intern = +60%, not +56%).

- [x] **The Calibration Check tallied people for ignoring something they were
      never shown.** (iter 5) RULED and recorded in CLAUDE.md: the 15s window
      is 15s of BEING SEEN. `calibrationIgnored` is what Phase 7 reads back as
      retroactive consent, and the single `setTimeout(expireCheck)` ran it down
      wherever the dialog happened to be — scrolled past inside the panel, in a
      tab pane the player had switched away from, in a backgrounded browser
      tab. It is a 250ms poll now (`checkTick`); `checkVisible()` reads
      `isConnected` + `document.hidden` + `offsetParent` + the viewport rect and
      the clock only moves while that holds. `expireCheck()` is untouched and
      still tallies — the rule lives in what decides to CALL it — and its
      opposite number `withdrawCheck()` ends a check unseen for 60s in silence:
      no tally, no log, no emit, cooldown brings the next one back when they are
      looking. Also shipped, per the item: a visible `.calibration-countdown`
      (`aria-hidden` — the reflex clock is not read out loud), an
      `aria-live="polite"`/`aria-atomic` container that is inserted EMPTY and
      populated a beat later so the region actually announces, and
      `scrollIntoView({block:'nearest'})`, instant rather than smooth.
      Verified: `.coldframe/verify` GREEN in 342s rc=0, OVERALL 289/289
      (100.0%) unchanged, new Phase 8.104 block 8/8 PASS, 0 manifest collisions
      against all 176 `pattern:` values.

- [x] **Three popup mounts still interrupt whatever the player is reading.**
      (iter 87) RULED per module and recorded in CLAUDE.md. All three now ask
      `popupLayerBusy()` before mounting, and the difference is what waiting
      costs: the DAILY RATION defers indefinitely on a 10s retry (the day is
      not spent until it lands, so it is still owed tomorrow); the AD-BLOCK
      GUILT MODAL re-arms at its own 60s cadence through `armShame`, because
      persistence IS the joke and a deferral is the joke landing again rather
      than a window silently dying; the FOMO GUILT TRIP retries every 3s
      against a 60s deadline and then drops the absence unbilled, because
      "while you were gone" expires. The 30-minute nag was never a mount.
      Phase 8.103, 8/8 PASS.

- [x] **The music player has no way in** (iter 3, cut). RULED: it is a GIFT,
      not a dispatch. `Media.showMusicPlayer()` does NOT become a feature-pool
      entry — a 1-in-43 weighted coin flip beside the mortality calculator is
      just another dispatch, and the one honest gift in the work cannot arrive
      at random. `offerMusicGift()` in js/features.js's reward section gives it
      ONCE per save (`state.musicGiftGiven`) on a compound `Gates.all` portrait:
      `phase(DEPENDENCE)` AND `sessions(2)` AND `calmClickStreak >= 100` —
      present, and not frantic. It DEFERS rather than spends itself on quiet
      mode, a busy `popup` layer (the synchronicity ruling, iter 59) or a denied
      mount; the flag is written only after `showMusicPlayer()` returns true.
      `MUSIC PLAYER:` kept; `Media`'s Surface/`onClose`, `musicAudio` and the
      `media` subsystem untouched. Recorded in CLAUDE.md under js/media.js.
      Phase 8.102, 8/8. Gate GREEN, 289/289.

- [x] **`UI.cacheDom()` runs once and js/the-visit.js replaces the nodes it
      cached** (iter 85, cut). RULED: ui.js RE-CACHES; the Visit cannot reuse
      the original nodes because `walkAway()` does
      `document.body.innerHTML = ''` (js/retention.js:368) and destroys them.
      `announceRebuild()` emits `domRebuilt` after `mountScaffold()` and again
      after `Retention._enterPhase7()` (`transformClickButton()` clones
      `#click-button`, so one emit is not enough); `cacheDom(true)` refreshes
      and **never demotes a live handle to null** — the scaffold is a minimum
      and a null would throw at the unguarded sites. Found inside the item:
      re-pointing the handle made `updateStats` able to stomp Retention's
      `Hold` label every tick, so the button-label escalation is now guarded on
      `chaosQuiet()`. `timers.sequence`/`timers.drift` and `LINES` untouched.
      Verified by Phase 8.101 (7 assertions); gate 289/289 (100.0%), rc=0.

- [x] **`js/buildings.js` and `js/handover.js` have never been swept** (iter 84,
      cut). Audited both against the four shapes. **buildings.js**: no DOM, no
      Surface mount, and every write already copied before merging — the one
      finding was `checkMilestones`' two bare `setTimeout`s (1500ms/2000ms)
      queueing narrator lines with no handle and no fire-time guard.
      **handover.js**: same audit, same single shape — the ambient memory line
      armed 9000ms off `returning` and 6000ms off `phaseChange`, and
      `phaseChange` fires on the way INTO Phase 7, so only `Narrator`'s own
      entry guard (iter 75) was keeping the line off the tombstone. Both files
      take the arm-and-refuse shape (`armMilestone`/`armMemory`: refuse once
      `Game.isQuiet()`, re-read at FIRE time, drop the record first) under new
      `buildings-milestones` / `handover-memory` Lifecycle subsystems
      (activeIn:`['active']`) registered in each `init()`. **Nothing is put
      back by either, so a suspend never RUNS one.** Price curve, delta cap,
      concession contract, `buildingsRetired`, the three manifest log strings
      and the `axis` rule untouched. Phase 8.100, 8/8; gate 288/288, 0 [FAIL].
      **Every module in the work is now on the timer contract.**

- [x] **The sabotages never stop, and their restores are owned by nobody**
      (iter 82, cut). `js/mechanics.js`: ONE `mechanics-sabotage` Lifecycle
      subsystem (activeIn:`['active']`) whose suspend runs every
      `SABOTAGES[id].remove()` — each `stop*` already undoes its own styles —
      and then drains one timer record; resume puts back exactly what the save
      still holds. The two nested restores go through `armSabRestore` (always
      arms; a suspend clears it AND RUNS it), the 10s `sabotageFixAvailable`
      emit through `armSabotage` (refuses once quiet, re-checks at fire time).
      `applySabotage` (a public export) and `checkSabotageSchedule` refuse once
      `Game.isQuiet()`, and `restoreFromSave`'s branch widened from terminal to
      quiet so a reload onto the retention screen re-arms nothing. Table, ids,
      `fixCost`, `sabotageHistory`, the `sabotageFixAvailable` name and the
      iter-56 `EFFECT_CHAINS` fence untouched. Phase 8.98, 8/8; gate 288/288.


- [x] **The click button's own sabotage has no owner and no mode guard.** (iter 81)
      ONE `chaosTimers` record under a `ui-chaos` Lifecycle subsystem covering all
      nineteen of the file's remaining bare timers. Two shapes: `armRestore` always
      arms and a suspend CLEARS IT AND RUNS IT (the traps.js iter-51 lesson — the
      stranded node here is the primary click button, invisible and unclickable);
      `armChaos` spawns, so it refuses once quiet and a suspend drops it.
      `buttonChaosEffect`/`forceButtonTeleport`/the dodge handler now read the mode.
      Verified by Phase 8.97 (8 assertions), gate GREEN 288/288, 0 [FAIL].

- [x] **The plugin popup installs nothing and owns nothing** (iter 80, cut).
      `js/plugin-popup.js`: the six bare timers now have owners. The INSTALL
      chain (1500/3000/2000ms) is a PER-NODE record in `liveNodes` — ambient
      windows coexist, so two prompts each own their own theatre — drained by
      Surface's `onClose`, `isConnected` re-checked at fire time, and the
      aftermath line re-reads the quiet guard before it speaks. The shared
      `dismiss()` fade is the record's handle and therefore the missing
      one-dismissal-per-window latch. The four chains that SPEAK (60s modal,
      8s narrator, the modal's own 60s recheck, the 15s thank-you) go through
      `armShame`, which refuses once quiet, re-checks at fire time and files
      with the existing `plugin-popup` subsystem; its suspend drains them,
      cancels the re-arm and takes every live window away immediately rather
      than stranding one at opacity 0. `armAdBlockShame` stays ungated on
      purpose — both entry paths are already quiet-guarded and gating it would
      cost the `AD BLOCKER DETECTED:` manifest row. Verified by Phase 8.96
      (8 assertions); gate GREEN, 288/288, 0 FAIL.

- [x] (iter 78) **The ad swarm reschedules itself forever, and every ad orphans its own
      registration.** DONE — `popup-ads` Lifecycle subsystem (activeIn:['active']) owns
      `armNextAd` (refuses once `Game.isQuiet()`, re-checks at FIRE time) plus the cookie
      gate's boot and `panicking` timers; the CTA pair and the fade are one `adTimers`
      record cancelled through Surface's `onClose` and re-checked against `isConnected`;
      the fade record is the one-dismissal latch; every exit is `Surface.unmount`; a
      denied mount and the 120s cooldown both re-arm. Phase 8.94, 8/8, gate 288/288.

- [x] **`js/pages.js` owns the timers it arms** (iter 77, cut). ONE per-overlay
      record — `armPage(overlay, fn, delay)` files the id against its page,
      `runCleanup` drains it on every teardown path (closePage, Surface's
      `onClose`, `createPageOverlay` replacing the node), each body re-checks
      `isConnected` at fire time. Swept: the billing UPDATE/ADD CARD chains
      (800/1800/3000/8000ms + 2000/6000ms) and the card-delete shake, the
      contact ticket's 2000ms response, and the privacy hand-off — which sat
      OUTSIDE its own `_cleanup`, so a page closed during the load crawl still
      armed the module-level `privacyInterval` with its only clearer already
      spent. The two bodies that SPEAK (`CARD ADDITION ATTEMPTED:`,
      `PRIVACY POLICY: Worker disconnected mid-sentence`) re-read
      `Game.isTerminalPhase7()` before they do. `closePage` returns false when
      the page is already fading, so three Back clicks stack one teardown.
      Adjacent: the billing card face threw on a `userProfile` without a
      `displayName` (`profile.displayName.toUpperCase()`), which the suite's own
      state writes produce — it falls back now. `createPageOverlay`'s
      null-on-denial contract, `trackPageVisit`'s `concat`, the page log strings
      and the `SettingsPage` delegate untouched. Verified: Phase 8.93,
      8 passed / 0 failed; whole run 288/288, 0 `[FAIL]`.

- [x] **Phase 7's own screen owns its timers** (iter 76, cut). `js/retention.js`:
      ONE `pending` Set behind `arm(fn, delay)` owns every one-shot (the 4s
      beat, `showLine`'s duration, the STAY whisper, the eternal-symbiosis
      timer, both boot timers) and `clearAllTimers()` drains it; receipts are
      per-node `{node, hide, fade}` records that leave through
      `Surface.unmount` with the pair cancelled by `onClose`, so the phase7
      layer no longer accumulates orphans on the one screen meant to stay open
      forever. The fade record is the one-signature latch — three clicks bill
      `phase7ReceiptsClicked` once. Cut the two dead seams: `confessionIntervalId`
      (declared, cleared, never assigned) and `showLine`'s `Narrator.show` branch
      (that method has never existed). RULING recorded in CLAUDE.md: **no
      Lifecycle subsystem** — the module is the mode's owner and both endings
      drain synchronously. Verified by Phase 8.92, 8/8, OVERALL 288/288.


- [x] (iter 75) **The narrator's queue keeps emitting after the guard says stop.**
      ONE `narrator-queue` Lifecycle subsystem (activeIn:['active']); `processQueue`
      re-checks `Game.isQuiet()` at FIRE time and stands down instead of re-arming;
      the two boot timers go through `armBoot`. **Ruling:** the registration is
      reconciled at `sessionStart` via `Lifecycle.syncAll(Game.getMode())`, because
      `state.mode` is persisted and `refreshMode()` early-returns on a reload straight
      onto a tombstone — so every subsystem registered before the load was stuck on
      the pre-load mode. Verified by Phase 8.91 (8/8); gate GREEN, 288/288, 0 FAILs.

- [x] (iter 74) **The Visit's eighteen-second sequence has an owner.** All 11
      bare `setTimeout`s go through one `timers` record in two scopes — `sequence`
      drained by the overlay's Surface `onClose`, `drift` by the scaffold's (they
      cannot be one set: the handoff unmounts the overlay while the closing lines
      are still pending). `trigger()` mounts first and returns false before the
      flag write and the `PHASE 7.5: The Visit` log; the handoff exit is
      `Surface.unmount`. RULING: the closing lines look `#narrator-text` up LIVE
      and the last two YIELD to any text the Visit did not write, so a confession
      is never stomped. `LINES`/`sealChoices()` untouched. Phase 8.90, 9/9.

- [x] (iter 73) **`features.js` init() schedules six unowned timers, and one of them
      speaks.** Refill (iter 70 — NOW was down to 3). `js/features.js` holds 15
      timers, **zero** Lifecycle subsystems and **zero** mode guards; it was
      hollowed out by the extractions (REVIEW.md §6) and what is left is the
      scheduler, which was never swept. The live one is the SESSION LOYALTY
      reward (`js/features.js:1090`): a bare 15-minute `setTimeout` armed at
      `init()` with no handle and no guard, whose body logs
      `SESSION LOYALTY REWARD: 15 minutes of continuous enrichment` and queues a
      narrator line. Phase 7 needs 3500 clicks AND 30min **cumulative**, so a
      returning player reaches the ending minutes into a session — and a quarter
      hour later the corporate voice thanks them for their continuous enrichment
      on the tombstone. (`Popups.showWholesomeDispatch()` is on Surface and is
      denied; the log and the line are not.) The boot cluster is the same shape:
      2s `Traps.checkDailyBonus`, 5s `PluginPopup.detectAdBlocker`, 5s
      `Media.show90sBanner`, 3s `NewsTicker.show`, 3s `spawnNotificationDots`
      (which logs `NOTIFICATION DOTS:` and narrates) — all armed unconditionally
      at boot, so a reload straight onto a tombstone arms all six. Give
      `js/features.js` ONE `features-boot` Lifecycle subsystem in the house shape
      (activeIn:`['active']`) whose suspend clears every pending record, make
      each body re-check `Game.isQuiet()` at fire time, and refuse to arm the
      boot cluster when the mode is already quiet. **Do not touch
      `dispatchFeature`'s cooldown/rate logic, the feature-pool table, the
      `Game.on('click'…)` wiring, or the log strings** — `SESSION LOYALTY
      REWARD:`, `CLICK MILESTONE:`, `CALM CLICKING REWARD:` and
      `NOTIFICATION DOTS:` are manifest-adjacent and move verbatim.

- [x] (iter 72) **The typewriter finishes its sentence on the tombstone.** Refill (iter 69
      — NOW was down to 3). `js/ui.js` owns 21 timers, **zero** Lifecycle
      subsystems and exactly one mode guard, and that one guard is the reason the
      gap is invisible: `showNarratorMessage` (`js/ui.js:61`) returns early once
      `Game.isQuiet()`, so it looks handled — but the guard is only on ENTRY. The
      30ms typewriter `setInterval` armed at `js/ui.js:75` is cleared by exactly
      one thing: the NEXT call to `showNarratorMessage`. Those calls are
      suppressed in quiet mode. So a line that is mid-type when the mode flips
      (WALK AWAY, STAY, Phase 7 entry) keeps appending one character every 30ms
      into `#narrator-text` — and `js/retention.js:148` writes that SAME node
      directly for its confessions, so the ambient line the guard exists to
      suppress stomps the confession character by character anyway, and on the
      tombstone it types out the last thing the corporate voice had to say. The
      1000ms `glitch` class removal at `js/ui.js:66` is the same unowned shape
      (a suspend mid-flight leaves `.glitch` on the box for the life of the
      page). Give `js/ui.js` ONE `ui-narrator` Lifecycle subsystem (the house
      shape, activeIn:`['active']`) whose suspend clears the typewriter, drops
      `.typing`, finishes the text to its full value rather than leaving it
      truncated, and clears the glitch record; make both timers records that
      re-check `isConnected` at fire time. **Do not touch the attribution bar,
      the veil text or `Game.isQuiet()`'s position at the top of the function** —
      the entry guard is correct, it is just not the whole contract.
      **DONE (iter 72)** — ONE `ui-narrator` Lifecycle subsystem; suspend clears the
      typewriter + the glitch record, drops `.typing`/`.glitch` and finishes the line to
      its full value unless a confession already took the node. Phase 8.88, 8/8, gate
      GREEN 279s, 288/288.


- [x] (iter 71) **The auto-clicker and the idle timer outlive the ending.** Refill
      (iter 68 — NOW was down to 3). `js/game.js` is core, so it has never been
      swept the way the feature modules were, and two of its own chains have no
      owner and no mode guard. `updateAutoClicker()` (`js/game.js:841`) arms an
      interval at `1000 / state.autoClickRate` that does `state.eu++;
      state.lifetimeEU++; updateInvestmentScore(); emit('autoClick', …)` — and
      NOTHING ever stops it. The master tick is a `core-tick` Lifecycle subsystem
      suspended in terminal, so after WALK AWAY the tombstone has no clock — but
      the auto-clicker keeps paying, up to `autoClickRate` EU a second, forever,
      and `js/ui.js:1424` (`Game.on('autoClick', scheduleUpdateStats)`) keeps
      repainting the stats off it. `startIdleTimer()` (`js/game.js:830`) is the
      same shape: a 30s/60s `emit('idle', …)` chain that `js/narrator.js:674`
      turns into `throttledMessage('idle')` — the narrator asking where you went,
      on the screen that exists because you left. Give game.js's two chains ONE
      Lifecycle subsystem in the house shape (activeIn:`['active','retention']`,
      matching `core-tick`) whose suspend clears both and whose resume re-arms
      only what the state actually calls for (`autoClickRate > 0`), and make both
      arming functions refuse once `Game.isQuiet()` is terminal. **Do not touch
      `state.autoClickRate` itself, `updateAutoClicker`'s public export
      (`js/mechanics.js:26`/`:1305` and `startSession` all call it), or the
      `autoClick`/`idle` event names** — three modules listen on them.
      DONE: one `core-chains` Lifecycle subsystem (activeIn active+retention,
      matching `core-tick`); both arming functions refuse once
      `isTerminalPhase7()`; the interval re-checks at fire time; hooks
      non-enumerable. Phase 8.87, 8/8. Gate 288/288, 0 FAIL.


- [x] **The two STATIC toggle modals read the answer** (iter 70, cut).
      `showRewardModal` (`js/ui.js`) and the shop button (`js/collectibles.js`)
      both bail on a denied `Surface.show` before the 30-particle burst, the
      `REWARD ASSESSMENT:` log, the 3s reveal and the grid repaint. The reveal,
      the reroll's 2s re-reveal and the near-miss line are ONE module-level
      record cancelled through Surface's `onClose` (the `popup` layer is
      exclusive) and re-checked at fire time — an eviction used to keep talking
      about a prize nobody could see. **Two more found inside the item and
      fixed here:** (1) `Surface.hide()` fell through to `close()`'s
      `removeChild` for a node not in the registry, so the first DISMISS after
      an eviction tore `#reward-modal` out of index.html **for the life of the
      page** — hide() is show()'s counterpart and now un-toggles, never
      detaches; (2) WALK AWAY wipes the body, so `showRewardModal`/`rewardOpen`
      refuse an orphaned node. Verified by Phase 8.86 (8 assertions).


- [x] **`js/sounds.js` nags the tombstone from the title bar.** Refill (iter 66
      — NOW was down to 3). The module is not in CLAUDE.md's structure list and
      has never been swept: it owns four `setInterval` chains and has no
      Lifecycle subsystem and no `Game.isQuiet()` guard anywhere. `sendNotification`
      DOES check `Game.isTerminalPhase7()` (~ln 580), which is exactly why the gap
      next to it is invisible: `startTitleCycle()` (~ln 528) does not. Hide the tab
      after an ending and a 2s interval writes `we noticed you left` /
      `was it something we said` / `please` / `...` into `document.title` forever —
      the retention voice, still asking, after the player has walked away and the
      page is a tombstone. The ambient drone's drift + cutout intervals
      (~ln 466/473) are the same shape: `startAmbient` is re-armed on every
      `phaseChange` and nothing stands it down for retention/terminal. Give the
      module ONE `sounds` Lifecycle subsystem (the house shape) whose suspend
      calls `stopAmbient()` + `stopTitleCycle()`, make `startTitleCycle`/
      `startAmbient` refuse to arm once `Game.isQuiet()`, and leave `updateTitle()`
      free to restore a base title. **Do not touch `PHASE_TITLES`,
      `HIDDEN_MESSAGES`, `flashTitle` or any `play*` cue** — the sounds are the
      joke and are triggered by player action, not by a timer.
      **DONE (iter 69).** One `sounds` Lifecycle subsystem (activeIn:['active'])
      whose suspend runs `stopAmbient()` + `stopTitleCycle()` and puts
      `getBaseTitle()` back by hand (stopTitleCycle's own `updateTitle()` is a
      no-op while the tab is hidden, which is exactly when the nag is up); both
      `startTitleCycle` and `startAmbient` refuse to arm once `Game.isQuiet()`,
      and `startAmbient` still stands the live drone down first. `PHASE_TITLES`,
      `HIDDEN_MESSAGES`, `flashTitle` and every `play*` cue untouched. Six
      NON-ENUMERABLE hooks; Phase 8.85, 7/7. **The global is `SoundEngine`.**


- [x] **`js/narrator.js` latches one-shot lines by pushing into the live
      state array.** Refill (iter 65 — NOW was down to 3). Found by re-running
      the iter-63 scan with the INLINE binding shape the first pass missed
      (`Game.getState().k.push(...)`, no intermediate `const`): `js/narrator.js:542`
      does `Game.getState().narratorMessagesShown.push(msg.text)` and
      `js/narrator.js:517` reads that same array back as the one-shot guard. It is
      the only remaining hit of that shape in `js/`. The push lands on the object
      `getState()` hands back, so nothing emits `stateChange` and the array is
      persisted only because the serializer happens to walk the same reference —
      and the write happens inside `pickMessage`, a PURE-looking selector called
      from the render path, so a listener that re-enters mid-selection sees a
      latch the merge never sanctioned. `narratorMessagesShown` is a nested array
      (`js/game.js:68`), so it goes through `Game.setState` WHOLE (concat, do not
      splice in place). Keep the one-shot contract exactly: a line latches when it
      is CHOSEN, not when it is rendered, and `includes(msg.text)` stays the guard.
      **DONE (iter 68)** — `shownOneShots()`/`latchOneShot()` route the latch
      through `Game.setState` with `concat`; the unreachable `eligible[0]`
      fallback latches too. Verified by Phase 8.84 (7 assertions).


- [x] **`js/transmissions.js` and `js/mechanics.js` write three small keys by
      live-object mutation.** Found by the iter-63 scan, queued rather than
      fixed because they are two different modules and neither is on the path
      the iter-63 item claimed. `js/transmissions.js:452/462` seeds
      `state.milestonesSeen` and `state.transmissionsShown` on the object
      `getState()` hands back; `js/mechanics.js:610` does
      `state.sabotageHistory.push({id, time})`. All three are nested objects, so
      they go through `setState` whole. Low visibility (nothing paints off them),
      which is why they are here and not in NOW.
      DONE (iter 67). Five sites, not three — the claimed line in
      `applySabotage` was one of a PAIR (`state.sabotages[id] = true`), and
      `fixSabotage`'s `delete state.sabotages[id]` and `doReroll`'s
      `state.rerollsUsed++` are the same shape in the same file. All five go
      through `Game.setState` now, nested containers passed whole (spread /
      `concat`), scalars read at write time. Six achievements read those keys.
      Verified by Phase 8.83 (7 assertions).


- [x] **`js/mechanics.js` upgrade effects commit through `Game.setState`**
      (iter 64, cut). `purchaseUpgrade` handed `Game.getState()` to all 18
      `effect(state)` bodies, so every flag they write landed on the live object
      with nothing emitting `stateChange` — on a PLAYER-ACTION path, so the HUD,
      the shop and the owned list sat on the old numbers until the next master
      tick. The bodies are handed a **committing view** now (a Proxy: reads fall
      through to the live state, every write goes through `Game.setState`), and
      it commits per write rather than once at the end because `autoClicker`
      calls `Game.updateAutoClicker()` in the same breath and that re-times the
      interval off the LIVE rate — nothing else ever calls it again, so a
      deferred commit would have left the old rate armed until reload. The
      nested `upgrades` tally is passed whole instead of incremented in place.
      Effect flag names, `EFFECT_CHAINS`, `clearEffectTimer` and the spend path
      untouched. Phase 8.80, 7/7.

- [x] **`js/collectibles.js` tallies through `Game.setState`** (iter 63, cut).
      `buy()` pushed into the live `state.collectibles` and bumped
      `totalCollectiblesBought` on the object `getState()` hands back — after
      `spendEU` had moved the balance underneath that snapshot — and both death
      paths in `tickDegradation` wrote `totalCollectiblesDead` the same way, so
      nothing emitted `stateChange`. The tick now copies every item, decays the
      copies and writes the whole array back through ONE `setState`, with the
      narrator lines and `collectibleDied` emits held until after that write; a
      tick with nothing to decay writes nothing. EU side, death causes, comment
      pools and event names untouched. `_tickDegradation` is a non-enumerable
      test hook. Phase 8.79, 7/7.


- [x] **Sweep the suite for the stale-paint assertion shape** (iter 62, cut).
      7 sites found, 7 fixed; 0 left. The shape: a value captured on one side of
      an `await` and compared against a balance read on the other, where the 1s
      master tick earns passive CPS inside the wait. `js/stock-market.js`'s BUY
      (`spent % 500 === 0`), the mortality colliding-key sale and the one-sale-
      per-visit refusal, both tax assertions (`after === 1250000 - bill` and
      `paid === spent`), the slider payout's 1000-EU baseline taken before a
      1150ms preview, and the traps' terminal-silence equality. Every handler
      involved is synchronous, so each fix moves the paired read into the
      click's OWN turn — **no tolerance widened, no wait lengthened, no wait
      removed**, and the sleeps stay where they were for the DOM checks that
      still need them. The two sites iter 58 already fixed (Phase 8.52's painted
      `#stock-balance-eu` pair) were re-checked and are correct. Scanners kept in
      the journal entry so the next sweep is a grep, not a re-derivation.

- [x] **`js/features.js` pays the streak reward by direct live-object mutation**
      (iter 61, cut). The `streakContinue` handler's `s.eu += bonus` /
      `s.lifetimeEU += bonus`, the `notificationDotsActive` write and both
      `calmClickStreak` writes now go through `Game.setState`, read at fire
      time. The module-local `calmStreak` mirror is DELETED — `state.calmClickStreak`
      is the only counter, so a save restore can no longer disagree with the
      reward. Reward content and the `STREAK REWARD` / `CALM CLICKING REWARD`
      log strings untouched. New Phase 8.78 block, 7 assertions, all green;
      manifest ceiling unchanged at 288.

- [x] (iter 60) **`js/mechanics.js` pays and bills by direct live-object mutation.** Refill
      (iter 57 — NOW was down to 3), from JOURNAL iter 56 follow-up (2), which
      recorded it deliberately unfixed so a lifecycle change would not become an
      economy change. The wu wei tick writes `state.eu` / `state.lifetimeEU` and
      the Temporal Liquidation tick writes `state.yearsLiquidated` straight onto
      the object `Game.getState()` hands back, then leans on the serializer to
      persist it — the house rule everywhere else in the work is `Game.setState`,
      **read at fire time**, precisely because a value captured before a timer
      fires rolls back whatever the passive workforce earned in between (the
      taxes.js / Protocol Plus / slider-challenge shape). Both chains now run
      under the `mechanics-effects` subsystem, so the windows are bounded, but a
      snapshot payout is still a snapshot payout. Route both through
      `Game.setState`, re-reading the live balance in the tick, and check the HUD
      actually moves (a direct write leaves the display stale until the next
      tick, which is how the traps.js ration bug read). **Do not touch the effect
      flags, the chain table or `clearEffectTimer`** — that ground was settled in
      iter 56.
      **DONE (iter 60).** Both ticks read at fire time and write through
      `Game.setState`; both were hoisted to module-level functions so the payout
      is drivable. Phase 8.77, 7 assertions, all green. The
      `upgrade.effect(state)` table is a different path and was left alone —
      filed to BACKLOG.


- [x] (iter 59) **The intermittent popup-eviction class: Phase 8.53 and Phase 8.27
      both go red ~1 run in 3.** Evictor NAMED before anything changed, with a
      deterministic repro: `js/synchronicity.js`'s once-per-save firing mounts on
      the EXCLUSIVE `popup` layer from a 90s poller, at a moment set by a USGS
      network call — so it closes whatever centred modal the suite (or the player)
      just opened. Repro with the TOS up: `before=true fired=true after=false`.
      It is a real product bug, not test flake: the one thing in the work that
      gets exactly one chance was taking the screen off something the player
      opened themselves. Fixed by making it WAIT — `popupLayerBusy()` in
      `eligible()` and again inside `show()` after the await and before the mount
      — and a refusal spends nothing, so the firing defers to the next tick rather
      than burning. No wait widened, no check relaxed. Phase 8.73 8 -> 10
      assertions; gate GREEN 271s, 288/288, 0 `[FAIL]` in the whole run.

- [x] (iter 57) **Phase 8.67 assertions 5 and 6 counted a non-node-scoped timer.**
      `_timersPending()` folded the 30s bubble burst in with the notice's own fade
      and auto-dismiss, so whenever `showInflation()` rolled the BUBBLE variant
      `drained === 0` could not hold and the block went red ~1 run in 3. Split the
      ACCOUNTING, not the product: `_nodeTimersPending()` (fade + auto) and
      `_burstPending()` alongside the unchanged total, and assertions 5/6 now FORCE
      the bubble variant (`Math.random = () => 0.9`) so the hard path runs every run
      instead of one in three. Assertion 5 also asserts the burst SURVIVES the
      eviction — that is the design, not a leak. Nothing was relaxed.
      Gate GREEN 275s, Phase 8.67 7/7, 0 `[FAIL]` in the whole run, 288/288.


- [x] **`js/mechanics.js` — six `effectTimers` chains have no Lifecycle owner.**
      DONE iter 56. ONE `mechanics-effects` subsystem (activeIn:['active']) now owns
      `gaslight`, `comparison`, `analytics`, `sunkCost`, `wuWei` and `yearsLiquidated`
      through the `EFFECT_CHAINS` table: suspend runs every `clearEffectTimer`, resume
      re-arms only the chains whose upgrade is owned. The NODES were left alone as ruled
      (the comparison toast, `#analytics-eye`, `#sunk-cost-bar` stay documented Surface
      exceptions) and `clearEffectTimer` was left alone as ruled. Two things found inside
      the item and fixed with it: the gaslight flash's 5s restore was an UNOWNED timer that
      repainted a balance captured five seconds earlier (a suspend inside the window left
      the fake number up for good — it is `gaslightRestore` now, reads live at fire time,
      and suspend restores it), and `startWuWeiEngine` added a `playerClicked` listener on
      EVERY call, which a resume path would have multiplied. Phase 8.76, 7/7.

- [x] **Audit `js/forced-break.js` — `mountModal()` discards its own mount.**
      DONE iter 55. The lock is taken AFTER the mount now: `mountModal()` returns
      false on a denial, all five variants bail on it before a listener or a
      timer, and `show()` returns false before the narrator line and the
      `FORCED BREAK:` log. The 100ms focus, the completion unlock, the 300ms
      fade, the cooling period's 1s interval and the hold task's 100ms interval
      are ONE module-level `timers` record drained by `onClose` and by the
      watchdog, each re-checking `isConnected` at fire time; the watchdog stays a
      watchdog. `done` is a separate latch from the lock. Both `FORCED BREAK:`
      and `PATIENCE CALIBRATION:` ARE manifest rows (grepped) and moved verbatim.
      Phase 8.75, 7/7; Phase 8.32 still 7/7.


- [x] **Audit `js/terms-of-service.js` — the gauntlet ignores its own mount.** (iter 54)
      `show()` returns false and says nothing on a denied mount; the 300ms fade and the
      500ms `tos-shake` are one owned module-level pair drained by `onClose`; one unmount
      on the accept exit; `#tos-modal` gives it a DOM "is one already up?" check.
      `TOS ACCEPTED:` IS a manifest row (test-playthrough.js:60) — verified, moved
      verbatim. RULING: no Lifecycle subsystem. Phase 8.74, 7/7.


- [x] (iter 53) **`js/synchronicity.js` is on the Surface contract.** `render()`
      returns **null** on a denial and `show()` returns **false** before the
      `synchSeen` write, the `SYNCHRONICITY:` log and `stopPoller()` — a denied
      mount used to permanently burn the once-per-save firing with the flag on
      disk. One module-level 300ms fade (the `popup` layer is exclusive),
      cancelled through `onClose`, `isConnected`-checked at fire time, doubling
      as the one-dismissal-per-report latch; both bare `.remove()` exits (the
      reopen eviction above the mount, and the close timeout owned by nobody)
      are `Surface.unmount`. **RULING: no additional Lifecycle subsystem** — the
      leaderboard / stock-market / democracy-promo / mortality precedent; the
      poller is already the `synch-once` subsystem. `SYNCHRONICITY:` is **NOT**
      a manifest row (checked against all 175 `pattern:` values); it moved
      verbatim anyway. Test hooks `_fadePending`/`_liveModal` non-enumerable.
      Verified by Phase 8.73 (8 assertions, 8/8).

- [x] (iter 52) **`js/mortality.js` is on the Surface contract.** `show()` returns
      false and says nothing on a denied mount (the `MORTALITY CALCULATOR:` log
      was the function's first statement, above the mount); the 100ms focus timer
      and a new 300ms fade are ONE module-level pair cancelled through `onClose`;
      the double `Surface.unmount(modal); modal.remove();` exit is one unmount.
      RULING: no Lifecycle subsystem. Phase 8.72, 7/7.

- [x] **Audit the Open Source Guilt banner in `js/mechanics.js`** (iter 51,
      cut). It was off Surface entirely, so the terminal suppressor never saw an
      INTERACTIVE banner (a `.guilt-dismiss` button that logs) and the 60-120s
      tick kept raising new ones onto the tombstone. Now an `ambient` window:
      `raiseGuiltBanner()` returns false before a node, a listener, a timer or a
      log, and a denied mount does not re-arm the tick. Ambient windows coexist,
      so the 10ms reveal / 400ms fade / 15s auto-dismiss are ONE PER-NODE record
      in a `liveGuilt` Set (browser-audit shape), drained by `onClose` and
      re-checked against `isConnected`; every exit is `Surface.unmount`, and the
      fade record is the one-dismissal-per-banner latch. New `open-source-guilt`
      Lifecycle subsystem (activeIn:['active']) stands the guilt down into
      retention. `GUILT:` is **not** a manifest row (the queue was right to say
      "grep it") — moved verbatim anyway. Phase 8.71, 7/7.

- [x] **Audit `js/transmissions.js` — the brainrot popup is on the Surface
      contract** (iter 49, cut). `showBrainrot()` was the carry-on-regardless
      mount: a denial in terminal still wired `#brainrot-close`, armed a 15s
      auto-dismiss and logged `BRAINROT:` onto the tombstone. It returns
      true/false and bails before a listener, a timer or a line; the fade and
      the auto-dismiss are PER-NODE records (`ambient` popups coexist),
      cancelled through `onClose` and by a `transmissions` Lifecycle subsystem;
      both bare `popup.remove()` exits are `Surface.unmount` after the fade, and
      three close clicks stack one fade. Phase 8.69, 7/7; suite 288/288.

- [x] **Audit `js/taxes.js` — the fiscal desk is on the Surface contract**
      (iter 47, cut). `present()` returned nothing, so both entry points carried
      on regardless of a denied mount, and the devaluation events called
      `Game.setState` BEFORE the modal — a suppressed mount in terminal took
      15–40% of the balance in silence. Mount first, return false before a state
      change, a line, a log or a listener; the 300ms fade and the 8s
      auto-dismiss are one owned pair cancelled through `onClose`; the 30s
      bubble burst never stacks and is cancelled by a `taxes` Lifecycle
      subsystem. Phase 8.67, 7/7; suite 288/288.

- [x] **Audit `js/chatbot.js` — customer service is on the Surface
      contract.** (iter 46) `show()` returns **false** and says nothing at all
      on a denied mount: it was the `if (typeof Surface !== 'undefined')
      Surface.mount(...) else appendChild` shape, so a denied mount in terminal
      still bound five listeners, logged `CHATBOT:` and queued two narrator
      lines onto the tombstone — and `messagesEl`/`optionsEl` were read off
      `document` by global id, so on a denied mount they were `null` and the
      first option click threw (they are scoped to the widget now, proven with
      a decoy earlier in document order). **The reply chain had no owner** — a
      1.5–4s beat nested with a 500ms option re-arm, so an evicted widget kept
      writing into a detached node and a reply in flight could put the options
      back AFTER the goodbye; every timer, the goodbye's 1500ms + 300ms
      included, is a record on ONE live widget, cancelled through Surface's
      `onClose`, by a `chatbot` Lifecycle subsystem (activeIn:['active']) and by
      the close button before it speaks, re-checked against `isConnected` at
      fire time. `endWidget()` is idempotent and clears `live` FIRST so the
      unmount cannot re-enter through the `onClose` it is about to fire. The
      goodbye's `Surface.unmount(widget); widget.remove();` is one unmount. The
      DOM-based "am I open?" check was kept. Test hooks are non-enumerable —
      Phase 8.29 asserts `Object.keys(Chatbot)` is exactly `show`. **The queue
      entry was right this time:** `CHATBOT:` IS a manifest row (line 51).
      Phase 8.66, 7 assertions, all green.

- [x] **Audit `js/popups.js` — the six fact modals are on the Surface
      contract.** (iter 45) `renderCategoryModal` read what `Surface.mount`
      returns: it returns **false** before a node, a debt ticker, a listener, a
      `<CATEGORY> FACT:` log, an acknowledgement or an EU bonus, and the six
      `show*` functions return the promise so a denial is observable. **The
      national-debt `setInterval` had no owner** — cleared ONLY by the
      acknowledge handler, so a modal evicted off the exclusive `popup` layer
      incremented the debt five times a second into a detached node for the rest
      of the page's life; it and the 300ms fade are one module-level pair
      cancelled through Surface's `onClose`, re-checked against `isConnected` at
      fire time. Every exit is `Surface.unmount` (the reopen path and the
      acknowledge fade were both bare `.remove()`), and the wholesome bonus goes
      through `Game.setState` read at click time instead of `state.eu += bonus`
      on the live object. **RULING: no Lifecycle subsystem** — the modal is on
      the `popup` layer, which retention's `clearExcept(['phase7','system'])`
      sweeps (firing `onClose`), and the module owns no other timer.
      **Correction:** `FACT ACKNOWLEDGED` is NOT a manifest row (the queue entry
      claimed it was); only the six `… FACT:` labels are. Moved verbatim anyway.
      Verified by Phase 8.65, 7/7.

- [x] **Audit `js/chaos.js` — the six chaos events are on the Surface
      contract.** (iter 44) All four mounts read what `Surface.mount` returns
      and the whole setup sits BELOW them: `triggerChaos()` returns `false`
      before a log, a state bump, a narrator line, a timer or a body style —
      `CHAOS EVENT:` used to be logged NINE lines above the container mount, so
      a suppressed event announced itself, defaced the body and ran its entire
      setup against nodes that never surfaced. **RULING: no chaos event starts
      once `Game.isQuiet()`.** Chaos is sabotage and sabotage stops in Phase 7;
      the poller was already `activeIn:['active']`, but the feature pool's
      `triggerRandom` was a way in that ignored the mode, and two events
      (`colorShift`, `invertedControls`) have no node at all, so Surface could
      never have denied them. ONE live record replaces the `chaosActive`
      boolean and owns the container, the floating close button, the countdown
      interval, the close-button reveal and the 10s auto-end — all three timers
      were owned by nobody, so an evicted event kept counting down into a
      detached node and logged `CHAOS EVENT ENDED:` against it. Every exit is
      `Surface.unmount` (four bare `.remove()` calls orphaned the registration
      for `prune()`), `endChaos()` is idempotent and reachable from the close
      button, the auto-end and every node's `onClose`, the countdown is scoped
      to its own container instead of the global `#chaos-timer`, the matrix rain
      bails the frame its canvas leaves the DOM, and the Lifecycle subsystem's
      suspend now stands a live event down instead of only stopping the poller.
      `endChaos` re-reads the terminal guard before it speaks. **Correction to
      the queue entry:** `CHAOS EVENT ENDED:` is NOT a manifest row (only
      `CHAOS EVENT:` is — `grep -n "pattern: 'CHAOS" test-playthrough.js`);
      moved verbatim regardless. Phase 8.64, 7 assertions, all green.

- [x] **Audit `js/browser-audit.js` — the pentest report is on the Surface
      contract.** (iter 43) Both mounts read what `Surface.mount` returns:
      `showReport()` resolves **false** and `showFinding()` returns **false**
      before a listener, a log or a narrator line — a denied report used to wire
      `#audit-close` and announce `SECURITY AUDIT:` with a line behind it, and a
      denied finding armed a 12s auto-dismiss against a node that never
      surfaced. The report keeps ONE module-level fade record (one node on the
      exclusive `popup` layer; it doubles as the one-fade-per-click latch, so
      three ACKNOWLEDGE clicks stack one teardown); a finding's fade AND its
      auto-dismiss are **per-node**, because `ambient` popups coexist by design
      and a module-level record would let one popup cancel another's. Everything
      is cancelled through Surface's `onClose` and by a `browser-audit`
      Lifecycle subsystem (activeIn:['active']); every exit is `Surface.unmount`
      after the fade; the auto-dismiss re-checks `isConnected` at fire time.
      **RULING (iter 43) — the test hooks are NON-ENUMERABLE.** The sealed suite
      asserts `Object.keys(BrowserAudit).sort().join(',') === 'run,showFinding,
      showReport'` EXACTLY, with none of the `k[0] !== '_'` filtering the
      leaderboard block does, so `_fadePending`/`_findingsPending`/`_closeLive`
      are attached with `Object.defineProperty(..., { enumerable: false })`.
      Adding them to the returned literal would have turned a green sealed
      assertion red; weakening the assertion was not an option. Verified:
      Phase 8.63 7/7, playthrough 288/288, 0 `[FAIL]`.

- [x] **Audit `js/archive.js` — the export ceremony is off the Surface contract.**
      DONE iter 42. All three marks fixed in the established shape: the ceremony
      returns `false` and says nothing at all on a denied mount (no listener, no
      export tally, no `ARCHIVE EXPORT REQUESTED:`, no `archiveExported` emit,
      no narrator line — all five ran above the mount); every exit is
      `Surface.unmount` after an owned 400ms fade, cancelled through `onClose`,
      which doubles as the one-dismissal latch; the reopen path leaves through
      `closeLive()`. **RULING: no Lifecycle subsystem** — the ceremony owns no
      other timer, and the capture side (focus/input/blur + the 5s sweep) must
      keep recording in retention and terminal, so gating the module would be
      wrong. **Correction to this entry:** `ARCHIVE EXPORT REQUESTED:` and
      `ARCHIVE:` are NOT manifest rows — the suite matches neither (grep for
      `ARCHIVE` over test-playthrough.js returns nothing outside the new block).
      Moved verbatim anyway. Phase 8.62, 7/7.

- [x] **The three minigame overlays are on the Surface contract** (iter 41,
      cut). All three marks in `js/minigames.js` fixed: `launchRandom`/
      `launchQuiz`/`launchCYOA` ignored what `Surface.mount` returned and went
      on to wire listeners, log `MINIGAME:` / `INTERROGATION: Quiz launched` /
      `CYOA: Historical Archive launched` and narrate — the CYOA's
      declassification line was queued BEFORE the mount — so all three announced
      themselves onto the tombstone; each returns `false` and says nothing at all
      now, `true` on a live open. Every exit is `Surface.unmount` after the fade
      (all three were a bare `overlay.remove()` inside a 300ms `setTimeout`),
      one owned fade per overlay, cancelled through `onClose`. The betrayal
      `requestAnimationFrame` chain was owned by nobody — one module-level
      record now, cancelled through `onClose` and by a `minigames` Lifecycle
      subsystem (activeIn:['active']), re-checking `isConnected` at fire time.
      Found and fixed inside the item: the three latches
      (`activeGame`/`quizActive`/`cyoaActive`) were taken ABOVE the mount and
      released only by their own dismiss handlers, so an eviction off the
      exclusive `popup` layer left one set forever and nothing could launch
      again; `lastQuizDate` was written above the mount, so a denied mount burned
      the day's interrogation; the quiz reward and the CYOA's `minigamesPlayed`
      tally both went through direct mutation on the live object (the reward with
      a hand-rolled `Game.emit('stateChange')`), so neither reached the save.
      Verified by a new Phase 8.61 block, 7/7.

- [x] **The ranking is on the Surface contract** (iter 40, cut). Three marks in
      `js/leaderboard.js`, all fixed: `show()` ignored what `Surface.mount`
      returned and went on to wire the close listener, log `LEADERBOARD: Subject
      viewed ranking …` and narrate the player's rank onto the tombstone — it
      returns `false` and says nothing at all now, `true` on a live open, and the
      rank arithmetic stays silent and runs either way; ACCEPT RANKING was a bare
      `modal.remove()` inside a 300ms `setTimeout` and the reopen path
      `.remove()`d the old node by global id, both orphaning the registration for
      `prune()` — every exit is `Surface.unmount` after the fade; and the fade
      timer was owned by nobody, so it fired against an evicted node — it is ONE
      module-level record cancelled through Surface's `onClose`, and three CLOSE
      clicks stack one fade. Done inside the item: `UI.logAction`/
      `Narrator.queueMessage` are guarded like every other module's, and the
      `Features.showLeaderboard` delegate forwards the return value instead of
      swallowing it. **Ruling:** the ranking owns no other timer and no state of
      its own, so it gets NO Lifecycle subsystem — retention's `clearExcept`
      sweeps the `popup` layer and the suppressor denies anything after it.
      Phase 8.60, 7 assertions, 7/7.

- [x] **`js/cohort.js` is on the Surface contract** (iter 39, cut). `showPage()`
      ignored what `Surface.mount` returned, so a mount denied by the terminal
      suppressor still wired both buttons and logged `COHORT: Subject filed
      under Cluster …` — and it had already moved `cohortViewCount` two
      statements earlier, before the node existed. It returns `false` before a
      listener, a log or a tally now, and `true` on a live open; the
      classification itself is silent arithmetic and runs either way. The
      reopen path (`old.remove()`) and CLOSE (a bare `modal.remove()` inside a
      300ms `setTimeout`) both orphaned the registration for `prune()` — every
      exit is `Surface.unmount` after the fade, with the fade owned and
      cancelled through `onClose`. RE-RUN's 250ms reopen was owned by nobody: an
      evicted report re-opened itself on top of whatever evicted it, and a
      second click stacked a second reopen and a second `cohortRerunCount`. One
      module-level record now, cancelled through `onClose` and by a `cohort`
      Lifecycle subsystem (activeIn:['active']). Both buttons are looked up on
      the modal, not on `document`. Phase 8.59, 7 assertions, 7/7.

- [x] **`createPageOverlay` is on the Surface contract** (iter 38, cut). It
      handed back the overlay node unconditionally, so once
      `Game.isTerminalPhase7()` the Surface suppressor denied the mount and ten
      pages painted into a detached node, wired listeners and logged their page
      row onto the tombstone. It returns `null` now, and all **twelve** entry
      points (the eleven pages plus `handleLogout`) create the overlay FIRST and
      bail before a line, a log, a visit or a listener — returning `false`, or
      `true` on a live open. Moving `trackPageVisit`/`UI.logAction` after the
      mount was the load-bearing half: they were the first statements of most of
      these functions. Done inside the item: a page's `overlay._cleanup` now runs
      on the Surface-driven path too (at most once, whichever teardown gets there
      first), because it previously fired only through `closePage` and through
      `createPageOverlay` replacing the node — so an eviction off the exclusive
      `popup` layer left the logout page's sixteen-second status crawl writing
      `LOGOUT DENIED` into a node nobody could see; that interval and its verdict
      timer are one `_cleanup` record with `isConnected` re-checked at fire time.
      `securityPageViews` moved off a direct mutation onto `Game.setState`.
      Phase 8.58, 7 assertions, 7/7.

- [x] **The Eternal Season is on the Surface contract** (iter 37, cut). Four
      marks in `js/battlepass.js`, all fixed: `show()` ignored what
      `Surface.mount` returned and went on to wire three listeners, grant XP,
      narrate and log `BATTLE PASS: Eternal Season Pass opened` onto the
      tombstone — it returns false and says nothing at all now; the 1s
      countdown polled the DOM for its own node and the nested
      premium-payment chain was owned by nobody, so an evicted modal kept
      writing into a detached node and logged the payment error and the
      arbitrary season reset against it — both are module-level records
      cancelled through `onClose` and by a `battlepass` Lifecycle subsystem,
      with `isConnected` re-checked at fire time; the reopen path and ENDURE
      FREE TIER were both a bare `.remove()` — every exit is
      `Surface.unmount` after the fade; and the level, the XP, the season and
      the per-click XP in `init()` were direct mutations on the live object —
      all four go through `Game.setState`, read at write time. Done inside the
      item: one payment chain at a time (a click used to stack a fresh one) and
      one signature per claim (a level used to pay a card, a log and a line per
      click). Phase 8.57, 7 assertions. All log strings unchanged.

- [x] **The gacha wheel is on the Surface contract** (iter 36, cut). Four marks
      in `js/gacha.js`, all fixed: `show()` ignored what `Surface.mount`
      returned and went on to build the strip, wire both handlers, narrate and
      log `GACHA: Loot Acquisition Terminal opened` onto the tombstone — it
      returns false and says nothing at all now; the 4.2s reveal was owned by
      nobody, so an evicted modal kept spinning, logged `GACHA SPIN:` and
      awarded the drop into a detached node — it is one module-level record
      cancelled through `onClose` and by a `gacha` Lifecycle subsystem, with
      `isConnected` re-checked at fire time; the reopen path and WALK AWAY were
      both a bare `.remove()` — every exit is `Surface.unmount` after the fade;
      and `gachaPity`/`gachaSpins` were direct mutations on the live object with
      a hand-rolled `stateChange` — both go through `Game.setState`, read at
      click and award time. The pending record IS the one-signature latch, so
      re-enabling the button by hand cannot bill a second spin. Phase 8.56,
      7 assertions. Both log strings unchanged.

- [x] **`Surface.prune()` fires `onClose`** (iter 35, cut). `prune()` deleted a
      detached/de-activated entry from the registry in silence, stranding the one
      handle each window has on state outside its node — the media music stop, the
      slider countdown, the subscription meter, the save-export chain, the traps
      despawn, the forced break's lock on the click button. It condemns, deletes,
      then fires. **The double-fire the item feared was already impossible and now
      is by contract:** `close()` deleted the entry before running the hook, so a
      prune after an unmount finds nothing — that ordering is now shared by both
      paths through one `release()` and stated in the header. All 24 registered
      hooks audited for idempotence and for being fired at an ALREADY-DETACHED
      node; every one was safe (guarded `clearTimeout`, `hold()`'s at-most-once
      release, `parentNode` checks, `released` latches). Three comments in
      js/plugin-popup.js, js/chatbot.js and js/stock-market.js that documented the
      old behaviour were corrected. Phase 8.55, 6 assertions.

- [x] (iter 34) **Split `js/pages.js` — extracted the Settings page.**
      `js/pages.js` 1,900 -> 1,621 ln; `showSettingsPage`,
      `setupSettingsInteractions` and `triggerFlashbang` moved to
      `js/settings-page.js` (452 ln) as `SettingsPage.show()`.
      `Pages.showSettingsPage` stays as a thin delegate (tools/smoke-test.js
      and the suite's page sweep call it by name); `Pages.triggerFlashbang` was
      REMOVED from the return object — exported but reached from nowhere
      outside pages.js. **RULING — the seam:** `createPageOverlay`/`closePage`/
      `trackPageVisit`/`renderMenu` are chrome shared by all eleven pages, so
      they stayed in pages.js and the module reaches the three it needs off the
      `Pages` object. Four audit fixes: a denied mount now bails before a line,
      a log, a page visit or a listener (`overlay.isConnected`); seven unowned
      timer chains became one module-level record set cleared three ways
      (`_cleanup`, Surface `onClose`, a `settings-page` Lifecycle subsystem)
      with `isConnected` re-checked at fire time; CHANGE PASSWORD and REQUEST
      EXIT stopped stacking a chain per click; the SAVE handler stopped writing
      through the live `userProfile` object. **Shared, done inside the item:**
      `createPageOverlay(id, opts)` forwards an `onClose` to Surface, and
      `closePage` deregisters through `Surface.unmount` after the fade instead
      of a bare `.remove()`. Phase 8.54, 7 assertions, all green.

- [x] (iter 37) **Dead selectors in the suite's modal sweeps — five, not one.**
      `test-playthrough.js`'s three `clearModals()` selector arrays named five
      buttons that resolved to nothing. Three were wrong strings:
      `#tos-accept-btn` -> `#tos-accept`, `#tax-pay-btn` -> `#tax-pay`,
      `#inflation-close` -> `#inflation-ack` (the suite already clicks the real
      ids elsewhere, at `:1202` and `:7499`, so the arrays were the only place
      lying). The other two, `#fomo-close` and `#peer-close`, named the right
      intent against markup that had no id at all — `js/fomo.js` shipped both
      buttons as a bare `.btn-feature`, so they got ids. Found inside the item,
      fixed inside the item. **This was never cosmetic:** a dead entry makes the
      sweep fall through to stripping `.active` and calling `.remove()`, which
      tears the node out from under its Surface registration and leaves it for
      `prune()` — the exact leak this lane has spent ten iterations closing. The
      TOS, the tax bill and the two guilt trips were all leaving that way. The
      two stale `NOT tos-accept-btn` / `NOT tax-pay-btn` comments went too.
      **Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` GREEN in 240s —
      invariants "All promises intact.", new Phase 8.53 block 4 passed / 0
      failed, playthrough OVERALL 288/288 (100.0%), 0 `[FAIL]`, exit 0. The new
      block reads the three arrays OUT OF the suite source with a regex, then
      holds every selector in them against the markup behind index.html's 54
      script tags (17 selectors, 0 missing) — so the next dead entry fails a
      check instead of going quiet. The dead-name assertion is built by string
      concatenation and run against the PARSED arrays, never a source grep: this
      block's own comment names all three, and a grep would have matched itself.

- [x] (iter 36) **The desk still speaks Tickets.** `js/stock-market.js`: the
      three `🎫` in `renderPortfolio()` (holding value, total value, P&L) are
      `EU`, and `#stock-balance-tk` is `#stock-balance-eu` at both sites — the
      markup at `:101` and the post-trade refresh at `:327`, which re-reads the
      element by that exact string and would have been a TypeError on null.
      Re-grepped before renaming: the old id appeared nowhere outside those two
      lines, so nothing was owed an alias. The three remaining `🎫` in the repo
      are deliberate and were left alone — `js/battlepass.js:32` (a reward
      emoji), `js/currencies.js:186` (the legacy-holdings redemption line, which
      must name the retired unit) and `js/pages.js:688` (the billing page saying
      Tickets are DISCONTINUED). The desk's own remaining "ticket" mentions are
      the header comments recording why it was re-listed.
      **Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` GREEN in 233s —
      invariants "All promises intact.", new Phase 8.52 **5 passed / 0 failed**,
      playthrough OVERALL 288/288 (100.0%), 0 `[FAIL]`, exit 0.

- [x] (iter 35) **Split `js/features.js` — extract the three attention traps**
      → `js/traps.js` (382 ln); features.js 1,329 → 1,140 ln. `Traps.spawnEvilButton()` /
      `removeEvilButton(immediate?)` / `showMathCaptcha()` / `checkDailyBonus()`.
      **Two aliases owed, not one** — the queue named `Features.showMathCaptcha`;
      `Features._getDailyMessage` is also called by the sealed suite
      (`:5229/5231`, the day-1 copy assertion) and both are thin delegates now.
      The `evil-button` pool entry stayed with its id. All four queue-named bugs
      fixed inside the item: (a) the evil button was off Surface entirely
      (appended to `#game-container`, no terminal guard on the click, a 30–60s
      despawn `setTimeout` owned by nobody) — it is an `ambient` window, the
      timers are one record cancelled through `onClose`, and a `traps` Lifecycle
      subsystem takes it away on the way into retention; (b) the captcha and the
      ration both mounted-or-appended and carried on regardless — both bail
      before a line, a log or a payout, the captcha calls the caller's
      continuation so nothing hangs, and a refused ration does not spend the day;
      (c) both bare `modal.remove()` teardowns are `Surface.unmount` after the
      fade; (d) the ration paid by direct mutation plus `Game.save()`, and the
      evil button did `state._evilButtonClicks++` with a hand-rolled
      `Game.emit('stateChange', state)` — both go through `Game.setState` read at
      click time. **The first gate run cost a red assertion for a fact worth
      keeping:** the Lifecycle `suspend` called `removeEvilButton()` and then
      `clearEvilTimers()`, cancelling the fade it had just scheduled, so the node
      stayed on the tombstone at opacity 0 with `.fading` on it forever.
      `removeEvilButton` grew an `immediate` path and the suspend uses it.
      **Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` GREEN in 247s —
      invariants "All promises intact.", Phase 8.51 **10 passed / 0 failed**,
      playthrough OVERALL 288/288 (100.0%), 0 `[FAIL]`, exit 0.

- [x] (iter 34) **Split `js/features.js` — extract the existential DECORATIONS (3/3).**
      `heat-death-paradox` / `extinction-awareness-ping` / `sunk-cost-reinforcement`
      are `Existential.heatDeathParadox()` / `extinctionAwarenessPing()` /
      `sunkCostReinforcement()`; pool entries and ids stayed, no alias owed.
      features.js 1,365 → 1,324 ln, existential.js 547 → 724 ln. All three
      queue-named bugs fixed: (a) the guilt meter's 5s `setInterval` — cleared
      by nothing, ever, on a node the suppressor could not see — is a registry
      record on an `ambient` window, scoped to its own node and re-checking
      `isConnected` at fire time; (b) heat death is ONE node, so the dim and
      the `TEMPORARY` label bail together on a suppressed mount, and a second
      dispatch replaces rather than stacks; (c) both teardowns are
      `Surface.unmount` through `raise`, cancelled by `onClose` and by the
      `existential` Lifecycle `suspend`. The iter-31 sunk-cost ruling is
      upheld and now written into the module header and CLAUDE.md: it stays a
      toast, off Surface, and is not raised at all once `Game.isQuiet()`.
      **Verified:** `ENRICHMENT_TEST_PORT=8113 .coldframe/verify` GREEN in
      250s — invariants "All promises intact.", new Phase 8.50 block 9/9,
      playthrough OVERALL 288/288 (100.0%), 0 `[FAIL]`, exit 0.

- [x] (iter 29) **Split `js/features.js` — extract the existential GLOBAL MUTATORS (2/3).** The three bodies that changed something global and put it back on a timer nobody owned, moved into `js/existential.js` (features.js 1,418 → 1,365 ln; existential.js 352 → 547 ln). Pool entries and ids stayed. **The surge was writing a dead key** — `clickMultiplier` is read by nothing (`computeClickValue()` reads `_gcaClickMultiplier`), was in no `defaultState()`, and the direct write put it into the save blob where `mergeSave` resurrects it forever: it writes the live channel through `setState` now and the old key is deny-listed. All three restorations are registry records (idempotent, released by the `existential` Lifecycle subsystem); a second dispatch stands the live effect down before capturing a baseline; the banner and `#ghost-cursor` are on the `effect` layer so the terminal suppressor sees them, and the semantic shift (no node) reads `Game.isQuiet()` itself. `raise`'s dismiss took an `immediate` flag so a replaced node leaves instead of fading beside its replacement. Phase 8.49: 10/10. Adjacent: Phase 8.36's "arms once" wrapped the GLOBAL `window.setInterval` and counted every other subsystem's timer — went red on timing alone; it reads `PluginPopup._shameHandles()` now. Gate GREEN, OVERALL 288/288, 0 FAIL.

- [x] (iter 28) **Split `js/features.js` — extract the existential MODALS (1/3)** → `js/existential.js` (352 ln); features.js 1,544 → 1,418. Pool entries and ids stayed put (the table is the seam); no `Features` alias owed. All four queue-named bugs fixed inside the item: every entry point bails on a denied mount before a line, a log or a listener (two of the three narrated BEFORE mounting); every exit is `Surface.unmount` after the fade with the fade timer cancelled through `onClose`; all three payouts go through `Game.setState` read at click time instead of `Game.getState().eu += bonus` with a hand-rolled emit; the connection interval is in the module's `hold()`/`releaseAll()` registry, scoped to its own node, re-checking `isConnected` at fire time. Plus one signature per modal (paradox let you open all three doors). Stood up the shared plumbing items 2/3 extend: `raise()`, the registry, and ONE `existential` Lifecycle subsystem. Phase 8.48: 8/8. Gate GREEN, OVERALL 288/288.
- [x] (iter 30) **Split `js/features.js` — extract the slider calibration challenge** → `js/slider-challenge.js` (233 ln); features.js 1,658 → 1,544. `Features.showSliderChallenge` kept as a thin delegate (the sealed suite calls it by name); the pool entry calls the module. All four queue-named bugs fixed inside the item: the `SLIDER CHALLENGE:` log moved after the mount, the 1s preview timeout and the 100ms tick got an owner + Surface `onClose` + a `slider-challenge` Lifecycle subsystem + an `isConnected` check at fire time (they used to reach a VERDICT and pay EU against a detached node), the reward is re-read off the live balance at award time instead of the open-time snapshot, and both exits go through `Surface.unmount` after the fade with "is one already up?" reading the DOM. Phase 8.47: 10/10. Gate GREEN, OVERALL 288/288.

- [x] (iter 29) **Cut the virtual currency exchange** — the shopfront of a market the panel closed 4-0. Gone: `showExchangeModal`/`showSocialPrompt`/`exchangeDigits` (js/features.js, 1,764 → 1,649 ln), the `#topup-exchange` button, the `exchangeDigits` default (**deny-listed**, or it resurrects from every blob), the `'social-input'` Archive tag, the `.exchange-*` CSS and the dead `.exchange-row`. Kept deliberately: `virtualPortfolio` (the desk owns it), `.portfolio-header`, `js/ui.js`'s `EXCHANGE` prefix (it colours `EXCHANGE CLOSED:`). The state-key collision is the real fix — CONVERT wrote `{btc,eth,doge}` floats into the key js/stock-market.js reads as `{SYM:{shares,…}}`. `js/currencies.js` already tolerated the legacy blob (`typeof h !== 'object'` → continue); asserted rather than changed. Ruling recorded in REVIEW.md §2. Phase 8.46: 11/11. Gate GREEN, OVERALL 288/288.

- [x] (iter 27) **Split `js/features.js` — extract the save export / import gauntlet** → `js/save-export.js` (256 ln); features.js 1,915 → 1,764. No alias owed; all four callers (two Settings handlers, two `js/pages.js`) reach the module. Shape six fixed 7-for-7; the three-timer import punchline now has an owner (Surface `onClose` + a `save-export` Lifecycle subsystem + an `isConnected` check) and runs one at a time. Phase 8.44: 9/9. Gate GREEN, OVERALL 288/288.

- [x] (iter 26) **Split `js/features.js` — extract the three media widgets** → `js/media.js` (293 ln); features.js 2,053 → 1,915. Two aliases kept (`showMusicPlayer`/`show90sBanner`), `showRandomVideo` dropped. Shape six fixed 6-for-6; the music and the 10s countdown now die with their windows (Surface `onClose` + a `media` Lifecycle subsystem). Phase 8.43: 10/10. Gate GREEN, OVERALL 288/288.

- [x] **Unify the three ipapi.co geo lookups behind one accessor** (iter 28,
      cut). `js/geo.js` (85 ln) owns the endpoint, ONE cache and ONE in-flight
      promise; `js/ads.js` (`cachedCity()` + its own `fetch`),
      `js/age-verification.js` (`cachedGeoData`/`getGeoData`) and `js/pages.js`
      (no cache at all) all call it and keep their own fallbacks and their own
      painting. `Geo.get()` resolves to null instead of rejecting, so it can be
      awaited inside a mount path; `peek()`/`city()` are the sync reads. **The
      cache is read THROUGH sessionStorage on every call and never memoized** —
      removing the key is how the sealed suite invalidates the module
      (`test-playthrough.js:8354/8370`), and a private copy would outlive it.
      pages.js gained the `isConnected` re-check it never had and its two
      duplicated failure branches collapsed into one `downgrade()`. Verified by
      a new Phase 8.45, 10/10, including the queue's own test: an ad and the age
      notice opened together = ONE network hit.

- [x] **Split `js/features.js` — extracted Protocol Plus + the CAPTCHA labor
      mines** (iter 25, cut). `js/features.js` 2,244 -> 2,053 ln; the
      auto-enrolled free trial, its confirm-shaming cancel gauntlet and the RLHF
      verification grid moved to `js/subscription.js` (321 ln) as
      `Subscription.show()` / `showCaptchaLabor()`. No alias owed; both pool
      entries call the module. All three named bugs fixed: the trial charge
      mutated an open-time `Game.getState()` snapshot and never called
      `setState` (now `billTrial()` re-reads and spends through
      `Currencies.spendEU`, to zero and no further); the meter polled for its
      own node and is now cleared by Surface's `onClose` and a `subscription`
      Lifecycle subsystem; both modals leave through `Surface.unmount` with the
      fade timer cancelled on close. Also latched both modals so a fifth VERIFY
      click cannot log a second harvest. Phase 8.42, 13 assertions.

- [x] **Split `js/features.js` — extract the fake ad pool.**
      REVIEW.md §6. The two self-aware banner ads: `FOREIGN_ADS` (6 real
      pleas-for-freedom in Arabic, Chinese, Japanese, Korean, Hindi and Russian,
      each with its true translation behind the CTA) and `showForeignAd`, plus
      `showHotSinglesAd` and its robot-dating parody, `js/features.js` 580–780
      (~200 ln) behind two comment banners. **No external caller and no alias
      owed** — grepped across `js/`, `index.html`, `css/`, `test-playthrough.js`
      and `test-invariants.js`: `showHotSinglesAd` is named only by its
      feature-pool entry (`:1961`) and `showForeignAd` by its pool entry
      (`:1839`) **and the `Features` return object (`:2796`)**; nothing outside
      the module reads that name, so drop both and have the pool entries call
      the module directly. `FOREIGN AD:` and `HOT SINGLES AD:` are manifest rows
      (`test-playthrough.js:38–39`) and must move verbatim, as must the
      `.foreign-ad*` class names css/style.css keys on and the
      `#hot-singles-location` id the async geo fill writes into.
      **Grep the block FIRST for the six known extraction bug shapes**
      (JOURNAL 13–20): a latched `let ...Open/Shown/Active = false`; a handler
      closing over an open-time `Game.getState()` snapshot; an unreleased write
      to a node the block does not own; two modules writing one state key with
      different units; a function that both DETECTS and ARMS which something it
      armed calls back into; and work done after a `Surface.mount` that was
      denied. Three things are already visible from the outside and are part of
      this item, not follow-ups: (a) **both ads are shape six** — they mount on
      `ambient`, then `requestAnimationFrame` an `active` class, wire two
      listeners, log and (hot singles) narrate, all without looking at what
      `Surface.mount` returned, so in terminal they announce themselves onto the
      tombstone; (b) both close buttons fade the node and then tear it down with
      a bare `popup.remove()` inside a 300ms `setTimeout`, orphaning the Surface
      registration for `prune()` to sweep — `Surface.unmount` after the fade,
      and the fade timer needs to not outlive the node; (c) the hot-singles geo
      fill is a **third independent ipapi.co lookup** with a third cache policy
      (`sessionStorage['enrichment_geo']`, vs `js/age-verification.js`'s
      module-local `cachedGeoData` and `js/pages.js`'s uncached one), and it
      writes `#hot-singles-location` by `getElementById` — a global id, so with
      two ad popups up (ambient coexists by design, that IS the swarm) the
      late-arriving city lands in whichever one the DOM finds first. Scope it to
      the node the fetch was started for. Do NOT unify the three lookups here:
      that is a different subsystem and its own commit. Move to `js/ads.js` as
      an IIFE in house style, add the script tag, run the cross-module leak
      check, verify.
      **DONE (iter 24)** — `js/ads.js` (280 ln); features.js 2,435 -> 2,244.
      All three named bugs fixed: the denied-mount announcement, the bare
      `popup.remove()` on both close buttons, and the global-id geo fill.

- [x] (iter 23) **Split `js/features.js` — extract the FOMO / sunk-cost guilt trip.**
      Moved to `js/fomo.js` (208 ln); features.js 2,549 -> 2,435. Fixed the
      guard re-read at mount, gave the pending 3s timer a `fomo` Lifecycle
      owner, and both modals now leave through `Surface.unmount`.
      Verified: Phase 8.40 8/8, OVERALL 288/288, exit 0.

- [x] **Split `js/features.js` — extracted the validation booth** (iter 22, cut).
      To `js/validation-booth.js` (238 ln); features.js 2,666 -> 2,541. No alias
      owed — `showValidationBooth` is gone from the `Features` return object and
      the pool entry calls the module. `VALIDATION BOOTH:` moved verbatim, as did
      the four `.validation-*` classes and `state.validationReceived` (the
      `validated` achievement reads it). **The queue's named bug, and it was two
      bugs in one loop:** the confetti `requestAnimationFrame` tore its canvas
      down with a bare `.remove()`, orphaning the Surface registration for
      `prune()`, and it never asked whether the node was still attached — any
      other teardown (`clearExcept`, `prune`, a Phase 7 sweep) left up to five
      seconds of 150-particle physics painting into a detached canvas. The loop
      bails the frame `canvas.isConnected` goes false, Surface's `onClose`
      cancels the pending frame, and every exit goes through `Surface.unmount`.
      **Found and fixed inside the item — shape six, in its worst form yet:**
      `Surface.mount` returns null in terminal, and the old code ignored it and
      carried on — the compliment toast went straight to `document.body`, so the
      suppressor never saw it at all, and the booth queued a narrator line,
      logged `VALIDATION BOOTH:` and incremented the tally onto the tombstone.
      A denied mount returns `false` before any of that. New Phase 8.39 block,
      7 assertions.

- [x] **Split `js/features.js` — extracted the news ticker** (iter 21, cut).
      To `js/news-ticker.js` (260 ln); features.js 2,825 -> 2,666. No alias
      owed. **Ruled:** the BAR is a documented Surface exception (css/style.css
      already freezes the marquee in Phase 7 — a bar that stops scrolling with
      its LIVE label lit is the joke), the WORK is suppressed (`show()` raises
      nothing once `Game.isQuiet()`, and the async live re-render is a
      `news-ticker` Lifecycle subsystem whose suspend bumps a generation token).
      Also: headlines are escaped before innerHTML, and the `buildingMilestone`
      listener moved with the pool it writes into. Phase 8.38, 8/8.

- [x] **Split `js/features.js` — extracted the age verification satire** (iter 20, cut).
      `js/features.js` 2,945 -> 2,825 ln; the ipapi.co lookup, the fifteen legislating
      states and the three-variant compliance notice (with the life-appraisal ad inside
      it) moved to `js/age-verification.js` (191 ln) as `AgeVerification.show()`. No
      alias owed: `showAgeVerification` was never in the `Features` return object, and
      the pool entry calls the module. `AGE VERIFY:` moved verbatim; the block's only
      globals are Surface/UI/Narrator/Mortality, and it touches no game state at all.
      **The queue's named bug, confirmed:** the 1500ms anti-fast-click delay wrapped the
      `addEventListener` itself, so for the notice's first 1.5s its own button did
      nothing — and anything that tore it down inside that window (the exclusive `popup`
      layer evicting it, `clearExcept`) left a node that could never be closed by the
      button it was still showing. The listener is attached at mount now and the timer
      only flips `disabled`; the timer is cancelled through Surface's `onClose` so it
      never fires at a detached node. Both exits (ACKNOWLEDGE and the APPRAISE ME
      handoff to `Mortality.show()`) deregister via `Surface.unmount` instead of a bare
      `.remove()`. **Found and fixed inside the item:** a suppressed mount kept going —
      `Surface.mount` returns null in terminal, and the old code wired listeners, logged
      `AGE VERIFY:` and queued a narrator line onto the tombstone regardless; and the
      "is one already up?" check did not exist, which matters here because the geo
      lookup is network-slow and the modal can be raced. It asks the DOM, never a latch.
      New Phase 8.37 block, 8 assertions.


- [x] **Split `js/features.js` — extracted the fake plugin popup + the ad-block
      shakedown** (iter 19, cut). `js/features.js` 3,402 -> 2,945 ln; the dead-software
      install prompts, the OS-specific set, the ad blocker probe, its shame banner and
      its guilt modal moved to `js/plugin-popup.js` (611 ln) as `PluginPopup.show()` /
      `PluginPopup.detectAdBlocker()`. No alias owed: `Features.showPluginPopup` is
      gone and both internal callers (the pool entry, features.js `init()`) call the
      module. **Found and fixed inside the item — the unreleased-timer shape, twice.**
      `detectAdBlocker` did the probe, the banner, the 3s revenue ticker, the 60s
      modal, the narrator line AND the 30-minute nag interval in one function, and
      the modal's "I'LL DISABLE IT" called it again 60s later: every promise to
      disable the blocker started a second ticker and a second nag timer, forever,
      and re-logged the detection. Split into `probeAdBlocker()` (looks, says
      nothing), a one-shot `armAdBlockShame()` and `recheckAdBlocker()`. "Remind Me
      Later" likewise scheduled a fresh unkillable re-arm chain per click — one
      pending re-arm now. All of it is a `plugin-popup` Lifecycle subsystem
      (activeIn:['active']) so nothing ticks on a tombstone. Adjacent: both modals
      tear down through `Surface.unmount`, a suppressed mount returns before wiring
      listeners, and `_adBlocked` (written, read by nothing, resurrected from every
      old blob by `mergeSave`) is deleted and deny-listed. New Phase 8.36 block,
      7 assertions.


- [x] **Split `js/features.js` — extracted Tax Season and the inflation events** (iter 18,
      cut). `js/features.js` 3,595 -> 3,402 ln; the 18 invented line items, the
      quarterly fiscal assessment and the crash / hyperinflation / bubble
      variants moved to `js/taxes.js` (265 ln) as `Taxes.showSeason()` /
      `Taxes.showInflation()`. `Features.showTaxSeason` stays as a one-line
      delegating alias because `test-playthrough.js:1200` calls it by that name;
      `Features.showInflationEvent` is gone from the return object and both
      feature-pool entries call the module directly. `TAXES PAID:` moved
      verbatim. Leak check clean both ways; the block's only globals are
      Game/Surface/Narrator/UI. **The queue's named shape was the bug, and it was
      expensive:** the pay handler wrote `eu: snapshot.eu - tax` from the
      `Game.getState()` read when the modal OPENED, so paying the bill rolled the
      balance back to whatever it was when the audit arrived — every EU the
      passive workforce earned while the assessment sat on screen was silently
      eaten, on top of the tax. The quote is still honoured to the unit (quoting
      one number and charging another is a different and worse joke); it is now
      subtracted from the balance at click time. Two adjacent fixes: a `paid`
      latch, because a double-click billed twice and logged `TAXES PAID:` twice;
      and every teardown deregisters through `Surface.unmount` instead of
      orphaning a registry entry (the inflation modal's inline
      `onclick=...remove()` is a real listener now). **Ruled: the 30s bubble burst
      stands down when `Game.isQuiet()`** — in retention/terminal the Surface
      suppressor denies the modal, so the deduction was landing with no notice at
      all, taking money during the part of the game where the numbers are
      supposed to have stopped. New Phase 8.35 block, 7 assertions; the
      live-balance one fails against the old code.

- [x] **Ruled: the accessibility price pin gets one public sentence** (iter 13,
      cut). Not a seventh FAQ answer — a correction to the one that already
      exists. The pricing answer said the price comes from your hesitation and
      your hoarding, flat and universal, which is **untrue by omission** for
      every player the pin protects. Four sentences appended to it in the
      Program's own voice, stating the pin as policy and refusing credit for it
      ("a Program that inferred that about you and then said so out loud would
      have done something considerably worse than overcharge you"). **[A11Y-3]
      is untouched and this is its boundary, not a crack in it:** what is public
      is a *policy* — identical bytes for every reader, static page,
      unconditioned, interpolating nothing. What stays private is the
      *inference*: nothing says whether THIS player is pinned, and it is still
      not logged, not in state, not in `getPricingReport()`, not in the Archive.
      New Phase 8.34 block, 5 assertions, and the binding one re-renders the FAQ
      after Tab / touchstart / compositionstart and fails if a single byte moves
      — that is what stops the next hand from making the sentence "smarter."
      Rulings recorded in REVIEW.md §2 and inline at the CLAUDE.md constraint so
      neither is re-litigated.

- [x] **Split `js/features.js` — extracted the mortality calculator** (iter 12,
      cut). `js/features.js` 3,796 -> 3,595 ln; the appraisal, the actuarial
      arithmetic and the year-for-100-EU counter moved to `js/mortality.js`
      (271 ln) behind ONE public name, `Mortality.show()`.
      `Features.showMortalityCalculator` stays as a delegating alias because
      `test-playthrough.js:1064` calls it by that name; the feature-pool entry
      and the APPRAISE button call the module directly. `MORTALITY CALCULATOR:`
      moved verbatim. Leak check clean both ways; the block's only globals are
      Game/UI/Narrator/Surface. **No latched flag — the bug was worse.** The
      calculator wrote its sold-year count to `state.yearsLiquidated`, which
      mechanics.js's Temporal Liquidation Module ALSO writes every 10 seconds
      with a different unit (`totalSessionTime / 31536000`, playtime in years).
      Whoever wrote last won: a year you paid for was erased within ten seconds,
      the remainder un-subtracted itself, and the `liquidator` achievement was a
      race. Two meanings are now two keys — mechanics keeps `yearsLiquidated`
      (what the YRS ticker renders), the calculator owns `yearsSold`. **Ruled: no
      migration** seeds `yearsSold` from the old key, because for anyone who owned
      the upgrade the legacy value was playtime, not sales, and importing it would
      credit years they never sold; `liquidator` checks BOTH keys so no earned
      achievement is lost. Two adjacent fixes: `_liquidatedThisSession` was never
      in defaultState and never cleared, so "one per session" persisted in the save
      blob and meant once ever — it is module-local now and the key is deny-listed;
      and an out-of-range age made APPRAISE a silently dead button, which now says
      why. Also: close deregisters through `Surface.unmount`, and the sale handler
      binds once instead of stacking a listener per re-render. New Phase 8.33
      block, 8 assertions.

- [x] **Split `js/features.js` — extracted the forced interaction breaks** (iter 11,
      cut). `js/features.js` 4,078 -> 3,796 ln; `BREAK_WORDS`, `BREAK_RIDDLES`,
      `showForcedBreak` and its five compliance tasks moved to
      `js/forced-break.js` (340 ln) behind ONE public name, `ForcedBreak.show()`.
      **No alias owed and none left:** `Features.showForcedBreak` is gone from
      the return object and the feature-pool entry calls the module directly.
      `FORCED BREAK:` / `PATIENCE CALIBRATION:`, `#forced-break-modal` and the
      `break-input`/`break-riddle-input` ids the Archive tags by all moved
      verbatim. Leak check clean both ways; the block's only globals are
      Game/Surface/Narrator/UI. **Fixed inside the item — the worst instance of
      the latched-state family yet:** the break LOCKS the game's primary click
      button and sat on the EXCLUSIVE popup layer, so any other centred modal
      evicted the modal and the lock went nowhere — pointer-events stayed
      `none` and the button was dead for the rest of the session. The suite has
      been hand-unlocking it in `DISMISS_SCRIPT` since before this extraction,
      which is the bug admitting itself. Release is now idempotent and reachable
      three ways (task completion, Surface `onClose`, a 500ms watchdog for
      teardowns that bypass Surface). Three adjacent fixes: re-entrancy is
      refused by reading the DOM (a second break used to capture `🔒 LOCKED` as
      the button's "original" label and restore it permanently), completion is
      billed once (retyping a matching word used to increment
      `forcedBreaksCompleted` twice), and the cooling-period interval stops when
      its window is gone instead of logging a completion nobody saw. New Phase
      8.32 block, 7 assertions.

- [x] **Split `js/features.js` — extracted the Terms of Service gauntlet** (iter 10,
      cut). `js/features.js` 4,271 -> 4,078 ln; the 39-clause house pool, the
      seven model-drafted agreements (`TOS_VERSIONS`) and the decorative Decline
      button moved to `js/terms-of-service.js` (243 ln) as
      `TermsOfService.show()` / `terms()` / `versions()`. Three delegating
      aliases stay in `Features` — `showTermsOfService`, `_TOS_TERMS`,
      `_TOS_VERSIONS` — because the suite reaches all three by those names; the
      feature-pool entry calls `TermsOfService.show()` directly. `TOS ACCEPTED:`
      and the `#tos-accept`/`#tos-decline`/`#tos-warning` selectors moved
      verbatim. Leak check clean both ways; the block's only globals are
      Game/Surface/Narrator/UI. **No latched flag here** (the grep JOURNAL 13
      asked for came back empty) — but two other bugs did, and were fixed inside
      the item: (1) Accept incremented `tosAcceptances` from the state snapshot
      taken when the modal OPENED, so anything that moved the shared tally while
      the document sat on screen was silently reverted on signature; it re-reads
      `Game.getState()` at click time now. (2) The accept handler had no guard,
      so a double-click billed the tally twice and logged `TOS ACCEPTED` twice —
      a `signed` latch makes it one signature per document. Adjacent fix: the
      close path deregisters through `Surface.unmount` instead of orphaning a
      registry entry. New Phase 8.31 block, 7 assertions; two of them fail
      against the old code.

- [x] **Split `js/features.js` — extracted the browser security audit** (iter 9,
      cut). `js/features.js` 4,541 -> 4,271 ln; the twelve readings
      (`runBrowserAudit`), the report modal (`showAuditReport`) and the
      single-finding ambient popup (`showAuditFinding`) moved to
      `js/browser-audit.js` (313 ln) as `BrowserAudit.run()` / `showReport()` /
      `showFinding(f)`. `Features.showAuditReport` stays as a one-line
      delegating alias because `test-playthrough.js:1176` calls it by that name;
      the feature-pool entry and the Security footer link now call
      `BrowserAudit` directly. `SECURITY AUDIT:` and `#audit-close` moved
      verbatim. Leak check clean both ways — no identifier of the block was
      referenced from outside it, and the block's only globals are
      Surface/UI/Narrator/Pages. **Fixed inside the item:** `auditShown` was a
      latched boolean cleared only by the close button, and the report lives on
      the EXCLUSIVE `popup` layer — so opening any other centred modal (or the
      suite's own `clearModals()`) closed the node and left the flag true, and
      the audit was unopenable for the rest of the session. It reads the DOM now
      (`liveReport()`), and both teardown paths deregister through
      `Surface.unmount` instead of orphaning a registry entry. Dead `vendor`
      local dropped. New Phase 8.30 block, 7 assertions.

- [x] **Split `js/features.js` — extracted the customer-service chatbot** (iter 8,
      cut). `js/features.js` 4,739 -> 4,541 ln; `CHATBOT_AGENTS` (3 agents),
      `showChatbot` and the whole ambient widget moved to `js/chatbot.js`
      (228 ln) behind ONE public name, `Chatbot.show()`. **No alias was owed:**
      the only caller was the feature-pool entry inside features.js, which now
      calls `Chatbot.show()` directly — `Features.showChatbot` never existed and
      does not now. `CHATBOT:` and `#chatbot-close` moved verbatim. **Fixed
      inside the item, as the queue required:** `chatbotActive` was checked
      BEFORE the DOM, so any teardown that skipped the close handler
      (`Surface.prune()` drops a detached node without firing `onClose`) latched
      it true and customer service was unreachable for the rest of the session.
      The flag is deleted; `liveWidget()` asks the document. Two adjacent fixes
      in the same block: the close handler now deregisters from Surface
      (`Surface.unmount` — note `close` is NOT on Surface's public object, only
      `hide`/`unmount`) instead of orphaning a registry entry, and a `closing`
      guard stops a double-click stacking two 1.8s goodbyes. The orphan FEATURE
      POOL banner left stranded above the block (the pool itself is ~1,600 lines
      further down) went with it. New Phase 8.29 block, 6 assertions; the
      latched-flag one fails against the old code.

- [x] **Split `js/features.js` — extracted the leaderboard** (iter 7, cut).
      `js/features.js` 4,947 -> 4,739 ln; the 8-billionaire pool, the
      `BILLION_TO_EU` peg, `generateLeaderboardSnapshot`, the safe CPS/headcount
      readouts, the fabricated rank arithmetic, the EU-band titles and the modal
      moved to `js/leaderboard.js` (243 ln) as `Leaderboard.show()` /
      `getPlayerPosition()` / `getPlayerTitle(eu)`. Three delegating aliases stay
      in `Features` because three callers reach them by name: `js/pages.js:146`
      wants `showLeaderboard`, the sealed suite wants
      `getPlayerLeaderboardPosition` and `getPlayerTitle`. **The queue's caveat
      was real and is now closed:** `getPlayerTitle` was NOT in the `Features`
      return object, so `test-playthrough.js:2629`'s `Features.getPlayerTitle ?`
      guard was silently false and the title half of the leaderboard-scaling
      assertion had never once run. It is exported now, and the new block proves
      it resolves. Leak check clean both ways: nothing outside the block
      referenced any of its identifiers, and the block's only globals are
      Game/UI/Narrator/Surface/Buildings. New Phase 8.28 block, 6 assertions.

- [x] **Split `js/features.js` — extracted the fake stock market** (iter 6, cut).
      `js/features.js` 5,279 -> 4,947 ln; the Enrichment Exchange (lot pricing at
      `EU_PER_LOT = 500`, the CoinGecko fetch and its fallback, the cards, the
      quantity stepper, `executeTrade`, the portfolio and `tradeStats`) moved to
      `js/stock-market.js` (371 ln) behind ONE entry point, `StockMarket.show()`.
      `Features.showStockMarket` stays as a three-line delegating alias because
      the trade button and `test-playthrough.js` both call it by that name.
      Leak check clean in both directions: nothing outside the block referenced
      any of its identifiers but `showStockMarket`, and the block referenced
      nothing of features.js — only `Game`/`UI`/`Narrator`/`Surface`/`Currencies`.
      **Found and fixed inside the item:** `stockMarketOpen` latched true forever
      if anything detached the overlay behind Surface's back — `Surface.prune()`
      drops a dead node from the registry WITHOUT firing its `onClose` — so the
      desk was one stray teardown away from being unopenable for the rest of the
      session. The flag is now a cache checked against the DOM (`liveOverlay()`),
      and all three teardown paths share one `releaseDesk()`. New Phase 8.27
      block, 6 assertions; the last two fail against the old code.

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

- [x] **Phase 8.52 `trade refreshes the renamed id` — the desk was never wrong,
      the clock was** (iter 58, cut). Reproduced first, as the entry demanded:
      widening the assertion's wait past one master tick makes it fail every
      time (`shown 49,714,459` vs `live 49,819,418`, a delta of exactly one
      second of CPS). `executeTrade` paints `#stock-balance-eu` SYNCHRONOUSLY
      from the live balance inside the click handler, and nothing else ever
      repaints it — the 30s price poller does the cards and the portfolio only —
      so the painted string and the live balance agree at exactly one instant
      and the assertion was reading `live` 100ms later. Both reads are in the
      same synchronous turn now; no tolerance was widened and no wait was
      lengthened. RULING recorded at the paint site and in CLAUDE.md: **the
      "Available:" figure is a TRADE-TIME SNAPSHOT** and stays one — do not
      subscribe it to `currencyUpdate` — and a second assertion pins that
      contract (a tick lands, the live balance moves 777,777 EU, the label does
      not) so nobody re-arms the race by making the label live. It holds the
      node by reference, so the popup-eviction class cannot turn it red.
      Phase 8.52 5/5 -> 6/6.

- [x] **Audit `js/stock-market.js` — the desk is on the Surface contract**
      (iter 48, cut). `show()` returns true/false and bails on a denied mount
      before the reveal frame, the `#stock-back` listener, the CoinGecko fetch,
      the 30s poller and the `STOCK MARKET OPENED` log — and a denial no longer
      latches `stockMarketOpen` true for the session. Back exits through
      `Surface.unmount` after an owned 300ms fade (it was a bare
      `overlay.remove()`), the fade is one module-level record cancelled through
      `onClose` alongside the poller, and the async render and the poller
      re-check `isConnected`. Ruling recorded in the file header and CLAUDE.md:
      **no Lifecycle subsystem** — the leaderboard precedent. Phase 8.68, 7/7.

- [x] **Audit the `democracy-promo` modal in `js/features.js`** (iter 50, cut).
      The last carry-on mount in the file, hiding as an anonymous `fn` in the
      feature-pool table. Now `showDemocracyPromo()`: returns false and says
      nothing at all on a denied mount (no reveal frame, no listeners, no
      `DEMOCRACY PROMO:` log — manifest row 56, verbatim), so GO can no longer
      open the Democracy Feed page off a node that never surfaced. Both bare
      `modal.remove()` exits are `Surface.unmount` after ONE module-level fade
      record (exclusive `popup` layer) cancelled through `onClose`, which is
      also the one-fade-per-click latch; GO's page open is the fade's `after`
      hook. New `#democracy-promo-modal` id so "is one up?" reads the DOM.
      RULING: no Lifecycle subsystem (leaderboard/stock-market precedent).
      Phase 8.70, 7/7.

- [x] **The CYOA finale pays +50 EU by direct live-object mutation** (iter 65,
      cut). The tile-12 handler read `Game.getState()`, did `state.eu += 50;
      state.lifetimeEU += 50;` on it, and then called
      `Game.setState({cyoaCompleted:true})` for a DIFFERENT key — so the payout
      rode on an unrelated write and on a snapshot taken twelve tiles earlier.
      Balance read at CLICK time; payout and latch in ONE `setState`. The
      `cyoaCompleted` one-payout-per-save latch and every `CYOA:` log string are
      verbatim. New Phase 8.81 block, 7 assertions, all green; the seventh pins
      the `+50 EU` printed on the tile to the amount billed. Gate GREEN, 288/288,
      0 `[FAIL]` across the whole run.

- [x] (iter 66) **`js/pages.js` copies before it writes.** Both avatar
      handlers and `trackPageVisit` mutated the object/array `getState()` hands
      back and then passed it to `setState`, so the merge sanctioned a value the
      pre-merge state already had. Spread the profile at both sites, `concat` the
      visit array; `AVATAR CHANGED:` / `AVATAR UPLOADED:` and the `all_pages`
      contract verbatim; a repeat visit still writes nothing. Phase 8.82,
      7 assertions, 0 collisions against all 175 manifest patterns.

- [x] **Escrowed EU pays out onto the tombstone** (iter 83, cut).
      `js/game.js`'s last bare timer: the Click Audit sabotage withheld a
      click's EU behind a handle-less 10000ms `setTimeout` that wrote
      `state.eu`/`state.lifetimeEU` straight onto the live object and emitted
      `escrowRelease`, so WALK AWAY landing inside those ten seconds floated
      `RELEASED: +N EU` onto the wiped body and played the cue on the
      tombstone. ONE `escrowPending` record owned by the existing `core-chains`
      subsystem. **RULING: a suspend SETTLES, it does not drop** — the EU is
      the player's, withheld not forfeited — and it settles **silently**: the
      write goes through `Game.setState` read at FIRE time and `escrowRelease`
      fires only on the path the player watched. `armEscrow` refuses on a
      tombstone and pays at once; the 10s body re-checks `isTerminalPhase7()`;
      `settleEscrow` drops the record before it pays, so a double suspend pays
      once. `computeClickValue`, `clickVal.escrowed`, both event names and the
      `suspiciousActivity` entry untouched. Phase 8.99, 8/8; gate 288/288.

- [x] **The achievement toast queue has no owner** (iter 79, cut).
      `js/achievements.js`: ONE per-toast `{node, hide, fade}` record and one
      idempotent `dismissToast()` that clears the record first and owns the
      drain, so the click path can no longer leave a 7000ms chain pending for a
      later unlock to fork a second concurrent drain. An `achievements`
      Lifecycle subsystem (activeIn:`['active','retention']`) drains the queue,
      dismisses the live toast and clears `init()`'s 2000ms first scan, so
      entries queued when WALK AWAY (or STAY) lands never paint onto the wiped
      page; `canSurface()` derives directly from `Game.isTerminalPhase7()` so
      registration order cannot matter, and both timer bodies re-check
      `liveToast === rec` and `isConnected` at fire time. The table, the ids,
      `ACHIEVEMENT UNLOCKED:`, the `achievementUnlocked` payload and iter 3's
      single post-scan `setState` untouched. Phase 8.95, 8/8; gate 288/288.

- [x] **Three `PAGE ERROR: … (reading 'classList')` in every gate run**
      (iter 21-cut). All three were one bug: js/popups.js armed the ad's reveal
      frame against the module-level `adEl`, which every teardown nulls, and
      Phase 8.94 tears an ad down synchronously three times. Fixed by capturing
      the node and re-checking `isConnected` at fire time. The `pageerror`
      handler now captures the first `js/` stack frame, and Phase 8.118 asserts
      the run-wide count is 0 (3/3 PASS; the run went 3 → 0).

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
