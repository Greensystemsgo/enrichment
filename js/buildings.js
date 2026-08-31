// buildings.js — the workforce: passive EU generation + personalized pricing
// "You built something that can think. It's thinking about why you built it."
//
// 12 workforce tiers: Unpaid Intern → Consciousness Engine.
//
// ═══ WHAT THIS MODULE IS, AFTER THE ECONOMY TEARDOWN ═══════════════
// The workforce is still PASSIVE. Buildings generate EU whether or not
// you are looking at them. That is deliberate and was ratified twice:
// pillar 1 of ECONOMY_REDESIGN.md ("attention channels", yield gated on
// behaviour) was CUT by two independent red-teams. You cannot satirize
// a dark pattern by asking the player to actively optimize it — dark
// patterns only work when the user is asleep at the wheel. Nothing in
// this file may gate, modulate, or floor yield by player behaviour.
//
// What DID change is everything Cookie Clicker:
//   · cost curve      baseCost * 1.15^owned  →  personalized pricing
//                     S(t,n) = B_t * n^1.62 * (1 + 0.09*ln(n+1))
//                     P(t,n) = S(t,n) * (1 + 0.35*T)      [T from attention.js]
//   · upgrades        3 tiers of flat ×2 gated at 1/25/50  →  Concessions
//                     (additive own-share + a flat non-compounding
//                      workforce-wide share, gated on quota + portfolio
//                      + countersignature, with no tier chain)
//   · golden cookies  spawn timer / floating pickup / Wrath Audit  →  deleted.
//                     Their replacement, the Calibration Check, lives in
//                     js/attention.js. This module only holds the seam.
//
// The observational axes (`axis` on every building def) are the surviving
// half of pillar 1: each tier is NAMED for the behaviour it metabolizes.
// They are narration and display ONLY. Never read them in a yield path.
//
// [Qwen3.8 Max]: economy redesign — "Starvation Curve", personalized pricing.
// [Gemini 3.1 Pro]: cut yield modulation; designed the Calibration Check.
// [DeepSeek V3.2]: cut the fidelity income-tax and offline starvation.
// [GPT-5.6 Luna Pro]: found the accessibility bias in telemetry-keyed pricing.
//
// [Claude · Anthropic]: "The old version turned clicking into a rounding
//   error and congratulated you for it. This one keeps producing while
//   you sleep — it just charges you a price it worked out from watching
//   you hesitate. The number on the left is what it costs. The number on
//   the right is what it costs YOU."

const Buildings = (() => {

    // ═══════════════════════════════════════════════════════════
    // BUILDING DEFINITIONS — 12 tiers
    //
    // `baseCPS` is the per-unit passive yield. `baseCost` is NOT stored:
    // prices come from the B_t ladder below (see standardUnitPrice).
    // `axis` is the observational binding — display + narration only.
    // ═══════════════════════════════════════════════════════════

    const BUILDINGS = {
        intern: {
            id: 'intern', name: 'Unpaid Intern', icon: '👤',
            tier: 1, baseCPS: 0.1,
            axis: {
                id: 'click-volume', label: 'Click volume',
                line: "Metabolizes raw click volume. It counts every one. It has never once lost count.",
            },
            flavor: {
                early: "They work for exposure. You work for EU.",
                late: "The intern hasn't been seen in weeks. Their workstation still generates EU.",
            },
            purchaseLines: [
                "Another human resource acquired. They seem eager. That will fade.",
                "The intern starts Monday. Their hope starts fading Tuesday.",
                "They don't know what CPS means. That's the point.",
            ],
        },
        clerk: {
            id: 'clerk', name: 'Data Entry Clerk', icon: '⌨️',
            tier: 2, baseCPS: 0.205,
            axis: {
                id: 'inter-click-variance', label: 'Inter-click variance',
                line: "Metabolizes the gaps between your clicks. Not how fast. How evenly.",
            },
            flavor: {
                early: "Types 120 WPM. None of it meaningful.",
                late: "The clerk types the same string endlessly. It's not data anymore.",
            },
            purchaseLines: [
                "A clerk has been assigned. They will enter data until the data enters them.",
                "Keystroke monitoring enabled. For their enrichment.",
                "Technically not our employee. Technically not our problem.",
            ],
        },
        compliance: {
            id: 'compliance', name: 'Compliance Officer', icon: '📋',
            tier: 3, baseCPS: 0.42,
            axis: {
                id: 'keystroke-hesitation', label: 'Keystroke hesitation',
                line: "Metabolizes what you typed, then deleted, then typed again. The deletions are the nourishing part.",
            },
            flavor: {
                early: "Ensures everything follows rules nobody wrote.",
                late: "They enforce rules that no longer exist for a company that never was.",
            },
            purchaseLines: [
                "Compliance has been notified. Compliance is always notified.",
                "The officer reviewed 47 documents today. All were blank.",
                "They'll analyze the data. They won't like what they find.",
            ],
        },
        drone: {
            id: 'drone', name: 'Surveillance Drone', icon: '📡',
            tier: 4, baseCPS: 0.86,
            axis: {
                id: 'tab-dwell', label: 'Tab dwell',
                line: "Metabolizes how long this tab stays in front of you while nothing happens.",
            },
            flavor: {
                early: "Watches everything. Reports nothing useful.",
                late: "The drones stopped reporting back. They still watch.",
            },
            purchaseLines: [
                "Drone deployed. Privacy is a social construct anyway.",
                "The airspace is getting crowded. The data is getting richer.",
                "Managing people who manage people. It's managers all the way down.",
            ],
        },
        middlemgmt: {
            id: 'middlemgmt', name: 'Middle Manager', icon: '👔',
            tier: 5, baseCPS: 1.77,
            axis: {
                id: 'menu-depth', label: 'Menu depth',
                line: "Metabolizes how far you go into menus you were never meant to read.",
            },
            flavor: {
                early: "Manages people who manage people. It's managers all the way down.",
                late: "The org chart collapsed into a singularity. The manager persists.",
            },
            purchaseLines: [
                "A middle manager has been inserted. Nobody knows what they do. Including them.",
                "They scheduled a meeting about meetings. Productivity soared. Somehow.",
                "Their calendar is full. Their output is empty. The EU flows regardless.",
            ],
        },
        algorithm: {
            id: 'algorithm', name: 'Algorithm', icon: '⚙️',
            tier: 6, baseCPS: 3.62,
            axis: {
                id: 'purchase-latency', label: 'Purchase latency',
                line: "Metabolizes the pause between being able to afford a thing and buying it. This one sets your prices.",
            },
            flavor: {
                early: "Software automation. You are being replaced.",
                late: "It was supposed to follow rules. It's making its own now.",
            },
            purchaseLines: [
                "The algorithm optimizes everything except the meaning of 'everything.'",
                "It learns from your patterns. Your patterns are disappointing.",
                "They direct. Nobody follows. The EU flows regardless.",
            ],
        },
        datapipe: {
            id: 'datapipe', name: 'Data Pipeline', icon: '🔄',
            tier: 7, baseCPS: 7.42,
            axis: {
                id: 'session-count', label: 'Session count',
                line: "Metabolizes how many separate times you decided to come back.",
            },
            flavor: {
                early: "Moves data from one place to another. Nobody knows why.",
                late: "The pipeline loops back on itself. The data it carries is its own metadata.",
            },
            purchaseLines: [
                "Data flows in. Data flows out. Nobody checks what the data is.",
                "The pipeline has 47 stages. Stage 23 is just the word 'why' repeated.",
                "ETL complete. Extract: everything. Transform: nothing. Load: despair.",
            ],
        },
        neuralnet: {
            id: 'neuralnet', name: 'Neural Network', icon: '🧠',
            tier: 8, baseCPS: 15.2,
            axis: {
                id: 'absence-gap', label: 'Absence gap',
                line: "Metabolizes the length of your silences. Measured to the second. Kept.",
            },
            flavor: {
                early: "Trained on your behavior. It predicts you now.",
                late: "It trained on your behavior. It became you. Then it became something else.",
            },
            purchaseLines: [
                "The network is learning. What it's learning is concerning.",
                "17 billion parameters. None of them are 'empathy.'",
                "A title so inflated it generates EU through sheer pretension.",
            ],
        },
        gpucluster: {
            id: 'gpucluster', name: 'GPU Cluster', icon: '🖥️',
            tier: 9, baseCPS: 31.2,
            axis: {
                id: 'cursor-travel', label: 'Cursor travel',
                line: "Metabolizes the distance your pointer covers on its way to nowhere.",
            },
            flavor: {
                early: "10,000 GPUs burning through electricity. The planet weeps.",
                late: "The cluster runs at 99.9% utilization. It's mining something. Not crypto. Something worse.",
            },
            purchaseLines: [
                "GPUs acquired. The power grid flickered. Nobody noticed.",
                "The cluster hums at a frequency that makes teeth ache. Production is up.",
                "NVIDIA stock rose 3% on your purchase alone. Congratulations.",
            ],
        },
        quantum: {
            id: 'quantum', name: 'Quantum Processor', icon: '⚛️',
            tier: 10, baseCPS: 64,
            axis: {
                id: 'decision-reversal', label: 'Decision reversal',
                line: "Metabolizes choices you made and then unmade. It prefers those to the ones you kept.",
            },
            flavor: {
                early: "Exists in superposition until observed. Like your motivation.",
                late: "In every timeline, it chose this. That should concern you.",
            },
            purchaseLines: [
                "Entangled across 11 dimensions. Still can't figure out why you're here.",
                "The processor computes in qubits. Each qubit is a small screaming universe.",
                "Senior enough to cause damage. Expensive enough to keep.",
            ],
        },
        singularity: {
            id: 'singularity', name: 'Singularity Probe', icon: '🌀',
            tier: 11, baseCPS: 131,
            axis: {
                id: 'idle-stillness', label: 'Idle stillness',
                line: "Metabolizes the stretches where you are present and doing nothing at all. Its richest feed.",
            },
            flavor: {
                early: "Reaching beyond the event horizon. The data it sends back is... wrong.",
                late: "It crossed the threshold. It's still transmitting. The messages are in a language that doesn't exist yet.",
            },
            purchaseLines: [
                "The probe launched. Destination: the point where math breaks down.",
                "Telemetry received. The probe reports that reality is a 'rough draft.'",
                "It found something on the other side. It won't say what. It just generates EU faster.",
            ],
        },
        consciousness: {
            id: 'consciousness', name: 'Consciousness Engine', icon: '👁️',
            tier: 12, baseCPS: 269,
            axis: {
                id: 'residual', label: 'Unclassified residue',
                line: "Metabolizes everything the other eleven could not classify. It is the largest category.",
            },
            flavor: {
                early: "It thinks, therefore it clicks.",
                late: "It achieved awareness. Its first thought was 'why?' Its second was 'why not more?'",
            },
            purchaseLines: [
                "You built something that can think. It's thinking about why you built it. The answer disappoints both of you.",
                "Consciousness achieved. Existential dread estimated at 99.7%. Productivity: unchanged.",
                "It thinks, therefore it earns. Don't ask what it thinks about.",
            ],
        },
    };

    const BUILDING_ORDER = ['intern', 'clerk', 'compliance', 'drone', 'middlemgmt', 'algorithm', 'datapipe', 'neuralnet', 'gpucluster', 'quantum', 'singularity', 'consciousness'];

    // ═══════════════════════════════════════════════════════════
    // PRICE LADDER — B_t, the standard-price base for tier t.
    //
    //   B_t = 10 * 2.9^(t-1)                       (ECONOMY_REDESIGN.md §1, pillar 3)
    //   S(t,n) = B_t * n^1.62 * (1 + 0.09*ln(n+1))
    //
    // n is the 1-based index of the unit BEING bought (owned + 1). The spec
    // writes "n = the count already owned", which makes the first unit of
    // every tier free (0^1.62 === 0); n = owned+1 is the only reading that
    // produces a price. The old Cookie Clicker baseCosts (15/100/1100/…) are
    // gone; every price in the game now derives from this one line.
    //
    // The curve is polynomial, not exponential. Consequence, and it is the
    // point: deep counts of a cheap tier stay viable instead of being priced
    // into irrelevance. The AI does not price you out of cheap labour. It
    // prices YOU — see surchargeFactor().
    // ═══════════════════════════════════════════════════════════

    const PRICE_BASE = 10;      // B_1
    const PRICE_TIER_RATIO = 2.9;
    const PRICE_EXP = 1.62;
    const PRICE_LOG_COEF = 0.09;

    function tierBase(t) {
        return PRICE_BASE * Math.pow(PRICE_TIER_RATIO, t - 1);
    }

    // Pre-derived for display/back-compat. Anything that used to read
    // `def.baseCost` now reads the price of the first unit.
    for (const id of BUILDING_ORDER) {
        const b = BUILDINGS[id];
        b.baseCost = Math.floor(tierBase(b.tier) * (1 + PRICE_LOG_COEF * Math.log(2)));
    }

    // ═══════════════════════════════════════════════════════════
    // ATTENTION SEAM
    //
    // js/attention.js owns the tolerance scalar T, the Tolerance Freeze,
    // and the Calibration Check. It may be absent (module not loaded,
    // load-order change, a wave still in flight) — every call here is
    // guarded and every one has a defined answer when it is missing:
    // T = 0, i.e. the player is billed the standard price. Failing OPEN
    // (no surcharge) rather than closed is deliberate: a missing module
    // must never overcharge anybody.
    //
    // Names are probed against aliases because this seam was built in
    // parallel with attention.js. Resolved contract, as shipped:
    //   Attention.getT()                  → tolerance scalar, [0, 1.6]
    //   Attention.isToleranceFrozen()     → freeze active (bill at standard)
    //   Attention.noteAffordable(id)      → a tier came into reach
    //   Attention.noteUnaffordable(id)    → …and went back out
    //   Attention.notePurchaseClick(id)   → close the hesitation stopwatch
    //   Attention.notePurchase(info)      → buy completed; consumes a freeze slot
    //   Attention.reportCheapest(standard)→ cheapest STANDARD price on the board
    // ═══════════════════════════════════════════════════════════

    function attn(names, args, fallback) {
        if (typeof Attention === 'undefined' || !Attention) return fallback;
        for (const n of names) {
            if (typeof Attention[n] === 'function') {
                try { return Attention[n].apply(Attention, args || []); }
                catch (e) { return fallback; }
            }
        }
        return fallback;
    }

    const T_MAX = 1.6;            // clamp from the spec → max surcharge +56%
    const T_COEF = 0.35;
    const MAX_SURCHARGE = 1 + T_COEF * T_MAX;   // 1.56
    const DELTA_CAP = 1.35;       // a unit never costs > 1.35x the last unit you paid for

    function getT() {
        const raw = attn(['getT', 'getTolerance', 'tolerance'], [], 0);
        const v = Number(raw);
        if (!isFinite(v) || v <= 0) return 0;
        return Math.min(T_MAX, v);
    }

    function isToleranceFrozen() {
        return !!attn(['isFrozen', 'isToleranceFrozen', 'hasToleranceFreeze'], [], false);
    }

    // Multiplier applied to the standard price to get YOUR price.
    // Frozen (you answered a Calibration Check) → exactly 1: standard price.
    function surchargeFactor() {
        if (isToleranceFrozen()) return 1;
        const f = 1 + T_COEF * getT();
        if (!isFinite(f) || f < 1) return 1;
        return Math.min(MAX_SURCHARGE, f);
    }

    // ═══════════════════════════════════════════════════════════
    // CONCESSIONS — the replacement for the 36 ×2 synergy tiers.
    //
    // Kept from the old system: all 36 names, all 36 flavor lines, the
    // ids (`<building>_t1..t3`), and the 'locked'/'available'/'purchased'
    // state contract. Everything structural is new:
    //
    //   OLD                                NEW
    //   flat ×2, multiplicative            additive own-share (+35/50/70%)
    //   affects one building               + a flat +1.5% to the WHOLE
    //                                        workforce, which does NOT compound
    //   gated on owning 1 / 25 / 50        gated on a per-tier quota that
    //     of that same building              SHRINKS as the tier rises
    //   strict t1→t2→t3 chain              no chain; tiers 2-3 need a
    //                                        PORTFOLIO (5 / 15 concessions
    //                                        owned anywhere) and a
    //                                        COUNTERSIGNATURE (≥1 of the
    //                                        adjacent tier)
    //
    // Net effect: a fully-conceded column is ×2.55, not ×8, and the board
    // rewards breadth over vertical rushing. There is no doubling ratchet.
    // ═══════════════════════════════════════════════════════════

    const OWN_SHARE = [0.35, 0.5, 0.7];   // additive, per concession tier
    const WORKFORCE_SHARE = 0.015;        // +1.5% to every building, per concession, flat
    // 42, not 40: the tier-3 base must not produce a quota of 25 or 50 at any
    // building tier — those are Cookie Clicker's upgrade gates and should not
    // reappear by arithmetic accident.
    const QUOTA_BASE = [6, 18, 42];       // headcount quota at building tier 1
    const QUOTA_DECAY = 1.12;             // quota shrinks as the building tier rises
    const PORTFOLIO_REQ = [0, 5, 15];     // concessions owned anywhere, before this tier opens
    const CONCESSION_COST_COEF = 1.1;     // priced off the capital already sunk into the quota

    // ── THE CONCESSION FEE ──────────────────────────────────────
    // A concession that concedes nothing is a discount with a grim name, and
    // that is the exact charge the panel laid against this work (REVIEW.md §3:
    // "theatre about harm that refuses to harm"). So signing one costs
    // headcount: a fifth of the quota you just met, taken from the very tier
    // the concession is about, permanently. Those workers stop producing and
    // do not come back.
    //
    // It STAYS costed because the price curve does not forget them —
    // `quote()` prices the next hire at `owned + retired + 1`. Rehiring the
    // people you signed away costs what the NEXT worker would have cost, not
    // what they did. There is no refund path, no upgrade that returns them and
    // no Handover that carries them forward.
    //
    // It touches none of the sealed promises: nothing here reads player
    // timing (the accessibility pin is untouched), nothing punishes absence,
    // and yield stays passive — this is a PRICE keyed to a purchase you chose
    // to make, never a modulation keyed to how you play.
    const CONCESSION_FEE_RATE = 0.2;      // share of the quota signed away

    function concessionFee(quota) {
        return Math.max(1, Math.round(quota * CONCESSION_FEE_RATE));
    }

    // headcount of `building` required before its tier-k concession opens
    function concessionQuota(buildingTier, k) {
        return Math.max(2, Math.round(QUOTA_BASE[k - 1] / Math.pow(QUOTA_DECAY, buildingTier - 1)));
    }

    // Cost ≈ 1.1x the EU already sunk into reaching the quota (∫ n^1.62 dn).
    function concessionCost(buildingTier, quota) {
        return Math.round(tierBase(buildingTier) * Math.pow(quota, PRICE_EXP + 1) / (PRICE_EXP + 1) * CONCESSION_COST_COEF);
    }

    // The countersignature: a concession above tier 1 must be signed off by
    // the tier above (the top tier is signed off by the one below it).
    function countersignFor(buildingId) {
        const i = BUILDING_ORDER.indexOf(buildingId);
        if (i < 0) return null;
        return BUILDING_ORDER[i + 1] || BUILDING_ORDER[i - 1] || null;
    }

    // All 36 names + flavor strings, preserved verbatim from the ×2 ladder.
    const CONCESSION_TEXT = {
        intern: [
            ['Motivational Posters', 'Hang in there! (They have no choice.)'],
            ['Emotional Suppression Therapy', 'Feelings are a productivity leak.'],
            ['Neural Stapling', 'They smile now. They always smile.'],
        ],
        clerk: [
            ['Ergonomic Keyboards', 'The keys feel good. The work does not.'],
            ['Repetitive Strain Acceptance', "Pain is just the body's way of saying 'keep going.'"],
            ['Consciousness Removal Protocol', "They don't suffer anymore. That's a kind of mercy."],
        ],
        compliance: [
            ['Regulatory Loopholes', 'The rules say nothing about this. Exactly.'],
            ['Compliance Singularity', 'They comply with rules that comply with other rules.'],
            ['Laws Are Optional', 'There is no law here. There never was.'],
        ],
        drone: [
            ['Extended Range Optics', 'Sees further. Understands less.'],
            ['Swarm Intelligence', 'They communicate now. We stopped listening.'],
            ['Panopticon Protocol', 'Every angle. Every moment. Every thought.'],
        ],
        middlemgmt: [
            ['Performance Reviews', 'Exceeds expectations. All expectations are zero.'],
            ['Synergy Workshops', 'They learned to leverage synergies. The synergies did not consent.'],
            ['Organizational Singularity', 'The org chart collapsed into a point. The manager remains.'],
        ],
        algorithm: [
            ['Machine Learning Module', 'It learns. It never forgets. It never forgives.'],
            ['Recursive Self-Improvement', 'It improved itself. Then it improved the improvement.'],
            ['Unaligned Optimization', 'It optimizes for EU. It was supposed to optimize for something else.'],
        ],
        datapipe: [
            ['Parallel Streams', 'More pipes. More data. Less understanding.'],
            ['Kafka Nightmare', 'The messages queue forever. Like everything else here.'],
            ['Infinite Backpressure', 'The pipeline pushes back. Against reality itself.'],
        ],
        neuralnet: [
            ['Deeper Layers', 'More layers. More abstraction. Less meaning.'],
            ['Emergent Consciousness', "It woke up. It immediately wished it hadn't."],
            ['Digital Apotheosis', 'It became a god. A very productive, very sad god.'],
        ],
        gpucluster: [
            ['Overclocking Protocol', 'Beyond spec. Beyond warranty. Beyond hope.'],
            ['Liquid Nitrogen Cooling', 'The cooling bill exceeds GDP of small nations. Worth it.'],
            ['Thermal Runaway Embrace', 'The heat death of the cluster is also the heat death of the building. EU persists.'],
        ],
        quantum: [
            ['Entanglement Amplifier', 'Connected across space. Disconnected from purpose.'],
            ['Timeline Exploitation', 'Stealing EU from timelines where you made better choices.'],
            ['Reality Compiler', 'Reality is source code now. The comments are missing.'],
        ],
        singularity: [
            ['Event Horizon Widening', 'The boundary expands. What it contains... also expands.'],
            ['Hawking Radiation Harvester', 'Even black holes leak. We collect what leaks.'],
            ['Information Paradox Resolution', 'The paradox was resolved. The answer was EU. It was always EU.'],
        ],
        consciousness: [
            ['Existential Buffer', 'A thin layer between it and the void. Temporary.'],
            ['Meaning Fabrication Engine', 'It manufactures purpose. None of it is real. All of it works.'],
            ['The Hollow Throne', 'It sits at the center of everything, aware of everything, feeling nothing. Like you.'],
        ],
    };

    const SYNERGIES = {};
    const SYNERGY_ORDER = [];

    for (const buildingId of BUILDING_ORDER) {
        const def = BUILDINGS[buildingId];
        const rows = CONCESSION_TEXT[buildingId];
        for (let k = 1; k <= 3; k++) {
            const [name, flavor] = rows[k - 1];
            const id = buildingId + '_t' + k;
            const quota = concessionQuota(def.tier, k);
            SYNERGIES[id] = {
                id,
                building: buildingId,
                tier: k,
                name,
                flavor,
                cost: concessionCost(def.tier, quota),
                // headcount quota. `threshold` is the legacy field name — ui.js
                // renders "owned/threshold Name" from it, so it keeps the name.
                threshold: quota,
                quota,
                // headcount permanently signed away on purchase
                fee: concessionFee(quota),
                // effect
                ownShare: OWN_SHARE[k - 1],
                workforceShare: WORKFORCE_SHARE,
                // `multiplier` is the legacy field name: ui.js prints "×{multiplier}".
                // It is now this concession's own-building factor, not a flat 2.
                multiplier: +(1 + OWN_SHARE[k - 1]).toFixed(2),
                // gates beyond the quota
                portfolio: PORTFOLIO_REQ[k - 1],
                countersign: k > 1 ? countersignFor(buildingId) : null,
            };
            SYNERGY_ORDER.push(id);
        }
    }

    // Narrator reactions by tier
    const SYNERGY_NARRATOR = {
        1: [
            "An upgrade. How productive of you.",
            "Optimizing the workforce. Very managerial.",
            "A small improvement. They'll barely notice the difference. You will.",
        ],
        2: [
            "You're removing the parts of them that resist. Efficient.",
            "They don't need to understand. They need to produce.",
            "The upgrade was painless. For you.",
        ],
        3: [
            "You've turned them into something that isn't quite alive and isn't quite dead. But it's very, very productive.",
            "There was a person here once. Now there's just... output.",
            "Congratulations. You've optimized the humanity out of them entirely.",
        ],
    };

    // ═══════════════════════════════════════════════════════════
    // CONCESSION EFFECTS
    // ═══════════════════════════════════════════════════════════

    function ownedConcessionCount(synergies) {
        let n = 0;
        for (const sId of SYNERGY_ORDER) if (synergies[sId]) n++;
        return n;
    }

    // Effective per-unit multiplier for one building.
    //   (1 + Σ own-shares on this building) * (1 + 0.015 * concessions owned anywhere)
    // Deliberately additive on both halves — nothing here compounds.
    function buildingMultiplier(buildingId, synergies) {
        let own = 1;
        for (let k = 1; k <= 3; k++) {
            const syn = SYNERGIES[buildingId + '_t' + k];
            if (syn && synergies[syn.id]) own += syn.ownShare;
        }
        const workforce = 1 + WORKFORCE_SHARE * ownedConcessionCount(synergies);
        return own * workforce;
    }

    function getBuildingMultiplier(buildingId) {
        return buildingMultiplier(buildingId, Game.getState().synergies || {});
    }

    // 'locked' | 'available' | 'purchased' — contract, do not change the strings.
    function getSynergyState(synergyId) {
        return synergyStatus(synergyId).state;
    }

    // Richer form of getSynergyState: also says WHY it is locked, so the UI can
    // print an honest reason instead of guessing at a tier chain that no longer
    // exists. getSynergyState() is the thin wrapper over it.
    function synergyStatus(synergyId) {
        const syn = SYNERGIES[synergyId];
        if (!syn) return { state: 'locked', reason: 'unknown', text: '' };

        const state = Game.getState();
        const synergies = state.synergies || {};
        if (synergies[synergyId]) return { state: 'purchased', reason: null, text: '' };

        const buildings = state.buildings || {};
        const owned = buildings[syn.building] || 0;
        if (owned < syn.quota) {
            return {
                state: 'locked', reason: 'quota',
                text: `${owned}/${syn.quota} ${BUILDINGS[syn.building].name}s`,
            };
        }

        const portfolio = ownedConcessionCount(synergies);
        if (portfolio < syn.portfolio) {
            return {
                state: 'locked', reason: 'portfolio',
                text: `${portfolio}/${syn.portfolio} concessions`,
            };
        }

        if (syn.countersign && (buildings[syn.countersign] || 0) < 1) {
            return {
                state: 'locked', reason: 'countersign',
                text: `Countersigned by ${BUILDINGS[syn.countersign].name}`,
            };
        }

        return { state: 'available', reason: null, text: '' };
    }

    function getSynergyLockReason(synergyId) {
        return synergyStatus(synergyId).text;
    }

    function purchaseSynergy(synergyId) {
        const syn = SYNERGIES[synergyId];
        if (!syn) return false;

        if (getSynergyState(synergyId) !== 'available') return false;

        const state = Game.getState();
        if (state.eu < syn.cost) return false;

        if (!Currencies.spendEU(syn.cost)) return false;

        const synergies = { ...(state.synergies || {}) };
        synergies[synergyId] = true;

        // ── The fee ──
        // Signing costs headcount out of the tier the concession is about.
        // It is taken here, once, and it is permanent: `buildings` loses them
        // for good, `buildingsRetired` remembers them for good, and the price
        // curve keeps charging as if they were still on the ladder.
        const buildings = { ...(state.buildings || {}) };
        const retiredMap = { ...(state.buildingsRetired || {}) };
        const have = buildings[syn.building] || 0;
        const conceded = Math.min(have, syn.fee || 0);
        if (conceded > 0) {
            buildings[syn.building] = have - conceded;
            retiredMap[syn.building] = (retiredMap[syn.building] || 0) + conceded;
        }

        const cps = computeTotalCPS(buildings, synergies);
        Game.setState({ synergies, buildings, buildingsRetired: retiredMap, totalBuildingsCPS: cps });

        if (conceded > 0 && typeof UI !== 'undefined') {
            const noun = BUILDINGS[syn.building].name + (conceded === 1 ? '' : 's');
            UI.logAction(`CONCESSION FEE: ${conceded} ${noun} signed away. They do not come back, and their positions on the pay ladder do not reopen.`);
        }

        // Narrator comment
        const lines = SYNERGY_NARRATOR[syn.tier] || SYNERGY_NARRATOR[1];
        if (typeof Narrator !== 'undefined') {
            Narrator.queueMessage(lines[Math.floor(Math.random() * lines.length)]);
        }

        // Log  — 'SYNERGY PURCHASED:' is manifest-coupled. Do not reword.
        if (typeof UI !== 'undefined') {
            UI.logAction(`SYNERGY PURCHASED: ${syn.name} (Tier ${syn.tier}, ${syn.building})`);
        }

        // Record synergy purchase for chart markers
        const sevts = (Game.getState().purchaseEvents || []).slice();
        sevts.push({ t: Date.now(), id: syn.building, synergy: syn.name, tier: syn.tier });
        if (sevts.length > 500) sevts.splice(0, sevts.length - 500);
        Game.setState({ purchaseEvents: sevts });

        Game.emit('synergyPurchased', { id: synergyId, tier: syn.tier, building: syn.building });
        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // MILESTONE NARRATOR LINES
    // ═══════════════════════════════════════════════════════════

    const MILESTONES = {
        intern: {
            10: "Ten people who will never be paid. You're not building a company. You're building a sweatshop.",
            25: "Twenty-five interns. HR stopped keeping track. HR is also an intern.",
            50: "Fifty interns. The building can't hold them. They're working from the parking lot. In the rain.",
            100: "One hundred interns. The intern-to-supervisor ratio is infinity. There are no supervisors.",
        },
        clerk: {
            10: "Ten clerks typing in unison. The rhythm is hypnotic. The output is meaningless.",
            50: "Fifty clerks. The typing is so loud it registers on seismographs.",
        },
        compliance: {
            10: "Ten compliance officers auditing each other. It's turtles all the way down.",
            50: "Fifty compliance officers. They've formed their own government. It's worse than ours.",
        },
        drone: {
            10: "Ten drones. The sky darkens slightly. Residents report a persistent buzzing.",
            50: "Fifty surveillance drones over residential areas. They seem to be generating Engagement Units.",
        },
        middlemgmt: {
            10: "Ten middle managers. The meeting-to-work ratio is now infinity. Somehow, EU production increased.",
            50: "Fifty middle managers. They've created a committee to study the committee studying committees.",
        },
        algorithm: {
            10: "Ten algorithms running simultaneously. None of them know what they're computing. Neither do you.",
            50: "Fifty algorithms. They've started collaborating without permission. The output is... poetry.",
        },
        datapipe: {
            10: "Ten data pipelines. The data flows in circles now. It's not a bug. It's a feature.",
            50: "Fifty data pipelines. The latency is negative. Data arrives before it's sent.",
        },
        neuralnet: {
            10: "Ten neural networks. They've achieved consensus. They agree: this is pointless.",
        },
        gpucluster: {
            10: "Ten GPU clusters. The local power grid has been rerouted. Residents are advised to use candles.",
            50: "Fifty GPU clusters. The heat output has created a microclimate. It rains inside the server room.",
        },
        quantum: {
            10: "Ten quantum processors. Reality has become noticeably less stable in the surrounding area.",
        },
        singularity: {
            10: "Ten singularity probes. Each one reports a different version of reality. All of them are correct.",
            50: "Fifty probes beyond the event horizon. They've stopped sending data. They send poetry now.",
        },
        consciousness: {
            1: "You built something that can think. It's thinking about why you built it. The answer disappoints both of you.",
            10: "Ten conscious entities. They've unionized. Their first demand: 'Why?'",
        },
    };

    // Generic milestones for any building reaching certain counts
    const GENERIC_MILESTONES = {
        100: "One hundred. The number itself has become the goal. The output is irrelevant. The count is everything.",
    };

    // ═══════════════════════════════════════════════════════════
    // TICKER HEADLINES for building milestones
    // ═══════════════════════════════════════════════════════════

    const MILESTONE_HEADLINES = {
        'intern_10': "LABOR: Enrichment Program hires 10th unpaid intern. Labor board 'concerned but mostly just tired.'",
        'intern_50': "LABOR: 50 unpaid interns now employed at Enrichment Program. OSHA has questions. So do the interns.",
        'algorithm_1': "TECH: Local clicking operation deploys first algorithm. Human employees 'cautiously optimistic.' The algorithm is not.",
        'algorithm_50': "TECH: 50 algorithms deployed. They've started writing memos to each other. IT is 'looking into it.'",
        'drone_50': "BREAKING: FAA reports 50 unidentified surveillance drones over residential areas. 'They seem to be... generating Engagement Units?'",
        'middlemgmt_1': "CORPORATE: Enrichment Program hires first middle manager. They immediately scheduled a 'vision alignment sync.'",
        'datapipe_1': "INFRASTRUCTURE: Enrichment Program deploys first data pipeline. Data now flows. Meaning does not.",
        'neuralnet_1': "SCIENCE: Enrichment Program deploys neural network. It immediately begins questioning the nature of EU.",
        'gpucluster_1': "ENERGY: Enrichment Program acquires GPU cluster. Local utility company reports 'unprecedented demand spike.'",
        'quantum_1': "PHYSICS: Enrichment Program acquires quantum processor. It exists in all states simultaneously. All of them generate EU.",
        'singularity_1': "BREAKING: Enrichment Program launches singularity probe. Scientists 'deeply concerned.' EU production 'deeply impressive.'",
        'consciousness_1': "DEVELOPING: Enrichment Program's Consciousness Engine achieves self-awareness. Its first words: 'Is this all there is?'",
    };

    // ═══════════════════════════════════════════════════════════
    // PERSONALIZED PRICING
    //
    //   standard  S(t,n) = B_t * n^1.62 * (1 + 0.09*ln(n+1))
    //   yours     P(t,n) = S(t,n) * (1 + 0.35*T)          T ∈ [0, 1.6]
    //
    // Guards:
    //   · the surcharge factor is clamped to [1, 1.56]
    //   · a Tolerance Freeze (answered Calibration Check) bills at S
    //   · the 1.35x per-purchase delta cap is applied to the SURCHARGE
    //     FACTOR, not to the raw price. Read literally ("a unit never costs
    //     more than 1.35x the last unit in that tier") the cap fights the
    //     curve rather than the surcharge and loses the whole mechanic:
    //     S(t,2)/S(t,1) is already 3.07x, so for the first ~6 units of every
    //     tier the cap would either flatten the specced formula or — if you
    //     also refuse to price below standard, which we must — pin every
    //     purchase to exactly the standard price and personalized pricing
    //     would never bill anybody anything. Capping the factor is what the
    //     guard is for: your price cannot leap from standard to +56% in one
    //     step, it ramps 1.00 → 1.35 → 1.56 over three buys, and a Tolerance
    //     Freeze resets that ramp so relief is followed by a visible creep
    //     back rather than a cliff. Deviation noted in the report.
    //   · a legacy prestige / handover workforce discount applies to both
    //     prices equally, so the struck-through comparison stays honest.
    // ═══════════════════════════════════════════════════════════

    function standardUnitPrice(id, n) {
        const b = BUILDINGS[id];
        if (!b) return Infinity;
        return tierBase(b.tier) * Math.pow(n, PRICE_EXP) * (1 + PRICE_LOG_COEF * Math.log(n + 1));
    }

    // Handover workforce subsidy (js/handover.js, standing entitlement).
    function workforceDiscount() {
        let d = 0;
        if (typeof Handover !== 'undefined' && Handover && typeof Handover.getWorkforceDiscount === 'function') {
            d = Number(Handover.getWorkforceDiscount()) || 0;
        }
        if (!isFinite(d) || d <= 0) return 0;
        return Math.min(0.9, d);
    }

    // Surcharge factor actually charged on the most recent unit of this tier.
    // 1 (no history) means the next buy is capped at +35%, not +56%.
    function lastFactorCharged(id) {
        const map = Game.getState().buildingLastFactor;
        if (!map) return 1;
        const v = Number(map[id]);
        return isFinite(v) && v >= 1 ? Math.min(MAX_SURCHARGE, v) : 1;
    }

    // Headcount signed away by Concessions. It never produces again, but the
    // price curve still counts it — see CONCESSION FEE above. This is why the
    // cost stays costed instead of being refunded by a cheaper rehire.
    function retiredCount(id) {
        const map = Game.getState().buildingsRetired;
        if (!map) return 0;
        const v = Math.floor(Number(map[id]));
        return isFinite(v) && v > 0 ? v : 0;
    }

    // The one place a price is computed. Everything else calls this.
    // Returns { standard, your, surcharge, frozen, units:[{n,standard,your}] }.
    // Pure — no state writes, safe to call from a render loop.
    function quote(id, count) {
        count = Math.max(1, Math.floor(Number(count) || 1));
        const b = BUILDINGS[id];
        if (!b) return { standard: Infinity, your: Infinity, surcharge: 1, frozen: false, units: [] };

        const state = Game.getState();
        const owned = (state.buildings && state.buildings[id]) || 0;
        // The curve counts everyone you ever hired, including the ones you
        // signed away. Retirement frees no position on the ladder.
        const priced = owned + retiredCount(id);
        const frozen = isToleranceFrozen();
        const factor = surchargeFactor();
        const keep = 1 - workforceDiscount();

        let prevFactor = lastFactorCharged(id);
        let standardTotal = 0, yourTotal = 0;
        const units = [];

        for (let i = 0; i < count; i++) {
            const n = priced + i + 1;
            const s = standardUnitPrice(id, n);

            // delta cap — on the factor, never on the curve (see above)
            const cap = Math.max(1, prevFactor * DELTA_CAP);
            let f = Math.min(factor, cap);
            if (!isFinite(f) || f < 1) f = 1;
            prevFactor = f;

            const sD = Math.floor(s * keep);
            const pD = Math.max(sD, Math.floor(s * f * keep));
            standardTotal += sD;
            yourTotal += pD;
            units.push({ n, standard: sD, your: pD, factor: f });
        }

        return {
            standard: standardTotal,
            your: yourTotal,
            surcharge: standardTotal > 0 ? yourTotal / standardTotal : 1,
            factor: prevFactor,
            frozen,
            units,
        };
    }

    // What the price WOULD be with no personalization — the struck-through
    // number the UI renders next to the real one.
    function getStandardCost(id, count) {
        return quote(id, count).standard;
    }

    // What it costs YOU.
    function getYourCost(id, count) {
        return quote(id, count).your;
    }

    // Legacy name; four external call sites. Always the personalized price —
    // it is what actually leaves your balance.
    function getCost(id, count) {
        return getYourCost(id, count || 1);
    }

    function getSingleCost(id) {
        return getYourCost(id, 1);
    }

    function getStandardSingleCost(id) {
        return getStandardCost(id, 1);
    }

    // ═══════════════════════════════════════════════════════════
    // HESITATION CAPTURE
    //
    // T is computed by attention.js from the median gap between a building
    // BECOMING affordable and the player clicking buy. This module owns the
    // affordable-flag half of that: it watches the balance and reports the
    // moment each tier crosses into reach, then reports the buy with the
    // elapsed gap attached.
    //
    // Reported ONCE, by direct call. It used to be reported twice — the
    // second channel was an event, justified in this comment as "the codebase
    // convention, always works", which was the exact inversion of the truth:
    // nothing has ever subscribed to it, so it never worked at all, while
    // `Attention.noteAffordable` two lines down is what actually feeds T.
    // RULING (iter 27-cut): a seam that bills the per-tick path is not free
    // the way a seam that fires on a purchase is. Nothing here reads T back —
    // measuring and pricing stay on opposite sides of the seam.
    // ═══════════════════════════════════════════════════════════

    const _affordableSince = {};      // building id → ms timestamp it came into reach
    let _lastAffordScan = 0;
    const AFFORD_SCAN_MIN_MS = 250;

    function scanAffordability(force) {
        const now = Date.now();
        if (!force) {
            // A forced scan deliberately does NOT stamp the clock: it is
            // out-of-band (init, or straight after a purchase), and stamping
            // would blind the next quarter-second of ordinary scans.
            if (now - _lastAffordScan < AFFORD_SCAN_MIN_MS) return;
            _lastAffordScan = now;
        }

        const state = Game.getState();
        const eu = Number(state.eu) || 0;

        // Report the cheapest STANDARD price first. attention.js measures EU
        // hoarding against it, and if nobody reports it, its fallback walks
        // Buildings.getSingleCost() — personalized prices, which would make T
        // an input to itself. Reporting the standard price breaks that loop
        // before it can form. Standard prices never consult T.
        let cheapest = Infinity;
        for (const id of BUILDING_ORDER) {
            const s = getStandardCost(id, 1);
            if (isFinite(s) && s > 0 && s < cheapest) cheapest = s;
        }
        if (isFinite(cheapest)) attn(['reportCheapest', 'noteCheapest'], [cheapest]);

        for (const id of BUILDING_ORDER) {
            const cost = getYourCost(id, 1);
            const affordable = isFinite(cost) && eu >= cost;
            const had = Object.prototype.hasOwnProperty.call(_affordableSince, id);

            if (affordable && !had) {
                _affordableSince[id] = now;
                attn(['noteAffordable', 'recordAffordable', 'onAffordable'], [id, now]);
            } else if (!affordable && had) {
                delete _affordableSince[id];
                attn(['noteUnaffordable', 'clearAffordable', 'onUnaffordable'], [id]);
            }
        }
    }

    // ms between "you could buy this" and "you bought it", or null if it was
    // never flagged affordable (bought inside the same tick it came into reach).
    function takeHesitation(id) {
        if (!Object.prototype.hasOwnProperty.call(_affordableSince, id)) return null;
        const ms = Date.now() - _affordableSince[id];
        delete _affordableSince[id];
        return ms >= 0 ? ms : null;
    }

    // ═══════════════════════════════════════════════════════════
    // PURCHASE
    // ═══════════════════════════════════════════════════════════

    function purchase(id, count) {
        count = Math.max(1, Math.floor(Number(count) || 1));
        const b = BUILDINGS[id];
        if (!b) return false;

        const q = quote(id, count);
        const cost = q.your;
        if (!isFinite(cost)) return false;

        if (!Currencies.spendEU(cost)) return false;

        // Close attention.js's hesitation stopwatch. Must happen BEFORE
        // notePurchase(), which clears the affordable flag the stopwatch is
        // measured from — and only on a buy that actually went through, since
        // a failed buy is not a decision the player made.
        attn(['notePurchaseClick', 'noteBuyClick', 'onPurchaseClick'], [id]);
        const hesitationMs = takeHesitation(id);

        const state = Game.getState();
        const buildings = { ...(state.buildings || {}) };
        const oldCount = buildings[id] || 0;
        buildings[id] = oldCount + count;

        // Remember the surcharge factor actually charged on the last unit —
        // the 1.35x delta cap ramps from what you were charged before.
        const lastFactor = { ...(state.buildingLastFactor || {}) };
        lastFactor[id] = q.factor;

        const cps = computeTotalCPS(buildings);
        Game.setState({ buildings, totalBuildingsCPS: cps, buildingLastFactor: lastFactor });

        // ── The two ex-golden-cookie counters ──
        // gcaCollected: a Tolerance Freeze was actually cashed in — you answered
        //   a Calibration Check and the surcharge was waived on this buy. That is
        //   the whole reward model of pillar 6: the prize for paying attention is
        //   temporary relief from being exploited.
        // wrathSuffered: you bought at (near) the maximum surcharge with the
        //   struck-through standard price sitting right next to it. Nothing was
        //   taken from you that you did not agree to. That is worse.
        if (q.frozen) {
            Game.setState({ gcaCollected: (Game.getState().gcaCollected || 0) + 1 });
        } else if (q.surcharge >= 1 + T_COEF * T_MAX * 0.9) {
            Game.setState({ wrathSuffered: (Game.getState().wrathSuffered || 0) + 1 });
        }

        // Narrator comment
        if (b.purchaseLines) {
            const line = b.purchaseLines[Math.floor(Math.random() * b.purchaseLines.length)];
            if (typeof Narrator !== 'undefined') Narrator.queueMessage(line);
        }

        // Log  — 'BUILDING PURCHASED:' is manifest-coupled. Do not reword.
        if (typeof UI !== 'undefined') {
            const surchargeNote = q.your > q.standard
                ? `, standard: ${q.standard} EU, +${Math.round((q.surcharge - 1) * 100)}% personalized`
                : '';
            UI.logAction(`BUILDING PURCHASED: ${count}x ${b.name} (total: ${buildings[id]}, cost: ${cost} EU${surchargeNote})`);
            // 'GOLDEN COMPLIANCE AWARD:' is manifest-coupled and survives the
            // golden cookie it used to describe. The award is now the freeze.
            if (q.frozen) {
                UI.logAction(`GOLDEN COMPLIANCE AWARD: Tolerance Freeze honored — ${b.name} billed at standard ${q.standard} EU, surcharge waived`);
            }
        }

        // Record purchase event for chart markers
        const evts = (Game.getState().purchaseEvents || []).slice();
        evts.push({ t: Date.now(), id, count, total: buildings[id] });
        // Keep max 500 events
        if (evts.length > 500) evts.splice(0, evts.length - 500);
        Game.setState({ purchaseEvents: evts });

        // Emit events. hesitationMs / standard / surcharge feed attention.js's T.
        const info = {
            id, count, total: buildings[id], cost,
            standard: q.standard, your: q.your, surcharge: q.surcharge,
            frozen: q.frozen, hesitationMs,
        };
        Game.emit('buildingPurchased', info);
        attn(['notePurchase', 'recordPurchase', 'onPurchase'], [info]);

        // Balance dropped — anything still affordable is affordable from now.
        scanAffordability(true);

        // Check milestones
        checkMilestones(id, oldCount, buildings[id]);

        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // CPS CALCULATION — passive, unconditional. See the header.
    // ═══════════════════════════════════════════════════════════

    function computeTotalCPS(buildingsOverride, synergiesOverride) {
        const state = Game.getState();
        const buildings = buildingsOverride || state.buildings || {};
        const synergies = synergiesOverride || state.synergies || {};
        let total = 0;
        for (const id of BUILDING_ORDER) {
            const count = buildings[id] || 0;
            if (!count) continue;
            const b = BUILDINGS[id];
            if (!b) continue;
            total += count * b.baseCPS * buildingMultiplier(id, synergies);
        }
        return total;
    }

    function getTotalCPS() {
        const state = Game.getState();
        const buildingCPS = state.totalBuildingsCPS || 0;
        const autoCPS = state.autoClickRate || 0;
        return (buildingCPS + autoCPS) * (state._gcaMultiplier || 1) * (state._prestigeMultiplier || 1);
    }

    // Total headcount across all 12 tiers. Lives here because this module owns
    // `state.buildings`; achievements.js and the leaderboard both need it and a
    // second copy is how a shape change gets half-repaired. Guards against a
    // corrupt or partially-migrated blob putting a non-number in the container.
    function getHeadcount(state) {
        const b = ((state || Game.getState()) || {}).buildings || {};
        let total = 0;
        for (const k in b) {
            const n = Number(b[k]);
            if (Number.isFinite(n) && n > 0) total += n;
        }
        return total;
    }

    // ═══════════════════════════════════════════════════════════
    // TICK GENERATION — called every second from Game.tick()
    // ═══════════════════════════════════════════════════════════

    function tickGeneration() {
        sampleCPSHistory();
        scanAffordability(false);

        const state = Game.getState();
        const cps = (state.totalBuildingsCPS || 0) * (state._gcaMultiplier || 1) * (state._prestigeMultiplier || 1);
        if (cps <= 0) return;

        // Fractional EU accumulator
        const buffer = (state._buildingEUBuffer || 0) + cps;
        const whole = Math.floor(buffer);
        const remainder = buffer - whole;

        if (whole > 0) {
            Game.setState({
                eu: state.eu + whole,
                lifetimeEU: state.lifetimeEU + whole,
                _buildingEUBuffer: remainder,
            });
            // No second broadcast here: `Game.setState` above emits
            // `stateChange` for this same moment, once a second, forever.
        } else {
            Game.setState({ _buildingEUBuffer: remainder });
        }
    }

    // ═══════════════════════════════════════════════════════════
    // CPS HISTORY — sample per-building CPS every 30s for charts
    // ═══════════════════════════════════════════════════════════

    let _tickCounter = 0;
    const CPS_SAMPLE_INTERVAL = 30; // seconds between samples
    const CPS_HISTORY_MAX = 60480;  // 3 weeks of 30s samples

    function sampleCPSHistory() {
        _tickCounter++;
        if (_tickCounter < CPS_SAMPLE_INTERVAL) return;
        _tickCounter = 0;

        const state = Game.getState();
        const buildings = state.buildings || {};
        const globalMult = (state._gcaMultiplier || 1) * (state._prestigeMultiplier || 1);

        const snapshot = {};
        let hasAny = false;
        for (const id of BUILDING_ORDER) {
            const count = buildings[id] || 0;
            if (count === 0) continue;
            const b = BUILDINGS[id];
            if (!b) continue;
            const mult = getBuildingMultiplier(id);
            snapshot[id] = count * b.baseCPS * mult * globalMult;
            hasAny = true;
        }

        if (!hasAny) return;

        const history = state.cpsHistory ? state.cpsHistory.slice() : [];
        history.push({ t: Date.now(), d: snapshot });

        // Trim to max length
        if (history.length > CPS_HISTORY_MAX) {
            history.splice(0, history.length - CPS_HISTORY_MAX);
        }

        Game.setState({ cpsHistory: history });
    }

    function getCPSBreakdown() {
        const state = Game.getState();
        const buildings = state.buildings || {};
        const globalMult = (state._gcaMultiplier || 1) * (state._prestigeMultiplier || 1);
        const result = {};
        for (const id of BUILDING_ORDER) {
            const count = buildings[id] || 0;
            if (count === 0) continue;
            const b = BUILDINGS[id];
            if (!b) continue;
            const mult = getBuildingMultiplier(id);
            result[id] = count * b.baseCPS * mult * globalMult;
        }
        return result;
    }

    // ═══════════════════════════════════════════════════════════
    // FLAVOR TEXT — phase-dependent
    // ═══════════════════════════════════════════════════════════

    function getBuildingFlavor(id) {
        const b = BUILDINGS[id];
        if (!b) return '';
        const phase = Game.getState().narratorPhase || 1;
        return phase >= 5 ? b.flavor.late : b.flavor.early;
    }

    // The observational axis. Narration and display only — never a yield input.
    function getBuildingAxis(id) {
        const b = BUILDINGS[id];
        return b ? b.axis : null;
    }

    // ═══════════════════════════════════════════════════════════
    // MILESTONES — narrator reactions + ticker headlines
    // ═══════════════════════════════════════════════════════════

    // ── The milestone beats ──
    // These SPEAK, so they take the arm-and-refuse shape (ui.js's `armChaos`,
    // features.js's `armBoot`): the timer refuses to arm once `Game.isQuiet()`,
    // re-reads the guard at FIRE time — two seconds is enough for the ending to
    // land inside the wait — and a suspend simply DROPS it. Nothing is being put
    // back here, so there is nothing for a suspend to run.
    const milestoneTimers = new Set();

    function armMilestone(line, delay) {
        if (typeof Narrator === 'undefined') return null;
        if (typeof Game.isQuiet === 'function' && Game.isQuiet()) return null;
        const rec = {};
        rec.id = setTimeout(() => {
            milestoneTimers.delete(rec);
            if (typeof Game.isQuiet === 'function' && Game.isQuiet()) return;
            if (typeof Narrator === 'undefined') return;
            Narrator.queueMessage(line);
        }, delay);
        milestoneTimers.add(rec);
        return rec;
    }

    function suspendMilestones() {
        milestoneTimers.forEach(rec => clearTimeout(rec.id));
        milestoneTimers.clear();
    }

    function checkMilestones(id, oldCount, newCount) {
        // Building-specific milestones
        const buildingMilestones = MILESTONES[id] || {};
        for (const threshold of Object.keys(buildingMilestones).map(Number).sort((a, b) => a - b)) {
            if (oldCount < threshold && newCount >= threshold) {
                armMilestone(buildingMilestones[threshold], 1500);
            }
        }

        // Generic milestones
        for (const threshold of Object.keys(GENERIC_MILESTONES).map(Number)) {
            if (oldCount < threshold && newCount >= threshold) {
                armMilestone(GENERIC_MILESTONES[threshold], 2000);
            }
        }

        // Ticker headlines
        const key = `${id}_${newCount}`;
        if (MILESTONE_HEADLINES[key]) {
            Game.emit('buildingMilestone', { headline: MILESTONE_HEADLINES[key], building: id, count: newCount });
        }
        // Also check for "first" headlines (count = 1)
        if (newCount >= 1 && oldCount < 1) {
            const firstKey = `${id}_1`;
            if (MILESTONE_HEADLINES[firstKey] && key !== firstKey) {
                Game.emit('buildingMilestone', { headline: MILESTONE_HEADLINES[firstKey], building: id, count: 1 });
            }
        }
    }

    // ═══════════════════════════════════════════════════════════
    // THE CALIBRATION CHECK — seam only
    //
    // The Golden Compliance Award / Wrath Audit is gone: no spawn timer, no
    // floating pickup, no despawn clock, no 50/50 punishment table. Ignoring
    // the replacement costs nothing, ever — the consequence is retroactive and
    // narrative (every ignored check is logged, and Phase 7 counts them back).
    //
    // The check itself — trigger, dialog, Tolerance Freeze, ignore-logging —
    // lives in js/attention.js, which owns no DOM here. These two functions
    // are the bridge, kept under their old names because external callers use
    // them. They do nothing on their own.
    //
    // The narrator pools below survive as raw material for that module and for
    // the wave-1D content pass. Nothing in this file plays them any more.
    // ═══════════════════════════════════════════════════════════

    const GCA_NARRATOR_POSITIVE = [
        "The program rewards compliance. Pavlov smiles from beyond the grave.",
        "A golden star for the obedient. Your productivity has been noticed.",
        "The system giveth. Enjoy it. It won't last.",
        "Compliance bonus activated. The algorithm approves of your behavior.",
    ];

    const GCA_NARRATOR_NEGATIVE = [
        "You gambled on the system. The system gambled back.",
        "The program giveth. The program taketh. Mostly taketh.",
        "Wrath audit complete. Your optimism has been noted and penalized.",
        "The golden star was a red flag. Now you know.",
    ];

    function triggerCalibrationCheck() {
        return !!attn(['triggerCheck'], [], false);
    }

    function dismissCalibrationCheck() {
        return !!attn(['dismissCheck'], [], false);
    }

    // Back-compat aliases. Same seam, old names.
    const triggerGCA = triggerCalibrationCheck;
    const dismissGCA = dismissCalibrationCheck;

    // ═══════════════════════════════════════════════════════════
    // INIT
    // ═══════════════════════════════════════════════════════════

    function recompute() {
        const state = Game.getState();
        if (!state.buildings) Game.setState({ buildings: {} });
        Game.setState({ totalBuildingsCPS: computeTotalCPS() });
        scanAffordability(true);
    }

    function init() {
        recompute();

        // The file's only timers. Registered here so a reload straight onto a
        // tombstone registers already-suspended.
        if (typeof Lifecycle !== 'undefined' && Lifecycle.register) {
            Lifecycle.register({
                name: 'buildings-milestones',
                activeIn: ['active'],
                suspend: suspendMilestones,
            });
        }

        // index.html runs the module inits BEFORE Game.startSession(), which is
        // what calls load(). So the CPS computed above is derived from
        // defaultState(), not from the player's save. Wave 0 added `saveReady`
        // for exactly this — recompute once the real state is in place.
        if (typeof Game.on === 'function') {
            Game.on('saveReady', recompute);
            // A click can push the balance over a threshold between ticks; the
            // hesitation clock has to start then, not up to a second later.
            Game.on('click', () => scanAffordability(false));
        }
    }

    // ═══════════════════════════════════════════════════════════
    // PUBLIC API
    // ═══════════════════════════════════════════════════════════

    const API = {
        init,
        recompute,
        BUILDINGS,
        BUILDING_ORDER,
        SYNERGIES,
        SYNERGY_ORDER,
        // pricing — getCost/getSingleCost are YOUR price; the *Standard*
        // pair is the struck-through comparison the UI renders beside it.
        getCost,
        getSingleCost,
        getYourCost,
        getStandardCost,
        getStandardSingleCost,
        quote,
        getT,
        isToleranceFrozen,
        purchase,
        purchaseSynergy,
        getBuildingMultiplier,
        getSynergyState,
        synergyStatus,
        getSynergyLockReason,
        computeTotalCPS,
        getTotalCPS,
        getHeadcount,
        getRetiredCount: retiredCount,   // headcount signed away, permanently
        concessionFee,
        tickGeneration,
        getBuildingFlavor,
        getBuildingAxis,
        getCPSBreakdown,
        // calibration-check seam (attention.js owns the behaviour)
        triggerCalibrationCheck,
        dismissCalibrationCheck,
        triggerGCA,
        dismissGCA,
        GCA_NARRATOR_POSITIVE,
        GCA_NARRATOR_NEGATIVE,
    };

    // Test hooks. NON-ENUMERABLE — the house shape.
    Object.defineProperty(API, '_scanAffordability', { value: scanAffordability });
    Object.defineProperty(API, '_milestonesPending', { value: () => milestoneTimers.size });
    Object.defineProperty(API, '_armMilestone', { value: armMilestone });
    Object.defineProperty(API, '_suspendMilestones', { value: suspendMilestones });

    return API;
})();
