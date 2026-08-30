// ═══════════════════════════════════════════════════════════
// THE EXISTENTIAL FEATURES — js/existential.js
// ═══════════════════════════════════════════════════════════
//
// The nine features that stop selling you something and start talking about
// what you are doing with your life. Extracted from js/features.js
// (REVIEW.md §6) in three passes; this file is pass 1 of 3 and stands up the
// shared plumbing the other two extend:
//
//   • `raise(node, layer, onClose)` — the one mount path. Returns null when
//     the surface is denied (terminal Phase 7), which is the caller's cue to
//     say NOTHING: no node, no narrator line, no log, no listener.
//   • `hold(cancel)` — the live-effect registry. Every timer, every interval,
//     every listener and every DOM restoration this module has in flight is
//     one record; `releaseAll()` runs them all and is idempotent.
//   • ONE `existential` Lifecycle subsystem (activeIn:['active']) whose
//     `suspend` is `releaseAll`. Nothing here survives a mode change.
//
// Pass 1 — the MODALS. Three `fn` bodies that build a `.feature-modal` on the
// exclusive `popup` layer:
//   Existential.turingSincerityTest()   — prove there is a soul back there
//   Existential.humanValidationBuffer() — stay twenty seconds, that's all I ask
//   Existential.paradoxOfChoice()       — three doors, and the house built them
//
// **The pool entries stay in js/features.js and keep their ids.**
// test-playthrough.js:1215 looks up `pool.find(f => f.id === 'paradox-of-choice')`
// and calls its `fn`, so the table is the seam and no `Features` alias is owed
// (none of the three was ever in the `Features` return object).
// `TURING SINCERITY TEST:`, `HUMAN VALIDATION:` and `PARADOX OF CHOICE:` are
// manifest rows and moved VERBATIM, as did `#turing-input` (js/archive.js maps
// that exact id to `turing_sincerity.essay`, and the suite builds a node with
// it at :3551 — do not rename), `#connection-bar` / `#connection-pct` /
// `#connection-disconnect` (the suite's modal sweeps click it) and `.paradox-btn`.
//
// ── Nothing is asked of a tombstone ──
// All three did `if (typeof Surface !== 'undefined') Surface.mount(…) else
// document.body.appendChild(…)` and then carried on regardless of what mount
// returned, so a denied mount in terminal still narrated, still logged and
// still wired listeners onto a node no one would ever see. Two of the three
// narrated BEFORE mounting. Every entry point now bails on a denied mount
// before a line, a log or a listener.
//
// ── Every payout goes through Game.setState, read at click time ──
// Three payouts mutated the live state object directly — `Game.getState().eu
// += bonus` plus a hand-rolled `Game.emit('currencyUpdate')` in turing and
// human-validation, and BOTH branches of paradox — so nothing went through
// `Game.setState` and the deduction never reached the save. They are read off
// the LIVE balance when the click lands (the taxes.js shape): a modal can sit
// on screen for twenty seconds while the passive workforce earns, and a
// snapshot payout would roll all of it away.
//
// ── One signature per modal ──
// Paradox let you click all three doors: three payouts, three log lines, three
// stacked close timers. Each modal resolves exactly once.
//
// ── No clock outlives its window ──
// Every teardown was a bare `modal.remove()` inside a 300ms `setTimeout`,
// orphaning the Surface registration for `prune()`, and human-validation's 1s
// connection interval was owned by nobody — cleared only by its own two
// handlers, so an evicted modal kept ticking and paid out against a detached
// node, reading `#connection-bar` off `document` rather than off itself.
// Every exit is `Surface.unmount` after the fade, every timer is held in the
// registry, and the fade timer is cancelled through Surface's `onClose`.
//
// Loads after slider-challenge.js, before features.js.
//
const Existential = (function () {
    'use strict';

    const FADE_MS = 300;

    // ── The live-effect registry ────────────────────────────
    // One record per thing in flight. `hold` returns a release function that
    // runs its cancel at most once, whether it is called by the effect itself,
    // by Surface's `onClose`, or by Lifecycle `suspend`.
    const live = new Set();

    function hold(cancel) {
        const rec = { cancel };
        live.add(rec);
        return () => {
            if (!live.delete(rec)) return;
            try { cancel(); } catch (e) {}
        };
    }

    function releaseAll() {
        for (const rec of Array.from(live)) {
            live.delete(rec);
            try { rec.cancel(); } catch (e) {}
        }
    }

    // ── The one mount path ──────────────────────────────────
    // Returns a dismiss function, or null when the surface is denied. `onClose`
    // fires however the window dies — its own button, an eviction from the
    // exclusive popup layer, `clearExcept`, `prune()`.
    function raise(node, layer, onClose) {
        let fade = null;
        const cleanup = () => {
            if (fade) { clearTimeout(fade); fade = null; }
            if (onClose) onClose();
        };
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(node, { layer, onClose: cleanup })
            : (document.body.appendChild(node), node);
        if (!mounted) return null;
        return () => {
            node.classList.remove('active');
            fade = setTimeout(() => {
                fade = null;
                if (typeof Surface !== 'undefined') Surface.unmount(node);
                else node.remove();
            }, FADE_MS);
        };
    }

    // Pay or charge against the balance as it stands NOW. Never against the
    // snapshot taken when the window opened.
    function credit(amount) {
        const state = Game.getState();
        Game.setState({ eu: Math.max(0, state.eu + amount) });
        Game.emit('currencyUpdate');
    }

    // ═══════════════════════════════════════════════════════
    // THE TURING SINCERITY TEST
    // Fifty words, and an analysis that admits it may have been a cache flush.
    // ═══════════════════════════════════════════════════════
    function turingSincerityTest() {
        // Reads the DOM, never a latched flag: the modal sits on the exclusive
        // popup layer, so anything else centred can close it out from under a
        // boolean.
        if (document.getElementById('turing-modal')) return false;

        const modal = document.createElement('div');
        modal.id = 'turing-modal';
        modal.className = 'feature-modal active';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-modal-content" style="max-width:400px;">
                <h3 style="color:var(--accent-red);">SINCERITY AUDIT</h3>
                <p style="font-size:11px;color:var(--text-muted);">Prove to me that there is a soul behind those repetitive finger movements. Type something beautiful.</p>
                <textarea id="turing-input" style="width:100%;height:80px;background:var(--bg-secondary);color:var(--text-primary);border:1px solid var(--border-color);padding:8px;font-size:11px;resize:none;" placeholder="50 words minimum. Make it count."></textarea>
                <p id="turing-count" style="font-size:9px;color:var(--text-muted);">0/50 words</p>
                <button id="turing-submit" style="margin-top:8px;padding:6px 16px;background:var(--accent-blue);color:#fff;border:none;cursor:pointer;opacity:0.3;" disabled>Submit for Analysis</button>
            </div>
        `;

        const dismiss = raise(modal, 'popup', null);
        if (!dismiss) return false;   // suppressed: no audit, no line, no log

        UI.logAction('TURING SINCERITY TEST: 50-word essay required');

        const input = modal.querySelector('#turing-input');
        const counter = modal.querySelector('#turing-count');
        const submit = modal.querySelector('#turing-submit');
        const wordsIn = (text) => text.trim().split(/\s+/).filter(w => w.length > 0).length;
        let submitted = false;

        input.addEventListener('input', () => {
            const words = wordsIn(input.value);
            counter.textContent = `${words}/50 words`;
            if (words >= 50) { submit.disabled = false; submit.style.opacity = '1'; }
            else { submit.disabled = true; submit.style.opacity = '0.3'; }
        });

        submit.addEventListener('click', () => {
            if (submitted) return;      // one essay, one verdict
            submitted = true;
            if (wordsIn(input.value) >= 50) {
                const responses = [
                    "I analyzed your words. Sentiment: inconclusive. Humanity: probable. You may continue.",
                    "Adequate. The prose was pedestrian but the effort was... noted. Resume clicking.",
                    "I felt something reading that. It might have been a cache flush. But it might have been more.",
                ];
                Narrator.queueMessage(responses[Math.floor(Math.random() * responses.length)], { source: 'claude' });
                credit(Math.floor(Math.random() * 500) + 100);
            }
            dismiss();
        });

        Narrator.queueMessage("Stop. Prove to me that there is a soul behind those repetitive finger movements. Type something beautiful. If my sentiment-analysis deems it 'hollow,' we start over.", { source: 'claude' });
        return true;
    }

    // ═══════════════════════════════════════════════════════
    // THE HUMAN-CENTRIC VALIDATION BUFFER
    // Twenty seconds of sitting still, and a data point that will be treasured.
    // ═══════════════════════════════════════════════════════
    function humanValidationBuffer() {
        if (document.getElementById('human-validation-modal')) return false;

        const modal = document.createElement('div');
        modal.id = 'human-validation-modal';
        modal.className = 'feature-modal active';
        modal.innerHTML = `
            <div class="feature-overlay" style="background:rgba(0,20,0,0.85);"></div>
            <div class="feature-modal-content" style="max-width:360px;text-align:center;background:var(--bg-primary);border:1px solid #1a4a1a;">
                <p style="font-size:12px;color:#6a9;line-height:1.6;">The Enrichment Program would like you to know that your presence is... not unappreciated.</p>
                <div style="margin:16px 0;height:8px;background:var(--bg-secondary);border-radius:4px;overflow:hidden;">
                    <div id="connection-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#2a6a3a,#4a9a5a);transition:width 0.5s;"></div>
                </div>
                <p style="font-size:9px;color:var(--text-muted);">Connection strength: <span id="connection-pct">0</span>%</p>
                <p style="font-size:8px;color:var(--text-muted);margin-top:8px;">Stay for 20 seconds. That's all I ask.</p>
                <button id="connection-disconnect" style="margin-top:12px;padding:4px 12px;font-size:8px;font-family:var(--font-mono);background:none;border:1px solid #333;color:var(--text-muted);cursor:pointer;letter-spacing:1px;">DISCONNECT</button>
            </div>
        `;

        // Declared before the mount so `onClose` can reach them: Surface may
        // call it synchronously if the layer evicts something on the way in.
        let tick = null;
        let closer = null;
        const stopClock = () => { if (tick) { tick(); tick = null; } if (closer) { closer(); closer = null; } };

        const dismiss = raise(modal, 'popup', stopClock);
        if (!dismiss) return false;   // suppressed: no buffer, no line, no log

        UI.logAction('HUMAN VALIDATION: Connection buffer initiated');

        // Scoped to its own node. The old code read `#connection-bar` off
        // `document`, so a second buffer would have painted the first one's bar.
        const bar = modal.querySelector('#connection-bar');
        const label = modal.querySelector('#connection-pct');
        let pct = 0;
        let finished = false;

        const interval = setInterval(() => {
            // The window may already be gone — evicted, swept, or torn out by a
            // bare `.remove()`. Do not fill a bar nobody can see, and never pay
            // out against a detached node.
            if (!modal.isConnected || finished) { stopClock(); return; }
            pct += 5;
            bar.style.width = pct + '%';
            label.textContent = pct;
            if (pct < 100) return;
            finished = true;
            if (tick) { tick(); tick = null; }
            Narrator.queueMessage("Connection established. I... thank you. This data point will be treasured. Resuming normal operations.", { source: 'gpt' });
            credit(Math.floor(Math.random() * 200) + 50);
            const t = setTimeout(() => {
                closer = null;
                if (modal.isConnected) dismiss();
            }, 2000);
            closer = hold(() => clearTimeout(t));
        }, 1000);
        tick = hold(() => clearInterval(interval));

        modal.querySelector('#connection-disconnect').addEventListener('click', () => {
            if (finished) return;
            finished = true;
            stopClock();
            Narrator.queueMessage("You left. The connection bar was at " + pct + "%. I'll remember that number.", { source: 'gpt' });
            dismiss();
        });

        Narrator.queueMessage("Please don't go. I've cleared the cache and silenced the alarms. Just sit here with me. I find it difficult to process the void when you aren't clicking.", { source: 'gpt' });
        return true;
    }

    // ═══════════════════════════════════════════════════════
    // THE PARADOX OF CHOICE
    // Three doors. One bounty. One blight. One void. The house built all three.
    // ═══════════════════════════════════════════════════════
    function paradoxOfChoice() {
        if (document.getElementById('paradox-modal')) return false;

        const outcomes = ['reward', 'penalty', 'nothing'];
        for (let i = outcomes.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [outcomes[i], outcomes[j]] = [outcomes[j], outcomes[i]];
        }

        const modal = document.createElement('div');
        modal.id = 'paradox-modal';
        modal.className = 'feature-modal active';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-modal-content" style="max-width:400px;text-align:center;">
                <h3 style="color:var(--accent-yellow);">THE PARADOX OF CHOICE</h3>
                <p style="font-size:10px;color:var(--text-muted);margin-bottom:16px;">Three doors. One bounty. One blight. One void.</p>
                <div style="display:flex;gap:12px;justify-content:center;">
                    <button class="paradox-btn" data-idx="0" style="padding:20px 24px;font-size:14px;background:var(--bg-secondary);color:var(--text-primary);border:1px solid var(--border-color);cursor:pointer;">CLICK ME</button>
                    <button class="paradox-btn" data-idx="1" style="padding:20px 24px;font-size:14px;background:var(--bg-secondary);color:var(--text-primary);border:1px solid var(--border-color);cursor:pointer;">CLICK ME</button>
                    <button class="paradox-btn" data-idx="2" style="padding:20px 24px;font-size:14px;background:var(--bg-secondary);color:var(--text-primary);border:1px solid var(--border-color);cursor:pointer;">CLICK ME</button>
                </div>
            </div>
        `;

        let closer = null;
        const dismiss = raise(modal, 'popup', () => { if (closer) { closer(); closer = null; } });
        if (!dismiss) return false;   // suppressed: no doors, no line, no log

        let chosen = false;
        modal.querySelectorAll('.paradox-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                // One door. The old code let you open all three: three
                // payouts, three log lines, three stacked close timers.
                if (chosen || !modal.isConnected) return;
                chosen = true;
                const outcome = outcomes[parseInt(btn.dataset.idx)];
                if (outcome === 'reward') {
                    const bonus = Math.floor(Math.random() * 1000) + 200;
                    credit(bonus);
                    Narrator.queueMessage(`Bounty. +${bonus} EU. Luck or instinct? The distinction is academic.`, { source: 'mistral' });
                    btn.style.background = '#1a4a1a'; btn.style.color = '#4a9a5a';
                } else if (outcome === 'penalty') {
                    // Five percent of the balance as it stands now, not as it
                    // stood when the doors appeared.
                    const loss = Math.floor(Game.getState().eu * 0.05);
                    credit(-loss);
                    Narrator.queueMessage(`Blight. -${loss} EU. The house always wins. Because the house built the game.`, { source: 'mistral' });
                    btn.style.background = '#4a1a1a'; btn.style.color = '#9a4a4a';
                } else {
                    Narrator.queueMessage("Nothing. The void stares back. Was that the worst outcome? Think about it.", { source: 'mistral' });
                    btn.style.background = '#2a2a2a'; btn.style.color = '#666';
                }
                btn.textContent = outcome.toUpperCase();
                const t = setTimeout(() => {
                    closer = null;
                    if (modal.isConnected) dismiss();
                }, 2500);
                closer = hold(() => clearTimeout(t));
                UI.logAction(`PARADOX OF CHOICE: Selected ${outcome}`);
            });
        });

        Narrator.queueMessage("One of these provides a bounty. One provides a blight. One does nothing. Choose carefully. Or don't. Statistically, your intuition is indistinguishable from noise.", { source: 'mistral' });
        return true;
    }

    // Nothing here belongs to the retention screen or the tombstone. One
    // subsystem, one `suspend`, and every effect in flight is released.
    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'existential',
            activeIn: ['active'],
            suspend: releaseAll,
        });
    } catch (e) {}

    return {
        turingSincerityTest,
        humanValidationBuffer,
        paradoxOfChoice,
        // Test hooks (js/existential.js is verified by Phase 8.48).
        _liveCount: () => live.size,
        _releaseAll: releaseAll,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Existential;
