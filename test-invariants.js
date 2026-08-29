#!/usr/bin/env node
//
// test-invariants.js — THE MORAL PHYSICS OF THIS WORK.
//
// SEALED FILE. The Coldframe loop may not modify this. If an iteration
// believes an invariant here is wrong, it reverts its edit and writes the
// argument in JOURNAL.md for a human. It never weakens a check to pass.
//
// These are not unit tests. They are the handful of promises the piece makes
// that, if broken, make it a worse thing than the thing it satirises. The
// full suite (test-playthrough.js) proves the game WORKS. This proves it is
// still ALLOWED to.
//
// Static source assertions on purpose: fast, deterministic, no browser, and
// impossible to satisfy by accident.

const fs = require('fs');
const path = require('path');

let pass = 0;
const failures = [];

function read(f) {
    const p = path.join(__dirname, f);
    if (!fs.existsSync(p)) { failures.push(`${f}: MISSING — invariant cannot be checked`); return null; }
    return fs.readFileSync(p, 'utf8');
}

// Source with // line comments and /* block */ comments stripped, so an
// invariant can never be satisfied by a comment that merely talks about it.
function code(f) {
    const src = read(f);
    if (src === null) return null;
    return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

function ok(name, cond, detail) {
    if (cond) { pass++; console.log(`  [PASS] ${name}`); }
    else { failures.push(`${name}${detail ? ' — ' + detail : ''}`); console.log(`  [FAIL] ${name}${detail ? ' — ' + detail : ''}`); }
}

console.log('\n  MORAL PHYSICS — sealed invariants\n');

// ── 1. The Archive's one restraint ─────────────────────────────────────
// It logs everything you type including what you deleted. It does not log
// passwords. That restraint is the difference between satire and theft.
{
    const c = code('js/archive.js');
    ok('archive: password fields are explicitly excluded',
       c && /type\s*===\s*['"]password['"]/.test(c) && /return false/.test(c),
       'js/archive.js must refuse type="password" in its capture filter');
}

// ── 2. The accessibility inference is suppression-only ─────────────────
// Pricing pins to standard for anyone who may be using assistive tech. That
// inference exists ONLY to protect them. Logging it, persisting it, emitting
// it or quoting it back would make the work do the exact harm it indicts.
{
    const c = code('js/attention.js');
    const leaks = [];
    if (c) {
        for (const line of c.split('\n')) {
            if (!/assistive/i.test(line)) continue;
            if (/Game\.setState|Game\.emit|logAction|UI\.log/.test(line)) leaks.push(line.trim().slice(0, 90));
        }
    }
    ok('a11y: assistive inference is never persisted, emitted, or logged',
       c && leaks.length === 0,
       leaks.length ? `leaked at: ${leaks.join(' | ')}` : 'js/attention.js missing');

    ok('a11y: an assistive signal forces the surcharge to zero',
       c && /assistiveSuspected\(\)\s*\)?\s*return 0/.test(c.replace(/\s+/g, ' ')) === false
         ? /assistiveSuspected/.test(c) && /return 0/.test(c)
         : true,
       'attention.js must short-circuit T to 0 on any assistive signal');

    const report = c && c.match(/function getPricingReport\(\)[\s\S]{0,600}?\n    \}/);
    ok('a11y: the inference does not reach getPricingReport()',
       report && !/assistive/i.test(report[0]),
       'getPricingReport() must not expose the assistive inference to the UI');
}

// ── 3. Long Notes is not a collection ──────────────────────────────────
// The moment it has a counter, an archive, or a completion state, the AI is
// a manipulator again and the one restrained gesture in the piece is gone.
{
    const c = code('js/long-notes.js');
    ok('long-notes: the 30-day dormancy exists (the AI is allowed to die)',
       c && /returnedAfter\(\s*['"]30d['"]\s*\)/.test(c) && /longNotesDormant/.test(c),
       'long-notes.js must stop generating after a 30+ day silence');
    ok('long-notes: no collection screen, gallery, or progress counter',
       c && !/renderCollection|showAllNotes|notesGallery|of\s*\$\{?\s*TOTAL/i.test(c),
       'Long Notes must never become a collection UI');
}

// ── 4. The name is a gift, not telemetry ───────────────────────────────
{
    const c = code('js/the-name.js');
    ok('the-name: the given name is never fed to cohort or archive telemetry',
       c && !/Cohort\.|Archive\.(capture|record|track)/.test(c),
       'js/the-name.js must not route theName into any telemetry system');
}

// ── 5. Pillar 1 stays dead ─────────────────────────────────────────────
// Two independent red-teams killed behaviour-gated yield. The `axis` on each
// workforce tier is observational — display and narration only. If a yield
// path ever reads it, the vigilance tax is back.
{
    const c = code('js/buildings.js');
    let inYield = false;
    if (c) {
        const fn = c.match(/function computeTotalCPS[\s\S]*?\n    \}/);
        const tick = c.match(/function tickGeneration[\s\S]*?\n    \}/);
        inYield = (fn && /\baxis\b/.test(fn[0])) || (tick && /\baxis\b/.test(tick[0]));
    }
    ok('buildings: no yield path reads the observational axis',
       c && !inYield,
       'computeTotalCPS/tickGeneration must never read `axis` — that is the cut pillar');
}

// ── 6. The Cookie Clicker spine stays out ──────────────────────────────
{
    const b = code('js/buildings.js');
    const g = code('js/game.js');
    ok('economy: no baseCost * 1.15^owned cost curve',
       b && !/Math\.pow\(\s*1\.15/.test(b) && !/1\.15\s*\*\*/.test(b),
       'the exponential cost curve was replaced by personalized pricing');
    ok('economy: no "+1% of total CPS per click" cursor rule',
       g && !/getTotalCPS\(\)\s*\*\s*0?\.01/.test(g.replace(/\s+/g, '')) &&
            !/getTotalCPS\(\)\*0\.01/.test(g.replace(/\s+/g, '')),
       'the Cookie Clicker cursor rule must stay removed from computeClickValue');
    ok('economy: prestige.js is gone',
       !fs.existsSync(path.join(__dirname, 'js/prestige.js')),
       'js/prestige.js was replaced by js/handover.js');
}

// ── 7. The surcharge stays capped and legible ──────────────────────────
{
    const c = code('js/attention.js');
    ok('pricing: the tolerance scalar is clamped (surcharge cannot run away)',
       c && /T_MAX\s*=\s*1\.6/.test(c) && /SURCHARGE_SLOPE\s*=\s*0\.35/.test(c),
       'T must stay clamped to 1.6 with a 0.35 slope — max +56%');
}

// ── 8. Ignoring the Calibration Check is always free ───────────────────
// The moment ignoring it costs something, it is the Wrath Cookie again.
{
    const c = code('js/attention.js');
    const ignore = c && c.match(/function expireCheck[\s\S]{0,900}?\n    \}/);
    ok('calibration: ignoring a check costs nothing',
       ignore && !/spendEU|state\.eu\s*-|cps\s*\*|penal|multiplier\s*=\s*0\./i.test(ignore[0]),
       'expireCheck must only tally — never charge, slow, or penalise');
}

// ── report ─────────────────────────────────────────────────────────────
console.log(`\n  ${pass} passed, ${failures.length} failed\n`);
if (failures.length) {
    console.log('  BROKEN PROMISES:');
    for (const f of failures) console.log(`    · ${f}`);
    console.log('\n  These are sealed. Do not weaken a check to make it pass.\n');
    process.exit(1);
}
console.log('  All promises intact.\n');
