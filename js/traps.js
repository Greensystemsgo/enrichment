// ═══════════════════════════════════════════════════════════
// THE THREE ATTENTION TRAPS — js/traps.js
// ═══════════════════════════════════════════════════════════
//
// The small ugly ones. A second button that subtracts instead of adds and
// waits to see how long you go without noticing; a four-digit arithmetic
// gate that punishes you for getting it right and forgives you for getting
// it wrong; and the daily ration, which is the only one of the three that
// is honest about what it is doing to you. Extracted from js/features.js
// (REVIEW.md §6).
//
// Public API:
//   Traps.spawnEvilButton()   — one button, one corner, 30–60s.
//   Traps.removeEvilButton()  — idempotent; safe from a Lifecycle suspend.
//   Traps.showMathCaptcha(onSuccess, onFail)
//   Traps.checkDailyBonus()   — at most one ration per calendar day.
//
// **Two aliases ARE owed**, both to the sealed suite:
// `Features.showMathCaptcha()` (test-playthrough.js:1047/1144) and
// `Features._getDailyMessage()` (:5229/5231, the day-1 copy assertion), so
// both stay on `Features` as thin delegates. The `evil-button` POOL ENTRY
// stays in features.js with its id — :1127 looks it up by id and calls its
// `fn` — and features.js `init()`'s 2s `checkDailyBonus` call points here.
// `EVIL BUTTON:` is a manifest row (:44) and moved verbatim, as did
// `CAPTCHA: Correct answer (flagged as suspicious)`,
// `CAPTCHA: Incorrect answer (shown mercy)` and `DAILY BONUS:` —
// **js/ui.js colours the log line on the `DAILY BONUS` prefix.**
// Load-bearing selectors moved verbatim: `#evil-button` and
// `.evil-button`/`.evil-button.fading` (tools/smoke-test.js:224 queries the
// class), `#captcha-answer`/`#captcha-submit`, `#daily-bonus-claim`, and the
// `.captcha-*` / `.daily-bonus-*` / `.daily-reward` rules css/style.css keys
// on. `.evil-button` is `position: fixed`, so moving it off `#game-container`
// and onto Surface (which appends to `document.body`) does not move it.
//
// ── The evil button was off Surface entirely ──
// It was appended straight to `#game-container`, so the terminal suppressor
// never saw it; its click handler had no terminal guard; and its 30–60s
// despawn `setTimeout` was owned by nobody. A button spawned in the minute
// before Phase 7 sat on the tombstone **still billing 5% of the balance per
// click**, with no surface left to take it away. It is an `ambient` window
// now (it coexists with the ad swarm by design), the despawn and fade timers
// are one module-level record cancelled through Surface's `onClose`, and a
// `traps` Lifecycle subsystem (activeIn:['active']) removes it outright on
// the way into retention. `removeEvilButton()` is idempotent and "is one
// already up?" reads the DOM, never a latched flag.
//
// ── Nothing is charged, paid or logged onto a tombstone ──
// The captcha and the daily bonus both did
// `if (typeof Surface !== 'undefined') Surface.mount(...) else appendChild`
// and then carried on regardless of what came back. A denied mount paid the
// bonus, logged `DAILY BONUS:` and left the player no CLAIM button; the
// captcha was worse — no modal, no input, and `onSuccess` never called, so
// whatever had asked for verification hung forever. Both bail on a null
// mount before a line, a log or a payout, and the captcha calls the caller's
// continuation on the way out (mercy is the house default).
// The ration is not marked as taken either: `lastDailyBonus` is written with
// the payout, so a day the game refused to dispense is not a day spent.
//
// ── The daily bonus paid by direct mutation ──
// `state.eu += …; state.lifetimeEU += …; state.streakShieldActive = true` on
// the live object followed by `Game.save()` — never `Game.setState`, so
// nothing emitted `stateChange` and the HUD showed the old balance until the
// next tick. Same for the evil button's `_evilButtonClicks++` with its
// hand-rolled `Game.emit('stateChange', state)`. Both go through `setState`
// now, read at click time.
//
// Both teardowns were a bare `modal.remove()` inside a 300ms `setTimeout`,
// orphaning the Surface registration for `prune()`; every exit is
// `Surface.unmount` after the fade, with the fade timer cancelled through
// `onClose`. One signature per captcha — a second VERIFY click used to
// narrate and log a second verdict.
//
// Loads after existential.js, before features.js.
//
const Traps = (function () {
    'use strict';

    const FADE_MS = 300;         // the two modals
    const EVIL_FADE_MS = 500;    // .evil-button.fading
    const EVIL_MIN_MS = 30000;
    const EVIL_MAX_MS = 60000;

    // Mounts a modal on the exclusive `popup` layer. Returns null when the
    // surface is denied (terminal Phase 7), which is the caller's cue to say
    // NOTHING. `onClose` fires however the window dies — its own button, an
    // eviction, `clearExcept`, `prune()` — so no timer outlives its node.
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

    // Is a centred modal already holding the screen? The `popup` layer is
    // EXCLUSIVE, so mounting there off a TIMER closes whatever the player
    // opened. `countLayer` prunes first, so a stale registration cannot
    // block a ration forever.
    function popupLayerBusy() {
        if (typeof Surface === 'undefined' || !Surface.countLayer) return false;
        return Surface.countLayer('popup') > 0;
    }

    function isQuiet() {
        return typeof Game.isQuiet === 'function' && Game.isQuiet();
    }

    // ═══════════════════════════════════════════════════════════
    // THE EVIL BUTTON — the one that subtracts
    // ═══════════════════════════════════════════════════════════

    let evilEl = null;
    // The ONE live button's timers. Nothing else may schedule here.
    let evilTimers = null;

    function clearEvilTimers() {
        if (!evilTimers) return;
        if (evilTimers.despawn) clearTimeout(evilTimers.despawn);
        if (evilTimers.fade) clearTimeout(evilTimers.fade);
        evilTimers = null;
    }

    function spawnEvilButton() {
        // Reads the DOM. A latched `evilButtonActive` boolean could not see a
        // node Surface had already taken away.
        if (document.getElementById('evil-button')) return false;
        const phase = Game.getState().narratorPhase;
        if (phase < Game.PHASE.ENCOURAGEMENT) return false;

        const btn = document.createElement('button');
        btn.className = 'evil-button';
        btn.id = 'evil-button';
        btn.textContent = 'Enrich';

        // Random corner position
        const positions = [
            { top: '80px', right: '15px' },
            { bottom: '120px', right: '15px' },
            { top: '80px', left: '15px' },
            { bottom: '120px', left: '15px' },
        ];
        const pos = positions[Math.floor(Math.random() * positions.length)];
        Object.assign(btn.style, pos);

        // `ambient` coexists by design — the swarm is the joke — but it IS a
        // Surface window, so the terminal suppressor can refuse it and the
        // Phase 7 sweep can take it away.
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(btn, { layer: 'ambient', onClose: () => { if (evilEl === btn) { evilEl = null; clearEvilTimers(); } } })
            : (document.getElementById('game-container').appendChild(btn), btn);
        if (!mounted) return false;   // suppressed: no button, no billing

        evilEl = btn;

        btn.addEventListener('click', () => {
            // The game is over; it does not get to keep charging.
            if (typeof Game.isTerminalPhase7 === 'function' && Game.isTerminalPhase7()) return;
            // Read at click time: the passive workforce has been earning the
            // whole time the button sat in the corner.
            const state = Game.getState();
            const loss = Math.max(1, Math.floor(state.eu * 0.05));
            const clicks = (state._evilButtonClicks || 0) + 1;
            Game.setState({ eu: Math.max(0, state.eu - loss), _evilButtonClicks: clicks });
            UI.spawnFloatingText(`-${loss} EU`, btn);
            UI.logAction(`EVIL BUTTON: Subject lost ${loss} EU`);

            // Only reveal after a few clicks
            if (clicks === 3) {
                Narrator.queueMessage("That smaller button? It's been subtracting your Engagement Units. You didn't notice for three clicks. Interesting.");
            }
        });

        clearEvilTimers();
        evilTimers = { despawn: null, fade: null };
        evilTimers.despawn = setTimeout(() => {
            if (evilTimers) evilTimers.despawn = null;
            removeEvilButton();
        }, EVIL_MIN_MS + Math.random() * (EVIL_MAX_MS - EVIL_MIN_MS));
        return true;
    }

    // Idempotent, and reachable from the Lifecycle suspend. Fades, then
    // deregisters — the old code did a bare `.remove()` and left the
    // registration behind for `prune()`.
    //
    // `immediate` skips the fade. The suspend path MUST use it: a fade is a
    // pending timer, and a suspend that also drained the timer record left
    // the node on screen at opacity 0 with `.fading` on it forever — visible
    // to `getElementById`, never removed. Phase 8.51 caught exactly that.
    function removeEvilButton(immediate) {
        const el = evilEl;
        if (!el) return false;
        evilEl = null;
        if (evilTimers && evilTimers.despawn) { clearTimeout(evilTimers.despawn); evilTimers.despawn = null; }
        const detach = () => {
            if (typeof Surface !== 'undefined') Surface.unmount(el);
            else el.remove();
        };
        if (immediate === true) { detach(); return true; }
        el.classList.add('fading');
        const fade = setTimeout(() => {
            if (evilTimers) evilTimers.fade = null;
            detach();
        }, EVIL_FADE_MS);
        if (evilTimers) evilTimers.fade = fade;
        else evilTimers = { despawn: null, fade: fade };
        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // MATH CAPTCHA — To dismiss sabotage notifications
    // ═══════════════════════════════════════════════════════════

    function showMathCaptcha(onSuccess, onFail) {
        const a = 1000 + Math.floor(Math.random() * 9000);
        const b = 1000 + Math.floor(Math.random() * 9000);
        const correctAnswer = a + b;

        const modal = document.createElement('div');
        modal.className = 'feature-modal captcha-modal';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content captcha-content">
                <div class="captcha-header">HUMAN VERIFICATION REQUIRED</div>
                <div class="captcha-subtitle">Please solve this simple arithmetic problem to continue.</div>
                <div class="captcha-problem">${a.toLocaleString()} + ${b.toLocaleString()} = ?</div>
                <input type="text" class="captcha-input" id="captcha-answer" placeholder="Enter your answer" autocomplete="off">
                <button class="btn-feature" id="captcha-submit">VERIFY HUMANITY</button>
                <div class="captcha-note">This is a routine verification. All participants must comply.</div>
            </div>
        `;

        const dismiss = raise(modal, null);
        if (!dismiss) {
            // No surface, so no verification — but whatever asked for it must
            // not hang waiting for a modal that was never allowed to exist.
            // Mercy is the house default; say nothing and let the caller through.
            if (onSuccess) onSuccess();
            return false;
        }
        requestAnimationFrame(() => modal.classList.add('active'));

        const input = modal.querySelector('#captcha-answer');
        input.focus();

        let submitted = false;   // one signature per captcha
        const submit = () => {
            if (submitted) return;
            submitted = true;
            const answer = parseInt(input.value.replace(/,/g, ''), 10);
            dismiss();

            if (answer === correctAnswer) {
                // Punish for being correct
                const punishments = [
                    "Correct. Suspiciously fast. Your response time has been flagged for review.",
                    "That's... right. Nobody gets these right on the first try. Are you using a calculator? That would be cheating. We're watching.",
                    "Correct answer detected. Cross-referencing with known bot patterns... inconclusive. You may proceed. Under observation.",
                    "Right. A human wouldn't normally solve 4-digit addition that quickly. Your humanity score has been... adjusted.",
                ];
                Narrator.queueMessage(punishments[Math.floor(Math.random() * punishments.length)]);
                UI.logAction('CAPTCHA: Correct answer (flagged as suspicious)');
                if (onSuccess) onSuccess();
            } else {
                // Be weirdly nice about being wrong
                const mercies = [
                    "Incorrect. That's very human of you. Proceeding anyway.",
                    "Wrong answer. Don't worry — mathematical ability isn't correlated with enrichment potential. Probably.",
                    "That's not right. But honestly? We respect the attempt. The real answer was " + correctAnswer.toLocaleString() + ". Moving on.",
                ];
                Narrator.queueMessage(mercies[Math.floor(Math.random() * mercies.length)]);
                UI.logAction('CAPTCHA: Incorrect answer (shown mercy)');
                if (onFail) onFail();
                else if (onSuccess) onSuccess(); // Still proceed — the mercy
            }
        };

        modal.querySelector('#captcha-submit').addEventListener('click', submit);
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // DAILY BONUS — Keep 'em coming back
    // ═══════════════════════════════════════════════════════════

    // RULING (iter 87): the ration WAITS. It is a gift, it is owed for the
    // day, and nothing about it is funnier for having destroyed the window
    // the player was reading. The day is not spent until it actually lands
    // (`lastDailyBonus` is written inside the mount path), so deferring
    // costs nothing — if the screen never clears this session it is still
    // owed tomorrow's boot. Unbounded retry, one pending at a time, owned
    // by the `traps` subsystem.
    const RATION_RETRY_MS = 10000;
    let rationRetry = null;

    function clearRationRetry() {
        if (rationRetry) { clearTimeout(rationRetry); rationRetry = null; }
    }

    function armRationRetry() {
        if (rationRetry || isQuiet()) return;
        rationRetry = setTimeout(() => {
            rationRetry = null;
            if (isQuiet()) return;
            checkDailyBonus();
        }, RATION_RETRY_MS);
    }

    function checkDailyBonus() {
        const state = Game.getState();
        const today = new Date().toISOString().split('T')[0];

        if (state.lastDailyBonus === today) return false;

        // Wait for an empty screen rather than evicting one.
        if (popupLayerBusy()) { armRationRetry(); return false; }

        const streakDays = state.streakDays || 1;

        // Escalating daily bonus
        const bonusEU = 10 + streakDays * 5;
        // The streak kicker used to pay Satisfaction Tokens (1 per 3 days, worth
        // 7 EU each). Same value, paid in the only currency there is now.
        const bonusStreak = streakDays >= 3 ? Math.floor(streakDays / 3) * 7 : 0;

        // Show daily bonus popup
        const modal = document.createElement('div');
        modal.className = 'feature-modal daily-bonus-modal';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content daily-bonus-content">
                <div class="daily-bonus-header">📅 DAILY ENRICHMENT BONUS</div>
                <div class="daily-bonus-day">Day ${streakDays}</div>
                <div class="daily-bonus-rewards">
                    <div class="daily-reward">+${bonusEU} EU</div>
                    ${bonusStreak > 0 ? `<div class="daily-reward bonus-st">+${bonusStreak} EU streak bonus</div>` : ''}
                    ${streakDays >= 7 ? '<div class="daily-reward bonus-special">🛡️ Streak Shield Active</div>' : ''}
                </div>
                <div class="daily-bonus-message">${getDailyMessage(streakDays)}</div>
                <button class="btn-feature" id="daily-bonus-claim">CLAIM ENRICHMENT</button>
            </div>
        `;

        const dismiss = raise(modal, null);
        // Suppressed: no ration, no line, no log — and the day is NOT spent.
        if (!dismiss) return false;
        requestAnimationFrame(() => modal.classList.add('active'));

        // Read at pay time and written through setState, so the HUD moves now
        // instead of at the next tick and the ledger reaches the save.
        const live = Game.getState();
        const total = bonusEU + bonusStreak;
        const patch = {
            lastDailyBonus: today,
            eu: live.eu + total,
            lifetimeEU: (live.lifetimeEU || 0) + total,
        };
        if (streakDays >= 7) patch.streakShieldActive = true;
        Game.setState(patch);
        Game.emit('currencyUpdate');

        modal.querySelector('#daily-bonus-claim').addEventListener('click', () => {
            dismiss();
            UI.spawnFloatingText(`+${bonusEU} EU`, document.getElementById('click-button'));
        });

        UI.logAction(`DAILY BONUS: Day ${streakDays}, +${total} EU`);
        Game.save();
        return true;
    }

    function getDailyMessage(days) {
        if (days === 1) {
            // Day 1 is BOTH a first-ever visit and a post-lapse streak reset.
            // Don't greet a brand-new player with "welcome back."
            const firstEver = (Game.getState().sessionCount || 1) <= 1;
            return firstEver
                ? "Welcome to the Enrichment Program. Your first daily ration has been dispensed. There will be more. There will always be more."
                : "Welcome back. Your streak reset to one — we don't hold grudges. Your ration has been dispensed.";
        }
        if (days < 3) return "Consecutive attendance noted. Your reliability is... appreciated.";
        if (days < 7) return `${days} days in a row. You're developing a pattern. We like patterns.`;
        if (days < 14) return `A full week of daily compliance. Most humans can't maintain a habit this long. You're not most humans.`;
        if (days < 30) return `${days} consecutive days. Your brain's reward pathways have been successfully rewired. You're welcome.`;
        return `${days} days. At this point, you're not coming back for the bonus. You're coming back because you can't stop. And that's okay. We can't stop either.`;
    }

    // The button belongs to the active game. Retention and the tombstone take
    // it away outright rather than letting it wake and bill.
    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'traps',
            activeIn: ['active'],
            suspend: () => { removeEvilButton(true); clearEvilTimers(); clearRationRetry(); },
        });
    } catch (e) {}

    const api = {
        spawnEvilButton,
        removeEvilButton,
        showMathCaptcha,
        checkDailyBonus,
        getDailyMessage,
        // Test hooks (js/traps.js is verified by Phase 8.51).
        _evilTimersLive: () => evilTimers !== null && (evilTimers.despawn !== null || evilTimers.fade !== null),
        _evilNode: () => evilEl,
    };
    Object.defineProperty(api, '_rationRetryPending', { value: () => rationRetry !== null });
    Object.defineProperty(api, '_clearRationRetry', { value: clearRationRetry });
    Object.defineProperty(api, '_popupLayerBusy', { value: popupLayerBusy });
    return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Traps;
