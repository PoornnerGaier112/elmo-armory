(function () {
    const PAYLOAD = window.__ELMO_PAYLOAD || {};
    const WEAPONS = PAYLOAD.weapons || [];
    const SPEAKERS = PAYLOAD.speakers || {};
    const UNIVERSE_LABELS = PAYLOAD.universeLabels || {};
    const GACHA = PAYLOAD.gacha || {};
    const FO4_POOL = GACHA.fo4Pool || [];
    const DOLL_ROSTER = GACHA.dollRoster || [];
    const BANNERS = GACHA.banners || [];
    const ROTATIONS = GACHA.rotations || [];
    const GFL2_HELP_BANNERS = GACHA.gfl2HelpBanners || { global: [], cn: [], stats: {} };
    const GFL2_GLOBAL_BANNERS = Array.isArray(GFL2_HELP_BANNERS.global) ? GFL2_HELP_BANNERS.global : [];
    const GFL2_CN_BANNERS = Array.isArray(GFL2_HELP_BANNERS.cn) ? GFL2_HELP_BANNERS.cn : [];
    const GACHA_CLIPS_FALLBACK = GACHA.pullVideoMap || GACHA.gachaClips || {};
    const EPISODE_ROTATIONS = GACHA.episodeRotations || [];
    const SELECTIVE_DOLL_IDS = GACHA.selectiveDollIds || [];
    const STANDARD_DOLL_5_IDS = GACHA.standardDoll5Ids || [];
    const STANDARD_WEAPON_5_IDS = GACHA.standardWeapon5Ids || [];
    const STANDARD_WEAPON_SLOTS = Array.isArray(GACHA.standardWeaponSlots) ? GACHA.standardWeaponSlots : [];
    const SEASON_BANNERS = GACHA.seasonBanners || {};
    const ERA_THEMES = GACHA.eraThemes || [];
    const WEAPON_META = GACHA.weaponMeta || {};
    const LUNCHBOX_IMG = GACHA.lunchboxImg || "assets/gacha_trash/vault_tec_lunchbox.png";
    const ICONS = Object.assign({
        targeted: "assets/icons/icon_targeted.png",
        standard: "assets/icons/icon_standard.png",
        piece: "assets/icons/icon_piece.png",
        lunchbox: "assets/icons/icon_lunchbox.png",
        fo4_scrap: "assets/icons/icon_fo4_scrap.webp",
        doll_selector: "assets/icons/icon_doll_selector.png",
        weapon_selector: "assets/icons/icon_weapon_selector.png",
        gfl1_manpower: "assets/icons/gfl1_manpower.png",
        gfl1_ammo: "assets/icons/gfl1_ammo.png",
        gfl1_ration: "assets/icons/gfl1_ration.png",
        gfl1_parts: "assets/icons/gfl1_parts.png",
        gfl1_contract: "assets/icons/gfl1_contract.png",
        gfl1_quickprod: "assets/icons/gfl1_quickprod.png",
        gfl1_dummy_core: "assets/icons/gfl1_dummy_core.png",
        dummy_core: "assets/icons/gfl1_dummy_core.png",
    }, GACHA.icons || {});
    const VIDEOS = GACHA.videos || {
        gfl1: "assets/gacha_vid/gfl1_pull.mp4",
        gfl2_purple: "assets/gacha_vid/gfl2_purple.mp4",
        gfl2_gold: "assets/gacha_vid/gfl2_gold.mp4",
    };
    const BGMS = GACHA.bgms || {
        refitting: "assets/bgm/refitting_room.mp3",
        shop_gacha: "assets/bgm/gfl2_shop_gacha.mp3",
        gfl2: "assets/bgm/gfl2_gacha.mp3",
        gfl1: "assets/bgm/gfl1_gacha.mp3",
        fallout: "assets/bgm/fallout_shelter.mp3",
    };
    const ARMORY_PLAYLIST = (Array.isArray(GACHA.armoryPlaylist) && GACHA.armoryPlaylist.length) ? GACHA.armoryPlaylist : [
        { id: "refitting_room", title: "Refitting Room", shortTitle: "Refitting Room", filename: "refitting_room.mp3", available: true },
        { id: "armory_moon_bright", title: "Moon is Bright Tonight (Orchestra Ver.)", shortTitle: "Moon is Bright", filename: "armory_moon_bright.mp3", available: false },
        { id: "armory_frontline_without_girls", title: "Frontline Without Girls", shortTitle: "Frontline w/o Girls", filename: "armory_frontline_without_girls.mp3", available: false },
        { id: "armory_prometheus", title: "Prometheus", shortTitle: "Prometheus", filename: "armory_prometheus.mp3", available: false },
        { id: "armory_clandestine_memory", title: "Clandestine Memory", shortTitle: "Clandestine Memory", filename: "armory_clandestine_memory.mp3", available: false },
        { id: "armory_sparking_dream", title: "Sparking Dream", shortTitle: "Sparking Dream", filename: "armory_sparking_dream.mp3", available: false },
    ];
    const STORY_PLAYLIST = (Array.isArray(GACHA.storyPlaylist) && GACHA.storyPlaylist.length) ? GACHA.storyPlaylist : [
        { id: "story_calm_your_story", title: "Your Story (BGM_RestRoom)", shortTitle: "Your Story", filename: "calm/your_story.mp3", available: true },
        { id: "story_calm_zucchero_cafe", title: "Zucchero Café (Amidst Wings of Gray)", shortTitle: "Zucchero Café", filename: "calm/zucchero_cafe.mp3", available: true },
        { id: "story_refitting", title: "Refitting Room (Calm)", shortTitle: "Refitting Room", filename: "refitting_room.mp3", available: true },
    ];
    const RADIO_CATALOG = GACHA.radioCatalog || { channels: [], tracks: [] };
    const RADIO_CHANNELS = Array.isArray(RADIO_CATALOG.channels) ? RADIO_CATALOG.channels : [];
    const isHiddenSystemRadioTrack = (t) => {
        const s = String((t && t.src) || "").toLowerCase();
        if (!s) return true;
        if (s.startsWith("assets/ln/bgm/") || s.includes("/ln/bgm/")) return true;
        if (/gfl1_gacha|gfl2_gacha|shop_gacha|fallout_shelter|lunchbox/i.test(s)) return true;
        return false;
    };
    const RADIO_TRACKS = (Array.isArray(RADIO_CATALOG.tracks) ? RADIO_CATALOG.tracks : []).filter((t) => !isHiddenSystemRadioTrack(t));
    const RADIO_TRACK_BY_ID = {};
    RADIO_TRACKS.forEach((t) => { RADIO_TRACK_BY_ID[t.id] = t; });

    const STORAGE_KEY = "elmo_gacha_state_v3";
    const BGM_EN_KEY = "elmo_gacha_bgm_en_v1";
    const BGM_VOL_KEY = "elmo_gacha_bgm_vol_v1";
    const BGM_PREF_KEY = "elmo_gacha_bgm_pref_v1";
    const ARMORY_BGM_KEY = "elmo_armory_bgm_track_v1";
    const STORY_BGM_KEY = "elmo_story_bgm_track_v1";
    const RADIO_STORAGE_KEY = "elmo_pip_radio_v1";
    const REAL_GACHA_KEY = "elmo_real_gacha_v1";
    const TGM_CUSTOM_BANNER_KEY = "elmo_tgm_custom_banner_v1";

    const RARITY_COLOR = { 1: "#94a3b8", 2: "#34d399", 3: "#38bdf8", 4: "#a855f7", 5: "#f59e0b" };
    const RARITY_NAME = {
        1: "1★ Phế Liệu Đất Hoang",
        2: "2★ Hàng Đại Trà 2077",
        3: "3★ Tiêu Chuẩn Commonwealth",
        4: "4★ Tinh Nhuệ",
        5: "5★ Huyền Thoại",
    };

    function ico(key, cls = "") {
        const src = ICONS[key] || ICONS.piece;
        return `<img class="g-ico ${cls}" src="${src}" alt="" decoding="async">`;
    }

    const weaponById = {};
    const weaponPool5 = [];
    const weaponPool4 = [];
    WEAPONS.forEach((w) => {
        weaponById[w.id] = w;
        const meta = WEAPON_META[String(w.id)] || { rarity: 4, elmo: false, lunchbox: true, eras: [] };
        w._gRarity = meta.rarity;
        w._gElmo = Boolean(meta.elmo);
        w._gLunchbox = Boolean(meta.lunchbox);
        w._gEras = meta.eras || [];
        if (meta.rarity === 5) weaponPool5.push(w);
        else weaponPool4.push(w);
    });

    const isGachaAllowedDoll = (d) => Boolean(d && !d.gacha_excluded && !d.special_guest && d.universe !== "nikke");
    const getUnitRoleLabel = (d) => (d && d.is_human) ? (d.unit_label || "KỸ SƯ ELMO") : "T-DOLL";

    const dollById = {};
    const dollPool5 = [];
    const dollPool4 = [];
    DOLL_ROSTER.forEach((d) => {
        dollById[d.id] = d;
        if (d.gacha_excluded) return;
        if (d.rarity === 5) dollPool5.push(d);
        else dollPool4.push(d);
    });

    const nonGuestDollPool4 = dollPool4.filter((d) => isGachaAllowedDoll(d));
    const militaryDollRoster = DOLL_ROSTER.filter((d) => isGachaAllowedDoll(d));
    const standardDolls5 = STANDARD_DOLL_5_IDS.map((id) => dollById[id]).filter((d) => d && !d.special_guest && !d.gacha_excluded);
    const standardWeapons5 = STANDARD_WEAPON_5_IDS.map((id) => weaponById[id]).filter(Boolean);
    const gfl1Dolls5 = DOLL_ROSTER.filter((d) => d.game_version === "GFL1" && d.rarity === 5 && isGachaAllowedDoll(d));
    const gfl1Dolls4 = DOLL_ROSTER.filter((d) => d.game_version === "GFL1" && d.rarity === 4 && isGachaAllowedDoll(d));

    const fo4ByRarity = { 1: [], 2: [], 3: [] };
    const fo4ById = {};
    FO4_POOL.forEach((t) => {
        fo4ById[t.id] = t;
        if (fo4ByRarity[t.rarity]) fo4ByRarity[t.rarity].push(t);
    });

    function esc(str) {
        return String(str || "")
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    function oathRingSvg(size = 15) {
        return `<span class="oath-ring-svg-wrap" aria-hidden="true"><svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="14.6" r="6.4" stroke="#f59e0b" stroke-width="3.0"/><circle cx="12" cy="14.6" r="6.4" stroke="#fde047" stroke-width="1.2" stroke-dasharray="14 28"/><path d="M12 1.8 L16.8 6.4 L12 10.2 L7.2 6.4 Z" fill="#ec4899" stroke="#fde047" stroke-width="1.35" stroke-linejoin="round"/><path d="M12 1.8 L14.4 6.4 L12 10.2 L9.6 6.4 Z" fill="#f9a8d4"/><path d="M9.6 6.4 L12 3.4 L14.4 6.4 Z" fill="#ffffff" opacity="0.88"/></svg></span>`;
    }
    function starsText(r) { return "★".repeat(Math.max(1, Math.min(5, r))); }
    function shortName(str, maxLen = 16) {
        const s = String(str || "").trim();
        return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
    }

    function getQuotePair(obj, kind) {
        if (!obj) return { vi: "", en: "" };
        if (kind === "weapon") {
            const vi = (obj.tdoll_voice_quote_vi || "").trim();
            const en = (obj.tdoll_voice_quote || "").trim();
            const fb = (obj.specs_excerpt || obj.display_title || "").trim();
            return { vi: vi || en || fb, en: en || vi || fb };
        }
        const vi = (obj.voice_quote_vi || "").trim();
        const en = (obj.voice_quote || "").trim();
        const fb = `${obj.name || "T-Doll"} báo danh sẵn sàng tác chiến cùng Chỉ huy trên tàu Elmo!`;
        return { vi: vi || en || fb, en: en || vi || fb };
    }

    function todayYMD() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    function getIsoWeekKey(dateObj) {
        const d = dateObj ? new Date(dateObj) : new Date();
        const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        const dayNum = utc.getUTCDay() || 7;
        utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
        return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
    }

    function getYearMonthKey(dateObj) {
        const d = dateObj ? new Date(dateObj) : new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }

    function nowTimestampShort() {
        const d = new Date();
        const hh = String(d.getHours()).padStart(2, "0");
        const mm = String(d.getMinutes()).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        const mo = String(d.getMonth() + 1).padStart(2, "0");
        return `${hh}:${mm} ${dd}/${mo}`;
    }

    function getISOWeekInfo(offsetWeeks) {
        const d = new Date();
        d.setDate(d.getDate() + (offsetWeeks || 0) * 7);
        const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        const dayNum = utc.getUTCDay() || 7;
        utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
        return { year: utc.getUTCFullYear(), week: weekNo, seed: utc.getUTCFullYear() * 100 + weekNo };
    }

    function seededShuffle(arr, seed) {
        const copy = arr.slice();
        let s = (seed >>> 0) || 1;
        function nextRand() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(nextRand() * (i + 1));
            const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
        }
        return copy;
    }

    function isDarkImgStage(w, imgUrl) {
        if (!imgUrl) return true;
        if (imgUrl.startsWith("assets/gacha_trash/")) return true;
        if (imgUrl.includes("vindicator_minigun") || imgUrl.includes("makeshift_pistol_32")) return true;
        if (w && w.mod_cover_image_url && imgUrl === w.mod_cover_image_url) return true;
        const clean = imgUrl.split("?")[0].split("/revision/")[0].toLowerCase();
        if (!clean.endsWith(".png")) return false;
        const hostMatch = /\/(fallout|metro2033|psychopass|metalgear|rust)\//i.test(imgUrl);
        const uniMatch = w && ["fo1", "fo2", "fo3", "fnv", "metro", "mgsv", "rust", "psychopass"].includes(w.universe || "");
        return hostMatch || uniMatch;
    }

    function notify(msg) { if (typeof window.__elmoShowToast === "function") window.__elmoShowToast(msg); }
    function playSfx(u) { if (typeof window.__elmoPlaySfx === "function") window.__elmoPlaySfx(u); }
    function playUiSfx(kind, volScale = 1.0) { if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx(kind, volScale); }
    function playLunchboxSfx(k, volScale = 1.0) {
        if (typeof window.__elmoPlayLunchboxSfx === "function") window.__elmoPlayLunchboxSfx(k, volScale);
    }

    // === STATE & LOCALSTORAGE + SAVE CODE ===
    const defaultDailyShop = { targeted50: 0, standard50: 0, lunchbox50: 0, dummyCore50: 0 };
    const defaultProdRes = { mp: 5000, am: 5000, ra: 5000, pa: 5000 };
    const SQUAD_BG_STORAGE_KEY = "elmo_squad_stage_bg_v1";
    const SQUAD_STAGE_BGS = [
        { id: "elmo_deck", label: "🚂 Khoang Tàu Elmo", img: "assets/bg/bg_gfl2.webp" },
        { id: "elmo_lounge", label: "🛋️ Phòng Chờ Elmo", img: "assets/ln/scenes/elmo_workshop_night.webp" },
        { id: "red_zone", label: "☢️ Vùng Đỏ", img: "assets/ln/scenes/red_zone.webp" },
        { id: "sanctuary", label: "🏡 Sanctuary Hills", img: "assets/ln/scenes/sanctuary_hills.webp" },
        { id: "concord", label: "🏛️ Thị Trấn Concord", img: "assets/ln/scenes/concord_museum.webp" },
        { id: "corvega", label: "🏭 Nhà Máy Corvega", img: "assets/ln/scenes/lexington_corvega.webp" },
        { id: "boston_night", label: "🌃 Đêm Boston", img: "assets/squad_bg/boston_night.jpg" },
        { id: "red_rocket", label: "⛽ Red Rocket", img: "assets/ln/scenes/red_rocket.webp" },
    ];
    function makeEmptySquad() {
        return [
            { dollId: "", weaponId: 0 },
            { dollId: "", weaponId: 0 },
            { dollId: "", weaponId: 0 },
            { dollId: "", weaponId: 0 },
        ];
    }
    function makeDefaultSquadPositions() {
        // Rải 4 bé sang 4 hàng (A/B/C/D) & 4 cột (1..4) khác nhau tránh chồng che tên nhau!
        return [
            { r: 0, c: 0 },
            { r: 1, c: 2 },
            { r: 2, c: 1 },
            { r: 3, c: 3 },
        ];
    }
    function sanitizeSquadPosList(rawList) {
        const defaults = makeDefaultSquadPositions();
        const used = new Set();
        const out = [];
        for (let i = 0; i < 4; i++) {
            const item = Array.isArray(rawList) ? rawList[i] : null;
            let r = item && Number.isInteger(Number(item.r)) ? Math.max(0, Math.min(3, Number(item.r))) : defaults[i].r;
            let c = item && Number.isInteger(Number(item.c)) ? Math.max(0, Math.min(3, Number(item.c))) : defaults[i].c;
            if (used.has(`${r},${c}`)) {
                let found = false;
                for (let rr = 0; rr < 4 && !found; rr++) {
                    for (let cc = 0; cc < 4 && !found; cc++) {
                        if (!used.has(`${rr},${cc}`)) { r = rr; c = cc; found = true; }
                    }
                }
            }
            used.add(`${r},${c}`);
            out.push({ r, c });
        }
        return out;
    }
    const MAX_HISTORY_LEN = 1000;
    const HIST_PAGE_SIZE = 100;
    const defaultLuckStats = { star5Pities: [], wins5050: 0, losses5050: 0, wins7525: 0, losses7525: 0 };
    const defaultState = {
        targetedTickets: 0,
        standardTickets: 0,
        lunchboxes: 0,
        cores: 0,
        dummyCores: 0,
        covenantRings: 0,
        charTargetedPity5: 0,
        charGuaranteedRateUp: false,
        weaponTargetedPity5: 0,
        weaponGuaranteedRateUp: false,
        standardPity5: 0,
        standardTotalPulls: 0,
        standard260Claimed: 0,
        gfl1Pity5: 0,
        gfl1GuaranteedRateUp: false,
        gfl1TargetId: "",
        gfl1Currency: "targeted",
        lunchboxPity5: 0,
        totalPulls: 0,
        lastDailyDate: "",
        dailyShopDate: "",
        dailyShopBought: Object.assign({}, defaultDailyShop),
        patrolCleared: {},
        patrolDailyDate: "",
        patrolDailyUsed: 0,
        expMeta: {
            techScrap: 0,
            unlockedCompanions: ["auto_mr_handy", "auto_assaultron", "auto_sentry"],
            salvagedChassis: {},
            clearedNodesEver: {},
            squadCooldowns: {},
            dailyRunsUsed: 0,
            lastRunDate: "",
            hardcoreLunchboxDate: "",
            overstayLunchboxDate: "",
            seenRelicIds: [],
            quirkTriggerCount: 0,
            selectedTraitId: "",
        },
        weekOffset: 0,
        gfl2Region: "global",
        cutsceneMode: "gfl2",
        selectedBanner: "season5_doll",
        targetedDollTargetId: "",
        seasonDollTargetId: "gfl2_loreley",
        selectiveTargetId: SELECTIVE_DOLL_IDS[0] || "doll_voymastina",
        targetedWeaponTargetId: 0,
        eraWeaponTargetId: 0,
        seasonWeaponTargetId: 315,
        standardSubMode: "doll",
        standardTargetType: "doll",
        standardTargetId: STANDARD_DOLL_5_IDS[0] || "gfl2_qiongjiu",
        pullHistory: [],
        ssrHistory: [],
        ownedDolls: {},
        ownedWeapons: {},
        dollUpgrade: {},
        dollDupes: {},
        weaponUpgrade: {},
        weaponDupes: {},
        trashDiscovered: {},
        trashStock: {},
        prodRes: Object.assign({}, defaultProdRes),
        prodLastTickMs: Date.now(),
        prodMode: "normal",
        prodBays: [null, null, null, null],
        lnClaimedChapters: {},
        oaths: {},
        claimedAchievements: {},
        squads: [makeEmptySquad(), makeEmptySquad(), makeEmptySquad()],
        squadPositions: [makeDefaultSquadPositions(), makeDefaultSquadPositions(), makeDefaultSquadPositions()],
        squadStageBg: "elmo_deck",
        activeSquadIdx: 0,
        luckStats: Object.assign({}, defaultLuckStats, { star5Pities: [] }),
    };

    function getDollUpgType(d) {
        if (!d) return "gfl2";
        if (d.universe === "nikke" || d.game_version === "NIKKE") return "nikke";
        if (d.game_version === "GFL1") return "gfl1";
        return "gfl2";
    }
    function getDollBaseLevel(d) { return getDollUpgType(d) === "gfl1" ? 1 : 0; }
    function getDollMaxLevel(d) {
        const t = getDollUpgType(d);
        if (t === "gfl1") return 5;
        if (t === "nikke") return 10;
        return 6;
    }

    function inferSsrOutcome(note, offRate, luckMeta) {
        if (luckMeta && typeof luckMeta === "object") {
            if (luckMeta.guaranteed) return "Bảo hiểm";
            if (luckMeta.rule === "5050") return luckMeta.won ? "Thắng 50/50" : "Lệch Rate";
            if (luckMeta.rule === "7525") return luckMeta.won ? "Thắng 75/25" : "Lệch Rate";
        }
        const s = String(note || "");
        if (/Bảo hiểm/i.test(s)) return "Bảo hiểm";
        if (/50\/50/i.test(s)) return "Thắng 50/50";
        if (/75\/25/i.test(s)) return "Thắng 75/25";
        if (/Lệch/i.test(s) || offRate) return "Lệch Rate";
        if (/Standard/i.test(s)) return "Standard 5★";
        if (/Lunchbox/i.test(s)) return "Lunchbox 5★";
        if (/Doro/i.test(s)) return "Doro 5★";
        if (/Tự Chọn/i.test(s)) return "Tự Chọn 5★";
        if (/Xưởng/i.test(s) || /Giờ\s+\d/i.test(s)) return "Xưởng 5★";
        return "5★";
    }
    function parsePityFromEntry(h) {
        const p = Number(h && h.pityAt ? h.pityAt : 0);
        if (p > 0) return p;
        const m = String((h && h.note) || "").match(/Pity\s+(\d+)/i);
        return m ? Number(m[1]) : 0;
    }
    function normalizeSsrEntry(h) {
        const pityAt = parsePityFromEntry(h);
        const offRate = Boolean(h && h.offRate);
        const note = String((h && h.note) || "");
        const outcome = String((h && h.outcome) || "").trim() || inferSsrOutcome(note, offRate, null);
        return {
            ts: String((h && h.ts) || ""),
            banner: String((h && h.banner) || ""),
            name: String((h && h.name) || ""),
            kind: String((h && h.kind) || "doll"),
            rarity: 5,
            pityAt,
            outcome,
            note,
            offRate,
        };
    }

    function sanitizeState(raw) {
        const s = Object.assign({}, defaultState, raw || {});
        s.targetedTickets = Math.max(0, Number(s.targetedTickets || 0));
        s.standardTickets = Math.max(0, Number(s.standardTickets || 0));
        s.lunchboxes = Math.max(0, Number(s.lunchboxes || 0));
        s.cores = Math.max(0, Number(s.cores || 0));
        s.dummyCores = Math.max(0, Number(s.dummyCores || 0));
        s.covenantRings = Math.max(0, Number(s.covenantRings || 0));
        s.charTargetedPity5 = Math.max(0, Number(s.charTargetedPity5 || 0));
        s.charGuaranteedRateUp = Boolean(s.charGuaranteedRateUp);
        s.weaponTargetedPity5 = Math.max(0, Number(s.weaponTargetedPity5 || 0));
        s.weaponGuaranteedRateUp = Boolean(s.weaponGuaranteedRateUp);
        s.standardPity5 = Math.max(0, Number(s.standardPity5 || 0));
        s.standardTotalPulls = Math.max(0, Number(s.standardTotalPulls || 0));
        s.standard260Claimed = Math.max(0, Number(s.standard260Claimed || 0));
        s.gfl1Pity5 = Math.max(0, Number(s.gfl1Pity5 || 0));
        s.gfl1GuaranteedRateUp = Boolean(s.gfl1GuaranteedRateUp);
        s.gfl1TargetId = String(s.gfl1TargetId || "");
        s.gfl1Currency = s.gfl1Currency === "standard" ? "standard" : "targeted";
        s.lunchboxPity5 = Math.max(0, Number(s.lunchboxPity5 || 0));
        s.totalPulls = Math.max(0, Number(s.totalPulls || 0));
        s.weekOffset = Number(s.weekOffset || 0) || 0;
        s.gfl2Region = s.gfl2Region === "cn" ? "cn" : "global";
        s.cutsceneMode = ["gfl2", "gfl1"].includes(s.cutsceneMode) ? s.cutsceneMode : "gfl2";
        s.selectedBanner = BANNERS.some((b) => b.id === s.selectedBanner) ? s.selectedBanner : "targeted_doll";
        s.standardTargetType = (s.standardTargetType === "weapon" || s.standardTargetType === "doll")
            ? s.standardTargetType
            : (s.standardSubMode === "weapon" ? "weapon" : "doll");
        if (s.standardTargetType === "weapon") {
            const rawKey = String(s.standardTargetId || "");
            const matchedSlot = STANDARD_WEAPON_SLOTS.find((sl) => String(sl.slotKey) === rawKey || (sl.wid && String(sl.wid) === rawKey));
            if (matchedSlot) {
                s.standardTargetId = matchedSlot.wid ? Number(matchedSlot.wid) : String(matchedSlot.slotKey);
            } else {
                const widNum = Number(s.standardTargetId || 0);
                s.standardTargetId = STANDARD_WEAPON_5_IDS.includes(widNum) ? widNum : (STANDARD_WEAPON_5_IDS[0] || 227);
            }
        } else {
            const didStr = String(s.standardTargetId || "");
            s.standardTargetId = STANDARD_DOLL_5_IDS.includes(didStr) ? didStr : (STANDARD_DOLL_5_IDS[0] || "gfl2_qiongjiu");
        }
        s.standardSubMode = s.standardTargetType;
        s.selectiveTargetId = SELECTIVE_DOLL_IDS.includes(s.selectiveTargetId) ? s.selectiveTargetId : (SELECTIVE_DOLL_IDS[0] || "doll_voymastina");
        s.targetedDollTargetId = String(s.targetedDollTargetId || "");
        s.targetedWeaponTargetId = Number(s.targetedWeaponTargetId || 0) || 0;
        s.eraWeaponTargetId = Number(s.eraWeaponTargetId || 0) || 0;
        s.seasonWeaponTargetId = Number(s.seasonWeaponTargetId || 286) || 286;
        s.pullHistory = Array.isArray(s.pullHistory) ? s.pullHistory.slice(0, MAX_HISTORY_LEN) : [];
        if (raw && Array.isArray(raw.ssrHistory)) {
            s.ssrHistory = raw.ssrHistory.filter((x) => x && typeof x === "object").map(normalizeSsrEntry);
        } else {
            s.ssrHistory = s.pullHistory.filter((h) => h && Number(h.rarity) === 5).map(normalizeSsrEntry);
        }
        if (!s.ssrHistory.length && s.pullHistory.length) {
            const backfilled = s.pullHistory.filter((h) => h && Number(h.rarity) === 5).map(normalizeSsrEntry);
            if (backfilled.length) s.ssrHistory = backfilled;
        }
        s.ownedDolls = (s.ownedDolls && typeof s.ownedDolls === "object") ? s.ownedDolls : {};
        s.ownedWeapons = (s.ownedWeapons && typeof s.ownedWeapons === "object") ? s.ownedWeapons : {};
        s.dollUpgrade = (s.dollUpgrade && typeof s.dollUpgrade === "object") ? Object.assign({}, s.dollUpgrade) : {};
        s.dollDupes = (s.dollDupes && typeof s.dollDupes === "object") ? Object.assign({}, s.dollDupes) : {};
        s.weaponUpgrade = (s.weaponUpgrade && typeof s.weaponUpgrade === "object") ? Object.assign({}, s.weaponUpgrade) : {};
        s.weaponDupes = (s.weaponDupes && typeof s.weaponDupes === "object") ? Object.assign({}, s.weaponDupes) : {};
        s.trashDiscovered = (s.trashDiscovered && typeof s.trashDiscovered === "object") ? s.trashDiscovered : {};
        s.trashStock = (s.trashStock && typeof s.trashStock === "object") ? s.trashStock : {};
        s.dailyShopBought = Object.assign({}, defaultDailyShop, s.dailyShopBought || {});
        s.prodRes = Object.assign({}, defaultProdRes, s.prodRes || {});
        ["mp", "am", "ra", "pa"].forEach((k) => {
            s.prodRes[k] = Math.max(0, Math.min(9999, Math.floor(Number(s.prodRes[k] || 0))));
        });
        const rawTick = Number(s.prodLastTickMs || 0);
        s.prodLastTickMs = (rawTick > 1500000000000 && rawTick <= Date.now() + 60000) ? rawTick : Date.now();
        s.prodMode = s.prodMode === "heavy" ? "heavy" : "normal";
        s.prodBays = Array.isArray(s.prodBays) && s.prodBays.length === 4 ? s.prodBays : [null, null, null, null];
        s.lnClaimedChapters = (s.lnClaimedChapters && typeof s.lnClaimedChapters === "object" && !Array.isArray(s.lnClaimedChapters))
            ? Object.assign({}, s.lnClaimedChapters)
            : {};
        s.patrolCleared = (s.patrolCleared && typeof s.patrolCleared === "object" && !Array.isArray(s.patrolCleared))
            ? Object.assign({}, s.patrolCleared)
            : {};
        s.patrolDailyDate = typeof s.patrolDailyDate === "string" ? s.patrolDailyDate : "";
        s.patrolDailyUsed = Math.max(0, Math.min(3, Math.floor(Number(s.patrolDailyUsed || 0))));
        // V5.4a: Khung Save Code expMeta mở rộng (Xưởng Hậu Cần 4 Kệ · Companion 4 Tầng Lv.1-3 · 6 Mô-đun Elmo · 4 Alt Perk) — tương thích ngược 100% Save Code cũ!
        const rawExp = (raw && raw.expMeta && typeof raw.expMeta === "object" && !Array.isArray(raw.expMeta))
            ? raw.expMeta
            : ((s.expMeta && typeof s.expMeta === "object" && !Array.isArray(s.expMeta)) ? s.expMeta : {});
        const expSchemaVer = Number(rawExp.v || 0);
        const legacyDefaultSig = "auto_assaultron,auto_mr_handy,auto_sentry";
        let cleanUnlockedComps = ["auto_mr_handy"];
        if (Array.isArray(rawExp.unlockedCompanions) && rawExp.unlockedCompanions.length) {
            const uniq = Array.from(new Set(rawExp.unlockedCompanions.map(String).filter(Boolean)));
            const sortedSig = uniq.slice().sort().join(",");
            if (expSchemaVer < 54 && sortedSig === legacyDefaultSig && !(rawExp.salvagedFlags && Object.keys(rawExp.salvagedFlags).length)) {
                cleanUnlockedComps = ["auto_mr_handy"];
            } else {
                if (!uniq.includes("auto_mr_handy")) uniq.unshift("auto_mr_handy");
                cleanUnlockedComps = uniq;
            }
        }
        const cleanCompLevels = {};
        if (rawExp.companionLevels && typeof rawExp.companionLevels === "object" && !Array.isArray(rawExp.companionLevels)) {
            Object.keys(rawExp.companionLevels).forEach((cid) => {
                const lv = Math.max(1, Math.min(3, Math.floor(Number(rawExp.companionLevels[cid] || 1))));
                cleanCompLevels[String(cid)] = lv;
            });
        }
        cleanUnlockedComps.forEach((cid) => {
            if (!cleanCompLevels[cid]) cleanCompLevels[cid] = 1;
        });
        const cleanSalvagedFlags = {};
        if (rawExp.salvagedFlags && typeof rawExp.salvagedFlags === "object" && !Array.isArray(rawExp.salvagedFlags)) {
            Object.keys(rawExp.salvagedFlags).forEach((fk) => {
                if (rawExp.salvagedFlags[fk]) cleanSalvagedFlags[String(fk)] = true;
            });
        }
        const cleanSalvaged = (rawExp.salvagedChassis && typeof rawExp.salvagedChassis === "object" && !Array.isArray(rawExp.salvagedChassis))
            ? Object.assign({}, rawExp.salvagedChassis)
            : {};
        const ELMO_UPG_KEYS = ["pin_cap", "start_caps", "start_kit", "rad_armor", "shop_disc", "scrap_yield"];
        const cleanElmoUpgrades = {};
        const rawUpg = (rawExp.elmoUpgrades && typeof rawExp.elmoUpgrades === "object" && !Array.isArray(rawExp.elmoUpgrades)) ? rawExp.elmoUpgrades : {};
        ELMO_UPG_KEYS.forEach((k) => {
            cleanElmoUpgrades[k] = Math.max(0, Math.min(3, Math.floor(Number(rawUpg[k] || 0))));
        });
        const VALID_ALT_IDS = new Set(["implant_grx_dio", "hematophage_mavis", "hematophage_seras", "hematophage_jeanette"]);
        const cleanSeenAlts = Array.isArray(rawExp.seenAltPerks)
            ? Array.from(new Set(rawExp.seenAltPerks.map(String).filter((id) => VALID_ALT_IDS.has(id))))
            : [];
        const cleanUnlockedAlts = Array.isArray(rawExp.unlockedAltPerks)
            ? Array.from(new Set(rawExp.unlockedAltPerks.map(String).filter((id) => VALID_ALT_IDS.has(id))))
            : [];
        cleanUnlockedAlts.forEach((id) => {
            if (!cleanSeenAlts.includes(id)) cleanSeenAlts.push(id);
        });
        const curWeekK = getIsoWeekKey();
        const curMonthK = getYearMonthKey();
        const rawLogP = (rawExp.logisticsPurchases && typeof rawExp.logisticsPurchases === "object" && !Array.isArray(rawExp.logisticsPurchases))
            ? rawExp.logisticsPurchases
            : {};
        const cleanWeeklyP = {};
        if (rawLogP.weekly && typeof rawLogP.weekly === "object" && !Array.isArray(rawLogP.weekly) && rawLogP.weekly[curWeekK] && typeof rawLogP.weekly[curWeekK] === "object" && !Array.isArray(rawLogP.weekly[curWeekK])) {
            const wOut = {};
            Object.keys(rawLogP.weekly[curWeekK]).forEach((ik) => {
                const n = Math.max(0, Math.floor(Number(rawLogP.weekly[curWeekK][ik] || 0)));
                if (n > 0) wOut[String(ik)] = n;
            });
            cleanWeeklyP[curWeekK] = wOut;
        }
        const cleanMonthlyP = {};
        if (rawLogP.monthly && typeof rawLogP.monthly === "object" && !Array.isArray(rawLogP.monthly) && rawLogP.monthly[curMonthK] && typeof rawLogP.monthly[curMonthK] === "object" && !Array.isArray(rawLogP.monthly[curMonthK])) {
            const mOut = {};
            Object.keys(rawLogP.monthly[curMonthK]).forEach((ik) => {
                const n = Math.max(0, Math.floor(Number(rawLogP.monthly[curMonthK][ik] || 0)));
                if (n > 0) mOut[String(ik)] = n;
            });
            cleanMonthlyP[curMonthK] = mOut;
        }
        const cleanClearedNodes = (rawExp.clearedNodesEver && typeof rawExp.clearedNodesEver === "object" && !Array.isArray(rawExp.clearedNodesEver))
            ? Object.assign({}, rawExp.clearedNodesEver)
            : {};
        const VALID_V2_CHAL = new Set(["lord_death", "beautiful_beatdown", "camel_of_the_mojave", "dine_and_dash", "day_tripper"]);
        const cleanAwakened = Array.isArray(rawExp.awakenedChallenges)
            ? Array.from(new Set(rawExp.awakenedChallenges.map(String).filter((id) => VALID_V2_CHAL.has(id))))
            : [];
        const cleanUnlockedV2 = Array.isArray(rawExp.unlockedV2Challenges)
            ? Array.from(new Set(rawExp.unlockedV2Challenges.map(String).filter((id) => VALID_V2_CHAL.has(id))))
            : [];
        cleanUnlockedV2.forEach((id) => { if (!cleanAwakened.includes(id)) cleanAwakened.push(id); });
        const rawSt = (rawExp.stats && typeof rawExp.stats === "object" && !Array.isArray(rawExp.stats)) ? rawExp.stats : {};
        const rawKbt = (rawSt.killsByType && typeof rawSt.killsByType === "object" && !Array.isArray(rawSt.killsByType)) ? rawSt.killsByType : {};
        const cleanStats = {
            killsByType: {
                super_mutant: Math.max(0, Math.floor(Number(rawKbt.super_mutant || 0))),
                robot: Math.max(0, Math.floor(Number(rawKbt.robot || 0))),
                insect: Math.max(0, Math.floor(Number(rawKbt.insect || 0))),
                animal: Math.max(0, Math.floor(Number(rawKbt.animal || 0))),
                abomination: Math.max(0, Math.floor(Number(rawKbt.abomination || 0))),
            },
            totalKills: Math.max(0, Math.floor(Number(rawSt.totalKills || 0))),
            mysteriousStrangerProcs: Math.max(0, Math.floor(Number(rawSt.mysteriousStrangerProcs || 0))),
            critStreakProcs: Math.max(0, Math.floor(Number(rawSt.critStreakProcs || 0))),
            glitchReboots: Math.max(0, Math.floor(Number(rawSt.glitchReboots || 0))),
            energyDmg: Math.max(0, Math.floor(Number(rawSt.energyDmg || 0))),
            meleeDmg: Math.max(0, Math.floor(Number(rawSt.meleeDmg || 0))),
            closeKills: Math.max(0, Math.floor(Number(rawSt.closeKills || 0))),
            x111OrRadClears: Math.max(0, Math.floor(Number(rawSt.x111OrRadClears || 0))),
            jetUsed: Math.max(0, Math.floor(Number(rawSt.jetUsed || 0))),
            chemsUsed: Math.max(0, Math.floor(Number(rawSt.chemsUsed || 0))),
            vampireKills: Math.max(0, Math.floor(Number(rawSt.vampireKills || 0))),
            healItemsUsed: Math.max(0, Math.floor(Number(rawSt.healItemsUsed || 0))),
            powerArmorKills: Math.max(0, Math.floor(Number(rawSt.powerArmorKills || 0))),
            outpostsCleared: Math.max(0, Math.floor(Number(rawSt.outpostsCleared || 0))),
            outpostsBrokenTactical: Math.max(0, Math.floor(Number(rawSt.outpostsBrokenTactical || 0))),
            campaignsCleared: Array.isArray(rawSt.campaignsCleared) ? Array.from(new Set(rawSt.campaignsCleared.map(String).filter(Boolean))) : [],
            seenEncounters: Array.isArray(rawSt.seenEncounters) ? Array.from(new Set(rawSt.seenEncounters.map(String).filter(Boolean))) : [],
        };
        const cleanSquadCooldowns = {};
        const rawSqCd = (rawExp.squadCooldowns && typeof rawExp.squadCooldowns === "object" && !Array.isArray(rawExp.squadCooldowns))
            ? rawExp.squadCooldowns : {};
        ["0", "1", "2"].forEach((k) => {
            const rec = rawSqCd[k];
            if (rec && typeof rec === "object") {
                const untilVal = Math.floor(Number(rec.until || 0));
                if (untilVal > 0) {
                    cleanSquadCooldowns[k] = {
                        until: untilVal,
                        reason: String(rec.reason || "Bảo trì dã chiến").slice(0, 80),
                    };
                }
            }
        });
        const expLastDate = typeof rawExp.lastRunDate === "string" ? rawExp.lastRunDate : s.patrolDailyDate;
        const expRunsUsed = rawExp.dailyRunsUsed !== undefined
            ? Math.max(0, Math.min(3, Math.floor(Number(rawExp.dailyRunsUsed || 0))))
            : s.patrolDailyUsed;
        s.expMeta = {
            v: 60,
            techScrap: Math.max(0, Math.floor(Number(rawExp.techScrap || 0))),
            unlockedCompanions: cleanUnlockedComps,
            companionLevels: cleanCompLevels,
            salvagedFlags: cleanSalvagedFlags,
            salvagedChassis: cleanSalvaged,
            elmoUpgrades: cleanElmoUpgrades,
            seenAltPerks: cleanSeenAlts,
            unlockedAltPerks: cleanUnlockedAlts,
            awakenedChallenges: cleanAwakened,
            unlockedV2Challenges: cleanUnlockedV2,
            stats: cleanStats,
            logisticsPurchases: { weekly: cleanWeeklyP, monthly: cleanMonthlyP },
            clearedNodesEver: cleanClearedNodes,
            squadCooldowns: cleanSquadCooldowns,
            dailyRunsUsed: expRunsUsed,
            lastRunDate: expLastDate,
            hardcoreLunchboxDate: typeof rawExp.hardcoreLunchboxDate === "string" ? rawExp.hardcoreLunchboxDate : "",
            overstayLunchboxDate: typeof rawExp.overstayLunchboxDate === "string" ? rawExp.overstayLunchboxDate : "",
            seenRelicIds: Array.isArray(rawExp.seenRelicIds)
                ? Array.from(new Set(rawExp.seenRelicIds.map((x) => String(x || "").trim()).filter(Boolean)))
                : [],
            quirkTriggerCount: Math.max(0, Math.floor(Number(rawExp.quirkTriggerCount || 0)) || 0),
            selectedTraitId: typeof rawExp.selectedTraitId === "string" ? rawExp.selectedTraitId.trim() : "",
        };
        s.oaths = (s.oaths && typeof s.oaths === "object" && !Array.isArray(s.oaths)) ? Object.assign({}, s.oaths) : {};
        s.claimedAchievements = (s.claimedAchievements && typeof s.claimedAchievements === "object" && !Array.isArray(s.claimedAchievements))
            ? Object.assign({}, s.claimedAchievements)
            : {};
        const NON_COMBAT_DOLLS = new Set(["doll_mayling"]);
        if (!Array.isArray(s.squads) || s.squads.length !== 3) {
            s.squads = [makeEmptySquad(), makeEmptySquad(), makeEmptySquad()];
        } else {
            s.squads = s.squads.map((sq) => {
                const arr = Array.isArray(sq) ? sq.slice(0, 4) : [];
                while (arr.length < 4) arr.push({ dollId: "", weaponId: 0 });
                return arr.map((sl) => ({
                    dollId: (sl && sl.dollId && !NON_COMBAT_DOLLS.has(sl.dollId) && dollById[sl.dollId] && (s.ownedDolls[sl.dollId] || 0) > 0) ? String(sl.dollId) : "",
                    weaponId: (sl && Number(sl.weaponId) && weaponById[Number(sl.weaponId)] && (s.ownedWeapons[Number(sl.weaponId)] || 0) > 0) ? Number(sl.weaponId) : 0,
                }));
            });
        }
        s.activeSquadIdx = Math.max(0, Math.min(2, Number(s.activeSquadIdx || 0) || 0));
        if (!Array.isArray(s.squadPositions) || s.squadPositions.length !== 3) {
            s.squadPositions = [makeDefaultSquadPositions(), makeDefaultSquadPositions(), makeDefaultSquadPositions()];
        } else {
            s.squadPositions = s.squadPositions.map((posList) => sanitizeSquadPosList(posList));
        }
        let savedBg = s.squadStageBg || "";
        if (!savedBg) {
            try { savedBg = localStorage.getItem(SQUAD_BG_STORAGE_KEY) || ""; } catch (_) {}
        }
        s.squadStageBg = SQUAD_STAGE_BGS.some((b) => b.id === savedBg) ? savedBg : "elmo_deck";
        const rawLuck = (s.luckStats && typeof s.luckStats === "object") ? s.luckStats : {};
        s.luckStats = {
            star5Pities: Array.isArray(rawLuck.star5Pities) ? rawLuck.star5Pities.map((x) => Number(x)).filter((x) => x > 0) : [],
            wins5050: Math.max(0, Number(rawLuck.wins5050 || 0)),
            losses5050: Math.max(0, Number(rawLuck.losses5050 || 0)),
            wins7525: Math.max(0, Number(rawLuck.wins7525 || 0)),
            losses7525: Math.max(0, Number(rawLuck.losses7525 || 0)),
        };

        // Di cư dữ liệu cũ sang kho bản sao & cấp nâng cấp (tương thích Save Code cũ)
        const needDollDupeSeed = !(raw && raw.dollDupes && typeof raw.dollDupes === "object");
        Object.keys(s.ownedDolls).forEach((did) => {
            const cnt = Math.max(0, Number(s.ownedDolls[did] || 0));
            if (cnt <= 0) return;
            const d = dollById[did];
            const minL = getDollBaseLevel(d);
            const maxL = getDollMaxLevel(d);
            const curL = s.dollUpgrade[did] !== undefined ? Number(s.dollUpgrade[did]) : minL;
            s.dollUpgrade[did] = Math.max(minL, Math.min(maxL, Number.isNaN(curL) ? minL : curL));
            if (needDollDupeSeed && cnt > 1) {
                s.dollDupes[did] = cnt - 1;
            } else {
                s.dollDupes[did] = Math.max(0, Number(s.dollDupes[did] || 0));
            }
        });
        const needWeapDupeSeed = !(raw && raw.weaponDupes && typeof raw.weaponDupes === "object");
        Object.keys(s.ownedWeapons).forEach((wid) => {
            const cnt = Math.max(0, Number(s.ownedWeapons[wid] || 0));
            if (cnt <= 0) return;
            const curR = s.weaponUpgrade[wid] !== undefined ? Number(s.weaponUpgrade[wid]) : 1;
            s.weaponUpgrade[wid] = Math.max(1, Math.min(6, Number.isNaN(curR) ? 1 : curR));
            if (needWeapDupeSeed && cnt > 1) {
                s.weaponDupes[wid] = cnt - 1;
            } else {
                s.weaponDupes[wid] = Math.max(0, Number(s.weaponDupes[wid] || 0));
            }
        });
        return s;
    }

    let state = sanitizeState(null);
    try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (raw && typeof raw === "object") {
            state = sanitizeState(raw);
        } else {
            const old = JSON.parse(localStorage.getItem("elmo_gacha_state_v2") || localStorage.getItem("elmo_gacha_state_v1") || "null");
            if (old && typeof old === "object") {
                state = sanitizeState({
                    ownedWeapons: old.ownedWeapons || {},
                    trashDiscovered: old.trashDiscovered || {},
                    trashStock: old.trashStock || {},
                    cores: Number(old.cores || 0),
                    targetedTickets: Number(old.targetedTickets || 0),
                    standardTickets: Number(old.standardTickets || 0),
                    lunchboxes: Number(old.lunchboxes || 0),
                    charTargetedPity5: Number(old.targetedPity5 || 0),
                    standardPity5: Number(old.standardPity5 || 0),
                    standardTotalPulls: Number(old.standardTotalPulls || 0),
                    lunchboxPity5: Number(old.lunchboxPity5 || 0),
                    totalPulls: Number(old.totalPulls || 0),
                    lastDailyDate: old.lastDailyDate || "",
                });
            }
        }
    } catch (_) {}

    function saveState() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
        window.__elmoOwnedWeaponIds = state.ownedWeapons;
        if (typeof window.__elmoSyncOwnedFilterCount === "function") {
            window.__elmoSyncOwnedFilterCount();
        }
        if (window.__elmoAch && typeof window.__elmoAch.evaluate === "function") {
            window.__elmoAch.evaluate(false);
        }
    }

    // === V3.8c: LỰA CHỌN SPRITE CHIBI GFL1 ⇄ GFL2 RIÊNG THEO TỪNG DOLL (LOCALSTORAGE + SAVE CODE) ===
    const DOLL_CHIBI_STYLE_KEY = "elmo_doll_chibi_style_v1";
    function sanitizeDollChibiStyleMap(raw) {
        const out = {};
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
        Object.keys(raw).forEach((k) => {
            const v = String(raw[k] || "").toLowerCase();
            if (v === "gfl1" || v === "gfl2") out[k] = v;
        });
        return out;
    }
    let dollChibiStyleMap = {};
    try {
        const rawStyle = localStorage.getItem(DOLL_CHIBI_STYLE_KEY);
        if (rawStyle) dollChibiStyleMap = sanitizeDollChibiStyleMap(JSON.parse(rawStyle));
    } catch (_) {
        dollChibiStyleMap = {};
    }
    function saveDollChibiStyleMap() {
        try { localStorage.setItem(DOLL_CHIBI_STYLE_KEY, JSON.stringify(dollChibiStyleMap)); } catch (_) {}
    }
    function dollHasDualChibi(d) {
        return Boolean(d && d.chibi_gfl2_static && (d.chibi_anim_idle || d.chibi_gfl1_static));
    }
    function getDollChibiStyle(d) {
        if (!d) return "gfl1";
        if (!dollHasDualChibi(d)) {
            return (d.chibi_gfl2_static && !d.chibi_anim_idle && !d.chibi_gfl1_static) ? "gfl2" : "gfl1";
        }
        const saved = dollChibiStyleMap[d.id];
        if (saved === "gfl1" || saved === "gfl2") return saved;
        return "gfl1";
    }
    function setDollChibiStyle(dollId, style) {
        if (!dollId || (style !== "gfl1" && style !== "gfl2")) return;
        dollChibiStyleMap[dollId] = style;
        saveDollChibiStyleMap();
    }
    function resolveDollChibiVisual(d, isDorothyForm, dorProf) {
        if (isDorothyForm && dorProf) {
            return {
                mode: "dorothy",
                staticSrc: dorProf.chibiImg || "",
                animIdle: "",
                animVictory: "",
                useAnim: false,
                displaySrc: dorProf.chibiImg || "",
                hadIdleCss: true,
                isPortraitMode: false,
            };
        }
        if (!d) {
            return { mode: "gfl1", staticSrc: "", animIdle: "", animVictory: "", useAnim: false, displaySrc: "", hadIdleCss: false, isPortraitMode: false };
        }
        const style = getDollChibiStyle(d);
        if (style === "gfl2" && d.chibi_gfl2_static) {
            return {
                mode: "gfl2",
                staticSrc: d.chibi_gfl2_static,
                animIdle: "",
                animVictory: "",
                useAnim: false,
                displaySrc: d.chibi_gfl2_static,
                hadIdleCss: false,
                isPortraitMode: false,
            };
        }
        const staticSrc = d.chibi_gfl1_static || d.chibi_url || d.portrait_url || d.full_image_url || "";
        const animIdle = d.chibi_anim_idle || "";
        const animVictory = d.chibi_anim_victory || "";
        const animOn = Boolean(window.__elmoChibiAnim && typeof window.__elmoChibiAnim.isActive === "function" && window.__elmoChibiAnim.isActive());
        const useAnim = Boolean(animIdle && animOn);
        const isPort = Boolean(d.chibi_portrait_mode && !d.chibi_gfl1_static && !animIdle);
        return {
            mode: "gfl1",
            staticSrc,
            animIdle,
            animVictory,
            useAnim,
            displaySrc: useAnim ? animIdle : staticSrc,
            hadIdleCss: Boolean(!isPort),
            isPortraitMode: isPort,
        };
    }
    window.__elmoDollChibiStyle = {
        STORAGE_KEY: DOLL_CHIBI_STYLE_KEY,
        hasDual: (d) => dollHasDualChibi(d),
        get: (d) => getDollChibiStyle(d),
        set: (id, style) => setDollChibiStyle(id, style),
        getAll: () => Object.assign({}, dollChibiStyleMap),
    };

    function readArcadeStateDirect() {
        if (typeof window.__elmoExportArcadeState === "function") {
            try { return window.__elmoExportArcadeState(); } catch (_) {}
        }
        try {
            const dRaw = localStorage.getItem("elmo_arcade_daily_v1");
            const cRaw = localStorage.getItem("elmo_arcade_campaign_v41");
            const lRaw = localStorage.getItem("elmo_arcade_lb_hist_v1");
            const mRaw = localStorage.getItem("elmo_arcade_mem_size_v1");
            if (!dRaw && !cRaw && !lRaw && !mRaw) return null;
            return {
                v: "4.1b",
                daily: dRaw ? JSON.parse(dRaw) : null,
                campaign: cRaw ? JSON.parse(cRaw) : null,
                lbHist: lRaw ? JSON.parse(lRaw) : null,
                memScale: mRaw || "normal",
            };
        } catch (_) { return null; }
    }
    function writeArcadeStateDirect(obj) {
        if (!obj || typeof obj !== "object") return;
        if (typeof window.__elmoImportArcadeState === "function") {
            try { window.__elmoImportArcadeState(obj); return; } catch (_) {}
        }
        try {
            if (obj.daily && typeof obj.daily === "object") localStorage.setItem("elmo_arcade_daily_v1", JSON.stringify(obj.daily));
            if (obj.campaign && typeof obj.campaign === "object") localStorage.setItem("elmo_arcade_campaign_v41", JSON.stringify(obj.campaign));
            if (obj.lbHist && typeof obj.lbHist === "object") localStorage.setItem("elmo_arcade_lb_hist_v1", JSON.stringify(obj.lbHist));
            if (obj.memScale === "compact" || obj.memScale === "normal" || obj.memScale === "large") {
                localStorage.setItem("elmo_arcade_mem_size_v1", obj.memScale);
            }
        } catch (_) {}
    }

    function encodeSaveCode(st) {
        const payload = Object.assign({}, st);
        if (window.__elmoAch && typeof window.__elmoAch.exportData === "function") {
            payload.ach = window.__elmoAch.exportData();
        }
        if (typeof window.__elmoExportLnState === "function") {
            payload.ln = window.__elmoExportLnState();
        }
        if (typeof window.__elmoExportRadioState === "function") {
            payload.radio = window.__elmoExportRadioState();
        }
        const arcData = readArcadeStateDirect();
        if (arcData) {
            payload.arcade = arcData;
        }
        if (dollChibiStyleMap && Object.keys(dollChibiStyleMap).length > 0) {
            payload.chibiStyles = Object.assign({}, dollChibiStyleMap);
        }
        const jsonStr = JSON.stringify(payload);
        const bytes = new TextEncoder().encode(jsonStr);
        let bin = "";
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return "ELMO1:" + btoa(bin);
    }

    function decodeSaveCode(codeStr) {
        let s = String(codeStr || "").trim().replace(/\s+/g, "");
        if (!s) throw new Error("Save Code trống!");
        if (s.startsWith("ELMO1:")) s = s.slice(6);
        const bin = atob(s);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const jsonStr = new TextDecoder().decode(bytes);
        const parsed = JSON.parse(jsonStr);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            throw new Error("Dữ liệu Save Code không hợp lệ!");
        }
        const res = sanitizeState(parsed);
        if (parsed.ach && typeof parsed.ach === "object") {
            res._achImport = parsed.ach;
        }
        if (parsed.ln && typeof parsed.ln === "object") {
            res._lnImport = parsed.ln;
        }
        if (parsed.radio && typeof parsed.radio === "object") {
            res._radioImport = parsed.radio;
        }
        if (parsed.arcade && typeof parsed.arcade === "object") {
            res._arcadeImport = parsed.arcade;
        }
        if (parsed.chibiStyles && typeof parsed.chibiStyles === "object") {
            res._chibiStylesImport = sanitizeDollChibiStyleMap(parsed.chibiStyles);
        }
        return res;
    }

    let dailyClaimedNow = false;
    function checkDailyRollover(forceReset = false) {
        const today = todayYMD();
        if (forceReset || state.lastDailyDate !== today) {
            state.targetedTickets += 10;
            state.standardTickets += 10;
            state.lunchboxes += 2;
            state.lastDailyDate = today;
            dailyClaimedNow = true;
        }
        if (forceReset || state.dailyShopDate !== today) {
            state.dailyShopDate = today;
            state.dailyShopBought = Object.assign({}, defaultDailyShop);
        }
        if (forceReset || state.patrolDailyDate !== today) {
            state.patrolDailyDate = today;
            state.patrolDailyUsed = 0;
        }
        if (state.expMeta && (forceReset || state.expMeta.lastRunDate !== today)) {
            state.expMeta.lastRunDate = today;
            state.expMeta.dailyRunsUsed = 0;
        }
        saveState();
    }
    checkDailyRollover(false);

    // === HỆ THỐNG NÂNG CẤP TRÙNG LẶP CHUẨN 4 GAME (GFL2 V0–V6 · GFL1 x1–x5 · NIKKE MLB/CORE · WEAPON R1–R6) ===
    function getDollLevel(d) {
        if (!d) return 0;
        const base = getDollBaseLevel(d);
        if (!(state.ownedDolls[d.id] > 0)) return base;
        const raw = state.dollUpgrade[d.id];
        if (raw === undefined) return base;
        return Math.max(base, Math.min(getDollMaxLevel(d), Number(raw)));
    }
    function isDollMaxed(d) {
        if (!d || !(state.ownedDolls[d.id] > 0)) return false;
        return getDollLevel(d) >= getDollMaxLevel(d);
    }
    function getDollNextCost(d) {
        if (!d || !(state.ownedDolls[d.id] > 0) || isDollMaxed(d)) return null;
        const type = getDollUpgType(d);
        const lvl = getDollLevel(d);
        if (type === "gfl2") {
            return { dupes: 1, dummyCores: 0, nextLabel: `V${lvl + 1}` };
        }
        if (type === "gfl1") {
            const step = Math.max(0, Math.min(3, lvl - 1));
            const dupes = [1, 1, 2, 3][step];
            const coreTable = d.rarity === 5 ? [15, 15, 30, 45] : [9, 9, 18, 27];
            return { dupes, dummyCores: coreTable[step], nextLabel: `x${lvl + 1}` };
        }
        const nextLabel = lvl === 0 ? "LB1 ★" : (lvl === 1 ? "LB2 ★★" : (lvl === 2 ? "MLB ★★★" : `Core +${lvl - 2}`));
        return { dupes: 1, dummyCores: 0, nextLabel };
    }
    function formatDollLevel(d, compact = true) {
        const type = getDollUpgType(d);
        const lvl = getDollLevel(d);
        if (type === "gfl2") return compact ? `V${lvl}` : (lvl >= 6 ? "V6 (MAX)" : `V${lvl} / V6`);
        if (type === "gfl1") return compact ? `x${lvl}` : (lvl >= 5 ? "x5 (MAX)" : `x${lvl} / x5`);
        if (lvl === 0) return compact ? "LB0" : "LB0";
        if (lvl === 1) return compact ? "★" : "LB1 ★";
        if (lvl === 2) return compact ? "★★" : "LB2 ★★";
        if (lvl === 3) return compact ? "MLB" : "MLB ★★★";
        const c = lvl - 3;
        return compact ? `C+${c}` : (c >= 7 ? "Core +7 (MAX)" : `Core +${c}`);
    }
    function canUpgradeDoll(d) {
        if (!d || !(state.ownedDolls[d.id] > 0)) return false;
        const cost = getDollNextCost(d);
        if (!cost) return false;
        const dupes = state.dollDupes[d.id] || 0;
        if (dupes >= cost.dupes) return true;
        if (cost.dummyCores > 0 && state.dummyCores >= cost.dummyCores) return true;
        return false;
    }
    function renderDollUpgradeBadgeHtml(d) {
        if (!d || !(state.ownedDolls[d.id] > 0)) return "";
        const type = getDollUpgType(d);
        const maxed = isDollMaxed(d);
        const ready = canUpgradeDoll(d);
        const txt = formatDollLevel(d, true) + (ready ? " ▲" : "");
        return `<span class="upg-badge ${type} ${maxed ? "max" : ""} ${ready ? "ready" : ""}" title="${esc(formatDollLevel(d, false))}">${esc(txt)}</span>`;
    }

    function getWeaponLevel(wid) {
        if (!(state.ownedWeapons[wid] > 0)) return 1;
        const raw = state.weaponUpgrade[wid];
        if (raw === undefined) return 1;
        return Math.max(1, Math.min(6, Number(raw)));
    }
    function isWeaponMaxed(wid) { return (state.ownedWeapons[wid] > 0) && getWeaponLevel(wid) >= 6; }
    function canUpgradeWeapon(wid) {
        return (state.ownedWeapons[wid] > 0) && !isWeaponMaxed(wid) && (state.weaponDupes[wid] || 0) >= 1;
    }
    function renderWeaponUpgradeBadgeHtml(wid) {
        if (!(state.ownedWeapons[wid] > 0)) return "";
        const lvl = getWeaponLevel(wid);
        const maxed = lvl >= 6;
        const ready = canUpgradeWeapon(wid);
        return `<span class="upg-badge weap ${maxed ? "max" : ""} ${ready ? "ready" : ""}" title="Calibration R${lvl}/R6 · Bản sao dư: ${state.weaponDupes[wid] || 0}">R${lvl}${ready ? " ▲" : ""}</span>`;
    }

    function buildDollUpgradePanelHtml(d) {
        const owned = state.ownedDolls[d.id] || 0;
        const type = getDollUpgType(d);
        const lvl = getDollLevel(d);
        const maxed = isDollMaxed(d);
        const dupes = state.dollDupes[d.id] || 0;
        const cost = getDollNextCost(d);

        if (!owned) {
            const sysName = type === "gfl2" ? "Fortification V0 → V6" : (type === "gfl1" ? "Dummy Link x1 → x5" : "Limit Break & Core Enhancement");
            const unownedNote = d.gacha_excluded
                ? `<span class="upg-note" style="color:#fbbf24; font-weight:700;">🏆 ${esc(d.obtain_hint || "Thưởng Thành Tựu Arcade")}</span>`
                : `<span class="upg-note">Chưa sở hữu</span>`;
            return `
                <div class="upg-panel ${type}">
                    <div class="upg-head">
                        <span class="upg-title">${sysName}</span>
                        ${unownedNote}
                    </div>
                </div>
            `;
        }

        if (type === "gfl2") {
            const segs = Array.from({ length: 6 }, (_, i) => {
                const on = lvl >= (i + 1);
                return `<div class="upg-seg ${on ? "on-gfl2" : ""}">S${i + 1}</div>`;
            }).join("");
            const maxNote = d.gacha_excluded
                ? "★ ĐẠT TỐI ĐA V6 — Bản sao dư từ Thành Tựu tự đổi +30 Mảnh!"
                : "★ ĐẠT TỐI ĐA V6 — Quay trùng thưởng gấp đôi Mảnh (×2)!";
            const upgHint = d.gacha_excluded
                ? `🏆 ${esc(d.obtain_hint || "Mở khóa & nâng MAX V6 qua 7 Thành Tựu Trạm Elmo")}`
                : "Chuẩn GFL2: chỉ nâng bằng bản sao trùng (Gacha / đổi 300 Mảnh)";
            return `
                <div class="upg-panel gfl2">
                    <div class="upg-head">
                        <span class="upg-title">FORTIFICATION <span class="upg-badge gfl2 ${maxed ? "max" : ""}">${esc(formatDollLevel(d, false))}</span></span>
                        <span class="upg-stock-chip">Bản sao: <strong style="color:#ffb38a;">${dupes}</strong></span>
                    </div>
                    <div class="upg-seg-bar cols-6">${segs}</div>
                    <div class="upg-actions">
                        ${maxed
                            ? `<span class="upg-note" style="color:#fde047; font-weight:700;">${maxNote}</span>`
                            : `<button type="button" class="upg-btn" data-upg-doll="${esc(d.id)}" data-upg-method="dupe" ${dupes >= 1 ? "" : "disabled"}>Nâng ${esc(cost.nextLabel)} (1 Bản sao)</button>
                               <span class="upg-note">${upgHint}</span>`}
                    </div>
                </div>
            `;
        }

        if (type === "gfl1") {
            const segs = Array.from({ length: 5 }, (_, i) => {
                const on = lvl >= (i + 1);
                return `<div class="upg-seg ${on ? "on-gfl1" : ""}">x${i + 1}</div>`;
            }).join("");
            return `
                <div class="upg-panel gfl1">
                    <div class="upg-head">
                        <span class="upg-title">DUMMY LINK <span class="upg-badge gfl1 ${maxed ? "max" : ""}">${esc(formatDollLevel(d, false))}</span></span>
                        <div style="display:flex; gap:6px; flex-wrap:wrap;">
                            <span class="upg-stock-chip">Bản sao: <strong style="color:#fef08a;">${dupes}</strong></span>
                            <span class="upg-stock-chip">${ico("gfl1_dummy_core", "sm")} Core: <strong style="color:#fef08a;">${state.dummyCores}</strong></span>
                        </div>
                    </div>
                    <div class="upg-seg-bar cols-5">${segs}</div>
                    <div class="upg-actions">
                        ${maxed
                            ? `<span class="upg-note" style="color:#fef08a; font-weight:700;">★ ĐẠT TỐI ĐA DUMMY LINK x5 — Quay trùng thưởng gấp đôi Mảnh (×2)!</span>`
                            : `<button type="button" class="upg-btn" data-upg-doll="${esc(d.id)}" data-upg-method="dupe" ${dupes >= cost.dupes ? "" : "disabled"}>Nâng ${esc(cost.nextLabel)} (${cost.dupes} Bản sao)</button>
                               <button type="button" class="upg-btn gfl1-core" data-upg-doll="${esc(d.id)}" data-upg-method="core" ${state.dummyCores >= cost.dummyCores ? "" : "disabled"}>${ico("gfl1_dummy_core", "sm")} Dùng ${cost.dummyCores} Dummy Core</button>`}
                    </div>
                </div>
            `;
        }

        // NIKKE (Doro): Limit Break (3★ MLB) + Core Enhancement (+1..+7 MAX)
        const lbStars = Array.from({ length: 3 }, (_, i) =>
            `<span class="nikke-star ${lvl >= (i + 1) ? "lit" : ""}">★</span>`
        ).join("");
        const coreSegs = Array.from({ length: 7 }, (_, i) => {
            const on = lvl >= (4 + i);
            return `<div class="upg-seg ${on ? "on-nikke" : ""}">+${i + 1}</div>`;
        }).join("");
        return `
            <div class="upg-panel nikke">
                <div class="upg-head">
                    <span class="upg-title" style="color:#f9a8d4;">NIKKE LIMIT BREAK &amp; CORE <span class="upg-badge nikke ${maxed ? "max" : ""}">${esc(formatDollLevel(d, false))}</span></span>
                    <span class="upg-stock-chip" style="border-color:rgba(255,77,148,0.45);">Bản sao: <strong style="color:#f9a8d4;">${dupes}</strong></span>
                </div>
                <div class="nikke-stars-row">
                    <span style="font-family:var(--font-mono); font-size:10.5px; color:#f9a8d4; font-weight:700;">LIMIT BREAK:</span>
                    <span>${lbStars}</span>
                    ${lvl >= 3 ? `<span class="upg-badge nikke max">MLB</span>` : `<span class="upg-note">(${lvl}/3 MLB)</span>`}
                </div>
                <div class="upg-seg-bar cols-7">${coreSegs}</div>
                <div class="upg-actions">
                    ${maxed
                        ? `<span class="upg-note" style="color:#f9a8d4; font-weight:700;">★ CORE MAX (+7) — Quay trùng thưởng gấp đôi Mảnh (×2)!</span>`
                        : `<button type="button" class="upg-btn nikke-btn" data-upg-doll="${esc(d.id)}" data-upg-method="dupe" ${dupes >= 1 ? "" : "disabled"}>Nâng ${esc(cost.nextLabel)} (1 Bản sao)</button>
                           <span class="upg-note">3 bản sao = MLB ★★★ · 7 bản sao tiếp = Core +7 MAX</span>`}
                </div>
            </div>
        `;
    }

    function performDollUpgrade(dollId, method) {
        const d = dollById[dollId];
        if (!d || !(state.ownedDolls[d.id] > 0)) return;
        const cost = getDollNextCost(d);
        if (!cost) return;
        if (method === "core") {
            if (cost.dummyCores <= 0 || state.dummyCores < cost.dummyCores) {
                notify(`Chưa đủ ${cost.dummyCores} Dummy Core!`);
                return;
            }
            state.dummyCores -= cost.dummyCores;
        } else {
            const dupes = state.dollDupes[d.id] || 0;
            if (dupes < cost.dupes) {
                notify(`Chưa đủ ${cost.dupes} bản sao trùng!`);
                return;
            }
            state.dollDupes[d.id] = dupes - cost.dupes;
        }
        state.dollUpgrade[d.id] = getDollLevel(d) + 1;
        saveState();
        renderHud();
        renderStageBanner();
        if (activeGachaSub === "shop") renderTradingPost();
        if (activeGachaSub === "prod") renderProduction();
        if (activeGachaSub === "dex") renderDex();
        playSfx(d.universe === "gfl1" ? "gfl1" : "gfl2");
        notify(`★ Nâng cấp thành công ${d.name} lên ${formatDollLevel(d, false)}!`);
        openDollDossierModal(d.id, false);
    }

    function renderWeaponUpgradePanel(wid, hostEl) {
        if (!hostEl) return;
        const w = weaponById[wid];
        if (!w) { hostEl.innerHTML = ""; return; }
        const owned = state.ownedWeapons[wid] || 0;
        if (!owned) {
            hostEl.innerHTML = "";
            return;
        }
        const lvl = getWeaponLevel(wid);
        const maxed = lvl >= 6;
        const dupes = state.weaponDupes[wid] || 0;
        const segs = Array.from({ length: 6 }, (_, i) => {
            const on = lvl >= (i + 1);
            const cls = on ? (maxed ? "on-weap-max" : "on-weap") : "";
            return `<div class="upg-seg ${cls}">R${i + 1}</div>`;
        }).join("");

        hostEl.innerHTML = `
            <div class="upg-panel weap">
                <div class="upg-head">
                    <span class="upg-title">WEAPON CALIBRATION <span class="upg-badge weap ${maxed ? "max" : ""}">R${lvl}${maxed ? " (MAX)" : " / R6"}</span></span>
                    <span class="upg-stock-chip">Đã quay: x${owned} &middot; Bản sao nâng: <strong style="color:#7dd3fc;">${dupes}</strong></span>
                </div>
                <div class="upg-seg-bar cols-6">${segs}</div>
                <div class="upg-actions">
                    ${maxed
                        ? `<span class="upg-note" style="color:#fde047; font-weight:700;">★ ĐẠT TỐI ĐA CALIBRATION R6 — Quay trùng thưởng gấp đôi Mảnh (×2)!</span>`
                        : `<button type="button" class="upg-btn weap-btn" id="btnWeapCalUpgrade" ${dupes >= 1 ? "" : "disabled"}>Nâng Cấp R${lvl} → R${lvl + 1} (1 Bản sao)</button>
                           <span class="upg-note">Cần 5 bản sao trùng (tổng 6 khẩu) để max R6</span>`}
                </div>
            </div>
        `;
        const btn = hostEl.querySelector("#btnWeapCalUpgrade");
        if (btn) {
            btn.addEventListener("click", () => {
                if ((state.weaponDupes[wid] || 0) < 1 || getWeaponLevel(wid) >= 6) return;
                state.weaponDupes[wid] = (state.weaponDupes[wid] || 0) - 1;
                state.weaponUpgrade[wid] = getWeaponLevel(wid) + 1;
                saveState();
                renderHud();
                renderStageBanner();
                if (activeGachaSub === "dex") renderDex();
                playSfx(w.universe || "gfl2");
                notify(`★ Hiệu chuẩn ${w.display_title || w.raw_heading} lên R${state.weaponUpgrade[wid]}!`);
                renderWeaponUpgradePanel(wid, hostEl);
            });
        }
    }

    window.__elmoGetWeaponUpgradeInfo = function (wid) {
        const owned = state.ownedWeapons[wid] || 0;
        const level = getWeaponLevel(wid);
        const dupes = state.weaponDupes[wid] || 0;
        return { owned, level, dupes, canUpgrade: owned > 0 && level < 6 && dupes >= 1 };
    };
    window.__elmoRenderWeaponUpgradePanel = renderWeaponUpgradePanel;

    // === HỆ THỐNG NHẠC NỀN (PLAYLIST 6 BÀI KHO KHÍ TÀI + PLAYLIST 4 BÀI KHÔNG LỜI TAB TRUYỆN + BGM GACHA) & AUDIO DUCKING ===
    let bgmEnabled = true;
    let bgmVolume = 0.35;
    let gachaBgmPref = "shop_gacha";
    let armoryBgmTrackId = ARMORY_PLAYLIST[0] ? ARMORY_PLAYLIST[0].id : "refitting_room";
    let storyBgmTrackId = STORY_PLAYLIST[0] ? STORY_PLAYLIST[0].id : "story_refitting";
    try {
        const be = localStorage.getItem(BGM_EN_KEY);
        if (be !== null) bgmEnabled = be === "1";
        const bv = parseFloat(localStorage.getItem(BGM_VOL_KEY) || "0.35");
        if (!Number.isNaN(bv) && bv >= 0 && bv <= 1) bgmVolume = bv;
        const bp = localStorage.getItem(BGM_PREF_KEY);
        if (bp && ["shop_gacha", "gfl2", "gfl1"].includes(bp)) gachaBgmPref = bp;
        const at = localStorage.getItem(ARMORY_BGM_KEY);
        if (at && ARMORY_PLAYLIST.some((t) => t.id === at)) {
            armoryBgmTrackId = at;
        } else if (at) {
            try { localStorage.setItem(ARMORY_BGM_KEY, armoryBgmTrackId); } catch (_) {}
        }
        const st = localStorage.getItem(STORY_BGM_KEY);
        if (st && STORY_PLAYLIST.some((t) => t.id === st)) {
            storyBgmTrackId = st;
        } else if (st) {
            try { localStorage.setItem(STORY_BGM_KEY, storyBgmTrackId); } catch (_) {}
        }
    } catch (_) {}

    const BGM_LABELS = {
        refitting: "Refitting Room",
        shop_gacha: "ShopGacha",
        gfl2: "GFL2 Theme",
        gfl1: "GFL1 X5",
        fallout: "Fallout Jazz",
    };

    const bgmAudio = new Audio();
    bgmAudio.loop = true;
    bgmAudio.preload = "metadata";
    let currentBgmKey = "";
    let activeMainTab = "armory";
    let activeGachaSub = "summon";
    let bgmDuckLevel = 1.0;
    let bgmFadeTimer = null;
    let bgmCrossfadeSeq = 0;
    let sceneBgmOverride = null; // { src, label } khi đang đọc Hồi Chính Truyện bật "🎵 Cảnh: BẬT"
    let pendingAutoplayResume = false;     // true khi trình duyệt chặn autoplay (NotAllowedError) -> tự kích lại ở lần chạm/click kế tiếp
    const LN_SCENE_BGM_STORAGE_KEY = "elmo_ln_scene_bgm_v1";

    function isLnSceneBgmEnabled() {
        if (typeof window.__elmoGetLnSceneBgmEnabled === "function") {
            return Boolean(window.__elmoGetLnSceneBgmEnabled());
        }
        try {
            const raw = localStorage.getItem(LN_SCENE_BGM_STORAGE_KEY);
            return raw === null ? true : raw === "1";
        } catch (_) {
            return true;
        }
    }

    function releaseLnSceneBgmForUserRadio(showToast = true) {
        const wasEnabled = isLnSceneBgmEnabled();
        const hadOverride = Boolean(sceneBgmOverride);
        if (!wasEnabled && !hadOverride) return false;
        sceneBgmOverride = null;
        if (typeof window.__elmoSetLnSceneBgmEnabled === "function") {
            window.__elmoSetLnSceneBgmEnabled(false, { skipApply: true });
        } else {
            try { localStorage.setItem(LN_SCENE_BGM_STORAGE_KEY, "0"); } catch (_) {}
            const btn = document.getElementById("lnSceneBgmToggleBtn");
            if (btn) {
                btn.textContent = "🔇 Cảnh: TẮT";
                btn.classList.add("off");
            }
        }
        if (typeof window.__elmoSetSceneBgm === "function") {
            window.__elmoSetSceneBgm(null, "", { skipSync: true });
        }
        if (wasEnabled && showToast) {
            notify("📻 Đã chuyển sang Pip-Radio xuyên suốt (tắt Nhạc theo cảnh)");
            return true;
        }
        return wasEnabled;
    }
    const failedArmoryTracks = new Set();
    const failedStoryTracks = new Set();
    const failedSceneTracks = new Set();
    const failedRadioTracks = new Set();

    // === TRẠNG THÁI ELMO PIP-RADIO & CUSTOM PLAYLIST (LƯU localStorage + Save Code) ===
    let radioChannel = "auto";      // "auto" | "gfl2" | "gfl1" | "fo3" | "fnv" | "fo4" | "custom"
    let radioPlayMode = "loop_list"; // "loop_list" | "loop_one" | "shuffle"
    let radioTrackId = "";
    let radioCustomIds = [];
    let radioViewChannel = "gfl2";
    let radioIsSeeking = false;
    try {
        const rawRadio = JSON.parse(localStorage.getItem(RADIO_STORAGE_KEY) || "null");
        if (rawRadio && typeof rawRadio === "object") {
            if (typeof rawRadio.channel === "string" && ["auto", "gfl2", "gfl1", "fo3", "fnv", "fo4", "custom"].includes(rawRadio.channel)) {
                radioChannel = rawRadio.channel;
            }
            if (typeof rawRadio.playMode === "string" && ["loop_list", "loop_one", "shuffle"].includes(rawRadio.playMode)) {
                radioPlayMode = rawRadio.playMode;
            }
            if (typeof rawRadio.trackId === "string" && RADIO_TRACK_BY_ID[rawRadio.trackId]) {
                radioTrackId = rawRadio.trackId;
            }
            if (Array.isArray(rawRadio.customIds)) {
                radioCustomIds = rawRadio.customIds.filter((id) => Boolean(RADIO_TRACK_BY_ID[id]));
            }
        }
    } catch (_) {}
    radioViewChannel = radioChannel === "auto" ? "gfl2" : radioChannel;
    let showWaitingRadioSlots = false;
    const localRadioObjectUrls = [];
    let savedRadioResume = { key: "", time: 0 };

    // Vùng Khóa Nhạc Gốc (MIỄN NHIỄM 100% với Pip-Radio): Chiêu Mộ (summon), Trading Post (shop), Xưởng Chế Tạo (prod)
    function isGachaLockedAudioZone() {
        return activeMainTab === "gacha" && (activeGachaSub === "summon" || activeGachaSub === "shop" || activeGachaSub === "prod");
    }

    function saveRadioState() {
        try {
            const persistCustomIds = radioCustomIds.filter((id) => !(RADIO_TRACK_BY_ID[id] && RADIO_TRACK_BY_ID[id].isLocal));
            const persistTrackId = (RADIO_TRACK_BY_ID[radioTrackId] && RADIO_TRACK_BY_ID[radioTrackId].isLocal) ? "" : radioTrackId;
            localStorage.setItem(RADIO_STORAGE_KEY, JSON.stringify({
                channel: radioChannel,
                playMode: radioPlayMode,
                trackId: persistTrackId,
                customIds: persistCustomIds,
            }));
        } catch (_) {}
    }

    window.__elmoExportRadioState = function () {
        return {
            channel: radioChannel,
            playMode: radioPlayMode,
            trackId: radioTrackId,
            customIds: radioCustomIds.slice(),
        };
    };
    window.__elmoImportRadioState = function (obj) {
        if (!obj || typeof obj !== "object") return;
        if (typeof obj.channel === "string" && ["auto", "gfl2", "gfl1", "fo3", "fnv", "fo4", "custom"].includes(obj.channel)) {
            radioChannel = obj.channel;
        }
        if (typeof obj.playMode === "string" && ["loop_list", "loop_one", "shuffle"].includes(obj.playMode)) {
            radioPlayMode = obj.playMode;
        }
        if (typeof obj.trackId === "string" && RADIO_TRACK_BY_ID[obj.trackId]) {
            radioTrackId = obj.trackId;
        }
        if (Array.isArray(obj.customIds)) {
            radioCustomIds = obj.customIds.filter((id) => Boolean(RADIO_TRACK_BY_ID[id]));
        }
        radioViewChannel = radioChannel === "auto" ? "gfl2" : radioChannel;
        saveRadioState();
        syncBgmUiAndAudio(false);
        renderPipRadioModal();
    };

    function getPlayableTracksForChannel(chId) {
        if (chId === "custom") {
            return radioCustomIds
                .map((id) => RADIO_TRACK_BY_ID[id])
                .filter((t) => t && t.available && !failedRadioTracks.has(t.id));
        }
        return RADIO_TRACKS.filter((t) => t.channel === chId && t.available && !failedRadioTracks.has(t.id));
    }

    function getActiveRadioTrack() {
        if (radioChannel === "auto") return null;
        const list = getPlayableTracksForChannel(radioChannel);
        if (!list.length) return null;
        const hit = list.find((t) => t.id === radioTrackId);
        if (hit) return hit;
        radioTrackId = list[0].id;
        return list[0];
    }

    function stepRadioTrack(delta = 1, silent = false) {
        if (radioChannel === "auto") {
            if (activeMainTab === "story") stepStoryTrack(delta, silent);
            else stepArmoryTrack(delta, silent);
            return;
        }
        const list = getPlayableTracksForChannel(radioChannel);
        if (!list.length) return;
        let nextTrack;
        if (radioPlayMode === "shuffle" && list.length > 1) {
            const cands = list.filter((t) => t.id !== radioTrackId);
            nextTrack = cands[Math.floor(Math.random() * cands.length)] || list[0];
        } else {
            const curIdx = Math.max(0, list.findIndex((t) => t.id === radioTrackId));
            nextTrack = list[(curIdx + delta + list.length) % list.length];
        }
        radioTrackId = nextTrack.id;
        saveRadioState();
        currentBgmKey = "";
        syncBgmUiAndAudio(false);
        renderPipRadioModal();
        if (!silent) notify(`📻 Pip-Radio: ${nextTrack.title}`);
    }

    function formatAudioTime(sec) {
        if (!Number.isFinite(sec) || sec < 0) return "0:00";
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${String(s).padStart(2, "0")}`;
    }

    function playModeMeta(mode) {
        if (mode === "loop_one") return { icon: "🔂", label: "🔂 Loop 1 bài" };
        if (mode === "shuffle") return { icon: "🔀", label: "🔀 Shuffle" };
        return { icon: "🔁", label: "🔁 Loop List" };
    }

    // Kênh phát riêng cho Voice Chip / Holotape / SFX đặc trưng trong Chính Truyện
    const cueAudio = new Audio();
    cueAudio.preload = "none";
    let activeCueSrc = "";
    let activeCueBtn = null;

    function clearCueBtnState() {
        if (activeCueBtn) {
            activeCueBtn.classList.remove("playing");
            if (activeCueBtn.classList.contains("ln-comp-chip")) {
                const nameEl = activeCueBtn.querySelector(".ln-comp-name");
                if (nameEl && activeCueBtn.dataset.origNameHtml) {
                    nameEl.innerHTML = activeCueBtn.dataset.origNameHtml;
                }
            } else if (activeCueBtn.dataset.origLabel) {
                activeCueBtn.textContent = activeCueBtn.dataset.origLabel;
            }
            activeCueBtn = null;
        }
    }

    function stopCueAudio(restoreBgm = true) {
        try {
            cueAudio.onended = null;
            cueAudio.onerror = null;
            cueAudio.pause();
            cueAudio.removeAttribute("src");
            cueAudio.load();
        } catch (_) {}
        activeCueSrc = "";
        clearCueBtnState();
        if (restoreBgm && typeof window.__elmoDuckBgm === "function") window.__elmoDuckBgm(false);
    }

    window.__elmoStopCueAudio = stopCueAudio;
    window.__elmoPlayCueAudio = function (src, btnEl) {
        if (!src) return;
        // Nếu bấm lại đúng nút đang phát -> dừng gọn và phục hồi BGM 100%
        if (activeCueSrc === src && !cueAudio.paused) {
            stopCueAudio(true);
            return;
        }
        stopCueAudio(false);
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        const cfg = (typeof window.__elmoGetAudioConfig === "function") ? window.__elmoGetAudioConfig() : { enabled: true, volume: 0.7 };
        if (!cfg.enabled || cfg.volume <= 0) {
            notify("🔇 Đang tắt SFX — hãy bật nút 🔊 SFX ở thanh trên để nghe Voice Chip / Holotape!");
            return;
        }
        activeCueSrc = src;
        if (btnEl) {
            btnEl.classList.add("playing");
            if (btnEl.classList.contains("ln-comp-chip")) {
                // TUYỆT ĐỐI KHÔNG ghi đè btnEl.textContent (tránh phá ảnh Chibi & HTML con!)
                const nameEl = btnEl.querySelector(".ln-comp-name");
                if (nameEl) {
                    if (!btnEl.dataset.origNameHtml) btnEl.dataset.origNameHtml = nameEl.innerHTML;
                    const baseName = (btnEl.dataset.lnCompName || nameEl.textContent || "").replace(/\s*[🔊⏹].*$/, "").trim();
                    nameEl.innerHTML = `${baseName} <span class="ln-comp-spk-active">⏹</span>`;
                }
            } else if (btnEl.classList.contains("ln-cue-btn")) {
                if (!btnEl.dataset.origLabel) btnEl.dataset.origLabel = btnEl.textContent;
                btnEl.textContent = "⏹ Đang phát...";
            }
            activeCueBtn = btnEl;
        }
        try {
            cueAudio.volume = Math.max(0.05, Math.min(1, cfg.volume));
            cueAudio.src = src;
            cueAudio.currentTime = 0;
            if (typeof window.__elmoDuckBgm === "function") window.__elmoDuckBgm("voice");
            cueAudio.onended = () => {
                stopCueAudio(true);
            };
            cueAudio.onerror = () => {
                stopCueAudio(true);
                notify(`⚠️ Chưa tìm thấy file âm thanh: ${src}`);
            };
            const p = cueAudio.play();
            if (p && typeof p.catch === "function") {
                p.catch(() => {
                    stopCueAudio(true);
                });
            }
        } catch (_) {
            stopCueAudio(true);
        }
    };

    function getArmoryTrackObj(trackId) {
        return ARMORY_PLAYLIST.find((t) => t.id === (trackId || armoryBgmTrackId)) || ARMORY_PLAYLIST[0];
    }
    function getStoryTrackObj(trackId) {
        return STORY_PLAYLIST.find((t) => t.id === (trackId || storyBgmTrackId)) || STORY_PLAYLIST[0];
    }

    function stepArmoryTrack(delta, silent = false) {
        if (!ARMORY_PLAYLIST.length) return;
        const curIdx = Math.max(0, ARMORY_PLAYLIST.findIndex((t) => t.id === armoryBgmTrackId));
        const nextIdx = (curIdx + delta + ARMORY_PLAYLIST.length) % ARMORY_PLAYLIST.length;
        const nextTrack = ARMORY_PLAYLIST[nextIdx];
        armoryBgmTrackId = nextTrack.id;
        try { localStorage.setItem(ARMORY_BGM_KEY, armoryBgmTrackId); } catch (_) {}
        syncBgmUiAndAudio();
        if (!silent) notify(`🎵 Nhạc nền Kho Khí Tài: ${nextTrack.title}`);
    }

    function stepStoryTrack(delta, silent = false) {
        if (!STORY_PLAYLIST.length) return;
        // Người dùng chủ động bấm đổi bài trên thanh BGM -> nhả override nhạc theo cảnh
        sceneBgmOverride = null;
        const curIdx = Math.max(0, STORY_PLAYLIST.findIndex((t) => t.id === storyBgmTrackId));
        const nextIdx = (curIdx + delta + STORY_PLAYLIST.length) % STORY_PLAYLIST.length;
        const nextTrack = STORY_PLAYLIST[nextIdx];
        storyBgmTrackId = nextTrack.id;
        try { localStorage.setItem(STORY_BGM_KEY, storyBgmTrackId); } catch (_) {}
        currentBgmKey = "";
        syncBgmUiAndAudio(false);
        if (!silent) notify(`🎵 Nhạc nền Tab Truyện (Không lời): ${nextTrack.title}`);
    }

    function handleArmoryTrackMissing(track) {
        if (!track || activeMainTab !== "armory") return;
        failedArmoryTracks.add(track.id);
        notify(`⚠️ Thiếu file assets/bgm/${track.filename} — tự chuyển sang bài kế tiếp!`);
        const curIdx = Math.max(0, ARMORY_PLAYLIST.findIndex((t) => t.id === track.id));
        for (let step = 1; step < ARMORY_PLAYLIST.length; step++) {
            const cand = ARMORY_PLAYLIST[(curIdx + step) % ARMORY_PLAYLIST.length];
            if (!failedArmoryTracks.has(cand.id) && cand.available !== false) {
                armoryBgmTrackId = cand.id;
                try { localStorage.setItem(ARMORY_BGM_KEY, armoryBgmTrackId); } catch (_) {}
                currentBgmKey = "";
                syncBgmUiAndAudio();
                return;
            }
        }
    }

    function handleStoryTrackMissing(track) {
        if (!track || activeMainTab !== "story") return;
        failedStoryTracks.add(track.id);
        const curIdx = Math.max(0, STORY_PLAYLIST.findIndex((t) => t.id === track.id));
        for (let step = 1; step < STORY_PLAYLIST.length; step++) {
            const cand = STORY_PLAYLIST[(curIdx + step) % STORY_PLAYLIST.length];
            if (!failedStoryTracks.has(cand.id) && cand.available !== false) {
                storyBgmTrackId = cand.id;
                try { localStorage.setItem(STORY_BGM_KEY, storyBgmTrackId); } catch (_) {}
                currentBgmKey = "";
                syncBgmUiAndAudio();
                return;
            }
        }
    }

    function isStoryTabVisible() {
        const sv = document.getElementById("storyView");
        if (sv && !sv.classList.contains("hidden")) return true;
        return activeMainTab === "story";
    }

    function safePlayBgmAudio() {
        try {
            const p = bgmAudio.play();
            if (p && typeof p.then === "function") {
                p.then(() => {
                    pendingAutoplayResume = false;
                }).catch((err) => {
                    // TUYỆT ĐỐI không đẩy vào failedSceneTracks khi trình duyệt chặn autoplay (NotAllowedError / AbortError)
                    if (!err || err.name === "NotAllowedError" || err.name === "AbortError") {
                        pendingAutoplayResume = true;
                    }
                });
            }
        } catch (_) {
            pendingAutoplayResume = true;
        }
    }

    bgmAudio.addEventListener("error", () => {
        // Chỉ đánh dấu lỗi file thật (404 / decode / network), KHÔNG khóa oan khi bị abort do đổi bài nhanh!
        const mediaErr = bgmAudio.error;
        if (mediaErr && mediaErr.code === 1) return; // MEDIA_ERR_ABORTED
        if (isStoryTabVisible() && sceneBgmOverride && sceneBgmOverride.src) {
            if (currentBgmKey === `scene:${sceneBgmOverride.src}` && mediaErr && mediaErr.code >= 2) {
                failedSceneTracks.add(sceneBgmOverride.src);
                sceneBgmOverride = null;
                currentBgmKey = "";
                syncBgmUiAndAudio();
            }
            return;
        }
        if (!isGachaLockedAudioZone() && radioChannel !== "auto") {
            const rt = getActiveRadioTrack();
            if (rt && !failedRadioTracks.has(rt.id)) {
                failedRadioTracks.add(rt.id);
                stepRadioTrack(1, true);
                return;
            }
        }
        if (activeMainTab === "armory") {
            const tr = getArmoryTrackObj();
            if (tr && !failedArmoryTracks.has(tr.id)) handleArmoryTrackMissing(tr);
        } else if (isStoryTabVisible()) {
            const tr = getStoryTrackObj();
            if (tr && !failedStoryTracks.has(tr.id)) handleStoryTrackMissing(tr);
        }
    });

    bgmAudio.addEventListener("ended", () => {
        if (!bgmEnabled || bgmVolume <= 0) return;
        if (isStoryTabVisible() && sceneBgmOverride && sceneBgmOverride.src) {
            bgmAudio.currentTime = 0;
            safePlayBgmAudio();
            return;
        }
        if (radioPlayMode === "loop_one") {
            bgmAudio.currentTime = 0;
            safePlayBgmAudio();
            return;
        }
        if (!isGachaLockedAudioZone() && radioChannel !== "auto") {
            stepRadioTrack(1, true);
            return;
        }
        if (activeMainTab === "armory") {
            if (radioPlayMode === "shuffle" && ARMORY_PLAYLIST.length > 1) {
                const avail = ARMORY_PLAYLIST.filter((t) => t.available !== false && !failedArmoryTracks.has(t.id) && t.id !== armoryBgmTrackId);
                if (avail.length) {
                    armoryBgmTrackId = avail[Math.floor(Math.random() * avail.length)].id;
                    try { localStorage.setItem(ARMORY_BGM_KEY, armoryBgmTrackId); } catch (_) {}
                    currentBgmKey = "";
                    syncBgmUiAndAudio();
                    return;
                }
            }
            stepArmoryTrack(1, true);
        } else if (activeMainTab === "story" && !sceneBgmOverride) {
            if (radioPlayMode === "shuffle" && STORY_PLAYLIST.length > 1) {
                const avail = STORY_PLAYLIST.filter((t) => t.available !== false && !failedStoryTracks.has(t.id) && t.id !== storyBgmTrackId);
                if (avail.length) {
                    storyBgmTrackId = avail[Math.floor(Math.random() * avail.length)].id;
                    try { localStorage.setItem(STORY_BGM_KEY, storyBgmTrackId); } catch (_) {}
                    currentBgmKey = "";
                    syncBgmUiAndAudio();
                    return;
                }
            }
            stepStoryTrack(1, true);
        } else {
            bgmAudio.currentTime = 0;
            safePlayBgmAudio();
        }
    });

    function syncPipRadioSeekUi() {
        const modal = document.getElementById("pipRadioModal");
        if (!modal || !modal.classList.contains("open")) return;
        const seek = document.getElementById("prSeekBar");
        const curEl = document.getElementById("prCurTime");
        const durEl = document.getElementById("prDurTime");
        const dur = Number.isFinite(bgmAudio.duration) && bgmAudio.duration > 0 ? bgmAudio.duration : 0;
        const cur = Number.isFinite(bgmAudio.currentTime) ? bgmAudio.currentTime : 0;
        if (curEl) curEl.textContent = formatAudioTime(cur);
        if (durEl) durEl.textContent = formatAudioTime(dur);
        if (seek && !radioIsSeeking) {
            seek.value = dur > 0 ? String(Math.round((cur / dur) * 1000)) : "0";
        }
    }
    bgmAudio.addEventListener("timeupdate", syncPipRadioSeekUi);
    bgmAudio.addEventListener("loadedmetadata", syncPipRadioSeekUi);
    bgmAudio.addEventListener("play", () => { syncPipRadioDeckUi(); });
    bgmAudio.addEventListener("pause", () => { syncPipRadioDeckUi(); });

    let gachaPullThemeBanner = null;
    let inGachaSession = false;
    let expeditionBgmMode = "lobby"; // "lobby" | "battle" | "boss"

    function resolveExpeditionBgmSpec(mode) {
        const m = (mode === "battle" || mode === "boss") ? mode : "lobby";
        const expBgm = (window.__ELMO_EXPEDITION_DATA && window.__ELMO_EXPEDITION_DATA.bgm) || null;
        const list = (expBgm && Array.isArray(expBgm[m]) && expBgm[m].length) ? expBgm[m] : null;
        const defaults = {
            lobby: { path: "assets/bgm/refitting_room.mp3", title: "GFL2 Refitting Room" },
            battle: { path: "assets/bgm/ost_gfl2/gfl2_one_hit_kill.mp3", title: "GFL2 — One-Hit Kill" },
            boss: { path: "assets/bgm/ost_gfl2/gfl2_aphelion.mp3", title: "GFL2 — Aphelion" },
        };
        const chosen = list ? list[0] : defaults[m];
        const chanLbl = m === "boss"
            ? "Tự động · Trận Boss Vùng Đỏ"
            : (m === "battle" ? "Tự động · Giao Tranh Viễn Chinh" : "Tự động · Trạm Elmo");
        return {
            key: `hub:${m}:${chosen.path}`,
            src: chosen.path,
            label: chosen.title,
            fullTitle: chosen.title,
            artist: "Vanguard Sound · Elmo Expedition",
            channelLabel: chanLbl,
            channelIcon: "assets/icons/ui/squad_shield.webp",
            armoryTrack: null,
            storyTrack: null,
            isScene: false,
            isRadio: false,
        };
    }

    function desiredBgmSpec() {
        const lockedZone = isGachaLockedAudioZone();
        const inStory = isStoryTabVisible();
        // ƯU TIÊN SỐ 1: Khi đang đọc Hồi Chính Truyện LN và công tắc "🎵 Cảnh: BẬT" đang bật ->
        // Nhạc cảnh riêng của Hồi ghi đè Pip-Radio / BGM chung. Nếu Hồi không có nhạc cảnh hoặc Cảnh: TẮT (sceneBgmOverride === null),
        // tự động rơi êm về Pip-Radio / Story BGM chung (KHÔNG bao giờ im tiếng).
        if (inStory && sceneBgmOverride && sceneBgmOverride.src && !failedSceneTracks.has(sceneBgmOverride.src)) {
            return {
                key: `scene:${sceneBgmOverride.src}`,
                src: sceneBgmOverride.src,
                label: sceneBgmOverride.label || "Scene Ambient",
                fullTitle: sceneBgmOverride.label || "Scene Ambient",
                artist: "Chính Truyện Ambient",
                channelLabel: "Nhạc Theo Cảnh LN",
                channelIcon: "assets/icons/ui/book.webp",
                armoryTrack: null,
                storyTrack: null,
                isScene: true,
                isRadio: false,
            };
        }
        if (!lockedZone && radioChannel !== "auto") {
            const rt = getActiveRadioTrack();
            if (rt) {
                const chObj = RADIO_CHANNELS.find((c) => c.id === radioChannel);
                return {
                    key: `radio:${rt.id}`,
                    src: rt.src,
                    label: rt.title,
                    artist: rt.artist || (chObj ? chObj.fullName : "Elmo Pip-Radio"),
                    channelLabel: chObj ? chObj.label : "Pip-Radio",
                    channelIcon: (chObj && chObj.icon) ? chObj.icon : "assets/icons/ui/radio.webp",
                    armoryTrack: null,
                    storyTrack: null,
                    isScene: false,
                    isRadio: true,
                    radioTrack: rt,
                };
            }
        }
        if (activeMainTab === "armory" || activeMainTab === "oath") {
            const tr = getArmoryTrackObj();
            return {
                key: `armory:${tr.id}`,
                src: `assets/bgm/${tr.filename}`,
                label: tr.shortTitle,
                fullTitle: tr.title,
                artist: "Vanguard Sound · GFL2 OST",
                channelLabel: activeMainTab === "oath" ? "Tự động · Sảnh Thệ Ước" : "Tự động · Kho Khí Tài",
                channelIcon: activeMainTab === "oath" ? "assets/icons/arcade/tab_oath_hall.webp" : "assets/icons/ui/elmo_crest.webp",
                armoryTrack: tr,
                storyTrack: null,
                isScene: false,
                isRadio: false,
            };
        }
        if (inStory) {
            const str = getStoryTrackObj();
            return { key: `story:${str.id}`, src: `assets/bgm/${str.filename}`, label: str.shortTitle, fullTitle: str.title, artist: "Nhạc Không Lời Tab Truyện", channelLabel: "Tự động · Tab Truyện", channelIcon: "assets/icons/ui/book.webp", armoryTrack: null, storyTrack: str, isScene: false, isRadio: false };
        }
        if (activeMainTab === "hub") {
            return resolveExpeditionBgmSpec(expeditionBgmMode);
        }
        // V4.5: Khóa luồng nhạc Gacha chuẩn Sunborn:
        // - Griffin Legacy & Xưởng Chế Tạo (prod): giữ BGMS.gfl1 (gfl1_gacha.mp3)
        // - Vault-Tec Lunchbox: giữ BGMS.fallout (fallout_shelter.mp3)
        // - Đang trong phiên Gacha (inGachaSession === true, kể cả trên #gResultOverlay & bấm Quay tiếp): phát BGMS.gfl2 (gfl2_gacha.mp3)
        // - Khi ở sân khấu Banner (!inGachaSession — sau khi bấm nút × thoát #gResultOverlay) hoặc Trading Post (shop): phát BGMS.shop_gacha (gfl2_shop_gacha.mp3)
        if (activeGachaSub === "prod" || (activeGachaSub === "summon" && state.selectedBanner === "griffin_legacy")) {
            return { key: "gfl1", src: BGMS.gfl1, label: BGM_LABELS.gfl1, fullTitle: "Griffin & Kryuger X5 Procurement", artist: "Vanguard Sound · GFL1 OST", channelLabel: lockedZone ? "🔒 Nhạc gốc · GFL1" : "Tự động · GFL1", channelIcon: "assets/icons/factions/gfl1.webp", armoryTrack: null, storyTrack: null, isScene: false, isRadio: false };
        }
        if (activeGachaSub === "summon" && state.selectedBanner === "lunchbox") {
            return { key: "fallout", src: BGMS.fallout, label: BGM_LABELS.fallout, fullTitle: "Vault-Tec Lunchbox Jazz", artist: "Fallout Shelter OST", channelLabel: lockedZone ? "🔒 Nhạc gốc · Fallout" : "Tự động · Fallout", channelIcon: "assets/icons/factions/fo4.webp", armoryTrack: null, storyTrack: null, isScene: false, isRadio: false };
        }
        if (activeGachaSub === "summon" && inGachaSession) {
            return { key: "gfl2", src: BGMS.gfl2, label: BGM_LABELS.gfl2, fullTitle: "Neural Integration (GFL2 Gacha)", artist: "Vanguard Sound · GFL2 OST", channelLabel: lockedZone ? "🔒 Nhạc gốc · Phiên Chiêu Mộ" : "Tự động · Phiên Chiêu Mộ", channelIcon: "assets/icons/factions/gfl2.webp", armoryTrack: null, storyTrack: null, isScene: false, isRadio: false };
        }
        return { key: "shop_gacha", src: BGMS.shop_gacha, label: BGM_LABELS.shop_gacha, fullTitle: "Procurement & Trading Post", artist: "Vanguard Sound · GFL2 OST", channelLabel: lockedZone ? "🔒 Nhạc gốc · Trading Post / Chiêu Mộ" : "Tự động · Chiêu Mộ", channelIcon: "assets/icons/factions/gfl2.webp", armoryTrack: null, storyTrack: null, isScene: false, isRadio: false };
    }

    function applyBgmResumeTime(spec) {
        if (!spec || !spec.isRadio) return;
        if (savedRadioResume.key !== spec.key || !(savedRadioResume.time > 0.5)) return;
        const targetSec = savedRadioResume.time;
        savedRadioResume = { key: "", time: 0 };
        const seekNow = () => {
            try {
                const dur = Number.isFinite(bgmAudio.duration) ? bgmAudio.duration : 0;
                bgmAudio.currentTime = (dur > 1) ? Math.min(targetSec, dur - 0.5) : targetSec;
            } catch (_) {}
        };
        if (bgmAudio.readyState >= 1) seekNow();
        else bgmAudio.addEventListener("loadedmetadata", seekNow, { once: true });
    }

    function fadeBgmVolumeTo(targetVol, durationMs = 340, onDone = null) {
        if (bgmFadeTimer) { clearInterval(bgmFadeTimer); bgmFadeTimer = null; }
        const startVol = bgmAudio.volume;
        const steps = 12;
        const stepMs = Math.max(16, Math.round(durationMs / steps));
        let cur = 0;
        bgmFadeTimer = setInterval(() => {
            cur += 1;
            const t = Math.min(1, cur / steps);
            try { bgmAudio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t)); } catch (_) {}
            if (cur >= steps) {
                clearInterval(bgmFadeTimer);
                bgmFadeTimer = null;
                if (typeof onDone === "function") onDone();
            }
        }, stepMs);
    }

    let bgmPendingSwap = null;
    function crossfadeBgmTo(spec, totalMs = 400) {
        const mySeq = ++bgmCrossfadeSeq;
        const halfMs = Math.max(120, Math.round(totalMs / 2));
        const swapAndFadeIn = () => {
            bgmPendingSwap = null;
            if (mySeq !== bgmCrossfadeSeq) return;
            currentBgmKey = spec.key;
            bgmAudio.src = spec.src;
            bgmAudio.currentTime = 0;
            applyBgmResumeTime(spec);
            try { bgmAudio.volume = 0.001; } catch (_) {}
            safePlayBgmAudio();
            fadeBgmVolumeTo(bgmVolume * bgmDuckLevel, halfMs);
        };
        if (!bgmAudio.paused && currentBgmKey) {
            bgmPendingSwap = swapAndFadeIn;
            fadeBgmVolumeTo(0, halfMs, swapAndFadeIn);
        } else {
            bgmPendingSwap = null;
            swapAndFadeIn();
        }
    }

    window.__elmoSetSceneBgm = function (src, label, opts = {}) {
        const o = (opts && typeof opts === "object") ? opts : {};
        if (!src) {
            const hadScene = Boolean(sceneBgmOverride) || Boolean(currentBgmKey && currentBgmKey.startsWith("scene:"));
            sceneBgmOverride = null;
            if (o.skipSync) return;
            if (hadScene) {
                // Nhả ghi đè nhạc theo cảnh -> trả quyền phát 100% về cho Elmo Pip-Radio / BGM chung (KHÔNG pause BGM!)
                syncBgmUiAndAudio(Boolean(o.crossfade));
            } else if (isStoryTabVisible()) {
                // Chỉ đồng bộ nhãn thanh BGM, giữ nguyên bài Pip-Radio / Story BGM đang phát liền mạch đúng giây hiện tại
                syncBgmUiAndAudio(false);
            }
            return;
        }
        // Khi bật lại thủ công -> xóa trạng thái lỗi tạm (nếu có) và tự bật BGM tổng êm ái nếu đang tắt
        if (o.userReEnabled) {
            failedSceneTracks.delete(src);
            if (!bgmEnabled || bgmVolume <= 0) {
                bgmEnabled = true;
                if (bgmVolume <= 0) bgmVolume = 0.35;
                try {
                    localStorage.setItem(BGM_EN_KEY, "1");
                    localStorage.setItem(BGM_VOL_KEY, String(bgmVolume));
                } catch (_) {}
                notify("🎵 Đã tự mở lại BGM tổng để phát nhạc nền của Hồi này!");
            }
        }
        if (failedSceneTracks.has(src)) {
            const hadScene = Boolean(sceneBgmOverride) || Boolean(currentBgmKey && currentBgmKey.startsWith("scene:"));
            sceneBgmOverride = null;
            if (hadScene && !o.skipSync) syncBgmUiAndAudio(true);
            return;
        }
        const sameSrc = Boolean(sceneBgmOverride && sceneBgmOverride.src === src && currentBgmKey === `scene:${src}` && !bgmAudio.paused);
        sceneBgmOverride = { src, label: label || "Scene Ambient" };
        if (isStoryTabVisible()) {
            activeMainTab = "story";
            if (!sameSrc || o.userReEnabled) {
                syncBgmUiAndAudio(!o.userReEnabled);
            } else {
                const sTrackEl = document.getElementById("storyBgmTrackName");
                if (sTrackEl && label) {
                    sTrackEl.textContent = `🎬 ${label}`;
                    sTrackEl.title = `Nhạc theo cảnh: ${label} (${src})`;
                }
                syncPipRadioDeckUi();
            }
        }
    };

    function syncPipRadioDeckUi() {
        const spec = desiredBgmSpec();
        const pct = Math.round(bgmVolume * 100);
        const nowT = document.getElementById("prNowTitle");
        const nowCh = document.getElementById("prNowChannelBadge");
        const nowArt = document.getElementById("prNowArtist");
        const playBtn = document.getElementById("prPlayPauseBtn");
        const modeBtn = document.getElementById("prModeBtn");
        const prVol = document.getElementById("prVolumeSlider");
        const prPct = document.getElementById("prVolumePct");
        if (nowT) nowT.textContent = spec.fullTitle || spec.label || "Elmo Pip-Radio";
        if (nowCh) {
            const ico = spec.channelIcon ? `<img class="ui-icon-img sm" src="${esc(spec.channelIcon)}" alt="" aria-hidden="true">` : "";
            nowCh.innerHTML = `${ico}${esc(spec.channelLabel || "Tự động")}`;
        }
        if (nowArt) nowArt.textContent = spec.artist || "MBV Elmo Audio Deck";
        if (playBtn) playBtn.textContent = (bgmEnabled && !bgmAudio.paused) ? "⏸ Tạm dừng" : "▶ Phát";
        if (modeBtn) modeBtn.textContent = playModeMeta(radioPlayMode).label;
        if (prVol) prVol.value = String(pct);
        if (prPct) prPct.textContent = `${pct}%`;
        syncPipRadioSeekUi();
    }

    function renderPipRadioModal() {
        const modal = document.getElementById("pipRadioModal");
        const tabsEl = document.getElementById("prChannelTabs");
        const listEl = document.getElementById("prTrackList");
        const sumEl = document.getElementById("prListSummary");
        const clrBtn = document.getElementById("prClearCustomBtn");
        const toggleWaitBtn = document.getElementById("prToggleWaitingBtn");
        const srchEl = document.getElementById("prSearchInput");
        if (!modal || !tabsEl || !listEl) return;

        // Cập nhật đồng bộ theme màu & ảnh nền đài đang chọn lên khung Modal Pip-Radio
        const activeThemeKey = radioViewChannel || radioChannel || "auto";
        modal.dataset.stationTheme = activeThemeKey;
        const dlgEl = modal.querySelector(".pr-dialog");
        if (dlgEl) dlgEl.dataset.stationTheme = activeThemeKey;

        syncPipRadioDeckUi();
        const spec = desiredBgmSpec();
        const customSet = new Set(radioCustomIds);

        tabsEl.innerHTML = RADIO_CHANNELS.map((ch) => {
            const isSel = (ch.id === "auto" && radioChannel === "auto" && radioViewChannel === "auto") || (ch.id === radioViewChannel);
            const isPlayingCh = ch.id === radioChannel;
            let cntTxt = "";
            if (ch.id === "custom") {
                cntTxt = `<span class="pr-ch-cnt">${radioCustomIds.length}</span>`;
            } else if (ch.id !== "auto") {
                const av = RADIO_TRACKS.filter((t) => t.channel === ch.id && t.available).length;
                cntTxt = `<span class="pr-ch-cnt">${av}</span>`;
            }
            const dot = isPlayingCh ? `<span style="color:${esc(ch.accent || "#34d399")}; font-size:9px; line-height:1;">●</span>` : "";
            const icoHtml = ch.icon ? `<img class="ui-icon-img sm" src="${esc(ch.icon)}" alt="" aria-hidden="true">` : "";
            return `<button type="button" class="pr-ch-btn ${isSel ? "active" : ""}" data-pr-ch="${esc(ch.id)}" style="--pr-acc:${esc(ch.accent || "#34d399")}">${dot}${icoHtml}<span>${esc(ch.label)}</span>${cntTxt}</button>`;
        }).join("");

        if (clrBtn) clrBtn.style.display = (radioViewChannel === "custom" && radioCustomIds.length > 0) ? "inline-flex" : "none";

        if (radioViewChannel === "auto") {
            if (toggleWaitBtn) toggleWaitBtn.style.display = "none";
            if (sumEl) sumEl.textContent = "Đang bật chế độ Tự động đổi nhạc theo khu vực (Kho Khí Tài / Chiêu Mộ / Truyện LN)";
            listEl.innerHTML = `
                <div style="padding:16px; border-radius:10px; border:1px solid rgba(251,191,36,0.35); background:rgba(251,191,36,0.08); color:#fef3c7; font-size:13px; line-height:1.65;">
                    <div style="font-family:var(--font-mono); font-size:11px; font-weight:700; color:#fbbf24; margin-bottom:6px;">🎛️ CHẾ ĐỘ TỰ ĐỘNG THEO KHU VỰC (AUTO-CONTEXT)</div>
                    • <strong>Kho Khí Tài:</strong> Phát playlist nhạc nền Elmo (Refitting Room, Your Story, Zucchero Café...).<br>
                    • <strong>Chiêu Mộ / Trading Post / Xưởng:</strong> Luôn giữ cứng nhạc gốc đặc trưng của từng khu vực (miễn nhiễm Pip-Radio).<br>
                    • <strong>Chính Truyện LN:</strong> Tự động chuyển êm sang nhạc Ambient riêng của từng Hồi (GFL2 trên tàu Elmo × Fallout 4 ngoài đất hoang).<br><br>
                    👉 Chọn kênh bất kỳ phía trên hoặc bấm <strong>📂 Nạp nhạc cục bộ (.mp3/.ogg)</strong> để nạp thẳng nhạc từ máy PC vào Custom Playlist!
                </div>
            `;
            return;
        }

        const q = String((srchEl && srchEl.value) || "").trim().toLowerCase();
        let viewTracks = [];
        if (radioViewChannel === "custom") {
            viewTracks = radioCustomIds.map((id) => RADIO_TRACK_BY_ID[id]).filter(Boolean);
        } else {
            viewTracks = RADIO_TRACKS.filter((t) => t.channel === radioViewChannel);
        }
        if (q) {
            viewTracks = viewTracks.filter((t) => `${t.title} ${t.artist} ${t.src}`.toLowerCase().includes(q));
        }

        const playable = viewTracks.filter((t) => t.available);
        const waiting = viewTracks.filter((t) => !t.available);
        if (toggleWaitBtn) {
            if (waiting.length > 0 && radioViewChannel !== "custom") {
                toggleWaitBtn.style.display = "inline-flex";
                toggleWaitBtn.textContent = showWaitingRadioSlots
                    ? `🙈 Ẩn khe chờ (${waiting.length})`
                    : `👁️ Hiện khe chờ (${waiting.length})`;
            } else {
                toggleWaitBtn.style.display = "none";
            }
        }
        if (sumEl) {
            sumEl.textContent = radioViewChannel === "custom"
                ? `${playable.length} bài trong Custom Playlist`
                : `Sẵn sàng phát ngay: ${playable.length} bài${(waiting.length && showWaitingRadioSlots) ? ` · Đang hiện ${waiting.length} khe chờ` : ""}`;
        }

        if (!viewTracks.length) {
            listEl.innerHTML = radioViewChannel === "custom"
                ? `<div class="empty-state" style="padding:26px 14px;"><h3>Custom Playlist đang trống</h3><p>Hãy bấm nút <strong>📂 Nạp nhạc cục bộ (.mp3/.ogg)</strong> ở thanh trên để chọn nhạc từ máy PC, hoặc bấm biểu tượng <strong>☆</strong> ở các bài trong các đài <strong>GFL2 OST</strong> / <strong>GFL1 OST</strong> / <strong>FO3 GNR</strong> / <strong>FNV Radio</strong> / <strong>FO4 DCR</strong>!</p></div>`
                : `<div class="empty-state" style="padding:26px 14px;"><h3>Không tìm thấy bài hát khớp từ khóa</h3></div>`;
            return;
        }

        const renderPlayableRow = (t) => {
            const isCur = spec.src === t.src;
            const starred = customSet.has(t.id);
            const srcLabel = t.isLocal ? "File cục bộ (PC)" : t.src;
            return `
                <div class="pr-track-row playable ${isCur ? "playing" : ""}" data-pr-play="${esc(t.id)}">
                    <div class="pr-track-main">
                        <div class="pr-track-title">${isCur ? "🔊 " : (t.isLocal ? "💿 " : "🎵 ")}${esc(t.title)}</div>
                        <div class="pr-track-meta">${esc(t.artist)} · ${esc(srcLabel)}</div>
                    </div>
                    <button type="button" class="pr-star-btn ${starred ? "starred" : ""}" data-pr-star="${esc(t.id)}" title="${starred ? "Gỡ khỏi Custom Playlist" : "Thêm vào Custom Playlist"}">${starred ? "★" : "☆"}</button>
                </div>
            `;
        };
        const renderWaitingRow = (t) => `
            <div class="pr-track-row waiting" title="Thả file vào đúng đường dẫn này hoặc chạy tools/extract_fo4_radio.py rồi rebuild">
                <div class="pr-track-main">
                    <div class="pr-track-title">📁 ${esc(t.title)}</div>
                    <div class="pr-track-meta">${esc(t.artist)} · Khe chờ: <code>${esc(t.src)}</code></div>
                </div>
                <span class="pr-wait-pill">Chờ thả .mp3</span>
            </div>
        `;

        let htmlOut = playable.map(renderPlayableRow).join("");
        if (!playable.length && waiting.length && !showWaitingRadioSlots) {
            htmlOut = `
                <div class="empty-state" style="padding:22px 16px;">
                    <h3>Kênh này chưa có file .mp3 sẵn trong thư mục</h3>
                    <p>Đang ẩn gọn <strong>${waiting.length} khe chờ</strong> để giao diện sạch sẽ. Chỉ huy có thể bấm <strong>📂 Nạp nhạc cục bộ (.mp3/.ogg)</strong> để phát ngay nhạc từ PC, dùng script <code>tools/extract_fo4_radio.py</code> gom nhạc từ <code>Fallout4 - Sounds.ba2</code>, hoặc bấm nút <strong>👁️ Hiện khe chờ file (${waiting.length} bài)</strong> ở góc trên để xem checklist!</p>
                </div>
            `;
        } else if (waiting.length && showWaitingRadioSlots) {
            htmlOut += `<div class="pr-section-sep">📂 KHE NHẠC CHỜ THẢ FILE .MP3 (${waiting.length} BÀI — XEM <code>assets/bgm/RADIO_PLAYLIST_CHECKLIST.txt</code> HOẶC CHẠY <code>tools/extract_fo4_radio.py</code>)</div>`;
            htmlOut += waiting.map(renderWaitingRow).join("");
        }
        listEl.innerHTML = htmlOut;
    }

    function openPipRadioModal() {
        if (isGachaLockedAudioZone()) {
            notify("🔒 Khu vực Chiêu Mộ / Trading Post / Xưởng luôn giữ nhạc gốc riêng — hãy chuyển sang Sổ Sưu Tầm, Đội Hình, Kho Khí Tài hoặc Truyện Elmo để mở Pip-Radio!");
            return;
        }
        const modal = document.getElementById("pipRadioModal");
        if (!modal) return;
        radioViewChannel = radioChannel === "auto" ? "gfl2" : radioChannel;
        renderPipRadioModal();
        modal.classList.add("open");
        playUiSfx("modal_open");
        if (window.__elmoAch) window.__elmoAch.record("radio_open", radioChannel);
    }
    function closePipRadioModal() {
        const modal = document.getElementById("pipRadioModal");
        if (modal) modal.classList.remove("open");
        playUiSfx("modal_close");
    }
    window.__elmoOpenPipRadio = openPipRadioModal;

    function syncBgmUiAndAudio(useCrossfade = false) {
        const lockedZone = isGachaLockedAudioZone();
        const spec = desiredBgmSpec();
        const pct = Math.round(bgmVolume * 100);
        const curArmoryTrack = getArmoryTrackObj();
        const curStoryTrack = getStoryTrackObj();
        const isRadioMode = Boolean(spec.isRadio);
        const modeIco = playModeMeta(radioPlayMode).icon;

        // Khi bước vào Vùng Khóa Nhạc Gốc hoặc bị Nhạc Cảnh LN ghi đè từ bài Pip-Radio đang phát ->
        // lưu lại mốc thời gian để phát tiếp mượt mà khi quay ra hoặc tắt Nhạc Cảnh!
        if ((lockedZone || spec.isScene) && currentBgmKey && currentBgmKey.startsWith("radio:")) {
            const curT = Number.isFinite(bgmAudio.currentTime) ? bgmAudio.currentTime : 0;
            savedRadioResume = { key: currentBgmKey, time: curT };
            if (lockedZone) {
                const prMod = document.getElementById("pipRadioModal");
                if (prMod && prMod.classList.contains("open")) prMod.classList.remove("open");
            }
        }

        // Cập nhật thuộc tính loop theo 3 chế độ phát (Loop 1 / Loop List / Shuffle / Scene LN)
        bgmAudio.loop = (radioPlayMode === "loop_one") || Boolean(spec.isScene) || (!isRadioMode && activeMainTab === "gacha");

        const gBtn = document.getElementById("gBgmToggleBtn");
        const gRadioBtn = document.getElementById("gRadioOpenBtn");
        const gSl = document.getElementById("gBgmVolume");
        const gPct = document.getElementById("gBgmVolPct");
        if (gBtn) {
            gBtn.textContent = bgmEnabled ? "BGM ON" : "BGM OFF";
            gBtn.classList.toggle("muted", !bgmEnabled);
            gBtn.setAttribute("aria-pressed", bgmEnabled ? "true" : "false");
        }
        if (gRadioBtn) {
            if (lockedZone) {
                gRadioBtn.textContent = "🔒 Nhạc gốc";
                gRadioBtn.disabled = true;
                gRadioBtn.classList.add("locked-zone");
                gRadioBtn.title = "Chiêu Mộ / Trading Post / Xưởng luôn giữ nhạc gốc riêng";
            } else {
                gRadioBtn.disabled = false;
                gRadioBtn.classList.remove("locked-zone");
                const rLabel = isRadioMode ? `${spec.label.slice(0, 14)}${spec.label.length > 14 ? "…" : ""}` : "Radio";
                gRadioBtn.innerHTML = `<img class="ui-icon-img sm" src="assets/icons/ui/radio.webp" alt="" aria-hidden="true"> ${esc(rLabel)}`;
                gRadioBtn.title = `Elmo Pip-Radio (${spec.channelLabel || "Tự động"}) · ${spec.fullTitle || spec.label} · ${modeIco}`;
            }
        }
        if (gSl) gSl.value = String(pct);
        if (gPct) gPct.textContent = `${pct}%`;

        const aBtn = document.getElementById("armoryBgmToggleBtn");
        const aTrackEl = document.getElementById("armoryBgmTrackName");
        const aSl = document.getElementById("armoryBgmVolume");
        const aPct = document.getElementById("armoryBgmVolPct");
        if (aBtn) {
            aBtn.textContent = bgmEnabled ? "🎵 BGM" : "🔇 BGM";
            aBtn.classList.toggle("muted", !bgmEnabled);
            aBtn.setAttribute("aria-pressed", bgmEnabled ? "true" : "false");
        }
        if (aTrackEl) {
            if (isRadioMode) {
                aTrackEl.textContent = `📻 ${spec.label}`;
                aTrackEl.title = `Elmo Pip-Radio (${spec.channelLabel}): ${spec.label} — Bấm để mở bảng Pip-Radio`;
            } else if (curArmoryTrack) {
                aTrackEl.textContent = curArmoryTrack.shortTitle;
                aTrackEl.title = `${curArmoryTrack.title} — Bấm để mở Elmo Pip-Radio & Custom Playlist`;
            }
        }
        if (aSl) aSl.value = String(pct);
        if (aPct) aPct.textContent = `${pct}%`;

        const sBtn = document.getElementById("storyBgmToggleBtn");
        const sTrackEl = document.getElementById("storyBgmTrackName");
        const sSl = document.getElementById("storyBgmVolume");
        const sPct = document.getElementById("storyBgmVolPct");
        if (sBtn) {
            sBtn.textContent = bgmEnabled ? "🎵 BGM" : "🔇 BGM";
            sBtn.classList.toggle("muted", !bgmEnabled);
            sBtn.setAttribute("aria-pressed", bgmEnabled ? "true" : "false");
        }
        if (sTrackEl) {
            if (isRadioMode) {
                sTrackEl.textContent = `📻 ${spec.label}`;
                sTrackEl.title = `Elmo Pip-Radio (${spec.channelLabel}): ${spec.label} — Bấm để mở bảng Pip-Radio`;
            } else if (spec.isScene) {
                sTrackEl.textContent = `🎬 ${spec.label}`;
                sTrackEl.title = `Nhạc theo cảnh: ${spec.label} (${spec.src})`;
            } else if (curStoryTrack) {
                sTrackEl.textContent = curStoryTrack.shortTitle;
                sTrackEl.title = `${curStoryTrack.title} — Bấm để mở Elmo Pip-Radio & Custom Playlist`;
            }
        }
        if (sSl) sSl.value = String(pct);
        if (sPct) sPct.textContent = `${pct}%`;

        syncPipRadioDeckUi();

        if (arcadeBgmTakeover) {
            if (bgmFadeTimer) { clearInterval(bgmFadeTimer); bgmFadeTimer = null; }
            try { bgmAudio.pause(); } catch (_) {}
            return;
        }
        if (!bgmEnabled || bgmVolume <= 0 || !spec.src) {
            if (bgmFadeTimer) { clearInterval(bgmFadeTimer); bgmFadeTimer = null; }
            try { bgmAudio.pause(); } catch (_) {}
            return;
        }
        if (spec.armoryTrack && spec.armoryTrack.available === false && !failedArmoryTracks.has(spec.armoryTrack.id)) {
            handleArmoryTrackMissing(spec.armoryTrack);
            return;
        }
        if (spec.storyTrack && spec.storyTrack.available === false && !failedStoryTracks.has(spec.storyTrack.id)) {
            handleStoryTrackMissing(spec.storyTrack);
            return;
        }
        if (currentBgmKey !== spec.key) {
            if (useCrossfade) {
                crossfadeBgmTo(spec, 400);
                return;
            }
            bgmPendingSwap = null;
            bgmCrossfadeSeq += 1;
            currentBgmKey = spec.key;
            bgmAudio.src = spec.src;
            bgmAudio.currentTime = 0;
            applyBgmResumeTime(spec);
        }
        const targetV = bgmVolume * bgmDuckLevel;
        if (bgmAudio.paused) {
            bgmAudio.volume = targetV;
            safePlayBgmAudio();
        } else if (Math.abs(bgmAudio.volume - targetV) > 0.005) {
            fadeBgmVolumeTo(targetV, 240);
        }
    }

    let arcadeBgmTakeover = false;
    let bgmWasActiveBeforeArcade = false;
    const bgmSuspendedZones = new Set();

    function suspendGlobalBgmForZone(zoneKey) {
        const z = String(zoneKey || "arcade");
        if (bgmSuspendedZones.size === 0) {
            bgmWasActiveBeforeArcade = Boolean(bgmEnabled && bgmVolume > 0 && (!bgmAudio.paused || pendingAutoplayResume));
        }
        bgmSuspendedZones.add(z);
        arcadeBgmTakeover = true;
        bgmPendingSwap = null;
        if (bgmFadeTimer) { clearInterval(bgmFadeTimer); bgmFadeTimer = null; }
        try { bgmAudio.pause(); } catch (_) {}
        syncPipRadioDeckUi();
    }

    function resumeGlobalBgmFromZone(zoneKey) {
        const z = String(zoneKey || "arcade");
        if (!bgmSuspendedZones.has(z)) return;
        bgmSuspendedZones.delete(z);
        if (bgmSuspendedZones.size > 0) {
            syncPipRadioDeckUi();
            return;
        }
        arcadeBgmTakeover = false;
        const shouldResume = bgmWasActiveBeforeArcade && bgmEnabled && bgmVolume > 0;
        bgmWasActiveBeforeArcade = false;
        if (shouldResume) {
            syncBgmUiAndAudio(false);
        } else {
            syncPipRadioDeckUi();
        }
    }

    window.__elmoGlobalBgmBridge = {
        suspendForArcade() { suspendGlobalBgmForZone("arcade"); },
        resumeFromArcade() { resumeGlobalBgmFromZone("arcade"); },
        suspendForExpedition() { suspendGlobalBgmForZone("expedition"); },
        resumeFromExpedition() { resumeGlobalBgmFromZone("expedition"); },
        isGlobalBgmEnabled() {
            return Boolean(bgmEnabled && bgmVolume > 0);
        },
        isGlobalBgmPaused() {
            return Boolean(bgmAudio.paused);
        },
        getSuspendedZones() {
            return Array.from(bgmSuspendedZones);
        },
    };

    function unlockBgmOnGesture() {
        if (arcadeBgmTakeover) return;
        if (!bgmEnabled || bgmVolume <= 0) return;
        if (pendingAutoplayResume || bgmAudio.paused) {
            syncBgmUiAndAudio(false);
        }
    }
    document.addEventListener("pointerdown", unlockBgmOnGesture, { passive: true });
    document.addEventListener("keydown", unlockBgmOnGesture, { passive: true });

    window.__elmoDuckBgm = function (mode) {
        if (typeof window.__elmoDuckArcadeBgm === "function") {
            try { window.__elmoDuckArcadeBgm(mode); } catch (_) {}
        }
        if (typeof window.__elmoDuckExpeditionBgm === "function") {
            try { window.__elmoDuckExpeditionBgm(mode); } catch (_) {}
        }
        const nextLevel = mode === "video" ? 0.0 : ((mode === "voice" || mode === true) ? 0.10 : 1.0);
        if (bgmDuckLevel === nextLevel) return;
        bgmDuckLevel = nextLevel;
        if (arcadeBgmTakeover || !bgmEnabled || bgmAudio.paused) return;
        if (typeof bgmPendingSwap === "function") {
            const runSwap = bgmPendingSwap;
            bgmPendingSwap = null;
            runSwap();
            return;
        }
        fadeBgmVolumeTo(bgmVolume * bgmDuckLevel, mode ? 150 : 500);
    };

    // V4.4: Khôi phục mượt mà nhạc Trading Shop Theme (assets/bgm/gfl2_shop_gacha.mp3) sau khi roll xong hoặc đóng #gResultOverlay
    function restoreGachaBgmAfterRoll() {
        releaseGachaVideo();
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        bgmDuckLevel = 1.0;
        if (typeof window.__elmoDuckBgm === "function") window.__elmoDuckBgm(false);
        const spec = desiredBgmSpec();
        if (arcadeBgmTakeover || !bgmEnabled || bgmVolume <= 0 || !spec.src) {
            syncBgmUiAndAudio(false);
            return;
        }
        const needSwap = currentBgmKey !== spec.key;
        if (needSwap) {
            bgmPendingSwap = null;
            bgmCrossfadeSeq += 1;
            currentBgmKey = spec.key;
            bgmAudio.src = spec.src;
            bgmAudio.currentTime = 0;
        }
        syncBgmUiAndAudio(false);
        if (bgmAudio.paused) {
            try { bgmAudio.volume = 0.001; } catch (_) {}
            const playRes = bgmAudio.play();
            if (playRes && typeof playRes.then === "function") {
                playRes.then(() => {
                    pendingAutoplayResume = false;
                    fadeBgmVolumeTo(bgmVolume, 480);
                }).catch(() => {
                    pendingAutoplayResume = true;
                });
            } else {
                fadeBgmVolumeTo(bgmVolume, 480);
            }
        } else {
            fadeBgmVolumeTo(bgmVolume, 480);
        }
    }
    window.__elmoRestoreGachaBgm = restoreGachaBgmAfterRoll;
    window.__elmoGetBgmState = () => ({
        key: currentBgmKey,
        src: bgmAudio.getAttribute("src") || bgmAudio.src || "",
        paused: bgmAudio.paused,
        volume: Number((bgmAudio.volume || 0).toFixed(3)),
        duck: bgmDuckLevel,
        enabled: bgmEnabled,
        inGachaSession,
    });

    function toggleBgm() {
        bgmEnabled = !bgmEnabled;
        try { localStorage.setItem(BGM_EN_KEY, bgmEnabled ? "1" : "0"); } catch (_) {}
        syncBgmUiAndAudio();
    }
    function setBgmVolumeFromPct(valPct) {
        bgmVolume = Math.max(0, Math.min(1, Number(valPct) / 100));
        if (bgmVolume > 0 && !bgmEnabled) {
            bgmEnabled = true;
            try { localStorage.setItem(BGM_EN_KEY, "1"); } catch (_) {}
        }
        try { localStorage.setItem(BGM_VOL_KEY, String(bgmVolume)); } catch (_) {}
        syncBgmUiAndAudio();
    }

    // === DOM REFS ===
    const mainTabBtns = Array.from(document.querySelectorAll(".main-tab-btn"));
    const armoryView = document.getElementById("armoryView");
    const gachaView = document.getElementById("gachaView");
    const storyView = document.getElementById("storyView");
    const hubView = document.getElementById("hubView");
    const oathView = document.getElementById("oathView");
    const hubSubBtns = Array.from(document.querySelectorAll(".hub-subtab-btn"));
    const hubSubArcadeEl = document.getElementById("hubSubArcade");
    const arcadeStageHostEl = document.getElementById("arcadeStageHost");
    let activeHubSub = "squad";
    const isSquadHubVisible = () => activeMainTab === "hub" && activeHubSub === "squad";
    const tabGachaPill = document.getElementById("tabGachaPill");

    const armoryBgmToggleBtn = document.getElementById("armoryBgmToggleBtn");
    const armoryBgmPrevBtn = document.getElementById("armoryBgmPrevBtn");
    const armoryBgmNextBtn = document.getElementById("armoryBgmNextBtn");
    const armoryBgmVolume = document.getElementById("armoryBgmVolume");
    const storyBgmToggleBtn = document.getElementById("storyBgmToggleBtn");
    const storyBgmPrevBtn = document.getElementById("storyBgmPrevBtn");
    const storyBgmNextBtn = document.getElementById("storyBgmNextBtn");
    const storyBgmVolume = document.getElementById("storyBgmVolume");

    const gTargetedCount = document.getElementById("gTargetedCount");
    const gStandardCount = document.getElementById("gStandardCount");
    const gLunchboxCount = document.getElementById("gLunchboxCount");
    const gCoreCount = document.getElementById("gCoreCount");
    const gDummyCoreCount = document.getElementById("gDummyCoreCount");
    const gDexBadge = document.getElementById("gDexBadge");
    const gSquadBadge = document.getElementById("gSquadBadge");
    const gSaveCodeBtn = document.getElementById("gSaveCodeBtn");
    const gTgmLockBtn = document.getElementById("gTgmLockBtn");
    const gBgmToggleBtn = document.getElementById("gBgmToggleBtn");
    const gBgmVolume = document.getElementById("gBgmVolume");

    const gSubtabBtns = Array.from(document.querySelectorAll(".g-subtab-btn"));
    const gSubSummon = document.getElementById("gSubSummon");
    const gSubShop = document.getElementById("gSubShop");
    const gSubProd = document.getElementById("gSubProd");
    const gSubDex = document.getElementById("gSubDex");
    const gSubSquad = document.getElementById("gSubSquad");

    const gWeekLabel = document.getElementById("gWeekLabel");
    const gNextWeekBtn = document.getElementById("gNextWeekBtn");
    const gResetWeekBtn = document.getElementById("gResetWeekBtn");
    const gSeasonJumpSelect = document.getElementById("gSeasonJumpSelect");
    const gSideCharList = document.getElementById("gSideCharList");
    const gSideWeapList = document.getElementById("gSideWeapList");

    const gStagePanel = document.getElementById("gStagePanel");
    const gGfl2StageFrame = document.getElementById("gGfl2StageFrame");
    const gHeroBgImg = document.getElementById("gHeroBgImg");
    const gStageBgVideo = document.getElementById("gStageBgVideo");
    const gLiveBgToggleBtn = document.getElementById("gLiveBgToggleBtn");
    const gHeroCenterArt = document.getElementById("gHeroCenterArt");
    const gTargetSwitcher = document.getElementById("gTargetSwitcher");
    const gHeroTagsRow = document.getElementById("gHeroTagsRow");
    const gHeroInspectBtn = document.getElementById("gHeroInspectBtn");
    const gPitySubnote = document.getElementById("gPitySubnote");
    const gBannerExtraStrip = document.getElementById("gBannerExtraStrip");
    const gBannerDetailBtn = document.getElementById("gBannerDetailBtn");
    const gGotoShopBtn = document.getElementById("gGotoShopBtn");
    const gResultOverlay = document.getElementById("gResultOverlay");
    const gResBannerTag = document.getElementById("gResBannerTag");
    const gResultCloseBtn = document.getElementById("gResultCloseBtn");
    const gResColumns = document.getElementById("gResColumns");
    const gResultBonusBar = document.getElementById("gResultBonusBar");
    const gResultRepeatBar = document.getElementById("gResultRepeatBar");
    const frSparkBurst = document.getElementById("frSparkBurst");
    const gStandardDossierCard = document.getElementById("gStandardDossierCard");
    const gLunchboxOverlay = document.getElementById("gLunchboxOverlay");
    const gLbCloseBtn = document.getElementById("gLbCloseBtn");
    const gLbStageWrap = document.getElementById("gLbStageWrap");
    const gLbHudBar = document.getElementById("gLbHudBar");
    const gLbStatusTxt = document.getElementById("gLbStatusTxt");
    const btnLbFlipAll = document.getElementById("btnLbFlipAll");
    const btnLbOpenAgain = document.getElementById("btnLbOpenAgain");
    const stdTargetModal = document.getElementById("stdTargetModal");
    const closeStdTargetBtn = document.getElementById("closeStdTargetBtn");
    const stdPickTabDoll = document.getElementById("stdPickTabDoll");
    const stdPickTabWeap = document.getElementById("stdPickTabWeap");
    const stdPickGrid = document.getElementById("stdPickGrid");
    const stdPickCancelBtn = document.getElementById("stdPickCancelBtn");
    const stdPickConfirmBtn = document.getElementById("stdPickConfirmBtn");
    const stdTargetConfirmModal = document.getElementById("stdTargetConfirmModal");
    const closeStdConfirmBtn = document.getElementById("closeStdConfirmBtn");
    const stdConfirmBody = document.getElementById("stdConfirmBody");
    const stdConfirmCancelBtn = document.getElementById("stdConfirmCancelBtn");
    const stdConfirmOkBtn = document.getElementById("stdConfirmOkBtn");
    const gBannerKicker = document.getElementById("gBannerKicker");
    const gBannerTitle = document.getElementById("gBannerTitle");
    const gRatesStrip = document.getElementById("gRatesStrip");
    const gStdModeSwitch = document.getElementById("gStdModeSwitch");
    const gStdDollBtn = document.getElementById("gStdDollBtn");
    const gStdWeapBtn = document.getElementById("gStdWeapBtn");
    const gGfl1CurrSwitch = document.getElementById("gGfl1CurrSwitch");
    const gStdMilestoneBar = document.getElementById("gStdMilestoneBar");
    const gFeaturedLabel = document.getElementById("gFeaturedLabel");
    const gFeaturedShowcase = document.getElementById("gFeaturedShowcase");

    const gPityText = document.getElementById("gPityText");
    const gPityBar = document.getElementById("gPityBar");
    const gRuleBadge = document.getElementById("gRuleBadge");
    const gGuaranteePill = document.getElementById("gGuaranteePill");
    const gSoftPityPill = document.getElementById("gSoftPityPill");
    const gHistoryBtn = document.getElementById("gHistoryBtn");
    const gCutsceneSwitch = document.getElementById("gCutsceneSwitch");
    const gActiveTargetChip = document.getElementById("gActiveTargetChip");
    const gLunchboxModeNote = document.getElementById("gLunchboxModeNote");
    const modeBtns = Array.from(document.querySelectorAll(".mode-btn"));
    const gPullButtons = document.getElementById("gPullButtons");
    const gUnboxArena = document.getElementById("gUnboxArena");
    const gDailyStatus = document.getElementById("gDailyStatus");
    const gMaylingBtn = document.getElementById("gMaylingBtn");
    const gDismantleBtn = document.getElementById("gDismantleBtn");

    const tpCoreVal = document.getElementById("tpCoreVal");
    const tpDummyCoreVal = document.getElementById("tpDummyCoreVal");
    const tpRingVal = document.getElementById("tpRingVal");
    const tpRingIconHost = document.getElementById("tpRingIconHost");
    if (tpRingIconHost) tpRingIconHost.innerHTML = oathRingSvg(15);
    const tpAchieveRingBar = document.getElementById("tpAchieveRingBar");
    const tpResetCountdown = document.getElementById("tpResetCountdown");
    const tpResetDayBtn = document.getElementById("tpResetDayBtn");
    const tpDailyGrid = document.getElementById("tpDailyGrid");
    const tpPermGrid = document.getElementById("tpPermGrid");

    const prodPanelRoot = document.getElementById("prodPanelRoot");
    const prodModeSwitch = document.getElementById("prodModeSwitch");
    const prodRecipesRow = document.getElementById("prodRecipesRow");
    const prodStockMP = document.getElementById("prodStockMP");
    const prodStockAM = document.getElementById("prodStockAM");
    const prodStockRA = document.getElementById("prodStockRA");
    const prodStockPA = document.getElementById("prodStockPA");
    const prodDummyCoreVal = document.getElementById("prodDummyCoreVal");
    const prodScrapDupesBtn = document.getElementById("prodScrapDupesBtn");
    const prodInMP = document.getElementById("prodInMP");
    const prodInAM = document.getElementById("prodInAM");
    const prodInRA = document.getElementById("prodInRA");
    const prodInPA = document.getElementById("prodInPA");
    const prodForecastText = document.getElementById("prodForecastText");
    const prodShortageWarn = document.getElementById("prodShortageWarn");
    const prodStartBtn = document.getElementById("prodStartBtn");
    const prodRefillBtn = document.getElementById("prodRefillBtn");
    const prodQuickAllBtn = document.getElementById("prodQuickAllBtn");
    const prodBaysGrid = document.getElementById("prodBaysGrid");

    const bannerInfoModal = document.getElementById("bannerInfoModal");
    const bannerInfoKicker = document.getElementById("bannerInfoKicker");
    const bannerInfoTitle = document.getElementById("bannerInfoTitle");
    const bannerInfoBody = document.getElementById("bannerInfoBody");
    const closeBannerInfoBtn = document.getElementById("closeBannerInfoBtn");

    const dexDollVal = document.getElementById("dexDollVal");
    const dexDollBar = document.getElementById("dexDollBar");
    const dexModVal = document.getElementById("dexModVal");
    const dexModBar = document.getElementById("dexModBar");
    const dexTrashVal = document.getElementById("dexTrashVal");
    const dexTrashBar = document.getElementById("dexTrashBar");
    const dexTabDolls = document.getElementById("dexTabDolls");
    const dexTabWeapons = document.getElementById("dexTabWeapons");
    const dexTabTrash = document.getElementById("dexTabTrash");
    const dexFilterBtns = Array.from(gSubDex.querySelectorAll(".dex-fbtn"));
    const dexSearchInput = document.getElementById("dexSearchInput");
    const dexGrid = document.getElementById("dexGrid");
    const dexLoadMoreWrap = document.getElementById("dexLoadMoreWrap");

    const gachaVideoOverlay = document.getElementById("gachaVideoOverlay");
    const gachaVideoEl = document.getElementById("gachaVideoEl");
    const gachaVideoSkipBtn = document.getElementById("gachaVideoSkipBtn");
    const gachaVideoTag = document.getElementById("gachaVideoTag");
    const gachaQuoteOverlay = document.getElementById("gachaQuoteOverlay");
    const gachaQuoteText = document.getElementById("gachaQuoteText");
    const gachaQuoteSkipAllBtn = document.getElementById("gachaQuoteSkipAllBtn");
    const gachaWhiteFlash = document.getElementById("gachaWhiteFlash");

    const firstRevealOverlay = document.getElementById("firstRevealOverlay");
    const frSlashBeam = document.getElementById("frSlashBeam");
    const frSkipAllBtn = document.getElementById("frSkipAllBtn");
    const frStage = document.getElementById("frStage");
    const frHint = document.getElementById("frHint");

    const roastModal = document.getElementById("roastModal");
    const roastDialog = document.getElementById("roastDialog");
    const dollModal = document.getElementById("dollModal");
    const dollDialog = document.getElementById("dollDialog");

    const core5Modal = document.getElementById("core5Modal");
    const core5SubKicker = document.getElementById("core5SubKicker");
    const core5HeadTitle = document.getElementById("core5HeadTitle");
    const core5M260Tabs = document.getElementById("core5M260Tabs");
    const core5Search = document.getElementById("core5Search");
    const core5Grid = document.getElementById("core5Grid");
    const closeCore5Btn = document.getElementById("closeCore5Btn");

    const historyModal = document.getElementById("historyModal");
    const historyAnalyticsHost = document.getElementById("historyAnalyticsHost");
    const histFilterBtns = document.getElementById("histFilterBtns");
    const historySummaryMeta = document.getElementById("historySummaryMeta");
    const historyList = document.getElementById("historyList");
    const closeHistoryBtn = document.getElementById("closeHistoryBtn");

    const saveCodeModal = document.getElementById("saveCodeModal");
    const saveCodeExport = document.getElementById("saveCodeExport");
    const btnCopySaveCode = document.getElementById("btnCopySaveCode");
    const saveCodeImport = document.getElementById("saveCodeImport");
    const btnImportSaveCode = document.getElementById("btnImportSaveCode");
    const closeSaveCodeBtn = document.getElementById("closeSaveCodeBtn");
    const btnInitSoftReset = document.getElementById("btnInitSoftReset");
    const btnInitHardReset = document.getElementById("btnInitHardReset");
    const saveResetConfirmBox = document.getElementById("saveResetConfirmBox");
    const saveResetConfirmTitle = document.getElementById("saveResetConfirmTitle");
    const saveResetConfirmDesc = document.getElementById("saveResetConfirmDesc");
    const saveResetRescueCode = document.getElementById("saveResetRescueCode");
    const btnCopyRescueCode = document.getElementById("btnCopyRescueCode");
    const btnCancelReset = document.getElementById("btnCancelReset");
    const btnConfirmResetFinal = document.getElementById("btnConfirmResetFinal");

    const m260DollTabBtn = document.getElementById("m260DollTabBtn");
    const m260WeapTabBtn = document.getElementById("m260WeapTabBtn");
    if (gStdDollBtn) gStdDollBtn.textContent = `Nhân Vật (${standardDolls5.length} Standard 5★)`;
    if (gStdWeapBtn) gStdWeapBtn.textContent = `Vũ Khí (${standardWeapons5.length} Standard 5★)`;
    if (m260DollTabBtn) m260DollTabBtn.textContent = `${standardDolls5.length} Nhân Vật 5★`;
    if (m260WeapTabBtn) m260WeapTabBtn.textContent = `${standardWeapons5.length} Vũ Khí 5★`;
    const statTdollRosterEl = document.getElementById("statTdollRoster");
    if (statTdollRosterEl && DOLL_ROSTER.length) statTdollRosterEl.textContent = String(DOLL_ROSTER.length);

    const squadPresetTabs = document.getElementById("squadPresetTabs");
    const squadSummaryBar = document.getElementById("squadSummaryBar");
    const baFormationRow = document.getElementById("baFormationRow");
    const squadBgPicker = document.getElementById("squadBgPicker");
    const squadChibiAnimToggleBtn = document.getElementById("squadChibiAnimToggleBtn");
    const squad3dBgImg = document.getElementById("squad3dBgImg");
    const btnSquadAutoFill = document.getElementById("btnSquadAutoFill");
    const btnSquadClear = document.getElementById("btnSquadClear");
    const NON_COMBAT_DOLL_IDS = new Set(["doll_mayling"]);
    function isCombatEligibleDoll(dOrId) {
        const id = typeof dOrId === "string" ? dOrId : (dOrId && dOrId.id);
        return Boolean(id && !NON_COMBAT_DOLL_IDS.has(id));
    }
    function isDorothyUnlockedSafe() {
        const achApi = window.__elmoAch || null;
        if (achApi && typeof achApi.isDorothyUnlocked === "function" && achApi.isDorothyUnlocked()) return true;
        if (state.claimedAchievements && state.claimedAchievements["sec_dorothy_1pct"]) return true;
        try {
            const raw = JSON.parse(localStorage.getItem("elmo_achievements_v1") || "null");
            if (raw && ((raw.unlocked && raw.unlocked["sec_dorothy_1pct"]) || (raw.tracker && raw.tracker.dorothyMiracle))) return true;
        } catch (_) {}
        return false;
    }
    const squadPickerModal = document.getElementById("squadPickerModal");
    const squadPickerKicker = document.getElementById("squadPickerKicker");
    const squadPickerTitle = document.getElementById("squadPickerTitle");
    const squadPickerSearch = document.getElementById("squadPickerSearch");
    const squadPickerGrid = document.getElementById("squadPickerGrid");
    const closeSquadPickerBtn = document.getElementById("closeSquadPickerBtn");

    let pendingResetMode = null;
    let squadPickerCtx = null;
    let selected3dSlotIdx = -1;
    let dragged3dSlotIdx = -1;
    let squad3dSpeechTimer = null;
    let dollVictoryTimer = null;
    let patrolRunning = false;

    function isChibiAnimActive() {
        return Boolean(window.__elmoChibiAnim && typeof window.__elmoChibiAnim.isActive === "function" && window.__elmoChibiAnim.isActive());
    }
    if (squadChibiAnimToggleBtn) {
        if (window.__elmoChibiAnim && typeof window.__elmoChibiAnim.syncAll === "function") {
            window.__elmoChibiAnim.syncAll();
        }
        squadChibiAnimToggleBtn.addEventListener("click", () => {
            if (!window.__elmoChibiAnim || typeof window.__elmoChibiAnim.toggle !== "function") return;
            const nowOn = window.__elmoChibiAnim.toggle();
            playUiSfx("filter");
            notify(nowOn
                ? "✨ Đã BẬT Chibi Động Animated .webp (Sân khấu 4×4, Hồ sơ Doll, Màn nổ Gacha & Cutscenes)!"
                : "🖼️ Đã TẮT Chibi Động — toàn trang dùng Chibi tĩnh siêu nhẹ RAM!");
        });
    }

    let activeDexFilter = "dolls";
    let activeHistFilter = "all";
    let m260Tab = "doll";
    let isAnimating = false;
    let currentBatch = [];
    let activeVideoDoneFn = null;
    let activeVideoSkipAllFn = null;
    let currentVideoPhase = "pod";
    let activeQuoteDoneFn = null;
    let activeQuoteTimer = null;
    let revealSequenceList = [];
    let revealSequenceIndex = 0;
    let revealSequenceMode = "gfl2";
    const STAGE_LIVE_BG_KEY = "elmo_stage_live_bg_v1";
    const prefersReducedMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let stageLiveBgEnabled = !prefersReducedMotion;
    try {
        const savedLive = localStorage.getItem(STAGE_LIVE_BG_KEY);
        if (savedLive === "0") stageLiveBgEnabled = false;
        else if (savedLive === "1" && !prefersReducedMotion) stageLiveBgEnabled = true;
    } catch (_) {}
    let activeStageBgClipUrl = "";
    let currentStageHeroDoll = null;

    function isResultOverlayOpen() {
        return Boolean(gResultOverlay && gResultOverlay.classList.contains("open"));
    }

    function updateLiveBgToggleUi(hasClipForHero) {
        if (!gLiveBgToggleBtn) return;
        const activeOn = Boolean(stageLiveBgEnabled && !prefersReducedMotion);
        gLiveBgToggleBtn.classList.toggle("on", activeOn);
        gLiveBgToggleBtn.setAttribute("aria-pressed", activeOn ? "true" : "false");
        if (prefersReducedMotion) {
            gLiveBgToggleBtn.textContent = "⏸ Giảm Chuyển Động";
            gLiveBgToggleBtn.disabled = true;
        } else {
            gLiveBgToggleBtn.disabled = false;
            gLiveBgToggleBtn.textContent = activeOn
                ? (hasClipForHero ? "▶ Nền Động 3D: BẬT" : "▶ Nền Động 3D: CHỜ")
                : "⏸ Nền Tĩnh";
        }
    }

    // Giải phóng sạch buffer video nền sân khấu (#gStageBgVideo) để bảo vệ RAM Safari iOS
    function releaseStageBgVideo() {
        activeStageBgClipUrl = "";
        if (gGfl2StageFrame) gGfl2StageFrame.classList.remove("has-live-video");
        if (gStageBgVideo) {
            try {
                gStageBgVideo.pause();
                gStageBgVideo.removeAttribute("src");
                gStageBgVideo.load();
            } catch (_) {}
        }
    }

    function syncStageBgVideo(dollObj) {
        currentStageHeroDoll = dollObj || null;
        const clipUrl = (dollObj && dollObj.id) ? resolveDollGachaClip(dollObj.id) : "";
        updateLiveBgToggleUi(Boolean(clipUrl));
        const canPlay = Boolean(
            gStageBgVideo
            && gGfl2StageFrame
            && activeMainTab === "gacha"
            && activeGachaSub === "summon"
            && !isAnimating
            && !isResultOverlayOpen()
            && !document.hidden
            && stageLiveBgEnabled
            && !prefersReducedMotion
            && clipUrl
        );
        if (!canPlay) {
            releaseStageBgVideo();
            return;
        }
        if (activeStageBgClipUrl === clipUrl && gStageBgVideo.getAttribute("src") === clipUrl) {
            gGfl2StageFrame.classList.add("has-live-video");
            if (gStageBgVideo.paused) {
                const p = gStageBgVideo.play();
                if (p && typeof p.catch === "function") p.catch(() => {});
            }
            return;
        }
        activeStageBgClipUrl = clipUrl;
        gStageBgVideo.muted = true;
        gStageBgVideo.loop = true;
        gStageBgVideo.src = clipUrl;
        gStageBgVideo.currentTime = 0;
        const p = gStageBgVideo.play();
        if (p && typeof p.then === "function") {
            p.then(() => {
                if (activeStageBgClipUrl === clipUrl && gGfl2StageFrame) {
                    gGfl2StageFrame.classList.add("has-live-video");
                }
            }).catch(() => {
                if (gGfl2StageFrame) gGfl2StageFrame.classList.remove("has-live-video");
            });
        } else {
            gGfl2StageFrame.classList.add("has-live-video");
        }
    }

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            if (gStageBgVideo) { try { gStageBgVideo.pause(); } catch (_) {} }
            releaseStageBgVideo();
        } else if (activeMainTab === "gacha" && activeGachaSub === "summon" && !isAnimating && !isResultOverlayOpen() && stageLiveBgEnabled) {
            if (currentStageHeroDoll) syncStageBgVideo(currentStageHeroDoll);
            else renderStageBanner();
        }
    });
    window.addEventListener("pagehide", () => {
        if (gStageBgVideo) { try { gStageBgVideo.pause(); } catch (_) {} }
        releaseStageBgVideo();
    });
    window.addEventListener("pageshow", () => {
        if (!document.hidden && activeMainTab === "gacha" && activeGachaSub === "summon" && !isAnimating && !isResultOverlayOpen() && stageLiveBgEnabled) {
            if (currentStageHeroDoll) syncStageBgVideo(currentStageHeroDoll);
            else renderStageBanner();
        }
    });
    let revealSequenceSinglePull = false;
    let revealSequenceActive = false;
    let heroPreviewIndex = 0;
    let showcaseQueue = [];
    let showcaseIndex = 0;
    let showcaseFinishCallback = null;
    let typewriterTimer = null;
    let core5ClaimMode = "cores_doll";

    // === TÍNH XOAY TUA TUẦN (THEO TẬP + BÙ TRỪ TỰ ĐỘNG) & TGM CUSTOM BANNER ===
    const EP_ROT_EPOCH_UTC_MS = Date.UTC(2026, 11, 7); // Thứ Hai 07/12/2026 -> Tuần 0 = Mùa 6 · Tập 43 (Café Zucchero)
    function getAutoEpisodeBaseWeek() {
        const diffMs = Date.now() - EP_ROT_EPOCH_UTC_MS;
        if (!Number.isFinite(diffMs) || diffMs < 0) return 0;
        return Math.floor(diffMs / (7 * 86400 * 1000));
    }
    function getActiveEpisodeRotation() {
        if (!EPISODE_ROTATIONS.length) {
            const cfgD = SEASON_BANNERS.season5_doll || {};
            const cfgW = SEASON_BANNERS.season5_weapon || {};
            return {
                weekIndex: 0, epId: "ep_43", tag: "Mùa 6 · Tập 43",
                title: "Tam Chị Em Nhà G36, Huyền Thoại A.R.G.O. & Dàn Chiến Binh Sáu Quốc Gia", isSeason6Current: true, isLoreleySeason: false, isOverflowSlot: false,
                dolls5: cfgD.dolls5 || ["gfl2_yoohee", "gfl2_cecilia"], dolls4: cfgD.dolls4 || ["gfl1_m1014", "gfl1_mg3"],
                weapons5: cfgW.weapons5 || [376, 380, 377], weapons4: cfgW.weapons4 || [378, 379, 381],
                rebalancedDolls: 0, rebalancedWeapons: 0,
            };
        }
        const total = EPISODE_ROTATIONS.length;
        const rawIdx = getAutoEpisodeBaseWeek() + (Number(state.weekOffset) || 0);
        const idx = ((rawIdx % total) + total) % total;
        return EPISODE_ROTATIONS[idx];
    }

    function isTgmActive() {
        return document.body.classList.contains("elmo-tgm-on");
    }

    let tgmCustomState = { dollIds: [], weaponIds: [] };
    try {
        const rawCustom = JSON.parse(localStorage.getItem(TGM_CUSTOM_BANNER_KEY) || "null");
        if (rawCustom && typeof rawCustom === "object") {
            if (Array.isArray(rawCustom.dollIds)) {
                tgmCustomState.dollIds = rawCustom.dollIds.filter((id) => Boolean(dollById[id] && !dollById[id].gacha_excluded)).slice(0, 4);
            }
            if (Array.isArray(rawCustom.weaponIds)) {
                tgmCustomState.weaponIds = rawCustom.weaponIds.map(Number).filter((wid) => Boolean(weaponById[wid])).slice(0, 4);
            }
        }
    } catch (_) {}
    function saveTgmCustomState() {
        try { localStorage.setItem(TGM_CUSTOM_BANNER_KEY, JSON.stringify(tgmCustomState)); } catch (_) {}
    }
    function canUseTgmCustomOnBanner(def) {
        if (!def) return false;
        if (def.id === "standard_doll" || def.id === "lunchbox") return false;
        return def.mode === "doll" || def.mode === "weapon";
    }

    function getActiveGfl2BannerList() {
        if (state.gfl2Region === "cn" && GFL2_CN_BANNERS.length) return GFL2_CN_BANNERS;
        if (GFL2_GLOBAL_BANNERS.length) return GFL2_GLOBAL_BANNERS;
        return ROTATIONS;
    }

    function getActiveRotation() {
        const list = getActiveGfl2BannerList();
        if (!list.length) {
            return {
                label: "GFL2.HELP // TARGETED",
                shortTitle: "Targeted Procurement",
                bannerName: "Targeted Procurement",
                region: "global",
                seqIndex: 1,
                dateRangeVn: "",
                shortStartVn: "",
                bannerType: "Character",
                status: "Past",
                dolls: [],
                unmatchedDolls: [],
                weapons: [],
                usedWeaponFallback: false,
                sigWeapons: [],
                missingSigWeapons: [],
                _listIdx: 0,
                _listTotal: 0,
            };
        }
        // Danh sách gfl2.help sắp theo trình tự thời gian (cũ -> mới); weekOffset=0 mặc định đứng ở đợt mới nhất (Live)
        const isGfl2Help = Boolean(list[0] && list[0].region);
        const baseIdx = isGfl2Help ? (list.length - 1) : 0;
        const idx = ((baseIdx + (Number(state.weekOffset) || 0)) % list.length + list.length) % list.length;
        return Object.assign({}, list[idx], { _listIdx: idx, _listTotal: list.length });
    }

    function getActiveEraTheme() {
        const wInfo = getISOWeekInfo(state.weekOffset);
        const idx = ((wInfo.seed % ERA_THEMES.length) + ERA_THEMES.length) % ERA_THEMES.length;
        return ERA_THEMES[idx];
    }

    function getBannerContext(bannerId) {
        const def = BANNERS.find((b) => b.id === (bannerId || state.selectedBanner)) || BANNERS[0];
        const rot = getActiveRotation();
        const epRot = getActiveEpisodeRotation();
        const wInfo = getISOWeekInfo(state.weekOffset);
        const customOn = isTgmActive() && canUseTgmCustomOnBanner(def);

        if (customOn && def.mode === "doll" && tgmCustomState.dollIds.length > 0) {
            const feats = tgmCustomState.dollIds.map((id) => dollById[id]).filter((d) => d && !d.gacha_excluded);
            if (feats.length) {
                return { def, rot, epRot, era: null, isCustomTgm: true, featuredDolls: feats, rateUp4Dolls: [], featuredWeapons: [], rateUp4Weapons: [] };
            }
        }
        if (customOn && def.mode === "weapon" && tgmCustomState.weaponIds.length > 0) {
            const feats = tgmCustomState.weaponIds.map((wid) => weaponById[wid]).filter(Boolean);
            if (feats.length) {
                return { def, rot, epRot, era: null, isCustomTgm: true, featuredDolls: [], rateUp4Dolls: [], featuredWeapons: feats, rateUp4Weapons: [] };
            }
        }

        if (def.kind === "season_doll") {
            const feats = (epRot.dolls5 || []).map((id) => dollById[id]).filter((d) => d && !d.gacha_excluded);
            const ru4 = (epRot.dolls4 || []).map((id) => dollById[id]).filter((d) => d && !d.gacha_excluded);
            return { def, rot, epRot, era: null, isCustomTgm: false, seasonCfg: epRot, featuredDolls: feats, rateUp4Dolls: ru4, featuredWeapons: [], rateUp4Weapons: [] };
        }
        if (def.kind === "season_weapon") {
            const feats = (epRot.weapons5 || []).map((id) => weaponById[id]).filter(Boolean);
            const ru4 = (epRot.weapons4 || []).map((id) => weaponById[id]).filter(Boolean);
            return { def, rot, epRot, era: null, isCustomTgm: false, seasonCfg: epRot, featuredDolls: [], rateUp4Dolls: [], featuredWeapons: feats, rateUp4Weapons: ru4 };
        }
        if (def.id === "targeted_doll") {
            let feats = (rot.dolls || []).map((id) => dollById[id]).filter((d) => d && !d.gacha_excluded);
            if (!feats.length) feats = standardDolls5.slice(0, 2);
            return { def, rot, epRot, era: null, isCustomTgm: false, featuredDolls: feats, featuredWeapons: [] };
        }
        if (def.id === "selective_doll") {
            const feats = SELECTIVE_DOLL_IDS.map((id) => dollById[id]).filter((d) => d && !d.gacha_excluded);
            return { def, rot, epRot, era: null, isCustomTgm: false, featuredDolls: feats, featuredWeapons: [] };
        }
        if (def.id === "standard_doll") {
            return { def, rot, epRot, era: null, isCustomTgm: false, featuredDolls: standardDolls5, featuredWeapons: standardWeapons5 };
        }
        if (def.id === "griffin_legacy") {
            const feats = seededShuffle(gfl1Dolls5, wInfo.seed * 67 + 313).slice(0, Math.min(5, gfl1Dolls5.length || 5));
            return { def, rot, epRot, era: null, isCustomTgm: false, featuredDolls: feats, featuredWeapons: [] };
        }
        if (def.id === "targeted_weapon") {
            let feats = (rot.weapons || []).map((id) => weaponById[Number(id)]).filter(Boolean);
            if (!feats.length) feats = standardWeapons5.slice(0, 2);
            return { def, rot, epRot, era: null, isCustomTgm: false, featuredDolls: [], featuredWeapons: feats };
        }
        if (def.id === "era_weapon") {
            const era = getActiveEraTheme();
            const era5 = weaponPool5.filter((w) => w._gEras.includes(era.id));
            const feats = seededShuffle(era5.length ? era5 : weaponPool5, wInfo.seed * 53 + 211).slice(0, Math.min(5, era5.length || 5));
            return { def, rot, epRot, era, isCustomTgm: false, featuredDolls: [], featuredWeapons: feats };
        }
        const lb5 = weaponPool5.filter((w) => w._gLunchbox);
        const feats = seededShuffle(lb5.length ? lb5 : weaponPool5, wInfo.seed * 89 + 409).slice(0, 4);
        return { def, rot, epRot, era: null, isCustomTgm: false, featuredDolls: [], featuredWeapons: feats };
    }

    function getActiveTarget(ctx) {
        if (!ctx || !ctx.def) return { kind: null, item: null, label: "" };
        if (ctx.def.kind === "season_doll") {
            const list = ctx.featuredDolls || [];
            let chosen = list.find((d) => d.id === state.seasonDollTargetId) || list[0] || null;
            if (chosen && state.seasonDollTargetId !== chosen.id) state.seasonDollTargetId = chosen.id;
            return { kind: "doll", item: chosen, label: chosen ? chosen.name : "" };
        }
        if (ctx.def.kind === "season_weapon") {
            const list = ctx.featuredWeapons || [];
            let chosen = list.find((w) => w.id === Number(state.seasonWeaponTargetId)) || list[0] || null;
            if (chosen && Number(state.seasonWeaponTargetId) !== chosen.id) state.seasonWeaponTargetId = chosen.id;
            return { kind: "weapon", item: chosen, label: chosen ? (chosen.display_title || chosen.raw_heading) : "" };
        }
        if (ctx.def.id === "targeted_doll") {
            const list = ctx.featuredDolls || [];
            let chosen = list.find((d) => d.id === state.targetedDollTargetId) || list[0] || null;
            if (chosen && state.targetedDollTargetId !== chosen.id) state.targetedDollTargetId = chosen.id;
            return { kind: "doll", item: chosen, label: chosen ? chosen.name : "" };
        }
        if (ctx.def.id === "selective_doll") {
            const list = ctx.featuredDolls || [];
            let chosen = list.find((d) => d.id === state.selectiveTargetId) || list[0] || null;
            if (chosen && state.selectiveTargetId !== chosen.id) state.selectiveTargetId = chosen.id;
            return { kind: "doll", item: chosen, label: chosen ? chosen.name : "" };
        }
        if (ctx.def.id === "griffin_legacy") {
            const list = ctx.featuredDolls || [];
            let chosen = list.find((d) => d.id === state.gfl1TargetId) || list[0] || null;
            if (chosen && state.gfl1TargetId !== chosen.id) state.gfl1TargetId = chosen.id;
            return { kind: "doll", item: chosen, label: chosen ? chosen.name : "" };
        }
        if (ctx.def.id === "targeted_weapon") {
            const list = ctx.featuredWeapons || [];
            let chosen = list.find((w) => w.id === Number(state.targetedWeaponTargetId)) || list[0] || null;
            if (chosen && Number(state.targetedWeaponTargetId) !== chosen.id) state.targetedWeaponTargetId = chosen.id;
            return { kind: "weapon", item: chosen, label: chosen ? (chosen.display_title || chosen.raw_heading) : "" };
        }
        if (ctx.def.id === "era_weapon") {
            const list = ctx.featuredWeapons || [];
            let chosen = list.find((w) => w.id === Number(state.eraWeaponTargetId)) || list[0] || null;
            if (chosen && Number(state.eraWeaponTargetId) !== chosen.id) state.eraWeaponTargetId = chosen.id;
            return { kind: "weapon", item: chosen, label: chosen ? (chosen.display_title || chosen.raw_heading) : "" };
        }
        return { kind: null, item: null, label: "" };
    }

    function recordPullHistory(bannerLabel, res, note, luckMeta = null) {
        let name = "";
        if (res.kind === "doll" && res.doll) name = res.doll.name;
        else if (res.kind === "weapon" && res.weapon) name = res.weapon.display_title || res.weapon.raw_heading;
        else if (res.kind === "trash" && res.trash) name = res.trash.name;
        const ts = nowTimestampShort();
        const pityAt = (luckMeta && luckMeta.pityAt) ? Number(luckMeta.pityAt) : 0;
        const offRate = Boolean(res.offRate);
        const noteStr = note || "";
        state.pullHistory.unshift({
            ts,
            banner: bannerLabel,
            name,
            kind: res.kind,
            rarity: res.rarity,
            note: noteStr,
            offRate,
            pityAt,
        });
        if (state.pullHistory.length > MAX_HISTORY_LEN) state.pullHistory.length = MAX_HISTORY_LEN;
        if (res.rarity === 5) {
            if (!Array.isArray(state.ssrHistory)) state.ssrHistory = [];
            state.ssrHistory.unshift({
                ts,
                banner: bannerLabel,
                name,
                kind: res.kind,
                rarity: 5,
                pityAt,
                outcome: inferSsrOutcome(noteStr, offRate, luckMeta),
                note: noteStr,
                offRate,
            });
        }
        if (luckMeta && res.rarity === 5) {
            if (!state.luckStats || typeof state.luckStats !== "object") {
                state.luckStats = { star5Pities: [], wins5050: 0, losses5050: 0, wins7525: 0, losses7525: 0 };
            }
            if (pityAt > 0) {
                state.luckStats.star5Pities.unshift(pityAt);
            }
            if (luckMeta.rule === "5050") {
                if (luckMeta.won) state.luckStats.wins5050 += 1;
                else state.luckStats.losses5050 += 1;
                if (window.__elmoAch) window.__elmoAch.record("gacha_5050", luckMeta.won ? "win" : "lose");
            } else if (luckMeta.rule === "7525") {
                if (luckMeta.won) state.luckStats.wins7525 += 1;
                else state.luckStats.losses7525 += 1;
            }
        }
    }

    // === THUẬT TOÁN QUAY CHUẨN GFL2: KHÓA MỤC TIÊU BẮT BUỘC + KHÓA CỨNG BỂ LỆCH STANDARD ===
    function getChar5Rate(pity5) {
        const pullNum = pity5 + 1;
        if (pullNum >= 80) return 100.0;
        if (pullNum >= 58) return Math.min(100.0, 0.6 + (pullNum - 57) * 4.7);
        return 0.6;
    }

    function getWeapon5Rate(pity5) {
        const pullNum = pity5 + 1;
        if (pullNum >= 70) return 100.0;
        if (pullNum >= 50) return Math.min(100.0, 0.7 + (pullNum - 49) * 4.9);
        return 0.7;
    }

    function grantDoll(doll, isRateUp, offRate) {
        const prev = state.ownedDolls[doll.id] || 0;
        state.ownedDolls[doll.id] = prev + 1;
        let bonusCores = 0;
        let bonusDummyCores = 0;
        let maxDupeBonus = false;
        let dupeAdded = false;
        if (prev === 0) {
            state.dollUpgrade[doll.id] = getDollBaseLevel(doll);
        } else {
            const basePieces = doll.rarity === 5 ? 30 : 8;
            if (isDollMaxed(doll)) {
                bonusCores = basePieces * 2;
                maxDupeBonus = true;
            } else {
                bonusCores = basePieces;
                state.dollDupes[doll.id] = (state.dollDupes[doll.id] || 0) + 1;
                dupeAdded = true;
            }
            state.cores += bonusCores;
            if (doll.game_version === "GFL1") {
                bonusDummyCores = doll.rarity === 5 ? 5 : 2;
                state.dummyCores += bonusDummyCores;
            }
        }
        return { kind: "doll", rarity: doll.rarity, doll, isNew: prev === 0, count: prev + 1, isRateUp, offRate, bonusCores, bonusDummyCores, maxDupeBonus, dupeAdded };
    }

    function grantWeapon(w, rarity, isRateUp, offRate, isFoilSlot = false) {
        const prev = state.ownedWeapons[w.id] || 0;
        state.ownedWeapons[w.id] = prev + 1;
        let bonusCores = 0;
        let maxDupeBonus = false;
        let dupeAdded = false;
        if (prev === 0) {
            state.weaponUpgrade[w.id] = 1;
        } else {
            const basePieces = rarity === 5 ? 30 : 8;
            if (isWeaponMaxed(w.id)) {
                bonusCores = basePieces * 2;
                maxDupeBonus = true;
            } else {
                bonusCores = basePieces;
                state.weaponDupes[w.id] = (state.weaponDupes[w.id] || 0) + 1;
                dupeAdded = true;
            }
            state.cores += bonusCores;
        }
        return { kind: "weapon", rarity, weapon: w, isNew: prev === 0, count: prev + 1, isRateUp, offRate, bonusCores, maxDupeBonus, dupeAdded, isFoilSlot };
    }

    function grantTrash(rarity, isFoilSlot = false) {
        const list = fo4ByRarity[rarity] || FO4_POOL;
        const trash = list[Math.floor(Math.random() * list.length)];
        const prevDisc = state.trashDiscovered[trash.id] || 0;
        state.trashDiscovered[trash.id] = prevDisc + 1;
        state.trashStock[trash.id] = (state.trashStock[trash.id] || 0) + 1;
        return { kind: "trash", rarity, trash, isNew: prevDisc === 0, count: prevDisc + 1, isRateUp: false, offRate: false, bonusCores: 0, isFoilSlot };
    }

    function rollSingle(ctx, forceMin4) {
        const isStd = ctx.def.id === "standard_doll";
        const isGfl1Legacy = ctx.def.id === "griffin_legacy";
        const isCharLimited = ctx.def.id === "targeted_doll" || ctx.def.id === "selective_doll" || ctx.def.kind === "season_doll";
        const isWeaponLimited = ctx.def.id === "targeted_weapon" || ctx.def.id === "era_weapon" || ctx.def.kind === "season_weapon";
        const useCharCurve = isStd || isCharLimited || isGfl1Legacy;

        const pityBefore = isStd
            ? state.standardPity5
            : (isGfl1Legacy ? state.gfl1Pity5 : (isCharLimited ? state.charTargetedPity5 : state.weaponTargetedPity5));
        const pityAt = pityBefore + 1;
        const rate5 = useCharCurve ? getChar5Rate(pityBefore) : getWeapon5Rate(pityBefore);
        const r = Math.random() * 100;

        let rarity = 1;
        if (r < rate5) {
            rarity = 5;
        } else {
            const rem = Math.max(0.001, 100 - rate5);
            const scaled = ((r - rate5) / rem) * (100 - (useCharCurve ? 0.6 : 0.7));
            if (scaled < 6.0) rarity = 4;
            else if (scaled < 24.0) rarity = 3;
            else if (scaled < 58.0) rarity = 2;
            else rarity = 1;
            if (forceMin4 && rarity < 4) {
                rarity = Math.random() < (rate5 / (rate5 + 6.0)) ? 5 : 4;
            }
        }

        state.totalPulls += 1;
        if (isStd) state.standardTotalPulls += 1;

        if (rarity === 5) {
            if (isStd) state.standardPity5 = 0;
            else if (isGfl1Legacy) state.gfl1Pity5 = 0;
            else if (isCharLimited) state.charTargetedPity5 = 0;
            else state.weaponTargetedPity5 = 0;
        } else {
            if (isStd) state.standardPity5 += 1;
            else if (isGfl1Legacy) state.gfl1Pity5 += 1;
            else if (isCharLimited) state.charTargetedPity5 += 1;
            else state.weaponTargetedPity5 += 1;
        }

        const banLogTitle = isStd
            ? (state.standardSubMode === "weapon" ? "Standard (Vũ Khí)" : "Standard (Nhân Vật)")
            : ctx.def.title;

        if (rarity < 4) {
            const res = grantTrash(rarity, false);
            recordPullHistory(banLogTitle, res, "");
            return res;
        }

        // GRIFFIN LEGACY (GFL1 5★): 100% BỂ 32 T-DOLL 5★ GFL1 & 63 T-DOLL 4★ GFL1 — THẮNG 50/50 = MỤC TIÊU, LỆCH = T-DOLL 5★ GFL1 KHÁC (KHÔNG BAO GIỜ GFL2 / DORO!)
        if (isGfl1Legacy) {
            if (rarity === 5) {
                const targetObj = getActiveTarget(ctx).item || ctx.featuredDolls[0] || gfl1Dolls5[0];
                const wasGuar = state.gfl1GuaranteedRateUp;
                const hit = wasGuar || (Math.random() < 0.50);
                if (hit && targetObj) {
                    state.gfl1GuaranteedRateUp = false;
                    const res = grantDoll(targetObj, true, false);
                    recordPullHistory(banLogTitle, res, `Pity ${pityAt} · ${wasGuar ? "Bảo hiểm 100% GFL1" : "Trúng 50/50 GFL1"}`, { pityAt, rule: wasGuar ? null : "5050", won: true, guaranteed: Boolean(wasGuar) });
                    return res;
                }
                state.gfl1GuaranteedRateUp = true;
                const offPool = gfl1Dolls5.filter((d) => !targetObj || d.id !== targetObj.id);
                const src = offPool.length ? offPool : gfl1Dolls5;
                const offDoll = src[Math.floor(Math.random() * src.length)];
                const res = grantDoll(offDoll, false, true);
                recordPullHistory(banLogTitle, res, `Pity ${pityAt} · Lệch GFL1 5★`, { pityAt, rule: "5050", won: false });
                return res;
            }
            const d4Pool = gfl1Dolls4.length ? gfl1Dolls4 : nonGuestDollPool4;
            const chosen4 = d4Pool[Math.floor(Math.random() * d4Pool.length)];
            const res = grantDoll(chosen4, false, false);
            recordPullHistory(banLogTitle, res, "GFL1 4★");
            return res;
        }

        // V4.5b STANDARD BANNER: HỖ TRỢ MỤC TIÊU TĂNG TỶ LỆ 50% (8 DOLL 5★ + ĐỦ 8/8 VŨ KHÍ TRẤN STANDARD ARMORY)
        if (isStd) {
            const tgtInfo = getStandardTargetInfo();
            if (rarity === 5) {
                const hasTarget = Boolean(tgtInfo.item || tgtInfo.noModFo4);
                const hitTarget = hasTarget && (Math.random() < 0.50);
                if (hitTarget) {
                    if (tgtInfo.type === "weapon") {
                        if (tgtInfo.noModFo4 || !tgtInfo.item) {
                            const sigDoll = dollById[tgtInfo.dollId] || dollById["doll_tololo"] || standardDolls5[0];
                            const res = grantDoll(sigDoll, true, false);
                            recordPullHistory(banLogTitle, res, `Pity ${pityAt} · Trúng 50% Standard (${tgtInfo.name} ➔ ${sigDoll ? sigDoll.name : "Tololo"})`, { pityAt, rule: "5050", won: true });
                            return res;
                        }
                        const res = grantWeapon(tgtInfo.item, 5, true, false);
                        recordPullHistory(banLogTitle, res, `Pity ${pityAt} · Trúng 50% Standard`, { pityAt, rule: "5050", won: true });
                        return res;
                    }
                    const res = grantDoll(tgtInfo.item, true, false);
                    recordPullHistory(banLogTitle, res, `Pity ${pityAt} · Trúng 50% Standard`, { pityAt, rule: "5050", won: true });
                    return res;
                }
                // 50% còn lại: rơi ngẫu nhiên từ bể Standard 5★ (8 Doll + 7 Vũ khí, loại trừ mục tiêu chính)
                const offEntries = [];
                standardDolls5.forEach((d) => {
                    if (!(tgtInfo.type === "doll" && tgtInfo.item && d.id === tgtInfo.item.id)) offEntries.push({ type: "doll", item: d });
                });
                standardWeapons5.forEach((w) => {
                    if (!(tgtInfo.type === "weapon" && tgtInfo.item && w.id === tgtInfo.item.id)) offEntries.push({ type: "weapon", item: w });
                });
                const pick = offEntries.length
                    ? offEntries[Math.floor(Math.random() * offEntries.length)]
                    : { type: "doll", item: standardDolls5[0] || dollPool5[0] };
                if (pick.type === "weapon") {
                    const res = grantWeapon(pick.item, 5, false, false);
                    recordPullHistory(banLogTitle, res, `Pity ${pityAt} · Standard 5★`, { pityAt });
                    return res;
                }
                const res = grantDoll(pick.item, false, false);
                recordPullHistory(banLogTitle, res, `Pity ${pityAt} · Standard 5★`, { pityAt });
                return res;
            }
            // 4★ Standard: kết hợp cả Doll 4★ và Vũ khí 4★ (ưu tiên 65% cùng loại mục tiêu đang chọn)
            const dropWeap4 = (tgtInfo.type === "weapon") ? (Math.random() < 0.65) : (Math.random() < 0.35);
            if (dropWeap4 && weaponPool4.length) {
                const w4 = weaponPool4[Math.floor(Math.random() * weaponPool4.length)];
                const res = grantWeapon(w4, 4, false, false);
                recordPullHistory(banLogTitle, res, "");
                return res;
            }
            const d4Pool = nonGuestDollPool4.length ? nonGuestDollPool4 : dollPool4;
            const d4 = d4Pool[Math.floor(Math.random() * d4Pool.length)];
            const res = grantDoll(d4, false, false);
            recordPullHistory(banLogTitle, res, "");
            return res;
        }

        // TARGETED DOLL, MÙA 5 & SELECTIVE DOLL: 100% ĐÚNG MỤC TIÊU KHI THẮNG 50/50 · LỆCH CHỈ RƠI 8 STANDARD DOLL 5★
        if (isCharLimited) {
            if (rarity === 5) {
                const targetObj = getActiveTarget(ctx).item || ctx.featuredDolls[0] || standardDolls5[0];
                const wasGuar = state.charGuaranteedRateUp;
                const hit = wasGuar || (Math.random() < 0.50);
                if (hit && targetObj) {
                    state.charGuaranteedRateUp = false;
                    const res = grantDoll(targetObj, true, false);
                    recordPullHistory(banLogTitle, res, `Pity ${pityAt} · ${wasGuar ? "Bảo hiểm 100%" : "Trúng 50/50"}`, { pityAt, rule: wasGuar ? null : "5050", won: true, guaranteed: Boolean(wasGuar) });
                    return res;
                }
                state.charGuaranteedRateUp = true;
                const offPool = standardDolls5.filter((d) => !targetObj || d.id !== targetObj.id);
                const src = offPool.length ? offPool : standardDolls5;
                const offDoll = src[Math.floor(Math.random() * src.length)];
                const res = grantDoll(offDoll, false, true);
                recordPullHistory(banLogTitle, res, `Pity ${pityAt} · Lệch Standard`, { pityAt, rule: "5050", won: false });
                return res;
            }
            const ru4 = Array.isArray(ctx.rateUp4Dolls) ? ctx.rateUp4Dolls : [];
            const hitRu4 = ru4.length > 0 && Math.random() < 0.50;
            const d4Pool = hitRu4 ? ru4 : (nonGuestDollPool4.length ? nonGuestDollPool4 : dollPool4);
            const chosen4 = d4Pool[Math.floor(Math.random() * d4Pool.length)];
            const res = grantDoll(chosen4, hitRu4, false);
            recordPullHistory(banLogTitle, res, hitRu4 ? "Rate-Up 4★ Mùa 5" : "");
            return res;
        }

        // TARGETED WEAPON, MÙA 5 ARSENAL & KỶ NGUYÊN: 100% ĐÚNG MỤC TIÊU KHI THẮNG 75/25 · LỆCH CHỈ RƠI 6 STANDARD WEAPON 5★!
        if (rarity === 5) {
            const targetW = getActiveTarget(ctx).item || ctx.featuredWeapons[0] || standardWeapons5[0];
            const wasGuar = state.weaponGuaranteedRateUp;
            const hit = wasGuar || (Math.random() < 0.75);
            if (hit && targetW) {
                state.weaponGuaranteedRateUp = false;
                const res = grantWeapon(targetW, 5, true, false);
                recordPullHistory(banLogTitle, res, `Pity ${pityAt} · ${wasGuar ? "Bảo hiểm 100%" : "Trúng 75/25"}`, { pityAt, rule: wasGuar ? null : "7525", won: true, guaranteed: Boolean(wasGuar) });
                return res;
            }
            state.weaponGuaranteedRateUp = true;
            const offPool = standardWeapons5.filter((w) => !targetW || w.id !== targetW.id);
            const src = offPool.length ? offPool : standardWeapons5;
            const offW = src[Math.floor(Math.random() * src.length)];
            const res = grantWeapon(offW, 5, false, true);
            recordPullHistory(banLogTitle, res, `Pity ${pityAt} · Lệch Standard`, { pityAt, rule: "7525", won: false });
            return res;
        }
        let src4 = weaponPool4;
        let hitRu4W = false;
        if (Array.isArray(ctx.rateUp4Weapons) && ctx.rateUp4Weapons.length && Math.random() < 0.50) {
            src4 = ctx.rateUp4Weapons;
            hitRu4W = true;
        } else if (ctx.def.id === "era_weapon" && ctx.era) {
            const era4 = weaponPool4.filter((w) => w._gEras.includes(ctx.era.id));
            if (era4.length && Math.random() < 0.55) src4 = era4;
        }
        const res4 = grantWeapon(src4[Math.floor(Math.random() * src4.length)], 4, hitRu4W, false);
        recordPullHistory(banLogTitle, res4, hitRu4W ? "Rate-Up 4★ Mùa 5" : "");
        return res4;
    }

    function executeStandardOrTargetedBatch(count) {
        const ctx = getBannerContext();
        const batch = [];
        let has4Plus = false;
        for (let i = 0; i < count; i++) {
            const need4 = (count >= 10) && (i === count - 1) && !has4Plus;
            const res = rollSingle(ctx, need4);
            if (res.rarity >= 4) has4Plus = true;
            batch.push(res);
        }
        saveState();
        if (window.__elmoAch) {
            const count5 = batch.filter((x) => x.rarity === 5).length;
            window.__elmoAch.record("gacha_batch", { count5, batchSize: count });
        }
        return batch;
    }

    function rollLunchboxBatch() {
        const lb5Pool = weaponPool5.filter((w) => w._gLunchbox);
        const lb4Pool = weaponPool4.filter((w) => w._gLunchbox);
        const doroDoll = dollById["doll_doro"] || null;
        const batch = [];
        let has3Plus = false;
        for (let i = 0; i < 5; i++) {
            const isSlot5 = (i === 4);
            const mult = isSlot5 ? 2.0 : 1.0;
            // Tỷ lệ ẩn 1% 'Đi Lậu Vé' rơi khách mời đặc biệt Doro (5★) trong Vault-Tec Lunchbox (không ăn Pity vũ khí!)
            if (doroDoll && Math.random() < 0.01) {
                has3Plus = true;
                state.totalPulls += 1;
                const dRes = grantDoll(doroDoll, true, false);
                dRes.isStowawayDoro = true;
                recordPullHistory("Vault-Tec Lunchbox", dRes, "🎀 Đi Lậu Vé 1% · Doro!");
                batch.push(dRes);
                continue;
            }
            const pityAt = state.lunchboxPity5 + 1;
            let rarity = 1;
            if (state.lunchboxPity5 >= 39) {
                rarity = 5;
            } else {
                const r = Math.random() * 100;
                const r5 = 2.5 * mult;
                const r4 = 12.0 * mult;
                if (r < r5) rarity = 5;
                else if (r < r5 + r4) rarity = 4;
                else if (r < r5 + r4 + 26.0) rarity = 3;
                else if (r < r5 + r4 + 58.0) rarity = 2;
                else rarity = 1;
                if (isSlot5 && !has3Plus && rarity < 3) rarity = 3;
            }
            if (rarity >= 3) has3Plus = true;
            state.totalPulls += 1;
            if (rarity === 5) state.lunchboxPity5 = 0;
            else state.lunchboxPity5 += 1;

            let res;
            if (rarity >= 4) {
                const src = rarity === 5 ? (lb5Pool.length ? lb5Pool : weaponPool5) : (lb4Pool.length ? lb4Pool : weaponPool4);
                res = grantWeapon(src[Math.floor(Math.random() * src.length)], rarity, false, false, isSlot5);
            } else {
                res = grantTrash(rarity, isSlot5);
            }
            const note = rarity === 5 ? `Pity ${pityAt} · Lunchbox` : (isSlot5 ? "Lá #5 ×2" : "");
            recordPullHistory("Vault-Tec Lunchbox", res, note, rarity === 5 ? { pityAt } : null);
            batch.push(res);
        }
        saveState();
        return batch;
    }

    function calcTrashDismantleStats() {
        let itemsCount = 0, coreGain = 0, dummyCoreGain = 0;
        FO4_POOL.forEach((t) => {
            const stk = state.trashStock[t.id] || 0;
            if (stk > 0) {
                itemsCount += stk;
                coreGain += stk * t.cores;
                if ((t.rarity || 1) >= 3) dummyCoreGain += stk;
            }
        });
        return { itemsCount, coreGain, dummyCoreGain };
    }

    // === RENDER HUD, SIDEBAR 9 BANNER & SÂN KHẤU ===
    function renderHud() {
        gTargetedCount.textContent = String(state.targetedTickets);
        gStandardCount.textContent = String(state.standardTickets);
        gLunchboxCount.textContent = String(state.lunchboxes);
        gCoreCount.textContent = String(state.cores);
        if (gDummyCoreCount) gDummyCoreCount.textContent = String(state.dummyCores);
        if (tpCoreVal) tpCoreVal.textContent = String(state.cores);
        if (tpDummyCoreVal) tpDummyCoreVal.textContent = String(state.dummyCores);
        if (tpRingVal) tpRingVal.textContent = String(state.covenantRings || 0);
        if (prodDummyCoreVal) prodDummyCoreVal.textContent = String(state.dummyCores);

        if (tabGachaPill) {
            tabGachaPill.textContent = "CHIÊU MỘ";
            tabGachaPill.title = `Vé Giới Hạn: ${state.targetedTickets} · Vé Thường: ${state.standardTickets} · Lunchbox: ${state.lunchboxes}`;
        }

        const ownedDollsCnt = Object.keys(state.ownedDolls).filter((k) => state.ownedDolls[k] > 0).length;
        const ownedModCnt = Object.keys(state.ownedWeapons).filter((k) => state.ownedWeapons[k] > 0).length;
        const ownedTrashCnt = Object.keys(state.trashDiscovered).filter((k) => state.trashDiscovered[k] > 0).length;
        const totalDex = DOLL_ROSTER.length + WEAPONS.length + FO4_POOL.length;
        gDexBadge.textContent = `${ownedDollsCnt + ownedModCnt + ownedTrashCnt}/${totalDex}`;
        if (dexTabDolls) dexTabDolls.textContent = `Nhân Vật (${DOLL_ROSTER.length})`;
        if (dexTabWeapons) dexTabWeapons.textContent = `Vũ Khí Mod (${WEAPONS.length})`;
        if (dexTabTrash) dexTabTrash.textContent = `Phế Liệu FO4 (${FO4_POOL.length})`;
        if (gSquadBadge) {
            const curSq = (state.squads && state.squads[state.activeSquadIdx]) || [];
            const filled = curSq.filter((sl) => sl && sl.dollId).length;
            gSquadBadge.textContent = `${filled}/4`;
        }
        const gOathHallBadgeEl = document.getElementById("gOathHallBadge");
        if (gOathHallBadgeEl) {
            gOathHallBadgeEl.textContent = String(Object.keys(state.oaths || {}).length);
        }
        if (gStdDollBtn) gStdDollBtn.textContent = `Nhân Vật (${standardDolls5.length} 5★)`;
        if (gStdWeapBtn) gStdWeapBtn.textContent = `Vũ Khí (${standardWeapons5.length} 5★)`;
        if (m260DollTabBtn) m260DollTabBtn.textContent = `${standardDolls5.length} Nhân Vật 5★`;
        if (m260WeapTabBtn) m260WeapTabBtn.textContent = `${standardWeapons5.length} Vũ Khí 5★`;

        const ctx = getBannerContext();
        const activeTgt = getActiveTarget(ctx);
        if (ctx.def.id === "targeted_doll" || ctx.def.id === "selective_doll" || ctx.def.kind === "season_doll") {
            const rate = getChar5Rate(state.charTargetedPity5);
            const rem5 = Math.max(1, 80 - state.charTargetedPity5);
            gPityText.textContent = `Sau ${rem5} lần chắc chắn nhận 5★ Tinh Anh`;
            gPityBar.style.width = `${Math.min(100, (state.charTargetedPity5 / 80) * 100)}%`;
            gRuleBadge.textContent = "50/50";
            gRuleBadge.style.display = "inline-flex";
            gGuaranteePill.style.display = state.charGuaranteedRateUp ? "inline-flex" : "none";
            gGuaranteePill.textContent = "BẢO HIỂM 100%";
            gSoftPityPill.style.display = state.charTargetedPity5 >= 57 ? "inline-flex" : "none";
            gSoftPityPill.textContent = `SOFT PITY ${rate.toFixed(1)}%`;
            if (gPitySubnote) gPitySubnote.textContent = `Truy cập x10 chắc chắn nhận phần thưởng 4★ trở lên · Pity ${state.charTargetedPity5}/80`;
        } else if (ctx.def.id === "griffin_legacy") {
            const rate = getChar5Rate(state.gfl1Pity5);
            const rem5 = Math.max(1, 80 - state.gfl1Pity5);
            gPityText.textContent = `Sau ${rem5} lần chắc chắn nhận 5★ Tinh Anh (GFL1)`;
            gPityBar.style.width = `${Math.min(100, (state.gfl1Pity5 / 80) * 100)}%`;
            gRuleBadge.textContent = `50/50 · ${gfl1Dolls5.length} GFL1`;
            gRuleBadge.style.display = "inline-flex";
            gGuaranteePill.style.display = state.gfl1GuaranteedRateUp ? "inline-flex" : "none";
            gGuaranteePill.textContent = "BẢO HIỂM 100%";
            gSoftPityPill.style.display = state.gfl1Pity5 >= 57 ? "inline-flex" : "none";
            gSoftPityPill.textContent = `SOFT PITY ${rate.toFixed(1)}%`;
            if (gPitySubnote) gPitySubnote.textContent = `100% bể T-Doll Griffin & Kryuger · Pity ${state.gfl1Pity5}/80`;
        } else if (ctx.def.id === "standard_doll") {
            const rate = getChar5Rate(state.standardPity5);
            const rem5 = Math.max(1, 80 - state.standardPity5);
            const stdLbl = state.standardSubMode === "weapon" ? "5★ Vũ Khí Gốc" : "5★ Tinh Anh";
            gPityText.textContent = `Sau ${rem5} lần chắc chắn nhận ${stdLbl}`;
            gPityBar.style.width = `${Math.min(100, (state.standardPity5 / 80) * 100)}%`;
            gRuleBadge.textContent = state.standardSubMode === "weapon" ? `${standardWeapons5.length} STD 5★` : `${standardDolls5.length} STD 5★`;
            gRuleBadge.style.display = "inline-flex";
            gGuaranteePill.style.display = "none";
            gSoftPityPill.style.display = state.standardPity5 >= 57 ? "inline-flex" : "none";
            gSoftPityPill.textContent = `SOFT PITY ${rate.toFixed(1)}%`;
            if (gPitySubnote) gPitySubnote.textContent = `Truy cập x10 chắc chắn nhận 4★+ · Pity ${state.standardPity5}/80 · Mốc 260 tự chọn`;
        } else if (ctx.def.mode === "weapon") {
            const rate = getWeapon5Rate(state.weaponTargetedPity5);
            const rem5 = Math.max(1, 70 - state.weaponTargetedPity5);
            gPityText.textContent = `Sau ${rem5} lần chắc chắn nhận Vũ Khí 5★`;
            gPityBar.style.width = `${Math.min(100, (state.weaponTargetedPity5 / 70) * 100)}%`;
            gRuleBadge.textContent = "75/25";
            gRuleBadge.style.display = "inline-flex";
            gGuaranteePill.style.display = state.weaponGuaranteedRateUp ? "inline-flex" : "none";
            gGuaranteePill.textContent = "BẢO HIỂM 100%";
            gSoftPityPill.style.display = state.weaponTargetedPity5 >= 49 ? "inline-flex" : "none";
            gSoftPityPill.textContent = `SOFT PITY ${rate.toFixed(1)}%`;
            if (gPitySubnote) gPitySubnote.textContent = `Truy cập x10 chắc chắn nhận Vũ Khí 4★ trở lên · Pity ${state.weaponTargetedPity5}/70`;
        } else {
            const rem5 = Math.max(1, 40 - state.lunchboxPity5);
            gPityText.textContent = `Sau ${rem5} lá chắc chắn nhận Vũ Khí 5★ Đất Hoang`;
            gPityBar.style.width = `${Math.min(100, (state.lunchboxPity5 / 40) * 100)}%`;
            gRuleBadge.textContent = "5 LÁ · #5 ×2";
            gRuleBadge.style.display = "inline-flex";
            gGuaranteePill.style.display = "none";
            gSoftPityPill.style.display = "none";
            if (gPitySubnote) gPitySubnote.textContent = `Mỗi hộp 5 lá · Lá #5 ×2 tỷ lệ 4★/5★ · Tỷ lệ ẩn 1% Doro · Pity ${state.lunchboxPity5}/40`;
        }

        if (gActiveTargetChip) gActiveTargetChip.style.display = "none";

        const { itemsCount, coreGain, dummyCoreGain } = calcTrashDismantleStats();
        gDismantleBtn.innerHTML = `${ico("piece", "sm")} Rã rác FO4 (${itemsCount} ➔ +${coreGain}${dummyCoreGain ? ` · +${dummyCoreGain} Core` : ""})`;
        gDismantleBtn.disabled = itemsCount === 0;
        gDailyStatus.textContent = `Điểm danh: +10/+10/+2 · Tổng quay: ${state.totalPulls}`;

        renderPullButtons();
        syncBgmUiAndAudio();
    }

    function renderSidebar() {
        const rot = getActiveRotation();
        const epRot = getActiveEpisodeRotation();
        const totalEpW = Math.max(1, EPISODE_ROTATIONS.length);
        const isViewingGfl2Hist = (state.selectedBanner === "targeted_doll" || state.selectedBanner === "targeted_weapon") && Boolean(rot && rot.region);
        if (isViewingGfl2Hist) {
            const regLbl = rot.region === "cn" ? "GFL2 CN" : "GFL2 GLOBAL";
            const dtShort = rot.shortStartVn ? ` · ${rot.shortStartVn}` : "";
            gWeekLabel.textContent = `${regLbl} #${rot.seqIndex || 1}/${rot._listTotal || 1}${dtShort}`;
        } else {
            gWeekLabel.textContent = state.weekOffset === 0
                ? `${epRot.tag.toUpperCase()} (${epRot.weekIndex + 1}/${totalEpW})`
                : `${epRot.tag.toUpperCase()} · +${state.weekOffset}W`;
        }
        gResetWeekBtn.style.display = (state.weekOffset !== 0 || state.gfl2Region === "cn") ? "inline-flex" : "none";
        const activeEra = getActiveEraTheme();
        const hasCustomDoll = isTgmActive() && tgmCustomState.dollIds.length > 0;
        const hasCustomWeap = isTgmActive() && tgmCustomState.weaponIds.length > 0;

        const buildItem = (b) => {
            const isAct = b.id === state.selectedBanner;
            const accent = (b.id === "era_weapon" && activeEra) ? activeEra.accent : b.accent;
            const bCtx = getBannerContext(b.id);
            const bTgt = getActiveTarget(bCtx).item;
            let thumbUrl = "";
            let isWeapThumb = false;
            let isLightWeap = false;
            let sigLabel = b.title;

            if (b.id === "lunchbox") {
                thumbUrl = LUNCHBOX_IMG;
                isWeapThumb = true;
                sigLabel = "Lunchbox";
            } else if (b.id === "standard_doll") {
                const dStd = dollById["gfl2_sabrina"] || dollById["gfl2_qiongjiu"] || standardDolls5[0] || null;
                thumbUrl = dStd ? (dStd.portrait_url || dStd.full_image_url || dStd.chibi_url || "") : "";
                isWeapThumb = false;
                sigLabel = "Standard";
            } else if (b.mode === "weapon") {
                const w0 = (bTgt && bTgt.id) ? bTgt : (bCtx.featuredWeapons && bCtx.featuredWeapons[0]);
                thumbUrl = w0 ? (w0.weapon_image_url || w0.mod_cover_image_url || "") : "";
                isWeapThumb = true;
                isLightWeap = Boolean(w0 && thumbUrl && !isDarkImgStage(w0, thumbUrl));
                if (b.kind === "season_weapon") sigLabel = hasCustomWeap ? "TGM Súng" : "Arsenal";
                else if (b.id === "targeted_weapon") sigLabel = hasCustomWeap ? "TGM Trấn" : (w0 && w0.tdoll_name ? w0.tdoll_name : "Trấn 5★");
                else if (b.id === "era_weapon") sigLabel = activeEra ? shortName(activeEra.title, 12) : "Kỷ Nguyên";
                else sigLabel = "Vũ Khí 5★";
            } else {
                const d0 = (bTgt && bTgt.id) ? bTgt : (bCtx.featuredDolls && bCtx.featuredDolls[0]);
                thumbUrl = d0 ? (d0.portrait_url || d0.full_image_url || d0.chibi_url || "") : "";
                if (b.kind === "season_doll") sigLabel = hasCustomDoll ? "TGM Doll" : (d0 ? d0.name : "Mùa Tập");
                else if (b.id === "targeted_doll") sigLabel = hasCustomDoll ? "TGM Doll" : (d0 ? d0.name : "Targeted");
                else if (b.id === "selective_doll") sigLabel = d0 ? d0.name : "Elmo";
                else if (b.id === "griffin_legacy") sigLabel = d0 ? d0.name : "GFL1";
                else sigLabel = "Standard";
            }

            return `
                <button type="button" class="g-ban-item ${isAct ? "active" : ""}" data-banner-id="${esc(b.id)}" style="--ban-accent:${esc(accent)}" title="${esc(b.title)} — ${esc(sigLabel)}">
                    <div class="g-ban-thumb-bg ${isLightWeap ? "is-weap-light" : ""}">
                        ${thumbUrl ? `<img class="g-ban-thumb-img ${isWeapThumb ? "is-weapon" : ""} ${isLightWeap ? "blend-mul" : ""}" src="${esc(thumbUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" decoding="async">` : ""}
                    </div>
                    <div class="g-ban-thumb-scrim"></div>
                    <span class="g-ban-sig">${esc(sigLabel)}</span>
                </button>
            `;
        };

        gSideCharList.innerHTML = BANNERS.filter((b) => b.group === "character").map(buildItem).join("");
        gSideWeapList.innerHTML = BANNERS.filter((b) => b.group === "weapon").map(buildItem).join("");
        syncSeasonJumpSelect();
    }

    function syncSeasonJumpSelect() {
        if (!gSeasonJumpSelect) return;
        const epOpts = EPISODE_ROTATIONS.map((ep, idx) => {
            const leadD = dollById[(ep.dolls5 || [])[0]]?.name || "";
            const badge = ep.isSeason6Current ? "★" : (ep.isLoreleySeason ? "🍷" : (ep.isOverflowSlot ? "♻" : "•"));
            return `<option value="ep:${idx}">${badge} W${idx + 1} · ${esc(ep.tag)}${leadD ? ` (${esc(leadD)})` : ""}</option>`;
        }).join("");

        const buildGfl2Opt = (b, idx, pfx) => {
            const liveMark = b.status === "Live" ? "🔴 " : (b.bannerType === "Rerun" ? "↺ " : "★ ");
            const dt = b.shortStartVn || b.startDate || "";
            const nm = shortName(b.shortTitle || b.bannerName || "", 34);
            const noModMark = b.usedWeaponFallback ? " [Trấn fallback]" : "";
            return `<option value="${pfx}:${idx}">${liveMark}#${String(b.seqIndex || idx + 1).padStart(2, "0")} · ${esc(dt)} · ${esc(nm)}${noModMark}</option>`;
        };
        const gfl2GlobalOpts = GFL2_GLOBAL_BANNERS.map((b, idx) => buildGfl2Opt(b, idx, "gfl2g")).join("");
        const gfl2CnOpts = GFL2_CN_BANNERS.map((b, idx) => buildGfl2Opt(b, idx, "gfl2c")).join("");
        const fallbackRotOpts = (!gfl2GlobalOpts && ROTATIONS.length)
            ? ROTATIONS.map((r, idx) => `<option value="rot:${idx}">${idx === 0 ? "★ Global 2nd Anni (W0)" : `G${idx} · ${esc(r.label.replace(/^TUẦN XOAY TUA · /, ""))}`}</option>`).join("")
            : "";

        gSeasonJumpSelect.innerHTML = `
            <optgroup label="🗓️ Mùa Truyện Elmo (${EPISODE_ROTATIONS.length} Tuần · Mùa 6: Tập 42–44)">
                ${epOpts}
            </optgroup>
            ${gfl2GlobalOpts ? `<optgroup label="🌐 Lịch Sử Banner GFL2 Global (gfl2.help · ${GFL2_GLOBAL_BANNERS.length} Đợt · 2024→2026)">${gfl2GlobalOpts}</optgroup>` : ""}
            ${gfl2CnOpts ? `<optgroup label="🇨🇳 Lịch Sử Banner GFL2 China (gfl2.help · ${GFL2_CN_BANNERS.length} Đợt Khớp Kho · 2023→2026)">${gfl2CnOpts}</optgroup>` : ""}
            ${fallbackRotOpts ? `<optgroup label="📅 Đợt Xoay Tua Global (Targeted)">${fallbackRotOpts}</optgroup>` : ""}
        `;

        if (state.selectedBanner === "season5_doll" || state.selectedBanner === "season5_weapon") {
            const epRot = getActiveEpisodeRotation();
            gSeasonJumpSelect.value = `ep:${epRot.weekIndex || 0}`;
        } else if (GFL2_GLOBAL_BANNERS.length || GFL2_CN_BANNERS.length) {
            const rot = getActiveRotation();
            const pfx = (rot && rot.region === "cn") ? "gfl2c" : "gfl2g";
            gSeasonJumpSelect.value = `${pfx}:${rot._listIdx || 0}`;
        } else {
            const curIdx = ((state.weekOffset % Math.max(1, ROTATIONS.length)) + Math.max(1, ROTATIONS.length)) % Math.max(1, ROTATIONS.length);
            gSeasonJumpSelect.value = `rot:${curIdx}`;
        }
    }

    function openBannerInfoModal() {
        const ctx = getBannerContext();
        const isStd = ctx.def.id === "standard_doll";
        const isStdWeapon = isStd && state.standardSubMode === "weapon";
        const accent = ctx.era ? ctx.era.accent : ctx.def.accent;
        const dialog = document.getElementById("bannerInfoDialog");
        if (dialog) dialog.style.setProperty("--stage-accent", accent);
        if (bannerInfoKicker) bannerInfoKicker.textContent = `${ctx.def.code} // LUẬT PITY & TỶ LỆ`;
        if (bannerInfoTitle) bannerInfoTitle.textContent = ctx.era ? `Kỷ Nguyên — ${ctx.era.title}` : ctx.def.title;

        let descTxt = ctx.era ? ctx.era.desc : ctx.def.desc;
        let rulesHtml = "";
        if (isStd) {
            descTxt = `Banner Truy Cập Tiêu Chuẩn dùng Vé Thường (Access Permission), gồm đủ ${standardDolls5.length} T-Doll 5★ gốc GFL2 và ${STANDARD_WEAPON_SLOTS.length} Vũ Khí Trấn Standard ánh xạ thẳng vào từ điển Elmo Armory (gồm 7 mod FO4 + AK-Alfa trấn Tololo).`;
            rulesHtml = `
                <ul class="rules-list">
                    <li><strong>Tỷ lệ 5★ cơ bản:</strong> 0.6% · <strong>Soft Pity:</strong> từ lượt 58 (+4.7%/lượt) · <strong>Hard Pity:</strong> chắc chắn 5★ ở lượt 80.</li>
                    <li><strong>Chọn mục tiêu 50% tự do:</strong> Bấm nút <code>⇄</code> trên thẻ Banner để chọn 1 trong ${standardDolls5.length} Doll 5★ hoặc ${STANDARD_WEAPON_SLOTS.length} Vũ Khí Trấn Standard tăng 50% tỷ lệ Tinh Anh (đổi bất cứ lúc nào).</li>
                    <li><strong>Tỷ lệ 4★:</strong> 6.0% (Quay x10 đảm bảo ≥1 món 4★ trở lên).</li>
                    <li><strong>Mốc 260 lượt:</strong> Tích đủ 260 lượt Standard được chọn miễn phí 1 trong ${standardDolls5.length} Nhân Vật 5★ hoặc ${standardWeapons5.length} Vũ Khí 5★ trong kho Armory (gồm Faye &amp; #283 CZ 75B).</li>
                </ul>
            `;
        } else if (ctx.def.id === "griffin_legacy") {
            rulesHtml = `
                <ul class="rules-list">
                    <li><strong>Tỷ lệ 5★ cơ bản:</strong> 0.6% · <strong>Soft Pity:</strong> lượt 58 (+4.7%/lượt) · <strong>Hard Pity:</strong> lượt 80 (Pity riêng GFL1: <code>gfl1Pity5</code>).</li>
                    <li><strong>Bể rơi 100% GFL1:</strong> Đủ <strong>${gfl1Dolls5.length} T-Doll 5★ GFL1</strong> &amp; <strong>${gfl1Dolls4.length} T-Doll 4★ GFL1</strong> (tuyệt đối không lẫn GFL2 hay Doro).</li>
                    <li><strong>Xoay tua tuần &amp; 50/50:</strong> Mỗi tuần nổi bật 5 T-Doll 5★ GFL1 để khóa 1 mục tiêu; thắng 50/50 rơi đúng mục tiêu, lệch rơi ngẫu nhiên 1 trong ${gfl1Dolls5.length - 1} T-Doll 5★ GFL1 còn lại và kích hoạt <strong>Bảo hiểm 100%</strong>!</li>
                    <li><strong>Loại vé linh hoạt:</strong> Hỗ trợ cả <strong>Vé Giới Hạn</strong> lẫn gạt sang <strong>Vé Thường</strong>; tự động chọn cutscene <strong>GFL1 Drop</strong>.</li>
                </ul>
            `;
        } else if (ctx.def.mode === "doll") {
            rulesHtml = `
                <ul class="rules-list">
                    <li><strong>Tỷ lệ 5★ cơ bản:</strong> 0.6% · <strong>Soft Pity:</strong> lượt 58 (+4.7%/lượt) · <strong>Hard Pity:</strong> lượt 80.</li>
                    <li><strong>Tỷ lệ 4★:</strong> 6.0% (Quay x10 chắc chắn ≥1 Nhân Vật 4★+).</li>
                    <li><strong>Luật 50/50 &amp; Bảo hiểm:</strong> Thắng 50/50 rơi 100% mục tiêu đã khóa; lệch rơi 1 trong ${standardDolls5.length} Standard 5★ và kích hoạt <strong>Bảo hiểm 100%</strong> cho lần 5★ tiếp theo.</li>
                    <li><strong>Trùng lặp:</strong> Tích bản sao nâng cấp (GFL2 V0–V6 · GFL1 Dummy Link x1–x5 · NIKKE MLB/Core) + Mảnh (+30/5★, +8/4★; MAX cấp ×2 Mảnh!).</li>
                </ul>
            `;
        } else if (ctx.def.mode === "weapon") {
            rulesHtml = `
                <ul class="rules-list">
                    <li><strong>Tỷ lệ 5★ cơ bản:</strong> 0.7% · <strong>Soft Pity:</strong> lượt 50 (+4.9%/lượt) · <strong>Hard Pity:</strong> lượt 70.</li>
                    <li><strong>Tỷ lệ 4★:</strong> 6.0% (100% vũ khí từ kho ${WEAPONS.length} mod Fallout 4).</li>
                    <li><strong>Luật 75/25 &amp; Bảo hiểm:</strong> Thắng 75/25 rơi chính xác Trấn Phái đang khóa; lệch rơi 1 trong ${standardWeapons5.length} Standard Weapon 5★ và kích hoạt <strong>Bảo hiểm 100%</strong>.</li>
                    <li><strong>Trùng lặp:</strong> Tích bản sao hiệu chuẩn <strong>R1 → R6</strong> (+30 Mảnh/5★, +8 Mảnh/4★; R6 MAX thưởng ×2 Mảnh!).</li>
                </ul>
            `;
        } else {
            rulesHtml = `
                <ul class="rules-list">
                    <li><strong>Mỗi hộp 5 lá:</strong> Đảm bảo ≥1 lá 3★ trở lên; <strong>Lá #5 nhân đôi (×2)</strong> tỷ lệ nổ 4★ (24%) và 5★ (5%).</li>
                    <li><strong>Hard Pity 40 lá:</strong> Chắc chắn nổ Vũ Khí 5★ Đất Hoang / Mod vô chủ ở lá thứ 40.</li>
                    <li><strong>Rã phế liệu FO4:</strong> Nhận Mảnh Tái Cấu Trúc (+1/+3/+6); riêng phế liệu 3★ thưởng thêm <strong>+1 Dummy Core</strong>.</li>
                </ul>
            `;
        }
        // V4.4: Dời danh sách 4★ UP & thông tin Vũ khí Trấn / [Chưa có mod FO4] vào cửa sổ Chi tiết để sân khấu Banner sạch chuẩn Sunborn
        let detailExtraHtml = "";
        const ru4Dolls = ctx.rateUp4Dolls || [];
        const ru4Weapons = ctx.rateUp4Weapons || [];
        if (ru4Dolls.length) {
            detailExtraHtml += `<div style="margin-top:6px; padding:8px 10px; border-radius:4px; background:rgba(168,85,247,0.12); border:1px solid rgba(168,85,247,0.34);">
                <div style="font-family:var(--font-mono); font-size:10.5px; font-weight:700; color:#d8b4fe; margin-bottom:4px;">★★★★ DOLL 4★ RATE-UP TRONG ĐỢT NÀY</div>
                <div style="font-size:12.5px; color:#f3e8ff;">${ru4Dolls.map((d4) => `<strong>${esc(d4.name)}</strong> (${esc(d4.wclass || "T-Doll")})`).join(" · ")}</div>
            </div>`;
        }
        if (ru4Weapons.length) {
            detailExtraHtml += `<div style="margin-top:6px; padding:8px 10px; border-radius:4px; background:rgba(168,85,247,0.12); border:1px solid rgba(168,85,247,0.34);">
                <div style="font-family:var(--font-mono); font-size:10.5px; font-weight:700; color:#d8b4fe; margin-bottom:4px;">★★★★ VŨ KHÍ 4★ RATE-UP TRONG ĐỢT NÀY</div>
                <div style="font-size:12.5px; color:#f3e8ff;">${ru4Weapons.map((w4) => `#${w4.id} <strong>${esc(w4.display_title)}</strong>`).join(" · ")}</div>
            </div>`;
        }
        if (!ctx.isCustomTgm && (ctx.def.id === "targeted_doll" || ctx.def.id === "targeted_weapon") && ctx.rot && ctx.rot.region) {
            const sigList = Array.isArray(ctx.rot.sigWeapons) ? ctx.rot.sigWeapons : [];
            const missList = Array.isArray(ctx.rot.missingSigWeapons) ? ctx.rot.missingSigWeapons : [];
            if (sigList.length || missList.length) {
                const lines = sigList.map((sw) =>
                    sw.hasMod && sw.weaponId && weaponById[sw.weaponId]
                        ? `<li><strong>${esc(sw.sigWeapon)}</strong> (${esc(sw.dollName || "")}) — Khớp mod FO4 <code>#${sw.weaponId}</code></li>`
                        : `<li><strong>${esc(sw.sigWeapon)}</strong> (${esc(sw.dollName || "")}) — <em>[Chưa có mod FO4]</em></li>`
                ).join("");
                detailExtraHtml += `<div style="margin-top:6px; padding:8px 10px; border-radius:4px; background:rgba(251,191,36,0.09); border:1px solid rgba(251,191,36,0.30);">
                    <div style="font-family:var(--font-mono); font-size:10.5px; font-weight:700; color:#fde68a; margin-bottom:4px;">🔫 VŨ KHÍ TRẤN 5★ ĐỢT BANNER (${esc(ctx.rot.dateRangeVn || "")})</div>
                    <ul class="rules-list" style="margin-top:2px;">${lines}</ul>
                </div>`;
            }
        }
        if (bannerInfoBody) {
            bannerInfoBody.innerHTML = `<p style="margin:0;">${esc(descTxt)}</p>${rulesHtml}${detailExtraHtml}`;
        }
        if (bannerInfoModal) bannerInfoModal.classList.add("open");
        playUiSfx("modal_open");
    }

    // === V4.5b: STANDARD PROCUREMENT 1:1 — ĐỒNG BỘ 8/8 VŨ KHÍ VỀ ĐÚNG TỪ ĐIỂN ELMO ARMORY + KHÔI PHỤC AK-ALFA (PLANETA) ===
    function resolveStdWeaponSlot(slotOrKey) {
        let slot = null;
        if (slotOrKey && typeof slotOrKey === "object" && slotOrKey.slotKey) {
            slot = slotOrKey;
        } else {
            const keyStr = String(slotOrKey || "");
            slot = STANDARD_WEAPON_SLOTS.find((sl) => String(sl.slotKey) === keyStr || (sl.wid && String(sl.wid) === keyStr)) || STANDARD_WEAPON_SLOTS[0] || null;
        }
        if (!slot) {
            return { slotKey: "", wid: 0, item: null, armoryName: "Vũ Khí 5★", cardLabel: "Vũ Khí 5★", subLine: "", gfl2Alias: "", doll: "", dollId: "", img: "", noModFo4: false, blendMul: false, fullTitle: "" };
        }
        const wid = Number(slot.wid || 0);
        const w = wid ? (weaponById[wid] || null) : null;
        const noModFo4 = Boolean(slot.noModFo4 || !w);
        const armoryName = slot.armoryName || (w ? shortName(w.display_title || w.raw_heading || `#${w.id}`, 26) : "AK-Alfa");
        const idPrefix = wid ? `#${String(wid).padStart(3, "0")} ` : "";
        const cardLabel = noModFo4 ? `${armoryName} (Planeta)` : `${idPrefix}${armoryName}`;
        const gfl2Alias = slot.gfl2Name || "";
        const doll = slot.doll || (w && w.tdoll_name) || "";
        const subLine = [doll ? `Trấn ${doll}` : "", gfl2Alias].filter(Boolean).join(" · ");
        const img = w
            ? (w.weapon_image_url || w.mod_cover_image_url || "")
            : (slot.realImg || "assets/weapons/ak_alfa.webp");
        return {
            slotKey: String(slot.slotKey),
            wid,
            item: w,
            armoryName,
            cardLabel,
            subLine,
            gfl2Alias,
            doll,
            dollId: slot.dollId || "",
            img,
            noModFo4,
            blendMul: Boolean(slot.blendMul),
            fullTitle: w ? (w.display_title || armoryName) : `${armoryName} (${gfl2Alias}) — Súng trấn ${doll}`,
        };
    }

    function getStandardTargetInfo() {
        const type = state.standardTargetType === "weapon" ? "weapon" : "doll";
        if (type === "weapon") {
            const info = resolveStdWeaponSlot(state.standardTargetId);
            return {
                type: "weapon",
                id: info.wid ? info.wid : info.slotKey,
                slotKey: info.slotKey,
                wid: info.wid,
                item: info.item,
                noModFo4: info.noModFo4,
                dollId: info.dollId,
                name: info.noModFo4 ? `${info.armoryName} (Planeta)` : info.armoryName,
                subLine: info.subLine,
                img: info.img,
                blendMul: info.blendMul,
            };
        }
        const d = dollById[String(state.standardTargetId)] || standardDolls5[0] || null;
        return {
            type: "doll",
            id: d ? d.id : "",
            slotKey: d ? d.id : "",
            wid: 0,
            item: d,
            noModFo4: false,
            dollId: d ? d.id : "",
            name: d ? d.name : "Qiongjiu",
            subLine: d && d.gun_name ? `Doll 5★ · ${d.gun_name}` : "Doll Standard 5★",
            img: d ? (d.full_image_url || d.portrait_url || d.chibi_url || "") : "",
            blendMul: false,
        };
    }

    function renderStandardDossierCard() {
        if (!gStandardDossierCard) return;
        const remain5 = Math.max(1, 80 - state.standardPity5);
        const tgt = getStandardTargetInfo();
        const avail260 = Math.floor(state.standardTotalPulls / 260) - state.standard260Claimed;
        const prog260 = state.standardTotalPulls % 260;
        const curr = state.standardTickets;

        const dPeritya = dollById["doll_peritya"];
        const dVepley = dollById["gfl2_vepley"];
        const dTololo = dollById["doll_tololo"];
        const dSabrina = dollById["gfl2_sabrina"];
        const artOf = (d) => (d ? (d.full_image_url || d.portrait_url || "") : "");

        // 4 ảnh vũ khí thật tách nền/studio trắng sạch từ từ điển Armory & AK-Alfa (0 ảnh skin ảo!)
        const pw1 = resolveStdWeaponSlot("80").img;
        const pw2 = resolveStdWeaponSlot("ak_alfa_tololo").img;
        const pw3 = resolveStdWeaponSlot("122").img;
        const pw4 = resolveStdWeaponSlot("283").img;

        gStandardDossierCard.innerHTML = `
            <div class="std-card-poster">
                <div class="std-poster-code-tl">F 7 E<br>R 5 A<br>P U</div>
                <div class="std-poster-code-tr">12 · 107-101</div>
                ${dPeritya ? `<img class="std-poster-doll p-top" src="${esc(artOf(dPeritya))}" alt="" decoding="async">` : ""}
                ${dVepley ? `<img class="std-poster-doll p-left" src="${esc(artOf(dVepley))}" alt="" decoding="async">` : ""}
                ${dTololo ? `<img class="std-poster-doll p-right" src="${esc(artOf(dTololo))}" alt="" decoding="async">` : ""}
                ${dSabrina ? `<img class="std-poster-doll p-front" src="${esc(artOf(dSabrina))}" alt="" decoding="async">` : ""}
                <div class="std-poster-grad"></div>
                <div class="std-poster-weapons">
                    ${pw1 ? `<img class="std-poster-w w1" src="${esc(pw1)}" alt="" decoding="async">` : ""}
                    ${pw2 ? `<img class="std-poster-w w2" src="${esc(pw2)}" alt="" decoding="async">` : ""}
                    ${pw3 ? `<img class="std-poster-w w3" src="${esc(pw3)}" alt="" decoding="async">` : ""}
                    ${pw4 ? `<img class="std-poster-w w4" src="${esc(pw4)}" alt="" decoding="async">` : ""}
                </div>
            </div>
            <div class="std-card-panel">
                <div class="std-kanji-wm" aria-hidden="true">機</div>
                <div class="std-card-head">
                    <div class="std-serial-row">
                        <span class="std-serial-code">E535-116-917</span>
                        <span class="std-serial-bars" aria-hidden="true"></span>
                    </div>
                    <h2 class="std-main-title">Truy Cập Tiêu Chuẩn</h2>
                    <div class="std-pity-bar">&bull; Sau ${remain5} lần chắc chắn nhận phần thưởng Tinh Anh</div>
                    <div class="std-notes">
                        <span>Truy cập x10 chắc chắn nhận phần thưởng Tiêu Chuẩn trở lên</span>
                        <span>Vui lòng nhấn [Chi tiết] để xem hướng dẫn truy cập và tỷ lệ xuất hiện phần thưởng.</span>
                    </div>

                    <div class="std-target-strip" id="stdTargetStripBtn" role="button" tabindex="0" title="Bấm để chọn Doll hoặc Vũ Khí tăng 50% tỷ lệ Tinh Anh">
                        <button type="button" class="std-swap-btn" id="btnOpenStdTargetModal" aria-label="Đổi đối tượng tăng tỷ lệ">&#8644;</button>
                        <div class="std-target-thumb">
                            <img class="${tgt.type === "weapon" ? `is-weap${tgt.blendMul ? " blend-mul" : ""}` : "is-doll"}" src="${esc(tgt.img)}" alt="${esc(tgt.name)}" decoding="async">
                        </div>
                        <div class="std-target-info">
                            <div class="std-target-name">&bull; ${esc(tgt.name)} &bull;</div>
                            ${tgt.subLine ? `<div class="std-target-sub">&bull; ${esc(tgt.subLine)} &bull;</div>` : ""}
                            <div class="std-target-ribbon">50% tỷ lệ xuất hiện Tinh Anh</div>
                        </div>
                    </div>

                    <div class="std-m260-mini">
                        <span>Mốc 260 tự chọn: <strong>${avail260 > 0 ? "ĐỦ MỐC!" : `${prog260} / 260`}</strong></span>
                        <button type="button" class="std-m260-btn ${avail260 > 0 ? "ready" : ""}" id="btnStdCard260" ${avail260 > 0 ? "" : "disabled"}>
                            ${avail260 > 0 ? `Nhận 5★ (${avail260})` : `Còn ${260 - prog260}`}
                        </button>
                    </div>
                </div>

                <div class="std-pull-row">
                    <div class="std-pull-slot">
                        <span class="std-pull-cost">${ico("standard", "sm")} x1</span>
                        <button type="button" class="std-pull-btn x1" id="btnStdCardX1" ${isAnimating || curr < 1 ? "disabled" : ""}>Truy cập x1</button>
                    </div>
                    <div class="std-pull-slot">
                        <span class="std-pull-cost x10">${ico("standard", "sm")} x10</span>
                        <button type="button" class="std-pull-btn x10" id="btnStdCardX10" ${isAnimating || curr < 10 ? "disabled" : ""}>Truy cập x10</button>
                    </div>
                </div>
            </div>
        `;
    }

    let stdPickDraftTab = "doll";
    let stdPickDraftType = "doll";
    let stdPickDraftId = "";

    function renderStdPickGrid() {
        if (!stdPickGrid) return;
        if (stdPickTabDoll) stdPickTabDoll.classList.toggle("active", stdPickDraftTab === "doll");
        if (stdPickTabWeap) stdPickTabWeap.classList.toggle("active", stdPickDraftTab === "weapon");

        if (stdPickDraftTab === "doll") {
            stdPickGrid.innerHTML = standardDolls5.map((d) => {
                const isSel = stdPickDraftType === "doll" && String(stdPickDraftId) === String(d.id);
                const owned = state.ownedDolls[d.id] || 0;
                const img = d.full_image_url || d.portrait_url || d.chibi_url || "";
                return `
                    <div class="std-pick-card ${isSel ? "selected" : ""}" data-std-pick-type="doll" data-std-pick-id="${esc(d.id)}">
                        <div class="std-pick-visual">
                            <button type="button" class="std-pick-inspect" data-std-inspect-doll="${esc(d.id)}" title="Xem Hồ Sơ ${esc(d.name)}">🔍</button>
                            <span class="std-pick-check" aria-hidden="true">&#10003;</span>
                            <img class="is-doll" src="${esc(img)}" alt="${esc(d.name)}" decoding="async">
                            ${owned > 0 ? `<div class="std-pick-owned">Đã nhận (${owned})</div>` : ""}
                        </div>
                        <div class="std-pick-name">
                            <span class="std-pick-main">${esc(d.name)}</span>
                        </div>
                    </div>
                `;
            }).join("");
        } else {
            stdPickGrid.innerHTML = STANDARD_WEAPON_SLOTS.map((slot) => {
                const info = resolveStdWeaponSlot(slot);
                const isSel = stdPickDraftType === "weapon" && String(stdPickDraftId) === String(info.slotKey);
                const owned = info.wid ? (state.ownedWeapons[info.wid] || 0) : 0;
                const calLvl = owned > 0 ? getWeaponLevel(info.wid) : 0;
                const inspectAttr = info.noModFo4
                    ? `data-std-inspect-doll="${esc(info.dollId || "doll_tololo")}" title="Xem Hồ Sơ Nhân Vật ${esc(info.doll || "Tololo")} (Súng trấn AK-Alfa)"`
                    : `data-std-inspect-wid="${info.wid}" title="Xem Hồ Sơ Khí Tài #${info.wid} ${esc(info.fullTitle)}"`;
                const statusBadge = info.noModFo4
                    ? `<div class="std-pick-owned is-sig">[Súng trấn ${esc(info.doll || "Tololo")}]</div>`
                    : (owned > 0 ? `<div class="std-pick-owned">Đã nhận (R${calLvl})</div>` : "");
                return `
                    <div class="std-pick-card ${isSel ? "selected" : ""}" data-std-pick-type="weapon" data-std-pick-id="${esc(info.slotKey)}" title="${esc(info.fullTitle)}">
                        <div class="std-pick-visual">
                            <button type="button" class="std-pick-inspect" ${inspectAttr}>🔍</button>
                            <span class="std-pick-check" aria-hidden="true">&#10003;</span>
                            <img class="is-weap${info.blendMul ? " blend-mul" : ""}" src="${esc(info.img)}" alt="${esc(info.cardLabel)}" decoding="async">
                            ${statusBadge}
                        </div>
                        <div class="std-pick-name">
                            <span class="std-pick-main">${esc(info.cardLabel)}</span>
                            ${info.subLine ? `<span class="std-pick-alias">${esc(info.subLine)}</span>` : ""}
                        </div>
                    </div>
                `;
            }).join("");
        }
    }

    function openStdTargetModal() {
        if (!stdTargetModal) return;
        const cur = getStandardTargetInfo();
        stdPickDraftType = cur.type;
        stdPickDraftTab = cur.type;
        stdPickDraftId = String(cur.slotKey || cur.id || "");
        renderStdPickGrid();
        stdTargetModal.classList.add("open");
        playUiSfx("modal_open");
    }

    function closeStdTargetModal() {
        if (stdTargetModal) stdTargetModal.classList.remove("open");
        if (stdTargetConfirmModal) stdTargetConfirmModal.classList.remove("open");
        playUiSfx("modal_close");
    }

    function openStdTargetConfirmModal() {
        if (!stdTargetConfirmModal || !stdConfirmBody) return;
        let dispName = "";
        if (stdPickDraftType === "weapon") {
            const info = resolveStdWeaponSlot(stdPickDraftId);
            dispName = info.subLine ? `${info.cardLabel} (${info.subLine})` : info.cardLabel;
        } else {
            const d = dollById[String(stdPickDraftId)];
            dispName = d ? d.name : "";
        }
        if (!dispName) return;
        stdConfirmBody.innerHTML = `Xác nhận chọn <span class="hl">${esc(dispName)}</span> làm đối tượng tăng tỷ lệ?`;
        stdTargetConfirmModal.classList.add("open");
        playUiSfx("modal_open");
    }

    function commitStdTargetSelection() {
        state.standardTargetType = stdPickDraftType === "weapon" ? "weapon" : "doll";
        if (state.standardTargetType === "weapon") {
            const info = resolveStdWeaponSlot(stdPickDraftId);
            state.standardTargetId = info.wid ? Number(info.wid) : String(info.slotKey);
        } else {
            state.standardTargetId = String(stdPickDraftId);
        }
        state.standardSubMode = state.standardTargetType;
        saveState();
        if (stdTargetConfirmModal) stdTargetConfirmModal.classList.remove("open");
        if (stdTargetModal) stdTargetModal.classList.remove("open");
        renderHud();
        renderStageBanner();
        const tgt = getStandardTargetInfo();
        playSfx("gfl2");
        notify(`🎯 Đã chọn ${tgt.name} làm đối tượng tăng 50% tỷ lệ Standard!`);
    }

    function renderStageBanner() {
        renderSidebar();
        const ctx = getBannerContext();
        const activeTgt = getActiveTarget(ctx);
        const accent = ctx.era ? ctx.era.accent : ctx.def.accent;
        gStagePanel.style.setProperty("--stage-accent", accent);

        const isStd = ctx.def.id === "standard_doll";
        const isGfl1Legacy = ctx.def.id === "griffin_legacy";
        const isStdWeapon = isStd && state.standardSubMode === "weapon";
        const isLunchbox = ctx.def.mode === "lunchbox";

        if (gGfl2StageFrame) gGfl2StageFrame.classList.toggle("is-standard-mode", isStd);
        if (isStd) {
            if (gHeroBgImg) gHeroBgImg.src = "assets/bg/bg_gfl2.webp";
            if (gStdModeSwitch) gStdModeSwitch.style.display = "none";
            if (gStdMilestoneBar) gStdMilestoneBar.style.display = "none";
            if (gGfl1CurrSwitch) gGfl1CurrSwitch.style.display = "none";
            if (gLunchboxModeNote) gLunchboxModeNote.style.display = "none";
            if (gTargetSwitcher) { gTargetSwitcher.style.display = "none"; gTargetSwitcher.innerHTML = ""; }
            const gTgmCustomBtnEl = document.getElementById("gTgmCustomBannerBtn");
            const gTgmResetBtnEl = document.getElementById("gTgmResetCustomBtn");
            if (gTgmCustomBtnEl) gTgmCustomBtnEl.style.display = "none";
            if (gTgmResetBtnEl) gTgmResetBtnEl.style.display = "none";
            renderStandardDossierCard();
            renderPullButtons();
            syncStageBgVideo(null);
            return;
        }
        const epRot = ctx.epRot || getActiveEpisodeRotation();
        const totalEpW = Math.max(1, EPISODE_ROTATIONS.length);
        const customBadgeHtml = ctx.isCustomTgm ? `<span class="tgm-custom-badge" style="font-size:11px; vertical-align:middle;">[CUSTOM TGM]</span>` : "";

        // Ảnh nền chiến trường tối mờ phía sau (100% ảnh thật có sẵn trong assets/bg/)
        if (gHeroBgImg) {
            const wantBg = isLunchbox ? "assets/bg/bg_fallout4.webp" : "assets/bg/bg_gfl2.webp";
            if (gHeroBgImg.getAttribute("src") !== wantBg) gHeroBgImg.src = wantBg;
        }

        // Nút TGM 🛠️ Tùy chỉnh Banner & ↺ Gốc
        const gTgmCustomBtnEl = document.getElementById("gTgmCustomBannerBtn");
        const gTgmResetBtnEl = document.getElementById("gTgmResetCustomBtn");
        const allowCustom = isTgmActive() && canUseTgmCustomOnBanner(ctx.def);
        if (gTgmCustomBtnEl) {
            gTgmCustomBtnEl.style.display = allowCustom ? "inline-flex" : "none";
            gTgmCustomBtnEl.textContent = ctx.isCustomTgm ? "🛠️ Sửa TGM" : "🛠️ Tùy chỉnh";
        }
        if (gTgmResetBtnEl) {
            gTgmResetBtnEl.style.display = (allowCustom && ctx.isCustomTgm) ? "inline-flex" : "none";
        }

        // Công tắc Standard (Nhân Vật / Vũ Khí) & Griffin Legacy (Giới Hạn / Thường)
        gStdModeSwitch.style.display = isStd ? "inline-flex" : "none";
        if (isStd) {
            gStdModeSwitch.querySelectorAll("[data-std-mode]").forEach((btn) => {
                btn.classList.toggle("active", btn.dataset.stdMode === state.standardSubMode);
            });
        }
        if (gGfl1CurrSwitch) {
            gGfl1CurrSwitch.style.display = isGfl1Legacy ? "inline-flex" : "none";
            if (isGfl1Legacy) {
                gGfl1CurrSwitch.querySelectorAll("[data-gfl1-curr]").forEach((btn) => {
                    btn.classList.toggle("active", btn.dataset.gfl1Curr === state.gfl1Currency);
                });
            }
        }
        gLunchboxModeNote.style.display = isLunchbox ? "block" : "none";

        // Mốc 260 Standard (đặt gọn góc phải phía trên cụm nút quay)
        if (isStd) {
            const avail260 = Math.floor(state.standardTotalPulls / 260) - state.standard260Claimed;
            const prog = state.standardTotalPulls % 260;
            gStdMilestoneBar.style.display = "flex";
            gStdMilestoneBar.innerHTML = `
                <span>Mốc 260: <strong>${avail260 > 0 ? "ĐỦ MỐC!" : `${prog}/260`}</strong></span>
                <button type="button" class="g-btn ${avail260 > 0 ? "claim-260" : ""}" id="btnClaim260" style="padding:3px 8px; font-size:11px;" ${avail260 > 0 ? "" : "disabled"}>
                    ${avail260 > 0 ? `Nhận 5★ (${avail260})` : `Thiếu ${260 - prog}`}
                </button>
            `;
            const cBtn = document.getElementById("btnClaim260");
            if (cBtn) cBtn.addEventListener("click", () => openCore5Modal("milestone260"));
        } else {
            gStdMilestoneBar.style.display = "none";
        }

        // Xác định Nhân vật / Vũ khí ĐỨNG CHÍNH ở trung tâm-phải sân khấu chuẩn Sunborn V4.4
        const showDolls = (ctx.def.mode === "doll" && !isStdWeapon);
        let subtitleLine = "";
        let tagsHtml = "";
        let activeHeroDollForVideo = null;

        if (showDolls) {
            const list = ctx.featuredDolls || [];
            const isSelectable = (ctx.def.id === "targeted_doll" || ctx.def.id === "selective_doll" || ctx.def.id === "griffin_legacy" || ctx.def.kind === "season_doll" || ctx.isCustomTgm);
            let mainDoll = isSelectable ? (activeTgt.item || list[0] || null) : null;
            if (!mainDoll && list.length) {
                const safeIdx = ((heroPreviewIndex % list.length) + list.length) % list.length;
                mainDoll = list[safeIdx];
            }
            activeHeroDollForVideo = mainDoll;

            if (mainDoll) {
                const isDoro = mainDoll.id === "doll_doro";
                const artUrl = mainDoll.full_image_url || mainDoll.portrait_url || "";
                const owned = state.ownedDolls[mainDoll.id] || 0;
                const upgTxt = owned ? formatDollLevel(mainDoll, false) : "";

                if (gHeroCenterArt) {
                    const fbUrl = mainDoll.chibi_url || mainDoll.portrait_url || "";
                    gHeroCenterArt.className = "g-hero-center-art is-doll";
                    gHeroCenterArt.innerHTML = `
                        <img class="g-hero-main-img ${isDoro ? "doro-art" : ""}"
                             src="${esc(artUrl)}" alt="${esc(mainDoll.name)}"
                             data-open-doll="${esc(mainDoll.id)}"
                             referrerpolicy="no-referrer" decoding="async"
                             onerror="if(this.dataset.fb)return;this.dataset.fb='1';this.src='${esc(fbUrl)}';">
                    `;
                }

                // Tầng 1: 1 dòng text gọn nhẹ không đóng khung hộp
                const metaParts = [mainDoll.game_version || "GFL2", mainDoll.wclass || "T-DOLL"];
                if (mainDoll.gfl1_name) metaParts.push(mainDoll.gfl1_name);
                if (upgTxt) metaParts.push(upgTxt);
                tagsHtml = `<span class="g-meta-dot" aria-hidden="true"></span><span>${metaParts.map((s) => esc(s)).join('<span class="g-meta-sep"> · </span>')}</span>`;

                gBannerTitle.innerHTML = `${esc(mainDoll.name)}${customBadgeHtml}`;
                if (gHeroInspectBtn) {
                    gHeroInspectBtn.style.display = "inline-flex";
                    gHeroInspectBtn.dataset.openDoll = mainDoll.id;
                    delete gHeroInspectBtn.dataset.openWid;
                    gHeroInspectBtn.title = `Mở Hồ Sơ ${mainDoll.name}`;
                }
            } else {
                gBannerTitle.innerHTML = `${esc(ctx.def.title)}${customBadgeHtml}`;
                if (gHeroInspectBtn) gHeroInspectBtn.style.display = "none";
            }

            if (ctx.isCustomTgm) {
                subtitleLine = `God Mode Custom Banner · ${list.length} mục tiêu tự chọn`;
            } else if (ctx.def.kind === "season_doll") {
                subtitleLine = `Mùa Truyện Elmo · ${epRot.tag} (${epRot.weekIndex + 1}/${totalEpW})`;
            } else if (ctx.def.id === "targeted_doll" && ctx.rot && ctx.rot.region) {
                const regStr = ctx.rot.region === "cn" ? "CN" : "Global";
                subtitleLine = `Truy Cập Định Hướng · GFL2 ${regStr} #${ctx.rot.seqIndex || 1} (${ctx.rot.dateRangeVn || ""})`;
            } else if (ctx.def.id === "selective_doll") {
                subtitleLine = "Truy Cập Tự Chọn Đội Elmo · Kỷ Niệm 2 Năm";
            } else if (isGfl1Legacy) {
                subtitleLine = `Griffin & Kryuger Legacy · 5/${gfl1Dolls5.length} T-Doll 5★ GFL1`;
            } else {
                subtitleLine = `Truy Cập Thường Trực · ${standardDolls5.length} Nhân Vật 5★ Gốc`;
            }

            if (gTargetSwitcher) {
                if (list.length > 1) {
                    gTargetSwitcher.style.display = "flex";
                    const pills = list.map((d, idx) => {
                        const isActT = mainDoll && d.id === mainDoll.id;
                        const ava = d.portrait_url || d.chibi_url || d.full_image_url || "";
                        return `
                            <button type="button" class="g-tsw-pill ${isActT ? "active" : ""}"
                                    data-switch-doll="${esc(d.id)}" data-switch-idx="${idx}"
                                    data-selectable="${isSelectable ? "1" : "0"}"
                                    title="${isSelectable ? `Khóa mục tiêu 50/50: ${d.name}` : `Xem trước: ${d.name}`}">
                                <span class="g-tsw-ava"><img src="${esc(ava)}" alt="" loading="lazy" referrerpolicy="no-referrer" decoding="async"></span>
                                <span>${esc(d.name)}</span>
                            </button>
                        `;
                    }).join("");
                    gTargetSwitcher.innerHTML = `
                        <button type="button" class="g-tsw-arrow" data-switch-step="-1" title="Mục tiêu trước">&lsaquo;</button>
                        ${pills}
                        <button type="button" class="g-tsw-arrow" data-switch-step="1" title="Mục tiêu kế">&rsaquo;</button>
                    `;
                } else {
                    gTargetSwitcher.style.display = "none";
                    gTargetSwitcher.innerHTML = "";
                }
            }
        } else if (isLunchbox) {
            const list = ctx.featuredWeapons || [];
            const safeIdx = list.length ? (((heroPreviewIndex % list.length) + list.length) % list.length) : 0;
            const fw = list[safeIdx] || null;
            if (gHeroCenterArt) {
                gHeroCenterArt.className = "g-hero-center-art is-lunchbox";
                gHeroCenterArt.innerHTML = `
                    <img class="g-hero-main-img doro-art" style="max-height:56%;"
                         src="${esc(LUNCHBOX_IMG)}" alt="Vault-Tec Lunchbox"
                         id="idleLunchboxProp" decoding="async" title="Bấm mở Vault-Tec Lunchbox">
                `;
            }
            tagsHtml = `<span class="g-meta-dot" aria-hidden="true"></span><span>VAULT-TEC SUPPLY<span class="g-meta-sep"> · </span>FALLOUT 1/2/3/NV/4<span class="g-meta-sep"> · </span>1% DORO</span>`;
            gBannerTitle.innerHTML = `Vault-Tec Lunchbox`;
            subtitleLine = fw ? `Tiêu điểm 5★: #${fw.id} ${shortName(fw.display_title, 36)}` : "Kho Vũ Khí Đất Hoang & Mod Vô Chủ";
            if (gHeroInspectBtn) {
                if (fw) {
                    gHeroInspectBtn.style.display = "inline-flex";
                    gHeroInspectBtn.dataset.openWid = String(fw.id);
                    delete gHeroInspectBtn.dataset.openDoll;
                    gHeroInspectBtn.title = `Xem hồ sơ #${fw.id} ${fw.display_title}`;
                } else {
                    gHeroInspectBtn.style.display = "none";
                }
            }
            if (gTargetSwitcher) {
                gTargetSwitcher.style.display = "none";
                gTargetSwitcher.innerHTML = "";
            }
        } else {
            // Banner Vũ Khí: khung ánh sáng kỹ thuật tối (BỎ HOÀN TOÀN hộp trắng chói!)
            const list = ctx.featuredWeapons || [];
            const isSelectableW = (ctx.def.id === "targeted_weapon" || ctx.def.id === "era_weapon" || ctx.def.kind === "season_weapon" || ctx.isCustomTgm);
            let mainW = isSelectableW ? (activeTgt.item || list[0] || null) : null;
            if (!mainW && list.length) {
                const safeIdx = ((heroPreviewIndex % list.length) + list.length) % list.length;
                mainW = list[safeIdx];
            }

            if (mainW) {
                const img = mainW.weapon_image_url || mainW.mod_cover_image_url || "";
                const isDark = isDarkImgStage(mainW, img);
                const owned = state.ownedWeapons[mainW.id] || 0;
                const upgTxt = owned ? `R${getWeaponLevel(mainW.id)}` : "";
                if (gHeroCenterArt) {
                    gHeroCenterArt.className = "g-hero-center-art is-weapon";
                    gHeroCenterArt.innerHTML = `
                        <div class="g-weap-holo-stage ${isDark ? "" : "is-light-src"}" data-open-wid="${mainW.id}">
                            <img class="g-hero-main-img weapon-art ${isDark ? "" : "blend-multiply"}"
                                 src="${esc(img)}" alt="${esc(mainW.display_title)}"
                                 referrerpolicy="no-referrer" decoding="async">
                        </div>
                    `;
                }
                const metaParts = [`#${String(mainW.id).padStart(3, "0")}`, mainW.category_label || "WEAPON"];
                if (mainW.tdoll_name) metaParts.push(`Trấn: ${mainW.tdoll_name}`);
                if (upgTxt) metaParts.push(upgTxt);
                tagsHtml = `<span class="g-meta-dot" aria-hidden="true"></span><span>${metaParts.map((s) => esc(s)).join('<span class="g-meta-sep"> · </span>')}</span>`;

                gBannerTitle.innerHTML = `${esc(shortName(mainW.display_title || mainW.raw_heading || "Vũ Khí 5★", 30))}${customBadgeHtml}`;
                if (gHeroInspectBtn) {
                    gHeroInspectBtn.style.display = "inline-flex";
                    gHeroInspectBtn.dataset.openWid = String(mainW.id);
                    delete gHeroInspectBtn.dataset.openDoll;
                    gHeroInspectBtn.title = `Mở Hồ Sơ Gun Fact #${mainW.id}`;
                }
            } else {
                gBannerTitle.innerHTML = `${esc(ctx.def.title)}${customBadgeHtml}`;
                if (gHeroInspectBtn) gHeroInspectBtn.style.display = "none";
            }

            if (ctx.isCustomTgm) {
                subtitleLine = `God Mode Custom Arsenal · ${list.length} vũ khí tự chọn`;
            } else if (ctx.def.kind === "season_weapon") {
                subtitleLine = `Nâng Cấp Quân Sự · ${epRot.tag} (${epRot.weekIndex + 1}/${totalEpW})`;
            } else if (ctx.def.id === "targeted_weapon" && ctx.rot && ctx.rot.region) {
                const regStr = ctx.rot.region === "cn" ? "CN" : "Global";
                subtitleLine = `Military Upgrade · GFL2 ${regStr} #${ctx.rot.seqIndex || 1} (${ctx.rot.dateRangeVn || ""})`;
            } else if (ctx.def.id === "era_weapon" && ctx.era) {
                subtitleLine = `${ctx.era.tag} · ${ctx.era.title}`;
            } else {
                subtitleLine = `Standard Vũ Khí · ${standardWeapons5.length} Vũ Khí 5★ Gốc`;
            }

            if (gTargetSwitcher) {
                if (list.length > 1) {
                    gTargetSwitcher.style.display = "flex";
                    const pills = list.map((fw, idx) => {
                        const isActW = mainW && fw.id === mainW.id;
                        const wimg = fw.weapon_image_url || fw.mod_cover_image_url || "";
                        const isL = !isDarkImgStage(fw, wimg);
                        return `
                            <button type="button" class="g-tsw-pill ${isActW ? "active" : ""}"
                                    data-switch-wid="${fw.id}" data-switch-idx="${idx}"
                                    data-selectable-w="${isSelectableW ? "1" : "0"}"
                                    title="${isSelectableW ? `Khóa Trấn Phái 75/25: #${fw.id} ${fw.display_title}` : `Xem trước #${fw.id}`}">
                                <span class="g-tsw-ava weap ${isL ? "light" : ""}"><img src="${esc(wimg)}" alt="" loading="lazy" referrerpolicy="no-referrer" decoding="async"></span>
                                <span>#${fw.id} ${esc(shortName(fw.tdoll_name || fw.display_title, 12))}</span>
                            </button>
                        `;
                    }).join("");
                    gTargetSwitcher.innerHTML = `
                        <button type="button" class="g-tsw-arrow" data-switch-step="-1" title="Vũ khí trước">&lsaquo;</button>
                        ${pills}
                        <button type="button" class="g-tsw-arrow" data-switch-step="1" title="Vũ khí kế">&rsaquo;</button>
                    `;
                } else {
                    gTargetSwitcher.style.display = "none";
                    gTargetSwitcher.innerHTML = "";
                }
            }
        }

        if (gHeroTagsRow) gHeroTagsRow.innerHTML = tagsHtml;
        if (gBannerKicker) gBannerKicker.textContent = subtitleLine;
        if (gBannerExtraStrip) {
            gBannerExtraStrip.innerHTML = "";
            gBannerExtraStrip.style.display = "none";
        }
        renderPullButtons();
        syncStageBgVideo(activeHeroDollForVideo);
    }

    function getBannerCutscenePolicy(ctxArg) {
        const ctx = ctxArg || getBannerContext();
        if (!ctx || !ctx.def) return { locked: true, mode: "gfl2", label: "🎬 GFL2 POD (Cố định)" };
        if (ctx.def.mode === "lunchbox") return { locked: true, mode: "lunchbox", label: "" };
        if (ctx.def.id === "griffin_legacy") {
            return { locked: true, mode: "gfl1", label: "🎬 GFL1 DROP (Cố định)" };
        }
        const isStdWeapon = ctx.def.id === "standard_doll" && state.standardSubMode === "weapon";
        if (ctx.def.mode === "weapon" || isStdWeapon) {
            return { locked: false, mode: state.cutsceneMode === "gfl1" ? "gfl1" : "gfl2", label: "" };
        }
        // Tất cả Banner Nhân Vật GFL2 (Targeted Doll, Selective Doll, Mùa 5 Doll, Standard Nhân Vật) -> KHÓA CỨNG GFL2 POD
        return { locked: true, mode: "gfl2", label: "🎬 GFL2 POD (Cố định)" };
    }

    function renderPullButtons() {
        const ctx = getBannerContext();
        const cPol = getBannerCutscenePolicy(ctx);
        if (cPol.locked) {
            // Ẩn hoàn toàn công tắc video trên các Banner Nhân Vật GFL2, Griffin Legacy và Lunchbox!
            if (cPol.mode === "gfl1" || cPol.mode === "gfl2") state.cutsceneMode = cPol.mode;
            gCutsceneSwitch.style.display = "none";
            gCutsceneSwitch.classList.remove("locked");
        } else {
            // Chỉ hiện công tắc 2 chiều GFL2 POD ⇄ GFL1 DROP trên các Banner Vũ Khí!
            gCutsceneSwitch.style.display = "inline-flex";
            gCutsceneSwitch.classList.remove("locked");
            modeBtns.forEach((b) => {
                b.style.display = "";
                b.classList.toggle("active", b.dataset.mode === state.cutsceneMode);
            });
        }
        const activeTgt = getActiveTarget(ctx);
        const tgtSuffix = activeTgt.label ? ` · ${shortName(activeTgt.label, 14)}` : "";

        if (ctx.def.mode === "lunchbox") {
            gPullButtons.innerHTML = `
                <div class="pull-cta-slot">
                    <span class="pull-cta-cost">${ico("lunchbox", "sm")} x1</span>
                    <button type="button" class="pull-cta lunchbox-cta" id="btnOpenLunchbox" ${isAnimating || state.lunchboxes < 1 ? "disabled" : ""}>
                        Mở 1 Lunchbox (Còn ${state.lunchboxes})
                    </button>
                </div>
            `;
            return;
        }
        const isStd = ctx.def.currency === "standard";
        const useStdTicket = isStd || (ctx.def.id === "griffin_legacy" && state.gfl1Currency === "standard");
        const curr = useStdTicket ? state.standardTickets : state.targetedTickets;
        const iconKey = useStdTicket ? "standard" : "targeted";
        const cls10 = useStdTicket ? "std-x10" : "pod-x10";
        gPullButtons.innerHTML = `
            <div class="pull-cta-slot">
                <span class="pull-cta-cost">${ico(iconKey, "sm")} x1</span>
                <button type="button" class="pull-cta pod-x1" id="btnPodX1" ${isAnimating || curr < 1 ? "disabled" : ""}>Truy cập x1</button>
            </div>
            <div class="pull-cta-slot">
                <span class="pull-cta-cost is-x10">${ico(iconKey, "sm")} x10</span>
                <button type="button" class="pull-cta ${cls10}" id="btnPodX10" ${isAnimating || curr < 10 ? "disabled" : ""}>Truy cập x10</button>
            </div>
        `;
    }

    function renderArenaIdle() {
        if (!gUnboxArena) return;
        gUnboxArena.innerHTML = "";
        gUnboxArena.classList.add("is-collapsed");
    }

    // === FULL-SCREEN FIRST-TIME ACQUISITION / 5★ SHOWCASE (VIỆT HÓA MẶC ĐỊNH + [VI/EN]) ===
    function renderShowcaseItem(idx) {
        if (typewriterTimer) { clearInterval(typewriterTimer); typewriterTimer = null; }
        const res = showcaseQueue[idx];
        if (!res) { closeShowcase(); return; }

        const is5 = res.rarity === 5;
        firstRevealOverlay.classList.toggle("tier4", !is5);
        frSlashBeam.style.animation = "none";
        void frSlashBeam.offsetWidth;
        frSlashBeam.style.animation = "";
        if (frSparkBurst) {
            frSparkBurst.style.animation = "none";
            void frSparkBurst.offsetWidth;
            frSparkBurst.style.animation = "";
        }

        const starsHtml = Array.from({ length: res.rarity }, (_, si) =>
            `<span class="fr-star-item" style="animation-delay:${0.28 + si * 0.10}s;">★</span>`
        ).join("");

        let visualUrl = "", nameTxt = "", subTxt = "", stampText = "", voiceUrl = "", sfxKey = "gfl2", extraCardHtml = "", quoteBoxHtml = "", victoryStageHtml = "";
        let qPair = { vi: "", en: "" };
        const isWeapon = res.kind === "weapon";

        if (res.kind === "doll") {
            const d = res.doll;
            visualUrl = d.full_image_url || d.portrait_url || "";
            nameTxt = d.name;
            const g1 = d.gfl1_name ? ` (${d.gfl1_name})` : "";
            const dupTag = res.bonusCores
                ? ` · ${res.maxDupeBonus ? "MAX ×2" : "+1 Bản sao"} (+${res.bonusCores} Mảnh${res.bonusDummyCores ? ` · +${res.bonusDummyCores} Core` : ""})`
                : "";
            const unitTag = getUnitRoleLabel(d);
            subTxt = `${d.is_human ? `${unitTag} · NHÂN SỰ` : d.game_version}${g1} · ${d.wclass} · ${formatDollLevel(d, true)}${dupTag}`;
            stampText = d.is_human
                ? (res.isNew ? `NEW ★ ${unitTag} · NHÂN SỰ` : `${unitTag} · NHÂN SỰ (+1 BẢN SAO)`)
                : (res.isNew
                    ? (is5 ? "NEW 5★ T-DOLL ACQUISITION" : "NEW T-DOLL ACQUISITION")
                    : (res.isRateUp ? "5★ RATE-UP ACQUISITION" : "5★ ELITE T-DOLL"));
            voiceUrl = d.voice_url || d.greeting_voice_url || "";
            sfxKey = d.universe || "gfl2";
            qPair = getQuotePair(d, "doll");

            // Bảo toàn 100% clip Pull 3D (pull_video_url) của GFL2; với Doll GFL1 / không có clip 3D -> hiển thị Chibi Victory nổi bật!
            const hasPullVideo = Boolean(d.pull_video_url);
            const showcaseAnimUrl = !hasPullVideo
                ? (d.chibi_anim_victory || d.chibi_anim_idle || "")
                : "";
            const showcaseStaticUrl = d.chibi_url || "";
            if (showcaseAnimUrl && isChibiAnimActive()) {
                victoryStageHtml = `
                    <div class="fr-chibi-victory-stage" aria-hidden="true">
                        <img class="fr-chibi-victory-img is-webp-anim"
                             src="${esc(showcaseAnimUrl)}"
                             data-chibi-auto="1"
                             data-anim-src="${esc(showcaseAnimUrl)}"
                             data-static-src="${esc(showcaseStaticUrl || showcaseAnimUrl)}"
                             alt="${esc(d.name)} Victory Chibi" decoding="async" referrerpolicy="no-referrer">
                        <span class="fr-chibi-victory-tag">${d.chibi_anim_victory ? "★ VICTORY SD" : "★ LIVE SD"}</span>
                    </div>
                `;
            }

            const linkedW = (d.weapon_ids && d.weapon_ids.length) ? weaponById[d.weapon_ids[0]] : null;
            if (linkedW) {
                const wimg = linkedW.weapon_image_url || linkedW.mod_cover_image_url || "";
                const dk = isDarkImgStage(linkedW, wimg) ? "dark" : "";
                extraCardHtml = `
                    <div class="fr-weapon-card">
                        <div class="fr-weapon-thumb ${dk}"><img src="${esc(wimg)}" alt="${esc(linkedW.display_title)}" referrerpolicy="no-referrer" decoding="async"></div>
                        <div style="min-width:0;">
                            <div style="font-family:var(--font-ui); font-size:15px; font-weight:700; color:#fff;">${esc(linkedW.display_title)}</div>
                        </div>
                    </div>
                `;
            }
            quoteBoxHtml = `
                <div class="fr-quote-box">
                    <span class="fr-quote-corner">
                        ${voiceUrl ? `<button type="button" class="fr-replay-btn" id="frReplayVoiceBtn" title="Phát lại giọng nói">🔊 Nghe lại</button>` : ""}
                        <button type="button" class="g-lang-toggle" id="frLangToggle" data-lang="vi" title="Đổi Tiếng Việt / Tiếng Anh">[VI/EN]</button>
                    </span>
                    <div id="frQuoteTypewriter"></div>
                </div>
            `;
        } else {
            const w = res.weapon;
            const img = w.weapon_image_url || w.mod_cover_image_url || "";
            visualUrl = img;
            nameTxt = w.display_title || w.raw_heading;
            const dupTag = res.bonusCores
                ? ` · ${res.maxDupeBonus ? "R6 MAX ×2" : "+1 Bản sao"} (+${res.bonusCores} Mảnh)`
                : "";
            subTxt = `${w.category_label} · ${UNIVERSE_LABELS[w.universe] || "MOD FO4"} · R${getWeaponLevel(w.id)}${dupTag}`;
            stampText = res.isNew
                ? (is5 ? "NEW 5★ WEAPON ACQUISITION" : "NEW WEAPON ACQUISITION")
                : (res.isRateUp ? "5★ SIGNATURE RATE-UP (75/25)" : "5★ LEGENDARY WEAPON");
            // Chuẩn 100% GFL2: rớt Vũ Khí KHÔNG có khung chủ sở hữu, KHÔNG có hộp thoại và KHÔNG phát giọng nói nhân vật!
            voiceUrl = "";
            sfxKey = w.universe || "gfl2";
            extraCardHtml = "";
            quoteBoxHtml = "";
        }

        frStage.innerHTML = `
            <div class="fr-visual-col">
                <img class="fr-portrait" src="${esc(visualUrl)}" alt="${esc(nameTxt)}" referrerpolicy="no-referrer" decoding="async">
                ${victoryStageHtml}
            </div>
            <div class="fr-info-col">
                <div class="fr-stamp">${stampText}</div>
                <div class="fr-stars">${starsHtml}</div>
                <h2 class="fr-name">${esc(nameTxt)}</h2>
                <div class="fr-sub">${esc(subTxt)}</div>
                ${extraCardHtml}
                ${quoteBoxHtml}
            </div>
        `;
        frHint.textContent = window.__elmoShowcaseStepLabel
            ? `${window.__elmoShowcaseStepLabel} · Bấm bất kỳ đâu để tiếp tục`
            : `${idx + 1} / ${showcaseQueue.length} · Bấm bất kỳ đâu để tiếp tục`;

        if (!isWeapon) {
            const twEl = document.getElementById("frQuoteTypewriter");
            const langBtn = document.getElementById("frLangToggle");
            if (twEl) {
                const fullText = `"${qPair.vi}"`;
                let pos = 0;
                twEl.textContent = "";
                typewriterTimer = setInterval(() => {
                    pos += 2;
                    twEl.textContent = fullText.slice(0, pos);
                    if (pos >= fullText.length) { clearInterval(typewriterTimer); typewriterTimer = null; }
                }, 20);
            }
            if (langBtn && twEl) {
                langBtn.addEventListener("click", (ev) => {
                    ev.stopPropagation();
                    if (typewriterTimer) { clearInterval(typewriterTimer); typewriterTimer = null; }
                    const nextLang = langBtn.dataset.lang === "vi" ? "en" : "vi";
                    langBtn.dataset.lang = nextLang;
                    langBtn.classList.toggle("is-en", nextLang === "en");
                    langBtn.textContent = nextLang === "vi" ? "[VI/EN]" : "[EN/VI]";
                    twEl.textContent = `"${nextLang === "vi" ? qPair.vi : qPair.en}"`;
                });
            }
        }

        const replayBtn = document.getElementById("frReplayVoiceBtn");
        const triggerShowcaseVoice = () => {
            if (!voiceUrl || typeof window.__elmoPlayTdollVoice !== "function") return;
            window.__elmoPlayTdollVoice(
                voiceUrl,
                () => { if (replayBtn) { replayBtn.classList.add("speaking"); replayBtn.textContent = "🔊 Đang nói..."; } },
                () => { if (replayBtn) { replayBtn.classList.remove("speaking"); replayBtn.textContent = "🔊 Nghe lại"; } }
            );
        };
        if (replayBtn) {
            replayBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                triggerShowcaseVoice();
            });
        }

        if (!window.__elmoShowcaseSuppressVoice) {
            if (voiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
                triggerShowcaseVoice();
            } else {
                playSfx(sfxKey);
            }
        }
    }

    function openFirstRevealShowcase(items, onDone, opts = {}) {
        if (!items.length) { if (typeof onDone === "function") onDone(); return; }
        showcaseQueue = items;
        showcaseIndex = 0;
        showcaseFinishCallback = onDone;
        window.__elmoShowcaseSuppressVoice = Boolean(opts && opts.suppressInitialVoice);
        window.__elmoShowcaseStepLabel = (opts && opts.stepLabel) ? String(opts.stepLabel) : "";
        firstRevealOverlay.classList.add("open");
        renderShowcaseItem(0);
    }

    function closeShowcase() {
        if (typewriterTimer) { clearInterval(typewriterTimer); typewriterTimer = null; }
        firstRevealOverlay.classList.remove("open");
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        const cb = showcaseFinishCallback;
        showcaseFinishCallback = null;
        showcaseQueue = [];
        window.__elmoShowcaseSuppressVoice = false;
        window.__elmoShowcaseStepLabel = "";
        if (typeof cb === "function") cb();
    }

    firstRevealOverlay.addEventListener("click", (e) => {
        if (e.target.closest("#frSkipAllBtn") || e.target.closest("#frLangToggle") || e.target.closest("#frReplayVoiceBtn")) return;
        showcaseIndex += 1;
        if (showcaseIndex < showcaseQueue.length) renderShowcaseItem(showcaseIndex);
        else closeShowcase();
    });
    frSkipAllBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (revealSequenceActive) { skipAllGachaReveals(); return; }
        closeShowcase();
    });

    // === VOICE SPOTLIGHT CHO THẺ NHÂN VẬT (VIỆT HÓA MẶC ĐỊNH + [VI/EN]) ===
    function showDollVoiceSpotlight(d, autoPlay = true) {
        const host = document.getElementById("gVoiceSpotlightHost");
        if (!host || !d) return;
        const spotVoiceUrl = d.voice_url || d.greeting_voice_url || "";
        const hasVoice = Boolean(spotVoiceUrl);
        const qPair = getQuotePair(d, "doll");
        const linkedWid = (d.weapon_ids && d.weapon_ids.length) ? d.weapon_ids[0] : 0;

        host.innerHTML = `
            <div class="voice-spotlight ${d.rarity === 4 ? "r4-spot" : ""}">
                <div class="vs-portrait" id="gSpotPortrait" title="${hasVoice ? "Bấm phát lại giọng nói" : ""}">
                    <img src="${esc(d.full_image_url || d.portrait_url)}" alt="${esc(d.name)}" referrerpolicy="no-referrer" decoding="async">
                </div>
                <div class="vs-info">
                    <div class="vs-kicker">
                        <span>${starsText(d.rarity)} ${esc(getUnitRoleLabel(d))} ACQUISITION SPOTLIGHT</span>
                        <span class="chat-avatar-tag ${d.universe === "gfl2" ? "gfl2" : (d.universe === "nikke" ? "nikke" : "gfl1")}">${esc(d.voice_label || d.game_version)}</span>
                    </div>
                    <h3 class="vs-name">${esc(d.name)} ${d.gfl1_name ? `<span style="font-size:13px; color:var(--text-soft);">(${esc(d.gfl1_name)})</span>` : ""}</h3>
                    <div class="vs-quote vs-quote-wrap">
                        <span class="vs-quote-text" id="gSpotQuoteText">"${esc(qPair.vi)}"</span>
                        <button type="button" class="g-lang-toggle" id="gSpotLangToggle" data-lang="vi" title="Đổi Tiếng Việt / Tiếng Anh">[VI/EN]</button>
                    </div>
                    <div class="vs-actions">
                        ${hasVoice ? `<button type="button" class="g-btn accent" id="gSpotReplayBtn">Phát lại giọng nói</button>` : ""}
                        <button type="button" class="g-btn" id="gSpotOpenDollBtn">Hồ sơ Nhân Vật</button>
                        ${linkedWid ? `<button type="button" class="g-btn" id="gSpotOpenWeapBtn">Mở Hồ Sơ Súng</button>` : ""}
                    </div>
                </div>
            </div>
        `;

        const langBtn = document.getElementById("gSpotLangToggle");
        const qTextEl = document.getElementById("gSpotQuoteText");
        if (langBtn && qTextEl) {
            langBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                const nextLang = langBtn.dataset.lang === "vi" ? "en" : "vi";
                langBtn.dataset.lang = nextLang;
                langBtn.classList.toggle("is-en", nextLang === "en");
                langBtn.textContent = nextLang === "vi" ? "[VI/EN]" : "[EN/VI]";
                qTextEl.textContent = `"${nextLang === "vi" ? qPair.vi : qPair.en}"`;
            });
        }

        const triggerVoice = () => {
            if (!hasVoice || typeof window.__elmoPlayTdollVoice !== "function") return;
            const pEl = document.getElementById("gSpotPortrait");
            window.__elmoPlayTdollVoice(
                spotVoiceUrl,
                () => { if (pEl) pEl.classList.add("speaking"); },
                () => { if (pEl) pEl.classList.remove("speaking"); }
            );
        };
        const replayBtn = document.getElementById("gSpotReplayBtn");
        const portEl = document.getElementById("gSpotPortrait");
        const dollBtn = document.getElementById("gSpotOpenDollBtn");
        const weapBtn = document.getElementById("gSpotOpenWeapBtn");
        if (replayBtn) replayBtn.addEventListener("click", triggerVoice);
        if (portEl && hasVoice) portEl.addEventListener("click", triggerVoice);
        if (dollBtn) dollBtn.addEventListener("click", () => openDollDossierModal(d.id));
        if (weapBtn && linkedWid) weapBtn.addEventListener("click", () => { if (typeof window.__elmoOpenWeaponById === "function") window.__elmoOpenWeaponById(linkedWid, true, true); });
        if (autoPlay && hasVoice) triggerVoice();
    }

    // === DỰNG THẺ KẾT QUẢ ===
    function buildResultCardHtml(res, idx, startFlipped) {
        const rColor = RARITY_COLOR[res.rarity] || "#94a3b8";
        let badge = "";
        if (res.isStowawayDoro) badge = `<span class="gcard-tag rateup" style="background:linear-gradient(90deg,#ec4899,#f59e0b); color:#fff;">🎀 ĐI LẬU VÉ</span>`;
        else if (res.isRateUp && res.rarity === 5) badge = `<span class="gcard-tag rateup">RATE-UP</span>`;
        else if (res.offRate && res.rarity === 5) badge = `<span class="gcard-tag offrate">${res.kind === "doll" && res.doll && res.doll.game_version === "GFL1" ? "LỆCH GFL1" : "LỆCH STD"}</span>`;
        else if (res.isNew) badge = `<span class="gcard-tag new">NEW</span>`;
        else if (res.maxDupeBonus) badge = `<span class="gcard-tag rateup">MAX +${res.bonusCores}${ico("piece", "sm")}</span>`;
        else if (res.bonusCores > 0) badge = `<span class="gcard-tag dupe">+${res.bonusCores}${ico("piece", "sm")}</span>`;
        else badge = `<span class="gcard-tag dupe">x${res.count}</span>`;

        const delayMs = startFlipped ? idx * 45 : idx * 65;

        if (res.kind === "doll") {
            const d = res.doll;
            const artUrl = d.full_image_url || d.portrait_url || "";
            const sub = d.gfl1_name ? `${d.game_version} · ${d.gfl1_name}` : `${d.game_version} · ${d.wclass}`;
            const upgBadge = renderDollUpgradeBadgeHtml(d);
            return `
                <div class="gacha-card-slot ${startFlipped ? "flipped pop-in" : "pop-in"}"
                     style="--rarity-color:${rColor}; animation-delay:${delayMs}ms;"
                     data-slot-idx="${idx}" data-rarity="${res.rarity}" data-open-doll="${esc(d.id)}">
                    <div class="gacha-card-inner">
                        <div class="gcard-face gcard-back ${res.rarity === 5 ? "r5-back" : ""}">
                            <div class="gcard-back-emblem">★</div>
                            <div class="gcard-back-txt">${esc(getUnitRoleLabel(d))}</div>
                            <div class="gcard-back-hint">Bấm lật thẻ</div>
                        </div>
                        <div class="gcard-face gcard-front doll-full r${res.rarity}">
                            <div class="gcard-doll-bg"></div>
                            <img class="gcard-doll-art" src="${esc(artUrl)}" alt="${esc(d.name)}" loading="lazy" referrerpolicy="no-referrer" decoding="async">
                            <div class="gcard-doll-grad"></div>
                            <div class="gcard-top">
                                <span class="gcard-stars">${starsText(res.rarity)}</span>
                                ${badge}
                            </div>
                            <div class="gcard-body">
                                <div class="gcard-title">${esc(d.name)}</div>
                                <div class="gcard-sub">${esc(sub)}</div>
                                <div class="gcard-cta">
                                    ${upgBadge || `<span>${esc(d.wclass)}</span>`}
                                    <span style="color:${rColor}; font-weight:700;">${esc(d.wclass)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        let title = "", sub = "", img = "", isDark = false, openAttr = "", ctaLeft = "Chẩn đoán 2077", ctaRight = `${res.rarity}★`;
        if (res.kind === "weapon") {
            const w = res.weapon;
            title = w.display_title || w.raw_heading;
            sub = w.tdoll_name ? `${w.tdoll_name}` : (UNIVERSE_LABELS[w.universe] || w.category_label);
            img = w.weapon_image_url || w.mod_cover_image_url || "";
            isDark = isDarkImgStage(w, img);
            openAttr = `data-open-wid="${w.id}"`;
            ctaLeft = renderWeaponUpgradeBadgeHtml(w.id) || "Hồ Sơ Súng";
        } else {
            const t = res.trash;
            title = t.name;
            sub = `${t.origin} · +${t.cores} Mảnh`;
            img = t.image;
            isDark = true;
            openAttr = `data-open-trash="${esc(t.id)}"`;
        }

        const backHint = res.isFoilSlot ? "LÁ #5 (×2 RATE)" : `Lá #${idx + 1}`;
        return `
            <div class="gacha-card-slot ${startFlipped ? "flipped pop-in" : "pop-in"}"
                 style="--rarity-color:${rColor}; animation-delay:${delayMs}ms;"
                 data-slot-idx="${idx}" data-rarity="${res.rarity}" ${openAttr}>
                <div class="gacha-card-inner">
                    <div class="gcard-face gcard-back ${res.rarity === 5 || res.isFoilSlot ? "r5-back" : ""}">
                        <div class="gcard-back-emblem">${res.isFoilSlot ? "★" : "☢"}</div>
                        <div class="gcard-back-txt">VAULT-TEC</div>
                        <div class="gcard-back-hint">${backHint}</div>
                    </div>
                    <div class="gcard-face gcard-front r${res.rarity}">
                        <div class="gcard-top">
                            <span class="gcard-stars">${starsText(res.rarity)}</span>
                            ${badge}
                        </div>
                        <div class="gcard-img-box ${isDark ? "dark" : ""}">
                            <img src="${esc(img)}" alt="${esc(title)}" loading="lazy" referrerpolicy="no-referrer" decoding="async">
                        </div>
                        <div class="gcard-body">
                            <div class="gcard-title">${esc(title)}</div>
                            <div class="gcard-sub">${esc(sub)}</div>
                            <div class="gcard-cta">
                                <span>${ctaLeft}</span>
                                <span style="color:${rColor}; font-weight:700;">${ctaRight}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function spawnConfetti(container) {
        const layer = document.createElement("div");
        layer.className = "confetti-layer";
        const colors = ["#facc15", "#ff6b2b", "#38bdf8", "#a855f7", "#34d399", "#f43f5e", "#ffffff"];
        for (let i = 0; i < 62; i++) {
            const p = document.createElement("span");
            p.className = "confetti-piece";
            const angle = Math.random() * Math.PI * 2;
            const dist = 90 + Math.random() * 250;
            p.style.background = colors[i % colors.length];
            p.style.setProperty("--dx", `${Math.round(Math.cos(angle) * dist)}px`);
            p.style.setProperty("--dy", `${Math.round(Math.sin(angle) * dist - 40)}px`);
            p.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 900)}deg`);
            p.style.setProperty("--dur", `${(0.85 + Math.random() * 0.65).toFixed(2)}s`);
            layer.appendChild(p);
        }
        container.appendChild(layer);
        setTimeout(() => { layer.remove(); }, 1700);
    }

    function buildRepeatBarHtml() {
        const ctx = getBannerContext();
        const activeTgt = getActiveTarget(ctx);
        const tgtSuffix = activeTgt.label ? ` · ${shortName(activeTgt.label, 14)}` : "";
        if (ctx.def.mode === "lunchbox") {
            return `<div class="repeat-bar"><button type="button" class="pull-cta lunchbox-cta" id="btnRepeatLunchbox" ${state.lunchboxes < 1 ? "disabled" : ""}>${ico("lunchbox")} Mở Tiếp 1 Hộp Lunchbox (Còn ${state.lunchboxes})</button></div>`;
        }
        const isStd = ctx.def.currency === "standard";
        const curr = isStd ? state.standardTickets : state.targetedTickets;
        const ic = ico(isStd ? "standard" : "targeted");
        const cls10 = isStd ? "std-x10" : "pod-x10";
        const stdTag = isStd ? (state.standardSubMode === "weapon" ? " · Vũ Khí" : " · Nhân Vật") : tgtSuffix;
        return `
            <div class="repeat-bar">
                <button type="button" class="pull-cta pod-x1" id="btnRepeatX1" ${curr < 1 ? "disabled" : ""}>${ic} Quay Tiếp x1</button>
                <button type="button" class="pull-cta ${cls10}" id="btnRepeatX10" ${curr < 10 ? "disabled" : ""}>${ic} Quay Tiếp x10${esc(stdTag)}</button>
            </div>
        `;
    }

    function triggerWhiteFlash(atPeakCallback) {
        gachaWhiteFlash.classList.remove("flashing");
        void gachaWhiteFlash.offsetWidth;
        gachaWhiteFlash.classList.add("flashing");
        setTimeout(() => { if (typeof atPeakCallback === "function") atPeakCallback(); }, 135);
        setTimeout(() => { gachaWhiteFlash.classList.remove("flashing"); }, 680);
    }

    // === V4.5: MỞ HỘP VAULT-TEC LUNCHBOX TRÊN FULL-SCREEN OVERLAY (#gLunchboxOverlay) ===
    let lbFlippedCount = 0;

    function syncLunchboxOverlayLockUi() {
        const total = currentBatch.length || 5;
        const allFlipped = lbFlippedCount >= total;
        if (gLbStatusTxt) {
            gLbStatusTxt.textContent = allFlipped
                ? `Đã mở đủ ${total}/${total} thẻ — Bấm thẻ để xem Hồ Sơ hoặc bấm × để thoát`
                : `Đã lật: ${lbFlippedCount} / ${total} thẻ (Hãy lật đủ 5/5 thẻ để mở khóa nút ×)`;
        }
        if (gLbCloseBtn) {
            gLbCloseBtn.classList.toggle("locked", !allFlipped);
            gLbCloseBtn.title = allFlipped
                ? "Đóng và quay về sân khấu Banner Lunchbox"
                : "Hãy lật hết 5 thẻ trước khi đóng";
        }
        if (btnLbFlipAll) btnLbFlipAll.disabled = allFlipped;
        if (btnLbOpenAgain) {
            btnLbOpenAgain.disabled = isAnimating || state.lunchboxes < 1;
            btnLbOpenAgain.innerHTML = `${ico("lunchbox", "sm")} Mở tiếp 1 hộp (Còn ${state.lunchboxes})`;
        }
    }

    function closeLunchboxOverlay(force = false) {
        if (!gLunchboxOverlay || !gLunchboxOverlay.classList.contains("open")) return;
        const total = currentBatch.length || 5;
        if (!force && (isAnimating || lbFlippedCount < total)) {
            notify("Hãy lật hết 5/5 thẻ (hoặc bấm nút Lật tất cả) trước khi đóng!");
            if (btnLbFlipAll) {
                btnLbFlipAll.style.boxShadow = "0 0 18px rgba(250, 204, 21, 0.85)";
                setTimeout(() => { if (btnLbFlipAll) btnLbFlipAll.style.boxShadow = ""; }, 650);
            }
            return;
        }
        gLunchboxOverlay.classList.remove("open");
        if (gLbStageWrap) gLbStageWrap.innerHTML = "";
        if (gLbHudBar) gLbHudBar.style.display = "none";
        playUiSfx("modal_close");
        renderHud();
        renderStageBanner();
    }

    function runLunchboxPull() {
        if (isAnimating) return;
        if (state.lunchboxes < 1) { notify("Hết Hộp Lunchbox! Đổi thêm tại Trading Post hoặc Reset Ngày Thử."); return; }
        state.lunchboxes -= 1;
        isAnimating = true;
        lbFlippedCount = 0;
        currentBatch = rollLunchboxBatch();
        if (window.__elmoAch) window.__elmoAch.record("lunchbox_open", 1);
        renderArenaIdle();
        releaseStageBgVideo();
        renderHud();
        renderStageBanner();

        if (!gLunchboxOverlay || !gLbStageWrap) { isAnimating = false; return; }
        if (gLbHudBar) gLbHudBar.style.display = "none";
        if (gLbCloseBtn) gLbCloseBtn.classList.add("locked");
        gLbStageWrap.innerHTML = `
            <div class="arena-idle" style="padding:36px 0;">
                <img src="${esc(LUNCHBOX_IMG)}" alt="Vault-Tec Lunchbox" class="lunchbox-prop shaking" id="animLunchbox" style="max-height:210px;" decoding="async">
                <div style="font-family:var(--font-mono); font-size:13px; color:#fde047; margin-top:12px;">ĐANG BẬT CHỐT HỘP CƠM VAULT-TEC...</div>
            </div>
        `;
        gLunchboxOverlay.classList.add("open");
        playLunchboxSfx("lb_drag");
        setTimeout(() => playLunchboxSfx("lb_beeps", 0.9), 220);

        setTimeout(() => {
            const box = document.getElementById("animLunchbox");
            if (box) { box.classList.remove("shaking"); box.classList.add("popping"); }
            spawnConfetti(gLbStageWrap);
            playLunchboxSfx("lb_open");
            setTimeout(() => playLunchboxSfx("lb_fullmix"), 110);
        }, 720);

        setTimeout(() => {
            const maxR = Math.max(...currentBatch.map((x) => x.rarity));
            gLbStageWrap.innerHTML = `
                <div class="g-lb-cards-row">
                    ${currentBatch.map((res, idx) => buildResultCardHtml(res, idx, false)).join("")}
                </div>
            `;
            if (gLbHudBar) gLbHudBar.style.display = "flex";
            isAnimating = false;
            lbFlippedCount = 0;
            renderHud();
            syncLunchboxOverlayLockUi();
            const hasDoroStow = currentBatch.some((x) => x.isStowawayDoro);
            if (hasDoroStow) {
                notify("🎀 PHÁT HIỆN KẺ ĐI LẬU VÉ MÀU HỒNG (1%)! Doro vừa chui ra từ Hộp Cơm Vault-Tec!");
            } else if (maxR === 5) {
                notify("NỔ VÀNG 5★ TRONG HỘP VAULT-TEC! Bấm lật các lá phát sáng!");
            }
        }, 1180);
    }

    // === V4.4: MÀN HÌNH KẾT QUẢ 10 CỘT SÁNG DỌC FULL-SCREEN CHUẨN SUNBORN (#gResultOverlay) ===
    function buildResultColumnHtml(res, idx) {
        const r = Math.max(1, Math.min(5, Number(res.rarity || 1)));
        const rClass = r === 5 ? "r5" : (r === 4 ? "r4" : "r3");
        const stars = starsText(r);

        if (res.kind === "doll") {
            const d = res.doll;
            const artUrl = d.full_image_url || d.portrait_url || "";
            const avaUrl = d.portrait_url || d.chibi_url || artUrl;
            const clsTag = d.wclass || d.game_version || "DOLL";
            let chipHtml = "";
            if (res.isNew) {
                chipHtml = `<div class="g-res-chip-box is-new">NEW</div>`;
            } else if (res.bonusCores > 0) {
                chipHtml = `
                    <div class="g-res-chip-box">
                        <div class="g-res-chip-ava-wrap"><img class="g-res-chip-ava" src="${esc(avaUrl)}" alt="" decoding="async" referrerpolicy="no-referrer"></div>
                        <span class="g-res-chip-val">+${res.bonusCores}</span>
                    </div>
                `;
            }
            return `
                <button type="button" class="g-res-col ${rClass}" style="--col-idx:${idx};"
                        data-open-doll="${esc(d.id)}" title="Mở Hồ Sơ ${esc(d.name)}">
                    <img class="g-res-doll-img" src="${esc(artUrl)}" alt="${esc(d.name)}" decoding="async" referrerpolicy="no-referrer">
                    <div class="g-res-col-grad"></div>
                    <div class="g-res-col-top">
                        <span class="g-res-class-badge">${esc(clsTag)}</span>
                    </div>
                    ${chipHtml}
                    <div class="g-res-col-foot">
                        <div class="g-res-col-stars">${stars}</div>
                        <div class="g-res-col-name">${esc(d.name)}</div>
                    </div>
                </button>
            `;
        }

        if (res.kind === "weapon") {
            const w = res.weapon;
            const title = w.display_title || w.raw_heading || "Weapon";
            const img = w.weapon_image_url || w.mod_cover_image_url || "";
            const isDark = isDarkImgStage(w, img);
            let chipHtml = "";
            if (res.isNew) {
                chipHtml = `<div class="g-res-chip-box is-new">NEW</div>`;
            } else if (res.bonusCores > 0) {
                chipHtml = `<div class="g-res-chip-box"><span class="g-res-chip-val">+${res.bonusCores} Mảnh</span></div>`;
            }
            return `
                <button type="button" class="g-res-col ${rClass}" style="--col-idx:${idx};"
                        data-open-wid="${w.id}" title="Mở Hồ Sơ Vũ Khí #${w.id} ${esc(title)}">
                    <div class="g-res-weap-wrap">
                        <img class="g-res-weap-img ${isDark ? "" : "blend-mul"}" src="${esc(img)}" alt="${esc(title)}" decoding="async" referrerpolicy="no-referrer">
                    </div>
                    <div class="g-res-col-grad"></div>
                    <div class="g-res-col-top">
                        <span class="g-res-class-badge">#${w.id}</span>
                    </div>
                    ${chipHtml}
                    <div class="g-res-col-foot">
                        <div class="g-res-col-stars">${stars}</div>
                        <div class="g-res-col-name">${esc(shortName(title, 18))}</div>
                    </div>
                </button>
            `;
        }

        // Phế liệu FO4 (1★–3★): Cột sáng xanh lam băng #38bdf8, ảnh PNG tách nền xoay nghiêng -58deg
        const t = res.trash;
        return `
            <button type="button" class="g-res-col ${rClass}" style="--col-idx:${idx};"
                    data-open-trash="${esc(t.id)}" title="Mở Hồ Sơ Phế Liệu 2077: ${esc(t.name)}">
                <div class="g-res-weap-wrap">
                    <img class="g-res-weap-img" src="${esc(t.image)}" alt="${esc(t.name)}" decoding="async">
                </div>
                <div class="g-res-col-grad"></div>
                <div class="g-res-col-foot">
                    <div class="g-res-col-stars">${stars}</div>
                    <div class="g-res-col-name">${esc(shortName(t.name, 16))}</div>
                </div>
            </button>
        `;
    }

    function openResultOverlay(batch) {
        if (!gResultOverlay || !gResColumns) return;
        const ctx = getBannerContext();
        // Đảm bảo khu #gUnboxArena dưới Banner luôn thu gọn (bỏ hoàn toàn lưới 2×5 dưới banner)
        renderArenaIdle();
        releaseStageBgVideo();

        const isSingle = batch.length === 1;
        gResColumns.classList.toggle("is-single", isSingle);
        gResColumns.innerHTML = batch.map((res, idx) => buildResultColumnHtml(res, idx)).join("");

        const c5 = batch.filter((x) => x.rarity === 5).length;
        const c4 = batch.filter((x) => x.rarity === 4).length;
        if (gResBannerTag) {
            const hiTag = c5 ? ` · ${c5}× 5★ TINH ANH` : (c4 ? ` · ${c4}× 4★ TINH NHUỆ` : "");
            gResBannerTag.textContent = `${ctx.def.title.toUpperCase()} (${batch.length} LÁ)${hiTag}`;
        }

        // Tổng kết vật phẩm phụ góc dưới-trái (V4.5: đúng 100% 3 icon thật 24x24px thẳng hàng)
        const totalBonusCores = batch.reduce((acc, x) => acc + Number(x.bonusCores || 0), 0);
        const totalDummyCores = batch.reduce((acc, x) => acc + Number(x.bonusDummyCores || 0), 0);
        const totalTrash = batch.filter((x) => x.kind === "trash").length;
        const bonusPills = [];
        if (totalBonusCores > 0) {
            bonusPills.push(`<div class="g-res-bonus-pill gold">${ico("piece", "sm")} <span>Mảnh Tái Cấu Trúc</span> <strong>&times;${totalBonusCores}</strong></div>`);
        }
        if (totalDummyCores > 0) {
            bonusPills.push(`<div class="g-res-bonus-pill gold">${ico("gfl1_dummy_core", "sm")} <span>Dummy Core GFL1</span> <strong>&times;${totalDummyCores}</strong></div>`);
        }
        if (totalTrash > 0) {
            bonusPills.push(`<div class="g-res-bonus-pill scrap">${ico("fo4_scrap", "sm")} <span>Phế Liệu 2077</span> <strong>&times;${totalTrash}</strong></div>`);
        }
        if (!bonusPills.length) {
            bonusPills.push(`<div class="g-res-bonus-pill">${ico("piece", "sm")} <span>Bấm vào bất kỳ cột sáng nào để xem Hồ Sơ</span></div>`);
        }
        if (gResultBonusBar) gResultBonusBar.innerHTML = bonusPills.join("");

        // Nút Quay tiếp x1 / x10 góc dưới-phải
        if (gResultRepeatBar) {
            const useStdTicket = (ctx.def.currency === "standard") || (ctx.def.id === "griffin_legacy" && state.gfl1Currency === "standard");
            const curr = useStdTicket ? state.standardTickets : state.targetedTickets;
            const iconKey = useStdTicket ? "standard" : "targeted";
            const cls10 = useStdTicket ? "std-x10" : "pod-x10";
            gResultRepeatBar.innerHTML = `
                <button type="button" class="pull-cta pod-x1" id="btnResRepeatX1" ${curr < 1 ? "disabled" : ""}>${ico(iconKey, "sm")} Quay tiếp x1</button>
                <button type="button" class="pull-cta ${cls10}" id="btnResRepeatX10" ${curr < 10 ? "disabled" : ""}>${ico(iconKey, "sm")} Quay tiếp x10</button>
            `;
        }

        isAnimating = false;
        renderHud();
        renderStageBanner();
        releaseStageBgVideo(); // Giữ nền video tắt khi #gResultOverlay đang mở
        gResultOverlay.classList.add("open");
        playUiSfx("filter");
        restoreGachaBgmAfterRoll();
    }

    function closeResultOverlay(keepSessionForNextPull = false) {
        if (!gResultOverlay || !gResultOverlay.classList.contains("open")) return;
        gResultOverlay.classList.remove("open");
        playUiSfx("modal_close");
        if (!keepSessionForNextPull) {
            // V4.5: CHỈ KHI người chơi bấm nút × thoát về Banner -> đặt inGachaSession = false và fade-in về Trading Shop Theme (gfl2_shop_gacha.mp3)
            inGachaSession = false;
            restoreGachaBgmAfterRoll();
            syncStageBgVideo(currentStageHeroDoll);
        }
    }

    function renderVideoSummaryGrid() {
        openResultOverlay(currentBatch);
    }

    // V4.3b: Tra cứu clip 3D riêng từng Doll (cả 5★ & 4★ GFL2: doll.pull_video_url -> elmo_cutscenes.js -> elmo_payload.js)
    function resolveDollGachaClip(dollId) {
        if (!dollId) return "";
        const dObj = dollById[dollId];
        if (dObj && dObj.pull_video_url) return String(dObj.pull_video_url);
        const pvMap = window.__ELMO_PULL_VIDEO_URLS;
        if (pvMap && typeof pvMap === "object" && pvMap[dollId]) return String(pvMap[dollId]);
        const csMap = window.__ELMO_GACHA_CLIPS;
        if (csMap && typeof csMap === "object" && csMap[dollId]) return String(csMap[dollId]);
        if (window.__elmoCutscenes && typeof window.__elmoCutscenes.getGachaClip === "function") {
            const fromApi = window.__elmoCutscenes.getGachaClip(dollId);
            if (fromApi) return String(fromApi);
        }
        return (GACHA_CLIPS_FALLBACK && GACHA_CLIPS_FALLBACK[dollId]) ? String(GACHA_CLIPS_FALLBACK[dollId]) : "";
    }

    // Giải phóng sạch buffer video #gachaVideoEl (chống tràn RAM Safari iOS)
    function releaseGachaVideo() {
        try { gachaVideoEl.pause(); gachaVideoEl.removeAttribute("src"); gachaVideoEl.load(); } catch (_) {}
    }

    function clearQuoteOverlayState() {
        if (activeQuoteTimer) { clearTimeout(activeQuoteTimer); activeQuoteTimer = null; }
        activeQuoteDoneFn = null;
        if (gachaQuoteOverlay) {
            gachaQuoteOverlay.classList.remove("open", "tier4", "tier5");
        }
    }

    // Điều kiện kích hoạt chuỗi [Bước 2: Quote Nền Đen -> Bước 3: Clip 3D] khi ở chế độ GFL2 POD
    // Bật cho: (a) mọi Doll 5★ GFL2 (mới hoặc trùng) có clip, VÀ (b) mọi Doll 4★ GFL2 ra lần đầu (isNew) hoặc quay x1 trúng 4★ có clip
    function shouldPlayQuoteAnd3D(res, isSinglePull, mode) {
        if (mode !== "gfl2") return false;
        if (!res || res.kind !== "doll" || !res.doll || !res.doll.id) return false;
        const clipUrl = resolveDollGachaClip(res.doll.id);
        if (!clipUrl) return false;
        const r = Number(res.rarity || 0);
        if (r === 5) return true;
        if (r === 4 && (Boolean(res.isNew) || Boolean(isSinglePull))) return true;
        return false;
    }

    function playOverlayVideo(src, tagTxt, onDone, phase = "pod") {
        releaseGachaVideo();
        currentVideoPhase = phase;
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        window.__elmoDuckBgm("video");

        const audioCfg = typeof window.__elmoGetAudioConfig === "function"
            ? window.__elmoGetAudioConfig() : { enabled: true, volume: 0.45 };
        gachaVideoTag.textContent = tagTxt;
        gachaVideoEl.muted = !audioCfg.enabled;
        gachaVideoEl.volume = audioCfg.volume;
        gachaVideoEl.src = src;
        gachaVideoEl.currentTime = 0;

        activeVideoDoneFn = () => {
            if (!activeVideoDoneFn) return;
            activeVideoDoneFn = null;
            releaseGachaVideo();
            gachaVideoOverlay.classList.remove("open");
            if (typeof onDone === "function") onDone();
        };
        gachaVideoOverlay.classList.add("open");
        const p = gachaVideoEl.play();
        if (p && typeof p.catch === "function") {
            p.catch(() => {
                gachaVideoEl.muted = true;
                gachaVideoEl.play().catch(() => { if (activeVideoDoneFn) activeVideoDoneFn(); });
            });
        }
    }

    function playBlackQuoteScreen(res, onNext) {
        clearQuoteOverlayState();
        const d = res.doll;
        const is5 = Number(res.rarity) === 5;
        const qPair = getQuotePair(d, "doll");
        const quoteVi = String((qPair && qPair.vi) || d.voice_quote_vi || d.greeting_quote_vi || d.name || "").trim();
        const voiceUrl = d.voice_url || d.greeting_voice_url || "";

        if (gachaQuoteText) gachaQuoteText.textContent = quoteVi;
        if (gachaQuoteOverlay) {
            gachaQuoteOverlay.classList.toggle("tier4", !is5);
            gachaQuoteOverlay.classList.toggle("tier5", is5);
            gachaQuoteOverlay.classList.add("open");
        }

        // Phát đồng bộ Voice Acquisition của bé
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        if (voiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
            window.__elmoDuckBgm("voice");
            window.__elmoPlayTdollVoice(voiceUrl, null, null);
        } else {
            window.__elmoDuckBgm("video");
        }

        let doneCalled = false;
        const finishQuote = () => {
            if (doneCalled) return;
            doneCalled = true;
            clearQuoteOverlayState();
            if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
            if (typeof onNext === "function") onNext();
        };
        activeQuoteDoneFn = finishQuote;
        activeQuoteTimer = setTimeout(finishQuote, 2150);
    }

    function finishAllGachaReveals() {
        revealSequenceActive = false;
        revealSequenceList = [];
        revealSequenceIndex = 0;
        clearQuoteOverlayState();
        activeVideoDoneFn = null;
        activeVideoSkipAllFn = null;
        releaseGachaVideo();
        gachaVideoOverlay.classList.remove("open");
        if (firstRevealOverlay.classList.contains("open")) {
            if (typewriterTimer) { clearInterval(typewriterTimer); typewriterTimer = null; }
            firstRevealOverlay.classList.remove("open");
            showcaseFinishCallback = null;
            showcaseQueue = [];
        }
        restoreGachaBgmAfterRoll();
        openResultOverlay(currentBatch);
    }

    function skipAllGachaReveals() {
        finishAllGachaReveals();
    }

    function runRevealSequenceItem(idx) {
        if (!revealSequenceActive) return;
        if (idx >= revealSequenceList.length) {
            finishAllGachaReveals();
            return;
        }
        revealSequenceIndex = idx;
        const res = revealSequenceList[idx];
        const total = revealSequenceList.length;
        const stepLabel = `${idx + 1} / ${total}`;
        const goNext = () => runRevealSequenceItem(idx + 1);

        if (shouldPlayQuoteAnd3D(res, revealSequenceSinglePull, revealSequenceMode)) {
            const clipUrl = resolveDollGachaClip(res.doll.id);
            const dName = String(res.doll.name || "T-DOLL").toUpperCase();
            const starBadge = Number(res.rarity) === 5 ? "★ 5★" : "★ 4★";
            // Bước 2: Màn Quote Nền Đen -> Bước 3: Clip Animation 3D Riêng -> Bước 4: #firstRevealOverlay
            playBlackQuoteScreen(res, () => {
                if (!revealSequenceActive) return;
                playOverlayVideo(
                    clipUrl,
                    `GFL2: EXILIUM // ${starBadge} ${dName} — 3D RECRUITMENT (${stepLabel})`,
                    () => {
                        if (!revealSequenceActive) return;
                        window.__elmoDuckBgm(false);
                        syncBgmUiAndAudio(true);
                        triggerWhiteFlash(() => {
                            if (!revealSequenceActive) return;
                            openFirstRevealShowcase([res], goNext, { suppressInitialVoice: true, stepLabel });
                        });
                    },
                    "doll3d"
                );
            });
            return;
        }

        // Không có clip 3D riêng (hoặc GFL1 / Vũ khí 5★ / Doro): mở thẳng #firstRevealOverlay
        window.__elmoDuckBgm(false);
        syncBgmUiAndAudio(true);
        openFirstRevealShowcase([res], goNext, { suppressInitialVoice: false, stepLabel });
    }

    function finishPodVideoAndStartSequence() {
        const isSinglePull = currentBatch.length === 1;
        const highlights = currentBatch.filter((res) =>
            (res.kind === "doll" && (res.rarity === 5 || res.isNew || (isSinglePull && res.rarity >= 4)))
            || (res.kind === "weapon" && res.rarity === 5)
        );
        if (!highlights.length) {
            finishAllGachaReveals();
            return;
        }
        revealSequenceActive = true;
        revealSequenceList = highlights;
        revealSequenceIndex = 0;
        revealSequenceSinglePull = isSinglePull;
        // Nếu mục đầu tiên sẽ chạy Màn Quote Nền Đen -> vào thẳng mượt trên nền đen; nếu là Showcase -> flash trắng
        if (shouldPlayQuoteAnd3D(highlights[0], isSinglePull, revealSequenceMode)) {
            runRevealSequenceItem(0);
        } else {
            triggerWhiteFlash(() => runRevealSequenceItem(0));
        }
    }

    function runVideoPull(count) {
        if (isAnimating) return;
        const ctx = getBannerContext();
        if (ctx.def.mode === "lunchbox") { runLunchboxPull(); return; }
        if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
        const useStdTicket = (ctx.def.currency === "standard") || (ctx.def.id === "griffin_legacy" && state.gfl1Currency === "standard");
        if (useStdTicket) {
            if (state.standardTickets < count) { notify(`Không đủ ${count} Vé Thường! Hãy nhận từ điểm danh ngày, Thành Tựu hoặc đổi Mảnh tại Trading Post!`); return; }
            state.standardTickets -= count;
        } else {
            if (state.targetedTickets < count) { notify(`Không đủ ${count} Vé Giới Hạn! Hãy nhận từ điểm danh ngày, Thành Tựu hoặc đổi Mảnh tại Trading Post!`); return; }
            state.targetedTickets -= count;
        }

        if (ctx.def.id !== "griffin_legacy" && ctx.def.id !== "lunchbox") {
            gachaPullThemeBanner = null;
            inGachaSession = true;
        }

        if (isResultOverlayOpen()) gResultOverlay.classList.remove("open");
        releaseStageBgVideo();
        isAnimating = true;
        currentBatch = executeStandardOrTargetedBatch(count);
        renderHud();
        renderStageBanner();

        const cPol = getBannerCutscenePolicy(ctx);
        const effectiveCutsceneMode = cPol.locked ? cPol.mode : state.cutsceneMode;
        revealSequenceMode = effectiveCutsceneMode;
        revealSequenceActive = true;
        activeVideoSkipAllFn = skipAllGachaReveals;

        // Bước 1: Luôn phát video mở cửa Pod chung (gfl2_gold.mp4 nếu có 5★, gfl2_purple.mp4 nếu cao nhất 4★; hoặc gfl1_pull.mp4 cho GFL1)
        const has5Star = currentBatch.some((x) => x.rarity === 5);
        let podSrc = VIDEOS.gfl2_purple;
        let podTag = `GFL2: EXILIUM // ${ctx.def.code}`;
        if (effectiveCutsceneMode === "gfl1") {
            podSrc = VIDEOS.gfl1;
            podTag = "GFL1: GRIFFIN // KALINA AIRDROP";
        } else if (has5Star) {
            podSrc = VIDEOS.gfl2_gold;
            podTag = "GFL2: EXILIUM // ★ 5★ LEGENDARY SIGNAL — MAYLING ★";
        }

        playOverlayVideo(podSrc, podTag, finishPodVideoAndStartSequence, "pod");
    }

    gachaVideoEl.addEventListener("ended", () => { if (activeVideoDoneFn) activeVideoDoneFn(); });
    gachaVideoEl.addEventListener("error", () => { if (activeVideoDoneFn) activeVideoDoneFn(); });
    // V4.5: Duy nhất 1 nút SKIP » thống nhất:
    // - Đang phát video Pod -> nhảy tới chuỗi Quote/Clip 3D (hoặc thẳng #gResultOverlay nếu không có)
    // - Đang phát Clip 3D nhân vật -> nhảy thẳng ra #gResultOverlay
    gachaVideoSkipBtn.addEventListener("click", () => {
        if (currentVideoPhase === "doll3d" && revealSequenceActive) {
            skipAllGachaReveals();
        } else if (activeVideoDoneFn) {
            activeVideoDoneFn();
        }
    });
    if (gachaQuoteOverlay) {
        gachaQuoteOverlay.addEventListener("click", (e) => {
            if (e.target.closest("#gachaQuoteSkipAllBtn")) return;
            if (activeQuoteDoneFn) activeQuoteDoneFn();
        });
    }
    if (gachaQuoteSkipAllBtn) {
        gachaQuoteSkipAllBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            skipAllGachaReveals();
        });
    }
    // V4.5: Event Listeners cho Standard Procurement 1:1 & Modal Chọn Mục Tiêu + Hộp Thoại Xác Nhận
    if (gStandardDossierCard) {
        gStandardDossierCard.addEventListener("click", (e) => {
            if (e.target.closest("#stdTargetStripBtn") || e.target.closest("#btnOpenStdTargetModal")) {
                openStdTargetModal();
                return;
            }
            if (e.target.closest("#btnStdCard260")) {
                openCore5Modal("milestone260");
                return;
            }
            if (e.target.closest("#btnStdCardX1")) { runVideoPull(1); return; }
            if (e.target.closest("#btnStdCardX10")) { runVideoPull(10); return; }
        });
    }
    if (closeStdTargetBtn) closeStdTargetBtn.addEventListener("click", closeStdTargetModal);
    if (stdPickCancelBtn) stdPickCancelBtn.addEventListener("click", closeStdTargetModal);
    if (stdTargetModal) stdTargetModal.addEventListener("click", (e) => { if (e.target === stdTargetModal) closeStdTargetModal(); });
    if (stdPickTabDoll) stdPickTabDoll.addEventListener("click", () => { stdPickDraftTab = "doll"; renderStdPickGrid(); playUiSfx("subtab"); });
    if (stdPickTabWeap) stdPickTabWeap.addEventListener("click", () => { stdPickDraftTab = "weapon"; renderStdPickGrid(); playUiSfx("subtab"); });
    if (stdPickGrid) {
        stdPickGrid.addEventListener("click", (e) => {
            const insD = e.target.closest("[data-std-inspect-doll]");
            if (insD) { e.stopPropagation(); openDollDossierModal(insD.dataset.stdInspectDoll); return; }
            const insW = e.target.closest("[data-std-inspect-wid]");
            if (insW) {
                e.stopPropagation();
                const wid = Number(insW.dataset.stdInspectWid);
                if (wid && typeof window.__elmoOpenWeaponById === "function") window.__elmoOpenWeaponById(wid, true, true);
                return;
            }
            const card = e.target.closest(".std-pick-card");
            if (!card) return;
            stdPickDraftType = card.dataset.stdPickType === "weapon" ? "weapon" : "doll";
            stdPickDraftId = String(card.dataset.stdPickId || "");
            renderStdPickGrid();
            playUiSfx("filter");
        });
    }
    if (stdPickConfirmBtn) stdPickConfirmBtn.addEventListener("click", openStdTargetConfirmModal);
    if (closeStdConfirmBtn) closeStdConfirmBtn.addEventListener("click", () => { if (stdTargetConfirmModal) stdTargetConfirmModal.classList.remove("open"); playUiSfx("modal_close"); });
    if (stdConfirmCancelBtn) stdConfirmCancelBtn.addEventListener("click", () => { if (stdTargetConfirmModal) stdTargetConfirmModal.classList.remove("open"); playUiSfx("modal_close"); });
    if (stdTargetConfirmModal) stdTargetConfirmModal.addEventListener("click", (e) => { if (e.target === stdTargetConfirmModal) { stdTargetConfirmModal.classList.remove("open"); playUiSfx("modal_close"); } });
    if (stdConfirmOkBtn) stdConfirmOkBtn.addEventListener("click", commitStdTargetSelection);

    // V4.5: Event Listeners cho Full-Screen Lunchbox Overlay (#gLunchboxOverlay)
    if (gLbCloseBtn) gLbCloseBtn.addEventListener("click", () => closeLunchboxOverlay(false));
    if (btnLbFlipAll) {
        btnLbFlipAll.addEventListener("click", () => {
            if (!gLbStageWrap) return;
            const unflipped = Array.from(gLbStageWrap.querySelectorAll(".gacha-card-slot:not(.flipped)"));
            unflipped.forEach((slot, i) => {
                setTimeout(() => {
                    if (!slot.classList.contains("flipped")) {
                        slot.classList.add("flipped");
                        lbFlippedCount += 1;
                        const r = Number(slot.dataset.rarity || 1);
                        playLunchboxCardFlipWithHit(r, i === unflipped.length - 1 ? 1.0 : 0.85);
                        syncLunchboxOverlayLockUi();
                    }
                }, i * 135);
            });
            btnLbFlipAll.disabled = true;
        });
    }
    if (btnLbOpenAgain) {
        btnLbOpenAgain.addEventListener("click", () => {
            if (isAnimating) return;
            runLunchboxPull();
        });
    }
    if (gLbStageWrap) {
        gLbStageWrap.addEventListener("click", (e) => {
            const slot = e.target.closest(".gacha-card-slot");
            if (!slot) return;
            if (!slot.classList.contains("flipped")) {
                slot.classList.add("flipped");
                lbFlippedCount += 1;
                const r = Number(slot.dataset.rarity || 1);
                playLunchboxCardFlipWithHit(r, 1.0);
                syncLunchboxOverlayLockUi();
                return;
            }
            const did = slot.dataset.openDoll;
            if (did && dollById[did]) { openDollDossierModal(did); return; }
            const wid = Number(slot.dataset.openWid || 0);
            if (wid && typeof window.__elmoOpenWeaponById === "function") { window.__elmoOpenWeaponById(wid, true, true); return; }
            const tid = slot.dataset.openTrash;
            if (tid) openTrashDossierModal(tid);
        });
    }
    if (gLiveBgToggleBtn) {
        gLiveBgToggleBtn.addEventListener("click", () => {
            if (prefersReducedMotion) return;
            stageLiveBgEnabled = !stageLiveBgEnabled;
            try { localStorage.setItem(STAGE_LIVE_BG_KEY, stageLiveBgEnabled ? "1" : "0"); } catch (_) {}
            syncStageBgVideo(currentStageHeroDoll);
            playUiSfx("filter");
        });
    }
    if (gResultCloseBtn) {
        gResultCloseBtn.addEventListener("click", () => closeResultOverlay(false));
    }
    if (gResColumns) {
        gResColumns.addEventListener("click", (e) => {
            const col = e.target.closest(".g-res-col");
            if (!col) return;
            if (col.dataset.openDoll && dollById[col.dataset.openDoll]) {
                openDollDossierModal(col.dataset.openDoll);
                return;
            }
            const wid = Number(col.dataset.openWid || 0);
            if (wid && typeof window.__elmoOpenWeaponById === "function") {
                window.__elmoOpenWeaponById(wid, true, true);
                return;
            }
            if (col.dataset.openTrash) {
                openTrashDossierModal(col.dataset.openTrash);
            }
        });
    }
    if (gResultRepeatBar) {
        gResultRepeatBar.addEventListener("click", (e) => {
            if (e.target.closest("#btnResRepeatX1")) {
                closeResultOverlay(true);
                runVideoPull(1);
            } else if (e.target.closest("#btnResRepeatX10")) {
                closeResultOverlay(true);
                runVideoPull(10);
            }
        });
    }

    // === SUB-TAB 2: TRADING POST SHOP (GỌN SẠCH + DUMMY CORE GFL1 + NHẪN THỆ ƯỚC) ===
    function renderTradingPost() {
        checkDailyRollover(false);
        if (tpCoreVal) tpCoreVal.textContent = String(state.cores);
        if (tpDummyCoreVal) tpDummyCoreVal.textContent = String(state.dummyCores);
        if (tpRingVal) tpRingVal.textContent = String(state.covenantRings || 0);
        if (tpAchieveRingBar) {
            const hasMaxDoll = DOLL_ROSTER.some((d) => isDollOathEligible(d));
            const achReady = !state.claimedAchievements.firstRing && (hasMaxDoll || state.totalPulls >= 50);
            if (!state.claimedAchievements.firstRing) {
                tpAchieveRingBar.style.display = "flex";
                tpAchieveRingBar.innerHTML = `
                    <span><img class="ui-icon-img sm" src="assets/icons/ui/trophy.webp" alt="" aria-hidden="true"> Thành Tựu Thệ Ước (Nâng 1 nhân vật MAX cấp hoặc quay ≥ 50 lượt · hiện ${state.totalPulls}/50): <strong>${achReady ? "ĐỦ ĐIỀU KIỆN!" : "Chưa mở khóa"}</strong></span>
                    <button type="button" class="g-btn ${achReady ? "claim-260" : ""}" id="btnClaimAchieveRing" ${achReady ? "" : "disabled"}>
                        ${achReady ? `${oathRingSvg(14)} Nhận +1 Nhẫn Miễn Phí` : "Chưa đạt"}
                    </button>
                `;
                const aBtn = document.getElementById("btnClaimAchieveRing");
                if (aBtn) {
                    aBtn.addEventListener("click", () => {
                        if (state.claimedAchievements.firstRing) return;
                        state.claimedAchievements.firstRing = true;
                        state.covenantRings = (state.covenantRings || 0) + 1;
                        saveState(); renderHud(); renderTradingPost();
                        playLunchboxSfx("lb_collect");
                        notify("✨ Đã nhận thưởng Thành Tựu: +1 Nhẫn Thệ Ước! Mở Hồ Sơ nhân vật MAX cấp để trao nhẫn!");
                    });
                }
            } else {
                tpAchieveRingBar.style.display = "none";
            }
        }
        const dailyItems = [
            { key: "targeted50", icon: "targeted", title: "+1 Vé Giới Hạn", desc: "Giảm 50% · Banner Giới Hạn", cost: 15, limit: 5 },
            { key: "standard50", icon: "standard", title: "+1 Vé Thường", desc: "Banner Standard · Mốc 260", cost: 10, limit: 5 },
            { key: "lunchbox50", icon: "lunchbox", title: "+1 Lunchbox", desc: "Gói 5 lá Fallout · Pity 40", cost: 25, limit: 2 },
            { key: "dummyCore50", icon: "gfl1_dummy_core", title: "+5 Dummy Core", desc: "Giới hạn 5 Core / ngày · Nâng Dummy Link x1–x5", cost: 15, limit: 1 },
        ];
        tpDailyGrid.innerHTML = dailyItems.map((it) => {
            const bought = state.dailyShopBought[it.key] || 0;
            const rem = Math.max(0, it.limit - bought);
            const dis = rem <= 0 || state.cores < it.cost;
            return `
                <div class="tp-card daily">
                    <div class="tp-card-head">
                        <div class="tp-card-title">${ico(it.icon)} ${it.title}</div>
                        <span class="tp-limit ${rem === 0 ? "soldout" : ""}">${rem}/${it.limit}</span>
                    </div>
                    <p class="tp-desc">${it.desc}</p>
                    <button type="button" class="tp-buy-btn" data-tp-daily="${it.key}" ${dis ? "disabled" : ""}>
                        ${rem === 0 ? "Hết lượt" : `${ico("piece", "sm")} ${it.cost} Mảnh`}
                    </button>
                </div>
            `;
        }).join("");

        const permItems = [
            { key: "perm_targeted", icon: "targeted", title: "+1 Vé Giới Hạn", desc: "Targeted Access Permission", cost: 30 },
            { key: "perm_standard", icon: "standard", title: "+1 Vé Thường", desc: "Access Permission", cost: 20 },
            { key: "perm_ring", badgeHtml: oathRingSvg(16), title: "Nhẫn Thệ Ước", desc: `Trao cho nhân vật MAX cấp (V6 / x5 / MLB) · Đang có: ${state.covenantRings || 0}`, cost: 150, accent: "#f472b6" },
            { key: "perm_doll5", icon: "doll_selector", title: "Nhân Vật 5★ Tự Chọn", desc: "Chọn thẳng T-Doll 5★ / bản sao", cost: 300 },
            { key: "perm_weap5", icon: "weapon_selector", title: "Vũ Khí 5★ Tự Chọn", desc: "Chọn thẳng vũ khí 5★ / bản sao", cost: 300 },
        ];
        tpPermGrid.innerHTML = permItems.map((it) => {
            const dis = state.cores < it.cost;
            const badgeIco = it.badgeHtml ? it.badgeHtml : ico(it.icon);
            return `
                <div class="tp-card perm" ${it.accent ? `style="border-top-color:${it.accent};"` : ""}>
                    <div class="tp-card-head">
                        <div class="tp-card-title">${badgeIco} ${it.title}</div>
                        <span class="tp-limit" style="color:#fde68a; border-color:rgba(245,158,11,0.45); background:rgba(245,158,11,0.10);">∞</span>
                    </div>
                    <p class="tp-desc">${it.desc}</p>
                    <button type="button" class="tp-buy-btn" data-tp-perm="${it.key}" ${dis ? "disabled" : ""}>
                        ${ico("piece", "sm")} ${it.cost} Mảnh
                    </button>
                </div>
            `;
        }).join("");
    }

    function updateMidnightCountdown() {
        const now = new Date();
        const nextMid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
        const diffSec = Math.max(0, Math.floor((nextMid - now) / 1000));
        const hh = String(Math.floor(diffSec / 3600)).padStart(2, "0");
        const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
        const ss = String(diffSec % 60).padStart(2, "0");
        if (tpResetCountdown) tpResetCountdown.textContent = `Reset 00:00 sau ${hh}:${mm}:${ss}`;
    }
    setInterval(updateMidnightCountdown, 1000);
    updateMidnightCountdown();

    // === SUB-TAB 3: XƯỞNG CHẾ TẠO DOLL (TỰ HỒI +15/PHÚT · CHẾ TẠO THƯỜNG & HẠNG NẶNG · CÀY CORE & PAPASHA) ===
    const PROD_RES_CAP = 9999;
    const PROD_REGEN_PER_MIN = 15; // +15 mỗi phút (~1 tài nguyên / 4 giây, trần 9999)
    const PROD_MS_PER_UNIT = Math.round(60000 / PROD_REGEN_PER_MIN);

    function addProdResources(amount, silent = false) {
        const add = Math.max(0, Math.floor(Number(amount) || 0));
        if (!add) return false;
        let changed = false;
        ["mp", "am", "ra", "pa"].forEach((k) => {
            const cur = Number(state.prodRes[k] || 0);
            const next = Math.min(PROD_RES_CAP, cur + add);
            if (next !== cur) {
                state.prodRes[k] = next;
                changed = true;
            }
        });
        if (changed && !silent) {
            saveState();
            if (activeGachaSub === "prod") renderProduction();
        }
        return changed;
    }

    function tickProdRegen(silent = true) {
        const now = Date.now();
        const last = Number(state.prodLastTickMs || now);
        const elapsedMs = Math.max(0, now - last);
        const gained = Math.floor(elapsedMs / PROD_MS_PER_UNIT);
        if (gained <= 0) return 0;
        const atCap = ["mp", "am", "ra", "pa"].every((k) => Number(state.prodRes[k] || 0) >= PROD_RES_CAP);
        state.prodLastTickMs = atCap ? now : (last + gained * PROD_MS_PER_UNIT);
        if (!atCap) {
            addProdResources(gained, true);
        }
        saveState();
        if (!silent && activeGachaSub === "prod") {
            prodStockMP.textContent = String(state.prodRes.mp);
            prodStockAM.textContent = String(state.prodRes.am);
            prodStockRA.textContent = String(state.prodRes.ra);
            prodStockPA.textContent = String(state.prodRes.pa);
        }
        return atCap ? 0 : gained;
    }

    function calcGfl1DupeScrapStats() {
        let dupesCount = 0;
        let coreGain = 0;
        DOLL_ROSTER.forEach((d) => {
            if (d.game_version !== "GFL1") return;
            const cnt = Number(state.dollDupes[d.id] || 0);
            if (cnt > 0) {
                dupesCount += cnt;
                coreGain += cnt * (d.rarity === 5 ? 5 : 2);
            }
        });
        return { dupesCount, coreGain };
    }

    function parseProdSec(ts) {
        const parts = String(ts || "03:50:00").split(":").map(Number);
        if (parts.length !== 3) return 13800;
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    function formatHMS(sec) {
        const s = Math.max(0, Math.floor(sec));
        const hh = String(Math.floor(s / 3600)).padStart(2, "0");
        const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
        const ss = String(s % 60).padStart(2, "0");
        return `${hh}:${mm}:${ss}`;
    }

    const EXCLUSIVE_PROD_DOLL_IDS = ["gfl2_papasha", "doll_balthilde"];

    function classifyRecipe(mp, am, ra, pa, isHeavy = false) {
        if (isHeavy) {
            if (mp >= 3500 && ra >= 3500) {
                return { classes: ["SG", "MG"], label: "Chế Tạo Hạng Nặng · Chuyên SG / MG 5★ (45% 5★ · Cơ hội nhận Doll Độc Quyền (Papasha · Balthilde))" };
            }
            return { classes: ["SG", "MG", "AR", "SMG"], label: "Chế Tạo Hạng Nặng · 45% 5★ (SG/MG Hiếm · Cơ hội nhận Doll Độc Quyền (Papasha · Balthilde) · Cày Dummy Core)" };
        }
        const total = mp + am + ra + pa;
        if (total <= 920) return { classes: ["HG"], label: "HG (Súng lục · Thời gian ~00:50 – 01:10)" };
        if (mp >= 550 && am >= 550 && pa >= 300) return { classes: ["MG", "SG"], label: "MG / SG (Hạng nặng · Thời gian ~06:10 – 08:15)" };
        if (mp >= 380 && ra >= 380 && am <= 250) return { classes: ["RF"], label: "RF (Súng trường & Bắn tỉa · Thời gian ~04:20 – 04:55)" };
        return { classes: ["AR", "SMG"], label: "SMG / AR (Tiểu liên & Tấn công · Thời gian ~02:15 – 04:09)" };
    }

    function syncProdModeUi(resetInputs = false) {
        const isHeavy = state.prodMode === "heavy";
        if (prodPanelRoot) prodPanelRoot.classList.toggle("heavy-mode", isHeavy);
        if (prodModeSwitch) {
            prodModeSwitch.querySelectorAll("[data-prod-mode]").forEach((b) => {
                b.classList.toggle("active", b.dataset.prodMode === state.prodMode);
            });
        }
        const minV = isHeavy ? 1000 : 30;
        const maxV = isHeavy ? 9999 : 999;
        [prodInMP, prodInAM, prodInRA, prodInPA].forEach((el) => {
            if (!el) return;
            el.min = String(minV);
            el.max = String(maxV);
        });
        if (resetInputs) {
            if (isHeavy) {
                prodInMP.value = "2000"; prodInAM.value = "2000"; prodInRA.value = "2000"; prodInPA.value = "2000";
            } else {
                prodInMP.value = "404"; prodInAM.value = "404"; prodInRA.value = "404"; prodInPA.value = "230";
            }
        }
        if (prodRecipesRow) {
            if (isHeavy) {
                prodRecipesRow.innerHTML = `
                    <span style="font-family:var(--font-mono); font-size:11px; color:#fdba74; font-weight:700;">CÔNG THỨC HẠNG NẶNG:</span>
                    <button type="button" class="prod-recipe-btn" data-recipe="2000,2000,2000,2000">🔥 Chuẩn Hạng Nặng · Doll Độc Quyền (2000×4)</button>
                    <button type="button" class="prod-recipe-btn" data-recipe="4000,2000,4000,2000"><img class="ui-icon-img sm" src="assets/icons/ui/squad_shield.webp" alt="" aria-hidden="true"> SG / MG 5★ Hiếm (4000/2000/4000/2000)</button>
                    <button type="button" class="prod-recipe-btn" data-recipe="6000,2000,6000,4000">💥 Max Heavy SG (6000/2000/6000/4000)</button>
                `;
            } else {
                prodRecipesRow.innerHTML = `
                    <span style="font-family:var(--font-mono); font-size:11px; color:var(--text-muted); font-weight:700;">CÔNG THỨC:</span>
                    <button type="button" class="prod-recipe-btn" data-recipe="130,130,130,130">HG (130×4)</button>
                    <button type="button" class="prod-recipe-btn" data-recipe="404,404,404,230">SMG / AR (404/404/404/230)</button>
                    <button type="button" class="prod-recipe-btn" data-recipe="400,130,400,230">RF (400/130/400/230)</button>
                    <button type="button" class="prod-recipe-btn" data-recipe="600,600,100,400">MG / SG (600/600/100/400)</button>
                `;
            }
        }
        updateProdForecast();
    }

    function updateProdForecast() {
        const isHeavy = state.prodMode === "heavy";
        const minV = isHeavy ? 1000 : 30;
        const maxV = isHeavy ? 9999 : 999;
        const mp = Math.max(minV, Math.min(maxV, Number(prodInMP.value) || minV));
        const am = Math.max(minV, Math.min(maxV, Number(prodInAM.value) || minV));
        const ra = Math.max(minV, Math.min(maxV, Number(prodInRA.value) || minV));
        const pa = Math.max(minV, Math.min(maxV, Number(prodInPA.value) || minV));
        const info = classifyRecipe(mp, am, ra, pa, isHeavy);
        prodForecastText.textContent = `Dự đoán bể rơi: ${info.label}`;

        const checks = [
            { el: prodInMP, need: mp, have: Number(state.prodRes.mp || 0), name: "Nhân lực" },
            { el: prodInAM, need: am, have: Number(state.prodRes.am || 0), name: "Đạn dược" },
            { el: prodInRA, need: ra, have: Number(state.prodRes.ra || 0), name: "Lương thực" },
            { el: prodInPA, need: pa, have: Number(state.prodRes.pa || 0), name: "Linh kiện" },
        ];
        const missing = [];
        checks.forEach((c) => {
            const lack = c.need > c.have;
            if (c.el) {
                c.el.classList.toggle("insufficient", lack);
                const box = c.el.closest(".prod-res-box");
                if (box) box.classList.toggle("insufficient", lack);
            }
            if (lack) missing.push(`${c.name} (thiếu ${(c.need - c.have).toLocaleString("vi-VN")})`);
        });
        if (prodShortageWarn) {
            if (missing.length) {
                prodShortageWarn.style.display = "block";
                prodShortageWarn.textContent = `⚠️ Không đủ tồn kho: ${missing.join(" · ")}`;
            } else {
                prodShortageWarn.style.display = "none";
                prodShortageWarn.textContent = "";
            }
        }
        if (prodStartBtn) {
            prodStartBtn.disabled = missing.length > 0;
            prodStartBtn.classList.toggle("is-disabled", missing.length > 0);
            prodStartBtn.title = missing.length ? `Thiếu tài nguyên: ${missing.join(", ")}` : "Bắt đầu sản xuất Doll";
        }
    }

    function renderProduction() {
        tickProdRegen(true);
        prodStockMP.textContent = String(state.prodRes.mp);
        prodStockAM.textContent = String(state.prodRes.am);
        prodStockRA.textContent = String(state.prodRes.ra);
        prodStockPA.textContent = String(state.prodRes.pa);
        if (prodDummyCoreVal) prodDummyCoreVal.textContent = String(state.dummyCores);
        if (prodScrapDupesBtn) {
            const sc = calcGfl1DupeScrapStats();
            prodScrapDupesBtn.disabled = sc.dupesCount === 0;
            prodScrapDupesBtn.innerHTML = `${ico("gfl1_dummy_core", "sm")} Rã bản sao dư (${sc.dupesCount}${sc.coreGain ? ` ➔ +${sc.coreGain} Core` : ""})`;
        }
        syncProdModeUi(false);

        const activeCount = state.prodBays.filter(Boolean).length;
        prodQuickAllBtn.style.display = activeCount > 1 ? "inline-flex" : "none";

        const nowMs = Date.now();
        prodBaysGrid.innerHTML = state.prodBays.map((bay, idx) => {
            if (!bay) {
                return `
                    <div class="prod-bay">
                        <div>
                            <div style="font-family:var(--font-mono); font-size:11px; color:var(--text-muted); font-weight:700;">BUỒNG SẢN XUẤT #0${idx + 1}</div>
                            <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15px; color:#64748b; margin-top:3px;">ĐANG TRỐNG — CHỜ CÔNG THỨC</div>
                        </div>
                        <span style="font-family:var(--font-mono); font-size:11px; color:#475569;">IDLE</span>
                    </div>
                `;
            }
            const remSec = Math.max(0, Math.ceil((bay.endMs - nowMs) / 1000));
            const btnLbl = remSec > 0 ? "Phiếu Tăng Tốc" : "Nhận Doll Ngay";
            const heavyTag = bay.isHeavy ? " · 🔥 HẠNG NẶNG" : "";
            return `
                <div class="prod-bay active">
                    <div>
                        <div style="font-family:var(--font-mono); font-size:10.5px; color:${bay.isHeavy ? "#fb923c" : "#eab308"}; font-weight:700;">BUỒNG #0${idx + 1} · HẠNG ${esc(bay.wclass)}${heavyTag} · ${esc(bay.recipeStr)}</div>
                        <div class="prod-timer" data-bay-timer="${idx}">${formatHMS(remSec)}</div>
                        <div class="prod-bay-meta">Thời gian sản xuất: <strong>${esc(bay.prodTime)}</strong></div>
                    </div>
                    <button type="button" class="prod-quick-btn" data-bay-finish="${idx}">${ico("gfl1_quickprod", "sm")} <span data-bay-btnlbl="${idx}">${btnLbl}</span></button>
                </div>
            `;
        }).join("");
    }

    setInterval(() => {
        const gained = tickProdRegen(false);
        if (activeGachaSub !== "prod") return;
        if (gained > 0) updateProdForecast();
        const nowMs = Date.now();
        state.prodBays.forEach((bay, idx) => {
            if (!bay) return;
            const remSec = Math.max(0, Math.ceil((bay.endMs - nowMs) / 1000));
            const el = prodBaysGrid.querySelector(`[data-bay-timer="${idx}"]`);
            if (el) el.textContent = formatHMS(remSec);
            if (remSec === 0) {
                const lbl = prodBaysGrid.querySelector(`[data-bay-btnlbl="${idx}"]`);
                if (lbl && lbl.textContent !== "Nhận Doll Ngay") lbl.textContent = "Nhận Doll Ngay";
            }
        });
    }, 1000);

    function startGfl1Production() {
        tickProdRegen(true);
        const slotIdx = state.prodBays.findIndex((b) => !b);
        if (slotIdx < 0) { notify("Cả 4 buồng chế tạo đều đang chạy! Hãy bấm 'Phiếu Tăng Tốc' để mở ra nhé!"); return; }
        const isHeavy = state.prodMode === "heavy";
        const minV = isHeavy ? 1000 : 30;
        const maxV = isHeavy ? 9999 : 999;
        const mp = Math.max(minV, Math.min(maxV, Number(prodInMP.value) || minV));
        const am = Math.max(minV, Math.min(maxV, Number(prodInAM.value) || minV));
        const ra = Math.max(minV, Math.min(maxV, Number(prodInRA.value) || minV));
        const pa = Math.max(minV, Math.min(maxV, Number(prodInPA.value) || minV));
        if (state.prodRes.mp < mp || state.prodRes.am < am || state.prodRes.ra < ra || state.prodRes.pa < pa) {
            updateProdForecast();
            notify("Không đủ tài nguyên xưởng! Chờ tự hồi (+15/phút) hoặc đọc Truyện / nhận Thành Tựu để bổ sung tài nguyên!");
            return;
        }
        state.prodRes.mp -= mp; state.prodRes.am -= am; state.prodRes.ra -= ra; state.prodRes.pa -= pa;

        let chosen = null;
        if (isHeavy) {
            // Chế Tạo Hạng Nặng: 45% nổ 5★ (35% Nhóm Doll Độc Quyền Papasha & Balthilde + 65% SG/MG 5★ hiếm), 55% 4★ ưu tiên SG/MG & GFL1 cày Dummy Core!
            const is5 = Math.random() < 0.45;
            const exclusiveObjs = EXCLUSIVE_PROD_DOLL_IDS.map((id) => dollById[id]).filter(Boolean);
            if (is5) {
                if (exclusiveObjs.length && Math.random() < 0.35) {
                    chosen = exclusiveObjs[Math.floor(Math.random() * exclusiveObjs.length)];
                } else {
                    let sgMg5 = militaryDollRoster.filter((d) => !EXCLUSIVE_PROD_DOLL_IDS.includes(d.id) && (d.wclass === "SG" || d.wclass === "MG") && d.rarity === 5);
                    if (!sgMg5.length) sgMg5 = militaryDollRoster.filter((d) => d.rarity === 5);
                    chosen = sgMg5[Math.floor(Math.random() * sgMg5.length)];
                }
            } else {
                let h4 = militaryDollRoster.filter((d) => (d.wclass === "SG" || d.wclass === "MG" || d.game_version === "GFL1") && d.rarity === 4);
                if (!h4.length) h4 = militaryDollRoster.filter((d) => d.rarity === 4);
                chosen = h4[Math.floor(Math.random() * h4.length)];
            }
        } else {
            const clsInfo = classifyRecipe(mp, am, ra, pa, false);
            const r5Prob = (mp + am + ra + pa >= 1500) ? 0.20 : 0.14;
            const wantRarity = Math.random() < r5Prob ? 5 : 4;
            // Chế Tạo Thường: T-Doll quân sự chính chủ (KHÔNG rơi Doro khách mời; Papasha & Balthilde thuộc nhóm Độc Quyền Hạng Nặng & Quỹ Trung Đội!)
            let pool = militaryDollRoster.filter((d) => !EXCLUSIVE_PROD_DOLL_IDS.includes(d.id) && clsInfo.classes.includes(d.wclass) && d.rarity === wantRarity);
            if (!pool.length) pool = militaryDollRoster.filter((d) => !EXCLUSIVE_PROD_DOLL_IDS.includes(d.id) && clsInfo.classes.includes(d.wclass));
            if (!pool.length) pool = militaryDollRoster.filter((d) => !EXCLUSIVE_PROD_DOLL_IDS.includes(d.id));
            chosen = pool[Math.floor(Math.random() * pool.length)];
        }

        const durSec = parseProdSec(chosen.prod_time);
        state.prodBays[slotIdx] = {
            dollId: chosen.id,
            wclass: chosen.wclass,
            prodTime: chosen.prod_time || "03:50:00",
            recipeStr: `${mp}/${am}/${ra}/${pa}`,
            isHeavy,
            endMs: Date.now() + durSec * 1000,
        };
        saveState();
        renderProduction();
        playSfx("gfl1");
        notify(`Buồng #0${slotIdx + 1} bắt đầu ${isHeavy ? "Chế Tạo Hạng Nặng" : "chế tạo"}! Thời gian: ${chosen.prod_time}`);
        try { document.dispatchEvent(new CustomEvent("elmo:prod-start", { detail: { mp, am, ra, pa, isHeavy, recipeStr: `${mp}/${am}/${ra}/${pa}` } })); } catch (_) {}
    }

    function finishProdBays(indices) {
        if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
        const reveals = [];
        indices.forEach((idx) => {
            const bay = state.prodBays[idx];
            if (!bay) return;
            state.prodBays[idx] = null;
            const d = dollById[bay.dollId];
            if (d) {
                const res = grantDoll(d, false, false);
                recordPullHistory(bay.isHeavy ? "Xưởng Hạng Nặng" : "Xưởng Chế Tạo Doll", res, `Giờ ${bay.prodTime}`);
                reveals.push(res);
            }
        });
        if (!reveals.length) return;
        saveState();
        if (window.__elmoAch) window.__elmoAch.record("prod_done", reveals.length);
        renderHud();
        renderProduction();
        if (!gSubDex.classList.contains("hidden")) renderDex();
        triggerWhiteFlash(() => {
            openFirstRevealShowcase(reveals, () => {
                renderHud();
                renderProduction();
            });
        });
    }

    // === HỆ THỐNG THỆ ƯỚC CHIẾN HỮU (COVENANT RING — MỞ KHÓA KHI MAX CẤP V6 / x5 / MLB) ===
    function isDollOathEligible(d) {
        if (!d || !(state.ownedDolls[d.id] > 0)) return false;
        const type = getDollUpgType(d);
        const lvl = getDollLevel(d);
        if (type === "gfl2") return lvl >= 6;   // MAX V6
        if (type === "gfl1") return lvl >= 5;   // MAX Dummy Link x5
        return lvl >= 3;                         // NIKKE MLB (★★★+)
    }
    function getDollOathReqText(d) {
        if (!d) return "";
        const type = getDollUpgType(d);
        if (!(state.ownedDolls[d.id] > 0)) {
            const target = type === "gfl2" ? "V6" : (type === "gfl1" ? "Dummy Link x5" : "MLB");
            return `Cần sở hữu & nâng MAX (${target}) để mở khóa Thệ Ước`;
        }
        const lvl = getDollLevel(d);
        if (type === "gfl2") return `Cần đạt MAX V6 để Thệ Ước (hiện V${lvl} / V6)`;
        if (type === "gfl1") return `Cần đạt Dummy Link x5 để Thệ Ước (hiện x${lvl} / x5)`;
        return `Cần đạt MLB ★★★ để Thệ Ước (hiện ${formatDollLevel(d, false)})`;
    }
    function getDollOathQuote(d) {
        if (d && d.oath_quote_vi) return d.oath_quote_vi;
        const n = (d && d.name) || "T-Doll";
        const w = (d && (d.weapon_title || d.gfl1_name || d.signature_weapon)) || "khẩu súng bên hông";
        return `Chiếc nhẫn này còn quý giá hơn mọi chiến lợi phẩm giữa Đất Hoang, Chỉ huy... Từ hôm nay, ${n} cùng ${w} xin giao phó trọn vẹn sinh mệnh và lời thề này cho riêng ngài trên chiến xa Elmo!`;
    }
    function pickCovenantVoice(d, isDorothyForm = false, avoidUrl = "") {
        const achApi = window.__elmoAch || null;
        const dorProf = (isDorothyForm && achApi && achApi.dorothyProfile) ? achApi.dorothyProfile : null;
        if (dorProf && dorProf.bond10VoiceUrl) {
            return {
                label: "Lobby Idle (Bond Lv. 10)",
                url: dorProf.bond10VoiceUrl,
                quote_en: dorProf.bond10En || dorProf.quoteEn,
                quote_vi: dorProf.bond10Vi || dorProf.quoteVi,
                poolCount: 1,
            };
        }
        const list = (d && Array.isArray(d.oath_voices)) ? d.oath_voices.filter((x) => x && x.url) : [];
        if (list.length) {
            const cands = (list.length > 1 && avoidUrl) ? list.filter((x) => x.url !== avoidUrl) : list;
            const pick = cands[Math.floor(Math.random() * cands.length)] || list[0];
            return {
                label: pick.label || (getDollUpgType(d) === "gfl2" ? "Affinity 06–08" : "OATH"),
                url: pick.url,
                quote_en: pick.quote_en || (d && d.voice_quote) || getDollOathQuote(d),
                quote_vi: pick.quote_vi || getDollOathQuote(d),
                poolCount: list.length,
            };
        }
        return {
            label: getDollUpgType(d) === "gfl2" ? "Covenant" : "OATH",
            url: (d && d.voice_url) || "",
            quote_en: (d && d.voice_quote) || getDollOathQuote(d),
            quote_vi: getDollOathQuote(d),
            poolCount: 0,
        };
    }
    function buildDollOathPanelHtml(d, isDorothyForm = false, activeOathV = null) {
        const oath = (state.oaths && state.oaths[d.id]) || null;
        if (oath) {
            const ov = activeOathV || pickCovenantVoice(d, isDorothyForm);
            const hasOathAudio = Boolean(ov && ov.url);
            const poolHint = ov.poolCount > 1 ? ` · Ngẫu nhiên 1/${ov.poolCount}` : "";
            const qVi = ov.quote_vi || getDollOathQuote(d);
            const qEn = ov.quote_en || qVi;
            const hasDiffLang = Boolean(qEn && qVi && qEn !== qVi);
            return `
                <div class="oath-panel oathed">
                    <div class="oath-head">
                        <span class="oath-title">${oathRingSvg(15)} ĐÃ KẾT THỆ ƯỚC</span>
                        <span style="font-family:var(--font-mono); font-size:10px; color:#fde68a;">${esc(oath.ts || "MBV Elmo")}</span>
                    </div>
                    <div class="oath-voice-bar">
                        <span class="oath-voice-tag" id="oathVoiceLabelTag">🎙️ ${esc(ov.label)}${poolHint}</span>
                        <div style="display:flex; align-items:center; gap:6px;">
                            ${hasDiffLang ? `<button type="button" class="g-lang-toggle" id="oathQuoteLangToggle" data-lang="vi" title="Đổi Tiếng Việt / Tiếng Anh">[VI/EN]</button>` : ""}
                            ${hasOathAudio ? `<button type="button" class="g-mini-btn" id="btnPlayOathVoice" style="border-color:#f472b6; color:#fbcfe8;">🔊 Nghe lời Thệ Ước</button>` : ""}
                        </div>
                    </div>
                    <p class="oath-quote-box" id="oathQuoteTextEl">"${esc(qVi)}"</p>
                    <div class="oath-nick-row">
                        <input type="text" id="oathNicknameInput" class="oath-nick-input" maxlength="24" value="${esc(oath.nickname || "")}" placeholder="Đặt biệt danh riêng cho ${esc(isDorothyForm ? "Dorothy" : d.name)}...">
                        <button type="button" class="g-btn accent" id="btnSaveOathNick">💾 Lưu biệt danh</button>
                    </div>
                </div>
            `;
        }
        const eligible = isDollOathEligible(d);
        const rings = state.covenantRings || 0;
        const reqTxt = getDollOathReqText(d);
        return `
            <div class="oath-panel">
                <div class="oath-head">
                    <span class="oath-title">${oathRingSvg(15)} Thệ Ước Chiến Hữu (Covenant Ring)</span>
                    <span style="font-family:var(--font-mono); font-size:10.5px; color:#f9a8d4;">Nhẫn hiện có: <strong>${rings}</strong></span>
                </div>
                <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                    <span style="font-size:12px; color:${eligible ? "#fde68a" : "#94a3b8"};">${eligible ? "✨ Đã đạt MAX cấp! Sẵn sàng trao Nhẫn Thệ Ước!" : `🔒 ${esc(reqTxt)}`}</span>
                    <button type="button" class="oath-btn" id="btnGiftOathRing" ${eligible ? "" : "disabled"}>
                        ${eligible ? (rings > 0 ? `${oathRingSvg(14)} Trao Nhẫn Thệ Ước` : `${oathRingSvg(14)} Cần 1 Nhẫn (150 Mảnh)`) : "🔒 Chưa đủ MAX cấp"}
                    </button>
                </div>
            </div>
        `;
    }

    // === MODALS: HỒ SƠ NHÂN VẬT T-DOLL FULL-BODY (NÂNG CẤP V0–V6 / x1–x5 / NIKKE + 1% DOROTHY MIRACLE + 3 GIỌNG DOROTHY + COVENANT AFFINITY 06-08 / OATH) ===
    function openDollDossierModal(dollId, playOpenSfx = true, dorothyMode = "auto") {
        const d = dollById[dollId];
        if (!d) return;
        const achApi = window.__elmoAch || null;
        if (achApi) achApi.record("doll_open", d.id);

        const dorothyProf = (d.id === "doll_doro" && achApi && achApi.dorothyProfile) ? achApi.dorothyProfile : null;
        let isDorothyForm = false;
        let justTriggeredMiracle = false;
        if (dorothyProf) {
            if (dorothyMode === "dorothy") {
                isDorothyForm = true;
            } else if (dorothyMode === "doro") {
                isDorothyForm = false;
            } else if (achApi && achApi.rollDorothy1Pct(false)) {
                isDorothyForm = true;
                justTriggeredMiracle = true;
            } else if (achApi && typeof achApi.isDorothyFormActive === "function" && achApi.isDorothyFormActive()) {
                isDorothyForm = true;
            }
            if (achApi && typeof achApi.setDorothyFormActive === "function" && (dorothyMode === "dorothy" || dorothyMode === "doro" || justTriggeredMiracle)) {
                achApi.setDorothyFormActive(isDorothyForm);
            }
        }
        const canToggleDorothy = Boolean(dorothyProf && (isDorothyForm || (achApi && achApi.isDorothyUnlocked())));

        const isDoroStandard = Boolean(d.id === "doll_doro" && !isDorothyForm);
        const rColor = isDorothyForm ? "#f472b6" : (d.universe === "nikke" ? "#ff4d94" : (RARITY_COLOR[d.rarity] || "#f59e0b"));
        const owned = state.ownedDolls[d.id] || 0;
        const linkedWid = (d.weapon_ids && d.weapon_ids.length) ? d.weapon_ids[0] : 0;
        const linkedW = linkedWid ? weaponById[linkedWid] : null;
        const activeVoiceUrl = isDorothyForm
            ? (dorothyProf.recruitedVoiceUrl || dorothyProf.voiceUrl)
            : (d.voice_url || (isDoroStandard ? "assets/sfx/doro_chirp.mp3" : ""));
        const hasVoice = Boolean(activeVoiceUrl);
        const greetVoice = isDorothyForm
            ? (dorothyProf.lobbyTapVoiceUrl || dorothyProf.voiceUrl)
            : (d.greeting_voice_url || d.voice_url || (isDoroStandard ? "assets/sfx/doro_chirp.mp3" : ""));
        const mainArtUrl = isDorothyForm
            ? dorothyProf.fullImg
            : (isDoroStandard ? (d.chibi_url || d.full_image_url || d.portrait_url) : (d.full_image_url || d.portrait_url));
        const hasDualChibi = Boolean(!isDorothyForm && dollHasDualChibi(d));
        const chibiVis = resolveDollChibiVisual(d, isDorothyForm, dorothyProf);
        const chibiStaticUrl = chibiVis.staticSrc;
        const chibiAnimIdle = chibiVis.animIdle;
        const chibiAnimVictory = chibiVis.animVictory;
        const useModalAnim = chibiVis.useAnim;
        const chibiUrl = chibiVis.displaySrc;
        const chibiModalCls = useModalAnim
            ? "is-webp-anim"
            : `${chibiVis.hadIdleCss ? "idle-anim " : ""}${chibiVis.isPortraitMode ? "portrait-mode" : ""}`.trim();
        const chibiStyleBarHtml = hasDualChibi ? `
            <div class="doll-chibi-style-bar" id="dollChibiStyleBar" role="group" aria-label="Chuyển đổi Chibi GFL1 / GFL2">
                <button type="button" class="doll-chibi-style-btn ${chibiVis.mode === "gfl1" ? "active" : ""}" data-chibi-style="gfl1" aria-pressed="${chibiVis.mode === "gfl1" ? "true" : "false"}">GFL1 Động</button>
                <button type="button" class="doll-chibi-style-btn ${chibiVis.mode === "gfl2" ? "active" : ""}" data-chibi-style="gfl2" aria-pressed="${chibiVis.mode === "gfl2" ? "true" : "false"}">GFL2</button>
            </div>
        ` : "";
        const offDescVi = (!isDorothyForm && d.official_desc_vi) ? String(d.official_desc_vi).trim() : "";
        const offDescEn = (!isDorothyForm && d.official_desc_en) ? String(d.official_desc_en).trim() : "";
        const offDescSrc = String(d.official_desc_source || (d.game_version === "GFL2" ? "GFL2" : "GFL1")).toUpperCase();
        const hasOfficialDesc = Boolean(offDescVi || offDescEn);
        if (hasOfficialDesc && achApi) achApi.record("official_desc_read", d.id);
        const officialDescBlockHtml = hasOfficialDesc ? `
            <div class="doll-official-desc-box" id="dollOfficialDescBox">
                <div class="doll-official-desc-head">
                    <span class="doll-official-desc-title">📖 MÔ TẢ CHÍNH THỨC (IOP WIKI · ${esc(offDescSrc)})</span>
                    ${(offDescVi && offDescEn) ? `<button type="button" class="g-lang-toggle" id="dollOfficialDescLangToggle" data-lang="vi" title="Đổi bản dịch Tiếng Việt / Nguyên văn Tiếng Anh">[VI/EN]</button>` : ""}
                </div>
                <div class="doll-official-desc-body" id="dollOfficialDescBody">${esc(offDescVi || offDescEn)}</div>
            </div>
        ` : "";
        if (dollVictoryTimer) { clearTimeout(dollVictoryTimer); dollVictoryTimer = null; }
        const qPair = isDorothyForm
            ? { vi: dorothyProf.quoteVi, en: dorothyProf.quoteEn }
            : getQuotePair(d, "doll");
        const greetVi = isDorothyForm ? dorothyProf.greetVi : ((d.greeting_quote_vi || "").trim() || qPair.vi);
        const greetEn = isDorothyForm ? dorothyProf.greetEn : ((d.greeting_quote_en || "").trim() || qPair.en);
        const upgPanelHtml = buildDollUpgradePanelHtml(d);
        let currentOathVoice = pickCovenantVoice(d, isDorothyForm);
        const oathPanelHtml = buildDollOathPanelHtml(d, isDorothyForm, currentOathVoice);
        const oathRec = (state.oaths && state.oaths[d.id]) || null;
        const displayNick = oathRec && oathRec.nickname
            ? ` <span class="oath-ring-pill">${oathRingSvg(12)}${esc(oathRec.nickname)}</span>`
            : (oathRec ? ` <span class="oath-ring-pill">${oathRingSvg(12)}THỆ ƯỚC</span>` : "");

        const headerKicker = isDorothyForm
            ? `✨ PILGRIM · ★★★★★ · ${esc(dorothyProf.subtitle)}`
            : (d.is_human
                ? `${esc(d.unit_label || "KỸ SƯ ELMO")} · NHÂN SỰ · ${starsText(d.rarity)} · ${esc(d.game_version)} · ${esc(d.wclass)} ${owned ? `· ${esc(formatDollLevel(d, true))}` : ""}`
                : `HỒ SƠ NHÂN VẬT · ${starsText(d.rarity)} · ${esc(d.game_version)} · ${esc(d.wclass)} ${owned ? `· ${esc(formatDollLevel(d, true))}` : ""}`);
        const showAlias = Boolean(d.gfl1_name && d.gfl1_name.trim().toLowerCase() !== String(d.name || "").trim().toLowerCase());
        const headerTitleHtml = isDorothyForm
            ? `${esc(dorothyProf.title)}${displayNick}`
            : `${esc(d.name)}${showAlias ? ` <span style="font-size:14px; color:var(--text-soft); font-weight:500;">(${esc(d.gfl1_name)})</span>` : ""}${displayNick}`;
        const toggleDorothyHtml = canToggleDorothy
            ? `<button type="button" class="dorothy-toggle-btn" id="btnToggleDorothyForm" title="Chuyển đổi giữa Doro và ✨ Dorothy">🔄 Doro ⇄ ✨ Dorothy</button>`
            : "";
        const rawWeaponLine = isDorothyForm ? dorothyProf.weaponTitle : (d.weapon_title || d.gfl1_name || d.name);
        const weaponLine = isDoroStandard ? String(rawWeaponLine || "").replace(/\s*\(Chưa có mod FO4\)/gi, "").trim() : rawWeaponLine;
        const rawRoleLine = isDorothyForm ? dorothyProf.roleNote : (d.role_note || "");
        const roleLine = isDoroStandard
            ? String(rawRoleLine || "").replace(/\s*\(không rơi lạc bể lệch rate\s*&\s*Xưởng GFL1\)/gi, "").replace(/\s*\(Chưa có mod FO4\)/gi, "").trim()
            : rawRoleLine;
        const thirdMetaChipHtml = isDorothyForm
            ? `<span class="meta-chip"><strong>Trận doanh:</strong> Eden · Inherit</span>`
            : (d.game_version === "GFL1"
                ? `<span class="meta-chip"><strong>Giờ GFL1:</strong> ${esc(d.prod_time || "—")}</span>`
                : "");

        dollDialog.classList.toggle("dorothy-pilgrim", isDorothyForm);
        dollDialog.style.setProperty("--rarity-color", (oathRec || isDorothyForm) ? "#f472b6" : rColor);
        dollDialog.innerHTML = `
            <div class="roast-header">
                <div style="min-width:0; flex:1;">
                    <div style="font-family:var(--font-mono); font-size:11px; color:${(oathRec || isDorothyForm) ? "#f9a8d4" : rColor}; font-weight:700;">
                        ${headerKicker}
                    </div>
                    <h3 style="margin:2px 0 0; font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:21px; color:#fff; display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
                        ${headerTitleHtml}
                    </h3>
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:nowrap; flex-shrink:0;">
                    ${toggleDorothyHtml}
                    <button type="button" class="icon-btn close-btn" id="closeDollModalBtn">&times;</button>
                </div>
            </div>
            <div class="roast-scroll">
                <div class="doll-modal-grid">
                    <div class="doll-left-col">
                        <div class="doll-modal-artbox ${isDoroStandard ? "doro-contain" : ""}" ${(oathRec || isDorothyForm) ? 'style="border-color:#f9a8d4; box-shadow:0 0 28px rgba(244,114,182,0.42);"' : ""}>
                            <img src="${esc(mainArtUrl)}" alt="${esc(isDorothyForm ? "Dorothy (NIKKE)" : d.name)}" decoding="async" referrerpolicy="no-referrer">
                        </div>
                        <div class="doll-chibi-card">
                            ${chibiStyleBarHtml}
                            <div class="doll-chibi-stage" id="dollModalChibiStage" title="${isDoroStandard ? "🔊 Chạm bé Doro để nghe tiếng kêu Doro!" : (chibiAnimVictory ? "🔊 Chạm Chibi để nghe thoại & xem múa Victory!" : "🔊 Chạm Chibi để tương tác")}">
                                <img class="doll-chibi-img ${chibiModalCls}" id="dollModalChibiImg" src="${esc(chibiUrl)}" ${chibiAnimIdle ? `data-chibi-auto="1" data-static-src="${esc(chibiStaticUrl)}" data-anim-src="${esc(chibiAnimIdle)}" data-victory-src="${esc(chibiAnimVictory)}" data-had-idle="${chibiVis.hadIdleCss ? "1" : "0"}"` : ""} alt="${esc(isDorothyForm ? "Dorothy Chibi" : d.name + " Chibi")}" decoding="async" referrerpolicy="no-referrer" onerror="if(this.dataset.fb)return;this.dataset.fb='1';this.src='${esc(d.portrait_url || d.full_image_url || "")}';this.classList.remove('is-webp-anim');this.classList.add('portrait-mode');">
                            </div>
                            <div class="doll-chibi-hint">${isDorothyForm ? "✨ Chạm Dorothy" : (greetVoice ? "🔊 Chạm Chibi" : "✨ Chạm Chibi")}</div>
                            <div class="doll-chibi-bubble ${greetVi ? "open" : ""}" id="dollModalChibiBubble">
                                <button type="button" class="g-lang-toggle chibi-lang-corner" id="dollChibiLangToggle" data-lang="vi" title="Đổi phụ đề Tiếng Việt / Tiếng Anh">[VI/EN]</button>
                                <span id="dollChibiBubbleText">"${esc(greetVi)}"</span>
                            </div>
                        </div>
                    </div>
                    <div class="doll-right-col">
                        <div class="modal-meta-strip">
                            <span class="meta-chip"><strong>Hạng:</strong> ${isDorothyForm ? "★★★★★ PILGRIM" : starsText(d.rarity)}</span>
                            <span class="meta-chip"><strong>Lớp:</strong> ${isDorothyForm ? "AR · Burst I" : esc(d.wclass)}</span>
                            ${thirdMetaChipHtml}
                            <span class="meta-chip"><strong>Sở hữu:</strong> ${owned ? `x${owned}` : "Chưa có"}</span>
                        </div>
                        ${upgPanelHtml}
                        ${oathPanelHtml}
                        <section class="dossier-section">
                            <div class="dossier-head specs-head">${isDorothyForm ? "✨ HỒ SƠ PILGRIM — GODDESS OF VICTORY: NIKKE" : "THÔNG TIN TÁC CHIẾN &amp; VAI TRÒ"}</div>
                            <div class="dossier-content">
                                <p><strong>Vũ khí gắn liền:</strong> ${esc(weaponLine)}</p>
                                ${roleLine ? `<p>${esc(roleLine)}</p>` : ""}
                                ${officialDescBlockHtml}
                            </div>
                        </section>
                        <div class="doll-quote-card">
                            <div class="doll-quote-lang-corner" style="display:inline-flex; align-items:center; gap:5px;">
                                ${hasVoice ? `<button type="button" class="g-mini-btn" id="dollModalQuoteReplayBtn" title="Nghe lại câu thoại" style="border-color:rgba(251,191,36,0.58); color:#fde68a;">🔊</button>` : ""}
                                <button type="button" class="g-lang-toggle" id="dollModalLangToggle" data-lang="vi" title="Đổi Tiếng Việt / Tiếng Anh">[VI/EN]</button>
                            </div>
                            <p id="dollModalQuoteText" style="margin:0 0 10px; font-style:italic; font-size:14px; color:#f1f5f9; line-height:1.6;">"${esc(qPair.vi)}"</p>
                            <div style="display:flex; flex-wrap:wrap; gap:8px;">
                                ${hasVoice ? `<button type="button" class="g-btn accent" id="dollModalVoiceBtn">🔊 ${isDorothyForm ? "Nghe thoại" : (isDoroStandard ? "Nghe tiếng kêu Doro!" : "Phát giọng nói")}</button>` : ""}
                                ${linkedW ? `<button type="button" class="g-btn" id="dollModalOpenWeapBtn">Hồ Sơ Súng: ${esc(linkedW.display_title)}</button>` : ""}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        dollModal.classList.add("open");
        if (isDorothyForm) {
            if (justTriggeredMiracle) {
                spawnConfetti(dollDialog);
                notify("✨ 1% MIRACLE!! Doro vừa hóa thân thành Nữ Thần Thắng Lợi DOROTHY — PILGRIM 5★ (NIKKE)!");
            }
            if ((playOpenSfx || justTriggeredMiracle) && activeVoiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                window.__elmoPlayTdollVoice(activeVoiceUrl, null, null);
            }
        } else if (playOpenSfx) {
            playSfx(d.universe === "gfl1" ? "gfl1" : "gfl2");
        }

        const toggleDorBtn = document.getElementById("btnToggleDorothyForm");
        if (toggleDorBtn) {
            toggleDorBtn.addEventListener("click", () => {
                if (isDorothyForm) {
                    openDollDossierModal("doll_doro", true, "doro");
                    if (isSquadHubVisible()) renderSquad3dStage();
                } else {
                    if (achApi) {
                        achApi.triggerDorothyFlash();
                        achApi.playSfx("dorothy");
                    }
                    openDollDossierModal("doll_doro", true, "dorothy");
                    if (isSquadHubVisible()) renderSquad3dStage();
                }
            });
        }

        const closeBtn = document.getElementById("closeDollModalBtn");
        if (closeBtn) closeBtn.addEventListener("click", () => {
            if (dollVictoryTimer) { clearTimeout(dollVictoryTimer); dollVictoryTimer = null; }
            if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio(true);
            dollModal.classList.remove("open");
            playUiSfx("modal_close");
        });
        dollDialog.querySelectorAll("[data-upg-doll]").forEach((btn) => {
            btn.addEventListener("click", () => {
                performDollUpgrade(btn.dataset.upgDoll, btn.dataset.upgMethod || "dupe");
            });
        });
        const giftRingBtn = document.getElementById("btnGiftOathRing");
        if (giftRingBtn) {
            giftRingBtn.addEventListener("click", () => {
                if (!isDollOathEligible(d)) { notify(`🔒 ${getDollOathReqText(d)}`); return; }
                if ((state.covenantRings || 0) < 1) {
                    notify("Bạn chưa có Nhẫn Thệ Ước! Hãy vào Trading Post đổi (150 Mảnh) hoặc nhận miễn phí từ Thành Tựu!");
                    return;
                }
                state.covenantRings -= 1;
                state.oaths[d.id] = { nickname: "", ts: nowTimestampShort() };
                saveState();
                renderHud();
                if (activeGachaSub === "shop") renderTradingPost();
                if (activeGachaSub === "dex") renderDex();
                if (isSquadHubVisible()) renderSquad();
                openDollDossierModal(d.id, false, isDorothyForm ? "dorothy" : "doro");
                dollDialog.classList.remove("oath-celebrate");
                void dollDialog.offsetWidth;
                dollDialog.classList.add("oath-celebrate");
                spawnConfetti(dollDialog);
                const cov = pickCovenantVoice(d, isDorothyForm);
                const qTxtEl = document.getElementById("oathQuoteTextEl");
                const lblEl = document.getElementById("oathVoiceLabelTag");
                if (qTxtEl && cov) qTxtEl.textContent = `"${cov.quote_vi || cov.quote_en}"`;
                if (lblEl && cov) lblEl.textContent = `🎙️ ${cov.label}${cov.poolCount > 1 ? ` · Ngẫu nhiên 1/${cov.poolCount}` : ""}`;
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                if (cov && cov.url && typeof window.__elmoPlayTdollVoice === "function") {
                    window.__elmoPlayTdollVoice(cov.url, null, null);
                } else {
                    playLunchboxSfx("lb_collect");
                }
                notify(`💍 CHÚC MỪNG THỆ ƯỚC! Bạn đã trao Nhẫn Thệ Ước thành công cho ${isDorothyForm ? "Dorothy" : d.name}!`);
            });
        }
        const playOathBtn = document.getElementById("btnPlayOathVoice");
        const oathLangBtn = document.getElementById("oathQuoteLangToggle");
        const oathQuoteEl = document.getElementById("oathQuoteTextEl");
        const oathLblTag = document.getElementById("oathVoiceLabelTag");
        if (oathLangBtn && oathQuoteEl) {
            oathLangBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                const nextLang = oathLangBtn.dataset.lang === "vi" ? "en" : "vi";
                oathLangBtn.dataset.lang = nextLang;
                oathLangBtn.classList.toggle("is-en", nextLang === "en");
                oathLangBtn.textContent = nextLang === "vi" ? "[VI/EN]" : "[EN/VI]";
                const txt = nextLang === "vi" ? (currentOathVoice.quote_vi || currentOathVoice.quote_en) : (currentOathVoice.quote_en || currentOathVoice.quote_vi);
                oathQuoteEl.textContent = `"${txt}"`;
            });
        }
        if (playOathBtn) {
            playOathBtn.addEventListener("click", () => {
                currentOathVoice = pickCovenantVoice(d, isDorothyForm, currentOathVoice ? currentOathVoice.url : "");
                if (oathLblTag && currentOathVoice) {
                    const pHint = currentOathVoice.poolCount > 1 ? ` · Ngẫu nhiên 1/${currentOathVoice.poolCount}` : "";
                    oathLblTag.textContent = `🎙️ ${currentOathVoice.label}${pHint}`;
                }
                if (oathQuoteEl && currentOathVoice) {
                    const useEn = oathLangBtn && oathLangBtn.dataset.lang === "en";
                    const txt = useEn ? (currentOathVoice.quote_en || currentOathVoice.quote_vi) : (currentOathVoice.quote_vi || currentOathVoice.quote_en);
                    oathQuoteEl.textContent = `"${txt}"`;
                }
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                if (currentOathVoice && currentOathVoice.url && typeof window.__elmoPlayTdollVoice === "function") {
                    window.__elmoPlayTdollVoice(
                        currentOathVoice.url,
                        () => { playOathBtn.textContent = "🔊 Đang phát..."; },
                        () => { playOathBtn.textContent = "🔊 Nghe lời Thệ Ước"; }
                    );
                }
            });
        }
        const saveNickBtn = document.getElementById("btnSaveOathNick");
        const nickInput = document.getElementById("oathNicknameInput");
        if (saveNickBtn && nickInput) {
            saveNickBtn.addEventListener("click", () => {
                if (!state.oaths[d.id]) return;
                const savedNick = String(nickInput.value || "").trim().slice(0, 24);
                state.oaths[d.id].nickname = savedNick;
                saveState();
                if (savedNick && achApi) achApi.record("oath_nickname_set", d.id);
                if (activeGachaSub === "dex") renderDex();
                if (isSquadHubVisible()) renderSquad();
                openDollDossierModal(d.id, false, isDorothyForm ? "dorothy" : "doro");
                notify(`💍 Đã lưu biệt danh Thệ Ước cho ${d.name}!`);
            });
        }
        const chibiImgEl = document.getElementById("dollModalChibiImg");
        const chibiStageEl = document.getElementById("dollModalChibiStage");
        const chibiBubbleEl = document.getElementById("dollModalChibiBubble");
        const chibiBubbleTxt = document.getElementById("dollChibiBubbleText");
        const chibiLangBtn = document.getElementById("dollChibiLangToggle");
        const chibiStyleBarEl = document.getElementById("dollChibiStyleBar");
        const offDescLangBtn = document.getElementById("dollOfficialDescLangToggle");
        const offDescBodyEl = document.getElementById("dollOfficialDescBody");
        if (offDescLangBtn && offDescBodyEl) {
            offDescLangBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                const nextLang = offDescLangBtn.dataset.lang === "vi" ? "en" : "vi";
                offDescLangBtn.dataset.lang = nextLang;
                offDescLangBtn.classList.toggle("is-en", nextLang === "en");
                offDescLangBtn.textContent = nextLang === "vi" ? "[VI/EN]" : "[EN/VI]";
                offDescBodyEl.textContent = nextLang === "vi" ? (offDescVi || offDescEn) : (offDescEn || offDescVi);
            });
        }
        if (chibiStyleBarEl && chibiImgEl && chibiStageEl) {
            chibiStyleBarEl.querySelectorAll(".doll-chibi-style-btn[data-chibi-style]").forEach((btn) => {
                btn.addEventListener("click", (ev) => {
                    ev.stopPropagation();
                    const nextStyle = btn.dataset.chibiStyle === "gfl2" ? "gfl2" : "gfl1";
                    if (getDollChibiStyle(d) === nextStyle) return;
                    setDollChibiStyle(d.id, nextStyle);
                    if (achApi) achApi.record("doll_chibi_switch", { id: d.id, style: nextStyle });
                    playUiSfx("filter");
                    if (dollVictoryTimer) { clearTimeout(dollVictoryTimer); dollVictoryTimer = null; }
                    chibiStageEl.classList.remove("is-victory-dance");
                    chibiStyleBarEl.querySelectorAll(".doll-chibi-style-btn[data-chibi-style]").forEach((b) => {
                        const on = b.dataset.chibiStyle === nextStyle;
                        b.classList.toggle("active", on);
                        b.setAttribute("aria-pressed", on ? "true" : "false");
                    });
                    const vis = resolveDollChibiVisual(d, false, null);
                    delete chibiImgEl.dataset.fb;
                    chibiImgEl.src = vis.displaySrc;
                    chibiImgEl.classList.remove("is-webp-anim", "idle-anim", "portrait-mode", "chibi-bounce");
                    if (vis.useAnim) {
                        chibiImgEl.classList.add("is-webp-anim");
                    } else if (vis.hadIdleCss) {
                        chibiImgEl.classList.add("idle-anim");
                    }
                    if (vis.animIdle) {
                        chibiImgEl.dataset.chibiAuto = "1";
                        chibiImgEl.dataset.staticSrc = vis.staticSrc;
                        chibiImgEl.dataset.animSrc = vis.animIdle;
                        chibiImgEl.dataset.victorySrc = vis.animVictory;
                        chibiImgEl.dataset.hadIdle = vis.hadIdleCss ? "1" : "0";
                    } else {
                        delete chibiImgEl.dataset.chibiAuto;
                        delete chibiImgEl.dataset.staticSrc;
                        delete chibiImgEl.dataset.animSrc;
                        delete chibiImgEl.dataset.victorySrc;
                        delete chibiImgEl.dataset.hadIdle;
                    }
                    chibiStageEl.title = vis.animVictory
                        ? "🔊 Chạm Chibi để nghe thoại & xem múa Victory!"
                        : "🔊 Chạm Chibi để tương tác";
                    // Đồng bộ tức thì sang Sân Khấu 4×4 (#squad3dBoard) & Sổ Sưu Tầm (#dexGrid)
                    renderSquad3dStage();
                    if (Array.isArray(dexFilteredCache) && dexFilteredCache.length) {
                        dexFilteredCache.forEach((ce) => {
                            if (ce.kind === "doll" && ce.id === d.id) {
                                ce.chibiStatic = vis.staticSrc;
                                ce.chibiAnimIdle = vis.animIdle;
                                ce.showChibiPip = Boolean(vis.animIdle || (vis.mode === "gfl2" && vis.staticSrc && dollHasDualChibi(d)));
                            }
                        });
                    }
                    if (dexGrid) {
                        const dexCard = dexGrid.querySelector(`.dex-card[data-dex-doll="${d.id}"]`);
                        if (dexCard) {
                            if (vis.animIdle) dexCard.setAttribute("data-chibi-hover-card", "1");
                            else dexCard.removeAttribute("data-chibi-hover-card");
                            const pipImg = dexCard.querySelector(".dex-chibi-pip img");
                            if (pipImg) {
                                pipImg.src = vis.staticSrc;
                                pipImg.classList.remove("is-webp-anim");
                                if (vis.animIdle) {
                                    pipImg.dataset.staticSrc = vis.staticSrc;
                                    pipImg.dataset.animSrc = vis.animIdle;
                                } else {
                                    delete pipImg.dataset.staticSrc;
                                    delete pipImg.dataset.animSrc;
                                }
                            }
                        }
                    }
                });
            });
        }
        if (chibiLangBtn && chibiBubbleTxt) {
            chibiLangBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                const nextLang = chibiLangBtn.dataset.lang === "vi" ? "en" : "vi";
                chibiLangBtn.dataset.lang = nextLang;
                chibiLangBtn.classList.toggle("is-en", nextLang === "en");
                chibiLangBtn.textContent = nextLang === "vi" ? "[VI/EN]" : "[EN/VI]";
                chibiBubbleTxt.textContent = `"${nextLang === "vi" ? greetVi : greetEn}"`;
            });
        }
        if (chibiStageEl && chibiImgEl) {
            chibiStageEl.addEventListener("click", () => {
                if (achApi) achApi.record("chibi_poke", d.id);
                if (d.id === "doll_doro" && !isDorothyForm && achApi && achApi.rollDorothy1Pct(false)) {
                    openDollDossierModal("doll_doro", true, "dorothy");
                    spawnConfetti(dollDialog);
                    notify("✨ 1% MIRACLE!! Chọc bé Doro và phép màu Nữ Thần DOROTHY đã giáng lâm!");
                    return;
                }
                const liveVis = resolveDollChibiVisual(d, isDorothyForm, dorothyProf);
                if (liveVis.mode === "gfl1" && liveVis.animVictory && isChibiAnimActive()) {
                    if (achApi) achApi.record("chibi_victory_dance", d.id);
                    if (dollVictoryTimer) { clearTimeout(dollVictoryTimer); dollVictoryTimer = null; }
                    chibiImgEl.classList.remove("idle-anim", "chibi-bounce");
                    chibiImgEl.classList.add("is-webp-anim");
                    chibiStageEl.classList.add("is-victory-dance");
                    chibiImgEl.src = liveVis.animVictory;
                    dollVictoryTimer = setTimeout(() => {
                        dollVictoryTimer = null;
                        chibiStageEl.classList.remove("is-victory-dance");
                        if (!dollModal.classList.contains("open")) return;
                        const curVis = resolveDollChibiVisual(d, isDorothyForm, dorothyProf);
                        chibiImgEl.src = curVis.displaySrc;
                        chibiImgEl.classList.remove("is-webp-anim", "idle-anim");
                        if (curVis.useAnim) {
                            chibiImgEl.classList.add("is-webp-anim");
                        } else if (curVis.hadIdleCss) {
                            chibiImgEl.classList.add("idle-anim");
                        }
                    }, 2550);
                } else {
                    chibiImgEl.classList.remove("chibi-bounce");
                    void chibiImgEl.offsetWidth;
                    chibiImgEl.classList.add("chibi-bounce");
                    setTimeout(() => chibiImgEl.classList.remove("chibi-bounce"), 580);
                }
                if (chibiBubbleEl) {
                    chibiBubbleEl.classList.add("open");
                    requestAnimationFrame(() => {
                        try { chibiBubbleEl.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (_) {}
                    });
                }
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                if (greetVoice && typeof window.__elmoPlayTdollVoice === "function") {
                    window.__elmoPlayTdollVoice(greetVoice, null, null);
                } else {
                    playSfx(d.universe === "gfl1" ? "gfl1" : "gfl2");
                }
            });
        }
        const langBtn = document.getElementById("dollModalLangToggle");
        const qEl = document.getElementById("dollModalQuoteText");
        if (langBtn && qEl) {
            langBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                const nextLang = langBtn.dataset.lang === "vi" ? "en" : "vi";
                langBtn.dataset.lang = nextLang;
                langBtn.classList.toggle("is-en", nextLang === "en");
                langBtn.textContent = nextLang === "vi" ? "[VI/EN]" : "[EN/VI]";
                qEl.textContent = `"${nextLang === "vi" ? qPair.vi : qPair.en}"`;
            });
        }
        const vBtn = document.getElementById("dollModalVoiceBtn");
        const qReplayBtn = document.getElementById("dollModalQuoteReplayBtn");
        const triggerDollVoicePlayback = () => {
            if (!hasVoice || typeof window.__elmoPlayTdollVoice !== "function") return;
            if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
            window.__elmoPlayTdollVoice(
                activeVoiceUrl,
                () => {
                    if (vBtn) vBtn.textContent = "🔊 Đang phát...";
                    if (qReplayBtn) qReplayBtn.textContent = "⏹";
                },
                () => {
                    if (vBtn) vBtn.textContent = isDorothyForm ? "🔊 Nghe thoại" : (isDoroStandard ? "🔊 Nghe tiếng kêu Doro!" : "🔊 Phát giọng nói");
                    if (qReplayBtn) qReplayBtn.textContent = "🔊";
                }
            );
        };
        if (vBtn && hasVoice) vBtn.addEventListener("click", triggerDollVoicePlayback);
        if (qReplayBtn && hasVoice) {
            qReplayBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                triggerDollVoicePlayback();
            });
        }
        const wBtn = document.getElementById("dollModalOpenWeapBtn");
        if (wBtn && linkedWid) {
            wBtn.addEventListener("click", () => {
                dollModal.classList.remove("open");
                if (typeof window.__elmoOpenWeaponById === "function") window.__elmoOpenWeaponById(linkedWid, true, true);
            });
        }
    }
    dollModal.addEventListener("click", (e) => {
        if (e.target === dollModal) {
            if (dollVictoryTimer) { clearTimeout(dollVictoryTimer); dollVictoryTimer = null; }
            if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio(true);
            dollModal.classList.remove("open");
            playUiSfx("modal_close");
        }
    });

    window.__elmoOpenDollById = function (dollId) {
        if (dollId && dollById[dollId]) openDollDossierModal(dollId, true);
    };
    window.__elmoOpenDoroModal = function (mode) {
        if (dollById["doll_doro"]) openDollDossierModal("doll_doro", true, mode || "auto");
    };
    const SPEAKER_ALIAS_TO_DOLL_ID = {
        groza: "gfl2_groza",
        ots14: "gfl2_ots14s", ots14s: "gfl2_ots14s", grozaalter: "gfl2_ots14s", ots14alter: "gfl2_ots14s",
        mayling: "doll_mayling", maylingshen: "doll_mayling",
        m200: "gfl2_cheyanne", cheyanne: "gfl2_cheyanne",
        dp12: "doll_helen", helen: "doll_helen",
        pa15: "doll_florence", florence: "doll_florence",
        aa12: "gfl2_lind", lind: "gfl2_lind",
        pkpsp: "doll_peritya", pkp: "doll_peritya", peritya: "doll_peritya",
        ls26: "doll_balthilde", balthilde: "doll_balthilde",
        sweeper: "gfl2_phaetusa", nyxie: "gfl2_phaetusa", phaetusa: "gfl2_phaetusa",
        m590: "gfl1_m590",
        sharkry: "doll_sharkry",
        qbz191: "gfl2_qiongjiu", qiongjiu: "gfl2_qiongjiu",
        akalfa: "doll_tololo", tololo: "doll_tololo",
        type97: "gfl2_jiangyu", jiangyu: "gfl2_jiangyu",
        g36: "gfl2_centaureissi", centaureissi: "gfl2_centaureissi",
        g36k: "gfl2_andoris", andoris: "gfl2_andoris",
        wa2000: "gfl2_makiatto", makiatto: "gfl2_makiatto",
        g11: "gfl2_mechty", mechty: "gfl2_mechty",
        mk23: "gfl2_basti", basti: "gfl2_basti",
        hk416: "gfl2_klukai", klukai: "gfl2_klukai",
        ump45: "gfl2_leva", leva: "gfl2_leva",
        ump9: "doll_lenna", lenna: "doll_lenna",
        ump40: "doll_lainie", lainie: "doll_lainie",
        ak12: "gfl2_koleda", koleda: "gfl2_koleda",
        an94: "gfl2_alva", alva: "gfl2_alva",
        ak15: "doll_voymastina", voymastina: "doll_voymastina",
        star15: "gfl2_asteria", asteria: "gfl2_asteria",
        m4sopmodii: "doll_soppo", sopmodii: "doll_soppo", soppo: "doll_soppo",
        spas12: "gfl2_sabrina", sabrina: "gfl2_sabrina",
        ro635: "gfl2_robella", robella: "gfl2_robella",
        mp7: "gfl2_cheeta", cheeta: "gfl2_cheeta",
        mp5: "gfl2_peri", peri: "gfl2_peri",
        p90: "gfl2_mityl", mityl: "gfl2_mityl",
        ppsh41: "gfl2_papasha", papasha: "gfl2_papasha",
        cz75: "doll_faye", faye: "doll_faye",
        g28: "gfl2_belka", belka: "gfl2_belka",
        g41: "doll_faelynn", faelynn: "doll_faelynn",
        tmp: "gfl2_harpsy", harpsy: "gfl2_harpsy",
        stechkin: "gfl2_ksenia", ksenia: "gfl2_ksenia",
        deserteagle: "gfl2_eagletta", eagletta: "gfl2_eagletta",
        doro: "doll_doro", dorothy: "doll_doro",
        m4a1: "gfl1_m4a1",
        ntw20: "gfl1_ntw_20",
        leeenfield: "gfl1_lee_enfield",
        m1garand: "gfl1_m1_garand",
        mosinnagant: "gfl2_mosin_nagant", mosin: "gfl2_mosin_nagant",
        negev: "doll_negev",
        suomi: "gfl2_suomi",
        springfield: "gfl2_springfield",
        welrod: "gfl2_welrod",
        nagant: "gfl2_nagant",
        colphne: "doll_colphne",
        krolik: "doll_krolik",
        vepley: "gfl2_vepley",
        vector: "gfl2_vector",
        lewis: "gfl2_lewis",
        m249saw: "gfl1_m249_saw", m249: "gfl1_m249_saw",
        tokarev: "gfl1_tokarev", tt33: "gfl1_tokarev",
        fo12: "gfl1_fo12",
        m60: "gfl1_m60",
        f2000: "gfl1_f2000", bp50: "gfl1_f2000",
        xm8: "gfl1_xm8",
        vhs: "gfl1_vhs", vhs2: "gfl1_vhs",
        sigmcx: "gfl1_sig_mcx", mcx: "gfl1_sig_mcx",
        dp28: "gfl1_dp28",
        px4storm: "gfl1_px4_storm", px4: "gfl1_px4_storm",
        loreley: "gfl2_loreley", dsr50: "gfl2_loreley",
    };
    window.__elmoOpenDollBySpeakerKey = function (speakerKey) {
        const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        const nk = norm(speakerKey);
        if (!nk) return;
        const mappedId = SPEAKER_ALIAS_TO_DOLL_ID[nk];
        if (mappedId && dollById[mappedId]) { openDollDossierModal(mappedId, true); return; }
        const found = DOLL_ROSTER.find((d) => norm(d.name) === nk || norm(d.gfl1_name) === nk || norm(d.id) === nk);
        if (found) openDollDossierModal(found.id, true);
    };
    window.__elmoOpenDollByWeapon = function (w) {
        if (!w) return;
        const wid = Number(w.id);
        const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        const n1 = norm(w.tdoll_name);
        const n2 = norm(w.tdoll_gfl1_name);
        let found = null;
        // 1. Ưu tiên khớp chính xác tên T-Doll (phân tách tuyệt đối Groza 4★ vs OTs-14s 5★ Alter)
        if (n1 === "groza") {
            found = DOLL_ROSTER.find((d) => d.id === "gfl2_groza") || null;
        } else if (n1 === "ots14s" || n1 === "ots14" || n1 === "grozaalter") {
            found = DOLL_ROSTER.find((d) => d.id === "gfl2_ots14s") || null;
        }
        if (!found && n1) {
            found = DOLL_ROSTER.find((d) => norm(d.name) === n1)
                || DOLL_ROSTER.find((d) => norm(d.gfl1_name) === n1)
                || null;
        }
        if (!found && n2) {
            found = DOLL_ROSTER.find((d) => norm(d.name) === n2 || norm(d.gfl1_name) === n2) || null;
        }
        // 2. Fallback sang danh sách weapon_ids của hồ sơ Doll
        if (!found && wid) {
            found = DOLL_ROSTER.find((d) => Array.isArray(d.weapon_ids) && d.weapon_ids.includes(wid)) || null;
        }
        if (found) {
            openDollDossierModal(found.id, true);
        } else {
            notify(`Không tìm thấy hồ sơ T-Doll cho ${w.tdoll_name || w.display_title || "khẩu súng này"}.`);
        }
    };

    function openTrashDossierModal(trashId) {
        const t = fo4ById[trashId];
        if (!t) return;
        const rColor = RARITY_COLOR[t.rarity] || "#94a3b8";
        const stock = state.trashStock[t.id] || 0;
        const disc = state.trashDiscovered[t.id] || 0;

        const banterHtml = (t.banter || []).map(([spKey, line], bIdx) => {
            const sp = SPEAKERS[spKey] || SPEAKERS["colphne"] || null;
            const avatarUrl = sp ? sp.avatar_url : "";
            const spName = sp ? sp.label : spKey;
            const spUni = (sp && sp.universe) ? sp.universe : (spKey === "doro" ? "nikke" : "gfl2");
            const tagCls = spUni === "nikke" ? "nikke" : (spUni === "gfl1" ? "gfl1" : "gfl2");
            const tagTxt = spUni === "nikke" ? "NIKKE · Doro" : (spUni === "gfl1" ? "GFL1 Chibi" : "GFL2 Chibi");
            const animIdle = (sp && sp.chibi_anim_idle) ? sp.chibi_anim_idle : "";
            const hasHoverAnim = Boolean(animIdle && avatarUrl);
            return `
                <div class="chat-card" data-universe="${esc(spUni)}">
                    <div class="chibi-avatar-box" ${hasHoverAnim ? 'data-chibi-hover-card="1"' : ""}>${avatarUrl ? `<img class="chibi-img idle-anim" style="animation-delay:${(bIdx * 0.45).toFixed(2)}s" src="${esc(avatarUrl)}" ${hasHoverAnim ? `data-static-src="${esc(avatarUrl)}" data-anim-src="${esc(animIdle)}" data-had-idle="1"` : ""} alt="${esc(spName)}" referrerpolicy="no-referrer" decoding="async">` : `<span class="chibi-monogram">EL</span>`}</div>
                    <div class="chat-body">
                        <div class="chat-speaker-row">
                            <span class="chat-speaker-name">${esc(spName)}</span>
                            <span class="chat-avatar-tag ${tagCls}">${tagTxt}</span>
                        </div>
                        <div class="chat-lines"><p>"${esc(line)}"</p></div>
                    </div>
                </div>
            `;
        }).join("");

        roastDialog.style.setProperty("--rarity-color", rColor);
        roastDialog.innerHTML = `
            <div class="roast-header">
                <div>
                    <div style="font-family:var(--font-mono); font-size:11px; color:${rColor}; font-weight:700;">
                        HỒ SƠ PHẾ LIỆU 2077 · ${starsText(t.rarity)} · ${esc(t.origin)}
                    </div>
                    <h3 style="margin:2px 0 0; font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:21px; color:#fff;">${esc(t.name)} <span style="font-size:13px; color:var(--text-soft); font-weight:500;">— ${esc(t.subtitle)}</span></h3>
                </div>
                <button type="button" class="icon-btn close-btn" id="closeRoastBtn">&times;</button>
            </div>
            <div class="roast-scroll">
                <div class="roast-stage"><img src="${esc(t.image)}" alt="${esc(t.name)}" decoding="async"></div>
                <div class="modal-meta-strip">
                    <span class="meta-chip"><strong>Hạng:</strong> ${starsText(t.rarity)}</span>
                    <span class="meta-chip"><strong>Nguồn:</strong> ${esc(t.origin)}</span>
                    <span class="meta-chip"><strong>Đã mở:</strong> x${disc} (Tồn rã: ${stock})</span>
                    <span class="meta-chip"><strong>Giá trị rã:</strong> +${t.cores} Mảnh</span>
                </div>
                <section class="dossier-section">
                    <div class="dossier-head specs-head">CHẨN ĐOÁN CƠ KHÍ 2077</div>
                    <div class="dossier-content"><p>${esc(t.specs_diagnosis)}</p></div>
                </section>
                <section class="dossier-section">
                    <div class="dossier-head banter-head">BÌNH LUẬN TUNG HỨNG TẠI XƯỞNG ELMO</div>
                    <div class="dossier-content">${banterHtml}</div>
                </section>
            </div>
        `;
        roastModal.classList.add("open");
        playSfx("fo3");
        const closeBtn = document.getElementById("closeRoastBtn");
        if (closeBtn) closeBtn.addEventListener("click", () => { roastModal.classList.remove("open"); playUiSfx("modal_close"); });
    }
    roastModal.addEventListener("click", (e) => { if (e.target === roastModal) { roastModal.classList.remove("open"); playUiSfx("modal_close"); } });

    // === MODAL LỊCH SỬ QUAY + BÁO CÁO NHÂN PHẨM CHỈ HUY (LUCK ANALYTICS) ===
    function getMergedPermanentSsrList() {
        const out = [];
        const ssrCounts = new Map();
        const makeSig = (norm) => `${norm.ts}|${norm.banner}|${norm.name}|${norm.pityAt}|${norm.note}`;
        if (Array.isArray(state.ssrHistory)) {
            state.ssrHistory.forEach((raw) => {
                if (!raw || Number(raw.rarity) !== 5) return;
                const norm = normalizeSsrEntry(raw);
                const sig = makeSig(norm);
                ssrCounts.set(sig, (ssrCounts.get(sig) || 0) + 1);
                out.push(norm);
            });
        }
        if (Array.isArray(state.pullHistory)) {
            const pullSeen = new Map();
            state.pullHistory.forEach((h) => {
                if (!h || Number(h.rarity) !== 5) return;
                const norm = normalizeSsrEntry(h);
                const sig = makeSig(norm);
                const seenSoFar = (pullSeen.get(sig) || 0) + 1;
                pullSeen.set(sig, seenSoFar);
                if (seenSoFar > (ssrCounts.get(sig) || 0)) {
                    out.push(norm);
                }
            });
        }
        return out;
    }

    function computeLuckAnalytics() {
        const ls = state.luckStats || { star5Pities: [], wins5050: 0, losses5050: 0, wins7525: 0, losses7525: 0 };
        const ssrList = getMergedPermanentSsrList();
        const ssrPities = ssrList.map((h) => Number(h.pityAt || 0)).filter((p) => p > 0);
        const lsPities = Array.isArray(ls.star5Pities) ? ls.star5Pities.map((x) => Number(x)).filter((x) => x > 0) : [];
        let pities = lsPities.length >= ssrPities.length ? lsPities.slice() : ssrPities.slice();
        let w50 = Number(ls.wins5050 || 0), l50 = Number(ls.losses5050 || 0);
        let w75 = Number(ls.wins7525 || 0), l75 = Number(ls.losses7525 || 0);

        // Khôi phục từ ssrHistory / pullHistory cho các Save Code đời cũ chưa có trường luckStats
        if (ssrList.length && (w50 + l50 + w75 + l75 === 0)) {
            ssrList.forEach((h) => {
                const txt = `${h.outcome || ""} ${h.note || ""}`;
                if (/Thắng 50\/50|Trúng 50\/50/i.test(txt)) w50 += 1;
                else if (/Lệch/i.test(txt) && h.kind === "doll") l50 += 1;
                else if (/Thắng 75\/25|Trúng 75\/25/i.test(txt)) w75 += 1;
                else if (/Lệch/i.test(txt) && h.kind === "weapon") l75 += 1;
            });
        }
        const star5Count = Math.max(ssrList.length, pities.length, (state.pullHistory || []).filter((x) => x.rarity === 5).length);
        const avgPity = pities.length ? (pities.reduce((a, b) => a + b, 0) / pities.length) : 0;
        const minPity = pities.length ? Math.min(...pities) : 0;
        const tot50 = w50 + l50;
        const tot75 = w75 + l75;
        const pct50 = tot50 ? Math.round((w50 / tot50) * 100) : null;
        const pct75 = tot75 ? Math.round((w75 / tot75) * 100) : null;
        const combinedWinPct = (tot50 + tot75) ? Math.round(((w50 + w75) / (tot50 + tot75)) * 100) : null;

        let perk = "🔧 SCROUNGER";
        let perkDesc = "Thợ săn khí tài Đất Hoang — hãy quay thêm để kích hoạt phân tích Nhân Phẩm!";
        if (star5Count > 0) {
            if (avgPity > 0 && avgPity <= 38 && (combinedWinPct === null || combinedWinPct >= 60)) {
                perk = "👑 CON CƯNG ELMO";
                perkDesc = "Nhân phẩm tối thượng! Nổ Vàng sớm liên tục và làm chủ tỷ lệ Rate-Up!";
            } else if ((avgPity > 0 && avgPity <= 48) || (minPity > 0 && minPity <= 12)) {
                perk = "🍀 LUCK 10";
                perkDesc = "S.P.E.C.I.A.L Luck chạm nóc 10/10 — tỷ lệ nổ sớm khiến Mayling phải trầm trồ!";
            } else if ((tot50 >= 2 && pct50 < 40) || avgPity >= 62) {
                perk = "💀 IDIOT SAVANT";
                perkDesc = "Lệch rate hơi đau tim hoặc cày sát Hard Pity, nhưng đã nổ là xứng đáng từng tấm vé!";
            } else {
                perk = "🔧 SCROUNGER";
                perkDesc = "Chỉ huy vững tay chèo — tỷ lệ nổ 5★ ổn định đúng chuẩn kỹ sư chiến xa Elmo!";
            }
        }
        return { totalPulls: state.totalPulls || 0, star5Count, avgPity, minPity, pities, ssrList, w50, tot50, pct50, w75, tot75, pct75, perk, perkDesc };
    }

    // === MỤC 2.12A: TAB ⚔️ ĐỌ NHÂN PHẨM (GAME THẬT VS. WEB) ===
    const REAL_STD_DOLL_NAMES = new Set([
        "qiongjiu", "qbz-191", "tololo", "ak-alfa", "peritya", "pkp",
        "sabrina", "spas-12", "vepley", "mosin-nagant", "mosin", "faye", "cz75", "papasha", "ppsh-41",
    ]);
    const REAL_STD_WEAP_NAMES = new Set([
        "golden melody", "planeta", "optical illusion", "mezzaluna", "samosek", "heart seeker", "svarog", "heschel",
    ]);
    // V3.9c: 5 Kịch Bản Roll Mẫu cho Tab ⚔️ Đọ Nhân Phẩm
    const CLASH_SAMPLE_SCENARIOS = {
        f2p_std: {
            label: "⚖️ F2P Tiêu Chuẩn (318 lượt · 6★ · TB 53.0)",
            data: {
                schema: "elmo_real_gacha_v1",
                source: "Mẫu #1 — F2P Tiêu Chuẩn (318 lượt)",
                uid: "ELMO-F2P-001",
                exported_at: "2026-12-09 12:00:00",
                total_pulls: 318,
                pulls: [
                    { time: "2026-09-12 20:14:05", banner_type: "character", banner_name: "Targeted — Suomi", name: "Suomi", rarity: 5, pity: 62, won_rateup: true, guaranteed: false },
                    { time: "2026-10-03 21:08:44", banner_type: "weapon", banner_name: "Arsenal — Unspoken Calling", name: "Unspoken Calling", rarity: 5, pity: 54, won_rateup: true, guaranteed: false },
                    { time: "2026-10-28 19:45:19", banner_type: "character", banner_name: "Targeted — Makiatto", name: "Peritya", rarity: 5, pity: 68, won_rateup: false, guaranteed: false },
                    { time: "2026-10-29 08:12:33", banner_type: "character", banner_name: "Targeted — Makiatto", name: "Makiatto", rarity: 5, pity: 17, won_rateup: true, guaranteed: true },
                    { time: "2026-11-19 22:30:11", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 64, won_rateup: true, guaranteed: false },
                    { time: "2026-11-20 09:05:52", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Skylla", rarity: 5, pity: 53, won_rateup: true, guaranteed: false },
                ],
            },
        },
        sunborn_child: {
            label: "😇 Con Cưng Sunborn (Top 1% · 160 lượt · Pity 1!)",
            data: {
                schema: "elmo_real_gacha_v1",
                source: "Mẫu #2 — 😇 Con Cưng Sunborn (Top 1%)",
                uid: "ELMO-SUNBORN-777",
                exported_at: "2026-12-09 12:00:00",
                total_pulls: 160,
                pulls: [
                    { time: "2026-10-01 09:00:01", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 1, won_rateup: true, guaranteed: false },
                    { time: "2026-10-01 09:02:14", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Skylla", rarity: 5, pity: 14, won_rateup: true, guaranteed: false },
                    { time: "2026-10-18 20:11:30", banner_type: "character", banner_name: "Targeted — Makiatto", name: "Makiatto", rarity: 5, pity: 29, won_rateup: true, guaranteed: false },
                    { time: "2026-11-02 18:45:09", banner_type: "character", banner_name: "Targeted — Springfield", name: "Springfield", rarity: 5, pity: 18, won_rateup: true, guaranteed: false },
                    { time: "2026-11-12 21:20:44", banner_type: "character", banner_name: "Targeted — Yoohee", name: "Yoohee", rarity: 5, pity: 36, won_rateup: true, guaranteed: false },
                    { time: "2026-11-24 11:05:19", banner_type: "weapon", banner_name: "Arsenal — Sparkling", name: "Sparkling", rarity: 5, pity: 24, won_rateup: true, guaranteed: false },
                    { time: "2026-12-04 23:10:02", banner_type: "character", banner_name: "Targeted — OTs-14s", name: "OTs-14s", rarity: 5, pity: 38, won_rateup: true, guaranteed: false },
                ],
            },
        },
        whale_v6r6: {
            label: "🐋 Cá Voi V6R6 (1.250 lượt · 24★ · TB ~52.1)",
            data: {
                schema: "elmo_real_gacha_v1",
                source: "Mẫu #3 — 🐋 Cá Voi V6R6 (1.250 lượt)",
                uid: "ELMO-WHALE-V6R6",
                exported_at: "2026-12-09 12:00:00",
                total_pulls: 1250,
                pulls: [
                    { time: "2026-08-01 10:00:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 64, won_rateup: true, guaranteed: false },
                    { time: "2026-08-01 10:04:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Qiongjiu", rarity: 5, pity: 68, won_rateup: false, guaranteed: false },
                    { time: "2026-08-01 10:08:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 59, won_rateup: true, guaranteed: true },
                    { time: "2026-08-01 10:12:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 24, won_rateup: true, guaranteed: false },
                    { time: "2026-08-01 10:15:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Tololo", rarity: 5, pity: 66, won_rateup: false, guaranteed: false },
                    { time: "2026-08-01 10:19:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 61, won_rateup: true, guaranteed: true },
                    { time: "2026-08-01 10:22:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 42, won_rateup: true, guaranteed: false },
                    { time: "2026-08-01 10:26:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 63, won_rateup: true, guaranteed: false },
                    { time: "2026-08-01 10:30:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Peritya", rarity: 5, pity: 70, won_rateup: false, guaranteed: false },
                    { time: "2026-08-01 10:35:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 18, won_rateup: true, guaranteed: true },
                    { time: "2026-08-01 10:40:00", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Skylla", rarity: 5, pity: 56, won_rateup: true, guaranteed: false },
                    { time: "2026-08-01 10:44:00", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Skylla", rarity: 5, pity: 48, won_rateup: true, guaranteed: false },
                    { time: "2026-08-01 10:48:00", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Planeta", rarity: 5, pity: 61, won_rateup: false, guaranteed: false },
                    { time: "2026-08-01 10:52:00", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Skylla", rarity: 5, pity: 31, won_rateup: true, guaranteed: true },
                    { time: "2026-08-01 10:56:00", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Skylla", rarity: 5, pity: 58, won_rateup: true, guaranteed: false },
                    { time: "2026-08-01 11:00:00", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Skylla", rarity: 5, pity: 45, won_rateup: true, guaranteed: false },
                    { time: "2026-08-01 11:04:00", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Skylla", rarity: 5, pity: 59, won_rateup: true, guaranteed: false },
                    { time: "2026-10-15 19:00:00", banner_type: "character", banner_name: "Targeted — Springfield", name: "Springfield", rarity: 5, pity: 62, won_rateup: true, guaranteed: false },
                    { time: "2026-10-15 19:05:00", banner_type: "character", banner_name: "Targeted — Springfield", name: "Vepley", rarity: 5, pity: 67, won_rateup: false, guaranteed: false },
                    { time: "2026-10-15 19:10:00", banner_type: "character", banner_name: "Targeted — Springfield", name: "Springfield", rarity: 5, pity: 55, won_rateup: true, guaranteed: true },
                    { time: "2026-11-10 21:00:00", banner_type: "character", banner_name: "Targeted — Leva", name: "Leva", rarity: 5, pity: 33, won_rateup: true, guaranteed: false },
                    { time: "2026-11-10 21:05:00", banner_type: "character", banner_name: "Targeted — Leva", name: "Sabrina", rarity: 5, pity: 65, won_rateup: false, guaranteed: false },
                    { time: "2026-11-10 21:10:00", banner_type: "character", banner_name: "Targeted — Leva", name: "Leva", rarity: 5, pity: 21, won_rateup: true, guaranteed: true },
                    { time: "2026-11-10 21:15:00", banner_type: "weapon", banner_name: "Arsenal — Radiant", name: "Golden Melody", rarity: 5, pity: 54, won_rateup: false, guaranteed: false },
                ],
            },
        },
        offrate_king: {
            label: "💀 Chúa Lệch Rate (Top 98% · 365 lượt · 0/4 50/50)",
            data: {
                schema: "elmo_real_gacha_v1",
                source: "Mẫu #4 — 💀 Chúa Lệch Rate (Top 98%)",
                uid: "ELMO-CURSED-000",
                exported_at: "2026-12-09 12:00:00",
                total_pulls: 365,
                pulls: [
                    { time: "2026-09-05 22:10:00", banner_type: "character", banner_name: "Targeted — Makiatto", name: "Vepley", rarity: 5, pity: 76, won_rateup: false, guaranteed: false },
                    { time: "2026-10-02 23:01:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Peritya", rarity: 5, pity: 71, won_rateup: false, guaranteed: false },
                    { time: "2026-11-01 21:40:00", banner_type: "character", banner_name: "Targeted — Springfield", name: "Sabrina", rarity: 5, pity: 74, won_rateup: false, guaranteed: false },
                    { time: "2026-11-28 20:15:00", banner_type: "character", banner_name: "Targeted — OTs-14s", name: "Vepley", rarity: 5, pity: 72, won_rateup: false, guaranteed: false },
                    { time: "2026-12-05 19:50:00", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Optical Illusion", rarity: 5, pity: 72, won_rateup: false, guaranteed: false },
                ],
            },
        },
        weapon_lord: {
            label: "⚡ Dân Chơi Hệ Vũ Khí (420 lượt · 75/25 100%!)",
            data: {
                schema: "elmo_real_gacha_v1",
                source: "Mẫu #5 — ⚡ Dân Chơi Hệ Vũ Khí (420 lượt)",
                uid: "ELMO-ARSENAL-75",
                exported_at: "2026-12-09 12:00:00",
                total_pulls: 420,
                pulls: [
                    { time: "2026-09-14 19:00:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Peritya", rarity: 5, pity: 72, won_rateup: false, guaranteed: false },
                    { time: "2026-09-15 08:15:00", banner_type: "character", banner_name: "Targeted — Klukai", name: "Klukai", rarity: 5, pity: 68, won_rateup: true, guaranteed: true },
                    { time: "2026-10-20 20:00:00", banner_type: "character", banner_name: "Targeted — Makiatto", name: "Vepley", rarity: 5, pity: 70, won_rateup: false, guaranteed: false },
                    { time: "2026-11-18 21:30:00", banner_type: "character", banner_name: "Targeted — Leva", name: "Mosin-Nagant", rarity: 5, pity: 64, won_rateup: false, guaranteed: false },
                    { time: "2026-09-15 09:00:00", banner_type: "weapon", banner_name: "Arsenal — Skylla", name: "Skylla", rarity: 5, pity: 42, won_rateup: true, guaranteed: false },
                    { time: "2026-10-21 10:15:00", banner_type: "weapon", banner_name: "Arsenal — Bittersweet Caramel", name: "Bittersweet Caramel", rarity: 5, pity: 36, won_rateup: true, guaranteed: false },
                    { time: "2026-11-19 14:22:00", banner_type: "weapon", banner_name: "Arsenal — Unspoken Calling", name: "Unspoken Calling", rarity: 5, pity: 38, won_rateup: true, guaranteed: false },
                    { time: "2026-12-02 22:45:00", banner_type: "weapon", banner_name: "Arsenal — Guerno", name: "Guerno", rarity: 5, pity: 30, won_rateup: true, guaranteed: false },
                ],
            },
        },
    };
    const SAMPLE_REAL_GACHA_JSON = CLASH_SAMPLE_SCENARIOS.f2p_std.data;
    let activeClashSampleId = "f2p_std";
    let activeClashJudgeOverrideIdx = -1;

    let activeHistModeTab = "web"; // "web" | "clash"
    let activeClashInputMode = "json"; // "json" | "manual"
    let realGachaData = null;
    try {
        const rawReal = JSON.parse(localStorage.getItem(REAL_GACHA_KEY) || "null");
        if (rawReal && typeof rawReal === "object" && Array.isArray(rawReal.pities)) {
            realGachaData = rawReal;
        }
    } catch (_) {}

    function saveRealGachaData(data) {
        realGachaData = data;
        try {
            if (data) localStorage.setItem(REAL_GACHA_KEY, JSON.stringify(data));
            else localStorage.removeItem(REAL_GACHA_KEY);
        } catch (_) {}
    }

    function erfApprox(x) {
        const sign = x < 0 ? -1 : 1;
        const ax = Math.abs(x);
        const t = 1 / (1 + 0.3275911 * ax);
        const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
        return sign * y;
    }

    // Xếp hạng Top X% Luck theo đường cong xác suất chuẩn GFL2 (E[pity] ≈ 52.8, SD ≈ 21.1 + 50/50 & 75/25)
    function computeGfl2LuckPercentile(pities, w50, tot50, w75, tot75) {
        if (!Array.isArray(pities) || !pities.length) return null;
        const n = pities.length;
        const avg = pities.reduce((a, b) => a + b, 0) / n;
        // z > 0 nghĩa là may mắn hơn trung bình (pity thấp hơn 52.8 & thắng 50/50 hoặc 75/25 nhiều hơn kỳ vọng)
        const zPity = (52.8 - avg) / (21.15 / Math.sqrt(n));
        let zSum = zPity;
        let weightSum = 1.0;
        if (tot50 > 0) {
            const z50 = (w50 - tot50 * 0.50) / Math.sqrt(tot50 * 0.25);
            zSum += z50 * 0.65;
            weightSum += 0.65;
        }
        if (tot75 > 0) {
            const z75 = (w75 - tot75 * 0.75) / Math.sqrt(tot75 * 0.1875);
            zSum += z75 * 0.45;
            weightSum += 0.45;
        }
        const zFinal = zSum / Math.sqrt(weightSum);
        const cdf = 0.5 * (1 + erfApprox(zFinal / Math.SQRT2));
        // Top X% nhỏ hơn = đỏ hơn (Top 1% siêu đỏ, Top 99% siêu đen)
        const topPct = Math.max(0.5, Math.min(99.5, (1 - cdf) * 100));
        return Math.round(topPct * 10) / 10;
    }

    function normalizeBannerKind(raw) {
        const s = String(raw || "").toLowerCase().trim();
        if (s === "3" || s === "301" || s === "400" || s.includes("char") || s.includes("doll") || s.includes("targeted") || s.includes("limited") || s.includes("nhân vật")) return "character";
        if (s === "4" || s === "302" || s.includes("weap") || s.includes("arm") || s.includes("vũ khí") || s.includes("military")) return "weapon";
        if (s === "1" || s === "200" || s.includes("std") || s.includes("standard") || s.includes("regular")) return "standard";
        return "character";
    }

    function parseRealGachaJson(rawText) {
        const parsed = JSON.parse(String(rawText || "").trim());
        if (!parsed || typeof parsed !== "object") throw new Error("Dữ liệu JSON không hợp lệ!");

        let source = parsed.source || (parsed.info && (parsed.info.export_app || parsed.info.uigf_version)) || "Import JSON cục bộ";
        let uid = parsed.uid || (parsed.info && parsed.info.uid) || "";
        let rawList = [];

        if (Array.isArray(parsed)) {
            rawList = parsed;
            source = "Script đọc cục bộ PC (Array)";
        } else if (Array.isArray(parsed.pulls)) {
            rawList = parsed.pulls;
        } else if (Array.isArray(parsed.list)) {
            rawList = parsed.list;
            if (parsed.info && parsed.info.uigf_version) source = `UIGF ${parsed.info.uigf_version}`;
        } else if (parsed.data && Array.isArray(parsed.data.list)) {
            rawList = parsed.data.list;
            source = "Exilium Tracker (data.list)";
        } else if (Array.isArray(parsed.records)) {
            rawList = parsed.records;
            source = "Exilium Tracker (records)";
        } else if (Array.isArray(parsed.gfl2) && parsed.gfl2.length) {
            source = "UIGF v4 (GFL2)";
            parsed.gfl2.forEach((acc) => {
                if (acc && acc.uid && !uid) uid = String(acc.uid);
                if (acc && Array.isArray(acc.list)) rawList.push(...acc.list);
            });
        } else if (parsed.pools && typeof parsed.pools === "object") {
            source = "Exilium Tracker (pools)";
            Object.keys(parsed.pools).forEach((pk) => {
                const arr = parsed.pools[pk];
                if (Array.isArray(arr)) arr.forEach((it) => rawList.push(Object.assign({ banner_type: pk }, it)));
            });
        } else if (parsed.gacha && typeof parsed.gacha === "object") {
            source = "Exilium Tracker (gacha)";
            Object.keys(parsed.gacha).forEach((pk) => {
                const arr = parsed.gacha[pk];
                if (Array.isArray(arr)) arr.forEach((it) => rawList.push(Object.assign({ banner_type: pk }, it)));
            });
        }

        if (!rawList.length) {
            throw new Error("Không tìm thấy danh sách lượt quay (pulls / list / records / pools) trong file JSON!");
        }

        const pities = [];
        const charPities = [];
        const weapPities = [];
        let w50 = 0, l50 = 0, w75 = 0, l75 = 0;
        let totalPulls = Number(parsed.total_pulls || 0);

        const hasPrecomputedPity = rawList.some((x) => Number(x && (x.pity || x.pity_count)) > 0);
        if (hasPrecomputedPity && rawList.every((x) => Number(x.rarity || x.rank || x.rank_type || 5) === 5)) {
            // Dạng gọn chỉ chứa các mốc nổ 5★ đã tính sẵn pity (như tools/real_gacha_schema_example.json)
            rawList.forEach((it) => {
                const bType = normalizeBannerKind(it.banner_type || it.pool_type || it.gacha_type || it.uigf_gacha_type || it.type);
                const pt = Math.max(1, Math.min(80, Number(it.pity || it.pity_count || 1)));
                pities.push(pt);
                if (bType === "weapon") weapPities.push(pt);
                else charPities.push(pt);
                const guar = Boolean(it.guaranteed || it.is_guaranteed);
                if (!guar && typeof it.won_rateup === "boolean") {
                    if (bType === "character") { if (it.won_rateup) w50 += 1; else l50 += 1; }
                    else if (bType === "weapon") { if (it.won_rateup) w75 += 1; else l75 += 1; }
                }
            });
            if (!totalPulls) totalPulls = pities.reduce((a, b) => a + b, 0);
        } else {
            // Dạng lịch sử đầy đủ mọi lượt quay (UIGF / Exilium Tracker / PC Log) -> tự tính pity & 50/50 theo thời gian!
            const sorted = rawList.slice().sort((a, b) => {
                const ta = String(a.time || a.timestamp || a.created_at || "");
                const tb = String(b.time || b.timestamp || b.created_at || "");
                if (ta !== tb) return ta.localeCompare(tb);
                return String(a.id || "").localeCompare(String(b.id || ""));
            });
            totalPulls = Math.max(totalPulls, sorted.length);
            const poolPity = { character: 0, weapon: 0, standard: 0 };
            const poolGuar = { character: false, weapon: false };
            sorted.forEach((it) => {
                const bType = normalizeBannerKind(it.banner_type || it.pool_type || it.gacha_type || it.uigf_gacha_type || it.type);
                const rar = Number(it.rarity || it.rank || it.rank_type || 3);
                poolPity[bType] = (poolPity[bType] || 0) + 1;
                if (rar >= 5) {
                    const pt = Number(it.pity || it.pity_count) > 0 ? Math.min(80, Number(it.pity || it.pity_count)) : Math.min(80, poolPity[bType]);
                    pities.push(pt);
                    if (bType === "weapon") weapPities.push(pt);
                    else charPities.push(pt);
                    poolPity[bType] = 0;

                    if (bType === "character" || bType === "weapon") {
                        const nm = String(it.name || it.item_name || "").toLowerCase().trim();
                        let won = null;
                        if (typeof it.won_rateup === "boolean") won = it.won_rateup;
                        else if (nm) {
                            const isStd = bType === "character" ? REAL_STD_DOLL_NAMES.has(nm) : REAL_STD_WEAP_NAMES.has(nm);
                            won = !isStd;
                        }
                        if (won !== null) {
                            if (poolGuar[bType]) {
                                poolGuar[bType] = false;
                            } else {
                                if (bType === "character") { if (won) w50 += 1; else { l50 += 1; poolGuar.character = true; } }
                                else { if (won) w75 += 1; else { l75 += 1; poolGuar.weapon = true; } }
                            }
                        }
                    }
                }
            });
        }

        const avgPity = pities.length ? (pities.reduce((a, b) => a + b, 0) / pities.length) : 0;
        const minPity = pities.length ? Math.min(...pities) : 0;
        const tot50 = w50 + l50;
        const tot75 = w75 + l75;
        return {
            source: String(source),
            uid: String(uid || ""),
            importedAt: nowTimestampShort(),
            totalPulls,
            star5Count: pities.length,
            avgPity,
            minPity,
            pities,
            charPities,
            weapPities,
            w50,
            tot50,
            pct50: tot50 ? Math.round((w50 / tot50) * 100) : null,
            w75,
            tot75,
            pct75: tot75 ? Math.round((w75 / tot75) * 100) : null,
        };
    }

    function buildSoftPityBuckets(pities) {
        const defs = [
            { label: "1–20", min: 1, max: 20, soft: false },
            { label: "21–57", min: 21, max: 57, soft: false },
            { label: "58–62", min: 58, max: 62, soft: true },
            { label: "63–67", min: 63, max: 67, soft: true },
            { label: "68–72", min: 68, max: 72, soft: true },
            { label: "73–76", min: 73, max: 76, soft: true },
            { label: "77–80", min: 77, max: 80, soft: true },
        ];
        return defs.map((d) => ({
            ...d,
            count: (pities || []).filter((p) => p >= d.min && p <= d.max).length,
        }));
    }

    // V3.9c: Hội Đồng 14 Nhân Vật Nhận Định Nhân Phẩm (bám sát Pity TB, Top %, Thắng 50/50)
    const CLASH_JUDGE_COUNCIL = [
        // --- Nhóm Top 10% / Nổ Vàng Rực (5 nhân vật) ---
        {
            id: "doll_florence", name: "Florence (PA-15)", tier: "gold", tierLabel: "✨ Nổ Vàng Rực",
            fallbackChibi: "assets/chibis/doll_florence.webp",
            say: (c) => `Hứ~ ông chú ăn gian tỷ lệ hả~💢 Pity TB có ${c.avgTxt} mà leo tận Top ${c.topTxt}%${c.p50Txt !== "—" ? `, thắng 50/50 tới ${c.p50Txt}` : ""}! Đưa tay đây em khám xem có giấu bùa Sunborn dưới gầm bàn không nào~`,
        },
        {
            id: "doll_sharkry", name: "Sharkry", tier: "gold", tierLabel: "✨ Nổ Vàng Rực",
            fallbackChibi: "assets/chibis/doll_sharkry.webp",
            say: (c) => `Woa!! Ánh sáng vàng chói hơn cả đèn sân khấu của em luôn nè Chỉ huy! Top ${c.topTxt}% với Pity TB ${c.avgTxt}${c.minPity ? ` (cú nổ sớm Pity ${c.minPity} đỉnh quá!)` : ""} — hôm nay cho em làm khách mời ăn mừng nha ★`,
        },
        {
            id: "doll_soppo", name: "Soppo (M4 SOPMOD II)", tier: "gold", tierLabel: "✨ Nổ Vàng Rực",
            fallbackChibi: "assets/chibis/doll_soppo.webp",
            say: (c) => `Hí hí!! Chỉ huy gom vàng như em gom linh kiện Sangvis vậy đó! Tổng ${c.star5} mốc 5★ ở Top ${c.topTxt}% (Pity TB ${c.avgTxt}) — cho em gắn thêm mấy huy hiệu vàng này lên RO Dinergate với nha!!`,
        },
        {
            id: "doll_faelynn", name: "Faelynn (G41)", tier: "gold", tierLabel: "✨ Nổ Vàng Rực",
            fallbackChibi: "assets/chibis/doll_faelynn.webp",
            say: (c) => `Homete! Homete đi Chỉ huy~! Top ${c.topTxt}% (Pity TB ${c.avgTxt}, thắng 50/50 ${c.p50Txt}) rực rỡ quá đi mất! Em ngoan ngoãn ngồi cạnh tiếp vận may vàng cho Chỉ huy nữa nhé!`,
        },
        {
            id: "gfl2_makiatto", name: "Makiatto (WA2000)", tier: "gold", tierLabel: "✨ Nổ Vàng Rực",
            fallbackChibi: "assets/chibis/gfl2_makiatto.webp",
            say: (c) => `H-hừm! Cũng chỉ là ăn may thôi, đồ ngốc! Đừng tưởng đạt Top ${c.topTxt}% với Pity TB ${c.avgTxt} thì tôi sẽ khen anh... Mà thôi, pha cho anh ly trà nóng ăn mừng vậy, cầm lấy nhanh lên!`,
        },
        // --- Nhóm Bình Thường / Cân Bằng (5 nhân vật) ---
        {
            id: "gfl2_leva", name: "Leva (UMP45)", tier: "balanced", tierLabel: "⚖️ Cân Bằng Chiến Thuật",
            fallbackChibi: "assets/chibis/gfl2_leva.webp",
            say: (c) => `Tính toán sơ bộ hiệu suất nắp chai & Collapse Piece: Pity TB ${c.avgTxt}, Top ${c.topTxt}%, 50/50 đạt ${c.p50Txt}. Không quá lỗ cũng chẳng dư giả — nhớ chừa ngân sách trả phí hoa hồng cho Đội 404 đấy nhé, Chỉ huy~`,
        },
        {
            id: "speaker_persica", name: "Persica (16Lab)", tier: "balanced", tierLabel: "⚖️ Cân Bằng Chiến Thuật",
            fallbackChibi: "assets/chibis/speaker_persica.webp", animIdle: "assets/chibi_anim/gfl1/speaker_persica_idle.webp",
            say: (c) => `*Ngụm cà phê đen 7 viên đường*... Theo phân phối xác suất chuẩn Soft Pity 58–80 thì Pity TB ${c.avgTxt} và Top ${c.topTxt}% nằm gọn trong sai số kỳ vọng. ${c.p75Txt !== "—" ? `Tỷ lệ vũ khí 75/25 đạt ${c.p75Txt} khá ổn định đấy.` : "Nghỉ chút rồi quay tiếp nhé."}`,
        },
        {
            id: "gfl2_klukai", name: "Klukai (HK416)", tier: "balanced", tierLabel: "⚖️ Cân Bằng Chiến Thuật",
            fallbackChibi: "assets/chibis/gfl2_klukai.webp",
            say: (c) => `Top ${c.topTxt}% với Pity TB ${c.avgTxt} à? Tạm chấp nhận được. Nhưng nhớ kỹ: tôi là tất cả những gì ngài cần — đừng có đốt Collapse Piece lung tung vào mấy banner thừa thãi khi đã có tôi dẫn đội.`,
        },
        {
            id: "gfl2_groza", name: "Groza (OTs-14)", tier: "balanced", tierLabel: "⚖️ Cân Bằng Chiến Thuật",
            fallbackChibi: "assets/chibis/gfl2_groza.webp",
            say: (c) => `Báo cáo hậu cần chiến xa Elmo: ${c.star5} mốc 5★ (Pity TB ${c.avgTxt} · Top ${c.topTxt}% · 50/50 ${c.p50Txt}). Tốc độ tích lũy rất vững vàng — cứ giữ kỷ luật phân bổ vé như thế này nhé, Chỉ huy.`,
        },
        {
            id: "gfl2_ots14s", name: "OTs-14s (Destined Love)", tier: "balanced", tierLabel: "⚖️ Cân Bằng Chiến Thuật",
            fallbackChibi: "assets/chibi_gfl1/ots14s_destined_love.webp", animIdle: "assets/chibi_anim/gfl1/ots14s_destined_love_idle.webp",
            say: (c) => `Ánh đèn dạ hội phản chiếu lên bảng số liệu của ngài thật điềm tĩnh: Top ${c.topTxt}%, Pity TB ${c.avgTxt}. Dù vận may nghiêng về phía nào, lời hẹn ước này vẫn luôn sát cánh cùng ngài trên boong tàu Elmo.`,
        },
        // --- Nhóm Đen / Lệch Rate Liên Hoàn (4 nhân vật) ---
        {
            id: "gfl2_springfield", name: "Springfield", tier: "cursed", tierLabel: "☕ An Ủi & Hồi Phục",
            fallbackChibi: "assets/chibis/gfl2_springfield.webp",
            say: (c) => `Ngoan nào cục cưng của chị~ Pity TB ${c.avgTxt} (Top ${c.topTxt}%, 50/50 ${c.p50Txt}) có hơi vất vả thật đấy... Ngồi xuống góc quán Café Zucchero uống tách trà đen ấm rồi chị cầu may cho đợt banner sau nhé.`,
        },
        {
            id: "doll_helen", name: "Helen (DP-12)", tier: "cursed", tierLabel: "☕ An Ủi & Hồi Phục",
            fallbackChibi: "assets/chibis/doll_helen.webp",
            say: (c) => `Đừng tự trách bản thân khi thấy Top ${c.topTxt}% hay Pity TB ${c.avgTxt} nữa nhé Chỉ huy. Lệch rate rồi cũng sẽ tích thành bảo hiểm chắc chắn — cứ tựa vào vai em nghỉ một lát trước khi tiếp tục.`,
        },
        {
            id: "doll_colphne", name: "Colphne", tier: "cursed", tierLabel: "☕ An Ủi & Hồi Phục",
            fallbackChibi: "assets/chibis/doll_colphne.webp",
            say: (c) => `Báo động y tế khẩn cấp!! Chỉ huy dính Pity TB ${c.avgTxt} (Top ${c.topTxt}% · 50/50 ${c.p50Txt}) khiến ví tiền tụt huyết áp rồi kìa! Nằm im để em tiêm ngay một mũi cấp cứu nhân phẩm 50cc nha~!`,
        },
        {
            id: "doll_voymastina", name: "Voymastina (AK-15)", tier: "cursed", tierLabel: "☕ An Ủi & Hồi Phục",
            fallbackChibi: "assets/chibis/doll_voymastina.webp",
            say: (c) => `Pity TB ${c.avgTxt}, Top ${c.topTxt}% — xác suất khắc nghiệt chỉ là bài rèn luyện tinh thần. Đứng dậy, vào Phòng Huấn Luyện tập thêm ba hiệp nữa rồi quay lại đòi đủ nợ bảo hiểm.`,
        },
    ];

    function resolveClashJudgeVisual(judge) {
        const d = dollById[judge.id] || null;
        const animOn = !window.__elmoChibiAnim || typeof window.__elmoChibiAnim.isActive !== "function" || window.__elmoChibiAnim.isActive();
        if (judge.animIdle && animOn) return judge.animIdle;
        if (d) {
            if (animOn && d.chibi_anim_idle) return d.chibi_anim_idle;
            if (d.chibi_url) return d.chibi_url;
        }
        return judge.fallbackChibi || "assets/chibis/gfl2_leva.webp";
    }

    function pickClashRoast(realSt, webSt, realTop, webTop) {
        const hasReal = Boolean(realSt && realSt.star5Count);
        const hasWeb = Boolean(webSt && webSt.star5Count);
        const primary = hasReal ? realSt : webSt;
        const primaryTop = hasReal ? realTop : webTop;

        if (!hasReal && !hasWeb) {
            const j0 = CLASH_JUDGE_COUNCIL[5]; // Leva
            return {
                judgeIdx: 5,
                totalJudges: CLASH_JUDGE_COUNCIL.length,
                speaker: j0.name,
                tierLabel: "⚔️ Sẵn Sàng So Găng",
                chibi: resolveClashJudgeVisual(j0),
                quote: "Chưa có dữ liệu 5★ nào kìa, Chỉ huy~ Chọn 1 trong 5 Kịch Bản Roll Mẫu ở bên dưới rồi bấm 'Nạp mẫu', hoặc quay thử vài nháy bản Web để Hội đồng 14 nhân vật vào phán nhân phẩm ngay!",
            };
        }

        let autoTier = "balanced";
        const pTop = primaryTop !== null ? primaryTop : 50;
        const pAvg = primary && primary.avgPity ? primary.avgPity : 53;
        const p50 = (primary && primary.tot50 >= 2 && primary.pct50 !== null) ? primary.pct50 : null;
        if (pTop <= 18 || pAvg <= 38 || (primary && primary.minPity && primary.minPity <= 5 && pTop <= 25)) {
            autoTier = "gold";
        } else if (pTop >= 65 || pAvg >= 62 || (p50 !== null && p50 <= 30)) {
            autoTier = "cursed";
        }

        let judgeIdx = activeClashJudgeOverrideIdx;
        if (judgeIdx < 0 || judgeIdx >= CLASH_JUDGE_COUNCIL.length) {
            const poolIdxs = CLASH_JUDGE_COUNCIL
                .map((j, i) => (j.tier === autoTier ? i : -1))
                .filter((i) => i >= 0);
            const seed = Math.abs(Math.round((primary.totalPulls || 0) + (primary.star5Count || 0) * 7 + pTop));
            judgeIdx = poolIdxs.length ? poolIdxs[seed % poolIdxs.length] : 5;
        }
        const judge = CLASH_JUDGE_COUNCIL[judgeIdx];
        const ctx = {
            avgTxt: primary && primary.avgPity ? primary.avgPity.toFixed(1) : "—",
            topTxt: primaryTop !== null ? String(primaryTop) : "50",
            p50Txt: (primary && primary.tot50) ? `${primary.pct50}% (${primary.w50}/${primary.tot50})` : "—",
            p75Txt: (primary && primary.tot75) ? `${primary.pct75}% (${primary.w75}/${primary.tot75})` : "—",
            minPity: primary && primary.minPity ? primary.minPity : 0,
            star5: primary ? primary.star5Count : 0,
            totalPulls: primary ? primary.totalPulls : 0,
        };
        let extraCompare = "";
        if (hasReal && hasWeb && realTop !== null && webTop !== null) {
            const diff = realTop - webTop;
            if (diff >= 18) extraCompare = ` (Cẩn thận: bản Web Top ${webTop}% đang hút hết vía của Game Thật Top ${realTop}% đấy!)`;
            else if (diff <= -18) extraCompare = ` (Khôn đấy — để dành toàn bộ vía đỏ cho Game Thật Top ${realTop}% so với Web Top ${webTop}%!)`;
        }
        return {
            judgeIdx,
            totalJudges: CLASH_JUDGE_COUNCIL.length,
            speaker: judge.name,
            tierLabel: judge.tierLabel,
            chibi: resolveClashJudgeVisual(judge),
            quote: judge.say(ctx) + extraCompare,
        };
    }

    function renderClashTab() {
        const host = document.getElementById("historyClashPane");
        if (!host) return;
        const webSt = computeLuckAnalytics();
        const webTop = computeGfl2LuckPercentile(webSt.pities, webSt.w50, webSt.tot50, webSt.w75, webSt.tot75);
        const realSt = realGachaData;
        const realTop = realSt ? computeGfl2LuckPercentile(realSt.pities, realSt.w50, realSt.tot50, realSt.w75, realSt.tot75) : null;
        const roast = pickClashRoast(realSt, webSt, realTop, webTop);

        const realB = buildSoftPityBuckets(realSt ? realSt.pities : []);
        const webB = buildSoftPityBuckets(webSt.pities || []);
        const maxBar = Math.max(1, ...realB.map((b) => b.count), ...webB.map((b) => b.count));

        const fmt50 = (s) => (s && s.tot50) ? `${s.pct50}% (${s.w50}/${s.tot50})` : "—";
        const fmt75 = (s) => (s && s.tot75) ? `${s.pct75}% (${s.w75}/${s.tot75})` : "—";
        const realWinAvg = Boolean(realSt && realSt.avgPity > 0 && webSt.avgPity > 0 && realSt.avgPity < webSt.avgPity);
        const webWinAvg = Boolean(realSt && realSt.avgPity > 0 && webSt.avgPity > 0 && webSt.avgPity < realSt.avgPity);
        const realWin50 = Boolean(realSt && realSt.pct50 !== null && webSt.pct50 !== null && realSt.pct50 > webSt.pct50);
        const webWin50 = Boolean(realSt && realSt.pct50 !== null && webSt.pct50 !== null && webSt.pct50 > realSt.pct50);
        const realWin75 = Boolean(realSt && realSt.pct75 !== null && webSt.pct75 !== null && realSt.pct75 > webSt.pct75);
        const webWin75 = Boolean(realSt && realSt.pct75 !== null && webSt.pct75 !== null && webSt.pct75 > realSt.pct75);
        const realWinMin = Boolean(realSt && realSt.minPity > 0 && webSt.minPity > 0 && realSt.minPity < webSt.minPity);
        const webWinMin = Boolean(realSt && realSt.minPity > 0 && webSt.minPity > 0 && webSt.minPity < realSt.minPity);
        const realWinTop = Boolean(realTop !== null && webTop !== null && realTop < webTop);
        const webWinTop = Boolean(realTop !== null && webTop !== null && webTop < realTop);

        const barsHtml = realB.map((rb, idx) => {
            const wb = webB[idx];
            const rh = Math.round((rb.count / maxBar) * 100);
            const wh = Math.round((wb.count / maxBar) * 100);
            return `
                <div class="clash-bar-group">
                    <div class="clash-bar-pair">
                        <div class="clash-bar real" style="height:${Math.max(rb.count ? 8 : 2, rh)}%;" title="Game Thật (${rb.label}): ${rb.count}× 5★">
                            ${rb.count ? `<span class="clash-bar-num">${rb.count}</span>` : ""}
                        </div>
                        <div class="clash-bar web" style="height:${Math.max(wb.count ? 8 : 2, wh)}%;" title="Web (${wb.label}): ${wb.count}× 5★">
                            ${wb.count ? `<span class="clash-bar-num">${wb.count}</span>` : ""}
                        </div>
                    </div>
                    <span class="clash-bar-lbl ${rb.soft ? "soft" : ""}">${rb.label}</span>
                </div>
            `;
        }).join("");

        host.innerHTML = `
            <div class="clash-roast-card">
                <div class="clash-roast-ava"><img src="${esc(roast.chibi)}" alt="${esc(roast.speaker)}" decoding="async"></div>
                <div style="display:flex; flex-direction:column; gap:5px; min-width:0; flex:1;">
                    <div class="clash-roast-head">
                        <span style="font-family:var(--font-mono); font-size:10.5px; font-weight:700; color:#fbbf24;">💬 ${esc(roast.speaker)} · ${esc(roast.tierLabel || "NHẬN ĐỊNH NHÂN PHẨM")}</span>
                        <button type="button" class="clash-judge-reroll-btn" id="clashRerollJudgeBtn" title="Đổi sang nhân vật khác trong Hội đồng 14 nhân vật phán nhân phẩm">🎲 Đổi người phán (${roast.judgeIdx + 1}/${roast.totalJudges})</button>
                    </div>
                    <div style="font-size:13px; color:#f1f5f9; line-height:1.5;">"${esc(roast.quote)}"</div>
                </div>
            </div>

            <div class="clash-vs-grid">
                <div class="clash-col-card real-side">
                    <div class="clash-col-head">
                        <strong style="color:#fde68a; font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15px;">🎮 GAME THẬT (GFL2)</strong>
                        <span style="font-family:var(--font-mono); font-size:10px; color:#94a3b8;">${realSt ? esc(realSt.source) : "Chưa Import"}</span>
                    </div>
                    <div class="clash-stat-row"><span>Tổng lượt quay / 5★</span><span class="clash-stat-val">${realSt ? `${realSt.totalPulls} · ${realSt.star5Count}★` : "—"}</span></div>
                    <div class="clash-stat-row ${realWinAvg ? "win" : ""}"><span>Pity 5★ trung bình</span><span class="clash-stat-val">${realSt && realSt.avgPity ? realSt.avgPity.toFixed(1) : "—"}</span></div>
                    <div class="clash-stat-row ${realWin50 ? "win" : ""}"><span>Thắng 50/50 (Nhân vật)</span><span class="clash-stat-val">${fmt50(realSt)}</span></div>
                    <div class="clash-stat-row ${realWin75 ? "win" : ""}"><span>Thắng 75/25 (Vũ khí)</span><span class="clash-stat-val">${fmt75(realSt)}</span></div>
                    <div class="clash-stat-row ${realWinMin ? "win" : ""}"><span>Kỷ lục nổ sớm nhất</span><span class="clash-stat-val">${realSt && realSt.minPity ? `Pity ${realSt.minPity}` : "—"}</span></div>
                    <div class="clash-stat-row ${realWinTop ? "win" : ""}"><span>Xếp hạng Luck (Curve GFL2)</span><span class="clash-stat-val">${realTop !== null ? `Top ${realTop}%` : "—"}</span></div>
                </div>

                <div class="clash-col-card web-side">
                    <div class="clash-col-head">
                        <strong style="color:#7dd3fc; font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15px;">🌐 WEB ELMO ARMORY</strong>
                        <span style="font-family:var(--font-mono); font-size:10px; color:#94a3b8;">Sổ 5★ vĩnh viễn · ${MAX_HISTORY_LEN} lượt</span>
                    </div>
                    <div class="clash-stat-row"><span>Tổng lượt quay / 5★</span><span class="clash-stat-val">${webSt.totalPulls} · ${webSt.star5Count}★</span></div>
                    <div class="clash-stat-row ${webWinAvg ? "win" : ""}"><span>Pity 5★ trung bình</span><span class="clash-stat-val">${webSt.avgPity ? webSt.avgPity.toFixed(1) : "—"}</span></div>
                    <div class="clash-stat-row ${webWin50 ? "win" : ""}"><span>Thắng 50/50 (Nhân vật)</span><span class="clash-stat-val">${fmt50(webSt)}</span></div>
                    <div class="clash-stat-row ${webWin75 ? "win" : ""}"><span>Thắng 75/25 (Vũ khí)</span><span class="clash-stat-val">${fmt75(webSt)}</span></div>
                    <div class="clash-stat-row ${webWinMin ? "win" : ""}"><span>Kỷ lục nổ sớm nhất</span><span class="clash-stat-val">${webSt.minPity ? `Pity ${webSt.minPity}` : "—"}</span></div>
                    <div class="clash-stat-row ${webWinTop ? "win" : ""}"><span>Xếp hạng Luck (Curve GFL2)</span><span class="clash-stat-val">${webTop !== null ? `Top ${webTop}%` : "—"}</span></div>
                </div>
            </div>

            <div class="clash-chart-box">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <span style="font-family:var(--font-mono); font-size:11px; font-weight:700; color:#fde68a;">📊 PHÂN BỐ NỔ 5★ &amp; VÙNG SOFT PITY (NHÁY 58–80)</span>
                    <span style="font-family:var(--font-mono); font-size:10.5px; color:#94a3b8;">
                        <span style="color:#fbbf24;">■</span> Game Thật &nbsp; <span style="color:#38bdf8;">■</span> Web Elmo
                    </span>
                </div>
                <div class="clash-bars-grid">${barsHtml}</div>
            </div>

            <div class="clash-ssr-box">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <span style="font-family:var(--font-mono); font-size:11px; font-weight:700; color:#fde68a;">⭐ NHẬT KÝ NỔ 5★ VĨNH VIỄN — WEB (${webSt.ssrList.length} MỐC · KHÔNG BAO GIỜ XÓA)</span>
                    <span style="font-family:var(--font-mono); font-size:10.5px; color:#94a3b8;">${webSt.avgPity ? `Pity TB: ${webSt.avgPity.toFixed(1)}` : "Chưa có 5★"}${webSt.minPity ? ` · Sớm nhất: Pity ${webSt.minPity}` : ""}</span>
                </div>
                ${webSt.ssrList.length ? `
                    <div class="clash-ssr-list" id="clashWebSsrList">
                        ${webSt.ssrList.slice(0, 100).map((s) => {
                            const p = Number(s.pityAt || 0);
                            const pCls = p > 0 && p <= 20 ? "early" : (p >= 58 ? "late" : "");
                            const out = String(s.outcome || "5★");
                            const oCls = /Thắng/i.test(out) ? "win" : (/Lệch/i.test(out) || s.offRate ? "lose" : (/Bảo hiểm/i.test(out) ? "guar" : ""));
                            const icon = s.kind === "weapon" ? "🔫" : "👤";
                            return `<span class="clash-ssr-chip ${s.offRate ? "off" : ""}" title="${esc(`${s.ts} · ${s.banner} · ${s.note || out}`)}"><span class="clash-ssr-name">${icon} ${esc(s.name)}</span>${p > 0 ? `<span class="clash-ssr-pity ${pCls}">Pity ${p}</span>` : ""}<span class="clash-ssr-out ${oCls}">${esc(out)}</span></span>`;
                        }).join("")}
                    </div>
                    ${webSt.ssrList.length > 100 ? `<div style="display:flex; justify-content:center;"><button type="button" class="g-mini-btn" id="clashShowAllSsrBtn" style="border-color:rgba(251,191,36,0.5); color:#fde68a;">Xem toàn bộ ${webSt.ssrList.length} mốc 5★ (+${webSt.ssrList.length - 100})</button></div>` : ""}
                ` : `<div style="font-size:12px; color:#94a3b8;">Chưa ghi nhận mốc nổ 5★ nào trên Web — mọi lần nổ 5★ sẽ được lưu vĩnh viễn tại đây!</div>`}
            </div>

            <div class="clash-import-box" id="clashDropZone">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <div class="clash-submode-tabs" role="tablist" aria-label="Chọn cách nhập lịch sử Gacha Game Thật">
                        <button type="button" class="clash-submode-btn ${activeClashInputMode === "json" ? "active" : ""}" data-clash-inmode="json">📥 Import JSON (PC / VN)</button>
                        <button type="button" class="clash-submode-btn ${activeClashInputMode === "manual" ? "active" : ""}" data-clash-inmode="manual">✍️ Nhập Nhanh Thủ Công</button>
                    </div>
                    <div style="display:inline-flex; gap:6px; flex-wrap:wrap; align-items:center;">
                        <select id="clashSampleSelect" class="clash-sample-select" aria-label="Chọn 1 trong 5 kịch bản Roll mẫu">
                            ${Object.keys(CLASH_SAMPLE_SCENARIOS).map((k) => `<option value="${k}" ${k === activeClashSampleId ? "selected" : ""}>${esc(CLASH_SAMPLE_SCENARIOS[k].label)}</option>`).join("")}
                        </select>
                        <button type="button" class="g-mini-btn" id="clashLoadSampleBtn" style="border-color:#fbbf24; background:rgba(251,191,36,0.16); color:#fef08a; font-weight:700;">🧪 Nạp mẫu</button>
                        ${realSt ? `<button type="button" class="g-mini-btn" id="clashClearRealBtn" style="border-color:rgba(244,63,94,0.5); color:#fda4af;">🗑 Xóa Game Thật</button>` : ""}
                    </div>
                </div>

                <div id="clashJsonPane" style="display:${activeClashInputMode === "json" ? "flex" : "none"}; flex-direction:column; gap:9px;">
                    <div class="clash-guide-steps" style="font-size:11.5px; color:#cbd5e1; background:rgba(7,12,22,0.72); border:1px solid rgba(56,189,248,0.28); border-radius:8px; padding:8px 11px; line-height:1.6;">
                        <div style="font-family:var(--font-mono); font-size:10.5px; color:#7dd3fc; font-weight:700; margin-bottom:3px;"><img class="ui-icon-img sm" src="assets/icons/ui/book.webp" alt="" aria-hidden="true"> HƯỚNG DẪN XUẤT &amp; NHẬP LỊCH SỬ GFL2 (BẢN VN / HAOPLAY / DARKWINTER):</div>
                        <div><strong>Cách 1 (1-Click PC):</strong> Chạy <code>tools/Xuat_Gacha_GFL2_VN.bat</code> (Read-Only, tự nhận diện máy chủ Bản VN / Haoplay / Darkwinter, không đọc mật khẩu) để tạo <code>my_gfl2_pulls.json</code> rồi kéo-thả vào đây.</div>
                        <div><strong>Cách 2 (Tracker):</strong> Hỗ trợ trực tiếp file <code>.json</code> từ <strong>Exilium Tracker</strong>, <strong>UIGF (v2–v4)</strong> hoặc dán JSON vào ô bên dưới.</div>
                        <div><strong>Cách 3 (Mobile / Không chạy script):</strong> Chuyển sang tab <strong>✍️ Nhập Nhanh Thủ Công</strong> ở ngay phía trên!</div>
                    </div>
                    <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                        <label class="g-mini-btn" style="cursor:pointer; border-color:#38bdf8; color:#e0f2fe;">
                            📂 Chọn File .json
                            <input type="file" id="clashFileInput" accept=".json,application/json" style="display:none;">
                        </label>
                        <span style="font-family:var(--font-mono); font-size:10.5px; color:#94a3b8;">Hoặc kéo-thả trực tiếp tệp <code>my_gfl2_pulls.json</code> vào khung này</span>
                    </div>
                    <textarea id="clashJsonTextarea" class="clash-textarea" placeholder='Dán JSON từ tools/Xuat_Gacha_GFL2_VN.bat, Exilium Tracker, UIGF hoặc tools/real_gacha_schema_example.json vào đây...'></textarea>
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="g-mini-btn" id="clashOpenPlannerShortcut" style="border-color:rgba(251,191,36,0.5); color:#fde68a;">🧮 Mở Pull Planner (10.000 kịch bản)</button>
                        <button type="button" class="g-btn accent" id="clashParseBtn">⚔️ Import &amp; So Găng Ngay</button>
                    </div>
                </div>

                <div id="clashManualPane" style="display:${activeClashInputMode === "manual" ? "flex" : "none"}; flex-direction:column; gap:10px;">
                    <div style="font-size:11.5px; color:#fde68a; background:rgba(42,26,10,0.48); border:1px solid rgba(251,191,36,0.34); border-radius:8px; padding:8px 11px; line-height:1.55;">
                        ✍️ <strong>Chế độ Nhập Nhanh Thủ Công (GFL2 Bản Việt Nam / Mobile):</strong> Không cần chạy script PC! Chỉ cần nhập Tổng lượt quay, danh sách số nháy nổ từng 5★ và số lần thắng/thua 50/50 để so găng 2 cột &amp; vẽ biểu đồ Soft Pity (58–80) ngay lập tức.
                    </div>
                    <div class="clash-manual-grid">
                        <div class="clash-manual-field">
                            <label for="clashManTotal">Tổng lượt quay (để trống = tự cộng theo pity)</label>
                            <input type="number" id="clashManTotal" class="clash-manual-input" min="1" max="50000" placeholder="VD: 250" value="${realSt && realSt.totalPulls ? esc(String(realSt.totalPulls)) : ""}">
                        </div>
                        <div class="clash-manual-field">
                            <label for="clashManServer">Nhãn máy chủ (tùy chọn)</label>
                            <input type="text" id="clashManServer" class="clash-manual-input" placeholder="GFL2 Bản Việt Nam" value="${esc((realSt && realSt.manualServer) || "GFL2 Bản Việt Nam (Nhập tay)")}">
                        </div>
                        <div class="clash-manual-field full">
                            <label for="clashManPities">Chuỗi số nháy nổ từng 5★ (cách nhau bằng dấu phẩy, mỗi số 1–80)</label>
                            <input type="text" id="clashManPities" class="clash-manual-input" placeholder="VD: 72, 64, 18, 75" value="${realSt && Array.isArray(realSt.pities) && realSt.pities.length ? esc(realSt.pities.join(", ")) : ""}">
                        </div>
                        <div class="clash-manual-field">
                            <label for="clashManWin50">Số lần THẮNG 50/50 (Nhân vật)</label>
                            <input type="number" id="clashManWin50" class="clash-manual-input" min="0" max="999" placeholder="VD: 3" value="${realSt ? esc(String(realSt.w50 || 0)) : "0"}">
                        </div>
                        <div class="clash-manual-field">
                            <label for="clashManLose50">Số lần THUA / Lệch 50/50 (Nhân vật)</label>
                            <input type="number" id="clashManLose50" class="clash-manual-input" min="0" max="999" placeholder="VD: 1" value="${realSt ? esc(String(Math.max(0, (realSt.tot50 || 0) - (realSt.w50 || 0)))) : "0"}">
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="g-mini-btn" id="clashOpenPlannerShortcut2" style="border-color:rgba(251,191,36,0.5); color:#fde68a;">🧮 Mở Pull Planner</button>
                        <button type="button" class="g-btn accent" id="clashManualApplyBtn">⚔️ Áp Dụng &amp; So Găng Ngay</button>
                    </div>
                </div>
            </div>
        `;

        const dropZone = document.getElementById("clashDropZone");
        const clashShowAllSsrBtn = document.getElementById("clashShowAllSsrBtn");
        if (clashShowAllSsrBtn) {
            clashShowAllSsrBtn.addEventListener("click", () => {
                const listEl = document.getElementById("clashWebSsrList");
                if (listEl) {
                    listEl.innerHTML = webSt.ssrList.map((s) => {
                        const p = Number(s.pityAt || 0);
                        const pCls = p > 0 && p <= 20 ? "early" : (p >= 58 ? "late" : "");
                        const out = String(s.outcome || "5★");
                        const oCls = /Thắng/i.test(out) ? "win" : (/Lệch/i.test(out) || s.offRate ? "lose" : (/Bảo hiểm/i.test(out) ? "guar" : ""));
                        const icon = s.kind === "weapon" ? "🔫" : "👤";
                        return `<span class="clash-ssr-chip ${s.offRate ? "off" : ""}" title="${esc(`${s.ts} · ${s.banner} · ${s.note || out}`)}"><span class="clash-ssr-name">${icon} ${esc(s.name)}</span>${p > 0 ? `<span class="clash-ssr-pity ${pCls}">Pity ${p}</span>` : ""}<span class="clash-ssr-out ${oCls}">${esc(out)}</span></span>`;
                    }).join("");
                }
                clashShowAllSsrBtn.remove();
            });
        }
        const fileIn = document.getElementById("clashFileInput");
        const txtArea = document.getElementById("clashJsonTextarea");
        const parseBtn = document.getElementById("clashParseBtn");
        const sampleSel = document.getElementById("clashSampleSelect");
        const sampleBtn = document.getElementById("clashLoadSampleBtn");
        const rerollJudgeBtn = document.getElementById("clashRerollJudgeBtn");
        const clearBtn = document.getElementById("clashClearRealBtn");
        if (rerollJudgeBtn) {
            rerollJudgeBtn.addEventListener("click", () => {
                const cur = roast.judgeIdx;
                activeClashJudgeOverrideIdx = (cur + 1) % CLASH_JUDGE_COUNCIL.length;
                playUiSfx("chibi_select");
                renderClashTab();
            });
        }
        if (sampleSel) {
            sampleSel.addEventListener("change", () => {
                activeClashSampleId = sampleSel.value || "f2p_std";
            });
        }
        const plannerShort = document.getElementById("clashOpenPlannerShortcut");
        const plannerShort2 = document.getElementById("clashOpenPlannerShortcut2");
        const manualApplyBtn = document.getElementById("clashManualApplyBtn");

        host.querySelectorAll("[data-clash-inmode]").forEach((btn) => {
            btn.addEventListener("click", () => {
                activeClashInputMode = btn.dataset.clashInmode === "manual" ? "manual" : "json";
                renderClashTab();
            });
        });

        const doImportText = (rawStr) => {
            try {
                const parsed = parseRealGachaJson(rawStr);
                saveRealGachaData(parsed);
                renderClashTab();
                playSfx("gfl2");
                if (window.__elmoAch) window.__elmoAch.record("clash_import", parsed.totalPulls);
                notify(`⚔️ Đã nạp dữ liệu Game Thật (${parsed.totalPulls} lượt · ${parsed.star5Count}× 5★ · Pity TB ${parsed.avgPity.toFixed(1)})!`);
            } catch (err) {
                notify(`⚠️ Lỗi Import JSON: ${err && err.message ? err.message : "Định dạng không hợp lệ!"}`);
            }
        };

        if (manualApplyBtn) {
            manualApplyBtn.addEventListener("click", () => {
                const rawPities = String(document.getElementById("clashManPities")?.value || "");
                const pities = rawPities
                    .split(/[\s,;|/]+/)
                    .map((x) => parseInt(x.trim(), 10))
                    .filter((n) => !Number.isNaN(n) && n >= 1 && n <= 80);
                if (!pities.length) {
                    notify("⚠️ Hãy nhập ít nhất 1 số nháy nổ 5★ hợp lệ (1–80), ví dụ: 72, 64, 18, 75!");
                    return;
                }
                const sumPity = pities.reduce((a, b) => a + b, 0);
                const rawTotal = parseInt(String(document.getElementById("clashManTotal")?.value || "0"), 10) || 0;
                const totalPulls = Math.max(sumPity, rawTotal);
                const w50 = Math.max(0, parseInt(String(document.getElementById("clashManWin50")?.value || "0"), 10) || 0);
                const l50 = Math.max(0, parseInt(String(document.getElementById("clashManLose50")?.value || "0"), 10) || 0);
                const tot50 = w50 + l50;
                const srv = String(document.getElementById("clashManServer")?.value || "GFL2 Bản Việt Nam (Nhập tay)").trim() || "GFL2 Bản Việt Nam (Nhập tay)";
                const avgPity = sumPity / pities.length;
                const minPity = Math.min(...pities);
                const manualObj = {
                    source: srv,
                    manualServer: srv,
                    uid: "MANUAL",
                    importedAt: nowTimestampShort(),
                    totalPulls,
                    star5Count: pities.length,
                    avgPity,
                    minPity,
                    pities,
                    charPities: pities.slice(),
                    weapPities: [],
                    w50,
                    tot50,
                    pct50: tot50 ? Math.round((w50 / tot50) * 100) : null,
                    w75: 0,
                    tot75: 0,
                    pct75: null,
                };
                saveRealGachaData(manualObj);
                renderClashTab();
                playSfx("gfl2");
                if (window.__elmoAch) window.__elmoAch.record("clash_import", manualObj.totalPulls);
                notify(`✍️ Đã nhập thủ công ${manualObj.totalPulls} lượt (${manualObj.star5Count}× 5★ · Pity TB ${manualObj.avgPity.toFixed(1)}) — Bảng Đọ Nhân Phẩm đã cập nhật!`);
            });
        }

        if (parseBtn && txtArea) {
            parseBtn.addEventListener("click", () => doImportText(txtArea.value));
        }
        if (sampleBtn) {
            sampleBtn.addEventListener("click", () => {
                const selKey = (sampleSel && sampleSel.value) ? sampleSel.value : activeClashSampleId;
                activeClashSampleId = selKey in CLASH_SAMPLE_SCENARIOS ? selKey : "f2p_std";
                activeClashJudgeOverrideIdx = -1;
                doImportText(JSON.stringify(CLASH_SAMPLE_SCENARIOS[activeClashSampleId].data));
            });
        }
        if (clearBtn) {
            clearBtn.addEventListener("click", () => {
                saveRealGachaData(null);
                renderClashTab();
                notify("🗑 Đã xóa dữ liệu Gacha Game Thật (lịch sử bản Web vẫn giữ nguyên 100%).");
            });
        }
        [plannerShort, plannerShort2].forEach((pb) => {
            if (!pb) return;
            pb.addEventListener("click", () => {
                historyModal.classList.remove("open");
                openPullPlannerModal();
            });
        });
        if (fileIn) {
            fileIn.addEventListener("change", () => {
                const f = fileIn.files && fileIn.files[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => doImportText(String(reader.result || ""));
                reader.readAsText(f);
            });
        }
        if (dropZone) {
            dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("drag-over"); });
            dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
            dropZone.addEventListener("drop", (e) => {
                e.preventDefault();
                dropZone.classList.remove("drag-over");
                const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => doImportText(String(reader.result || ""));
                reader.readAsText(f);
            });
        }
    }

    // === MỤC 2.12B: MÁY TÍNH TÍCH VÉ GFL2 — MONTE CARLO 10.000 KỊCH BẢN (PULL PLANNER) ===
    const PP_CHAR_PROBS = new Float64Array(80);
    for (let i = 0; i < 80; i++) PP_CHAR_PROBS[i] = getChar5Rate(i) / 100.0;
    const PP_WEAP_PROBS = new Float64Array(70);
    for (let i = 0; i < 70; i++) PP_WEAP_PROBS[i] = getWeapon5Rate(i) / 100.0;

    function runPullPlannerMonteCarlo(cfg) {
        const TRIALS = 10000;
        const cp = Math.max(0, Math.floor(Number(cfg.collapsePieces) || 0));
        const tix = Math.max(0, Math.floor(Number(cfg.tickets) || 0));
        const budget = tix + Math.floor(cp / 150);
        const initCharPity = Math.max(0, Math.min(79, Math.floor(Number(cfg.charPity) || 0)));
        const initWeapPity = Math.max(0, Math.min(69, Math.floor(Number(cfg.weapPity) || 0)));
        const initCharGuar = Boolean(cfg.charGuar);
        const initWeapGuar = Boolean(cfg.weapGuar);
        const charGoal = Math.max(0, Math.min(7, Math.floor(Number(cfg.charGoal) || 0)));
        const weapGoal = Math.max(0, Math.min(6, Math.floor(Number(cfg.weapGoal) || 0)));

        if (charGoal === 0 && weapGoal === 0) {
            return { budget, cpTickets: Math.floor(cp / 150), empty: true };
        }

        const results = new Int32Array(TRIALS);
        let hitsWithinBudget = 0;
        let sumPulls = 0;

        for (let t = 0; t < TRIALS; t++) {
            let spent = 0;
            // 1. Mô phỏng Nhân vật (0.6% base, soft 58, hard 80, 50/50)
            if (charGoal > 0) {
                let got = 0;
                let pity = initCharPity;
                let guar = initCharGuar;
                while (got < charGoal) {
                    spent += 1;
                    const pRate = PP_CHAR_PROBS[pity < 80 ? pity : 79];
                    if (Math.random() < pRate) {
                        pity = 0;
                        if (guar || Math.random() < 0.5) {
                            got += 1;
                            guar = false;
                        } else {
                            guar = true;
                        }
                    } else {
                        pity += 1;
                    }
                }
            }
            // 2. Mô phỏng Vũ khí trấn (0.7% base, soft 50, hard 70, 75/25)
            if (weapGoal > 0) {
                let got = 0;
                let pity = initWeapPity;
                let guar = initWeapGuar;
                while (got < weapGoal) {
                    spent += 1;
                    const pRate = PP_WEAP_PROBS[pity < 70 ? pity : 69];
                    if (Math.random() < pRate) {
                        pity = 0;
                        if (guar || Math.random() < 0.75) {
                            got += 1;
                            guar = false;
                        } else {
                            guar = true;
                        }
                    } else {
                        pity += 1;
                    }
                }
            }
            results[t] = spent;
            sumPulls += spent;
            if (spent <= budget) hitsWithinBudget += 1;
        }

        results.sort();
        const probPct = (hitsWithinBudget / TRIALS) * 100;
        const meanPulls = Math.round(sumPulls / TRIALS);
        const p50 = results[Math.floor(TRIALS * 0.50)];
        const p80 = results[Math.floor(TRIALS * 0.80)];
        const p95 = results[Math.floor(TRIALS * 0.95)];
        const minObserved = results[0];
        const maxObserved = results[TRIALS - 1];
        const worstChar = charGoal > 0 ? ((initCharGuar ? 80 : 160) - initCharPity) + (charGoal - 1) * 160 : 0;
        const worstWeap = weapGoal > 0 ? ((initWeapGuar ? 70 : 140) - initWeapPity) + (weapGoal - 1) * 140 : 0;
        const worstCase = worstChar + worstWeap;

        // Dựng 16 cột phân bố mật độ từ minObserved -> p95+
        const binCnt = 16;
        const lo = minObserved;
        const hi = Math.max(lo + binCnt, results[Math.floor(TRIALS * 0.985)]);
        const span = Math.max(1, hi - lo);
        const bins = new Array(binCnt).fill(0);
        for (let i = 0; i < TRIALS; i++) {
            const v = results[i];
            if (v > hi) continue;
            const bi = Math.min(binCnt - 1, Math.floor(((v - lo) / span) * binCnt));
            bins[bi] += 1;
        }

        return {
            empty: false,
            trials: TRIALS,
            budget,
            cpTickets: Math.floor(cp / 150),
            probPct,
            meanPulls,
            p50,
            p80,
            p95,
            need80: Math.max(0, p80 - budget),
            need95: Math.max(0, p95 - budget),
            worstCase,
            minObserved,
            maxObserved,
            bins,
            lo,
            hi,
        };
    }

    function renderPullPlannerResult() {
        const cpEl = document.getElementById("ppCollapsePieces");
        const tixEl = document.getElementById("ppTickets");
        const cPityEl = document.getElementById("ppCharPity");
        const wPityEl = document.getElementById("ppWeapPity");
        const cGuarEl = document.getElementById("ppCharGuar");
        const wGuarEl = document.getElementById("ppWeapGuar");
        const cGoalEl = document.getElementById("ppCharGoal");
        const wGoalEl = document.getElementById("ppWeapGoal");
        const cpOutEl = document.getElementById("ppCpTicketsVal");
        const budOutEl = document.getElementById("ppTotalBudgetVal");
        const host = document.getElementById("ppResultHost");
        if (!host || !cpEl || !tixEl) return;

        const sim = runPullPlannerMonteCarlo({
            collapsePieces: cpEl.value,
            tickets: tixEl.value,
            charPity: cPityEl ? cPityEl.value : 0,
            weapPity: wPityEl ? wPityEl.value : 0,
            charGuar: cGuarEl ? cGuarEl.checked : false,
            weapGuar: wGuarEl ? wGuarEl.checked : false,
            charGoal: cGoalEl ? cGoalEl.value : 1,
            weapGoal: wGoalEl ? wGoalEl.value : 0,
        });
        if (cpOutEl) cpOutEl.textContent = String(sim.cpTickets || 0);
        if (budOutEl) budOutEl.textContent = String(sim.budget || 0);

        if (sim.empty) {
            host.innerHTML = `<div class="empty-state" style="padding:20px;"><h3>Chưa chọn mục tiêu quay</h3><p>Hãy chọn ít nhất 1 mục tiêu Nhân vật (V0–V6) hoặc Vũ khí trấn (R1–R6)!</p></div>`;
            return;
        }

        const p = sim.probPct;
        let barColor = "linear-gradient(90deg, #ef4444, #f97316)";
        let verdict = "⚠️ Rủi ro cao — nên tích thêm vé trước khi xuống tay!";
        if (p >= 95) { barColor = "linear-gradient(90deg, #f59e0b, #fde047)"; verdict = "👑 Chắc kèo (≥ 95%) — Chỉ huy hoàn toàn yên tâm bốc hàng!"; }
        else if (p >= 80) { barColor = "linear-gradient(90deg, #10b981, #34d399)"; verdict = "✅ Ngưỡng An Toàn (≥ 80%) — Rất sáng cửa đạt trọn mục tiêu!"; }
        else if (p >= 50) { barColor = "linear-gradient(90deg, #38bdf8, #818cf8)"; verdict = "🎲 Kèo 50/50 — Phụ thuộc vào nhân phẩm thắng lệch rate!"; }

        const maxBin = Math.max(1, ...sim.bins);
        const step = (sim.hi - sim.lo) / sim.bins.length;
        const histHtml = sim.bins.map((cnt, idx) => {
            const binEnd = Math.round(sim.lo + (idx + 1) * step);
            const hPct = Math.max(3, Math.round((cnt / maxBin) * 100));
            const within = binEnd <= sim.budget;
            return `<div class="pp-hbar ${within ? "within-budget" : ""}" style="height:${hPct}%;" title="~${Math.round(sim.lo + idx * step)}–${binEnd} vé: ${cnt}/10.000 kịch bản"></div>`;
        }).join("");

        host.innerHTML = `
            <div class="pp-gauge-card">
                <div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <span style="font-family:var(--font-mono); font-size:11.5px; font-weight:700; color:#7dd3fc;">XÁC SUẤT ĐẠT MỤC TIÊU (10.000 KỊCH BẢN · QUỸ ${sim.budget} VÉ)</span>
                    <span style="font-family:'Chakra Petch',var(--font-mono),sans-serif; font-size:28px; font-weight:900; color:#fef08a;">${p.toFixed(1)}%</span>
                </div>
                <div class="pp-prob-track"><div class="pp-prob-fill" style="width:${Math.max(1, Math.min(100, p)).toFixed(1)}%; background:${barColor};"></div></div>
                <div style="font-size:13px; color:#e2e8f0; font-weight:600;">${verdict}</div>

                <div class="pp-kpi-grid">
                    <div class="pp-kpi">
                        <span class="pp-kpi-lbl">TRUNG VỊ (50% ĐẠT)</span>
                        <span class="pp-kpi-val" style="color:#7dd3fc;">${sim.p50} vé</span>
                        <span class="pp-kpi-sub">Trung bình: ${sim.meanPulls} vé</span>
                    </div>
                    <div class="pp-kpi" style="border-color:rgba(52,211,153,0.45);">
                        <span class="pp-kpi-lbl">MỐC AN TOÀN 80%</span>
                        <span class="pp-kpi-val" style="color:#6ee7b7;">${sim.p80} vé</span>
                        <span class="pp-kpi-sub">${sim.need80 > 0 ? `Cần tích thêm <strong style="color:#fde68a;">+${sim.need80} vé</strong> (${(sim.need80 * 150).toLocaleString("vi-VN")} CP)` : "✅ Quỹ hiện tại đã vượt mốc 80%!"}</span>
                    </div>
                    <div class="pp-kpi" style="border-color:rgba(251,191,36,0.50);">
                        <span class="pp-kpi-lbl">MỐC CHẮC KÈO 95%</span>
                        <span class="pp-kpi-val" style="color:#fde047;">${sim.p95} vé</span>
                        <span class="pp-kpi-sub">${sim.need95 > 0 ? `Cần tích thêm <strong style="color:#fb923c;">+${sim.need95} vé</strong> (${(sim.need95 * 150).toLocaleString("vi-VN")} CP)` : "👑 Quỹ hiện tại đã chắc kèo 95%!"}</span>
                    </div>
                    <div class="pp-kpi">
                        <span class="pp-kpi-lbl">KỊCH BẢN ĐEN NHẤT</span>
                        <span class="pp-kpi-val" style="color:#fda4af;">${sim.worstCase} vé</span>
                        <span class="pp-kpi-sub">Đen nhất 10k lượt: ${sim.maxObserved} vé</span>
                    </div>
                </div>

                <div>
                    <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:10px; color:#94a3b8; margin-bottom:3px;">
                        <span>📈 Phân bố số vé tiêu hao (${sim.lo} ➔ ${sim.hi} vé)</span>
                        <span><span style="color:#34d399;">■</span> Trong quỹ (${sim.budget} vé) &nbsp; <span style="color:#38bdf8;">■</span> Vượt quỹ</span>
                    </div>
                    <div class="pp-hist-bars">${histHtml}</div>
                </div>
            </div>
        `;
    }

    function openPullPlannerModal() {
        const modal = document.getElementById("pullPlannerModal");
        if (!modal) return;
        renderPullPlannerResult();
        modal.classList.add("open");
        playUiSfx("modal_open");
    }
    function closePullPlannerModal() {
        const modal = document.getElementById("pullPlannerModal");
        if (modal) modal.classList.remove("open");
        playUiSfx("modal_close");
    }
    window.__elmoOpenPullPlanner = openPullPlannerModal;

    let histFilteredCache = [];
    let histRenderedCount = 0;

    function buildHistoryRowHtml(h) {
        const rColor = RARITY_COLOR[h.rarity] || "#94a3b8";
        const rowCls = h.rarity === 5 ? "r5" : (h.rarity === 4 ? "r4" : "");
        const badgeText = h.note || (h.rarity === 5 ? [h.pityAt ? `Pity ${h.pityAt}` : "", h.outcome || ""].filter(Boolean).join(" · ") : "");
        const noteHtml = badgeText ? `<span class="hist-note ${h.offRate ? "off" : ""}">${esc(badgeText)}</span>` : "";
        return `
            <div class="hist-row ${rowCls}" style="--rarity-color:${rColor};">
                <span class="hist-ts">${esc(h.ts)}</span>
                <span class="hist-ban" title="${esc(h.banner)}">${esc(h.banner)}</span>
                <span class="hist-item" title="${esc(h.name)}">${esc(h.name)}</span>
                <span class="hist-meta">
                    ${noteHtml}
                    <span style="color:${rColor}; font-weight:700;">${starsText(h.rarity)}</span>
                </span>
            </div>
        `;
    }

    function updateHistorySummaryMeta(perm5Count) {
        const totalInFilter = histFilteredCache.length;
        const shown = Math.min(histRenderedCount, totalInFilter);
        if (activeHistFilter === "5") {
            historySummaryMeta.textContent = `Hiển thị ${shown} / ${totalInFilter} mốc 5★ vĩnh viễn (không giới hạn)`;
        } else {
            historySummaryMeta.textContent = `Hiển thị ${shown} / ${totalInFilter} (tối đa ${MAX_HISTORY_LEN} lượt · ${perm5Count}× 5★ vĩnh viễn)`;
        }
    }

    function appendHistoryBatch(reset = false, perm5Count = 0) {
        if (reset) {
            histRenderedCount = 0;
            historyList.innerHTML = "";
        } else {
            const oldWrap = document.getElementById("histLoadMoreWrap");
            if (oldWrap) oldWrap.remove();
        }
        if (!histFilteredCache.length) {
            historyList.innerHTML = `<div class="empty-state"><h3>Chưa có dữ liệu trong bộ lọc này</h3><p>Hãy thực hiện lượt quay ở tab Procurement để ghi nhận lịch sử!</p></div>`;
            updateHistorySummaryMeta(perm5Count);
            return;
        }
        const nextEnd = Math.min(histFilteredCache.length, histRenderedCount + HIST_PAGE_SIZE);
        const chunkHtml = histFilteredCache.slice(histRenderedCount, nextEnd).map(buildHistoryRowHtml).join("");
        historyList.insertAdjacentHTML("beforeend", chunkHtml);
        histRenderedCount = nextEnd;
        const rem = histFilteredCache.length - histRenderedCount;
        if (rem > 0) {
            const step = Math.min(HIST_PAGE_SIZE, rem);
            historyList.insertAdjacentHTML(
                "beforeend",
                `<div class="hist-load-more-wrap" id="histLoadMoreWrap"><button type="button" class="hist-load-more-btn" id="histLoadMoreBtn">Tải thêm +${step} (còn ${rem} lượt)</button></div>`
            );
            const moreBtn = document.getElementById("histLoadMoreBtn");
            if (moreBtn) {
                moreBtn.addEventListener("click", () => appendHistoryBatch(false, perm5Count));
            }
        }
        updateHistorySummaryMeta(perm5Count);
    }

    function renderHistoryModal() {
        const st = computeLuckAnalytics();
        if (historyAnalyticsHost) {
            const r50Txt = st.tot50 ? `${st.pct50}% (${st.w50}/${st.tot50})` : "—";
            const r75Txt = st.tot75 ? `${st.pct75}% (${st.w75}/${st.tot75})` : "—";
            historyAnalyticsHost.innerHTML = `
                <div class="luck-top-row">
                    <span class="luck-perk-badge" id="luckPerkBadge">${esc(st.perk)}</span>
                    <span class="luck-perk-desc">${esc(st.perkDesc)}</span>
                </div>
                <div class="luck-kpi-grid">
                    <div class="luck-kpi"><span class="luck-kpi-lbl">Tổng lượt quay</span><span class="luck-kpi-val">${st.totalPulls}</span></div>
                    <div class="luck-kpi"><span class="luck-kpi-lbl">Tổng 5★ nổ</span><span class="luck-kpi-val gold">${st.star5Count}</span></div>
                    <div class="luck-kpi"><span class="luck-kpi-lbl">Pity TB 5★</span><span class="luck-kpi-val cyan">${st.avgPity ? st.avgPity.toFixed(1) : "—"}</span></div>
                    <div class="luck-kpi"><span class="luck-kpi-lbl">Thắng 50/50</span><span class="luck-kpi-val mint">${r50Txt}</span></div>
                    <div class="luck-kpi"><span class="luck-kpi-lbl">Thắng 75/25</span><span class="luck-kpi-val mint">${r75Txt}</span></div>
                    <div class="luck-kpi"><span class="luck-kpi-lbl">Nổ sớm nhất</span><span class="luck-kpi-val gold">${st.minPity ? `Pity ${st.minPity}` : "—"}</span></div>
                </div>
            `;
        }
        const perm5List = st.ssrList || getMergedPermanentSsrList();
        if (activeHistFilter === "5") {
            histFilteredCache = perm5List;
        } else if (activeHistFilter === "4plus") {
            histFilteredCache = (state.pullHistory || []).filter((item) => item.rarity >= 4);
        } else {
            histFilteredCache = (state.pullHistory || []).slice();
        }
        appendHistoryBatch(true, perm5List.length);
    }

    function syncHistoryModeUi() {
        const webPane = document.getElementById("historyWebPane");
        const clashPane = document.getElementById("historyClashPane");
        const tabsEl = document.getElementById("histModeTabs");
        if (webPane) webPane.style.display = activeHistModeTab === "web" ? "flex" : "none";
        if (clashPane) clashPane.style.display = activeHistModeTab === "clash" ? "flex" : "none";
        if (tabsEl) {
            tabsEl.querySelectorAll("[data-hist-tab]").forEach((b) => {
                b.classList.toggle("active", b.dataset.histTab === activeHistModeTab);
            });
        }
        if (activeHistModeTab === "clash") renderClashTab();
    }

    function openHistoryModal(defaultTab = "web") {
        activeHistModeTab = defaultTab === "clash" ? "clash" : "web";
        renderHistoryModal();
        syncHistoryModeUi();
        historyModal.classList.add("open");
        playUiSfx("modal_open");
    }

    // === MODAL SAVE CODE (XUẤT / NHẬP BASE64 + RESET AN TOÀN 2 BƯỚC) ===
    function openSaveCodeModal() {
        saveCodeExport.value = encodeSaveCode(state);
        saveCodeImport.value = "";
        pendingResetMode = null;
        if (saveResetConfirmBox) saveResetConfirmBox.classList.remove("open");
        saveCodeModal.classList.add("open");
        playUiSfx("modal_open");
    }

    function openResetConfirmStep(mode) {
        pendingResetMode = mode;
        if (!saveResetConfirmBox) return;
        saveResetRescueCode.value = encodeSaveCode(state);
        if (mode === "soft") {
            saveResetConfirmTitle.textContent = "♻️ BƯỚC 2: XÁC NHẬN RESET VÉ, PITY & LỊCH SỬ (GIỮ SỔ SƯU TẦM)";
            saveResetConfirmDesc.textContent = "Sẽ đặt lại toàn bộ Vé, Mảnh, Pity, Lịch sử quay (1.000 lượt), Nhật ký 5★ vĩnh viễn và Xưởng Chế Tạo Doll (tặng lại gói điểm danh ngày +10/+10/+2). Toàn bộ Nhân vật, Vũ khí, Cấp nâng, Nhẫn Thệ Ước & Đội hình được GIỮ NGUYÊN 100%!";
        } else {
            saveResetConfirmTitle.textContent = "🔥 BƯỚC 2: XÁC NHẬN RESET SẠCH 100% (TẠO ACC MỚI TỪ CON SỐ 0)";
            saveResetConfirmDesc.textContent = "Sẽ XÓA TOÀN BỘ Sổ Sưu Tầm, Nhân vật, Vũ khí, Nhẫn Thệ Ước, Đội hình, Vé, Pity, Lịch sử quay và Nhật ký 5★ vĩnh viễn để bắt đầu tài khoản mới tinh! Hãy copy Chuỗi Save Code Cứu Hộ bên dưới trước khi bấm Xác nhận.";
        }
        saveResetConfirmBox.classList.add("open");
    }

    function executeGachaReset() {
        if (!pendingResetMode) return;
        const mode = pendingResetMode;
        pendingResetMode = null;
        if (mode === "soft") {
            const preserved = {
                ownedDolls: state.ownedDolls,
                ownedWeapons: state.ownedWeapons,
                dollUpgrade: state.dollUpgrade,
                dollDupes: state.dollDupes,
                weaponUpgrade: state.weaponUpgrade,
                weaponDupes: state.weaponDupes,
                trashDiscovered: state.trashDiscovered,
                oaths: state.oaths,
                covenantRings: state.covenantRings,
                claimedAchievements: state.claimedAchievements,
                squads: state.squads,
                squadPositions: state.squadPositions,
                squadStageBg: state.squadStageBg,
                activeSquadIdx: state.activeSquadIdx,
                lnClaimedChapters: state.lnClaimedChapters,
                patrolCleared: state.patrolCleared,
                selectedBanner: state.selectedBanner,
            };
            state = sanitizeState(preserved);
            checkDailyRollover(true);
            notify("♻️ Đã Reset Vé, Pity & Lịch sử thành công! Toàn bộ Sổ Sưu Tầm & Đội hình vẫn nguyên vẹn.");
        } else {
            state = sanitizeState(null);
            if (window.__elmoAch && typeof window.__elmoAch.resetData === "function") {
                window.__elmoAch.resetData(true);
            }
            checkDailyRollover(true);
            notify("🔥 Đã Reset sạch 100% — chào mừng Chỉ huy bắt đầu tài khoản Elmo mới tinh (+10/+10/+2 vé khởi đầu)!");
        }
        if (saveResetConfirmBox) saveResetConfirmBox.classList.remove("open");
        saveCodeModal.classList.remove("open");
        renderHud();
        renderStageBanner();
        renderArenaIdle();
        renderTradingPost();
        renderProduction();
        renderDex();
        renderSquad();
        if (typeof window.__elmoRefreshLnLobby === "function") window.__elmoRefreshLnLobby();
        playSfx("gfl2");
    }

    // === V3.9: MODAL 💍 SẢNH THỆ ƯỚC (OATH HALL) & 📸 THẺ CĂN CƯỚC CHỈ HUY PNG (1200×630 CORS-SAFE) ===
    const CMD_NAME_STORAGE_KEY = "elmo_cmd_name_v1";
    const oathHallModalEl = document.getElementById("oathHallModal");
    const oathHallPaneEl = document.getElementById("oathHallPane");
    const oathCardPaneEl = document.getElementById("oathCardPane");
    const oathHallTabsEl = document.getElementById("oathHallTabs");
    const closeOathHallBtnEl = document.getElementById("closeOathHallBtn");
    const gOathHallBtnEl = document.getElementById("gOathHallBtn");
    const cmdCardNameInputEl = document.getElementById("cmdCardNameInput");
    const btnRefreshCmdCardEl = document.getElementById("btnRefreshCmdCard");
    const btnDownloadCmdCardEl = document.getElementById("btnDownloadCmdCard");
    const cmdCardCanvasEl = document.getElementById("cmdCardCanvas");
    const cmdCardStatusEl = document.getElementById("cmdCardStatus");
    let activeOathHallTab = "hall";
    let cmdCardDrawSeq = 0;

    function getSavedCommanderName() {
        try {
            const v = String(localStorage.getItem(CMD_NAME_STORAGE_KEY) || "").trim();
            return v || "Chỉ Huy MBV Elmo";
        } catch (_) {
            return "Chỉ Huy MBV Elmo";
        }
    }

    function saveCommanderName(name) {
        const clean = String(name || "").trim().slice(0, 32);
        try {
            if (clean) localStorage.setItem(CMD_NAME_STORAGE_KEY, clean);
            else localStorage.removeItem(CMD_NAME_STORAGE_KEY);
        } catch (_) {}
        return clean || "Chỉ Huy MBV Elmo";
    }

    function isLocalCanvasAsset(url) {
        const s = String(url || "").trim();
        if (!s) return false;
        if (/^(?:https?:|\/\/|data:|blob:)/i.test(s)) return false;
        return /^(?:assets|custom_images)\//i.test(s);
    }

    function pickLocalDollCanvasUrl(d) {
        if (!d) return "";
        const cands = [
            d.chibi_gfl2_static,
            d.chibi_gfl1_static,
            d.chibi_url,
            d.portrait_url,
            d.full_image_url,
        ];
        for (let i = 0; i < cands.length; i += 1) {
            if (isLocalCanvasAsset(cands[i])) return cands[i];
        }
        return "";
    }

    function loadLocalCanvasImage(url) {
        return new Promise((resolve) => {
            if (!isLocalCanvasAsset(url)) { resolve(null); return; }
            const img = new Image();
            let done = false;
            const finish = (val) => {
                if (done) return;
                done = true;
                resolve(val);
            };
            const timer = setTimeout(() => finish(null), 3500);
            img.onload = () => { clearTimeout(timer); finish(img); };
            img.onerror = () => { clearTimeout(timer); finish(null); };
            img.src = url;
        });
    }

    function drawRoundRectPath(ctx, x, y, w, h, r) {
        const rad = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.lineTo(x + w - rad, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
        ctx.lineTo(x + w, y + h - rad);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
        ctx.lineTo(x + rad, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
        ctx.lineTo(x, y + rad);
        ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
    }

    function drawContainedImg(ctx, img, x, y, w, h, alignBottom = false) {
        if (!img || !img.naturalWidth || !img.naturalHeight) return;
        const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = x + (w - dw) / 2;
        const dy = alignBottom ? (y + h - dh) : (y + (h - dh) / 2);
        ctx.drawImage(img, dx, dy, dw, dh);
    }

    function clipTextFit(ctx, text, maxW) {
        const s = String(text || "");
        if (ctx.measureText(s).width <= maxW) return s;
        let out = s;
        while (out.length > 1 && ctx.measureText(out + "…").width > maxW) {
            out = out.slice(0, -1);
        }
        return out + "…";
    }

    function getBestSquadFourDolls() {
        let bestList = [];
        let bestScore = -1;
        (state.squads || []).forEach((sq, sqIdx) => {
            if (!Array.isArray(sq)) return;
            const posList = sanitizeSquadPosList((state.squadPositions || [])[sqIdx]);
            let pow = 0;
            const list = [];
            sq.forEach((sl, slIdx) => {
                if (sl && sl.dollId && dollById[sl.dollId]) {
                    const st = calcSquadSlotStats(sl, slIdx, sq, posList);
                    pow += st.power;
                    list.push({ doll: dollById[sl.dollId], power: st.power });
                }
            });
            if (list.length > 0 && pow > bestScore) {
                bestScore = pow;
                bestList = list;
            }
        });
        if (bestList.length < 4) {
            const used = new Set(bestList.map((x) => x.doll.id));
            const extra = DOLL_ROSTER
                .filter((d) => (state.ownedDolls[d.id] || 0) > 0 && !used.has(d.id))
                .sort((a, b) => (b.rarity - a.rarity) || (getDollLevel(b) - getDollLevel(a)) || ((state.ownedDolls[b.id] || 0) - (state.ownedDolls[a.id] || 0)))
                .slice(0, 4 - bestList.length)
                .map((d) => ({ doll: d, power: 0 }));
            bestList = bestList.concat(extra);
        }
        return bestList.slice(0, 4);
    }

    function renderOathHallPane() {
        if (!oathHallPaneEl) return;
        const oathIds = Object.keys(state.oaths || {}).filter((id) => Boolean(dollById[id]));
        const rings = Number(state.covenantRings || 0);
        const achApi = window.__elmoAch || null;
        const dorothyUnlocked = Boolean(achApi && typeof achApi.isDorothyUnlocked === "function" && achApi.isDorothyUnlocked());

        const barHtml = `
            <div class="oath-hall-bar">
                <span>💍 ĐÃ KẾT ƯỚC: <strong style="color:#fff;">${oathIds.length}</strong> T-DOLL &nbsp;·&nbsp; NHẪN HIỆN CÓ: <strong style="color:#fde047;">${rings}</strong></span>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="g-mini-btn" id="oathGoShopBtn" style="border-color:rgba(251,191,36,0.55); color:#fde68a;">🛒 Đổi Nhẫn (Trading Post)</button>
                    <button type="button" class="g-mini-btn" id="oathGoCardTabBtn" style="border-color:rgba(56,189,248,0.55); color:#bae6fd;">📸 Xuất Thẻ Chỉ Huy</button>
                </div>
            </div>
        `;

        if (!oathIds.length) {
            const sf = dollById["gfl2_springfield"];
            const sfImg = (sf && isLocalCanvasAsset(sf.chibi_url)) ? sf.chibi_url : "assets/chibis/gfl2_springfield.webp";
            oathHallPaneEl.innerHTML = `
                ${barHtml}
                <div class="oath-empty-box">
                    <div class="oath-empty-ava">
                        <img src="${esc(sfImg)}" alt="Springfield" decoding="async">
                    </div>
                    <div style="flex:1; min-width:220px; display:flex; flex-direction:column; gap:7px;">
                        <div style="font-family:var(--font-mono); font-size:10.5px; color:#fde68a; font-weight:700;">☕ SPRINGFIELD · CHỦ QUÁN CAFÉ ZUCCHERO</div>
                        <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:17px; font-weight:700; color:#fff;">Sảnh Thệ Ước đang chờ chiếc Nhẫn đầu tiên của Chỉ huy!</div>
                        <p style="margin:0; font-size:13px; color:#e2e8f0; line-height:1.6;">
                            "Thưa Chỉ huy, một lời hứa bền lâu luôn xứng đáng được lưu giữ trang trọng. Hãy nâng một T-Doll lên cấp tối đa (<strong>V6</strong> với GFL2 hoặc <strong>Dummy Link x5</strong> với GFL1), sau đó trao <strong>💍 Nhẫn Thệ Ước</strong> trong Hồ sơ nhân vật để mở khóa phòng kỷ niệm riêng cùng lời thề lồng tiếng của cô ấy nhé!"
                        </p>
                        <div style="font-family:var(--font-mono); font-size:11px; color:#f9a8d4; line-height:1.55;">
                            • Cách kiếm Nhẫn: Đổi bằng <strong>150 Mảnh Tái Cấu Trúc</strong> tại Trading Post, hoặc nhận miễn phí từ các Thành Tựu cột mốc (MAX V6, 300 lượt quay, 291 vũ khí, Chuỗi thắng 50/50 ×3...).
                        </div>
                    </div>
                </div>
            `;
        } else {
            const cardsHtml = oathIds.map((did) => {
                const d = dollById[did];
                const rec = state.oaths[did] || {};
                const isDor = did === "doll_doro" && dorothyUnlocked;
                const ov = pickCovenantVoice(d, isDor);
                const qVi = (ov && (ov.quote_vi || ov.quote_en)) || "Cảm ơn Chỉ huy đã trao chiếc Nhẫn Thệ Ước quý giá này!";
                const qEn = (ov && (ov.quote_en || ov.quote_vi)) || qVi;
                const hasDiff = qVi !== qEn;
                const hasAud = Boolean(ov && ov.url);
                const chibiVic = (d.chibi_anim_victory && isChibiAnimActive()) ? d.chibi_anim_victory : "";
                const chibiSrc = chibiVic || d.chibi_anim_idle || d.chibi_url || d.portrait_url || d.full_image_url || "";
                const nickHtml = rec.nickname ? `<span class="oath-ring-pill">${oathRingSvg(11)}${esc(rec.nickname)}</span>` : "";
                return `
                    <div class="oath-hall-card" data-oath-card="${esc(did)}">
                        <div class="oath-hall-chibi" data-oath-chibi-tap="${esc(did)}" data-has-vic="${chibiVic ? "1" : "0"}" title="${chibiVic ? "✨ Chạm để xem Chibi múa Victory & nghe giọng!" : "✨ Chạm để mở hồ sơ"}">
                            <img src="${esc(chibiSrc)}" alt="${esc(d.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
                        </div>
                        <div class="oath-hall-meta">
                            <div class="oath-hall-name-row">
                                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                    <span class="oath-hall-name">${esc(isDor ? "Dorothy" : d.name)}</span>
                                    ${nickHtml}
                                </div>
                                <span class="oath-hall-ts">💍 ${esc(rec.ts || "Đã kết ước")}</span>
                            </div>
                            <p class="oath-hall-quote" data-oath-qbox="${esc(did)}" data-qvi="${esc(qVi)}" data-qen="${esc(qEn)}">"${esc(qVi)}"</p>
                            <div class="oath-hall-actions">
                                ${hasAud ? `<button type="button" class="g-mini-btn" data-oath-play="${esc(did)}" style="border-color:#f472b6; color:#fbcfe8;">🔊 Nghe lời Thệ Ước</button>` : ""}
                                ${hasDiff ? `<button type="button" class="g-lang-toggle" data-oath-lang="${esc(did)}" data-lang="vi">[VI/EN]</button>` : ""}
                                <button type="button" class="g-mini-btn" data-oath-open-doll="${esc(did)}" style="margin-left:auto;">✏️ Hồ sơ / Biệt danh</button>
                            </div>
                        </div>
                    </div>
                `;
            }).join("");
            oathHallPaneEl.innerHTML = `${barHtml}<div class="oath-hall-grid">${cardsHtml}</div>`;
        }

        const goShop = document.getElementById("oathGoShopBtn");
        if (goShop) goShop.addEventListener("click", () => {
            switchMainTab("gacha");
            const shopBtn = gSubtabBtns.find((b) => b.dataset.gsub === "shop");
            if (shopBtn) shopBtn.click();
        });
        const goCard = document.getElementById("oathGoCardTabBtn");
        if (goCard) goCard.addEventListener("click", () => {
            activeOathHallTab = "card";
            syncOathHallTabs();
        });
        oathHallPaneEl.querySelectorAll("[data-oath-lang]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const did = btn.dataset.oathLang;
                const qEl = oathHallPaneEl.querySelector(`[data-oath-qbox="${did}"]`);
                if (!qEl) return;
                const next = btn.dataset.lang === "vi" ? "en" : "vi";
                btn.dataset.lang = next;
                btn.classList.toggle("is-en", next === "en");
                btn.textContent = next === "vi" ? "[VI/EN]" : "[EN/VI]";
                qEl.textContent = `"${next === "vi" ? qEl.dataset.qvi : qEl.dataset.qen}"`;
            });
        });
        oathHallPaneEl.querySelectorAll("[data-oath-play]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const did = btn.dataset.oathPlay;
                const d = dollById[did];
                if (!d) return;
                const isDor = did === "doll_doro" && dorothyUnlocked;
                const cov = pickCovenantVoice(d, isDor);
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                if (cov && cov.url && typeof window.__elmoPlayTdollVoice === "function") {
                    window.__elmoPlayTdollVoice(
                        cov.url,
                        () => { btn.textContent = "🔊 Đang phát..."; },
                        () => { btn.textContent = "🔊 Nghe lời Thệ Ước"; }
                    );
                }
            });
        });
        oathHallPaneEl.querySelectorAll("[data-oath-chibi-tap]").forEach((el) => {
            el.addEventListener("click", () => {
                const did = el.dataset.oathChibiTap;
                const d = dollById[did];
                if (!d) return;
                if (el.dataset.hasVic === "1" && achApi) achApi.record("chibi_victory_dance", did);
                const isDor = did === "doll_doro" && dorothyUnlocked;
                const cov = pickCovenantVoice(d, isDor);
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                if (cov && cov.url && typeof window.__elmoPlayTdollVoice === "function") {
                    window.__elmoPlayTdollVoice(cov.url, null, null);
                }
            });
        });
        oathHallPaneEl.querySelectorAll("[data-oath-open-doll]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const did = btn.dataset.oathOpenDoll;
                closeOathHallModal();
                openDollDossierModal(did, true);
            });
        });
    }

    async function renderCommanderCardCanvas() {
        if (!cmdCardCanvasEl) return;
        const seq = ++cmdCardDrawSeq;
        const ctx = cmdCardCanvasEl.getContext("2d");
        if (!ctx) return;

        const W = 1200, H = 630;
        const cmdName = getSavedCommanderName();
        const luck = computeLuckAnalytics();
        const ownedDollsCnt = Object.keys(state.ownedDolls || {}).filter((k) => state.ownedDolls[k] > 0).length;
        const ownedWeapsCnt = Object.keys(state.ownedWeapons || {}).filter((k) => state.ownedWeapons[k] > 0).length;
        const achApi = window.__elmoAch || null;
        const achCounts = (achApi && typeof achApi.getCounts === "function") ? achApi.getCounts() : { unlocked: 0, total: 249 };
        const bestSquad = getBestSquadFourDolls();
        const oathedDolls = Object.keys(state.oaths || {})
            .filter((id) => Boolean(dollById[id]))
            .map((id) => ({ doll: dollById[id], rec: state.oaths[id] || {} }));

        if (cmdCardStatusEl) cmdCardStatusEl.textContent = "Đang kết xuất Thẻ Chỉ Huy 1200×630px (100% ảnh cục bộ CORS-Safe)...";

        // Nạp song song CHỈ ảnh cục bộ trong assets/... (tuyệt đối khóa CORS!)
        const [logoElmo, logoFo4, ...extraImgs] = await Promise.all([
            loadLocalCanvasImage("assets/logo_elmo.png"),
            loadLocalCanvasImage("assets/logo_fallout4.png"),
            ...bestSquad.map((s) => loadLocalCanvasImage(pickLocalDollCanvasUrl(s.doll))),
            ...oathedDolls.slice(0, 6).map((o) => loadLocalCanvasImage(pickLocalDollCanvasUrl(o.doll))),
        ]);
        if (seq !== cmdCardDrawSeq) return;

        const squadImgs = extraImgs.slice(0, bestSquad.length);
        const oathImgs = extraImgs.slice(bestSquad.length);

        // 1. Nền chiến thuật GFL2 × Pip-Boy (Deep Slate + Grid + Glow)
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, "#090f1a");
        bgGrad.addColorStop(0.52, "#0f1829");
        bgGrad.addColorStop(1, "#071510");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Ambient glow spots
        const g1 = ctx.createRadialGradient(170, 90, 10, 170, 90, 360);
        g1.addColorStop(0, "rgba(255, 107, 43, 0.22)");
        g1.addColorStop(1, "rgba(255, 107, 43, 0)");
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, W, H);

        const g2 = ctx.createRadialGradient(1040, 540, 10, 1040, 540, 380);
        g2.addColorStop(0, "rgba(52, 211, 153, 0.20)");
        g2.addColorStop(1, "rgba(52, 211, 153, 0)");
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, W, H);

        // Subtle tactical grid
        ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
        ctx.lineWidth = 1;
        for (let gx = 40; gx < W; gx += 40) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
        }
        for (let gy = 40; gy < H; gy += 40) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
        }

        // Outer tactical frame
        drawRoundRectPath(ctx, 18, 18, W - 36, H - 36, 16);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Corner accent brackets
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 4;
        [[28, 28, 1, 1], [W - 28, 28, -1, 1], [28, H - 28, 1, -1], [W - 28, H - 28, -1, -1]].forEach(([cx, cy, sx, sy]) => {
            ctx.beginPath();
            ctx.moveTo(cx, cy + sy * 22);
            ctx.lineTo(cx, cy);
            ctx.lineTo(cx + sx * 22, cy);
            ctx.stroke();
        });

        // 2. Header Banner (Logo Elmo + Title + Logo FO4)
        drawRoundRectPath(ctx, 38, 34, W - 76, 86, 12);
        ctx.fillStyle = "rgba(7, 12, 22, 0.84)";
        ctx.fill();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.34)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (logoElmo) drawContainedImg(ctx, logoElmo, 52, 42, 168, 70);
        if (logoFo4) drawContainedImg(ctx, logoFo4, W - 224, 42, 172, 70);

        ctx.textAlign = "center";
        ctx.fillStyle = "#34d399";
        ctx.font = "700 14px Consolas, monospace";
        ctx.fillText("MBV ELMO ARMORY × PIP-BOY 3000 // COMMANDER CREDENTIAL", W / 2, 62);
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 32px 'Chakra Petch', 'Segoe UI', sans-serif";
        ctx.fillText(clipTextFit(ctx, cmdName, 640), W / 2, 102);

        // 3. Left Column: Collection KPIs (3 boxes) + Gacha Luck Panel
        const leftX = 38, leftW = 528;
        ctx.textAlign = "left";
        const kpis = [
            { lbl: "HỒ SƠ T-DOLL", val: `${ownedDollsCnt} / ${DOLL_ROSTER.length}`, acc: "#38bdf8" },
            { lbl: "KHO VŨ KHÍ", val: `${ownedWeapsCnt} / ${WEAPONS.length}`, acc: "#fbbf24" },
            { lbl: "THÀNH TỰU", val: `${achCounts.unlocked} / ${achCounts.total}`, acc: "#34d399" },
        ];
        const kpiW = (leftW - 20) / 3;
        kpis.forEach((k, idx) => {
            const kx = leftX + idx * (kpiW + 10);
            drawRoundRectPath(ctx, kx, 138, kpiW, 84, 10);
            ctx.fillStyle = "rgba(13, 21, 35, 0.90)";
            ctx.fill();
            ctx.strokeStyle = k.acc;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = "#94a3b8";
            ctx.font = "700 12px Consolas, monospace";
            ctx.fillText(k.lbl, kx + 14, 164);
            ctx.fillStyle = k.acc;
            ctx.font = "700 26px 'Chakra Petch', 'Segoe UI', sans-serif";
            ctx.fillText(k.val, kx + 14, 204);
        });

        // Gacha Luck Box
        drawRoundRectPath(ctx, leftX, 236, leftW, 208, 12);
        ctx.fillStyle = "rgba(10, 17, 29, 0.92)";
        ctx.fill();
        ctx.strokeStyle = "rgba(251, 191, 36, 0.42)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#fde68a";
        ctx.font = "700 14px Consolas, monospace";
        ctx.fillText("★ THỐNG KÊ NHÂN PHẨM GACHA (SỔ 5★ VĨNH VIỄN)", leftX + 16, 264);

        drawRoundRectPath(ctx, leftX + 16, 276, leftW - 32, 34, 7);
        ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.font = "700 16px 'Chakra Petch', 'Segoe UI', sans-serif";
        ctx.fillText(`DANH HIỆU: ${clipTextFit(ctx, luck.perk || "SCROUNGER", leftW - 140)}`, leftX + 28, 299);

        const r50Str = luck.tot50 ? `${luck.pct50}% (${luck.w50}/${luck.tot50})` : "Chưa có";
        const luckRows = [
            ["Tổng lượt quay / Nổ 5★", `${luck.totalPulls} lượt · ${luck.star5Count}★`],
            ["Pity 5★ trung bình", luck.avgPity ? `${luck.avgPity.toFixed(1)} nháy` : "—"],
            ["Kỷ lục nổ sớm nhất", luck.minPity ? `Pity ${luck.minPity}` : "—"],
            ["Tỷ lệ thắng 50/50", r50Str],
        ];
        luckRows.forEach(([k, v], i) => {
            const ry = 334 + i * 26;
            ctx.fillStyle = "#cbd5e1";
            ctx.font = "600 14px 'Segoe UI', sans-serif";
            ctx.textAlign = "left";
            ctx.fillText(k, leftX + 20, ry);
            ctx.fillStyle = i === 0 ? "#fbbf24" : (i === 3 ? "#6ee7b7" : "#7dd3fc");
            ctx.font = "700 15px Consolas, monospace";
            ctx.textAlign = "right";
            ctx.fillText(v, leftX + leftW - 20, ry);
        });
        ctx.textAlign = "left";

        // 4. Right Column: Strongest 4-Member Squad
        const rightX = 584, rightW = W - rightX - 38;
        drawRoundRectPath(ctx, rightX, 138, rightW, 306, 12);
        ctx.fillStyle = "rgba(10, 17, 29, 0.92)";
        ctx.fill();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#7dd3fc";
        ctx.font = "700 14px Consolas, monospace";
        ctx.fillText("⚔ ĐỘI HÌNH 4 NGƯỜI MẠNH NHẤT TRÊN BOONG ELMO", rightX + 16, 166);

        const slotGap = 12;
        const slotW = (rightW - 32 - slotGap * 3) / 4;
        for (let i = 0; i < 4; i += 1) {
            const sx = rightX + 16 + i * (slotW + slotGap);
            const sy = 182;
            const sh = 244;
            const entry = bestSquad[i] || null;
            drawRoundRectPath(ctx, sx, sy, slotW, sh, 10);
            ctx.fillStyle = "rgba(15, 24, 40, 0.96)";
            ctx.fill();
            ctx.strokeStyle = entry ? (entry.doll.rarity === 5 ? "rgba(251, 191, 36, 0.65)" : "rgba(192, 132, 252, 0.55)") : "rgba(71, 85, 105, 0.42)";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            if (entry) {
                const img = squadImgs[i];
                if (img) {
                    drawContainedImg(ctx, img, sx + 8, sy + 14, slotW - 16, 152, true);
                } else {
                    ctx.fillStyle = "#38bdf8";
                    ctx.font = "700 32px 'Chakra Petch', sans-serif";
                    ctx.textAlign = "center";
                    ctx.fillText(entry.doll.name.slice(0, 2).toUpperCase(), sx + slotW / 2, sy + 104);
                }
                ctx.textAlign = "center";
                ctx.fillStyle = "#ffffff";
                ctx.font = "700 15px 'Chakra Petch', 'Segoe UI', sans-serif";
                ctx.fillText(clipTextFit(ctx, entry.doll.name, slotW - 12), sx + slotW / 2, sy + 190);
                ctx.fillStyle = entry.doll.rarity === 5 ? "#fbbf24" : "#c084fc";
                ctx.font = "700 12px Consolas, monospace";
                ctx.fillText(starsText(entry.doll.rarity), sx + slotW / 2, sy + 210);
                ctx.fillStyle = "#6ee7b7";
                ctx.font = "700 12px Consolas, monospace";
                ctx.fillText(formatDollLevel(entry.doll, true), sx + slotW / 2, sy + 230);
                ctx.textAlign = "left";
            } else {
                ctx.textAlign = "center";
                ctx.fillStyle = "#475569";
                ctx.font = "700 13px Consolas, monospace";
                ctx.fillText(`Ô #${i + 1}`, sx + slotW / 2, sy + 116);
                ctx.fillText("TRỐNG", sx + slotW / 2, sy + 138);
                ctx.textAlign = "left";
            }
        }

        // 5. Bottom Strip: Oathed T-Dolls Showcase
        drawRoundRectPath(ctx, 38, 460, W - 76, 114, 12);
        ctx.fillStyle = "rgba(30, 15, 32, 0.88)";
        ctx.fill();
        ctx.strokeStyle = "rgba(244, 114, 182, 0.52)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#f9a8d4";
        ctx.font = "700 14px Consolas, monospace";
        ctx.fillText(`💍 SẢNH THỆ ƯỚC MBV ELMO (${oathedDolls.length} T-DOLL ĐÃ TRAO NHẪN)`, 56, 487);

        if (!oathedDolls.length) {
            ctx.fillStyle = "#cbd5e1";
            ctx.font = "italic 15px 'Segoe UI', sans-serif";
            ctx.fillText("Chưa trao Nhẫn Thệ Ước nào — Hãy nâng MAX cấp T-Doll & ghé Trading Post đổi Nhẫn nhé!", 56, 534);
        } else {
            const showMax = Math.min(6, oathedDolls.length);
            const pillW = 166;
            for (let i = 0; i < showMax; i += 1) {
                const od = oathedDolls[i];
                const px = 56 + i * (pillW + 10);
                const py = 500;
                drawRoundRectPath(ctx, px, py, pillW, 60, 9);
                ctx.fillStyle = "rgba(12, 16, 28, 0.9)";
                ctx.fill();
                ctx.strokeStyle = "rgba(249, 168, 212, 0.45)";
                ctx.lineWidth = 1.2;
                ctx.stroke();
                const oImg = oathImgs[i];
                if (oImg) {
                    drawContainedImg(ctx, oImg, px + 6, py + 5, 48, 50, true);
                }
                ctx.fillStyle = "#fff";
                ctx.font = "700 13.5px 'Chakra Petch', 'Segoe UI', sans-serif";
                ctx.fillText(clipTextFit(ctx, od.doll.name, pillW - 64), px + 58, py + 26);
                ctx.fillStyle = "#f9a8d4";
                ctx.font = "600 11.5px Consolas, monospace";
                ctx.fillText(clipTextFit(ctx, od.rec.nickname || "Thệ Ước 💍", pillW - 64), px + 58, py + 47);
            }
            if (oathedDolls.length > 6) {
                ctx.fillStyle = "#fde68a";
                ctx.font = "700 14px Consolas, monospace";
                ctx.fillText(`+${oathedDolls.length - 6} khác`, 56 + 6 * (pillW + 10), 535);
            }
        }

        // Footer watermark
        ctx.fillStyle = "#64748b";
        ctx.font = "600 12px Consolas, monospace";
        ctx.fillText(`ELMO ARMORY V3.9 · XUẤT LÚC ${nowTimestampShort()}`, 42, H - 26);
        ctx.textAlign = "right";
        ctx.fillStyle = "#34d399";
        ctx.fillText("100% LOCAL CANVAS · ZERO CORS TAINT", W - 42, H - 26);
        ctx.textAlign = "left";

        if (cmdCardStatusEl) cmdCardStatusEl.textContent = "✓ Sẵn sàng tải xuống (1200×630px PNG · 100% ảnh cục bộ CORS-Safe)!";

        // Chuẩn bị sẵn Blob + ảnh xem trước ẩn cho Safari iOS (giữ user gesture khi bấm nút Chia sẻ / Lưu Ảnh)
        try {
            const previewImgEl = document.getElementById("cmdCardPreviewImg");
            if (typeof cmdCardCanvasEl.toBlob === "function") {
                cmdCardCanvasEl.toBlob((blob) => {
                    if (!blob) return;
                    window.__elmoLastCmdCardBlob = blob;
                    if (previewImgEl) {
                        try {
                            const dataUrl = cmdCardCanvasEl.toDataURL("image/png");
                            if (dataUrl && dataUrl.startsWith("data:image/")) previewImgEl.src = dataUrl;
                        } catch (_) {}
                    }
                }, "image/png");
            }
        } catch (_) {}
    }

    async function downloadCommanderCardPng() {
        if (!cmdCardCanvasEl) return;
        const cmdName = getSavedCommanderName();
        const slug = cmdName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 24) || "Commander";
        const filename = `Elmo_Commander_Card_${slug}.png`;
        const isMobileTouch = /iP(ad|hone|od)|Android/i.test(navigator.userAgent || "")
            || (typeof navigator !== "undefined" && navigator.maxTouchPoints > 1 && window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
        const isIosSafari = /iP(ad|hone|od)/i.test(navigator.userAgent || "")
            || (typeof navigator !== "undefined" && navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

        const showIosPreviewFallback = (dataUrlOrBlobUrl) => {
            const wrap = document.getElementById("cmdCardIosFallback");
            const img = document.getElementById("cmdCardPreviewImg");
            if (img && dataUrlOrBlobUrl) img.src = dataUrlOrBlobUrl;
            if (wrap) {
                wrap.style.display = "flex";
                wrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
            if (cmdCardStatusEl) {
                cmdCardStatusEl.textContent = "📱 Đã tạo ảnh PNG bên dưới — Nhấn giữ vào ảnh ➔ Lưu vào Ảnh (Save to Photos)!";
            }
        };

        const triggerLink = (href, revokeLater = false) => {
            const a = document.createElement("a");
            a.href = href;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            if (revokeLater) setTimeout(() => URL.revokeObjectURL(href), 2500);
        };

        const getBlobAsync = () => new Promise((resolve) => {
            if (typeof cmdCardCanvasEl.toBlob === "function") {
                cmdCardCanvasEl.toBlob((b) => resolve(b || null), "image/png");
            } else {
                resolve(null);
            }
        });

        try {
            let blob = window.__elmoLastCmdCardBlob || null;
            if (!blob) {
                await renderCommanderCardCanvas();
                blob = window.__elmoLastCmdCardBlob || await getBlobAsync();
            }

            let safeDataUrl = "";
            try { safeDataUrl = cmdCardCanvasEl.toDataURL("image/png"); } catch (_) {}

            // 1. Ưu tiên hộp thoại Chia sẻ / Lưu Ảnh chuẩn hệ thống (iOS / Mobile Web Share Level 2)
            if (isMobileTouch && blob && typeof navigator !== "undefined" && typeof navigator.share === "function" && typeof File !== "undefined") {
                try {
                    const pngFile = new File([blob], filename, { type: "image/png" });
                    if (typeof navigator.canShare === "function" && navigator.canShare({ files: [pngFile] })) {
                        await navigator.share({
                            files: [pngFile],
                            title: "Thẻ Căn Cước Chỉ Huy MBV Elmo",
                            text: `Thẻ Chỉ Huy ${cmdName} — Elmo Armory`,
                        });
                        if (window.__elmoAch) window.__elmoAch.record("commander_card_export", true);
                        notify(`📸 Đã mở hộp thoại Lưu / Chia sẻ Thẻ Chỉ Huy (${filename})!`);
                        return;
                    }
                } catch (shareErr) {
                    if (shareErr && shareErr.name === "AbortError") {
                        showIosPreviewFallback(safeDataUrl || URL.createObjectURL(blob));
                        return;
                    }
                }
            }

            // 2. Fallback an toàn cho Safari iOS (hiển thị ảnh <img> sẵn để nhấn giữ Lưu vào Ảnh)
            if (isIosSafari) {
                showIosPreviewFallback(safeDataUrl || (blob ? URL.createObjectURL(blob) : ""));
                if (window.__elmoAch) window.__elmoAch.record("commander_card_export", true);
                notify("📱 Đã tạo ảnh PNG — Nhấn giữ vào ảnh bên dưới ➔ Lưu vào Ảnh!");
                return;
            }

            // 3. PC / Android trình duyệt hỗ trợ tải file trực tiếp qua Blob
            if (blob) {
                triggerLink(URL.createObjectURL(blob), true);
            } else if (safeDataUrl) {
                triggerLink(safeDataUrl, false);
            }
            if (isMobileTouch && safeDataUrl) showIosPreviewFallback(safeDataUrl);
            if (window.__elmoAch) window.__elmoAch.record("commander_card_export", true);
            notify(`📸 Đã xuất Thẻ Căn Cước Chỉ Huy (${filename}) thành công!`);
        } catch (err) {
            try {
                const fbUrl = cmdCardCanvasEl.toDataURL("image/png");
                showIosPreviewFallback(fbUrl);
                notify("📱 Nhấn giữ trực tiếp vào ảnh bên dưới ➔ Lưu vào Ảnh!");
            } catch (_) {
                notify("⚠️ Trình duyệt không cho phép tải trực tiếp Canvas: " + String(err && err.message ? err.message : err));
            }
        }
    }

    function syncOathHallTabs() {
        if (oathHallPaneEl) oathHallPaneEl.style.display = activeOathHallTab === "hall" ? "flex" : "none";
        if (oathCardPaneEl) oathCardPaneEl.style.display = activeOathHallTab === "card" ? "flex" : "none";
        if (oathHallTabsEl) {
            oathHallTabsEl.querySelectorAll("[data-oath-tab]").forEach((b) => {
                b.classList.toggle("active", b.dataset.oathTab === activeOathHallTab);
            });
        }
        if (activeOathHallTab === "hall") {
            renderOathHallPane();
        } else {
            if (cmdCardNameInputEl) cmdCardNameInputEl.value = getSavedCommanderName();
            renderCommanderCardCanvas();
        }
    }

    function openOathHallModal(defaultTab = "hall") {
        activeOathHallTab = defaultTab === "card" ? "card" : "hall";
        switchMainTab("oath", { oathTab: activeOathHallTab });
        if (window.__elmoAch) window.__elmoAch.record("oath_hall_open", true);
    }

    function closeOathHallModal() {
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio(true);
    }

    if (oathHallTabsEl) {
        oathHallTabsEl.addEventListener("click", (e) => {
            const b = e.target.closest("[data-oath-tab]");
            if (!b) return;
            activeOathHallTab = b.dataset.oathTab === "card" ? "card" : "hall";
            syncOathHallTabs();
            playUiSfx("tab");
        });
    }
    let cmdNameTimer = null;
    if (cmdCardNameInputEl) {
        cmdCardNameInputEl.addEventListener("input", () => {
            window.__elmoLastCmdCardBlob = null;
            saveCommanderName(cmdCardNameInputEl.value);
            clearTimeout(cmdNameTimer);
            cmdNameTimer = setTimeout(() => { renderCommanderCardCanvas(); }, 180);
        });
    }
    if (btnRefreshCmdCardEl) {
        btnRefreshCmdCardEl.addEventListener("click", () => {
            window.__elmoLastCmdCardBlob = null;
            if (cmdCardNameInputEl) saveCommanderName(cmdCardNameInputEl.value);
            renderCommanderCardCanvas();
            playUiSfx("filter");
        });
    }
    if (btnDownloadCmdCardEl) {
        btnDownloadCmdCardEl.addEventListener("click", () => {
            if (cmdCardNameInputEl) saveCommanderName(cmdCardNameInputEl.value);
            downloadCommanderCardPng();
        });
    }
    window.__elmoOpenOathHall = openOathHallModal;

    // === V4.1b: LAZY-LOADER PHÒNG HUẤN LUYỆN & CHIẾN DỊCH TRONG TAB 4 TRẠM ELMO ===
    let arcadeLoadPromise = null;
    let arcadeCampaignPromise = null;

    function loadArcadeCampaignFallbackScript() {
        return new Promise((resolve) => {
            if (window.__ELMO_ARCADE_CAMPAIGN && Array.isArray(window.__ELMO_ARCADE_CAMPAIGN.chapters)) {
                resolve(window.__ELMO_ARCADE_CAMPAIGN);
                return;
            }
            const sc = document.createElement("script");
            sc.src = "assets/data/arcade_campaign_fallback.js?v=4.1d";
            sc.async = true;
            sc.onload = () => resolve(window.__ELMO_ARCADE_CAMPAIGN || null);
            sc.onerror = () => resolve(null);
            document.head.appendChild(sc);
        });
    }

    function ensureArcadeCampaignLoaded() {
        if (window.__ELMO_ARCADE_CAMPAIGN && Array.isArray(window.__ELMO_ARCADE_CAMPAIGN.chapters)) {
            return Promise.resolve(window.__ELMO_ARCADE_CAMPAIGN);
        }
        if (arcadeCampaignPromise) return arcadeCampaignPromise;
        if (location.protocol === "file:") {
            arcadeCampaignPromise = loadArcadeCampaignFallbackScript();
            return arcadeCampaignPromise;
        }
        arcadeCampaignPromise = fetch("assets/data/arcade_campaign.json?v=4.1d")
            .then((resp) => {
                if (!resp.ok) throw new Error("HTTP " + resp.status);
                return resp.json();
            })
            .then((data) => {
                if (data && Array.isArray(data.chapters)) {
                    window.__ELMO_ARCADE_CAMPAIGN = data;
                    return data;
                }
                return loadArcadeCampaignFallbackScript();
            })
            .catch(() => loadArcadeCampaignFallbackScript());
        return arcadeCampaignPromise;
    }
    window.__elmoEnsureArcadeCampaignLoaded = ensureArcadeCampaignLoaded;

    function loadScriptSequential(src) {
        return new Promise((resolve, reject) => {
            const sc = document.createElement("script");
            sc.src = src;
            sc.async = false;
            sc.onload = () => resolve(true);
            sc.onerror = () => reject(new Error("Không thể tải " + src));
            document.head.appendChild(sc);
        });
    }

    function mountArcadeIntoHub(defaultMode = "") {
        if (!arcadeStageHostEl) return;
        if (typeof window.__elmoMountArcade === "function") {
            ensureArcadeCampaignLoaded().finally(() => {
                if (activeMainTab === "hub" && activeHubSub === "arcade" && typeof window.__elmoMountArcade === "function") {
                    window.__elmoMountArcade(arcadeStageHostEl, defaultMode || undefined);
                }
            });
            return;
        }
        if (!arcadeLoadPromise) {
            arcadeStageHostEl.innerHTML = `<div class="hub-loading-box">//// ĐANG NẠP TACTICAL ARCADE V4.1d &amp; CHIẾN DỊCH 6 CHƯƠNG...</div>`;
            const dataP = window.__ELMO_ARCADE_V41B
                ? Promise.resolve(true)
                : loadScriptSequential("assets/data/arcade_v41b_data.js?v=4.1d").catch(() => false);
            const scriptP = dataP.then(() => loadScriptSequential("assets/data/elmo_arcade.js?v=4.1d"));
            arcadeLoadPromise = Promise.all([scriptP, ensureArcadeCampaignLoaded()]);
        }
        arcadeLoadPromise.then(() => {
            if (activeMainTab === "hub" && activeHubSub === "arcade" && typeof window.__elmoMountArcade === "function") {
                window.__elmoMountArcade(arcadeStageHostEl, defaultMode || undefined);
            }
        }).catch((err) => {
            arcadeLoadPromise = null;
            if (arcadeStageHostEl) {
                arcadeStageHostEl.innerHTML = `<div class="hub-loading-box" style="color:#fda4af;">⚠️ ${esc(String(err && err.message ? err.message : err))}</div>`;
            }
            notify("⚠️ " + String(err && err.message ? err.message : err));
        });
    }
    function openArcadeLazy(defaultMode = "voice") {
        switchMainTab("hub", { hubSub: "arcade", arcadeMode: defaultMode });
    }
    window.__elmoLaunchArcade = openArcadeLazy;
    window.__elmoGetOwnedDollIds = function () {
        return Object.keys(state.ownedDolls || {}).filter((k) => Number(state.ownedDolls[k] || 0) > 0);
    };
    window.__elmoGetOwnedWeaponIds = function () {
        return Object.keys(state.ownedWeapons || {}).filter((k) => Number(state.ownedWeapons[k] || 0) > 0).map(Number);
    };
    window.__elmoIsTgmEnabled = function () {
        try {
            return document.body.classList.contains("elmo-tgm-on")
                || localStorage.getItem("elmo_tgm_enabled_v1") === "1"
                || localStorage.getItem("elmo_ln_tgm_v1") === "1";
        } catch (_) {
            return document.body.classList.contains("elmo-tgm-on");
        }
    };
    window.__elmoGetCommanderName = function () {
        try {
            const v = (cmdCardNameInputEl && cmdCardNameInputEl.value) || localStorage.getItem("elmo_commander_name_v1") || "";
            return String(v).trim() || "Chỉ Huy MBV Elmo";
        } catch (_) {
            return "Chỉ Huy MBV Elmo";
        }
    };

    // === SUB-TAB 4: SỔ SƯU TẦM (CHUNKED RENDERING CHỐNG OOM MOBILE: 18 MOBILE / 30 DESKTOP) ===
    let dexFilteredCache = [];
    let dexRenderedCount = 0;
    let dexLoadObserver = null;
    function getDexChunkSize() {
        return (window.innerWidth <= 960) ? 18 : 30;
    }

    function renderDexCardHtml(e) {
        const rColor = RARITY_COLOR[e.rarity] || "#94a3b8";
        const attr = e.kind === "doll" ? `data-dex-doll="${esc(e.id)}"`
            : (e.kind === "weapon" ? `data-dex-wid="${e.id}"` : `data-dex-trash="${esc(e.id)}"`);
        const achApiDex = window.__elmoAch || null;
        const isDorDex = Boolean(e.kind === "doll" && e.id === "doll_doro" && achApiDex && typeof achApiDex.isDorothyFormActive === "function" && achApiDex.isDorothyFormActive());
        const imgCls = e.kind === "doll"
            ? ((e.id === "doll_doro" && !isDorDex) ? "dex-card-img doll-tall doro-contain" : "dex-card-img doll-tall")
            : (e.isDark ? "dex-card-img dark" : "dex-card-img");
        const dObj = e.kind === "doll" ? dollById[e.id] : null;
        const oathRec = (e.kind === "doll" && state.oaths && state.oaths[e.id]) ? state.oaths[e.id] : null;
        let rightTag = (dObj && dObj.gacha_excluded)
            ? `<span style="color:#fbbf24; font-weight:800; font-size:10px;" title="${esc(dObj.obtain_hint || "Thưởng Thành Tựu Arcade")}">🏆 Thưởng Thành Tựu Arcade</span>`
            : `<span style="color:#64748b;">Chưa có</span>`;
        if (e.owned) {
            if (e.kind === "doll" && dObj) {
                rightTag = renderDollUpgradeBadgeHtml(dObj);
            } else if (e.kind === "weapon") {
                rightTag = renderWeaponUpgradeBadgeHtml(e.id);
            } else {
                rightTag = `<span class="dex-count">x${e.count}</span>`;
            }
        }
        const humanBadge = (dObj && dObj.is_human)
            ? `<span style="font-size:9.5px; color:#38bdf8; font-weight:800; margin-right:4px;">${esc(dObj.unit_label || "KỸ SƯ ELMO")} ·</span>`
            : "";
        const nameHtml = oathRec && oathRec.nickname
            ? `${oathRingSvg(12)}${esc(oathRec.nickname)} (${esc(e.name)})`
            : (oathRec ? `${oathRingSvg(12)}${esc(e.name)}` : esc(e.name));
        const hasDexHoverAnim = Boolean(e.kind === "doll" && e.chibiAnimIdle && e.chibiStatic && !isDorDex);
        const showDexPip = Boolean(e.kind === "doll" && e.chibiStatic && !isDorDex && (hasDexHoverAnim || e.showChibiPip));
        const dexChibiPipHtml = showDexPip
            ? `<span class="dex-chibi-pip" aria-hidden="true"><img src="${esc(e.chibiStatic)}" ${hasDexHoverAnim ? `data-static-src="${esc(e.chibiStatic)}" data-anim-src="${esc(e.chibiAnimIdle)}" data-had-idle="0"` : ""} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>`
            : "";
        return `
            <article class="dex-card ${e.owned ? "" : "locked"} ${oathRec ? "oathed" : ""}" style="--rarity-color:${oathRec ? "#f472b6" : rColor}" ${attr} ${hasDexHoverAnim ? 'data-chibi-hover-card="1"' : ""}>
                <div class="${imgCls}"><img src="${esc(e.img)}" alt="${esc(e.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">${dexChibiPipHtml}</div>
                <div class="dex-card-body">
                    <div class="dex-card-name">${nameHtml}</div>
                    <div class="dex-card-meta">
                        <span style="color:${rColor}; font-weight:700;">${humanBadge}${starsText(e.rarity)}</span>
                        ${rightTag}
                    </div>
                </div>
            </article>
        `;
    }

    function updateDexLoadMoreUi() {
        if (dexLoadObserver) {
            try { dexLoadObserver.disconnect(); } catch (_) {}
            dexLoadObserver = null;
        }
        if (!dexLoadMoreWrap) return;
        const remaining = dexFilteredCache.length - dexRenderedCount;
        if (remaining <= 0) {
            dexLoadMoreWrap.style.display = "none";
            dexLoadMoreWrap.innerHTML = "";
            return;
        }
        const step = getDexChunkSize();
        const nextBatch = Math.min(step, remaining);
        dexLoadMoreWrap.style.display = "flex";
        dexLoadMoreWrap.innerHTML = `<button type="button" class="load-more-btn" id="dexLoadMoreBtn">Tải thêm (+${nextBatch}) · Đang hiện ${dexRenderedCount}/${dexFilteredCache.length}</button>`;
        const btn = document.getElementById("dexLoadMoreBtn");
        if (btn) {
            btn.addEventListener("click", () => {
                playUiSfx("filter");
                appendDexChunk();
            });
        }
        if (typeof IntersectionObserver === "function") {
            dexLoadObserver = new IntersectionObserver((entries) => {
                if (entries.some((en) => en.isIntersecting) && gSubDex && !gSubDex.classList.contains("hidden")) {
                    appendDexChunk();
                }
            }, { rootMargin: "320px 0px" });
            dexLoadObserver.observe(dexLoadMoreWrap);
        }
    }

    function appendDexChunk() {
        if (!dexGrid || dexRenderedCount >= dexFilteredCache.length) return;
        const step = getDexChunkSize();
        const slice = dexFilteredCache.slice(dexRenderedCount, dexRenderedCount + step);
        if (!slice.length) return;
        dexGrid.insertAdjacentHTML("beforeend", slice.map(renderDexCardHtml).join(""));
        dexRenderedCount += slice.length;
        updateDexLoadMoreUi();
    }

    function renderDex() {
        if (dexTabDolls) dexTabDolls.textContent = `Nhân Vật (${DOLL_ROSTER.length})`;
        if (dexTabWeapons) dexTabWeapons.textContent = `Vũ Khí Mod (${WEAPONS.length})`;
        if (dexTabTrash) dexTabTrash.textContent = `Phế Liệu FO4 (${FO4_POOL.length})`;

        const ownedDollsCnt = DOLL_ROSTER.filter((d) => (state.ownedDolls[d.id] || 0) > 0).length;
        const ownedModCnt = WEAPONS.filter((w) => (state.ownedWeapons[w.id] || 0) > 0).length;
        const ownedTrashCnt = FO4_POOL.filter((t) => (state.trashDiscovered[t.id] || 0) > 0).length;

        dexDollVal.textContent = `${ownedDollsCnt} / ${DOLL_ROSTER.length} (${Math.round((ownedDollsCnt / Math.max(1, DOLL_ROSTER.length)) * 100)}%)`;
        dexDollBar.style.width = `${(ownedDollsCnt / Math.max(1, DOLL_ROSTER.length)) * 100}%`;
        dexModVal.textContent = `${ownedModCnt} / ${WEAPONS.length} (${Math.round((ownedModCnt / Math.max(1, WEAPONS.length)) * 100)}%)`;
        dexModBar.style.width = `${(ownedModCnt / Math.max(1, WEAPONS.length)) * 100}%`;
        dexTrashVal.textContent = `${ownedTrashCnt} / ${FO4_POOL.length}`;
        dexTrashBar.style.width = `${(ownedTrashCnt / Math.max(1, FO4_POOL.length)) * 100}%`;

        const q = (dexSearchInput.value || "").trim().toLowerCase();
        const entries = [];
        const addDolls = () => DOLL_ROSTER.forEach((d) => {
            const cnt = state.ownedDolls[d.id] || 0;
            const vis = resolveDollChibiVisual(d, false, null);
            entries.push({
                kind: "doll", rarity: d.rarity, owned: cnt > 0, count: cnt, id: d.id,
                name: d.name, sub: d.gfl1_name || d.wclass,
                img: d.full_image_url || d.portrait_url || "", isDark: true,
                chibiStatic: vis.staticSrc,
                chibiAnimIdle: vis.animIdle,
                showChibiPip: Boolean(vis.animIdle || (vis.mode === "gfl2" && vis.staticSrc && dollHasDualChibi(d))),
                haystack: `${d.name} ${d.gfl1_name || ""} ${d.wclass} ${d.game_version}`.toLowerCase(),
            });
        });
        const addWeapons = () => WEAPONS.forEach((w) => {
            const cnt = state.ownedWeapons[w.id] || 0;
            const img = w.weapon_image_url || w.mod_cover_image_url || "";
            entries.push({
                kind: "weapon", rarity: w._gRarity, owned: cnt > 0, count: cnt, id: w.id,
                name: w.display_title || w.raw_heading, sub: w.tdoll_name || w.category_label,
                img, isDark: isDarkImgStage(w, img),
                haystack: `${w.display_title} ${w.tdoll_name || ""} ${w.universe || ""}`.toLowerCase(),
            });
        });
        const addTrash = () => FO4_POOL.forEach((t) => {
            const cnt = state.trashDiscovered[t.id] || 0;
            entries.push({
                kind: "trash", rarity: t.rarity, owned: cnt > 0, count: cnt, id: t.id,
                name: t.name, sub: t.origin, img: t.image, isDark: true,
                haystack: `${t.name} ${t.subtitle} ${t.origin}`.toLowerCase(),
            });
        });

        if (activeDexFilter === "dolls") addDolls();
        else if (activeDexFilter === "weapons") addWeapons();
        else if (activeDexFilter === "trash") addTrash();
        else { addDolls(); addWeapons(); addTrash(); }

        const filtered = entries.filter((e) => {
            if (activeDexFilter === "owned" && !e.owned) return false;
            if (activeDexFilter === "missing" && e.owned) return false;
            if (activeDexFilter === "r5" && e.rarity !== 5) return false;
            if (q && !e.haystack.includes(q)) return false;
            return true;
        });
        filtered.sort((a, b) => (Number(b.owned) - Number(a.owned)) || (b.rarity - a.rarity));

        dexFilteredCache = filtered;
        dexRenderedCount = 0;

        if (!filtered.length) {
            dexGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Chưa có mục phù hợp trong bộ lọc</h3><p>Hãy quay Chiêu Mộ hoặc chế tạo tại Xưởng Chế Tạo Doll nhé!</p></div>`;
            updateDexLoadMoreUi();
            return;
        }
        dexGrid.innerHTML = "";
        appendDexChunk();
    }

    // === SUB-TAB 5: ĐỘI HÌNH 4 NGƯỜI (ELMO TACTICAL SQUAD + SIGNATURE SYNC) ===
    function normMatchKey(s) {
        return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    }
    function isSignatureMatch(doll, weapon) {
        if (!doll || !weapon) return false;
        const wid = Number(weapon.id);
        if (Array.isArray(doll.weapon_ids) && doll.weapon_ids.includes(wid)) return true;
        const dn1 = normMatchKey(doll.name);
        const dn2 = normMatchKey(doll.gfl1_name);
        const wn1 = normMatchKey(weapon.tdoll_name);
        const wn2 = normMatchKey(weapon.tdoll_gfl1_name);
        if (dn1 === "groza" && wn1 === "ots14s") return false;
        if (dn1 === "ots14s" && wn1 === "groza") return false;
        if (wn1 && (wn1 === dn1 || (dn2 && wn1 === dn2))) return true;
        if (wn2 && (wn2 === dn1 || (dn2 && wn2 === dn2))) return true;
        return false;
    }

    function isClassMatch(doll, weapon) {
        if (!doll || !weapon) return false;
        const wc = String(doll.wclass || "").trim().toUpperCase();
        const cat = String(weapon.category || "").trim().toLowerCase();
        if (wc === "HG") return cat === "pistol";
        if (wc === "SMG") return cat === "smg";
        if (wc === "SG") return cat === "shotgun";
        if (wc === "AR") return cat === "rifle" || cat === "energy";
        if (wc === "RF") return cat === "sniper" || cat === "energy";
        if (wc === "MG") return cat === "heavy";
        if (wc === "BLD" || wc === "BLADE" || wc === "MELEE" || doll.id === "doll_krolik" || doll.id === "gfl2_phaetusa") return cat === "melee";
        if (wc.includes("HẬU") || wc.includes("SUPPORT")) return cat === "pistol" || cat === "smg" || cat === "melee";
        return false;
    }

    // === HỆ THỐNG VỊ TRÍ CHIẾN THUẬT BÀN CỜ 4×4 (TACTICAL POSITION EFFECT) ===
    function getTacticalRule(doll) {
        const wc = String((doll && doll.wclass) || "").trim().toUpperCase();
        if (wc === "MG") {
            return {
                key: "MG",
                roleName: "Hỏa Lực Độc Lập",
                cols: [0, 1, 2],
                soloRow: true,
                powerMult: 1.25,
                atkMult: 1.25,
                defMult: 1.0,
                bonusText: "+25% POWER · +25% ATK",
                shortHint: "Cột 1–3 (đứng riêng 1 hàng)",
            };
        }
        if (wc === "RF") {
            return {
                key: "RF",
                roleName: "Hậu Tuyến Xạ Kích",
                cols: [2, 3],
                soloRow: false,
                powerMult: 1.20,
                atkMult: 1.25,
                defMult: 1.0,
                bonusText: "+20% POWER · +25% ATK",
                shortHint: "Cột 3–4",
            };
        }
        if (wc === "AR") {
            return {
                key: "AR",
                roleName: "Trung Tuyến",
                cols: [1, 2],
                soloRow: false,
                powerMult: 1.15,
                atkMult: 1.15,
                defMult: 1.0,
                bonusText: "+15% POWER · +15% ATK",
                shortHint: "Cột 2–3",
            };
        }
        // HG / SG / SMG (và HẬU CẦN / SUPPORT) -> Tiên Phong Cột 1–2
        return {
            key: wc || "HG",
            roleName: "Tiên Phong",
            cols: [0, 1],
            soloRow: false,
            powerMult: 1.15,
            atkMult: 1.0,
            defMult: 1.20,
            bonusText: "+15% POWER · +20% DEF",
            shortHint: "Cột 1–2",
        };
    }

    function evaluateTacticalPosition(doll, slotIdx, squad, posList) {
        const rule = getTacticalRule(doll);
        if (!doll || !Array.isArray(posList) || slotIdx === undefined || slotIdx < 0 || !posList[slotIdx]) {
            return { optimal: false, rule, coord: "", r: 0, c: 0, reason: rule.shortHint };
        }
        const p = posList[slotIdx];
        const ROW_LBL = ["A", "B", "C", "D"];
        const coord = `${ROW_LBL[p.r] || "A"}${(p.c || 0) + 1}`;
        const colOk = rule.cols.includes(p.c);
        let soloOk = true;
        if (rule.soloRow && Array.isArray(squad)) {
            for (let i = 0; i < 4; i++) {
                if (i === slotIdx) continue;
                if (squad[i] && squad[i].dollId && posList[i] && posList[i].r === p.r) {
                    soloOk = false;
                    break;
                }
            }
        }
        const optimal = colOk && soloOk;
        const reason = optimal
            ? `★ ${rule.roleName}`
            : (!colOk ? `Cần ${rule.shortHint}` : "MG cần đứng 1 mình 1 hàng");
        return { optimal, rule, coord, r: p.r, c: p.c, reason };
    }

    function isCellOptimalForMove(slotIdx, targetR, targetC, squad, posList) {
        if (slotIdx < 0 || slotIdx > 3 || !squad || !squad[slotIdx] || !squad[slotIdx].dollId) return false;
        const d = dollById[squad[slotIdx].dollId];
        if (!d) return false;
        const rule = getTacticalRule(d);
        if (!rule.cols.includes(targetC)) return false;
        if (!rule.soloRow) return true;
        const cur = posList[slotIdx];
        const simPos = posList.map((p) => ({ r: p.r, c: p.c }));
        const occIdx = simPos.findIndex((p, idx) => idx !== slotIdx && squad[idx] && squad[idx].dollId && p.r === targetR && p.c === targetC);
        if (occIdx >= 0 && cur) {
            simPos[occIdx] = { r: cur.r, c: cur.c };
        }
        simPos[slotIdx] = { r: targetR, c: targetC };
        for (let i = 0; i < 4; i++) {
            if (i === slotIdx) continue;
            if (squad[i] && squad[i].dollId && simPos[i] && simPos[i].r === targetR) {
                return false;
            }
        }
        return true;
    }

    function computeOptimalSquadPositions(squad) {
        // Rải 4 bé sang 4 hàng A/B/C/D khác nhau & ưu tiên cột tối ưu ít trùng nhau (tránh xếp thẳng 1 cột dọc che tên!)
        const defaults = makeDefaultSquadPositions();
        if (!Array.isArray(squad)) return defaults;
        const out = defaults.map((p) => ({ r: p.r, c: p.c }));
        const usedColsCount = [0, 0, 0, 0];
        for (let i = 0; i < 4; i++) {
            const sl = squad[i];
            const d = sl && sl.dollId ? dollById[sl.dollId] : null;
            const r = i;
            if (!d) {
                out[i] = { r, c: defaults[i].c };
                continue;
            }
            const rule = getTacticalRule(d);
            const sortedCols = rule.cols.slice().sort((a, b) => (usedColsCount[a] - usedColsCount[b]) || (a - b));
            const chosenC = sortedCols[0];
            usedColsCount[chosenC] += 1;
            out[i] = { r, c: chosenC };
        }
        return sanitizeSquadPosList(out);
    }

    function assignOptimalSlotPosition(sqIdx, slotIdx) {
        const squad = state.squads[sqIdx] || makeEmptySquad();
        const posList = sanitizeSquadPosList(state.squadPositions[sqIdx]);
        const sl = squad[slotIdx];
        const d = sl && sl.dollId ? dollById[sl.dollId] : null;
        if (!d) return;
        const rule = getTacticalRule(d);
        const occupiedRows = new Set();
        const usedCells = new Set();
        const colCounts = [0, 0, 0, 0];
        for (let i = 0; i < 4; i++) {
            if (i === slotIdx || !squad[i] || !squad[i].dollId) continue;
            occupiedRows.add(posList[i].r);
            usedCells.add(`${posList[i].r},${posList[i].c}`);
            colCounts[posList[i].c] = (colCounts[posList[i].c] || 0) + 1;
        }
        // Ưu tiên hàng riêng chưa có ai (ưu tiên r === slotIdx trước) + cột tối ưu ít người nhất
        const prefRows = [slotIdx, 0, 1, 2, 3].filter((v, idx, arr) => arr.indexOf(v) === idx);
        const freeRows = prefRows.filter((r) => !occupiedRows.has(r));
        const rowOrder = freeRows.length ? freeRows : prefRows;
        const sortedCols = rule.cols.slice().sort((a, b) => (colCounts[a] - colCounts[b]) || (a - b));
        let chosen = null;
        for (const r of rowOrder) {
            for (const c of sortedCols) {
                if (!usedCells.has(`${r},${c}`)) {
                    chosen = { r, c };
                    break;
                }
            }
            if (chosen) break;
        }
        if (chosen) {
            posList[slotIdx] = chosen;
            state.squadPositions[sqIdx] = sanitizeSquadPosList(posList);
        }
    }

    function calcSquadSlotStats(slot, slotIdx = -1, squad = null, posList = null) {
        const d = slot && slot.dollId ? dollById[slot.dollId] : null;
        const w = slot && slot.weaponId ? weaponById[Number(slot.weaponId)] : null;
        if (!d) return { atk: 0, def: 0, tech: 0, power: 0, sigSync: false, classSync: false, posEval: null };
        const dType = getDollUpgType(d);
        const dLvl = getDollLevel(d);
        const maxL = getDollMaxLevel(d);
        const normLvl = dType === "gfl1" ? (dLvl - 1) / Math.max(1, maxL - 1) : (dLvl / Math.max(1, maxL));
        const rMult = d.rarity === 5 ? 1.25 : 1.0;
        const cls = String(d.wclass || "").toUpperCase();

        let atk = Math.round((cls.includes("RF") || cls.includes("MG") || cls.includes("AR") ? 420 : 340) * rMult * (1 + normLvl * 0.62));
        let def = Math.round((cls.includes("SG") || cls.includes("SMG") || cls.includes("BULWARK") ? 380 : 250) * rMult * (1 + normLvl * 0.54));
        let tech = Math.round((cls.includes("HG") || cls.includes("SUPPORT") || cls.includes("HẬU") ? 410 : 300) * rMult * (1 + normLvl * 0.58));

        if (state.oaths && state.oaths[d.id]) {
            atk = Math.round(atk * 1.08);
            def = Math.round(def * 1.08);
            tech = Math.round(tech * 1.08);
        }
        if (w) {
            const wLvl = getWeaponLevel(w.id);
            const wR = w._gRarity === 5 ? 1.28 : 1.0;
            atk += Math.round(230 * wR * (1 + (wLvl - 1) * 0.16));
            def += Math.round(75 * wR * (1 + (wLvl - 1) * 0.12));
            tech += Math.round(145 * wR * (1 + (wLvl - 1) * 0.14));
        }

        // Thưởng vị trí chiến thuật bàn cờ 4×4 (Tactical Position Effect)
        const posEval = (slotIdx >= 0 && Array.isArray(posList))
            ? evaluateTacticalPosition(d, slotIdx, squad, posList)
            : null;
        if (posEval && posEval.optimal) {
            if (posEval.rule.atkMult > 1) atk = Math.round(atk * posEval.rule.atkMult);
            if (posEval.rule.defMult > 1) def = Math.round(def * posEval.rule.defMult);
        }

        const sigSync = isSignatureMatch(d, w);
        const classSync = !sigSync && isClassMatch(d, w);
        let power = Math.round(atk * 1.55 + def * 1.25 + tech * 1.35);
        if (sigSync) {
            power = Math.round(power * 1.75);
        } else if (classSync) {
            power = Math.round(power * 1.50);
        }
        if (posEval && posEval.optimal && posEval.rule.powerMult > 1) {
            power = Math.round(power * posEval.rule.powerMult);
        }
        return { atk, def, tech, power, sigSync, classSync, posEval };
    }

    function toggleSquadLineRole(slotIdx) {
        if (patrolRunning) return;
        const sqIdx = Math.max(0, Math.min(2, state.activeSquadIdx || 0));
        const squad = state.squads[sqIdx] || makeEmptySquad();
        const posList = sanitizeSquadPosList(state.squadPositions[sqIdx]);
        const sl = squad[slotIdx];
        const d = sl && sl.dollId ? dollById[sl.dollId] : null;
        if (!d) return;

        const cur = posList[slotIdx] || { r: slotIdx, c: 0 };
        const wantFront = cur.c > 1; // Đang HẬU (c 2-3) -> chuyển TIỀN (c 0-1), và ngược lại
        const rule = getTacticalRule(d);
        const prefCols = wantFront ? [0, 1] : [2, 3];
        // Ưu tiên cột vừa khớp TIỀN/HẬU vừa nằm trong rule.cols để giữ ★4/4 khi khớp lớp!
        const orderedCols = prefCols.slice().sort((a, b) => (rule.cols.includes(b) ? 1 : 0) - (rule.cols.includes(a) ? 1 : 0));
        const usedCells = new Set();
        for (let i = 0; i < 4; i++) {
            if (i === slotIdx || !squad[i] || !squad[i].dollId) continue;
            usedCells.add(`${posList[i].r},${posList[i].c}`);
        }
        const prefRows = [cur.r, slotIdx, 0, 1, 2, 3].filter((v, idx, arr) => arr.indexOf(v) === idx);
        let chosen = null;
        for (const c of orderedCols) {
            for (const r of prefRows) {
                if (!usedCells.has(`${r},${c}`)) { chosen = { r, c }; break; }
            }
            if (chosen) break;
        }
        if (chosen) {
            posList[slotIdx] = chosen;
            state.squadPositions[sqIdx] = sanitizeSquadPosList(posList);
            saveState();
            renderSquad();
            const posEval = evaluateTacticalPosition(d, slotIdx, squad, state.squadPositions[sqIdx]);
            playUiSfx(posEval.optimal ? "grid_optimal" : "grid_place");
        }
    }

    function renderSquad() {
        if (!baFormationRow || !squadSummaryBar) return;
        renderSquadBgPicker();
        const sqIdx = Math.max(0, Math.min(2, state.activeSquadIdx || 0));
        const squad = state.squads[sqIdx] || makeEmptySquad();
        let posList = sanitizeSquadPosList(state.squadPositions[sqIdx]);
        if (new Set(posList.map((p) => p.c)).size <= 1) {
            posList = computeOptimalSquadPositions(squad);
            state.squadPositions[sqIdx] = posList;
        }
        if (squadPresetTabs) {
            const nowMs = Date.now();
            const sqCdMap = (state.expMeta && state.expMeta.squadCooldowns && typeof state.expMeta.squadCooldowns === "object")
                ? state.expMeta.squadCooldowns : {};
            squadPresetTabs.querySelectorAll("[data-squad-idx]").forEach((btn) => {
                const idxNum = Number(btn.dataset.squadIdx);
                const cdRec = sqCdMap[String(idxNum)];
                const isMaint = Boolean(cdRec && Number(cdRec.until || 0) > nowMs);
                btn.classList.toggle("active", idxNum === sqIdx);
                btn.classList.toggle("is-maint", isMaint);
                let badge = btn.querySelector(".ba-unit-maint-badge");
                if (isMaint) {
                    if (!badge) {
                        badge = document.createElement("em");
                        badge.className = "ba-unit-maint-badge";
                        badge.textContent = "🔧";
                        btn.appendChild(badge);
                    }
                    badge.title = "Đang bảo trì tại xưởng Elmo";
                } else if (badge) {
                    badge.remove();
                }
            });
        }
        let totAtk = 0, totDef = 0, totTech = 0, totPow = 0, optCnt = 0;
        const slotStats = squad.map((sl, i) => {
            const st = calcSquadSlotStats(sl, i, squad, posList);
            totAtk += st.atk; totDef += st.def; totTech += st.tech; totPow += st.power;
            if (st.posEval && st.posEval.optimal) optCnt += 1;
            return st;
        });

        squadSummaryBar.innerHTML = `
            <span class="squad-stat-chip power" title="Tổng Lực Chiến Đội Hình">⚡ PWR <strong>${totPow.toLocaleString("vi-VN")}</strong></span>
            <span class="squad-stat-chip" title="Tổng Tấn Công">ATK <strong style="color:#fb923c;">${totAtk.toLocaleString("vi-VN")}</strong></span>
            <span class="squad-stat-chip" title="Tổng Phòng Thủ">DEF <strong style="color:#38bdf8;">${totDef.toLocaleString("vi-VN")}</strong></span>
            <span class="squad-stat-chip" title="Tổng Công Nghệ">TECH <strong style="color:#34d399;">${totTech.toLocaleString("vi-VN")}</strong></span>
            <span class="squad-stat-chip" title="Đồng bộ vị trí tối ưu Tiền/Hậu"><strong style="color:${optCnt ? "#34d399" : "#94a3b8"};">★${optCnt}/4</strong></span>
        `;

        const achApiSq = window.__elmoAch || null;
        const dorothyFormOn = Boolean(achApiSq && typeof achApiSq.isDorothyFormActive === "function" && achApiSq.isDorothyFormActive());
        const dorProf = (dorothyFormOn && achApiSq && achApiSq.dorothyProfile) ? achApiSq.dorothyProfile : null;
        const dorothyReady = isDorothyUnlockedSafe();

        baFormationRow.innerHTML = squad.map((sl, i) => {
            const d = (sl.dollId && isCombatEligibleDoll(sl.dollId)) ? dollById[sl.dollId] : null;
            const w = sl.weaponId ? weaponById[Number(sl.weaponId)] : null;
            const st = slotStats[i];

            if (!d) {
                return `
                    <div class="ba-unit-slot is-empty" data-pick-doll="${i}" role="button" tabindex="0" title="Bấm để thêm T-Doll vào vị trí #0${i + 1}">
                        <div class="ba-unit-stage-area">
                            <div class="ba-empty-silhouette">
                                <span class="ba-empty-plus">+</span>
                                <span class="ba-empty-lbl">Thêm Doll</span>
                            </div>
                        </div>
                        <div class="ba-unit-plate is-empty">
                            <span class="ba-empty-slotno">VỊ TRÍ #0${i + 1} · TRỐNG</span>
                        </div>
                    </div>
                `;
            }

            const oathRec = state.oaths && state.oaths[d.id] ? state.oaths[d.id] : null;
            const isDorForm = Boolean(d.id === "doll_doro" && dorProf);
            const showDorothyReadyBadge = Boolean(d.id === "doll_doro" && dorothyReady);
            const sqVis = resolveDollChibiVisual(d, isDorForm, dorProf);
            const chibiSrc = sqVis.displaySrc || sqVis.staticSrc || d.chibi_url || "";
            const imgCls = sqVis.useAnim ? "is-webp-anim" : (sqVis.hadIdleCss ? "idle-anim" : "");
            const cardName = isDorForm ? "✨ Dorothy" : (oathRec && oathRec.nickname ? oathRec.nickname : d.name);
            const dType = getDollUpgType(d);
            const dLvl = getDollLevel(d);
            const lvlShort = dType === "gfl1" ? `x${dLvl}` : (dType === "nikke" ? `LB${dLvl}` : `V${dLvl}`);
            const posCol = (posList[i] && typeof posList[i].c === "number") ? posList[i].c : 0;
            const isFrontLine = posCol <= 1;
            const isOpt = Boolean(st.posEval && st.posEval.optimal);
            const wImg = w ? (w.weapon_image_url || w.mod_cover_image_url || "") : "";
            const skOverride = (window.__ELMO_EXPEDITION_DATA && window.__ELMO_EXPEDITION_DATA.skillsByDollId)
                ? window.__ELMO_EXPEDITION_DATA.skillsByDollId[d.id]
                : null;
            const perkKey = String((skOverride && skOverride.perkKey) || d.perk_common_key || "Gun Nut");
            const perkSlug = String((skOverride && skOverride.perkSlug) || perkKey.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "gun_nut");
            const perkIconSrc = (skOverride && skOverride.perkIcon) || `assets/patrol/perks/${perkSlug}.webp`;
            const delay = (i * 0.28).toFixed(2);

            return `
                <div class="ba-unit-slot ${st.sigSync ? "sig-sync" : (st.classSync ? "class-sync" : "")} ${isOpt ? "is-optimal" : ""}">
                    <div class="ba-unit-stage-area" data-pick-doll="${i}" title="Chạm để đổi Nhân Vật vị trí #0${i + 1}">
                        ${showDorothyReadyBadge ? `<span class="ba-dorothy-badge">✨ DOROTHY SẴN SÀNG</span>` : ""}
                        <div class="ba-unit-shadow"></div>
                        <img class="ba-chibi-hero ${imgCls}" style="animation-delay:${delay}s" src="${esc(chibiSrc)}"
                             ${sqVis.animIdle ? `data-chibi-auto="1" data-static-src="${esc(sqVis.staticSrc)}" data-anim-src="${esc(sqVis.animIdle)}" data-had-idle="${sqVis.hadIdleCss ? "1" : "0"}"` : ""}
                             alt="${esc(cardName)}" decoding="async" referrerpolicy="no-referrer"
                             onerror="if(this.dataset.fb)return;this.dataset.fb='1';this.src='${esc(d.chibi_url || d.portrait_url || "")}';">
                    </div>
                    <div class="ba-unit-plate">
                        <div class="ba-plate-top">
                            <button type="button" class="ba-line-toggle ${isFrontLine ? "front" : "back"} ${isOpt ? "opt" : ""}" data-toggle-line="${i}" title="Bấm 1 chạm để đổi Tiền Tuyến (Cột 1–2) ⇄ Hậu Tuyến (Cột 3–4)${isOpt ? " · Đang ở tuyến tối ưu ★" : ""}">
                                ${isOpt ? "★ " : ""}${isFrontLine ? "TIỀN ⇄" : "HẬU ⇄"}
                            </button>
                            <span class="ba-plate-cls">${esc(d.wclass)} · ${esc(lvlShort)}</span>
                            <button type="button" class="ba-plate-clear" data-clear-slot="${i}" title="Gỡ ô #0${i + 1}" aria-label="Gỡ ô #0${i + 1}">&times;</button>
                        </div>
                        <div class="ba-plate-name" data-pick-doll="${i}" title="${esc(cardName)} — Chạm để đổi Doll">
                            ${oathRec ? oathRingSvg(10) : ""}<span>${esc(cardName)}</span>
                        </div>
                        <button type="button" class="ba-plate-weap ${st.sigSync ? "sig" : ""}" data-pick-weap="${i}" title="${w ? `Đổi vũ khí · ${esc(w.display_title)}` : "Chạm để gắn vũ khí"}">
                            ${w ? `<span class="sq-mini-weap-ico"><img src="${esc(wImg)}" alt="" loading="lazy" decoding="async"></span><span class="ba-weap-rlvl">R${getWeaponLevel(w.id)}</span>` : ""}
                            <span class="ba-weap-name">${w ? esc(w.display_title) : "+ Gắn vũ khí"}</span>
                        </button>
                        <div class="ba-plate-foot">
                            <span class="ba-plate-pwr">PWR ${st.power.toLocaleString("vi-VN")}${st.sigSync ? " ★" : ""}</span>
                            <button type="button" class="sq-mini-perk-badge" data-perk-zoom="${esc(perkSlug)}" title="Unique Perk Vault Girl: ${esc(perkKey)} (Bấm phóng to)">
                                <img class="vg-perk-ico" src="${esc(perkIconSrc)}" alt="${esc(perkKey)}" decoding="async">
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join("");

        renderHud();
        if (window.__elmoPatrol && typeof window.__elmoPatrol.onSquadUpdated === "function") {
            window.__elmoPatrol.onSquadUpdated();
        }
    }

    function renderSquadBgPicker() {
        if (!squadBgPicker) return;
        const activeId = state.squadStageBg || "elmo_deck";
        const activeBg = SQUAD_STAGE_BGS.find((b) => b.id === activeId) || SQUAD_STAGE_BGS[0];
        if (squad3dBgImg && activeBg) {
            squad3dBgImg.src = activeBg.img;
            squad3dBgImg.alt = activeBg.label;
        }
        squadBgPicker.innerHTML = SQUAD_STAGE_BGS.map((bg) => `
            <option value="${esc(bg.id)}" ${bg.id === activeBg.id ? "selected" : ""}>${esc(bg.label)}</option>
        `).join("");
        squadBgPicker.value = activeBg.id;
    }

    function renderSquad3dStage() {
        renderSquad();
    }

    function openSquadPicker(kind, slotIdx) {
        const sq = state.squads[state.activeSquadIdx] || makeEmptySquad();
        if (kind === "weapon" && !sq[slotIdx].dollId) {
            notify("Hãy chọn Nhân vật cho vị trí này trước khi gắn Vũ khí!");
            return;
        }
        squadPickerCtx = { kind, slotIdx };
        squadPickerSearch.value = "";
        renderSquadPicker();
        squadPickerModal.classList.add("open");
        playUiSfx("modal_open");
    }

    function renderSquadPicker() {
        if (!squadPickerCtx || !squadPickerGrid) return;
        const { kind, slotIdx } = squadPickerCtx;
        const sq = state.squads[state.activeSquadIdx] || makeEmptySquad();
        const q = (squadPickerSearch.value || "").trim().toLowerCase();

        if (kind === "doll") {
            squadPickerKicker.textContent = `ĐỘI ${state.activeSquadIdx + 1} · VỊ TRÍ #0${slotIdx + 1} · T-DOLL ĐÃ SỞ HỮU (100% ICON CHIBI)`;
            squadPickerTitle.textContent = "CHỌN T-DOLL RA TRẬN";
            const usedIds = new Set(sq.map((s, idx) => (idx === slotIdx ? "" : s.dollId)).filter(Boolean));
            const list = DOLL_ROSTER.filter((d) => isCombatEligibleDoll(d.id) && (state.ownedDolls[d.id] || 0) > 0 && (!q || `${d.name} ${d.gfl1_name || ""} ${d.wclass}`.toLowerCase().includes(q)));
            list.sort((a, b) => (b.rarity - a.rarity) || (getDollLevel(b) - getDollLevel(a)) || a.name.localeCompare(b.name));
            if (!list.length) {
                squadPickerGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Chưa có Nhân Vật nào được sở hữu</h3><p>Hãy quay tab Chiêu Mộ hoặc chế tạo tại Xưởng Chế Tạo Doll trước nhé!</p></div>`;
                return;
            }
            squadPickerGrid.innerHTML = list.map((d) => {
                const used = usedIds.has(d.id);
                const oath = state.oaths && state.oaths[d.id];
                const chibiIcon = d.chibi_gfl1_static || d.chibi_gfl2_static || d.chibi_url || d.portrait_url || "";
                return `
                    <div class="sel5-card squad-picker-card ${used ? "used-pick" : ""}">
                        <div class="sel5-img chibi-pick"><img src="${esc(chibiIcon)}" alt="${esc(d.name)}" loading="lazy" referrerpolicy="no-referrer" decoding="async"></div>
                        <div class="sel5-name">${oath ? oathRingSvg(12) : ""}${esc(d.name)}</div>
                        <div style="font-family:var(--font-mono); font-size:9.5px; color:#34d399;">${starsText(d.rarity)} · ${esc(formatDollLevel(d, true))} · ${esc(d.wclass)}</div>
                        <button type="button" class="sel5-claim" data-sq-pick-doll="${esc(d.id)}" ${used ? "disabled" : ""}>${used ? "Đang ở ô khác" : "Chọn vào đội"}</button>
                    </div>
                `;
            }).join("");
            return;
        }

        const slotDoll = dollById[sq[slotIdx].dollId];
        squadPickerKicker.textContent = `ĐỘI ${state.activeSquadIdx + 1} · VŨ KHÍ CHO ${(slotDoll ? slotDoll.name : "").toUpperCase()} (${slotDoll ? slotDoll.wclass : ""})`;
        squadPickerTitle.textContent = "CHỌN VŨ KHÍ TRANG BỊ (👑 TRẤN +75% · ★ ĐÚNG LỚP +50%)";
        const usedWids = new Set(sq.map((s, idx) => (idx === slotIdx ? 0 : Number(s.weaponId || 0))).filter(Boolean));
        const list = WEAPONS.filter((w) => (state.ownedWeapons[w.id] || 0) > 0 && (!q || `${w.display_title} ${w.tdoll_name || ""} ${w.category_label || ""}`.toLowerCase().includes(q)));
        const matchTier = (w) => (isSignatureMatch(slotDoll, w) ? 2 : (isClassMatch(slotDoll, w) ? 1 : 0));
        list.sort((a, b) => (matchTier(b) - matchTier(a)) || (b._gRarity - a._gRarity) || (getWeaponLevel(b.id) - getWeaponLevel(a.id)));
        if (!list.length) {
            squadPickerGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Chưa có Vũ Khí nào trong kho</h3><p>Hãy quay Banner Vũ Khí hoặc mở Vault-Tec Lunchbox để trang bị cho đội hình nhé!</p></div>`;
            return;
        }
        squadPickerGrid.innerHTML = list.map((w) => {
            const used = usedWids.has(w.id);
            const sig = isSignatureMatch(slotDoll, w);
            const clsOk = !sig && isClassMatch(slotDoll, w);
            const img = w.weapon_image_url || w.mod_cover_image_url || "";
            const dk = isDarkImgStage(w, img) ? "dark" : "";
            const cardCls = sig ? "sig-pick" : (clsOk ? "class-pick" : "");
            const metaColor = sig ? "#fde047" : (clsOk ? "#38bdf8" : "#94a3b8");
            const bonusTag = sig ? " · 👑 TRẤN +75%" : (clsOk ? " · ★ ĐÚNG LỚP +50%" : "");
            const btnTxt = used ? "Đang dùng ở ô khác" : (sig ? "👑 Trang bị Trấn (+75%)" : (clsOk ? "★ Đúng lớp (+50%)" : "Trang bị"));
            return `
                <div class="sel5-card squad-picker-card ${cardCls} ${used ? "used-pick" : ""}">
                    <div class="sel5-img ${dk}"><img src="${esc(img)}" alt="${esc(w.display_title)}" loading="lazy" referrerpolicy="no-referrer" decoding="async"></div>
                    <div class="sel5-name">${sig ? "👑 " : (clsOk ? "★ " : "")}${esc(w.display_title)}</div>
                    <div style="font-family:var(--font-mono); font-size:9.5px; color:${metaColor};">${starsText(w._gRarity)} · R${getWeaponLevel(w.id)}${bonusTag}</div>
                    <button type="button" class="sel5-claim" data-sq-pick-weap="${w.id}" ${used ? "disabled" : ""}>${btnTxt}</button>
                </div>
            `;
        }).join("");
    }

    function autoFillBestSquad() {
        const ownedD = DOLL_ROSTER.filter((d) => isCombatEligibleDoll(d.id) && (state.ownedDolls[d.id] || 0) > 0);
        if (!ownedD.length) { notify("Bạn chưa sở hữu Nhân Vật nào để tự xếp đội hình!"); return; }
        const ownedW = WEAPONS.filter((w) => (state.ownedWeapons[w.id] || 0) > 0);
        ownedD.sort((a, b) => calcSquadSlotStats({ dollId: b.id, weaponId: 0 }).power - calcSquadSlotStats({ dollId: a.id, weaponId: 0 }).power);
        const top4 = ownedD.slice(0, 4);
        const usedW = new Set();
        const nextSq = makeEmptySquad();
        top4.forEach((d, idx) => {
            const availW = ownedW.filter((w) => !usedW.has(w.id));
            const tier = (w) => (isSignatureMatch(d, w) ? 2 : (isClassMatch(d, w) ? 1 : 0));
            availW.sort((a, b) => (tier(b) - tier(a)) || (b._gRarity - a._gRarity) || (getWeaponLevel(b.id) - getWeaponLevel(a.id)));
            const pickW = availW[0] || null;
            if (pickW) usedW.add(pickW.id);
            nextSq[idx] = { dollId: d.id, weaponId: pickW ? pickW.id : 0 };
        });
        state.squads[state.activeSquadIdx] = nextSq;
        state.squadPositions[state.activeSquadIdx] = computeOptimalSquadPositions(nextSq);
        saveState();
        renderSquad();
        playUiSfx("grid_optimal");
        notify(`⚡ Đã tự động xếp Đội ${state.activeSquadIdx + 1} mạnh nhất & rải vị trí tối ưu 4×4 (Trấn +75% · Đúng lớp +50% · Vị trí +15–25%)!`);
    }

    // === MODAL ĐỔI 5★ TỰ CHỌN (300 MẢNH · MỐC 260 STANDARD · VÉ CHỌN ĐẶC BIỆT 5★ XƯỞNG HẬU CẦN) ===
    function renderCore5Selector() {
        const isFree260 = core5ClaimMode === "milestone260";
        const isExpSpecial5 = core5ClaimMode === "expedition_special_5";
        const isDualTabs = isFree260 || isExpSpecial5;
        const isDollPick = isDualTabs ? (m260Tab !== "weapon") : (core5ClaimMode === "cores_doll");
        const avail260 = Math.floor(state.standardTotalPulls / 260) - state.standard260Claimed;
        const curMonthK = getYearMonthKey();
        const monthlyMap = (state.expMeta && state.expMeta.logisticsPurchases && state.expMeta.logisticsPurchases.monthly && state.expMeta.logisticsPurchases.monthly[curMonthK]) || {};
        const expSpecialUsed = Number(monthlyMap.special_5_selector || 0) >= 1;
        const curScrap = Number((state.expMeta && state.expMeta.techScrap) || 0);

        if (gStdDollBtn) gStdDollBtn.textContent = `Nhân Vật (${standardDolls5.length} Standard 5★)`;
        if (gStdWeapBtn) gStdWeapBtn.textContent = `Vũ Khí (${standardWeapons5.length} Standard 5★)`;
        if (m260DollTabBtn) m260DollTabBtn.textContent = isExpSpecial5
            ? `Tất cả Doll 5★ (${dollPool5.length})`
            : `${standardDolls5.length} Nhân Vật 5★`;
        if (m260WeapTabBtn) m260WeapTabBtn.textContent = isExpSpecial5
            ? `Tất cả Vũ Khí 5★ (${weaponPool5.length})`
            : `${standardWeapons5.length} Vũ Khí 5★`;

        core5M260Tabs.style.display = isDualTabs ? "inline-flex" : "none";
        if (isDualTabs) {
            core5M260Tabs.querySelectorAll("[data-m260-tab]").forEach((btn) => {
                btn.classList.toggle("active", btn.dataset.m260Tab === m260Tab);
            });
        }
        if (isExpSpecial5) {
            core5SubKicker.textContent = `XƯỞNG HẬU CẦN ELMO · 350 TECH SCRAP · GIỚI HẠN 1/THÁNG ${curMonthK} (HIỆN CÓ: ${curScrap} SCRAP)`;
            core5HeadTitle.textContent = isDollPick
                ? `🎟️ VÉ CHỌN ĐẶC BIỆT 5★ TỰ DO — CHỌN BẤT KỲ 1 TRONG ${dollPool5.length} NHÂN VẬT 5★`
                : `🎟️ VÉ CHỌN ĐẶC BIỆT 5★ TỰ DO — CHỌN BẤT KỲ 1 TRONG ${weaponPool5.length} VŨ KHÍ 5★ MOD`;
        } else if (isFree260) {
            core5SubKicker.textContent = `MỐC STANDARD 260 LƯỢT · MIỄN PHÍ (CÒN ${Math.max(0, avail260)} LƯỢT CHỌN)`;
            core5HeadTitle.textContent = isDollPick
                ? `MỐC 260 — CHỌN 1 TRONG ${standardDolls5.length} STANDARD DOLL 5★`
                : `MỐC 260 — CHỌN 1 TRONG ${standardWeapons5.length} STANDARD WEAPON 5★`;
        } else if (isDollPick) {
            core5SubKicker.textContent = `TRADING POST · 300 MẢNH / NHÂN VẬT (HIỆN CÓ: ${state.cores} MẢNH)`;
            core5HeadTitle.textContent = "ĐỔI THẲNG 1 NHÂN VẬT 5★ TỰ CHỌN (300 MẢNH)";
        } else {
            core5SubKicker.textContent = `TRADING POST · 300 MẢNH / VŨ KHÍ (HIỆN CÓ: ${state.cores} MẢNH)`;
            core5HeadTitle.textContent = "ĐỔI THẲNG 1 VŨ KHÍ 5★ TỰ CHỌN (300 MẢNH)";
        }

        const q = (core5Search.value || "").trim().toLowerCase();
        const canClaim = isExpSpecial5
            ? (!expSpecialUsed && curScrap >= 350)
            : (isFree260 ? (avail260 > 0) : (state.cores >= 300));
        const claimBtnLabel = isExpSpecial5
            ? (expSpecialUsed ? "Đã đổi tháng này" : (canClaim ? "🎟️ Chọn nhận (350 Scrap)" : "Cần 350 Tech Scrap"))
            : (isFree260 ? (canClaim ? "Nhận miễn phí (Mốc 260)" : "Đã nhận hết") : (canClaim ? "Đổi ngay (300 Mảnh)" : "Cần 300 Mảnh"));

        if (isDollPick) {
            const base = isFree260 ? standardDolls5 : dollPool5;
            const list = base.filter((d) => !q || `${d.name} ${d.gfl1_name || ""} ${d.wclass} ${d.game_version || ""}`.toLowerCase().includes(q));
            list.sort((a, b) => ((state.ownedDolls[a.id] ? 1 : 0) - (state.ownedDolls[b.id] ? 1 : 0)) || a.name.localeCompare(b.name));
            core5Grid.innerHTML = list.map((d) => {
                const owned = state.ownedDolls[d.id] || 0;
                const isLocalUrl = (u) => Boolean(u && !/^https?:/i.test(String(u)));
                const cardImg = isLocalUrl(d.full_image_url)
                    ? d.full_image_url
                    : (isLocalUrl(d.portrait_url) ? d.portrait_url : (isLocalUrl(d.chibi_url) ? d.chibi_url : (d.full_image_url || d.portrait_url || "")));
                return `
                    <div class="sel5-card">
                        <div class="sel5-img doll-tall"><img src="${esc(cardImg)}" alt="${esc(d.name)}" loading="lazy" referrerpolicy="no-referrer" decoding="async"></div>
                        <div class="sel5-name">${esc(d.name)}</div>
                        <div style="font-family:var(--font-mono); font-size:9.5px; color:${owned ? "#34d399" : "#fbbf24"};">
                            ${esc(d.game_version)} · ${esc(d.wclass)} · ${owned ? `${esc(formatDollLevel(d, true))} (x${owned})` : "Chưa có"}
                        </div>
                        <button type="button" class="sel5-claim" data-claim-doll="${esc(d.id)}" ${canClaim ? "" : "disabled"}>
                            ${claimBtnLabel}
                        </button>
                    </div>
                `;
            }).join("");
            return;
        }

        const baseW = isFree260 ? standardWeapons5 : weaponPool5;
        const list = baseW.filter((w) => !q || `${w.display_title} ${w.tdoll_name || ""} ${w.universe || ""}`.toLowerCase().includes(q));
        list.sort((a, b) => ((state.ownedWeapons[a.id] ? 1 : 0) - (state.ownedWeapons[b.id] ? 1 : 0)) || (a.id - b.id));
        core5Grid.innerHTML = list.map((w) => {
            const isLocalUrl = (u) => Boolean(u && !/^https?:/i.test(String(u)));
            const img = isLocalUrl(w.weapon_image_url)
                ? w.weapon_image_url
                : (isLocalUrl(w.mod_cover_image_url) ? w.mod_cover_image_url : (w.weapon_image_url || w.mod_cover_image_url || ""));
            const dk = isDarkImgStage(w, img) ? "dark" : "";
            const owned = state.ownedWeapons[w.id] || 0;
            return `
                <div class="sel5-card">
                    <div class="sel5-img ${dk}"><img src="${esc(img)}" alt="${esc(w.display_title)}" loading="lazy" referrerpolicy="no-referrer" decoding="async"></div>
                    <div class="sel5-name">${esc(w.display_title)}</div>
                    <div style="font-family:var(--font-mono); font-size:9.5px; color:${owned ? "#34d399" : "#fbbf24"};">
                        ${esc(w.tdoll_name || UNIVERSE_LABELS[w.universe] || "5★")} · ${owned ? `R${getWeaponLevel(w.id)} (x${owned})` : "Chưa có"}
                    </div>
                    <button type="button" class="sel5-claim" data-claim-wid="${w.id}" ${canClaim ? "" : "disabled"}>
                        ${claimBtnLabel}
                    </button>
                </div>
            `;
        }).join("");
    }

    function openCore5Modal(mode) {
        core5ClaimMode = mode;
        if (mode === "milestone260") m260Tab = state.standardSubMode === "weapon" ? "weapon" : "doll";
        else if (mode === "expedition_special_5") m260Tab = "doll";
        core5Search.value = "";
        renderCore5Selector();
        core5Modal.classList.add("open");
        playUiSfx("modal_open");
    }

    // === EVENT LISTENERS (5 TAB CHÍNH + 2 SUB-TAB TRẠM ELMO V5.4a: VIỄN CHINH · HUẤN LUYỆN) ===
    function setHubSubTab(sub, opts = {}) {
        if (sub === "oath") {
            switchMainTab("oath", opts);
            return;
        }
        const nextSub = sub === "arcade" ? "arcade" : "squad";
        activeHubSub = nextSub;
        hubSubBtns.forEach((b) => b.classList.toggle("active", b.dataset.hubSub === nextSub));
        if (gSubSquad) gSubSquad.classList.toggle("hidden", nextSub !== "squad");
        if (hubSubArcadeEl) hubSubArcadeEl.classList.toggle("hidden", nextSub !== "arcade");
        if (nextSub === "arcade") {
            document.body.classList.remove("hub-expedition-active");
            if (window.__elmoExpeditionAudio && typeof window.__elmoExpeditionAudio.syncVisibility === "function") {
                window.__elmoExpeditionAudio.syncVisibility();
            }
            mountArcadeIntoHub(opts.arcadeMode || "");
        } else {
            if (typeof window.__elmoOnArcadeLeave === "function") window.__elmoOnArcadeLeave();
            document.body.classList.toggle("hub-expedition-active", activeMainTab === "hub");
            renderSquad();
            if (!window.__ELMO_EXPEDITION_DATA && typeof window.__elmoEnsureExpeditionDataLoaded === "function") {
                window.__elmoEnsureExpeditionDataLoaded()
                    .then(() => {
                        if (activeHubSub === "squad") {
                            renderSquad();
                            if (window.__elmoExpeditionAudio && typeof window.__elmoExpeditionAudio.syncVisibility === "function") {
                                window.__elmoExpeditionAudio.syncVisibility();
                            }
                        }
                    })
                    .catch(() => {});
            }
            if (window.__elmoExpeditionAudio && typeof window.__elmoExpeditionAudio.syncVisibility === "function") {
                window.__elmoExpeditionAudio.syncVisibility();
            }
        }
        try { document.dispatchEvent(new CustomEvent("elmo:tab-change", { detail: { tab: activeMainTab, gachaSub: activeGachaSub, hubSub: activeHubSub } })); } catch (_) {}
    }

    function switchMainTab(tab, opts = {}) {
        if (!tab) return;
        const prevTab = activeMainTab;
        if (tab !== prevTab) playUiSfx("tab");
        activeMainTab = tab;
        if (activeQuoteDoneFn || activeVideoDoneFn || revealSequenceActive) skipAllGachaReveals();
        if (tab !== "gacha") {
            inGachaSession = false;
            if (isResultOverlayOpen()) gResultOverlay.classList.remove("open");
            if (gLunchboxOverlay && gLunchboxOverlay.classList.contains("open")) closeLunchboxOverlay(true);
            releaseStageBgVideo();
        }
        if (prevTab === "hub" && tab !== "hub") {
            expeditionBgmMode = "lobby";
            document.body.classList.remove("hub-expedition-active");
            if (typeof window.__elmoOnArcadeLeave === "function") window.__elmoOnArcadeLeave();
            if (window.__elmoPatrol && typeof window.__elmoPatrol.closeOverlay === "function") {
                window.__elmoPatrol.closeOverlay();
            }
            if (window.__elmoPatrol && typeof window.__elmoPatrol.closeLogisticsModal === "function") {
                window.__elmoPatrol.closeLogisticsModal();
            }
            if (window.__elmoExpeditionAudio && typeof window.__elmoExpeditionAudio.deactivate === "function") {
                window.__elmoExpeditionAudio.deactivate(true);
            }
        }
        if (typeof window.__elmoReleaseMediaBuffers === "function") window.__elmoReleaseMediaBuffers();
        mainTabBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
        if (armoryView) armoryView.classList.toggle("hidden", tab !== "armory");
        if (gachaView) gachaView.classList.toggle("hidden", tab !== "gacha");
        if (storyView) storyView.classList.toggle("hidden", tab !== "story");
        if (hubView) hubView.classList.toggle("hidden", tab !== "hub");
        if (oathView) oathView.classList.toggle("hidden", tab !== "oath");
        if (tab !== "story") {
            stopCueAudio(true);
            if (sceneBgmOverride) sceneBgmOverride = null;
        }
        if (tab === "gacha") {
            renderHud();
            renderStageBanner();
            if (activeGachaSub === "summon" && stageLiveBgEnabled && !isAnimating && !isResultOverlayOpen() && !document.hidden) {
                syncStageBgVideo(currentStageHeroDoll);
            }
            if (activeGachaSub === "shop") renderTradingPost();
            if (activeGachaSub === "prod") renderProduction();
            if (activeGachaSub === "dex") renderDex();
            syncBgmUiAndAudio(true);
        } else if (tab === "story") {
            syncBgmUiAndAudio(true);
            if (typeof window.__elmoOnStoryTabActivated === "function") window.__elmoOnStoryTabActivated();
        } else if (tab === "hub") {
            renderHud();
            setHubSubTab(opts.hubSub || activeHubSub, opts);
            syncBgmUiAndAudio(true);
        } else if (tab === "oath") {
            document.body.classList.remove("hub-expedition-active");
            if (typeof window.__elmoOnArcadeLeave === "function") window.__elmoOnArcadeLeave();
            if (window.__elmoExpeditionAudio && typeof window.__elmoExpeditionAudio.deactivate === "function") {
                window.__elmoExpeditionAudio.deactivate(true);
            }
            renderHud();
            if (opts.oathTab) activeOathHallTab = opts.oathTab === "card" ? "card" : "hall";
            syncOathHallTabs();
            if (window.__elmoAch) window.__elmoAch.record("oath_hall_open", true);
            syncBgmUiAndAudio(true);
        } else {
            syncBgmUiAndAudio(true);
        }
        try { document.dispatchEvent(new CustomEvent("elmo:tab-change", { detail: { tab, gachaSub: activeGachaSub, hubSub: activeHubSub } })); } catch (_) {}
    }
    window.__elmoSwitchMainTab = switchMainTab;

    mainTabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            switchMainTab(btn.dataset.tab);
        });
    });
    hubSubBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const sub = btn.dataset.hubSub || "arcade";
            if (sub !== activeHubSub) playUiSfx("tab");
            setHubSubTab(sub);
        });
    });

    if (gBgmToggleBtn) gBgmToggleBtn.addEventListener("click", toggleBgm);
    if (gBgmVolume) gBgmVolume.addEventListener("input", () => setBgmVolumeFromPct(gBgmVolume.value));
    if (armoryBgmToggleBtn) armoryBgmToggleBtn.addEventListener("click", toggleBgm);
    if (armoryBgmPrevBtn) armoryBgmPrevBtn.addEventListener("click", () => radioChannel !== "auto" ? stepRadioTrack(-1) : stepArmoryTrack(-1));
    if (armoryBgmNextBtn) armoryBgmNextBtn.addEventListener("click", () => radioChannel !== "auto" ? stepRadioTrack(1) : stepArmoryTrack(1));
    if (armoryBgmVolume) armoryBgmVolume.addEventListener("input", () => setBgmVolumeFromPct(armoryBgmVolume.value));
    if (storyBgmToggleBtn) storyBgmToggleBtn.addEventListener("click", toggleBgm);
    if (storyBgmPrevBtn) storyBgmPrevBtn.addEventListener("click", () => {
        const released = releaseLnSceneBgmForUserRadio(true);
        if (radioChannel !== "auto") stepRadioTrack(-1, released);
        else stepStoryTrack(-1, released);
    });
    if (storyBgmNextBtn) storyBgmNextBtn.addEventListener("click", () => {
        const released = releaseLnSceneBgmForUserRadio(true);
        if (radioChannel !== "auto") stepRadioTrack(1, released);
        else stepStoryTrack(1, released);
    });
    if (storyBgmVolume) storyBgmVolume.addEventListener("input", () => setBgmVolumeFromPct(storyBgmVolume.value));

    // === SỰ KIỆN ELMO PIP-RADIO & CUSTOM PLAYLIST PLAYER ===
    ["armoryRadioOpenBtn", "gRadioOpenBtn", "storyRadioOpenBtn", "armoryBgmTrackName", "storyBgmTrackName"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", openPipRadioModal);
    });
    const pipRadioModalEl = document.getElementById("pipRadioModal");
    const closePipRadioBtnEl = document.getElementById("closePipRadioBtn");
    const prPrevBtnEl = document.getElementById("prPrevBtn");
    const prPlayPauseBtnEl = document.getElementById("prPlayPauseBtn");
    const prNextBtnEl = document.getElementById("prNextBtn");
    const prModeBtnEl = document.getElementById("prModeBtn");
    const prVolEl = document.getElementById("prVolumeSlider");
    const prSeekEl = document.getElementById("prSeekBar");
    const prTabsEl = document.getElementById("prChannelTabs");
    const prListEl = document.getElementById("prTrackList");
    const prSearchEl = document.getElementById("prSearchInput");
    const prClearCustomEl = document.getElementById("prClearCustomBtn");
    const prToggleWaitingEl = document.getElementById("prToggleWaitingBtn");
    const prLocalFilesEl = document.getElementById("prLocalFilesInput");

    if (closePipRadioBtnEl) closePipRadioBtnEl.addEventListener("click", closePipRadioModal);
    if (pipRadioModalEl) pipRadioModalEl.addEventListener("click", (e) => { if (e.target === pipRadioModalEl) closePipRadioModal(); });
    if (prPrevBtnEl) prPrevBtnEl.addEventListener("click", () => { releaseLnSceneBgmForUserRadio(true); stepRadioTrack(-1, true); });
    if (prNextBtnEl) prNextBtnEl.addEventListener("click", () => { releaseLnSceneBgmForUserRadio(true); stepRadioTrack(1, true); });
    if (prPlayPauseBtnEl) prPlayPauseBtnEl.addEventListener("click", () => { toggleBgm(); syncPipRadioDeckUi(); });
    if (prModeBtnEl) {
        prModeBtnEl.addEventListener("click", () => {
            const modes = ["loop_list", "loop_one", "shuffle"];
            radioPlayMode = modes[(modes.indexOf(radioPlayMode) + 1) % modes.length];
            saveRadioState();
            syncBgmUiAndAudio(false);
            notify(`📻 Chế độ phát: ${playModeMeta(radioPlayMode).label}`);
            if (window.__elmoAch) window.__elmoAch.record("radio_mode", radioPlayMode);
        });
    }
    if (prVolEl) prVolEl.addEventListener("input", () => setBgmVolumeFromPct(prVolEl.value));
    if (prSeekEl) {
        prSeekEl.addEventListener("pointerdown", () => { radioIsSeeking = true; });
        prSeekEl.addEventListener("pointerup", () => { radioIsSeeking = false; });
        prSeekEl.addEventListener("change", () => {
            radioIsSeeking = false;
            const dur = Number.isFinite(bgmAudio.duration) && bgmAudio.duration > 0 ? bgmAudio.duration : 0;
            if (dur > 0) {
                try { bgmAudio.currentTime = (Number(prSeekEl.value) / 1000) * dur; } catch (_) {}
            }
            syncPipRadioSeekUi();
        });
    }
    if (prSearchEl) prSearchEl.addEventListener("input", renderPipRadioModal);
    if (prToggleWaitingEl) {
        prToggleWaitingEl.addEventListener("click", () => {
            showWaitingRadioSlots = !showWaitingRadioSlots;
            playUiSfx("filter");
            renderPipRadioModal();
        });
    }
    if (prLocalFilesEl) {
        prLocalFilesEl.addEventListener("change", () => {
            const files = Array.from(prLocalFilesEl.files || []).filter((f) => f && (/^audio\//i.test(f.type) || /\.(mp3|ogg|wav|m4a|flac|opus)$/i.test(f.name)));
            if (!files.length) {
                notify("⚠️ Không tìm thấy file âm thanh (.mp3/.ogg/.wav) hợp lệ nào!");
                return;
            }
            const stamp = Date.now();
            let firstNewId = "";
            files.forEach((f, idx) => {
                const objUrl = URL.createObjectURL(f);
                localRadioObjectUrls.push(objUrl);
                const cleanTitle = String(f.name || `Track ${idx + 1}`).replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
                const tid = `local_${stamp}_${idx}`;
                const trObj = {
                    id: tid,
                    channel: "custom",
                    title: cleanTitle || `Local Track ${idx + 1}`,
                    artist: "Nhạc Cục Bộ (PC)",
                    src: objUrl,
                    available: true,
                    isLocal: true,
                };
                RADIO_TRACKS.push(trObj);
                RADIO_TRACK_BY_ID[tid] = trObj;
                radioCustomIds.push(tid);
                if (!firstNewId) firstNewId = tid;
            });
            prLocalFilesEl.value = "";
            radioViewChannel = "custom";
            radioChannel = "custom";
            if (firstNewId) radioTrackId = firstNewId;
            if (!bgmEnabled) { bgmEnabled = true; try { localStorage.setItem(BGM_EN_KEY, "1"); } catch (_) {} }
            const released = releaseLnSceneBgmForUserRadio(false);
            saveRadioState();
            currentBgmKey = "";
            syncBgmUiAndAudio(false);
            renderPipRadioModal();
            notify(released
                ? "📻 Đã chuyển sang Pip-Radio xuyên suốt (tắt Nhạc theo cảnh)"
                : `📂 Đã nạp ${files.length} bài nhạc cục bộ vào Custom Playlist và phát ngay!`);
            if (window.__elmoAch) window.__elmoAch.record("radio_local", files.length);
        });
    }
    if (prClearCustomEl) {
        prClearCustomEl.addEventListener("click", () => {
            while (localRadioObjectUrls.length) {
                try { URL.revokeObjectURL(localRadioObjectUrls.pop()); } catch (_) {}
            }
            for (let i = RADIO_TRACKS.length - 1; i >= 0; i--) {
                if (RADIO_TRACKS[i] && RADIO_TRACKS[i].isLocal) {
                    delete RADIO_TRACK_BY_ID[RADIO_TRACKS[i].id];
                    RADIO_TRACKS.splice(i, 1);
                }
            }
            radioCustomIds = [];
            if (radioChannel === "custom") radioChannel = "auto";
            saveRadioState();
            syncBgmUiAndAudio(false);
            renderPipRadioModal();
            notify("⭐ Đã xóa sạch danh sách Custom Playlist!");
        });
    }
    if (prTabsEl) {
        prTabsEl.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-pr-ch]");
            if (!btn) return;
            const ch = btn.dataset.prCh;
            radioViewChannel = ch;
            if (ch === "auto") {
                radioChannel = "auto";
                saveRadioState();
                syncBgmUiAndAudio(true);
                notify("🎛️ Pip-Radio: Chế độ Tự động đổi nhạc theo khu vực!");
            } else {
                const playable = getPlayableTracksForChannel(ch);
                if (playable.length) {
                    radioChannel = ch;
                    if (!playable.some((t) => t.id === radioTrackId)) radioTrackId = playable[0].id;
                    if (!bgmEnabled) { bgmEnabled = true; try { localStorage.setItem(BGM_EN_KEY, "1"); } catch (_) {} }
                    releaseLnSceneBgmForUserRadio(true);
                    saveRadioState();
                    syncBgmUiAndAudio(false);
                }
            }
            if (window.__elmoAch) window.__elmoAch.record("radio_channel", ch);
            renderPipRadioModal();
        });
    }
    if (prListEl) {
        prListEl.addEventListener("click", (e) => {
            const starBtn = e.target.closest("[data-pr-star]");
            if (starBtn) {
                e.stopPropagation();
                const tid = starBtn.dataset.prStar;
                const idx = radioCustomIds.indexOf(tid);
                if (idx >= 0) {
                    radioCustomIds.splice(idx, 1);
                    if (radioChannel === "custom" && !radioCustomIds.length) radioChannel = "auto";
                } else {
                    radioCustomIds.push(tid);
                }
                saveRadioState();
                renderPipRadioModal();
                return;
            }
            const row = e.target.closest("[data-pr-play]");
            if (row) {
                const tid = row.dataset.prPlay;
                const tr = RADIO_TRACK_BY_ID[tid];
                if (!tr || !tr.available) return;
                radioChannel = radioViewChannel === "custom" ? "custom" : tr.channel;
                radioTrackId = tid;
                savedRadioResume = { key: "", time: 0 };
                if (!bgmEnabled) { bgmEnabled = true; try { localStorage.setItem(BGM_EN_KEY, "1"); } catch (_) {} }
                releaseLnSceneBgmForUserRadio(true);
                saveRadioState();
                syncBgmUiAndAudio(false);
                renderPipRadioModal();
            }
        });
    }
    // Phím Esc được điều phối tập trung theo thứ tự z-index giảm dần bên dưới (đóng duy nhất modal trên cùng)

    if (gRatesStrip) {
        gRatesStrip.addEventListener("click", (e) => {
            if (e.target.closest("#gBannerInfoBtn")) openBannerInfoModal();
        });
    }
    if (closeBannerInfoBtn) closeBannerInfoBtn.addEventListener("click", () => { bannerInfoModal.classList.remove("open"); playUiSfx("modal_close"); });
    if (bannerInfoModal) bannerInfoModal.addEventListener("click", (e) => { if (e.target === bannerInfoModal) { bannerInfoModal.classList.remove("open"); playUiSfx("modal_close"); } });

    const TGM_STORAGE_KEY = "elmo_tgm_enabled_v1";
    let tgmEnabled = false;
    try { tgmEnabled = localStorage.getItem(TGM_STORAGE_KEY) === "1"; } catch (_) {}
    function applyTgmState(on) {
        tgmEnabled = Boolean(on);
        document.body.classList.toggle("elmo-tgm-on", tgmEnabled);
        try { localStorage.setItem(TGM_STORAGE_KEY, tgmEnabled ? "1" : "0"); } catch (_) {}
        if (typeof window.__elmoRefreshLnLobby === "function") window.__elmoRefreshLnLobby();
        if (typeof window.__elmoRefreshArcadeHub === "function") window.__elmoRefreshArcadeHub();
        if (typeof renderStageBanner === "function") {
            renderStageBanner();
            renderHud();
        }
        return tgmEnabled;
    }
    applyTgmState(tgmEnabled);
    window.__elmoToggleGodMode = function (forceState) {
        const next = (typeof forceState === "boolean") ? forceState : !tgmEnabled;
        return applyTgmState(next);
    };
    window.__elmoIsGodMode = function () { return tgmEnabled; };
    if (gTgmLockBtn) {
        gTgmLockBtn.addEventListener("click", () => {
            applyTgmState(false);
            playSfx("gfl2");
            notify("🔒 Đã khóa ẩn bảng điều khiển God Mode (TGM)! Gõ 'tgm' ở ô tìm kiếm để mở lại khi cần.");
        });
    }

    // === GOD MODE (TGM): BỘ TỰ CHỈNH BANNER TỰ DO (1–4 MỤC TIÊU RATE-UP) ===
    const tgmCustomModal = document.getElementById("tgmCustomBannerModal");
    const tgmCustomKicker = document.getElementById("tgmCustomKicker");
    const tgmCustomTitle = document.getElementById("tgmCustomTitle");
    const tgmCustomCountBadge = document.getElementById("tgmCustomCountBadge");
    const tgmCustomFilterRow = document.getElementById("tgmCustomFilterRow");
    const tgmCustomSearch = document.getElementById("tgmCustomSearch");
    const tgmCustomGrid = document.getElementById("tgmCustomGrid");
    const tgmCustomPickedPills = document.getElementById("tgmCustomPickedPills");
    const tgmCustomApplyBtn = document.getElementById("tgmCustomApplyBtn");
    const tgmCustomResetModalBtn = document.getElementById("tgmCustomResetModalBtn");
    const closeTgmCustomBtn = document.getElementById("closeTgmCustomBtn");
    const gTgmCustomBannerBtn = document.getElementById("gTgmCustomBannerBtn");
    const gTgmResetCustomBtn = document.getElementById("gTgmResetCustomBtn");

    let tgmCustomMode = "doll"; // "doll" | "weapon"
    let tgmCustomFilter = "all";
    let tgmDraftPicked = [];

    function openTgmCustomModal() {
        if (!isTgmActive() || !tgmCustomModal) return;
        const ctx = getBannerContext();
        if (!canUseTgmCustomOnBanner(ctx.def)) return;
        tgmCustomMode = ctx.def.mode === "weapon" ? "weapon" : "doll";
        tgmCustomFilter = "all";
        tgmDraftPicked = tgmCustomMode === "doll"
            ? tgmCustomState.dollIds.slice(0, 4)
            : tgmCustomState.weaponIds.slice(0, 4);
        if (tgmCustomSearch) tgmCustomSearch.value = "";
        if (tgmCustomKicker) {
            tgmCustomKicker.textContent = tgmCustomMode === "doll"
                ? "GOD MODE // CUSTOM DOLL BANNER (GIỮ CHUẨN LUẬT 50/50)"
                : "GOD MODE // CUSTOM ARSENAL BANNER (GIỮ CHUẨN LUẬT 75/25)";
        }
        if (tgmCustomTitle) {
            tgmCustomTitle.textContent = tgmCustomMode === "doll"
                ? "🛠️ Tùy Chỉnh Banner Nhân Vật (Chọn 1–4 T-Doll)"
                : "🛠️ Tùy Chỉnh Banner Vũ Khí (Chọn 1–4 Vũ Khí)";
        }
        if (tgmCustomSearch) {
            tgmCustomSearch.placeholder = tgmCustomMode === "doll"
                ? "Tìm tên T-Doll (Loreley, Phaetusa, Sweeper, Doro...)"
                : "Tìm tên hoặc #ID vũ khí (DSR-50, Seiryuu, Vertiblade...)";
        }
        renderTgmCustomModal();
        tgmCustomModal.classList.add("open");
        playUiSfx("modal_open");
    }

    function closeTgmCustomModal() {
        if (tgmCustomModal) tgmCustomModal.classList.remove("open");
        playUiSfx("modal_close");
    }

    function resetTgmCustomForMode(mode) {
        if (mode === "weapon") tgmCustomState.weaponIds = [];
        else tgmCustomState.dollIds = [];
        saveTgmCustomState();
        renderHud();
        renderStageBanner();
        renderArenaIdle();
        notify(`↺ Đã gỡ Custom TGM (${mode === "weapon" ? "Vũ Khí" : "Nhân Vật"}) — quay về lịch Xoay Tua Gốc!`);
    }

    function renderTgmCustomModal() {
        if (!tgmCustomGrid || !tgmCustomFilterRow) return;
        const filters = tgmCustomMode === "doll"
            ? [
                { k: "all", lbl: `Tất cả (${DOLL_ROSTER.length})` },
                { k: "gfl2", lbl: "GFL2" },
                { k: "gfl1", lbl: "GFL1" },
                { k: "guest", lbl: "Khách mời / Elmo" },
                { k: "5", lbl: "5★ Vàng" },
                { k: "4", lbl: "4★ Tím" },
            ]
            : [
                { k: "all", lbl: `Tất cả (${WEAPONS.length})` },
                { k: "5", lbl: "5★ Vàng" },
                { k: "4", lbl: "4★ Tím" },
                { k: "melee", lbl: "Cận chiến" },
                { k: "sniper", lbl: "Bắn tỉa" },
                { k: "rifle", lbl: "Súng trường" },
                { k: "smg", lbl: "SMG" },
                { k: "shotgun", lbl: "Shotgun" },
                { k: "pistol", lbl: "Súng lục" },
                { k: "heavy", lbl: "Hạng nặng" },
            ];
        tgmCustomFilterRow.innerHTML = filters.map((f) =>
            `<button type="button" class="tgm-fchip ${tgmCustomFilter === f.k ? "active" : ""}" data-tgm-f="${esc(f.k)}">${esc(f.lbl)}</button>`
        ).join("");

        const q = (tgmCustomSearch ? tgmCustomSearch.value : "").trim().toLowerCase();
        if (tgmCustomMode === "doll") {
            const list = DOLL_ROSTER.filter((d) => {
                if (d.gacha_excluded) return false;
                if (tgmCustomFilter === "gfl2" && d.game_version !== "GFL2") return false;
                if (tgmCustomFilter === "gfl1" && d.game_version !== "GFL1") return false;
                if (tgmCustomFilter === "guest" && !d.special_guest && !d.elmo) return false;
                if (tgmCustomFilter === "5" && d.rarity !== 5) return false;
                if (tgmCustomFilter === "4" && d.rarity !== 4) return false;
                if (q) {
                    const blob = `${d.id} ${d.name} ${d.gfl1_name || ""} ${d.role_note || ""} ${d.weapon_title || ""}`.toLowerCase();
                    if (!blob.includes(q)) return false;
                }
                return true;
            });
            tgmCustomGrid.innerHTML = list.map((d) => {
                const pickedIdx = tgmDraftPicked.indexOf(d.id);
                const isPicked = pickedIdx >= 0;
                const img = d.chibi_url || d.portrait_url || d.full_image_url || "";
                const starCol = d.rarity === 5 ? "#fbbf24" : "#c084fc";
                return `
                    <button type="button" class="tgm-pick-card ${isPicked ? "is-picked" : ""}" data-tgm-pick-id="${esc(d.id)}">
                        <span class="tgm-pick-check">${isPicked ? String(pickedIdx + 1) : "+"}</span>
                        <div class="tgm-pick-thumb doll"><img src="${esc(img)}" alt="${esc(d.name)}" loading="lazy" referrerpolicy="no-referrer" decoding="async"></div>
                        <div class="tgm-pick-name" title="${esc(d.name)}">${esc(d.name)}</div>
                        <div class="tgm-pick-meta">
                            <span>${esc(d.gfl1_name || d.game_version || "GFL2")}</span>
                            <span style="color:${starCol}; font-weight:800;">${d.rarity}★</span>
                        </div>
                    </button>
                `;
            }).join("") || `<div class="empty-state" style="grid-column:1/-1;">Không tìm thấy T-Doll khớp "${esc(q)}"</div>`;
        } else {
            const list = WEAPONS.filter((w) => {
                if (tgmCustomFilter === "5" && w._gRarity !== 5) return false;
                if (tgmCustomFilter === "4" && w._gRarity !== 4) return false;
                if (!["all", "5", "4"].includes(tgmCustomFilter) && String(w.category || "").toLowerCase() !== tgmCustomFilter) return false;
                if (q) {
                    const blob = `#${w.id} ${w.display_title || ""} ${w.raw_heading || ""} ${w.tdoll_name || ""} ${w.category_label || ""}`.toLowerCase();
                    if (!blob.includes(q)) return false;
                }
                return true;
            });
            tgmCustomGrid.innerHTML = list.map((w) => {
                const pickedIdx = tgmDraftPicked.indexOf(w.id);
                const isPicked = pickedIdx >= 0;
                const img = w.weapon_image_url || w.mod_cover_image_url || "";
                const starCol = w._gRarity === 5 ? "#fbbf24" : "#c084fc";
                const pad = "#" + String(w.id).padStart(3, "0");
                return `
                    <button type="button" class="tgm-pick-card ${isPicked ? "is-picked" : ""}" data-tgm-pick-wid="${w.id}">
                        <span class="tgm-pick-check">${isPicked ? String(pickedIdx + 1) : "+"}</span>
                        <div class="tgm-pick-thumb weapon"><img src="${esc(img)}" alt="${esc(w.display_title)}" loading="lazy" referrerpolicy="no-referrer" decoding="async"></div>
                        <div class="tgm-pick-name" title="${pad} ${esc(w.display_title)}">${pad} ${esc(w.display_title)}</div>
                        <div class="tgm-pick-meta">
                            <span>${esc(w.tdoll_name || w.category_label || "")}</span>
                            <span style="color:${starCol}; font-weight:800;">${w._gRarity}★</span>
                        </div>
                    </button>
                `;
            }).join("") || `<div class="empty-state" style="grid-column:1/-1;">Không tìm thấy vũ khí khớp "${esc(q)}"</div>`;
        }

        if (tgmCustomCountBadge) tgmCustomCountBadge.textContent = `Đã chọn: ${tgmDraftPicked.length}/4`;
        if (tgmCustomApplyBtn) {
            tgmCustomApplyBtn.textContent = `✅ Áp dụng (${tgmDraftPicked.length} mục tiêu)`;
            tgmCustomApplyBtn.disabled = tgmDraftPicked.length === 0;
        }
        if (tgmCustomPickedPills) {
            if (!tgmDraftPicked.length) {
                tgmCustomPickedPills.innerHTML = `<span style="font-size:11.5px; color:#94a3b8;">Bấm chọn từ 1 đến 4 mục tiêu Rate-Up ở danh sách phía trên…</span>`;
            } else {
                tgmCustomPickedPills.innerHTML = tgmDraftPicked.map((val, i) => {
                    const lbl = tgmCustomMode === "doll"
                        ? (dollById[val]?.name || val)
                        : `#${val} ${shortName(weaponById[val]?.display_title || "", 18)}`;
                    return `<span class="tgm-picked-pill">${i + 1}. ${esc(lbl)}</span>`;
                }).join("");
            }
        }
    }

    if (gTgmCustomBannerBtn) gTgmCustomBannerBtn.addEventListener("click", openTgmCustomModal);
    if (gTgmResetCustomBtn) {
        gTgmResetCustomBtn.addEventListener("click", () => {
            const ctx = getBannerContext();
            resetTgmCustomForMode(ctx.def.mode === "weapon" ? "weapon" : "doll");
            playUiSfx("modal_close");
        });
    }
    if (closeTgmCustomBtn) closeTgmCustomBtn.addEventListener("click", closeTgmCustomModal);
    if (tgmCustomModal) tgmCustomModal.addEventListener("click", (e) => { if (e.target === tgmCustomModal) closeTgmCustomModal(); });
    if (tgmCustomFilterRow) {
        tgmCustomFilterRow.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-tgm-f]");
            if (!btn) return;
            tgmCustomFilter = btn.dataset.tgmF || "all";
            playUiSfx("filter");
            renderTgmCustomModal();
        });
    }
    if (tgmCustomSearch) tgmCustomSearch.addEventListener("input", renderTgmCustomModal);
    if (tgmCustomGrid) {
        tgmCustomGrid.addEventListener("click", (e) => {
            const card = e.target.closest(".tgm-pick-card");
            if (!card) return;
            const val = tgmCustomMode === "doll" ? card.dataset.tgmPickId : Number(card.dataset.tgmPickWid);
            if (!val) return;
            const idx = tgmDraftPicked.indexOf(val);
            if (idx >= 0) {
                tgmDraftPicked.splice(idx, 1);
            } else {
                if (tgmDraftPicked.length >= 4) {
                    notify("⚠️ Tối đa 4 mục tiêu Rate-Up trong 1 Custom Banner TGM — hãy bỏ chọn 1 mục trước!");
                    return;
                }
                tgmDraftPicked.push(val);
            }
            playUiSfx("filter");
            renderTgmCustomModal();
        });
    }
    if (tgmCustomResetModalBtn) {
        tgmCustomResetModalBtn.addEventListener("click", () => {
            resetTgmCustomForMode(tgmCustomMode);
            closeTgmCustomModal();
        });
    }
    if (tgmCustomApplyBtn) {
        tgmCustomApplyBtn.addEventListener("click", () => {
            if (!tgmDraftPicked.length) return;
            if (tgmCustomMode === "doll") {
                tgmCustomState.dollIds = tgmDraftPicked.slice(0, 4);
                state.seasonDollTargetId = tgmCustomState.dollIds[0];
                state.targetedDollTargetId = tgmCustomState.dollIds[0];
            } else {
                tgmCustomState.weaponIds = tgmDraftPicked.map(Number).slice(0, 4);
                state.seasonWeaponTargetId = tgmCustomState.weaponIds[0];
                state.targetedWeaponTargetId = tgmCustomState.weaponIds[0];
            }
            saveTgmCustomState();
            saveState();
            closeTgmCustomModal();
            renderHud();
            renderStageBanner();
            renderArenaIdle();
            playSfx("gfl2");
            notify(`🛠️ Đã áp dụng [CUSTOM TGM] (${tgmDraftPicked.length} mục tiêu · giữ chuẩn luật ${tgmCustomMode === "doll" ? "50/50" : "75/25"})!`);
        });
    }

    if (gSaveCodeBtn) gSaveCodeBtn.addEventListener("click", openSaveCodeModal);
    if (gBannerDetailBtn) gBannerDetailBtn.addEventListener("click", () => openBannerInfoModal());
    if (gGotoShopBtn) {
        gGotoShopBtn.addEventListener("click", () => {
            const shopBtn = gSubtabBtns.find((b) => b.dataset.gsub === "shop");
            if (shopBtn) shopBtn.click();
        });
    }
    if (gHeroInspectBtn) {
        gHeroInspectBtn.addEventListener("click", () => {
            if (gHeroInspectBtn.dataset.openDoll) {
                openDollDossierModal(gHeroInspectBtn.dataset.openDoll);
            } else if (gHeroInspectBtn.dataset.openWid) {
                const wid = Number(gHeroInspectBtn.dataset.openWid);
                if (wid && typeof window.__elmoOpenWeaponById === "function") window.__elmoOpenWeaponById(wid, true, true);
            }
        });
    }
    if (gBannerExtraStrip) {
        gBannerExtraStrip.addEventListener("click", (e) => {
            const dBtn = e.target.closest("[data-open-doll]");
            if (dBtn) { openDollDossierModal(dBtn.dataset.openDoll); return; }
            const wBtn = e.target.closest("[data-open-wid]");
            if (wBtn) {
                const wid = Number(wBtn.dataset.openWid);
                if (wid && typeof window.__elmoOpenWeaponById === "function") window.__elmoOpenWeaponById(wid, true, true);
            }
        });
    }
    if (gTargetSwitcher) {
        gTargetSwitcher.addEventListener("click", (e) => {
            if (isAnimating) return;
            const ctx = getBannerContext();
            const isStdWeapon = ctx.def.id === "standard_doll" && state.standardSubMode === "weapon";
            const showDolls = (ctx.def.mode === "doll" && !isStdWeapon);
            const list = showDolls ? (ctx.featuredDolls || []) : (ctx.featuredWeapons || []);
            if (!list.length) return;

            const stepBtn = e.target.closest("[data-switch-step]");
            if (stepBtn) {
                const delta = Number(stepBtn.dataset.switchStep) || 1;
                const activeTgt = getActiveTarget(ctx);
                let curIdx = heroPreviewIndex;
                if (activeTgt && activeTgt.item) {
                    const fIdx = list.findIndex((x) => x.id === activeTgt.item.id);
                    if (fIdx >= 0) curIdx = fIdx;
                }
                const nextIdx = ((curIdx + delta) % list.length + list.length) % list.length;
                const nextItem = list[nextIdx];
                heroPreviewIndex = nextIdx;
                if (showDolls && nextItem) {
                    if (state.selectedBanner === "season5_doll") state.seasonDollTargetId = nextItem.id;
                    else if (state.selectedBanner === "targeted_doll") state.targetedDollTargetId = nextItem.id;
                    else if (state.selectedBanner === "selective_doll") state.selectiveTargetId = nextItem.id;
                    else if (state.selectedBanner === "griffin_legacy") state.gfl1TargetId = nextItem.id;
                } else if (!showDolls && nextItem) {
                    if (state.selectedBanner === "targeted_weapon") state.targetedWeaponTargetId = Number(nextItem.id);
                    else if (state.selectedBanner === "era_weapon") state.eraWeaponTargetId = Number(nextItem.id);
                    else if (SEASON_BANNERS[state.selectedBanner]) state.seasonWeaponTargetId = Number(nextItem.id);
                }
                saveState(); renderHud(); renderStageBanner(); playUiSfx("filter");
                return;
            }

            const dPill = e.target.closest("[data-switch-doll]");
            if (dPill) {
                const did = dPill.dataset.switchDoll;
                heroPreviewIndex = Number(dPill.dataset.switchIdx) || 0;
                if (dPill.dataset.selectable === "1") {
                    if (state.selectedBanner === "season5_doll") state.seasonDollTargetId = did;
                    else if (state.selectedBanner === "targeted_doll") state.targetedDollTargetId = did;
                    else if (state.selectedBanner === "selective_doll") state.selectiveTargetId = did;
                    else if (state.selectedBanner === "griffin_legacy") state.gfl1TargetId = did;
                    const d = dollById[did];
                    if (d) notify(`🎯 Đã khóa mục tiêu Rate-Up 50/50: ${d.name}`);
                }
                saveState(); renderHud(); renderStageBanner(); playSfx(state.selectedBanner === "griffin_legacy" ? "gfl1" : "gfl2");
                return;
            }

            const wPill = e.target.closest("[data-switch-wid]");
            if (wPill) {
                const wid = Number(wPill.dataset.switchWid);
                heroPreviewIndex = Number(wPill.dataset.switchIdx) || 0;
                if (wPill.dataset.selectableW === "1") {
                    if (state.selectedBanner === "targeted_weapon") state.targetedWeaponTargetId = wid;
                    else if (state.selectedBanner === "era_weapon") state.eraWeaponTargetId = wid;
                    else if (SEASON_BANNERS[state.selectedBanner]) state.seasonWeaponTargetId = wid;
                    const fw = weaponById[wid];
                    if (fw) notify(`🎯 Đã khóa mục tiêu Trấn Phái 75/25: ${fw.display_title}`);
                }
                saveState(); renderHud(); renderStageBanner(); playSfx("gfl2");
            }
        });
    }
    if (gHeroCenterArt) {
        gHeroCenterArt.addEventListener("click", (e) => {
            if (e.target.closest("#idleLunchboxProp")) { runLunchboxPull(); return; }
        });
    }

    if (gHistoryBtn) gHistoryBtn.addEventListener("click", () => openHistoryModal("web"));
    const gPullPlannerBtn = document.getElementById("gPullPlannerBtn");
    if (gPullPlannerBtn) gPullPlannerBtn.addEventListener("click", openPullPlannerModal);

    // Pull Planner Modal events
    const ppModalEl = document.getElementById("pullPlannerModal");
    const closePpBtnEl = document.getElementById("closePullPlannerBtn");
    const ppRunBtnEl = document.getElementById("ppRunSimBtn");
    const ppSyncBtnEl = document.getElementById("ppSyncFromWebBtn");
    if (closePpBtnEl) closePpBtnEl.addEventListener("click", closePullPlannerModal);
    if (ppModalEl) ppModalEl.addEventListener("click", (e) => { if (e.target === ppModalEl) closePullPlannerModal(); });
    if (ppRunBtnEl) ppRunBtnEl.addEventListener("click", () => { playUiSfx("filter"); renderPullPlannerResult(); if (window.__elmoAch) window.__elmoAch.record("planner_run", 1); });
    if (ppSyncBtnEl) {
        ppSyncBtnEl.addEventListener("click", () => {
            const cP = document.getElementById("ppCharPity");
            const wP = document.getElementById("ppWeapPity");
            const cG = document.getElementById("ppCharGuar");
            const wG = document.getElementById("ppWeapGuar");
            const tix = document.getElementById("ppTickets");
            if (cP) cP.value = String(state.charTargetedPity5 || 0);
            if (wP) wP.value = String(state.weaponTargetedPity5 || 0);
            if (cG) cG.checked = Boolean(state.charGuaranteedRateUp);
            if (wG) wG.checked = Boolean(state.weaponGuaranteedRateUp);
            if (tix) tix.value = String(state.targetedTickets || 0);
            renderPullPlannerResult();
            playUiSfx("filter");
            notify("↺ Đã nạp Pity, Bảo hiểm & Vé Giới Hạn hiện tại từ bản Web vào Pull Planner!");
        });
    }
    ["ppCollapsePieces", "ppTickets", "ppCharPity", "ppWeapPity", "ppCharGuar", "ppWeapGuar", "ppCharGoal", "ppWeapGoal"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("change", renderPullPlannerResult);
    });

    gSubtabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const nextSub = btn.dataset.gsub || "summon";
            if (nextSub !== activeGachaSub) playUiSfx("subtab");
            activeGachaSub = nextSub;
            if (activeQuoteDoneFn || activeVideoDoneFn || revealSequenceActive) skipAllGachaReveals();
            if (activeGachaSub !== "summon") {
                inGachaSession = false;
                if (isResultOverlayOpen()) gResultOverlay.classList.remove("open");
                if (gLunchboxOverlay && gLunchboxOverlay.classList.contains("open")) closeLunchboxOverlay(true);
                releaseStageBgVideo();
            }
            gSubtabBtns.forEach((b) => b.classList.toggle("active", b === btn));
            gSubSummon.classList.toggle("hidden", activeGachaSub !== "summon");
            gSubShop.classList.toggle("hidden", activeGachaSub !== "shop");
            gSubProd.classList.toggle("hidden", activeGachaSub !== "prod");
            gSubDex.classList.toggle("hidden", activeGachaSub !== "dex");
            if (activeGachaSub === "summon") {
                if (state.selectedBanner === "griffin_legacy") state.cutsceneMode = "gfl1";
                else if (state.selectedBanner !== "lunchbox") state.cutsceneMode = "gfl2";
                renderPullButtons();
                if (currentStageHeroDoll) syncStageBgVideo(currentStageHeroDoll);
                else renderStageBanner();
            }
            if (activeGachaSub === "shop") renderTradingPost();
            if (activeGachaSub === "prod") {
                state.cutsceneMode = "gfl1";
                renderPullButtons();
                renderProduction();
            }
            if (activeGachaSub === "dex") renderDex();
            syncBgmUiAndAudio(true);
        });
    });

    function onSidebarBannerClick(e) {
        const btn = e.target.closest(".g-ban-item");
        if (!btn || isAnimating) return;
        const prevBanner = state.selectedBanner;
        state.selectedBanner = btn.dataset.bannerId;
        heroPreviewIndex = 0;
        // Chuyển sang banner khác -> reset GFL2 Theme sau quay để quay về ShopGacha (hoặc GFL1 X5 / Fallout)
        if (state.selectedBanner !== prevBanner) {
            gachaPullThemeBanner = null;
            inGachaSession = false;
        }
        if (state.selectedBanner === "griffin_legacy") {
            state.cutsceneMode = "gfl1";
        } else if (state.selectedBanner !== "lunchbox") {
            state.cutsceneMode = "gfl2";
        }
        saveState();
        renderHud();
        renderStageBanner();
        renderArenaIdle();
        syncBgmUiAndAudio(true);
        if (state.selectedBanner === "lunchbox") playLunchboxSfx("lb_beeps");
        else if (state.selectedBanner === "griffin_legacy") playSfx("gfl1");
        else playSfx("gfl2");
    }
    gSideCharList.addEventListener("click", onSidebarBannerClick);
    gSideWeapList.addEventListener("click", onSidebarBannerClick);

    if (gSeasonJumpSelect) {
        gSeasonJumpSelect.addEventListener("change", () => {
            if (isAnimating) return;
            const prevBanner = state.selectedBanner;
            const val = gSeasonJumpSelect.value || "";
            if (val.startsWith("ep:")) {
                const targetIdx = Number(val.slice(3)) || 0;
                const totalEp = Math.max(1, EPISODE_ROTATIONS.length);
                const baseW = getAutoEpisodeBaseWeek();
                state.weekOffset = ((targetIdx - baseW) % totalEp + totalEp) % totalEp;
                if (state.selectedBanner !== "season5_doll" && state.selectedBanner !== "season5_weapon") {
                    state.selectedBanner = "season5_doll";
                }
                state.cutsceneMode = "gfl2";
            } else if (val.startsWith("gfl2g:") || val.startsWith("gfl2c:")) {
                const isCn = val.startsWith("gfl2c:");
                const targetIdx = Number(val.slice(6)) || 0;
                state.gfl2Region = isCn ? "cn" : "global";
                const list = getActiveGfl2BannerList();
                const baseIdx = Math.max(0, list.length - 1);
                state.weekOffset = targetIdx - baseIdx;
                if (state.selectedBanner === "season5_weapon" || state.selectedBanner === "targeted_weapon") {
                    state.selectedBanner = "targeted_weapon";
                } else {
                    state.selectedBanner = "targeted_doll";
                }
                state.cutsceneMode = "gfl2";
            } else if (val.startsWith("banner:")) {
                const bid = val.slice(7);
                if (BANNERS.some((b) => b.id === bid)) {
                    state.selectedBanner = bid;
                    state.cutsceneMode = bid === "griffin_legacy" ? "gfl1" : "gfl2";
                }
            } else if (val.startsWith("rot:")) {
                const idx = Number(val.slice(4)) || 0;
                state.gfl2Region = "global";
                state.weekOffset = idx;
                if (SEASON_BANNERS[state.selectedBanner] || state.selectedBanner === "lunchbox") {
                    state.selectedBanner = "targeted_doll";
                }
                state.cutsceneMode = state.selectedBanner === "griffin_legacy" ? "gfl1" : "gfl2";
            }
            if (state.selectedBanner !== prevBanner) gachaPullThemeBanner = null;
            heroPreviewIndex = 0;
            saveState();
            renderHud();
            renderStageBanner();
            renderArenaIdle();
            syncBgmUiAndAudio(true);
            playSfx("gfl2");
        });
    }

    gStdModeSwitch.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-std-mode]");
        if (!btn || isAnimating) return;
        state.standardSubMode = btn.dataset.stdMode === "weapon" ? "weapon" : "doll";
        heroPreviewIndex = 0;
        if (state.standardSubMode === "doll") state.cutsceneMode = "gfl2";
        saveState();
        renderHud();
        renderStageBanner();
        renderArenaIdle();
        playSfx("gfl2");
    });

    if (gGfl1CurrSwitch) {
        gGfl1CurrSwitch.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-gfl1-curr]");
            if (!btn || isAnimating) return;
            state.gfl1Currency = btn.dataset.gfl1Curr === "standard" ? "standard" : "targeted";
            saveState();
            renderHud();
            renderStageBanner();
            playSfx("gfl1");
            notify(state.gfl1Currency === "standard" ? "Griffin Legacy: Đã chuyển sang dùng Vé Thường!" : "Griffin Legacy: Đã chuyển sang dùng Vé Giới Hạn!");
        });
    }

    gNextWeekBtn.addEventListener("click", () => {
        heroPreviewIndex = 0; state.weekOffset += 1; saveState(); renderHud(); renderStageBanner(); playSfx("gfl1");
    });
    gResetWeekBtn.addEventListener("click", () => {
        heroPreviewIndex = 0; state.weekOffset = 0; state.gfl2Region = "global"; saveState(); renderHud(); renderStageBanner();
    });

    gFeaturedShowcase.addEventListener("click", (e) => {
        const infoDollBtn = e.target.closest("[data-open-doll]");
        if (infoDollBtn) {
            e.stopPropagation();
            openDollDossierModal(infoDollBtn.dataset.openDoll);
            return;
        }
        const infoWeapBtn = e.target.closest("[data-open-wid]");
        if (infoWeapBtn) {
            e.stopPropagation();
            const wid = Number(infoWeapBtn.dataset.openWid);
            if (wid && typeof window.__elmoOpenWeaponById === "function") window.__elmoOpenWeaponById(wid, true, true);
            return;
        }
        const dollCard = e.target.closest("[data-hero-doll]");
        if (dollCard) {
            const did = dollCard.dataset.heroDoll;
            if (dollCard.dataset.selectable === "1") {
                if (state.selectedBanner === "season5_doll") state.seasonDollTargetId = did;
                else if (state.selectedBanner === "targeted_doll") state.targetedDollTargetId = did;
                else if (state.selectedBanner === "selective_doll") state.selectiveTargetId = did;
                else if (state.selectedBanner === "griffin_legacy") state.gfl1TargetId = did;
                saveState();
                renderHud();
                renderStageBanner();
                playSfx(state.selectedBanner === "griffin_legacy" ? "gfl1" : "gfl2");
                const d = dollById[did];
                if (d) notify(`🎯 Đã khóa mục tiêu Rate-Up 50/50: ${d.name}`);
            } else {
                openDollDossierModal(did);
            }
            return;
        }
        const wCard = e.target.closest("[data-hero-wid]");
        if (wCard) {
            const wid = Number(wCard.dataset.heroWid);
            if (wCard.dataset.selectableW === "1") {
                if (state.selectedBanner === "targeted_weapon") state.targetedWeaponTargetId = wid;
                else if (state.selectedBanner === "era_weapon") state.eraWeaponTargetId = wid;
                else if (SEASON_BANNERS[state.selectedBanner]) state.seasonWeaponTargetId = wid;
                saveState();
                renderHud();
                renderStageBanner();
                playSfx("gfl2");
                const fw = weaponById[wid];
                if (fw) notify(`🎯 Đã khóa mục tiêu Trấn Phái 75/25: ${fw.display_title}`);
            } else if (wid && typeof window.__elmoOpenWeaponById === "function") {
                window.__elmoOpenWeaponById(wid, true, true);
            }
        }
    });

    modeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            if (isAnimating) return;
            const cPol = getBannerCutscenePolicy();
            if (cPol.locked) return;
            state.cutsceneMode = btn.dataset.mode;
            saveState();
            renderPullButtons();
        });
    });

    gPullButtons.addEventListener("click", (e) => {
        if (e.target.closest("#btnOpenLunchbox")) runLunchboxPull();
        else if (e.target.closest("#btnPodX1")) runVideoPull(1);
        else if (e.target.closest("#btnPodX10")) runVideoPull(10);
    });

    let maylingVoiceIdx = 0;
    const MAYLING_TICKET_VOICES = [
        { url: "assets/sfx/mayling_bonus.mp3", msg: "Mayling: 'Nghỉ phép hay tiền thưởng đây Chỉ huy? Ơ, không có cả hai à... Thôi cầm +10/+10 vé đi, đừng để Groza biết nhé!'" },
        { url: "assets/sfx/mayling_overtime.mp3", msg: "Mayling: 'Tính đến hôm nay là 187 ngày tăng ca liên tiếp rồi... Đây +10 Vé Giới Hạn & +10 Vé Thường cho Chỉ huy đó!'" },
        { url: "assets/sfx/mayling_done.mp3", msg: "Mayling: 'Vừa tưởng xong việc tan ca đúng giờ thì Chỉ huy lại sang ứng +10/+10 vé!! Hảảả?! Đùa nhau đấy à!!'" },
    ];
    gMaylingBtn.addEventListener("click", () => {
        if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
        state.targetedTickets += 10;
        state.standardTickets += 10;
        saveState();
        renderHud();
        const clip = MAYLING_TICKET_VOICES[maylingVoiceIdx % MAYLING_TICKET_VOICES.length];
        maylingVoiceIdx += 1;
        if (typeof window.__elmoPlayTdollVoice === "function") {
            window.__elmoPlayTdollVoice(clip.url, null, null);
        } else {
            playSfx("gfl2");
        }
        notify(clip.msg);
        if (window.__elmoAch) window.__elmoAch.record("mayling_beg");
    });

    gDismantleBtn.addEventListener("click", () => {
        const { itemsCount, coreGain, dummyCoreGain } = calcTrashDismantleStats();
        if (!itemsCount) return;
        FO4_POOL.forEach((t) => { state.trashStock[t.id] = 0; });
        state.cores += coreGain;
        state.dummyCores += dummyCoreGain;
        saveState();
        if (window.__elmoAch) window.__elmoAch.record("dismantle", itemsCount);
        renderHud();
        if (activeGachaSub === "shop") renderTradingPost();
        if (activeGachaSub === "prod") renderProduction();
        if (activeGachaSub === "dex") renderDex();
        playSfx("fo2");
        notify(`Đã rã ${itemsCount} món phế liệu FO4 ➔ +${coreGain} Mảnh & +${dummyCoreGain} Dummy Core GFL1!`);
    });

    function playLunchboxCardFlipWithHit(rarity, volScale = 1.0) {
        const r = Number(rarity || 1);
        playLunchboxSfx("lb_card_flip", volScale);
        const hitKey = r >= 5 ? "lb_card_hit_5" : (r === 4 ? "lb_card_hit_4" : "lb_card_hit_1");
        setTimeout(() => playLunchboxSfx(hitKey, volScale), 165);
    }

    // V4.6: Đã gỡ sạch DOM thừa #gUnboxArena (mọi kết quả hiển thị trên #gResultOverlay / #gLunchboxOverlay Full-Screen)

    // Trading Post events
    tpResetDayBtn.addEventListener("click", () => {
        checkDailyRollover(true);
        renderHud();
        renderTradingPost();
        playLunchboxSfx("lb_collect");
        notify("Đã reset ngày: Làm mới Daily Shop & +10 Vé Giới Hạn, +10 Vé Thường, +2 Lunchbox!");
    });
    tpDailyGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-tp-daily]");
        if (!btn || btn.disabled) return;
        const key = btn.dataset.tpDaily;
        const map = {
            targeted50: { cost: 15, limit: 5, label: "+1 Vé Giới Hạn", sfx: "gfl2", fn: () => { state.targetedTickets += 1; } },
            standard50: { cost: 10, limit: 5, label: "+1 Vé Thường", sfx: "gfl2", fn: () => { state.standardTickets += 1; } },
            lunchbox50: { cost: 25, limit: 2, label: "+1 Hộp Lunchbox", sfx: "lb_collect", fn: () => { state.lunchboxes += 1; } },
            dummyCore50: { cost: 15, limit: 1, label: "+5 Dummy Core", sfx: "gfl1", fn: () => { state.dummyCores += 5; } },
        };
        const cfg = map[key];
        const bought = state.dailyShopBought[key] || 0;
        if (!cfg || bought >= cfg.limit || state.cores < cfg.cost) return;
        state.cores -= cfg.cost;
        state.dailyShopBought[key] = bought + 1;
        cfg.fn();
        saveState(); renderHud(); renderTradingPost();
        if (window.__elmoAch) window.__elmoAch.record("shop_buy");
        if (cfg.sfx === "lb_collect") playLunchboxSfx("lb_collect");
        else playSfx(cfg.sfx);
        notify(`Trading Post: Đổi thành công ${cfg.label} (-${cfg.cost} Mảnh)!`);
    });
    tpPermGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-tp-perm]");
        if (!btn || btn.disabled) return;
        const key = btn.dataset.tpPerm;
        if (key === "perm_doll5") { openCore5Modal("cores_doll"); return; }
        if (key === "perm_weap5") { openCore5Modal("cores_weapon"); return; }
        if (key === "perm_ring" && state.cores >= 150) {
            state.cores -= 150; state.covenantRings = (state.covenantRings || 0) + 1;
            saveState(); renderHud(); renderTradingPost(); playLunchboxSfx("lb_collect");
            if (window.__elmoAch) window.__elmoAch.record("shop_buy");
            notify(`✨ Đã đổi 150 Mảnh lấy +1 Nhẫn Thệ Ước! (Hiện có: ${state.covenantRings} nhẫn)`);
        } else if (key === "perm_targeted" && state.cores >= 30) {
            state.cores -= 30; state.targetedTickets += 1; saveState(); renderHud(); renderTradingPost(); playSfx("gfl2");
            if (window.__elmoAch) window.__elmoAch.record("shop_buy");
            notify("Đã đổi 30 Mảnh lấy +1 Vé Giới Hạn!");
        } else if (key === "perm_standard" && state.cores >= 20) {
            state.cores -= 20; state.standardTickets += 1; saveState(); renderHud(); renderTradingPost(); playSfx("gfl2");
            if (window.__elmoAch) window.__elmoAch.record("shop_buy");
            notify("Đã đổi 20 Mảnh lấy +1 Vé Thường!");
        }
    });

    // Production events (Normal / Heavy + Rã bản sao GFL1 lấy Core)
    [prodInMP, prodInAM, prodInRA, prodInPA].forEach((el) => el.addEventListener("input", updateProdForecast));
    if (prodModeSwitch) {
        prodModeSwitch.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-prod-mode]");
            if (!btn) return;
            state.prodMode = btn.dataset.prodMode === "heavy" ? "heavy" : "normal";
            saveState();
            syncProdModeUi(true);
            playSfx("gfl1");
        });
    }
    if (prodRecipesRow) {
        prodRecipesRow.addEventListener("click", (e) => {
            const btn = e.target.closest(".prod-recipe-btn");
            if (!btn) return;
            const [mp, am, ra, pa] = (btn.dataset.recipe || "404,404,404,230").split(",");
            prodInMP.value = mp; prodInAM.value = am; prodInRA.value = ra; prodInPA.value = pa;
            updateProdForecast();
            playSfx("gfl1");
        });
    }
    prodStartBtn.addEventListener("click", startGfl1Production);
    if (prodScrapDupesBtn) {
        prodScrapDupesBtn.addEventListener("click", () => {
            const sc = calcGfl1DupeScrapStats();
            if (!sc.dupesCount) { notify("Chưa có bản sao Doll GFL1 dư để rã lấy Dummy Core!"); return; }
            DOLL_ROSTER.forEach((d) => {
                if (d.game_version === "GFL1" && (state.dollDupes[d.id] || 0) > 0) {
                    state.dollDupes[d.id] = 0;
                }
            });
            state.dummyCores += sc.coreGain;
            saveState(); renderHud(); renderProduction();
            if (activeGachaSub === "shop") renderTradingPost();
            playSfx("gfl1");
            notify(`♻️ Đã rã ${sc.dupesCount} bản sao Doll GFL1 dư ➔ +${sc.coreGain} Dummy Core!`);
        });
    }
    prodRefillBtn.addEventListener("click", () => {
        addProdResources(5000, false);
        playSfx("gfl1");
        notify("🛠️ TGM: Đã tiếp tế +5000 mỗi loại tài nguyên xưởng (Trần 9999)!");
    });
    prodQuickAllBtn.addEventListener("click", () => {
        const idxs = state.prodBays.map((b, i) => (b ? i : -1)).filter((i) => i >= 0);
        finishProdBays(idxs);
    });
    prodBaysGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-bay-finish]");
        if (!btn) return;
        finishProdBays([Number(btn.dataset.bayFinish)]);
    });

    // Core 5★ Selector events
    closeCore5Btn.addEventListener("click", () => { core5Modal.classList.remove("open"); playUiSfx("modal_close"); });
    core5Modal.addEventListener("click", (e) => { if (e.target === core5Modal) { core5Modal.classList.remove("open"); playUiSfx("modal_close"); } });
    core5Search.addEventListener("input", renderCore5Selector);
    core5M260Tabs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-m260-tab]");
        if (!btn) return;
        m260Tab = btn.dataset.m260Tab === "weapon" ? "weapon" : "doll";
        playUiSfx("filter");
        renderCore5Selector();
    });
    core5Grid.addEventListener("click", (e) => {
        const btn = e.target.closest(".sel5-claim");
        if (!btn || btn.disabled) return;
        if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
        const claimDoll = btn.dataset.claimDoll;
        const claimWid = Number(btn.dataset.claimWid || 0);
        if (core5ClaimMode === "expedition_special_5") {
            const curMonthK = getYearMonthKey();
            window.__elmoPatrolBridge.getExpMeta();
            const lp = state.expMeta.logisticsPurchases;
            if (!lp.monthly[curMonthK]) lp.monthly[curMonthK] = {};
            if (Number(lp.monthly[curMonthK].special_5_selector || 0) >= 1) {
                notify("Bạn đã dùng Vé Chọn Đặc Biệt 5★ Tự Do trong tháng này!");
                return;
            }
            if (Number(state.expMeta.techScrap || 0) < 350) {
                notify("Cần đủ 350 Tech Scrap để đổi Vé Chọn Đặc Biệt 5★ Tự Do!");
                return;
            }
            state.expMeta.techScrap -= 350;
            lp.monthly[curMonthK].special_5_selector = 1;
        } else if (core5ClaimMode === "milestone260") {
            const avail = Math.floor(state.standardTotalPulls / 260) - state.standard260Claimed;
            if (avail <= 0) return;
            state.standard260Claimed += 1;
        } else {
            if (state.cores < 300) return;
            state.cores -= 300;
            if (window.__elmoAch) window.__elmoAch.record("shop_buy");
        }
        let rev = null;
        if (claimDoll && dollById[claimDoll]) {
            rev = grantDoll(dollById[claimDoll], true, false);
        } else if (claimWid && weaponById[claimWid]) {
            rev = grantWeapon(weaponById[claimWid], 5, true, false);
        }
        if (rev) {
            const srcLabel = core5ClaimMode === "expedition_special_5"
                ? "Xưởng Hậu Cần — Vé Chọn Đặc Biệt 5★"
                : (core5ClaimMode === "milestone260" ? "Mốc 260 Standard" : "Trading Post 300 Mảnh");
            const subTag = core5ClaimMode === "expedition_special_5" ? "350 Tech Scrap" : "Tự Chọn 5★";
            recordPullHistory(srcLabel, rev, subTag);
        }
        saveState(); renderHud(); renderStageBanner();
        if (activeGachaSub === "shop") renderTradingPost();
        if (activeGachaSub === "dex") renderDex();
        renderSquad();
        if (window.__elmoPatrol && typeof window.__elmoPatrol.onMetaUpdated === "function") {
            window.__elmoPatrol.onMetaUpdated();
        }
        core5Modal.classList.remove("open");
        if (rev) {
            const gotName = rev.kind === "doll" ? rev.doll.name : (rev.weapon ? rev.weapon.display_title : "5★");
            if (core5ClaimMode === "expedition_special_5") {
                notify(`🎟️ Chúc mừng! Đã nhận ${gotName} từ Vé Chọn Đặc Biệt 5★ Tự Do (-350 Tech Scrap)!`);
            }
            openFirstRevealShowcase([rev], () => {});
        }
    });

    // History Modal events (+ Tab ⚔️ Đọ Nhân Phẩm)
    closeHistoryBtn.addEventListener("click", () => { historyModal.classList.remove("open"); playUiSfx("modal_close"); });
    historyModal.addEventListener("click", (e) => { if (e.target === historyModal) { historyModal.classList.remove("open"); playUiSfx("modal_close"); } });
    const histModeTabsEl = document.getElementById("histModeTabs");
    if (histModeTabsEl) {
        histModeTabsEl.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-hist-tab]");
            if (!btn) return;
            activeHistModeTab = btn.dataset.histTab === "clash" ? "clash" : "web";
            playUiSfx("tab");
            syncHistoryModeUi();
        });
    }
    histFilterBtns.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-histf]");
        if (!btn) return;
        activeHistFilter = btn.dataset.histf || "all";
        histFilterBtns.querySelectorAll("[data-histf]").forEach((b) => b.classList.toggle("active", b === btn));
        playUiSfx("filter");
        renderHistoryModal();
    });

    // Save Code Modal events
    closeSaveCodeBtn.addEventListener("click", () => { saveCodeModal.classList.remove("open"); playUiSfx("modal_close"); });
    saveCodeModal.addEventListener("click", (e) => { if (e.target === saveCodeModal) { saveCodeModal.classList.remove("open"); playUiSfx("modal_close"); } });
    btnCopySaveCode.addEventListener("click", () => {
        if (window.__elmoAch) window.__elmoAch.record("save_export");
        const val = saveCodeExport.value;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(val).then(
                () => notify("Đã copy Save Code vào Clipboard!"),
                () => { saveCodeExport.select(); document.execCommand("copy"); notify("Đã copy Save Code!"); }
            );
        } else {
            saveCodeExport.select();
            document.execCommand("copy");
            notify("Đã copy Save Code!");
        }
    });
    btnImportSaveCode.addEventListener("click", () => {
        try {
            const loaded = decodeSaveCode(saveCodeImport.value);
            const achImp = loaded._achImport || null;
            const lnImp = loaded._lnImport || null;
            const radioImp = loaded._radioImport || null;
            const arcadeImp = loaded._arcadeImport || null;
            const chibiStylesImp = loaded._chibiStylesImport || null;
            delete loaded._achImport;
            delete loaded._lnImport;
            delete loaded._radioImport;
            delete loaded._arcadeImport;
            delete loaded._chibiStylesImport;
            state = loaded;
            if (chibiStylesImp && typeof chibiStylesImp === "object") {
                dollChibiStyleMap = sanitizeDollChibiStyleMap(chibiStylesImp);
                saveDollChibiStyleMap();
            }
            if (achImp && window.__elmoAch && typeof window.__elmoAch.importData === "function") {
                window.__elmoAch.importData(achImp);
            }
            if (lnImp && typeof window.__elmoImportLnState === "function") {
                window.__elmoImportLnState(lnImp);
            }
            if (radioImp && typeof window.__elmoImportRadioState === "function") {
                window.__elmoImportRadioState(radioImp);
            }
            if (arcadeImp && typeof arcadeImp === "object") {
                writeArcadeStateDirect(arcadeImp);
            }
            saveState();
            renderHud();
            renderStageBanner();
            renderArenaIdle();
            renderTradingPost();
            renderProduction();
            renderDex();
            renderSquad();
            if (activeMainTab === "oath") syncOathHallTabs();
            if (window.__elmoPatrol && typeof window.__elmoPatrol.onMetaUpdated === "function") {
                window.__elmoPatrol.onMetaUpdated();
            }
            if (typeof window.__elmoRefreshLnLobby === "function") window.__elmoRefreshLnLobby();
            saveCodeModal.classList.remove("open");
            playSfx("gfl2");
            notify(`Đã nạp Save Code thành công! (Tổng quay: ${state.totalPulls} · Vé Giới Hạn: ${state.targetedTickets} · Mảnh: ${state.cores})`);
        } catch (err) {
            notify(`Lỗi nạp Save Code: ${err && err.message ? err.message : "Chuỗi mã không hợp lệ!"}`);
        }
    });

    if (btnInitSoftReset) btnInitSoftReset.addEventListener("click", () => openResetConfirmStep("soft"));
    if (btnInitHardReset) btnInitHardReset.addEventListener("click", () => openResetConfirmStep("hard"));
    if (btnCancelReset) btnCancelReset.addEventListener("click", () => {
        pendingResetMode = null;
        if (saveResetConfirmBox) saveResetConfirmBox.classList.remove("open");
    });
    if (btnCopyRescueCode && saveResetRescueCode) {
        btnCopyRescueCode.addEventListener("click", () => {
            if (window.__elmoAch) window.__elmoAch.record("save_export");
            const val = saveResetRescueCode.value;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(val).then(
                    () => notify("📋 Đã copy Chuỗi Save Code Cứu Hộ vào Clipboard!"),
                    () => { saveResetRescueCode.select(); document.execCommand("copy"); notify("📋 Đã copy Mã Cứu Hộ!"); }
                );
            } else {
                saveResetRescueCode.select(); document.execCommand("copy"); notify("📋 Đã copy Mã Cứu Hộ!");
            }
        });
    }
    if (btnConfirmResetFinal) btnConfirmResetFinal.addEventListener("click", executeGachaReset);

    // Squad Builder events
    if (squadPresetTabs) {
        squadPresetTabs.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-squad-idx]");
            if (!btn) return;
            state.activeSquadIdx = Math.max(0, Math.min(2, Number(btn.dataset.squadIdx) || 0));
            selected3dSlotIdx = -1;
            saveState();
            renderSquad();
            playSfx("gfl2");
        });
    }
    if (btnSquadAutoFill) btnSquadAutoFill.addEventListener("click", autoFillBestSquad);
    if (btnSquadClear) {
        btnSquadClear.addEventListener("click", () => {
            state.squads[state.activeSquadIdx] = makeEmptySquad();
            selected3dSlotIdx = -1;
            saveState();
            renderSquad();
            notify(`🧹 Đã xóa trống Đội ${state.activeSquadIdx + 1}.`);
        });
    }
    if (squadBgPicker) {
        squadBgPicker.addEventListener("change", () => {
            if (patrolRunning) return;
            const bgId = squadBgPicker.value;
            if (!SQUAD_STAGE_BGS.some((b) => b.id === bgId)) return;
            state.squadStageBg = bgId;
            try { localStorage.setItem(SQUAD_BG_STORAGE_KEY, bgId); } catch (_) {}
            saveState();
            renderSquadBgPicker();
            playUiSfx("bg_switch");
        });
    }
    if (baFormationRow) {
        baFormationRow.addEventListener("click", (e) => {
            const pzoom = e.target.closest("[data-perk-zoom]");
            if (pzoom) {
                e.stopPropagation();
                if (typeof window.__elmoOpenPerkZoom === "function") {
                    window.__elmoOpenPerkZoom(pzoom.dataset.perkZoom);
                }
                return;
            }
            const toggleLine = e.target.closest("[data-toggle-line]");
            if (toggleLine) {
                e.stopPropagation();
                toggleSquadLineRole(Number(toggleLine.dataset.toggleLine));
                return;
            }
            const clr = e.target.closest("[data-clear-slot]");
            if (clr && !clr.disabled) {
                e.stopPropagation();
                const idx = Number(clr.dataset.clearSlot);
                state.squads[state.activeSquadIdx][idx] = { dollId: "", weaponId: 0 };
                saveState();
                playUiSfx("modal_close");
                renderSquad();
                return;
            }
            const pw = e.target.closest("[data-pick-weap]");
            if (pw && !pw.disabled) {
                e.stopPropagation();
                openSquadPicker("weapon", Number(pw.dataset.pickWeap));
                return;
            }
            const pd = e.target.closest("[data-pick-doll]");
            if (pd) {
                openSquadPicker("doll", Number(pd.dataset.pickDoll));
            }
        });
    }
    if (closeSquadPickerBtn) closeSquadPickerBtn.addEventListener("click", () => { squadPickerModal.classList.remove("open"); playUiSfx("modal_close"); });
    if (squadPickerModal) squadPickerModal.addEventListener("click", (e) => { if (e.target === squadPickerModal) { squadPickerModal.classList.remove("open"); playUiSfx("modal_close"); } });
    if (squadPickerSearch) squadPickerSearch.addEventListener("input", renderSquadPicker);
    if (squadPickerGrid) {
        squadPickerGrid.addEventListener("click", (e) => {
            if (!squadPickerCtx) return;
            const { slotIdx } = squadPickerCtx;
            const pd = e.target.closest("[data-sq-pick-doll]");
            if (pd && !pd.disabled) {
                state.squads[state.activeSquadIdx][slotIdx].dollId = pd.dataset.sqPickDoll;
                assignOptimalSlotPosition(state.activeSquadIdx, slotIdx);
                saveState();
                squadPickerModal.classList.remove("open");
                renderSquad();
                playUiSfx("grid_optimal");
                return;
            }
            const pw = e.target.closest("[data-sq-pick-weap]");
            if (pw && !pw.disabled) {
                state.squads[state.activeSquadIdx][slotIdx].weaponId = Number(pw.dataset.sqPickWeap);
                saveState();
                squadPickerModal.classList.remove("open");
                renderSquad();
                const d = dollById[state.squads[state.activeSquadIdx][slotIdx].dollId];
                const w = weaponById[Number(pw.dataset.sqPickWeap)];
                if (isSignatureMatch(d, w)) {
                    playLunchboxSfx("lb_collect");
                    notify(`★ SIGNATURE SYNC KÍCH HOẠT! ${d.name} × ${w.display_title} (+75% POWER)!`);
                } else {
                    playSfx("gfl2");
                }
            }
        });
    }

    // Dex events
    dexFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            dexFilterBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeDexFilter = btn.dataset.dexf || "dolls";
            playUiSfx("filter");
            renderDex();
        });
    });
    dexSearchInput.addEventListener("input", renderDex);
    dexGrid.addEventListener("click", (e) => {
        const card = e.target.closest(".dex-card");
        if (!card) return;
        if (card.dataset.dexDoll) { openDollDossierModal(card.dataset.dexDoll); return; }
        const wid = Number(card.dataset.dexWid || 0);
        if (wid && typeof window.__elmoOpenWeaponById === "function") { window.__elmoOpenWeaponById(wid, true, true); return; }
        if (card.dataset.dexTrash) openTrashDossierModal(card.dataset.dexTrash);
    });

    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        // Đóng duy nhất 1 modal đang nổi cao nhất theo đúng thứ tự z-index giảm dần
        if (gachaQuoteOverlay && gachaQuoteOverlay.classList.contains("open") && activeQuoteDoneFn) { activeQuoteDoneFn(); return; }
        if (gachaVideoOverlay.classList.contains("open") && activeVideoDoneFn) { activeVideoDoneFn(); return; }
        if (firstRevealOverlay.classList.contains("open")) {
            if (revealSequenceActive) { skipAllGachaReveals(); return; }
            closeShowcase();
            return;
        }
        // Thứ tự ưu tiên khóa chặt V5.2c: perkZoomModal(270) -> expMvpOverlay(262) -> expCutInOverlay(260) -> perkPicker/companionPicker(255) -> expeditionOverlay(245)
        const perkZoomEl = document.getElementById("perkZoomModal");
        if (perkZoomEl && perkZoomEl.classList.contains("open")) {
            if (typeof window.__elmoClosePerkZoom === "function") {
                window.__elmoClosePerkZoom();
            } else {
                perkZoomEl.classList.remove("open");
            }
            return;
        }
        const expMvpEl = document.getElementById("expMvpOverlay");
        if (expMvpEl && expMvpEl.classList.contains("open")) {
            if (window.__elmoPatrol && typeof window.__elmoPatrol.skipMvp === "function") {
                window.__elmoPatrol.skipMvp();
            } else {
                expMvpEl.classList.remove("open");
            }
            return;
        }
        const expCiEl = document.getElementById("expCutInOverlay");
        if (expCiEl && expCiEl.classList.contains("open")) {
            if (window.__elmoPatrol && typeof window.__elmoPatrol.skipCutIn === "function") {
                window.__elmoPatrol.skipCutIn();
            } else {
                expCiEl.classList.remove("open");
            }
            return;
        }
        if (core5Modal.classList.contains("open") && core5ClaimMode === "expedition_special_5") {
            core5Modal.classList.remove("open");
            playUiSfx("modal_close");
            return;
        }
        const expCodexEl = document.getElementById("expCodexModal");
        if (expCodexEl && expCodexEl.classList.contains("open")) {
            if (window.__elmoPatrol && typeof window.__elmoPatrol.closeCodexModal === "function") {
                window.__elmoPatrol.closeCodexModal();
            } else {
                expCodexEl.classList.remove("open");
            }
            return;
        }
        const expLogEl = document.getElementById("expLogisticsModal");
        if (expLogEl && expLogEl.classList.contains("open")) {
            if (window.__elmoPatrol && typeof window.__elmoPatrol.closeLogisticsModal === "function") {
                window.__elmoPatrol.closeLogisticsModal();
            } else {
                expLogEl.classList.remove("open");
            }
            return;
        }
        const perkPickEl = document.getElementById("perkPickerModal");
        if (perkPickEl && perkPickEl.classList.contains("open")) {
            if (window.__elmoPatrol && typeof window.__elmoPatrol.closePickers === "function") {
                window.__elmoPatrol.closePickers();
            } else {
                perkPickEl.classList.remove("open");
            }
            return;
        }
        const compPickEl = document.getElementById("companionPickerModal");
        if (compPickEl && compPickEl.classList.contains("open")) {
            if (window.__elmoPatrol && typeof window.__elmoPatrol.closePickers === "function") {
                window.__elmoPatrol.closePickers();
            } else {
                compPickEl.classList.remove("open");
            }
            return;
        }
        const traitPickEl = document.getElementById("traitPickerModal");
        if (traitPickEl && traitPickEl.classList.contains("open")) {
            if (window.__elmoPatrol && typeof window.__elmoPatrol.closePickers === "function") {
                window.__elmoPatrol.closePickers();
            } else {
                traitPickEl.classList.remove("open");
            }
            return;
        }
        const expOvEl = document.getElementById("expeditionOverlay");
        if (expOvEl && expOvEl.classList.contains("open")) {
            if (window.__elmoPatrol && typeof window.__elmoPatrol.handleEscapeKey === "function") {
                window.__elmoPatrol.handleEscapeKey();
            } else if (window.__elmoPatrol && typeof window.__elmoPatrol.openExtractScreen === "function") {
                window.__elmoPatrol.openExtractScreen();
            } else if (window.__elmoPatrol && typeof window.__elmoPatrol.closeOverlay === "function") {
                window.__elmoPatrol.closeOverlay();
            } else {
                expOvEl.classList.remove("open");
            }
            return;
        }
        if (pipRadioModalEl && pipRadioModalEl.classList.contains("open")) { closePipRadioModal(); return; }
        const lnMapEl = document.getElementById("lnMapModal");
        if (lnMapEl && lnMapEl.classList.contains("open")) return;
        if (ppModalEl && ppModalEl.classList.contains("open")) { closePullPlannerModal(); return; }
        if (historyModal.classList.contains("open")) { historyModal.classList.remove("open"); playUiSfx("modal_close"); return; }
        const arcModEl = document.getElementById("arcadeModal");
        if (arcModEl && arcModEl.classList.contains("open")) return;
        if (oathHallModalEl && oathHallModalEl.classList.contains("open")) { closeOathHallModal(); return; }
        if (saveCodeModal.classList.contains("open")) { saveCodeModal.classList.remove("open"); playUiSfx("modal_close"); return; }
        const achModEl = document.getElementById("achievementModal");
        if (achModEl && achModEl.classList.contains("open")) return;
        if (dollModal.classList.contains("open")) {
            if (dollVictoryTimer) { clearTimeout(dollVictoryTimer); dollVictoryTimer = null; }
            if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
            dollModal.classList.remove("open");
            playUiSfx("modal_close");
            return;
        }
        const npcModEl = document.getElementById("npcModal");
        const lnStatEl = document.getElementById("lnStatusModal");
        if ((npcModEl && npcModEl.classList.contains("open")) || (lnStatEl && lnStatEl.classList.contains("open"))) return;
        const detModEl = document.getElementById("detailModal");
        if (detModEl && detModEl.classList.contains("open")) return;
        if (roastModal.classList.contains("open")) { roastModal.classList.remove("open"); playUiSfx("modal_close"); return; }
        if (tgmCustomModal && tgmCustomModal.classList.contains("open")) { closeTgmCustomModal(); return; }
        if (core5Modal.classList.contains("open")) { core5Modal.classList.remove("open"); playUiSfx("modal_close"); return; }
        if (squadPickerModal && squadPickerModal.classList.contains("open")) { squadPickerModal.classList.remove("open"); playUiSfx("modal_close"); return; }
        if (stdTargetConfirmModal && stdTargetConfirmModal.classList.contains("open")) { stdTargetConfirmModal.classList.remove("open"); playUiSfx("modal_close"); return; }
        if (stdTargetModal && stdTargetModal.classList.contains("open")) { closeStdTargetModal(); return; }
        if (bannerInfoModal && bannerInfoModal.classList.contains("open")) { bannerInfoModal.classList.remove("open"); playUiSfx("modal_close"); return; }
        if (gLunchboxOverlay && gLunchboxOverlay.classList.contains("open")) { closeLunchboxOverlay(false); return; }
        if (isResultOverlayOpen()) { closeResultOverlay(false); return; }
    });

    // Bridge cho mô-đun 100 Thành Tựu Đa Vũ Trụ (assets/data/elmo_achievements.js)
    window.__elmoGetGachaAchSnapshot = function () {
        const ownedDolls = state.ownedDolls || {};
        const ownedDollCount = Object.keys(ownedDolls).filter((k) => ownedDolls[k] > 0).length;
        const XOVER_UNIS = new Set(["metro", "mgsv", "tlou", "rust", "gits", "psychopass"]);
        let ownedCrossoverWeapons = 0;
        Object.keys(state.ownedWeapons || {}).forEach((wid) => {
            if (state.ownedWeapons[wid] > 0) {
                const w = weaponById[Number(wid)];
                if (w && XOVER_UNIS.has(String(w.universe || "").toLowerCase())) ownedCrossoverWeapons += 1;
            }
        });
        const ls = state.luckStats || {};
        const pities = Array.isArray(ls.star5Pities) ? ls.star5Pities : [];
        const star5Count = Math.max(pities.length, (state.ssrHistory || []).length, (state.pullHistory || []).filter((x) => x.rarity === 5).length);
        const minPity = pities.length ? Math.min(...pities) : 0;
        const maxPity = pities.length ? Math.max(...pities) : 0;
        let maxGfl2Lvl = 0, maxGfl1Lvl = 1, maxWeaponLvl = 1;
        DOLL_ROSTER.forEach((d) => {
            if (!(ownedDolls[d.id] > 0)) return;
            const lv = getDollLevel(d);
            const tp = getDollUpgType(d);
            if (tp === "gfl2") maxGfl2Lvl = Math.max(maxGfl2Lvl, lv);
            else if (tp === "gfl1") maxGfl1Lvl = Math.max(maxGfl1Lvl, lv);
        });
        Object.keys(state.ownedWeapons || {}).forEach((wid) => {
            if (state.ownedWeapons[wid] > 0) maxWeaponLvl = Math.max(maxWeaponLvl, getWeaponLevel(Number(wid)));
        });
        const oathCount = Object.keys(state.oaths || {}).length;
        const oathNicknameCount = Object.values(state.oaths || {}).filter((o) => o && String(o.nickname || "").trim().length > 0).length;
        let bestSquadFilled = 0, bestSquadSync = 0, bestSquadPower = 0, fullSquadPresets = 0;
        (state.squads || []).forEach((sq, sqIdx) => {
            if (!Array.isArray(sq)) return;
            const posList = sanitizeSquadPosList((state.squadPositions || [])[sqIdx]);
            let filled = 0, sync = 0, pow = 0;
            sq.forEach((sl, slIdx) => {
                if (sl && sl.dollId) filled += 1;
                const st = calcSquadSlotStats(sl, slIdx, sq, posList);
                if (st.sigSync) sync += 1;
                pow += st.power;
            });
            if (filled >= 4) fullSquadPresets += 1;
            bestSquadFilled = Math.max(bestSquadFilled, filled);
            bestSquadSync = Math.max(bestSquadSync, sync);
            bestSquadPower = Math.max(bestSquadPower, pow);
        });
        return {
            ownedDolls,
            ownedWeapons: state.ownedWeapons || {},
            ownedDollCount,
            ownedCrossoverWeapons,
            totalPulls: Number(state.totalPulls || 0),
            star5Count,
            minPity,
            maxPity,
            losses5050: Number(ls.losses5050 || 0),
            standard260Claimed: Number(state.standard260Claimed || 0),
            maxGfl2Lvl,
            maxGfl1Lvl,
            maxWeaponLvl,
            oathCount,
            oathNicknameCount,
            lnClaimed: Object.assign({}, state.lnClaimedChapters || {}),
            bestSquadFilled,
            bestSquadSync,
            bestSquadPower,
            fullSquadPresets,
            expStats: (state.expMeta && state.expMeta.stats) ? JSON.parse(JSON.stringify(state.expMeta.stats)) : {},
            expUnlockedComps: (state.expMeta && Array.isArray(state.expMeta.unlockedCompanions)) ? state.expMeta.unlockedCompanions.slice() : [],
            expSeenRelicIds: (state.expMeta && Array.isArray(state.expMeta.seenRelicIds)) ? state.expMeta.seenRelicIds.slice() : [],
            expQuirkTriggerCount: Math.max(0, Math.floor(Number((state.expMeta && state.expMeta.quirkTriggerCount) || 0)) || 0),
        };
    };
    // V4.1c: Cơ chế trao thưởng nhân vật Thành Tựu an toàn (chống cộng trùng, mở First Reveal nhãn KỸ SƯ ELMO, tự quy đổi +30 Mảnh khi vượt V6 MAX!)
    function grantAchievementDoll(dollId, sourceLabel = "Thành Tựu Trạm Elmo", showFirstReveal = true) {
        const d = dollById[dollId];
        if (!d) return null;
        const prev = state.ownedDolls[d.id] || 0;
        const unitLbl = getUnitRoleLabel(d);
        let res = null;
        if (prev === 0) {
            state.ownedDolls[d.id] = 1;
            state.dollUpgrade[d.id] = getDollBaseLevel(d);
            res = {
                kind: "doll", rarity: d.rarity, doll: d, isNew: true, count: 1,
                isRateUp: true, offRate: false, bonusCores: 0, bonusDummyCores: 0, maxDupeBonus: false, dupeAdded: false,
            };
            recordPullHistory(sourceLabel, res, `🔧 ${unitLbl} · Gia Nhập!`);
            saveState();
            renderHud();
            if (activeGachaSub === "dex") renderDex();
            if (isSquadHubVisible()) renderSquad();
            notify(`🔧 CHÚC MỪNG! ${unitLbl} · NHÂN SỰ — ${d.name} (V0) đã chính thức gia nhập biên chế Tàu Elmo!`);
            if (showFirstReveal) {
                const achMod = document.getElementById("achievementModal");
                if (achMod && achMod.classList.contains("open")) achMod.classList.remove("open");
                openFirstRevealShowcase([res], () => {
                    renderHud();
                    if (activeGachaSub === "dex") renderDex();
                });
            }
            return { isNew: true, overflow: false, coresAdded: 0, res };
        }
        const curLvl = getDollLevel(d);
        const curDupes = Number(state.dollDupes[d.id] || 0);
        const maxLvl = getDollMaxLevel(d);
        const overflow = (curLvl + curDupes) >= maxLvl;
        state.ownedDolls[d.id] = prev + 1;
        let coresAdded = 0;
        if (overflow) {
            coresAdded = 30;
            state.cores += 30;
            res = {
                kind: "doll", rarity: d.rarity, doll: d, isNew: false, count: prev + 1,
                isRateUp: true, offRate: false, bonusCores: 30, bonusDummyCores: 0, maxDupeBonus: true, dupeAdded: false,
            };
            recordPullHistory(sourceLabel, res, `🔧 ${unitLbl} · Dư V6 MAX (+30 Mảnh)`);
            notify(`🔧 ${unitLbl} · ${d.name} đã đủ bản sao V6 MAX! Bản sao dư từ "${sourceLabel}" tự quy đổi thành +30 Mảnh!`);
        } else {
            state.dollDupes[d.id] = curDupes + 1;
            res = {
                kind: "doll", rarity: d.rarity, doll: d, isNew: false, count: prev + 1,
                isRateUp: true, offRate: false, bonusCores: 0, bonusDummyCores: 0, maxDupeBonus: false, dupeAdded: true,
            };
            recordPullHistory(sourceLabel, res, `🔧 ${unitLbl} · +1 Bản sao nâng V6`);
            notify(`🔧 +1 Bản sao ${unitLbl} · ${d.name} (${sourceLabel}) — sẵn sàng nâng cấp V${curLvl} ➔ V${Math.min(maxLvl, curLvl + curDupes + 1)}!`);
        }
        saveState();
        renderHud();
        if (activeGachaSub === "shop") renderTradingPost();
        if (activeGachaSub === "dex") renderDex();
        if (isSquadHubVisible()) renderSquad();
        return { isNew: false, overflow, coresAdded, res };
    }
    window.__elmoGrantAchievementDoll = grantAchievementDoll;

    window.__elmoGrantAchReward = function (rew, sourceLabel = "Thành Tựu Trạm Elmo") {
        if (!rew || typeof rew !== "object") return;
        if (rew.targeted) state.targetedTickets += Number(rew.targeted) || 0;
        if (rew.standard) state.standardTickets += Number(rew.standard) || 0;
        if (rew.lunchbox) state.lunchboxes += Number(rew.lunchbox) || 0;
        if (rew.cores) state.cores += Number(rew.cores) || 0;
        if (rew.dummyCores) state.dummyCores += Number(rew.dummyCores) || 0;
        if (rew.techScrap) {
            if (window.__elmoPatrolBridge && typeof window.__elmoPatrolBridge.getExpMeta === "function") {
                window.__elmoPatrolBridge.getExpMeta();
            }
            if (state.expMeta) state.expMeta.techScrap = Math.max(0, Number(state.expMeta.techScrap || 0)) + (Number(rew.techScrap) || 0);
        }
        if (rew.rings) state.covenantRings = (state.covenantRings || 0) + (Number(rew.rings) || 0);
        // Thưởng tặng 1 bản Doro gốc khi đạt Thành Tựu #095 (chọc Doro 10 lần)!
        if (rew.doro && dollById["doll_doro"]) {
            const cnt = Math.max(1, Number(rew.doro) || 1);
            let lastRev = null;
            for (let k = 0; k < cnt; k++) {
                lastRev = grantDoll(dollById["doll_doro"], true, false);
                recordPullHistory("Thành Tựu #095 (Chọc Doro ×10)", lastRev, "🎀 Doro Gia Nhập!");
            }
            if (lastRev) {
                notify("🎀 CHÚC MỪNG! Doro (5★) đã chính thức gia nhập biên chế Tàu Elmo! (Mở Vault-Tec Lunchbox với tỷ lệ ẩn 1% 'Đi Lậu Vé' để nâng MLB / Core +7 & Thệ Ước!)");
            }
        }
        // V4.1c: Trao Mayling Shen (KỸ SƯ ELMO — V0 -> V6 MAX) qua 7 Thành Tựu Trạm Elmo!
        if (rew.mayling && dollById["doll_mayling"]) {
            const cnt = Math.max(1, Number(rew.mayling) || 1);
            for (let k = 0; k < cnt; k++) {
                grantAchievementDoll("doll_mayling", sourceLabel, k === 0);
            }
        }
        // Thưởng thêm tài nguyên Xưởng Chế Tạo Doll khi nhận thưởng Thành Tựu!
        addProdResources(150, true);
        saveState();
        renderHud();
        if (activeGachaSub === "shop") renderTradingPost();
        if (activeGachaSub === "prod") renderProduction();
        if (activeGachaSub === "dex") renderDex();
        if (isSquadHubVisible()) renderSquad();
        if (window.__elmoPatrol && typeof window.__elmoPatrol.onMetaUpdated === "function") {
            window.__elmoPatrol.onMetaUpdated();
        }
    };
    window.__elmoGrantArcadeReward = function (rew) {
        if (!rew || typeof rew !== "object") return;
        if (rew.standard) state.standardTickets += Math.max(0, Number(rew.standard) || 0);
        if (rew.targeted) state.targetedTickets += Math.max(0, Number(rew.targeted) || 0);
        if (rew.prodAll) addProdResources(Math.max(0, Number(rew.prodAll) || 0), true);
        saveState();
        renderHud();
        if (activeGachaSub === "shop") renderTradingPost();
        if (activeGachaSub === "prod") renderProduction();
    };
    window.__elmoAddRedundantPieces = function (amount) {
        const delta = Math.max(0, Math.floor(Number(amount) || 0));
        if (!delta) return state.cores;
        state.cores = (Number(state.cores) || 0) + delta;
        saveState();
        renderHud();
        if (activeGachaSub === "shop") renderTradingPost();
        return state.cores;
    };

    // Bridge thưởng hoàn thành Chương Chính Truyện Light Novel (lưu luôn vào localStorage & Save Code)
    window.__elmoGetClaimedChapters = function () {
        return Object.assign({}, state.lnClaimedChapters || {});
    };
    window.__elmoGrantChapterReward = function (chapNum, chapTitle) {
        const key = String(chapNum);
        if (!state.lnClaimedChapters || typeof state.lnClaimedChapters !== "object") {
            state.lnClaimedChapters = {};
        }
        if (state.lnClaimedChapters[key]) {
            return { granted: false, alreadyClaimed: true };
        }
        state.lnClaimedChapters[key] = true;
        state.targetedTickets += 10;
        state.lunchboxes += 1;
        addProdResources(400, true);
        saveState();
        renderHud();
        if (activeGachaSub === "shop") renderTradingPost();
        if (activeGachaSub === "prod") renderProduction();
        playLunchboxSfx("lb_collect");
        const titlePart = chapTitle ? ` — ${chapTitle}` : "";
        notify(`🏆 Hoàn thành Chương ${key}${titlePart}! Thưởng nóng: +10 Vé Giới Hạn, +1 Lunchbox & +400×4 Tài nguyên Xưởng!`);
        return { granted: true, alreadyClaimed: false, targetedTickets: state.targetedTickets, lunchboxes: state.lunchboxes };
    };

    // V4.6: Cầu nối chuẩn cho mô-đun Tuần Tra Commonwealth (assets/data/elmo_patrol.js)
    window.__elmoPatrolBridge = {
        getSquadSnapshot() {
            const sqIdx = Math.max(0, Math.min(2, state.activeSquadIdx || 0));
            const squad = state.squads[sqIdx] || makeEmptySquad();
            const posList = sanitizeSquadPosList(state.squadPositions[sqIdx]);
            const achApi = window.__elmoAch || null;
            const dorothyFormOn = Boolean(achApi && typeof achApi.isDorothyFormActive === "function" && achApi.isDorothyFormActive());
            const dorProf = (dorothyFormOn && achApi && achApi.dorothyProfile) ? achApi.dorothyProfile : null;
            let totalPower = 0, totalAtk = 0, totalDef = 0, totalTech = 0, sigCount = 0, classSyncCount = 0, optimalCount = 0;
            const units = [];
            squad.forEach((sl, slotIdx) => {
                if (!sl || !sl.dollId || !isCombatEligibleDoll(sl.dollId) || !dollById[sl.dollId]) return;
                const d = dollById[sl.dollId];
                const w = sl.weaponId ? weaponById[Number(sl.weaponId)] : null;
                const st = calcSquadSlotStats(sl, slotIdx, squad, posList);
                const posEval = st.posEval || evaluateTacticalPosition(d, slotIdx, squad, posList);
                const p = posList[slotIdx] || { r: slotIdx, c: 0 };
                const dType = getDollUpgType(d);
                const dLvl = getDollLevel(d);
                const lvlLabel = dType === "gfl1" ? `x${dLvl}` : (dType === "nikke" ? `LB${dLvl}` : `V${dLvl}`);
                const oathRec = (state.oaths && state.oaths[d.id]) || null;
                const isDor = Boolean(d.id === "doll_doro" && dorProf);
                const dispName = isDor ? "Dorothy" : (oathRec && oathRec.nickname ? oathRec.nickname : d.name);
                totalPower += st.power;
                totalAtk += st.atk;
                totalDef += st.def;
                totalTech += st.tech;
                if (st.sigSync) sigCount += 1;
                if (st.classSync) classSyncCount += 1;
                if (posEval && posEval.optimal) optimalCount += 1;
                const sqVis = resolveDollChibiVisual(d, isDor, dorProf);
                const portraitSrc = isDor ? dorProf.fullImg : (d.portrait_url || d.full_image_url || d.chibi_url || "");
                const expSk = (window.__ELMO_EXPEDITION_DATA && window.__ELMO_EXPEDITION_DATA.skillsByDollId)
                    ? window.__ELMO_EXPEDITION_DATA.skillsByDollId[d.id]
                    : null;
                const perkKeyVal = String((expSk && expSk.perkKey) || d.perk_common_key || "Gun Nut");
                const perkSlugVal = String((expSk && expSk.perkSlug) || perkKeyVal.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "gun_nut");
                const wImgUrl = w ? (w.weapon_image_url || w.mod_cover_image_url || "") : "";
                units.push({
                    slotIdx,
                    dollId: d.id,
                    name: dispName,
                    wclass: String(d.wclass || "AR").toUpperCase(),
                    rarity: Number(d.rarity || 4),
                    gameVersion: String(d.game_version || "GFL2"),
                    levelLabel: lvlLabel,
                    isOathed: Boolean(oathRec),
                    r: p.r,
                    c: p.c,
                    lineRole: p.c <= 1 ? "TIỀN" : "HẬU",
                    isFrontLine: p.c <= 1,
                    coord: posEval ? posEval.coord : `${["A","B","C","D"][p.r] || "A"}${p.c + 1}`,
                    optimalPos: Boolean(posEval && posEval.optimal),
                    posRoleName: posEval && posEval.rule ? posEval.rule.roleName : "",
                    posBonusText: posEval && posEval.rule ? posEval.rule.bonusText : "",
                    weaponId: w ? Number(w.id) : 0,
                    weaponName: w ? shortName(w.display_title || w.raw_heading || `#${w.id}`, 34) : "",
                    weaponFullName: w ? String(w.display_title || w.raw_heading || `#${w.id}`) : "",
                    weaponImg: wImgUrl,
                    weaponLevel: w ? getWeaponLevel(w.id) : 0,
                    sigSync: Boolean(st.sigSync),
                    classSync: Boolean(st.classSync),
                    atk: st.atk,
                    def: st.def,
                    tech: st.tech,
                    power: st.power,
                    voiceUrl: d.greeting_voice_url || d.voice_url || "",
                    portraitUrl: portraitSrc,
                    fullImageUrl: isDor ? dorProf.fullImg : (d.full_image_url || portraitSrc),
                    chibiUrl: isDor ? dorProf.chibiImg : (d.chibi_gfl1_static || d.chibi_gfl2_static || d.chibi_url || sqVis.staticSrc || portraitSrc),
                    chibiDisplaySrc: sqVis.displaySrc || sqVis.staticSrc || portraitSrc,
                    staticSrc: sqVis.staticSrc || portraitSrc,
                    isPortraitMode: Boolean(sqVis.isPortraitMode),
                    chibiMode: sqVis.mode || "gfl1",
                    animIdle: (!isDor && d.chibi_anim_idle) ? d.chibi_anim_idle : "",
                    animMove: (!isDor && d.chibi_anim_move) ? d.chibi_anim_move : "",
                    animAttack: (!isDor && d.chibi_anim_attack) ? d.chibi_anim_attack : "",
                    animVictory: (!isDor && d.chibi_anim_victory) ? d.chibi_anim_victory : "",
                    skillName: String((expSk && expSk.skillName) || d.skill_name || "Tấn Công Chiến Thuật"),
                    skillDescVi: String((expSk && expSk.skillDescVi) || d.skill_desc_vi || ""),
                    ultName: String((expSk && expSk.ultName) || d.ult_name || d.skill_name || "Kỹ Năng Tối Thượng"),
                    ultDescVi: String((expSk && expSk.ultDescVi) || d.ult_desc_vi || d.skill_desc_vi || ""),
                    element: String((expSk && expSk.element) || d.element || "Physical"),
                    archetype: String((expSk && expSk.archetype) || d.archetype || "burst"),
                    hasSummon: Boolean(expSk ? expSk.hasSummon : d.has_summon),
                    summonUnit: String((expSk && expSk.summonUnit) || d.summon_unit || ""),
                    summonType: String((expSk && expSk.summonType) || ""),
                    summonRole: String((expSk && expSk.summonRole) || ""),
                    summonRoleDesc: String((expSk && expSk.summonRoleDesc) || ""),
                    summonSprite: String((expSk && expSk.summonSprite) || d.summon_sprite || ""),
                    perkKey: perkKeyVal,
                    perkSlug: perkSlugVal,
                    perkIcon: (expSk && expSk.perkIcon) || `assets/patrol/perks/${perkSlugVal}.webp`,
                    perkSpecialCol: String((expSk && expSk.perkSpecialCol) || "I"),
                    perkEncounterTag: String((expSk && expSk.perkEncounterTag) || "TECH"),
                    special: (expSk && expSk.special) ? Object.assign({}, expSk.special) : { S: 6, P: 6, E: 6, C: 6, I: 6, A: 6, L: 6 },
                    quoteVi: String(d.greeting_quote_vi || d.quote_vi || d.ult_desc_vi || "Toàn đội yểm trợ — khai hỏa!"),
                });
            });
            return { sqIdx, totalPower, totalAtk, totalDef, totalTech, sigCount, classSyncCount, optimalCount, units };
        },
        getUnlockedPerks() {
            const perkMap = {};
            const owned = state.ownedDolls || {};
            const sqIdx = Math.max(0, Math.min(2, state.activeSquadIdx || 0));
            const deployedIds = new Set((state.squads[sqIdx] || []).filter((s) => s && s.dollId).map((s) => s.dollId));
            const expSkills = (window.__ELMO_EXPEDITION_DATA && window.__ELMO_EXPEDITION_DATA.skillsByDollId) || {};
            DOLL_ROSTER.forEach((d) => {
                if (!d) return;
                const expSk = expSkills[d.id] || null;
                const pk = String((expSk && expSk.perkKey) || d.perk_common_key || "").trim();
                const pslug = String((expSk && expSk.perkSlug) || pk.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")).trim();
                if (!pk || !pslug) return;
                const isUnlocked = Boolean(owned[d.id] > 0 || deployedIds.has(d.id));
                if (!perkMap[pslug]) perkMap[pslug] = { slug: pslug, key: pk, unlocked: false, dolls: [] };
                if (isUnlocked) {
                    perkMap[pslug].unlocked = true;
                    if (perkMap[pslug].dolls.length < 4) perkMap[pslug].dolls.push(d.name);
                }
            });
            return Object.values(perkMap).sort((a, b) => (b.unlocked ? 1 : 0) - (a.unlocked ? 1 : 0) || a.key.localeCompare(b.key));
        },
        getV50Data() {
            return {
                sprites: (GACHA && GACHA.v50Sprites) || {},
                skillsSummary: (GACHA && GACHA.v50SkillsSummary) || {},
            };
        },
        isDorothyUnlocked() {
            return isDorothyUnlockedSafe();
        },
        setExpeditionBgm(mode) {
            if (window.__elmoExpeditionAudio && typeof window.__elmoExpeditionAudio.setState === "function") {
                window.__elmoExpeditionAudio.setState(mode);
            }
        },
        getExpeditionBgmInfo() {
            const expInfo = (window.__elmoExpeditionAudio && typeof window.__elmoExpeditionAudio.getState === "function")
                ? window.__elmoExpeditionAudio.getState()
                : { active: false, enabled: true, mode: "lobby", trackPath: "", trackTitle: "", paused: true, duckLevel: 1 };
            return Object.assign({}, expInfo, {
                globalBgmPaused: Boolean(bgmAudio.paused),
                globalBgmKey: currentBgmKey,
                radioChannel,
                activeMainTab,
                activeHubSub,
                suspendedZones: Array.from(bgmSuspendedZones),
            });
        },
        playCombatVoice(url, opts) {
            if (typeof window.__elmoPlayCombatVoice === "function") {
                window.__elmoPlayCombatVoice(url, opts || {});
            } else if (opts && typeof opts.onEnd === "function") {
                opts.onEnd();
            }
        },
        stopCombatVoice() {
            if (typeof window.__elmoStopCombatVoice === "function") {
                window.__elmoStopCombatVoice(false);
            }
        },
        playDollVoice(url) {
            if (url && typeof window.__elmoPlayCombatVoice === "function") {
                try { window.__elmoPlayCombatVoice(url, { duckBgm: true }); } catch (_) {}
            } else if (url && typeof window.__elmoPlayTdollVoice === "function") {
                try { window.__elmoPlayTdollVoice(url, null, null); } catch (_) {}
            }
        },
        setUnitAnimState() {},
        isChibiAnimOn() { return isChibiAnimActive(); },
        getPatrolState() {
            const today = todayYMD();
            if (state.patrolDailyDate !== today) {
                state.patrolDailyDate = today;
                state.patrolDailyUsed = 0;
                saveState();
            }
            return {
                cleared: Object.assign({}, state.patrolCleared || {}),
                dailyDate: state.patrolDailyDate,
                dailyUsed: Math.max(0, Math.min(3, Number(state.patrolDailyUsed || 0))),
                dailyMax: 3,
                today,
            };
        },
        getExpMeta() {
            const today = todayYMD();
            const curWeekK = getIsoWeekKey();
            const curMonthK = getYearMonthKey();
            if (!state.expMeta || typeof state.expMeta !== "object" || Array.isArray(state.expMeta)) {
                state.expMeta = {
                    v: 61,
                    techScrap: 0,
                    unlockedCompanions: ["auto_mr_handy"],
                    companionLevels: { auto_mr_handy: 1 },
                    salvagedFlags: {},
                    salvagedChassis: {},
                    elmoUpgrades: { pin_cap: 0, start_caps: 0, start_kit: 0, rad_armor: 0, shop_disc: 0, scrap_yield: 0 },
                    seenAltPerks: [],
                    unlockedAltPerks: [],
                    awakenedChallenges: [],
                    unlockedV2Challenges: [],
                    logisticsPurchases: { weekly: {}, monthly: {} },
                    clearedNodesEver: {},
                    squadCooldowns: {},
                    dailyRunsUsed: 0,
                    lastRunDate: today,
                    hardcoreLunchboxDate: "",
                    overstayLunchboxDate: "",
                    seenRelicIds: [],
                    quirkTriggerCount: 0,
                    selectedTraitId: "",
                };
            }
            if (!Array.isArray(state.expMeta.seenRelicIds)) state.expMeta.seenRelicIds = [];
            state.expMeta.quirkTriggerCount = Math.max(0, Math.floor(Number(state.expMeta.quirkTriggerCount || 0)) || 0);
            if (typeof state.expMeta.selectedTraitId !== "string") state.expMeta.selectedTraitId = "";
            if (!Array.isArray(state.expMeta.unlockedCompanions) || !state.expMeta.unlockedCompanions.length) {
                state.expMeta.unlockedCompanions = ["auto_mr_handy"];
            }
            if (!state.expMeta.unlockedCompanions.includes("auto_mr_handy")) {
                state.expMeta.unlockedCompanions.unshift("auto_mr_handy");
            }
            if (!state.expMeta.companionLevels || typeof state.expMeta.companionLevels !== "object" || Array.isArray(state.expMeta.companionLevels)) {
                state.expMeta.companionLevels = { auto_mr_handy: 1 };
            }
            state.expMeta.unlockedCompanions.forEach((cid) => {
                if (!state.expMeta.companionLevels[cid]) state.expMeta.companionLevels[cid] = 1;
            });
            if (!state.expMeta.salvagedFlags || typeof state.expMeta.salvagedFlags !== "object" || Array.isArray(state.expMeta.salvagedFlags)) state.expMeta.salvagedFlags = {};
            if (!state.expMeta.elmoUpgrades || typeof state.expMeta.elmoUpgrades !== "object" || Array.isArray(state.expMeta.elmoUpgrades)) {
                state.expMeta.elmoUpgrades = { pin_cap: 0, start_caps: 0, start_kit: 0, rad_armor: 0, shop_disc: 0, scrap_yield: 0 };
            }
            if (!Array.isArray(state.expMeta.seenAltPerks)) state.expMeta.seenAltPerks = [];
            if (!Array.isArray(state.expMeta.unlockedAltPerks)) state.expMeta.unlockedAltPerks = [];
            if (!Array.isArray(state.expMeta.awakenedChallenges)) state.expMeta.awakenedChallenges = [];
            if (!Array.isArray(state.expMeta.unlockedV2Challenges)) state.expMeta.unlockedV2Challenges = [];
            if (!state.expMeta.stats || typeof state.expMeta.stats !== "object" || Array.isArray(state.expMeta.stats)) {
                state.expMeta.stats = {
                    killsByType: { super_mutant: 0, robot: 0, insect: 0, animal: 0, abomination: 0 },
                    totalKills: 0, mysteriousStrangerProcs: 0, critStreakProcs: 0, glitchReboots: 0,
                    energyDmg: 0, meleeDmg: 0, closeKills: 0, x111OrRadClears: 0, jetUsed: 0,
                    chemsUsed: 0, vampireKills: 0, healItemsUsed: 0, powerArmorKills: 0,
                    outpostsCleared: 0, outpostsBrokenTactical: 0, campaignsCleared: [], seenEncounters: [],
                };
            }
            if (!state.expMeta.stats.killsByType || typeof state.expMeta.stats.killsByType !== "object" || Array.isArray(state.expMeta.stats.killsByType)) {
                state.expMeta.stats.killsByType = { super_mutant: 0, robot: 0, insect: 0, animal: 0, abomination: 0 };
            }
            if (!Array.isArray(state.expMeta.stats.campaignsCleared)) state.expMeta.stats.campaignsCleared = [];
            if (!Array.isArray(state.expMeta.stats.seenEncounters)) state.expMeta.stats.seenEncounters = [];
            if (!state.expMeta.logisticsPurchases || typeof state.expMeta.logisticsPurchases !== "object" || Array.isArray(state.expMeta.logisticsPurchases)) {
                state.expMeta.logisticsPurchases = { weekly: {}, monthly: {} };
            }
            if (!state.expMeta.logisticsPurchases.weekly || typeof state.expMeta.logisticsPurchases.weekly !== "object" || Array.isArray(state.expMeta.logisticsPurchases.weekly)) state.expMeta.logisticsPurchases.weekly = {};
            if (!state.expMeta.logisticsPurchases.monthly || typeof state.expMeta.logisticsPurchases.monthly !== "object" || Array.isArray(state.expMeta.logisticsPurchases.monthly)) state.expMeta.logisticsPurchases.monthly = {};
            if (!state.expMeta.clearedNodesEver || typeof state.expMeta.clearedNodesEver !== "object" || Array.isArray(state.expMeta.clearedNodesEver)) {
                state.expMeta.clearedNodesEver = {};
            }
            if (!state.expMeta.squadCooldowns || typeof state.expMeta.squadCooldowns !== "object" || Array.isArray(state.expMeta.squadCooldowns)) {
                state.expMeta.squadCooldowns = {};
            }
            const nowCdMs = Date.now();
            let cdCleaned = false;
            ["0", "1", "2"].forEach((k) => {
                const rec = state.expMeta.squadCooldowns[k];
                if (rec && Number(rec.until || 0) <= nowCdMs) {
                    delete state.expMeta.squadCooldowns[k];
                    cdCleaned = true;
                }
            });
            if (state.expMeta.lastRunDate !== today) {
                state.expMeta.lastRunDate = today;
                state.expMeta.dailyRunsUsed = 0;
                state.patrolDailyDate = today;
                state.patrolDailyUsed = 0;
                cdCleaned = true;
            }
            if (cdCleaned) saveState();
            const outSqCd = {};
            ["0", "1", "2"].forEach((k) => {
                const rec = state.expMeta.squadCooldowns[k];
                if (rec && Number(rec.until || 0) > nowCdMs) {
                    outSqCd[k] = { until: Number(rec.until), reason: String(rec.reason || "Bảo trì dã chiến") };
                }
            });
            return {
                v: 60,
                techScrap: Number(state.expMeta.techScrap || 0),
                unlockedCompanions: state.expMeta.unlockedCompanions.slice(),
                companionLevels: Object.assign({}, state.expMeta.companionLevels),
                salvagedFlags: Object.assign({}, state.expMeta.salvagedFlags),
                salvagedChassis: Object.assign({}, state.expMeta.salvagedChassis || {}),
                elmoUpgrades: Object.assign({ pin_cap: 0, start_caps: 0, start_kit: 0, rad_armor: 0, shop_disc: 0, scrap_yield: 0 }, state.expMeta.elmoUpgrades),
                seenAltPerks: state.expMeta.seenAltPerks.slice(),
                unlockedAltPerks: state.expMeta.unlockedAltPerks.slice(),
                awakenedChallenges: state.expMeta.awakenedChallenges.slice(),
                unlockedV2Challenges: state.expMeta.unlockedV2Challenges.slice(),
                stats: JSON.parse(JSON.stringify(state.expMeta.stats)),
                logisticsPurchases: {
                    weekly: { [curWeekK]: Object.assign({}, state.expMeta.logisticsPurchases.weekly[curWeekK] || {}) },
                    monthly: { [curMonthK]: Object.assign({}, state.expMeta.logisticsPurchases.monthly[curMonthK] || {}) },
                },
                clearedNodesEver: Object.assign({}, state.expMeta.clearedNodesEver || {}),
                squadCooldowns: outSqCd,
                dailyRunsUsed: Math.max(0, Math.min(3, Number(state.expMeta.dailyRunsUsed || 0))),
                dailyMax: 3,
                lastRunDate: state.expMeta.lastRunDate,
                hardcoreLunchboxDate: typeof state.expMeta.hardcoreLunchboxDate === "string" ? state.expMeta.hardcoreLunchboxDate : "",
                overstayLunchboxDate: typeof state.expMeta.overstayLunchboxDate === "string" ? state.expMeta.overstayLunchboxDate : "",
                seenRelicIds: Array.isArray(state.expMeta.seenRelicIds) ? state.expMeta.seenRelicIds.slice() : [],
                quirkTriggerCount: Math.max(0, Math.floor(Number(state.expMeta.quirkTriggerCount || 0)) || 0),
                selectedTraitId: typeof state.expMeta.selectedTraitId === "string" ? state.expMeta.selectedTraitId.trim() : "",
                today,
                weekKey: curWeekK,
                monthKey: curMonthK,
            };
        },
        setSelectedTrait(traitId) {
            this.getExpMeta();
            const clean = typeof traitId === "string" ? traitId.trim() : "";
            state.expMeta.selectedTraitId = clean;
            saveState();
            return this.getExpMeta();
        },
        recordExpV62Meta(patch) {
            const p = patch || {};
            this.getExpMeta();
            let changed = false;
            if (!Array.isArray(state.expMeta.seenRelicIds)) state.expMeta.seenRelicIds = [];
            const addRelic = (rid) => {
                const s = String(rid || "").trim();
                if (s && !state.expMeta.seenRelicIds.includes(s)) {
                    state.expMeta.seenRelicIds.push(s);
                    changed = true;
                }
            };
            if (p.seenRelicId) addRelic(p.seenRelicId);
            if (Array.isArray(p.seenRelicIds)) p.seenRelicIds.forEach(addRelic);
            const incQ = Math.max(0, Math.floor(Number(p.incQuirkTrigger || 0)) || 0);
            if (incQ > 0) {
                state.expMeta.quirkTriggerCount = Math.max(0, Math.floor(Number(state.expMeta.quirkTriggerCount || 0)) || 0) + incQ;
                changed = true;
            }
            if (p.selectedTraitId !== undefined) {
                const cleanTr = typeof p.selectedTraitId === "string" ? p.selectedTraitId.trim() : "";
                if (state.expMeta.selectedTraitId !== cleanTr) {
                    state.expMeta.selectedTraitId = cleanTr;
                    changed = true;
                }
            }
            if (changed) saveState();
            return this.getExpMeta();
        },
        recordExpStats(patch) {
            const p = patch || {};
            this.getExpMeta();
            const st = state.expMeta.stats;
            let changed = false;
            if (p.killsByType && typeof p.killsByType === "object") {
                ["super_mutant", "robot", "insect", "animal", "abomination"].forEach((k) => {
                    const add = Math.max(0, Math.floor(Number(p.killsByType[k] || 0)));
                    if (add > 0) { st.killsByType[k] = (Number(st.killsByType[k]) || 0) + add; changed = true; }
                });
            }
            const NUM_KEYS = [
                "totalKills", "mysteriousStrangerProcs", "critStreakProcs", "glitchReboots",
                "energyDmg", "meleeDmg", "closeKills", "x111OrRadClears", "jetUsed",
                "chemsUsed", "vampireKills", "healItemsUsed", "powerArmorKills",
                "outpostsCleared", "outpostsBrokenTactical",
            ];
            NUM_KEYS.forEach((k) => {
                const add = Math.max(0, Math.floor(Number(p[k] || 0)));
                if (add > 0) { st[k] = (Number(st[k]) || 0) + add; changed = true; }
            });
            if (Array.isArray(p.campaignsCleared)) {
                p.campaignsCleared.forEach((cid) => {
                    const s = String(cid || "").trim();
                    if (s && !st.campaignsCleared.includes(s)) { st.campaignsCleared.push(s); changed = true; }
                });
            }
            if (Array.isArray(p.seenEncounters)) {
                p.seenEncounters.forEach((eid) => {
                    const s = String(eid || "").trim();
                    if (/^E\d{2}$/.test(s) && !st.seenEncounters.includes(s)) { st.seenEncounters.push(s); changed = true; }
                });
            }
            if (Array.isArray(p.awakenedChallenges)) {
                const VALID_V2 = new Set(["lord_death", "beautiful_beatdown", "camel_of_the_mojave", "dine_and_dash", "day_tripper"]);
                p.awakenedChallenges.forEach((pid) => {
                    const s = String(pid || "").trim();
                    if (VALID_V2.has(s) && !state.expMeta.awakenedChallenges.includes(s)) {
                        state.expMeta.awakenedChallenges.push(s);
                        changed = true;
                    }
                });
            }
            if (changed) saveState();
            return this.getExpMeta();
        },
        spendExpTechScrap(amount) {
            const cost = Math.max(0, Math.floor(Number(amount || 0)));
            this.getExpMeta();
            if (Number(state.expMeta.techScrap || 0) < cost) {
                return { ok: false, reason: `Cần đủ ${cost} Tech Scrap!` };
            }
            state.expMeta.techScrap -= cost;
            saveState();
            return { ok: true, meta: this.getExpMeta() };
        },
        unlockChallengeV2Permanent(perkId, costScrap) {
            const pid = String(perkId || "").trim();
            const cost = Math.max(0, Math.floor(Number(costScrap || 120)));
            const VALID_V2 = new Set(["lord_death", "beautiful_beatdown", "camel_of_the_mojave", "dine_and_dash", "day_tripper"]);
            this.getExpMeta();
            if (!VALID_V2.has(pid)) return { ok: false, reason: "Challenge Perk V2 không hợp lệ." };
            if (state.expMeta.unlockedV2Challenges.includes(pid)) {
                return { ok: true, already: true, meta: this.getExpMeta() };
            }
            if (!state.expMeta.awakenedChallenges.includes(pid)) {
                return { ok: false, reason: "Cần hoàn thành sự kiện Thức Tỉnh trong chuyến Viễn Chinh trước!" };
            }
            if (Number(state.expMeta.techScrap || 0) < cost) {
                return { ok: false, reason: `Cần đủ ${cost} Tech Scrap!` };
            }
            state.expMeta.techScrap -= cost;
            state.expMeta.unlockedV2Challenges.push(pid);
            saveState();
            return { ok: true, meta: this.getExpMeta() };
        },
        recordExpProgressFlags(opts) {
            const o = opts || {};
            this.getExpMeta();
            let changed = false;
            if (Array.isArray(o.salvagedFlags)) {
                o.salvagedFlags.forEach((fk) => {
                    const key = String(fk || "").trim();
                    if (key && !state.expMeta.salvagedFlags[key]) {
                        state.expMeta.salvagedFlags[key] = true;
                        changed = true;
                    }
                });
            }
            if (Array.isArray(o.seenAltPerks)) {
                const VALID_ALT = new Set(["implant_grx_dio", "hematophage_mavis", "hematophage_seras", "hematophage_jeanette"]);
                o.seenAltPerks.forEach((pid) => {
                    const key = String(pid || "").trim();
                    if (VALID_ALT.has(key) && !state.expMeta.seenAltPerks.includes(key)) {
                        state.expMeta.seenAltPerks.push(key);
                        changed = true;
                    }
                });
            }
            if (changed) saveState();
            return this.getExpMeta();
        },
        unlockExpCompanion(compId, costScrap) {
            const cid = String(compId || "").trim();
            const cost = Math.max(0, Math.floor(Number(costScrap || 0)));
            this.getExpMeta();
            if (!cid) return { ok: false, reason: "Thiếu mã Đồng Hành." };
            if (state.expMeta.unlockedCompanions.includes(cid)) {
                return { ok: true, already: true, meta: this.getExpMeta() };
            }
            if (Number(state.expMeta.techScrap || 0) < cost) {
                return { ok: false, reason: `Cần đủ ${cost} Tech Scrap!` };
            }
            state.expMeta.techScrap -= cost;
            state.expMeta.unlockedCompanions.push(cid);
            state.expMeta.companionLevels[cid] = 1;
            saveState();
            return { ok: true, meta: this.getExpMeta() };
        },
        upgradeExpCompanion(compId, costScrap) {
            const cid = String(compId || "").trim();
            const cost = Math.max(0, Math.floor(Number(costScrap || 0)));
            this.getExpMeta();
            if (!cid || !state.expMeta.unlockedCompanions.includes(cid)) {
                return { ok: false, reason: "Cần mở khóa Đồng Hành trước khi nâng cấp!" };
            }
            const curLv = Math.max(1, Math.min(3, Number(state.expMeta.companionLevels[cid] || 1)));
            if (curLv >= 3) return { ok: false, reason: "Đồng Hành đã đạt cấp tối đa Lv.3 MAX!" };
            if (Number(state.expMeta.techScrap || 0) < cost) {
                return { ok: false, reason: `Cần đủ ${cost} Tech Scrap!` };
            }
            state.expMeta.techScrap -= cost;
            state.expMeta.companionLevels[cid] = curLv + 1;
            saveState();
            return { ok: true, newLevel: curLv + 1, meta: this.getExpMeta() };
        },
        buyLogisticsSupply(opts) {
            const o = opts || {};
            const itemId = String(o.itemId || "").trim();
            const cost = Math.max(0, Math.floor(Number(o.costScrap || 0)));
            const period = o.period === "monthly" ? "monthly" : "weekly";
            const maxQty = Math.max(1, Math.floor(Number(o.maxQty || 1)));
            const grant = o.grant || {};
            this.getExpMeta();
            const curKey = period === "monthly" ? getYearMonthKey() : getIsoWeekKey();
            const bucket = state.expMeta.logisticsPurchases[period];
            if (!bucket[curKey]) bucket[curKey] = {};
            const bought = Math.max(0, Math.floor(Number(bucket[curKey][itemId] || 0)));
            if (bought >= maxQty) {
                return { ok: false, reason: period === "monthly" ? "Đã đạt giới hạn mua trong tháng này!" : "Đã đạt giới hạn mua trong tuần này!" };
            }
            if (Number(state.expMeta.techScrap || 0) < cost) {
                return { ok: false, reason: `Cần đủ ${cost} Tech Scrap!` };
            }
            state.expMeta.techScrap -= cost;
            bucket[curKey][itemId] = bought + 1;
            if (grant.targetedTickets) state.targetedTickets += Math.max(0, Math.floor(Number(grant.targetedTickets)));
            if (grant.standardTickets) state.standardTickets += Math.max(0, Math.floor(Number(grant.standardTickets)));
            if (grant.lunchboxes) state.lunchboxes += Math.max(0, Math.floor(Number(grant.lunchboxes)));
            if (grant.cores) state.cores += Math.max(0, Math.floor(Number(grant.cores)));
            if (grant.dummyCores) state.dummyCores += Math.max(0, Math.floor(Number(grant.dummyCores)));
            if (grant.prodRes) addProdResources(Math.max(0, Math.floor(Number(grant.prodRes))), true);
            if (grant.covenantRings) state.covenantRings = Math.max(0, Number(state.covenantRings || 0)) + Math.max(0, Math.floor(Number(grant.covenantRings)));
            saveState();
            renderHud();
            if (activeGachaSub === "shop") renderTradingPost();
            if (activeGachaSub === "prod") renderProduction();
            return { ok: true, bought: bought + 1, meta: this.getExpMeta() };
        },
        upgradeElmoModule(modId, costScrap) {
            const key = String(modId || "").trim();
            const cost = Math.max(0, Math.floor(Number(costScrap || 0)));
            const VALID = new Set(["pin_cap", "start_caps", "start_kit", "rad_armor", "shop_disc", "scrap_yield"]);
            this.getExpMeta();
            if (!VALID.has(key)) return { ok: false, reason: "Mô-đun không hợp lệ." };
            const curLv = Math.max(0, Math.min(3, Number(state.expMeta.elmoUpgrades[key] || 0)));
            if (curLv >= 3) return { ok: false, reason: "Mô-đun đã đạt cấp tối đa Lv.3 MAX!" };
            if (Number(state.expMeta.techScrap || 0) < cost) {
                return { ok: false, reason: `Cần đủ ${cost} Tech Scrap!` };
            }
            state.expMeta.techScrap -= cost;
            state.expMeta.elmoUpgrades[key] = curLv + 1;
            saveState();
            return { ok: true, newLevel: curLv + 1, meta: this.getExpMeta() };
        },
        unlockAltPerkPermanent(perkId, costScrap) {
            const pid = String(perkId || "").trim();
            const cost = Math.max(0, Math.floor(Number(costScrap || 0)));
            const VALID = new Set(["implant_grx_dio", "hematophage_mavis", "hematophage_seras", "hematophage_jeanette"]);
            this.getExpMeta();
            if (!VALID.has(pid)) return { ok: false, reason: "Perk Alt không hợp lệ." };
            if (state.expMeta.unlockedAltPerks.includes(pid)) {
                return { ok: true, already: true, meta: this.getExpMeta() };
            }
            if (!state.expMeta.seenAltPerks.includes(pid)) {
                return { ok: false, reason: "Cần gặp & kích hoạt Perk Alt này trong chuyến Viễn Chinh trước!" };
            }
            if (Number(state.expMeta.techScrap || 0) < cost) {
                return { ok: false, reason: `Cần đủ ${cost} Tech Scrap!` };
            }
            state.expMeta.techScrap -= cost;
            state.expMeta.unlockedAltPerks.push(pid);
            saveState();
            return { ok: true, meta: this.getExpMeta() };
        },
        openSpecial5Selector() {
            const meta = this.getExpMeta();
            const mMap = (meta.logisticsPurchases && meta.logisticsPurchases.monthly && meta.logisticsPurchases.monthly[meta.monthKey]) || {};
            if (Number(mMap.special_5_selector || 0) >= 1) {
                notify(`Bạn đã đổi Vé Chọn Đặc Biệt 5★ Tự Do trong tháng ${meta.monthKey}!`);
                return { ok: false, reason: "used_this_month" };
            }
            if (Number(meta.techScrap || 0) < 350) {
                notify("Cần đủ 350 Tech Scrap để sử dụng Vé Chọn Đặc Biệt 5★ Tự Do!");
                return { ok: false, reason: "not_enough_scrap" };
            }
            openCore5Modal("expedition_special_5");
            return { ok: true };
        },
        tgmLogisticsTestBoost() {
            this.getExpMeta();
            state.expMeta.techScrap = Number(state.expMeta.techScrap || 0) + 500;
            [
                "salvage_civilian_bot",
                "salvage_tactical_bot",
                "salvage_heavy_bot",
                "recruit_dogmeat",
                "arc_automatron_done",
                "recruit_ursula",
                "recruit_mech_puppet",
                "bp_dinergate_heavy",
                "bp_dinergate_scout",
                "bp_dinergate_banana",
            ].forEach((fk) => { state.expMeta.salvagedFlags[fk] = true; });
            [
                "implant_grx_dio",
                "hematophage_mavis",
                "hematophage_seras",
                "hematophage_jeanette",
            ].forEach((pid) => {
                if (!state.expMeta.seenAltPerks.includes(pid)) state.expMeta.seenAltPerks.push(pid);
            });
            [
                "lord_death", "beautiful_beatdown", "camel_of_the_mojave", "dine_and_dash", "day_tripper",
            ].forEach((cid) => {
                if (!state.expMeta.awakenedChallenges.includes(cid)) state.expMeta.awakenedChallenges.push(cid);
            });
            saveState();
            return this.getExpMeta();
        },
        isTgmActive() {
            return isTgmActive();
        },
        getActiveSquadIdx() {
            return Math.max(0, Math.min(2, Number(state.activeSquadIdx || 0) || 0));
        },
        switchActiveSquad(idx) {
            if (patrolRunning) return false;
            const n = Math.max(0, Math.min(2, Math.floor(Number(idx || 0))));
            state.activeSquadIdx = n;
            saveState();
            renderSquad();
            if (window.__elmoPatrol && typeof window.__elmoPatrol.onSquadUpdated === "function") {
                window.__elmoPatrol.onSquadUpdated();
            }
            return true;
        },
        getAllSquadsSummary() {
            const meta = this.getExpMeta();
            const cdMap = meta.squadCooldowns || {};
            const nowMs = Date.now();
            return [0, 1, 2].map((i) => {
                const sq = (state.squads && state.squads[i]) || [];
                const unitCount = sq.filter((sl) => sl && sl.dollId && isCombatEligibleDoll(sl.dollId) && dollById[sl.dollId]).length;
                const cd = cdMap[String(i)] || null;
                const cooldownUntil = (cd && Number(cd.until || 0) > nowMs) ? Number(cd.until) : 0;
                return { idx: i, unitCount, cooldownUntil, onCooldown: cooldownUntil > nowMs };
            });
        },
        setSquadMaintenanceAfterRun(sqIdx, durationMs = 7200000, reason = "Bảo trì sau xuất kích") {
            const n = Math.max(0, Math.min(2, Math.floor(Number(sqIdx || 0))));
            const dur = Math.max(60000, Math.floor(Number(durationMs || 7200000)));
            this.getExpMeta();
            if (!state.expMeta.squadCooldowns || typeof state.expMeta.squadCooldowns !== "object") {
                state.expMeta.squadCooldowns = {};
            }
            const unlockedOthers = [];
            ["0", "1", "2"].forEach((k) => {
                if (k !== String(n) && state.expMeta.squadCooldowns[k]) {
                    delete state.expMeta.squadCooldowns[k];
                    unlockedOthers.push(Number(k));
                }
            });
            state.expMeta.squadCooldowns[String(n)] = {
                until: Date.now() + dur,
                reason: String(reason || "Bảo trì sau xuất kích").slice(0, 80),
            };
            saveState();
            renderSquad();
            return { lockedIdx: n, unlockedOthers, meta: this.getExpMeta() };
        },
        hotRepairSquad(sqIdx, costScrap = 25) {
            const n = Math.max(0, Math.min(2, Math.floor(Number(sqIdx || 0))));
            const cost = Math.max(0, Math.floor(Number(costScrap || 25)));
            this.getExpMeta();
            const key = String(n);
            const rec = state.expMeta.squadCooldowns && state.expMeta.squadCooldowns[key];
            if (!rec || Number(rec.until || 0) <= Date.now()) {
                return { ok: true, already: true, meta: this.getExpMeta() };
            }
            if (Number(state.expMeta.techScrap || 0) < cost) {
                return { ok: false, reason: `Cần ${cost} Tech Scrap để sửa nóng!` };
            }
            state.expMeta.techScrap -= cost;
            delete state.expMeta.squadCooldowns[key];
            saveState();
            renderHud();
            renderSquad();
            return { ok: true, meta: this.getExpMeta() };
        },
        recordExpeditionExtract(opts) {
            const o = opts || {};
            const today = todayYMD();
            this.getExpMeta();
            const orders = Array.isArray(o.clearedOrders) ? o.clearedOrders : [];
            orders.forEach((ord) => {
                const k = String(Number(ord));
                if (Number(ord) >= 1 && Number(ord) <= 29) {
                    state.expMeta.clearedNodesEver[k] = (Number(state.expMeta.clearedNodesEver[k]) || 0) + 1;
                }
            });
            if (o.techScrapGain) {
                state.expMeta.techScrap += Math.max(0, Math.floor(Number(o.techScrapGain)));
            }
            if (Array.isArray(o.salvagedFlags)) {
                o.salvagedFlags.forEach((fk) => {
                    const key = String(fk || "").trim();
                    if (key) state.expMeta.salvagedFlags[key] = true;
                });
            }
            if (Array.isArray(o.seenAltPerks)) {
                const VALID_ALT = new Set(["implant_grx_dio", "hematophage_mavis", "hematophage_seras", "hematophage_jeanette"]);
                o.seenAltPerks.forEach((pid) => {
                    const key = String(pid || "").trim();
                    if (VALID_ALT.has(key) && !state.expMeta.seenAltPerks.includes(key)) {
                        state.expMeta.seenAltPerks.push(key);
                    }
                });
            }
            if (o.consumeDaily && state.expMeta.dailyRunsUsed < 3) {
                state.expMeta.dailyRunsUsed += 1;
                state.expMeta.lastRunDate = today;
                state.patrolDailyDate = today;
                state.patrolDailyUsed = state.expMeta.dailyRunsUsed;
            }
            if (o.hardcoreLunchboxClaimed) {
                state.expMeta.hardcoreLunchboxDate = today;
            }
            if (o.overstayLunchboxClaimed) {
                state.expMeta.overstayLunchboxDate = today;
            }
            const rw = o.rewards || {};
            if (rw.targetedTickets) state.targetedTickets += Math.max(0, Math.floor(Number(rw.targetedTickets)));
            if (rw.standardTickets) state.standardTickets += Math.max(0, Math.floor(Number(rw.standardTickets)));
            if (rw.lunchboxes) state.lunchboxes += Math.max(0, Math.floor(Number(rw.lunchboxes)));
            if (rw.pieces) state.cores += Math.max(0, Math.floor(Number(rw.pieces)));
            if (rw.dummyCores) state.dummyCores += Math.max(0, Math.floor(Number(rw.dummyCores)));
            if (rw.prodRes) addProdResources(Math.max(0, Math.floor(Number(rw.prodRes))), true);
            saveState();
            renderHud();
            if (activeGachaSub === "shop") renderTradingPost();
            if (activeGachaSub === "prod") renderProduction();
            return this.getExpMeta();
        },
        applyStageBg(imgUrl, label) {
            if (squad3dBgImg && imgUrl) {
                squad3dBgImg.src = imgUrl;
                if (label) squad3dBgImg.alt = label;
            }
        },
        restoreSquadBg() {
            renderSquadBgPicker();
        },
        setPatrolRunning(flag) {
            patrolRunning = Boolean(flag);
            if (btnSquadAutoFill) btnSquadAutoFill.disabled = patrolRunning;
            if (btnSquadClear) btnSquadClear.disabled = patrolRunning;
            if (squadPresetTabs) {
                squadPresetTabs.querySelectorAll("button").forEach((b) => { b.disabled = patrolRunning; });
            }
        },
        isPatrolRunning() { return patrolRunning; },
        grantPatrolRewards(opts) {
            const o = opts || {};
            const stageId = String(o.stageId || "");
            const today = todayYMD();
            if (state.patrolDailyDate !== today) {
                state.patrolDailyDate = today;
                state.patrolDailyUsed = 0;
            }
            if (!state.patrolCleared || typeof state.patrolCleared !== "object") state.patrolCleared = {};
            if (stageId) {
                state.patrolCleared[stageId] = (Number(state.patrolCleared[stageId]) || 0) + 1;
            }
            if (o.consumeDaily && state.patrolDailyUsed < 3) {
                state.patrolDailyUsed += 1;
            }
            const rw = o.rewards || {};
            if (rw.targetedTickets) state.targetedTickets += Math.max(0, Math.floor(Number(rw.targetedTickets)));
            if (rw.standardTickets) state.standardTickets += Math.max(0, Math.floor(Number(rw.standardTickets)));
            if (rw.lunchboxes) state.lunchboxes += Math.max(0, Math.floor(Number(rw.lunchboxes)));
            if (rw.pieces) state.cores += Math.max(0, Math.floor(Number(rw.pieces)));
            if (rw.dummyCores) state.dummyCores += Math.max(0, Math.floor(Number(rw.dummyCores)));
            if (rw.prodRes) addProdResources(Math.max(0, Math.floor(Number(rw.prodRes))), true);
            saveState();
            renderHud();
            if (activeGachaSub === "shop") renderTradingPost();
            if (activeGachaSub === "prod") renderProduction();
            return this.getPatrolState();
        },
        refreshBoard() { renderSquad3dStage(); },
        playSfxFile(path, vol) {
            if (path && typeof window.__elmoPlayPooledSfx === "function") {
                window.__elmoPlayPooledSfx(path, vol || 0.72);
            }
        },
        playUiSfx(kind) { playUiSfx(kind); },
        playLunchboxSfx(key) { playLunchboxSfx(key); },
        notify(msg) { notify(msg); },
    };

    // Khởi tạo ban đầu
    tickProdRegen(true);
    renderHud();
    renderStageBanner();
    renderArenaIdle();
    renderProduction();
    if (typeof window.__elmoSyncOwnedFilterCount === "function") window.__elmoSyncOwnedFilterCount();
    if (dailyClaimedNow) {
        setTimeout(() => {
            playLunchboxSfx("lb_collect");
            notify("Điểm danh ngày: +10 Vé Giới Hạn · +10 Vé Thường · +2 Hộp Vault-Tec Lunchbox!");
        }, 450);
    }
})();
