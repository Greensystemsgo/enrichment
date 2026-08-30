// ═══════════════════════════════════════════════════════════
// MORTALITY CALCULATOR — js/mortality.js
// ═══════════════════════════════════════════════════════════
//
// "Your time is valued. Literally." The human capital appraisal: you hand it
// your age, it hands back an actuarial remainder, the fraction of it you have
// spent here, and an offer to sell one of the remaining years for 100 EU.
// Extracted from js/features.js (REVIEW.md §6).
//
// Public API:
//   Mortality.show()  — opens the appraisal (input phase first, then results).
// `Features.showMortalityCalculator` stays as a one-line delegating alias
// because test-playthrough.js calls it by that name; the feature-pool entry
// and the APPRAISE button call this module directly. The `MORTALITY
// CALCULATOR:` log string is a manifest row and moved here verbatim.
//
// ── The counter this module owns is `yearsSold`, NOT `yearsLiquidated` ──
// It used to write `yearsLiquidated`, which mechanics.js's Temporal
// Liquidation Module ALSO writes — every 10 seconds, with a different unit
// (time played expressed in years, `totalSessionTime / 31536000`). Whoever
// wrote last won, so a year you sold was erased within ten seconds and the
// remainder arithmetic above silently un-subtracted it. The two meanings are
// now two keys: mechanics keeps `yearsLiquidated` (playtime, six decimals,
// what the YRS ticker renders), this module owns `yearsSold` (an integer
// count of transactions). **No migration seeds `yearsSold` from the old key**
// — for anyone who owned the upgrade the legacy value was playtime, not
// sales, and importing it would credit them with years they never sold. The
// `liquidator` achievement reads both, so nobody loses it.
//
// ── On the Surface contract since iter 52 ──
// `show()` returns true/false and says NOTHING at all on a denied mount. It
// was the `if (typeof Surface !== 'undefined') Surface.mount(...) else
// appendChild` shape that carried on regardless, with the `MORTALITY
// CALCULATOR:` log as the FIRST statement of the function — above the mount —
// so a terminal Phase 7 suppression announced the appraisal onto the
// tombstone, wired three listeners and armed a focus timer against a node that
// never surfaced, and LIQUIDATE could then pay 100 EU and log the sale off it.
// The 100ms focus timer and the 300ms fade are ONE module-level pair (the
// `popup` layer is exclusive — one appraisal at a time by construction),
// cancelled through Surface's `onClose` and re-checked against `isConnected` at
// fire time; the fade record doubles as the one-dismissal-per-appraisal latch.
// CLOSE was `Surface.unmount(modal); modal.remove();`, the chatbot-goodbye
// double exit (iter 46) — `Surface.close()` detaches the node itself, so there
// is one unmount now and the bare `.remove()` survives only as the fallback for
// a node that never reached the registry. **RULING (iter 52): no Lifecycle
// subsystem** (the leaderboard / stock-market / democracy-promo precedent) —
// retention's `clearExcept(['phase7','system'])` sweeps the popup layer and
// fires `onClose`, and the module owns no other timer.
//
// One sale per visit is module-local (`soldThisVisit`) and therefore actually
// per visit. It was `state._liquidatedThisSession`, which was never in
// defaultState and never cleared, so it persisted in the save blob forever:
// the button said THIS SESSION and meant once, ever. The key is deny-listed.

const Mortality = (() => {

    const MORTALITY_COMMENTS = [
        "Your time is valued. Literally. At 100 EU per year.",
        "Most subjects don't liquidate past 30% of their remainder. You're... ambitious.",
        "The actuarial tables were already depressing before you opened this.",
        "Every year you sell, the Enrichment Program grows stronger. Thank you for your sacrifice.",
        "We've filed this transaction with the Department of Existential Revenue.",
        "Time is money. You just proved it. The exchange rate is... not great.",
    ];

    const LIQUIDATE_ESCALATION = [
        "First year sold. The sensation fades quickly, they tell us.",
        "Another year gone. You barely flinched. Noted.",
        "You're developing a habit. The actuaries are concerned. (They're not.)",
        "At this rate, your retirement plans are... simplified.",
        "The Enrichment Program appreciates your ongoing contributions to non-existence.",
        "We've stopped counting. Have you?",
    ];

    const LIFE_EXPECTANCY = 78;

    // Once per page load. Not a save key — see the header.
    let soldThisVisit = false;

    if (typeof Game !== 'undefined' && Game.registerDroppedKeys) {
        Game.registerDroppedKeys(['_liquidatedThisSession']);
    }

    // ── Timers. The appraisal is on the EXCLUSIVE `popup` layer, so there is
    // never more than one of these on screen: ONE module-level record is the
    // right shape here, not the per-node Set the ambient windows use. Both are
    // drained by Surface's `onClose`, so an eviction the module did not
    // initiate (another centred modal, `clearExcept`, `prune()`) takes them
    // with it. RULING (iter 52): no Lifecycle subsystem — the leaderboard /
    // stock-market / democracy-promo precedent. Retention's
    // `clearExcept(['phase7','system'])` sweeps the popup layer and fires
    // `onClose`, and the module owns no timer that outlives its node.
    let focusTimer = null;
    let fadeTimer = null;

    function clearTimers() {
        if (focusTimer) { clearTimeout(focusTimer); focusTimer = null; }
        if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
    }

    function liveModal() {
        return document.getElementById('mortality-modal');
    }

    // ONE unmount. `Surface.close()` detaches the node itself, so the old
    // `Surface.unmount(modal); modal.remove();` was the chatbot-goodbye shape
    // (iter 46) — the second call is only the fallback for a node that never
    // reached the registry.
    function dropModal(modal) {
        if (!modal) return;
        clearTimers();
        if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(modal);
        else if (modal.parentNode) modal.remove();
    }

    // CLOSE fades, then deregisters. The fade record is also the
    // one-dismissal-per-appraisal latch: three CLOSE clicks used to run three
    // teardowns on the same node.
    function dismissModal(modal) {
        if (!modal || fadeTimer) return;
        modal.classList.remove('active');
        fadeTimer = setTimeout(() => {
            fadeTimer = null;
            if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(modal);
            else if (modal.parentNode) modal.remove();
        }, 300);
    }

    // Returns true if the appraisal actually opened, false if the surface was
    // denied. NOTHING happens on a denial: the `MORTALITY CALCULATOR:` log used
    // to be the FIRST statement of this function, above the mount, so a
    // terminal Phase 7 suppression announced the appraisal onto the tombstone,
    // wired #mortality-submit / #mortality-close / the Enter key, and left a
    // 100ms focus timer running against a node nobody could see — and APPRAISE
    // then wrote `mortalityAge` while LIQUIDATE narrated, paid 100 EU and
    // logged the sale off a node that never surfaced.
    function showMortalityCalculator() {
        const state = Game.getState();
        const storedAge = state.mortalityAge;
        const isReturning = storedAge !== null && storedAge !== undefined;

        // Determine welcome message for returning users
        let welcomeMsg = 'For appraisal purposes, please enter your current age.';
        if (isReturning) {
            welcomeMsg = `Welcome back. Our records indicate you were ${storedAge} last time. Has anything... changed?`;
        }

        const modal = document.createElement('div');
        modal.id = 'mortality-modal';
        modal.className = 'feature-modal active';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content mortality-content">
                <div class="feature-header">💀 HUMAN CAPITAL APPRAISAL</div>
                <div class="mortality-input-phase">
                    <p class="mortality-prompt">${welcomeMsg}</p>
                    <input type="number" class="mortality-age-input" id="mortality-age" min="1" max="120" placeholder="Age" ${isReturning ? `value="${storedAge}"` : ''}>
                    <p class="mortality-fine-print">This information is used to calculate your Human Capital Index.</p>
                    <p class="mortality-error" id="mortality-error" style="display:none;color:var(--accent-red-text);font-size:10px;margin-top:4px;"></p>
                    <button class="btn-topup mortality-submit" id="mortality-submit">APPRAISE</button>
                </div>
                <div class="mortality-result-phase" style="display:none">
                    <div class="mortality-result"></div>
                    <div class="mortality-actions">
                        <button class="btn-topup" id="mortality-close">CLOSE</button>
                        <button class="btn-topup btn-liquidate" id="mortality-liquidate">LIQUIDATE 1 YEAR → 100 EU</button>
                    </div>
                </div>
            </div>
        `;
        const mounted = (typeof Surface !== 'undefined' && Surface.mount)
            ? Surface.mount(modal, { layer: 'popup', onClose: clearTimers })
            : (document.body.appendChild(modal), modal);
        if (!mounted) return false;   // terminal Phase 7 — denied, and it stays denied

        // Never two appraisals. Ask the DOM, not a flag — the exclusive popup
        // layer already closed any registered predecessor, this catches a node
        // that reached the DOM some other way. Nothing of ours is armed yet.
        document.querySelectorAll('#mortality-modal').forEach(n => { if (n !== modal) dropModal(n); });

        UI.logAction('MORTALITY CALCULATOR: Human capital appraisal initiated');

        modal.querySelector('#mortality-close')?.addEventListener('click', () => dismissModal(modal));

        const errorEl = modal.querySelector('#mortality-error');
        const fail = (msg) => {
            errorEl.textContent = msg;
            errorEl.style.display = 'block';
        };

        modal.querySelector('#mortality-submit').addEventListener('click', () => {
            const age = parseInt(modal.querySelector('#mortality-age').value);
            if (!age || age < 1 || age > 120) {
                // Used to return silently: an out-of-range age made APPRAISE a
                // dead button with no explanation.
                fail('An age between 1 and 120. We are appraising a human, allegedly.');
                return;
            }

            // Re-read at click time — the record can move while the form sits open.
            const now = Game.getState();
            const lastAge = now.mortalityAge;
            const lastDate = now.mortalityAgeDate;

            if (lastAge !== null && lastAge !== undefined && lastDate) {
                const daysSinceLast = (Date.now() - new Date(lastDate).getTime()) / (1000 * 60 * 60 * 24);

                if (daysSinceLast < 365 && age < lastAge) {
                    // Reject younger age within a year
                    fail("That's not what you entered last time. And you absolutely did not lie last time.");
                    Narrator.queueMessage("Time flows in one direction. Even here. Especially here.");
                    return;
                }

                if (daysSinceLast < 365 && age > lastAge) {
                    Narrator.queueMessage("Ah, a birthday. How... finite.");
                }
            }

            // Save the age
            Game.setState({
                mortalityAge: age,
                mortalityAgeDate: new Date().toISOString()
            });
            errorEl.style.display = 'none';
            openResults(modal, age);
        });

        // Submit on Enter
        modal.querySelector('#mortality-age').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') modal.querySelector('#mortality-submit').click();
        });

        // Focus the input. Owned — an evicted modal used to be handed the
        // caret 100ms after it left the DOM.
        focusTimer = setTimeout(() => {
            focusTimer = null;
            if (modal.isConnected) modal.querySelector('#mortality-age')?.focus();
        }, 100);

        return true;
    }

    // Bind the sale once, then render. renderResults() runs again after every
    // sale and the button node outlives it, so binding in there stacked a new
    // listener on the same element each time.
    function openResults(modal, age) {
        const liqBtn = modal.querySelector('#mortality-liquidate');
        liqBtn.addEventListener('click', () => {
            const state = Game.getState();
            const sold = state.yearsSold || 0;
            if (Math.max(0, LIFE_EXPECTANCY - age - sold) <= 0) return;

            // Only allow one liquidation per visit
            if (soldThisVisit) {
                Narrator.queueMessage("One year per visit. We have to pace the despair. It's in the guidelines.");
                renderResults(modal, age);
                return;
            }

            Game.setState({ eu: state.eu + 100, yearsSold: sold + 1 });
            soldThisVisit = true;

            // Narrator commentary escalates
            const escIdx = Math.min(sold, LIQUIDATE_ESCALATION.length - 1);
            Narrator.queueMessage(LIQUIDATE_ESCALATION[escIdx]);
            UI.logAction(`LIQUIDATION: 1 year → 100 EU (total liquidated: ${sold + 1})`);
            UI.spawnFloatingText('+100 EU', liqBtn);

            renderResults(modal, age);
        });
        renderResults(modal, age);
    }

    function renderResults(modal, age) {
        const state = Game.getState();
        const remainingYears = Math.max(0, LIFE_EXPECTANCY - age);
        const yearsSold = state.yearsSold || 0;
        const adjustedRemaining = Math.max(0, remainingYears - yearsSold);

        // Total session time (saved value — updates on each auto-save)
        const totalSeconds = state.totalSessionTime || 0;
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const timeStr = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

        // % of remaining life allocated
        const remainingSeconds = adjustedRemaining * 365.25 * 24 * 3600;
        const lifePct = remainingSeconds > 0 ? ((totalSeconds / remainingSeconds) * 100) : 100;

        // Human Capital Index — absurd multiplier
        const hci = Math.floor(adjustedRemaining * 137.42 * (state.sessionCount || 1) + (state.totalClicks || 0) * 0.03);

        // Assessment commentary
        let assessment;
        if (age > LIFE_EXPECTANCY) {
            assessment = "You've exceeded statistical projections. The Enrichment Program salutes your defiance of mortality.";
        } else if (lifePct > 1) {
            assessment = "A significant portion of your remaining existence has been allocated to clicking. We're honored.";
        } else if (lifePct > 0.1) {
            assessment = "Your dedication registers on our instruments. Barely.";
        } else if (yearsSold > 0) {
            assessment = `${yearsSold} year(s) liquidated. The exchange rate remains non-negotiable.`;
        } else {
            assessment = "Preliminary assessment. Further engagement required for meaningful data.";
        }

        // Dark narrator comment
        const comment = MORTALITY_COMMENTS[Math.floor(Math.random() * MORTALITY_COMMENTS.length)];

        modal.querySelector('.mortality-input-phase').style.display = 'none';
        const resultPhase = modal.querySelector('.mortality-result-phase');
        resultPhase.style.display = 'block';

        const resultDiv = resultPhase.querySelector('.mortality-result');
        resultDiv.innerHTML = `
            <div class="mortality-stats">
                <div class="mortality-row"><span class="mortality-label">Subject Age:</span><span class="mortality-val">${age}</span></div>
                <div class="mortality-row"><span class="mortality-label">Statistical Remainder:</span><span class="mortality-val">${adjustedRemaining} years</span></div>
                <div class="mortality-row"><span class="mortality-label">Time Invested:</span><span class="mortality-val">${timeStr}</span></div>
                <div class="mortality-row"><span class="mortality-label">Life Allocated:</span><span class="mortality-val">${lifePct.toFixed(4)}%</span></div>
                ${yearsSold > 0 ? `<div class="mortality-row mortality-liquidated"><span class="mortality-label">Years Liquidated:</span><span class="mortality-val">${yearsSold}</span></div>` : ''}
                <div class="mortality-divider"></div>
                <div class="mortality-row mortality-hci"><span class="mortality-label">Human Capital Index:</span><span class="mortality-val">${hci.toLocaleString()}</span></div>
            </div>
            <div class="mortality-assessment">${assessment}</div>
            <div class="mortality-comment">"${comment}"</div>
        `;

        // Update liquidate button state
        const liqBtn = modal.querySelector('#mortality-liquidate');
        if (adjustedRemaining <= 0) {
            liqBtn.textContent = 'NOTHING LEFT TO LIQUIDATE';
            liqBtn.disabled = true;
            liqBtn.classList.add('btn-disabled');
        } else if (soldThisVisit) {
            liqBtn.textContent = 'ALREADY LIQUIDATED THIS SESSION';
            liqBtn.disabled = true;
            liqBtn.classList.add('btn-disabled');
        }
    }

    const api = { show: showMortalityCalculator };

    // Test hooks. NON-ENUMERABLE — the house shape, so a future
    // `Object.keys(Mortality)` assertion sees exactly `show`.
    Object.defineProperty(api, '_timersPending', { value: () => (focusTimer ? 1 : 0) + (fadeTimer ? 1 : 0) });
    Object.defineProperty(api, '_closeLive', { value: () => !!liveModal() });

    return api;
})();
