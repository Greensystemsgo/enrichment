# Queue

One lane: **cut**. The panel (REVIEW.md) is unanimous that the work is past
the point where more content helps, so this lane's job is subtraction and the
craft that makes subtraction safe.

Format: `- [ ]` open · `- [~]` claimed · move to DONE or BLOCKED when finished.
Take the TOP unblocked item. Do not shop for an easier one.

## NOW — cut

The panel's rulings stand on their own authority. A human is not gating these.

- [ ] **Curate the self-roast inventory down to ~30 lethal lines.**
      `js/transmissions.js` holds 165+ across 13 model voices. Grok named this
      the single weakest thing in the work: "It smashes the antagonist into a
      revue so nobody has to sit with one machine that is lying, then guilty,
      then needy. You keep proving you know what you are; that's fear the
      satire won't land." Keep the sharpest ~30, weighted toward the voices
      that carry Phase 7. Do NOT redistribute the cut lines elsewhere. Retire
      any test that froze a deleted line. MODEL_REGISTRY entries stay — the
      provenance record is history and is not content to trim.

- [ ] **Delete Dead Internet Chat.** `js/chat.js` (576 ln, 16 personas), its
      script tag, its CSS, its feature-pool entry, its achievements and its
      tests. 3 votes to cut: "a party trick named after an essay" (Grok); "a
      stale meme" (DeepSeek); "adds noise to a game that needs to feel like a
      claustrophobic 1:1 hostage situation" (Gemini). Delete it; do not
      relocate the personas. The work is a two-hander and the crowd is in the
      way of it.

- [ ] **Trim the FAQ from 29 answers to 6.** `js/pages.js`. "Twenty-five
      answers too many. Players read three, get the joke, and scroll past."
      Keep the ones doing structural work — the Privacy Policy lie the Archive
      needs, the accessibility one, and the four coldest. Delete the rest
      outright. Retire any test that froze a deleted answer.

- [ ] **Reduce The Armory from a room to a line.** `js/armory.js`. "Critique in
      inventory form" (GPT-5.6); "a plaque that tells you the thesis" (Grok).
      Its closing line — *"You were never safe. You were only unbothered."* —
      is the strongest sentence in the file and must survive somewhere it can
      still land. Decide where, put it there, remove the ledger.

- [ ] **Synchronicity: one correlation that lands once, or delete it.**
      `js/synchronicity.js` + `js/synch-subscribe.js`. "A parlor trick — a joke
      for other programmers, not an emotional lever" (Gemini); "the weakest
      existing system… an API demo that can be described more vividly than it
      can be felt" (GPT-5.6). Grok's alternative to deletion is the brief: keep
      exactly ONE correlation, make it land in the body, and never repeat it.
      Try that first. If you cannot make one land, delete the subsystem and say
      in the journal what you tried. Either outcome is a complete iteration.

- [ ] **Harden The Visit so it stays visibly compromised.** `js/the-visit.js`.
      The panel split 2–1 to keep it, but GPT-5.6 found the real problem: "The
      AI being needy does not make it safe." It is powerful if the point is
      that intimacy has become a constraint; it is weak if the player is
      expected to read the remaining choice as romantic rather than coercive.
      Removing WALK AWAY must read as a door closing, not a reconciliation.
      Go through the sequence line by line and make sure it does.

- [ ] **Make one thing cost something, and stay costed.** See REVIEW.md §3.
      Two panelists independently charged that the work stages harm and then
      refunds it — offline reverts, Handover subtracts nothing, ignoring a
      Calibration Check is free, pricing is capped. The accessibility pin and
      the no-punish-absence rule are NOT negotiable, so find the cost that
      survives both. Design it, record the ruling in REVIEW.md §3, implement,
      verify. If no such cost exists without breaking a sealed promise, say so
      in the journal with the argument — that is a legitimate BLOCKED.

- [ ] **Split `js/features.js` (5,654 lines) — extract ONE coherent subsystem.**
      Pick the cleanest seam, move it to its own module with an IIFE and a
      public API matching house style, add the script tag, verify. One
      subsystem per iteration; do not attempt the whole file. Note in the
      journal which seam you took and which you would take next.

## BACKLOG — new work, after the cutting

Ordered by how much each says that nothing else already says (REVIEW.md §5).

- [ ] **The Digest** — submitted text cited the way a paper cites a corpus:
      tokenised on screen, ugly splits, then a narrator sentence that is your
      words reordered, footnoted `[you, 14:02]`. The Archive proves it kept
      your keystrokes; this proves it became them. Strongest idea of the round.
- [ ] **The Redaction** — permanently redact one archive item on the export
      screen; later the AI must speak around an actual gap and gets no
      replacement confession.
- [ ] **The Ahead** — late Phase 5 the narrator stumbles and asks you not to
      look; the sources contain tomorrow's lines, including a Phase 7 line it
      has not earned. No puzzle, no reward.
- [ ] **The Inference Appeal** — contest a price or cohort; due process that
      cannot undo the harm.
- [ ] **The Muscle-Memory Consent Trap** — inline confirms that escalate into
      invasive concessions you click through by habit; Phase 7 produces the
      timestamps.

## OVERTURNED

- [x] ~~The Lookalike Audience~~ — previously approved 4–0 to BUILD, now killed
      4–0 by the art-project panel. See REVIEW.md §0. Do not resurrect it
      without a human ruling.

## DONE

## BLOCKED

---

## Sources for refills

`REVIEW.md` §2 (decoration), §3 (the cost problem), §5 (new ideas), §6
(housekeeping) · `JOURNAL.md` follow-ups · `ECONOMY_REDESIGN.md` deferrals.
