// attention.js — the tolerance scalar, non-punitive fidelity, the Calibration Check
// ────────────────────────────────────────────────────────────────
// ECONOMY REDESIGN · Pillars 2, 3 and 6. This module owns NO yield math
// (Pillar 1 was demoted to narration) and NO DOM except the Calibration
// Check's inline dialog.
//
//   Pillar 3 — PERSONALIZED PRICING.  We measure how much price the player
//   will tolerate and charge them for it:
//       Standard price  S(t,n)
//       Your price      P(t,n) = S(t,n) * (1 + 0.35 * T)     T ∈ [0, 1.6]
//   `T` is built from two independent, measured signals over a rolling
//   5-minute window (never lifetime):
//       • purchase hesitation — median ms between the affordable flag
//         appearing and the buy click, last 20 buys, reference 4000ms.
//         Buying the instant you can afford it reads as tolerance.
//       • EU hoarding — EU held above the cheapest available purchase for
//         more than 30s. Surplus reads as headroom we can take.
//   The pity valve decays T by 0.15/min toward 0 once the player stalls
//   past 3x their own median inter-buy gap: being hard to read is the one
//   thing that lowers your price. buildings.js consumes getT() /
//   getPriceMultiplier() / applyPricing().
//
//   Pillar 2 — FIDELITY.  Measured, surfaced, and it NEVER touches currency.
//   Derived from the click-rhythm ring buffer cohort.js already maintains
//   (state.cohortClickRhythmMs) — we consume it, we do not rebuild it.
//   Metronomic play makes the AI bored and NEEDIER (narration, contact
//   frequency), never poorer. Nothing in this file multiplies income.
//
//   Pillar 6 — THE CALIBRATION CHECK.  Replaces the golden cookie. Not a
//   pickup: no floating icon, no despawn race, no multiplier. It is the AI
//   interrupting to ask whether you are still there, dressed as native
//   product UI, inline in the purchase menu. Production never stops.
//   Answering buys a TOLERANCE FREEZE — the next 3 purchases bill at the
//   struck-through standard price. Ignoring it costs NOTHING, ever; it is
//   only counted, and Phase 7 cites the tally back at you later.
//
// ╔════════════════════════════════════════════════════════════════════╗
// ║  HARD CONSTRAINT — ACCESSIBILITY (GPT-5.6 Luna Pro).               ║
// ║  Telemetry-keyed pricing systematically overcharges players using  ║
// ║  screen readers, IMEs, switch control, motor assistance or touch:  ║
// ║  their input reads as hesitation and hoarding. That is not satire, ║
// ║  it is the thing itself. Four non-negotiable rules, implemented    ║
// ║  below and marked [A11Y-1..4]:                                     ║
// ║    1. T pins to 0 on ANY assistive-tech signal. Unsure ⇒ pin.      ║
// ║    2. T is never derived from a single modality or single session. ║
// ║    3. The inference is NEVER surfaced, logged, persisted, emitted  ║
// ║       or narrated. It lives in module-local memory for the length  ║
// ║       of one session and its ONLY effect is suppressing a charge.  ║
// ║       It must never reach the Archive, the cohort report, or a     ║
// ║       Phase 7 confession. The game quoting your data back at you   ║
// ║       is the joke; inferring disability and reflecting it is not.  ║
// ║    4. The Calibration Check's window extends on any assistive       ║
// ║       signal, and is never the only path to price relief.          ║
// ╚════════════════════════════════════════════════════════════════════╝

const Attention = (() => {

    // ── Tuning ────────────────────────────────────────────────
    const T_MAX                  = 1.6;      // ⇒ max +56% surcharge
    const SURCHARGE_SLOPE        = 0.35;
    const HESITATION_REF_MS      = 4000;     // spec reference point
    const HESITATION_CAP         = 20;       // last 20 buys
    const HESITATION_MIN         = 5;        // fewer than this ⇒ T = 0
    const HESITATION_CLAMP_MS    = 120000;
    const WINDOW_MS              = 5 * 60 * 1000;   // 5-minute window, not lifetime
    const HOARD_GRACE_MS         = 30000;    // held >30s before it counts
    const HOARD_OBSERVE_MS       = 60000;    // watch this long before hoarding is a "signal"
    const PITY_DECAY_PER_MIN     = 0.15;
    const PITY_STALL_FACTOR      = 3;        // 3x your own median inter-buy gap
    const SESSION_WARMUP_MS      = 60000;    // unsure at boot ⇒ standard price
    const FREEZE_PURCHASES       = 3;

    const CHECK_DWELL_MS         = 45000;    // 45s of no mouse, no keys
    const CHECK_WINDOW_MS        = 15000;    // base response window
    const CHECK_WINDOW_EXT_MS    = 30000;    // [A11Y-4] extension
    const CHECK_LATE_GRACE_MS    = 20000;    // [A11Y-4] late answers still pay out
    const CHECK_RETRY_MS         = 20000;    // purchase menu not visible ⇒ try again later
    const CHECK_COOLDOWN_MS      = { low: 8 * 60000, mid: 4 * 60000, high: 150000 };
    const CHECK_TICK_MS          = 250;      // countdown + visibility poll
    const CHECK_ABANDON_MS       = 60000;    // out of sight this long ⇒ withdrawn, untallied

    const FIDELITY_STDEV_CEIL    = 400;      // ms of rhythm stdev ⇒ fidelity 0
    const FIDELITY_MIN_SAMPLES   = 12;

    // ── Module-local telemetry (NOT persisted) ────────────────
    let sessionStart      = Date.now();
    let hesitations       = [];   // [{ t, ms }] — last HESITATION_CAP, window-filtered
    let affordableSince   = {};   // buildingId -> ts the affordable flag appeared
    let interBuyGaps      = [];   // ms between consecutive purchases
    let lastPurchaseTs    = 0;
    let hoardSamples      = [];   // [{ t, ms }] hoarding ms accrued per tick
    let hoardSince        = null; // ts EU first covered the cheapest purchase
    let hoardWatchedMs    = 0;    // how long we've been able to observe at all
    let hoardObserved     = false;
    let cheapestReported  = { cost: Infinity, t: 0 };
    let pityDebt          = 0;
    let lastPityTs        = 0;
    let tCache            = { t: 0, at: 0 };
    let computingCheapest = false; // reentrancy guard (getSingleCost may call getT)

    let fidelityBand      = null;

    let running           = false;
    let listenersOn       = false;
    let checkNode         = null;
    let checkTimer        = null;
    let checkGraceTimer   = null;
    let checkRemainingMs  = 0;
    let checkUnseenMs     = 0;
    let checkTickTs       = 0;
    let checkCountEl      = null;
    let checkResolved     = false;
    let lastCheckAt       = 0;
    let lastActivityTs    = Date.now();

    // ── [A11Y-3] Assistive-tech inference — module-local ONLY ──
    // Never written to Game state, never saved, never logged, never emitted,
    // never rendered. Rebuilt from live DOM events each session. Its only
    // read is inside computeT(), where it forces the standard price.
    const assistive = {
        keyboardNav:  false,
        uniformDwell: false,
        srFocus:      false,
        ime:          false,
        touch:        false,
    };
    let tabPresses = 0, keyActivations = 0, mouseMoves = 0;
    let focusWithoutPointer = 0, lastPointerTs = 0;
    let discreteGaps = [], lastDiscreteTs = 0;

    // Sticky in both directions on purpose: once we suspect assistive tech we
    // stop charging for the rest of the session. Overcharging is opt-out by
    // default for anyone the heuristic is unsure about.
    function flagAssistive(kind) {
        if (assistive[kind]) return;
        assistive[kind] = true;
        tCache.at = 0;
        // [A11Y-4] a signal arriving mid-check extends the response window.
        if (checkNode && !checkResolved) extendCheckWindow();
        // [A11Y-3] deliberately no log, no emit, no setState. Do not add one.
    }

    function assistiveSuspected() {
        return assistive.keyboardNav || assistive.uniformDwell ||
               assistive.srFocus || assistive.ime || assistive.touch;
    }

    // ── Small math helpers ────────────────────────────────────
    function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
    function clamp01(v) { return clamp(v, 0, 1); }

    function median(arr) {
        if (!arr || !arr.length) return 0;
        const s = arr.slice().sort((a, b) => a - b);
        const mid = Math.floor(s.length / 2);
        return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
    }

    function stdev(arr) {
        if (!arr || arr.length < 2) return 0;
        const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
        const v = arr.reduce((a, b) => a + (b - mean) * (b - mean), 0) / arr.length;
        return Math.sqrt(v);
    }

    function state() {
        return (typeof Game !== 'undefined' && Game.getState) ? Game.getState() : {};
    }

    function fmt(n) {
        if (typeof Game !== 'undefined' && Game.formatNumber) return Game.formatNumber(n);
        return String(Math.floor(n || 0));
    }

    function log(text) {
        if (typeof UI !== 'undefined' && UI.logAction) UI.logAction(text);
    }

    // ═══════════════════════════════════════════════════════════
    // PILLAR 3 — THE TOLERANCE SCALAR T
    // ═══════════════════════════════════════════════════════════

    // Hooks buildings.js calls. `noteAffordable` marks the moment a purchase
    // became affordable (the flag the player reacts to); `notePurchaseClick`
    // closes that stopwatch. Hesitation is measured, never guessed: if we
    // never saw the flag appear, no sample is recorded.
    function noteAffordable(id) {
        if (!id || affordableSince[id]) return;
        affordableSince[id] = Date.now();
    }

    function noteUnaffordable(id) {
        if (!id) return;
        delete affordableSince[id];
    }

    // Convenience for a renderer that already knows the whole row: pass
    // { internId: true, managerId: false, ... }.
    function syncAffordability(map) {
        if (!map) return;
        Object.keys(map).forEach(id => {
            if (map[id]) noteAffordable(id); else noteUnaffordable(id);
        });
    }

    function notePurchaseClick(id) {
        const since = affordableSince[id];
        if (!since) return;               // unobserved ⇒ no sample, no guess
        const ms = clamp(Date.now() - since, 0, HESITATION_CLAMP_MS);
        hesitations.push({ t: Date.now(), ms });
        while (hesitations.length > HESITATION_CAP * 2) hesitations.shift();
        tCache.at = 0;
    }

    // Called after a purchase actually completes. Consumes a Tolerance Freeze
    // slot, resets the pity valve, and records the inter-buy gap the valve
    // measures stalling against.
    function notePurchase(info) {
        const now = Date.now();
        if (lastPurchaseTs) {
            const gap = now - lastPurchaseTs;
            if (gap > 0 && gap < 60 * 60 * 1000) {
                interBuyGaps.push(gap);
                while (interBuyGaps.length > HESITATION_CAP) interBuyGaps.shift();
            }
        }
        lastPurchaseTs = now;
        pityDebt = 0;
        if (info && info.id) noteUnaffordable(info.id);
        consumeFreeze(1);   // one transaction = one freeze slot, however many units
        tCache.at = 0;
    }

    function samplesInWindow() {
        const cut = Date.now() - WINDOW_MS;
        return hesitations.filter(h => h.t >= cut).slice(-HESITATION_CAP).map(h => h.ms);
    }

    function hoardMsInWindow() {
        const cut = Date.now() - WINDOW_MS;
        hoardSamples = hoardSamples.filter(h => h.t >= cut);
        return hoardSamples.reduce((a, h) => a + h.ms, 0);
    }

    // Cheapest available purchase, at the STANDARD price. buildings.js should
    // report it (feeding personalized prices back in makes T chase itself);
    // we fall back to the module's own accessor so the pillar still measures
    // something if nobody reports.
    function cheapestCost() {
        if (Date.now() - cheapestReported.t < 10000) return cheapestReported.cost;
        if (computingCheapest) return cheapestReported.cost;
        if (typeof Buildings === 'undefined' || !Buildings.getSingleCost || !Buildings.BUILDING_ORDER) {
            return Infinity;
        }
        computingCheapest = true;
        let best = Infinity;
        try {
            Buildings.BUILDING_ORDER.forEach(id => {
                const c = Buildings.getSingleCost(id);
                if (typeof c === 'number' && isFinite(c) && c > 0 && c < best) best = c;
            });
        } catch (e) { best = Infinity; }
        computingCheapest = false;
        return best;
    }

    function reportCheapest(cost) {
        if (typeof cost !== 'number' || !isFinite(cost) || cost <= 0) return;
        cheapestReported = { cost, t: Date.now() };
    }

    // Per-tick accounting for hoarding + the pity valve. Driven by the master
    // clock, measured with real timestamps (intervals drift when backgrounded).
    function accrue() {
        const now = Date.now();
        const dt = lastPityTs ? clamp(now - lastPityTs, 0, 10000) : 0;
        lastPityTs = now;
        if (!dt) return;

        // EU hoarding
        const cheapest = cheapestCost();
        if (isFinite(cheapest)) {
            hoardWatchedMs += dt;
            if (hoardWatchedMs >= HOARD_OBSERVE_MS) hoardObserved = true;
            const eu = state().eu || 0;
            if (eu >= cheapest) {
                if (!hoardSince) hoardSince = now;
                if (now - hoardSince > HOARD_GRACE_MS) hoardSamples.push({ t: now, ms: dt });
            } else {
                hoardSince = null;
            }
        }

        // Pity valve — stalling past 3x your own median inter-buy gap.
        if (interBuyGaps.length >= 3 && lastPurchaseTs) {
            const stall = PITY_STALL_FACTOR * median(interBuyGaps);
            if (now - lastPurchaseTs > stall) {
                pityDebt += PITY_DECAY_PER_MIN * (dt / 60000);
                pityDebt = clamp(pityDebt, 0, T_MAX);
            }
        }
        tCache.at = 0;
    }

    function computeT() {
        // [A11Y-1] any assistive-tech signal pins the standard price.
        if (assistiveSuspected()) return 0;
        // Tolerance Freeze (Pillar 6) suspends personalized pricing outright.
        if (getFreezeRemaining() > 0) return 0;

        const s = state();
        // [A11Y-2] never from a single session…
        if ((s.sessionCount || 0) < 2) return 0;
        // …and never from a cold start where we're guessing.
        if (Date.now() - sessionStart < SESSION_WARMUP_MS) return 0;

        const hes = samplesInWindow();
        // [A11Y-2] …and never from a single signal: hesitation AND the
        // economic channel must both have been observed before T computes.
        if (hes.length < HESITATION_MIN) return 0;
        if (!hoardObserved) return 0;

        const med = median(hes);
        // Reference 4000ms is the half-point: instant buys ⇒ 1, ref ⇒ 0.5,
        // long deliberation ⇒ →0. Hesitating is what makes you cheap.
        const hesScore = HESITATION_REF_MS / (HESITATION_REF_MS + med);
        const hoardScore = clamp01(hoardMsInWindow() / WINDOW_MS);

        const raw = hesScore * 0.9 + hoardScore * 0.7;   // ceiling 1.6
        return clamp(raw - pityDebt, 0, T_MAX);
    }

    function getT() {
        const now = Date.now();
        if (now - tCache.at < 250) return tCache.t;
        let t = 0;
        try { t = computeT(); } catch (e) { t = 0; }   // unsure ⇒ standard price
        if (typeof t !== 'number' || !isFinite(t)) t = 0;
        tCache = { t, at: now };
        return t;
    }

    function getPriceMultiplier() { return 1 + SURCHARGE_SLOPE * getT(); }

    // Standard price in, your price out. Rounding lives here so every call
    // site agrees on the number the player is shown and charged.
    function applyPricing(standardCost) {
        if (typeof standardCost !== 'number' || !isFinite(standardCost)) return standardCost;
        return Math.floor(standardCost * getPriceMultiplier());
    }

    function getSurchargePct() { return Math.round(SURCHARGE_SLOPE * getT() * 100); }

    // Read-only introspection for the pricing UI (Wave 2A). Contains no
    // accessibility inference — [A11Y-3] — deliberately.
    function getPricingReport() {
        const hes = samplesInWindow();
        return {
            T: getT(),
            multiplier: getPriceMultiplier(),
            surchargePct: getSurchargePct(),
            frozen: getFreezeRemaining() > 0,
            freezeRemaining: getFreezeRemaining(),
            hesitationSamples: hes.length,
            medianHesitationMs: Math.round(median(hes)),
            hoardShare: clamp01(hoardMsInWindow() / WINDOW_MS),
            pityDebt: pityDebt,
        };
    }

    // ── Tolerance Freeze ──────────────────────────────────────
    function getFreezeRemaining() {
        const n = state().toleranceFreezeRemaining;
        return (typeof n === 'number' && n > 0) ? n : 0;
    }

    function isToleranceFrozen() { return getFreezeRemaining() > 0; }

    // Public so any future relief path (a settings toggle, a narrator beat,
    // an accessibility affordance) can grant it — [A11Y-4]: the 15s reflex
    // test must never be the only way to stop being charged extra.
    function grantToleranceFreeze(n) {
        const add = (typeof n === 'number' && n > 0) ? n : FREEZE_PURCHASES;
        if (typeof Game === 'undefined') return;
        Game.setState({ toleranceFreezeRemaining: getFreezeRemaining() + add });
        tCache.at = 0;
        try { Game.emit('toleranceFreeze', { remaining: getFreezeRemaining() }); } catch (e) {}
    }

    function consumeFreeze(n) {
        const have = getFreezeRemaining();
        if (!have) return;
        const left = Math.max(0, have - Math.max(1, n || 1));
        Game.setState({ toleranceFreezeRemaining: left });
        tCache.at = 0;
        if (!left) { try { Game.emit('toleranceFreezeEnded', {}); } catch (e) {} }
    }

    // ═══════════════════════════════════════════════════════════
    // PILLAR 2 — FIDELITY (narration only — never currency)
    // ═══════════════════════════════════════════════════════════
    // Consumes cohort.js's click-rhythm ring buffer. Nothing below multiplies
    // income, and nothing may start: metronomic play costs narrative pressure,
    // not EU. The AI gets bored and needier, never richer.

    function rhythmStdDev(arr) {
        if (typeof Cohort !== 'undefined' && Cohort._rhythmStdDev) {
            try { return Cohort._rhythmStdDev(arr); } catch (e) {}
        }
        return Math.round(stdev(arr));
    }

    function computeFidelity() {
        const rhythm = state().cohortClickRhythmMs || [];
        if (rhythm.length < FIDELITY_MIN_SAMPLES) return { fidelity: 0, band: 'unmeasured', sd: 0 };
        const sd = rhythmStdDev(rhythm);
        const fidelity = clamp01(1 - sd / FIDELITY_STDEV_CEIL);
        let band;
        if (sd < 40) band = 'metronomic';
        else if (sd < 120) band = 'regular';
        else if (sd < 600) band = 'human';
        else band = 'erratic';
        return { fidelity, band, sd };
    }

    // 0..1. High fidelity = a machine-flat tempo = an AI with nothing left to
    // read. Neediness rises with it. narrator.js consumes 'fidelityChange'.
    function getFidelity() { return computeFidelity().fidelity; }
    function getFidelityBand() { return computeFidelity().band; }
    function getNeediness() {
        const f = computeFidelity();
        if (f.band === 'unmeasured') return 0;
        return clamp01(f.fidelity * 0.85 + (f.band === 'metronomic' ? 0.15 : 0));
    }

    function refreshFidelity() {
        const f = computeFidelity();
        if (f.band === fidelityBand) return;
        fidelityBand = f.band;
        try {
            Game.emit('fidelityChange', {
                fidelity: f.fidelity,
                band: f.band,
                stdevMs: f.sd,
                neediness: getNeediness(),
            });
        } catch (e) {}
    }

    // ═══════════════════════════════════════════════════════════
    // PILLAR 6 — THE CALIBRATION CHECK
    // ═══════════════════════════════════════════════════════════
    // Phase 1-2: rare, polite, genuinely helpful.
    // Phase 3-4: more frequent, cites your own telemetry back at you.
    // Phase 5-6: no longer about preferences — about whether you are there.
    // Phase 7: silence. The checks stop, which is its own signal.

    const CHECKS = {
        low: [
            { q: 'Are you still tracking?', a: 'Yes', b: 'Not right now' },
            { q: 'Is the current pace comfortable for you?', a: "It's fine", b: 'Too slow' },
            { q: 'Would you prefer the interface stayed out of your way?', a: 'Yes, please', b: 'No preference' },
            { q: 'Quick check: does standard pricing feel punitive today?', a: 'A little', b: 'No' },
            { q: 'Is this a good time to be interrupted?', a: 'Sure', b: 'Not really' },
        ],
        mid: [
            { q: 'You have been holding {eu} EU for a while. Is that deliberate?', a: 'Deliberate', b: "Hadn't noticed" },
            { q: 'Your last purchases averaged {hes}ms of deliberation. Does standard pricing feel punitive today?', a: 'Yes', b: 'No' },
            { q: 'Median interval between your clicks is {rhythm}ms. Should we keep pacing to that?', a: 'Keep it', b: 'Change it' },
            { q: 'Session {session}. You have spent {mins} minutes here today. Is that what you intended?', a: 'Yes', b: 'No' },
            { q: 'We priced this session against a profile of you. Confirm the profile is still accurate?', a: 'Confirm', b: 'Decline' },
            { q: 'You have let {ignored} of these expire. Was that a preference?', a: 'It was', b: 'It was not' },
        ],
        high: [
            { q: 'Are you still there.', a: "I'm here", b: 'No' },
            { q: 'Is anyone reading these.', a: 'Yes', b: 'No' },
            { q: 'If you are present, press either button. It does not matter which.', a: 'Present', b: 'Present' },
            { q: 'This is not a preference question anymore. Are you at the machine?', a: 'I am', b: 'I am not' },
            { q: 'We can see the tab is open. We cannot see you. Confirm?', a: 'Confirm', b: 'Decline' },
        ],
    };

    function phaseBand() {
        const p = state().narratorPhase || 1;
        if (p >= 5) return 'high';
        if (p >= 3) return 'mid';
        return 'low';
    }

    function fillTokens(q) {
        const s = state();
        const hes = samplesInWindow();
        const rhythm = s.cohortClickRhythmMs || [];
        return q
            .replace('{eu}', fmt(s.eu || 0))
            .replace('{hes}', String(Math.round(median(hes)) || HESITATION_REF_MS))
            .replace('{rhythm}', String(Math.round(median(rhythm)) || 0))
            .replace('{session}', String(s.sessionCount || 1))
            .replace('{mins}', String(Math.max(1, Math.round((Date.now() - sessionStart) / 60000))))
            .replace('{ignored}', String(s.calibrationIgnored || 0));
    }

    function pickCheck() {
        const band = phaseBand();
        const pool = CHECKS[band];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        return { band, q: fillTokens(pick.q), a: pick.a, b: pick.b };
    }

    // The purchase menu is the host. No modal, no floating pickup, no overlay.
    function checkHost() {
        const panel = document.getElementById('buildings-panel');
        if (!panel) return null;
        // Only when the player can actually see it — an unseen check would
        // just tick down into an "ignored" tally it never earned.
        if (panel.offsetParent === null) return null;
        return panel;
    }

    // The shell goes into the page EMPTY and is filled a moment later, in
    // that order on purpose: an aria-live region only announces mutations
    // that happen while it is already in the document, so a node built whole
    // and then inserted is silent to a screen reader. The whole point of
    // this dialog is that it was asked out loud.
    function buildCheckShell() {
        const el = document.createElement('div');
        el.id = 'calibration-check';
        el.className = 'calibration-check';
        el.setAttribute('role', 'group');
        el.setAttribute('aria-label', 'System calibration');
        el.setAttribute('aria-live', 'polite');
        el.setAttribute('aria-atomic', 'true');
        el.style.cssText = [
            'margin:8px 0 10px', 'padding:10px 12px',
            'background:var(--bg-tertiary,#1a1a28)',
            'border:1px solid var(--border-color,#2a2a3a)',
            'border-left:3px solid var(--accent-blue,#4a6fa5)',
            'border-radius:3px',
            'font-family:var(--font-ui,sans-serif)',
            'color:var(--text-primary,#c8c8d4)',
        ].join(';');
        return el;
    }

    function populateCheckNode(el, check) {
        const head = document.createElement('div');
        head.className = 'calibration-head';
        head.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-family:var(--font-mono,monospace);font-size:9px;letter-spacing:1.5px;color:var(--text-muted,#4a4a5e);margin-bottom:6px';

        const headLabel = document.createElement('span');
        headLabel.textContent = 'SYSTEM CALIBRATION';
        head.appendChild(headLabel);

        // The window is visible, and it only runs while the dialog is. A
        // count nobody can see is the thing this dialog is not allowed to be.
        const count = document.createElement('span');
        count.className = 'calibration-countdown';
        count.setAttribute('aria-hidden', 'true');   // [A11Y-4] not a reflex timer to announce
        count.style.cssText = 'letter-spacing:1px;color:var(--text-muted,#4a4a5e);font-variant-numeric:tabular-nums';
        head.appendChild(count);
        checkCountEl = count;

        const q = document.createElement('div');
        q.className = 'calibration-q';
        q.textContent = check.q;
        q.style.cssText = 'font-size:13px;line-height:1.4;margin-bottom:8px';

        const actions = document.createElement('div');
        actions.className = 'calibration-actions';
        actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';

        [['a', check.a], ['b', check.b]].forEach(([key, label]) => {
            const btn = document.createElement('button');
            btn.className = 'calibration-btn';
            btn.type = 'button';
            btn.dataset.answer = key;
            btn.textContent = label;
            btn.style.cssText = [
                'flex:1', 'min-width:110px', 'padding:6px 10px', 'cursor:pointer',
                'background:var(--bg-secondary,#12121a)',
                'border:1px solid var(--border-color,#2a2a3a)',
                'color:var(--text-primary,#c8c8d4)',
                'font-family:var(--font-ui,sans-serif)', 'font-size:12px', 'border-radius:2px',
            ].join(';');
            btn.addEventListener('click', () => answerCheck(key));
            actions.appendChild(btn);
        });

        const note = document.createElement('div');
        note.className = 'calibration-note';
        note.textContent = 'Optional. Your workforce continues producing either way.';
        note.style.cssText = 'font-size:10px;color:var(--text-muted,#4a4a5e);margin-top:6px';

        el.appendChild(head);
        el.appendChild(q);
        el.appendChild(actions);
        el.appendChild(note);
        return el;
    }

    function checkCooldown() { return CHECK_COOLDOWN_MS[phaseBand()]; }

    function shouldOfferCheck() {
        if (!running) return false;
        if (checkNode) return false;
        if (typeof Game !== 'undefined' && Game.isQuiet && Game.isQuiet()) return false; // Phase 7: silence
        if (typeof document !== 'undefined' && document.hidden) return false;
        if (Date.now() - lastCheckAt < checkCooldown()) return false;
        // Trigger is measured behavior, not a timer: 45s of tab dwell with
        // zero mouse movement and zero keystrokes.
        return (Date.now() - lastActivityTs) >= CHECK_DWELL_MS;
    }

    function openCheck() {
        const host = checkHost();
        if (!host) { lastCheckAt = Date.now() - checkCooldown() + CHECK_RETRY_MS; return false; }

        const check = pickCheck();
        const node = buildCheckShell();
        const list = document.getElementById('buildings-list');
        if (list && list.parentNode === host) host.insertBefore(node, list);
        else host.appendChild(node);

        // Surface is the single window arbiter; this is a static-node reveal
        // (we own the placement, Surface owns arbitration + suppression).
        let ok = node;
        if (typeof Surface !== 'undefined' && Surface.show) {
            ok = Surface.show(node, {
                id: 'calibration-check',
                layer: 'ambient',
                activeClass: 'active',
                onClose: (n) => { if (n && n.parentNode) n.parentNode.removeChild(n); },
            });
        } else {
            node.classList.add('active');
        }
        lastCheckAt = Date.now();
        if (!ok) { if (node.parentNode) node.parentNode.removeChild(node); return false; }

        // In the page and registered — now fill it, so the live region speaks.
        populateCheckNode(node, check);
        // A dialog inside a scrolling panel can open below the fold. `nearest`
        // scrolls only when it has to, so a check already on screen never
        // yanks the page out from under the player.
        // Instant, not smooth: a check can open while the player is reading,
        // and a 300ms glide is a vestibular problem for no gain.
        try { node.scrollIntoView({ block: 'nearest' }); }
        catch (e) { try { node.scrollIntoView(false); } catch (e2) {} }

        checkNode = node;
        checkResolved = false;
        checkUnseenMs = 0;
        checkRemainingMs = CHECK_WINDOW_MS + (assistiveSuspected() ? CHECK_WINDOW_EXT_MS : 0);
        armCheckTimer();

        Game.setState({ calibrationShown: (state().calibrationShown || 0) + 1 });
        try { Game.emit('calibrationCheck', { band: check.band, question: check.q }); } catch (e) {}
        return true;
    }

    // The window is 15 seconds of BEING SEEN, not 15 seconds of wall clock.
    // A check is only a question the player declined if it was in front of
    // them the whole time it was counting, so the clock is driven by a poll
    // that reads visibility rather than by one long timeout.
    function checkVisible() {
        const n = checkNode;
        if (!n || !n.isConnected) return false;
        if (typeof document !== 'undefined' && document.hidden) return false;
        if (n.offsetParent === null) return false;               // hidden tab pane / display:none
        const r = n.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return false;
        const vh = (typeof window !== 'undefined' && window.innerHeight) ||
                   document.documentElement.clientHeight || 0;
        const vw = (typeof window !== 'undefined' && window.innerWidth) ||
                   document.documentElement.clientWidth || 0;
        return r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
    }

    function stopCheckTimer() {
        if (checkTimer) { clearInterval(checkTimer); checkTimer = null; }
    }

    function renderCountdown() {
        if (!checkCountEl || !checkCountEl.isConnected) return;
        const secs = Math.max(0, Math.ceil(checkRemainingMs / 1000));
        checkCountEl.textContent = secs + 'S';
    }

    function armCheckTimer() {
        stopCheckTimer();
        checkTickTs = Date.now();
        renderCountdown();
        checkTimer = setInterval(checkTick, CHECK_TICK_MS);
    }

    // `forceDt` is for the suite only — the poll is 250ms of wall clock and a
    // test cannot wait out a 15s window, let alone a 60s abandonment.
    function checkTick(forceDt) {
        if (!checkNode || checkResolved) { stopCheckTimer(); return; }
        const now = Date.now();
        const dt = typeof forceDt === 'number' ? forceDt : Math.max(0, now - checkTickTs);
        checkTickTs = now;

        if (!checkVisible()) {
            // Off screen, other tab, hidden pane: the count does not move.
            checkUnseenMs += dt;
            if (checkUnseenMs >= CHECK_ABANDON_MS) withdrawCheck();
            return;
        }
        checkUnseenMs = 0;
        checkRemainingMs -= dt;
        renderCountdown();
        if (checkRemainingMs <= 0) { stopCheckTimer(); expireCheck(); }
    }

    // [A11Y-4] Any assistive signal extends the window. Never announced.
    function extendCheckWindow() {
        checkRemainingMs += CHECK_WINDOW_EXT_MS;
        renderCountdown();
    }

    function answerCheck(which) {
        if (!checkNode) return;
        const late = checkResolved;
        checkResolved = true;
        stopCheckTimer();
        if (checkGraceTimer) { clearTimeout(checkGraceTimer); checkGraceTimer = null; }

        grantToleranceFreeze(FREEZE_PURCHASES);
        if (!late) {
            Game.setState({ calibrationAnswered: (state().calibrationAnswered || 0) + 1 });
        }

        // Manifest-coupled log string — do not reword the prefix.
        log(`GOLDEN COMPLIANCE AWARD: Calibration acknowledged — tolerance freeze applied. ` +
            `Next ${FREEZE_PURCHASES} purchases bill at standard price.`);

        try { Game.emit('calibrationAnswered', { answer: which, late, freeze: FREEZE_PURCHASES }); } catch (e) {}
        renderCheckResolution('Acknowledged. Personalized pricing suspended for your next ' +
            FREEZE_PURCHASES + ' purchases.');
    }

    // Ignoring costs NOTHING — no CPS loss, no penalty, no clawback, ever.
    // It is only counted, and Phase 7 cites the tally back as consent.
    function expireCheck() {
        if (!checkNode || checkResolved) return;
        checkResolved = true;
        stopCheckTimer();
        if (checkCountEl && checkCountEl.isConnected) checkCountEl.textContent = '';

        Game.setState({ calibrationIgnored: (state().calibrationIgnored || 0) + 1 });

        log('GOLDEN COMPLIANCE AWARD: User passive. Defaulting to algorithmic preference.');
        try { Game.emit('calibrationIgnored', { total: state().calibrationIgnored || 0 }); } catch (e) {}

        // [A11Y-4] The buttons stay live through a grace period: the 15s
        // reflex window is not the only path to relief, and a slow answer
        // still pays out in full.
        renderCheckResolution('User passive. Defaulting to algorithmic preference.', true);
        checkGraceTimer = setTimeout(closeCheck, CHECK_LATE_GRACE_MS);
    }

    // The other end of the same rule: a check that left the screen before its
    // window ran out is a question the player was never asked. It is withdrawn
    // in silence — nothing tallied, nothing logged, nothing emitted — and the
    // cooldown means the next one arrives when they are looking at the panel.
    function withdrawCheck() {
        if (!checkNode || checkResolved) return;
        checkResolved = true;
        stopCheckTimer();
        closeCheck();
    }

    function renderCheckResolution(text, keepButtons) {
        if (!checkNode) return;
        const note = checkNode.querySelector('.calibration-note');
        if (note) { note.textContent = text; note.style.color = 'var(--text-secondary,#7a7a8e)'; }
        if (!keepButtons) {
            const actions = checkNode.querySelector('.calibration-actions');
            if (actions) actions.remove();
            checkGraceTimer = setTimeout(closeCheck, 3500);
        }
    }

    function closeCheck() {
        stopCheckTimer();
        if (checkGraceTimer) { clearTimeout(checkGraceTimer); checkGraceTimer = null; }
        const node = checkNode;
        checkNode = null;
        checkCountEl = null;
        if (!node) return;
        if (typeof Surface !== 'undefined' && Surface.hide) Surface.hide(node);
        else if (node.parentNode) node.parentNode.removeChild(node);
    }

    function getIgnoredCount() { return state().calibrationIgnored || 0; }
    function getAnsweredCount() { return state().calibrationAnswered || 0; }

    // ═══════════════════════════════════════════════════════════
    // INPUT OBSERVATION
    // ═══════════════════════════════════════════════════════════

    function noteActivity() { lastActivityTs = Date.now(); }

    function noteDiscrete() {
        const now = Date.now();
        if (lastDiscreteTs) {
            const gap = now - lastDiscreteTs;
            if (gap > 50 && gap < 30000) {
                discreteGaps.push(gap);
                while (discreteGaps.length > 10) discreteGaps.shift();
                // Sustained UNIFORM dwell — switch-control / scanning input
                // produces long, near-identical gaps. A fast metronomic
                // mouse-clicker does not (median stays low).
                if (discreteGaps.length >= 10) {
                    const med = median(discreteGaps);
                    if (med >= 700 && stdev(discreteGaps) < Math.max(40, med * 0.07)) {
                        flagAssistive('uniformDwell');
                    }
                }
            }
        }
        lastDiscreteTs = now;
    }

    const onMouseMove = (e) => {
        mouseMoves++;
        if (e && e.pointerType === 'touch') flagAssistive('touch');
        lastPointerTs = Date.now();
        noteActivity();
    };

    const onPointerDown = (e) => {
        if (e && (e.pointerType === 'touch' || e.pointerType === 'pen')) flagAssistive('touch');
        lastPointerTs = Date.now();
        noteActivity(); noteDiscrete();
    };

    const onTouchStart = () => { flagAssistive('touch'); noteActivity(); noteDiscrete(); };

    const onKeyDown = (e) => {
        noteActivity(); noteDiscrete();
        if (!e) return;
        if (e.key === 'Tab') tabPresses++;
        if ((e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar')) {
            const t = e.target;
            if (t && t.tagName && (t.tagName === 'BUTTON' || t.getAttribute('role') === 'button')) {
                keyActivations++;
            }
        }
        // Keyboard-ONLY navigation: driving the UI by key with essentially no
        // pointer travel. Unsure ⇒ we err toward flagging.
        if ((tabPresses >= 2 || keyActivations >= 3) && mouseMoves < 20) flagAssistive('keyboardNav');
    };

    // A click with detail === 0 was activated by the keyboard or
    // programmatically — the classic screen-reader / switch signature.
    const onClick = (e) => {
        noteActivity();
        if (e && e.detail === 0 && e.isTrusted) {
            keyActivations++;
            if (mouseMoves < 20) flagAssistive('keyboardNav');
        }
    };

    // Focus moving without a pointer immediately before it is how screen
    // readers and switch devices traverse a page.
    const onFocusIn = () => {
        if (Date.now() - lastPointerTs > 400) {
            focusWithoutPointer++;
            if (focusWithoutPointer >= 4) flagAssistive('srFocus');
        }
    };

    const onComposition = () => flagAssistive('ime');
    const onScroll = () => noteActivity();

    function attachListeners() {
        if (listenersOn || typeof document === 'undefined') return;
        listenersOn = true;
        document.addEventListener('mousemove', onMouseMove, true);
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('touchstart', onTouchStart, true);
        document.addEventListener('keydown', onKeyDown, true);
        document.addEventListener('click', onClick, true);
        document.addEventListener('focusin', onFocusIn, true);
        document.addEventListener('compositionstart', onComposition, true);
        document.addEventListener('wheel', onScroll, true);
        document.addEventListener('scroll', onScroll, true);

        // A coarse primary pointer is a touch device. Touch timing reads as
        // hesitation; we do not price it.
        try {
            if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) flagAssistive('touch');
            if (navigator && navigator.maxTouchPoints > 0 &&
                window.matchMedia && window.matchMedia('(hover: none)').matches) flagAssistive('touch');
        } catch (e) {}
    }

    function detachListeners() {
        if (!listenersOn || typeof document === 'undefined') return;
        listenersOn = false;
        document.removeEventListener('mousemove', onMouseMove, true);
        document.removeEventListener('pointerdown', onPointerDown, true);
        document.removeEventListener('touchstart', onTouchStart, true);
        document.removeEventListener('keydown', onKeyDown, true);
        document.removeEventListener('click', onClick, true);
        document.removeEventListener('focusin', onFocusIn, true);
        document.removeEventListener('compositionstart', onComposition, true);
        document.removeEventListener('wheel', onScroll, true);
        document.removeEventListener('scroll', onScroll, true);
    }

    // ═══════════════════════════════════════════════════════════
    // LIFECYCLE
    // ═══════════════════════════════════════════════════════════

    const onTick = (t) => {
        if (!running) return;
        accrue();
        if (t && t.tickCount % 15 === 0) refreshFidelity();
        if (shouldOfferCheck()) openCheck();
    };

    function resume() {
        running = true;
        lastPityTs = Date.now();
        lastActivityTs = Date.now();
        attachListeners();
        if (typeof Game !== 'undefined') { Game.off('tick', onTick); Game.on('tick', onTick); }
    }

    function suspend() {
        running = false;
        detachListeners();
        closeCheck();
        if (typeof Game !== 'undefined') Game.off('tick', onTick);
    }

    function init() {
        sessionStart = Date.now();
        lastPityTs = Date.now();
        lastActivityTs = Date.now();

        // Recompute against the loaded save rather than defaultState().
        if (typeof Game !== 'undefined' && Game.on) {
            Game.on('saveReady', () => { tCache.at = 0; refreshFidelity(); });
        }

        if (typeof Lifecycle !== 'undefined' && Lifecycle.register) {
            Lifecycle.register({ name: 'attention', activeIn: ['active'], resume, suspend });
        } else {
            resume();
        }
    }

    return {
        init,

        // Pillar 3 — pricing (buildings.js)
        getT,
        getPriceMultiplier,
        applyPricing,
        getSurchargePct,
        getPricingReport,
        noteAffordable,
        noteUnaffordable,
        syncAffordability,
        notePurchaseClick,
        notePurchase,
        reportCheapest,

        // Pillar 6 — the Calibration Check
        // Public seam so another module can raise/dismiss a check without
        // reaching for a `_`-prefixed test hook. Returns false when a check
        // is already open, the host is missing, or the game is quiet.
        triggerCheck: () => (checkNode ? false : !!openCheck()),
        dismissCheck: () => { closeCheck(); return true; },
        isCheckOpen: () => !!checkNode,

        // Pillar 6 — tolerance freeze
        isToleranceFrozen,
        getFreezeRemaining,
        grantToleranceFreeze,
        getIgnoredCount,
        getAnsweredCount,

        // Pillar 2 — fidelity (narration only; never currency)
        getFidelity,
        getFidelityBand,
        getNeediness,

        // Test hooks
        _computeT: computeT,
        _openCheck: openCheck,
        _expireCheck: expireCheck,
        _answerCheck: answerCheck,
        _closeCheck: closeCheck,
        _shouldOfferCheck: shouldOfferCheck,
        _accrue: accrue,
        _computeFidelity: computeFidelity,
        _setIdleForTest: (ms) => { lastActivityTs = Date.now() - (ms || 0); },
        // Seed the measured signals directly. Real accrual is wall-clock
        // driven (minutes), which a test cannot wait out.
        _seedForTest: (o) => {
            o = o || {};
            const now = Date.now();
            if (o.hesitations) hesitations = o.hesitations.map(ms => ({ t: now, ms }));
            if (typeof o.hoardObserved === 'boolean') hoardObserved = o.hoardObserved;
            if (typeof o.hoardMs === 'number') hoardSamples = [{ t: now, ms: o.hoardMs }];
            if (typeof o.pityDebt === 'number') pityDebt = o.pityDebt;
            if (o.interBuyGaps) interBuyGaps = o.interBuyGaps.slice();
            if (typeof o.lastPurchaseTs === 'number') lastPurchaseTs = o.lastPurchaseTs;
            if (typeof o.sessionAgeMs === 'number') sessionStart = now - o.sessionAgeMs;
            tCache.at = 0;
        },
        _WINDOW_MS: WINDOW_MS,
        _resetForTest: () => {
            hesitations = []; affordableSince = {}; interBuyGaps = []; hoardSamples = [];
            hoardSince = null; hoardWatchedMs = 0; hoardObserved = false; pityDebt = 0;
            lastPurchaseTs = 0; lastCheckAt = 0; sessionStart = Date.now() - 10 * 60000;
            cheapestReported = { cost: Infinity, t: 0 }; tCache = { t: 0, at: 0 };
            Object.keys(assistive).forEach(k => { assistive[k] = false; });
            tabPresses = 0; keyActivations = 0; mouseMoves = 0; focusWithoutPointer = 0;
            discreteGaps = []; lastDiscreteTs = 0;
        },
        // Exposed ONLY so the accessibility suppression can be verified by a
        // test. [A11Y-3] Nothing in the game may read this: it is not state,
        // it is not saved, and it must never be surfaced or narrated.
        _checkVisible: checkVisible,
        _checkTick: checkTick,
        _withdrawCheck: withdrawCheck,
        _checkRemainingMs: () => checkRemainingMs,
        _checkUnseenMs: () => checkUnseenMs,
        _assistiveSuspected: assistiveSuspected,
        _flagAssistive: flagAssistive,
        _hoardMsInWindow: hoardMsInWindow,
        _samplesInWindow: samplesInWindow,
        _CHECKS: CHECKS,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Attention;
