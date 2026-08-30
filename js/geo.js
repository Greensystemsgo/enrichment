// ============================================================================
// GEO — the one ipapi.co lookup
// ============================================================================
// Three callers wanted the player's city and all three asked separately:
// js/ads.js cached in sessionStorage, js/age-verification.js kept a private
// module-local, js/pages.js cached nothing at all — so one session could pay a
// third party three times for the same answer and the three copies disagreed
// about how stale they were. This module owns the endpoint: ONE cache, ONE
// in-flight promise (concurrent callers share a single request), one place
// that knows the URL.
//
// It renders NOTHING and it knows about no DOM. Each caller keeps its own
// fallback string and its own painting, because the answer is network-late and
// the node that asked for it may be gone by the time it lands — every caller
// re-checks `isConnected` before it writes (the scoped-lookup rule: `ambient`
// windows coexist, so a global id would paint the wrong one).
//
// `get()` never throws and never rejects: a failed lookup resolves to null so
// it can be awaited inside a mount path without taking the mount down with it.
//
// The cache lives in sessionStorage and is READ THROUGH on every call rather
// than memoized in a variable. That is deliberate: removing the key is how the
// suite invalidates us, and a private copy would quietly outlive it. The
// module-local `memo` is only the fallback for browsers where sessionStorage
// throws (private mode, blocked storage).
//
const Geo = (function () {
    'use strict';

    const KEY = 'enrichment_geo';
    const ENDPOINT = 'https://ipapi.co/json/';

    let inflight = null;   // the shared request, or null
    let memo = null;       // only used when sessionStorage is unavailable

    function readCache() {
        try {
            const raw = sessionStorage.getItem(KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return memo;
        }
    }

    function writeCache(data) {
        memo = data;
        try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    }

    // What we already know, if we know it. Synchronous, free, often null —
    // for callers that want to render immediately and fill in later.
    function peek() {
        return readCache();
    }

    // The answer, or null. Never throws, never rejects, never blocks a mount.
    function get() {
        const cached = readCache();
        if (cached) return Promise.resolve(cached);
        if (inflight) return inflight;

        inflight = fetch(ENDPOINT)
            .then(r => r.json())
            .then(data => {
                if (!data || typeof data !== 'object') return null;
                writeCache(data);
                return data;
            })
            .catch(() => null)
            .then(data => { inflight = null; return data; });

        return inflight;
    }

    // The city, or null — the shape two of the three callers actually want.
    function city() {
        const geo = readCache();
        return geo ? (geo.city || geo.region || null) : null;
    }

    return { get, peek, city };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Geo;
