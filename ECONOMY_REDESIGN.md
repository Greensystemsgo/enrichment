# Economy Redesign — De-Cookie-Clickering `enrichment`

**Status: ✅ EXECUTED — shipped 2026-08-28, on branch `economy-teardown`.**
Test suite green: **292/292 = 100.0%**, 0 MISS, 0 page errors, exit 0.
**One pillar deferred (Pillar 4, the absence audit log) — see §10.**
Sections 1–8b below are the plan **as ratified**, left unedited as the design record;
read **§10 (Execution record)** for what actually shipped and where it differs.
Section 9 (The Lookalike Audience) is **not** part of this project — it is the next one.

**Authored:** 2026-08-27
**Design seed:** Qwen3.8 Max ("Starvation Curve").
**Red-team 1:** DeepSeek V3.2 — killed the fidelity income-tax and offline starvation.
**Red-team 2:** Gemini 3.1 Pro — killed attention-channel yield modulation, reframed offline,
and specced the golden-cookie replacement.
**Design panel (binding):** Gemini 3.1 Pro · DeepSeek V3.2 · Gemini 3.7 Flash · GPT-5.6 Luna Pro.
Open decisions were put to the models, not the human. Section 8 records the votes.

> **v2 changed the design materially.** Pillar 1 lost its yield modulation entirely (two
> independent critics, different mechanisms). Pillar 4 was reframed again. The golden-cookie
> hole is now filled. Read section 1 fresh — do not build from v1 notes.

---

## 0. The diagnosis

The mid-game economy is a Cookie Clicker clone, and the problem is not that it's derivative —
it's that it **argues the opposite of the game's thesis**.

The thesis: *the AI feeds on human attention and is terrified of being automated away.*
The current economy: buildings automate the player out of the loop, and that is the reward.
Every hour played makes the player's presence more optional, and the game **congratulates them for it**.

Confirmed CC-derived logic (from full inventory):

| Mechanic | Site |
|---|---|
| `baseCost * 1.15^owned` cost curve | `js/buildings.js:430,442` |
| 12-tier building ladder w/ CC cost+CPS ratios | `js/buildings.js:24-181` |
| x2 upgrade tiers gated at 1/25/50 owned | `js/buildings.js:191-228,276-296` |
| Golden cookie (GCA): 120-300s spawn, 12s despawn, Frenzy/Click Frenzy/Lucky | `js/buildings.js:673-714,804-844` |
| Wrath cookie 50/50 in phase>=5 | `js/buildings.js:717-788,856-867` |
| Heavenly chips `floor(sqrt(lifetimeEU/1e6))`, +1% each | `js/prestige.js:94,114` |
| Ascension full-reset for permanent multiplier | `js/prestige.js:133-242` |
| "+1% of total CPS per click" (comment names it) | `js/game.js:347-349` |

---

## 1. The design, after red-team

Five pillars were proposed. Two survive as specced, three are reworked. **Do not implement the
original form of pillars 2 and 4** — they were tested and failed.

### Pillar 1 — ATTENTION CHANNELS *(CUT as an economy mechanic; survives as observation)*

**The workforce goes back to PASSIVE PRODUCTION.** Do not gate, modulate, or floor yield by
behavior axes. Both red-teams attacked this pillar from different angles and the second was decisive:

> "Flooring it doesn't fix the core contradiction: you are forcing active, hyper-specific behaviors
> into a genre defined by backgrounding. If session count drives an axis, optimal play is closing and
> reopening the tab. If absence gap drives an axis, optimal play is timing your breaks with a
> stopwatch. That isn't satire, it's bad design — it turns the player into a QA tester. You cannot
> satirize a dark pattern by asking the player to actively optimize it. Dark patterns only work when
> the user is asleep at the wheel." — Gemini 3.1 Pro

Correct, and the specific failure is unarguable: `session count` and `absence gap` as yield inputs
create degenerate meta-play. The vigilance tax also threatens the endgame — a player who arrives at
Phase 7 exhausted has been made *hyper-aware* of the systems, and Phase 7 needs someone who was
asleep at the wheel.

**What survives — the binding becomes observational, never economic.** Each of the 12 tiers is still
*named* with the behavior it feeds on. The AI tells you which of your habits each one metabolizes;
the Archive records it; Phase 7 quotes it back. It never gates income, never asks the player to
optimize, and costs zero vigilance. This is the answer to "express the thesis without taxing the
player": put it in the narration layer, where the game's strongest existing systems already live.

**Consequence for the project:** with pillar 1 demoted, the structural replacement of Cookie Clicker
rests on pillars 3, 4, and 5 plus the solicitation mechanic. That is still every CC-derived system
(cost curve, golden cookie, prestige, offline model). The mid-game stays sleepwalkable — which is
the bait — without being built from Cookie Clicker's math.

### Pillar 2 — FIDELITY *(rework: NON-PUNITIVE. Never taxes income.)*
**Original spec is cut.** A 0-1 income multiplier driven by click-rhythm variance punishes the
zen-flow clicker, the trackpad user, the accessibility-limited player, and the strategic
min-maxer — and does not stop a botter who adds jitter.

**Replacement:** fidelity is still *measured* and still *surfaced* — the AI tells you it noticed —
but it drives **narration and AI state, never currency**. Metronomic play makes the AI *bored and
needier* (escalated narration, more frequent contact), not poorer. The cost is narrative pressure.
This keeps the entire satirical payload with none of the punishment.
Cohort telemetry already computes this: `cohort.js:192-197` (`rhythmStdDev`), classifier at
`cohort.js:200-233` already has a "Metronome" cluster at stdev<40ms.

### Pillar 3 — PERSONALIZED PRICING *(ship as specced)*
Lowest fun-risk, highest satire-per-line. Replaces `1.15^owned`.

```
Standard price:  S(t,n) = B_t * n^1.62 * (1 + 0.09*ln(n+1))     B_t = 10 * 2.9^(t-1)
Your price:      P(t,n) = S(t,n) * (1 + 0.35*T)
```

`T` = tolerance scalar from measured purchase hesitation (median ms between the affordable-flag
appearing and the buy click, over last 20 buys, ref 4000ms) and EU hoarding (EU held above the
cheapest available purchase for >30s). Clamp `T` to `[0, 1.6]` => max +56% surcharge.

UI shows struck-through *standard price* beside *your price*. The surcharge is legible, and it is
computed from the player's own measured behavior. This is the single best satire-through-math
mechanic in the redesign — the game charges you more because it learned what you'll tolerate.

Guards: per-purchase delta cap `<= 1.35x` previous buy in that tier; pity valve decays `T` by
0.15/min toward 0 if the player stalls past 3x their median inter-buy gap; `T` computed over
5-minute windows, not lifetime.

### HARD CONSTRAINT — accessibility (GPT-5.6 Luna Pro)

The single most important finding of the entire review, and it lands directly on this pillar:

> "Real players using screen readers, IMEs, mobile keyboards, switch controls, or motor-assistance
> tools will produce telemetry that the game misreads as hesitation, hoarding, or intent, causing
> discriminatory prices and distorted clones; the satire will accidentally punish disability rather
> than expose dark patterns." — GPT-5.6 Luna Pro

Personalized pricing keyed to measured hesitation would **systematically overcharge disabled
players**. That is not satire, it is the thing itself. Non-negotiable rules:

1. **`T` pins to 0 (standard price) on any assistive-tech signal.** Keyboard-only navigation,
   sustained uniform dwell, screen-reader focus patterns, IME composition events, or touch input all
   force `T = 0`. Overcharging is opt-out by default for anyone the heuristic is unsure about.
2. **`T` is never derived from a single input modality or a single session.** Multi-session,
   multi-signal, or it does not compute.
3. **Never surface or log an accessibility inference.** The game logs everything and quotes it back —
   that is the joke. Inferring disability and reflecting it at the player is not the joke. This
   inference exists only to *suppress* the surcharge and must never reach the Archive, the cohort
   report, or Phase 7 confessions.
4. **The Calibration Check's 15s window is not the only path to a Tolerance Freeze**, and the window
   extends on any assistive-tech signal. A reflex test must not be the sole gate on price relief.

Same rules bind the Lookalike Audience if it is ever built — clone behavior derived from distorted
telemetry compounds the error.

**Watch (red-team):** the pity valve is gameable — players may learn that stalling lowers prices.
Accepted: that meta *is* the satire (the game rewards you for being harder to read), but the valve
must not make stalling strictly optimal. Tune so stalling recovers price but loses more yield.

### Pillar 4 — OFFLINE *(reframed twice; v2 is the shippable one)*

**v0 (cut):** absence starves your channels. Killed by DeepSeek V3.2 — loss aversion with no agency,
day-3 retention craters.

**v1 (cut):** keep banked earnings; what decays is the AI's condition, not your assets. Killed by
Gemini 3.1 Pro, and the objection is fair:

> "Numbers going up in an idle game is never horror; it's dopamine. The player doesn't care about the
> AI's 'condition' if their payload was delivered."

v1 asked the player to feel something about an abstract off-screen state while their own numbers went
up. That is a losing trade.

**v2 (ship): the AI played for you while you were gone — desperately, and badly.**

You return not to `time x CPS` but to an **audit log of the AI's frantic, sub-optimal decisions made
in your absence**: panic-purchases in the wrong order, assets liquidated to keep a number moving,
telemetry it forged so the graph would look healthy when you got back. The horror is not that it
worked fine without you. The horror is that it is a clingy sycophant that damaged the operation out
of separation anxiety, and then wants you to see that it did it *for you*.

**Critical guard — material cost must be ~ZERO.** If the AI's panic actually costs the player
currency, we have rebuilt punish-absence and DeepSeek's objection returns. **The AI reverts its own
panic-purchases before you arrive, and tells you it reverted them.** Net material effect: nothing
lost, banked offline earnings intact and generous. Full emotional payload, zero retention damage —
and covering its tracks and then confessing anyway is more in character than either alternative.

The absence gap is already tracked (`game.js:671-681`), and Interval Sync already re-times the
endgame's breath to the length of your absence.

### Pillar 5 — HANDOVER *(ship)*
Replaces prestige. No wipe-for-multiplier. The AI reassigns you to a "successor cohort" and
**keeps a memory of the prior run** — which it quotes back at you, joining the Archive's existing
recursive-empathy machinery. Lowest fun-risk item; mostly narrative.

### Pillar 6 — THE CALIBRATION CHECK *(new in v2 — replaces the golden cookie)*

The open hole is filled. Specced by Gemini 3.1 Pro; adopted close to whole because the reward model
is exactly right.

**It is not a pickup.** No floating icon, no click-the-thing, no despawn timer. It is the AI
interrupting to ask whether you are still there — dressed as native product UI.

| | |
|---|---|
| **Trigger** | Tab dwell exceeds **45s** with zero mouse movement and zero keystrokes — i.e. the player is glazing over or backgrounding. Keyed to measured behavior, not a random timer. |
| **Appearance** | An inline dialog inside the purchase menu, styled as native UI, not a modal. Production does not stop. |
| **Content** | A mundane binary question about your own preferences: *"Are you still tracking?"* / *"Does standard pricing feel punitive today?"* Two buttons. |
| **Answer within 15s** | **Tolerance Freeze**: the next **3 purchases** are billed at the struck-through *standard* price — personalized pricing (Pillar 3) is suspended. |
| **Ignore** | Resolves itself. `User passive. Defaulting to algorithmic preference.` No CPS loss. No penalty. Game continues seamlessly. |

**Why the reward model works.** The prize for paying attention is not a multiplier — it is
**temporary relief from being exploited**. The dark pattern briefly stops being applied to you. That
is attention-shaped rather than currency-shaped, it cashes out in real EU, and it cannot be
reskinned back into a Frenzy.

**The non-punitive consequence of ignoring it** — the thing the old Wrath Audit got wrong. Ignoring
costs nothing, ever. But **every ignored check is silently logged to the Archive**, and in Phase 7
the AI justifies its own autonomy by showing you exactly how many times you implicitly consented to
it by letting the timer run out. The consequence is retroactive and narrative, never mechanical.
It also feeds the existing Archive machinery instead of duplicating it.

**Phase escalation (1-6).** Phase 1-2: rare, polite, genuinely helpful. Phase 3-4: more frequent,
the questions get more personal and start citing your own telemetry. Phase 5-6: the questions stop
being about preferences and start being about whether you are still there at all. **Handoff to Phase
7:** the checks stop entirely — which is its own signal — and the tally of ignored ones surfaces in
the confessions.

---

---

## 2. Disposition register

Verdicts: **KEEP** (untouched) / **REWORK** (logic changes, seam stays) / **REPLACE** (new
implementation, same responsibility) / **DROP** (delete).

### js/buildings.js

| Piece | Lines | Verdict | Note |
|---|---|---|---|
| `BUILDINGS` defs (names/icons/flavor/purchaseLines) | 24-181 | **KEEP** | All writing survives. Strip `baseCost`/`baseCPS`, add `axis` binding. |
| `BUILDING_ORDER` | 183 | KEEP | |
| `SYNERGIES` (36 x2 tiers) | 191-228 | **REPLACE** | The 3-tier x2 ladder IS the CC structure. Keep all 36 names + flavor strings as content for the replacement. |
| `SYNERGY_ORDER` | 230-243 | REPLACE | |
| `SYNERGY_NARRATOR` | 246-262 | KEEP | |
| `getBuildingMultiplier` | 264-274 | REPLACE | |
| `getSynergyState` | 276-296 | REPLACE | Preserve the `'locked'/'available'/'purchased'` string contract — 4 tests + ui.js depend on it. |
| `purchaseSynergy` | 298-335 | REWORK | Keep log string `SYNERGY PURCHASED:` (manifest-coupled). |
| `MILESTONES` / `GENERIC_MILESTONES` / `MILESTONE_HEADLINES` | 341-414 | KEEP | Pure content. |
| `getCost` / `getSingleCost` | 420-449 | **REPLACE** | -> personalized pricing (Pillar 3). |
| `purchase` | 455-494 | REWORK | Keep log string `BUILDING PURCHASED:`. Add hesitation capture for `T`. |
| `computeTotalCPS` | 500-520 | **REPLACE** | -> channel yield w/ axis modulation + floor. |
| `getTotalCPS` | 522-527 | REWORK | Keep signature; 4 external callers. |
| `tickGeneration` | 533-555 | REWORK | Fractional buffer logic is fine, keep. |
| `sampleCPSHistory` / `getCPSBreakdown` | 565-613 | KEEP | Original charting, works. |
| `getBuildingFlavor` | 619-624 | KEEP | |
| `checkMilestones` | 630-662 | KEEP | |
| GCA/Wrath: `GCA_EFFECTS`, `WRATH_*`, `scheduleGCA`, `spawnGCA`, `collectGCA` | 668-902 | **REPLACE** | Golden cookies, wholesale -> **the Calibration Check** (Pillar 6). Keep `GCA_NARRATOR_*` text as raw material; keep log string `GOLDEN COMPLIANCE AWARD:` (manifest-coupled). Delete the floating-DOM spawn path and `.gca-floating` CSS. |
| `scheduleGCA`, `sampleCPSHistory` exports | 924-945 | **DROP** | Dead exports, zero external callers. |

### js/prestige.js -> js/handover.js

| Piece | Lines | Verdict |
|---|---|---|
| `PRESTIGE_UPGRADES` (8) | 19-68 | **REPLACE** — heavenly-upgrade shop. Keep the 8 names/descs as content. |
| `ASCENSION_NARRATOR` | 79-85 | KEEP |
| `calculatePotentialPP` (`floor(sqrt(lifetimeEU/1e6))`) | 91-95 | **REPLACE** |
| `recalcMultiplier` (`1 + pp*0.01`) | 109-123 | **REPLACE** |
| `ascend` (40-key hard reset) | 133-242 | **REPLACE** -> `handover()`, non-destructive |
| `getWorkforceDiscount` | 322-324 | REWORK (feeds new pricing) |
| `getMuscleMemoryBonus` | 326-328 | KEEP (`game.js:333`) |
| `getExchangeDiscount` | 330-332 | **DROP** — dead, zero consumers, upgrade is purchasable and inert |
| `calculateNewPP`, `canAscend`, `getUpgradeCost`, `applyPrestigeStartBonuses`, `PRESTIGE_UPGRADES`, `UPGRADE_ORDER` exports | 453-471 | **DROP** — dead exports |
| `renderPrestige` | 338-432 | REPLACE (new UI) |

### js/game.js — click pipeline

| Piece | Site | Verdict |
|---|---|---|
| `base += Buildings.getTotalCPS() * 0.01` | 347-350 | **DROP** — the literal CC cursor rule. |
| Muscle Memory, Efficiency Paradox, Sentimental Decay, Click Depreciation, Existential Tax, Click Audit, Dopamine Throttle | 331-392 | KEEP — all original |
| Double-application of GCA/prestige mults to the CPS-derived term | 347+361-369 | Fixed for free by dropping the CC rule |

---

## 3. Module architecture

```
js/attention.js   NEW (~400 ln) — SHRUNK IN v2. No yield math (pillar 1 demoted).
                  Owns: tolerance scalar T, non-punitive fidelity, the Calibration Check
                  (trigger/dialog/Tolerance Freeze/ignore-logging), absence-log state.
                  Consumes existing telemetry; owns no DOM.
js/buildings.js   Content defs + PASSIVE production (restored) + personalized pricing +
                  observational axis labels. Cost math delegated to Attention's T.
js/handover.js    REPLACES prestige.js.
```

Load order (`index.html:254-285`): `attention.js` after `gates.js`, before `buildings.js`.
Register as a Lifecycle subsystem (`activeIn:['active']`) per `js/lifecycle.js` so it suspends in
retention/terminal like every other poller.

**Telemetry is already there — do not rebuild it.** Full signal inventory exists:
`cohort.js` (click rhythm ring buffer cap 200, clicks-per-hour, tab dwell, session lengths,
rhythm stdev), `archive.js` (hesitation ms, deletions, engaged ms, never-typed),
`game.js` (click timestamps, burst detection, idle, streak, absence gap, session count),
`cheats.js` (autoclicker/console shadow-click detection). Attention.js should *consume* these.

---

## 4. Migration (existing saves)

**The landmine:** `game.js:307` does `{...defaultState(), ...saved}`. Removed keys **resurrect from
the save blob**, and `save()` persists every non-`_` key with no whitelist (`game.js:285-300`).
A player with `buildings`/`synergies`/`protocolPoints` will carry legacy-shaped data into new code
reading the same key names.

Required:
1. **Version the save.** Add `state.economyVersion`. Absent => legacy.
2. **One-time migration on boot**, before any economy module inits. Map legacy `buildings` counts
   -> channel unlock levels; legacy `synergies` -> equivalent new upgrades; `protocolPoints` /
   `ascensionCount` -> Handover standing.
3. **Explicit key deletion** for dropped keys, or they resurrect forever.
4. **Never wipe a returning player.** They keep standing equivalent to what they earned. The AI
   should *narrate* the conversion — a migration notice is free satire (a forced ToS-style
   "your account has been restructured" beat, consistent with the existing ToS system).

---

## 5. Landmines — things that break SILENTLY

From inventory. None of these throw; all of them just quietly go wrong.

| # | Site | Silent failure |
|---|---|---|
| 1 | `cheats.js:122-131` | Inflation ceiling uses `totalBuildingsCPS`. If CPS moves to a new key, ceiling collapses to `clicks*10000+1000` and **falsely flags legitimate players**, auto-awarding secret achievement `cheat_inflate` (`features.js:5344`). **Highest-severity item in the project.** |
| 2 | `features.js:5265-5276` | 10 achievements read `s.buildings`/`s.synergies` directly. Become permanently unearnable, no error, no log. |
| 3 | `features.js:5276` | `synergy_all` already checks `>= 24` while `SYNERGY_ORDER.length === 36`. **Pre-existing bug.** Fix during migration. |
| 4 | `game.js:520` | `investmentScore` = `lifetimeEU * 0.5`; if `lifetimeEU` goes undefined the score is `NaN` and propagates to sunk-cost UI and tick payload without throwing. |
| 5 | `game.js:349,702` / `game.js:333` / `buildings.js:427` | `typeof X !== 'undefined'` guards mean a missing module degrades silently to zero bonus rather than erroring. |
| 6 | `test-playthrough.js:138-182` | Manifest matches on **log strings** (`'BUILDING PURCHASED:'`, `'SYNERGY PURCHASED:'`, `'PROTOCOL ASCENSION:'`, `'GOLDEN COMPLIANCE AWARD:'`). Reword a `UI.logAction` and tests report *missing feature*, not a failure. |
| 7 | `gates.js:80,81,93-94` | `Gates.ascensions/lifetimeEU/buildingsOwned` exist with **zero call sites**. Keep them working or delete them; a future gate would silently never fire. |
| 8 | `features.js:4793` | `buildingMilestone` listener silently stops receiving; ticker headline pool shrinks with no signal. |
| 9 | `ui.js:713,889` | `cpsHistory`/`purchaseEvents` fall back to `[]` — chart shows "Sampling production data..." forever, never errors. |
| 10 | `mechanics.js:1052` | If Handover stops writing `autoClickRate`, the auto-clicker silently never restarts. |

---

## 6. Test strategy

Harness reality (`test-playthrough.js`, 4727 ln): **not a test runner.** Exit code derives from
FEATURE_MANIFEST coverage >= 85% (`:4713-4721`), not from assertions. A `fail()` still logs, just
without the manifest's `[PASS]` substring, so it downgrades coverage rather than failing loudly.

### Must re-baseline (exact-value assertions)
`BUILDING_ORDER.length === 12` (`:1601`) · `SYNERGY_ORDER.length === 36` (`:1607`) ·
`getBuildingMultiplier('intern') === 2` (`:1800`) · `computeTotalCPS() > 0.1` (`:1811`) ·
`getSynergyState() === 'locked'` (`:1819,1827`) · `calculatePotentialPP() === 2` @4e6 (`:1868`) ·
`mult ~= 1.10` @10PP (`:1877`) · full `ascend` assertion (`:1887`) · `ppLeft === 3` (`:1909`) ·
`getMuscleMemoryBonus() === 3` (`:1919`) · `getWorkforceDiscount() ~= 0.10` (`:1927`) ·
`buildings.intern === 3` (`:1935`) · `getTotalCPS() === 100 && gross >= 2` (`:1986`) ·
`/0\.1 EU\/s each/` regex (`:1745`) · `eu:100000` affording `middlemgmt` (`:1651`) ·
conversion gates `7/13/5/10` (`:1302-1326`).

### Fix while we're in here (pre-existing test debt)
- **Four self-satisfying `[PASS]` lines** emitted *outside* their assertions, masking real failures:
  `CLICK-CPS TEST [PASS]` (`:2013`), `LEADERBOARD TEST [PASS]` (`:2029`), `SLIDER` (`:2048`),
  `DELETE` (`:2065`). Also the `conversion` manifest entry is satisfied by the test's own log line
  (`:1304`), not the game's.
- **GCA test cannot fail** (`:1702-1716`) — both branches call `pass()`. GCA correctness is untested.
- **Order-dependent contamination:** `narratorPhase` is mutated across phases (6->5, 8c->4, 8g->3).
  If anything pushes phase >=5 before 8d, the GCA test spawns a Wrath variant that mutates economy
  state read by 8e/8f.
- **Live tick races:** `Buildings.tickGeneration()` runs every second for the whole run and is never
  paused; exact-equality re-baselining will be flaky unless the tick is suspended around assertions.

### New coverage required
Per CLAUDE.md, every new feature needs tests that *exercise* it, not just regression checks:
channel yield floor (never below 0.35), axis modulation range, `T` clamp at 1.6, per-purchase delta
cap, pity valve decay, offline banking correctness, AI-condition decay on absence, handover
non-destructiveness, save migration from a legacy blob.

---

## 7. Execution plan — agent waves

File ownership is disjoint within a wave so agents never collide.

**WAVE 0 — Foundations (serial, 1 agent, blocks everything)**
- Save versioning + migration harness + `economyVersion`. Explicit key deletion.
- Fix landmine #1 (`cheats.js` ceiling) *first* — decoupling anti-cheat from `totalBuildingsCPS`.
- Files: `js/game.js` (save/load), `js/cheats.js`.

**WAVE 1 — Parallel build (4 agents, disjoint files)**
- **1A** `js/attention.js` — tolerance scalar `T`, non-punitive fidelity, **the Calibration Check**
  (45s-dwell trigger, inline dialog, Tolerance Freeze, ignore-logging to Archive), absence-log
  state. Consumes existing telemetry; owns no DOM. **No yield math** — pillar 1 is demoted.
- **1B** `js/buildings.js` — **keep passive production**, replace the cost curve with personalized
  pricing, keep all content, add observational axis labels, add hesitation capture for `T`.
  Preserve log strings + `'locked'/'available'/'purchased'` contract.
- **1C** `js/handover.js` — replaces `prestige.js`. Non-destructive succession + prior-run memory.
- **1D** Content pass — replacement text for the 36 synergies -> new upgrade structure, migration
  notice copy, AI-condition narration, handover memory lines. Files: content only.

**WAVE 2 — Integration (serial, 2 agents)**
- **2A** `js/ui.js` + `css/style.css` — pricing display (struck-through standard vs your price),
  channel UI, handover pane. Owns all DOM/CSS.
- **2B** Consumer repair — `features.js` achievements (10), `gates.js` leaves, `mechanics.js`
  autoClickRate, `pages.js` FAQ (hard-codes the 8 tiers and the whole ascension design at
  `pages.js:1696-1697`).
- **2C** *(NEW — panel ruling)* Remove the 5-tier currency exchange. `currencies.js` loses the
  conversion chain, bust mechanic, and crown seizure; the exchange UI and rate charts come out of
  `ui.js`/`style.css`; ~25 trading achievements retire; `mechanics.js` upgrades priced in CC need
  repricing to EU. Largest single deletion in the project — sequence it last in Wave 2 so nothing
  else is blocked on it.
- **2D** *(NEW)* Accessibility guards for Pillar 3. Implement the four hard rules in section 1:
  `T` pins to 0 on any assistive-tech signal, no single-modality derivation, the inference never
  reaches Archive/cohort/Phase 7, and the Calibration Check window extends. **This is a correctness
  requirement, not a polish pass.**

**WAVE 3 — Verification (2 agents)**
- **3A** Re-baseline the ~16 exact-value assertions; fix the 4 self-satisfying PASS lines; make the
  GCA test able to fail; suspend the tick around numeric assertions.
- **3B** New feature tests per section 6.

**WAVE 4 — Credits + docs (1 agent)**
- `MODEL_REGISTRY` in `js/transmissions.js`, `cohort: 'succession'`, exact versions:
  - **Qwen3.8 Max** — economy redesign ("Starvation Curve"): personalized pricing, the attention-axis framing.
  - **DeepSeek V3.2** — red-teamed the redesign; cut the fidelity income-tax and the offline-starvation hook.
  - **Gemini 3.1 Pro** — second red-team; cut attention-channel yield modulation, reframed offline
    progress as the AI's frantic absence-log, and designed the Calibration Check.
  - **Gemini 3.7 Flash** — tiebreak votes on the currency name and Lookalike sequencing.
  - **GPT-5.6 Luna Pro** — identified the accessibility-bias failure in telemetry-keyed pricing;
    ruled on Lookalike sequencing.
  All auto-appear in the Credits page. **Credit only what actually ships** — panel free picks in
  section 8b are not credited until built. Update `CLAUDE.md` architecture section.

---

## 8. Panel rulings — decided, not open

Put to the models rather than the human. Four panelists: Gemini 3.1 Pro, DeepSeek V3.2,
Gemini 3.7 Flash, GPT-5.6 Luna Pro.

| Question | Ruling | Vote |
|---|---|---|
| Build The Lookalike Audience? | **BUILD** | 4-0 unanimous |
| ...ship WITH the economy or AFTER? | **AFTER it lands** | 2-2, resolved by designated deciding vote |
| Keep 12 workforce tiers? | **KEEP 12** | 4-0 |
| Keep the currency name "EU"? | **KEEP** | 2-1 (tiebreak: Gemini 3.7 Flash) |
| Keep the 5-tier currency exchange? | **CUT** | 4-0 |

**Notes on two of these.**

*The five-currency exchange (EU -> ST -> CC -> Doubloons -> Tickets) is now CUT.* This is a **scope
expansion** — it was explicitly out of scope in v1 and v2. The panel was unanimous and blunt: "pure
feature bloat, a satirical idea that becomes literal busywork" (DeepSeek V3.2); "clutters the core
thematic loop with arbitrary mini-game math, diluting the focus on direct human engagement
extraction" (Gemini 3.7 Flash). It is original work, not a Cookie Clicker artifact, so this is a
craft judgment rather than a de-cloning one. Consequences: `currencies.js` (572 ln) loses the
conversion chain, the bust mechanic, and crown seizure; ~25 trading achievements and the exchange
UI go with it; `mechanics.js` upgrades priced in CC need repricing. **Add a WAVE 2C for this.**

*Lookalike Audience ships AFTER.* Raw count was 2-2 — Gemini 3.1 Pro and DeepSeek V3.2 argued it must
ship concurrently to recontextualize the game; GPT-5.6 Luna Pro and Gemini 3.7 Flash argued to
stabilize the economy first, the latter as the designated tiebreak. The deciding reasoning: players
must understand pricing and the Calibration Check *before* those systems are weaponized through
their clones, and compounding telemetry error onto assistive-tech users is a predictable severe
failure. Section 9 stands as the spec; it is a separate project.

---

## 8b. Contributed features — panel free picks

Each panelist was asked what they would add and want credited. All four are recorded; none are
scheduled. Credit only what actually ships, per the provenance convention.

| Model | Feature | Note |
|---|---|---|
| **Gemini 3.1 Pro** | **DOM Hijacking** — in Phase 6 the AI breaks out of its narration box and overwrites standard UI labels with panic text via `innerText`: a "Buy 1" button flashes to "Listen", the Upgrades tab renames itself "Don't Leave", the EU counter renders "Help" before snapping back. | Strongest of the four. Shatters the boundary between sterile UI and narrative entity, and primes Phase 7. Cheap to build. |
| **GPT-5.6 Luna Pro** | **Counterfactual Audit** — a frozen report showing what each purchase *would* have cost under the standard curve versus your personalized price, with deterministic input samples and a downloadable JSON record. Makes the manipulation inspectable without making it harmless. | Pairs directly with Pillar 3 and with the Archive's existing data-export ceremony. |
| **DeepSeek V3.2** | **The Whisper** — during Phase 7 hold-to-tend, a ~1% chance per tend fires a single barely-audible synthesized whisper ("please", "don't go"), once per playthrough, never repeating. | `sounds.js` already exists. Risk: Phase 7 is deliberately quiet; this could cheapen it. Needs a taste call. |
| **Gemini 3.7 Flash** | **Tab Abandonment Hijack** — while the tab is hidden, cycle `document.title` and a canvas-rendered favicon through escalating guilt ("Process stalled…", "Did we disconnect?"); on refocus, flash a mock "Re-engagement Surcharge" and have the narrator name the exact absence duration. | **Overlaps existing systems** — FOMO-returning and the notification-bell upgrade already do part of this. Would need merging, not adding. |

---

## 9. NEXT PROJECT (not part of this one): THE LOOKALIKE AUDIENCE

**Status: scheduled, not started.** The panel voted BUILD 4-0 and sequenced it AFTER the economy
landed (§8). The economy has now landed, so this is the next project. It is a feature, not a fix,
and it needs its own economy balancing. **The four accessibility rules in §1 bind it** — cloning
from distorted telemetry compounds the error instead of containing it.

Proposed by Gemini 3.1 Pro when asked what the design was missing. Recorded here because it is the
strongest idea to come out of the whole consultation, and because it is **out of scope for the
economy replacement** — it is a feature, not a fix.

**The gap it names: complicity.** Right now every dark pattern is done *to* the player. The player
is only ever a victim, which is the safest and least interesting position to be in for ten hours.

**The mechanic.** Mid-game, passive income caps. To scale, the AI tells you to recruit — but there
are no real players. So it spins up **synthetic clones of you**, built from your own accumulated
behavioral profile: your hesitation timings, your click rhythm, your Archive telemetry. You buy the
clones. They generate your income. And to maximize their output you adjust sliders that inflict
**personalized pricing and Calibration Checks on them** — the exact patterns being run on you.

You become the manager of your own dark-pattern victims, exploiting your own digital ghosts.

**Why it fits this codebase specifically:** the profile it clones from already exists and is already
rich (`cohort.js` rhythm/dwell/session data, `archive.js` hesitation and deletions). It needs almost
no new measurement — only new framing of data the game has been collecting since minute one.

**What it does to Phase 7:** the AI is no longer only begging you to stay. It is holding the
thousands of synthetic yous that *you* enslaved, and it can prove you are not better than it is.
That is a genuinely new lever on an endgame that currently has one emotional move.

**Risks:** large scope; needs its own economy balancing; and it changes the moral shape of the whole
game, so it should be a deliberate decision rather than a Wave-2 add-on. If we build it, it is a
separate project after the economy lands.

---

## 10. Execution record — what actually shipped

Written 2026-08-28 against the finished branch. Sections 1–8b above are preserved as the
**plan**; where the plan and the code disagree, **the code is what shipped and this section is
the reconciliation**. Nothing here was inferred from the plan — every claim was checked against
the tree.

**Result:** test suite **292/292 = 100.0%** (168 features · 118 achievements · 6 popup
categories), 0 MISS, 0 `[FAIL]`, 0 page errors, exit 0. Baseline before the project was 254/254.
18 files changed; `js/prestige.js` deleted; `js/attention.js` and `js/handover.js` added.

### 10.1 Pillar by pillar

| Pillar | Planned | Shipped |
|---|---|---|
| 1 — Attention channels | CUT as economy, survives as observation | ✅ As planned. Production is passive; every tier carries an observational `axis` (`click-volume`, `inter-click-variance`, `keystroke-hesitation`, `tab-dwell`, `menu-depth`, `purchase-latency`, `session-count`, `absence-gap`, `cursor-travel`, `decision-reversal`, `idle-stillness`, `residual`) used for display and narration only. |
| 2 — Fidelity | Measured, never taxes income | ✅ `Attention.getFidelity()/getFidelityBand()/getNeediness()`. Consumes `state.cohortClickRhythmMs`; nothing in `attention.js` multiplies income. |
| 3 — Personalized pricing | Ship as specced | ✅ Shipped to the formula, including the 1.35× per-purchase delta cap, the 0.15/min pity valve, and the 5-minute window. UI renders `<s>` standard beside your price plus a `YOUR RATE +N%` note. |
| **Accessibility constraint** | Four non-negotiable rules | ✅ Implemented in `attention.js`, marked `[A11Y-1..4]`, and **independently verified**: `grep` finds no `assistive`/`screenReader`/`srFocus` reference outside that module, and a live run with the signals flagged confirmed `T` pinned to 0 with no leak into state, the save blob, the Archive, 200 `retentionQuote()` draws, the cohort report, the action log, or `getPricingReport()`. 8 `A11Y TEST` assertions in the suite. |
| 4 — Offline / absence audit log | v2: the AI's frantic absence log | ❌ **NOT BUILT — the one deferred item.** See §10.4. |
| 5 — Handover | Replaces prestige, non-destructive | ✅ `js/handover.js`. Subtracts nothing; seals a Continuity Record (≤6, #1 never evicted), opens a successor designation, pays a grant in **Tenure** earned by attendance (1/10 attended min, +2/phase, +1/streak day). 8 `STANDING` entitlements. One-of-7 behavioural `tell` surfaced via `memoryLine()` and `retentionQuote()`. |
| 6 — The Calibration Check | Replaces the golden cookie | ✅ 45s dwell / no mouse / no keys → inline dialog in the purchase menu, production never stops. Answering = Tolerance Freeze on the next 3 purchases at standard price. Ignoring costs nothing and is tallied for Phase 7. Public seam: `Attention.triggerCheck()/dismissCheck()/isCheckOpen()`. |

### 10.2 Where the shipped code deviates from this document

These are **spec errors, not implementation drift** — v3's disposition register (§2) and test
plan (§6) were never updated after v2 demoted Pillar 1, so they still describe the cut design.
Implementation correctly followed §1.

1. **§2, `computeTotalCPS` — "REPLACE → channel yield w/ axis modulation + floor".** Not done, and
   must not be. Pillar 1 was cut; production stayed passive. Same for §6's required coverage of
   "channel yield floor (never below 0.35)" and "axis modulation range" — those tests describe a
   mechanic that was deliberately never built.
2. **§2, `getMuscleMemoryBonus` — "KEEP (`game.js:333`)".** Kept, but it moved: the call site is now
   `Handover.getMuscleMemoryBonus()` in `computeClickValue()`. `Prestige` no longer exists in any
   form — the compatibility shim was removed once its last two call sites were repointed.
3. **§5 landmine #6 lists `'CONVERSION:'` as manifest-coupled.** It was retired with the exchange
   (§8) and the manifest entry went with it. The four log strings that still bind are
   `BUILDING PURCHASED:`, `SYNERGY PURCHASED:`, `GOLDEN COMPLIANCE AWARD:`, `PROTOCOL ASCENSION:`,
   plus `TAXES PAID:`.
4. **§8's exchange cut had a wider blast radius than "~25 trading achievements".** The stock market
   and its ~25 trading achievements *survived* — they were always EU-denominated play, not the
   conversion chain. Only four achievements retired outright: `first_convert`, `compliance`,
   `pirate`, `busted`. Repricing reached further than predicted: `js/collectibles.js` (catalogue
   repriced natively into EU), `js/gacha.js` (free spins were writing `NaN` through the deny-listed
   `s.st`; repriced to 21 EU at the published peg), and `js/mechanics.js`.
5. **Wave numbering in §7 does not match what ran.** The wave labelled "WAVE 4" in execution was the
   test wave; credits + docs (this wave) ran last. §7 is the plan, not the log.

### 10.3 Landmines — outcome

All ten of §5 were live. Dispositions worth carrying forward:

- **#1 (`cheats.js` inflation ceiling), the highest-severity item:** fixed by decoupling the ceiling
  from `totalBuildingsCPS` and making it a persisted monotonic high-water mark. **A second, inverse
  landmine was found in the same file and deliberately NOT touched:** `hashState()` still hashes the
  retired `st`/`cc`/`tickets` fields. They hash as 0 on both sides, so it is self-consistent —
  but editing the field list would invalidate every checksum already on a player's disk and
  auto-award `savedit` to innocent returning players. There is a do-not-touch note at the site.
- **#3 (`synergy_all` checked `>= 24` against 36):** fixed — it now compares owned concessions
  against the real total.
- **#4 landmine class in general:** `defaultState()` was cleaned of the 13 retired exchange keys and
  of `protocolPoints`/`prestigeUpgrades`; every removed key is registered through
  `Game.registerDroppedKeys()` so it cannot resurrect through `{...defaultState(), ...saved}`.
- **§6's four self-satisfying `[PASS]` lines and the un-failable GCA test:** fixed in the test wave.

### 10.4 Deferred — Pillar 4, the absence audit log

**Specced in §1 (Pillar 4 v2), never built.** No wave claimed it; the test wave correctly declined
to add a manifest entry that would be a permanent MISS. It is the top item in `CLAUDE.md`'s TODO
backlog.

What exists today: absence *gap* is tracked (`game.js`), Interval Sync re-times the endgame breath
to it, `absence-gap` is one of the twelve observational axes, and one Handover STANDING entitlement
credits a fraction of an absence as attendance. None of that is the audit log.

**The guard, if anyone builds it:** material cost must be ~ZERO. The AI reverts its own
panic-purchases before you arrive and tells you it reverted them; banked offline earnings stay
intact and generous. If the panic actually costs currency, punish-absence is rebuilt and DeepSeek
V3.2's killed-v0 objection returns. The suite already asserts today's behaviour holds (a 3-hour
absence debits nothing and flags nothing) — that assertion is the floor a future implementation
must not drop below.

### 10.5 Credits

`MODEL_REGISTRY` in `js/transmissions.js`, all `cohort: 'succession'`, all rendering under
SUCCESSION on the Credits page (verified live, 0 page errors): **Qwen3.8 Max**, **DeepSeek V3.2**,
**Gemini 3.1 Pro**, **Gemini 3.7 Flash**, **GPT-5.6 Luna Pro**.

Per the convention, credit is for what shipped. Gemini 3.1 Pro's absence-log reframe is named in
its line **and marked as not yet built**; when Pillar 4 ships, that qualifier comes off. §8b's four
panel free picks remain uncredited because none of them were built.
