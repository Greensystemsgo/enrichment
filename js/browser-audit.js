// ═══════════════════════════════════════════════════════════
// BROWSER AUDIT — js/browser-audit.js
// ═══════════════════════════════════════════════════════════
//
// The browser security audit: twelve genuine readings taken through standard
// APIs, reported back with the severity theatre of a paid pentest. Nothing is
// fabricated and nothing is transmitted — the joke is that every line of it is
// already true of every site you visit. Extracted from js/features.js
// (REVIEW.md §6 — features.js was 4,541 lines).
//
// Public API:
//   BrowserAudit.run()               — Promise<finding[]>, re-reads every time.
//   BrowserAudit.showReport()        — the full modal (no-op while one is up).
//                                      Promise<bool>: false if nothing opened.
//   BrowserAudit.showFinding(f)      — one ambient popup for a single finding.
//                                      bool: false if the mount was denied.
//
// `Features.showAuditReport` stays behind as a delegating alias: the sealed
// suite calls it by that name. The `SECURITY AUDIT:` log string and the
// `#audit-close` / `.audit-view-all` selectors moved here verbatim.
//
// The "is the report already up?" check asks the DOM, never a latched flag —
// the popup layer is exclusive, so Surface can close this modal out from under
// a boolean whenever any other centred modal opens.

const BrowserAudit = (() => {

    let auditResults = [];

    // ── The audit's Surface contract (iter 43) ────────────────
    // Two nodes, two different failure modes, and neither read what
    // `Surface.mount` returned:
    //  * The REPORT is on the EXCLUSIVE `popup` layer. A mount denied by the
    //    terminal suppressor still wired the close button and logged
    //    `SECURITY AUDIT:` with a narrator line behind it — the pentest
    //    announced its findings onto the tombstone and produced no modal.
    //  * A FINDING popup is `ambient`, so it coexists by design; a denied one
    //    kept a 12s auto-dismiss pointed at a node that was never on screen.
    // Both fades were bare 300ms `setTimeout`s owned by nobody, so an evicted
    // node's teardown outlived it. The report keeps ONE module-level fade
    // record (one node, one at a time); a finding's two timers are per-node,
    // because two findings can be up at once. Everything is cancelled through
    // Surface's `onClose` and by a `browser-audit` Lifecycle subsystem.
    const FADE_MS = 300;
    const AUTO_DISMISS_MS = 12000;

    let reportFade = null;
    function clearReportFade() {
        if (reportFade) { clearTimeout(reportFade); reportFade = null; }
    }

    // One record per live finding popup: { node, fade, auto }.
    const liveFindings = new Set();
    function clearFinding(rec) {
        if (rec.fade) { clearTimeout(rec.fade); rec.fade = null; }
        if (rec.auto) { clearTimeout(rec.auto); rec.auto = null; }
        liveFindings.delete(rec);
    }

    function unmount(node) {
        if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(node);
        else if (node.parentNode) node.remove();
    }

    function liveReport() {
        const node = document.getElementById('audit-modal');
        return node && node.isConnected ? node : null;
    }

    // Leave through Surface so the registration goes with the node. Reads the
    // DOM rather than a module handle — the suite tears modals down directly.
    function closeReport() {
        const live = liveReport();
        if (live) unmount(live);
        clearReportFade();
    }

    function closeFindings() {
        for (const rec of Array.from(liveFindings)) {
            clearFinding(rec);
            if (rec.node) unmount(rec.node);
        }
    }

    // Nothing is audited in retention or on the tombstone: the pending fades
    // are cancelled and any live window leaves through Surface.
    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'browser-audit',
            activeIn: ['active'],
            suspend: () => { closeReport(); closeFindings(); },
        });
    } catch (e) {}

    async function runBrowserAudit() {
        auditResults = [];

        // 1. Check browser info
        const ua = navigator.userAgent;
        const browser = ua.includes('Chrome') ? 'Chrome' : ua.includes('Firefox') ? 'Firefox' :
            ua.includes('Safari') ? 'Safari' : ua.includes('Edge') ? 'Edge' : 'Unknown';
        const os = ua.includes('Windows') ? 'Windows' : ua.includes('Mac') ? 'macOS' :
            ua.includes('Linux') ? 'Linux' : ua.includes('Android') ? 'Android' : 'Unknown';

        auditResults.push({
            category: 'Browser Fingerprint',
            severity: 'info',
            finding: `You're running ${browser} on ${os}. We know this because your browser tells every website it visits.`,
        });

        // 2. Check geolocation permission
        try {
            const perm = await navigator.permissions.query({ name: 'geolocation' });
            if (perm.state === 'granted') {
                auditResults.push({
                    category: 'Geolocation',
                    severity: 'high',
                    finding: 'Your browser has GRANTED geolocation access. Any website you visit can know your physical location without asking again.',
                });
            } else if (perm.state === 'prompt') {
                auditResults.push({
                    category: 'Geolocation',
                    severity: 'medium',
                    finding: 'Geolocation is set to ASK. That\'s good. But most people click "Allow" without thinking.',
                });
            }
        } catch (e) {}

        // 3. Check camera/microphone permissions
        try {
            const camPerm = await navigator.permissions.query({ name: 'camera' });
            if (camPerm.state === 'granted') {
                auditResults.push({
                    category: 'Camera Access',
                    severity: 'critical',
                    finding: 'Your browser has GRANTED camera access to sites. Any website with this permission can see you right now.',
                });
            }
        } catch (e) {}

        try {
            const micPerm = await navigator.permissions.query({ name: 'microphone' });
            if (micPerm.state === 'granted') {
                auditResults.push({
                    category: 'Microphone Access',
                    severity: 'critical',
                    finding: 'Your browser has GRANTED microphone access. Websites can listen to your environment.',
                });
            }
        } catch (e) {}

        // 4. Check notification permission
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                auditResults.push({
                    category: 'Notifications',
                    severity: 'medium',
                    finding: 'Push notifications are ENABLED. Sites can send you notifications anytime, even when closed. The Enrichment Program appreciates this.',
                });
            }
        }

        // 5. Check cookies enabled
        if (navigator.cookieEnabled) {
            auditResults.push({
                category: 'Cookies',
                severity: 'info',
                finding: `Cookies are enabled. There are currently ${document.cookie.split(';').filter(c => c.trim()).length || 0} cookies visible to this page. Every site you visit can set more.`,
            });
        }

        // 6. Check WebGL fingerprinting
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (gl) {
                const renderer = gl.getParameter(gl.RENDERER);
                const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
                const gpu = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : renderer;
                auditResults.push({
                    category: 'GPU Fingerprint',
                    severity: 'medium',
                    finding: `Your GPU: "${gpu}". This is unique enough to track you across websites without cookies. It's called canvas fingerprinting.`,
                });
            }
        } catch (e) {}

        // 7. Check screen info
        auditResults.push({
            category: 'Screen Fingerprint',
            severity: 'info',
            finding: `Screen: ${screen.width}x${screen.height}, ${screen.colorDepth}-bit color, device pixel ratio ${window.devicePixelRatio}. Combined with your timezone (${Intl.DateTimeFormat().resolvedOptions().timeZone}), this narrows you to roughly 1 in 50,000 people.`,
        });

        // 8. Check battery API (if available)
        try {
            if (navigator.getBattery) {
                const battery = await navigator.getBattery();
                auditResults.push({
                    category: 'Battery Status',
                    severity: 'low',
                    finding: `Battery: ${Math.floor(battery.level * 100)}% ${battery.charging ? '(charging)' : '(not charging)'}. Yes, websites can read your battery level. This was used to track users until browsers started restricting it.`,
                });
            }
        } catch (e) {}

        // 9. Check connection info
        if (navigator.connection) {
            const conn = navigator.connection;
            auditResults.push({
                category: 'Network Info',
                severity: 'low',
                finding: `Connection: ${conn.effectiveType || 'unknown'}, downlink ~${conn.downlink || '?'}Mbps. Websites can detect your network speed and type. If you're on cellular, they know.`,
            });
        }

        // 10. Check hardware concurrency
        if (navigator.hardwareConcurrency) {
            auditResults.push({
                category: 'CPU Cores',
                severity: 'low',
                finding: `Your device reports ${navigator.hardwareConcurrency} CPU cores. This, combined with other fingerprint data, helps uniquely identify your device.`,
            });
        }

        // 11. Check localStorage/sessionStorage capacity
        auditResults.push({
            category: 'Local Storage',
            severity: 'info',
            finding: `localStorage has ${Object.keys(localStorage).length} keys stored. Any website can store up to 5-10MB of data on your machine that persists indefinitely.`,
        });

        // 12. Check Do Not Track
        if (navigator.doNotTrack === '1') {
            auditResults.push({
                category: 'Do Not Track',
                severity: 'info',
                finding: 'You have "Do Not Track" enabled. Unfortunately, almost no websites actually respect this. It\'s basically a polite request that gets ignored. Like most polite requests.',
            });
        } else {
            auditResults.push({
                category: 'Do Not Track',
                severity: 'medium',
                finding: '"Do Not Track" is NOT enabled. Not that it matters — almost nobody respects it. But it\'s the thought that counts.',
            });
        }

        return auditResults;
    }

    function showAuditReport() {
        if (liveReport()) return Promise.resolve(false);

        return runBrowserAudit().then(results => {
            if (liveReport()) return false;

            const modal = document.createElement('div');
            modal.className = 'feature-modal';
            modal.id = 'audit-modal';

            const severityColors = {
                critical: '#ff4444',
                high: '#ff8844',
                medium: '#ffaa44',
                low: '#88aaff',
                info: '#838383',
            };

            const severityIcons = {
                critical: '🔴',
                high: '🟠',
                medium: '🟡',
                low: '🔵',
                info: '⚪',
            };

            const critical = results.filter(r => r.severity === 'critical').length;
            const high = results.filter(r => r.severity === 'high').length;

            modal.innerHTML = `
                <div class="feature-overlay"></div>
                <div class="feature-content audit-content">
                    <div class="feature-header">🛡 BROWSER SECURITY AUDIT</div>
                    <div class="feature-subtitle">A genuine assessment of your browser's privacy posture</div>
                    <div class="audit-summary">
                        <span class="audit-total">${results.length} findings</span>
                        ${critical > 0 ? `<span class="audit-critical">${critical} CRITICAL</span>` : ''}
                        ${high > 0 ? `<span class="audit-high">${high} HIGH</span>` : ''}
                    </div>
                    <div class="audit-results">
                        ${results.map(r => `
                            <div class="audit-item" style="border-left: 3px solid ${severityColors[r.severity]}">
                                <div class="audit-item-header">
                                    <span>${severityIcons[r.severity]} ${r.category}</span>
                                    <span class="audit-severity" style="color:${severityColors[r.severity]}">${r.severity.toUpperCase()}</span>
                                </div>
                                <div class="audit-item-body">${r.finding}</div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="audit-disclaimer">
                        This audit uses only standard browser APIs. No data was transmitted anywhere.
                        Everything above is information that ANY website you visit can access — usually without asking.
                        <br><br>The Enrichment Program cares about your security. It also cares about your compliance. These are not the same thing.
                    </div>
                    <button class="btn-feature btn-close-feature" id="audit-close">I ACKNOWLEDGE MY VULNERABILITY</button>
                </div>
            `;

            // A denied mount says nothing at all: no listener, no log, no line.
            const mounted = (typeof Surface !== 'undefined')
                ? Surface.mount(modal, { layer: 'popup', onClose: clearReportFade })
                : (document.body.appendChild(modal), modal);
            if (!mounted) return false;

            requestAnimationFrame(() => modal.classList.add('active'));

            modal.querySelector('#audit-close').addEventListener('click', () => {
                if (reportFade) return;            // already leaving
                modal.classList.remove('active');
                reportFade = setTimeout(() => {
                    reportFade = null;
                    unmount(modal);
                }, FADE_MS);
            });

            UI.logAction(`SECURITY AUDIT: ${results.length} findings (${critical} critical, ${high} high)`);
            if (critical > 0) {
                Narrator.queueMessage("Your browser security audit revealed critical findings. You should probably be concerned. But then again, you voluntarily clicked a button 500 times, so risk assessment isn't your strong suit.");
            } else {
                Narrator.queueMessage("Security audit complete. Your browser is... adequate. Not great. Like most things about the human condition.");
            }
            return true;
        });
    }

    // Show audit findings one at a time as popups
    function showAuditFinding(finding) {
        const riskCount = auditResults.filter(r => r.severity !== 'info').length;
        const popup = document.createElement('div');
        popup.className = 'audit-popup';
        popup.innerHTML = `
            <div class="audit-popup-header">🛡 Security Notice</div>
            <div class="audit-popup-body">${finding.finding}</div>
            ${riskCount > 0 ? `<div style="font-size:9px;color:var(--accent-red-text);margin:6px 0;">⚠ ${riskCount} total security risk${riskCount !== 1 ? 's' : ''} detected</div>` : ''}
            <div style="display:flex;gap:8px;align-items:center;">
                <button class="audit-popup-close">OK</button>
                <button class="audit-popup-close audit-view-all" style="font-size:9px;color:var(--accent-blue-text);background:none;border:1px solid var(--accent-blue);padding:3px 8px;cursor:pointer;">VIEW ALL →</button>
            </div>
        `;
        // Two findings can be up at once, so the record is per-node.
        const rec = { node: popup, fade: null, auto: null };

        // A denied mount says nothing and arms nothing.
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(popup, { layer: 'ambient', onClose: () => clearFinding(rec) })
            : (document.body.appendChild(popup), popup);
        if (!mounted) return false;

        liveFindings.add(rec);
        requestAnimationFrame(() => popup.classList.add('active'));

        const dismiss = () => {
            if (rec.fade) return;                  // already leaving
            if (rec.auto) { clearTimeout(rec.auto); rec.auto = null; }
            popup.classList.remove('active');
            rec.fade = setTimeout(() => {
                rec.fade = null;
                liveFindings.delete(rec);
                unmount(popup);
            }, FADE_MS);
        };

        popup.querySelector('.audit-popup-close').addEventListener('click', dismiss);
        popup.querySelector('.audit-view-all').addEventListener('click', () => {
            dismiss();
            if (typeof Pages !== 'undefined') Pages.showSecurityPage();
            else showAuditReport();
        });

        // Auto-dismiss after 12 seconds — a teardown that bypassed Surface
        // leaves a detached node behind, so the fire-time check is the DOM.
        rec.auto = setTimeout(() => {
            rec.auto = null;
            if (popup.isConnected) dismiss();
            else clearFinding(rec);
        }, AUTO_DISMISS_MS);

        return true;
    }

    const api = {
        run: runBrowserAudit,
        showReport: showAuditReport,
        showFinding: showAuditFinding,
    };

    // Test hooks are NON-ENUMERABLE on purpose: the sealed suite asserts
    // `Object.keys(BrowserAudit).sort().join(',') === 'run,showFinding,showReport'`
    // exactly, without filtering underscore names the way the leaderboard
    // block does. Defining them here keeps the surface assertion honest.
    for (const [name, value] of Object.entries({
        _fadePending: () => reportFade !== null,
        _findingsPending: () => liveFindings.size,
        _closeLive: () => { closeReport(); closeFindings(); },
    })) {
        Object.defineProperty(api, name, { value, enumerable: false });
    }

    return api;
})();
