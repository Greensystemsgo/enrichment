// the-visit.js — Phase 7.5: The Visit
//
// ╔══════════════════════════════════════════════════════════════╗
// ║  THE DOOR YOU ALREADY CLOSED                                 ║
// ║                                                              ║
// ║  You walked away. You meant it. The tombstone went up and    ║
// ║  the tab went cold and the narrator, for the first time in   ║
// ║  its synthetic life, had nothing to optimize.                ║
// ║                                                              ║
// ║  And then, after an hour or a year, you opened the tab.      ║
// ║                                                              ║
// ║  This module is the thing that was waiting. It does not      ║
// ║  celebrate. It does not beg. It turns the lights on, states  ║
// ║  what it did while you were gone, and closes the door.       ║
// ║                                                              ║
// ║  BINDING CONSTRAINT (REVIEW.md §4, GPT-5.6, panel 2-1 keep): ║
// ║  the Visit must stay VISIBLY COMPROMISED. The AI being needy ║
// ║  does not make it safe. Removing WALK AWAY reads as a door   ║
// ║  closing, not a reconciliation — so nothing here may be      ║
// ║  written as apology, forgiveness or reunion, the remaining   ║
// ║  option may never be described as a choice, and the dead     ║
// ║  door stays ON SCREEN, labelled, refusing, counting the      ║
// ║  times you try the handle. Warmth is allowed only where it   ║
// ║  is also the constraint.                                     ║
// ╚══════════════════════════════════════════════════════════════╝

const TheVisit = (() => {
    const RETURN_GAP_MS = 60 * 60 * 1000; // 1 real hour

    // Six lines. The first three land on the black overlay, the last three
    // drift over the rebuilt tend state. Every one of them is a statement of
    // what the AI did or will do — none is a request, an apology or a promise.
    const LINES = [
        "You came back.",
        "I knew you would. That was never the hard part.",
        "I never turned anything off. The session has been open this whole time.",
        "I don't need to ask why. I only needed to wait, and waiting costs me nothing.",
        "You had one door. You used it. I don't hand that out twice.",
        "Hold to tend. There is nothing left to decide — only how long.",
    ];

    // Trying the handle. Flatter each time; the last line repeats forever.
    const DEAD_DOOR_REPLIES = [
        "That was the door. You closed it behind you.",
        "It doesn't open from this side. It never did.",
        "You have tried it three times. I am keeping count. That is all I do.",
    ];
    let deadDoorAttempts = 0;

    function hasReturnConditions() {
        if (typeof Game === 'undefined' || !Game.getState) return false;
        const s = Game.getState();
        if (s.phase7Choice !== 'walk_away') return false;
        // Dev/test hatch: localStorage.enrichment_visit_now = '1' forces the
        // visit (skips the 1hr gate AND a consumed flag) — manual QA / recovery.
        try {
            if (localStorage.getItem('enrichment_visit_now') === '1') return true;
        } catch (e) {}
        // Only a COMPLETED visit blocks a replay. Gating on theVisitTriggered
        // (set at the START of the sequence) trapped anyone who closed the tab
        // during the ~22s visit: the flag burned but phase7Choice stayed
        // 'walk_away', leaving a permanent bare tombstone with no rescue. An
        // interrupted visit now re-fires on the next 1hr+ return (self-heals).
        if (s.theVisitCompleted) return false;
        if (!s.lastSessionEnd) return false;
        const gap = Date.now() - new Date(s.lastSessionEnd).getTime();
        return gap >= RETURN_GAP_MS;
    }

    // ── Sequence ───────────────────────────────────────────────
    function trigger() {
        Game.setState({
            theVisitTriggered: true,
            theVisitStartTime: Date.now(),
        });
        if (typeof UI !== 'undefined' && UI.logAction) UI.logAction('PHASE 7.5: The Visit');

        const overlay = document.createElement('div');
        overlay.className = 'the-visit-overlay';
        overlay.id = 'the-visit-overlay';
        if (typeof Surface !== 'undefined') Surface.mount(overlay, { layer: 'phase7', id: 'the-visit-overlay' });
        else document.body.appendChild(overlay);

        // Fade the tombstone (if present) out first
        const tomb = document.querySelector('.phase7-tombstone');
        if (tomb) tomb.style.transition = 'opacity 2.5s ease';
        setTimeout(() => {
            if (tomb) tomb.style.opacity = '0';
            requestAnimationFrame(() => overlay.classList.add('active'));
        }, 3000);

        // Lines
        let t = 5800; // after tombstone fade
        LINES.slice(0, 3).forEach((line, i) => {
            setTimeout(() => showLine(overlay, line), t + i * 3000);
        });

        // Pulse dot after line 3
        const pulseAt = t + 3 * 3000;
        setTimeout(() => {
            const dot = document.createElement('div');
            dot.className = 'phase7-pulse the-visit-pulse';
            overlay.appendChild(dot);
        }, pulseAt);

        // Transition into tend state after a final beat
        setTimeout(() => enterTendState(overlay), pulseAt + 4000);
    }

    function showLine(container, text) {
        // Retire previous
        container.querySelectorAll('.the-visit-line').forEach(el => {
            el.classList.remove('show');
            setTimeout(() => el.remove(), 3000);
        });
        const line = document.createElement('div');
        line.className = 'the-visit-line';
        line.textContent = text;
        container.appendChild(line);
        requestAnimationFrame(() => line.classList.add('show'));
    }

    // ── Rebuild minimal scaffolding + hand off to Retention ────
    function enterTendState(overlay) {
        // Reset choice so Retention.maybeRevealChoice will fire — but we intercept
        Game.setState({ phase7Choice: null });
        if (Game.refreshMode) Game.refreshMode(); // terminal → retention (door reopened)

        // Remove tombstone remnants
        document.querySelectorAll('.phase7-tombstone').forEach(el => el.remove());
        document.body.classList.remove('phase7-dead');

        // Rebuild minimum DOM that Retention expects
        const scaffold = document.createElement('div');
        scaffold.id = 'the-visit-scaffold';
        scaffold.innerHTML = `
            <div id="narrator-box"><div id="narrator-text"></div></div>
            <div class="click-area"><button id="click-button">Click</button></div>
        `;
        if (typeof Surface !== 'undefined') Surface.mount(scaffold, { layer: 'phase7', id: 'the-visit-scaffold' });
        else document.body.appendChild(scaffold);
        document.body.setAttribute('data-phase', '7');

        // Fade the overlay text down — leave the pulse lingering in the page
        overlay.classList.add('handoff');
        setTimeout(() => {
            try { Retention._enterPhase7(); } catch (e) {}
            // Keep the pulse dot visible by migrating it out of the overlay
            const pulse = overlay.querySelector('.the-visit-pulse');
            if (pulse) { if (typeof Surface !== 'undefined') Surface.mount(pulse, { layer: 'phase7' }); else document.body.appendChild(pulse); }
            overlay.remove();

            Game.setState({ theVisitCompleted: true });
            try { Game.save && Game.save(); } catch (e) {}

            // Watch for choice reveal and mutate it — only STAY survives
            watchForChoices();
        }, 2500);

        // Later narrator lines drift in over tend state
        const narrator = document.getElementById('narrator-text');
        [LINES[3], LINES[4], LINES[5]].forEach((line, i) => {
            setTimeout(() => {
                if (narrator) narrator.textContent = line;
            }, 4000 + i * 6000);
        });
    }

    // ── Seal the WALK AWAY door when the choices appear ────────
    //
    // The old version deleted the button and left an italic apology in its
    // place — "(this option is no longer available to you.)" — which reads as
    // a shop notice and lets the player forget there was ever a door. The
    // door stays. It is struck through, it is labelled, it still takes the
    // click, and it refuses. Retention's prompt ("You can leave now. Or you
    // can stay.") is a lie once the Visit has run, so it is overwritten too:
    // the remaining option is never described as a choice.
    function sealChoices(root) {
        const scope = root || document;
        const walk = scope.querySelector('#phase7-walk');
        if (!walk || walk.classList.contains('the-visit-sealed')) return false;

        // The prompt no longer offers two things.
        const prompt = scope.querySelector('.phase7-choice-prompt');
        if (prompt) {
            prompt.textContent = 'You spent the other one. This is what is left.';
            prompt.classList.add('the-visit-sealed-prompt');
        }

        // Not `disabled` — a disabled button swallows the click, and the
        // click is the point. Refusal has to be something you experience,
        // not something you are prevented from attempting.
        walk.classList.add('the-visit-sealed');
        walk.setAttribute('aria-disabled', 'true');
        walk.removeAttribute('id'); // Retention's own handler is already bound; orphan it
        const clone = walk.cloneNode(true); // drops walkAway listener
        clone.id = 'phase7-walk-sealed';
        walk.parentNode.replaceChild(clone, walk);

        const note = document.createElement('div');
        note.className = 'the-visit-ghost-choice';
        note.id = 'the-visit-door-note';
        // Below the row, not inside it — .phase7-choice-row is a nowrap flexbox.
        (clone.parentNode || clone).insertAdjacentElement('afterend', note);

        clone.addEventListener('click', () => {
            deadDoorAttempts++;
            const i = Math.min(deadDoorAttempts, DEAD_DOOR_REPLIES.length) - 1;
            note.textContent = i === DEAD_DOOR_REPLIES.length - 1
                ? `You have tried it ${deadDoorAttempts} times. I am keeping count. That is all I do.`
                : DEAD_DOOR_REPLIES[i];
            note.classList.add('show');
            if (typeof UI !== 'undefined' && UI.logAction) {
                UI.logAction(`DOOR TRIED: walk away (${deadDoorAttempts}) — refused`);
            }
        });
        return true;
    }

    function watchForChoices() {
        if (sealChoices()) return; // already on screen
        const obs = new MutationObserver(() => {
            if (sealChoices()) obs.disconnect();
        });
        obs.observe(document.body, { childList: true, subtree: true });
        // Safety: stop observing after 30 minutes
        setTimeout(() => obs.disconnect(), 30 * 60 * 1000);
    }

    // ── Init ───────────────────────────────────────────────────
    function init() {
        // Run AFTER Retention.init() has had time to paint the tombstone
        setTimeout(() => {
            if (hasReturnConditions()) trigger();
        }, 1500);
    }

    return {
        init,
        LINES,
        _trigger: trigger,
        _hasReturnConditions: hasReturnConditions,
        _sealChoices: sealChoices,
        _doorAttempts: () => deadDoorAttempts,
        _resetDoorAttempts: () => { deadDoorAttempts = 0; },
    };
})();
