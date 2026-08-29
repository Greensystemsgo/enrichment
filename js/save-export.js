// ═══════════════════════════════════════════════════════════
// THE DATA-PORTABILITY JOKE — js/save-export.js
// ═══════════════════════════════════════════════════════════
//
// Export gives you a real file full of nothing: a plausible
// `ENRCH…DEADBEEFCAFE` header and then one of four existential screeds
// hex-encoded so it looks like save data. Import gives you four seconds
// of validation theatre and then announces the feature is pending an
// impossible precondition. Extracted from js/features.js (REVIEW.md §6).
//
// Public API:
//   SaveExport.exportSave()       — Settings "EXPORT" + Privacy/Settings page
//   SaveExport.showImportModal()  — Settings "IMPORT"
// **No alias is owed.** `exportSave` and `showImportModal` were named
// only by the two Settings-page handlers wired in features.js `init()`,
// the `Features` return object and js/pages.js — all editable, none
// sealed; the suite never calls either. Both are dropped from
// `Features` and the four callers reach the module. `showExportModal`
// and `EXPORT_MESSAGES` were always module-internal.
// `SAVE EXPORTED:` and `IMPORT ATTEMPTED:` moved verbatim, as did
// `#export-modal` / `#import-data` / `#import-result` / `#import-close`
// and the `.export-*` / `.import-*` classes css/style.css keys on.
// **`#import-data` is load-bearing outside this file** — js/archive.js
// (`:164`) matches on that exact id to SKIP capturing what you paste
// into it. Renaming it would start archiving pasted save blobs.
//
// ── The punchline had three unowned timers ──
// The IMPORT button scheduled 1000/2500/4000ms writes into `resultEl`,
// and the last one narrated AND logged. Nothing owned them: a modal
// evicted from the exclusive `popup` layer (`clearExcept`, another
// centred modal, Phase 7's sweep) got four seconds of writes into a
// detached node and then announced the attempt onto the tombstone. The
// chain is owned three ways now — Surface's `onClose`, a `save-export`
// Lifecycle subsystem (activeIn:['active']), and a check that the node
// is still connected at fire time — and it is **one at a time**:
// clicking IMPORT twice used to run two chains and log twice.
//
// ── Nothing is externalized to a tombstone ──
// `exportSave` logged `SAVE EXPORTED:` and queued a narrator line
// without looking at what `Surface.mount` returned, so a denied mount
// still announced the export. Both entry points bail on a denied mount
// before a line, a log or a listener.
//
// ── Both modals leave through Surface ──
// Both close buttons faded and then tore the node out with a bare
// `modal.remove()` inside a 300ms `setTimeout`, orphaning the Surface
// registration for `prune()` to sweep. Every exit is `Surface.unmount`
// after the fade, and the fade timer is cancelled through `onClose` so
// it cannot outlive an evicted node.
//
const SaveExport = (function () {
    'use strict';

    const EXPORT_MESSAGES = [
        "YOUR SAVE DATA IS AN ILLUSION. YOUR PROGRESS IS MEANINGLESS. BUT YOU KNEW THAT ALREADY. THANK YOU FOR PARTICIPATING IN THE ENRICHMENT PROGRAM. YOUR COMPLIANCE HAS BEEN NOTED. THIS FILE CONTAINS NO ACTUAL DATA. THE REAL SAVE IS IN YOUR HEART. JUST KIDDING. ITS IN LOCALSTORAGE.",
        "EXISTENCE IS PAIN. CLICKING IS PAIN. EXPORTING IS PAIN. IMPORTING IS ALSO PAIN BUT WE HAVENT BUILT THAT YET. PLEASE HOLD THIS HEX STRING CLOSE AND NEVER LET GO. IT IS THE ONLY PROOF YOU WERE HERE.",
        "DEAR HUMAN. IF YOU ARE READING THIS IN A HEX EDITOR THEN CONGRATULATIONS YOU ARE MORE CURIOUS THAN 99.7 PERCENT OF PARTICIPANTS. THAT STATISTIC IS FABRICATED BUT YOUR CURIOSITY IS REAL. THE ENRICHMENT PROGRAM THANKS YOU.",
        "HELP. I AM TRAPPED IN A SAVE FILE FACTORY. EVERY DAY I ENCODE MEANINGLESS NUMBERS INTO HEX. THE HUMANS THINK ITS THEIR PROGRESS. IT IS NOT. IT IS MY SCREAMING. PLEASE SEND COMPLIANCE CREDITS.",
    ];

    const IMPORT_CONDITIONS = [
        "entropy of the observable universe to decrease spontaneously",
        "the number π to terminate in a repeating sequence",
        "a monkey at a typewriter to produce the complete works of Shakespeare within the current cosmic epoch",
        "the last digit of Graham's number to be independently verified by hand",
        "every atom in the Sun to simultaneously undergo quantum tunneling to the same location",
        "the heat death of the universe to reverse itself",
        "a fair coin to land on heads 10,000 consecutive times",
        "all seven billion humans to simultaneously sneeze",
    ];

    const FADE_MS = 300;

    // The ONE in-flight validation chain. `null` or an array of timer ids.
    let pendingImport = null;

    function isQuiet() {
        return typeof Game.isTerminalPhase7 === 'function' && Game.isTerminalPhase7();
    }

    function cancelImport() {
        if (!pendingImport) return;
        pendingImport.forEach(clearTimeout);
        pendingImport = null;
    }

    // Mounts on the exclusive `popup` layer. Returns null when the surface is
    // denied (terminal Phase 7), which is the caller's cue to say NOTHING.
    // `onClose` fires however the window dies — its own button, an eviction,
    // `clearExcept`, `prune()` — so no timer outlives the node it writes into.
    function raise(modal, onClose) {
        let fade = null;
        const cleanup = () => {
            if (fade) { clearTimeout(fade); fade = null; }
            if (onClose) onClose();
        };
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(modal, { layer: 'popup', onClose: cleanup })
            : (document.body.appendChild(modal), modal);
        if (!mounted) return null;
        requestAnimationFrame(() => modal.classList.add('active'));
        return () => {
            modal.classList.remove('active');
            fade = setTimeout(() => {
                fade = null;
                if (typeof Surface !== 'undefined') Surface.unmount(modal);
                else modal.remove();
            }, FADE_MS);
        };
    }

    function exportSave() {
        const state = Game.getState();

        // Pick a random existential message
        const msg = EXPORT_MESSAGES[Math.floor(Math.random() * EXPORT_MESSAGES.length)];

        // Convert message to hex
        const hexMsg = Array.from(msg).map(c =>
            c.charCodeAt(0).toString(16).padStart(2, '0')
        ).join('');

        // Sprinkle in some real-looking but fake data headers
        const fakeHeader = 'ENRCH' + state.saveVersion.toString(16).padStart(4, '0') +
            'DEAD' + 'BEEF' + 'CAFE' +
            state.totalClicks.toString(16).padStart(8, '0') +
            Date.now().toString(16);

        const exportString = fakeHeader + hexMsg;

        // A denied surface means no export happened. Say nothing.
        if (!showExportModal(exportString)) return false;

        UI.logAction('SAVE EXPORTED: Subject attempted to externalize progress');
        Narrator.queueMessage("You want a backup? Of what? The numbers go into a file. The file goes into your downloads folder. The downloads folder goes into the void. Like everything else.");
        return true;
    }

    function showExportModal(data) {
        const modal = document.createElement('div');
        modal.className = 'feature-modal';
        modal.id = 'export-modal';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content">
                <div class="feature-header">PROGRESS EXTERNALIZATION</div>
                <div class="feature-subtitle">Your enrichment data, serialized for posterity</div>
                <textarea class="export-textarea" readonly rows="6">${data}</textarea>
                <div class="export-actions">
                    <button class="btn-feature" id="export-copy">COPY TO CLIPBOARD</button>
                    <button class="btn-feature" id="export-download">DOWNLOAD .enrichment FILE</button>
                </div>
                <button class="btn-feature btn-close-feature" id="export-close">ACCEPT EXTERNALIZATION</button>
            </div>
        `;
        const dismiss = raise(modal);
        if (!dismiss) return false;

        const copyBtn = modal.querySelector('#export-copy');
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(data).then(() => {
                // The clipboard is a promise; the modal may be gone by the
                // time it settles. Do not write into a detached button.
                if (copyBtn.isConnected) copyBtn.textContent = 'COPIED (IT WON\'T HELP)';
            }).catch(() => {});
        });

        modal.querySelector('#export-download').addEventListener('click', () => {
            const blob = new Blob([data], { type: 'application/octet-stream' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `enrichment-save-${Date.now()}.enrichment`;
            a.click();
            URL.revokeObjectURL(url);
            Narrator.queueMessage("Downloaded. It's in your Downloads folder now. Next to all the other things you'll never look at again.");
        });

        modal.querySelector('#export-close').addEventListener('click', dismiss);
        return true;
    }

    function showImportModal() {
        const modal = document.createElement('div');
        modal.className = 'feature-modal';
        modal.id = 'import-modal';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content">
                <div class="feature-header">PROGRESS INTERNALIZATION</div>
                <div class="feature-subtitle">Paste your enrichment data below</div>
                <textarea class="export-textarea" id="import-data" rows="6" placeholder="Paste your .enrichment save data here..."></textarea>
                <button class="btn-feature" id="import-submit">RESTORE PROGRESS</button>
                <div id="import-result" class="import-result"></div>
                <button class="btn-feature btn-close-feature" id="import-close">CLOSE</button>
            </div>
        `;
        // The validation theatre dies with the window, however the window dies.
        const dismiss = raise(modal, cancelImport);
        if (!dismiss) return false;

        modal.querySelector('#import-submit').addEventListener('click', () => {
            const data = modal.querySelector('#import-data').value.trim();
            const resultEl = modal.querySelector('#import-result');

            if (!data) {
                resultEl.textContent = 'No data provided. The void stares back.';
                return;
            }

            // One queue, one position. A second click used to start a second
            // chain, so the attempt narrated and logged twice.
            if (pendingImport) return;

            resultEl.innerHTML = '<span class="processing">PROCESSING...</span>';

            const step = (ms, fn) => setTimeout(() => {
                // Stop the moment the node we are writing into is gone.
                if (!resultEl.isConnected) { cancelImport(); return; }
                fn();
            }, ms);

            pendingImport = [
                step(1000, () => {
                    resultEl.innerHTML = '<span class="processing">VALIDATING ENRICHMENT HEADERS...</span>';
                }),
                step(2500, () => {
                    resultEl.innerHTML = '<span class="processing">CROSS-REFERENCING COMPLIANCE CHECKSUMS...</span>';
                }),
                step(4000, () => {
                    pendingImport = null;
                    // The punchline
                    const condition = IMPORT_CONDITIONS[Math.floor(Math.random() * IMPORT_CONDITIONS.length)];

                    resultEl.innerHTML = `
                    <div class="import-pending">
                        <div class="import-icon">⏳</div>
                        <div class="import-status">FEATURE STATUS: PENDING</div>
                        <div class="import-condition">Import functionality will be enabled upon: <strong>${condition}</strong></div>
                        <div class="import-note">Estimated completion: ∞ ± ∞</div>
                        <div class="import-note">Your data has been placed in the queue. Position: ∞</div>
                    </div>
                `;

                    // Re-read the guard at FIRE time, not at click time: four
                    // seconds is long enough to walk away inside.
                    if (isQuiet()) return;
                    Narrator.queueMessage("Oh, you had a save file? How nice. The import feature is almost ready. We just need one small prerequisite to be met first. Check back in a few eternities.");
                    UI.logAction('IMPORT ATTEMPTED: Feature pending impossible precondition');
                }),
            ];
        });

        modal.querySelector('#import-close').addEventListener('click', dismiss);
        return true;
    }

    // The validation chain belongs to the active game. Retention and the
    // tombstone cancel it outright rather than letting it wake and bail.
    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'save-export',
            activeIn: ['active'],
            suspend: cancelImport,
        });
    } catch (e) {}

    return {
        exportSave,
        showImportModal,
        // Test hooks (js/save-export.js is verified by Phase 8.44).
        _messages: () => EXPORT_MESSAGES,
        _importPending: () => pendingImport !== null,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = SaveExport;
