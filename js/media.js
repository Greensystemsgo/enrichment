// ═══════════════════════════════════════════════════════════
// THE MEDIA WIDGETS — js/media.js
// ═══════════════════════════════════════════════════════════
//
// Three jokes about being made to consume something. The YouTube
// StumbleUpon serves a long-form public video you will see ten seconds
// of, behind a RETURN button that counts down at you — the enrichment
// is the waiting. The music player is the one honest gift in the file:
// real recordings by real humans, hotlinked from the commons, handed
// over as a "reward" and labelled as such in its own fine print. The
// 90s banner is a marquee that has been running since 1997 and has
// nothing to offer the first person who clicks it. Extracted from
// js/features.js (REVIEW.md §6).
//
// Public API:
//   Media.showRandomVideo()   — the feature-pool entry
//   Media.showMusicPlayer()   — the reward
//   Media.show90sBanner()     — the pool entry AND the 3s boot restore
// TWO aliases ARE owed: the sealed suite calls `Features.showMusicPlayer()`
// and `Features.show90sBanner()` by name, so both stay in `Features` as
// thin delegating aliases. `showRandomVideo` was named only by its pool
// entry and the `Features` return object, so it is gone from `Features`
// and the pool entry calls the module. `RANDOM VIDEO:`, `MUSIC PLAYER:`
// and `90S BANNER:` are manifest rows and moved verbatim, as did
// `#banner-90s` / `.banner-90s` and the `.video-*` / `.music-*` classes
// css/style.css keys on.
//
// ── Nothing is broadcast to a tombstone ──
// All three mounted and then carried on regardless of what
// `Surface.mount` returned — `showRandomVideo` logged `RANDOM VIDEO:`
// BEFORE it even mounted — so once the terminal suppressor started
// denying surfaces the announcement landed on the tombstone with no
// window under it. `raise()` returns null on a denied mount and every
// entry point bails before a line, a log or a listener.
//
// ── The music does not outlive its player ──
// `musicAudio` is module-level (one track at a time, by design) and used
// to be paused only by the player's own STOP and CLOSE buttons. A modal
// evicted from the exclusive `popup` layer — another centred modal,
// `clearExcept`, Phase 7's sweep — left world music playing over a
// tombstone with no surface left to stop it. It is stopped through
// Surface's `onClose` and by a `media` Lifecycle subsystem
// (activeIn:['active']), as iters 18–19 did for the taxes burst and the
// plugin nag.
//
// ── The countdown does not outlive its modal ──
// The video's 10s interval was owned by nobody and wrote
// `closeBtn.textContent` every second, so an evicted modal got ten
// seconds of writes into a detached node. It is per-window and dies with
// the window. All three tore down with a bare `.remove()` inside a 300ms
// `setTimeout`, orphaning the Surface registration for `prune()` to
// sweep; every exit is `Surface.unmount` after the fade, and the fade
// timer is cancelled by `onClose` so it cannot outlive an evicted node.
//
const Media = (function () {
    'use strict';

    const FADE_MS = 300;

    // ── Long-form public videos — the subject sees ~10s, hopefully the ad ──
    // Videos must allow embedding (error 150/153 = embed blocked by uploader).
    // Stick to creators/channels known to permit embeds.
    const RANDOM_VIDEOS = [
        { id: 'dQw4w9WgXcQ', label: 'Mandatory Cultural Enrichment' },            // rickroll — always embeddable
        { id: 'QH2-TGUlwu4', label: 'Auditory Endurance Protocol' },              // nyan cat 10 hours
        { id: 'xuCn8ux2gbs', label: 'Mandatory History Module' },                  // history of the entire world (bill wurtz)
        { id: 'XqZsoesa55w', label: 'Infantile Compliance Training' },             // baby shark
        { id: 'jfKfPfyJRdk', label: 'Productivity Simulation Feed' },             // lofi girl beats to study to
        { id: 'kxopViU98Xo', label: 'Saxophonic Enrichment Session' },            // epic sax guy 10 hours
        { id: 'ZZ5LpwO-An4', label: 'Motivational Calibration Unit' },            // he-man HEYYEYAA
        { id: 'LDU_Txk06tM', label: 'Existential Processing Feed' },              // how the universe is way bigger than you think
    ];

    // Free, hotlinkable audio from the Internet Archive / public domain
    const MUSIC_TRACKS = [
        { name: 'Pygmy Water Drumming', url: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Aka_Pygmy_music%2C_Polyphonic_singing.ogg', origin: 'Central African Republic' },
        { name: 'Tuvan Throat Singing', url: 'https://upload.wikimedia.org/wikipedia/commons/3/33/Tuvan_throat_singing.ogg', origin: 'Republic of Tuva' },
        { name: 'Gamelan Orchestra', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Gamelan_Bali.ogg', origin: 'Bali, Indonesia' },
    ];

    let musicAudio = null;   // the one track, owned by Surface and Lifecycle

    function stopMusic() {
        if (musicAudio) {
            try { musicAudio.pause(); } catch (e) {}
            musicAudio = null;
        }
    }

    // Every widget goes up the same way: through Surface, with its fade
    // timer and whatever else it owns torn down by the window's own
    // onClose. A denied mount returns null and the caller says nothing at
    // all — no line, no log, no listener.
    function raise(node, layer, onGone) {
        let fade = null;
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(node, {
                layer,
                onClose: () => {
                    if (fade) { clearTimeout(fade); fade = null; }
                    if (onGone) onGone();
                },
            })
            : (document.body.appendChild(node), node);
        if (!mounted) return null;
        requestAnimationFrame(() => node.classList.add('active'));
        return () => {
            if (fade) return;                 // already leaving
            node.classList.remove('active');
            fade = setTimeout(() => {
                fade = null;
                if (typeof Surface !== 'undefined') Surface.unmount(node);
                else node.remove();
            }, FADE_MS);
        };
    }


    // ═══════════════════════════════════════════════════════════
    // RANDOM YOUTUBE STUMBLEUPON — Surprise video embed
    // ═══════════════════════════════════════════════════════════

    function showRandomVideo() {
        const video = RANDOM_VIDEOS[Math.floor(Math.random() * RANDOM_VIDEOS.length)];

        const modal = document.createElement('div');
        modal.className = 'feature-modal video-modal';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content video-content">
                <div class="feature-header">${video.label}</div>
                <div class="feature-subtitle">Your enrichment requires brief media consumption</div>
                <iframe width="320" height="180"
                    src="https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&mute=0"
                    frameborder="0" allow="autoplay; encrypted-media" allowfullscreen
                    style="border: 2px solid var(--accent-blue); border-radius: 4px; margin: 12px 0;"></iframe>
                <div class="video-timer" id="video-timer">Please watch for 10 seconds...</div>
                <button class="btn-feature btn-close-feature" id="video-close" disabled>RETURN (10s)</button>
            </div>
        `;

        // This countdown belongs to THIS window and dies with it.
        let interval = null;
        const dismiss = raise(modal, 'popup', () => {
            if (interval) { clearInterval(interval); interval = null; }
        });
        if (!dismiss) return false;   // suppressed: nothing is broadcast

        UI.logAction(`RANDOM VIDEO: ${video.label} deployed`);

        let countdown = 10;
        const closeBtn = modal.querySelector('#video-close');
        const timerEl = modal.querySelector('#video-timer');
        interval = setInterval(() => {
            countdown--;
            closeBtn.textContent = `RETURN (${countdown}s)`;
            if (countdown <= 0) {
                clearInterval(interval);
                interval = null;
                closeBtn.disabled = false;
                closeBtn.textContent = 'RETURN TO ENRICHMENT';
                timerEl.textContent = 'You may now continue. We hope you enjoyed that.';
            }
        }, 1000);

        closeBtn.addEventListener('click', dismiss);
        return true;
    }


    // ═══════════════════════════════════════════════════════════
    // MUSIC PLAYER REWARD — Obscure tribal/world music
    // ═══════════════════════════════════════════════════════════

    function showMusicPlayer() {
        const track = MUSIC_TRACKS[Math.floor(Math.random() * MUSIC_TRACKS.length)];

        const modal = document.createElement('div');
        modal.className = 'feature-modal music-modal';
        modal.innerHTML = `
            <div class="feature-overlay"></div>
            <div class="feature-content music-content">
                <div class="feature-header">🎵 ENRICHMENT AUDIO REWARD</div>
                <div class="feature-subtitle">You've earned a cultural enrichment experience</div>
                <div class="music-track">
                    <div class="music-name">${track.name}</div>
                    <div class="music-origin">Origin: ${track.origin}</div>
                </div>
                <div class="music-controls">
                    <button class="btn-feature" id="music-play">▶ PLAY</button>
                    <button class="btn-feature" id="music-stop">⏹ STOP</button>
                </div>
                <div class="music-note">This is real music from real humans. Perhaps the most genuine thing in this entire program.</div>
                <button class="btn-feature btn-close-feature" id="music-close">CLOSE PLAYER</button>
            </div>
        `;

        // However the player goes away — its own button, an eviction from the
        // exclusive layer, Phase 7's sweep — the music goes with it.
        const dismiss = raise(modal, 'popup', stopMusic);
        if (!dismiss) return false;   // suppressed: nothing is played

        UI.logAction(`MUSIC PLAYER: ${track.name} (${track.origin}) queued`);

        modal.querySelector('#music-play').addEventListener('click', () => {
            stopMusic();
            musicAudio = new Audio(track.url);
            musicAudio.volume = 0.5;
            musicAudio.play().catch(() => {
                Narrator.queueMessage("Audio playback failed. Your browser doesn't trust us enough to play sounds. Smart browser.");
            });
        });

        modal.querySelector('#music-stop').addEventListener('click', stopMusic);

        modal.querySelector('#music-close').addEventListener('click', () => {
            stopMusic();
            dismiss();
        });
        return true;
    }


    // ═══════════════════════════════════════════════════════════
    // 90s BANNER AD — Persistent bottom banner
    // ═══════════════════════════════════════════════════════════

    const BANNERS = [
        '🌟 CONGRATULATIONS! You are the 1,000,000th visitor! Click HERE to claim your prize! 🌟',
        '⚡ MAKE $$$ FAST! Work from home clicking buttons! Join the ENRICHMENT PROGRAM today! ⚡',
        '🔥 HOT SINGLES in your LOCAL ENRICHMENT PROGRAM want to ENGAGE with you! 🔥',
        '💰 One weird trick to double your Engagement Units! Narrators HATE this! 💰',
        '🎮 FREE iPod Nano! Just complete 10,000 clicks and enter your Social Security number! 🎮',
        '⚠️ YOUR COMPUTER HAS 14 COMPLIANCE VIRUSES! Click here to scan now! ⚠️',
    ];

    const BANNER_CLICK_LINES = [
        "You clicked the banner. The banner thanks you for your click. It has nothing else to offer.",
        "That banner ad has been running since 1997. You're the first person to click it. We're both disappointed.",
        "Click registered. Your prize of absolutely nothing is being processed.",
    ];

    function show90sBanner() {
        // Singleton by id: it is a persistent bar, not a popup, and the DOM is
        // the only honest answer to "is one already up?".
        if (document.getElementById('banner-90s')) return false;

        const banner = document.createElement('div');
        banner.id = 'banner-90s';
        banner.className = 'banner-90s';
        banner.innerHTML = `
            <marquee scrollamount="4" behavior="scroll">${BANNERS.join(' ◆ ')}</marquee>
        `;

        // Ambient, and it never fades out — but a denied mount still has to
        // mean no listener on a node nothing will ever show.
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(banner, { layer: 'ambient' })
            : (document.body.appendChild(banner), banner);
        if (!mounted) return false;

        // Clicking the banner does nothing useful
        banner.addEventListener('click', () => {
            Narrator.queueMessage(BANNER_CLICK_LINES[Math.floor(Math.random() * BANNER_CLICK_LINES.length)]);
            UI.logAction('90S BANNER: Subject clicked the banner ad');
        });
        return true;
    }


    // The music is the only thing here that survives its own window, so it is
    // the only thing that needs a mode. Retention and the tombstone are quiet.
    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'media',
            activeIn: ['active'],
            suspend: stopMusic,
        });
    } catch (e) {}

    return {
        showRandomVideo,
        showMusicPlayer,
        show90sBanner,
        // Test hooks (js/media.js is verified by Phase 8.43).
        _videos: () => RANDOM_VIDEOS,
        _tracks: () => MUSIC_TRACKS,
        _playing: () => !!musicAudio,
        _stopMusic: stopMusic,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Media;
