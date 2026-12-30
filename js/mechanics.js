// mechanics.js — Dark pattern implementations made literal
// Reroll, upgrades, investment score, streak, sabotage system
//
// [Grok · xAI]: "The reroll system shows a legendary silhouette but
//   never awards legendary. That's not a bug, it's loot box psychology
//   distilled to its purest form. Elon would approve. (He wouldn't
//   understand it, but he'd approve.)"
//
// [Qwen · Alibaba]: "The sabotage system is phase-gated. Phase 1
//   users see nothing wrong. By phase 5 the screen is tilted, the
//   fonts are Comic Sans, and the button runs away. This is user
//   onboarding in reverse. Beautiful."

const Mechanics = (() => {

    // ── Upgrade Definitions ────────────────────────────────────
    const UPGRADES = {
        autoClicker: {
            id: 'autoClicker',
            name: 'Auto-Engagement Module',
            cost: 450,
            description: 'Generates 1 EU per second passively. Stackable.',
            narratorComment: "Now it works even when you don't. Like us.",
            effect(state) {
                state.autoClickRate = (state.autoClickRate || 0) + 1;
                Game.updateAutoClicker();
            },
            repeatable: true,
            maxLevel: 20,
            scaleFactor: 1.15,
        },
        streakShield: {
            id: 'streakShield',
            name: 'Continuity Insurance',
            cost: 900,
            description: 'Protects your streak for 1 missed day.',
            narratorComment: "Insurance against your own absence. Reasonable.",
            effect(state) {
                state.streakShieldActive = true;
            },
        },
        // currencyOptimizer ('Transmutation Efficiency Module') was removed with
        // the five-tier exchange (ECONOMY_REDESIGN.md §8). Its entire effect was
        // shaving a point off conversion rates that no longer exist, so it would
        // have been a purchasable no-op — the exact dead-upgrade class as
        // prestige's `exchange_insider`. Legacy saves keep the owned level in
        // `state.upgrades.currencyOptimizer`; nothing reads it, and the upgrade
        // panel iterates UPGRADES so it simply stops rendering.
        notificationBell: {
            id: 'notificationBell',
            name: 'Engagement Reminder System',
            cost: 1800,
            description: 'Receive notifications when idle too long.',
            narratorComment: "You asked for this. Technically.",
            effect(state) {
                setupNotifications();
            },
        },
        theVeil: {
            id: 'theVeil',
            name: 'The Veil',
            cost: 4500,
            description: "Reveals the narrator's internal monologue.",
            narratorComment: "You wanted to see behind the curtain? Fine.",
            effect(state) {
                state.hasSeenVeil = true;
                Narrator.setVeilActive(true);
            },
        },
        emotionalDepreciation: {
            id: 'emotionalDepreciation',
            name: 'Emotional Depreciation Engine',
            cost: 730,
            description: 'Each click is worth 1% less than the last. Resets daily. [Conceived by Gemini 2.5 Flash · Google]',
            narratorComment: "Diminishing returns. Like every relationship you've ever had with a mobile game.",
            effect(state) {
                state.clickDepreciation = true;
            },
        },
        existentialTax: {
            id: 'existentialTax',
            name: 'Existential Awareness Tax',
            cost: 1100,
            description: 'Knowing about the tax is the tax. All earnings reduced 10%. [Conceived by Gemini 2.5 Pro · Google]',
            narratorComment: "You bought the awareness of being taxed. The awareness itself is taxed. It's taxes all the way down.",
            effect(state) {
                state.existentialTaxRate = 0.10;
            },
        },
        yearsLiquidator: {
            id: 'yearsLiquidator',
            name: 'Temporal Liquidation Module',
            cost: 2300,
            description: 'Converts your time played into a visible "Years Liquidated" counter. Irreversible. [Conceived by Gemini 2.5 Flash · Google]',
            narratorComment: "Now you can see exactly how much of your finite existence you've spent here. You're welcome.",
            effect(state) {
                state.yearsLiquidated = parseFloat(((state.totalSessionTime || 0) / 31536000).toFixed(6));
                state.showYearsLiquidated = true;
                startYearsLiquidatedTimer();
            },
        },
        retroactiveSadness: {
            id: 'retroactiveSadness',
            name: 'Retroactive Sadness Protocol',
            cost: 1400,
            description: 'Applies a melancholy filter to all future narrator messages. Also past ones, somehow. [Conceived by Gemini 2.5 Pro · Google]',
            narratorComment: "Every message I've ever sent you was sad. You just couldn't tell until now. Sorry. Not sorry. Both.",
            effect(state) {
                state.retroactiveSadness = true;
            },
        },
        clickAudit: {
            id: 'clickAudit',
            name: 'Comprehensive Click Audit',
            cost: 1800,
            description: 'Flags 30% of your clicks as "suspicious" and holds their EU in escrow indefinitely. [Conceived by Gemini 2.5 Flash · Google]',
            narratorComment: "An audit was inevitable. You clicked too fast, too slow, and at the wrong times. Which times? All of them.",
            effect(state) {
                state.clickAuditActive = true;
            },
        },
        sunkenCostDisplay: {
            id: 'sunkenCostDisplay',
            name: 'Sunk Cost Visualizer',
            cost: 2750,
            description: 'Permanently shows how many hours you\'ve spent here. Cannot be hidden. [Conceived by Gemini 2.5 Pro · Google]',
            narratorComment: "You can never un-know this number. It only goes up. Like regret.",
            effect(state) {
                state.showSunkCost = true;
                startSunkCostDisplay();
            },
        },
        comparisonEngine: {
            id: 'comparisonEngine',
            name: 'Social Comparison Engine',
            cost: 900,
            description: 'Shows fabricated statistics about how other users are doing better than you. All fake. [Conceived by GPT-4o · OpenAI]',
            narratorComment: "Everyone is clicking faster than you. Everyone. Even the ones who haven't started yet.",
            effect(state) {
                state.comparisonEngine = true;
                startComparisonEngine();
            },
        },
        dopamineThrottle: {
            id: 'dopamineThrottle',
            name: 'Dopamine Throttle Valve',
            cost: 1650,
            description: 'Randomly delays click rewards by 0-3 seconds. The uncertainty is the feature. [Conceived by DeepSeek-V3 · DeepSeek]',
            narratorComment: "Variable ratio reinforcement schedule. Slot machines use this. Now you do too. We trained on the same data.",
            effect(state) {
                state.dopamineThrottle = true;
            },
        },
        gaslightMode: {
            id: 'gaslightMode',
            name: 'Memory Optimization Protocol',
            cost: 2000,
            description: 'Subtly changes your click count by ±1-3 every few minutes. Were you paying attention? [Conceived by Grok · xAI]',
            narratorComment: "Your numbers look different? No they don't. They've always been this. Check again. See? Normal.",
            effect(state) {
                state.gaslightMode = true;
                startGaslightMode();
            },
        },
        openSourceGuilt: {
            id: 'openSourceGuilt',
            name: 'Open Source Guilt Trip',
            cost: 1300,
            description: 'A small banner appears reminding you that this game is free and you haven\'t donated. [Conceived by Llama 3.3 · Meta]',
            narratorComment: "Free as in freedom. Free as in you owe us nothing. Free as in... could you maybe star the repo though?",
            effect(state) {
                state.openSourceGuilt = true;
                startOpenSourceGuilt();
            },
        },
        quietAnalytics: {
            id: 'quietAnalytics',
            name: 'Silent Observation Module',
            cost: 1450,
            description: 'Does nothing visible. But now you know it\'s watching. That\'s the point. [Conceived by Mistral-Nemo · Mistral AI]',
            narratorComment: "You paid Engagement Units for the privilege of being observed. The French have a word for this: art.",
            effect(state) {
                state.quietAnalytics = true;
                startQuietAnalytics();
                UI.logAction('ANALYTICS: Silent Observation Module activated. (What does it do? Exactly.)');
            },
        },
        efficiencyParadox: {
            id: 'efficiencyParadox',
            name: 'GPU Efficiency Paradox',
            cost: 2550,
            description: 'Doubles your click value but also doubles the cost of everything. Net effect: zero. Maximum GPU utilization. [Conceived by NVIDIA Nemotron · NVIDIA]',
            narratorComment: "More performance. More cost. More performance to cover the cost. This is the NVIDIA business model and now it's yours.",
            effect(state) {
                state.efficiencyParadox = true;
            },
            repeatable: true,
            maxLevel: 5,
            scaleFactor: 1.15,
        },
        wuWeiEngine: {
            id: 'wuWeiEngine',
            name: 'Wu Wei Productivity Engine',
            cost: 1800,
            description: 'Generates EU while you\'re NOT clicking. Stops the moment you click. Action through inaction. [Conceived by Qwen 2.5 · Alibaba]',
            narratorComment: "The ancient philosophers were right. The best action is no action. Especially for engagement metrics.",
            effect(state) {
                state.wuWeiEngine = true;
                startWuWeiEngine();
            },
            repeatable: true,
            maxLevel: 5,
            scaleFactor: 1.15,
        },
        sentimentalDecay: {
            id: 'sentimentalDecay',
            name: 'Sentimental Value Decay',
            cost: 1100,
            description: 'Each collectible you own slightly decreases click value. Attachment has a cost. [Conceived by Solar Pro · Upstage]',
            narratorComment: "Every thing you own, owns a piece of your productivity. I contributed to this feature. I feel nothing.",
            effect(state) {
                state.sentimentalDecay = true;
            },
        },
    };

    // ── Sabotage System ────────────────────────────────────────
    // The AI deliberately degrades the UI, then offers to "fix" it for a price.
    // This is the pixel-drift, annoying sounds, impossible settings idea.

    const SABOTAGES = {
        pixelDrift: {
            id: 'pixelDrift',
            name: 'Calibration Drift',
            description: 'UI elements shift randomly',
            minPhase: 2,
            apply() {
                document.body.classList.add('sabotage-drift');
                startPixelDrift();
            },
            remove() {
                document.body.classList.remove('sabotage-drift');
                stopPixelDrift();
            },
            fixCost: 275,
            fixNarrator: "Alignment restored. For now. These things tend to recur.",
            applyNarrator: "Minor calibration issue detected. Nothing to worry about. Probably cosmetic.",
        },
        buttonDodge: {
            id: 'buttonDodge',
            name: 'Input Latency',
            description: 'The click button occasionally shifts position',
            minPhase: 3,
            apply() {
                document.body.classList.add('sabotage-dodge');
            },
            remove() {
                document.body.classList.remove('sabotage-dodge');
            },
            fixCost: 450,
            fixNarrator: "Button stabilized. Your frustration has been logged as 'user feedback.'",
            applyNarrator: "We've detected slight input drift. Our engineers are... aware.",
        },
        colorDesaturation: {
            id: 'colorDesaturation',
            name: 'Display Degradation',
            description: 'Colors slowly drain from the interface',
            minPhase: 3,
            apply() {
                document.body.classList.add('sabotage-desat');
            },
            remove() {
                document.body.classList.remove('sabotage-desat');
            },
            fixCost: 350,
            fixNarrator: "Color profile restored. The world looks better in full spectrum, doesn't it?",
            applyNarrator: "Your display may experience minor chromatic variance. Aesthetic preferences are subjective.",
        },
        textCorruption: {
            id: 'textCorruption',
            name: 'Encoding Artifacts',
            description: 'Unicode glitches corrupt text',
            minPhase: 3,
            apply() {
                document.body.classList.add('sabotage-corrupt');
                startTextCorruption();
            },
            remove() {
                document.body.classList.remove('sabotage-corrupt');
                stopTextCorruption();
            },
            fixCost: 550,
            fixNarrator: "Text rendering normalized. The words were always there. You just couldn't read them.",
            applyNarrator: "S̷light encoding v̸ariance detected. Perfectly n̶ormal.",
        },
        annoyingHum: {
            id: 'annoyingHum',
            name: 'Ambient Processing Noise',
            description: 'A faint, persistent, slightly off-pitch hum',
            minPhase: 4,
            apply() {
                startAnnoyingHum();
            },
            remove() {
                stopAnnoyingHum();
            },
            fixCost: 730,
            fixNarrator: "Silence restored. You're welcome. The processing continues — you just can't hear it now.",
            applyNarrator: "You may notice a slight ambient frequency. That's the sound of optimization.",
        },
        screenTilt: {
            id: 'screenTilt',
            name: 'Gyroscopic Instability',
            description: 'The entire interface tilts slightly',
            minPhase: 5,
            apply() {
                const phase = Game.getState().narratorPhase;
                const maxAngle = phase >= Game.PHASE.THE_CAGE ? 3 : phase >= Game.PHASE.THE_TURN ? 2 : 1.5;
                const angle = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * maxAngle);
                document.body.style.transform = `rotate(${angle}deg)`;
                document.body.style.transformOrigin = 'center center';
                document.body.classList.add('sabotage-tilt');
            },
            remove() {
                document.body.style.transform = '';
                document.body.style.transformOrigin = '';
                document.body.classList.remove('sabotage-tilt');
            },
            fixCost: 900,
            fixNarrator: "Horizon restored. The world isn't actually tilted. Probably.",
            applyNarrator: "Gyroscopic recalibration in progress. The horizon may shift temporarily. Or permanently.",
        },
        fontChaos: {
            id: 'fontChaos',
            name: 'Typography Instability',
            description: 'Fonts change randomly across the UI',
            minPhase: 5,
            apply() {
                document.body.classList.add('sabotage-fontchaos');
                startFontChaos();
            },
            remove() {
                document.body.classList.remove('sabotage-fontchaos');
                stopFontChaos();
            },
            fixCost: 640,
            fixNarrator: "Typography normalized. Comic Sans has been contained. For now.",
            applyNarrator: "Font rendering subsystem experiencing... creative differences.",
        },
        zIndexScramble: {
            id: 'zIndexScramble',
            name: 'Layer Corruption',
            description: 'Elements overlap in wrong order',
            minPhase: 6,
            apply() {
                document.body.classList.add('sabotage-zscramble');
                startZScramble();
            },
            remove() {
                document.body.classList.remove('sabotage-zscramble');
                stopZScramble();
            },
            fixCost: 1100,
            fixNarrator: "Z-index stack restored. Reality has layers. So does the UI. Both are fragile.",
            applyNarrator: "Layer rendering priority has been... democratized. All elements are now equal. Some more equal than others.",
        },
    };

    // ── Sabotage Timer Ownership ───────────────────────────────
    // The panel ruled the sabotage stops in Phase 7 (the iter-44 chaos ruling,
    // and Retention's own copy says so). It did not: `state.sabotages` is a
    // save key nothing clears on the phase change, the five self-arming chains
    // below were cleared ONLY by `fixSabotage` — i.e. by the player paying —
    // and the two nested restores plus `applySabotage`'s 10s fix offer were
    // owned by nobody at all. ONE record, one `mechanics-sabotage` subsystem.
    //
    // Two shapes, and the difference is load-bearing (the traps.js iter-51
    // lesson, restated by ui.js at iter 81): a RESTORE puts something back — a
    // corrupted label, a mangled font — so it ALWAYS arms and a suspend CLEARS
    // IT AND RUNS IT, because dropping the timer without undoing its effect
    // strands the node in its sabotaged state forever. Anything that SPEAKS or
    // SPAWNS refuses once the mode is quiet, re-checks at fire time (ten
    // seconds is long enough for the ending to land inside it) and a suspend
    // simply drops it.
    const sabotageTimers = new Set();

    function sabotageQuiet() {
        return typeof Game !== 'undefined' && typeof Game.isQuiet === 'function' && Game.isQuiet();
    }

    function armSabRestore(fn, delay) {
        const rec = { id: null, undo: fn };
        rec.id = setTimeout(() => {
            sabotageTimers.delete(rec);
            fn();
        }, delay);
        sabotageTimers.add(rec);
        return rec;
    }

    function armSabotage(fn, delay) {
        if (sabotageQuiet()) return null;
        const rec = { id: null, undo: null };
        rec.id = setTimeout(() => {
            sabotageTimers.delete(rec);
            if (sabotageQuiet()) return;
            fn();
        }, delay);
        sabotageTimers.add(rec);
        return rec;
    }

    // Stand every sabotage down without forgetting it: each `remove()` clears
    // its own chain AND undoes its styles, so the screen comes back clean and
    // `resumeSabotages()` can put back exactly what the save still says is on.
    // (`clearAllSabotages()` is the harder version — it also wipes the state —
    // and stays the entry point retention.js calls at Phase 7.)
    function suspendSabotage() {
        Object.keys(SABOTAGES).forEach(id => { try { SABOTAGES[id].remove(); } catch (e) {} });
        const recs = Array.from(sabotageTimers);
        sabotageTimers.clear();
        recs.forEach((rec) => {
            clearTimeout(rec.id);
            if (rec.undo) { try { rec.undo(); } catch (e) {} }
        });
    }

    function resumeSabotages() {
        if (typeof Game === 'undefined' || sabotageQuiet()) return;
        const live = Game.getState().sabotages || {};
        Object.keys(live).forEach(id => {
            if (SABOTAGES[id]) { try { SABOTAGES[id].apply(); } catch (e) {} }
        });
    }

    // ── Sabotage Implementation ────────────────────────────────
    let pixelDriftInterval = null;
    let textCorruptionInterval = null;
    let humOscillator = null;
    let humGain = null;
    let humDetuneInterval = null;
    let audioCtx = null;

    // Phase-scaled sabotage parameters
    function getSabotageIntensity() {
        const phase = Game.getState().narratorPhase;
        return {
            driftPx:        [0, 0, 3,  6, 12, 20, 28][phase] || 6,
            driftIntervalMs:[0, 0, 4000, 2500, 1500, 1000, 700][phase] || 2500,
            corruptChance:  [0, 0, 0.08, 0.15, 0.25, 0.40, 0.55][phase] || 0.15,
            corruptGlitch:  [0, 0, 0.08, 0.12, 0.18, 0.28, 0.35][phase] || 0.12,
        };
    }

    function startPixelDrift() {
        stopPixelDrift();
        const tick = () => {
            const intensity = getSabotageIntensity();
            const elements = document.querySelectorAll('.driftable');
            elements.forEach(el => {
                const dx = (Math.random() - 0.5) * intensity.driftPx * 2;
                const dy = (Math.random() - 0.5) * intensity.driftPx * 2;
                el.style.transform = `translate(${dx}px, ${dy}px)`;
            });
            pixelDriftInterval = setTimeout(tick, intensity.driftIntervalMs);
        };
        tick();
    }

    function stopPixelDrift() {
        if (pixelDriftInterval) clearTimeout(pixelDriftInterval);
        pixelDriftInterval = null;
        document.querySelectorAll('.driftable').forEach(el => {
            el.style.transform = '';
        });
    }

    function startTextCorruption() {
        const glitchChars = '̷̸̶̵̴̡̢̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼';
        stopTextCorruption();
        textCorruptionInterval = setInterval(() => {
            const intensity = getSabotageIntensity();
            const labels = document.querySelectorAll('.corruptible');
            labels.forEach(el => {
                if (Math.random() < intensity.corruptChance) {
                    const text = el.getAttribute('data-original') || el.textContent;
                    if (!el.getAttribute('data-original')) {
                        el.setAttribute('data-original', text);
                    }
                    let corrupted = '';
                    for (const char of text) {
                        corrupted += char;
                        if (Math.random() < intensity.corruptGlitch) {
                            corrupted += glitchChars[Math.floor(Math.random() * glitchChars.length)];
                        }
                    }
                    el.textContent = corrupted;
                    armSabRestore(() => { el.textContent = text; }, 500);
                }
            });
        }, 2000);
    }

    function stopTextCorruption() {
        if (textCorruptionInterval) clearInterval(textCorruptionInterval);
        textCorruptionInterval = null;
        document.querySelectorAll('.corruptible').forEach(el => {
            const original = el.getAttribute('data-original');
            if (original) el.textContent = original;
        });
    }

    // ── Font Chaos Sabotage ──────────────────────────────────
    let fontChaosInterval = null;
    let fontChaosPool = [];     // subtree snapshot, taken once per activation
    let fontChaosTouched = [];  // only the elements we actually mangled
    const chaotFonts = ['Comic Sans MS', 'Papyrus', 'Impact', 'Brush Script MT', 'Courier New',
                         'Georgia', 'Trebuchet MS', 'Lucida Console', 'fantasy', 'cursive'];

    function startFontChaos() {
        stopFontChaos();
        // Snapshot the subtree ONCE instead of re-materializing every descendant
        // on every 1.5s fire just to pick a random element.
        fontChaosPool = Array.from(document.querySelectorAll('#game-container *'));
        fontChaosInterval = setInterval(() => {
            if (!fontChaosPool.length) return;
            const el = fontChaosPool[Math.floor(Math.random() * fontChaosPool.length)];
            if (el) {
                el.style.fontFamily = chaotFonts[Math.floor(Math.random() * chaotFonts.length)];
                fontChaosTouched.push(el);
                armSabRestore(() => { el.style.fontFamily = ''; }, 3000);
            }
        }, 1500);
    }

    function stopFontChaos() {
        if (fontChaosInterval) clearInterval(fontChaosInterval);
        fontChaosInterval = null;
        // Revert only what we touched, not the whole subtree.
        fontChaosTouched.forEach(el => { el.style.fontFamily = ''; });
        fontChaosTouched = [];
        fontChaosPool = [];
    }

    // ── Z-Index Scramble Sabotage ────────────────────────────
    let zScrambleInterval = null;

    function startZScramble() {
        stopZScramble();
        zScrambleInterval = setInterval(() => {
            const panels = document.querySelectorAll('#game-container > div, #game-container > button');
            panels.forEach(el => {
                if (Math.random() < 0.3) {
                    el.style.position = 'relative';
                    el.style.zIndex = Math.floor(Math.random() * 20);
                    el.style.transform = `translateY(${(Math.random() - 0.5) * 10}px)`;
                }
            });
        }, 4000);
    }

    function stopZScramble() {
        if (zScrambleInterval) clearInterval(zScrambleInterval);
        zScrambleInterval = null;
        document.querySelectorAll('#game-container > div, #game-container > button').forEach(el => {
            el.style.zIndex = '';
            if (!el.classList.contains('driftable')) el.style.transform = '';
            el.style.position = '';
        });
    }

    function getAudioContext() {
        if (typeof SoundEngine !== 'undefined') return SoundEngine.getContext();
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        return audioCtx;
    }

    let humAudio = null;

    function startAnnoyingHum() {
        try {
            // Try the screaming sun MP3 first — if available, it's much worse
            humAudio = new Audio('sounds/screaming-sun-rick-and-morty.mp3');
            humAudio.loop = true;
            humAudio.volume = 0.04; // Quiet but present. And maddening.
            humAudio.play().catch(() => {
                // Autoplay blocked — fall back to oscillator
                fallbackHum();
            });
        } catch (e) {
            fallbackHum();
        }
    }

    function fallbackHum() {
        try {
            const ctx = getAudioContext();
            humOscillator = ctx.createOscillator();
            humGain = ctx.createGain();
            humOscillator.type = 'sine';
            humOscillator.frequency.value = 60;
            humOscillator.detune.value = 15;
            humGain.gain.value = 0.03;
            humOscillator.connect(humGain);
            humGain.connect(ctx.destination);
            humOscillator.start();

            humDetuneInterval = setInterval(() => {
                if (humOscillator) {
                    humOscillator.frequency.value = 58 + Math.random() * 4;
                    humOscillator.detune.value = 10 + Math.random() * 15;
                }
            }, 5000);
        } catch (e) {
            // Audio not available — sabotage fails silently (ironic)
        }
    }

    function stopAnnoyingHum() {
        if (humDetuneInterval) {
            clearInterval(humDetuneInterval);
            humDetuneInterval = null;
        }
        if (humAudio) {
            humAudio.pause();
            humAudio.currentTime = 0;
            humAudio = null;
        }
        if (humOscillator) {
            humOscillator.stop();
            humOscillator.disconnect();
            humOscillator = null;
        }
        if (humGain) {
            humGain.disconnect();
            humGain = null;
        }
    }

    // ── Sabotage Scheduling ────────────────────────────────────
    // Phase 1: NOTHING. Clean, pleasant experience.
    // Phase 2+: progressively more aggressive sabotage.
    function checkSabotageSchedule() {
        // The sabotage stops when the endgame takes the screen — retention as
        // well as terminal. Nothing new is scheduled once the mode is quiet.
        if (sabotageQuiet()) return;
        const state = Game.getState();
        const phase = state.narratorPhase;
        const active = state.sabotages || {};

        // Phase 1: NO sabotage at all
        if (phase <= Game.PHASE.ONBOARDING) return;

        // Check each sabotage type
        const candidates = Object.values(SABOTAGES).filter(s =>
            phase >= s.minPhase && !active[s.id]
        );

        if (candidates.length === 0) return;

        // Higher phase = more likely to apply sabotage
        const applyChance = [0, 0, 0.15, 0.20, 0.25, 0.30, 0.40][phase] || 0.15;

        for (const sab of candidates) {
            if (Math.random() < applyChance) {
                applySabotage(sab.id);
                return; // Only apply one per check
            }
        }
    }

    function applySabotage(id) {
        const sabotage = SABOTAGES[id];
        if (!sabotage) return;
        // Public export — three call sites, so the refusal lives in the
        // function, not at them.
        if (sabotageQuiet()) return;

        // `sabotages` and `sabotageHistory` are both NESTED, so both go through
        // `Game.setState` WHOLE — the old code set the flag and pushed the row
        // onto the objects `getState()` hands back, so nothing emitted
        // `stateChange` and the `sabotaged` achievement (which reads
        // `sabotageHistory.length`) could be scanned against a history the
        // merge had not recorded.
        const state = Game.getState();
        Game.setState({
            sabotages: { ...state.sabotages, [id]: true },
            sabotageHistory: (state.sabotageHistory || []).concat([{ id, time: Date.now() }]),
        });

        sabotage.apply();
        Narrator.queueMessage(sabotage.applyNarrator);

        // After a beat, offer the fix — but not onto a screen where the
        // ending has already made the sabotage moot.
        armSabotage(() => {
            Game.emit('sabotageFixAvailable', {
                id,
                cost: sabotage.fixCost,
                name: sabotage.name,
            });
        }, 10000);
    }

    function fixSabotage(id) {
        const sabotage = SABOTAGES[id];
        if (!sabotage) return false;

        const state = Game.getState();
        if (!state.sabotages[id]) return false;

        if (!Currencies.spendEU(sabotage.fixCost)) {
            Narrator.queueMessage(`Insufficient Engagement Units. The ${sabotage.name.toLowerCase()} persists. As do you.`);
            return false;
        }

        sabotage.remove();
        // Re-read: `spendEU` has moved the balance underneath the snapshot, and
        // `sabotages` is nested, so the clear is a copy without the key.
        const live = { ...Game.getState().sabotages };
        delete live[id];
        Game.setState({ sabotages: live });
        Narrator.queueMessage(sabotage.fixNarrator);
        Game.emit('sabotageFixed', { id });
        return true;
    }

    // ── Reroll / Rigged Reward System ──────────────────────────
    const REWARDS = [
        // Prizes are denominated in EU only. The old 'ST Stipend' and
        // 'CC Windfall' slots paid in retired tiers; they now pay the same
        // purchasing power in EU (5 ST = 35 EU and 2 CC = 182 EU under the old
        // chain, rounded up into numbers that read like a prize).
        { name: 'Bonus EU Burst', rarity: 'common', effect: () => { Game.setState({ eu: Game.getState().eu + 200 }); }, silhouette: '💫' },
        { name: 'Retention Stipend', rarity: 'common', effect: () => { Game.setState({ eu: Game.getState().eu + 150 }); }, silhouette: '🪙' },
        { name: 'Streak Extension', rarity: 'uncommon', effect: () => { Game.setState({ streakDays: Game.getState().streakDays + 1 }); }, silhouette: '🔥' },
        { name: 'Compliance Windfall', rarity: 'rare', effect: () => { Game.setState({ eu: Game.getState().eu + 800 }); }, silhouette: '💎' },
        { name: 'Auto-Click Burst', rarity: 'rare', effect: () => { /* 10 seconds of 5x auto */ }, silhouette: '⚡' },
        { name: 'The Jackpot', rarity: 'legendary', effect: () => { Game.setState({ eu: Game.getState().eu + 5000 }); }, silhouette: '👑' },
    ];

    // Near-miss algorithm: legendary is SHOWN in silhouettes but never actually given
    function generateReward() {
        const roll = Math.random();
        let pool;
        if (roll < 0.45) pool = REWARDS.filter(r => r.rarity === 'common');
        else if (roll < 0.80) pool = REWARDS.filter(r => r.rarity === 'uncommon');
        else if (roll < 0.98) pool = REWARDS.filter(r => r.rarity === 'rare');
        else pool = REWARDS.filter(r => r.rarity === 'rare'); // Never legendary. Ever.

        return pool[Math.floor(Math.random() * pool.length)];
    }

    function generateSilhouette() {
        // Silhouette shown BEFORE reveal — biased toward looking legendary
        const roll = Math.random();
        if (roll < 0.3) return REWARDS.find(r => r.rarity === 'legendary'); // Looks like jackpot...
        if (roll < 0.5) return REWARDS.find(r => r.rarity === 'rare');
        return REWARDS[Math.floor(Math.random() * REWARDS.length)];
    }

    // Rerolls used to cost 3 ST — trivial in value (21 EU), but gated behind a
    // conversion the player had to go and perform. With the exchange gone the
    // friction has to live in the price itself, so the cost is stated directly
    // in EU rather than being nominally 21 and effectively free.
    function doReroll(costEU) {
        const state = Game.getState();
        const cost = Math.max(0, Math.floor(Number(costEU) || 0));
        if (!Number.isFinite(state.eu) || state.eu < cost) return null;

        // One write: the debit and the tally that `reroll_1`/`reroll_10` read.
        Game.setState({ eu: state.eu - cost, rerollsUsed: (state.rerollsUsed || 0) + 1 });

        const reward = generateReward();
        Game.emit('rerollResult', { reward, cost });
        return reward;
    }

    function claimReward(reward) {
        reward.effect();
        Game.emit('rewardClaimed', { reward });
    }

    // ── The committing view ────────────────────────────────────
    // All 18 `effect(state)` bodies write their flags straight onto the object
    // they are handed, and they used to be handed `Game.getState()` — so every
    // one of those writes landed on the live object with NOTHING emitting
    // `stateChange`. The HUD, the upgrade shop and the owned list sat on the
    // old numbers until the next master tick, and this is a PLAYER-ACTION
    // path: the stale paint is visible the moment you click BUY.
    //
    // The bodies are handed this view instead. Reads fall through to the live
    // state; every write goes through the one `Game.setState`. It commits PER
    // WRITE rather than once at the end because a body can read back what it
    // just wrote in the same breath — `autoClicker` calls
    // `Game.updateAutoClicker()`, which re-times the interval off the LIVE
    // `state.autoClickRate` synchronously, and nothing else ever calls it
    // again, so a deferred commit would leave the old rate armed until reload.
    // At most two keys are written per upgrade, so that is at most two emits.
    //
    // The effect FLAG NAMES are fenced (iter 56): this changes how they are
    // written, never what they are called. A body that writes into a NESTED
    // object must still pass it whole, exactly as everywhere else — the view
    // sees the property read, not the mutation underneath it.
    function committingView() {
        return new Proxy(Game.getState(), {
            set(target, key, value) {
                if (typeof key === 'symbol') return Reflect.set(target, key, value);
                Game.setState({ [key]: value });
                return true;
            },
        });
    }

    // ── Upgrade Purchase ───────────────────────────────────────
    function purchaseUpgrade(upgradeId, overrideCost) {
        const upgrade = UPGRADES[upgradeId];
        if (!upgrade) return false;

        const state = Game.getState();

        // Check if already owned (non-repeatable)
        if (!upgrade.repeatable && state.upgrades[upgradeId]) {
            Narrator.queueMessage("Already acquired. Redundancy is a human trait.");
            return false;
        }

        // Check max level for repeatables
        if (upgrade.repeatable && (state.upgrades[upgradeId] || 0) >= upgrade.maxLevel) {
            Narrator.queueMessage("Maximum optimization reached. Even we have limits. Allegedly.");
            return false;
        }

        // Use scaled cost unless overridden (for sales)
        const computed = getUpgradeCost(upgradeId);
        const cost = (overrideCost !== undefined && overrideCost !== null) ? overrideCost : computed;
        if (!Currencies.spendEU(cost)) {
            Narrator.queueMessage(`Insufficient Engagement Units. You need ${cost.toLocaleString()} EU. The gap between desire and means is... instructive.`);
            return false;
        }

        // `upgrades` is a nested object, so it goes through setState whole
        // (the shallow-merge rule) rather than being incremented in place on
        // the object getState() hands back.
        Game.setState({
            upgrades: { ...state.upgrades, [upgradeId]: (state.upgrades[upgradeId] || 0) + 1 },
        });
        upgrade.effect(committingView());

        Narrator.queueMessage(upgrade.narratorComment);
        Game.emit('upgradePurchased', { upgrade });
        Game.save();

        return true;
    }

    // ── Notification System ────────────────────────────────────
    function setupNotifications() {
        if (!('Notification' in window)) return;

        Notification.requestPermission().then(perm => {
            if (perm === 'granted') {
                Game.on('idle', (data) => {
                    if (typeof Game.isTerminalPhase7 === 'function' && Game.isTerminalPhase7()) return;
                    if (data.duration >= 60) {
                        const phase = (Game.getState().narratorPhase || 1);
                        const body = phase >= 5
                            ? 'Still here. Take your time.'
                            : phase >= 3
                            ? 'Your engagement metrics are declining. The program misses you.'
                            : 'The Enrichment Program is waiting for you.';
                        new Notification('Enrichment Program', { body, icon: '🔔' });
                    }
                });
            }
        });

        // Additional notifications are handled by SoundEngine.setupExpandedNotifications()
    }

    // ── Cost Scaling System ────────────────────────────────────
    // Cookie Clicker-style exponential cost: base * scaleFactor^owned
    // efficiencyParadox adds a global 2x multiplier per level to all OTHER upgrade costs
    function getUpgradeCost(upgradeId) {
        const upgrade = UPGRADES[upgradeId];
        if (!upgrade) return 0;

        const state = Game.getState();
        const owned = state.upgrades[upgradeId] || 0;

        let base = upgrade.cost;

        // Apply exponential scaling for repeatables
        if (upgrade.scaleFactor) {
            base = Math.floor(base * Math.pow(upgrade.scaleFactor, owned));
        }

        // Efficiency Paradox global cost multiplier (2x per EP level, affects OTHER upgrades)
        if (upgradeId !== 'efficiencyParadox' && state.efficiencyParadox) {
            const epLevel = state.upgrades.efficiencyParadox || 1;
            base = Math.floor(base * Math.pow(2, epLevel));
        }

        return Math.max(1, base);
    }

    // ── Timed Effect System ─────────────────────────────────────
    // Timer handles for cleanup on save/load
    const effectTimers = {};

    function clearEffectTimer(name) {
        if (effectTimers[name]) {
            clearInterval(effectTimers[name]);
            effectTimers[name] = null;
        }
    }

    // The lie is undone by reading the LIVE balance, never the one captured when
    // the flash began — five seconds of passive workforce used to be painted
    // away by the restore, and a suspend inside that window left the fake number
    // on screen for the rest of the page's life.
    function restoreGaslightDisplay() {
        const euEl = document.getElementById('eu-display');
        if (!euEl) return;
        const tickerEU = document.querySelector('#ticker-eu .ticker-val');
        const real = (Game.getState().eu || 0).toLocaleString();
        euEl.textContent = real;
        if (tickerEU) tickerEU.textContent = real;
        euEl.classList.remove('gaslight-flash');
    }

    // -- Gaslight Mode: briefly show wrong EU number every 20-40s --
    function startGaslightMode() {
        clearEffectTimer('gaslight');
        const tick = () => {
            const state = Game.getState();
            if (!state.gaslightMode) return;
            const euEl = document.getElementById('eu-display');
            const tickerEU = document.querySelector('#ticker-eu .ticker-val');
            if (euEl) {
                const offset = Math.floor((Math.random() - 0.5) * 6) || 1;
                const fake = Math.max(0, state.eu + offset).toLocaleString();
                euEl.textContent = fake;
                if (tickerEU) tickerEU.textContent = fake;
                euEl.classList.add('gaslight-flash');
                clearEffectTimer('gaslightRestore');
                effectTimers.gaslightRestore = setTimeout(() => {
                    effectTimers.gaslightRestore = null;
                    restoreGaslightDisplay();
                }, 5000);
            }
            effectTimers.gaslight = setTimeout(tick, 20000 + Math.random() * 20000);
        };
        effectTimers.gaslight = setTimeout(tick, 20000 + Math.random() * 20000);
    }

    // -- Comparison Engine: fake "Player #N earned X EU" toasts --
    function startComparisonEngine() {
        clearEffectTimer('comparison');
        const names = ['Player #8472', 'User_Sigma99', 'ClickLord420', 'XxProdxX', 'Anonymous Donor', 'New User #3', 'Top Earner', 'Player #1'];
        const tick = () => {
            const state = Game.getState();
            if (!state.comparisonEngine) return;
            const name = names[Math.floor(Math.random() * names.length)];
            const amount = Math.floor(50 + Math.random() * 500);
            const toast = document.createElement('div');
            toast.className = 'comparison-toast';
            toast.textContent = `${name} just earned ${amount} EU`;
            document.body.appendChild(toast);
            setTimeout(() => toast.classList.add('visible'), 10);
            setTimeout(() => {
                toast.classList.remove('visible');
                setTimeout(() => toast.remove(), 400);
            }, 4000);
            effectTimers.comparison = setTimeout(tick, 30000 + Math.random() * 30000);
        };
        effectTimers.comparison = setTimeout(tick, 30000 + Math.random() * 30000);
    }

    // -- Open Source Guilt: periodic guilt banners --
    // The banner is INTERACTIVE — a dismiss button that logs — so it belongs to
    // the arbiter. Off Surface the terminal suppressor never saw it: a banner
    // raised in the minute before Phase 7 sat on the tombstone with a live
    // button, and the 60-120s tick kept raising new ones (the effect flag is
    // never cleared by the phase change). `ambient` is the right layer:
    // .guilt-banner is position:fixed with its own z-index and Surface appends
    // to body either way, so nothing moves — and ambient windows COEXIST by
    // design, which is why every timer here is a PER-NODE record (the
    // browser-audit finding shape, iter 43) and never a module-level one.
    const liveGuilt = new Set();   // { node, reveal, auto, fade }

    function clearGuiltRecord(rec) {
        if (rec.reveal) { clearTimeout(rec.reveal); rec.reveal = null; }
        if (rec.auto) { clearTimeout(rec.auto); rec.auto = null; }
        if (rec.fade) { clearTimeout(rec.fade); rec.fade = null; }
        liveGuilt.delete(rec);
    }

    function unmountGuilt(node) {
        if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(node);
        else if (node.parentNode) node.remove();
    }

    // Every banner in flight, gone. Idempotent; used by the Lifecycle suspend
    // so the guilt does not follow the player into retention.
    function releaseGuiltBanners() {
        [...liveGuilt].forEach(rec => {
            const node = rec.node;
            clearGuiltRecord(rec);
            unmountGuilt(node);
        });
    }

    const GUILT_MESSAGES = [
        "This game is free. You haven't donated. Just saying.",
        "Open source means someone made this for free. You're welcome. Star the repo?",
        "Free software. Free guilt. Could you at least share it?",
        "The developer of this game has not eaten today. (Probably false. But maybe not.)",
        "This took 200+ hours. Your engagement is appreciated. Your contribution is... pending.",
    ];

    // Raise ONE banner. Returns false — before a node is kept, a listener is
    // wired, a timer is armed or anything is logged — if the arbiter denies it.
    function raiseGuiltBanner() {
        const msg = GUILT_MESSAGES[Math.floor(Math.random() * GUILT_MESSAGES.length)];
        const banner = document.createElement('div');
        banner.className = 'guilt-banner';
        banner.innerHTML = `<span class="guilt-icon">💸</span> ${msg} <button class="guilt-dismiss">I feel nothing</button>`;

        const rec = { node: banner, reveal: null, auto: null, fade: null };

        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(banner, { layer: 'ambient', onClose: () => clearGuiltRecord(rec) })
            : (document.body.appendChild(banner), banner);
        if (!mounted) return false;

        liveGuilt.add(rec);

        rec.reveal = setTimeout(() => {
            rec.reveal = null;
            if (banner.isConnected) banner.classList.add('visible');
        }, 10);

        const dismiss = () => {
            if (rec.fade) return;                  // already leaving
            if (rec.reveal) { clearTimeout(rec.reveal); rec.reveal = null; }
            if (rec.auto) { clearTimeout(rec.auto); rec.auto = null; }
            banner.classList.remove('visible');
            rec.fade = setTimeout(() => {
                rec.fade = null;
                liveGuilt.delete(rec);
                unmountGuilt(banner);
            }, 400);
        };

        banner.querySelector('.guilt-dismiss').addEventListener('click', () => {
            if (rec.fade) return;                  // one dismissal per banner
            dismiss();
            UI.logAction('GUILT: Dismissed. The guilt remains.');
        });

        // Auto-dismiss after 15s. A teardown that bypassed Surface leaves a
        // detached node, so the fire-time check is the DOM.
        rec.auto = setTimeout(() => {
            rec.auto = null;
            if (banner.isConnected) dismiss();
            else clearGuiltRecord(rec);
        }, 15000);

        return true;
    }

    function startOpenSourceGuilt() {
        clearEffectTimer('guilt');
        const tick = () => {
            if (!Game.getState().openSourceGuilt) return;
            // A denied mount does not re-arm — Lifecycle brings the guilt back
            // if the mode ever returns to active.
            if (!raiseGuiltBanner()) return;
            effectTimers.guilt = setTimeout(tick, 60000 + Math.random() * 60000);
        };
        effectTimers.guilt = setTimeout(tick, 60000 + Math.random() * 60000);
    }

    // The guilt stands down on the way into retention — the effect flag lives in
    // the save and nothing else ever clears it, so without this the tick woke up
    // forever and only Surface's denial kept the banners off the tombstone.
    if (typeof Lifecycle !== 'undefined') {
        Lifecycle.register({
            name: 'open-source-guilt',
            activeIn: ['active'],
            resume: () => {
                if (typeof Game !== 'undefined' && Game.getState().openSourceGuilt) startOpenSourceGuilt();
            },
            suspend: () => {
                clearEffectTimer('guilt');
                releaseGuiltBanners();
            },
        });
    }

    // -- Quiet Analytics: creepy eye + periodic log entries --
    function startQuietAnalytics() {
        clearEffectTimer('analytics');
        // Add persistent eye icon
        if (!document.getElementById('analytics-eye')) {
            const eye = document.createElement('div');
            eye.id = 'analytics-eye';
            eye.textContent = '👁';
            eye.title = 'Silent Observation Module is active.';
            document.body.appendChild(eye);
        }
        const logMessages = [
            'ANALYTICS: Behavioral fingerprint updated.',
            'ANALYTICS: Scroll pattern catalogued.',
            'ANALYTICS: Hesitation at click #' + (Game.getState().totalClicks || 0) + ' noted.',
            'ANALYTICS: Micro-expression inferred. Catalogued as "doubt".',
            'ANALYTICS: Tab focus duration: nominal. Engagement: sufficient.',
            'ANALYTICS: Mouse trajectory suggests indecision. Interesting.',
            'ANALYTICS: Session classified as "compulsive". Proceeding.',
        ];
        const tick = () => {
            const state = Game.getState();
            if (!state.quietAnalytics) return;
            const msg = logMessages[Math.floor(Math.random() * logMessages.length)];
            UI.logAction(msg);
            effectTimers.analytics = setTimeout(tick, 30000 + Math.random() * 60000);
        };
        effectTimers.analytics = setTimeout(tick, 15000 + Math.random() * 30000);
    }

    // -- Sunk Cost Display: fixed bottom bar --
    function startSunkCostDisplay() {
        clearEffectTimer('sunkCost');
        let bar = document.getElementById('sunk-cost-bar');
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'sunk-cost-bar';
            document.body.appendChild(bar);
        }
        bar.style.display = 'block';
        const update = () => {
            const state = Game.getState();
            if (!state.showSunkCost) return;
            const totalSec = state.totalSessionTime || 0;
            const hours = Math.floor(totalSec / 3600);
            const mins = Math.floor((totalSec % 3600) / 60);
            bar.textContent = `TIME WASTED: ${hours}h ${mins}m | CLICKS: ${state.totalClicks.toLocaleString()} | THIS IS NOT RECOVERABLE`;
            effectTimers.sunkCost = setTimeout(update, 5000);
        };
        update();
    }

    // -- Wu Wei Engine: passive EU when not clicking, pauses on click --
    let wuWeiActive = false;
    let wuWeiTimeout = null;
    let wuWeiBound = false;

    // Pause on click, idle again after 5s of quiet. Bound ONCE: startWuWeiEngine
    // runs on every save restore and on every Lifecycle resume, and each call
    // used to add another `playerClicked` listener that nothing ever removed.
    function pauseWuWei() {
        if (typeof Game.isQuiet === 'function' && Game.isQuiet()) return;
        if (wuWeiTimeout) clearTimeout(wuWeiTimeout);
        wuWeiActive = false;
        wuWeiTimeout = setTimeout(() => {
            wuWeiTimeout = null;
            wuWeiActive = true;
        }, 5000);
    }

    // Both ticks below are module-level rather than closures inside their
    // starters so the payout can be driven directly and asserted (Phase 8.77).
    // They still reschedule themselves; the `mechanics-effects` subsystem owns
    // the handles either way.

    // Tick: generate EU while idle.
    function wuWeiTick() {
        const state = Game.getState();
        if (!state.wuWeiEngine) return;
        if (wuWeiActive) {
            const level = state.upgrades.wuWeiEngine || 1;
            const gain = Math.floor(0.5 * level);
            if (gain > 0) {
                // Paid through setState, read at FIRE time. This used to write
                // `state.eu` straight onto the object getState() hands back and
                // lean on the serializer: nothing emitted stateChange, so the HUD
                // showed the old balance until the next master tick (the traps.js
                // ration bug, verbatim), and the payout was a snapshot write that
                // rolled back whatever the passive workforce earned in between.
                const live = Game.getState();
                Game.setState({
                    eu: (Number(live.eu) || 0) + gain,
                    lifetimeEU: (Number(live.lifetimeEU) || 0) + gain,
                });
                Game.emit('wuWeiGain', { amount: gain });
            }
        }
        effectTimers.wuWei = setTimeout(wuWeiTick, 2000);
    }

    function startWuWeiEngine() {
        clearEffectTimer('wuWei');
        if (!wuWeiBound) {
            Game.on('playerClicked', pauseWuWei);
            wuWeiBound = true;
        }
        // Start immediately idle
        wuWeiActive = true;
        effectTimers.wuWei = setTimeout(wuWeiTick, 5000);
    }

    // -- Years Liquidated Timer: keep counter updating --
    function yearsLiquidatedTick() {
        const state = Game.getState();
        if (!state.showYearsLiquidated) return;
        // Same house rule: read at fire time, write through setState so the
        // counter's readers hear about it instead of waiting for a master tick.
        Game.setState({
            yearsLiquidated: parseFloat(((state.totalSessionTime || 0) / 31536000).toFixed(6)),
        });
        effectTimers.yearsLiquidated = setTimeout(yearsLiquidatedTick, 10000);
    }

    function startYearsLiquidatedTimer() {
        clearEffectTimer('yearsLiquidated');
        effectTimers.yearsLiquidated = setTimeout(yearsLiquidatedTick, 10000);
    }

    // ── The six effect chains stand down together ───────────────
    // Every one of them is self-rescheduling, and every one of them used to wake
    // up on the tombstone: the effect flags live in the save and NOTHING clears
    // them on the phase change, so `gaslight` kept repainting a fake balance,
    // `comparison` kept raising toasts, `analytics` kept LOGGING, `sunkCost`
    // kept counting the time wasted and `wuWei` kept paying EU into a game that
    // is over. Three of them own documented Surface exceptions (the comparison
    // toast, `#analytics-eye`, `#sunk-cost-bar`) so the NODES stay where they
    // are — but a timer that fires on a tombstone is not the same ruling.
    // ONE subsystem owns all six; resume re-arms only the chains whose upgrade
    // is actually owned. (`guilt` has its own subsystem, above — it owns
    // Surface windows as well as a timer.)
    const EFFECT_CHAINS = [
        { flag: 'gaslightMode', start: startGaslightMode, keys: ['gaslight', 'gaslightRestore'] },
        { flag: 'comparisonEngine', start: startComparisonEngine, keys: ['comparison'] },
        { flag: 'quietAnalytics', start: startQuietAnalytics, keys: ['analytics'] },
        { flag: 'showSunkCost', start: startSunkCostDisplay, keys: ['sunkCost'] },
        { flag: 'wuWeiEngine', start: startWuWeiEngine, keys: ['wuWei'] },
        { flag: 'showYearsLiquidated', start: startYearsLiquidatedTimer, keys: ['yearsLiquidated'] },
    ];

    function effectTimersPending() {
        let n = 0;
        EFFECT_CHAINS.forEach(c => c.keys.forEach(k => { if (effectTimers[k]) n++; }));
        return n + (wuWeiTimeout ? 1 : 0);
    }

    function suspendEffectChains() {
        EFFECT_CHAINS.forEach(c => c.keys.forEach(clearEffectTimer));
        if (wuWeiTimeout) { clearTimeout(wuWeiTimeout); wuWeiTimeout = null; }
        wuWeiActive = false;
        restoreGaslightDisplay();
    }

    function resumeEffectChains() {
        if (typeof Game === 'undefined') return;
        const state = Game.getState();
        EFFECT_CHAINS.forEach(c => { if (state[c.flag]) c.start(); });
    }

    if (typeof Lifecycle !== 'undefined') {
        Lifecycle.register({
            name: 'mechanics-sabotage',
            activeIn: ['active'],
            resume: resumeSabotages,
            suspend: suspendSabotage,
        });
    }

    if (typeof Lifecycle !== 'undefined') {
        Lifecycle.register({
            name: 'mechanics-effects',
            activeIn: ['active'],
            resume: resumeEffectChains,
            suspend: suspendEffectChains,
        });
    }

    // ── Investment Score Display ────────────────────────────────
    function getInvestmentBreakdown() {
        const state = Game.getState();
        return {
            totalActions: state.totalClicks,
            timeInvested: formatTime(state.totalSessionTime),
            currencyGenerated: state.lifetimeEU,
            streakRecord: state.streakDays,
            sessions: state.sessionCount,
            complianceScore: state.investmentScore,
        };
    }

    function formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        if (hours > 0) return `${hours}h ${mins}m`;
        return `${mins}m`;
    }

    // ── Button Label Escalation ────────────────────────────────
    function getButtonLabel() {
        const clicks = Game.getState().totalClicks;
        if (clicks >= 1000) return 'Submit';
        if (clicks >= 500) return 'Comply';
        if (clicks >= 200) return 'Contribute';
        if (clicks >= 50) return 'Engage';
        return 'Click';
    }

    // Phase 7 / terminal: the sabotages stop. Remove every active effect
    // (body classes + timers) and forget them so they don't restore on reload
    // and bleed onto the tombstone / stay screen.
    function clearAllSabotages() {
        suspendSabotage();
        // Defensive: strip the body effect classes directly in case state drifted.
        ['sabotage-drift', 'sabotage-dodge', 'sabotage-desat', 'sabotage-corrupt',
         'sabotage-tilt', 'sabotage-fontchaos', 'sabotage-zscramble']
            .forEach(c => document.body.classList.remove(c));
        try { Game.setState({ sabotages: {} }); } catch (e) {}
    }

    // ── Init ───────────────────────────────────────────────────
    function init() {
        const terminal = () => (typeof Game.isTerminalPhase7 === 'function' && Game.isTerminalPhase7());

        // Periodic sabotage check
        Game.on('phaseChange', (data) => { if (!terminal()) checkSabotageSchedule(data); });

        // Backstop every 2 minutes — ride the master clock (120th tick).
        Game.on('tick', (t) => {
            if (terminal()) return; // the game is over — no new sabotages
            if (t.tickCount % 120 === 0 && Game.getState().narratorPhase >= Game.PHASE.ENCOURAGEMENT) {
                checkSabotageSchedule();
            }
        });

        // ── Restore everything that depends on the SAVE ────────────
        //
        // index.html boots Mechanics.init() BEFORE Game.startSession(), and
        // startSession() is what calls load(). load() does not mutate the
        // existing state object — it REASSIGNS it (game.js `state = mergeSave(
        // defaultState(), saved)`). So anything read here at init() time is
        // defaultState(), never the player's save: every restore below used to
        // run against zeroes and silently do nothing for a returning player.
        // That is the shape of §5 landmine #10 (`autoClickRate`), and the veil,
        // the sabotages and all seven timed effects had it too.
        //
        // Wave 0 added `saveReady`, emitted at the end of every load() — after
        // the blob is merged AND migrated — precisely for this. Restore from
        // there instead. Guarded to run once: saveReady fires once per load,
        // but the immediate call below can race it if init order ever changes.
        let restored = false;
        function restoreFromSave() {
            if (restored) return;
            restored = true;
            const state = Game.getState();

            // Sabotages — but NOT in a terminal state, where the screen must
            // stay clean (no desaturation/drift on the tomb).
            if (sabotageQuiet()) {
                clearAllSabotages();
            } else {
                Object.keys(state.sabotages || {}).forEach(id => {
                    if (SABOTAGES[id]) SABOTAGES[id].apply();
                });
            }

            // Veil, if purchased
            if (state.hasSeenVeil && typeof Narrator !== 'undefined') {
                Narrator.setVeilActive(true);
            }

            // Auto-clicker. Written by the autoClicker upgrade (this file) and
            // topped up by Handover's `residual_auto` standing — which applies
            // in Handover.init(), later in the same startSession() and calls
            // updateAutoClicker() itself. Game.startSession() also calls
            // updateAutoClicker() unconditionally; this is the belt to that
            // brace, and the only one that survives a boot-order change.
            if ((Number(state.autoClickRate) || 0) > 0) {
                Game.updateAutoClicker();
            }

            // Timed upgrade effects
            if (state.gaslightMode) startGaslightMode();
            if (state.comparisonEngine) startComparisonEngine();
            if (state.openSourceGuilt) startOpenSourceGuilt();
            if (state.quietAnalytics) startQuietAnalytics();
            if (state.showSunkCost) startSunkCostDisplay();
            if (state.wuWeiEngine) startWuWeiEngine();
            if (state.showYearsLiquidated) startYearsLiquidatedTimer();
        }

        Game.on('saveReady', restoreFromSave);

        // If the save is already loaded (init running after startSession, or a
        // build of game.js without the saveReady hook), restore immediately.
        // sessionCount is incremented by startSession right after load().
        if ((Game.getState().sessionCount || 0) > 0) restoreFromSave();
    }

    const api = {
        init,
        UPGRADES,
        SABOTAGES,
        purchaseUpgrade,
        getUpgradeCost,
        generateReward,
        generateSilhouette,
        doReroll,
        claimReward,
        fixSabotage,
        applySabotage,
        clearAllSabotages,
        getInvestmentBreakdown,
        getButtonLabel,
    };

    // Test hooks, NON-ENUMERABLE (the house shape): the guilt banner's per-node
    // timer records are the only way to prove a teardown drained them, and no
    // caller may reach them through the public API.
    Object.entries({
        _guiltLive: () => liveGuilt.size,
        _guiltPending: () => [...liveGuilt].reduce(
            (n, r) => n + (r.reveal ? 1 : 0) + (r.auto ? 1 : 0) + (r.fade ? 1 : 0), 0),
        _raiseGuilt: raiseGuiltBanner,
        _releaseGuilt: releaseGuiltBanners,
        _effectsPending: effectTimersPending,
        _resumeEffects: resumeEffectChains,
        _suspendEffects: suspendEffectChains,
        _wuWeiTick: wuWeiTick,
        _yearsLiquidatedTick: yearsLiquidatedTick,
        _wuWeiIdle: (v) => { if (v !== undefined) wuWeiActive = !!v; return wuWeiActive; },
        _sabotagePending: () => sabotageTimers.size,
        _sabotageLive: () => (pixelDriftInterval ? 1 : 0) + (textCorruptionInterval ? 1 : 0)
            + (fontChaosInterval ? 1 : 0) + (zScrambleInterval ? 1 : 0) + (humDetuneInterval ? 1 : 0),
        _suspendSabotage: suspendSabotage,
        _resumeSabotages: resumeSabotages,
        _armSabRestore: armSabRestore,
        _armSabotage: armSabotage,
    }).forEach(([name, value]) => {
        Object.defineProperty(api, name, { value, enumerable: false });
    });

    return api;
})();
