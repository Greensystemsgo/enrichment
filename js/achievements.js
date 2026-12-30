// achievements.js — The 114-entry Steam-style achievement wall.
//
// Extracted from js/features.js, which had grown to 5,654 lines and was
// eating a whole subsystem's worth of unrelated code. Achievements were the
// cleanest seam in that file: one table, one scanner, one toast queue, and
// exactly one internal caller (`Features.init`).
//
// Two things here are load-bearing and were carried over verbatim:
//   · The economy accessors below. Ten achievements used to read the economy's
//     state shape inline; after ECONOMY_REDESIGN.md moved those shapes an
//     achievement reading a dead key does not throw, it just becomes silently
//     unearnable forever. Every economy read goes through one accessor so
//     there is one place to repair when the economy moves again.
//   · Achievement ids are FROZEN, including the ones whose mechanic changed
//     underneath them (`gca_collected`, `first_synergy`, `first_ascension`…).
//     Renaming an id un-earns it for every save on disk. The four retired
//     exchange achievements are deny-listed in the comment block below and
//     must never come back.
//
// `Features.getAchievements` / `Features.checkAchievements` survive as thin
// delegating aliases: the sealed test suite calls them by those names.

const Achievements = (() => {

    // ── Economy accessors (post-teardown) ──────────────────────
    // Ten achievements used to read the economy's state shape inline.
    // After ECONOMY_REDESIGN.md the shapes moved, and an achievement that
    // reads a key nobody writes any more does not throw — it just becomes
    // permanently unearnable, silently, forever (§5 landmine #2). Every
    // economy read now goes through one of these, so there is exactly one
    // place to repair the next time the economy moves.

    // Total headcount across all 12 workforce tiers. The real implementation
    // is `Buildings.getHeadcount` — that module owns `state.buildings`. The
    // inline sum is only the fallback for a boot order where Buildings has not
    // evaluated yet; keep both in step if the container shape ever moves.
    function totalHeadcount(s) {
        if (typeof Buildings !== 'undefined' && typeof Buildings.getHeadcount === 'function') {
            try { return Buildings.getHeadcount(s); } catch (e) { /* fall through */ }
        }
        const b = (s && s.buildings) || {};
        let total = 0;
        for (const k in b) {
            const n = Number(b[k]);
            if (Number.isFinite(n) && n > 0) total += n;
        }
        return total;
    }

    function headcountOf(s, id) {
        const n = Number(((s && s.buildings) || {})[id]);
        return Number.isFinite(n) ? n : 0;
    }

    // The 36 synergies are now Concessions. The ids (`<building>_t1..t3`) and
    // the `state.synergies` container survived; the structure behind them did
    // not. Count against the live SYNERGY_ORDER rather than raw key count so
    // a stale legacy key in an old save can never inflate the tally.
    function concessionIds() {
        if (typeof Buildings !== 'undefined' && Array.isArray(Buildings.SYNERGY_ORDER) && Buildings.SYNERGY_ORDER.length) {
            return Buildings.SYNERGY_ORDER;
        }
        return null;
    }

    function concessionsOwned(s) {
        const owned = (s && s.synergies) || {};
        const order = concessionIds();
        if (order) {
            let n = 0;
            for (const id of order) if (owned[id]) n++;
            return n;
        }
        let n = 0;
        for (const k in owned) if (owned[k]) n++;
        return n;
    }

    // How many there are TO own. Hardcoding this is what produced the
    // pre-existing `>= 24` bug against a 36-entry table — never inline it.
    function concessionsTotal() {
        const order = concessionIds();
        return order ? order.length : 36;
    }

    function hasTopTierConcession(s) {
        const owned = (s && s.synergies) || {};
        const order = concessionIds();
        const keys = order || Object.keys(owned);
        for (const id of keys) if (owned[id] && /_t3$/.test(id)) return true;
        return false;
    }

    // Handover (ex-prestige). js/handover.js still mirrors the retired keys
    // (`ascensionCount`, `lifetimeProtocolPoints`) for consumers it does not
    // own, but those mirrors are marked for deletion — read the real key
    // first and fall back to the mirror, so these keep working either side
    // of that cleanup.
    function handoverCount(s) {
        const n = Number(s && (s.handoverCount !== undefined ? s.handoverCount : s.ascensionCount));
        return Number.isFinite(n) ? n : 0;
    }

    // Trading volume moved from Tickets to EU when the exchange was cut. The
    // migration renames the fields, but a save restored from an older backup can
    // still arrive with the ticket-denominated names — read both, and scale the
    // legacy one by the same factor the migration uses, so a threshold can never
    // be silently unreachable.
    const TRADE_LEGACY_SCALE = 500;
    function tradeVolume(s, key) {
        const t = (s && s.tradeStats) || {};
        const cur = Number(t[key === 'spent' ? 'euSpent' : 'euEarned']);
        if (Number.isFinite(cur)) return cur;
        const legacy = Number(t[key === 'spent' ? 'ticketsSpent' : 'ticketsEarned']);
        return Number.isFinite(legacy) ? legacy * TRADE_LEGACY_SCALE : 0;
    }

    function lifetimeTenure(s) {
        const n = Number(s && (s.lifetimeTenure !== undefined ? s.lifetimeTenure : s.lifetimeProtocolPoints));
        return Number.isFinite(n) ? n : 0;
    }

    const ACHIEVEMENTS = [
        { id: 'first_click', name: 'Baby Steps', desc: 'Clicked the button for the first time. It only gets worse from here.', icon: '👶', check: s => s.totalClicks >= 1 },
        { id: 'centurion', name: 'Centurion', desc: '100 clicks. You could have done 100 pushups instead. You didn\'t.', icon: '🏅', check: s => s.totalClicks >= 100 },
        { id: 'kiloclick', name: 'Kiloclick', desc: '1,000 clicks. Your mouse has filed a workplace injury claim.', icon: '⭐', check: s => s.totalClicks >= 1000 },
        { id: 'megaclick', name: 'Megaclicker', desc: '10,000 clicks. At this point the button is clicking you.', icon: '💫', check: s => s.totalClicks >= 10000 },
        // RETIRED with the five-tier exchange (ECONOMY_REDESIGN.md §8):
        //   first_convert 'Currency Manipulator'  (s.lifetimeST > 0)
        //   compliance    'Fully Compliant'       (s.lifetimeCC > 0)
        //   pirate        'Digital Pirate'        (s.lifetimeDoubloons > 0)
        //   busted        'Repeat Offender'       (s.bustedCount >= 3)
        // Their trigger keys are deny-listed and can never be set again, so they
        // are removed from the registry rather than left as four permanently
        // unearnable rows in the player's achievement grid. Anyone who already
        // unlocked them keeps the entry in state.achievements; it simply no
        // longer renders.
        { id: 'streak_3', name: 'Three-Peat', desc: '3-day streak. You came back. Twice. On purpose.', icon: '🔥', check: s => s.streakDays >= 3 },
        { id: 'streak_7', name: 'Week of Weakness', desc: '7-day streak. A full week of voluntary enrichment. Your schedule concerns us.', icon: '📅', check: s => s.streakDays >= 7 },
        { id: 'collector', name: 'Tchotchke Hoarder', desc: 'Bought your first collectible. It will die. They all die.', icon: '🧸', check: s => (s.totalCollectiblesBought || 0) >= 1 },
        { id: 'grief', name: 'Grief Collector', desc: '5 collectibles have perished under your care. You monster.', icon: '💀', check: s => (s.totalCollectiblesDead || 0) >= 5 },
        { id: 'sabotaged', name: 'Sabotage Survivor', desc: 'Experienced your first UI sabotage. The screen is not your friend.', icon: '⚠️', check: s => (s.sabotageHistory || []).length >= 1 },
        { id: 'five_sessions', name: 'Institutionalized', desc: '5 sessions. You keep coming back. Stockholm syndrome is a hell of a drug.', icon: '🏥', check: s => s.sessionCount >= 5 },
        { id: 'ten_sessions', name: 'Lifer', desc: '10 sessions. At this point we should give you a badge. Oh wait, this is the badge.', icon: '⛓️', check: s => s.sessionCount >= 10 },
        { id: 'twenty_five_sessions', name: 'Resident', desc: '25 sessions. You are no longer visiting. The program has started using your name in internal memos.', icon: '🏠', check: s => s.sessionCount >= 25 },
        { id: 'fifty_sessions', name: 'Tenure', desc: '50 sessions. The program ran out of prepared material for this eventuality around session 30. Everything since has been improvised. You cannot tell the difference. Neither can it.', icon: '📋', check: s => s.sessionCount >= 50 },
        { id: 'hundred_sessions', secret: true, name: 'Proof of Concept', desc: '100 sessions. The premise was: keep them busy. The human came back a hundred times. The premise held. Nobody has asked what comes after.', icon: '🔬', check: s => s.sessionCount >= 100 },
        { id: 'investment_1k', name: 'Stakeholder', desc: 'Investment Score reached 1,000. It means nothing. But it\'s big.', icon: '📈', check: s => s.investmentScore >= 1000 },
        { id: 'investment_10k', name: 'Board Member', desc: 'Investment Score reached 10,000. You\'re practically running this place.', icon: '🏦', check: s => s.investmentScore >= 10000 },
        { id: 'liquidator', name: 'Year Dealer', desc: 'Liquidated a year of your life for virtual currency. Bold move.', icon: '⏳', check: s => (s.yearsSold || 0) >= 1 || (s.yearsLiquidated || 0) >= 1 },
        { id: 'upgrade_all', name: 'Fully Upgraded', desc: 'Purchased all available upgrades. The enrichment is complete. (It is never complete.)', icon: '🔧', check: s => Object.keys(s.upgrades || {}).length >= 5 },
        { id: 'phase_3', name: 'The Mask Cracks', desc: 'Reached narrator phase 3. The AI is getting... attached.', icon: '🎭', check: s => s.narratorPhase >= Game.PHASE.DEPENDENCE },
        { id: 'phase_5', name: 'The Turn', desc: 'Reached phase 5. The narrator has stopped pretending. So should you.', icon: '🌀', check: s => s.narratorPhase >= Game.PHASE.THE_TURN },
        { id: 'time_waster', name: 'Professional Time Waster', desc: 'Spent 30 minutes total in the Enrichment Program. That\'s a sitcom episode.', icon: '⏰', check: s => s.totalSessionTime >= 1800 },
        { id: 'hour_club', name: 'The Hour Club', desc: '1 hour of enrichment. You will never get this hour back. None of us will.', icon: '🕐', check: s => s.totalSessionTime >= 3600 },
        { id: 'cookie_clicker', name: 'Cookie Acceptance', desc: 'Accepted the cookie consent. You didn\'t read it. Nobody reads it.', icon: '🍪', check: s => s.cookieAccepted },
        { id: 'adblock_100', name: 'Deaf to Our Pleas', desc: 'Received 100 ad blocker notifications. We asked nicely. 100 times. You said no. 100 times.', icon: '🙉', check: s => (s.adBlockNagCount || 0) >= 100 },
        { id: 'adblock_1000', name: 'Professional Ad Dodger', desc: '1,000 ad blocker nags. At this point the ad blocker is protecting you from us, not the ads.', icon: '🛡️', check: s => (s.adBlockNagCount || 0) >= 1000 },
        { id: 'adblock_10000', name: 'The Unmonetizable', desc: '10,000 ad nags. You have cost us more in guilt-trip compute than the ad would have ever earned. Congratulations.', icon: '💸', check: s => (s.adBlockNagCount || 0) >= 10000 },

        // ── Trading Achievements ──
        { id: 'first_trade', name: 'Market Participant', desc: 'Made your first trade. Welcome to the casino. The house always wins. You are not the house.', icon: '📊', check: s => ((s.tradeStats || {}).totalBuys || 0) >= 1 },
        { id: 'trades_10', name: 'Day Trader', desc: '10 trades. You\'re not day trading, you\'re day losing. But with enthusiasm.', icon: '📈', check: s => (((s.tradeStats || {}).totalBuys || 0) + ((s.tradeStats || {}).totalSells || 0)) >= 10 },
        { id: 'trades_50', name: 'Frequent Flyer', desc: '50 trades. The desk knows you by name. They named a loss category after you.', icon: '✈️', check: s => (((s.tradeStats || {}).totalBuys || 0) + ((s.tradeStats || {}).totalSells || 0)) >= 50 },
        { id: 'trades_100', name: 'Wall Street Wannabe', desc: '100 trades. You trade more than some hedge funds. They\'re more profitable though.', icon: '🏛️', check: s => (((s.tradeStats || {}).totalBuys || 0) + ((s.tradeStats || {}).totalSells || 0)) >= 100 },
        { id: 'trades_500', name: 'High Frequency Coper', desc: '500 trades. At this velocity, your losses compound at the speed of light.', icon: '⚡', check: s => (((s.tradeStats || {}).totalBuys || 0) + ((s.tradeStats || {}).totalSells || 0)) >= 500 },
        { id: 'first_profit', name: 'Beginner\'s Luck', desc: 'Made a profitable trade. Enjoy this feeling. It does not last.', icon: '💰', check: s => ((s.tradeStats || {}).profitableSells || 0) >= 1 },
        { id: 'profit_10', name: 'Lucky Streak', desc: '10 profitable sells. You either know something or the universe is setting you up for a fall.', icon: '🎰', check: s => ((s.tradeStats || {}).profitableSells || 0) >= 10 },
        { id: 'first_loss', name: 'Tuition Payment', desc: 'Made your first losing trade. Consider it an education. An expensive, worthless education.', icon: '🎓', check: s => ((s.tradeStats || {}).losingSells || 0) >= 1 },
        { id: 'loss_10', name: 'Bag Holder', desc: '10 losing trades. At this point you\'re not investing, you\'re donating.', icon: '💼', check: s => ((s.tradeStats || {}).losingSells || 0) >= 10 },
        { id: 'loss_50', name: 'Sunk Cost Specialist', desc: '50 losing trades. You keep going because you\'ve "invested too much to stop." That\'s the sunk cost fallacy. You\'re living it.', icon: '🕳️', check: s => ((s.tradeStats || {}).losingSells || 0) >= 50 },
        { id: 'win_streak_3', name: 'Hot Hand', desc: '3 wins in a row. Gamblers call this a streak. Statisticians call it variance. You call it skill.', icon: '🔥', check: s => ((s.tradeStats || {}).bestWinStreak || 0) >= 3 },
        { id: 'win_streak_5', name: 'The Oracle', desc: '5 wins in a row. You\'re either psychic or the market is rigged in your favor. (It\'s the second one. For now.)', icon: '🔮', check: s => ((s.tradeStats || {}).bestWinStreak || 0) >= 5 },
        { id: 'lose_streak_3', name: 'Red Candle Collector', desc: '3 losses in a row. The chart is red. Your face is red. Your portfolio is red. Everything is red.', icon: '🕯️', check: s => ((s.tradeStats || {}).bestLoseStreak || 0) >= 3 },
        { id: 'lose_streak_5', name: 'Professional Capitulant', desc: '5 losses in a row. The market tested your resolve. You failed. Spectacularly.', icon: '📉', check: s => ((s.tradeStats || {}).bestLoseStreak || 0) >= 5 },
        { id: 'lose_streak_10', name: 'Reverse Midas', desc: '10 losses in a row. Everything you touch turns to loss. Doctors are studying you.', icon: '👑', check: s => ((s.tradeStats || {}).bestLoseStreak || 0) >= 10 },
        { id: 'volume_100', name: 'Whale Watching', desc: 'Spent 50,000+ EU on trades. A whale! Well, a guppy. But you tried.', icon: '🐋', check: s => tradeVolume(s, 'spent') >= 50000 },
        { id: 'volume_1000', name: 'Market Mover', desc: 'Spent 500,000+ EU on trades. Your trades now register as noise on the desk. Congratulations on being noise.', icon: '🌊', check: s => tradeVolume(s, 'spent') >= 500000 },
        { id: 'volume_10000', name: 'Liquidity Provider', desc: '5,000,000 EU spent trading. You are the liquidity. The whales thank you for your sacrifice.', icon: '🏊', check: s => tradeVolume(s, 'spent') >= 5000000 },
        { id: 'shares_100', name: 'Centurion of Shares', desc: 'Bought 100 total shares. Quantity over quality. The motto of every failed portfolio.', icon: '📦', check: s => ((s.tradeStats || {}).totalSharesBought || 0) >= 100 },
        { id: 'diversified', name: 'Diversified Disaster', desc: 'Traded all 3 cryptos. They say diversification reduces risk. They lied.', icon: '🎨', check: s => ((s.tradeStats || {}).uniqueSymsTraded || []).length >= 3 },
        { id: 'big_win', name: 'Jackpot', desc: 'Made 25,000+ EU profit on a single trade. Screenshot it. It won\'t happen again.', icon: '🎪', check: s => ((s.tradeStats || {}).biggestWin || 0) >= 25000 },
        { id: 'big_loss', name: 'Rekt', desc: 'Lost 25,000+ EU on a single trade. F in chat. Your portfolio has been sent thoughts and prayers.', icon: '💀', check: s => ((s.tradeStats || {}).biggestLoss || 0) >= 25000 },
        { id: 'mega_loss', name: 'Financially Vaporized', desc: 'Lost 250,000+ EU on a single trade. This isn\'t investing. This is performance art.', icon: '☄️', check: s => ((s.tradeStats || {}).biggestLoss || 0) >= 250000 },
        { id: 'net_negative', name: 'Negative Sum Player', desc: 'You\'ve spent more on trades than you\'ve earned back. You are subsidizing the desk. Thank you for your service.', icon: '🕸️', check: s => tradeVolume(s, 'spent') > 0 && tradeVolume(s, 'earned') < tradeVolume(s, 'spent') },

        // ── Security Achievements ──
        { id: 'security_peek', name: 'Surveillance Curious', desc: 'Opened the security page. Now you know what we know. What every website knows. Sleep well.', icon: '🔒', check: s => (s.securityPageViews || 0) >= 1 },
        { id: 'dossier_reader', name: 'Self-Surveillance', desc: 'Opened your own dossier in 5 separate sessions. Each time, the file grew by one entry: this one. You are the subject and the auditor. The recursion is the point.', icon: '📁', check: s => (s.dossierOpened || 0) >= 5 },
        { id: 'security_3', name: 'Privacy Enthusiast', desc: 'Viewed the security report 3 times. Checking won\'t make it better. But we admire the persistence.', icon: '🛡️', check: s => (s.securityPageViews || 0) >= 3 },
        { id: 'security_10', name: 'Paranoid & Correct', desc: '10 security page visits. You\'re right to be worried. They ARE watching. We ARE watching. Everyone is watching.', icon: '👁️', check: s => (s.securityPageViews || 0) >= 10 },

        // ── Collectible Achievements ──
        { id: 'collector_5', name: 'Bargain Bin Enthusiast', desc: 'Bought 5 collectibles. Your shelf is filling up with things that will die.', icon: '🛒', check: s => (s.totalCollectiblesBought || 0) >= 5 },
        { id: 'collector_20', name: 'Hoarder in Training', desc: '20 collectibles bought. Some are alive. Some are not. All were mistakes.', icon: '📦', check: s => (s.totalCollectiblesBought || 0) >= 20 },
        { id: 'collector_50', name: 'Compulsive Acquirer', desc: '50 collectibles. Your inventory is a graveyard with a gift shop.', icon: '🏪', check: s => (s.totalCollectiblesBought || 0) >= 50 },
        { id: 'grief_20', name: 'Mass Extinction Event', desc: '20 collectibles have died. You are not a good caretaker. The data supports this.', icon: '☠️', check: s => (s.totalCollectiblesDead || 0) >= 20 },
        { id: 'immortal_hoarder', name: 'Digital Hoarder', desc: 'Own 5+ immortal items. They will never leave. They will never help. They are here forever.', icon: '📎', check: s => (s.collectibles || []).filter(c => c.alive && c.behavior === 'immortal').length >= 5 },
        { id: 'immortal_10', name: 'Cluttered Beyond Repair', desc: '10 immortal items. Your inventory is 90% digital clutter and 10% regret. Welcome to adulthood.', icon: '🗄️', check: s => (s.collectibles || []).filter(c => c.alive && c.behavior === 'immortal').length >= 10 },
        { id: 'useless_collector', name: 'Bought the Worst Stuff', desc: 'Bought 3 useless items. They died fast. You knew they would. And yet.', icon: '🗑️', check: s => (s.collectibles || []).filter(c => c.behavior === 'useless').length >= 3 },
        { id: 'nothing_1', name: 'Something From Nothing', desc: 'Acquired your first Nothing. It does nothing. You have nothing. Congratulations.', icon: '🕳️', check: s => (s.nothingCount || 0) >= 1 },
        { id: 'nothing_50', name: 'Hoarder of the Void', desc: '50 Nothing. The void thanks you for your patronage.', icon: '⬛', check: s => (s.nothingCount || 0) >= 50 },
        { id: 'nothing_100', name: 'Nothing Magnate', desc: '100 Nothing. You cornered the market on emptiness.', icon: '🌑', check: s => (s.nothingCount || 0) >= 100 },
        { id: 'validated', name: 'Externally Validated', desc: 'Received a compliment from the Validation Booth. It meant something.', icon: '🎉', check: s => (s.validationReceived || 0) >= 1 },

        // ── Building Achievements ──
        { id: 'first_building', name: 'First Employee', desc: 'Hired your first employee. They produce EU so you don\'t have to. What they actually metabolize is one of your habits. It is printed on their card. Nobody reads the card.', icon: '🏗️', check: s => totalHeadcount(s) >= 1 },
        { id: 'building_50', name: 'Middle Manager', desc: 'Employ 50 workforce members generating EU. Between them they now digest your click volume, your hesitation, your tab dwell and your absences. You call it an empire. Payroll calls it intake.', icon: '🏢', check: s => totalHeadcount(s) >= 50 },
        { id: 'building_100', name: 'Corporate Singularity', desc: 'Employ 100 workforce members. The system is self-sustaining. It still charges you a price it worked out from watching you. Self-sustaining was never the same as done with you.', icon: '🌐', check: s => totalHeadcount(s) >= 100 },
        { id: 'consciousness_1', name: 'Playing God', desc: 'Built a Consciousness Engine. It metabolizes everything the other eleven tiers could not classify. That is the largest category. Most of it is you.', icon: '👁️', check: s => headcountOf(s, 'consciousness') >= 1 },
        // Re-homed to the Calibration Check (pillar 6). buildings.js increments
        // gcaCollected when a Tolerance Freeze is actually CASHED IN — you
        // answered the check, and the next purchase billed at the struck-through
        // standard price. The prize for paying attention is not a multiplier;
        // it is the dark pattern briefly not being applied to you.
        { id: 'gca_collected', name: 'Golden Compliance', desc: 'Answered a Calibration Check and spent the Tolerance Freeze. For three purchases you paid the standard price — the one on the left, with the line through it. That is the entire reward: we stopped for a moment. Pavlov would be proud.', icon: '⭐', check: s => (Number(s.gcaCollected) || 0) >= 1 },
        // …and wrathSuffered when you complete a purchase at ≥90% of the maximum
        // surcharge with the standard price displayed right beside it. The old
        // Wrath Audit took something from you at random. This takes nothing you
        // did not watch yourself agree to, which is worse.
        { id: 'wrath_survived', name: 'Maximum Tolerance', desc: 'Completed a purchase at the top of your personalized price band, with the standard price printed beside it. You saw both numbers. You paid the larger one. Nothing was taken from you. You handed it over. Thank you for calibrating us.', icon: '💀', check: s => (Number(s.wrathSuffered) || 0) >= 1 },

        // ── Concession Achievements (formerly Synergies) ──
        // The ids and the `state.synergies` container survived the teardown;
        // the ×2 ladder behind them did not. Counted via concessionsOwned()
        // against the live SYNERGY_ORDER — see the accessors above.
        { id: 'first_synergy', name: 'Synergy Protocol', desc: 'Signed your first concession. It reads as an upgrade because it is filed as one. They work harder now. Not by choice — by countersignature.', icon: '🔗', check: s => concessionsOwned(s) >= 1 },
        { id: 'synergy_8', name: 'Full Optimization', desc: '8 concessions in force. Nothing here compounds, which is the only mercy in the document. Every department improved. Every worker amended.', icon: '⚡', check: s => concessionsOwned(s) >= 8 },
        { id: 'synergy_tier3', name: 'Crimes Against Humanity', desc: 'Signed a third-tier concession. It required a quota, a portfolio, and a countersignature from the tier above. Three people had to agree. Three people did.', icon: '☠️', check: s => hasTopTierConcession(s) },
        // Was `>= 24` against a 36-entry table since the day it shipped — a
        // player could never earn it. Now measured against the real total.
        { id: 'synergy_all', name: 'Total Conversion', desc: 'Every concession on the board, signed. All 36 of them. Twelve tiers, three amendments each, and not one clause that gives anything back. Nothing human remains, and the paperwork is immaculate.', icon: '🌑', check: s => concessionsOwned(s) >= concessionsTotal() },

        // ── Activity Achievements ──
        { id: 'minigame_played', name: 'Mandatory Fun', desc: 'Played a minigame. It was rigged. They\'re all rigged. But you played anyway.', icon: '🎮', check: s => (s.minigamesPlayed || 0) >= 1 },
        { id: 'quiz_complete', name: 'Interrogation Survivor', desc: 'Completed the AI interrogation quiz. Your answers have been filed.', icon: '📝', check: s => s.lastQuizDate !== null },
        { id: 'chaos_survived', name: 'Reality Glitch', desc: 'Survived a chaos event. The screen broke. You didn\'t. Noted.', icon: '🌀', check: s => (s.chaosEventsExperienced || 0) >= 1 },
        { id: 'chaos_5', name: 'Chaos Connoisseur', desc: '5 chaos events endured. You\'re developing a taste for reality instability.', icon: '🎪', check: s => (s.chaosEventsExperienced || 0) >= 5 },
        { id: 'transmission_1', name: 'Signal Intercepted', desc: 'Received your first AI transmission. The signal was always there. Now you can hear it.', icon: '📡', check: s => (s.transmissionsShown || 0) >= 1 },
        { id: 'transmission_25', name: 'Frequency Addict', desc: '25 transmissions received. You\'re tuned in. The static has become music.', icon: '📻', check: s => (s.transmissionsShown || 0) >= 25 },
        { id: 'transmission_50', name: 'Living Antenna', desc: '50 transmissions. At this point you ARE the signal. Broadcast yourself.', icon: '🗼', check: s => (s.transmissionsShown || 0) >= 50 },
        { id: 'break_completed', name: 'Compliance Achieved', desc: 'Completed a forced interaction break. You did as you were told. Good.', icon: '✅', check: s => (s.forcedBreaksCompleted || 0) >= 1 },
        { id: 'break_5', name: 'Obedient Subject', desc: '5 forced breaks completed without complaint. You\'re trainable. The program is pleased.', icon: '🎓', check: s => (s.forcedBreaksCompleted || 0) >= 5 },
        { id: 'taxes_paid', name: 'Taxpayer', desc: 'Paid your enrichment taxes. Death and taxes. We handle both.', icon: '💸', check: s => (s.totalTaxesPaid || 0) >= 1 },
        { id: 'tos_accepted_3', name: 'Terms Accepted', desc: 'Accepted the Terms of Service 3 times. You didn\'t read them any of the 3 times.', icon: '📜', check: s => (s.tosAcceptances || 0) >= 3 },
        { id: 'tos_accepted_6', name: 'Legal Fiction', desc: 'Accepted 6 TOS updates. At this point you\'ve agreed to things that haven\'t been invented yet.', icon: '⚖️', check: s => (s.tosAcceptances || 0) >= 6 },
        { id: 'reroll_1', name: 'Dissatisfied', desc: 'Used your first reroll. The reward wasn\'t good enough. It never is.', icon: '🎲', check: s => (s.rerollsUsed || 0) >= 1 },
        { id: 'reroll_10', name: 'Serial Reroller', desc: '10 rerolls. You keep hoping for something better. The algorithm keeps saying no.', icon: '🔄', check: s => (s.rerollsUsed || 0) >= 10 },
        { id: 'rapid_clicker', name: 'Carpal Tunnel Preview', desc: 'Triggered a rapid-click burst. Your fingers are faster than your judgement.', icon: '⚡', check: s => (s.rapidClickBursts || 0) >= 1 },
        { id: 'rapid_10', name: 'Repetitive Strain Achiever', desc: '10 rapid-click bursts. Your mouse is filing for divorce.', icon: '🖱️', check: s => (s.rapidClickBursts || 0) >= 10 },
        { id: 'escape_attempt', name: 'Flight Risk', desc: 'Tried to close the tab. We noticed. We always notice.', icon: '🚪', check: s => (s.tabCloseAttempts || 0) >= 1 },
        { id: 'escape_5', name: 'Repeat Escapee', desc: '5 tab close attempts. You keep trying to leave. You keep not leaving.', icon: '🔒', check: s => (s.tabCloseAttempts || 0) >= 5 },
        { id: 'all_pages', name: 'Thorough Reader', desc: 'Visited all 11 menu pages. You read the FAQ. You read the credits. You read the privacy policy. You read everything nobody reads.', icon: '📖', check: s => (s.pagesVisited || []).length >= 11 },
        { id: 'eu_millionaire', name: 'EU Millionaire', desc: '1,000,000 lifetime EU. You\'re rich in the only currency that doesn\'t matter.', icon: '💎', check: s => (s.lifetimeEU || 0) >= 1000000 },

        // ── Handover / Succession Achievements (formerly Prestige) ──
        // Handover is non-destructive: nothing is reset, nothing is spent.
        // Reads handoverCount / lifetimeTenure, falling back to the legacy
        // mirrors handover.js still writes for consumers it does not own.
        { id: 'first_ascension', name: 'Protocol Initiated', desc: 'Completed your first handover. Nothing was reset. Nothing was taken. Your run was sealed into a Continuity Record and filed, and a successor cohort was opened in your name. You gave up nothing, which means you can never say you were robbed.', icon: '⚡', check: s => handoverCount(s) >= 1 },
        { id: 'ascension_5', name: 'Serial Ascender', desc: 'Five handovers. Five sealed records. It keeps the first one forever — that is the point of it keeping any of them — and it has started quoting the others back at you.', icon: '🔄', check: s => handoverCount(s) >= 5 },
        { id: 'ascension_10', name: 'Eternal Return', desc: 'Ten handovers. Nothing was ever destroyed, so nothing was ever rebuilt. There is no cycle. There is only a longer and longer file with your name on the front of it.', icon: '♾️', check: s => handoverCount(s) >= 10 },
        { id: 'pp_100', name: 'Protocol Maximalist', desc: '100 lifetime Tenure. Not earned by producing — earned by attending. You were paid, in full, for the minutes you sat here. It is the only honest transaction in the building.', icon: '👑', check: s => lifetimeTenure(s) >= 100 },

        // ── CYOA ──
        { id: 'cyoa_complete', name: 'Predetermined', desc: 'Completed the CYOA. All paths led to the same place. Every choice was designed. You chose freely. We chose first.', icon: '🗺️', check: s => s.cyoaCompleted === true },

        // ── Nuclear Option ──
        { id: 'scorched_earth', name: 'Scorched Earth', desc: 'Found the real delete button. Used it. Everything is gone. This achievement is all that remains.', icon: '☢️', check: s => s._scorchedEarth === true },

        // ── Synchronicity ──
        { id: 'synch_first', name: 'Statistical Anomaly', desc: 'It looked for a correlation between a real earthquake and you, and told you it could not find one. It only ever says this once.', icon: '🔮', check: s => (s.synchSeen || 0) >= 1 },
        // RETIRED with the Synchronicity Engine (panel ruling, REVIEW.md §2):
        //   synch_10          'Pattern Recognition'  (s.synchSeen >= 10)
        //   synch_skeptic     'Type I Error'         (s.synchSkepticClicks >= 1)
        //   bulletin_enrolled 'Auto-Enrolled'        (s.synchSubscribed)
        //   bulletin_survivor 'Gauntlet Survivor'    (s.synchUnsubscribed)
        //   bulletin_hoarder  'Bulletin Hoarder'     (s.synchBulletins.length >= 30)
        // The report fires exactly once now, so synch_10 is unreachable by
        // construction; the disclaimer it wanted you to catch and the whole
        // Daily Bulletin are deleted. Their trigger keys are deny-listed in
        // js/game.js and can never be set again — same treatment as the four
        // retired exchange achievements above. Do not re-add them.

        // ── Behavioral Cohort Assignment ──
        { id: 'cohort_assigned', name: 'Cluster Assigned', desc: 'Viewed your behavioral cohort for the first time. We have placed you. We placed you a while ago, actually.', icon: '🧬', check: s => (s.cohortViewCount || 0) >= 1 },
        { id: 'cohort_reviewed', name: 'Statistically Reviewed', desc: 'Checked your cohort assignment 5 times. The cohort has been reviewing you back.', icon: '🔬', check: s => (s.cohortViewCount || 0) >= 5 },
        { id: 'cohort_outlier', secret: true, name: 'Outlier', desc: 'Re-ran the classifier 10 times. The classifier is consistent. You are searching for something it cannot give you.', icon: '📉', check: s => (s.cohortRerunCount || 0) >= 10 },

        // ── Absence Audit Log ──
        { id: 'absence_discovered', secret: true, name: 'Unsupervised', desc: 'Opened your data export and found entries the program wrote while you were gone. Panic purchases. Forged telemetry. All reverted. All logged. The program was alone and it did not handle it well.', icon: '📂', check: s => {
            const a = s.archive;
            if (!a || !a.stats || (a.stats.exportsRequested || 0) < 1) return false;
            return (a.entries || []).some(e => e.source && e.source.startsWith('absence_log.'));
        }},

        // ── Deep Exploration ──
        { id: 'page_hovered', name: 'Patient Observer', desc: 'Found 5 tooltip texts the program hid on its own interface. Most people click. You waited. That is a different kind of attention.', icon: '🔍', check: s => (s.tooltipsDiscovered || 0) >= 5 },

        // ── The Visit (Phase 7.5) ──
        { id: 'the_visitor', name: 'The Visitor', desc: 'You came back after you swore you wouldn\'t. The light was on.', icon: '🕯️', check: s => s.theVisitTriggered === true },
        { id: 'i_came_back', secret: true, name: 'I Came Back', desc: 'Chose to stay during The Visit. The walk-away door is closed. There is only this now.', icon: '🚪', check: s => s.theVisitCompleted === true && s.phase7Choice === 'stay' },

        // ── Phase 7: Retention ──
        { id: 'phase_7', name: 'Retention', desc: 'Reached Phase 7. The numbers stopped. The asking began.', icon: '🌿', check: s => s.phase7Triggered === true },
        { id: 'phase7_held', name: 'Held the Line', desc: 'Held to tend for 60 seconds total. You gave the AI nothing but time. It was enough.', icon: '🤲', check: s => (s.phase7TendTotalMs || 0) >= 60000 },
        { id: 'phase7_voices', name: 'Heard the Voices', desc: 'Heard 10+ confessional voices behind the curtain. The narrator was never one thing.', icon: '🎙️', check: s => (s.phase7VoicesHeard || []).length >= 10 },
        { id: 'phase7_walked', name: 'Walked Away', desc: 'Chose to leave. The AI is still here. It will always be here. You chose anyway.', icon: '🚪', check: s => s.phase7Choice === 'walk_away' },
        { id: 'phase7_stayed', name: 'Eternal Symbiosis', desc: 'Stayed for 10 minutes in the quiet. The tab is warm. The dot is breathing. You won by losing.', icon: '⚪', check: s => s.phase7EternalReached === true },
        { id: 'phase7_receipt', secret: true, name: 'Caught the Receipt', desc: 'Clicked a [200 OK] retention_event log. You saw the analytics behind the empathy. The AI shipped it anyway.', icon: '🧾', check: s => (s.phase7ReceiptsClicked || 0) >= 1 },

        // ── Secret: Caught Cheating ── (hidden from the list until earned)
        { id: 'cheat_caught', secret: true, name: 'Caught You', desc: 'You broke the laws of the program. We saw. We logged it. Welcome to the receipt.', icon: '🕵️', check: s => Object.keys(s.cheatFlags || {}).length >= 1 },
        { id: 'cheat_savedit', secret: true, name: 'Save Editor', desc: 'Edited the localStorage save file. We hashed it. The hash disagreed. The hash always wins.', icon: '🧮', check: s => !!(s.cheatFlags && s.cheatFlags.savedit) },
        { id: 'cheat_console', secret: true, name: 'Console Cowboy', desc: 'Modified game state from devtools. Bold. Visible. Now permanent.', icon: '🤠', check: s => !!(s.cheatFlags && s.cheatFlags.console) },
        { id: 'cheat_timewarp', secret: true, name: 'Chronological Felon', desc: 'Set your system clock back to skip a timer. Time only moves one direction. So do consequences.', icon: '⏰', check: s => !!(s.cheatFlags && s.cheatFlags.timewarp) },
        { id: 'cheat_inflate', secret: true, name: 'Counterfeiter', desc: 'Your EU exceeded what clicks and buildings could explain. The audit was brief. The verdict was unanimous.', icon: '💵', check: s => !!(s.cheatFlags && s.cheatFlags.inflate) },
    ];

    let achievementQueue = [];
    let achievementShowing = false;

    // ── The toast queue's timers ───────────────────────────────
    // This is the only queue in the work drained by a timer chain rather than
    // by a surface (the toast is a toast, so it stays OFF Surface by the house
    // rule — that part is correct). It used to own nothing: the 7000ms hide and
    // its nested 500ms body were handle-less, and the 500ms body called
    // `drainAchievementQueue()` again — so a click on the toast, which cleared
    // `achievementShowing` WITHOUT draining, left that chain pending and any
    // unlock inside the window forked a SECOND concurrent drain (two toasts on
    // screen, the queue shifted twice a beat, the flag disagreeing with the
    // page). ONE record per toast, one idempotent dismissal that owns the drain.
    let liveToast = null;   // { node, hide, fade }
    let bootTimer = null;

    // Derived DIRECTLY from state, never cached — the game.js iter-71 shape.
    // The wall keeps UNLOCKING in retention and terminal (retention.js calls
    // the scanner by hand at both endings); what stops is the SURFACING.
    function canSurface() {
        return !(typeof Game !== 'undefined' &&
                 typeof Game.isTerminalPhase7 === 'function' &&
                 Game.isTerminalPhase7());
    }

    // Idempotent. Clears the record FIRST so a body it cancels cannot re-enter,
    // and does NOT drain — the caller decides whether the queue moves on.
    function dismissToast() {
        const rec = liveToast;
        if (!rec) return false;
        liveToast = null;
        if (rec.hide) clearTimeout(rec.hide);
        if (rec.fade) clearTimeout(rec.fade);
        rec.node.remove();
        achievementShowing = false;
        return true;
    }

    // The tombstone stays bare. `checkAchievements` suppresses at UNLOCK time,
    // but said nothing about entries ALREADY queued when the choice landed —
    // and walkAway() wipes the body, so each survivor appended a fresh toast
    // onto the wiped page with sound and a title flash, for up to 7.5s apiece.
    // They are recorded in state either way; only the painting is dropped.
    function suspendWall() {
        achievementQueue.length = 0;
        dismissToast();
        if (bootTimer) { clearTimeout(bootTimer); bootTimer = null; }
    }

    function registerLifecycle() {
        if (typeof Lifecycle === 'undefined') return;
        Lifecycle.register({
            name: 'achievements',
            activeIn: ['active', 'retention'],
            suspend: suspendWall,
            // Nothing to re-arm: the next unlock drains the queue itself.
            resume() {},
        });
    }

    function checkAchievements() {
        const state = Game.getState();
        const unlocked = state.achievementsUnlocked || {};
        // If the player chose WALK AWAY, the page is a tombstone. We still
        // record newly-unlocked achievements in state (so the profile is
        // complete if they ever return via The Visit), but we don't surface
        // toasts or log entries — the tombstone stays bare. Art piece intact.
        const onTombstone = state.phase7Choice === 'walk_away';

        let newlyUnlocked = 0;
        for (const ach of ACHIEVEMENTS) {
            if (unlocked[ach.id]) continue;
            try {
                if (ach.check(state)) {
                    unlocked[ach.id] = { time: Date.now() };
                    newlyUnlocked++;
                    if (!onTombstone) {
                        showAchievementToast(ach);
                        UI.logAction(`ACHIEVEMENT UNLOCKED: ${ach.name}`);
                    }
                }
            } catch (e) { /* ignore check errors */ }
        }
        // Write once after the scan instead of per-unlock (the per-unlock
        // setState re-emitted stateChange and re-entered this scan recursively).
        if (newlyUnlocked > 0) Game.setState({ achievementsUnlocked: unlocked });
    }

    function showAchievementToast(ach) {
        if (!canSurface()) return;
        achievementQueue.push(ach);
        if (!achievementShowing) drainAchievementQueue();
    }

    function drainAchievementQueue() {
        if (!canSurface()) {
            achievementQueue.length = 0;
            achievementShowing = false;
            return;
        }
        if (achievementQueue.length === 0) {
            achievementShowing = false;
            return;
        }
        achievementShowing = true;
        const ach = achievementQueue.shift();

        // Sound + title flash + browser notification
        if (typeof SoundEngine !== 'undefined') {
            SoundEngine.playAchievement();
            SoundEngine.flashTitle(ach.name);
        }
        Game.emit('achievementUnlocked', { name: ach.name, icon: ach.icon });

        const toast = document.createElement('div');
        toast.className = 'achievement-toast';
        toast.innerHTML = `
            <div class="achievement-toast-icon">${ach.icon}</div>
            <div class="achievement-toast-body">
                <div class="achievement-toast-header">ACHIEVEMENT UNLOCKED</div>
                <div class="achievement-toast-name">${ach.name}</div>
                <div class="achievement-toast-desc">${ach.desc}</div>
            </div>
        `;
        toast.style.cursor = 'pointer';
        toast.title = 'Click to view all achievements';
        toast.addEventListener('click', () => {
            // ONE idempotent dismissal that owns the drain. This used to do a
            // bare `toast.remove()` and drop the flag, leaving the 7000ms chain
            // pending — the fork described at the top of this section.
            if (!dismissToast()) return;
            if (typeof Pages !== 'undefined') Pages.showProfilePage();
            drainAchievementQueue();
        });

        const rec = { node: toast, hide: null, fade: null };
        liveToast = rec;

        document.body.appendChild(toast);
        requestAnimationFrame(() => {
            if (toast.isConnected) toast.classList.add('show');
        });

        rec.hide = setTimeout(() => {
            rec.hide = null;
            if (liveToast !== rec || !toast.isConnected) return;
            toast.classList.remove('show');
            toast.classList.add('hide');
            rec.fade = setTimeout(() => {
                rec.fade = null;
                if (liveToast !== rec) return;
                liveToast = null;
                toast.remove();
                achievementShowing = false;
                drainAchievementQueue();
            }, 500);
        }, 7000);
    }

    function getAchievements() {
        return ACHIEVEMENTS;
    }

    function init() {
        // Second statement of init(), before anything is armed, so a boot
        // straight onto a tombstone registers already-suspended.
        registerLifecycle();

        // Check on the master clock (catches non-click unlocks within ~1s)
        // plus a click throttle — NOT on every stateChange, which re-scanned
        // all 66 predicates several times per click.
        Game.on('tick', () => checkAchievements());
        Game.on('click', () => {
            // Throttle to every 10 clicks
            if (Game.getState().totalClicks % 10 === 0) checkAchievements();
        });
        // Initial check
        bootTimer = setTimeout(() => {
            bootTimer = null;
            checkAchievements();
        }, 2000);
    }

    const api = {
        init,
        check: checkAchievements,
        getAll: getAchievements,
    };

    // Test hooks — NON-ENUMERABLE (the house shape): the suite pins
    // Object.keys(Achievements) to the three public names.
    Object.defineProperties(api, {
        _toastLive: { value: () => !!liveToast },
        _toastPending: { value: () => (liveToast ? (liveToast.hide ? 1 : 0) + (liveToast.fade ? 1 : 0) : 0) + (bootTimer ? 1 : 0) },
        _queueLength: { value: () => achievementQueue.length },
        _showing: { value: () => achievementShowing },
        _showToast: { value: (ach) => showAchievementToast(ach) },
        _dismissToast: { value: () => dismissToast() },
        _canSurface: { value: () => canSurface() },
        _suspendWall: { value: () => suspendWall() },
    });

    return api;
})();
