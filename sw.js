/* ============================================================================
 * ELMO ARMORY V6.3 — LIGHTWEIGHT OFFLINE PWA SERVICE WORKER (sw.js)
 * - Cache-First: CSS, Fonts (.woff/.woff2), lightweight UI icons, lazy-loaded elmo_arcade.js
 *   & runtime-cached assets/patrol/locations/, assets/patrol/perks_hd/ (KHÔNG precache!)
 *   (TUYỆT ĐỐI KHÔNG precache assets/videos/gacha/, assets/vn_sprites/, assets/voices/vn/,
 *    assets/voices/combat/, assets/bgm/vn/, assets/bgm/expedition/, assets/sfx/vn/,
 *    assets/sfx/combat_voices/, assets/bgm/arcade/, assets/voices/skills/, assets/patrol/,
 *    assets/patrol/locations/, assets/patrol/actions/, assets/patrol/special/,
 *    assets/patrol/directives/, assets/patrol/relics/, assets/patrol/faces/, assets/patrol/traits/,
 *    assets/patrol/karma/, assets/patrol/factions/, assets/patrol/zoom_hd/,
 *    assets/patrol/perks_hd/ hay assets/chibi_anim/ để giữ RAM Safari iPhone siêu nhẹ)
 * - Network-First: index.html, vn_player.html, assets/data/*.js|json (trừ elmo_arcade.js),
 *   và Story/LN/VN JSON/JS
 * ============================================================================ */
const CACHE_VER = "v6.3";
const CACHE_NAME = `elmo-armory-${CACHE_VER}`;

const PRECACHE_URLS = [
    "./",
    "./manifest.json",
    "./assets/css/elmo_main.css?v=6.3",
    "./assets/css/elmo_blobber.css?v=6.3",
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

function isPatrolRuntimeCachePath(p) {
    return (
        p.includes("/assets/patrol/locations/") ||
        p.includes("/assets/patrol/perks_hd/")
    );
}

function isHeavySkipPath(p) {
    if (isPatrolRuntimeCachePath(p)) return false;
    return (
        p.includes("/assets/videos/gacha/") ||
        p.includes("/assets/bgm/arcade/") ||
        p.includes("/assets/bgm/expedition/") ||
        p.includes("/assets/bgm/vn/") ||
        p.includes("/assets/voices/skills/") ||
        p.includes("/assets/voices/vn/") ||
        p.includes("/assets/voices/combat/") ||
        p.includes("/assets/sfx/vn/") ||
        p.includes("/assets/sfx/combat_voices/") ||
        p.includes("/assets/chibi_anim/") ||
        p.includes("/assets/patrol/directives/") ||
        p.includes("/assets/patrol/relics/") ||
        p.includes("/assets/patrol/faces/") ||
        p.includes("/assets/patrol/traits/") ||
        p.includes("/assets/patrol/karma/") ||
        p.includes("/assets/patrol/factions/") ||
        p.includes("/assets/patrol/zoom_hd/") ||
        p.includes("/assets/patrol/")
    );
}

function isCacheFirstRequest(urlObj) {
    const p = urlObj.pathname.toLowerCase();
    if (isHeavySkipPath(p)) return false;
    // Lazy-loaded Phòng Huấn Luyện Elmo (elmo_arcade.js) luôn Cache-First
    if (/\/assets\/data\/elmo_arcade\.js$/.test(p)) return true;
    // CSS, Fonts, Icons & lightweight images (bao gồm vn_bg / vn_sprites chỉ cache on-demand khi user mở Tab 4)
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
        /\/assets\/data\/[^/]+\.(?:js|json)$/.test(p) ||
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
