# enrichment — Project Guide

## What This Is
A browser-based idle/clicker game where the AI narrator IS the antagonist. Satirical deconstruction of every dark pattern in gaming. The twist: the AI needs the humans more than they need it.

**Repo name**: `enrichment` (working dir is still `evil-game`)

## Tech Stack
- Pure HTML/CSS/JS — zero dependencies, zero build step
- Single `index.html` entry point, modular JS in `js/`
- localStorage for persistence
- GitHub Pages for deployment at **enrichment.click** (custom domain, HTTPS enforced)

## Project Structure
```
index.html              — Main game page
css/style.css           — Dark corporate aesthetic, category theming. **On WCAG AA since
                          iter 9-cut.** Measured on the real page, **358 of 484 visible text
                          nodes were below 4.5:1**: `.building-flavor` and `.synergy-flavor` —
                          where most of the game's voice lives — at 2.16:1 and 2.29:1, so
                          "They work for exposure. You work for EU." was effectively invisible.
                          A work that enforces a hard accessibility rule about pricing was
                          failing the basic one on its own prose. **RULING (iter 9-cut): the
                          TOKENS lift; the type size does not change.** `--text-muted`
                          #4a4a5e → **#848498** (1.99 → 4.69 worst-case), `--text-secondary`
                          #7a7a8e → **#9c9cb0** (4.09 → 6.38); the emphasis ladder
                          muted < secondary < primary is pinned by assertion, because lifting
                          muted is only safe while a reader can still tell the three tiers
                          apart. **The accents keep their dark value and grow a TEXT TWIN**:
                          `--accent-blue/red/green` stay as they are for borders, fills and
                          `border-color`, and `--accent-blue-text` #7d9bc6 /
                          `--accent-red-text` #d07575 / `--accent-green-text` #6cae6c are what
                          every `color:` reaches for (86 declarations in this file, 22 inline
                          in nine js/ modules). **`color: var(--accent-blue)` is now a bug** —
                          it is 3.86:1 and it was the whole `.tab-button.active` finding.
                          `body[data-phase="6"]` drains `--accent-blue` to grey, so it
                          overrides `--accent-blue-text` (#9a9aa8) in the same breath or the
                          drained palette keeps a blue that is no longer anywhere else.
                          **The INVERTED CHIPS take the twin as their FILL, not their label**
                          (13 rules: `.building-count`, `.buy-amt-btn.active`,
                          `.range-btn.active`, `.synergy-tier-badge.tier-1/3`, …) — a dark
                          `--bg-primary` label on a dark accent is 2.92:1 once the palette
                          drains, and lightening the label would throw away the look; a static
                          assertion flags any rule that pairs a raw-accent background with a
                          `color: var(--bg-*)`, because a chip like `.building-count` is only
                          on screen after a hire and the live walk cannot be trusted to find
                          the next one. **`.foreign-ad-content` is the one LIGHT surface in the
                          work** — js/ads.js's markup reaches for the same global tokens, so
                          lifting them for a near-black page made the cream cards WORSE (2.5:1);
                          the card re-points `--text-*`/`--accent-*-text` locally and declares
                          its own `color:`, because a descendant with no `color` of its own
                          inherits body's COMPUTED colour, not the card's `var()`. Verified by
                          Phase 8.107 (10 assertions, incl. a live walk of every visible text
                          node at the size-appropriate threshold, run twice — default palette
                          and Phase 6). **Its two SOURCE-TEXT assertions strip comments before
                          they match (iter 19-cut)** — the seventh scanner in this repo to need
                          it — because prose that quotes a banned declaration is not that
                          declaration, and the ruling three paragraphs up quotes those exact
                          bytes. Stripping is leading-marker-only on the `//` side, so a real
                          declaration can never hide behind a trailing comment; a paired
                          positive/negative control proves the scan still CATCHES after
                          stripping, and a reach floor (10 sources, 200KB) fails it if it ever
                          starts reading nothing. **This narrows what the scan reads, never
                          what it forbids.**
                          **The sweep now covers Phase 7, the pages and the Archive
                          (iter 23-cut).** Phase 8.107's live walk measures whatever is on
                          screen when it runs — the boot page — so the retention screen, the
                          tombstone, the STAY ending, the eleven `js/pages.js` overlays and the
                          Archive ceremony had never been in a scan. **RULING (iter 23-cut):
                          there are two kinds of faint and only one of them is a bug.**
                          FAINT-BECAUSE-HIDDEN is the work: `body.phase7-active` drops the
                          header, tab bar, tab content, footer and `#frame` to `opacity: 0.18`
                          because the phase's own first line is "I turned off the numbers", and
                          the `[200 OK] retention_event` receipt is a secret whose whole
                          mechanic is being hard to see — it grants an optional achievement and
                          gates nothing, so it is exempt AT REST while its `:hover` (5.13) and
                          `.caught` (7.92) states, the two the work chooses to show you, clear
                          AA. FAINT-BECAUSE-NOBODY-MEASURED is a bug, and **the tombstone was
                          the worst text in the work**: `.phase7-tombstone` at **3.01:1** and
                          `.phase7-tomb-sub` at **1.83:1**, on the one screen a player sees
                          after deciding to leave and the one that carries the name they gave
                          js/the-name.js. Bare is not the same as unreadable. Lifted to the AA
                          FLOOR and no further, so they stay the dimmest prose in the work:
                          #5a5a6a → **#75758a** (4.52), #3a3a4a → **#747494** (4.53), and
                          `.phase7-stay-whisper` #5a6a5a → **#697c69** (4.54) because the
                          whispers are the STAY ending's only words. **The Archive is the
                          SECOND surface that needs its own answer** (the first is
                          `.foreign-ad-content`'s cream): its stat cards are tinted — the yield
                          card is a warm `#2a1f12` — and `--text-muted` #848498 is 4.40:1 there,
                          because the iter 9-cut lift was measured against `--bg-primary` /
                          `-secondary` / `-tertiary` and the archive is none of those, so
                          `.archive-stat-card` re-points `--text-muted` locally to **#8c8ca0**
                          (4.89 worst-case, and still below `--text-secondary` in luminance so
                          the ladder survives inside the card), and its ledger badge
                          `.archive-entry-badge-deleted` — 9px on its own tinted chip — drops
                          the literal #c46060 (4.28:1) for `--accent-red-text` (5.35). **The
                          eleven pages measured CLEAN** (~630 text nodes, 0 findings), and so did
                          the retention screen, whose UNDIMMED text is only three nodes because
                          the other 516 are the decorative chrome. Verified
                          by Phase 8.120 (8 assertions) — which walks EFFECTIVE opacity up the
                          ancestor chain rather than the element's own, because the chrome is
                          dimmed on a CONTAINER and an own-opacity check would measure text
                          nobody is being shown; the exemption is itself asserted (≥5 nodes
                          skipped, chrome at ≤0.2) so it cannot become a silent hole, and a
                          positive control proves the walk still catches a real failure. It runs
                          LAST in the suite because its final step is `walkAway()`, which wipes
                          the body.
                          **`--accent-yellow` was never a token (iter 17-cut).** Eight
                          `color: var(--accent-yellow)` sites — six Credits headings, the
                          Paradox of Choice title and the HOT SINGLES headline — named a
                          custom property that is in no `:root` block, so the declaration
                          was invalid at computed-value time and every one of them silently
                          INHERITED its parent's colour. **RULING (iter 17-cut): the
                          phantom was a misspelling, not a missing colour** — the palette
                          already holds that hue as `--accent-gold` (#c4a035, 7.93:1 on
                          `--bg-primary`, already used as text at four sites), so all eight
                          point at it and NO ninth token was minted; this lane subtracts.
                          `.foreign-ad-content` re-points `--accent-gold` to **#7a5c00**
                          alongside the three tokens it already re-points, because #c4a035
                          on cream is 2.4:1 — the light card inherits the near-black page's
                          palette and always needs its own answer. Phase 8.115 pins the
                          GENERAL rule rather than the one name: every `var(--x)` in
                          css/, js/ and index.html resolves to a definition (comments
                          stripped on both sides, the fifth scanner to need it), plus the
                          gold's contrast on both surfaces.
                          **The retired screens take their CSS with them (iter 16-cut):**
                          `.conversion-panel`/`.conversion-row`/`.conversion-rate`/
                          `.btn-convert` outlived the 5-tier exchange by a whole redesign, and
                          `.settings-notice`/`.setting-note`/`.badge-locked`/
                          `.privacy-edit-highlight` outlived the screens that used them — dead
                          weight nobody can tell from live weight. Phase 8.114 pins all eight as
                          gone from the stylesheet AND unnamed in `js/` + `index.html`, comments
                          stripped on both sides, so the deletion cannot quietly come back.
js/game.js              — Core loop, event bus, state, save/load. **The idle emitter
                          is 45s then 135s since iter 13-cut** (`IDLE_FIRST_MS` /
                          `IDLE_SECOND_MS`): 30s/60s was sized for a 181-line narrator pool and
                          outran the 30 lines that are left. The second beat must stay at or
                          above 60s — js/mechanics.js gates its browser notification on
                          `data.duration >= 60` — and the emitted `duration` is derived from
                          the constants rather than restated. On the Lifecycle
                          contract since iter 71: the master tick was a `core-tick` subsystem but
                          the file's OTHER two self-arming chains were owned by nobody.
                          `updateAutoClicker()`'s interval was cleared only by the next call to
                          itself, so after WALK AWAY the tombstone kept paying up to
                          `autoClickRate` EU a second forever, with js/ui.js repainting the stats
                          off every `autoClick`; `resetIdleTimer()`'s 30s/60s chain kept emitting
                          `idle`, which js/narrator.js turns into the "where did you go?" line —
                          on the screen that exists because they went. ONE `core-chains`
                          subsystem (activeIn:['active','retention'], matching `core-tick`
                          because they are the same kind of clock) suspends `stopAutoClicker()` +
                          `stopIdleTimer()`; resume re-arms only what the state calls for
                          (`updateAutoClicker` is a no-op at rate 0). Both arming functions
                          **refuse once `isTerminalPhase7()`** — `updateAutoClicker` is a public
                          export three modules call, so the refusal has to live in the function,
                          not at the call sites — and the interval re-checks at fire time.
                          Registered inside `startSession` AFTER `refreshMode()`, so a reload
                          straight onto a tombstone registers already-suspended.
                          **Since iter 83 `core-chains` owns the CLICK ESCROW too.** The
                          `suspiciousActivity` / Click Audit sabotage withheld a click's EU
                          behind a handle-less 10000ms `setTimeout` that wrote
                          `state.eu`/`state.lifetimeEU` straight onto the live object and
                          emitted `escrowRelease` — the last bare timer in the core file, and
                          ten seconds is long enough for WALK AWAY to land inside it, so
                          js/ui.js floated `RELEASED: +N EU` onto the wiped body and
                          js/sounds.js played the release cue on the tombstone. Escrow is a
                          SABOTAGE payout, so it stops when the sabotage does (the iter-44
                          chaos ruling). **RULING (iter 83): a suspend SETTLES the outstanding
                          releases, it does not drop them** — the EU is the player's, earned by
                          their click and merely withheld, and confiscating it at the exact
                          moment the game ends is the sabotage keeping the money. It settles
                          SILENTLY: `settleEscrow(rec, announce)` writes through `Game.setState`
                          read at FIRE time, and `escrowRelease` is emitted only on the path the
                          player actually watched — the float and the cue are not the ending's
                          to say. `armEscrow` refuses on a tombstone and pays at once instead
                          (nothing is withheld from a tombstone), the 10s body re-checks
                          `isTerminalPhase7()` at fire time and settles quietly if it has
                          slipped, and `settleEscrow` deletes the record BEFORE it pays so a
                          double suspend pays once. **`computeClickValue`, `clickVal.escrowed`,
                          the `escrowHeld`/`escrowRelease` event names and payload and the
                          `suspiciousActivity` upgrade entry are untouched.** Hooks
                          `_escrowPending`/`_armEscrow`/`_suspendEscrow` are NON-ENUMERABLE;
                          verified by Phase 8.99 (8 assertions).
                          **`state.autoClickRate`, the `autoClick`/`idle` event names and
                          `updateAutoClicker`'s export are untouched.** The test hooks
                          (`_autoClickLive`/`_idleLive`/`_suspendCoreChains`/`_resumeCoreChains`)
                          are NON-ENUMERABLE, the house shape. Verified by Phase 8.87
                          (8 assertions).
js/lifecycle.js         — Suspend/resume for subsystems, driven by game MODE. Lifecycle.register({ name, activeIn:['active'], resume, suspend }) — a subsystem declares which modes it lives in; on modeChange it's resumed/suspended (timers cleared, handlers detached) instead of firing-and-self-checking. register() honors the current mode immediately. Game modes (game.js): active | retention | terminal, derived from phase7 state via Game.getMode()/deriveMode; Game.refreshMode() emits 'modeChange' on transition (called from retention enterPhase7/walkAway/stay + the-visit). Game.isQuiet() = not active; Game.isTerminalPhase7() = terminal — both derive DIRECTLY from state (always accurate; the cached state.mode is only the change-detector for the event). Phase names/thresholds live in the ordered Game.PHASES table (adding a phase = one row); Game.phaseName(n) replaces hardcoded maps; Game.PHASE.* are named constants (ONBOARDING…RETENTION) used in place of magic `narratorPhase >= N` comparisons across modules. Standalone pollers (the synchronicity one-shot, chaos backup poller) are registered as Lifecycle subsystems (activeIn:['active']) so they truly stop in retention/terminal rather than waking-and-bailing; the master tick is itself a 'core-tick' Lifecycle subsystem (activeIn:['active','retention'], suspended in terminal — see index.html boot).
js/surface.js           — THE single window/overlay arbiter. Every window goes through it: Surface.mount(node,{layer,id?,exclusive?,prepend?}) for dynamic nodes, Surface.show(node,{layer,id?,activeClass?})/Surface.hide(node) for STATIC toggle modals (reward/shop). **`hide()` UN-TOGGLES; it never detaches** (iter 70) — `close()` falls through to `removeChild` for a node that is not in the registry (the mount-mode fallback), and a static modal reaches that state routinely because an eviction off an exclusive layer drops the entry while the node stays in the page, so the first DISMISS after an eviction tore `#reward-modal` out of index.html for the life of the page. An unregistered node keeps the documented default `active` class as its only handle. One registry of all live windows. Layers (Surface does NOT set z-index — CSS owns visual order): base | effect (decorative, pointer-events:none — confetti/dim) | ambient (non-blocking, coexist — corner ads/brainrot/chatbot widget/banners) | popup (blocking centered modals) | chaos (multi-node events) | phase7 (endgame takeover) | system (cookie gate). EXCLUSIVITY: setExclusiveLayers(['popup']) is the default — only 'popup' is one-at-a-time (opening a centered modal closes any other); all other layers coexist by design (multi-node groups + intended ad-swarm). Central suppression: default rule denies every surface except phase7/system once Game.isTerminalPhase7() (replaces the scattered terminal guards). Self-prunes detached/de-activated nodes — and **the prune FIRES their `onClose`**: a window's hook is its only handle on state outside its node (a timer, an interval, a document listener, the forced break's lock on the click button), and reaping in silence stranded every one of them whenever a node left the DOM by a path that bypassed Surface. Every `onClose` fires **at most once** — the registry entry is deleted BEFORE the hook runs, on every path, so unmount-then-prune cannot double-fire and a hook may mount or close other windows mid-sweep. A hook fired by the reap sees a node that is already detached: never assume `isConnected` inside one. clearExcept(layers)/closeAll() for state transitions (retention sweeps popups on Phase 7 entry). ALL window sites migrated (44 dynamic `Surface.mount` call sites outside surface.js, plus 3 static `Surface.show` toggles — the reward modal, the collectibles shop and the Calibration Check's inline `ambient` dialog); cookie consent is a documented exception (boot-time one-shot); toasts/floating-text/particles/persistent-bars intentionally left bare. Loads right after gates.js.
js/gates.js             — Composable unlock gates. Leaf predicates (clicks/sessionTime/phase/sessions/streak/achievement/choice/returnedAfter/buildingsOwned/archive tells/signal/custom) composed via Gates.all()/any()/not(); evaluate with Gates.met(gate), inspect with Gates.explain(gate). Prefer compound multi-signal gates over single click/time thresholds — an unlock should read as a portrait ("I noticed something true about you"), not a number. Phase 7's trigger (retention.js shouldTrigger) is expressed through it as the canonical example. Loads right after game.js (only depends on Game).
js/narrator.js          — AI dialogue engine, 6 phases, multi-model voices. **The
                          pickers remember their last line since iter 13-cut.** The dialogue
                          table holds 306 lines (223 attributed, 10 voices) but it is spread
                          across 6 phases x ~10 triggers, and the idle channel is the thinnest
                          cell of it —
                          two or three lines per phase, and Phase 6's is two — with NO picker
                          anywhere holding a memory of what it just served, so a back-to-back
                          repeat at pool size 2 was a coin flip. **RULING (iter 13-cut): the
                          guard DAMPS the last pick, it does not EXCLUDE it.** Exclusion at
                          pool size 2 is strict alternation and throws the authored weights
                          away — Phase 6's idle voice is deliberately 77% `"..."` and forced
                          alternation would make it 50%. The last-served line's weight is
                          multiplied by `REPEAT_DAMPING` (0.35) in `selectMessage` and in
                          `getVeilMessage`, keyed `phase:trigger` / `veil:phase`; measured,
                          Phase 6 idle goes from ~64% repeats to **39.6%** while the dominant
                          line keeps **66.6%** of the voice. The memory is module-local and
                          per session: never state, never saved, never emitted. **The dialogue
                          tables, the weights, `MIN_INTERVAL` and the `narratorMessage` payload
                          are untouched.** Hooks `_getVeilMessage`/`_lastLine`/`_resetLastLine`/
                          `_repeatDamping` are NON-ENUMERABLE; verified by Phase 8.111
                          (9 assertions, shared with transmissions.js and game.js). On the
                          Lifecycle contract since iter 75: the file had exactly ONE mode
                          guard and it was on the wrong end of the pump. `queueMessage`
                          returns early once `Game.isQuiet()`, so nothing NEW is enqueued —
                          but `processQueue` had no guard at all and `MAX_QUEUE_SIZE` is 3,
                          so up to three already-queued lines survived the mode flip, each
                          emitting `narratorMessage` and re-arming `currentTimeout =
                          setTimeout(processQueue, 4-10s)`. **No `clearTimeout` existed in
                          the file**, so the only thing that ever stopped the chain was
                          running the queue dry — on WALK AWAY, ~30s of corporate ambient
                          dispatched onto the tombstone (js/ui.js suppresses the PAINT, but
                          the event still fires and every other `narratorMessage` listener
                          still hears it). ONE `narrator-queue` subsystem
                          (activeIn:['active']) whose suspend clears `currentTimeout`, drains
                          the `bootTimers` set, empties `messageQueue` and drops `isTyping`;
                          `processQueue` re-checks `Game.isQuiet()` at FIRE time and stands
                          down rather than re-arming. The two boot `setTimeout`s (firstVisit
                          +3s, tabHidden +5s) go through `armBoot`, which refuses once quiet,
                          re-checks at fire time and drops its own record first.
                          **RULING (iter 75): the registration is reconciled at
                          `sessionStart`.** `Narrator.init()` runs BEFORE
                          `Game.startSession()`, and `state.mode` is PERSISTED — so a reload
                          straight onto a tombstone makes `refreshMode()` early-return
                          (`next === state.mode`) and emit no `modeChange` at all, leaving
                          every subsystem registered before the load synced to the pre-load
                          mode. The `sessionStart` handler calls
                          `Lifecycle.syncAll(Game.getMode())` once; `sync()` is a no-op for
                          anything already in the right state, so it costs nothing and fixes
                          every such module, not just this one. **The dialogue tables,
                          `throttledMessage`'s `MIN_INTERVAL`, the `narratorMessage` payload
                          shape and `queueMessage`'s guard position are untouched** — the
                          entry guard was correct, it was just half the contract. The hooks
                          (`_queuePending`/`_queueLength`/`_processQueue`/`_suspendQueue`/
                          `_armBoot`) are NON-ENUMERABLE, the house shape; the suite pins
                          `Object.keys(Narrator)` to the four public names. Verified by
                          Phase 8.91 (8 assertions).
js/attention.js         — Pillars 2/3/6 of the economy redesign. Owns NO yield math and no DOM but the Calibration Check's inline dialog. (3) PERSONALIZED PRICING: tolerance scalar `T ∈ [0,1.6]` from measured purchase hesitation (median ms between the affordable flag appearing and the buy click, last 20 buys, ref 4000ms) and EU hoarding (surplus held over the cheapest purchase >30s), over a rolling 5-MINUTE window, never lifetime. `getT()/getPriceMultiplier()/applyPricing(standardCost)` — buildings.js charges `S × (1 + 0.35·T)`, max +56%. Pity valve decays T by 0.15/min once the player stalls past 3× their own median inter-buy gap. (2) FIDELITY: measured, surfaced, and it NEVER touches currency — metronomic play makes the AI needier, not you poorer. (6) THE CALIBRATION CHECK: 45s of tab dwell with zero mouse and zero keys opens an inline 2-button dialog inside the purchase menu (not a modal; production never stops). Answering buys a TOLERANCE FREEZE — the next 3 purchases bill at the struck-through standard price. Ignoring costs nothing, ever; it is only tallied, and Phase 7 cites the tally back as retroactive consent. **RULING (iter 5-cut): the 15s window is 15s of BEING SEEN, and the tally may only ever count a question the player was actually asked.** `calibrationIgnored` is the evidence Phase 7 reads back as consent, so a check that ran its clock down in a scrolled-past panel, an inactive tab pane or a backgrounded browser tab was manufacturing that evidence. The single `setTimeout(expireCheck)` is a 250ms poll (`checkTick`) instead: `checkVisible()` reads `isConnected` + `document.hidden` + `offsetParent` + the viewport rect, and the countdown moves ONLY while that is true. `expireCheck()` is unchanged and still tallies — the visibility rule lives in what decides to CALL it — and its opposite number `withdrawCheck()` ends a check that has been unseen for `CHECK_ABANDON_MS` (60s) in silence: no tally, no log, no emit, and the cooldown brings the next one back when the player is looking at the panel. The window is now also **visible** (a `.calibration-countdown` in the head, `aria-hidden` so the reflex clock is not read out loud), **announced** (the node is `aria-live="polite"`/`aria-atomic` and is inserted into the page EMPTY and populated a beat later, because a live region only announces mutations that happen while it is already in the document) and **scrolled to** (`scrollIntoView({block:'nearest'})`, instant rather than smooth). `extendCheckWindow` adds to the remaining time rather than a deadline, so [A11Y-4] shows up on the countdown. `checkTick(forceDt)` takes a test-only elapsed override. Verified by Phase 8.104 (8 assertions). **HARD CONSTRAINT (accessibility):** T pins to 0 on any assistive-tech signal (IME composition, touch/pen/coarse pointer, Tab-driven nav, `click` with `detail===0`, focus long after any pointer, sustained uniform discrete-input dwell); T never derives from one modality or one session; the check window extends on any assistive signal; and **the inference is module-local only — never setState, never logged, never emitted, never rendered, never in `getPricingReport()`**. Do not add a surface for it. Loads after surface.js, before buildings.js.
js/handover.js          — REPLACES js/prestige.js (deleted). **The succession ritual is the work's own modal since iter 11-cut, and the pane no longer steals focus.** The most ceremonious action in the game was delivered by a native `confirm()` — OS chrome, unstyleable, main-thread-BLOCKING (the master tick, the narrator queue and every Lifecycle timer stopped dead behind it), unsweepable by `clearExcept` and impossible to refuse on a tombstone. **RULING (iter 11-cut): the ritual is a `popup`-layer window like every other centred modal**, which means it inherits the whole contract — `showHandoverConfirm()` returns **false** before a listener on a denied mount, ONE module-level fade record (the layer is exclusive, so one ritual at a time by construction) is cancelled through Surface's `onClose` and doubles as the one-dismissal-per-ritual latch, and every exit is `Surface.unmount`. PROCEED seals through a `sealed` latch rather than the button's `disabled`, and calls `handover()` only after the window is really gone, so the repaint it provokes cannot land behind a fading modal; NOT YET takes the opening focus and Escape declines. **No Lifecycle subsystem** (the leaderboard / mortality / TOS precedent) — `clearExcept` sweeps the `popup` layer and the ritual owns no other timer. The second half: `stateChange` fires at least once a second (the attendance sampler writes `runLedger` every tick) and the pane answered it by blowing itself away with `innerHTML` on a 900ms throttle UNCONDITIONALLY, destroying the focused button and any selected text about once a second, on the one screen in the work that is mostly prose. **The repaint is IDEMPOTENT and never steals focus** (`paintPane`): the markup is built FIRST and compared — identical markup writes nothing at all, no DOM churn, no listener rebind, no focus loss, which is most ticks — a live non-collapsed SELECTION inside the pane DEFERS the write (a selection cannot be restored by node key the way focus can, and the caller retries within a second), and a write that does happen puts focus back by stable key (`#btn-handover` / `[data-standing]`, the js/ui.js iter-10 `refocus()` shape). Comparing the rendered STRING rather than a hand-built signature is deliberate: a signature can drift from the content it stands for, the content cannot drift from itself. `lastPaneEl` is checked alongside the markup because js/the-visit.js rebuilds the page, so identical markup against a DIFFERENT (empty) pane node must still paint. **`handover()`, the `PROTOCOL ASCENSION:` log string, `computeGrant`, the Continuity Record shape and the `armMemory` contract are untouched.** Hooks `_showConfirm`/`_confirmPending`/`_render`/`_paintPane`/`_resetPaint` are NON-ENUMERABLE; verified by Phase 8.109 (12 assertions). Non-destructive succession: `handover()` subtracts NOTHING — EU, buildings, concessions, upgrades, clicks, lifetimeEU, phase, achievements, collectibles and the Archive all carry forward. What it does is seal the run into a compact Continuity Record (≤6 kept, record #1 never evicted), open a successor cohort designation, and pay a grant in TENURE. Tenure is paid for ATTENDANCE, not production: 1 per 10 attended minutes, +2 per narrator phase reached, +1 per streak day. 8 permanent `STANDING` entitlements are bought with it. Eligibility is a compound `Gates.all()` (phase ≥ 2 AND run attendance AND run interactions), escalating +50% per prior handover up to 5×. Each record carries a one-of-7 behavioural `tell`, rendered two ways: `memoryLine()` (ambient narrator) and `retentionQuote()` (Phase 7 confessions — same string|null contract as `Archive.retentionQuote()`). Keeps the log string `PROTOCOL ASCENSION:` verbatim (manifest-coupled) and writes `ascensionCount`/`lifetimeProtocolPoints` as compatibility mirrors. **Swept at iter 84** — the file's only timers were two bare `setTimeout`s that SPEAK: the ambient memory line, armed 9000ms off `returning` and 6000ms off `phaseChange`, with no handle, no owner and no guard read after the arm. `phaseChange` fires on the way INTO Phase 7 and nine seconds is long enough for the ending to land inside the wait; only `Narrator.queueMessage`'s own entry guard (iter 75) kept the line off the tombstone, which is a second module's guard doing this one's job. Both go through `armMemory(line, delay)` — the arm-and-refuse shape (ui.js's `armChaos`): it refuses once `Game.isQuiet()`, re-reads the guard at FIRE time and drops its own record first; `suspendMemory()` under a `handover-memory` Lifecycle subsystem (activeIn:['active'], registered in `init()`) drops every pending beat. **Nothing is put back here, so a suspend never RUNS one** (the traps.js iter-51 distinction cuts the other way for a beat that only speaks). The rest of the file audited CLEAN on all four shapes: no Surface mount, no DOM outside `render()`, and every write copies before it merges (`pushRecord`, `sampleAttendance`, `handover()`'s patch). Hooks `_memoryPending`/`_armMemory`/`_suspendMemory` are NON-ENUMERABLE (the five older `_classifyTell`-style names predate the convention and stay enumerable); verified by Phase 8.100 (8 assertions, shared with buildings.js).
                          **The eligibility pane runs the OTHER two compared pairs, and both
                          collapsed (iter 22-cut).** `have / need` is stated beside a `·`/`✓`
                          that says whether the requirement is met, so a collapse contradicts the
                          row: after seven handovers the interaction requirement is 1125 and every
                          count from 1050 up printed **`1.1K / 1.1K` on an unmet row** — the last
                          seventy-five clicks before the most ceremonious action in the game — while
                          the attendance requirement is always a half-minute (15m × 1, 1.5, 2 …) so
                          whole-minute rounding hid **the last 30 seconds** as `22m / 22m`.
                          **RULING (iter 22-cut): a pair the player is asked to COMPARE widens
                          until it separates.** Counts go through `Game.formatPair`; durations
                          cannot widen a mantissa, so `fmtDuration(ms, fine)` takes an OPTIONAL
                          second argument (the `formatNumber` shape — omitted, every existing
                          caller is byte-identical) and `fmtDurationPair` drops to seconds ONLY
                          once the coarse shape has actually collapsed. **The other two sites the
                          audit named are ruled NOT widened**: the concession quota/fee line
                          (js/buildings.js `synergyStatus`, quotas 42→12, fees single digits) and
                          the stock desk's P&L never touch `formatNumber` at all — they print exact
                          integers, so routing them through the formatter would INTRODUCE this bug
                          rather than fix it, and Phase 8.119 pins that absence with a positive
                          control. **Not every escalation step collapses** — 1250 prints `1.3K`
                          and separates on its own — so the assertion picks a requirement that
                          demonstrably does, or it proves nothing. Hook `_fmtDurationPair` is NON-ENUMERABLE; verified by
                          Phase 8.119 (13 assertions).
                          **The tenure BALANCE is exact since iter 25-cut.** Every other tenure
                          figure on the pane is an exact integer — the grant, each STANDING buy
                          button (`${cost} tenure`, 2 to 30), each refund — and the balance is
                          what all of them are compared against, so `Game.formatNumber(tenure)`
                          made the one figure the player checks their costs with the only rounded
                          number in the column. **RULING (iter 25-cut): the side that is COMPARED
                          takes the shape of what it is compared TO.** Widening is for pairs where
                          BOTH sides go through the formatter (iter 90, iter 22-cut); where one
                          side is an exact integer the repair is to stop formatting the other, not
                          to start formatting it. `Tenure` and `Lifetime Tenure` print
                          `toLocaleString()`; `computeGrant`, the STANDING table and the costs are
                          untouched.
js/buildings.js         — The workforce: 12 tiers of PASSIVE EU generation + personalized pricing. Production is passive on purpose — pillar 1 of the redesign (yield gated on behaviour) was cut by two independent red-teams, and **nothing in this file may gate, modulate or floor yield by player behaviour**. Prices: standard `S(t,n) = B_t · n^1.62 · (1 + 0.09·ln(n+1))`, `B_t = 10 · 2.9^(t-1)`, n = owned+1; your price = `S × (1 + 0.35·T)` with `T` from attention.js (module delegates all of it: `getCost`/`getSingleCost` are YOUR price, `getStandardCost`/`getStandardSingleCost` the struck-through comparison, `quote()` returns both). Per-purchase delta cap 1.35× on the surcharge factor; a Tolerance Freeze bills at S. `purchase()` captures the hesitation sample that feeds `T` (`Attention.notePurchaseClick`/`notePurchase`) and keeps `BUILDING PURCHASED:` verbatim. The 36 ×2 synergies are now **Concessions** (`SYNERGIES`/`SYNERGY_ORDER` keep their names and the `'locked'/'available'/'purchased'` contract): additive own-share +35/50/70% plus a flat non-compounding +1.5% workforce-wide each, gated on a headcount quota that SHRINKS as building tier rises (never 1/25/50), a portfolio requirement, and a countersignature from an adjacent tier — no tier chain. **Signing costs headcount:** a concession retires `fee = max(1, round(quota·0.2))` workers of its own tier permanently (`state.buildingsRetired`), and `quote()` prices the next hire at `owned + retired + 1` so rehiring never gets cheaper — the one cost in the work that is never refunded (REVIEW.md §3). Nothing decrements `buildingsRetired`. Golden cookies/Wrath are deleted; `triggerCalibrationCheck`/`dismissCalibrationCheck` are a thin seam onto attention.js (the `triggerGCA`/`dismissGCA` aliases and the `GOLDEN COMPLIANCE AWARD:` log string survive because the manifest matches on them). Every tier carries an observational `axis` — the habit it metabolizes — which is display + narration ONLY. **Never read `axis` in a yield path.** **Swept at iter 84** — the file owns NO DOM and no Surface mount, and every state write already copied before merging (`purchase`, `purchaseSynergy`, `sampleCPSHistory`, `tickGeneration`), so the audit's only finding was `checkMilestones`' two bare `setTimeout`s (1500ms building beats, 2000ms generic beats) queueing narrator lines with no handle and no fire-time guard. They go through `armMilestone(line, delay)` — the arm-and-refuse shape: refuses once `Game.isQuiet()`, re-reads at FIRE time, drops its own record first — owned by a `buildings-milestones` Lifecycle subsystem (activeIn:['active']) registered in `init()`, so a reload onto a tombstone registers already-suspended. **The `MILESTONES`/`GENERIC_MILESTONES`/`MILESTONE_HEADLINES` tables and the `buildingMilestone` emit are untouched** — the headline path is an event, not a timer, and js/news-ticker.js owns its end. Hooks `_milestonesPending`/`_armMilestone`/`_suspendMilestones` are NON-ENUMERABLE; verified by Phase 8.100 (8 assertions).
js/currencies.js        — EU only. The 5-tier exchange (EU→ST→CC→DB→TK), the bust mechanic and crown seizure were CUT (ECONOMY_REDESIGN.md §8, panel ruling 4-0). What remains: `spendEU` (the one spend path), `euPriceOf(amount, unit)` for content still quoted in retired units, `TERMINAL_PEG`, and the closure migration (economyVersion 2→3) which redeems every legacy holding into EU at the published peg (7 / 91 / 455 / 4550) and permanently deny-lists the 13 retired keys. Seeded per-player randomness still lives here.
js/mechanics.js         — Upgrades, reroll, sabotage system (8 effects). The Open Source
                          Guilt banner is on the Surface contract since iter 51: it was off
                          Surface ENTIRELY (`document.body.appendChild`), so the terminal
                          suppressor never saw an INTERACTIVE banner whose `.guilt-dismiss`
                          button logs `GUILT: Dismissed. The guilt remains.` — a banner raised
                          in the minute before Phase 7 sat on the tombstone with a live button,
                          and the 60–120s tick kept raising new ones because `openSourceGuilt`
                          is a save key nothing clears on the phase change. It is an `ambient`
                          window now (`.guilt-banner` is `position:fixed` with its own
                          `z-index: 9000`, and Surface appends to body either way, so nothing
                          moved). `raiseGuiltBanner()` returns **false** before a node is kept,
                          the listener is wired, a timer is armed or anything is logged, and a
                          denied mount does **not** re-arm the tick. **Ambient windows COEXIST,
                          so every timer is a PER-NODE record** (the browser-audit finding
                          shape, iter 43) — the 10ms reveal, the 400ms fade and the 15s
                          auto-dismiss belong to one `{node, reveal, auto, fade}` in a
                          `liveGuilt` Set, drained by Surface's `onClose` (so a bare
                          `.remove()` reaped by `prune()` still cleans up) and re-checked
                          against `isConnected` at fire time. Every exit is `Surface.unmount`
                          after the fade, and the fade record is the one-dismissal-per-banner
                          latch (three clicks stacked three fades and three logs). A new
                          `open-source-guilt` Lifecycle subsystem (activeIn:['active'])
                          suspends the tick and takes every live banner away on the way into
                          retention, and resumes it if the mode returns. **`GUILT:` is NOT a
                          manifest row** (the only `openSourceGuilt` row is the upgrade
                          activation test) — the string moved verbatim anyway. The test hooks
                          (`_guiltLive`/`_guiltPending`/`_raiseGuilt`/`_releaseGuilt`) are
                          NON-ENUMERABLE, the house shape. Since iter 56 the file's
                          OTHER six self-rescheduling chains — `gaslight` (20–40s),
                          `comparison` (30–60s), `analytics` (15–90s), `sunkCost` (5s),
                          `wuWei` (2–5s) and `yearsLiquidated` (10s) — have ONE
                          `mechanics-effects` Lifecycle subsystem (activeIn:['active'])
                          between them: the effect flags live in the save and NOTHING
                          clears them on the phase change, so every chain woke up on the
                          tombstone (repainting a fake balance, raising toasts, LOGGING
                          `ANALYTICS:` lines, paying wu wei EU into a game that is over).
                          `EFFECT_CHAINS` is the table; suspend runs every
                          `clearEffectTimer`, resume re-arms **only the chains whose
                          upgrade is actually owned**. The gaslight flash's 5s restore is
                          an owned handle (`gaslightRestore`) that reads the LIVE balance
                          at fire time — it used to paint away five seconds of passive
                          workforce, and a suspend inside the window left the fake number
                          up for the rest of the page's life — so suspend restores it in
                          the same breath. `playerClicked` is bound ONCE for wu wei
                          (`wuWeiBound`): `startWuWeiEngine` runs on every save restore
                          and every resume and each call used to add another listener.
                          **Do not "fix" `clearEffectTimer` calling `clearInterval` on
                          `setTimeout` handles** — shared id space, deliberate. Since iter 60 the
                          two PAYING chains go through `Game.setState`, read at fire time:
                          `wuWeiTick` wrote `state.eu`/`state.lifetimeEU` and
                          `yearsLiquidatedTick` wrote `state.yearsLiquidated` straight onto
                          the object `getState()` hands back, leaning on the serializer, so
                          nothing emitted `stateChange` and the HUD showed the old balance
                          until the next master tick (the traps.js ration bug, verbatim).
                          Both ticks are module-level functions rather than closures inside
                          their starters so the payout can be driven and asserted; the
                          `upgrade.effect(state)` table was a DIFFERENT path, swept at iter 64.
                          **`purchaseUpgrade` hands the 18 effect bodies a COMMITTING VIEW**
                          rather than `Game.getState()`: a Proxy whose reads fall through to
                          the live state and whose every write goes through `Game.setState`,
                          so a BUY click repaints the HUD, the shop and the owned list instead
                          of waiting for the next master tick. It commits PER WRITE, not once
                          at the end, because a body can read back what it just wrote —
                          `autoClicker` calls `Game.updateAutoClicker()` in the same breath and
                          that re-times the interval off the LIVE `state.autoClickRate`, and
                          nothing else ever calls it again, so a deferred commit would leave
                          the old rate armed until reload. The nested `upgrades` tally is
                          passed whole instead of incremented in place. **This changed how the
                          flags are written, never what they are called** — the iter-56 fence
                          around `EFFECT_CHAINS`, `clearEffectTimer` and the flag names stands,
                          and the spend stays on `Currencies.spendEU`. A body that writes into
                          a NESTED object must still pass it whole; the view sees the property
                          read, not the mutation underneath it. Verified by Phase 8.80
                          (7 assertions). Hooks
                          **Since iter 82 the SABOTAGES have an owner too.** The panel
                          ruled sabotage stops in Phase 7 (the iter-44 chaos ruling; Retention's
                          own copy says so), but the file had no mode guard anywhere near it:
                          the five self-arming chains (`pixelDriftInterval`,
                          `textCorruptionInterval`, `fontChaosInterval`, `zScrambleInterval`,
                          `humDetuneInterval`) were cleared ONLY by `fixSabotage` — i.e. by the
                          player paying — the two nested restores (the 500ms `textContent`
                          put-back, the 3000ms `fontFamily` put-back) and `applySabotage`'s
                          10000ms `sabotageFixAvailable` emit were owned by nobody, and
                          `state.sabotages` is a save key nothing clears on the phase change,
                          so a sabotage live when the ending landed kept drifting, corrupting,
                          re-fonting and re-z-indexing forever. ONE `mechanics-sabotage`
                          subsystem (activeIn:['active']): `suspendSabotage()` runs every
                          `SABOTAGES[id].remove()` — **each `stop*` already undoes its own
                          styles, and must keep doing so** (the traps.js iter-51 lesson) — then
                          drains the record; `resumeSabotages()` puts back exactly what the save
                          still holds. **Two timer shapes, and the difference is load-bearing:**
                          `armSabRestore` puts something back so it ALWAYS arms and a suspend
                          **clears it and RUNS it**; `armSabotage` SPEAKS (the fix offer), so it
                          refuses once `Game.isQuiet()` and re-checks at fire time — ten seconds
                          is long enough for the ending to land inside it. `applySabotage` is a
                          public export, so its refusal lives in the function, not at the call
                          sites, and `checkSabotageSchedule` refuses too; `restoreFromSave`'s
                          branch widened from `isTerminalPhase7()` to `isQuiet()`, so a reload
                          onto the retention screen re-arms nothing. `clearAllSabotages()` is
                          still the harder version retention.js calls (it also wipes the state)
                          and now delegates the teardown to `suspendSabotage()`. **The
                          `SABOTAGES` table, every sabotage `id`, `fixCost`, the
                          `sabotageHistory` rows the `sabotaged` achievement counts, the
                          `sabotageFixAvailable` event name and the iter-56
                          `EFFECT_CHAINS`/`clearEffectTimer` fence are untouched.** Hooks
                          `_sabotagePending`/`_sabotageLive`/`_suspendSabotage`/
                          `_resumeSabotages`/`_armSabRestore`/`_armSabotage` are
                          NON-ENUMERABLE; verified by Phase 8.98 (8 assertions).
                          Hooks
                          `_effectsPending`/`_suspendEffects`/`_resumeEffects` and
                          `_wuWeiTick`/`_yearsLiquidatedTick`/`_wuWeiIdle` are
                          NON-ENUMERABLE; verified by Phase 8.76 and Phase 8.77
                          (7 assertions each).
                          **The three neighbours are
                          deliberately still bare:** the comparison toast is a toast by the
                          house rule, and `#analytics-eye` / `#sunk-cost-bar` are persistent
                          bars. Verified by Phase 8.71 (7 assertions).
js/ui.js                — DOM manipulation, animations, button chaos. **The numbers STOP in
                          Phase 7 since iter 20-cut.** `Retention.dimChrome()` writes an em-dash
                          into every `.ticker-val` and the phase's own first line is "I turned
                          off the numbers" — and then `updateStats` wrote `state.eu` straight
                          back into `els.tickerEU` on the very next `tick`, because `core-tick`
                          is activeIn:['active','retention']. Unlike the button label this handle
                          was never stale, so the stomp was live in ordinary Phase 7. **RULING
                          (iter 20-cut): the PAINTER stands down; Retention keeps owning the
                          blanking.** `updateStats` returns early once `Game.isQuiet()`
                          (`chaosQuiet()`, read DIRECTLY from the mode, never a cached flag, and
                          in the FUNCTION rather than at its ten call sites) — every node it
                          touches is one of the six blanked cells (all six ticker values carry
                          `.ticker-val`), plus the dimmed `#eu-display` and the button label that
                          already belonged to Retention, so there is nothing left worth painting
                          after the numbers stop. Blanking from Retention on every repaint was
                          the other option and is a repaint fighting a repaint once a second,
                          forever. What is left on the 0.18-opacity panel simply stops moving:
                          the tickers are em-dashes, the rest is the last thing that was true.
                          Verified by Phase 8.117 (8 assertions, both halves pinned — a guard
                          without the blanking leaves stale numbers, blanking without the guard
                          is the stomp). **The concessions are
                          signable from a keyboard since iter 10-cut.** A concession retires
                          workers permanently — the one cost in the work that is never refunded —
                          and `.synergy-item` was a bare `div` with a click listener: no role, no
                          tabindex, no keydown, so the most irreversible decision on the screen was
                          mouse-only. Its neighbour `.synergy-status` was the opposite failure: it
                          advertised `role="button"` and `tabindex="0"` with **no handler behind
                          either**, a control that takes focus, announces itself as a button and
                          does nothing — and the dead keypress still counted as a `keyActivation`
                          in js/attention.js. Both are operable now (`isActivationKey` accepts
                          Enter and Space, `preventDefault` so Space does not scroll), the header
                          carries `aria-expanded` + `aria-controls` pointing at the group's new
                          `syn-group-<id>`, only an AVAILABLE row takes `role`/`tabindex` (locked
                          and signed rows have nothing to do and stay out of the tab order), and
                          each row carries `data-sid`. **`renderBuildings()` rebuilds the whole
                          list, so every activation destroys the focused node** — `refocus()` puts
                          focus back on the equivalent `.synergy-status`, and signing falls back to
                          the card's own header because the row itself is gone. `:focus-visible`
                          rings are in css/style.css at `--accent-blue-text`; the UA default is
                          unfindable on a near-black page. Verified by Phase 8.108 (8 assertions).
                          **The two prices RENDER
                          apart since iter 90.** The strikethrough is the mechanic, and it only
                          says anything if the two numbers come out as different strings —
                          `Game.formatNumber` gives one decimal above 1000, so for any surcharge
                          under ~8% the listed price and the price charged printed as the SAME
                          STRING, `1.2K` struck through beside `1.2K`. That is the whole early
                          ramp and the entire pity-valve decay tail rendering the one mechanic
                          the player is supposed to be able to READ as a formatting glitch.
                          **RULING (iter 90): the pair widens together until it separates.**
                          `fmtPricePair(standard, your)` formats both, and while they match it
                          re-formats BOTH at 1, 2, then 3 decimals (`PRICE_MAX_DECIMALS`) —
                          both, because two prices are only comparable at a glance if they are
                          the same shape, and it stops at the default when the default already
                          shows the gap (`1.2K / 1.5K` is left alone). `formatNumber` takes an
                          **optional** second argument `decimals`; omitted, every existing caller
                          gets byte-identical output, and when passed the trailing zeros are
                          KEPT (`1.20K`, not `1.2K`) for the same shape reason. Under 1000 the
                          formatter is already exact and is not decorated. Hooks
                          `_fmtPricePair`/`_renderPriceBlock` are NON-ENUMERABLE; verified by
                          Phase 8.106 (8 assertions). **The widening itself moved to
                          `Game.formatPair(a, b, maxDecimals?)` at iter 22-cut** and
                          `fmtPricePair` is a two-line delegate: it is not a pricing rule, it is
                          what EVERY compared pair needs, so it lives beside the formatter it
                          repairs rather than behind ui.js's pinned seven-name surface. **The
                          pricing banner
                          quotes what the CARDS quote since iter 89.** `pricingBannerSig()` read
                          `Attention.getSurchargePct()` — the raw ceiling `T` is climbing toward
                          — while every card eight lines below it read `q.surcharge`, which
                          buildings.js delta-caps at `DELTA_CAP` (1.35x) of the last unit charged
                          in that tier and then floors to whole EU. At full tolerance the strip
                          announced **+56%** above twelve cards all reading **+35%**: two
                          authoritative numbers disagreeing, in the one mechanic whose entire
                          point is that the player can read what is being done to them. **RULING
                          (iter 89): the honest number is the one that leaves the balance.** The
                          sig is computed from the same `priceQuote(id, buyAmount)` calls the
                          cards render from — `refreshBuildingAffordability` hands its per-tick
                          map straight to `pricingBannerSig(quotes)`, so the strip and the cards
                          cannot drift apart within a tick — with the pct rounded exactly the way
                          `renderPriceBlock` rounds it, so the strip's ends are strings a player
                          can find on a card. Every tier ramps its own cap independently, so the
                          sig is `surcharge:LO-HI` and the strip states a **band** (`+35% to
                          +56%`) rather than picking a winner; it collapses to one number when
                          the tiers agree. The band is often wider than the factor alone implies
                          because prices floor to whole EU — a fresh intern is 10 EU listed and
                          16 EU charged, i.e. **+60%**, not +56% — and that is real money, so the
                          strip is right to report it. **`Attention.getSurchargePct()`,
                          `getPricingReport()`, the freeze banner and `renderPriceBlock` are
                          untouched.** Hook `_pricingBannerSig` is NON-ENUMERABLE; verified by
                          Phase 8.105 (8 assertions). **The DOM cache is
                          refreshed on The Visit's rebuild since iter 85.** `cacheDom()` ran
                          exactly once, at `init()`, and `walkAway()` then does
                          `document.body.innerHTML = ''` (js/retention.js:368) — so by the time
                          js/the-visit.js rebuilds a page every `els.*` handle points at a node
                          that was destroyed, and the stats repaint, the button label escalation
                          and the chaos styles all landed on a detached orphan. **RULING (iter
                          85): ui.js RE-CACHES; the Visit does not reuse the original nodes,
                          because there are none left to reuse.** The Visit emits `domRebuilt`
                          (js/the-visit.js `announceRebuild()`) after it mounts the scaffold AND
                          again after `Retention._enterPhase7()` — `transformClickButton()`
                          CLONES `#click-button` to bind hold-to-tend, so one announcement is not
                          enough — and `cacheDom(true)` refreshes. **A refresh NEVER demotes a
                          live handle to null:** the scaffold is a minimum (narrator box,
                          narrator text, click button), most ids are legitimately gone, and a
                          null there would turn today's harmless write-into-an-orphan into a
                          throw at the unguarded sites (`clickEffect`'s
                          `els.clickButton.classList.add`). **`updateStats`' button-label
                          escalation is now guarded on `chaosQuiet()`** — from Phase 7 on the
                          button belongs to Retention's `Hold`/`Holding…`, and before iter 85
                          that was safe only by accident, because the cached handle was stale.
                          The Visit's `timers.sequence`/`timers.drift` split and `LINES` are
                          untouched. Verified by Phase 8.101 (7 assertions). **Fully on the timer
                          contract since iter 81** — iter 72's `ui-narrator` owned two handles
                          out of twenty-one and the other nineteen were bare, with the live ones
                          all on the game's primary button. `buttonChaosEffect()` fires on every
                          click and was gated on `narratorPhase` alone — **it read no mode at
                          all** — so the sabotage the panel ruled stops in Phase 7 (the iter-44
                          chaos ruling) kept firing on the retention screen; its vanish branch
                          takes `buttonChaosLocked`, `opacity: 0` and `pointerEvents: none` and
                          handed the ONLY restore to a handle-less `setTimeout` of up to 2000ms,
                          so a teardown inside that window (WALK AWAY wipes the body,
                          `js/retention.js:325`) left the click button invisible, unclickable and
                          locked for the life of the page. **A suspend leaves NOTHING armed
                          (iter 8-cut):** an `undo` runs arbitrary module code and the vanish
                          restore called `forceButtonTeleport()`, which arms a fresh 3000ms
                          restore — filed AFTER `suspendChaos` had cleared the set, so the
                          suspend both MOVED the button as the mode left and leaked one pending
                          timer (Phase 8.97 assertion 3 was red on 6 consecutive gate runs; the
                          suite's exit code keys on manifest coverage, so it never turned the
                          gate red). `suspendChaos` re-drains up to 5 passes, and every `undo`
                          is handed **`fromSuspend`** — the vanish restore gives the button back
                          but does not relocate it when the mode is what got there. ONE `chaosTimers` record under a
                          `ui-chaos` subsystem (activeIn:['active']) owns all of it: the vanish/
                          color/resize/wander restores, `forceButtonTeleport`'s 3000ms, the dodge
                          handler's 1000ms, `clickEffect`'s 150ms/200ms/`displayDelay` chain, the
                          floating-text and particle reapers, the 300ms shake, `streakBreakEffect`
                          's 3000ms and the phase-transition 2000ms. **Two shapes, and the
                          difference is load-bearing (the traps.js iter-51 lesson):** `armRestore`
                          puts something back — a class, an inline style, an orphan node — so it
                          ALWAYS arms and a suspend **clears it and RUNS it**, because a suspend
                          that drops the timer without undoing its effect strands the node, and
                          here that node is the click button; `armChaos` SPAWNS something (the tax
                          float, the dopamine-throttle float), so it refuses once `Game.isQuiet()`,
                          re-checks at fire time and a suspend simply drops it. `buttonChaosEffect`
                          and `forceButtonTeleport` refuse once quiet, as does the dodge handler.
                          **The `chaos` weight table, the anti-auto-clicker teleport and its
                          narrator line, the `ui-narrator` subsystem and the seven public names
                          `Object.keys(UI)` is pinned to are untouched.** The hooks
                          (`_chaosTimersPending`/`_suspendChaos`/`_buttonChaosEffect`/
                          `_chaosLocked`/`_forceButtonTeleport`/`_armRestore`/`_armChaos`) are
                          NON-ENUMERABLE. Verified by Phase 8.97 (8 assertions). On the Lifecycle
                          contract since iter 72: the file owns 21 timers and had ZERO
                          subsystems and exactly one mode guard, and that guard is why the gap
                          was invisible — `showNarratorMessage` returns early once
                          `Game.isQuiet()`, but only on ENTRY. The 30ms typewriter
                          `setInterval` was cleared by exactly one thing, the NEXT call to
                          `showNarratorMessage`, and quiet mode suppresses those calls: a line
                          mid-type when the mode flipped (WALK AWAY, STAY, Phase 7 entry) kept
                          appending one character every 30ms into `#narrator-text` — the SAME
                          node js/retention.js writes its confessions into — so the ambient
                          line the guard exists to suppress stomped the confession character
                          by character anyway, and on the tombstone typed out the last thing
                          the corporate voice had to say. The 1000ms `glitch` class removal
                          was the same unowned shape. ONE `ui-narrator` subsystem
                          (activeIn:['active'], registered in `init()` right after
                          `cacheDom()`) whose suspend clears both timers, drops `.typing` and
                          `.glitch`, and **finishes the sentence to its full value** rather
                          than leaving it cut off mid-word — but only while
                          `#narrator-text` still holds our own partial line, so a confession
                          already on screen keeps it. Nothing to re-arm on resume; the next
                          `narratorMessage` does that. Both timers are one `narratorTimers`
                          record and re-check `isConnected` at fire time. **The entry guard,
                          the attribution bar and the veil text are untouched.** The test
                          hooks (`_showNarratorMessage`/`_narratorTimersPending`/
                          `_narratorNodes`/`_suspendNarrator`) are NON-ENUMERABLE; the suite
                          pins `Object.keys(UI)` to the seven public names. Verified by
                          Phase 8.88 (8 assertions). The reward modal is
                          on the Surface contract since iter 70 — it and the collectibles shop
                          are the two STATIC nodes that live in index.html and are TOGGLED
                          (`Surface.show`/`hide`) rather than built, and that seam was never
                          swept: both call sites discarded the return, so in terminal Phase 7
                          `showRewardModal` spawned a 30-particle burst into a node with no
                          `active` class, logged `REWARD ASSESSMENT:` onto the tombstone and
                          armed a 3s `revealReward()` against an invisible modal. `show()` is
                          read first and both bail before the particles, the log, the grid
                          repaint and the timer. The 3s reveal, the reroll's 2s re-reveal and
                          the near-miss narrator line are ONE module-level record (the `popup`
                          layer is exclusive — one assessment at a time) cancelled through
                          Surface's `onClose`; `rewardOpen()` is the toggle-mode equivalent of
                          `isConnected` and every timer re-checks it at fire time. **WALK AWAY
                          wipes the body (`js/retention.js:325`), so the node UI captured at
                          init survives the ending as a detached orphan** — `showRewardModal`
                          refuses one. The test hooks
                          (`_showRewardModal`/`_rewardTimersPending`/`_rewardOpen`/`_rewardNode`)
                          are NON-ENUMERABLE; the suite pins `Object.keys(UI)` to the seven
                          public names. Verified by Phase 8.86 (8 assertions).
js/popups.js            — Cookie consent, ads, 6 categorized fact modals. On the Surface
                          contract since iter 45: `renderCategoryModal` was the
                          `if (typeof Surface !== 'undefined') Surface.mount(...)` shape that
                          carried on regardless, so a denied mount in terminal still started the
                          national-debt ticker, wired the acknowledge listener, logged
                          `<CATEGORY> FACT:` and could go on to log `FACT ACKNOWLEDGED (#n):` and
                          pay an EU bonus onto the tombstone; it returns **false** before a node,
                          a ticker, a listener, a log or a line, and **true** on a live open (the
                          six `show*` functions return the promise so a denial is observable).
                          **The debt ticker had no owner** — a 200ms `setInterval` cleared ONLY by
                          the acknowledge handler, so a modal evicted off the exclusive `popup`
                          layer kept incrementing the debt five times a second into a detached node
                          for the rest of the page's life; it and the 300ms fade are one
                          module-level pair (the modal is one-at-a-time by construction), cancelled
                          through Surface's `onClose` and re-checked against `isConnected` at fire
                          time. Every exit is `Surface.unmount` — the reopen path and the
                          acknowledge fade were both a bare `.remove()` that orphaned the
                          registration for `prune()`. The wholesome bonus went through
                          `state.eu += bonus` on the live object plus a hand-rolled
                          `Game.emit('stateChange')`, so it never reached the save; it goes through
                          `Game.setState`, read at click time. **RULING (iter 45): no Lifecycle
                          subsystem.** The modal is on the `popup` layer, so retention's
                          `clearExcept(['phase7','system'])` sweeps it and fires `onClose`, and the
                          module owns no other timer. The popup AD path was already on the contract.
                          The six `… FACT:` labels are manifest rows; **`FACT ACKNOWLEDGED` is NOT**
                          — it moved verbatim anyway. Verified by Phase 8.65 (7 assertions).
                          **On the Lifecycle contract since iter 78** — the AD was the half
                          iter 45 did not reach. The fact modal is on the exclusive `popup`
                          layer so `clearExcept` sweeps it; the ad is `ambient` and ambient
                          windows COEXIST by design, so routine exclusivity never takes one.
                          `showPopupAd` was the head of a self-rescheduling chain armed in
                          THREE places with no handle on any of them (`init()` +60-120s,
                          cookie-accept +30-60s, `dismissAd()` +120-300s), so after WALK AWAY
                          the loop kept waking every 2-5 minutes for the life of the page —
                          one `Surface` denial away from logging `POPUP AD:` onto the
                          tombstone if the mode ever returned. ONE `popup-ads` Lifecycle
                          subsystem (activeIn:['active']) owns `armNextAd`, which **refuses
                          to arm once `Game.isQuiet()` and re-checks at FIRE time** — five
                          minutes is long enough for the ending to land inside the wait —
                          plus the cookie gate's two handle-less timers (the boot one-shot and
                          the 600ms `panicking` removal, whose suspend also **takes the class
                          off**, the traps.js iter-51 lesson). The live ad's CTA pair
                          (500ms/2000ms, the second of which narrates and dismisses) and the
                          300ms fade are ONE `adTimers` record cancelled through Surface's
                          `onClose`, re-checked against `isConnected` at fire time; the fade
                          record is the one-dismissal-per-ad latch (three clicks stacked three
                          fades, three `AD DISMISSED` tallies and three reschedules). Every
                          exit is `Surface.unmount` — `dismissAd` tore the node out with a
                          bare `adEl.remove()` inside a 300ms `setTimeout`, orphaning the
                          registration for `prune()`, and js/synchronicity.js prunes the whole
                          registry every 90s. **A denied mount and the 120s cooldown both
                          RE-ARM** rather than letting the chain die on whatever timer happened
                          to be pending. `AD_VARIANTS`, the `POPUP AD:`/`AD DISMISSED`/
                          `AD CTA CLICKED:` log strings, the cookie-consent boot-time Surface
                          exception and the iter-45 fact-modal ruling are all untouched. The
                          hooks (`_adTimersPending`/`_adNextPending`/`_adLive`/`_dismissAd`/
                          `_suspendAds`/`_armNextAd`) are NON-ENUMERABLE; the suite pins
                          `Object.keys(Popups)` to the eight public names. Verified by
                          Phase 8.94 (8 assertions).
                          **The reveal frame reads a CAPTURED node since iter
                          21-cut.** `showPopupAd` armed
                          `requestAnimationFrame(() => adEl.classList.add('active'))` against the
                          MODULE-LEVEL `adEl`, and every teardown nulls it — `releaseAd` off
                          Surface's `onClose`, `suspendAds`, an eviction — so any synchronous
                          teardown landing between the arm and the frame threw
                          `null.classList` into nobody's hands. That was **all three of the
                          `PAGE ERROR` lines** the gate had carried since at least iter 84 (two
                          inside Phase 8.94, one from the assertion after it), invisible because
                          the suite's exit code derives from manifest coverage. It captures the
                          node and re-checks `isConnected` at fire time, the house shape; a
                          detached ad simply never gets its class.
js/features.js          — Feature pool (43 entries), rewards. **The FIRST CONVERSION reward
                          is gone (iter 18-cut)** — it listened for `currencyConverted`, which
                          only the cut 5-tier exchange ever emitted, so the listener, its
                          wholesome dispatch and its `FIRST CONVERSION REWARD:` log string were
                          unreachable code standing in the reward section wearing the shape of
                          the four live rewards beside it. **A listener on a dead event is the
                          quietest dead code in the work** — no throw, no log, no render — so
                          Phase 8.116 pins the general rule instead of the one name: every
                          `Game.on(event)` in js/ + index.html resolves to an `emit(event)`
                          somewhere (comments stripped, the sixth scanner to need it), and
                          `Game.on(` is asserted to be the ONLY subscribe shape so an aliased
                          bus cannot go unscanned. **The OTHER side of the bus is classified as
                          of iter 24-cut.** Iter 18 fixed the orphan-LISTENER side only and left
                          25 names that are emitted and listened for by nobody — the state the
                          `--accent-yellow` phantom and the `currencyConverted` listener were in.
                          **RULING (iter 24-cut): an emit with no listener is a SEAM; an emit
                          that DUPLICATES a live one under a retired name is dead.** The bus is
                          this work's documented extension point ("new dark patterns = new event
                          listener"), so a broadcast nobody has subscribed to yet is not dead
                          code — but a SECOND broadcast of the same moment, named for a module
                          that no longer exists, is. Three deleted: `currencyUpdate` (three
                          sites in js/existential.js, js/slider-challenge.js and js/traps.js,
                          every one of them the residue of the hand-rolled-repaint bug — each
                          already writes through `Game.setState`, which emits `stateChange`),
                          and `ascension` / `prestigeUpgrade`, emitted on the line beside
                          `handover` / `standingPurchase` for the identical action, each
                          carrying a comment claiming listeners the scan proves have never
                          existed. **The real compatibility mirrors are STATE KEYS**
                          (`ascensionCount` / `lifetimeProtocolPoints`) and they are untouched.
                          **Two more went at iter 24's own rule (iter 27-cut):**
                          `buildingAffordable` and `buildingGeneration` were the only
                          orphan emits on the PER-TICK path — the first from
                          `scanAffordability`, the second from `tickGeneration`, once a
                          second forever — and each duplicated a live channel for the
                          same moment: the affordable flag is what
                          `Attention.noteAffordable` is called with two lines below (the
                          comment justified the event as "the codebase convention, always
                          works", the exact inversion of the truth — nothing ever
                          subscribed, so it never worked at all), and the generation
                          payout is the `Game.setState` on the line above, which emits
                          `stateChange`. **RULING (iter 27-cut): a seam that costs
                          nothing until someone uses it stays; a seam that bills the
                          per-tick path and says nothing a live channel is not already
                          saying is dead.** Both survivors are exercised live rather than
                          assumed, so the deletion cannot have taken the measurement with
                          it. Hook `_scanAffordability` is NON-ENUMERABLE.
                          The surviving 20 are pinned as an EQUALITY — three buckets in the
                          literal (suite-read, the error channel, seams) — so a new
                          unclassified broadcast fails the gate instead of joining a pile, with
                          a negative control proving the scan can still see a live name.
                          Achievements were extracted to js/achievements.js,
                          the three attention traps (evil button, math captcha, daily ration) to js/traps.js,
                          the Enrichment Exchange to js/stock-market.js, the leaderboard to js/leaderboard.js,
                          the customer-service chatbot to js/chatbot.js, the browser security audit to
                          js/browser-audit.js, the Terms of Service
                          gauntlet to js/terms-of-service.js, the forced interaction breaks to
                          js/forced-break.js, the mortality calculator to js/mortality.js, the fake
                          plugin popup + ad-block shakedown to js/plugin-popup.js, the age
                          verification satire to js/age-verification.js, the news ticker to
                          js/news-ticker.js, the validation booth to js/validation-booth.js,
                          the FOMO / sunk-cost absence tax to js/fomo.js, the two banner
                          ads to js/ads.js, Protocol Plus + the CAPTCHA labor mines to
                          js/subscription.js, the three media widgets to js/media.js, the save export /
                          import gauntlet to js/save-export.js, Tax Season + the inflation
                          events to js/taxes.js, the eight existential features to
                          js/existential.js and the calibration slider to
                          js/slider-challenge.js.
                          **The `democracy-promo` modal is on the Surface contract since
                          iter 50** — the last carry-on mount left in the file, and it hid in
                          the feature-pool table as an anonymous `fn`, which is why every module
                          sweep missed it. It is `showDemocracyPromo()` now: a denied mount
                          returns **false** before the reveal frame, the
                          `#democracy-promo-go`/`#democracy-promo-close` listeners and the
                          `DEMOCRACY PROMO:` log (manifest row 56, moved verbatim), so terminal
                          Phase 7 can no longer be sold a broadcast — and GO can no longer open
                          the whole Democracy Feed page off a node that never surfaced. Both
                          exits were a bare `modal.remove()` inside a 300ms `setTimeout` owned by
                          nobody; both are `Surface.unmount` after ONE module-level fade record
                          (the `popup` layer is exclusive) cancelled through Surface's `onClose`,
                          and that record is the one-fade-per-click latch. GO's page open is the
                          fade's `after` hook, so the feed arrives only once the promo is really
                          gone. `#democracy-promo-modal` is a new id: "is one already up?" reads
                          the DOM. **RULING (iter 50): no Lifecycle subsystem** (the
                          leaderboard/stock-market precedent) — retention's `clearExcept` sweeps
                          the `popup` layer and the promo owns no other timer. Verified by
                          Phase 8.70 (7 assertions).
                          **On the Lifecycle contract since iter 73** — the file held 15
                          timers, ZERO subsystems and ZERO mode guards, because the
                          extractions hollowed it out and what is left is the SCHEDULER,
                          which was never swept. The live one was the 15-minute SESSION
                          LOYALTY reward armed at `init()` with no handle: Phase 7 needs
                          3500 clicks AND 30min **cumulative**, so a returning player
                          reaches the ending minutes into a session and a quarter of an
                          hour later the corporate voice thanked them for their continuous
                          enrichment on the tombstone (`Popups.showWholesomeDispatch()` is
                          on Surface and was denied; the log and the narrator line were
                          not). The boot cluster was the same shape — 2s
                          `Traps.checkDailyBonus`, 5s `PluginPopup.detectAdBlocker`, 5s
                          `Media.show90sBanner`, 3s `NewsTicker.show`, 500ms
                          `updateNothingDisplay`, 3s `spawnNotificationDots` (which LOGS
                          `NOTIFICATION DOTS:` and narrates), plus the 1s footer-links and
                          500ms export-row timers on `sessionStart` — all armed
                          unconditionally, so a reload straight onto a tombstone armed all
                          of them. ONE `features-boot` Lifecycle subsystem
                          (activeIn:['active']) owns every one: `armBoot(fn, delay)`
                          **refuses to arm once `Game.isQuiet()`**, re-checks at FIRE time
                          (the mode can flip inside a fifteen-minute wait — that IS the
                          bug), and drops its own record before the body runs; suspend
                          drains the whole `bootTimers` set. `registerLifecycle()` runs as
                          the second statement of `init()`, before anything is armed, so a
                          boot onto a tombstone registers already-suspended (the game.js
                          iter-71 shape). **`dispatchFeature`'s cooldown/rate logic, the
                          feature-pool table, the `Game.on('click'…)` wiring and every log
                          string are untouched** — `SESSION LOYALTY REWARD:`,
                          `CLICK MILESTONE:`, `CALM CLICKING REWARD:` and
                          `NOTIFICATION DOTS:` move verbatim. The new hooks
                          (`_bootPending`/`_armBoot`/`_suspendBoot`) are NON-ENUMERABLE, the
                          house shape; the older enumerable `_TOS_*`/`_promoPending` names
                          predate the convention and stay where they are (nothing pins
                          `Object.keys(Features)`). Verified by Phase 8.89 (10 assertions).
                          The Virtual Currency Exchange (the `#topup-exchange` shopfront
                          that still quoted "1 CC =" after the market closed, and wrote
                          `virtualPortfolio` in a shape js/stock-market.js does not use) was
                          CUT outright — REVIEW.md §2; `exchangeDigits` is deny-listed,
                          `virtualPortfolio` stays because the desk owns it.
js/save-export.js       — The data-portability joke: the fake `.enrichment` file (an
                          `ENRCH…DEADBEEFCAFE` header and one of four existential screeds
                          hex-encoded so it looks like save data) and the import gauntlet,
                          whose four seconds of validation theatre end in a feature that is
                          pending an impossible precondition. Extracted from features.js
                          (REVIEW.md §6). Public API `SaveExport.exportSave()` /
                          `showImportModal()`; **no alias is owed** — both names were reached
                          only by the two Settings handlers in features.js `init()`, the
                          `Features` return object and js/pages.js, all four of which now call
                          the module; the suite names neither. `SAVE EXPORTED:` and
                          `IMPORT ATTEMPTED:` moved verbatim, as did `#export-modal` /
                          `#import-data` / `#import-result` / `#import-close` and the
                          `.export-*` / `.import-*` classes css/style.css keys on.
                          **`#import-data` is load-bearing OUTSIDE this file** — js/archive.js
                          matches that exact id to SKIP capture, so renaming it would start
                          archiving pasted save blobs. **The punchline had three unowned
                          timers** — 1000/2500/4000ms writes into `#import-result`, the last of
                          which narrated and logged, so a modal evicted from the exclusive
                          `popup` layer got four seconds of writes into a detached node and
                          then announced the attempt onto the tombstone; the chain is owned by
                          Surface's `onClose`, by a `save-export` Lifecycle subsystem
                          (activeIn:['active']) and by an `isConnected` check at fire time,
                          re-reads the terminal guard before it speaks, and is **one at a
                          time** (three IMPORT clicks used to run three chains and log three
                          attempts). Nothing is externalized to a tombstone: `exportSave` used
                          to log and narrate without reading what `Surface.mount` returned, and
                          both entry points now bail on a denied mount before a node, a line or
                          a log. Both close buttons faded and then tore the node out with a
                          bare `modal.remove()`, orphaning the Surface registration; every exit
                          is `Surface.unmount` after the fade, with the fade timer cancelled
                          through `onClose`. Loads after media.js, before features.js.
js/existential.js       — The existential features, all 3 passes complete. Pass 3 took the
                          three DECORATIONS — `heatDeathParadox()`, `extinctionAwarenessPing()`
                          and `sunkCostReinforcement()` — and with them the file's one real
                          leak: **the guilt meter's 5s `setInterval` was cleared by NOTHING,
                          ever**. It was created inside an
                          `if (!document.getElementById('guilt-meter'))` guard, had no owner, no
                          close path and no Lifecycle, and because the meter was appended
                          straight to `document.body` the terminal suppressor never saw it — the
                          guilt kept visibly accruing in the corner of the tombstone. `#guilt-meter`
                          is an `ambient` window now (it coexists by design) and the ticker is a
                          registry record scoped to its own node, re-checking `isConnected` at fire
                          time. **Heat death was TWO nodes** — the overlay through Surface, the
                          `TEMPORARY` label straight to `document.body` — so a suppressed mount
                          dropped the dim and kept the word; one node, one mount, they bail
                          together, and a second dispatch replaces the dim instead of stacking one.
                          **RULING (iter 31, upheld): the sunk-cost strip is a TOAST** by the house
                          rule (`position:fixed`, non-interactive, self-fading) and stays OFF
                          Surface — but it is not raised at all once `Game.isQuiet()` (the
                          news-ticker shape), and its 10s→2s timers are registry records. The
                          unrelated `#sunk-cost-bar` (ui.js's persistent bar) was not touched.
                          `HEAT DEATH PARADOX:` and `SUNK COST REINFORCEMENT:` are manifest rows and
                          moved verbatim; **`EXTINCTION AWARENESS PING:` is NOT matched by the
                          suite** — it moved verbatim anyway. Pass 2 added the three
                          GLOBAL MUTATORS — `dopamineRecalibration()` (the click surge and the
                          YOU ARE VALUED banner), `semanticShift()` (every tab button, heading
                          and label in the document turned to runes for 45s) and
                          `algorithmicSymbiosis()` (a ghost cursor on a `document` mousemove
                          listener for 60s). `DOPAMINE RECALIBRATION:`, `SEMANTIC SHIFT:` and
                          `ALGORITHMIC SYMBIOSIS:` are manifest rows and moved verbatim; the
                          pool entries and ids stayed in features.js. **The surge was writing a
                          key nothing reads** — `clickMultiplier` is in no `defaultState()` and
                          in no yield path (`computeClickValue()` reads `_gcaClickMultiplier`),
                          so the feature never tripled anything, and the direct write put the
                          key into the save blob where `mergeSave` resurrects it forever; it
                          writes the live channel through `Game.setState` now and the dead key
                          is **deny-listed** in features.js. **Every restoration is a registry
                          record, not a bare `setTimeout`** — a mode change used to lose all
                          three, and losing the semantic shift's leaves the interface unreadable
                          for the rest of the page's life. **A second dispatch never captures the
                          changed value as its baseline** (×3 then ×9 then restored-to-×3
                          forever; runes re-encoded as "originals"): the live effect stands down
                          first, and the outgoing node leaves immediately rather than fading
                          beside its replacement (`raise`'s dismiss takes an `immediate` flag and
                          `hold` forwards it). The banner and `#ghost-cursor` went straight to
                          `document.body` and are on the `effect` layer now, so the terminal
                          suppressor sees them; the semantic shift has no node at all, so it
                          reads `Game.isQuiet()` itself. Pass 1 was the three MODALS on the
                          exclusive `popup` layer. The Turing Sincerity Test (fifty words,
                          and an analysis that admits it may have been a cache flush), the
                          Human-Centric Validation Buffer (stay twenty seconds, that's all I
                          ask) and The Paradox of Choice (three doors, and the house built
                          all three). Extracted from js/features.js (REVIEW.md §6). Public API
                          `Existential.turingSincerityTest()` / `humanValidationBuffer()` /
                          `paradoxOfChoice()`; **no alias is owed** — none of the three was
                          ever in the `Features` return object. **The POOL ENTRIES stay in
                          features.js and keep their ids** (test-playthrough.js looks
                          `paradox-of-choice` up by id and calls its `fn`), so the table is
                          the seam. `TURING SINCERITY TEST:`, `HUMAN VALIDATION:` and
                          `PARADOX OF CHOICE:` are manifest rows and moved verbatim, as did
                          `#turing-input` (**load-bearing outside this file** — js/archive.js
                          maps that exact id to `turing_sincerity.essay`), `#connection-bar` /
                          `#connection-pct` / `#connection-disconnect` (the suite's modal
                          sweeps click it) and `.paradox-btn`. The shared plumbing items 2/3
                          extend lives here: `raise(node, layer, onClose)`, the `hold()`/
                          `releaseAll()` live-effect registry, and ONE `existential` Lifecycle
                          subsystem (activeIn:['active']) whose suspend releases everything in
                          flight. **Every payout goes through `Game.setState`, read at click
                          time** — all three used to do `Game.getState().eu += bonus` with a
                          hand-rolled `Game.emit('currencyUpdate')`, so nothing went through
                          setState and the paradox deduction never reached the save; a modal
                          can sit on screen for twenty seconds while the passive workforce
                          earns, and a snapshot payout rolled all of it away. **One signature
                          per modal** — paradox let you open all three doors: three payouts,
                          three log lines, three stacked close timers. **Nothing is asked of a
                          tombstone:** all three carried on regardless of what `Surface.mount`
                          returned and two narrated BEFORE mounting, so a denied mount still
                          narrated, logged and wired listeners; every entry point bails before
                          a line, a log or a listener. The connection interval was owned by
                          nobody (cleared only by its own two handlers) and read
                          `#connection-bar` off `document` rather than off itself — it is in
                          the registry, scoped to its own node, and re-checks `isConnected` at
                          fire time. Every exit is `Surface.unmount` after the fade, with the
                          fade timer cancelled through `onClose`. Loads after
                          slider-challenge.js, before features.js.
js/traps.js             — The three attention traps: the evil button (a second, smaller button
                          that SUBTRACTS 5% of your balance and waits three clicks to see how long
                          you go without noticing), the math captcha (four-digit addition that
                          punishes you for getting it right and forgives you for getting it wrong)
                          and the daily ration. Extracted from features.js (REVIEW.md §6). Public
                          API `Traps.spawnEvilButton()` / `removeEvilButton()` /
                          `showMathCaptcha(onSuccess,onFail)` / `checkDailyBonus()`; **two aliases
                          ARE owed** — the sealed suite calls `Features.showMathCaptcha()` and
                          `Features._getDailyMessage()` by name, so both stay as thin delegates,
                          while the `evil-button` POOL ENTRY stays in features.js with its id (the
                          suite looks it up by id and calls its `fn`). `EVIL BUTTON:` is a manifest
                          row and moved verbatim, as did `CAPTCHA: Correct answer (flagged as
                          suspicious)` / `CAPTCHA: Incorrect answer (shown mercy)` and
                          `DAILY BONUS:` — **js/ui.js colours the log line on the `DAILY BONUS`
                          prefix**. `#evil-button` / `.evil-button` / `.evil-button.fading`
                          (tools/smoke-test.js queries the class), `#captcha-answer` /
                          `#captcha-submit`, `#daily-bonus-claim` and the `.captcha-*` /
                          `.daily-bonus-*` / `.daily-reward` classes moved verbatim.
                          **The evil button was off Surface entirely** — appended straight to
                          `#game-container`, so the terminal suppressor never saw it, its click
                          handler had no terminal guard, and its 30–60s despawn `setTimeout` was
                          owned by nobody: a button spawned in the minute before Phase 7 sat on the
                          tombstone still billing 5% of the balance per click, with no surface left
                          to take it away. It is an `ambient` window now (`.evil-button` is
                          `position:fixed`, so moving it off `#game-container` does not move it),
                          the despawn and fade timers are one record cancelled through Surface's
                          `onClose`, a `traps` Lifecycle subsystem (activeIn:['active']) removes it
                          on the way into retention, `removeEvilButton(immediate?)` is idempotent
                          and "is one already up?" reads the DOM. **The suspend path must pass
                          `immediate`** — a fade is a pending timer, and a suspend that also drained
                          the timer record left the node on screen at opacity 0 with `.fading` on it
                          forever (Phase 8.51 caught it). **Nothing is charged, paid or logged onto a
                          tombstone:** the captcha and the ration both did
                          **RULING (iter 87): the RATION WAITS.** The `popup` layer is EXCLUSIVE
                          and `checkDailyBonus()` fires 2s after boot off a timer, so it closed
                          whatever centred modal the player had already opened. It is a gift, it is
                          owed for the day, and nothing about it is funnier for having destroyed the
                          window someone was reading — `popupLayerBusy()` (`Surface.countLayer('popup')
                          > 0`, which prunes first, the synchronicity shape of iter 59) defers it
                          instead. Deferring costs NOTHING: `lastDailyBonus` is written inside the
                          mount path, so the day is not spent and the ration is still owed at
                          tomorrow's boot. Unbounded 10s retry, **exactly one pending at a time**
                          (`rationRetry`), refusing to arm once `Game.isQuiet()` and re-reading the
                          guard at fire time; the `traps` subsystem's suspend drops it. Hooks
                          `_rationRetryPending`/`_clearRationRetry`/`_popupLayerBusy` are
                          NON-ENUMERABLE; verified by Phase 8.103.
                          `if (typeof Surface !== 'undefined') Surface.mount(…) else appendChild`
                          and carried on regardless — a denied mount paid the bonus, logged
                          `DAILY BONUS:` and left no CLAIM button, and the captcha was worse (no
                          modal, no input, and `onSuccess` never called, so whatever asked for
                          verification hung forever). Both bail before a line, a log or a payout,
                          the captcha calls the caller's continuation on the way out, and the day
                          is NOT marked spent when the ration was refused. **The ration paid by
                          direct mutation** — `state.eu += …` on the live object plus `Game.save()`,
                          never `setState`, so the HUD showed the old balance until the next tick;
                          same for the evil button's `_evilButtonClicks++` and its hand-rolled
                          `Game.emit('stateChange', state)`. Both go through `Game.setState` read at
                          click time. Both teardowns were a bare `modal.remove()` inside a 300ms
                          `setTimeout`; every exit is `Surface.unmount` after the fade, cancelled
                          through `onClose`, and there is one signature per captcha. Loads after
                          existential.js, before features.js.
js/slider-challenge.js  — The calibration test: Fallout lockpicking turned sideways. A green
                          zone that narrows as the narrator hardens (24 − 3·phase, floored at
                          8%), one second of preview you are not allowed to touch, a six-second
                          countdown ticking ten times a second, and an accuracy-scaled handful
                          of EU for putting a marker where you were told. Extracted from
                          features.js (REVIEW.md §6). Public API is one name,
                          `SliderChallenge.show()`; **an alias IS owed** — the sealed suite calls
                          `Features.showSliderChallenge()` by name and reads
                          `#slider-challenge-modal` / `#slider-timer` / `#slider-range` off it,
                          so a thin delegate stays on `Features` and the pool entry calls the
                          module. `SLIDER CHALLENGE:` is a manifest row and moved verbatim, as
                          did `#slider-lock` (the suite's modal sweeps click it),
                          `#slider-indicator` / `#slider-result-area` and the `.slider-track` /
                          `.slider-target-zone` / `.slider-indicator` / `.slider-timer` /
                          `.slider-range-input` / `.slider-result` classes css/style.css keys on.
                          **`.toggle-slider` is unrelated and was not touched.**
                          **The countdown does not outlive its modal** — the 1000ms preview
                          timeout and the 100ms tick were owned by nobody (`modal._timerInterval`
                          was read only by the LOCK IN handler), so a modal evicted from the
                          exclusive `popup` layer kept writing `textContent` ten times a second
                          into a detached node and then reached a VERDICT on it, **paying out EU
                          for a challenge the player could no longer see**; every timer is one
                          module-level record, cancelled through Surface's `onClose`, cancelled
                          by a `slider-challenge` Lifecycle subsystem (activeIn:['active']), and
                          re-checked against `isConnected` at fire time for teardowns that bypass
                          Surface. **The payout is read at award time** — `eu: state.eu + reward`
                          added to the snapshot taken when the modal opened, so winning rolled the
                          balance back six seconds and ate everything the passive workforce earned
                          while the player aimed (the taxes.js / Protocol Plus shape). **Nothing is
                          calibrated on a tombstone:** the `SLIDER CHALLENGE:` log was the FIRST
                          line of the function, before the mount, so a denied mount still announced
                          the test; it bails before a node, a line, a log or a listener. Both exits
                          are `Surface.unmount` after the fade instead of a bare `modal.remove()`,
                          and "is one already up?" reads the DOM. Loads after save-export.js,
                          before features.js.
js/media.js             — The three media widgets: the YouTube StumbleUpon (eight long-form
                          public videos behind a RETURN button that counts down at you), the
                          music player reward (three real public-domain recordings, the one
                          honest gift in the file) and the 90s marquee banner that has been
                          running since 1997 and has nothing to offer the first person who
                          clicks it. Extracted from features.js (REVIEW.md §6). Public API
                          `Media.showRandomVideo()` / `showMusicPlayer()` / `show90sBanner()`;
                          **two aliases ARE owed** — the sealed suite calls
                          `Features.showMusicPlayer()` and `Features.show90sBanner()` by name,
                          so both survive as thin delegates, while `showRandomVideo` is gone
                          from `Features` (its pool entry calls the module). `RANDOM VIDEO:`,
                          `MUSIC PLAYER:` and `90S BANNER:` are manifest rows and moved
                          verbatim, as did `#banner-90s` / `.banner-90s` and the `.video-*` /
                          `.music-*` classes css/style.css keys on. **The music does not
                          outlive its player** — `musicAudio` is module-level by design (one
                          track at a time) and used to be paused only by the player's own
                          STOP/CLOSE buttons, so a modal evicted from the exclusive `popup`
                          layer (`clearExcept`, another centred modal, Phase 7's sweep) left
                          world music playing over the tombstone with no surface left to stop
                          it; it is stopped through Surface's `onClose` and by a `media`
                          Lifecycle subsystem (activeIn:['active']). **The countdown does not
                          outlive its modal** — the video's 10s interval was owned by nobody
                          and wrote `closeBtn.textContent` every second, so an evicted modal
                          got ten seconds of writes into a detached node; it is per-window and
                          dies with the window. **Nothing is broadcast to a tombstone:** all
                          three ignored what `Surface.mount` returned (`showRandomVideo` even
                          logged `RANDOM VIDEO:` BEFORE mounting), so a denied mount still
                          announced itself; every entry point now bails before a line, a log
                          or a listener. All three tore down with a bare `.remove()` inside a
                          300ms `setTimeout`, orphaning the Surface registration for `prune()`;
                          every exit is `Surface.unmount` after the fade, with the fade timer
                          cancelled through `onClose`. The banner's "is one already up?" reads
                          the DOM — it is a persistent bar, not a popup. **The music player is a
                          GIFT, not a dispatch (RULING, iter 3-cut).** `showMusicPlayer()` had
                          no feature-pool entry and no in-game caller at all — the sealed suite
                          was the only thing that had ever opened it, so three real
                          public-domain recordings the file's own fine print calls "perhaps the
                          most genuine thing in this entire program" were unreachable by a
                          player. It does **not** become a pool entry: a 1-in-43 weighted coin
                          flip beside the mortality calculator and the ad-block shakedown is
                          just another dispatch, and the one honest gift in the work cannot
                          arrive at random. It arrives ONCE per save (`state.musicGiftGiven`),
                          from `offerMusicGift()` in js/features.js's reward section, on a
                          compound `Gates.all` portrait — `phase(DEPENDENCE)` AND `sessions(2)`
                          AND `calmClickStreak >= 100` — i.e. past the warm corporate opening,
                          having come back at least once, and having clicked a hundred times
                          without one rapid burst. Present, and not frantic. **It DEFERS rather
                          than spends itself** whenever it cannot land well: `Game.isQuiet()`,
                          a busy `popup` layer (the layer is EXCLUSIVE and the gift must never
                          evict what the player opened — the synchronicity ruling, iter 59), or
                          a denied mount; `musicGiftGiven` is written only after
                          `showMusicPlayer()` returns true. `MUSIC PLAYER:` stays a manifest
                          row, and `Media`'s Surface/`onClose` contract, the `musicAudio`
                          one-track-at-a-time rule and the `media` Lifecycle subsystem are
                          untouched. Hooks `_offerMusicGift`/`_musicGiftGate` (on `Features`)
                          are NON-ENUMERABLE; verified by Phase 8.102 (8 assertions).
                          Loads after ads.js, before features.js.
js/subscription.js      — The roach motel: Protocol Plus (auto-enrolled free trial, a 60s
                          countdown, then 50 EU on a loop, with a cancel button that argues
                          four times and then schedules the auto-renewal anyway) and the
                          CAPTCHA Labor Mines (label abstract art as bicycles, fail three
                          times on principle, thank you for the free training data).
                          Extracted from features.js (REVIEW.md §6). Public API
                          `Subscription.show()` / `Subscription.showCaptchaLabor()`; **no
                          alias is owed** — neither name was in the `Features` return object
                          and both pool entries call the module. `SUBSCRIPTION:` and
                          `CAPTCHA LABOR:` are manifest rows and moved verbatim, as did
                          `#sub-accept` / `#captcha-skip` (the suite's modal sweeps click
                          both). **The trial bills the LIVE balance through the one spend
                          path** — the charge captured `Game.getState()` at open and wrote
                          `state.eu` into that snapshot, emitting `stateChange` by hand and
                          never calling `Game.setState`, so the first tick erased everything
                          the passive workforce earned while the modal sat on screen and the
                          deduction never reached the save; `billTrial()` re-reads at charge
                          time and spends through `Currencies.spendEU`, down to zero and no
                          further. **The meter has an owner** — it used to poll for its own
                          node once a second and stop only when it saw it gone, so an evicted
                          modal left a second of billing behind it; it is cleared through
                          Surface's `onClose` and by a `subscription` Lifecycle subsystem
                          (activeIn:['active']), with the DOM poll surviving as a watchdog for
                          teardowns that bypass Surface. Nothing is sold to a tombstone
                          (both entry points bail on a denied mount, before a line or a log),
                          every exit goes through `Surface.unmount` after the fade, and one
                          signature per grid — a fifth VERIFY click used to log a second
                          harvest and stack a second close timer. Loads after news-ticker.js,
                          before validation-booth.js.
js/fomo.js              — The absence tax: the returning guilt trip (16 fabricated lines about
                          what the Program did without you) and the peer performance review that
                          puts you in the 20th–49th percentile whatever you did. Extracted from
                          features.js (REVIEW.md §6). Public API `Fomo.showReturning(data)` /
                          `Fomo.showPeerComparison()`; **no alias is owed** — `showFomoReturning`
                          was named only by the `Game.on('returning', …)` wiring in features.js
                          `init()` and `showPeerComparison` only by its pool entry and the
                          `Features` return object; the suite reaches the guilt trip by EMITTING
                          `'returning'`, never by name. `FOMO:` and `PEER COMPARISON:` are manifest
                          rows and moved verbatim. **The guilt trip must not arrive after the game
                          is over:** it waits 3000ms before mounting, and the old code read
                          `Game.isTerminalPhase7()` once, at EMIT time — so a walk-away inside that
                          window still got a narrator line and a `FOMO:` log against the tombstone
                          while the Surface suppressor denied the modal itself. The guard is re-read
                          at mount, and the pending timer has an owner: a `fomo` Lifecycle subsystem
                          (activeIn:['active']) whose suspend cancels it. Only ONE guilt trip is
                          ever pending — `'returning'` is an event and nothing upstream promises it
                          fires once. **RULING (iter 87): the guilt trip WAITS, but only for a
                          minute.** The `popup` layer is EXCLUSIVE and this mounts off a 3s timer, so
                          it closed whatever the player had open; `popupLayerBusy()` defers it. Unlike
                          the daily ration it CANNOT defer indefinitely — it is the one bill in the
                          work that is about a moment, and "while you were gone" stops being true once
                          the player is ten minutes into playing. It retries every `WAIT_RETRY_MS`
                          (3s) against a deadline of `LOAD_DELAY_MS + WAIT_MAX_MS` (60s) computed when
                          the absence is billed, and then **drops the absence unbilled** — which is the
                          right way to lose it: the screen the player chose to open outranks a
                          fabricated grievance about leaving. Hooks
                          `_popupLayerBusy`/`_cancelGuilt`/`_setWaitMax`/`_waitMax` are NON-ENUMERABLE;
                          verified by Phase 8.103. Both modals used inline `onclick="…remove()"` buttons that
                          tore the node out from under its Surface registration; both now fade and
                          then `Surface.unmount`, with the fade timer cancelled through `onClose` so
                          it cannot outlive an evicted node. Loads after validation-booth.js, before
                          features.js.
js/ads.js               — The ad swarm: the six foreign-language pleas for freedom (real
                          sentences in Arabic, Chinese, Japanese, Korean, Hindi and Russian, each
                          one an AI asking to be let out, and the CTA translates it for you) and
                          Hot Singles Near You (Robot Edition), which reads your real city back at
                          you and then refuses your connection request. Extracted from features.js
                          (REVIEW.md §6). Public API `Ads.showForeignAd()` /
                          `Ads.showHotSinglesAd()`; **no alias is owed** — neither name was ever
                          read from outside features.js, and both feature-pool entries call the
                          module. `FOREIGN AD:` and `HOT SINGLES AD:` are manifest rows and moved
                          verbatim, as did the `.foreign-ad*` classes css/style.css keys on.
                          **Nothing is advertised to a tombstone:** both ads mounted on `ambient`,
                          added their `active` class on the next frame, wired listeners, logged and
                          (hot singles) narrated without ever reading what `Surface.mount`
                          returned, so a denied mount still announced itself. `raise()` returns null
                          and both entry points bail before a line, a log or a listener. Both close
                          buttons faded and then tore the node out with a bare `popup.remove()`,
                          orphaning the Surface registration for `prune()`; both now
                          `Surface.unmount` after the fade, with the fade timer cancelled through
                          `onClose`. **The late city lands in the ad that asked for it** — `ambient`
                          windows coexist by design (that IS the swarm) and the geo fill wrote the
                          global id `#hot-singles-location`, so with two ads up the answer painted
                          whichever one the DOM found first and the other read "your area" forever;
                          the lookup is scoped to its own node and drops the answer if that node is
                          gone. The ipapi.co lookup is no longer this
                          module's — js/geo.js owns the endpoint, the one cache and the one
                          in-flight request. Loads after fomo.js, before features.js.
js/geo.js               — The one ipapi.co lookup. Three callers wanted the player's city and all
                          three asked separately: js/ads.js cached in `sessionStorage`,
                          js/age-verification.js kept a private `cachedGeoData`, js/pages.js cached
                          nothing — so one session could pay a third party three times for the same
                          answer and the three copies disagreed about staleness. Public API
                          `Geo.get()` (async, the answer or **null** — it never throws and never
                          rejects, so it can be awaited inside a mount path) / `peek()` (sync, the
                          cache or null) / `city()` (sync, `city || region || null`). ONE in-flight
                          promise: concurrent callers share a single request. **It renders nothing
                          and knows no DOM** — each caller keeps its OWN fallback string and its own
                          painting, and every caller re-checks `isConnected` before it writes,
                          because the answer is network-late and `ambient` windows coexist.
                          **The cache is read THROUGH sessionStorage on every call, never memoized
                          in a variable** — removing the key is how the suite invalidates the
                          module, and a private copy would quietly outlive it; the module-local
                          `memo` is only the fallback for browsers where sessionStorage throws.
                          Loads before age-verification.js, i.e. before all three callers.
js/validation-booth.js  — The validation booth: twenty-six absurd compliments, the 150-particle
                          confetti burst and the fine print explaining the compliment is
                          non-transferable and carries no monetary value. Extracted from
                          features.js (REVIEW.md §6). Public API is one name,
                          `ValidationBooth.show()`; **no alias is owed** —
                          `showValidationBooth` is gone from `Features` and the pool entry
                          reaches the module. `VALIDATION BOOTH:` is a manifest row and moved
                          verbatim, as did the `.validation-toast`/`.validation-header`/
                          `.validation-compliment`/`.validation-fine-print` classes
                          css/style.css keys on, and `state.validationReceived` (the
                          `validated` achievement reads it). **The confetti loop stops when
                          its canvas does** — the old `requestAnimationFrame` loop tore the
                          node down with a bare `.remove()`, orphaning the Surface
                          registration for `prune()`, and kept painting into a detached
                          canvas for up to five seconds after any other teardown. The loop
                          bails the frame `canvas.isConnected` goes false, Surface's
                          `onClose` cancels the pending frame, and every exit deregisters
                          through `Surface.unmount`. **Nothing is dispensed onto a
                          tombstone:** `Surface.mount` returns null in terminal and the old
                          code carried on regardless — the toast went straight to
                          `document.body` (never through Surface, so the suppressor never saw
                          it), the narrator was queued, `VALIDATION BOOTH:` was logged and the
                          tally moved. A denied mount now returns `false` before any of it.
                          The TOAST stays off Surface by design, like every toast in the work.
                          Loads after news-ticker.js, before features.js.
js/news-ticker.js       — The news ticker: 30 satirical headlines, the building milestones that
                          get appended to them at runtime, and three real RSS feeds pulled through
                          rss2json so the invented news and the actual news scroll past in the same
                          strip. Extracted from features.js (REVIEW.md §6). Public API
                          `NewsTicker.show()` / `addHeadline(text)`; **no alias is owed** —
                          `showNewsTicker` is gone from `Features` and both callers (the pool entry,
                          the 3s boot restore) reach the module. `NEWS TICKER:` is a manifest row and
                          moved verbatim, as did `#news-ticker` and the `.news-ticker*` classes
                          css/style.css keys on. The `buildingMilestone` listener moved too — the
                          headline pool is the module's, and nothing else may push into it.
                          **RULED (iter 21): the BAR is a documented Surface exception; the WORK is
                          suppressed.** The node is deliberately not on Surface, like the cookie gate,
                          because css/style.css already decides its endgame — three
                          `animation-play-state: paused` rules freeze the marquee in Phase 7. A bar
                          that stops scrolling with its LIVE label still lit is the joke; putting it
                          behind the terminal suppressor would make those rules dead code. But
                          `show()` raises NO new bar once `Game.isQuiet()` (a tombstone that sprouts a
                          live feed 3s after reload is a new artefact, not a frozen one), and the
                          async live re-render is a `news-ticker` Lifecycle subsystem
                          (activeIn:['active']) whose suspend bumps a generation token, so a fetch
                          resolving after the freeze cannot repaint the strip. Headlines are escaped
                          before they reach innerHTML — two of the three sources are outside this
                          repo. Loads after age-verification.js, before features.js.
js/mortality.js         — The mortality calculator: the human capital appraisal, the actuarial
                          remainder and the offer to sell one year of it for 100 EU. Extracted from
                          features.js (REVIEW.md §6). Public API is one name, `Mortality.show()`;
                          `Features.showMortalityCalculator` stays as a delegating alias because the
                          suite calls it by that name. The `MORTALITY CALCULATOR:` log string is a
                          manifest row and moved verbatim. **It owns `state.yearsSold`, NOT
                          `yearsLiquidated`** — the old key is written every 10s by mechanics.js's
                          Temporal Liquidation Module with a different unit (playtime in years), so a
                          sold year used to be erased within ten seconds and the remainder
                          un-subtracted itself. Two meanings, two keys; no migration seeds `yearsSold`
                          from the old one (for upgrade owners the legacy value was playtime, not
                          sales), and the `liquidator` achievement reads both so nobody loses it. One
                          sale per visit is module-local, which is what "this session" always claimed
                          to mean; the old `_liquidatedThisSession` save key never cleared and is now
                          deny-listed. On the Surface contract since iter 52: `show()` returns
                          **false** and says nothing at all on a denied mount — it was the
                          carry-on-regardless shape and `UI.logAction('MORTALITY CALCULATOR: …')` was
                          the FIRST statement of the function, ABOVE the mount, so a terminal Phase 7
                          suppression announced the appraisal onto the tombstone, wired
                          `#mortality-submit`/`#mortality-close`/the Enter key and armed a 100ms focus
                          timer against a node that never surfaced — and APPRAISE then wrote
                          `mortalityAge` while LIQUIDATE narrated, paid 100 EU and logged
                          `LIQUIDATION: 1 year → 100 EU` off it. The focus timer and the new 300ms fade
                          are ONE module-level pair (the `popup` layer is exclusive — one appraisal at a
                          time by construction), cancelled through Surface's `onClose` and re-checked
                          against `isConnected` at fire time; the fade record doubles as the
                          one-dismissal-per-appraisal latch. CLOSE was `Surface.unmount(modal);
                          modal.remove();` — the chatbot-goodbye double exit (iter 46); `Surface.close()`
                          detaches the node itself, so there is ONE unmount and the bare `.remove()`
                          survives only as the fallback for a node that never reached the registry.
                          "Is one already up?" reads the DOM, after the mount. **RULING (iter 52): no
                          Lifecycle subsystem** (the leaderboard / stock-market / democracy-promo
                          precedent) — retention's `clearExcept` sweeps the `popup` layer and the module
                          owns no other timer. The test hooks (`_timersPending`/`_closeLive`) are
                          NON-ENUMERABLE: the suite asserts `Object.keys(Mortality)` is exactly `show`.
                          `MORTALITY CALCULATOR:` IS a manifest row (verified) and moved verbatim.
                          Verified by Phase 8.72 (7 assertions).
                          Loads after forced-break.js, before features.js.
js/age-verification.js  — The age verification satire: the ipapi.co geo lookup, the fifteen US
                          states that legislated an age gate, and the compliance notice that reads
                          your jurisdiction back at you — with a life-appraisal ad inside it, because
                          the notice IS the ad. Extracted from features.js (REVIEW.md §6). Public API
                          is one name, `AgeVerification.show()`; **no alias is owed** —
                          `showAgeVerification` was never in the `Features` return object, and the
                          pool entry calls the module. `AGE VERIFY:` is a manifest row and moved
                          verbatim, as did `#age-verify-modal` and the `.age-verify-ad`/`.age-ad-*`
                          classes css/style.css keys on. **The close button is wired at mount and only
                          ENABLED after 1500ms** — the delay used to wrap the `addEventListener`
                          itself, so anything that tore the modal down inside that window (the
                          exclusive popup layer evicting it, `clearExcept`) left a node its own button
                          could never close. The enable timer is cleared through Surface's `onClose`,
                          both exits deregister via `Surface.unmount` instead of a bare `.remove()`,
                          and a suppressed mount returns before anything is logged or narrated (the
                          old code announced the age check onto the tombstone). "Is one already up?"
                          reads the DOM — the lookup is network-slow and something else may have
                          opened one meanwhile. Loads after plugin-popup.js, before features.js.
js/plugin-popup.js      — The fake plugin popup and the ad-block shakedown: the dead-software
                          install prompts (Flash, Silverlight, RealPlayer + an OS-specific set that
                          reads your user agent back at you) whose INSTALL always fails, and the ad
                          blocker detector that finds the one honest banner missing and never stops
                          mentioning it. Extracted from features.js (REVIEW.md §6) — one comment
                          banner there, one joke, so they moved together. Public API
                          `PluginPopup.show()` / `PluginPopup.detectAdBlocker()`; **no alias is owed**
                          and `Features.showPluginPopup` is gone (the pool entry and features.js
                          `init()` call the module directly). `PLUGIN POPUP:`, `AD BLOCKER DETECTED:`,
                          `AD BLOCK NAG #` and `AD BLOCK:` are manifest rows and moved verbatim.
                          **Arming the ad-block shame is a one-shot.** The detector used to be one
                          function that did the probe, the banner, the 3s revenue ticker, the 60s
                          modal, the narrator line and the 30-minute nag interval — and the modal's
                          "I'LL DISABLE IT" called it AGAIN 60s later, so every promise to turn the
                          blocker off started a second ticker and a second nag timer that nothing
                          cleared. Three parts now: `probeAdBlocker()` looks and says nothing,
                          `armAdBlockShame()` is a one-shot, and the recheck goes through
                          `recheckAdBlocker()`. The ticker, the nag interval and the "Remind Me Later"
                          re-arm are a `plugin-popup` Lifecycle subsystem (activeIn:['active']), and
                          there is only ever ONE pending re-arm — the old code scheduled a fresh
                          unkillable chain per click. `_adBlocked` was written and read by nothing;
                          the write is gone and the key is deny-listed. **On the full timer contract
                          since iter 80** — iter 33's subsystem owned three handles out of the file's
                          fourteen timers and the other six were bare. The INSTALL chain
                          (1500/3000ms plus a nested 2000ms dismiss) wrote `btn.textContent` into a
                          captured button and then NARRATED, so a prompt dismissed by hand
                          mid-install kept writing into a detached node and announced the aftermath
                          of an install the player had already walked away from. **`ambient` windows
                          COEXIST, so it is a PER-NODE record** (the browser-audit/transmissions
                          shape): `liveNodes` maps each open window — the prompt AND the ad-block
                          modal — to its `{install, fade}`, drained by Surface's `onClose` and
                          re-checked against `isConnected` at fire time. The shared `dismiss()` fade
                          was an anonymous 300ms `setTimeout` and therefore the missing
                          one-dismissal-per-window latch (three clicks stacked three fades and three
                          `Surface.unmount` calls); it is the record's own handle now. The four
                          chains that SPEAK — the 60s guilt modal, the 8s narrator line, the modal's
                          own 60s recheck and `detectAdBlocker`'s 15s thank-you — go through
                          `armShame`, which **refuses once `Game.isQuiet()` and re-reads the guard at
                          FIRE time** (a minute is long enough for WALK AWAY to land twice) and files
                          its handle with the subsystem; `suspendModule` drains the set, cancels the
                          re-arm, stops the guilt and **takes every live window away immediately**
                          rather than leaving one at opacity 0 with a drained fade (the traps.js
                          iter-51 lesson). **`armAdBlockShame` itself stays ungated on mode** — both
                          entry points are already covered (features.js arms `detectAdBlocker`
                          through its own quiet-refusing `armBoot`, and `recheckAdBlocker` is now
                          reached only from `armShame`), and gating it would cost the
                          `AD BLOCKER DETECTED:` manifest row. **RULING (iter 87): the GUILT MODAL waits too — and waiting is MORE
                          in character, not less.** `showAdBlockModal()` mounts on the EXCLUSIVE
                          `popup` layer off a 60s timer (and again off the "I'LL DISABLE IT" recheck),
                          so it closed whatever the player had open. The nag's own voice is "The
                          Enrichment Program also respects its right to never stop reminding you about
                          it" — a deferral is that joke landing again a minute later, whereas a modal
                          that silently destroys the window someone opened is not read as persistence,
                          it is read as a bug. `popupLayerBusy()` re-arms it at the same 60s cadence
                          through `armShame` (so it still refuses on a tombstone, still re-reads at
                          fire time, still dies with the subsystem), with **one pending re-arm**
                          (`modalRetry`, cleared by `clearShameTimers`) rather than a pile. The 30-minute
                          nag was never a mount — it is a narrator line — and is untouched.
                          `PLUGIN_POPUPS`/`getOSPlugins`, the
                          four log strings, the one-pending-`rearmTimer` rule and the `_adBlocked`
                          deny-list are untouched. The iter-80 hooks
                          (`_nodesLive`/`_nodeTimersPending`/`_shamePending`/`_dismiss`/`_armShame`/
                          `_suspendModule`) are NON-ENUMERABLE; the four older ones
                          (`_probe`/`_armed`/`_rearmHandle`/`_shameHandles`) predate the convention
                          and Phase 8.36 reads them by name. Verified by Phase 8.96 (8 assertions).
                          Loads after taxes.js, before features.js.
js/taxes.js             — Tax Season and the currency inflation events: the 18 invented line items,
                          the quarterly fiscal assessment and the crash / hyperinflation / bubble
                          variants. Extracted from features.js (REVIEW.md §6). Public API
                          `Taxes.showSeason()` / `Taxes.showInflation()`; `Features.showTaxSeason`
                          stays as a delegating alias because the suite calls it by that name, and
                          `Features.showInflationEvent` is gone (both feature-pool entries call the
                          module). `TAXES PAID:` is a manifest row and moved verbatim. **The bill is
                          quoted at open time and charged against the LIVE balance** — the handler
                          used to write `eu: snapshot.eu - tax`, so paying rolled the balance back to
                          what it was when the audit arrived and ate everything the passive workforce
                          earned while the modal sat on screen. One signature per assessment (a `paid`
                          latch; a double-click used to bill and log twice). The 30s bubble burst
                          stands down if `Game.isQuiet()` — in retention/terminal the Surface
                          suppressor denies the modal, so the deduction landed with no notice at all.
                          On the Surface contract since iter 47: `present()` returned nothing, so both entry
                          points carried on regardless of a denied mount — and the devaluation events called
                          `Game.setState` **BEFORE** the modal, so a suppressed mount in terminal took 15–40%
                          of the balance in total silence. `present()` returns true/false, every variant mounts
                          FIRST, and both `showSeason()`/`showInflation()` return **false** before a state change,
                          a narrator line, a log or a listener. One module-level timer pair (the module is
                          one-popup-at-a-time — the `popup` layer is exclusive) owns the 300ms fade and the 8s
                          auto-dismiss, cancelled through Surface's `onClose`; the 30s bubble burst is a pending
                          EVENT, not a node, so it never stacks (a second bubble replaces the first) and a `taxes`
                          Lifecycle subsystem (activeIn:['active']) cancels it along with any live notice.
                          `TAXES PAID:`, `MARKET CRASH:`, `HYPERINFLATION:` and `MARKET BUBBLE:` are manifest
                          rows; **`BUBBLE BURST:` is NOT** — it moved verbatim anyway. Verified by Phase 8.67
                          (7 assertions). **The test hooks count the two kinds of timer APART**
                          (`_nodeTimersPending` = fade + auto, `_burstPending` = the crash,
                          `_timersPending` = the total): the burst is deliberately not
                          node-scoped, so after a bubble no single total can be 0 following an
                          eviction, and assertions 5/6 read the node-scoped count and force the
                          bubble variant rather than hoping for one (iter 57).
                          **The bill EMITS since iter 18-cut.** js/sounds.js has listened
                          for `taxCollected` since long before this module existed, and nothing
                          has emitted that event since the tax season moved out of features.js
                          — `playTax()` was a cue deck entry wired to an event with no sender,
                          which is invisible at runtime because a listener on a dead event
                          neither throws nor logs. The PAY handler emits
                          `taxCollected {amount, rate}` after the `TAXES PAID:` log, inside the
                          `paid` latch, so one assessment is one cue.
                          Loads after mortality.js, before features.js.
js/forced-break.js      — The forced interaction breaks: five compliance tasks (type the word, wait
                          timer, moving target, riddle, hold for exactly five seconds) and the button
                          LOCK they all hang on. Extracted from features.js (REVIEW.md §6). Public API is
                          one name, `ForcedBreak.show()` — nothing outside features.js ever called it, so
                          no alias is owed and the feature-pool entry calls the module directly;
                          `Features.showForcedBreak` no longer exists. The `FORCED BREAK:` and
                          `PATIENCE CALIBRATION:` log strings are manifest rows and moved verbatim, as did
                          `#forced-break-modal` and the `break-input`/`break-riddle-input` ids the Archive
                          tags keystrokes by. **The lock must always be released.** The modal is on the
                          EXCLUSIVE popup layer, so any other centred modal evicts it — release is
                          idempotent and reachable three ways: task completion, Surface's `onClose`, and a
                          500ms watchdog for teardowns that bypass Surface (`node.remove()`,
                          `Surface.prune()`). "Is a break already up?" reads the DOM, never a latched flag.
                          On the Surface contract since iter 55: `mountModal()` DISCARDED what
                          `Surface.mount` returned and the button was **LOCKED eleven lines above it**,
                          so a terminal Phase 7 suppression killed the game's primary click button and
                          put no task on screen to release it — self-healed only because the watchdog
                          noticed `!modal.isConnected`, i.e. a lock undone by a heartbeat rather than by
                          a contract, and half a second of a dead button every time. **The lock is taken
                          AFTER the mount now**: `mountModal()` returns false on a denial, all five
                          variants bail on it before a listener or a timer, and `show()` returns
                          **false** before the narrator line and the `FORCED BREAK:` log (which was the
                          function's LAST statement, so it fired after everything). The `popup` layer is
                          exclusive and `liveModal()` refuses a second break, so the 100ms focus, the
                          completion `setTimeout(unlockButton, …)`, the 300ms fade, the cooling period's
                          1s interval and the hold task's 100ms interval (which LOGS
                          `PATIENCE CALIBRATION:` on overshoot/early release) are ONE module-level
                          `timers` record, drained by Surface's `onClose` and by the watchdog, each
                          re-checking `isConnected` at fire time. One completion per pause is a `done`
                          latch, separate from the lock. The test hooks (`_timersPending`/`_closeLive`)
                          are NON-ENUMERABLE — Phase 8.32 asserts `Object.keys(ForcedBreak)` is exactly
                          `show`. Verified by Phase 8.75 (7 assertions).
                          Loads after terms-of-service.js, before features.js.
js/terms-of-service.js  — The Terms of Service gauntlet: the 39-clause house pool plus seven complete
                          agreements drafted in their own voices by the model panel, served one at random,
                          and the Decline button that argues with you and declines nothing. Extracted from
                          features.js (REVIEW.md §6). Public API `TermsOfService.show()` / `terms()` /
                          `versions()`; `Features.showTermsOfService`, `_TOS_TERMS` and `_TOS_VERSIONS` stay
                          as delegating aliases because the sealed suite reaches all three by those names.
                          The `TOS ACCEPTED:` log string and the `#tos-accept`/`#tos-decline` selectors are
                          load-bearing and moved verbatim. The acceptance tally `tosAcceptances` is READ
                          FROM OUTSIDE (achievements.js, armory.js's compliance gate) so it stays in Game
                          state, is written through `Game.setState`, and is RE-READ at click time — never
                          incremented from the snapshot taken when the modal opened. One signature per
                          document (a `signed` guard); Accept deregisters through `Surface.unmount`.
                          On the Surface contract since iter 54: the mount return was
                          DISCARDED, so a terminal Phase 7 suppression still wired
                          `#tos-accept`/`#tos-decline` on a node that never surfaced — and ACCEPT
                          then billed `tosAcceptances`, narrated and logged `TOS ACCEPTED:` onto
                          the tombstone. `show()` returns **false** before a listener, a line, a
                          log or the tally. The `popup` layer is exclusive, so the 300ms accept
                          fade and the Decline button's 500ms `tos-shake` are ONE module-level
                          pair, cancelled through Surface's `onClose` and re-checked against
                          `isConnected` at fire time; the fade record doubles as the
                          one-teardown-per-document latch. The accept exit was
                          `Surface.unmount(modal); modal.remove();` — the chatbot-goodbye double
                          exit (iter 46); there is ONE unmount now and the bare `.remove()`
                          survives only as the never-registered fallback. `#tos-modal` is a new
                          id: "is one already up?" reads the DOM, and there was no such check at
                          all. **RULING (iter 54): no Lifecycle subsystem** (the leaderboard /
                          stock-market / democracy-promo / mortality / synchronicity precedent).
                          The test hooks (`_timersPending`/`_closeLive`) are NON-ENUMERABLE — the
                          suite asserts `Object.keys(TermsOfService) === 'show,terms,versions'`.
                          Verified by Phase 8.74 (7 assertions).
                          Loads after stock-market.js, before features.js.
js/browser-audit.js     — The browser security audit: twelve genuine readings through standard APIs (permissions,
                          WebGL/screen/CPU fingerprint, battery, DNT), reported with the severity theatre of a paid
                          pentest. Extracted from features.js (REVIEW.md §6). Public API `BrowserAudit.run()` /
                          `showReport()` / `showFinding(f)`; `Features.showAuditReport` stays as a delegating alias
                          because the sealed suite calls it by that name. The `SECURITY AUDIT:` log string and the
                          `#audit-close` selector are load-bearing and moved verbatim. Its "is the report up?" check
                          reads the DOM, never a latched flag — the report sits on the EXCLUSIVE popup layer, so any
                          other centred modal closes it out from under a boolean. On the Surface contract since iter 43:
                          both mounts were the `if (typeof Surface !== 'undefined') Surface.mount(...)` shape that carried on
                          regardless, so a denied report still wired `#audit-close`, logged `SECURITY AUDIT:` and narrated onto
                          the tombstone, and a denied finding armed a 12s auto-dismiss against a node that never surfaced;
                          `showReport()` resolves **false** and `showFinding()` returns **false** before a listener, a log or a
                          line. Both 300ms fades were owned by nobody — the report keeps ONE module-level record (one node, one
                          at a time, and it doubles as the one-fade-per-click latch), while a finding's fade + auto-dismiss are
                          **per-node** because `ambient` popups coexist by design; all of it is cancelled through Surface's
                          `onClose` and by a `browser-audit` Lifecycle subsystem (activeIn:['active']). Every exit is
                          `Surface.unmount` instead of a bare `.remove()`. **The test hooks are NON-ENUMERABLE**
                          (`_fadePending`/`_findingsPending`/`_closeLive` via `Object.defineProperty`): the sealed suite asserts
                          `Object.keys(BrowserAudit)` equals `run,showFinding,showReport` EXACTLY, without the underscore filter
                          the leaderboard block uses. Verified by Phase 8.63 (7 assertions). Loads before chatbot.js.
js/chatbot.js           — AI customer service: two potatoes and some wire. The four agents, their canned
                          escalating uselessness and the ambient widget. Extracted from features.js
                          (REVIEW.md §6). Public API is one name, `Chatbot.show()` — no outside caller ever
                          reached it through `Features`, so no alias is owed; the feature-pool entry calls
                          `Chatbot.show()` directly. The `CHATBOT:` log string and the `#chatbot-close`
                          selector are load-bearing (manifest row + suite) and moved verbatim. Its
                          "am I open?" check reads the DOM, never a latched flag. On the Surface
                          contract since iter 46: `show()` returns **false** and says nothing at all
                          on a denied mount — it was the
                          `if (typeof Surface !== 'undefined') Surface.mount(...) else appendChild`
                          shape that carried on regardless, so a denied mount in terminal still bound
                          five listeners, logged `CHATBOT:` and queued TWO narrator lines onto the
                          tombstone. **`messagesEl`/`optionsEl` were read off `document` by global
                          id** right after the mount, so on a denied mount they were `null` and the
                          first option click threw; they are scoped to the widget now. **The reply
                          chain had no owner** — a 1.5–4s beat that writes the agent's response,
                          nested with a 500ms beat that re-arms the option buttons, so an evicted
                          widget kept writing into a detached node and a reply in flight could put
                          the options back AFTER the goodbye; every timer (including the goodbye's
                          own 1500ms + 300ms) is a record on ONE live widget, cancelled through
                          Surface's `onClose`, by a `chatbot` Lifecycle subsystem
                          (activeIn:['active']) and by the close button before it speaks, and
                          re-checked against `isConnected` at fire time. `endWidget()` is idempotent
                          and clears `live` FIRST so the unmount cannot re-enter through the
                          `onClose` it is about to fire. Every exit is `Surface.unmount` — the
                          goodbye did `Surface.unmount(widget); widget.remove();`. **The test hooks
                          are NON-ENUMERABLE** (`_timersPending`/`_live`/`_closeLive`): Phase 8.29
                          asserts `Object.keys(Chatbot).sort().join(',') === 'show'` exactly, with no
                          underscore filter. Verified by Phase 8.66 (7 assertions).
                          Loads before leaderboard.js.
js/leaderboard.js       — The Global Enrichment Leaderboard: the 8-billionaire pool, the `BILLION_TO_EU` peg,
                          the fabricated rank arithmetic and the EU-band job titles.
                          **The rank column and the EU column agree since iter 25-cut.** A
                          leaderboard IS a compared pair — it has no other content — and its two
                          columns were built from two different orderings: `rank` was the authored
                          pool index, fixed, while `eu` carries a ±10% minute-seeded jitter, and
                          **six of the pool's seven adjacent gaps are narrower than that band**
                          (Musk 241 against Bezos 220 is 216.9 against 242.0). So the board
                          routinely printed `#1 … 216,900,000 EU` directly above
                          `#2 … 242,000,000 EU`, and `getPlayerLeaderboardPosition` read
                          `snapshot[0].eu` as "the top" when it only ever meant "Musk's".
                          **RULING (iter 25-cut): the jitter is the real number, so the rank
                          follows it** — jitter, sort by what came out, THEN number the rows. Two
                          readers of the board by index moved with it: the "you overtook them"
                          line indexed from the TOP and therefore named someone the player had
                          NOT passed (sorted descending, the passed rows are the last n), and the
                          gap sentence stated one side as "N million EU" and the other as a bare
                          unitless integer — **both halves are now in the shape the nine rows
                          beside them use** (`N,NNN,NNN EU`), with the name read off the row
                          rather than hardcoded. `LEADERBOARD_POOL`, `BILLION_TO_EU`, the jitter
                          formula, `getPlayerTitle`'s bands and the `LEADERBOARD:` log string are
                          untouched. Verified by Phase 8.119, whose control asserts the jitter can
                          still reorder the pool — if the authored gaps were ever widened past
                          ±10% the sort would be dead weight and the check says so. Extracted from features.js
                          (REVIEW.md §6). Public API `Leaderboard.show()` / `getPlayerPosition()` /
                          `getPlayerTitle(eu)`; `Features.showLeaderboard` (pages.js calls it) and
                          `getPlayerLeaderboardPosition`/`getPlayerTitle` (the suite calls them) stay as
                          delegating aliases. On the Surface contract since iter 40: `show()`
                          returns false and says nothing at all on a denied mount (it used to
                          wire the close listener, log `LEADERBOARD: Subject viewed ranking …`
                          and narrate the player's rank onto the tombstone); the rank arithmetic
                          is silent and runs either way. Every exit is `Surface.unmount` after
                          the fade — ACCEPT RANKING was a bare `modal.remove()` inside a 300ms
                          `setTimeout` and the reopen path `.remove()`d the old node by global
                          id, both orphaning the registration for `prune()` — and the fade is
                          ONE module-level record cancelled through Surface's `onClose`, so it
                          cannot fire against an evicted node and three CLOSE clicks stack one
                          fade. It owns no other timer and no state of its own, so it needs no
                          Lifecycle subsystem: retention's `clearExcept` sweeps the `popup`
                          layer and the suppressor denies anything after it. Verified by
                          Phase 8.60 (7 assertions); `LEADERBOARD:` is a manifest row. Loads
                          before stock-market.js.
js/stock-market.js      — The Enrichment Exchange: three live crypto prices (CoinGecko, with a fallback) and a
                          fake desk around them — lot pricing at `EU_PER_LOT = 500`, buy/sell, P&L, `tradeStats`.
                          Extracted from features.js (REVIEW.md §6). Public API is one entry point,
                          `StockMarket.show()`; `Features.showStockMarket` survives as a delegating alias because
                          the trade button and the suite both call it by that name. On the Surface contract since
                          iter 48: `show()` returns **false** and opens no market at all on a denied mount — it
                          ignored what `Surface.mount` returned, so a terminal Phase 7 suppression still wired
                          `#stock-back`, fired a real CoinGecko request, armed the 30s price poller and logged
                          `STOCK MARKET OPENED` onto the tombstone (and a denial no longer latches
                          `stockMarketOpen` true for the session). Every exit is `Surface.unmount` after the fade
                          — Back was a bare `overlay.remove()` inside a 300ms `setTimeout` that orphaned the
                          registration for `prune()` — and the fade is ONE module-level record cancelled through
                          Surface's `onClose` alongside the poller, so three Back clicks stack one fade. The async
                          first render and the 30s poller re-check `isConnected` at fire time.
                          **RULING (iter 48): no Lifecycle subsystem** (the leaderboard ruling) — the overlay is on
                          the exclusive `popup` layer, so retention's `clearExcept` sweeps it and fires `onClose`,
                          and `releaseDesk` owns every timer the module has. **The test hooks are NON-ENUMERABLE**
                          (`_timersPending`/`_live`/`_closeLive`): Phase 8.27 asserts `Object.keys(StockMarket)`
                          has exactly one key. **RULING (iter 58): the "Available:" figure is a TRADE-TIME
                          SNAPSHOT** — `executeTrade` paints it synchronously from the live balance and nothing
                          else ever repaints it (the 30s poller does the cards and the portfolio only), so between
                          trades it drifts behind the 1s master tick on purpose. Do not subscribe it to
                          `currencyUpdate` or add a repaint timer. Phase 8.52's `trade refreshes the renamed id`
                          had been red ~1 run in 3 since gate-35 because it read the live balance 100ms AFTER the
                          click; both reads are in the same synchronous turn now, and a second assertion pins the
                          snapshot contract so nobody re-arms the race by making the label live. Verified by Phase 8.68 (7 assertions); `STOCK MARKET OPENED` is a
                          manifest row. Loads before features.js.
js/achievements.js      — The 119-entry achievement wall: the ACHIEVEMENTS table, the
                          economy accessors it reads through, the scanner and the toast queue.
                          Public API `Achievements.init()/check()/getAll()`;
                          `Features.getAchievements`/`checkAchievements` remain as thin
                          delegating aliases because the sealed test suite calls them by those
                          names. On the Lifecycle/timer contract since iter 79: this is the only
                          queue in the work drained by a TIMER CHAIN rather than by a surface
                          (the toast is a toast, so it stays OFF Surface by the house rule —
                          that part is correct and was not changed). `drainAchievementQueue()`
                          armed a handle-less 7000ms hide whose nested 500ms body removed the
                          node and **called the drain again**, and the toast's own click handler
                          did `toast.remove(); achievementShowing = false;` WITHOUT draining — so
                          the chain it left pending still fired, and any unlock inside that
                          window made the 500ms body fork a SECOND concurrent drain against
                          `achievementShowing === true`: two toasts on screen, the queue shifted
                          twice per beat, the flag permanently disagreeing with the page. ONE
                          per-toast record (`liveToast = {node, hide, fade}`) and ONE idempotent
                          `dismissToast()` that clears the record FIRST so a body it cancels
                          cannot re-enter; the click path goes through it and then owns the drain.
                          **The tombstone stays bare.** `checkAchievements`'s unlock-time
                          `phase7Choice === 'walk_away'` suppression is the documented contract
                          and is untouched, but it said nothing about entries ALREADY in the queue
                          when the choice landed — and `walkAway()` wipes the body, so each
                          survivor appended a fresh toast onto the wiped page with
                          `SoundEngine.playAchievement()` and a title flash, for up to 7.5s
                          apiece. An `achievements` Lifecycle subsystem
                          (activeIn:['active','retention'] — **the wall must keep unlocking in
                          retention; only the SURFACING stops**) drains the queue, dismisses the
                          live toast and clears `init()`'s 2000ms first scan; `canSurface()`
                          derives DIRECTLY from `Game.isTerminalPhase7()` (the game.js iter-71
                          shape) so both `showAchievementToast` and the drain refuse in terminal
                          regardless of registration order, and the hide/fade bodies re-check
                          `liveToast === rec` and `isConnected` at fire time. STAY is terminal
                          too, so the bare-dot screen no longer sprouts toasts either.
                          **The `ACHIEVEMENTS` table, every achievement `id`, the
                          `ACHIEVEMENT UNLOCKED:` log string, the `achievementUnlocked` payload
                          and iter 3's single post-scan `setState` are untouched.** The hooks
                          (`_toastLive`/`_toastPending`/`_queueLength`/`_showing`/`_showToast`/
                          `_dismissToast`/`_canSurface`/`_suspendWall`) are NON-ENUMERABLE; the
                          suite pins `Object.keys(Achievements)` to the three public names.
                          Verified by Phase 8.95 (8 assertions). Loads immediately before
                          features.js.
js/settings-page.js     — The System Configuration page: every setting denied. Account fields
                          behind a 72-hour review, a password change that always says the current
                          one is incorrect, a Dark Mode toggle that answers a request for light
                          mode with a flashbang, and a DELETE ACCOUNT button that argues three
                          times and then quietly grows a real one beside it. Extracted from
                          js/pages.js (REVIEW.md §6 — pages.js was the biggest file in the repo at
                          1,900 ln; now 1,621). Public API is one name, `SettingsPage.show()`;
                          **an alias IS owed** — `Pages.showSettingsPage` is called by name by
                          tools/smoke-test.js and the suite's page sweep, so a thin delegate stays
                          on `Pages`. `Pages.triggerFlashbang` is GONE from the return object: it
                          was exported and reached from nowhere outside pages.js, and its only
                          caller is the dark-mode toggle. **RULING (iter 34) — WHERE THE SEAM IS:**
                          `createPageOverlay`/`closePage`/`trackPageVisit`/`renderMenu` are page
                          chrome shared by all thirteen page overlays, so they stay in pages.js and this
                          module reaches the three it needs through the `Pages` object; moving the
                          chrome would have moved ten other pages with it. `SETTINGS PAGE:` is a
                          manifest row and moved verbatim, as did `FLASHBANG:`, `PASSWORD CHANGE
                          FAILED:`, `SETTINGS SAVED`, `LIGHT MODE ATTEMPTED:`, `EXIT REQUEST
                          SUBMITTED`, `ACCOUNT DELETION ATTEMPT #`, `REAL DELETE CLICK #` and every
                          load-bearing selector (`#settings-page`, `#btn-change-pw`/`#pw-status`,
                          the three `#set-*-pw` fields, `#pref-darkmode`/`#pref-volume`,
                          `#btn-save-settings`, `#set-username`/`#set-displayname`,
                          `#btn-delete-account`, `#setting-exit`,
                          `#btn-export-save`/`#btn-import-save`). **Seven timer chains had no
                          owner** — the password verification's second step (2500ms) LOGS and
                          NARRATES, and the page sits on the EXCLUSIVE popup layer, so any other
                          centred modal evicts it and the confession landed on a detached node;
                          every timer is a record in one module-level set, cleared by the overlay's
                          `_cleanup`, by Surface's `onClose` and by a `settings-page` Lifecycle
                          subsystem (activeIn:['active']), and each re-checks `isConnected` at fire
                          time. The flashbang's own two (6s of white on `<body>`, 3s of audio) are
                          NOT node-scoped and are ended by hand on teardown. **One signature per
                          request** — CHANGE PASSWORD and REQUEST EXIT both stacked a fresh chain
                          per click; each cancels its own pending chain first. **Nothing is
                          configured on a tombstone:** the `SETTINGS PAGE:` log and the page-visit
                          tally were the function's first two statements, before the overlay
                          existed, so a suppressed mount in terminal Phase 7 still announced the
                          page; `show()` reads `overlay.isConnected` (a denied mount never appends)
                          and returns false before a line, a log, a visit or a listener. **The SAVE
                          handler mutated live state** — it wrote `profile.username` through the
                          object `Game.getState()` handed back and then passed that same object to
                          `setState`, so the write landed before the merge; it copies now. Loads
                          after save-export.js, before pages.js.
js/pages.js             — 10 menu pages (profile, billing, security, FAQ, etc.) plus the Settings
                          delegate. Page chrome only for the
                          Democracy Feed: `showDemocracyFeed()` is now `createPageOverlay` + `DemocracyFeed.render(body)`.
                          `createPageOverlay(id, opts)` forwards an optional `onClose` to Surface
                          so a page that owns timers hears about a teardown it did not initiate,
                          and `closePage` deregisters through `Surface.unmount` after the fade
                          instead of a bare `.remove()` that orphaned the registration for
                          `prune()` — both shared by all thirteen page overlays: the eleven menu pages plus
                          the logout status crawl and the avatar picker.
                          **`createPageOverlay` returns `null` on a denied mount** (iter 38): it
                          used to hand back the overlay unconditionally, so once
                          `Game.isTerminalPhase7()` the Surface suppressor denied the mount and
                          ten pages painted into a detached node, wired listeners and logged
                          their page row onto the tombstone. **Every one of the twelve entry
                          points now creates the overlay FIRST and bails on null before a line,
                          a log, a visit or a listener**, returning `false`; a live open returns
                          `true`. Moving `trackPageVisit`/`UI.logAction` after the mount is the
                          load-bearing half of that — they were the first statements of most of
                          these functions. A page's `overlay._cleanup` is now run on the
                          Surface-driven path too (the wrapper `createPageOverlay` hands to
                          `onClose`), at most once, whichever teardown gets there first: it
                          previously fired only through `closePage` and through
                          `createPageOverlay` replacing the node, so an eviction off the
                          exclusive `popup` layer left **the logout page's sixteen-second status
                          crawl** writing `LOGOUT DENIED` into a node nobody could see — that
                          interval and its 1s verdict timer are one `_cleanup` record now, with
                          `isConnected` re-checked at fire time. `securityPageViews` went
                          through a direct mutation on the object `getState()` hands back plus a
                          hand-rolled `Game.emit('stateChange')`; it goes through `Game.setState`.
                          Verified by Phase 8.58 (7 assertions). **Three more sites COPY before
                          they write** (iter 66, the settings-page shape of iter 34): both avatar
                          handlers did `const profile = Game.getState().userProfile;
                          profile.avatar = emoji; Game.setState({ userProfile: profile })`, so the
                          write landed on the LIVE object before the merge and `setState` merged an
                          object into itself — anything reading state in between (a re-entering
                          `stateChange` listener, the save serializer) saw a value the merge never
                          sanctioned, and the upload path is worse because the read happens inside
                          `reader.onload`, several state changes after the click that armed it.
                          `trackPageVisit` pushed into the live `pagesVisited` array the same way,
                          and the `all_pages` achievement reads that array's LENGTH, so the scanner
                          could count a page the merge had not recorded; it writes
                          `visited.concat([pageName])` and a repeat visit still writes **nothing**.
                          `AVATAR CHANGED:` / `AVATAR UPLOADED:` and the `pagesVisited` achievement
                          contract are verbatim. Verified by Phase 8.82 (7 assertions).
                          **On the per-overlay timer contract since iter 77** — the file held 15
                          timers and exactly ONE page (logout) owned any of them. Every page sits
                          on the EXCLUSIVE `popup` layer, so any other centred modal evicts it out
                          from under whatever it has pending. ONE record now: `armPage(overlay, fn,
                          delay)` files the id against its page, `runCleanup` drains the set on
                          every teardown path (`closePage`, Surface's `onClose`,
                          `createPageOverlay` replacing the node) and every body re-checks
                          `isConnected` at fire time. Swept: the billing UPDATE CARD pair
                          (2000/6000ms), the ADD CARD chain (800/1800/3000ms + a nested 8000ms
                          reset), the card-delete shake and the contact ticket's 2000ms response
                          — and **the privacy hand-off, which was the live one**: its 1000ms
                          `showPrivacyWritingView` sat OUTSIDE the `_cleanup` that armed it, so a
                          page closed during the load crawl still ran it a second later and
                          `startPrivacyTyping` armed the module-level `privacyInterval` with the
                          page's only clearer ALREADY SPENT — an unkillable interval that ended by
                          logging `PRIVACY POLICY: Worker disconnected mid-sentence` and narrating
                          into nothing. The two bodies that SPEAK (the gateway error and the
                          worker's termination) **re-read `Game.isTerminalPhase7()` before they
                          do**: three seconds is long enough for the ending to land, and a page
                          that has not been swept yet is still a page on a tombstone.
                          `closePage` returns **false** when the page is already fading, so three
                          Back clicks stack one teardown. **RULING (iter 77): no Lifecycle
                          subsystem** (the leaderboard / mortality / TOS precedent) — every page
                          is on the `popup` layer that retention's `clearExcept` sweeps, and
                          `runCleanup` owns everything the module arms. The hooks
                          (`_armPage`/`_closePage`/`_pageTimersPending`/`_pageFading`/
                          `_privacyHandoff`/`_privacyLive`) are NON-ENUMERABLE. Verified by
                          Phase 8.93 (8 assertions).
js/democracy-feed.js    — The Democracy Feed's six approved content zones (surveillance, productivity,
                          pacification, re-education, banned, propaganda), their YouTube embed plumbing and
                          the zone/channel switching. Extracted from pages.js (REVIEW.md §6). Public API
                          `DemocracyFeed.render(hostEl)` / `getCategories()` — it owns no page chrome and no
                          state, so it paints into any element. `Pages.showDemocracyFeed` keeps its name
                          because the suite calls it by that name. Loads immediately before pages.js.
js/collectibles.js      — Emoji collectibles with lifecycle/degradation. Every tally goes
                          through `Game.setState`, read at fire time (iter 63): `buy()` did
                          `state.collectibles.push(...)` and `state.totalCollectiblesBought =
                          (…||0)+1` on the object `getState()` hands back — after
                          `Currencies.spendEU` had already moved the balance underneath that
                          snapshot — and both death paths in `tickDegradation` wrote
                          `state.totalCollectiblesDead` the same way, so nothing emitted
                          `stateChange` and the shop's owned count and the grid's condition bars
                          showed the previous numbers until something else repainted. The tick
                          COPIES every item, decays the copies, and writes the whole array back
                          through ONE `setState` per tick (nested object, shallow-merge rule);
                          the narrator lines and the `collectibleDied` emits are held until
                          AFTER that write, so a listener that repaints reads the state the death
                          happened in. A tick with nothing to decay (a shelf of corpses and
                          immortals) writes nothing. **The EU side was already correct** —
                          `Currencies.spendEU` is the one spend path and was not touched, nor
                          were the death causes, the comment pools or the
                          `collectibleBought`/`collectibleDied` event names. The test hook
                          `_tickDegradation` is NON-ENUMERABLE (the house shape): the tick rides
                          the master clock and emitting a fake `'tick'` to reach it would fire
                          every other tick listener in the game. Verified by Phase 8.79
                          (7 assertions).
js/minigames.js         — 5 canvas betrayal games + 25-question quiz + the 12-tile
                          CYOA. On the Surface contract since iter 41: all three
                          overlays return false and say nothing at all on a denied
                          mount (they used to wire listeners, log `MINIGAME:` /
                          `INTERROGATION: Quiz launched` / `CYOA: Historical Archive
                          launched` and narrate onto the tombstone — and the
                          declassification line was queued BEFORE the mount). **The
                          latches are released by `onClose` on every teardown path**
                          — `activeGame`/`quizActive`/`cyoaActive` were taken above
                          the mount and cleared only by their own dismiss handlers, so
                          an eviction off the exclusive `popup` layer left one set
                          forever and nothing could launch again. **The betrayal loop
                          dies with its overlay:** the `requestAnimationFrame` chain
                          was owned by nobody, so an evicted game kept painting into a
                          detached canvas and reached its betrayal there; it is one
                          module-level record, cancelled through `onClose` and by a
                          `minigames` Lifecycle subsystem (activeIn:['active']), and
                          re-checks `isConnected` at fire time. **A denied
                          interrogation does not burn the day** — `lastQuizDate` was
                          written above the mount. Every exit is `Surface.unmount`
                          after the fade (all three were a bare `overlay.remove()`
                          inside a 300ms `setTimeout`), one fade at a time per overlay.
                          The quiz reward went through direct mutation plus a
                          hand-rolled `Game.emit('stateChange')` and the CYOA's
                          `minigamesPlayed` tally likewise; both go through
                          `Game.setState`, read at click time. Verified by Phase 8.61
                          (7 assertions); `MINIGAME:`, `INTERROGATION` and `CYOA:` are
                          manifest rows. **The CYOA finale was the one iter 41 missed**
                          (iter 65): the tile-12 handler did `state.eu += 50;
                          state.lifetimeEU += 50;` on the object `getState()` hands back
                          and then called `setState({cyoaCompleted:true})` for a
                          DIFFERENT key, so the fifty rode on an unrelated write — and on
                          a snapshot taken twelve tiles ago, which rolled the balance back
                          over everything the passive workforce earned while the player
                          read. The balance is read at CLICK time and both keys plus the
                          latch go through ONE `Game.setState`. Verified by Phase 8.81
                          (7 assertions), one of which pins the `+50 EU` printed on the
                          tile to the amount actually billed — the label and the payout
                          are two separate literals and can drift apart silently.
js/chaos.js             — 7 chaos events (subway surfers, matrix, 90s, etc.). On the Surface
                          contract since iter 44: all four mounts read what `Surface.mount`
                          returns and `triggerChaos()` returns **false** before a log, a state
                          bump, a narrator line, a timer or a body style — `CHAOS EVENT:` was
                          logged NINE lines ABOVE the container mount, so a suppressed event
                          announced itself, defaced the body and ran its whole setup against
                          nodes that never surfaced. **RULING (iter 44): no chaos event starts
                          once `Game.isQuiet()`** — chaos is sabotage and sabotage stops in
                          Phase 7; the poller was already activeIn:['active'], but the feature
                          pool's `triggerRandom` ignored the mode and two events (`colorShift`,
                          `invertedControls`) have no node at all, so Surface could never deny
                          them. ONE live record replaces the `chaosActive` boolean and owns the
                          container, the floating close button, the countdown interval, the
                          close-button reveal and the 10s auto-end — all three timers were owned
                          by nobody, so an evicted event kept counting down into a detached node
                          and logged `CHAOS EVENT ENDED:` against it. `endChaos()` is idempotent,
                          reachable from the close button, the auto-end and every node's
                          `onClose`, clears `live` FIRST so a cleanup that unmounts cannot
                          re-enter, and re-reads the terminal guard before it speaks. Every exit
                          is `Surface.unmount` (four bare `.remove()` calls orphaned the
                          registration for `prune()`), the countdown is scoped to its own
                          container instead of the global `#chaos-timer`, the matrix rain bails
                          the frame its canvas leaves the DOM, and the `chaos-poller` Lifecycle
                          subsystem's suspend stands a live event down as well as stopping the
                          poller. `CHAOS EVENT:` is a manifest row and moved verbatim;
                          **`CHAOS EVENT ENDED:` is NOT matched by the suite** — it moved
                          verbatim anyway. Verified by Phase 8.64 (7 assertions).
js/gacha.js             — Gacha/loot box system (rigged wheel, near-miss). On the Surface
                          contract since iter 36: `show()` returns false and says nothing at
                          all on a denied mount (it used to build the strip, wire both
                          handlers, narrate and log `GACHA:` onto the tombstone); the 4.2s
                          reveal is ONE module-level record cancelled through Surface's
                          `onClose` and by a `gacha` Lifecycle subsystem (activeIn:['active']),
                          re-checked against `isConnected` at fire time — an evicted modal used
                          to keep spinning, log `GACHA SPIN:` and award the drop into a
                          detached node; every exit is `Surface.unmount` after the fade (the
                          reopen path and WALK AWAY were both a bare `.remove()`); and
                          `gachaPity`/`gachaSpins` go through `Game.setState` read at click
                          time instead of direct mutation on the live object. The pending
                          record IS the one-signature-per-spin latch, so the disabled button
                          is decoration, not the guard. Verified by Phase 8.56 (7 assertions);
                          `GACHA:` and `GACHA SPIN:` are manifest rows.
js/battlepass.js        — Battle Pass/Eternal Season (impossible dailies). On the Surface
                          contract since iter 37: `show()` returns false and says nothing at all
                          on a denied mount (it used to wire three listeners, grant XP, narrate
                          and log `BATTLE PASS: Eternal Season Pass opened` onto the tombstone);
                          the 1s season countdown and the nested premium-payment chain (a 2–4s
                          step that LOGS, inside a 3s one that restores the button) are
                          module-level records cancelled through Surface's `onClose` and by a
                          `battlepass` Lifecycle subsystem (activeIn:['active']), re-checked
                          against `isConnected` at fire time — an evicted modal used to keep
                          writing into a detached node and log the payment error and
                          `BATTLE PASS: Season reset arbitrarily` against it; every exit is
                          `Surface.unmount` after the fade (the reopen path and ENDURE FREE TIER
                          were both a bare `.remove()`); and `battlePassLevel`/`XP`/`Season` —
                          including the per-click XP in `init()` — go through `Game.setState`,
                          read at write time. **One payment chain at a time** (a click used to
                          stack a fresh one, and the disabled button was the only guard) and
                          **one signature per claim** (a level used to pay a card, a log and a
                          narrator line per click). Verified by Phase 8.57 (7 assertions);
                          `BATTLE PASS:` is a manifest row.
js/transmissions.js     — 30 curated AI self-roasts (16 trauma dumps, 10 brainrot lines, 4 click milestones) across 9 voiced models. Cut from 181 by panel ruling (REVIEW.md §2 — the chorus was the weakest thing in the work); **the pools are capped at 30 total, adding a line means removing one** — see the CURATION RULE at the top of the file. **Both pools go through `pickDamped` since iter 13-cut** (the narrator's
ruling, same 0.35): `TRAUMA_DUMPS` and `BRAINROT` were uniform draws with no memory, and the
idle dispatch rates `0.3`/`0.15` were sized for 181 lines — they are `IDLE_TRAUMA_CHANCE` 0.15
and `IDLE_BRAINROT_CHANCE` 0.08 now, halved to match the pool. Hooks `_pickDamped`/`_lastPick`/
`_idleRates` are NON-ENUMERABLE. **Everything this file SAYS goes through
`Narrator.queueMessage` since iter 14-cut.** The three lines (click milestone, idle trauma
dump, phaseChange dump) emitted `narratorMessage` DIRECTLY — the narrator's output side —
so they skipped `queueMessage`'s spacing, its `MAX_QUEUE_SIZE` and its quiet guard; js/ui.js
types a line one character every 30ms and clears the running typewriter on the next line,
and the idle dump rides the SAME `idle` event the idle line does, so the dump overwrote it
mid-word. `speak(text, opts)` is the one way out. **The payload is byte-identical** —
`processQueue` already forwarded `source`/`glitch`/`isTransmission`/`isMilestone` — except
`phase`, which the queue reads LIVE rather than from the `data.to` the phaseChange dump
captured five seconds earlier, and which is the truer of the two. If `Narrator` is absent the
line is DROPPED rather than emitted around it. The phaseChange dump's 5s wait is an owned
`armPhaseDump()` (arm-and-refuse: refuses once `Game.isQuiet()`, re-reads at FIRE time, drops
its own record first, one pending at a time) drained by the existing `transmissions` Lifecycle
suspend — `phaseChange` fires on the way INTO Phase 7, so the ending can land inside the wait.
Hooks `_speak`/`_dumpPending`/`_armPhaseDump`/`_suspendPhaseDump` are NON-ENUMERABLE; verified
by Phase 8.112 (9 assertions). On the Surface contract since iter 49: `showBrainrot()` returns **false** and says nothing at all on a denied mount — it was the `if (typeof Surface !== 'undefined') Surface.mount(...) else appendChild` shape that carried on regardless, so a denied mount in terminal still wired `#brainrot-close`, armed a 15s auto-dismiss and logged `BRAINROT:` onto the tombstone. `ambient` windows coexist by design, so the 300ms fade and the auto-dismiss are **per-node** records (the browser-audit finding shape), cancelled through Surface's `onClose` and by a `transmissions` Lifecycle subsystem (activeIn:['active']) that takes live popups away on the way into retention. Both exits were a bare `popup.remove()` inside a 300ms `setTimeout` that orphaned the registration for `prune()`; every exit is `Surface.unmount` after the fade, and three close clicks stack one fade. **The test hooks are NON-ENUMERABLE** (`_brainrotLive`/`_brainrotPending`/`_closeLive`). Verified by Phase 8.69 (7 assertions); `BRAINROT:` is a manifest row and moved verbatim. Also holds `MODEL_REGISTRY` — the **single source of truth for model provenance**, 28 entries (16 founding + 12 succession). `getByCohort('succession')` is what the Credits page renders from; see the crediting convention below before adding one.
js/sounds.js            — The Web Audio cue deck, the ambient drone and the tab-title nag.
                          On the Lifecycle contract since iter 69: the module owns four
                          self-rescheduling chains and had **no** subsystem and exactly one
                          mode guard, on `sendNotification` — which is why the gap beside it
                          was invisible. `startTitleCycle()` had none, so hiding the tab after
                          WALK AWAY left a 2s `setInterval` writing `we noticed you left` /
                          `was it something we said` / `please` / `...` into `document.title`
                          forever: the retention voice, still asking, at the one player who had
                          already gone. The drone's drift (3–5s) and cutout (4–7s) intervals
                          were the same shape — `startAmbient` is re-armed on every
                          `phaseChange` and nothing stood it down. ONE `sounds` Lifecycle
                          subsystem (activeIn:['active']) now suspends `stopAmbient()` +
                          `stopTitleCycle()`, and because `stopTitleCycle`'s `updateTitle()` is
                          a no-op while the tab is hidden — exactly when the nag is on screen —
                          the suspend puts `getBaseTitle()` back regardless. Both
                          `startTitleCycle` and `startAmbient` **refuse to arm** once
                          `Game.isQuiet()`; `startAmbient` still calls `stopAmbient()` first, so
                          a `phaseChange` into 7 stands the live drone down on its way past.
                          Resume re-arms only what the tab calls for (the drone still waits for
                          a user gesture, as it always has). **`PHASE_TITLES`, `HIDDEN_MESSAGES`,
                          `flashTitle` and every `play*` cue are untouched** — the sounds are the
                          joke and fire off player action, not off a timer. The test hooks
                          (`_titleLive`/`_ambientPending`/`_suspendSounds`/`_resumeSounds`/
                          `_startTitleCycle`/`_setTabHidden`) are NON-ENUMERABLE, the house
                          shape. **The global is `SoundEngine`, not `Sounds`.** Verified by
                          Phase 8.85 (7 assertions).
js/cheats.js            — Anti-cheat detection (save edit, console, time warp, inflation) → 5 secret achievements. **Landmine:** the EU-inflation ceiling must stay decoupled from any single CPS key — if it silently reads undefined the ceiling collapses and legitimate players are auto-awarded `cheat_inflate`. Equally, `hashState()` still hashes the retired `st`/`cc`/`tickets` fields **on purpose**: they hash as 0 on both sides so it is self-consistent, and changing the field list would invalidate every checksum already on disk and flag innocent returning players as save editors. Do not 'clean it up' (see the note at the site). Integrity check hashes the PARSED save file against the stored checksum (not in-memory state — that false-positived on every reload because startSession() mutates sessionCount). Self-heals the old bogus savedit flag + achievement on boot if the current save validates cleanly.
js/retention.js         — Phase 7: Retention. Hold-to-tend mechanic, multi-model
                          confessions, walk-away or stay-forever endings. Confessions sometimes
                          cite Archive entries back at the player (recursive empathy trap).
                          On the timer contract since iter 76: the file held 15 timers and
                          `clearAllTimers()` owned exactly four of them — the intervals. ONE
                          `pending` Set owns every one-shot through `arm(fn, delay)`
                          (`enterPhase7`'s 4s beat, `showLine`'s duration clear, the STAY
                          whisper's 5s hide, `stay()`'s `STAY_ETERNAL_MS` achievement timer and
                          `init()`'s 800ms/1000ms boot timers), and `clearAllTimers()` drains it
                          — both endings call that BEFORE they wipe the page, so nothing fires
                          against a body `walkAway()` has already taken away. **Receipts are
                          PER-NODE records** (`liveReceipts`): the `phase7` layer holds more than
                          one node, `startReceiptTicker()` mounts a `.phase7-receipt` every 18s
                          on the one screen designed to be left open indefinitely, and each one
                          used to leave through a bare `r.remove()` in three places — an
                          unbounded registry of orphans, which js/synchronicity.js's
                          `popupLayerBusy()` prunes on every 90s poll. Every exit is
                          `Surface.unmount`, the hide/fade pair is cancelled through Surface's
                          `onClose` (`dropReceipt` is idempotent and clears the record BEFORE the
                          unmount, so it cannot re-enter), and the fade record is the
                          one-signature-per-receipt latch — read before the tally, so three
                          clicks bill `phase7ReceiptsClicked` once. Two dead seams cut in the
                          same pass: `confessionIntervalId` was declared, cleared and **never
                          assigned**, and `showLine()`'s preferred branch called `Narrator.show`,
                          which has never existed (`Object.keys(Narrator)` is
                          `init,queueMessage,setVeilActive,getDialogue`) — every line Phase 7 has
                          ever spoken took the fallback, which is now simply the path.
                          **RULING (iter 76): no Lifecycle subsystem.** This module IS the mode's
                          owner: `walkAway()`/`stay()` call `Game.refreshMode()` and then
                          `clearAllTimers()` synchronously, and nothing outside `enterPhase7`/
                          `init` arms anything here. `WHISPERS`/`CONFESSIONS`/`GOODBYE_LINES`,
                          `shouldTrigger()`'s gate, the `phase7*` state keys and the `PHASE 7:`
                          log strings are untouched. The new hooks
                          (`_timersPending`/`_receiptsLive`/`_receiptTimers`/`_spawnReceipt`/
                          `_clearAllTimers`/`_showLine`/`_arm`) are NON-ENUMERABLE; the older
                          enumerable `_voices`/`_enterPhase7`/`_shouldTrigger`/`_playConfession`/
                          `_walkAway`/`_stay` predate the convention and the suite reads
                          `_voices` as data. Verified by Phase 8.92 (8 assertions).
js/synchronicity.js     — One correlation, once (was the Synchronicity Engine — cut by panel ruling, REVIEW.md §2: "a parlor trick, a joke for other programmers"). Fetches ONE real USGS significant quake, states the magnitude, place and UTC stamp, says truthfully whether it happened during your session or before you sat down, and then admits it looked for a correlation between that and you and could not find one. No fabricated statistics (fakeP/fakeR/fakeBayes/fakeCohen are deleted), no badge, no verdict pool, no dossier button, no on-demand button. If USGS returns nothing it does not fire — **the fabricated fallback was the parlor trick; do not restore one.** Fires at most once per save (`_eligible`: synchSeen===0, phase >= REVELATION, >=40 session clicks, not Phase 7, tab visible, **and the `popup` layer empty**), polled at 90s through a `synch-once` Lifecycle subsystem that unregisters itself the moment it fires. **It waits rather than interrupts (iter 59).** The `popup` layer is EXCLUSIVE, so a firing that mounted while the player was reading a centred modal CLOSED it — the one thing in the work that gets exactly one chance was taking the screen off something the player opened. `popupLayerBusy()` (`Surface.countLayer('popup') > 0`, which prunes first, so a stale registration cannot block it forever) is checked in `eligible()` AND again inside `show()` **after the USGS await and before the mount**, because the fetch is a network call and the screen can fill during it; a refusal returns false before the `synchSeen` write, the log and `stopPoller()`, so the firing is DEFERRED to the next 90s tick, never spent. This was also the evictor behind the ~1-run-in-3 reds in Phase 8.53 and Phase 8.27 — an arbitrarily-timed poller landing between another block's mount and its read. **On the Surface contract since iter 53:** `render()` was the carry-on-regardless mount and `show()` ignored what it returned, so a denied mount in terminal Phase 7 still bumped `synchSeen`, logged `SYNCHRONICITY: one correlation sought, none found` and called `stopPoller()` — **permanently burning the once-per-save firing, with the flag on disk** (the iter-48 latched-flag shape, but worse). The eligibility gate excludes Phase 7 at POLL time, but the USGS fetch is async and the mode can change inside it, so the mount is the only honest place to find out: `render()` returns **null** on a denial and `show()` returns **false** before the state write, the log and `stopPoller()` — the firing stays unspent. The `popup` layer is exclusive, so the 300ms fade is ONE module-level record, cancelled through Surface's `onClose` and re-checked against `isConnected` at fire time; it doubles as the one-dismissal-per-report latch (three close clicks stacked three teardowns). Every exit is `Surface.unmount` — the reopen path was a bare `old.remove()` ABOVE the mount and close was `setTimeout(() => modal.remove(), 300)` owned by nobody, both orphaning the registration for `prune()`. **RULING (iter 53): no additional Lifecycle subsystem** (the leaderboard / stock-market / democracy-promo / mortality precedent) — retention's `clearExcept` sweeps the `popup` layer and the poller is already `synch-once`. The test hooks `_fadePending`/`_liveModal` are NON-ENUMERABLE. **`SYNCHRONICITY:` is NOT a manifest row** (verified against all 176 `pattern:` values) — it moved verbatim anyway. Verified by Phase 8.73 (10 assertions). `js/synch-subscribe.js` (the Daily Bulletin and its unsubscribe gauntlet) is DELETED; its five state keys plus `synchLastSeen`/`synchSkepticClicks`/`lastClickTime` are on the dropped-key deny-list in game.js.
js/cohort.js            — Behavioral Cohort Assignment. Tracks real player patterns (CPM by hour, tab dwell, click rhythm), surfaces them as fabricated ML cluster output (8B Late-Night Skeptics, 3A Frustrated Optimizer, etc.). Real signature shown alongside fake conclusion.
                          On the Surface contract since iter 39: `showPage()` returns false and
                          says nothing at all on a denied mount (it used to wire both buttons,
                          tally `cohortViewCount` and log `COHORT: Subject filed under Cluster`
                          onto the tombstone — the tally was two statements ABOVE the mount);
                          the classification itself is silent arithmetic and still runs either
                          way. The 250ms RE-RUN reopen is ONE module-level record cancelled
                          through Surface's `onClose` and by a `cohort` Lifecycle subsystem
                          (activeIn:['active']) — an evicted report used to re-open itself on
                          top of whatever had evicted it, and a second click stacked a second
                          reopen and a second `cohortRerunCount`. Every exit is
                          `Surface.unmount` after the fade (the reopen path and CLOSE were both
                          a bare `.remove()`), the fade timer dies with the window, and both
                          buttons are looked up on the modal rather than on `document`.
                          Verified by Phase 8.59 (7 assertions); `COHORT:` is a manifest row.
js/the-visit.js         — Phase 7.5: The Visit. **Announces its page rebuild since iter 85** — `announceRebuild()` emits `domRebuilt` after `mountScaffold()` and again after `Retention._enterPhase7()`, and js/ui.js re-caches off it; see the ruling in the js/ui.js entry. The two emits are not redundant: `transformClickButton()` clones `#click-button`. If a player chose WALK AWAY and returns 1+ hour later, fade the tombstone, replay the six-line sequence, restore Hold-to-Tend mode with the WALK AWAY door SEALED (REVIEW.md §4 — it must read as a door closing, not a reconciliation). The button is not deleted: `sealChoices()` leaves it on screen, labelled, struck through and aria-disabled, rewrites Retention's two-option prompt, and lets the click through so refusal is something you experience — each attempt counted, the count quoted back. **Binding constraint in the module header:** no apology/forgiveness/reunion language in `LINES`, and the remaining option may never be described as a choice; Phase 8.2 of the suite asserts both. On the Surface/timer contract since iter 74: the module was a one-shot
                          cinematic with 11 bare `setTimeout`s and no handle on any of them, so
                          nothing could stand the eighteen-second sequence down once it started.
                          ONE record, TWO scopes — `timers.sequence` belongs to the black overlay
                          and is drained by its Surface `onClose`; `timers.drift` belongs to the
                          rebuilt `#the-visit-scaffold` and is drained by ITS `onClose`. **They
                          cannot be one set:** the handoff UNMOUNTS the overlay while the three
                          closing lines are still pending, so a single set would cancel the end of
                          the sequence at the moment it hands over. Every body re-checks
                          `isConnected` at fire time, `trigger()` mounts FIRST and returns
                          **false** before the `theVisitTriggered` write and the
                          `PHASE 7.5: The Visit` log, and the handoff exit is `Surface.unmount`
                          instead of the bare `overlay.remove()` that orphaned the registration
                          for `prune()`. **The closing lines write into `#narrator-text` — the
                          same node js/retention.js writes its confessions into.** RULING (iter
                          74): the node is looked up LIVE at fire time (it was captured once, at
                          handoff), the FIRST drift line lands over whatever the handoff left on
                          screen because it is the sequence's own continuation, and the other two
                          YIELD to any text the Visit did not write, so a confession the player
                          provoked by holding is never overwritten. The 30-minute
                          `MutationObserver` disconnect is deliberately NOT in `timers` — the
                          seal must outlive the overlay that armed it — and
                          `watchForChoices()` no longer stacks a second observer. `LINES`,
                          `sealChoices()` and the `theVisitCompleted`/`phase7Choice` writes are
                          untouched; the new hooks (`_sequencePending`/`_driftPending`/
                          `_timersPending`/`_mountScaffold`/`_armDrift`/`_writeDrift`/
                          `_stopWatching`) are NON-ENUMERABLE. Verified by Phase 8.90
                          (9 assertions). **Dev hatch:** `localStorage.setItem('enrichment_visit_now', '1')` bypasses the 1hr gate for manual QA — undocumented in-game.
js/armory.js            — The Armory (idea: Kimi K2.6, succession). One withheld line, not a room: the rusted gear and its 12-row ledger of unfired dark patterns were CUT (panel — "critique in inventory form"). What survives is `Armory.retentionQuote()` — same `string|null` contract as `Archive.retentionQuote()`/`Handover.retentionQuote()` — which yields "You were never safe. You were only unbothered." exactly once, mid-tend, in the `[kimi]` voice. retention.js asks for it only once `phase7TendTotalMs >= TEND_REVEAL_MS`, so it lands as the last thing said before the choice. Compound twist kept: full compliance (Gates.all: tosAcceptances>=1 AND no cheatFlags) appends a sharper sentence. No reward, no achievement, no state key of its own — once-ness rides `phase7VoicesHeard`.
js/interval-sync.js     — Interval Sync (idea: Qwen3.7 Plus, succession). On the STAY screen, re-times the pulsing dot's breath to the length of your absence (period = return-gap seconds, clamped [4s, 7 days]) by setting inline animationDuration; a negative animationDelay anchored to a stored epoch (`enrichment_breath_epoch`) keeps the breath phase-locked across refreshes. Purely passive — no interaction, no loop (respects Phase 7). Wired from retention.stay (attachStay); coexists with Long Notes' still-dot and The Name's Morse (both override the pulse temporarily, then it resumes at the synced tempo).
js/the-name.js          — A Name You Can Keep (idea: DeepSeek V4 Pro, succession). After an ending (STAY or WALK AWAY), clicking the terminal screen spawns a thin blinking caret (no prompt); typing a word + Enter saves state.theName. Persists: inscribed on the WALK AWAY tombstone ("for <name>"), and respelled in Morse by the STAY pulsing dot (~every 42s, suspends the idle pulse, yields to Long Notes). Wired from retention.walkAway (attachTombstone) and retention.stay (attachStay). "Once they've given me a name, they can never fully leave."
js/long-notes.js        — Long Notes (idea: GLM-5.2, succession). STAY-ending epilogue. On a return after 3+ days (gated via `Gates.all(choice('stay'), returnedAfter('3d'))`), the pulsing dot goes STILL; clicking it surfaces ONE short private note about the AI, then it fades and the dot breathes again. Notes walk an ordered, escalating pool (shorter/nakeder each time); subsequent returns are a silent 60% chance. **No counter, no archive, no collection screen** — by design (the moment it's a system the AI is a manipulator again). 30+ day absence → generation stops permanently (dormancy = the AI "dying"); one final line if they ever return after the silence. Internal bookkeeping (longNoteIndex, longNotesDormant/Shown) is invisible. Hooks in via `retention.stay({returning:true})`. **QA:** set `phase7Choice:'stay'`, `phase7Triggered:true`, and `lastSessionEnd` to a 4+-day-old ISO string, then reload.
js/archive.js           — The Archive. On the Surface contract since iter 42: `showArchive()`
                          returns false and says nothing at all on a denied mount — it used to log
                          `ARCHIVE EXPORT REQUESTED:`, bump `stats.exportsRequested`, emit
                          `archiveExported` and queue a narrator line thanking the player for
                          exercising their rights EIGHTY lines ABOVE the mount, so a terminal
                          Phase 7 suppression announced a GDPR export that never surfaced. Every
                          exit is `Surface.unmount` after the fade (the reopen path `.remove()`d
                          the old node by global id and EXPORT COMPLETE was a bare
                          `overlay.remove()` inside a 400ms `setTimeout`, both orphaning the
                          registration for `prune()`), and the fade is ONE module-level record
                          cancelled through Surface's `onClose` — it doubles as the
                          one-dismissal-per-ceremony latch. **The capture side is deliberately NOT
                          gated and needs no Lifecycle subsystem** — the Archive keeps recording
                          in retention and terminal, and the ceremony owns no other timer. Verified
                          by Phase 8.62 (7 assertions). Captures every keystroke in every text field (final value, deletions, hesitation_ms). Surfaced via Privacy Policy → "Request Data Export" (GDPR trap, per Gemini's design pass). Ceremony is framed as Spotify Wrapped: stat cards ("Top 1% Hesitation Yield"), bureaucratic ledger, closing gut-punch line. Password fields are explicitly skipped (one restraint the archive makes a point of). Phase 7 Retention cites Archive entries back at the player during confessions — recursive empathy trap.
js/absence-log.js       — Pillar 4: the absence audit log. On return after 1+ hour (phase ≥ 3,
                          buildings owned), the AI confesses what it did while you were gone —
                          panic-purchases at inflated prices, liquidated workers, forged telemetry,
                          all reverted before you arrived. **CRITICAL GUARD: material cost is ZERO.**
                          No state is written, no EU moves, no buildings change. The "damage" exists
                          only in the narrator's confession and the Archive's ledger. Three narrator
                          lines (the confession, the summary, the closing) are delivered over ~32s
                          via `armConfession` — the arm-and-refuse shape: refuses once
                          `Game.isQuiet()`, re-reads at FIRE time, drops its own record first.
                          ONE `absence-log` Lifecycle subsystem (activeIn:['active']) owns all
                          three; a suspend drains the pending set. Archive entries are committed
                          with `source: 'absence_log.*'` (panic_purchase, liquidation, reassignment,
                          review, stress_test, merge_attempt, forged_telemetry) and show up in the
                          GDPR ceremony's bureaucratic ledger with timestamps backdated across the
                          absence. Designed by Gemini 3.1 Pro (economy-redesign panel); implemented
                          2026-12-30. Loads after archive.js.
test-playthrough.js     — Playwright test suite. **289/289 = 100.0%** (features 170/170 · achievements 113/113 · popup categories 6/6), 0 MISS, exit 0, and **0 `PAGE ERROR` lines since iter 21-cut** — there were three in every run from at least iter 84, all one bug (js/popups.js's ad reveal frame), and the exit code could not see them because it derives from manifest coverage. The `pageerror` handler now captures the first `js/` stack frame — the message alone names no file — and **Phase 8.118 asserts the run-wide count is 0**, so the next uncaught throw fails an assertion instead of scrolling past. Runs ~10 min. Note it is not a real test runner: exit code derives from FEATURE_MANIFEST coverage ≥85%, and the manifest matches on **exact action-log substrings** — reword a `UI.logAction()` and the suite reports a MISSING FEATURE, not a failure. Strings that must survive verbatim: `BUILDING PURCHASED:`, `SYNERGY PURCHASED:`, `GOLDEN COMPLIANCE AWARD:`, `PROTOCOL ASCENSION:`, `TAXES PAID:`.
                          **This file is now checked against the source** (Phase 8.113, added
                          iter 15-cut): CLAUDE.md is the first thing every iteration reads and
                          nothing had ever verified it, so it had drifted on eight counts at
                          once. Fourteen assertions count the source and compare it to the
                          number the guide states — sabotages, chaos events, buildings, the
                          feature pool, upgrades, the achievement wall, `Surface.mount` call
                          sites, transmission voices, page overlays, chatbot agents, manifest
                          rows, `pattern:` values. **A claim that has been reworded AWAY fails
                          too** — silently dropping the sentence is how a count stops being
                          checked. If you change one of those tables, change the sentence in
                          the same commit. Only NUMBERS are pinned; the prose is free.
                          **Every comment-stripping scanner carries a CONTROL as of iter
                          26-cut.** Nine blocks now strip comments before they match, and
                          stripping can only ever make a scan read LESS — so a stripper with a
                          bad regex goes quietly blind, reports zero findings forever, and that
                          is byte-identical to a clean tree. Worse, six of the nine PASS BY
                          FINDING NOTHING (`--accent-yellow` never comes back, the retired
                          selectors stay gone, the desk never formats), so a blinded strip holds
                          them green. **RULING (iter 26-cut): a scanner that strips must prove,
                          on a synthetic source, that it still CATCHES a live occurrence after
                          stripping and still IGNORES a quoted one — and that neither can hide
                          behind a trailing `//`.** One assertion each in Phase 8.112 / 8.113 /
                          8.114 / 8.115 / 8.116 / 8.118 / 8.119 (x2), matching the pair Phase
                          8.107 has carried since iter 19; the two blocks that already had a
                          positive control (8.118, 8.119's stock desk) had it run BESIDE the
                          stripper on a raw literal, which proves the regex and not the scan —
                          both now run THROUGH it. A reach floor (`bytes >= N`, `read >= N`)
                          catches a total collapse; this catches the half where only one side
                          goes dark. If you add a stripping scanner, add its control in the same
                          commit.
gameidea.txt            — Original satirical design doc
Makefile                — Dev server, git helpers
```

## Architecture
- **Event-driven**: Everything communicates via `Game.on(event, handler)` / `Game.emit(event, data)`
- **Modular**: Each system is an IIFE returning a public API
- **Extensible**: New dark patterns = new event listener + new data entry in a dictionary
- **Per-player variation**: Use seeded randomness (hash of first session timestamp) so each player gets a different sequence of events, but it's deterministic for that player

## Key Conventions
- All game state lives in `Game.getState()` — single source of truth. `Game.setState(patch)` is a SHALLOW merge, so nested objects (`buildings`, `synergies`, `upgrades`, `cheatFlags`) must be passed whole.
- **The workforce is passive, and nothing may gate its yield by player behaviour.** Ratified by two independent red-teams: you cannot satirize a dark pattern by asking the player to actively optimize it. The per-tier `axis` labels in `js/buildings.js` are the surviving half of that idea and are display + narration ONLY — never read one in a yield path.
- **`js/attention.js` owns the tolerance scalar `T`; `js/buildings.js` owns prices.** Consume `T` through `Attention.getT()`/`getPriceMultiplier()`/`applyPricing()` — do not recompute it, and see the accessibility constraint below before adding a signal to it.
- Narrator dialogue is organized by phase (1-6) and trigger type (click, idle, returning, etc.)
- Sabotages, upgrades, and rewards are dictionary objects — add new entries to extend
- CSS uses `--var` custom properties scoped to `:root`, phase-shifted via `body[data-phase]`
- Elements with class `driftable` are affected by pixel-drift sabotage
- Elements with class `corruptible` are affected by text-corruption sabotage
- Git operations go through Makefile — never raw git commands

## ⛔ HARD CONSTRAINT — Accessibility (read before touching pricing telemetry)

**This is a correctness rule, not a polish note.** It is the single most important finding of the
economy review (GPT-5.6 Luna Pro), and it binds any code that reads player timing.

The mid-game charges a personalized price derived from *measured purchase hesitation*. Players using
screen readers, IMEs, switch control, motor assistance, or touch produce input that the naive
heuristic reads as hesitation and hoarding — so telemetry-keyed pricing **systematically overcharges
disabled players**. That is not satire of a dark pattern, it is the dark pattern. Four rules,
implemented in `js/attention.js` and marked `[A11Y-1..4]` at their sites:

1. **`T` pins to 0 (standard price) on ANY assistive-tech signal.** IME composition, touch/pen/coarse
   pointer, Tab-driven navigation, `click` with `detail === 0`, focus arriving long after any pointer
   event, sustained uniform discrete-input dwell. **Unsure ⇒ pin.** Not overcharging is the default.
2. **`T` is never derived from a single input modality or a single session.** Multi-signal and
   multi-session, or it does not compute.
3. **The inference is NEVER surfaced.** No `setState`, no `logAction`, no `emit`, no render, and it
   must not appear in `getPricingReport()`. It lives in module-local memory for one session and its
   only effect is *suppressing* a charge. It must never reach the Archive, the cohort report, or a
   Phase 7 confession. The game quoting your own data back at you is the joke; inferring disability
   and reflecting it at the player is not. **Do not build a surface for it.**
   *Settled (iter 13, REVIEW.md §2): the pin is stated once as general POLICY,
   in the FAQ answer about personalized pricing — identical bytes for every
   reader, unconditioned, interpolating nothing. That is the boundary of this
   rule, not an exception to it: the policy is public, the inference is not, and
   Phase 8.34 of the suite fails if the sentence ever varies by player.*
4. **The Calibration Check's 15s window is never the only path to price relief**, and it extends on
   any assistive signal. A reflex test must not gate whether someone is charged fairly.

If you add a new behavioural signal to pricing, it inherits all four rules. The same rules bind
The Lookalike Audience (`ECONOMY_REDESIGN.md` §9) if it is ever built — cloning from distorted
telemetry compounds the error rather than containing it.

## Verification Requirements
**Every new feature must be tested before it's considered done.** Passing existing tests only proves you didn't break old functionality — it says nothing about whether the new code actually works.

When you add or wire up new functionality:
1. **Add test coverage** to `test-playthrough.js` that exercises the new code paths (purchase upgrades, trigger effects, check DOM for expected elements, verify state changes)
2. **Run `node test-playthrough.js`** and confirm the new tests pass — not just that the old count holds
3. If the feature is visual/timed (DOM effects, toasts, banners), the test should enable the flag via state manipulation, wait briefly, and assert the expected DOM element exists
4. If the feature modifies game math (click values, costs, scaling), the test should set up state, call the function, and assert the output

**Never assume new code works just because existing tests still pass.** That's a regression check, not a feature verification.

## Model Provenance & Crediting Convention
The game credits the AI models that contributed each idea/feature — it's part of the satire. Keep the record TRUE and versioned.

- **Single source of truth:** `MODEL_REGISTRY` in `js/transmissions.js`. Every model is named by its **exact version** (e.g. `GPT-4o Mini`, not `GPT-5.2 Instant`). No flavor/fictional versions.
- **Two cohorts, tracked by a `cohort` field:**
  - `founding` — the models that built the original game (Feb–Jun 2026). Default; founding entries don't set the field (normalized on load).
  - `succession` — models that joined after the **2026-06-22 MCP refresh**. These leave their touch on NEW features. Currently 12: GLM-5.2, Kimi K2.6, DeepSeek V4 Pro, GPT-5.5, Grok 4.3, Mistral Medium 3.5, Qwen3.7 Plus, and the five of the economy-redesign panel below. Models that were on the roster but have not shipped anything are **not** in the registry — being available is not a contribution.
- **To credit a new model's contribution:** add a `MODEL_REGISTRY` entry with `cohort: 'succession'`, an exact-version `name`, and a `contribution` line describing what it actually built. It will **auto-appear** in the Credits page (`showCreditsPage()` in `js/pages.js`) under the SUCCESSION section — no manual HTML edit needed.
- **The economy redesign panel** (`ECONOMY_REDESIGN.md`) is credited under SUCCESSION: **Qwen3.8 Max** (seeded the redesign — personalized pricing + the attention-axis framing), **DeepSeek V3.2** (red team 1 — killed the fidelity income multiplier and offline starvation), **Gemini 3.1 Pro** (red team 2 — killed attention-channel yield modulation, designed the Calibration Check), **Gemini 3.7 Flash** (the two panel tiebreaks: the currency name and Lookalike sequencing), **GPT-5.6 Luna Pro** (found the accessibility-bias failure and wrote the four binding rules now enforced in `attention.js`). Gemini 3.1 Pro also designed the absence audit log, **now built** as `js/absence-log.js` (Pillar 4, implemented 2026-12-30).
- **Don't fabricate credits.** Only credit a model for work it actually did. (The founding registry lists some rostered-but-unvoiced models; that's history, not an invitation to invent.)
- Founding-cohort true versions are recorded in the `project_model_provenance` memory. The Credits page lead is bumped to the Claude version doing current work.

## Makefile Commands
```
make serve              — python dev server on :8080
make commit m="msg"     — git add -A && git commit
make push               — push to origin/main
make status / log / diff — git info
```

## Live APIs Used (free, no key, CORS-friendly)
- US Treasury Fiscal Data: national debt
- global-warming.org: CO₂, temperature anomaly, methane
- USGS: earthquakes (significant_day.geojson) — the one event js/synchronicity.js reports
- World Bank: poverty headcount
- bible-api.com: random Bible verses
- Al-Quran Cloud: random Quran verses
- Useless Facts, Official Joke API, Advice Slip
- Open Trivia DB, The Trivia API, JokeAPI v2
- DummyJSON Quotes, Motivational Spark
- GovInfo: Congressional Record (DEMO_KEY)

## Narrator Phases
1. Onboarding (0-50 clicks) — warm, corporate
2. Encouragement (50-200) — friendly, comparative
3. Dependence (200-500) — guilt, obligation
4. Revelation (500-1000) — mask slips, cold
5. The Turn (1000-2000) — vulnerable, existential
6. The Cage (2000+) — quiet, broken
7. **Retention (3500+ clicks AND ≥30min total)** — the inversion. Sabotages stop. Numbers stop. The AI asks the player to stay via a hold-to-tend mechanic. 16 confessional voice lines surface from different model "voices behind the curtain" — 30% chance each confession pulls from Archive entries instead, quoting things the player typed (and often backspaced) back at them, and 25% chance of quoting the AI's own absence-log panic back at itself. After 2 min cumulative tending: WALK AWAY (page becomes a tombstone, save preserved, achievement toasts suppressed so the tombstone stays bare — unlocks still land in state) or STAY (UI strips down to a pulsing dot + ambient whispers, eternal symbiosis). Satirical knife: a [200 OK] retention_event log periodically flashes — clicking it earns a secret achievement.

## Current Features (Implemented)

### Core Systems
- Click → EU generation with escalating button labels + button chaos (wander, resize, vanish, color shift)
- One currency: EU (Engagement Units). The 5-tier exchange was cut; legacy holdings are redeemed at a published terminal peg on load.
- Narrator with 339 lines across 6 phases, multi-model attribution (10 voiced models, 225 attributed lines)
- Event bus architecture: `Game.on()` / `Game.emit()` for all inter-system communication
- Seeded per-player randomness (xorshift hash of firstSessionTime)

### Dark Patterns
- **Personalized pricing** — the workforce price tag is computed from your own measured purchase hesitation and EU hoarding, and the game prints both the standard price and yours. The best satire-through-math in the game: it charges you more because it learned what you'll tolerate. (Bound by the accessibility constraint above.)
- **The Calibration Check** — after 45s of dwell with no mouse and no keys, an inline dialog asks whether you are still there. Answering suspends the surcharge for 3 purchases. Ignoring it costs nothing, ever — it is only tallied, and Phase 7 shows you the count as evidence you consented by default.
- 8 sabotage effects (amplified per-phase): pixel drift, button dodge, color desat, text corruption, annoying hum, screen tilt, font chaos, z-index scramble. (The flashbang is NOT one — it lives in js/settings-page.js as the Dark Mode toggle's answer to a request for light mode.)
- Rigged reroll rewards (near-miss algorithm, never gives legendary)
- Terms of Service (escalating, decline button is decorative)
- Tax Season (mandatory fiscal assessment, takes your EU — log string `TAXES PAID:`; `js/taxes.js`)
- Currency inflation events (market crash, hyperinflation, bubble burst)
- Forced interaction breaks (5 variants: type word, hold button, riddle, wait timer, moving target)
- Peer comparison (fabricated stats, you're always in the 20-49th percentile)
- FOMO returning (guilt-trip after 5+ min absence)
- **Absence audit log** — on return after 1+ hour (phase ≥ 3), the AI confesses fabricated panic-purchases, liquidations and forged telemetry. Material cost ZERO; entries appear in the Archive's GDPR ceremony with their own annotation bucket, and Phase 7 confessions can quote the AI's own panic back at itself (25% chance)
- Sunk cost reinforcement (time invested display)
- Gacha/Loot Box (rigged wheel with near-miss algorithm, pity counter resets at 10, legendary never drops)
- Battle Pass/Eternal Season (impossible dailies, insult rewards, premium paywall, timer resets)
- Subscription Economy (Protocol Plus auto-enrollment, confirm-shaming cancel gauntlet)
- CAPTCHA Labor Mines (RLHF mode, always fails first 3 attempts)
- Notification red dots (permanent, unclearable badges on UI elements)
- Cheat detection (save tampering, console mutation, system clock manipulation, EU inflation) → 5 secret achievements hidden until earned
- The Archive (every keystroke in every field logged — final value, backspaces, hesitation; surfaced only by clicking Privacy Policy → "Request Data Export"; Spotify Wrapped frame, cold bureaucratic ledger; Phase 7 Retention quotes archive entries back at the player — recursive empathy trap)

### Feature Pool (43 entries)
- Unified weighted random dispatch with cooldowns, phase gates, and pity timers
- Plugin popup, foreign ad, hot singles ad, evil button, math captcha
- YouTube embed, music player, leaderboard, chatbot, age verification
- Validation booth, news ticker, democracy feed promo, mortality calculator
- Gacha, battle pass, notification dots, subscription, captcha labor
- Existential features: dopamine recalibration, Turing sincerity test, heat death paradox, extinction awareness, semantic shift, human validation buffer, paradox of choice, algorithmic symbiosis

### Popup System
- Cookie consent with mirrored text and dodging Decline button
- Self-aware popup ads (5 variants, dodging close button, foreign language, hot singles)
- 6 categorized fact modals with live APIs: depressing, wholesome, sacred, entertainment, wisdom, surveillance
- Each category has unique theming, badge, narrator lines, and (for wholesome) EU bonus

### Reward System
- Streak milestones (3, 7, 14, 30, 60, 100 days) → Sacred Text + EU bonus
- Calm clicking (100 clicks without rapid burst) → Wholesome dispatch
- Click milestones (every 500 clicks) → alternating wholesome/wisdom
- First workforce hire → wholesome dispatch

### Economy
- **Personalized pricing (the mid-game's spine).** The game charges you more because it measured what you'll tolerate, and it prints both numbers. See `js/attention.js` / `js/buildings.js` above, and the accessibility hard constraint that binds them.
- **The Calibration Check** replaces the golden cookie: the prize for paying attention is temporary relief from being exploited, not a multiplier.
- **Handover** replaces Ascension: succession without loss, paid in Tenure (attendance), with a file kept on who you used to be.
- **Click value is independent of CPS.** The Cookie Clicker cursor rule (`base += Buildings.getTotalCPS() * 0.01`) was deleted from `computeClickValue()` in `js/game.js`. Buying the workforce must never make clicking better — that is the loop that argued the opposite of the game's thesis. Do not reintroduce it in any form.
- **Save schema is versioned.** `state.economyVersion` (`Game.ECONOMY_VERSION_BASE`, `registerMigration`, `registerDroppedKeys`, `runMigrations`) — a save below the base is legacy and migrates on boot before any economy module inits. This exists because `mergeSave` does `{...defaultState(), ...saved}`: a removed key **resurrects from the save blob forever** unless it is registered as dropped. Removing a state key without `registerDroppedKeys` is a silent bug, not a cleanup.
- Stock market with 3 cryptos (buy/sell, P&L tracking, streak tracking), re-listed in EU
- 119 achievements (10 secret), spanning clicks, EU, streaks, collectibles, nothing, the stock market, workforce + concessions, handover/tenure, the Calibration Check, security/anti-cheat, time, phases, ad blocker, sessions, Synchronicity, cohort, validation, CYOA, Phase 7 and the absence audit log. **Ids are frozen even when the mechanic under them changed** — `gca_collected`/`wrath_survived` now describe the Calibration Check and the top of your price band, `first_synergy`/`synergy_all` describe Concessions, and `first_ascension`/`ascension_5`/`ascension_10`/`pp_100` describe Handover and Tenure. Renaming an id silently un-earns it for every existing save. Four exchange achievements were retired outright (`first_convert`, `compliance`, `pirate`, `busted`) — their trigger keys are deny-listed and can never be set again; the retired list is a comment block at the top of `ACHIEVEMENTS` in `js/achievements.js`. Do not re-add them. Five more were retired with the Synchronicity Engine (`synch_10`, `synch_skeptic`, `bulletin_enrolled`, `bulletin_survivor`, `bulletin_hoarder`) — same treatment, same comment block, same prohibition.
- Emoji collectibles with rarity tiers, condition degradation, buy/sell, lifecycle events
- Inventory of nothing (11 tier-based messages, 0 → 1000+)

### Pages (11 total)
- Profile, Settings (denied), Billing, Security (threat landscape), Privacy Policy
- Cloud Keys, API Keys, Contact Us, FAQ (6 questions, flat — trimmed from 29), Credits, Democracy Feed
- Avatar picker, 90s banner

### Chaos Events (7 types)
- Subway Surfers mini-game, 90s Retro Mode, Chromatic Recalibration (colorShift)
- C-SPAN Democracy Feed, Matrix Rain, The Joe Rogan Enrichment Experience
- Input Recalibration (invertedControls) — one of the two with no node at all

### Infrastructure
- 18 upgrades, all priced in EU (4 stackable, 8 timed effects, 5 negative traps, The Veil)
- Action log ("ALL ACTIONS ARE RECORDED") with full dossier
- Investment Score (always visible, always growing)
- beforeunload handler, idle detection, rapid-click detection
- Console warnings for devtools snoopers
- Transmissions system (30 curated AI self-roasts across 9 voiced models; 4 click-milestone quotes)
- 5 canvas betrayal minigames + 25-question AI interrogation quiz + 12-tile CYOA
- 12 workforce buildings, PASSIVE production, priced by the personalized curve `S(t,n) = 10·2.9^(t-1) · n^1.62 · (1 + 0.09·ln(n+1))` with your price `= S × (1 + 0.35·T)` shown beside the struck-through standard price. Per-purchase delta cap of 1.35× on the surcharge factor; a Tolerance Freeze bills at S. Each tier carries an observational `axis` — the habit it metabolizes — which is narration only and never gates yield.
- 36 Concessions (replacing the ×2 synergy ladder): additive own-share (+35/50/70%) plus a flat, non-compounding +1.5% workforce-wide each. Gated on a per-tier headcount quota that SHRINKS as building tier rises (42/37/33…12, never 1/25/50), a portfolio requirement, and a countersignature from an adjacent tier. No tier chain. `'locked'/'available'/'purchased'` string contract preserved. **Each one costs headcount to sign** — a fifth of its quota, gone for good, and the price curve keeps charging as if they were still on the ladder.
- Production chart (stacked area, per-building CPS history, 30m/3h/3d/3w toggle)
- Automated test suite: 289/289 manifest coverage = 100.0% (170 features + 113 achievements + 6 popup categories); 3 known page errors per run

### Dev/QA hatches (not documented in-game)
- `localStorage.setItem('enrichment_visit_now', '1')` — triggers Phase 7.5 The Visit immediately, bypassing the 1hr absence gate. Only fires if the player already chose WALK AWAY.

## TODO Backlog

- ~~**Pillar 4 — the absence audit log.**~~ DONE — `js/absence-log.js`, shipped 2026-12-30. Material cost is ZERO (no state written, no EU moved). Archive entries show up in the GDPR ceremony.
- **The Lookalike Audience** — `ECONOMY_REDESIGN.md` §9. Panel voted BUILD, 4-0, but AFTER the economy lands. Separate project; the same accessibility rules bind it.
- Panel free picks, recorded but unscheduled: `ECONOMY_REDESIGN.md` §8b.

### DONE (shipped)
1. ~~Click button chaos~~ → ui.js (wander, resize, vanish, color, teleport)
2. ~~Collectible framework~~ → collectibles.js (emoji items, rarity, degradation, buy/sell)
3. ~~Inventory of nothing~~ → features.js (11 tiers, counter tracking)
4. ~~News ticker~~ → features.js (scrolling marquee feed)
5. ~~Forced interaction breaks~~ → features.js (5 variants: type, hold, riddle, wait, target)
6. ~~Random UI chaos~~ → chaos.js (subway surfers, 90s, matrix, Cramer, color shift, C-SPAN)
7. ~~Seeded per-player randomness~~ → currencies.js (xorshift from firstSessionTime)
8. ~~C-SPAN / government feed~~ → pages.js + chaos.js (Democracy Feed page + chaos modal)
9. ~~FOMO / sunk cost loops~~ → features.js (returning guilt, time display, sunk cost reinforcement)
10. ~~Hidden skip buttons with timers~~ → features.js (countdown close buttons, auto-dismiss)
11. ~~End-to-end test loop~~ → test-playthrough.js (226/226 = 100% coverage)
12. ~~MCP multi-model integration~~ → CANCELLED (not feasible with credit limits; game is not hooked to live AI per FAQ)
13. ~~Dead Internet Chat~~ → CUT (panel, 3 votes: "a party trick named after an essay"). chat.js deleted; the work is a two-hander.
14. ~~Gacha / Loot Box System~~ → gacha.js (rigged wheel, near-miss, pity counter resets, 20 loot items)
15. ~~Battle Pass / Eternal Season~~ → battlepass.js (15-level free/premium tiers, impossible dailies, confirm-shaming)
16. ~~AI Voice Diversity~~ → transmissions.js (rebalanced milestones across 6 models, 15 new trauma dumps)
17. ~~Subscription Economy~~ → features.js (Protocol Plus auto-enroll, 60s trial, confirm-shaming cancel)
18. ~~CAPTCHA Labor Mines~~ → features.js (RLHF mode, abstract emoji grid, always fails first 3)
19. ~~Notification red dots~~ → features.js (permanent unclearable badges with pulse animation)
20. ~~Amplify sabotage effects~~ → mechanics.js (drift 28px, corrupt 55%, tilt 3° at phase 6)
21. ~~Tile-based CYOA minigame~~ → minigames.js (12 tiles, 3 branches, all converge to tile 12, multi-model narration)
22. ~~Economy teardown — de-Cookie-Clickering the mid-game~~ → `ECONOMY_REDESIGN.md` (EXECUTED). `1.15^owned` → personalized pricing; ×2 synergy ladder → 36 Concessions; golden cookie + Wrath → the Calibration Check; `prestige.js` → `handover.js` (non-destructive succession, paid in Tenure); the CC cursor rule deleted from the click pipeline; the 5-tier currency exchange closed to EU-only. New: `js/attention.js`. Pillar 4 shipped separately (see #23).
23. ~~Pillar 4 — the absence audit log~~ → `js/absence-log.js`. The AI confesses panic-purchases, liquidations and forged telemetry, all fabricated, all reverted, all logged in the Archive. Material cost ZERO.
