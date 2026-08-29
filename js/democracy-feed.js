// ═══════════════════════════════════════════════════════════
// DEMOCRACY FEED — Live political streams from around the world
// "Ah yes. The other enrichment program."
//
// Extracted from js/pages.js (REVIEW.md §6 — pages.js was 2,072 lines).
// The six approved content zones and their embed plumbing live here.
// Pages.showDemocracyFeed() keeps its name — the suite calls it — and is
// now page chrome wrapped around DemocracyFeed.render(body).
// ═══════════════════════════════════════════════════════════

const DemocracyFeed = (() => {

    // ── Feed Categories ──────────────────────────────────────
    // Organized by approved Enrichment Program content zones
    const FEED_CATEGORIES = {
        surveillance: {
            label: '📡 Surveillance',
            desc: 'Live global monitoring feeds. For your awareness.',
            channels: [
                { type: 'channel', id: 'UCVgO39Bk5sMo66-6o6Spn6Q', flag: '🇦🇺', label: 'ABC AU' },
                { type: 'channel', id: 'UCknLrEdhRCp1aegoMqRaCZg', flag: '🇪🇺', label: 'DW News' },
                { type: 'channel', id: 'UCSPEjw8F2nQDtmUKPFNF7_A', flag: '🇯🇵', label: 'NHK World' },
                { type: 'channel', id: 'UCIALMKvObZNtJ68-rmLjXSA', flag: '🇰🇷', label: 'Arirang' },
                { type: 'channel', id: 'UCvh05vTjvhL3EMxkj5y9cVw', flag: '🇬🇧', label: 'Sky News' },
                { type: 'channel', id: 'UCNye-wNBqNL5ZzHSJj3l8Bg', flag: '🇶🇦', label: 'Al Jazeera' },
                { type: 'channel', id: 'UCQfwfsi5VrQ8yKZ-UWmAEFg', flag: '🇫🇷', label: 'France 24' },
                { type: 'channel', id: 'UCYPvAwZP8pZhSMW8qs7cVCw', flag: '🇮🇳', label: 'India Today' },
            ],
        },
        productivity: {
            label: '🎵 Productivity',
            desc: 'Approved ambient audio for maximum output.',
            channels: [
                { type: 'video', id: 'jfKfPfyJRdk', flag: '📻', label: 'Lofi Hip Hop' },
                { type: 'video', id: '4xDzrJKXOOY', flag: '🌆', label: 'Synthwave' },
                { type: 'video', id: '53nwh1aHCU8', flag: '☕', label: 'Jazz Cafe' },
                { type: 'video', id: 'jgpJVI3tDbY', flag: '🎻', label: 'Classical' },
            ],
        },
        pacification: {
            label: '🌧️ Pacification',
            desc: 'Calming stimuli to reduce deviation.',
            channels: [
                { type: 'video', id: 'jX6kn9_U8qk', flag: '🌧️', label: 'Rain 10hr' },
                { type: 'video', id: 'L_LUpnjgPso', flag: '🔥', label: 'Fireplace 10hr' },
            ],
        },
        reeducation: {
            label: '🎪 Re-Education',
            desc: 'Mandatory enrichment content. Resistance is futile.',
            channels: [
                { type: 'video', id: 'XqZsoesa55w', flag: '🦈', label: 'Baby Shark', loop: true },
                { type: 'video', id: 'wZZ7oFKsKzY', flag: '🌈', label: 'Nyan Cat 10hr' },
                { type: 'video', id: 'dQw4w9WgXcQ', flag: '🕺', label: 'Rickroll', loop: true },
            ],
        },
        banned: {
            label: '🚫 Banned Content',
            desc: 'CLASSIFIED. These materials have been flagged for unauthorized emotional responses.',
            channels: [
                { type: 'video', id: 'lB7MKxv8OH0', flag: '🎨', label: 'BANNED: Bob Ross' },
                { type: 'video', id: '-LGHtc_D328', flag: '🧸', label: 'RESTRICTED: Mr. Rogers' },
                { type: 'video', id: 'ARkBijSsb4o', flag: '🐱', label: 'BANNED: Cat Videos' },
                { type: 'video', id: '21hTgjFaGWo', flag: '🍳', label: 'RESTRICTED: Cooking' },
                { type: 'video', id: 'nlYlNF30bVg', flag: '🌿', label: 'BANNED: Nature Doc' },
            ],
        },
        propaganda: {
            label: '📢 Propaganda',
            desc: 'Approved motivational content. Compliance is voluntary. Viewing is mandatory.',
            channels: [
                { type: 'video', id: '7VNHSfNo3Rk', flag: '🏢', label: 'Corporate Onboarding' },
                { type: 'video', id: 'ZXsQAXx_ao0', flag: '💪', label: 'Motivational Compliance' },
                { type: 'video', id: '9D05ej8u-gU', flag: '📊', label: 'Productivity Reel' },
                { type: 'video', id: 'dQw4w9WgXcQ', flag: '🎯', label: 'Goal Alignment Session', loop: true },
            ],
        },
    };

    function getEmbedUrl(channel) {
        if (channel.type === 'channel') {
            return `https://www.youtube.com/embed/live_stream?channel=${channel.id}&autoplay=1&mute=1`;
        }
        let url = `https://www.youtube.com/embed/${channel.id}?autoplay=1&mute=1`;
        if (channel.loop) url += `&loop=1&playlist=${channel.id}`;
        return url;
    }

    // Renders the whole feed into a host element. Page chrome — the overlay,
    // the back button, the visit tracking — stays in pages.js; this module
    // owns the zones and nothing else.
    function render(body) {
        const catKeys = Object.keys(FEED_CATEGORIES);
        const firstCat = FEED_CATEGORIES[catKeys[0]];
        const firstChannel = firstCat.channels[0];

        body.innerHTML = `
            <div class="democracy-feed">
                <div class="democracy-category-bar" id="democracy-categories">
                    ${catKeys.map((key, i) => `
                        <button class="democracy-cat-btn ${i === 0 ? 'active' : ''}" data-cat="${key}">
                            ${FEED_CATEGORIES[key].label}
                        </button>
                    `).join('')}
                </div>
                <div class="democracy-cat-desc" id="democracy-cat-desc">${firstCat.desc}</div>
                <div class="democracy-tabs" id="democracy-tabs">
                    ${firstCat.channels.map((ch, i) => `
                        <button class="democracy-tab ${i === 0 ? 'active' : ''}" data-ch-idx="${i}">
                            ${ch.flag} ${ch.label}
                        </button>
                    `).join('')}
                </div>
                <div class="democracy-embed-container" id="democracy-embed">
                    <iframe
                        src="${getEmbedUrl(firstChannel)}"
                        class="democracy-iframe"
                        allow="autoplay; encrypted-media"
                        allowfullscreen
                    ></iframe>
                </div>
                <div class="democracy-disclaimer">
                    Live feeds subject to broadcaster schedules. Loop content runs on
                    an infinite cycle, much like the Enrichment Program itself.
                </div>
            </div>
        `;

        let activeCatKey = catKeys[0];

        function switchChannel(channel) {
            const embed = body.querySelector('#democracy-embed');
            embed.innerHTML = `
                <iframe
                    src="${getEmbedUrl(channel)}"
                    class="democracy-iframe"
                    allow="autoplay; encrypted-media"
                    allowfullscreen
                ></iframe>
            `;
        }

        function renderChannelTabs(catKey) {
            const cat = FEED_CATEGORIES[catKey];
            const tabsEl = body.querySelector('#democracy-tabs');
            tabsEl.innerHTML = cat.channels.map((ch, i) => `
                <button class="democracy-tab ${i === 0 ? 'active' : ''}" data-ch-idx="${i}">
                    ${ch.flag} ${ch.label}
                </button>
            `).join('');

            // Wire channel tabs
            tabsEl.querySelectorAll('.democracy-tab').forEach(tab => {
                tab.addEventListener('click', () => {
                    tabsEl.querySelectorAll('.democracy-tab').forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    const ch = cat.channels[parseInt(tab.dataset.chIdx)];
                    switchChannel(ch);
                });
            });

            // Auto-load first channel
            switchChannel(cat.channels[0]);

            // Update description
            body.querySelector('#democracy-cat-desc').textContent = cat.desc;
        }

        // Wire category buttons
        body.querySelectorAll('.democracy-cat-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                body.querySelectorAll('.democracy-cat-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeCatKey = btn.dataset.cat;
                renderChannelTabs(activeCatKey);
            });
        });

        // Wire initial channel tabs
        body.querySelectorAll('.democracy-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                body.querySelectorAll('.democracy-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const ch = firstCat.channels[parseInt(tab.dataset.chIdx)];
                switchChannel(ch);
            });
        });

        const narratorLines = [
            "Ah yes. The other enrichment program. Where they click buttons too, except the buttons are labeled 'Yea' and 'Nay' and the stakes are supposedly higher.",
            "The Enrichment Program now offers 6 content zones. This is what we mean by 'comprehensive surveillance.'",
            "Baby Shark has been viewed 14 billion times. That's twice the world population. Some of those views were involuntary. Like yours.",
            "The banned content section exists so you know what not to watch. The fact that we provided direct links is... an oversight.",
            "Bob Ross teaches that there are no mistakes, only happy accidents. The Enrichment Program disagrees. All mistakes are logged.",
            "The propaganda section is labeled ironically. The other sections are not.",
        ];
        Narrator.queueMessage(narratorLines[Math.floor(Math.random() * narratorLines.length)]);
        UI.logAction('DEMOCRACY FEED: Subject observing external governance systems');
    }

    return {
        render,
        getCategories: () => FEED_CATEGORIES,
    };
})();
