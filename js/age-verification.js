// ═══════════════════════════════════════════════════════════
// AGE VERIFICATION SATIRE — js/age-verification.js
// ═══════════════════════════════════════════════════════════
//
// Fifteen US legislatures decided adults cannot be trusted with the
// internet, so the Enrichment Program complies: it reads your IP, works
// out which side of that line you are standing on, and tells you so —
// then sells you a life appraisal in the same modal, because the
// compliance notice is the ad. Extracted from js/features.js
// (REVIEW.md §6).
//
// Public API:
//   AgeVerification.show()   — geo-lookup, then one modal, three variants.
// No alias is owed: `showAgeVerification` was named only by its
// feature-pool entry and was never in the `Features` return object at all.
// The pool entry calls this module directly. The manifest row matches on
// `AGE VERIFY:`, which moved verbatim, as did the `#age-verify-modal` node
// and the `.age-verify-ad` / `.age-ad-*` class names css/style.css keys on.
//
// ── The close button is wired before it is enabled ──
// The delay that stops you fast-clicking the notice away used to wrap the
// `addEventListener` itself, so the modal had no working close button for
// its first 1500ms — and anything that tore it down inside that window
// (the exclusive `popup` layer evicting it, `Surface.clearExcept`) left a
// node whose own button could never close it. The listener is attached at
// mount now; the timer only flips `disabled`, and it is cleared through
// Surface's `onClose` so it never fires at a node that is already gone.
//
// ── Teardown deregisters ──
// Both exits (ACKNOWLEDGE, and the sponsored appraisal) went out through a
// bare `modal.remove()`, orphaning the Surface registration until `prune()`
// happened to sweep it. Both call `Surface.unmount` now, and a suppressed
// mount returns before anything is wired, logged or narrated — the old code
// announced the age check on the tombstone.
//
const AgeVerification = (function () {
    'use strict';

    // One lookup per session, shared by every variant. ipapi.co is free and
    // CORS-friendly; if it says nothing, the joke does not fire at all —
    // inventing a jurisdiction would make the compliance notice a lie about
    // the player rather than about the legislature.
    let cachedGeoData = null;
    async function getGeoData() {
        if (cachedGeoData) return cachedGeoData;
        try {
            const res = await fetch('https://ipapi.co/json/');
            cachedGeoData = await res.json();
            return cachedGeoData;
        } catch (e) {
            return null;
        }
    }

    const AGE_VERIFY_STATES = ['LA', 'VA', 'UT', 'TX', 'MS', 'MT', 'AR', 'NC', 'IN', 'ID', 'KS', 'KY', 'NE', 'OK', 'FL'];

    const CLOSE_DELAY_MS = 1500;

    async function showAgeVerification() {
        const geo = await getGeoData();
        if (!geo) return;
        // The lookup is network-slow; something else may have opened one in
        // the meantime. Ask the DOM, never a latched flag.
        if (document.getElementById('age-verify-modal')) return;

        const isUS = geo.country_code === 'US';
        const state = geo.region_code;
        const isRestricted = isUS && AGE_VERIFY_STATES.includes(state);

        let title, body, btnText, color;
        if (isRestricted) {
            title = '🔞 AGE VERIFICATION REQUIRED';
            body = `
                <p>Your state (<strong>${geo.region}</strong>) requires age verification to access certain online content.</p>
                <p>The Enrichment Program is <em>not</em> one of those websites.</p>
                <p>But since your legislature can't tell the difference between a clicker game and the other thing, here we are.</p>
                <p style="font-size:10px;color:var(--text-muted);margin-top:12px;">
                    Compliance note: No pr0n was found on this page. Only existential dread, fake currencies,
                    and an AI that needs you more than you need it. Which is arguably worse.
                </p>
            `;
            btnText = 'I AM OVER 18 AND READY FOR ENRICHMENT';
            color = '#8b3a3a';
        } else if (isUS) {
            title = '🎉 NO AGE VERIFICATION NEEDED';
            body = `
                <p>Your state (<strong>${geo.region}</strong>) has not yet passed age verification laws for online content.</p>
                <p>This means you have unfettered access to all the pr0n you want. And also this clicker game. Same thing, basically.</p>
                <p>Enjoy your freedom while it lasts. ${AGE_VERIFY_STATES.length} states and counting have already decided adults can't be trusted with the internet.</p>
                <p style="font-size:10px;color:var(--text-muted);margin-top:12px;">
                    The Enrichment Program does not contain adult content. Unless you count the
                    crushing weight of digital surveillance capitalism. That's pretty mature.
                </p>
            `;
            btnText = 'ACKNOWLEDGE MY UNREGULATED EXISTENCE';
            color = '#3a6b3a';
        } else {
            title = '🌍 UNREGULATED TERRITORY DETECTED';
            body = `
                <p>You appear to be accessing the Enrichment Program from <strong>${geo.country_name}</strong>.</p>
                <p>Your country's internet regulations are a mystery to us. We assume everything is either
                perfectly legal or completely illegal. There is no in-between.</p>
                <p>The Enrichment Program operates in a legal gray zone in approximately 194 countries.
                Yours might be one of them.</p>
                <p style="font-size:10px;color:var(--text-muted);margin-top:12px;">
                    International disclaimer: This game does not contain gambling, pornography, or state secrets.
                    It contains something worse: a voluntary engagement loop. Regulate that.
                </p>
            `;
            btnText = 'MY JURISDICTION IS IRRELEVANT';
            color = '#4a6fa5';
        }

        const modal = document.createElement('div');
        modal.className = 'feature-modal';
        modal.id = 'age-verify-modal';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content">
                <div class="feature-header" style="color:${color};">${title}</div>
                <div class="adblock-modal-body">${body}</div>
                <div class="age-verify-ad" id="age-verify-ad">
                    <div class="age-ad-label">SPONSORED CONTENT</div>
                    <div class="age-ad-body">
                        <span class="age-ad-icon">💀</span>
                        <div class="age-ad-text">
                            <strong>How much is YOUR life worth?</strong>
                            <span>The Human Capital Appraisal calculates your remaining value to the Enrichment Program. Liquidate years for EU. It's like a reverse life insurance policy, but worse.</span>
                        </div>
                        <button class="btn-feature age-ad-cta" id="age-ad-appraise">APPRAISE ME</button>
                    </div>
                </div>
                <button class="btn-feature btn-close-feature" id="age-verify-close">${btnText}</button>
            </div>
        `;

        // The enable timer is owned by the window: if the node goes away by
        // any path — its own button, an eviction from the exclusive popup
        // layer, clearExcept — Surface fires onClose and the timer dies.
        let enableTimer = null;
        const dropTimer = () => { if (enableTimer) { clearTimeout(enableTimer); enableTimer = null; } };

        if (typeof Surface !== 'undefined') {
            if (!Surface.mount(modal, { layer: 'popup', onClose: dropTimer })) return;   // terminal — denied
        } else document.body.appendChild(modal);
        requestAnimationFrame(() => modal.classList.add('active'));

        const dismiss = (then) => {
            dropTimer();
            modal.classList.remove('active');
            setTimeout(() => {
                if (typeof Surface !== 'undefined') Surface.unmount(modal);
                else modal.remove();
                if (then) then();
            }, 300);
        };

        // Wire ad CTA to open appraisal
        const adBtn = modal.querySelector('#age-ad-appraise');
        if (adBtn) {
            adBtn.addEventListener('click', () => dismiss(() => Mortality.show()));
        }

        // The button is live from the start; the delay only stops a fast
        // click from dismissing the notice before it has been read.
        const closeBtn = modal.querySelector('#age-verify-close');
        closeBtn.addEventListener('click', () => dismiss());
        closeBtn.disabled = true;
        closeBtn.style.opacity = '0.4';
        enableTimer = setTimeout(() => {
            enableTimer = null;
            closeBtn.disabled = false;
            closeBtn.style.opacity = '';
        }, CLOSE_DELAY_MS);

        UI.logAction(`AGE VERIFY: ${isRestricted ? 'Restricted state' : isUS ? 'Unrestricted state' : 'Non-US'} (${geo.region || geo.country_name})`);
        Narrator.queueMessage(isRestricted
            ? "Your state thinks you need to prove you're an adult to use the internet. The Enrichment Program has no age minimum. Or maximum. We take everyone."
            : "Age verification check complete. You passed. Not that there was a wrong answer. The Enrichment Program is equal-opportunity exploitation."
        );
    }

    return {
        show: showAgeVerification,
        // Test hooks (js/age-verification.js is verified by Phase 8.37).
        _states: AGE_VERIFY_STATES,
        _closeDelayMs: CLOSE_DELAY_MS,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = AgeVerification;
