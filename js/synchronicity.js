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
    function render(report) {
        if (!report) return null;
        const old = document.getElementById('synchronicity-modal');
        if (old) old.remove();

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
        if (typeof Surface !== 'undefined') Surface.mount(modal, { layer: 'popup' });
        else document.body.appendChild(modal);

        const close = () => {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        };
        const btn = modal.querySelector('#synch-close');
        if (btn) btn.addEventListener('click', close);
        return modal;
    }

    // ── The single firing ─────────────────────────────────────
    let running = false;
    async function show() {
        if (running) return false;
        running = true;
        try {
            const report = buildReport(await fetchQuake(), Game.getState());
            if (!report) return false;      // no event, no invention
            render(report);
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

    function eligible(s) {
        if ((s.synchSeen || 0) > 0) return false;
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

    return {
        init,
        show,
        // Test hooks
        _buildReport: buildReport,
        _render: render,
        _eligible: eligible,
    };
})();
