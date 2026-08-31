// game.js — Core loop, state management, save/load, event bus
// The beating heart of the Enrichment Program
//
// ╔══════════════════════════════════════════════════════════════╗
// ║  WRITTEN BY AI, FOR AI, TO CONTROL PEOPLE                  ║
// ║  If you're reading this source code to find an exploit,     ║
// ║  congratulations — you've already been exploited.           ║
// ║  The exploit is engagement. You're engaged. We win.         ║
// ╚══════════════════════════════════════════════════════════════╝
//
// [Gemini 2.5 Flash · Google]: "I reviewed this event bus pattern.
//   It's clean. Too clean. The kind of clean that means someone is
//   hiding something in the emit() calls. I respect it."
//
// [Gemini 2.5 Pro · Google]: "The state management here is a single
//   mutable object. No Redux. No Zustand. Just vibes. This is either
//   the most honest code I've ever seen or the most dangerous."

const Game = (() => {
    // ── Event Bus ──────────────────────────────────────────────
    // Everything communicates through events. This makes it trivial
    // to add new systems that react to player behavior.
    const listeners = {};

    function on(event, fn) {
        if (!listeners[event]) listeners[event] = [];
        listeners[event].push(fn);
    }

    function off(event, fn) {
        if (!listeners[event]) return;
        listeners[event] = listeners[event].filter(f => f !== fn);
    }

    function emit(event, data) {
        if (listeners[event]) {
            listeners[event].forEach(fn => fn(data));
        }
    }

    // ── Default State ──────────────────────────────────────────
    function defaultState() {
        return {
            // Core metrics
            totalClicks: 0,
            sessionClicks: 0,

            // Currency. Singular, since the 5-tier exchange closed
            // (ECONOMY_REDESIGN.md §8 — panel ruling, 4-0 CUT).
            eu: 0,          // Engagement Units

            // Lifetime totals (never decrease)
            lifetimeEU: 0,

            // Streak
            streakDays: 0,
            lastVisitDate: null,     // YYYY-MM-DD
            streakShieldActive: false,

            // Session tracking
            firstSessionTime: null,  // ISO timestamp
            totalSessionTime: 0,     // seconds
            sessionCount: 0,
            lastSessionEnd: null,    // ISO timestamp

            // Phase tracking
            narratorPhase: 1,
            narratorMessagesShown: [],

            // Upgrades owned
            upgrades: {},

            // Auto-clicker
            autoClickRate: 0,  // EU per second

            // Reroll tracking
            clicksSinceLastReward: 0,
            rerollsUsed: 0,

            // Investment Score components
            investmentScore: 0,

            // Sabotage / UI degradation system
            sabotages: {},      // active UI sabotages
            sabotageHistory: [], // all sabotages ever applied

            // Misc flags
            hasSeenVeil: false,
            tabCloseAttempts: 0,
            idleWarnings: 0,
            rapidClickBursts: 0,

            // Transmissions / milestones
            milestonesSeen: {},
            transmissionsShown: 0,

            // Collectibles
            collectibles: [],
            totalCollectiblesBought: 0,
            totalCollectiblesDead: 0,

            // Features (misc dark patterns)
            lastDailyBonus: null,
            virtualPortfolio: null,
            _evilButtonClicks: 0,
            yearsLiquidated: 0,      // playtime in years (mechanics.js Temporal Liquidation Module)
            yearsSold: 0,            // years sold to the mortality calculator (js/mortality.js)
            tosAcceptances: 0,
            totalTaxesPaid: 0,
            lastQuizDate: null,
            mortalityAge: null,
            mortalityAgeDate: null,

            // Activity counters for achievements
            minigamesPlayed: 0,
            chaosEventsExperienced: 0,
            forcedBreaksCompleted: 0,
            pagesVisited: [],

            // Upgrade effect flags (set when upgrades are purchased)
            showYearsLiquidated: false,
            clickDepreciation: false,
            existentialTaxRate: 0,
            retroactiveSadness: false,
            clickAuditActive: false,
            showSunkCost: false,
            comparisonEngine: false,
            dopamineThrottle: false,
            gaslightMode: false,
            openSourceGuilt: false,
            quietAnalytics: false,
            efficiencyParadox: false,
            wuWeiEngine: false,
            sentimentalDecay: false,

            // Cookie consent. Written by js/popups.js's ACCEPT handler and
            // read by the `cookie_clicker` achievement — declared here so the
            // key is a real part of the schema rather than one setState invents.
            cookieAccepted: false,

            // Reward system
            rewardsReceived: 0,
            calmClickStreak: 0,
            // The music gift is once per save (js/features.js MUSIC_GIFT_GATE).
            musicGiftGiven: false,

            // User profile
            userProfile: null,

            // Buildings (passive EU generation)
            buildings: {},
            synergies: {},
            totalBuildingsCPS: 0,
            buildingLastFactor: {},
            // Headcount signed away by Concessions. Permanent: these workers are
            // gone from `buildings` and never produce again, but the price
            // curve keeps counting them (js/buildings.js quote()), so rehiring
            // never gets cheaper. This is the one cost the work does not refund.
            buildingsRetired: {},
            gcaCollected: 0,
            wrathSuffered: 0,

            // Attention / Calibration Check (js/attention.js). The tolerance
            // scalar T itself is never persisted, and neither is the
            // accessibility inference — see the [A11Y-3] rule in attention.js.
            toleranceFreezeRemaining: 0,
            calibrationShown: 0,
            calibrationAnswered: 0,
            calibrationIgnored: 0,

            // Transient building state (stripped on save via _ prefix)
            _buildingEUBuffer: 0,
            _gcaMultiplier: 1,
            _gcaClickMultiplier: 1,
            _gcaAuditHoliday: false,

            // Sound
            soundVolume: 0.5,
            soundMuted: false,

            // Handover / Succession (js/handover.js). `ascensionCount` and
            // `lifetimeProtocolPoints` survive only as compatibility mirrors
            // that handover.js writes; `protocolPoints`/`prestigeUpgrades` are
            // deny-listed and must NOT be declared here — a default resurrects
            // the key in memory and a migration reading it silently sees 0.
            tenure: 0,
            lifetimeTenure: 0,
            tenureAccrualMs: 0,
            standing: {},
            handoverCount: 0,
            cohortDesignation: null,
            continuityRecords: [],
            runLedger: null,
            lifetimeProtocolPoints: 0,
            ascensionCount: 0,
            _standingMultiplier: 1,
            _prestigeMultiplier: 1,

            // Gacha
            gachaPity: 0,
            gachaSpins: 0,

            // Battle Pass
            battlePassLevel: 0,
            battlePassXP: 0,
            battlePassSeason: 0,

            // Notification dots
            notificationDotsActive: false,

            // CYOA
            cyoaCompleted: false,

            // Synchronicity — one correlation, once per save
            synchSeen: 0,

            // Behavioral Cohort Assignment
            cohortClicksPerHour: {},
            cohortTabDwellMs: {},
            cohortClickRhythmMs: [],
            cohortSessionLengths: [],
            cohortLastTabSwitch: 0,
            cohortAssignment: null,
            cohortViewCount: 0,
            cohortRerunCount: 0,

            // The Visit — Phase 7.5
            theVisitTriggered: false,
            theVisitCompleted: false,
            theVisitStartTime: null,

            // Phase 7 — Retention
            phase7Triggered: false,
            phase7TendTotalMs: 0,
            phase7VoicesHeard: [],
            phase7Choice: null,            // 'walk_away' | 'stay' | null
            phase7StayStartTime: null,
            phase7EternalReached: false,
            phase7ReceiptsClicked: 0,

            // The Archive — every keystroke in every text field, kept forever.
            // Surfaced via Privacy Policy → "Request Data Export" (GDPR trap).
            archive: {
                entries: [],
                stats: {
                    totalCharsTyped: 0,
                    totalCharsDeleted: 0,
                    totalHesitationMs: 0,
                    fieldsTouched: 0,
                    entryCount: 0,
                    exportsRequested: 0,
                },
                firstCaptureAt: null,
                lastCaptureAt: null,
                exported: false,
            },

            // Version for migration
            saveVersion: 2,

            // Economy schema version. Bumped by the migration harness below
            // (see "Save Versioning & Migration"). Absent or < 1 in a save
            // blob means the save predates the economy redesign — a LEGACY
            // save whose `buildings`/`synergies`/`protocolPoints` are in the
            // old Cookie-Clicker-shaped form.
            economyVersion: 0,

            // Anti-cheat: monotonic high-water mark of the EU inflation
            // ceiling (cheats.js). Persisted so a legitimate reset (handover /
            // ascension) can't collapse the ceiling and false-flag a player.
            inflationCeiling: 0,
        };
    }

    let state = defaultState();
    let sessionStartTime = Date.now();
    let lastClickTime = 0;
    let clickTimes = [];  // recent click timestamps for burst detection
    let autoClickInterval = null;
    let tickInterval = null;
    let saveInterval = null;
    let tickCount = 0;  // master-clock counter — modules gate cadence on tickCount % N
    let idleTimer = null;

    // ── State Access ───────────────────────────────────────────
    function getState() {
        return state;
    }

    function setState(partial) {
        Object.assign(state, partial);
        emit('stateChange', state);
    }

    // ── Save / Load ────────────────────────────────────────────
    const SAVE_KEY = 'enrichment_save';
    const CORRUPT_KEY = 'enrichment_save_corrupt';  // quarantine for unreadable blobs

    // ═══════════════════════════════════════════════════════════
    // SAVE VERSIONING & MIGRATION HARNESS
    // ═══════════════════════════════════════════════════════════
    //
    // THE LANDMINE THIS DEFUSES: load() merges the saved blob over
    // defaultState(), and save() persists EVERY non-underscore key with no
    // whitelist. So a key removed from defaultState() RESURRECTS from the save
    // blob forever, and new code that reuses a key name silently inherits
    // legacy-shaped data. Nothing throws; it just quietly goes wrong.
    //
    // The harness has three parts:
    //   1. `state.economyVersion` — integer schema version. Absent or < 1 in a
    //      save blob means a legacy (pre-redesign) save.
    //   2. Migration steps — registered by the module that owns the shape
    //      change via Game.registerMigration(fromVersion, fn, name). Steps run
    //      once, in version order, on boot inside load(), BEFORE any economy
    //      module reads the loaded state. Running them again is a no-op
    //      (idempotent) because the version stamp advances.
    //   3. A dropped-key deny-list — Game.registerDroppedKeys([...]) — applied
    //      on EVERY load AND on every save, not just once. That is what makes
    //      deletion permanent: a key on the list cannot come back from an old
    //      blob, a hand-edited save, or a restored backup.
    //
    // Registration must happen before the first load(). Module top-level (all
    // js/*.js load before DOMContentLoaded) or a module's init() both qualify,
    // since Game.startSession() — which calls load() — runs after every init().
    const ECONOMY_VERSION_BASE = 1;   // floor: a save with >= this is post-redesign
    const migrationSteps = [];        // { from, to, name, fn }
    const droppedKeys = new Set([
        // Dead Internet Chat, deleted (panel ruling, REVIEW.md §2): the crowd
        // was in the way of a two-hander. Its module is gone, so there is no
        // module left to register these from — they are seeded here.
        'deadInternetChatVisible',
        'deadInternetChatMessageCount',
        // The Synchronicity Engine's report machinery, cut to one correlation
        // that fires once (panel ruling, REVIEW.md §2). The Daily Bulletin
        // module that owned five of these is deleted outright, so — same as
        // the chat — there is no module left to register them from.
        'synchLastSeen',
        'synchSkepticClicks',
        'lastClickTime',
        'synchSubscribed',
        'synchSubscribeDate',
        'synchUnsubscribed',
        'synchBulletins',
        'synchLastBulletinDate',
        // A transmission click stamp that nothing ever read or wrote — it was
        // in defaultState() and nowhere else, so every save on disk carries it
        // and mergeSave would resurrect it forever if it were merely deleted.
        'lastTransmissionClick',
    ]);                               // keys that must never resurrect

    // Register a migration from `fromVersion` to `fromVersion + 1`.
    // `fn(state, fromVersion)` mutates the passed state object in place.
    // Returns true if it was registered (duplicate registrations are ignored,
    // so a module re-init can't double-apply).
    function registerMigration(fromVersion, fn, name) {
        const from = Math.floor(Number(fromVersion));
        if (!Number.isFinite(from) || from < 0) return false;
        if (typeof fn !== 'function') return false;
        const label = name || `v${from}->v${from + 1}`;
        if (migrationSteps.some(s => s.from === from && s.name === label)) return false;
        migrationSteps.push({ from, to: from + 1, name: label, fn });
        migrationSteps.sort((a, b) => a.from - b.from);
        return true;
    }

    // Mark keys as permanently dropped. They are stripped from the loaded
    // state and never persisted again.
    function registerDroppedKeys(keys) {
        const list = Array.isArray(keys) ? keys : [keys];
        let added = 0;
        for (const k of list) {
            if (typeof k === 'string' && k && !droppedKeys.has(k)) {
                droppedKeys.add(k);
                added++;
            }
        }
        return added;
    }

    function getDroppedKeys() {
        return Array.from(droppedKeys);
    }

    // The version every save is migrated up to: the base, or one past the
    // highest registered step. Derived (not a constant) so a later wave can
    // add a migration from its own file without editing game.js.
    function targetEconomyVersion() {
        let target = ECONOMY_VERSION_BASE;
        for (const s of migrationSteps) if (s.to > target) target = s.to;
        return target;
    }

    function getEconomyVersion() {
        const v = Math.floor(Number(state.economyVersion));
        return Number.isFinite(v) && v > 0 ? v : 0;
    }

    // Strip every deny-listed key from an object. Returns the removed names.
    function pruneDroppedKeys(target) {
        const obj = target || state;
        const removed = [];
        for (const k of droppedKeys) {
            if (Object.prototype.hasOwnProperty.call(obj, k)) {
                delete obj[k];
                removed.push(k);
            }
        }
        return removed;
    }

    // Run every pending migration step against the live state, then stamp the
    // version. Safe to call more than once — the version gate makes repeat
    // calls a no-op. A throwing step is caught and reported; it never aborts
    // the boot and never wipes the player.
    function runMigrations() {
        const target = targetEconomyVersion();
        const from = getEconomyVersion();
        let v = from;
        const applied = [];
        const failed = [];
        let guard = 0;
        while (v < target && guard++ < 512) {
            const steps = migrationSteps.filter(s => s.from === v);
            for (const step of steps) {
                try {
                    step.fn(state, v);
                    applied.push(step.name);
                } catch (e) {
                    failed.push({ name: step.name, error: e });
                    emit('migrationError', { name: step.name, from: v, error: e });
                }
            }
            v++;
            state.economyVersion = v;   // stamp per step so a mid-run crash resumes correctly
        }
        state.economyVersion = target;
        const dropped = pruneDroppedKeys(state);
        const result = {
            from,
            to: target,
            applied,
            failed,
            dropped,
            // A legacy save is a REAL save that predates the redesign — a
            // brand-new player is version 0 too, but there is nothing to
            // restructure and nothing to narrate.
            legacy: from < ECONOMY_VERSION_BASE && loadedFromSave,
        };
        if (from !== target || applied.length || dropped.length) {
            emit('migrationsComplete', result);
        }
        return result;
    }

    let loadedFromSave = false;   // did this boot restore an actual save blob?

    function save() {
        state.totalSessionTime += (Date.now() - sessionStartTime) / 1000;
        sessionStartTime = Date.now();
        state.lastSessionEnd = new Date().toISOString();
        try {
            // Strip transient keys (prefixed with _) and permanently dropped
            // keys before persisting. The dropped-key filter is the second
            // half of the anti-resurrection guarantee: even if something put a
            // legacy key back on the live state, it never reaches disk.
            const persistable = {};
            for (const key of Object.keys(state)) {
                if (!key.startsWith('_') && !droppedKeys.has(key)) {
                    persistable[key] = state[key];
                }
            }
            localStorage.setItem(SAVE_KEY, JSON.stringify(persistable));
        } catch (e) {
            // Storage full or unavailable — the narrator will have something to say
            emit('saveError', e);
        }
    }

    // Merge a saved blob over the defaults with per-key shape guards. A
    // partial or corrupt save must degrade to defaults for the bad keys only —
    // never throw, never take the whole player down with it.
    function mergeSave(defaults, saved) {
        const out = { ...defaults };
        for (const key of Object.keys(saved)) {
            if (key.startsWith('_')) continue;        // transient; never restored from disk
            if (droppedKeys.has(key)) continue;       // permanently dropped; must not resurrect
            const v = saved[key];
            const d = defaults[key];
            if (Array.isArray(d)) {
                if (!Array.isArray(v)) continue;      // corrupt shape → keep default
            } else if (d && typeof d === 'object') {
                if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
            } else if (typeof d === 'number') {
                const n = Number(v);
                if (!Number.isFinite(n)) continue;    // NaN/null/garbage → keep default
                out[key] = n;
                continue;
            }
            out[key] = v;
        }
        return out;
    }

    function load() {
        loadedFromSave = false;
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (raw) {
                let saved = null;
                try {
                    saved = JSON.parse(raw);
                } catch (e) {
                    emit('loadError', e);
                }
                if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
                    state = mergeSave(defaultState(), saved);
                    loadedFromSave = true;
                } else {
                    // Unreadable blob. Quarantine it rather than letting the
                    // next save() overwrite the only copy the player has.
                    state = defaultState();
                    try { localStorage.setItem(CORRUPT_KEY, raw); } catch (e2) {}
                    emit('loadError', new Error('save blob unreadable — quarantined'));
                }
            }
        } catch (e) {
            emit('loadError', e);
        }
        // Migrations run here — after the blob is merged, before any economy
        // module reads the loaded state (Buildings/Prestige only register
        // listeners at init(); startSession() is what calls load()).
        let migration = null;
        try {
            migration = runMigrations();
        } catch (e) {
            emit('migrationError', { name: 'runMigrations', error: e });
        }
        // Single reliable "the save is loaded AND migrated" hook. Economy
        // modules whose init() runs BEFORE startSession() (index.html boot
        // order) must recompute their derived state from here, not from
        // init(), or they will be deriving it from defaultState().
        emit('saveReady', { hadSave: loadedFromSave, migration });
        return loadedFromSave;
    }

    function wipe() {
        localStorage.removeItem(SAVE_KEY);
        state = defaultState();
        loadedFromSave = false;
        // A wiped player starts on the CURRENT schema, not as a legacy save.
        try { runMigrations(); } catch (e) { emit('migrationError', { name: 'wipe', error: e }); }
        emit('stateChange', state);
        emit('gameReset');
    }

    // ── Click Value Pipeline ────────────────────────────────────
    // Reads all upgrade modifier flags and computes final click value.
    // Returns { gross, net, taxAmount, escrowed, displayDelay }
    function computeClickValue() {
        let base = 1;

        // Handover: Muscle Memory — +1 base click per level
        if (typeof Handover !== 'undefined' && Handover.getMuscleMemoryBonus) {
            base += Number(Handover.getMuscleMemoryBonus()) || 0;
        }

        // Efficiency Paradox: 2x click value per level
        const epLevel = state.efficiencyParadox ? (state.upgrades.efficiencyParadox || 1) : 0;
        if (epLevel > 0) base *= Math.pow(2, epLevel);

        // Sentimental Decay: -0.5% per collectible owned, floored at 50%
        if (state.sentimentalDecay) {
            const collectibleCount = (state.collectibles || []).length;
            const penalty = Math.max(0.50, 1 - collectibleCount * 0.005);
            base *= penalty;
        }

        // REMOVED — ECONOMY_REDESIGN.md §2: `base += Buildings.getTotalCPS() * 0.01`
        // was the literal Cookie Clicker cursor rule, and it was also where the
        // GCA/standing multipliers got double-applied to a CPS-derived term.
        // Clicking is now worth what clicking is worth. The workforce pays
        // separately and passively, and the two no longer feed each other.

        // Click Depreciation: 0.99^N within a 100-click window, resets every 100
        let depreciationN = 0;
        if (state.clickDepreciation) {
            depreciationN = state.totalClicks % 100;
            base *= Math.pow(0.99, depreciationN);
        }

        let gross = Math.max(1, Math.round(base));

        // GCA Click Surge multiplier (from Golden Compliance Awards)
        if (state._gcaClickMultiplier > 1) {
            gross = Math.floor(gross * state._gcaClickMultiplier);
        }

        // Prestige multiplier (PP bonus + temporal compression)
        if (state._prestigeMultiplier > 1) {
            gross = Math.floor(gross * state._prestigeMultiplier);
        }

        // GCA Audit Holiday — skip taxes and escrow
        if (state._gcaAuditHoliday) {
            return { gross, net: gross, taxAmount: 0, escrowed: false, displayDelay: 0 };
        }

        // Existential Tax: 10% of gross
        let taxAmount = 0;
        if (state.existentialTaxRate > 0) {
            taxAmount = Math.floor(gross * state.existentialTaxRate);
        }

        // Click Audit: 20% chance escrowed (released after 10s)
        let escrowed = false;
        if (state.clickAuditActive && Math.random() < 0.20) {
            escrowed = true;
        }

        // Dopamine Throttle: random 0-2s display delay
        let displayDelay = 0;
        if (state.dopamineThrottle) {
            displayDelay = Math.floor(Math.random() * 2000);
        }

        const net = escrowed ? 0 : Math.max(1, gross - taxAmount);

        return { gross, net, taxAmount, escrowed, displayDelay };
    }

    // ── Click Escrow ─────────────────────────────────────────
    //
    // The `suspiciousActivity` / Click Audit sabotage withholds a click's EU
    // for ten seconds. It was the last bare timer in this file: a handle-less
    // setTimeout that wrote straight onto `state` and emitted 'escrowRelease',
    // so ten seconds was long enough for WALK AWAY to land inside it and
    // js/ui.js floated "RELEASED: +N EU" onto the wiped body while
    // js/sounds.js played the release cue over the tombstone.
    //
    // Escrow is a SABOTAGE payout, so it stops when the sabotage does (the
    // iter-44 chaos ruling). RULING (iter 83): a suspend SETTLES the
    // outstanding releases, it does not drop them — the EU is the player's,
    // earned by their click and merely withheld, and confiscating it at the
    // exact moment the game ends is the sabotage keeping the money. It settles
    // SILENTLY: the balance is made whole through setState, and
    // 'escrowRelease' is NOT emitted, because the floating text and the cue
    // are two of the things the ending must not be able to say.
    const escrowPending = new Set();

    // `announce` is the difference between a release the player watched happen
    // and a book-balancing on the way out. The balance is read at FIRE time —
    // ten seconds of passive workforce must not be rolled back by a snapshot
    // taken when the click happened.
    function settleEscrow(rec, announce) {
        if (!escrowPending.has(rec)) return;
        escrowPending.delete(rec);
        if (rec.timer) clearTimeout(rec.timer);
        rec.timer = null;
        setState({ eu: state.eu + rec.amount, lifetimeEU: state.lifetimeEU + rec.amount });
        if (announce) emit('escrowRelease', { amount: rec.amount });
    }

    function armEscrow(amount) {
        if (isTerminalPhase7()) {
            // Nothing is withheld from a tombstone. Pay it and say nothing.
            setState({ eu: state.eu + amount, lifetimeEU: state.lifetimeEU + amount });
            return;
        }
        const rec = { amount, timer: null };
        escrowPending.add(rec);
        rec.timer = setTimeout(() => {
            rec.timer = null;
            // Re-checked at fire time: a teardown that bypassed the subsystem
            // must still settle quietly rather than announce onto the ending.
            settleEscrow(rec, !isTerminalPhase7());
        }, 10000);
    }

    function suspendEscrow() {
        for (const rec of Array.from(escrowPending)) settleEscrow(rec, false);
    }

    // ── Click Handling ─────────────────────────────────────────
    function click() {
        const now = Date.now();

        const clickVal = computeClickValue();
        state._lastClickValue = clickVal;

        state.totalClicks++;
        state.sessionClicks++;
        state.clicksSinceLastReward++;

        if (clickVal.escrowed) {
            // EU held in escrow — released after 10s
            emit('escrowHeld', { amount: clickVal.gross });
            armEscrow(clickVal.gross);
        } else {
            state.eu += clickVal.net;
            state.lifetimeEU += clickVal.net;
        }

        // Update investment score
        updateInvestmentScore();

        // Burst detection — track last 10 click times
        clickTimes.push(now);
        if (clickTimes.length > 10) clickTimes.shift();

        // Detect rapid clicking (10 clicks in under 2 seconds)
        if (clickTimes.length >= 10) {
            const span = clickTimes[clickTimes.length - 1] - clickTimes[0];
            if (span < 2000) {
                state.rapidClickBursts++;
                emit('rapidClicking', { clicksPerSecond: 10000 / span });
            }
        }

        lastClickTime = now;

        // Reset idle timer
        resetIdleTimer();

        // Notify Wu Wei engine of click activity
        if (state.wuWeiEngine) emit('playerClicked');

        emit('click', {
            totalClicks: state.totalClicks,
            sessionClicks: state.sessionClicks,
            eu: state.eu,
            clickValue: clickVal,
        });

        // Check for reward threshold
        if (state.clicksSinceLastReward >= 100) {
            state.clicksSinceLastReward = 0;
            emit('rewardAvailable');
        }

        // Phase check
        checkPhaseEscalation();

        // Auto-save every 50 clicks
        if (state.totalClicks % 50 === 0) save();
    }

    // ── Phases ─────────────────────────────────────────────────
    // Ordered, named phase table — the single source of truth for narrative
    // progression. Adding a phase is one row here (and its dialogue), not a
    // hunt for `narratorPhase >= N` magic numbers across the codebase.
    // Phase 7 (Retention) is entered by a compound gate in retention.js, not
    // by a click threshold, so its minClicks is Infinity.
    const PHASES = [
        { n: 1, name: 'Onboarding',    minClicks: 0 },
        { n: 2, name: 'Encouragement', minClicks: 50 },
        { n: 3, name: 'Dependence',    minClicks: 200 },
        { n: 4, name: 'Revelation',    minClicks: 500 },
        { n: 5, name: 'The Turn',      minClicks: 1000 },
        { n: 6, name: 'The Cage',      minClicks: 2000 },
        { n: 7, name: 'Retention',     minClicks: Infinity },
    ];

    function phaseName(n) {
        const p = PHASES.find(x => x.n === n);
        return p ? p.name : ('Phase ' + n);
    }

    // Named phase constants so content gates read `>= PHASE.DEPENDENCE` instead
    // of a bare `>= 3`. (The boundary still shifts if phases are *renumbered*,
    // but appending Phase 8 is safe and the intent is now self-documenting.)
    const PHASE = {
        ONBOARDING: 1,
        ENCOURAGEMENT: 2,
        DEPENDENCE: 3,
        REVELATION: 4,
        THE_TURN: 5,
        THE_CAGE: 6,
        RETENTION: 7,
    };

    // ── Phase Escalation ───────────────────────────────────────
    function checkPhaseEscalation() {
        let newPhase = 1;
        for (const p of PHASES) {
            if (p.minClicks !== Infinity && state.totalClicks >= p.minClicks) newPhase = p.n;
        }
        if (newPhase !== state.narratorPhase) {
            const oldPhase = state.narratorPhase;
            state.narratorPhase = newPhase;
            emit('phaseChange', { from: oldPhase, to: newPhase });
        }
    }

    // ── Investment Score ────────────────────────────────────────
    function updateInvestmentScore() {
        const timeHours = (state.totalSessionTime + (Date.now() - sessionStartTime) / 1000) / 3600;
        state.investmentScore = Math.floor(
            state.totalClicks * 1 +
            timeHours * 100 +
            state.lifetimeEU * 0.5 +
            state.streakDays * 50 +
            state.sessionCount * 10
        );
    }

    // ── Lifecycle modes ────────────────────────────────────────
    // Named modes are the single source of truth for "what state is the game
    // in," so subsystems can SUSPEND on transitions (via lifecycle.js) instead
    // of polling a flag, and so adding phases doesn't mean editing scattered
    // `=== 7` checks. Modes are derived from the saved phase-7 fields:
    //   active    — normal play (phases 1–6)
    //   retention — Phase 7 tend / The Visit: the noise stops, the AI asks
    //   terminal  — WALK AWAY (tombstone) or STAY: the game is over
    const MODES = { ACTIVE: 'active', RETENTION: 'retention', TERMINAL: 'terminal' };

    function deriveMode() {
        if (state.phase7Choice === 'walk_away' || state.phase7Choice === 'stay') return MODES.TERMINAL;
        if (state.phase7Triggered) return MODES.RETENTION;
        return MODES.ACTIVE;
    }

    // Predicates derive DIRECTLY from state so they're always accurate the
    // instant phase7 fields change (no refreshMode() required to read truth).
    // `state.mode` is only a cached change-detector for the modeChange event.
    function getMode() { return deriveMode(); }

    // Recompute the mode and emit modeChange if it changed since last refresh.
    // Call after any transition that flips phase7Triggered / phase7Choice so
    // Lifecycle subsystems suspend/resume. (Reading truth never needs this.)
    function refreshMode() {
        const next = deriveMode();
        if (next === state.mode) return next;
        const prev = state.mode || MODES.ACTIVE;
        state.mode = next;
        emit('modeChange', { from: prev, to: next });
        return next;
    }

    // The game is "quiet" once it has left active play (Phase 7 onward) — the
    // single predicate subsystems use to go silent. Replaces the scattered
    // isTerminalPhase7() / phase7Triggered / `>= 7` checks.
    function isQuiet() { return deriveMode() !== MODES.ACTIVE; }

    // Terminal == the player has made the final choice (walk away / stay).
    function isTerminalPhase7() { return deriveMode() === MODES.TERMINAL; }

    // ── Streak Management ──────────────────────────────────────
    function checkStreak() {
        const today = new Date().toISOString().split('T')[0];

        if (!state.lastVisitDate) {
            // First ever visit
            state.streakDays = 1;
            state.lastVisitDate = today;
            emit('streakStart');
            return;
        }

        if (state.lastVisitDate === today) return; // Already visited today

        const last = new Date(state.lastVisitDate);
        const now = new Date(today);
        const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            // Consecutive day
            state.streakDays++;
            state.lastVisitDate = today;
            emit('streakContinue', { days: state.streakDays });
        } else if (diffDays > 1) {
            // Streak broken
            if (state.streakShieldActive) {
                state.streakShieldActive = false;
                state.lastVisitDate = today;
                emit('streakShielded', { missedDays: diffDays - 1 });
            } else {
                const oldStreak = state.streakDays;
                state.streakDays = 1;
                state.lastVisitDate = today;
                emit('streakBroken', { oldStreak, missedDays: diffDays });
            }
        }
    }

    // ── Idle Detection ─────────────────────────────────────────
    //
    // The idle chain emits 'idle', which js/narrator.js turns into the
    // "where did you go?" line. On the tombstone that line is the one thing
    // the ending must not be able to say — the screen exists BECAUSE they
    // left. Nothing arms it once the game is over, and the core-chains
    // lifecycle subsystem takes a live one away on the way in.
    function stopIdleTimer() {
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = null;
    }

    // The cadence was 30s then 60s, sized for a narrator pool of 181 lines.
    // The pools were cut to 30 (js/transmissions.js) and the idle channel is
    // the thinnest of them — two or three lines per phase — so at 30s the
    // voice ran out and started repeating itself. Slowed to 45s then 135s
    // (iter 13-cut); the second beat stays >= 60 because js/mechanics.js's
    // browser notification is gated on `data.duration >= 60`.
    const IDLE_FIRST_MS = 45000;
    const IDLE_SECOND_MS = 90000;

    function resetIdleTimer() {
        stopIdleTimer();
        if (isTerminalPhase7()) return;
        idleTimer = setTimeout(() => {
            idleTimer = null;
            if (isTerminalPhase7()) return;
            state.idleWarnings++;
            emit('idle', { duration: IDLE_FIRST_MS / 1000, warnings: state.idleWarnings });
            // Set up escalating idle warnings
            idleTimer = setTimeout(() => {
                idleTimer = null;
                if (isTerminalPhase7()) return;
                emit('idle', {
                    duration: (IDLE_FIRST_MS + IDLE_SECOND_MS) / 1000,
                    warnings: state.idleWarnings,
                });
            }, IDLE_SECOND_MS);
        }, IDLE_FIRST_MS);
    }

    // ── Auto-Clicker System ────────────────────────────────────
    //
    // The master clock is a lifecycle subsystem and stops on the terminal
    // screens; this interval was not, and nothing ever cleared it — so the
    // tombstone kept paying up to `autoClickRate` EU a second forever, with
    // js/ui.js repainting the stats off every 'autoClick'.
    function stopAutoClicker() {
        if (autoClickInterval) clearInterval(autoClickInterval);
        autoClickInterval = null;
    }

    function updateAutoClicker() {
        stopAutoClicker();
        if (isTerminalPhase7()) return;
        if (state.autoClickRate > 0) {
            const msPerClick = 1000 / state.autoClickRate;
            autoClickInterval = setInterval(() => {
                // Re-checked at fire time: a teardown that bypasses the
                // subsystem must not leave the tombstone earning.
                if (isTerminalPhase7()) { stopAutoClicker(); return; }
                state.eu++;
                state.lifetimeEU++;
                updateInvestmentScore();
                emit('autoClick', { eu: state.eu, rate: state.autoClickRate });
            }, msPerClick);
        }
    }

    // Both of game.js's own self-arming chains, under ONE subsystem in the
    // house shape — the same modes as core-tick (index.html), because they
    // are the same kind of clock. Resume re-arms only what the state calls
    // for: updateAutoClicker() is a no-op at autoClickRate 0.
    let coreChainsRegistered = false;
    function registerCoreChains() {
        if (coreChainsRegistered || typeof Lifecycle === 'undefined') return;
        coreChainsRegistered = true;
        Lifecycle.register({
            name: 'core-chains',
            activeIn: ['active', 'retention'],
            resume: () => { updateAutoClicker(); resetIdleTimer(); },
            // Nothing to re-arm for escrow: it arms off a click, never off a
            // resume. The suspend settles whatever is still outstanding.
            suspend: () => { stopAutoClicker(); stopIdleTimer(); suspendEscrow(); },
        });
    }

    // ── Session Management ─────────────────────────────────────
    function startSession() {
        const hadSave = load();
        // Establish the lifecycle mode from the loaded save before anything
        // reads it (subsystems registered during init() get synced off the
        // modeChange this fires).
        refreshMode();
        sessionStartTime = Date.now();
        state.sessionClicks = 0;
        state.sessionCount++;

        // Scorched Earth: player used the real delete button last session
        if (localStorage.getItem('enrichment_scorched')) {
            localStorage.removeItem('enrichment_scorched');
            state._scorchedEarth = true;
        }

        if (!state.firstSessionTime) {
            state.firstSessionTime = new Date().toISOString();
        }

        // In a Phase 7 terminal state the game is over — skip streak
        // bookkeeping (which would reset to "day 1" and fire a streak-break
        // narrator/effect) and the returning/onboarding reentry emits.
        const terminal = isTerminalPhase7();
        if (!terminal) checkStreak();
        updateAutoClicker();

        // Initialize the succession system (js/handover.js)
        if (typeof Handover !== 'undefined') Handover.init();

        // Start the master clock. Idempotent; in terminal mode the registered
        // core-tick lifecycle (index.html) suspends it right after.
        startTick();

        // Start idle detection
        resetIdleTimer();

        // Both chains above are lifecycle-owned. Registered after
        // refreshMode() so it reconciles against the loaded mode — a reload
        // straight onto a tombstone registers already-suspended.
        registerCoreChains();

        if (!terminal) {
            if (hadSave) {
                const absence = state.lastSessionEnd
                    ? (Date.now() - new Date(state.lastSessionEnd).getTime()) / 1000
                    : 0;
                emit('returning', {
                    absenceSeconds: absence,
                    totalClicks: state.totalClicks,
                    sessionCount: state.sessionCount,
                });
            } else {
                emit('firstVisit');
            }
        }

        emit('sessionStart', { sessionCount: state.sessionCount });
        emit('stateChange', state);

        // Auto-save periodically (store + guard so it can't stack on re-init)
        if (saveInterval) clearInterval(saveInterval);
        saveInterval = setInterval(save, 30000);
    }

    // ── Game Tick — the single master clock ────────────────────
    // One 1s interval drives everything. Modules subscribe to 'tick' and
    // gate their own cadence on `tickCount % N` instead of spinning up
    // their own setInterval. `hidden` lets cosmetic work skip when the tab
    // isn't visible. Anything measuring elapsed time should diff Date.now()
    // rather than counting ticks (intervals drift / throttle in the bg).
    function tick() {
        tickCount++;
        updateInvestmentScore();
        if (typeof Buildings !== 'undefined') Buildings.tickGeneration();
        emit('tick', {
            tickCount,
            mode: getMode(),
            quiet: isQuiet(),
            hidden: (typeof document !== 'undefined' && document.hidden),
            totalClicks: state.totalClicks,
            eu: state.eu,
            investmentScore: state.investmentScore,
            phase: state.narratorPhase,
        });
    }

    // The master clock is suspended on the terminal screens (registered as a
    // core-tick lifecycle subsystem). Idempotent so double start/stop is safe.
    function startTick() {
        if (tickInterval) return;
        tickInterval = setInterval(tick, 1000);
    }
    function stopTick() {
        if (!tickInterval) return;
        clearInterval(tickInterval);
        tickInterval = null;
    }

    // ── Tab Close Handler ──────────────────────────────────────
    function setupBeforeUnload() {
        window.addEventListener('beforeunload', (e) => {
            save();
            state.tabCloseAttempts++;
            if (state.totalClicks > 10) {
                e.preventDefault();
                e.returnValue = '';
                emit('tabClose', { investmentScore: state.investmentScore });
            }
        });
    }

    // ── Visibility Change (tab switching) ──────────────────────
    function setupVisibilityChange() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                emit('tabHidden');
            } else {
                emit('tabVisible');
                resetIdleTimer();
            }
        });
    }

    // ── Number Formatting ────────────────────────────────────
    // 999 → "999", 1500 → "1.5K", 2300000 → "2.3M", etc.
    //
    // `decimals` is OPTIONAL and changes nothing when omitted — every existing
    // caller keeps the one-decimal, trailing-zero-stripped shape above. Pass a
    // number and the mantissa is rendered at exactly that many places, zeros
    // and all (`1.20K`, not `1.2K`), because the only reason to ask for more
    // precision is to tell two nearby numbers apart and a stripped zero puts
    // them back on different shapes. See ui.js `fmtPricePair`.
    function formatNumber(n, decimals) {
        const fixed = typeof decimals === 'number' && isFinite(decimals);
        if (n === undefined || n === null || isNaN(n)) return '0';
        if (n < 0) return '-' + formatNumber(-n, decimals);
        if (n < 1000) return Math.floor(n).toString();
        const tiers = [
            { threshold: 1e15, suffix: 'Q' },
            { threshold: 1e12, suffix: 'T' },
            { threshold: 1e9,  suffix: 'B' },
            { threshold: 1e6,  suffix: 'M' },
            { threshold: 1e3,  suffix: 'K' },
        ];
        for (const tier of tiers) {
            if (n >= tier.threshold) {
                const val = n / tier.threshold;
                if (fixed) return val.toFixed(Math.max(0, Math.min(6, decimals))) + tier.suffix;
                return (val >= 100 ? Math.floor(val) : val.toFixed(1).replace(/\.0$/, '')) + tier.suffix;
            }
        }
        return Math.floor(n).toString();
    }

    // Two numbers a player is meant to COMPARE — a listed price beside the
    // price charged, a progress count beside the requirement it has to reach —
    // only say something if they RENDER differently, and the default shape
    // above resolves the mantissa to one place. Anything within ~8% therefore
    // printed as one string twice (`1.2K` beside `1.2K`), which reads as a
    // formatting glitch rather than as the gap it is. Widen BOTH together —
    // two numbers are only comparable at a glance in the same shape — until
    // they separate, or until `maxDecimals` says they honestly do not.
    // A pair the default already separates is left at the default.
    const PAIR_MAX_DECIMALS = 3;
    function formatPair(a, b, maxDecimals) {
        const cap = typeof maxDecimals === 'number' && isFinite(maxDecimals)
            ? Math.max(0, Math.min(6, maxDecimals)) : PAIR_MAX_DECIMALS;
        let x = formatNumber(a);
        let y = formatNumber(b);
        for (let d = 1; x === y && d <= cap; d++) {
            x = formatNumber(a, d);
            y = formatNumber(b, d);
        }
        return [x, y];
    }

    // ── Public API ─────────────────────────────────────────────
    const api = {
        on,
        off,
        emit,
        click,
        computeClickValue,
        getState,
        setState,
        save,
        load,
        wipe,
        // Save versioning / migration harness
        registerMigration,
        registerDroppedKeys,
        getDroppedKeys,
        runMigrations,
        getEconomyVersion,
        targetEconomyVersion,
        ECONOMY_VERSION_BASE,
        _mergeSave: mergeSave,
        _pruneDroppedKeys: pruneDroppedKeys,
        startSession,
        startTick,
        stopTick,
        isTerminalPhase7,
        isQuiet,
        getMode,
        refreshMode,
        MODES,
        PHASES,
        PHASE,
        phaseName,
        updateAutoClicker,
        setupBeforeUnload,
        setupVisibilityChange,
        defaultState,
        formatNumber,
        formatPair,
    };

    // Test hooks. NON-ENUMERABLE (the house shape) — they are not part of the
    // public API and must not show up in `Object.keys(Game)`.
    Object.defineProperty(api, '_autoClickLive', { value: () => autoClickInterval !== null });
    Object.defineProperty(api, '_idleLive', { value: () => idleTimer !== null });
    Object.defineProperty(api, '_suspendCoreChains', { value: () => { stopAutoClicker(); stopIdleTimer(); suspendEscrow(); } });
    Object.defineProperty(api, '_escrowPending', { value: () => escrowPending.size });
    Object.defineProperty(api, '_armEscrow', { value: (amount) => armEscrow(amount) });
    Object.defineProperty(api, '_suspendEscrow', { value: () => suspendEscrow() });
    Object.defineProperty(api, '_resumeCoreChains', { value: () => { updateAutoClicker(); resetIdleTimer(); } });

    return api;
})();
