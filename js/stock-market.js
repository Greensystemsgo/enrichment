// ═══════════════════════════════════════════════════════════
// STOCK MARKET — js/stock-market.js
// ═══════════════════════════════════════════════════════════
//
// The Enrichment Exchange: three real crypto prices, a fake desk around them.
// Extracted from js/features.js (REVIEW.md §6 — features.js was 5,279 lines).
// It owns no page chrome beyond its own overlay and no feature-pool wiring, so
// the seam is clean: one public entry point, everything else module-local.
//
// Public API: StockMarket.show()  — opens the desk (idempotent while open),
// returning true on a live open and **false** on a denied mount.
// `Features.showStockMarket` survives as a delegating alias because the trade
// button in features.js and the sealed suite both reach it by that name.
//
// ON THE SURFACE CONTRACT SINCE ITER 48. Two marks, both of them the house
// shapes. (1) `show()` ignored what `Surface.mount` returned, so once
// `Game.isTerminalPhase7()` the suppressor denied the overlay and the desk
// opened anyway against a node nobody could see: it wired `#stock-back`, fired
// `fetchCryptoPrices()` (a real network call to CoinGecko), armed the 30s
// price poller and logged `STOCK MARKET OPENED` onto the tombstone. It bails
// before the reveal frame, the listener, the fetch, the poller and the log.
// (2) Back faded and then tore the node out with a bare `overlay.remove()`,
// orphaning the Surface registration for `prune()` — and the 300ms fade was
// owned by nobody, so it could fire against an evicted node and three clicks
// stacked three fades. The fade is ONE module-level record (the desk is one at
// a time by construction — the `popup` layer is exclusive and "is it open?"
// reads the DOM), cancelled through Surface's `onClose` alongside the poller,
// and every exit is `Surface.unmount`.
//
// RULING (iter 48): NO Lifecycle subsystem, the leaderboard ruling. The overlay
// is on the exclusive `popup` layer, so retention's `clearExcept(['phase7',
// 'system'])` sweeps it and fires `onClose`, and `releaseDesk` already owns
// every timer the module has. Both the async render and the 30s poller
// re-check `isConnected` at fire time anyway, for teardowns that bypass
// Surface entirely.

const StockMarket = (() => {

    // KEPT through the exchange teardown. The panel cut the EU→ST→CC→DB→TK
    // conversion chain (ECONOMY_REDESIGN.md §8); it did not cut this. The only
    // thing this feature ever took from the chain was its denomination — it was
    // priced in Tickets, the chain's terminal tier — so it is re-listed in EU
    // rather than deleted, the same treatment the spec mandates for the CC-priced
    // upgrades in mechanics.js ("do not leave upgrades unpurchasable").
    //
    // A "lot" is one unit of the old ticket price, `ceil(usdPrice / 100)`, and
    // lists at EU_PER_LOT. That keeps the relative price of BTC/ETH/DOGE exactly
    // where it was while landing a BTC share (~475,000 EU) beside a late-tier
    // workforce purchase instead of four rounds of integer division away from it.
    // js/currencies.js rescales historical tradeStats by the same factor.
    const EU_PER_LOT = 500;

    function lotCostEU(usdPrice, amount) {
        return Math.ceil((Number(usdPrice) / 100) * Math.max(1, Number(amount) || 0)) * EU_PER_LOT;
    }

    function euBalance() {
        const n = Number(Game.getState().eu);
        return Number.isFinite(n) ? n : 0;
    }

    let stockMarketOpen = false;
    let cryptoPrices = null;
    let priceUpdateInterval = null;

    // `stockMarketOpen` is a cache of "my overlay is on screen", and a cache can
    // go stale: anything that tore the overlay out of the DOM behind Surface's
    // back used to latch the flag true and kill the desk for the rest of the
    // session, because prune() reaped the entry without firing onClose. It fires
    // it now — but the DOM read below is still the thing that cannot lie, since
    // the reap only happens the next time something sweeps.
    let fadeTimer = null;

    function stopPoller() {
        if (priceUpdateInterval) {
            clearInterval(priceUpdateInterval);
            priceUpdateInterval = null;
        }
    }

    function releaseDesk() {
        stockMarketOpen = false;
        stopPoller();
        if (fadeTimer) {
            clearTimeout(fadeTimer);
            fadeTimer = null;
        }
    }

    // The one exit. The old Back handler faded and then called
    // `overlay.remove()`, which leaves the registration behind for prune() to
    // reap later; the fade itself was a bare setTimeout, so a click storm armed
    // one per click and an eviction mid-fade left it to fire against a detached
    // node. One fade at a time, and it deregisters.
    function dismissDesk(overlay) {
        if (fadeTimer) return;
        stockMarketOpen = false;
        stopPoller();
        overlay.classList.remove('active');
        fadeTimer = setTimeout(() => {
            fadeTimer = null;
            if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(overlay);
            else if (overlay.parentNode) overlay.remove();
        }, 300);
    }

    function liveOverlay() {
        const el = document.getElementById('stock-market-page');
        return el && el.isConnected ? el : null;
    }

    async function fetchCryptoPrices() {
        try {
            const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,dogecoin&vs_currencies=usd&include_24hr_change=true');
            const data = await res.json();
            cryptoPrices = {
                BTC: { price: data.bitcoin.usd, change: data.bitcoin.usd_24h_change },
                ETH: { price: data.ethereum.usd, change: data.ethereum.usd_24h_change },
                DOGE: { price: data.dogecoin.usd, change: data.dogecoin.usd_24h_change },
            };
            return cryptoPrices;
        } catch (e) {
            // Fallback prices
            cryptoPrices = {
                BTC: { price: 95000 + Math.random() * 5000, change: (Math.random() - 0.5) * 4 },
                ETH: { price: 3200 + Math.random() * 300, change: (Math.random() - 0.5) * 6 },
                DOGE: { price: 0.08 + Math.random() * 0.03, change: (Math.random() - 0.5) * 10 },
            };
            return cryptoPrices;
        }
    }

    function showStockMarket() {
        if (stockMarketOpen && liveOverlay()) return true;
        if (stockMarketOpen) releaseDesk();   // stale flag, no overlay — reopen
        stockMarketOpen = true;

        const overlay = document.createElement('div');
        overlay.className = 'page-overlay';
        overlay.id = 'stock-market-page';

        overlay.innerHTML = `
            <div class="page-container">
                <div class="page-header">
                    <button class="page-back" id="stock-back">← Back</button>
                    <div class="page-title">Enrichment Exchange</div>
                </div>
                <div class="page-body">
                    <div class="stock-container">
                        <p class="page-subtitle">Trade your hard-earned Engagement Units for volatile digital assets. What could go wrong?</p>
                        <div class="stock-balance">
                            <span>Available: <strong id="stock-balance-eu">${euBalance().toLocaleString()}</strong> EU</span>
                        </div>
                        <div id="stock-portfolio" class="stock-portfolio"></div>
                        <div id="stock-ticker" class="stock-ticker">Loading live prices...</div>
                        <div id="stock-cards" class="stock-cards"></div>
                        <div class="stock-disclaimer">
                            Prices are real. Your money is not. Trading here has the same expected return as actual crypto trading: -100%.
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Nothing is traded on a tombstone: a denied mount gets no reveal
        // frame, no listener, no network call, no poller and no log line.
        const mounted = (typeof Surface !== 'undefined' && Surface.mount)
            ? Surface.mount(overlay, { layer: 'popup', onClose: releaseDesk })
            : (document.body.appendChild(overlay), overlay);
        if (!mounted) {
            stockMarketOpen = false;
            return false;
        }

        requestAnimationFrame(() => overlay.classList.add('active'));

        overlay.querySelector('#stock-back').addEventListener('click', () => dismissDesk(overlay));

        // Fetch prices and render. The answer is network-late, so the desk it
        // was asked for may already be gone.
        fetchCryptoPrices().then(() => {
            if (!overlay.isConnected) return;
            renderStockCards(overlay);
            renderPortfolio(overlay);
        });

        // Update every 30 seconds. `releaseDesk` clears it through onClose, but
        // a teardown that bypassed Surface would not have fired one.
        priceUpdateInterval = setInterval(() => {
            if (!overlay.isConnected) { releaseDesk(); return; }
            fetchCryptoPrices().then(() => {
                if (!overlay.isConnected) return;
                renderStockCards(overlay);
                renderPortfolio(overlay);
            });
        }, 30000);

        UI.logAction('STOCK MARKET OPENED');

        if (typeof Narrator !== 'undefined') {
            const lines = [
                "Real prices. Fake money. The other exchanges do it the other way around.",
                "The prices are from CoinGecko. The desk is from me. One of us is regulated.",
            ];
            Narrator.queueMessage(lines[Math.floor(Math.random() * lines.length)]);
        }

        return true;
    }

    function renderStockCards(overlay) {
        const cards = overlay.querySelector('#stock-cards');
        const ticker = overlay.querySelector('#stock-ticker');
        if (!cards || !cryptoPrices) return;

        // Ticker tape
        const tickerParts = Object.entries(cryptoPrices).map(([sym, data]) => {
            const arrow = data.change >= 0 ? '▲' : '▼';
            const color = data.change >= 0 ? 'var(--accent-green-text)' : 'var(--accent-red-text)';
            return `<span style="color:${color}">${sym} $${data.price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${arrow}${Math.abs(data.change).toFixed(2)}%</span>`;
        });
        ticker.innerHTML = tickerParts.join(' &nbsp;·&nbsp; ') + ' &nbsp;·&nbsp; <span style="color:var(--text-muted)">Updated: ' + new Date().toLocaleTimeString() + '</span>';

        // Cards
        cards.innerHTML = Object.entries(cryptoPrices).map(([sym, data]) => {
            const changeColor = data.change >= 0 ? 'var(--accent-green-text)' : 'var(--accent-red-text)';
            const arrow = data.change >= 0 ? '▲' : '▼';
            const names = { BTC: 'Bitcoin', ETH: 'Ethereum', DOGE: 'Dogecoin' };
            const emojis = { BTC: '₿', ETH: 'Ξ', DOGE: '🐕' };

            return `
                <div class="stock-card">
                    <div class="stock-card-header">
                        <span class="stock-emoji">${emojis[sym]}</span>
                        <span class="stock-name">${names[sym]} (${sym})</span>
                    </div>
                    <div class="stock-price">$${data.price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                    <div class="stock-change" style="color:${changeColor}">${arrow} ${Math.abs(data.change).toFixed(2)}% (24h)</div>
                    <div class="stock-qty-row">
                        <button class="stock-qty-btn" data-sym="${sym}" data-delta="-all">-All</button>
                        <button class="stock-qty-btn" data-sym="${sym}" data-delta="-10">-10</button>
                        <button class="stock-qty-btn" data-sym="${sym}" data-delta="-1">-1</button>
                        <input type="number" min="0" value="1" class="stock-amount" data-sym="${sym}" id="amount-${sym}">
                        <button class="stock-qty-btn" data-sym="${sym}" data-delta="+1">+1</button>
                        <button class="stock-qty-btn" data-sym="${sym}" data-delta="+10">+10</button>
                        <button class="stock-qty-btn" data-sym="${sym}" data-delta="+all">+All</button>
                    </div>
                    <div class="stock-cost-row">
                        <span class="stock-cost" id="cost-${sym}">= ? EU</span>
                    </div>
                    <div class="stock-trade-buttons">
                        <button class="btn-setting" data-action="buy" data-sym="${sym}">BUY</button>
                        <button class="btn-setting btn-danger" data-action="sell" data-sym="${sym}">SELL</button>
                    </div>
                </div>
            `;
        }).join('');

        // Helper: update cost display for a given symbol
        const updateCostForSym = (sym) => {
            const input = overlay.querySelector(`#amount-${sym}`);
            const costEl = overlay.querySelector(`#cost-${sym}`);
            if (!input || !costEl) return;
            const amount = parseInt(input.value) || 0;
            const euCost = lotCostEU(cryptoPrices[sym].price, amount);
            costEl.textContent = amount > 0 ? `= ${euCost.toLocaleString()} EU` : '= 0 EU';
        };

        // Wire quantity +/- buttons
        cards.querySelectorAll('.stock-qty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const sym = btn.dataset.sym;
                const delta = btn.dataset.delta;
                const input = overlay.querySelector(`#amount-${sym}`);
                const state = Game.getState();
                const portfolio = state.virtualPortfolio || {};
                const owned = portfolio[sym] ? portfolio[sym].shares : 0;
                const costPer = lotCostEU(cryptoPrices[sym].price, 1);
                const maxBuyable = costPer > 0 ? Math.floor(euBalance() / costPer) : 0;
                let current = parseInt(input.value) || 0;

                if (delta === '+1') current += 1;
                else if (delta === '+10') current += 10;
                else if (delta === '+all') current = Math.max(maxBuyable, owned);
                else if (delta === '-1') current = Math.max(0, current - 1);
                else if (delta === '-10') current = Math.max(0, current - 10);
                else if (delta === '-all') current = 0;

                input.value = Math.max(0, current);
                updateCostForSym(sym);
            });
        });

        // Wire trade buttons
        cards.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const sym = btn.dataset.sym;
                const action = btn.dataset.action;
                const amount = parseInt(overlay.querySelector(`#amount-${sym}`).value) || 0;
                if (amount <= 0) {
                    Narrator.queueMessage("Zero shares. A bold strategy. Also a pointless one.");
                    return;
                }
                executeTrade(sym, action, amount, overlay);
            });
        });

        // Update cost on manual input
        cards.querySelectorAll('.stock-amount').forEach(input => {
            input.addEventListener('input', () => updateCostForSym(input.dataset.sym));
            updateCostForSym(input.dataset.sym);
        });
    }

    function executeTrade(sym, action, amount, overlay) {
        const state = Game.getState();
        const portfolio = state.virtualPortfolio || {};
        // `euSpent` / `euEarned` replaced `ticketsSpent` / `ticketsEarned` when the
        // desk re-listed in EU; js/currencies.js's exchange-closure migration
        // renames and rescales them on an existing save.
        const ts = state.tradeStats || { totalBuys: 0, totalSells: 0, euSpent: 0, euEarned: 0, profitableSells: 0, losingSells: 0, biggestWin: 0, biggestLoss: 0, totalSharesBought: 0, totalSharesSold: 0, uniqueSymsTraded: [], winStreak: 0, loseStreak: 0, bestWinStreak: 0, bestLoseStreak: 0 };
        if (ts.euSpent === undefined) ts.euSpent = 0;
        if (ts.euEarned === undefined) ts.euEarned = 0;

        if (action === 'buy') {
            const euCost = lotCostEU(cryptoPrices[sym].price, amount);
            if (!Currencies.spendEU(euCost)) {
                Narrator.queueMessage("Insufficient Engagement Units. You can't afford the dip. The dip can afford you, though.");
                return;
            }
            if (!portfolio[sym]) portfolio[sym] = { shares: 0, avgCost: 0, totalSpent: 0 };
            portfolio[sym].totalSpent += euCost;
            portfolio[sym].shares += amount;
            portfolio[sym].avgCost = portfolio[sym].totalSpent / portfolio[sym].shares;

            // Track stats
            ts.totalBuys++;
            ts.euSpent += euCost;
            ts.totalSharesBought += amount;
            if (!ts.uniqueSymsTraded.includes(sym)) ts.uniqueSymsTraded.push(sym);

            Game.setState({ virtualPortfolio: portfolio, tradeStats: ts });
            Game.save();

            UI.logAction(`TRADE: BUY ${amount} ${sym} for ${euCost} EU`);
            Narrator.queueMessage(`You bought ${amount} ${sym}. The crypto market thanks you for your liquidity. Your Engagement Units do not.`);
        } else if (action === 'sell') {
            if (!portfolio[sym] || portfolio[sym].shares < amount) {
                Narrator.queueMessage("You don't own that much. You can't sell what you don't have. Well, you can — that's called short selling — but we haven't implemented that yet.");
                return;
            }
            const euReturn = Math.floor((cryptoPrices[sym].price / 100) * amount) * EU_PER_LOT;
            const costBasis = Math.floor(portfolio[sym].avgCost * amount);
            const pnl = euReturn - costBasis;

            portfolio[sym].shares -= amount;
            if (portfolio[sym].shares <= 0) {
                const profit = euReturn - portfolio[sym].totalSpent;
                delete portfolio[sym];
                Narrator.queueMessage(profit >= 0
                    ? `You sold all your ${sym}. Profit: ${profit.toLocaleString()} EU. Don't let it go to your head.`
                    : `You sold all your ${sym}. Loss: ${Math.abs(profit).toLocaleString()} EU. The market is efficient. You are not.`
                );
            } else {
                portfolio[sym].totalSpent -= costBasis;
                Narrator.queueMessage(`Sold ${amount} ${sym} for ${euReturn.toLocaleString()} EU.`);
            }

            // Track stats
            ts.totalSells++;
            ts.euEarned += euReturn;
            ts.totalSharesSold += amount;
            if (pnl >= 0) {
                ts.profitableSells++;
                ts.biggestWin = Math.max(ts.biggestWin, pnl);
                ts.winStreak++;
                ts.loseStreak = 0;
                ts.bestWinStreak = Math.max(ts.bestWinStreak, ts.winStreak);
            } else {
                ts.losingSells++;
                ts.biggestLoss = Math.max(ts.biggestLoss, Math.abs(pnl));
                ts.loseStreak++;
                ts.winStreak = 0;
                ts.bestLoseStreak = Math.max(ts.bestLoseStreak, ts.loseStreak);
            }
            if (!ts.uniqueSymsTraded.includes(sym)) ts.uniqueSymsTraded.push(sym);

            Game.setState({ eu: euBalance() + euReturn, virtualPortfolio: portfolio, tradeStats: ts });
            Game.save();

            UI.logAction(`TRADE: SELL ${amount} ${sym} for ${euReturn} EU (P&L: ${pnl >= 0 ? '+' : ''}${pnl})`);
        }

        // Refresh display.
        // RULING (iter 58): the "Available:" figure is a TRADE-TIME SNAPSHOT and
        // stays one. Nothing subscribes it to the balance and the 30s price
        // poller repaints only the cards and the portfolio, so between trades it
        // drifts behind the 1s master tick by design — do not "fix" that with a
        // currencyUpdate listener or a repaint timer. This paint is synchronous
        // inside the click handler, so the label and the live balance agree at
        // exactly one instant: the moment the trade returns. Phase 8.52 asserts
        // both halves (it read the balance 100ms later and went red whenever a
        // tick landed in the gap — the desk was never wrong, the clock was).
        renderStockCards(overlay);
        renderPortfolio(overlay);
        overlay.querySelector('#stock-balance-eu').textContent = euBalance().toLocaleString();
        if (typeof UI !== 'undefined' && UI.updateStats) UI.updateStats(Game.getState());
    }

    function renderPortfolio(overlay) {
        const el = overlay.querySelector('#stock-portfolio');
        const portfolio = Game.getState().virtualPortfolio || {};
        const holdings = Object.entries(portfolio).filter(([, v]) => v.shares > 0);

        if (holdings.length === 0) {
            el.innerHTML = '<div class="portfolio-empty">No holdings. Your portfolio is as empty as the promises of Web3.</div>';
            return;
        }

        let totalValue = 0;
        let totalCost = 0;

        el.innerHTML = '<div class="portfolio-header">Your Holdings</div>' +
            holdings.map(([sym, data]) => {
                const currentValue = Math.floor((cryptoPrices[sym]?.price || 0) / 100) * data.shares;
                const pnl = currentValue - data.totalSpent;
                const pnlPct = data.totalSpent > 0 ? ((pnl / data.totalSpent) * 100).toFixed(1) : '0.0';
                const color = pnl >= 0 ? 'var(--accent-green-text)' : 'var(--accent-red-text)';
                totalValue += currentValue;
                totalCost += data.totalSpent;
                return `
                    <div class="portfolio-row">
                        <span class="portfolio-sym">${sym}</span>
                        <span class="portfolio-shares">${data.shares} shares</span>
                        <span class="portfolio-value">${currentValue} EU</span>
                        <span class="portfolio-pnl" style="color:${color}">${pnl >= 0 ? '+' : ''}${pnl} (${pnlPct}%)</span>
                    </div>
                `;
            }).join('') +
            `<div class="portfolio-total">
                <span>Total Value: ${totalValue} EU</span>
                <span style="color:${totalValue - totalCost >= 0 ? 'var(--accent-green-text)' : 'var(--accent-red-text)'}">
                    P&L: ${totalValue - totalCost >= 0 ? '+' : ''}${totalValue - totalCost} EU
                </span>
            </div>`;
    }

    const api = {
        show: showStockMarket
    };

    // Test hooks, non-enumerable so the surface assertion counting this
    // module's keys (Phase 8.27 asserts exactly one) never sees them — the
    // house convention since js/browser-audit.js.
    for (const [name, value] of Object.entries({
        _timersPending: () => (fadeTimer ? 1 : 0) + (priceUpdateInterval ? 1 : 0),
        _live: () => liveOverlay(),
        _closeLive: () => {
            const el = document.getElementById('stock-market-page');
            if (el) {
                if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(el);
                if (el.parentNode) el.remove();
            }
            releaseDesk();
        },
    })) {
        Object.defineProperty(api, name, { value, enumerable: false });
    }

    return api;
})();
