// ═══════════════════════════════════════════════════════════
// FORCED INTERACTION BREAKS — js/forced-break.js
// ═══════════════════════════════════════════════════════════
//
// "Mandatory enrichment pause." Five compliance tasks — type the word, wait
// out the timer, chase the target, answer the riddle, hold the button for
// exactly five seconds — behind one thing they all share: the game's primary
// click button is LOCKED until you pass. Extracted from js/features.js
// (REVIEW.md §6).
//
// Public API:
//   ForcedBreak.show()  — locks the button and serves one task at random.
// No alias is owed: nothing outside features.js ever named this, and the
// feature-pool entry calls ForcedBreak.show() directly. The `FORCED BREAK:`
// and `PATIENCE CALIBRATION:` log strings are manifest rows and moved here
// verbatim, as did the `#forced-break-modal` id and the `break-input` /
// `break-riddle-input` ids the Archive tags keystrokes by.
//
// ⚠ THE LOCK MUST ALWAYS BE RELEASED. This modal sits on the EXCLUSIVE
// `popup` layer, so any other centred modal evicts it — and if the lock goes
// with it the click button stays dead for the rest of the session, which is
// the worst failure available in this file. Release is therefore idempotent
// and reachable three ways: the task completing, Surface's `onClose` (its own
// evictions), and a watchdog for teardowns that bypass Surface entirely
// (`node.remove()`, `Surface.prune()` — see QUEUE BACKLOG). "Is a break
// already up?" reads the DOM, never a latched flag.
//
// ⚠ THE LOCK IS TAKEN *AFTER* THE MOUNT, NEVER BEFORE (iter 55). `mountModal`
// used to discard what `Surface.mount` returned, and the button was locked
// eleven lines above it — so a terminal Phase 7 suppression killed the primary
// click button and put no task on screen to release it. It self-healed only
// because the 500ms watchdog noticed `!modal.isConnected`: a lock undone by a
// heartbeat rather than by a contract, and a half-second of a dead button
// every time. `mountModal()` returns false on a denial, every variant bails on
// it before a listener or a timer, and `show()` returns false before the
// narrator line and the `FORCED BREAK:` log. The watchdog survives as a
// watchdog — for the teardowns Surface never sees.
//
// ⚠ EVERY TIMER IS A MODULE-LEVEL RECORD. The `popup` layer is exclusive and
// `liveModal()` refuses a second break, so there is one task at a time by
// construction: the 100ms focus, the completion `setTimeout(unlockButton, …)`,
// the 300ms fade, the cooling period's 1s interval and the hold task's 100ms
// interval live in one `timers` record, drained by Surface's `onClose` and by
// the watchdog, and each re-checks `isConnected` at fire time. They used to be
// owned by nobody, so an eviction off the exclusive layer left the cooling
// period counting down into a detached node and the hold task logging
// `PATIENCE CALIBRATION:` against it.

const ForcedBreak = (() => {

    const BREAK_WORDS = ['COMPLIANCE', 'ENRICHMENT', 'OBEDIENCE', 'SURRENDER', 'GRATITUDE', 'BELONGING'];
    const BREAK_RIDDLES = [
        { q: "I have keys but no locks. I have space but no room. You can enter but can't go outside. What am I?", a: "keyboard" },
        { q: "I get wet while drying. What am I?", a: "towel" },
        { q: "I have two faces but only show you one. What am I?", a: "coin" },
        { q: "The more you take, the more you leave behind. What am I?", a: "footsteps" },
        { q: "I speak without a mouth and hear without ears. I have no body, but come alive with the wind. What am I?", a: "echo" },
    ];

    function liveModal() { return document.getElementById('forced-break-modal'); }

    // One break at a time (exclusive layer + the liveModal() refusal), so one
    // record. `clearTimeout`/`clearInterval` share an id space, so a single
    // helper drains a slot whichever kind it holds.
    const TIMER_KEYS = ['focus', 'unlock', 'fade', 'wait', 'hold'];
    const timers = { focus: null, unlock: null, fade: null, wait: null, hold: null };
    const clearTimer = (k) => {
        if (timers[k] === null) return;
        clearTimeout(timers[k]); clearInterval(timers[k]);
        timers[k] = null;
    };
    const clearAllTimers = () => TIMER_KEYS.forEach(clearTimer);

    function showForcedBreak() {
        const btn = document.getElementById('click-button');
        if (!btn) return false;
        if (liveModal()) return false; // a break already holds the button

        const breakType = Math.floor(Math.random() * 5);

        const modal = document.createElement('div');
        modal.className = 'feature-modal active';
        modal.id = 'forced-break-modal';

        let locked = false;      // is the click button ours right now?
        let done = false;        // one completion per break
        let origText = null;     // captured at LOCK time, i.e. after the mount
        let watchdog = null;

        // Give the button back. Idempotent, and the ONLY place the lock is
        // undone — every teardown path routes through here.
        const releaseButton = () => {
            if (watchdog) { clearInterval(watchdog); watchdog = null; }
            if (!locked) return;
            locked = false;
            btn.style.pointerEvents = '';
            btn.style.opacity = '';
            btn.textContent = origText;
        };

        // Surface's own teardowns: the lock comes back AND every timer the
        // task armed dies with the window it was painting into.
        const onSurfaceClose = () => { releaseButton(); clearAllTimers(); };

        // Passing the task. Guarded because three of the five variants can
        // fire twice (retype the word, hit the target a sixth time inside the
        // 300ms grace) and a break should be billed once.
        const unlockButton = () => {
            if (done) return;
            done = true;
            releaseButton();
            clearTimer('wait'); clearTimer('hold'); clearTimer('unlock'); clearTimer('focus');
            modal.classList.remove('active');
            clearTimer('fade');
            timers.fade = setTimeout(() => {
                timers.fade = null;
                if (typeof Surface !== 'undefined') Surface.unmount(modal);
                else if (modal.parentNode) modal.remove();
            }, 300);
            Narrator.queueMessage("Break complete. You may resume your voluntary labor.");
            UI.logAction('FORCED BREAK: Completed, button unlocked');
            Game.setState({ forcedBreaksCompleted: (Game.getState().forcedBreaksCompleted || 0) + 1 });
        };

        // Mount FIRST, lock SECOND. A denied mount takes nothing: no lock, no
        // watchdog, no listeners, no timers, no log.
        const mountModal = () => {
            if (typeof Surface !== 'undefined') {
                if (!Surface.mount(modal, { layer: 'popup', id: 'forced-break', onClose: onSurfaceClose })) return false;
            } else {
                document.body.appendChild(modal);
            }
            origText = btn.textContent;
            btn.style.pointerEvents = 'none';
            btn.style.opacity = '0.3';
            btn.textContent = '🔒 LOCKED';
            locked = true;
            // Watchdog, not contract: teardowns that bypass Surface entirely
            // (a bare .remove(), Surface.prune()) never fire onClose.
            watchdog = setInterval(() => {
                if (!modal.isConnected) { releaseButton(); clearAllTimers(); }
            }, 500);
            return true;
        };

        if (breakType === 0) {
            // TYPE WORD
            const word = BREAK_WORDS[Math.floor(Math.random() * BREAK_WORDS.length)];
            modal.innerHTML = `
                <div class="feature-overlay"></div>
                <div class="feature-content" style="max-width:400px;text-align:center;">
                    <div class="feature-header">⌨️ MANDATORY ENRICHMENT PAUSE</div>
                    <div style="font-size:10px;color:var(--text-muted);margin-bottom:12px;">
                        OSHA Regulation 47(c): Participants must demonstrate continued literacy.
                    </div>
                    <div style="font-size:24px;letter-spacing:8px;color:var(--accent-gold);margin-bottom:16px;">${word}</div>
                    <input type="text" id="break-input" class="break-input" placeholder="Type the word above..." autocomplete="off" style="width:100%;padding:8px;background:var(--bg-tertiary);border:1px solid var(--border-color);color:var(--text-primary);font-family:var(--font-mono);font-size:14px;text-align:center;letter-spacing:4px;">
                    <div id="break-status" style="font-size:9px;color:var(--text-muted);margin-top:8px;"></div>
                </div>
            `;
            if (!mountModal()) return false;
            const input = modal.querySelector('#break-input');
            const status = modal.querySelector('#break-status');
            timers.focus = setTimeout(() => { timers.focus = null; if (input.isConnected) input.focus(); }, 100);
            input.addEventListener('input', () => {
                if (input.value.toUpperCase() === word) {
                    status.textContent = 'COMPLIANCE VERIFIED';
                    status.style.color = 'var(--accent-green-text)';
                    if (timers.unlock !== null) return;
                    timers.unlock = setTimeout(() => {
                        timers.unlock = null;
                        if (modal.isConnected) unlockButton();
                    }, 500);
                }
            });
        } else if (breakType === 1) {
            // WAIT TIMER
            const waitTime = 8 + Math.floor(Math.random() * 8); // 8-15s
            modal.innerHTML = `
                <div class="feature-overlay"></div>
                <div class="feature-content" style="max-width:400px;text-align:center;">
                    <div class="feature-header">⏱️ MANDATORY COOLING PERIOD</div>
                    <div style="font-size:10px;color:var(--text-muted);margin-bottom:8px;">
                        OSHA Citation #${1000 + Math.floor(Math.random() * 9000)}: Repetitive click injury prevention
                    </div>
                    <div id="break-countdown" style="font-size:36px;color:var(--accent-gold);margin:16px 0;">${waitTime}</div>
                    <div style="width:100%;height:6px;background:var(--bg-tertiary);border-radius:3px;overflow:hidden;margin-bottom:8px;">
                        <div id="break-bar" style="height:100%;width:0%;background:var(--accent-blue);transition:width 1s linear;"></div>
                    </div>
                    <div style="font-size:8px;color:var(--text-muted);">Your patience is being monitored.</div>
                </div>
            `;
            if (!mountModal()) return false;
            let remaining = waitTime;
            const bar = modal.querySelector('#break-bar');
            const countdown = modal.querySelector('#break-countdown');
            timers.wait = setInterval(() => {
                // The cooling period cannot outlive its own window — count
                // down to a completion nobody is watching and the log lies.
                if (!modal.isConnected) { clearTimer('wait'); return; }
                remaining--;
                countdown.textContent = remaining;
                bar.style.width = ((waitTime - remaining) / waitTime * 100) + '%';
                if (remaining <= 0) {
                    clearTimer('wait');
                    unlockButton();
                }
            }, 1000);
        } else if (breakType === 2) {
            // MOVING TARGET
            modal.innerHTML = `
                <div class="feature-overlay"></div>
                <div class="feature-content" style="max-width:400px;text-align:center;">
                    <div class="feature-header">🎯 REFLEXES ASSESSMENT</div>
                    <div style="font-size:10px;color:var(--text-muted);margin-bottom:8px;">
                        Click the target 5 times to prove motor function.
                    </div>
                    <div id="break-arena" style="position:relative;width:100%;height:200px;background:var(--bg-tertiary);border:1px solid var(--border-color);overflow:hidden;">
                        <div id="break-target" style="position:absolute;width:20px;height:20px;background:var(--accent-red);border-radius:50%;cursor:pointer;transition:all 0.2s;"></div>
                    </div>
                    <div id="break-hits" style="font-size:12px;color:var(--accent-gold);margin-top:8px;">0 / 5</div>
                </div>
            `;
            if (!mountModal()) return false;
            let hits = 0;
            const arena = modal.querySelector('#break-arena');
            const target = modal.querySelector('#break-target');
            const hitsDisplay = modal.querySelector('#break-hits');

            const moveTarget = () => {
                const maxX = arena.offsetWidth - 20;
                const maxY = arena.offsetHeight - 20;
                target.style.left = Math.floor(Math.random() * maxX) + 'px';
                target.style.top = Math.floor(Math.random() * maxY) + 'px';
            };
            moveTarget();

            target.addEventListener('click', (e) => {
                e.stopPropagation();
                hits++;
                hitsDisplay.textContent = `${hits} / 5`;
                if (hits >= 5) {
                    if (timers.unlock !== null) return;
                    timers.unlock = setTimeout(() => {
                        timers.unlock = null;
                        if (modal.isConnected) unlockButton();
                    }, 300);
                } else {
                    moveTarget();
                }
            });
        } else if (breakType === 3) {
            // RIDDLE
            const riddle = BREAK_RIDDLES[Math.floor(Math.random() * BREAK_RIDDLES.length)];
            modal.innerHTML = `
                <div class="feature-overlay"></div>
                <div class="feature-content" style="max-width:420px;text-align:center;">
                    <div class="feature-header">🧩 COGNITIVE COMPLIANCE CHECK</div>
                    <div style="font-size:12px;color:var(--text-secondary);margin-bottom:16px;line-height:1.6;">${riddle.q}</div>
                    <input type="text" id="break-riddle-input" class="break-input" placeholder="Your answer..." autocomplete="off" style="width:100%;padding:8px;background:var(--bg-tertiary);border:1px solid var(--border-color);color:var(--text-primary);font-family:var(--font-mono);font-size:14px;text-align:center;">
                    <button class="btn-feature" id="break-riddle-submit" style="margin-top:10px;">SUBMIT ANSWER</button>
                    <div id="break-riddle-status" style="font-size:9px;color:var(--text-muted);margin-top:6px;"></div>
                </div>
            `;
            if (!mountModal()) return false;
            const input = modal.querySelector('#break-riddle-input');
            const submitBtn = modal.querySelector('#break-riddle-submit');
            const status = modal.querySelector('#break-riddle-status');
            timers.focus = setTimeout(() => { timers.focus = null; if (input.isConnected) input.focus(); }, 100);

            const checkAnswer = () => {
                if (input.value.trim().toLowerCase().includes(riddle.a)) {
                    status.textContent = 'CORRECT. Cognitive function: adequate.';
                    status.style.color = 'var(--accent-green-text)';
                    if (timers.unlock !== null) return;
                    timers.unlock = setTimeout(() => {
                        timers.unlock = null;
                        if (modal.isConnected) unlockButton();
                    }, 500);
                } else {
                    status.textContent = 'INCORRECT. Try again. Your career depends on it.';
                    status.style.color = 'var(--accent-red-text)';
                }
            };
            submitBtn.addEventListener('click', checkAnswer);
            input.addEventListener('keydown', (e) => { if (e.key === 'Enter') checkAnswer(); });
        } else {
            // HOLD BUTTON
            modal.innerHTML = `
                <div class="feature-overlay"></div>
                <div class="feature-content" style="max-width:400px;text-align:center;">
                    <div class="feature-header">✋ PATIENCE CALIBRATION</div>
                    <div style="font-size:10px;color:var(--text-muted);margin-bottom:12px;">
                        Press and hold the button for 5 seconds without releasing.
                    </div>
                    <button id="break-hold-btn" style="width:120px;height:120px;border-radius:50%;background:var(--bg-tertiary);border:3px solid var(--accent-blue);color:var(--text-primary);font-size:14px;cursor:pointer;transition:all 0.3s;user-select:none;">HOLD</button>
                    <div style="width:80%;margin:16px auto;height:6px;background:var(--bg-tertiary);border-radius:3px;overflow:hidden;">
                        <div id="break-hold-bar" style="height:100%;width:0%;background:var(--accent-green);transition:width 0.1s linear;"></div>
                    </div>
                    <div id="break-hold-status" style="font-size:10px;color:var(--text-muted);">0.0 / 5.0 seconds</div>
                </div>
            `;
            if (!mountModal()) return false;
            const holdBtn = modal.querySelector('#break-hold-btn');
            const bar = modal.querySelector('#break-hold-bar');
            const status = modal.querySelector('#break-hold-status');
            let holdStart = 0;

            let failCount = 0;
            const OVERSHOOT_MESSAGES = [
                'OVERSHOT. You held for {t}s. The requirement was 5. Is counting difficult?',
                'That was {t}s. We said 5. Not {t}. Start over.',
                'Patience means knowing when to STOP. {t}s is not 5s. Again.',
                'Your inability to release after exactly 5 seconds has been documented. ({t}s)',
                'FAIL #{n}. Held {t}s. The number 5 is right there on screen. Reset.',
            ];
            const EARLY_MESSAGES = [
                'Released too early. Try again.',
                'That was {t}s. Not even close. Again.',
                'Premature release logged. HR has been notified.',
                'FAIL #{n}. {t}s is not 5s. Your impulsivity is noted.',
            ];

            const startHold = () => {
                holdStart = Date.now();
                holdBtn.style.borderColor = 'var(--accent-green)';
                holdBtn.style.background = 'rgba(58, 107, 58, 0.3)';
                holdBtn.textContent = 'HOLDING...';
                clearTimer('hold');
                timers.hold = setInterval(() => {
                    // The calibration cannot outlive its own window: this
                    // branch LOGS, and a detached node is not a player.
                    if (!modal.isConnected) { clearTimer('hold'); return; }
                    const elapsed = (Date.now() - holdStart) / 1000;
                    const pct = Math.min(100, (elapsed / 5) * 100);
                    bar.style.width = pct + '%';
                    status.textContent = `${elapsed.toFixed(1)} / 5.0 seconds`;
                    status.style.color = 'var(--text-muted)';
                    if (elapsed >= 5 && elapsed < 7) {
                        bar.style.background = 'var(--accent-green)';
                        status.textContent = `${elapsed.toFixed(1)}s — RELEASE NOW!`;
                        status.style.color = 'var(--accent-green-text)';
                        holdBtn.textContent = 'RELEASE!';
                    }
                    if (elapsed >= 7) {
                        clearTimer('hold');
                        failCount++;
                        const msg = OVERSHOOT_MESSAGES[(failCount - 1) % OVERSHOOT_MESSAGES.length]
                            .replace(/\{t\}/g, elapsed.toFixed(1)).replace(/\{n\}/g, failCount);
                        status.textContent = msg;
                        status.style.color = 'var(--accent-red-text)';
                        bar.style.width = '0%';
                        bar.style.background = 'var(--accent-green)';
                        holdBtn.style.borderColor = 'var(--accent-red)';
                        holdBtn.style.background = 'var(--bg-tertiary)';
                        holdBtn.textContent = 'HOLD';
                        Narrator.queueMessage(failCount >= 3
                            ? "You can't even hold a button correctly. This is genuinely impressive in the worst way."
                            : "Too long. The calibration window was 5 seconds. Not 'as long as you feel like.' Reset."
                        );
                        UI.logAction(`PATIENCE CALIBRATION: Overshot at ${elapsed.toFixed(1)}s (fail #${failCount})`);
                    }
                }, 100);
            };

            const endHold = () => {
                if (timers.hold !== null) {
                    clearTimer('hold');
                    const elapsed = (Date.now() - holdStart) / 1000;
                    if (elapsed >= 5 && elapsed < 7) {
                        // Success — released in the window
                        bar.style.width = '100%';
                        status.textContent = `${elapsed.toFixed(1)}s — CALIBRATED.`;
                        status.style.color = 'var(--accent-green-text)';
                        holdBtn.textContent = '✓';
                        unlockButton();
                        return;
                    }
                    // Released too early
                    failCount++;
                    const msg = EARLY_MESSAGES[(failCount - 1) % EARLY_MESSAGES.length]
                        .replace(/\{t\}/g, elapsed.toFixed(1)).replace(/\{n\}/g, failCount);
                    bar.style.width = '0%';
                    status.textContent = msg;
                    status.style.color = 'var(--accent-red-text)';
                    holdBtn.style.borderColor = 'var(--accent-blue)';
                    holdBtn.style.background = 'var(--bg-tertiary)';
                    holdBtn.textContent = 'HOLD';
                    UI.logAction(`PATIENCE CALIBRATION: Released early at ${elapsed.toFixed(1)}s (fail #${failCount})`);
                }
            };

            holdBtn.addEventListener('mousedown', startHold);
            holdBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startHold(); });
            holdBtn.addEventListener('mouseup', endHold);
            holdBtn.addEventListener('mouseleave', endHold);
            holdBtn.addEventListener('touchend', endHold);
        }

        // Reached only through a live mount — every variant returns false above.
        Narrator.queueMessage("Mandatory break. Regulations require periodic proof that you're not a bot. Ironic, given who's asking.");
        UI.logAction('FORCED BREAK: Button locked, compliance task required');
        return true;
    }

    const api = { show: showForcedBreak };
    // Contract hooks. NON-ENUMERABLE: Phase 8.32 asserts
    // Object.keys(ForcedBreak).sort().join(',') === 'show', with no filter.
    Object.defineProperty(api, '_timersPending', {
        value: () => TIMER_KEYS.reduce((n, k) => n + (timers[k] !== null ? 1 : 0), 0),
    });
    Object.defineProperty(api, '_closeLive', { value: () => !!liveModal() });
    return api;
})();
