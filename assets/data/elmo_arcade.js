/* ============================================================================
 * ELMO ARMORY V4.1 — TACTICAL ARCADE + CHIẾN DỊCH 6 CHƯƠNG MINI-VN + 6 MINI-GAMES
 * Module rời Lazy-Loaded: assets/data/elmo_arcade.js
 * - Không dùng bố cục Dark SaaS hay cột phải 30% thừa thãi; sân khấu 100% toàn khung
 * - Mini-VN Player 3 lớp (vn_bg + vn_sprites tách nền + thoại gõ chữ/Auto/Log/Skip)
 * - Sảnh Tactical Arcade (Cam Hổ Phách #ff6b2b × Đen Than #0b0e14 × Trắng Ngà #f8fafc)
 *   + Bảng Highscore Sống (Top 5 từ ownedDolls) + Bộ lọc Pool & Độ khó + Modifier theo Chương
 * - Lột xác 6 màn chơi (Café quầy gỗ óc chó + khách bán thân + phiếu giấy kem + 5 icon sạch)
 * - EX Cut-In Persona 5 tối giản (0 cắt đầu, chỉ giữ tên chiêu EX tiếng Việt cỡ đại)
 * - Bảo toàn 100% 6 nhạc nền riêng, 8 SFX thật, 70 Khán giả ngầm & Save Code ELMO1:...
 * ============================================================================ */
(function () {
    "use strict";

    if (window.__ELMO_ARCADE_LOADED) return;
    window.__ELMO_ARCADE_LOADED = true;

    const PAYLOAD = window.__ELMO_PAYLOAD || {};
    const WEAPONS = Array.isArray(PAYLOAD.weapons) ? PAYLOAD.weapons : [];
    const DOLL_ROSTER = (PAYLOAD.gacha && Array.isArray(PAYLOAD.gacha.dollRoster)) ? PAYLOAD.gacha.dollRoster : [];
    const SPEAKERS = PAYLOAD.speakers || {};
    const UNIVERSE_LABELS = PAYLOAD.universeLabels || {};
    const CATEGORIES = Array.isArray(PAYLOAD.categories) ? PAYLOAD.categories : [];
    const CAT_LABELS = {};
    CATEGORIES.forEach((c) => { if (c && c.id) CAT_LABELS[c.id] = c.label || c.short || c.id; });
    const DOLL_BY_ID = {};
    DOLL_ROSTER.forEach((d) => { if (d && d.id) DOLL_BY_ID[d.id] = d; });

    // === V4.1 MANIFEST PATHS (đọc đồng bộ từ tools/v41_campaign_manifest.json) ===
    const VN_BG_MAP = {
        bg_comms:    "assets/arcade/vn_bg/bg_comms.webp",
        bg_armory:   "assets/arcade/vn_bg/bg_armory.webp",
        bg_server:   "assets/arcade/vn_bg/bg_server.webp",
        bg_dorm:     "assets/arcade/vn_bg/bg_dorm.webp",
        bg_cargo:    "assets/arcade/vn_bg/bg_cargo.webp",
        bg_zucchero: "assets/arcade/vn_bg/bg_zucchero.webp",
    };

    const VN_SPRITE_MAP = {
        balthilde_grin:         "assets/arcade/vn_sprites/balthilde_grin.webp",
        centaureissi_flustered: "assets/arcade/vn_sprites/centaureissi_flustered.webp",
        groza_serious:          "assets/arcade/vn_sprites/groza_serious.webp",
        klukai_annoyed:         "assets/arcade/vn_sprites/klukai_annoyed.webp",
        klukai_smug:            "assets/arcade/vn_sprites/klukai_smug.webp",
        leva_angry:             "assets/arcade/vn_sprites/leva_angry.webp",
        leva_cry:               "assets/arcade/vn_sprites/leva_cry.webp",
        leva_smile:             "assets/arcade/vn_sprites/leva_smile.webp",
        leva_smug:              "assets/arcade/vn_sprites/leva_smug.webp",
        makiatto_angry:         "assets/arcade/vn_sprites/makiatto_angry.webp",
        makiatto_shock:         "assets/arcade/vn_sprites/makiatto_shock.webp",
        mayling_panic:          "assets/arcade/vn_sprites/mayling_panic.webp",
        mayling_smile:          "assets/arcade/vn_sprites/mayling_smile.webp",
        mechty_cry:             "assets/arcade/vn_sprites/mechty_cry.webp",
        mechty_sleepy:          "assets/arcade/vn_sprites/mechty_sleepy.webp",
        soppo_grin:             "assets/arcade/vn_sprites/soppo_grin.webp",
        springfield_smile:      "assets/arcade/vn_sprites/springfield_smile.webp",
        springfield_worried:    "assets/arcade/vn_sprites/springfield_worried.webp",
    };

    // Bảng ánh xạ chuẩn doll_key từ arcade_campaign.json -> ID thật trong dollRoster & SPEAKERS
    // (Xác nhận gfl2_balthilde -> doll_balthilde [Balthilde Lahti M/26], KHÔNG nhầm với gfl2_basti)
    const CAMPAIGN_DOLL_MAP = {
        mayling:           { dollId: "doll_mayling",      speakerKey: "mayling shen", full: "assets/tdolls/doll_mayling_full.webp",      voice: "assets/sfx/easter/mayling_overtime.mp3" },
        gfl2_balthilde:    { dollId: "doll_balthilde",    speakerKey: "balthilde",    full: "assets/tdolls/doll_balthilde_full.webp",    voice: "https://iopwiki.com/images/b/b4/Balthilde_Obtain_JP.ogg" },
        doll_soppo:        { dollId: "doll_soppo",        speakerKey: "soppo",        full: "assets/tdolls/doll_soppo_full.webp",        voice: "assets/voices/skills/doll_soppo_skill.mp3" },
        gfl2_groza:        { dollId: "gfl2_groza",        speakerKey: "groza",        full: "assets/tdolls/gfl2_groza_full.webp",        voice: "assets/voices/skills/gfl2_groza_skill.mp3" },
        gfl2_makiatto:     { dollId: "gfl2_makiatto",     speakerKey: "makiatto",     full: "assets/tdolls/gfl2_makiatto_full.webp",     voice: "assets/voices/skills/gfl2_makiatto_skill.mp3" },
        gfl2_leva:         { dollId: "gfl2_leva",         speakerKey: "leva",         full: "assets/tdolls/gfl2_leva_full.webp",         voice: "assets/voices/skills/gfl2_leva_skill.mp3" },
        gfl2_mechty:       { dollId: "gfl2_mechty",       speakerKey: "mechty",       full: "assets/tdolls/gfl2_mechty_full.webp",       voice: "assets/voices/skills/gfl2_mechty_skill.mp3" },
        gfl2_klukai:       { dollId: "gfl2_klukai",       speakerKey: "klukai",       full: "assets/tdolls/gfl2_klukai_full.webp",       voice: "assets/voices/skills/gfl2_klukai_skill.mp3" },
        gfl2_springfield:  { dollId: "gfl2_springfield",  speakerKey: "springfield",  full: "assets/tdolls/gfl2_springfield_full.webp",  voice: "assets/voices/skills/gfl2_springfield_skill.mp3" },
        gfl2_centaureissi: { dollId: "gfl2_centaureissi", speakerKey: "centaureissi", full: "assets/tdolls/gfl2_centaureissi_full.webp", voice: "assets/voices/skills/gfl2_centaureissi_skill.mp3" },
    };

    // Bảng ánh xạ chuẩn 6 game_id trong arcade_campaign.json -> khóa chế độ nội bộ
    const GAME_ID_MAP = {
        voice_guess:       "voice",
        weapon_silhouette: "silhouette",
        robco_hack:        "hack",
        chibi_memory:      "memory",
        elmo_2048:         "2048",
        cafe_rush:         "cafe",
    };
    const MODE_TO_GAME_ID = {
        voice:      "voice_guess",
        silhouette: "weapon_silhouette",
        hack:       "robco_hack",
        memory:     "chibi_memory",
        "2048":     "elmo_2048",
        cafe:       "cafe_rush",
    };

    const MODE_ORDER = ["voice", "silhouette", "hack", "memory", "2048", "cafe"];
    const MODE_META = {
        voice: {
            num: "01", label: "Đoán Giọng T-Doll", tag: "VOICE", chapterId: "ch01", chapterCode: "CH.01",
            accent: "#ff6b2b", accentInk: "#0b0e14", bgKey: "bg_comms", iconKey: "game_voice_quiz",
            leadDollId: "gfl2_groza", leadFull: "assets/tdolls/gfl2_groza_full.webp",
            desc: "Nghe thoại thật từ kho giọng tàu MBV Elmo và nhận diện chuẩn xác chiến binh trước khi hết giờ.",
            achKey: "voice_quiz",
        },
        silhouette: {
            num: "02", label: "Soi Bóng Vũ Khí", tag: "X-RAY", chapterId: "ch02", chapterCode: "CH.02",
            accent: "#0ea5e9", accentInk: "#0b0e14", bgKey: "bg_armory", iconKey: "game_weapon_quiz",
            leadDollId: "gfl2_makiatto", leadFull: "assets/tdolls/gfl2_makiatto_full.webp",
            desc: "Quét X-Ray nhận diện khí tài từ bóng đen kho vũ khí Elmo — chống bẫy anh em cùng họ.",
            achKey: "weapon_silhouette",
        },
        hack: {
            num: "03", label: "Hack RobCo", tag: "CRT 2077", chapterId: "ch03", chapterCode: "CH.03",
            accent: "#22c55e", accentInk: "#0b0e14", bgKey: "bg_server", iconKey: "game_hack_robco",
            leadDollId: "gfl2_leva", leadFull: "assets/tdolls/gfl2_leva_full.webp",
            desc: "Bẻ khóa mật mã Terminal Fallout 4 chuẩn 4 cấp độ: đối chiếu Likeness & săn ngoặc [], <>, {}, () hồi lượt.",
            achKey: "robco_hack",
        },
        memory: {
            num: "04", label: "Lật Thẻ Chibi", tag: "MEMORY", chapterId: "ch04", chapterCode: "CH.04",
            accent: "#f472b6", accentInk: "#0b0e14", bgKey: "bg_dorm", iconKey: "game_memory",
            leadDollId: "gfl2_mechty", leadFull: "assets/tdolls/gfl2_mechty_full.webp",
            desc: "Ghép đôi thẻ định danh Chibi trên bàn nỉ ký túc xá, giữ chuỗi combo mở khóa thẻ từ phòng.",
            achKey: "chibi_memory",
        },
        "2048": {
            num: "05", label: "Elmo 2048", tag: "CARGO", chapterId: "ch05", chapterCode: "CH.05",
            accent: "#f97316", accentInk: "#0b0e14", bgKey: "bg_armory", iconKey: "game_2048",
            leadDollId: "gfl2_klukai", leadFull: "assets/tdolls/gfl2_klukai_full.webp",
            desc: "Hợp nhất kiện tiếp tế chiến thuật qua mốc 512 đến Nhẫn Thệ Ước 2048 — né hòm đạn kẹt trục.",
            achKey: "elmo_2048",
        },
        cafe: {
            num: "06", label: "Café Zucchero Rush", tag: "BARISTA", chapterId: "ch06", chapterCode: "CH.06",
            accent: "#f59e0b", accentInk: "#0b0e14", bgKey: "bg_zucchero", iconKey: "game_zucchero",
            leadDollId: "gfl2_springfield", leadFull: "assets/tdolls/gfl2_springfield_full.webp",
            desc: "Đứng quầy gỗ óc chó phục vụ trà bánh đúng thứ tự 1 ➔ 2 ➔ 3 cho khách T-Doll & khách VIP giờ cao điểm.",
            achKey: "cafe_zucchero",
        },
    };

    const CAFE_ITEM_ICONS = {
        coffee:  "assets/arcade/cafe_items/coffee.webp",
        tea:     "assets/arcade/cafe_items/tea.webp",
        cake:    "assets/arcade/cafe_items/cake.webp",
        dessert: "assets/arcade/cafe_items/sundae.webp",
        gift:    "assets/arcade/cafe_items/gift.webp",
    };

    const CAFE_MENU = [
        { id: "coffee",  label: "Cà Phê Đen", icon: CAFE_ITEM_ICONS.coffee },
        { id: "tea",     label: "Trà Đen",    icon: CAFE_ITEM_ICONS.tea },
        { id: "cake",    label: "Bánh Ngọt",  icon: CAFE_ITEM_ICONS.cake },
        { id: "dessert", label: "Kem Sundae", icon: CAFE_ITEM_ICONS.dessert },
        { id: "gift",    label: "Hộp Quà",    icon: CAFE_ITEM_ICONS.gift },
    ];
    const CAFE_MENU_MAP = {};
    CAFE_MENU.forEach((m) => { CAFE_MENU_MAP[m.id] = m; });

    const TILE_2048_META = {
        2:    { rank: "1★",       label: "Trà Đen",     icon: CAFE_ITEM_ICONS.tea,                        bg: "linear-gradient(145deg,#1e293b,#0f172a)", bd: "#64748b", fg: "#e2e8f0" },
        4:    { rank: "2★",       label: "Cà Phê",      icon: CAFE_ITEM_ICONS.coffee,                     bg: "linear-gradient(145deg,#1e3a5f,#0c1e36)", bd: "#38bdf8", fg: "#bae6fd" },
        8:    { rank: "3★",       label: "Bánh Ngọt",   icon: CAFE_ITEM_ICONS.cake,                       bg: "linear-gradient(145deg,#134e4a,#082f2d)", bd: "#2dd4bf", fg: "#99f6e4" },
        16:   { rank: "4★",       label: "Kem Sundae",  icon: CAFE_ITEM_ICONS.dessert,                    bg: "linear-gradient(145deg,#3b1d5e,#1e1035)", bd: "#a855f7", fg: "#e9d5ff" },
        32:   { rank: "5★",       label: "Hộp Quà 5★",  icon: CAFE_ITEM_ICONS.gift,                       bg: "linear-gradient(145deg,#5b260b,#2b1105)", bd: "#fb923c", fg: "#fed7aa" },
        64:   { rank: "V1",       label: "Groza V1",    icon: "assets/chibis/gfl2_groza.webp",            bg: "linear-gradient(145deg,#662d09,#2d1204)", bd: "#f97316", fg: "#ffedd5" },
        128:  { rank: "V3",       label: "Vé V3",       icon: "assets/arcade/items/item_ticket.webp",     bg: "linear-gradient(145deg,#713f12,#361b06)", bd: "#facc15", fg: "#fef08a" },
        256:  { rank: "V6",       label: "Klukai V6",   icon: "assets/chibis/gfl2_klukai.webp",           bg: "linear-gradient(145deg,#1d4ed8,#0f235c)", bd: "#60a5fa", fg: "#dbeafe" },
        512:  { rank: "x5",       label: "Collapse x5", icon: "assets/arcade/items/item_collapse_piece.webp", bg: "linear-gradient(145deg,#0f766e,#063a37)", bd: "#34d399", fg: "#d1fae5" },
        1024: { rank: "R6",       label: "OTs-14s R6",  icon: "assets/chibi_gfl1/ots14s_destined_love.webp", bg: "linear-gradient(145deg,#831843,#3b0a20)", bd: "#f472b6", fg: "#fce7f3" },
        2048: { rank: "Thệ Ước",  label: "Thệ Ước",     icon: "assets/arcade/items/item_oath_ring.webp",  bg: "linear-gradient(145deg,#a16207,#4c1d95)", bd: "#fde047", fg: "#fef9c3" },
    };

    // === V4.0B VERBATIM LORE DATASETS INJECTED BELOW ===
    const ARC_ICONS = {
        tab_command_hub:  "assets/icons/arcade/tab_command_hub.webp",
        tab_oath_hall:    "assets/icons/arcade/tab_oath_hall.webp",
        icon_save_chip:   "assets/icons/arcade/icon_save_chip.webp",
        icon_arcade_bgm:  "assets/icons/arcade/icon_arcade_bgm.webp",
        game_voice_quiz:  "assets/icons/arcade/game_voice_quiz.webp",
        game_weapon_quiz: "assets/icons/arcade/game_weapon_quiz.webp",
        game_hack_robco:  "assets/icons/arcade/game_hack_robco.webp",
        game_memory:      "assets/icons/arcade/game_memory.webp",
        game_2048:        "assets/icons/arcade/game_2048.webp",
        game_zucchero:    "assets/icons/arcade/game_zucchero.webp",
        hud_audience:     "assets/icons/arcade/hud_audience.webp",
        hud_life_heart:   "assets/icons/arcade/hud_life_heart.webp",
        hud_timer:        "assets/icons/arcade/hud_timer.webp",
        hud_modifier:     "assets/icons/arcade/hud_modifier.webp",
        hud_trophy:       "assets/icons/arcade/hud_trophy.webp",
        hud_retry:        "assets/icons/arcade/hud_retry.webp",
    };

    const ARC_BGM_TRACKS = {
        bgm_quiz        : { path: "assets/bgm/arcade/bgm_quiz.mp3", title: "Kalina's Shop", artist: "Vanguard Sound · GFL1 OST" },
        bgm_weapon_quiz : { path: "assets/bgm/arcade/bgm_weapon_quiz.mp3", title: "Synthesis Catalyst", artist: "Vanguard Sound · GFL1 OST II" },
        bgm_robco       : { path: "assets/bgm/arcade/bgm_robco.mp3", title: "Science & Secrecy", artist: "Inon Zur · Fallout 4 OST" },
        bgm_puzzle      : { path: "assets/bgm/arcade/bgm_puzzle.mp3", title: "Oasis", artist: "Vanguard Sound · Neural Cloud" },
        bgm_2048        : { path: "assets/bgm/arcade/bgm_2048.mp3", title: "Reboot Complete", artist: "Vanguard Sound · Neural Cloud" },
        bgm_zucchero    : { path: "assets/bgm/arcade/bgm_zucchero.mp3", title: "Café De Springfield", artist: "Vanguard Sound · GFL1 OST" },
    };
    const MODE_BGM_MAP = {
        voice       : "bgm_quiz",
        silhouette  : "bgm_weapon_quiz",
        hack        : "bgm_robco",
        memory      : "bgm_puzzle",
        "2048"      : "bgm_2048",
        cafe        : "bgm_zucchero",
    };
    const GROUP_SKILL_SFX = {
        hacker    : "assets/sfx/arcade_skills/skill_hack.mp3",
        sniper    : "assets/sfx/arcade_skills/skill_sniper.mp3",
        cafe      : "assets/sfx/arcade_skills/skill_support.mp3",
        assault   : "assets/sfx/arcade_skills/skill_heavy.mp3",
        idol      : "assets/sfx/arcade_skills/skill_idol.mp3",
        blade     : "assets/sfx/arcade_skills/skill_melee.mp3",
        eccentric : "assets/sfx/arcade_skills/skill_anomaly.mp3",
        comedy    : "assets/sfx/arcade_skills/skill_chaos.mp3",
    };
    const AUDIENCE_EX_DATA = {
        "gfl2_leva": {"en": "Quantum Calculation", "vi": "Tính Toán Lượng Tử", "full": "assets/tdolls/gfl2_leva_full.webp", "voice": "assets/voices/skills/gfl2_leva_skill.mp3", "fbVoice": "https://iopwiki.com/images/c/c4/Leva_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_hack.mp3"},
        "doll_lenna": {"en": "Hunting Strategy", "vi": "Chiến Lược Săn Đuổi", "full": "assets/tdolls/doll_lenna_full.webp", "voice": "assets/voices/skills/doll_lenna_skill.mp3", "fbVoice": "https://iopwiki.com/images/f/f6/Lenna_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_hack.mp3"},
        "doll_lainie": {"en": "Simulated Partner", "vi": "Bóng Hình Mô Phỏng", "full": "assets/tdolls/doll_lainie_full.webp", "voice": "assets/voices/skills/doll_lainie_skill.mp3", "fbVoice": "https://iopwiki.com/images/8/80/Lainie_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_hack.mp3"},
        "gfl2_koleda": {"en": "Spectre", "vi": "Ảo Ảnh Bóng Ma", "full": "assets/tdolls/gfl2_koleda_full.webp", "voice": "assets/voices/skills/gfl2_koleda_skill.mp3", "fbVoice": "https://iopwiki.com/images/0/03/Koleda_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_hack.mp3"},
        "gfl2_robella": {"en": "Howling Cyclone", "vi": "Lốc Xoáy Gầm Thét", "full": "assets/tdolls/gfl2_robella_full.webp", "voice": "assets/voices/skills/gfl2_robella_skill.mp3", "fbVoice": "https://iopwiki.com/images/d/d4/Robella_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_hack.mp3"},
        "speaker:persica": {"en": "16Lab System Override", "vi": "Ghi Đè Hệ Thống 16Lab", "full": "assets/tdolls/speaker_persica_full.webp", "voice": "", "fbVoice": "", "sfx": "assets/sfx/arcade_skills/skill_hack.mp3"},
        "gfl2_cheeta": {"en": "Surprise Box", "vi": "Hộp Quà Bất Ngờ", "full": "assets/tdolls/gfl2_cheeta_full.webp", "voice": "assets/voices/skills/gfl2_cheeta_skill.mp3", "fbVoice": "https://iopwiki.com/images/1/14/Cheeta_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_hack.mp3"},
        "doll_mayling": {"en": "Elmo Overclock Wrench", "vi": "Búa Cờ-lê Bảo Trì Elmo", "full": "assets/tdolls/doll_mayling_full.webp", "voice": "assets/voices/skills/doll_mayling_skill.mp3", "fbVoice": "assets/sfx/mayling_overtime.mp3", "sfx": "assets/sfx/arcade_skills/skill_hack.mp3"},
        "gfl2_makiatto": {"en": "Absolute Mental Defense", "vi": "Phòng Tuyến Tâm Thức Tuyệt Đối", "full": "assets/tdolls/gfl2_makiatto_full.webp", "voice": "assets/voices/skills/gfl2_makiatto_skill.mp3", "fbVoice": "https://iopwiki.com/images/3/38/Makiatto_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl2_asteria": {"en": "Railgun Judgement", "vi": "Phán Quyết Pháo Từ Trường", "full": "assets/tdolls/gfl2_asteria_full.webp", "voice": "assets/voices/skills/gfl2_asteria_skill.mp3", "fbVoice": "https://iopwiki.com/images/9/9e/Asteria_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl2_cheyanne": {"en": "Heavenpierce", "vi": "Phát Bắn Xuyên Trời", "full": "assets/tdolls/gfl2_cheyanne_full.webp", "voice": "assets/voices/skills/gfl2_cheyanne_skill.mp3", "fbVoice": "https://iopwiki.com/images/b/b0/Cheyanne_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl1_ntw_20": {"en": "Interdiction Shot", "vi": "Phát Bắn Công Phá", "full": "assets/tdolls/gfl1_ntw_20_full.webp", "voice": "", "fbVoice": "https://iopwiki.com/images/4/4d/NTW20_new_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl2_mosin_nagant": {"en": "Declaration of Victory", "vi": "Tuyên Ngôn Chiến Thắng", "full": "assets/tdolls/gfl2_mosin_nagant_full.webp", "voice": "assets/voices/skills/gfl2_mosin_nagant_skill.mp3", "fbVoice": "https://iopwiki.com/images/b/b6/Mosin-Nagant_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl1_lee_enfield": {"en": "Proof of Glory", "vi": "Minh Chứng Vinh Quang", "full": "assets/tdolls/gfl1_lee_enfield_full.webp", "voice": "assets/voices/skills/gfl1_lee_enfield_skill.mp3", "fbVoice": "https://iopwiki.com/images/2/23/MLEMK1_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl1_m1_garand": {"en": "Locked Shot", "vi": "Phát Bắn Khóa Mục Tiêu", "full": "assets/tdolls/gfl1_m1_garand_full.webp", "voice": "assets/voices/skills/gfl1_m1_garand_skill.mp3", "fbVoice": "https://iopwiki.com/images/b/bf/M1_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl2_loreley": {"en": "Dolorous Grace", "vi": "Vẻ Đẹp Bi Thương", "full": "assets/tdolls/gfl2_loreley_full.webp", "voice": "assets/voices/skills/gfl2_loreley_skill.mp3", "fbVoice": "https://iopwiki.com/images/f/fc/Loreley_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "doll_nemesis": {"en": "Stellar Pursuit", "vi": "Truy Sát Tinh Tú", "full": "assets/tdolls/doll_nemesis_full.webp", "voice": "assets/voices/skills/doll_nemesis_skill.mp3", "fbVoice": "https://iopwiki.com/images/1/19/Krolik_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl2_belka": {"en": "Leaping Arc", "vi": "Hồ Quang Nhảy Vọt", "full": "assets/tdolls/gfl2_belka_full.webp", "voice": "assets/voices/skills/gfl2_belka_skill.mp3", "fbVoice": "https://iopwiki.com/images/2/2b/Belka_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl2_alva": {"en": "Nix Requiem", "vi": "Khúc Cầu Hồn Băng Giá", "full": "assets/tdolls/gfl2_alva_full.webp", "voice": "assets/voices/skills/gfl2_alva_skill.mp3", "fbVoice": "https://iopwiki.com/images/9/9c/Alva_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl1_kar98k": {"en": "Chain Shot", "vi": "Liên Hoàn Xạ Kích", "full": "assets/tdolls/gfl1_kar98k_full.webp", "voice": "", "fbVoice": "https://iopwiki.com/images/5/50/98K_new_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_sniper.mp3"},
        "gfl2_springfield": {"en": "Path of Protection", "vi": "Con Đường Hộ Vệ", "full": "assets/tdolls/gfl2_springfield_full.webp", "voice": "assets/voices/skills/gfl2_springfield_skill.mp3", "fbVoice": "https://iopwiki.com/images/4/48/Springfield_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_support.mp3"},
        "gfl2_centaureissi": {"en": "Afternoon Tea Break", "vi": "Giờ Trà Chiều Thanh Nhã", "full": "assets/tdolls/gfl2_centaureissi_full.webp", "voice": "assets/voices/skills/gfl2_centaureissi_skill.mp3", "fbVoice": "https://iopwiki.com/images/5/5c/Centaureissi_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_support.mp3"},
        "gfl2_cecilia": {"en": "Reconciliation", "vi": "Khúc Hòa Giải", "full": "assets/tdolls/gfl2_cecilia_full.webp", "voice": "assets/voices/skills/gfl2_cecilia_skill.mp3", "fbVoice": "assets/voices/gfl2_cecilia_obtain.ogg", "sfx": "assets/sfx/arcade_skills/skill_support.mp3"},
        "doll_helen": {"en": "Bannerwatch", "vi": "Cờ Hiệu Canh Gác", "full": "assets/tdolls/doll_helen_full.webp", "voice": "assets/voices/skills/doll_helen_skill.mp3", "fbVoice": "https://iopwiki.com/images/c/cf/Helen_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_support.mp3"},
        "doll_colphne": {"en": "Emergency Treatment", "vi": "Cấp Cứu Khẩn Cấp", "full": "assets/tdolls/doll_colphne_full.webp", "voice": "assets/voices/skills/doll_colphne_skill.mp3", "fbVoice": "https://iopwiki.com/images/9/92/Colphne_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_support.mp3"},
        "gfl2_sabrina": {"en": "Gourmet Spirit", "vi": "Tinh Thần Ẩm Thực", "full": "assets/tdolls/gfl2_sabrina_full.webp", "voice": "assets/voices/skills/gfl2_sabrina_skill.mp3", "fbVoice": "https://iopwiki.com/images/b/b0/Sabrina_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_support.mp3"},
        "doll_tololo": {"en": "Morte Lumina", "vi": "Ánh Sao Diệt Vong", "full": "assets/tdolls/doll_tololo_full.webp", "voice": "assets/voices/skills/doll_tololo_skill.mp3", "fbVoice": "https://iopwiki.com/images/d/d4/Tololo_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_support.mp3"},
        "gfl2_ksenia": {"en": "The Secret to Making Money", "vi": "Bí Quyết Kiếm Tiền", "full": "assets/tdolls/gfl2_ksenia_full.webp", "voice": "assets/voices/skills/gfl2_ksenia_skill.mp3", "fbVoice": "https://iopwiki.com/images/1/14/ksenia_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_support.mp3"},
        "doll_voymastina": {"en": "Pile Bunker", "vi": "Cú Đấm Xuyên Giáp", "full": "assets/tdolls/doll_voymastina_full.webp", "voice": "assets/voices/skills/doll_voymastina_skill.mp3", "fbVoice": "https://iopwiki.com/images/b/b6/Voymastina_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl2_klukai": {"en": "Devastating Drift", "vi": "Cú Drift Hủy Diệt", "full": "assets/tdolls/gfl2_klukai_full.webp", "voice": "assets/voices/skills/gfl2_klukai_skill.mp3", "fbVoice": "https://iopwiki.com/images/8/82/Klukai_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl2_vector": {"en": "Searing Finale", "vi": "Hồi Kết Thiêu Đốt", "full": "assets/tdolls/gfl2_vector_full.webp", "voice": "assets/voices/skills/gfl2_vector_skill.mp3", "fbVoice": "https://iopwiki.com/images/9/9d/Vector_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl1_m26_mass": {"en": "Cheese Fermentation", "vi": "Lên Men Phô Mai", "full": "assets/tdolls/gfl1_m26_mass_full.webp", "voice": "assets/voices/skills/gfl1_m26_mass_skill.mp3", "fbVoice": "assets/voices/gfl1_m26_mass_obtain.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl1_m1014": {"en": "Stress Allusion", "vi": "Ám Chỉ Áp Lực", "full": "assets/tdolls/gfl1_m1014_full.webp", "voice": "assets/voices/skills/gfl1_m1014_skill.mp3", "fbVoice": "assets/voices/gfl1_m1014_obtain.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl1_m590": {"en": "Protection Focus", "vi": "Tập Trung Phòng Hộ", "full": "assets/tdolls/gfl1_m590_full.webp", "voice": "assets/voices/skills/gfl1_m590_skill.mp3", "fbVoice": "https://iopwiki.com/images/8/84/M590_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl1_m870": {"en": "Highway to Hell", "vi": "Xa Lộ Địa Ngục", "full": "assets/tdolls/gfl1_m870_full.webp", "voice": "assets/voices/skills/gfl1_m870_skill.mp3", "fbVoice": "https://iopwiki.com/images/9/98/M870P_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl1_mg3": {"en": "Supercompressed Bulletswarm", "vi": "Bão Đạn Siêu Nén", "full": "assets/tdolls/gfl1_mg3_full.webp", "voice": "assets/voices/skills/gfl1_mg3_skill.mp3", "fbVoice": "assets/voices/gfl1_mg3_obtain.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "doll_negev": {"en": "Manic Blood", "vi": "Huyết Chiến Cuồng Nộ", "full": "assets/tdolls/doll_negev_full.webp", "voice": "assets/voices/skills/doll_negev_skill.mp3", "fbVoice": "https://iopwiki.com/images/e/ea/NEGEV_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl2_lind": {"en": "Glucose Overload", "vi": "Quá Tải Đường Huyết", "full": "assets/tdolls/gfl2_lind_full.webp", "voice": "assets/voices/skills/gfl2_lind_skill.mp3", "fbVoice": "https://iopwiki.com/images/7/73/Lind_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl2_papasha": {"en": "Heart of Protection", "vi": "Trái Tim Hộ Vệ", "full": "assets/tdolls/gfl2_papasha_full.webp", "voice": "assets/voices/skills/gfl2_papasha_skill.mp3", "fbVoice": "https://iopwiki.com/images/7/7f/Papasha_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl2_basti": {"en": "Candy-Coated Carnage", "vi": "Cơn Cuồng Sát Bọc Đường", "full": "assets/tdolls/gfl2_basti_full.webp", "voice": "assets/voices/skills/gfl2_basti_skill.mp3", "fbVoice": "https://iopwiki.com/images/a/a8/Basti_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "doll_balthilde": {"en": "Raging Chainblast", "vi": "Liên Hoàn Bạo Kích", "full": "assets/tdolls/doll_balthilde_full.webp", "voice": "", "fbVoice": "https://iopwiki.com/images/b/b4/Balthilde_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl2_lewis": {"en": "Toy Carnival", "vi": "Lễ Hội Đồ Chơi", "full": "assets/tdolls/gfl2_lewis_full.webp", "voice": "assets/voices/skills/gfl2_lewis_skill.mp3", "fbVoice": "https://iopwiki.com/images/6/6c/Lewis_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_heavy.mp3"},
        "gfl2_yoohee": {"en": "Sparkling Finale", "vi": "Hạ Màn Rực Rỡ", "full": "assets/tdolls/gfl2_yoohee_full.webp", "voice": "assets/voices/skills/gfl2_yoohee_skill.mp3", "fbVoice": "assets/voices/gfl2_yoohee_obtain.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "gfl2_vepley": {"en": "Infectious Enthusiasm", "vi": "Nhiệt Huyết Lan Tỏa", "full": "assets/tdolls/gfl2_vepley_full.webp", "voice": "assets/voices/skills/gfl2_vepley_skill.mp3", "fbVoice": "https://iopwiki.com/images/d/d8/Vepley_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "doll_sharkry": {"en": "Highlight Moment", "vi": "Khoảnh Khắc Tỏa Sáng", "full": "assets/tdolls/doll_sharkry_full.webp", "voice": "assets/voices/skills/doll_sharkry_skill.mp3", "fbVoice": "https://iopwiki.com/images/f/ff/Sharkry_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "gfl2_suomi": {"en": "Snowfield's Radiance", "vi": "Hào Quang Tuyết Nguyên", "full": "assets/tdolls/gfl2_suomi_full.webp", "voice": "assets/voices/skills/gfl2_suomi_skill.mp3", "fbVoice": "https://iopwiki.com/images/7/79/Suomi_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "gfl2_jiangyu": {"en": "Rolling Thunder", "vi": "Sấm Rền Cuộn Sóng", "full": "assets/tdolls/gfl2_jiangyu_full.webp", "voice": "assets/voices/skills/gfl2_jiangyu_skill.mp3", "fbVoice": "https://iopwiki.com/images/f/fa/jiangyu_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "gfl2_groza": {"en": "Explosive Bombardment", "vi": "Oanh Tạc Bùng Nổ", "full": "assets/tdolls/gfl2_groza_full.webp", "voice": "assets/voices/skills/gfl2_groza_skill.mp3", "fbVoice": "https://iopwiki.com/images/a/a3/Groza_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "gfl2_ots14s": {"en": "Sundering Demolition", "vi": "Phá Hủy Xé Toạc", "full": "assets/tdolls/gfl2_ots14s_full.webp", "voice": "assets/voices/skills/gfl2_ots14s_skill.mp3", "fbVoice": "https://iopwiki.com/images/f/f9/OTs-14_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "gfl2_qiongjiu": {"en": "Pressing the Momentum", "vi": "Thừa Thắng Xông Lên", "full": "assets/tdolls/gfl2_qiongjiu_full.webp", "voice": "assets/voices/skills/gfl2_qiongjiu_skill.mp3", "fbVoice": "https://iopwiki.com/images/6/6c/Qiongjiu_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "gfl1_m4a1": {"en": "Seal of the Avenger", "vi": "Ấn Ký Kẻ Phục Thù", "full": "assets/tdolls/gfl1_m4a1_full.webp", "voice": "assets/voices/skills/gfl1_m4a1_skill.mp3", "fbVoice": "https://iopwiki.com/images/3/39/M4A1_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "gfl1_fiveseven": {"en": "Piercing Command", "vi": "Mệnh Lệnh Xuyên Phá", "full": "assets/tdolls/gfl1_fiveseven_full.webp", "voice": "assets/voices/skills/gfl1_fiveseven_skill.mp3", "fbVoice": "assets/voices/gfl1_fiveseven_obtain.ogg", "sfx": "assets/sfx/arcade_skills/skill_idol.mp3"},
        "doll_krolik": {"en": "Slaughter Sequence", "vi": "Chuỗi Chém Tàn Sát", "full": "assets/tdolls/doll_krolik_full.webp", "voice": "assets/voices/skills/doll_krolik_skill.mp3", "fbVoice": "https://iopwiki.com/images/1/19/Krolik_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_melee.mp3"},
        "gfl2_phaetusa": {"en": "Twofold Rapture", "vi": "Cuồng Hỷ Song Trùng", "full": "assets/tdolls/gfl2_phaetusa_full.webp", "voice": "assets/voices/skills/gfl2_phaetusa_skill.mp3", "fbVoice": "https://iopwiki.com/images/4/44/Phaetusa_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_melee.mp3"},
        "doll_faye": {"en": "No Survivors", "vi": "Không Chừa Một Ai", "full": "assets/tdolls/doll_faye_full.webp", "voice": "assets/voices/skills/doll_faye_skill.mp3", "fbVoice": "https://iopwiki.com/images/5/5f/Faye_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_melee.mp3"},
        "gfl2_welrod": {"en": "Judgement Blast", "vi": "Xung Kích Phán Quyết", "full": "assets/tdolls/gfl2_welrod_full.webp", "voice": "assets/voices/skills/gfl2_welrod_skill.mp3", "fbVoice": "https://iopwiki.com/images/f/f1/Welrod_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_melee.mp3"},
        "gfl1_evo3": {"en": "Fatal Dignity", "vi": "Phẩm Giá Chí Mạng", "full": "assets/tdolls/gfl1_evo3_full.webp", "voice": "assets/voices/skills/gfl1_evo3_skill.mp3", "fbVoice": "assets/voices/gfl1_evo3_obtain.ogg", "sfx": "assets/sfx/arcade_skills/skill_melee.mp3"},
        "gfl2_harpsy": {"en": "Keyboard Warrior", "vi": "Anh Hùng Bàn Phím", "full": "assets/tdolls/gfl2_harpsy_full.webp", "voice": "assets/voices/skills/gfl2_harpsy_skill.mp3", "fbVoice": "https://iopwiki.com/images/d/d1/Harpsy_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_melee.mp3"},
        "gfl2_peri": {"en": "Final Bid", "vi": "Lần Ra Giá Cuối Cùng", "full": "assets/tdolls/gfl2_peri_full.webp", "voice": "assets/voices/skills/gfl2_peri_skill.mp3", "fbVoice": "https://iopwiki.com/images/8/8d/Peri_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_melee.mp3"},
        "gfl1_as_val": {"en": "Faith", "vi": "Đức Tin Bất Diệt", "full": "assets/tdolls/gfl1_as_val_full.webp", "voice": "assets/voices/skills/gfl1_as_val_skill.mp3", "fbVoice": "https://iopwiki.com/images/d/d5/ASVAL_GAIN_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_melee.mp3"},
        "gfl2_andoris": {"en": "Fortification Protocol", "vi": "Giao Thức Cố Thủ", "full": "assets/tdolls/gfl2_andoris_full.webp", "voice": "", "fbVoice": "https://iopwiki.com/images/e/e2/Andoris_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_anomaly.mp3"},
        "doll_peritya": {"en": "Multi-Compilation", "vi": "Đa Biên Dịch", "full": "assets/tdolls/doll_peritya_full.webp", "voice": "assets/voices/skills/doll_peritya_skill.mp3", "fbVoice": "https://iopwiki.com/images/3/39/Peritya_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_anomaly.mp3"},
        "gfl2_mityl": {"en": "Void Fitting", "vi": "Lắp Ráp Hư Không", "full": "assets/tdolls/gfl2_mityl_full.webp", "voice": "assets/voices/skills/gfl2_mityl_skill.mp3", "fbVoice": "https://iopwiki.com/images/d/d9/Mityl_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_anomaly.mp3"},
        "gfl2_eagletta": {"en": "Featherstorm Feast", "vi": "Yến Tiệc Bão Lông Vũ", "full": "assets/tdolls/gfl2_eagletta_full.webp", "voice": "assets/voices/skills/gfl2_eagletta_skill.mp3", "fbVoice": "https://iopwiki.com/images/f/f9/Eagletta_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_anomaly.mp3"},
        "gfl2_nagant": {"en": "Sanction Declaration", "vi": "Tuyên Bố Trừng Phạt", "full": "assets/tdolls/gfl2_nagant_full.webp", "voice": "assets/voices/skills/gfl2_nagant_skill.mp3", "fbVoice": "https://iopwiki.com/images/e/e5/Nagant_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_anomaly.mp3"},
        "doll_soppo": {"en": "Fatal Pounce", "vi": "Cú Vồ Chí Mạng", "full": "assets/tdolls/doll_soppo_full.webp", "voice": "assets/voices/skills/doll_soppo_skill.mp3", "fbVoice": "https://iopwiki.com/images/e/e8/Soppo_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_chaos.mp3"},
        "doll_faelynn": {"en": "Loyal Dash", "vi": "Xung Phong Trung Thành", "full": "assets/tdolls/doll_faelynn_full.webp", "voice": "assets/voices/skills/doll_faelynn_skill.mp3", "fbVoice": "https://iopwiki.com/images/3/3e/Faelynn_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_chaos.mp3"},
        "doll_florence": {"en": "Masochistic Hallucination", "vi": "Ảo Giác Cuồng Mê", "full": "assets/tdolls/doll_florence_full.webp", "voice": "assets/voices/skills/doll_florence_skill.mp3", "fbVoice": "https://iopwiki.com/images/c/cc/Florence_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_chaos.mp3"},
        "gfl2_mechty": {"en": "Dream Wonderland", "vi": "Xứ Sở Mộng Mơ", "full": "assets/tdolls/gfl2_mechty_full.webp", "voice": "assets/voices/skills/gfl2_mechty_skill.mp3", "fbVoice": "https://iopwiki.com/images/c/c6/Mechty_Obtain_JP.ogg", "sfx": "assets/sfx/arcade_skills/skill_chaos.mp3"},
        "doll_doro": {"en": "Doro Orange Barrage", "vi": "Oanh Tạc Cam Quýt Doro", "full": "assets/chibis/doll_doro.webp", "voice": "", "fbVoice": "assets/sfx/doro_chirp.mp3", "sfx": "assets/sfx/arcade_skills/skill_chaos.mp3"},
    };

    const TRANSPARENT_LOCAL_WEAPON_IDS = new Set([
        291, 299, 300, 301, 302, 303, 304, 305, 306, 307, 311, 316, 324, 329,
        330, 331, 332, 333, 335, 336, 337, 338, 339, 340, 341, 343, 344, 345,
        346, 347, 348, 353, 354, 355, 356, 357, 358, 359, 360, 361, 362, 363,
        364, 365, 366, 368, 371,
    ]);

    // V3.9c2: Loại khỏi Soi Bóng Súng các ảnh cảnh nền/nhiều vật thể/bản vẽ không phù hợp làm bóng vũ khí
    const SILHOUETTE_EXCLUDED_IDS = new Set([
        322, // M134D chụp giữa triển lãm có người đứng cạnh
        328, // 2 con dao balisong trên nền gỗ
        350, // Ảnh chụp in-game có nhân vật cầm Plasma Katana
        351, // Ảnh chụp in-game Crucible Blade có lửa & tay cầm
        367, // 7 con dao phóng xếp thành chùm
        369, // Bản vẽ kỹ thuật nhiều góc chiếu Seiryuu
        387, // Ảnh góc nhìn thứ nhất in-game có tay nhân vật
    ]);

    // V3.9c2: Nhóm vũ khí cùng phom dáng / anh em cùng họ — TUYỆT ĐỐI KHÔNG xuất hiện cùng lúc trong 1 câu Soi Bóng
    const SILHOUETTE_CONFLICT_GROUPS = [
        [347, 348],               // Shishkebab & Gehenna (cùng phom kiếm lửa)
        [353, 354, 355],          // Power Fist / Greased Lightning / Fisto!
        [356, 357],               // Ballistic Fist & Two-Step Goodbye
        [359, 360],               // Saturnite Fist & Super-Heated Saturnite Fist
        [361, 362],               // Mantis Gauntlet & Embrace of the Mantis King!
        [87, 88, 89, 90, 91],     // Súng trường đòn bẩy Winchester 1873/1886/1892 & Marlin 1894/1895
        [165, 166],               // FN SCAR-H & FN SCAR-L
        [160, 221, 292, 293],     // Gia tộc SIG Sauer SG 550/551/552/553
        [227, 228, 229, 246],     // Gia tộc QBZ-191 / QBZ-192 / QBU-191 / QBZ-19X
        [44, 51, 320, 321],       // Gia tộc Mossberg 500/590/Maverick 88
        [139, 140],               // AM-17 & AMB-17
        [22, 298],                // Ruger Mk III & Mk V
        [3, 18],                  // Desert Eagle & Akimbo Desert Eagle
        [45, 226],                // Saiga-12 REDUX & Saiga-12
        [114, 137],               // CZ 52 & Vz. 52
        [117, 118],               // Minebea P9 & SIG P220
        [141, 163],               // AEK-971 & AEK-973
        [218, 285],               // PL-14 & PL-15 Lebedev
        [370, 371],               // Valmet Rk 62 & SAKO Rk 95 TP
        [324, 346],               // Katana công nghệ cao & Katana GRA
        [325, 326],               // Paladin Sword & Claymore Sword
    ];
    const SILHOUETTE_CONFLICT_MAP = new Map();
    SILHOUETTE_CONFLICT_GROUPS.forEach((grp, idx) => {
        grp.forEach((wid) => SILHOUETTE_CONFLICT_MAP.set(Number(wid), idx));
    });

    // Bộ từ vựng RobCo Termlink 4 cấp độ chuẩn Fallout 4 × Elmo (độ dài đồng nhất trong mỗi nhóm)
    const HACK_BANKS = {
        novice: {
            label: "Novice (5 ký tự)",
            tier: "easy",
            wordCount: 8,
            bracketCount: 4,
            lists: [
                ["VAULT", "ELMO4", "LASER", "GHOUL", "SYNTH", "NUKAS", "POWER", "GROZA", "LEVA9", "DORO1", "ARMOR", "RADAR", "SQUAD", "AMMO7", "CRATE", "ROBOT", "PIPER", "DEATH", "LASER", "SCOPE"].filter((v, i, a) => a.indexOf(v) === i),
            ],
        },
        advanced: {
            label: "Advanced (6–7 ký tự)",
            tier: "normal",
            wordCount: 10,
            bracketCount: 5,
            lists: [
                ["PIPBOY", "RAIDER", "SYNTHS", "VAULTS", "LASERS", "PLASMA", "GHOULS", "FUSION", "BOSTON", "QUINCY", "ARROYO", "MOJAVE", "KLUKAI", "MECHTY", "YOOHEE", "VECTOR", "CHEETA", "SHIELD", "SNIPER", "ARMORY", "TURRET", "BUNKER", "RELICS", "CIPHER", "MATRIX", "SIGNAL", "ACCESS", "TARGET"],
                ["ELMO404", "STIMPAK", "GRIFFIN", "NUKACOL", "ENCLAVE", "BOSKNIG", "CECILIA", "ANDORIS", "LORELEY", "MAYLING", "SHARKRY", "CONCORD", "SANCTUM", "DIAMOND", "RAILWAY", "GATLING", "SHOTGUN", "CARBINE", "MINIGUN", "POWERED", "RADAWAY", "PIPBOYS", "COMMAND", "HACKING", "OVERNET", "NUCLEAR", "FALLOUT", "CITADEL"],
            ],
        },
        expert: {
            label: "Expert (8–9 ký tự)",
            tier: "hard",
            wordCount: 12,
            bracketCount: 5,
            lists: [
                ["SANCTUARY", "MINUTEMEN", "INSTITUTE", "NUKAWORLD", "FARHARBOR", "VAULTTECH", "STIMPACKS", "SYNTHETIC", "KLUKAI416", "MAKIATTO9", "GRIFFINHQ", "EXILIUM42", "ZUCCHERO8", "ELMOARMOR", "PIPBOY300", "POWERARMR", "RAILROAD9", "DIAMONDCY", "RADSCORPN", "DEATHCLAW", "WASTELAND", "OVERSEER4"],
                ["COMMONWL", "VAULT111", "STARLIGH", "COVENANT", "GRAYGARD", "OBERLAND", "BEANTOWN", "THICKET1", "SKYLANES", "GALLERIA", "CORVEGA4", "GOODNEIG", "BUNKERHL", "PRYDWEN4", "LIBERTY9", "ASSAULTR", "SENTRYBT", "ROBCOCPU", "TERMINAL", "HACKLINK"],
            ],
        },
        master: {
            label: "Master (11–12 ký tự)",
            tier: "hard",
            wordCount: 14,
            bracketCount: 6,
            lists: [
                ["BROTHERHOOD", "EXILIUMBASE", "ROBOTRONICS", "MINUTEGUARD", "DIAMONDCITY", "SPRINGFIELD", "ZUCCHERO404", "VAULTTEC111", "SANCTUARY01", "NUKACOLAQTM", "PIPBOY3000M", "GRIFFINBASE", "KLUKAIELITE", "VOYMASTINA5", "POWERARMOR4", "GFL2EXILIUM", "FALLOUTCORE", "STARLIGHTDR", "REDROCKET04", "CENTAUREISS"],
                ["COMMONWEALTH", "CENTAUREISSI", "INSTITUTEHQ1", "NUKAWORLDUSA", "FARHARBORDLC", "ELMOARMORY39", "MINUTEMENHQ4", "VAULTDWELLER", "ROBCOTERMLNK", "TACTICALDOLL", "CAFFEZUCCHER", "REDROCKETGAS", "SYNTHHUNTERS", "SANCTUARYHIL", "COLLAPSEZONE", "GRIFFINKRYUG", "BROTHERHOOD4", "DIAMONDRADIO"],
            ],
        },
    };

    const REFEREE_POOLS = {
        easy: [
            { id: "gfl2_springfield", name: "Springfield", start: "Thư thả thôi Chỉ huy, chị đã pha sẵn tách trà nóng — cứ bình tĩnh từng bước nhé~", streak: "Giỏi lắm cục cưng của chị~ giữ nhịp này là phá kỷ lục sớm thôi!", win: "Tuyệt vời! Ngồi xuống nghỉ tay thưởng thức bánh ngọt nào Chỉ huy~", lose: "Không sao đâu, vấp một chút lại càng có thêm kinh nghiệm, làm lại với chị nhé." },
            { id: "doll_mayling", name: "Mayling Shen", start: "Ái chà, em vừa tinh chỉnh xong máy mô phỏng — Chỉ huy khởi động nhẹ tay nha!", streak: "Woa!! Chuỗi thắng đẹp quá Chỉ huy ơi, cho em xin phép nghỉ trưa 15 phút nha?!", win: "Thắng rồi!! Lò phản ứng tàu Elmo cũng reo vui theo Chỉ huy luôn đó!", lose: "Huhu hơi tiếc một xíu, để em lau lại màn hình rồi Chỉ huy phục thù liền nha!" },
            { id: "gfl2_cheyanne", name: "Cheyanne (M200)", start: "Em đã căn sẵn kính ngắm hỗ trợ rồi... Chỉ huy cứ từ từ chọn mục tiêu nhé.", streak: "Chuẩn từng milimet luôn ạ! Chỉ huy giữ phong độ đỉnh quá!", win: "Nhiệm vụ hoàn thành gọn gàng rồi ạ! Em ghi điểm tối đa vào sổ huấn luyện nhé.", lose: "Đừng nản ạ... gió đổi hướng bất ngờ thôi, ván sau em canh gió kỹ hơn cho ngài!" },
            { id: "gfl2_centaureissi", name: "Centaureissi (G36)", start: "Phòng huấn luyện đã được dọn sạch tinh tươm. Mời Chỉ huy bắt đầu bài tập.", streak: "Hiệu suất tác chiến rất chuẩn mực, đúng tác phong của ngài.", win: "Xuất sắc, thưa Chỉ huy. Tôi sẽ chuẩn bị phần trà chiều chúc mừng ngay.", lose: "Một chút sơ suất nhỏ thôi. Chỉnh lại tư thế và làm lại một ván hoàn hảo hơn nhé." },
            { id: "gfl2_cecilia", name: "Cecilia (G36C)", start: "Em giữ khiên chắn cho Chỉ huy rồi nè — cứ tự tin tiến lên nha!", streak: "Đỉnh quá Chỉ huy ơi! Chị Centaureissi mà thấy chắc khen nức nở luôn!", win: "Chiến thắng ngọt ngào! Em ghi nhận công lao hôm nay của Chỉ huy nha!", lose: "Không sao đâu ạ, khiên vẫn còn nguyên — mình thử lại thêm ván nữa nha!" },
        ],
        normal: [
            { id: "gfl2_leva", name: "Leva (UMP45)", start: "Bài kiểm tra tiêu chuẩn bắt đầu~ Đừng làm Đội 404 mất mặt đấy nhé, Chỉ huy.", streak: "Ồ, vào guồng rồi kìa~ Tiếp tục giữ chuỗi để tôi đỡ phải trừ lương nhé.", win: "Xong xuôi, gọn gàng và hiệu quả. Đúng là Chỉ huy mà tôi tin tưởng~", lose: "Hơi lệch tính toán một nhịp rồi. Đứng dậy làm ván mới gỡ lại vốn nào~" },
            { id: "gfl2_groza", name: "Groza (OTs-14)", start: "Khởi động mô phỏng cấp tiêu chuẩn. Giữ tập trung và đọc kỹ từng dữ kiện.", streak: "Chuỗi quyết định rất sắc bén. Duy trì kỷ luật tác chiến này, Chỉ huy.", win: "Hoàn thành mục tiêu đúng tiến độ. Toàn đội Elmo đang theo dõi ngài đấy.", lose: "Phân tích lại nước đi vừa rồi và tái triển khai ngay. Ngài làm tốt hơn thế." },
            { id: "doll_lenna", name: "Lenna (UMP9)", start: "Cả nhà Elmo cổ vũ Chỉ huy nào~! Nào, vào trận chuẩn chỉnh hết sức nhé :3", streak: "Chuỗi thắng cháy quá đi mất :3 Chỉ huy hôm nay uống đúng loại cà phê rồi!", win: "Yeahhh!! Thắng đẹp luôn — thưởng một cái đập tay nào Chỉ huy!", lose: "Ái dà trượt mất một tẹo! Không sao, cả nhà luôn bên cạnh, chơi lại liền :3" },
            { id: "gfl2_basti", name: "Basti (Mk23)", start: "Darling~ tới giờ kiểm tra rồi nè! Tập trung hết sức để em thưởng nha ♡", streak: "Chuỗi thắng tuyệt vời quá Darling ơi~ Em cổ vũ hết mình luôn!", win: "Quá đỉnh luôn Darling!! Xứng đáng nhận ngay huy chương vàng của em ♡", lose: "Ôi không, suýt chút nữa thôi Darling! Làm ván nữa gỡ gạc ngay nhé!" },
            { id: "gfl1_m4a1", name: "M4A1", start: "Hệ thống mô phỏng đã sẵn sàng. Hãy tiến hành bài diễn tập thật chắc chắn, Chỉ huy.", streak: "Mọi phán đoán đều rất chính xác. Tiếp tục duy trì nhịp độ này nhé.", win: "Hoàn thành xuất sắc! Cảm ơn Chỉ huy đã luôn dẫn dắt chúng tôi.", lose: "Đừng tự trách mình, Chỉ huy. Tái lập đội hình và thử lại lần nữa nào." },
            { id: "gfl1_fiveseven", name: "Five-seveN", start: "Fufu~ để xem trực giác chiến thuật của Chỉ huy hôm nay sắc bén tới đâu nào.", streak: "Ấn tượng thật đấy~ Tốc độ xử lý mượt mà không chê vào đâu được!", win: "Hoàn mỹ~ Quả nhiên đặt cược vào Chỉ huy chưa bao giờ sai mà.", lose: "Tiếc quá nhỉ~ Nhưng thua một keo mới thấy kèo sau thú vị hơn đúng không?" },
        ],
        hard: [
            { id: "gfl2_makiatto", name: "Makiatto (WA2000)", start: "Cấp độ Khó đấy, đừng có làm mất mặt tôi... Tập trung vào đi, đồ ngốc!", streak: "H-hừm! Chuỗi đó cũng tạm được thôi, đừng có vội tự mãn đấy!", win: "Cũng ra gì phết đấy chứ... Đừng hiểu nhầm, tôi chỉ thừa nhận kết quả thôi!", lose: "Thấy chưa! Đã bảo cấp này không đùa được đâu mà! Làm lại ngay lập tức!" },
            { id: "gfl2_klukai", name: "Klukai (HK416)", start: "Bài kiểm tra độ khó cao nhất. Nếu đã có tôi giám sát thì đừng chấp nhận kết quả tầm thường.", streak: "Tốt. Phải giữ độ chính xác tuyệt đối như thế mới xứng làm Chỉ huy của tôi.", win: "Kết quả hoàn hảo. Quả nhiên khi có tôi bên cạnh, mọi thử thách đều khuất phục.", lose: "Chưa đạt chuẩn. Đứng dậy và chứng minh lại năng lực của ngài ngay bây giờ." },
            { id: "doll_voymastina", name: "Voymastina (AK-15)", start: "Mức độ khắc nghiệt nhất đã kích hoạt. Không viện cớ, không chần chừ. Bắt đầu.", streak: "Nhịp xử lý đang tăng tốc. Duy trì áp lực, đừng để sơ hở.", win: "Mục tiêu đã bị khuất phục. Năng lực chiến thuật của ngài đạt chuẩn.", lose: "Thất bại chỉ là dữ liệu huấn luyện. Tái khởi động và vượt qua nó." },
            { id: "gfl2_koleda", name: "Koleda (AK-12)", start: "Ồ~ chọn cấp độ Khó cơ à? Để tôi mở mắt quan sát xem ngài làm được trò trống gì nhé~", streak: "Thú vị đấy~ Chuỗi thắng này bắt đầu làm tôi thấy hào hứng rồi.", win: "Chà, vượt qua gọn gàng thật đấy. Ngài quả nhiên biết cách làm tôi bất ngờ~", lose: "Hơi tiếc nhỉ~ Nếu tôi mở mắt sớm hơn chắc đã nhắc ngài rồi. Thử lại nào~" },
            { id: "speaker:persica", name: "Persica (16Lab)", start: "*Nhấp cà phê đặc* Bài kiểm tra cấp Master đây. Đừng để thuật toán hạ gục ngài nhanh quá nhé.", streak: "Dữ liệu đầu ra quá đẹp — vượt xa đường cong kỳ vọng của tôi rồi đấy.", win: "Tuyệt vời. Ghi nhận kỷ lục mới vào máy chủ 16Lab — giờ cho tôi đi pha thêm cà phê.", lose: "Biên độ sai số hơi cao... Nghỉ 3 giây rồi chạy lại thực nghiệm đi, Chỉ huy." },
            { id: "gfl2_ots14s", name: "OTs-14s (Destined Love)", start: "Kịch bản độ khó cao đã khai màn. Giữ đôi mắt sáng và bước đi thật kiêu hãnh, Chỉ huy.", streak: "Tuyệt đẹp... từng bước đi chuẩn xác như một vũ điệu chiến thuật vậy.", win: "Một chiến thắng xứng đáng với ánh đèn dạ hội hôm nay. Xin chúc mừng ngài.", lose: "Ánh trăng vẫn còn sáng. Hãy giữ vững tay súng và chinh phục lại ván này." },
            { id: "gfl2_asteria", name: "Asteria (ST AR-15)", start: "Không gian sai sót ở cấp độ này bằng 0. Tập trung cao độ vào từng chi tiết nhỏ nhất.", streak: "Độ ổn định rất tốt. Đừng lơ là ở những nước cuối cùng.", win: "Xử lý dứt khoát và gọn ghẽ. Tôi đánh giá cao màn trình diễn này.", lose: "Phân tích lỗi sai rồi làm lại ngay. Chúng ta không dừng lại ở đây." },
        ],
    };

    // 8 NHÓM KHÁN GIẢ LORE (~70 NHÂN VẬT THẬT ĐÃ KIỂM ĐỊNH 100% CHIBI CỤC BỘ)
    const AUDIENCE_GROUPS = [
        {
            id: "hacker",
            icon: "💻",
            name: "Hacker & Tình Báo",
            color: "#38bdf8",
            skillDesc: "Quét dữ liệu chuẩn xác: xóa 2 từ giả + lộ 1 ký tự (RobCo), lọc 2 đáp án sai (Quiz), quét 1 cặp thẻ (Memory), dọn 2 ô rác (2048), giao ngay đơn gấp nhất (Café).",
            members: [
                { id: "gfl2_leva", name: "Leva", line: "Tôi vừa chọc thẳng vào tường lửa hệ thống rồi~ Dữ liệu rác đã bị quét sạch, phần còn lại giao cho Chỉ huy đấy!" },
                { id: "doll_lenna", name: "Lenna", line: "Mạng lưới tình báo Đội 404 tới chi viện :3 Em đã lọc sẵn nhiễu cho Chỉ huy rồi nè!" },
                { id: "doll_lainie", name: "Lainie", line: "Em đã đối chiếu lại toàn bộ luồng tín hiệu ẩn... Chỉ huy cứ yên tâm đi theo dấu sáng này nhé." },
                { id: "gfl2_koleda", name: "Koleda", line: "Chỉ cần hé mắt quét qua sơ đồ mạng một giây là thấy ngay điểm yếu rồi~ Mời ngài thu lưới!" },
                { id: "gfl2_robella", name: "Robella", line: "Động cơ giải mã của RO635 kích hoạt! Em đã cô lập các mục gây nhiễu bằng loa phát thanh chiến thuật!" },
                { id: "speaker:persica", name: "Persica", line: "*Lạch cạch bàn phím* Tôi viết nhanh đoạn script 3 dòng lọc nhiễu giúp ngài rồi đấy — nhớ trả công bằng cà phê nhé." },
                { id: "gfl2_cheeta", name: "Cheeta", line: "Phát minh mới nhất của thiên tài Cheeta đây!! Bật máy quét lên là mấy mục giả bay màu ngay lập tức!" },
                { id: "doll_mayling", name: "Mayling Shen", line: "Em vừa cắm cáp chẩn đoán từ phòng máy tàu Elmo sang đây! Đã dọn xong lỗi rác cho Chỉ huy rồi ạ!" },
            ],
        },
        {
            id: "sniper",
            icon: "🎯",
            name: "Xạ Thủ & Trinh Sát",
            color: "#a78bfa",
            skillDesc: "Ghim mục tiêu sắc lẹm: đánh dấu 2 ứng viên mật khẩu (RobCo), lọc 2 đáp án + mở gợi ý (Quiz), ghim 1 cặp thẻ (Memory), nâng ×2 ô chủ lực (2048), giao ngay đơn gấp nhất (Café).",
            members: [
                { id: "gfl2_makiatto", name: "Makiatto", line: "Đứng gọn ra để tôi ngắm! Đã khóa chết mục tiêu rồi — lần này mà bắn hụt nữa là tôi giận thật đấy!" },
                { id: "gfl2_asteria", name: "Asteria", line: "Khoảng cách đã đo chuẩn, mục tiêu giả đã bị gạch khỏi ống ngắm. Ra đòn dứt khoát đi, Chỉ huy." },
                { id: "gfl2_cheyanne", name: "Cheyanne", line: "Em đã đọc xong hướng gió và đánh dấu điểm chuẩn rồi ạ... Chỉ huy cứ bóp cò theo vạch ngắm này nhé!" },
                { id: "gfl1_ntw_20", name: "NTW-20", line: "Hỏa lực công phá 20mm khóa mục tiêu! Đã xuyên thủng lớp ngụy trang — đường bắn hoàn toàn thông thoáng!" },
                { id: "gfl2_mosin_nagant", name: "Mosin-Nagant", line: "Ánh mắt trinh sát POL-03 chưa bao giờ bỏ sót mục tiêu. Tôi đã đánh dấu điểm trọng yếu cho đồng chí Chỉ huy!" },
                { id: "gfl1_lee_enfield", name: "Lee-Enfield", line: "Trà đã cạn và mục tiêu đã vào tâm ngắm. Xin mời Chỉ huy tiến hành bước quyết định thật trang nhã." },
                { id: "gfl1_m1_garand", name: "M1 Garand", line: "*PING!* Một phát đạn đánh dấu chuẩn xác trên chiến trường! Giờ tới lượt Chỉ huy dứt điểm nhé!" },
                { id: "gfl2_loreley", name: "Loreley", line: "Ara~ ngồi yên để chị soi qua ống ngắm DSR-50 một chút nào... Xong rồi, điểm ngọt đã hiện rõ mồn một nhé~" },
                { id: "doll_krolik", name: "Nemesis (qua Krolik)", aliasNemesis: true, line: "\"Ngọn gió bạc cắt qua sương mù đỏ, bóng trăng khuyết chỉ về cánh cửa sự thật...\" (Krolik dịch: CÔ ẤY BẢO EM ĐÃ CHỈ THẲNG MỤC TIÊU CHUẨN RỒI ĐẤY, MAU CHỌN ĐI!!)" },
                { id: "gfl2_belka", name: "Belka", line: "Em đã trinh sát vòng ngoài gọn gàng rồi! Chị Klukai mà thấy cú đánh dấu chuẩn này chắc khen em lắm!" },
                { id: "gfl2_alva", name: "Alva", line: "Xác nhận tọa độ chính xác 99.4%. Tôi đã loại bỏ mục tiêu nhiễu — sẵn sàng hỗ trợ ngài." },
                { id: "gfl1_kar98k", name: "Kar98k", line: "Theo đúng giáo trình xạ kích chuẩn mực: tôi đã khoanh vùng mục tiêu trọng tâm cho ngài rồi." },
            ],
        },
        {
            id: "cafe",
            icon: "☕",
            name: "Quán Trà & Hậu Cần Y Tế",
            color: "#34d399",
            skillDesc: "Hồi phục & tiếp tế: hồi lượt + xóa từ giả (RobCo), +6s / gỡ xoay (Quiz), -2 lượt lật (Memory), hỗ trợ ghép (2048), hồi 100% kiên nhẫn toàn quán +5s (Café).",
            members: [
                { id: "gfl2_springfield", name: "Springfield", line: "Uống một ngụm trà đen Café Zucchero lấy lại bình tĩnh nào~ Chị đã dọn bớt chướng ngại cho em rồi đấy." },
                { id: "gfl2_centaureissi", name: "Centaureissi", line: "Khăn lạnh và trà nóng đã sẵn sàng. Tôi đã sắp xếp lại bàn đấu thật ngăn nắp cho Chỉ huy." },
                { id: "gfl2_cecilia", name: "Cecilia", line: "Hậu cần nhà G36 tiếp viện ngay đây ạ! Em đã che chắn để Chỉ huy có thêm thời gian suy nghĩ kỹ hơn!" },
                { id: "doll_helen", name: "Helen", line: "Cứ yên tâm tựa vào lá chắn của em nhé Chỉ huy — áp lực đã giảm đi một nửa rồi đấy." },
                { id: "doll_colphne", name: "Colphne", line: "Tiêm ngay một mũi tăng lực hồi sinh chiến thuật nào~! Nhịp tim ổn định lại rồi đó Chỉ huy!" },
                { id: "gfl2_sabrina", name: "Sabrina", line: "Ăn một miếng bánh ngọt nạp đường đã nè! No bụng rồi đầu óc sáng suốt gấp đôi luôn đó Chỉ huy~" },
                { id: "doll_tololo", name: "Tololo", line: "Ánh sao đêm soi dịu bảng điều khiển rồi... Hít thở sâu và nhìn thật kỹ vùng sáng này nhé." },
                { id: "gfl2_ksenia", name: "Ksenia", line: "Dịch vụ tiếp tế nhanh của Ksenia có mặt! Em giảm giá 100% phí hỗ trợ cho Chỉ huy riêng ván này đó nha!" },
            ],
        },
        {
            id: "assault",
            icon: "💥",
            name: "Đột Kích & Hỏa Lực Hạng Nặng",
            color: "#f97316",
            skillDesc: "Phá hủy chướng ngại: nổ 3 từ giả (RobCo), bay 2 đáp án sai (Quiz), ghép thẳng 1 cặp (Memory), ĐẬP VỠ 🔒 Hòm Đạn (2048), tốc hành giao liền 2 đơn cùng lúc (Café)!",
            members: [
                { id: "doll_voymastina", name: "Voymastina", line: "Chướng ngại trước mặt chỉ cần một cú đấm là vỡ vụn. Đường đã sạch — tiến lên đi, Chỉ huy." },
                { id: "gfl2_klukai", name: "Klukai", line: "Lựu đạn nổ sạch mấy thứ vướng víu rồi đấy. Thấy tôi giải quyết gọn gàng hơn hẳn chưa?" },
                { id: "gfl2_vector", name: "Vector", line: "...Thiêu rụi hết đám rác gây nhiễu rồi. Đừng đứng gần lửa quá, Chỉ huy." },
                { id: "gfl1_m26_mass", name: "M26-MASS", line: "Cần phá khóa hay dọn hòm đạn hả? Một phát đạn phá cửa là bung toang ngay lập tức!" },
                { id: "gfl1_m1014", name: "M1014", line: "Bắn dọn sạch tầm gần bằng đạn ghém rồi! Bàn đấu giờ thoáng hẳn luôn đó Chỉ huy!" },
                { id: "gfl1_m590", name: "M590", line: "Tuyến đầu đã quét sạch vật cản! Chỉ huy cứ việc dồn hỏa lực vào mục tiêu chính nhé!" },
                { id: "gfl1_m870", name: "M870", line: "Cảnh sát tuần tra tới dọn dẹp hiện trường đây! Mấy thứ lộn xộn bị tống cổ hết rồi nha!" },
                { id: "gfl1_mg3", name: "MG3", line: "1.200 viên/phút quét sạch sành sanh đám mục tiêu giả! Tiếng cưa máy nghe đã tai chưa Chỉ huy?!" },
                { id: "doll_negev", name: "Negev", line: "Hỏa lực áp chế toàn diện đã khai hỏa! Không một chướng ngại nào trụ nổi trước chuyên gia đâu!" },
                { id: "gfl2_lind", name: "Lind", line: "*Nhai kẹo mút* Ồn ào quá đi... Để tôi nện một phát shotgun dọn sạch chỗ rác này cho rảnh mắt." },
                { id: "gfl2_papasha", name: "Papasha", line: "Đội vệ binh cơ giới tới chi viện!! Quét sạch băng đạn trống 71 viên dọn đường cho đồng chí Chỉ huy!" },
                { id: "gfl2_basti", name: "Basti", line: "Hỏa lực tầm gần dọn đường cho Darling rồi nè~ Tiến lên hốt trọn điểm thưởng đi nha ♡" },
                { id: "doll_balthilde", name: "Balthilde", line: "Phải giữ nụ cười... À khoan, dọn sạch mấy vật cản này bằng cơ bắp trước đã! Xong rồi nè Chỉ huy!" },
                { id: "gfl2_lewis", name: "Lewis", line: "Súng máy hạng nhẹ yểm trợ toàn tuyến! Em đã dọn thoáng cả mặt trận cho Chỉ huy rồi đó!" },
            ],
        },
        {
            id: "idol",
            icon: "🎤",
            name: "Thần Tượng & Truyền Cảm Hứng",
            color: "#f472b6",
            skillDesc: "Buff sĩ khí toàn diện: +1 lượt & xóa 2 từ giả (RobCo), lọc 2 đáp án +5s (Quiz), sáng 4 thẻ (Memory), nâng 1 ô (2048), đóng băng kiên nhẫn 8s + ×2 điểm đơn tới (Café).",
            members: [
                { id: "gfl2_yoohee", name: "Yoohee", line: "Sân khấu Elmo bừng sáng nào ★ Một bước nhảy khuấy động là xóa tan áp lực, tiếp thêm sĩ khí cho Chỉ huy liền!" },
                { id: "gfl2_vepley", name: "Vepley", line: "Mr. Pizza cùng Vepley tới cổ vũ Chỉ huy đây!! Tỏa sáng lấp lánh giúp Chỉ huy thấy rõ đáp án ngay nào ★" },
                { id: "doll_sharkry", name: "Sharkry", line: "Wink một cái lấy lại phong độ đỉnh cao nào Chỉ huy~ Ánh đèn spotlight của em chiếu thẳng vào mục tiêu rồi đó!" },
                { id: "gfl2_suomi", name: "Suomi", line: "Em bật ngay một đoạn nhạc Heavy Metal Phần Lan tiếp lửa tinh thần cho Chỉ huy!! Chiến hết mình nha!" },
                { id: "gfl2_jiangyu", name: "Jiangyu", line: "Đánh trống múa võ cổ vũ khí thế nào! Chỉ huy cứ mạnh dạn đi nước tiếp theo đi, em yểm trợ rồi!" },
                { id: "gfl2_groza", name: "Groza", line: "Toàn đội Elmo luôn đặt niềm tin tuyệt đối vào ngài. Tôi đã sắp xếp lại lợi thế chiến trường cho ngài rồi." },
                { id: "gfl2_ots14s", name: "OTs-14s (Destined Love)", line: "Bản giao hưởng đêm nay dành riêng cho chiến thắng của ngài. Hãy bước tiếp theo ánh đèn dẫn lối nhé, Chỉ huy." },
                { id: "gfl2_qiongjiu", name: "Qiongjiu", line: "Tinh thần đồng đội của Đội Frostfall sát cánh cùng ngài! Tôi đã chuẩn bị đòn đánh tiếp ứng hoàn hảo rồi." },
                { id: "gfl1_m4a1", name: "M4A1", line: "Em tin Chỉ huy chắc chắn sẽ vượt qua được! Hãy tận dụng khoảng trống em vừa mở ra nhé." },
                { id: "gfl1_fiveseven", name: "Five-seveN", line: "Một tràng pháo tay thật thanh lịch để đẩy vận may lên cực đại nào~ Mời Chỉ huy tỏa sáng!" },
            ],
        },
        {
            id: "blade",
            icon: "⚔️",
            name: "Kiếm Sĩ & Cận Chiến",
            color: "#fb7185",
            skillDesc: "Nhát chém gọn gàng: chém 2 từ giả + kích ngoặc (RobCo), bỏ 2 đáp án sai (Quiz), ghép 1 cặp (Memory), dọn 2 ô yếu (2048), tốc hành giao liền 2 đơn cùng lúc (Café)!",
            members: [
                { id: "doll_krolik", name: "Krolik", line: "Tai thỏ nghe rõ hết rồi!! Một đường kiếm chém đứt đôi đám gây nhiễu — nhanh gọn lẹ chưa?!" },
                { id: "gfl2_phaetusa", name: "Phaetusa", line: "Lưỡi hái Sweeper quét qua là sạch bóng mục tiêu thừa. Không gian đã mở, đến lượt ngài." },
                { id: "doll_faye", name: "Faye", line: "Ném rìu chuẩn giữa tâm! Chém rụng gọn gàng mấy thứ cản mũi cho Chỉ huy rồi đó nha!" },
                { id: "gfl2_welrod", name: "Welrod", line: "Tác chiến bí mật trong im lặng: tôi đã vô hiệu hóa gọn hai yếu tố gây nhiễu mà không để lại dấu vết." },
                { id: "gfl1_evo3", name: "EVO 3", line: "Tốc độ áp sát chớp nhoáng! Em vừa tỉa sạch mấy ô thừa trong chớp mắt luôn đó Chỉ huy!" },
                { id: "gfl2_harpsy", name: "Harpsy", line: "Ái chà... em lén chạy vào chém nhanh mấy đáp án sai rồi chạy ra liền nè, đừng nhìn em chăm chú quá nha >///<" },
                { id: "gfl2_peri", name: "Peri", line: "Cận chiến cơ động hoàn tất! Em mở xong lối thoát siêu thoáng cho Chỉ huy rồi!" },
                { id: "gfl1_as_val", name: "AS Val", line: "Không một tiếng động... toàn bộ mục tiêu giả đã bị xử lý êm đẹp. Xin mời Chỉ huy tiếp tục." },
            ],
        },
        {
            id: "eccentric",
            icon: "🔮",
            name: "Đặc Dị & Mèo Hoang",
            color: "#c084fc",
            skillDesc: "Trực giác kỳ bí: lộ chữ đầu/cuối mật khẩu (RobCo), lộ 2 ký tự đầu (Quiz), vờn lộ 1 cặp thẻ (Memory), ghép từ xa (2048), đóng băng kiên nhẫn 8s + ×2 điểm đơn tới (Café)!",
            members: [
                { id: "gfl2_andoris", name: "Andoris", line: "Hả? Ồ, ụ súng điện của tôi vừa tự động phát hiện ra manh mối bí ẩn luôn rồi nè~ Tiện ghê đó Chỉ huy!" },
                { id: "doll_peritya", name: "Peritya", line: "*Meo~* Trực giác loài mèo cảm nhận được luồng dữ liệu đang rung động đúng chỗ này... Chạm thử xem." },
                { id: "gfl2_mityl", name: "Mityl (P90)", line: "Hô biến ảo ảnh phân thân! Thật thật giả giả đã lộ rõ nguyên hình trước đôi mắt tinh tường của Mityl rồi nhé!" },
                { id: "gfl2_eagletta", name: "Eagletta", line: "Ánh hào quang ngôi sao điện ảnh chiếu trúng manh mối quan trọng nhất! Kịch bản này chuẩn Hollywood luôn~" },
                { id: "gfl2_nagant", name: "Nagant", line: "Kinh nghiệm sống cả trăm năm của bà nội không đùa được đâu cháu ạ! Nghe lời bà chọn đúng chỗ này đi!" },
            ],
        },
        {
            id: "comedy",
            icon: "🃏",
            name: "Tấu Hài & Hỗn Loạn Yêu Thương",
            color: "#fbbf24",
            skillDesc: "Hỗn loạn nhưng 100% CÓ ÍCH: +1 lượt & xóa 2 từ giả (RobCo), gạt 2 đáp án sai (Quiz), vồ 1 cặp thẻ (Memory), đổi ô ghép combo (2048), mang bánh nịnh khách +10s (Café)!",
            members: [
                { id: "doll_soppo", name: "Soppo", line: "Hí hí! Em thả RO Dinergate chạy ngang qua bàn phím... Ơ nó đá bay đúng mấy đáp án sai luôn nè Chỉ huy ơi!!" },
                { id: "doll_faelynn", name: "Faelynn (G41)", line: "Gâu! Em ngậm mất mấy miếng giấy đáp án giả giấu xuống gầm bàn rồi! Homete! Xoa đầu em đi Chỉ huy~!" },
                { id: "doll_florence", name: "Florence", line: "Ông chú lúng túng nhìn cưng ghê~💢 Thôi để em 'lỡ tay' tiêm thuốc tê xóa bớt mấy ô phiền phức giúp nhé~" },
                { id: "gfl2_mechty", name: "Mechty", line: "*Ngáp dài*... Em định nằm ngủ lên nút bấm mà lỡ nhấn đúng tổ hợp dọn sạch bàn... Thôi em ngủ tiếp đây... zZz..." },
                { id: "doll_doro", name: "Doro", line: "Doro doro!! *Cầm quả cam ném trúng hai đáp án sai khiến chúng nổ cái BÙM* — Doro cứu bồ thành công 🍊✨!" },
            ],
        },
    ];

    const DAILY_KEY = "elmo_arcade_daily_v1";
    const CAMPAIGN_KEY = "elmo_arcade_campaign_v41";
    const DAILY_MAX_CLAIMS = 3;
    const DAILY_REWARD_STD = 2;
    const DAILY_REWARD_PROD = 300;

    // =========================================================================
    // V4.1 TACTICAL STYLESHEET (TẤT CẢ SCOPED TRONG .arc41-root, 0 DARK SAAS)
    // =========================================================================
    function ensureStylesInjected() {
        if (document.getElementById("elmoArcadeV41Styles")) return;
        const st = document.createElement("style");
        st.id = "elmoArcadeV41Styles";
        st.textContent = `
        /* === ROOT & TOKENS === */
        .arc41-root {
            --a-bg: #0b0e14;
            --a-panel: #111622;
            --a-ivory: #f8fafc;
            --a-amber: #ff6b2b;
            --a-accent: #ff6b2b;
            --a-accent-ink: #0b0e14;
            --a-disp: "Phudu", "Barlow Condensed", "Chakra Petch", sans-serif;
            --a-ui: "Chakra Petch", "Be Vietnam Pro", sans-serif;
            --a-body: "Be Vietnam Pro", system-ui, sans-serif;
            --a-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;
            position: relative;
            width: 100%;
            color: var(--a-ivory);
            font-family: var(--a-ui);
            display: flex;
            flex-direction: column;
            gap: 10px;
            isolation: isolate;
        }
        .arc41-root *, .arc41-root *::before, .arc41-root *::after { box-sizing: border-box; }

        /* === COMPACT TOP CONTROL STRIP (Audio + Cut-In + Crown + Daily 0/3) === */
        .arc41-ctrlbar {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            padding: 7px 12px;
            background: #0b0e14;
            border: 2px solid #f8fafc;
            border-left: 6px solid var(--a-accent);
            box-shadow: 5px 5px 0 #000;
        }
        .arc41-ctrl-left, .arc41-ctrl-right {
            display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
        }
        .arc41-crown-badge {
            display: inline-flex; align-items: center; gap: 5px;
            padding: 3px 9px;
            background: linear-gradient(135deg, #facc15, #f59e0b);
            color: #0b0e14; font-family: var(--a-disp); font-weight: 900; font-size: 12px;
            letter-spacing: 0.05em; text-transform: uppercase;
            border: 2px solid #fffbeb; box-shadow: 3px 3px 0 #000;
        }
        .arc41-tbtn {
            display: inline-flex; align-items: center; gap: 6px;
            min-height: 34px; padding: 4px 10px;
            background: #141a26; color: #f8fafc;
            border: 1.5px solid rgba(248, 250, 252, 0.4);
            font-family: var(--a-mono); font-size: 11.5px; font-weight: 700;
            cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            transition: background-color 0.1s linear, border-color 0.1s linear;
        }
        .arc41-tbtn:hover { border-color: var(--a-accent); color: #fff; }
        .arc41-tbtn.off { opacity: 0.55; border-color: rgba(148, 163, 184, 0.3); }
        .arc41-bgm-now {
            font-family: var(--a-mono); font-size: 11px; color: #cbd5e1;
            max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .arc41-vol-wrap { display: inline-flex; align-items: center; gap: 6px; font-family: var(--a-mono); font-size: 11px; color: #cbd5e1; }
        .arc41-vol-wrap input[type="range"] { width: 70px; accent-color: var(--a-accent); cursor: pointer; }
        .arc41-daily-pill {
            display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px;
            background: #151c28; border: 1.5px solid #fbbf24;
            font-family: var(--a-mono); font-size: 11px; font-weight: 800; color: #fde047;
        }

        /* === MAIN STAGE HOST (100% FULL WIDTH — ZERO 30% SIDEBAR!) === */
        .arc41-stage-host {
            position: relative;
            width: 100%;
            min-height: 540px;
            background: var(--a-bg);
            border: 3px solid var(--a-ivory);
            box-shadow: 6px 6px 0 #000;
            overflow: hidden;
        }

        /* =====================================================================
           SẢNH TACTICAL ARCADE (MBV ELMO AMBER × CARBON × IVORY, DYNAMIC THEME)
           ===================================================================== */
        .arc41-hub {
            position: relative;
            width: 100%;
            min-height: 540px;
            display: grid;
            grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
            background-color: var(--a-bg);
            overflow: hidden;
        }
        /* Military Coordinate Grid */
        .arc41-hub::before {
            content: "";
            position: absolute; inset: 0; pointer-events: none; z-index: 1;
            background-image:
                linear-gradient(to right, rgba(248, 250, 252, 0.045) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(248, 250, 252, 0.045) 1px, transparent 1px);
            background-size: 32px 32px;
        }
        /* Dynamic right background + colored diagonal scrim */
        .arc41-hub-bg {
            position: absolute; inset: 0; z-index: 0; pointer-events: none;
            background-image: var(--hub-bg);
            background-size: cover; background-position: center;
            opacity: 0.42;
            transition: opacity 0.25s ease;
        }
        .arc41-hub-wedge {
            position: absolute; inset: 0; z-index: 1; pointer-events: none;
            background: linear-gradient(108deg, #0b0e14 0%, #0b0e14 48%, rgba(11, 14, 20, 0.72) 52%, rgba(11, 14, 20, 0.42) 100%);
        }
        .arc41-hub-accent-stripe {
            position: absolute; inset: 0; z-index: 2; pointer-events: none;
            background: var(--a-accent);
            clip-path: polygon(51.2% 0%, 52.8% 0%, 45.8% 100%, 44.2% 100%);
            opacity: 0.92;
        }
        .arc41-hub-halftone {
            position: absolute; inset: 0; z-index: 2; pointer-events: none;
            background-image: radial-gradient(circle, rgba(248, 250, 252, 0.16) 1.2px, transparent 1.45px);
            background-size: 11px 11px;
            -webkit-mask-image: linear-gradient(108deg, transparent 36%, rgba(0,0,0,0.65) 56%, transparent 82%);
            mask-image: linear-gradient(108deg, transparent 36%, rgba(0,0,0,0.65) 56%, transparent 82%);
        }

        .arc41-hub-left {
            position: relative; z-index: 10;
            padding: 18px 18px 18px 20px;
            display: flex; flex-direction: column; justify-content: space-between; gap: 12px;
        }
        .arc41-hub-kicker-row {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
        }
        .arc41-hub-kicker {
            display: inline-flex; align-items: center; gap: 7px;
            padding: 3px 11px;
            background: var(--a-accent); color: var(--a-accent-ink);
            font-family: var(--a-disp); font-style: italic; font-weight: 900; font-size: 12.5px;
            letter-spacing: 0.08em; text-transform: uppercase;
            border: 2px solid #f8fafc; box-shadow: 4px 4px 0 #000;
            transform: skewX(-12deg);
        }
        .arc41-hub-kicker > span { transform: skewX(12deg); display: inline-block; }
        .arc41-hatch {
            font-family: var(--a-mono); font-size: 11px; font-weight: 800; color: rgba(248, 250, 252, 0.72);
            letter-spacing: 0.08em;
        }

        /* Mode Switch: CHIẾN DỊCH (6 CHƯƠNG) vs TỰ DO */
        .arc41-playmode-bar {
            display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 8px;
        }
        .arc41-pm-btn {
            min-height: 40px; padding: 7px 12px;
            background: #141925; color: #cbd5e1;
            border: 2px solid rgba(248, 250, 252, 0.35);
            box-shadow: 4px 4px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 14px; font-weight: 900;
            letter-spacing: 0.04em; text-transform: uppercase; line-height: 1.15;
            cursor: pointer; touch-action: manipulation;
            clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
            transition: background-color 0.12s linear, color 0.12s linear;
        }
        .arc41-pm-btn:hover { border-color: var(--a-accent); color: #fff; }
        .arc41-pm-btn.active {
            background: var(--a-ivory); color: #0b0e14; border-color: var(--a-accent);
        }

        /* 6-Chapter Progress Strip in Campaign Mode */
        .arc41-ch-strip {
            display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 5px;
        }
        .arc41-ch-node {
            position: relative;
            min-height: 44px; padding: 5px 4px;
            background: #121722; color: #94a3b8;
            border: 2px solid rgba(248, 250, 252, 0.25);
            box-shadow: 3px 3px 0 #000;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
            cursor: pointer; touch-action: manipulation;
            font-family: var(--a-mono); font-size: 11px; font-weight: 800;
        }
        .arc41-ch-node.unlocked { color: #f8fafc; border-color: rgba(248, 250, 252, 0.55); }
        .arc41-ch-node.cleared { border-color: #22c55e; background: #0e1f1b; color: #86efac; }
        .arc41-ch-node.active {
            background: var(--a-accent); color: #0b0e14; border-color: #f8fafc;
            box-shadow: 4px 4px 0 #000; transform: translateY(-2px);
        }
        .arc41-ch-node.locked { opacity: 0.45; cursor: not-allowed; }
        .arc41-ch-rank { font-size: 10px; font-weight: 900; padding: 0 4px; background: #0b0e14; color: #fde047; }
        .arc41-ch-epilogue-row {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            padding: 6px 10px; background: rgba(17, 22, 34, 0.92);
            border: 1.5px solid rgba(248, 250, 252, 0.28); border-left: 4px solid var(--a-accent);
        }
        .arc41-ch-story-title {
            font-family: var(--a-disp); font-weight: 800; font-size: 15px; color: #f8fafc; line-height: 1.2;
        }
        .arc41-ch-story-sub {
            font-family: var(--a-mono); font-size: 11px; color: #cbd5e1; margin-top: 2px;
        }

        /* 6-Game Tactical List (Chamfered Skewed Bars) */
        .arc41-game-list {
            display: flex; flex-direction: column; gap: 6px;
        }
        .arc41-game-btn {
            position: relative;
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            width: 100%; min-height: 44px; padding: 7px 14px 7px 10px;
            background: #101520; color: #e2e8f0;
            border: 2px solid rgba(248, 250, 252, 0.32);
            box-shadow: 5px 5px 0 #000;
            clip-path: polygon(0 0, 100% 0, calc(100% - 12px) 100%, 0 100%);
            cursor: pointer; text-align: left; touch-action: manipulation;
            transition: transform 0.1s ease, background-color 0.1s linear, color 0.1s linear;
        }
        .arc41-game-btn:hover {
            border-color: var(--a-ivory); background: #192233; transform: translateX(4px);
        }
        .arc41-game-btn.active {
            background: var(--a-ivory); color: #0b0e14;
            border-color: var(--a-accent);
            transform: translateX(8px);
            box-shadow: 6px 6px 0 #000;
        }
        .arc41-game-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .arc41-game-num {
            display: inline-flex; align-items: center; justify-content: center;
            min-width: 30px; height: 24px; padding: 0 5px;
            background: var(--item-accent, var(--a-accent)); color: #0b0e14;
            font-family: var(--a-mono); font-size: 12px; font-weight: 900; flex-shrink: 0;
        }
        .arc41-game-btn.active .arc41-game-num { background: #0b0e14; color: var(--item-accent, var(--a-accent)); }
        .arc41-game-title {
            font-family: var(--a-disp); font-style: italic; font-size: 16px; font-weight: 900;
            letter-spacing: 0.03em; text-transform: uppercase; line-height: 1.18;
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .arc41-game-tag {
            font-family: var(--a-mono); font-size: 11px; font-weight: 800; opacity: 0.78; flex-shrink: 0;
        }

        /* Action Row: ▶ VÀO TRẬN + ⚙️ MODIFIER / BỘ LỌC */
        .arc41-hub-actions {
            display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding-top: 2px;
        }
        .arc41-cta-main {
            display: inline-flex; align-items: center; justify-content: center; gap: 8px;
            min-height: 46px; padding: 10px 24px;
            background: var(--a-accent); color: var(--a-accent-ink);
            border: 3px solid #f8fafc; box-shadow: 6px 6px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 18px; font-weight: 900;
            letter-spacing: 0.06em; text-transform: uppercase; line-height: 1.15;
            cursor: pointer; touch-action: manipulation;
            transform: skewX(-10deg);
            transition: background-color 0.1s linear, transform 0.09s ease;
        }
        .arc41-cta-main > span { transform: skewX(10deg); display: inline-block; }
        .arc41-cta-main:hover { background: #f8fafc; color: #0b0e14; border-color: var(--a-accent); transform: skewX(-10deg) translate(-2px, -2px); }
        .arc41-cta-main:active { transform: skewX(-10deg) translate(2px, 2px); box-shadow: 2px 2px 0 #000; }

        .arc41-cta-sec {
            display: inline-flex; align-items: center; justify-content: center; gap: 6px;
            min-height: 44px; padding: 8px 14px;
            background: #111622; color: #f8fafc;
            border: 2px solid var(--a-accent); box-shadow: 5px 5px 0 #000;
            font-family: var(--a-ui); font-size: 13px; font-weight: 800;
            text-transform: uppercase; letter-spacing: 0.04em;
            cursor: pointer; touch-action: manipulation;
            transform: skewX(-10deg);
        }
        .arc41-cta-sec > span { transform: skewX(10deg); display: inline-block; }
        .arc41-cta-sec:hover, .arc41-cta-sec.open { background: var(--a-accent); color: #0b0e14; border-color: #f8fafc; }
        .arc41-cta-sec.locked { border-color: #64748b; color: #94a3b8; }

        /* Right Adaptive Panel (Backdrop + T-Doll + Concise Brief + Top 5 Living Leaderboard) */
        .arc41-hub-right {
            position: relative; z-index: 10;
            padding: 18px 20px 18px 14px;
            display: flex; flex-direction: column; justify-content: space-between; gap: 12px;
            overflow: hidden;
        }
        .arc41-hub-doll-art {
            position: absolute; right: -16px; top: 4%; height: 84%; aspect-ratio: 1 / 1;
            object-fit: contain; object-position: top center;
            pointer-events: none; z-index: 1; opacity: 0.9;
            filter: drop-shadow(-3px 0 0 rgba(248, 250, 252, 0.85)) drop-shadow(6px 6px 0 #0b0e14);
        }
        .arc41-hub-brief {
            position: relative; z-index: 4;
            max-width: 72%;
            background: rgba(11, 14, 20, 0.92);
            border: 2px solid #f8fafc; border-left: 6px solid var(--a-accent);
            box-shadow: 5px 5px 0 #000;
            padding: 10px 13px;
        }
        .arc41-hub-brief-desc {
            font-family: var(--a-body); font-size: 13px; color: #f8fafc; line-height: 1.45; margin-bottom: 8px;
        }
        .arc41-hub-stat-tags { display: flex; flex-wrap: wrap; gap: 7px; }
        .arc41-stag {
            font-family: var(--a-mono); font-size: 11.5px; font-weight: 800;
            padding: 2px 8px; background: #f8fafc; color: #0b0e14;
            border: 1.5px solid #000; box-shadow: 3px 3px 0 #000;
        }
        .arc41-stag.acc { background: var(--a-accent); color: #0b0e14; border-color: #f8fafc; }

        /* TOP 5 LIVING LEADERBOARD */
        .arc41-lb-box {
            position: relative; z-index: 5;
            background: rgba(11, 14, 20, 0.94);
            border: 2px solid #f8fafc; border-top: 4px solid var(--a-accent);
            box-shadow: 6px 6px 0 #000;
            padding: 10px 12px;
        }
        .arc41-lb-head {
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
            margin-bottom: 7px; padding-bottom: 5px;
            border-bottom: 1.5px solid rgba(248, 250, 252, 0.2);
        }
        .arc41-lb-title {
            font-family: var(--a-disp); font-style: italic; font-size: 14px; font-weight: 900;
            letter-spacing: 0.06em; text-transform: uppercase; color: var(--a-accent);
        }
        .arc41-lb-sub { font-family: var(--a-mono); font-size: 10.5px; color: #94a3b8; }
        .arc41-lb-list { display: flex; flex-direction: column; gap: 5px; }
        .arc41-lb-row {
            display: grid; grid-template-columns: 28px 28px minmax(0, 1fr) auto; align-items: center; gap: 8px;
            padding: 4px 8px;
            background: #141a26; border: 1px solid rgba(248, 250, 252, 0.14);
            font-family: var(--a-ui); font-size: 12.5px;
        }
        .arc41-lb-row.is-player {
            background: linear-gradient(90deg, rgba(255, 107, 43, 0.28), rgba(251, 191, 36, 0.16));
            border: 2px solid var(--a-accent);
            box-shadow: 3px 3px 0 #000;
            color: #fff; font-weight: 800;
        }
        .arc41-lb-rk { font-family: var(--a-mono); font-weight: 900; font-size: 12px; color: #94a3b8; }
        .arc41-lb-row:nth-child(1) .arc41-lb-rk { color: #facc15; }
        .arc41-lb-row:nth-child(2) .arc41-lb-rk { color: #e2e8f0; }
        .arc41-lb-row:nth-child(3) .arc41-lb-rk { color: #fb923c; }
        .arc41-lb-ava {
            width: 26px; height: 26px; object-fit: cover; object-position: top center;
            background: #0b0e14; border: 1.5px solid rgba(248, 250, 252, 0.35);
        }
        .arc41-lb-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 700; }
        .arc41-lb-val { font-family: var(--a-mono); font-weight: 900; font-size: 12px; color: var(--a-accent); white-space: nowrap; }
        .arc41-lb-row.is-player .arc41-lb-val { color: #fde047; }

        /* SLIDE-OUT TACTICAL CONFIG / POOL FILTER / MODIFIER DRAWER */
        .arc41-drawer-backdrop {
            position: absolute; inset: 0; z-index: 38;
            background: rgba(5, 8, 14, 0.72);
            display: none; justify-content: flex-end;
        }
        .arc41-drawer-backdrop.open { display: flex; }
        .arc41-drawer {
            width: min(440px, 100%); height: 100%; overflow-y: auto;
            background: #0b0e14;
            border-left: 4px solid var(--a-accent);
            box-shadow: -8px 0 0 #000;
            padding: 16px;
            display: flex; flex-direction: column; gap: 12px;
        }
        .arc41-drawer-head {
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            padding-bottom: 10px; border-bottom: 2px solid rgba(248, 250, 252, 0.2);
        }
        .arc41-drawer-title {
            font-family: var(--a-disp); font-style: italic; font-size: 17px; font-weight: 900;
            color: var(--a-accent); text-transform: uppercase; line-height: 1.18;
        }
        .arc41-cfg-group { display: flex; flex-direction: column; gap: 6px; }
        .arc41-cfg-lbl {
            font-family: var(--a-mono); font-size: 11px; font-weight: 800; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.05em;
        }
        .arc41-chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
        .arc41-chip {
            min-height: 34px; padding: 5px 10px;
            background: #141a26; color: #e2e8f0;
            border: 1.5px solid rgba(248, 250, 252, 0.3);
            font-family: var(--a-ui); font-size: 12px; font-weight: 700;
            cursor: pointer; touch-action: manipulation;
        }
        .arc41-chip:hover { border-color: var(--a-accent); color: #fff; }
        .arc41-chip.active {
            background: var(--a-accent); color: #0b0e14; border-color: #f8fafc;
            box-shadow: 3px 3px 0 #000; font-weight: 800;
        }
        .arc41-chip:disabled { opacity: 0.42; cursor: not-allowed; }
        .arc41-mod-locked-box {
            padding: 10px 12px; background: #141925;
            border: 2px dashed #64748b; color: #cbd5e1;
            font-family: var(--a-body); font-size: 12.5px; line-height: 1.45;
        }

        /* =====================================================================
           MINI-VN PLAYER 3 LỚP (PHÔNG NỀN + SPRITE TRONG SUỐT + HỘP THOẠI ĐÁY)
           ===================================================================== */
        .arc41-vn {
            position: relative; width: 100%; min-height: 540px; height: min(640px, 78vh);
            background: #0b0e14; overflow: hidden; cursor: pointer;
            display: flex; flex-direction: column; justify-content: flex-end;
            user-select: none;
        }
        .arc41-vn-bg {
            position: absolute; inset: 0; z-index: 1;
            width: 100%; height: 100%; object-fit: cover; object-position: center;
            transition: opacity 0.28s ease;
        }
        .arc41-vn-scrim {
            position: absolute; inset: 0; z-index: 2; pointer-events: none;
            background: linear-gradient(180deg, rgba(11,14,20,0.36) 0%, rgba(11,14,20,0.06) 38%, rgba(11,14,20,0.78) 100%);
        }
        .arc41-vn-topbar {
            position: absolute; top: 10px; left: 12px; right: 12px; z-index: 20;
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            pointer-events: none;
        }
        .arc41-vn-chap-tag {
            pointer-events: auto;
            padding: 4px 12px; background: rgba(11, 14, 20, 0.92);
            border: 2px solid #f8fafc; border-left: 5px solid var(--a-accent);
            box-shadow: 4px 4px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 13px; font-weight: 900;
            color: #f8fafc; letter-spacing: 0.05em; text-transform: uppercase;
        }
        .arc41-vn-ctrls {
            pointer-events: auto; display: flex; align-items: center; gap: 6px;
        }
        .arc41-vn-cbtn {
            min-height: 34px; padding: 4px 11px;
            background: rgba(11, 14, 20, 0.92); color: #f8fafc;
            border: 2px solid rgba(248, 250, 252, 0.55); box-shadow: 3px 3px 0 #000;
            font-family: var(--a-mono); font-size: 11.5px; font-weight: 800; text-transform: uppercase;
            cursor: pointer; touch-action: manipulation;
        }
        .arc41-vn-cbtn:hover, .arc41-vn-cbtn.active {
            background: var(--a-accent); color: #0b0e14; border-color: #f8fafc;
        }

        /* Layer 2: Character Sprites (left / center / right) — NEVER clip head! */
        .arc41-vn-actors {
            position: absolute; inset: 48px 0 142px 0; z-index: 6; pointer-events: none;
        }
        .arc41-vn-actor {
            position: absolute; bottom: -26px; height: 108%; max-width: 54%;
            display: flex; align-items: flex-end; justify-content: center;
            transition: filter 0.2s ease, transform 0.22s ease, opacity 0.2s ease;
        }
        .arc41-vn-actor.pos-left { left: 4%; }
        .arc41-vn-actor.pos-center { left: 50%; transform: translateX(-50%); }
        .arc41-vn-actor.pos-right { right: 4%; }
        .arc41-vn-actor img {
            height: 100%; width: auto; max-width: 100%;
            object-fit: contain; object-position: top center;
            filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.72));
        }
        .arc41-vn-actor.speaking {
            z-index: 9; filter: brightness(1.06);
        }
        .arc41-vn-actor.speaking.pos-left,
        .arc41-vn-actor.speaking.pos-right { transform: translateY(-10px) scale(1.03); }
        .arc41-vn-actor.speaking.pos-center { transform: translateX(-50%) translateY(-10px) scale(1.03); }
        .arc41-vn-actor.dimmed {
            z-index: 5; filter: brightness(0.55) saturate(0.8);
        }

        /* VN Motion Animations */
        .arc41-vn-actor.mot-bounce img { animation: vnBounce 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.2) 1; }
        .arc41-vn-actor.mot-shake img  { animation: vnShake 0.42s steps(2) 1; }
        .arc41-vn-actor.mot-nod img    { animation: vnNod 0.38s ease 1; }
        .arc41-vn-actor.mot-flash img  { animation: vnFlash 0.35s steps(2) 1; }
        .arc41-vn-actor.mot-sweat::after {
            content: "💧"; position: absolute; top: 14%; right: 20%; font-size: 26px;
            animation: vnSweat 0.7s ease-in-out infinite;
        }
        @keyframes vnBounce { 0%,100% { transform: translateY(0); } 38% { transform: translateY(-22px); } 70% { transform: translateY(4px); } }
        @keyframes vnShake  { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-12px); } 45% { transform: translateX(12px); } 70% { transform: translateX(-7px); } }
        @keyframes vnNod    { 0%,100% { transform: translateY(0); } 45% { transform: translateY(12px); } }
        @keyframes vnFlash  { 0%,100% { filter: brightness(1); } 40% { filter: brightness(2.4) contrast(1.2); } }
        @keyframes vnSweat  { 0% { transform: translateY(0); opacity: 0.95; } 100% { transform: translateY(14px); opacity: 0.2; } }

        /* Layer 3: Tactical Bottom Dialogue Box */
        .arc41-vn-dialog-wrap {
            position: relative; z-index: 15;
            margin: 0 14px 14px;
            background: rgba(11, 14, 20, 0.94);
            border: 2.5px solid #f8fafc; border-left: 6px solid var(--a-accent);
            box-shadow: 6px 6px 0 #000;
            padding: 14px 18px 12px;
            min-height: 126px;
            display: flex; flex-direction: column; justify-content: space-between;
        }
        .arc41-vn-dialog-wrap.is-narration {
            border-left-color: #fbbf24;
            background: rgba(9, 12, 18, 0.95);
        }
        .arc41-vn-speaker {
            position: absolute; top: -22px; left: 12px;
            padding: 3px 14px;
            background: var(--a-accent); color: #0b0e14;
            border: 2px solid #f8fafc; box-shadow: 4px 4px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 14px; font-weight: 900;
            letter-spacing: 0.05em; text-transform: uppercase;
            transform: skewX(-12deg);
        }
        .arc41-vn-speaker > span { display: inline-block; transform: skewX(12deg); }
        .arc41-vn-text {
            font-family: var(--a-body); font-size: 15.5px; line-height: 1.56; color: #f8fafc;
            min-height: 68px; padding-top: 4px;
        }
        .arc41-vn-dialog-wrap.is-narration .arc41-vn-text {
            font-style: italic; color: #fef3c7;
        }
        .arc41-vn-foot {
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            margin-top: 6px; font-family: var(--a-mono); font-size: 11px; color: #94a3b8;
        }
        .arc41-vn-next-cue {
            color: var(--a-accent); font-weight: 900; animation: vnCueBlink 0.9s steps(2) infinite;
        }
        @keyframes vnCueBlink { 0%,100% { opacity: 1; } 50% { opacity: 0.25; } }

        /* VN Log Overlay */
        .arc41-vn-log-modal {
            position: absolute; inset: 0; z-index: 30;
            background: rgba(7, 10, 16, 0.95);
            padding: 16px; display: flex; flex-direction: column; gap: 10px;
            cursor: default;
        }
        .arc41-vn-log-scroll {
            flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-right: 4px;
        }
        .arc41-vn-log-row {
            padding: 8px 11px; background: #131824; border-left: 4px solid var(--a-accent);
            font-family: var(--a-body); font-size: 13.5px; line-height: 1.48; color: #e2e8f0;
        }
        .arc41-vn-log-row strong { color: var(--a-accent); font-family: var(--a-ui); margin-right: 6px; }

        /* VN End Banner (After Outro Win / Lose / Epilogue) */
        .arc41-vn-end-panel {
            position: absolute; inset: 0; z-index: 28;
            background: rgba(8, 11, 17, 0.88);
            display: flex; align-items: center; justify-content: center; padding: 20px;
            cursor: default;
        }
        .arc41-vn-end-card {
            max-width: 520px; width: 100%;
            background: #0b0e14; border: 3px solid #f8fafc; border-top: 6px solid var(--a-accent);
            box-shadow: 8px 8px 0 #000; padding: 20px; text-align: center;
            display: flex; flex-direction: column; align-items: center; gap: 12px;
        }
        .arc41-vn-end-title {
            font-family: var(--a-disp); font-style: italic; font-size: 26px; font-weight: 900;
            color: #f8fafc; text-transform: uppercase; line-height: 1.18;
        }

        /* =====================================================================
           100% FULL-STAGE PLAY SHELL (42px FLOATING HUD + ZERO 30% SIDEBAR!)
           ===================================================================== */
        .arc41-play {
            position: relative; width: 100%; min-height: 560px;
            background-color: #0b0e14;
            display: flex; flex-direction: column;
            overflow: hidden;
        }
        .arc41-play-hud {
            position: relative; z-index: 20;
            min-height: 44px; padding: 6px 12px;
            background: rgba(11, 14, 20, 0.94);
            border-bottom: 2px solid var(--a-accent);
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
        }
        .arc41-hud-left, .arc41-hud-mid, .arc41-hud-right {
            display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
        }
        .arc41-hud-badge {
            padding: 3px 9px; background: var(--a-accent); color: #0b0e14;
            font-family: var(--a-disp); font-style: italic; font-size: 13px; font-weight: 900;
            text-transform: uppercase; letter-spacing: 0.05em;
        }
        .arc41-hud-stat {
            font-family: var(--a-mono); font-size: 12px; font-weight: 800; color: #f8fafc;
            padding: 2px 8px; background: #151b28; border: 1px solid rgba(248, 250, 252, 0.25);
        }
        .arc41-hud-stat strong { color: var(--a-accent); }
        .arc41-hud-btn {
            min-height: 32px; padding: 4px 10px;
            background: #161d2b; color: #f8fafc;
            border: 1.5px solid rgba(248, 250, 252, 0.45);
            font-family: var(--a-mono); font-size: 11.5px; font-weight: 800;
            cursor: pointer; touch-action: manipulation;
        }
        .arc41-hud-btn:hover { border-color: var(--a-accent); color: var(--a-accent); }

        .arc41-play-body {
            position: relative; flex: 1; width: 100%;
            display: flex; flex-direction: column;
            min-height: 514px;
        }

        /* Compact Slide-in Referee Pill (top-left, unobtrusive) */
        .arc41-ref-pill {
            position: absolute; top: 8px; left: 10px; z-index: 18;
            max-width: min(360px, calc(100% - 20px));
            display: flex; align-items: center; gap: 8px;
            padding: 5px 10px 5px 6px;
            background: rgba(11, 14, 20, 0.9);
            border: 1.5px solid rgba(248, 250, 252, 0.45); border-left: 4px solid var(--a-accent);
            box-shadow: 4px 4px 0 #000;
            pointer-events: auto; cursor: pointer;
        }
        .arc41-ref-pill.collapsed { max-width: 140px; }
        .arc41-ref-pill.collapsed .arc41-ref-txt { display: none; }
        .arc41-ref-ava { width: 32px; height: 32px; object-fit: cover; object-position: top center; flex-shrink: 0; background: #141a26; }
        .arc41-ref-name { font-family: var(--a-mono); font-size: 10.5px; font-weight: 800; color: var(--a-accent); }
        .arc41-ref-txt { font-family: var(--a-body); font-size: 11.5px; color: #e2e8f0; line-height: 1.3; }

        /* Floating Bottom-Right Ulti Button (⚡ EX · 1/1 — NO long explanation!) */
        .arc41-ex-fab {
            position: absolute; right: 14px; bottom: 14px; z-index: 22;
            min-height: 46px; padding: 8px 16px;
            background: #ff6b2b; color: #0b0e14;
            border: 3px solid #f8fafc; box-shadow: 5px 5px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 16px; font-weight: 900;
            letter-spacing: 0.05em; text-transform: uppercase;
            transform: skewX(-12deg);
            cursor: pointer; touch-action: manipulation;
            transition: transform 0.1s ease, background-color 0.1s linear;
        }
        .arc41-ex-fab > span { display: inline-block; transform: skewX(12deg); }
        .arc41-ex-fab:hover:not(:disabled) { background: #f8fafc; color: #0b0e14; border-color: #ff6b2b; transform: skewX(-12deg) translate(-2px, -2px); }
        .arc41-ex-fab:disabled {
            background: #1e2534; color: #64748b; border-color: #475569; box-shadow: 3px 3px 0 #000; cursor: not-allowed;
        }

        /* 1.8s Floating EX Impact Tag (3–4 words only!) */
        .arc41-ex-impact {
            position: absolute; top: 56px; right: 16px; z-index: 45;
            padding: 6px 14px;
            background: var(--imp-accent, #ff6b2b); color: #0b0e14;
            border: 2.5px solid #f8fafc; box-shadow: 5px 5px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 16px; font-weight: 900;
            letter-spacing: 0.05em; text-transform: uppercase;
            transform: skewX(-12deg);
            pointer-events: none;
            animation: arcImpactPop 1.8s cubic-bezier(0.16, 0.9, 0.25, 1) forwards;
        }
        .arc41-ex-impact > span { display: inline-block; transform: skewX(12deg); }
        @keyframes arcImpactPop {
            0%   { opacity: 0; transform: skewX(-12deg) translateX(40px) scale(0.88); }
            12%  { opacity: 1; transform: skewX(-12deg) translateX(0) scale(1.04); }
            80%  { opacity: 1; transform: skewX(-12deg) translateX(0) scale(1); }
            100% { opacity: 0; transform: skewX(-12deg) translateY(-10px) scale(0.96); }
        }

        /* Pause Overlay */
        .arc41-pause-ov {
            position: absolute; inset: 0; z-index: 40;
            background: rgba(7, 10, 16, 0.86);
            display: flex; align-items: center; justify-content: center; padding: 18px;
        }
        .arc41-pause-card {
            max-width: 360px; width: 100%;
            background: #0b0e14; border: 3px solid #f8fafc; border-top: 6px solid var(--a-accent);
            box-shadow: 8px 8px 0 #000; padding: 20px; text-align: center;
            display: flex; flex-direction: column; gap: 10px;
        }

        /* =====================================================================
           GAME 1: ĐOÁN GIỌNG (AUDIO WAVEFORM + BIG REPLAY + SKEWED OPTIONS)
           ===================================================================== */
        .arc41-voice-stage {
            position: relative; flex: 1; padding: 54px 20px 72px;
            background-size: cover; background-position: center;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
        }
        .arc41-voice-stage::before {
            content: ""; position: absolute; inset: 0; pointer-events: none;
            background: linear-gradient(180deg, rgba(11,14,20,0.72), rgba(11,14,20,0.9));
        }
        .arc41-voice-stage > * { position: relative; z-index: 2; }
        .arc41-wave-deck {
            width: min(640px, 100%); padding: 18px 20px;
            background: rgba(11, 14, 20, 0.92);
            border: 2.5px solid #f8fafc; border-left: 6px solid #ff6b2b;
            box-shadow: 6px 6px 0 #000;
            display: flex; flex-direction: column; align-items: center; gap: 14px;
        }
        .arc41-waveform {
            height: 58px; width: 100%;
            display: flex; align-items: center; justify-content: center; gap: 5px;
        }
        .arc41-wbar {
            width: 8px; height: 14px; background: #ff6b2b;
            transition: height 0.15s ease;
        }
        .arc41-waveform.playing .arc41-wbar {
            animation: arcWaveBounce 0.65s ease-in-out infinite alternate;
        }
        @keyframes arcWaveBounce {
            0%   { height: 10px; background: #ff6b2b; }
            100% { height: var(--wh, 52px); background: #f8fafc; }
        }
        .arc41-timer-rail {
            width: min(640px, 100%); height: 8px; background: #1e2636; border: 1px solid #f8fafc; overflow: hidden;
        }
        .arc41-timer-fill { height: 100%; background: #ff6b2b; transition: width 0.1s linear; }
        .arc41-timer-fill.warn { background: #facc15; }
        .arc41-timer-fill.low  { background: #ef4444; }
        .arc41-opt-grid {
            width: min(760px, 100%);
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;
        }
        .arc41-opt-grid.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .arc41-opt-btn {
            min-height: 54px; padding: 10px 14px;
            background: #101520; color: #f8fafc;
            border: 2px solid #f8fafc; box-shadow: 5px 5px 0 #000;
            clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
            display: flex; align-items: center; gap: 10px;
            font-family: var(--a-ui); font-size: 14px; font-weight: 800; text-align: left;
            cursor: pointer; touch-action: manipulation;
        }
        .arc41-opt-btn:hover:not(:disabled) { background: #ff6b2b; color: #0b0e14; transform: translate(-2px, -2px); }
        .arc41-opt-btn.correct { background: #16a34a; color: #fff; border-color: #bbf7d0; }
        .arc41-opt-btn.wrong   { background: #dc2626; color: #fff; border-color: #fecaca; }
        .arc41-opt-btn.elim    { opacity: 0.24; text-decoration: line-through; pointer-events: none; }
        .arc41-opt-idx {
            width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center;
            background: #ff6b2b; color: #0b0e14; font-family: var(--a-mono); font-weight: 900; font-size: 12px; flex-shrink: 0;
        }
        .arc41-opt-btn:hover:not(:disabled) .arc41-opt-idx { background: #0b0e14; color: #ff6b2b; }

        /* =====================================================================
           GAME 2: SOI BÓNG VŨ KHÍ (BLUE X-RAY BLUEPRINT + LASER + CONFIRMED STAMP)
           ===================================================================== */
        .arc41-xray-stage {
            position: relative; flex: 1; padding: 52px 18px 70px;
            background: radial-gradient(circle at 50% 32%, #0d2b49 0%, #071629 65%, #040d18 100%);
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
        }
        .arc41-xray-stage::before {
            content: ""; position: absolute; inset: 0; pointer-events: none;
            background-image:
                linear-gradient(to right, rgba(56, 189, 248, 0.14) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(56, 189, 248, 0.14) 1px, transparent 1px);
            background-size: 26px 26px;
        }
        .arc41-xray-frame {
            position: relative; z-index: 2;
            width: min(680px, 100%); height: 250px;
            background: rgba(5, 22, 42, 0.92);
            border: 2.5px solid #38bdf8; box-shadow: 6px 6px 0 #000;
            display: flex; align-items: center; justify-content: center;
            overflow: hidden; padding: 24px;
        }
        /* 4-Edge Calibrated Blueprint Ruler Ticks */
        .arc41-xray-frame::before {
            content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 4;
            background:
                repeating-linear-gradient(90deg, rgba(125,211,252,0.55) 0 1px, transparent 1px 16px) top / 100% 9px no-repeat,
                repeating-linear-gradient(90deg, rgba(125,211,252,0.55) 0 1px, transparent 1px 16px) bottom / 100% 9px no-repeat,
                repeating-linear-gradient(0deg,  rgba(125,211,252,0.55) 0 1px, transparent 1px 16px) left / 9px 100% no-repeat,
                repeating-linear-gradient(0deg,  rgba(125,211,252,0.55) 0 1px, transparent 1px 16px) right / 9px 100% no-repeat;
        }
        .arc41-xray-laser {
            position: absolute; left: 0; right: 0; height: 3px; z-index: 5; pointer-events: none;
            background: #38bdf8; box-shadow: 0 0 14px #38bdf8, 0 0 28px #0ea5e9;
            animation: xrayScan 2.3s ease-in-out infinite alternate;
        }
        @keyframes xrayScan { 0% { top: 10%; } 100% { top: 88%; } }
        .arc41-xray-img {
            max-width: 88%; max-height: 196px; object-fit: contain;
            transition: filter 0.25s ease, transform 0.25s ease;
        }
        .arc41-xray-img.masked {
            filter: brightness(0) drop-shadow(0 0 3px #38bdf8) drop-shadow(0 0 10px rgba(56, 189, 248, 0.55));
        }
        .arc41-xray-img.revealed {
            filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.8));
            transform: none !important;
        }
        .arc41-confirmed-stamp {
            position: absolute; right: 20px; top: 18px; z-index: 8;
            padding: 4px 14px;
            border: 4px solid #ef4444; color: #ef4444; background: rgba(11, 14, 20, 0.86);
            font-family: var(--a-disp); font-weight: 900; font-size: 24px; letter-spacing: 0.1em;
            transform: rotate(-11deg);
            animation: stampSlam 0.22s cubic-bezier(0.2, 0.9, 0.2, 1) both;
        }
        @keyframes stampSlam { 0% { transform: rotate(-11deg) scale(2.1); opacity: 0; } 100% { transform: rotate(-11deg) scale(1); opacity: 1; } }

        /* =====================================================================
           GAME 3: HACK ROBCO (100% CRT FALLOUT — 65% HEX LEFT / 35% LOG RIGHT)
           ===================================================================== */
        .arc41-crt-stage {
            position: relative; flex: 1; padding: 14px 16px 64px;
            background: #041108; color: #22c55e;
            font-family: var(--a-mono);
            display: flex; flex-direction: column; gap: 10px;
        }
        .arc41-crt-stage::before {
            content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 3;
            background: repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 1px, transparent 1px 3px);
        }
        .arc41-crt-shell {
            position: relative; z-index: 2; flex: 1;
            border: 3px solid #22c55e; background: #030d06;
            box-shadow: inset 0 0 36px rgba(34, 197, 94, 0.16), 6px 6px 0 #000;
            padding: 12px 14px;
            display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr); gap: 14px;
        }
        .arc41-crt-hex-wrap {
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3px 14px;
            align-content: start;
            font-size: clamp(10.5px, 1.2vw, 13.5px); line-height: 1.48;
            overflow-x: auto;
        }
        .arc41-crt-row { display: flex; align-items: baseline; gap: 6px; white-space: nowrap; }
        .arc41-crt-addr { color: #16a34a; opacity: 0.85; user-select: none; }
        .arc41-crt-word, .arc41-crt-brk {
            background: transparent; border: none; padding: 0 2px; margin: 0;
            font: inherit; color: #4ade80; font-weight: 800; cursor: pointer;
            touch-action: manipulation;
        }
        .arc41-crt-word:hover:not(:disabled), .arc41-crt-brk:hover:not(:disabled) {
            background: #22c55e; color: #030d06;
        }
        .arc41-crt-word.marked { background: #facc15; color: #030d06; }
        .arc41-crt-brk.int-glow { color: #fde047; text-decoration: underline; }
        .arc41-crt-word:disabled, .arc41-crt-brk:disabled { color: #14532d; cursor: default; }
        .arc41-crt-side {
            border-left: 2px solid rgba(34, 197, 94, 0.45); padding-left: 12px;
            display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
            min-width: 0;
        }
        .arc41-crt-att-blocks { display: inline-flex; gap: 5px; margin-left: 6px; }
        .arc41-crt-att-sq { display: inline-block; width: 12px; height: 14px; background: #22c55e; }
        .arc41-crt-att-sq.lost { background: #14532d; opacity: 0.45; }
        .arc41-crt-logs {
            flex: 1; overflow-y: auto; max-height: 360px;
            display: flex; flex-direction: column; gap: 4px;
            font-size: 12px; line-height: 1.42; color: #86efac;
        }

        /* =====================================================================
           GAME 4: LẬT THẺ CHIBI (bg_dorm + BÀN NỈ XANH THẪM + THẺ MẠ VÀNG 3D)
           ===================================================================== */
        .arc41-mem-stage {
            position: relative; flex: 1; padding: 48px 16px 68px;
            background-size: cover; background-position: center;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
        }
        .arc41-mem-stage::before {
            content: ""; position: absolute; inset: 0; pointer-events: none;
            background: rgba(8, 16, 14, 0.64);
        }
        .arc41-mem-felt {
            position: relative; z-index: 2;
            width: min(740px, 100%); padding: 14px;
            background: radial-gradient(circle at 50% 40%, #154032 0%, #0d2a21 72%, #081c16 100%);
            border: 3px solid #d4af37; box-shadow: 7px 7px 0 #000, inset 0 0 36px rgba(0, 0, 0, 0.55);
        }
        .arc41-mem-grid {
            display: grid; gap: 9px; perspective: 900px;
        }
        .arc41-mem-card {
            position: relative; aspect-ratio: 3 / 3.4; padding: 0; border: none; background: transparent;
            cursor: pointer; touch-action: manipulation; transform-style: preserve-3d;
            transition: transform 0.32s cubic-bezier(0.2, 0.85, 0.3, 1);
        }
        .arc41-mem-card.flipped, .arc41-mem-card.matched { transform: rotateY(180deg); }
        .arc41-mem-face {
            position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden;
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            border: 2px solid #d4af37; box-shadow: 3px 3px 0 rgba(0,0,0,0.65);
        }
        .arc41-mem-back {
            background: linear-gradient(135deg, #1b2434 0%, #0d121c 100%);
            color: #facc15; font-family: var(--a-disp); font-weight: 900; font-size: 16px;
        }
        .arc41-mem-back::after {
            content: ""; position: absolute; inset: 5px; border: 1px solid rgba(212, 175, 55, 0.45);
        }
        .arc41-mem-front {
            transform: rotateY(180deg);
            background: #0f1622; padding: 5px; gap: 3px;
        }
        .arc41-mem-card.matched .arc41-mem-front { border-color: #22c55e; background: #0e241b; }
        .arc41-mem-card.peek .arc41-mem-back { border-color: #f472b6; box-shadow: 0 0 12px #f472b6; }
        .arc41-mem-front img { width: 76%; height: 70%; object-fit: contain; }
        .arc41-mem-front span {
            font-family: var(--a-mono); font-size: 10px; font-weight: 800; color: #f8fafc;
            max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .arc41-mem-bottom {
            position: relative; z-index: 2; width: min(740px, 100%);
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            padding: 6px 12px; background: rgba(11, 14, 20, 0.92);
            border: 1.5px solid #d4af37; font-family: var(--a-mono); font-size: 12px; color: #fef08a;
        }

        /* =====================================================================
           GAME 5: ELMO 2048 (bg_armory + MỐC MỤC TIÊU + KHAY KIM LOẠI 3D + NẢY)
           ===================================================================== */
        .arc41-2048-stage {
            position: relative; flex: 1; padding: 44px 16px 66px;
            background-size: cover; background-position: center;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
        }
        .arc41-2048-stage::before {
            content: ""; position: absolute; inset: 0; pointer-events: none;
            background: rgba(9, 12, 18, 0.72);
        }
        .arc41-2048-stage > * { position: relative; z-index: 2; }
        .arc41-2048-ladder {
            width: min(440px, 100%);
            display: flex; align-items: center; justify-content: space-between; gap: 4px;
            padding: 6px 10px; background: rgba(11, 14, 20, 0.94);
            border: 2px solid #f97316; box-shadow: 4px 4px 0 #000;
            font-family: var(--a-mono); font-size: 11px; font-weight: 800;
        }
        .arc41-2048-step { padding: 2px 6px; color: #64748b; border: 1px solid #334155; }
        .arc41-2048-step.done { background: #f97316; color: #0b0e14; border-color: #f8fafc; }
        .arc41-2048-board {
            width: min(440px, 94vw); aspect-ratio: 1 / 1; padding: 10px;
            background: linear-gradient(145deg, #222938, #111620);
            border: 3px solid #94a3b8;
            box-shadow: 0 8px 0 #070a10, 8px 12px 0 #000, inset 0 2px 10px rgba(0, 0, 0, 0.75);
            display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 8px;
            touch-action: none;
        }
        .arc41-2048-cell {
            background: rgba(11, 14, 20, 0.78); border: 1.5px solid #2b3548;
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            padding: 4px; overflow: hidden; position: relative;
        }
        .arc41-2048-tile {
            width: 100%; height: 100%;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
            border: 2px solid var(--t-bd, #64748b);
            background: var(--t-bg, #1e293b); color: var(--t-fg, #fff);
            box-shadow: 0 4px 0 rgba(0, 0, 0, 0.7);
            padding: 3px;
        }
        .arc41-2048-tile.merged { animation: tilePop 0.24s cubic-bezier(0.2, 1.35, 0.3, 1); }
        @keyframes tilePop { 0% { transform: scale(0.82); } 55% { transform: scale(1.12); } 100% { transform: scale(1); } }
        .arc41-2048-tile img { width: 56%; height: 52%; object-fit: contain; }
        .arc41-2048-tile .t-val { font-family: var(--a-disp); font-weight: 900; font-size: clamp(13px, 3vw, 17px); line-height: 1; }
        .arc41-2048-tile .t-lbl { font-family: var(--a-mono); font-size: 9.5px; opacity: 0.9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
        .arc41-2048-crate {
            width: 100%; height: 100%; background: #261616; border: 2px solid #ef4444;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
            color: #fca5a5; font-family: var(--a-mono); font-size: 10px; font-weight: 900;
        }
        .arc41-2048-crate img { width: 48%; height: 48%; object-fit: contain; }
        .arc41-2048-dpad {
            display: grid; grid-template-columns: repeat(3, 46px); gap: 6px;
        }
        .arc41-dpad-btn {
            height: 42px; background: #141a26; color: #f8fafc; border: 2px solid #f8fafc;
            box-shadow: 3px 3px 0 #000; font-size: 16px; font-weight: 900; cursor: pointer; touch-action: manipulation;
        }
        .arc41-dpad-btn:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #000; }

        /* =====================================================================
           GAME 6: CAFÉ ZUCCHERO RUSH — GÓC NHÌN SAU QUẦY BAR GỖ ÓC CHÓ
           - Nền bg_zucchero sáng ấm (KHÔNG phủ đen mờ 90%)
           - 3 Khách T-Doll bán thân nổi trực tiếp (0 hộp đen, 0 avatar 40px, 0 văn dài)
           - Phiếu giấy kem (#f5ead6) treo trên đầu khách (1 -> 2 -> 3) + thanh kiên nhẫn mảnh
           - Đáy quầy gỗ nâu óc chó (#3b2314) + Khay + 🗑️ Đổ khay + ⚡ EX + 5 đĩa 3D nổi khối
           ===================================================================== */
        .arc41-cafe-stage {
            position: relative; flex: 1;
            background-size: cover; background-position: center 30%;
            display: flex; flex-direction: column; justify-content: space-between;
            min-height: 540px;
        }
        /* Light warm atmospheric vignette only — keeps sunlit Zucchero Cafe bright! */
        .arc41-cafe-stage::before {
            content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
            background: linear-gradient(180deg, rgba(24, 15, 8, 0.24) 0%, rgba(24, 15, 8, 0.04) 48%, rgba(28, 15, 7, 0.36) 100%);
        }
        .arc41-cafe-floor {
            position: relative; z-index: 4; flex: 1;
            padding: 10px 14px 0;
            display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px;
            align-items: end;
        }
        .arc41-cafe-seat {
            position: relative;
            display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
            cursor: pointer; touch-action: manipulation;
            padding-top: 8px;
        }
        .arc41-cafe-arrow {
            font-size: 18px; line-height: 1; color: #facc15;
            text-shadow: 0 2px 0 #000, 0 0 8px rgba(250, 204, 21, 0.9);
            height: 20px; margin-bottom: 2px;
            animation: cafeArrowBob 0.7s ease-in-out infinite alternate;
        }
        @keyframes cafeArrowBob { 0% { transform: translateY(0); } 100% { transform: translateY(5px); } }

        /* Hanging Cream Paper Order Ticket (#f5ead6) */
        .arc41-order-ticket {
            position: relative; z-index: 8;
            width: 100%; max-width: 215px;
            background: #f5ead6; color: #2b1a0e;
            border: 2.5px solid #2b1a0e;
            box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.75);
            padding: 6px 8px 5px;
            display: flex; flex-direction: column; gap: 5px;
            transition: transform 0.12s ease, border-color 0.12s ease;
        }
        .arc41-cafe-seat.active .arc41-order-ticket {
            border: 3px solid #facc15;
            box-shadow: 0 0 0 2px #2b1a0e, 5px 5px 0 rgba(0, 0, 0, 0.85);
            transform: translateY(-3px);
        }
        .arc41-ticket-head {
            display: flex; align-items: center; justify-content: space-between; gap: 4px;
            border-bottom: 1.5px dashed rgba(43, 26, 14, 0.35); padding-bottom: 3px;
            font-family: var(--a-ui); font-size: 11.5px; font-weight: 800; color: #2b1a0e;
        }
        .arc41-ticket-vip {
            padding: 0 5px; background: #b45309; color: #fffbeb;
            font-family: var(--a-mono); font-size: 10px; font-weight: 900;
        }
        .arc41-ticket-items {
            display: flex; align-items: center; justify-content: center; gap: 4px;
        }
        .arc41-ticket-slot {
            width: 38px; height: 38px;
            background: #fffaf0; border: 1.5px solid #8c6b4a;
            display: inline-flex; align-items: center; justify-content: center; position: relative;
        }
        .arc41-ticket-slot.done {
            background: #dcfce7; border-color: #16a34a;
        }
        .arc41-ticket-slot.done::after {
            content: "✓"; position: absolute; right: 1px; bottom: 0;
            font-size: 11px; font-weight: 900; color: #15803d;
        }
        .arc41-ticket-slot img { width: 32px; height: 32px; object-fit: contain; }
        .arc41-ticket-sep { font-family: var(--a-mono); font-weight: 900; font-size: 11px; color: #92400e; }

        /* Thin patience bar directly under Cream Paper Ticket */
        .arc41-pat-rail {
            width: 100%; max-width: 215px; height: 7px; margin-top: 4px;
            background: #23150b; border: 1.5px solid #f5ead6; box-shadow: 2px 2px 0 rgba(0,0,0,0.7);
            overflow: hidden;
        }
        .arc41-pat-fill { height: 100%; background: #22c55e; transition: width 0.1s linear; }
        .arc41-pat-fill.warn   { background: #f59e0b; }
        .arc41-pat-fill.low    { background: #ef4444; }
        .arc41-pat-fill.frozen { background: #38bdf8; }

        /* Half-body T-Doll customer standing cleanly in front of sunlit cafe */
        .arc41-guest-bust {
            position: relative; z-index: 4;
            width: 100%; height: 225px; margin-top: 2px;
            display: flex; align-items: flex-end; justify-content: center;
            overflow: hidden;
        }
        .arc41-guest-bust img {
            width: 100%; height: 100%; max-width: 250px;
            object-fit: cover; object-position: 50% 10%;
            filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.65));
            transition: transform 0.15s ease, filter 0.15s ease;
        }
        .arc41-cafe-seat.active .arc41-guest-bust img {
            transform: scale(1.04);
            filter: drop-shadow(0 0 8px rgba(250, 204, 21, 0.85)) drop-shadow(0 6px 12px rgba(0, 0, 0, 0.72));
        }

        /* Bottom Walnut Wood Counter (#3b2314) — ZERO green instruction bar! */
        .arc41-wood-counter {
            position: relative; z-index: 10;
            background: linear-gradient(180deg, #52321e 0%, #3b2314 18%, #2a170c 100%);
            border-top: 5px solid #7c4d2d;
            box-shadow: 0 -6px 18px rgba(0, 0, 0, 0.55);
            padding: 10px 14px 12px;
            display: flex; flex-direction: column; gap: 10px;
        }
        .arc41-counter-top {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
        }
        .arc41-tray-group {
            display: flex; align-items: center; gap: 8px;
        }
        .arc41-tray-lbl {
            font-family: var(--a-disp); font-weight: 800; font-size: 13px; color: #f5ead6;
            letter-spacing: 0.05em; text-transform: uppercase;
        }
        .arc41-tray-slots { display: flex; gap: 6px; }
        .arc41-tray-slot {
            width: 46px; height: 46px;
            background: #231309; border: 2px solid #9a6642;
            box-shadow: inset 0 3px 6px rgba(0, 0, 0, 0.7);
            display: inline-flex; align-items: center; justify-content: center;
        }
        .arc41-tray-slot img { width: 38px; height: 38px; object-fit: contain; }
        .arc41-tray-slot.empty::after { content: "—"; color: #7c5236; font-family: var(--a-mono); font-weight: 900; }
        .arc41-counter-flash {
            font-family: var(--a-mono); font-size: 12px; font-weight: 800;
            padding: 4px 10px; background: rgba(24, 13, 6, 0.82); color: #fde68a;
            border: 1.5px solid #b45309;
        }
        .arc41-counter-flash.err { color: #fecaca; border-color: #ef4444; background: rgba(127, 29, 29, 0.82); }
        .arc41-counter-btns { display: flex; align-items: center; gap: 8px; }
        .arc41-wood-btn {
            min-height: 42px; padding: 6px 12px;
            background: #231309; color: #f5ead6;
            border: 2px solid #b4784d; box-shadow: 0 4px 0 #140a04;
            font-family: var(--a-ui); font-size: 12.5px; font-weight: 800;
            cursor: pointer; touch-action: manipulation;
        }
        .arc41-wood-btn:active { transform: translateY(3px); box-shadow: 0 1px 0 #140a04; }
        .arc41-wood-btn.ex-btn {
            background: #ff6b2b; color: #0b0e14; border-color: #f8fafc;
            font-family: var(--a-disp); font-style: italic; font-size: 14px; font-weight: 900;
        }
        .arc41-wood-btn.ex-btn:disabled { background: #2c1e16; color: #7c6659; border-color: #523b2d; cursor: not-allowed; }

        /* 5 Raised 3D Tactile Dish Buttons */
        .arc41-dish-bar {
            display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px;
        }
        .arc41-dish-btn {
            min-height: 70px; padding: 6px 4px;
            background: linear-gradient(180deg, #fffaf0 0%, #ead8bc 100%);
            color: #2b1a0e;
            border: 2.5px solid #2b1a0e;
            box-shadow: 0 6px 0 #1a0e06, 0 8px 12px rgba(0, 0, 0, 0.45);
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
            cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            transition: transform 0.06s ease, box-shadow 0.06s ease;
        }
        .arc41-dish-btn:hover { background: linear-gradient(180deg, #ffffff 0%, #f5e6cc 100%); }
        .arc41-dish-btn:active {
            transform: translateY(5px);
            box-shadow: 0 1px 0 #1a0e06;
        }
        .arc41-dish-btn img { width: 42px; height: 42px; object-fit: contain; pointer-events: none; }
        .arc41-dish-btn span {
            font-family: var(--a-ui); font-size: 11.5px; font-weight: 800; line-height: 1.1;
            text-align: center;
        }

        /* =====================================================================
           MINIMALIST PERSONA 5 EX SKILL CUT-IN
           - Nhịp 1 (0.45s): 2-frame flash + shake + khe xé cọ rách 28% (-7deg) cận mắt (0 tem chữ)
           - Nhịp 2 (1.10s): Toàn thân không cắt đầu (object-fit contain, top center, height 112%, top 3%)
             + CHỈ GIỮ DUY NHẤT TÊN CHIÊU EX TIẾNG VIỆT CỠ ĐẠI (line-height: 1.16, 0 phụ đề EN, 0 nhãn trên)
           ===================================================================== */
        .arc41-cutin-ov {
            position: fixed; inset: 0; z-index: 99990;
            background: #0b0e14; overflow: hidden;
            --ex-accent: #ff6b2b;
            user-select: none;
        }
        .arc41-cutin-ov.is-shaking { animation: arcCiShake 0.45s steps(1) both; }
        @keyframes arcCiShake {
            0%   { transform: translate(0, 0); }
            10%  { transform: translate(-10px, 6px); }
            22%  { transform: translate(11px, -6px); }
            36%  { transform: translate(-8px, -7px); }
            50%  { transform: translate(8px, 5px); }
            68%  { transform: translate(-4px, 3px); }
            100% { transform: translate(0, 0); }
        }
        .arc41-ci-flash {
            position: absolute; inset: 0; z-index: 50; background: #ffffff; opacity: 0; pointer-events: none;
        }
        .arc41-ci-flash.fire-2f  { animation: arcCiFlash2f 0.09s steps(1) both; }
        .arc41-ci-flash.fire-cut { animation: arcCiFlashCut 0.07s steps(1) both; }
        @keyframes arcCiFlash2f  { 0% { opacity: 1; } 42% { opacity: 0; } 60% { opacity: 1; } 95%,100% { opacity: 0; } }
        @keyframes arcCiFlashCut { 0% { opacity: 1; } 75%,100% { opacity: 0; } }

        /* Beat 1: Sleek 28% asymmetric torn-brush eye slit */
        .arc41-ci-b1 {
            position: absolute; inset: 0; z-index: 10;
            display: none; align-items: center; justify-content: center;
            background: #0b0e14;
        }
        .arc41-ci-b1.show { display: flex; }
        .arc41-ci-tear-rig {
            position: relative; flex-shrink: 0;
            width: 118%; min-width: 118%;
            height: 28vh; min-height: 118px; max-height: 220px;
            transform: rotate(-7deg);
            animation: arcCiTearSlam 0.45s cubic-bezier(0.12, 0.92, 0.2, 1) both;
        }
        @keyframes arcCiTearSlam {
            0%   { transform: rotate(-7deg) translateX(-95%) scaleY(0.18); }
            26%  { transform: rotate(-7deg) translateX(2%) scaleY(1.06); }
            100% { transform: rotate(-7deg) translateX(1%) scaleY(1); }
        }
        .arc41-ci-tear-shadow {
            position: absolute; inset: -8px -2px; background: #000;
            clip-path: url(#elmoP5BrushTear); transform: translate(7px, 9px);
        }
        .arc41-ci-tear-rim {
            position: absolute; inset: -6px -1px; background: #f8fafc;
            clip-path: url(#elmoP5BrushTear);
        }
        .arc41-ci-tear-core {
            position: absolute; inset: 0; background: var(--ex-accent);
            clip-path: url(#elmoP5BrushTear); overflow: hidden;
            display: flex; align-items: center; justify-content: center;
        }
        .arc41-ci-tear-lines {
            position: absolute; inset: 0; opacity: 0.52;
            background-image:
                radial-gradient(circle, #0b0e14 1.5px, transparent 1.7px),
                repeating-linear-gradient(0deg, transparent 0 7px, rgba(11,14,20,0.34) 7px 10px);
            background-size: 10px 10px, 100% 22px;
        }
        .arc41-ci-eye-img {
            position: relative; z-index: 4;
            width: min(560px, 92vw); height: 100%;
            object-fit: cover; object-position: 50% 15%;
            transform-origin: 50% 15%;
            filter: drop-shadow(5px 5px 0 #0b0e14) contrast(1.12) saturate(1.1);
            animation: arcCiEyePan 0.45s cubic-bezier(0.16, 0.9, 0.25, 1) both;
        }
        @keyframes arcCiEyePan {
            0%   { transform: translate(-14%, 34%) scale(3.05); }
            30%  { transform: translate(0%, 34%) scale(2.8); }
            100% { transform: translate(4%, 34%) scale(2.8); }
        }

        /* Beat 2: Full-Body Head-to-Thigh (0 head clip!) + ONLY Giant Vietnamese EX Skill Name */
        .arc41-ci-b2 {
            position: absolute; inset: 0; z-index: 15;
            display: none; background: var(--ex-accent); overflow: hidden;
        }
        .arc41-ci-b2.show { display: block; }
        .arc41-ci-b2-black {
            position: absolute; inset: 0; background: #0b0e14;
            clip-path: polygon(0 0, 62% 0, 40% 100%, 0 100%);
            animation: arcCiWedge 1.1s cubic-bezier(0.14, 0.92, 0.2, 1) both;
        }
        .arc41-ci-b2-slash {
            position: absolute; inset: 0; background: #f8fafc;
            clip-path: polygon(60.5% 0, 63.5% 0, 41.5% 100%, 38.5% 100%);
            animation: arcCiWedge 1.1s cubic-bezier(0.14, 0.92, 0.2, 1) both;
        }
        @keyframes arcCiWedge { 0% { transform: translateX(-34%); } 18% { transform: translateX(0); } 100% { transform: translateX(2.5%); } }
        .arc41-ci-b2-lines {
            position: absolute; inset: -20%; pointer-events: none; opacity: 0.22;
            background: repeating-linear-gradient(-22deg, transparent 0 18px, #f8fafc 18px 20px, transparent 20px 46px, #0b0e14 46px 52px);
        }
        .arc41-ci-doll-rig {
            position: absolute; top: 3%; right: 2%; height: 112%; aspect-ratio: 1 / 1;
            z-index: 18; pointer-events: none; transform-origin: top center;
            animation: arcCiDollSlide 1.1s cubic-bezier(0.12, 0.94, 0.22, 1) both;
        }
        @keyframes arcCiDollSlide {
            0%   { transform: translate(120px, 24px) scale(1.06); opacity: 0.35; }
            18%  { transform: translate(0, 0) scale(1); opacity: 1; }
            100% { transform: translate(-28px, 0) scale(1.04); opacity: 0.98; }
        }
        .arc41-ci-doll-rig img {
            position: absolute; inset: 0; width: 100%; height: 100%;
            object-fit: contain; object-position: top center;
        }
        .arc41-ci-doll-rig img.ci-shadow { transform: translate(12px, 9px); filter: brightness(0); opacity: 0.9; }
        .arc41-ci-doll-rig img.ci-white  { transform: translate(-5px, -3px); filter: brightness(0) invert(1); opacity: 0.92; }
        .arc41-ci-doll-rig img.ci-main   { position: relative; filter: drop-shadow(6px 6px 0 #0b0e14) contrast(1.06); }

        /* ONLY Giant Tilted Vietnamese EX Title — NO top ribbon, NO English subtitle! */
        .arc41-ci-typo {
            position: absolute; left: clamp(20px, 4vw, 56px); bottom: clamp(32px, 8vh, 88px);
            z-index: 24; max-width: 62%; transform-origin: left bottom; pointer-events: none;
            animation: arcCiTypoSlam 1.1s cubic-bezier(0.12, 0.94, 0.18, 1) both;
        }
        @keyframes arcCiTypoSlam {
            0%   { transform: rotate(-6deg) skewX(-10deg) translateX(-105%) scale(1.15); opacity: 0; }
            18%  { transform: rotate(-6deg) skewX(-10deg) translateX(0) scale(1); opacity: 1; }
            100% { transform: rotate(-6deg) skewX(-10deg) translateX(20px) scale(1.01); opacity: 1; }
        }
        .arc41-ci-title {
            margin: 0; padding: 0;
            font-family: var(--a-disp); font-style: italic; font-weight: 900;
            font-size: clamp(32px, 6.2vw, 68px); line-height: 1.16;
            letter-spacing: 0.01em; text-transform: uppercase; color: #f8fafc;
            text-shadow: -3px -3px 0 #0b0e14, 3px -3px 0 #0b0e14, -3px 3px 0 #0b0e14, 3px 3px 0 #0b0e14, 8px 8px 0 #0b0e14;
        }
        .arc41-ci-title .ci-pop {
            display: inline-block; background: var(--ex-accent); color: #0b0e14;
            padding: 2px 12px 1px; margin-right: 8px; box-shadow: 7px 7px 0 #0b0e14; text-shadow: none;
        }
        .arc41-ci-shutter {
            position: absolute; inset: 0; z-index: 48; background: #0b0e14;
            clip-path: polygon(100% 0, 100% 0, 100% 100%, 100% 100%); pointer-events: none;
        }
        .arc41-ci-shutter.closing { animation: arcCiClose 0.18s cubic-bezier(0.5, 0, 0.2, 1) both; }
        @keyframes arcCiClose {
            0%   { clip-path: polygon(115% 0, 140% 0, 120% 100%, 95% 100%); }
            100% { clip-path: polygon(-20% 0, 120% 0, 120% 100%, -20% 100%); }
        }

        /* =====================================================================
           SUMMARY / RESULT CARD (FULL STAGE CENTERED)
           ===================================================================== */
        .arc41-res-wrap {
            flex: 1; display: flex; align-items: center; justify-content: center; padding: 24px 16px;
            background: rgba(11, 14, 20, 0.92);
        }
        .arc41-res-card {
            max-width: 520px; width: 100%; padding: 22px;
            background: #0b0e14; border: 3px solid #f8fafc; border-top: 6px solid var(--a-accent);
            box-shadow: 8px 8px 0 #000; text-align: center;
            display: flex; flex-direction: column; align-items: center; gap: 12px;
        }
        .arc41-res-rank {
            font-family: var(--a-disp); font-style: italic; font-size: 48px; font-weight: 900;
            color: var(--a-accent); line-height: 1; text-shadow: 5px 5px 0 #000;
        }
        .arc41-res-grid {
            width: 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;
        }
        .arc41-res-kv {
            padding: 8px; background: #141a26; border: 1.5px solid rgba(248, 250, 252, 0.24);
            font-family: var(--a-mono); font-size: 11px; color: #94a3b8;
        }
        .arc41-res-kv strong { display: block; font-size: 15px; color: #f8fafc; margin-top: 2px; }

        /* =====================================================================
           RESPONSIVE MOBILE (390px iPhone) & REDUCED MOTION
           ===================================================================== */
        @media (max-width: 860px) {
            .arc41-hub { grid-template-columns: 1fr; }
            .arc41-hub-wedge { background: linear-gradient(180deg, rgba(11,14,20,0.92) 0%, rgba(11,14,20,0.82) 100%); }
            .arc41-hub-accent-stripe { display: none; }
            .arc41-hub-doll-art { opacity: 0.24; right: -30px; height: 70%; }
            .arc41-hub-brief { max-width: 100%; }
            .arc41-crt-shell { grid-template-columns: 1fr; }
            .arc41-crt-side { border-left: none; border-top: 2px solid rgba(34, 197, 94, 0.45); padding-left: 0; padding-top: 10px; }
        }
        @media (max-width: 560px) {
            .arc41-ctrlbar { padding: 6px 8px; }
            .arc41-bgm-now { display: none; }
            .arc41-hub-left, .arc41-hub-right { padding: 12px; }
            .arc41-ch-strip { grid-template-columns: repeat(3, minmax(0, 1fr)); }
            .arc41-game-title { font-size: 14.5px; }
            .arc41-opt-grid, .arc41-opt-grid.cols-3 { grid-template-columns: 1fr; }
            .arc41-vn { min-height: 490px; height: 76vh; }
            .arc41-vn-actors { inset: 46px 0 156px 0; }
            .arc41-vn-actor { max-width: 68%; }
            .arc41-vn-actor.pos-left { left: -4%; }
            .arc41-vn-actor.pos-right { right: -4%; }
            .arc41-vn-dialog-wrap { margin: 0 8px 8px; padding: 12px 12px 10px; }
            .arc41-vn-text { font-size: 14px; }
            .arc41-cafe-floor { gap: 6px; padding: 8px 6px 0; }
            .arc41-order-ticket { padding: 4px 5px; }
            .arc41-ticket-slot { width: 28px; height: 28px; }
            .arc41-ticket-slot img { width: 24px; height: 24px; }
            .arc41-guest-bust { height: 156px; }
            .arc41-wood-counter { padding: 8px 8px 10px; }
            .arc41-dish-bar { gap: 6px; }
            .arc41-dish-btn { min-height: 62px; padding: 5px 2px; }
            .arc41-dish-btn img { width: 34px; height: 34px; }
            .arc41-dish-btn span { font-size: 10px; }
            .arc41-crt-hex-wrap { font-size: 10.5px; gap: 2px 8px; }
            .arc41-ci-doll-rig { right: -44px; height: 100%; top: 5%; }
            .arc41-ci-typo { left: 14px; bottom: 24px; max-width: 88%; }
            .arc41-ci-title { font-size: 32px; }
            .arc41-ex-fab { right: 10px; bottom: 10px; padding: 7px 13px; font-size: 14px; }
        }
        @media (prefers-reduced-motion: reduce) {
            .arc41-root *, .arc41-cutin-ov * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
        `;
        document.head.appendChild(st);
    }

    function ensureSvgClipDefs() {
        if (document.getElementById("elmoP5SvgDefs")) return;
        const wrap = document.createElement("div");
        wrap.id = "elmoP5SvgDefs";
        wrap.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
        wrap.setAttribute("aria-hidden", "true");
        wrap.innerHTML = `<svg width="0" height="0"><defs><clipPath id="elmoP5BrushTear" clipPathUnits="objectBoundingBox"><polygon points="0.00,0.30 0.06,0.14 0.11,0.22 0.19,0.05 0.25,0.15 0.31,0.01 0.44,0.11 0.52,0.03 0.59,0.14 0.67,0.00 0.74,0.13 0.85,0.04 0.92,0.16 0.97,0.07 1.00,0.19 1.00,0.72 0.93,0.91 0.87,0.79 0.78,0.97 0.68,0.85 0.56,1.00 0.49,0.84 0.38,0.96 0.29,0.82 0.18,0.95 0.12,0.80 0.04,0.91 0.00,0.83"/></clipPath></defs></svg>`;
        document.body.appendChild(wrap);
    }



    // =========================================================================
    // HELPERS & ASSET RESOLVERS
    // =========================================================================
    function ico(key, cls = "ui-icon-img sm") {
        const src = ARC_ICONS[key] || ARC_ICONS.tab_command_hub;
        return `<img class="${cls}" src="${src}" alt="" decoding="async" loading="lazy">`;
    }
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
            const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
        }
        return a;
    }
    function pickOne(arr) {
        if (!arr || !arr.length) return null;
        return arr[Math.floor(Math.random() * arr.length)];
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
    function isTgmOn() {
        if (typeof window.__elmoIsTgmEnabled === "function") return Boolean(window.__elmoIsTgmEnabled());
        try {
            return document.body.classList.contains("elmo-tgm-on") || localStorage.getItem("elmo_ln_tgm_v1") === "1";
        } catch (_) {
            return false;
        }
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
    function pickLocalChibi(d, preferAnim = false) {
        if (!d) return "assets/chibis/gfl2_groza.webp";
        if (preferAnim && isChibiAnimEnabled() && isLocalAsset(d.chibi_anim_idle)) return d.chibi_anim_idle;
        const cands = [d.chibi_gfl2_static, d.chibi_gfl1_static, d.chibi_url, d.portrait_url, d.full_image_url];
        for (let i = 0; i < cands.length; i += 1) {
            if (isLocalAsset(cands[i])) return cands[i];
        }
        return d.chibi_url || d.portrait_url || "assets/chibis/gfl2_groza.webp";
    }
    function getDollFullImage(dollId) {
        const ex = AUDIENCE_EX_DATA[dollId];
        if (ex && ex.full) return ex.full;
        const cm = CAMPAIGN_DOLL_MAP[dollId];
        if (cm && cm.full) return cm.full;
        const d = DOLL_BY_ID[dollId];
        if (d) {
            if (isLocalAsset(d.full_image_url)) return d.full_image_url;
            if (d.full_image_url) return d.full_image_url;
            return pickLocalChibi(d, false);
        }
        return "assets/tdolls/gfl2_groza_full.webp";
    }
    function getDollVoiceUrl(d, preferLocal = true) {
        if (!d) return "";
        const ex = d.id ? AUDIENCE_EX_DATA[d.id] : null;
        const cands = [d.voice_url, d.greeting_voice_url, ex && ex.voice, ex && ex.fbVoice];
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
    function getDollGameTag(d) {
        if (!d) return "GFL2";
        const gv = String(d.game_version || "").trim();
        if (gv) return gv;
        const u = String(d.universe || "").trim().toLowerCase();
        if (u === "gfl2") return "GFL2";
        if (u === "gfl1") return "GFL1";
        if (u === "nikke") return "NIKKE";
        if (d.faction && String(d.faction).trim()) return String(d.faction).trim();
        return d.elmo ? "Elmo" : "GFL";
    }
    function getUniverseDisplayLabel(u) {
        const raw = String(u || "").trim().toLowerCase();
        if (!raw || raw === "default") return "Đời thực / Khác";
        const mapped = UNIVERSE_LABELS[raw] || UNIVERSE_LABELS[u];
        if (mapped && String(mapped).trim()) return String(mapped).trim();
        return String(u).toUpperCase();
    }
    function resolveAudienceEx(member, group) {
        const mk = (member && member.aliasNemesis) ? "doll_nemesis" : (member ? member.id : "");
        const ex = AUDIENCE_EX_DATA[mk] || null;
        const gid = (group && group.id) || "hacker";
        const d = (member && DOLL_BY_ID[member.id]) || null;
        const fullImg = (ex && ex.full) || (d && d.full_image_url) || "assets/tdolls/gfl2_groza_full.webp";
        return {
            manifestKey: mk,
            skillEn: (ex && ex.en) || "Tactical Assist",
            skillVi: (ex && ex.vi) || "Chi Viện Chiến Thuật",
            fullImg,
            skillVoice: (ex && ex.voice) || "",
            fallbackVoice: (ex && ex.fbVoice) || "",
            sfx: (ex && ex.sfx) || GROUP_SKILL_SFX[gid] || "",
        };
    }
    function resolveCharacterMeta(spec) {
        if (!spec) return { name: "Elmo", chibi: "assets/chibis/gfl2_groza.webp", full: "assets/tdolls/gfl2_groza_full.webp", voiceUrl: "" };
        if (spec.id === "speaker:persica") {
            const sp = SPEAKERS["persica"] || {};
            const chibi = (isChibiAnimEnabled() && isLocalAsset(sp.chibi_anim_idle))
                ? sp.chibi_anim_idle
                : (isLocalAsset(sp.avatar_url) ? sp.avatar_url : "assets/chibis/speaker_persica.webp");
            return { name: spec.name || "Persica", chibi, full: "assets/tdolls/speaker_persica_full.webp", voiceUrl: "" };
        }
        const d = DOLL_BY_ID[spec.id] || null;
        const chibi = d ? pickLocalChibi(d, true) : "assets/chibis/gfl2_groza.webp";
        const full = getDollFullImage(spec.id);
        const voiceUrl = d ? getDollVoiceUrl(d, true) : "";
        return { name: spec.name || (d && d.name) || spec.id, chibi, full, voiceUrl };
    }

    const ElmoAudienceEngine = {
        GROUPS: AUDIENCE_GROUPS,
        pickReferee(tier = "normal") {
            const pool = REFEREE_POOLS[tier] || REFEREE_POOLS.normal;
            const spec = pickOne(pool) || REFEREE_POOLS.normal[0];
            const vis = resolveCharacterMeta(spec);
            return { tier, spec, name: vis.name, chibi: vis.chibi, mood: "start", line: spec.start };
        },
        setRefereeMood(ref, mood) {
            if (!ref || !ref.spec) return;
            ref.mood = mood;
            ref.line = ref.spec[mood] || ref.spec.start;
        },
        summonAudience(preferredGroupId = "", usedMemberIds = null, skipAudio = false) {
            const usedSet = usedMemberIds instanceof Set ? usedMemberIds : new Set();
            let grp = preferredGroupId ? AUDIENCE_GROUPS.find((g) => g.id === preferredGroupId) : null;
            if (!grp) {
                const avail = AUDIENCE_GROUPS.filter((g) => g.members.some((m) => !usedSet.has(m.id)));
                grp = pickOne(avail.length ? avail : AUDIENCE_GROUPS);
            }
            const mAvail = grp.members.filter((m) => !usedSet.has(m.id));
            const member = pickOne(mAvail.length ? mAvail : grp.members);
            if (usedMemberIds instanceof Set) usedMemberIds.add(member.id);
            const vis = resolveCharacterMeta(member);
            const ex = resolveAudienceEx(member, grp);
            if (!skipAudio && isSfxEnabled()) {
                playSkillCutInAudio(ex, vis.voiceUrl);
            }
            return { group: grp, member, name: vis.name, chibi: vis.chibi, voiceUrl: vis.voiceUrl, ex, line: member.line };
        },
        totalAudienceCount() {
            return AUDIENCE_GROUPS.reduce((sum, g) => sum + g.members.length, 0);
        },
    };
    window.__elmoAudienceEngine = ElmoAudienceEngine;

    // =========================================================================
    // KÊNH NHẠC NỀN 6 TRACK ĐỘC LẬP + AUDIO DUCKING (BẢO TOÀN 100% V4.0b)
    // =========================================================================
    const ARC_BGM_EN_KEY = "elmo_arcade_bgm_v1";
    const ARC_BGM_VOL_KEY = "elmo_arcade_bgm_vol_v1";
    let arcadeBgmEnabled = true;
    let arcadeBgmVolume = 0.32;
    try {
        const sEn = localStorage.getItem(ARC_BGM_EN_KEY);
        if (sEn !== null) arcadeBgmEnabled = sEn === "1";
        const sVol = localStorage.getItem(ARC_BGM_VOL_KEY);
        if (sVol !== null && Number.isFinite(Number(sVol))) {
            arcadeBgmVolume = Math.max(0, Math.min(1, Number(sVol)));
        }
    } catch (_) {}

    const arcadeBgmAudio = new Audio();
    arcadeBgmAudio.loop = true;
    arcadeBgmAudio.preload = "none";
    let arcadeBgmTrackKey = "";
    let arcadeBgmDuckLevel = 1.0;
    let arcadeBgmIosDuckPaused = false;
    let arcadeBgmFadeTimer = null;
    let arcadeBgmPendingGesture = false;
    let arcadeActive = false;

    const isCoarseTouch = () => {
        try {
            return Boolean(
                (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
                /iPad|iPhone|iPod/i.test(navigator.userAgent || "")
            );
        } catch (_) { return false; }
    };

    function fadeArcadeBgmTo(targetVol, ms = 180) {
        if (arcadeBgmFadeTimer) { clearInterval(arcadeBgmFadeTimer); arcadeBgmFadeTimer = null; }
        const clampT = Math.max(0, Math.min(1, Number(targetVol) || 0));
        if (isCoarseTouch() || ms <= 20) {
            try { arcadeBgmAudio.volume = clampT; } catch (_) {}
            return;
        }
        const startV = Number.isFinite(arcadeBgmAudio.volume) ? arcadeBgmAudio.volume : clampT;
        if (Math.abs(startV - clampT) < 0.008) {
            try { arcadeBgmAudio.volume = clampT; } catch (_) {}
            return;
        }
        const steps = Math.max(4, Math.round(ms / 25));
        let step = 0;
        arcadeBgmFadeTimer = setInterval(() => {
            step += 1;
            const v = startV + (clampT - startV) * (step / steps);
            try { arcadeBgmAudio.volume = Math.max(0, Math.min(1, v)); } catch (_) {}
            if (step >= steps) { clearInterval(arcadeBgmFadeTimer); arcadeBgmFadeTimer = null; }
        }, 25);
    }

    function stopAndReleaseArcadeBgm(resumeGlobal = true) {
        if (arcadeBgmFadeTimer) { clearInterval(arcadeBgmFadeTimer); arcadeBgmFadeTimer = null; }
        arcadeBgmPendingGesture = false;
        arcadeBgmIosDuckPaused = false;
        arcadeBgmDuckLevel = 1.0;
        arcadeBgmTrackKey = "";
        try {
            arcadeBgmAudio.pause();
            arcadeBgmAudio.removeAttribute("src");
            arcadeBgmAudio.load();
        } catch (_) {}
        if (resumeGlobal && window.__elmoGlobalBgmBridge && typeof window.__elmoGlobalBgmBridge.resumeFromArcade === "function") {
            window.__elmoGlobalBgmBridge.resumeFromArcade();
        }
        syncCtrlBarUi();
    }

    function syncArcadeBgmPlayback() {
        syncCtrlBarUi();
        if (!arcadeActive || !arcadeBgmEnabled || arcadeBgmVolume <= 0) {
            stopAndReleaseArcadeBgm(true);
            return;
        }
        if (window.__elmoGlobalBgmBridge && typeof window.__elmoGlobalBgmBridge.suspendForArcade === "function") {
            window.__elmoGlobalBgmBridge.suspendForArcade();
        }
        const tKey = MODE_BGM_MAP[activeMode] || "bgm_quiz";
        const tr = ARC_BGM_TRACKS[tKey];
        if (!tr) return;
        if (arcadeBgmTrackKey !== tKey) {
            arcadeBgmTrackKey = tKey;
            arcadeBgmIosDuckPaused = false;
            try {
                arcadeBgmAudio.pause();
                arcadeBgmAudio.src = tr.path;
                arcadeBgmAudio.currentTime = 0;
            } catch (_) {}
        }
        if (arcadeBgmIosDuckPaused) return;
        try { arcadeBgmAudio.volume = arcadeBgmVolume * arcadeBgmDuckLevel; } catch (_) {}
        if (arcadeBgmAudio.paused) {
            const p = arcadeBgmAudio.play();
            if (p && typeof p.catch === "function") p.catch(() => { arcadeBgmPendingGesture = true; });
            else arcadeBgmPendingGesture = false;
        }
    }

    window.__elmoDuckArcadeBgm = function (mode) {
        if (!arcadeActive || !arcadeBgmEnabled || !arcadeBgmTrackKey) return;
        const ducking = Boolean(mode);
        if (isCoarseTouch()) {
            if (ducking) {
                if (!arcadeBgmAudio.paused) {
                    arcadeBgmIosDuckPaused = true;
                    try { arcadeBgmAudio.pause(); } catch (_) {}
                }
            } else if (arcadeBgmIosDuckPaused) {
                arcadeBgmIosDuckPaused = false;
                if (arcadeActive && arcadeBgmEnabled) {
                    const p = arcadeBgmAudio.play();
                    if (p && typeof p.catch === "function") p.catch(() => {});
                }
            }
            return;
        }
        const nextLevel = mode === "video" ? 0.0 : (ducking ? 0.12 : 1.0);
        if (arcadeBgmDuckLevel === nextLevel) return;
        arcadeBgmDuckLevel = nextLevel;
        fadeArcadeBgmTo(arcadeBgmVolume * arcadeBgmDuckLevel, ducking ? 120 : 420);
    };

    function unlockArcadeBgmOnGesture() {
        if (!arcadeActive || !arcadeBgmEnabled || arcadeBgmVolume <= 0 || arcadeBgmIosDuckPaused) return;
        if (arcadeBgmPendingGesture || (arcadeBgmTrackKey && arcadeBgmAudio.paused)) {
            arcadeBgmPendingGesture = false;
            syncArcadeBgmPlayback();
        }
    }

    // =========================================================================
    // PERSONA 5 MINIMALIST EX SKILL CUT-IN (0 CẮT ĐẦU, CHỈ GIỮ TÊN CHIÊU VN)
    // =========================================================================
    const ARC_CUTIN_KEY = "elmo_arcade_cutin_v1";
    let arcadeCutInEnabled = true;
    try {
        const sCi = localStorage.getItem(ARC_CUTIN_KEY);
        if (sCi !== null) arcadeCutInEnabled = sCi !== "0";
    } catch (_) {}

    let cutInActive = false;
    let cutInTimers = [];
    let cutInDuckTimer = null;
    let cutInDoneCb = null;
    let exImpactTimer = null;

    function playSkillCutInAudio(ex, fallbackVisVoice) {
        if (!isSfxEnabled()) return;
        if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
        if (cutInDuckTimer) { clearTimeout(cutInDuckTimer); cutInDuckTimer = null; }
        const voiceUrl = (ex && ex.skillVoice) || (ex && ex.fallbackVoice) || fallbackVisVoice || "";
        const sfxUrl = (ex && ex.sfx) || "";

        if (voiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
            window.__elmoPlayTdollVoice(voiceUrl, null, null);
        } else if (sfxUrl && typeof window.__elmoDuckArcadeBgm === "function") {
            window.__elmoDuckArcadeBgm(true);
            cutInDuckTimer = setTimeout(() => {
                cutInDuckTimer = null;
                if (typeof window.__elmoDuckArcadeBgm === "function") window.__elmoDuckArcadeBgm(false);
            }, 1650);
        }

        if (sfxUrl) {
            if (typeof window.__elmoPlayPooledSfx === "function") {
                window.__elmoPlayPooledSfx(sfxUrl, 0.85);
            } else {
                try {
                    const a = new Audio(sfxUrl);
                    const cfg = typeof window.__elmoGetAudioConfig === "function" ? window.__elmoGetAudioConfig() : { volume: 0.5 };
                    a.volume = Math.max(0.1, Math.min(1, Number(cfg.volume || 0.5) * 0.85));
                    const p = a.play();
                    if (p && typeof p.catch === "function") p.catch(() => {});
                } catch (_) {}
            }
        } else if (!voiceUrl) {
            playMiniTone(true);
        }
    }

    function showExImpactPill(shortTag, accent = "#ff6b2b") {
        const host = document.getElementById("arcStageBody");
        if (!host || !shortTag) return;
        const old = host.querySelector(".arc41-ex-impact");
        if (old && old.parentNode) old.parentNode.removeChild(old);
        if (exImpactTimer) { clearTimeout(exImpactTimer); exImpactTimer = null; }
        const el = document.createElement("div");
        el.className = "arc41-ex-impact";
        el.style.setProperty("--imp-accent", accent);
        el.innerHTML = `<span>${esc(shortTag)}</span>`;
        host.appendChild(el);
        exImpactTimer = setTimeout(() => {
            exImpactTimer = null;
            if (el && el.parentNode) el.parentNode.removeChild(el);
        }, 1820);
    }

    function formatGiantVietnameseSkill(skillVi) {
        const clean = String(skillVi || "CHI VIỆN EX").trim().replace(/!+$/, "") + "!";
        const words = clean.split(/\s+/);
        if (words.length <= 2) {
            return `<span class="ci-pop">${esc(words[0])}</span>${esc(words.slice(1).join(" "))}`;
        }
        const splitAt = Math.ceil(words.length / 2);
        const l1 = `<span class="ci-pop">${esc(words[0])}</span>${esc(words.slice(1, splitAt).join(" "))}`;
        const l2 = esc(words.slice(splitAt).join(" "));
        return `${l1}<br>${l2}`;
    }

    function closeCutInOverlay(runCallback = true) {
        cutInTimers.forEach((t) => clearTimeout(t));
        cutInTimers = [];
        const ov = document.getElementById("arcCutInOverlay");
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
        const cb = cutInDoneCb;
        cutInDoneCb = null;
        cutInActive = false;
        if (!arcadePaused) resumeActiveQuestionClock();
        if (runCallback && typeof cb === "function") cb();
    }

    function showSkillCutIn(help, onDone) {
        if (!help) {
            if (typeof onDone === "function") onDone();
            return;
        }
        const ex = help.ex || resolveAudienceEx(help.member, help.group);
        const accent = (help.group && help.group.color) || "#ff6b2b";
        const impactTag = help.shortTag || "⚡ EX KÍCH HOẠT";
        playSkillCutInAudio(ex, help.voiceUrl);
        if (!arcadeCutInEnabled) {
            if (typeof onDone === "function") onDone();
            showExImpactPill(impactTag, accent);
            return;
        }
        ensureSvgClipDefs();
        closeCutInOverlay(false);
        pauseActiveQuestionClock();
        cutInActive = true;
        cutInDoneCb = () => {
            if (typeof onDone === "function") onDone();
            showExImpactPill(impactTag, accent);
        };

        const spriteSrc = ex.fullImg || help.chibi || "assets/tdolls/gfl2_groza_full.webp";
        const ov = document.createElement("div");
        ov.id = "arcCutInOverlay";
        ov.className = "arc41-cutin-ov is-shaking";
        ov.style.setProperty("--ex-accent", accent);
        ov.setAttribute("role", "dialog");
        ov.setAttribute("aria-label", `EX Skill: ${ex.skillVi}`);
        ov.innerHTML = `
            <div class="arc41-ci-flash fire-2f" id="arcCiFlash"></div>
            <div class="arc41-ci-b1 show" id="arcCiB1">
                <div class="arc41-ci-tear-rig">
                    <div class="arc41-ci-tear-shadow"></div>
                    <div class="arc41-ci-tear-rim"></div>
                    <div class="arc41-ci-tear-core">
                        <div class="arc41-ci-tear-lines"></div>
                        <img class="arc41-ci-eye-img" src="${esc(spriteSrc)}" alt="" decoding="async">
                    </div>
                </div>
            </div>
            <div class="arc41-ci-b2" id="arcCiB2">
                <div class="arc41-ci-b2-black"></div>
                <div class="arc41-ci-b2-slash"></div>
                <div class="arc41-ci-b2-lines"></div>
                <div class="arc41-ci-doll-rig">
                    <img class="ci-shadow" src="${esc(spriteSrc)}" alt="" decoding="async">
                    <img class="ci-white" src="${esc(spriteSrc)}" alt="" decoding="async">
                    <img class="ci-main" src="${esc(spriteSrc)}" alt="" decoding="async">
                </div>
                <div class="arc41-ci-typo">
                    <h2 class="arc41-ci-title">${formatGiantVietnameseSkill(ex.skillVi)}</h2>
                </div>
            </div>
            <div class="arc41-ci-shutter" id="arcCiShutter"></div>
        `;
        ov.addEventListener("click", () => closeCutInOverlay(true));
        document.body.appendChild(ov);

        // Beat 1 (450ms) -> Beat 2 (1100ms) -> Shutter Exit (180ms)
        cutInTimers.push(setTimeout(() => {
            ov.classList.remove("is-shaking");
            const b1 = document.getElementById("arcCiB1");
            const b2 = document.getElementById("arcCiB2");
            const fl = document.getElementById("arcCiFlash");
            if (b1) b1.classList.remove("show");
            if (b2) b2.classList.add("show");
            if (fl) {
                fl.className = "arc41-ci-flash";
                void fl.offsetWidth;
                fl.classList.add("fire-cut");
            }
        }, 450));

        cutInTimers.push(setTimeout(() => {
            const sh = document.getElementById("arcCiShutter");
            if (sh) sh.classList.add("closing");
        }, 1370));

        cutInTimers.push(setTimeout(() => closeCutInOverlay(true), 1550));
    }

    // =========================================================================
    // PERSISTENCE: DAILY STATE + CAMPAIGN 6-CHAPTER STATE + TOP 5 LEADERBOARD
    // =========================================================================
    function loadDailyState() {
        const today = todayYMD();
        const def = {
            date: today, claims: 0,
            bestVoiceScore: 0, bestVoiceStreak: 0, bestVoiceRank: "",
            bestSilScore: 0, bestSilStreak: 0, bestSilRank: "",
            bestHackWins: 0, bestMemMs: 0,
            best2048: 0, best2048Tile: 0,
            bestCafe: 0, bestCafeServed: 0,
        };
        try {
            const raw = localStorage.getItem(DAILY_KEY);
            if (!raw) return def;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== "object") return def;
            const st = Object.assign(def, parsed);
            if (st.date !== today) { st.date = today; st.claims = 0; }
            return st;
        } catch (_) { return def; }
    }
    function saveDailyState(ds) {
        try { localStorage.setItem(DAILY_KEY, JSON.stringify(ds)); } catch (_) {}
    }

    function loadCampaignState() {
        const def = { cleared: {}, fails: {}, epilogueSeen: false, crownUnlocked: false };
        try {
            const raw = localStorage.getItem(CAMPAIGN_KEY);
            if (!raw) return def;
            const p = JSON.parse(raw);
            if (!p || typeof p !== "object") return def;
            return {
                cleared: (p.cleared && typeof p.cleared === "object") ? p.cleared : {},
                fails: (p.fails && typeof p.fails === "object") ? p.fails : {},
                epilogueSeen: Boolean(p.epilogueSeen),
                crownUnlocked: Boolean(p.crownUnlocked || (p.cleared && p.cleared.ch06)),
            };
        } catch (_) { return def; }
    }
    function saveCampaignState(cs) {
        try { localStorage.setItem(CAMPAIGN_KEY, JSON.stringify(cs)); } catch (_) {}
    }

    let dailyState = loadDailyState();
    let campaignState = loadCampaignState();

    function claimDailyReward(reason) {
        dailyState = loadDailyState();
        if (dailyState.claims >= DAILY_MAX_CLAIMS) {
            notify(`Hoàn thành xuất sắc! (${reason}) — Hôm nay đã nhận tối đa ${DAILY_MAX_CLAIMS}/${DAILY_MAX_CLAIMS} thưởng.`);
            return false;
        }
        dailyState.claims += 1;
        saveDailyState(dailyState);
        if (typeof window.__elmoGrantArcadeReward === "function") {
            window.__elmoGrantArcadeReward({ std: DAILY_REWARD_STD, prod: DAILY_REWARD_PROD, reason });
        }
        recordAch("arcade_reward_claim", 1);
        notify(`Thưởng Huấn Luyện (${dailyState.claims}/${DAILY_MAX_CLAIMS}): +${DAILY_REWARD_STD} Vé Thường & +${DAILY_REWARD_PROD} Tài Nguyên!`);
        syncCtrlBarUi();
        return true;
    }

    function getCampaignData() {
        const d = window.__ELMO_ARCADE_CAMPAIGN;
        return (d && Array.isArray(d.chapters) && d.chapters.length) ? d : null;
    }

    function isChapterUnlocked(chNum) {
        if (isTgmOn() || chNum <= 1) return true;
        return Boolean(campaignState.cleared[`ch0${chNum - 1}`]);
    }

    function isModifierUnlocked(modeKey) {
        if (isTgmOn()) return true;
        const meta = MODE_META[modeKey];
        if (!meta) return true;
        return Boolean(campaignState.cleared[meta.chapterId]);
    }

    function getCommanderNameSafe() {
        if (typeof window.__elmoGetCommanderName === "function") return window.__elmoGetCommanderName();
        return "Chỉ Huy MBV Elmo";
    }

    // Bảng Highscore Sống (Top 5 Leaderboard bốc từ ownedDolls + đệm Elmo mặc định + Lore Score)
    const DEFAULT_ELMO_PAD = [
        "gfl2_groza", "gfl2_leva", "gfl2_makiatto", "gfl2_klukai",
        "gfl2_springfield", "doll_soppo", "gfl2_centaureissi", "doll_balthilde",
    ];
    const LORE_SPECIALISTS = {
        voice:      new Set(["gfl2_groza", "doll_mayling", "gfl2_yoohee", "doll_sharkry", "gfl2_suomi", "gfl2_vepley", "gfl2_robella", "gfl2_springfield"]),
        silhouette: new Set(["gfl2_makiatto", "doll_soppo", "gfl2_asteria", "gfl2_mosin_nagant", "gfl2_cheyanne", "gfl1_ntw_20", "gfl1_kar98k", "gfl2_klukai"]),
        hack:       new Set(["gfl2_leva", "doll_lenna", "gfl2_koleda", "gfl2_robella", "doll_lainie", "gfl2_cheeta", "doll_mayling"]),
        memory:     new Set(["gfl2_mechty", "gfl2_leva", "gfl2_groza", "doll_sharkry", "gfl2_yoohee", "gfl2_klukai", "doll_tololo"]),
        "2048":     new Set(["doll_balthilde", "gfl2_klukai", "gfl2_groza", "doll_voymastina", "gfl2_vector", "gfl2_leva", "gfl2_springfield"]),
        cafe:       new Set(["gfl2_springfield", "gfl2_centaureissi", "gfl2_cecilia", "gfl2_sabrina", "gfl2_makiatto", "gfl2_ksenia", "doll_colphne"]),
    };

    function stableHash(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i += 1) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return (h >>> 0);
    }

    function buildTop5Leaderboard(modeKey) {
        const rawOwned = typeof window.__elmoGetOwnedDollIds === "function" ? window.__elmoGetOwnedDollIds() : [];
        const poolIds = [];
        const seen = new Set();
        rawOwned.forEach((id) => {
            if (DOLL_BY_ID[id] && !seen.has(id)) { seen.add(id); poolIds.push(id); }
        });
        if (poolIds.length < 4) {
            DEFAULT_ELMO_PAD.forEach((id) => {
                if (DOLL_BY_ID[id] && !seen.has(id)) { seen.add(id); poolIds.push(id); }
            });
        }

        const specSet = LORE_SPECIALISTS[modeKey] || new Set();
        const entries = poolIds.map((id) => {
            const d = DOLL_BY_ID[id];
            const h = stableHash(`${modeKey}:${id}`);
            const bonus = specSet.has(id) ? 1.28 : 1.0;
            let rawScore = 0;
            let displayVal = "";
            if (modeKey === "voice") {
                rawScore = Math.round((4200 + (h % 6800)) * bonus);
                displayVal = `${rawScore.toLocaleString("vi-VN")} đ`;
            } else if (modeKey === "silhouette") {
                rawScore = Math.round((4600 + (h % 7200)) * bonus);
                displayVal = `${rawScore.toLocaleString("vi-VN")} đ`;
            } else if (modeKey === "hack") {
                rawScore = Math.round((6 + (h % 19)) * bonus);
                displayVal = `${rawScore} máy`;
            } else if (modeKey === "memory") {
                // Lower time = better! Store negative ms for descending sort
                const sec = Math.max(24, Math.round((72 - (h % 36)) / bonus));
                rawScore = -sec * 1000;
                displayVal = `${sec}s`;
            } else if (modeKey === "2048") {
                rawScore = Math.round((3800 + (h % 14500)) * bonus);
                displayVal = `${rawScore.toLocaleString("vi-VN")} đ`;
            } else {
                rawScore = Math.round((1150 + (h % 1950)) * bonus);
                displayVal = `${rawScore.toLocaleString("vi-VN")} đ`;
            }
            return {
                id,
                name: d ? d.name : id,
                avatar: d ? pickLocalChibi(d, false) : "assets/chibis/gfl2_groza.webp",
                sortVal: rawScore,
                displayVal,
                isPlayer: false,
            };
        });

        // Pick top 4–8 rivals + inject Commander's real score
        entries.sort((a, b) => b.sortVal - a.sortVal);
        const rivals = entries.slice(0, 6);

        let playerSort = 0;
        let playerDisp = "Chưa có";
        if (modeKey === "voice") {
            playerSort = dailyState.bestVoiceScore || 0;
            playerDisp = playerSort ? `${playerSort.toLocaleString("vi-VN")} đ` : "0 đ";
        } else if (modeKey === "silhouette") {
            playerSort = dailyState.bestSilScore || 0;
            playerDisp = playerSort ? `${playerSort.toLocaleString("vi-VN")} đ` : "0 đ";
        } else if (modeKey === "hack") {
            playerSort = dailyState.bestHackWins || 0;
            playerDisp = `${playerSort} máy`;
        } else if (modeKey === "memory") {
            playerSort = dailyState.bestMemMs ? -dailyState.bestMemMs : -999999;
            playerDisp = dailyState.bestMemMs ? `${(dailyState.bestMemMs / 1000).toFixed(1)}s` : "—";
        } else if (modeKey === "2048") {
            playerSort = dailyState.best2048 || 0;
            playerDisp = playerSort ? `${playerSort.toLocaleString("vi-VN")} đ` : "0 đ";
        } else {
            playerSort = dailyState.bestCafe || 0;
            playerDisp = playerSort ? `${playerSort.toLocaleString("vi-VN")} đ` : "0 đ";
        }

        const playerRow = {
            id: "__commander__",
            name: `★ ${getCommanderNameSafe()}`,
            avatar: "assets/logo_elmo.png",
            sortVal: playerSort,
            displayVal: playerDisp,
            isPlayer: true,
        };

        const combined = rivals.concat([playerRow]).sort((a, b) => b.sortVal - a.sortVal);
        let top5 = combined.slice(0, 5);
        if (!top5.some((r) => r.isPlayer)) {
            top5 = combined.slice(0, 4).concat([playerRow]);
        }
        return {
            rows: top5,
            sourceLabel: rawOwned.length >= 4 ? `Từ ${rawOwned.length} T-Doll đã sở hữu` : "Đội hình MBV Elmo mặc định",
        };
    }

    // =========================================================================
    // TRẠNG THÁI CHUNG V4.1 (HUB | VN | PLAY + CAMPAIGN CONTEXT)
    // =========================================================================
    let hostContainer = null;
    let activeMode = "voice";
    let hubPlayStyle = "campaign"; // "campaign" | "freeplay"
    let selectedChapterIdx = 0;    // 0..5
    let currentView = "hub";       // "hub" | "vn" | "play"
    let configDrawerOpen = false;
    let arcadePaused = false;
    let refCollapsed = false;

    // Campaign active run state (null when in Freeplay)
    let activeCampaignCtx = null;  // { chapter, useEasyAssist: boolean }

    // VN Player state
    let vnState = null;
    let vnTypeTimer = null;
    let vnAutoTimer = null;

    // 6 Mini-game configs & runtime states
    const VOICE_DIFF_PRESETS = {
        easy:   { label: "Dễ",    optCount: 4, timeLimit: 25, noHints: false, maxReplays: 99, livesMax: 0, helpBudget: 3 },
        normal: { label: "Chuẩn", optCount: 4, timeLimit: 15, noHints: true,  maxReplays: 3,  livesMax: 3, helpBudget: 2 },
        hard:   { label: "Khó",   optCount: 6, timeLimit: 10, noHints: true,  maxReplays: 2,  livesMax: 1, helpBudget: 1 },
    };
    const SIL_DIFF_PRESETS = {
        easy:   { label: "Dễ",    optCount: 4, timeLimit: 22, noHints: false, rotFlip: false, zoomCrop: false, sameCat: false, livesMax: 0, helpBudget: 3 },
        normal: { label: "Chuẩn", optCount: 4, timeLimit: 15, noHints: true,  rotFlip: false, zoomCrop: false, sameCat: true,  livesMax: 3, helpBudget: 2 },
        hard:   { label: "Khó",   optCount: 6, timeLimit: 10, noHints: true,  rotFlip: true,  zoomCrop: true,  sameCat: true,  livesMax: 1, helpBudget: 1 },
    };

    const vCfg = {
        poolFilter: "gfl2", // gfl2 (default) | gfl1 | owned | all165
        diffPreset: "normal",
        runMode: "set",
        qCount: 10,
        livesMax: 3,
        optCount: 4,
        timeLimit: 15,
        maxReplays: 3,
        noHints: true,
        helpBudget: 2,
    };
    let vRun = null, vTimer = null;

    const sCfg = {
        poolFilter: "all", // all | fallout | gfl | ar | smg | sniper | shotgun | pistol
        diffPreset: "normal",
        runMode: "set",
        qCount: 10,
        livesMax: 3,
        optCount: 4,
        timeLimit: 15,
        noHints: true,
        rotFlip: false,
        zoomCrop: false,
        sameCat: true,
        onlyTransp: false,
        helpBudget: 2,
    };
    let sRun = null, sTimer = null;

    const hCfg = { diff: "advanced", useClock: false, timeLimit: 120, intAssist: false };
    let hackState = null, hackTimer = null, hackRef = null, hackHelpUsed = false;

    const mCfg = { pool: "gfl2", sizeKey: "4x4" }; // pool: gfl2 | gfl1 | mixed; sizeKey: 3x4 | 4x4 | 4x6
    let memState = null, memTimer = null, memLock = false, memRef = null, memHelpUsed = false;

    const g2048Cfg = { mode: "classic" }; // classic | locked_crate | speedrun
    let g2048 = null, g2048Timer = null, g2048Ref = null, g2048HelpUsed = false;

    const CAFE_DIFFS = {
        easy:   { label: "Ca Sáng (6 đơn · 60s)",      goal: 6,  timeSec: 60, minLen: 2, maxLen: 2, drainPerSec: 2.6, tier: "easy" },
        normal: { label: "Ca Chiều (10 đơn · 65s)",    goal: 10, timeSec: 65, minLen: 2, maxLen: 3, drainPerSec: 3.6, tier: "normal" },
        hard:   { label: "Giờ Cao Điểm VIP (14 đơn)",  goal: 14, timeSec: 70, minLen: 2, maxLen: 3, drainPerSec: 4.8, tier: "hard" },
    };
    const cafeCfg = { diff: "normal" };
    let cafeState = null, cafeTimer = null, cafeClearTrayTimer = null, cafeRef = null, cafeHelpUsed = false;

    const CAFE_VIP_EGGS = [
        { id: "speaker:persica", name: "Persica", badge: "VIP", order: ["coffee", "coffee", "coffee"], bonusTime: 5, bonusScore: 150, fastMsg: "Persica tỉnh táo tức thì! +5s & +150đ" },
        { id: "gfl2_makiatto",   name: "Makiatto", badge: "VIP", order: ["coffee", "cake"], bonusTime: 2, bonusScore: 100, fastMsg: "Makiatto hài lòng! +100đ & +2s" },
        { id: "gfl2_sabrina",    name: "Sabrina", badge: "VIP", order: ["cake", "dessert", "gift"], bonusTime: 3, bonusScore: 120, fastMsg: "Sabrina mê tít tiệc ngọt! +120đ & +3s" },
        { id: "gfl2_papasha",    name: "Papasha", badge: "VIP", order: ["dessert", "cake"], bonusTime: 2, bonusScore: 100, fastMsg: "Papasha ôm ly kem cực vui! +100đ & +2s" },
    ];

    // Precomputed pools
    const ALL_VOICE_DOLLS = DOLL_ROSTER.filter((d) => Boolean(getDollVoiceUrl(d, false)));
    const SILHOUETTE_ALL_LOCAL_WEAPONS = WEAPONS.filter((w) => isLocalAsset(w.weapon_image_url) && !SILHOUETTE_EXCLUDED_IDS.has(Number(w.id)));
    const SILHOUETTE_TRANSP_WEAPONS = SILHOUETTE_ALL_LOCAL_WEAPONS.filter((w) => TRANSPARENT_LOCAL_WEAPON_IDS.has(Number(w.id)));
    const MEMORY_CHIBI_DOLLS = DOLL_ROSTER.filter((d) => {
        const c = pickLocalChibi(d, false);
        return Boolean(c && isLocalAsset(c));
    });

    function clearVnTimers() {
        if (vnTypeTimer) { clearInterval(vnTypeTimer); vnTypeTimer = null; }
        if (vnAutoTimer) { clearTimeout(vnAutoTimer); vnAutoTimer = null; }
    }
    function stopAllGameTimers() {
        clearVnTimers();
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        if (hackTimer) { clearInterval(hackTimer); hackTimer = null; }
        if (memTimer) { clearInterval(memTimer); memTimer = null; }
        if (g2048Timer) { clearInterval(g2048Timer); g2048Timer = null; }
        if (cafeTimer) { clearInterval(cafeTimer); cafeTimer = null; }
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
    }
    function pauseActiveQuestionClock() {
        const now = Date.now();
        if (vRun && vRun.current && !vRun.current.pauseMark) vRun.current.pauseMark = now;
        if (sRun && sRun.current && !sRun.current.pauseMark) sRun.current.pauseMark = now;
        if (memState && !memState.pauseMark) memState.pauseMark = now;
    }
    function resumeActiveQuestionClock() {
        const now = Date.now();
        if (vRun && vRun.current && vRun.current.pauseMark) {
            vRun.current.pausedMs = (vRun.current.pausedMs || 0) + (now - vRun.current.pauseMark);
            vRun.current.pauseMark = 0;
        }
        if (sRun && sRun.current && sRun.current.pauseMark) {
            sRun.current.pausedMs = (sRun.current.pausedMs || 0) + (now - sRun.current.pauseMark);
            sRun.current.pauseMark = 0;
        }
        if (memState && memState.pauseMark) {
            memState.pausedMs = (memState.pausedMs || 0) + (now - memState.pauseMark);
            memState.pauseMark = 0;
        }
    }

    // =========================================================================
    // MINI-VN PLAYER 3 LỚP (INTRO / OUTRO_WIN / OUTRO_LOSE / EPILOGUE)
    // =========================================================================
    function resolveVnSprite(scene) {
        if (!scene) return "";
        if (scene.sprite && VN_SPRITE_MAP[scene.sprite]) return VN_SPRITE_MAP[scene.sprite];
        const dk = scene.doll_key;
        if (dk && CAMPAIGN_DOLL_MAP[dk]) return CAMPAIGN_DOLL_MAP[dk].full;
        if (dk) return getDollFullImage(dk);
        return "";
    }

    function resolveVnVoice(scene) {
        if (!scene || !scene.voice) return "";
        const dk = scene.doll_key;
        if (dk && CAMPAIGN_DOLL_MAP[dk]) {
            const cm = CAMPAIGN_DOLL_MAP[dk];
            if (cm.voice) return cm.voice;
            const d = DOLL_BY_ID[cm.dollId];
            if (d) return getDollVoiceUrl(d, true);
        }
        if (dk && DOLL_BY_ID[dk]) return getDollVoiceUrl(DOLL_BY_ID[dk], true);
        return "";
    }

    function startVnSequence({ title, accent, bgDefault, scenes, kind, chapter, useEasyAssist = false }) {
        stopAllGameTimers();
        stopAllAudioClean();
        closeCutInOverlay(false);
        currentView = "vn";
        configDrawerOpen = false;
        const root = document.getElementById("arc41Root");
        if (root && accent) root.style.setProperty("--a-accent", accent);

        vnState = {
            title,
            accent: accent || "#ff6b2b",
            bg: bgDefault || "bg_comms",
            scenes: Array.isArray(scenes) ? scenes : [],
            idx: 0,
            kind, // "intro" | "outro_win" | "outro_lose" | "epilogue"
            chapter: chapter || null,
            useEasyAssist: Boolean(useEasyAssist),
            actors: { left: null, center: null, right: null },
            activeSlot: null,
            auto: false,
            showLog: false,
            finished: false,
            typedLen: 0,
            isTyping: false,
            log: [],
        };
        applyVnBeat(0);
    }

    function applyVnBeat(idx) {
        if (!vnState) return;
        clearVnTimers();
        if (idx >= vnState.scenes.length) {
            onVnSequenceComplete();
            return;
        }
        vnState.idx = idx;
        const sc = vnState.scenes[idx];
        if (sc.bg && VN_BG_MAP[sc.bg]) {
            if (vnState.bg !== sc.bg) {
                vnState.bg = sc.bg;
            }
        }
        if (sc.type === "dialogue") {
            const pos = sc.pos === "left" || sc.pos === "right" ? sc.pos : "center";
            const src = resolveVnSprite(sc);
            if (pos === "center") {
                vnState.actors.left = null;
                vnState.actors.right = null;
                vnState.actors.center = { src, speaker: sc.speaker || "", motion: sc.motion || "none", key: `${idx}_${sc.sprite}` };
            } else {
                vnState.actors.center = null;
                vnState.actors[pos] = { src, speaker: sc.speaker || "", motion: sc.motion || "none", key: `${idx}_${sc.sprite}` };
            }
            vnState.activeSlot = pos;
            if (sc.voice && isSfxEnabled()) {
                const vUrl = resolveVnVoice(sc);
                if (vUrl && typeof window.__elmoPlayTdollVoice === "function") {
                    if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                    window.__elmoPlayTdollVoice(vUrl, null, null);
                }
            }
        } else {
            vnState.activeSlot = null;
        }

        // Append to log
        if (vnState.log.length <= idx) {
            vnState.log.push({ speaker: sc.type === "dialogue" ? (sc.speaker || "") : "Dẫn chuyện", text: sc.text || "" });
        }

        const fullText = String(sc.text || "");
        vnState.typedLen = 0;
        vnState.isTyping = true;
        renderVnStage();

        vnTypeTimer = setInterval(() => {
            if (!vnState || vnState.idx !== idx || !vnState.isTyping) {
                clearInterval(vnTypeTimer); vnTypeTimer = null;
                return;
            }
            vnState.typedLen = Math.min(fullText.length, vnState.typedLen + 2);
            const txtEl = document.getElementById("arcVnTextEl");
            if (txtEl) txtEl.textContent = fullText.slice(0, vnState.typedLen);
            if (vnState.typedLen >= fullText.length) {
                vnState.isTyping = false;
                clearInterval(vnTypeTimer); vnTypeTimer = null;
                const cue = document.getElementById("arcVnNextCue");
                if (cue) cue.style.visibility = "visible";
                if (vnState.auto && !vnState.showLog) {
                    vnAutoTimer = setTimeout(() => {
                        if (vnState && vnState.auto && !vnState.showLog && !vnState.isTyping) applyVnBeat(vnState.idx + 1);
                    }, 1750);
                }
            }
        }, 18);
    }

    function advanceVnInteraction() {
        if (!vnState || vnState.showLog || vnState.finished) return;
        const sc = vnState.scenes[vnState.idx];
        const fullText = String((sc && sc.text) || "");
        if (vnState.isTyping) {
            // Chạm lần 1: hiện trọn dòng ngay lập tức
            clearVnTimers();
            vnState.isTyping = false;
            vnState.typedLen = fullText.length;
            const txtEl = document.getElementById("arcVnTextEl");
            if (txtEl) txtEl.textContent = fullText;
            const cue = document.getElementById("arcVnNextCue");
            if (cue) cue.style.visibility = "visible";
            return;
        }
        // Chạm lần 2: sang nhịp kế tiếp
        applyVnBeat(vnState.idx + 1);
    }

    function onVnSequenceComplete() {
        if (!vnState) return;
        clearVnTimers();
        const st = vnState;
        if (st.kind === "intro" && st.chapter) {
            launchCampaignStageGame(st.chapter, st.useEasyAssist);
            return;
        }
        if (st.kind === "outro_win" && st.chapter && st.chapter.id === "ch06") {
            const camp = getCampaignData();
            if (camp && Array.isArray(camp.epilogue_scenes) && camp.epilogue_scenes.length) {
                campaignState.epilogueSeen = true;
                campaignState.crownUnlocked = true;
                saveCampaignState(campaignState);
                syncCtrlBarUi();
                startVnSequence({
                    title: "HỒI KẾT TOÀN TÀU // PHIÊN TÒA CAFÉ ZUCCHERO",
                    accent: "#f59e0b",
                    bgDefault: "bg_zucchero",
                    scenes: camp.epilogue_scenes,
                    kind: "epilogue",
                    chapter: st.chapter,
                });
                return;
            }
        }
        st.finished = true;
        renderVnStage();
    }

    function renderVnStage() {
        const body = document.getElementById("arcStageBody");
        if (!body || !vnState) return;
        const sc = vnState.scenes[vnState.idx] || {};
        const bgUrl = VN_BG_MAP[vnState.bg] || VN_BG_MAP.bg_comms;
        const isNarr = sc.type !== "dialogue";
        const fullText = String(sc.text || "");
        const shownText = fullText.slice(0, vnState.typedLen);

        const renderActor = (slot) => {
            const act = vnState.actors[slot];
            if (!act || !act.src) return "";
            const isSpeak = vnState.activeSlot === slot;
            const motCls = isSpeak && act.motion && act.motion !== "none" ? `mot-${act.motion}` : "";
            return `<div class="arc41-vn-actor pos-${slot} ${isSpeak ? "speaking" : "dimmed"} ${motCls}">
                <img src="${esc(act.src)}" alt="${esc(act.speaker)}" decoding="async">
            </div>`;
        };

        let endOverlay = "";
        if (vnState.finished) {
            const ch = vnState.chapter;
            const camp = getCampaignData();
            if (vnState.kind === "outro_win" && ch) {
                const nextCh = camp && camp.chapters.find((c) => c.chapter_num === ch.chapter_num + 1);
                const rankInfo = campaignState.cleared[ch.id];
                const modeKey = GAME_ID_MAP[ch.unlock_modifier_for] || GAME_ID_MAP[ch.game_id];
                const modeLbl = (MODE_META[modeKey] && MODE_META[modeKey].label) || ch.game_id;
                endOverlay = `<div class="arc41-vn-end-panel">
                    <div class="arc41-vn-end-card">
                        <div class="arc41-hud-badge">${esc(ch.code)} · HOÀN THÀNH ${rankInfo ? `HẠNG ${rankInfo.rank}` : ""}</div>
                        <div class="arc41-vn-end-title">${esc(ch.title)}</div>
                        <div style="font-family:var(--a-body);font-size:13.5px;color:#cbd5e1;line-height:1.5;">
                            Đã mở khóa <strong style="color:var(--a-accent);">⚙️ MODIFIER</strong> cho <strong>${esc(modeLbl)}</strong> ở chế độ Tự Do!
                        </div>
                        <div class="arc41-hub-actions" style="justify-content:center;">
                            ${nextCh ? `<button type="button" class="arc41-cta-main" id="btnVnNextChapter"><span>▶ SANG ${esc(nextCh.code)}</span></button>` : ""}
                            <button type="button" class="arc41-cta-sec" id="btnVnBackHub"><span>← VỀ SẢNH ARCADE</span></button>
                        </div>
                    </div>
                </div>`;
            } else if (vnState.kind === "outro_lose" && ch) {
                const failCnt = Number(campaignState.fails[ch.id] || 0);
                const can404 = failCnt >= 2 && ch.stage_config && ch.stage_config.easy_assist;
                endOverlay = `<div class="arc41-vn-end-panel">
                    <div class="arc41-vn-end-card">
                        <div class="arc41-hud-badge" style="background:#ef4444;color:#fff;">${esc(ch.code)} · NHIỆM VỤ GIÁN ĐOẠN</div>
                        <div class="arc41-vn-end-title">THỬ LẠI KHOANG NÀY?</div>
                        ${can404 ? `<div style="padding:8px 10px;background:#1a2232;border:1.5px solid #38bdf8;font-family:var(--a-body);font-size:12.5px;color:#bae6fd;line-height:1.45;">
                            <strong>[404 Hỗ Trợ Đã Mở]:</strong> ${esc(ch.stage_config.easy_assist.note || "Giảm độ khó để vượt truyện mượt mà.")}
                        </div>` : `<div style="font-family:var(--a-mono);font-size:12px;color:#94a3b8;">Lần thử thất bại: ${failCnt}/2 (thua 2 lần sẽ mở 404 Hỗ Trợ)</div>`}
                        <div class="arc41-hub-actions" style="justify-content:center;">
                            <button type="button" class="arc41-cta-main" id="btnVnRetryNormal"><span>↻ THỬ LẠI NGAY</span></button>
                            ${can404 ? `<button type="button" class="arc41-cta-sec" id="btnVnRetry404" style="border-color:#38bdf8;color:#7dd3fc;"><span>🛡️ 404 HỖ TRỢ (CỐT TRUYỆN)</span></button>` : ""}
                            <button type="button" class="arc41-cta-sec" id="btnVnBackHub"><span>← VỀ SẢNH</span></button>
                        </div>
                    </div>
                </div>`;
            } else {
                endOverlay = `<div class="arc41-vn-end-panel">
                    <div class="arc41-vn-end-card">
                        <div class="arc41-crown-badge" style="font-size:14px;padding:5px 14px;">👑 VƯƠNG MIỆN VÀNG CHIẾN DỊCH ELMO</div>
                        <div class="arc41-vn-end-title">HOÀN TẤT SỰ CỐ ĐỒNG BỘ 404!</div>
                        <div style="font-family:var(--a-body);font-size:13.5px;color:#e2e8f0;line-height:1.5;">
                            Cả 6 khoang tàu MBV Elmo đã sáng đèn trở lại và toàn bộ ⚙️ MODIFIER Tự Do đã mở khóa. Bạn có thể xem lại Hồi Kết bất cứ lúc nào từ Sảnh Tactical Arcade!
                        </div>
                        <div class="arc41-hub-actions" style="justify-content:center;">
                            <button type="button" class="arc41-cta-main" id="btnVnBackHub"><span>▶ TRỞ VỀ SẢNH TACTICAL</span></button>
                        </div>
                    </div>
                </div>`;
            }
        }

        const logOverlay = vnState.showLog ? `
            <div class="arc41-vn-log-modal" id="arcVnLogModal">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:2px solid var(--a-accent);padding-bottom:8px;">
                    <strong style="font-family:var(--a-disp);font-size:17px;color:var(--a-accent);text-transform:uppercase;">NHẬT KÝ THOẠI (${vnState.log.length} NHỊP)</strong>
                    <button type="button" class="arc41-vn-cbtn" id="btnVnCloseLog">✕ ĐÓNG</button>
                </div>
                <div class="arc41-vn-log-scroll">
                    ${vnState.log.map((row) => `<div class="arc41-vn-log-row"><strong>${esc(row.speaker)}:</strong>${esc(row.text)}</div>`).join("")}
                </div>
            </div>` : "";

        body.innerHTML = `
            <div class="arc41-vn" id="arcVnStage">
                <img class="arc41-vn-bg" src="${esc(bgUrl)}" alt="" decoding="async">
                <div class="arc41-vn-scrim"></div>
                <div class="arc41-vn-topbar">
                    <div class="arc41-vn-chap-tag">${esc(vnState.title)} · ${vnState.idx + 1}/${vnState.scenes.length}</div>
                    <div class="arc41-vn-ctrls">
                        <button type="button" class="arc41-vn-cbtn ${vnState.auto ? "active" : ""}" id="btnVnAuto">Auto: ${vnState.auto ? "BẬT" : "TẮT"}</button>
                        <button type="button" class="arc41-vn-cbtn" id="btnVnLog">Log</button>
                        <button type="button" class="arc41-vn-cbtn" id="btnVnSkip">Skip &gt;&gt;</button>
                        <button type="button" class="arc41-vn-cbtn" id="btnVnExitHub">← Sảnh</button>
                    </div>
                </div>
                <div class="arc41-vn-actors">
                    ${renderActor("left")}
                    ${renderActor("center")}
                    ${renderActor("right")}
                </div>
                <div class="arc41-vn-dialog-wrap ${isNarr ? "is-narration" : ""}">
                    ${!isNarr ? `<div class="arc41-vn-speaker"><span>${esc(sc.speaker || "")}</span></div>` : ""}
                    <div class="arc41-vn-text" id="arcVnTextEl">${esc(shownText)}</div>
                    <div class="arc41-vn-foot">
                        <span>${isNarr ? "//// DẪN CHUYỆN" : "//// HỘI THOẠI"}</span>
                        <span class="arc41-vn-next-cue" id="arcVnNextCue" style="visibility:${vnState.isTyping ? "hidden" : "visible"};">CHẠM TIẾP TỤC ▼</span>
                    </div>
                </div>
                ${logOverlay}
                ${endOverlay}
            </div>
        `;

        const stageEl = document.getElementById("arcVnStage");
        if (stageEl) {
            stageEl.addEventListener("click", (e) => {
                if (e.target.closest("button") || e.target.closest(".arc41-vn-log-modal") || e.target.closest(".arc41-vn-end-panel")) return;
                advanceVnInteraction();
            });
        }
        const bAuto = document.getElementById("btnVnAuto");
        if (bAuto) bAuto.addEventListener("click", (e) => {
            e.stopPropagation();
            vnState.auto = !vnState.auto;
            if (vnState.auto && !vnState.isTyping) {
                vnAutoTimer = setTimeout(() => { if (vnState && vnState.auto) applyVnBeat(vnState.idx + 1); }, 900);
            } else if (vnAutoTimer) { clearTimeout(vnAutoTimer); vnAutoTimer = null; }
            renderVnStage();
        });
        const bLog = document.getElementById("btnVnLog");
        if (bLog) bLog.addEventListener("click", (e) => {
            e.stopPropagation();
            vnState.showLog = true;
            if (vnAutoTimer) { clearTimeout(vnAutoTimer); vnAutoTimer = null; }
            renderVnStage();
        });
        const bCloseLog = document.getElementById("btnVnCloseLog");
        if (bCloseLog) bCloseLog.addEventListener("click", (e) => {
            e.stopPropagation();
            vnState.showLog = false;
            renderVnStage();
        });
        const bSkip = document.getElementById("btnVnSkip");
        if (bSkip) bSkip.addEventListener("click", (e) => {
            e.stopPropagation();
            stopAllAudioClean();
            onVnSequenceComplete();
        });
        const bExit = document.getElementById("btnVnExitHub");
        if (bExit) bExit.addEventListener("click", (e) => {
            e.stopPropagation();
            returnToHub();
        });

        // End overlay actions
        const bNext = document.getElementById("btnVnNextChapter");
        if (bNext && vnState.chapter) bNext.addEventListener("click", () => {
            selectedChapterIdx = Math.min(5, vnState.chapter.chapter_num);
            startSelectedCampaignChapter(false);
        });
        const bRetry = document.getElementById("btnVnRetryNormal");
        if (bRetry && vnState.chapter) bRetry.addEventListener("click", () => {
            launchCampaignStageGame(vnState.chapter, false);
        });
        const bRetry404 = document.getElementById("btnVnRetry404");
        if (bRetry404 && vnState.chapter) bRetry404.addEventListener("click", () => {
            launchCampaignStageGame(vnState.chapter, true);
        });
        const bBack = document.getElementById("btnVnBackHub");
        if (bBack) bBack.addEventListener("click", () => returnToHub());
    }

    function startSelectedCampaignChapter(useEasyAssist = false) {
        const camp = getCampaignData();
        if (!camp || !camp.chapters[selectedChapterIdx]) {
            notify("Dữ liệu Chiến Dịch đang nạp, vui lòng thử lại sau giây lát!");
            return;
        }
        const ch = camp.chapters[selectedChapterIdx];
        if (!isChapterUnlocked(ch.chapter_num)) {
            notify(`Hãy hoàn thành Chương ${ch.chapter_num - 1} trước để mở khóa ${ch.code}!`);
            return;
        }
        const mKey = GAME_ID_MAP[ch.game_id] || "voice";
        activeMode = mKey;
        syncArcadeBgmPlayback();
        startVnSequence({
            title: `${ch.code} · ${ch.title}`,
            accent: (MODE_META[mKey] && MODE_META[mKey].accent) || "#ff6b2b",
            bgDefault: ch.bg || (MODE_META[mKey] && MODE_META[mKey].bgKey) || "bg_comms",
            scenes: ch.intro_scenes || [],
            kind: "intro",
            chapter: ch,
            useEasyAssist,
        });
    }

    function finishCampaignStage(won, rank = "A", score = 0) {
        const ctx = activeCampaignCtx;
        if (!ctx || !ctx.chapter) return false;
        const ch = ctx.chapter;
        activeCampaignCtx = null;
        stopAllGameTimers();

        if (won) {
            const prev = campaignState.cleared[ch.id];
            const rankOrder = { S: 3, A: 2, B: 1 };
            const bestRank = prev && (rankOrder[prev.rank] || 0) > (rankOrder[rank] || 0) ? prev.rank : rank;
            campaignState.cleared[ch.id] = {
                rank: bestRank,
                bestScore: Math.max(Number(score) || 0, Number(prev && prev.bestScore) || 0),
                at: todayYMD(),
            };
            if (ch.id === "ch06") campaignState.crownUnlocked = true;
            saveCampaignState(campaignState);
            syncCtrlBarUi();
            claimDailyReward(`Chiến Dịch ${ch.code} (${bestRank})`);
            startVnSequence({
                title: `${ch.code} · HOÀN THÀNH`,
                accent: "#22c55e",
                bgDefault: ch.bg,
                scenes: ch.outro_win || [],
                kind: "outro_win",
                chapter: ch,
            });
        } else {
            campaignState.fails[ch.id] = Number(campaignState.fails[ch.id] || 0) + 1;
            saveCampaignState(campaignState);
            startVnSequence({
                title: `${ch.code} · SỰ CỐ CHƯA XỬ LÝ`,
                accent: "#ef4444",
                bgDefault: ch.bg,
                scenes: ch.outro_lose || [],
                kind: "outro_lose",
                chapter: ch,
            });
        }
        return true;
    }

    // =========================================================================
    // SẢNH TACTICAL ARCADE + TOP 5 LEADERBOARD + NGĂN BỘ LỌC / MODIFIER
    // =========================================================================
    function syncCtrlBarUi() {
        const btnBgm = document.getElementById("arcBgmToggleBtn");
        const nowEl = document.getElementById("arcBgmNowTxt");
        const sl = document.getElementById("arcBgmVolSlider");
        const pct = document.getElementById("arcBgmVolPct");
        const btnCi = document.getElementById("arcCutInToggleBtn");
        const crownEl = document.getElementById("arcCrownHost");
        const dailyEl = document.getElementById("arcDailyPill");

        const tKey = MODE_BGM_MAP[activeMode] || "bgm_quiz";
        const tr = ARC_BGM_TRACKS[tKey] || ARC_BGM_TRACKS.bgm_quiz;
        if (btnBgm) {
            btnBgm.classList.toggle("off", !arcadeBgmEnabled);
            btnBgm.innerHTML = `${ico("icon_arcade_bgm")} <span>BGM: <strong>${arcadeBgmEnabled ? "BẬT" : "TẮT"}</strong></span>`;
        }
        if (nowEl) nowEl.textContent = arcadeBgmEnabled ? `${tr.title} · ${tr.artist}` : "Nhạc game đang tắt";
        const vPct = Math.round(arcadeBgmVolume * 100);
        if (sl) sl.value = String(vPct);
        if (pct) pct.textContent = `${vPct}%`;
        if (btnCi) {
            btnCi.classList.toggle("off", !arcadeCutInEnabled);
            btnCi.innerHTML = `⚡ <span>EX Cut-In: <strong>${arcadeCutInEnabled ? "BẬT" : "TẮT"}</strong></span>`;
        }
        if (crownEl) {
            crownEl.innerHTML = campaignState.crownUnlocked
                ? `<span class="arc41-crown-badge" title="Đã hoàn tất Chiến Dịch 6 Chương MBV Elmo">👑 VƯƠNG MIỆN CHIẾN DỊCH</span>`
                : "";
        }
        if (dailyEl) {
            dailyState = loadDailyState();
            dailyEl.innerHTML = `${ico("hud_trophy")} Thưởng ngày: ${dailyState.claims}/${DAILY_MAX_CLAIMS}`;
        }
    }

    function returnToHub() {
        stopAllGameTimers();
        stopAllAudioClean();
        closeCutInOverlay(false);
        arcadePaused = false;
        activeCampaignCtx = null;
        vnState = null;
        currentView = "hub";
        renderTacticalHub();
        syncArcadeBgmPlayback();
    }

    function getPersonalStatsForMode(mKey) {
        if (mKey === "voice") return [
            `BEST ${dailyState.bestVoiceScore ? dailyState.bestVoiceScore.toLocaleString("vi-VN") : "0"}`,
            `STREAK ${dailyState.bestVoiceStreak || 0}`,
        ];
        if (mKey === "silhouette") return [
            `BEST ${dailyState.bestSilScore ? dailyState.bestSilScore.toLocaleString("vi-VN") : "0"}`,
            `STREAK ${dailyState.bestSilStreak || 0}`,
        ];
        if (mKey === "hack") return [
            `ĐÃ PHÁ ${dailyState.bestHackWins || 0} MÁY`,
            `4 CẤP FALLOUT 4`,
        ];
        if (mKey === "memory") return [
            `BEST ${dailyState.bestMemMs ? (dailyState.bestMemMs / 1000).toFixed(1) + "s" : "—"}`,
            `${mCfg.sizeKey.toUpperCase()} · ${mCfg.pool.toUpperCase()}`,
        ];
        if (mKey === "2048") return [
            `BEST ${dailyState.best2048 ? dailyState.best2048.toLocaleString("vi-VN") : "0"}`,
            `MỐC MAX ${dailyState.best2048Tile || 0}`,
        ];
        return [
            `BEST ${dailyState.bestCafe ? dailyState.bestCafe.toLocaleString("vi-VN") : "0"}`,
            `ĐƠN MAX ${dailyState.bestCafeServed || 0}`,
        ];
    }

    function renderConfigDrawerHtml() {
        const meta = MODE_META[activeMode] || MODE_META.voice;
        const modOpen = isModifierUnlocked(activeMode);
        const ownedCnt = (typeof window.__elmoGetOwnedDollIds === "function" ? window.__elmoGetOwnedDollIds() : []).length;
        let bodyHtml = "";

        if (activeMode === "voice") {
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Bộ lọc bể giọng (Pool Filter)</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${vCfg.poolFilter === "gfl2" ? "active" : ""}" data-cfg="vpool" data-val="gfl2">GFL2 (Tàu Elmo)</button>
                        <button type="button" class="arc41-chip ${vCfg.poolFilter === "gfl1" ? "active" : ""}" data-cfg="vpool" data-val="gfl1">GFL1</button>
                        <button type="button" class="arc41-chip ${vCfg.poolFilter === "owned" ? "active" : ""}" data-cfg="vpool" data-val="owned" ${ownedCnt < 6 ? "disabled" : ""}>Đội Hình Của Tôi (${ownedCnt})</button>
                        <button type="button" class="arc41-chip ${vCfg.poolFilter === "all165" ? "active" : ""}" data-cfg="vpool" data-val="all165">Tất Cả 165 (×1.5đ)</button>
                    </div>
                </div>
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Bậc Độ Khó Tự Do</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${vCfg.diffPreset === "easy" ? "active" : ""}" data-cfg="vdiff" data-val="easy">Dễ (4đá · 25s · Gợi ý · ∞)</button>
                        <button type="button" class="arc41-chip ${vCfg.diffPreset === "normal" ? "active" : ""}" data-cfg="vdiff" data-val="normal">Chuẩn (4đá · 15s · 3 lần)</button>
                        <button type="button" class="arc41-chip ${vCfg.diffPreset === "hard" ? "active" : ""}" data-cfg="vdiff" data-val="hard">Khó (6đá · 10s · 2 lần)</button>
                    </div>
                </div>
                ${modOpen ? `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">⚙️ Modifier Nâng Cao (Đã mở khóa ${meta.chapterCode})</span>
                    <div class="arc41-chip-row">
                        ${[5, 10, 15, 20].map((n) => `<button type="button" class="arc41-chip ${vCfg.qCount === n ? "active" : ""}" data-cfg="vq" data-val="${n}">${n} câu</button>`).join("")}
                    </div>
                    <div class="arc41-chip-row">
                        ${[[0, "∞ Mạng"], [3, "3 Mạng"], [1, "1 Mạng (Sudden)"]].map(([v, l]) => `<button type="button" class="arc41-chip ${vCfg.livesMax === v ? "active" : ""}" data-cfg="vlives" data-val="${v}">${l}</button>`).join("")}
                    </div>
                    <div class="arc41-chip-row">
                        ${[[0, "0 EX"], [1, "1 EX"], [2, "2 EX"], [3, "3 EX"]].map(([v, l]) => `<button type="button" class="arc41-chip ${vCfg.helpBudget === v ? "active" : ""}" data-cfg="vhelp" data-val="${v}">${l}</button>`).join("")}
                    </div>
                </div>` : `<div class="arc41-mod-locked-box">🔒 <strong>Modifier Nâng Cao đang khóa:</strong> Hoàn thành <strong>${meta.chapterCode}</strong> trong Chiến Dịch (hoặc bật <code>TGM</code>) để mở tinh chỉnh số câu, số mạng và giới hạn EX!</div>`}
            `;
        } else if (activeMode === "silhouette") {
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Bộ lọc Kho Khí Tài</span>
                    <div class="arc41-chip-row">
                        ${[
                            ["all", "Tất Cả Súng"], ["fallout", "Vũ Trụ Fallout"], ["gfl", "Quân Sự / GFL"],
                            ["ar", "AR"], ["smg", "SMG"], ["sniper", "Sniper"], ["shotgun", "Shotgun"], ["pistol", "Pistol"],
                        ].map(([k, l]) => `<button type="button" class="arc41-chip ${sCfg.poolFilter === k ? "active" : ""}" data-cfg="spool" data-val="${k}">${l}</button>`).join("")}
                    </div>
                </div>
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Bậc Độ Khó Tự Do</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${sCfg.diffPreset === "easy" ? "active" : ""}" data-cfg="sdiff" data-val="easy">Dễ (Bóng nguyên · Gợi ý · 4đá)</button>
                        <button type="button" class="arc41-chip ${sCfg.diffPreset === "normal" ? "active" : ""}" data-cfg="sdiff" data-val="normal">Chuẩn (Ẩn gợi ý · Nhiễu cùng loại)</button>
                        <button type="button" class="arc41-chip ${sCfg.diffPreset === "hard" ? "active" : ""}" data-cfg="sdiff" data-val="hard">Khó (Xoay/Phóng · 10s · 6đá)</button>
                    </div>
                </div>
                ${modOpen ? `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">⚙️ Modifier Nâng Cao (${meta.chapterCode})</span>
                    <div class="arc41-chip-row">
                        ${[5, 10, 15, 20].map((n) => `<button type="button" class="arc41-chip ${sCfg.qCount === n ? "active" : ""}" data-cfg="sq" data-val="${n}">${n} câu</button>`).join("")}
                    </div>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${sCfg.rotFlip ? "active" : ""}" data-cfg="srot" data-val="toggle">Xoay &amp; Lật bóng: ${sCfg.rotFlip ? "BẬT" : "TẮT"}</button>
                        <button type="button" class="arc41-chip ${sCfg.zoomCrop ? "active" : ""}" data-cfg="szoom" data-val="toggle">Phóng cận 1 góc: ${sCfg.zoomCrop ? "BẬT" : "TẮT"}</button>
                    </div>
                </div>` : `<div class="arc41-mod-locked-box">🔒 Hoàn thành <strong>${meta.chapterCode}</strong> trong Chiến Dịch (hoặc bật <code>TGM</code>) để mở tinh chỉnh Xoay/Phóng cận &amp; số câu!</div>`}
            `;
        } else if (activeMode === "hack") {
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">4 Bậc Terminal Fallout 4</span>
                    <div class="arc41-chip-row">
                        ${[
                            ["novice", "Novice (5 chữ)"], ["advanced", "Advanced (7 chữ)"],
                            ["expert", "Expert (9 chữ)"], ["master", "Master (11 chữ)"],
                        ].map(([k, l]) => `<button type="button" class="arc41-chip ${hCfg.diff === k ? "active" : ""}" data-cfg="hdiff" data-val="${k}">${l}</button>`).join("")}
                    </div>
                </div>
                ${modOpen ? `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">⚙️ Modifier RobCo (${meta.chapterCode})</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${hCfg.useClock ? "active" : ""}" data-cfg="hclock" data-val="toggle">Đồng hồ 120s: ${hCfg.useClock ? "BẬT" : "TẮT"}</button>
                        <button type="button" class="arc41-chip ${hCfg.intAssist ? "active" : ""}" data-cfg="hint" data-val="toggle">INT Assist (Sáng ngoặc): ${hCfg.intAssist ? "BẬT" : "TẮT"}</button>
                    </div>
                </div>` : `<div class="arc41-mod-locked-box">🔒 Hoàn thành <strong>${meta.chapterCode}</strong> để mở công tắc Đồng Hồ &amp; INT Assist!</div>`}
            `;
        } else if (activeMode === "memory") {
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Bộ lọc Bể Chibi</span>
                    <div class="arc41-chip-row">
                        ${[["gfl2", "GFL2"], ["gfl1", "GFL1"], ["mixed", "Hỗn Hợp"]].map(([k, l]) => `<button type="button" class="arc41-chip ${mCfg.pool === k ? "active" : ""}" data-cfg="mpool" data-val="${k}">${l}</button>`).join("")}
                    </div>
                </div>
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Cỡ Bàn Thẻ 3D</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${mCfg.sizeKey === "3x4" ? "active" : ""}" data-cfg="msize" data-val="3x4">Dễ 3×4 (6 cặp)</button>
                        <button type="button" class="arc41-chip ${mCfg.sizeKey === "4x4" ? "active" : ""}" data-cfg="msize" data-val="4x4">Chuẩn 4×4 (8 cặp)</button>
                        <button type="button" class="arc41-chip ${mCfg.sizeKey === "4x6" ? "active" : ""}" data-cfg="msize" data-val="4x6" ${!modOpen ? "disabled" : ""}>Khó 4×6 Giới Hạn Lượt ${!modOpen ? "🔒" : ""}</button>
                    </div>
                </div>
            `;
        } else if (activeMode === "2048") {
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">3 Chế Độ Elmo 2048</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${g2048Cfg.mode === "classic" ? "active" : ""}" data-cfg="g2048m" data-val="classic">Cổ Điển 4×4</button>
                        <button type="button" class="arc41-chip ${g2048Cfg.mode === "locked_crate" ? "active" : ""}" data-cfg="g2048m" data-val="locked_crate">Kẹt Kho (Ô 🔒 Hòm Đạn)</button>
                        <button type="button" class="arc41-chip ${g2048Cfg.mode === "speedrun" ? "active" : ""}" data-cfg="g2048m" data-val="speedrun" ${!modOpen ? "disabled" : ""}>Speedrun 512 / 120s ${!modOpen ? "🔒" : ""}</button>
                    </div>
                </div>
            `;
        } else {
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">3 Ca Trực Café Zucchero</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${cafeCfg.diff === "easy" ? "active" : ""}" data-cfg="cafed" data-val="easy">Ca Sáng (6 đơn · 60s)</button>
                        <button type="button" class="arc41-chip ${cafeCfg.diff === "normal" ? "active" : ""}" data-cfg="cafed" data-val="normal">Ca Chiều (10 đơn · 65s)</button>
                        <button type="button" class="arc41-chip ${cafeCfg.diff === "hard" ? "active" : ""}" data-cfg="cafed" data-val="hard" ${!modOpen ? "disabled" : ""}>Giờ Cao Điểm VIP (14 đơn) ${!modOpen ? "🔒" : ""}</button>
                    </div>
                </div>
            `;
        }

        return `
            <div class="arc41-drawer-backdrop ${configDrawerOpen ? "open" : ""}" id="arcDrawerBackdrop">
                <div class="arc41-drawer">
                    <div class="arc41-drawer-head">
                        <div class="arc41-drawer-title">⚙️ BỘ LỌC &amp; MODIFIER // ${esc(meta.label)}</div>
                        <button type="button" class="arc41-hud-btn" id="btnCloseDrawer">✕ ĐÓNG</button>
                    </div>
                    ${bodyHtml}
                    <div style="margin-top:auto;padding-top:12px;border-top:2px solid rgba(248,250,252,0.2);display:flex;justify-content:flex-end;gap:10px;">
                        <button type="button" class="arc41-cta-main" id="btnDrawerStart"><span>▶ VÀO TRẬN TỰ DO</span></button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderTacticalHub() {
        const body = document.getElementById("arcStageBody");
        const root = document.getElementById("arc41Root");
        if (!body || !root) return;
        dailyState = loadDailyState();
        const camp = getCampaignData();
        const chapters = camp ? camp.chapters : [];

        // In Campaign mode, sync activeMode to the selected chapter's game
        if (hubPlayStyle === "campaign" && chapters[selectedChapterIdx]) {
            const chMode = GAME_ID_MAP[chapters[selectedChapterIdx].game_id];
            if (chMode) activeMode = chMode;
        }
        const meta = MODE_META[activeMode] || MODE_META.voice;
        root.style.setProperty("--a-accent", meta.accent);
        root.style.setProperty("--a-accent-ink", meta.accentInk);
        syncCtrlBarUi();

        const selCh = chapters[selectedChapterIdx] || null;
        const selBgUrl = (hubPlayStyle === "campaign" && selCh && VN_BG_MAP[selCh.bg])
            ? VN_BG_MAP[selCh.bg]
            : (VN_BG_MAP[meta.bgKey] || VN_BG_MAP.bg_comms);

        const modUnlocked = isModifierUnlocked(activeMode);
        const lb = buildTop5Leaderboard(activeMode);
        const [statBest, statSub] = getPersonalStatsForMode(activeMode);

        // Campaign 6-chapter strip HTML
        let campaignStripHtml = "";
        if (hubPlayStyle === "campaign") {
            const chNodes = chapters.map((c, idx) => {
                const unl = isChapterUnlocked(c.chapter_num);
                const clr = campaignState.cleared[c.id];
                const isAct = idx === selectedChapterIdx;
                return `<button type="button" class="arc41-ch-node ${unl ? "unlocked" : "locked"} ${clr ? "cleared" : ""} ${isAct ? "active" : ""}" data-ch-idx="${idx}" ${!unl ? "disabled" : ""}>
                    <span>${esc(c.code.replace(" FINALE", ""))}</span>
                    ${clr ? `<span class="arc41-ch-rank">✓ ${clr.rank}</span>` : `<span style="font-size:10px;opacity:0.8;">${unl ? "MỞ" : "🔒"}</span>`}
                </button>`;
            }).join("");

            const failsHere = selCh ? Number(campaignState.fails[selCh.id] || 0) : 0;
            const can404 = Boolean(selCh && failsHere >= 2 && selCh.stage_config && selCh.stage_config.easy_assist);
            campaignStripHtml = `
                <div class="arc41-ch-strip">${chNodes || `<span style="font-family:var(--a-mono);font-size:12px;color:#94a3b8;">Đang nạp 6 Chương Chiến Dịch...</span>`}</div>
                ${selCh ? `
                <div class="arc41-ch-epilogue-row">
                    <div>
                        <div class="arc41-ch-story-title">${esc(selCh.code)}: ${esc(selCh.title)}</div>
                        <div class="arc41-ch-story-sub">📍 ${esc(selCh.location)} · ${esc((selCh.stage_config && selCh.stage_config.twist_label) || "")}</div>
                    </div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        ${can404 ? `<button type="button" class="arc41-hud-btn" id="btnHubStart404" style="border-color:#38bdf8;color:#7dd3fc;">🛡️ [404 Hỗ Trợ — Chế độ Cốt Truyện]</button>` : ""}
                        ${campaignState.crownUnlocked ? `<button type="button" class="arc41-hud-btn" id="btnHubReplayEpilogue" style="border-color:#facc15;color:#fde047;">👑 Xem Lại Hồi Kết</button>` : ""}
                    </div>
                </div>` : ""}
            `;
        }

        const gameBtnsHtml = MODE_ORDER.map((mk, idx) => {
            const m = MODE_META[mk];
            const isAct = mk === activeMode;
            const chObj = chapters[idx];
            const chUnl = hubPlayStyle === "campaign" ? (chObj ? isChapterUnlocked(chObj.chapter_num) : true) : true;
            return `<button type="button" class="arc41-game-btn ${isAct ? "active" : ""}" data-hub-mode="${mk}" style="--item-accent:${m.accent};${!chUnl ? "opacity:0.48;" : ""}">
                <span class="arc41-game-left">
                    <span class="arc41-game-num">${m.num}</span>
                    <span class="arc41-game-title">${esc(m.label)}</span>
                </span>
                <span class="arc41-game-tag">// ${esc(m.tag)}${!chUnl ? " 🔒" : ""}</span>
            </button>`;
        }).join("");

        const modBtnLabel = hubPlayStyle === "campaign"
            ? (modUnlocked ? "⚙️ MODIFIER (ĐÃ MỞ)" : `🔒 MODIFIER · QUA ${meta.chapterCode}`)
            : (modUnlocked ? "⚙️ BỘ LỌC & MODIFIER" : `⚙️ BỘ LỌC (🔒 MOD QUA ${meta.chapterCode})`);

        body.innerHTML = `
            <div class="arc41-hub" style="--hub-bg:url('${esc(selBgUrl)}');">
                <div class="arc41-hub-bg"></div>
                <div class="arc41-hub-wedge"></div>
                <div class="arc41-hub-accent-stripe"></div>
                <div class="arc41-hub-halftone"></div>

                <div class="arc41-hub-left">
                    <div class="arc41-hub-kicker-row">
                        <span class="arc41-hub-kicker"><span>MBV ELMO // TACTICAL ARCADE</span></span>
                        <span class="arc41-hatch">//// ${hubPlayStyle === "campaign" ? "CHIẾN DỊCH 404" : "FREEPLAY MODE"}</span>
                    </div>

                    <div class="arc41-playmode-bar" role="tablist">
                        <button type="button" class="arc41-pm-btn ${hubPlayStyle === "campaign" ? "active" : ""}" data-pm="campaign">📖 CHIẾN DỊCH (6 CHƯƠNG)</button>
                        <button type="button" class="arc41-pm-btn ${hubPlayStyle === "freeplay" ? "active" : ""}" data-pm="freeplay">⚡ TỰ DO</button>
                    </div>

                    ${campaignStripHtml}

                    <nav class="arc41-game-list" aria-label="6 Mini-Game Elmo Tactical Arcade">
                        ${gameBtnsHtml}
                    </nav>

                    <div class="arc41-hub-actions">
                        <button type="button" class="arc41-cta-main" id="btnHubStartGame">
                            <span>▶ VÀO TRẬN</span>
                        </button>
                        <button type="button" class="arc41-cta-sec ${configDrawerOpen ? "open" : ""} ${!modUnlocked ? "locked" : ""}" id="btnHubConfig">
                            <span>${modBtnLabel}</span>
                        </button>
                    </div>
                </div>

                <div class="arc41-hub-right">
                    <img class="arc41-hub-doll-art" src="${esc(meta.leadFull)}" alt="" decoding="async">
                    <div class="arc41-hub-brief">
                        <div class="arc41-hub-brief-desc">${esc(meta.desc)}</div>
                        <div class="arc41-hub-stat-tags">
                            <span class="arc41-stag">${esc(statBest)}</span>
                            <span class="arc41-stag acc">${esc(statSub)}</span>
                        </div>
                    </div>

                    <div class="arc41-lb-box">
                        <div class="arc41-lb-head">
                            <span class="arc41-lb-title">🏆 TOP 5 HIGHSCORE SỐNG</span>
                            <span class="arc41-lb-sub">${esc(lb.sourceLabel)}</span>
                        </div>
                        <div class="arc41-lb-list">
                            ${lb.rows.map((r, i) => `
                                <div class="arc41-lb-row ${r.isPlayer ? "is-player" : ""}">
                                    <span class="arc41-lb-rk">#${i + 1}</span>
                                    <img class="arc41-lb-ava" src="${esc(r.avatar)}" alt="" decoding="async">
                                    <span class="arc41-lb-name">${esc(r.name)}</span>
                                    <span class="arc41-lb-val">${esc(r.displayVal)}</span>
                                </div>
                            `).join("")}
                        </div>
                    </div>
                </div>

                ${renderConfigDrawerHtml()}
            </div>
        `;

        // Bind Hub interactions
        body.querySelectorAll("[data-pm]").forEach((btn) => {
            btn.addEventListener("click", () => {
                hubPlayStyle = btn.dataset.pm === "freeplay" ? "freeplay" : "campaign";
                configDrawerOpen = false;
                renderTacticalHub();
            });
        });
        body.querySelectorAll("[data-ch-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.chIdx);
                if (Number.isFinite(idx)) {
                    selectedChapterIdx = idx;
                    renderTacticalHub();
                    syncArcadeBgmPlayback();
                }
            });
        });
        body.querySelectorAll("[data-hub-mode]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const mk = btn.dataset.hubMode;
                if (!MODE_META[mk]) return;
                if (hubPlayStyle === "campaign") {
                    const idx = MODE_ORDER.indexOf(mk);
                    if (idx >= 0 && isChapterUnlocked(idx + 1)) {
                        selectedChapterIdx = idx;
                        activeMode = mk;
                        renderTacticalHub();
                        syncArcadeBgmPlayback();
                    } else {
                        notify(`Hoàn thành Chương ${idx} trước để mở khóa Chương ${idx + 1} (hoặc chuyển sang TỰ DO)!`);
                    }
                } else {
                    activeMode = mk;
                    renderTacticalHub();
                    syncArcadeBgmPlayback();
                }
            });
        });

        const btnStart = document.getElementById("btnHubStartGame");
        if (btnStart) btnStart.addEventListener("click", () => {
            unlockArcadeBgmOnGesture();
            if (hubPlayStyle === "campaign") startSelectedCampaignChapter(false);
            else launchFreeplayGame(activeMode);
        });
        const btn404 = document.getElementById("btnHubStart404");
        if (btn404) btn404.addEventListener("click", () => {
            unlockArcadeBgmOnGesture();
            startSelectedCampaignChapter(true);
        });
        const btnEpi = document.getElementById("btnHubReplayEpilogue");
        if (btnEpi) btnEpi.addEventListener("click", () => {
            const c = getCampaignData();
            if (c && c.epilogue_scenes) {
                startVnSequence({
                    title: "HỒI KẾT TOÀN TÀU // PHIÊN TÒA CAFÉ ZUCCHERO",
                    accent: "#f59e0b",
                    bgDefault: "bg_zucchero",
                    scenes: c.epilogue_scenes,
                    kind: "epilogue",
                });
            }
        });
        const btnCfg = document.getElementById("btnHubConfig");
        if (btnCfg) btnCfg.addEventListener("click", () => {
            if (hubPlayStyle === "campaign") {
                hubPlayStyle = "freeplay";
            }
            configDrawerOpen = !configDrawerOpen;
            renderTacticalHub();
        });
        const btnCloseD = document.getElementById("btnCloseDrawer");
        if (btnCloseD) btnCloseD.addEventListener("click", () => { configDrawerOpen = false; renderTacticalHub(); });
        const dBack = document.getElementById("arcDrawerBackdrop");
        if (dBack) dBack.addEventListener("click", (e) => {
            if (e.target === dBack) { configDrawerOpen = false; renderTacticalHub(); }
        });
        const btnDStart = document.getElementById("btnDrawerStart");
        if (btnDStart) btnDStart.addEventListener("click", () => {
            configDrawerOpen = false;
            hubPlayStyle = "freeplay";
            launchFreeplayGame(activeMode);
        });

        // Bind Config / Filter / Modifier chips
        body.querySelectorAll("[data-cfg]").forEach((chip) => {
            chip.addEventListener("click", () => {
                const k = chip.dataset.cfg, val = chip.dataset.val;
                if (k === "vpool") vCfg.poolFilter = val;
                else if (k === "vdiff" && VOICE_DIFF_PRESETS[val]) {
                    vCfg.diffPreset = val;
                    Object.assign(vCfg, VOICE_DIFF_PRESETS[val]);
                } else if (k === "vq") vCfg.qCount = Number(val);
                else if (k === "vlives") vCfg.livesMax = Number(val);
                else if (k === "vhelp") vCfg.helpBudget = Number(val);
                else if (k === "spool") sCfg.poolFilter = val;
                else if (k === "sdiff" && SIL_DIFF_PRESETS[val]) {
                    sCfg.diffPreset = val;
                    Object.assign(sCfg, SIL_DIFF_PRESETS[val]);
                } else if (k === "sq") sCfg.qCount = Number(val);
                else if (k === "srot") sCfg.rotFlip = !sCfg.rotFlip;
                else if (k === "szoom") sCfg.zoomCrop = !sCfg.zoomCrop;
                else if (k === "hdiff") hCfg.diff = val;
                else if (k === "hclock") hCfg.useClock = !hCfg.useClock;
                else if (k === "hint") hCfg.intAssist = !hCfg.intAssist;
                else if (k === "mpool") mCfg.pool = val;
                else if (k === "msize") mCfg.sizeKey = val;
                else if (k === "g2048m") g2048Cfg.mode = val;
                else if (k === "cafed") cafeCfg.diff = val;
                renderTacticalHub();
            });
        });
    }



    // =========================================================================
    // FULL-STAGE PLAY SHELL (100% TOÀN KHUNG — XÓA CỘT PHẢI 30%!)
    // =========================================================================
    function renderPlayShell({ mode, hudMetrics = [], stageInnerHtml, canHelp = false, helpLeft = 0, helpTotal = 1, hideFab = false, ref = null, onHelp, onRestart }) {
        const body = document.getElementById("arcStageBody");
        const root = document.getElementById("arc41Root");
        if (!body || !root) return;
        const meta = MODE_META[mode] || MODE_META.voice;
        root.style.setProperty("--a-accent", meta.accent);
        root.style.setProperty("--a-accent-ink", meta.accentInk);

        const campBadge = activeCampaignCtx && activeCampaignCtx.chapter
            ? `<span class="arc41-hud-badge" style="background:#f8fafc;color:#0b0e14;">${esc(activeCampaignCtx.chapter.code)}${activeCampaignCtx.useEasyAssist ? " · 404" : ""}</span>`
            : "";

        const metricsHtml = hudMetrics.map(([lbl, val, idAttr]) =>
            `<span class="arc41-hud-stat">${esc(lbl)}: <strong${idAttr ? ` id="${idAttr}"` : ""}>${val}</strong></span>`
        ).join("");

        const refHtml = ref ? `
            <div class="arc41-ref-pill ${refCollapsed ? "collapsed" : ""}" id="arcRefPill" title="Bấm để thu gọn / mở Giám khảo">
                <img class="arc41-ref-ava" src="${esc(ref.chibi)}" alt="" decoding="async">
                <div style="min-width:0;">
                    <div class="arc41-ref-name">${esc(ref.name)}</div>
                    <div class="arc41-ref-txt">${esc(ref.line)}</div>
                </div>
            </div>` : "";

        const fabHtml = !hideFab ? `
            <button type="button" class="arc41-ex-fab" id="btnStageExFab" ${!canHelp || helpLeft <= 0 ? "disabled" : ""}>
                <span>⚡ EX · ${helpLeft}/${helpTotal}</span>
            </button>` : "";

        const pauseHtml = arcadePaused ? `
            <div class="arc41-pause-ov" id="arcPauseOv">
                <div class="arc41-pause-card">
                    <div class="arc41-hud-badge" style="align-self:center;">⏸ TẠM DỪNG</div>
                    <div style="font-family:var(--a-disp);font-size:22px;font-weight:900;color:#f8fafc;text-transform:uppercase;">${esc(meta.label)}</div>
                    <button type="button" class="arc41-cta-main" id="btnPauseResume"><span>▶ TIẾP TỤC</span></button>
                    <button type="button" class="arc41-cta-sec" id="btnPauseRestart"><span>↻ CHƠI LẠI</span></button>
                    <button type="button" class="arc41-cta-sec" id="btnPauseExit"><span>← VỀ SẢNH TACTICAL</span></button>
                </div>
            </div>` : "";

        body.innerHTML = `
            <div class="arc41-play">
                <div class="arc41-play-hud">
                    <div class="arc41-hud-left">
                        <span class="arc41-hud-badge">${esc(meta.num)} ${esc(meta.label)}</span>
                        ${campBadge}
                    </div>
                    <div class="arc41-hud-mid">${metricsHtml}</div>
                    <div class="arc41-hud-right">
                        <button type="button" class="arc41-hud-btn" id="btnStagePause">⏸ Tạm Dừng</button>
                        <button type="button" class="arc41-hud-btn" id="btnStageBackHub">← Sảnh</button>
                    </div>
                </div>
                <div class="arc41-play-body" id="arcPlayBodyInner">
                    ${refHtml}
                    ${stageInnerHtml}
                    ${fabHtml}
                </div>
                ${pauseHtml}
            </div>
        `;

        const refEl = document.getElementById("arcRefPill");
        if (refEl) refEl.addEventListener("click", () => {
            refCollapsed = !refCollapsed;
            refEl.classList.toggle("collapsed", refCollapsed);
        });
        const fab = document.getElementById("btnStageExFab");
        if (fab && typeof onHelp === "function") fab.addEventListener("click", () => onHelp());
        const bPause = document.getElementById("btnStagePause");
        if (bPause) bPause.addEventListener("click", () => toggleArcadePause(true));
        const bBack = document.getElementById("btnStageBackHub");
        if (bBack) bBack.addEventListener("click", () => returnToHub());

        const bRes = document.getElementById("btnPauseResume");
        if (bRes) bRes.addEventListener("click", () => toggleArcadePause(false));
        const bRst = document.getElementById("btnPauseRestart");
        if (bRst) bRst.addEventListener("click", () => {
            arcadePaused = false;
            if (typeof onRestart === "function") onRestart();
        });
        const bEx = document.getElementById("btnPauseExit");
        if (bEx) bEx.addEventListener("click", () => returnToHub());
    }

    function toggleArcadePause(nextState) {
        if (currentView !== "play" || cutInActive) return;
        arcadePaused = Boolean(nextState);
        if (arcadePaused) pauseActiveQuestionClock();
        else resumeActiveQuestionClock();
        renderActivePlayGame();
    }

    function launchCampaignStageGame(chapter, useEasyAssist = false) {
        stopAllGameTimers();
        stopAllAudioClean();
        closeCutInOverlay(false);
        arcadePaused = false;
        currentView = "play";
        const mKey = GAME_ID_MAP[chapter.game_id] || "voice";
        activeMode = mKey;
        activeCampaignCtx = { chapter, useEasyAssist: Boolean(useEasyAssist) };
        syncArcadeBgmPlayback();

        const sc = chapter.stage_config || {};
        const ea = (useEasyAssist && sc.easy_assist) ? sc.easy_assist : null;

        if (mKey === "voice") {
            startVoiceRun({
                poolFilter: sc.pool || "gfl2",
                qCount: sc.questions || 6,
                optCount: sc.options || 4,
                timeLimit: ea ? ea.time_per_q : (sc.time_per_q || 18),
                maxReplays: ea ? ea.max_replays : (sc.max_replays || 3),
                noHints: ea ? !ea.show_hints : !sc.show_hints,
                livesMax: ea ? 0 : 3,
                helpBudget: ea ? 3 : 2,
                passRatio: 0.6,
            });
        } else if (mKey === "silhouette") {
            startSilRun({
                poolFilter: sc.pool || "all",
                qCount: sc.questions || 8,
                optCount: sc.options || 4,
                timeLimit: ea ? ea.time_per_q : (sc.time_per_q || 15),
                sameCat: ea ? Boolean(ea.same_category_decoys) : Boolean(sc.same_category_decoys),
                noHints: ea ? !ea.show_hints : !sc.show_hints,
                rotFlip: false,
                zoomCrop: false,
                livesMax: ea ? 0 : 3,
                helpBudget: ea ? 3 : 2,
                passRatio: 0.6,
            });
        } else if (mKey === "hack") {
            const stages = Array.isArray(sc.stages) && sc.stages.length ? sc.stages.slice() : ["advanced", "expert"];
            initHackGame({
                stages,
                stageIdx: 0,
                useClock: true,
                timeLimit: ea ? ea.time_limit : (sc.time_limit || 120),
                extraAttempts: ea ? (ea.extra_attempts || 2) : 0,
                intAssist: ea ? Boolean(ea.int_assist) : Boolean(sc.int_assist),
            });
        } else if (mKey === "memory") {
            initMemoryGame({
                pool: sc.pool || "gfl2",
                sizeKey: sc.grid || "4x4",
                maxMoves: ea ? ea.max_moves : (sc.max_moves || 22),
                previewMs: ea ? (ea.preview_ms || 2500) : (sc.preview_ms || 0),
            });
        } else if (mKey === "2048") {
            init2048Game({
                mode: (ea && ea.locked_crates === 0) ? "classic" : (sc.mode || "locked_crate"),
                targetTile: ea ? ea.target_tile : (sc.target_tile || 512),
                lockedCrates: ea ? ea.locked_crates : (sc.locked_crates != null ? sc.locked_crates : 1),
            });
        } else {
            initCafeGame({
                diffKey: "normal",
                goal: ea ? ea.target_orders : (sc.target_orders || 10),
                timeSec: ea ? ea.time_limit : (sc.time_limit || 70),
                drainMult: ea ? (ea.patience_drain_mult || 0.65) : (sc.patience_drain_mult || 1.0),
                forceVips: Array.isArray(sc.vip_guests) ? sc.vip_guests : [],
            });
        }
    }

    function launchFreeplayGame(modeKey) {
        stopAllGameTimers();
        stopAllAudioClean();
        closeCutInOverlay(false);
        arcadePaused = false;
        activeCampaignCtx = null;
        currentView = "play";
        activeMode = modeKey;
        syncArcadeBgmPlayback();

        if (modeKey === "voice") startVoiceRun();
        else if (modeKey === "silhouette") startSilRun();
        else if (modeKey === "hack") initHackGame();
        else if (modeKey === "memory") initMemoryGame();
        else if (modeKey === "2048") init2048Game();
        else initCafeGame();
    }

    function calcRank(accPct, failedEarly) {
        if (failedEarly) return "B";
        if (accPct >= 90) return "S";
        if (accPct >= 75) return "A";
        return "B";
    }

    // =========================================================================
    // GAME 1: ĐOÁN GIỌNG T-DOLL (WAVEFORM + NGHE LẠI LỚN + ĐÁP ÁN TACTICAL)
    // =========================================================================
    function getVoicePool(poolFilter) {
        const pf = poolFilter || vCfg.poolFilter || "gfl2";
        let list = ALL_VOICE_DOLLS;
        if (pf === "gfl2") {
            list = ALL_VOICE_DOLLS.filter((d) => String(d.game_version || d.universe || "").toLowerCase().includes("gfl2") || String(d.id || "").startsWith("gfl2_") || String(d.id || "").startsWith("doll_"));
        } else if (pf === "gfl1") {
            list = ALL_VOICE_DOLLS.filter((d) => String(d.game_version || d.universe || "").toLowerCase().includes("gfl1") || String(d.id || "").startsWith("gfl1_"));
        } else if (pf === "owned") {
            const ownedSet = new Set(typeof window.__elmoGetOwnedDollIds === "function" ? window.__elmoGetOwnedDollIds() : []);
            const ow = ALL_VOICE_DOLLS.filter((d) => ownedSet.has(d.id));
            if (ow.length >= 6) list = ow;
        }
        return list.length >= 4 ? list : ALL_VOICE_DOLLS;
    }

    function startVoiceRun(overrideCfg = null) {
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        const c = overrideCfg || {
            poolFilter: vCfg.poolFilter,
            qCount: vCfg.qCount,
            optCount: vCfg.optCount,
            timeLimit: vCfg.timeLimit,
            maxReplays: vCfg.maxReplays,
            noHints: vCfg.noHints,
            livesMax: vCfg.livesMax,
            helpBudget: vCfg.helpBudget,
            passRatio: 0.6,
        };
        const tier = c.optCount >= 6 || c.timeLimit <= 10 ? "hard" : (c.noHints ? "normal" : "easy");
        vRun = {
            cfg: c,
            mult: c.poolFilter === "all165" ? 1.5 : (c.optCount >= 6 ? 1.35 : (c.noHints ? 1.15 : 1.0)),
            totalTarget: c.qCount,
            qIndex: 0,
            correct: 0,
            streak: 0,
            bestStreak: 0,
            score: 0,
            livesMax: c.livesMax,
            livesLeft: c.livesMax,
            helpBudget: c.helpBudget,
            helpLeft: c.helpBudget,
            usedAudienceIds: new Set(),
            recentIds: [],
            ref: ElmoAudienceEngine.pickReferee(tier),
            current: null,
            answered: false,
            finished: false,
            failedLives: false,
            wavePlaying: false,
        };
        nextVoiceQuestion();
    }

    function playCurrentVoiceAudio(isReplay = false) {
        if (!vRun || !vRun.current) return;
        const cur = vRun.current;
        if (isReplay && cur.replaysLeft <= 0) {
            notify("Đã hết lượt nghe lại cho câu này!");
            return;
        }
        if (isReplay && cur.replaysLeft < 90) cur.replaysLeft -= 1;
        const url = cur.voiceUrl;
        if (url && typeof window.__elmoPlayTdollVoice === "function") {
            if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
            vRun.wavePlaying = true;
            const wf = document.getElementById("arcVoiceWave");
            if (wf) wf.classList.add("playing");
            window.__elmoPlayTdollVoice(url, null, () => {
                if (vRun) vRun.wavePlaying = false;
                const wf2 = document.getElementById("arcVoiceWave");
                if (wf2) wf2.classList.remove("playing");
            });
            setTimeout(() => {
                if (vRun) vRun.wavePlaying = false;
                const wf3 = document.getElementById("arcVoiceWave");
                if (wf3) wf3.classList.remove("playing");
            }, 3400);
        }
        const repBtn = document.getElementById("btnVoiceReplay");
        if (repBtn) {
            repBtn.innerHTML = cur.replaysLeft >= 90 ? "<span>▶ NGHE LẠI (∞)</span>" : `<span>▶ NGHE LẠI (${cur.replaysLeft})</span>`;
            if (cur.replaysLeft <= 0) repBtn.disabled = true;
        }
    }

    function startVoiceCountdown() {
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        if (!vRun || vRun.answered || vRun.finished || !vRun.cfg.timeLimit || !vRun.current) return;
        vTimer = setInterval(() => {
            if (currentView !== "play" || activeMode !== "voice" || !vRun || vRun.answered || vRun.finished || !vRun.current) {
                clearInterval(vTimer); vTimer = null; return;
            }
            if (arcadePaused || cutInActive) return;
            const cur = vRun.current;
            cur.timeLeft = Math.max(0, Math.round((cur.timeLeft - 0.1) * 10) / 10);
            const fill = document.getElementById("arcVoiceTimerFill");
            const txt = document.getElementById("arcVoiceTimerHud");
            const pct = Math.min(100, Math.round((cur.timeLeft / Math.max(1, cur.timeMax)) * 100));
            if (fill) {
                fill.style.width = `${pct}%`;
                fill.classList.toggle("low", pct <= 30);
                fill.classList.toggle("warn", pct > 30 && pct <= 60);
            }
            if (txt) txt.textContent = `${cur.timeLeft.toFixed(1)}s`;
            if (cur.timeLeft <= 0) {
                clearInterval(vTimer); vTimer = null;
                submitVoiceAnswer("__timeout__");
            }
        }, 100);
    }

    function nextVoiceQuestion() {
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        if (!vRun) return;
        const pool = getVoicePool(vRun.cfg.poolFilter);
        vRun.qIndex += 1;
        vRun.answered = false;
        ElmoAudienceEngine.setRefereeMood(vRun.ref, vRun.streak >= 2 ? "streak" : "start");
        let cands = pool.filter((d) => !vRun.recentIds.includes(d.id));
        if (!cands.length) { vRun.recentIds = []; cands = pool; }
        const target = pickOne(cands);
        vRun.recentIds.push(target.id);
        if (vRun.recentIds.length > Math.min(20, pool.length - 1)) vRun.recentIds.shift();

        const distractors = shuffle(pool.filter((d) => d.id !== target.id)).slice(0, Math.max(1, vRun.cfg.optCount - 1));
        vRun.current = {
            target,
            voiceUrl: getDollVoiceUrl(target, true),
            options: shuffle([target].concat(distractors)),
            eliminatedIds: new Set(),
            chosenId: null,
            forceShowHint: false,
            replaysLeft: vRun.cfg.maxReplays,
            timeMax: vRun.cfg.timeLimit || 0,
            timeLeft: vRun.cfg.timeLimit || 0,
            startedAt: Date.now(),
        };
        renderVoiceQuiz();
        playCurrentVoiceAudio(false);
        startVoiceCountdown();
    }

    function submitVoiceAnswer(chosenId) {
        if (!vRun || vRun.answered || !vRun.current) return;
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        vRun.answered = true;
        vRun.current.chosenId = chosenId;
        const ok = chosenId === vRun.current.target.id;
        recordAch("arcade_play", "voice_quiz");

        if (ok) {
            vRun.correct += 1;
            vRun.streak += 1;
            if (vRun.streak > vRun.bestStreak) vRun.bestStreak = vRun.streak;
            const timeBonus = vRun.current.timeMax ? Math.round((vRun.current.timeLeft / vRun.current.timeMax) * 200) : 100;
            vRun.score += Math.round((400 + timeBonus + vRun.streak * 60) * vRun.mult);
            recordAch("arcade_total_correct", 1);
            recordAch("quiz_voice_streak", vRun.streak);
            playMiniTone(true);
            ElmoAudienceEngine.setRefereeMood(vRun.ref, "streak");
        } else {
            vRun.streak = 0;
            if (vRun.livesMax > 0) vRun.livesLeft = Math.max(0, vRun.livesLeft - 1);
            playMiniTone(false);
            ElmoAudienceEngine.setRefereeMood(vRun.ref, "lose");
        }

        if (vRun.score > dailyState.bestVoiceScore || vRun.bestStreak > dailyState.bestVoiceStreak) {
            dailyState.bestVoiceScore = Math.max(dailyState.bestVoiceScore, vRun.score);
            dailyState.bestVoiceStreak = Math.max(dailyState.bestVoiceStreak, vRun.bestStreak);
            saveDailyState(dailyState);
        }

        const outOfLives = vRun.livesMax > 0 && vRun.livesLeft <= 0;
        const doneAll = vRun.qIndex >= vRun.totalTarget;
        if (outOfLives || doneAll) {
            vRun.finished = true;
            vRun.failedLives = outOfLives;
            const acc = Math.round((vRun.correct / Math.max(1, vRun.totalTarget)) * 100);
            const rank = calcRank(acc, outOfLives);
            if (!outOfLives) {
                dailyState.bestVoiceRank = rank;
                saveDailyState(dailyState);
            }
            if (activeCampaignCtx) {
                const won = !outOfLives && (vRun.correct / Math.max(1, vRun.totalTarget)) >= (vRun.cfg.passRatio || 0.6);
                setTimeout(() => finishCampaignStage(won, rank, vRun.score), 950);
            } else if (!outOfLives && acc >= 60) {
                claimDailyReward(`Đoán Giọng Hạng ${rank} (${vRun.score}đ)`);
            }
        }
        renderVoiceQuiz();
    }

    function applyVoiceAudienceHelp() {
        if (cutInActive || arcadePaused || !vRun || vRun.answered || vRun.helpLeft <= 0 || !vRun.current) return;
        vRun.helpLeft -= 1;
        const cur = vRun.current;
        const help = ElmoAudienceEngine.summonAudience("", vRun.usedAudienceIds, true);
        const gid = help.group.id;
        help.shortTag = gid === "cafe" ? "⏱ +6S · MỞ GỢI Ý" : (gid === "sniper" ? "🎯 XÓA 2 ĐÁP ÁN" : "⚡ LỌC 2 NHIỄU");

        showSkillCutIn(help, () => {
            if (!vRun || vRun.current !== cur || vRun.answered) return;
            const wrongs = cur.options.filter((o) => o.id !== cur.target.id && !cur.eliminatedIds.has(o.id));
            shuffle(wrongs).slice(0, 2).forEach((w) => cur.eliminatedIds.add(w.id));
            if (gid === "cafe" || gid === "idol") cur.timeLeft = Math.min(cur.timeMax + 6, cur.timeLeft + 6);
            cur.forceShowHint = true;
            renderVoiceQuiz();
        });
    }

    function renderVoiceQuiz() {
        if (!vRun) return;
        const meta = MODE_META.voice;
        if (vRun.finished && !activeCampaignCtx) {
            const acc = Math.round((vRun.correct / Math.max(1, vRun.totalTarget)) * 100);
            const rank = calcRank(acc, vRun.failedLives);
            renderPlayShell({
                mode: "voice",
                hudMetrics: [["ĐIỂM", vRun.score.toLocaleString("vi-VN")], ["CHUỖI", vRun.bestStreak]],
                ref: vRun.ref,
                hideFab: true,
                stageInnerHtml: `<div class="arc41-res-wrap"><div class="arc41-res-card">
                    <div class="arc41-hud-badge">TỔNG KẾT ĐOÁN GIỌNG</div>
                    <div class="arc41-res-rank">${vRun.failedLives ? "FAIL" : `HẠNG ${rank}`}</div>
                    <div class="arc41-res-grid">
                        <div class="arc41-res-kv">ĐIỂM SỐ<strong>${vRun.score.toLocaleString("vi-VN")}</strong></div>
                        <div class="arc41-res-kv">CHÍNH XÁC<strong>${vRun.correct}/${vRun.totalTarget} (${acc}%)</strong></div>
                        <div class="arc41-res-kv">CHUỖI MAX<strong>${vRun.bestStreak}</strong></div>
                    </div>
                    <div class="arc41-hub-actions" style="justify-content:center;">
                        <button type="button" class="arc41-cta-main" id="btnVoiceAgain"><span>↻ CHƠI LẠI</span></button>
                        <button type="button" class="arc41-cta-sec" id="btnVoiceToHub"><span>← VỀ SẢNH</span></button>
                    </div>
                </div></div>`,
                onRestart: () => startVoiceRun(),
            });
            const ba = document.getElementById("btnVoiceAgain"); if (ba) ba.addEventListener("click", () => startVoiceRun());
            const bh = document.getElementById("btnVoiceToHub"); if (bh) bh.addEventListener("click", () => returnToHub());
            return;
        }

        const cur = vRun.current;
        if (!cur) return;
        const showHint = !vRun.cfg.noHints || cur.forceShowHint || vRun.answered;
        const pct = cur.timeMax ? Math.min(100, Math.round((cur.timeLeft / cur.timeMax) * 100)) : 100;
        const waveBars = Array.from({ length: 20 }, (_, i) => {
            const h = 18 + ((i * 19 + 11) % 38);
            return `<span class="arc41-wbar" style="--wh:${h}px;animation-delay:${(i * 0.05).toFixed(2)}s;"></span>`;
        }).join("");

        const optsHtml = cur.options.map((d, idx) => {
            const isElim = cur.eliminatedIds.has(d.id);
            let cls = "";
            if (vRun.answered) {
                if (d.id === cur.target.id) cls = "correct";
                else if (d.id === cur.chosenId) cls = "wrong";
            } else if (isElim) cls = "elim";
            return `<button type="button" class="arc41-opt-btn ${cls}" data-vopt="${esc(d.id)}" ${vRun.answered || isElim ? "disabled" : ""}>
                <span class="arc41-opt-idx">${String.fromCharCode(65 + idx)}</span>
                <span>${esc(d.name)}${vRun.answered && d.id === cur.target.id ? " ✓" : ""}</span>
            </button>`;
        }).join("");

        const livesStr = vRun.livesMax > 0 ? "❤".repeat(vRun.livesLeft) + "♡".repeat(Math.max(0, vRun.livesMax - vRun.livesLeft)) : "∞";
        const stageHtml = `
            <div class="arc41-voice-stage" style="background-image:url('${esc(VN_BG_MAP[meta.bgKey])}');">
                <div class="arc41-wave-deck">
                    <div class="arc41-waveform ${vRun.wavePlaying ? "playing" : ""}" id="arcVoiceWave">${waveBars}</div>
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;">
                        <button type="button" class="arc41-cta-main" id="btnVoiceReplay" ${cur.replaysLeft <= 0 && !vRun.answered ? "disabled" : ""}>
                            <span>▶ NGHE LẠI (${cur.replaysLeft >= 90 ? "∞" : cur.replaysLeft})</span>
                        </button>
                        ${vRun.answered && !vRun.finished ? `<button type="button" class="arc41-cta-sec" id="btnVoiceNext"><span>CÂU TIẾP THEO →</span></button>` : ""}
                    </div>
                    ${showHint ? `<div style="font-family:var(--a-mono);font-size:12px;color:#fde68a;">
                        GỢI Ý: <strong>${esc(getDollGameTag(cur.target))}</strong> · Lớp: <strong>${esc(cur.target.weapon_class || cur.target.role || "Tactical")}</strong>
                    </div>` : `<div style="font-family:var(--a-mono);font-size:11.5px;color:#94a3b8;">//// KÊNH VÔ TUYẾN BỊ NHIỄU — CHỌN ĐÚNG MẬT DANH T-DOLL</div>`}
                </div>
                ${cur.timeMax ? `<div class="arc41-timer-rail"><div class="arc41-timer-fill" id="arcVoiceTimerFill" style="width:${pct}%;"></div></div>` : ""}
                <div class="arc41-opt-grid ${cur.options.length >= 6 ? "cols-3" : ""}">${optsHtml}</div>
            </div>
        `;

        renderPlayShell({
            mode: "voice",
            hudMetrics: [
                ["CÂU", `${vRun.qIndex}/${vRun.totalTarget}`],
                ["ĐIỂM", vRun.score.toLocaleString("vi-VN")],
                ["CHUỖI", vRun.streak],
                ["MẠNG", livesStr],
                ...(cur.timeMax ? [["GIỜ", `${cur.timeLeft.toFixed(1)}s`, "arcVoiceTimerHud"]] : []),
            ],
            ref: vRun.ref,
            canHelp: !vRun.answered && vRun.helpLeft > 0,
            helpLeft: vRun.helpLeft,
            helpTotal: vRun.helpBudget,
            stageInnerHtml: stageHtml,
            onHelp: applyVoiceAudienceHelp,
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : startVoiceRun(),
        });

        const br = document.getElementById("btnVoiceReplay");
        if (br) br.addEventListener("click", () => playCurrentVoiceAudio(true));
        const bn = document.getElementById("btnVoiceNext");
        if (bn) bn.addEventListener("click", () => nextVoiceQuestion());
        document.querySelectorAll("[data-vopt]").forEach((btn) => {
            btn.addEventListener("click", () => submitVoiceAnswer(btn.dataset.vopt));
        });
    }

    // =========================================================================
    // GAME 2: SOI BÓNG VŨ KHÍ (BLUEPRINT X-RAY + LASER + DẤU MỘC CONFIRMED)
    // =========================================================================
    function shortWeaponTitle(w) {
        const raw = String(w.display_title || w.raw_heading || `Vũ khí #${w.id}`).trim();
        const part = raw.split("—")[0].trim();
        return part.length >= 4 ? part : raw;
    }
    function normalizeWeaponStem(w) {
        return shortWeaponTitle(w).toLowerCase()
            .replace(/^(?:cw|f4nv|mwii|mwiii|mw2019|mw2022|black ops 6|escape from boston|anotherone|select|capital wasteland|mojave|classic|the)\s+/g, "")
            .replace(/[^a-z0-9]+/g, " ").trim();
    }
    function isSilhouetteTrapPair(a, b) {
        if (!a || !b) return true;
        const idA = Number(a.id), idB = Number(b.id);
        if (idA === idB) return true;
        if (SILHOUETTE_CONFLICT_MAP.has(idA) && SILHOUETTE_CONFLICT_MAP.get(idA) === SILHOUETTE_CONFLICT_MAP.get(idB)) return true;
        const sA = normalizeWeaponStem(a), sB = normalizeWeaponStem(b);
        if (sA && sB && (sA === sB || (sA.length >= 6 && sB.includes(sA)) || (sB.length >= 6 && sA.includes(sB)))) return true;
        return false;
    }

    function getSilPool(poolFilter) {
        const pf = poolFilter || sCfg.poolFilter || "all";
        const base = SILHOUETTE_ALL_LOCAL_WEAPONS;
        let out = base;
        if (pf === "fallout") {
            out = base.filter((w) => ["fo1", "fo2", "fo3", "fnv", "fo4"].includes(String(w.universe || "").toLowerCase()));
        } else if (pf === "gfl") {
            out = base.filter((w) => Boolean(w.tdoll_name && String(w.tdoll_name).trim()) || ["gfl1", "gfl2"].includes(String(w.universe || "").toLowerCase()));
        } else if (pf === "ar") {
            out = base.filter((w) => String(w.category || "").toLowerCase() === "rifle");
        } else if (pf === "smg") {
            out = base.filter((w) => String(w.category || "").toLowerCase() === "smg");
        } else if (pf === "sniper") {
            out = base.filter((w) => String(w.category || "").toLowerCase() === "sniper");
        } else if (pf === "shotgun") {
            out = base.filter((w) => String(w.category || "").toLowerCase() === "shotgun");
        } else if (pf === "pistol") {
            out = base.filter((w) => String(w.category || "").toLowerCase() === "pistol");
        }
        return out.length >= 4 ? out : base;
    }

    function startSilRun(overrideCfg = null) {
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        const c = overrideCfg || {
            poolFilter: sCfg.poolFilter,
            qCount: sCfg.qCount,
            optCount: sCfg.optCount,
            timeLimit: sCfg.timeLimit,
            sameCat: sCfg.sameCat,
            noHints: sCfg.noHints,
            rotFlip: sCfg.rotFlip,
            zoomCrop: sCfg.zoomCrop,
            livesMax: sCfg.livesMax,
            helpBudget: sCfg.helpBudget,
            passRatio: 0.6,
        };
        const tier = c.optCount >= 6 || c.rotFlip ? "hard" : (c.noHints ? "normal" : "easy");
        sRun = {
            cfg: c,
            mult: c.rotFlip || c.zoomCrop ? 1.45 : (c.noHints ? 1.2 : 1.0),
            totalTarget: c.qCount,
            qIndex: 0,
            correct: 0,
            streak: 0,
            bestStreak: 0,
            score: 0,
            livesMax: c.livesMax,
            livesLeft: c.livesMax,
            helpBudget: c.helpBudget,
            helpLeft: c.helpBudget,
            usedAudienceIds: new Set(),
            recentIds: [],
            ref: ElmoAudienceEngine.pickReferee(tier),
            current: null,
            answered: false,
            finished: false,
            failedLives: false,
        };
        nextSilQuestion();
    }

    function startSilCountdown() {
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        if (!sRun || sRun.answered || sRun.finished || !sRun.cfg.timeLimit || !sRun.current) return;
        sTimer = setInterval(() => {
            if (currentView !== "play" || activeMode !== "silhouette" || !sRun || sRun.answered || sRun.finished || !sRun.current) {
                clearInterval(sTimer); sTimer = null; return;
            }
            if (arcadePaused || cutInActive) return;
            const cur = sRun.current;
            cur.timeLeft = Math.max(0, Math.round((cur.timeLeft - 0.1) * 10) / 10);
            const fill = document.getElementById("arcSilTimerFill");
            const txt = document.getElementById("arcSilTimerHud");
            const pct = Math.min(100, Math.round((cur.timeLeft / Math.max(1, cur.timeMax)) * 100));
            if (fill) {
                fill.style.width = `${pct}%`;
                fill.classList.toggle("low", pct <= 30);
                fill.classList.toggle("warn", pct > 30 && pct <= 60);
            }
            if (txt) txt.textContent = `${cur.timeLeft.toFixed(1)}s`;
            if (cur.timeLeft <= 0) {
                clearInterval(sTimer); sTimer = null;
                submitSilAnswer(-1);
            }
        }, 100);
    }

    function nextSilQuestion() {
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        if (!sRun) return;
        const pool = getSilPool(sRun.cfg.poolFilter);
        sRun.qIndex += 1;
        sRun.answered = false;
        ElmoAudienceEngine.setRefereeMood(sRun.ref, sRun.streak >= 2 ? "streak" : "start");
        let cands = pool.filter((w) => !sRun.recentIds.includes(w.id));
        if (!cands.length) { sRun.recentIds = []; cands = pool; }
        const target = pickOne(cands);
        sRun.recentIds.push(target.id);
        if (sRun.recentIds.length > Math.min(22, pool.length - 1)) sRun.recentIds.shift();

        const chosen = [target];
        const tryAdd = (list, lim) => {
            const sh = shuffle(list);
            for (let i = 0; i < sh.length && chosen.length < lim; i += 1) {
                if (chosen.every((p) => !isSilhouetteTrapPair(p, sh[i]))) chosen.push(sh[i]);
            }
        };
        const need = Math.min(sRun.cfg.optCount, SILHOUETTE_ALL_LOCAL_WEAPONS.length);
        if (sRun.cfg.sameCat) {
            tryAdd(pool.filter((w) => w.category === target.category), need);
            tryAdd(SILHOUETTE_ALL_LOCAL_WEAPONS.filter((w) => w.category === target.category), need);
        }
        if (chosen.length < need) tryAdd(pool, need);
        if (chosen.length < need) tryAdd(SILHOUETTE_ALL_LOCAL_WEAPONS, need);

        sRun.current = {
            target,
            options: shuffle(chosen),
            eliminatedIds: new Set(),
            chosenId: null,
            forceShowHint: false,
            rotateDeg: sRun.cfg.rotFlip ? ((Math.random() < 0.5 ? 1 : -1) * (10 + Math.floor(Math.random() * 12))) : 0,
            flipX: sRun.cfg.rotFlip && Math.random() < 0.5 ? -1 : 1,
            zoomCrop: Boolean(sRun.cfg.zoomCrop),
            timeMax: sRun.cfg.timeLimit || 0,
            timeLeft: sRun.cfg.timeLimit || 0,
        };
        renderSilhouetteQuiz();
        startSilCountdown();
    }

    function submitSilAnswer(chosenId) {
        if (!sRun || sRun.answered || !sRun.current) return;
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        sRun.answered = true;
        sRun.current.chosenId = Number(chosenId);
        const ok = Number(chosenId) === Number(sRun.current.target.id);
        recordAch("arcade_play", "weapon_silhouette");
        if (ok) {
            sRun.correct += 1;
            sRun.streak += 1;
            if (sRun.streak > sRun.bestStreak) sRun.bestStreak = sRun.streak;
            const timeBonus = sRun.current.timeMax ? Math.round((sRun.current.timeLeft / sRun.current.timeMax) * 220) : 100;
            sRun.score += Math.round((420 + timeBonus + sRun.streak * 65) * sRun.mult);
            recordAch("arcade_total_correct", 1);
            recordAch("quiz_weapon_streak", sRun.streak);
            playMiniTone(true);
            ElmoAudienceEngine.setRefereeMood(sRun.ref, "streak");
        } else {
            sRun.streak = 0;
            if (sRun.livesMax > 0) sRun.livesLeft = Math.max(0, sRun.livesLeft - 1);
            playMiniTone(false);
            ElmoAudienceEngine.setRefereeMood(sRun.ref, "lose");
        }

        if (sRun.score > dailyState.bestSilScore || sRun.bestStreak > dailyState.bestSilStreak) {
            dailyState.bestSilScore = Math.max(dailyState.bestSilScore, sRun.score);
            dailyState.bestSilStreak = Math.max(dailyState.bestSilStreak, sRun.bestStreak);
            saveDailyState(dailyState);
        }

        const outOfLives = sRun.livesMax > 0 && sRun.livesLeft <= 0;
        const doneAll = sRun.qIndex >= sRun.totalTarget;
        if (outOfLives || doneAll) {
            sRun.finished = true;
            sRun.failedLives = outOfLives;
            const acc = Math.round((sRun.correct / Math.max(1, sRun.totalTarget)) * 100);
            const rank = calcRank(acc, outOfLives);
            if (!outOfLives) { dailyState.bestSilRank = rank; saveDailyState(dailyState); }
            if (activeCampaignCtx) {
                const won = !outOfLives && (sRun.correct / Math.max(1, sRun.totalTarget)) >= (sRun.cfg.passRatio || 0.6);
                setTimeout(() => finishCampaignStage(won, rank, sRun.score), 1000);
            } else if (!outOfLives && acc >= 60) {
                claimDailyReward(`Soi Bóng Vũ Khí Hạng ${rank} (${sRun.score}đ)`);
            }
        }
        renderSilhouetteQuiz();
    }

    function applySilAudienceHelp() {
        if (cutInActive || arcadePaused || !sRun || sRun.answered || sRun.helpLeft <= 0 || !sRun.current) return;
        sRun.helpLeft -= 1;
        const cur = sRun.current;
        const help = ElmoAudienceEngine.summonAudience("", sRun.usedAudienceIds, true);
        help.shortTag = "🎯 XÓA 2 NHIỄU · GỢI Ý";
        showSkillCutIn(help, () => {
            if (!sRun || sRun.current !== cur || sRun.answered) return;
            const wrongs = cur.options.filter((o) => Number(o.id) !== Number(cur.target.id) && !cur.eliminatedIds.has(Number(o.id)));
            shuffle(wrongs).slice(0, 2).forEach((w) => cur.eliminatedIds.add(Number(w.id)));
            cur.rotateDeg = 0; cur.flipX = 1; cur.zoomCrop = false; cur.forceShowHint = true;
            renderSilhouetteQuiz();
        });
    }

    function renderSilhouetteQuiz() {
        if (!sRun) return;
        if (sRun.finished && !activeCampaignCtx) {
            const acc = Math.round((sRun.correct / Math.max(1, sRun.totalTarget)) * 100);
            const rank = calcRank(acc, sRun.failedLives);
            renderPlayShell({
                mode: "silhouette",
                hudMetrics: [["ĐIỂM", sRun.score.toLocaleString("vi-VN")], ["CHUỖI", sRun.bestStreak]],
                ref: sRun.ref,
                hideFab: true,
                stageInnerHtml: `<div class="arc41-res-wrap"><div class="arc41-res-card">
                    <div class="arc41-hud-badge">TỔNG KẾT X-RAY KHÍ TÀI</div>
                    <div class="arc41-res-rank">${sRun.failedLives ? "FAIL" : `HẠNG ${rank}`}</div>
                    <div class="arc41-res-grid">
                        <div class="arc41-res-kv">ĐIỂM SỐ<strong>${sRun.score.toLocaleString("vi-VN")}</strong></div>
                        <div class="arc41-res-kv">CHÍNH XÁC<strong>${sRun.correct}/${sRun.totalTarget} (${acc}%)</strong></div>
                        <div class="arc41-res-kv">CHUỖI MAX<strong>${sRun.bestStreak}</strong></div>
                    </div>
                    <div class="arc41-hub-actions" style="justify-content:center;">
                        <button type="button" class="arc41-cta-main" id="btnSilAgain"><span>↻ QUÉT LẠI</span></button>
                        <button type="button" class="arc41-cta-sec" id="btnSilToHub"><span>← VỀ SẢNH</span></button>
                    </div>
                </div></div>`,
                onRestart: () => startSilRun(),
            });
            const ba = document.getElementById("btnSilAgain"); if (ba) ba.addEventListener("click", () => startSilRun());
            const bh = document.getElementById("btnSilToHub"); if (bh) bh.addEventListener("click", () => returnToHub());
            return;
        }

        const cur = sRun.current;
        if (!cur) return;
        const ok = sRun.answered && Number(cur.chosenId) === Number(cur.target.id);
        const showHint = !sRun.cfg.noHints || cur.forceShowHint || sRun.answered;
        const pct = cur.timeMax ? Math.min(100, Math.round((cur.timeLeft / cur.timeMax) * 100)) : 100;
        const imgTf = !sRun.answered
            ? `transform: rotate(${cur.rotateDeg}deg) scaleX(${cur.flipX}) ${cur.zoomCrop ? "scale(1.6)" : ""};`
            : "";

        const optsHtml = cur.options.map((w, idx) => {
            const wid = Number(w.id);
            const isElim = cur.eliminatedIds.has(wid);
            let cls = "";
            if (sRun.answered) {
                if (wid === Number(cur.target.id)) cls = "correct";
                else if (wid === cur.chosenId) cls = "wrong";
            } else if (isElim) cls = "elim";
            return `<button type="button" class="arc41-opt-btn ${cls}" data-sopt="${wid}" ${sRun.answered || isElim ? "disabled" : ""}>
                <span class="arc41-opt-idx" style="background:#0ea5e9;">${String.fromCharCode(65 + idx)}</span>
                <span>${esc(shortWeaponTitle(w))}</span>
            </button>`;
        }).join("");

        const livesStr = sRun.livesMax > 0 ? "❤".repeat(sRun.livesLeft) + "♡".repeat(Math.max(0, sRun.livesMax - sRun.livesLeft)) : "∞";
        const stageHtml = `
            <div class="arc41-xray-stage">
                <div class="arc41-xray-frame">
                    ${!sRun.answered ? `<div class="arc41-xray-laser"></div>` : ""}
                    <img class="arc41-xray-img ${sRun.answered ? "revealed" : "masked"}" src="${esc(cur.target.weapon_image_url)}" alt="" style="${imgTf}" decoding="async">
                    ${ok ? `<div class="arc41-confirmed-stamp">CONFIRMED</div>` : ""}
                </div>
                <div style="position:relative;z-index:2;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;">
                    ${showHint ? `<span class="arc41-hud-stat">Vũ trụ: <strong>${esc(getUniverseDisplayLabel(cur.target.universe))}</strong> · Chủng loại: <strong>${esc(CAT_LABELS[cur.target.category] || cur.target.category || "Khác")}</strong></span>` : `<span class="arc41-hud-stat">//// BLUEPRINT X-RAY SCAN · ĐỌC ĐÚNG BÓNG KHÍ TÀI</span>`}
                    ${sRun.answered && !sRun.finished ? `<button type="button" class="arc41-cta-main" id="btnSilNext" style="padding:7px 18px;font-size:15px;"><span>MẪU TIẾP THEO →</span></button>` : ""}
                </div>
                ${cur.timeMax ? `<div class="arc41-timer-rail" style="position:relative;z-index:2;"><div class="arc41-timer-fill" id="arcSilTimerFill" style="width:${pct}%;background:#0ea5e9;"></div></div>` : ""}
                <div class="arc41-opt-grid ${cur.options.length >= 6 ? "cols-3" : ""}" style="position:relative;z-index:2;">${optsHtml}</div>
            </div>
        `;

        renderPlayShell({
            mode: "silhouette",
            hudMetrics: [
                ["MẪU", `${sRun.qIndex}/${sRun.totalTarget}`],
                ["ĐIỂM", sRun.score.toLocaleString("vi-VN")],
                ["CHUỖI", sRun.streak],
                ["MẠNG", livesStr],
                ...(cur.timeMax ? [["GIỜ", `${cur.timeLeft.toFixed(1)}s`, "arcSilTimerHud"]] : []),
            ],
            ref: sRun.ref,
            canHelp: !sRun.answered && sRun.helpLeft > 0,
            helpLeft: sRun.helpLeft,
            helpTotal: sRun.helpBudget,
            stageInnerHtml: stageHtml,
            onHelp: applySilAudienceHelp,
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : startSilRun(),
        });

        const bn = document.getElementById("btnSilNext");
        if (bn) bn.addEventListener("click", () => nextSilQuestion());
        document.querySelectorAll("[data-sopt]").forEach((btn) => {
            btn.addEventListener("click", () => submitSilAnswer(Number(btn.dataset.sopt)));
        });
    }

    // =========================================================================
    // GAME 3: HACK ROBCO (100% CRT FALLOUT — 65% HEX / 35% LOG, 0 CẮT ĐÁY)
    // =========================================================================
    function calcLikeness(a, b) {
        let m = 0;
        for (let i = 0; i < Math.min(a.length, b.length); i += 1) if (a[i] === b[i]) m += 1;
        return m;
    }

    function initHackGame(overrideCfg = null) {
        if (hackTimer) { clearInterval(hackTimer); hackTimer = null; }
        const stages = (overrideCfg && overrideCfg.stages) ? overrideCfg.stages : [hCfg.diff || "advanced"];
        const stageIdx = (overrideCfg && overrideCfg.stageIdx) || 0;
        const diffKey = stages[stageIdx] || "advanced";
        const cfg = HACK_BANKS[diffKey] || HACK_BANKS.advanced;
        const useClock = overrideCfg ? Boolean(overrideCfg.useClock) : Boolean(hCfg.useClock);
        const timeLimit = overrideCfg ? (overrideCfg.timeLimit || 120) : (hCfg.timeLimit || 120);
        const extraAtt = (overrideCfg && overrideCfg.extraAttempts) || 0;
        const intAssist = overrideCfg ? Boolean(overrideCfg.intAssist) : Boolean(hCfg.intAssist);

        if (!hackRef || stageIdx === 0) hackRef = ElmoAudienceEngine.pickReferee(cfg.tier);
        if (stageIdx === 0) hackHelpUsed = false;

        const bankList = pickOne(cfg.lists);
        const picked = shuffle(bankList).slice(0, Math.min(cfg.wordCount, bankList.length));
        const answer = pickOne(picked);
        const wordLen = answer.length;
        const rowTotal = Math.max(16, picked.length + cfg.bracketCount + 2);
        const rowCharWidth = Math.max(12, wordLen + 3);
        const junkChars = "!@#$%^&*_+-=;:,.?/|~";
        const randJunk = (len) => { let s = ""; for (let i = 0; i < len; i += 1) s += junkChars[Math.floor(Math.random() * junkChars.length)]; return s; };
        const bracketPairs = [["[", "]"], ["<", ">"], ["{", "}"], ["(", ")"]];
        const allIndices = Array.from({ length: rowTotal }, (_, idx) => idx);
        const wordSlots = shuffle(allIndices).slice(0, picked.length);
        const wordByRow = {};
        wordSlots.forEach((rIdx, i) => { wordByRow[rIdx] = picked[i]; });
        const freeRows = allIndices.filter((r) => !(r in wordByRow));
        const bracketRows = new Set(shuffle(freeRows).slice(0, Math.min(cfg.bracketCount, freeRows.length)));
        const baseAddr = 0xF940 + Math.floor(Math.random() * 8) * 16;
        const rows = [];
        for (let r = 0; r < rowTotal; r += 1) {
            const addr = "0x" + (baseAddr + r * 12).toString(16).toUpperCase();
            if (wordByRow[r]) {
                const w = wordByRow[r];
                const rem = Math.max(2, rowCharWidth - w.length);
                const pre = Math.floor(Math.random() * (rem + 1));
                rows.push({ addr, tokens: [{ type: "junk", text: randJunk(pre) }, { type: "word", text: w, used: false, marked: false }, { type: "junk", text: randJunk(rem - pre) }] });
            } else if (bracketRows.has(r)) {
                const bp = pickOne(bracketPairs);
                const bTxt = bp[0] + randJunk(1 + Math.floor(Math.random() * 2)) + bp[1];
                const rem = Math.max(2, rowCharWidth - bTxt.length);
                const pre = Math.floor(Math.random() * (rem + 1));
                rows.push({ addr, tokens: [{ type: "junk", text: randJunk(pre) }, { type: "bracket", text: bTxt, used: false, effect: Math.random() < 0.35 ? "reset" : "dud" }, { type: "junk", text: randJunk(rem - pre) }] });
            } else {
                rows.push({ addr, tokens: [{ type: "junk", text: randJunk(rowCharWidth) }] });
            }
        }

        const prevTime = (overrideCfg && overrideCfg.carryTimeLeft != null) ? overrideCfg.carryTimeLeft : timeLimit;
        hackState = {
            stages, stageIdx, diffKey, diffLabel: cfg.label, wordLen, answer,
            maxAttempts: 4 + extraAtt,
            attempts: 4 + extraAtt,
            useClock, timeLeft: prevTime, extraAttempts: extraAtt, intAssist,
            status: "playing",
            rows,
            logs: [
                `> ROBCO TERMLINK [${diffKey.toUpperCase()}]${stages.length > 1 ? ` · LỚP ${stageIdx + 1}/${stages.length}` : ""}`,
                `> Mật khẩu ${wordLen} ký tự · Tìm [], <>, {}, () xóa nhiễu / hồi lượt.`,
            ],
        };
        renderHackGame();
        if (useClock) {
            hackTimer = setInterval(() => {
                if (currentView !== "play" || activeMode !== "hack" || !hackState || hackState.status !== "playing") {
                    clearInterval(hackTimer); hackTimer = null; return;
                }
                if (arcadePaused || cutInActive) return;
                hackState.timeLeft = Math.max(0, Math.round((hackState.timeLeft - 0.5) * 10) / 10);
                const el = document.getElementById("arcHackClockHud");
                if (el) el.textContent = `${Math.ceil(hackState.timeLeft)}s`;
                if (hackState.timeLeft <= 0) {
                    clearInterval(hackTimer); hackTimer = null;
                    hackState.status = "lost";
                    hackState.logs.push("> HẾT GIỜ! TERMINAL TỰ KHÓA.");
                    playMiniTone(false);
                    if (activeCampaignCtx) setTimeout(() => finishCampaignStage(false, "B", 0), 800);
                    renderHackGame();
                }
            }, 500);
        }
    }

    function removeHackDuds(hs, count) {
        const duds = [];
        hs.rows.forEach((rw) => rw.tokens.forEach((x) => { if (x.type === "word" && !x.used && x.text !== hs.answer) duds.push(x); }));
        let rm = 0;
        shuffle(duds).slice(0, count).forEach((d) => { d.used = true; rm += 1; });
        return rm;
    }

    function applyHackAudienceHelp() {
        if (cutInActive || arcadePaused || hackHelpUsed || !hackState || hackState.status !== "playing") return;
        hackHelpUsed = true;
        const hs = hackState;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        const gid = help.group.id;
        help.shortTag = gid === "sniper" ? "🎯 ĐÁNH DẤU 2 TỪ" : (gid === "assault" ? "💥 PHÁ 3 TỪ GIẢ" : "💻 QUÉT 2 TỪ + LỘ CHỮ");
        showSkillCutIn(help, () => {
            if (!hackState || hackState !== hs || hs.status !== "playing") return;
            if (gid === "sniper") {
                const live = [];
                hs.rows.forEach((rw) => rw.tokens.forEach((x) => { if (x.type === "word" && !x.used) live.push(x); }));
                const ansTok = live.find((x) => x.text === hs.answer);
                const dec = pickOne(live.filter((x) => x.text !== hs.answer));
                if (ansTok) ansTok.marked = true;
                if (dec) dec.marked = true;
                hs.logs.push(`> [${help.name}] Đánh dấu vàng 2 ứng viên mật khẩu!`);
            } else if (gid === "assault") {
                const rm = removeHackDuds(hs, 3);
                hs.logs.push(`> [${help.name}] Thổi bay ${rm} từ giả!`);
            } else {
                const rm = removeHackDuds(hs, 2);
                const pos = Math.floor(Math.random() * hs.answer.length);
                if (gid === "cafe" || gid === "idol") hs.attempts = Math.min(hs.maxAttempts + 1, hs.attempts + 1);
                hs.logs.push(`> [${help.name}] Xóa ${rm} từ giả · Ký tự #${pos + 1} = '${hs.answer[pos]}'`);
            }
            renderHackGame();
        });
    }

    function renderHackGame() {
        if (!hackState) return;
        const hs = hackState;
        const rowsHtml = hs.rows.map((rw, rIdx) => {
            const toks = rw.tokens.map((t, tIdx) => {
                if (t.type === "junk") return `<span>${esc(t.text)}</span>`;
                if (t.type === "word") {
                    return `<button type="button" class="arc41-crt-word ${t.marked ? "marked" : ""}" data-hrow="${rIdx}" data-htok="${tIdx}" ${t.used || hs.status !== "playing" ? "disabled" : ""}>${t.used ? ".".repeat(t.text.length) : esc(t.text)}</button>`;
                }
                return `<button type="button" class="arc41-crt-brk ${hs.intAssist && !t.used ? "int-glow" : ""}" data-hrow="${rIdx}" data-htok="${tIdx}" ${t.used || hs.status !== "playing" ? "disabled" : ""}>${t.used ? ".".repeat(t.text.length) : esc(t.text)}</button>`;
            }).join("");
            return `<div class="arc41-crt-row"><span class="arc41-crt-addr">${rw.addr}</span><span>${toks}</span></div>`;
        }).join("");

        const attSquares = Array.from({ length: hs.maxAttempts }, (_, i) =>
            `<span class="arc41-crt-att-sq ${i >= hs.attempts ? "lost" : ""}"></span>`
        ).join("");

        const endBtns = hs.status !== "playing" && !activeCampaignCtx ? `
            <div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:8px;border-top:1px solid rgba(34,197,94,0.4);">
                <button type="button" class="arc41-hud-btn" id="btnHackAgain" style="border-color:#22c55e;color:#4ade80;">↻ PHÁ MÁY MỚI</button>
                <button type="button" class="arc41-hud-btn" id="btnHackToHub">← VỀ SẢNH</button>
            </div>` : "";

        const stageHtml = `
            <div class="arc41-crt-stage">
                <div class="arc41-crt-shell">
                    <div class="arc41-crt-hex-wrap">${rowsHtml}</div>
                    <div class="arc41-crt-side">
                        <div>
                            <div style="font-size:12.5px;font-weight:900;margin-bottom:6px;border-bottom:1px solid rgba(34,197,94,0.4);padding-bottom:4px;">
                                ROBCO INDUSTRIES (TM) TERMLINK
                            </div>
                            <div style="display:flex;align-items:center;font-size:12px;margin-bottom:8px;">
                                ATTEMPTS LEFT: <span class="arc41-crt-att-blocks">${attSquares}</span>
                            </div>
                            <div class="arc41-crt-logs" id="arcHackLogs">
                                ${hs.logs.slice(-14).map((l) => `<div>${esc(l)}</div>`).join("")}
                            </div>
                        </div>
                        ${endBtns}
                    </div>
                </div>
            </div>
        `;

        renderPlayShell({
            mode: "hack",
            hudMetrics: [
                ["CẤP", hs.diffKey.toUpperCase()],
                ...(hs.stages.length > 1 ? [["LỚP", `${hs.stageIdx + 1}/${hs.stages.length}`]] : []),
                ["LƯỢT", `${hs.attempts}/${hs.maxAttempts}`],
                ...(hs.useClock ? [["GIỜ", `${Math.ceil(hs.timeLeft)}s`, "arcHackClockHud"]] : []),
            ],
            ref: hackRef,
            canHelp: hs.status === "playing" && !hackHelpUsed,
            helpLeft: hackHelpUsed ? 0 : 1,
            helpTotal: 1,
            stageInnerHtml: stageHtml,
            onHelp: applyHackAudienceHelp,
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : initHackGame(),
        });

        document.querySelectorAll("[data-hrow]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (!hackState || hackState.status !== "playing" || arcadePaused || cutInActive) return;
                const rIdx = Number(btn.dataset.hrow), tIdx = Number(btn.dataset.htok);
                const tok = hackState.rows[rIdx] && hackState.rows[rIdx].tokens[tIdx];
                if (!tok || tok.used) return;
                tok.used = true;
                recordAch("arcade_play", "robco_hack");
                if (tok.type === "bracket") {
                    playMiniTone(true);
                    if (tok.effect === "reset" && hackState.attempts < hackState.maxAttempts) {
                        hackState.attempts = hackState.maxAttempts;
                        hackState.logs.push(`> ${tok.text} -> ALLOWANCE REPLENISHED!`);
                    } else {
                        const rm = removeHackDuds(hackState, 1);
                        hackState.logs.push(`> ${tok.text} -> ${rm ? "DUD REMOVED." : "BUFFER CLEARED."}`);
                    }
                    renderHackGame();
                    return;
                }
                if (tok.text === hackState.answer) {
                    playMiniTone(true);
                    hackState.logs.push(`> ${tok.text} -> ACCESS GRANTED!`);
                    if (hackState.stageIdx + 1 < hackState.stages.length) {
                        hackState.logs.push("> CHUYỂN SANG LỚP BẢO MẬT TIẾP THEO...");
                        renderHackGame();
                        setTimeout(() => {
                            initHackGame({
                                stages: hackState.stages,
                                stageIdx: hackState.stageIdx + 1,
                                useClock: hackState.useClock,
                                timeLimit: hackState.timeLeft,
                                carryTimeLeft: hackState.timeLeft,
                                extraAttempts: hackState.extraAttempts,
                                intAssist: hackState.intAssist,
                            });
                        }, 650);
                        return;
                    }
                    if (hackTimer) { clearInterval(hackTimer); hackTimer = null; }
                    hackState.status = "won";
                    dailyState.bestHackWins = (dailyState.bestHackWins || 0) + 1;
                    saveDailyState(dailyState);
                    recordAch("robco_hack_win", 1);
                    recordAch("arcade_total_correct", 1);
                    ElmoAudienceEngine.setRefereeMood(hackRef, "win");
                    if (activeCampaignCtx) {
                        const rank = hackState.attempts >= 3 ? "S" : "A";
                        setTimeout(() => finishCampaignStage(true, rank, 1000 + hackState.attempts * 200), 800);
                    } else {
                        claimDailyReward(`Phá khóa RobCo ${hackState.diffKey.toUpperCase()}`);
                    }
                } else {
                    const lk = calcLikeness(tok.text, hackState.answer);
                    hackState.attempts -= 1;
                    hackState.logs.push(`> ${tok.text} -> ENTRY DENIED · Likeness=${lk}/${hackState.wordLen}`);
                    playMiniTone(false);
                    if (hackState.attempts <= 0) {
                        if (hackTimer) { clearInterval(hackTimer); hackTimer = null; }
                        hackState.status = "lost";
                        hackState.logs.push(`> TERMINAL LOCKED! Đáp án: ${hackState.answer}`);
                        ElmoAudienceEngine.setRefereeMood(hackRef, "lose");
                        if (activeCampaignCtx) setTimeout(() => finishCampaignStage(false, "B", 0), 900);
                    }
                }
                renderHackGame();
            });
        });
        const ba = document.getElementById("btnHackAgain"); if (ba) ba.addEventListener("click", () => initHackGame());
        const bh = document.getElementById("btnHackToHub"); if (bh) bh.addEventListener("click", () => returnToHub());
    }

    // =========================================================================
    // GAME 4: LẬT THẺ CHIBI (bg_dorm + BÀN NỈ XANH + THẺ 3D MẠ VÀNG)
    // =========================================================================
    function initMemoryGame(overrideCfg = null) {
        if (memTimer) { clearInterval(memTimer); memTimer = null; }
        memLock = false;
        const poolKey = (overrideCfg && overrideCfg.pool) || mCfg.pool || "gfl2";
        const sizeKey = (overrideCfg && overrideCfg.sizeKey) || mCfg.sizeKey || "4x4";
        const pairs = sizeKey === "3x4" ? 6 : (sizeKey === "4x6" ? 12 : 8);
        const cols = sizeKey === "4x6" ? 6 : 4;
        const maxMoves = (overrideCfg && overrideCfg.maxMoves) || (sizeKey === "4x6" ? 36 : 0);
        const previewMs = (overrideCfg && overrideCfg.previewMs) || 0;

        let srcDolls = MEMORY_CHIBI_DOLLS;
        if (poolKey === "gfl2") {
            const sub = MEMORY_CHIBI_DOLLS.filter((d) => String(d.id || "").startsWith("gfl2_") || String(d.id || "").startsWith("doll_"));
            if (sub.length >= pairs) srcDolls = sub;
        } else if (poolKey === "gfl1") {
            const sub = MEMORY_CHIBI_DOLLS.filter((d) => String(d.id || "").startsWith("gfl1_"));
            if (sub.length >= pairs) srcDolls = sub;
        }

        const picked = shuffle(srcDolls).slice(0, pairs);
        const deck = shuffle(picked.concat(picked).map((d, idx) => ({
            uid: idx,
            dollId: d.id,
            name: d.name,
            chibi: pickLocalChibi(d, false),
            voiceUrl: getDollVoiceUrl(d, true),
            flipped: previewMs > 0,
            matched: false,
            peek: false,
        })));

        memRef = ElmoAudienceEngine.pickReferee(sizeKey === "4x6" ? "hard" : (sizeKey === "3x4" ? "easy" : "normal"));
        memHelpUsed = false;
        memState = {
            poolKey, sizeKey, cols, pairs, maxMoves,
            cards: deck,
            openIdxs: [],
            matchedPairs: 0,
            moves: 0,
            startedAt: Date.now(),
            pausedMs: 0,
            pauseMark: 0,
            elapsedMs: 0,
            status: "playing",
        };
        renderMemoryGame();

        if (previewMs > 0) {
            memLock = true;
            setTimeout(() => {
                if (memState && memState.status === "playing") {
                    memState.cards.forEach((c) => { if (!c.matched) c.flipped = false; });
                    memLock = false;
                    memState.startedAt = Date.now();
                    renderMemoryGame();
                }
            }, previewMs);
        }

        memTimer = setInterval(() => {
            if (currentView !== "play" || activeMode !== "memory" || !memState || memState.status !== "playing") {
                clearInterval(memTimer); memTimer = null; return;
            }
            if (arcadePaused || cutInActive) return;
            memState.elapsedMs = Math.max(0, Date.now() - memState.startedAt - (memState.pausedMs || 0));
            const el = document.getElementById("arcMemTimeHud");
            if (el) el.textContent = `${(memState.elapsedMs / 1000).toFixed(1)}s`;
        }, 150);
    }

    function applyMemAudienceHelp() {
        if (cutInActive || arcadePaused || memHelpUsed || !memState || memState.status !== "playing") return;
        memHelpUsed = true;
        const ms = memState;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        help.shortTag = "🃏 GHÉP NGAY 1 CẶP";
        showSkillCutIn(help, () => {
            if (!memState || memState !== ms || ms.status !== "playing") return;
            const unm = ms.cards.filter((c) => !c.matched);
            if (unm.length >= 2) {
                const targetId = unm[0].dollId;
                ms.cards.forEach((c) => { if (c.dollId === targetId) { c.matched = true; c.flipped = true; } });
                ms.openIdxs = [];
                ms.matchedPairs = ms.cards.filter((c) => c.matched).length / 2;
                checkMemWinOrLose();
            }
            renderMemoryGame();
        });
    }

    function checkMemWinOrLose() {
        const ms = memState;
        if (!ms || ms.status !== "playing") return;
        if (ms.matchedPairs >= ms.pairs) {
            ms.status = "won";
            if (memTimer) { clearInterval(memTimer); memTimer = null; }
            ms.elapsedMs = Math.max(500, Date.now() - ms.startedAt - (ms.pausedMs || 0));
            if (!dailyState.bestMemMs || ms.elapsedMs < dailyState.bestMemMs) {
                dailyState.bestMemMs = ms.elapsedMs;
                saveDailyState(dailyState);
            }
            recordAch("memory_win", { moves: ms.moves });
            recordAch("arcade_total_correct", 1);
            ElmoAudienceEngine.setRefereeMood(memRef, "win");
            playMiniTone(true);
            if (activeCampaignCtx) {
                const rank = ms.moves <= Math.round(ms.pairs * 1.8) ? "S" : "A";
                setTimeout(() => finishCampaignStage(true, rank, Math.max(500, 3000 - ms.moves * 60)), 750);
            } else {
                claimDailyReward(`Lật Thẻ Chibi ${ms.sizeKey} (${ms.moves} lượt)`);
            }
        } else if (ms.maxMoves > 0 && ms.moves >= ms.maxMoves) {
            ms.status = "lost";
            if (memTimer) { clearInterval(memTimer); memTimer = null; }
            ElmoAudienceEngine.setRefereeMood(memRef, "lose");
            playMiniTone(false);
            if (activeCampaignCtx) setTimeout(() => finishCampaignStage(false, "B", 0), 850);
        }
    }

    function renderMemoryGame() {
        if (!memState) return;
        const ms = memState;
        if (ms.status !== "playing" && !activeCampaignCtx) {
            renderPlayShell({
                mode: "memory",
                hudMetrics: [["CẶP", `${ms.matchedPairs}/${ms.pairs}`], ["LƯỢT", ms.moves]],
                ref: memRef, hideFab: true,
                stageInnerHtml: `<div class="arc41-res-wrap"><div class="arc41-res-card">
                    <div class="arc41-hud-badge">${ms.status === "won" ? "HOÀN TẤT LẬT THẺ 3D" : "HẾT LƯỢT LẬT"}</div>
                    <div class="arc41-res-rank">${ms.status === "won" ? `${(ms.elapsedMs / 1000).toFixed(1)}S` : "FAIL"}</div>
                    <div class="arc41-res-grid">
                        <div class="arc41-res-kv">ĐÃ GHÉP<strong>${ms.matchedPairs}/${ms.pairs}</strong></div>
                        <div class="arc41-res-kv">SỐ LƯỢT<strong>${ms.moves}${ms.maxMoves ? "/" + ms.maxMoves : ""}</strong></div>
                        <div class="arc41-res-kv">CỠ BÀN<strong>${ms.sizeKey.toUpperCase()}</strong></div>
                    </div>
                    <div class="arc41-hub-actions" style="justify-content:center;">
                        <button type="button" class="arc41-cta-main" id="btnMemAgain"><span>↻ CHƠI LẠI</span></button>
                        <button type="button" class="arc41-cta-sec" id="btnMemToHub"><span>← VỀ SẢNH</span></button>
                    </div>
                </div></div>`,
                onRestart: () => initMemoryGame(),
            });
            const ba = document.getElementById("btnMemAgain"); if (ba) ba.addEventListener("click", () => initMemoryGame());
            const bh = document.getElementById("btnMemToHub"); if (bh) bh.addEventListener("click", () => returnToHub());
            return;
        }

        const gridCols = window.innerWidth <= 560 && ms.cols > 4 ? 4 : ms.cols;
        const cardsHtml = ms.cards.map((c, idx) => `
            <button type="button" class="arc41-mem-card ${c.flipped ? "flipped" : ""} ${c.matched ? "matched" : ""} ${c.peek ? "peek" : ""}" data-mcard="${idx}" ${c.matched ? "disabled" : ""}>
                <div class="arc41-mem-face arc41-mem-back">ELMO</div>
                <div class="arc41-mem-face arc41-mem-front">
                    <img src="${esc(c.chibi)}" alt="" decoding="async">
                    <span>${esc(c.name)}</span>
                </div>
            </button>
        `).join("");

        const stageHtml = `
            <div class="arc41-mem-stage" style="background-image:url('${esc(VN_BG_MAP.bg_dorm)}');">
                <div class="arc41-mem-felt">
                    <div class="arc41-mem-grid" style="grid-template-columns:repeat(${gridCols}, minmax(0, 1fr));">
                        ${cardsHtml}
                    </div>
                </div>
                <div class="arc41-mem-bottom">
                    <span>ĐÃ GHÉP: <strong>${ms.matchedPairs}/${ms.pairs}</strong></span>
                    <span>LƯỢT: <strong>${ms.moves}${ms.maxMoves ? "/" + ms.maxMoves : ""}</strong></span>
                    <span>BỂ: <strong>${ms.poolKey.toUpperCase()} · ${ms.sizeKey.toUpperCase()}</strong></span>
                </div>
            </div>
        `;

        renderPlayShell({
            mode: "memory",
            hudMetrics: [
                ["CẶP", `${ms.matchedPairs}/${ms.pairs}`],
                ["LƯỢT", `${ms.moves}${ms.maxMoves ? "/" + ms.maxMoves : ""}`],
                ["GIỜ", `${(ms.elapsedMs / 1000).toFixed(1)}s`, "arcMemTimeHud"],
            ],
            ref: memRef,
            canHelp: ms.status === "playing" && !memHelpUsed,
            helpLeft: memHelpUsed ? 0 : 1,
            helpTotal: 1,
            stageInnerHtml: stageHtml,
            onHelp: applyMemAudienceHelp,
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : initMemoryGame(),
        });

        document.querySelectorAll("[data-mcard]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (memLock || arcadePaused || cutInActive || !memState || memState.status !== "playing") return;
                const idx = Number(btn.dataset.mcard);
                const c = memState.cards[idx];
                if (!c || c.flipped || c.matched) return;
                c.flipped = true;
                memState.openIdxs.push(idx);
                recordAch("arcade_play", "chibi_memory");
                if (memState.openIdxs.length < 2) { renderMemoryGame(); return; }

                memState.moves += 1;
                const [i1, i2] = memState.openIdxs;
                const c1 = memState.cards[i1], c2 = memState.cards[i2];
                if (c1.dollId === c2.dollId) {
                    c1.matched = true; c2.matched = true;
                    memState.openIdxs = [];
                    memState.matchedPairs += 1;
                    playMiniTone(true);
                    if (isSfxEnabled() && c1.voiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
                        window.__elmoPlayTdollVoice(c1.voiceUrl, null, null);
                    }
                    checkMemWinOrLose();
                    renderMemoryGame();
                } else {
                    memLock = true;
                    playMiniTone(false);
                    renderMemoryGame();
                    setTimeout(() => {
                        if (memState && memState.status === "playing") {
                            c1.flipped = false; c2.flipped = false;
                            memState.openIdxs = [];
                            memLock = false;
                            checkMemWinOrLose();
                            renderMemoryGame();
                        }
                    }, 620);
                }
            });
        });
    }

    // =========================================================================
    // GAME 5: ELMO 2048 (bg_armory + MỐC MỤC TIÊU + KHAY KIM LOẠI 3D + SWIPE)
    // =========================================================================
    function get2048TileMeta(val) {
        if (TILE_2048_META[val]) return TILE_2048_META[val];
        return { rank: `${val}`, label: "Thệ Ước", icon: "assets/arcade/items/item_oath_ring.webp", bg: "linear-gradient(145deg,#ca8a04,#7e22ce)", bd: "#fef08a", fg: "#fffbeb" };
    }
    function spawnTile2048(board, forcedVal = 0) {
        const emp = [];
        for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if (board[r][c] === 0) emp.push([r, c]);
        if (!emp.length) return false;
        const [rr, cc] = pickOne(emp);
        board[rr][cc] = forcedVal || (Math.random() < 0.88 ? 2 : 4);
        return true;
    }
    function has2048Moves(board) {
        for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) {
            const v = board[r][c];
            if (v === 0) return true;
            if (v < 0) continue;
            if (c < 3 && board[r][c + 1] === v) return true;
            if (r < 3 && board[r + 1][c] === v) return true;
        }
        return false;
    }
    function slideLineWithObstacles(line) {
        const out = line.slice();
        const mergedMask = [false, false, false, false];
        let gained = 0, moved = false, segStart = 0;
        const proc = (s, e) => {
            const vals = [];
            for (let i = s; i < e; i += 1) if (line[i] > 0) vals.push(line[i]);
            const res = [], mFlags = [];
            for (let i = 0; i < vals.length; i += 1) {
                if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
                    const nv = vals[i] * 2;
                    res.push(nv); mFlags.push(true); gained += nv; i += 1;
                } else { res.push(vals[i]); mFlags.push(false); }
            }
            for (let i = s; i < e; i += 1) {
                const nv = res[i - s] || 0;
                if (out[i] !== nv) moved = true;
                out[i] = nv;
                mergedMask[i] = Boolean(mFlags[i - s]);
            }
        };
        for (let i = 0; i <= line.length; i += 1) {
            if (i === line.length || line[i] === -1) {
                if (i > segStart) proc(segStart, i);
                segStart = i + 1;
            }
        }
        return { line: out, mergedMask, gained, moved };
    }

    function init2048Game(overrideCfg = null) {
        if (g2048Timer) { clearInterval(g2048Timer); g2048Timer = null; }
        const mode = (overrideCfg && overrideCfg.mode) || g2048Cfg.mode || "classic";
        const targetTile = (overrideCfg && overrideCfg.targetTile) || 512;
        const lockedCrates = (overrideCfg && overrideCfg.lockedCrates != null) ? overrideCfg.lockedCrates : (mode === "locked_crate" ? 1 : 0);
        const speedSec = mode === "speedrun" ? 120 : 0;

        g2048Ref = ElmoAudienceEngine.pickReferee(mode === "classic" ? "normal" : "hard");
        g2048HelpUsed = false;
        const board = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        if (lockedCrates > 0) {
            const pos = pickOne([[1, 1], [1, 2], [2, 1], [2, 2]]);
            board[pos[0]][pos[1]] = -1;
        }
        spawnTile2048(board);
        spawnTile2048(board);

        g2048 = {
            mode, targetTile, board,
            mergedSet: new Set(),
            score: 0, maxTile: 4,
            speedSec, timeLeft: speedSec,
            rewardedTarget: false, won2048: false, over: false, wonStage: false,
        };
        render2048Game();

        if (speedSec > 0) {
            g2048Timer = setInterval(() => {
                if (currentView !== "play" || activeMode !== "2048" || !g2048 || g2048.over) {
                    clearInterval(g2048Timer); g2048Timer = null; return;
                }
                if (arcadePaused || cutInActive) return;
                g2048.timeLeft = Math.max(0, Math.round((g2048.timeLeft - 0.5) * 10) / 10);
                const el = document.getElementById("arc2048ClockHud");
                if (el) el.textContent = `${Math.ceil(g2048.timeLeft)}s`;
                if (g2048.timeLeft <= 0) {
                    clearInterval(g2048Timer); g2048Timer = null;
                    g2048.over = true;
                    playMiniTone(false);
                    render2048Game();
                }
            }, 500);
        }
    }

    function sync2048Milestones() {
        if (!g2048) return;
        let mx = 0, cratePos = null;
        for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) {
            if (g2048.board[r][c] > mx) mx = g2048.board[r][c];
            if (g2048.board[r][c] === -1) cratePos = [r, c];
        }
        g2048.maxTile = mx;
        if (cratePos && mx >= 256) {
            g2048.board[cratePos[0]][cratePos[1]] = 32;
            notify("Đạt mốc 256 — Hòm Đạn Khóa bật mở thành ô thưởng 32!");
            playMiniTone(true);
        }
        if (g2048.score > dailyState.best2048 || mx > dailyState.best2048Tile) {
            dailyState.best2048 = Math.max(dailyState.best2048, g2048.score);
            dailyState.best2048Tile = Math.max(dailyState.best2048Tile, mx);
            saveDailyState(dailyState);
        }
        if (mx >= g2048.targetTile && !g2048.rewardedTarget) {
            g2048.rewardedTarget = true;
            g2048.wonStage = true;
            recordAch("arcade_2048_tile", mx);
            recordAch("arcade_total_correct", 1);
            ElmoAudienceEngine.setRefereeMood(g2048Ref, "win");
            if (activeCampaignCtx) {
                if (g2048Timer) { clearInterval(g2048Timer); g2048Timer = null; }
                g2048.over = true;
                setTimeout(() => finishCampaignStage(true, mx >= 512 ? "S" : "A", g2048.score), 750);
                return;
            }
            claimDailyReward(`Elmo 2048 đạt mốc ${mx}`);
            if (g2048.mode === "speedrun") {
                if (g2048Timer) { clearInterval(g2048Timer); g2048Timer = null; }
                g2048.over = true;
            }
        }
        if (mx >= 2048 && !g2048.won2048) {
            g2048.won2048 = true;
            recordAch("arcade_2048_tile", 2048);
        }
        if (!has2048Moves(g2048.board)) {
            g2048.over = true;
            if (g2048Timer) { clearInterval(g2048Timer); g2048Timer = null; }
            ElmoAudienceEngine.setRefereeMood(g2048Ref, g2048.wonStage ? "win" : "lose");
            if (activeCampaignCtx && !g2048.wonStage) setTimeout(() => finishCampaignStage(false, "B", g2048.score), 850);
        }
    }

    function move2048(dir) {
        if (arcadePaused || cutInActive || !g2048 || g2048.over) return;
        const b = g2048.board;
        const merged = new Set();
        let anyMoved = false, gained = 0;
        for (let i = 0; i < 4; i += 1) {
            const line = [];
            for (let j = 0; j < 4; j += 1) {
                if (dir === "left") line.push(b[i][j]);
                else if (dir === "right") line.push(b[i][3 - j]);
                else if (dir === "up") line.push(b[j][i]);
                else line.push(b[3 - j][i]);
            }
            const res = slideLineWithObstacles(line);
            if (res.moved) anyMoved = true;
            gained += res.gained;
            for (let j = 0; j < 4; j += 1) {
                let r = i, c = j;
                if (dir === "right") c = 3 - j;
                else if (dir === "up") { r = j; c = i; }
                else if (dir === "down") { r = 3 - j; c = i; }
                b[r][c] = res.line[j];
                if (res.mergedMask[j]) merged.add(`${r}_${c}`);
            }
        }
        if (!anyMoved) return;
        g2048.mergedSet = merged;
        g2048.score += gained;
        spawnTile2048(b);
        recordAch("arcade_play", "elmo_2048");
        if (gained >= 64) playMiniTone(true);
        sync2048Milestones();
        render2048Game();
    }

    function apply2048AudienceHelp() {
        if (cutInActive || arcadePaused || g2048HelpUsed || !g2048 || g2048.over) return;
        g2048HelpUsed = true;
        const st = g2048;
        const b = st.board;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        let cratePos = null;
        const cells = [];
        for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) {
            if (b[r][c] === -1) cratePos = [r, c];
            else if (b[r][c] > 0) cells.push({ r, c, v: b[r][c] });
        }
        cells.sort((a, z) => a.v - z.v);
        help.shortTag = cratePos ? "💥 PHÁ HÒM ĐẠN" : "⚡ NÂNG ×2 Ô LỚN";
        showSkillCutIn(help, () => {
            if (!g2048 || g2048 !== st || st.over) return;
            if (cratePos) {
                b[cratePos[0]][cratePos[1]] = 32;
            } else if (cells.length) {
                const top = cells.filter((x) => x.v <= 256).pop() || cells[cells.length - 1];
                b[top.r][top.c] = top.v * 2;
                st.score += top.v * 2;
            }
            sync2048Milestones();
            render2048Game();
        });
    }

    function render2048Game() {
        if (!g2048) return;
        const st = g2048;
        const bgUrl = (activeCampaignCtx && activeCampaignCtx.chapter && VN_BG_MAP[activeCampaignCtx.chapter.bg])
            ? VN_BG_MAP[activeCampaignCtx.chapter.bg]
            : VN_BG_MAP.bg_armory;

        const steps = [64, 128, 256, 512, 1024, 2048];
        const ladderHtml = steps.map((v) =>
            `<span class="arc41-2048-step ${st.maxTile >= v ? "done" : ""}">${v}${v === st.targetTile ? "★" : ""}</span>`
        ).join("");

        let cellsHtml = "";
        for (let r = 0; r < 4; r += 1) {
            for (let c = 0; c < 4; c += 1) {
                const v = st.board[r][c];
                if (v === -1) {
                    cellsHtml += `<div class="arc41-2048-cell"><div class="arc41-2048-crate"><img src="assets/arcade/icon_crate_lock.webp" alt=""><span>🔒 KẸT</span></div></div>`;
                } else if (v > 0) {
                    const m = get2048TileMeta(v);
                    const isM = st.mergedSet && st.mergedSet.has(`${r}_${c}`);
                    cellsHtml += `<div class="arc41-2048-cell"><div class="arc41-2048-tile ${isM ? "merged" : ""}" style="--t-bg:${m.bg};--t-bd:${m.bd};--t-fg:${m.fg};">
                        <img src="${esc(m.icon)}" alt="" decoding="async">
                        <span class="t-val">${v}</span>
                        <span class="t-lbl">${esc(m.label)}</span>
                    </div></div>`;
                } else {
                    cellsHtml += `<div class="arc41-2048-cell"></div>`;
                }
            }
        }

        const overBar = st.over && !activeCampaignCtx ? `
            <div style="display:flex;gap:8px;align-items:center;">
                <span class="arc41-hud-badge">${st.wonStage ? "★ ĐẠT MỤC TIÊU!" : "KẸT BÀN ĐẤU"}</span>
                <button type="button" class="arc41-cta-main" id="btn2048Again" style="padding:6px 16px;font-size:14px;"><span>↻ CHƠI LẠI</span></button>
            </div>` : "";

        const stageHtml = `
            <div class="arc41-2048-stage" style="background-image:url('${esc(bgUrl)}');">
                <div class="arc41-2048-ladder">
                    <span style="color:#f8fafc;">MỤC TIÊU ${st.targetTile}</span>
                    <div style="display:flex;gap:4px;">${ladderHtml}</div>
                </div>
                <div class="arc41-2048-board" id="arc2048Board">${cellsHtml}</div>
                ${overBar}
                <div class="arc41-2048-dpad">
                    <span></span><button type="button" class="arc41-dpad-btn" data-dir2048="up">▲</button><span></span>
                    <button type="button" class="arc41-dpad-btn" data-dir2048="left">◀</button>
                    <button type="button" class="arc41-dpad-btn" data-dir2048="down">▼</button>
                    <button type="button" class="arc41-dpad-btn" data-dir2048="right">▶</button>
                </div>
            </div>
        `;

        renderPlayShell({
            mode: "2048",
            hudMetrics: [
                ["ĐIỂM", st.score.toLocaleString("vi-VN")],
                ["MAX", st.maxTile],
                ["MỤC TIÊU", st.targetTile],
                ...(st.speedSec > 0 ? [["GIỜ", `${Math.ceil(st.timeLeft)}s`, "arc2048ClockHud"]] : []),
            ],
            ref: g2048Ref,
            canHelp: !st.over && !g2048HelpUsed,
            helpLeft: g2048HelpUsed ? 0 : 1,
            helpTotal: 1,
            stageInnerHtml: stageHtml,
            onHelp: apply2048AudienceHelp,
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : init2048Game(),
        });

        document.querySelectorAll("[data-dir2048]").forEach((btn) => {
            btn.addEventListener("click", () => move2048(btn.dataset.dir2048));
        });
        const ba = document.getElementById("btn2048Again");
        if (ba) ba.addEventListener("click", () => init2048Game());

        // Smooth touch swipe for Safari iOS (touch-action: none)
        const boardEl = document.getElementById("arc2048Board");
        if (boardEl) {
            let sx = 0, sy = 0;
            boardEl.addEventListener("touchstart", (e) => {
                if (e.touches && e.touches[0]) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
            }, { passive: true });
            boardEl.addEventListener("touchend", (e) => {
                if (!e.changedTouches || !e.changedTouches[0]) return;
                const dx = e.changedTouches[0].clientX - sx;
                const dy = e.changedTouches[0].clientY - sy;
                if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
                if (Math.abs(dx) > Math.abs(dy)) move2048(dx > 0 ? "right" : "left");
                else move2048(dy > 0 ? "down" : "up");
            }, { passive: true });
        }
    }

    // =========================================================================
    // GAME 6: CAFÉ ZUCCHERO RUSH — GÓC NHÌN QUẦY BAR GỖ ÓC CHÓ (LỘT XÁC 100%)
    // =========================================================================
    // Pool T-Doll có full_image_url cục bộ trong assets/tdolls/ để đứng bán thân sắc nét
    const CAFE_FULL_GUEST_IDS = Object.keys(AUDIENCE_EX_DATA).filter((id) => {
        const u = AUDIENCE_EX_DATA[id] && AUDIENCE_EX_DATA[id].full;
        return u && u.startsWith("assets/tdolls/") && !["gfl2_springfield", "gfl2_centaureissi", "gfl2_cecilia"].includes(id);
    });

    function makeCafeGuest(cfg, existingIds, forceEgg) {
        const usedSet = new Set(existingIds || []);
        const availEggs = CAFE_VIP_EGGS.filter((e) => !usedSet.has(e.id));
        const vipQueue = Array.isArray(cfg.forceVipQueue) ? cfg.forceVipQueue : [];
        let forcedEgg = null;
        if (vipQueue.length && availEggs.length) {
            const want = String(vipQueue.shift() || "").toLowerCase();
            forcedEgg = availEggs.find((e) => e.id.toLowerCase().includes(want) || e.name.toLowerCase().includes(want)) || null;
        }
        if (forcedEgg || (availEggs.length && (forceEgg || Math.random() < 0.34))) {
            const egg = forcedEgg || pickOne(availEggs);
            const fullSrc = egg.id === "speaker:persica" ? "assets/tdolls/speaker_persica_full.webp" : getDollFullImage(egg.id);
            const ord = (cfg.maxLen === 2 && egg.id !== "speaker:persica") ? egg.order.slice(0, 2) : egg.order.slice();
            return {
                uid: Math.random().toString(36).slice(2, 9),
                id: egg.id, name: egg.name, fullImg: fullSrc,
                isVip: true, egg, order: ord, patience: 100,
            };
        }
        const availIds = CAFE_FULL_GUEST_IDS.filter((id) => !usedSet.has(id));
        const pickId = pickOne(availIds.length ? availIds : CAFE_FULL_GUEST_IDS) || "gfl2_makiatto";
        const d = DOLL_BY_ID[pickId];
        const len = cfg.minLen === cfg.maxLen ? cfg.minLen : (Math.random() < 0.45 ? cfg.minLen : cfg.maxLen);
        const order = [];
        for (let i = 0; i < len; i += 1) order.push(pickOne(CAFE_MENU).id);
        return {
            uid: Math.random().toString(36).slice(2, 9),
            id: pickId, name: d ? d.name : pickId, fullImg: getDollFullImage(pickId),
            isVip: false, egg: null, order, patience: 100,
        };
    }

    function initCafeGame(overrideCfg = null) {
        if (cafeTimer) { clearInterval(cafeTimer); cafeTimer = null; }
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
        const diffKey = (overrideCfg && overrideCfg.diffKey) || cafeCfg.diff || "normal";
        const base = CAFE_DIFFS[diffKey] || CAFE_DIFFS.normal;
        const cfg = {
            diffKey,
            goal: (overrideCfg && overrideCfg.goal) || base.goal,
            timeSec: (overrideCfg && overrideCfg.timeSec) || base.timeSec,
            minLen: base.minLen,
            maxLen: base.maxLen,
            drainPerSec: base.drainPerSec * ((overrideCfg && overrideCfg.drainMult) || 1.0),
            tier: base.tier,
            forceVipQueue: (overrideCfg && Array.isArray(overrideCfg.forceVips)) ? overrideCfg.forceVips.slice() : [],
        };
        cafeRef = ElmoAudienceEngine.pickReferee(cfg.tier);
        cafeHelpUsed = false;

        const seats = [];
        for (let i = 0; i < 3; i += 1) seats.push(makeCafeGuest(cfg, seats.map((s) => s.id), i === 0));
        cafeState = {
            cfg, goal: cfg.goal, timeLeft: cfg.timeSec,
            served: 0, missed: 0, score: 0, combo: 0,
            activeSeat: 0, tray: [], freezeLeft: 0, nextDouble: false,
            flashMsg: "", flashErr: false, status: "playing", seats,
        };
        renderCafeGame();

        cafeTimer = setInterval(() => {
            if (currentView !== "play" || activeMode !== "cafe" || !cafeState || cafeState.status !== "playing") {
                clearInterval(cafeTimer); cafeTimer = null; return;
            }
            if (arcadePaused || cutInActive) return;
            const cs = cafeState;
            cs.timeLeft = Math.max(0, Math.round((cs.timeLeft - 0.1) * 10) / 10);
            if (cs.freezeLeft > 0) cs.freezeLeft = Math.max(0, Math.round((cs.freezeLeft - 0.1) * 10) / 10);
            const clk = document.getElementById("arcCafeClockHud");
            if (clk) clk.textContent = `${cs.timeLeft.toFixed(1)}s`;

            let changed = false;
            if (cs.freezeLeft <= 0) {
                cs.seats.forEach((seat, idx) => {
                    if (!seat) return;
                    seat.patience = Math.max(0, seat.patience - cs.cfg.drainPerSec * (seat.isVip ? 0.92 : 1.0) * 0.1);
                    const f = document.getElementById(`cafePat_${idx}`);
                    if (f) {
                        f.style.width = `${Math.round(seat.patience)}%`;
                        f.classList.remove("frozen", "warn", "low");
                        if (seat.patience <= 28) f.classList.add("low");
                        else if (seat.patience <= 58) f.classList.add("warn");
                    }
                    if (seat.patience <= 0) {
                        cs.missed += 1; cs.combo = 0;
                        cs.flashMsg = `${seat.name} đã rời bàn!`; cs.flashErr = true;
                        playMiniTone(false);
                        const others = cs.seats.filter((x, i) => i !== idx && x).map((x) => x.id);
                        cs.seats[idx] = makeCafeGuest(cs.cfg, others, false);
                        if (cs.activeSeat === idx) cs.tray = [];
                        changed = true;
                    }
                });
            } else {
                cs.seats.forEach((_, idx) => {
                    const f = document.getElementById(`cafePat_${idx}`);
                    if (f) { f.classList.remove("warn", "low"); f.classList.add("frozen"); }
                });
            }
            if (cs.timeLeft <= 0) { finishCafeGame(false); return; }
            if (changed) renderCafeGame();
        }, 100);
    }

    function finishCafeGame(won) {
        if (!cafeState || cafeState.status !== "playing") return;
        if (cafeTimer) { clearInterval(cafeTimer); cafeTimer = null; }
        cafeState.status = won ? "won" : "lost";
        recordAch("arcade_play", "cafe_zucchero");
        if (cafeState.score > dailyState.bestCafe || cafeState.served > dailyState.bestCafeServed) {
            dailyState.bestCafe = Math.max(dailyState.bestCafe, cafeState.score);
            dailyState.bestCafeServed = Math.max(dailyState.bestCafeServed, cafeState.served);
            saveDailyState(dailyState);
        }
        if (won) {
            playMiniTone(true);
            recordAch("arcade_total_correct", Math.max(1, cafeState.served));
            ElmoAudienceEngine.setRefereeMood(cafeRef, "win");
            if (activeCampaignCtx) {
                const rank = cafeState.missed === 0 ? "S" : "A";
                setTimeout(() => finishCampaignStage(true, rank, cafeState.score), 750);
                return;
            }
            claimDailyReward(`Café Zucchero Rush (${cafeState.score}đ)`);
        } else {
            playMiniTone(false);
            ElmoAudienceEngine.setRefereeMood(cafeRef, "lose");
            if (activeCampaignCtx) {
                setTimeout(() => finishCampaignStage(false, "B", cafeState.score), 800);
                return;
            }
        }
        renderCafeGame();
    }

    function arraysEqual(a, b) {
        if (!a || !b || a.length !== b.length) return false;
        for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
        return true;
    }
    function isPrefixOf(pre, full) {
        if (!pre || !full || pre.length > full.length) return false;
        for (let i = 0; i < pre.length; i += 1) if (pre[i] !== full[i]) return false;
        return true;
    }

    function serveCafeSeat(seatIdx, viaHelp = false) {
        const cs = cafeState;
        if (!cs || cs.status !== "playing" || !cs.seats[seatIdx]) return false;
        const seat = cs.seats[seatIdx];
        cs.served += 1;
        cs.combo += 1;
        let pts = 100 + Math.round(seat.patience * 0.5) + Math.min(80, (cs.combo - 1) * 15);
        if (seat.isVip && seat.egg) {
            pts += seat.egg.bonusScore;
            if (seat.patience >= 45 || viaHelp) cs.timeLeft = Math.round((cs.timeLeft + seat.egg.bonusTime) * 10) / 10;
        }
        if (cs.nextDouble) { pts *= 2; cs.nextDouble = false; }
        cs.score += pts;
        cs.tray = [];
        cs.flashMsg = `+${pts}đ · Combo ×${cs.combo}`;
        cs.flashErr = false;
        playMiniTone(true);

        if (cs.served >= cs.goal) { finishCafeGame(true); return true; }
        const others = cs.seats.filter((x, i) => i !== seatIdx && x).map((x) => x.id);
        cs.seats[seatIdx] = makeCafeGuest(cs.cfg, others, false);
        let lowIdx = 0, lowP = 999;
        cs.seats.forEach((s, i) => { if (s && s.patience < lowP) { lowP = s.patience; lowIdx = i; } });
        cs.activeSeat = lowIdx;
        return true;
    }

    function pickCafeIngredient(itemId) {
        if (arcadePaused || cutInActive || !cafeState || cafeState.status !== "playing") return;
        const cs = cafeState;
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
        if (cs.tray.length >= 3) cs.tray = [];
        cs.tray.push(itemId);

        const act = cs.seats[cs.activeSeat];
        if (act && arraysEqual(cs.tray, act.order)) {
            serveCafeSeat(cs.activeSeat);
            if (cs.status === "playing") renderCafeGame();
            return;
        }
        for (let i = 0; i < cs.seats.length; i += 1) {
            if (i !== cs.activeSeat && cs.seats[i] && arraysEqual(cs.tray, cs.seats[i].order)) {
                serveCafeSeat(i);
                if (cs.status === "playing") renderCafeGame();
                return;
            }
        }
        if (act && isPrefixOf(cs.tray, act.order)) {
            cs.flashMsg = ""; cs.flashErr = false;
            renderCafeGame(); return;
        }
        const alt = cs.seats.findIndex((s) => s && isPrefixOf(cs.tray, s.order));
        if (alt >= 0) {
            cs.activeSeat = alt; cs.flashMsg = ""; cs.flashErr = false;
            renderCafeGame(); return;
        }
        cs.combo = 0;
        cs.flashMsg = "Sai thứ tự! Dọn khay...";
        cs.flashErr = true;
        playMiniTone(false);
        renderCafeGame();
        cafeClearTrayTimer = setTimeout(() => {
            cafeClearTrayTimer = null;
            if (cafeState && cafeState.status === "playing") {
                cafeState.tray = [];
                renderCafeGame();
            }
        }, 360);
    }

    function applyCafeAudienceHelp() {
        if (cutInActive || arcadePaused || cafeHelpUsed || !cafeState || cafeState.status !== "playing") return;
        cafeHelpUsed = true;
        const cs = cafeState;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        const gid = help.group.id;
        help.shortTag = (gid === "idol" || gid === "eccentric") ? "❄ ĐÓNG BĂNG 8S"
            : (gid === "cafe" ? "☕ HỒI 100% +5S"
            : (gid === "assault" || gid === "blade" ? "⚡ GIAO LIỀN 2 ĐƠN"
            : (gid === "comedy" ? "🍰 CỘNG +10 GIÂY" : "🎯 GIAO ĐƠN GẤP")));

        showSkillCutIn(help, () => {
            if (!cafeState || cafeState !== cs || cs.status !== "playing") return;
            if (gid === "idol" || gid === "eccentric") {
                cs.freezeLeft = Math.max(cs.freezeLeft, 8);
                cs.nextDouble = true;
            } else if (gid === "cafe") {
                cs.seats.forEach((s) => { if (s) s.patience = 100; });
                cs.timeLeft = Math.round((cs.timeLeft + 5) * 10) / 10;
            } else if (gid === "assault" || gid === "blade") {
                const ord = cs.seats.map((s, idx) => ({ idx, p: s ? s.patience : 999 })).sort((a, b) => a.p - b.p).slice(0, 2);
                ord.forEach((x) => { if (cs.status === "playing") serveCafeSeat(x.idx, true); });
            } else if (gid === "comedy") {
                cs.timeLeft = Math.round((cs.timeLeft + 10) * 10) / 10;
                cs.seats.forEach((s) => { if (s) s.patience = Math.min(100, s.patience + 25); });
            } else {
                let minI = 0, minP = 999;
                cs.seats.forEach((s, i) => { if (s && s.patience < minP) { minP = s.patience; minI = i; } });
                serveCafeSeat(minI, true);
            }
            if (cs.status === "playing") renderCafeGame();
        });
    }

    function renderCafeGame() {
        if (!cafeState) return;
        const cs = cafeState;
        if (cs.status !== "playing" && !activeCampaignCtx) {
            renderPlayShell({
                mode: "cafe",
                hudMetrics: [["ĐƠN", `${cs.served}/${cs.goal}`], ["ĐIỂM", cs.score.toLocaleString("vi-VN")]],
                ref: cafeRef, hideFab: true,
                stageInnerHtml: `<div class="arc41-res-wrap"><div class="arc41-res-card">
                    <div class="arc41-hud-badge">${cs.status === "won" ? "HOÀN TẤT CA TRỰC CAFÉ" : "HẾT GIỜ CA TRỰC"}</div>
                    <div class="arc41-res-rank">${cs.status === "won" ? `${cs.score.toLocaleString("vi-VN")}Đ` : "HẾT GIỜ"}</div>
                    <div class="arc41-res-grid">
                        <div class="arc41-res-kv">ĐÃ PHỤC VỤ<strong>${cs.served}/${cs.goal}</strong></div>
                        <div class="arc41-res-kv">ĐỂ LỠ<strong>${cs.missed}</strong></div>
                        <div class="arc41-res-kv">COMBO<strong>×${cs.combo}</strong></div>
                    </div>
                    <div class="arc41-hub-actions" style="justify-content:center;">
                        <button type="button" class="arc41-cta-main" id="btnCafeAgain"><span>↻ MỞ CA MỚI</span></button>
                        <button type="button" class="arc41-cta-sec" id="btnCafeToHub"><span>← VỀ SẢNH</span></button>
                    </div>
                </div></div>`,
                onRestart: () => initCafeGame(),
            });
            const ba = document.getElementById("btnCafeAgain"); if (ba) ba.addEventListener("click", () => initCafeGame());
            const bh = document.getElementById("btnCafeToHub"); if (bh) bh.addEventListener("click", () => returnToHub());
            return;
        }

        const seatsHtml = cs.seats.map((seat, idx) => {
            const isAct = idx === cs.activeSeat;
            const matchPre = isAct && isPrefixOf(cs.tray, seat.order);
            const itemsHtml = seat.order.map((iid, k) => {
                const m = CAFE_MENU_MAP[iid] || CAFE_MENU[0];
                const done = matchPre && k < cs.tray.length;
                return `${k > 0 ? `<span class="arc41-ticket-sep">→</span>` : ""}<span class="arc41-ticket-slot ${done ? "done" : ""}" title="${esc(m.label)}"><img src="${esc(m.icon)}" alt="${esc(m.label)}" decoding="async"></span>`;
            }).join("");
            const patCls = cs.freezeLeft > 0 ? "frozen" : (seat.patience <= 28 ? "low" : (seat.patience <= 58 ? "warn" : ""));
            return `
                <div class="arc41-cafe-seat ${isAct ? "active" : ""}" data-cseat="${idx}">
                    <div class="arc41-cafe-arrow">${isAct ? "▼" : ""}</div>
                    <div class="arc41-order-ticket">
                        <div class="arc41-ticket-head">
                            <span>${esc(seat.name)}</span>
                            ${seat.isVip ? `<span class="arc41-ticket-vip">VIP</span>` : ""}
                        </div>
                        <div class="arc41-ticket-items">${itemsHtml}</div>
                    </div>
                    <div class="arc41-pat-rail"><div class="arc41-pat-fill ${patCls}" id="cafePat_${idx}" style="width:${Math.round(seat.patience)}%;"></div></div>
                    <div class="arc41-guest-bust">
                        <img src="${esc(seat.fullImg)}" alt="${esc(seat.name)}" decoding="async">
                    </div>
                </div>
            `;
        }).join("");

        const trayHtml = [0, 1, 2].map((i) => {
            const iid = cs.tray[i];
            if (!iid || !CAFE_MENU_MAP[iid]) return `<span class="arc41-tray-slot empty"></span>`;
            return `<span class="arc41-tray-slot"><img src="${esc(CAFE_MENU_MAP[iid].icon)}" alt=""></span>`;
        }).join("");

        const dishesHtml = CAFE_MENU.map((m) => `
            <button type="button" class="arc41-dish-btn" data-cdish="${m.id}">
                <img src="${esc(m.icon)}" alt="${esc(m.label)}" decoding="async">
                <span>${esc(m.label)}</span>
            </button>
        `).join("");

        const stageHtml = `
            <div class="arc41-cafe-stage" style="background-image:url('${esc(VN_BG_MAP.bg_zucchero)}');">
                <div class="arc41-cafe-floor">${seatsHtml}</div>
                <div class="arc41-wood-counter">
                    <div class="arc41-counter-top">
                        <div class="arc41-tray-group">
                            <span class="arc41-tray-lbl">KHAY:</span>
                            <div class="arc41-tray-slots">${trayHtml}</div>
                        </div>
                        ${cs.flashMsg ? `<span class="arc41-counter-flash ${cs.flashErr ? "err" : ""}">${esc(cs.flashMsg)}</span>` : ""}
                        <div class="arc41-counter-btns">
                            <button type="button" class="arc41-wood-btn" id="btnCafeDump">🗑️ Đổ khay</button>
                            <button type="button" class="arc41-wood-btn ex-btn" id="btnCafeEx" ${cafeHelpUsed ? "disabled" : ""}>⚡ EX · ${cafeHelpUsed ? "0/1" : "1/1"}</button>
                        </div>
                    </div>
                    <div class="arc41-dish-bar">${dishesHtml}</div>
                </div>
            </div>
        `;

        renderPlayShell({
            mode: "cafe",
            hudMetrics: [
                ["ĐƠN", `${cs.served}/${cs.goal}`],
                ["ĐIỂM", cs.score.toLocaleString("vi-VN")],
                ["COMBO", `×${cs.combo}`],
                ["GIỜ", `${cs.timeLeft.toFixed(1)}s`, "arcCafeClockHud"],
            ],
            ref: null, // Quầy Café gọn sạch tối đa không che khách
            hideFab: true, // Nút EX đặt thẳng ngay trên mặt quầy gỗ óc chó
            stageInnerHtml: stageHtml,
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : initCafeGame(),
        });

        document.querySelectorAll("[data-cseat]").forEach((el) => {
            el.addEventListener("click", () => {
                const idx = Number(el.dataset.cseat);
                if (cafeState && cafeState.seats[idx]) {
                    cafeState.activeSeat = idx;
                    renderCafeGame();
                }
            });
        });
        document.querySelectorAll("[data-cdish]").forEach((btn) => {
            btn.addEventListener("click", () => pickCafeIngredient(btn.dataset.cdish));
        });
        const bDump = document.getElementById("btnCafeDump");
        if (bDump) bDump.addEventListener("click", () => {
            if (cafeState && cafeState.status === "playing") {
                cafeState.tray = [];
                cafeState.flashMsg = "";
                renderCafeGame();
            }
        });
        const bEx = document.getElementById("btnCafeEx");
        if (bEx) bEx.addEventListener("click", () => applyCafeAudienceHelp());
    }

    function renderActivePlayGame() {
        if (currentView !== "play") return;
        if (activeMode === "voice") renderVoiceQuiz();
        else if (activeMode === "silhouette") renderSilhouetteQuiz();
        else if (activeMode === "hack") renderHackGame();
        else if (activeMode === "memory") renderMemoryGame();
        else if (activeMode === "2048") render2048Game();
        else renderCafeGame();
    }

    // =========================================================================
    // MOUNTING, GLOBAL KEYBOARD & PUBLIC BRIDGES
    // =========================================================================
    let listenersBound = false;
    function bindGlobalArcadeListeners() {
        if (listenersBound) return;
        listenersBound = true;
        document.addEventListener("pointerdown", () => unlockArcadeBgmOnGesture(), { passive: true });
        document.addEventListener("keydown", (e) => {
            if (!arcadeActive) return;
            if (e.target && /^(?:INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
            if (cutInActive) {
                if (e.key === "Escape" || e.key === " " || e.key === "Enter") { e.preventDefault(); closeCutInOverlay(true); }
                return;
            }
            if (currentView === "vn" && vnState && !vnState.finished && !vnState.showLog) {
                if (e.key === " " || e.key === "Enter") { e.preventDefault(); advanceVnInteraction(); }
                return;
            }
            if (currentView === "play" && activeMode === "2048" && g2048 && !g2048.over) {
                const map = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down" };
                if (map[e.key]) { e.preventDefault(); move2048(map[e.key]); }
            }
            if (currentView === "play" && e.key === "Escape") {
                e.preventDefault();
                toggleArcadePause(!arcadePaused);
            }
        });
    }

    function ensureHubFrameMounted(targetHost) {
        if (!targetHost) return false;
        ensureStylesInjected();
        ensureSvgClipDefs();
        bindGlobalArcadeListeners();
        if (hostContainer === targetHost && document.getElementById("arc41Root")) return true;
        hostContainer = targetHost;
        targetHost.innerHTML = `
            <div class="arc41-root" id="arc41Root">
                <div class="arc41-ctrlbar">
                    <div class="arc41-ctrl-left">
                        <span id="arcCrownHost"></span>
                        <button type="button" class="arc41-tbtn" id="arcBgmToggleBtn"></button>
                        <span class="arc41-bgm-now" id="arcBgmNowTxt"></span>
                        <label class="arc41-vol-wrap">
                            <input type="range" id="arcBgmVolSlider" min="0" max="100" value="32">
                            <span id="arcBgmVolPct">32%</span>
                        </label>
                    </div>
                    <div class="arc41-ctrl-right">
                        <button type="button" class="arc41-tbtn" id="arcCutInToggleBtn"></button>
                        <span class="arc41-daily-pill" id="arcDailyPill"></span>
                    </div>
                </div>
                <div class="arc41-stage-host" id="arcStageBody"></div>
            </div>
        `;

        const btnBgm = document.getElementById("arcBgmToggleBtn");
        if (btnBgm) btnBgm.addEventListener("click", () => {
            arcadeBgmEnabled = !arcadeBgmEnabled;
            try { localStorage.setItem(ARC_BGM_EN_KEY, arcadeBgmEnabled ? "1" : "0"); } catch (_) {}
            syncArcadeBgmPlayback();
        });
        const sl = document.getElementById("arcBgmVolSlider");
        if (sl) sl.addEventListener("input", () => {
            arcadeBgmVolume = Math.max(0, Math.min(1, Number(sl.value || 0) / 100));
            try { localStorage.setItem(ARC_BGM_VOL_KEY, String(arcadeBgmVolume)); } catch (_) {}
            syncArcadeBgmPlayback();
        });
        const btnCi = document.getElementById("arcCutInToggleBtn");
        if (btnCi) btnCi.addEventListener("click", () => {
            arcadeCutInEnabled = !arcadeCutInEnabled;
            try { localStorage.setItem(ARC_CUTIN_KEY, arcadeCutInEnabled ? "1" : "0"); } catch (_) {}
            syncCtrlBarUi();
        });

        syncCtrlBarUi();
        return true;
    }

    function mountArcadeIntoHost(targetHost, mode) {
        if (!targetHost) return;
        ensureHubFrameMounted(targetHost);
        arcadeActive = true;
        if (mode && MODE_META[mode]) {
            activeMode = mode;
            const idx = MODE_ORDER.indexOf(mode);
            if (idx >= 0 && isChapterUnlocked(idx + 1)) selectedChapterIdx = idx;
        }
        // Pick latest unlocked un-cleared chapter by default
        const camp = getCampaignData();
        if (camp && Array.isArray(camp.chapters) && !mode) {
            const nextIdx = camp.chapters.findIndex((c) => !campaignState.cleared[c.id]);
            selectedChapterIdx = nextIdx >= 0 ? nextIdx : 0;
        }
        if (currentView === "hub") renderTacticalHub();
        syncArcadeBgmPlayback();
    }

    function onArcadeLeave() {
        arcadeActive = false;
        arcadePaused = false;
        closeCutInOverlay(false);
        stopAllGameTimers();
        stopAllAudioClean();
        stopAndReleaseArcadeBgm(true);
    }

    window.__elmoMountArcade = mountArcadeIntoHost;
    window.__elmoOnArcadeLeave = onArcadeLeave;
    window.__elmoOpenArcade = function (mode) {
        if (typeof window.__elmoSwitchMainTab === "function") {
            window.__elmoSwitchMainTab("hub", { hubSub: "arcade", arcadeMode: mode || "voice" });
        } else if (hostContainer) {
            mountArcadeIntoHost(hostContainer, mode || "voice");
        }
    };
    window.__elmoCloseArcade = onArcadeLeave;
})();
