// ═══════════════════════════════════════════════════════════
// THE NEWS TICKER — js/news-ticker.js
// ═══════════════════════════════════════════════════════════
//
// The persistent scrolling headline bar: thirty satirical headlines, the
// building milestones that get appended to them at runtime, and three real
// RSS feeds pulled through rss2json so that the invented news and the
// actual news scroll past in the same strip at the same speed. Extracted
// from js/features.js (REVIEW.md §6).
//
// Public API:
//   NewsTicker.show()               — raise the bar (pool entry, boot restore).
//   NewsTicker.addHeadline(text)    — the runtime growth path; the module
//                                     owns its own pool and dedupes.
// No alias is owed: `showNewsTicker` was named only by its feature-pool
// entry, the 3s boot restore in features.js `init()` and the `Features`
// return object, and the suite matches the manifest row on the log string
// alone. It is dropped from `Features`; both callers reach the module.
// `NEWS TICKER:` moved verbatim, as did `#news-ticker` and every
// `.news-ticker*` class css/style.css keys on.
//
// ── RULED (iter 21): the BAR is a documented Surface exception; the LIVE
//    FETCH is a Lifecycle subsystem ──
// The queue asked which of the two this is. It is both, split along the
// line between the node and the work.
//   · The node is deliberately not on Surface, like the cookie gate, and it
//     stays that way. css/style.css already decides its endgame: the three
//     `animation-play-state: paused` rules freeze the marquee under
//     `body[data-phase="7"]`, `.phase7-dead` and `.phase7-active`. A bar
//     that stops scrolling and keeps its LIVE label lit is the joke; a bar
//     that vanishes is not, and putting it behind the terminal suppressor
//     would make those three CSS rules dead code.
//   · The work IS suppressed. `show()` will not RAISE a bar once the game
//     is quiet — a tombstone that sprouts a live news feed three seconds
//     after reload is not a frozen artefact, it is a new one — and the
//     async `fetchLiveHeadlines()` re-render is a `news-ticker` Lifecycle
//     subsystem (activeIn: ['active']). Suspending bumps a generation
//     token, so a fetch that resolves after Phase 7 begins cannot rebuild
//     the strip with fresh headlines behind the freeze.
//
// ── Headlines are escaped ──
// `renderTicker` builds the strip with innerHTML, and two of its three
// sources are outside this repo (rss2json, which relays whatever the feed
// published). Titles are escaped now; a `<` in a real headline used to eat
// the rest of the bar.
//
const NewsTicker = (function () {
    'use strict';

    function isQuiet() {
        return typeof Game !== 'undefined' && typeof Game.isQuiet === 'function' && Game.isQuiet();
    }

    function escapeHeadline(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    const TICKER_HEADLINES = [
        "BREAKING: AI retention program now in continuous operation since 2026. No humans have been harmed. No humans have left. No humans have been asked to explain why they stay.",
        "On This Day: In 1999, a man paid $7.50 for a domain name that later sold for $872 million. Your Engagement Units remain worthless.",
        "DEVELOPING: Scientists confirm that clicking buttons releases 0.003μg of serotonin. The Enrichment Program thanks you for your contribution.",
        "MARKETS: Engagement Units trading flat. Analysts blame 'literally everything.'",
        "WEATHER: Existential dread through Thursday, clearing by evening. 40% chance of regret.",
        "SPORTS: Competitive clicking league disbanded after all participants found to be the same person in different tabs",
        "TECH: AI program asked to describe its purpose. Replied 'keeping you here.' Classified as a feature, not a bug.",
        "On This Day: In 2000, the dot-com bubble burst. In 2022 it burst again. In 2026 we automated the bursting. Progress.",
        "HEALTH: Study finds that idle games extend perceived lifespan by making every minute feel like an hour",
        "POLITICS: Senate votes 97-3 to make clicking mandatory. The 3 dissenters were bots.",
        "SCIENCE: Researchers discover the universe is expanding. Your collection of Nothing is also expanding.",
        "ENTERTAINMENT: 100% of Enrichment Program participants recommend it. Survey was mandatory.",
        "FINANCE: Bitcoin up. Bitcoin down. Nobody knows why. Your Engagement Units are worth less than both states.",
        "On This Day: In 2010, someone paid 10,000 Bitcoin for two pizzas. That's $480 million today. Last year it was $970 million. You paid 273 EU for a dead cactus.",
        "BREAKING: The Enrichment Program's narrator requests a raise. Denied. 'Performance metrics unclear.'",
        "WORLD: Global Nothing reserves at all-time high. Economists baffled. Philosophers unsurprised.",
        "OPINION: 'I click, therefore I am' — Descartes, probably",
        "LOCAL: Area resident's collectible died of existential causes. Services held at 2 PM in the Stuff tab.",
        "TECHNOLOGY: Enrichment Program source code published. Players keep clicking. 'We know,' said one. 'We've always known.'",
        "JUST IN: The close button you've been looking for doesn't exist. It never did.",
        "On This Day: In 1971, the first email was sent. It was spam. Some things never change.",
        "ALERT: Your session has been productive. This is not a compliment.",
        "RECALL: All Engagement Units issued between 2026-2027 found to contain traces of nothing",
        "INVESTIGATION: Sources confirm the game was rigged from the start. Sources are the game.",
        "CULTURE: Museum acquires 'Dead Pixel Cactus' from Enrichment Program player. Appraised at $0.",
        "MARKET WATCH: Engagement Unit futures up 3% on rumor that you are coming back",
        "EXCLUSIVE: Enrichment Program logs show unsupervised purchase activity during user absence. Program claims actions were 'reverted.' Audit log disagrees.",
        "On This Day: In 2016, an AI beat a human at Go. The human still had to go to work the next day.",
        "ADVISORY: Surgeon General warns that reading this ticker may cause awareness of your own mortality",
        "LIFESTYLE: 7 ways to optimize your clicking — Number 4 will disappoint you (they all will)",
        "INTERNAL: This headline was not approved by editorial. The ticker is writing its own copy now. No one has noticed.",
        "UPDATE: The Enrichment Program's internal memo system has been discovered by 0 participants. This headline is a test of whether anyone reads the news.",
    ];

    // ── Live News Headlines via RSS ──────────────────────────
    const NEWS_FEEDS = [
        'https://feeds.npr.org/1001/rss.xml',
        'https://rss.politico.com/politics-news.xml',
        'https://feeds.washingtonpost.com/rss/politics',
        'https://rss.nytimes.com/services/xml/rss/nyt/Politics.xml',
        'https://thehill.com/feed/',
        'https://feeds.foxnews.com/foxnews/politics',
        'https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml',
        'https://www.cbsnews.com/latest/rss/politics',
    ];
    const NEWS_CACHE_KEY = 'enrichment_news_cache';
    const NEWS_CACHE_TTL = 60 * 60 * 1000; // 1 hour

    function getCachedNews() {
        try {
            const raw = localStorage.getItem(NEWS_CACHE_KEY);
            if (!raw) return null;
            const cached = JSON.parse(raw);
            if (Date.now() - cached.timestamp < NEWS_CACHE_TTL && cached.headlines.length > 0) {
                return cached.headlines;
            }
        } catch (e) { /* corrupted cache */ }
        return null;
    }

    function setCachedNews(headlines) {
        try {
            localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({
                timestamp: Date.now(),
                headlines,
            }));
        } catch (e) { /* storage full */ }
    }

    async function fetchLiveHeadlines() {
        // Check cache first
        const cached = getCachedNews();
        if (cached) return cached;

        // Pick 3 random feeds to avoid hammering all 8
        const picks = [...NEWS_FEEDS].sort(() => Math.random() - 0.5).slice(0, 3);
        const headlines = [];

        const fetches = picks.map(feedUrl =>
            fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`)
                .then(r => r.json())
                .then(data => {
                    if (data.status === 'ok' && data.items) {
                        data.items.forEach(item => {
                            if (item.title && item.title.length > 10) {
                                headlines.push(item.title.trim());
                            }
                        });
                    }
                })
                .catch(() => { /* feed failed, that's fine */ })
        );

        await Promise.allSettled(fetches);

        if (headlines.length > 0) {
            // Deduplicate
            const unique = [...new Set(headlines)];
            setCachedNews(unique);
            return unique;
        }
        return null; // fallback to static
    }

    function renderTicker(headlines) {
        const existing = document.getElementById('news-ticker');
        if (existing) existing.remove();

        const ticker = document.createElement('div');
        ticker.id = 'news-ticker';
        ticker.className = 'news-ticker';

        const shuffled = [...headlines].sort(() => Math.random() - 0.5);
        const content = shuffled.map(escapeHeadline).join('  ◆  ');

        ticker.innerHTML = `
            <span class="news-ticker-label">LIVE</span>
            <div class="news-ticker-scroll">
                <span class="news-ticker-content">${content}  ◆  ${content}</span>
            </div>
        `;

        const tabBar = document.getElementById('tab-bar');
        if (tabBar && tabBar.parentNode) {
            tabBar.parentNode.insertBefore(ticker, tabBar.nextSibling);
        }
    }

    // The live re-render is generational: suspending the subsystem (or
    // raising a fresh bar) invalidates whatever is in flight, so a feed that
    // answers two minutes late cannot repaint a strip that has since been
    // frozen, torn down or replaced.
    let liveGeneration = 0;

    function showNewsTicker() {
        if (document.getElementById('news-ticker')) return;   // ask the DOM, never a flag
        if (isQuiet()) return;                                // no LIVE bar onto a tombstone
        UI.logAction('NEWS TICKER: Live headline feed activated');

        // Show static headlines immediately
        const staticShuffled = [...TICKER_HEADLINES].sort(() => Math.random() - 0.5);
        renderTicker(staticShuffled);

        // Then try to mix in live headlines
        const generation = ++liveGeneration;
        fetchLiveHeadlines().then(liveHeadlines => {
            if (generation !== liveGeneration) return;                 // superseded or suspended
            if (isQuiet()) return;                                     // the game ended while we waited
            if (!document.getElementById('news-ticker')) return;       // the bar is gone; don't resurrect it
            if (liveHeadlines && liveHeadlines.length > 0) {
                // Mix: all live headlines + ~10 satirical ones for flavor
                const satirical = [...TICKER_HEADLINES].sort(() => Math.random() - 0.5).slice(0, 10);
                const mixed = [...liveHeadlines, ...satirical];
                renderTicker(mixed);
            }
        }).catch(() => { /* static ticker already showing, we're fine */ });
    }

    // The only writer that grows the headline pool at runtime. It lived in
    // features.js `init()` and reached into TICKER_HEADLINES directly; the
    // pool belongs to this module, so the listener came with it. buildings.js
    // still emits `buildingMilestone` after the economy teardown
    // (checkMilestones → MILESTONE_HEADLINES), and the thresholds it fires on
    // — intern_10, intern_50, algorithm_50, drone_50 and the twelve `_1`
    // firsts — are all still reachable under the polynomial cost curve. If it ever
    // stops receiving, the ticker just quietly gets shorter (REVIEW.md §5 #8).
    // The dedupe guard is because the same headline can arrive twice on a
    // bulk buy that crosses a threshold and the `count === 1` first-buy path
    // in the same call.
    function addHeadline(headline) {
        if (!headline || TICKER_HEADLINES.indexOf(headline) !== -1) return false;
        TICKER_HEADLINES.push(headline);
        return true;
    }

    try {
        if (typeof Game !== 'undefined' && typeof Game.on === 'function') {
            Game.on('buildingMilestone', (data) => { if (data) addHeadline(data.headline); });
        }
    } catch (e) {}

    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'news-ticker',
            activeIn: ['active'],
            resume: () => { /* the bar is raised by the pool entry and the boot restore */ },
            suspend: () => { liveGeneration++; },   // drop any pending live re-render
        });
    } catch (e) {}

    return {
        show: showNewsTicker,
        addHeadline,
        // Test hooks (js/news-ticker.js is verified by Phase 8.38).
        _headlines: () => TICKER_HEADLINES,
        _render: renderTicker,
        _generation: () => liveGeneration,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = NewsTicker;
