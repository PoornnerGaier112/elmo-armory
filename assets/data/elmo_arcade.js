/* ============================================================================
 * ELMO ARMORY V4.1b — TACTICAL ARCADE + CHIẾN DỊCH 6 CHƯƠNG MINI-VN + 6 MINI-GAMES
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
    const V41B = window.__ELMO_ARCADE_V41B || {};
    const COMMANDER_AVATAR_URL = V41B.commanderAvatar || "assets/icons/arcade/commander_avatar.webp";
    const COMMANDER_FULL_URL = V41B.commanderFull || "assets/arcade/commander_full.webp";
    const SILHOUETTE_VALID_MAP = (V41B.silhouettes && typeof V41B.silhouettes === "object") ? V41B.silhouettes : {};
    const VOICE_QUIZ_MANIFEST = (V41B.voiceQuiz && typeof V41B.voiceQuiz === "object") ? V41B.voiceQuiz : {};
    const CUTIN_FOCUS_MAP = (V41B.cutinFocus && typeof V41B.cutinFocus === "object") ? V41B.cutinFocus : {};
    const VN_AUDIO_MANIFEST = (V41B.vnAudio && typeof V41B.vnAudio === "object") ? V41B.vnAudio : {};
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
            accent: "#f97316", accentInk: "#0b0e14", bgKey: "bg_cargo", iconKey: "game_2048",
            leadDollId: "doll_balthilde", leadFull: "assets/tdolls/doll_balthilde_full.webp",
            desc: "Hợp nhất vật phẩm khí tài Elmo né hòm đạn kẹt trục.",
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
        2:    { rank: "1★",       label: "Phế Liệu",    icon: "assets/icons/gfl1_parts.png",              bg: "linear-gradient(145deg,#1e293b,#0f172a)", bd: "#64748b", fg: "#e2e8f0" },
        4:    { rank: "2★",       label: "Mảnh Sụp Đổ", icon: "assets/icons/icon_piece.png",              bg: "linear-gradient(145deg,#1e3a5f,#0c1e36)", bd: "#38bdf8", fg: "#bae6fd" },
        8:    { rank: "3★",       label: "Dummy Core",  icon: "assets/icons/gfl1_dummy_core.png",         bg: "linear-gradient(145deg,#134e4a,#082f2d)", bd: "#2dd4bf", fg: "#99f6e4" },
        16:   { rank: "3★+",      label: "Hợp Đồng",    icon: "assets/icons/gfl1_contract.png",           bg: "linear-gradient(145deg,#3b1d5e,#1e1035)", bd: "#a855f7", fg: "#e9d5ff" },
        32:   { rank: "4★",       label: "Vé Thường",   icon: "assets/icons/icon_standard.png",           bg: "linear-gradient(145deg,#5b260b,#2b1105)", bd: "#fb923c", fg: "#fed7aa" },
        64:   { rank: "5★",       label: "Vé Giới Hạn", icon: "assets/icons/icon_targeted.png",           bg: "linear-gradient(145deg,#662d09,#2d1204)", bd: "#f97316", fg: "#ffedd5" },
        128:  { rank: "FO4",      label: "Lunchbox",    icon: "assets/icons/icon_lunchbox.png",           bg: "linear-gradient(145deg,#713f12,#361b06)", bd: "#facc15", fg: "#fef08a" },
        256:  { rank: "CORE 4★",  label: "Lõi 4★",      icon: "assets/icons/arcade/game_2048.webp",       bg: "linear-gradient(145deg,#1d4ed8,#0f235c)", bd: "#60a5fa", fg: "#dbeafe" },
        512:  { rank: "WPN 5★",   label: "Hộp Súng 5★", icon: "assets/icons/icon_weapon_selector.png",    bg: "linear-gradient(145deg,#0f766e,#063a37)", bd: "#34d399", fg: "#d1fae5" },
        1024: { rank: "ELMO",     label: "Thẻ Elmo",    icon: "assets/icons/icon_doll_selector.png",      bg: "linear-gradient(145deg,#831843,#3b0a20)", bd: "#f472b6", fg: "#fce7f3" },
        2048: { rank: "Thệ Ước",  label: "Nhẫn Thệ Ước",icon: "assets/arcade/items/item_oath_ring.webp",  bg: "linear-gradient(145deg,#a16207,#4c1d95)", bd: "#fde047", fg: "#fef9c3" },
    };

    // === V4.0B VERBATIM LORE DATASETS INJECTED BELOW ===
    const ARC_ICONS = {
        commander_avatar: "assets/icons/arcade/commander_avatar.webp",
        commander_full:   COMMANDER_FULL_URL,
        elmo_crest:       "assets/icons/ui/elmo_crest.webp",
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
        "doll_tololo": {"en": "Morte Lumina", "vi": "Ánh Sao Diệt Vong", "full": "assets/tdolls/doll_tololo_full.webp", "voice": "assets/voices/skills/doll_tololo_skill.mp3", "fbVoice": "assets/voices/doll_tololo_obtain.ogg", "sfx": "assets/sfx/arcade_skills/skill_support.mp3"},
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

    // Bộ từ vựng RobCo Termlink 4 cấp độ chuẩn Fallout 4 (Pattern-Cluster 5/6/8/10 ký tự đồng nhất!)
    const HACK_BANKS = {
        novice: {
            label: "Novice (5 chữ)",
            wordLen: 5,
            tier: "easy",
            wordCount: 9,
            bracketCount: 5,
            lists: [
                ["POWER", "TOWER", "LOWER", "ROVER", "COVER", "MOVER", "PIPER", "VIPER", "WIPER", "HYPER", "CYBER", "LASER", "WATER", "LAYER", "CODER", "RIDER", "WIDER", "MINER", "LINER", "DINER", "FIBER", "TIGER", "BOXER", "SUPER", "OUTER", "ENTER", "UNDER", "RADAR", "SOLAR", "ARMOR", "VAULT", "SYNTH"],
                ["VAULT", "FAULT", "BUILT", "GUILT", "QUILT", "STILT", "SPILT", "SMELT", "SPELT", "DWELT", "DEALT", "MEANT", "PLANT", "SLANT", "GRANT", "CHANT", "GIANT", "PAINT", "SAINT", "FAINT", "POINT", "JOINT", "PRINT", "FLINT", "GLINT", "STINT", "SHOUT", "SCOUT", "ABOUT", "ROBOT"],
                ["RADAR", "SONAR", "SOLAR", "POLAR", "MOLAR", "LUNAR", "CEDAR", "SUGAR", "CIGAR", "VIGOR", "RIGOR", "VALOR", "MANOR", "MAJOR", "MINOR", "PRIOR", "ARMOR", "ARBOR", "ERROR", "ACTOR", "MOTOR", "ROTOR", "TUTOR", "RAZOR", "LASER", "VAPOR", "FAVOR", "LABOR", "POWER", "PIPER"],
            ],
        },
        advanced: {
            label: "Advanced (6 chữ)",
            wordLen: 6,
            tier: "normal",
            wordCount: 10,
            bracketCount: 5,
            lists: [
                ["RAIDER", "SNIPER", "CIPHER", "BUNKER", "HUNTER", "BUSTER", "CASTER", "MASTER", "FASTER", "WASTER", "FILTER", "HALTER", "FALTER", "BETTER", "LETTER", "SETTER", "MATTER", "BATTER", "LATTER", "RANGER", "DANGER", "HANGER", "SINGER", "FINGER", "LENDER", "SENDER", "TENDER", "FENDER", "RENDER", "VENDOR", "TARGET", "PLASMA"],
                ["ROCKET", "SOCKET", "POCKET", "LOCKET", "JACKET", "PACKET", "BUCKET", "TICKET", "PICKET", "WICKET", "TARGET", "MARKET", "BASKET", "GASKET", "CASKET", "MUSKET", "TURRET", "BULLET", "HELMET", "SECRET", "PLANET", "MAGNET", "SIGNET", "HORNET", "CORNET", "SONNET", "BONNET", "GARNET", "CARPET", "PUPPET", "VAULTS", "SYNTHS"],
                ["FUSION", "VISION", "LESION", "REGION", "LEGION", "NATION", "RATION", "MOTION", "NOTION", "POTION", "LOTION", "OPTION", "ACTION", "CANYON", "CARBON", "BEACON", "DEACON", "FALCON", "WEAPON", "DRAGON", "PISTON", "BUTTON", "COTTON", "MUTTON", "PRISON", "POISON", "SEASON", "REASON", "PERSON", "BOSTON", "ARMORY", "SHIELD"],
            ],
        },
        expert: {
            label: "Expert (8 chữ)",
            wordLen: 8,
            tier: "hard",
            wordCount: 12,
            bracketCount: 5,
            lists: [
                ["TERMINAL", "SENTINEL", "PROTOCOL", "PERSONAL", "EXTERNAL", "INTERNAL", "MATERIAL", "IMPERIAL", "MEMORIAL", "TUTORIAL", "REGIONAL", "NATIONAL", "RATIONAL", "OPTIONAL", "TACTICAL", "CRITICAL", "CHEMICAL", "CLINICAL", "VERTICAL", "PHYSICAL", "SURGICAL", "RADICALS", "MINERALS", "GENERALS", "ARSENALS", "JOURNALS", "THERMALS", "PORTABLE", "PROBABLE", "OVERSEER", "REVENANT", "CARBINES"],
                ["MUTATION", "ROTATION", "LOCATION", "RELATION", "CREATION", "NOTATION", "VOCATION", "DURATION", "CURATION", "FIXATION", "TAXATION", "CITATION", "AVIATION", "EQUATION", "INVASION", "DECISION", "REVISION", "DIVISION", "MISSIONS", "SESSIONS", "PASSIONS", "FACTIONS", "SECTIONS", "VERSIONS", "TENSIONS", "PENSIONS", "MANSIONS", "CAUTIONS", "PORTIONS", "STATIONS", "RATIONAL", "TERMINAL"],
                ["TRACKING", "CRACKING", "STACKING", "BLOCKING", "CLOCKING", "SHOCKING", "KNOCKING", "LOCKINGS", "HACKINGS", "PACKINGS", "BACKINGS", "MARKINGS", "PARKINGS", "SPARKING", "STARTING", "CHARTING", "CRAFTING", "DRAFTING", "SHIFTING", "DRIFTING", "LIFTINGS", "SIFTINGS", "SCANNING", "PLANNING", "SPANNING", "BURSTING", "TRUSTING", "CRUSTING", "DUSTINGS", "BLASTING"],
            ],
        },
        master: {
            label: "Master (10 chữ)",
            wordLen: 10,
            tier: "hard",
            wordCount: 14,
            bracketCount: 6,
            lists: [
                ["FOUNDATION", "GENERATION", "OPERATIONS", "PROTECTION", "COLLECTION", "CONNECTION", "CORRECTION", "INSPECTION", "EXTRACTION", "DETONATION", "AUTOMATION", "NAVIGATION", "SIMULATION", "EVALUATION", "REGULATION", "POPULATION", "ACTIVATION", "MOTIVATION", "RADIATIONS", "VIOLATIONS", "ISOLATIONS", "EXCURSIONS", "INCURSIONS", "DIVERSIONS", "CONVERSION", "DISPERSION", "EXPANSIONS", "DIMENSIONS", "DEPLOYMENT", "SETTLEMENT"],
                ["DEPLOYMENT", "MANAGEMENT", "ASSIGNMENT", "ADJUSTMENT", "INSTRUMENT", "EXPERIMENT", "SETTLEMENT", "ENGAGEMENT", "ENROLLMENT", "ASSESSMENT", "ATTACHMENT", "DETACHMENT", "DEPARTMENT", "CONTAINING", "DETONATING", "CALIBRATED", "OVERLOADED", "ENCRYPTING", "DECRYPTING", "PROTECTING", "COLLECTING", "CONNECTING", "CORRECTING", "INSPECTING", "EXTRACTING", "PROJECTING", "DETECTINGS", "SELECTINGS", "FOUNDATION", "PROTECTION"],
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
    const LB_HIST_KEY = "elmo_arcade_lb_hist_v1";
    const MEM_SCALE_KEY = "elmo_arcade_mem_size_v1";
    const DAILY_MAX_CLAIMS = 3;
    const DAILY_REWARD_STD = 2;
    const DAILY_REWARD_PROD = 300;

    // =========================================================================
    // V4.1b TACTICAL STYLESHEET (RESPONSIVE 1366x768 @ 100%, 1440x900 & iOS 390x844)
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
            width: 100%; max-width: 100%; overflow-x: hidden;
            color: var(--a-ivory);
            font-family: var(--a-ui);
            display: flex; flex-direction: column; gap: 8px;
            isolation: isolate;
        }
        .arc41-root *, .arc41-root *::before, .arc41-root *::after { box-sizing: border-box; }
        .arc41-root button:focus-visible, .arc41-lb-modal button:focus-visible {
            outline: 2.5px solid #facc15; outline-offset: 2px;
        }

        /* === COMPACT TOP CONTROL STRIP === */
        .arc41-ctrlbar {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
            padding: 5px 10px;
            background: #0b0e14;
            border: 2px solid #f8fafc; border-left: 6px solid var(--a-accent);
            box-shadow: 4px 4px 0 #000;
        }
        .arc41-ctrl-left, .arc41-ctrl-right { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
        .arc41-crown-badge {
            display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px;
            background: linear-gradient(135deg, #facc15, #f59e0b); color: #0b0e14;
            font-family: var(--a-disp); font-weight: 900; font-size: 12px;
            letter-spacing: 0.05em; text-transform: uppercase;
            border: 2px solid #fffbeb; box-shadow: 3px 3px 0 #000;
        }
        .arc41-tbtn {
            display: inline-flex; align-items: center; gap: 5px;
            min-height: 30px; padding: 3px 9px;
            background: #141a26; color: #f8fafc;
            border: 1.5px solid rgba(248, 250, 252, 0.4);
            font-family: var(--a-mono); font-size: 11px; font-weight: 700;
            cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            transition: background-color 0.1s linear, border-color 0.1s linear;
        }
        .arc41-tbtn:hover { border-color: var(--a-accent); color: #fff; }
        .arc41-tbtn.off { opacity: 0.55; border-color: rgba(148, 163, 184, 0.3); }
        .arc41-bgm-now { font-family: var(--a-mono); font-size: 11px; color: #cbd5e1; max-width: 230px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .arc41-vol-wrap { display: inline-flex; align-items: center; gap: 5px; font-family: var(--a-mono); font-size: 11px; color: #cbd5e1; }
        .arc41-vol-wrap input[type="range"] { width: 64px; accent-color: var(--a-accent); cursor: pointer; }
        .arc41-daily-pill {
            display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px;
            background: #151c28; border: 1.5px solid #fbbf24;
            font-family: var(--a-mono); font-size: 11px; font-weight: 800; color: #fde047;
        }

        /* === MAIN STAGE HOST (FITS 1366x768 @ 100% ZOOM!) === */
        .arc41-stage-host {
            position: relative; width: 100%;
            min-height: min(536px, calc(100dvh - 170px));
            background: var(--a-bg); border: 3px solid var(--a-ivory);
            box-shadow: 6px 6px 0 #000; overflow: hidden;
        }

        /* =====================================================================
           SẢNH TACTICAL ARCADE V4.1b (KHÔNG CHE MẶT + POSTER CHIẾN DỊCH)
           ===================================================================== */
        .arc41-hub {
            position: relative; width: 100%;
            min-height: min(536px, calc(100dvh - 170px));
            display: grid; grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
            background-color: var(--a-bg); overflow: hidden;
        }
        .arc41-hub::before {
            content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
            background-image: linear-gradient(to right, rgba(248,250,252,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(248,250,252,0.04) 1px, transparent 1px);
            background-size: 32px 32px;
        }
        .arc41-hub-bg { position: absolute; inset: 0; z-index: 0; pointer-events: none; background-image: var(--hub-bg); background-size: cover; background-position: center; opacity: 0.44; transition: opacity 0.25s ease; }
        .arc41-hub-wedge { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(108deg, #0b0e14 0%, #0b0e14 49%, rgba(11,14,20,0.62) 53%, rgba(11,14,20,0.28) 100%); }
        .arc41-hub-accent-stripe { position: absolute; inset: 0; z-index: 2; pointer-events: none; background: var(--a-accent); clip-path: polygon(52.2% 0%, 53.6% 0%, 46.8% 100%, 45.4% 100%); opacity: 0.92; }
        .arc41-hub-halftone { position: absolute; inset: 0; z-index: 2; pointer-events: none; background-image: radial-gradient(circle, rgba(248,250,252,0.14) 1.2px, transparent 1.45px); background-size: 11px 11px; -webkit-mask-image: linear-gradient(108deg, transparent 38%, rgba(0,0,0,0.6) 56%, transparent 82%); mask-image: linear-gradient(108deg, transparent 38%, rgba(0,0,0,0.6) 56%, transparent 82%); }

        .arc41-hub-left {
            position: relative; z-index: 10; padding: 14px 20px 14px 18px;
            display: flex; flex-direction: column; justify-content: space-between; gap: 10px; min-width: 0;
        }
        .arc41-hub-kicker-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-right: 18px; }
        .arc41-hub-kicker {
            display: inline-flex; align-items: center; gap: 7px; padding: 3px 11px;
            background: var(--a-accent); color: var(--a-accent-ink);
            font-family: var(--a-disp); font-style: italic; font-weight: 900; font-size: 12px;
            letter-spacing: 0.08em; text-transform: uppercase;
            border: 2px solid #f8fafc; box-shadow: 4px 4px 0 #000; transform: skewX(-12deg);
        }
        .arc41-hub-kicker > span { transform: skewX(12deg); display: inline-block; }
        .arc41-hatch { font-family: var(--a-mono); font-size: 11px; font-weight: 800; color: rgba(248,250,252,0.78); letter-spacing: 0.06em; margin-right: 18px; white-space: nowrap; }

        .arc41-playmode-bar { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 8px; padding-right: 14px; }
        .arc41-campaign-only-bar {
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            min-height: 38px; padding: 6px 14px; margin-right: 14px;
            background: var(--a-ivory); color: #0b0e14;
            border: 2px solid var(--a-accent); box-shadow: 4px 4px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 14px; font-weight: 900;
            letter-spacing: 0.04em; text-transform: uppercase; line-height: 1.15;
            clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
        }
        .arc41-campaign-only-bar .arc41-camp-prog {
            font-family: var(--a-mono); font-style: normal; font-size: 11.5px; font-weight: 900;
            padding: 2px 8px; background: #0b0e14; color: var(--a-accent);
        }
        .arc41-pm-btn {
            min-height: 38px; padding: 6px 12px; background: #141925; color: #cbd5e1;
            border: 2px solid rgba(248,250,252,0.35); box-shadow: 4px 4px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 13.5px; font-weight: 900;
            letter-spacing: 0.04em; text-transform: uppercase; line-height: 1.15;
            cursor: pointer; touch-action: manipulation;
            clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
            transition: background-color 0.12s linear, color 0.12s linear;
        }
        .arc41-pm-btn:hover:not(.locked) { border-color: var(--a-accent); color: #fff; }
        .arc41-pm-btn.active { background: var(--a-ivory); color: #0b0e14; border-color: var(--a-accent); }
        .arc41-pm-btn.locked { opacity: 0.65; border-style: dashed; border-color: #64748b; color: #94a3b8; font-size: 11px; font-style: normal; }

        .arc41-ch-strip { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 5px; padding-right: 14px; }
        .arc41-ch-node {
            position: relative; min-height: 40px; padding: 4px 3px;
            background: #121722; color: #94a3b8; border: 2px solid rgba(248,250,252,0.25); box-shadow: 3px 3px 0 #000;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
            cursor: pointer; touch-action: manipulation; font-family: var(--a-mono); font-size: 10.5px; font-weight: 800;
        }
        .arc41-ch-node.unlocked { color: #f8fafc; border-color: rgba(248,250,252,0.55); }
        .arc41-ch-node.cleared { border-color: #22c55e; background: #0e1f1b; color: #86efac; }
        .arc41-ch-node.active { background: var(--a-accent); color: #0b0e14; border-color: #f8fafc; box-shadow: 4px 4px 0 #000; transform: translateY(-2px); }
        .arc41-ch-node.locked { opacity: 0.45; cursor: not-allowed; }
        .arc41-ch-rank { font-size: 9.5px; font-weight: 900; padding: 0 4px; background: #0b0e14; color: #fde047; }

        /* Campaign Chapter Poster Card */
        .arc41-ch-poster {
            position: relative; flex: 1; min-height: 245px; margin-right: 16px;
            border: 2.5px solid #f8fafc; border-left: 6px solid var(--a-accent);
            box-shadow: 6px 6px 0 #000; overflow: hidden;
            display: flex; flex-direction: column; justify-content: space-between; background: #0f1522;
        }
        .arc41-ch-poster-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center; filter: brightness(0.95) contrast(1.04); }
        .arc41-ch-poster-scrim { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(11,14,20,0.44) 0%, rgba(11,14,20,0.08) 42%, rgba(11,14,20,0.93) 100%); }
        .arc41-ch-poster-top { position: relative; z-index: 3; padding: 9px 12px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; }
        .arc41-poster-pill { padding: 3px 9px; background: rgba(11,14,20,0.88); border: 1.5px solid rgba(248,250,252,0.65); font-family: var(--a-mono); font-size: 11px; font-weight: 800; color: #f8fafc; }
        .arc41-poster-rank { padding: 3px 10px; background: linear-gradient(135deg, #facc15, #f59e0b); color: #0b0e14; border: 2px solid #fff; box-shadow: 3px 3px 0 #000; font-family: var(--a-disp); font-weight: 900; font-size: 13px; }
        .arc41-ch-poster-bot { position: relative; z-index: 3; padding: 11px 13px; display: flex; flex-direction: column; gap: 5px; }
        .arc41-ch-story-title { font-family: var(--a-disp); font-style: italic; font-weight: 900; font-size: 19px; color: #fff; line-height: 1.15; text-shadow: 2px 2px 0 #000; }
        .arc41-ch-story-sub { font-family: var(--a-mono); font-size: 11px; color: #e2e8f0; line-height: 1.35; }
        .arc41-poster-leads { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 2px; }
        .arc41-lead-chip { padding: 2px 8px; background: rgba(255,107,43,0.24); border: 1px solid var(--a-accent); color: #fff; font-family: var(--a-ui); font-size: 11px; font-weight: 800; }
        .arc41-poster-btns { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 3px; }

        /* 6-Game List (Freeplay ONLY — generous right padding so "04 LẬT THẺ CHIBI" never clips!) */
        .arc41-game-list { display: flex; flex-direction: column; gap: 6px; padding-right: 18px; }
        .arc41-game-btn {
            position: relative; display: flex; align-items: center; justify-content: space-between; gap: 8px;
            width: 100%; min-height: 41px; padding: 6px 28px 6px 10px;
            background: #101520; color: #e2e8f0; border: 2px solid rgba(248,250,252,0.32); box-shadow: 4px 4px 0 #000;
            clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
            cursor: pointer; text-align: left; touch-action: manipulation;
            transition: transform 0.1s ease, background-color 0.1s linear, color 0.1s linear;
        }
        .arc41-game-btn:hover { border-color: var(--a-ivory); background: #192233; transform: translateX(4px); }
        .arc41-game-btn.active { background: var(--a-ivory); color: #0b0e14; border-color: var(--a-accent); transform: translateX(6px); box-shadow: 6px 6px 0 #000; }
        .arc41-game-left { display: flex; align-items: center; gap: 9px; min-width: 0; flex: 1; }
        .arc41-game-num { display: inline-flex; align-items: center; justify-content: center; min-width: 28px; height: 22px; padding: 0 4px; background: var(--item-accent, var(--a-accent)); color: #0b0e14; font-family: var(--a-mono); font-size: 11.5px; font-weight: 900; flex-shrink: 0; }
        .arc41-game-btn.active .arc41-game-num { background: #0b0e14; color: var(--item-accent, var(--a-accent)); }
        .arc41-game-title { font-family: var(--a-disp); font-style: italic; font-size: 15.5px; font-weight: 900; letter-spacing: 0.02em; text-transform: uppercase; line-height: 1.18; white-space: nowrap; padding-right: 8px; }
        .arc41-game-tag { font-family: var(--a-mono); font-size: 10.5px; font-weight: 800; opacity: 0.78; flex-shrink: 0; }

        .arc41-hub-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding-top: 2px; }
        .arc41-cta-main {
            display: inline-flex; align-items: center; justify-content: center; gap: 8px;
            min-height: 44px; padding: 8px 22px; background: var(--a-accent); color: var(--a-accent-ink);
            border: 3px solid #f8fafc; box-shadow: 5px 5px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 17px; font-weight: 900;
            letter-spacing: 0.06em; text-transform: uppercase; line-height: 1.15;
            cursor: pointer; touch-action: manipulation; transform: skewX(-10deg);
            transition: background-color 0.1s linear, transform 0.09s ease;
        }
        .arc41-cta-main > span { transform: skewX(10deg); display: inline-block; }
        .arc41-cta-main:hover { background: #f8fafc; color: #0b0e14; border-color: var(--a-accent); transform: skewX(-10deg) translate(-2px, -2px); }
        .arc41-cta-main:active { transform: skewX(-10deg) translate(2px, 2px); box-shadow: 2px 2px 0 #000; }
        .arc41-cta-sec {
            display: inline-flex; align-items: center; justify-content: center; gap: 6px;
            min-height: 42px; padding: 7px 14px; background: #111622; color: #f8fafc;
            border: 2px solid var(--a-accent); box-shadow: 4px 4px 0 #000;
            font-family: var(--a-ui); font-size: 12.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em;
            cursor: pointer; touch-action: manipulation; transform: skewX(-10deg);
        }
        .arc41-cta-sec > span { transform: skewX(10deg); display: inline-block; }
        .arc41-cta-sec:hover:not(.locked), .arc41-cta-sec.open { background: var(--a-accent); color: #0b0e14; border-color: #f8fafc; }
        .arc41-cta-sec.locked { border-color: #64748b; color: #94a3b8; opacity: 0.72; }

        /* Right Panel: 100% UNOBSTRUCTED Champion / Briefing Art + Compact Bottom Dock */
        .arc41-hub-right {
            position: relative; z-index: 10; padding: 10px 16px 12px 10px;
            display: flex; flex-direction: column; justify-content: flex-end;
            overflow: hidden; min-height: 410px;
        }
        .arc41-hub-doll-art {
            position: absolute; left: 50%; top: 2%; transform: translateX(-48%);
            height: 90%; width: auto; max-width: 94%;
            object-fit: contain; object-position: top center;
            pointer-events: none; z-index: 2; opacity: 0.98;
            filter: drop-shadow(-3px 0 0 rgba(248,250,252,0.85)) drop-shadow(6px 6px 0 #0b0e14);
        }
        .arc41-hub-doll-art.is-commander {
            top: 1.5%; height: 92%; max-width: 92%; transform: translateX(-50%);
            filter: drop-shadow(0 0 16px rgba(250,204,21,0.52)) drop-shadow(-2px 0 0 rgba(254,240,138,0.88)) drop-shadow(6px 6px 0 #0b0e14);
        }
        .arc41-hub-bottom-dock {
            position: relative; z-index: 6;
            background: rgba(11, 14, 20, 0.93);
            border: 2px solid #f8fafc; border-left: 5px solid var(--a-accent); box-shadow: 5px 5px 0 #000;
            padding: 8px 11px; display: flex; flex-direction: column; gap: 6px;
        }
        .arc41-hub-bottom-dock.is-commander-champ {
            border-color: #facc15; border-left: 5px solid #facc15;
            background: linear-gradient(135deg, rgba(17, 23, 38, 0.96), rgba(45, 31, 9, 0.92));
            box-shadow: 0 0 18px rgba(250, 204, 21, 0.25), 5px 5px 0 #000;
        }
        .arc41-champ-head, .arc41-brief-head {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
        }
        .arc41-champ-pill {
            display: inline-flex; align-items: center; gap: 5px; padding: 2px 9px;
            background: linear-gradient(135deg, #facc15, #f59e0b); color: #0b0e14;
            border: 1.5px solid #fffbeb; box-shadow: 2px 2px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 12.5px; font-weight: 900;
            letter-spacing: 0.04em; text-transform: uppercase; cursor: pointer;
        }
        .arc41-champ-pill.cmd {
            background: linear-gradient(135deg, #fef08a, #f59e0b);
            box-shadow: 0 0 10px rgba(250, 204, 21, 0.55), 2px 2px 0 #000;
        }
        .arc41-my-rank-pill {
            padding: 2px 8px; background: #141b29; color: #e2e8f0;
            border: 1px solid rgba(248, 250, 252, 0.35);
            font-family: var(--a-mono); font-size: 10.5px; font-weight: 800;
        }
        .arc41-my-rank-pill.cmd {
            background: rgba(250, 204, 21, 0.18); border-color: #facc15; color: #fde047;
        }
        .arc41-brief-host {
            display: inline-flex; align-items: center; gap: 5px; padding: 2px 9px;
            background: var(--a-accent); color: #0b0e14; border: 1.5px solid #f8fafc; box-shadow: 2px 2px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 12.5px; font-weight: 900;
            letter-spacing: 0.04em; text-transform: uppercase;
        }
        .arc41-brief-status {
            padding: 2px 9px; background: #141b29; color: #fde047;
            border: 1.5px solid var(--a-accent);
            font-family: var(--a-mono); font-size: 11px; font-weight: 900;
        }
        .arc41-brief-status.cleared {
            background: #14532d; border-color: #4ade80; color: #bbf7d0;
        }
        .arc41-hub-taunt-line {
            font-family: var(--a-body); font-size: 12.5px; color: #f1f5f9; line-height: 1.4;
            font-style: italic;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
        }
        .arc41-hub-brief-line { font-family: var(--a-body); font-size: 12px; color: #e2e8f0; line-height: 1.38; }
        .arc41-hub-dock-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 7px; }
        .arc41-hub-stat-tags { display: flex; flex-wrap: wrap; gap: 6px; }
        .arc41-stag {
            font-family: var(--a-mono); font-size: 11px; font-weight: 800; padding: 3px 8px;
            background: #f8fafc; color: #0b0e14; border: 1.5px solid #000; box-shadow: 2px 2px 0 #000; cursor: pointer;
        }
        .arc41-stag.acc { background: var(--a-accent); color: #0b0e14; border-color: #f8fafc; }
        .arc41-lb-trigger {
            display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 4px 12px;
            background: linear-gradient(135deg, #facc15, #f59e0b); color: #0b0e14;
            border: 2px solid #fff; box-shadow: 4px 4px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 13.5px; font-weight: 900;
            letter-spacing: 0.05em; text-transform: uppercase; cursor: pointer; touch-action: manipulation;
        }
        .arc41-lb-trigger:hover { background: #fff; color: #0b0e14; border-color: #f59e0b; }

        /* =====================================================================
           FULL LEADERBOARD MODAL (🏆 BẢNG XẾP HẠNG + THOẠI KHOE & RỚT ĐÀI ▼)
           ===================================================================== */
        .arc41-lb-modal {
            position: fixed; inset: 0; z-index: 99980;
            background: rgba(5, 8, 15, 0.84); backdrop-filter: blur(4px);
            display: none; align-items: center; justify-content: center; padding: 14px;
        }
        .arc41-lb-modal.open { display: flex; }
        .arc41-lb-dialog {
            width: min(740px, 100%); max-height: min(86dvh, 720px);
            background: #0b0e14; border: 3px solid #f8fafc; border-top: 6px solid var(--a-accent, #ff6b2b);
            box-shadow: 10px 10px 0 #000; display: flex; flex-direction: column; overflow: hidden;
            color: #f8fafc; font-family: "Chakra Petch", "Be Vietnam Pro", sans-serif;
        }
        .arc41-lb-mhead {
            padding: 11px 16px; background: #111726; border-bottom: 2px solid rgba(248,250,252,0.2);
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
        }
        .arc41-lb-mtitle {
            font-family: "Phudu", "Chakra Petch", sans-serif; font-style: italic;
            font-size: 20px; font-weight: 900; color: #facc15; text-transform: uppercase;
            display: flex; align-items: center; gap: 8px;
        }
        .arc41-lb-mtabs { display: flex; flex-wrap: wrap; gap: 5px; padding: 8px 14px; background: #0d121d; border-bottom: 1.5px solid rgba(248,250,252,0.14); }
        .arc41-lb-mtab { padding: 4px 10px; background: #141a26; color: #cbd5e1; border: 1.5px solid rgba(248,250,252,0.25); font-family: "JetBrains Mono", monospace; font-size: 11px; font-weight: 800; cursor: pointer; }
        .arc41-lb-mtab.active { background: #ff6b2b; color: #0b0e14; border-color: #fff; }
        .arc41-lb-mbody { flex: 1; overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 7px; }
        .arc41-lb-row { display: grid; grid-template-columns: 36px 42px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 8px 10px; background: #131926; border: 1.5px solid rgba(248,250,252,0.16); }
        .arc41-lb-row.is-player { background: linear-gradient(90deg, rgba(255,107,43,0.28), rgba(250,204,21,0.18)); border: 2px solid #facc15; box-shadow: 0 0 14px rgba(250,204,21,0.28), 3px 3px 0 #000; }
        .arc41-lb-row.is-dropped { border-left: 4px solid #ef4444; background: rgba(127,29,29,0.24); }
        .arc41-lb-rk { font-family: "JetBrains Mono", monospace; font-weight: 900; font-size: 14px; color: #94a3b8; text-align: center; }
        .arc41-lb-row.rk-1 .arc41-lb-rk { color: #facc15; font-size: 17px; }
        .arc41-lb-row.rk-2 .arc41-lb-rk { color: #e2e8f0; font-size: 16px; }
        .arc41-lb-row.rk-3 .arc41-lb-rk { color: #fb923c; font-size: 16px; }
        .arc41-lb-ava { width: 40px; height: 40px; object-fit: cover; object-position: top center; background: #0b0e14; border: 2px solid rgba(248,250,252,0.45); }
        .arc41-lb-row.is-player .arc41-lb-ava { border-color: #facc15; box-shadow: 0 0 8px rgba(250,204,21,0.55); }
        .arc41-lb-info { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .arc41-lb-name-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
        .arc41-lb-name { font-weight: 800; font-size: 13.5px; color: #fff; }
        .arc41-lb-drop { display: inline-flex; align-items: center; gap: 2px; padding: 1px 6px; background: #dc2626; color: #fff; border: 1px solid #fecaca; font-family: "JetBrains Mono", monospace; font-size: 10px; font-weight: 900; }
        .arc41-lb-quote { font-family: "Be Vietnam Pro", sans-serif; font-size: 11.5px; color: #cbd5e1; line-height: 1.35; }
        .arc41-lb-row.is-dropped .arc41-lb-quote { color: #fecaca; font-style: italic; }
        .arc41-lb-val { font-family: "JetBrains Mono", monospace; font-weight: 900; font-size: 13.5px; color: #ff6b2b; white-space: nowrap; }
        .arc41-lb-row.is-player .arc41-lb-val { color: #fde047; }

        /* SLIDE-OUT MODIFIER DRAWER */
        .arc41-drawer-backdrop { position: absolute; inset: 0; z-index: 38; background: rgba(5,8,14,0.74); display: none; justify-content: flex-end; }
        .arc41-drawer-backdrop.open { display: flex; }
        .arc41-drawer { width: min(470px, 100%); height: 100%; overflow-y: auto; background: #0b0e14; border-left: 4px solid var(--a-accent); box-shadow: -8px 0 0 #000; padding: 14px 16px; display: flex; flex-direction: column; gap: 11px; }
        .arc41-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 8px; border-bottom: 2px solid rgba(248,250,252,0.2); }
        .arc41-drawer-title { font-family: var(--a-disp); font-style: italic; font-size: 16px; font-weight: 900; color: var(--a-accent); text-transform: uppercase; line-height: 1.18; }
        .arc41-mult-banner { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 11px; background: linear-gradient(90deg, rgba(255,107,43,0.22), rgba(250,204,21,0.12)); border: 2px solid var(--a-accent); font-family: var(--a-mono); font-size: 12px; font-weight: 800; }
        .arc41-mult-banner strong { color: #fde047; font-size: 15px; }
        .arc41-cfg-group { display: flex; flex-direction: column; gap: 6px; }
        .arc41-cfg-lbl { font-family: var(--a-mono); font-size: 11px; font-weight: 800; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.05em; }
        .arc41-chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
        .arc41-chip { min-height: 32px; padding: 4px 10px; background: #141a26; color: #e2e8f0; border: 1.5px solid rgba(248,250,252,0.3); font-family: var(--a-ui); font-size: 12px; font-weight: 700; cursor: pointer; touch-action: manipulation; }
        .arc41-chip:hover:not(:disabled) { border-color: var(--a-accent); color: #fff; }
        .arc41-chip.active { background: var(--a-accent); color: #0b0e14; border-color: #f8fafc; box-shadow: 3px 3px 0 #000; font-weight: 800; }
        .arc41-chip.mod-endless.active { background: #a855f7; color: #fff; border-color: #f5d0fe; }
        .arc41-chip:disabled { opacity: 0.42; cursor: not-allowed; }
        .arc41-mod-locked-box { padding: 10px 12px; background: #141925; border: 2px dashed #64748b; color: #cbd5e1; font-family: var(--a-body); font-size: 12.5px; line-height: 1.45; }

        /* =====================================================================
           MINI-VN PLAYER + BLUE ARCHIVE EMOTE BUBBLES
           ===================================================================== */
        .arc41-vn { position: relative; width: 100%; min-height: min(530px, calc(100dvh - 170px)); height: min(600px, calc(100dvh - 170px)); background: #0b0e14; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; justify-content: flex-end; user-select: none; }
        .arc41-vn-bg { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; object-fit: cover; object-position: center; transition: opacity 0.28s ease; }
        .arc41-vn-scrim { position: absolute; inset: 0; z-index: 2; pointer-events: none; background: linear-gradient(180deg, rgba(11,14,20,0.34) 0%, rgba(11,14,20,0.06) 38%, rgba(11,14,20,0.78) 100%); }
        .arc41-vn-topbar { position: absolute; top: 10px; left: 12px; right: 12px; z-index: 20; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; pointer-events: none; }
        .arc41-vn-chap-tag { pointer-events: auto; padding: 4px 12px; background: rgba(11,14,20,0.92); border: 2px solid #f8fafc; border-left: 5px solid var(--a-accent); box-shadow: 4px 4px 0 #000; font-family: var(--a-disp); font-style: italic; font-size: 13px; font-weight: 900; color: #f8fafc; text-transform: uppercase; }
        .arc41-vn-ctrls { pointer-events: auto; display: flex; align-items: center; gap: 6px; }
        .arc41-vn-cbtn { min-height: 32px; padding: 4px 10px; background: rgba(11,14,20,0.92); color: #f8fafc; border: 2px solid rgba(248,250,252,0.55); box-shadow: 3px 3px 0 #000; font-family: var(--a-mono); font-size: 11px; font-weight: 800; text-transform: uppercase; cursor: pointer; }
        .arc41-vn-cbtn:hover, .arc41-vn-cbtn.active { background: var(--a-accent); color: #0b0e14; border-color: #f8fafc; }

        .arc41-vn-actors { position: absolute; inset: 46px 0 136px 0; z-index: 6; pointer-events: none; }
        .arc41-vn-actor { position: absolute; bottom: -22px; height: 106%; max-width: 52%; display: flex; align-items: flex-end; justify-content: center; transition: filter 0.2s ease, transform 0.22s ease, opacity 0.2s ease; }
        .arc41-vn-actor.pos-left { left: 4%; }
        .arc41-vn-actor.pos-center { left: 50%; transform: translateX(-50%); }
        .arc41-vn-actor.pos-right { right: 4%; }
        .arc41-vn-actor img { height: 100%; width: auto; max-width: 100%; object-fit: contain; object-position: top center; filter: drop-shadow(0 8px 18px rgba(0,0,0,0.72)); }
        .arc41-vn-actor.speaking { z-index: 9; filter: brightness(1.06); }
        .arc41-vn-actor.speaking.pos-left, .arc41-vn-actor.speaking.pos-right { transform: translateY(-10px) scale(1.03); }
        .arc41-vn-actor.speaking.pos-center { transform: translateX(-50%) translateY(-10px) scale(1.03); }
        .arc41-vn-actor.dimmed { z-index: 5; filter: brightness(0.55) saturate(0.8); }

        .arc41-vn-emote {
            position: absolute; top: 8%; right: 10%; z-index: 16;
            min-width: 44px; height: 44px; padding: 0 8px;
            background: #fff; color: #0b0e14; border: 3px solid #0b0e14; border-radius: 50% 50% 50% 10%;
            box-shadow: 4px 4px 0 rgba(0,0,0,0.72);
            display: flex; align-items: center; justify-content: center; font-size: 22px; line-height: 1;
            animation: baEmotePop 0.4s cubic-bezier(0.2, 1.45, 0.35, 1) both;
        }
        .arc41-vn-actor.pos-right .arc41-vn-emote { right: auto; left: 10%; border-radius: 50% 50% 10% 50%; }
        .arc41-vn-emote.em-shake { background: #fef2f2; border-color: #dc2626; animation: baEmotePop 0.3s cubic-bezier(0.2,1.5,0.3,1) both, baEmoteJitter 0.35s 0.25s ease 2; }
        .arc41-vn-emote.em-sweat { background: #eff6ff; border-color: #2563eb; animation: baEmotePop 0.3s ease both, baEmoteDrop 0.9s 0.25s ease-in-out infinite; }
        .arc41-vn-emote.em-bounce { background: #fefce8; border-color: #f59e0b; animation: baEmotePop 0.36s cubic-bezier(0.2,1.5,0.3,1) both, baEmoteFloat 0.8s 0.3s ease-in-out infinite alternate; }
        .arc41-vn-emote.em-flash { background: #fffbeb; border-color: #eab308; box-shadow: 0 0 18px #facc15, 4px 4px 0 #000; }
        @keyframes baEmotePop { 0% { opacity: 0; transform: scale(0.25) translateY(14px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes baEmoteJitter { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-10deg) scale(1.1); } 75% { transform: rotate(10deg) scale(1.1); } }
        @keyframes baEmoteDrop { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(14px); opacity: 0.45; } }
        @keyframes baEmoteFloat { 0% { transform: translateY(0) scale(1); } 100% { transform: translateY(-7px) scale(1.08); } }

        .arc41-vn-actor.mot-bounce img { animation: vnBounce 0.45s cubic-bezier(0.2,0.9,0.3,1.2) 1; }
        .arc41-vn-actor.mot-shake img  { animation: vnShake 0.42s steps(2) 1; }
        .arc41-vn-actor.mot-nod img    { animation: vnNod 0.38s ease 1; }
        .arc41-vn-actor.mot-flash img  { animation: vnFlash 0.35s steps(2) 1; }
        @keyframes vnBounce { 0%,100% { transform: translateY(0); } 38% { transform: translateY(-20px); } 70% { transform: translateY(4px); } }
        @keyframes vnShake  { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-12px); } 45% { transform: translateX(12px); } 70% { transform: translateX(-7px); } }
        @keyframes vnNod    { 0%,100% { transform: translateY(0); } 45% { transform: translateY(12px); } }
        @keyframes vnFlash  { 0%,100% { filter: brightness(1); } 40% { filter: brightness(2.2) contrast(1.2); } }

        .arc41-vn-dialog-wrap { position: relative; z-index: 15; margin: 0 14px 12px; background: rgba(11,14,20,0.94); border: 2.5px solid #f8fafc; border-left: 6px solid var(--a-accent); box-shadow: 6px 6px 0 #000; padding: 13px 16px 10px; min-height: 118px; display: flex; flex-direction: column; justify-content: space-between; }
        .arc41-vn-dialog-wrap.is-narration { border-left-color: #fbbf24; background: rgba(9,12,18,0.95); }
        .arc41-vn-speaker { position: absolute; top: -21px; left: 12px; padding: 3px 14px; background: var(--a-accent); color: #0b0e14; border: 2px solid #f8fafc; box-shadow: 4px 4px 0 #000; font-family: var(--a-disp); font-style: italic; font-size: 13.5px; font-weight: 900; text-transform: uppercase; transform: skewX(-12deg); }
        .arc41-vn-speaker > span { display: inline-block; transform: skewX(12deg); }
        .arc41-vn-text { font-family: var(--a-body); font-size: 15px; line-height: 1.52; color: #f8fafc; min-height: 60px; padding-top: 4px; }
        .arc41-vn-dialog-wrap.is-narration .arc41-vn-text { font-style: italic; color: #fef3c7; }
        .arc41-vn-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 5px; font-family: var(--a-mono); font-size: 11px; color: #94a3b8; }
        .arc41-vn-next-cue { color: var(--a-accent); font-weight: 900; animation: vnCueBlink 0.9s steps(2) infinite; }
        @keyframes vnCueBlink { 0%,100% { opacity: 1; } 50% { opacity: 0.25; } }
        .arc41-vn-log-modal { position: absolute; inset: 0; z-index: 30; background: rgba(7,10,16,0.95); padding: 16px; display: flex; flex-direction: column; gap: 10px; cursor: default; }
        .arc41-vn-log-scroll { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-right: 4px; }
        .arc41-vn-log-row { padding: 8px 11px; background: #131824; border-left: 4px solid var(--a-accent); font-family: var(--a-body); font-size: 13.5px; line-height: 1.48; color: #e2e8f0; }
        .arc41-vn-log-row strong { color: var(--a-accent); font-family: var(--a-ui); margin-right: 6px; }
        .arc41-vn-end-panel { position: absolute; inset: 0; z-index: 28; background: rgba(8,11,17,0.88); display: flex; align-items: center; justify-content: center; padding: 20px; cursor: default; }
        .arc41-vn-end-card { max-width: 520px; width: 100%; background: #0b0e14; border: 3px solid #f8fafc; border-top: 6px solid var(--a-accent); box-shadow: 8px 8px 0 #000; padding: 20px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .arc41-vn-end-title { font-family: var(--a-disp); font-style: italic; font-size: 24px; font-weight: 900; color: #f8fafc; text-transform: uppercase; line-height: 1.18; }

        /* =====================================================================
           FULL-STAGE PLAY SHELL + DEDICATED REFEREE TICKER + FEVER MODE AURA
           ===================================================================== */
        .arc41-play {
            position: relative; width: 100%; min-height: min(536px, calc(100dvh - 170px));
            background-color: #0b0e14; display: flex; flex-direction: column; overflow: hidden;
            transition: box-shadow 0.25s ease;
        }
        .arc41-play.fever-1 { box-shadow: inset 0 0 0 3px #facc15, inset 0 0 28px rgba(250,204,21,0.35); }
        .arc41-play.fever-2 { box-shadow: inset 0 0 0 4px #ff6b2b, inset 0 0 42px rgba(255,107,43,0.55); animation: arcFeverPulse 1.1s ease-in-out infinite alternate; }
        @keyframes arcFeverPulse { 0% { box-shadow: inset 0 0 0 3px #facc15, inset 0 0 26px rgba(255,107,43,0.42); } 100% { box-shadow: inset 0 0 0 4px #ff6b2b, inset 0 0 46px rgba(250,204,21,0.62); } }
        .arc41-play-hud {
            position: relative; z-index: 20; min-height: 40px; padding: 5px 10px;
            background: rgba(11,14,20,0.96); border-bottom: 2px solid var(--a-accent);
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
        }
        .arc41-hud-left, .arc41-hud-mid, .arc41-hud-right { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
        .arc41-hud-badge { padding: 2px 8px; background: var(--a-accent); color: #0b0e14; font-family: var(--a-disp); font-style: italic; font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.04em; }
        .arc41-fever-pill { padding: 2px 9px; background: linear-gradient(90deg, #f59e0b, #ef4444); color: #fff; border: 1.5px solid #fef08a; box-shadow: 0 0 12px rgba(250,204,21,0.65); font-family: var(--a-disp); font-style: italic; font-size: 12px; font-weight: 900; letter-spacing: 0.05em; animation: feverBadgePop 0.55s ease-in-out infinite alternate; }
        .arc41-fever-pill.max { background: linear-gradient(90deg, #ff6b2b, #facc15, #ff6b2b); color: #0b0e14; }
        @keyframes feverBadgePop { 0% { transform: scale(1); } 100% { transform: scale(1.06); } }
        .arc41-hud-stat { font-family: var(--a-mono); font-size: 11.5px; font-weight: 800; color: #f8fafc; padding: 2px 7px; background: #151b28; border: 1px solid rgba(248,250,252,0.25); }
        .arc41-hud-stat strong { color: var(--a-accent); }
        .arc41-hud-btn { min-height: 28px; padding: 3px 9px; background: #161d2b; color: #f8fafc; border: 1.5px solid rgba(248,250,252,0.45); font-family: var(--a-mono); font-size: 11px; font-weight: 800; cursor: pointer; touch-action: manipulation; }
        .arc41-hud-btn:hover, .arc41-hud-btn.active { border-color: var(--a-accent); color: var(--a-accent); }
        .arc41-hud-btn.active { background: rgba(255,107,43,0.22); color: #fde047; }

        /* Dedicated 30px Referee Ticker Bar (NEVER position:absolute!) */
        .arc41-ref-ticker {
            position: relative; z-index: 15; min-height: 30px; padding: 3px 12px;
            background: #0f1522; border-bottom: 1.5px solid rgba(248,250,252,0.16);
            display: flex; align-items: center; gap: 8px; overflow: hidden;
        }
        .arc41-ref-ava { width: 22px; height: 22px; object-fit: cover; object-position: top center; flex-shrink: 0; border: 1px solid var(--a-accent); }
        .arc41-ref-name { font-family: var(--a-mono); font-size: 11px; font-weight: 900; color: var(--a-accent); white-space: nowrap; flex-shrink: 0; }
        .arc41-ref-txt { font-family: var(--a-body); font-size: 11.5px; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1; }

        .arc41-play-body { position: relative; flex: 1; width: 100%; display: flex; flex-direction: column; min-height: min(466px, calc(100dvh - 245px)); }

        /* Floating Bottom-Right Assist Button (⚡ HỖ TRỢ) */
        .arc41-ex-fab {
            position: absolute; right: 12px; bottom: 10px; z-index: 22;
            min-height: 40px; padding: 6px 14px; background: #ff6b2b; color: #0b0e14;
            border: 2.5px solid #f8fafc; box-shadow: 4px 4px 0 #000;
            font-family: var(--a-disp); font-style: italic; font-size: 14.5px; font-weight: 900;
            letter-spacing: 0.05em; text-transform: uppercase; transform: skewX(-12deg);
            cursor: pointer; touch-action: manipulation;
        }
        .arc41-ex-fab > span { display: inline-block; transform: skewX(12deg); }
        .arc41-ex-fab:hover:not(:disabled) { background: #f8fafc; color: #0b0e14; border-color: #ff6b2b; transform: skewX(-12deg) translate(-2px, -2px); }
        .arc41-ex-fab:disabled { background: #1e2534; color: #64748b; border-color: #475569; box-shadow: 2px 2px 0 #000; cursor: not-allowed; }

        .arc41-ex-impact { position: absolute; top: 52px; right: 14px; z-index: 45; padding: 5px 14px; background: var(--imp-accent, #ff6b2b); color: #0b0e14; border: 2.5px solid #f8fafc; box-shadow: 5px 5px 0 #000; font-family: var(--a-disp); font-style: italic; font-size: 15px; font-weight: 900; text-transform: uppercase; transform: skewX(-12deg); pointer-events: none; animation: arcImpactPop 1.85s cubic-bezier(0.16,0.9,0.25,1) forwards; }
        .arc41-ex-impact > span { display: inline-block; transform: skewX(12deg); }
        @keyframes arcImpactPop { 0% { opacity: 0; transform: skewX(-12deg) translateX(40px) scale(0.88); } 12% { opacity: 1; transform: skewX(-12deg) translateX(0) scale(1.04); } 80% { opacity: 1; transform: skewX(-12deg) translateX(0) scale(1); } 100% { opacity: 0; transform: skewX(-12deg) translateY(-10px) scale(0.96); } }
        .arc41-score-pop { position: absolute; left: 50%; top: 38%; z-index: 46; pointer-events: none; font-family: var(--a-disp); font-style: italic; font-size: 28px; font-weight: 900; color: #fde047; text-shadow: -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 4px 4px 0 #000; transform: translateX(-50%); animation: arcScoreFloat 1.05s cubic-bezier(0.16,0.9,0.25,1) forwards; }
        @keyframes arcScoreFloat { 0% { opacity: 0; transform: translate(-50%, 10px) scale(0.75); } 20% { opacity: 1; transform: translate(-50%, -8px) scale(1.12); } 100% { opacity: 0; transform: translate(-50%, -48px) scale(0.95); } }
        .arc41-pause-ov { position: absolute; inset: 0; z-index: 40; background: rgba(7,10,16,0.86); display: flex; align-items: center; justify-content: center; padding: 18px; }
        .arc41-pause-card { max-width: 360px; width: 100%; background: #0b0e14; border: 3px solid #f8fafc; border-top: 6px solid var(--a-accent); box-shadow: 8px 8px 0 #000; padding: 20px; text-align: center; display: flex; flex-direction: column; gap: 10px; }

        /* GAME 1: VOICE QUIZ */
        .arc41-voice-stage { position: relative; flex: 1; padding: 14px 18px 54px; background-size: cover; background-position: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 11px; }
        .arc41-voice-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(11,14,20,0.72), rgba(11,14,20,0.92)); }
        .arc41-voice-stage > * { position: relative; z-index: 2; }
        .arc41-wave-deck { width: min(680px, 100%); padding: 14px 18px; background: rgba(11,14,20,0.94); border: 2.5px solid #f8fafc; border-left: 6px solid #ff6b2b; box-shadow: 6px 6px 0 #000; display: flex; flex-direction: column; align-items: center; gap: 10px; }
        .arc41-waveform { height: 46px; width: 100%; display: flex; align-items: center; justify-content: center; gap: 5px; }
        .arc41-wbar { width: 7px; height: 12px; background: #ff6b2b; transition: height 0.15s ease; }
        .arc41-waveform.playing .arc41-wbar { animation: arcWaveBounce 0.65s ease-in-out infinite alternate; }
        @keyframes arcWaveBounce { 0% { height: 10px; background: #ff6b2b; } 100% { height: var(--wh, 44px); background: #f8fafc; } }
        .arc41-voice-hint-box { width: 100%; padding: 8px 12px; background: rgba(250,204,21,0.1); border: 1.5px solid #facc15; display: flex; flex-direction: column; gap: 4px; text-align: left; }
        .arc41-voice-hint-trait { font-family: var(--a-mono); font-size: 11.5px; color: #fde68a; font-weight: 800; }
        .arc41-voice-hint-quote { font-family: var(--a-body); font-size: 13px; color: #f8fafc; font-style: italic; line-height: 1.4; }
        .arc41-voice-peek-wrap { display: flex; align-items: center; gap: 10px; padding: 6px 10px; background: rgba(56,189,248,0.12); border: 1.5px solid #38bdf8; width: 100%; }
        .arc41-voice-peek-img { width: 56px; height: 56px; object-fit: cover; object-position: top center; filter: brightness(0.14) contrast(1.4) drop-shadow(0 0 6px #38bdf8); border: 1.5px solid #38bdf8; }
        .arc41-timer-rail { width: min(680px, 100%); height: 7px; background: #1e2636; border: 1px solid #f8fafc; overflow: hidden; }
        .arc41-timer-fill { height: 100%; background: #ff6b2b; transition: width 0.1s linear; }
        .arc41-timer-fill.warn { background: #facc15; }
        .arc41-timer-fill.low  { background: #ef4444; }
        .arc41-opt-grid { width: min(760px, 100%); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
        .arc41-opt-grid.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        /* 02 & 01 High-contrast answer options */
        .arc41-opt-btn { min-height: 48px; padding: 8px 14px; background: #101520; color: #f8fafc; border: 2px solid #f8fafc; box-shadow: 4px 4px 0 #000; clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%); display: flex; align-items: center; gap: 9px; font-family: var(--a-ui); font-size: 13.5px; font-weight: 800; line-height: 1.25; text-align: left; cursor: pointer; touch-action: manipulation; }
        .arc41-opt-btn .arc41-opt-txt { color: #f8fafc; flex: 1; min-width: 0; word-break: break-word; }
        .arc41-opt-btn:hover:not(:disabled) { background: var(--a-accent); color: #0b0e14; transform: translate(-2px, -2px); }
        .arc41-opt-btn:hover:not(:disabled) .arc41-opt-txt { color: #0b0e14; }
        .arc41-opt-btn.correct { background: #16a34a; color: #fff; border-color: #bbf7d0; }
        .arc41-opt-btn.correct .arc41-opt-txt { color: #fff; }
        .arc41-opt-btn.wrong   { background: #dc2626; color: #fff; border-color: #fecaca; }
        .arc41-opt-btn.wrong .arc41-opt-txt { color: #fff; }
        .arc41-opt-btn.elim    { opacity: 0.24; text-decoration: line-through; pointer-events: none; }
        .arc41-opt-idx { width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; background: var(--a-accent); color: #0b0e14; font-family: var(--a-mono); font-weight: 900; font-size: 12px; flex-shrink: 0; }
        .arc41-opt-btn:hover:not(:disabled) .arc41-opt-idx { background: #0b0e14; color: var(--a-accent); }

        /* GAME 2: WEAPON SILHOUETTE */
        .arc41-xray-stage { position: relative; flex: 1; padding: 10px 18px 54px; background: radial-gradient(circle at 50% 32%, #0d2b49 0%, #071629 65%, #040d18 100%); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; }
        .arc41-xray-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; background-image: linear-gradient(to right, rgba(56,189,248,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.14) 1px, transparent 1px); background-size: 26px 26px; }
        .arc41-xray-frame { position: relative; z-index: 2; width: min(680px, 100%); height: clamp(185px, 31dvh, 236px); background: linear-gradient(180deg, rgba(186,230,253,0.92) 0%, rgba(125,211,252,0.85) 100%); border: 2.5px solid #38bdf8; box-shadow: 6px 6px 0 #000; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 18px; }
        .arc41-xray-frame.revealed-bg { background: rgba(7, 22, 41, 0.94); }
        .arc41-xray-frame::before { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 4; background: repeating-linear-gradient(90deg, rgba(3,105,161,0.55) 0 1px, transparent 1px 16px) top / 100% 8px no-repeat, repeating-linear-gradient(90deg, rgba(3,105,161,0.55) 0 1px, transparent 1px 16px) bottom / 100% 8px no-repeat, repeating-linear-gradient(0deg, rgba(3,105,161,0.55) 0 1px, transparent 1px 16px) left / 8px 100% no-repeat, repeating-linear-gradient(0deg, rgba(3,105,161,0.55) 0 1px, transparent 1px 16px) right / 8px 100% no-repeat; }
        .arc41-xray-laser { position: absolute; left: 0; right: 0; height: 3px; z-index: 5; pointer-events: none; background: #0284c7; box-shadow: 0 0 12px #38bdf8; animation: xrayScan 2.3s ease-in-out infinite alternate; }
        @keyframes xrayScan { 0% { top: 10%; } 100% { top: 88%; } }
        .arc41-xray-img { max-width: 90%; max-height: 90%; object-fit: contain; transition: filter 0.3s ease, transform 0.3s ease, opacity 0.35s ease; }
        .arc41-xray-img.sil-cutout { filter: drop-shadow(0 2px 6px rgba(2,132,199,0.45)); }
        .arc41-xray-img.flash-hidden { opacity: 0.03; }
        .arc41-xray-img.xray-color-peek { opacity: 0.72; filter: contrast(1.1) saturate(1.15); }
        .arc41-xray-img.revealed { filter: drop-shadow(0 0 12px rgba(56,189,248,0.65)); transform: none !important; }
        .arc41-confirmed-stamp { position: absolute; z-index: 8; top: 14px; right: 16px; padding: 4px 12px; border: 3px solid #22c55e; color: #22c55e; background: rgba(4,15,12,0.86); font-family: var(--a-disp); font-weight: 900; font-size: 20px; letter-spacing: 0.12em; transform: rotate(-9deg); box-shadow: 4px 4px 0 #000; }

        /* GAME 3: HACK ROBCO */
        .arc41-crt-stage { position: relative; flex: 1; padding: 10px 14px 52px; background: #041108; color: #22c55e; font-family: var(--a-mono); display: flex; flex-direction: column; gap: 8px; }
        .arc41-crt-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 3; background: repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 1px, transparent 1px 3px); }
        .arc41-crt-shell { position: relative; z-index: 2; flex: 1; border: 3px solid #22c55e; background: #030d06; box-shadow: inset 0 0 36px rgba(34,197,94,0.16), 5px 5px 0 #000; padding: 10px 12px; display: grid; grid-template-columns: minmax(0, 1.82fr) minmax(0, 1fr); gap: 12px; }
        .arc41-crt-hex-wrap { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 12px; align-content: start; font-size: clamp(10.5px, 1.15vw, 13px); line-height: 1.44; overflow-x: auto; }
        .arc41-crt-row { display: flex; align-items: baseline; gap: 6px; white-space: nowrap; }
        .arc41-crt-addr { color: #16a34a; opacity: 0.85; user-select: none; }
        .arc41-crt-word, .arc41-crt-brk { background: transparent; border: none; padding: 0 2px; margin: 0; font: inherit; color: #4ade80; font-weight: 800; cursor: pointer; touch-action: manipulation; }
        .arc41-crt-word:hover:not(:disabled), .arc41-crt-brk:hover:not(:disabled) { background: #22c55e; color: #030d06; }
        .arc41-crt-word.marked { background: #facc15; color: #030d06; }
        .arc41-crt-brk.int-glow { color: #fde047; text-decoration: underline; }
        .arc41-crt-word:disabled, .arc41-crt-brk:disabled { color: #14532d; cursor: default; }
        .arc41-crt-side { border-left: 2px solid rgba(34,197,94,0.45); padding-left: 12px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; min-width: 0; }
        .arc41-crt-att-blocks { display: inline-flex; gap: 4px; margin-left: 6px; }
        .arc41-crt-att-sq { display: inline-block; width: 11px; height: 13px; background: #22c55e; }
        .arc41-crt-att-sq.lost { background: #14532d; opacity: 0.45; }
        .arc41-crt-logs { flex: 1; overflow-y: auto; max-height: min(330px, calc(100dvh - 340px)); display: flex; flex-direction: column; gap: 3px; font-size: 11.5px; line-height: 1.38; color: #86efac; }
        .arc41-crt-log-ref { color: #fde047; font-weight: 700; }

        /* GAME 4: LẬT THẺ CHIBI (100% FIT LAPTOP 1366x768 @ 100% + ELMO CREST) */
        .arc41-mem-stage { position: relative; flex: 1; padding: 8px 14px 10px; background-size: cover; background-position: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
        .arc41-mem-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: rgba(8,16,14,0.66); }
        .arc41-mem-felt { position: relative; z-index: 2; width: fit-content; max-width: 100%; padding: 9px; background: radial-gradient(circle at 50% 40%, #154032 0%, #0d2a21 72%, #081c16 100%); border: 3px solid #d4af37; box-shadow: 6px 6px 0 #000, inset 0 0 30px rgba(0,0,0,0.55); }
        .arc41-mem-grid { display: grid; gap: 7px; perspective: 900px; justify-content: center; }
        .arc41-mem-card {
            position: relative;
            height: clamp(60px, calc((100dvh - 305px) / var(--mem-rows, 4) * var(--mem-scale, 1)), 120px);
            width: clamp(52px, calc((100dvh - 305px) / var(--mem-rows, 4) * 0.88 * var(--mem-scale, 1)), 106px);
            padding: 0; border: none; background: transparent; cursor: pointer; touch-action: manipulation;
            transform-style: preserve-3d; transition: transform 0.3s cubic-bezier(0.2,0.85,0.3,1);
        }
        .arc41-mem-card.flipped, .arc41-mem-card.matched { transform: rotateY(180deg); }
        .arc41-mem-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 2px solid #d4af37; box-shadow: 3px 3px 0 rgba(0,0,0,0.65); }
        .arc41-mem-back { background: radial-gradient(circle at 50% 40%, #243047 0%, #0e1420 100%); padding: 6px; }
        .arc41-mem-back::after { content: ""; position: absolute; inset: 4px; border: 1px solid rgba(212,175,55,0.55); pointer-events: none; }
        .arc41-mem-crest { width: 56%; height: 56%; object-fit: contain; filter: drop-shadow(0 0 6px rgba(250,204,21,0.65)) sepia(0.35) saturate(1.4); }
        .arc41-mem-front { transform: rotateY(180deg); background: #0f1622; padding: 4px; gap: 2px; }
        .arc41-mem-card.matched .arc41-mem-front { border-color: #22c55e; background: #0e241b; }
        .arc41-mem-card.link-0 .arc41-mem-back { border-color: #38bdf8; box-shadow: 0 0 12px #38bdf8; }
        .arc41-mem-card.link-1 .arc41-mem-back { border-color: #f472b6; box-shadow: 0 0 12px #f472b6; }
        .arc41-mem-card.link-2 .arc41-mem-back { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
        .arc41-mem-front img { width: 76%; height: 70%; object-fit: contain; }
        .arc41-mem-front span { font-family: var(--a-mono); font-size: 9.5px; font-weight: 800; color: #f8fafc; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .arc41-mem-bottom { position: relative; z-index: 2; width: min(680px, 100%); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 10px; background: rgba(11,14,20,0.92); border: 1.5px solid #d4af37; font-family: var(--a-mono); font-size: 11px; color: #fef08a; }

        /* GAME 5: ELMO 2048 (100% FIT LAPTOP 1366x768, HIDE DPAD ON PC!) */
        .arc41-2048-stage { position: relative; flex: 1; padding: 8px 14px 10px; background-size: cover; background-position: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
        .arc41-2048-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: rgba(9,12,18,0.74); }
        .arc41-2048-stage > * { position: relative; z-index: 2; }
        .arc41-2048-ladder { width: min(390px, calc(100dvh - 290px), 92vw); display: flex; align-items: center; justify-content: center; gap: 6px; padding: 5px 10px; background: rgba(11,14,20,0.94); border: 2px solid #f97316; box-shadow: 4px 4px 0 #000; font-family: var(--a-mono); font-size: 11px; font-weight: 800; }
        .arc41-2048-sep { color: #475569; font-weight: 700; }
        .arc41-2048-step { padding: 1px 7px; color: #94a3b8; border: 1px solid #334155; }
        .arc41-2048-step.goal { color: #fde047; border-color: #facc15; background: rgba(250,204,21,0.14); }
        .arc41-2048-step.done { background: #f97316; color: #0b0e14; border-color: #f8fafc; }
        .arc41-2048-board { width: min(390px, calc(100dvh - 290px), 92vw); aspect-ratio: 1 / 1; padding: 8px; background: linear-gradient(145deg, #222938, #111620); border: 3px solid #94a3b8; box-shadow: 0 6px 0 #070a10, 6px 10px 0 #000, inset 0 2px 10px rgba(0,0,0,0.75); display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 7px; touch-action: none; }
        .arc41-2048-board.hammer-mode { border-color: #ef4444; box-shadow: 0 0 20px rgba(239,68,68,0.75), 6px 10px 0 #000; }
        .arc41-2048-cell { background: rgba(11,14,20,0.78); border: 1.5px solid #2b3548; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 3px; overflow: hidden; position: relative; }
        .arc41-2048-board.hammer-mode .arc41-2048-cell.smashable { cursor: crosshair; border-color: #facc15; }
        .arc41-2048-board.hammer-mode .arc41-2048-cell.smashable:hover { transform: scale(1.04); border-color: #ef4444; }
        .arc41-2048-tile { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; border: 2px solid var(--t-bd, #64748b); background: var(--t-bg, #1e293b); color: var(--t-fg, #fff); box-shadow: 0 3px 0 rgba(0,0,0,0.7); padding: 2px; position: relative; }
        .arc41-2048-tile.rad-tile { border-color: #22c55e; box-shadow: 0 0 12px rgba(34,197,94,0.75); }
        .arc41-rad-badge { position: absolute; top: 2px; right: 2px; padding: 0 4px; background: #16a34a; color: #fff; font-family: var(--a-mono); font-size: 9px; font-weight: 900; }
        .arc41-2048-tile.merged { animation: tilePop 0.24s cubic-bezier(0.2,1.35,0.3,1); }
        @keyframes tilePop { 0% { transform: scale(0.82); } 55% { transform: scale(1.12); } 100% { transform: scale(1); } }
        .arc41-2048-tile img { width: 52%; height: 48%; object-fit: contain; }
        .arc41-2048-tile .t-val { font-family: var(--a-disp); font-weight: 900; font-size: clamp(12px, 2.2vw, 16px); line-height: 1; }
        .arc41-2048-tile .t-lbl { font-family: var(--a-mono); font-size: 9px; opacity: 0.92; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
        .arc41-2048-crate { width: 100%; height: 100%; background: #261616; border: 2px solid #ef4444; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; color: #fca5a5; font-family: var(--a-mono); font-size: 9.5px; font-weight: 900; }
        .arc41-2048-crate img { width: 46%; height: 46%; object-fit: contain; }
        .arc41-2048-kbhint { font-family: var(--a-mono); font-size: 11px; color: #cbd5e1; opacity: 0.85; }
        .arc41-2048-dpad { display: none; grid-template-columns: repeat(3, 46px); gap: 6px; }
        .arc41-dpad-btn { height: 40px; background: #141a26; color: #f8fafc; border: 2px solid #f8fafc; box-shadow: 3px 3px 0 #000; font-size: 16px; font-weight: 900; cursor: pointer; touch-action: manipulation; }
        .arc41-dpad-btn:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #000; }
        @media (pointer: coarse), (max-width: 768px) {
            .arc41-2048-dpad { display: grid; }
            .arc41-2048-kbhint { display: none; }
        }

        /* GAME 6: CAFÉ ZUCCHERO RUSH */
        .arc41-cafe-stage { position: relative; flex: 1; background-size: cover; background-position: center 28%; display: flex; flex-direction: column; justify-content: space-between; min-height: min(495px, calc(100dvh - 215px)); }
        .arc41-cafe-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1; background: linear-gradient(180deg, rgba(24,15,8,0.22) 0%, rgba(24,15,8,0.04) 48%, rgba(28,15,7,0.34) 100%); }
        .arc41-cafe-floor { position: relative; z-index: 4; flex: 1; padding: 6px 14px 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: end; }
        .arc41-cafe-seat { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; cursor: pointer; touch-action: manipulation; padding-top: 4px; }
        .arc41-cafe-arrow { font-size: 16px; line-height: 1; color: #facc15; text-shadow: 0 2px 0 #000; height: 18px; margin-bottom: 2px; animation: cafeArrowBob 0.7s ease-in-out infinite alternate; }
        @keyframes cafeArrowBob { 0% { transform: translateY(0); } 100% { transform: translateY(4px); } }
        .arc41-order-ticket { position: relative; z-index: 8; width: 100%; max-width: 215px; background: #f5ead6; color: #2b1a0e; border: 2.5px solid #2b1a0e; box-shadow: 4px 4px 0 rgba(0,0,0,0.75); padding: 5px 8px 4px; display: flex; flex-direction: column; gap: 4px; transition: transform 0.12s ease, border-color 0.12s ease; }
        .arc41-cafe-seat.active .arc41-order-ticket { border: 3px solid #facc15; box-shadow: 0 0 0 2px #2b1a0e, 5px 5px 0 rgba(0,0,0,0.85); transform: translateY(-2px); }
        .arc41-ticket-head { display: flex; align-items: center; justify-content: space-between; gap: 4px; border-bottom: 1.5px dashed rgba(43,26,14,0.35); padding-bottom: 2px; font-family: var(--a-ui); font-size: 11.5px; font-weight: 800; color: #2b1a0e; }
        .arc41-ticket-vip { padding: 0 5px; background: #b45309; color: #fffbeb; font-family: var(--a-mono); font-size: 10px; font-weight: 900; }
        .arc41-ticket-items { display: flex; align-items: center; justify-content: center; gap: 4px; min-height: 36px; }
        .arc41-ticket-slot { width: 34px; height: 34px; background: #fffaf0; border: 1.5px solid #8c6b4a; display: inline-flex; align-items: center; justify-content: center; position: relative; }
        .arc41-ticket-slot.done { background: #dcfce7; border-color: #16a34a; }
        .arc41-ticket-slot.done::after { content: "✓"; position: absolute; right: 1px; bottom: 0; font-size: 11px; font-weight: 900; color: #15803d; }
        .arc41-ticket-slot.hidden-slot { background: #2b1a0e; color: #f5ead6; font-family: var(--a-mono); font-weight: 900; font-size: 14px; }
        .arc41-ticket-slot img { width: 28px; height: 28px; object-fit: contain; }
        .arc41-ticket-sep { font-family: var(--a-mono); font-weight: 900; font-size: 11px; color: #92400e; }
        .arc41-pat-rail { width: 100%; max-width: 215px; height: 7px; margin-top: 3px; background: #23150b; border: 1.5px solid #f5ead6; box-shadow: 2px 2px 0 rgba(0,0,0,0.7); overflow: hidden; }
        .arc41-pat-fill { height: 100%; background: #22c55e; transition: width 0.1s linear; }
        .arc41-pat-fill.warn { background: #f59e0b; }
        .arc41-pat-fill.low { background: #ef4444; }
        .arc41-pat-fill.frozen { background: #38bdf8; }
        .arc41-guest-bust { position: relative; z-index: 4; width: 100%; height: clamp(165px, 26dvh, 224px); margin-top: 2px; margin-bottom: -8px; display: flex; align-items: flex-start; justify-content: center; overflow: hidden; }
        .arc41-guest-bust img { width: min(295px, 100%); height: 175%; object-fit: cover; object-position: top center; filter: drop-shadow(0 6px 12px rgba(0,0,0,0.68)); transition: transform 0.15s ease, filter 0.15s ease; }
        .arc41-cafe-seat.active .arc41-guest-bust img { transform: scale(1.04); filter: drop-shadow(0 0 9px rgba(250,204,21,0.85)) drop-shadow(0 6px 12px rgba(0,0,0,0.72)); }
        .arc41-wood-counter { position: relative; z-index: 10; background: linear-gradient(180deg, #52321e 0%, #3b2314 18%, #2a170c 100%); border-top: 5px solid #7c4d2d; box-shadow: 0 -6px 18px rgba(0,0,0,0.55); padding: 8px 12px 10px; display: flex; flex-direction: column; gap: 8px; }
        .arc41-counter-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
        .arc41-tray-group { display: flex; align-items: center; gap: 8px; }
        .arc41-tray-lbl { font-family: var(--a-disp); font-weight: 800; font-size: 12.5px; color: #f5ead6; text-transform: uppercase; }
        .arc41-tray-slots { display: flex; gap: 6px; }
        .arc41-tray-slot { width: 42px; height: 42px; background: #231309; border: 2px solid #9a6642; box-shadow: inset 0 3px 6px rgba(0,0,0,0.7); display: inline-flex; align-items: center; justify-content: center; }
        .arc41-tray-slot img { width: 34px; height: 34px; object-fit: contain; }
        .arc41-tray-slot.empty::after { content: "—"; color: #7c5236; font-family: var(--a-mono); font-weight: 900; }
        .arc41-counter-flash { font-family: var(--a-mono); font-size: 11.5px; font-weight: 800; padding: 3px 9px; background: rgba(24,13,6,0.85); color: #fde68a; border: 1.5px solid #b45309; }
        .arc41-counter-flash.err { color: #fecaca; border-color: #ef4444; background: rgba(127,29,29,0.85); }
        .arc41-counter-btns { display: flex; align-items: center; gap: 8px; }
        .arc41-wood-btn { min-height: 38px; padding: 5px 11px; background: #231309; color: #f5ead6; border: 2px solid #b4784d; box-shadow: 0 3px 0 #140a04; font-family: var(--a-ui); font-size: 12px; font-weight: 800; cursor: pointer; touch-action: manipulation; }
        .arc41-wood-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 #140a04; }
        .arc41-wood-btn.ex-btn { background: #ff6b2b; color: #0b0e14; border-color: #f8fafc; font-family: var(--a-disp); font-style: italic; font-size: 13.5px; font-weight: 900; }
        .arc41-wood-btn.ex-btn:disabled { background: #2c1e16; color: #7c6659; border-color: #523b2d; cursor: not-allowed; }
        .arc41-dish-bar { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
        .arc41-dish-btn { position: relative; min-height: 62px; padding: 5px 4px; background: linear-gradient(180deg, #fffaf0 0%, #ead8bc 100%); color: #2b1a0e; border: 2.5px solid #2b1a0e; box-shadow: 0 5px 0 #1a0e06, 0 6px 10px rgba(0,0,0,0.42); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
        .arc41-dish-btn.onetap-glow { border-color: #facc15; box-shadow: 0 0 14px #facc15, 0 5px 0 #1a0e06; }
        .arc41-dish-btn:hover { background: linear-gradient(180deg, #ffffff 0%, #f5e6cc 100%); }
        .arc41-dish-btn:active { transform: translateY(4px); box-shadow: 0 1px 0 #1a0e06; }
        .arc41-dish-btn img { width: 36px; height: 36px; object-fit: contain; pointer-events: none; }
        .arc41-dish-btn span { font-family: var(--a-ui); font-size: 11px; font-weight: 800; line-height: 1.1; text-align: center; }
        .arc41-keycap { position: absolute; top: 3px; left: 4px; padding: 0 4px; background: #2b1a0e; color: #f5ead6; font-family: var(--a-mono); font-size: 9.5px; font-weight: 900; }

        /* PERSONA 5 ASSIST CUT-IN (70 AUTO-FRAMED + DORO NEON) */
        .arc41-cutin-ov { position: fixed; inset: 0; z-index: 99990; background: #0b0e14; overflow: hidden; --ex-accent: #ff6b2b; user-select: none; }
        .arc41-cutin-ov.is-doro-neon { --ex-accent: #ff5ca8; }
        .arc41-cutin-ov.is-shaking { animation: arcCiShake 0.45s steps(1) both; }
        @keyframes arcCiShake { 0% { transform: translate(0,0); } 10% { transform: translate(-10px,6px); } 22% { transform: translate(11px,-6px); } 36% { transform: translate(-8px,-7px); } 50% { transform: translate(8px,5px); } 68% { transform: translate(-4px,3px); } 100% { transform: translate(0,0); } }
        .arc41-ci-flash { position: absolute; inset: 0; z-index: 50; background: #fff; opacity: 0; pointer-events: none; }
        .arc41-ci-flash.fire-2f  { animation: arcCiFlash2f 0.09s steps(1) both; }
        .arc41-ci-flash.fire-cut { animation: arcCiFlashCut 0.07s steps(1) both; }
        @keyframes arcCiFlash2f  { 0% { opacity: 1; } 42% { opacity: 0; } 60% { opacity: 1; } 95%,100% { opacity: 0; } }
        @keyframes arcCiFlashCut { 0% { opacity: 1; } 75%,100% { opacity: 0; } }
        .arc41-ci-b1 { position: absolute; inset: 0; z-index: 10; display: none; align-items: center; justify-content: center; background: #0b0e14; }
        .arc41-ci-b1.show { display: flex; }
        .arc41-ci-tear-rig { position: relative; flex-shrink: 0; width: 118%; min-width: 118%; height: 28vh; min-height: 118px; max-height: 220px; transform: rotate(-7deg); animation: arcCiTearSlam 0.45s cubic-bezier(0.12,0.92,0.2,1) both; }
        @keyframes arcCiTearSlam { 0% { transform: rotate(-7deg) translateX(-95%) scaleY(0.18); } 26% { transform: rotate(-7deg) translateX(2%) scaleY(1.06); } 100% { transform: rotate(-7deg) translateX(1%) scaleY(1); } }
        .arc41-ci-tear-shadow { position: absolute; inset: -8px -2px; background: #000; clip-path: url(#elmoP5BrushTear); transform: translate(7px, 9px); }
        .arc41-ci-tear-rim { position: absolute; inset: -6px -1px; background: #f8fafc; clip-path: url(#elmoP5BrushTear); }
        .arc41-ci-tear-core { position: absolute; inset: 0; background: var(--ex-accent); clip-path: url(#elmoP5BrushTear); overflow: hidden; display: flex; align-items: center; justify-content: center; }
        .arc41-ci-tear-lines { position: absolute; inset: 0; opacity: 0.48; background-image: radial-gradient(circle, #0b0e14 1.5px, transparent 1.7px), repeating-linear-gradient(0deg, transparent 0 7px, rgba(11,14,20,0.34) 7px 10px); background-size: 10px 10px, 100% 22px; }
        .arc41-ci-eye-img { position: relative; z-index: 4; width: min(560px, 92vw); height: 100%; object-fit: cover; object-position: var(--ci-x, 50%) var(--ci-y, 16%); transform-origin: var(--ci-x, 50%) var(--ci-y, 16%); filter: drop-shadow(5px 5px 0 #0b0e14) contrast(1.12) saturate(1.1); animation: arcCiEyePan 0.45s cubic-bezier(0.16,0.9,0.25,1) both; }
        @keyframes arcCiEyePan { 0% { transform: translateX(-12%) scale(calc(var(--ci-zoom, 2.25) * 1.08)); } 30% { transform: translateX(0%) scale(var(--ci-zoom, 2.25)); } 100% { transform: translateX(4%) scale(var(--ci-zoom, 2.25)); } }
        .arc41-ci-b2 { position: absolute; inset: 0; z-index: 15; display: none; background: var(--ex-accent); overflow: hidden; }
        .arc41-ci-b2.show { display: block; }
        .arc41-ci-b2-black { position: absolute; inset: 0; background: #0b0e14; clip-path: polygon(0 0, 62% 0, 40% 100%, 0 100%); animation: arcCiWedge 1.1s cubic-bezier(0.14,0.92,0.2,1) both; }
        .arc41-ci-b2-slash { position: absolute; inset: 0; background: #f8fafc; clip-path: polygon(60.5% 0, 63.5% 0, 41.5% 100%, 38.5% 100%); animation: arcCiWedge 1.1s cubic-bezier(0.14,0.92,0.2,1) both; }
        @keyframes arcCiWedge { 0% { transform: translateX(-34%); } 18% { transform: translateX(0); } 100% { transform: translateX(2.5%); } }
        .arc41-ci-b2-lines { position: absolute; inset: -20%; pointer-events: none; opacity: 0.22; background: repeating-linear-gradient(-22deg, transparent 0 18px, #f8fafc 18px 20px, transparent 20px 46px, #0b0e14 46px 52px); }
        .arc41-ci-doll-rig { position: absolute; top: 3%; right: 2%; height: 112%; aspect-ratio: 1 / 1; z-index: 18; pointer-events: none; transform-origin: top center; animation: arcCiDollSlide 1.1s cubic-bezier(0.12,0.94,0.22,1) both; }
        .arc41-cutin-ov.is-doro-neon .arc41-ci-doll-rig { top: 16%; right: 6%; height: 68%; animation: arcCiDoroBounce 0.16s steps(2) infinite; }
        @keyframes arcCiDoroBounce { 0% { transform: translate(0,0) rotate(-4deg) scale(1.03); } 50% { transform: translate(-8px,-12px) rotate(4deg) scale(0.97); } 100% { transform: translate(6px,-4px) rotate(-3deg) scale(1.05); } }
        @keyframes arcCiDollSlide { 0% { transform: translate(120px,24px) scale(1.06); opacity: 0.35; } 18% { transform: translate(0,0) scale(1); opacity: 1; } 100% { transform: translate(-28px,0) scale(1.04); opacity: 0.98; } }
        .arc41-ci-doll-rig img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; object-position: top center; }
        .arc41-ci-doll-rig img.ci-shadow { transform: translate(12px,9px); filter: brightness(0); opacity: 0.9; }
        .arc41-ci-doll-rig img.ci-white  { transform: translate(-5px,-3px); filter: brightness(0) invert(1); opacity: 0.92; }
        .arc41-ci-doll-rig img.ci-main   { position: relative; filter: drop-shadow(6px 6px 0 #0b0e14) contrast(1.06); }
        .arc41-ci-typo { position: absolute; left: clamp(20px, 4vw, 56px); bottom: clamp(32px, 8vh, 88px); z-index: 24; max-width: 62%; transform-origin: left bottom; pointer-events: none; animation: arcCiTypoSlam 1.1s cubic-bezier(0.12,0.94,0.18,1) both; }
        @keyframes arcCiTypoSlam { 0% { transform: rotate(-6deg) skewX(-10deg) translateX(-105%) scale(1.15); opacity: 0; } 18% { transform: rotate(-6deg) skewX(-10deg) translateX(0) scale(1); opacity: 1; } 100% { transform: rotate(-6deg) skewX(-10deg) translateX(20px) scale(1.01); opacity: 1; } }
        .arc41-ci-title { margin: 0; padding: 0; font-family: var(--a-disp); font-style: italic; font-weight: 900; font-size: clamp(32px, 6.2vw, 68px); line-height: 1.16; text-transform: uppercase; color: #f8fafc; text-shadow: -3px -3px 0 #0b0e14, 3px -3px 0 #0b0e14, -3px 3px 0 #0b0e14, 3px 3px 0 #0b0e14, 8px 8px 0 #0b0e14; }
        .arc41-ci-title .ci-pop { display: inline-block; background: var(--ex-accent); color: #0b0e14; padding: 2px 12px 1px; margin-right: 8px; box-shadow: 7px 7px 0 #0b0e14; text-shadow: none; }
        .arc41-ci-shutter { position: absolute; inset: 0; z-index: 48; background: #0b0e14; clip-path: polygon(100% 0, 100% 0, 100% 100%, 100% 100%); pointer-events: none; }
        .arc41-ci-shutter.closing { animation: arcCiClose 0.18s cubic-bezier(0.5,0,0.2,1) both; }
        @keyframes arcCiClose { 0% { clip-path: polygon(115% 0, 140% 0, 120% 100%, 95% 100%); } 100% { clip-path: polygon(-20% 0, 120% 0, 120% 100%, -20% 100%); } }

        /* SUMMARY CARD */
        .arc41-res-wrap { flex: 1; display: flex; align-items: center; justify-content: center; padding: 20px 16px; background: rgba(11,14,20,0.92); }
        .arc41-res-card { max-width: 520px; width: 100%; padding: 20px; background: #0b0e14; border: 3px solid #f8fafc; border-top: 6px solid var(--a-accent); box-shadow: 8px 8px 0 #000; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .arc41-res-rank { font-family: var(--a-disp); font-style: italic; font-size: 46px; font-weight: 900; color: var(--a-accent); line-height: 1; text-shadow: 5px 5px 0 #000; }
        .arc41-res-grid { width: 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
        .arc41-res-kv { padding: 8px; background: #141a26; border: 1.5px solid rgba(248,250,252,0.24); font-family: var(--a-mono); font-size: 11px; color: #94a3b8; }
        .arc41-res-kv strong { display: block; font-size: 15px; color: #f8fafc; margin-top: 2px; }

        /* RESPONSIVE */
        @media (max-width: 860px) {
            .arc41-hub { grid-template-columns: 1fr; }
            .arc41-hub-wedge { background: linear-gradient(180deg, rgba(11,14,20,0.92) 0%, rgba(11,14,20,0.82) 100%); }
            .arc41-hub-accent-stripe { display: none; }
            .arc41-hub-right { min-height: 310px; padding: 12px; }
            .arc41-hub-doll-art, .arc41-hub-doll-art.is-commander { height: 92%; top: 2%; left: 50%; transform: translateX(-50%); opacity: 0.96; }
            .arc41-crt-shell { grid-template-columns: 1fr; }
            .arc41-crt-side { border-left: none; border-top: 2px solid rgba(34,197,94,0.45); padding-left: 0; padding-top: 10px; }
            .arc41-ch-poster { margin-right: 0; }
            .arc41-campaign-only-bar { margin-right: 0; }
            .arc41-game-list, .arc41-playmode-bar, .arc41-ch-strip, .arc41-hub-kicker-row { padding-right: 0; }
            .arc41-hatch { margin-right: 0; }
        }
        @media (max-width: 560px) {
            .arc41-ctrlbar { padding: 5px 8px; }
            .arc41-bgm-now { display: none; }
            .arc41-hub-left { padding: 10px; }
            .arc41-ch-strip { grid-template-columns: repeat(3, minmax(0, 1fr)); }
            .arc41-game-title { font-size: 14px; }
            .arc41-opt-grid, .arc41-opt-grid.cols-3 { grid-template-columns: 1fr; }
            .arc41-vn { min-height: 470px; height: 74dvh; }
            .arc41-vn-actors { inset: 46px 0 152px 0; }
            .arc41-vn-actor { max-width: 68%; }
            .arc41-vn-actor.pos-left { left: -4%; }
            .arc41-vn-actor.pos-right { right: -4%; }
            .arc41-vn-dialog-wrap { margin: 0 8px 8px; padding: 11px 12px 9px; }
            .arc41-vn-text { font-size: 13.5px; }
            .arc41-cafe-floor { gap: 5px; padding: 6px 6px 0; }
            .arc41-order-ticket { padding: 4px 5px; }
            .arc41-ticket-slot { width: 26px; height: 26px; }
            .arc41-ticket-slot img { width: 22px; height: 22px; }
            .arc41-guest-bust { height: 145px; }
            .arc41-wood-counter { padding: 7px 7px 9px; }
            .arc41-dish-bar { gap: 5px; }
            .arc41-dish-btn { min-height: 58px; padding: 4px 2px; }
            .arc41-dish-btn img { width: 30px; height: 30px; }
            .arc41-dish-btn span { font-size: 9.5px; }
            .arc41-keycap { display: none; }
            .arc41-crt-hex-wrap { font-size: 10px; gap: 2px 6px; }
            .arc41-mem-card { height: clamp(58px, calc((100dvh - 310px) / var(--mem-rows, 4)), 92px); width: clamp(50px, calc((100vw - 68px) / var(--mem-cols, 4)), 82px); }
            .arc41-ci-doll-rig { right: -36px; height: 96%; top: 5%; }
            .arc41-ci-typo { left: 14px; bottom: 24px; max-width: 88%; }
            .arc41-ci-title { font-size: 32px; }
            .arc41-ex-fab { right: 8px; bottom: 8px; padding: 6px 12px; font-size: 13px; }
            .arc41-lb-row { grid-template-columns: 28px 34px minmax(0, 1fr) auto; gap: 6px; padding: 6px 7px; }
            .arc41-lb-ava { width: 34px; height: 34px; }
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
    function getSfxGain() {
        if (typeof window.__elmoGetAudioConfig === "function") {
            const cfg = window.__elmoGetAudioConfig();
            if (!cfg || !cfg.enabled) return 0;
            return Math.max(0.05, Math.min(1, Number(cfg.volume || 0.5)));
        }
        return 0.5;
    }
    function isTgmOn() {
        if (typeof window.__elmoIsTgmEnabled === "function" && window.__elmoIsTgmEnabled()) return true;
        try {
            return document.body.classList.contains("elmo-tgm-on")
                || localStorage.getItem("elmo_tgm_enabled_v1") === "1"
                || localStorage.getItem("elmo_ln_tgm_v1") === "1";
        } catch (_) {
            return document.body.classList.contains("elmo-tgm-on");
        }
    }
    function notify(msg) {
        if (typeof window.__elmoShowToast === "function") window.__elmoShowToast(msg);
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

    // =========================================================================
    // V4.1b WEBAUDIO SFX ENGINE + SINGLE-CHANNEL VOICE FADE CONTROLLER
    // =========================================================================
    let arcAudioCtx = null;
    function getArcadeAudioCtx() {
        if (!isSfxEnabled()) return null;
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            if (!arcAudioCtx) arcAudioCtx = new AC();
            if (arcAudioCtx.state === "suspended") arcAudioCtx.resume().catch(() => {});
            return arcAudioCtx;
        } catch (_) { return null; }
    }

    function playVnEmoteSfx(motion) {
        const ctx = getArcadeAudioCtx();
        if (!ctx) return;
        const gBase = getSfxGain() * 0.28;
        const now = ctx.currentTime;
        try {
            if (motion === "shake") {
                // Thud giật mình (💢 / ❗)
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = "triangle";
                o.frequency.setValueAtTime(175, now);
                o.frequency.exponentialRampToValueAtTime(52, now + 0.14);
                g.gain.setValueAtTime(gBase * 1.2, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                o.connect(g); g.connect(ctx.destination);
                o.start(now); o.stop(now + 0.17);
            } else if (motion === "sweat") {
                // Bloop tụt tông (💧)
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = "sine";
                o.frequency.setValueAtTime(640, now);
                o.frequency.exponentialRampToValueAtTime(240, now + 0.22);
                g.gain.setValueAtTime(gBase * 0.85, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
                o.connect(g); g.connect(ctx.destination);
                o.start(now); o.stop(now + 0.25);
            } else if (motion === "bounce") {
                // Ting vui tươi (✨ / 🎵)
                [784, 1046.5].forEach((freq, i) => {
                    const o = ctx.createOscillator();
                    const g = ctx.createGain();
                    o.type = "sine";
                    const t0 = now + i * 0.065;
                    o.frequency.setValueAtTime(freq, t0);
                    g.gain.setValueAtTime(gBase * 0.8, t0);
                    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
                    o.connect(g); g.connect(ctx.destination);
                    o.start(t0); o.stop(t0 + 0.19);
                });
            } else if (motion === "flash") {
                // Ding nảy số (💡)
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = "triangle";
                o.frequency.setValueAtTime(1318.5, now);
                o.frequency.setValueAtTime(1760, now + 0.05);
                g.gain.setValueAtTime(gBase * 0.9, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
                o.connect(g); g.connect(ctx.destination);
                o.start(now); o.stop(now + 0.29);
            }
        } catch (_) {}
    }

    function playMaylingChatterSynth(isPanic = false) {
        const ctx = getArcadeAudioCtx();
        if (!ctx) return;
        const gBase = getSfxGain() * 0.18;
        const now = ctx.currentTime;
        const count = isPanic ? 6 : 4;
        const baseFreq = isPanic ? 690 : 590;
        try {
            for (let i = 0; i < count; i += 1) {
                const t0 = now + i * (isPanic ? 0.068 : 0.082);
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = "triangle";
                const f = baseFreq + ((i * 73 + (isPanic ? 95 : 40)) % 220);
                o.frequency.setValueAtTime(f, t0);
                o.frequency.exponentialRampToValueAtTime(f * (isPanic ? 1.18 : 1.07), t0 + 0.045);
                g.gain.setValueAtTime(0.001, t0);
                g.gain.linearRampToValueAtTime(gBase, t0 + 0.012);
                g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.055);
                o.connect(g); g.connect(ctx.destination);
                o.start(t0); o.stop(t0 + 0.06);
            }
        } catch (_) {}
    }

    function playPersicaCoffeeSynth() {
        const ctx = getArcadeAudioCtx();
        if (!ctx) return;
        const gBase = getSfxGain() * 0.22;
        const now = ctx.currentTime;
        try {
            // Tiếng rót cà phê nhẹ (bandpass noise 0.35s) + hợp âm chuông ấm
            const bufLen = Math.floor(ctx.sampleRate * 0.32);
            const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < bufLen; i += 1) data[i] = (Math.random() * 2 - 1) * 0.35;
            const src = ctx.createBufferSource();
            src.buffer = buf;
            const flt = ctx.createBiquadFilter();
            flt.type = "bandpass";
            flt.frequency.setValueAtTime(1150, now);
            flt.frequency.linearRampToValueAtTime(1750, now + 0.3);
            flt.Q.value = 2.4;
            const ng = ctx.createGain();
            ng.gain.setValueAtTime(0.001, now);
            ng.gain.linearRampToValueAtTime(gBase * 0.7, now + 0.06);
            ng.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
            src.connect(flt); flt.connect(ng); ng.connect(ctx.destination);
            src.start(now); src.stop(now + 0.33);

            [440, 554.37, 659.25].forEach((freq, i) => {
                const t0 = now + 0.14 + i * 0.055;
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = "sine";
                o.frequency.setValueAtTime(freq, t0);
                g.gain.setValueAtTime(gBase * 0.65, t0);
                g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
                o.connect(g); g.connect(ctx.destination);
                o.start(t0); o.stop(t0 + 0.34);
            });
        } catch (_) {}
    }

    function playCafeServeBellSfx() {
        const ctx = getArcadeAudioCtx();
        if (!ctx) return;
        const gBase = getSfxGain() * 0.28;
        const now = ctx.currentTime;
        try {
            // Chuông quán 'Đing!' (1568Hz + overtone) + xu leng keng (2093Hz -> 2637Hz)
            [
                { f: 1568, t: 0, d: 0.32, vol: 1.0, type: "sine" },
                { f: 3136, t: 0, d: 0.18, vol: 0.35, type: "sine" },
                { f: 2093, t: 0.09, d: 0.16, vol: 0.65, type: "triangle" },
                { f: 2637, t: 0.16, d: 0.24, vol: 0.75, type: "sine" },
            ].forEach((n) => {
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = n.type;
                o.frequency.setValueAtTime(n.f, now + n.t);
                g.gain.setValueAtTime(gBase * n.vol, now + n.t);
                g.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
                o.connect(g); g.connect(ctx.destination);
                o.start(now + n.t); o.stop(now + n.t + n.d + 0.02);
            });
        } catch (_) {}
    }

    function playFeverTriggerSfx(level = 1) {
        const ctx = getArcadeAudioCtx();
        if (!ctx) return;
        const gBase = getSfxGain() * 0.24;
        const now = ctx.currentTime;
        const notes = level >= 2 ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
        try {
            notes.forEach((freq, i) => {
                const t0 = now + i * 0.048;
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = "triangle";
                o.frequency.setValueAtTime(freq, t0);
                g.gain.setValueAtTime(gBase, t0);
                g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
                o.connect(g); g.connect(ctx.destination);
                o.start(t0); o.stop(t0 + 0.28);
            });
        } catch (_) {}
    }

    // Managed single-channel voice playback with rate & smooth fade-out
    const arcadeVoicePlayer = new Audio();
    arcadeVoicePlayer.preload = "none";
    let arcadeVoiceFadeTimer = null;
    let arcadeVoiceCutTimer = null;
    let arcadeVoiceToken = 0;

    function stopArcadeVoice() {
        arcadeVoiceToken += 1;
        if (arcadeVoiceFadeTimer) { clearInterval(arcadeVoiceFadeTimer); arcadeVoiceFadeTimer = null; }
        if (arcadeVoiceCutTimer) { clearTimeout(arcadeVoiceCutTimer); arcadeVoiceCutTimer = null; }
        try {
            arcadeVoicePlayer.pause();
            arcadeVoicePlayer.currentTime = 0;
        } catch (_) {}
        if (typeof window.__elmoDuckArcadeBgm === "function") window.__elmoDuckArcadeBgm(false);
    }

    function stopAllAudioClean() {
        stopArcadeVoice();
        if (typeof window.__elmoStopAllAudio === "function") {
            try { window.__elmoStopAllAudio(true); } catch (_) {}
        }
    }

    function playFadeVoice(url, maxMs = 0, playbackRate = 1.0, onEnd = null) {
        if (!isSfxEnabled() || !url) {
            if (typeof onEnd === "function") onEnd(false);
            return;
        }
        stopArcadeVoice();
        const myTok = arcadeVoiceToken;
        if (typeof window.__elmoDuckArcadeBgm === "function") window.__elmoDuckArcadeBgm(true);
        const targetVol = Math.max(0.18, Math.min(1, getSfxGain() * 0.95));
        try {
            arcadeVoicePlayer.src = url;
            arcadeVoicePlayer.playbackRate = Math.max(0.75, Math.min(1.6, Number(playbackRate) || 1.0));
            arcadeVoicePlayer.volume = targetVol;
            arcadeVoicePlayer.onended = () => {
                if (myTok !== arcadeVoiceToken) return;
                stopArcadeVoice();
                if (typeof onEnd === "function") onEnd(true);
            };
            arcadeVoicePlayer.onerror = () => {
                if (myTok !== arcadeVoiceToken) return;
                stopArcadeVoice();
                if (typeof onEnd === "function") onEnd(false);
            };
            const p = arcadeVoicePlayer.play();
            if (p && typeof p.catch === "function") {
                p.catch(() => {
                    if (myTok !== arcadeVoiceToken) return;
                    stopArcadeVoice();
                    if (typeof onEnd === "function") onEnd(false);
                });
            }
            if (maxMs > 300) {
                const fadeDur = Math.min(380, Math.round(maxMs * 0.25));
                const fadeStart = Math.max(200, maxMs - fadeDur);
                arcadeVoiceCutTimer = setTimeout(() => {
                    if (myTok !== arcadeVoiceToken) return;
                    if (isCoarseTouch()) {
                        stopArcadeVoice();
                        if (typeof onEnd === "function") onEnd(true);
                        return;
                    }
                    const steps = 8;
                    let step = 0;
                    const v0 = arcadeVoicePlayer.volume;
                    arcadeVoiceFadeTimer = setInterval(() => {
                        if (myTok !== arcadeVoiceToken) { clearInterval(arcadeVoiceFadeTimer); arcadeVoiceFadeTimer = null; return; }
                        step += 1;
                        try { arcadeVoicePlayer.volume = Math.max(0, v0 * (1 - step / steps)); } catch (_) {}
                        if (step >= steps) {
                            stopArcadeVoice();
                            if (typeof onEnd === "function") onEnd(true);
                        }
                    }, Math.max(25, Math.round(fadeDur / steps)));
                }, fadeStart);
            }
        } catch (_) {
            if (typeof onEnd === "function") onEnd(false);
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
        const vq = d.id ? VOICE_QUIZ_MANIFEST[d.id] : null;
        const cands = [
            vq && vq.url,
            vq && vq.voice_url,
            vq && vq.alt,
            d.greeting_voice_url,
            d.voice_url,
        ];
        if (preferLocal) {
            for (let i = 0; i < cands.length; i += 1) {
                const u = String(cands[i] || "").trim();
                if (u && isLocalAsset(u) && !/assets\/voices\/skills\//i.test(u)) return u;
            }
        }
        for (let i = 0; i < cands.length; i += 1) {
            const u = String(cands[i] || "").trim();
            if (u && !/assets\/voices\/skills\//i.test(u)) return u;
        }
        return "";
    }
    function getWeaponDisplayName(w) {
        if (!w) return "Vũ khí không xác định";
        const raw = String(w.display_title || w.weapon_search_name || w.raw_heading || w.name || "").trim();
        return raw || `Vũ khí #${w.id || "?"}`;
    }
    function isDollGfl2(d) {
        if (!d) return false;
        const u = String(d.universe || "").trim().toLowerCase();
        const gv = String(d.game_version || "").trim().toUpperCase();
        return u === "gfl2" || gv === "GFL2" || Boolean(d.elmo);
    }
    function isDollGfl1(d) {
        if (!d) return false;
        const u = String(d.universe || "").trim().toLowerCase();
        const gv = String(d.game_version || "").trim().toUpperCase();
        return u === "gfl1" || gv === "GFL1";
    }
    function getOwnedDollIdSet() {
        const ids = typeof window.__elmoGetOwnedDollIds === "function" ? window.__elmoGetOwnedDollIds() : [];
        return new Set(Array.isArray(ids) ? ids : []);
    }
    function getOwnedWeaponIdSet() {
        if (typeof window.__elmoGetOwnedWeaponIds === "function") {
            const ids = window.__elmoGetOwnedWeaponIds();
            return new Set((Array.isArray(ids) ? ids : []).map((x) => Number(x)).filter(Boolean));
        }
        const map = window.__elmoOwnedWeaponIds || {};
        const out = new Set();
        Object.keys(map).forEach((k) => {
            if (Number(map[k] || 0) > 0) out.add(Number(k));
        });
        return out;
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
        let skillVoice = (ex && ex.voice) || "";
        let fallbackVoice = (ex && ex.fbVoice) || "";
        if (mk === "speaker:persica") {
            const pFiles = (VN_AUDIO_MANIFEST.persica && VN_AUDIO_MANIFEST.persica.files) || [];
            const assistOgg = pFiles.find((f) => /assist/i.test(f)) || pFiles[0] || "";
            if (assistOgg) skillVoice = assistOgg;
        }
        return {
            manifestKey: mk,
            skillEn: (ex && ex.en) || "Tactical Assist",
            skillVi: (ex && ex.vi) || "Chi Viện Chiến Thuật",
            fullImg,
            skillVoice,
            fallbackVoice,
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
            const pFiles = (VN_AUDIO_MANIFEST.persica && VN_AUDIO_MANIFEST.persica.files) || [];
            return { name: spec.name || "Persica", chibi, full: "assets/tdolls/speaker_persica_full.webp", voiceUrl: pFiles[0] || "" };
        }
        const d = DOLL_BY_ID[spec.id] || null;
        const chibi = d ? pickLocalChibi(d, true) : "assets/chibis/gfl2_groza.webp";
        const full = getDollFullImage(spec.id);
        const voiceUrl = d ? getDollVoiceUrl(d, true) : "";
        return { name: spec.name || (d && d.name) || spec.id, chibi, full, voiceUrl };
    }

    // =========================================================================
    // FEVER MODE ENGINE (STREAK 3 -> FEVER x2.0 | STREAK 6+ -> MAX FEVER x3.0)
    // =========================================================================
    function getFeverInfo(streak) {
        const s = Math.max(0, Number(streak) || 0);
        if (s >= 6) return { level: 2, mult: 3.0, label: "⚡ MAX FEVER ×3.0", cls: "fever-2" };
        if (s >= 3) return { level: 1, mult: 2.0, label: "🔥 FEVER ×2.0", cls: "fever-1" };
        return { level: 0, mult: 1.0, label: "", cls: "" };
    }
    function showScoreFloatPop(text, color = "#fde047") {
        const host = document.getElementById("arcStageBody");
        if (!host || !text) return;
        const el = document.createElement("div");
        el.className = "arc41-score-pop";
        el.style.color = color;
        el.textContent = text;
        host.appendChild(el);
        setTimeout(() => { if (el && el.parentNode) el.parentNode.removeChild(el); }, 1080);
    }

    // Ánh xạ 8 Nhóm Khán Giả -> 4 Chiêu Hỗ Trợ Sáng Tạo / Trò (0..3)
    const GROUP_TO_ASSIST_SLOT = {
        sniper: 0, assault: 0,
        hacker: 1, eccentric: 1,
        idol: 2, blade: 2,
        cafe: 3, comedy: 3,
    };
    function getAssistSlotForGroup(gid) {
        return GROUP_TO_ASSIST_SLOT[gid] != null ? GROUP_TO_ASSIST_SLOT[gid] : 0;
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
    // KÊNH NHẠC NỀN 6 TRACK ĐỘC LẬP + AUDIO DUCKING (BẢO TOÀN 100%)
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
    // PERSONA 5 HỖ TRỢ CUT-IN (AUTO-FRAMING 70 KHÁN GIẢ + DORO NEON)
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

        if (voiceUrl) {
            playFadeVoice(voiceUrl, 2400, 1.0);
        } else if (ex && ex.manifestKey === "speaker:persica") {
            playPersicaCoffeeSynth();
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
                    a.volume = Math.max(0.1, Math.min(1, getSfxGain() * 0.85));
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
        const clean = String(skillVi || "CHI VIỆN HỖ TRỢ").trim().replace(/!+$/, "") + "!";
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
        const focus = CUTIN_FOCUS_MAP[ex.manifestKey] || null;
        const isDoro = Boolean(ex.manifestKey === "doll_doro" || (focus && focus.special_theme === "doro_neon"));
        const accent = isDoro ? "#ff5ca8" : ((help.group && help.group.color) || "#ff6b2b");
        const impactTag = help.shortTag || "⚡ HỖ TRỢ KÍCH HOẠT";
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

        const fx = focus && Number.isFinite(focus.x) ? Math.round(focus.x * 100) : 50;
        const fy = focus && Number.isFinite(focus.y) ? Math.round(focus.y * 100) : 16;
        const fz = focus && Number.isFinite(focus.zoom) ? Number(focus.zoom) : 2.25;
        const spriteSrc = ex.fullImg || help.chibi || "assets/tdolls/gfl2_groza_full.webp";
        const ov = document.createElement("div");
        ov.id = "arcCutInOverlay";
        ov.className = `arc41-cutin-ov open is-shaking${isDoro ? " is-doro-neon" : ""}`;
        ov.style.setProperty("--ex-accent", accent);
        ov.style.setProperty("--ci-x", `${fx}%`);
        ov.style.setProperty("--ci-y", `${fy}%`);
        ov.style.setProperty("--ci-zoom", String(fz));
        ov.setAttribute("role", "dialog");
        ov.setAttribute("aria-label", `Hỗ Trợ: ${ex.skillVi}`);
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
                    <h2 class="arc41-ci-title">${formatGiantVietnameseSkill(help.cutInLabel || ex.skillVi)}</h2>
                </div>
            </div>
            <div class="arc41-ci-shutter" id="arcCiShutter"></div>
        `;
        ov.addEventListener("click", () => closeCutInOverlay(true));
        document.body.appendChild(ov);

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
    // PERSISTENCE: DAILY STATE + CAMPAIGN + LEADERBOARD HISTORY + MEM SCALE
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

    const ALL_CHAPTER_IDS = ["ch01", "ch02", "ch03", "ch04", "ch05", "ch06"];
    function getCampaignClearedCount(cs = campaignState) {
        const clr = (cs && cs.cleared && typeof cs.cleared === "object") ? cs.cleared : {};
        return ALL_CHAPTER_IDS.filter((id) => Boolean(clr[id])).length;
    }
    function isCampaignCompleted(cs = campaignState) {
        const clr = (cs && cs.cleared && typeof cs.cleared === "object") ? cs.cleared : {};
        return ALL_CHAPTER_IDS.every((id) => Boolean(clr[id]));
    }

    function loadCampaignState() {
        const def = { cleared: {}, fails: {}, epilogueSeen: false, crownUnlocked: false };
        try {
            const raw = localStorage.getItem(CAMPAIGN_KEY);
            if (!raw) return def;
            const p = JSON.parse(raw);
            if (!p || typeof p !== "object") return def;
            const cleared = (p.cleared && typeof p.cleared === "object") ? p.cleared : {};
            const all6 = isCampaignCompleted({ cleared });
            return {
                cleared,
                fails: (p.fails && typeof p.fails === "object") ? p.fails : {},
                epilogueSeen: Boolean(p.epilogueSeen),
                crownUnlocked: all6,
            };
        } catch (_) { return def; }
    }
    function saveCampaignState(cs) {
        try { localStorage.setItem(CAMPAIGN_KEY, JSON.stringify(cs)); } catch (_) {}
    }

    function loadLbHistory() {
        try {
            const raw = localStorage.getItem(LB_HIST_KEY);
            if (!raw) return {};
            const p = JSON.parse(raw);
            return (p && typeof p === "object") ? p : {};
        } catch (_) { return {}; }
    }
    function saveLbHistory(obj) {
        try { localStorage.setItem(LB_HIST_KEY, JSON.stringify(obj)); } catch (_) {}
    }

    function loadMemScale() {
        try {
            const v = localStorage.getItem(MEM_SCALE_KEY);
            if (v === "compact" || v === "normal" || v === "large") return v;
        } catch (_) {}
        return "normal";
    }
    function saveMemScale(v) {
        try { localStorage.setItem(MEM_SCALE_KEY, v); } catch (_) {}
    }

    let dailyState = loadDailyState();
    let campaignState = loadCampaignState();
    let lbHistory = loadLbHistory();
    let memScalePref = loadMemScale();

    function exportArcadeStateForSave() {
        dailyState = loadDailyState();
        campaignState = loadCampaignState();
        lbHistory = loadLbHistory();
        return {
            v: "4.1d",
            daily: dailyState,
            campaign: campaignState,
            lbHist: lbHistory,
            memScale: memScalePref,
        };
    }
    function importArcadeStateFromSave(obj) {
        if (!obj || typeof obj !== "object") return;
        if (obj.daily && typeof obj.daily === "object") {
            dailyState = Object.assign(loadDailyState(), obj.daily);
            saveDailyState(dailyState);
        }
        if (obj.campaign && typeof obj.campaign === "object") {
            const cleared = (obj.campaign.cleared && typeof obj.campaign.cleared === "object") ? obj.campaign.cleared : {};
            campaignState = {
                cleared,
                fails: (obj.campaign.fails && typeof obj.campaign.fails === "object") ? obj.campaign.fails : {},
                epilogueSeen: Boolean(obj.campaign.epilogueSeen),
                crownUnlocked: isCampaignCompleted({ cleared }),
            };
            saveCampaignState(campaignState);
        }
        if (obj.lbHist && typeof obj.lbHist === "object") {
            lbHistory = Object.assign({}, obj.lbHist);
            saveLbHistory(lbHistory);
        }
        if (obj.memScale === "compact" || obj.memScale === "normal" || obj.memScale === "large") {
            memScalePref = obj.memScale;
            saveMemScale(memScalePref);
        }
        syncCtrlBarUi();
        if (arcadeActive && currentView === "hub") renderTacticalHub();
    }
    window.__elmoExportArcadeState = exportArcadeStateForSave;
    window.__elmoImportArcadeState = importArcadeStateFromSave;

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

    // V4.1d RULE: Freeplay & Modifier require ALL 6/6 Campaign chapters cleared (TGM only grants temporary tab access without faking 6/6 or Crown!)
    function isFreeplayUnlocked() {
        if (isTgmOn()) return true;
        return isCampaignCompleted(campaignState);
    }
    function isModifierUnlocked() {
        return isFreeplayUnlocked();
    }

    function getCommanderNameSafe() {
        if (typeof window.__elmoGetCommanderName === "function") return window.__elmoGetCommanderName();
        return "Chỉ Huy MBV Elmo";
    }

    // =========================================================================
    // FULL LEADERBOARD MODAL (🏆 BẢNG XẾP HẠNG + THOẠI KHOE & RỚT ĐÀI ▼)
    // =========================================================================
    const DEFAULT_ELMO_PAD = [
        "gfl2_groza", "gfl2_leva", "gfl2_makiatto", "gfl2_klukai",
        "gfl2_springfield", "doll_soppo", "gfl2_centaureissi", "doll_balthilde",
        "gfl2_mechty", "doll_mayling", "gfl2_suomi", "gfl2_vepley",
    ];
    const LORE_SPECIALISTS = {
        voice:      new Set(["gfl2_groza", "doll_mayling", "gfl2_yoohee", "doll_sharkry", "gfl2_suomi", "gfl2_vepley", "gfl2_robella", "gfl2_springfield"]),
        silhouette: new Set(["gfl2_makiatto", "doll_soppo", "gfl2_asteria", "gfl2_mosin_nagant", "gfl2_cheyanne", "gfl1_ntw_20", "gfl1_kar98k", "gfl2_klukai"]),
        hack:       new Set(["gfl2_leva", "doll_lenna", "gfl2_koleda", "gfl2_robella", "doll_lainie", "gfl2_cheeta", "doll_mayling"]),
        memory:     new Set(["gfl2_mechty", "gfl2_leva", "gfl2_groza", "doll_sharkry", "gfl2_yoohee", "gfl2_klukai", "doll_tololo"]),
        "2048":     new Set(["doll_balthilde", "gfl2_klukai", "gfl2_groza", "doll_voymastina", "gfl2_vector", "gfl2_leva", "gfl2_springfield"]),
        cafe:       new Set(["gfl2_springfield", "gfl2_centaureissi", "gfl2_cecilia", "gfl2_sabrina", "gfl2_makiatto", "gfl2_ksenia", "doll_colphne"]),
    };

    const LB_DOLL_QUOTES = {
        gfl2_makiatto: {
            boast: "Hừm, đứng top là chuyện hiển nhiên thôi! Đừng nhìn bảng điểm tôi chằm chằm nữa, đồ ngốc!",
            drop:  "K-không tính! Màn hình cảm ứng máy này lag rõ ràng! Chờ đấy, tôi rửa mặt xong sẽ đạp ngài xuống ngay!",
        },
        gfl2_mechty: {
            boast: "*Ngáp*... Bấm bừa lúc sắp ngủ mà vẫn lên top à? Thôi đừng gọi tôi dậy nhận thưởng...",
            drop:  "Rớt hạng rồi hả? Tuyệt quá... đỡ bị Leva bắt giữ chức quán quân, tôi đi ngủ tiếp đây... zZz...",
        },
        gfl2_leva: {
            boast: "Muốn vượt qua Đội trưởng 404 sao? Bảng xếp hạng này tôi tính hết xác suất rồi nhé~",
            drop:  "Ồ, dám đẩy tôi xuống cơ đấy~ Ghi sổ nhé Chỉ huy: phí vượt mặt đội trưởng 404 là 500 Caps!",
        },
        doll_soppo: {
            boast: "Hí hí! Kỷ lục này em vừa bấm vừa cho Dinergate gặm dây cáp luôn đó Chỉ huy!!",
            drop:  "Ơ kìa?! Ai đá em rớt đài thế?! Để em gắn cưa máy lên bàn phím rồi chơi lại ván nữa coi!!",
        },
        gfl2_klukai: {
            boast: "Thứ hạng cao nhất vốn chỉ dành cho người hoàn hảo. Chỉ huy muốn bám theo thì cố thêm chút nữa đi.",
            drop:  "Không thể chấp nhận được! Bị vượt mặt ngay trước mắt cả tàu... Chỉ huy, ra sân đấu lại ngay lập tức!",
        },
        gfl2_groza: {
            boast: "Duy trì kỷ luật luyện tập mỗi ngày là nền tảng của bảng thành tích này, Chỉ huy.",
            drop:  "Phản xạ của Chỉ huy tiến bộ rõ rệt đấy. Tôi sẽ nâng giáo án tập tối nay để đòi lại vị trí.",
        },
        gfl2_springfield: {
            boast: "Fufu~ chỉ là chút thư giãn giữa hai ca pha trà thôi mà, Chỉ huy đừng căng thẳng quá nhé~",
            drop:  "Ôi chà, Chỉ huy giỏi quá đi mất~ Chị nhường ghế này đấy, tối nay ghé Café chị pha tách trà thật đậm mừng ngài nhé~",
        },
        gfl2_centaureissi: {
            boast: "Giữ bàn phím sạch sẽ và tâm trí ngay ngắn — đó là bí quyết giữ thứ hạng ổn định, thưa Chỉ huy.",
            drop:  "Thật ấn tượng, thưa Chỉ huy. Tôi sẽ lau lại bảng điều khiển và nghiêm túc chinh phục lại ngôi vị này.",
        },
        doll_balthilde: {
            boast: "Hahahaha! Sức mạnh cơ bắp và nụ cười rạng rỡ chấp hết mọi máy Arcade trên tàu Elmo!!",
            drop:  "Ái chà bị vượt mặt rồi?! Không sao, để tôi hít đất 100 cái làm nóng tay rồi lấy lại hạng ngay!!",
        },
        doll_mayling: {
            boast: "Woa!! Em vừa bảo trì máy xong test thử 1 ván mà đứng top luôn nè!! Cho em nghỉ phép đi Chỉ huy!!",
            drop:  "Huhu vừa đi vặn con ốc khoang máy quay lại đã rớt hạng rồi!! Chỉ huy chơi ăn gian quá đi à!!",
        },
        gfl2_sabrina: {
            boast: "Ăn đủ ba cái bánh ngọt là đầu óc nảy số vù vù, hạng này dễ ợt luôn Chỉ huy~",
            drop:  "Ớ... rớt hạng vì vừa chơi vừa chấm kem mất một nhịp! Nạp thêm đĩa bánh nữa em phục thù liền!",
        },
        gfl2_vepley: {
            boast: "Ta-da!! Ngôi sao Vepley tỏa sáng rực rỡ ngay trên bảng vàng tàu Elmo luôn nè ★",
            drop:  "Á á Mr. Pizza ơi tụi mình tụt hạng rồi!! Tập thêm 10 bài nhảy rồi quay lại chiếm spotlight thôi!!",
        },
        doll_doro: {
            boast: "Doro doro!! *Đặt quả cam lên bảng xếp hạng và mỉm cười đầy đắc thắng* 🍊",
            drop:  "DOROOO?! *Lăn tròn khắp sàn rồi ném thẳng hai quả cam vào nút Restart* 🍊💢",
        },
        gfl2_suomi: {
            boast: "Bật Heavy Metal Phần Lan max loa là tay bấm nhanh như chớp! Hạng này tặng Chỉ huy xem nè!",
            drop:  "Kh-không thể tin được... Em sẽ bật nhạc mạnh gấp đôi để giành lại vinh quang trên bảng điểm!",
        },
        gfl2_koleda: {
            boast: "Chưa cần mở mắt tôi vẫn ngồi chễm chệ trên này cơ đấy~ Thú vị không nào?",
            drop:  "Ồ~ Chỉ huy vượt qua tôi thật rồi à? Vậy ván tới tôi mở mắt chơi nghiêm túc nhé~",
        },
        doll_voymastina: {
            boast: "Kỷ lục này phản ánh hiệu suất tác chiến tiêu chuẩn. Nếu đủ bản lĩnh, hãy vượt qua nó.",
            drop:  "Kết quả vượt dự tính. Ghi nhận sự tiến bộ của Chỉ huy — tôi sẽ phá lại mốc này vào ca sau.",
        },
        gfl2_asteria: {
            boast: "Không một thao tác thừa. Đó là lý do tên tôi nằm ở nhóm dẫn đầu.",
            drop:  "Bị vượt chỉ vì sai số 0.2 giây... Tôi sẽ hiệu chỉnh lại nhịp tay và đòi lại thứ hạng.",
        },
        gfl2_yoohee: {
            boast: "Đứng đầu bảng cũng cần phong thái thật rạng rỡ nhé Chỉ huy ★",
            drop:  "Ôi tụt bậc mất tiêu rồi~ Nhưng có đối thủ mạnh như Chỉ huy cuộc đua mới hào hứng chứ!",
        },
        gfl2_robella: {
            boast: "Loa phát thanh chiến thuật xác nhận: RO635 đang giữ vị trí cực kỳ vững chắc!",
            drop:  "Báo động!! Dữ liệu bảng xếp hạng vừa tụt bậc! Em phải nâng cấp firmware để gỡ lại ngay!",
        },
        doll_lenna: {
            boast: "Cả nhà Elmo nhìn xem ai đang dẫn đầu nè :3 Thưởng em đi Chỉ huy~",
            drop:  "Ái dà chị Leva ơi Chỉ huy đạp em rớt hạng rồi :3 Ván sau em rủ cả Đội 404 gỡ vốn!",
        },
        gfl2_cheeta: {
            boast: "Thiên tài Cheeta phá đảo mọi bảng điểm! Phát minh hỗ trợ bấm nút đỉnh quá mà!",
            drop:  "Hả?! Sao máy chấm điểm dám hạ hạng thiên tài?! Chắc chắn bị lỗi phần mềm rồi!!",
        },
    };
    const LB_BOAST_FALLBACKS = [
        "Giữ vững thứ hạng này giữa bão nhiệm vụ tàu Elmo không dễ đâu nhé Chỉ huy!",
        "Tập trung hết tốc lực là ghi tên ngay lên bảng vàng! Ngài theo kịp không nào?",
        "Một kết quả gọn ghẽ đúng chuẩn tác phong chiến binh MBV Elmo!",
        "Ván vừa rồi tay đang vào cầu quá — Chỉ huy thử phá mốc này xem sao!",
    ];
    const LB_DROP_FALLBACKS = [
        "Ấy chà, vừa quay đi pha trà mà đã bị đẩy rớt hạng rồi! Đợi tôi phục thù nhé!",
        "Không chấp nhận nổi cú tụt bậc này! Lần sau tôi sẽ đánh hết công suất!",
        "Chỉ huy tiến bộ nhanh thật đấy... nhưng chiếc ghế này tôi sẽ đòi lại sớm thôi!",
        "Bị vượt mặt sát nút thế này cay quá đi mất — hẹn tái đấu vào ca trực sau!",
    ];

    function stableHash(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i += 1) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return (h >>> 0);
    }

    function getDollLbQuote(dollId, dropped) {
        const custom = LB_DOLL_QUOTES[dollId];
        if (custom) return dropped ? custom.drop : custom.boast;
        const arr = dropped ? LB_DROP_FALLBACKS : LB_BOAST_FALLBACKS;
        return arr[stableHash(`${dollId}:${dropped ? "d" : "b"}`) % arr.length];
    }

    // Thang điểm Bot thực tế (0 bot 11.000đ hay 24 máy vô lý!)
    const BOT_SCORE_CURVES = {
        voice:      [6200, 4500, 3350, 2400, 1750, 1200, 860, 580, 340],
        silhouette: [6200, 4550, 3400, 2450, 1800, 1220, 880, 600, 360],
        hack:       [9, 6, 4, 3, 2, 1, 1, 1, 1],
        memory:     [22, 28, 35, 42, 50, 58, 66, 74, 84], // giây (nhỏ hơn = cao hơn)
        "2048":     [8200, 6100, 4500, 3300, 2400, 1700, 1150, 760, 450],
        cafe:       [3600, 2850, 2250, 1750, 1350, 980, 720, 500, 320],
    };

    // =========================================================================
    // V4.1d SÂN KHẤU QUÁN QUÂN TOP #1 (CHAMPION_TAUNTS) & THẺ ĐIỀU PHỐI CHIẾN DỊCH
    // =========================================================================
    const CAMPAIGN_BRIEFINGS = {
        ch01: {
            dollId: "gfl2_groza",
            name: "Groza",
            full: "assets/tdolls/gfl2_groza_full.webp",
            quote: "Bão phóng xạ vừa đánh cháy bảng mã vô tuyến rồi, Chỉ huy. Đeo tai nghe lên và xác nhận đúng chất giọng từng đồng đội trước khi cửa khoang khóa cứng!",
        },
        ch02: {
            dollId: "gfl2_makiatto",
            name: "Makiatto",
            full: "assets/tdolls/gfl2_makiatto_full.webp",
            quote: "Đồ ngốc, còn đứng ngây ra đó làm gì?! Con nhỏ Soppo sắp hàn cưa máy lên khẩu WA2000 của tôi rồi—nhìn màn X-Ray đọc đúng tên từng khẩu mau lên!",
        },
        ch03: {
            dollId: "gfl2_leva",
            name: "Leva (UMP45)",
            full: "assets/tdolls/gfl2_leva_full.webp",
            quote: "Siêu máy chủ tàu Elmo bị hệ điều hành đồ đá 2077 chiếm quyền rồi kìa~ Mời Chỉ huy vào gõ bàn phím bẻ khóa đi, chậm tay là tính phí 404 đấy nhé♪",
        },
        ch04: {
            dollId: "gfl2_mechty",
            name: "Mechty (G11)",
            full: "assets/tdolls/gfl2_mechty_full.webp",
            quote: "Ư... Chỉ huyyy... khóa thẻ phòng bị điên làm em quẹt nhầm cửa phòng tắm Klukai mất rồi... Ghép nhanh bảng thẻ Chibi giùm em đi, em buồn ngủ sắp xỉu rồi...",
        },
        ch05: {
            dollId: "doll_balthilde",
            name: "Balthilde",
            full: "assets/tdolls/doll_balthilde_full.webp",
            quote: "Hahaha! Trục băng chuyền kho hàng đang kẹt cứng với đống hòm đạn rồi Chỉ huy! Vào điều khiển cần gạt ghép gọn khối kiện hàng mở đường xuống tầng đi nào!",
        },
        ch06: {
            dollId: "gfl2_springfield",
            name: "Springfield",
            full: "assets/tdolls/gfl2_springfield_full.webp",
            quote: "Ara ara~ Cả tàu vừa có điện lại nên kéo xuống Café Zucchero đông nghịt rồi nè~ Cho chị mượn đôi tay khéo léo của ngài phụ quầy một ca ngắn nhé♪",
        },
    };

    const CHAMPION_TAUNTS = {
        __commander__:      "Ngôi vương Tàu Elmo vẫn nằm gọn trong tay tôi. Cả tàu cứ tự nhiên lên mà khiêu chiến!",
        gfl2_groza:         "Tập trung hết tốc lực là ghi tên ngay lên bảng vàng! Ngài theo kịp không nào, Chỉ huy?",
        gfl2_ots14s:        "Dù ở bản thể nào, vị trí dẫn đầu trên chiến xa Elmo vẫn thuộc về tôi. Chỉ huy sẵn sàng thử sức chưa?",
        gfl2_makiatto:      "Hừ, hạng nhất là chuyện hiển nhiên! Đừng có nhìn bảng điểm như đồ ngốc nữa, vào mà vượt tôi đi!",
        gfl2_leva:          "Muốn cướp ghế số một của Đội 404 à? Cố lên nhé Chỉ huy~ Nhớ chuẩn bị sẵn Caps đóng học phí đấy♪",
        doll_lenna:         "Cả nhà Elmo nhìn xem ai đang ngồi hạng nhất nè :3 Chỉ huy vượt được em là em thưởng hẳn nụ cười đặc biệt luôn~",
        gfl2_mechty:        "Ngáp... Bấm đại vài ván đã lên Top 1 rồi... Chỉ huy đừng phá kỷ lục nha, em lười cày lại lắm...",
        gfl2_klukai:        "Đỉnh bảng chỉ dành cho kẻ hoàn hảo nhất. Tôi là cái tên duy nhất anh cần thấy ở vị trí này.",
        gfl2_springfield:   "Ara ara~ Nếu Chỉ huy vượt được kỷ lục này của chị, chị sẽ pha riêng một tách đặc biệt thưởng công nhé~",
        gfl2_centaureissi:  "Tác phong chuẩn mực mang lại kết quả hoàn hảo, thưa Chủ nhân. Xin mời ngài dùng trà rồi thử phá kỷ lục này ạ.",
        doll_soppo:         "Hí hí! Ghế số một thuộc về Soppo rồi! Anh mà thua là em độ thêm cưa máy vô bàn phím đó nha!",
        doll_balthilde:     "Hahaha!! Cơ bắp, nụ cười rạng rỡ và hạng nhất toàn tàu Elmo! Chỉ huy đủ sức đẩy tôi xuống bục không nào?!",
        doll_voymastina:    "Đứng đỉnh bảng là tiêu chuẩn tối thiểu của Biệt đội DEFY. Hãy chứng minh bản lĩnh của ngài đi, Chỉ huy.",
        gfl2_alva:          "Mọi thao tác đã được tối ưu hóa tuyệt đối. Nếu muốn chiếm vị trí số một này, Chỉ huy sẽ phải dốc toàn lực đấy.",
        gfl2_koleda:        "Chưa cần mở mắt tôi vẫn ngồi chễm chệ ở hạng nhất cơ đấy~ Nào Chỉ huy, làm tôi hứng thú thêm chút nữa xem~",
        gfl1_m4a1:          "Tôi sẽ giữ vững vị trí dẫn đầu này bằng tất cả quyết tâm. Đừng nương tay khi thách đấu nhé, Chỉ huy.",
        gfl2_asteria:       "Không một nhịp bấm thừa. Bảng điểm phản ánh sự chính xác tuyệt đối — đến lượt anh đấy, Chỉ huy.",
        doll_faelynn:       "Homete! Homete! Faelynn giữ hạng nhất rồi nè! Chỉ huy xoa đầu khen em rồi vào thi tiếp nha!",
        doll_florence:      "Zako~ Zako~ 💢 Mới có bấy nhiêu điểm mà Chỉ huy đã hụt hơi rồi sao? Thử vượt em xem nào~♡",
        doll_sharkry:       "Ánh đèn sân khấu chỉ chiếu thẳng vào hạng nhất thôi nhé★ Chỉ huy có dám bước lên tranh spotlight với Sharkry không nào~?",
        doll_colphne:       "Top 1 gọi tên Colphne nhé! Chỉ huy cố mà vượt em đi, lỡ mỏi tay em băng bó miễn phí cho nè~",
        doll_krolik:        "Chậm chạp quá đấy! Kiếm của tôi chém xong cả bảng điểm rồi mà ngài vẫn còn đứng đó nhìn à?!",
        doll_nemesis:       "Tinh tú chiếu rọi ngôi vị cao nhất... Màn sương tan biến... Chỉ huy hãy chứng tỏ định mệnh của mình đi.",
        gfl2_vepley:        "Ta-da!! Ngôi sao Vepley chiếm trọn hạng nhất luôn nè☆ Máy quay đâu rồi, quay cảnh Chỉ huy vào khiêu chiến đi!!",
        gfl2_sabrina:       "Nạp đủ tiệc bánh ngọt là phá đảo dễ ợt luôn Chỉ huy~ Ngài vượt được em thì em mời nửa cái bánh nhé!",
        "speaker:persica":  "Uống cạn ly cà phê thứ tư là mắt tôi đọc bảng điểm rõ mồn một. Cố vượt tôi đi, không thì pha thêm cà phê mang sang đây.",
        doll_tololo:        "Giữa bầu trời đầy sao, vị trí số một tỏa sáng rực rỡ nhất. Chỉ huy có muốn cùng tôi vươn tới đỉnh cao hơn không?",
        doll_doro:          "Doro~ Doro~ (Ánh mắt hồng vô tri đang nhìn chằm chằm xuống bảng xếp hạng từ ngôi vị số 1...)",
        doll_mayling:       "Woa!! Em vừa sửa máy xong bấm thử một ván đã lên Top 1 luôn!! Chỉ huy cho em nghỉ phép bù tăng ca đi mà!!",
        gfl2_suomi:         "Bật Heavy Metal Phần Lan hết cỡ là tay bấm nhanh như điện! Hạng nhất này là minh chứng tinh thần chiến binh đấy!",
        gfl2_vector:        "...Đừng nhìn tôi. Tôi chỉ bấm cho xong việc thôi, ai ngờ đứng hạng nhất... Ngài giỏi thì cướp lấy đi.",
        gfl2_yoohee:        "Vũ điệu hoàn hảo thì dĩ nhiên phải đứng đầu bảng vàng rồi★ Chỉ huy bước lên sàn đấu cùng em nhé!",
        gfl2_robella:       "Loa phát thanh chiến thuật thông báo: RO635 đang thống trị vị trí số một! Mời Chỉ huy tiến lên khiêu chiến!",
        gfl2_qiongjiu:      "Kỷ luật, ngăn nắp và dứt khoát — đó là cách tôi giữ vững hạng nhất. Chỉ huy hãy thử phá kỷ lục này xem.",
        gfl2_cheeta:        "Thiên tài Cheeta đứng đầu bảng là định luật vật lý rồi! Chỉ huy muốn vượt thiên tài thì cứ mơ đi nhé~!",
        gfl2_papasha:       "Hehe, đứng hạng nhất thích quá đi! Chỉ huy cứ thoải mái khiêu chiến nhé, em không nhường đâu!",
        gfl2_andoris:       "Giao thức cố thủ ngôi vương đang hoạt động ở mức 100%. Mời Chỉ huy kiểm tra lớp phòng thủ này nhé~",
        gfl2_belka:         "Chị lớn ơi nhìn kìa, em lên Top 1 rồi nè!! Chỉ huy mau vào chơi đi cho không khí sôi động hơn nào!",
        gfl2_cheyanne:      "Báo cáo Chỉ huy, mục tiêu hạng nhất đã bị khóa chặt từ cự ly 1000 mét. Xin mời ngài ra chiêu ạ.",
        gfl2_mosin_nagant:  "Vinh quang trên bảng điểm này là nhờ sự chỉ dẫn của Chỉ huy đấy! Nhưng tôi sẽ không dễ dàng nhường ghế đâu!",
        gfl2_lind:          "Nhoàm... Ăn thêm viên kẹo đường là giữ luôn Top 1 cả ngày. Muốn vượt tôi thì nhanh tay lên, tôi sắp hết đường rồi.",
        gfl2_peri:          "Thương vụ hạng nhất chốt sổ gọn gàng! Chỉ huy muốn mua lại vị trí này thì ra giá bằng điểm số đi nhé♪",
        gfl2_harpsy:        "Ế?! Em... em đứng hạng nhất thật hả?! Đ-đừng nhìn chằm chằm thế mà Chỉ huy, ngài vào phá kỷ lục nhanh lên đi...",
        gfl2_basti:         "Darling~♡ Top 1 nằm gọn trong tay em rồi nè! Anh vượt được em thì em tặng anh một bất ngờ siêu ngọt nhé~",
        gfl2_lewis:         "Binh đoàn đồ chơi toàn thắng chiếm trọn hạng nhất! Chỉ huy sẵn sàng đối đầu đội quân của em chưa nào?",
        gfl2_jiangyu:       "Chị lớn mà thấy em đứng Top 1 chắc tự hào lắm đây! Chỉ huy vào so tài với em một ván thật bùng nổ đi!",
        gfl2_ksenia:        "Nghe nói giữ hạng nhất được thưởng thêm phụ cấp đúng không Chỉ huy? Vậy em quyết bám ghế này tới cùng nhé!",
        gfl2_welrod:        "Một quý cô thực thụ luôn dẫn đầu bằng phẩm giá. Xin mời Chỉ huy thể hiện bản lĩnh công bằng trên bảng điểm.",
        gfl2_nagant:        "Hừm, mấy đứa trẻ bây giờ bấm chậm quá! Để tiền bối giữ tạm cái ghế số một này cho ngài học hỏi nhé, Chỉ huy!",
        gfl2_cecilia:       "Ngồi vị trí số một cũng thật thanh bình làm sao~ Chỉ huy cứ thong thả thử sức nhé, tôi chờ ngài ở đỉnh bảng.",
        doll_helen:         "Ngôi đầu này tôi sẽ giữ vững như cách tôi bảo vệ tàu Elmo. Nếu Chỉ huy vượt qua được, tôi sẽ rất tự hào đấy.",
        doll_peritya:       "Meo... Giữ hạng nhất xong được nằm ôm mèo ngủ nướng chưa Chỉ huy? Đừng có đánh thức tôi dậy cày lại đấy...",
        doll_faye:          "Chậc, rìu chưa kịp vung mà bảng điểm đã sạch bóng đối thủ rồi! Chỉ huy có gan bước lên đây không?!",
        doll_lainie:        "Bóng ma 404 đã ghi tên lên đỉnh bảng rồi nhé Chỉ huy~ Ngài có đuổi kịp ảo ảnh của em không nào♪",
    };

    // 6 nhóm tính cách rõ nét cho mọi T-Doll khác chưa có thoại riêng (cấm câu trung tính vô hồn!)
    const CHAMPION_ARCHETYPE_TAUNTS = {
        serious: [
            "Nhiệm vụ giữ vững ngôi đầu đã hoàn tất 100%. Chỉ huy muốn kiểm tra phản xạ thì mời bước lên tuyến đầu.",
            "Không sai số, không do dự — đó là lý do tên tôi nằm ở dòng số một. Ngài sẵn sàng phá kỷ lục này chưa?",
            "Hiệu suất tác chiến đạt ngưỡng tối ưu. Đừng chỉ đứng ngắm bảng điểm, hãy cho tôi thấy bản lĩnh Chỉ huy đi.",
        ],
        tsundere: [
            "Hừ! Đứng hạng nhất là tại ngài bấm quá chậm thôi, chứ đừng tưởng tôi cố tình khoe với Chỉ huy nhé!",
            "Đ-đừng có nhìn chằm chằm vào tên tôi trên Top 1 nữa đồ ngốc! Giỏi thì vào mà đẩy tôi xuống xem nào!",
            "Không phải tôi đợi Chỉ huy tới thách đấu đâu nhé! Chỉ là... hạng nhất một mình hơi chán một tẹo thôi!",
        ],
        bubbly: [
            "Yay!! Hạng nhất rực rỡ luôn nè Chỉ huy★ Nhanh nhanh vào thi đấu với em đi, vui lắm luôn á!!",
            "Ta-da! Em vừa lập kỷ lục siêu đỉnh trên tàu Elmo luôn! Chỉ huy vượt được em là em đãi nước ngọt nha♪",
            "Ái chà, tên em sáng nhất bảng vàng rồi nè! Chỉ huy đừng chịu thua nhé, cố lên cố lên☆",
        ],
        elegant: [
            "Một chiến thắng tao nhã vừa đủ để giữ ngôi đầu bảng. Khi nào sẵn sàng, xin mời Chỉ huy thưởng trà rồi ứng chiến nhé~",
            "Fufu~ Ngồi trên đỉnh bảng ngắm cả tàu nỗ lực cũng thú vị lắm. Chỉ huy có muốn cùng tôi nâng ly mừng kỷ lục không?",
            "Phong thái điềm tĩnh luôn dẫn tới kết quả hoàn hảo. Tôi rất mong chờ màn bứt phá tiếp theo của ngài đấy, Chỉ huy~",
        ],
        fierce: [
            "Ha! Cả cái máy Arcade này chẳng có đối thủ nào trụ nổi quá ba hiệp! Chỉ huy đủ bản lĩnh leo lên đây không?!",
            "Ngôi vương chỉ dành cho kẻ mạnh nhất! Bật hết công suất rồi bước lên đây cướp ghế từ tay tôi đi!",
            "Mới khởi động nhẹ tay đã đè bẹp cả bảng xếp hạng rồi! Đừng làm tôi thất vọng đấy, Chỉ huy!",
        ],
        lazy: [
            "Ngáp... Sao bấm chơi cho đỡ buồn ngủ mà cũng leo lên Top 1 thế này... Chỉ huy đừng phá kỷ lục kẻo em phải chơi lại nha...",
            "Thôi em giữ ghế số một tới trưa rồi đi ngủ tiếp nhé... Ngài muốn cướp thì cứ tự nhiên, em lười tranh lắm...",
            "Ơ... hạng nhất rồi à? Vậy em được xin nghỉ sớm một tiếng không Chỉ huy? Zzz...",
        ],
    };

    function getChampionTaunt(id) {
        if (id && CHAMPION_TAUNTS[id]) return CHAMPION_TAUNTS[id];
        const d = DOLL_BY_ID[id] || null;
        let group = "serious";
        if (d) {
            const desc = `${d.official_desc_vi || ""} ${d.official_desc_en || ""} ${d.role_note || ""}`.toLowerCase();
            const wc = String(d.wclass || "").toUpperCase();
            if (/ngủ|lười|sleep|lazy|mệt/.test(desc)) group = "lazy";
            else if (/kiêu|tsundere|vụng về|ngại|khó tính|proud/.test(desc)) group = "tsundere";
            else if (/thần tượng|sôi nổi|nhiệt huyết|vui vẻ|idol|cheer|năng lượng|đáng yêu/.test(desc)) group = "bubbly";
            else if (/thanh lịch|quý tộc|trà|điềm đạm|dịu dàng|elegant|maid|gentle/.test(desc)) group = "elegant";
            else if (/cuồng|bạo|hỏa lực|phá hủy|chiến đấu|rìu|shotgun|heavy/.test(desc) || wc === "SG" || wc === "MG") group = "fierce";
            else {
                const keys = ["serious", "tsundere", "bubbly", "elegant", "fierce", "lazy"];
                group = keys[stableHash(String(id || "elmo")) % keys.length];
            }
        }
        const pool = CHAMPION_ARCHETYPE_TAUNTS[group] || CHAMPION_ARCHETYPE_TAUNTS.serious;
        return pool[stableHash(`champ:${id || "elmo"}`) % pool.length];
    }

    function computeLeaderboardData(modeKey, commitHistory = true) {
        const today = todayYMD();
        const rawOwned = typeof window.__elmoGetOwnedDollIds === "function" ? window.__elmoGetOwnedDollIds() : [];
        const poolIds = [];
        const seen = new Set();
        rawOwned.forEach((id) => {
            if (DOLL_BY_ID[id] && !seen.has(id)) { seen.add(id); poolIds.push(id); }
        });
        DEFAULT_ELMO_PAD.forEach((id) => {
            if (poolIds.length < 9 && DOLL_BY_ID[id] && !seen.has(id)) { seen.add(id); poolIds.push(id); }
        });

        // Sắp xếp ứng viên ổn định: chuyên gia lore mode ưu tiên ngồi top cao, kèm dao động nhẹ theo ngày
        const specSet = LORE_SPECIALISTS[modeKey] || new Set();
        const rankedBots = poolIds.map((id) => {
            const specBoost = specSet.has(id) ? 100000 : 0;
            const dayJitter = stableHash(`${modeKey}:${id}:${today}`) % 45000;
            const basePerm = stableHash(`${modeKey}:${id}`) % 55000;
            return { id, weight: specBoost + basePerm + dayJitter };
        }).sort((a, b) => b.weight - a.weight).slice(0, 9);

        const curve = BOT_SCORE_CURVES[modeKey] || BOT_SCORE_CURVES.voice;
        const botEntries = rankedBots.map((item, idx) => {
            const d = DOLL_BY_ID[item.id];
            const baseVal = curve[Math.min(idx, curve.length - 1)];
            const hDay = stableHash(`v41b:${modeKey}:${item.id}:${today}`);
            let rawScore = baseVal;
            let displayVal = "";
            let bestLabel = "";
            let subLabel = "";
            if (modeKey === "voice" || modeKey === "silhouette") {
                const jitter = ((hDay % 17) - 8) * 10;
                rawScore = Math.max(200, baseVal + jitter);
                displayVal = `${rawScore.toLocaleString("vi-VN")} đ`;
                const botStreak = Math.max(5, Math.min(26, Math.round(rawScore / 270) + (hDay % 4)));
                bestLabel = `BEST ${rawScore.toLocaleString("vi-VN")}`;
                subLabel = `STREAK ×${botStreak}`;
            } else if (modeKey === "hack") {
                rawScore = baseVal;
                displayVal = `${rawScore} máy`;
                bestLabel = `ĐÃ PHÁ ${rawScore} MÁY`;
                subLabel = `STREAK ×${rawScore}`;
            } else if (modeKey === "memory") {
                const sec = Math.max(18, baseVal + ((hDay % 5) - 2));
                rawScore = -sec * 1000;
                displayVal = `${sec}s`;
                const botCombo = Math.max(4, Math.min(12, 12 - Math.floor((sec - 18) / 6)));
                bestLabel = `BEST ${sec}s`;
                subLabel = `STREAK ×${botCombo}`;
            } else if (modeKey === "2048") {
                const jitter = ((hDay % 15) - 7) * 20;
                rawScore = Math.max(300, baseVal + jitter);
                displayVal = `${rawScore.toLocaleString("vi-VN")} đ`;
                const botTile = rawScore >= 7200 ? 1024 : (rawScore >= 3800 ? 512 : 256);
                bestLabel = `BEST ${rawScore.toLocaleString("vi-VN")}`;
                subLabel = `MỐC MAX ${botTile}`;
            } else {
                const jitter = ((hDay % 13) - 6) * 15;
                rawScore = Math.max(250, baseVal + jitter);
                displayVal = `${rawScore.toLocaleString("vi-VN")} đ`;
                const botOrders = Math.max(8, Math.min(24, Math.round(rawScore / 175) + (hDay % 3)));
                bestLabel = `BEST ${rawScore.toLocaleString("vi-VN")}`;
                subLabel = `ĐƠN MAX ${botOrders}`;
            }
            return {
                id: item.id,
                name: d ? d.name : item.id,
                avatar: d ? pickLocalChibi(d, false) : "assets/chibis/gfl2_groza.webp",
                sortVal: rawScore,
                displayVal,
                bestLabel,
                subLabel,
                isPlayer: false,
            };
        });

        let playerSort = 0;
        let playerDisp = "0 đ";
        let playerBestLbl = "BEST 0";
        let playerSubLbl = "STREAK ×0";
        if (modeKey === "voice") {
            playerSort = dailyState.bestVoiceScore || 0;
            playerDisp = `${playerSort.toLocaleString("vi-VN")} đ`;
            playerBestLbl = `BEST ${playerSort.toLocaleString("vi-VN")}`;
            playerSubLbl = `STREAK ×${dailyState.bestVoiceStreak || 0}`;
        } else if (modeKey === "silhouette") {
            playerSort = dailyState.bestSilScore || 0;
            playerDisp = `${playerSort.toLocaleString("vi-VN")} đ`;
            playerBestLbl = `BEST ${playerSort.toLocaleString("vi-VN")}`;
            playerSubLbl = `STREAK ×${dailyState.bestSilStreak || 0}`;
        } else if (modeKey === "hack") {
            playerSort = dailyState.bestHackWins || 0;
            playerDisp = `${playerSort} máy`;
            playerBestLbl = `ĐÃ PHÁ ${playerSort} MÁY`;
            playerSubLbl = `STREAK ×${playerSort}`;
        } else if (modeKey === "memory") {
            playerSort = dailyState.bestMemMs ? -dailyState.bestMemMs : -999999;
            playerDisp = dailyState.bestMemMs ? `${(dailyState.bestMemMs / 1000).toFixed(1)}s` : "Chưa có";
            playerBestLbl = `BEST ${playerDisp}`;
            playerSubLbl = `${mCfg.sizeKey.toUpperCase()} · KỶ LỤC`;
        } else if (modeKey === "2048") {
            playerSort = dailyState.best2048 || 0;
            playerDisp = `${playerSort.toLocaleString("vi-VN")} đ`;
            playerBestLbl = `BEST ${playerSort.toLocaleString("vi-VN")}`;
            playerSubLbl = `MỐC MAX ${dailyState.best2048Tile || 0}`;
        } else {
            playerSort = dailyState.bestCafe || 0;
            playerDisp = `${playerSort.toLocaleString("vi-VN")} đ`;
            playerBestLbl = `BEST ${playerSort.toLocaleString("vi-VN")}`;
            playerSubLbl = `ĐƠN MAX ${dailyState.bestCafeServed || 0}`;
        }

        const playerRow = {
            id: "__commander__",
            name: `★ ${getCommanderNameSafe()}`,
            avatar: COMMANDER_AVATAR_URL,
            sortVal: playerSort,
            displayVal: playerDisp,
            bestLabel: playerBestLbl,
            subLabel: playerSubLbl,
            isPlayer: true,
        };

        const combined = botEntries.concat([playerRow]).sort((a, b) => b.sortVal - a.sortVal);
        // So sánh với lịch sử kỳ trước để tính huy hiệu Rớt Đài (▼ -X hạng)
        const prevRec = lbHistory[modeKey] || null;
        const currRanks = {};
        combined.forEach((row, idx) => { currRanks[row.id] = idx + 1; });

        const dropsToday = (prevRec && prevRec.date === today && prevRec.drops) ? Object.assign({}, prevRec.drops) : {};
        const prevRanks = (prevRec && prevRec.ranks) ? prevRec.ranks : null;
        if (prevRanks) {
            combined.forEach((row, idx) => {
                if (row.isPlayer) return;
                const oldRk = Number(prevRanks[row.id]);
                const newRk = idx + 1;
                if (oldRk > 0 && newRk > oldRk) {
                    dropsToday[row.id] = Math.max(Number(dropsToday[row.id] || 0), newRk - oldRk);
                }
            });
        }

        const playerRank = currRanks.__commander__ || combined.length;
        const rows = combined.map((row, idx) => {
            const rank = idx + 1;
            const dropDelta = row.isPlayer ? 0 : Number(dropsToday[row.id] || 0);
            let quote = "";
            if (row.isPlayer) {
                quote = rank === 1
                    ? "Đứng đỉnh bảng MBV Elmo! Toàn bộ dàn T-Doll đang phải ngước nhìn kỷ lục của Chỉ huy!"
                    : (rank <= 3
                        ? "Phong độ cực bén! Chỉ còn cách ngôi đầu vài nhịp bấm nữa thôi, Chỉ huy!"
                        : "Vào sân ghi điểm mới để đạp từng T-Doll xuống hạng và xem phản ứng rớt đài nhé!");
            } else {
                quote = getDollLbQuote(row.id, dropDelta > 0);
            }
            return Object.assign({}, row, { rank, dropDelta, quote });
        });

        if (commitHistory) {
            lbHistory[modeKey] = { date: today, ranks: currRanks, drops: dropsToday };
            saveLbHistory(lbHistory);
        }

        return {
            rows,
            playerRank,
            sourceLabel: rawOwned.length >= 6 ? `Từ ${rawOwned.length} T-Doll đã sở hữu` : "Đội hình MBV Elmo",
        };
    }

    let lbModalMode = "voice";
    function ensureLeaderboardModalEl() {
        let m = document.getElementById("arcLeaderboardModal");
        if (m) return m;
        m = document.createElement("div");
        m.id = "arcLeaderboardModal";
        m.className = "arc41-lb-modal";
        m.setAttribute("role", "dialog");
        m.setAttribute("aria-modal", "true");
        m.setAttribute("aria-label", "Bảng Xếp Hạng Tactical Arcade");
        m.addEventListener("click", (e) => {
            if (e.target === m) closeLeaderboardModal();
        });
        document.body.appendChild(m);
        return m;
    }

    function openLeaderboardModal(modeKey = activeMode) {
        lbModalMode = MODE_META[modeKey] ? modeKey : "voice";
        const m = ensureLeaderboardModalEl();
        renderLeaderboardModalContent();
        m.classList.add("open");
    }
    function closeLeaderboardModal() {
        const m = document.getElementById("arcLeaderboardModal");
        if (m) m.classList.remove("open");
    }
    function renderLeaderboardModalContent() {
        const m = document.getElementById("arcLeaderboardModal");
        if (!m) return;
        const meta = MODE_META[lbModalMode] || MODE_META.voice;
        const data = computeLeaderboardData(lbModalMode, true);
        const tabsHtml = MODE_ORDER.map((mk) => {
            const mm = MODE_META[mk];
            return `<button type="button" class="arc41-lb-mtab ${mk === lbModalMode ? "active" : ""}" data-lbtab="${mk}">${mm.num} ${esc(mm.tag)}</button>`;
        }).join("");
        const rowsHtml = data.rows.map((r) => `
            <div class="arc41-lb-row rk-${r.rank} ${r.isPlayer ? "is-player" : ""} ${r.dropDelta > 0 ? "is-dropped" : ""}">
                <div class="arc41-lb-rk">#${r.rank}</div>
                <img class="arc41-lb-ava" src="${esc(r.avatar)}" alt="${esc(r.name)}" decoding="async">
                <div class="arc41-lb-info">
                    <div class="arc41-lb-name-row">
                        <span class="arc41-lb-name">${esc(r.name)}</span>
                        ${r.dropDelta > 0 ? `<span class="arc41-lb-drop">▼ -${r.dropDelta} hạng</span>` : ""}
                    </div>
                    <div class="arc41-lb-quote">“${esc(r.quote)}”</div>
                </div>
                <div class="arc41-lb-val">${esc(r.displayVal)}</div>
            </div>
        `).join("");

        m.innerHTML = `
            <div class="arc41-lb-dialog" style="--a-accent:${meta.accent};">
                <div class="arc41-lb-mhead">
                    <div class="arc41-lb-mtitle">🏆 BẢNG XẾP HẠNG // ${esc(meta.label)}</div>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#94a3b8;">${esc(data.sourceLabel)} · Hạng bạn: <strong style="color:#facc15;">#${data.playerRank}</strong></span>
                        <button type="button" class="arc41-hud-btn" id="btnCloseLbModal">✕ ĐÓNG (ESC)</button>
                    </div>
                </div>
                <div class="arc41-lb-mtabs">${tabsHtml}</div>
                <div class="arc41-lb-mbody">${rowsHtml}</div>
            </div>
        `;
        const bClose = document.getElementById("btnCloseLbModal");
        if (bClose) bClose.addEventListener("click", () => closeLeaderboardModal());
        m.querySelectorAll("[data-lbtab]").forEach((btn) => {
            btn.addEventListener("click", () => {
                lbModalMode = btn.dataset.lbtab;
                renderLeaderboardModalContent();
            });
        });
    }

    // =========================================================================
    // TRẠNG THÁI CHUNG V4.1b (HUB | VN | PLAY + CAMPAIGN CONTEXT + MODIFIERS)
    // =========================================================================
    let hostContainer = null;
    let activeMode = "voice";
    let hubPlayStyle = "campaign"; // "campaign" | "freeplay"
    let selectedChapterIdx = 0;    // 0..5
    let currentView = "hub";       // "hub" | "vn" | "play"
    let configDrawerOpen = false;
    let arcadePaused = false;

    let activeCampaignCtx = null;  // { chapter, useEasyAssist: boolean }

    // VN Player state
    let vnState = null;
    let vnTypeTimer = null;
    let vnAutoTimer = null;

    // 6 Mini-game configs & runtime states
    const VOICE_DIFF_PRESETS = {
        easy:   { label: "Dễ",    optCount: 4, timeLimit: 25, autoHint: true,  maxReplays: 99, livesMax: 0, helpBudget: 3 },
        normal: { label: "Chuẩn", optCount: 4, timeLimit: 18, autoHint: false, maxReplays: 3,  livesMax: 3, helpBudget: 2 },
        hard:   { label: "Khó",   optCount: 6, timeLimit: 12, autoHint: false, maxReplays: 2,  livesMax: 1, helpBudget: 1 },
    };
    const SIL_DIFF_PRESETS = {
        easy:   { label: "Dễ",    optCount: 4, timeLimit: 22, noHints: false, sameCat: false, livesMax: 0, helpBudget: 3 },
        normal: { label: "Chuẩn", optCount: 4, timeLimit: 16, noHints: true,  sameCat: true,  livesMax: 3, helpBudget: 2 },
        hard:   { label: "Khó",   optCount: 6, timeLimit: 11, noHints: true,  sameCat: true,  livesMax: 1, helpBudget: 1 },
    };

    const vCfg = {
        poolFilter: "baseline_owned",
        diffPreset: "normal",
        qCount: 10,
        livesMax: 3,
        optCount: 4,
        timeLimit: 18,
        maxReplays: 3,
        autoHint: false,
        helpBudget: 2,
        // V4.1d Modifiers
        modEndless: false,   // +50%
        modSpeed125: false,  // +30%
        modBlitz7s: false,   // +30%
        modBlindHint: false, // +25%
    };
    let vRun = null, vTimer = null;

    const sCfg = {
        poolFilter: "baseline_owned",
        diffPreset: "normal",
        qCount: 10,
        livesMax: 3,
        optCount: 4,
        timeLimit: 16,
        noHints: true,
        sameCat: true,
        helpBudget: 2,
        // V4.1d Modifiers
        modEndless: false,   // +50%
        modFlash3s: false,   // +40%
        modRotFlip: false,   // +20%
        modZoomCrop: false,  // +35%
    };
    let sRun = null, sTimer = null;

    const hCfg = {
        diff: "advanced",
        // V4.1b Modifiers
        modEndless: false,    // +50%
        modClock90: false,    // +30%
        modNoBrackets: false, // +40%
        modIntAssist: false,  // -20%
    };
    let hackState = null, hackTimer = null, hackRef = null, hackHelpUsed = false;

    const mCfg = {
        pool: "gfl2",
        sizeKey: "4x4",
        // V4.1b Modifiers
        modEndless: false,      // +50%
        modGhostShuffle: false, // +40%
        modThreeStrikes: false, // +35%
    };
    let memState = null, memTimer = null, memLock = false, memRef = null, memHelpUsed = false;

    const g2048Cfg = {
        // V4.1b Modifiers
        modLockedCrate: false, // +30%
        modBlitz120: false,    // +25%
        modFastSpawn: false,   // +15%
        modRadTile: false,     // +45%
    };
    let g2048 = null, g2048Timer = null, g2048Ref = null, g2048HelpUsed = false;

    const CAFE_DIFFS = {
        easy:   { label: "Ca Sáng (6 đơn · 60s)",      goal: 6,  timeSec: 60, minLen: 2, maxLen: 2, drainPerSec: 2.6, tier: "easy" },
        normal: { label: "Ca Chiều (10 đơn · 65s)",    goal: 10, timeSec: 65, minLen: 2, maxLen: 3, drainPerSec: 3.5, tier: "normal" },
        hard:   { label: "Giờ Cao Điểm VIP (14 đơn)",  goal: 14, timeSec: 70, minLen: 2, maxLen: 3, drainPerSec: 4.5, tier: "hard" },
    };
    const cafeCfg = {
        diff: "normal",
        // V4.1b Modifiers
        modEndless: false,         // +50%
        modVipStorm: false,        // +40%
        modInvisibleTicket: false, // +45%
        modFastDrain: false,       // +30%
    };
    let cafeState = null, cafeTimer = null, cafeClearTrayTimer = null, cafeRef = null, cafeHelpUsed = false;

    const CAFE_VIP_EGGS = [
        { id: "speaker:persica", name: "Persica",  badge: "VIP", order: ["coffee", "coffee", "coffee"], bonusTime: 5, bonusScore: 150, fastMsg: "Persica tỉnh táo tức thì! +5s & +150đ" },
        { id: "gfl2_makiatto",   name: "Makiatto", badge: "VIP", order: ["coffee", "cake"],             bonusTime: 2, bonusScore: 100, fastMsg: "Makiatto hài lòng! +100đ & +2s" },
        { id: "gfl2_sabrina",    name: "Sabrina",  badge: "VIP", order: ["cake", "dessert", "gift"],    bonusTime: 3, bonusScore: 120, fastMsg: "Sabrina mê tít tiệc ngọt! +120đ & +3s" },
        { id: "gfl2_papasha",    name: "Papasha",  badge: "VIP", order: ["dessert", "cake"],            bonusTime: 2, bonusScore: 100, fastMsg: "Papasha ôm ly kem cực vui! +100đ & +2s" },
    ];

    function getModifierScoreMult(modeKey) {
        if (activeCampaignCtx) return 1.0;
        let bonus = 0;
        if (modeKey === "voice") {
            if (vCfg.modEndless) bonus += 0.50;
            if (vCfg.modSpeed125) bonus += 0.30;
            if (vCfg.modBlitz7s) bonus += 0.30;
            if (vCfg.modBlindHint) bonus += 0.25;
        } else if (modeKey === "silhouette") {
            if (sCfg.modEndless) bonus += 0.50;
            if (sCfg.modFlash3s) bonus += 0.40;
            if (sCfg.modRotFlip) bonus += 0.20;
            if (sCfg.modZoomCrop) bonus += 0.35;
        } else if (modeKey === "hack") {
            if (hCfg.modEndless) bonus += 0.50;
            if (hCfg.modClock90) bonus += 0.30;
            if (hCfg.modNoBrackets) bonus += 0.40;
            if (hCfg.modIntAssist) bonus -= 0.20;
        } else if (modeKey === "memory") {
            if (mCfg.modEndless) bonus += 0.50;
            if (mCfg.modGhostShuffle) bonus += 0.40;
            if (mCfg.modThreeStrikes) bonus += 0.35;
        } else if (modeKey === "2048") {
            if (g2048Cfg.modLockedCrate) bonus += 0.30;
            if (g2048Cfg.modBlitz120) bonus += 0.25;
            if (g2048Cfg.modFastSpawn) bonus += 0.15;
            if (g2048Cfg.modRadTile) bonus += 0.45;
        } else if (modeKey === "cafe") {
            if (cafeCfg.modEndless) bonus += 0.50;
            if (cafeCfg.modVipStorm) bonus += 0.40;
            if (cafeCfg.modInvisibleTicket) bonus += 0.45;
            if (cafeCfg.modFastDrain) bonus += 0.30;
        }
        return Math.max(0.5, Math.round((1 + bonus) * 100) / 100);
    }

    // =========================================================================
    // V4.1d AUDITED POOLS (159 GACHA VOICES + 322 VALID SILHOUETTES + CAMPAIGN BASELINE)
    // =========================================================================
    const CAMPAIGN_BASELINE_DOLL_IDS = new Set([
        "gfl2_groza", "gfl2_makiatto", "doll_soppo", "gfl2_leva", "doll_lenna",
        "gfl2_mechty", "doll_balthilde", "gfl2_klukai", "gfl2_springfield",
        "gfl2_centaureissi", "gfl2_sabrina", "doll_nemesis", "doll_krolik",
        "doll_colphne", "gfl2_vepley", "doll_sharkry", "gfl2_andoris",
        "gfl1_m4a1", "gfl2_asteria", "doll_tololo", "doll_doro",
    ]);
    // 27 khẩu súng cốt truyện & tàu MBV Elmo đã kiểm định bóng cắt nét sạch
    const CAMPAIGN_BASELINE_WEAPON_IDS = new Set([
        126, // OTs-14 Groza
        77,  // Walther WA 2000 (Makiatto)
        280, // HK UMP (Leva / Lenna)
        58,  // HK G11 (Mechty)
        279, // HK416 (Klukai)
        78,  // Springfield M1903
        277, // HK G36 (Centaureissi)
        47,  // Franchi SPAS-12 (Sabrina)
        238, // KV Broadside (Vepley)
        286, // HK G36K (Andoris)
        282, // M4A1
        278, // RU556 (Asteria)
        127, // ZENIT / AK-12 (Koleda)
        227, // QBZ-191 (Qiongjiu)
        80,  // Mosin-Nagant M91/30
        169, // HK G28 (Belka)
        171, // CheyTac M200 (Cheyanne)
        27,  // KRISS Vector
        130, // Suomi KP-31
        109, // HK MP5 (Peri)
        123, // HK MP7 (Cheeta)
        28,  // FN P90 (Mityl)
        43,  // Atchisson AA-12 (Lind)
        1,   // HK Mark 23 (Basti)
        3,   // Desert Eagle (Eagletta)
        224, // Stechkin APS (Ksenia)
        318, // PKP Pecheneg (Peritya)
    ]);

    const VOICE_QUIZ_DOLLS = DOLL_ROSTER.filter((d) => {
        if (!d || !d.id) return false;
        return Boolean(getDollVoiceUrl(d, false));
    });
    const SILHOUETTE_VALID_WEAPONS = WEAPONS.filter((w) => {
        if (!w) return false;
        const key = String(w.id);
        if (Object.keys(SILHOUETTE_VALID_MAP).length > 0) {
            return Boolean(SILHOUETTE_VALID_MAP[key]);
        }
        return isLocalAsset(w.weapon_image_url) && !SILHOUETTE_EXCLUDED_IDS.has(Number(w.id));
    });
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
    // MINI-VN PLAYER V4.1b: BLUE ARCHIVE EMOTE BUBBLES + PARALLEL FADE VOICE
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
        if (!scene) return "";
        const dk = scene.doll_key;
        if (dk === "mayling" || dk === "doll_mayling") {
            const mFiles = (VN_AUDIO_MANIFEST.mayling && VN_AUDIO_MANIFEST.mayling.files) || [];
            if (mFiles.length) return mFiles[0];
            return ""; // Will trigger Blue Archive high-pitch chatter synth!
        }
        if (!scene.voice) return "";
        if (dk && CAMPAIGN_DOLL_MAP[dk]) {
            const cm = CAMPAIGN_DOLL_MAP[dk];
            const d = DOLL_BY_ID[cm.dollId];
            if (d) {
                const gv = getDollVoiceUrl(d, true);
                if (gv) return gv;
            }
            if (cm.voice) return cm.voice;
        }
        if (dk && DOLL_BY_ID[dk]) return getDollVoiceUrl(DOLL_BY_ID[dk], true);
        return "";
    }

    function getEmoteMeta(motion, spriteName = "") {
        if (motion === "shake") return { cls: "em-shake", icon: /shock|panic/i.test(spriteName) ? "❗" : "💢" };
        if (motion === "sweat") return { cls: "em-sweat", icon: "💧" };
        if (motion === "bounce") return { cls: "em-bounce", icon: /smile|grin/i.test(spriteName) ? "🎵" : "✨" };
        if (motion === "flash") return { cls: "em-flash", icon: "💡" };
        return null;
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
            kind, // "intro" | "outro_win" | "outro_lose" | "epilogue" | "replay"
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
        stopArcadeVoice();
        if (idx >= vnState.scenes.length) {
            onVnSequenceComplete();
            return;
        }
        vnState.idx = idx;
        const sc = vnState.scenes[idx];
        if (sc.bg && VN_BG_MAP[sc.bg]) vnState.bg = sc.bg;

        if (sc.type === "dialogue") {
            const pos = sc.pos === "left" || sc.pos === "right" ? sc.pos : "center";
            const src = resolveVnSprite(sc);
            const emote = getEmoteMeta(sc.motion, sc.sprite || "");
            const actorObj = { src, speaker: sc.speaker || "", motion: sc.motion || "none", emote, key: `${idx}_${sc.sprite}` };
            if (pos === "center") {
                vnState.actors.left = null;
                vnState.actors.right = null;
                vnState.actors.center = actorObj;
            } else {
                vnState.actors.center = null;
                vnState.actors[pos] = actorObj;
            }
            vnState.activeSlot = pos;

            // Blue Archive Emote SFX + Parallel Fade Voice (~2.0s) / Mayling BA Chatter
            if (isSfxEnabled()) {
                if (emote) playVnEmoteSfx(sc.motion);
                const dk = sc.doll_key || "";
                if (dk === "mayling" || dk === "doll_mayling") {
                    const mUrl = resolveVnVoice(sc);
                    if (mUrl) playFadeVoice(mUrl, 2000, 1.0);
                    else playMaylingChatterSynth(sc.sprite === "mayling_panic" || sc.motion === "shake");
                } else if (sc.voice) {
                    const vUrl = resolveVnVoice(sc);
                    if (vUrl) playFadeVoice(vUrl, 2000, 1.0);
                }
            }
        } else {
            vnState.activeSlot = null;
        }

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
            clearVnTimers();
            vnState.isTyping = false;
            vnState.typedLen = fullText.length;
            const txtEl = document.getElementById("arcVnTextEl");
            if (txtEl) txtEl.textContent = fullText;
            const cue = document.getElementById("arcVnNextCue");
            if (cue) cue.style.visibility = "visible";
            return;
        }
        stopArcadeVoice();
        applyVnBeat(vnState.idx + 1);
    }

    function onVnSequenceComplete() {
        if (!vnState) return;
        clearVnTimers();
        stopArcadeVoice();
        const st = vnState;
        if (st.kind === "replay") {
            returnToHub();
            return;
        }
        if (st.kind === "intro" && st.chapter) {
            launchCampaignStageGame(st.chapter, st.useEasyAssist);
            return;
        }
        if (st.kind === "outro_win" && st.chapter && st.chapter.id === "ch06") {
            const camp = getCampaignData();
            if (camp && Array.isArray(camp.epilogue_scenes) && camp.epilogue_scenes.length) {
                campaignState.epilogueSeen = true;
                campaignState.crownUnlocked = isCampaignCompleted(campaignState);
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
            const emHtml = isSpeak && act.emote
                ? `<div class="arc41-vn-emote ${act.emote.cls}" aria-hidden="true">${act.emote.icon}</div>`
                : "";
            return `<div class="arc41-vn-actor pos-${slot} ${isSpeak ? "speaking" : "dimmed"} ${motCls}">
                ${emHtml}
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
                endOverlay = `<div class="arc41-vn-end-panel">
                    <div class="arc41-vn-end-card">
                        <div class="arc41-hud-badge">${esc(ch.code)} · HOÀN THÀNH ${rankInfo ? `HẠNG ${rankInfo.rank}` : ""}</div>
                        <div class="arc41-vn-end-title">${esc(ch.title)}</div>
                        <div style="font-family:var(--a-body);font-size:13.5px;color:#cbd5e1;line-height:1.5;">
                            ${nextCh
                                ? `Khoang <strong>${esc(ch.location)}</strong> đã ổn định! Mở khóa lối sang <strong>${esc(nextCh.code)}</strong>.`
                                : `Toàn bộ Chiến Dịch 6 Chương đã hoàn tất — Tab <strong>⚡ TỰ DO</strong> &amp; toàn bộ <strong>⚙️ MODIFIER</strong> đã mở khóa!`}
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
                            Cả 6 khoang tàu MBV Elmo đã sáng đèn trở lại! Tab <strong>⚡ TỰ DO</strong> &amp; toàn bộ <strong>⚙️ MODIFIER</strong> đã mở khóa hoàn toàn.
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
            <div class="arc41-vn open" id="arcVnModal">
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

        const stageEl = document.getElementById("arcVnModal");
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
        const bNext = document.getElementById("btnVnNextChapter");
        if (bNext && vnState.chapter) bNext.addEventListener("click", () => {
            selectedChapterIdx = Math.min(5, vnState.chapter.chapter_num);
            startSelectedCampaignChapter(false);
        });
        const bRetry = document.getElementById("btnVnRetryNormal");
        if (bRetry && vnState.chapter) bRetry.addEventListener("click", () => launchCampaignStageGame(vnState.chapter, false));
        const bRetry404 = document.getElementById("btnVnRetry404");
        if (bRetry404 && vnState.chapter) bRetry404.addEventListener("click", () => launchCampaignStageGame(vnState.chapter, true));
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
            const all6Done = isCampaignCompleted(campaignState);
            campaignState.crownUnlocked = all6Done;
            saveCampaignState(campaignState);
            const clearedCount = getCampaignClearedCount(campaignState);
            recordAch("arcade_campaign_clear", { clearedCount, crownUnlocked: all6Done });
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
    // SẢNH TACTICAL ARCADE V4.1b (KHÔNG CHE MẶT + POSTER CHIẾN DỊCH + KHÓA TỰ DO)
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
            btnCi.innerHTML = `⚡ <span>Cut-In Hỗ Trợ: <strong>${arcadeCutInEnabled ? "BẬT" : "TẮT"}</strong></span>`;
        }
        if (crownEl) {
            const realCrown = isCampaignCompleted(campaignState);
            crownEl.innerHTML = realCrown
                ? `<span class="arc41-crown-badge" title="Đã hoàn tất đủ 6/6 Chương Chiến Dịch MBV Elmo">👑 VƯƠNG MIỆN CHIẾN DỊCH</span>`
                : "";
        }
        if (dailyEl) {
            dailyState = loadDailyState();
            dailyEl.innerHTML = `${ico("hud_trophy")} Thưởng ngày: ${dailyState.claims}/${DAILY_MAX_CLAIMS}`;
        }
        const maylingBtn = document.getElementById("arcMaylingAchBtn");
        if (maylingBtn) {
            const mp = (window.__elmoAch && typeof window.__elmoAch.getMaylingProgress === "function")
                ? window.__elmoAch.getMaylingProgress()
                : { unlocked: 0, claimed: 0, total: 7 };
            maylingBtn.innerHTML = `🔧 <span>Mayling Thành Tựu: <strong>${mp.unlocked}/${mp.total}</strong></span>`;
            maylingBtn.title = `Xem 7 Thành Tựu Trạm Elmo thưởng Kỹ Sư Mayling Shen (V0 ➔ V6 MAX) — Đã mở ${mp.unlocked}/${mp.total}`;
        }
    }
    window.__elmoSyncMaylingArcadePill = syncCtrlBarUi;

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
            `5/6/8/10 CHỮ`,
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
        const modOpen = isModifierUnlocked();
        const mult = getModifierScoreMult(activeMode);
        const multPct = Math.round((mult - 1) * 100);
        const multSign = multPct >= 0 ? `+${multPct}%` : `${multPct}%`;
        const ownedCnt = (typeof window.__elmoGetOwnedDollIds === "function" ? window.__elmoGetOwnedDollIds() : []).length;
        let bodyHtml = "";

        if (activeMode === "voice") {
            const vpBase = getFilteredVoicePool("baseline_owned", true).length;
            const vpOwned = getFilteredVoicePool("owned", true).length;
            const vpGfl2 = getFilteredVoicePool("gfl2", true).length;
            const vpGfl1 = getFilteredVoicePool("gfl1", true).length;
            const vpAll = VOICE_QUIZ_DOLLS.length;
            const activePoolCnt = getFilteredVoicePool(vCfg.poolFilter).length;
            if (vCfg.poolFilter === "owned" && vpOwned < 6) vCfg.poolFilter = "baseline_owned";
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Bộ lọc bể giọng Gacha (Đang chọn: ${activePoolCnt} / ${vpAll} T-Doll)</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${vCfg.poolFilter === "baseline_owned" ? "active" : ""}" data-cfg="vpool" data-val="baseline_owned">Tàu Elmo + Đã Quay (${vpBase})</button>
                        <button type="button" class="arc41-chip ${vCfg.poolFilter === "owned" ? "active" : ""}" data-cfg="vpool" data-val="owned" ${vpOwned < 6 ? 'disabled title="Cần quay ≥ 6 T-Doll có giọng trong Gacha"' : ""}>Chỉ Đã Quay (${vpOwned}${vpOwned < 6 ? " · Cần quay ≥ 6 món" : ""})</button>
                        <button type="button" class="arc41-chip ${vCfg.poolFilter === "gfl2" ? "active" : ""}" data-cfg="vpool" data-val="gfl2">GFL2 (${vpGfl2})</button>
                        <button type="button" class="arc41-chip ${vCfg.poolFilter === "gfl1" ? "active" : ""}" data-cfg="vpool" data-val="gfl1">GFL1 (${vpGfl1})</button>
                        <button type="button" class="arc41-chip ${vCfg.poolFilter === "all165" ? "active" : ""}" data-cfg="vpool" data-val="all165">Toàn Bộ Kho (${vpAll} · ×1.25đ)</button>
                    </div>
                </div>
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Bậc Độ Khó Tự Do</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${vCfg.diffPreset === "easy" ? "active" : ""}" data-cfg="vdiff" data-val="easy">Dễ (4đá · 25s · Gợi ý sẵn)</button>
                        <button type="button" class="arc41-chip ${vCfg.diffPreset === "normal" ? "active" : ""}" data-cfg="vdiff" data-val="normal">Chuẩn (4đá · 18s · 3 mạng)</button>
                        <button type="button" class="arc41-chip ${vCfg.diffPreset === "hard" ? "active" : ""}" data-cfg="vdiff" data-val="hard">Khó (6đá · 12s · 1 mạng)</button>
                    </div>
                </div>
                ${modOpen ? `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">⚙️ Modifier Sáng Tạo &amp; Hệ Số Điểm</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip mod-endless ${vCfg.modEndless ? "active" : ""}" data-cfg="vmod" data-val="modEndless">♾️ Vô Tận (Sai Là Dừng) [+50%]</button>
                        <button type="button" class="arc41-chip ${vCfg.modSpeed125 ? "active" : ""}" data-cfg="vmod" data-val="modSpeed125">⚡ Biến Tấu Tốc Độ 1.25× [+30%]</button>
                        <button type="button" class="arc41-chip ${vCfg.modBlitz7s ? "active" : ""}" data-cfg="vmod" data-val="modBlitz7s">⏱️ Siêu Tốc 7s [+30%]</button>
                        <button type="button" class="arc41-chip ${vCfg.modBlindHint ? "active" : ""}" data-cfg="vmod" data-val="modBlindHint">🙈 Mù Gợi Ý [+25%]</button>
                    </div>
                    ${!vCfg.modEndless ? `<div class="arc41-chip-row">${[5, 10, 15, 20].map((n) => `<button type="button" class="arc41-chip ${vCfg.qCount === n ? "active" : ""}" data-cfg="vq" data-val="${n}">${n} câu</button>`).join("")}</div>` : ""}
                </div>` : ""}
            `;
        } else if (activeMode === "silhouette") {
            const spBase = getFilteredSilWeapons("baseline_owned", true).length;
            const spOwned = getFilteredSilWeapons("owned", true).length;
            const spGfl2 = getFilteredSilWeapons("gfl2", true).length;
            const spGfl1 = getFilteredSilWeapons("gfl1", true).length;
            const spAll = SILHOUETTE_VALID_WEAPONS.length;
            const activeSilCnt = getFilteredSilWeapons(sCfg.poolFilter).length;
            if (sCfg.poolFilter === "owned" && spOwned < 6) sCfg.poolFilter = "baseline_owned";
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Bộ lọc Kho Khí Tài (Đang chọn: ${activeSilCnt} / ${spAll} bóng sạch)</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${sCfg.poolFilter === "baseline_owned" ? "active" : ""}" data-cfg="spool" data-val="baseline_owned">Tàu Elmo + Đã Quay (${spBase})</button>
                        <button type="button" class="arc41-chip ${sCfg.poolFilter === "owned" ? "active" : ""}" data-cfg="spool" data-val="owned" ${spOwned < 6 ? 'disabled title="Cần quay ≥ 6 vũ khí có bóng hợp lệ trong Gacha"' : ""}>Chỉ Đã Quay (${spOwned}${spOwned < 6 ? " · Cần quay ≥ 6 món" : ""})</button>
                        <button type="button" class="arc41-chip ${sCfg.poolFilter === "gfl2" ? "active" : ""}" data-cfg="spool" data-val="gfl2">GFL2 (${spGfl2})</button>
                        <button type="button" class="arc41-chip ${sCfg.poolFilter === "gfl1" ? "active" : ""}" data-cfg="spool" data-val="gfl1">GFL1 (${spGfl1})</button>
                        <button type="button" class="arc41-chip ${sCfg.poolFilter === "all" ? "active" : ""}" data-cfg="spool" data-val="all">Toàn Bộ Kho (${spAll} · ×1.25đ)</button>
                    </div>
                    <div class="arc41-chip-row">
                        ${[
                            ["fallout", "Fallout"], ["ar", "AR"], ["smg", "SMG"],
                            ["sniper", "Sniper"], ["shotgun", "Shotgun"], ["pistol", "Pistol"],
                        ].map(([k, l]) => `<button type="button" class="arc41-chip ${sCfg.poolFilter === k ? "active" : ""}" data-cfg="spool" data-val="${k}">${l}</button>`).join("")}
                    </div>
                </div>
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">Bậc Độ Khó Tự Do</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${sCfg.diffPreset === "easy" ? "active" : ""}" data-cfg="sdiff" data-val="easy">Dễ (4đá · 22s · Gợi ý)</button>
                        <button type="button" class="arc41-chip ${sCfg.diffPreset === "normal" ? "active" : ""}" data-cfg="sdiff" data-val="normal">Chuẩn (4đá · 16s · Cùng loại)</button>
                        <button type="button" class="arc41-chip ${sCfg.diffPreset === "hard" ? "active" : ""}" data-cfg="sdiff" data-val="hard">Khó (6đá · 11s · 1 mạng)</button>
                    </div>
                </div>
                ${modOpen ? `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">⚙️ Modifier Sáng Tạo &amp; Hệ Số Điểm</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip mod-endless ${sCfg.modEndless ? "active" : ""}" data-cfg="smod" data-val="modEndless">♾️ Vô Tận (Sai Là Dừng) [+50%]</button>
                        <button type="button" class="arc41-chip ${sCfg.modFlash3s ? "active" : ""}" data-cfg="smod" data-val="modFlash3s">⚡ Chớp Đèn 3 Giây [+40%]</button>
                        <button type="button" class="arc41-chip ${sCfg.modRotFlip ? "active" : ""}" data-cfg="smod" data-val="modRotFlip">🔄 Xoay &amp; Lật Gương [+20%]</button>
                        <button type="button" class="arc41-chip ${sCfg.modZoomCrop ? "active" : ""}" data-cfg="smod" data-val="modZoomCrop">🔍 Phóng Cận 1 Góc [+35%]</button>
                    </div>
                    ${!sCfg.modEndless ? `<div class="arc41-chip-row">${[5, 10, 15, 20].map((n) => `<button type="button" class="arc41-chip ${sCfg.qCount === n ? "active" : ""}" data-cfg="sq" data-val="${n}">${n} câu</button>`).join("")}</div>` : ""}
                </div>` : ""}
            `;
        } else if (activeMode === "hack") {
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">4 Bậc Terminal RobCo Chuẩn Fallout 4</span>
                    <div class="arc41-chip-row">
                        ${[
                            ["novice", "Novice (5 chữ)"], ["advanced", "Advanced (6 chữ)"],
                            ["expert", "Expert (8 chữ)"], ["master", "Master (10 chữ)"],
                        ].map(([k, l]) => `<button type="button" class="arc41-chip ${hCfg.diff === k ? "active" : ""}" data-cfg="hdiff" data-val="${k}">${l}</button>`).join("")}
                    </div>
                </div>
                ${modOpen ? `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">⚙️ Modifier RobCo &amp; Hệ Số Điểm</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip mod-endless ${hCfg.modEndless ? "active" : ""}" data-cfg="hmod" data-val="modEndless">♾️ Bẻ Khóa Liên Hoàn [+50%]</button>
                        <button type="button" class="arc41-chip ${hCfg.modClock90 ? "active" : ""}" data-cfg="hmod" data-val="modClock90">⏱️ Đếm Ngược 90s [+30%]</button>
                        <button type="button" class="arc41-chip ${hCfg.modNoBrackets ? "active" : ""}" data-cfg="hmod" data-val="modNoBrackets">🚫 Cấm Ngoặc Rác [+40%]</button>
                        <button type="button" class="arc41-chip ${hCfg.modIntAssist ? "active" : ""}" data-cfg="hmod" data-val="modIntAssist">💡 INT Assist [-20%]</button>
                    </div>
                </div>` : ""}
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
                        <button type="button" class="arc41-chip ${mCfg.sizeKey === "4x6" ? "active" : ""}" data-cfg="msize" data-val="4x6">Khó 4×6 (12 cặp)</button>
                    </div>
                </div>
                ${modOpen ? `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">⚙️ Modifier Lật Thẻ &amp; Hệ Số Điểm</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip mod-endless ${mCfg.modEndless ? "active" : ""}" data-cfg="mmod" data-val="modEndless">♾️ Leo Tầng Vô Tận [+50%]</button>
                        <button type="button" class="arc41-chip ${mCfg.modGhostShuffle ? "active" : ""}" data-cfg="mmod" data-val="modGhostShuffle">🔀 Xáo Trộn Bóng Ma [+40%]</button>
                        <button type="button" class="arc41-chip ${mCfg.modThreeStrikes ? "active" : ""}" data-cfg="mmod" data-val="modThreeStrikes">💀 3 Mạng (3 Strikes) [+35%]</button>
                    </div>
                </div>` : ""}
            `;
        } else if (activeMode === "2048") {
            bodyHtml = `
                ${modOpen ? `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">⚙️ Modifier Elmo 2048 &amp; Hệ Số Điểm</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${g2048Cfg.modLockedCrate ? "active" : ""}" data-cfg="g2048mod" data-val="modLockedCrate">📦 Kho Kẹt (Hòm Đạn) [+30%]</button>
                        <button type="button" class="arc41-chip ${g2048Cfg.modBlitz120 ? "active" : ""}" data-cfg="g2048mod" data-val="modBlitz120">⏱️ Blitz 120s [+25%]</button>
                        <button type="button" class="arc41-chip ${g2048Cfg.modFastSpawn ? "active" : ""}" data-cfg="g2048mod" data-val="modFastSpawn">⚡ Siêu Tốc (Rơi 4 &amp; 8) [+15%]</button>
                        <button type="button" class="arc41-chip ${g2048Cfg.modRadTile ? "active" : ""}" data-cfg="g2048mod" data-val="modRadTile">☢️ Ô Phóng Xạ Hẹn Giờ 8 Nước [+45%]</button>
                    </div>
                </div>` : ""}
            `;
        } else {
            bodyHtml = `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">3 Ca Trực Café Zucchero</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip ${cafeCfg.diff === "easy" ? "active" : ""}" data-cfg="cafed" data-val="easy">Ca Sáng (6 đơn · 60s)</button>
                        <button type="button" class="arc41-chip ${cafeCfg.diff === "normal" ? "active" : ""}" data-cfg="cafed" data-val="normal">Ca Chiều (10 đơn · 65s)</button>
                        <button type="button" class="arc41-chip ${cafeCfg.diff === "hard" ? "active" : ""}" data-cfg="cafed" data-val="hard">Giờ Cao Điểm (14 đơn)</button>
                    </div>
                </div>
                ${modOpen ? `
                <div class="arc41-cfg-group">
                    <span class="arc41-cfg-lbl">⚙️ Modifier Quán Café &amp; Hệ Số Điểm</span>
                    <div class="arc41-chip-row">
                        <button type="button" class="arc41-chip mod-endless ${cafeCfg.modEndless ? "active" : ""}" data-cfg="cafemod" data-val="modEndless">♾️ Ca Trực Vô Tận [+50%]</button>
                        <button type="button" class="arc41-chip ${cafeCfg.modVipStorm ? "active" : ""}" data-cfg="cafemod" data-val="modVipStorm">👑 Bão Khách VIP 100% [+40%]</button>
                        <button type="button" class="arc41-chip ${cafeCfg.modInvisibleTicket ? "active" : ""}" data-cfg="cafemod" data-val="modInvisibleTicket">🤫 Phiếu Order Tàng Hình (3s) [+45%]</button>
                        <button type="button" class="arc41-chip ${cafeCfg.modFastDrain ? "active" : ""}" data-cfg="cafemod" data-val="modFastDrain">🔥 Kiên Nhẫn Tụt ×1.4 [+30%]</button>
                    </div>
                </div>` : ""}
            `;
        }

        return `
            <div class="arc41-drawer-backdrop ${configDrawerOpen ? "open" : ""}" id="arcDrawerBackdrop">
                <div class="arc41-drawer">
                    <div class="arc41-drawer-head">
                        <div class="arc41-drawer-title">⚙️ BỘ LỌC &amp; MODIFIER // ${esc(meta.label)}</div>
                        <button type="button" class="arc41-hud-btn" id="btnCloseDrawer">✕ ĐÓNG</button>
                    </div>
                    <div class="arc41-mult-banner">
                        <span>TỔNG HỆ SỐ ĐIỂM MODIFIER:</span>
                        <strong>×${mult.toFixed(2)} (${multSign})</strong>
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
        const freeUnlocked = isFreeplayUnlocked();
        if (!freeUnlocked && hubPlayStyle === "freeplay") {
            hubPlayStyle = "campaign";
            configDrawerOpen = false;
        }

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
        const clearedCount = getCampaignClearedCount(campaignState);
        const all6Done = isCampaignCompleted(campaignState);

        // CỘT TRÁI — CHẾ ĐỘ CHIẾN DỊCH: Dải CH.01->CH.06 + THẺ POSTER ẢNH NỀN
        let leftMainContentHtml = "";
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
            const clearedInfo = selCh ? campaignState.cleared[selCh.id] : null;
            const can404 = Boolean(selCh && failsHere >= 2 && selCh.stage_config && selCh.stage_config.easy_assist);
            const leads = (selCh && Array.isArray(selCh.lead_characters)) ? selCh.lead_characters : [];
            const twist = (selCh && selCh.stage_config && selCh.stage_config.twist_label) || meta.desc;

            leftMainContentHtml = `
                <div class="arc41-ch-strip">${chNodes || `<span style="font-family:var(--a-mono);font-size:12px;color:#94a3b8;">Đang nạp 6 Chương Chiến Dịch...</span>`}</div>
                ${selCh ? `
                <div class="arc41-ch-poster">
                    <img class="arc41-ch-poster-bg" src="${esc(selBgUrl)}" alt="" decoding="async">
                    <div class="arc41-ch-poster-scrim"></div>
                    <div class="arc41-ch-poster-top">
                        <span class="arc41-poster-pill">📍 ${esc(selCh.location)} · ${esc(meta.num)} ${esc(meta.label)}</span>
                        ${clearedInfo ? `<span class="arc41-poster-rank">HẠNG ${esc(clearedInfo.rank)}</span>` : `<span class="arc41-poster-pill" style="border-color:var(--a-accent);color:#fde047;">${esc(selCh.code)}</span>`}
                    </div>
                    <div class="arc41-ch-poster-bot">
                        <div class="arc41-ch-story-title">${esc(selCh.code)}: ${esc(selCh.title)}</div>
                        <div class="arc41-ch-story-sub">⚡ ${esc(twist)}</div>
                        ${leads.length ? `<div class="arc41-poster-leads">${leads.map((nm) => `<span class="arc41-lead-chip">★ ${esc(nm)}</span>`).join("")}</div>` : ""}
                        <div class="arc41-poster-btns">
                            ${clearedInfo ? `<button type="button" class="arc41-hud-btn" id="btnHubReplayVn" style="border-color:#f8fafc;color:#fff;">📖 Xem lại VN</button>` : ""}
                            ${can404 ? `<button type="button" class="arc41-hud-btn" id="btnHubStart404" style="border-color:#38bdf8;color:#7dd3fc;">🛡️ 404 Hỗ Trợ</button>` : ""}
                            ${all6Done ? `<button type="button" class="arc41-hud-btn" id="btnHubReplayEpilogue" style="border-color:#facc15;color:#fde047;">👑 Xem Lại Hồi Kết</button>` : ""}
                        </div>
                    </div>
                </div>` : ""}
            `;
        } else {
            // CHẾ ĐỘ TỰ DO: Danh sách 6 mini-game
            const gameBtnsHtml = MODE_ORDER.map((mk) => {
                const m = MODE_META[mk];
                const isAct = mk === activeMode;
                return `<button type="button" class="arc41-game-btn ${isAct ? "active" : ""}" data-hub-mode="${mk}" style="--item-accent:${m.accent};">
                    <span class="arc41-game-left">
                        <span class="arc41-game-num">${m.num}</span>
                        <span class="arc41-game-title">${esc(m.label)}</span>
                    </span>
                    <span class="arc41-game-tag">// ${esc(m.tag)}</span>
                </button>`;
            }).join("");
            leftMainContentHtml = `<nav class="arc41-game-list" aria-label="6 Mini-Game Elmo Tactical Arcade">${gameBtnsHtml}</nav>`;
        }

        // V4.1d: Khi CHƯA xong 6/6 và TGM đang TẮT -> ẨN HOÀN TOÀN Tab TỰ DO (không để dòng khóa "lạy ông tôi ở bụi này"!)
        const playmodeBarHtml = freeUnlocked
            ? `<div class="arc41-playmode-bar" role="tablist">
                   <button type="button" class="arc41-pm-btn ${hubPlayStyle === "campaign" ? "active" : ""}" data-pm="campaign">📖 CHIẾN DỊCH (${clearedCount}/6)</button>
                   <button type="button" class="arc41-pm-btn ${hubPlayStyle === "freeplay" ? "active" : ""}" data-pm="freeplay">⚡ TỰ DO</button>
               </div>`
            : `<div class="arc41-campaign-only-bar">
                   <span>📖 CHIẾN DỊCH 404</span>
                   <span class="arc41-camp-prog">TIẾN ĐỘ: ${clearedCount}/6 CHƯƠNG</span>
               </div>`;

        // V4.1d MẢNG PHẢI:
        // - Tab CHIẾN DỊCH (cả trước lẫn sau khi phá đảo): ẨN SẠCH BEST/STREAK/BXH -> Thẻ Điều Phối Chương (Mission Briefing)
        // - Tab TỰ DO: Sân Khấu Quán Quân Top #1 (T-Doll full_image_url hoặc commander_full.webp) + BEST/STREAK của #1 + Thoại Đỉnh Vinh Quang
        let rightStageHtml = "";
        if (hubPlayStyle === "campaign") {
            const chKey = (selCh && selCh.id) || meta.chapterId || "ch01";
            const brief = CAMPAIGN_BRIEFINGS[chKey] || CAMPAIGN_BRIEFINGS.ch01;
            const clrInfo = selCh ? campaignState.cleared[selCh.id] : null;
            const statusText = clrInfo ? `✓ HẠNG ${clrInfo.rank}` : (selCh ? selCh.code.replace(" FINALE", "") : "CH.01");
            rightStageHtml = `
                <img class="arc41-hub-doll-art" src="${esc(brief.full)}" alt="${esc(brief.name)}" decoding="async">
                <div class="arc41-hub-bottom-dock is-briefing">
                    <div class="arc41-brief-head">
                        <span class="arc41-brief-host">★ ${esc(brief.name)}</span>
                        <span class="arc41-brief-status ${clrInfo ? "cleared" : ""}">${esc(statusText)}</span>
                    </div>
                    <div class="arc41-hub-taunt-line">“${esc(brief.quote)}”</div>
                </div>
            `;
        } else {
            const lbData = computeLeaderboardData(activeMode, false);
            const champ = (lbData.rows && lbData.rows[0]) || null;
            const isCmdChamp = Boolean(champ && champ.isPlayer);
            const cmdCleanName = getCommanderNameSafe();
            const champDisplayName = isCmdChamp ? cmdCleanName : (champ ? champ.name : "Groza");
            const champArtUrl = isCmdChamp
                ? COMMANDER_FULL_URL
                : (champ ? getDollFullImage(champ.id) : meta.leadFull);
            const champBadgeTxt = isCmdChamp
                ? `👑 TOP #1 · ${cmdCleanName.toUpperCase()}`
                : `👑 QUÁN QUÂN #1 · ${champDisplayName.toUpperCase()}`;
            const champTaunt = getChampionTaunt(isCmdChamp ? "__commander__" : (champ ? champ.id : meta.leadDollId));
            const champBest = (champ && champ.bestLabel) || "BEST 0";
            const champSub = (champ && champ.subLabel) || "STREAK ×0";
            const rankBadgeHtml = isCmdChamp
                ? `<span class="arc41-my-rank-pill cmd">★ ĐƯƠNG KIM VÔ ĐỊCH</span>`
                : `<span class="arc41-my-rank-pill">Hạng bạn: #${lbData.playerRank}</span>`;

            rightStageHtml = `
                <img class="arc41-hub-doll-art ${isCmdChamp ? "is-commander" : ""}" src="${esc(champArtUrl)}" alt="${esc(champDisplayName)}" decoding="async">
                <div class="arc41-hub-bottom-dock is-champion ${isCmdChamp ? "is-commander-champ" : ""}">
                    <div class="arc41-champ-head">
                        <span class="arc41-champ-pill ${isCmdChamp ? "cmd" : ""}" id="btnChampBadge" title="Mở Bảng Xếp Hạng">${esc(champBadgeTxt)}</span>
                        ${rankBadgeHtml}
                    </div>
                    <div class="arc41-hub-taunt-line" title="${esc(champTaunt)}">“${esc(champTaunt)}”</div>
                    <div class="arc41-hub-dock-row">
                        <div class="arc41-hub-stat-tags">
                            <span class="arc41-stag" id="btnDockBest" title="Thành tích Quán Quân #1 · Bấm xem BXH">${esc(champBest)}</span>
                            <span class="arc41-stag acc" id="btnDockSub" title="Thành tích Quán Quân #1 · Bấm xem BXH">${esc(champSub)}</span>
                        </div>
                        <button type="button" class="arc41-lb-trigger" id="btnOpenLbModal">🏆 BẢNG XẾP HẠNG</button>
                    </div>
                </div>
            `;
        }

        const modMultNow = getModifierScoreMult(activeMode);
        const modBtnHtml = hubPlayStyle === "freeplay"
            ? `<button type="button" class="arc41-cta-sec ${configDrawerOpen ? "open" : ""}" id="btnHubConfig">
                <span>⚙️ MODIFIER${modMultNow !== 1 ? ` (×${modMultNow.toFixed(2)})` : ""}</span>
               </button>`
            : "";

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

                    ${playmodeBarHtml}

                    ${leftMainContentHtml}

                    <div class="arc41-hub-actions">
                        <button type="button" class="arc41-cta-main" id="btnHubStartGame">
                            <span>${hubPlayStyle === "campaign" ? "▶ BẮT ĐẦU CHƯƠNG" : "▶ VÀO TRẬN TỰ DO"}</span>
                        </button>
                        ${modBtnHtml}
                    </div>
                </div>

                <div class="arc41-hub-right">
                    ${rightStageHtml}
                </div>

                ${hubPlayStyle === "freeplay" ? renderConfigDrawerHtml() : ""}
            </div>
        `;

        // Bind Hub interactions
        body.querySelectorAll("[data-pm]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const want = btn.dataset.pm === "freeplay" ? "freeplay" : "campaign";
                if (want === "freeplay" && !isFreeplayUnlocked()) {
                    notify("🔒 Hoàn thành Chiến Dịch 6 Chương để mở Tab TỰ DO & ⚙️ MODIFIER (hoặc bật TGM để mở sớm)!");
                    return;
                }
                hubPlayStyle = want;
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
                activeMode = mk;
                renderTacticalHub();
                syncArcadeBgmPlayback();
            });
        });

        const btnStart = document.getElementById("btnHubStartGame");
        if (btnStart) btnStart.addEventListener("click", () => {
            unlockArcadeBgmOnGesture();
            if (hubPlayStyle === "campaign") startSelectedCampaignChapter(false);
            else launchFreeplayGame(activeMode);
        });
        const btnReplayVn = document.getElementById("btnHubReplayVn");
        if (btnReplayVn && selCh) btnReplayVn.addEventListener("click", () => {
            unlockArcadeBgmOnGesture();
            const combinedScenes = (selCh.intro_scenes || []).concat(selCh.outro_win || []);
            startVnSequence({
                title: `📖 XEM LẠI // ${selCh.code} · ${selCh.title}`,
                accent: meta.accent,
                bgDefault: selCh.bg || meta.bgKey,
                scenes: combinedScenes,
                kind: "replay",
                chapter: selCh,
            });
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

        const openLb = () => openLeaderboardModal(activeMode);
        const btnLb = document.getElementById("btnOpenLbModal");
        if (btnLb) btnLb.addEventListener("click", openLb);
        const btnChampB = document.getElementById("btnChampBadge");
        if (btnChampB) btnChampB.addEventListener("click", openLb);
        const btnDB = document.getElementById("btnDockBest");
        if (btnDB) btnDB.addEventListener("click", openLb);
        const btnDS = document.getElementById("btnDockSub");
        if (btnDS) btnDS.addEventListener("click", openLb);

        const btnCfg = document.getElementById("btnHubConfig");
        if (btnCfg) btnCfg.addEventListener("click", () => {
            if (!isModifierUnlocked()) {
                notify("🔒 Hoàn thành Chiến Dịch 6 Chương để mở ⚙️ MODIFIER (hoặc bật TGM)!");
                return;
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

        // Bind Filter & Modifier chips
        body.querySelectorAll("[data-cfg]").forEach((chip) => {
            chip.addEventListener("click", () => {
                const k = chip.dataset.cfg, val = chip.dataset.val;
                if (k === "vpool") vCfg.poolFilter = val;
                else if (k === "vdiff" && VOICE_DIFF_PRESETS[val]) {
                    vCfg.diffPreset = val;
                    Object.assign(vCfg, VOICE_DIFF_PRESETS[val]);
                } else if (k === "vq") vCfg.qCount = Number(val);
                else if (k === "vmod") vCfg[val] = !vCfg[val];
                else if (k === "spool") sCfg.poolFilter = val;
                else if (k === "sdiff" && SIL_DIFF_PRESETS[val]) {
                    sCfg.diffPreset = val;
                    Object.assign(sCfg, SIL_DIFF_PRESETS[val]);
                } else if (k === "sq") sCfg.qCount = Number(val);
                else if (k === "smod") sCfg[val] = !sCfg[val];
                else if (k === "hdiff") hCfg.diff = val;
                else if (k === "hmod") hCfg[val] = !hCfg[val];
                else if (k === "mpool") mCfg.pool = val;
                else if (k === "msize") mCfg.sizeKey = val;
                else if (k === "mmod") mCfg[val] = !mCfg[val];
                else if (k === "g2048mod") g2048Cfg[val] = !g2048Cfg[val];
                else if (k === "cafed") cafeCfg.diff = val;
                else if (k === "cafemod") cafeCfg[val] = !cafeCfg[val];
                renderTacticalHub();
            });
        });
    }

    // =========================================================================
    // FULL-STAGE PLAY SHELL (DEDICATED 30PX REFEREE TICKER + FEVER + ⚡ HỖ TRỢ)
    // =========================================================================
    function renderPlayShell({ mode, hudMetrics = [], hudExtraHtml = "", feverStreak = 0, stageInnerHtml, canHelp = false, helpLeft = 0, helpTotal = 1, hideFab = false, ref = null, onHelp, onRestart }) {
        const body = document.getElementById("arcStageBody");
        const root = document.getElementById("arc41Root");
        if (!body || !root) return;
        const meta = MODE_META[mode] || MODE_META.voice;
        root.style.setProperty("--a-accent", meta.accent);
        root.style.setProperty("--a-accent-ink", meta.accentInk);

        const campBadge = activeCampaignCtx && activeCampaignCtx.chapter
            ? `<span class="arc41-hud-badge" style="background:#f8fafc;color:#0b0e14;">${esc(activeCampaignCtx.chapter.code)}${activeCampaignCtx.useEasyAssist ? " · 404" : ""}</span>`
            : "";

        const fever = getFeverInfo(feverStreak);
        const feverHtml = fever.level > 0
            ? `<span class="arc41-fever-pill ${fever.level >= 2 ? "max" : ""}">${esc(fever.label)}</span>`
            : "";

        const metricsHtml = hudMetrics.map(([lbl, val, idAttr]) =>
            `<span class="arc41-hud-stat">${esc(lbl)}: <strong${idAttr ? ` id="${idAttr}"` : ""}>${val}</strong></span>`
        ).join("");

        // Dedicated 30px Referee Ticker directly BELOW HUD (NEVER position:absolute!)
        const refTickerHtml = ref ? `
            <div class="arc41-ref-ticker" id="arcRefTicker">
                <img class="arc41-ref-ava" src="${esc(ref.chibi)}" alt="" decoding="async">
                <span class="arc41-ref-name">[${esc(ref.name)}]:</span>
                <span class="arc41-ref-txt">${esc(ref.line)}</span>
            </div>` : "";

        const fabHtml = !hideFab ? `
            <button type="button" class="arc41-ex-fab" id="btnStageExFab" ${!canHelp || helpLeft <= 0 ? "disabled" : ""}>
                <span>⚡ HỖ TRỢ · ${helpLeft}/${helpTotal}</span>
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
            <div class="arc41-play ${fever.cls}">
                <div class="arc41-play-hud">
                    <div class="arc41-hud-left">
                        <span class="arc41-hud-badge">${esc(meta.num)} ${esc(meta.label)}</span>
                        ${campBadge}
                        ${feverHtml}
                    </div>
                    <div class="arc41-hud-mid">${metricsHtml}</div>
                    <div class="arc41-hud-right">
                        ${hudExtraHtml}
                        <button type="button" class="arc41-hud-btn" id="btnStagePause">⏸ Tạm Dừng</button>
                        <button type="button" class="arc41-hud-btn" id="btnStageBackHub">← Sảnh</button>
                    </div>
                </div>
                ${refTickerHtml}
                <div class="arc41-play-body" id="arcPlayBodyInner">
                    ${stageInnerHtml}
                    ${fabHtml}
                </div>
                ${pauseHtml}
            </div>
        `;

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
                qCount: sc.questions || 5,
                optCount: sc.options || 4,
                timeLimit: ea ? (ea.time_per_q || 35) : (sc.time_per_q || 25),
                maxReplays: ea ? (ea.max_replays || 99) : (sc.max_replays || 3),
                autoHint: ea ? Boolean(ea.show_hints !== false) : Boolean(sc.show_hints !== false),
                livesMax: ea ? 0 : (sc.lives != null ? sc.lives : 3),
                helpBudget: ea ? 3 : 2,
                passRatio: 0.6,
                modEndless: false,
                modSpeed125: false,
                modBlitz7s: false,
                modBlindHint: false,
            });
        } else if (mKey === "silhouette") {
            startSilRun({
                poolFilter: sc.pool || "all",
                qCount: sc.questions || 6,
                optCount: sc.options || 4,
                timeLimit: ea ? (ea.time_per_q || 28) : (sc.time_per_q || 22),
                sameCat: ea ? Boolean(ea.same_category_decoys) : Boolean(sc.same_category_decoys),
                noHints: ea ? !ea.show_hints : !sc.show_hints,
                livesMax: ea ? 0 : (sc.lives != null ? sc.lives : 3),
                helpBudget: ea ? 3 : 2,
                passRatio: 0.6,
                modEndless: false,
                modFlash3s: false,
                modRotFlip: false,
                modZoomCrop: false,
            });
        } else if (mKey === "hack") {
            const stages = Array.isArray(sc.stages) && sc.stages.length ? sc.stages.slice() : ["advanced"];
            initHackGame({
                stages,
                stageIdx: 0,
                useClock: true,
                timeLimit: ea ? (ea.time_limit || 210) : (sc.time_limit || 150),
                attempts: ea ? (ea.attempts || 7) : (sc.attempts || 5),
                intAssist: ea ? Boolean(ea.int_assist) : Boolean(sc.int_assist),
                noBrackets: false,
                endless: false,
            });
        } else if (mKey === "memory") {
            initMemoryGame({
                pool: sc.pool || "gfl2",
                sizeKey: sc.grid || "4x4",
                maxMoves: ea ? (ea.max_moves || 30) : (sc.max_moves || 22),
                previewMs: ea ? (ea.preview_ms || 2500) : (sc.preview_ms || 0),
                modEndless: false,
                modGhostShuffle: false,
                modThreeStrikes: false,
            });
        } else if (mKey === "2048") {
            const crates = ea ? (ea.locked_crates != null ? ea.locked_crates : 0) : (sc.locked_crates != null ? sc.locked_crates : 1);
            init2048Game({
                targetTile: ea ? (ea.target_tile || 32) : (sc.target_tile || 64),
                lockedCrates: crates,
                blitzSec: 0,
                fastSpawn: false,
                radTile: false,
            });
        } else {
            initCafeGame({
                diffKey: "normal",
                goal: ea ? (ea.target_orders || 8) : (sc.target_orders || 10),
                timeSec: ea ? (ea.time_limit || 85) : (sc.time_limit || 70),
                drainMult: ea ? (ea.patience_drain_mult || 0.65) : (sc.patience_drain_mult || 1.0),
                forceVips: Array.isArray(sc.vip_guests) ? sc.vip_guests : [],
                modEndless: false,
                modVipStorm: false,
                modInvisibleTicket: false,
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
    // GAME 01: ĐOÁN GIỌNG T-DOLL (159 GIỌNG GACHA + POOL BASELINE CỐT TRUYỆN ∪ GACHA)
    // =========================================================================
    function getFilteredVoicePool(poolFilter, rawExact = false) {
        const base = VOICE_QUIZ_DOLLS;
        if (!base.length) return [];
        const owned = getOwnedDollIdSet();
        if (poolFilter === "baseline_owned") {
            const p = base.filter((d) => CAMPAIGN_BASELINE_DOLL_IDS.has(d.id) || owned.has(d.id));
            return rawExact ? p : (p.length >= 6 ? p : base);
        }
        if (poolFilter === "owned") {
            const p = base.filter((d) => owned.has(d.id));
            if (rawExact) return p;
            if (p.length >= 6) return p;
            const fb = base.filter((d) => CAMPAIGN_BASELINE_DOLL_IDS.has(d.id) || owned.has(d.id));
            return fb.length >= 6 ? fb : base;
        }
        if (poolFilter === "gfl2") {
            const p = base.filter((d) => isDollGfl2(d));
            return rawExact ? p : (p.length >= 6 ? p : base);
        }
        if (poolFilter === "gfl1") {
            const p = base.filter((d) => isDollGfl1(d));
            return rawExact ? p : (p.length >= 6 ? p : base);
        }
        return base;
    }

    function getVoiceHintInfo(doll) {
        if (!doll) return { trait: "Đơn vị tác chiến MBV Elmo", quote: "" };
        const m = VOICE_QUIZ_MANIFEST[doll.id] || null;
        if (m) {
            const trait = m.hint || m.trait || [m.w, m.f, m.t].filter(Boolean).join(" · ") || `${getDollGameTag(doll)} · ${doll.weapon_title || doll.weapon || "Khí tài đặc chủng"}`;
            const quote = m.q || m.q2 || m.quote_masked || "";
            return { trait, quote };
        }
        const parts = [];
        if (doll.weapon_title || doll.weapon) parts.push(`Vũ khí: ${doll.weapon_title || doll.weapon}`);
        if (doll.faction) parts.push(doll.faction);
        parts.push(getDollGameTag(doll));
        return { trait: parts.join(" · "), quote: "" };
    }

    function startVoiceRun(overrideCfg = null) {
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        stopAllAudioClean();
        const isCamp = Boolean(overrideCfg && activeCampaignCtx);
        const modEndless = isCamp ? false : Boolean(vCfg.modEndless);
        const modSpeed125 = isCamp ? false : Boolean(vCfg.modSpeed125);
        const modBlitz7s = isCamp ? false : Boolean(vCfg.modBlitz7s);
        const modBlindHint = isCamp ? false : Boolean(vCfg.modBlindHint);

        const cfg = overrideCfg ? Object.assign({}, overrideCfg) : {
            poolFilter: vCfg.poolFilter,
            diffPreset: vCfg.diffPreset || "normal",
            qCount: modEndless ? 999 : vCfg.qCount,
            optCount: vCfg.optCount,
            timeLimit: modBlitz7s ? 7 : vCfg.timeLimit,
            maxReplays: vCfg.maxReplays,
            autoHint: modBlindHint ? false : Boolean(vCfg.autoHint),
            livesMax: modEndless ? 1 : vCfg.livesMax,
            helpBudget: vCfg.helpBudget,
            passRatio: 0.6,
            modEndless, modSpeed125, modBlitz7s, modBlindHint,
        };
        const pool = getFilteredVoicePool(cfg.poolFilter);
        if (pool.length < 4) { notify("Không đủ T-Doll có giọng Gacha trong bộ lọc này!"); returnToHub(); return; }
        const tier = cfg.optCount >= 6 || cfg.timeLimit <= 12 ? "hard" : (cfg.autoHint ? "easy" : "normal");
        vRun = {
            cfg, pool,
            modMult: getModifierScoreMult("voice"),
            qIndex: 0, score: 0, correct: 0, streak: 0, bestStreak: 0,
            livesLeft: cfg.livesMax, helpLeft: cfg.helpBudget, helpTotal: cfg.helpBudget,
            shieldCharges: 0, feverBoostLeft: 0,
            usedHelpIds: new Set(), usedCorrectIds: new Set(),
            ref: ElmoAudienceEngine.pickReferee(tier),
            finished: false, failedEarly: false, current: null,
        };
        nextVoiceQuestion();
    }

    function playCurrentVoiceAudio() {
        if (!vRun || !vRun.current || !vRun.current.voiceUrl) return;
        const cur = vRun.current;
        const rate = vRun.cfg.modSpeed125 ? 1.25 : 1.0;
        cur.playing = true;
        const wf = document.getElementById("arcVoiceWave");
        if (wf) wf.classList.add("playing");
        playFadeVoice(cur.voiceUrl, 0, rate, () => {
            if (vRun && vRun.current === cur) {
                cur.playing = false;
                const w2 = document.getElementById("arcVoiceWave");
                if (w2) w2.classList.remove("playing");
            }
        });
    }

    function nextVoiceQuestion() {
        if (!vRun) return;
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        stopArcadeVoice();
        if (!vRun.cfg.modEndless && vRun.qIndex >= vRun.cfg.qCount) { finishVoiceRun(); return; }

        let cand = vRun.pool.filter((d) => !vRun.usedCorrectIds.has(d.id));
        if (cand.length < 2) { vRun.usedCorrectIds.clear(); cand = vRun.pool.slice(); }
        const answer = pickOne(cand);
        vRun.usedCorrectIds.add(answer.id);
        const need = Math.max(4, Math.min(6, vRun.cfg.optCount)) - 1;
        const decoys = shuffle(vRun.pool.filter((d) => d.id !== answer.id)).slice(0, need);
        const options = shuffle([answer].concat(decoys));
        const hintInfo = getVoiceHintInfo(answer);
        const voiceUrl = getDollVoiceUrl(answer, true);

        vRun.current = {
            answer, options, voiceUrl,
            hintTrait: hintInfo.trait,
            hintQuote: hintInfo.quote,
            hintOpen: Boolean(vRun.cfg.autoHint && !vRun.cfg.modBlindHint),
            peekPortrait: false,
            replaysLeft: vRun.cfg.maxReplays,
            eliminated: new Set(),
            answered: false, pickedId: null, isRight: false, playing: false,
            startedAt: Date.now(), pausedMs: 0, pauseMark: 0, freezeSec: 0,
            remainSec: vRun.cfg.timeLimit,
        };
        renderVoiceQuiz();
        if (isSfxEnabled()) setTimeout(() => playCurrentVoiceAudio(), 140);

        vTimer = setInterval(() => {
            if (currentView !== "play" || activeMode !== "voice" || !vRun || !vRun.current || vRun.current.answered) {
                clearInterval(vTimer); vTimer = null; return;
            }
            if (arcadePaused || cutInActive) return;
            if (vRun.current.freezeSec > 0) {
                vRun.current.freezeSec = Math.max(0, vRun.current.freezeSec - 0.1);
                vRun.current.pausedMs += 100;
                const elT = document.getElementById("arcVoiceTimerTxt");
                if (elT) elT.textContent = `❄️ ${vRun.current.remainSec.toFixed(1)}s`;
                return;
            }
            const elapsed = (Date.now() - vRun.current.startedAt - (vRun.current.pausedMs || 0)) / 1000;
            const rem = Math.max(0, vRun.cfg.timeLimit - elapsed);
            vRun.current.remainSec = rem;
            const fill = document.getElementById("arcVoiceTimerFill");
            const elT = document.getElementById("arcVoiceTimerTxt");
            const pct = Math.max(0, Math.min(100, (rem / vRun.cfg.timeLimit) * 100));
            if (fill) {
                fill.style.width = `${pct.toFixed(1)}%`;
                fill.classList.toggle("warn", pct <= 45 && pct > 22);
                fill.classList.toggle("low", pct <= 22);
            }
            if (elT) elT.textContent = `${rem.toFixed(1)}s`;
            if (rem <= 0) submitVoiceAnswer("__TIMEOUT__");
        }, 100);
    }

    function submitVoiceAnswer(dollId, viaAssist = false) {
        if (!vRun || !vRun.current || vRun.current.answered) return;
        const cur = vRun.current;
        const ok = dollId === cur.answer.id;

        // Shield check: absorb wrong click once without ending question or breaking streak!
        if (!ok && dollId !== "__TIMEOUT__" && vRun.shieldCharges > 0) {
            vRun.shieldCharges -= 1;
            cur.eliminated.add(dollId);
            playMiniTone(false);
            showExImpactPill("🛡️ KHIÊN ĐỠ ĐÒN!", "#38bdf8");
            renderVoiceQuiz();
            return;
        }

        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        stopArcadeVoice();
        cur.answered = true;
        cur.pickedId = dollId;
        cur.isRight = ok;
        vRun.qIndex += 1;

        if (ok) {
            const prevFev = getFeverInfo(vRun.streak).level;
            vRun.correct += 1;
            vRun.streak += 1;
            if (vRun.streak > vRun.bestStreak) vRun.bestStreak = vRun.streak;
            const nextFev = getFeverInfo(vRun.streak);
            if (nextFev.level > prevFev) playFeverTriggerSfx(nextFev.level);
            const poolMult = vRun.cfg.poolFilter === "all165" ? 1.25 : 1.0;
            const assistMult = vRun.feverBoostLeft > 0 ? 2.0 : 1.0;
            if (vRun.feverBoostLeft > 0) vRun.feverBoostLeft -= 1;
            const basePts = 120 + Math.round(cur.remainSec * 8) + Math.min(120, (vRun.streak - 1) * 20);
            const pts = Math.round(basePts * nextFev.mult * assistMult * poolMult * vRun.modMult);
            vRun.score += pts;
            playMiniTone(true);
            showScoreFloatPop(`+${pts}Đ${nextFev.level > 0 ? " 🔥" : ""}`, nextFev.level >= 2 ? "#ff6b2b" : "#fde047");
            recordAch("arcade_total_correct", 1);
            recordAch("quiz_voice_streak", vRun.bestStreak);
            if (vRun.streak >= 3) ElmoAudienceEngine.setRefereeMood(vRun.ref, "streak");
        } else {
            vRun.streak = 0;
            playMiniTone(false);
            if (vRun.cfg.livesMax > 0) {
                vRun.livesLeft = Math.max(0, vRun.livesLeft - 1);
                if (vRun.livesLeft <= 0) vRun.failedEarly = true;
            }
        }
        renderVoiceQuiz();
        setTimeout(() => {
            if (!vRun || currentView !== "play" || activeMode !== "voice") return;
            if (vRun.failedEarly || (!vRun.cfg.modEndless && vRun.qIndex >= vRun.cfg.qCount)) finishVoiceRun();
            else nextVoiceQuestion();
        }, viaAssist ? 900 : 1200);
    }

    function applyVoiceAudienceHelp() {
        if (cutInActive || arcadePaused || !vRun || !vRun.current || vRun.current.answered || vRun.helpLeft <= 0) return;
        const cur = vRun.current;
        vRun.helpLeft -= 1;
        const help = ElmoAudienceEngine.summonAudience("", vRun.usedHelpIds, true);
        const slot = getAssistSlotForGroup(help.group.id);
        const tags = [
            ["🎯 BẮN TỈA DỨT ĐIỂM", "Bắn Tỉa Dứt Điểm"],
            ["🔓 GIẢI MÃ HIỆN HÌNH", "Giải Mã Hiện Hình"],
            ["🛡️ KHIÊN & FEVER ×2", "Khiên & Fever ×2"],
            ["⏳ NGƯNG ĐỌNG 12S +1 MẠNG", "Ngưng Đọng 12 Giây"],
        ];
        help.shortTag = tags[slot][0];
        help.cutInLabel = tags[slot][1];

        showSkillCutIn(help, () => {
            if (!vRun || vRun.current !== cur || cur.answered) return;
            if (slot === 0) {
                submitVoiceAnswer(cur.answer.id, true);
                return;
            } else if (slot === 1) {
                cur.hintOpen = true;
                cur.peekPortrait = true;
                cur.replaysLeft = Math.max(cur.replaysLeft, 3);
            } else if (slot === 2) {
                vRun.shieldCharges += 1;
                vRun.feverBoostLeft = Math.max(vRun.feverBoostLeft, 3);
            } else {
                cur.freezeSec = Math.max(cur.freezeSec, 12);
                if (vRun.cfg.livesMax > 0) vRun.livesLeft = Math.min(vRun.cfg.livesMax + 1, vRun.livesLeft + 1);
            }
            renderVoiceQuiz();
        });
    }

    function finishVoiceRun() {
        if (!vRun || vRun.finished) return;
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        stopArcadeVoice();
        vRun.finished = true;
        const denom = Math.max(1, vRun.qIndex);
        const acc = Math.round((vRun.correct / denom) * 100);
        const rank = calcRank(acc, vRun.failedEarly);
        recordAch("arcade_play", "voice_quiz");
        if (vRun.score > dailyState.bestVoiceScore || vRun.bestStreak > dailyState.bestVoiceStreak) {
            dailyState.bestVoiceScore = Math.max(dailyState.bestVoiceScore, vRun.score);
            dailyState.bestVoiceStreak = Math.max(dailyState.bestVoiceStreak, vRun.bestStreak);
            dailyState.bestVoiceRank = rank;
            saveDailyState(dailyState);
            computeLeaderboardData("voice", true);
        }
        const won = vRun.cfg.modEndless ? vRun.correct >= 3 : (!vRun.failedEarly && (vRun.correct / Math.max(1, vRun.cfg.qCount)) >= (vRun.cfg.passRatio || 0.6));
        ElmoAudienceEngine.setRefereeMood(vRun.ref, won ? "win" : "lose");
        if (activeCampaignCtx) {
            finishCampaignStage(won, rank, vRun.score);
            return;
        }
        if (won && vRun.cfg.diffPreset !== "easy") recordAch("mayling_voice_free_win", 1);
        if (won) claimDailyReward(`Đoán Giọng T-Doll (${vRun.score}đ)`);
        renderVoiceQuiz();
    }

    function renderVoiceQuiz() {
        if (!vRun) return;
        if (vRun.finished) {
            const denom = Math.max(1, vRun.qIndex);
            const acc = Math.round((vRun.correct / denom) * 100);
            const rank = calcRank(acc, vRun.failedEarly);
            renderPlayShell({
                mode: "voice",
                hudMetrics: [["ĐIỂM", vRun.score.toLocaleString("vi-VN")], ["CHUỖI MAX", `×${vRun.bestStreak}`]],
                ref: vRun.ref, hideFab: true,
                stageInnerHtml: `<div class="arc41-res-wrap"><div class="arc41-res-card">
                    <div class="arc41-hud-badge">${vRun.cfg.modEndless ? "KẾT THÚC VÔ TẬN" : "KẾT QUẢ ĐOÁN GIỌNG T-DOLL"}</div>
                    <div class="arc41-res-rank">${vRun.cfg.modEndless ? `${vRun.correct} CÂU` : `HẠNG ${rank}`}</div>
                    <div class="arc41-res-grid">
                        <div class="arc41-res-kv">ĐÚNG<strong>${vRun.correct}/${denom}</strong></div>
                        <div class="arc41-res-kv">ĐIỂM SỐ<strong>${vRun.score.toLocaleString("vi-VN")}</strong></div>
                        <div class="arc41-res-kv">CHUỖI MAX<strong>×${vRun.bestStreak}</strong></div>
                    </div>
                    <div class="arc41-hub-actions" style="justify-content:center;">
                        <button type="button" class="arc41-cta-main" id="btnVAgain"><span>↻ CHƠI LẠI</span></button>
                        <button type="button" class="arc41-cta-sec" id="btnVOpenLb"><span>🏆 BXH</span></button>
                        <button type="button" class="arc41-cta-sec" id="btnVToHub"><span>← VỀ SẢNH</span></button>
                    </div>
                </div></div>`,
                onRestart: () => startVoiceRun(),
            });
            const ba = document.getElementById("btnVAgain"); if (ba) ba.addEventListener("click", () => startVoiceRun());
            const bl = document.getElementById("btnVOpenLb"); if (bl) bl.addEventListener("click", () => openLeaderboardModal("voice"));
            const bh = document.getElementById("btnVToHub"); if (bh) bh.addEventListener("click", () => returnToHub());
            return;
        }

        const cur = vRun.current;
        const bars = [20, 36, 44, 28, 46, 32, 42, 22, 45, 38, 26, 40, 34, 46, 24, 38].map((h, i) =>
            `<span class="arc41-wbar" style="--wh:${h}px;animation-delay:${(i * 0.05).toFixed(2)}s;"></span>`
        ).join("");
        const livesStr = vRun.cfg.livesMax > 0 ? "❤️".repeat(Math.max(0, vRun.livesLeft)) || "💔" : "∞";
        const qStr = vRun.cfg.modEndless ? `#${vRun.qIndex + 1} ♾️` : `${vRun.qIndex + 1}/${vRun.cfg.qCount}`;

        let hintAreaHtml = "";
        if (cur.answered) {
            hintAreaHtml = `<div class="arc41-voice-hint-box" style="border-color:${cur.isRight ? "#22c55e" : "#ef4444"};">
                <div class="arc41-voice-hint-trait" style="color:${cur.isRight ? "#86efac" : "#fca5a5"};">
                    ${cur.isRight ? "✓ CHÍNH XÁC!" : `✕ ĐÁP ÁN: ${esc(cur.answer.name)}`} · ${esc(cur.hintTrait)}
                </div>
                ${cur.hintQuote ? `<div class="arc41-voice-hint-quote">“${esc(cur.hintQuote)}”</div>` : ""}
            </div>`;
        } else if (cur.hintOpen) {
            hintAreaHtml = `<div class="arc41-voice-hint-box">
                <div class="arc41-voice-hint-trait">💡 ĐẶC TRƯNG: ${esc(cur.hintTrait)}</div>
                ${cur.hintQuote ? `<div class="arc41-voice-hint-quote">“${esc(cur.hintQuote)}”</div>` : ""}
            </div>`;
        } else if (!vRun.cfg.modBlindHint) {
            hintAreaHtml = `<button type="button" class="arc41-hud-btn" id="btnVoiceRevealHint" style="border-color:#facc15;color:#fde047;">💡 Mở Gợi Ý (Súng &amp; Phụ đề che tên)</button>`;
        } else {
            hintAreaHtml = `<span style="font-family:var(--a-mono);font-size:11px;color:#f87171;">🙈 MOD MÙ GỢI Ý ĐANG BẬT (+25% ĐIỂM)</span>`;
        }

        const peekHtml = (!cur.answered && cur.peekPortrait) ? `
            <div class="arc41-voice-peek-wrap">
                <img class="arc41-voice-peek-img" src="${esc(getDollFullImage(cur.answer.id))}" alt="">
                <span style="font-family:var(--a-mono);font-size:11px;color:#7dd3fc;">🔓 GIẢI MÃ HIỆN HÌNH: Đã hé bóng chân dung &amp; mở toàn bộ gợi ý!</span>
            </div>` : "";

        const buffsHtml = [
            vRun.shieldCharges > 0 ? `<span class="arc41-hud-stat" style="border-color:#38bdf8;color:#7dd3fc;">🛡️ KHIÊN ×${vRun.shieldCharges}</span>` : "",
            vRun.feverBoostLeft > 0 ? `<span class="arc41-hud-stat" style="border-color:#facc15;color:#fde047;">⚡ ×2 ĐIỂM (${vRun.feverBoostLeft} câu)</span>` : "",
            vRun.cfg.modSpeed125 ? `<span class="arc41-hud-stat" style="border-color:#f472b6;color:#f9a8d4;">⚡ 1.25×</span>` : "",
        ].filter(Boolean).join("");

        const stageHtml = `
            <div class="arc41-voice-stage" style="background-image:url('${esc(VN_BG_MAP.bg_comms)}');">
                <div class="arc41-wave-deck">
                    <div class="arc41-waveform ${cur.playing ? "playing" : ""}" id="arcVoiceWave">${bars}</div>
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;">
                        <button type="button" class="arc41-cta-main" id="btnVoiceReplay" ${cur.replaysLeft <= 0 || cur.answered ? "disabled" : ""}>
                            <span>🔊 NGHE LẠI (${cur.replaysLeft >= 90 ? "∞" : cur.replaysLeft})</span>
                        </button>
                        ${buffsHtml}
                    </div>
                    ${hintAreaHtml}
                    ${peekHtml}
                </div>
                <div class="arc41-timer-rail"><div class="arc41-timer-fill" id="arcVoiceTimerFill" style="width:${Math.round((cur.remainSec / vRun.cfg.timeLimit) * 100)}%;"></div></div>
                <div class="arc41-opt-grid ${cur.options.length > 4 ? "cols-3" : ""}">
                    ${cur.options.map((d, i) => {
                        const isElim = cur.eliminated.has(d.id);
                        let cls = "";
                        if (cur.answered) {
                            if (d.id === cur.answer.id) cls = "correct";
                            else if (d.id === cur.pickedId) cls = "wrong";
                        } else if (isElim) cls = "elim";
                        return `<button type="button" class="arc41-opt-btn ${cls}" data-vopt="${esc(d.id)}" ${cur.answered || isElim ? "disabled" : ""}>
                            <span class="arc41-opt-idx">${String.fromCharCode(65 + i)}</span>
                            <span class="arc41-opt-txt">${esc(d.name || d.id)}</span>
                        </button>`;
                    }).join("")}
                </div>
            </div>
        `;

        renderPlayShell({
            mode: "voice",
            feverStreak: vRun.streak,
            hudMetrics: [
                ["CÂU", qStr],
                ["ĐIỂM", vRun.score.toLocaleString("vi-VN")],
                ["CHUỖI", `×${vRun.streak}`],
                ["MẠNG", livesStr],
                ["GIỜ", `${cur.remainSec.toFixed(1)}s`, "arcVoiceTimerTxt"],
            ],
            ref: vRun.ref,
            canHelp: !cur.answered && vRun.helpLeft > 0,
            helpLeft: vRun.helpLeft,
            helpTotal: vRun.helpTotal,
            stageInnerHtml: stageHtml,
            onHelp: () => applyVoiceAudienceHelp(),
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : startVoiceRun(),
        });

        const bRep = document.getElementById("btnVoiceReplay");
        if (bRep) bRep.addEventListener("click", () => {
            if (!vRun || !vRun.current || vRun.current.answered || vRun.current.replaysLeft <= 0) return;
            if (vRun.current.replaysLeft < 90) vRun.current.replaysLeft -= 1;
            playCurrentVoiceAudio();
            bRep.innerHTML = `<span>🔊 NGHE LẠI (${vRun.current.replaysLeft >= 90 ? "∞" : vRun.current.replaysLeft})</span>`;
            if (vRun.current.replaysLeft <= 0) bRep.disabled = true;
        });
        const bHint = document.getElementById("btnVoiceRevealHint");
        if (bHint) bHint.addEventListener("click", () => {
            if (vRun && vRun.current && !vRun.current.answered) {
                vRun.current.hintOpen = true;
                renderVoiceQuiz();
            }
        });
        document.querySelectorAll("[data-vopt]").forEach((btn) => {
            btn.addEventListener("click", () => submitVoiceAnswer(btn.dataset.vopt));
        });
    }

    // =========================================================================
    // GAME 02: SOI BÓNG VŨ KHÍ (322 BÓNG CẮT VIỀN + POOL BASELINE CỐT TRUYỆN ∪ GACHA)
    // =========================================================================
    function getFilteredSilWeapons(poolFilter, rawExact = false) {
        const base = SILHOUETTE_VALID_WEAPONS;
        if (!base.length) return [];
        const ownedW = getOwnedWeaponIdSet();
        if (poolFilter === "baseline_owned") {
            const p = base.filter((w) => CAMPAIGN_BASELINE_WEAPON_IDS.has(Number(w.id)) || ownedW.has(Number(w.id)));
            return rawExact ? p : (p.length >= 6 ? p : base);
        }
        if (poolFilter === "owned") {
            const p = base.filter((w) => ownedW.has(Number(w.id)));
            if (rawExact) return p;
            if (p.length >= 6) return p;
            const fb = base.filter((w) => CAMPAIGN_BASELINE_WEAPON_IDS.has(Number(w.id)) || ownedW.has(Number(w.id)));
            return fb.length >= 6 ? fb : base;
        }
        if (poolFilter === "gfl2") {
            const p = base.filter((w) => String(w.universe || "").toLowerCase() === "gfl2" || String(w.tdoll_game_version || "").toUpperCase() === "GFL2");
            return rawExact ? p : (p.length >= 6 ? p : base);
        }
        if (poolFilter === "gfl1") {
            const p = base.filter((w) => String(w.universe || "").toLowerCase() === "gfl1" || String(w.tdoll_game_version || "").toUpperCase() === "GFL1");
            return rawExact ? p : (p.length >= 6 ? p : base);
        }
        if (poolFilter === "fallout") {
            const p = base.filter((w) => /^(?:fallout|fo\d|fnv)/i.test(String(w.universe || "").trim()));
            return rawExact ? p : (p.length >= 6 ? p : base);
        }
        if (poolFilter === "gfl") {
            const p = base.filter((w) => {
                const u = String(w.universe || "").toLowerCase();
                return u === "default" || u === "gfl" || u === "gfl1" || u === "gfl2" || !u;
            });
            return rawExact ? p : (p.length >= 6 ? p : base);
        }
        if (["ar", "smg", "sniper", "shotgun", "pistol"].includes(poolFilter)) {
            const kw = {
                ar: /assault|rifle|carbine|ar/i,
                smg: /smg|submachine/i,
                sniper: /sniper|dmr|marksman|bolt/i,
                shotgun: /shotgun/i,
                pistol: /pistol|revolver|handgun|sidearm/i,
            }[poolFilter];
            const p = base.filter((w) => kw.test(`${w.category || ""} ${w.category_label || ""} ${CAT_LABELS[w.category] || ""}`));
            return rawExact ? p : (p.length >= 6 ? p : base);
        }
        return base;
    }

    function startSilRun(overrideCfg = null) {
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        const isCamp = Boolean(overrideCfg && activeCampaignCtx);
        const modEndless = isCamp ? false : Boolean(sCfg.modEndless);
        const modFlash3s = isCamp ? false : Boolean(sCfg.modFlash3s);
        const modRotFlip = isCamp ? false : Boolean(sCfg.modRotFlip);
        const modZoomCrop = isCamp ? false : Boolean(sCfg.modZoomCrop);

        const cfg = overrideCfg ? Object.assign({}, overrideCfg) : {
            poolFilter: sCfg.poolFilter,
            diffPreset: sCfg.diffPreset || "normal",
            qCount: modEndless ? 999 : sCfg.qCount,
            optCount: sCfg.optCount,
            timeLimit: sCfg.timeLimit,
            noHints: sCfg.noHints,
            sameCat: sCfg.sameCat,
            livesMax: modEndless ? 1 : sCfg.livesMax,
            helpBudget: sCfg.helpBudget,
            passRatio: 0.6,
            modEndless, modFlash3s, modRotFlip, modZoomCrop,
        };
        const pool = getFilteredSilWeapons(cfg.poolFilter);
        if (pool.length < 4) { notify("Không đủ bóng vũ khí hợp lệ trong bộ lọc này!"); returnToHub(); return; }
        const tier = cfg.modFlash3s || cfg.modZoomCrop || cfg.optCount >= 6 ? "hard" : (!cfg.noHints ? "easy" : "normal");
        sRun = {
            cfg, pool,
            modMult: getModifierScoreMult("silhouette"),
            qIndex: 0, score: 0, correct: 0, streak: 0, bestStreak: 0,
            livesLeft: cfg.livesMax, helpLeft: cfg.helpBudget, helpTotal: cfg.helpBudget,
            shieldCharges: 0, feverBoostLeft: 0,
            usedHelpIds: new Set(), usedCorrectIds: new Set(),
            ref: ElmoAudienceEngine.pickReferee(tier),
            finished: false, failedEarly: false, current: null,
        };
        nextSilQuestion();
    }

    function nextSilQuestion() {
        if (!sRun) return;
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        if (!sRun.cfg.modEndless && sRun.qIndex >= sRun.cfg.qCount) { finishSilRun(); return; }

        let cand = sRun.pool.filter((w) => !sRun.usedCorrectIds.has(w.id));
        if (cand.length < 2) { sRun.usedCorrectIds.clear(); cand = sRun.pool.slice(); }
        const answer = pickOne(cand);
        sRun.usedCorrectIds.add(answer.id);
        const need = Math.max(4, Math.min(6, sRun.cfg.optCount)) - 1;
        const ansGrp = SILHOUETTE_CONFLICT_MAP.has(Number(answer.id)) ? SILHOUETTE_CONFLICT_MAP.get(Number(answer.id)) : -1;
        const safePool = sRun.pool.filter((w) => {
            if (w.id === answer.id) return false;
            if (ansGrp >= 0 && SILHOUETTE_CONFLICT_MAP.get(Number(w.id)) === ansGrp) return false;
            return true;
        });
        let decoys = [];
        if (sRun.cfg.sameCat) {
            decoys = shuffle(safePool.filter((w) => w.category === answer.category)).slice(0, need);
        }
        if (decoys.length < need) {
            const used = new Set(decoys.map((x) => x.id));
            decoys = decoys.concat(shuffle(safePool.filter((w) => !used.has(w.id))).slice(0, need - decoys.length));
        }

        const silUrl = SILHOUETTE_VALID_MAP[String(answer.id)] || answer.weapon_image_url;
        const rotDeg = sRun.cfg.modRotFlip ? pickOne([-26, -16, 16, 26, 180]) : 0;
        const flipX = sRun.cfg.modRotFlip ? (Math.random() < 0.5 ? -1 : 1) : 1;
        const zoomOrig = sRun.cfg.modZoomCrop ? pickOne(["24% 48%", "76% 48%", "50% 35%"]) : "50% 50%";

        sRun.current = {
            answer, silUrl,
            options: shuffle([answer].concat(decoys)),
            eliminated: new Set(),
            hintOpen: Boolean(!sRun.cfg.noHints),
            rotDeg, flipX, zoomOn: Boolean(sRun.cfg.modZoomCrop), zoomOrig,
            flashHidden: false,
            xrayPeekSec: 0,
            freezeSec: 0,
            answered: false, pickedId: null, isRight: false,
            startedAt: Date.now(), pausedMs: 0, pauseMark: 0,
            remainSec: sRun.cfg.timeLimit,
        };
        renderSilhouetteQuiz();

        sTimer = setInterval(() => {
            if (currentView !== "play" || activeMode !== "silhouette" || !sRun || !sRun.current || sRun.current.answered) {
                clearInterval(sTimer); sTimer = null; return;
            }
            if (arcadePaused || cutInActive) return;
            const cur = sRun.current;
            if (cur.xrayPeekSec > 0) {
                cur.xrayPeekSec = Math.max(0, cur.xrayPeekSec - 0.1);
                if (cur.xrayPeekSec <= 0) renderSilhouetteQuiz();
            }
            if (cur.freezeSec > 0) {
                cur.freezeSec = Math.max(0, cur.freezeSec - 0.1);
                cur.pausedMs += 100;
                const elT = document.getElementById("arcSilTimerTxt");
                if (elT) elT.textContent = `❄️ ${cur.remainSec.toFixed(1)}s`;
                return;
            }
            const elapsed = (Date.now() - cur.startedAt - (cur.pausedMs || 0)) / 1000;
            // ⚡ Chớp Đèn 3 Giây modifier
            if (sRun.cfg.modFlash3s && !cur.flashHidden && cur.xrayPeekSec <= 0 && elapsed >= 3.0) {
                cur.flashHidden = true;
                const imgEl = document.getElementById("arcXrayMainImg");
                if (imgEl) imgEl.classList.add("flash-hidden");
            }
            const rem = Math.max(0, sRun.cfg.timeLimit - elapsed);
            cur.remainSec = rem;
            const fill = document.getElementById("arcSilTimerFill");
            const elT = document.getElementById("arcSilTimerTxt");
            const pct = Math.max(0, Math.min(100, (rem / sRun.cfg.timeLimit) * 100));
            if (fill) {
                fill.style.width = `${pct.toFixed(1)}%`;
                fill.classList.toggle("warn", pct <= 45 && pct > 22);
                fill.classList.toggle("low", pct <= 22);
            }
            if (elT) elT.textContent = `${rem.toFixed(1)}s`;
            if (rem <= 0) submitSilAnswer(-1);
        }, 100);
    }

    function submitSilAnswer(weaponId, viaAssist = false) {
        if (!sRun || !sRun.current || sRun.current.answered) return;
        const cur = sRun.current;
        const ok = Number(weaponId) === Number(cur.answer.id);

        if (!ok && Number(weaponId) !== -1 && sRun.shieldCharges > 0) {
            sRun.shieldCharges -= 1;
            cur.eliminated.add(Number(weaponId));
            playMiniTone(false);
            showExImpactPill("🛡️ KHIÊN ĐỠ ĐÒN!", "#38bdf8");
            renderSilhouetteQuiz();
            return;
        }

        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        cur.answered = true;
        cur.pickedId = Number(weaponId);
        cur.isRight = ok;
        sRun.qIndex += 1;

        if (ok) {
            const prevFev = getFeverInfo(sRun.streak).level;
            sRun.correct += 1;
            sRun.streak += 1;
            if (sRun.streak > sRun.bestStreak) sRun.bestStreak = sRun.streak;
            const nextFev = getFeverInfo(sRun.streak);
            if (nextFev.level > prevFev) playFeverTriggerSfx(nextFev.level);
            const poolMult = (!activeCampaignCtx && sRun.cfg.poolFilter === "all") ? 1.25 : 1.0;
            const assistMult = sRun.feverBoostLeft > 0 ? 2.0 : 1.0;
            if (sRun.feverBoostLeft > 0) sRun.feverBoostLeft -= 1;
            const basePts = 120 + Math.round(cur.remainSec * 8) + Math.min(120, (sRun.streak - 1) * 20);
            const pts = Math.round(basePts * nextFev.mult * assistMult * poolMult * sRun.modMult);
            sRun.score += pts;
            playMiniTone(true);
            showScoreFloatPop(`+${pts}Đ${nextFev.level > 0 ? " 🔥" : ""}`, nextFev.level >= 2 ? "#ff6b2b" : "#38bdf8");
            recordAch("arcade_total_correct", 1);
            recordAch("quiz_weapon_streak", sRun.bestStreak);
            if (sRun.streak >= 3) ElmoAudienceEngine.setRefereeMood(sRun.ref, "streak");
        } else {
            sRun.streak = 0;
            playMiniTone(false);
            if (sRun.cfg.livesMax > 0) {
                sRun.livesLeft = Math.max(0, sRun.livesLeft - 1);
                if (sRun.livesLeft <= 0) sRun.failedEarly = true;
            }
        }
        renderSilhouetteQuiz();
        setTimeout(() => {
            if (!sRun || currentView !== "play" || activeMode !== "silhouette") return;
            if (sRun.failedEarly || (!sRun.cfg.modEndless && sRun.qIndex >= sRun.cfg.qCount)) finishSilRun();
            else nextSilQuestion();
        }, viaAssist ? 950 : 1250);
    }

    function applySilAudienceHelp() {
        if (cutInActive || arcadePaused || !sRun || !sRun.current || sRun.current.answered || sRun.helpLeft <= 0) return;
        const cur = sRun.current;
        sRun.helpLeft -= 1;
        const help = ElmoAudienceEngine.summonAudience("", sRun.usedHelpIds, true);
        const slot = getAssistSlotForGroup(help.group.id);
        const tags = [
            ["🎯 BẮN TỈA DỨT ĐIỂM", "Bắn Tỉa Dứt Điểm"],
            ["👁️ QUÉT X-RAY MÀU 4S", "Quét X-Ray Màu"],
            ["🛡️ KHIÊN & FEVER ×2", "Khiên & Fever ×2"],
            ["⏳ ĐÓNG BĂNG & CẮT 2 NHIỄU", "Đóng Băng & Cắt Nhiễu"],
        ];
        help.shortTag = tags[slot][0];
        help.cutInLabel = tags[slot][1];

        showSkillCutIn(help, () => {
            if (!sRun || sRun.current !== cur || cur.answered) return;
            if (slot === 0) {
                submitSilAnswer(cur.answer.id, true);
                return;
            } else if (slot === 1) {
                cur.xrayPeekSec = 4.0;
                cur.flashHidden = false;
                cur.rotDeg = 0; cur.flipX = 1; cur.zoomOn = false;
            } else if (slot === 2) {
                sRun.shieldCharges += 1;
                sRun.feverBoostLeft = Math.max(sRun.feverBoostLeft, 3);
            } else {
                cur.freezeSec = Math.max(cur.freezeSec, 12);
                cur.flashHidden = false;
                cur.rotDeg = 0; cur.flipX = 1; cur.zoomOn = false;
                shuffle(cur.options.filter((w) => w.id !== cur.answer.id && !cur.eliminated.has(Number(w.id))))
                    .slice(0, 2)
                    .forEach((w) => cur.eliminated.add(Number(w.id)));
            }
            renderSilhouetteQuiz();
        });
    }

    function finishSilRun() {
        if (!sRun || sRun.finished) return;
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        sRun.finished = true;
        const denom = Math.max(1, sRun.qIndex);
        const acc = Math.round((sRun.correct / denom) * 100);
        const rank = calcRank(acc, sRun.failedEarly);
        recordAch("arcade_play", "weapon_silhouette");
        if (sRun.score > dailyState.bestSilScore || sRun.bestStreak > dailyState.bestSilStreak) {
            dailyState.bestSilScore = Math.max(dailyState.bestSilScore, sRun.score);
            dailyState.bestSilStreak = Math.max(dailyState.bestSilStreak, sRun.bestStreak);
            dailyState.bestSilRank = rank;
            saveDailyState(dailyState);
            computeLeaderboardData("silhouette", true);
        }
        const won = sRun.cfg.modEndless ? sRun.correct >= 3 : (!sRun.failedEarly && (sRun.correct / Math.max(1, sRun.cfg.qCount)) >= (sRun.cfg.passRatio || 0.6));
        ElmoAudienceEngine.setRefereeMood(sRun.ref, won ? "win" : "lose");
        if (activeCampaignCtx) {
            finishCampaignStage(won, rank, sRun.score);
            return;
        }
        const livesLost = sRun.cfg.livesMax > 0
            ? Math.max(0, sRun.cfg.livesMax - sRun.livesLeft)
            : Math.max(0, sRun.qIndex - sRun.correct);
        if (won && sRun.cfg.diffPreset !== "easy" && livesLost <= 1) recordAch("mayling_sil_free_win", 1);
        if (won) claimDailyReward(`Soi Bóng Vũ Khí (${sRun.score}đ)`);
        renderSilhouetteQuiz();
    }

    function renderSilhouetteQuiz() {
        if (!sRun) return;
        if (sRun.finished) {
            const denom = Math.max(1, sRun.qIndex);
            const acc = Math.round((sRun.correct / denom) * 100);
            const rank = calcRank(acc, sRun.failedEarly);
            renderPlayShell({
                mode: "silhouette",
                hudMetrics: [["ĐIỂM", sRun.score.toLocaleString("vi-VN")], ["CHUỖI MAX", `×${sRun.bestStreak}`]],
                ref: sRun.ref, hideFab: true,
                stageInnerHtml: `<div class="arc41-res-wrap"><div class="arc41-res-card">
                    <div class="arc41-hud-badge">${sRun.cfg.modEndless ? "KẾT THÚC VÔ TẬN" : "KẾT QUẢ SOI BÓNG VŨ KHÍ"}</div>
                    <div class="arc41-res-rank">${sRun.cfg.modEndless ? `${sRun.correct} KHẨU` : `HẠNG ${rank}`}</div>
                    <div class="arc41-res-grid">
                        <div class="arc41-res-kv">ĐÚNG<strong>${sRun.correct}/${denom}</strong></div>
                        <div class="arc41-res-kv">ĐIỂM SỐ<strong>${sRun.score.toLocaleString("vi-VN")}</strong></div>
                        <div class="arc41-res-kv">CHUỖI MAX<strong>×${sRun.bestStreak}</strong></div>
                    </div>
                    <div class="arc41-hub-actions" style="justify-content:center;">
                        <button type="button" class="arc41-cta-main" id="btnSAgain"><span>↻ QUÉT LẠI</span></button>
                        <button type="button" class="arc41-cta-sec" id="btnSOpenLb"><span>🏆 BXH</span></button>
                        <button type="button" class="arc41-cta-sec" id="btnSToHub"><span>← VỀ SẢNH</span></button>
                    </div>
                </div></div>`,
                onRestart: () => startSilRun(),
            });
            const ba = document.getElementById("btnSAgain"); if (ba) ba.addEventListener("click", () => startSilRun());
            const bl = document.getElementById("btnSOpenLb"); if (bl) bl.addEventListener("click", () => openLeaderboardModal("silhouette"));
            const bh = document.getElementById("btnSToHub"); if (bh) bh.addEventListener("click", () => returnToHub());
            return;
        }

        const cur = sRun.current;
        const showReal = cur.answered || cur.xrayPeekSec > 0;
        const imgSrc = showReal ? (cur.answer.weapon_image_url || cur.silUrl) : cur.silUrl;
        const imgCls = cur.answered
            ? "revealed"
            : (cur.xrayPeekSec > 0 ? "xray-color-peek" : `sil-cutout${cur.flashHidden ? " flash-hidden" : ""}`);
        const tf = showReal ? "" : `transform:scaleX(${cur.flipX}) rotate(${cur.rotDeg}deg) ${cur.zoomOn ? "scale(1.65)" : ""};transform-origin:${cur.zoomOrig};`;
        const livesStr = sRun.cfg.livesMax > 0 ? "❤️".repeat(Math.max(0, sRun.livesLeft)) || "💔" : "∞";
        const qStr = sRun.cfg.modEndless ? `#${sRun.qIndex + 1} ♾️` : `${sRun.qIndex + 1}/${sRun.cfg.qCount}`;
        const realHintText = `${getUniverseDisplayLabel(cur.answer.universe)} · ${CAT_LABELS[cur.answer.category] || cur.answer.category_label || cur.answer.category || "Khí tài"}`;
        const showSilHint = Boolean(cur.hintOpen || cur.answered || !sRun.cfg.noHints);
        const silBuffs = `${sRun.shieldCharges > 0 ? ` · 🛡️ Khiên ×${sRun.shieldCharges}` : ""}${sRun.feverBoostLeft > 0 ? ` · ⚡ ×2 (${sRun.feverBoostLeft})` : ""}`;
        const silHintHtml = showSilHint
            ? `<div style="font-family:var(--a-mono);font-size:12px;color:#7dd3fc;text-align:center;padding:4px 10px;background:rgba(14,165,233,0.14);border:1.5px solid rgba(56,189,248,0.55);">
                   🔍 ${cur.answered ? `${cur.isRight ? "✓ CHÍNH XÁC!" : `✕ ĐÁP ÁN: ${esc(getWeaponDisplayName(cur.answer))}`} · ` : "GỢI Ý X-RAY: "}<strong>${esc(realHintText)}</strong>${silBuffs}
               </div>`
            : `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;">
                   <button type="button" class="arc41-hud-btn" id="btnSilRevealHint" style="border-color:#38bdf8;color:#7dd3fc;">💡 Mở Gợi Ý (Vũ trụ · Chủng loại)</button>
                   ${sRun.cfg.modFlash3s ? `<span style="font-family:var(--a-mono);font-size:11.5px;color:#fde047;">⚡ Chớp đèn 3 giây!</span>` : ""}
                   ${silBuffs ? `<span style="font-family:var(--a-mono);font-size:11.5px;color:#7dd3fc;">${silBuffs}</span>` : ""}
               </div>`;

        const stageHtml = `
            <div class="arc41-xray-stage">
                <div class="arc41-xray-frame ${showReal ? "revealed-bg" : ""}">
                    ${!cur.answered ? `<div class="arc41-xray-laser"></div>` : ""}
                    <img class="arc41-xray-img ${imgCls}" id="arcXrayMainImg" src="${esc(imgSrc)}" style="${tf}" alt="Bóng vũ khí X-Ray" decoding="async">
                    ${cur.answered && cur.isRight ? `<div class="arc41-confirmed-stamp">CONFIRMED</div>` : ""}
                    ${cur.xrayPeekSec > 0 && !cur.answered ? `<div class="arc41-confirmed-stamp" style="border-color:#38bdf8;color:#38bdf8;font-size:14px;">👁️ X-RAY MÀU</div>` : ""}
                </div>
                ${silHintHtml}
                <div class="arc41-timer-rail"><div class="arc41-timer-fill" id="arcSilTimerFill" style="width:${Math.round((cur.remainSec / sRun.cfg.timeLimit) * 100)}%;"></div></div>
                <div class="arc41-opt-grid ${cur.options.length > 4 ? "cols-3" : ""}">
                    ${cur.options.map((w, i) => {
                        const isElim = cur.eliminated.has(Number(w.id));
                        let cls = "";
                        if (cur.answered) {
                            if (Number(w.id) === Number(cur.answer.id)) cls = "correct";
                            else if (Number(w.id) === Number(cur.pickedId)) cls = "wrong";
                        } else if (isElim) cls = "elim";
                        return `<button type="button" class="arc41-opt-btn ${cls}" data-sopt="${w.id}" ${cur.answered || isElim ? "disabled" : ""}>
                            <span class="arc41-opt-idx">${String.fromCharCode(65 + i)}</span>
                            <span class="arc41-opt-txt">${esc(getWeaponDisplayName(w))}</span>
                        </button>`;
                    }).join("")}
                </div>
            </div>
        `;

        renderPlayShell({
            mode: "silhouette",
            feverStreak: sRun.streak,
            hudMetrics: [
                ["CÂU", qStr],
                ["ĐIỂM", sRun.score.toLocaleString("vi-VN")],
                ["CHUỖI", `×${sRun.streak}`],
                ["MẠNG", livesStr],
                ["GIỜ", `${cur.remainSec.toFixed(1)}s`, "arcSilTimerTxt"],
            ],
            ref: sRun.ref,
            canHelp: !cur.answered && sRun.helpLeft > 0,
            helpLeft: sRun.helpLeft,
            helpTotal: sRun.helpTotal,
            stageInnerHtml: stageHtml,
            onHelp: () => applySilAudienceHelp(),
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : startSilRun(),
        });

        const bSilHint = document.getElementById("btnSilRevealHint");
        if (bSilHint) bSilHint.addEventListener("click", () => {
            if (sRun && sRun.current && !sRun.current.answered) {
                sRun.current.hintOpen = true;
                renderSilhouetteQuiz();
            }
        });
        document.querySelectorAll("[data-sopt]").forEach((btn) => {
            btn.addEventListener("click", () => submitSilAnswer(Number(btn.dataset.sopt)));
        });
    }

    // =========================================================================
    // GAME 03: HACK ROBCO (FALLOUT 4 PATTERN-CLUSTER GENERATOR + LOG GIÁM KHẢO)
    // =========================================================================
    const ROBCO_NOISE = "!@#$%^&*_+-=;:?/|\\.,~`";
    const ROBCO_BRK_PAIRS = [["(", ")"], ["[", "]"], ["{", "}"], ["<", ">"]];

    function calcLikeness(a, b) {
        let m = 0;
        const len = Math.min(a.length, b.length);
        for (let i = 0; i < len; i += 1) if (a[i] === b[i]) m += 1;
        return m;
    }

    // Thuật toán Fallout 4 Pattern-Cluster: >=50% từ nhiễu trùng >=2 ký tự cùng vị trí, ~35% trùng 1, <=2 từ trùng 0!
    function selectFalloutWordCluster(bank) {
        const list = pickOne(bank.lists) || bank.lists[0];
        const cleanPool = Array.from(new Set(list.filter((w) => w && w.length === bank.wordLen)));
        const need = Math.max(6, bank.wordCount - 1);
        const minHigh = Math.ceil(need * 0.55);

        // Chỉ chọn đáp án nằm trong cụm đồng vần có đủ từ trùng vị trí (>=2 & ==1), tránh chọn từ ngoại lai!
        const scoredCandidates = cleanPool.map((cand) => {
            let cHigh = 0, cOne = 0;
            for (let i = 0; i < cleanPool.length; i += 1) {
                const w = cleanPool[i];
                if (w === cand) continue;
                const l = calcLikeness(w, cand);
                if (l >= 2) cHigh += 1;
                else if (l === 1) cOne += 1;
            }
            return { w: cand, cHigh, cOne };
        });
        let validAnswers = scoredCandidates.filter((x) => x.cHigh >= minHigh && (x.cHigh + x.cOne) >= need - 1);
        if (!validAnswers.length) validAnswers = scoredCandidates.filter((x) => x.cHigh >= Math.ceil(need * 0.5));
        if (!validAnswers.length) validAnswers = scoredCandidates.slice().sort((a, b) => (b.cHigh * 3 + b.cOne) - (a.cHigh * 3 + a.cOne)).slice(0, 6);

        const answer = (pickOne(validAnswers) || { w: cleanPool[0] }).w;
        const others = shuffle(cleanPool.filter((w) => w !== answer));

        const gHigh = others.filter((w) => calcLikeness(w, answer) >= 2);
        const gOne  = others.filter((w) => calcLikeness(w, answer) === 1);
        const gZero = others.filter((w) => calcLikeness(w, answer) === 0);

        const wantHigh = Math.ceil(need * 0.55);
        const wantOne  = Math.round(need * 0.35);
        const picked = [];
        const used = new Set([answer]);
        const take = (arr, limit) => {
            for (let i = 0; i < arr.length && picked.length < need && limit > 0; i += 1) {
                if (!used.has(arr[i])) { used.add(arr[i]); picked.push(arr[i]); limit -= 1; }
            }
        };
        take(gHigh, wantHigh);
        take(gOne, wantOne);
        take(gZero, Math.min(1, need - picked.length));
        take(gHigh, need);
        take(gOne, need);
        take(gZero, Math.min(2, need - picked.length));
        if (picked.length < need) take(gZero, need);

        return { answer, words: shuffle([answer].concat(picked)) };
    }

    function buildRobcoBoard(diffKey, noBrackets = false) {
        const bank = HACK_BANKS[diffKey] || HACK_BANKS.advanced;
        const { answer, words } = selectFalloutWordCluster(bank);
        const totalRows = 32;
        const rowWidth = Math.max(12, bank.wordLen + 4);
        const rowSlots = Array.from({ length: totalRows }, () => ({ tokens: [] }));

        const wordRowIdx = shuffle(Array.from({ length: totalRows }, (_, i) => i)).slice(0, words.length);
        const wordRowMap = new Map();
        wordRowIdx.forEach((r, i) => wordRowMap.set(r, words[i]));

        // Đảm bảo luôn có >= 4 cặp ngoặc rác hợp lệ (trừ khi bật Mod 🚫 Cấm Ngoặc Rác)
        const availForBrk = shuffle(Array.from({ length: totalRows }, (_, i) => i).filter((r) => !wordRowMap.has(r)));
        const brkTarget = noBrackets ? 0 : Math.max(4, bank.bracketCount);
        const brkRowSet = new Set(availForBrk.slice(0, Math.min(availForBrk.length, brkTarget)));

        const randNoise = (n) => {
            let s = "";
            for (let i = 0; i < n; i += 1) s += ROBCO_NOISE[Math.floor(Math.random() * ROBCO_NOISE.length)];
            return s;
        };

        let brkId = 0;
        const baseAddr = 0xF400 + Math.floor(Math.random() * 48) * 16;
        for (let r = 0; r < totalRows; r += 1) {
            const addr = `0x${(baseAddr + r * 12).toString(16).toUpperCase()}`;
            const toks = [];
            if (wordRowMap.has(r)) {
                const w = wordRowMap.get(r);
                const leftPad = Math.floor(Math.random() * Math.max(1, rowWidth - w.length));
                const rightPad = Math.max(0, rowWidth - w.length - leftPad);
                if (leftPad > 0) toks.push({ type: "noise", text: randNoise(leftPad) });
                toks.push({ type: "word", text: w, used: false, removed: false });
                if (rightPad > 0) toks.push({ type: "noise", text: randNoise(rightPad) });
            } else if (brkRowSet.has(r)) {
                const [op, cl] = pickOne(ROBCO_BRK_PAIRS);
                const innerLen = 1 + Math.floor(Math.random() * 4);
                const brkText = op + randNoise(innerLen) + cl;
                const leftPad = Math.floor(Math.random() * Math.max(1, rowWidth - brkText.length));
                const rightPad = Math.max(0, rowWidth - brkText.length - leftPad);
                if (leftPad > 0) toks.push({ type: "noise", text: randNoise(leftPad) });
                toks.push({ type: "bracket", id: brkId += 1, text: brkText, used: false });
                if (rightPad > 0) toks.push({ type: "noise", text: randNoise(rightPad) });
            } else {
                toks.push({ type: "noise", text: randNoise(rowWidth) });
            }
            rowSlots[r] = { addr, tokens: toks };
        }
        return { bank, answer, words, rows: rowSlots };
    }

    function initHackGame(overrideCfg = null) {
        if (hackTimer) { clearInterval(hackTimer); hackTimer = null; }
        const isCamp = Boolean(overrideCfg && activeCampaignCtx);
        const endless = isCamp ? false : Boolean((overrideCfg && overrideCfg.endless) || hCfg.modEndless);
        const useClock = overrideCfg ? Boolean(overrideCfg.useClock) : Boolean(hCfg.modClock90 || endless);
        const timeLimit = overrideCfg ? (overrideCfg.timeLimit || 150) : (endless ? 120 : 90);
        const intAssist = overrideCfg ? Boolean(overrideCfg.intAssist) : Boolean(hCfg.modIntAssist);
        const noBrackets = overrideCfg ? Boolean(overrideCfg.noBrackets) : Boolean(hCfg.modNoBrackets);
        const stages = (overrideCfg && Array.isArray(overrideCfg.stages) && overrideCfg.stages.length)
            ? overrideCfg.stages.slice()
            : [hCfg.diff || "advanced"];
        const stageIdx = (overrideCfg && overrideCfg.stageIdx) || 0;
        const diffKey = stages[stageIdx] || "advanced";
        const board = buildRobcoBoard(diffKey, noBrackets);
        const maxAttempts = (overrideCfg && overrideCfg.attempts) ? overrideCfg.attempts : 4;

        hackRef = ElmoAudienceEngine.pickReferee(board.bank.tier);
        hackHelpUsed = false;
        hackState = {
            stages, stageIdx, diffKey,
            bank: board.bank, answer: board.answer, rows: board.rows,
            attempts: maxAttempts, maxAttempts,
            status: "playing",
            endless,
            chainWins: (overrideCfg && overrideCfg.chainWins) || 0,
            useClock,
            timeLeft: (overrideCfg && overrideCfg.carryTime) ? overrideCfg.carryTime : timeLimit,
            timeLimit,
            freezeSec: 0,
            intAssist,
            noBrackets,
            revealedMask: Array(board.answer.length).fill("_"),
            hasRevealedPos: false,
            logs: [
                { txt: `ROBCO TERMLINK // ${board.bank.label.toUpperCase()}`, ref: false },
                { txt: `> [${hackRef.name.toUpperCase()}]: ${hackRef.line}`, ref: true },
            ],
        };
        renderHackGame();

        if (hackState.useClock) {
            hackTimer = setInterval(() => {
                if (currentView !== "play" || activeMode !== "hack" || !hackState || hackState.status !== "playing") {
                    clearInterval(hackTimer); hackTimer = null; return;
                }
                if (arcadePaused || cutInActive) return;
                if (hackState.freezeSec > 0) {
                    hackState.freezeSec = Math.max(0, hackState.freezeSec - 1);
                    const clk = document.getElementById("arcHackClockHud");
                    if (clk) clk.textContent = `❄️ ${hackState.timeLeft}s`;
                    return;
                }
                hackState.timeLeft = Math.max(0, hackState.timeLeft - 1);
                const clk = document.getElementById("arcHackClockHud");
                if (clk) clk.textContent = `${hackState.timeLeft}s`;
                if (hackState.timeLeft <= 0) finishHackRun(false, "Hết thời gian truy nhập Terminal!");
            }, 1000);
        }
    }

    function pickRobcoWord(wordText, freeProbe = false) {
        if (arcadePaused || cutInActive || !hackState || hackState.status !== "playing") return;
        let tok = null;
        hackState.rows.forEach((r) => r.tokens.forEach((t) => { if (t.type === "word" && t.text === wordText) tok = t; }));
        if (!tok || tok.used || tok.removed) return;
        tok.used = true;
        if (wordText === hackState.answer) {
            hackState.logs.unshift({ txt: `> ${wordText} · EXACT MATCH! ACCESS GRANTED.`, ref: false });
            playMiniTone(true);
            finishHackRun(true);
            return;
        }
        const like = calcLikeness(wordText, hackState.answer);
        if (!freeProbe) {
            hackState.attempts = Math.max(0, hackState.attempts - 1);
            playMiniTone(false);
        }
        hackState.logs.unshift({ txt: `> ${wordText} · Entry denied · Likeness=${like}/${hackState.answer.length}${freeProbe ? " (Dò miễn phí)" : ""}`, ref: false });
        if (hackState.attempts <= 0) {
            finishHackRun(false, `Khóa Terminal! Mật khẩu: ${hackState.answer}`);
            return;
        }
        renderHackGame();
    }

    function pickRobcoBracket(brkId) {
        if (arcadePaused || cutInActive || !hackState || hackState.status !== "playing") return;
        let tok = null;
        hackState.rows.forEach((r) => r.tokens.forEach((t) => { if (t.type === "bracket" && t.id === brkId) tok = t; }));
        if (!tok || tok.used) return;
        tok.used = true;
        const remDecoys = [];
        hackState.rows.forEach((r) => r.tokens.forEach((t) => {
            if (t.type === "word" && !t.used && !t.removed && t.text !== hackState.answer) remDecoys.push(t);
        }));
        if (hackState.attempts < hackState.maxAttempts && Math.random() < 0.34) {
            hackState.attempts = hackState.maxAttempts;
            hackState.logs.unshift({ txt: `> ${tok.text} · Allowance replenished!`, ref: false });
        } else if (remDecoys.length > 0) {
            const victim = pickOne(remDecoys);
            victim.removed = true;
            hackState.logs.unshift({ txt: `> ${tok.text} · Dud removed (${victim.text}).`, ref: false });
        } else {
            hackState.attempts = hackState.maxAttempts;
            hackState.logs.unshift({ txt: `> ${tok.text} · Allowance replenished!`, ref: false });
        }
        playMiniTone(true);
        renderHackGame();
    }

    function applyHackAudienceHelp() {
        if (cutInActive || arcadePaused || hackHelpUsed || !hackState || hackState.status !== "playing") return;
        hackHelpUsed = true;
        const hs = hackState;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        const slot = getAssistSlotForGroup(help.group.id);
        const tags = [
            ["💥 NỔ BAY 50% TỪ GIẢ", "Nổ Bay 50% Từ Giả"],
            ["🔓 LỘ 2 KÝ TỰ ĐÚNG VỊ TRÍ", "Lộ 2 Ký Tự Đúng"],
            ["🔄 HỒI FULL LƯỢT + DÒ 1 TỪ", "Hồi Lượt & Dò Tự Động"],
            ["⏳ DỪNG GIỜ 20S + SÁNG NGOẶC", "Dừng Giờ & Soi Ngoặc"],
        ];
        help.shortTag = tags[slot][0];
        help.cutInLabel = tags[slot][1];

        showSkillCutIn(help, () => {
            if (!hackState || hackState !== hs || hs.status !== "playing") return;
            const decoys = [];
            hs.rows.forEach((r) => r.tokens.forEach((t) => {
                if (t.type === "word" && !t.used && !t.removed && t.text !== hs.answer) decoys.push(t);
            }));
            if (slot === 0) {
                const half = Math.max(2, Math.ceil(decoys.length * 0.5));
                shuffle(decoys).slice(0, half).forEach((t) => { t.removed = true; });
                hs.logs.unshift({ txt: `> [${help.name.toUpperCase()}]: Đã nổ bay ${Math.min(half, decoys.length)} từ giả!`, ref: true });
            } else if (slot === 1) {
                const unrev = [];
                for (let i = 0; i < hs.answer.length; i += 1) if (hs.revealedMask[i] === "_") unrev.push(i);
                shuffle(unrev).slice(0, 2).forEach((idx) => { hs.revealedMask[idx] = hs.answer[idx]; });
                hs.hasRevealedPos = true;
                hs.logs.unshift({ txt: `> [${help.name.toUpperCase()}]: Lộ vị trí mật mã: ${hs.revealedMask.join(" ")}`, ref: true });
            } else if (slot === 2) {
                hs.attempts = hs.maxAttempts;
                const probe = pickOne(decoys);
                if (probe) {
                    hs.logs.unshift({ txt: `> [${help.name.toUpperCase()}]: Hồi full lượt & dò miễn phí [${probe.text}]!`, ref: true });
                    pickRobcoWord(probe.text, true);
                    return;
                }
                hs.logs.unshift({ txt: `> [${help.name.toUpperCase()}]: Đã hồi đầy ${hs.maxAttempts} lượt thử!`, ref: true });
            } else {
                hs.freezeSec = Math.max(hs.freezeSec, 20);
                hs.intAssist = true;
                hs.logs.unshift({ txt: `> [${help.name.toUpperCase()}]: Đóng băng đồng hồ 20s & bật sáng toàn bộ cặp ngoặc!`, ref: true });
            }
            renderHackGame();
        });
    }

    function finishHackRun(won, reason = "") {
        if (!hackState || hackState.status !== "playing") return;
        if (hackTimer) { clearInterval(hackTimer); hackTimer = null; }

        if (won && hackState.stageIdx + 1 < hackState.stages.length) {
            const nextIdx = hackState.stageIdx + 1;
            const carryTime = hackState.timeLeft;
            const stgs = hackState.stages;
            notify(`Bẻ xong lớp ${nextIdx}/${stgs.length}! Đang tải Terminal kế tiếp...`);
            setTimeout(() => initHackGame({
                stages: stgs, stageIdx: nextIdx,
                useClock: hackState.useClock, timeLimit: hackState.timeLimit, carryTime,
                attempts: hackState.maxAttempts, intAssist: hackState.intAssist,
                noBrackets: hackState.noBrackets, endless: false,
            }), 650);
            return;
        }

        if (won && hackState.endless) {
            const nextWins = hackState.chainWins + 1;
            dailyState.bestHackWins = Math.max(dailyState.bestHackWins || 0, nextWins);
            saveDailyState(dailyState);
            computeLeaderboardData("hack", true);
            recordAch("arcade_total_correct", 1);
            recordAch("hack_win", {
                diff: hackState.diffKey,
                expertPlus: hackState.diffKey === "expert" || hackState.diffKey === "master",
                master: hackState.diffKey === "master",
            });
            showScoreFloatPop(`MÁY #${nextWins} PHÁ XONG! +30s`, "#4ade80");
            const nextDiff = nextWins >= 6 ? "master" : (nextWins >= 4 ? "expert" : (nextWins >= 2 ? "advanced" : "novice"));
            const carryTime = Math.min(180, hackState.timeLeft + 30);
            setTimeout(() => initHackGame({
                stages: [nextDiff], stageIdx: 0,
                useClock: true, timeLimit: 120, carryTime,
                attempts: 4, intAssist: hackState.intAssist,
                noBrackets: hackState.noBrackets, endless: true, chainWins: nextWins,
            }), 700);
            return;
        }

        hackState.status = won ? "won" : "lost";
        if (reason) hackState.logs.unshift({ txt: `> ${reason}`, ref: false });
        recordAch("arcade_play", "robco_hack");
        if (won) {
            dailyState.bestHackWins = Math.max(dailyState.bestHackWins || 0, (dailyState.bestHackWins || 0) + 1);
            saveDailyState(dailyState);
            computeLeaderboardData("hack", true);
            recordAch("arcade_total_correct", 1);
            recordAch("hack_win", {
                diff: hackState.diffKey,
                expertPlus: hackState.diffKey === "expert" || hackState.diffKey === "master",
                master: hackState.diffKey === "master",
            });
            ElmoAudienceEngine.setRefereeMood(hackRef, "win");
            hackState.logs.unshift({ txt: `> [${hackRef.name.toUpperCase()}]: ${hackRef.line}`, ref: true });
            if (activeCampaignCtx) {
                const rank = hackState.attempts >= 3 ? "S" : "A";
                setTimeout(() => finishCampaignStage(true, rank, hackState.attempts * 450), 800);
                renderHackGame();
                return;
            }
            claimDailyReward(`Hack RobCo (${hackState.bank.label})`);
        } else {
            ElmoAudienceEngine.setRefereeMood(hackRef, "lose");
            hackState.logs.unshift({ txt: `> [${hackRef.name.toUpperCase()}]: ${hackRef.line}`, ref: true });
            if (activeCampaignCtx) {
                setTimeout(() => finishCampaignStage(false, "B", 0), 900);
                renderHackGame();
                return;
            }
            if (hackState.endless && hackState.chainWins >= 2) {
                claimDailyReward(`Hack RobCo Liên Hoàn (${hackState.chainWins} máy)`);
            }
        }
        renderHackGame();
    }

    function renderHackGame() {
        if (!hackState) return;
        const hs = hackState;
        const leftRows = hs.rows.slice(0, 16);
        const rightRows = hs.rows.slice(16, 32);
        const renderRow = (r) => {
            const inner = r.tokens.map((t) => {
                if (t.type === "noise") return `<span>${esc(t.text)}</span>`;
                if (t.type === "word") {
                    if (t.removed) return `<span style="opacity:0.28;">${".".repeat(t.text.length)}</span>`;
                    return `<button type="button" class="arc41-crt-word" data-hword="${esc(t.text)}" ${t.used || hs.status !== "playing" ? "disabled" : ""}>${esc(t.text)}</button>`;
                }
                if (t.used) return `<span style="opacity:0.28;">${".".repeat(t.text.length)}</span>`;
                return `<button type="button" class="arc41-crt-brk ${hs.intAssist ? "int-glow" : ""}" data-hbrk="${t.id}" ${hs.status !== "playing" ? "disabled" : ""}>${esc(t.text)}</button>`;
            }).join("");
            return `<div class="arc41-crt-row"><span class="arc41-crt-addr">${r.addr}</span><span>${inner}</span></div>`;
        };

        const attSquares = Array.from({ length: hs.maxAttempts }, (_, i) =>
            `<span class="arc41-crt-att-sq ${i >= hs.attempts ? "lost" : ""}"></span>`
        ).join("");

        const maskBanner = hs.hasRevealedPos
            ? `<div style="padding:4px 8px;background:#072410;border:1.5px solid #facc15;color:#fde047;font-size:12.5px;font-weight:900;letter-spacing:0.15em;">🔓 ${esc(hs.revealedMask.join(" "))}</div>`
            : "";

        const endBanner = hs.status !== "playing" && !activeCampaignCtx ? `
            <div style="margin-top:8px;padding-top:8px;border-top:2px solid #22c55e;display:flex;flex-wrap:wrap;gap:8px;">
                <button type="button" class="arc41-cta-main" id="btnHackAgain"><span>↻ MÁY MỚI</span></button>
                <button type="button" class="arc41-cta-sec" id="btnHackHub"><span>← SẢNH</span></button>
            </div>` : "";

        const stageHtml = `
            <div class="arc41-crt-stage">
                <div class="arc41-crt-shell">
                    <div class="arc41-crt-hex-wrap">
                        <div>${leftRows.map(renderRow).join("")}</div>
                        <div>${rightRows.map(renderRow).join("")}</div>
                    </div>
                    <div class="arc41-crt-side">
                        <div>
                            <div style="font-size:12px;font-weight:900;border-bottom:1px solid #22c55e;padding-bottom:4px;margin-bottom:5px;">
                                ROBCO INDUSTRIES · ${esc(hs.bank.label.toUpperCase())}
                            </div>
                            <div style="font-size:11.5px;margin-bottom:5px;">
                                LƯỢT THỬ (${hs.attempts}/${hs.maxAttempts}): <span class="arc41-crt-att-blocks">${attSquares}</span>
                            </div>
                            ${maskBanner}
                            <div class="arc41-crt-logs" style="margin-top:6px;">
                                ${hs.logs.slice(0, 16).map((l) => `<div class="${l.ref ? "arc41-crt-log-ref" : ""}">${esc(l.txt)}</div>`).join("")}
                            </div>
                        </div>
                        ${endBanner}
                    </div>
                </div>
            </div>
        `;

        const hudMetrics = [
            ["CẤP", hs.bank.label],
            ["LƯỢT", `${hs.attempts}/${hs.maxAttempts}`],
        ];
        if (hs.endless) hudMetrics.push(["CHUỖI MÁY", `${hs.chainWins} ♾️`]);
        else if (hs.stages.length > 1) hudMetrics.push(["LỚP", `${hs.stageIdx + 1}/${hs.stages.length}`]);
        if (hs.useClock) hudMetrics.push(["GIỜ", `${hs.timeLeft}s`, "arcHackClockHud"]);

        renderPlayShell({
            mode: "hack",
            feverStreak: hs.endless ? hs.chainWins : 0,
            hudMetrics,
            ref: null, // Giám khảo in thẳng vào CRT Terminal Log bên phải -> 0% che chữ!
            canHelp: hs.status === "playing" && !hackHelpUsed,
            helpLeft: hackHelpUsed ? 0 : 1,
            helpTotal: 1,
            stageInnerHtml: stageHtml,
            onHelp: () => applyHackAudienceHelp(),
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : initHackGame(),
        });

        document.querySelectorAll("[data-hword]").forEach((btn) => {
            btn.addEventListener("click", () => pickRobcoWord(btn.dataset.hword));
        });
        document.querySelectorAll("[data-hbrk]").forEach((btn) => {
            btn.addEventListener("click", () => pickRobcoBracket(Number(btn.dataset.hbrk)));
        });
        const ba = document.getElementById("btnHackAgain"); if (ba) ba.addEventListener("click", () => initHackGame());
        const bh = document.getElementById("btnHackHub"); if (bh) bh.addEventListener("click", () => returnToHub());
    }

    // =========================================================================
    // GAME 04: LẬT THẺ CHIBI (FIT 1366x768 @ 100% + GỌN/CHUẨN/LỚN + ELMO CREST)
    // =========================================================================
    const MEM_SCALE_FACTORS = { compact: 0.84, normal: 1.0, large: 1.14 };

    function getFilteredMemoryDolls(poolKey) {
        const base = MEMORY_CHIBI_DOLLS;
        if (poolKey === "gfl2") {
            const p = base.filter((d) => String(d.universe || "").toLowerCase() === "gfl2");
            return p.length >= 12 ? p : base;
        }
        if (poolKey === "gfl1") {
            const p = base.filter((d) => String(d.universe || "").toLowerCase() === "gfl1");
            return p.length >= 12 ? p : base;
        }
        return base;
    }

    function initMemoryGame(overrideCfg = null) {
        if (memTimer) { clearInterval(memTimer); memTimer = null; }
        memLock = false;
        const isCamp = Boolean(overrideCfg && activeCampaignCtx);
        const modEndless = isCamp ? false : Boolean((overrideCfg && overrideCfg.modEndless) || mCfg.modEndless);
        const modGhostShuffle = isCamp ? false : Boolean((overrideCfg && overrideCfg.modGhostShuffle) || mCfg.modGhostShuffle);
        const modThreeStrikes = isCamp ? false : Boolean((overrideCfg && overrideCfg.modThreeStrikes) || mCfg.modThreeStrikes);

        const sizeKey = (overrideCfg && overrideCfg.sizeKey) || mCfg.sizeKey || "4x4";
        const poolKey = (overrideCfg && overrideCfg.pool) || mCfg.pool || "gfl2";
        const floor = (overrideCfg && overrideCfg.floor) || 1;
        const totalScore = (overrideCfg && overrideCfg.totalScore) || 0;
        const dims = sizeKey === "3x4" ? { cols: 4, rows: 3, pairs: 6, tier: "easy", maxMoves: 0 }
            : (sizeKey === "4x6" ? { cols: 6, rows: 4, pairs: 12, tier: "hard", maxMoves: 28 }
            : { cols: 4, rows: 4, pairs: 8, tier: "normal", maxMoves: 0 });
        const maxMoves = (overrideCfg && overrideCfg.maxMoves != null) ? overrideCfg.maxMoves : (modEndless ? 0 : dims.maxMoves);
        const previewMs = (overrideCfg && overrideCfg.previewMs) ? overrideCfg.previewMs : 0;

        const pool = getFilteredMemoryDolls(poolKey);
        const chosen = shuffle(pool).slice(0, dims.pairs);
        const cards = shuffle(chosen.concat(chosen)).map((d, idx) => ({
            uid: idx, dollId: d.id, name: d.name, chibi: pickLocalChibi(d, false),
            flipped: previewMs > 0, matched: false, linkTag: -1,
        }));

        memRef = ElmoAudienceEngine.pickReferee(dims.tier);
        memHelpUsed = false;
        memState = {
            sizeKey, poolKey, cols: dims.cols, rows: dims.rows, pairs: dims.pairs,
            maxMoves, moves: 0, matched: 0, combo: 0, bestCombo: 0,
            floor, score: totalScore,
            modMult: getModifierScoreMult("memory"),
            modEndless, modGhostShuffle, modThreeStrikes,
            strikesLeft: modThreeStrikes ? 3 : 0,
            ghostMissCount: 0,
            freeMissCharges: 0,
            xrayActive: false,
            startedAt: Date.now(), pausedMs: 0, pauseMark: 0, elapsedMs: 0,
            firstIdx: -1, status: "playing", cards,
        };
        renderMemoryGame();

        if (previewMs > 0) {
            memLock = true;
            setTimeout(() => {
                if (!memState || memState.status !== "playing") return;
                memState.cards.forEach((c) => { if (!c.matched) c.flipped = false; });
                memLock = false;
                memState.startedAt = Date.now();
                renderMemoryGame();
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
        }, 120);
    }

    function flipMemoryCard(idx) {
        if (memLock || arcadePaused || cutInActive || !memState || memState.status !== "playing" || memState.xrayActive) return;
        const c = memState.cards[idx];
        if (!c || c.flipped || c.matched) return;
        c.flipped = true;
        if (memState.firstIdx < 0) {
            memState.firstIdx = idx;
            renderMemoryGame();
            return;
        }
        const first = memState.cards[memState.firstIdx];
        const prevIdx = memState.firstIdx;
        memState.firstIdx = -1;
        memState.moves += 1;

        if (first.dollId === c.dollId) {
            const prevFev = getFeverInfo(memState.combo).level;
            first.matched = true; c.matched = true;
            first.linkTag = -1; c.linkTag = -1;
            memState.matched += 1;
            memState.combo += 1;
            if (memState.combo > memState.bestCombo) memState.bestCombo = memState.combo;
            const nextFev = getFeverInfo(memState.combo);
            if (nextFev.level > prevFev) playFeverTriggerSfx(nextFev.level);
            const pts = Math.round((100 + memState.combo * 25) * nextFev.mult * memState.modMult);
            memState.score += pts;
            playMiniTone(true);
            showScoreFloatPop(`+${pts}Đ${nextFev.level > 0 ? " 🔥" : ""}`, nextFev.level >= 2 ? "#ff6b2b" : "#f472b6");
            if (memState.combo >= 3) ElmoAudienceEngine.setRefereeMood(memRef, "streak");
            renderMemoryGame();
            if (memState.matched >= memState.pairs) { finishMemoryRun(true); return; }
        } else {
            // Kiểm tra Khiên 3 Lượt Miễn Phí
            if (memState.freeMissCharges > 0) {
                memState.freeMissCharges -= 1;
                memState.moves = Math.max(0, memState.moves - 1);
                showExImpactPill(`🛡️ LƯỢT MIỄN PHÍ (CÒN ${memState.freeMissCharges})`, "#38bdf8");
            } else {
                memState.combo = 0;
                if (memState.modThreeStrikes) {
                    memState.strikesLeft = Math.max(0, memState.strikesLeft - 1);
                }
                if (memState.modGhostShuffle) {
                    memState.ghostMissCount += 1;
                }
            }
            playMiniTone(false);
            memLock = true;
            renderMemoryGame();
            setTimeout(() => {
                if (!memState) return;
                if (!memState.cards[prevIdx].matched) memState.cards[prevIdx].flipped = false;
                if (!memState.cards[idx].matched) memState.cards[idx].flipped = false;

                // 🔀 Xáo Trộn Bóng Ma: sai 3 lần đổi chỗ 2 cặp chưa ghép!
                if (memState.modGhostShuffle && memState.ghostMissCount >= 3) {
                    memState.ghostMissCount = 0;
                    const unmIdx = [];
                    memState.cards.forEach((card, ci) => { if (!card.matched) unmIdx.push(ci); });
                    if (unmIdx.length >= 4) {
                        const pick4 = shuffle(unmIdx).slice(0, 4);
                        const tmp0 = memState.cards[pick4[0]];
                        memState.cards[pick4[0]] = memState.cards[pick4[1]];
                        memState.cards[pick4[1]] = tmp0;
                        const tmp1 = memState.cards[pick4[2]];
                        memState.cards[pick4[2]] = memState.cards[pick4[3]];
                        memState.cards[pick4[3]] = tmp1;
                        showExImpactPill("🔀 BÓNG MA ĐỔI CHỖ 2 CẶP!", "#a855f7");
                    }
                }

                memLock = false;
                if (memState.modThreeStrikes && memState.strikesLeft <= 0) {
                    finishMemoryRun(false);
                    return;
                }
                if (memState.maxMoves > 0 && memState.moves >= memState.maxMoves && memState.matched < memState.pairs) {
                    finishMemoryRun(false);
                    return;
                }
                renderMemoryGame();
            }, 620);
        }
    }

    function applyMemoryAudienceHelp() {
        if (cutInActive || arcadePaused || memHelpUsed || !memState || memState.status !== "playing") return;
        memHelpUsed = true;
        const ms = memState;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        const slot = getAssistSlotForGroup(help.group.id);
        const tags = [
            ["🧲 NAM CHÂM ĐÔI (GHÉP 2 CẶP)", "Nam Châm Đôi"],
            ["👁️ X-RAY TOÀN BÀN 3.5S", "X-Ray Toàn Bàn"],
            ["✨ LIÊN KẾT MÀU 3 CẶP", "Liên Kết Màu"],
            ["🛡️ 3 LƯỢT MIỄN PHÍ", "3 Lượt Miễn Phí"],
        ];
        help.shortTag = tags[slot][0];
        help.cutInLabel = tags[slot][1];

        showSkillCutIn(help, () => {
            if (!memState || memState !== ms || ms.status !== "playing") return;
            const byId = new Map();
            ms.cards.forEach((c) => {
                if (!c.matched) {
                    if (!byId.has(c.dollId)) byId.set(c.dollId, []);
                    byId.get(c.dollId).push(c);
                }
            });
            const pairsList = shuffle(Array.from(byId.values()).filter((p) => p.length >= 2));

            if (slot === 0) {
                // 🧲 Nam Châm Đôi: tự ghép liền 2 cặp + cộng Fever!
                pairsList.slice(0, 2).forEach((pair) => {
                    pair[0].flipped = true; pair[0].matched = true;
                    pair[1].flipped = true; pair[1].matched = true;
                    ms.matched += 1;
                    ms.combo += 1;
                    if (ms.combo > ms.bestCombo) ms.bestCombo = ms.combo;
                    ms.score += Math.round(140 * getFeverInfo(ms.combo).mult * ms.modMult);
                });
                ms.firstIdx = -1;
                if (ms.matched >= ms.pairs) { finishMemoryRun(true); return; }
            } else if (slot === 1) {
                // 👁️ X-Ray Toàn Bàn 3.5s
                ms.xrayActive = true;
                ms.firstIdx = -1;
                ms.cards.forEach((c) => { if (!c.matched) c.flipped = true; });
                renderMemoryGame();
                setTimeout(() => {
                    if (!memState || memState !== ms || ms.status !== "playing") return;
                    ms.cards.forEach((c) => { if (!c.matched) c.flipped = false; });
                    ms.xrayActive = false;
                    renderMemoryGame();
                }, 3500);
                return;
            } else if (slot === 2) {
                // ✨ Liên Kết Màu 3 cặp
                pairsList.slice(0, 3).forEach((pair, tagIdx) => {
                    pair[0].linkTag = tagIdx;
                    pair[1].linkTag = tagIdx;
                });
            } else {
                // 🛡️ 3 Lượt Miễn Phí
                ms.freeMissCharges += 3;
            }
            renderMemoryGame();
        });
    }

    function finishMemoryRun(won) {
        if (!memState || memState.status !== "playing") return;
        if (memTimer) { clearInterval(memTimer); memTimer = null; }

        if (won && memState.modEndless) {
            const nextFloor = memState.floor + 1;
            const bonus = Math.round(300 * memState.modMult);
            const nextScore = memState.score + bonus;
            if (!dailyState.bestMemMs || memState.elapsedMs < dailyState.bestMemMs) {
                dailyState.bestMemMs = memState.elapsedMs;
                saveDailyState(dailyState);
                computeLeaderboardData("memory", true);
            }
            playMiniTone(true);
            showScoreFloatPop(`TẦNG ${memState.floor} XONG! +${bonus}Đ`, "#facc15");
            recordAch("arcade_total_correct", memState.pairs);
            recordAch("memory_win", { moves: memState.moves, sizeKey: memState.sizeKey, isFreeplay: !activeCampaignCtx });
            setTimeout(() => initMemoryGame({
                pool: memState.poolKey, sizeKey: memState.sizeKey,
                floor: nextFloor, totalScore: nextScore,
                modEndless: true, modGhostShuffle: memState.modGhostShuffle, modThreeStrikes: memState.modThreeStrikes,
            }), 850);
            return;
        }

        memState.status = won ? "won" : "lost";
        recordAch("arcade_play", "chibi_memory");
        if (won) {
            playMiniTone(true);
            recordAch("arcade_total_correct", memState.pairs);
            recordAch("memory_win", { moves: memState.moves, sizeKey: memState.sizeKey, isFreeplay: !activeCampaignCtx });
            if (!dailyState.bestMemMs || memState.elapsedMs < dailyState.bestMemMs) {
                dailyState.bestMemMs = memState.elapsedMs;
                saveDailyState(dailyState);
                computeLeaderboardData("memory", true);
            }
            ElmoAudienceEngine.setRefereeMood(memRef, "win");
            if (activeCampaignCtx) {
                const rank = memState.moves <= memState.pairs + 6 ? "S" : "A";
                setTimeout(() => finishCampaignStage(true, rank, memState.score || Math.max(500, 3000 - Math.round(memState.elapsedMs / 25))), 750);
                renderMemoryGame();
                return;
            }
            claimDailyReward(`Lật Thẻ Chibi (${(memState.elapsedMs / 1000).toFixed(1)}s)`);
        } else {
            playMiniTone(false);
            ElmoAudienceEngine.setRefereeMood(memRef, "lose");
            if (activeCampaignCtx) {
                setTimeout(() => finishCampaignStage(false, "B", 0), 800);
                renderMemoryGame();
                return;
            }
            if (memState.modEndless && memState.floor >= 2) {
                claimDailyReward(`Lật Thẻ Vô Tận (Tầng ${memState.floor})`);
            }
        }
        renderMemoryGame();
    }

    function renderMemoryGame() {
        if (!memState) return;
        const ms = memState;
        const scaleVal = MEM_SCALE_FACTORS[memScalePref] || 1.0;

        if (ms.status !== "playing" && !activeCampaignCtx) {
            renderPlayShell({
                mode: "memory",
                hudMetrics: [["CẶP", `${ms.matched}/${ms.pairs}`], ["GIỜ", `${(ms.elapsedMs / 1000).toFixed(1)}s`]],
                ref: memRef, hideFab: true,
                stageInnerHtml: `<div class="arc41-res-wrap"><div class="arc41-res-card">
                    <div class="arc41-hud-badge">${ms.status === "won" ? "HOÀN TẤT BÀN THẺ CHIBI" : "HẾT LƯỢT / MẠNG"}</div>
                    <div class="arc41-res-rank">${ms.modEndless ? `TẦNG ${ms.floor}` : (ms.status === "won" ? `${(ms.elapsedMs / 1000).toFixed(1)}s` : "THẤT BẠI")}</div>
                    <div class="arc41-res-grid">
                        <div class="arc41-res-kv">CẶP ĐÚNG<strong>${ms.matched}/${ms.pairs}</strong></div>
                        <div class="arc41-res-kv">SỐ LƯỢT<strong>${ms.moves}</strong></div>
                        <div class="arc41-res-kv">ĐIỂM<strong>${ms.score.toLocaleString("vi-VN")}</strong></div>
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

        const cardsHtml = ms.cards.map((c, idx) => {
            const linkCls = !c.matched && c.linkTag >= 0 ? `link-${c.linkTag}` : "";
            return `
                <button type="button" class="arc41-mem-card ${c.flipped ? "flipped" : ""} ${c.matched ? "matched" : ""} ${linkCls}" data-mcard="${idx}" aria-label="Thẻ ${idx + 1}">
                    <div class="arc41-mem-face arc41-mem-back">
                        <img class="arc41-mem-crest" src="${esc(ARC_ICONS.elmo_crest)}" alt="MBV Elmo" decoding="async">
                    </div>
                    <div class="arc41-mem-face arc41-mem-front">
                        <img src="${esc(c.chibi)}" alt="${esc(c.name)}" decoding="async">
                        <span>${esc(c.name)}</span>
                    </div>
                </button>
            `;
        }).join("");

        const stageHtml = `
            <div class="arc41-mem-stage" style="background-image:url('${esc(VN_BG_MAP.bg_dorm)}');">
                <div class="arc41-mem-felt">
                    <div class="arc41-mem-grid" style="grid-template-columns:repeat(${ms.cols}, auto);--mem-rows:${ms.rows};--mem-cols:${ms.cols};--mem-scale:${scaleVal};">
                        ${cardsHtml}
                    </div>
                </div>
                <div class="arc41-mem-bottom">
                    <span>CẶP: ${ms.matched}/${ms.pairs} · COMBO ×${ms.combo}${ms.modEndless ? ` · TẦNG ${ms.floor}` : ""}</span>
                    <span>
                        ${ms.freeMissCharges > 0 ? `🛡️ Miễn phí: ${ms.freeMissCharges} · ` : ""}
                        ${ms.modThreeStrikes ? `💀 Mạng: ${"❤️".repeat(ms.strikesLeft) || "💔"} · ` : ""}
                        ${ms.maxMoves > 0 ? `LƯỢT: ${ms.moves}/${ms.maxMoves}` : `LƯỢT: ${ms.moves}`}
                    </span>
                </div>
            </div>
        `;

        const sizeBtnsHtml = `
            <span style="display:inline-flex;gap:3px;align-items:center;" title="Cỡ bàn thẻ">
                ${[["compact", "Gọn"], ["normal", "Chuẩn"], ["large", "Lớn"]].map(([k, l]) =>
                    `<button type="button" class="arc41-hud-btn ${memScalePref === k ? "active" : ""}" data-mscale="${k}">${l}</button>`
                ).join("")}
            </span>
        `;

        const hudMetrics = [
            ["CẶP", `${ms.matched}/${ms.pairs}`],
            ["ĐIỂM", ms.score.toLocaleString("vi-VN")],
            ["GIỜ", `${(ms.elapsedMs / 1000).toFixed(1)}s`, "arcMemTimeHud"],
        ];
        if (ms.modThreeStrikes) hudMetrics.push(["MẠNG", "❤️".repeat(ms.strikesLeft) || "💔"]);

        renderPlayShell({
            mode: "memory",
            feverStreak: ms.combo,
            hudMetrics,
            hudExtraHtml: sizeBtnsHtml,
            ref: memRef,
            canHelp: ms.status === "playing" && !memHelpUsed && !ms.xrayActive,
            helpLeft: memHelpUsed ? 0 : 1,
            helpTotal: 1,
            stageInnerHtml: stageHtml,
            onHelp: () => applyMemoryAudienceHelp(),
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : initMemoryGame(),
        });

        document.querySelectorAll("[data-mcard]").forEach((btn) => {
            btn.addEventListener("click", () => flipMemoryCard(Number(btn.dataset.mcard)));
        });
        document.querySelectorAll("[data-mscale]").forEach((btn) => {
            btn.addEventListener("click", () => {
                memScalePref = btn.dataset.mscale;
                saveMemScale(memScalePref);
                renderMemoryGame();
            });
        });
    }

    // =========================================================================
    // GAME 05: ELMO 2048 (VẬT PHẨM ELMO/FALLOUT THẬT + FIT 1366x768 + 4 HỖ TRỢ)
    // =========================================================================
    function makeEmpty4x4() { return Array.from({ length: 4 }, () => [0, 0, 0, 0]); }
    function spawnTile2048(board, fastSpawn = false) {
        const empty = [];
        for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if (board[r][c] === 0) empty.push([r, c]);
        if (!empty.length) return null;
        const [r, c] = pickOne(empty);
        board[r][c] = fastSpawn ? (Math.random() < 0.75 ? 4 : 8) : (Math.random() < 0.88 ? 2 : 4);
        return `${r}_${c}`;
    }
    function getMaxTile2048(board) {
        let m = 0;
        for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if (board[r][c] > m) m = board[r][c];
        return m;
    }
    function canMove2048(board) {
        for (let r = 0; r < 4; r += 1) {
            for (let c = 0; c < 4; c += 1) {
                const v = board[r][c];
                if (v === 0) return true;
                if (v < 0) continue;
                if (c < 3 && board[r][c + 1] === v) return true;
                if (r < 3 && board[r + 1][c] === v) return true;
            }
        }
        return false;
    }

    function init2048Game(overrideCfg = null) {
        if (g2048Timer) { clearInterval(g2048Timer); g2048Timer = null; }
        const isCamp = Boolean(overrideCfg && activeCampaignCtx);
        const lockedCrates = overrideCfg ? (overrideCfg.lockedCrates != null ? overrideCfg.lockedCrates : 1) : (g2048Cfg.modLockedCrate ? 1 : 0);
        const targetTile = (overrideCfg && overrideCfg.targetTile) ? overrideCfg.targetTile : 2048;
        const blitzSec = overrideCfg ? (overrideCfg.blitzSec || 0) : (g2048Cfg.modBlitz120 ? 120 : 0);
        const fastSpawn = isCamp ? false : Boolean(g2048Cfg.modFastSpawn);
        const radTile = isCamp ? false : Boolean(g2048Cfg.modRadTile);

        const board = makeEmpty4x4();
        for (let k = 0; k < lockedCrates; k += 1) {
            const cells = [];
            for (let r = 1; r <= 2; r += 1) for (let c = 1; c <= 2; c += 1) if (board[r][c] === 0) cells.push([r, c]);
            if (cells.length) { const [rr, cc] = pickOne(cells); board[rr][cc] = -1; }
        }
        spawnTile2048(board, fastSpawn);
        spawnTile2048(board, fastSpawn);

        const tier = radTile || blitzSec > 0 ? "hard" : (lockedCrates > 0 ? "normal" : "easy");
        g2048Ref = ElmoAudienceEngine.pickReferee(tier);
        g2048HelpUsed = false;
        g2048 = {
            targetTile, lockedCrates, fastSpawn, radTile,
            modMult: getModifierScoreMult("2048"),
            board, score: 0, moves: 0, mergeStreak: 0,
            maxTile: getMaxTile2048(board),
            over: false, won: false,
            hammerMode: false,
            radPos: null, radMovesLeft: 0, // ☢️ Ô Phóng Xạ Hẹn Giờ 8 Nước
            timeLeft: blitzSec,
            mergedSet: new Set(),
        };
        if (radTile) assignNewRadTile(g2048);
        render2048Game();

        if (blitzSec > 0) {
            g2048Timer = setInterval(() => {
                if (currentView !== "play" || activeMode !== "2048" || !g2048 || g2048.over) {
                    clearInterval(g2048Timer); g2048Timer = null; return;
                }
                if (arcadePaused || cutInActive) return;
                g2048.timeLeft = Math.max(0, g2048.timeLeft - 1);
                const el = document.getElementById("arc2048ClockHud");
                if (el) el.textContent = `${g2048.timeLeft}s`;
                if (g2048.timeLeft <= 0) finish2048Game(g2048.maxTile >= 256);
            }, 1000);
        }
    }

    function assignNewRadTile(st) {
        const cands = [];
        for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if (st.board[r][c] > 0) cands.push(`${r}_${c}`);
        if (cands.length) {
            st.radPos = pickOne(cands);
            st.radMovesLeft = 8;
        } else {
            st.radPos = null;
            st.radMovesLeft = 0;
        }
    }

    function slideLineWithCrates(line) {
        const out = line.slice();
        let gained = 0, moved = false, mergedCount = 0;
        const mergedIdx = [];
        let start = 0;
        while (start < 4) {
            if (out[start] < 0) { start += 1; continue; }
            let end = start;
            while (end < 4 && out[end] >= 0) end += 1;
            const seg = out.slice(start, end);
            const vals = seg.filter((v) => v > 0);
            const res = [];
            for (let i = 0; i < vals.length; i += 1) {
                if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
                    const nv = vals[i] * 2;
                    res.push(nv);
                    gained += nv;
                    mergedCount += 1;
                    mergedIdx.push(start + res.length - 1);
                    i += 1;
                } else {
                    res.push(vals[i]);
                }
            }
            while (res.length < seg.length) res.push(0);
            for (let k = 0; k < seg.length; k += 1) {
                if (out[start + k] !== res[k]) moved = true;
                out[start + k] = res[k];
            }
            start = end;
        }
        return { line: out, gained, moved, mergedCount, mergedIdx };
    }

    function move2048(dir) {
        if (arcadePaused || cutInActive || !g2048 || g2048.over || g2048.hammerMode) return;
        const b = g2048.board;
        let movedAny = false, gainedTotal = 0, mergedTotal = 0;
        const mergedSet = new Set();

        for (let i = 0; i < 4; i += 1) {
            let line = [];
            for (let j = 0; j < 4; j += 1) {
                if (dir === "left") line.push(b[i][j]);
                else if (dir === "right") line.push(b[i][3 - j]);
                else if (dir === "up") line.push(b[j][i]);
                else line.push(b[3 - j][i]);
            }
            const r = slideLineWithCrates(line);
            if (r.moved) movedAny = true;
            gainedTotal += r.gained;
            mergedTotal += r.mergedCount;
            r.mergedIdx.forEach((p) => {
                if (dir === "left") mergedSet.add(`${i}_${p}`);
                else if (dir === "right") mergedSet.add(`${i}_${3 - p}`);
                else if (dir === "up") mergedSet.add(`${p}_${i}`);
                else mergedSet.add(`${3 - p}_${i}`);
            });
            for (let j = 0; j < 4; j += 1) {
                if (dir === "left") b[i][j] = r.line[j];
                else if (dir === "right") b[i][3 - j] = r.line[j];
                else if (dir === "up") b[j][i] = r.line[j];
                else b[3 - j][i] = r.line[j];
            }
        }
        if (!movedAny) return;
        g2048.moves += 1;
        g2048.mergedSet = mergedSet;

        if (mergedTotal > 0) {
            const prevFev = getFeverInfo(g2048.mergeStreak).level;
            g2048.mergeStreak += 1;
            const nextFev = getFeverInfo(g2048.mergeStreak);
            if (nextFev.level > prevFev) playFeverTriggerSfx(nextFev.level);
            const pts = Math.round(gainedTotal * nextFev.mult * g2048.modMult);
            g2048.score += pts;
            playMiniTone(true);
            if (pts >= 64) showScoreFloatPop(`+${pts}Đ${nextFev.level > 0 ? " 🔥" : ""}`, nextFev.level >= 2 ? "#ff6b2b" : "#facc15");
        } else {
            g2048.mergeStreak = 0;
        }

        // ☢️ Ô Phóng Xạ Hẹn Giờ 8 Nước
        if (g2048.radTile) {
            if (g2048.radPos && mergedSet.has(g2048.radPos)) {
                showExImpactPill("☢️ KHỬ PHÓNG XẠ +150Đ!", "#22c55e");
                g2048.score += Math.round(150 * g2048.modMult);
                assignNewRadTile(g2048);
            } else if (g2048.radPos) {
                const [rr, cc] = g2048.radPos.split("_").map(Number);
                if (b[rr][cc] <= 0) {
                    assignNewRadTile(g2048);
                } else {
                    g2048.radMovesLeft -= 1;
                    if (g2048.radMovesLeft <= 0) {
                        b[rr][cc] = -1; // Đông cứng thành Hòm Đạn!
                        playMiniTone(false);
                        showExImpactPill("☢️ RÒ RỈ -> KHÓA Ô HÒM ĐẠN!", "#ef4444");
                        assignNewRadTile(g2048);
                    }
                }
            } else {
                assignNewRadTile(g2048);
            }
        }

        spawnTile2048(b, g2048.fastSpawn);
        g2048.maxTile = getMaxTile2048(b);
        if (!activeCampaignCtx && g2048.maxTile >= 256 && !g2048._mayling256Sent) {
            g2048._mayling256Sent = true;
            recordAch("mayling_2048_free_256", g2048.maxTile);
        }
        if (g2048.maxTile >= 128) ElmoAudienceEngine.setRefereeMood(g2048Ref, "streak");

        if (activeCampaignCtx && g2048.maxTile >= g2048.targetTile) {
            finish2048Game(true);
            return;
        }
        if (!canMove2048(b)) {
            finish2048Game(g2048.maxTile >= (activeCampaignCtx ? g2048.targetTile : 256));
            return;
        }
        render2048Game();
    }

    function smash2048Cell(r, c) {
        if (!g2048 || !g2048.hammerMode) return;
        if (g2048.board[r][c] === 0) return;
        g2048.board[r][c] = 0;
        if (g2048.radPos === `${r}_${c}`) g2048.radPos = null;
        g2048.hammerMode = false;
        g2048.maxTile = getMaxTile2048(g2048.board);
        playMiniTone(true);
        showExImpactPill("🔨 ĐẬP VỠ GỌN GÀNG!", "#ef4444");
        render2048Game();
    }

    function apply2048AudienceHelp() {
        if (cutInActive || arcadePaused || g2048HelpUsed || !g2048 || g2048.over) return;
        g2048HelpUsed = true;
        const st = g2048;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        const slot = getAssistSlotForGroup(help.group.id);
        const tags = [
            ["💥 BẮN TỈA DỌN RÁC & HÒM", "Bắn Tỉa Dọn Rác"],
            ["⚡ ĐỘT BIẾN ×2 Ô LỚN NHẤT", "Đột Biến ×2"],
            ["🧲 NAM CHÂM XẾP GÓC", "Nam Châm Xếp Góc"],
            ["🔨 BÚA TẠ BALTHILDE (CHỌN Ô)", "Búa Tạ Balthilde"],
        ];
        help.shortTag = tags[slot][0];
        help.cutInLabel = tags[slot][1];

        showSkillCutIn(help, () => {
            if (!g2048 || g2048 !== st || st.over) return;
            const b = st.board;
            if (slot === 0) {
                // 💥 Bắn Tỉa Dọn Rác: xóa sạch mọi ô 2, 4 & phá luôn mọi ô 🔒 Hòm Đạn!
                for (let r = 0; r < 4; r += 1) {
                    for (let c = 0; c < 4; c += 1) {
                        if (b[r][c] === 2 || b[r][c] === 4 || b[r][c] < 0) b[r][c] = 0;
                    }
                }
                if (getMaxTile2048(b) === 0) spawnTile2048(b, true);
            } else if (slot === 1) {
                // ⚡ Đột Biến ×2: nhân đôi giá trị ô lớn nhất đang có!
                let br = -1, bc = -1, bv = 0;
                for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if (b[r][c] > bv) { bv = b[r][c]; br = r; bc = c; }
                if (br >= 0 && bv < 2048) {
                    b[br][bc] = bv * 2;
                    st.score += Math.round(bv * 2 * st.modMult);
                    st.mergedSet = new Set([`${br}_${bc}`]);
                }
            } else if (slot === 2) {
                // 🧲 Nam Châm Xếp Góc: gom các ô lớn về góc trên trái theo hình rắn!
                const vals = [];
                const crates = [];
                for (let r = 0; r < 4; r += 1) {
                    for (let c = 0; c < 4; c += 1) {
                        if (b[r][c] > 0) { vals.push(b[r][c]); b[r][c] = 0; }
                        else if (b[r][c] < 0) crates.push([r, c]);
                    }
                }
                vals.sort((x, y) => y - x);
                const snakeOrder = [
                    [0,0],[0,1],[0,2],[0,3],
                    [1,3],[1,2],[1,1],[1,0],
                    [2,0],[2,1],[2,2],[2,3],
                    [3,3],[3,2],[3,1],[3,0],
                ];
                let vi = 0;
                snakeOrder.forEach(([r, c]) => {
                    if (b[r][c] === 0 && vi < vals.length) b[r][c] = vals[vi++];
                });
                st.radPos = null;
            } else {
                // 🔨 Búa Tạ Balthilde: cho phép bấm đập vỡ bất kỳ 1 ô nào kể cả Hòm Đạn!
                st.hammerMode = true;
                notify("🔨 Búa Tạ Balthilde đã sẵn sàng — bấm vào bất kỳ 1 ô nào trên bàn để đập vỡ!");
            }
            st.maxTile = getMaxTile2048(b);
            if (!activeCampaignCtx && st.maxTile >= 256 && !st._mayling256Sent) {
                st._mayling256Sent = true;
                recordAch("mayling_2048_free_256", st.maxTile);
            }
            if (activeCampaignCtx && st.maxTile >= st.targetTile) {
                finish2048Game(true);
                return;
            }
            render2048Game();
        });
    }

    function finish2048Game(won) {
        if (!g2048 || g2048.over) return;
        if (g2048Timer) { clearInterval(g2048Timer); g2048Timer = null; }
        g2048.over = true;
        g2048.won = won;
        recordAch("arcade_play", "elmo_2048");
        if (!activeCampaignCtx && g2048.maxTile >= 256 && !g2048._mayling256Sent) {
            g2048._mayling256Sent = true;
            recordAch("mayling_2048_free_256", g2048.maxTile);
        }
        if (g2048.score > dailyState.best2048 || g2048.maxTile > dailyState.best2048Tile) {
            dailyState.best2048 = Math.max(dailyState.best2048, g2048.score);
            dailyState.best2048Tile = Math.max(dailyState.best2048Tile, g2048.maxTile);
            saveDailyState(dailyState);
            computeLeaderboardData("2048", true);
        }
        if (won) {
            playMiniTone(true);
            recordAch("arcade_total_correct", 4);
            ElmoAudienceEngine.setRefereeMood(g2048Ref, "win");
            if (activeCampaignCtx) {
                const rank = g2048.moves <= (g2048.targetTile <= 64 ? 55 : 115) ? "S" : "A";
                setTimeout(() => finishCampaignStage(true, rank, g2048.score), 750);
                render2048Game();
                return;
            }
            claimDailyReward(`Elmo 2048 (${g2048.score}đ · mốc ${g2048.maxTile})`);
        } else {
            playMiniTone(false);
            ElmoAudienceEngine.setRefereeMood(g2048Ref, "lose");
            if (activeCampaignCtx) {
                setTimeout(() => finishCampaignStage(false, "B", g2048.score), 800);
                render2048Game();
                return;
            }
        }
        render2048Game();
    }

    function render2048Game() {
        if (!g2048) return;
        const st = g2048;
        if (st.over && !activeCampaignCtx) {
            renderPlayShell({
                mode: "2048",
                hudMetrics: [["ĐIỂM", st.score.toLocaleString("vi-VN")], ["MỐC MAX", st.maxTile]],
                ref: g2048Ref, hideFab: true,
                stageInnerHtml: `<div class="arc41-res-wrap"><div class="arc41-res-card">
                    <div class="arc41-hud-badge">${st.won ? "HOÀN TẤT XẾP KHO ELMO" : "KHO HÀNG ĐÃ ĐẦY"}</div>
                    <div class="arc41-res-rank">${st.maxTile}</div>
                    <div class="arc41-res-grid">
                        <div class="arc41-res-kv">ĐIỂM SỐ<strong>${st.score.toLocaleString("vi-VN")}</strong></div>
                        <div class="arc41-res-kv">NƯỚC ĐI<strong>${st.moves}</strong></div>
                        <div class="arc41-res-kv">KỶ LỤC<strong>${dailyState.best2048.toLocaleString("vi-VN")}</strong></div>
                    </div>
                    <div class="arc41-hub-actions" style="justify-content:center;">
                        <button type="button" class="arc41-cta-main" id="btn2048Again"><span>↻ CHƠI LẠI</span></button>
                        <button type="button" class="arc41-cta-sec" id="btn2048Hub"><span>← VỀ SẢNH</span></button>
                    </div>
                </div></div>`,
                onRestart: () => init2048Game(),
            });
            const ba = document.getElementById("btn2048Again"); if (ba) ba.addEventListener("click", () => init2048Game());
            const bh = document.getElementById("btn2048Hub"); if (bh) bh.addEventListener("click", () => returnToHub());
            return;
        }

        const milestones = st.targetTile <= 32
            ? [4, 8, 16, 32]
            : (st.targetTile <= 64 ? [8, 16, 32, 64] : (st.targetTile <= 256 ? [32, 64, 128, 256] : [64, 128, 256, 512, 2048]));
        const ladderHtml = milestones.map((m, idx) => {
            const isGoal = activeCampaignCtx && m === st.targetTile;
            const sep = idx > 0 ? `<span class="arc41-2048-sep">|</span>` : "";
            return `${sep}<span class="arc41-2048-step ${st.maxTile >= m ? "done" : ""} ${isGoal ? "goal" : ""}">${isGoal ? `${m} ★` : m}</span>`;
        }).join("");

        let cellsHtml = "";
        for (let r = 0; r < 4; r += 1) {
            for (let c = 0; c < 4; c += 1) {
                const v = st.board[r][c];
                const key = `${r}_${c}`;
                const smashCls = st.hammerMode && v !== 0 ? "smashable" : "";
                if (v < 0) {
                    cellsHtml += `<div class="arc41-2048-cell ${smashCls}" data-gcell="${r}_${c}"><div class="arc41-2048-crate"><img src="assets/arcade/icon_crate_lock.webp" alt="Hòm đạn"><span>🔒 HÒM</span></div></div>`;
                } else if (v === 0) {
                    cellsHtml += `<div class="arc41-2048-cell" data-gcell="${r}_${c}"></div>`;
                } else {
                    const meta = TILE_2048_META[v] || TILE_2048_META[2048];
                    const isM = st.mergedSet && st.mergedSet.has(key);
                    const isRad = st.radTile && st.radPos === key;
                    cellsHtml += `<div class="arc41-2048-cell ${smashCls}" data-gcell="${r}_${c}">
                        <div class="arc41-2048-tile ${isM ? "merged" : ""} ${isRad ? "rad-tile" : ""}" style="--t-bg:${meta.bg};--t-bd:${meta.bd};--t-fg:${meta.fg};">
                            ${isRad ? `<span class="arc41-rad-badge">☢️${st.radMovesLeft}</span>` : ""}
                            <img src="${esc(meta.icon)}" alt="${esc(meta.label)}" decoding="async">
                            <span class="t-val">${v}</span>
                            <span class="t-lbl">${esc(meta.label)}</span>
                        </div>
                    </div>`;
                }
            }
        }

        const stageHtml = `
            <div class="arc41-2048-stage" style="background-image:url('${esc(VN_BG_MAP.bg_cargo)}');">
                <div class="arc41-2048-ladder">
                    <span style="color:#f97316;">MỐC:</span>
                    ${ladderHtml}
                </div>
                ${st.hammerMode ? `<div style="padding:4px 12px;background:#7f1d1d;border:2px solid #facc15;color:#fef08a;font-family:var(--a-mono);font-size:11.5px;font-weight:900;">🔨 CHẾ ĐỘ BÚA TẠ: Bấm vào bất kỳ 1 ô nào để đập vỡ!</div>` : ""}
                <div class="arc41-2048-board ${st.hammerMode ? "hammer-mode" : ""}" id="arc2048Board">${cellsHtml}</div>
                <div class="arc41-2048-kbhint">⌨️ Phím mũi tên / WASD để trượt vật phẩm</div>
                <div class="arc41-2048-dpad" aria-label="Điều khiển 2048 cảm ứng">
                    <span></span><button type="button" class="arc41-dpad-btn" data-g2048dir="up">▲</button><span></span>
                    <button type="button" class="arc41-dpad-btn" data-g2048dir="left">◄</button>
                    <button type="button" class="arc41-dpad-btn" data-g2048dir="down">▼</button>
                    <button type="button" class="arc41-dpad-btn" data-g2048dir="right">►</button>
                </div>
            </div>
        `;

        const hudMetrics = [
            ["ĐIỂM", st.score.toLocaleString("vi-VN")],
            ["MỐC", `${st.maxTile}/${st.targetTile}`],
            ["NƯỚC", String(st.moves)],
        ];
        if (st.timeLeft > 0) hudMetrics.push(["GIỜ", `${st.timeLeft}s`, "arc2048ClockHud"]);

        renderPlayShell({
            mode: "2048",
            feverStreak: st.mergeStreak,
            hudMetrics,
            ref: g2048Ref,
            canHelp: !st.over && !g2048HelpUsed,
            helpLeft: g2048HelpUsed ? 0 : 1,
            helpTotal: 1,
            stageInnerHtml: stageHtml,
            onHelp: () => apply2048AudienceHelp(),
            onRestart: () => activeCampaignCtx ? launchCampaignStageGame(activeCampaignCtx.chapter, activeCampaignCtx.useEasyAssist) : init2048Game(),
        });

        document.querySelectorAll("[data-g2048dir]").forEach((btn) => {
            btn.addEventListener("click", () => move2048(btn.dataset.g2048dir));
        });
        if (st.hammerMode) {
            document.querySelectorAll("[data-gcell]").forEach((cell) => {
                cell.addEventListener("click", () => {
                    const [r, c] = cell.dataset.gcell.split("_").map(Number);
                    smash2048Cell(r, c);
                });
            });
        }
        const boardEl = document.getElementById("arc2048Board");
        if (boardEl) {
            let sx = 0, sy = 0;
            boardEl.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; }, { passive: true });
            boardEl.addEventListener("pointerup", (e) => {
                if (g2048 && g2048.hammerMode) return;
                const dx = e.clientX - sx, dy = e.clientY - sy;
                if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
                if (Math.abs(dx) > Math.abs(dy)) move2048(dx > 0 ? "right" : "left");
                else move2048(dy > 0 ? "down" : "up");
            }, { passive: true });
        }
    }

    // =========================================================================
    // GAME 06: CAFÉ ZUCCHERO RUSH (KHÁCH TO RÕ + CHUÔNG ĐING + PHÍM TẮT 1-5)
    // =========================================================================
    const CAFE_GUEST_IDS = [
        "gfl2_groza", "gfl2_makiatto", "gfl2_leva", "gfl2_klukai", "gfl2_springfield",
        "gfl2_centaureissi", "gfl2_sabrina", "gfl2_suomi", "gfl2_vepley", "gfl2_yoohee",
        "gfl2_qiongjiu", "gfl2_vector", "gfl2_papasha", "gfl2_mechty", "gfl2_cheeta",
        "doll_soppo", "doll_colphne", "doll_sharkry", "doll_balthilde", "doll_mayling",
    ];

    function getGuestServeAudio(seat) {
        if (!seat) return { url: "", isPersica: false };
        if (seat.id === "speaker:persica") {
            const pFiles = (VN_AUDIO_MANIFEST.persica && VN_AUDIO_MANIFEST.persica.files) || [];
            const clip = pFiles.find((f) => /coffee|tip/i.test(f)) || pFiles[0] || "";
            return { url: clip, isPersica: true };
        }
        const d = DOLL_BY_ID[seat.id] || null;
        return { url: d ? getDollVoiceUrl(d, true) : "", isPersica: false };
    }

    function makeCafeGuest(cfg, excludeIds = [], allowVip = true) {
        const useVip = cfg.modVipStorm
            || (allowVip && cfg.forceVipQueue && cfg.forceVipQueue.length > 0)
            || (allowVip && Math.random() < 0.24);
        if (useVip) {
            let egg = null;
            if (cfg.forceVipQueue && cfg.forceVipQueue.length > 0) {
                const want = cfg.forceVipQueue.shift();
                egg = CAFE_VIP_EGGS.find((e) => e.id.includes(want) || e.name.toLowerCase().includes(String(want).toLowerCase()));
            }
            if (!egg) egg = pickOne(CAFE_VIP_EGGS.filter((e) => !excludeIds.includes(e.id))) || pickOne(CAFE_VIP_EGGS);
            const vis = resolveCharacterMeta({ id: egg.id, name: egg.name });
            return {
                id: egg.id, name: egg.name, fullImg: vis.full,
                isVip: true, egg, order: egg.order.slice(),
                patience: 100, spawnedAt: Date.now(), hiddenOrder: false,
            };
        }
        const pool = CAFE_GUEST_IDS.filter((id) => !excludeIds.includes(id) && DOLL_BY_ID[id]);
        const id = pickOne(pool.length ? pool : CAFE_GUEST_IDS) || "gfl2_groza";
        const d = DOLL_BY_ID[id];
        const len = cfg.minLen + Math.floor(Math.random() * (cfg.maxLen - cfg.minLen + 1));
        const order = [];
        for (let i = 0; i < len; i += 1) order.push(pickOne(CAFE_MENU).id);
        return {
            id, name: d ? d.name : id, fullImg: getDollFullImage(id),
            isVip: false, egg: null, order,
            patience: 100, spawnedAt: Date.now(), hiddenOrder: false,
        };
    }

    function initCafeGame(overrideCfg = null) {
        if (cafeTimer) { clearInterval(cafeTimer); cafeTimer = null; }
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
        const isCamp = Boolean(overrideCfg && activeCampaignCtx);
        const modEndless = isCamp ? false : Boolean((overrideCfg && overrideCfg.modEndless) || cafeCfg.modEndless);
        const modVipStorm = isCamp ? false : Boolean((overrideCfg && overrideCfg.modVipStorm) || cafeCfg.modVipStorm);
        const modInvisibleTicket = isCamp ? false : Boolean((overrideCfg && overrideCfg.modInvisibleTicket) || cafeCfg.modInvisibleTicket);
        const modFastDrain = isCamp ? false : Boolean(cafeCfg.modFastDrain);

        const diffKey = (overrideCfg && overrideCfg.diffKey) || cafeCfg.diff || "normal";
        const base = CAFE_DIFFS[diffKey] || CAFE_DIFFS.normal;
        const drainMult = ((overrideCfg && overrideCfg.drainMult) || 1.0) * (modFastDrain ? 1.4 : 1.0);
        const cfg = {
            diffKey,
            goal: modEndless ? 999 : ((overrideCfg && overrideCfg.goal) || base.goal),
            timeSec: modEndless ? 45 : ((overrideCfg && overrideCfg.timeSec) || base.timeSec),
            minLen: base.minLen,
            maxLen: base.maxLen,
            drainPerSec: base.drainPerSec * drainMult,
            tier: base.tier,
            forceVipQueue: (overrideCfg && Array.isArray(overrideCfg.forceVips)) ? overrideCfg.forceVips.slice() : [],
            modEndless, modVipStorm, modInvisibleTicket,
        };
        cafeRef = ElmoAudienceEngine.pickReferee(cfg.tier);
        cafeHelpUsed = false;

        const seats = [];
        for (let i = 0; i < 3; i += 1) seats.push(makeCafeGuest(cfg, seats.map((s) => s.id), i === 0 || modVipStorm));
        cafeState = {
            cfg, goal: cfg.goal, timeLeft: cfg.timeSec,
            modMult: getModifierScoreMult("cafe"),
            served: 0, missed: 0, score: 0, combo: 0, hadFever: false,
            activeSeat: 0, tray: [],
            freezeLeft: 0, oneTapLeft: 0, feverForceLeft: 0,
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
            if (cs.oneTapLeft > 0) {
                const prevOne = cs.oneTapLeft;
                cs.oneTapLeft = Math.max(0, Math.round((cs.oneTapLeft - 0.1) * 10) / 10);
                if (prevOne > 0 && cs.oneTapLeft <= 0) renderCafeGame();
            }
            if (cs.feverForceLeft > 0) cs.feverForceLeft = Math.max(0, Math.round((cs.feverForceLeft - 0.1) * 10) / 10);

            const clk = document.getElementById("arcCafeClockHud");
            if (clk) clk.textContent = `${cs.timeLeft.toFixed(1)}s`;

            let changed = false;
            const nowMs = Date.now();
            const feverNow = getFeverInfo(cs.combo).level > 0 || cs.feverForceLeft > 0;
            // Khi đang Fever, giảm 35% tốc độ tụt kiên nhẫn toàn quán!
            const feverDrainFactor = feverNow ? 0.65 : 1.0;

            cs.seats.forEach((seat, idx) => {
                if (!seat) return;
                if (cs.cfg.modInvisibleTicket && !seat.hiddenOrder && nowMs - seat.spawnedAt >= 3000) {
                    seat.hiddenOrder = true;
                    changed = true;
                }
                if (cs.freezeLeft <= 0) {
                    seat.patience = Math.max(0, seat.patience - cs.cfg.drainPerSec * feverDrainFactor * (seat.isVip ? 0.92 : 1.0) * 0.1);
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
                        if (cs.cfg.modEndless && cs.missed >= 3) {
                            finishCafeGame(cs.served >= 6);
                            return;
                        }
                        const others = cs.seats.filter((x, i) => i !== idx && x).map((x) => x.id);
                        cs.seats[idx] = makeCafeGuest(cs.cfg, others, cs.cfg.modVipStorm);
                        if (cs.activeSeat === idx) cs.tray = [];
                        changed = true;
                    }
                } else {
                    const f = document.getElementById(`cafePat_${idx}`);
                    if (f) { f.classList.remove("warn", "low"); f.classList.add("frozen"); }
                }
            });

            if (cs.timeLeft <= 0) { finishCafeGame(cs.cfg.modEndless ? cs.served >= 6 : false); return; }
            if (changed && cs.status === "playing") renderCafeGame();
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
            computeLeaderboardData("cafe", true);
        }
        if (won) {
            playCafeServeBellSfx();
            recordAch("arcade_total_correct", Math.max(1, cafeState.served));
            ElmoAudienceEngine.setRefereeMood(cafeRef, "win");
            if (activeCampaignCtx) {
                const rank = cafeState.missed === 0 ? "S" : "A";
                setTimeout(() => finishCampaignStage(true, rank, cafeState.score), 750);
                return;
            }
            if (cafeState.hadFever && cafeState.missed === 0) recordAch("mayling_cafe_fever_clean", 1);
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
        const prevFev = getFeverInfo(cs.combo).level;
        cs.served += 1;
        cs.combo += 1;
        const nextFev = getFeverInfo(cs.combo);
        if (nextFev.level > prevFev) playFeverTriggerSfx(nextFev.level);
        if (nextFev.level > 0 || cs.feverForceLeft > 0) cs.hadFever = true;
        const effFeverMult = Math.max(nextFev.mult, cs.feverForceLeft > 0 ? 2.0 : 1.0);

        let basePts = 100 + Math.round(seat.patience * 0.5) + Math.min(80, (cs.combo - 1) * 15);
        if (seat.isVip && seat.egg) {
            basePts += seat.egg.bonusScore;
            if (seat.patience >= 45 || viaHelp) cs.timeLeft = Math.round((cs.timeLeft + seat.egg.bonusTime) * 10) / 10;
        }
        if (cs.cfg.modEndless) cs.timeLeft = Math.min(99, Math.round((cs.timeLeft + 3) * 10) / 10);
        const pts = Math.round(basePts * effFeverMult * cs.modMult);
        cs.score += pts;
        cs.tray = [];
        cs.flashMsg = `+${pts}đ · Combo ×${cs.combo}${cs.cfg.modEndless ? " (+3s)" : ""}`;
        cs.flashErr = false;

        // Âm thanh giao đơn vui tai: Chuông 'Đing!' + xu leng keng + 1.5s giọng khách (hoặc Persica coffee/chime)
        playCafeServeBellSfx();
        showScoreFloatPop(`+${pts}Đ${effFeverMult >= 2 ? " 🔥" : ""}`, effFeverMult >= 3 ? "#ff6b2b" : "#fde047");
        if (!viaHelp && isSfxEnabled()) {
            const audioInfo = getGuestServeAudio(seat);
            if (audioInfo.url) playFadeVoice(audioInfo.url, 1500, 1.0);
            else if (audioInfo.isPersica) playPersicaCoffeeSynth();
        }

        if (!cs.cfg.modEndless && cs.served >= cs.goal) { finishCafeGame(true); return true; }
        const others = cs.seats.filter((x, i) => i !== seatIdx && x).map((x) => x.id);
        cs.seats[seatIdx] = makeCafeGuest(cs.cfg, others, cs.cfg.modVipStorm || Math.random() < 0.3);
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

        const act = cs.seats[cs.activeSeat];
        // ✨ Một Chạm Ra Món (8s): bấm nút món nào cũng tự khớp đúng món tiếp theo trên phiếu khách!
        let picked = itemId;
        if (cs.oneTapLeft > 0 && act && act.order[cs.tray.length]) {
            picked = act.order[cs.tray.length];
        }
        cs.tray.push(picked);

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
        const slot = getAssistSlotForGroup(help.group.id);
        const tags = [
            ["⚡ PHỤC VỤ THẦN TỐC (3 BÀN)", "Phục Vụ Thần Tốc"],
            ["✨ MỘT CHẠM RA MÓN (8S)", "Một Chạm Ra Món"],
            ["🔥 BÙNG NỔ FEVER QUÁN TRÀ", "Bùng Nổ Fever"],
            ["☕ CÀ PHÊ PERSICA (+15S & 100%)", "Cà Phê Persica"],
        ];
        help.shortTag = tags[slot][0];
        help.cutInLabel = tags[slot][1];

        showSkillCutIn(help, () => {
            if (!cafeState || cafeState !== cs || cs.status !== "playing") return;
            if (slot === 0) {
                // ⚡ Phục Vụ Thần Tốc: giao hoàn hảo ngay cả 3 khách trên quầy!
                for (let i = 0; i < 3; i += 1) {
                    if (cs.status === "playing") serveCafeSeat(i, true);
                }
            } else if (slot === 1) {
                // ✨ Một Chạm Ra Món (8s) + hé lộ phiếu nếu đang tàng hình
                cs.oneTapLeft = Math.max(cs.oneTapLeft, 8);
                cs.seats.forEach((s) => { if (s) s.hiddenOrder = false; });
                cs.flashMsg = "✨ Bấm bất kỳ món nào để khớp đơn trong 8s!";
                cs.flashErr = false;
            } else if (slot === 2) {
                // 🔥 Bùng Nổ Fever Quán Trà: đóng băng 10s + bật Fever ×2
                cs.freezeLeft = Math.max(cs.freezeLeft, 10);
                cs.feverForceLeft = Math.max(cs.feverForceLeft, 10);
                cs.combo = Math.max(cs.combo, 3);
                cs.hadFever = true;
                playFeverTriggerSfx(1);
                cs.flashMsg = "🔥 FEVER ×2 & Đóng băng kiên nhẫn 10s!";
                cs.flashErr = false;
            } else {
                // ☕ Cà Phê Persica: +15 giây & hồi 100% kiên nhẫn cả 3 bàn
                cs.timeLeft = Math.round((cs.timeLeft + 15) * 10) / 10;
                cs.seats.forEach((s) => { if (s) { s.patience = 100; s.hiddenOrder = false; } });
                playPersicaCoffeeSynth();
                cs.flashMsg = "☕ Cà Phê Persica: +15s & Hồi 100% kiên nhẫn!";
                cs.flashErr = false;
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
                hudMetrics: [["ĐƠN", cs.cfg.modEndless ? `${cs.served} ♾️` : `${cs.served}/${cs.goal}`], ["ĐIỂM", cs.score.toLocaleString("vi-VN")]],
                ref: cafeRef, hideFab: true,
                stageInnerHtml: `<div class="arc41-res-wrap"><div class="arc41-res-card">
                    <div class="arc41-hud-badge">${cs.status === "won" ? "HOÀN TẤT CA TRỰC CAFÉ" : "KẾT THÚC CA TRỰC"}</div>
                    <div class="arc41-res-rank">${cs.score.toLocaleString("vi-VN")}Đ</div>
                    <div class="arc41-res-grid">
                        <div class="arc41-res-kv">ĐÃ PHỤC VỤ<strong>${cs.cfg.modEndless ? cs.served : `${cs.served}/${cs.goal}`}</strong></div>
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
                if (seat.hiddenOrder && !done) {
                    return `${k > 0 ? `<span class="arc41-ticket-sep">→</span>` : ""}<span class="arc41-ticket-slot hidden-slot" title="Phiếu Order Tàng Hình">?</span>`;
                }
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

        const dishesHtml = CAFE_MENU.map((m, idx) => `
            <button type="button" class="arc41-dish-btn ${cs.oneTapLeft > 0 ? "onetap-glow" : ""}" data-cdish="${m.id}">
                <span class="arc41-keycap">${idx + 1}</span>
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
                        ${cs.flashMsg ? `<span class="arc41-counter-flash ${cs.flashErr ? "err" : ""}">${esc(cs.flashMsg)}</span>` : `<span style="font-family:var(--a-mono);font-size:10.5px;color:#d6b89c;">⌨️ 1–5 Chọn món · Backspace Đổ khay · Tab Đổi bàn · Space Hỗ trợ</span>`}
                        <div class="arc41-counter-btns">
                            <button type="button" class="arc41-wood-btn" id="btnCafeDump">🗑️ Đổ khay</button>
                            <button type="button" class="arc41-wood-btn ex-btn" id="btnCafeEx" ${cafeHelpUsed ? "disabled" : ""}>⚡ HỖ TRỢ · ${cafeHelpUsed ? "0/1" : "1/1"}</button>
                        </div>
                    </div>
                    <div class="arc41-dish-bar">${dishesHtml}</div>
                </div>
            </div>
        `;

        const hudMetrics = [
            ["ĐƠN", cs.cfg.modEndless ? `${cs.served} ♾️` : `${cs.served}/${cs.goal}`],
            ["ĐIỂM", cs.score.toLocaleString("vi-VN")],
            ["COMBO", `×${cs.combo}`],
            ["GIỜ", `${cs.timeLeft.toFixed(1)}s`, "arcCafeClockHud"],
        ];
        if (cs.cfg.modEndless) hudMetrics.push(["BỎ BÀN", `${cs.missed}/3`]);

        renderPlayShell({
            mode: "cafe",
            feverStreak: Math.max(cs.combo, cs.feverForceLeft > 0 ? 3 : 0),
            hudMetrics,
            ref: null,
            hideFab: true,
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
    // MOUNTING, GLOBAL KEYBOARD (ESC PRIORITY + CAFÉ 1-5/TAB/SPACE) & BRIDGES
    // =========================================================================
    let listenersBound = false;
    function bindGlobalArcadeListeners() {
        if (listenersBound) return;
        listenersBound = true;
        document.addEventListener("pointerdown", () => unlockArcadeBgmOnGesture(), { passive: true });
        document.addEventListener("keydown", (e) => {
            const lbModal = document.getElementById("arcLeaderboardModal");
            if (lbModal && lbModal.classList.contains("open")) {
                if (e.key === "Escape") { e.preventDefault(); closeLeaderboardModal(); }
                return;
            }
            if (!arcadeActive) return;
            if (e.target && /^(?:INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
            if (cutInActive) {
                if (e.key === "Escape" || e.key === " " || e.key === "Enter") { e.preventDefault(); closeCutInOverlay(true); }
                return;
            }
            if (currentView === "vn" && vnState) {
                if (e.key === "Escape") {
                    e.preventDefault();
                    if (vnState.showLog) { vnState.showLog = false; renderVnStage(); }
                    else returnToHub();
                    return;
                }
                if (!vnState.finished && !vnState.showLog && (e.key === " " || e.key === "Enter")) {
                    e.preventDefault();
                    advanceVnInteraction();
                }
                return;
            }
            if (currentView === "hub" && configDrawerOpen && e.key === "Escape") {
                e.preventDefault();
                configDrawerOpen = false;
                renderTacticalHub();
                return;
            }
            if (currentView === "play" && e.key === "Escape") {
                e.preventDefault();
                toggleArcadePause(!arcadePaused);
                return;
            }
            if (currentView === "play" && !arcadePaused) {
                if (activeMode === "2048" && g2048 && !g2048.over) {
                    const map = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down" };
                    if (map[e.key]) { e.preventDefault(); move2048(map[e.key]); }
                } else if (activeMode === "cafe" && cafeState && cafeState.status === "playing") {
                    if (e.key >= "1" && e.key <= "5") {
                        const dish = CAFE_MENU[Number(e.key) - 1];
                        if (dish) { e.preventDefault(); pickCafeIngredient(dish.id); }
                    } else if (e.key === "Backspace") {
                        e.preventDefault();
                        cafeState.tray = [];
                        cafeState.flashMsg = "";
                        renderCafeGame();
                    } else if (e.key === "Tab") {
                        e.preventDefault();
                        cafeState.activeSeat = (cafeState.activeSeat + 1) % 3;
                        renderCafeGame();
                    } else if (e.key === " ") {
                        e.preventDefault();
                        applyCafeAudienceHelp();
                    }
                }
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
                        <button type="button" class="arc41-tbtn" id="arcMaylingAchBtn" style="border-color:#fbbf24;color:#fde047;"></button>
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
        const btnMayling = document.getElementById("arcMaylingAchBtn");
        if (btnMayling) btnMayling.addEventListener("click", () => {
            if (window.__elmoAch && typeof window.__elmoAch.openMaylingModal === "function") {
                window.__elmoAch.openMaylingModal();
            } else if (window.__elmoAch && typeof window.__elmoAch.openModal === "function") {
                window.__elmoAch.openModal();
            }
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
        closeLeaderboardModal();
        closeCutInOverlay(false);
        stopAllGameTimers();
        stopAllAudioClean();
        stopAndReleaseArcadeBgm(true);
    }

    window.__elmoMountArcade = mountArcadeIntoHost;
    window.__elmoOnArcadeLeave = onArcadeLeave;
    window.__elmoRefreshArcadeHub = function () {
        syncCtrlBarUi();
        if (arcadeActive && currentView === "hub") renderTacticalHub();
    };
    window.__elmoOpenArcade = function (mode) {
        if (typeof window.__elmoSwitchMainTab === "function") {
            window.__elmoSwitchMainTab("hub", { hubSub: "arcade", arcadeMode: mode || "voice" });
        } else if (hostContainer) {
            mountArcadeIntoHost(hostContainer, mode || "voice");
        }
    };
    window.__elmoCloseArcade = onArcadeLeave;
})();
