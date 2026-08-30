// ═══════════════════════════════════════════════════════════
// THE SLIDER CALIBRATION CHALLENGE — js/slider-challenge.js
// ═══════════════════════════════════════════════════════════
//
// Fallout lockpicking turned sideways. A green zone that narrows as the
// narrator hardens (24 − 3·phase, floored at 8%), one second of preview
// while you are not allowed to touch anything, a six-second countdown
// that ticks ten times a second, and an accuracy-scaled handful of EU for
// putting a marker where you were told to put it. Extracted from
// js/features.js (REVIEW.md §6).
//
// Public API:
//   SliderChallenge.show()   — one test, one verdict.
// **An alias IS owed.** The sealed suite calls `Features.showSliderChallenge()`
// by name (test-playthrough.js:2648) and then reads `#slider-challenge-modal`,
// `#slider-timer` and `#slider-range` off it, so a thin delegate stays on
// `Features` and the feature-pool entry points here. `SLIDER CHALLENGE:` is a
// manifest row and moved verbatim, as did `#slider-challenge-modal` /
// `#slider-timer` / `#slider-range` / `#slider-indicator` / `#slider-lock`
// (the suite's modal sweeps click it) / `#slider-result-area` and the
// `.slider-track` / `.slider-target-zone` / `.slider-indicator` /
// `.slider-timer` / `.slider-range-input` / `.slider-result` classes
// css/style.css keys on. `.toggle-slider` is a different thing entirely and
// was not touched.
//
// ── The countdown does not outlive its modal ──
// The 1000ms preview timeout and the 100ms tick were owned by nobody
// (`modal._timerInterval` was read only by the LOCK IN handler), so a modal
// evicted from the exclusive `popup` layer kept writing `textContent` ten
// times a second into a detached node and then fired `resolveChallenge` on
// it — **paying out EU for a challenge the player could no longer see**, and
// logging a result for it. Every timer is held in one module-level record,
// cancelled through Surface's `onClose`, cancelled by a `slider-challenge`
// Lifecycle subsystem (activeIn:['active']), and re-checks `isConnected`
// at fire time for the teardowns that bypass Surface (a bare `node.remove()`
// — which is exactly what the sealed suite does at :2659).
//
// ── The payout is read at award time, not at open time ──
// `Game.setState({ eu: state.eu + reward })` added to the snapshot captured
// when the modal opened, so winning rolled the balance back six seconds and
// ate everything the passive workforce earned while you aimed. Same shape as
// taxes.js and Protocol Plus. The balance is re-read when the reward lands.
//
// ── Nothing is calibrated on a tombstone ──
// `UI.logAction('SLIDER CHALLENGE: Calibration test initiated')` was the FIRST
// line of the function, before the mount, so a denied mount still announced
// the test. `Surface.mount` returns null once `Game.isTerminalPhase7()`; a
// denied mount now returns false before a node, a line, a log or a listener.
//
// Both exits deregister through `Surface.unmount` after the fade instead of
// the old bare `modal.remove()`, and "is one already up?" reads the DOM.
//
const SliderChallenge = (function () {
    'use strict';

    const TIME_LIMIT = 6;      // seconds on the clock
    const PREVIEW_MS = 1000;   // look, don't touch
    const TICK_MS = 100;
    const RESULT_MS = 2500;    // how long the verdict stays up
    const FADE_MS = 300;

    const FAILURE_LINES = [
        "Your motor skills have been flagged for remedial training.",
        "The green zone was right there. You were not.",
        "Calibration failed. The Enrichment Program expected nothing and was still disappointed.",
    ];

    // The ONE live challenge's timers. Nothing else may schedule here.
    let timers = null;
    // How many challenges have reached a verdict. Test hook only — a verdict
    // reached against a detached node is the bug this module was built to fix.
    let resolveCount = 0;

    function clearTimers() {
        if (!timers) return;
        if (timers.preview) clearTimeout(timers.preview);
        if (timers.tick) clearInterval(timers.tick);
        if (timers.close) clearTimeout(timers.close);
        timers = null;
    }

    // Mounts on the exclusive `popup` layer. Returns null when the surface is
    // denied (terminal Phase 7), which is the caller's cue to say NOTHING.
    // `onClose` fires however the window dies — its own button, an eviction,
    // `clearExcept`, `prune()` — so no timer outlives the node it writes into.
    function raise(modal, onClose) {
        let fade = null;
        const cleanup = () => {
            if (fade) { clearTimeout(fade); fade = null; }
            if (onClose) onClose();
        };
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(modal, { layer: 'popup', onClose: cleanup })
            : (document.body.appendChild(modal), modal);
        if (!mounted) return null;
        return () => {
            modal.classList.remove('active');
            fade = setTimeout(() => {
                fade = null;
                if (typeof Surface !== 'undefined') Surface.unmount(modal);
                else modal.remove();
            }, FADE_MS);
        };
    }

    function showSliderChallenge() {
        // Reads the DOM, never a latched flag: the modal sits on the exclusive
        // popup layer, so anything else centred can close it out from under a
        // boolean.
        if (document.getElementById('slider-challenge-modal')) return false;

        const phase = Game.getState().narratorPhase || 1;

        // Target zone shrinks with phase: 20% at phase 3, down to 8% at phase 6
        const zoneWidth = Math.max(8, 24 - phase * 3);
        const zoneStart = 10 + Math.floor(Math.random() * (80 - zoneWidth));

        const modal = document.createElement('div');
        modal.id = 'slider-challenge-modal';
        modal.className = 'feature-modal active';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content" style="max-width:400px;">
                <div class="feature-header">🎚️ CALIBRATION TEST</div>
                <p style="font-size:10px;color:var(--text-muted);margin-bottom:8px;">
                    Position the indicator within the green zone. You have ${TIME_LIMIT} seconds.
                </p>
                <div class="slider-timer" id="slider-timer">READY</div>
                <div class="slider-track">
                    <div class="slider-target-zone" style="left:${zoneStart}%;width:${zoneWidth}%;"></div>
                    <div class="slider-indicator" id="slider-indicator" style="left:0%;"></div>
                </div>
                <input type="range" class="slider-range-input" id="slider-range" min="0" max="100" value="0" disabled>
                <button class="btn-topup" id="slider-lock" style="width:100%;" disabled>LOCK IN</button>
                <div id="slider-result-area"></div>
            </div>
        `;

        // Any prior challenge's clock is dead the moment a new window opens.
        clearTimers();
        const dismiss = raise(modal, clearTimers);
        if (!dismiss) return false;   // suppressed: no test, no line, no log

        UI.logAction('SLIDER CHALLENGE: Calibration test initiated');

        const indicator = modal.querySelector('#slider-indicator');
        const rangeInput = modal.querySelector('#slider-range');
        const timerEl = modal.querySelector('#slider-timer');
        const lockBtn = modal.querySelector('#slider-lock');
        const resultArea = modal.querySelector('#slider-result-area');
        let remaining = TIME_LIMIT;
        let resolved = false;

        timers = { preview: null, tick: null, close: null };

        // Update indicator position as slider moves
        rangeInput.addEventListener('input', () => {
            indicator.style.left = rangeInput.value + '%';
        });

        function resolveChallenge(reason) {
            resolveCount++;
            if (timers && timers.tick) { clearInterval(timers.tick); timers.tick = null; }
            const pos = parseInt(rangeInput.value);
            const inZone = pos >= zoneStart && pos <= (zoneStart + zoneWidth);
            rangeInput.disabled = true;
            lockBtn.disabled = true;
            lockBtn.style.opacity = '0.3';

            if (inZone) {
                // Accuracy bonus: center of zone = max reward
                const zoneCenter = zoneStart + zoneWidth / 2;
                const accuracy = 1 - Math.abs(pos - zoneCenter) / (zoneWidth / 2);
                const reward = Math.floor(10 + accuracy * 40);
                // Re-read at award time. Six seconds of passive production
                // happened while the player aimed; a snapshot would eat it.
                const live = Game.getState();
                Game.setState({ eu: live.eu + reward, lifetimeEU: (live.lifetimeEU || 0) + reward });
                Game.emit('currencyUpdate');
                resultArea.innerHTML = `<div class="slider-result success">CALIBRATED — +${reward} EU</div>`;
                Narrator.queueMessage("Adequate hand-eye coordination detected. Your dexterity has been noted in your permanent file.");
                UI.logAction(`SLIDER CHALLENGE: Success — +${reward} EU (accuracy ${(accuracy * 100).toFixed(0)}%)`);
                if (typeof UI !== 'undefined' && UI.spawnFloatingText) UI.spawnFloatingText(`+${reward} EU`, lockBtn);
            } else {
                resultArea.innerHTML = `<div class="slider-result failure">${reason === 'TIMEOUT' ? 'TIME EXPIRED' : 'MISCALIBRATED'} — 0 EU</div>`;
                Narrator.queueMessage(FAILURE_LINES[Math.floor(Math.random() * FAILURE_LINES.length)]);
                UI.logAction(`SLIDER CHALLENGE: Failed — ${reason === 'TIMEOUT' ? 'timeout' : 'missed zone'}`);
            }

            // Auto-close after the verdict has been read at. The record is
            // recreated if a suspend already emptied it — a resolved challenge
            // must always tear its own window down.
            timers = timers || { preview: null, tick: null, close: null };
            timers.close = setTimeout(() => {
                if (timers) timers.close = null;
                if (!modal.isConnected) return;
                dismiss();
            }, RESULT_MS);
        }

        // 1-second preview phase, then enable and start countdown
        timers.preview = setTimeout(() => {
            if (timers) timers.preview = null;
            // The window may already be gone — evicted, swept, or torn out by
            // a bare `.remove()`. Do not start a clock against a detached node.
            if (!modal.isConnected || resolved) { clearTimers(); return; }
            rangeInput.disabled = false;
            lockBtn.disabled = false;
            timerEl.textContent = TIME_LIMIT.toFixed(1);
            const tick = setInterval(() => {
                if (!modal.isConnected) { clearTimers(); return; }
                remaining -= 0.1;
                if (remaining <= 0) remaining = 0;
                timerEl.textContent = remaining.toFixed(1);
                if (remaining <= 1) timerEl.style.color = '#ff3333';
                if (remaining <= 0 && !resolved) {
                    resolved = true;
                    resolveChallenge('TIMEOUT');
                }
            }, TICK_MS);
            if (timers) timers.tick = tick; else clearInterval(tick);
        }, PREVIEW_MS);

        lockBtn.addEventListener('click', () => {
            if (resolved || !modal.isConnected) return;
            resolved = true;
            resolveChallenge('LOCKED');
        });

        Narrator.queueMessage("A calibration test. Position the marker within the green zone. Your future here depends on it. (It doesn't. Nothing depends on anything.)");
        return true;
    }

    // The clock belongs to the active game. Retention and the tombstone stop
    // it outright rather than letting it wake and bail.
    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'slider-challenge',
            activeIn: ['active'],
            suspend: clearTimers,
        });
    } catch (e) {}

    return {
        show: showSliderChallenge,
        // Test hooks (js/slider-challenge.js is verified by Phase 8.47).
        _timersLive: () => timers !== null && (timers.preview !== null || timers.tick !== null || timers.close !== null),
        _resolveCount: () => resolveCount,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = SliderChallenge;
