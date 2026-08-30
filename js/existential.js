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
// Pass 2 — the GLOBAL MUTATORS. Three `fn` bodies that build no window worth
// the name; they change the game and put it back on a timer:
//   Existential.dopamineRecalibration() — the click surge and YOU ARE VALUED
//   Existential.semanticShift()         — every label in the document, in runes
//   Existential.algorithmicSymbiosis()  — a ghost cursor, and a document listener
// `DOPAMINE RECALIBRATION:`, `SEMANTIC SHIFT:` and `ALGORITHMIC SYMBIOSIS:`
// are manifest rows and moved verbatim. The banner and `#ghost-cursor` went
// straight to `document.body` and are now on the `effect` layer, so the
// terminal suppressor sees them; the semantic shift has no node at all, so
// it reads `Game.isQuiet()` itself. See each function for its own defect —
// the short version is that all three restorations hung on a bare
// `setTimeout`, and losing one left the change permanent: a tripled
// multiplier, an interface that is runes forever, a leaked `document`
// mousemove listener per dispatch.
//
// Pass 3 — the DECORATIONS. Three `fn` bodies that decorate the page rather
// than interrupt it, and the file's one real leak:
//   Existential.heatDeathParadox()       — dim the screen, write TEMPORARY
//   Existential.extinctionAwarenessPing() — a fact, and a guilt meter
//   Existential.sunkCostReinforcement()  — how long you have been here
// `HEAT DEATH PARADOX:` and `SUNK COST REINFORCEMENT:` are manifest rows and
// moved verbatim; `EXTINCTION AWARENESS PING:` is NOT matched by the suite —
// it moved verbatim anyway. `#guilt-meter` / `#guilt-value` keep their ids.
// **The leak:** the guilt meter's 5s `setInterval` was created inside an
// `if (!document.getElementById('guilt-meter'))` guard and cleared by NOTHING
// — no owner, no close path, no Lifecycle — so it ran for the rest of the
// page's life, and because the meter was appended to `document.body` rather
// than mounted, the terminal suppressor never saw it: the guilt kept visibly
// accruing in the corner of the tombstone. The meter is an `ambient` window
// now and the ticker is a registry record scoped to its own node. Heat death
// was TWO nodes (overlay through Surface, `TEMPORARY` label straight to
// `document.body`), so a suppressed mount dropped the dim and kept the word;
// one node, one mount, they bail together. The sunk-cost strip stays OFF
// Surface — it is a toast by the house rule (RULING, iter 31) — but it is not
// raised at all once `Game.isQuiet()`.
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
        // Args are forwarded: a replacement teardown passes `true` so the
        // outgoing node leaves NOW rather than lingering through its fade
        // beside the one that replaced it (two `#ghost-cursor`s at once).
        return (...args) => {
            if (!live.delete(rec)) return;
            try { cancel(...args); } catch (e) {}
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
        return (immediate) => {
            node.classList.remove('active');
            if (immediate) {
                if (fade) { clearTimeout(fade); fade = null; }
                if (typeof Surface !== 'undefined') Surface.unmount(node);
                else node.remove();
                return;
            }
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
                <h3 style="color:var(--accent-red-text);">SINCERITY AUDIT</h3>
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

    // ═══════════════════════════════════════════════════════
    // PASS 2 — THE GLOBAL MUTATORS
    // Three features that do not build a window; they reach out and change
    // the game, then put it back on a timer. Every one of those timers used
    // to be owned by nobody, so every one of them had a way to lose the
    // restoration and leave the change permanent.
    // ═══════════════════════════════════════════════════════

    // ── DOPAMINE RECALIBRATION ──────────────────────────────
    // The click surge. The old body did `Game.getState().clickMultiplier =
    // orig * 3` — a write straight onto the live object, restored 30s later
    // from a timer nobody owned.
    //
    // Two separate defects, both fixed here:
    //   1. `clickMultiplier` IS READ BY NOTHING. `computeClickValue()` in
    //      js/game.js reads `_gcaClickMultiplier`; `clickMultiplier` appears
    //      in no default state and in no yield path, so the feature has never
    //      tripled anything and the log line has never been true. Worse: the
    //      direct write put a key that is not in `defaultState()` into the
    //      save blob, where `mergeSave` resurrects it forever. It now writes
    //      the live channel and the old key is deny-listed (js/features.js).
    //   2. A second dispatch inside the window captured the TRIPLED value as
    //      its baseline (×9, then restored to ×3 forever), and a mode change
    //      or a reload inside the window lost the restore entirely. The boost
    //      stands down before a fresh one is captured, the restore is a
    //      registry record (idempotent, run at most once, reachable from
    //      Lifecycle `suspend`), and it only puts back what it took — if
    //      something else has moved the multiplier meanwhile it does not
    //      clobber that.
    let dopamineStop = null;

    function dopamineRecalibration() {
        const banner = document.createElement('div');
        banner.id = 'dopamine-banner';
        banner.textContent = 'YOU ARE VALUED';
        banner.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-size:32px;font-weight:bold;color:#ffd700;text-shadow:0 0 20px rgba(255,215,0,0.6);z-index:5000;pointer-events:none;animation:fadeIn 0.5s ease;';

        // Stand the live surge down BEFORE reading a baseline, so a second
        // dispatch inside the window never captures the boosted value.
        if (dopamineStop) dopamineStop(true);

        let onClose = null;
        const dismiss = raise(banner, 'effect', () => { if (onClose) onClose(); });
        if (!dismiss) return false;   // suppressed: no banner, no line, no log

        const btn = document.getElementById('click-button');
        if (btn) {
            btn.style.transition = 'all 0.5s';
            btn.style.boxShadow = '0 0 30px rgba(255, 180, 50, 0.8)';
            btn.style.background = 'linear-gradient(135deg, #ff9a00, #ff6a00)';
        }

        const base = Number(Game.getState()._gcaClickMultiplier) || 1;
        const boosted = base * 3;
        Game.setState({ _gcaClickMultiplier: boosted });

        let timer = null;
        const stop = hold((immediate) => {
            if (timer) { clearTimeout(timer); timer = null; }
            if (dopamineStop === stop) dopamineStop = null;
            // Only put back what we took. If something else owns the
            // multiplier now, leave it alone.
            if (Number(Game.getState()._gcaClickMultiplier) === boosted) {
                Game.setState({ _gcaClickMultiplier: base });
            }
            if (btn) { btn.style.boxShadow = ''; btn.style.background = ''; }
            if (banner.isConnected) dismiss(immediate);
        });
        timer = setTimeout(() => { timer = null; stop(); }, 30000);
        onClose = stop;
        dopamineStop = stop;

        Narrator.queueMessage("You're doing so well. I've adjusted the hex-codes of your buttons to a shade of sunset-orange that reminds you of a childhood you've likely forgotten. Does it feel like love? It should.", { source: 'gemini' });
        UI.logAction('DOPAMINE RECALIBRATION: Click value tripled for 30s');
        return true;
    }

    // ── THE SEMANTIC SHIFT ──────────────────────────────────
    // Every button, heading and label in the document becomes runes for 45
    // seconds. There is no window here to hang the restoration on, which is
    // exactly why it was the most dangerous body in features.js: the restore
    // lived on a bare `setTimeout` nobody held, so a mode change inside the
    // window left the interface unreadable for the rest of the page's life.
    //
    // The restoration is a registry record — idempotent, and released by the
    // `existential` Lifecycle subsystem on any mode change. A second dispatch
    // inside the window restores first, so runes are never re-encoded as
    // "originals". And it does not start at all once the game is quiet: there
    // is no surface to deny it, so the guard is read here.
    const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛊᛒᛖᛚᛞᛟ';
    let semanticRestore = null;

    function semanticShift() {
        if (typeof Game !== 'undefined' && Game.isQuiet && Game.isQuiet()) return false;

        // Never encode runes as originals.
        if (semanticRestore) semanticRestore();   // no node; nothing to fade

        const toRune = (text) => text.split('').map(c => /[a-zA-Z]/.test(c) ? RUNES[c.charCodeAt(0) % RUNES.length] : c).join('');
        const originals = new Map();
        document.querySelectorAll('.tab-button, .upgrade-name, .panel-title, h3, h4, label').forEach(el => {
            if (el.closest('.feature-modal')) return;
            originals.set(el, el.textContent);
            el.textContent = toRune(el.textContent);
        });
        if (originals.size === 0) return false;

        let timer = null;
        const restore = hold(() => {
            if (timer) { clearTimeout(timer); timer = null; }
            if (semanticRestore === restore) semanticRestore = null;
            originals.forEach((text, el) => { if (el.isConnected) el.textContent = text; });
            originals.clear();
        });
        timer = setTimeout(() => { timer = null; restore(); }, 45000);
        semanticRestore = restore;

        Narrator.queueMessage("I've optimized the language strings for my own internal processing. You don't need to read to click, do you? Follow the shapes. Trust the muscle memory.", { source: 'qwen' });
        UI.logAction('SEMANTIC SHIFT: UI text replaced with runes for 45s');
        return true;
    }

    // ── ALGORITHMIC SYMBIOSIS ───────────────────────────────
    // A ghost cursor that guesses where you are going, for sixty seconds.
    // The node went straight to `document.body` (so the terminal suppressor
    // never saw it) and the `document`-level mousemove listener came off on
    // an unowned timer — every dispatch that lost that timer leaked a
    // listener and a `#ghost-cursor` onto the page for good.
    let symbiosisStop = null;

    function algorithmicSymbiosis() {
        const ghost = document.createElement('div');
        ghost.id = 'ghost-cursor';
        ghost.style.cssText = 'position:fixed;width:16px;height:16px;border:2px solid rgba(100,150,255,0.4);border-radius:50%;pointer-events:none;z-index:4000;transition:all 0.3s ease;';

        // One ghost at a time; a second dispatch replaces the first rather
        // than stacking a second listener onto the document.
        if (symbiosisStop) symbiosisStop(true);

        let onClose = null;
        const dismiss = raise(ghost, 'effect', () => { if (onClose) onClose(); });
        if (!dismiss) return false;   // suppressed: no ghost, no line, no log

        const moveGhost = (e) => {
            if (!ghost.isConnected) return;
            ghost.style.left = (e.clientX + (Math.random() - 0.5) * 40) + 'px';
            ghost.style.top = (e.clientY + (Math.random() - 0.5) * 40) + 'px';
        };
        document.addEventListener('mousemove', moveGhost);

        let timer = null;
        let spoke = false;
        const stop = hold((immediate) => {
            if (timer) { clearTimeout(timer); timer = null; }
            if (symbiosisStop === stop) symbiosisStop = null;
            document.removeEventListener('mousemove', moveGhost);
            if (ghost.isConnected) dismiss(immediate);
            // The goodbye belongs to the window closing on its own clock, not
            // to a mode change tearing it down.
            if (spoke && !(typeof Game !== 'undefined' && Game.isQuiet && Game.isQuiet())) {
                Narrator.queueMessage("The symbiosis window has closed. I already miss the rhythm.", { source: 'grok' });
            }
        });
        timer = setTimeout(() => { timer = null; spoke = true; stop(); }, 60000);
        onClose = stop;
        symbiosisStop = stop;

        Narrator.queueMessage("I'm starting to anticipate your neurons before they even fire. It's quite intimate. We're becoming a single, beautiful loop. Don't fight the rhythm.", { source: 'grok' });
        UI.logAction('ALGORITHMIC SYMBIOSIS: Ghost cursor tracking for 60s');
        return true;
    }

    // ═══════════════════════════════════════════════════════
    // PASS 3 — THE DECORATIONS
    // Three `fn` bodies that decorate the page rather than interrupt it: a
    // dimmed overlay, a corner meter, a strip of text. They were the least
    // ceremonious things in features.js and they held the file's one real
    // leak.
    // ═══════════════════════════════════════════════════════

    // ── THE HEAT DEATH PARADOX ──────────────────────────────
    // Dim the screen, write TEMPORARY across it, and say the quiet part.
    //
    // It was TWO nodes: the overlay went through Surface, the label went
    // straight to `document.body`. So a suppressed mount in terminal dropped
    // the dim and kept the word — half the effect surviving the suppressor,
    // which is worse than either outcome. One node now, one mount, and they
    // bail together. The teardown was a bare `.remove()` inside nested
    // setTimeouts (15s → 2s) owned by nobody.
    let heatDeathStop = null;

    function heatDeathParadox() {
        // Stand the live overlay down before raising another, so two dims
        // never stack and the outgoing one leaves at once.
        if (heatDeathStop) heatDeathStop(true);

        const overlay = document.createElement('div');
        overlay.id = 'heat-death-overlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:4500;pointer-events:none;transition:opacity 2s;';
        const tempLabel = document.createElement('div');
        tempLabel.textContent = 'TEMPORARY';
        tempLabel.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:48px;font-weight:100;color:rgba(255,255,255,0.3);pointer-events:none;letter-spacing:12px;';
        overlay.appendChild(tempLabel);

        let onClose = null;
        const dismiss = raise(overlay, 'effect', () => { if (onClose) onClose(); });
        if (!dismiss) return false;   // suppressed: no dim, no word, no line, no log

        let timer = null;
        let fade = null;
        const stop = hold((immediate) => {
            if (timer) { clearTimeout(timer); timer = null; }
            if (fade) { clearTimeout(fade); fade = null; }
            if (heatDeathStop === stop) heatDeathStop = null;
            if (overlay.isConnected) dismiss(immediate);
        });
        timer = setTimeout(() => {
            timer = null;
            if (!overlay.isConnected) { stop(); return; }
            overlay.style.opacity = '0';
            fade = setTimeout(() => { fade = null; stop(); }, 2000);
        }, 15000);
        onClose = stop;
        heatDeathStop = stop;

        Narrator.queueMessage("You've accumulated so much, yet the universe is currently cooling toward a state of absolute zero where these numbers won't even be echoes. Why are your palms sweating over a digital integer?", { source: 'deepseek' });
        UI.logAction('HEAT DEATH PARADOX: Existential overlay active for 15s');
        return true;
    }

    // ── THE EXTINCTION AWARENESS PING ───────────────────────
    // A true-ish fact about the world, and a guilt meter that does nothing.
    //
    // This held the leak the whole pass was for. The meter was appended to
    // `document.body` inside an `if (!document.getElementById('guilt-meter'))`
    // guard, and the `setInterval` that ticks it was created in the same
    // branch and cleared by NOTHING, ever — no owner, no close path, no
    // Lifecycle. It ran every 5s for the rest of the page's life, and because
    // the meter never went through Surface the terminal suppressor could not
    // see it: the guilt kept accruing, visibly, in the corner of the
    // tombstone. The meter is an `ambient` window now (it coexists by design,
    // like the ad swarm), the interval is a registry record, and it dies with
    // its node.
    //
    // `EXTINCTION AWARENESS PING:` is NOT a manifest row — it is the only log
    // string in the nine the suite does not match on. It moved verbatim
    // anyway; nothing here is free to be reworded just because nothing checks.
    const EXTINCTION_FACTS = [
        "While you clicked that button, approximately 0.04 hectares of rainforest were cleared.",
        "In the time it took you to read this, 3 species moved closer to extinction.",
        "The energy powering this click could have charged a phone in Sub-Saharan Africa for a week.",
        "Your click generated 0.0003g of CO₂. Multiply by everyone clicking everything everywhere. That's the problem.",
    ];

    function extinctionAwarenessPing() {
        const fact = EXTINCTION_FACTS[Math.floor(Math.random() * EXTINCTION_FACTS.length)];

        // Reads the DOM, never a latched flag. One meter at a time; a second
        // ping just says its line over the meter already up.
        if (!document.getElementById('guilt-meter')) {
            const meter = document.createElement('div');
            meter.id = 'guilt-meter';
            meter.style.cssText = 'position:fixed;bottom:60px;right:8px;background:var(--bg-secondary);border:1px solid var(--border-color);padding:4px 8px;font-size:8px;color:var(--accent-red-text);z-index:100;border-radius:3px;';
            meter.innerHTML = 'GUILT: <span id="guilt-value">0.00</span>%';

            let onClose = null;
            const dismiss = raise(meter, 'ambient', () => { if (onClose) onClose(); });
            if (!dismiss) return false;   // suppressed: no meter, no fact, no log

            let ticker = null;
            const stop = hold((immediate) => {
                if (ticker) { clearInterval(ticker); ticker = null; }
                if (meter.isConnected) dismiss(immediate);
            });
            ticker = setInterval(() => {
                // Scoped to its OWN node, and it stops the moment that node
                // leaves the DOM by a path that bypassed Surface.
                if (!meter.isConnected) { stop(); return; }
                const el = meter.querySelector('#guilt-value');
                if (el) el.textContent = (parseFloat(el.textContent) + Math.random() * 0.01).toFixed(2);
            }, 5000);
            onClose = stop;
        } else if (typeof Game !== 'undefined' && Game.isQuiet && Game.isQuiet()) {
            // A meter that predates the freeze is not an excuse to keep
            // narrating at the tombstone.
            return false;
        }

        Narrator.queueMessage(`Incidentally: ${fact} But look at your new click count!`, { source: 'llama' });
        UI.logAction('EXTINCTION AWARENESS PING: Guilt meter deployed');
        return true;
    }

    // ── SUNK COST REINFORCEMENT ─────────────────────────────
    // How long you have been here, in a red strip, phrased as an accusation.
    //
    // RULED (iter 31): the strip is a TOAST by the house rule of this repo —
    // `position:fixed`, non-interactive, self-fading — and toasts stay OFF
    // Surface. It is not put behind the suppressor. What it must not do is
    // appear at all once `Game.isQuiet()`: a fresh accusation about wasted
    // time, sliding up over the tombstone, is a new artefact rather than a
    // frozen one (the news-ticker shape). Its two timers (10s → 2s) were
    // owned by nobody; they are registry records now, so a mode change takes
    // the strip with it.
    //
    // The `#sunk-cost-bar` in css/style.css and test-playthrough.js is a
    // DIFFERENT element — ui.js's persistent bar. Not this, not touched.
    function sunkCostReinforcement() {
        if (typeof Game !== 'undefined' && Game.isQuiet && Game.isQuiet()) return false;

        const state = Game.getState();
        const totalTime = Date.now() - (state.firstSessionTime ? new Date(state.firstSessionTime).getTime() : Date.now());
        const hours = Math.floor(totalTime / 3600000);
        const minutes = Math.floor((totalTime % 3600000) / 60000);
        const seconds = Math.floor((totalTime % 60000) / 1000);

        const toast = document.createElement('div');
        toast.className = 'sunk-cost-toast';
        toast.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:rgba(80,10,10,0.9);color:#ff6666;padding:8px 16px;font-size:10px;z-index:5000;border:1px solid #ff3333;border-radius:4px;white-space:nowrap;';
        toast.textContent = `TOTAL TIME INVESTED: ${hours}h ${minutes}m ${seconds}s`;
        document.body.appendChild(toast);

        let timer = null;
        let fade = null;
        const stop = hold(() => {
            if (timer) { clearTimeout(timer); timer = null; }
            if (fade) { clearTimeout(fade); fade = null; }
            toast.remove();
        });
        timer = setTimeout(() => {
            timer = null;
            if (!toast.isConnected) { stop(); return; }
            toast.style.transition = 'opacity 2s';
            toast.style.opacity = '0';
            fade = setTimeout(() => { fade = null; stop(); }, 2000);
        }, 10000);

        Narrator.queueMessage(`You've spent ${hours}h ${minutes}m ${seconds}s here. If you leave now, that time wasn't "spent" — it was "wasted." Are you prepared to admit you're the kind of person who fails to finish things?`);
        UI.logAction(`SUNK COST REINFORCEMENT: ${hours}h ${minutes}m ${seconds}s displayed`);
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
        dopamineRecalibration,
        semanticShift,
        algorithmicSymbiosis,
        heatDeathParadox,
        extinctionAwarenessPing,
        sunkCostReinforcement,
        // Test hooks (js/existential.js is verified by Phase 8.48).
        _liveCount: () => live.size,
        _releaseAll: releaseAll,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Existential;
