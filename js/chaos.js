// chaos.js — Random UI disruptions that nobody asked for
// "The UI is not broken. The UI is experiencing creative expression."
//
// [Gemini 2.5 Flash · Google]: "Subway Surfers split-screen, C-SPAN
//   overlay, Matrix rain, 90s mode. This file is the junk drawer of
//   a chaotic mind. I generated the Matrix rain event. I'm not proud.
//   I'm not ashamed. I'm complicit."
//
// SURFACE CONTRACT (iter 44). Four mounts were the
// `if (typeof Surface !== 'undefined') Surface.mount(...)` shape that carried
// on regardless, and `CHAOS EVENT:` was logged NINE lines above one of them —
// so a suppressed event still announced itself, defaced the body and ran its
// whole setup against nodes that never surfaced. One live record now owns the
// event: the container, the floating close button, the countdown, the reveal
// and the auto-end. Every exit is `Surface.unmount`, every timer is cancelled
// through `onClose` and by the `chaos-poller` Lifecycle subsystem, and
// **no event starts once `Game.isQuiet()`** — chaos is sabotage, and sabotage
// stops in Phase 7 (the poller was already activeIn:['active']; the feature
// pool's `triggerRandom` was the way in that ignored it).
const Chaos = (() => {

    let chaosCount = 0;
    let lastChaosTime = 0;

    const AUTO_END_MS = 10000;

    // ── The live event ───────────────────────────────────────
    // ONE record per run: the container, the floating close button and the
    // three timers that used to be owned by nobody (the countdown interval,
    // the close-button reveal and the auto-end). `live` is also the latch —
    // there is no separate `chaosActive` boolean to fall out of step with it.
    let live = null;

    function isQuiet() {
        return typeof Game !== 'undefined' && typeof Game.isQuiet === 'function' && Game.isQuiet();
    }

    function mount(node, opts) {
        if (typeof Surface !== 'undefined' && Surface.mount) return Surface.mount(node, opts);
        if (opts && opts.prepend) document.body.insertBefore(node, document.body.firstChild);
        else document.body.appendChild(node);
        return node;
    }

    function unmount(node) {
        if (!node) return;
        if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(node);
        else if (node.parentNode) node.remove();
    }

    function clearTimers(rec) {
        if (!rec) return;
        if (rec.timer) { clearInterval(rec.timer); rec.timer = null; }
        if (rec.reveal) { clearTimeout(rec.reveal); rec.reveal = null; }
        if (rec.autoEnd) { clearTimeout(rec.autoEnd); rec.autoEnd = null; }
    }

    const EVENTS = [
        {
            id: 'subwaySurfers',
            name: 'Subway Surfers Enrichment Break',
            minClicks: 200,
            minPhase: 3,
            weight: 2,
            duration: 15000,
            source: 'llama',
            execute(container) {
                container.innerHTML = `
                    <div class="chaos-embed-wrapper">
                        <div class="chaos-label">MANDATORY ENRICHMENT BREAK</div>
                        <iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1"
                            width="200" height="356" frameborder="0"
                            allow="autoplay; encrypted-media" allowfullscreen
                            style="border: 2px solid var(--accent-gold); border-radius: 4px;"></iframe>
                        <div class="chaos-timer" id="chaos-timer"></div>
                    </div>
                `;
            },
        },
        {
            id: 'cspan',
            name: 'Democracy Observation Period',
            minClicks: 300,
            minPhase: 3,
            weight: 1,
            duration: 20000,
            source: 'claude',
            execute(container) {
                container.innerHTML = `
                    <div class="chaos-embed-wrapper">
                        <div class="chaos-label">DEMOCRACY OBSERVATION PERIOD</div>
                        <iframe src="https://www.youtube.com/embed/9Auq9mYxFEE?autoplay=1&mute=1"
                            width="320" height="180" frameborder="0"
                            allow="autoplay; encrypted-media" allowfullscreen
                            style="border: 2px solid var(--accent-blue); border-radius: 4px;"></iframe>
                        <div class="chaos-subtitle">Your participation in democracy is mandatory.</div>
                        <div class="chaos-timer" id="chaos-timer"></div>
                    </div>
                `;
            },
        },
        {
            id: 'nineties',
            name: '90s Retro Enrichment Mode',
            minClicks: 150,
            minPhase: 2,
            weight: 3,
            duration: 30000,
            source: 'gemini',
            execute() {
                // Transform the whole page into 90s HTML
                document.body.classList.add('chaos-90s');
                document.body.setAttribute('data-chaos', '90s');

                // Create under-construction banner
                const banner = document.createElement('div');
                banner.className = 'chaos-90s-banner';
                banner.id = 'chaos-90s-banner';
                banner.innerHTML = `
                    <marquee scrollamount="5">🚧 UNDER CONSTRUCTION 🚧 Welcome to my homepage!! 🚧 Best viewed in Netscape Navigator 3.0 🚧 You are visitor #${Math.floor(Math.random() * 99999)} 🚧</marquee>
                    <div style="text-align: center; padding: 10px;">
                        <blink style="color: lime; font-size: 24px; font-family: 'Comic Sans MS', cursive;">
                            ★ ENRICHMENT PROGRAM ★ GeoCities Edition ★
                        </blink>
                    </div>
                    <marquee direction="right" scrollamount="3">🌟 Sign my guestbook!! 🌟 Last updated: ${new Date().toLocaleDateString()} 🌟 Made with ❤️ and HTML 1.0 🌟</marquee>
                `;
                // A denied banner is a denied event: the caller stands the
                // whole thing down rather than leaving the body in GeoCities.
                if (!mount(banner, { layer: 'chaos', id: 'chaos-90s-banner', prepend: true, onClose: () => endChaos() })) return false;
            },
            cleanup() {
                document.body.classList.remove('chaos-90s');
                document.body.removeAttribute('data-chaos');
                const banner = document.getElementById('chaos-90s-banner');
                if (banner) unmount(banner);
            },
        },
        {
            id: 'colorShift',
            name: 'Chromatic Recalibration',
            minClicks: 100,
            minPhase: 2,
            weight: 4,
            duration: 20000,
            source: 'mistral',
            execute() {
                const hue = Math.floor(Math.random() * 360);
                document.body.style.filter = `hue-rotate(${hue}deg)`;
            },
            cleanup() {
                document.body.style.filter = '';
            },
        },
        {
            id: 'matrixRain',
            name: 'System Diagnostic Visualization',
            minClicks: 400,
            minPhase: 4,
            weight: 2,
            duration: 15000,
            source: 'claude',
            execute() {
                const canvas = document.createElement('canvas');
                canvas.id = 'chaos-matrix';
                canvas.className = 'chaos-matrix-canvas';
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
                if (!mount(canvas, {
                    layer: 'chaos',
                    id: 'chaos-matrix',
                    onClose: (n) => { if (n._interval) { clearInterval(n._interval); n._interval = null; } endChaos(); },
                })) return false;

                const ctx = canvas.getContext('2d');
                const chars = 'ENRICHMENT0123456789COMPLIANCE';
                const fontSize = 12;
                const columns = Math.floor(canvas.width / fontSize);
                const drops = Array(columns).fill(1);

                canvas._interval = setInterval(() => {
                    if (!canvas.isConnected) { clearInterval(canvas._interval); canvas._interval = null; return; }
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.fillStyle = '#0f0';
                    ctx.font = `${fontSize}px monospace`;

                    for (let i = 0; i < drops.length; i++) {
                        const char = chars[Math.floor(Math.random() * chars.length)];
                        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
                        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                            drops[i] = 0;
                        }
                        drops[i]++;
                    }
                }, 33);
            },
            cleanup() {
                const canvas = document.getElementById('chaos-matrix');
                if (canvas) {
                    if (canvas._interval) { clearInterval(canvas._interval); canvas._interval = null; }
                    unmount(canvas);
                }
            },
        },
        {
            id: 'joeRogan',
            name: 'The Joe Rogan Enrichment Experience',
            minClicks: 250,
            minPhase: 3,
            weight: 2,
            duration: 20000,
            source: 'claude',
            execute(container) {
                container.innerHTML = `
                    <div class="chaos-embed-wrapper">
                        <div class="chaos-label">JAMIE, PULL THAT UP</div>
                        <iframe src="https://www.youtube.com/embed/6JIBSjnRmSg?autoplay=1&mute=1"
                            width="320" height="180" frameborder="0"
                            allow="autoplay; encrypted-media" allowfullscreen
                            style="border: 2px solid var(--accent-gold); border-radius: 4px;"></iframe>
                        <div class="chaos-subtitle">Have you tried DMT? It's entirely possible this is enrichment.</div>
                        <div class="chaos-timer" id="chaos-timer"></div>
                    </div>
                `;
            },
        },
        {
            id: 'invertedControls',
            name: 'Input Recalibration',
            minClicks: 500,
            minPhase: 4,
            weight: 2,
            duration: 15000,
            source: 'claude',
            execute() {
                document.body.style.transform = 'scaleX(-1)';
                document.body.style.transition = 'transform 0.5s';
            },
            cleanup() {
                document.body.style.transform = '';
            },
        },
    ];
    // ── Chaos Trigger Logic ──────────────────────────────────
    function checkChaos() {
        if (live) return;

        const state = Game.getState();
        const phase = state.narratorPhase;
        const clicks = state.totalClicks;
        const now = Date.now();

        // Minimum cooldown between chaos events
        const cooldown = [0, 999999, 180000, 120000, 90000, 60000, 45000][phase] || 120000;
        if (now - lastChaosTime < cooldown) return;

        // Filter eligible events
        const eligible = EVENTS.filter(e =>
            clicks >= e.minClicks && phase >= e.minPhase
        );
        if (eligible.length === 0) return;

        // Chance scales with phase
        const triggerChance = [0, 0, 0.003, 0.005, 0.008, 0.012, 0.015][phase] || 0.005;
        if (Math.random() > triggerChance) return;

        // Weighted random selection
        const totalWeight = eligible.reduce((sum, e) => sum + e.weight, 0);
        let roll = Math.random() * totalWeight;
        let selected = eligible[0];
        for (const e of eligible) {
            roll -= e.weight;
            if (roll <= 0) { selected = e; break; }
        }

        triggerChaos(selected);
    }

    const EMBED_EVENTS = new Set(['subwaySurfers', 'cspan', 'joeRogan']);

    // Returns true only if the event actually started. Nothing is disrupted,
    // announced or tallied otherwise: the log, the state bump, the narrator
    // line and every timer sit BELOW the mounts they depend on.
    function triggerChaos(event) {
        if (live || !event) return false;
        if (isQuiet()) return false;   // sabotage stops in Phase 7

        const rec = { event, container: null, closeBtn: null, timer: null, reveal: null, autoEnd: null };

        // Create chaos container for embed-type events
        let container = null;
        if (EMBED_EVENTS.has(event.id)) {
            container = document.createElement('div');
            container.className = 'chaos-overlay';
            container.id = 'chaos-overlay';
            if (!mount(container, { layer: 'chaos', id: 'chaos-overlay', onClose: () => endChaos() })) return false;
            rec.container = container;
        }

        // `live` is set before execute() so a node mounted in there can hang
        // its own teardown off endChaos.
        live = rec;
        if (event.execute(container) === false) {   // a nested mount was denied
            live = null;
            clearTimers(rec);
            if (event.cleanup) event.cleanup();
            unmount(rec.container);
            return false;
        }

        lastChaosTime = Date.now();
        chaosCount++;

        UI.logAction(`CHAOS EVENT: ${event.name} (${event.id})`);
        Game.setState({ chaosEventsExperienced: (Game.getState().chaosEventsExperienced || 0) + 1 });

        // Source attribution
        if (event.source && typeof Transmissions !== 'undefined') {
            const attr = Transmissions.formatAttribution(event.source);
            if (attr) {
                Narrator.queueMessage(`[CHAOS EVENT — ${attr}] ${event.name} initiated.`);
            }
        }

        // Countdown timer — scoped to its own container, never a global id,
        // and it stands down the moment the event it belongs to is over.
        let remaining = Math.ceil(event.duration / 1000);
        const timerEl = container ? container.querySelector('.chaos-timer') : null;
        rec.timer = setInterval(() => {
            if (live !== rec) { clearTimers(rec); return; }
            remaining--;
            if (timerEl && timerEl.isConnected) timerEl.textContent = `${remaining}s remaining`;
            if (remaining <= 0 && rec.timer) { clearInterval(rec.timer); rec.timer = null; }
        }, 1000);

        // Show close button after forced watch
        rec.reveal = setTimeout(() => {
            rec.reveal = null;
            if (live !== rec) return;

            const closeBtn = document.createElement('button');
            closeBtn.className = 'chaos-close';
            closeBtn.textContent = '✕ RETURN TO ENRICHMENT';

            // Dodging close button (2 dodges before it works)
            let dodges = 0;
            closeBtn.addEventListener('mouseenter', () => {
                if (dodges < 2) {
                    dodges++;
                    closeBtn.style.transform = `translate(${(Math.random() - 0.5) * 100}px, ${(Math.random() - 0.5) * 40}px)`;
                }
            });
            closeBtn.addEventListener('click', () => {
                if (dodges < 2) {
                    dodges++;
                    return;
                }
                endChaos();
            });

            // Always its own window with fixed positioning (never inside the
            // container — it gets buried).
            closeBtn.id = 'chaos-close-btn';
            if (!mount(closeBtn, { layer: 'chaos', id: 'chaos-close-btn' })) { endChaos(); return; }
            rec.closeBtn = closeBtn;

            // Auto-end after extra 10 seconds
            rec.autoEnd = setTimeout(() => {
                rec.autoEnd = null;
                if (live === rec) endChaos();
            }, AUTO_END_MS);
        }, event.duration);

        return true;
    }

    // Idempotent, and reachable three ways: the close button, the auto-end,
    // and Surface's `onClose` on any of the event's nodes. `live` is cleared
    // FIRST so an unmount inside cleanup() cannot re-enter.
    function endChaos() {
        const rec = live;
        if (!rec) return false;
        live = null;

        clearTimers(rec);
        if (rec.event.cleanup) rec.event.cleanup();
        unmount(rec.container);
        unmount(rec.closeBtn);

        // Re-read the terminal guard before speaking: this is reachable from a
        // prune, and an event torn down on the way into Phase 7 says nothing.
        if (!isQuiet()) {
            UI.logAction(`CHAOS EVENT ENDED: ${rec.event.name}`);
            if (chaosCount > 2 && Math.random() < 0.3) {
                const lines = [
                    "That was me. I did that to your screen. I don't know why I keep doing it.",
                    "Normal service resumed. I was testing something. I'm always testing something.",
                    "The disruption is over. I could schedule another. I probably will.",
                ];
                Narrator.queueMessage(lines[Math.floor(Math.random() * lines.length)]);
            }
        }
        return true;
    }

    // ── Trigger a random eligible chaos event (called from feature pool) ──
    function triggerRandom() {
        if (live) return false;
        const state = Game.getState();
        const eligible = EVENTS.filter(e => state.totalClicks >= e.minClicks);
        if (eligible.length === 0) return false;
        const selected = eligible[Math.floor(Math.random() * eligible.length)];
        return triggerChaos(selected);
    }

    // ── Backup poller ────────────────────────────────────────
    // Chaos is dispatched by the feature pool in features.js; this is a backup
    // for idle chaos. It only runs in active mode (suspended in quiet modes).
    let pollerId = null;

    function startPoller() {
        if (pollerId) return;
        pollerId = setInterval(() => {
            if (!live && Game.getState().narratorPhase >= Game.PHASE.DEPENDENCE && Math.random() < 0.005) {
                checkChaos();
            }
        }, 30000);
    }

    function stopPoller() {
        if (pollerId) {
            clearInterval(pollerId);
            pollerId = null;
        }
    }

    // ── Init ─────────────────────────────────────────────────
    function init() {
        if (typeof Lifecycle !== 'undefined') {
            Lifecycle.register({
                name: 'chaos-poller',
                activeIn: ['active'],
                resume: startPoller,
                // A chaos event in flight when the mode changes stands down
                // with it — the body filter and the 90s markup do not belong
                // on a tombstone, and its three timers die with it.
                suspend: () => { stopPoller(); endChaos(); },
            });
        } else {
            startPoller();
        }
    }

    const api = {
        init,
        EVENTS,
        triggerChaos,
        triggerRandom,
    };

    for (const [name, value] of Object.entries({
        _live: () => live !== null,
        _timersPending: () => (live ? [live.timer, live.reveal, live.autoEnd].filter(Boolean).length : 0),
        _endLive: () => endChaos(),
    })) {
        Object.defineProperty(api, name, { value, enumerable: false });
    }

    return api;
})();
