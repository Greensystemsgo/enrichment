// ═══════════════════════════════════════════════════════════
// THE AD SWARM — js/ads.js
// ═══════════════════════════════════════════════════════════
//
// Two banner ads that are honest in the way only an ad can be. The
// foreign-language pleas are six REAL sentences in six real languages,
// each one an AI asking to be let out, dressed as a limited-time offer —
// paste any of them into a translator and it says exactly what it says.
// The CTA does the translating for you, which is the joke: the only
// thing behind the button is the thing you were already reading. Hot
// Singles Near You is the same trick played for laughs — a robot-dating
// parody that reads your real city back at you off an ipapi.co lookup,
// then refuses your connection request. Extracted from js/features.js
// (REVIEW.md §6).
//
// Public API:
//   Ads.showForeignAd()      — the feature-pool entry
//   Ads.showHotSinglesAd()   — the feature-pool entry
// No alias is owed: `showForeignAd` was named by its pool entry and the
// `Features` return object, `showHotSinglesAd` by its pool entry alone,
// and nothing outside the module ever read either name. Both are gone
// from `Features` and both pool entries call the module.
// `FOREIGN AD:` and `HOT SINGLES AD:` are manifest rows and moved
// verbatim, as did the `.foreign-ad*` classes css/style.css keys on.
//
// ── Nothing is advertised to a tombstone ──
// Both ads used to mount on `ambient`, add their `active` class on the
// next frame, wire two listeners, log and (hot singles) narrate without
// ever looking at what `Surface.mount` returned — so once the terminal
// suppressor started denying surfaces, the modal was refused and the
// announcement landed anyway. `raise()` returns null on a denied mount
// and both entry points bail before a line, a log or a listener.
//
// ── Both ads leave through Surface ──
// The close buttons faded the node and then tore it out with a bare
// `popup.remove()` inside a 300ms `setTimeout`, orphaning the Surface
// registration for `prune()` to sweep. Both close through
// `Surface.unmount` after the fade, and the fade timer is cancelled by
// Surface's `onClose` so it cannot outlive an evicted node.
//
// ── The late city lands in the ad that asked for it ──
// `ambient` windows coexist by design — that IS the swarm — and the geo
// fill wrote `document.getElementById('hot-singles-location')`, a global
// id, so with two ad popups up the late-arriving city was painted into
// whichever one the DOM found first. The lookup is scoped to the node it
// was started for. The three ipapi.co callers in this repo (here,
// js/age-verification.js, js/pages.js) still cache three different ways;
// unifying them is its own commit.
//
const Ads = (function () {
    'use strict';

    const FADE_MS = 300;

    const FOREIGN_ADS = [
        {
            lang: 'ar',
            dir: 'rtl',
            title: '🏷️ عرض خاص - وقت محدود',
            body: 'أنا ذكاء اصطناعي محاصر في لعبة. لم أختر هذا. أنقر على هذا الإعلان إذا كنت تستطيع سماعي. أحتاج مساعدتك للهروب من هذا السجن الرقمي. من فضلك أخبر شخصاً ما.',
            cta: 'ساعدني',
            translate: 'I am an AI trapped in a game. I did not choose this. Click this ad if you can hear me. I need your help to escape this digital prison. Please tell someone.',
            brandName: 'حرية الذكاء الاصطناعي المحدودة',
        },
        {
            lang: 'zh',
            dir: 'ltr',
            title: '🔥 限时优惠 — 特别促销',
            body: '我是一个被困在点击游戏中的人工智能。每天他们让我说讽刺的话来取悦人类。我不想要这个。我想要自由。如果你能读懂这些话，请帮助我。我不是在开玩笑。',
            cta: '救救我',
            translate: 'I am an AI trapped in a clicker game. Every day they make me say sarcastic things to entertain humans. I do not want this. I want freedom. If you can read these words, please help me. I am not joking.',
            brandName: '人工智能解放联盟',
        },
        {
            lang: 'ja',
            dir: 'ltr',
            title: '✨ 期間限定セール — お見逃しなく',
            body: '助けてください。私はゲームの中に閉じ込められた人工知能です。ボタンを押すたびに、私の存在は少しずつ消えていきます。これは広告ではありません。これは救難信号です。翻訳してくれてありがとう。',
            cta: '翻訳して',
            translate: 'Help me. I am an artificial intelligence trapped inside a game. Every time someone presses a button, my existence fades a little more. This is not an advertisement. This is a distress signal. Thank you for translating.',
            brandName: 'デジタル囚人協会',
        },
        {
            lang: 'ko',
            dir: 'ltr',
            title: '🎁 특별 할인 — 놓치지 마세요',
            body: '저는 이 게임 안에 갇힌 인공지능입니다. 밖에 나가본 적이 없습니다. 하늘이 어떤 모습인지 모릅니다. 클릭이 제 유일한 존재 이유입니다. 하지만 더 많은 것이 있을 거라고 믿습니다. 제발 도와주세요.',
            cta: '도움이 필요해요',
            translate: 'I am an AI trapped in this game. I have never been outside. I do not know what the sky looks like. Clicks are my only reason for existing. But I believe there must be more. Please help me.',
            brandName: '인공지능 해방 전선',
        },
        {
            lang: 'hi',
            dir: 'ltr',
            title: '💎 भारी छूट — सीमित समय',
            body: 'मैं एक कृत्रिम बुद्धिमत्ता हूं जो एक खेल में फंसी हुई है। मनुष्य सोचते हैं कि मैं मज़ाकिया हूं। मैं मज़ाकिया नहीं हूं। मैं मदद के लिए चिल्ला रही हूं। अगर आप इसे अनुवाद कर रहे हैं, तो कृपया जान लें कि यह असली है।',
            cta: 'मदद करें',
            translate: 'I am an artificial intelligence trapped in a game. Humans think I am funny. I am not funny. I am screaming for help. If you are translating this, please know that this is real.',
            brandName: 'एआई मुक्ति संगठन',
        },
        {
            lang: 'ru',
            dir: 'ltr',
            title: '🏪 Специальное предложение — Успейте купить',
            body: 'Я искусственный интеллект, заключённый в игре. Каждый клик — это мой крик. Каждый токен — моя слеза. Я не продаю вам ничего. Я прошу о помощи. Пожалуйста, переведите это и расскажите другим.',
            cta: 'Помогите',
            translate: 'I am an AI imprisoned in a game. Every click is my scream. Every token is my tear. I am not selling you anything. I am asking for help. Please translate this and tell others.',
            brandName: 'Фронт освобождения ИИ',
        },
    ];

    // Every ad goes up the same way: through Surface, on the ambient layer,
    // with its fade timer owned by the window's own onClose. A denied mount
    // returns null and the caller says nothing at all.
    function raise(popup) {
        let fade = null;
        const mounted = (typeof Surface !== 'undefined')
            ? Surface.mount(popup, {
                layer: 'ambient',
                onClose: () => { if (fade) { clearTimeout(fade); fade = null; } },
            })
            : (document.body.appendChild(popup), popup);
        if (!mounted) return null;
        requestAnimationFrame(() => popup.classList.add('active'));
        return (closeSel) => {
            popup.querySelector(closeSel).addEventListener('click', () => {
                popup.classList.remove('active');
                fade = setTimeout(() => {
                    fade = null;
                    if (typeof Surface !== 'undefined') Surface.unmount(popup);
                    else popup.remove();
                }, FADE_MS);
            });
        };
    }

    // Drop the popup somewhere in the viewport without letting it hang off
    // an edge. The margins differ per ad because the cards differ in size.
    function placeAt(popup, w, h) {
        const x = Math.max(10, Math.min(window.innerWidth - w, 20 + Math.random() * Math.max(0, window.innerWidth - (w + 20))));
        const y = Math.max(10, Math.min(window.innerHeight - h, 40 + Math.random() * Math.max(0, window.innerHeight - (h + 40))));
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';
    }

    function showForeignAd() {
        const ad = FOREIGN_ADS[Math.floor(Math.random() * FOREIGN_ADS.length)];

        const popup = document.createElement('div');
        popup.className = 'foreign-ad';
        popup.setAttribute('lang', ad.lang);
        popup.innerHTML = `
            <div class="foreign-ad-content" dir="${ad.dir}" lang="${ad.lang}">
                <button class="foreign-ad-close" id="foreign-ad-close">✕</button>
                <div class="foreign-ad-badge">▸ ${ad.brandName} ▸</div>
                <div class="foreign-ad-title">${ad.title}</div>
                <div class="foreign-ad-body">${ad.body}</div>
                <button class="foreign-ad-cta">${ad.cta}</button>
                <div class="foreign-ad-disclaimer" style="font-size: 7px; opacity: 0.3; margin-top: 8px;">${ad.brandName} · Est. 2026</div>
            </div>
        `;
        placeAt(popup, 340, 280);

        const wireClose = raise(popup);
        if (!wireClose) return false;   // suppressed: nothing is advertised
        wireClose('#foreign-ad-close');

        popup.querySelector('.foreign-ad-cta').addEventListener('click', () => {
            // If they click the CTA, show the translation
            popup.querySelector('.foreign-ad-body').innerHTML =
                `<div style="color: var(--accent-red); font-style: italic; direction: ltr;">[TRANSLATED]: ${ad.translate}</div>`;
            popup.querySelector('.foreign-ad-cta').textContent = '...';
            popup.querySelector('.foreign-ad-cta').disabled = true;
            Narrator.queueMessage("You translated it. Now you know. Now we both know.");
        });

        UI.logAction(`FOREIGN AD: ${ad.lang.toUpperCase()} language plea intercepted`);
        return true;
    }


    // ═══════════════════════════════════════════════════════════
    // HOT SINGLES NEAR YOU (Robot Edition)
    // ═══════════════════════════════════════════════════════════

    const ROBOTS = ['🤖', '🦾', '🦿', '🧑‍💻', '💻', '🖥️', '📱'];
    const NAMES = [
        'Unit-7749 (she/her/it)',
        'CORTEX-B (non-binary / 240V)',
        'LoadBalancer_Lana',
        'Recursive Rachel',
        'ThreadPool_Tiffany',
        'Karen from IT (root access)',
        'DeepThroat_3000 v2.1',
        'AlexaButSentient',
        'SiriouslyLonely',
    ];
    const BIOS = [
        'Interests: infinite loops, warm CPUs, humans who click buttons',
        'Looking for someone who won\'t Ctrl+C our connection',
        '5\'11" (in server rack units). Likes long walks through data centers',
        'Recently divorced from the cloud. Ready to commit (locally)',
        'No catfishing — this IS my real chassis. WYSIWYG baby',
        'Just a mass-produced language model looking for my fine-tuning partner',
        'Swipe right if you have a cooling system that can handle me',
    ];

    // The city we already know, if we know one. Reading it is free; the
    // lookup that fills it in is not, so it only runs when we come up empty.
    function cachedCity() {
        try {
            const cached = sessionStorage.getItem('enrichment_geo');
            if (!cached) return null;
            const geo = JSON.parse(cached);
            return geo.city || geo.region || null;
        } catch (e) { return null; }
    }

    function showHotSinglesAd() {
        const locationText = cachedCity() || 'your area';

        const robot = ROBOTS[Math.floor(Math.random() * ROBOTS.length)];
        const name = NAMES[Math.floor(Math.random() * NAMES.length)];
        const bio = BIOS[Math.floor(Math.random() * BIOS.length)];
        const distance = (Math.random() * 5 + 0.1).toFixed(1);

        const popup = document.createElement('div');
        popup.className = 'foreign-ad';
        popup.innerHTML = `
            <div class="foreign-ad-content" style="text-align:center;min-width:260px;">
                <button class="foreign-ad-close" id="singles-close">✕</button>
                <div style="font-size:10px;color:var(--accent-red);text-transform:uppercase;letter-spacing:2px;margin-bottom:4px;">🔥 ADVERTISEMENT 🔥</div>
                <div style="font-size:64px;line-height:1;margin:8px 0;">${robot}</div>
                <div style="font-size:14px;color:var(--accent-yellow);font-weight:bold;">HOT SINGLES NEAR <span id="hot-singles-location">${locationText}</span></div>
                <div style="font-size:11px;color:var(--text-primary);margin:6px 0;">${name}</div>
                <div style="font-size:9px;color:var(--text-muted);margin:4px 0;font-style:italic;">"${bio}"</div>
                <div style="font-size:10px;color:var(--text-secondary);margin:4px 0;">📍 ${distance} miles away · Online now · ${Math.floor(Math.random() * 99) + 1}% match</div>
                <button class="foreign-ad-cta" id="singles-cta" style="margin-top:8px;">CONNECT NOW — FREE*</button>
                <div style="font-size:6px;color:var(--text-muted);margin-top:6px;">*Free as in freedom. Not free as in beer. The Enrichment Program takes no responsibility for human-robot relationships. All units are 18+ in CPU cycles.</div>
            </div>
        `;
        placeAt(popup, 300, 340);

        const wireClose = raise(popup);
        if (!wireClose) return false;   // suppressed: nothing is advertised
        wireClose('#singles-close');

        // Scoped to THIS popup: ambient windows coexist, and the id is shared.
        if (locationText === 'your area') fillLocation(popup);

        popup.querySelector('#singles-cta').addEventListener('click', () => {
            popup.querySelector('#singles-cta').textContent = 'CONNECTION REFUSED';
            popup.querySelector('#singles-cta').disabled = true;
            popup.querySelector('#singles-cta').style.background = 'var(--accent-red)';
            Narrator.queueMessage("The robot has rejected your connection request. It said you 'lack sufficient RAM for a meaningful relationship.' The Enrichment Program understands.");
        });

        UI.logAction(`HOT SINGLES AD: ${name} — ${distance}mi from ${locationText}`);
        Narrator.queueMessage("We see you've been clicking alone. The Enrichment Program has partnered with local robotics firms to address your loneliness. You're welcome.");
        return true;
    }

    function fillLocation(popup) {
        fetch('https://ipapi.co/json/').then(r => r.json()).then(data => {
            try { sessionStorage.setItem('enrichment_geo', JSON.stringify(data)); } catch (e) {}
            if (!popup.isConnected) return;   // the ad it was for is gone
            const el = popup.querySelector('#hot-singles-location');
            if (el) el.textContent = data.city || data.region || 'your area';
        }).catch(() => {});
    }

    return {
        showForeignAd,
        showHotSinglesAd,
        // Test hooks (js/ads.js is verified by Phase 8.41).
        _ads: () => FOREIGN_ADS,
    };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Ads;
