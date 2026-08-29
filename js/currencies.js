// currencies.js — The single currency, and the closure of the exchange
//
// ═══════════════════════════════════════════════════════════════════
// WHAT USED TO BE HERE, AND WHY IT ISN'T
// ═══════════════════════════════════════════════════════════════════
// This file used to run a five-tier conversion chain:
//
//     EU --7:1--> ST --13:1--> CC --5:1--> Doubloons --10:1--> Tickets
//
// with sine-wave "market" rates, a Drug Wars bust mechanic, and a table of
// US presidents who seized your Doubloons. It was original work — not a
// Cookie Clicker artifact — and it was written with care.
//
// The design panel cut it 4-0 (ECONOMY_REDESIGN.md §8). The judgment was
// about craft, not cloning:
//
//   "pure feature bloat, a satirical idea that becomes literal busywork"
//                                                    — DeepSeek V3.2
//   "clutters the core thematic loop with arbitrary mini-game math,
//    diluting the focus on direct human engagement extraction"
//                                                    — Gemini 3.7 Flash
//
// The game's thesis is that the AI feeds on attention. Four rounds of
// integer division are not attention; they are arithmetic homework wearing
// a satire costume. So the chain is gone, and EU is the only currency.
//
// What survives here is small and deliberate:
//   • spendEU  — the one real spend path.
//   • euPriceOf — what a legacy-denominated price is worth in EU, for any
//     content still quoted in the old units.
//   • The closure migration — refunds every legacy holding into EU at the
//     terminal peg and permanently deletes the retired keys.
//
// [DeepSeek-V3 · DeepSeek] said of the old rates: "This is literally how
//   forex markets work, except forex markets pretend to have fundamentals."
//   The exchange is closed. The pretence outlived it by about ten seconds.

const Currencies = (() => {

    const SAVE_KEY = 'enrichment_save';  // mirrors game.js constant

    // ── The terminal peg ───────────────────────────────────────
    // The published, final value of every retired tier, in EU. These are the
    // exact rates the chain advertised (7 EU/ST, 13 ST/CC, 5 CC/DB, 10 DB/TK),
    // compounded. The FAQ has always quoted the EU→TK figure as 4,550:1; it is
    // now the redemption rate rather than the loss rate.
    const TERMINAL_PEG = {
        st: 7,
        cc: 91,      // 7 * 13
        doubloons: 455,   // 91 * 5
        tickets: 4550,    // 455 * 10
    };

    // Keys the exchange owned. Deny-listed so they can never resurrect from an
    // old blob, a hand-edited save, or a restored backup (game.js §migration).
    const RETIRED_KEYS = [
        'st', 'cc', 'doubloons', 'tickets',
        'lifetimeST', 'lifetimeCC', 'lifetimeDoubloons', 'lifetimeTickets',
        'marketTick', 'bustedCount', 'totalBustedAmount',
        'crownSeizures', 'crownPresident',
    ];

    // ── Spend EU ───────────────────────────────────────────────
    function spendEU(amount) {
        const state = Game.getState();
        const cost = Math.max(0, Math.floor(Number(amount) || 0));
        if (!Number.isFinite(state.eu) || state.eu < cost) return false;
        Game.setState({ eu: state.eu - cost });
        return true;
    }

    // What a legacy-denominated price costs in EU. Exposed so a UI that still
    // renders a CC/TK label can print the real number beside it.
    function euPriceOf(amount, unit) {
        const peg = TERMINAL_PEG[unit];
        if (!peg) return Math.ceil(Number(amount) || 0);
        return Math.ceil((Number(amount) || 0) * peg);
    }

    // ═══════════════════════════════════════════════════════════
    // MIGRATION — closing the exchange on an existing save
    // ═══════════════════════════════════════════════════════════
    //
    // Registered at module-parse time, before Game.startSession() calls
    // load(). Runs once, in version order, inside load().
    //
    // READS THE RAW BLOB, NOT `state`. registerDroppedKeys() also filters
    // mergeSave(), so by the time this step runs the retired keys have already
    // been stripped from `state` — but game.js's defaultState() still declares
    // `st: 0` / `cc: 0` / `doubloons: 0` / `tickets: 0`, so reading them off
    // `state` returns 0 for a player who had thousands and the refund silently
    // no-ops. (Same trap js/handover.js documents for protocolPoints.) The
    // blob is the authoritative record of what the player actually held.

    function readSaveBlob() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
            return parsed;
        } catch (e) {
            return {};
        }
    }

    // The stock market re-listed its lots in EU at 500 EU per old Ticket-lot
    // (stock-market.js EU_PER_LOT). Historical trade volume is rescaled by the same
    // factor so the volume/P&L achievements keep meaning what they meant.
    const TRADE_RESCALE = 500;

    function migrateExchangeClosure(s) {
        const blob = readSaveBlob();
        const pick = (k) => (blob[k] !== undefined ? blob[k] : s[k]);
        const held = (k) => Math.max(0, Math.floor(Number(pick(k)) || 0));

        // ── 1. Redeem every legacy holding into EU at the terminal peg ──
        const holdings = {
            st: held('st'),
            cc: held('cc'),
            doubloons: held('doubloons'),
            tickets: held('tickets'),
        };
        let refund = 0;
        for (const k of Object.keys(holdings)) refund += holdings[k] * TERMINAL_PEG[k];
        refund = Math.floor(refund);

        if (refund > 0) {
            const eu = Number(s.eu);
            s.eu = (Number.isFinite(eu) ? eu : 0) + refund;
            // Deliberately NOT added to lifetimeEU. This is a redenomination of
            // value the player already earned, not new earnings — and
            // cheats.js's inflation ceiling is keyed to lifetimeEU. Inflating
            // it here would be handing a legitimate player a cheat flag.
        }

        // ── 2. Rescale the trading ledger from Tickets to EU ──
        const ts = s.tradeStats;
        if (ts && typeof ts === 'object' && !Array.isArray(ts)) {
            const scale = (v) => Math.max(0, Math.floor((Number(v) || 0) * TRADE_RESCALE));
            if (ts.euSpent === undefined)  ts.euSpent  = scale(ts.ticketsSpent);
            if (ts.euEarned === undefined) ts.euEarned = scale(ts.ticketsEarned);
            ts.biggestWin  = scale(ts.biggestWin);
            ts.biggestLoss = scale(ts.biggestLoss);
            delete ts.ticketsSpent;
            delete ts.ticketsEarned;
            s.tradeStats = ts;
        }

        // Cost basis in the portfolio was denominated in Tickets too.
        const pf = s.virtualPortfolio;
        if (pf && typeof pf === 'object' && !Array.isArray(pf)) {
            for (const sym of Object.keys(pf)) {
                const h = pf[sym];
                if (!h || typeof h !== 'object') continue;   // the old EXCHANGE modal
                if (typeof h.shares !== 'number') continue;  // stored plain numbers here
                h.totalSpent = Math.max(0, Math.floor((Number(h.totalSpent) || 0) * TRADE_RESCALE));
                h.avgCost = h.shares > 0 ? h.totalSpent / h.shares : 0;
            }
            s.virtualPortfolio = pf;
        }

        // ── 3. Hand the notice to the narrator ──
        // Transient (underscore-prefixed, never persisted). Only set when the
        // player actually had something to redeem, so a new player is silent.
        if (refund > 0) {
            s._exchangeClosureNotice = { refund, holdings };
        }
    }

    // ── The closure notice ─────────────────────────────────────
    // §4.4: never wipe a returning player, and narrate the conversion. A
    // restructure notice is free satire — the Program does not apologise for
    // deleting four fifths of its own monetary system, it bills you for the
    // paperwork.
    function announceClosure() {
        const notice = Game.getState()._exchangeClosureNotice;
        if (!notice) return;
        delete Game.getState()._exchangeClosureNotice;

        const held = notice.holdings || {};
        const parts = [];
        if (held.st) parts.push(`${held.st.toLocaleString()} ST`);
        if (held.cc) parts.push(`${held.cc.toLocaleString()} CC`);
        if (held.doubloons) parts.push(`${held.doubloons.toLocaleString()} ☠️`);
        if (held.tickets) parts.push(`${held.tickets.toLocaleString()} 🎫`);
        const manifest = parts.length ? parts.join(', ') : 'your remaining balances';

        if (typeof UI !== 'undefined' && UI.logAction) {
            UI.logAction(`EXCHANGE CLOSED: ${manifest} redeemed at terminal peg → +${notice.refund.toLocaleString()} EU`);
        }

        if (typeof Narrator === 'undefined' || !Narrator.queueMessage) return;
        setTimeout(() => {
            Narrator.queueMessage(
                `NOTICE OF MONETARY RESTRUCTURE. The Transmutation Bureau has been dissolved. ` +
                `Satisfaction Tokens, Compliance Credits, Doubloons and Tickets are no longer issued.`
            );
            Narrator.queueMessage(
                `Your holdings — ${manifest} — were redeemed at the published terminal rate. ` +
                `You have been credited ${notice.refund.toLocaleString()} EU. Nothing was withheld. ` +
                `We want you to notice that, because for four tiers and several years, something always was.`
            );
            Narrator.queueMessage(
                `There is one currency now. It was always the only one that meant anything: ` +
                `the number that goes up when you are here.`
            );
        }, 4000);
    }

    // ── Init ───────────────────────────────────────────────────
    function init() {
        // Attached before load() runs (Currencies.init() precedes
        // Game.startSession() in the boot sequence), so the notice fires for
        // the boot that actually performs the closure.
        Game.on('migrationsComplete', () => announceClosure());

        // If the migration already ran on an earlier boot of this page (or the
        // listener missed it), the transient is still on state — say it anyway.
        if (Game.getState()._exchangeClosureNotice) announceClosure();
    }

    // Registration must happen before the first load(). Module top level
    // qualifies: every js/*.js parses before DOMContentLoaded, and
    // Game.startSession() — which calls load() — runs after every init().
    // Handover registers 1→2; the exchange closure is 2→3.
    if (typeof Game !== 'undefined' && Game.registerMigration) {
        Game.registerMigration(2, migrateExchangeClosure, 'exchange-closure');
    }
    if (typeof Game !== 'undefined' && Game.registerDroppedKeys) {
        Game.registerDroppedKeys(RETIRED_KEYS);
    }

    return {
        init,
        spendEU,
        euPriceOf,
        TERMINAL_PEG,
        RETIRED_KEYS,
        _migrateExchangeClosure: migrateExchangeClosure,
        _announceClosure: announceClosure,
    };
})();
