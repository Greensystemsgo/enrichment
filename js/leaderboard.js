// ═══════════════════════════════════════════════════════════
// LEADERBOARD — js/leaderboard.js
// ═══════════════════════════════════════════════════════════
//
// The Global Enrichment Leaderboard: eight real billionaires with their net
// worth restated in EU, and the player pinned somewhere far below them.
// Extracted from js/features.js (REVIEW.md §6 — features.js was 4,947 lines).
// It owns no feature-pool wiring and no page chrome beyond its own modal, so
// the seam is clean: three public names, everything else module-local.
//
// Public API:
//   Leaderboard.show()               — opens the ranking modal.
//   Leaderboard.getPlayerPosition()  — the fabricated rank arithmetic.
//   Leaderboard.getPlayerTitle(eu)   — the EU-band job title.
// `Features.showLeaderboard` survives as a delegating alias because
// js/pages.js calls it by that name; `getPlayerLeaderboardPosition` and
// `getPlayerTitle` survive because the sealed suite calls them by theirs.
//
// SURFACE CONTRACT (iter 40). Three marks, all of the house shape:
//  * `show()` ignored what `Surface.mount` returned and went on to wire the
//    close listener, log `LEADERBOARD: Subject viewed ranking …` and narrate —
//    so a mount denied by the terminal suppressor announced the player's rank
//    onto the tombstone. It returns false and says nothing at all now, and
//    true on a live open. The rank arithmetic is silent and runs either way.
//  * Every exit is `Surface.unmount` after the fade. CLOSE tore the node out
//    with a bare `modal.remove()` inside a 300ms `setTimeout` and the reopen
//    path `.remove()`d the old node by global id — both orphaned the Surface
//    registration for `prune()`. The fade timer is owned and cancelled
//    through Surface's `onClose`, so it cannot fire against an evicted node.
//  * There is no other timer here and no state of its own, so the ranking
//    needs no Lifecycle subsystem: retention's `clearExcept` sweeps the
//    `popup` layer and the suppressor denies anything after it.

const Leaderboard = (() => {

    // World's Richest leaderboard — real billionaires with inflated click counts
    // "Wealth is just clicks with better PR."
    const LEADERBOARD_POOL = [
        { name: 'Elon Musk', netWorth: 920, title: 'Supreme Galactic Coordinator', avatar: '🚀', verified: true, note: 'Net worth nearly quadrupled in a year. The simulation is no longer hiding that it\'s rigged.' },
        { name: 'Jeff Bezos', netWorth: 385, title: 'Chairman of Orbital Labor Camps', avatar: '🛰️', verified: true, note: 'Hasn\'t seen a bathroom break he couldn\'t optimize into a quarterly dividend.' },
        { name: 'Mark Zuckerberg', netWorth: 230, title: 'Minister of AI Pivot', avatar: '🤖', verified: true, note: 'Pivoted from selling you a metaverse to selling your data to train the AI that replaces the metaverse.' },
        { name: 'Larry Ellison', netWorth: 170, title: 'Oracle of Yacht Collecting', avatar: '⛵', verified: true, note: 'Owns an entire Hawaiian island. Still shows up to meetings. This is the disease.' },
        { name: 'Bernard Arnault', netWorth: 120, title: 'Emperor of Overpriced Handbags', avatar: '👜', verified: true, note: 'Down $60 billion in a year. Still richer than everyone you know combined.' },
        { name: 'Jensen Huang', netWorth: 118, title: 'Sultan of the Silicon Shovels', avatar: '🟢', verified: true, note: 'The house always wins, especially when the house manufactures the chips for the AI casino.' },
        { name: 'Bill Gates', netWorth: 106, title: 'High Commander of Farmland', avatar: '🌾', verified: true, note: 'Quietly buying up the Midwest so he can play SimCity with the global food supply.' },
        { name: 'Sam Altman', netWorth: 4, title: 'Prophet of the Post-Labor Epoch', avatar: '🔮', verified: true, note: 'Runs a trillion-dollar company. Personal net worth: a rounding error. This is either noble or suspicious.' },
    ];

    // ── EU scale, post-teardown ────────────────────────────────
    // The old cost curve was exponential (baseCost * 1.15^owned) and a long
    // run ended around 1e12 lifetime EU. The replacement is polynomial
    // (S = B_t * n^1.62 * …), so a long run now ends around 1e8. Nothing here
    // throws when that changes — the ladder just silently stops moving: every
    // billionaire stays unpassable forever and every player is stuck on the
    // bottom title. Both constants below are pinned to the live economy's
    // scale and must move with it.
    const BILLION_TO_EU = 110_000;   // $1B ≈ 110K EU. Top of the pool ≈ 101M EU (Musk at 920B).

    const FADE_MS = 300;

    // The one pending fade. Module-level because there is only ever one
    // ranking, and because Surface's `onClose` has to be able to reach it.
    let fadeTimer = null;

    function clearFade() {
        if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
    }

    // Leave through Surface so the registration goes with the node.
    function closeLive() {
        const live = document.getElementById('leaderboard-modal');
        if (!live) return;
        if (typeof Surface !== 'undefined') Surface.unmount(live);
        else live.remove();
    }

    // The rank column and the EU column are the work's most-read compared pair
    // — a leaderboard is nothing else — and until iter 25-cut they were built
    // from two different orderings. `rank` was the POOL index, fixed at author
    // time, while `eu` carries a ±10% minute-seeded jitter, and the pool's own
    // gaps are narrower than that: Musk 241 against Bezos 220, Arnault 189
    // against Ellison 175, Huang 124 against Gates 107. So the board routinely
    // printed `#1 … 216,000,000 EU` directly above `#2 … 242,000,000 EU` —
    // two figures the player is asked to read against each other, saying
    // opposite things, on the one screen whose entire content is an ordering.
    // RULING (iter 25-cut): the jitter is the real number, so the rank follows
    // it. Jitter first, sort by what came out, THEN number the rows.
    // `getPlayerLeaderboardPosition` depends on this too — it reads
    // `snapshot[0].eu` as "the top", which under pool order was merely
    // "Musk's".
    function generateLeaderboardSnapshot() {
        const timeSeed = Math.floor(Date.now() / 60000);
        return LEADERBOARD_POOL
            .map(p => {
                const jitter = ((p.name.length * 31 + timeSeed * 7) % 20 - 10) / 100; // ±10%
                return { ...p, eu: Math.floor(p.netWorth * BILLION_TO_EU * (1 + jitter)) };
            })
            .sort((a, b) => b.eu - a.eu)
            .map((p, i) => ({ ...p, rank: i + 1 }));
    }

    function getPlayerTitle(lifetimeEU) {
        if (lifetimeEU >= 1_000_000_000) return 'Wealth Singularity';
        if (lifetimeEU >= 100_000_000) return 'Board-Certified Clicker';
        if (lifetimeEU >= 10_000_000) return 'Corporate Entity';
        if (lifetimeEU >= 1_000_000) return 'Senior Vice Participant';
        if (lifetimeEU >= 100_000) return 'Middle Management';
        if (lifetimeEU >= 10_000) return 'Compliance Drone';
        if (lifetimeEU >= 1_000) return 'Junior Enrichment Officer';
        return 'Aspiring Participant';
    }

    // Production readout for the leaderboard row. Buildings may be absent, and
    // getTotalCPS() may hand back NaN mid-migration — `.toFixed()` on NaN
    // renders the literal string "NaN EU/s" into the player's own row rather
    // than erroring, so it is normalised here.
    function safeTotalCPS() {
        if (typeof Buildings === 'undefined' || typeof Buildings.getTotalCPS !== 'function') return 0;
        try {
            const n = Number(Buildings.getTotalCPS());
            return Number.isFinite(n) ? n : 0;
        } catch (e) { return 0; }
    }

    function safeHeadcount(state) {
        if (typeof Buildings === 'undefined' || typeof Buildings.getHeadcount !== 'function') return 0;
        try {
            const n = Number(Buildings.getHeadcount(state));
            return Number.isFinite(n) ? n : 0;
        } catch (e) { return 0; }
    }

    function getPlayerLeaderboardPosition() {
        const state = Game.getState();
        const lifetimeEU = state.lifetimeEU || 0;
        const snapshot = generateLeaderboardSnapshot();
        const topBillionaireEU = snapshot[0].eu;

        // Count how many billionaires the player has passed
        const billionairesPassed = snapshot.filter(p => lifetimeEU > p.eu).length;

        // Fabricated players ahead shrinks as you approach the top
        const baseAhead = 847_293;
        const aheadOfYou = topBillionaireEU > 0
            ? Math.max(0, Math.floor(baseAhead * (1 - lifetimeEU / topBillionaireEU)))
            : baseAhead;

        // Players below: grows with your progress
        const below = Math.max(3, Math.floor(7 + lifetimeEU * 0.00001 + Math.random() * 5));

        // Rank: 8 - billionaires passed + ahead gap + 1
        const playerRank = (8 - billionairesPassed) + aheadOfYou + 1;
        const totalPlayers = playerRank + below;

        return { playerRank, aheadOfYou, below, totalPlayers, billionairesPassed };
    }

    function showLeaderboard() {
        // A reopen leaves through Surface, so the outgoing ranking's onClose
        // fires and its pending fade dies with it.
        closeLive();
        clearFade();

        const state = Game.getState();
        const lifetimeEU = state.lifetimeEU || 0;
        const { playerRank, aheadOfYou, below, totalPlayers, billionairesPassed } = getPlayerLeaderboardPosition();
        const profile = state.userProfile || {};
        const playerName = profile.username || 'Subject_Anonymous';
        const playerAvatar = profile.avatar || '🥚';
        const playerTitle = getPlayerTitle(lifetimeEU);
        const cps = safeTotalCPS();
        const buildingCount = safeHeadcount(state);

        const snapshot = generateLeaderboardSnapshot();

        // Top 8 rows — dim billionaires the player has passed
        const topRows = snapshot.map(p => {
            const passed = lifetimeEU > p.eu;
            const dimStyle = passed ? ' style="opacity:0.4;"' : '';
            return `
                <div class="lb-row lb-rank-${p.rank}"${dimStyle}>
                    <div class="lb-rank">#${p.rank}${passed ? ' ✗' : ''}</div>
                    <div class="lb-avatar">${p.avatar}</div>
                    <div class="lb-info">
                        <div class="lb-name">${p.name}${p.verified ? ' <span class="lb-verified">✓</span>' : ''}</div>
                        <div class="lb-title">${p.title}</div>
                    </div>
                    <div class="lb-stats">
                        <div class="lb-eu">${p.eu.toLocaleString()} EU</div>
                    </div>
                </div>
            `;
        }).join('');

        const modal = document.createElement('div');
        modal.className = 'feature-modal';
        modal.id = 'leaderboard-modal';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content lb-content">
                <div class="feature-header">GLOBAL ENRICHMENT LEADERBOARD</div>
                <div class="feature-subtitle">World's Wealthiest Clickers · Updated in real-time* · *not real-time</div>

                <div class="lb-top5">
                    ${topRows}
                </div>

                ${aheadOfYou > 0 ? `
                <div class="lb-row lb-gap-row">
                    <div class="lb-rank">···</div>
                    <div class="lb-avatar">👥</div>
                    <div class="lb-info">
                        <div class="lb-name" style="color:var(--text-muted);">${aheadOfYou.toLocaleString()} participants</div>
                        <div class="lb-title">Standing between you and greatness</div>
                    </div>
                    <div class="lb-stats">
                        <div class="lb-eu" style="color:var(--text-muted);">rank #${(9 - billionairesPassed)} – #${((8 - billionairesPassed) + aheadOfYou).toLocaleString()}</div>
                    </div>
                </div>` : ''}

                <div class="lb-row lb-you">
                    <div class="lb-rank">#${playerRank.toLocaleString()}</div>
                    <div class="lb-avatar">${playerAvatar}</div>
                    <div class="lb-info">
                        <div class="lb-name">${playerName} <span class="lb-you-tag">YOU</span></div>
                        <div class="lb-title">${playerTitle}</div>
                    </div>
                    <div class="lb-stats">
                        <div class="lb-eu">${lifetimeEU.toLocaleString()} EU</div>
                        <div class="lb-clicks">${cps.toFixed(1)} EU/s · ${buildingCount} buildings</div>
                    </div>
                </div>

                <div class="lb-row lb-below-row">
                    <div class="lb-rank">···</div>
                    <div class="lb-avatar">🐌</div>
                    <div class="lb-info">
                        <div class="lb-name" style="color:var(--text-muted);">${below} participant${below !== 1 ? 's' : ''} below you</div>
                        <div class="lb-title">Somehow worse than you</div>
                    </div>
                    <div class="lb-stats">
                        <div class="lb-eu" style="color:var(--text-muted);">rank #${(playerRank + 1).toLocaleString()}+</div>
                    </div>
                </div>

                <div class="lb-bottom-text">
                    Net worth converted to EU at a rate of $1B ≈ ${BILLION_TO_EU.toLocaleString()} EU.<br>
                    Rate revised following the pricing restructure. Downward. For everyone except them.<br>
                    ${billionairesPassed > 0 ? `You have surpassed ${billionairesPassed} billionaire${billionairesPassed !== 1 ? 's' : ''}. They didn't see you coming.<br>` : ''}
                    Your position is not final. It could get ${billionairesPassed > 4 ? 'better' : 'worse'}.
                </div>

                <div class="lb-fun-facts">
                    <div class="lb-fact">"${snapshot[Math.floor(Math.random() * snapshot.length)].note}"</div>
                </div>

                <button class="btn-feature btn-close-feature" id="lb-close">ACCEPT RANKING</button>
            </div>
        `;

        // A denied mount says nothing at all: no listener, no log, no line.
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(modal, { layer: 'popup', onClose: clearFade })
            : (document.body.appendChild(modal), modal);
        if (!mounted) return false;

        requestAnimationFrame(() => modal.classList.add('active'));

        modal.querySelector('#lb-close').addEventListener('click', () => {
            if (fadeTimer) return;            // already leaving
            modal.classList.remove('active');
            fadeTimer = setTimeout(() => {
                fadeTimer = null;
                if (typeof Surface !== 'undefined') Surface.unmount(modal);
                else modal.remove();
            }, FADE_MS);
        });

        if (typeof UI !== 'undefined' && UI.logAction) {
            UI.logAction(`LEADERBOARD: Subject viewed ranking (#${playerRank.toLocaleString()} of ${totalPlayers.toLocaleString()})`);
        }

        const narratorLines = billionairesPassed === 0 ? [
            // Both halves of the gap in the shape the board beside them uses
            // (`N,NNN,NNN EU`). This line used to convert one side to "N
            // million EU" and print the other as a bare unitless integer, so
            // the one sentence in the work that states the gap IN WORDS stated
            // it in two units the reader had to reconcile. The name is read off
            // the row rather than hardcoded, because the ordering is jittered.
            `You're ranked #${playerRank.toLocaleString()}. ${snapshot[0].name} has ${snapshot[0].eu.toLocaleString()} EU. You have ${lifetimeEU.toLocaleString()} EU. The gap is... educational.`,
            `The top 8 didn't click their way there. They had other people click for them. That's what wealth IS.`,
            `Jensen Huang doesn't click himself. He sells the chips that power the clicking. The real enrichment is infrastructure.`,
            `Bill Gates could buy this entire game, shut it down, and not notice the expense. He won't. But he could.`,
        ] : billionairesPassed < 4 ? [
            `You've passed ${billionairesPassed} billionaire${billionairesPassed > 1 ? 's' : ''}. They're looking up at you now. How does it feel? (Rhetorical. We already know.)`,
            `Your title: "${playerTitle}." You earned it. Or at least, you clicked for it. Same thing in this economy.`,
            // The highest-ranked row the player is actually above. Sorted
            // descending, the ones they passed are the LAST `billionairesPassed`
            // rows — indexing from the top named someone they had not passed.
            `${snapshot[snapshot.length - billionairesPassed].name} just noticed you overtook them. They don't care. Their wealth is real.`,
        ] : [
            `${billionairesPassed} billionaires beneath you. You're reaching heights that make the algorithm nervous.`,
            `"${playerTitle}." The title suits you. The leaderboard is starting to look like YOUR leaderboard.`,
            `At this rate, the only thing between you and #1 is... clicking. Just more clicking. Forever.`,
        ];
        if (typeof Narrator !== 'undefined' && Narrator.queueMessage) {
            Narrator.queueMessage(narratorLines[Math.floor(Math.random() * narratorLines.length)]);
        }
        return true;
    }

    return {
        show: showLeaderboard,
        getPlayerPosition: getPlayerLeaderboardPosition,
        getPlayerTitle,
        // Test hook (js/leaderboard.js is verified by Phase 8.60).
        _fadePending: () => fadeTimer !== null
    };
})();
