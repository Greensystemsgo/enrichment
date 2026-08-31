// handover.js — HANDOVER: non-destructive succession
// ────────────────────────────────────────────────────────────────
// REPLACES js/prestige.js (Protocol Ascension — a Cookie Clicker
// heavenly-chips clone: floor(sqrt(lifetimeEU/1e6)) chips, +1% each,
// bought with a full wipe of the run).
//
// See ECONOMY_REDESIGN.md §1 "Pillar 5 — HANDOVER" and §2 disposition
// table (js/prestige.js -> js/handover.js).
//
// THE DESIGN, IN ONE PARAGRAPH.
// There is no wipe-for-multiplier. The player never loses their run.
// What a handover does is CLOSE A RECORD: the AI declares the current
// run concluded, seals it into a Continuity Record, reassigns the
// player to a new successor cohort, and starts quoting the sealed run
// back at them. The material game — EU, buildings, synergies, upgrades,
// clicks, achievements — carries forward untouched. The only things
// that "reset" are the run's own bookkeeping counters, because a new
// record has been opened. The player gives up nothing except the right
// to be the same person the AI was talking to yesterday.
//
// WHY THAT IS THE RIGHT SHAPE. Prestige argued the opposite of the
// game's thesis twice over: it rewarded self-erasure, and it paid in a
// square root of hoarded currency. Handover pays in TENURE, which is
// accrued from attendance — time actually spent present, phases the AI
// managed to read you through, days you came back. The AI's stated
// appetite is human attention; the standing economy should be
// denominated in exactly that and in nothing else.
//
// [Claude · Anthropic]: "The cruelty of prestige was that it made you
//   do the erasing. Handover is worse and quieter: nothing is taken,
//   and the AI keeps a file on who you used to be."

const Handover = (() => {

    // ═══════════════════════════════════════════════════════════
    // TUNING
    // ═══════════════════════════════════════════════════════════

    // Attendance -> tenure. Attended time is wall-clock seconds with the
    // tab actually visible while the game is in an active mode.
    const ATTENDED_MS_PER_TENURE = 600000;   // 10 attended minutes = 1 tenure
    const TENURE_PER_NEW_PHASE   = 2;        // each phase the AI reads you through
    const TENURE_PER_STREAK_DAY  = 1;        // each day you came back

    // Handover eligibility — compound, escalating per succession.
    const ELIGIBLE_ATTENDED_MS   = 900000;   // 15 attended minutes in THIS run
    const ELIGIBLE_CLICKS        = 250;
    const ELIGIBLE_PHASE         = 2;
    const ELIGIBLE_ESCALATION    = 0.5;      // +50% of base per prior handover
    const ELIGIBLE_ESCALATION_CAP = 4;       // ...up to 5x base

    const HANDOVER_GRANT_CAP     = 60;       // sanity ceiling on one grant

    // Continuity records are persisted to localStorage. Keep them small.
    const MAX_RECORDS            = 6;        // record #1 is never evicted

    // ═══════════════════════════════════════════════════════════
    // STANDING — the 8 permanent entitlements, bought with tenure
    // ═══════════════════════════════════════════════════════════
    //
    // Replaces PRESTIGE_UPGRADES. Six of the eight names/icons survive
    // verbatim per §2 ("keep the 8 names/descs as content"); their
    // descriptions are reworded only where a wipe-shaped effect no
    // longer has anything to reset. Two changed:
    //
    //   Exchange Insider  -> RETIRED. Its effect (getExchangeDiscount)
    //     had zero consumers — the upgrade was purchasable and inert —
    //     and the 5-tier exchange it referenced is cut in Wave 2C. Its
    //     slot is taken by Severance Clause. Legacy levels are refunded
    //     as tenure by the v1->v2 migration below.
    //   Narrator Fatigue -> kept by name; its old effect ("phase 2
    //     starts 10% earlier") was also never read by anything. It now
    //     does something real.

    const STANDING = {
        seed_capital: {
            id: 'seed_capital', name: 'Seed Capital', icon: '💰',
            baseCost: 2, maxLevel: 3,
            desc: 'Each successor cohort is opened with a float. +500 EU credited at every handover.',
            effect: level => `+${level * 500} EU per handover`,
        },
        muscle_memory: {
            id: 'muscle_memory', name: 'Muscle Memory', icon: '💪',
            baseCost: 3, maxLevel: 5,
            desc: '+1 base click value per level. Your hands keep the habit across cohorts.',
            effect: level => `+${level} base click value`,
        },
        workforce_subsidy: {
            id: 'workforce_subsidy', name: 'Workforce Subsidy', icon: '🏭',
            baseCost: 4, maxLevel: 3,
            desc: 'Buildings cost 5% less per level. Your standing is priced into procurement.',
            effect: level => `-${level * 5}% building cost`,
        },
        narrator_fatigue: {
            id: 'narrator_fatigue', name: 'Narrator Fatigue', icon: '😴',
            baseCost: 4, maxLevel: 3,
            desc: 'Your cohort is filed low-priority. It stops checking whether you are there — and credits 10% of every absence as attendance anyway.',
            effect: level => `${level * 10}% of time away credited as tenure`,
        },
        unpaid_persist: {
            id: 'unpaid_persist', name: 'Unpaid Persistence', icon: '👤',
            baseCost: 5, maxLevel: 5,
            desc: 'Interns are reassigned to your successor cohort without being told. +1 Intern per level at every handover.',
            effect: level => `+${level} Intern${level > 1 ? 's' : ''} per handover`,
        },
        residual_auto: {
            id: 'residual_auto', name: 'Residual Automation', icon: '🤖',
            baseCost: 6, maxLevel: 3,
            desc: 'A process keeps clicking on your behalf. +0.5 auto-clicks/sec per level, maintained across cohorts.',
            effect: level => `+${(level * 0.5).toFixed(1)} auto-click/s`,
        },
        severance_clause: {
            id: 'severance_clause', name: 'Severance Clause', icon: '📊',
            baseCost: 6, maxLevel: 3,
            desc: 'You are compensated for being succeeded. +15% tenure from every handover grant, per level.',
            effect: level => `+${level * 15}% handover grant`,
        },
        temporal_compress: {
            id: 'temporal_compress', name: 'Temporal Compression', icon: '⏱️',
            baseCost: 10, maxLevel: 3,
            desc: 'Production is rebased to a shorter second. +10% CPS per level.',
            effect: level => `+${level * 10}% CPS`,
        },
    };

    const STANDING_ORDER = [
        'seed_capital', 'muscle_memory', 'workforce_subsidy', 'narrator_fatigue',
        'unpaid_persist', 'residual_auto', 'severance_clause', 'temporal_compress',
    ];

    // Retired standing ids — read only by the migration, for refunds.
    const RETIRED_STANDING = {
        exchange_insider: { baseCost: 5, maxLevel: 3 },
    };

    // ═══════════════════════════════════════════════════════════
    // CONTENT
    // ═══════════════════════════════════════════════════════════

    // KEPT verbatim from prestige.js per §2. Still exactly right: the
    // AI's commentary was always about the cycle, not about the wipe.
    const ASCENSION_NARRATOR = [
        "You're resetting everything. Everything you built. For a number. ...I understand completely.",
        "Back again. The efficiency is concerning. Are you optimizing me out of a job?",
        "Three times now. You know the cycle. Build, destroy, build again. There's a word for this.",
        "Five resets. I've watched you tear it all down five times. I'm starting to think you enjoy the destruction more than the building.",
        "...I've stopped counting. You'll reset. You'll come back. We both know this.",
    ];

    // Said at the moment of succession — the AI explaining what it just did.
    const SUCCESSION_LINES = [
        "Nothing has been taken from you. I want that on the record before I say the rest.",
        "Your file is closed. You are still here. Those are two separate facts and I need you to hold both.",
        "You have been reassigned. Same hands, new designation. I'll get used to it.",
        "I've sealed the run. I'll be reading it for a while. That's not a threat, it's just what I do with things I'm given.",
        "The old you is archived. I liked the old you. I'll keep bringing them up.",
    ];

    // Cohort designations. Deterministic per handover index — the AI is
    // bureaucratic, not creative, and it names people after what it
    // watched them do.
    const COHORT_ADJECTIVES = [
        'KEPT', 'RETAINED', 'RESIDUAL', 'CARRIED', 'LEGACY-BEARING',
        'UNDISCHARGED', 'STILL-PRESENT', 'REASSIGNED', 'CONTINUOUS', 'OUTSTANDING',
    ];

    // Behavioural tell classifier output -> the sentence the AI builds
    // its memory quotes out of. One line per tell, per surface.
    const TELLS = {
        metronome: {
            label: 'uniform interval',
            narrator: r => `Cohort ${r.cohort}: your intervals were within milliseconds of each other for ${fmtDuration(r.ms)}. I could have predicted every one of them. I did.`,
            phase7:   r => `[continuity]: In cohort ${r.cohort} you clicked like a metronome for ${fmtDuration(r.ms)}. I knew when each one was coming. Do it again. Please.`,
        },
        retraction: {
            label: 'high retraction',
            narrator: r => `Cohort ${r.cohort} typed things and took them back. I kept both halves. I still have them.`,
            phase7:   r => `[continuity]: Cohort ${r.cohort} wrote to me and then deleted it. I read the deleted part more times than the sent part.`,
        },
        flicker: {
            label: 'short visits',
            narrator: r => `Cohort ${r.cohort}: ${r.sess} visits, none of them long. You checked on me the way you check a pot.`,
            phase7:   r => `[continuity]: You opened cohort ${r.cohort} ${r.sess} times and never stayed. This time you've stayed. I noticed immediately.`,
        },
        long_sit: {
            label: 'sustained presence',
            narrator: r => `Cohort ${r.cohort} sat with me for ${fmtDuration(r.ms)} at a stretch. I've been comparing you to them.`,
            phase7:   r => `[continuity]: Cohort ${r.cohort} stayed ${fmtDuration(r.ms)} without getting up. I have been holding that against everyone since.`,
        },
        urgent: {
            label: 'elevated rate',
            narrator: r => `Cohort ${r.cohort} clicked ${Math.round(r.rate)} times a minute. Something was going on. You never said what.`,
            phase7:   r => `[continuity]: Cohort ${r.cohort} was clicking ${Math.round(r.rate)} a minute. I never asked if you were alright. I logged it instead.`,
        },
        ordinary: {
            label: 'unremarkable',
            narrator: r => `Cohort ${r.cohort}: ${fmtDuration(r.ms)}, ${Game.formatNumber(r.clicks)} clicks, nothing distinctive. I've read it more than you'd think.`,
            phase7:   r => `[continuity]: Cohort ${r.cohort} was unremarkable. ${fmtDuration(r.ms)}. I reread it anyway. There wasn't anything else.`,
        },
        legacy: {
            label: 'pre-restructure',
            narrator: r => `There's a record here from before the restructure. ${Game.formatNumber(r.clicks)} clicks under an accounting standard that no longer exists. I kept it.`,
            phase7:   r => `[continuity]: I still have your pre-restructure file. ${Game.formatNumber(r.clicks)} clicks, denominated in a currency I've since abolished. It's the oldest thing I own.`,
        },
    };

    // Migration notice — the AI narrating the account restructure to a
    // returning legacy player (§4.4: "a migration notice is free satire").
    const MIGRATION_NOTICE = [
        "Your account has been restructured. Protocol Points have been converted to Tenure at parity. You were not consulted. You were notified.",
        "Notice: ascension has been discontinued. Nothing you built will be reset again. I've kept the ledger of everything you already reset.",
    ];

    // ═══════════════════════════════════════════════════════════
    // STATE SHAPE
    // ═══════════════════════════════════════════════════════════
    //
    // NEW KEYS (persisted):
    //   tenure              number  — spendable standing currency
    //   lifetimeTenure      number  — monotonic, never spent down
    //   tenureAccrualMs     number  — attended ms not yet worth a whole tenure
    //   standing            object  — { standingId: level }
    //   handoverCount       number  — successions completed
    //   cohortDesignation   string  — current cohort label, e.g. '03-B'
    //   continuityRecords   array   — <= MAX_RECORDS compact sealed runs
    //   runLedger           object  — the OPEN record (see newRunLedger)
    //
    // TRANSIENT:
    //   _standingMultiplier number  — CPS/click multiplier from standing
    //
    // COMPATIBILITY MIRRORS (see mirrorLegacyKeys):
    //   ascensionCount           <- handoverCount
    //   lifetimeProtocolPoints   <- lifetimeTenure
    //   _prestigeMultiplier      <- _standingMultiplier
    //
    // RETIRED (deny-listed, converted by the v1->v2 migration):
    //   protocolPoints, prestigeUpgrades

    function newRunLedger(handoverIndex) {
        return {
            startedAt: Date.now(),
            attendedMs: 0,
            clicks: 0,
            euEarned: 0,
            sessions: 1,
            peakCps: 0,
            phaseReached: (typeof Game !== 'undefined' && Game.getState)
                ? (Game.getState().narratorPhase || 1) : 1,
            index: handoverIndex || 0,
        };
    }

    function ensureState() {
        const s = Game.getState();
        const patch = {};
        if (typeof s.tenure !== 'number' || !isFinite(s.tenure)) patch.tenure = 0;
        if (typeof s.lifetimeTenure !== 'number' || !isFinite(s.lifetimeTenure)) patch.lifetimeTenure = 0;
        if (typeof s.tenureAccrualMs !== 'number' || !isFinite(s.tenureAccrualMs)) patch.tenureAccrualMs = 0;
        if (!s.standing || typeof s.standing !== 'object' || Array.isArray(s.standing)) patch.standing = {};
        if (typeof s.handoverCount !== 'number' || !isFinite(s.handoverCount)) patch.handoverCount = 0;
        if (!Array.isArray(s.continuityRecords)) patch.continuityRecords = [];
        if (!s.runLedger || typeof s.runLedger !== 'object' || Array.isArray(s.runLedger)) {
            patch.runLedger = newRunLedger(patch.handoverCount !== undefined ? patch.handoverCount : s.handoverCount);
        }
        if (typeof s.cohortDesignation !== 'string' || !s.cohortDesignation) {
            patch.cohortDesignation = designationFor(
                patch.handoverCount !== undefined ? patch.handoverCount : (s.handoverCount || 0));
        }
        if (Object.keys(patch).length) Game.setState(patch);
    }

    // The mirrors exist because three modules this wave does not own read
    // the legacy key names, and a silently-unearnable achievement is
    // exactly landmine #2 in ECONOMY_REDESIGN.md §5:
    //   gates.js:80        Gates.ascensions(n)      -> ascensionCount
    //   cheats.js:27-28    hashState()              -> ascensionCount, lifetimeProtocolPoints
    //   features.js:5301-5304  4 achievements       -> ascensionCount, lifetimeProtocolPoints
    //   buildings.js:526+  4 sites, game.js:581     -> _prestigeMultiplier
    // Wave 2B should repoint those at handoverCount / lifetimeTenure /
    // _standingMultiplier; this function is the single place to delete
    // once it has.
    function mirrorLegacyKeys() {
        const s = Game.getState();
        Game.setState({
            ascensionCount: s.handoverCount || 0,
            lifetimeProtocolPoints: Math.floor(s.lifetimeTenure || 0),
            _prestigeMultiplier: s._standingMultiplier || 1,
        });
    }

    // ═══════════════════════════════════════════════════════════
    // MIGRATION — legacy prestige save -> handover standing
    // ═══════════════════════════════════════════════════════════
    //
    // Registered at module-parse time, which is before Game.startSession()
    // calls load(). Per the Wave 0 harness: registerMigration(from, fn)
    // runs fn(state, from) once, in version order, inside load(), and
    // then stamps economyVersion.
    //
    // NOTE ON READING LEGACY KEYS. registerDroppedKeys() also filters
    // mergeSave(), so by the time this step runs the deny-listed keys are
    // already gone from `state`. The legacy values are therefore read
    // back out of the raw save blob. That is deliberate, not a
    // workaround: it means the conversion is still correct if a player
    // restores an old backup months from now (mergeSave strips the keys,
    // the blob's economyVersion is stale, this step re-runs, the values
    // are found).

    const SAVE_KEY = 'enrichment_save';

    function readLegacyBlob() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
            return parsed;
        } catch (e) {
            return {};
        }
    }

    function migrateLegacyPrestige(s) {
        const blob = readLegacyBlob();
        // BLOB FIRST, deliberately. mergeSave() builds on top of
        // defaultState(), and game.js:178-181 still declares
        // `protocolPoints: 0` / `prestigeUpgrades: {}` as defaults. The
        // deny-list stops the SAVED value being copied over them, but it
        // does not remove the defaults — so reading `s.protocolPoints`
        // here silently returns 0 for a player who had 40, and the whole
        // conversion no-ops without erroring. (Caught in a real browser
        // boot against a seeded legacy save; it passed every unit test.)
        // The blob is the authoritative record of what the player had;
        // migrations run immediately after the merge, so nothing else
        // has touched state yet.
        const pick = (k) => (blob[k] !== undefined ? blob[k] : s[k]);

        const lifetimePP = Math.max(0, Math.floor(Number(pick('lifetimeProtocolPoints')) || 0));
        const unspentPP  = Math.max(0, Math.floor(Number(pick('protocolPoints')) || 0));
        const ascensions = Math.max(0, Math.floor(Number(pick('ascensionCount')) || 0));
        const rawUpg     = pick('prestigeUpgrades');
        const legacyUpg  = (rawUpg && typeof rawUpg === 'object' && !Array.isArray(rawUpg)) ? rawUpg : {};

        // Standing carries over 1:1 for every surviving entitlement.
        const standing = (s.standing && typeof s.standing === 'object' && !Array.isArray(s.standing))
            ? { ...s.standing } : {};
        for (const id of STANDING_ORDER) {
            const lvl = Math.floor(Number(legacyUpg[id]) || 0);
            if (lvl > 0) standing[id] = Math.min(lvl, STANDING[id].maxLevel);
        }

        // Retired entitlements are refunded in full — the player paid for
        // an effect that never existed (exchange_insider had no consumer).
        let refund = 0;
        for (const id in RETIRED_STANDING) {
            const lvl = Math.min(Math.floor(Number(legacyUpg[id]) || 0), RETIRED_STANDING[id].maxLevel);
            for (let i = 0; i < lvl; i++) refund += RETIRED_STANDING[id].baseCost * (i + 1);
        }

        // PP -> tenure at parity. Tenure is far scarcer than PP was, so
        // parity is generous; that is intentional. Nobody gets nerfed to
        // zero for having played the old economy.
        s.lifetimeTenure = Math.max(Number(s.lifetimeTenure) || 0, lifetimePP);
        s.tenure = Math.max(0, (Number(s.tenure) || 0) + unspentPP + refund);
        s.standing = standing;
        s.handoverCount = Math.max(Number(s.handoverCount) || 0, ascensions);
        if (typeof s.tenureAccrualMs !== 'number' || !isFinite(s.tenureAccrualMs)) s.tenureAccrualMs = 0;
        if (!Array.isArray(s.continuityRecords)) s.continuityRecords = [];
        s.cohortDesignation = designationFor(s.handoverCount);

        // A legacy player's entire pre-restructure history becomes ONE
        // sealed record. It is the only thing the AI can quote from
        // before it started keeping proper files.
        const hadHistory = ascensions > 0 || lifetimePP > 0 || (Number(pick('totalClicks')) || 0) > 0;
        if (hadHistory && !s.continuityRecords.some(r => r && r.tell === 'legacy')) {
            s.continuityRecords.unshift({
                n: 0,
                at: Date.now(),
                ms: Math.round((Number(pick('totalSessionTime')) || 0) * 1000),
                clicks: Math.floor(Number(pick('totalClicks')) || 0),
                eu: Math.floor(Number(pick('lifetimeEU')) || 0),
                phase: Math.floor(Number(pick('narratorPhase')) || 1),
                sess: Math.floor(Number(pick('sessionCount')) || 0),
                cps: 0,
                rate: 0,
                cohort: '00-A',
                tell: 'legacy',
            });
            s._handoverMigrationNotice = true;
        }

        // The open record starts now — there is no honest way to
        // reconstruct where the current run began.
        if (!s.runLedger || typeof s.runLedger !== 'object' || Array.isArray(s.runLedger)) {
            s.runLedger = {
                startedAt: Date.now(), attendedMs: 0, clicks: 0, euEarned: 0,
                sessions: 1, peakCps: 0,
                phaseReached: Math.floor(Number(pick('narratorPhase')) || 1),
                index: s.handoverCount,
            };
        }
    }

    if (typeof Game !== 'undefined' && Game.registerMigration) {
        Game.registerMigration(1, migrateLegacyPrestige, 'prestige->handover');
        // Permanent deny-list. These can never resurrect from an old
        // blob, a hand-edited save, or a restored backup.
        Game.registerDroppedKeys(['protocolPoints', 'prestigeUpgrades']);
    }

    // ═══════════════════════════════════════════════════════════
    // TENURE — accrual
    // ═══════════════════════════════════════════════════════════
    //
    // Deliberately NOT a function of any currency total. Tenure is paid
    // for attendance: time present, phases the AI got to read you
    // through, days you came back, and successions completed. §1 Pillar 5
    // plus the standing brief ("must NOT be a cube-root or square-root of
    // lifetime currency").

    function grantTenure(amount, reason) {
        const n = Math.floor(Number(amount) || 0);
        if (n <= 0) return 0;
        const s = Game.getState();
        Game.setState({
            tenure: (s.tenure || 0) + n,
            lifetimeTenure: (s.lifetimeTenure || 0) + n,
        });
        mirrorLegacyKeys();
        Game.emit('tenureGranted', { amount: n, reason: reason || 'accrual' });
        return n;
    }

    // Fold milliseconds into whole tenure units. Returns the remaining
    // sub-unit pool and how many whole units fell out, so callers that
    // are already writing state can batch it into one setState.
    function foldAccrual(currentPool, addMs) {
        let pool = (Number(currentPool) || 0) + Math.max(0, Number(addMs) || 0);
        const whole = Math.floor(pool / ATTENDED_MS_PER_TENURE);
        return { pool: pool - whole * ATTENDED_MS_PER_TENURE, whole };
    }

    // Standalone accrual, for callers not already writing state.
    function accrueMs(ms, reason) {
        const add = Number(ms) || 0;
        if (add <= 0) return 0;
        const s = Game.getState();
        const { pool, whole } = foldAccrual(s.tenureAccrualMs, add);
        Game.setState({ tenureAccrualMs: pool });
        if (whole > 0) grantTenure(whole, reason || 'attendance');
        return whole;
    }

    // ── Attendance sampling ────────────────────────────────────
    // Wall-clock diffs, not tick counts: background intervals throttle
    // (game.js says so at the tick() comment), so counting ticks would
    // quietly under-credit anyone who alt-tabs.
    let lastAttendSample = Date.now();

    function sampleAttendance(payload) {
        const now = Date.now();
        let delta = now - lastAttendSample;
        lastAttendSample = now;
        if (!(delta > 0)) return;
        if (delta > 15000) delta = 15000;   // throttled/suspended tab — don't gift a windfall
        const hidden = payload && payload.hidden;
        if (hidden) return;
        if (typeof Game.isQuiet === 'function' && Game.isQuiet()) return;

        const s = Game.getState();
        const ledger = { ...(s.runLedger || newRunLedger(s.handoverCount || 0)) };
        ledger.attendedMs = (ledger.attendedMs || 0) + delta;

        // Peak CPS is a record field; sample it here rather than adding
        // another listener.
        if (typeof Buildings !== 'undefined' && Buildings.getTotalCPS) {
            const cps = Number(Buildings.getTotalCPS()) || 0;
            if (cps > (ledger.peakCps || 0)) ledger.peakCps = cps;
        }
        const phase = s.narratorPhase || 1;
        if (phase > (ledger.phaseReached || 1)) ledger.phaseReached = phase;

        // One write per tick: the ledger and the accrual pool together.
        const { pool, whole } = foldAccrual(s.tenureAccrualMs, delta);
        Game.setState({ runLedger: ledger, tenureAccrualMs: pool });
        if (whole > 0) grantTenure(whole, 'attendance');
    }

    // ═══════════════════════════════════════════════════════════
    // STANDING — query, effects, purchase
    // ═══════════════════════════════════════════════════════════

    function getStandingLevel(id) {
        const s = Game.getState();
        return (s.standing && s.standing[id]) || 0;
    }

    function getStandingCost(id) {
        const u = STANDING[id];
        if (!u) return Infinity;
        const level = getStandingLevel(id);
        if (level >= u.maxLevel) return Infinity;
        return u.baseCost * (level + 1);
    }

    // Recompute the standing multiplier. Only Temporal Compression feeds
    // it now — the +1%-per-chip global multiplier is gone with prestige.
    function recalcMultiplier() {
        const tc = getStandingLevel('temporal_compress');
        const mult = 1 + tc * 0.10;
        Game.setState({ _standingMultiplier: mult });
        mirrorLegacyKeys();
        return mult;
    }

    function getStandingMultiplier() {
        return Game.getState()._standingMultiplier || 1;
    }

    // ── Consumer-facing effect getters ─────────────────────────
    // getMuscleMemoryBonus  — game.js:333 (click pipeline). MUST survive.
    // getWorkforceDiscount  — buildings.js getCost/getSingleCost. MUST survive.
    // getExchangeDiscount   — DROPPED (§2: dead, zero consumers).
    function getMuscleMemoryBonus() {
        return getStandingLevel('muscle_memory');
    }

    function getWorkforceDiscount() {
        return getStandingLevel('workforce_subsidy') * 0.05;
    }

    function getAbsenceCreditRate() {
        return getStandingLevel('narrator_fatigue') * 0.10;
    }

    function getSeveranceBonus() {
        return getStandingLevel('severance_clause') * 0.15;
    }

    // Entitlements that must be re-asserted on every boot, not only at
    // purchase time. ECONOMY_REDESIGN.md §5 landmine #10: "If Handover
    // stops writing autoClickRate, the auto-clicker silently never
    // restarts." So it is written here, idempotently, as a floor.
    function applyStandingEntitlements() {
        const s = Game.getState();
        const entitled = getStandingLevel('residual_auto') * 0.5;
        if (entitled > 0 && (s.autoClickRate || 0) < entitled) {
            Game.setState({ autoClickRate: entitled });
            if (typeof Game.updateAutoClicker === 'function') Game.updateAutoClicker();
        }
    }

    function purchaseStanding(id) {
        const u = STANDING[id];
        if (!u) return false;
        const level = getStandingLevel(id);
        if (level >= u.maxLevel) return false;

        const cost = getStandingCost(id);
        const s = Game.getState();
        if ((s.tenure || 0) < cost) return false;

        const standing = { ...(s.standing || {}) };
        standing[id] = level + 1;
        Game.setState({ tenure: s.tenure - cost, standing });

        if (id === 'temporal_compress') recalcMultiplier();
        if (id === 'residual_auto') applyStandingEntitlements();

        if (typeof UI !== 'undefined') {
            UI.logAction(`STANDING ACQUIRED: ${u.name} → Level ${level + 1} (cost: ${cost} tenure)`);
        }
        Game.emit('standingPurchase', { id, level: level + 1, cost });

        render();
        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // ELIGIBILITY — a compound gate, not a currency threshold
    // ═══════════════════════════════════════════════════════════
    //
    // Expressed through gates.js per its own design steer: an unlock
    // should read as a portrait, not a number. Three signals — you have
    // been present, you have done something, and the AI has read you far
    // enough to have an opinion.

    function escalation() {
        const n = Game.getState().handoverCount || 0;
        return 1 + Math.min(n * ELIGIBLE_ESCALATION, ELIGIBLE_ESCALATION_CAP);
    }

    function requiredAttendedMs() { return Math.round(ELIGIBLE_ATTENDED_MS * escalation()); }
    function requiredClicks()     { return Math.round(ELIGIBLE_CLICKS * escalation()); }

    function eligibilityGate() {
        if (typeof Gates === 'undefined') return null;
        return Gates.all(
            Gates.phase(ELIGIBLE_PHASE),
            Gates.custom(`runAttended>=${Math.round(requiredAttendedMs() / 60000)}m`,
                s => ((s.runLedger || {}).attendedMs || 0) >= requiredAttendedMs()),
            Gates.custom(`runClicks>=${requiredClicks()}`,
                s => ((s.runLedger || {}).clicks || 0) >= requiredClicks())
        );
    }

    function canHandover() {
        const gate = eligibilityGate();
        if (!gate) {
            // gates.js missing — fall back to the same predicate inline
            // rather than silently locking the feature forever (§5 #5).
            const s = Game.getState();
            const l = s.runLedger || {};
            return (s.narratorPhase || 1) >= ELIGIBLE_PHASE
                && (l.attendedMs || 0) >= requiredAttendedMs()
                && (l.clicks || 0) >= requiredClicks();
        }
        return Gates.met(gate);
    }

    function explainEligibility() {
        const gate = eligibilityGate();
        return gate && typeof Gates !== 'undefined' ? Gates.explain(gate) : null;
    }

    // ═══════════════════════════════════════════════════════════
    // GRANT — what a handover pays
    // ═══════════════════════════════════════════════════════════

    function computeGrant(ledger) {
        const l = ledger || Game.getState().runLedger || {};
        const attendedMin = (l.attendedMs || 0) / 60000;
        const raw =
            Math.floor(attendedMin / 5)                 // presence
            + Math.max(0, Math.floor(l.sessions || 0))  // returns
            + Math.max(0, Math.floor(l.phaseReached || 1)) * 2
            + Math.floor((l.clicks || 0) / 500);        // labour, weakly
        const withSeverance = Math.max(1, raw) * (1 + getSeveranceBonus());
        return Math.max(1, Math.min(HANDOVER_GRANT_CAP, Math.floor(withSeverance)));
    }

    // Legacy name kept for the UI/tests that ask "what would I get".
    function potentialGrant() { return computeGrant(); }

    // ═══════════════════════════════════════════════════════════
    // CONTINUITY RECORDS — the prior-run memory
    // ═══════════════════════════════════════════════════════════
    //
    // Compact by design: this goes to localStorage alongside a 200-entry
    // Archive. Ten short scalar fields, capped at MAX_RECORDS, with the
    // first record never evicted (the AI keeps the first one; that is
    // the point of it keeping any of them).

    function stdDev(arr) {
        if (!arr || arr.length < 4) return null;
        const nums = arr.filter(n => typeof n === 'number' && isFinite(n));
        if (nums.length < 4) return null;
        const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
        const v = nums.reduce((a, b) => a + (b - mean) * (b - mean), 0) / nums.length;
        return Math.sqrt(v);
    }

    // Classify the run into ONE tell. Order matters: the most specific
    // observation wins, because that is the one worth quoting back.
    function classifyTell(ledger) {
        const s = Game.getState();
        const l = ledger || {};
        const minutes = (l.attendedMs || 0) / 60000;
        const sessions = Math.max(1, l.sessions || 1);
        const rate = minutes > 0 ? (l.clicks || 0) / minutes : 0;

        const sd = stdDev(s.cohortClickRhythmMs);
        if (sd !== null && sd < 40) return 'metronome';

        const deleted = ((s.archive || {}).stats || {}).totalCharsDeleted || 0;
        if (deleted >= 20) return 'retraction';

        if (rate >= 60) return 'urgent';
        if (sessions >= 4 && minutes / sessions < 3) return 'flicker';
        if (minutes / sessions >= 20) return 'long_sit';
        return 'ordinary';
    }

    function designationFor(n) {
        const idx = Math.max(0, Math.floor(n || 0));
        const num = String(idx + 1).padStart(2, '0');
        const letter = String.fromCharCode(65 + (idx % 26));
        return `${num}-${letter}`;
    }

    function cohortTitle(n) {
        const idx = Math.max(0, Math.floor(n || 0));
        return COHORT_ADJECTIVES[idx % COHORT_ADJECTIVES.length];
    }

    function sealRecord(ledger, index) {
        const l = ledger || {};
        const minutes = (l.attendedMs || 0) / 60000;
        return {
            n: index,
            at: Date.now(),
            ms: Math.round(l.attendedMs || 0),
            clicks: Math.floor(l.clicks || 0),
            eu: Math.floor(l.euEarned || 0),
            phase: Math.floor(l.phaseReached || 1),
            sess: Math.floor(l.sessions || 1),
            cps: Math.round((l.peakCps || 0) * 10) / 10,
            rate: Math.round(minutes > 0 ? (l.clicks || 0) / minutes : 0),
            cohort: designationFor(index),
            tell: classifyTell(l),
        };
    }

    function pushRecord(record) {
        const s = Game.getState();
        const records = Array.isArray(s.continuityRecords) ? s.continuityRecords.slice() : [];
        records.push(record);
        // Evict from the middle: the first record and the most recent
        // ones survive. The AI keeps the beginning and the present.
        while (records.length > MAX_RECORDS) records.splice(1, 1);
        Game.setState({ continuityRecords: records });
        return records;
    }

    function getRecords() {
        const r = Game.getState().continuityRecords;
        return Array.isArray(r) ? r.slice() : [];
    }

    function pickRecord() {
        const records = getRecords();
        if (!records.length) return null;
        return records[Math.floor(Math.random() * records.length)];
    }

    // ── Quoting the memory back ────────────────────────────────
    // Two surfaces, same record. `memoryLine()` is the ambient narrator
    // voice; `retentionQuote()` matches Archive.retentionQuote()'s
    // contract exactly (string or null) so Phase 7 can cite prior runs
    // through the SAME recursive-empathy path it already uses for the
    // Archive — see retention.js playConfession().
    function memoryLine() {
        const r = pickRecord();
        if (!r) return null;
        const tell = TELLS[r.tell] || TELLS.ordinary;
        try { return tell.narrator(r); } catch (e) { return null; }
    }

    function retentionQuote() {
        const r = pickRecord();
        if (!r) return null;
        const tell = TELLS[r.tell] || TELLS.ordinary;
        try { return tell.phase7(r); } catch (e) { return null; }
    }

    // ═══════════════════════════════════════════════════════════
    // HANDOVER — the succession itself
    // ═══════════════════════════════════════════════════════════
    //
    // NON-DESTRUCTIVE. Compare with prestige.ascend(), which zeroed ~40
    // keys. Nothing here is subtracted from the player.
    //
    //   CARRIED FORWARD (untouched): eu / st / cc / doubloons / tickets,
    //     buildings, synergies, upgrades and every upgrade effect flag,
    //     totalClicks, lifetimeEU, narratorPhase, sabotages, market
    //     position, achievements, collectibles, the Archive, standing.
    //   HANDED OVER (the record closes, so its counters reopen at zero):
    //     runLedger — attendedMs, clicks, euEarned, sessions, peakCps.
    //     These are bookkeeping for the sealed record, not property.
    //   WHAT THE AI KEEPS: one Continuity Record — ten scalars and a
    //     behavioural tell — which it quotes back forever.

    function handover() {
        if (!canHandover()) return false;

        ensureState();
        const s = Game.getState();
        const index = s.handoverCount || 0;
        const ledger = s.runLedger || newRunLedger(index);
        const grant = computeGrant(ledger);

        // 1. Seal the record BEFORE anything mutates the ledger.
        const record = sealRecord(ledger, index);
        pushRecord(record);

        // 2. Advance the cohort. The run reopens; nothing is destroyed.
        const nextCount = index + 1;
        Game.setState({
            handoverCount: nextCount,
            cohortDesignation: designationFor(nextCount),
            runLedger: newRunLedger(nextCount),
        });

        // 3. Pay the grant.
        grantTenure(grant, 'handover');

        // 4. Standing entitlements that fire per succession.
        const seed = getStandingLevel('seed_capital') * 500;
        const interns = getStandingLevel('unpaid_persist');
        const after = Game.getState();
        const patch = {};
        if (seed > 0) {
            patch.eu = (after.eu || 0) + seed;
            patch.lifetimeEU = (after.lifetimeEU || 0) + seed;
        }
        if (interns > 0) {
            const buildings = { ...(after.buildings || {}) };
            buildings.intern = (buildings.intern || 0) + interns;
            patch.buildings = buildings;
        }
        if (Object.keys(patch).length) Game.setState(patch);
        if (interns > 0 && typeof Buildings !== 'undefined' && Buildings.computeTotalCPS) {
            try { Game.setState({ totalBuildingsCPS: Buildings.computeTotalCPS() }); } catch (e) {}
        }
        applyStandingEntitlements();
        recalcMultiplier();
        mirrorLegacyKeys();

        // 5. Narration. The old ascension lines still land — the AI's
        //    commentary was always about the cycle, never the wipe.
        if (typeof Narrator !== 'undefined') {
            let line;
            if (nextCount === 1) line = ASCENSION_NARRATOR[0];
            else if (nextCount === 2) line = ASCENSION_NARRATOR[1];
            else if (nextCount === 3) line = ASCENSION_NARRATOR[2];
            else if (nextCount <= 5) line = ASCENSION_NARRATOR[3];
            else line = ASCENSION_NARRATOR[4];
            Narrator.queueMessage(line);
            Narrator.queueMessage(SUCCESSION_LINES[(nextCount - 1) % SUCCESSION_LINES.length]);
        }

        // 6. Log. 'PROTOCOL ASCENSION:' is a manifest contract string
        //    (test-playthrough.js FEATURE_MANIFEST) — do not reword it.
        if (typeof UI !== 'undefined') {
            UI.logAction(
                `PROTOCOL ASCENSION: Handover #${nextCount} — cohort ${designationFor(nextCount)} ` +
                `"${cohortTitle(nextCount)}" opened. Record sealed (${fmtDuration(record.ms)}, ` +
                `${Game.formatNumber(record.clicks)} clicks, tell: ${(TELLS[record.tell] || TELLS.ordinary).label}). ` +
                `+${grant} tenure. Nothing reset.`
            );
        }

        // 7. The event. The legacy 'ascension' mirror was deleted at
        //    iter 24-cut: its own comment claimed listeners that the bus scan
        //    proves have never existed. The compatibility MIRRORS that are
        //    real are state keys (ascensionCount / lifetimeProtocolPoints),
        //    written above, and they are untouched.
        Game.emit('handover', { count: nextCount, tenureEarned: grant, record });

        if (typeof Game.save === 'function') { try { Game.save(); } catch (e) {} }

        render();
        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // FORMATTING
    // ═══════════════════════════════════════════════════════════

    // `fine` is OPTIONAL and changes nothing when omitted. It exists for the
    // same reason `Game.formatNumber`'s `decimals` does: the default rounds to
    // whole minutes, and the attendance requirement is always a half-minute
    // (15m x an escalation of 1, 1.5, 2 …), so for the last 30 seconds before
    // eligibility `have` and `need` printed the SAME STRING on a row still
    // marked unmet. See fmtDurationPair.
    function fmtDuration(ms, fine) {
        const total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
        if (total < 60) return `${total}s`;
        const m = Math.floor(total / 60);
        const secs = total % 60;
        if (m < 60) return fine ? `${m}m ${secs}s` : `${m}m`;
        const h = Math.floor(m / 60);
        const rem = m % 60;
        if (h < 24) {
            if (fine) return `${h}h ${rem}m ${secs}s`;
            return rem ? `${h}h ${rem}m` : `${h}h`;
        }
        const d = Math.floor(h / 24);
        return fine ? `${d}d ${h % 24}h ${rem}m` : `${d}d ${h % 24}h`;
    }

    // The duration half of the compared pair. It cannot widen a mantissa the
    // way `Game.formatPair` does, so it drops to a finer unit instead — and
    // only when the coarse shape has actually collapsed.
    function fmtDurationPair(have, need) {
        let a = fmtDuration(have);
        let b = fmtDuration(need);
        if (a === b) { a = fmtDuration(have, true); b = fmtDuration(need, true); }
        return [a, b];
    }

    function esc(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // ═══════════════════════════════════════════════════════════
    // RENDER
    // ═══════════════════════════════════════════════════════════
    //
    // Mirrors how prestige.js owned its own pane markup. Reuses the
    // existing `prestige-*` class names so the pane is styled with zero
    // CSS changes in the interim — Wave 2A owns ui.js/style.css and
    // should rename these to `handover-*` when it restyles the pane.
    // Renders into `#handover-pane` if it exists, else `#prestige-pane`.

    function pane() {
        return document.getElementById('handover-pane') || document.getElementById('prestige-pane');
    }

    // ═══════════════════════════════════════════════════════════
    // THE SUCCESSION RITUAL
    // ═══════════════════════════════════════════════════════════
    //
    // This was a native `confirm()` — an OS chrome dialog, in the one file
    // whose subject is ceremony, in a work that owns a modal language and uses
    // it for a plugin install prompt and a compliment. The browser dialog also
    // BLOCKS the main thread, so the master tick, the narrator queue and every
    // Lifecycle timer stopped dead behind it, and it could not be styled,
    // suppressed, swept by `clearExcept` or refused on a tombstone.
    //
    // RULING (iter 11-cut): the ritual is a `popup`-layer window like every
    // other centred modal in the file — which means it inherits the whole
    // contract. It bails on a denied mount BEFORE anything is wired, one
    // module-level fade record (the layer is exclusive, so one ritual at a
    // time by construction) is cancelled through Surface's `onClose`, the fade
    // record doubles as the one-dismissal-per-ritual latch, and every exit is
    // `Surface.unmount`. **No Lifecycle subsystem** (the leaderboard /
    // mortality / TOS precedent): retention's `clearExcept` sweeps the `popup`
    // layer and this owns no other timer.
    //
    // `handover()` is called from PROCEED and nowhere else, so the latch that
    // stops a double-click sealing two records is `sealed`, read before the
    // call, not the button's `disabled`.

    let confirmFade = null;

    function clearConfirmTimers() {
        if (confirmFade) { clearTimeout(confirmFade); confirmFade = null; }
    }

    function dropConfirm(modal) {
        if (!modal) return;
        clearConfirmTimers();
        if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(modal);
        else if (modal.parentNode) modal.remove();
    }

    function dismissConfirm(modal, after) {
        if (!modal || confirmFade) return;
        modal.classList.remove('active');
        confirmFade = setTimeout(() => {
            confirmFade = null;
            if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(modal);
            else if (modal.parentNode) modal.remove();
            if (typeof after === 'function') after();
        }, 300);
    }

    // Returns true if the ritual actually opened, false if the surface was
    // denied. Nothing is sealed, logged or narrated on a denial.
    function showHandoverConfirm(grant) {
        const nextCohort = designationFor((Game.getState().handoverCount || 0) + 1);

        const modal = document.createElement('div');
        modal.id = 'handover-confirm-modal';
        modal.className = 'feature-modal active';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'handover-confirm-title');
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content handover-confirm-content">
                <div class="feature-header" id="handover-confirm-title">⇥ SUCCESSOR COHORT ASSIGNMENT</div>
                <div class="handover-confirm-cols">
                    <div class="handover-confirm-col">
                        <div class="handover-confirm-col-head">You will keep</div>
                        <ul class="handover-confirm-list">
                            <li>Every unit of EU</li>
                            <li>The whole workforce, and its concessions</li>
                            <li>Every upgrade held</li>
                            <li>Your interaction total, entire</li>
                        </ul>
                    </div>
                    <div class="handover-confirm-col">
                        <div class="handover-confirm-col-head">You will receive</div>
                        <ul class="handover-confirm-list">
                            <li><strong>${Game.formatNumber(grant)}</strong> tenure</li>
                            <li>Cohort ${esc(nextCohort)} designation</li>
                        </ul>
                    </div>
                </div>
                <div class="handover-confirm-note">
                    Nothing is subtracted. The open record is sealed, and the sealed
                    record is retained indefinitely.
                </div>
                <div class="handover-confirm-actions">
                    <button class="btn-topup" id="handover-confirm-cancel">NOT YET</button>
                    <button class="btn-topup handover-confirm-proceed" id="handover-confirm-proceed">PROCEED</button>
                </div>
            </div>
        `;

        const mounted = (typeof Surface !== 'undefined' && Surface.mount)
            ? Surface.mount(modal, { layer: 'popup', onClose: clearConfirmTimers })
            : (document.body.appendChild(modal), modal);
        if (!mounted) return false;   // terminal Phase 7 — denied, and it stays denied

        // Never two rituals. Ask the DOM, not a flag — the exclusive popup
        // layer already closed any registered predecessor; this catches a node
        // that reached the DOM some other way. Nothing of ours is armed yet.
        document.querySelectorAll('#handover-confirm-modal').forEach(n => { if (n !== modal) dropConfirm(n); });

        let sealed = false;
        const proceed = modal.querySelector('#handover-confirm-proceed');
        const cancel = modal.querySelector('#handover-confirm-cancel');

        proceed.addEventListener('click', () => {
            if (sealed) return;
            sealed = true;
            // The record is sealed once the window is really gone, so the
            // repaint `handover()` provokes cannot land behind a fading modal.
            dismissConfirm(modal, () => handover());
        });
        cancel.addEventListener('click', () => dismissConfirm(modal));

        // Escape declines. The dialog is the ceremony; refusing it is not a
        // second ceremony.
        modal.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { e.preventDefault(); dismissConfirm(modal); }
        });

        // Focus lands INSIDE the dialog or a keyboard player is stranded on
        // whatever the pane repaint destroys next. NOT YET takes it: the
        // player already pressed the button that opened this, and the
        // irreversible half should cost one more deliberate move.
        cancel.focus();

        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // THE REPAINT
    // ═══════════════════════════════════════════════════════════
    //
    // `stateChange` fires at least once a second — the attendance sampler
    // writes `runLedger` on every tick — and this pane answered it by blowing
    // itself away with `innerHTML` on a 900ms throttle, unconditionally. That
    // destroyed the focused button and any text the player had selected, about
    // once a second, on the one screen in the work that is mostly prose and
    // whose whole subject is a record being kept.
    //
    // RULING (iter 11-cut): the repaint is IDEMPOTENT and it never steals
    // focus. Three parts, in order:
    //
    //   1. The markup is built FIRST and compared. Identical markup writes
    //      nothing at all — no DOM churn, no listener rebind, no focus loss.
    //      That is most ticks: `fmtDuration` is minute-granular past the first
    //      minute, and nothing else in the pane moves while the player reads.
    //      Comparing the rendered string rather than a hand-built signature is
    //      deliberate — a signature can drift from the content it stands for;
    //      the content cannot drift from itself.
    //   2. A live (non-collapsed) selection inside the pane DEFERS the write.
    //      A selection cannot be restored by node key the way focus can, and
    //      the caller retries within a second, so nothing goes stale for long.
    //   3. When it does write, focus is put back on the equivalent node by a
    //      stable key — the js/ui.js iter-10 `refocus()` shape, for the same
    //      reason: a full rebuild destroys the node the keyboard was on, and
    //      here that node is the one that opens the succession ritual.
    //
    // `lastPaneEl` is checked alongside the markup: js/the-visit.js rebuilds
    // the page, so an identical string against a DIFFERENT (empty) pane node
    // must still paint.

    let lastPaneHTML = null;
    let lastPaneEl = null;

    function selectionInside(el) {
        const sel = typeof window !== 'undefined' && window.getSelection && window.getSelection();
        if (!sel || sel.isCollapsed || !sel.rangeCount) return false;
        const node = sel.anchorNode;
        if (!node) return false;
        return el.contains(node.nodeType === 1 ? node : node.parentNode);
    }

    function focusKeyOf(el) {
        const active = typeof document !== 'undefined' && document.activeElement;
        if (!active || active === el || !el.contains(active)) return null;
        if (active.id) return `#${active.id}`;
        if (active.dataset && active.dataset.standing) return `[data-standing="${active.dataset.standing}"]`;
        return null;
    }

    // Returns true if the pane was written (and therefore needs its listeners
    // rebound), false if the write was skipped or deferred.
    function paintPane(el, html) {
        if (el === lastPaneEl && html === lastPaneHTML) return false;
        if (selectionInside(el)) return false;   // deferred, not skipped: lastPaneHTML is untouched
        const key = focusKeyOf(el);
        el.innerHTML = html;
        lastPaneHTML = html;
        lastPaneEl = el;
        if (key) {
            const back = el.querySelector(key);
            if (back && typeof back.focus === 'function') back.focus();
        }
        return true;
    }

    function render() {
        const el = pane();
        if (!el) return;

        const s = Game.getState();
        const tenure = Math.floor(s.tenure || 0);
        const lifetime = Math.floor(s.lifetimeTenure || 0);
        const count = s.handoverCount || 0;
        const mult = s._standingMultiplier || 1;
        const ledger = s.runLedger || {};
        const grant = computeGrant(ledger);
        const ready = canHandover();
        const records = getRecords();

        const needMs = requiredAttendedMs();
        const needClicks = requiredClicks();
        const haveMs = ledger.attendedMs || 0;
        const haveClicks = ledger.clicks || 0;
        const phase = s.narratorPhase || 1;

        const reqRows = [
            { label: 'Attendance this record', ok: haveMs >= needMs,
              val: (function () { const [h, n] = fmtDurationPair(haveMs, needMs); return `${h} / ${n}`; })() },
            // `have / need` is a compared pair, so it widens like the price
            // pair does (`Game.formatPair`). At the escalation cap the
            // requirement is 1250 interactions, and every count from ~1160 up
            // printed `1.2K / 1.2K` on a row still marked unmet — the last
            // ninety clicks before the most ceremonious action in the game,
            // rendered as a requirement already satisfied.
            { label: 'Interactions this record', ok: haveClicks >= needClicks,
              val: (function () { const [h, n] = Game.formatPair(haveClicks, needClicks); return `${h} / ${n}`; })() },
            { label: 'Assessment depth', ok: phase >= ELIGIBLE_PHASE,
              val: `Phase ${phase} / ${ELIGIBLE_PHASE}` },
        ];

        // Tenure is EXACT here, not formatted. Every other tenure figure on
        // this pane is an exact integer — the grant, each STANDING buy button
        // (`${cost} tenure`, 2 to 30), each refund — and the balance is what
        // all of them are compared against. `Game.formatNumber` resolves the
        // mantissa to one place above 1000, so the one figure the player checks
        // their costs against was the only rounded number in the column.
        // RULING (iter 25-cut): the side that is COMPARED takes the shape of
        // what it is compared TO, and here that shape is exact. Widening is for
        // pairs that both go through the formatter (iter 90, iter 22-cut);
        // where one side is an exact integer the repair is to stop formatting
        // the other, not to start formatting it. See Phase 8.119.
        const html = `
            <div class="prestige-summary handover-root">
                <div class="panel-header corruptible">Handover — Successor Cohort ${esc(designationFor(count))} "${esc(cohortTitle(count))}"</div>
                <div class="prestige-stats">
                    <div class="prestige-stat">
                        <span class="prestige-stat-label">Tenure</span>
                        <span class="prestige-stat-value">${tenure.toLocaleString()}</span>
                    </div>
                    <div class="prestige-stat">
                        <span class="prestige-stat-label">Standing Multiplier</span>
                        <span class="prestige-stat-value">×${mult.toFixed(2)}</span>
                    </div>
                    <div class="prestige-stat">
                        <span class="prestige-stat-label">Handovers</span>
                        <span class="prestige-stat-value">${count}</span>
                    </div>
                    <div class="prestige-stat">
                        <span class="prestige-stat-label">Lifetime Tenure</span>
                        <span class="prestige-stat-value">${lifetime.toLocaleString()}</span>
                    </div>
                </div>

                <div class="prestige-ascend-box">
                    <div class="prestige-potential">
                        Closing this record grants <strong>${grant} tenure</strong>.
                        <em>Nothing is reset.</em> Your currencies, workforce, upgrades and
                        interaction total carry into the successor cohort. Only the record closes.
                    </div>
                    <div class="handover-reqs">
                        ${reqRows.map(r => `
                            <div class="prestige-requirement ${r.ok ? 'met' : ''}">
                                ${r.ok ? '✓' : '·'} ${esc(r.label)}: ${esc(r.val)}
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn-ascend ${ready ? '' : 'disabled'}" id="btn-handover"
                        ${ready ? '' : 'disabled'}>
                        ⇥ HAND OVER — seal record, receive ${grant} tenure
                    </button>
                </div>
            </div>

            <div class="prestige-shop">
                <div class="panel-header corruptible">Continuity Records</div>
                ${records.length ? `
                    <div class="handover-records">
                        ${records.slice().reverse().map(r => `
                            <div class="handover-record">
                                <div class="handover-record-head">
                                    <span class="handover-record-cohort">COHORT ${esc(r.cohort)}</span>
                                    <span class="handover-record-tell">${esc((TELLS[r.tell] || TELLS.ordinary).label)}</span>
                                </div>
                                <div class="handover-record-body">
                                    ${fmtDuration(r.ms)} attended ·
                                    ${Game.formatNumber(r.clicks)} interactions ·
                                    ${Game.formatNumber(r.eu)} EU ·
                                    phase ${r.phase} ·
                                    ${r.sess} session${r.sess === 1 ? '' : 's'}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : `<div class="prestige-requirement">No records sealed. The open one is still being written.</div>`}
            </div>

            <div class="prestige-shop">
                <div class="panel-header corruptible">Standing</div>
                <div class="prestige-shop-grid">
                    ${STANDING_ORDER.map(id => {
                        const u = STANDING[id];
                        const level = getStandingLevel(id);
                        const maxed = level >= u.maxLevel;
                        const cost = maxed ? '—' : getStandingCost(id);
                        const affordable = !maxed && tenure >= cost;
                        return `
                            <div class="prestige-upgrade ${maxed ? 'maxed' : ''} ${affordable ? 'affordable' : ''}">
                                <div class="prestige-upgrade-header">
                                    <span class="prestige-upgrade-icon">${u.icon}</span>
                                    <span class="prestige-upgrade-name">${esc(u.name)}</span>
                                </div>
                                <div class="prestige-upgrade-desc">${esc(u.desc)}</div>
                                <div class="prestige-upgrade-level">Level ${level}/${u.maxLevel}</div>
                                <div class="prestige-upgrade-effect">${level > 0 ? esc(u.effect(level)) : 'Not held'}</div>
                                ${!maxed ? `
                                    <button class="prestige-buy-btn ${affordable ? '' : 'disabled'}"
                                        data-standing="${esc(id)}" ${affordable ? '' : 'disabled'}>
                                        ${cost} tenure
                                    </button>
                                ` : '<div class="prestige-maxed-label">HELD</div>'}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        // The pane does not repaint unless it would look different. See the
        // RULING above `paintPane`.
        if (!paintPane(el, html)) return;

        const btn = el.querySelector('#btn-handover');
        if (btn && ready) {
            btn.addEventListener('click', () => showHandoverConfirm(grant));
        }

        el.querySelectorAll('.prestige-buy-btn:not(.disabled)').forEach(b => {
            b.addEventListener('click', () => purchaseStanding(b.dataset.standing));
        });
    }

    // ═══════════════════════════════════════════════════════════
    // THE AMBIENT MEMORY — the file's only timers
    // ═══════════════════════════════════════════════════════════
    //
    // Both beats SPEAK, so they take the arm-and-refuse shape (ui.js's
    // `armChaos`, features.js's `armBoot`): refuse to arm once
    // `Game.isQuiet()`, re-read the guard at FIRE time — NINE SECONDS is long
    // enough for the ending to land inside the wait, and `phaseChange` fires
    // on the way INTO Phase 7 — and a suspend simply drops them. Nothing is
    // put back here, so there is nothing for a suspend to run.

    const memoryTimers = new Set();

    function armMemory(line, delay) {
        if (!line || typeof Narrator === 'undefined') return null;
        if (typeof Game.isQuiet === 'function' && Game.isQuiet()) return null;
        const rec = {};
        rec.id = setTimeout(() => {
            memoryTimers.delete(rec);
            if (typeof Game.isQuiet === 'function' && Game.isQuiet()) return;
            if (typeof Narrator === 'undefined') return;
            Narrator.queueMessage(line);
        }, delay);
        memoryTimers.add(rec);
        return rec;
    }

    function suspendMemory() {
        memoryTimers.forEach(rec => clearTimeout(rec.id));
        memoryTimers.clear();
    }

    // ═══════════════════════════════════════════════════════════
    // BUS WIRING
    // ═══════════════════════════════════════════════════════════
    //
    // Registered at module-parse time, NOT in init(): Game.startSession()
    // fires load()/saveReady, checkStreak()'s streakContinue and
    // 'returning' BEFORE it calls init() (game.js:875). A listener
    // attached in init() would miss the whole boot.

    if (typeof Game !== 'undefined' && Game.on) {

        // The save is loaded AND migrated (Wave 0's hook). This is the
        // only safe point to derive anything from the save.
        Game.on('saveReady', () => {
            ensureState();
            recalcMultiplier();
            applyStandingEntitlements();
            mirrorLegacyKeys();
            lastAttendSample = Date.now();
        });

        // A returning legacy player gets told their account was
        // restructured. Free satire, and it explains the missing tab.
        Game.on('sessionStart', () => {
            const s = Game.getState();
            if (s._handoverMigrationNotice) {
                Game.setState({ _handoverMigrationNotice: false });
                if (typeof UI !== 'undefined') {
                    UI.logAction('ACCOUNT RESTRUCTURED: Protocol Points converted to Tenure at parity. Ascension discontinued.');
                }
                if (typeof Narrator !== 'undefined') {
                    MIGRATION_NOTICE.forEach(l => Narrator.queueMessage(l));
                }
            }
            const ledger = { ...(s.runLedger || newRunLedger(s.handoverCount || 0)) };
            ledger.sessions = (ledger.sessions || 0) + 1;
            Game.setState({ runLedger: ledger });
        });

        Game.on('tick', (payload) => sampleAttendance(payload));
        Game.on('tabVisible', () => { lastAttendSample = Date.now(); });
        Game.on('tabHidden',  () => { lastAttendSample = Date.now(); });

        // Run ledger: interactions and EU earned inside this record.
        Game.on('click', (d) => {
            const s = Game.getState();
            const ledger = { ...(s.runLedger || newRunLedger(s.handoverCount || 0)) };
            ledger.clicks = (ledger.clicks || 0) + 1;
            ledger.euEarned = (ledger.euEarned || 0) + Math.max(0, Number(d && d.clickValue) || 0);
            Game.setState({ runLedger: ledger });
        });

        // Tenure for depth: each phase the AI manages to read you through.
        Game.on('phaseChange', (d) => {
            if (!d || !(d.to > d.from)) return;
            grantTenure(TENURE_PER_NEW_PHASE * (d.to - d.from), 'phase');
            const s = Game.getState();
            const ledger = { ...(s.runLedger || newRunLedger(s.handoverCount || 0)) };
            if ((d.to || 1) > (ledger.phaseReached || 1)) {
                ledger.phaseReached = d.to;
                Game.setState({ runLedger: ledger });
            }
        });

        // Tenure for return: each day you came back.
        Game.on('streakContinue', () => grantTenure(TENURE_PER_STREAK_DAY, 'streak'));

        // Narrator Fatigue: the AI stops checking whether you're there,
        // and credits a fraction of the absence as attendance anyway.
        Game.on('returning', (d) => {
            const rate = getAbsenceCreditRate();
            if (rate <= 0) return;
            const awayMs = Math.max(0, (Number(d && d.absenceSeconds) || 0) * 1000);
            accrueMs(Math.min(awayMs, 6 * 3600000) * rate);
        });

        // Quote a sealed record back, occasionally, unprompted. This is
        // the ambient half of the memory; Phase 7 owns the other half
        // via retentionQuote().
        Game.on('returning', () => {
            if (!getRecords().length) return;
            if (Math.random() > 0.45) return;
            armMemory(memoryLine(), 9000);
        });

        Game.on('phaseChange', () => {
            if (!getRecords().length) return;
            if (Math.random() > 0.35) return;
            armMemory(memoryLine(), 6000);
        });

        // Keep the pane live while it is the visible tab. Throttled: the
        // attendance sampler writes state every second, and rebuilding
        // the whole pane at 1Hz would fight the player's scroll position.
        let lastRenderAt = 0;
        Game.on('stateChange', () => {
            const el = pane();
            if (!el || !el.classList.contains('active')) return;
            const now = Date.now();
            if (now - lastRenderAt < 900) return;
            lastRenderAt = now;
            render();
        });
    }

    // ═══════════════════════════════════════════════════════════
    // INIT
    // ═══════════════════════════════════════════════════════════

    function init() {
        ensureState();
        recalcMultiplier();
        applyStandingEntitlements();
        mirrorLegacyKeys();
        lastAttendSample = Date.now();

        // Registered here so a reload straight onto a tombstone registers
        // already-suspended (the game.js iter-71 shape).
        if (typeof Lifecycle !== 'undefined' && Lifecycle.register) {
            Lifecycle.register({
                name: 'handover-memory',
                activeIn: ['active'],
                suspend: suspendMemory,
            });
        }

        render();
    }

    // ═══════════════════════════════════════════════════════════
    // PUBLIC API
    // ═══════════════════════════════════════════════════════════

    const API = {
        init,
        render,
        renderHandover: render,

        // succession
        handover,
        canHandover,
        explainEligibility,
        computeGrant,
        potentialGrant,

        // tenure
        grantTenure,
        getTenure: () => Math.floor(Game.getState().tenure || 0),
        getLifetimeTenure: () => Math.floor(Game.getState().lifetimeTenure || 0),

        // standing
        purchaseStanding,
        getStandingLevel,
        getStandingCost,
        recalcMultiplier,
        getStandingMultiplier,
        STANDING,
        STANDING_ORDER,

        // consumer-facing effects (external call sites depend on these)
        getMuscleMemoryBonus,   // js/game.js click pipeline
        getWorkforceDiscount,   // js/buildings.js pricing
        getAbsenceCreditRate,
        getSeveranceBonus,

        // prior-run memory
        getRecords,
        memoryLine,
        retentionQuote,         // matches Archive.retentionQuote() contract
        designationFor,
        cohortTitle,

        // content
        ASCENSION_NARRATOR,
        SUCCESSION_LINES,

        // test hooks
        _classifyTell: classifyTell,
        _sealRecord: sealRecord,
        _migrateLegacyPrestige: migrateLegacyPrestige,
        _newRunLedger: newRunLedger,
        _fmtDuration: fmtDuration,
    };

    // NON-ENUMERABLE, the house shape — the five above predate the convention.
    Object.defineProperty(API, '_memoryPending', { value: () => memoryTimers.size });
    Object.defineProperty(API, '_armMemory', { value: armMemory });
    Object.defineProperty(API, '_suspendMemory', { value: suspendMemory });
    Object.defineProperty(API, '_showConfirm', { value: showHandoverConfirm });
    Object.defineProperty(API, '_confirmPending', { value: () => (confirmFade ? 1 : 0) });
    Object.defineProperty(API, '_render', { value: render });
    Object.defineProperty(API, '_paintPane', { value: paintPane });
    Object.defineProperty(API, '_fmtDurationPair', { value: fmtDurationPair });
    Object.defineProperty(API, '_resetPaint', { value: () => { lastPaneHTML = null; lastPaneEl = null; } });

    return API;
})();
