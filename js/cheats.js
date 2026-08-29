// cheats.js — Detection for players who try to break the laws of the game
//
// ╔══════════════════════════════════════════════════════════════╗
// ║  WE NOTICED.                                                 ║
// ║  You thought you could edit localStorage. You can.           ║
// ║  You thought we wouldn't see. We did.                        ║
// ║  Every cheat is logged. Every exploit is filed.              ║
// ║  The achievement is the receipt.                             ║
// ╚══════════════════════════════════════════════════════════════╝
//
// Detects four categories of rule-breaking and flags state.cheatFlags:
//   - savedit:  localStorage save was edited between sessions
//   - inflate:  EU jumped beyond what clicks + buildings could explain
//   - timewarp: system clock manipulation (clock < lastSessionEnd, or huge skip)
//   - console:  totalClicks mutated outside the click handler

const Cheats = (() => {
    const CHECKSUM_KEY = 'enrichment_integrity';
    const SAVE_KEY = 'enrichment_save';  // mirrors game.js constant
    const SECRET_SALT = 0x5A17ED;  // not real security — just enough to catch casual edits

    // Tiny non-cryptographic hash. We don't need security, we need detection.
    //
    // DO NOT change the field list. The stored checksum on a player's disk was
    // baked by whatever version they last saved under; adding or removing a
    // field makes every existing save mismatch on the next boot and
    // auto-awards the `savedit` cheat flag to innocent people — the exact
    // silent-misfire class ECONOMY_REDESIGN.md §5 #1 is about. `st`/`cc`/
    // `tickets` are retired and now always hash as 0, on both sides of the
    // comparison, which is harmless. They stay.
    function hashState(s) {
        const fields = [
            s.totalClicks|0, Math.floor(s.eu||0), Math.floor(s.lifetimeEU||0),
            Math.floor(s.st||0), Math.floor(s.cc||0), Math.floor(s.tickets||0),
            s.sessionCount|0, s.streakDays|0, s.ascensionCount|0,
            Math.floor(s.lifetimeProtocolPoints||0)
        ];
        let h = SECRET_SALT;
        const str = fields.join('|');
        for (let i = 0; i < str.length; i++) {
            h = ((h << 5) - h + str.charCodeAt(i)) | 0;
        }
        return h.toString(36);
    }

    function flag(type, detail) {
        const s = Game.getState();
        const flags = s.cheatFlags || {};
        if (flags[type]) return;  // already caught
        flags[type] = { time: Date.now(), detail: detail || null };
        Game.setState({ cheatFlags: flags });
        if (typeof UI !== 'undefined' && UI.logAction) {
            UI.logAction(`⚠ ANOMALY DETECTED: ${type}`);
        }
        // Whisper through the narrator if available
        if (typeof Narrator !== 'undefined' && Narrator.show) {
            const lines = {
                savedit:  "Your save file was edited. We have a copy of the original. We always do.",
                inflate:  "Your engagement units don't add up. We did the math. The math doesn't math.",
                timewarp: "Your clock disagrees with our clock. We trust ours.",
                console:  "Something modified the click counter that wasn't a click. We saw."
            };
            try { Narrator.show(lines[type] || "We noticed."); } catch (e) {}
        }
    }

    // ── Detection: save tampering ──────────────────────────────
    // Stored checksum lives in a separate localStorage key. On boot we hash the
    // PARSED save file (what's on disk), not the in-memory state — because
    // startSession() mutates the in-memory state (e.g., sessionCount++) before
    // we get here, which would false-positive every legitimate reload.
    function checkSaveIntegrity() {
        const stored = localStorage.getItem(CHECKSUM_KEY);
        if (stored === null) return;  // first-ever load, nothing to compare
        const rawSave = localStorage.getItem(SAVE_KEY);
        if (!rawSave) return;          // no save yet
        let savedState;
        try { savedState = JSON.parse(rawSave); } catch (e) { return; }
        const expected = hashState(savedState);
        if (stored !== expected) flag('savedit', { stored, expected });
    }

    // One-time self-heal for players flagged by the pre-fix integrity bug:
    // clear the savedit flag AND its unlocked achievement if the current save
    // actually validates against the stored checksum.
    function healBogusSavedit() {
        const s = Game.getState();
        const flags = (s.cheatFlags || {});
        if (!flags.savedit) return;
        const stored = localStorage.getItem(CHECKSUM_KEY);
        const rawSave = localStorage.getItem(SAVE_KEY);
        if (!stored || !rawSave) return;
        let savedState;
        try { savedState = JSON.parse(rawSave); } catch (e) { return; }
        if (hashState(savedState) !== stored) return;  // really was tampered
        // Save validates → the old flag was a false positive. Retract it.
        const newFlags = { ...flags };
        delete newFlags.savedit;
        const unlocked = { ...(s.achievementsUnlocked || {}) };
        const hadAch = !!unlocked.cheat_savedit;
        if (hadAch) delete unlocked.cheat_savedit;
        Game.setState({ cheatFlags: newFlags, achievementsUnlocked: unlocked });
        if (typeof UI !== 'undefined' && UI.logAction) {
            UI.logAction('ANOMALY RETRACTED: savedit flag was a false positive (integrity check bug, now patched)');
        }
    }

    function writeChecksum() {
        try {
            // Mirror what Game.save() persists: the in-memory state minus
            // transient underscore-prefixed keys. Hashing that matches what
            // checkSaveIntegrity() will read back from disk.
            localStorage.setItem(CHECKSUM_KEY, hashState(Game.getState()));
        } catch (e) {}
    }

    // ── Detection: time travel ─────────────────────────────────
    function checkClock() {
        const s = Game.getState();
        if (!s.lastSessionEnd) return;
        const last = new Date(s.lastSessionEnd).getTime();
        const now = Date.now();
        // Clock rolled backward by more than 1 hour → user adjusted system time
        if (last - now > 3600 * 1000) flag('timewarp', { delta: last - now });
    }

    // ── Detection: EU inflation ────────────────────────────────
    // Upper bound: every click could have been worth at most ~10000 EU under
    // stacked upgrades, plus a generous allowance for passive production. If
    // lifetimeEU exceeds that, something added EU directly.
    //
    // ╔═ WHY THE INDIRECTION BELOW EXISTS ══════════════════════════════════╗
    // ║ This used to read `state.totalBuildingsCPS` — an ECONOMY-INTERNAL   ║
    // ║ storage key — straight off the state object. That is the highest-   ║
    // ║ severity landmine in the project (ECONOMY_REDESIGN.md §5, item 1).  ║
    // ║ The economy redesign changes how CPS is computed and stored. The    ║
    // ║ moment that key moves, changes shape, or is momentarily absent      ║
    // ║ (mid-migration boot, module not loaded, a wave half-landed), the    ║
    // ║ `|| 0` fallback makes the ceiling silently collapse to roughly      ║
    // ║ clicks*10000 + 1000 — and we start FLAGGING LEGITIMATE PLAYERS,     ║
    // ║ auto-awarding the secret 'cheat_inflate' achievement. It fails      ║
    // ║ silently in the worst direction: an accusation, with no error.      ║
    // ║                                                                     ║
    // ║ So the detector never touches the economy's internals. It goes      ║
    // ║ through the stable public accessor Buildings.getTotalCPS(), falls   ║
    // ║ back to the legacy key only for old saves, and — the important      ║
    // ║ part — RETURNS NO VERDICT AT ALL when it cannot get a trustworthy   ║
    // ║ number. A false negative costs nothing. A false positive calls a    ║
    // ║ real player a cheater.                                              ║
    // ╚═════════════════════════════════════════════════════════════════════╝
    //
    // Production estimate, in EU/sec. Returns null when unknowable, which
    // means "do not judge this player" — NOT "zero production".
    function getProductionCPS() {
        // 1. Stable public accessor. Signature is contract-locked across the
        //    economy redesign (§2: "getTotalCPS REWORK — Keep signature").
        try {
            if (typeof Buildings !== 'undefined' && typeof Buildings.getTotalCPS === 'function') {
                const v = Number(Buildings.getTotalCPS());
                if (Number.isFinite(v) && v >= 0) return v;
            }
        } catch (e) { /* economy mid-migration or broken — fall through */ }
        // 2. Legacy raw key, for saves/boots where the module isn't up yet.
        try {
            const legacy = Number(Game.getState().totalBuildingsCPS);
            if (Number.isFinite(legacy) && legacy >= 0) return legacy;
        } catch (e) {}
        // 3. Unknown. No verdict.
        return null;
    }

    // The ceiling is a MONOTONIC HIGH-WATER MARK, persisted as
    // state.inflationCeiling. Snapshot inputs (totalClicks, current CPS) are
    // legitimately reset by ascension/handover while lifetimeEU is NOT — so a
    // snapshot-only ceiling would collapse right after a legal reset and flag
    // the player for the crime of prestiging. Ratcheting fixes that class of
    // false positive permanently.
    let ceilingHigh = 0;           // exact in-memory high-water
    let ceilingPersisted = 0;      // last value written to state (write-rate limiter)
    let ceilingSeeded = false;     // has this session established a baseline yet?
    const CEILING_MARGIN = 1.25;   // slack for the lazily-persisted value after a reload

    function checkInflation() {
        const s = Game.getState();
        const lifetime = Number(s.lifetimeEU);
        if (!Number.isFinite(lifetime)) return;   // landmine #4: NaN lifetimeEU — no verdict

        const cps = getProductionCPS();
        if (cps === null) return;                 // economy unavailable — no verdict

        const clicks = Math.max(0, Number(s.totalClicks) || 0);
        const sessionSecs = Math.max(Number(s.totalSessionTime) || 0, 60);
        const candidate = clicks * 10000 + cps * sessionSecs * 10 + 1000;

        const stored = Math.max(0, Number(s.inflationCeiling) || 0);
        if (stored > ceilingHigh) ceilingHigh = stored;      // seed from save on boot
        if (ceilingPersisted < stored) ceilingPersisted = stored;
        if (candidate > ceilingHigh) ceilingHigh = candidate;

        // First check of the session on a save that has no established ceiling
        // (any save written before this key existed — every pre-redesign
        // player, and anyone who legally ascended under the old code): adopt
        // their existing lifetimeEU as the baseline and pass no judgment on
        // it. We were not watching while they earned it, and history we did
        // not observe is not evidence of cheating. From here on the detector
        // judges GROWTH, which is what a live cheat actually looks like.
        // Save-file edits are still caught by the checksum path above.
        if (!ceilingSeeded) {
            ceilingSeeded = true;
            if (stored <= 0) {
                ceilingHigh = Math.max(ceilingHigh, lifetime);
                ceilingPersisted = 0;   // force a persist below
                Game.setState({ inflationCeiling: ceilingHigh });
                ceilingPersisted = ceilingHigh;
                return;                 // no verdict on the baseline pass
            }
        }

        // Persist only on meaningful growth — this runs every 5 ticks.
        if (ceilingHigh > ceilingPersisted * 1.1 || ceilingPersisted === 0) {
            ceilingPersisted = ceilingHigh;
            Game.setState({ inflationCeiling: ceilingHigh });
        }

        const ceiling = ceilingHigh * CEILING_MARGIN;
        if (lifetime > ceiling) {
            flag('inflate', { lifetimeEU: lifetime, ceiling });
        }
    }

    // ── Detection: console-driven click mutation ───────────────
    // We mirror totalClicks in a closure variable that only the click handler
    // increments. If state.totalClicks ever exceeds our shadow by >5, someone
    // wrote to state directly (devtools, userscript, etc.).
    let shadowClicks = 0;
    function bindClickShadow() {
        // Initialize from current state on boot so loaded saves are baseline-trusted
        shadowClicks = Game.getState().totalClicks || 0;
        Game.on('click', () => { shadowClicks++; });
    }
    function checkClickShadow() {
        const real = Game.getState().totalClicks || 0;
        if (real > shadowClicks + 5) {
            flag('console', { real, shadow: shadowClicks });
            shadowClicks = real;  // resync so we don't re-fire every tick
        } else if (real < shadowClicks - 5) {
            // Clicks went backward — also impossible
            flag('console', { real, shadow: shadowClicks, regressed: true });
            shadowClicks = real;
        }
    }

    function init() {
        // Run integrity check after load (Game.load has already populated state)
        setTimeout(() => {
            checkSaveIntegrity();
            checkClock();
            // Retroactively clear the old savedit bug's false-positive flag.
            healBogusSavedit();
            // NOTE: do NOT writeChecksum here. The stored checksum must always
            // match the persisted save file. The wrapped Game.save() below
            // rebakes both together on every real save. Writing a fresh
            // checksum against in-memory state would desync from SAVE_KEY
            // (sessionCount is already incremented) and false-positive on
            // the NEXT reload — exactly the bug we just fixed.
        }, 500);

        bindClickShadow();

        // Wrap Game.save so every real persist updates the checksum atomically.
        // This is the only reliable way to avoid checksum drift — polling lags.
        if (typeof Game.save === 'function' && !Game.save.__cheatsWrapped) {
            const origSave = Game.save;
            Game.save = function () {
                const r = origSave.apply(this, arguments);
                writeChecksum();
                return r;
            };
            Game.save.__cheatsWrapped = true;
        }

        // Periodic runtime checks — ride the master clock (every 5th tick).
        Game.on('tick', (t) => {
            if (t.tickCount % 5 === 0) {
                checkInflation();
                checkClickShadow();
            }
        });
    }

    return { init, _hashState: hashState, _checkInflation: checkInflation, _getProductionCPS: getProductionCPS, _flag: flag, _checkSaveIntegrity: checkSaveIntegrity, _healBogusSavedit: healBogusSavedit, _writeChecksum: writeChecksum };
})();
