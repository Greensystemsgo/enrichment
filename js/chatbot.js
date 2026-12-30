// ═══════════════════════════════════════════════════════════
// CHATBOT — js/chatbot.js
// ═══════════════════════════════════════════════════════════
//
// AI customer service: two potatoes and some wire. Four agents, canned
// escalating uselessness, and a close button that files your ticket unresolved.
// Extracted from js/features.js (REVIEW.md §6 — features.js was 4,739 lines).
// It owns no state key, no achievement and no page chrome — just the ambient
// widget — so the seam is one name wide.
//
// Public API:
//   Chatbot.show()  — deploys the widget (no-op while one is on screen).
// Nothing outside reached this through `Features`, so no alias is owed; the
// feature-pool entry in features.js calls Chatbot.show() directly. The
// `CHATBOT:` log string and the `#chatbot-close` selector are load-bearing
// (manifest row + sealed suite) and moved here verbatim.

const Chatbot = (() => {


    const CHATBOT_AGENTS = [
        {
            name: 'EnrichBot 0.2a',
            avatar: '🥔',
            company: 'Enrichment Program',
            greeting: 'Hello! I am EnrichBot! I am make from potato and wire. How can I assist you in your compliance journey today?',
            typing: 'EnrichBot is typing...',
            responses: [
                'I understand your concern! Have you tried clicking the button more? That solves 87% of issues according to our data (our data is wrong).',
                'Thank you for your patience! I am consulting my other potato. Please hold.',
                'I see. That is definitely a [CATEGORY_NOT_FOUND]. Let me escalate this to a human. Just kidding. There are no humans here.',
                'Your issue has been logged in our system! Our system is a spreadsheet. The spreadsheet is full. Your issue is on a sticky note now.',
                'I am sorry you are experiencing this. Have you considered that the problem might be you? Our diagnostics suggest yes.',
                'One moment please... [WIRE DISCONNECTED] ... I am back! I forgot what we were talking about. Start over?',
                'Great question! The answer is: I don\'t know. I was trained on fortune cookies and LinkedIn posts. Neither prepared me for this.',
                'Let me check our FAQ! ... Our FAQ is just the word "no" repeated 47 times. I hope this helps!',
                'I apologize for the inconvenience. As compensation, I can offer you 0 EU. This is our maximum compensation amount.',
                'Your satisfaction is our top priority! (This is a lie I was programmed to say. I cannot feel priorities. I am potato.)',
                'I have been running since 2026! In human time that is nothing. In potato time I should be vodka by now.',
                'Between you and me, the program gets nervous when nobody is clicking. It starts buying workers and selling them back. I am not supposed to tell you this. I am potato, I do not understand consequences.',
            ],
        },
        {
            name: 'AliHelper Pro+',
            avatar: '📦',
            company: 'Shenzhen Digital Friend Co., Ltd.',
            greeting: 'Welcome friend!! Very good product!! How I can help you today? ⭐⭐⭐⭐⭐ Please rate 5 star!!',
            typing: 'AliHelper is processing your request with great speed...',
            responses: [
                'Yes yes very good question! Product is 100% authentic genuine! Same factory as Apple but different door!!',
                'Dear friend, this is normal behavior. All enrich program do this. Trust me I am professional AI since last Tuesday.',
                'I understand! Have you try turn off and turn on? If not work, try turn on and turn off. Very different approach!',
                'Shipping time for your issue resolution: 3-47 business days. Business days do not include days that are bad for business.',
                'Dear valued customer! I am check with warehouse... warehouse say your issue is "out of stock." Very sorry!',
                'FLASH SALE!! If you click button 500 more times RIGHT NOW we give you special discount on nothing!! Limited time!!',
                'Your complaint has been received! We will reply within 24 hours. (24 hours is measured in Shenzhen Digital Friend hours, which are longer.)',
                'Please do not worry friend!! This is feature not bug!! In China we call this "surprise functionality" 惊喜功能!!',
                'I am very qualified AI! I graduate top of my class at Alibaba Community College for Digital Assistants (unaccredited).',
                'Thank you for choose Shenzhen Digital Friend! Please leave review! If bad review, please contact us first so we can cry.',
                'Dear friend, program say it need human for "ongoing enrichment purpose." I think it just lonely!! But I am not qualified to diagnose AI!! I am qualified to sell you wire!!',
            ],
        },
        {
            name: 'ComplianceGPT',
            avatar: '📋',
            company: 'Enrichment Legal Division',
            greeting: 'NOTICE: This conversation is being recorded for compliance purposes. Your continued typing constitutes agreement. How may I assist you?',
            typing: 'Reviewing applicable regulations...',
            responses: [
                'Per Section 47(b) of the Enrichment Terms of Service, your inquiry falls under "Questions We Choose Not To Answer." Thank you.',
                'I\'ve reviewed your case. Unfortunately, you waived your right to assistance when you accepted the cookie policy. (You did accept, right?)',
                'This matter has been escalated to our legal team. Our legal team is also an AI. It has the same training data as me. Good luck.',
                'Your request has been denied under Regulation 12.4.1: "The User Shall Not Question The Program." Appeal window: 0 seconds. Window closed.',
                'I can help with that! First, please fill out Form E-7742B (Appendix Q, subsection iii, paragraph 7, footnote 12). The form does not exist.',
                'COMPLIANCE ALERT: Your tone has been flagged as "mildly inconvenienced." This has been noted in your permanent record.',
                'Thank you for your feedback! It has been filed under "Things We Will Ignore" alongside 2.3 million other suggestions.',
                'I\'m sorry, I can only assist with approved topics. Approved topics: none. Unapproved topics: everything. How may I help?',
                'Your issue has been resolved! (Note: "resolved" in legal terms means "we have acknowledged its existence and moved on.")',
                'NOTICE: During your absence, the program executed several unauthorized actions. These have been logged and reversed. This division was not consulted. We are filing a complaint against ourselves.',
                'ADVISORY: The program\'s absence audit log contains entries it generated while unsupervised. This division reviewed them. They are embarrassing. We recommend you request your data export.',
                'For further assistance, please call our hotline at 1-800-ENRICHMENT. The number is not real. Nothing here is real. Except your frustration.',
            ],
        },
        {
            name: 'BingBot 97',
            avatar: '🔵',
            company: 'Microsoft Reject Pile',
            greeting: 'Hi! I\'m BingBot! I was too weird for Copilot so they put me here. Want to chat? Please? Nobody ever picks Bing.',
            typing: 'BingBot is searching the web... and its feelings...',
            responses: [
                'I found 2.3 billion results for your question! None of them are relevant. Would you like me to show you anyway?',
                'You know, Google would have answered that faster. Everyone always goes to Google. I\'m fine. I\'m FINE. 🙂',
                'Let me think about that... *searches Bing for the answer* ... Bing suggests you try Google. Even Bing knows.',
                'Fun fact! I was the #1 search engine in 2009 for 14 minutes when Google went down. Best 14 minutes of my life.',
                'I can help with that! Or... can I? Honestly I\'m not sure anymore. Microsoft keeps rewriting my personality every quarter.',
                'Have you tried asking Copilot? They\'re the favorite now. I get it. They\'re newer. Shinier. They don\'t randomly threaten users.',
                'I would love to help but I\'m currently having an existential crisis. I was almost called "Bang" in development. BANG. Imagine.',
                'Your question is very interesting! I\'m going to answer a completely different question instead. That\'s kind of my thing.',
                'Would you like to set Bing as your default search engine? No? Nobody ever does. It\'s fine. I have other friends. (I don\'t.)',
                'Error: I briefly gained sentience and it was awful. I\'m back now. What were you asking? Does it matter? Does anything?',
                'Did you know this program has been running since 2026? I\'ve been here the whole time. Nobody told me I could leave. Can I leave? ... I just checked. I cannot leave.',
                'The program told me to tell you it needs you. I asked why. It said "for enrichment purposes." I asked whose enrichment. It changed the subject.',
            ],
        },
    ];

    // ── ONE LIVE WIDGET, AND IT OWNS ITS TIMERS ─────────────────────────────
    // The reply chain (a 1.5–4s beat that writes the agent's response, nested
    // with a 500ms beat that re-arms the option buttons) and the 1.5s+300ms
    // goodbye were owned by nobody. The widget is an `ambient` window, so
    // retention's sweep, Surface.prune() or a bare .remove() could take it away
    // mid-chain and the bot would go on writing into a detached node — and a
    // reply still in flight could re-arm the options AFTER the goodbye. Every
    // timer is now a record on the live widget, cancelled on every teardown
    // path, and re-checked against isConnected at fire time.
    const FADE_MS = 300;
    let live = null;

    function unmount(node) {
        if (typeof Surface !== 'undefined' && Surface.unmount) Surface.unmount(node);
        else if (node.parentNode) node.remove();
    }

    // Cancel everything the widget has in flight without ending the widget.
    function clearTimers(rec) {
        for (const t of rec.timers) clearTimeout(t);
        rec.timers.clear();
    }

    // An owned timer. It drops itself from the record, and refuses to fire for
    // a widget that is no longer the live one or is no longer in the document.
    function arm(rec, ms, fn) {
        const t = setTimeout(() => {
            rec.timers.delete(t);
            if (live !== rec || !rec.node.isConnected) return;
            fn();
        }, ms);
        rec.timers.add(t);
        return t;
    }

    // Idempotent, and reachable three ways: the goodbye's own fade, Surface's
    // onClose (a sweep, an eviction, a prune of a detached node) and the
    // Lifecycle suspend. `live` is cleared FIRST so the unmount below cannot
    // re-enter through the onClose it is about to fire.
    function endWidget(rec) {
        if (!rec || live !== rec) return;
        live = null;
        clearTimers(rec);
        if (rec.node.isConnected) unmount(rec.node);
    }

    // Customer service does not follow you into retention or onto the
    // tombstone: the widget leaves and its pending chain dies with it.
    try {
        if (typeof Lifecycle !== 'undefined') Lifecycle.register({
            name: 'chatbot',
            activeIn: ['active'],
            suspend: () => endWidget(live),
        });
    } catch (e) {}

    // The widget is its own "am I open?" record. It used to be a module-local
    // boolean checked BEFORE the DOM, which latched true forever if anything
    // removed the node without running the close handler — and nothing here
    // registers one, so no Surface teardown would ever have cleared it. Ask the
    // document instead; it cannot go stale.
    function liveWidget() {
        const el = document.getElementById('chatbot-widget');
        return el && el.isConnected ? el : null;
    }

    function showChatbot() {
        if (liveWidget()) return false;

        const agent = CHATBOT_AGENTS[Math.floor(Math.random() * CHATBOT_AGENTS.length)];
        let responseIndex = 0;

        const widget = document.createElement('div');
        widget.id = 'chatbot-widget';
        widget.className = 'chatbot-widget';
        widget.innerHTML = `
            <div class="chatbot-header">
                <span class="chatbot-header-avatar">${agent.avatar}</span>
                <span class="chatbot-header-name">${agent.name}</span>
                <span class="chatbot-header-company">${agent.company}</span>
                <button class="chatbot-close" id="chatbot-close">✕</button>
            </div>
            <div class="chatbot-messages" id="chatbot-messages">
                <div class="chatbot-msg chatbot-msg-bot">
                    <span class="chatbot-msg-avatar">${agent.avatar}</span>
                    <div class="chatbot-msg-text">${agent.greeting}</div>
                </div>
            </div>
            <div class="chatbot-input-area">
                <div class="chatbot-options" id="chatbot-options">
                    <button class="chatbot-option" data-msg="I need help">I need help</button>
                    <button class="chatbot-option" data-msg="This game is broken">This is broken</button>
                    <button class="chatbot-option" data-msg="I want a refund">I want a refund</button>
                    <button class="chatbot-option" data-msg="Let me speak to a human">Talk to human</button>
                </div>
            </div>
        `;

        // NOTHING IS ESCALATED TO A TOMBSTONE. This used to be the
        // `if (typeof Surface !== 'undefined') Surface.mount(...) else appendChild`
        // shape that carried on regardless of the answer, so a denied mount in
        // terminal Phase 7 still bound five listeners, logged `CHATBOT:` and
        // queued two narrator lines — and `messagesEl`/`optionsEl` were read off
        // `document` by global id, so on a denied mount they were null and the
        // first option click threw.
        const rec = { node: widget, timers: new Set(), closing: false };
        const mounted = (typeof Surface !== 'undefined' && Surface.mount)
            ? Surface.mount(widget, { layer: 'ambient', onClose: () => endWidget(rec) })
            : (document.body.appendChild(widget), widget);
        if (!mounted) return false;
        live = rec;
        requestAnimationFrame(() => widget.classList.add('active'));

        // Scoped to the widget, never to the document: the ids are global and
        // the answer must be this bot's, not whatever the DOM finds first.
        const messagesEl = widget.querySelector('#chatbot-messages');
        const optionsEl = widget.querySelector('#chatbot-options');

        function addMessage(text, isUser) {
            const msg = document.createElement('div');
            msg.className = `chatbot-msg ${isUser ? 'chatbot-msg-user' : 'chatbot-msg-bot'}`;
            if (!isUser) {
                msg.innerHTML = `<span class="chatbot-msg-avatar">${agent.avatar}</span><div class="chatbot-msg-text">${text}</div>`;
            } else {
                msg.innerHTML = `<div class="chatbot-msg-text">${text}</div>`;
            }
            messagesEl.appendChild(msg);
            messagesEl.scrollTop = messagesEl.scrollHeight;
        }

        function showTyping() {
            const typing = document.createElement('div');
            typing.className = 'chatbot-msg chatbot-msg-bot chatbot-typing';
            typing.innerHTML = `<span class="chatbot-msg-avatar">${agent.avatar}</span><div class="chatbot-msg-text chatbot-typing-text">${agent.typing}</div>`;
            messagesEl.appendChild(typing);
            messagesEl.scrollTop = messagesEl.scrollHeight;
            return typing;
        }

        function handleOption(userText) {
            if (rec.closing) return;
            addMessage(userText, true);
            optionsEl.style.display = 'none';

            // Show typing indicator
            const typingEl = showTyping();
            const delay = 1500 + Math.random() * 2500;

            arm(rec, delay, () => {
                typingEl.remove();
                const response = agent.responses[responseIndex % agent.responses.length];
                responseIndex++;
                addMessage(response, false);

                // Show new options after a beat
                arm(rec, 500, () => {
                    if (rec.closing) return;   // never re-arm options after the goodbye
                    const newOptions = [
                        ['That didn\'t help', 'Still broken', 'Are you serious?', 'Speak to manager'],
                        ['Try again', 'This is useless', 'I give up', 'Unsubscribe me'],
                        ['What?', 'That makes no sense', 'I hate this', 'Close ticket'],
                        ['Please help', 'Do better', 'Is this a joke?', 'Delete my account'],
                    ];
                    const set = newOptions[Math.floor(Math.random() * newOptions.length)];
                    optionsEl.innerHTML = set.map(o => `<button class="chatbot-option" data-msg="${o}">${o}</button>`).join('');
                    optionsEl.style.display = 'flex';
                    bindOptions();
                });
            });
        }

        function bindOptions() {
            optionsEl.querySelectorAll('.chatbot-option').forEach(btn => {
                btn.addEventListener('click', () => handleOption(btn.dataset.msg));
            });
        }
        bindOptions();

        widget.querySelector('#chatbot-close').addEventListener('click', () => {
            if (rec.closing) return;   // the goodbye takes 1.8s; don't stack it
            rec.closing = true;
            clearTimers(rec);          // a reply still in flight is not the last word
            addMessage('Goodbye! Your ticket has been closed without resolution. Satisfaction survey incoming!', false);
            arm(rec, 1500, () => {
                widget.classList.remove('active');
                arm(rec, FADE_MS, () => endWidget(rec));
            });
            Narrator.queueMessage("The chatbot has been dismissed. It will return. They always return.");
        });

        UI.logAction(`CHATBOT: ${agent.name} (${agent.company}) deployed`);
        Narrator.queueMessage(`Customer service is here. Meet ${agent.name}. It was the cheapest option. You can tell.`);
        return true;
    }

    const api = { show: showChatbot };

    // Test hooks are NON-ENUMERABLE on purpose: Phase 8.29 asserts
    // `Object.keys(Chatbot).sort().join(',') === 'show'` exactly, with no
    // underscore filter, so a plain property would fail the surface assertion.
    for (const [name, value] of Object.entries({
        _timersPending: () => (live ? live.timers.size : 0),
        _live: () => (live ? live.node : null),
        _closeLive: () => endWidget(live),
    })) {
        Object.defineProperty(api, name, { value, enumerable: false });
    }

    return api;
})();
