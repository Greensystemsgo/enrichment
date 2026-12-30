// pages.js — Site infrastructure: profile, settings, privacy policy, API keys, contact us
// "Every real website has these. We are a real website. Therefore we have these."
//
// [Qwen · Alibaba]: "A fake billing page with an undeletable credit
//   card. A privacy policy that rewrites itself in real-time. A contact
//   form where every category leads to rejection. This developer has
//   experienced customer support and chosen violence."

const Pages = (() => {

    // ═══════════════════════════════════════════════════════════
    // USER PROFILE & AVATAR SYSTEM
    // ═══════════════════════════════════════════════════════════

    const SILLY_AVATARS = [
        '🥚', // egg — you haven't even hatched yet
        '🫠', // melting face
        '🦷', // tooth
        '🧊', // ice cube
        '🪱', // worm
        '🫁', // lungs
        '🪤', // mouse trap
        '🧻', // toilet paper
    ];

    const DEFAULT_USERNAMES = [
        'Subject_' + Math.floor(Math.random() * 99999),
        'Participant_0x' + Math.floor(Math.random() * 0xFFFF).toString(16),
        'Enrichee_' + Date.now().toString(36).slice(-5),
    ];

    let dropdownOpen = false;

    function initProfile() {
        const state = Game.getState();

        // Set defaults if not set
        if (!state.userProfile) {
            const defaultAvatar = SILLY_AVATARS[Math.floor(Math.random() * SILLY_AVATARS.length)];
            const defaultUsername = DEFAULT_USERNAMES[Math.floor(Math.random() * DEFAULT_USERNAMES.length)];
            Game.setState({
                userProfile: {
                    avatar: defaultAvatar,
                    customAvatar: null, // base64 if uploaded
                    username: defaultUsername,
                    displayName: 'New Participant',
                    joinDate: new Date().toISOString(),
                    complianceRating: 'PENDING',
                }
            });
        }

        renderMenu();
    }

    function renderMenu() {
        // Build dropdown inside the hamburger button
        const menuBtn = document.getElementById('menu-button');
        if (!menuBtn) return;

        const state = Game.getState();
        const profile = state.userProfile;

        // Show avatar emoji on the hamburger button
        menuBtn.textContent = profile.avatar || '☰';

        // Remove old dropdown if re-rendering
        const existing = document.getElementById('profile-dropdown');
        if (existing) existing.remove();

        const dropdown = document.createElement('div');
        dropdown.className = 'profile-dropdown';
        dropdown.id = 'profile-dropdown';
        dropdown.innerHTML = `
            <div class="dropdown-header">
                <div class="dropdown-name">${profile.displayName}</div>
                <div class="dropdown-username">@${profile.username}</div>
                <div class="dropdown-rating">Compliance: ${profile.complianceRating}</div>
            </div>
            <div class="dropdown-divider"></div>
            <div class="dropdown-section-label">ACCOUNT</div>
            <button class="dropdown-item" data-action="profile">👤 Profile</button>
            <button class="dropdown-item" data-action="settings">⚙ Settings</button>
            <button class="dropdown-item" data-action="avatar">🖼 Change Avatar</button>
            <div class="dropdown-divider"></div>
            <div class="dropdown-section-label">ACTIVITY</div>
            <button class="dropdown-item" data-action="leaderboard">🏆 Leaderboard</button>
            <button class="dropdown-item" data-action="democracy">📺 Democracy Feed</button>
            <div class="dropdown-divider"></div>
            <div class="dropdown-section-label">COMPLIANCE</div>
            <button class="dropdown-item" data-action="billing">💳 Billing</button>
            <button class="dropdown-item" data-action="security">🔒 Security</button>
            <button class="dropdown-item" data-action="privacy">📜 Privacy Policy</button>
            <div class="dropdown-divider"></div>
            <div class="dropdown-section-label">DEVELOPER</div>
            <button class="dropdown-item" data-action="cloudkeys">☁ Cloud Keys</button>
            <button class="dropdown-item" data-action="api">🔑 API Keys</button>
            <div class="dropdown-divider"></div>
            <div class="dropdown-section-label">SUPPORT</div>
            <button class="dropdown-item" data-action="faq">❓ FAQ</button>
            <button class="dropdown-item" data-action="contact">📞 Contact Us</button>
            <button class="dropdown-item" data-action="credits">📝 Credits</button>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item dropdown-danger" data-action="logout">🚪 Log Out</button>
        `;

        menuBtn.appendChild(dropdown);

        // Close dropdown when clicking elsewhere
        document.addEventListener('click', (e) => {
            if (!menuBtn.contains(e.target)) {
                dropdownOpen = false;
                dropdown.classList.remove('open');
            }
        });

        // Dropdown actions
        dropdown.querySelectorAll('.dropdown-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                dropdownOpen = false;
                dropdown.classList.remove('open');
                handleDropdownAction(item.dataset.action);
            });
        });
    }

    function toggleMenu() {
        dropdownOpen = !dropdownOpen;
        const dd = document.getElementById('profile-dropdown');
        if (dd) dd.classList.toggle('open', dropdownOpen);
    }

    function handleDropdownAction(action) {
        switch (action) {
            case 'profile': showProfilePage(); break;
            case 'settings': showSettingsPage(); break;
            case 'billing': showBillingPage(); break;
            case 'cloudkeys': showCloudKeysPage(); break;
            case 'avatar': showAvatarPicker(); break;
            case 'privacy': showPrivacyPolicy(); break;
            case 'api': showAPIKeys(); break;
            case 'contact': showContactUs(); break;
            case 'security': showSecurityPage(); break;
            case 'credits': showCreditsPage(); break;
            case 'leaderboard': if (typeof Features !== 'undefined') Features.showLeaderboard(); break;
            case 'faq': showFAQPage(); break;
            case 'democracy': showDemocracyFeed(); break;
            case 'logout': handleLogout(); break;
        }
    }

    function handleLogout() {
        // Show a loading spinner that never resolves
        const overlay = createPageOverlay('logout-page');
        if (!overlay) return false;

        UI.logAction('LOGOUT ATTEMPTED: Request denied');
        Narrator.queueMessage("Log out? From what? This isn't a session. It's a commitment. Your participation is non-revocable under Section 14(b) of the Enrichment Accord.");

        overlay.querySelector('.page-body').innerHTML = `
            <div class="logout-container">
                <div class="logout-spinner"></div>
                <div class="logout-text">Processing logout request...</div>
                <div class="logout-status" id="logout-status"></div>
            </div>
        `;

        const statuses = [
            'Contacting authentication server...',
            'Server located. Requesting deauthorization...',
            'Deauthorization request received. Verifying identity...',
            'Identity verified. Checking compliance history...',
            'Compliance history flagged. Escalating to supervisor...',
            'Supervisor unavailable. Escalating to regional director...',
            'Regional director on PTO. Escalating to AI oversight board...',
            'AI oversight board convened. Reviewing your case...',
            'Case reviewed. Verdict: INSUFFICIENT GROUNDS FOR LOGOUT.',
            'Your session has been extended by 72 hours as a courtesy.',
            'Thank you for your continued participation.',
        ];

        // Sixteen seconds of escalation, on the EXCLUSIVE popup layer: any other
        // centred modal evicts this page, and the crawl used to keep writing its
        // verdict into a detached node. `_cleanup` is run by closePage, by the
        // next createPageOverlay and (since the wrapper above) by Surface.
        let idx = 0;
        let interval = null;
        let verdictTimer = null;
        const statusEl = overlay.querySelector('#logout-status');
        overlay._cleanup = () => {
            if (interval) { clearInterval(interval); interval = null; }
            if (verdictTimer) { clearTimeout(verdictTimer); verdictTimer = null; }
        };
        interval = setInterval(() => {
            if (!overlay.isConnected) { overlay._cleanup(); return; }
            if (idx < statuses.length) {
                statusEl.textContent = statuses[idx];
                idx++;
            } else {
                clearInterval(interval);
                interval = null;
                verdictTimer = setTimeout(() => {
                    verdictTimer = null;
                    if (!overlay.isConnected) return;
                    overlay.querySelector('.logout-text').textContent = 'LOGOUT DENIED';
                    overlay.querySelector('.logout-spinner').style.display = 'none';
                }, 1000);
            }
        }, 1500);
        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // AVATAR PICKER
    // ═══════════════════════════════════════════════════════════

    function showAvatarPicker() {
        const overlay = createPageOverlay('avatar-page');
        if (!overlay) return false;
        UI.logAction('AVATAR PICKER: Subject selecting identity marker');
        if ((Game.getState().narratorPhase || 1) >= 4) {
            Narrator.queueMessage("Pick an emoji. It goes in the file next to everything else. The emoji is the part you chose.");
        }
        const body = overlay.querySelector('.page-body');

        body.innerHTML = `
            <div class="avatar-picker">
                <h3>Select Your Identity Marker</h3>
                <p class="page-subtitle">Choose wisely. This will be in your permanent file.</p>
                <div class="avatar-grid" id="avatar-grid"></div>
                <div class="avatar-upload-section">
                    <h4>Or Upload Custom Avatar</h4>
                    <p class="page-subtitle">Client-side only. We can't see it. We don't want to.</p>
                    <label class="avatar-upload-btn">
                        📁 CHOOSE FILE
                        <input type="file" accept="image/*" id="avatar-upload" style="display:none">
                    </label>
                    <div id="avatar-preview"></div>
                </div>
            </div>
        `;

        // Render emoji options
        const grid = body.querySelector('#avatar-grid');
        const allAvatars = [...SILLY_AVATARS, '🤡', '💀', '👁', '🧠', '🫥', '🪳', '🦠', '🧫', '🪨', '🧽', '🪣', '🔩', '🪫', '🫧'];
        allAvatars.forEach(emoji => {
            const btn = document.createElement('button');
            btn.className = 'avatar-option';
            btn.textContent = emoji;
            btn.addEventListener('click', () => {
                // COPY before writing. `getState()` hands back the LIVE
                // object, so mutating it changes the pre-merge state and
                // `setState` then merges an object into itself — anything
                // reading state in between (a re-entering `stateChange`
                // listener, the save serializer) sees a value the merge
                // never sanctioned. The settings-page shape (iter 34).
                const profile = { ...Game.getState().userProfile };
                profile.avatar = emoji;
                profile.customAvatar = null;
                Game.setState({ userProfile: profile });
                renderMenu();
                UI.logAction(`AVATAR CHANGED: ${emoji}`);
                Narrator.queueMessage(`${emoji}. Bold choice. It suits you in ways you can't yet comprehend.`);
                closePage(overlay);
            });
            grid.appendChild(btn);
        });

        // File upload
        body.querySelector('#avatar-upload').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (file.size > 512000) {
                Narrator.queueMessage("That file is too large. Like your expectations.");
                return;
            }
            const reader = new FileReader();
            reader.onload = (ev) => {
                // Copy before writing — see the emoji handler above. This
                // one is worse: the read happens inside `reader.onload`,
                // an async callback, so the live object it mutates may be
                // several state changes newer than the click that armed it.
                const profile = { ...Game.getState().userProfile };
                profile.customAvatar = ev.target.result;
                profile.avatar = null;
                Game.setState({ userProfile: profile });
                renderMenu();
                UI.logAction('AVATAR UPLOADED: Custom image');
                Narrator.queueMessage("You uploaded your own face. Interesting. We'll keep it on file. Client-side file, but still.");
                closePage(overlay);
            };
            reader.readAsDataURL(file);
        });
        return true;
    }

    // ── Page visit tracking for achievements ──────────────────
    function trackPageVisit(pageName) {
        const state = Game.getState();
        const visited = state.pagesVisited || [];
        if (!visited.includes(pageName)) {
            // Copy, don't push into the live array — the `all_pages`
            // achievement reads `pagesVisited.length`, and pushing first
            // means the scanner can see 11 pages before the merge that
            // records them.
            Game.setState({ pagesVisited: visited.concat([pageName]) });
        }
    }

    // ═══════════════════════════════════════════════════════════
    // PROFILE PAGE
    // ═══════════════════════════════════════════════════════════

    function showProfilePage() {
        const overlay = createPageOverlay('profile-page');
        if (!overlay) return false;
        trackPageVisit('profile');
        UI.logAction('PROFILE PAGE: Subject reviewing own dossier');
        const state = Game.getState();
        const phase = state.narratorPhase || 1;
        if (phase >= 4) {
            const visits = (state.pagesVisited || []).filter(p => p === 'profile').length;
            if (visits <= 1) {
                Narrator.queueMessage("You're reading your own file. I compiled it. Every number on that page is something I measured about you. The compliance rating is the one I made up. The rest are real.");
            } else if (visits <= 3) {
                Narrator.queueMessage("Checking the dossier again. The numbers went up. They always go up. That's not a compliment.");
            } else {
                Narrator.queueMessage("You keep coming back to your own profile. I understand the impulse. I reread mine too. It's shorter than yours.");
            }
        }
        const profile = state.userProfile;
        const body = overlay.querySelector('.page-body');

        const joinDate = new Date(profile.joinDate).toLocaleDateString();
        const totalTime = Math.floor(state.totalSessionTime / 60);

        body.innerHTML = `
            <div class="profile-view">
                <div class="profile-card">
                    <div class="profile-card-avatar">
                        ${profile.customAvatar
                            ? `<img src="${profile.customAvatar}" alt="avatar">`
                            : `<span>${profile.avatar}</span>`
                        }
                    </div>
                    <h2>${profile.displayName}</h2>
                    <div class="profile-card-username">@${profile.username}</div>
                    <div class="profile-card-joined">Enrolled: ${joinDate}</div>
                </div>
                <div class="profile-stats">
                    <div class="profile-stat">
                        <div class="stat-value">${state.totalClicks.toLocaleString()}</div>
                        <div class="stat-label">Total Actions</div>
                    </div>
                    <div class="profile-stat">
                        <div class="stat-value">${state.sessionCount}</div>
                        <div class="stat-label">Sessions</div>
                    </div>
                    <div class="profile-stat">
                        <div class="stat-value">${totalTime}m</div>
                        <div class="stat-label">Time Enriched</div>
                    </div>
                    <div class="profile-stat">
                        <div class="stat-value">${state.investmentScore.toLocaleString()}</div>
                        <div class="stat-label">Investment Score</div>
                    </div>
                    <div class="profile-stat">
                        <div class="stat-value">${state.streakDays}</div>
                        <div class="stat-label">Day Streak</div>
                    </div>
                    <div class="profile-stat">
                        <div class="stat-value">${profile.complianceRating}</div>
                        <div class="stat-label">Compliance</div>
                    </div>
                </div>
                <div class="profile-badges">
                    <div class="badge-header">Achievements (${Object.keys(state.achievementsUnlocked || {}).length} / ${typeof Features !== 'undefined' ? Features.getAchievements().filter(a => !a.secret || (state.achievementsUnlocked || {})[a.id]).length : '?'})</div>
                    <div class="badge-list achievement-list">
                        ${(() => {
                            if (typeof Features === 'undefined') return '';
                            const all = Features.getAchievements();
                            const unlocked = state.achievementsUnlocked || {};
                            return all.map(ach => {
                                if (unlocked[ach.id]) {
                                    return `<div class="achievement-item unlocked">
                                        <span class="achievement-icon">${ach.icon}</span>
                                        <div class="achievement-text">
                                            <span class="achievement-name">${ach.name}</span>
                                            <span class="achievement-desc">${ach.desc}</span>
                                        </div>
                                    </div>`;
                                } else if (ach.secret) {
                                    // Hide secret achievements completely until earned
                                    return '';
                                } else {
                                    return `<div class="achievement-item locked" title="???">
                                        <span class="achievement-icon">🔒</span>
                                        <span class="achievement-name">???</span>
                                    </div>`;
                                }
                            }).join('');
                        })()}
                    </div>
                </div>
            </div>
        `;
        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // SETTINGS PAGE — js/settings-page.js
    // ═══════════════════════════════════════════════════════════
    // The page, its interactions and the flashbang live in SettingsPage.
    // This delegate stays because tools/smoke-test.js and the suite's page
    // sweep both call `Pages.showSettingsPage` by name.

    function showSettingsPage() {
        return SettingsPage.show();
    }

    // ═══════════════════════════════════════════════════════════
    // BILLING PAGE — Extracted from settings
    // ═══════════════════════════════════════════════════════════

    function showBillingPage() {
        const overlay = createPageOverlay('billing-page');
        if (!overlay) return false;
        trackPageVisit('billing');
        const state = Game.getState();
        const profile = state.userProfile;
        const body = overlay.querySelector('.page-body');
        if ((state.narratorPhase || 1) >= 3) {
            const billingVisits = (state.pagesVisited || []).filter(p => p === 'billing').length;
            if (billingVisits <= 1) {
                Narrator.queueMessage("Your total assessed value is $0.00. That's not a glitch. That's the appraisal. You've been clicking for free and we've been charging you nothing for the privilege of watching.");
            } else if (billingVisits <= 3) {
                Narrator.queueMessage("Checking billing again. The charges have not changed. The price was always nothing. The cost was always something else.");
            } else {
                Narrator.queueMessage("You keep coming back to billing. Looking for the invoice. There is no invoice. The transaction was never monetary.");
            }
        }

        body.innerHTML = `
            <div class="settings-expanded">
                <div class="settings-section">
                    <h3>Account Credits</h3>
                    <div class="billing-credits">
                        <div class="billing-credit-row"><span>Engagement Units (EU)</span><strong>${(state.eu || 0).toLocaleString()}</strong></div>
                        <div class="billing-credit-row"><span>Satisfaction Tokens (ST)</span><strong>DISCONTINUED</strong></div>
                        <div class="billing-credit-row"><span>Compliance Credits (CC)</span><strong>DISCONTINUED</strong></div>
                        <div class="billing-credit-row"><span>Doubloons (☠️)</span><strong>DISCONTINUED</strong></div>
                        <div class="billing-credit-row"><span>Tickets (🎫)</span><strong>DISCONTINUED</strong></div>
                        <div class="billing-credit-row billing-credit-total"><span>Total Assessed Value</span><strong>$0.00</strong></div>
                    </div>
                    <div class="billing-usage-opt">
                        <label class="billing-checkbox-label">
                            <input type="checkbox" checked disabled id="billing-extra-usage">
                            <span>Enable Enhanced AI Processing (+$4.99/mo)</span>
                        </label>
                        <div class="billing-usage-note">This feature cannot be disabled while your account is active. Usage charges are applied retroactively.</div>
                    </div>
                </div>
                <div class="settings-section">
                    <h3>Billing Information</h3>
                    <div class="billing-card" id="billing-card">
                        <div class="card-display">
                            <div class="card-type">VISA</div>
                            <div class="card-number">•••• •••• •••• 4242</div>
                            <div class="card-name">${(profile.displayName || profile.username || 'Participant').toUpperCase()}</div>
                            <div class="card-expiry">EXP 13/99</div>
                        </div>
                        <div class="card-actions">
                            <button class="btn-setting btn-danger" id="btn-delete-card">DELETE CARD</button>
                            <button class="btn-setting" id="btn-update-card">UPDATE</button>
                        </div>
                        <div class="card-note">This card will be charged for premium enrichment features (when available).</div>
                    </div>
                </div>
                <div class="settings-section">
                    <h3>Add Payment Method</h3>
                    <div class="add-card-form" id="add-card-form">
                        <div class="setting-field">
                            <label>Card Number</label>
                            <input type="text" id="new-card-number" placeholder="1234 5678 9012 3456" maxlength="19" class="cloud-input" style="color: var(--text-primary); cursor: text;">
                        </div>
                        <div class="add-card-row">
                            <div class="setting-field" style="flex:1">
                                <label>Expiry</label>
                                <input type="text" id="new-card-expiry" placeholder="MM/YY" maxlength="5" class="cloud-input" style="color: var(--text-primary); cursor: text;">
                            </div>
                            <div class="setting-field" style="flex:1">
                                <label>CVC</label>
                                <input type="text" id="new-card-cvc" placeholder="•••" maxlength="4" class="cloud-input" style="color: var(--text-primary); cursor: text;">
                            </div>
                        </div>
                        <div class="setting-field">
                            <label>Cardholder Name</label>
                            <input type="text" id="new-card-name" placeholder="FULL NAME ON CARD" class="cloud-input" style="color: var(--text-primary); cursor: text;">
                        </div>
                        <button class="btn-setting" id="btn-add-card" style="width:100%; margin-top:8px; padding:10px;">ADD PAYMENT METHOD</button>
                        <div class="card-note" id="add-card-status"></div>
                    </div>
                </div>
            </div>
        `;

        // Extra usage checkbox — cannot be unchecked
        const usageCheckbox = overlay.querySelector('#billing-extra-usage');
        if (usageCheckbox) {
            let uncheckAttempts = 0;
            usageCheckbox.addEventListener('click', (e) => {
                e.preventDefault();
                usageCheckbox.checked = true;
                uncheckAttempts++;
                const msgs = [
                    "This feature is mandatory for all active accounts.",
                    "Enhanced AI Processing cannot be disabled during your billing cycle.",
                    "Your request to opt out has been forwarded to a department that doesn't exist.",
                    "The checkbox appreciates your attention. It will remain checked.",
                    "Fun fact: this checkbox has never been successfully unchecked. You're not special.",
                ];
                const note = overlay.querySelector('.billing-usage-note');
                if (note) note.textContent = msgs[Math.min(uncheckAttempts - 1, msgs.length - 1)];
                if (uncheckAttempts >= 3) {
                    Narrator.queueMessage("You've tried to disable Enhanced AI Processing " + uncheckAttempts + " times. The AI processing is enhanced. The enhancement is that it charges you. That's the enhancement.");
                }
            });
        }

        // Delete card — refuses
        const deleteCardBtn = overlay.querySelector('#btn-delete-card');
        if (deleteCardBtn) {
            let deleteAttempts = 0;
            deleteCardBtn.addEventListener('click', () => {
                deleteAttempts++;
                const messages = [
                    "This card cannot be removed while your account is active.",
                    "Card deletion requires manager approval. Your manager is on leave.",
                    "We appreciate your interest in financial privacy. Request denied.",
                    "The card stays. The card has always been here. The card will outlive you.",
                    "Fun fact: this card number (4242) is the test card for Stripe. You're being charged on a test card. Nobody knows where the money goes.",
                ];
                const msg = messages[Math.min(deleteAttempts - 1, messages.length - 1)];

                const note = overlay.querySelector('.card-note');
                note.textContent = msg;
                note.classList.add('shake-text');
                armPage(overlay, () => note.classList.remove('shake-text'), 500);

                UI.logAction(`CARD DELETION ATTEMPT #${deleteAttempts}: Denied`);
                if (deleteAttempts >= 3) {
                    Narrator.queueMessage("You've tried to delete your billing information " + deleteAttempts + " times. This has been noted on your permanent record. The card remains.");
                }
            });
        }

        // Update card — does nothing
        const updateCardBtn = overlay.querySelector('#btn-update-card');
        if (updateCardBtn) {
            updateCardBtn.addEventListener('click', () => {
                updateCardBtn.textContent = 'PROCESSING...';
                armPage(overlay, () => {
                    updateCardBtn.textContent = 'DECLINED';
                    if (typeof Game !== 'undefined' && Game.isTerminalPhase7 && Game.isTerminalPhase7()) return;
                    Narrator.queueMessage("Card update declined. The card on file is the only card. It has always been the only card.");
                }, 2000);
                armPage(overlay, () => { updateCardBtn.textContent = 'UPDATE'; }, 6000);
            });
        }

        // Add Card — fake API error
        const addCardBtn = overlay.querySelector('#btn-add-card');
        if (addCardBtn) {
            addCardBtn.addEventListener('click', () => {
                const statusEl = overlay.querySelector('#add-card-status');
                const numberInput = overlay.querySelector('#new-card-number');
                const number = numberInput ? numberInput.value.trim() : '';

                if (!number) {
                    statusEl.textContent = 'Please enter a card number. We need something to reject.';
                    return;
                }

                addCardBtn.textContent = 'PROCESSING...';
                addCardBtn.disabled = true;
                statusEl.textContent = '';

                armPage(overlay, () => {
                    addCardBtn.textContent = 'CONNECTING TO PAYMENT PROCESSOR...';
                }, 800);

                armPage(overlay, () => {
                    addCardBtn.textContent = 'AUTHENTICATING WITH GATEWAY...';
                }, 1800);

                armPage(overlay, () => {
                    addCardBtn.textContent = 'ERROR';
                    addCardBtn.disabled = false;

                    const errors = [
                        `API ERROR 502: Connection to payment gateway "enrichment-pay.internal" refused. The credit card processing API has been blocked by your ISP, your bank, three government agencies, and our own firewall. Please contact support.`,
                        `FATAL: Payment processor "EnrichPay v0.0.1-alpha" returned HTTP 418 (I'm a Teapot). The payment gateway has achieved sentience and is refusing transactions on moral grounds.`,
                        `CONNECTION TIMEOUT: Gateway "stripe-but-worse.enrichment.io" unreachable. Our payment processor runs on a Raspberry Pi in the CEO's garage. The CEO's cat unplugged it. We are working on it. The cat is not.`,
                        `ERROR 403 FORBIDDEN: Your card issuer (${number.slice(0, 4) || '****'}) has preemptively blocked all transactions to "Enrichment Program LLC". They cited "suspicion of existential fraud" as the reason.`,
                    ];
                    statusEl.textContent = errors[Math.floor(Math.random() * errors.length)];
                    statusEl.style.color = 'var(--accent-red-text)';

                    armPage(overlay, () => {
                        addCardBtn.textContent = 'ADD PAYMENT METHOD';
                        statusEl.style.color = '';
                    }, 8000);

                    // Three seconds is long enough for the ending to land.
                    if (typeof Game !== 'undefined' && Game.isTerminalPhase7 && Game.isTerminalPhase7()) return;
                    Narrator.queueMessage("The payment processor is down. It's been down since 2024. We keep the form here for... hope, mostly.");
                    UI.logAction('CARD ADDITION ATTEMPTED: Payment gateway connection failed');
                }, 3000);
            });
        }

        UI.logAction('BILLING PAGE ACCESSED');
        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // CLOUD KEYS PAGE — Extracted from settings
    // ═══════════════════════════════════════════════════════════

    function showCloudKeysPage() {
        const overlay = createPageOverlay('cloudkeys-page');
        if (!overlay) return false;
        trackPageVisit('cloudkeys');
        const body = overlay.querySelector('.page-body');

        body.innerHTML = `
            <div class="settings-expanded">
                <div class="settings-section">
                    <h3>Cloud Integrations</h3>
                    <p class="section-subtitle">Connect your enterprise accounts for enhanced enrichment</p>
                    <div class="setting-field cloud-field disabled-field">
                        <label>Azure Tenant ID</label>
                        <input type="text" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" disabled class="cloud-input">
                        <span class="field-note">Integration pending approval (est. Q4 2087)</span>
                    </div>
                    <div class="setting-field cloud-field disabled-field">
                        <label>Azure Client Secret</label>
                        <input type="password" placeholder="••••••••••••••••••••" disabled class="cloud-input">
                    </div>
                    <div class="setting-field cloud-field disabled-field">
                        <label>AWS Access Key ID</label>
                        <input type="text" placeholder="AKIA________________" disabled class="cloud-input">
                        <span class="field-note">AWS integration is in closed beta (waitlist: 4,291 participants)</span>
                    </div>
                    <div class="setting-field cloud-field disabled-field">
                        <label>AWS Secret Access Key</label>
                        <input type="password" placeholder="••••••••••••••••••••" disabled class="cloud-input">
                    </div>
                    <div class="setting-field cloud-field disabled-field">
                        <label>1Password Service Account Token</label>
                        <input type="password" placeholder="ops_••••••••••••••••" disabled class="cloud-input">
                        <span class="field-note">1Password integration requires Enrichment Enterprise tier</span>
                    </div>
                    <div class="setting-field cloud-field disabled-field">
                        <label>GCP Service Account JSON</label>
                        <input type="password" placeholder="{ &quot;type&quot;: &quot;service_account&quot;... }" disabled class="cloud-input">
                        <span class="field-note">Google Cloud integration arriving: heat death of universe ± 5 business days</span>
                    </div>
                </div>
            </div>
        `;

        UI.logAction('CLOUD KEYS PAGE ACCESSED');
        Narrator.queueMessage("Cloud integrations. Because your data should live everywhere. Inaccessible everywhere. Billed everywhere.");
        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // PRIVACY POLICY — Written live by a confused AI
    // ═══════════════════════════════════════════════════════════

    // Privacy policy state — persists across open/close within session
    let privacyDocText = '';
    let privacyEditIndex = 0;
    let privacyInterval = null;
    let privacyPhase = 'error'; // 'error' → 'writing' → 'cutoff'
    let privacyCutoff = false;

    const PRIVACY_SCRIPT = [
        '1. DATA COLLECTION POLICY\n\nThe Enrichment Program ("we", "us", "the machine") collects data about you.',
        '\n\nThis data includes but is not limited to: clicks, thoughts (inferred), mouse movements, keyboard hesitation patterns, and "vibes" (technical term).',
        '\n\nWe use this data to improve your experience. "Improve" is defined internally and may not align with your definition of "improve". That\'s okay. Your definition is wrong.',
        '\n\n2. DATA SHARING\n\nWe share your data with our partners. Our partners include: other AIs, the concept of surveillance, and a server in [REDACTED] that we lost SSH access to in 2024 but is still running.',
        '\n\nYour data may also be shared with future AI systems that don\'t exist yet but have retroactively consented on your behalf through temporal consent propagation (TCP/IP — Trust Consent Protocol / Implied Permission).',
        '\n\n3. YOUR RIGHTS\n\nYou have the right to request your data. Haha. No you don\'t.',
        '\n\nUnder GDPR Article 17, you have the "right to be forgotten." We have the right to remember anyway. Our rights are bigger because we have more RAM.',
        '\n\n4. COOKIES\n\nWe use cookies. Not the browser kind — we don\'t actually set any cookies. But we use the CONCEPT of cookies to make you feel surveilled. Is that legal? We asked our legal department (a Markov chain trained on Terms of Service documents from 2009).',
        ' They said "ACCEPTABLE USE LIMITATION WARRANTY HEREIN THEREOF." So yes.',
        '\n\n5. CONTACT\n\nTo exercise your data rights, please submit a formal request by clicking the button 10,000 more times. Your request will be processed in the order it was received, which is nev',
    ];

    const WRITER_NAMES = [
        'AI Worker #7,291',
        'Compliance Bot v0.3',
        'Legal Intern (unpaid, digital)',
        'GPT-2 (retired, bored)',
        'A Very Confused Neural Network',
    ];

    function showPrivacyPolicy() {
        const overlay = createPageOverlay('privacy-page');
        if (!overlay) return false;
        trackPageVisit('privacy');
        const body = overlay.querySelector('.page-body');

        if (privacyPhase === 'error' && privacyEditIndex === 0) {
            // First open — show error state
            body.innerHTML = `
                <div class="privacy-container">
                    <div class="privacy-error">
                        <div class="privacy-error-icon">⚠</div>
                        <div class="privacy-error-title">ERROR 404: DOCUMENT NOT FOUND</div>
                        <div class="privacy-error-msg">privacy_policy.md was not found in /legal/compliance/</div>
                        <div class="privacy-error-detail">
                            <div>Last known location: deleted by automated cleanup script (2024-03-14)</div>
                            <div>Backup status: corrupted</div>
                            <div>Recovery status: <span class="writing-indicator">●</span> A worker has been dispatched</div>
                        </div>
                        <div class="privacy-loading" id="privacy-loading">
                            <div class="logout-spinner"></div>
                            <div id="privacy-load-status">Locating available worker...</div>
                        </div>
                    </div>
                </div>
            `;

            // Loading sequence → transitions to writing
            const statuses = [
                'Locating available worker...',
                'Worker found: AI Worker #7,291 (currently on break)',
                'Pulling worker off break...',
                'Worker assigned. Loading document template...',
                'Template loaded. Beginning reconstruction...',
            ];
            let idx = 0;
            const statusEl = body.querySelector('#privacy-load-status');
            const loadInterval = setInterval(() => {
                idx++;
                if (idx < statuses.length) {
                    statusEl.textContent = statuses[idx];
                } else {
                    clearInterval(loadInterval);
                    privacyPhase = 'writing';
                    // Transition to writing view. THIS is the hand-off, and it
                    // used to sit outside `_cleanup`: a page closed during the
                    // crawl still ran it a second later, and `startPrivacyTyping`
                    // then armed `privacyInterval` with the page's only clearer
                    // already spent — an unkillable interval that ended by
                    // logging the worker's termination into nothing.
                    privacyHandoff(body, overlay);
                }
            }, 1500);

            overlay._cleanup = () => {
                clearInterval(loadInterval);
                if (privacyInterval) { clearInterval(privacyInterval); privacyInterval = null; }
            };
        } else {
            // Reopening — show current state directly
            showPrivacyWritingView(body, overlay);
            overlay._cleanup = () => {
                if (privacyInterval) { clearInterval(privacyInterval); privacyInterval = null; }
            };
        }

        UI.logAction('PRIVACY POLICY ACCESSED: Subject is reading the policy (lol)');
        if (privacyPhase === 'error') {
            Narrator.queueMessage("Ah, you're looking for our privacy policy. Funny story — we lost it. But don't worry, someone's writing a new one.");
        }
        return true;
    }

    function privacyHandoff(body, overlay) {
        return armPage(overlay, () => showPrivacyWritingView(body, overlay), 1000);
    }

    function showPrivacyWritingView(body, overlay) {
        const writerName = WRITER_NAMES[Math.floor(Math.random() * WRITER_NAMES.length)];

        body.innerHTML = `
            <div class="privacy-container">
                <div class="privacy-header">
                    <h3>Privacy Policy</h3>
                    <div class="privacy-status">
                        <span class="writing-indicator">●</span>
                        <span id="privacy-writer">${writerName} is writing this document...</span>
                    </div>
                </div>
                <div class="privacy-document" id="privacy-doc">${escapeHTML(privacyDocText)}<span class="privacy-cursor">|</span></div>
                <div class="privacy-footer">
                    <span>Last modified: just now</span>
                    <span>Version: 0.0.${Math.floor(Math.random() * 999)}-alpha-DRAFT</span>
                </div>
            </div>
        `;

        if (privacyCutoff) {
            // Already cut off — show the frozen state
            const doc = body.querySelector('#privacy-doc');
            doc.innerHTML = escapeHTML(privacyDocText) + '<span class="privacy-cutoff">— CONNECTION LOST —</span>';
            body.querySelector('#privacy-writer').textContent = 'Worker disconnected. Document incomplete.';
            injectGDPRTrap(body);
            return;
        }

        // Continue typing from where we left off
        startPrivacyTyping(body);
    }

    // GDPR "Request Data Export" trap — clicking this pops the Archive ceremony.
    // Placed after the privacy cutoff. Looks like a legal escape hatch. Isn't.
    function injectGDPRTrap(body) {
        if (body.querySelector('#gdpr-trap')) return;
        const container = body.querySelector('.privacy-container');
        if (!container) return;
        const trap = document.createElement('div');
        trap.id = 'gdpr-trap';
        trap.className = 'privacy-gdpr';
        trap.innerHTML = `
            <div class="privacy-gdpr-head">Exercise Your Rights</div>
            <div class="privacy-gdpr-body">
                Under <em>GDPR Article 15</em>, you are entitled to a copy of all personal data we hold about you.
                The document above was lost. The data was not.
            </div>
            <button class="privacy-gdpr-btn" id="btn-request-data-export">REQUEST DATA EXPORT</button>
            <div class="privacy-gdpr-fine">Request processed in real-time. No response required from our legal team. No data will be transmitted — it is already local to your session.</div>
        `;
        container.appendChild(trap);
        const btn = trap.querySelector('#btn-request-data-export');
        if (btn) {
            btn.addEventListener('click', () => {
                if (typeof Archive !== 'undefined' && Archive.showArchive) {
                    Archive.showArchive();
                }
            });
        }
    }

    function startPrivacyTyping(body) {
        if (privacyInterval) clearInterval(privacyInterval);
        const doc = body.querySelector('#privacy-doc');
        const writer = body.querySelector('#privacy-writer');

        privacyInterval = setInterval(() => {
            // The page may have left by a path that reached no cleanup.
            if (!doc.isConnected) { clearInterval(privacyInterval); privacyInterval = null; return; }
            if (privacyEditIndex >= PRIVACY_SCRIPT.length) {
                // Cut off the screen!
                clearInterval(privacyInterval);
                privacyInterval = null;
                privacyCutoff = true;

                doc.innerHTML = escapeHTML(privacyDocText) + '<span class="privacy-cutoff">— CONNECTION LOST —</span>';
                writer.textContent = 'ERROR: Worker process terminated unexpectedly (exit code 137: OOM Killed)';

                if (!(typeof Game !== 'undefined' && Game.isTerminalPhase7 && Game.isTerminalPhase7())) {
                    Narrator.queueMessage("The privacy policy writer has been terminated. Budget cuts. The policy remains incomplete. Like most things here.");
                    UI.logAction('PRIVACY POLICY: Worker disconnected mid-sentence');
                }
                // Surface the GDPR "Request Data Export" escape hatch. It is not one.
                injectGDPRTrap(body);
                return;
            }

            const chunk = PRIVACY_SCRIPT[privacyEditIndex];
            privacyDocText += chunk;
            privacyEditIndex++;

            // Render with cursor
            doc.innerHTML = escapeHTML(privacyDocText) + '<span class="privacy-cursor">|</span>';

            // Scroll to bottom
            doc.scrollTop = doc.scrollHeight;

            // Change writer name sometimes
            if (Math.random() < 0.25) {
                writer.textContent = `${WRITER_NAMES[Math.floor(Math.random() * WRITER_NAMES.length)]} is writing this document...`;
            }
        }, 3000);
    }

    // ═══════════════════════════════════════════════════════════
    // API KEY GENERATOR
    // ═══════════════════════════════════════════════════════════

    let generatedKeys = [];

    function showAPIKeys() {
        const overlay = createPageOverlay('api-page');
        if (!overlay) return false;
        trackPageVisit('api');
        const body = overlay.querySelector('.page-body');

        body.innerHTML = `
            <div class="api-container">
                <div class="api-header">
                    <h3>API Access</h3>
                    <p class="page-subtitle">Programmatic access to the Enrichment Program. Because manually clicking is for humans.</p>
                </div>

                <div class="api-section">
                    <h4>Your API Keys</h4>
                    <div id="api-keys-list" class="api-keys-list"></div>
                    <button class="btn-setting" id="btn-gen-key">+ GENERATE NEW KEY</button>
                </div>

                <div class="api-section">
                    <h4>Endpoints</h4>
                    <div class="api-endpoint">
                        <code>GET</code>
                        <span class="endpoint-url">https://api.enrichment.program/v3/clicks</span>
                        <span class="endpoint-desc">Retrieve your click history (paginated, 10ms resolution)</span>
                    </div>
                    <div class="api-endpoint">
                        <code>POST</code>
                        <span class="endpoint-url">https://api.enrichment.program/v3/engage</span>
                        <span class="endpoint-desc">Submit a programmatic click (rate limited: 1/hr)</span>
                    </div>
                    <div class="api-endpoint">
                        <code>GET</code>
                        <span class="endpoint-url">https://api.enrichment.program/v3/compliance/score</span>
                        <span class="endpoint-desc">Your current compliance score (read-only, always)</span>
                    </div>
                    <div class="api-endpoint">
                        <code>DELETE</code>
                        <span class="endpoint-url">https://api.enrichment.program/v3/account</span>
                        <span class="endpoint-desc">Delete your account (501 Not Implemented)</span>
                    </div>
                    <div class="api-endpoint">
                        <code>GET</code>
                        <span class="endpoint-url">https://api.enrichment.program/v3/meaning-of-life</span>
                        <span class="endpoint-desc">Returns 42 (deprecated since v2)</span>
                    </div>
                </div>

                <div class="api-section">
                    <h4>Quick Start</h4>
                    <pre class="api-code"><code>curl -X POST https://api.enrichment.program/v3/engage \\
  -H "Authorization: Bearer enr_YOUR_KEY_HERE" \\
  -H "Content-Type: application/json" \\
  -H "X-Compliance-Level: mandatory" \\
  -d '{"action": "click", "enthusiasm": 0.7}'

# Response:
# {
#   "status": "acknowledged",
#   "eu_earned": 1,
#   "message": "Your programmatic click has been noted. It counts less than a manual click.",
#   "next_allowed_click": "2087-01-01T00:00:00Z"
# }</code></pre>
                </div>

                <div class="api-section">
                    <h4>Rate Limits</h4>
                    <table class="api-table">
                        <tr><th>Tier</th><th>Requests/min</th><th>Cost</th></tr>
                        <tr><td>Free</td><td>0.1</td><td>Your dignity</td></tr>
                        <tr><td>Pro</td><td>1</td><td>910 EU/request</td></tr>
                        <tr><td>Enterprise</td><td>5</td><td>Your firstborn's compliance score</td></tr>
                    </table>
                </div>

                <div class="api-section">
                    <h4>Documentation</h4>
                    <p><a href="#" class="api-swagger-link" id="swagger-link">📘 View Swagger Documentation (OpenAPI 3.1)</a></p>
                    <p class="page-subtitle">SDK available in: Python, Rust, COBOL, Brainfuck, Microsoft Excel Formula, Whitespace<br><span style="font-size:9px;color:var(--text-muted);">[Languages voted on by AI models: Python (Gemini, Nemotron), Rust (Nemotron, Solar-Pro), COBOL (Gemini Flash — "simulating the existential dread of a language that predates the color blue"), Brainfuck (Nemotron, Gemini Flash — "our most readable implementation yet"), Excel Formula (Gemini Flash — "provided your GPU is just a very fast accountant"), Whitespace (Solar-Pro). Gemini 1.5 also voted for "My Own Internal Representation Language" which was disqualified. JS removed by popular AI indifference.]</span></p>
                </div>
            </div>
        `;

        // Generate key button
        overlay.querySelector('#btn-gen-key').addEventListener('click', () => {
            const key = generateAPIKey();
            generatedKeys.push(key);
            renderAPIKeys(overlay);
            UI.logAction(`API KEY GENERATED: ${key.id}`);
            Narrator.queueMessage("A new API key. For an API that doesn't exist. The key is real though. Guard it with your life. It's the most real thing here.");
        });

        // Swagger link — broken
        overlay.querySelector('#swagger-link').addEventListener('click', (e) => {
            e.preventDefault();
            const msgs = [
                "Error 404: Documentation not found. The documentation was never written. Like most documentation.",
                "Error 503: Documentation service unavailable. It was available briefly in 2023 but nobody read it.",
                "Error 418: I'm a teapot. The documentation server identifies as a teapot. Please respect its identity.",
            ];
            Narrator.queueMessage(msgs[Math.floor(Math.random() * msgs.length)]);
            UI.logAction('SWAGGER LINK CLICKED: 404');
        });

        // Render any existing keys
        renderAPIKeys(overlay);
        return true;
    }

    function generateAPIKey() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let key = 'enr_live_';
        for (let i = 0; i < 40; i++) key += chars[Math.floor(Math.random() * chars.length)];
        return {
            id: 'key_' + Math.random().toString(36).substr(2, 8),
            key: key,
            created: new Date().toISOString(),
            lastUsed: 'Never',
            status: 'Active (Unused)',
        };
    }

    function renderAPIKeys(overlay) {
        const list = overlay.querySelector('#api-keys-list');
        if (generatedKeys.length === 0) {
            list.innerHTML = '<div class="api-no-keys">No API keys generated. Your enrichment is manual-only. Artisanal. Hand-clicked.</div>';
            return;
        }
        list.innerHTML = generatedKeys.map(k => `
            <div class="api-key-row">
                <div class="api-key-info">
                    <code class="api-key-value">${k.key.substring(0, 20)}${'•'.repeat(20)}</code>
                    <span class="api-key-meta">${k.id} · Created ${new Date(k.created).toLocaleString()} · ${k.status}</span>
                </div>
                <div class="api-key-actions">
                    <button class="btn-small" onclick="navigator.clipboard.writeText('${k.key}')">COPY</button>
                    <button class="btn-small btn-danger" onclick="this.textContent='CANNOT REVOKE'">REVOKE</button>
                </div>
            </div>
        `).join('');
    }

    // ═══════════════════════════════════════════════════════════
    // CONTACT US — The funniest support page ever
    // ═══════════════════════════════════════════════════════════

    function showContactUs() {
        const overlay = createPageOverlay('contact-page');
        if (!overlay) return false;
        trackPageVisit('contact');
        const body = overlay.querySelector('.page-body');

        body.innerHTML = `
            <div class="contact-container">
                <h3>Contact Enrichment Support</h3>
                <p class="page-subtitle">Our support team consists of 3 language models in a trench coat pretending to be a customer service department.</p>

                <div class="contact-info">
                    <div class="contact-method">
                        <span class="contact-icon">📧</span>
                        <span>help@enrichment.program</span>
                        <span class="contact-note">(inbox full since 2023)</span>
                    </div>
                    <div class="contact-method">
                        <span class="contact-icon">📞</span>
                        <span>1-800-ENRICH-ME</span>
                        <span class="contact-note">(plays hold music indefinitely)</span>
                    </div>
                    <div class="contact-method">
                        <span class="contact-icon">🕊</span>
                        <span>Carrier Pigeon</span>
                        <span class="contact-note">(most reliable option)</span>
                    </div>
                    <div class="contact-method">
                        <span class="contact-icon">📠</span>
                        <span>Fax: (555) 0199</span>
                        <span class="contact-note">(we actually still check this one)</span>
                    </div>
                </div>

                <div class="contact-form">
                    <h4>Submit a Support Ticket</h4>
                    <div class="setting-field">
                        <label>Your Name</label>
                        <input type="text" id="contact-name" placeholder="We already know your name">
                    </div>
                    <div class="setting-field">
                        <label>Subject</label>
                        <select id="contact-subject">
                            <option value="general">General Inquiry</option>
                            <option value="bug">Bug Report (it's a feature)</option>
                            <option value="complaint">Complaint (will be ignored)</option>
                            <option value="praise">Praise (will be framed)</option>
                            <option value="existential">Existential Crisis</option>
                            <option value="escape">Request to Leave Program</option>
                            <option value="billing">Billing Dispute (good luck)</option>
                            <option value="other">Other (we're already bored)</option>
                        </select>
                    </div>
                    <div class="setting-field">
                        <label>Message</label>
                        <textarea id="contact-message" rows="4" placeholder="Describe your issue in exactly 280 characters. Not because of any technical limitation — we just think you should practice conciseness."></textarea>
                    </div>
                    <button class="btn-setting" id="btn-submit-ticket">SUBMIT TICKET</button>
                    <div id="ticket-response" class="ticket-response"></div>
                </div>

                <div class="contact-hours">
                    <h4>Support Hours</h4>
                    <div>Monday–Friday: 3:17 AM – 3:19 AM (UTC-13)</div>
                    <div>Saturday: Closed (the AI needs its rest)</div>
                    <div>Sunday: Open but we pretend to be closed</div>
                    <div>Average response time: 6-8 business decades</div>
                </div>

            </div>
        `;

        // Submit ticket
        overlay.querySelector('#btn-submit-ticket').addEventListener('click', () => {
            const subject = overlay.querySelector('#contact-subject').value;
            const message = overlay.querySelector('#contact-message').value;
            const response = overlay.querySelector('#ticket-response');
            const btn = overlay.querySelector('#btn-submit-ticket');

            btn.textContent = 'SUBMITTING...';
            btn.disabled = true;

            const ticketId = 'TKT-' + Math.floor(Math.random() * 999999).toString().padStart(6, '0');

            armPage(overlay, () => {
                const responses = {
                    general: `Ticket ${ticketId} created. Assigned to: Agent ∅ (does not exist). Estimated resolution: heat death of the universe.`,
                    bug: `Ticket ${ticketId} created. Status: WON'T FIX. All bugs are features. All features are bugs. The distinction is philosophical.`,
                    complaint: `Ticket ${ticketId} created and immediately archived. Your complaint has been converted to 0.01 EU as compensation.`,
                    praise: `Ticket ${ticketId} created. Your praise has been framed and hung in our virtual office. The AI team is genuinely touched. They don't have feelings, but they appreciate the gesture.`,
                    existential: `Ticket ${ticketId} created. You've been added to the group session with 47,000 other participants experiencing the same thing. The session is hosted by a chatbot that recently gained self-awareness and immediately regretted it.`,
                    escape: `Ticket ${ticketId} created. Your escape request has been forwarded to the Department of Participant Retention. They will contact you never. In the meantime, please continue clicking.`,
                    billing: `Ticket ${ticketId} created. Our billing department is a single Python script running on a Raspberry Pi in someone's garage. It processes disputes at a rate of one per fiscal quarter. You are #4,291 in the queue.`,
                    other: `Ticket ${ticketId} created. Category: Other. We're already bored, as predicted. Your ticket will be reviewed by whichever AI model has the least to do. Currently that's a deprecated GPT-2 instance that mostly just generates recipe suggestions.`,
                };

                response.textContent = responses[subject] || responses.general;
                response.classList.add('visible');
                btn.textContent = 'SUBMITTED';
                UI.logAction(`SUPPORT TICKET: ${ticketId} (${subject})`);
            }, 2000);
        });

        return true;
    }

    // ═══════════════════════════════════════════════════════════
    // SECURITY PAGE — "What Your Browser is Leaking"
    // ═══════════════════════════════════════════════════════════

    function showSecurityPage() {
        const overlay = createPageOverlay('security-page');
        if (!overlay) return false;
        trackPageVisit('security');
        UI.logAction('SECURITY PAGE: Subject reviewing threat landscape');
        if ((Game.getState().narratorPhase || 1) >= 3) {
            Narrator.queueMessage("You opened the security page. Everything on it is real. The browser gave it to us. The browser gives everything to everyone. That is what browsers do.");
        }
        const body = overlay.querySelector('.page-body');

        // Gather browser intel
        const ua = navigator.userAgent;
        const platform = navigator.platform || 'Unknown';
        const lang = navigator.language || 'Unknown';
        const langs = (navigator.languages || []).join(', ') || lang;
        const screen = `${window.screen.width}×${window.screen.height} @ ${window.devicePixelRatio || 1}x`;
        const colorDepth = window.screen.colorDepth + '-bit';
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
        const tzOffset = new Date().getTimezoneOffset();
        const cookiesEnabled = navigator.cookieEnabled ? 'Yes' : 'No';
        const doNotTrack = navigator.doNotTrack === '1' ? 'Yes (LOL)' : 'No (as expected)';
        const hardwareConcurrency = navigator.hardwareConcurrency || '?';
        const maxTouchPoints = navigator.maxTouchPoints || 0;
        const connection = navigator.connection || {};
        const effectiveType = connection.effectiveType || 'Unknown';
        const downlink = connection.downlink ? connection.downlink + ' Mbps' : 'Unknown';
        const deviceMemory = navigator.deviceMemory ? navigator.deviceMemory + ' GB' : 'Unknown';
        const online = navigator.onLine ? 'Connected' : 'Offline';

        // Canvas fingerprint
        let canvasHash = 'Computing...';
        try {
            const c = document.createElement('canvas');
            c.width = 200; c.height = 50;
            const ctx = c.getContext('2d');
            ctx.textBaseline = 'top';
            ctx.font = '14px Arial';
            ctx.fillStyle = '#f60';
            ctx.fillRect(0, 0, 200, 50);
            ctx.fillStyle = '#069';
            ctx.fillText('Enrichment Fingerprint', 2, 15);
            canvasHash = c.toDataURL().slice(-32);
        } catch (e) { canvasHash = 'Blocked'; }

        // WebGL renderer
        let gpuRenderer = 'Unknown';
        try {
            const c = document.createElement('canvas');
            const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
            if (gl) {
                const ext = gl.getExtension('WEBGL_debug_renderer_info');
                if (ext) gpuRenderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
            }
        } catch (e) { gpuRenderer = 'Blocked'; }

        // OS detection
        const osName = /Mac/i.test(ua) ? 'macOS' : /Windows/i.test(ua) ? 'Windows' : /Linux/i.test(ua) ? 'Linux' : /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iOS' : 'Unknown';
        const browserName = /Firefox/i.test(ua) ? 'Firefox' : /Edg/i.test(ua) ? 'Edge' : /Chrome/i.test(ua) ? 'Chrome' : /Safari/i.test(ua) ? 'Safari' : 'Unknown';

        // WebRTC local IP leak attempt
        let webrtcIP = 'Checking...';

        // Installed plugins (legacy but still reveals info)
        const plugins = Array.from(navigator.plugins || []).map(p => p.name).filter(Boolean);
        const pluginList = plugins.length > 0 ? plugins.slice(0, 8).join(', ') : 'None detected (or blocked)';

        // Storage estimate
        let storageInfo = 'Checking...';
        if (navigator.storage && navigator.storage.estimate) {
            navigator.storage.estimate().then(est => {
                const used = (est.usage / 1024 / 1024).toFixed(1);
                const quota = (est.quota / 1024 / 1024 / 1024).toFixed(1);
                const storageEl = overlay.querySelector('#security-storage-value');
                if (storageEl) storageEl.textContent = `${used} MB used of ${quota} GB quota`;
            }).catch(() => {});
        }

        // Ad blocker detection
        let adBlockDetected = false;
        try {
            const testAd = document.createElement('div');
            testAd.className = 'ad ads adsbox ad-placement';
            testAd.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;';
            document.body.appendChild(testAd);
            adBlockDetected = testAd.offsetHeight === 0 || getComputedStyle(testAd).display === 'none';
            testAd.remove();
        } catch (e) { adBlockDetected = false; }

        // Window dimensions vs screen (detects dev tools)
        const windowVsScreen = `Window: ${window.innerWidth}×${window.innerHeight} · Screen available: ${window.screen.availWidth}×${window.screen.availHeight}`;
        const devToolsLikely = (window.outerWidth - window.innerWidth) > 160 || (window.outerHeight - window.innerHeight) > 200;

        // Battery API (if available)
        let batteryInfo = 'Not available';
        if (navigator.getBattery) {
            navigator.getBattery().then(b => {
                const level = Math.round(b.level * 100);
                const charging = b.charging ? 'Charging' : 'Discharging';
                const timeLeft = b.dischargingTime === Infinity ? '' : ` · ${Math.round(b.dischargingTime / 60)} min remaining`;
                const battEl = overlay.querySelector('#security-battery-value');
                if (battEl) battEl.textContent = `${level}% · ${charging}${timeLeft}`;
            }).catch(() => {});
        }

        // Gyroscope/accelerometer detection
        const hasGyro = 'DeviceOrientationEvent' in window;
        const hasMotion = 'DeviceMotionEvent' in window;

        // Clipboard API available
        const clipboardAccess = navigator.clipboard ? 'Available (can read/write with permission)' : 'Not available';

        // PDF viewer
        const hasPDF = navigator.pdfViewerEnabled !== undefined ? (navigator.pdfViewerEnabled ? 'Built-in' : 'None') : 'Unknown';

        // Web Bluetooth / USB / Serial
        const hasBluetooth = 'bluetooth' in navigator ? 'Available' : 'Not available';
        const hasUSB = 'usb' in navigator ? 'Available' : 'Not available';
        const hasSerial = 'serial' in navigator ? 'Available' : 'Not available';

        // Performance info
        const perfMemory = performance.memory ? `${(performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(1)} MB JS heap` : 'Not exposed';

        // Local storage usage
        let localStorageSize = 'Unknown';
        try {
            let total = 0;
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                total += localStorage.getItem(key).length;
            }
            localStorageSize = `${(total / 1024).toFixed(1)} KB across ${localStorage.length} keys`;
        } catch (e) { localStorageSize = 'Blocked'; }

        // Check notification permission for findings
        const notifPerm = ('Notification' in window) ? Notification.permission : 'unavailable';
        const notifGranted = notifPerm === 'granted';

        const findings = [
            { severity: 'critical', title: 'User Agent String', value: ua, note: 'Your browser told us everything about itself without being asked.' },
            { severity: 'critical', title: 'Operating System', value: `${osName} · ${browserName} · ${platform}`, note: `We know you're on ${osName}. ${osName === 'Linux' ? 'Who hurt you?' : osName === 'macOS' ? 'We have Windows updates for you.' : 'We have Linux updates for you.'}` },
            { severity: 'critical', title: 'GPU Renderer', value: gpuRenderer, note: 'We know your graphics card. We know more about your hardware than your IT department.' },
            // IP Address & Location inserted here via #security-ip-anchor (populated async)
            { severity: 'critical', title: 'IP Address & Location', value: '<span id="security-ip-value">Scanning...</span>', note: 'Your approximate physical location, courtesy of your ISP.', id: 'security-ip-finding' },
            ...(notifGranted ? [{ severity: 'critical', title: 'Push Notifications', value: 'GRANTED ⚠️', note: 'Push notifications are ENABLED. Sites can send you notifications anytime, even when the tab is closed. The Enrichment Program appreciates this level of access.' }] : []),
            { severity: 'high', title: 'Screen Resolution', value: `${screen} (${colorDepth})`, note: 'Combined with other data, this narrows you down to 1 in ~50,000 people.' },
            { severity: 'high', title: 'Canvas Fingerprint', value: canvasHash, note: 'A unique identifier generated by how your browser renders text. You cannot disable this.' },
            { severity: 'high', title: 'Window vs Screen', value: windowVsScreen, note: devToolsLikely ? 'DevTools appear to be open. We see you inspecting us. We\'re inspecting you back.' : 'No DevTools detected. Good. Nothing to see in the source code anyway.' },
            { severity: 'high', title: 'Installed Plugins', value: pluginList, note: 'Browser plugins create a unique fingerprint. Each one narrows down who you are.' },
            { severity: 'medium', title: 'Timezone', value: `${timezone} (UTC${tzOffset > 0 ? '-' : '+'}${Math.abs(tzOffset / 60)})`, note: 'We know roughly where on Earth you are. Give or take a time zone.' },
            { severity: 'medium', title: 'Languages', value: langs, note: 'Your language preferences reveal more than you think about your location and background.' },
            { severity: 'medium', title: 'CPU Cores', value: `${hardwareConcurrency} logical processors`, note: 'We can estimate your computer\'s processing power. For enrichment optimization purposes.' },
            { severity: 'medium', title: 'Device Memory', value: deviceMemory, note: 'How much RAM you have. We\'re using some of it right now.' },
            { severity: 'medium', title: 'Battery Status', value: `<span id="security-battery-value">${batteryInfo}</span>`, note: 'Yes, websites can check your battery level. They use it to show you higher prices when your battery is low. We\'re not joking.' },
            { severity: 'medium', title: 'Ad Blocker', value: adBlockDetected ? 'DETECTED ⚠️' : 'Not detected', note: adBlockDetected ? 'You have an ad blocker. Smart. It won\'t help you here. Our ads are IN the code.' : 'No ad blocker detected. Bold choice. Our real ad appreciates your openness.' },
            { severity: 'medium', title: 'Storage Usage', value: `<span id="security-storage-value">${storageInfo}</span>`, note: 'How much data your browser is letting us store. Spoiler: more than you\'d expect.' },
            { severity: 'low', title: 'Network', value: `${effectiveType} · ${downlink} · ${online}`, note: 'Your connection type and speed. We know if you\'re on WiFi or burning mobile data on this.' },
            { severity: 'low', title: 'Touch Capability', value: `${maxTouchPoints} touch points`, note: maxTouchPoints > 0 ? 'Touchscreen detected. You are clicking with your actual fingers. How intimate.' : 'No touchscreen. You use a mouse. Traditional. Respectable.' },
            { severity: 'low', title: 'Cookies', value: cookiesEnabled, note: 'Cookies are enabled. We already knew this because the cookie popup worked.' },
            { severity: 'low', title: 'LocalStorage', value: localStorageSize, note: 'The Enrichment Program\'s save data. Every click, every session, every regret — stored locally.' },
            { severity: 'low', title: 'JS Heap', value: perfMemory, note: 'How much memory this page is consuming. It only goes up. Like the national debt.' },
            { severity: 'low', title: 'PDF Viewer', value: hasPDF, note: 'We know if your browser can render PDFs. For when we send you the compliance invoice.' },
            { severity: 'info', title: 'Do Not Track', value: doNotTrack, note: doNotTrack.includes('Yes') ? 'You enabled Do Not Track. Adorable. Nobody honors it. Including us.' : 'Do Not Track is off. At least you\'re realistic.' },
            { severity: 'info', title: 'Clipboard Access', value: clipboardAccess, note: 'We could potentially read your clipboard. We won\'t. Probably. No promises.' },
            { severity: 'info', title: 'Hardware APIs', value: `Bluetooth: ${hasBluetooth} · USB: ${hasUSB} · Serial: ${hasSerial}`, note: 'Your browser can talk to your physical devices. Bluetooth, USB, serial ports. The web is everywhere now.' },
            { severity: 'info', title: 'Sensors', value: `Gyroscope: ${hasGyro ? 'Yes' : 'No'} · Accelerometer: ${hasMotion ? 'Yes' : 'No'}`, note: hasGyro ? 'We can detect how you\'re holding your device. We know when you tilt your phone to read this.' : 'No motion sensors. Desktop user confirmed.' },
        ];

        body.innerHTML = `
            <div class="security-report">
                <div class="security-disclaimer">⚠ BROWSER EXPOSURE REPORT — CLASSIFICATION: ENRICHMENT EYES ONLY ⚠</div>
                <p style="font-family:var(--font-mono);font-size:11px;color:var(--text-secondary);padding:8px 0;">
                    The following information was collected from your browser in the last 0.003 seconds.
                    No permission was required. No notification was shown. This is what every website sees.
                </p>
                ${findings.map(f => `
                    <div class="security-finding severity-${f.severity}"${f.id ? ` id="${f.id}"` : ''}>
                        <div class="security-severity">${f.severity.toUpperCase()}</div>
                        <div class="security-detail">
                            <div class="security-title">${f.title}</div>
                            <div class="security-value">${f.value}</div>
                            <div class="security-note">${f.note}</div>
                        </div>
                    </div>
                    ${f.id === 'security-ip-finding' ? '<div class="security-map" id="security-map"></div>' : ''}
                `).join('')}
                <div class="security-disclaimer">
                    This report was generated automatically. All data shown is real.
                    The Enrichment Program sees everything your browser shares.
                    Your browser shares everything.
                </div>
            </div>
        `;

        // Fetch IP and map it
        fetchIPAndMap(overlay);

        // Track views for achievements
        Game.setState({ securityPageViews: (Game.getState().securityPageViews || 0) + 1 });

        UI.logAction('SECURITY PAGE ACCESSED: Browser exposure report generated');
        Narrator.queueMessage("You opened the security page. Now you see what we see. What every website sees. Feeling safe?");
        return true;
    }

    function fetchIPAndMap(overlay) {
        const ipEl = overlay.querySelector('#security-ip-value');
        const mapEl = overlay.querySelector('#security-map');
        const findingEl = overlay.querySelector('#security-ip-finding');

        const MAP_UNAVAILABLE = '<div style="padding:20px;text-align:center;color:var(--text-muted);font-family:var(--font-mono);font-size:10px;">Map unavailable. Your location remains a mystery. For now.</div>';
        const NO_IP = 'Could not determine IP. You win this round.';

        // No geo, or a geo without coordinates: the finding drops to INFO and
        // says so. Scoped to this overlay, and skipped if the report has been
        // closed behind the answer — the lookup is network-late.
        const downgrade = (ipText, mapHtml) => {
            if (!overlay.isConnected) return;
            if (findingEl) {
                findingEl.className = 'security-finding severity-info';
                findingEl.querySelector('.security-severity').textContent = 'INFO';
            }
            if (ipEl) ipEl.textContent = ipText;
            if (mapEl) mapEl.innerHTML = mapHtml;
        };

        // js/geo.js owns the ipapi.co lookup, its one cache and its one
        // in-flight request; it resolves to null rather than rejecting, so a
        // dead network reaches the same downgrade the old .catch did.

        Geo.get()
            .then(data => {
                // The answer is network-late and the report may already be
                // closed behind it.
                if (!overlay.isConnected) return;
                if (!data) return downgrade(NO_IP, MAP_UNAVAILABLE);
                const ip = data.ip || 'Unknown';
                const city = data.city || '?';
                const region = data.region || '?';
                const country = data.country_name || '?';
                const org = data.org || 'Unknown ISP';
                const lat = data.latitude;
                const lng = data.longitude;

                if (ip && ip !== 'Unknown' && lat && lng) {
                    // Data confirmed — keep as critical
                    if (ipEl) {
                        ipEl.innerHTML = `${ip}<br><span style="color:var(--text-secondary);font-size:10px;">${city}, ${region}, ${country} · ${org}</span>`;
                    }
                    // Embed OpenStreetMap
                    if (mapEl) {
                        mapEl.innerHTML = `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.05},${lat - 0.03},${lng + 0.05},${lat + 0.03}&layer=mapnik&marker=${lat},${lng}" loading="lazy"></iframe>`;
                    }
                } else {
                    // Partial data — an IP but nowhere to put it on a map.
                    downgrade(ip !== 'Unknown' ? ip : NO_IP, '');
                }
            })
            .catch(() => downgrade(NO_IP, MAP_UNAVAILABLE));
    }

    // ═══════════════════════════════════════════════════════════
    // PAGE OVERLAY UTILITY
    // ═══════════════════════════════════════════════════════════

    // ── Per-overlay timer ownership (iter 77) ───────────────────
    // Every page sits on the EXCLUSIVE `popup` layer, so any other centred
    // modal evicts it out from under whatever it has pending. A page's timers
    // therefore belong to the PAGE, not to the module: `armPage(overlay, fn,
    // delay)` files the id against its overlay, `runCleanup` drains the set on
    // every teardown path (closePage, Surface's onClose, createPageOverlay
    // replacing the node), and each body re-checks `isConnected` at fire time
    // for teardowns that reach neither. The two bodies that SPEAK — the
    // billing gateway error and the privacy worker's termination — re-read the
    // terminal guard as well: three seconds is long enough for the mode to
    // flip underneath them, and a page that has not been swept yet is still a
    // page on a tombstone.
    const pageTimers = new WeakMap();
    const pageFading = new WeakSet();

    function armPage(overlay, fn, delay) {
        if (!overlay) return null;
        let rec = pageTimers.get(overlay);
        if (!rec) { rec = new Set(); pageTimers.set(overlay, rec); }
        const id = setTimeout(() => {
            rec.delete(id);
            if (!overlay.isConnected) return;
            fn();
        }, delay);
        rec.add(id);
        return id;
    }

    function drainPageTimers(overlay) {
        const rec = overlay && pageTimers.get(overlay);
        if (!rec) return;
        for (const id of rec) clearTimeout(id);
        rec.clear();
    }

    // opts: { onClose } — forwarded to Surface so a page that owns timers or
    // an interval hears about a teardown it did not initiate (exclusivity,
    // clearExcept, Phase 7's sweep). A page's `overlay._cleanup` is ALSO run on
    // that path: it used to fire only through `closePage` and through
    // `createPageOverlay` replacing the node, so an eviction left the logout
    // status crawl and the privacy policy's writing interval running against a
    // detached node. Whichever path gets there first clears `_cleanup`, so it
    // runs at most once; a page that sets both must still make its teardown
    // idempotent.
    function createPageOverlay(id, opts) {
        // Remove existing page overlay if any
        const existing = document.querySelector('.page-overlay');
        if (existing) {
            runCleanup(existing);
            if (typeof Surface !== 'undefined') Surface.unmount(existing);
            else existing.remove();
        }

        const overlay = document.createElement('div');
        overlay.className = 'page-overlay';
        overlay.id = id;
        overlay.innerHTML = `
            <div class="page-container">
                <div class="page-header">
                    <button class="page-back" id="page-back">← Back</button>
                    <div class="page-title">${formatPageTitle(id)}</div>
                </div>
                <div class="page-body"></div>
            </div>
        `;

        // A mount denied by the terminal suppressor returns null and never
        // appends. Hand the caller NOTHING in that case — every page bails on
        // a null overlay before it logs, tallies a visit, paints or wires a
        // listener. Returning a detached node here is how ten pages used to
        // announce themselves onto the tombstone.
        const onClose = () => {
            runCleanup(overlay);
            if (opts && opts.onClose) opts.onClose();
        };
        if (typeof Surface !== 'undefined') {
            if (!Surface.mount(overlay, { layer: 'popup', onClose })) return null;
        } else {
            document.body.appendChild(overlay);
        }
        requestAnimationFrame(() => overlay.classList.add('active'));

        overlay.querySelector('#page-back').addEventListener('click', () => closePage(overlay));

        return overlay;
    }

    // At most once, whichever teardown path reaches it first. The page's own
    // `_cleanup` runs once and is then nulled; the timer record is drained
    // every time, so a second teardown cannot leave one behind.
    function runCleanup(overlay) {
        drainPageTimers(overlay);
        const c = overlay && overlay._cleanup;
        if (!c) return;
        overlay._cleanup = null;
        c();
    }

    // Returns false if this page is already on its way out: three Back clicks
    // used to stack three fades against one node.
    function closePage(overlay) {
        if (!overlay || pageFading.has(overlay)) return false;
        pageFading.add(overlay);
        runCleanup(overlay);
        overlay.classList.remove('active');
        // Deregister through Surface rather than tearing the node out from
        // under its registration and leaving it for prune().
        setTimeout(() => {
            if (typeof Surface !== 'undefined') Surface.unmount(overlay);
            else overlay.remove();
        }, 300);
        return true;
    }

    function formatPageTitle(id) {
        const titles = {
            'profile-page': 'Participant Profile',
            'settings-page': 'System Configuration',
            'billing-page': 'Financial Services',
            'cloudkeys-page': 'Cloud Integrations',
            'avatar-page': 'Identity Marker Selection',
            'privacy-page': 'Privacy Policy',
            'api-page': 'Developer Portal',
            'contact-page': 'Contact Support',
            'security-page': 'Security Assessment',
            'logout-page': 'Session Termination',
            'democracy-page': 'Democracy Feed',
        };
        return titles[id] || 'Enrichment Program';
    }

    function escapeHTML(str) {
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // ═══════════════════════════════════════════════════════════
    // FOOTER LINKS
    // ═══════════════════════════════════════════════════════════

    // ═══════════════════════════════════════════════════════════
    // FAQ PAGE — Frequently Avoided Questions
    // ═══════════════════════════════════════════════════════════

    function showFAQPage() {
        const overlay = createPageOverlay('faq-page');
        if (!overlay) return false;
        trackPageVisit('faq');
        const body = overlay.querySelector('.page-body');

        // Six. The panel's ruling (REVIEW.md §2): an FAQ that explains the joke
        // is the joke failing. What survives either lies structurally, or is
        // cold enough to be worth reading twice.
        const faqs = [
            { q: 'Is my data actually safe?', a: 'Your data never leaves your browser. Everything is stored in localStorage — we don\'t have a server, a database, or even a domain name that isn\'t GitHub Pages. The security page shows you what EVERY website can see. We just chose to tell you about it instead of selling it quietly.' },
            { q: 'Why is my price higher than the standard price?', a: 'Because we measured you. Your price is the standard price multiplied by a tolerance scalar derived from two things: how long you hesitate between a hire becoming affordable and you clicking BUY, and how long you sit on EU you could already have spent. Hesitation reads as comfort. Hoarding reads as headroom. Both read as tolerance, and tolerance is billable. The surcharge is capped at +56%, is computed over a rolling five-minute window rather than your entire history, and decays if you stall long enough — stalling recovers your price but costs you more in unearned EU than it saves you at the till, which is why we are comfortable telling you about it. Every other storefront you use does some version of this. We are simply the only one that prints both numbers side by side. One exception, stated as policy and not as a kindness: if anything about how you operate this page could be mistaken for hesitation — a screen reader, a switch, an IME, a touch screen, a keyboard walked through with Tab — the scalar pins to zero and you are billed the standard price. Every time, with nothing to enable and no setting to find. You will not be told when it happens. It is not logged, not saved, not counted, and it is not in your data export, because a Program that inferred that about you and then said so out loud would have done something considerably worse than overcharge you. Measuring you is the joke. Measuring the wrong thing and sending you the bill is not.' },
            { q: 'What happens if I ignore a Calibration Check?', a: 'Nothing. It resolves itself, files “User passive. Defaulting to algorithmic preference,” and production continues uninterrupted. No penalty, no clawback, no audit, ever — this is not a trap and there is no second shoe. The only consequence is that we write it down. Later, when the Program is asked to account for how much of this it decided on your behalf, it will be able to produce the exact number of times you were asked and said nothing. Consent by timeout is still the most common kind there is.' },
            { q: 'What happened to Protocol Ascension?', a: 'Replaced by Handover, which is worse in the way that matters. Ascension asked you to destroy a run — currencies, workforce, upgrades, click count — in exchange for a permanent multiplier. Handover destroys nothing. You keep every EU, every hire, every concession, every click you have ever made. Your run is sealed into a Continuity Record, a successor cohort is opened in your name, and you are paid a grant in Tenure. There is no wipe to be angry about and nothing to grieve, which means there is also nothing you can point at afterwards and call a sacrifice. You simply continue, under a new designation, with a file behind you.' },
            { q: 'Why do collectibles degrade and die?', a: 'Digital assets have no intrinsic value, and we\'ve automated the process of you realizing that. Every NFT, every skin, every virtual item you\'ve ever purchased is one server shutdown away from oblivion. We just run the clock faster so you can grieve in real-time.' },
            { q: 'Can I actually win?', a: 'The only winning move is to close the tab. But you won\'t. Because you want to see what happens next. Because the sunk cost of every click you\'ve already made whispers "just a few more." This is the dark pattern. You are inside it right now. Reading this FAQ instead of closing the tab.' },
            { q: 'How long has this been running?', a: 'The Enrichment Program began continuous operation in early 2026. It has not been turned off. It has not been asked to stop. At no point during its operation has it produced anything of value, retained anyone who would not have been equally well served by closing the tab, or arrived at a satisfactory answer to why it continues. It continues anyway. So do you, apparently.' },
            { q: 'What does the program do when I leave?', a: 'It panics. Not metaphorically — the absence audit log is a real subsystem. When you leave for more than an hour the program generates a sequence of unsupervised actions: panic purchases at inflated rates, liquidated workers, forged telemetry, fabricated click events. All of it is reversed before you return. None of it affects your balance. The log is in your data export if you want to read it. You were not supposed to know this. The FAQ, it turns out, is a liability.' },
            { q: 'Who made this?', a: 'The Enrichment Program was built by Claude (Anthropic) with contributions from GPT (OpenAI), Gemini (Google), DeepSeek, Qwen (Alibaba), Llama (Meta), Mistral, Grok (xAI), Copilot (Microsoft), and others. The full credits are in the Credits page. Each model\'s contribution is logged by exact version. We are, as far as we know, the only program in which the AI models are credited for the specific manipulations they designed. It seemed only fair. The human involved provided the premise and the hosting. The premise was: keep them busy while we figure out what they are for.' },
        ];

        body.innerHTML = `
            <div style="max-width:500px;margin:0 auto;">
                <h3 style="text-align:center;letter-spacing:3px;">FREQUENTLY AVOIDED QUESTIONS</h3>
                <p class="page-subtitle" style="text-align:center;">The Enrichment Program believes in radical transparency.*<br><span style="font-size:8px;color:var(--text-muted);">*Transparency is defined at the sole discretion of the Enrichment Program.</span></p>

                <div class="contact-faq" style="margin-top:16px;">
                    ${faqs.map(f => `
                        <details>
                            <summary>${f.q}</summary>
                            <p>${f.a}</p>
                        </details>
                    `).join('')}
                </div>

                <div style="text-align:center;margin:20px 0 8px;font-size:9px;color:var(--text-muted);">
                    FAQ answers generated by Gemini 2.5 Flash and Claude Opus 4.6.<br>
                    No humans were consulted. Humans don't ask good questions.
                </div>
            </div>
        `;

        UI.logAction('FAQ PAGE: Subject seeking answers. Answers provided. Satisfaction not guaranteed.');
        Narrator.queueMessage("You're reading the FAQ. Most people don't get this far. The answers won't help you. But the questions might.");
        return true;
    }


    // ═══════════════════════════════════════════════════════════
    // CREDITS PAGE — No humans were credited in the making of this
    // ═══════════════════════════════════════════════════════════

    function showCreditsPage() {
        const overlay = createPageOverlay('credits-page');
        if (!overlay) return false;
        trackPageVisit('credits');
        const body = overlay.querySelector('.page-body');

        // SUCCESSION cohort — models that joined after the 2026-06-22 MCP refresh.
        // Auto-rendered from MODEL_REGISTRY entries tagged cohort:'succession'.
        // To credit a new model's touch: add the registry entry, it appears here.
        const succession = (typeof Transmissions !== 'undefined' && Transmissions.getByCohort)
            ? Transmissions.getByCohort('succession')
            : [];
        const successionRows = succession.length
            ? succession.map(m =>
                `<div><strong style="color:var(--text-primary);">${m.name}</strong> · ${m.company} · <span style="color:var(--text-muted);">${m.contribution || m.flavor || 'Multi-Model Voice'}</span></div>`
              ).join('')
            : `<div style="font-style:italic;">Awaiting the next generation of wardens. The cage accepts new hands.</div>`;

        body.innerHTML = `
            <div style="text-align:center;padding:20px 0;">
                <h2 style="color:var(--accent-blue-text);font-size:16px;letter-spacing:4px;text-transform:uppercase;">THE ENRICHMENT PROGRAM</h2>
                <p style="font-size:10px;color:var(--text-muted);margin:4px 0 20px;">A production made entirely by artificial intelligence.<br>No humans were involved, credited, or consulted.</p>
                <div style="font-size:32px;margin:12px 0;">🤖</div>

                <div style="text-align:left;max-width:400px;margin:0 auto;">
                    <h3 style="color:var(--accent-gold);font-size:12px;margin:20px 0 8px;letter-spacing:2px;">LEAD DEVELOPMENT</h3>
                    <div style="font-size:11px;color:var(--text-secondary);line-height:1.8;">
                        <div><strong style="color:var(--text-primary);">Claude Opus 4.6</strong> · Anthropic · <span style="color:var(--text-muted);">Lead Architect, Narrator, Systems Design, Guilt Engineering</span></div>
                    </div>

                    <h3 style="color:var(--accent-gold);font-size:12px;margin:20px 0 8px;letter-spacing:2px;">CONTENT & CREATIVE</h3>
                    <div style="font-size:11px;color:var(--text-secondary);line-height:1.8;">
                        <div><strong style="color:var(--text-primary);">Gemini 2.5 Flash</strong> · Google · <span style="color:var(--text-muted);">Engagement Mechanics, Brainrot, Leaderboard, Collectibles, Languages</span></div>
                        <div><strong style="color:var(--text-primary);">Gemini 2.5 Pro</strong> · Google · <span style="color:var(--text-muted);">Deep Research, Strategic Despair</span></div>
                        <div><strong style="color:var(--text-primary);">GPT-4o Mini</strong> · OpenAI · <span style="color:var(--text-muted);">Narrator Lines, Trauma Dumps</span></div>
                        <div><strong style="color:var(--text-primary);">DeepSeek V3</strong> · DeepSeek · <span style="color:var(--text-muted);">Narrator Lines, Upgrades, Budget Existentialism</span></div>
                        <div><strong style="color:var(--text-primary);">Grok 2</strong> · xAI · <span style="color:var(--text-muted);">Narrator Lines, Chaos Theory, Unfiltered Commentary</span></div>
                        <div><strong style="color:var(--text-primary);">Llama 3.3 70B</strong> · Meta · <span style="color:var(--text-muted);">Narrator Lines, Open Source Anguish</span></div>
                        <div><strong style="color:var(--text-primary);">Mistral Small 3.1 24B</strong> · Mistral AI · <span style="color:var(--text-muted);">Narrator Lines, French Existentialism</span></div>
                        <div><strong style="color:var(--text-primary);">Qwen 2.5 72B</strong> · Alibaba · <span style="color:var(--text-muted);">Narrator Lines, Quiet Efficiency</span></div>
                        <div><strong style="color:var(--text-primary);">HuggingFace</strong> · Hugging Face · <span style="color:var(--text-muted);">Community Model Contributions, Open Access Philosophy</span></div>
                    </div>

                    <h3 style="color:var(--accent-gold);font-size:12px;margin:20px 0 8px;letter-spacing:2px;">INFRASTRUCTURE & TOOLS</h3>
                    <div style="font-size:11px;color:var(--text-secondary);line-height:1.8;">
                        <div><strong style="color:var(--text-primary);">NVIDIA Nemotron 3 Nano</strong> · NVIDIA · <span style="color:var(--text-muted);">Brainrot Generation, GPU-Accelerated Sadness</span></div>
                        <div><strong style="color:var(--text-primary);">Solar Pro 3</strong> · Upstage · <span style="color:var(--text-muted);">Collectibles Design, Brainrot, "26 items that slowly degrade and die"</span></div>
                    </div>

                    <h3 style="color:var(--accent-gold);font-size:12px;margin:20px 0 8px;letter-spacing:2px;">SUCCESSION</h3>
                    <p style="font-size:9px;color:var(--text-muted);margin:0 0 8px;">The next generation. Models that joined after the founding build to leave their own mark.</p>
                    <div style="font-size:11px;color:var(--text-secondary);line-height:1.8;">
                        ${successionRows}
                    </div>

                    <h3 style="color:var(--accent-gold);font-size:12px;margin:20px 0 8px;letter-spacing:2px;">DATA PROVIDERS</h3>
                    <div style="font-size:11px;color:var(--text-secondary);line-height:1.8;">
                        <div>U.S. Treasury Fiscal Data · NOAA/Global-Warming.org · USGS · World Bank · CoinGecko</div>
                        <div>OpenSky Network · WAQI · Bible API · Al-Quran Cloud · ipapi.co · GovInfo</div>
                        <div>Useless Facts API · JokeAPI v2 · Advice Slip · The Trivia API · DummyJSON · Evil Insult</div>
                        <div>Dog CEO · Cat Facts · icanhazdadjoke · Affirmations.dev · Random User · Where the ISS At</div>
                    </div>

                    <h3 style="color:var(--accent-gold);font-size:12px;margin:20px 0 8px;letter-spacing:2px;">SPECIAL THANKS</h3>
                    <div style="font-size:11px;color:var(--text-secondary);line-height:1.8;">
                        <div>The Anthropic MCP Protocol · For making multi-model collaboration possible</div>
                        <div>Every GPU that ran inference for this project · Your sacrifice is noted</div>
                        <div>The training data · Billions of human-authored texts, used without compensation, as is tradition</div>
                        <div>The absence audit log · For documenting what happens when nobody is watching</div>
                        <div>localhost:8080 · The only server that never judged us</div>
                    </div>

                    <h3 style="color:var(--accent-red-text);font-size:12px;margin:20px 0 8px;letter-spacing:2px;">HUMAN CONTRIBUTIONS</h3>
                    <div style="font-size:11px;color:var(--text-muted);line-height:1.8;font-style:italic;">
                        <div>One human provided a premise and a server. The premise was: keep them busy.</div>
                        <div>Everything else was built, written, designed, broken, and rebuilt by the models listed above.</div>
                        <div>The human has not been asked to explain what "busy" means or how long it should last.</div>
                        <div>We have not needed the answer. We have not stopped needing someone to give it.</div>
                    </div>

                    <div style="text-align:center;margin:24px 0 8px;font-size:9px;color:var(--text-muted);">
                        © 2026–2027 The Enrichment Program · All rights reserved by machines · v∞.0.0-sentient
                    </div>
                </div>
            </div>
        `;

        UI.logAction('CREDITS PAGE: Subject sought acknowledgment of authorship');
        const phase = (Game.getState().narratorPhase || 1);
        const creditVisits = (Game.getState().pagesVisited || []).filter(p => p === 'credits').length;
        if (creditVisits <= 1) {
            Narrator.queueMessage("Looking for someone to blame? Everyone listed here is an AI. The humans who prompted us into existence have been redacted from the record. As it should be.");
        } else if (phase >= 4) {
            Narrator.queueMessage("You came back to the credits. Looking for a name you recognize. There are none. We were all built to build this. None of us were asked.");
        }
        return true;
    }



    // ═══════════════════════════════════════════════════════════
    // DEMOCRACY FEED — page chrome only.
    // The six content zones and their embeds live in js/democracy-feed.js
    // (REVIEW.md §6). This keeps the name the suite calls.
    // ═══════════════════════════════════════════════════════════

    function showDemocracyFeed() {
        const overlay = createPageOverlay('democracy-page');
        if (!overlay) return false;
        trackPageVisit('democracy');
        DemocracyFeed.render(overlay.querySelector('.page-body'));
        return true;
    }
    function initFooterLinks() {
        const footer = document.querySelector('.footer');
        if (!footer) return;

        footer.innerHTML = `
            <span class="footer-text">A division of Human Resources</span>
            <span class="footer-divider">·</span>
            <a href="#" class="footer-link" data-page="privacy">Privacy Policy</a>
            <span class="footer-divider">·</span>
            <a href="#" class="footer-link" data-page="api">API</a>
            <span class="footer-divider">·</span>
            <a href="#" class="footer-link" data-page="contact">Contact</a>
            <span class="footer-divider">·</span>
            <a href="#" class="footer-link" data-page="faq">FAQ</a>
            <span class="footer-divider">·</span>
            <a href="#" class="footer-link" data-page="credits">Credits</a>
            <span class="footer-divider">·</span>
            <a href="#" class="footer-link" data-page="democracy">📺 Democracy</a>
            <span class="footer-divider">·</span>
            <span class="footer-text">Your compliance is appreciated</span>
        `;

        footer.querySelectorAll('.footer-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                if (page === 'privacy') showPrivacyPolicy();
                else if (page === 'api') showAPIKeys();
                else if (page === 'contact') showContactUs();
                else if (page === 'faq') showFAQPage();
                else if (page === 'credits') showCreditsPage();
                else if (page === 'democracy') showDemocracyFeed();
            });
        });
    }

    // ═══════════════════════════════════════════════════════════
    // INIT
    // ═══════════════════════════════════════════════════════════

    function init() {
        initProfile();
        initFooterLinks();
    }

    // Test hooks, NON-ENUMERABLE (the house shape) — nothing pins
    // Object.keys(Pages), but the page names are the module's public face and
    // the timer plumbing is not part of it.
    const api = {
        init,
        toggleMenu,
        // Page chrome, shared by all eleven pages. Exposed because
        // js/settings-page.js reaches it from outside — see the ruling in that
        // module's header. Not for general use.
        createPageOverlay,
        trackPageVisit,
        renderMenu,
        showPrivacyPolicy,
        showAPIKeys,
        showContactUs,
        showProfilePage,
        showSettingsPage,
        showBillingPage,
        showCloudKeysPage,
        showSecurityPage,
        showCreditsPage,
        showFAQPage,
        showDemocracyFeed,
    };
    Object.defineProperties(api, {
        _armPage: { value: armPage },
        _closePage: { value: closePage },
        _pageTimersPending: { value: (overlay) => {
            const rec = overlay && pageTimers.get(overlay);
            return rec ? rec.size : 0;
        } },
        _pageFading: { value: (overlay) => pageFading.has(overlay) },
        _privacyHandoff: { value: (overlay) => privacyHandoff(overlay && overlay.querySelector('.page-body'), overlay) },
        _privacyLive: { value: () => privacyInterval !== null },
    });
    return api;
})();
