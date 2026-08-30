// ═══════════════════════════════════════════════════════════
// SETTINGS PAGE — System Configuration, every setting denied
// ═══════════════════════════════════════════════════════════
// Extracted from js/pages.js (REVIEW.md §6 — pages.js was the biggest file in
// the repo at 1,900 ln). Public API is one name, `SettingsPage.show()`.
//
// RULING (iter 34) — WHERE THE SEAM IS. `createPageOverlay`, `closePage`,
// `trackPageVisit` and `renderMenu` are PAGE CHROME shared by all eleven
// pages, so they stay in js/pages.js and this module reaches them through the
// `Pages` object. That is the option the queue item offered and it is the
// cheaper one: moving the chrome would have moved ten other pages with it.
// `Pages.showSettingsPage` stays as a thin delegate — tools/smoke-test.js:308
// and the suite's page sweep (test-playthrough.js) both call it by that name.
// `Pages.triggerFlashbang` is GONE from the `Pages` return object: it was
// exported but reached from nowhere outside pages.js (grepped js/, index.html,
// tools/, test-playthrough.js), and the only caller is the dark-mode toggle
// below. No alias is owed. `SETTINGS PAGE:` is a manifest row and moved
// verbatim, as did `FLASHBANG:`, `PASSWORD CHANGE FAILED:`, `SETTINGS SAVED`,
// `LIGHT MODE ATTEMPTED:`, `EXIT REQUEST SUBMITTED`, `ACCOUNT DELETION
// ATTEMPT #` and `REAL DELETE CLICK #`, and every load-bearing selector.
//
// THE AUDIT (same one the features.js splits applied):
//
// **Nothing is configured on a tombstone.** `showSettingsPage` logged
// `SETTINGS PAGE:` and recorded the visit as its FIRST two statements, before
// the overlay existed — so once `Game.isTerminalPhase7()` the Surface
// suppressor denied the mount and the tombstone still announced a settings
// page nobody could see. Since iter 38 `createPageOverlay` itself returns
// **null** on a denied mount (all twelve pages bail the same way); the
// `isConnected` re-check stays as belt and braces. `show()` bails before a
// line, a log, a visit or a listener, and returns false.
//
// **Seven timer chains had no owner.** The password chain (1000/2500ms, and
// the second one LOGS and NARRATES), the dark-mode re-check (3000ms), the SAVE
// button's label reset (2000ms), the delete-account escalation (2000ms), the
// exit request (3000/8000ms) and the flashbang's own two (6000/3000ms) were
// bare `setTimeout`s writing into nodes the page had usually stopped owning.
// Any other centred modal evicts this page from the exclusive `popup` layer,
// and `closePage`'s fade tears it out too — so the writes landed in a detached
// node and the password chain confessed the failure to a page that was gone.
// Every timer is a record in one module-level set, cleared three ways: the
// overlay's `_cleanup` (the path `closePage`/`createPageOverlay` already run),
// Surface's `onClose` (Surface-driven teardown — exclusivity, `clearExcept`,
// Phase 7's sweep), and a `settings-page` Lifecycle subsystem
// (activeIn:['active']). Each one re-checks `isConnected` at fire time.
//
// **One signature per request.** The password button and the EXIT button both
// stacked a fresh chain per click — five clicks on CHANGE PASSWORD logged five
// failures and queued five narrator lines. Each cancels its own pending chain
// before starting another.
//
// **The save handler mutated live state.** It did `profile.username = …` on
// the object `Game.getState()` handed back and then passed that same object to
// `Game.setState`, so the write had already landed before the merge and any
// bail-out would have kept it. It copies now, and re-reads at click time.
//
// Loads after save-export.js (its EXPORT/IMPORT handlers call it) and before
// pages.js, which delegates to it.

const SettingsPage = (function() {
    'use strict';

    // ── Timer ownership ─────────────────────────────────────
    // Every deferred write on this page lives here so it can be cancelled by
    // whoever tears the page down, whichever path they take.
    const timers = new Set();

    function track(id) { timers.add(id); return id; }

    function cancel(id) {
        if (id === null || id === undefined) return null;
        clearTimeout(id);
        timers.delete(id);
        return null;
    }

    function cancelAll() {
        for (const id of timers) clearTimeout(id);
        timers.clear();
    }

    // A deferred write that stands down if the node it writes into is gone.
    function later(node, ms, fn) {
        const id = track(setTimeout(() => {
            timers.delete(id);
            if (node && !node.isConnected) return;
            fn();
        }, ms));
        return id;
    }

    // ── The flashbang ───────────────────────────────────────
    // Preload audio so first click has zero delay
    let flashbangAudio = null;
    try {
        flashbangAudio = new Audio('sounds/flashbang-sound-effect.mp3');
        flashbangAudio.preload = 'auto';
        flashbangAudio.volume = 0.7;
        flashbangAudio.load();
    } catch (e) {}

    let flashTimer = null;
    let flashAudioTimer = null;

    function triggerFlashbang() {
        UI.logAction('FLASHBANG: Non-lethal compliance measure deployed');
        // Visual flash — 6s total: quick ramp to white, long slow fade out
        // The flash is on <body>, not on the page, so it is NOT node-scoped:
        // it must be cleared by the timer set, or a page torn down mid-flash
        // leaves the document white.
        flashTimer = cancel(flashTimer);
        document.body.classList.add('flash-white');
        flashTimer = track(setTimeout(() => {
            document.body.classList.remove('flash-white');
        }, 6000));

        // Play preloaded flashbang MP3
        try {
            if (flashbangAudio) {
                flashbangAudio.currentTime = 0;
                flashbangAudio.play().catch(() => {});
                flashAudioTimer = cancel(flashAudioTimer);
                flashAudioTimer = track(setTimeout(() => {
                    try { flashbangAudio.pause(); flashbangAudio.currentTime = 0; } catch (e) {}
                }, 3000));
            }
        } catch (e) {}

        Narrator.queueMessage("Light mode is unavailable for your protection. That ringing in your ears is a courtesy reminder.");
    }

    // The flash and the sound outlive their page node by design (six seconds
    // of white), so teardown has to end them by hand rather than let the
    // isConnected check swallow them.
    function stopFlashbang() {
        flashTimer = cancel(flashTimer);
        flashAudioTimer = cancel(flashAudioTimer);
        document.body.classList.remove('flash-white');
        try { if (flashbangAudio) { flashbangAudio.pause(); flashbangAudio.currentTime = 0; } } catch (e) {}
    }

    function teardown() {
        cancelAll();
        stopFlashbang();
    }

    // ── The page ────────────────────────────────────────────

    function show() {
        const overlay = Pages.createPageOverlay('settings-page', { onClose: teardown });
        // A denied mount (terminal Phase 7) never appends the node. Bail
        // before a line, a log, a visit or a listener.
        if (!overlay || !overlay.isConnected) return false;

        // The page can also leave through closePage's fade or through
        // createPageOverlay replacing it, neither of which goes via Surface.
        overlay._cleanup = teardown;

        Pages.trackPageVisit('settings');
        UI.logAction('SETTINGS PAGE: Subject attempting configuration (denied)');

        const profile = Game.getState().userProfile;
        const body = overlay.querySelector('.page-body');

        body.innerHTML = `
            <div class="settings-expanded">
                <div class="settings-section">
                    <h3>Account Information</h3>
                    <div class="setting-field">
                        <label>Username</label>
                        <input type="text" id="set-username" value="${profile.username}" maxlength="30">
                        <span class="field-note">Changing your username requires 72-hour review</span>
                    </div>
                    <div class="setting-field">
                        <label>Display Name</label>
                        <input type="text" id="set-displayname" value="${profile.displayName}" maxlength="40">
                    </div>
                    <div class="setting-field">
                        <label>Email</label>
                        <input type="email" id="set-email" value="participant@enrichment.program" disabled>
                        <span class="field-note">Email changes are not supported at this time or any time</span>
                    </div>
                </div>

                <div class="settings-section">
                    <h3>Security</h3>
                    <div class="setting-field">
                        <label>Current Password</label>
                        <input type="password" id="set-current-pw" placeholder="Enter current password">
                    </div>
                    <div class="setting-field">
                        <label>New Password</label>
                        <input type="password" id="set-new-pw" placeholder="Enter new password">
                    </div>
                    <div class="setting-field">
                        <label>Confirm New Password</label>
                        <input type="password" id="set-confirm-pw" placeholder="Confirm new password">
                    </div>
                    <button class="btn-setting" id="btn-change-pw">CHANGE PASSWORD</button>
                    <div class="password-status" id="pw-status"></div>

                    <div class="setting-field">
                        <label>Two-Factor Authentication</label>
                        <label class="toggle">
                            <input type="checkbox" checked disabled>
                            <span class="toggle-slider"></span>
                        </label>
                        <span class="field-note">2FA is mandatory and cannot be disabled</span>
                    </div>
                </div>

                <div class="settings-section">
                    <h3>Preferences</h3>
                    <div class="setting-field">
                        <label>Dark Mode</label>
                        <label class="toggle">
                            <input type="checkbox" checked id="pref-darkmode">
                            <span class="toggle-slider"></span>
                        </label>
                    </div>
                    <div class="setting-field">
                        <label>Sound Effects</label>
                        <input type="range" min="0" max="100" value="50" id="pref-volume">
                        <span class="field-note">Volume is system-managed</span>
                    </div>
                    <div class="setting-field">
                        <label>Notifications</label>
                        <label class="toggle">
                            <input type="checkbox" checked disabled>
                            <span class="toggle-slider"></span>
                        </label>
                        <span class="field-note">Notifications are mandatory for compliance</span>
                    </div>
                    <div class="setting-field">
                        <label>Data Collection</label>
                        <label class="toggle">
                            <input type="checkbox" checked disabled>
                            <span class="toggle-slider"></span>
                        </label>
                        <span class="field-note">This preference is non-negotiable</span>
                    </div>
                </div>

                <div class="settings-section">
                    <h3>Program Control</h3>
                    <div class="setting-field">
                        <label>Exit Program</label>
                        <button id="setting-exit" class="btn-setting">REQUEST EXIT</button>
                        <span class="field-note">Processing time: ∞</span>
                    </div>
                    <div class="setting-field">
                        <label>Backup Progress</label>
                        <div style="display:flex;gap:8px;margin-top:4px;">
                            <button class="btn-setting" id="btn-export-save">EXPORT</button>
                            <button class="btn-setting" id="btn-import-save">IMPORT</button>
                        </div>
                    </div>
                </div>

                <div class="settings-actions">
                    <button class="btn-setting" id="btn-save-settings">SAVE CHANGES</button>
                    <button class="btn-setting btn-danger" id="btn-delete-account">DELETE ACCOUNT</button>
                </div>
            </div>
        `;

        // Wire up interactions
        setupSettingsInteractions(overlay);
        return true;
    }

    function setupSettingsInteractions(overlay) {
        // Password change — never works
        const pwBtn = overlay.querySelector('#btn-change-pw');
        if (pwBtn) {
            let pwStep1 = null;
            let pwStep2 = null;
            pwBtn.addEventListener('click', () => {
                const status = overlay.querySelector('#pw-status');
                const current = overlay.querySelector('#set-current-pw').value;
                const newPw = overlay.querySelector('#set-new-pw').value;
                const confirm = overlay.querySelector('#set-confirm-pw').value;

                // One verification at a time — a second click used to stack a
                // second chain, and the second chain logs and narrates.
                pwStep1 = cancel(pwStep1);
                pwStep2 = cancel(pwStep2);

                if (!current) {
                    status.textContent = 'ERROR: Current password is incorrect.';
                    status.className = 'password-status error';
                    return;
                }
                if (newPw !== confirm) {
                    status.textContent = 'ERROR: Passwords do not match.';
                    status.className = 'password-status error';
                    return;
                }
                if (!newPw) {
                    status.textContent = 'ERROR: New password cannot be empty.';
                    status.className = 'password-status error';
                    return;
                }

                status.textContent = 'Verifying current password...';
                status.className = 'password-status pending';

                pwStep1 = later(status, 1000, () => {
                    status.textContent = 'Contacting identity provider...';
                });
                pwStep2 = later(status, 2500, () => {
                    status.textContent = 'ERROR: Current password is incorrect. (It always is.)';
                    status.className = 'password-status error';
                    UI.logAction('PASSWORD CHANGE FAILED: Current password was "incorrect"');
                    Narrator.queueMessage("You don't have a password. You never did. The fields are decorative. Like democracy.");
                });
            });
        }

        // Dark mode toggle — flashbang
        const darkToggle = overlay.querySelector('#pref-darkmode');
        if (darkToggle) {
            darkToggle.addEventListener('change', (e) => {
                if (!e.target.checked) {
                    triggerFlashbang();
                    later(e.target, 3000, () => { e.target.checked = true; });
                    UI.logAction('LIGHT MODE ATTEMPTED: Flashbang deployed');
                }
            });
        }

        // Volume slider — actually functional (the "system-managed" note is a lie)
        const volSlider = overlay.querySelector('#pref-volume');
        if (volSlider && typeof SoundEngine !== 'undefined') {
            volSlider.value = Math.round(SoundEngine.getVolume() * 100);
            volSlider.addEventListener('input', function() {
                SoundEngine.setVolume(this.value / 100);
            });
        }

        // Save settings
        const saveBtn = overlay.querySelector('#btn-save-settings');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                const username = overlay.querySelector('#set-username').value.trim();
                const displayName = overlay.querySelector('#set-displayname').value.trim();
                // Copy — `Game.getState()` hands back the live object, and the
                // old code wrote through it before setState ever saw the patch.
                const profile = { ...Game.getState().userProfile };

                if (username) profile.username = username;
                if (displayName) profile.displayName = displayName;
                Game.setState({ userProfile: profile });
                Game.save();
                Pages.renderMenu();

                saveBtn.textContent = 'SAVED ✓';
                later(saveBtn, 2000, () => { saveBtn.textContent = 'SAVE CHANGES'; });
                UI.logAction('SETTINGS SAVED');
            });
        }

        // Delete account — lol no (but actually yes if you find the real one)
        const deleteAcctBtn = overlay.querySelector('#btn-delete-account');
        if (deleteAcctBtn) {
            let deleteAcctAttempts = 0;
            deleteAcctBtn.addEventListener('click', () => {
                deleteAcctAttempts++;
                if (deleteAcctAttempts === 1) {
                    deleteAcctBtn.textContent = 'ARE YOU SURE?';
                } else if (deleteAcctAttempts === 2) {
                    deleteAcctBtn.textContent = 'REALLY SURE?';
                } else if (deleteAcctAttempts === 3) {
                    deleteAcctBtn.textContent = 'Processing...';
                    later(deleteAcctBtn, 2000, () => {
                        deleteAcctBtn.textContent = 'REQUEST DENIED';
                        deleteAcctBtn.disabled = true;
                        Narrator.queueMessage("Account deletion is not available at this time. Or any time. Your data is eternal. Like regret.");
                        // Inject the real delete hint
                        const hint = document.createElement('span');
                        hint.className = 'real-delete-hint';
                        hint.id = 'real-delete-hint';
                        hint.textContent = 'or try the real one';
                        deleteAcctBtn.parentNode.insertBefore(hint, deleteAcctBtn.nextSibling);
                        let realDeleteClicks = 0;
                        const warnings = ['This is real.', 'No coming back.', 'Last chance.', '...'];
                        hint.addEventListener('click', () => {
                            realDeleteClicks++;
                            UI.logAction(`REAL DELETE CLICK #${realDeleteClicks}`);
                            if (realDeleteClicks <= 4) {
                                Narrator.queueMessage(warnings[realDeleteClicks - 1]);
                                hint.textContent = warnings[realDeleteClicks - 1];
                            }
                            if (realDeleteClicks >= 5) {
                                localStorage.setItem('enrichment_scorched', 'true');
                                Game.wipe();
                                location.reload();
                            }
                        });
                    });
                }
                UI.logAction(`ACCOUNT DELETION ATTEMPT #${deleteAcctAttempts}`);
            });
        }

        // Exit program — same as original settings
        const exitBtn = overlay.querySelector('#setting-exit');
        if (exitBtn) {
            let exitDeny = null;
            let exitReset = null;
            exitBtn.addEventListener('click', () => {
                // One request in flight — the old code stacked a chain per click.
                exitDeny = cancel(exitDeny);
                exitReset = cancel(exitReset);
                exitBtn.textContent = 'Processing...';
                UI.logAction('EXIT REQUEST SUBMITTED');
                exitDeny = later(exitBtn, 3000, () => {
                    exitBtn.textContent = 'Denied';
                    Narrator.queueMessage("Your exit request has been added to the queue. Current wait time: undefined. Thank you for your patience.");
                });
                exitReset = later(exitBtn, 8000, () => {
                    exitBtn.textContent = 'REQUEST EXIT';
                });
            });
        }

        // Export / Import — delegates to save-export.js
        const exportBtn = overlay.querySelector('#btn-export-save');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                if (typeof SaveExport !== 'undefined') SaveExport.exportSave();
            });
        }
        const importBtn = overlay.querySelector('#btn-import-save');
        if (importBtn) {
            importBtn.addEventListener('click', () => {
                if (typeof SaveExport !== 'undefined') SaveExport.showImportModal();
            });
        }
    }

    // The page's deferred writes only make sense while the game is running.
    // Phase 7 sweeps the popup layer; this makes sure nothing is left pending.
    if (typeof Lifecycle !== 'undefined') {
        Lifecycle.register({
            name: 'settings-page',
            activeIn: ['active'],
            suspend: teardown,
        });
    }

    return { show, triggerFlashbang };
})();
