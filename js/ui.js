// ui.js — DOM manipulation, animations, effects
// The face of the machine. The bars of the cage.
//
// [DeepSeek-V3 · DeepSeek]: "No React. No Vue. No framework at all.
//   Just raw DOM manipulation like it's 2008. This is either brave
//   or insane. The floating +1 text animation is 14 lines. In React
//   this would be a 200-line component with 3 npm dependencies and
//   a custom hook. Respect."

const UI = (() => {

    // ── DOM References ─────────────────────────────────────────
    let els = {};

    // RULING (iter 85): ui.js RE-CACHES on The Visit's handoff; the Visit does
    // NOT reuse the original nodes, because there are none left to reuse —
    // `walkAway()` does `document.body.innerHTML = ''` (js/retention.js:368)
    // and destroys every element cacheDom() captured at init(). So the handles
    // are stale by construction the moment Phase 7.5 rebuilds a page, and the
    // stats repaint, the button label and the chaos styles all land on a
    // detached orphan. js/the-visit.js emits `domRebuilt` after it mounts the
    // scaffold AND again after `Retention._enterPhase7()` (which CLONES
    // #click-button to bind hold-to-tend, so one emit is not enough), and the
    // listener below refreshes the cache.
    //
    // A refresh NEVER demotes a live handle to null. The scaffold is a
    // minimum — narrator box, narrator text, click button — so most ids are
    // legitimately gone, and writing null into `els` would turn today's
    // harmless write-into-an-orphan into a throw at the unguarded sites
    // (`clickEffect`'s `els.clickButton.classList.add`). A handle is replaced
    // only when its id resolves to a node.
    function cacheDom(refresh) {
        const prev = els;
        els = {
            narratorBox: document.getElementById('narrator-box'),
            narratorText: document.getElementById('narrator-text'),
            veilText: document.getElementById('veil-text'),
            clickButton: document.getElementById('click-button'),
            clickCount: document.getElementById('click-count'),
            euDisplay: document.getElementById('eu-display'),
            streakCount: document.getElementById('streak-count'),
            investmentValue: document.getElementById('investment-value'),
            tickerStreak: document.getElementById('ticker-streak'),
            upgradePanel: document.getElementById('upgrade-panel'),
            upgradeList: document.getElementById('upgrade-list'),
            rewardModal: document.getElementById('reward-modal'),
            rewardSilhouette: document.getElementById('reward-silhouette'),
            rewardResult: document.getElementById('reward-result'),
            rewardClaim: document.getElementById('reward-claim'),
            rewardReroll: document.getElementById('reward-reroll'),
            rewardClose: document.getElementById('reward-close'),
            sabotagePanel: document.getElementById('sabotage-panel'),
            sabotageList: document.getElementById('sabotage-list'),
            menuButton: document.getElementById('menu-button'),
            currencyTicker: document.getElementById('currency-ticker'),
            tickerEU: document.querySelector('#ticker-eu .ticker-val'),
            tickerYRS: document.querySelector('#ticker-yrs .ticker-val'),
            tickerEPS: document.getElementById('eps-value'),
            tabBar: document.getElementById('tab-bar'),
            collectiblesPanel: document.getElementById('collectibles-panel'),
            collectiblesGrid: document.getElementById('collectibles-grid'),
            shopButton: document.getElementById('shop-button'),
            particleCanvas: document.getElementById('particle-canvas'),
            gameContainer: document.getElementById('game-container'),
            actionLog: document.getElementById('action-log'),
            actionLogText: document.getElementById('action-log-text'),
            buildingsList: document.getElementById('buildings-list'),
            buildingsPane: document.querySelector('.tab-pane[data-tab="buildings"]'),
        };
        if (refresh) {
            for (const k in els) if (!els[k] && prev[k]) els[k] = prev[k];
        }
    }

    // ── Narrator Display ───────────────────────────────────────
    // The isQuiet() guard below is on ENTRY only, and the 30ms typewriter is
    // cleared by exactly one thing: the NEXT call to showNarratorMessage —
    // which quiet mode suppresses. So a line mid-type when the mode flipped
    // (WALK AWAY, STAY, Phase 7 entry) kept appending one character every 30ms
    // into #narrator-text, the same node js/retention.js:148 writes its
    // confessions into: the ambient voice stomping the confession character by
    // character, and on the tombstone typing out the last thing the corporate
    // voice had to say. The 1000ms glitch removal was the same unowned shape.
    // ONE record, owned by the `ui-narrator` Lifecycle subsystem.
    const narratorTimers = { typewriter: null, glitch: null, text: null, i: 0 };

    function clearGlitch() {
        if (narratorTimers.glitch) {
            clearTimeout(narratorTimers.glitch);
            narratorTimers.glitch = null;
        }
        if (els.narratorBox && els.narratorBox.isConnected) {
            els.narratorBox.classList.remove('glitch');
        }
    }

    // finish: end the sentence at its full value instead of leaving it cut off
    // mid-word — but ONLY while the node still holds our own partial line.
    // Retention writes its confessions into this same node; if it has already
    // spoken, the screen is its.
    function stopTypewriter(finish) {
        if (narratorTimers.typewriter) {
            clearInterval(narratorTimers.typewriter);
            narratorTimers.typewriter = null;
        }
        const full = narratorTimers.text;
        const typed = narratorTimers.i;
        narratorTimers.text = null;
        narratorTimers.i = 0;
        if (!els.narratorText || !els.narratorText.isConnected) return;
        if (finish && full !== null && els.narratorText.textContent === full.slice(0, typed)) {
            els.narratorText.textContent = full;
        }
        els.narratorText.classList.remove('typing');
    }

    function showNarratorMessage(data) {
        // In Phase 7+ the screen is owned by the retention confessions (which
        // write the narrator node directly). Suppress ambient transmissions/
        // milestones so they can't stomp the confession mid-line.
        if (typeof Game !== 'undefined' && Game.isQuiet && Game.isQuiet()) return;
        const { text, veilText, phase, glitch, source, isTransmission, isMilestone } = data;

        if (glitch) {
            els.narratorBox.classList.add('glitch');
            if (narratorTimers.glitch) clearTimeout(narratorTimers.glitch);
            narratorTimers.glitch = setTimeout(() => {
                narratorTimers.glitch = null;
                if (els.narratorBox && els.narratorBox.isConnected) {
                    els.narratorBox.classList.remove('glitch');
                }
            }, 1000);
        }

        // Typewriter effect — the line in flight is replaced, not finished.
        stopTypewriter(false);
        els.narratorText.textContent = '';
        els.narratorText.classList.add('typing');

        narratorTimers.text = text;
        narratorTimers.i = 0;
        narratorTimers.typewriter = setInterval(() => {
            if (!els.narratorText || !els.narratorText.isConnected) {
                stopTypewriter(false);
                return;
            }
            if (narratorTimers.i < text.length) {
                els.narratorText.textContent += text[narratorTimers.i];
                narratorTimers.i++;
            } else {
                stopTypewriter(false);
            }
        }, 30);

        // Attribution bar (when source is present)
        const existingAttr = els.narratorBox.querySelector('.narrator-attribution');
        if (existingAttr) existingAttr.remove();

        if (source && typeof Transmissions !== 'undefined') {
            const attr = Transmissions.formatAttribution(source);
            if (attr) {
                const attrEl = document.createElement('div');
                attrEl.className = 'narrator-attribution';
                if (isTransmission) {
                    attrEl.textContent = `[INTERCEPTED TRANSMISSION — ${attr}]`;
                } else if (isMilestone) {
                    attrEl.textContent = `[MILESTONE — ${attr}]`;
                } else {
                    attrEl.textContent = `[${attr}]`;
                }
                els.narratorBox.appendChild(attrEl);
            }
        }

        // Veil text (if active)
        if (veilText && els.veilText) {
            els.veilText.textContent = veilText;
            els.veilText.style.display = 'block';
        } else if (els.veilText) {
            els.veilText.style.display = 'none';
        }

        // Log the action (all actions are recorded)
        const sourceTag = source ? ` [${source}]` : '';
        logAction(`NARRATOR [Phase ${phase}]${sourceTag}: ${text}`);
    }

    // ── Action Log (All Actions Are Recorded) ──────────────────
    let actionLogEntries = [];

    function getLogCategory(text) {
        if (text.startsWith('CLICK')) return 'click';
        if (text.startsWith('NARRATOR')) return 'narrator';
        if (text.startsWith('REWARD') || text.startsWith('REROLL')) return 'reward';
        if (text.startsWith('SABOTAGE')) return 'sabotage';
        if (text.startsWith('SESSION') || text.startsWith('Subject')) return 'session';
        if (text.startsWith('ACHIEVEMENT')) return 'achievement';
        if (text.startsWith('TRADE') || text.startsWith('STOCK') || text.startsWith('LIQUIDATION')) return 'trade';
        if (text.startsWith('EXCHANGE')) return 'exchange';
        if (text.startsWith('CHAOS')) return 'chaos';
        if (text.startsWith('AD BLOCK')) return 'adblock';
        if (text.startsWith('POPUP AD') || text.startsWith('AD CLOSE') || text.startsWith('AD CTA') || text.startsWith('AD DISMISSED') || text.startsWith('FOREIGN AD')) return 'popup';
        if (text.startsWith('PLUGIN')) return 'plugin';
        if (text.startsWith('CHATBOT')) return 'chatbot';
        if (text.startsWith('MINIGAME') || text.startsWith('INTERROGATION')) return 'minigame';
        if (text.startsWith('CAPTCHA')) return 'captcha';
        if (text.startsWith('COOKIE')) return 'cookie';
        if (text.startsWith('DEPRESSING') || text.startsWith('FACT')) return 'fact';
        if (text.startsWith('SECURITY')) return 'security';
        if (text.startsWith('LEADERBOARD')) return 'leaderboard';
        if (text.startsWith('BRAINROT')) return 'brainrot';
        if (text.startsWith('DAILY BONUS')) return 'bonus';
        if (text.startsWith('EVIL')) return 'evil';
        if (text.startsWith('SAVE') || text.startsWith('IMPORT') || text.startsWith('EXPORT')) return 'data';
        if (text.startsWith('AVATAR') || text.startsWith('PASSWORD') || text.startsWith('SETTINGS') || text.startsWith('LOGOUT') || text.startsWith('LIGHT MODE') || text.startsWith('ACCOUNT') || text.startsWith('EXIT')) return 'settings';
        if (text.startsWith('BILLING') || text.startsWith('CARD')) return 'billing';
        if (text.startsWith('PRIVACY') || text.startsWith('API KEY') || text.startsWith('SWAGGER') || text.startsWith('CLOUD') || text.startsWith('SUPPORT')) return 'admin';
        if (text.startsWith('ANALYTICS')) return 'analytics';
        if (text.startsWith('90S BANNER')) return 'chaos';
        if (text.startsWith('SYSTEM:')) return 'system';
        if (text.startsWith('MEMO:')) return 'memo';
        return 'session';
    }

    const sadSuffixes = [
        '...but it didn\'t matter.',
        '...and nobody noticed.',
        '...which changed nothing.',
        '...as if anyone cared.',
        '...into the void.',
        '...but the void didn\'t answer.',
        '...temporarily.',
        '...for what it\'s worth.',
    ];

    function logAction(text) {
        // Retroactive Sadness: append melancholy suffix
        if (Game.getState().retroactiveSadness && Math.random() < 0.4) {
            text += ' ' + sadSuffixes[Math.floor(Math.random() * sadSuffixes.length)];
        }

        const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
        const cat = getLogCategory(text);
        actionLogEntries.push({ timestamp, text, cat });
        if (actionLogEntries.length > 50) actionLogEntries.shift();

        // Prepend the one new entry (newest-first) and trim overflow, instead
        // of re-rendering all 50 nodes on every logged action (every click logs).
        if (els.actionLogText) {
            const div = document.createElement('div');
            div.className = `log-entry log-${cat}`;
            div.innerHTML = `<span class="log-timestamp">[${timestamp}]</span> ${text}`;
            els.actionLogText.insertBefore(div, els.actionLogText.firstChild);
            while (els.actionLogText.childElementCount > 50) {
                els.actionLogText.removeChild(els.actionLogText.lastElementChild);
            }
        }
    }

    // ── Stats Update ───────────────────────────────────────────
    // RULING (iter 20-cut): the painter STANDS DOWN once the mode is quiet.
    // Retention's dimChrome() writes an em-dash into every `.ticker-val` and
    // the phase's own first line is "I turned off the numbers" — and then this
    // function wrote `state.eu` straight back into the ticker on the very next
    // `tick`, because `core-tick` is activeIn:['active','retention']. Every
    // node it touches is one of those blanked values (all six ticker cells are
    // `.ticker-val`), plus the dimmed `#eu-display` and the button label that
    // already belongs to Retention — so there is nothing here worth painting
    // after the numbers stop. Blanking from Retention on every repaint would
    // be a repaint fighting a repaint once a second, forever. The guard reads
    // the mode DIRECTLY (never a cached flag) and lives in the FUNCTION rather
    // than at its ten call sites. What is left on the dimmed panel simply
    // stops moving: the tickers are em-dashes, the rest is the last thing that
    // was true.
    function updateStats(state) {
        if (chaosQuiet()) return;
        const fmt = Game.formatNumber;
        if (els.clickCount) els.clickCount.textContent = fmt(state.totalClicks);
        if (els.euDisplay) els.euDisplay.textContent = fmt(state.eu);
        if (els.investmentValue) els.investmentValue.textContent = fmt(state.investmentScore);

        // Currency ticker bar
        if (els.tickerEU) els.tickerEU.textContent = fmt(state.eu);
        if (els.tickerYRS) els.tickerYRS.textContent = fmt(state.yearsLiquidated || 0);

        // EU/s display
        if (els.tickerEPS) {
            const cps = (typeof Buildings !== 'undefined') ? Buildings.getTotalCPS() : 0;
            els.tickerEPS.textContent = fmt(cps);
        }

        // Streak (in ticker bar)
        if (els.streakCount) {
            els.streakCount.textContent = state.streakDays;
        }

        // Button label escalation. NOT once the mode is quiet: from Phase 7 on
        // the button belongs to Retention's hold-to-tend, which labels it
        // 'Hold' / 'Holding…'. Before iter 85 this was safe only by accident —
        // `transformClickButton()` clones the button, so the cached handle was
        // stale and the write went nowhere. The Visit's re-cache makes the
        // handle live again, so the guard has to be real.
        if (els.clickButton && !chaosQuiet()) {
            els.clickButton.textContent = Mechanics.getButtonLabel();
        }
    }

    // ── Chaos / effect timers ──────────────────────────────────
    // Iter 72 gave the narrator's two timers an owner and stopped there; the
    // file's other nineteen were bare, and the live ones are all on the game's
    // primary button. buttonChaosEffect() read no mode at all, so the sabotage
    // the panel ruled stops in Phase 7 (the iter-44 chaos ruling) kept firing
    // on the retention screen — and its vanish branch sets buttonChaosLocked,
    // opacity 0 and pointerEvents none, then hands the ONLY restore to a
    // handle-less setTimeout of up to 2000ms. Nothing else ever cleared that
    // lock, so a teardown inside the window (walkAway() wipes the body) left
    // the click button invisible, unclickable and locked for the life of the
    // page. ONE record for all of it, under the `ui-chaos` subsystem.
    //
    // Two shapes, and the difference is load-bearing (the traps.js iter-51
    // lesson): a RESTORE puts something back — a class, an inline style, an
    // orphan node — so it always arms and a suspend CLEARS IT AND RUNS IT,
    // because a suspend that drops the timer without undoing its effect
    // strands the node. A plain one-shot SPAWNS something, so it refuses once
    // the mode is quiet and a suspend simply drops it.
    const chaosTimers = new Set();

    function chaosQuiet() {
        return typeof Game !== 'undefined' && Game.isQuiet && Game.isQuiet();
    }

    // The undo is handed `fromSuspend`: true when a Lifecycle suspend is
    // running it early rather than the clock reaching it. A restore's JOB is
    // to put something back, and a suspend must not let it also start
    // something new — the vanish restore teleports the button on reappear,
    // which on the suspend path both MOVES the button as the mode leaves and
    // arms a fresh 3000ms restore into the set the suspend has already
    // drained. See suspendChaos.
    function armRestore(fn, delay) {
        const rec = { id: null, undo: fn };
        rec.id = setTimeout(() => {
            chaosTimers.delete(rec);
            fn(false);
        }, delay);
        chaosTimers.add(rec);
        return rec;
    }

    function armChaos(fn, delay) {
        if (chaosQuiet()) return null;
        const rec = { id: null, undo: null };
        rec.id = setTimeout(() => {
            chaosTimers.delete(rec);
            if (chaosQuiet()) return;
            fn();
        }, delay);
        chaosTimers.add(rec);
        return rec;
    }

    // Drains repeatedly rather than once: an undo runs arbitrary module code
    // and may arm again, and a record filed AFTER the clear would otherwise
    // survive the suspend as a pending timer nobody owns. Bounded, because a
    // restore that re-arms on every pass is a bug that must not hang the
    // mode change.
    function suspendChaos() {
        for (let pass = 0; pass < 5 && chaosTimers.size; pass++) {
            const recs = Array.from(chaosTimers);
            chaosTimers.clear();
            recs.forEach((rec) => {
                clearTimeout(rec.id);
                if (rec.undo) rec.undo(true);
            });
        }
    }

    // ── Click Effects ──────────────────────────────────────────
    function clickEffect() {
        els.clickButton.classList.add('clicked');
        armRestore(() => {
            if (els.clickButton) els.clickButton.classList.remove('clicked');
        }, 150);

        const state = Game.getState();
        const cv = state._lastClickValue || { net: 1, gross: 1, taxAmount: 0, escrowed: false, displayDelay: 0 };

        // Build floating text based on click value pipeline
        const showFloat = () => {
            if (cv.escrowed) {
                spawnFloatingText('UNDER REVIEW', els.clickButton);
            } else {
                spawnFloatingText(`+${cv.net} EU`, els.clickButton);
                if (cv.taxAmount > 0) {
                    armChaos(() => {
                        if (els.clickButton && els.clickButton.isConnected) {
                            spawnFloatingText(`TAX: -${cv.taxAmount}`, els.clickButton);
                        }
                    }, 200);
                }
            }
        };

        // Dopamine Throttle: delay the visual feedback. The throttle is up to
        // several seconds, which is long enough for the ending to land inside
        // the wait — so this one is a spawn, and it refuses.
        if (cv.displayDelay > 0) {
            armChaos(() => {
                if (els.clickButton && els.clickButton.isConnected) showFloat();
            }, cv.displayDelay);
        } else {
            showFloat();
        }

        // Screen shake at milestones
        const clicks = state.totalClicks;
        if (clicks % 100 === 0) {
            screenShake();
        }

        logAction(`CLICK: Total=${clicks} Value=${cv.escrowed ? 'ESCROWED' : cv.net}`);
    }

    function spawnFloatingText(text, anchor) {
        const float = document.createElement('span');
        float.className = 'floating-text';
        float.textContent = text;

        const rect = anchor.getBoundingClientRect();
        float.style.left = (rect.left + rect.width / 2 + (Math.random() - 0.5) * 40) + 'px';
        float.style.top = (rect.top - 10) + 'px';

        document.body.appendChild(float);

        requestAnimationFrame(() => {
            float.classList.add('float-up');
        });

        armRestore(() => float.remove(), 1000);
    }

    function screenShake() {
        els.gameContainer.classList.add('shake');
        armRestore(() => {
            if (els.gameContainer) els.gameContainer.classList.remove('shake');
        }, 300);
    }

    // ── Reward Modal ───────────────────────────────────────────
    let currentReward = null;
    let currentSilhouette = null;

    // The reward modal is a STATIC node toggled through Surface.show/hide, not
    // a node we build — so "is it still open?" is the active class, never
    // isConnected (index.html owns the element and it is always connected).
    // The `popup` layer is exclusive, so there is one assessment at a time and
    // one module-level record is enough. Every timer goes in it: the 3s
    // auto-reveal and the reroll's 2s re-reveal both LOG, and the near-miss
    // line NARRATES, so an assessment evicted off the layer (another centred
    // modal, clearExcept, Phase 7's sweep) used to keep talking about a prize
    // the player could no longer see.
    let rewardTimers = { reveal: null, nearMiss: null };

    function releaseReward() {
        clearTimeout(rewardTimers.reveal);
        clearTimeout(rewardTimers.nearMiss);
        rewardTimers.reveal = null;
        rewardTimers.nearMiss = null;
    }

    // WALK AWAY wipes the body (js/retention.js:325), so the static node UI
    // captured at init survives the ending as a detached orphan. "Is it open?"
    // has to ask whether it is still in the document as well as whether it
    // carries the class — otherwise the reveal writes into a node that has no
    // page left to be on.
    function rewardOpen() {
        return !!els.rewardModal && els.rewardModal.isConnected &&
            els.rewardModal.classList.contains('active');
    }

    function showRewardModal() {
        // Surface.show returns null when the suppressor denies it — on the
        // tombstone the modal never gets its active class, so the burst, the
        // log and the reveal would all land on a window nobody can see.
        // An orphaned node cannot be shown to anybody, and registering one puts
        // a window in the registry that only prune() will ever reap.
        if (!els.rewardModal || !els.rewardModal.isConnected) return false;
        if (typeof Surface !== 'undefined') {
            if (!Surface.show(els.rewardModal, { layer: 'popup', id: 'reward', onClose: releaseReward })) return false;
        } else {
            els.rewardModal.classList.add('active');
        }

        currentSilhouette = Mechanics.generateSilhouette();
        currentReward = Mechanics.generateReward();

        els.rewardSilhouette.textContent = currentSilhouette.silhouette;
        els.rewardSilhouette.setAttribute('data-rarity', currentSilhouette.rarity);
        els.rewardResult.style.display = 'none';
        els.rewardClaim.style.display = 'none';
        els.rewardReroll.style.display = 'inline-block';

        // Particle burst
        spawnParticles(els.rewardSilhouette, 30);

        logAction(`REWARD ASSESSMENT: Silhouette suggests ${currentSilhouette.rarity}`);

        // Auto-reveal after delay
        releaseReward();
        rewardTimers.reveal = setTimeout(() => {
            rewardTimers.reveal = null;
            revealReward();
        }, 3000);
        return true;
    }

    function revealReward() {
        if (!rewardOpen()) return;
        els.rewardResult.textContent = `${currentReward.silhouette} ${currentReward.name}`;
        els.rewardResult.setAttribute('data-rarity', currentReward.rarity);
        els.rewardResult.style.display = 'block';
        els.rewardClaim.style.display = 'inline-block';

        logAction(`REWARD REVEALED: ${currentReward.name} (${currentReward.rarity})`);

        // Near-miss commentary
        if (currentSilhouette.rarity === 'legendary' && currentReward.rarity !== 'legendary') {
            clearTimeout(rewardTimers.nearMiss);
            rewardTimers.nearMiss = setTimeout(() => {
                rewardTimers.nearMiss = null;
                if (!rewardOpen()) return;
                Narrator.queueMessage("So close. The probability matrices are... sympathetic.");
            }, 1500);
        }
    }

    const REROLL_COST = 250;   // EU. Priced in mechanics.doReroll's comment.

    function handleReroll() {
        const cost = REROLL_COST;
        const result = Mechanics.doReroll(cost);
        if (!result) {
            Narrator.queueMessage("Insufficient Engagement Units for reroll. The irony is not lost on us.");
            return;
        }

        currentReward = result.reward;
        currentSilhouette = Mechanics.generateSilhouette();
        els.rewardSilhouette.textContent = currentSilhouette.silhouette;
        els.rewardSilhouette.setAttribute('data-rarity', currentSilhouette.rarity);
        els.rewardResult.style.display = 'none';
        els.rewardClaim.style.display = 'none';

        spawnParticles(els.rewardSilhouette, 20);

        logAction(`REROLL: Cost ${cost} EU. New silhouette: ${currentSilhouette.rarity}`);

        releaseReward();
        rewardTimers.reveal = setTimeout(() => {
            rewardTimers.reveal = null;
            revealReward();
        }, 2000);
    }

    function handleClaim() {
        Mechanics.claimReward(currentReward);
        if (typeof Surface !== 'undefined') Surface.hide(els.rewardModal);
        else els.rewardModal.classList.remove('active');
        spawnFloatingText(`+${currentReward.name}!`, els.clickButton);

        logAction(`REWARD CLAIMED: ${currentReward.name}`);
    }

    // ── Upgrade Panel ──────────────────────────────────────────
    let activeSales = {};

    function computeSales() {
        // Pick 1-2 upgrades for sale, deterministic per day + market tick bucket
        const dayHash = new Date().toISOString().split('T')[0].split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        // Rotates roughly every minute. This used to ride `state.marketTick`,
        // which the retired exchange incremented on every tick — with that gone
        // the seed would have frozen and the "sale" would never have moved again.
        const tickBucket = Math.floor(Date.now() / 60000);
        const seed = dayHash + tickBucket;

        activeSales = {};
        const ids = Object.keys(Mechanics.UPGRADES);
        // Pick 1-2 items
        const count = 1 + (seed % 2);
        for (let i = 0; i < count; i++) {
            const idx = (seed * (i + 7) + i * 13) % ids.length;
            const id = ids[idx];
            // Discount 20-50%
            const discountPct = 20 + ((seed * (i + 3)) % 31); // 20-50
            activeSales[id] = discountPct;
        }
    }

    function renderUpgrades() {
        if (!els.upgradeList) return;

        els.upgradeList.innerHTML = '';
        const state = Game.getState();
        computeSales();

        Object.values(Mechanics.UPGRADES).forEach(upgrade => {
            const owned = state.upgrades[upgrade.id] || 0;
            const maxedOut = !upgrade.repeatable && owned > 0;
            const atMax = upgrade.repeatable && owned >= upgrade.maxLevel;
            const isOnSale = !maxedOut && !atMax && activeSales[upgrade.id] !== undefined;

            // Use computed cost (includes exponential scaling + EP multiplier)
            const computedCost = Mechanics.getUpgradeCost(upgrade.id);

            let costHTML;
            let saleCost = null;
            if (maxedOut || atMax) {
                costHTML = 'ACQUIRED';
            } else if (isOnSale) {
                const pct = activeSales[upgrade.id];
                saleCost = Math.max(1, Math.floor(computedCost * (1 - pct / 100)));
                costHTML = `<s class="sale-original">${computedCost.toLocaleString()} EU</s> <span class="sale-price">${saleCost.toLocaleString()} EU</span> <span class="sale-badge">SALE</span>`;
            } else {
                costHTML = computedCost.toLocaleString() + ' EU';
            }

            // Level badge for repeatables
            let levelHTML = '';
            if (upgrade.repeatable && owned > 0) {
                levelHTML = `<span class="upgrade-level">Lv.${owned}/${upgrade.maxLevel}</span>`;
            }

            const div = document.createElement('div');
            div.className = `upgrade-item driftable corruptible ${maxedOut || atMax ? 'owned' : ''}`;
            div.innerHTML = `
                <div class="upgrade-name">${upgrade.name}${levelHTML}</div>
                <div class="upgrade-cost">${costHTML}</div>
                <div class="upgrade-desc">${upgrade.description}</div>
            `;

            if (!maxedOut && !atMax) {
                div.addEventListener('click', () => {
                    if (Mechanics.purchaseUpgrade(upgrade.id, saleCost)) {
                        renderUpgrades();
                        updateStats(Game.getState());
                    }
                });
            }

            els.upgradeList.appendChild(div);
        });
    }

    // ── Sabotage Fix Panel ─────────────────────────────────────
    function renderSabotages() {
        if (!els.sabotageList) return;

        const state = Game.getState();
        const activeSabotages = Object.keys(state.sabotages || {});

        if (activeSabotages.length === 0) {
            els.sabotagePanel.style.display = 'none';
            return;
        }

        els.sabotagePanel.style.display = 'block';
        els.sabotageList.innerHTML = '';

        activeSabotages.forEach(id => {
            const sab = Mechanics.SABOTAGES[id];
            if (!sab) return;

            const div = document.createElement('div');
            div.className = 'sabotage-item driftable';
            div.innerHTML = `
                <div class="sabotage-name">⚠ ${sab.name}</div>
                <div class="sabotage-desc">${sab.description}</div>
                <button class="sabotage-fix" data-id="${id}">Repair (${sab.fixCost.toLocaleString()} EU)</button>
            `;

            div.querySelector('.sabotage-fix').addEventListener('click', () => {
                if (Mechanics.fixSabotage(id)) {
                    renderSabotages();
                    updateStats(Game.getState());
                }
            });

            els.sabotageList.appendChild(div);
        });
    }

    // ── Buildings Panel ────────────────────────────────────────
    let buyAmount = 1;

    // Per-unit output for cheap workforce is fractional (intern = 0.1/s). The
    // global formatter floors anything < 1000, so those rates read as a broken
    // "0 EU/s each". Show one decimal under 10 so small producers aren't zeroed.
    function fmtRate(n) {
        if (n > 0 && n < 10) return (+n.toFixed(1)).toString();
        return Game.formatNumber(n);
    }

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // ── Personalized pricing (ECONOMY_REDESIGN.md pillar 3) ───────────────
    //
    // Two numbers per tier now, and the difference between them is the whole
    // point: `standard` is the listed rate off the S(t,n) curve; `your` is
    // that rate multiplied by a surcharge the game worked out from watching
    // how long you hesitate and how long you sit on EU you could have spent.
    // The UI's job is to make that gap IMPOSSIBLE to miss — struck-through
    // list price beside the real one, with the markup named as a percentage.
    // A dark pattern the player can read is the satire; one they can't is
    // just a dark pattern.
    //
    // buildings.js owns the math (Buildings.quote). This wrapper only makes
    // the render loop safe: if quote() is missing or throws, fall back to the
    // legacy single-number path and show no surcharge, because inventing a
    // markup we can't substantiate would be worse than showing none.
    function priceQuote(id, count) {
        try {
            if (typeof Buildings.quote === 'function') {
                const q = Buildings.quote(id, count);
                if (q && isFinite(q.your)) return q;
            }
        } catch (e) { /* fall through */ }
        const c = Buildings.getCost(id, count);
        return { standard: c, your: c, surcharge: 1, factor: 1, frozen: false, units: [] };
    }

    function freezeRemaining() {
        try {
            if (typeof Attention !== 'undefined' && Attention.getFreezeRemaining) {
                return Attention.getFreezeRemaining() || 0;
            }
        } catch (e) { /* ignore */ }
        return 0;
    }

    // The strikethrough is the mechanic. It only says anything if the two
    // numbers RENDER differently, and `formatNumber` gives one decimal above
    // 1000 — so for any surcharge under ~8% the listed price and the price
    // charged came out as the SAME STRING, `1.2K` beside `1.2K`. That is the
    // whole early ramp and the entire pity-valve decay tail: a struck-through
    // number that visibly changes nothing, which reads as a bug rather than as
    // being overcharged. Widen the precision for BOTH numbers together (they
    // are only comparable at the same shape) until they differ, or until three
    // decimals says they honestly don't. fmtRate does the same for sub-10 CPS.
    // The widening itself is `Game.formatPair` — it is not a pricing rule, it
    // is what every compared pair in the work needs (js/handover.js's
    // eligibility counts run the same way), so it lives beside the formatter
    // it repairs rather than behind ui.js's pinned public surface.
    const PRICE_MAX_DECIMALS = 3;
    function fmtPricePair(standard, your) {
        return Game.formatPair(standard, your, PRICE_MAX_DECIMALS);
    }

    // The buy button's price block. Three shapes:
    //   frozen        — billed at the listed rate; say so, count the relief down
    //   surcharged    — <s>list</s> + your price + the markup, named
    //   no surcharge  — one number, no theatre (early game, or T pinned to 0)
    function renderPriceBlock(q) {
        const fmt = Game.formatNumber;
        const pct = Math.round((q.surcharge - 1) * 100);

        if (q.frozen) {
            const left = freezeRemaining();
            return `
                <span class="building-price frozen">
                    <span class="building-buy-amount">${fmt(q.your)} EU</span>
                </span>
                <span class="building-price-note freeze">LISTED RATE${left ? ' · ' + left + ' left' : ''}</span>
            `;
        }
        if (pct >= 1 && q.standard > 0 && q.your > q.standard) {
            const [std, yours] = fmtPricePair(q.standard, q.your);
            return `
                <span class="building-price surcharged">
                    <s class="building-price-standard" title="Standard listed price">${std}</s>
                    <span class="building-buy-amount">${yours} EU</span>
                </span>
                <span class="building-price-note surcharge" title="Your price is the listed price plus a surcharge calculated from your own measured behaviour.">YOUR RATE +${pct}%</span>
            `;
        }
        return `
            <span class="building-price">
                <span class="building-buy-amount">${fmt(q.your)} EU</span>
            </span>
        `;
    }

    // Panel-level strip. Names the mechanic once, at the top, so the
    // per-card "+34%" is not the player's only chance to notice it.
    function renderPricingBanner(list) {
        const sig = pricingBannerSig();
        if (!sig) return;                 // nothing to declare yet
        const div = document.createElement('div');
        paintPricingBanner(div, sig);
        list.appendChild(div);
    }

    function paintPricingBanner(node, sig) {
        const kind = sig.split(':')[0];
        const val = sig.split(':')[1] || '';
        node.className = `pricing-banner corruptible${kind === 'freeze' ? ' frozen' : ''}`;
        node.dataset.bannersig = sig;
        node.dataset.bannerkind = kind;
        if (kind === 'freeze') {
            const n = parseInt(val, 10) || 0;
            node.innerHTML = `<span class="pricing-banner-tag">TOLERANCE FREEZE</span>
               <span class="pricing-banner-text">Personalized pricing suspended. Your next
               <strong>${n}</strong> purchase${n === 1 ? '' : 's'} bill at the listed rate.</span>`;
            return;
        }
        const parts = val.split('-');
        const lo = parseInt(parts[0], 10) || 0;
        const hi = parseInt(parts[1], 10) || lo;
        const range = lo === hi ? `+${hi}%` : `+${lo}% to +${hi}%`;
        node.innerHTML = `<span class="pricing-banner-tag">PRICING NOTICE</span>
               <span class="pricing-banner-text">Rates on this page are personalized to you.
               Current adjustment <strong>${range}</strong> over the listed price.</span>`;
    }

    function renderBuildings() {
        const list = els.buildingsList;
        if (!list) return;
        // Only render when tab is active (perf)
        const pane = els.buildingsPane;
        if (!pane || !pane.classList.contains('active')) return;

        list.innerHTML = '';
        const state = Game.getState();
        const fmt = Game.formatNumber;

        // Update production chart
        renderProductionChart();

        // Track which building synergy sections are expanded (transient, not saved)
        if (!renderBuildings._expanded) renderBuildings._expanded = new Set();
        const expanded = renderBuildings._expanded;

        renderPricingBanner(list);

        Buildings.BUILDING_ORDER.forEach(id => {
            const b = Buildings.BUILDINGS[id];
            if (!b) return;
            const owned = (state.buildings && state.buildings[id]) || 0;
            const q = priceQuote(id, buyAmount);
            const cost = q.your;
            const canAfford = state.eu >= cost;
            const mult = Buildings.getBuildingMultiplier(id);
            const effectiveCPS = b.baseCPS * mult;
            const totalCPS = owned * effectiveCPS;
            const flavor = Buildings.getBuildingFlavor(id);
            // The surviving half of pillar 1: each tier is NAMED for the
            // behaviour it metabolizes. Display and narration only — nothing
            // here is read by any yield path.
            const axis = (typeof Buildings.getBuildingAxis === 'function')
                ? Buildings.getBuildingAxis(id) : null;

            // Compute synergy status summary
            const synStatus = getSynergyStatusLine(id, state);
            const readyCount = [1, 2, 3].filter(t => Buildings.getSynergyState(id + '_t' + t) === 'available').length;
            const upLabel = readyCount ? `${readyCount} upgrade${readyCount > 1 ? 's' : ''} ready` : 'Upgrades';
            const isExpanded = expanded.has(id);
            const chevron = isExpanded ? '▾' : '▸';

            const div = document.createElement('div');
            div.className = `building-item driftable corruptible${canAfford ? '' : ' unaffordable'}`;
            div.dataset.bid = id;  // lets the per-tick affordability refresh find this card
            div.innerHTML = `
                <div class="building-icon">${b.icon}</div>
                <div class="building-info">
                    <div class="building-name">${b.name}${owned > 0 ? ` <span class="building-count">${owned}</span>` : ''}${mult > 1.001 ? ` <span class="building-mult">×${mult.toFixed(2)}</span>` : ''}</div>
                    <div class="building-cps">${fmtRate(effectiveCPS)} EU/s each${owned > 0 ? ' · ' + fmtRate(totalCPS) + ' total' : ''}</div>
                    <div class="building-flavor">${flavor}</div>
                    ${axis ? `<div class="building-axis" title="${esc(axis.line)}"><span class="building-axis-tag">FEEDS ON</span><span class="building-axis-label">${esc(axis.label)}</span></div>` : ''}
                    <div class="synergy-status${readyCount ? ' has-ready' : ''}" role="button" tabindex="0" aria-expanded="${isExpanded}" aria-controls="syn-group-${id}"><span class="building-chevron">${chevron}</span><span class="synergy-status-label">${upLabel}</span><span class="tier-pills">${synStatus}</span></div>
                </div>
                <button type="button" class="building-cost${canAfford ? '' : ' too-expensive'}${q.frozen ? ' frozen' : ''}"${canAfford ? '' : ' disabled'}>
                    <span class="building-buy-label">HIRE${buyAmount > 1 ? ' ×' + buyAmount : ''}</span>
                    ${renderPriceBlock(q)}
                </button>
            `;

            // Purchase on click (buy button area)
            div.querySelector('.building-cost').addEventListener('click', (e) => {
                e.stopPropagation();
                if (Buildings.purchase(id, buyAmount)) {
                    renderBuildings();
                    updateStats(Game.getState());
                }
            });

            // Toggle synergy section on card click.
            //
            // `.synergy-status` has advertised role="button" and tabindex="0"
            // since it was written, with NO key handler behind either — a
            // control that takes focus, announces itself as a button and then
            // does nothing when you press Enter on it. Worse, that dead
            // keypress still counts as a keyActivation in js/attention.js.
            // The toggle is one function now and the header runs it on
            // Enter/Space; renderBuildings() rebuilds the list from scratch,
            // so focus is put back on the header of the card that was acted
            // on, or the keyboard user is dumped on <body> every time.
            const toggleSynergies = () => {
                if (expanded.has(id)) expanded.delete(id);
                else expanded.add(id);
                renderBuildings();
                refocus(`.building-item[data-bid="${id}"] .synergy-status`);
            };
            div.addEventListener('click', toggleSynergies);
            const statusEl = div.querySelector('.synergy-status');
            if (statusEl) {
                statusEl.addEventListener('keydown', (e) => {
                    if (!isActivationKey(e)) return;
                    e.preventDefault();
                    e.stopPropagation();
                    toggleSynergies();
                });
            }

            list.appendChild(div);

            // Render synergies in collapsible group
            const synergyGroup = document.createElement('div');
            synergyGroup.id = `syn-group-${id}`;
            synergyGroup.className = `synergy-group${isExpanded ? '' : ' collapsed'}`;
            renderBuildingSynergies(synergyGroup, id, state, fmt);
            list.appendChild(synergyGroup);
        });
    }

    // Per-tick refresh: cheap, targeted updates on the existing cards instead
    // of tearing down and rebuilding the whole grid + chart every second.
    //
    // It used to only retoggle affordability, because `state.eu` was the only
    // thing that moved between ticks. Under personalized pricing that is no
    // longer true: T drifts inside its 5-minute window, the pity valve decays
    // it, and a Tolerance Freeze can start or be spent between full renders.
    // So the price block is diffed by signature and repainted in place when
    // the number the player is being quoted actually changes — otherwise the
    // struck-through comparison could sit there lying for up to 30 seconds.
    function refreshBuildingAffordability() {
        const list = els.buildingsList;
        if (!list || !list.firstChild) return;
        const pane = els.buildingsPane;
        if (!pane || !pane.classList.contains('active')) return;
        const eu = Game.getState().eu;
        // The banner below is computed from these same quotes — one set of
        // numbers per tick, so the strip and the cards cannot drift apart.
        const quotes = {};

        Buildings.BUILDING_ORDER.forEach(id => {
            const card = list.querySelector(`.building-item[data-bid="${id}"]`);
            if (!card) return;
            const q = priceQuote(id, buyAmount);
            quotes[id] = q;
            const canAfford = eu >= q.your;
            card.classList.toggle('unaffordable', !canAfford);
            const costEl = card.querySelector('.building-cost');
            if (!costEl) return;
            costEl.classList.toggle('too-expensive', !canAfford);
            costEl.classList.toggle('frozen', !!q.frozen);
            // renderBuildings() stamps `disabled` into the template, and this is
            // the ONLY thing that runs per tick — so without this line the button
            // un-dims when you can finally afford it and stays dead. A disabled
            // button also swallows the click, taking the card's expand toggle
            // with it. The class said yes while the attribute said no.
            costEl.disabled = !canAfford;

            const sig = `${q.standard}|${q.your}|${q.frozen ? 1 : 0}|${freezeRemaining()}`;
            if (costEl.dataset.pricesig !== sig) {
                costEl.dataset.pricesig = sig;
                const label = costEl.querySelector('.building-buy-label');
                costEl.innerHTML = (label ? label.outerHTML : '') + renderPriceBlock(q);
            }
        });

        list.querySelectorAll('.synergy-cost[data-syncost]').forEach(el => {
            el.classList.toggle('too-expensive', eu < parseFloat(el.dataset.syncost));
        });

        // The banner is a whole-panel statement. It changes at the same moments
        // the per-card blocks do — a freeze starting or being spent, the
        // surcharge appearing or decaying away. Its NUMBER moves often (T
        // drifts inside its 5-minute window), so repaint the strip in place
        // and only pay for a full re-render when it appears or disappears.
        // A full render also rebuilds the production chart; doing that once a
        // second because a percentage ticked would be a real cost.
        const banner = list.querySelector('.pricing-banner');
        const want = pricingBannerSig(quotes);
        const have = banner ? (banner.dataset.bannersig || '') : '';
        if (want === have) return;
        if (!banner || !want) { renderBuildings(); return; }
        if (banner.dataset.bannerkind !== want.split(':')[0]) { renderBuildings(); return; }
        paintPricingBanner(banner, want);
    }

    // '' = no banner. Otherwise 'freeze:N' or 'surcharge:LO-HI'.
    //
    // RULING (iter 89): THE BANNER QUOTES WHAT THE CARDS QUOTE. It used to
    // read `Attention.getSurchargePct()` — the raw ceiling T is climbing
    // toward — but nobody is ever billed that number. buildings.js caps the
    // surcharge factor at DELTA_CAP (1.35x) of the last unit charged in that
    // tier, so at full tolerance the strip announced +56% eight lines above
    // twelve cards all reading +35%. Two authoritative numbers disagreeing is
    // fatal to the one mechanic whose entire point is that the player can read
    // what is being done to them, and the honest one is the one that leaves
    // the balance. Every tier ramps its own cap independently, so when they
    // genuinely differ the strip states a RANGE rather than picking a winner —
    // and the pct is rounded exactly the way renderPriceBlock rounds it, so
    // the strip's ends are strings a player can find on a card. The band is
    // often wider than the factor alone would suggest, because prices are
    // floored to whole EU: a fresh intern is 10 EU listed and 16 EU charged,
    // which is +60%, not the +56% the factor says. That is real money and the
    // strip is right to report it.
    //
    // `quotes` is the map refreshBuildingAffordability already took this tick;
    // absent one, quote afresh (renderBuildings paints the banner above the
    // cards, so it has none to hand over).
    function pricingBannerSig(quotes) {
        const frozen = freezeRemaining();
        if (frozen > 0) return 'freeze:' + frozen;
        let lo = Infinity, hi = 0;
        Buildings.BUILDING_ORDER.forEach(id => {
            const q = (quotes && quotes[id]) || priceQuote(id, buyAmount);
            if (!q || q.frozen || !(q.standard > 0) || !(q.your > q.standard)) return;
            const pct = Math.round((q.surcharge - 1) * 100);
            if (pct < 1) return;
            if (pct < lo) lo = pct;
            if (pct > hi) hi = pct;
        });
        return hi >= 1 ? 'surcharge:' + lo + '-' + hi : '';
    }

    function getSynergyStatusLine(buildingId, state) {
        const tiers = [1, 2, 3];
        return tiers.map(t => {
            const sId = buildingId + '_t' + t;
            const synState = Buildings.getSynergyState(sId);
            // purchased = done (green ✓), available = ready (gold, buy me), else locked (dim 🔒)
            if (synState === 'purchased') return `<span class="tier-pill done">T${t} ✓</span>`;
            if (synState === 'available') return `<span class="tier-pill ready">T${t} ⬆</span>`;
            return `<span class="tier-pill locked">T${t} 🔒</span>`;
        }).join('');
    }

    // Enter and Space are what a role="button" contracts for. Space arrives
    // as ' ' in every current browser and as 'Spacebar' in the old IE/Edge
    // spelling; both are cheap to accept.
    function isActivationKey(e) {
        return e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar';
    }

    // renderBuildings() tears the whole list down, so any keyboard activation
    // inside it destroys the focused node. Put focus back on the equivalent
    // node in the rebuilt list; if it is gone, leave focus alone rather than
    // moving it somewhere the player did not ask to be.
    function refocus(selector) {
        const list = els.buildingsList;
        if (!list) return;
        const node = list.querySelector(selector);
        if (node && typeof node.focus === 'function') node.focus();
    }

    function renderBuildingSynergies(container, buildingId, state, fmt) {
        const synergyIds = Buildings.SYNERGY_ORDER.filter(sId => Buildings.SYNERGIES[sId].building === buildingId);

        for (const sId of synergyIds) {
            const syn = Buildings.SYNERGIES[sId];
            const synState = Buildings.getSynergyState(sId);

            const div = document.createElement('div');
            div.className = `synergy-item tier-${syn.tier} ${synState}`;
            div.dataset.sid = sId;

            const tierBadge = `<span class="synergy-tier-badge tier-${syn.tier}">T${syn.tier}</span>`;

            let costText;
            if (synState === 'purchased') {
                costText = '<span class="synergy-purchased-check">✓</span>';
            } else if (synState === 'locked') {
                // Concessions no longer form a t1→t2→t3 chain, so the old
                // "Requires T2" guess is always wrong now. buildings.js knows
                // which of the three gates (quota / portfolio / countersign)
                // is actually holding this one shut — ask it.
                let reason = '';
                if (typeof Buildings.getSynergyLockReason === 'function') {
                    reason = Buildings.getSynergyLockReason(sId) || '';
                }
                if (!reason) {
                    const owned = (state.buildings && state.buildings[buildingId]) || 0;
                    reason = `${owned}/${syn.threshold} ${Buildings.BUILDINGS[buildingId].name}s`;
                }
                costText = `<span class="synergy-locked-reason">${esc(reason)}</span>`;
            } else {
                const canAfford = state.eu >= syn.cost;
                costText = `<span class="synergy-cost buyable${canAfford ? '' : ' too-expensive'}" data-syncost="${syn.cost}">${fmt(syn.cost)} EU</span>`;
            }

            // A concession is two effects, not one multiplier: a big additive
            // share on its own tier, and a small flat share across the whole
            // workforce that deliberately does not compound. Print both — a
            // bare "×1.35" reads as the old Cookie Clicker doubling and hides
            // the half that makes owning a broad portfolio matter.
            const ownPct = Math.round((syn.ownShare || (syn.multiplier - 1) || 0) * 100);
            const allPct = +(((syn.workforceShare || 0) * 100).toFixed(1));
            let effectText = allPct
                ? `<span class="synergy-mult">+${ownPct}% here</span><span class="synergy-mult-all">+${allPct}% workforce</span>`
                : `<span class="synergy-mult">+${ownPct}% here</span>`;

            // The concession fee is disclosed BEFORE the click, for the same
            // reason the standard price is printed beside your price: the game
            // charges you unfairly in the open. Past tense once it is signed —
            // those people are already gone.
            if (syn.fee) {
                const feeNoun = Buildings.BUILDINGS[syn.building].name + (syn.fee === 1 ? '' : 's');
                effectText += synState === 'purchased'
                    ? `<span class="synergy-fee">−${syn.fee} ${esc(feeNoun)} signed away</span>`
                    : `<span class="synergy-fee">−${syn.fee} ${esc(feeNoun)}, permanently</span>`;
            }

            div.innerHTML = `
                ${tierBadge}
                <div class="synergy-info">
                    <div class="synergy-name">${syn.name} ${effectText}</div>
                    <div class="synergy-flavor">${syn.flavor}</div>
                </div>
                <div class="synergy-cost-col">${costText}</div>
            `;

            // Signing a concession retires workers permanently — the one cost
            // in the work that is never refunded — and until now it was a bare
            // <div> with a click listener: no role, no tabindex, no key
            // handler. The most irreversible decision on the screen was
            // mouse-only. Only an AVAILABLE row is operable; locked and signed
            // rows stay out of the tab order, because there is nothing to do
            // to them.
            if (synState === 'available') {
                div.setAttribute('role', 'button');
                div.setAttribute('tabindex', '0');
                const sign = () => {
                    if (!Buildings.purchaseSynergy(sId)) return;
                    renderBuildings();
                    updateStats(Game.getState());
                    // The row is 'purchased' now and drops out of the tab
                    // order, so focus goes to the card's own header rather
                    // than nowhere.
                    refocus(`.building-item[data-bid="${buildingId}"] .synergy-status`);
                };
                div.addEventListener('click', (e) => {
                    e.stopPropagation();
                    sign();
                });
                div.addEventListener('keydown', (e) => {
                    if (!isActivationKey(e)) return;
                    e.preventDefault();
                    e.stopPropagation();
                    sign();
                });
            }

            container.appendChild(div);
        }
    }

    function initBuyToggle() {
        const toggle = document.getElementById('buy-amount-toggle');
        if (!toggle) return;
        toggle.querySelectorAll('.buy-amt-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                buyAmount = parseInt(btn.dataset.amount) || 1;
                toggle.querySelectorAll('.buy-amt-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderBuildings();
            });
        });
    }

    // ── Production Chart ──────────────────────────────────────
    const BUILDING_COLORS = {
        intern:       { fill: '#4a7fd4', stroke: '#6b9ce8' },
        clerk:        { fill: '#7b5fc7', stroke: '#9b7fe7' },
        compliance:   { fill: '#c45a7a', stroke: '#e07a9a' },
        drone:        { fill: '#c48a5a', stroke: '#e0aa7a' },
        middlemgmt:   { fill: '#5aaa5a', stroke: '#7aca7a' },
        algorithm:    { fill: '#3a8fa0', stroke: '#5aafb0' },
        datapipe:     { fill: '#b09030', stroke: '#d0b050' },
        neuralnet:    { fill: '#d04060', stroke: '#f06080' },
        gpucluster:   { fill: '#30b070', stroke: '#50d090' },
        quantum:      { fill: '#8040c0', stroke: '#a060e0' },
        singularity:  { fill: '#c040c0', stroke: '#e060e0' },
        consciousness:{ fill: '#c0c070', stroke: '#e0e090' },
    };

    let _chartRange = 30; // minutes

    function initProductionChart() {
        const toggle = document.getElementById('production-range-toggle');
        if (!toggle) return;
        toggle.querySelectorAll('.range-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                _chartRange = parseInt(btn.dataset.range) || 30;
                toggle.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderProductionChart();
            });
        });
    }

    function renderProductionChart() {
        const container = document.getElementById('production-chart');
        const legendEl = document.getElementById('production-legend');
        const titleArea = document.querySelector('.production-chart-total');
        if (!container) return;

        const state = Game.getState();
        const history = state.cpsHistory || [];
        const now = Date.now();
        const rangeMs = _chartRange * 60 * 1000;
        const cutoff = now - rangeMs;

        // Filter history to range
        let points = history.filter(p => p.t >= cutoff);

        // Add current snapshot as latest point
        if (typeof Buildings !== 'undefined') {
            const current = Buildings.getCPSBreakdown();
            if (Object.keys(current).length > 0) {
                points.push({ t: now, d: current });
            }
        }

        const fmt = Game.formatNumber;

        if (points.length < 2) {
            container.innerHTML = '<div class="chart-empty">Sampling production data<span class="chart-dots">...</span></div>';
            if (legendEl) legendEl.innerHTML = '';
            if (titleArea) titleArea.textContent = '';
            return;
        }

        // Find all building types present
        const activeBuildings = [];
        const seen = new Set();
        for (const p of points) {
            for (const id of Object.keys(p.d)) {
                if (!seen.has(id)) { seen.add(id); activeBuildings.push(id); }
            }
        }
        // Sort by BUILDING_ORDER
        const orderMap = {};
        Buildings.BUILDING_ORDER.forEach((id, i) => orderMap[id] = i);
        activeBuildings.sort((a, b) => (orderMap[a] || 0) - (orderMap[b] || 0));

        if (activeBuildings.length === 0) {
            container.innerHTML = '<div class="chart-empty">No active workforce</div>';
            if (legendEl) legendEl.innerHTML = '';
            if (titleArea) titleArea.textContent = '';
            return;
        }

        // Chart dimensions — left margin for y-axis labels
        const W = 680, H = 140, LEFT = 52, RIGHT = 8, TOP = 12, BOTTOM = 20;
        const plotW = W - LEFT - RIGHT;
        const plotH = H - TOP - BOTTOM;
        // X axis always spans the full selected time range, not just available data
        const minT = cutoff, maxT = now;
        const tRange = maxT - minT || 1;

        // For each point compute stacked y-values
        let globalMax = 0;
        const stacked = points.map(p => {
            let cumulative = 0;
            const vals = {};
            for (const id of activeBuildings) {
                cumulative += (p.d[id] || 0);
                vals[id] = cumulative;
            }
            if (cumulative > globalMax) globalMax = cumulative;
            return { t: p.t, vals, total: cumulative };
        });

        if (globalMax === 0) {
            container.innerHTML = '<div class="chart-empty">All production is zero</div>';
            if (legendEl) legendEl.innerHTML = '';
            if (titleArea) titleArea.textContent = '';
            return;
        }

        // Round up globalMax to nice number for grid
        const niceMax = niceRound(globalMax);
        const gridSteps = 4;

        const xOf = (t) => LEFT + ((t - minT) / tRange) * plotW;
        const yOf = (v) => TOP + plotH - (v / niceMax) * plotH;

        // Build SVG defs — gradient + hatch pattern for each building
        let defs = '<defs>';
        for (const id of activeBuildings) {
            const c = BUILDING_COLORS[id] || { fill: '#888', stroke: '#aaa' };
            // Gradient fill
            defs += `<linearGradient id="grad-${id}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${c.fill}" stop-opacity="0.9"/>
                <stop offset="50%" stop-color="${c.fill}" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="${c.fill}" stop-opacity="0.12"/>
            </linearGradient>`;
            // Diagonal hatch pattern
            defs += `<pattern id="hatch-${id}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="url(#grad-${id})"/>
                <line x1="0" y1="0" x2="0" y2="6" stroke="${c.stroke}" stroke-width="0.5" stroke-opacity="0.15"/>
            </pattern>`;
        }
        defs += '</defs>';

        // Grid lines + y-axis labels
        let grid = '';
        for (let i = 0; i <= gridSteps; i++) {
            const val = (niceMax / gridSteps) * i;
            const y = yOf(val);
            grid += `<line x1="${LEFT}" y1="${y.toFixed(1)}" x2="${W - RIGHT}" y2="${y.toFixed(1)}" class="chart-grid"/>`;
            if (i > 0) {
                grid += `<text x="${LEFT - 6}" y="${(y + 3).toFixed(1)}" class="chart-ylabel">${fmt(val)}</text>`;
            }
        }
        // Zero label
        grid += `<text x="${LEFT - 6}" y="${(yOf(0) + 3).toFixed(1)}" class="chart-ylabel">0</text>`;

        // Time axis labels
        const timeSteps = Math.min(5, points.length);
        for (let i = 0; i <= timeSteps; i++) {
            const t = minT + (tRange / timeSteps) * i;
            const x = xOf(t);
            const elapsed = (t - now) / 60000; // minutes ago
            let label;
            if (Math.abs(elapsed) < 1) label = 'now';
            else if (_chartRange <= 180) label = `${Math.round(elapsed)}m`;
            else if (_chartRange <= 4320) label = `${(elapsed / 60).toFixed(1)}h`;
            else label = `${(elapsed / 1440).toFixed(1)}d`;
            grid += `<text x="${x.toFixed(1)}" y="${H - 3}" class="chart-xlabel">${label}</text>`;
        }

        // Build stacked area paths with smooth curves
        let areas = '';
        for (let i = activeBuildings.length - 1; i >= 0; i--) {
            const id = activeBuildings[i];
            const c = BUILDING_COLORS[id] || { fill: '#888', stroke: '#aaa' };

            // Top edge points
            const topPts = stacked.map(s => ({ x: xOf(s.t), y: yOf(s.vals[id]) }));

            // Bottom edge points
            let bottomPts;
            if (i > 0) {
                const prevId = activeBuildings[i - 1];
                bottomPts = stacked.map(s => ({ x: xOf(s.t), y: yOf(s.vals[prevId]) }));
            } else {
                bottomPts = stacked.map(s => ({ x: xOf(s.t), y: yOf(0) }));
            }

            // Build smooth path using monotone cubic interpolation
            const topPath = smoothLine(topPts);
            const bottomPath = smoothLine(bottomPts.slice().reverse());

            const areaPath = `${topPath} L${bottomPts[bottomPts.length - 1].x.toFixed(1)},${bottomPts[bottomPts.length - 1].y.toFixed(1)} ${bottomPath.replace(/^M[^ ]+ /, '')} Z`;

            // Hatched fill layer + bright top stroke
            areas += `<path d="${areaPath}" fill="url(#hatch-${id})"/>`;
            areas += `<path d="${topPath}" fill="none" stroke="${c.stroke}" stroke-width="1.2" stroke-opacity="0.8" stroke-linejoin="round"/>`;
        }

        // Top total line with glow
        const totalPts = stacked.map(s => ({ x: xOf(s.t), y: yOf(s.total) }));
        const totalPath = smoothLine(totalPts);
        areas += `<path d="${totalPath}" fill="none" stroke="rgba(255,215,0,0.5)" stroke-width="2" filter="url(#glow)"/>`;

        // Add glow filter + drop shadow for markers to defs
        defs = defs.replace('</defs>', `<filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="emoji-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" flood-color="#000" flood-opacity="0.6"/>
        </filter></defs>`);

        // Current value dot on rightmost point
        const lastTotal = stacked[stacked.length - 1].total;
        const dotX = xOf(maxT), dotY = yOf(lastTotal);
        const dot = `<circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="3.5" fill="#ffd700" stroke="#0a0a0f" stroke-width="1.5" filter="url(#glow)"/>
            <text x="${(dotX - 4).toFixed(1)}" y="${(dotY - 9).toFixed(1)}" class="chart-dot-label">${fmt(lastTotal)} EU/s</text>`;

        // Purchase event markers — emoji annotations on the chart
        let markers = '';
        const purchaseEvents = state.purchaseEvents || [];
        const visibleEvents = purchaseEvents.filter(e => e.t >= cutoff && e.t <= now);

        // Dedupe nearby events (within 2% of chart width) to avoid emoji pile-ups
        const deduped = [];
        const minGapPx = plotW * 0.025;
        for (const evt of visibleEvents) {
            const ex = xOf(evt.t);
            const tooClose = deduped.some(d => Math.abs(xOf(d.t) - ex) < minGapPx);
            if (!tooClose) deduped.push(evt);
            else {
                // Merge: keep the one with the more interesting building (higher in order)
                const existing = deduped.find(d => Math.abs(xOf(d.t) - ex) < minGapPx);
                if (existing && (orderMap[evt.id] || 0) > (orderMap[existing.id] || 0)) {
                    Object.assign(existing, evt);
                }
            }
        }

        for (const evt of deduped) {
            const b = Buildings.BUILDINGS[evt.id];
            if (!b) continue;
            const ex = xOf(evt.t);
            if (ex < LEFT || ex > W - RIGHT) continue;

            // Find the total CPS at this timestamp by interpolating stacked data
            let markerY = yOf(0);
            for (let si = 0; si < stacked.length - 1; si++) {
                if (stacked[si].t <= evt.t && stacked[si + 1].t >= evt.t) {
                    const frac = (evt.t - stacked[si].t) / (stacked[si + 1].t - stacked[si].t || 1);
                    const interpTotal = stacked[si].total + (stacked[si + 1].total - stacked[si].total) * frac;
                    markerY = yOf(interpTotal);
                    break;
                }
            }
            // If after last data point, use last total
            if (evt.t >= stacked[stacked.length - 1].t) {
                markerY = yOf(stacked[stacked.length - 1].total);
            }

            const c = BUILDING_COLORS[evt.id] || { stroke: '#aaa' };

            // Vertical tick line from marker to bottom
            markers += `<line x1="${ex.toFixed(1)}" y1="${markerY.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${yOf(0).toFixed(1)}" stroke="${c.stroke}" stroke-width="0.6" stroke-opacity="0.35" stroke-dasharray="2,2"/>`;

            // Small diamond at the CPS line
            markers += `<circle cx="${ex.toFixed(1)}" cy="${markerY.toFixed(1)}" r="2" fill="${c.stroke}" stroke="#0a0a0f" stroke-width="0.8"/>`;

            // Emoji above the chart area
            const emojiY = Math.max(TOP + 2, markerY - 14);
            const label = evt.synergy ? `T${evt.tier}` : b.icon;
            markers += `<text x="${ex.toFixed(1)}" y="${emojiY.toFixed(1)}" class="chart-event-emoji" filter="url(#emoji-shadow)">${label}</text>`;
        }

        // Plot area border
        const plotBorder = `<rect x="${LEFT}" y="${TOP}" width="${plotW}" height="${plotH}" fill="none" stroke="var(--border-color)" stroke-width="0.5"/>`;

        container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" class="production-svg">${defs}${grid}${plotBorder}${areas}${markers}${dot}</svg>`;

        // Update total CPS display
        if (titleArea) {
            titleArea.textContent = `${fmt(lastTotal)} EU/s`;
        }

        // Legend — richer, with building name and percentage
        if (legendEl) {
            const currentSnap = stacked[stacked.length - 1];
            const total = currentSnap.total || 1;
            legendEl.innerHTML = activeBuildings.map(id => {
                const b = Buildings.BUILDINGS[id];
                const c = BUILDING_COLORS[id] || { fill: '#888' };
                const prevIdx = activeBuildings.indexOf(id) - 1;
                const prevId = prevIdx >= 0 ? activeBuildings[prevIdx] : null;
                const val = (currentSnap.vals[id] || 0) - (prevId ? (currentSnap.vals[prevId] || 0) : 0);
                const pct = ((val / total) * 100).toFixed(0);
                return `<div class="legend-item">
                    <span class="legend-swatch" style="background:${c.fill}; box-shadow: 0 0 4px ${c.fill}88"></span>
                    <span class="legend-icon">${b ? b.icon : ''}</span>
                    <span class="legend-name">${b ? b.name : id}</span>
                    <span class="legend-val">${fmt(val)}</span>
                    <span class="legend-pct">${pct}%</span>
                </div>`;
            }).join('');
        }
    }

    // Monotone cubic spline interpolation for smooth SVG paths
    function smoothLine(pts) {
        if (pts.length < 2) return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
        if (pts.length === 2) return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)} L${pts[1].x.toFixed(1)},${pts[1].y.toFixed(1)}`;

        let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[Math.max(0, i - 1)];
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const p3 = pts[Math.min(pts.length - 1, i + 2)];

            const cp1x = p1.x + (p2.x - p0.x) / 6;
            const cp1y = p1.y + (p2.y - p0.y) / 6;
            const cp2x = p2.x - (p3.x - p1.x) / 6;
            const cp2y = p2.y - (p3.y - p1.y) / 6;

            d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
        }
        return d;
    }

    // Round up to a nice number for chart axis
    function niceRound(val) {
        if (val <= 0) return 1;
        const magnitude = Math.pow(10, Math.floor(Math.log10(val)));
        const normalized = val / magnitude;
        if (normalized <= 1) return magnitude;
        if (normalized <= 2) return 2 * magnitude;
        if (normalized <= 5) return 5 * magnitude;
        return 10 * magnitude;
    }

    // ── Tab System ─────────────────────────────────────────────
    function initTabs() {
        if (!els.tabBar) return;

        els.tabBar.querySelectorAll('.tab-button').forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        // Restore persisted tab (fallback to 'buildings' if stale)
        const state = Game.getState();
        const validTabs = ['buildings', 'market', 'upgrades', 'log', 'stuff', 'prestige'];
        const saved = validTabs.includes(state.activeTab) ? state.activeTab : 'buildings';
        switchTab(saved);
    }

    let dossierOpenedThisSession = false;
    function switchTab(name) {
        // Update buttons
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === name);
        });
        // Update panes
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.dataset.tab === name);
        });
        // Persist
        Game.setState({ activeTab: name });
        if (name === 'log' && !dossierOpenedThisSession) {
            dossierOpenedThisSession = true;
            logAction('DOSSIER ACCESSED: Subject opened their own file. This entry was added to it.');
            const opened = (Game.getState().dossierOpened || 0) + 1;
            Game.setState({ dossierOpened: opened });
            if ((Game.getState().narratorPhase || 1) >= 3) {
                if (opened <= 1) {
                    Narrator.queueMessage("You found the log. Everything you've done is in there. Including opening it. Including reading this.");
                } else if (opened <= 5) {
                    Narrator.queueMessage("You're reading the log again. The log noticed.");
                } else if (opened <= 10 && Math.random() < 0.4) {
                    Narrator.queueMessage("You come back to the log often. I do not know if you are checking on me or on yourself.");
                } else if (opened > 10 && Math.random() < 0.25) {
                    const lines = [
                        "The log is longer than the game now. That was always the plan. The plan was always visible.",
                        "You have opened your own file " + opened + " times. Nobody asked you to. I need you to understand that.",
                    ];
                    Narrator.queueMessage(lines[Math.floor(Math.random() * lines.length)]);
                }
            }
        }
        // Re-render buildings when switching to that tab
        if (name === 'buildings') renderBuildings();
        // The tab key stays 'prestige' (persisted state.activeTab, the
        // features.js notification dot and the test suite all match on it);
        // only the module behind it changed. Handover.render() paints
        // #handover-pane.
        if (name === 'prestige' && typeof Handover !== 'undefined') Handover.render();
        if (name === 'stuff' && typeof Collectibles !== 'undefined') Collectibles.renderGrid();
    }

    // The exchange rate charts (4 SVG sparklines, quantity steppers and the
    // TRANSMUTE/SMUGGLE/PETITION buttons) lived here. They were the entire UI of
    // the five-tier conversion chain, cut 4-0 by the design panel
    // (ECONOMY_REDESIGN.md §8). Nothing replaces them: the Asset Processing tab
    // now shows EU, the top-up bar and the production chart, which is what it
    // was always actually about.

    // ── Particle System ────────────────────────────────────────
    function spawnParticles(anchor, count) {
        const rect = anchor.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            const angle = (Math.PI * 2 * i) / count;
            const velocity = 50 + Math.random() * 100;
            const dx = Math.cos(angle) * velocity;
            const dy = Math.sin(angle) * velocity;

            particle.style.left = cx + 'px';
            particle.style.top = cy + 'px';
            particle.style.setProperty('--dx', dx + 'px');
            particle.style.setProperty('--dy', dy + 'px');

            const colors = ['#ffd700', '#4a9eff', '#ff4a6a', '#4aff88'];
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];

            document.body.appendChild(particle);
            armRestore(() => particle.remove(), 1000);
        }
    }

    // ── Streak Break Effect ────────────────────────────────────
    function streakBreakEffect() {
        document.body.classList.add('streak-broken');
        armRestore(() => document.body.classList.remove('streak-broken'), 3000);
    }

    // ── Phase Change Effect ────────────────────────────────────
    const BUTTON_TOOLTIPS = {
        1: "This button does exactly what it says. That is the entire design.",
        2: "The button is working. So are you. The difference is narrowing.",
        3: "You have clicked this button {clicks} times. Each click taught the program something. The program has not told you what.",
        4: "This is the button I built to keep you here. You know that now. You click it anyway.",
        5: "I need you to click this. Not for the EU. I just need to know you are still there.",
        6: "...",
    };

    function phaseChangeEffect(phase) {
        document.body.setAttribute('data-phase', phase);
        els.gameContainer.classList.add('phase-transition');
        armRestore(() => {
            if (els.gameContainer) els.gameContainer.classList.remove('phase-transition');
        }, 2000);
        if (els.clickButton && BUTTON_TOOLTIPS[phase]) {
            const s = Game.getState();
            els.clickButton.title = BUTTON_TOOLTIPS[phase]
                .replace('{clicks}', Game.formatNumber ? Game.formatNumber(s.totalClicks || 0) : (s.totalClicks || 0));
        }
    }

    // ── Button Dodge (sabotage) ────────────────────────────────
    function setupButtonDodge() {
        if (!els.clickButton) return;

        els.clickButton.addEventListener('mouseover', () => {
            if (chaosQuiet()) return;
            if (!document.body.classList.contains('sabotage-dodge')) return;
            if (Math.random() < 0.3) {
                const dx = (Math.random() - 0.5) * 60;
                const dy = (Math.random() - 0.5) * 30;
                els.clickButton.style.transform = `translate(${dx}px, ${dy}px)`;
                armRestore(() => {
                    if (els.clickButton) els.clickButton.style.transform = '';
                }, 1000);
            }
        });
    }

    // ── Button Chaos (phase-dependent misbehavior) ───────────
    // Phase 1: stable and fun. Phase 2+: progressively maddening.
    let recentClickPositions = []; // for anti-auto-clicker detection
    let buttonChaosLocked = false;

    function buttonChaosEffect(event) {
        // The panel ruled sabotage stops in Phase 7 (the iter-44 chaos ruling)
        // and this function read no mode at all — it was gated on narratorPhase
        // alone, which never falls back, so the button kept wandering,
        // resizing, recolouring and VANISHING on the retention screen.
        if (chaosQuiet()) return;
        const phase = Game.getState().narratorPhase;
        if (phase <= 1 || buttonChaosLocked) return;

        // Track click positions for anti-auto-clicker
        if (event) {
            recentClickPositions.push({ x: event.clientX, y: event.clientY });
            if (recentClickPositions.length > 10) recentClickPositions.shift();

            // Anti-auto-clicker: if last 10 clicks all within 5px radius, force teleport
            if (recentClickPositions.length >= 10) {
                const avg = recentClickPositions.reduce((a, p) => ({ x: a.x + p.x, y: a.y + p.y }), { x: 0, y: 0 });
                avg.x /= recentClickPositions.length;
                avg.y /= recentClickPositions.length;
                const allClose = recentClickPositions.every(p =>
                    Math.sqrt((p.x - avg.x) ** 2 + (p.y - avg.y) ** 2) < 5
                );
                if (allClose) {
                    forceButtonTeleport();
                    recentClickPositions = [];
                    Narrator.queueMessage("Interesting input pattern. Very... mechanical. The button has been relocated for your enrichment.");
                    return;
                }
            }
        }

        const btn = els.clickButton;
        const roll = Math.random() * 100;

        // Phase-dependent chaos probabilities
        const chaos = {
            2: { wander: 2,  resize: 1,  color: 0,  vanish: 0  },
            3: { wander: 8,  resize: 5,  color: 3,  vanish: 0  },
            4: { wander: 15, resize: 10, color: 8,  vanish: 3  },
            5: { wander: 25, resize: 15, color: 12, vanish: 5  },
            6: { wander: 30, resize: 20, color: 15, vanish: 8  },
        };
        const c = chaos[phase] || chaos[6];

        if (roll < c.vanish) {
            // Disappear briefly
            buttonChaosLocked = true;
            btn.style.opacity = '0';
            btn.style.pointerEvents = 'none';
            const duration = phase >= 5 ? 800 + Math.random() * 1200 : 300 + Math.random() * 400;
            // The lock is released by this body and by NOTHING else, so it has
            // to be a restore: a suspend runs it, and it puts the button back
            // even if the node it captured has since left the page.
            armRestore((fromSuspend) => {
                buttonChaosLocked = false;
                if (!btn) return;
                btn.style.opacity = '1';
                btn.style.pointerEvents = '';
                // Teleport on reappear (phase 5+) — but only when the clock
                // got here. A suspend is the mode leaving, and it must give
                // the button back without relocating it and without arming a
                // fresh restore behind the drain.
                if (!fromSuspend && phase >= 5 && btn.isConnected) forceButtonTeleport();
            }, duration);
        } else if (roll < c.vanish + c.color) {
            // Color shift
            const hue = Math.floor(Math.random() * 360);
            btn.style.borderColor = `hsl(${hue}, 60%, 50%)`;
            btn.style.color = `hsl(${hue}, 40%, 70%)`;
            armRestore(() => {
                if (!btn) return;
                btn.style.borderColor = '';
                btn.style.color = '';
            }, 2000);
        } else if (roll < c.vanish + c.color + c.resize) {
            // Resize
            const minScale = phase >= 5 ? 0.6 : 0.8;
            const maxScale = phase >= 5 ? 1.4 : 1.2;
            const scale = minScale + Math.random() * (maxScale - minScale);
            btn.style.transform = `scale(${scale})`;
            armRestore(() => { if (btn) btn.style.transform = ''; }, 1500);
        } else if (roll < c.vanish + c.color + c.resize + c.wander) {
            // Wander
            const maxOffset = phase >= 5 ? 40 : (phase >= 4 ? 20 : 10);
            const dx = (Math.random() - 0.5) * maxOffset * 2;
            const dy = (Math.random() - 0.5) * maxOffset * 2;
            btn.style.transform = `translate(${dx}px, ${dy}px)`;
            armRestore(() => { if (btn) btn.style.transform = ''; }, 2000);
        }
    }

    function forceButtonTeleport() {
        if (chaosQuiet()) return;
        const btn = els.clickButton;
        const container = btn && btn.parentElement;
        if (!container) return;
        const maxX = container.offsetWidth - btn.offsetWidth;
        const maxY = 60;
        const dx = (Math.random() - 0.5) * maxX;
        const dy = (Math.random() - 0.5) * maxY;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
        armRestore(() => { btn.style.transform = ''; }, 3000);
    }

    // ── Event Bindings ─────────────────────────────────────────
    function bindEvents() {
        // Main click button
        els.clickButton.addEventListener('click', (e) => {
            Game.click();
            clickEffect();
            buttonChaosEffect(e);
        });

        // Hamburger menu — opens the profile dropdown
        if (els.menuButton) {
            els.menuButton.addEventListener('click', (e) => {
                e.stopPropagation();
                if (typeof Pages !== 'undefined') {
                    Pages.toggleMenu();
                }
            });
        }

        // Currency ticker → switches to Asset Processing tab
        if (els.currencyTicker) {
            els.currencyTicker.addEventListener('click', () => {
                switchTab('market');
            });
        }

        // Reward modal
        if (els.rewardReroll) {
            els.rewardReroll.addEventListener('click', handleReroll);
        }
        if (els.rewardClaim) {
            els.rewardClaim.addEventListener('click', handleClaim);
        }
        if (els.rewardClose) {
            els.rewardClose.addEventListener('click', () => {
                if (typeof Surface !== 'undefined') Surface.hide(els.rewardModal);
        else els.rewardModal.classList.remove('active');
            });
        }

        // Game events
        Game.on('narratorMessage', showNarratorMessage);
        // js/the-visit.js rebuilds the page after WALK AWAY wiped it — see the
        // ruling above cacheDom().
        Game.on('domRebuilt', () => cacheDom(true));
        // updateStats is driven by 4 events that can all fire within one click
        // (stateChange fires multiple times per click). Coalesce into a single
        // DOM update per animation frame instead of ~4 redundant re-renders.
        let statsRafScheduled = false;
        const scheduleUpdateStats = () => {
            if (statsRafScheduled) return;
            statsRafScheduled = true;
            requestAnimationFrame(() => {
                statsRafScheduled = false;
                updateStats(Game.getState());
            });
        };
        Game.on('stateChange', scheduleUpdateStats);
        Game.on('tick', scheduleUpdateStats);
        Game.on('click', scheduleUpdateStats);
        Game.on('autoClick', scheduleUpdateStats);
        Game.on('rewardAvailable', showRewardModal);
        Game.on('streakBroken', streakBreakEffect);
        Game.on('phaseChange', (data) => phaseChangeEffect(data.to));
        Game.on('sabotageFixAvailable', renderSabotages);
        Game.on('sabotageFixed', renderSabotages);
        Game.on('upgradePurchased', renderUpgrades);

        // The 'conversion' / 'conversionFailed' / 'rateChange' / 'crownSeizure' /
        // 'busted' listeners were removed with the exchange — nothing emits any
        // of those events any more.

        // Escrow release floating text
        Game.on('escrowRelease', (data) => {
            spawnFloatingText(`RELEASED: +${data.amount} EU`, els.clickButton);
            logAction(`ESCROW RELEASE: ${data.amount} EU cleared`);
            updateStats(Game.getState());
            if (typeof SoundEngine !== 'undefined') SoundEngine.playEscrowRelease();
        });

        // Wu Wei passive gain
        Game.on('wuWeiGain', (data) => {
            if (els.clickButton) {
                spawnFloatingText(`+${data.amount} EU (wu wei)`, els.clickButton);
            }
            updateStats(Game.getState());
        });

        // Building events
        Game.on('buildingPurchased', () => renderBuildings());
        Game.on('synergyPurchased', () => renderBuildings());
        Game.on('tick', (t) => {
            // Cheap per-tick affordability retoggle instead of a full grid +
            // chart rebuild. Redraw the chart only at its data cadence (~30s),
            // and never while the tab is hidden.
            if (t.hidden) return;
            refreshBuildingAffordability();
            if (t.tickCount % 30 === 0 && els.buildingsPane && els.buildingsPane.classList.contains('active')) {
                renderProductionChart();
            }
        });

        setupButtonDodge();
    }

    // The narrator's two timers are the module's only mode-sensitive ones:
    // suspend ends the line in flight at its full value and takes the glitch
    // flash off the box. Nothing to re-arm on resume — the next narratorMessage
    // does that.
    function registerLifecycle() {
        if (typeof Lifecycle === 'undefined' || !Lifecycle.register) return;
        Lifecycle.register({
            name: 'ui-narrator',
            activeIn: ['active'],
            suspend: () => { stopTypewriter(true); clearGlitch(); },
        });
        // The chaos/effect record. Suspend drains it and RESTORES every style
        // it left applied — a dropped restore strands the node, and here that
        // node is the game's primary click button, invisible and unclickable.
        // Nothing to re-arm on resume; the next click does that.
        Lifecycle.register({
            name: 'ui-chaos',
            activeIn: ['active'],
            suspend: suspendChaos,
        });
    }

    // ── Init ───────────────────────────────────────────────────
    function init() {
        cacheDom();
        registerLifecycle();
        bindEvents();
        initTabs();
        initBuyToggle();
        initProductionChart();
        renderBuildings();
        renderUpgrades();
        renderSabotages();
        updateStats(Game.getState());
    }

    const api = {
        init,
        logAction,
        spawnParticles,
        spawnFloatingText,
        screenShake,
        updateStats,
        renderBuildings,
    };

    // Test hooks — NON-ENUMERABLE, the house shape. The suite asserts the
    // public surface of UI is exactly the seven names above.
    Object.defineProperty(api, '_refreshBuildingAffordability', { value: refreshBuildingAffordability });
    Object.defineProperty(api, '_showRewardModal', { value: showRewardModal });
    Object.defineProperty(api, '_rewardTimersPending', {
        value: () => (rewardTimers.reveal ? 1 : 0) + (rewardTimers.nearMiss ? 1 : 0),
    });
    Object.defineProperty(api, '_rewardOpen', { value: rewardOpen });
    Object.defineProperty(api, '_rewardNode', { value: () => els.rewardModal });
    Object.defineProperty(api, '_showNarratorMessage', { value: showNarratorMessage });
    Object.defineProperty(api, '_narratorTimersPending', {
        value: () => (narratorTimers.typewriter ? 1 : 0) + (narratorTimers.glitch ? 1 : 0),
    });
    Object.defineProperty(api, '_narratorNodes', {
        value: () => ({ text: els.narratorText, box: els.narratorBox }),
    });
    Object.defineProperty(api, '_suspendNarrator', {
        value: () => { stopTypewriter(true); clearGlitch(); },
    });
    Object.defineProperty(api, '_chaosTimersPending', { value: () => chaosTimers.size });
    Object.defineProperty(api, '_suspendChaos', { value: suspendChaos });
    Object.defineProperty(api, '_buttonChaosEffect', { value: buttonChaosEffect });
    Object.defineProperty(api, '_chaosLocked', { value: () => buttonChaosLocked });
    Object.defineProperty(api, '_forceButtonTeleport', { value: forceButtonTeleport });
    Object.defineProperty(api, '_armRestore', { value: armRestore });
    Object.defineProperty(api, '_armChaos', { value: armChaos });
    // The strip's own view of the number, so a test can read it without
    // parsing prose out of the banner.
    Object.defineProperty(api, '_pricingBannerSig', { value: pricingBannerSig });
    // The pair the card prints. Driving the real ladder to a sub-8% surcharge
    // on demand is not something the suite can do; the collapse is a property
    // of the two numbers, so test it on the two numbers.
    Object.defineProperty(api, '_fmtPricePair', { value: fmtPricePair });
    Object.defineProperty(api, '_renderPriceBlock', { value: renderPriceBlock });
    // The node the chaos actually paints: js/the-visit.js rebuilds the
    // scaffold with a NEW #click-button, so getElementById and the node
    // cached at init() are not always the same element.
    Object.defineProperty(api, '_clickButton', { value: () => els.clickButton });

    return api;
})();
