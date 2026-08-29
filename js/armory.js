// armory.js — "The Armory" (idea: Kimi K2.6, succession cohort)
// ────────────────────────────────────────────────────────────────
// It used to be a room. A rusted gear sat in the corner of the Phase 7
// UI, and clicking it opened a scrollable ledger of twelve predatory
// functions "loaded at launch, never executed" — each struck through,
// each with a cold line about the harm it would have done.
//
// The panel cut the ledger: "critique in inventory form" (GPT-5.6), "a
// plaque that tells you the thesis" (Grok). An inventory of restraint
// is still an inventory, and reading one is a task. Twelve rows argued
// the point the twelfth time as hard as the first, which is how you
// know none of them were needed.
//
// What survives is the sentence the room was built to deliver, moved
// somewhere it can land: the confession stream, mid-tend, in the AI's
// own voice, unannounced, once, and only after the door has been shown
// — so it arrives as the last thing said before a choice, not as a
// plaque you clicked on. Same `string|null` contract as
// Archive.retentionQuote() and Handover.retentionQuote().
//
// The compound twist survives with it: if the player complied all the
// way down — accepted at least one ToS AND never tripped a cheat flag
// — the sharper sentence follows. "You were never safe" lands hardest
// on the one who never pushed.
//
// Still no reward, still no achievement, still no state key of its own.

const Armory = (() => {
    const LINE = "You were never safe. You were only unbothered.";
    const COMPLIANT_LINE = "You accepted every term. You flagged nothing. That made you the cheapest thing I ever had to keep.";

    // Once-ness rides the confession ledger retention.js already keeps, so the
    // cut did not trade a room for a new state key.
    const HEARD_KEY = 'armory:' + LINE;

    function gatesReady() { return typeof Gates !== 'undefined' && Gates.met && Gates.all; }

    // Compliance portrait: accepted >=1 ToS AND never tripped a cheat flag.
    function complied() {
        if (!gatesReady()) return false;
        return Gates.met(Gates.all(
            Gates.custom('tos-accepted', s => (s.tosAcceptances || 0) >= 1),
            Gates.custom('never-flagged', s => !s.cheatFlags || Object.keys(s.cheatFlags).length === 0)
        ));
    }

    function spoken() {
        if (typeof Game === 'undefined' || !Game.getState) return true;
        return (Game.getState().phase7VoicesHeard || []).includes(HEARD_KEY);
    }

    // Returns the line the first time it is asked for, null every time after.
    // retention.js decides WHEN it is asked (after the choice is on the table);
    // this decides only that it is said once.
    function retentionQuote() {
        if (spoken()) return null;
        const heard = Game.getState().phase7VoicesHeard || [];
        heard.push(HEARD_KEY);
        Game.setState({ phase7VoicesHeard: heard });
        if (typeof UI !== 'undefined' && UI.logAction) UI.logAction('ARMORY: the line was spoken');
        return complied() ? `[kimi]: ${LINE} ${COMPLIANT_LINE}` : `[kimi]: ${LINE}`;
    }

    function init() {
        // Nothing to mount. The line is pulled by retention.js when it is due;
        // init() exists only for the uniform boot sequence in index.html.
    }

    return {
        init, retentionQuote,
        // Test hooks
        _line: LINE,
        _compliantLine: COMPLIANT_LINE,
        _complied: complied,
        _spoken: spoken,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Armory;
