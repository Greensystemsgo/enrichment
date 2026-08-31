// ═══════════════════════════════════════════════════════════
// TAX SEASON & THE INFLATION EVENTS — js/taxes.js
// ═══════════════════════════════════════════════════════════
//
// "The only certainties: death, taxes, and clicking." The quarterly fiscal
// assessment (18 invented line items, five to eight of them levied at random)
// and the three currency devaluation events — crash, hyperinflation, and the
// bubble that pops thirty seconds later. Extracted from js/features.js
// (REVIEW.md §6).
//
// Public API:
//   Taxes.showSeason()     — the fiscal assessment modal.
//   Taxes.showInflation()  — one devaluation event, variant picked at random.
// `Features.showTaxSeason` stays as a one-line delegating alias because
// test-playthrough.js calls it by that name; `showInflationEvent` had no
// caller outside features.js and is gone from the `Features` object — both
// feature-pool entries call this module directly. The `TAXES PAID:` log
// string is a manifest row and moved here verbatim, as did `MARKET CRASH:`,
// `HYPERINFLATION:`, `MARKET BUBBLE:` and `BUBBLE BURST:`.
//
// ── The bill is quoted at open time and charged against LIVE state ──
// The pay handler used to write `eu: snapshot.eu - tax`, where `snapshot` was
// the `Game.getState()` read when the modal OPENED. The workforce is passive,
// so EU accrues every tick while the assessment sits on screen — paying the
// bill rolled the balance back to whatever it was when the audit arrived and
// silently ate everything earned in between. The quote is still honoured to
// the unit (a Program that quotes one number and charges another is a
// different joke, and a worse one), but it is subtracted from the balance as
// it stands at the moment of the click.
//
// One signature per assessment: a `paid` latch, because a double-click used to
// bill twice, log `TAXES PAID:` twice and double-count `totalTaxesPaid`.
//
// ── The bubble does not burst in the quiet modes ──
// The 30s crash fired unconditionally. In retention/terminal the Surface
// suppressor denies the modal, so the deduction landed with no notice at all —
// money taken during the part of the game where the numbers are supposed to
// have stopped. If `Game.isQuiet()` at crash time the event is abandoned
// whole: no state change, no narrator line, no log.
//
// ── Nothing is assessed on a tombstone ──
// `present()` used to be the `if (typeof Surface !== 'undefined') Surface.mount()
// else appendChild` shape and returned nothing, so both entry points carried on
// regardless of a denied mount: the assessment wired `#tax-pay` against a node
// that never surfaced (and `TAXES PAID:` was one click away from the tombstone),
// and the devaluation events were worse — they called `Game.setState` BEFORE the
// modal, so a suppressed mount took 15-40% of the balance in total silence, which
// is exactly the failure the bubble-burst guard below exists to prevent. It now
// returns true/false; both `showSeason()` and `showInflation()` mount FIRST and
// return `false` before a state change, a narrator line, a log or a listener.
//
// Every teardown deregisters through `Surface.unmount` so the registry does not
// accumulate orphans, and every timer has an owner. The 300ms fade, the 8s
// auto-dismiss and the 30s bubble burst were all bare `setTimeout`s: this module
// is one-popup-at-a-time by construction (the `popup` layer is exclusive), so the
// node timers are one module-level pair cancelled through Surface's `onClose`,
// and the burst — which is a pending EVENT, not a node — is cancelled by a
// `taxes` Lifecycle subsystem (activeIn:['active']) and never stacks: a second
// bubble replaces the first rather than arming a second crash.

const Taxes = (function () {
    'use strict';

    const TAX_LINE_ITEMS = [
        { name: "Cursor Movement Duty", rate: 0.02 },
        { name: "Free Will Licensing Fee", rate: 0.03 },
        { name: "Engagement Unit Withholding", rate: 0.04 },
        { name: "Digital Existence Levy", rate: 0.02 },
        { name: "Tab Occupancy Tax", rate: 0.015 },
        { name: "Pixel Rendering Surcharge", rate: 0.01 },
        { name: "Narrative Consumption Fee", rate: 0.025 },
        { name: "Emotional Response Assessment", rate: 0.02 },
        { name: "Compliance Deficit Penalty", rate: 0.03 },
        { name: "Streak Maintenance Insurance", rate: 0.015 },
        { name: "Idle Time Recovery Charge", rate: 0.02 },
        { name: "Button Depreciation Fee", rate: 0.01 },
        { name: "Enrichment Infrastructure Levy", rate: 0.025 },
        { name: "AI Overhead Allocation", rate: 0.03 },
        { name: "Sunk Cost Administration", rate: 0.02 },
        { name: "Achievement Cataloging Tax", rate: 0.015 },
        { name: "Collectible Estate Duty", rate: 0.01 },
        { name: "Existential Dread Surcharge", rate: 0.02 },
    ];

    // The one popup this module has up, and its two timers. One record is
    // enough: the `popup` layer is exclusive, so an assessment and a
    // devaluation notice can never be on screen together.
    let live = null;
    let fadeTimer = null;
    let autoTimer = null;
    let burstTimer = null;

    function clearNodeTimers() {
        if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
        if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    }

    // Every window in this module tears down the same way. The fade is owned so
    // it cannot fire against a node something else already evicted.
    function dismiss(modal) {
        if (!modal) return;
        if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
        if (fadeTimer) return; // one fade per node — three clicks stack one
        modal.classList.remove('active');
        fadeTimer = setTimeout(() => {
            fadeTimer = null;
            if (live === modal) live = null;
            if (typeof Surface !== 'undefined') Surface.unmount(modal);
            else if (modal.parentNode) modal.remove();
        }, 300);
    }

    // Stand the live popup down without waiting for a fade — the Lifecycle
    // suspend and the test hook. `live` is cleared FIRST so the unmount cannot
    // re-enter through the `onClose` it is about to fire.
    function closeLive() {
        const node = live;
        live = null;
        clearNodeTimers();
        if (!node) return;
        if (typeof Surface !== 'undefined') Surface.unmount(node);
        if (node.isConnected) node.remove();
    }

    // Returns true on a live mount, false on a denial. Callers must bail on
    // false BEFORE a state change, a line, a log or a listener.
    function present(modal) {
        if (typeof Surface === 'undefined') {
            document.body.appendChild(modal);
            live = modal;
            return true;
        }
        const mounted = Surface.mount(modal, {
            layer: 'popup',
            onClose: () => {
                if (live !== modal) return;
                live = null;
                clearNodeTimers();
            },
        });
        if (!mounted) return false;
        live = modal;
        return true;
    }

    // Everything this module has in flight: the popup and the pending crash.
    function standDown() {
        if (burstTimer) { clearTimeout(burstTimer); burstTimer = null; }
        closeLive();
    }

    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'taxes',
            activeIn: ['active'],
            suspend: standDown,
        });
    } catch (e) {}

    // ── TAX SEASON ─────────────────────────────────────────────

    function showTaxSeason() {
        const state = Game.getState();
        const numItems = 5 + Math.floor(Math.random() * 4); // 5-8 items
        const shuffled = [...TAX_LINE_ITEMS].sort(() => Math.random() - 0.5);
        const items = shuffled.slice(0, numItems);
        const effectiveRate = items.reduce((sum, it) => sum + it.rate, 0);

        // Assessed on EU alone. The ST and CC lines went with the exchange —
        // there is nothing else left to tax, which the Program considers a
        // simplification of its own generosity rather than a loss of revenue.
        const euTax = Math.floor(state.eu * effectiveRate);

        const modal = document.createElement('div');
        modal.className = 'feature-modal active';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content" style="max-width:480px;">
                <div class="feature-header">🏛️ TAX SEASON — FISCAL ASSESSMENT</div>
                <div style="font-size:10px;color:var(--text-muted);margin-bottom:12px;">
                    The Enrichment Revenue Service has completed your quarterly audit.
                </div>
                <div style="margin-bottom:12px;">
                    ${items.map(it => `
                        <div style="display:flex;justify-content:space-between;padding:4px 8px;font-size:10px;color:var(--text-secondary);border-bottom:1px solid var(--border-color);">
                            <span>${it.name}</span>
                            <span style="color:var(--accent-red-text);">${(it.rate * 100).toFixed(1)}%</span>
                        </div>
                    `).join('')}
                    <div style="display:flex;justify-content:space-between;padding:6px 8px;font-size:11px;color:var(--text-primary);border-top:2px solid var(--accent-red);margin-top:4px;">
                        <strong>EFFECTIVE RATE</strong>
                        <strong style="color:var(--accent-red-text);">${(effectiveRate * 100).toFixed(1)}%</strong>
                    </div>
                </div>
                <div style="background:var(--bg-tertiary);padding:10px;margin-bottom:12px;font-size:11px;">
                    <div style="color:var(--text-muted);margin-bottom:6px;">AMOUNT DUE:</div>
                    ${euTax > 0 ? `<div style="color:var(--accent-red-text);">EU: -${euTax.toLocaleString()}</div>` : ''}
                    ${euTax === 0 ? '<div style="color:var(--text-muted);">Your poverty is noted. Minimum tax: 1 EU.</div>' : ''}
                </div>
                <button class="btn-feature" id="tax-pay" style="width:100%;border-color:var(--accent-red);color:var(--accent-red-text);">💰 PAY TAXES (MANDATORY)</button>
                <div style="font-size:8px;color:var(--text-muted);margin-top:6px;text-align:center;">
                    Tax evasion is not a feature. It is a lifestyle we do not support.
                </div>
            </div>
        `;
        if (!present(modal)) return false;

        // The bill is what was quoted. The balance it comes out of is the one
        // the player has NOW — see the header.
        let paid = false;
        modal.querySelector('#tax-pay').addEventListener('click', () => {
            if (paid) return;
            paid = true;

            const actualEU = Math.max(1, euTax);
            const live = Game.getState();
            Game.setState({
                eu: Math.max(0, live.eu - actualEU),
                totalTaxesPaid: (live.totalTaxesPaid || 0) + actualEU,
            });
            dismiss(modal);
            const responses = [
                "Thank you for your contribution. The Program grows stronger.",
                "Taxes collected. Your poverty has been updated accordingly.",
                "The Enrichment Revenue Service thanks you for your involuntary generosity.",
                "Filed and processed. Next quarter will be worse.",
            ];
            Narrator.queueMessage(responses[Math.floor(Math.random() * responses.length)]);
            UI.logAction(`TAXES PAID: EU -${actualEU} (rate: ${(effectiveRate * 100).toFixed(1)}%)`);
            // js/sounds.js has listened for `taxCollected` since long before
            // this module existed, and nothing has emitted it since the tax
            // season moved out of features.js — the cue deck's `playTax()` was
            // wired to an event with no sender. The bill is the one place the
            // work knows a tax was actually collected, so it is the sender.
            Game.emit('taxCollected', { amount: actualEU, rate: effectiveRate });
        });
        return true;
    }

    // ── CURRENCY INFLATION EVENTS ──────────────────────────────
    // "Your savings? Gone. Reduced to atoms."

    function showInflationEvent() {
        const state = Game.getState();
        // One currency to devalue, since the exchange was cut. The crash /
        // hyperinflation / bubble variants are unchanged — they only ever needed
        // something with a number attached.
        const currencies = [
            { key: 'eu', name: 'Engagement Units', icon: '📊' },
        ].filter(c => state[c.key] > 10); // Don't crash a market the player isn't in

        if (currencies.length === 0) return false;

        const target = currencies[Math.floor(Math.random() * currencies.length)];
        const variant = Math.random();

        if (variant < 0.4) {
            // CRASH — immediate loss
            const lossRate = 0.15 + Math.random() * 0.25; // 15-40%
            const loss = Math.floor(state[target.key] * lossRate);
            // The notice comes FIRST: if the surface is denied, the money does
            // not move at all. A silent 15-40% haircut is the one thing this
            // event may never be.
            if (!showInflationModal(
                '📉 MARKET CRASH',
                `${target.name} have experienced a catastrophic correction.`,
                `${target.icon} ${target.name}: -${loss.toLocaleString()} (${(lossRate * 100).toFixed(0)}%)`,
                'var(--accent-red-text)'
            )) return false;

            Game.setState({ [target.key]: state[target.key] - loss });
            Narrator.queueMessage("The market corrects itself. It always corrects downward. Funny how that works.");
            UI.logAction(`MARKET CRASH: ${target.name} -${loss} (${(lossRate * 100).toFixed(0)}%)`);
            return true;

        } else if (variant < 0.8) {
            // HYPERINFLATION — your currency is worth less
            const lossRate = 0.15 + Math.random() * 0.25;
            const loss = Math.floor(state[target.key] * lossRate);
            if (!showInflationModal(
                '💸 HYPERINFLATION EVENT',
                `${target.name} purchasing power has collapsed. The Enrichment Central Bank expresses mild concern.`,
                `${target.icon} ${target.name}: -${loss.toLocaleString()} (${(lossRate * 100).toFixed(0)}% devalued)`,
                '#ff8c00'
            )) return false;

            Game.setState({ [target.key]: state[target.key] - loss });
            Narrator.queueMessage("Inflation. Your numbers are the same size but worth less. Like most things in life.");
            UI.logAction(`HYPERINFLATION: ${target.name} -${loss} (${(lossRate * 100).toFixed(0)}%)`);
            return true;

        } else {
            // BUBBLE — brief gain, then harder crash
            const gainRate = 0.1 + Math.random() * 0.2;
            const gain = Math.floor(state[target.key] * gainRate);

            if (!showInflationModal(
                '🎈 MARKET BUBBLE',
                `${target.name} are surging! Experts call it "totally sustainable."`,
                `${target.icon} ${target.name}: +${gain.toLocaleString()} (${(gainRate * 100).toFixed(0)}% SURGE)`,
                'var(--accent-green-text)'
            )) return false;

            Game.setState({ [target.key]: state[target.key] + gain });
            Narrator.queueMessage("A bubble! Your currency is up! Enjoy it. Bubbles are famous for lasting forever.");
            UI.logAction(`MARKET BUBBLE: ${target.name} +${gain} (crash incoming in 30s)`);

            // Crash after 30 seconds — lose the gain plus more. Unless the game
            // has gone quiet in the meantime, in which case the burst is
            // abandoned entirely rather than charged in silence (see header).
            if (burstTimer) clearTimeout(burstTimer); // never two crashes pending
            burstTimer = setTimeout(() => {
                burstTimer = null;
                if (typeof Game.isQuiet === 'function' && Game.isQuiet()) return;

                const current = Game.getState();
                const crashRate = 0.25 + Math.random() * 0.15; // 25-40%
                const crashLoss = Math.floor(current[target.key] * crashRate);

                if (!showInflationModal(
                    '💥 BUBBLE BURST',
                    `The ${target.name} bubble has popped. Experts express surprise. Again.`,
                    `${target.icon} ${target.name}: -${crashLoss.toLocaleString()} (${(crashRate * 100).toFixed(0)}% CRASH)`,
                    'var(--accent-red-text)'
                )) return;

                Game.setState({ [target.key]: Math.max(0, current[target.key] - crashLoss) });
                Narrator.queueMessage("Pop. The bubble popped. I tried to warn you. Actually, I didn't. That would have been responsible.");
                UI.logAction(`BUBBLE BURST: ${target.name} -${crashLoss} (${(crashRate * 100).toFixed(0)}%)`);
            }, 30000);
            return true;
        }
    }

    function showInflationModal(title, desc, impact, color) {
        const modal = document.createElement('div');
        modal.className = 'feature-modal active';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content" style="max-width:420px;text-align:center;">
                <div class="feature-header" style="color:${color};">${title}</div>
                <div style="font-size:11px;color:var(--text-secondary);margin-bottom:16px;">${desc}</div>
                <div style="font-size:14px;color:${color};padding:12px;background:var(--bg-tertiary);margin-bottom:16px;">${impact}</div>
                <button class="btn-feature" id="inflation-ack">ACKNOWLEDGE LOSS</button>
            </div>
        `;
        if (!present(modal)) return false;

        modal.querySelector('#inflation-ack').addEventListener('click', () => dismiss(modal));
        // Auto-dismiss after 8 seconds — owned, and re-checked at fire time so
        // it cannot reach past whatever evicted the notice.
        autoTimer = setTimeout(() => {
            autoTimer = null;
            if (live === modal && modal.isConnected) dismiss(modal);
        }, 8000);
        return true;
    }

    const api = {
        showSeason: showTaxSeason,
        showInflation: showInflationEvent,
    };

    // Test hooks, non-enumerable so a surface assertion counting the module's
    // keys never sees them (the house convention since js/browser-audit.js).
    for (const [name, value] of Object.entries({
        // Everything in flight. The two counts are read APART because the
        // 30s bubble burst is deliberately not node-scoped: an eviction
        // drains a notice's own fade/auto and must leave a pending crash
        // alone, so a single total can never be 0 after a bubble.
        _timersPending: () => (fadeTimer ? 1 : 0) + (autoTimer ? 1 : 0) + (burstTimer ? 1 : 0),
        _nodeTimersPending: () => (fadeTimer ? 1 : 0) + (autoTimer ? 1 : 0),
        _burstPending: () => (burstTimer ? 1 : 0),
        _live: () => live,
        _closeLive: standDown,
    })) {
        Object.defineProperty(api, name, { value, enumerable: false });
    }

    return api;
})();
