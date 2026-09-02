// ═══════════════════════════════════════════════════════════
// THE ROACH MOTEL — js/subscription.js
// ═══════════════════════════════════════════════════════════
//
// Two jokes about being enrolled in something you did not ask for.
// Protocol Plus auto-enrols you in a free trial, counts sixty seconds
// down in front of you, and then bills 50 EU on a loop; its cancel
// button argues with you four times before it works, and the last thing
// it says is that the auto-renewal is already scheduled. The CAPTCHA
// Labor Mines make you label abstract art as bicycles, fail you three
// times on principle, and thank you for the free training data.
// Extracted from js/features.js (REVIEW.md §6).
//
// Public API:
//   Subscription.show()              — the Protocol Plus pool entry
//   Subscription.showCaptchaLabor()  — the RLHF grid pool entry
// No alias is owed: neither name was ever in the `Features` return
// object, and both feature-pool entries call this module directly.
// `SUBSCRIPTION:` and `CAPTCHA LABOR:` are manifest rows and moved
// verbatim.
//
// ── The trial bills the LIVE balance, through the one spend path ──
// The charge used to capture `const state = Game.getState()` when the
// modal opened and then write `state.eu = state.eu - 50` into that
// snapshot, emitting `stateChange` by hand. It never called
// `Game.setState`, so the deduction skipped the save path entirely and
// rode a balance that was minutes stale — every EU the passive workforce
// earned while the modal sat on screen was erased by the first tick.
// The balance is re-read at charge time and spent through
// `Currencies.spendEU` (a short balance is billed down to zero, as it
// always was, never below).
//
// ── The meter has an owner ──
// The countdown polled `document.getElementById('subscription-modal')`
// once a second and stopped only when it saw its own node gone, so a
// modal evicted from the exclusive `popup` layer left up to a second of
// billing behind it and nothing owned the timer. It is cleared through
// Surface's `onClose` AND by a `subscription` Lifecycle subsystem
// (activeIn:['active']) — retention and the tombstone are not billed
// (iters 18–19 set the precedent). The DOM poll survives as a watchdog
// for teardowns that bypass Surface.
//
// ── Nothing is sold to a tombstone ──
// Both modals logged and narrated without reading what `Surface.mount`
// returned, so a suppressed mount still announced itself. `raise()`
// returns null and both entry points bail before a line or a log. Both
// used to open with a bare `existing.remove()` and close with a bare
// `setTimeout(() => modal.remove(), 300)`, orphaning the Surface
// registration for `prune()`; every exit goes through `Surface.unmount`
// after the fade, and the fade timer cannot outlive the node.
//
const Subscription = (function () {
    'use strict';

    const FADE_MS = 300;
    const TRIAL_SECS = 60;
    const CHARGE_EU = 50;
    const CHARGE_EVERY = 6;   // seconds — 10x speed, so the bill is visible

    let trialInterval = null;   // the one live meter, owned by Lifecycle

    function isQuiet() {
        return typeof Game.isTerminalPhase7 === 'function' && Game.isTerminalPhase7();
    }

    function stopMeter() {
        if (trialInterval) { clearInterval(trialInterval); trialInterval = null; }
    }

    // Both modals sit on the exclusive `popup` layer. `raise` returns a
    // dismiss function or null; null means the surface was denied and the
    // caller must say nothing at all.
    function raise(modal, prevId, onGone) {
        const prev = prevId && document.getElementById(prevId);
        if (prev) {
            // Leave through Surface so the previous modal's onClose fires.
            if (typeof Surface !== 'undefined') Surface.unmount(prev);
            else prev.remove();
        }
        let fade = null;
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(modal, {
                layer: 'popup',
                onClose: () => {
                    if (fade) { clearTimeout(fade); fade = null; }
                    if (onGone) onGone();
                },
            })
            : (document.body.appendChild(modal), modal);
        if (!mounted) return null;
        requestAnimationFrame(() => modal.classList.add('active'));
        return () => {
            if (fade) return;                 // already leaving
            modal.classList.remove('active');
            fade = setTimeout(() => {
                fade = null;
                if (typeof Surface !== 'undefined') Surface.unmount(modal);
                else modal.remove();
            }, FADE_MS);
        };
    }

    // The bill is against the balance as it stands RIGHT NOW, and it goes
    // through the one spend path so it reaches the save. It reads nothing the
    // modal captured when it opened.
    function billTrial() {
        const live = Game.getState().eu;
        if (!Number.isFinite(live) || live <= 0) return 0;
        const amount = Math.min(CHARGE_EU, Math.floor(live));
        if (amount <= 0) return 0;
        if (typeof Currencies !== 'undefined' && Currencies.spendEU) Currencies.spendEU(amount);
        else Game.setState({ eu: live - amount });
        return amount;
    }

    // ── Subscription Economy (The Roach Motel) ──────────────
    function showSubscription() {
        if (isQuiet()) return false;

        const modal = document.createElement('div');
        modal.className = 'feature-modal';
        modal.id = 'subscription-modal';

        const perks = [
            '10x EU per click', 'Ad-free experience', 'Priority queue access',
            'Custom narrator voice', 'Unlimited rerolls', 'VIP badge',
        ];

        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content" style="max-width:400px;">
                <div class="feature-header" style="color:var(--accent-gold)">🌟 PROTOCOL PLUS 🌟</div>
                <div class="feature-subtitle">You've been auto-enrolled in a FREE TRIAL!</div>
                <div style="background:rgba(196,160,53,0.1);border:1px solid var(--accent-gold);padding:10px;margin:10px 0;font-size:10px;font-family:var(--font-mono);">
                    <div style="font-weight:bold;color:var(--accent-gold-bright);margin-bottom:6px;">PREMIUM PERKS (active for 60 seconds):</div>
                    ${perks.map(p => `<div style="color:var(--text-secondary);">✓ ${p}</div>`).join('')}
                </div>
                <div style="font-size:9px;color:var(--text-muted);margin:8px 0;">
                    After trial ends, Protocol Plus charges <span style="color:var(--accent-red-text)">50 EU/minute</span> automatically.
                    <br>Cancel anytime.* <span style="font-size:7px;">(*Cancellation requires completing a 47-step verification process.)</span>
                </div>
                <div id="sub-trial-timer" style="font-size:12px;font-family:var(--font-mono);color:var(--accent-gold-bright);text-align:center;margin:8px 0;">Trial: 60s remaining</div>
                <div style="display:flex;gap:8px;flex-direction:column;margin-top:10px;">
                    <button class="btn-feature" id="sub-accept" style="background:var(--accent-gold) !important;color:#000 !important;">ENJOY PREMIUM</button>
                    <button class="btn-feature" id="sub-cancel" style="font-size:9px;">cancel (are you sure? really? think about what you're giving up)</button>
                </div>
            </div>
        `;

        const dismiss = raise(modal, 'subscription-modal', stopMeter);
        if (!dismiss) return false;   // suppressed: no meter, no line, no log

        let trialSecs = TRIAL_SECS;
        const timerEl = modal.querySelector('#sub-trial-timer');
        stopMeter();   // one enrolment at a time; a second modal never double-bills
        trialInterval = setInterval(() => {
            // Watchdog for teardowns that bypass Surface (node.remove(), prune()).
            if (!modal.isConnected) { stopMeter(); return; }
            trialSecs--;
            timerEl.textContent = trialSecs > 0 ? `Trial: ${trialSecs}s remaining` : 'TRIAL EXPIRED — Charging 50 EU/min';
            if (trialSecs <= 0) {
                timerEl.style.color = 'var(--accent-red-text)';
                if (trialSecs % CHARGE_EVERY === 0) billTrial();
            }
        }, 1000);

        let settled = false;
        function leave(line) {
            if (settled) return;
            settled = true;
            stopMeter();
            dismiss();
            Narrator.queueMessage(line);
        }

        // Accept — does nothing extra, just closes
        modal.querySelector('#sub-accept').addEventListener('click', () => {
            leave("Welcome to Protocol Plus. The perks are... already active. You just can't tell because nothing actually changed. Perception is reality.");
        });

        // Cancel — confirm-shaming gauntlet
        const cancelBtn = modal.querySelector('#sub-cancel');
        let cancelAttempts = 0;
        const shameMessages = [
            "Are you sure? Premium users earn 10x more.",
            "Really? You'd give up VIP status for... nothing?",
            "Last chance. Free users are 73% sadder (source: us).",
            "Fine. Your loss. Literally.",
        ];
        cancelBtn.addEventListener('click', () => {
            if (settled) return;
            cancelAttempts++;
            if (cancelAttempts < shameMessages.length) {
                cancelBtn.textContent = shameMessages[cancelAttempts];
                cancelBtn.style.fontSize = `${9 - cancelAttempts}px`;
            } else {
                leave("Subscription cancelled. But the auto-renewal has already been scheduled. See you next month.");
            }
        });

        UI.logAction('SUBSCRIPTION: Protocol Plus free trial auto-enrolled');
        Narrator.queueMessage("Good news! You've been auto-enrolled in Protocol Plus. Free for 60 seconds, then it starts charging. The cancel button works. Eventually.");
        return true;
    }

    // ── CAPTCHA Labor Mines (RLHF Mode) ──────────────────────
    function showCaptchaLabor() {
        if (isQuiet()) return false;

        const ABSTRACT_ART = [
            { emoji: '🔵', labels: ['a bicycle', 'a traffic light', 'a crosswalk', 'modern art'] },
            { emoji: '🟡', labels: ['a fire hydrant', 'a school bus', 'the sun', 'a warning'] },
            { emoji: '🔴', labels: ['a stop sign', 'anger', 'a tomato', 'the void staring back'] },
            { emoji: '⬛', labels: ['a car', 'darkness', 'your future', 'a missing texture'] },
            { emoji: '🟢', labels: ['a tree', 'envy', 'a go signal', 'mold'] },
            { emoji: '🟣', labels: ['a boat', 'royalty', 'bruise', 'the concept of Tuesday'] },
        ];

        const selected = ABSTRACT_ART[Math.floor(Math.random() * ABSTRACT_ART.length)];

        const modal = document.createElement('div');
        modal.className = 'feature-modal';
        modal.id = 'captcha-labor-modal';

        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content" style="max-width:380px;">
                <div class="feature-header" style="color:var(--accent-red-text);">HUMAN VERIFICATION REQUIRED</div>
                <div class="feature-subtitle">Select all squares containing: <strong>${selected.labels[0]}</strong></div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:12px 0;">
                    ${Array.from({length: 9}, (_, i) => {
                        const art = ABSTRACT_ART[Math.floor(Math.random() * ABSTRACT_ART.length)];
                        return `<div class="captcha-tile" data-idx="${i}" style="aspect-ratio:1;background:var(--bg-secondary);border:2px solid var(--border-color);display:flex;align-items:center;justify-content:center;font-size:32px;cursor:pointer;transition:border-color 0.2s;">${art.emoji}</div>`;
                    }).join('')}
                </div>
                <div id="captcha-result" style="font-size:10px;color:var(--text-muted);font-family:var(--font-mono);text-align:center;min-height:20px;"></div>
                <div style="font-size:8px;color:var(--text-muted);text-align:center;margin:4px 0;">Your responses improve our targeting algorithm. Thank you for your free labor.</div>
                <div style="display:flex;gap:8px;justify-content:center;margin-top:8px;">
                    <button class="btn-feature" id="captcha-verify">VERIFY</button>
                    <button class="btn-feature btn-close-feature" id="captcha-skip">SKIP (flagged as bot)</button>
                </div>
            </div>
        `;

        const dismiss = raise(modal, 'captcha-labor-modal', null);
        if (!dismiss) return false;   // suppressed: no line, no log

        // Tile selection
        const tiles = modal.querySelectorAll('.captcha-tile');
        const selectedTiles = new Set();
        tiles.forEach(tile => {
            tile.addEventListener('click', () => {
                const idx = tile.dataset.idx;
                if (selectedTiles.has(idx)) {
                    selectedTiles.delete(idx);
                    tile.style.borderColor = 'var(--border-color)';
                } else {
                    selectedTiles.add(idx);
                    tile.style.borderColor = 'var(--accent-blue)';
                }
            });
        });

        // Verify — always wrong
        const resultDiv = modal.querySelector('#captcha-result');
        let verifyAttempts = 0;
        let harvested = false;
        const verifyResponses = [
            "Incorrect. Please try again. The algorithm needs more data.",
            "Wrong. Are you sure you're human? Our confidence is dropping.",
            "Failed again. A bot would have gotten this right by now.",
            "Verification complete. Thank you for training our targeting model.",
        ];

        modal.querySelector('#captcha-verify').addEventListener('click', () => {
            if (harvested) return;   // one harvest per grid, one log
            verifyAttempts++;
            if (verifyAttempts < verifyResponses.length) {
                resultDiv.textContent = verifyResponses[verifyAttempts - 1];
                resultDiv.style.color = 'var(--accent-red-text)';
                // Clear selections
                selectedTiles.clear();
                tiles.forEach(t => { t.style.borderColor = 'var(--border-color)'; });
            } else {
                harvested = true;
                resultDiv.textContent = verifyResponses[verifyResponses.length - 1];
                resultDiv.style.color = 'var(--accent-green-text)';
                setTimeout(() => dismiss(), 2000);
                UI.logAction('CAPTCHA LABOR: Verification complete — data harvested');
            }
        });

        // Skip — labeled as bot
        modal.querySelector('#captcha-skip').addEventListener('click', () => {
            if (harvested) return;
            harvested = true;
            dismiss();
            Narrator.queueMessage("Verification skipped. You've been flagged as 'suspicious bot behavior.' This will appear on your permanent record.");
            UI.logAction('CAPTCHA LABOR: Skipped — flagged as bot');
        });

        UI.logAction('CAPTCHA LABOR: RLHF verification initiated');
        Narrator.queueMessage("Verify you're human by labeling abstract art as bicycles. Your responses improve the targeting algorithm. Thank you for your unpaid labor.");
        return true;
    }

    // The meter belongs to the active game. Retention and the tombstone stop
    // it outright rather than letting it wake and bill.
    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'subscription',
            activeIn: ['active'],
            suspend: stopMeter,
        });
    } catch (e) {}

    return {
        show: showSubscription,
        showCaptchaLabor,
        // Test hooks (js/subscription.js is verified by Phase 8.42).
        _metering: () => trialInterval !== null,
        _bill: billTrial,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Subscription;
