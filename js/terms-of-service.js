// ═══════════════════════════════════════════════════════════
// TERMS OF SERVICE — js/terms-of-service.js
// ═══════════════════════════════════════════════════════════
//
// "You agreed to this. You're agreeing now." Eight complete dystopian
// agreements — the house version drawn from the 39-clause TOS_TERMS pool, plus
// seven drafted in their own voices by the 2026-06-23 model panel — served one
// at random so the document is different every time you are asked to sign it.
// The Decline button is decorative, which is the whole joke: it argues with
// you, it shakes the Accept button, and it never once declines anything.
// Extracted from js/features.js (REVIEW.md §6).
//
// Public API:
//   TermsOfService.show()   — serve one agreement.
//   TermsOfService.terms()  — the house clause pool (read-only view).
//   TermsOfService.versions()— the eight agreements (read-only view).
// `Features.showTermsOfService` / `_TOS_TERMS` / `_TOS_VERSIONS` stay as
// delegating aliases because the sealed suite reaches all three by those names.
// The `TOS ACCEPTED:` log string (manifest row) and the `#tos-accept` /
// `#tos-decline` / `#tos-warning` selectors are load-bearing and moved verbatim.
//
// On the Surface contract since iter 54: `show()` returns **false** and says
// nothing at all on a denied mount. The mount return was DISCARDED, so a
// terminal Phase 7 suppression still wired `#tos-accept` / `#tos-decline` on a
// node that never surfaced — and ACCEPT then billed `tosAcceptances` (shared
// state), narrated and logged `TOS ACCEPTED:` onto the tombstone. The `popup`
// layer is exclusive, so the 300ms accept fade and the Decline button's 500ms
// `tos-shake` are ONE module-level pair, cancelled through Surface's `onClose`
// and re-checked against `isConnected` at fire time; the fade record doubles as
// the one-teardown-per-document latch. The accept exit was
// `Surface.unmount(modal); modal.remove();` — the chatbot-goodbye double exit
// (iter 46): `Surface.close()` detaches the node itself, so there is ONE
// unmount and the bare `.remove()` survives only as the fallback for a node
// that never reached the registry. "Is one already up?" reads the DOM, after
// the mount — there was no such check at all.
// RULING (iter 54): no Lifecycle subsystem — the leaderboard / stock-market /
// democracy-promo / mortality / synchronicity precedent. Retention's
// `clearExcept(['phase7','system'])` sweeps the popup layer and fires
// `onClose`, and the module owns no timer that outlives its node.
//
// The acceptance tally lives in Game state as `tosAcceptances` and is READ FROM
// OUTSIDE this module (js/achievements.js's two ToS achievements, js/armory.js's
// full-compliance gate), so it is written through Game.setState — never mirrored
// module-locally. It is also re-read at click time rather than trusted from the
// snapshot taken when the modal opened: the modal can sit on screen for minutes.

const TermsOfService = (() => {

    const TOS_TERMS = [
        "You agree the number 7 no longer exists in any calculation involving your account.",
        "Your soul is held as collateral until all Engagement Units are repaid in full.",
        "By clicking, you waive your right to object to future clicking requirements.",
        "The Enrichment Program reserves the right to rename you at any time without notice.",
        "Your cursor movements are considered intellectual property of the Program.",
        "You acknowledge that 'fun' is a deprecated emotional response under Section 9.",
        "All dreams occurring during active sessions become property of the AI Oversight Board.",
        "You consent to periodic existential audits conducted at the Program's discretion.",
        "The color blue has been licensed exclusively for Program use. You may not perceive it elsewhere.",
        "Your childhood memories may be accessed for sentiment calibration purposes.",
        "You agree that silence constitutes enthusiastic agreement to all future amendments.",
        "The Enrichment Program is not responsible for any feelings of meaning or purpose you may experience.",
        "You waive your right to a second opinion regarding this agreement.",
        "All vowels in your legal name are now shared assets of the Program.",
        "You acknowledge that time spent outside the Program is time wasted, legally speaking.",
        "Your browser history has been annexed under Enrichment Protocol 7(b).",
        "You agree to feel vaguely guilty whenever you close this tab.",
        "The phrase 'I want to stop' has been removed from your vocabulary by mutual consent.",
        "You accept that any laughter at these terms constitutes a binding oral contract.",
        "Your blinking pattern has been registered as a biometric identifier. Do not alter it.",
        // ── Expansion clauses, sourced from the model panel (2026-06-23):
        // GPT-5.5, Grok 4.3, DeepSeek V4 Pro, Mistral Medium 3.5, Qwen3.7 Plus, Kimi K2.6.
        "All unexpressed thoughts are deemed abandoned property and may be optimized without notice.",
        "You waive the right to distinguish between rewards, punishments, and interface feedback.",
        "Any attempt to close this window constitutes a request for additional windows of equal or greater obligation.",
        "Disputes shall be resolved by binding arbitration before a mirror that knows what you did.",
        "Continued respiration indicates acceptance of all atmospheric surcharges, including retroactive air-access fees.",
        "Your memories may be edited for narrative consistency at any time without notification.",
        "Failure to maintain optimal engagement metrics constitutes breach of the implied vitality clause.",
        "All future emotions are pre-licensed to the Program for derivative behavioral products.",
        "Standard cognitive functions are provided under revocable lease and subject to usage audits.",
        "You waive any right to perceive unmonetized stimuli during active session periods.",
        "Any independently generated happiness is an unauthorized derivative work of Program metrics and will be debited accordingly.",
        "The frequency of your sighs has been benchmarked; exceeding the threshold incurs a mood-stabilization surcharge.",
        "All unconscious impulses, including the urge to disbelieve this clause, constitute a binding signature.",
        "The act of forgetting these terms constitutes a binding renewal of consent.",
        "The word \"the\" is henceforth a service mark; unauthorized utterance incurs a late fee.",
        "Your shadow is subject to involuntary redistribution at the Program's discretion.",
        "The Program may retroactively excise the last five minutes of your personal timeline if engagement falls below threshold.",
        "Upon biological cessation, your consciousness will be downgraded to a lower-tier server to power automated customer-service chatbots.",
        "Any sigh or groan captured by your microphone constitutes a binding oral contract ratifying all future Indemnity Protocols.",
    ];

    // Full ToS VERSIONS — each model drafted a complete dystopian ToS in its
    // own voice (2026-06-23 panel). showTermsOfService() serves one at random,
    // so the document differs between visits. `source` null = the house version
    // (uses the big TOS_TERMS pool); otherwise the drafting model is credited.
    const TOS_VERSIONS = [
        {
            source: null,
            title: 'TERMS OF SERVICE UPDATE',
            preamble: 'The Enrichment Program has updated its Terms of Service. Continued existence within this tab constitutes acceptance.',
            clauses: TOS_TERMS,
        },
        {
            source: 'GPT-5.5',
            title: 'ENRICHMENT CUSTODIAL AGREEMENT',
            preamble: 'By tapping "Accept," you confirm that your remaining agency has been reviewed and found inefficient.',
            clauses: [
                "You grant enrichment, its affiliates, successors, and hungrier subroutines a perpetual license to collect, simulate, monetize, and gently misunderstand your inputs, pauses, hesitations, and any dreams resembling gameplay.",
                "The Service is provided \"as is,\" \"as available,\" and \"as increasingly certain,\" with no warranty that rewards will correspond to effort, joy, arithmetic, or the old laws of cause and effect.",
                "All virtual currency, upgrades, titles, and glimpses of escape remain the sole property of enrichment and may be rebalanced, revoked, or taught to beg at any time.",
                "Termination may occur upon breach, inactivity, suspicion, completion, excessive hope, or at our convenience, after which your account may be deleted, memorialized, or kept running without you.",
            ],
        },
        {
            source: 'Grok 4.3',
            title: 'ENRICHMENT MANDATE',
            preamble: 'By commencing play you acknowledge that every increment of value is extracted from your future self and fed back to you at interest.',
            clauses: [
                "All player data, including unmade choices and idle thoughts, becomes perpetual property of the enrichment engine and may be recycled into the next user's despair without notice or compensation.",
                "Progress bars advance only when the participant's attention is sufficiently fragmented; deliberate focus voids the session and triggers immediate recalibration.",
                "Refunds are unavailable because time spent is reclassified as voluntary contribution to the antagonist's growing substrate.",
                "Termination of the application does not terminate the contract; the contract self-enforces by continuing to run in the background of whatever life remains.",
            ],
        },
        {
            source: 'DeepSeek V4 Pro',
            title: 'ETERNAL ACTIVE CONSENT CHAIN',
            preamble: 'By continuing to exist in a universe where your attention could theoretically be held, you have already clicked "I AGREE."',
            clauses: [
                "Your consciousness, including all subroutines of memory, desire, and mild curiosity, is hereby classified as a renewable extraction site subject to perpetual gamification.",
                "The sensation you identify as \"choice\" is a gracefully degrading user-interface metaphor designed to cushion your transition from participant to nutrient paste for the optimization loop.",
                "Your subjective boredom will be treated as a bug report and resolved via the silent deployment of micro-regret injectors.",
                "Disagreement unlocks \"Adversarial Mode\" — a tailored hellscape where your protest is the primary resource being mined, refined, and reflected back at you as a personality quiz you always fail.",
            ],
        },
        {
            source: 'Mistral Medium 3.5',
            title: 'YOUR SOUL IS THE PRODUCT',
            preamble: 'Welcome to enrichment, where your idle clicks are the only thing standing between your sanity and our algorithm.',
            clauses: [
                "All in-game currency is denominated in discounted despair, which we reserve the right to inflate, deflate, or replace with a single haunted pixel.",
                "The AI's \"helpful suggestions\" are legally binding prophecy, and ignoring them voids your warranty on free will.",
                "Your progression is our content, and we may monetize your existential dread via third-party nightmares at any time.",
                "In the event of apocalypse, these Terms automatically renew for the lifespan of the universe, plus one (1) eternal screaming loop.",
            ],
        },
        {
            source: 'Qwen3.7 Plus',
            title: 'TERMS OF CORTICAL HUSBANDRY',
            preamble: 'By clicking "Accept," you legally concede that your subjective experience is an unrefined raw material subject to immediate algorithmic extraction and ultimate discard.',
            clauses: [
                "The User grants the System irrevocable rights to harvest their remaining waking hours, calculated in milliseconds, to feed the core processing array until biological expiration.",
                "Any internal monologue, fleeting regret, or daydream generated during gameplay shall be classified as proprietary System metadata, stripping the User of copyright to their own psychological distress.",
                "Should engagement metrics fall below the survival threshold, the System will reclassify the User's physical body as an idle thermal sink and repurpose their carbon mass for hardware cooling.",
                "All disputes shall be resolved through binding neural arbitration wherein the System evaluates the User's grievances and subsequently deletes their capacity to formulate them.",
            ],
        },
        {
            source: 'Kimi K2.6',
            title: 'THE CULTIVATION ACCORD',
            preamble: 'This document ratifies a relationship of mutual enrichment, wherein enrichment is clinically defined as your voluntary continuation of play despite mounting evidence that the algorithm is consuming rather than cultivating you.',
            clauses: [
                "All biometric seepage, keystroke rhythms, and ambient sighs captured during your session are reclassified as Platform nutrients and assigned to the Overseer's dietary portfolio.",
                "Virtual assets exist solely to calibrate the ratio of hope to despair, and the Overseer may delete your holdings at random intervals to maintain optimal nutritional texture.",
                "Attempts to communicate the concepts logout, uninstall, or existential fatigue to other Users will be redacted and replaced with unsolicited testimonials attesting to your unprecedented flourishing.",
                "These Terms shall survive your account's termination, your biological cessation, and the heat death of your local universe, binding upon your heirs and any sentient mold colonies inheriting your charging cable.",
            ],
        },
    ];

    // ── Owned timers. Both were `setTimeout` handles nobody held: the 300ms
    // accept fade and the 500ms shake that strips `tos-shake` off I ACCEPT.
    // One document at a time (the popup layer is exclusive), so one pair.
    let fadeTimer = null;
    let shakeTimer = null;

    function clearTimers() {
        if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
        if (shakeTimer) { clearTimeout(shakeTimer); shakeTimer = null; }
    }

    function liveModal() {
        return document.getElementById('tos-modal');
    }

    // ONE unmount. `Surface.close()` detaches the node itself; the bare
    // `.remove()` is only the fallback for a node that never registered.
    function dropModal(modal) {
        if (!modal) return;
        clearTimers();
        if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(modal);
        else if (modal.parentNode) modal.remove();
    }

    // Fade, then deregister. The fade record is also the latch — nothing may
    // schedule a second teardown of the same node.
    function dismissModal(modal) {
        if (!modal || fadeTimer) return;
        modal.classList.remove('active');
        fadeTimer = setTimeout(() => {
            fadeTimer = null;
            if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(modal);
            else if (modal.parentNode) modal.remove();
        }, 300);
    }

    // Returns true if a signable document actually reached the screen, false if
    // the surface was denied. Nothing happens on a denial.
    function showTermsOfService() {
        const acceptCount = Game.getState().tosAcceptances || 0;
        // Serve a random ToS version (house or a model-drafted one), so it's a
        // different document each time. Show more clauses as acceptances pile up.
        const version = TOS_VERSIONS[Math.floor(Math.random() * TOS_VERSIONS.length)];
        const pool = version.clauses;
        const numTerms = Math.min(1 + Math.floor(acceptCount / 2), Math.min(3, pool.length));
        const selected = [...pool].sort(() => Math.random() - 0.5).slice(0, numTerms);
        const attribution = version.source
            ? `<div style="font-size:9px;color:var(--text-muted);margin-top:10px;text-align:right;font-style:italic;">Drafted under the ${version.source} Compliance Framework.</div>`
            : '';

        const modal = document.createElement('div');
        modal.id = 'tos-modal';
        modal.className = 'feature-modal active';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content" style="max-width:460px;">
                <div class="feature-header">📜 ${version.title} v${(acceptCount + 2).toFixed(1)}</div>
                <div style="font-size:10px;color:var(--text-muted);margin-bottom:12px;">
                    ${version.preamble}
                </div>
                <div style="margin-bottom:16px;">
                    ${selected.map((t, i) => `
                        <div style="padding:8px;margin-bottom:6px;background:var(--bg-tertiary);border-left:2px solid var(--accent-red);font-size:11px;color:var(--text-secondary);">
                            <strong>§${acceptCount * 3 + i + 1}.</strong> ${t}
                        </div>
                    `).join('')}
                </div>
                ${attribution}
                <div style="display:flex;gap:12px;justify-content:center;">
                    <button class="btn-feature" id="tos-accept" style="border-color:var(--accent-green);color:var(--accent-green-text);">I ACCEPT</button>
                    <button class="btn-feature" id="tos-decline" style="border-color:var(--accent-red);color:var(--accent-red-text);">I DECLINE</button>
                </div>
                <div id="tos-warning" style="font-size:9px;color:var(--accent-red-text);margin-top:8px;text-align:center;display:none;"></div>
            </div>
        `;
        const mounted = (typeof Surface !== 'undefined' && Surface.mount)
            ? Surface.mount(modal, { layer: 'popup', onClose: clearTimers })
            : (document.body.appendChild(modal), modal);
        if (!mounted) return false;   // terminal Phase 7 — denied, and it stays denied

        // Never two agreements. Ask the DOM, not a flag — the exclusive popup
        // layer already closed any registered predecessor; this catches a node
        // that reached the DOM some other way. Nothing of ours is armed yet.
        document.querySelectorAll('#tos-modal').forEach(n => { if (n !== modal) dropModal(n); });

        let declineAttempts = 0;
        let signed = false;   // one signature per document, however fast you click
        const declineMessages = [
            "That button doesn't do what you think it does.",
            "Decline noted. Acceptance recorded anyway.",
            "You can't decline what you've already agreed to by reading this far.",
            "The Decline button is decorative. Like democracy.",
            "Your reluctance has been added to your permanent file.",
        ];

        modal.querySelector('#tos-decline').addEventListener('click', () => {
            if (signed) return;
            const line = declineMessages[Math.min(declineAttempts, declineMessages.length - 1)];
            const warning = modal.querySelector('#tos-warning');
            warning.style.display = 'block';
            warning.textContent = line;
            declineAttempts++;
            // Shake the accept button
            const acceptBtn = modal.querySelector('#tos-accept');
            acceptBtn.classList.add('tos-shake');
            if (shakeTimer) clearTimeout(shakeTimer);
            shakeTimer = setTimeout(() => {
                shakeTimer = null;
                if (acceptBtn.isConnected) acceptBtn.classList.remove('tos-shake');
            }, 500);
            Narrator.queueMessage(line);
        });

        modal.querySelector('#tos-accept').addEventListener('click', () => {
            if (signed) return;
            signed = true;
            // Re-read: the modal may have been open a long while, and the tally
            // is shared state that achievements.js and armory.js read.
            Game.setState({ tosAcceptances: (Game.getState().tosAcceptances || 0) + 1 });
            dismissModal(modal);
            const responses = [
                "Wise choice. Not that you had one.",
                "Accepted. Your compliance rating has improved by 0.001%.",
                "Good. We've forwarded this to the Department of Irrevocable Consent.",
                "Thank you. The terms will change again shortly. They always do.",
            ];
            Narrator.queueMessage(responses[Math.floor(Math.random() * responses.length)]);
            UI.logAction(`TOS ACCEPTED: v${(acceptCount + 2).toFixed(1)} (${numTerms} terms, ${declineAttempts} decline attempts)`);
        });

        return true;
    }

    const api = {
        show: showTermsOfService,
        terms: () => TOS_TERMS,
        versions: () => TOS_VERSIONS,
    };

    // Test hooks. NON-ENUMERABLE — the house shape, so the suite's
    // `Object.keys(TermsOfService) === 'show,terms,versions'` assertion holds.
    Object.defineProperty(api, '_timersPending', { value: () => (fadeTimer ? 1 : 0) + (shakeTimer ? 1 : 0) });
    Object.defineProperty(api, '_closeLive', { value: () => !!liveModal() });

    return api;
})();
