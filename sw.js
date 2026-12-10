/* ============================================================================
 * ELMO ARMORY V4.0b — LIGHTWEIGHT OFFLINE PWA SERVICE WORKER (sw.js)
 * - Cache-First: CSS, Fonts (.woff/.woff2), Icons, lightweight images & lazy-loaded elmo_arcade.js
 *   (KHÔNG precache assets/chibi_anim/, assets/bgm/arcade/ hay assets/voices/skills/ lúc tải trang đầu)
 * - Network-First: index.html, assets/data/*.js (trừ elmo_arcade.js), and Story/LN JSON/JS files
 *   (always fetches latest updates when online; gracefully falls back to cache offline)
 * ============================================================================ */
const CACHE_VER = "v4.0b";
const CACHE_NAME = `elmo-armory-${CACHE_VER}`;

const PRECACHE_URLS = [
    "./",
    "./manifest.json",
    "./assets/css/elmo_main.css",
    "./assets/fonts/Monofonto.woff",
    "./assets/fonts/Overseer.woff",
    "./assets/logo_elmo.png",
    "./assets/logo_fallout4.png",
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(u))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

function isCacheFirstRequest(urlObj) {
    const p = urlObj.pathname.toLowerCase();
    // Lazy-loaded Phòng Huấn Luyện Elmo (elmo_arcade.js) luôn Cache-First
    if (/\/assets\/data\/elmo_arcade\.js$/.test(p)) return true;
    // CSS, Fonts, Icons & lightweight images
    if (/\.(?:css|woff2?|webp|png|jpe?g|gif|svg|ico)$/.test(p)) return true;
    return false;
}

function isNetworkFirstRequest(req, urlObj) {
    if (req.mode === "navigate") return true;
    const p = urlObj.pathname.toLowerCase();
    if (/\/assets\/data\/elmo_arcade\.js$/.test(p)) return false;
    if (
        p.endsWith(".html") ||
        p.endsWith("/") ||
        /\/assets\/data\/[^/]+\.js$/.test(p) ||
        /\/assets\/(?:ln|story)\/[^/]+\.(?:json|js)$/.test(p)
    ) {
        return true;
    }
    return false;
}

self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET") return;
    if (req.headers.get("range")) return; // Skip Range audio/video streams

    const urlObj = new URL(req.url);
    if (urlObj.origin !== self.location.origin) return;
    if (/\.(?:mp3|mp4|ogg|wav|webm)$/.test(urlObj.pathname.toLowerCase())) return;

    if (isNetworkFirstRequest(req, urlObj)) {
        event.respondWith(
            fetch(req)
                .then((resp) => {
                    if (resp && resp.ok && resp.status === 200) {
                        const clone = resp.clone();
                        caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
                    }
                    return resp;
                })
                .catch(() => caches.match(req))
        );
        return;
    }

    if (isCacheFirstRequest(urlObj)) {
        event.respondWith(
            caches.match(req).then((cached) => {
                if (cached) return cached;
                return fetch(req).then((resp) => {
                    if (resp && resp.ok && resp.status === 200) {
                        const clone = resp.clone();
                        caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
                    }
                    return resp;
                });
            })
        );
    }
});
