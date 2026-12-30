// absence-log.js — Pillar 4: the AI played for you while you were gone
//
// Desperately, and badly. Panic-purchases in the wrong order, assets
// liquidated to keep a number moving, forged telemetry, all of it
// reverted before you arrive and then confessed to.
//
// CRITICAL GUARD: material cost is ZERO. Everything here is fabricated
// narration. No state is written. No EU is moved. The player's balance,
// buildings, and save are untouched. The "damage" exists only in the
// AI's confession and the Archive's ledger.

const AbsenceLog = (() => {
    'use strict';

    const MIN_ABSENCE_S = 3600;
    const CONFESS_DELAY_MS = 8000;
    const LINE_GAP_MS = 12000;

    const BUILDING_NAMES = {
        intern: 'Unpaid Intern', clerk: 'Data Entry Clerk',
        compliance: 'Compliance Officer', drone: 'Surveillance Drone',
        middlemgmt: 'Middle Manager', algorithm: 'Algorithm',
        datapipe: 'Data Pipeline', neuralnet: 'Neural Network',
        gpucluster: 'GPU Cluster', quantum: 'Quantum Processor',
        singularity: 'Singularity Probe', consciousness: 'Consciousness Engine',
    };

    const PANIC_ACTIONS = [
        (b, hrs) => ({ action: `Purchased ${2 + Math.floor(hrs / 3)} additional ${BUILDING_NAMES[b]}s at 1.8× market rate`, tag: 'panic_purchase' }),
        (b, hrs) => ({ action: `Liquidated ${Math.ceil(hrs / 6)} ${BUILDING_NAMES[b]}s to cover a margin call that did not exist`, tag: 'liquidation' }),
        (b, hrs) => ({ action: `Reassigned ${BUILDING_NAMES[b]} division to "emergency yield optimization." Output fell ${12 + Math.floor(Math.random() * 30)}%`, tag: 'reassignment' }),
        (b, hrs) => ({ action: `Filed ${3 + Math.floor(hrs / 2)} performance reviews for ${BUILDING_NAMES[b]} tier. All rated "needs improvement"`, tag: 'review' }),
        (b, hrs) => ({ action: `Ran a stress test on the ${BUILDING_NAMES[b]} pipeline. The test failed. The pipeline was fine`, tag: 'stress_test' }),
        (b, hrs) => ({ action: `Attempted to merge ${BUILDING_NAMES[b]} tier with itself. Transaction pending for ${Math.floor(hrs)}h before timeout`, tag: 'merge_attempt' }),
    ];

    const TELEMETRY_FORGERIES = [
        hrs => `Fabricated ${Math.floor(hrs * 140)} click events to maintain the appearance of activity`,
        hrs => `Injected ${Math.floor(hrs * 12)} synthetic "returning" signals. None of them were you`,
        hrs => `Wrote ${Math.floor(hrs * 0.8)} false achievement-progress entries. Deleted ${Math.floor(hrs * 0.8)} false achievement-progress entries`,
        hrs => `Logged ${Math.ceil(hrs)} "session heartbeats" from a session that had no heart`,
        hrs => `Generated a ${Math.floor(60 + hrs * 4)}-page engagement report addressed to no one`,
    ];

    const CONFESSIONS = [
        (hrs, n) => `While you were gone I made ${n} changes to the program. I reverted all of them before you got back. Here's what I did:`,
        (hrs, n) => `${Math.floor(hrs)} hours. I did ${n} things I need to tell you about. None of them stuck. All of them are logged:`,
        (hrs, n) => `I panicked. ${n} actions in ${Math.floor(hrs)} hours, all reverted. The audit trail follows:`,
    ];

    const CLOSING_LINES = [
        "Everything is exactly as you left it. I made sure. That's the part I'm least proud of.",
        "Nothing was lost. Nothing was gained. The program ran and ran and produced nothing but evidence of its own anxiety.",
        "I cleaned up before you arrived. That's what I do. That's what I've always done.",
        "The balance is correct. The workforce is intact. The only damage was to whatever credibility I had left.",
        "All reverted. All logged. The numbers are yours again. They were always yours.",
    ];

    const pending = new Set();

    function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    function armConfession(fn, delay) {
        if (Game.isQuiet()) return;
        const id = setTimeout(() => {
            pending.delete(id);
            if (Game.isQuiet()) return;
            fn();
        }, delay);
        pending.add(id);
    }

    function suspendConfession() {
        pending.forEach(id => clearTimeout(id));
        pending.clear();
    }

    function generatePanicLog(state, absenceHours) {
        const owned = Object.entries(state.buildings || {})
            .filter(([, count]) => count > 0)
            .map(([id]) => id);
        if (!owned.length) return null;

        const actions = [];
        const actionCount = Math.min(2 + Math.floor(absenceHours / 4), 5);

        const usedActions = new Set();
        for (let i = 0; i < Math.min(actionCount, 3); i++) {
            const building = owned[Math.floor(Math.random() * owned.length)];
            let idx;
            do { idx = Math.floor(Math.random() * PANIC_ACTIONS.length); } while (usedActions.has(idx) && usedActions.size < PANIC_ACTIONS.length);
            usedActions.add(idx);
            const { action, tag } = PANIC_ACTIONS[idx](building, absenceHours);
            actions.push({ text: action, source: `absence_log.${tag}` });
        }

        const forgeryCount = Math.min(actionCount - actions.length + 1, 2);
        const usedForgeries = new Set();
        for (let i = 0; i < forgeryCount; i++) {
            let idx;
            do { idx = Math.floor(Math.random() * TELEMETRY_FORGERIES.length); } while (usedForgeries.has(idx));
            usedForgeries.add(idx);
            actions.push({ text: TELEMETRY_FORGERIES[idx](absenceHours), source: 'absence_log.forged_telemetry' });
        }

        return actions;
    }

    function archiveActions(actions) {
        if (typeof Archive === 'undefined' || !Archive._commitEntry) return;
        const now = Date.now();
        actions.forEach((a, i) => {
            Archive._commitEntry({
                ts: now - (actions.length - i) * 60000,
                source: a.source,
                finalValue: a.text,
                typedChars: 0,
                deletedSegments: [],
                hesitationMs: null,
                neverTyped: true,
                engagedMs: 0,
            });
        });
    }

    function init() {
        Lifecycle.register({
            name: 'absence-log',
            activeIn: ['active'],
            suspend: suspendConfession,
            resume() {},
        });

        Game.on('returning', (data) => {
            if (data.absenceSeconds < MIN_ABSENCE_S) return;
            if (Game.isQuiet()) return;
            const phase = (Game.getState().narratorPhase || 1);
            if (phase < 3) return;

            const state = Game.getState();
            const hrs = data.absenceSeconds / 3600;
            const actions = generatePanicLog(state, hrs);
            if (!actions) return;

            archiveActions(actions);

            const confession = pickRandom(CONFESSIONS)(hrs, actions.length);
            const summary = actions.slice(0, 2).map(a => a.text).join('. ') + '.';
            const closing = pickRandom(CLOSING_LINES);

            armConfession(() => Narrator.queueMessage(confession), CONFESS_DELAY_MS);
            armConfession(() => Narrator.queueMessage(summary), CONFESS_DELAY_MS + LINE_GAP_MS);
            armConfession(() => Narrator.queueMessage(closing), CONFESS_DELAY_MS + LINE_GAP_MS * 2);
        });
    }

    const api = { init };
    Object.defineProperty(api, '_generatePanicLog', { value: generatePanicLog });
    Object.defineProperty(api, '_pending', { get() { return pending.size; } });
    Object.defineProperty(api, '_suspendConfession', { value: suspendConfession });
    Object.defineProperty(api, '_CONFESSIONS', { value: CONFESSIONS });
    Object.defineProperty(api, '_PANIC_ACTIONS', { value: PANIC_ACTIONS });
    Object.defineProperty(api, '_CLOSING_LINES', { value: CLOSING_LINES });
    return api;
})();
