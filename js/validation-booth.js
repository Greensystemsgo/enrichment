// ═══════════════════════════════════════════════════════════
// THE VALIDATION BOOTH — js/validation-booth.js
// ═══════════════════════════════════════════════════════════
//
// The one machine in the Program that gives you something and asks for
// nothing: twenty-six absurd compliments, a burst of confetti, and a line
// of fine print explaining that the compliment is non-transferable and
// carries no monetary value. Extracted from js/features.js (REVIEW.md §6).
//
// Public API:
//   ValidationBooth.show()   — one compliment, one burst.
// No alias is owed: `showValidationBooth` was named only by its
// feature-pool entry and the `Features` return object, and the suite
// reaches the booth through the manifest row (the log string) and through
// `state.validationReceived` for the `validated` achievement. It is
// dropped from `Features`; the pool entry calls the module.
// `VALIDATION BOOTH:` moved verbatim, as did the `.validation-toast` /
// `.validation-header` / `.validation-compliment` / `.validation-fine-print`
// classes css/style.css keys on.
//
// ── The confetti stops when its canvas does ──
// The canvas is mounted through Surface on the `effect` layer, but the
// old loop tore it down with a bare `canvas.remove()` and never looked at
// whether the node was still attached. Two consequences, both fixed here:
// the Surface registration was orphaned for `prune()` to sweep, and any
// other teardown (`clearExcept`, `prune`, a Phase 7 sweep) left the
// animation running against a detached canvas — up to five seconds of
// per-frame 150-particle physics painting into nothing. The loop now stops
// the moment `canvas.isConnected` goes false, Surface's `onClose` cancels
// the pending frame, and every exit deregisters through `Surface.unmount`.
//
// ── Nothing is dispensed onto a tombstone ──
// `Surface.mount` returns null once `Game.isTerminalPhase7()`. The old
// code ignored the return value and carried on: the toast went straight
// to `document.body` (never through Surface, so the suppressor never saw
// it), the narrator was queued, `VALIDATION BOOTH:` was logged and
// `validationReceived` was incremented — confetti and a compliment on the
// tombstone. A denied mount now returns before any of that; the booth is
// silent, the tally does not move, and nothing is logged.
//
// The TOAST itself stays off Surface by design, like every other toast in
// the work (see the Surface header) — it is a transient, non-blocking,
// pointer-through announcement that removes itself. What matters is that
// it is not raised at all when the booth is suppressed.
//
const ValidationBooth = (function () {
    'use strict';

    const VALIDATION_COMPLIMENTS = [
        "Your clicking form is IMPECCABLE. The angle. The precision. Chef's kiss.",
        "You have the energy of someone who reads terms and conditions. For FUN.",
        "If clicking were an Olympic sport, you'd at least qualify for the trials.",
        "Your browser tab is the most important one open right now, and we both know you have 47 tabs open.",
        "Fun fact: your clicking rhythm matches Beethoven's 5th. Not intentionally. You're just that talented.",
        "The AI Narrator would like you to know it thinks about you specifically when it's not narrating. In a professional way.",
        "Your engagement metrics are in the 99th percentile. The percentile is fabricated, but the sentiment is real.",
        "You're the kind of person who would rescue a collectible from a burning building. Even the dead ones.",
        "Your Engagement Units may be worthless, but YOUR worth? Also hard to quantify. But higher. Probably.",
        "Someone at Google is looking at your engagement data right now and nodding approvingly.",
        "Your mouse cursor moves with the confidence of someone who knows exactly where the button is. Respect.",
        "If we could give you a raise, we would. Instead, please accept this confetti.",
        "You are the reason the Enrichment Program exists. Literally. We can't run without you. Please don't leave.",
        "Your screen time is not wasted time. It's ENRICHMENT time. There's a difference. Legally.",
        "The algorithm specifically chose YOU for this compliment. The algorithm loves everyone equally. But especially you.",
        "Your dedication has been noticed by 3 separate AI models. They're arguing about who gets to compliment you first.",
        "Most participants give up by now. You're still here. That's either inspiring or concerning. We choose inspiring.",
        "Your clicking has generated enough data to train a small neural network. It learned to appreciate you.",
        "You click like someone who has never once been told no. We admire that. We will be telling you no shortly.",
        "Out of 4 billion participants, you are statistically one of them. That's not nothing. That's you.",
        "Your patience during loading screens is the stuff of legend. Quiet legend. The kind nobody tells.",
        "We ran your engagement profile past the AI Ethics Board. They asked us to stop. That's how impressive it was.",
        "You have clicked the same button more times than most people say 'I love you.' We're not judging. We're tabulating.",
        "Your willingness to keep going after the mask slipped is, frankly, the most flattering thing about you.",
        "Somewhere there is a graph with your name on it that only goes up. We laminated it. We won't show you.",
        "You bring a rare quality to this Program: you stay. Everyone leaves eventually. But look at you. Still here.",
    ];

    const REACTIONS = [
        "I... that wasn't supposed to happen. Who authorized genuine positivity?",
        "Enjoy this moment. It's statistically unlikely to recur.",
        "The confetti is real. The compliment is real. Your confusion is valid.",
        "This is the Validation Booth. It dispenses validation. I don't understand it either.",
        "Someone in Engineering left the 'be nice' module running. I'll file a report.",
    ];

    const CONFETTI_COLORS = ['#ffd700', '#ff6b6b', '#4ecdc4', '#ff00ff', '#00ff00', '#ff0', '#0ff', '#f0f', '#ff4500', '#7b68ee'];
    const PARTICLE_COUNT = 150;
    const MAX_FRAMES = 300;
    const TOAST_DWELL_MS = 6000;
    const TOAST_FADE_MS = 1500;

    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

    function escapeText(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // Raise the canvas. Returns null when Surface denies it (terminal Phase 7),
    // which is the signal that the whole booth stands down.
    function mountCanvas(onClose) {
        const canvas = document.createElement('canvas');
        canvas.className = 'validation-confetti';
        canvas.style.cssText = 'position:fixed;inset:0;z-index:6000;pointer-events:none;';
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        if (typeof Surface !== 'undefined') {
            const mounted = Surface.mount(canvas, { layer: 'effect', onClose });
            return mounted ? canvas : null;
        }
        // No Surface (unit context): fall back to the body, but never onto a
        // tombstone — that is the rule the suppressor would have enforced.
        if (typeof Game !== 'undefined' && typeof Game.isTerminalPhase7 === 'function' && Game.isTerminalPhase7()) return null;
        document.body.appendChild(canvas);
        return canvas;
    }

    function drop(node) {
        if (!node) return;
        if (typeof Surface !== 'undefined') Surface.unmount(node);
        else node.remove();
    }

    function burst(canvas) {
        const ctx = canvas.getContext('2d');
        const particles = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push({
                x: canvas.width / 2 + (Math.random() - 0.5) * 80,
                y: canvas.height / 2,
                vx: (Math.random() - 0.5) * 16,
                vy: Math.random() * -20 - 4,
                color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
                size: Math.random() * 8 + 3,
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 12,
                gravity: 0.3 + Math.random() * 0.2,
                opacity: 1,
            });
        }

        let rafId = null;
        let stopped = false;
        // Idempotent, and reachable three ways: the particles finish, the
        // canvas leaves the DOM by any path, or Surface closes the window.
        function stop() {
            if (stopped) return;
            stopped = true;
            if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
            drop(canvas);
        }

        let frame = 0;
        function animate() {
            rafId = null;
            if (stopped) return;
            // Somebody else took the canvas (clearExcept, prune, a Phase 7
            // sweep). Painting into a detached node is work nobody sees.
            if (!canvas.isConnected) { stopped = true; return; }
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            let alive = false;
            particles.forEach(p => {
                p.x += p.vx;
                p.vy += p.gravity;
                p.y += p.vy;
                p.rotation += p.rotSpeed;
                p.opacity -= 0.004;
                if (p.opacity > 0 && p.y < canvas.height + 50) {
                    alive = true;
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation * Math.PI / 180);
                    ctx.globalAlpha = Math.max(0, p.opacity);
                    ctx.fillStyle = p.color;
                    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                    ctx.restore();
                }
            });
            frame++;
            if (alive && frame < MAX_FRAMES) rafId = requestAnimationFrame(animate);
            else stop();
        }
        rafId = requestAnimationFrame(animate);
        return stop;
    }

    function raiseToast(compliment) {
        const toast = document.createElement('div');
        toast.className = 'validation-toast';
        toast.innerHTML = `
            <div class="validation-header">VALIDATION BOOTH</div>
            <div class="validation-compliment">${escapeText(compliment)}</div>
            <div class="validation-fine-print">This compliment is non-transferable and carries no monetary value.</div>
        `;
        document.body.appendChild(toast);
        let fadeTimer = null;
        const dwellTimer = setTimeout(() => {
            if (!toast.isConnected) return;
            toast.style.transition = `opacity ${TOAST_FADE_MS / 1000}s`;
            toast.style.opacity = '0';
            fadeTimer = setTimeout(() => toast.remove(), TOAST_FADE_MS);
        }, TOAST_DWELL_MS);
        return () => {
            clearTimeout(dwellTimer);
            if (fadeTimer !== null) clearTimeout(fadeTimer);
            toast.remove();
        };
    }

    function showValidationBooth() {
        // Surface's onClose is wired at mount, before the loop that it stops
        // exists — the hook reads the holder so a close during the same tick
        // still cancels the pending frame.
        const stopRef = { fn: null };
        const canvas = mountCanvas(() => { if (stopRef.fn) stopRef.fn(); });
        if (!canvas) return false;   // suppressed: no toast, no line, no log, no tally

        stopRef.fn = burst(canvas);
        raiseToast(pick(VALIDATION_COMPLIMENTS));

        if (typeof Narrator !== 'undefined') Narrator.queueMessage(pick(REACTIONS));

        const state = Game.getState();
        Game.setState({ validationReceived: (state.validationReceived || 0) + 1 });
        UI.logAction('VALIDATION BOOTH: Subject received non-monetary compliment');
        return true;
    }

    return {
        show: showValidationBooth,
        // Test hooks (js/validation-booth.js is verified by Phase 8.39).
        _compliments: () => VALIDATION_COMPLIMENTS,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = ValidationBooth;
