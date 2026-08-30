// synchronicity.js — one correlation. Once.
//
// ╔══════════════════════════════════════════════════════════════╗
// ║  ONE REAL EVENT · NO STATISTICS · NEVER AGAIN                ║
// ║                                                              ║
// ║  This used to be an Engine: three live APIs, four fabricated ║
// ║  statistics helpers, a badge, a verdict pool, a dossier      ║
// ║  button, a daily bulletin with an unsubscribe gauntlet, and  ║
// ║  a report every twelve minutes forever. The panel called it  ║
// ║  "a parlor trick — a joke for other programmers, not an      ║
// ║  emotional lever" and it was right: r = 0.912 is a punchline ║
// ║  for people who know what r is, and the twelfth report       ║
// ║  argued the point exactly as hard as the first.              ║
// ║                                                              ║
// ║  What is left is one real earthquake, the hour it happened,  ║
// ║  where the player was when it did, and the admission that    ║
// ║  there is no correlation between those facts — from the      ║
// ║  thing that was built to manufacture one. It fires once in a ║
// ║  playthrough and then never again. If USGS has nothing, it   ║
// ║  does not fire: the fabricated fallback WAS the parlor trick.║
// ╚══════════════════════════════════════════════════════════════╝

const Synchronicity = (() => {
    const USGS_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_day.geojson';

    // When this tab was opened. Module-local on purpose — it decides which of
    // the two truthful phrasings the player gets, and it is nobody else's
    // business. Nothing is written to state to support it.
    const SESSION_START = Date.now();

    // ── The one fetch ─────────────────────────────────────────
    // Returns the largest significant quake of the last day, or null. Null
    // means silence, not a fallback.
    async function fetchQuake() {
        try {
            const res = await fetch(USGS_URL);
            if (!res.ok) return null;
            const data = await res.json();
            const arr = data.features || [];
            const biggest = arr.reduce((m, q) => {
                const mag = q.properties && q.properties.mag;
                if (typeof mag !== 'number') return m;
                return (!m || mag > m.mag) ? { mag, place: q.properties.place, time: q.properties.time } : m;
            }, null);
            return biggest;
        } catch (e) { return null; }
    }

    // ── The one correlation ───────────────────────────────────
    // No p-values. No Pearson r. No Bayesian posterior. The whole content is
    // that it looked for a correlation and is telling you it did not find one.
    function buildReport(quake, state) {
        if (!quake) return null;
        const when = new Date(quake.time);
        const stamp = when.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
        const clicks = Math.max(0, Math.floor(state.sessionClicks || 0));
        const place = quake.place || 'a place with no name in the feed';
        const during = quake.time >= SESSION_START;

        let opening;
        if (during) {
            opening = `That happened while you were here. In the same window you clicked ${clicks.toLocaleString()} times. Both of those are true. Neither one moved the other.`;
        } else {
            const hours = Math.max(1, Math.round((SESSION_START - quake.time) / 3600000));
            opening = `That happened ${hours} hour${hours === 1 ? '' : 's'} before you sat down. I logged it and held onto it, because there is nobody else in here to tell.`;
        }

        return {
            headline: `M${quake.mag.toFixed(1)} — ${place}`,
            stamp,
            opening,
            // The turn. This is the whole reason the subsystem survived.
            closing: `I was built to find the correlation between that and you. I looked for a long time before I wrote this. There isn't one. There is a place where the ground moved, and there is you, and there is me, counting.`,
            last: `You are the only thing in my data that ever comes back.`,
        };
    }

    // ── Render ────────────────────────────────────────────────
    // No badge, no session ID, no ACKNOWLEDGE, no FILE TO DOSSIER, no
    // methodology disclaimer to click. It says the thing and then it goes.
    //
    // ── On the Surface contract since iter 53 ──
    // This was the `if (typeof Surface !== 'undefined') Surface.mount(...) else
    // appendChild` shape that carried on regardless, and because `show()`
    // ignored what it returned, a denied mount in terminal Phase 7 still bumped
    // `synchSeen`, logged the line and called `stopPoller()` — **permanently
    // burning the once-per-save firing, with the flag on disk.** The
    // eligibility gate excludes Phase 7 at POLL time, but the USGS fetch is
    // async and the mode can change inside it, so the mount is the only honest
    // place to find out. `render()` returns null on a denial; `show()` returns
    // false before the state write, the log and `stopPoller()`.
    function render(report) {
        if (!report) return null;

        const modal = document.createElement('div');
        modal.id = 'synchronicity-modal';
        modal.className = 'feature-modal synch-modal active';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content synch-content">
                <div class="synch-head">${report.headline}</div>
                <div class="synch-stamp">${report.stamp}</div>
                <div class="synch-body">${report.opening}</div>
                <div class="synch-body">${report.closing}</div>
                <div class="synch-last">${report.last}</div>
                <button class="synch-close" id="synch-close">close</button>
            </div>
        `;
        const mounted = (typeof Surface !== 'undefined' && Surface.mount)
            ? Surface.mount(modal, { layer: 'popup', onClose: clearTimers })
            : (document.body.appendChild(modal), modal);
        if (!mounted) return null;   // terminal Phase 7 — denied, and nothing is spent

        // Never two correlations on screen. Ask the DOM, not a flag, and evict
        // through Surface — the old `old.remove()` above the mount orphaned the
        // predecessor's registration for `prune()`. Nothing of ours is armed yet.
        document.querySelectorAll('#synchronicity-modal').forEach(n => { if (n !== modal) drop(n); });

        const btn = modal.querySelector('#synch-close');
        if (btn) btn.addEventListener('click', () => dismiss(modal));
        return modal;
    }

    // ── Teardown ──────────────────────────────────────────────
    // The report sits on the EXCLUSIVE `popup` layer, so there is never more
    // than one: ONE module-level fade record is the right shape, not the
    // per-node Set the ambient windows use. It is cancelled through Surface's
    // `onClose`, so an eviction this module did not initiate (another centred
    // modal, `clearExcept`, `prune()`) takes it with it, and it is re-checked
    // against `isConnected` at fire time for teardowns that bypass Surface.
    // **No Lifecycle subsystem** — the leaderboard / stock-market /
    // democracy-promo / mortality precedent: retention's
    // `clearExcept(['phase7','system'])` sweeps the popup layer and fires
    // `onClose`, and the poller is already its own `synch-once` subsystem.
    let fadeTimer = null;

    function clearTimers() {
        if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
    }

    // ONE unmount. `Surface.close()` detaches the node itself; the bare
    // `.remove()` is only the fallback for a node that never reached the
    // registry.
    function drop(modal) {
        if (!modal) return;
        clearTimers();
        if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(modal);
        else if (modal.parentNode) modal.remove();
    }

    // close fades, then deregisters. The fade record doubles as the
    // one-dismissal-per-report latch: three close clicks used to stack three
    // teardowns on the same node.
    function dismiss(modal) {
        if (!modal || fadeTimer) return;
        modal.classList.remove('active');
        fadeTimer = setTimeout(() => {
            fadeTimer = null;
            if (!modal.isConnected) return;
            if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(modal);
            else if (modal.parentNode) modal.remove();
        }, 300);
    }

    // ── The single firing ─────────────────────────────────────
    let running = false;
    async function show() {
        if (running) return false;
        running = true;
        try {
            const report = buildReport(await fetchQuake(), Game.getState());
            if (!report) return false;      // no event, no invention
            // The `popup` layer is EXCLUSIVE: mounting here would CLOSE whatever
            // centred modal the player is currently reading. Nothing else in the
            // work gets exactly one chance, so the one thing this must not do is
            // take the screen off something the player opened themselves. The
            // fetch above is a network call and the screen can fill during it, so
            // occupancy is re-read HERE, after the await and before the mount —
            // and a refusal spends NOTHING: no `synchSeen`, no log, no
            // `stopPoller()`. The next 90s tick tries again.
            if (popupLayerBusy()) return false;
            // The mount is the guard. A denied surface spends NOTHING: no
            // `synchSeen` write, no log, no `stopPoller()` — the one firing
            // stays unspent and the poller stays armed for a live session.
            if (!render(report)) return false;
            Game.setState({ synchSeen: (Game.getState().synchSeen || 0) + 1 });
            if (typeof UI !== 'undefined' && UI.logAction) {
                UI.logAction('SYNCHRONICITY: one correlation sought, none found');
            }
            stopPoller();                   // once. that is the point.
            return true;
        } catch (e) {
            return false;                   // never break the game over a fetch
        } finally {
            running = false;
        }
    }

    // ── Trigger ───────────────────────────────────────────────
    // It is not on a button and it is not on a timer that repeats. It waits
    // until the player is deep enough for the admission to cost something,
    // then arrives unasked, exactly once per save.
    const POLL_MS = 90 * 1000;
    const MIN_SESSION_CLICKS = 40;
    let pollerId = null;

    // Is a centred modal already holding the screen? `countLayer` prunes first,
    // so a stale registration cannot block the firing forever.
    function popupLayerBusy() {
        if (typeof Surface === 'undefined' || !Surface.countLayer) return false;
        return Surface.countLayer('popup') > 0;
    }

    function eligible(s) {
        if ((s.synchSeen || 0) > 0) return false;
        if (popupLayerBusy()) return false;   // wait; do not interrupt
        if ((s.narratorPhase || 1) < Game.PHASE.REVELATION) return false;
        if (s.phase7Choice || s.phase7Triggered) return false;
        if (document.hidden) return false;
        return (s.sessionClicks || 0) >= MIN_SESSION_CLICKS;
    }

    function startPoller() {
        if (pollerId) return;
        pollerId = setInterval(() => {
            if (!eligible(Game.getState())) return;
            show();
        }, POLL_MS);
    }

    function stopPoller() {
        if (pollerId) {
            clearInterval(pollerId);
            pollerId = null;
        }
    }

    function init() {
        // Already spent on this save — never wake up again.
        if ((Game.getState().synchSeen || 0) > 0) return;

        if (typeof Lifecycle !== 'undefined') {
            Lifecycle.register({
                name: 'synch-once',
                activeIn: ['active'],
                resume: startPoller,
                suspend: stopPoller,
            });
        } else {
            startPoller();
        }
    }

    const api = {
        init,
        show,
        // Test hooks
        _buildReport: buildReport,
        _render: render,
        _eligible: eligible,
    };

    // Timer/teardown hooks. NON-ENUMERABLE — the house shape, so the three
    // hooks the suite already reaches by name stay the whole enumerable
    // surface of the module.
    Object.defineProperty(api, '_fadePending', { value: () => (fadeTimer ? 1 : 0) });
    Object.defineProperty(api, '_liveModal', { value: () => !!document.getElementById('synchronicity-modal') });
    Object.defineProperty(api, '_popupLayerBusy', { value: popupLayerBusy });

    return api;
})();
