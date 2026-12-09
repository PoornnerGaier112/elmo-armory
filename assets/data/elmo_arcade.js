/* ============================================================================
 * ELMO ARMORY V3.9 — PHÒNG HUẤN LUYỆN CHIẾN THUẬT MBV ELMO (4 MINI-GAMES)
 * Module rời Lazy-Loaded: assets/data/elmo_arcade.js
 * - 100% tái sử dụng dữ liệu cục bộ từ window.__ELMO_PAYLOAD (387 vũ khí, 165 T-Doll)
 * - 4 Chế độ: Đoán Giọng T-Doll | Soi Bóng Vũ Khí | Hack Terminal RobCo | Lật Thẻ Chibi 4×4
 * - Thưởng hằng ngày lành mạnh: tối đa 3 lần/ngày (+2 Vé Thường + 300 4 loại Tài nguyên Xưởng)
 * - Dọn sạch audio buffer qua window.__elmoStopAllAudio(true) mỗi khi đóng modal
 * ============================================================================ */
(function () {
    "use strict";

    if (window.__ELMO_ARCADE_LOADED) return;
    window.__ELMO_ARCADE_LOADED = true;

    const PAYLOAD = window.__ELMO_PAYLOAD || {};
    const WEAPONS = Array.isArray(PAYLOAD.weapons) ? PAYLOAD.weapons : [];
    const DOLL_ROSTER = (PAYLOAD.gacha && Array.isArray(PAYLOAD.gacha.dollRoster)) ? PAYLOAD.gacha.dollRoster : [];
    const UNIVERSE_LABELS = PAYLOAD.universeLabels || {};
    const CATEGORIES = Array.isArray(PAYLOAD.categories) ? PAYLOAD.categories : [];
    const CAT_LABELS = {};
    CATEGORIES.forEach((c) => { if (c && c.id) CAT_LABELS[c.id] = c.label || c.short || c.id; });

    const DAILY_KEY = "elmo_arcade_daily_v1";
    const DAILY_MAX_CLAIMS = 3;
    const DAILY_REWARD_STD = 2;
    const DAILY_REWARD_PROD = 300;

    // 47 vũ khí cục bộ có nền trong suốt RGBA đã kiểm định (bóng đen cắt nét 100% không dính ô vuông!)
    const TRANSPARENT_LOCAL_WEAPON_IDS = new Set([
        291, 299, 300, 301, 302, 303, 304, 305, 306, 307, 311, 316, 324, 329,
        330, 331, 332, 333, 335, 336, 337, 338, 339, 340, 341, 343, 344, 345,
        346, 347, 348, 353, 354, 355, 356, 357, 358, 359, 360, 361, 362, 363,
        364, 365, 366, 368, 371,
    ]);

    // Bộ từ vựng RobCo Termlink chuẩn lore Fallout 4 × Elmo (chia đúng độ dài từng nhóm)
    const HACK_WORDS_6 = [
        "PIPBOY", "RAIDER", "SYNTHS", "VAULTS", "LASERS", "PLASMA", "GHOULS",
        "FUSION", "BOSTON", "QUINCY", "ARROYO", "MOJAVE", "KLUKAI", "MECHTY",
        "YOOHEE", "VECTOR", "CHEETA", "SHIELD", "SNIPER", "ARMORY", "TURRET",
        "BUNKER", "RELICS", "CIPHER", "MATRIX", "SIGNAL", "ACCESS", "TARGET",
    ];
    const HACK_WORDS_7 = [
        "ELMO404", "STIMPAK", "GRIFFIN", "NUKACOL", "ENCLAVE", "BOSKNIG", "CECILIA",
        "ANDORIS", "LORELEY", "MAYLING", "SHARKRY", "CONCORD", "SANCTUM", "DIAMOND",
        "RAILWAY", "GATLING", "SHOTGUN", "CARBINE", "MINIGUN", "POWERED", "RADAWAY",
        "PIPBOYS", "COMMAND", "HACKING", "OVERNET", "NUCLEAR", "FALLOUT", "CITADEL",
    ];

    function esc(s) {
        return String(s || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function todayYMD() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    function isLocalAsset(url) {
        const s = String(url || "").trim();
        if (!s || /^(?:https?:|\/\/|data:|blob:)/i.test(s)) return false;
        return /^(?:assets|custom_images)\//i.test(s);
    }

    function shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = a[i];
            a[i] = a[j];
            a[j] = tmp;
        }
        return a;
    }

    function pickLocalChibi(d) {
        if (!d) return "";
        const cands = [d.chibi_gfl2_static, d.chibi_gfl1_static, d.chibi_url, d.portrait_url, d.full_image_url];
        for (let i = 0; i < cands.length; i += 1) {
            if (isLocalAsset(cands[i])) return cands[i];
        }
        return d.chibi_url || d.portrait_url || "";
    }

    function isChibiAnimEnabled() {
        if (window.__elmoChibiAnim && typeof window.__elmoChibiAnim.isActive === "function") {
            return Boolean(window.__elmoChibiAnim.isActive());
        }
        return true;
    }

    function isSfxEnabled() {
        if (typeof window.__elmoGetAudioConfig === "function") {
            const cfg = window.__elmoGetAudioConfig();
            return Boolean(cfg && cfg.enabled && Number(cfg.volume || 0) > 0);
        }
        return true;
    }

    function notify(msg) {
        if (typeof window.__elmoShowToast === "function") window.__elmoShowToast(msg);
    }

    function stopAllAudioClean() {
        if (typeof window.__elmoStopAllAudio === "function") {
            try { window.__elmoStopAllAudio(true); } catch (_) {}
        }
    }

    function recordAch(evName, data) {
        if (window.__elmoAch && typeof window.__elmoAch.record === "function") {
            try { window.__elmoAch.record(evName, data); } catch (_) {}
        }
    }

    function playMiniTone(ok) {
        if (!isSfxEnabled()) return;
        if (window.__elmoAch && typeof window.__elmoAch.playSfx === "function") {
            window.__elmoAch.playSfx(ok ? "fo4_pip" : "sleepy");
        }
    }

    // === HỆ THỐNG THƯỞNG HÀNG NGÀY (RESET 00:00 · TỐI ĐA 3 LẦN/NGÀY) ===
    function loadDailyState() {
        const today = todayYMD();
        try {
            const raw = JSON.parse(localStorage.getItem(DAILY_KEY) || "null");
            if (raw && raw.date === today) {
                return {
                    date: today,
                    claimed: Math.max(0, Math.min(DAILY_MAX_CLAIMS, Number(raw.claimed || 0))),
                    bestMem: Number(raw.bestMem || 0),
                };
            }
            const prevBest = raw && Number(raw.bestMem || 0) ? Number(raw.bestMem) : 0;
            return { date: today, claimed: 0, bestMem: prevBest };
        } catch (_) {
            return { date: today, claimed: 0, bestMem: 0 };
        }
    }

    function saveDailyState(ds) {
        try { localStorage.setItem(DAILY_KEY, JSON.stringify(ds)); } catch (_) {}
    }

    let dailyState = loadDailyState();

    function syncDailyPill() {
        dailyState = loadDailyState();
        const el = document.getElementById("arcDailyPill");
        if (!el) return;
        const left = Math.max(0, DAILY_MAX_CLAIMS - dailyState.claimed);
        el.innerHTML = left > 0
            ? `🎁 Thưởng hôm nay: <strong>${dailyState.claimed}/${DAILY_MAX_CLAIMS}</strong> · (+${DAILY_REWARD_STD} Vé Thường + ${DAILY_REWARD_PROD}×4 Tài nguyên Xưởng)`
            : `✓ Đã nhận đủ <strong>${DAILY_MAX_CLAIMS}/${DAILY_MAX_CLAIMS}</strong> thưởng hôm nay (reset 00:00)`;
        el.classList.toggle("done", left === 0);
    }

    function claimDailyReward(reason) {
        dailyState = loadDailyState();
        if (dailyState.claimed >= DAILY_MAX_CLAIMS) {
            syncDailyPill();
            return false;
        }
        dailyState.claimed += 1;
        saveDailyState(dailyState);
        if (typeof window.__elmoGrantArcadeReward === "function") {
            window.__elmoGrantArcadeReward({
                standard: DAILY_REWARD_STD,
                prodAll: DAILY_REWARD_PROD,
                reason,
            });
        }
        recordAch("arcade_reward_claim", 1);
        syncDailyPill();
        notify(`🎁 [${reason}] Thưởng Huấn Luyện (${dailyState.claimed}/${DAILY_MAX_CLAIMS}): +${DAILY_REWARD_STD} Vé Thường & +${DAILY_REWARD_PROD} (4 loại Tài nguyên Xưởng)!`);
        return true;
    }

    // === CHUẨN BỊ BỂ DỮ LIỆU TỪ window.__ELMO_PAYLOAD ===
    function getDollVoiceUrl(d, preferLocal = true) {
        if (!d) return "";
        const cands = [d.voice_url, d.greeting_voice_url];
        if (preferLocal) {
            for (let i = 0; i < cands.length; i += 1) {
                if (isLocalAsset(cands[i])) return cands[i];
            }
        }
        for (let i = 0; i < cands.length; i += 1) {
            const u = String(cands[i] || "").trim();
            if (u) return u;
        }
        return "";
    }

    const LOCAL_VOICE_DOLLS = DOLL_ROSTER.filter((d) => isLocalAsset(d.voice_url) || isLocalAsset(d.greeting_voice_url));
    const ALL_VOICE_DOLLS = DOLL_ROSTER.filter((d) => Boolean((d.voice_url && String(d.voice_url).trim()) || (d.greeting_voice_url && String(d.greeting_voice_url).trim())));
    const SILHOUETTE_TRANSP_WEAPONS = WEAPONS.filter((w) => TRANSPARENT_LOCAL_WEAPON_IDS.has(Number(w.id)) && isLocalAsset(w.weapon_image_url));
    const SILHOUETTE_ALL_LOCAL_WEAPONS = WEAPONS.filter((w) => isLocalAsset(w.weapon_image_url));
    const MEMORY_CHIBI_DOLLS = DOLL_ROSTER.filter((d) => Boolean(pickLocalChibi(d)));

    // === CSS RIÊNG CHO PHÒNG HUẤN LUYỆN (#arcadeModal) ===
    const ARCADE_CSS = `
        .arc-backdrop {
            position: fixed; inset: 0; z-index: 270; display: none;
            align-items: center; justify-content: center; padding: 14px;
            background: rgba(3, 8, 16, 0.88); backdrop-filter: blur(8px);
        }
        .arc-backdrop.open { display: flex; }
        .arc-dialog {
            width: min(980px, 96vw); max-height: 92vh;
            background: linear-gradient(180deg, #111b2c 0%, #09101a 100%);
            border: 2px solid #38bdf8; border-top: 4px solid #ff6b2b; border-radius: 14px;
            display: flex; flex-direction: column; overflow: hidden;
            box-shadow: 0 26px 80px rgba(0, 0, 0, 0.92), 0 0 36px rgba(56, 189, 248, 0.22);
        }
        .arc-head {
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            padding: 12px 18px; background: rgba(7, 12, 22, 0.96);
            border-bottom: 1px solid rgba(56, 189, 248, 0.32);
        }
        .arc-kicker {
            font-family: var(--font-mono); font-size: 10.5px; font-weight: 700;
            letter-spacing: 0.1em; color: #ff9c66;
        }
        .arc-title {
            margin: 2px 0 0; font-family: "Chakra Petch", var(--font-ui), sans-serif;
            font-size: 19px; font-weight: 700; color: #fff;
        }
        .arc-subbar {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            padding: 9px 16px; background: rgba(10, 17, 29, 0.92);
            border-bottom: 1px solid rgba(71, 96, 128, 0.35);
        }
        .arc-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
        .arc-tab-btn {
            border: 1px solid rgba(100, 130, 168, 0.42); background: rgba(15, 24, 39, 0.85);
            color: #cbd5e1; padding: 7px 12px; border-radius: 8px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 12.5px; font-weight: 700;
            transition: all 0.14s ease;
        }
        .arc-tab-btn:hover { border-color: #38bdf8; color: #fff; }
        .arc-tab-btn.active {
            border-color: #fbbf24; background: linear-gradient(135deg, rgba(255, 107, 43, 0.34), rgba(56, 189, 248, 0.24));
            color: #fef3c7; box-shadow: 0 0 12px rgba(251, 191, 36, 0.25);
        }
        .arc-daily-pill {
            font-family: var(--font-mono); font-size: 11px; color: #fde68a;
            padding: 5px 10px; border-radius: 7px;
            background: rgba(44, 28, 10, 0.72); border: 1px solid rgba(251, 191, 36, 0.45);
        }
        .arc-daily-pill.done { color: #6ee7b7; background: rgba(6, 40, 28, 0.78); border-color: rgba(52, 211, 153, 0.5); }
        .arc-body {
            flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 15px 18px 22px;
            display: flex; flex-direction: column; gap: 12px;
        }
        .arc-stat-strip {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            padding: 8px 12px; border-radius: 9px;
            background: rgba(12, 20, 34, 0.88); border: 1px solid rgba(56, 189, 248, 0.28);
            font-family: var(--font-mono); font-size: 11.5px; color: #bae6fd;
        }
        .arc-stage-box {
            display: flex; flex-direction: column; align-items: center; gap: 12px;
            padding: 18px 16px; border-radius: 12px;
            background: radial-gradient(circle at 50% 30%, rgba(56, 189, 248, 0.14), rgba(8, 13, 22, 0.96) 72%);
            border: 1.5px solid rgba(56, 189, 248, 0.36);
        }
        .arc-voice-btn {
            border: 2px solid #fbbf24; background: linear-gradient(135deg, #ea580c, #d97706);
            color: #fff; padding: 12px 24px; border-radius: 999px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 15.5px; font-weight: 700;
            box-shadow: 0 8px 24px rgba(234, 88, 12, 0.42); transition: transform 0.14s ease, filter 0.14s ease;
        }
        .arc-voice-btn:hover { transform: translateY(-2px); filter: brightness(1.08); }
        .arc-voice-btn.playing { border-color: #34d399; background: linear-gradient(135deg, #059669, #0284c7); }
        .arc-wave {
            display: inline-flex; align-items: flex-end; gap: 4px; height: 26px; opacity: 0.35;
        }
        .arc-wave.active { opacity: 1; }
        .arc-wave span {
            width: 4px; height: 8px; border-radius: 3px; background: #38bdf8;
        }
        .arc-wave.active span { animation: arcWavePulse 0.65s ease-in-out infinite alternate; }
        .arc-wave.active span:nth-child(2) { animation-delay: 0.12s; }
        .arc-wave.active span:nth-child(3) { animation-delay: 0.24s; }
        .arc-wave.active span:nth-child(4) { animation-delay: 0.36s; }
        .arc-wave.active span:nth-child(5) { animation-delay: 0.18s; }
        @keyframes arcWavePulse {
            0% { height: 6px; background: #38bdf8; }
            100% { height: 26px; background: #fbbf24; }
        }
        .arc-options-grid {
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; width: 100%;
        }
        @media (max-width: 600px) { .arc-options-grid { grid-template-columns: 1fr; } }
        .arc-opt-btn {
            border: 1.5px solid rgba(76, 104, 138, 0.55); background: rgba(13, 21, 35, 0.92);
            color: #f1f5f9; padding: 11px 14px; border-radius: 10px; cursor: pointer; text-align: left;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 14px; font-weight: 700;
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
            transition: all 0.14s ease;
        }
        .arc-opt-btn:hover:not(:disabled) { border-color: #fbbf24; background: rgba(24, 36, 56, 0.95); transform: translateY(-1px); }
        .arc-opt-btn.correct { border-color: #34d399 !important; background: rgba(6, 78, 59, 0.55) !important; color: #a7f3d0 !important; }
        .arc-opt-btn.wrong { border-color: #f87171 !important; background: rgba(127, 29, 29, 0.45) !important; color: #fecaca !important; }
        .arc-opt-btn:disabled { cursor: default; }
        .arc-reveal-card {
            width: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 14px;
            padding: 12px 14px; border-radius: 11px;
            background: rgba(10, 18, 30, 0.94); border: 1.5px solid rgba(52, 211, 153, 0.5);
        }
        .arc-reveal-card.wrong { border-color: rgba(248, 113, 113, 0.52); }
        .arc-reveal-chibi {
            width: 96px; height: 96px; border-radius: 10px; flex-shrink: 0;
            background: radial-gradient(circle, rgba(251, 191, 36, 0.2), rgba(8, 12, 22, 0.95));
            border: 1px solid rgba(251, 191, 36, 0.45);
            display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 4px;
        }
        .arc-reveal-chibi img { width: 100%; height: 100%; object-fit: contain; }
        .arc-sil-stage {
            width: min(520px, 100%); height: 210px; border-radius: 11px;
            background: repeating-linear-gradient(0deg, rgba(56, 189, 248, 0.05) 0 1px, transparent 1px 22px),
                        repeating-linear-gradient(90deg, rgba(56, 189, 248, 0.05) 0 1px, transparent 1px 22px),
                        #07101c;
            border: 1.5px solid rgba(56, 189, 248, 0.45);
            display: flex; align-items: center; justify-content: center; padding: 14px; box-sizing: border-box;
            overflow: hidden; position: relative;
        }
        .arc-sil-stage.light-revealed { background: #e2e8f0; border-color: #34d399; }
        .arc-sil-img {
            max-width: 100%; max-height: 100%; object-fit: contain;
            filter: brightness(0) drop-shadow(0 0 8px rgba(56, 189, 248, 0.6));
            transition: filter 0.35s ease, transform 0.35s ease;
            user-select: none; -webkit-user-drag: none;
        }
        .arc-sil-img.opaque-sil {
            filter: grayscale(1) contrast(6) brightness(0.18) drop-shadow(0 0 8px rgba(56, 189, 248, 0.6));
        }
        .arc-sil-img.revealed { filter: none !important; transform: scale(1.03); }

        /* MODE 3: ROBCO TERMINAL CRT */
        .arc-crt {
            background: radial-gradient(circle at 50% 45%, #072216 0%, #03110a 100%);
            border: 2px solid #34d399; border-radius: 12px; padding: 14px 16px;
            font-family: "Monofonto", "Courier New", Consolas, monospace;
            color: #34d399; text-shadow: 0 0 6px rgba(52, 211, 153, 0.45);
            box-shadow: inset 0 0 40px rgba(0, 0, 0, 0.78);
            display: flex; flex-direction: column; gap: 10px;
        }
        .arc-crt-top {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            border-bottom: 1px dashed rgba(52, 211, 153, 0.4); padding-bottom: 8px; font-size: 13px;
        }
        .arc-crt-grid {
            display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(200px, 0.85fr); gap: 14px;
        }
        @media (max-width: 720px) { .arc-crt-grid { grid-template-columns: 1fr; } }
        .arc-crt-dump {
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px;
            font-size: 13.5px; line-height: 1.55; letter-spacing: 0.05em;
        }
        @media (max-width: 520px) { .arc-crt-dump { grid-template-columns: 1fr; font-size: 12.5px; } }
        .arc-crt-line { display: flex; align-items: center; gap: 6px; white-space: nowrap; overflow: hidden; }
        .arc-crt-addr { color: rgba(52, 211, 153, 0.62); user-select: none; }
        .arc-crt-tok {
            border: none; background: transparent; color: #34d399; padding: 0 2px; margin: 0;
            font: inherit; letter-spacing: inherit; cursor: pointer; border-radius: 2px;
        }
        .arc-crt-tok:hover:not(:disabled) { background: #34d399; color: #03110a; text-shadow: none; }
        .arc-crt-tok.word { font-weight: 700; color: #6ee7b7; }
        .arc-crt-tok.bracket { color: #a7f3d0; }
        .arc-crt-tok.used { opacity: 0.35; cursor: default; }
        .arc-crt-log {
            background: rgba(2, 12, 8, 0.72); border: 1px solid rgba(52, 211, 153, 0.32);
            border-radius: 8px; padding: 10px; font-size: 12px; line-height: 1.55;
            display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; min-height: 180px;
        }

        /* MODE 4: MEMORY MATCH 4x4 */
        .arc-mem-grid {
            display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px;
            width: min(560px, 100%); margin: 0 auto;
        }
        .arc-mem-card {
            aspect-ratio: 1 / 1; perspective: 700px; cursor: pointer; border: none; background: transparent; padding: 0;
        }
        .arc-mem-inner {
            position: relative; width: 100%; height: 100%;
            transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
            transform-style: preserve-3d;
        }
        .arc-mem-card.flipped .arc-mem-inner,
        .arc-mem-card.matched .arc-mem-inner { transform: rotateY(180deg); }
        .arc-mem-face {
            position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden;
            border-radius: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center;
            padding: 6px; box-sizing: border-box;
        }
        .arc-mem-back {
            background: linear-gradient(145deg, #162338, #0b1320);
            border: 1.5px solid rgba(56, 189, 248, 0.45);
            color: #38bdf8; font-family: "Chakra Petch", var(--font-mono), sans-serif;
            font-size: 18px; font-weight: 700;
        }
        .arc-mem-back span { font-size: 10px; color: #94a3b8; font-family: var(--font-mono); margin-top: 3px; }
        .arc-mem-front {
            transform: rotateY(180deg);
            background: radial-gradient(circle at 50% 42%, rgba(251, 191, 36, 0.16), #0d1624 75%);
            border: 1.5px solid rgba(148, 163, 184, 0.48);
        }
        .arc-mem-card.matched .arc-mem-front {
            border-color: #fbbf24;
            box-shadow: 0 0 18px rgba(251, 191, 36, 0.38), inset 0 0 14px rgba(251, 191, 36, 0.14);
        }
        .arc-mem-front img { width: 76%; height: 74%; object-fit: contain; display: block; }
        .arc-mem-lbl {
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 11px; font-weight: 700;
            color: #fef3c7; line-height: 1.1; margin-top: 2px;
            max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }

        /* V3.9b: TỐI ƯU MOBILE & CẢM ỨNG SAFARI IOS CHO PHÒNG HUẤN LUYỆN (4 MINI-GAMES) */
        @media (max-width: 768px), (pointer: coarse) {
            .arc-backdrop {
                padding: 8px; padding-bottom: max(8px, env(safe-area-inset-bottom));
                backdrop-filter: none; -webkit-backdrop-filter: none;
                background: rgba(4, 8, 15, 0.95);
            }
            .arc-dialog {
                width: 100%; max-height: 94dvh;
                padding-bottom: max(12px, env(safe-area-inset-bottom));
            }
            .arc-head { padding: 9px 12px; gap: 8px; }
            .arc-title { font-size: 16px; }
            .arc-subbar { padding: 7px 10px; gap: 6px; }
            .arc-tabs {
                width: 100%; flex-wrap: nowrap; overflow-x: auto;
                -webkit-overflow-scrolling: touch; scrollbar-width: none; gap: 5px;
            }
            .arc-tabs::-webkit-scrollbar { display: none; }
            .arc-tab-btn {
                flex-shrink: 0; white-space: nowrap; min-height: 38px; padding: 6px 10px; font-size: 12px;
                touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            }
            .arc-daily-pill { width: 100%; font-size: 10.5px; padding: 5px 8px; }
            .arc-body { padding: 10px 10px 16px; gap: 9px; }
            .arc-stage-box { padding: 12px 10px; gap: 10px; }
            .arc-voice-btn {
                min-height: 46px; width: 100%; max-width: 320px; padding: 11px 16px; font-size: 14.5px;
                touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            }
            .arc-sil-stage { height: 174px; padding: 10px; }
            .arc-options-grid { gap: 8px; }
            .arc-opt-btn {
                min-height: 44px; padding: 10px 12px; font-size: 13.5px;
                touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            }
            .arc-crt { padding: 10px 9px; overflow-x: hidden; gap: 8px; }
            .arc-crt-top { font-size: 11.5px; gap: 4px; }
            .arc-crt-grid { grid-template-columns: 1fr; gap: 10px; }
            .arc-crt-dump {
                grid-template-columns: 1fr; gap: 5px;
                font-size: 14px; line-height: 1.55; letter-spacing: 0.04em; overflow-x: hidden;
            }
            .arc-crt-line { gap: 7px; min-height: 34px; overflow: hidden; }
            .arc-crt-addr { font-size: 11.5px; flex-shrink: 0; }
            .arc-crt-tok {
                padding: 5px 8px; margin: 0 2px; min-height: 34px;
                display: inline-flex; align-items: center; border-radius: 5px;
                touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            }
            .arc-crt-tok.word {
                background: rgba(52, 211, 153, 0.14); border: 1px solid rgba(52, 211, 153, 0.38);
            }
            .arc-crt-tok.bracket {
                background: rgba(167, 243, 208, 0.12); border: 1px solid rgba(167, 243, 208, 0.34);
            }
            .arc-crt-tok.used { background: transparent; border-color: transparent; }
            .arc-crt-log { min-height: 110px; max-height: 160px; overflow-y: auto; font-size: 11.5px; padding: 8px; }
            .arc-mem-grid {
                grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px;
                width: min(100%, 420px, calc(100dvh - 255px)); margin: 0 auto;
            }
            .arc-mem-card {
                aspect-ratio: 1 / 1; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            }
            .arc-mem-face { padding: 4px; border-radius: 8px; }
            .arc-mem-back { font-size: 13px; }
            .arc-mem-back span { font-size: 8px; }
            .arc-mem-front img { width: 78%; height: 72%; }
            .arc-mem-lbl { font-size: 9.5px; }
        }
    `;

    // === TRẠNG THÁI 4 MINI-GAME ===
    let activeMode = "voice";
    let voiceLocalOnly = (typeof navigator !== "undefined" && navigator.onLine === false);
    let voiceStreak = 0, voiceBest = 0, voiceCurrent = null, voiceAnswered = false, voiceRecent = [];
    let silOnlyTransp = true;
    let silStreak = 0, silBest = 0, silCurrent = null, silAnswered = false, silRecent = [];
    let hackDiff = 6; // 6 hoặc 7 ký tự
    let hackState = null;
    let memState = null;
    let memLockTimer = null;

    function ensureUiInjected() {
        if (!document.getElementById("elmoArcadeStyles")) {
            const st = document.createElement("style");
            st.id = "elmoArcadeStyles";
            st.textContent = ARCADE_CSS;
            document.head.appendChild(st);
        }
        if (!document.getElementById("arcadeModal")) {
            const modal = document.createElement("div");
            modal.id = "arcadeModal";
            modal.className = "arc-backdrop";
            modal.setAttribute("role", "dialog");
            modal.setAttribute("aria-modal", "true");
            modal.setAttribute("aria-labelledby", "arcadeModalTitle");
            modal.innerHTML = `
                <div class="arc-dialog" id="arcadeDialog">
                    <div class="arc-head">
                        <div>
                            <div class="arc-kicker">MBV ELMO TACTICAL SIMULATOR // LAZY-LOADED V3.9</div>
                            <h3 class="arc-title" id="arcadeModalTitle">🎯 PHÒNG HUẤN LUYỆN ELMO</h3>
                        </div>
                        <button type="button" class="icon-btn close-btn" id="closeArcadeBtn" title="Đóng Phòng Huấn Luyện (Esc)">&times;</button>
                    </div>
                    <div class="arc-subbar">
                        <div class="arc-tabs" id="arcModeTabs" role="tablist">
                            <button type="button" class="arc-tab-btn active" data-arc-mode="voice">🔊 Đoán Giọng</button>
                            <button type="button" class="arc-tab-btn" data-arc-mode="silhouette">🔫 Soi Bóng Súng</button>
                            <button type="button" class="arc-tab-btn" data-arc-mode="hack">💻 Hack RobCo</button>
                            <button type="button" class="arc-tab-btn" data-arc-mode="memory">🃏 Lật Thẻ 4×4</button>
                        </div>
                        <div class="arc-daily-pill" id="arcDailyPill">🎁 Thưởng hôm nay: 0/3</div>
                    </div>
                    <div class="arc-body" id="arcadeBody"></div>
                </div>
            `;
            document.body.appendChild(modal);

            modal.addEventListener("click", (e) => { if (e.target === modal) closeArcadeModal(); });
            document.getElementById("closeArcadeBtn").addEventListener("click", closeArcadeModal);
            document.getElementById("arcModeTabs").addEventListener("click", (e) => {
                const btn = e.target.closest("[data-arc-mode]");
                if (!btn) return;
                activeMode = btn.dataset.arcMode || "voice";
                stopAllAudioClean();
                syncModeTabs();
                renderActiveMode();
            });
            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && modal.classList.contains("open")) {
                    const det = document.getElementById("detailModal");
                    if (det && det.classList.contains("open")) return;
                    closeArcadeModal();
                }
            });
        }
    }

    function syncModeTabs() {
        document.querySelectorAll("#arcModeTabs [data-arc-mode]").forEach((b) => {
            b.classList.toggle("active", b.dataset.arcMode === activeMode);
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 1: 🔊 ĐOÁN GIỌNG T-DOLL (VOICE QUIZ)
    // =========================================================================
    function nextVoiceQuestion() {
        stopAllAudioClean();
        const pool = (voiceLocalOnly || ALL_VOICE_DOLLS.length < 4) ? LOCAL_VOICE_DOLLS : ALL_VOICE_DOLLS;
        if (pool.length < 4) {
            voiceCurrent = null;
            renderVoiceQuiz();
            return;
        }
        let cands = pool.filter((d) => !voiceRecent.includes(d.id));
        if (!cands.length) {
            voiceRecent = [];
            cands = pool;
        }
        const target = cands[Math.floor(Math.random() * cands.length)];
        voiceRecent.push(target.id);
        if (voiceRecent.length > Math.min(10, pool.length - 1)) voiceRecent.shift();

        const distractPool = shuffle(pool.filter((d) => d.id !== target.id)).slice(0, 3);
        const options = shuffle([target, ...distractPool]);
        voiceCurrent = {
            target,
            voiceUrl: getDollVoiceUrl(target, voiceLocalOnly),
            options,
            chosenId: null,
        };
        voiceAnswered = false;
        renderVoiceQuiz();
    }

    function playCurrentVoiceQuizAudio() {
        if (!voiceCurrent || !voiceCurrent.voiceUrl) return;
        const btn = document.getElementById("arcVoicePlayBtn");
        const wave = document.getElementById("arcVoiceWave");
        if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
        if (typeof window.__elmoPlayTdollVoice === "function") {
            window.__elmoPlayTdollVoice(
                voiceCurrent.voiceUrl,
                () => {
                    if (btn) { btn.classList.add("playing"); btn.textContent = "🔊 Đang phát giọng nói..."; }
                    if (wave) wave.classList.add("active");
                },
                () => {
                    if (btn) { btn.classList.remove("playing"); btn.textContent = "🔊 NGHE LẠI GIỌNG T-DOLL"; }
                    if (wave) wave.classList.remove("active");
                }
            );
        }
    }

    function renderVoiceQuiz() {
        const body = document.getElementById("arcadeBody");
        if (!body) return;
        if (!voiceCurrent) {
            nextVoiceQuestion();
            if (!voiceCurrent) {
                body.innerHTML = `<div class="empty-state"><h3>Chưa đủ dữ liệu giọng nói T-Doll</h3></div>`;
                return;
            }
            return;
        }
        const q = voiceCurrent;
        const t = q.target;
        const isCorrect = voiceAnswered && q.chosenId === t.id;
        const vicSrc = (t.chibi_anim_victory && isChibiAnimEnabled()) ? t.chibi_anim_victory : pickLocalChibi(t);
        const quoteVi = String(t.voice_quote_vi || t.greeting_quote_vi || t.voice_quote || "Chỉ huy nhận ra giọng em ngay từ câu đầu tiên luôn sao?!").trim();

        body.innerHTML = `
            <div class="arc-stat-strip">
                <span>🔥 Chuỗi hiện tại: <strong style="color:#fde047;">${voiceStreak}</strong> · Kỷ lục: <strong style="color:#6ee7b7;">${voiceBest}</strong> (Mốc thưởng: Chuỗi 5)</span>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="g-mini-btn" id="arcVoicePoolToggle" title="Chuyển giữa toàn bộ giọng T-Doll và chỉ tệp .ogg cục bộ 100% Offline">
                        ${voiceLocalOnly ? `💾 Cục bộ Offline (${LOCAL_VOICE_DOLLS.length})` : `📡 Đầy đủ (${ALL_VOICE_DOLLS.length})`}
                    </button>
                    <button type="button" class="g-mini-btn" id="arcVoiceSkipBtn">⏭ Câu mới</button>
                </div>
            </div>
            <div class="arc-stage-box">
                <div style="font-family:var(--font-mono); font-size:11px; color:#94a3b8; text-align:center;">
                    Bấm nút bên dưới để nghe giọng nói (tự động hạ nhạc nền Audio Ducking) và đoán đúng tên T-Doll!
                </div>
                <button type="button" class="arc-voice-btn" id="arcVoicePlayBtn">🔊 PHÁT GIỌNG T-DOLL</button>
                <div class="arc-wave" id="arcVoiceWave" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
                <div class="arc-options-grid">
                    ${q.options.map((opt) => {
                        let cls = "";
                        if (voiceAnswered) {
                            if (opt.id === t.id) cls = "correct";
                            else if (opt.id === q.chosenId) cls = "wrong";
                        }
                        return `
                            <button type="button" class="arc-opt-btn ${cls}" data-arc-vopt="${esc(opt.id)}" ${voiceAnswered ? "disabled" : ""}>
                                <span>${esc(opt.name)}${opt.gfl1_name && opt.gfl1_name !== opt.name ? ` <small style="color:#94a3b8; font-weight:500;">(${esc(opt.gfl1_name)})</small>` : ""}</span>
                                <span style="font-family:var(--font-mono); font-size:10.5px; color:#7dd3fc;">${esc(opt.wclass || "T-Doll")}</span>
                            </button>
                        `;
                    }).join("")}
                </div>
                ${voiceAnswered ? `
                    <div class="arc-reveal-card ${isCorrect ? "" : "wrong"}">
                        <div class="arc-reveal-chibi">
                            <img src="${esc(vicSrc)}" alt="${esc(t.name)}" decoding="async">
                        </div>
                        <div style="flex:1; min-width:200px; display:flex; flex-direction:column; gap:5px;">
                            <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:16px; font-weight:700; color:${isCorrect ? "#6ee7b7" : "#fda4af"};">
                                ${isCorrect ? `✓ CHÍNH XÁC! Đó là ${esc(t.name)}!` : `✗ Chưa đúng — Đáp án là ${esc(t.name)}!`}
                            </div>
                            <div style="font-size:12.5px; font-style:italic; color:#e2e8f0; line-height:1.5;">"${esc(quoteVi)}"</div>
                            <div style="display:flex; gap:8px; margin-top:4px; flex-wrap:wrap;">
                                <button type="button" class="g-btn accent" id="arcVoiceNextBtn">Câu tiếp theo →</button>
                            </div>
                        </div>
                    </div>
                ` : ""}
            </div>
        `;

        document.getElementById("arcVoicePlayBtn").addEventListener("click", playCurrentVoiceQuizAudio);
        document.getElementById("arcVoicePoolToggle").addEventListener("click", () => {
            voiceLocalOnly = !voiceLocalOnly;
            voiceRecent = [];
            nextVoiceQuestion();
        });
        document.getElementById("arcVoiceSkipBtn").addEventListener("click", () => {
            voiceStreak = 0;
            nextVoiceQuestion();
        });
        const nextBtn = document.getElementById("arcVoiceNextBtn");
        if (nextBtn) nextBtn.addEventListener("click", nextVoiceQuestion);

        body.querySelectorAll("[data-arc-vopt]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (voiceAnswered) return;
                voiceAnswered = true;
                q.chosenId = btn.dataset.arcVopt;
                recordAch("arcade_play", "voice_quiz");
                if (q.chosenId === t.id) {
                    voiceStreak += 1;
                    voiceBest = Math.max(voiceBest, voiceStreak);
                    playMiniTone(true);
                    recordAch("quiz_voice_streak", voiceStreak);
                    recordAch("arcade_total_correct", 1);
                    if (voiceStreak > 0 && voiceStreak % 5 === 0) {
                        claimDailyReward(`Đoán Giọng chuỗi ${voiceStreak}`);
                    }
                } else {
                    voiceStreak = 0;
                    playMiniTone(false);
                }
                renderVoiceQuiz();
            });
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 2: 🔫 SOI BÓNG VŨ KHÍ (WEAPON SILHOUETTE QUIZ)
    // =========================================================================
    function shortWeaponTitle(w) {
        const raw = String(w.display_title || w.raw_heading || `Vũ khí #${w.id}`).trim();
        const part = raw.split("—")[0].trim();
        return part.length >= 4 ? part : raw;
    }

    function nextSilhouetteQuestion() {
        const pool = (silOnlyTransp && SILHOUETTE_TRANSP_WEAPONS.length >= 4)
            ? SILHOUETTE_TRANSP_WEAPONS
            : SILHOUETTE_ALL_LOCAL_WEAPONS;
        if (pool.length < 4) {
            silCurrent = null;
            renderSilhouetteQuiz();
            return;
        }
        let cands = pool.filter((w) => !silRecent.includes(w.id));
        if (!cands.length) {
            silRecent = [];
            cands = pool;
        }
        const target = cands[Math.floor(Math.random() * cands.length)];
        silRecent.push(target.id);
        if (silRecent.length > Math.min(16, pool.length - 1)) silRecent.shift();

        const sameCat = pool.filter((w) => w.id !== target.id && w.category === target.category);
        const otherCat = pool.filter((w) => w.id !== target.id && w.category !== target.category);
        const distractors = [...shuffle(sameCat).slice(0, 2), ...shuffle(otherCat)].slice(0, 3);
        const options = shuffle([target, ...distractors]);
        silCurrent = {
            target,
            isTransparent: TRANSPARENT_LOCAL_WEAPON_IDS.has(Number(target.id)),
            options,
            chosenId: null,
        };
        silAnswered = false;
        renderSilhouetteQuiz();
    }

    function renderSilhouetteQuiz() {
        const body = document.getElementById("arcadeBody");
        if (!body) return;
        if (!silCurrent) {
            nextSilhouetteQuestion();
            if (!silCurrent) {
                body.innerHTML = `<div class="empty-state"><h3>Chưa đủ dữ liệu vũ khí cục bộ</h3></div>`;
                return;
            }
            return;
        }
        const q = silCurrent;
        const w = q.target;
        const isCorrect = silAnswered && Number(q.chosenId) === Number(w.id);
        const catTxt = CAT_LABELS[w.category] || w.category || "Khí tài";
        const uniTxt = UNIVERSE_LABELS[w.universe] || w.universe || "Elmo Armory";
        const idPad = "#" + String(w.id).padStart(3, "0");
        const imgCls = silAnswered ? "revealed" : (q.isTransparent ? "" : "opaque-sil");
        const stageCls = (silAnswered && !q.isTransparent) ? "light-revealed" : "";

        body.innerHTML = `
            <div class="arc-stat-strip">
                <span>🎯 Chuỗi hiện tại: <strong style="color:#fde047;">${silStreak}</strong> · Kỷ lục: <strong style="color:#6ee7b7;">${silBest}</strong> (Mốc thưởng: Chuỗi 5)</span>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="g-mini-btn" id="arcSilPoolToggle" title="Chuyển giữa 47 vũ khí cắt nền chuẩn và toàn bộ 136 vũ khí cục bộ">
                        ${silOnlyTransp ? `✨ Nền trong suốt (${SILHOUETTE_TRANSP_WEAPONS.length})` : `📦 Tất cả cục bộ (${SILHOUETTE_ALL_LOCAL_WEAPONS.length})`}
                    </button>
                    <button type="button" class="g-mini-btn" id="arcSilSkipBtn">⏭ Câu mới</button>
                </div>
            </div>
            <div class="arc-stage-box">
                <div class="arc-sil-stage ${stageCls}">
                    <img class="arc-sil-img ${imgCls}" src="${esc(w.weapon_image_url)}" alt="Bóng vũ khí bí ẩn" decoding="async">
                </div>
                <div style="font-family:var(--font-mono); font-size:12px; color:#fde68a; background:rgba(15,23,42,0.85); padding:5px 12px; border-radius:99px; border:1px solid rgba(251,191,36,0.38);">
                    💡 Gợi ý: <strong>${esc(catTxt)}</strong> · Vũ trụ <strong>${esc(uniTxt)}</strong>
                </div>
                <div class="arc-options-grid">
                    ${q.options.map((opt) => {
                        let cls = "";
                        if (silAnswered) {
                            if (Number(opt.id) === Number(w.id)) cls = "correct";
                            else if (Number(opt.id) === Number(q.chosenId)) cls = "wrong";
                        }
                        return `
                            <button type="button" class="arc-opt-btn ${cls}" data-arc-sopt="${opt.id}" ${silAnswered ? "disabled" : ""}>
                                <span>${esc(shortWeaponTitle(opt))}</span>
                                <span style="font-family:var(--font-mono); font-size:10px; color:#94a3b8;">#${String(opt.id).padStart(3, "0")}</span>
                            </button>
                        `;
                    }).join("")}
                </div>
                ${silAnswered ? `
                    <div class="arc-reveal-card ${isCorrect ? "" : "wrong"}">
                        <div style="flex:1; min-width:220px; display:flex; flex-direction:column; gap:5px;">
                            <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:16px; font-weight:700; color:${isCorrect ? "#6ee7b7" : "#fda4af"};">
                                ${isCorrect ? `✓ CHUẨN XÁC! ${idPad} ${esc(w.display_title)}` : `✗ Chưa đúng — Đáp án là ${idPad} ${esc(w.display_title)}`}
                            </div>
                            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
                                <button type="button" class="g-btn" id="arcSilOpenDossierBtn">📖 Xem Hồ sơ súng</button>
                                <button type="button" class="g-btn accent" id="arcSilNextBtn">Câu tiếp theo →</button>
                            </div>
                        </div>
                    </div>
                ` : ""}
            </div>
        `;

        document.getElementById("arcSilPoolToggle").addEventListener("click", () => {
            silOnlyTransp = !silOnlyTransp;
            silRecent = [];
            nextSilhouetteQuestion();
        });
        document.getElementById("arcSilSkipBtn").addEventListener("click", () => {
            silStreak = 0;
            nextSilhouetteQuestion();
        });
        const openBtn = document.getElementById("arcSilOpenDossierBtn");
        if (openBtn) openBtn.addEventListener("click", () => {
            if (typeof window.__elmoOpenWeaponById === "function") {
                window.__elmoOpenWeaponById(w.id, true, true);
            }
        });
        const nextBtn = document.getElementById("arcSilNextBtn");
        if (nextBtn) nextBtn.addEventListener("click", nextSilhouetteQuestion);

        body.querySelectorAll("[data-arc-sopt]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (silAnswered) return;
                silAnswered = true;
                q.chosenId = Number(btn.dataset.arcSopt);
                recordAch("arcade_play", "weapon_silhouette");
                if (q.chosenId === Number(w.id)) {
                    silStreak += 1;
                    silBest = Math.max(silBest, silStreak);
                    playMiniTone(true);
                    recordAch("quiz_weapon_streak", silStreak);
                    recordAch("arcade_total_correct", 1);
                    if (silStreak > 0 && silStreak % 5 === 0) {
                        claimDailyReward(`Soi Bóng Vũ Khí chuỗi ${silStreak}`);
                    }
                } else {
                    silStreak = 0;
                    playMiniTone(false);
                }
                renderSilhouetteQuiz();
            });
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 3: 💻 HACK TERMINAL ROBCO (FALLOUT 4 CLASSIC)
    // =========================================================================
    function calcLikeness(a, b) {
        let m = 0;
        for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
            if (a[i] === b[i]) m += 1;
        }
        return m;
    }

    function initHackGame() {
        const bank = hackDiff === 7 ? HACK_WORDS_7 : HACK_WORDS_6;
        const picked = shuffle(bank).slice(0, 10);
        const answer = picked[Math.floor(Math.random() * picked.length)];
        const junkChars = "!@#$%^&*_+-=;:,.?/|~";
        const randJunk = (len) => {
            let s = "";
            for (let i = 0; i < len; i += 1) s += junkChars[Math.floor(Math.random() * junkChars.length)];
            return s;
        };
        const bracketPairs = [["[", "]"], ["<", ">"], ["{", "}"], ["(", ")"]];
        const rows = [];
        const baseAddr = 0xF940 + Math.floor(Math.random() * 8) * 16;
        const wordSlots = shuffle([...Array(16).keys()]).slice(0, picked.length);
        const wordByRow = {};
        wordSlots.forEach((rIdx, i) => { wordByRow[rIdx] = picked[i]; });
        const freeRows = [...Array(16).keys()].filter((r) => !(r in wordByRow));
        const bracketRows = new Set(shuffle(freeRows).slice(0, 5));

        for (let r = 0; r < 16; r += 1) {
            const addr = "0x" + (baseAddr + r * 12).toString(16).toUpperCase();
            if (wordByRow[r]) {
                const w = wordByRow[r];
                const rem = Math.max(2, 12 - w.length);
                const pre = Math.floor(Math.random() * (rem + 1));
                rows.push({
                    addr,
                    tokens: [
                        { type: "junk", text: randJunk(pre) },
                        { type: "word", text: w, used: false },
                        { type: "junk", text: randJunk(rem - pre) },
                    ],
                });
            } else if (bracketRows.has(r)) {
                const bp = bracketPairs[Math.floor(Math.random() * bracketPairs.length)];
                const innerLen = 1 + Math.floor(Math.random() * 4);
                const bTxt = bp[0] + randJunk(innerLen) + bp[1];
                const rem = Math.max(2, 12 - bTxt.length);
                const pre = Math.floor(Math.random() * (rem + 1));
                rows.push({
                    addr,
                    tokens: [
                        { type: "junk", text: randJunk(pre) },
                        { type: "bracket", text: bTxt, used: false, effect: Math.random() < 0.28 ? "reset" : "dud" },
                        { type: "junk", text: randJunk(rem - pre) },
                    ],
                });
            } else {
                rows.push({
                    addr,
                    tokens: [{ type: "junk", text: randJunk(12) }],
                });
            }
        }
        hackState = {
            diff: hackDiff,
            answer,
            attempts: 4,
            status: "playing", // playing | won | locked
            rows,
            logs: [
                "> ROBCO INDUSTRIES (TM) TERMLINK",
                `> Mật khẩu ${hackDiff} ký tự · Tìm cụm ngoặc [], <>, {}, () để xóa từ giả hoặc hồi lượt!`,
            ],
        };
        renderHackGame();
    }

    function renderHackGame() {
        const body = document.getElementById("arcadeBody");
        if (!body) return;
        if (!hackState) { initHackGame(); return; }
        const hs = hackState;
        const blocks = "■ ".repeat(hs.attempts).trim() || "—";

        body.innerHTML = `
            <div class="arc-stat-strip">
                <span>💻 Độ khó: <strong>${hs.diff === 7 ? "MASTER (7 ký tự)" : "STANDARD (6 ký tự)"}</strong> · Thắng sẽ nhận ngay thưởng hằng ngày!</span>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="g-mini-btn" id="arcHackDiffBtn">${hs.diff === 7 ? "Đổi về 6 ký tự" : "🔥 Thử Master (7 ký tự)"}</button>
                    <button type="button" class="g-mini-btn" id="arcHackResetBtn">↻ Terminal mới</button>
                </div>
            </div>
            <div class="arc-crt">
                <div class="arc-crt-top">
                    <span>ROBCO INDUSTRIES (TM) TERMLINK PROTOCOL</span>
                    <span>ATTEMPTS LEFT: <strong style="color:${hs.attempts <= 1 ? "#fbbf24" : "#6ee7b7"}; font-size:15px;">${hs.attempts}</strong> [ ${blocks} ]</span>
                </div>
                <div class="arc-crt-grid">
                    <div class="arc-crt-dump">
                        ${hs.rows.map((row, rIdx) => `
                            <div class="arc-crt-line">
                                <span class="arc-crt-addr">${row.addr}</span>
                                <span>${row.tokens.map((tk, tIdx) => {
                                    if (tk.type === "junk") return esc(tk.text);
                                    const disp = tk.used ? ".".repeat(tk.text.length) : tk.text;
                                    const dis = (tk.used || hs.status !== "playing") ? "disabled" : "";
                                    return `<button type="button" class="arc-crt-tok ${tk.type} ${tk.used ? "used" : ""}" data-hk-r="${rIdx}" data-hk-t="${tIdx}" ${dis}>${esc(disp)}</button>`;
                                }).join("")}</span>
                            </div>
                        `).join("")}
                    </div>
                    <div class="arc-crt-log">
                        ${hs.logs.slice(-9).map((l) => `<div>${esc(l)}</div>`).join("")}
                        ${hs.status !== "playing" ? `
                            <div style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(52,211,153,0.4); display:flex; flex-direction:column; gap:6px;">
                                <strong style="color:${hs.status === "won" ? "#fde047" : "#fda4af"};">
                                    ${hs.status === "won" ? `✓ ACCESS GRANTED (${hs.answer})` : `🔒 TERMINAL LOCKED — MẬT KHẨU: ${hs.answer}`}
                                </strong>
                                <button type="button" class="g-btn accent" id="arcHackAgainBtn">▶ Chơi ván mới</button>
                            </div>
                        ` : ""}
                    </div>
                </div>
            </div>
        `;

        document.getElementById("arcHackDiffBtn").addEventListener("click", () => {
            hackDiff = hackDiff === 6 ? 7 : 6;
            initHackGame();
        });
        document.getElementById("arcHackResetBtn").addEventListener("click", initHackGame);
        const againBtn = document.getElementById("arcHackAgainBtn");
        if (againBtn) againBtn.addEventListener("click", initHackGame);

        body.querySelectorAll("[data-hk-r]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (hs.status !== "playing") return;
                const r = Number(btn.dataset.hkR);
                const t = Number(btn.dataset.hkT);
                const tk = hs.rows[r] && hs.rows[r].tokens[t];
                if (!tk || tk.used) return;
                tk.used = true;
                recordAch("arcade_play", "robco_hack");

                if (tk.type === "bracket") {
                    if (tk.effect === "reset" && hs.attempts < 4) {
                        hs.attempts = 4;
                        hs.logs.push(`> ${tk.text} → Allowance replenished! (4/4)`);
                    } else {
                        // Xóa 1 từ giả chưa dùng
                        const duds = [];
                        hs.rows.forEach((rw) => rw.tokens.forEach((x) => {
                            if (x.type === "word" && !x.used && x.text !== hs.answer) duds.push(x);
                        }));
                        if (duds.length) {
                            const drop = duds[Math.floor(Math.random() * duds.length)];
                            drop.used = true;
                            hs.logs.push(`> ${tk.text} → Dud removed.`);
                        } else {
                            hs.attempts = 4;
                            hs.logs.push(`> ${tk.text} → Allowance replenished!`);
                        }
                    }
                    playMiniTone(true);
                    renderHackGame();
                    return;
                }

                // Word guess
                const like = calcLikeness(tk.text, hs.answer);
                if (tk.text === hs.answer) {
                    hs.status = "won";
                    hs.logs.push(`> ${tk.text}`, `> EXACT MATCH! PLEASE WAIT...`, `> ACCESS GRANTED!`);
                    playMiniTone(true);
                    recordAch("hack_win", { master: hs.diff >= 7, difficulty: hs.diff });
                    recordAch("arcade_total_correct", 1);
                    claimDailyReward(hs.diff >= 7 ? "Hack RobCo Master" : "Hack Terminal RobCo");
                } else {
                    hs.attempts -= 1;
                    hs.logs.push(`> ${tk.text}`, `> ENTRY DENIED. LIKENESS = ${like}/${hs.answer.length}`);
                    playMiniTone(false);
                    if (hs.attempts <= 0) {
                        hs.status = "locked";
                        hs.logs.push("> INIT LOCKOUT... PLEASE CONTACT ADMINISTRATOR.");
                    }
                }
                renderHackGame();
            });
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 4: 🃏 LẬT THẺ KÝ ỨC CHIBI 4×4 (MEMORY MATCH)
    // =========================================================================
    function initMemoryGame() {
        if (memLockTimer) { clearTimeout(memLockTimer); memLockTimer = null; }
        stopAllAudioClean();
        // Ưu tiên chọn các Doll có giọng cục bộ + các Doll khác có Chibi cục bộ
        const voicedLocal = shuffle(MEMORY_CHIBI_DOLLS.filter((d) => isLocalAsset(d.voice_url) || isLocalAsset(d.greeting_voice_url)));
        const others = shuffle(MEMORY_CHIBI_DOLLS.filter((d) => !isLocalAsset(d.voice_url) && !isLocalAsset(d.greeting_voice_url)));
        const chosen8 = [...voicedLocal.slice(0, 5), ...others].slice(0, 8);
        const deck = shuffle([...chosen8, ...chosen8].map((d, idx) => ({
            uid: idx,
            dollId: d.id,
            name: d.name,
            chibi: pickLocalChibi(d),
            voiceUrl: getDollVoiceUrl(d, true),
            flipped: false,
            matched: false,
        })));
        memState = {
            deck,
            openUids: [],
            moves: 0,
            matchedPairs: 0,
            locked: false,
            done: false,
        };
        renderMemoryGame();
    }

    function renderMemoryGame() {
        const body = document.getElementById("arcadeBody");
        if (!body) return;
        if (!memState) { initMemoryGame(); return; }
        const ms = memState;
        const bestTxt = dailyState.bestMem > 0 ? `${dailyState.bestMem} lượt` : "—";

        body.innerHTML = `
            <div class="arc-stat-strip">
                <span>🃏 Số lượt lật: <strong style="color:#fde047;">${ms.moves}</strong> · Đã ghép: <strong style="color:#6ee7b7;">${ms.matchedPairs}/8</strong> · Kỷ lục: <strong style="color:#7dd3fc;">${bestTxt}</strong> (Mốc #213: &lt; 14 lượt)</span>
                <button type="button" class="g-mini-btn" id="arcMemResetBtn">↻ Trộn bàn mới</button>
            </div>
            ${ms.done ? `
                <div class="arc-reveal-card" style="justify-content:space-between;">
                    <div>
                        <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:17px; font-weight:700; color:#fde047;">
                            🎉 HOÀN THÀNH BÀN CHIBI 4×4 TRONG ${ms.moves} LƯỢT!
                        </div>
                        <div style="font-size:12.5px; color:#cbd5e1;">
                            ${ms.moves < 14 ? "🌟 Siêu trí nhớ dưới 14 lượt — Đã kích hoạt Thành Tựu #213!" : "Mẹo: Ghép xong trong dưới 14 lượt để mở khóa Thành Tựu #213 Siêu Trí Nhớ Lật Thẻ Chibi!"}
                        </div>
                    </div>
                    <button type="button" class="g-btn accent" id="arcMemAgainBtn">▶ Chơi bàn mới</button>
                </div>
            ` : ""}
            <div class="arc-mem-grid">
                ${ms.deck.map((card) => `
                    <button type="button" class="arc-mem-card ${card.flipped ? "flipped" : ""} ${card.matched ? "matched" : ""}" data-mem-uid="${card.uid}" ${(card.flipped || card.matched || ms.locked) ? "disabled" : ""} aria-label="Thẻ Chibi">
                        <div class="arc-mem-inner">
                            <div class="arc-mem-face arc-mem-back">
                                ELMO
                                <span>CHIBI 4×4</span>
                            </div>
                            <div class="arc-mem-face arc-mem-front">
                                <img src="${esc(card.chibi)}" alt="${esc(card.name)}" decoding="async">
                                <div class="arc-mem-lbl">${esc(card.name)}</div>
                            </div>
                        </div>
                    </button>
                `).join("")}
            </div>
        `;

        document.getElementById("arcMemResetBtn").addEventListener("click", initMemoryGame);
        const againBtn = document.getElementById("arcMemAgainBtn");
        if (againBtn) againBtn.addEventListener("click", initMemoryGame);

        body.querySelectorAll("[data-mem-uid]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (ms.locked || ms.done) return;
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                const uid = Number(btn.dataset.memUid);
                const card = ms.deck.find((c) => c.uid === uid);
                if (!card || card.flipped || card.matched) return;
                card.flipped = true;
                ms.openUids.push(uid);
                recordAch("arcade_play", "chibi_memory");

                if (ms.openUids.length === 2) {
                    ms.moves += 1;
                    const c1 = ms.deck.find((c) => c.uid === ms.openUids[0]);
                    const c2 = ms.deck.find((c) => c.uid === ms.openUids[1]);
                    if (c1 && c2 && c1.dollId === c2.dollId) {
                        c1.matched = true;
                        c2.matched = true;
                        ms.openUids = [];
                        ms.matchedPairs += 1;
                        recordAch("arcade_total_correct", 1);
                        if (isSfxEnabled() && c1.voiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
                            if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                            window.__elmoPlayTdollVoice(c1.voiceUrl, null, null);
                        } else {
                            playMiniTone(true);
                        }
                        if (ms.matchedPairs >= 8) {
                            ms.done = true;
                            if (!dailyState.bestMem || ms.moves < dailyState.bestMem) {
                                dailyState.bestMem = ms.moves;
                                saveDailyState(dailyState);
                            }
                            recordAch("memory_win", { moves: ms.moves });
                            claimDailyReward(`Lật Thẻ Chibi 4×4 (${ms.moves} lượt)`);
                        }
                        renderMemoryGame();
                    } else {
                        ms.locked = true;
                        renderMemoryGame();
                        memLockTimer = setTimeout(() => {
                            memLockTimer = null;
                            if (c1) c1.flipped = false;
                            if (c2) c2.flipped = false;
                            ms.openUids = [];
                            ms.locked = false;
                            renderMemoryGame();
                        }, 720);
                    }
                } else {
                    renderMemoryGame();
                }
            });
        });
    }

    function renderActiveMode() {
        syncDailyPill();
        if (activeMode === "voice") renderVoiceQuiz();
        else if (activeMode === "silhouette") renderSilhouetteQuiz();
        else if (activeMode === "hack") renderHackGame();
        else renderMemoryGame();
    }

    function openArcadeModal(mode) {
        ensureUiInjected();
        if (mode && ["voice", "silhouette", "hack", "memory"].includes(mode)) activeMode = mode;
        syncModeTabs();
        renderActiveMode();
        const modal = document.getElementById("arcadeModal");
        if (modal) modal.classList.add("open");
    }

    function closeArcadeModal() {
        if (memLockTimer) { clearTimeout(memLockTimer); memLockTimer = null; }
        stopAllAudioClean();
        const modal = document.getElementById("arcadeModal");
        if (modal) modal.classList.remove("open");
    }

    window.__elmoOpenArcade = openArcadeModal;
    window.__elmoCloseArcade = closeArcadeModal;
})();
