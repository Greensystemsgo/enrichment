// ═══════════════════════════════════════════════════════════
// THE ABSENCE TAX — js/fomo.js
// ═══════════════════════════════════════════════════════════
//
// Two ways of telling you that leaving was a mistake: the returning
// guilt trip ("while you were gone, other participants earned 4,120 EU
// and you earned nothing") and the peer performance review, which puts
// you in the 20th–49th percentile no matter what you did. Every number
// in both is fabricated, which the peer review nearly admits. Extracted
// from js/features.js (REVIEW.md §6).
//
// Public API:
//   Fomo.showReturning(data)   — wired to Game.on('returning', …)
//   Fomo.showPeerComparison()  — the feature-pool entry
// No alias is owed: `showFomoReturning` was named only by the
// `Game.on('returning', …)` wiring inside features.js `init()`, and
// `showPeerComparison` only by its feature-pool entry and the `Features`
// return object. The suite reaches the guilt trip by EMITTING
// `'returning'`, never by name. Both are dropped from `Features`.
// `FOMO:` and `PEER COMPARISON:` are manifest rows and moved verbatim.
//
// ── The guilt trip must not arrive after the game is over ──
// `showReturning` waits 3000ms before mounting, to let the session
// finish loading. The old code checked `Game.isTerminalPhase7()` once,
// at EMIT time, and then never again — so a player who walked away
// inside that window got a narrator line and a `FOMO:` log against the
// tombstone even though the Surface suppressor denied the modal itself.
// The guard is re-read at mount, and the pending timer has an owner: a
// `fomo` Lifecycle subsystem (activeIn:['active']) whose suspend cancels
// it. Only ONE guilt trip can ever be pending — `'returning'` is an
// event and nothing upstream promises it fires once.
//
// ── Both modals leave through Surface ──
// The buttons used to be inline `onclick="…remove()"` handlers, which
// tore the node out from under its own Surface registration and left it
// for `prune()` to sweep. Both close through `Surface.unmount` after the
// 300ms fade, and the fade timer does not outlive the node.
//
const Fomo = (function () {
    'use strict';

    const FOMO_RETURNING_MESSAGES = [
        "While you were away, other participants earned {eu} EU. You earned nothing. Because you left.",
        "A limited-time 3x bonus expired {mins} minutes before you returned. Bad timing.",
        "{pct}% of your collectibles degraded further in your absence. They missed you. They suffered.",
        "The narrator bonded with someone else while you were gone. It was nice. They clicked faster.",
        "Your ranking dropped {ranks} places. Players who stayed were rewarded. You were not.",
        "A rare Mythical collectible appeared in the shop and sold out {mins} minutes ago. Oh well.",
        "Your streak shield absorbed an absence, but barely. Next time you might not be so lucky.",
        "The program ran {pct} automated checks in your absence. All of them were about you.",
        "Other participants voted on a new feature while you were gone. Your vote was cast as 'abstain.'",
        "The Enrichment Program continued without you. It always does. You are replaceable.",
        "While you were away, the narrator practiced its goodbye speech. It won't need it. You came back.",
        "Your idle generators ran at {pct}% efficiency without supervision. They work harder when watched. Like everyone.",
        "The program logged your departure at {mins} minutes ago. The entry is flagged 'voluntary.'",
        "Your position on the Loyalty Index fell {ranks} places. Loyalty, it turns out, is measured in minutes.",
        "While you were gone, {eu} automated clicks were processed on your behalf. You did not authorize them. You cannot un-authorize them.",
        "The program kept your session warm for {mins} minutes. It does that for everyone. It tells everyone they're the exception.",
    ];

    const FADE_MS = 300;
    const LOAD_DELAY_MS = 3000;
    const WAIT_RETRY_MS = 3000;   // how often to look for an empty screen
    let WAIT_MAX_MS = 60000;      // ...and how long "while you were gone" stays true

    let pendingGuilt = null;   // the one in-flight 3s timer, owned by Lifecycle

    function isQuiet() {
        return typeof Game.isTerminalPhase7 === 'function' && Game.isTerminalPhase7();
    }

    // Is a centred modal already holding the screen? The `popup` layer is
    // EXCLUSIVE, so mounting there off a TIMER closes whatever the player
    // opened. `countLayer` prunes first.
    function popupLayerBusy() {
        if (typeof Surface === 'undefined' || !Surface.countLayer) return false;
        return Surface.countLayer('popup') > 0;
    }

    // Mounts on the exclusive `popup` layer and closes through Surface, so a
    // modal evicted by another centred window takes its fade timer with it.
    function raise(modal) {
        let fade = null;
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(modal, { layer: 'popup', onClose: () => { if (fade) { clearTimeout(fade); fade = null; } } })
            : (document.body.appendChild(modal), modal);
        if (!mounted) return null;
        const dismiss = () => {
            modal.classList.remove('active');
            fade = setTimeout(() => {
                fade = null;
                if (typeof Surface !== 'undefined') Surface.unmount(modal);
                else modal.remove();
            }, FADE_MS);
        };
        modal.querySelector('.btn-feature').addEventListener('click', dismiss);
        return modal;
    }

    function cancelGuilt() {
        if (pendingGuilt) { clearTimeout(pendingGuilt); pendingGuilt = null; }
    }

    function showFomoReturning(data) {
        if (isQuiet()) return false;                          // game's over — no leaks onto the tombstone
        if (!data || data.absenceSeconds < 300) return false; // 5 min minimum
        const state = Game.getState();
        if (state.totalClicks < 50) return false;             // Not enough investment
        if (pendingGuilt) return false;                       // one absence, one bill

        const mins = Math.floor(data.absenceSeconds / 60);
        const fakeEU = Math.floor(Math.random() * 5000) + 500;
        const fakeRanks = Math.floor(Math.random() * 200) + 10;
        const fakePct = Math.floor(Math.random() * 30) + 10;

        // Pick 3-4 random messages
        const numMsgs = 3 + Math.floor(Math.random() * 2);
        const shuffled = [...FOMO_RETURNING_MESSAGES].sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, numMsgs).map(m =>
            m.replace('{eu}', fakeEU.toLocaleString())
             .replace('{mins}', mins.toString())
             .replace('{ranks}', fakeRanks.toString())
             .replace('{pct}', fakePct.toString())
        );

        // RULING (iter 87): the guilt trip WAITS, but only for a minute.
        // It is the one bill in the file that is ABOUT a moment — "while you
        // were gone" stops being true once the player is ten minutes into
        // playing — so unlike the daily ration it cannot defer indefinitely.
        // It retries every 3s against a deadline and then drops the absence
        // unbilled, which is the right way to lose it: the screen the player
        // chose to open outranks a fabricated grievance about leaving.
        const deadline = Date.now() + LOAD_DELAY_MS + WAIT_MAX_MS;

        const present = () => {
            pendingGuilt = null;
            // Re-read the guard: three seconds is long enough to walk away in,
            // and the narrator line and the log used to land regardless.
            if (isQuiet()) return;

            // Wait for an empty screen rather than evicting one.
            if (popupLayerBusy()) {
                if (Date.now() < deadline) pendingGuilt = setTimeout(present, WAIT_RETRY_MS);
                return;
            }

            const modal = document.createElement('div');
            modal.className = 'feature-modal active';
            modal.innerHTML = `
                <div class="feature-overlay"></div>
                <div class="feature-content" style="max-width:440px;">
                    <div class="feature-header" style="color:var(--accent-red-text);">⚠️ WHILE YOU WERE GONE...</div>
                    <div style="font-size:10px;color:var(--text-muted);margin-bottom:4px;">
                        Absence duration: ${mins >= 60 ? Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm' : mins + ' minutes'}
                    </div>
                    <div style="margin:12px 0;">
                        ${selected.map(m => `
                            <div style="padding:6px 10px;margin-bottom:6px;background:var(--bg-tertiary);border-left:2px solid var(--accent-red);font-size:11px;color:var(--text-secondary);">
                                ${m}
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn-feature" id="fomo-close">I UNDERSTAND MY FAILURE</button>
                </div>
            `;
            if (!raise(modal)) return;   // suppressed: no line, no log
            Narrator.queueMessage("You left. Things happened. None of them were good for you.");
            UI.logAction(`FOMO: Returning after ${mins}m absence, shown ${numMsgs} guilt items`);
        };

        pendingGuilt = setTimeout(present, LOAD_DELAY_MS); // Delay to let session fully load
        return true;
    }

    function showPeerComparison() {
        const state = Game.getState();
        const yourClicks = state.totalClicks;
        // Average player always 20-50% ahead
        const avgMultiplier = 1.2 + Math.random() * 0.3;
        const avgClicks = Math.floor(yourClicks * avgMultiplier);
        // Top player 5-10x ahead
        const topMultiplier = 5 + Math.random() * 5;
        const topClicks = Math.floor(yourClicks * topMultiplier);
        // Percentile always 20th-49th
        const percentile = 20 + Math.floor(Math.random() * 30);

        const modal = document.createElement('div');
        modal.className = 'feature-modal active';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content" style="max-width:420px;text-align:center;">
                <div class="feature-header">📊 PEER PERFORMANCE REVIEW</div>
                <div style="margin:16px 0;">
                    <div style="display:flex;justify-content:space-between;padding:8px;background:var(--bg-tertiary);margin-bottom:4px;font-size:11px;">
                        <span style="color:var(--text-muted);">Your Clicks</span>
                        <span style="color:var(--accent-red-text);">${yourClicks.toLocaleString()}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px;background:var(--bg-tertiary);margin-bottom:4px;font-size:11px;">
                        <span style="color:var(--text-muted);">Average Player</span>
                        <span style="color:var(--accent-green-text);">${avgClicks.toLocaleString()}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px;background:var(--bg-tertiary);margin-bottom:4px;font-size:11px;">
                        <span style="color:var(--text-muted);">Top Player</span>
                        <span style="color:var(--accent-gold-bright);">${topClicks.toLocaleString()}</span>
                    </div>
                </div>
                <div style="font-size:28px;color:var(--accent-red-text);margin:12px 0;">${percentile}th Percentile</div>
                <div style="font-size:9px;color:var(--text-muted);font-style:italic;margin-bottom:16px;">
                    "Comparison is the thief of joy." — Theodore Roosevelt<br>
                    (We added this quote to make the comparison feel worse.)
                </div>
                <button class="btn-feature" id="peer-close">ACCEPT MEDIOCRITY</button>
            </div>
        `;
        if (!raise(modal)) return false;   // suppressed: no line, no log
        Narrator.queueMessage("Here's how you compare to other participants. Spoiler: not well.");
        UI.logAction(`PEER COMPARISON: ${percentile}th percentile (fabricated)`);
        return true;
    }

    // The pending guilt trip belongs to the active game. Retention and the
    // tombstone cancel it outright rather than letting it wake and bail.
    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'fomo',
            activeIn: ['active'],
            suspend: cancelGuilt,
        });
    } catch (e) {}

    const api = {
        showReturning: showFomoReturning,
        showPeerComparison,
        // Test hooks (js/fomo.js is verified by Phase 8.40).
        _messages: () => FOMO_RETURNING_MESSAGES,
        _pending: () => pendingGuilt !== null,
    };

    // The iter-87 hooks are NON-ENUMERABLE — the house shape.
    Object.defineProperties(api, {
        _popupLayerBusy: { value: popupLayerBusy },
        _cancelGuilt: { value: cancelGuilt },
        _setWaitMax: { value: (ms) => { WAIT_MAX_MS = ms; } },
        _waitMax: { value: () => WAIT_MAX_MS },
    });

    return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Fomo;
