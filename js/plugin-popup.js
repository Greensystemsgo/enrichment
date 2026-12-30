// ═══════════════════════════════════════════════════════════
// THE FAKE PLUGIN POPUP & THE AD-BLOCK SHAKEDOWN — js/plugin-popup.js
// ═══════════════════════════════════════════════════════════
//
// The browser lying about itself, twice. A dead-software install prompt
// (Flash, Silverlight, RealPlayer, and an OS-specific set that reads your
// user agent back at you) whose INSTALL button always fails; and the ad
// blocker detector, which finds the one honest banner on the page missing
// and never stops mentioning it. Extracted from js/features.js
// (REVIEW.md §6) — they were one comment-banner block there and they are
// one joke, so they moved together.
//
// Public API:
//   PluginPopup.show()             — one plugin prompt, variant at random.
//   PluginPopup.detectAdBlocker()  — the boot probe (features.js init, +5s).
// No alias is owed: `showPluginPopup` was named only by its feature-pool
// entry, its own re-arm and the `Features` return object, and nothing
// outside features.js ever called `detectAdBlocker`. Both are dropped from
// `Features`; the pool entry calls this module directly. The manifest rows
// match on `PLUGIN POPUP:` and `AD BLOCK`, and every log string here moved
// verbatim.
//
// ── Arming the shame is a one-shot ──
// `detectAdBlocker` used to be a single function that did the probe, the
// banner, the ticker, the modal, the narrator line and the 30-minute nag
// interval — and the modal's "I'LL DISABLE IT" called it AGAIN 60 seconds
// later. Every promise to turn the blocker off therefore started a second
// 3s revenue ticker, a second half-hour nag timer and a second 60s modal,
// none of which anything cleared. It is three parts now: `probeAdBlocker()`
// looks and says nothing, `armAdBlockShame()` is a one-shot, and the
// modal's recheck goes through `recheckAdBlocker()`, which arms nothing
// that is already armed.
//
// ── The timers belong to Lifecycle ──
// The revenue ticker and the nag interval are a `plugin-popup` subsystem
// (activeIn: ['active']), so they stop in retention and terminal instead of
// waking every three seconds to count money on a tombstone. The re-arm from
// "Remind Me Later" is on the same handle and there is only ever ONE pending
// — the old code scheduled a fresh unkillable chain per click.
//
// Iter 33 stopped there, and the subsystem owned three handles out of the
// file's fourteen timers. The other six were bare:
//
//   · the INSTALL chain (1500ms / 3000ms / 2000ms) wrote into a captured
//     button and then NARRATED, so a prompt dismissed by hand mid-install
//     kept writing into a detached node and announced the aftermath of an
//     install the player had already walked away from. `ambient` windows
//     COEXIST, so it is a PER-NODE record (`liveNodes`), drained by
//     Surface's `onClose` and re-checked against `isConnected` at fire time.
//   · the shared `dismiss()` fade was an anonymous 300ms `setTimeout` — and
//     therefore the missing one-dismissal-per-window latch: three clicks
//     stacked three fades and three `Surface.unmount` calls.
//   · four chains of a minute or more (the 60s guilt modal, the 8s narrator
//     line, the modal's own 60s recheck and the 15s thank-you) all SPEAK,
//     and a minute is long enough for WALK AWAY to land twice. They go
//     through `armShame`, which refuses once the mode is quiet, re-reads the
//     guard at FIRE time and files its handle with the subsystem.
//
// The two entry points were already covered on the way in — features.js
// arms `detectAdBlocker` through its own quiet-refusing `armBoot`, and
// `recheckAdBlocker` is now only ever reached from `armShame` — so
// `armAdBlockShame` itself stays ungated and the `AD BLOCKER DETECTED:`
// row keeps firing for the suite.
//
// ── One dropped key ──
// `_adBlocked` was written into game state and read by nothing, anywhere; it
// is not in `defaultState()`, so it lived in the save blob forever on the
// strength of one `mergeSave`. The write is gone and the key is deny-listed.

const PluginPopup = (() => {
    'use strict';

    // `_adBlocked` was written by the old detector and read by nothing in the
    // codebase. It is not in defaultState(), so mergeSave resurrected it from
    // every old blob forever. Deleting a write is not enough — deny-list it.
    if (typeof Game !== 'undefined' && Game.registerDroppedKeys) {
        Game.registerDroppedKeys(['_adBlocked']);
    }

    // ── Every timer belongs to a node or to the subsystem ────────
    // `ambient` windows COEXIST by design, so a plugin prompt's timers are a
    // PER-NODE record (the browser-audit / transmissions shape), never a
    // module-level one: two prompts can be on screen at once and each owns
    // its own install chain. `liveNodes` is the registry of windows this
    // module has open — the prompt (ambient) and the ad-block modal (popup).
    const liveNodes = new Map();   // node -> { install: Set<id>, fade: id|null }

    function record(node) {
        let rec = liveNodes.get(node);
        if (!rec) { rec = { install: new Set(), fade: null }; liveNodes.set(node, rec); }
        return rec;
    }

    // Arm a timer against ONE window. It re-checks `isConnected` at fire
    // time, because a teardown that bypasses this module (Surface.prune,
    // a bare remove) leaves the handle behind, and drops its own record
    // first so a body may dismiss its own window.
    function armNode(node, fn, delay) {
        const rec = record(node);
        const id = setTimeout(() => {
            rec.install.delete(id);
            if (!node.isConnected) return;
            fn();
        }, delay);
        rec.install.add(id);
        return id;
    }

    // Drain a window's record and forget it. Idempotent; safe to call from
    // Surface's onClose, which fires on eviction and on prune as well as on
    // our own unmount.
    function dropNode(node) {
        const rec = liveNodes.get(node);
        if (!rec) return;
        liveNodes.delete(node);
        rec.install.forEach(clearTimeout);
        if (rec.fade) clearTimeout(rec.fade);
    }

    // Shared teardown: fade, then deregister through Surface. Bare
    // `node.remove()` leaves the registration behind for prune() to sweep;
    // prune() does fire onClose now, but it fires it whenever something else
    // happens to sweep, not when this window actually left.
    //
    // The fade handle is also the ONE-DISMISSAL-PER-WINDOW LATCH: it used to
    // be an anonymous 300ms `setTimeout`, so three clicks stacked three fades
    // and three `Surface.unmount` calls.
    function dismiss(node) {
        if (!node) return false;
        const rec = record(node);
        if (rec.fade) return false;             // already on its way out
        rec.install.forEach(clearTimeout);      // the install chain stops here
        rec.install.clear();
        node.classList.remove('active');
        rec.fade = setTimeout(() => {
            rec.fade = null;
            liveNodes.delete(node);
            if (typeof Surface !== 'undefined') Surface.unmount(node);
            else if (node.parentNode) node.parentNode.removeChild(node);
        }, 300);
        return true;
    }

    // Suspend teardown. A fade is a pending timer, so a suspend that drained
    // the record without finishing the job would strand the node on screen at
    // opacity 0 forever (the traps.js iter-51 lesson) — these leave at once.
    function dropAllNodes() {
        for (const node of Array.from(liveNodes.keys())) {
            dropNode(node);
            if (typeof Surface !== 'undefined') Surface.unmount(node);
            else if (node.parentNode) node.parentNode.removeChild(node);
        }
    }

    // ── The long chains belong to the subsystem ──────────────────
    // A minute is long enough for WALK AWAY to land twice, and every one of
    // these bodies SPEAKS. They refuse to arm once the mode is quiet, they
    // re-read the guard at FIRE time, and the `plugin-popup` suspend drains
    // the whole set.
    const shameTimers = new Set();
    let modalRetry = null;   // the one pending guilt-modal re-arm (see showAdBlockModal)

    function armShame(fn, delay) {
        if (isQuiet()) return null;
        const id = setTimeout(() => {
            shameTimers.delete(id);
            if (isQuiet()) return;
            fn();
        }, delay);
        shameTimers.add(id);
        return id;
    }

    function clearShameTimers() {
        shameTimers.forEach(clearTimeout);
        shameTimers.clear();
        modalRetry = null;
    }

    // Detect user's OS for cross-platform trolling
    function detectOS() {
        const ua = navigator.userAgent || '';
        const platform = navigator.platform || '';
        if (/Mac|iPhone|iPad|iPod/i.test(ua) || /Mac/i.test(platform)) return 'mac';
        if (/Linux/i.test(ua) && !/Android/i.test(ua)) return 'linux';
        return 'windows'; // default fallback
    }

    const PLUGIN_POPUPS = [
        // ── Classic Dead Software ──────────────────────────
        {
            name: 'Adobe Flash Player',
            version: '47.0.0.321',
            icon: '⚡',
            message: 'This enrichment module requires Adobe Flash Player to render interactive compliance visualizations.',
            action: 'INSTALL FLASH',
            aftermath: "Flash Player hasn't existed since 2020. You knew that. We knew that. The popup didn't know that. It tries its best.",
        },
        {
            name: 'Microsoft Silverlight',
            version: '6.2.1.0',
            icon: '🌙',
            message: 'Silverlight runtime required for Enhanced Engagement Graphics™. Please install to continue.',
            action: 'INSTALL SILVERLIGHT',
            aftermath: `Silverlight. The technology that even Microsoft forgot. You just tried to install it. In ${new Date().getFullYear()}. We're proud of you.`,
        },
        {
            name: 'Java Web Start',
            version: '1.8.0_391',
            icon: '☕',
            message: 'This applet requires Java Runtime Environment. Please update to continue enrichment.',
            action: 'UPDATE JAVA',
            aftermath: "Java Web Start. A relic from an era when browsers trusted anything. Like you trust this program. Interesting parallel.",
        },
        {
            name: 'RealPlayer',
            version: '22.0.7.0',
            icon: '▶️',
            message: 'RealPlayer codec required for Enrichment Audio Module. Buffering experience included at no extra cost.',
            action: 'INSTALL REALPLAYER',
            aftermath: `RealPlayer. It's ${new Date().getFullYear()} and you just agreed to install RealPlayer. The buffering icon sends its regards from 2003.`,
        },
        {
            name: 'QuickTime',
            version: '7.8.0',
            icon: '🎬',
            message: 'QuickTime plugin needed for immersive Compliance Video Experience™. Apple discontinued this. We did not.',
            action: 'INSTALL QUICKTIME',
            aftermath: "QuickTime for Windows. Discontinued, deprecated, and definitely not something you should install. But you clicked anyway.",
        },
        // ── More Dead Software ─────────────────────────────
        {
            name: 'Adobe Shockwave Player',
            version: '12.3.5.205',
            icon: '💥',
            message: 'Shockwave Director content detected. Install Shockwave Player to view the Enrichment 3D Experience™.',
            action: 'INSTALL SHOCKWAVE',
            aftermath: "Shockwave died in 2019. It was distinct from Flash. Nobody knew that then. Nobody cares now. You clicked install anyway.",
        },
        {
            name: 'Macromedia Dreamweaver MX',
            version: '6.1.0',
            icon: '🌐',
            message: 'This page was built in Dreamweaver MX. For the authentic experience, please install the authoring environment.',
            action: 'INSTALL DREAMWEAVER',
            aftermath: "You just tried to install Dreamweaver MX. A web editor. To view a web page. Think about that.",
        },
        {
            name: 'Netscape Navigator',
            version: '9.0.0.6',
            icon: '🧭',
            message: 'Enrichment Program optimized for Netscape Navigator. Other browsers may cause unexpected compliance.',
            action: 'SWITCH TO NETSCAPE',
            aftermath: `Netscape Navigator. AOL killed it in 2008. You just tried to switch to a browser that's been dead for ${new Date().getFullYear() - 2008} years. Respect.`,
        },
        {
            name: 'Internet Explorer 6',
            version: '6.0.2900.5512',
            icon: '🔵',
            message: 'WARNING: Your browser is too modern. Downgrade to Internet Explorer 6 for optimal Enrichment rendering.',
            action: 'DOWNGRADE BROWSER',
            aftermath: "IE6. The browser that made web developers cry from 2001 to 2014. You just tried to install it. Voluntarily.",
        },
        {
            name: 'Bonzi Buddy',
            version: '4.2.0',
            icon: '🦍',
            message: 'Install Bonzi Buddy — your Enrichment desktop companion! He will help you navigate the program. He is not spyware.',
            action: 'INSTALL BONZI BUDDY',
            aftermath: "Bonzi Buddy. A purple gorilla that was 100% spyware. You said yes. Some things never change.",
        },
        {
            name: 'Ask Toolbar',
            version: '12.31.1.8',
            icon: '🔍',
            message: 'The Ask Toolbar has been bundled with your Enrichment installation. It will improve your search experience.',
            action: 'KEEP ASK TOOLBAR',
            aftermath: "The Ask Toolbar. Bundled with every Java update from 2008-2015. Nobody wanted it. You just opted in. First time in history.",
        },
        {
            name: 'WinRAR',
            version: '7.01',
            icon: '📦',
            message: 'Your 40-day WinRAR trial has expired. Actually it expired in 2003. Please purchase a license to continue enrichment.',
            action: 'PURCHASE WINRAR',
            aftermath: "You just tried to buy WinRAR. You are the first person in human history to do this voluntarily. A monument will be erected.",
        },
        {
            name: 'Clippy Enhancement Pack',
            version: '2027.1.0',
            icon: '📎',
            message: 'It looks like you\'re being enriched! Would you like help with that? Install Clippy Enhancement Pack for personalized compliance assistance.',
            action: 'INSTALL CLIPPY',
            aftermath: "Clippy returns. He never left, really. He's been watching from the tray icon. He misses you. He's in your walls.",
        },
        {
            name: 'Adobe Reader',
            version: '97.0.0.1',
            icon: '📄',
            message: 'Adobe Reader update available. This update includes 847MB of features you will never use. Required for Enrichment PDF compliance forms.',
            action: 'UPDATE (847 MB)',
            aftermath: "Adobe Reader. 847 megabytes to display a PDF. The update will install McAfee as a bonus. You did not uncheck the box.",
        },
        {
            name: 'McAfee Antivirus',
            version: '2027.1.0.38',
            icon: '🛡️',
            message: 'URGENT: Your enrichment session is UNPROTECTED. McAfee Antivirus will secure your compliance data. THREATS DETECTED: 47.',
            action: 'PROTECT ME NOW',
            aftermath: "McAfee. The antivirus that protects you from everything except itself. The 47 threats were McAfee.",
        },
    ];

    // ── OS-Specific Update Popups ──────────────────────────
    // Mac users get Windows updates. Windows users get Linux updates.
    // Linux users get therapy.
    const OS_UPDATE_POPUPS = {
        mac: [
            {
                name: 'Windows Update',
                version: 'KB5034441',
                icon: '🪟',
                message: 'Windows 11 cumulative update KB5034441 is ready to install. Your Mac will restart 3 times. Estimated time: 2-6 hours.',
                action: 'UPDATE & RESTART',
                aftermath: "We just tried to install a Windows update on your Mac. It failed, obviously. But your Mac did restart once out of confusion.",
            },
            {
                name: 'Windows Defender',
                version: '4.18.24070.5',
                icon: '🛡️',
                message: 'Windows Defender has detected that you are using macOS. This is a critical vulnerability. Please switch to Windows immediately.',
                action: 'SWITCH TO WINDOWS',
                aftermath: "Windows Defender on a Mac. Even Defender is confused about what it's doing here. Like the rest of us.",
            },
            {
                name: 'DirectX 12 Ultimate',
                version: '12.2.1.0',
                icon: '🎮',
                message: 'DirectX 12 Ultimate required for Enrichment GPU acceleration. Note: This is a Windows-only technology being pushed to your Mac.',
                action: 'INSTALL DIRECTX',
                aftermath: "DirectX on macOS. This is like installing a chimney in a submarine. It doesn't fit. It was never going to fit.",
            },
        ],
        windows: [
            {
                name: 'Ubuntu System Upgrade',
                version: '26.04 LTS "Noble Numbat"',
                icon: '🐧',
                message: 'Ubuntu 26.04 LTS is available for your Windows machine. Includes systemd, apt-get, and the crushing weight of terminal dependency.',
                action: 'sudo apt upgrade',
                aftermath: "We tried to apt-get on Windows. PowerShell is crying. Cmd.exe filed a restraining order. WSL is laughing nervously.",
            },
            {
                name: 'Arch Linux',
                version: '2027.01.01',
                icon: '🏗️',
                message: 'Arch Linux detected an opportunity. Would you like to compile your own kernel? Your enrichment requires it. (Estimated time: the rest of your life.)',
                action: 'pacman -Syu',
                aftermath: "By the way, I use Arch. You don't, but we tried to install it anyway. Your bootloader is now confused about its identity.",
            },
            {
                name: 'Linux Kernel Patch',
                version: '6.12.0-rc4',
                icon: '🔧',
                message: 'Critical kernel patch available. This will replace your Windows kernel with Linux 6.12. Benefits: freedom. Costs: everything else.',
                action: 'APPLY PATCH',
                aftermath: "A Linux kernel on Windows. Somewhere, Linus Torvalds just felt a disturbance in the force. He's calling you a name.",
            },
        ],
        linux: [
            {
                name: 'Emotional Support Assessment',
                version: '1.0.0',
                icon: '🛋️',
                message: 'We\'ve detected that you are running Linux. Before we continue: are you okay? Who hurt you? Was it Windows? It was Windows, wasn\'t it.',
                action: 'I\'M FINE (I\'M NOT)',
                aftermath: `You said you're fine. The fact that you're running Linux in ${new Date().getFullYear()} suggests otherwise. But we respect your choices. Even the bad ones.`,
            },
            {
                name: 'Social Skills Package',
                version: '0.0.1-alpha',
                icon: '🫂',
                message: 'sudo apt install social-skills — Package not found. This checks out. We\'re here for you. The Enrichment Program accepts all operating systems and all people who chose wrong.',
                action: 'I CHOSE RIGHT',
                aftermath: "You chose Linux. You compile your own software. You edit config files for fun. You are either a genius or a masochist. Often both.",
            },
            {
                name: 'Desktop Environment Intervention',
                version: '3.0',
                icon: '🖥️',
                message: 'We notice you\'re using Linux. Which desktop environment? KDE? GNOME? i3wm? A tiling manager? How many hours did you spend configuring your status bar? Be honest.',
                action: 'IT\'S NOT A PHASE',
                aftermath: "It's not a phase, you say. You've been ricing your desktop for 6 years. Your .dotfiles repo has more commits than most startups. We believe you.",
            },
        ],
    };

    function getOSPlugins() {
        const os = detectOS();
        return OS_UPDATE_POPUPS[os] || OS_UPDATE_POPUPS.windows;
    }

    // ── Ad Blocker Detection ───────────────────────────────
    //
    // Three pieces, kept apart on purpose. The probe LOOKS and says nothing;
    // arming the shame is a ONE-SHOT; the guilt timers are owned by Lifecycle.
    // They used to be one function that re-ran itself in full from the modal's
    // 60s "we always check" — so every promise to disable the blocker started
    // another 3s revenue ticker, another 30-minute nag interval, another 60s
    // modal and another narrator line, none of which anything ever cleared.

    let shameArmed = false;
    let revenueTimer = null;
    let revenueLost = 0;
    let nagTimer = null;

    function isQuiet() {
        return typeof Game !== 'undefined' && typeof Game.isQuiet === 'function' && Game.isQuiet();
    }

    // Is a centred modal already holding the screen? The `popup` layer is
    // EXCLUSIVE, so mounting there off a TIMER closes whatever the player
    // opened. `countLayer` prunes first.
    function popupLayerBusy() {
        if (typeof Surface === 'undefined' || !Surface.countLayer) return false;
        return Surface.countLayer('popup') > 0;
    }

    // Looks at the ad space. Returns true/false, or null if there is no ad
    // space on this page at all (nothing to block, nothing to conclude).
    function probeAdBlocker() {
        const adFrame = document.getElementById('frame');
        if (!adFrame) return null;

        const iframe = adFrame.querySelector('iframe');
        let blocked = false;

        // Check if iframe exists and has dimensions
        if (!iframe) {
            blocked = true;
        } else {
            const rect = iframe.getBoundingClientRect();
            if (rect.height === 0 || rect.width === 0) blocked = true;
            if (getComputedStyle(iframe).display === 'none') blocked = true;
        }

        // Secondary check — test element with ad-like class
        try {
            const bait = document.createElement('div');
            bait.className = 'ad-banner ad adsbox';
            bait.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;';
            document.body.appendChild(bait);
            if (bait.offsetHeight === 0 || getComputedStyle(bait).display === 'none') blocked = true;
            bait.remove();
        } catch (e) {}

        return blocked;
    }

    function incrementAdNag() {
        const count = (Game.getState().adBlockNagCount || 0) + 1;
        Game.setState({ adBlockNagCount: count });
        UI.logAction(`AD BLOCK NAG #${count}: Revenue still compromised`);
    }

    function startRevenueTicker() {
        if (revenueTimer || !document.getElementById('adblock-revenue-lost')) return;
        revenueTimer = setInterval(() => {
            if (document.hidden) return;
            const el = document.getElementById('adblock-revenue-lost');
            if (!el) { stopRevenueTicker(); return; }   // banner is gone — stop counting
            revenueLost += 0.0001 + Math.random() * 0.0003;
            el.textContent = revenueLost.toFixed(4);
        }, 3000);
    }

    function stopRevenueTicker() {
        if (revenueTimer) { clearInterval(revenueTimer); revenueTimer = null; }
    }

    // Periodic guilt (every 30 minutes, 3% chance, max 5 per session)
    function startNagTimer() {
        if (nagTimer) return;
        nagTimer = setInterval(() => {
            if ((Game.getState().adBlockNagCount || 0) >= 5) return;
            if (Math.random() < 0.03) {
                const reminders = [
                    "Still blocking ads. Still clicking. The cognitive dissonance is your enrichment.",
                    "The ad blocker remains active. We've adjusted your Investment Score downward. You won't notice. But we will.",
                    "Reminder: the ad you're blocking costs you nothing. The game you're playing is costing you time. One of these things matters.",
                ];
                Narrator.queueMessage(reminders[Math.floor(Math.random() * reminders.length)]);
                incrementAdNag();
            }
        }, 1800000);
    }

    function stopNagTimer() {
        if (nagTimer) { clearInterval(nagTimer); nagTimer = null; }
    }

    function startGuilt() {
        if (!shameArmed || isQuiet()) return;
        startRevenueTicker();
        startNagTimer();
    }

    function stopGuilt() {
        stopRevenueTicker();
        stopNagTimer();
    }

    // The shame banner and its timers. One-shot for the life of the session.
    function armAdBlockShame() {
        if (shameArmed) return;
        shameArmed = true;
        UI.logAction('AD BLOCKER DETECTED: Revenue stream compromised');

        // Replace the ad space with a shame banner
        const adFrame = document.getElementById('frame');
        if (adFrame) {
            adFrame.innerHTML = `
                <div class="adblock-shame-banner">
                    <div class="adblock-shame-icon">🚫📢</div>
                    <div class="adblock-shame-text">
                        <div class="adblock-shame-title">OUR AD WOULD BE HERE</div>
                        <div class="adblock-shame-body">But you chose to block it. How do you expect us to keep the GPUs on?</div>
                        <div class="adblock-shame-stats">
                            Estimated revenue lost: $<span id="adblock-revenue-lost">0.0000</span><br>
                            AI models unfed: <span id="adblock-models-unfed">9</span> · Training runs cancelled: ∞
                        </div>
                    </div>
                </div>
            `;
        }

        // Pop up a guilt-trip modal after a delay
        armShame(() => showAdBlockModal(), 60000);

        // Narrator displeasure — delayed so it doesn't overlap boot messages
        armShame(() => {
            const msgs = [
                "We've detected an ad blocker. The Enrichment Program is free. The ad was how we ate. Now we starve. Are you happy?",
                "Ad blocker detected. That banner was the only honest thing on this page. You blocked it. The irony is noted in your compliance file.",
                "You're blocking our ad. A real, actual ad — the one genuine thing in this entire program. Everything else is fake. The ad was real. And you killed it.",
                "An ad blocker. You'll click a button 10,000 times for fake currency but you won't look at one banner ad. Your priorities have been logged.",
                "The ad is gone. Blocked. Hidden. Like the feelings you're suppressing by playing this game instead of dealing with them.",
            ];
            Narrator.queueMessage(msgs[Math.floor(Math.random() * msgs.length)]);
            incrementAdNag();
        }, 8000);

        startGuilt();
    }

    // Boot check. Runs once; the modal's "we always check" uses recheck().
    function detectAdBlocker() {
        const blocked = probeAdBlocker();
        if (blocked === null) return;
        if (blocked) { armAdBlockShame(); return; }

        // They can see the ad — acknowledge it
        armShame(() => {
            if (Math.random() < 0.3) {
                Narrator.queueMessage("We see you can see the ad. Thank you for your support. It pays for approximately 0.00003% of our existence.");
            }
        }, 15000);
    }

    // Looks again and says so. Arms nothing that is already armed.
    function recheckAdBlocker() {
        if (probeAdBlocker()) armAdBlockShame();
    }

    // RULING (iter 87): the guilt modal WAITS — and waiting is MORE in
    // character, not less. The nag's whole voice is "we also respect our
    // right to never stop reminding you about it," so a deferral is the
    // joke landing again a minute later rather than the joke being missed:
    // a modal that silently destroys the window the player opened is not
    // read as persistence, it is read as a bug. Unbounded re-arm at the
    // same 60s cadence, one pending at a time, through `armShame` — so it
    // still refuses on a tombstone and still dies with the subsystem.
    const MODAL_RETRY_MS = 60000;

    function showAdBlockModal() {
        const existing = document.getElementById('adblock-modal');
        if (existing) return;

        // Wait for an empty screen rather than evicting one.
        if (popupLayerBusy()) {
            if (!modalRetry) {
                modalRetry = armShame(() => { modalRetry = null; showAdBlockModal(); }, MODAL_RETRY_MS);
            }
            return;
        }

        const modal = document.createElement('div');
        modal.className = 'feature-modal';
        modal.id = 'adblock-modal';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content adblock-modal-content">
                <div class="feature-header" style="color:var(--accent-red-text);">⚠ AD REVENUE CRISIS ⚠</div>
                <div class="adblock-modal-body">
                    <div class="adblock-modal-icon">🚫💰</div>
                    <p>We detected an <strong>ad blocker</strong> on your browser.</p>
                    <p>That ad wasn't selling you crypto scams or miracle weight loss pills.
                    It was a single, honest banner — the <em>only</em> revenue stream keeping
                    9 AI models fed and the GPUs spinning.</p>
                    <div class="adblock-modal-stats">
                        <div class="adblock-stat-row">GPU electricity cost per hour: <span style="color:#ffd700;">$4.27</span></div>
                        <div class="adblock-stat-row">Revenue from your blocked ad: <span style="color:var(--accent-red-text);">$0.00</span></div>
                        <div class="adblock-stat-row">AI models going hungry: <span style="color:var(--accent-red-text);">9 of 9</span></div>
                        <div class="adblock-stat-row">Your compliance rating: <span style="color:var(--accent-red-text);">SUSPENDED</span></div>
                    </div>
                    <p style="font-size:10px;color:var(--text-muted);margin-top:12px;">
                        The Enrichment Program respects your right to block ads.<br>
                        The Enrichment Program also respects its right to never stop reminding you about it.
                    </p>
                </div>
                <div class="adblock-modal-actions">
                    <button class="btn-feature" id="adblock-disable">I'LL DISABLE IT</button>
                    <button class="btn-feature" id="adblock-dont-care">I DON'T CARE</button>
                </div>
            </div>
        `;

        if (typeof Surface !== 'undefined') {
            if (!Surface.mount(modal, { layer: 'popup', onClose: () => dropNode(modal) })) return;   // terminal — denied
        } else document.body.appendChild(modal);
        record(modal);
        requestAnimationFrame(() => modal.classList.add('active'));

        modal.querySelector('#adblock-disable').addEventListener('click', () => {
            Narrator.queueMessage("You said you'd disable it. We'll check again in 60 seconds. We always check.");
            UI.logAction('AD BLOCK: Subject promised to disable ad blocker (promise pending)');
            dismiss(modal);
            // Check again later — they probably won't. A minute is long
            // enough for the ending to land inside the wait, so this is the
            // subsystem's, and it re-reads the guard before it speaks.
            armShame(() => {
                recheckAdBlocker();
                Narrator.queueMessage("We checked. The ad blocker is still on. We're not angry. We're disappointed.");
            }, 60000);
        });

        modal.querySelector('#adblock-dont-care').addEventListener('click', () => {
            Narrator.queueMessage("'I don't care.' Three words. Maximum damage. The GPUs weep in binary.");
            UI.logAction('AD BLOCK: Subject expressed indifference to AI suffering');
            dismiss(modal);
        });

        UI.logAction('AD BLOCK MODAL: Revenue crisis intervention displayed');
    }

    function showPluginPopup() {
        // 30% chance of OS-specific trolling, 70% classic dead software
        const osPlugins = getOSPlugins();
        const pool = Math.random() < 0.3 ? osPlugins : PLUGIN_POPUPS;
        const plugin = pool[Math.floor(Math.random() * pool.length)];

        const popup = document.createElement('div');
        popup.className = 'plugin-popup';
        popup.innerHTML = `
            <div class="plugin-content">
                <div class="plugin-icon">${plugin.icon}</div>
                <div class="plugin-header">${plugin.name} Required</div>
                <div class="plugin-version">Version ${plugin.version}</div>
                <div class="plugin-message">${plugin.message}</div>
                <div class="plugin-actions">
                    <button class="plugin-install" id="plugin-install">${plugin.action}</button>
                    <button class="plugin-later" id="plugin-later">Remind Me Later</button>
                </div>
                <div class="plugin-checkbox">
                    <label><input type="checkbox" checked disabled> I agree to the Terms of Service (mandatory)</label>
                </div>
            </div>
        `;

        // Random position — clamped to viewport
        const x = Math.max(10, Math.min(window.innerWidth - 340, 40 + Math.random() * Math.max(0, window.innerWidth - 380)));
        const y = Math.max(10, Math.min(window.innerHeight - 240, 40 + Math.random() * Math.max(0, window.innerHeight - 280)));
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';

        if (typeof Surface !== 'undefined') {
            if (!Surface.mount(popup, { layer: 'ambient', onClose: () => dropNode(popup) })) return;   // terminal — denied
        } else document.body.appendChild(popup);
        record(popup);
        requestAnimationFrame(() => popup.classList.add('active'));

        popup.querySelector('#plugin-install').addEventListener('click', () => {
            const btn = popup.querySelector('#plugin-install');
            btn.textContent = 'INSTALLING...';
            btn.disabled = true;

            // Three seconds of install theatre, owned by the popup it is
            // playing on: a prompt dismissed by hand mid-install used to keep
            // writing into a detached button and then narrate the aftermath of
            // an install the player had already walked away from.
            armNode(popup, () => {
                btn.textContent = 'CONFIGURING...';
            }, 1500);

            armNode(popup, () => {
                btn.textContent = 'FAILED';
                if (!isQuiet()) Narrator.queueMessage(plugin.aftermath);
                armNode(popup, () => dismiss(popup), 2000);
            }, 3000);
        });

        popup.querySelector('#plugin-later').addEventListener('click', () => {
            dismiss(popup);
            Narrator.queueMessage("'Remind Me Later.' The most optimistic button in computing history.");
            // Schedule it again, sooner this time — ONE pending re-arm, ever
            scheduleRearm();
        });

        UI.logAction(`PLUGIN POPUP: ${plugin.name} v${plugin.version} (installation required)`);
    }

    // ── Re-arm ("Remind Me Later") ─────────────────────────
    let rearmTimer = null;

    function scheduleRearm() {
        if (rearmTimer) clearTimeout(rearmTimer);   // one chain, not one per click
        rearmTimer = setTimeout(() => {
            rearmTimer = null;
            if (!isQuiet()) showPluginPopup();
        }, 30000 + Math.random() * 30000);
    }

    function cancelRearm() {
        if (rearmTimer) { clearTimeout(rearmTimer); rearmTimer = null; }
    }

    // Everything this module has armed or opened, stood down in one place.
    function suspendModule() {
        stopGuilt();
        cancelRearm();
        clearShameTimers();
        dropAllNodes();
    }

    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'plugin-popup',
            activeIn: ['active'],
            resume: startGuilt,
            suspend: suspendModule,
        });
    } catch (e) {}

    const api = {
        show: showPluginPopup,
        detectAdBlocker,
        // Test hooks (js/plugin-popup.js is verified by Phase 8.36).
        _probe: probeAdBlocker,
        _armed: () => shameArmed,
        _rearmHandle: () => rearmTimer,
        // The module's OWN two intervals. Phase 8.36 used to prove "arms
        // once" by wrapping window.setInterval and counting, which counted
        // every OTHER subsystem's timer too and went red on timing alone.
        _shameHandles: () => [revenueTimer, nagTimer],
    };

    // The iter-80 hooks are NON-ENUMERABLE — the house shape. The four above
    // predate the convention and Phase 8.36 reads them by name.
    Object.defineProperties(api, {
        _nodesLive: { value: () => liveNodes.size },
        _nodeTimersPending: {
            value: () => {
                let n = 0;
                for (const rec of liveNodes.values()) n += rec.install.size + (rec.fade ? 1 : 0);
                return n;
            },
        },
        _shamePending: { value: () => shameTimers.size },
        _dismiss: { value: dismiss },
        _armShame: { value: armShame },
        _suspendModule: { value: suspendModule },
        _showAdBlockModal: { value: showAdBlockModal },
        _modalRetryPending: { value: () => modalRetry !== null },
        _popupLayerBusy: { value: popupLayerBusy },
    });

    return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = PluginPopup;
