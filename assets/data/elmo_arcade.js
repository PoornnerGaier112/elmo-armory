/* ============================================================================
 * ELMO ARMORY V4.0b — PHÒNG HUẤN LUYỆN CHIẾN THUẬT MBV ELMO (6 MINI-GAMES)
 * Module rời Lazy-Loaded: assets/data/elmo_arcade.js
 * - Gắn inline toàn màn hình trong Tab 4 Trạm Elmo (#arcadeStageHost), bố cục 2 cột PC / 1 cột Mobile
 * - 16 Icon game thật + 6 Ảnh nền Main Menu riêng + 6 Track nhạc nền không lời riêng (0 trùng lặp)
 * - 6 Chế độ có Main Menu riêng + Tạm dừng + Quay về Main Menu: Đoán Giọng | Soi Bóng | Hack RobCo |
 *             Lật Thẻ 3D | Elmo 2048 | Café Zucchero Rush
 * - Kho 70 Khán Giả EX Skill Cut-In (Main Sprite toàn thân + Tên Chiêu EX + Giọng Skill + 8 SFX thật) chạy ngầm
 * - Bàn giao nhạc nền mượt với Pip-Radio + Audio Ducking tự động khi phát giọng T-Doll (hỗ trợ Safari iOS)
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

    // === V4.0: 16 ICON GAME THẬT & 4 TRACK NHẠC NỀN KHÔNG LỜI (từ tools/v40_arcade_assets_manifest.json) ===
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
    function ico(key, cls = "ui-icon-img sm") {
        const src = ARC_ICONS[key] || ARC_ICONS.tab_command_hub;
        return `<img class="${cls}" src="${src}" alt="" aria-hidden="true" decoding="async">`;
    }

    // === V4.0b: 6 BACKDROP MAIN MENU, 6 NHẠC NỀN RIÊNG, 8 SFX & 70 DATA CHIÊU EX (từ tools/v40b_arcade_upgrade_manifest.json) ===
    const ARC_MENU_BGS = {
        voice       : "assets/arcade/menu_bg/menu_bg_voice.webp",
        silhouette  : "assets/arcade/menu_bg/menu_bg_weapon.webp",
        hack        : "assets/arcade/menu_bg/menu_bg_robco.webp",
        memory      : "assets/arcade/menu_bg/menu_bg_memory.webp",
        "2048"      : "assets/arcade/menu_bg/menu_bg_2048.webp",
        cafe        : "assets/arcade/menu_bg/menu_bg_zucchero.webp",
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


    const DAILY_KEY = "elmo_arcade_daily_v1";
    const DAILY_MAX_CLAIMS = 3;
    const DAILY_REWARD_STD = 2;
    const DAILY_REWARD_PROD = 300;

    // 47 vũ khí cục bộ có nền trong suốt RGBA đã kiểm định (bao gồm #337 Vertiblade ảnh cánh quạt mới V3.9c2)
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

    // Bậc hiển thị cho Elmo 2048 (100% ảnh cục bộ thật đã kiểm định từ manifest V3.9c)
    const TILE_2048_META = {
        2:    { rank: "1★",       label: "Trà Đen",     icon: "assets/arcade/items/item_tea.webp",             bg: "linear-gradient(145deg,#1e293b,#0f172a)", bd: "#64748b", fg: "#e2e8f0" },
        4:    { rank: "2★",       label: "Cà Phê",      icon: "assets/arcade/items/item_coffee.webp",          bg: "linear-gradient(145deg,#1e3a5f,#0c1e36)", bd: "#38bdf8", fg: "#bae6fd" },
        8:    { rank: "3★",       label: "Bánh Ngọt",   icon: "assets/arcade/items/item_cake.webp",            bg: "linear-gradient(145deg,#134e4a,#082f2d)", bd: "#2dd4bf", fg: "#99f6e4" },
        16:   { rank: "4★",       label: "Kem Sundae",  icon: "assets/arcade/items/item_dessert.webp",         bg: "linear-gradient(145deg,#3b1d5e,#1e1035)", bd: "#a855f7", fg: "#e9d5ff" },
        32:   { rank: "5★",       label: "Hộp Quà 5★",  icon: "assets/arcade/items/item_gift_box.webp",        bg: "linear-gradient(145deg,#5b260b,#2b1105)", bd: "#fb923c", fg: "#fed7aa" },
        64:   { rank: "V1",       label: "Groza V1",    icon: "assets/chibis/gfl2_groza.webp",                 bg: "linear-gradient(145deg,#662d09,#2d1204)", bd: "#f97316", fg: "#ffedd5" },
        128:  { rank: "V3",       label: "Vé V3",       icon: "assets/arcade/items/item_ticket.webp",          bg: "linear-gradient(145deg,#713f12,#361b06)", bd: "#facc15", fg: "#fef08a" },
        256:  { rank: "V6",       label: "Klukai V6",   icon: "assets/chibis/gfl2_klukai.webp",                bg: "linear-gradient(145deg,#1d4ed8,#0f235c)", bd: "#60a5fa", fg: "#dbeafe" },
        512:  { rank: "x5",       label: "Collapse x5", icon: "assets/arcade/items/item_collapse_piece.webp",  bg: "linear-gradient(145deg,#0f766e,#063a37)", bd: "#34d399", fg: "#d1fae5" },
        1024: { rank: "R6",       label: "OTs-14s R6",  icon: "assets/chibi_gfl1/ots14s_destined_love.webp",   bg: "linear-gradient(145deg,#831843,#3b0a20)", bd: "#f472b6", fg: "#fce7f3" },
        2048: { rank: "💍 Thệ Ước", label: "Thệ Ước",   icon: "assets/arcade/items/item_oath_ring.webp",       bg: "linear-gradient(145deg,#a16207,#4c1d95)", bd: "#fde047", fg: "#fef9c3" },
    };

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

    function pickOne(arr) {
        if (!arr || !arr.length) return null;
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function pickLocalChibi(d, preferAnim = false) {
        if (!d) return "";
        if (preferAnim && isChibiAnimEnabled()) {
            if (isLocalAsset(d.chibi_anim_idle)) return d.chibi_anim_idle;
        }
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

    // V4.0b: Tra đúng nhãn Game/Phe (GFL1 / GFL2 / NIKKE / Elmo) thay vì gán nhầm "Elmo"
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

    // V4.0b: Ánh xạ nhãn Vũ trụ chuẩn (default -> "Đời thực / Khác", không bao giờ lộ chữ thô "default")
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
        const fullImg = (ex && ex.full) || (d && d.full_image_url) || "";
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

    // =========================================================================
    // MODULE DÙNG CHUNG: ElmoAudienceEngine
    // - Thanh Giám Khảo theo độ khó (Dễ / Chuẩn / Khó)
    // - 8 Nhóm Khán Giả Gun Fact (~70 nhân vật có Chibi cục bộ thật, 0 monogram)
    // - Gọi 📣 Nhờ Khán Giả 1 lần/ván với thoại riêng từng nhân vật + hiệu ứng thật
    // =========================================================================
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

    function resolveCharacterMeta(spec) {
        if (!spec) return { name: "Elmo", chibi: "assets/chibis/gfl2_groza.webp", voiceUrl: "" };
        if (spec.id === "speaker:persica") {
            const sp = SPEAKERS["persica"] || {};
            const chibi = (isChibiAnimEnabled() && isLocalAsset(sp.chibi_anim_idle))
                ? sp.chibi_anim_idle
                : (isLocalAsset(sp.avatar_url) ? sp.avatar_url : "assets/chibis/speaker_persica.webp");
            return { name: spec.name || "Persica", chibi, voiceUrl: "" };
        }
        const d = DOLL_BY_ID[spec.id] || null;
        let chibi = "";
        if (d) {
            chibi = pickLocalChibi(d, true);
        }
        if (!chibi) {
            const fallback = `assets/chibis/${spec.id}.webp`;
            chibi = fallback;
        }
        const voiceUrl = d ? getDollVoiceUrl(d, true) : "";
        return { name: spec.name || (d ? d.name : spec.id), chibi, voiceUrl };
    }

    // =========================================================================
    // ELMO AUDIENCE ENGINE V4.0 (CHẠY NGẦM 70 NHÂN VẬT · KHÔNG SPOIL DANH SÁCH)
    // =========================================================================
    const ElmoAudienceEngine = {
        GROUPS: AUDIENCE_GROUPS,
        REFEREES: REFEREE_POOLS,
        pickReferee(diffTier) {
            const tier = ["easy", "normal", "hard"].includes(diffTier) ? diffTier : "normal";
            const ref = pickOne(REFEREE_POOLS[tier]) || REFEREE_POOLS.normal[0];
            const vis = resolveCharacterMeta(ref);
            return { ...ref, chibi: vis.chibi, voiceUrl: vis.voiceUrl, tier, mood: "start", customMsg: "" };
        },
        setRefereeMood(refState, mood, customMsg = "") {
            if (!refState) return;
            refState.mood = mood || "start";
            refState.customMsg = customMsg || "";
        },
        summonAudience(preferredGroupId = "", excludeMemberIds = null, deferAudio = false) {
            const usedSet = excludeMemberIds instanceof Set ? excludeMemberIds : new Set();
            let grp = preferredGroupId ? AUDIENCE_GROUPS.find((g) => g.id === preferredGroupId) : null;
            let member = null;
            if (grp) {
                const avail = grp.members.filter((m) => !usedSet.has(m.id));
                member = pickOne(avail.length ? avail : grp.members);
            } else {
                // Ưu tiên chọn ngẫu nhiên từ các nhóm còn thành viên chưa xuất hiện trong ván này
                const availGroups = AUDIENCE_GROUPS.filter((g) => g.members.some((m) => !usedSet.has(m.id)));
                grp = pickOne(availGroups.length ? availGroups : AUDIENCE_GROUPS);
                const avail = grp.members.filter((m) => !usedSet.has(m.id));
                member = pickOne(avail.length ? avail : grp.members);
            }
            if (usedSet && member && member.id) usedSet.add(member.id);
            const vis = resolveCharacterMeta(member);
            const ex = resolveAudienceEx(member, grp);
            if (!deferAudio && isSfxEnabled()) {
                playSkillCutInAudio(ex, vis.voiceUrl);
            }
            return {
                group: grp,
                member,
                name: vis.name,
                chibi: vis.chibi,
                voiceUrl: vis.voiceUrl,
                ex,
                line: member.line,
            };
        },
        totalAudienceCount() {
            return AUDIENCE_GROUPS.reduce((sum, g) => sum + g.members.length, 0);
        },
    };
    window.__elmoAudienceEngine = ElmoAudienceEngine;

    // =========================================================================
    // KÊNH NHẠC NỀN ĐỘC LẬP CHO MINI-GAMES (arcadeBgmAudio + PIP-RADIO HANDOFF + AUDIO DUCKING)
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
            if (step >= steps) {
                clearInterval(arcadeBgmFadeTimer);
                arcadeBgmFadeTimer = null;
            }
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
        syncArcadeBgmBarUi();
    }

    function syncArcadeBgmBarUi() {
        const btn = document.getElementById("arcBgmToggleBtn");
        const nowEl = document.getElementById("arcBgmNowTxt");
        const sl = document.getElementById("arcBgmVolSlider");
        const pct = document.getElementById("arcBgmVolPct");
        const tKey = MODE_BGM_MAP[activeMode] || "bgm_quiz";
        const tr = ARC_BGM_TRACKS[tKey] || ARC_BGM_TRACKS.bgm_quiz;
        if (btn) {
            btn.classList.toggle("off", !arcadeBgmEnabled);
            btn.setAttribute("aria-pressed", arcadeBgmEnabled ? "true" : "false");
            btn.innerHTML = `${ico("icon_arcade_bgm")} <span>Nhạc Game: <strong>${arcadeBgmEnabled ? "BẬT" : "TẮT"}</strong></span>`;
        }
        if (nowEl) {
            nowEl.textContent = arcadeBgmEnabled ? `${tr.title} · ${tr.artist}` : "Đang dùng nhạc chung / Tắt";
        }
        const vPct = Math.round(arcadeBgmVolume * 100);
        if (sl) sl.value = String(vPct);
        if (pct) pct.textContent = `${vPct}%`;
    }

    function syncArcadeBgmPlayback() {
        syncArcadeBgmBarUi();
        if (!arcadeActive || !arcadeBgmEnabled || arcadeBgmVolume <= 0) {
            stopAndReleaseArcadeBgm(true);
            return;
        }
        // Tạm dừng Pip-Radio / BGM chung để nhường chỗ cho nhạc riêng của Mini-Game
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
        const targetV = arcadeBgmVolume * arcadeBgmDuckLevel;
        try { arcadeBgmAudio.volume = targetV; } catch (_) {}
        if (arcadeBgmAudio.paused) {
            const p = arcadeBgmAudio.play();
            if (p && typeof p.catch === "function") {
                p.catch(() => { arcadeBgmPendingGesture = true; });
            } else {
                arcadeBgmPendingGesture = false;
            }
        }
    }

    window.__elmoDuckArcadeBgm = function (mode) {
        if (!arcadeActive || !arcadeBgmEnabled || !arcadeBgmTrackKey) return;
        const ducking = Boolean(mode);
        if (isCoarseTouch()) {
            // Safari iOS khóa cứng audio.volume chỉ đọc -> tạm dừng êm khi giọng T-Doll cất lên rồi phát lại ngay khi dứt giọng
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
    // HỆ THỐNG EX SKILL CUT-IN V4.0b (MAIN SPRITE TOÀN THÂN + GIỌNG SKILL + 8 SFX THẬT)
    // =========================================================================
    const ARC_CUTIN_KEY = "elmo_arcade_cutin_v1";
    let arcadeCutInEnabled = true;
    try {
        const sCi = localStorage.getItem(ARC_CUTIN_KEY);
        if (sCi !== null) arcadeCutInEnabled = sCi !== "0";
    } catch (_) {}

    let cutInActive = false;
    let cutInTimer = null;
    let cutInDuckTimer = null;
    let cutInDoneCb = null;

    function syncCutInBtnUi() {
        const btn = document.getElementById("arcCutInToggleBtn");
        if (!btn) return;
        btn.classList.toggle("off", !arcadeCutInEnabled);
        btn.setAttribute("aria-pressed", arcadeCutInEnabled ? "true" : "false");
        btn.innerHTML = `⚡ <span>Cut-In: <strong>${arcadeCutInEnabled ? "BẬT" : "TẮT"}</strong></span>`;
    }

    function playSkillCutInAudio(ex, fallbackVisVoice) {
        if (!isSfxEnabled()) return;
        if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
        if (cutInDuckTimer) { clearTimeout(cutInDuckTimer); cutInDuckTimer = null; }
        const voiceUrl = (ex && ex.skillVoice) || (ex && ex.fallbackVoice) || fallbackVisVoice || "";
        const sfxUrl = (ex && ex.sfx) || "";

        // Phát giọng tung chiêu TRƯỚC (playTdollVoice tự động duck nhạc nền Arcade), rồi phát đồng thời SFX nhóm SAU để không bị stopAllAudio cắt SFX!
        if (voiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
            window.__elmoPlayTdollVoice(voiceUrl, null, null);
        } else if (sfxUrl && typeof window.__elmoDuckArcadeBgm === "function") {
            window.__elmoDuckArcadeBgm(true);
            cutInDuckTimer = setTimeout(() => {
                cutInDuckTimer = null;
                if (typeof window.__elmoDuckArcadeBgm === "function") window.__elmoDuckArcadeBgm(false);
            }, 1700);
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

    function closeCutInOverlay(runCallback = true) {
        if (cutInTimer) { clearTimeout(cutInTimer); cutInTimer = null; }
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
        playSkillCutInAudio(ex, help.voiceUrl);
        if (!arcadeCutInEnabled) {
            if (typeof onDone === "function") onDone();
            return;
        }
        closeCutInOverlay(false);
        pauseActiveQuestionClock();
        cutInActive = true;
        cutInDoneCb = typeof onDone === "function" ? onDone : null;

        const accent = (help.group && help.group.color) || "#fbbf24";
        const spriteSrc = ex.fullImg || help.chibi || "assets/chibis/gfl2_groza.webp";
        const ov = document.createElement("div");
        ov.id = "arcCutInOverlay";
        ov.className = "arc-cutin-overlay";
        ov.style.setProperty("--ci-color", accent);
        ov.setAttribute("role", "dialog");
        ov.setAttribute("aria-label", `EX Skill Cut-In: ${help.name} — ${ex.skillVi}`);
        ov.innerHTML = `
            <div class="arc-cutin-backdrop"></div>
            <div class="arc-cutin-slash" aria-hidden="true"></div>
            <div class="arc-cutin-band">
                <div class="arc-cutin-info">
                    <div class="arc-cutin-kicker">⚡ EX SKILL ACTIVATED // ${esc((help.group && help.group.name) || "CHI VIỆN ELMO")}</div>
                    <div class="arc-cutin-char">${esc(help.name)}</div>
                    <div class="arc-cutin-skill-vi">${esc(ex.skillVi)}</div>
                    <div class="arc-cutin-skill-en">${esc(ex.skillEn)}</div>
                    <div class="arc-cutin-quote">"${esc(help.line)}"</div>
                    ${help.effectNote ? `<div class="arc-cutin-eff">✦ ${esc(help.effectNote)}</div>` : ""}
                </div>
                <div class="arc-cutin-sprite-wrap">
                    <img class="arc-cutin-sprite" src="${esc(spriteSrc)}" alt="${esc(help.name)}" decoding="async">
                </div>
            </div>
            <div class="arc-cutin-skip-hint">Chạm bất kỳ đâu hoặc bấm ESC để bỏ qua ngay</div>
        `;
        ov.addEventListener("click", () => closeCutInOverlay(true));
        document.body.appendChild(ov);
        requestAnimationFrame(() => {
            if (document.getElementById("arcCutInOverlay")) ov.classList.add("show");
        });
        cutInTimer = setTimeout(() => closeCutInOverlay(true), 2550);
    }

    // === LƯU TRẠNG THÁI THƯỞNG HẰNG NGÀY (3 LẦN/NGÀY) & KỶ LỤC CÁ NHÂN 6 MINI-GAMES ===
    function rankScoreOrd(r) {
        return r === "S" ? 4 : (r === "A" ? 3 : (r === "B" ? 2 : (r === "C" ? 1 : 0)));
    }
    function hackDiffOrd(d) {
        return d === "master" ? 4 : (d === "expert" ? 3 : (d === "advanced" ? 2 : (d === "novice" ? 1 : 0)));
    }
    function loadDailyState() {
        const today = todayYMD();
        try {
            const raw = JSON.parse(localStorage.getItem(DAILY_KEY) || "null");
            const base = {
                date: today,
                claimed: (raw && raw.date === today) ? Math.max(0, Math.min(DAILY_MAX_CLAIMS, Number(raw.claimed || 0))) : 0,
                bestMem: Number((raw && raw.bestMem) || 0),
                bestMemEasy: Number((raw && raw.bestMemEasy) || 0),
                bestMemMaster: Number((raw && raw.bestMemMaster) || 0),
                best2048: Number((raw && raw.best2048) || 0),
                best2048Tile: Number((raw && raw.best2048Tile) || 0),
                bestCafe: Number((raw && raw.bestCafe) || 0),
                bestCafeServed: Number((raw && raw.bestCafeServed) || 0),
                bestVoiceStreak: Number((raw && raw.bestVoiceStreak) || 0),
                bestVoiceScore: Number((raw && raw.bestVoiceScore) || 0),
                bestVoiceRank: String((raw && raw.bestVoiceRank) || ""),
                bestSilStreak: Number((raw && raw.bestSilStreak) || 0),
                bestSilScore: Number((raw && raw.bestSilScore) || 0),
                bestSilRank: String((raw && raw.bestSilRank) || ""),
                bestHackWins: Number((raw && raw.bestHackWins) || 0),
                bestHackDiff: String((raw && raw.bestHackDiff) || ""),
            };
            return base;
        } catch (_) {
            return {
                date: today, claimed: 0,
                bestMem: 0, bestMemEasy: 0, bestMemMaster: 0,
                best2048: 0, best2048Tile: 0,
                bestCafe: 0, bestCafeServed: 0,
                bestVoiceStreak: 0, bestVoiceScore: 0, bestVoiceRank: "",
                bestSilStreak: 0, bestSilScore: 0, bestSilRank: "",
                bestHackWins: 0, bestHackDiff: "",
            };
        }
    }
    function saveDailyState(ds) {
        try { localStorage.setItem(DAILY_KEY, JSON.stringify(ds)); } catch (_) {}
    }
    let dailyState = loadDailyState();

    function claimDailyReward(reason) {
        dailyState = loadDailyState();
        if (dailyState.claimed >= DAILY_MAX_CLAIMS) return false;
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
        notify(`Thưởng Huấn Luyện [${reason}] (${dailyState.claimed}/${DAILY_MAX_CLAIMS}): +${DAILY_REWARD_STD} Vé Thường & +${DAILY_REWARD_PROD}×4 Tài nguyên Xưởng!`);
        return true;
    }

    const LOCAL_VOICE_DOLLS = DOLL_ROSTER.filter((d) => isLocalAsset(d.voice_url) || isLocalAsset(d.greeting_voice_url));
    const ALL_VOICE_DOLLS = DOLL_ROSTER.filter((d) => Boolean((d.voice_url && String(d.voice_url).trim()) || (d.greeting_voice_url && String(d.greeting_voice_url).trim())));
    const SILHOUETTE_TRANSP_WEAPONS = WEAPONS.filter((w) => TRANSPARENT_LOCAL_WEAPON_IDS.has(Number(w.id)) && !SILHOUETTE_EXCLUDED_IDS.has(Number(w.id)) && isLocalAsset(w.weapon_image_url));
    const SILHOUETTE_ALL_LOCAL_WEAPONS = WEAPONS.filter((w) => !SILHOUETTE_EXCLUDED_IDS.has(Number(w.id)) && isLocalAsset(w.weapon_image_url));
    const MEMORY_CHIBI_DOLLS = DOLL_ROSTER.filter((d) => Boolean(pickLocalChibi(d)));

    // =========================================================================
    // CSS V4.0 — INLINE TRẠM ELMO (2 CỘT DESKTOP · 1 CỘT MOBILE · 16 ICON THẬT)
    // =========================================================================
    const ARCADE_CSS = `
        .arc-hub-frame {
            display: flex; flex-direction: column; gap: 12px; width: 100%;
        }
        .arc-header-bar {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
            padding: 11px 15px; border-radius: 12px;
            background: linear-gradient(135deg, rgba(16, 28, 46, 0.96), rgba(9, 15, 25, 0.96));
            border: 1px solid rgba(56, 189, 248, 0.36); border-left: 4px solid #38bdf8;
            box-shadow: 0 10px 26px rgba(0, 0, 0, 0.4);
        }
        .arc-brand-box { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .arc-brand-ico { width: 34px; height: 34px; object-fit: contain; flex-shrink: 0; }
        .arc-kicker { font-family: var(--font-mono); font-size: 10px; font-weight: 700; letter-spacing: 0.1em; color: #38bdf8; }
        .arc-title { margin: 1px 0 0; font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 18px; font-weight: 700; color: #fff; }
        .arc-header-actions {
            display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
        }
        .arc-cutin-btn {
            display: inline-flex; align-items: center; gap: 6px;
            border: 1px solid rgba(251, 191, 36, 0.65); background: rgba(120, 53, 15, 0.45);
            color: #fef3c7; padding: 7px 11px; border-radius: 9px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 12px; font-weight: 700;
            transition: border-color 0.14s ease, background-color 0.14s ease, color 0.14s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-cutin-btn:hover { border-color: #fde047; color: #fff; }
        .arc-cutin-btn.off {
            border-color: rgba(148, 163, 184, 0.45); background: rgba(30, 41, 59, 0.72); color: #94a3b8;
        }
        .arc-bgm-strip {
            display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
            padding: 6px 10px; border-radius: 9px;
            background: rgba(7, 13, 24, 0.88); border: 1px solid rgba(52, 211, 153, 0.35);
        }
        .arc-bgm-btn {
            display: inline-flex; align-items: center; gap: 6px;
            border: 1px solid rgba(52, 211, 153, 0.55); background: rgba(6, 78, 59, 0.42);
            color: #d1fae5; padding: 5px 10px; border-radius: 7px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 12px; font-weight: 700;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-bgm-btn.off { border-color: rgba(148, 163, 184, 0.45); background: rgba(30, 41, 59, 0.72); color: #94a3b8; }
        .arc-bgm-now {
            font-family: var(--font-mono); font-size: 11px; color: #7dd3fc;
            max-width: 240px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .arc-tabs-bar {
            display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; align-items: stretch;
            padding: 8px 10px; border-radius: 11px;
            background: rgba(10, 17, 29, 0.92); border: 1px solid rgba(71, 96, 128, 0.38);
        }
        .arc-tab-btn {
            display: inline-flex; align-items: center; justify-content: center; gap: 7px; width: 100%;
            border: 1px solid rgba(100, 130, 168, 0.42); background: rgba(15, 24, 39, 0.88);
            color: #cbd5e1; padding: 9px 12px; border-radius: 8px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13px; font-weight: 700;
            transition: border-color 0.14s ease, background-color 0.14s ease, color 0.14s ease, transform 0.12s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-tab-btn:hover { border-color: #38bdf8; color: #fff; transform: translateY(-1px); }
        .arc-tab-btn.active {
            border-color: #fbbf24; background: linear-gradient(135deg, rgba(255, 107, 43, 0.32), rgba(56, 189, 248, 0.24));
            color: #fef3c7; box-shadow: 0 0 14px rgba(251, 191, 36, 0.24);
        }

        /* 2-COLUMN WORKSPACE (DESKTOP: STAGE 1fr + SIDEBAR 310px | MOBILE: 1 COL) */
        .arc-main-grid {
            display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 14px; align-items: start;
            overflow: visible; padding-bottom: 16px;
        }
        .arc-stage-col { display: flex; flex-direction: column; gap: 10px; min-width: 0; overflow: visible; }
        .arc-side-col { display: flex; flex-direction: column; gap: 10px; min-width: 0; overflow: visible; padding-bottom: 12px; }

        /* SIDEBAR CARDS */
        .arc-side-card {
            background: linear-gradient(150deg, rgba(15, 24, 40, 0.95), rgba(9, 14, 24, 0.96));
            border: 1px solid rgba(71, 96, 128, 0.45); border-radius: 11px; padding: 11px 12px;
            display: flex; flex-direction: column; gap: 8px;
        }
        .arc-side-head {
            display: flex; align-items: center; justify-content: space-between; gap: 6px;
            font-family: var(--font-mono); font-size: 10.5px; font-weight: 700; letter-spacing: 0.06em;
            color: #7dd3fc; text-transform: uppercase;
        }
        .arc-ref-row { display: flex; align-items: center; gap: 10px; }
        .arc-ref-ava {
            width: 58px; height: 58px; border-radius: 10px; flex-shrink: 0;
            background: radial-gradient(circle, rgba(56, 189, 248, 0.2), #070c15 78%);
            border: 1px solid rgba(56, 189, 248, 0.48); display: flex; align-items: center; justify-content: center;
            overflow: hidden; padding: 2px;
        }
        .arc-ref-ava img { width: 100%; height: 100%; object-fit: contain; }
        .arc-ref-name { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 14px; font-weight: 700; color: #fff; }
        .arc-ref-tier {
            display: inline-block; margin-top: 2px; font-family: var(--font-mono); font-size: 9.5px; font-weight: 700;
            padding: 1px 7px; border-radius: 99px; background: rgba(56, 189, 248, 0.16);
            border: 1px solid rgba(56, 189, 248, 0.42); color: #7dd3fc;
        }
        .arc-ref-quote { font-size: 12px; color: #dbeafe; line-height: 1.46; font-style: italic; }
        .arc-help-btn {
            width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
            border: 1.5px solid #fbbf24; background: linear-gradient(135deg, rgba(245, 158, 11, 0.28), rgba(234, 88, 12, 0.24));
            color: #fef08a; padding: 9px 12px; border-radius: 9px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13px; font-weight: 700;
            transition: filter 0.14s ease, transform 0.12s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-help-btn:hover:not(:disabled) { filter: brightness(1.12); transform: translateY(-1px); }
        .arc-help-btn.used, .arc-help-btn:disabled {
            opacity: 0.48; cursor: not-allowed; border-color: #64748b; background: rgba(30, 41, 59, 0.65); color: #94a3b8;
        }
        .arc-aud-bubble {
            display: flex; align-items: flex-start; gap: 9px; padding: 9px 10px; border-radius: 10px;
            background: linear-gradient(135deg, rgba(24, 20, 40, 0.95), rgba(10, 16, 28, 0.96));
            border: 1.5px solid #fbbf24; animation: fadeIn 0.2s ease-out;
        }
        .arc-aud-ava {
            width: 54px; height: 54px; border-radius: 9px; flex-shrink: 0;
            background: rgba(7, 11, 20, 0.92); border: 1px solid rgba(251, 191, 36, 0.45);
            display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 2px;
        }
        .arc-aud-ava img { width: 100%; height: 100%; object-fit: contain; }
        .arc-aud-content { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
        .arc-aud-name { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13px; font-weight: 800; }
        .arc-aud-ex-tag {
            display: inline-flex; align-items: center; gap: 4px; width: fit-content; max-width: 100%;
            font-family: var(--font-mono); font-size: 9.8px; font-weight: 700;
            padding: 2px 7px; border-radius: 6px;
            background: rgba(251, 191, 36, 0.14); border: 1px solid rgba(251, 191, 36, 0.48); color: #fde68a;
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .arc-aud-quote { font-size: 11.5px; color: #f8fafc; line-height: 1.42; }
        .arc-aud-eff { font-family: var(--font-mono); font-size: 10.5px; color: #6ee7b7; font-weight: 700; margin-top: 2px; }
        .arc-kpi-list { display: flex; flex-direction: column; gap: 6px; }
        .arc-kpi-row {
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
            font-family: var(--font-mono); font-size: 11.5px; color: #cbd5e1;
            padding: 5px 8px; border-radius: 7px; background: rgba(7, 12, 22, 0.72);
            border: 1px solid rgba(51, 65, 85, 0.55);
        }
        .arc-kpi-row strong { color: #fde047; font-size: 12.5px; }
        .arc-daily-card { border-color: rgba(251, 191, 36, 0.45); }
        .arc-daily-card.done { border-color: rgba(52, 211, 153, 0.5); }
        .arc-daily-bar { height: 7px; border-radius: 99px; background: rgba(30, 41, 59, 0.9); overflow: hidden; }
        .arc-daily-fill { height: 100%; background: linear-gradient(90deg, #f59e0b, #fde047); transition: width 0.25s ease; }
        .arc-daily-card.done .arc-daily-fill { background: linear-gradient(90deg, #10b981, #34d399); }

        /* TOP CONTROLS & MODIFIER DRAWER */
        .arc-ctrl-strip {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            padding: 9px 12px; border-radius: 10px;
            background: rgba(12, 20, 34, 0.92); border: 1px solid rgba(56, 189, 248, 0.3);
        }
        .arc-mode-seg { display: inline-flex; flex-wrap: wrap; gap: 5px; align-items: center; }
        .arc-diff-btn {
            display: inline-flex; align-items: center; gap: 5px;
            border: 1px solid rgba(100, 116, 139, 0.52); background: rgba(10, 18, 30, 0.9); color: #94a3b8;
            padding: 5px 10px; border-radius: 7px; font-family: var(--font-mono); font-size: 11px; font-weight: 700;
            cursor: pointer; transition: border-color 0.14s ease, color 0.14s ease, background-color 0.14s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-diff-btn:hover { color: #fff; border-color: #38bdf8; }
        .arc-diff-btn.active { border-color: #fbbf24; background: rgba(245, 158, 11, 0.22); color: #fef08a; }
        .arc-mult-badge {
            font-family: var(--font-mono); font-size: 11.5px; font-weight: 800; color: #fde047;
            padding: 4px 10px; border-radius: 99px;
            background: rgba(120, 53, 15, 0.55); border: 1px solid rgba(251, 191, 36, 0.65);
        }
        .arc-mod-panel {
            background: linear-gradient(160deg, rgba(13, 21, 36, 0.97), rgba(8, 13, 23, 0.98));
            border: 1.5px solid rgba(56, 189, 248, 0.42); border-radius: 11px; padding: 12px 14px;
            display: flex; flex-direction: column; gap: 10px;
        }
        .arc-mod-grid {
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 14px;
        }
        .arc-mod-group { display: flex; flex-direction: column; gap: 5px; }
        .arc-mod-lbl {
            display: flex; align-items: center; gap: 5px;
            font-family: var(--font-mono); font-size: 10.5px; font-weight: 700; color: #93c5fd; text-transform: uppercase;
        }
        .arc-chip-row { display: flex; flex-wrap: wrap; gap: 5px; }
        .arc-chip {
            border: 1px solid rgba(100, 116, 139, 0.48); background: rgba(15, 23, 42, 0.85); color: #cbd5e1;
            padding: 5px 9px; border-radius: 6px; font-family: var(--font-mono); font-size: 11px; font-weight: 700;
            cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-chip:hover { border-color: #38bdf8; color: #fff; }
        .arc-chip.active { border-color: #34d399; background: rgba(16, 185, 129, 0.24); color: #d1fae5; }
        .arc-chip.chal.active { border-color: #f43f5e; background: rgba(244, 63, 94, 0.22); color: #fecdd3; }
        .arc-mod-foot {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            padding-top: 8px; border-top: 1px solid rgba(71, 96, 128, 0.35);
        }

        /* STAGE BOX & PROGRESS/TIMER/LIVES */
        .arc-stage-box {
            background: rgba(11, 18, 31, 0.92); border: 1px solid rgba(71, 96, 128, 0.45);
            border-radius: 12px; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 13px;
        }
        .arc-run-hud {
            width: 100%; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            padding: 7px 10px; border-radius: 9px; background: rgba(7, 12, 22, 0.86);
            border: 1px solid rgba(71, 96, 128, 0.4);
        }
        .arc-lives-row { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 12px; color: #fef08a; }
        .arc-life-ico {
            width: 22px; height: 22px; object-fit: contain;
            filter: brightness(1.22) saturate(1.3) drop-shadow(0 0 6px rgba(52, 211, 153, 0.78)) drop-shadow(0 0 2px rgba(255, 255, 255, 0.55));
            transition: opacity 0.2s ease, filter 0.2s ease, transform 0.2s ease;
        }
        .arc-life-ico.lost { opacity: 0.25; filter: grayscale(1) brightness(0.6); transform: scale(0.92); }
        .arc-prog-track { width: 100%; height: 6px; border-radius: 99px; background: rgba(30, 41, 59, 0.9); overflow: hidden; }
        .arc-prog-fill { height: 100%; background: linear-gradient(90deg, #38bdf8, #34d399); transition: width 0.25s ease; }
        .arc-timer-bar-wrap { width: 100%; display: flex; align-items: center; gap: 10px; }
        .arc-timer-track { flex: 1; height: 9px; border-radius: 99px; background: rgba(30, 41, 59, 0.92); overflow: hidden; }
        .arc-timer-fill { height: 100%; background: linear-gradient(90deg, #34d399, #22c55e); transition: width 0.1s linear; }
        .arc-timer-fill.warn { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
        .arc-timer-fill.low { background: linear-gradient(90deg, #ef4444, #f43f5e); }
        .arc-timer-txt {
            display: inline-flex; align-items: center; gap: 4px; font-family: var(--font-mono);
            font-size: 12.5px; font-weight: 800; color: #fde68a; min-width: 72px; justify-content: flex-end;
        }

        /* VOICE QUIZ WAVEFORM EQUALIZER */
        .arc-voice-deck {
            display: flex; flex-direction: column; align-items: center; gap: 11px; width: 100%;
            padding: 14px 12px; border-radius: 11px;
            background: radial-gradient(circle at 50% 40%, rgba(14, 116, 144, 0.22), rgba(7, 12, 22, 0.92) 72%);
            border: 1px solid rgba(56, 189, 248, 0.35);
        }
        .arc-eq-bars {
            display: inline-flex; align-items: flex-end; justify-content: center; gap: 5px; height: 34px;
        }
        .arc-eq-bars span {
            width: 5px; height: 8px; border-radius: 99px;
            background: linear-gradient(180deg, #38bdf8, #34d399); opacity: 0.42;
            transition: height 0.18s ease, opacity 0.18s ease;
        }
        .arc-eq-bars.playing span { opacity: 1; animation: arcEqPulse 0.65s ease-in-out infinite alternate; }
        .arc-eq-bars.playing span:nth-child(2) { animation-delay: 0.12s; }
        .arc-eq-bars.playing span:nth-child(3) { animation-delay: 0.24s; }
        .arc-eq-bars.playing span:nth-child(4) { animation-delay: 0.08s; }
        .arc-eq-bars.playing span:nth-child(5) { animation-delay: 0.30s; }
        .arc-eq-bars.playing span:nth-child(6) { animation-delay: 0.16s; }
        .arc-eq-bars.playing span:nth-child(7) { animation-delay: 0.28s; }
        .arc-eq-bars.playing span:nth-child(8) { animation-delay: 0.05s; }
        .arc-eq-bars.playing span:nth-child(9) { animation-delay: 0.20s; }
        @keyframes arcEqPulse { 0% { height: 7px; } 100% { height: 32px; } }
        .arc-voice-btn {
            display: inline-flex; align-items: center; justify-content: center; gap: 9px;
            padding: 12px 26px; border-radius: 99px; cursor: pointer;
            border: 2px solid #38bdf8; background: linear-gradient(135deg, rgba(14, 116, 144, 0.5), rgba(30, 58, 138, 0.46));
            color: #fff; font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 15.5px; font-weight: 700;
            box-shadow: 0 0 22px rgba(56, 189, 248, 0.3); transition: transform 0.14s ease, filter 0.14s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-voice-btn:hover:not(:disabled) { transform: scale(1.03); filter: brightness(1.1); }
        .arc-voice-btn:disabled { opacity: 0.5; cursor: not-allowed; border-color: #64748b; }

        /* SILHOUETTE TACTICAL BLUEPRINT STAGE */
        .arc-sil-stage {
            width: min(560px, 100%); height: 225px; border-radius: 12px; position: relative;
            background-color: #091829;
            background-image:
                linear-gradient(rgba(56, 189, 248, 0.12) 1px, transparent 1px),
                linear-gradient(90deg, rgba(56, 189, 248, 0.12) 1px, transparent 1px),
                radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.22), rgba(5, 11, 22, 0.94) 76%);
            background-size: 24px 24px, 24px 24px, 100% 100%;
            border: 1.5px solid rgba(56, 189, 248, 0.45);
            display: flex; align-items: center; justify-content: center; padding: 16px; overflow: hidden;
            box-shadow: inset 0 0 28px rgba(0, 0, 0, 0.65);
        }
        .arc-sil-stage::before {
            content: "BLUEPRINT // TARGET SILHOUETTE"; position: absolute; top: 7px; left: 10px;
            font-family: var(--font-mono); font-size: 9.5px; letter-spacing: 0.1em; color: rgba(125, 211, 252, 0.6);
            pointer-events: none;
        }
        .arc-sil-stage.light-revealed { background: linear-gradient(135deg, #e2e8f0, #cbd5e1); }
        .arc-sil-img {
            max-width: 92%; max-height: 185px; object-fit: contain;
            filter: brightness(0) contrast(1.25) drop-shadow(0 0 12px rgba(56, 189, 248, 0.65));
            transition: filter 0.35s ease, transform 0.3s ease; user-select: none; -webkit-user-drag: none;
        }
        .arc-sil-img.opaque-sil { filter: brightness(0.14) contrast(2.1) grayscale(1) drop-shadow(0 0 10px rgba(56, 189, 248, 0.45)); }
        .arc-sil-img.revealed { filter: none !important; transform: none !important; }

        /* OPTIONS GRID (2 / 4 / 6 / 8 RESPONSIVE) */
        .arc-options-grid {
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; width: 100%;
        }
        .arc-opt-btn {
            border: 1.5px solid rgba(100, 130, 168, 0.48); background: rgba(15, 23, 38, 0.92);
            color: #e2e8f0; padding: 11px 13px; border-radius: 9px; cursor: pointer; text-align: left;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13.5px; font-weight: 700;
            display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 46px;
            transition: border-color 0.14s ease, background-color 0.14s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-opt-btn:hover:not(:disabled) { border-color: #38bdf8; background: rgba(24, 42, 68, 0.92); color: #fff; }
        .arc-opt-btn:disabled { cursor: default; opacity: 0.9; }
        .arc-opt-btn.eliminated { opacity: 0.25 !important; text-decoration: line-through; border-color: #475569 !important; }
        .arc-opt-btn.correct { border-color: #34d399; background: rgba(6, 78, 59, 0.72); color: #ecfdf5; }
        .arc-opt-btn.wrong { border-color: #f43f5e; background: rgba(136, 19, 55, 0.65); color: #ffe4e6; }

        /* REVEAL & SET RUN SUMMARY CARD */
        .arc-reveal-card {
            width: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 12px;
            padding: 12px 14px; border-radius: 10px;
            background: linear-gradient(135deg, rgba(16, 36, 48, 0.92), rgba(10, 18, 30, 0.95));
            border: 1px solid rgba(52, 211, 153, 0.5);
        }
        .arc-reveal-card.wrong { border-color: rgba(244, 63, 94, 0.55); }
        .arc-reveal-chibi {
            width: 72px; height: 72px; border-radius: 10px; background: rgba(6, 11, 20, 0.9);
            border: 1px solid rgba(56, 189, 248, 0.4); display: flex; align-items: center; justify-content: center;
            overflow: hidden; padding: 3px; flex-shrink: 0;
        }
        .arc-reveal-chibi img { width: 100%; height: 100%; object-fit: contain; }
        .arc-summary-box {
            width: 100%; padding: 18px 16px; border-radius: 12px;
            background: linear-gradient(155deg, rgba(16, 30, 48, 0.96), rgba(9, 14, 25, 0.98));
            border: 2px solid #fbbf24; display: flex; flex-direction: column; align-items: center; gap: 14px;
            text-align: center;
        }
        .arc-rank-badge {
            width: 78px; height: 78px; border-radius: 18px; display: flex; align-items: center; justify-content: center;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 42px; font-weight: 900;
            box-shadow: 0 0 28px rgba(251, 191, 36, 0.35);
        }
        .arc-rank-badge.rank-S { background: linear-gradient(135deg, #f59e0b, #fde047); color: #1c1917; }
        .arc-rank-badge.rank-A { background: linear-gradient(135deg, #059669, #34d399); color: #022c22; }
        .arc-rank-badge.rank-B { background: linear-gradient(135deg, #0284c7, #38bdf8); color: #082f49; }
        .arc-rank-badge.rank-C { background: linear-gradient(135deg, #475569, #94a3b8); color: #0f172a; }
        .arc-summary-grid {
            width: 100%; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px;
        }
        .arc-sum-kpi {
            background: rgba(7, 12, 22, 0.85); border: 1px solid rgba(100, 130, 168, 0.4);
            border-radius: 9px; padding: 8px; display: flex; flex-direction: column; gap: 3px;
        }
        .arc-sum-kpi span { font-family: var(--font-mono); font-size: 10px; color: #94a3b8; }
        .arc-sum-kpi strong { font-family: var(--font-mono); font-size: 16px; color: #fde047; }

        /* HACK ROBCO CRT — AUTO-HEIGHT, PHOSPHOR SCANLINES, NEVER CLIPS BOTTOM! */
        .arc-crt {
            position: relative; width: 100%; border-radius: 11px; padding: 15px 15px 26px;
            background: linear-gradient(180deg, rgba(4, 22, 12, 0.92), rgba(2, 14, 8, 0.96)),
                        url("assets/arcade/bg_robco_terminal.webp") center / cover no-repeat;
            border: 2px solid #22c55e; box-shadow: inset 0 0 36px rgba(34, 197, 94, 0.22);
            font-family: "Courier New", var(--font-mono), monospace; color: #4ade80;
            display: flex; flex-direction: column; gap: 11px; height: auto; overflow: visible;
        }
        .arc-crt::after {
            content: ""; position: absolute; inset: 0; border-radius: 9px; pointer-events: none;
            background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.16) 0px, rgba(0, 0, 0, 0.16) 1px, transparent 1px, transparent 3px);
        }
        .arc-crt > * { position: relative; z-index: 1; }
        .arc-crt-top {
            display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;
            border-bottom: 1px dashed rgba(74, 222, 128, 0.48); padding-bottom: 8px; font-size: 12.5px; font-weight: 700;
        }
        .arc-crt-brand { display: inline-flex; align-items: center; gap: 8px; }
        .arc-crt-vb { width: 32px; height: 32px; object-fit: contain; filter: drop-shadow(0 0 6px rgba(74, 222, 128, 0.55)); }
        .arc-crt-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(210px, 0.9fr); gap: 14px; align-items: start; }
        .arc-crt-dump {
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px 16px;
            font-size: 13.5px; line-height: 1.68; letter-spacing: 0.04em;
        }
        .arc-crt-dump.wide-words { grid-template-columns: 1fr; font-size: 13.5px; }
        .arc-crt-line { display: flex; align-items: center; gap: 7px; white-space: nowrap; }
        .arc-crt-addr { color: #16a34a; opacity: 0.9; font-size: 12px; }
        .arc-crt-tok {
            display: inline-block; border: none; background: transparent; color: #86efac;
            font: inherit; padding: 1px 4px; cursor: pointer; border-radius: 3px;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-crt-tok.word { color: #bbf7d0; font-weight: 700; }
        .arc-crt-tok.word:hover:not(:disabled), .arc-crt-tok.bracket:hover:not(:disabled) { background: #22c55e; color: #022c22; }
        .arc-crt-tok.sniper-mark { background: rgba(250, 204, 21, 0.28); color: #fef08a; box-shadow: 0 0 0 1px #facc15; }
        .arc-crt-tok.used { color: #15803d; opacity: 0.52; cursor: default; }
        .arc-crt-log {
            border: 1px solid rgba(34, 197, 94, 0.42); background: rgba(2, 12, 7, 0.88);
            border-radius: 8px; padding: 10px; font-size: 12px; line-height: 1.55;
            display: flex; flex-direction: column; gap: 4px; min-height: 185px;
        }

        /* LẬT THẺ CHIBI 3D FLIP + HUY HIỆU MBV ELMO */
        .arc-mem-grid {
            display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px;
            width: min(560px, 100%); margin: 0 auto;
        }
        .arc-mem-grid.cols-6 { grid-template-columns: repeat(6, minmax(0, 1fr)); width: min(760px, 100%); gap: 7px; }
        .arc-mem-card {
            aspect-ratio: 1 / 1; position: relative; border: none; background: transparent; padding: 0;
            cursor: pointer; perspective: 720px; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-mem-inner {
            position: relative; width: 100%; height: 100%;
            transform-style: preserve-3d; transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .arc-mem-card.flipped .arc-mem-inner,
        .arc-mem-card.matched .arc-mem-inner,
        .arc-mem-card.peeking .arc-mem-inner { transform: rotateY(180deg); }
        .arc-mem-face {
            position: absolute; inset: 0; border-radius: 10px; backface-visibility: hidden; -webkit-backface-visibility: hidden;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 6px;
        }
        .arc-mem-back {
            background: linear-gradient(145deg, #16233a, #0b1322); border: 1.5px solid rgba(56, 189, 248, 0.48);
            color: #7dd3fc; font-family: "Chakra Petch", var(--font-ui), sans-serif; font-weight: 800; font-size: 11px;
            box-shadow: inset 0 0 18px rgba(56, 189, 248, 0.12);
        }
        .arc-mem-back img { width: 42%; height: 42%; object-fit: contain; filter: drop-shadow(0 0 8px rgba(56, 189, 248, 0.45)); }
        .arc-mem-front {
            transform: rotateY(180deg);
            background: radial-gradient(circle, rgba(56, 189, 248, 0.16), #080f1c 80%);
            border: 1.5px solid #fbbf24;
        }
        .arc-mem-card.matched .arc-mem-front { border-color: #34d399; background: rgba(6, 78, 59, 0.52); }
        .arc-mem-card.peeking .arc-mem-front { border-color: #c084fc; box-shadow: 0 0 14px rgba(192, 132, 252, 0.45); }
        .arc-mem-front img { width: 72%; height: 68%; object-fit: contain; }
        .arc-mem-lbl { font-family: var(--font-mono); font-size: 10px; color: #fef3c7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }

        /* ELMO 2048 */
        .arc-2048-wrap { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
        .arc-2048-scores { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; width: min(440px, 100%); }
        .arc-2048-kpi {
            background: rgba(11, 18, 32, 0.92); border: 1px solid rgba(56, 189, 248, 0.36); border-radius: 9px;
            padding: 7px 10px; text-align: center;
        }
        .arc-2048-kpi span { display: block; font-family: var(--font-mono); font-size: 9.5px; color: #94a3b8; }
        .arc-2048-kpi strong { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 17px; color: #fde047; }
        .arc-2048-board {
            width: min(440px, 100%); aspect-ratio: 1 / 1; padding: 9px; border-radius: 12px;
            background: rgba(7, 12, 22, 0.96); border: 2px solid rgba(56, 189, 248, 0.45);
            display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr));
            gap: 8px; touch-action: none; user-select: none; -webkit-user-select: none;
        }
        .arc-2048-cell {
            border-radius: 9px; background: rgba(20, 30, 48, 0.72); border: 1px solid rgba(71, 96, 128, 0.28);
            display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative;
        }
        .arc-2048-tile {
            width: 100%; height: 100%; border-radius: 8px; border: 1.5px solid #64748b;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; padding: 3px;
            animation: arcPop 0.14s ease-out;
        }
        @keyframes arcPop { 0% { transform: scale(0.84); } 100% { transform: scale(1); } }
        .arc-2048-tile img { width: 46%; height: 46%; object-fit: contain; pointer-events: none; }
        .arc-2048-num { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 14px; font-weight: 800; line-height: 1; }
        .arc-2048-rank { font-family: var(--font-mono); font-size: 8.5px; opacity: 0.92; line-height: 1; }
        .arc-2048-tile.crate { background: linear-gradient(145deg, #27272a, #18181b); border: 1.5px dashed #ef4444; }
        .arc-2048-dpad {
            display: grid; grid-template-columns: repeat(3, 52px); grid-template-rows: repeat(2, 46px);
            gap: 6px; justify-content: center;
        }
        .arc-2048-dir-btn {
            border: 1.5px solid rgba(56, 189, 248, 0.55); background: rgba(15, 25, 42, 0.92); color: #e0f2fe;
            border-radius: 9px; font-size: 18px; font-weight: 700; cursor: pointer;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-2048-dir-btn:active { background: rgba(56, 189, 248, 0.35); transform: scale(0.95); }

        /* CAFÉ ZUCCHERO RUSH */
        .arc-cafe-stage {
            position: relative; border-radius: 12px; overflow: hidden;
            border: 1.5px solid rgba(251, 191, 36, 0.45);
            background: linear-gradient(180deg, rgba(16, 11, 18, 0.72), rgba(9, 13, 24, 0.94)),
                        url("assets/arcade/bg_zucchero_cafe.webp") center / cover no-repeat;
            padding: 12px; display: flex; flex-direction: column; gap: 10px;
            box-shadow: inset 0 0 42px rgba(0, 0, 0, 0.65);
        }
        .arc-cafe-top {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            background: rgba(14, 11, 20, 0.86); border: 1px solid rgba(251, 191, 36, 0.32);
            border-radius: 10px; padding: 8px 11px;
        }
        .arc-cafe-staff { display: flex; align-items: center; gap: 8px; min-width: 0; }
        .arc-cafe-staff-avas { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
        .arc-cafe-staff-avas img {
            width: 34px; height: 34px; border-radius: 8px; object-fit: contain;
            background: rgba(251, 191, 36, 0.12); border: 1px solid rgba(251, 191, 36, 0.45); padding: 1px;
        }
        .arc-cafe-staff-note { font-size: 11.5px; color: #fde68a; line-height: 1.35; }
        .arc-cafe-kpis { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .arc-cafe-kpi {
            background: rgba(10, 17, 30, 0.92); border: 1px solid rgba(100, 130, 168, 0.42);
            border-radius: 8px; padding: 4px 9px; font-family: var(--font-mono); font-size: 11.5px;
            color: #e2e8f0; display: inline-flex; align-items: center; gap: 5px;
        }
        .arc-cafe-kpi strong { color: #fde047; font-size: 13px; }
        .arc-cafe-kpi.freeze { border-color: #38bdf8; background: rgba(14, 65, 98, 0.85); color: #bae6fd; }
        .arc-cafe-seats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
        .arc-cafe-seat {
            background: rgba(12, 18, 32, 0.92); border: 1.5px solid rgba(100, 130, 168, 0.42);
            border-radius: 11px; padding: 9px; display: flex; flex-direction: column; gap: 7px;
            cursor: pointer; transition: border-color 0.14s ease, box-shadow 0.14s ease; text-align: left; color: #f8fafc;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-cafe-seat.active {
            border-color: #fbbf24; background: rgba(34, 24, 16, 0.93);
            box-shadow: 0 0 0 1px rgba(251, 191, 36, 0.45), 0 6px 18px rgba(251, 191, 36, 0.18);
        }
        .arc-cafe-seat.vip { border-color: rgba(244, 114, 182, 0.72); }
        .arc-cafe-guest-head { display: flex; align-items: center; gap: 8px; }
        .arc-cafe-guest-ava {
            width: 50px; height: 50px; border-radius: 9px; flex-shrink: 0;
            background: radial-gradient(circle, rgba(251, 191, 36, 0.18), rgba(7, 11, 20, 0.92) 78%);
            border: 1px solid rgba(251, 191, 36, 0.42); display: flex; align-items: center; justify-content: center;
            overflow: hidden; padding: 2px;
        }
        .arc-cafe-guest-ava img { width: 100%; height: 100%; object-fit: contain; }
        .arc-cafe-guest-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .arc-cafe-guest-name { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .arc-cafe-vip-tag {
            display: inline-block; width: fit-content; font-family: var(--font-mono); font-size: 9.5px; font-weight: 700;
            padding: 1px 6px; border-radius: 99px; background: rgba(244, 114, 182, 0.22);
            border: 1px solid rgba(244, 114, 182, 0.6); color: #fbcfe8;
        }
        .arc-cafe-guest-say {
            font-size: 11px; color: #cbd5e1; line-height: 1.35; font-style: italic;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 29px;
        }
        .arc-cafe-order-row {
            display: flex; align-items: center; justify-content: center; gap: 6px;
            background: rgba(6, 10, 19, 0.85); border: 1px solid rgba(100, 130, 168, 0.35); border-radius: 8px; padding: 6px;
        }
        .arc-cafe-ord-slot {
            width: 44px; height: 44px; border-radius: 8px; position: relative;
            background: rgba(20, 29, 46, 0.9); border: 1.5px solid rgba(148, 163, 184, 0.35);
            display: flex; align-items: center; justify-content: center; padding: 4px;
        }
        .arc-cafe-ord-slot img { width: 100%; height: 100%; object-fit: contain; }
        .arc-cafe-ord-slot.matched { border-color: #34d399; background: rgba(6, 78, 59, 0.72); }
        .arc-cafe-ord-slot.next { border-color: #fbbf24; box-shadow: 0 0 10px rgba(251, 191, 36, 0.35); }
        .arc-cafe-ord-idx {
            position: absolute; top: -5px; left: -5px; width: 16px; height: 16px; border-radius: 99px;
            background: #0f172a; border: 1px solid rgba(251, 191, 36, 0.65); color: #fde68a;
            font-family: var(--font-mono); font-size: 9px; font-weight: 800; display: flex; align-items: center; justify-content: center;
        }
        .arc-cafe-pat-track { width: 100%; height: 7px; border-radius: 99px; background: rgba(30, 41, 59, 0.92); overflow: hidden; }
        .arc-cafe-pat-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #34d399, #22c55e); transition: width 0.1s linear; }
        .arc-cafe-pat-fill.warn { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
        .arc-cafe-pat-fill.low { background: linear-gradient(90deg, #ef4444, #f43f5e); }
        .arc-cafe-pat-fill.frozen { background: linear-gradient(90deg, #38bdf8, #a5f3fc); }
        .arc-cafe-tray-box {
            background: rgba(11, 16, 28, 0.92); border: 1.5px solid rgba(251, 191, 36, 0.38);
            border-radius: 11px; padding: 9px 11px; display: flex; flex-direction: column; gap: 8px;
        }
        .arc-cafe-tray-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; }
        .arc-cafe-tray-slots { display: flex; align-items: center; gap: 6px; min-height: 40px; flex-wrap: wrap; }
        .arc-cafe-tray-chip {
            display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 8px;
            background: rgba(30, 41, 59, 0.92); border: 1px solid rgba(251, 191, 36, 0.5);
            font-size: 11.5px; color: #fef3c7; font-weight: 700;
        }
        .arc-cafe-tray-chip img { width: 22px; height: 22px; object-fit: contain; }
        .arc-cafe-menu { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 7px; }
        .arc-cafe-item-btn {
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
            min-height: 68px; padding: 6px 4px; border-radius: 10px; cursor: pointer;
            border: 1.5px solid rgba(100, 130, 168, 0.48); background: rgba(15, 24, 40, 0.92);
            color: #f1f5f9; font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 11.5px; font-weight: 700;
            transition: transform 0.1s ease, border-color 0.14s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-cafe-item-btn:hover:not(:disabled) { border-color: #fbbf24; background: rgba(48, 32, 16, 0.88); transform: translateY(-1px); }
        .arc-cafe-item-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .arc-cafe-item-btn img { width: 34px; height: 34px; object-fit: contain; }
        .arc-cafe-flash {
            font-family: var(--font-mono); font-size: 11.5px; padding: 6px 10px; border-radius: 7px;
            background: rgba(6, 78, 59, 0.65); border: 1px solid rgba(52, 211, 153, 0.55); color: #a7f3d0;
        }
        .arc-cafe-flash.err { background: rgba(127, 29, 29, 0.72); border-color: rgba(248, 113, 113, 0.65); color: #fecaca; }

        /* MAIN MENU 6 MINI-GAMES V4.0b */
        .arc-menu-hero {
            position: relative; width: 100%; border-radius: 13px; overflow: hidden;
            border: 1.5px solid rgba(56, 189, 248, 0.48);
            background-color: #070d19;
            background-image:
                linear-gradient(180deg, rgba(6, 11, 22, 0.52) 0%, rgba(8, 13, 24, 0.82) 44%, rgba(6, 10, 19, 0.96) 100%),
                var(--menu-bg);
            background-size: cover; background-position: center; background-repeat: no-repeat;
            padding: 22px 20px; display: flex; flex-direction: column; gap: 14px;
            box-shadow: 0 14px 36px rgba(0, 0, 0, 0.52), inset 0 0 42px rgba(0, 0, 0, 0.5);
        }
        .arc-menu-hero.theme-robco { border-color: rgba(34, 197, 94, 0.6); }
        .arc-menu-hero.theme-cafe { border-color: rgba(251, 191, 36, 0.58); }
        .arc-menu-top {
            display: flex; flex-direction: column; gap: 6px;
        }
        .arc-menu-kicker {
            display: inline-flex; align-items: center; gap: 7px; width: fit-content;
            font-family: var(--font-mono); font-size: 10.5px; font-weight: 800; letter-spacing: 0.1em;
            color: #7dd3fc; padding: 3px 10px; border-radius: 99px;
            background: rgba(7, 15, 30, 0.82); border: 1px solid rgba(56, 189, 248, 0.45);
        }
        .arc-menu-title {
            margin: 2px 0 0; font-family: "Chakra Petch", var(--font-ui), sans-serif;
            font-size: 26px; font-weight: 800; color: #fff; line-height: 1.15;
            text-shadow: 0 3px 14px rgba(0, 0, 0, 0.85);
        }
        .arc-menu-desc {
            font-size: 13.5px; color: #e2e8f0; line-height: 1.48; max-width: 680px;
            text-shadow: 0 2px 10px rgba(0, 0, 0, 0.9);
        }
        .arc-menu-bests {
            display: flex; flex-wrap: wrap; gap: 8px;
        }
        .arc-menu-best-chip {
            display: inline-flex; align-items: center; gap: 6px;
            padding: 6px 11px; border-radius: 8px;
            background: rgba(8, 14, 26, 0.88); border: 1px solid rgba(251, 191, 36, 0.42);
            font-family: var(--font-mono); font-size: 11.5px; color: #cbd5e1;
        }
        .arc-menu-best-chip strong { color: #fde047; font-size: 12.5px; }
        .arc-menu-cfg-box {
            background: rgba(7, 13, 25, 0.84); border: 1px solid rgba(100, 130, 168, 0.42);
            border-radius: 11px; padding: 13px 14px; display: flex; flex-direction: column; gap: 11px;
            backdrop-filter: blur(4px);
        }
        .arc-menu-diff-grid {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 9px;
        }
        .arc-menu-diff-card {
            border: 1.5px solid rgba(100, 130, 168, 0.46); background: rgba(12, 20, 36, 0.9);
            border-radius: 10px; padding: 11px 12px; cursor: pointer; text-align: left; color: #cbd5e1;
            display: flex; flex-direction: column; gap: 4px;
            transition: border-color 0.14s ease, background-color 0.14s ease, transform 0.12s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-menu-diff-card:hover { border-color: #38bdf8; color: #fff; transform: translateY(-1px); }
        .arc-menu-diff-card.active {
            border-color: #fbbf24; background: linear-gradient(145deg, rgba(245, 158, 11, 0.24), rgba(14, 116, 144, 0.22));
            color: #fff; box-shadow: 0 0 16px rgba(251, 191, 36, 0.22);
        }
        .arc-menu-diff-card strong {
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 14px; color: #fef3c7;
        }
        .arc-menu-diff-card span { font-family: var(--font-mono); font-size: 10.5px; color: #94a3b8; line-height: 1.35; }
        .arc-menu-diff-card.active span { color: #e2e8f0; }
        .arc-menu-cta-row {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
            padding-top: 4px;
        }
        .arc-menu-start-btn {
            display: inline-flex; align-items: center; justify-content: center; gap: 9px;
            padding: 13px 30px; border-radius: 11px; cursor: pointer;
            border: 2px solid #fbbf24;
            background: linear-gradient(135deg, #f59e0b, #ea580c);
            color: #fffbeb; font-family: "Chakra Petch", var(--font-ui), sans-serif;
            font-size: 16.5px; font-weight: 800; letter-spacing: 0.05em;
            box-shadow: 0 8px 24px rgba(234, 88, 12, 0.42);
            transition: transform 0.14s ease, filter 0.14s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-menu-start-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }
        .arc-menu-start-btn.robco {
            border-color: #4ade80; background: linear-gradient(135deg, #16a34a, #047857);
            box-shadow: 0 8px 24px rgba(22, 163, 74, 0.42);
        }
        .arc-menu-start-btn.cafe {
            border-color: #fde047; background: linear-gradient(135deg, #d97706, #b45309);
            box-shadow: 0 8px 24px rgba(217, 119, 6, 0.42);
        }

        /* IN-GAME PAUSE OVERLAY & CONTROLS */
        .arc-ctrl-actions { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; }
        .arc-stage-rel { position: relative; width: 100%; }
        .arc-stage-rel.is-paused > :not(.arc-pause-overlay) {
            filter: blur(7px) brightness(0.45); pointer-events: none; user-select: none;
        }
        .arc-pause-overlay {
            position: absolute; inset: 0; z-index: 30; border-radius: 12px;
            background: rgba(5, 10, 20, 0.78); backdrop-filter: blur(5px);
            display: flex; align-items: center; justify-content: center; padding: 18px;
        }
        .arc-pause-card {
            background: linear-gradient(155deg, rgba(16, 27, 45, 0.98), rgba(8, 13, 24, 0.98));
            border: 1.5px solid rgba(56, 189, 248, 0.6); border-radius: 13px;
            padding: 20px 22px; max-width: 380px; width: 100%; text-align: center;
            display: flex; flex-direction: column; align-items: center; gap: 11px;
            box-shadow: 0 18px 44px rgba(0, 0, 0, 0.65);
        }
        .arc-pause-title {
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 20px; font-weight: 800; color: #fff;
        }
        .arc-pause-sub { font-size: 12.5px; color: #cbd5e1; line-height: 1.45; }
        .arc-pause-btns { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 4px; }

        /* EX SKILL CUT-IN OVERLAY V4.0b (FULL-BODY MAIN SPRITE) */
        .arc-cutin-overlay {
            position: fixed; inset: 0; z-index: 2600; cursor: pointer;
            display: flex; align-items: center; justify-content: center; overflow: hidden;
            opacity: 0; transition: opacity 0.2s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-cutin-overlay.show { opacity: 1; }
        .arc-cutin-backdrop {
            position: absolute; inset: 0;
            background:
                radial-gradient(circle at 72% 48%, color-mix(in srgb, var(--ci-color, #fbbf24) 36%, transparent), rgba(4, 8, 18, 0.9) 62%),
                rgba(4, 8, 17, 0.86);
            backdrop-filter: blur(6px);
        }
        .arc-cutin-slash {
            position: absolute; left: -12%; right: -12%; top: 50%; height: 290px;
            transform: translateY(-50%) skewY(-6deg) scaleX(0.2);
            background: linear-gradient(90deg,
                rgba(6, 11, 22, 0.94) 0%,
                color-mix(in srgb, var(--ci-color, #fbbf24) 26%, rgba(8, 15, 30, 0.94)) 46%,
                color-mix(in srgb, var(--ci-color, #fbbf24) 44%, rgba(10, 18, 34, 0.92)) 100%);
            border-top: 3px solid var(--ci-color, #fbbf24);
            border-bottom: 3px solid var(--ci-color, #fbbf24);
            box-shadow: 0 0 42px color-mix(in srgb, var(--ci-color, #fbbf24) 55%, transparent);
            transition: transform 0.34s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .arc-cutin-overlay.show .arc-cutin-slash { transform: translateY(-50%) skewY(-6deg) scaleX(1); }
        .arc-cutin-band {
            position: relative; z-index: 2; width: min(1040px, 94vw);
            display: flex; align-items: center; justify-content: space-between; gap: 18px;
            padding: 14px 20px; pointer-events: none;
        }
        .arc-cutin-info {
            flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 7px;
            transform: translateX(-46px); opacity: 0;
            transition: transform 0.38s cubic-bezier(0.16, 1, 0.3, 1) 0.06s, opacity 0.28s ease 0.06s;
        }
        .arc-cutin-overlay.show .arc-cutin-info { transform: translateX(0); opacity: 1; }
        .arc-cutin-kicker {
            display: inline-block; width: fit-content;
            font-family: var(--font-mono); font-size: 11px; font-weight: 800; letter-spacing: 0.12em;
            color: var(--ci-color, #fbbf24); padding: 3px 10px; border-radius: 6px;
            background: rgba(6, 11, 22, 0.85); border: 1px solid var(--ci-color, #fbbf24);
        }
        .arc-cutin-char {
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 20px; font-weight: 700;
            color: #e2e8f0; text-shadow: 0 2px 12px rgba(0, 0, 0, 0.85);
        }
        .arc-cutin-skill-vi {
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 36px; font-weight: 900;
            color: #fff; line-height: 1.08; text-transform: uppercase;
            text-shadow: 0 0 24px color-mix(in srgb, var(--ci-color, #fbbf24) 70%, transparent), 0 4px 16px rgba(0, 0, 0, 0.92);
        }
        .arc-cutin-skill-en {
            font-family: var(--font-mono); font-size: 12.5px; font-weight: 700; letter-spacing: 0.08em;
            color: #fde68a; text-transform: uppercase;
        }
        .arc-cutin-quote {
            margin-top: 4px; font-size: 14px; color: #f8fafc; line-height: 1.45; font-style: italic;
            max-width: 520px; text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
        }
        .arc-cutin-eff {
            margin-top: 4px; display: inline-block; width: fit-content; max-width: 100%;
            font-family: var(--font-mono); font-size: 12.5px; font-weight: 800; color: #6ee7b7;
            padding: 6px 12px; border-radius: 8px;
            background: rgba(6, 78, 59, 0.72); border: 1px solid rgba(52, 211, 153, 0.65);
        }
        .arc-cutin-sprite-wrap {
            flex: 0 0 42%; max-width: 440px; height: min(76vh, 560px);
            display: flex; align-items: center; justify-content: center;
            transform: translateX(72px) scale(0.92); opacity: 0;
            transition: transform 0.42s cubic-bezier(0.16, 1, 0.3, 1) 0.04s, opacity 0.28s ease 0.04s;
        }
        .arc-cutin-overlay.show .arc-cutin-sprite-wrap { transform: translateX(0) scale(1); opacity: 1; }
        .arc-cutin-sprite {
            max-width: 100%; max-height: 100%; object-fit: contain;
            filter: drop-shadow(0 0 24px color-mix(in srgb, var(--ci-color, #fbbf24) 52%, transparent)) drop-shadow(0 12px 24px rgba(0, 0, 0, 0.72));
            user-select: none; -webkit-user-drag: none;
        }
        .arc-cutin-skip-hint {
            position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 3;
            font-family: var(--font-mono); font-size: 11.5px; color: rgba(226, 232, 240, 0.82);
            padding: 5px 14px; border-radius: 99px;
            background: rgba(6, 11, 22, 0.78); border: 1px solid rgba(148, 163, 184, 0.35);
            pointer-events: none;
        }
        @media (prefers-reduced-motion: reduce) {
            .arc-cutin-overlay, .arc-cutin-slash, .arc-cutin-info, .arc-cutin-sprite-wrap {
                transition: none !important;
            }
        }

        /* RESPONSIVE <= 960px (TABLET & MOBILE 1 CỘT MƯỢT MÀ) */
        @media (max-width: 960px) {
            .arc-main-grid { grid-template-columns: 1fr; gap: 10px; }
            .arc-mod-grid { grid-template-columns: 1fr; }
            .arc-summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .arc-crt-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 768px), (pointer: coarse) {
            .arc-header-bar { padding: 9px 11px; gap: 8px; }
            .arc-title { font-size: 15.5px; }
            .arc-header-actions { width: 100%; justify-content: space-between; }
            .arc-bgm-strip { flex: 1; justify-content: space-between; }
            .arc-bgm-strip .sfx-slider, .arc-bgm-strip .sfx-vol-pct { display: none !important; }
            .arc-tabs-bar {
                display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
                overflow-x: visible; padding: 7px; gap: 6px;
            }
            .arc-tab-btn { width: 100%; justify-content: center; white-space: nowrap; min-height: 40px; padding: 6px 8px; font-size: 12px; }
            .arc-menu-hero { padding: 15px 13px; gap: 11px; }
            .arc-menu-title { font-size: 21px; }
            .arc-menu-start-btn { width: 100%; font-size: 15px; padding: 12px 18px; }
            .arc-cutin-band { flex-direction: column-reverse; text-align: center; gap: 10px; padding: 10px 14px 46px; }
            .arc-cutin-info { align-items: center; }
            .arc-cutin-skill-vi { font-size: 24px; }
            .arc-cutin-quote { font-size: 12.5px; }
            .arc-cutin-sprite-wrap { flex: none; width: 100%; max-width: 280px; height: 38vh; }
            .arc-cutin-slash { height: 220px; }
            .arc-stage-box { padding: 11px 9px; gap: 10px; }
            .arc-voice-btn { width: 100%; max-width: 320px; min-height: 48px; }
            .arc-sil-stage { height: 180px; }
            .arc-opt-btn { min-height: 46px; padding: 9px 10px; font-size: 12.5px; }
            .arc-crt { padding: 11px 9px 24px; }
            .arc-crt-dump, .arc-crt-dump.wide-words { grid-template-columns: 1fr; font-size: 13px; }
            .arc-crt-tok { padding: 4px 7px; min-height: 32px; display: inline-flex; align-items: center; border-radius: 5px; }
            .arc-crt-tok.word { background: rgba(52, 211, 153, 0.14); border: 1px solid rgba(52, 211, 153, 0.38); }
            .arc-crt-tok.bracket { background: rgba(167, 243, 208, 0.12); border: 1px solid rgba(167, 243, 208, 0.34); }
            .arc-crt-tok.used { background: transparent; border-color: transparent; }
            .arc-mem-grid, .arc-mem-grid.cols-6 { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; width: min(100%, 420px); }
            .arc-2048-board { width: min(100%, 350px); gap: 6px; padding: 7px; }
            .arc-cafe-seats { grid-template-columns: 1fr; }
            .arc-cafe-menu { grid-template-columns: repeat(3, minmax(0, 1fr)); }
            .arc-cafe-item-btn { min-height: 58px; }
        }
    `;

    // =========================================================================
    // TRẠNG THÁI CHUNG 6 MINI-GAMES (V4.0b: MAIN MENU + PAUSE + CUT-IN)
    // =========================================================================
    let hostContainer = null;
    let activeMode = "voice"; // voice | silhouette | hack | memory | 2048 | cafe
    const modeScreen = {
        voice: "menu",
        silhouette: "menu",
        hack: "menu",
        memory: "menu",
        "2048": "menu",
        cafe: "menu",
    };
    let arcadePaused = false;
    const menuPreviewRefs = {};

    function getMenuPreviewRef(mode, tier) {
        const key = `${mode}:${tier}`;
        if (!menuPreviewRefs[key]) {
            menuPreviewRefs[key] = ElmoAudienceEngine.pickReferee(tier);
        }
        return menuPreviewRefs[key];
    }

    function getActiveQuizQuestion() {
        if (activeMode === "voice" && vRun && vRun.current && !vRun.answered && !vRun.finished) return vRun.current;
        if (activeMode === "silhouette" && sRun && sRun.current && !sRun.answered && !sRun.finished) return sRun.current;
        return null;
    }

    function pauseActiveQuestionClock() {
        const q = getActiveQuizQuestion();
        if (q && !q.pauseMark) q.pauseMark = Date.now();
    }

    function resumeActiveQuestionClock() {
        const q = getActiveQuizQuestion();
        if (q && q.pauseMark) {
            q.pausedMs = (q.pausedMs || 0) + Math.max(0, Date.now() - q.pauseMark);
            q.pauseMark = 0;
        }
    }

    function getQuestionElapsedMs(q) {
        if (!q || !q.startedAt) return 250;
        const holdNow = q.pauseMark ? Math.max(0, Date.now() - q.pauseMark) : 0;
        return Math.max(250, Date.now() - q.startedAt - (q.pausedMs || 0) - holdNow);
    }

    function returnToMainMenu(mode) {
        const target = mode || activeMode;
        closeCutInOverlay(false);
        arcadePaused = false;
        clearAllArcadeTimers();
        stopAllAudioClean();
        modeScreen[target] = "menu";
        renderActiveMode();
    }

    function setArcadePaused(paused) {
        const next = Boolean(paused);
        if (arcadePaused === next) return;
        arcadePaused = next;
        if (arcadePaused) pauseActiveQuestionClock();
        else if (!cutInActive) resumeActiveQuestionClock();
        renderActiveMode();
    }

    function renderPauseOverlayHtml(modeLabel) {
        if (!arcadePaused) return "";
        return `
            <div class="arc-pause-overlay" role="dialog" aria-label="Đã tạm dừng ${esc(modeLabel)}">
                <div class="arc-pause-card">
                    <div class="arc-kicker">TACTICAL PAUSE // ĐỒNG HỒ ĐÃ ĐÓNG BĂNG</div>
                    <div class="arc-pause-title">⏸ TẠM DỪNG — ${esc(modeLabel)}</div>
                    <div class="arc-pause-sub">Bộ đếm giờ và thanh kiên nhẫn đã được giữ nguyên. Bấm Tiếp tục khi bạn sẵn sàng quay lại bàn chơi!</div>
                    <div class="arc-pause-btns">
                        <button type="button" class="g-btn accent" id="arcPauseResumeBtn">▶ Tiếp tục trận đấu</button>
                        <button type="button" class="g-btn" id="arcPauseMenuBtn">↺ Về Main Menu</button>
                    </div>
                </div>
            </div>
        `;
    }

    function bindInGamePauseMenuBtns(mode) {
        const pBtn = document.getElementById("arcPauseToggleBtn");
        if (pBtn) pBtn.addEventListener("click", () => setArcadePaused(!arcadePaused));
        const mBtn = document.getElementById("arcBackMenuBtn");
        if (mBtn) mBtn.addEventListener("click", () => returnToMainMenu(mode));
        const resBtn = document.getElementById("arcPauseResumeBtn");
        if (resBtn) resBtn.addEventListener("click", () => setArcadePaused(false));
        const pmBtn = document.getElementById("arcPauseMenuBtn");
        if (pmBtn) pmBtn.addEventListener("click", () => returnToMainMenu(mode));
    }

    // --- Mode 1: Đoán Giọng (Set Run / Freeplay + Modifiers) ---
    const vCfg = {
        runMode: "set",      // "set" | "freeplay"
        qCount: 10,          // 5 | 10 | 15 | 20 | 30
        livesMax: 3,         // 0 (∞) | 3 | 1
        optCount: 4,         // 2 | 4 | 6 | 8
        timeLimit: 15,       // 0 | 20 | 15 | 10 | 5
        helpBudget: 1,       // 0 | 1 | 2 | 3 | 5
        poolFilter: "all",   // all | gfl2 | gfl1 | s5 | owned
        listenOnce: false,
        hideMeta: false,
        localOnly: (typeof navigator !== "undefined" && navigator.onLine === false),
    };
    let vShowMod = false;
    let vRun = null;
    let vTimer = null;
    let vIsPlayingAudio = false;

    // --- Mode 2: Soi Bóng Súng (Set Run / Freeplay + Modifiers + Chống Bẫy) ---
    const sCfg = {
        runMode: "set",
        qCount: 10,
        livesMax: 3,
        optCount: 4,
        timeLimit: 15,
        helpBudget: 1,
        poolFilter: "all",   // all | guns | melee | fallout | tdoll
        onlyTransp: true,
        noHints: false,
        rotFlip: false,
        zoomCrop: false,
    };
    let sShowMod = false;
    let sRun = null;
    let sTimer = null;

    // --- Mode 3: Hack RobCo ---
    let hackDiff = "advanced";
    let hackState = null;
    let hackRef = null, hackHelpUsed = false, hackLastHelp = null;

    // --- Mode 4: Lật Thẻ Chibi ---
    let memDiff = "normal";
    let memState = null;
    let memLockTimer = null, memPeekTimer = null;
    let memRef = null, memHelpUsed = false, memLastHelp = null;

    // --- Mode 5: Elmo 2048 ---
    let g2048Diff = "normal";
    let g2048 = null;
    let g2048Ref = null, g2048HelpUsed = false, g2048LastHelp = null;

    // --- Mode 6: Café Zucchero Rush ---
    let cafeDiff = "normal";
    let cafeState = null;
    let cafeTimer = null, cafeClearTrayTimer = null;
    let cafeRef = null, cafeHelpUsed = false, cafeLastHelp = null;

    function clearAllArcadeTimers() {
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
        if (memLockTimer) { clearTimeout(memLockTimer); memLockTimer = null; }
        if (memPeekTimer) { clearTimeout(memPeekTimer); memPeekTimer = null; }
        if (cafeTimer) { clearInterval(cafeTimer); cafeTimer = null; }
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
    }

    function ensureStylesInjected() {
        if (!document.getElementById("elmoArcadeStyles")) {
            const st = document.createElement("style");
            st.id = "elmoArcadeStyles";
            st.textContent = ARCADE_CSS;
            document.head.appendChild(st);
        }
    }

    let keyListenerBound = false;
    function bindGlobalArcadeListeners() {
        if (keyListenerBound) return;
        keyListenerBound = true;
        document.addEventListener("keydown", (e) => {
            if (!arcadeActive) return;
            if (e.key === "Escape" && cutInActive) {
                e.preventDefault();
                closeCutInOverlay(true);
                return;
            }
            unlockArcadeBgmOnGesture();
            if (activeMode === "2048" && modeScreen["2048"] === "play" && !arcadePaused && !cutInActive && g2048 && !g2048.over) {
                const mapDir = {
                    ArrowUp: "up", w: "up", W: "up",
                    ArrowDown: "down", s: "down", S: "down",
                    ArrowLeft: "left", a: "left", A: "left",
                    ArrowRight: "right", d: "right", D: "right",
                };
                const dir = mapDir[e.key];
                if (dir) {
                    e.preventDefault();
                    move2048(dir);
                }
            }
        });
    }

    function ensureHubFrameMounted(targetHost) {
        ensureStylesInjected();
        bindGlobalArcadeListeners();
        hostContainer = targetHost || document.getElementById("arcadeStageHost");
        if (!hostContainer) return false;
        if (!hostContainer.querySelector("#arcHubFrame")) {
            hostContainer.innerHTML = `
                <div class="arc-hub-frame" id="arcHubFrame">
                    <div class="arc-header-bar">
                        <div class="arc-brand-box">
                            <img class="arc-brand-ico" src="${ARC_ICONS.tab_command_hub}" alt="" decoding="async">
                            <div>
                                <div class="arc-kicker">MBV ELMO TACTICAL SIMULATOR // V4.0b</div>
                                <h2 class="arc-title">PHÒNG HUẤN LUYỆN CHIẾN THUẬT ELMO</h2>
                            </div>
                        </div>
                        <div class="arc-header-actions">
                            <button type="button" class="arc-cutin-btn" id="arcCutInToggleBtn" aria-pressed="true" title="Bật/Tắt hiệu ứng EX Skill Cut-In toàn thân khi Nhờ Khán Giả"></button>
                            <div class="arc-bgm-strip" title="Nhạc nền không lời độc lập cho từng Mini-Game (6 bài riêng biệt, tự bàn giao với Pip-Radio)">
                                <button type="button" class="arc-bgm-btn" id="arcBgmToggleBtn" aria-pressed="true"></button>
                                <span class="arc-bgm-now" id="arcBgmNowTxt"></span>
                                <input type="range" class="sfx-slider" id="arcBgmVolSlider" min="0" max="100" value="32" aria-label="Âm lượng nhạc Mini-Game">
                                <span class="sfx-vol-pct" id="arcBgmVolPct">32%</span>
                            </div>
                        </div>
                    </div>
                    <div class="arc-tabs-bar" id="arcModeTabs" role="tablist" aria-label="Chọn 6 Mini-Game">
                        <button type="button" class="arc-tab-btn active" data-arc-mode="voice">${ico("game_voice_quiz")} <span>Đoán Giọng</span></button>
                        <button type="button" class="arc-tab-btn" data-arc-mode="silhouette">${ico("game_weapon_quiz")} <span>Soi Bóng Súng</span></button>
                        <button type="button" class="arc-tab-btn" data-arc-mode="hack">${ico("game_hack_robco")} <span>Hack RobCo</span></button>
                        <button type="button" class="arc-tab-btn" data-arc-mode="memory">${ico("game_memory")} <span>Lật Thẻ Chibi</span></button>
                        <button type="button" class="arc-tab-btn" data-arc-mode="2048">${ico("game_2048")} <span>Elmo 2048</span></button>
                        <button type="button" class="arc-tab-btn" data-arc-mode="cafe">${ico("game_zucchero")} <span>Café Zucchero</span></button>
                    </div>
                    <div id="arcadeBody"></div>
                </div>
            `;
            hostContainer.addEventListener("pointerdown", unlockArcadeBgmOnGesture, { passive: true });
            document.getElementById("arcCutInToggleBtn").addEventListener("click", () => {
                arcadeCutInEnabled = !arcadeCutInEnabled;
                try { localStorage.setItem(ARC_CUTIN_KEY, arcadeCutInEnabled ? "1" : "0"); } catch (_) {}
                syncCutInBtnUi();
            });
            document.getElementById("arcModeTabs").addEventListener("click", (e) => {
                const btn = e.target.closest("[data-arc-mode]");
                if (!btn) return;
                const next = btn.getAttribute("data-arc-mode") || "voice";
                if (next === activeMode && modeScreen[next] === "menu") return;
                closeCutInOverlay(false);
                arcadePaused = false;
                activeMode = next;
                modeScreen[next] = "menu";
                clearAllArcadeTimers();
                stopAllAudioClean();
                syncModeTabs();
                syncArcadeBgmPlayback();
                renderActiveMode();
            });
            document.getElementById("arcBgmToggleBtn").addEventListener("click", () => {
                arcadeBgmEnabled = !arcadeBgmEnabled;
                try { localStorage.setItem(ARC_BGM_EN_KEY, arcadeBgmEnabled ? "1" : "0"); } catch (_) {}
                syncArcadeBgmPlayback();
            });
            document.getElementById("arcBgmVolSlider").addEventListener("input", (e) => {
                const v = Math.max(0, Math.min(1, Number(e.target.value) / 100));
                arcadeBgmVolume = v;
                if (v > 0 && !arcadeBgmEnabled) {
                    arcadeBgmEnabled = true;
                    try { localStorage.setItem(ARC_BGM_EN_KEY, "1"); } catch (_) {}
                }
                try { localStorage.setItem(ARC_BGM_VOL_KEY, String(v)); } catch (_) {}
                syncArcadeBgmPlayback();
            });
        }
        return true;
    }

    function syncModeTabs() {
        document.querySelectorAll("#arcModeTabs [data-arc-mode]").forEach((b) => {
            b.classList.toggle("active", b.getAttribute("data-arc-mode") === activeMode);
        });
    }

    // Helper dựng layout 2 cột thống nhất cho cả 6 Mini-Game (Cột chính = Sân chơi | Cột phải = Giám khảo + Khán giả + KPI + Thưởng ngày)
    function renderTwoColArcade({ stageHtml, ref, helpLeft = 0, helpTotal = 1, lastHelp = null, canHelp = false, kpiRows = [], onCallHelp = null }) {
        const body = document.getElementById("arcadeBody");
        if (!body) return null;
        dailyState = loadDailyState();
        const claimed = dailyState.claimed;
        const pct = Math.min(100, Math.round((claimed / DAILY_MAX_CLAIMS) * 100));
        const dailyDone = claimed >= DAILY_MAX_CLAIMS;

        const refText = ref ? (ref.customMsg || ref[ref.mood] || ref.start) : "";
        const tierLabel = !ref ? "" : (ref.tier === "easy" ? "Giám khảo Dễ" : (ref.tier === "hard" ? "Giám khảo Khó" : "Giám khảo Chuẩn"));
        const helpDisabled = (!canHelp || helpLeft <= 0);
        const helpBtnLabel = helpTotal <= 0
            ? "Đã khóa trợ giúp (0/0)"
            : (helpLeft > 0 ? `Nhờ Khán Giả (${helpLeft}/${helpTotal})` : `Đã hết lượt trợ giúp (0/${helpTotal})`);

        body.innerHTML = `
            <div class="arc-main-grid">
                <div class="arc-stage-col">${stageHtml}</div>
                <aside class="arc-side-col" aria-label="Bảng Giám Khảo và Thống kê">
                    ${ref ? `
                        <div class="arc-side-card">
                            <div class="arc-side-head">
                                <span>GIÁM KHẢO CẦM CÒI</span>
                                <span class="arc-ref-tier">${esc(tierLabel)}</span>
                            </div>
                            <div class="arc-ref-row">
                                <div class="arc-ref-ava"><img src="${esc(ref.chibi)}" alt="${esc(ref.name)}" decoding="async"></div>
                                <div style="min-width:0;">
                                    <div class="arc-ref-name">${esc(ref.name)}</div>
                                    <div class="arc-ref-quote">"${esc(refText)}"</div>
                                </div>
                            </div>
                        </div>
                    ` : ""}

                    <div class="arc-side-card">
                        <div class="arc-side-head">
                            <span style="display:inline-flex; align-items:center; gap:5px;">${ico("hud_audience")} CHI VIỆN KHÁN GIẢ</span>
                            <span style="color:#fde047;">${helpLeft}/${helpTotal}</span>
                        </div>
                        <button type="button" class="arc-help-btn ${helpDisabled ? "used" : ""}" id="arcCallAudienceBtn" ${helpDisabled ? "disabled" : ""}>
                            ${ico("hud_audience")} <span>${esc(helpBtnLabel)}</span>
                        </button>
                        ${lastHelp ? `
                            <div class="arc-aud-bubble" style="border-color:${esc(lastHelp.group.color)};">
                                <div class="arc-aud-ava"><img src="${esc(lastHelp.chibi)}" alt="${esc(lastHelp.name)}" decoding="async"></div>
                                <div class="arc-aud-content">
                                    <div class="arc-aud-name" style="color:${esc(lastHelp.group.color)};">${esc(lastHelp.name)}</div>
                                    ${lastHelp.ex ? `<div class="arc-aud-ex-tag" title="${esc(lastHelp.ex.skillEn)}">⚡ ${esc(lastHelp.ex.skillVi)}</div>` : ""}
                                    <div class="arc-aud-quote">"${esc(lastHelp.line)}"</div>
                                    ${lastHelp.effectNote ? `<div class="arc-aud-eff">${esc(lastHelp.effectNote)}</div>` : ""}
                                </div>
                            </div>
                        ` : `<div style="font-size:11.5px; color:#94a3b8; line-height:1.4;">Bấm nút trên để gọi ngẫu nhiên 1 đồng đội từ Tàu Elmo ra chi viện bất ngờ!</div>`}
                    </div>

                    ${kpiRows.length ? `
                        <div class="arc-side-card">
                            <div class="arc-side-head"><span>THÔNG SỐ VÁN HIỆN TẠI</span></div>
                            <div class="arc-kpi-list">
                                ${kpiRows.map(([lbl, val]) => `<div class="arc-kpi-row"><span>${lbl}</span><strong>${val}</strong></div>`).join("")}
                            </div>
                        </div>
                    ` : ""}

                    <div class="arc-side-card arc-daily-card ${dailyDone ? "done" : ""}">
                        <div class="arc-side-head">
                            <span style="display:inline-flex; align-items:center; gap:5px;">${ico("hud_trophy")} THƯỞNG HẰNG NGÀY</span>
                            <strong style="color:${dailyDone ? "#6ee7b7" : "#fde047"};">${claimed}/${DAILY_MAX_CLAIMS}</strong>
                        </div>
                        <div class="arc-daily-bar"><div class="arc-daily-fill" style="width:${pct}%;"></div></div>
                        <div style="font-family:var(--font-mono); font-size:10.5px; color:${dailyDone ? "#6ee7b7" : "#fde68a"}; line-height:1.45;">
                            ${dailyDone
                                ? "Đã nhận đủ 3/3 lượt thưởng hôm nay (làm mới lúc 00:00)."
                                : `+${DAILY_REWARD_STD} Vé Thường + ${DAILY_REWARD_PROD}×4 Tài nguyên Xưởng mỗi mốc thắng (tối đa 3 lần/ngày).`}
                        </div>
                    </div>
                </aside>
            </div>
        `;

        const callBtn = document.getElementById("arcCallAudienceBtn");
        if (callBtn && typeof onCallHelp === "function") {
            callBtn.addEventListener("click", onCallHelp);
        }
        return body;
    }

    // =========================================================================
    // MAIN MENU RIÊNG CÓ ẢNH NỀN CHỦ ĐỀ CHO CẢ 6 MINI-GAMES (V4.0b)
    // =========================================================================
    function renderModeMainMenu(mode) {
        dailyState = loadDailyState();
        const bgUrl = ARC_MENU_BGS[mode] || ARC_MENU_BGS.voice;
        const trKey = MODE_BGM_MAP[mode] || "quiz";
        const bgmInfo = ARC_BGM_TRACKS[trKey] || ARC_BGM_TRACKS.quiz;

        let kicker = "";
        let title = "";
        let desc = "";
        let themeCls = "";
        let startLabel = "▶ BẮT ĐẦU";
        let startCls = "";
        let bestChips = [];
        let cfgHtml = "";
        let refTier = "normal";
        let kpiRows = [];

        if (mode === "voice") {
            const mult = calcQuizMultiplier(vCfg, "voice");
            refTier = mult >= 1.9 ? "hard" : (mult <= 1.2 ? "easy" : "normal");
            kicker = `${ico("game_voice_quiz")} MINI-GAME 01 // VOICE RECOGNITION`;
            title = "ĐOÁN GIỌNG T-DOLL";
            desc = "Nghe đoạn thoại thật từ kho giọng T-Doll MBV Elmo và nhận diện đúng chiến binh trước khi hết giờ!";
            bestChips = [
                ["Điểm cao nhất", dailyState.bestVoiceScore ? dailyState.bestVoiceScore.toLocaleString("vi-VN") : "—"],
                ["Chuỗi dài nhất", dailyState.bestVoiceStreak ? `${dailyState.bestVoiceStreak} câu` : "—"],
                ["Hạng cao nhất", dailyState.bestVoiceRank || "—"],
            ];
            cfgHtml = `
                <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                    <div class="arc-mode-seg">
                        <button type="button" class="arc-diff-btn ${vCfg.runMode === "set" ? "active" : ""}" data-m-vrunmode="set">Chiến Dịch (${vCfg.qCount} câu)</button>
                        <button type="button" class="arc-diff-btn ${vCfg.runMode === "freeplay" ? "active" : ""}" data-m-vrunmode="freeplay">Tự Do (Freeplay)</button>
                    </div>
                    <span class="arc-mult-badge">Hệ số điểm: ×${mult.toFixed(2)}</span>
                </div>
                ${renderVoiceModifierPanel(true)}
            `;
            kpiRows = [
                ["Chế độ chọn", vCfg.runMode === "set" ? `Chiến Dịch ${vCfg.qCount} câu` : "Tự Do (Freeplay)"],
                ["Hệ số Modifier", `×${mult.toFixed(2)}`],
                ["Bể giọng sẵn sàng", `${LOCAL_VOICE_DOLLS.length} cục bộ / ${ALL_VOICE_DOLLS.length} tổng`],
                ["Nhạc nền riêng", bgmInfo.title],
            ];
        } else if (mode === "silhouette") {
            const mult = calcQuizMultiplier(sCfg, "sil");
            refTier = mult >= 1.9 ? "hard" : (mult <= 1.2 ? "easy" : "normal");
            kicker = `${ico("game_weapon_quiz")} MINI-GAME 02 // ARMORY SILHOUETTE`;
            title = "SOI BÓNG VŨ KHÍ";
            desc = "Nhận diện chuẩn xác khí tài từ bản vẽ bóng đen kho vũ khí Elmo — chống bẫy đồng loại, đậm chất xạ thủ!";
            bestChips = [
                ["Điểm cao nhất", dailyState.bestSilScore ? dailyState.bestSilScore.toLocaleString("vi-VN") : "—"],
                ["Chuỗi dài nhất", dailyState.bestSilStreak ? `${dailyState.bestSilStreak} câu` : "—"],
                ["Hạng cao nhất", dailyState.bestSilRank || "—"],
            ];
            cfgHtml = `
                <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                    <div class="arc-mode-seg">
                        <button type="button" class="arc-diff-btn ${sCfg.runMode === "set" ? "active" : ""}" data-m-srunmode="set">Chiến Dịch (${sCfg.qCount} câu)</button>
                        <button type="button" class="arc-diff-btn ${sCfg.runMode === "freeplay" ? "active" : ""}" data-m-srunmode="freeplay">Tự Do (Freeplay)</button>
                    </div>
                    <span class="arc-mult-badge">Hệ số điểm: ×${mult.toFixed(2)}</span>
                </div>
                ${renderSilModifierPanel(true)}
            `;
            kpiRows = [
                ["Chế độ chọn", sCfg.runMode === "set" ? `Chiến Dịch ${sCfg.qCount} câu` : "Tự Do (Freeplay)"],
                ["Hệ số Modifier", `×${mult.toFixed(2)}`],
                ["Kho khí tài", `${SILHOUETTE_TRANSP_WEAPONS.length} tách nền / ${SILHOUETTE_ALL_LOCAL_WEAPONS.length} tổng`],
                ["Nhạc nền riêng", bgmInfo.title],
            ];
        } else if (mode === "hack") {
            const cfg = HACK_BANKS[hackDiff] || HACK_BANKS.advanced;
            refTier = cfg.tier;
            kicker = `${ico("game_hack_robco")} MINI-GAME 03 // ROBCO TERMLINK`;
            title = "HACK TERMINAL ROBCO";
            desc = "Phá khóa mật mã 4 cấp độ Fallout 4: so khớp chỉ số Likeness và săn cụm ngoặc [], <>, {}, () để hồi lượt!";
            themeCls = "theme-robco";
            startLabel = "▶ KẾT NỐI TERMINAL";
            startCls = "robco";
            bestChips = [
                ["Máy đã phá", `${dailyState.bestHackWins || 0} lần`],
                ["Cấp cao nhất", dailyState.bestHackDiff ? dailyState.bestHackDiff.toUpperCase() : "—"],
            ];
            cfgHtml = `
                <div class="arc-mod-lbl">CHỌN CẤP ĐỘ BẢO MẬT TERMINAL</div>
                <div class="arc-menu-diff-grid">
                    ${["novice", "advanced", "expert", "master"].map((dk) => {
                        const hb = HACK_BANKS[dk];
                        return `
                            <button type="button" class="arc-menu-diff-card ${hackDiff === dk ? "active" : ""}" data-m-hdiff="${dk}">
                                <strong>${dk.toUpperCase()}</strong>
                                <span>${esc(hb.label)} · ${hb.wordCount} từ khóa</span>
                            </button>
                        `;
                    }).join("")}
                </div>
            `;
            kpiRows = [
                ["Cấp độ khóa", cfg.label],
                ["Tổng số máy đã hack", `${dailyState.bestHackWins || 0}`],
                ["Nhạc nền riêng", bgmInfo.title],
            ];
        } else if (mode === "memory") {
            refTier = memDiff === "easy" ? "easy" : (memDiff === "master" ? "hard" : "normal");
            kicker = `${ico("game_memory")} MINI-GAME 04 // NEURAL DORM MEMORY`;
            title = "LẬT THẺ CHIBI 3D";
            desc = "Lật mở cặp thẻ Chibi T-Doll đáng yêu, nghe giọng mừng mỗi khi ghép đúng và săn kỷ lục dưới 14 lượt ở bàn 4×4!";
            bestChips = [
                ["Kỷ lục 3×4", dailyState.bestMemEasy ? `${dailyState.bestMemEasy} lượt` : "—"],
                ["Kỷ lục 4×4", dailyState.bestMem ? `${dailyState.bestMem} lượt` : "—"],
                ["Kỷ lục 6×4", dailyState.bestMemMaster ? `${dailyState.bestMemMaster} lượt` : "—"],
            ];
            cfgHtml = `
                <div class="arc-mod-lbl">CHỌN KÍCH THƯỚC BÀN THẺ</div>
                <div class="arc-menu-diff-grid">
                    <button type="button" class="arc-menu-diff-card ${memDiff === "easy" ? "active" : ""}" data-m-mdiff="easy">
                        <strong>Dễ · 3×4</strong>
                        <span>6 cặp Chibi (12 thẻ) · Khởi động nhẹ nhàng</span>
                    </button>
                    <button type="button" class="arc-menu-diff-card ${memDiff === "normal" ? "active" : ""}" data-m-mdiff="normal">
                        <strong>Chuẩn · 4×4</strong>
                        <span>8 cặp Chibi (16 thẻ) · Dưới 14 lượt mở Thành Tựu #213</span>
                    </button>
                    <button type="button" class="arc-menu-diff-card ${memDiff === "master" ? "active" : ""}" data-m-mdiff="master">
                        <strong>Master · 6×4</strong>
                        <span>12 cặp Chibi (24 thẻ) · Thử thách trí nhớ toàn hạm đội</span>
                    </button>
                </div>
            `;
            kpiRows = [
                ["Bàn đang chọn", memDiff === "easy" ? "Dễ 3×4" : (memDiff === "master" ? "Master 6×4" : "Chuẩn 4×4")],
                ["Kỷ lục 4×4", dailyState.bestMem ? `${dailyState.bestMem} lượt` : "—"],
                ["Nhạc nền riêng", bgmInfo.title],
            ];
        } else if (mode === "2048") {
            refTier = g2048Diff === "easy" ? "easy" : (g2048Diff === "hard" ? "hard" : "normal");
            kicker = `${ico("game_2048")} MINI-GAME 05 // TACTICAL MERGE 2048`;
            title = "ELMO 2048";
            desc = "Hợp nhất khí tài từ Đạn Cơ Bản đến Nhẫn Thệ Ước 2048 — chạm mốc 512 để nhận ngay Thưởng Hằng Ngày!";
            bestChips = [
                ["Kỷ lục điểm", dailyState.best2048 ? dailyState.best2048.toLocaleString("vi-VN") : "—"],
                ["Mốc cao nhất", dailyState.best2048Tile ? `${dailyState.best2048Tile}` : "—"],
            ];
            cfgHtml = `
                <div class="arc-mod-lbl">CHỌN CHẾ ĐỘ CHIẾN TRƯỜNG 2048</div>
                <div class="arc-menu-diff-grid">
                    <button type="button" class="arc-menu-diff-card ${g2048Diff === "easy" ? "active" : ""}" data-m-2048diff="easy">
                        <strong>Dễ · Khởi đầu 2×16</strong>
                        <span>Tặng sẵn 2 ô 16 (4★) giúp tăng tốc cực nhanh</span>
                    </button>
                    <button type="button" class="arc-menu-diff-card ${g2048Diff === "normal" ? "active" : ""}" data-m-2048diff="normal">
                        <strong>Chuẩn · Classic 4×4</strong>
                        <span>Trải nghiệm hợp nhất 2048 chiến thuật tiêu chuẩn</span>
                    </button>
                    <button type="button" class="arc-menu-diff-card ${g2048Diff === "hard" ? "active" : ""}" data-m-2048diff="hard">
                        <strong>Khó · Hòm Đạn Khóa</strong>
                        <span>1 ô giữa bị khóa cứng, mở thành ô 32 khi ghép tới 256!</span>
                    </button>
                </div>
            `;
            kpiRows = [
                ["Chế độ chọn", g2048Diff === "easy" ? "Dễ (2×16)" : (g2048Diff === "hard" ? "Khó (Hòm Đạn)" : "Chuẩn")],
                ["Mục tiêu thưởng ngày", "Đạt mốc 512"],
                ["Nhạc nền riêng", bgmInfo.title],
            ];
        } else {
            const cfg = CAFE_DIFFS[cafeDiff] || CAFE_DIFFS.normal;
            refTier = cfg.tier;
            kicker = `${ico("game_zucchero")} MINI-GAME 06 // ZUCCHERO BARISTA RUSH`;
            title = "CAFÉ ZUCCHERO RUSH";
            desc = "Đứng quầy cùng Springfield, Centaureissi & Cecilia pha chế đúng thứ tự 1 → 2 → 3 phục vụ T-Doll & khách VIP!";
            themeCls = "theme-cafe";
            startLabel = "▶ MỞ CỬA QUÁN";
            startCls = "cafe";
            bestChips = [
                ["Kỷ lục điểm", dailyState.bestCafe ? `${dailyState.bestCafe.toLocaleString("vi-VN")}đ` : "—"],
                ["Đơn nhiều nhất", dailyState.bestCafeServed ? `${dailyState.bestCafeServed} đơn` : "—"],
            ];
            cfgHtml = `
                <div class="arc-mod-lbl">CHỌN CA PHỤC VỤ QUÁN CAFÉ ZUCCHERO</div>
                <div class="arc-menu-diff-grid">
                    <button type="button" class="arc-menu-diff-card ${cafeDiff === "easy" ? "active" : ""}" data-m-cdiff="easy">
                        <strong>Ca Dễ · 6 đơn</strong>
                        <span>60 giây · Đơn 2 món · Nhịp độ thư giãn</span>
                    </button>
                    <button type="button" class="arc-menu-diff-card ${cafeDiff === "normal" ? "active" : ""}" data-m-cdiff="normal">
                        <strong>Ca Chuẩn · 10 đơn</strong>
                        <span>65 giây · Đơn 2–3 món · Có khách VIP thưởng giờ</span>
                    </button>
                    <button type="button" class="arc-menu-diff-card ${cafeDiff === "hard" ? "active" : ""}" data-m-cdiff="hard">
                        <strong>Ca Khó · 14 đơn</strong>
                        <span>70 giây · Giờ cao điểm siêu tốc · Cần giữ combo</span>
                    </button>
                </div>
            `;
            kpiRows = [
                ["Ca đang chọn", cfg.label],
                ["Khách VIP đặc biệt", "Persica · Makiatto · Sabrina · Papasha"],
                ["Nhạc nền riêng", bgmInfo.title],
            ];
        }

        const stageHtml = `
            <div class="arc-menu-hero ${themeCls}" style="--menu-bg: url('${esc(bgUrl)}');">
                <div class="arc-menu-top">
                    <div class="arc-menu-kicker">${kicker}</div>
                    <h3 class="arc-menu-title">${esc(title)}</h3>
                    <div class="arc-menu-desc">${esc(desc)}</div>
                </div>
                <div class="arc-menu-bests">
                    ${bestChips.map(([lbl, val]) => `<div class="arc-menu-best-chip"><span>${esc(lbl)}:</span> <strong>${esc(val)}</strong></div>`).join("")}
                </div>
                <div class="arc-menu-cfg-box">
                    ${cfgHtml}
                </div>
                <div class="arc-menu-cta-row">
                    <span style="font-family:var(--font-mono); font-size:11px; color:#cbd5e1;">
                        Đồng hồ chỉ bắt đầu chạy sau khi bạn bấm nút khởi động · Có thể Tạm dừng bất kỳ lúc nào!
                    </span>
                    <button type="button" class="arc-menu-start-btn ${startCls}" id="arcMenuStartBtn">${esc(startLabel)}</button>
                </div>
            </div>
        `;

        const body = renderTwoColArcade({
            stageHtml,
            ref: getMenuPreviewRef(mode, refTier),
            helpLeft: (mode === "voice" ? vCfg.helpBudget : (mode === "silhouette" ? sCfg.helpBudget : 1)),
            helpTotal: (mode === "voice" ? vCfg.helpBudget : (mode === "silhouette" ? sCfg.helpBudget : 1)),
            lastHelp: null,
            canHelp: false,
            kpiRows,
            onCallHelp: null,
        });
        if (!body) return;

        // Bind settings controls right inside Main Menu
        if (mode === "voice") {
            body.querySelectorAll("[data-m-vrunmode]").forEach((b) => {
                b.addEventListener("click", () => {
                    vCfg.runMode = b.getAttribute("data-m-vrunmode") === "freeplay" ? "freeplay" : "set";
                    renderModeMainMenu("voice");
                });
            });
            body.querySelectorAll("[data-vmod]").forEach((b) => {
                b.addEventListener("click", () => {
                    const k = b.getAttribute("data-vmod");
                    const v = b.getAttribute("data-val");
                    vCfg[k] = (k === "poolFilter") ? v : Number(v);
                    renderModeMainMenu("voice");
                });
            });
            body.querySelectorAll("[data-vtog]").forEach((b) => {
                b.addEventListener("click", () => {
                    const k = b.getAttribute("data-vtog");
                    vCfg[k] = !vCfg[k];
                    renderModeMainMenu("voice");
                });
            });
        } else if (mode === "silhouette") {
            body.querySelectorAll("[data-m-srunmode]").forEach((b) => {
                b.addEventListener("click", () => {
                    sCfg.runMode = b.getAttribute("data-m-srunmode") === "freeplay" ? "freeplay" : "set";
                    renderModeMainMenu("silhouette");
                });
            });
            body.querySelectorAll("[data-smod]").forEach((b) => {
                b.addEventListener("click", () => {
                    const k = b.getAttribute("data-smod");
                    const v = b.getAttribute("data-val");
                    sCfg[k] = (k === "poolFilter") ? v : Number(v);
                    renderModeMainMenu("silhouette");
                });
            });
            body.querySelectorAll("[data-stog]").forEach((b) => {
                b.addEventListener("click", () => {
                    const k = b.getAttribute("data-stog");
                    sCfg[k] = !sCfg[k];
                    renderModeMainMenu("silhouette");
                });
            });
        } else if (mode === "hack") {
            body.querySelectorAll("[data-m-hdiff]").forEach((b) => {
                b.addEventListener("click", () => {
                    hackDiff = b.getAttribute("data-m-hdiff") || "advanced";
                    renderModeMainMenu("hack");
                });
            });
        } else if (mode === "memory") {
            body.querySelectorAll("[data-m-mdiff]").forEach((b) => {
                b.addEventListener("click", () => {
                    memDiff = b.getAttribute("data-m-mdiff") || "normal";
                    renderModeMainMenu("memory");
                });
            });
        } else if (mode === "2048") {
            body.querySelectorAll("[data-m-2048diff]").forEach((b) => {
                b.addEventListener("click", () => {
                    g2048Diff = b.getAttribute("data-m-2048diff") || "normal";
                    renderModeMainMenu("2048");
                });
            });
        } else if (mode === "cafe") {
            body.querySelectorAll("[data-m-cdiff]").forEach((b) => {
                b.addEventListener("click", () => {
                    cafeDiff = b.getAttribute("data-m-cdiff") || "normal";
                    renderModeMainMenu("cafe");
                });
            });
        }

        const startBtn = document.getElementById("arcMenuStartBtn");
        if (startBtn) {
            startBtn.addEventListener("click", () => {
                unlockArcadeBgmOnGesture();
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                arcadePaused = false;
                modeScreen[mode] = "play";
                if (mode === "voice") { vShowMod = false; startVoiceRun(); }
                else if (mode === "silhouette") { sShowMod = false; startSilRun(); }
                else if (mode === "hack") initHackGame();
                else if (mode === "memory") initMemoryGame();
                else if (mode === "2048") init2048Game();
                else initCafeGame();
            });
        }
    }

    // =========================================================================
    // TÍNH HỆ SỐ ĐIỂM MODIFIER (×1.00 -> ×3.00) & XẾP HẠNG CHIẾN DỊCH (S/A/B/C)
    // =========================================================================
    function calcQuizMultiplier(cfg, kind) {
        let m = 1.0;
        if (cfg.optCount === 2) m -= 0.25;
        else if (cfg.optCount === 6) m += 0.25;
        else if (cfg.optCount === 8) m += 0.5;

        if (cfg.livesMax === 3) m += 0.15;
        else if (cfg.livesMax === 1) m += 0.55;

        if (cfg.timeLimit === 20) m += 0.1;
        else if (cfg.timeLimit === 15) m += 0.2;
        else if (cfg.timeLimit === 10) m += 0.35;
        else if (cfg.timeLimit === 5) m += 0.6;

        if (cfg.helpBudget === 0) m += 0.25;
        else if (cfg.helpBudget >= 3) m -= 0.1;

        if (kind === "voice") {
            if (cfg.listenOnce) m += 0.3;
            if (cfg.hideMeta) m += 0.2;
        } else {
            if (cfg.noHints) m += 0.2;
            if (cfg.rotFlip) m += 0.25;
            if (cfg.zoomCrop) m += 0.35;
        }
        return Math.max(1.0, Math.min(3.0, Math.round(m * 100) / 100));
    }

    function calcRunRank(accPct, failedEarly) {
        if (failedEarly && accPct < 55) return "C";
        if (accPct >= 90 && !failedEarly) return "S";
        if (accPct >= 75) return "A";
        if (accPct >= 55) return "B";
        return "C";
    }

    function renderLivesHtml(livesLeft, livesMax) {
        if (!livesMax) return `<span class="arc-lives-row">${ico("hud_life_heart", "arc-life-ico")} <strong>∞</strong></span>`;
        let hearts = "";
        for (let i = 0; i < livesMax; i += 1) {
            hearts += `<img class="arc-life-ico ${i >= livesLeft ? "lost" : ""}" src="${ARC_ICONS.hud_life_heart}" alt="Mạng" decoding="async">`;
        }
        return `<span class="arc-lives-row" title="Số mạng còn lại">${hearts} <strong>${livesLeft}/${livesMax}</strong></span>`;
    }

    function renderSetSummaryHtml(run, mult, kindLabel) {
        const answeredN = Math.max(1, run.answeredCount);
        const acc = Math.round((run.correct / answeredN) * 100);
        const avgSec = (run.totalTimeMs / answeredN / 1000).toFixed(1);
        const rank = calcRunRank(acc, run.failedLives);
        const passReward = (run.answeredCount >= 5 && acc >= 70 && !run.failedLives);
        return `
            <div class="arc-summary-box">
                <div style="display:flex; align-items:center; gap:8px; font-family:var(--font-mono); font-size:11.5px; color:#7dd3fc; font-weight:700;">
                    ${ico("hud_trophy")} <span>TỔNG KẾT CHIẾN DỊCH — ${esc(kindLabel)}</span>
                </div>
                <div class="arc-rank-badge rank-${rank}">${rank}</div>
                <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:18px; font-weight:700; color:#fff;">
                    ${run.failedLives
                        ? "HẾT MẠNG CHIẾN ĐẤU — CHIẾN DỊCH DỪNG LẠI!"
                        : (rank === "S" ? "XUẤT SẮC TUYỆT ĐỐI — CHUẨN CHỈ HUY ELMO!" : (passReward ? "HOÀN THÀNH CHIẾN DỊCH XUẤT SẮC!" : "HOÀN THÀNH CHIẾN DỊCH — THỬ LẠI ĐỂ ĐẠT ≥ 70%!"))}
                </div>
                <div class="arc-summary-grid">
                    <div class="arc-sum-kpi"><span>CÂU ĐÚNG</span><strong style="color:#6ee7b7;">${run.correct}/${run.totalTarget}</strong></div>
                    <div class="arc-sum-kpi"><span>CHÍNH XÁC</span><strong style="color:#7dd3fc;">${acc}%</strong></div>
                    <div class="arc-sum-kpi"><span>CHUỖI CAO NHẤT</span><strong>${run.bestStreak}</strong></div>
                    <div class="arc-sum-kpi"><span>TB / CÂU</span><strong style="color:#f9a8d4;">${avgSec}s</strong></div>
                </div>
                <div style="font-family:var(--font-mono); font-size:13px; color:#fde047;">
                    ĐIỂM QUY ĐỔI (×${mult.toFixed(2)}): <strong style="font-size:18px;">${run.score.toLocaleString("vi-VN")}</strong>
                </div>
                <div style="display:flex; gap:9px; flex-wrap:wrap; justify-content:center;">
                    <button type="button" class="g-btn accent" id="arcSumReplayBtn" style="display:inline-flex; align-items:center; gap:6px;">${ico("hud_retry")} Chơi lại chiến dịch</button>
                    <button type="button" class="g-btn" id="arcSumModBtn" style="display:inline-flex; align-items:center; gap:6px;">${ico("hud_modifier")} Đổi cấu hình Modifier</button>
                    <button type="button" class="g-btn" id="arcSumMenuBtn">↺ Main Menu</button>
                </div>
            </div>
        `;
    }

    // =========================================================================
    // CHẾ ĐỘ 1: ĐOÁN GIỌNG T-DOLL V4.0 (SET RUN / FREEPLAY + BẢNG MODIFIER)
    // =========================================================================
    function getVoicePool() {
        const base = (vCfg.localOnly && LOCAL_VOICE_DOLLS.length >= 2) ? LOCAL_VOICE_DOLLS : ALL_VOICE_DOLLS;
        let filtered = base;
        let note = "";
        if (vCfg.poolFilter === "gfl2") {
            filtered = base.filter((d) => String(d.game_version || "").toLowerCase() === "gfl2");
        } else if (vCfg.poolFilter === "gfl1") {
            filtered = base.filter((d) => String(d.game_version || "").toLowerCase() === "gfl1");
        } else if (vCfg.poolFilter === "s5") {
            filtered = base.filter((d) => Number(d.rarity || 0) >= 5);
        } else if (vCfg.poolFilter === "owned") {
            const ownedIds = new Set(typeof window.__elmoGetOwnedDollIds === "function" ? window.__elmoGetOwnedDollIds() : []);
            filtered = base.filter((d) => ownedIds.has(d.id));
        }
        if (filtered.length < vCfg.optCount) {
            note = `Bộ lọc hiện chỉ có ${filtered.length} T-Doll (cần tối thiểu ${vCfg.optCount} đáp án) — tự động mở rộng về toàn bộ kho giọng!`;
            filtered = base;
        }
        return { pool: filtered, fallbackNote: note };
    }

    function stopVoiceTimer() {
        if (vTimer) { clearInterval(vTimer); vTimer = null; }
    }

    function startVoiceRun() {
        stopVoiceTimer();
        stopAllAudioClean();
        arcadePaused = false;
        modeScreen.voice = "play";
        vIsPlayingAudio = false;
        const mult = calcQuizMultiplier(vCfg, "voice");
        const refTier = mult >= 1.9 ? "hard" : (mult <= 1.2 ? "easy" : "normal");
        vRun = {
            mode: vCfg.runMode,
            totalTarget: vCfg.qCount,
            qIndex: 0,
            answeredCount: 0,
            correct: 0,
            streak: 0,
            bestStreak: 0,
            score: 0,
            totalTimeMs: 0,
            livesMax: vCfg.livesMax,
            livesLeft: vCfg.livesMax,
            helpBudget: vCfg.helpBudget,
            helpLeft: vCfg.helpBudget,
            usedAudienceIds: new Set(),
            recentIds: [],
            ref: ElmoAudienceEngine.pickReferee(refTier),
            lastHelp: null,
            current: null,
            answered: false,
            finished: false,
            failedLives: false,
            fallbackNote: "",
        };
        nextVoiceQuestion();
    }

    function startVoiceCountdown() {
        stopVoiceTimer();
        if (!vRun || vRun.answered || vRun.finished || !vCfg.timeLimit || !vRun.current) return;
        vTimer = setInterval(() => {
            if (activeMode !== "voice" || modeScreen.voice !== "play" || !vRun || vRun.answered || vRun.finished || !vRun.current) {
                stopVoiceTimer();
                return;
            }
            if (arcadePaused || cutInActive) return;
            const cur = vRun.current;
            cur.timeLeft = Math.max(0, Math.round((cur.timeLeft - 0.1) * 10) / 10);
            const bar = document.getElementById("arcVoiceTimerFill");
            const txt = document.getElementById("arcVoiceTimerTxt");
            const pct = Math.min(100, Math.round((cur.timeLeft / Math.max(1, cur.timeMax)) * 100));
            if (bar) {
                bar.style.width = `${pct}%`;
                bar.classList.toggle("low", pct <= 30);
                bar.classList.toggle("warn", pct > 30 && pct <= 60);
            }
            if (txt) txt.innerHTML = `${ico("hud_timer")} ${cur.timeLeft.toFixed(1)}s`;
            if (cur.timeLeft <= 0) {
                stopVoiceTimer();
                submitVoiceAnswer("__timeout__");
            }
        }, 100);
    }

    function playCurrentVoiceAudio() {
        if (!vRun || !vRun.current) return;
        const q = vRun.current;
        if (vCfg.listenOnce && q.listens >= 1 && !vRun.answered) return;
        if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
        if (typeof window.__elmoPlayTdollVoice !== "function") return;
        q.listens += 1;
        vIsPlayingAudio = true;
        const eq = document.getElementById("arcVoiceEq");
        const btn = document.getElementById("arcVoicePlayBtn");
        if (eq) eq.classList.add("playing");
        if (btn) {
            btn.innerHTML = `${ico("game_voice_quiz")} <span>Đang phát giọng...</span>`;
            if (vCfg.listenOnce && !vRun.answered) btn.disabled = true;
        }
        window.__elmoPlayTdollVoice(
            q.voiceUrl,
            null,
            () => {
                vIsPlayingAudio = false;
                const eq2 = document.getElementById("arcVoiceEq");
                const btn2 = document.getElementById("arcVoicePlayBtn");
                if (eq2) eq2.classList.remove("playing");
                if (btn2) {
                    if (vCfg.listenOnce && !vRun.answered && q.listens >= 1) {
                        btn2.innerHTML = `${ico("game_voice_quiz")} <span>Đã nghe hết 1 lượt</span>`;
                        btn2.disabled = true;
                    } else {
                        btn2.innerHTML = `${ico("game_voice_quiz")} <span>Nghe lại giọng T-Doll</span>`;
                        btn2.disabled = false;
                    }
                }
            }
        );
    }

    function nextVoiceQuestion() {
        stopVoiceTimer();
        stopAllAudioClean();
        vIsPlayingAudio = false;
        if (!vRun) { startVoiceRun(); return; }
        const { pool, fallbackNote } = getVoicePool();
        vRun.fallbackNote = fallbackNote;
        if (pool.length < 2) {
            vRun.current = null;
            renderVoiceQuiz();
            return;
        }
        vRun.qIndex += 1;
        vRun.answered = false;
        vRun.lastHelp = null;
        if (vRun.streak >= 2) ElmoAudienceEngine.setRefereeMood(vRun.ref, "streak");
        else ElmoAudienceEngine.setRefereeMood(vRun.ref, "start");

        let cands = pool.filter((d) => !vRun.recentIds.includes(d.id));
        if (!cands.length) { vRun.recentIds = []; cands = pool; }
        const target = pickOne(cands);
        vRun.recentIds.push(target.id);
        if (vRun.recentIds.length > Math.min(25, pool.length - 1)) vRun.recentIds.shift();

        const needWrong = Math.max(1, Math.min(vCfg.optCount - 1, pool.length - 1));
        const distractors = shuffle(pool.filter((d) => d.id !== target.id)).slice(0, needWrong);
        vRun.current = {
            target,
            voiceUrl: getDollVoiceUrl(target, vCfg.localOnly),
            options: shuffle([target, ...distractors]),
            eliminatedIds: new Set(),
            chosenId: null,
            hintNote: "",
            listens: 0,
            timeMax: vCfg.timeLimit || 0,
            timeLeft: vCfg.timeLimit || 0,
            startedAt: Date.now(),
            pausedMs: 0,
            pauseMark: 0,
        };
        renderVoiceQuiz();
        startVoiceCountdown();
    }

    function submitVoiceAnswer(chosenId) {
        if (arcadePaused || cutInActive || !vRun || !vRun.current || vRun.answered || vRun.finished) return;
        stopVoiceTimer();
        vRun.answered = true;
        const q = vRun.current;
        q.chosenId = chosenId;
        vRun.answeredCount += 1;
        vRun.totalTimeMs += getQuestionElapsedMs(q);
        recordAch("arcade_play", "voice_quiz");

        const mult = calcQuizMultiplier(vCfg, "voice");
        const isCorrect = (chosenId === q.target.id);
        let bestDirty = false;
        if (isCorrect) {
            vRun.correct += 1;
            vRun.streak += 1;
            vRun.bestStreak = Math.max(vRun.bestStreak, vRun.streak);
            if (vRun.streak > (dailyState.bestVoiceStreak || 0)) {
                dailyState.bestVoiceStreak = vRun.streak;
                bestDirty = true;
            }
            const timeBonus = vCfg.timeLimit ? Math.round((q.timeLeft / Math.max(1, q.timeMax)) * 40) : 0;
            vRun.score += Math.round((100 + timeBonus + Math.min(50, (vRun.streak - 1) * 10)) * mult);
            if (vRun.score > (dailyState.bestVoiceScore || 0)) {
                dailyState.bestVoiceScore = vRun.score;
                bestDirty = true;
            }
            playMiniTone(true);
            ElmoAudienceEngine.setRefereeMood(vRun.ref, vRun.streak >= 4 ? "win" : "streak");
            recordAch("quiz_voice_streak", vRun.streak);
            recordAch("arcade_total_correct", 1);
            if (vRun.mode === "freeplay" && vRun.streak > 0 && vRun.streak % 5 === 0) {
                claimDailyReward(`Đoán Giọng Freeplay chuỗi ${vRun.streak}`);
            }
        } else {
            vRun.streak = 0;
            if (vRun.livesMax > 0) vRun.livesLeft = Math.max(0, vRun.livesLeft - 1);
            playMiniTone(false);
            ElmoAudienceEngine.setRefereeMood(vRun.ref, "lose");
        }

        // Kiểm tra kết thúc Chiến Dịch (hoặc hết mạng ở cả 2 chế độ)
        const outOfLives = (vRun.livesMax > 0 && vRun.livesLeft <= 0);
        const reachedGoal = (vRun.mode === "set" && vRun.answeredCount >= vRun.totalTarget);
        if (outOfLives || reachedGoal) {
            vRun.finished = true;
            vRun.failedLives = outOfLives;
            const acc = Math.round((vRun.correct / Math.max(1, vRun.answeredCount)) * 100);
            if (vRun.mode === "set") {
                const rank = calcRunRank(acc, outOfLives);
                if (rankScoreOrd(rank) > rankScoreOrd(dailyState.bestVoiceRank)) {
                    dailyState.bestVoiceRank = rank;
                    bestDirty = true;
                }
            }
            if (vRun.mode === "set" && !outOfLives && vRun.answeredCount >= 5 && acc >= 70) {
                ElmoAudienceEngine.setRefereeMood(vRun.ref, "win");
                claimDailyReward(`Chiến Dịch Đoán Giọng ${vRun.correct}/${vRun.totalTarget} (${acc}%)`);
            } else if (outOfLives) {
                ElmoAudienceEngine.setRefereeMood(vRun.ref, "lose");
            }
        }
        if (bestDirty) saveDailyState(dailyState);
        renderVoiceQuiz();
    }

    function applyVoiceAudienceHelp() {
        if (cutInActive || arcadePaused || !vRun || !vRun.current || vRun.answered || vRun.finished || vRun.helpLeft <= 0) return;
        vRun.helpLeft -= 1;
        const q = vRun.current;
        const help = ElmoAudienceEngine.summonAudience("", vRun.usedAudienceIds, true);
        const wrongOpts = q.options.filter((o) => o.id !== q.target.id && !q.eliminatedIds.has(o.id));
        const elimN = help.group.id === "cafe"
            ? Math.min(1, Math.max(0, wrongOpts.length - 1))
            : Math.min(Math.max(1, Math.floor(wrongOpts.length / 2)), Math.max(1, wrongOpts.length - 1));
        const toElim = shuffle(wrongOpts).slice(0, Math.min(elimN, wrongOpts.length));

        const notes = [`Loại bỏ ${toElim.length} đáp án sai`];
        const addS = (vCfg.timeLimit > 0 && (help.group.id === "cafe" || help.group.id === "idol"))
            ? (help.group.id === "cafe" ? 6 : 5)
            : 0;
        if (addS > 0) notes.push(`+${addS}s thời gian`);

        let hintStr = "";
        if (help.group.id === "eccentric") {
            hintStr = `Tên bắt đầu bằng "${String(q.target.name || "").slice(0, 2).toUpperCase()}..."`;
            notes.push("Hé lộ 2 ký tự đầu");
        } else if (help.group.id === "sniper" || help.group.id === "idol") {
            hintStr = `Hệ: ${getDollGameTag(q.target)} · ${q.target.rarity || 5}★`;
            notes.push("Mở gợi ý hệ & độ hiếm");
        }
        help.effectNote = notes.join(" · ");

        showSkillCutIn(help, () => {
            if (!vRun || vRun.current !== q || vRun.answered || vRun.finished) return;
            toElim.forEach((o) => q.eliminatedIds.add(o.id));
            if (addS > 0) {
                q.timeLeft = Math.min(q.timeMax + addS, Math.round((q.timeLeft + addS) * 10) / 10);
                q.timeMax = Math.max(q.timeMax, q.timeLeft);
            }
            if (hintStr) q.hintNote = hintStr;
            vRun.lastHelp = help;
            if (activeMode === "voice" && modeScreen.voice === "play") renderVoiceQuiz();
        });
    }

    function renderVoiceModifierPanel(inMenu = false) {
        const mult = calcQuizMultiplier(vCfg, "voice");
        return `
            <div class="${inMenu ? "" : "arc-mod-panel"}">
                <div class="arc-mod-grid">
                    ${vCfg.runMode === "set" ? `
                        <div class="arc-mod-group">
                            <span class="arc-mod-lbl">Số câu Chiến Dịch</span>
                            <div class="arc-chip-row">
                                ${[5, 10, 15, 20, 30].map((n) => `<button type="button" class="arc-chip ${vCfg.qCount === n ? "active" : ""}" data-vmod="qCount" data-val="${n}">${n} câu</button>`).join("")}
                            </div>
                        </div>
                    ` : ""}
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">${ico("hud_life_heart")} Giới hạn sai (Mạng)</span>
                        <div class="arc-chip-row">
                            <button type="button" class="arc-chip ${vCfg.livesMax === 0 ? "active" : ""}" data-vmod="livesMax" data-val="0">∞ Không giới hạn</button>
                            <button type="button" class="arc-chip ${vCfg.livesMax === 3 ? "active" : ""}" data-vmod="livesMax" data-val="3">3 Mạng</button>
                            <button type="button" class="arc-chip chal ${vCfg.livesMax === 1 ? "active" : ""}" data-vmod="livesMax" data-val="1">1 Mạng (Sudden Death)</button>
                        </div>
                    </div>
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">Số đáp án / câu</span>
                        <div class="arc-chip-row">
                            ${[2, 4, 6, 8].map((n) => `<button type="button" class="arc-chip ${vCfg.optCount === n ? "active" : ""}" data-vmod="optCount" data-val="${n}">${n} đáp án</button>`).join("")}
                        </div>
                    </div>
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">${ico("hud_timer")} Thời gian mỗi câu</span>
                        <div class="arc-chip-row">
                            ${[[0, "Tắt"], [20, "20s"], [15, "15s"], [10, "10s"], [5, "5s Siêu tốc"]].map(([val, lbl]) => `<button type="button" class="arc-chip ${val === 5 ? "chal" : ""} ${vCfg.timeLimit === val ? "active" : ""}" data-vmod="timeLimit" data-val="${val}">${lbl}</button>`).join("")}
                        </div>
                    </div>
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">${ico("hud_audience")} Lượt Nhờ Khán Giả / ván</span>
                        <div class="arc-chip-row">
                            ${[[0, "0 (Cấm)"], [1, "1"], [2, "2"], [3, "3"], [5, "5"]].map(([val, lbl]) => `<button type="button" class="arc-chip ${val === 0 ? "chal" : ""} ${vCfg.helpBudget === val ? "active" : ""}" data-vmod="helpBudget" data-val="${val}">${lbl}</button>`).join("")}
                        </div>
                    </div>
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">Bộ lọc bể T-Doll</span>
                        <div class="arc-chip-row">
                            ${[["all", "Tất cả"], ["gfl2", "Chỉ GFL2"], ["gfl1", "Chỉ GFL1"], ["s5", "Chỉ 5★"], ["owned", "Đã sở hữu"]].map(([val, lbl]) => `<button type="button" class="arc-chip ${vCfg.poolFilter === val ? "active" : ""}" data-vmod="poolFilter" data-val="${val}">${lbl}</button>`).join("")}
                        </div>
                    </div>
                    <div class="arc-mod-group" style="grid-column: 1 / -1;">
                        <span class="arc-mod-lbl">${ico("hud_modifier")} Biến thể thử thách</span>
                        <div class="arc-chip-row">
                            <button type="button" class="arc-chip chal ${vCfg.listenOnce ? "active" : ""}" data-vtog="listenOnce">Chỉ nghe 1 lần (+0.3×)</button>
                            <button type="button" class="arc-chip chal ${vCfg.hideMeta ? "active" : ""}" data-vtog="hideMeta">Ẩn hệ &amp; sao (+0.2×)</button>
                            <button type="button" class="arc-chip ${vCfg.localOnly ? "active" : ""}" data-vtog="localOnly">Chỉ giọng cục bộ (${LOCAL_VOICE_DOLLS.length})</button>
                        </div>
                    </div>
                </div>
                ${inMenu ? "" : `
                    <div class="arc-mod-foot">
                        <span class="arc-mult-badge">Hệ số điểm hiện tại: ×${mult.toFixed(2)}</span>
                        <button type="button" class="g-btn accent" id="arcVApplyModBtn">Áp dụng &amp; Bắt đầu ván mới</button>
                    </div>
                `}
            </div>
        `;
    }

    function renderVoiceQuiz() {
        if (modeScreen.voice === "menu") { renderModeMainMenu("voice"); return; }
        if (!vRun) { startVoiceRun(); return; }
        const mult = calcQuizMultiplier(vCfg, "voice");
        const q = vRun.current;
        const ctrlHtml = `
            <div class="arc-ctrl-strip">
                <div class="arc-mode-seg">
                    <button type="button" class="arc-diff-btn ${vCfg.runMode === "set" ? "active" : ""}" data-vrunmode="set">Chiến Dịch (${vCfg.qCount} câu)</button>
                    <button type="button" class="arc-diff-btn ${vCfg.runMode === "freeplay" ? "active" : ""}" data-vrunmode="freeplay">Tự Do (Freeplay)</button>
                    <button type="button" class="arc-diff-btn ${vShowMod ? "active" : ""}" id="arcVToggleModBtn">${ico("hud_modifier")} Modifier</button>
                    <span class="arc-mult-badge">×${mult.toFixed(2)}</span>
                </div>
                <div class="arc-ctrl-actions">
                    ${!vRun.finished ? `<button type="button" class="g-mini-btn" id="arcPauseToggleBtn">${arcadePaused ? "▶ Tiếp tục" : "⏸ Tạm dừng"}</button>` : ""}
                    <button type="button" class="g-mini-btn" id="arcBackMenuBtn">↺ Main Menu</button>
                    <button type="button" class="g-mini-btn" id="arcVRestartBtn" style="display:inline-flex; align-items:center; gap:5px;">${ico("hud_retry")} Ván mới</button>
                </div>
            </div>
            ${vShowMod ? renderVoiceModifierPanel(false) : ""}
        `;

        let mainStage = "";
        if (vRun.finished) {
            mainStage = renderSetSummaryHtml(vRun, mult, "ĐOÁN GIỌNG T-DOLL");
        } else if (!q) {
            mainStage = `<div class="arc-stage-box"><div style="color:#fda4af;">Chưa đủ dữ liệu giọng nói trong bể hiện tại.</div></div>`;
        } else {
            const isCorrect = vRun.answered && q.chosenId === q.target.id;
            const isTimeout = vRun.answered && q.chosenId === "__timeout__";
            const chibi = pickLocalChibi(q.target, true);
            const progPct = vRun.mode === "set" ? Math.min(100, Math.round((vRun.answeredCount / Math.max(1, vRun.totalTarget)) * 100)) : 100;
            const tPct = vCfg.timeLimit ? Math.min(100, Math.round((q.timeLeft / Math.max(1, q.timeMax)) * 100)) : 100;
            const listenLocked = (vCfg.listenOnce && q.listens >= 1 && !vRun.answered);

            mainStage = `
                <div class="arc-stage-box">
                    <div class="arc-run-hud">
                        <span style="font-family:var(--font-mono); font-size:12px; color:#e0f2fe; font-weight:700;">
                            ${vRun.mode === "set" ? `Câu ${Math.min(vRun.qIndex, vRun.totalTarget)} / ${vRun.totalTarget}` : `Tự Do · Câu #${vRun.qIndex}`}
                        </span>
                        ${renderLivesHtml(vRun.livesLeft, vRun.livesMax)}
                    </div>
                    ${vRun.mode === "set" ? `<div class="arc-prog-track"><div class="arc-prog-fill" style="width:${progPct}%;"></div></div>` : ""}
                    ${vRun.fallbackNote ? `<div style="width:100%; font-family:var(--font-mono); font-size:11px; color:#fde68a; background:rgba(120,53,15,0.35); border:1px solid rgba(251,191,36,0.4); border-radius:7px; padding:5px 9px;">${esc(vRun.fallbackNote)}</div>` : ""}
                    ${vCfg.timeLimit ? `
                        <div class="arc-timer-bar-wrap">
                            <div class="arc-timer-track"><div class="arc-timer-fill ${tPct <= 30 ? "low" : (tPct <= 60 ? "warn" : "")}" id="arcVoiceTimerFill" style="width:${tPct}%;"></div></div>
                            <span class="arc-timer-txt" id="arcVoiceTimerTxt">${ico("hud_timer")} ${q.timeLeft.toFixed(1)}s</span>
                        </div>
                    ` : ""}

                    <div class="arc-voice-deck">
                        <div class="arc-eq-bars ${vIsPlayingAudio ? "playing" : ""}" id="arcVoiceEq" aria-hidden="true">
                            <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
                        </div>
                        <button type="button" class="arc-voice-btn" id="arcVoicePlayBtn" ${listenLocked ? "disabled" : ""}>
                            ${ico("game_voice_quiz")} <span>${listenLocked ? "Đã nghe hết 1 lượt" : (q.listens > 0 ? "Nghe lại giọng T-Doll" : "Bấm nghe giọng T-Doll bí ẩn")}</span>
                        </button>
                        <div style="font-family:var(--font-mono); font-size:11px; color:#94a3b8;">
                            ${vCfg.listenOnce ? "Chế độ Chỉ Nghe 1 Lần đang bật · Tự động hạ nhỏ nhạc nền khi giọng phát!" : "Tự động hạ nhỏ nhạc nền khi nghe giọng · Chọn đúng T-Doll bên dưới!"}
                        </div>
                    </div>

                    ${q.hintNote ? `<div style="font-family:var(--font-mono); font-size:11.5px; color:#c084fc;">Gợi ý chi viện: <strong>${esc(q.hintNote)}</strong></div>` : ""}

                    <div class="arc-options-grid">
                        ${q.options.map((opt) => {
                            const isElim = q.eliminatedIds.has(opt.id) && !vRun.answered;
                            let cls = isElim ? "eliminated" : "";
                            if (vRun.answered) {
                                if (opt.id === q.target.id) cls = "correct";
                                else if (opt.id === q.chosenId) cls = "wrong";
                            }
                            const metaTxt = vCfg.hideMeta ? "" : `<span style="font-family:var(--font-mono); font-size:10px; color:#94a3b8;">${esc(getDollGameTag(opt))} · ${opt.rarity || 5}★</span>`;
                            return `
                                <button type="button" class="arc-opt-btn ${cls}" data-arc-vopt="${esc(opt.id)}" ${(vRun.answered || isElim) ? "disabled" : ""}>
                                    <span>${esc(opt.name)}</span>
                                    ${metaTxt}
                                </button>
                            `;
                        }).join("")}
                    </div>

                    ${vRun.answered ? `
                        <div class="arc-reveal-card ${isCorrect ? "" : "wrong"}">
                            <div class="arc-reveal-chibi">${chibi ? `<img src="${esc(chibi)}" alt="${esc(q.target.name)}" decoding="async">` : ""}</div>
                            <div style="flex:1; min-width:200px; display:flex; flex-direction:column; gap:5px;">
                                <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15.5px; font-weight:700; color:${isCorrect ? "#6ee7b7" : "#fda4af"};">
                                    ${isCorrect ? `CHÍNH XÁC! Đây là ${esc(q.target.name)}` : (isTimeout ? `HẾT GIỜ! Đáp án là ${esc(q.target.name)}` : `Chưa đúng — Đáp án là ${esc(q.target.name)}`)}
                                </div>
                                ${q.target.greeting_quote_vi ? `<div style="font-size:12px; color:#dbeafe; font-style:italic;">"${esc(q.target.greeting_quote_vi)}"</div>` : ""}
                                <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
                                    <button type="button" class="g-btn" id="arcVoiceReplayAfterBtn">${ico("game_voice_quiz")} Nghe lại</button>
                                    <button type="button" class="g-btn accent" id="arcVoiceNextBtn">Câu tiếp theo →</button>
                                </div>
                            </div>
                        </div>
                    ` : ""}
                </div>
            `;
        }

        const kpiRows = [
            ["Đúng / Đã trả lời", `${vRun.correct} / ${vRun.answeredCount}`],
            ["Chuỗi hiện tại", `${vRun.streak}`],
            ["Kỷ lục chuỗi", `${dailyState.bestVoiceStreak || vRun.bestStreak}`],
            ["Điểm ván (×" + mult.toFixed(2) + ")", vRun.score.toLocaleString("vi-VN")],
        ];

        const wrappedStage = `<div class="arc-stage-rel ${arcadePaused && !vRun.finished ? "is-paused" : ""}">${mainStage}${!vRun.finished ? renderPauseOverlayHtml("ĐOÁN GIỌNG T-DOLL") : ""}</div>`;
        const body = renderTwoColArcade({
            stageHtml: ctrlHtml + wrappedStage,
            ref: vRun.ref,
            helpLeft: vRun.helpLeft,
            helpTotal: vRun.helpBudget,
            lastHelp: vRun.lastHelp,
            canHelp: Boolean(q && !vRun.answered && !vRun.finished && !arcadePaused),
            kpiRows,
            onCallHelp: applyVoiceAudienceHelp,
        });
        if (!body) return;
        bindInGamePauseMenuBtns("voice");

        body.querySelectorAll("[data-vrunmode]").forEach((b) => {
            b.addEventListener("click", () => {
                vCfg.runMode = b.getAttribute("data-vrunmode") === "freeplay" ? "freeplay" : "set";
                startVoiceRun();
            });
        });
        const togMod = document.getElementById("arcVToggleModBtn");
        if (togMod) togMod.addEventListener("click", () => { vShowMod = !vShowMod; renderVoiceQuiz(); });
        const rstBtn = document.getElementById("arcVRestartBtn");
        if (rstBtn) rstBtn.addEventListener("click", startVoiceRun);

        body.querySelectorAll("[data-vmod]").forEach((b) => {
            b.addEventListener("click", () => {
                const k = b.getAttribute("data-vmod");
                const v = b.getAttribute("data-val");
                vCfg[k] = (k === "poolFilter") ? v : Number(v);
                renderVoiceQuiz();
            });
        });
        body.querySelectorAll("[data-vtog]").forEach((b) => {
            b.addEventListener("click", () => {
                const k = b.getAttribute("data-vtog");
                vCfg[k] = !vCfg[k];
                renderVoiceQuiz();
            });
        });
        const applyBtn = document.getElementById("arcVApplyModBtn");
        if (applyBtn) applyBtn.addEventListener("click", () => { vShowMod = false; startVoiceRun(); });

        const sumRep = document.getElementById("arcSumReplayBtn");
        if (sumRep) sumRep.addEventListener("click", startVoiceRun);
        const sumMod = document.getElementById("arcSumModBtn");
        if (sumMod) sumMod.addEventListener("click", () => { vShowMod = true; renderVoiceQuiz(); });
        const sumMenu = document.getElementById("arcSumMenuBtn");
        if (sumMenu) sumMenu.addEventListener("click", () => returnToMainMenu("voice"));

        const playBtn = document.getElementById("arcVoicePlayBtn");
        if (playBtn) playBtn.addEventListener("click", playCurrentVoiceAudio);
        const repAfter = document.getElementById("arcVoiceReplayAfterBtn");
        if (repAfter) repAfter.addEventListener("click", playCurrentVoiceAudio);
        const nextBtn = document.getElementById("arcVoiceNextBtn");
        if (nextBtn) nextBtn.addEventListener("click", nextVoiceQuestion);

        body.querySelectorAll("[data-arc-vopt]").forEach((btn) => {
            btn.addEventListener("click", () => submitVoiceAnswer(btn.getAttribute("data-arc-vopt")));
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 2: SOI BÓNG VŨ KHÍ V4.0 (SET RUN / FREEPLAY + MODIFIER + CHỐNG BẪY)
    // =========================================================================
    function shortWeaponTitle(w) {
        const raw = String(w.display_title || w.raw_heading || `Vũ khí #${w.id}`).trim();
        const part = raw.split("—")[0].trim();
        return part.length >= 4 ? part : raw;
    }

    function normalizeWeaponStem(w) {
        return shortWeaponTitle(w)
            .toLowerCase()
            .replace(/^(?:cw|f4nv|mwii|mwiii|mw2019|mw2022|black ops 6|escape from boston|anotherone|select|capital wasteland|mojave|classic|the)\s+/g, "")
            .replace(/[^a-z0-9]+/g, " ")
            .trim();
    }

    function isSilhouetteTrapPair(a, b) {
        if (!a || !b) return true;
        const idA = Number(a.id), idB = Number(b.id);
        if (idA === idB) return true;
        const urlA = String(a.weapon_image_url || "").trim().toLowerCase();
        const urlB = String(b.weapon_image_url || "").trim().toLowerCase();
        if (urlA && urlB && urlA === urlB) return true;
        if (SILHOUETTE_CONFLICT_MAP.has(idA) && SILHOUETTE_CONFLICT_MAP.get(idA) === SILHOUETTE_CONFLICT_MAP.get(idB)) {
            return true;
        }
        const sA = normalizeWeaponStem(a);
        const sB = normalizeWeaponStem(b);
        if (sA && sB && (sA === sB || (sA.length >= 6 && sB.includes(sA)) || (sB.length >= 6 && sA.includes(sB)))) {
            return true;
        }
        const rx = /(?:qbz|qbu|sg\s*55|scar|mossberg|winchester|marlin|desert eagle|eagle|saiga|aek|pl\s*1[45]|shishkebab|saturnite|bumper sword|mantis|recharger|power fist|ballistic fist)/;
        const mA = sA.match(rx), mB = sB.match(rx);
        if (mA && mB && mA[0].replace(/\s+/g, "") === mB[0].replace(/\s+/g, "")) return true;
        return false;
    }

    function getSilPool() {
        const base = (sCfg.onlyTransp && SILHOUETTE_TRANSP_WEAPONS.length >= 4)
            ? SILHOUETTE_TRANSP_WEAPONS
            : SILHOUETTE_ALL_LOCAL_WEAPONS;
        let filtered = base;
        let note = "";
        if (sCfg.poolFilter === "guns") {
            filtered = base.filter((w) => String(w.category || "").toLowerCase() !== "melee");
        } else if (sCfg.poolFilter === "melee") {
            filtered = base.filter((w) => String(w.category || "").toLowerCase() === "melee");
        } else if (sCfg.poolFilter === "fallout") {
            filtered = base.filter((w) => ["fo1", "fo2", "fo3", "fnv", "fo4"].includes(String(w.universe || "").toLowerCase()));
        } else if (sCfg.poolFilter === "tdoll") {
            filtered = base.filter((w) => Boolean(w.tdoll_name && String(w.tdoll_name).trim()));
        }
        if (filtered.length < sCfg.optCount) {
            // Thử mở rộng sang toàn bộ vũ khí cục bộ cùng bộ lọc trước khi fallback hết
            let wider = SILHOUETTE_ALL_LOCAL_WEAPONS;
            if (sCfg.poolFilter === "guns") wider = wider.filter((w) => String(w.category || "").toLowerCase() !== "melee");
            else if (sCfg.poolFilter === "melee") wider = wider.filter((w) => String(w.category || "").toLowerCase() === "melee");
            else if (sCfg.poolFilter === "fallout") wider = wider.filter((w) => ["fo1", "fo2", "fo3", "fnv", "fo4"].includes(String(w.universe || "").toLowerCase()));
            else if (sCfg.poolFilter === "tdoll") wider = wider.filter((w) => Boolean(w.tdoll_name && String(w.tdoll_name).trim()));
            if (wider.length >= sCfg.optCount) {
                note = `Bể lọc nền trong suốt chỉ có ${filtered.length} mẫu — tự mở rộng sang ảnh cục bộ cùng bộ lọc (${wider.length} mẫu)!`;
                filtered = wider;
            } else {
                note = `Bộ lọc hiện chỉ có ${filtered.length} vũ khí (cần ${sCfg.optCount} đáp án) — tự mở rộng sang toàn bộ bể cục bộ!`;
                filtered = SILHOUETTE_ALL_LOCAL_WEAPONS;
            }
        }
        return { pool: filtered, fallbackNote: note };
    }

    function stopSilTimer() {
        if (sTimer) { clearInterval(sTimer); sTimer = null; }
    }

    function startSilRun() {
        stopSilTimer();
        arcadePaused = false;
        modeScreen.silhouette = "play";
        const mult = calcQuizMultiplier(sCfg, "sil");
        const refTier = mult >= 1.9 ? "hard" : (mult <= 1.2 ? "easy" : "normal");
        sRun = {
            mode: sCfg.runMode,
            totalTarget: sCfg.qCount,
            qIndex: 0,
            answeredCount: 0,
            correct: 0,
            streak: 0,
            bestStreak: 0,
            score: 0,
            totalTimeMs: 0,
            livesMax: sCfg.livesMax,
            livesLeft: sCfg.livesMax,
            helpBudget: sCfg.helpBudget,
            helpLeft: sCfg.helpBudget,
            usedAudienceIds: new Set(),
            recentIds: [],
            ref: ElmoAudienceEngine.pickReferee(refTier),
            lastHelp: null,
            current: null,
            answered: false,
            finished: false,
            failedLives: false,
            fallbackNote: "",
        };
        nextSilQuestion();
    }

    function startSilCountdown() {
        stopSilTimer();
        if (!sRun || sRun.answered || sRun.finished || !sCfg.timeLimit || !sRun.current) return;
        sTimer = setInterval(() => {
            if (activeMode !== "silhouette" || modeScreen.silhouette !== "play" || !sRun || sRun.answered || sRun.finished || !sRun.current) {
                stopSilTimer();
                return;
            }
            if (arcadePaused || cutInActive) return;
            const cur = sRun.current;
            cur.timeLeft = Math.max(0, Math.round((cur.timeLeft - 0.1) * 10) / 10);
            const bar = document.getElementById("arcSilTimerFill");
            const txt = document.getElementById("arcSilTimerTxt");
            const pct = Math.min(100, Math.round((cur.timeLeft / Math.max(1, cur.timeMax)) * 100));
            if (bar) {
                bar.style.width = `${pct}%`;
                bar.classList.toggle("low", pct <= 30);
                bar.classList.toggle("warn", pct > 30 && pct <= 60);
            }
            if (txt) txt.innerHTML = `${ico("hud_timer")} ${cur.timeLeft.toFixed(1)}s`;
            if (cur.timeLeft <= 0) {
                stopSilTimer();
                submitSilAnswer(-1);
            }
        }, 100);
    }

    function nextSilQuestion() {
        stopSilTimer();
        if (!sRun) { startSilRun(); return; }
        const { pool, fallbackNote } = getSilPool();
        sRun.fallbackNote = fallbackNote;
        if (pool.length < 2) {
            sRun.current = null;
            renderSilhouetteQuiz();
            return;
        }
        sRun.qIndex += 1;
        sRun.answered = false;
        sRun.lastHelp = null;
        if (sRun.streak >= 2) ElmoAudienceEngine.setRefereeMood(sRun.ref, "streak");
        else ElmoAudienceEngine.setRefereeMood(sRun.ref, "start");

        let cands = pool.filter((w) => !sRun.recentIds.includes(w.id));
        if (!cands.length) { sRun.recentIds = []; cands = pool; }
        const target = pickOne(cands);
        sRun.recentIds.push(target.id);
        if (sRun.recentIds.length > Math.min(24, pool.length - 1)) sRun.recentIds.shift();

        // Chọn đáp án nhiễu 100% chống câu hỏi bẫy + ưu tiên 75%–100% cùng nhóm loại (không lộ đáp án!)
        const needTotal = Math.min(sCfg.optCount, SILHOUETTE_ALL_LOCAL_WEAPONS.length);
        const chosen = [target];
        const tryAdd = (list, limit) => {
            const shuffled = shuffle(list);
            for (let i = 0; i < shuffled.length && chosen.length < limit; i += 1) {
                const cand = shuffled[i];
                if (chosen.every((picked) => !isSilhouetteTrapPair(picked, cand))) {
                    chosen.push(cand);
                }
            }
        };
        const sameCatPool = pool.filter((w) => w.id !== target.id && w.category === target.category);
        const sameCatAll = SILHOUETTE_ALL_LOCAL_WEAPONS.filter((w) => w.id !== target.id && w.category === target.category);
        const otherCatPool = pool.filter((w) => w.id !== target.id && w.category !== target.category);
        const distractorSlots = Math.max(1, needTotal - 1);
        const sameTargetLimit = sCfg.noHints
            ? Math.min(needTotal, 1 + Math.ceil(distractorSlots * 0.75))
            : needTotal;
        tryAdd(sameCatPool, sameTargetLimit);
        if (chosen.length < sameTargetLimit) tryAdd(sameCatAll, sameTargetLimit);
        if (chosen.length < needTotal) tryAdd(otherCatPool, needTotal);
        if (chosen.length < needTotal) tryAdd(sameCatAll, needTotal);
        if (chosen.length < needTotal) tryAdd(SILHOUETTE_ALL_LOCAL_WEAPONS, needTotal);

        const deg = sCfg.rotFlip ? ((Math.random() < 0.5 ? 1 : -1) * (11 + Math.floor(Math.random() * 11))) : 0;
        const flipX = sCfg.rotFlip && Math.random() < 0.5 ? -1 : 1;
        const cropOx = 30 + Math.floor(Math.random() * 41);
        const cropOy = 30 + Math.floor(Math.random() * 41);

        sRun.current = {
            target,
            isTransparent: TRANSPARENT_LOCAL_WEAPON_IDS.has(Number(target.id)),
            rotateDeg: deg,
            flipX,
            zoomCrop: sCfg.zoomCrop,
            cropOrigin: `${cropOx}% ${cropOy}%`,
            forceShowHint: false,
            prefixHint: "",
            eliminatedIds: new Set(),
            options: shuffle(chosen),
            chosenId: null,
            timeMax: sCfg.timeLimit || 0,
            timeLeft: sCfg.timeLimit || 0,
            startedAt: Date.now(),
            pausedMs: 0,
            pauseMark: 0,
        };
        renderSilhouetteQuiz();
        startSilCountdown();
    }

    function submitSilAnswer(chosenId) {
        if (arcadePaused || cutInActive || !sRun || !sRun.current || sRun.answered || sRun.finished) return;
        stopSilTimer();
        sRun.answered = true;
        const q = sRun.current;
        q.chosenId = Number(chosenId);
        sRun.answeredCount += 1;
        sRun.totalTimeMs += getQuestionElapsedMs(q);
        recordAch("arcade_play", "weapon_silhouette");

        const mult = calcQuizMultiplier(sCfg, "sil");
        const isCorrect = (q.chosenId === Number(q.target.id));
        let bestDirty = false;
        if (isCorrect) {
            sRun.correct += 1;
            sRun.streak += 1;
            sRun.bestStreak = Math.max(sRun.bestStreak, sRun.streak);
            if (sRun.streak > (dailyState.bestSilStreak || 0)) {
                dailyState.bestSilStreak = sRun.streak;
                bestDirty = true;
            }
            const timeBonus = sCfg.timeLimit ? Math.round((q.timeLeft / Math.max(1, q.timeMax)) * 40) : 0;
            sRun.score += Math.round((100 + timeBonus + Math.min(50, (sRun.streak - 1) * 10)) * mult);
            if (sRun.score > (dailyState.bestSilScore || 0)) {
                dailyState.bestSilScore = sRun.score;
                bestDirty = true;
            }
            playMiniTone(true);
            ElmoAudienceEngine.setRefereeMood(sRun.ref, sRun.streak >= 4 ? "win" : "streak");
            recordAch("quiz_weapon_streak", sRun.streak);
            recordAch("arcade_total_correct", 1);
            if (sRun.mode === "freeplay" && sRun.streak > 0 && sRun.streak % 5 === 0) {
                claimDailyReward(`Soi Bóng Vũ Khí Freeplay chuỗi ${sRun.streak}`);
            }
        } else {
            sRun.streak = 0;
            if (sRun.livesMax > 0) sRun.livesLeft = Math.max(0, sRun.livesLeft - 1);
            playMiniTone(false);
            ElmoAudienceEngine.setRefereeMood(sRun.ref, "lose");
        }

        const outOfLives = (sRun.livesMax > 0 && sRun.livesLeft <= 0);
        const reachedGoal = (sRun.mode === "set" && sRun.answeredCount >= sRun.totalTarget);
        if (outOfLives || reachedGoal) {
            sRun.finished = true;
            sRun.failedLives = outOfLives;
            const acc = Math.round((sRun.correct / Math.max(1, sRun.answeredCount)) * 100);
            if (sRun.mode === "set") {
                const rank = calcRunRank(acc, outOfLives);
                if (rankScoreOrd(rank) > rankScoreOrd(dailyState.bestSilRank)) {
                    dailyState.bestSilRank = rank;
                    bestDirty = true;
                }
            }
            if (sRun.mode === "set" && !outOfLives && sRun.answeredCount >= 5 && acc >= 70) {
                ElmoAudienceEngine.setRefereeMood(sRun.ref, "win");
                claimDailyReward(`Chiến Dịch Soi Bóng ${sRun.correct}/${sRun.totalTarget} (${acc}%)`);
            } else if (outOfLives) {
                ElmoAudienceEngine.setRefereeMood(sRun.ref, "lose");
            }
        }
        if (bestDirty) saveDailyState(dailyState);
        renderSilhouetteQuiz();
    }

    function applySilAudienceHelp() {
        if (cutInActive || arcadePaused || !sRun || !sRun.current || sRun.answered || sRun.finished || sRun.helpLeft <= 0) return;
        sRun.helpLeft -= 1;
        const q = sRun.current;
        const help = ElmoAudienceEngine.summonAudience("", sRun.usedAudienceIds, true);
        const wrongOpts = q.options.filter((o) => Number(o.id) !== Number(q.target.id) && !q.eliminatedIds.has(Number(o.id)));
        const elimN = help.group.id === "cafe"
            ? Math.min(1, Math.max(0, wrongOpts.length - 1))
            : Math.min(Math.max(1, Math.floor(wrongOpts.length / 2)), Math.max(1, wrongOpts.length - 1));
        const toElim = shuffle(wrongOpts).slice(0, Math.min(elimN, wrongOpts.length));

        const notes = [`Loại bỏ ${toElim.length} đáp án sai`];
        const doShowHint = (help.group.id === "sniper" || help.group.id === "idol");
        if (doShowHint) notes.push("Mở gợi ý Loại & Vũ trụ");
        const doUnwarp = (help.group.id === "cafe" && (q.rotateDeg !== 0 || q.flipX !== 1 || q.zoomCrop));
        if (doUnwarp) notes.push("Cân thẳng góc & gỡ Zoom Crop");
        const addS = (sCfg.timeLimit > 0 && help.group.id === "cafe") ? 6 : 0;
        if (addS > 0) notes.push("+6s thời gian");
        const pfx = help.group.id === "eccentric" ? shortWeaponTitle(q.target).slice(0, 2).toUpperCase() : "";
        if (pfx) notes.push(`Hé lộ 2 ký tự đầu: "${pfx}..."`);
        help.effectNote = notes.join(" · ");

        showSkillCutIn(help, () => {
            if (!sRun || sRun.current !== q || sRun.answered || sRun.finished) return;
            toElim.forEach((o) => q.eliminatedIds.add(Number(o.id)));
            if (doShowHint) q.forceShowHint = true;
            if (doUnwarp) { q.rotateDeg = 0; q.flipX = 1; q.zoomCrop = false; }
            if (addS > 0) {
                q.timeLeft = Math.min(q.timeMax + addS, Math.round((q.timeLeft + addS) * 10) / 10);
                q.timeMax = Math.max(q.timeMax, q.timeLeft);
            }
            if (pfx) q.prefixHint = pfx;
            sRun.lastHelp = help;
            if (activeMode === "silhouette" && modeScreen.silhouette === "play") renderSilhouetteQuiz();
        });
    }

    function renderSilModifierPanel(inMenu = false) {
        const mult = calcQuizMultiplier(sCfg, "sil");
        return `
            <div class="${inMenu ? "" : "arc-mod-panel"}">
                <div class="arc-mod-grid">
                    ${sCfg.runMode === "set" ? `
                        <div class="arc-mod-group">
                            <span class="arc-mod-lbl">Số câu Chiến Dịch</span>
                            <div class="arc-chip-row">
                                ${[5, 10, 15, 20, 30].map((n) => `<button type="button" class="arc-chip ${sCfg.qCount === n ? "active" : ""}" data-smod="qCount" data-val="${n}">${n} câu</button>`).join("")}
                            </div>
                        </div>
                    ` : ""}
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">${ico("hud_life_heart")} Giới hạn sai (Mạng)</span>
                        <div class="arc-chip-row">
                            <button type="button" class="arc-chip ${sCfg.livesMax === 0 ? "active" : ""}" data-smod="livesMax" data-val="0">∞ Không giới hạn</button>
                            <button type="button" class="arc-chip ${sCfg.livesMax === 3 ? "active" : ""}" data-smod="livesMax" data-val="3">3 Mạng</button>
                            <button type="button" class="arc-chip chal ${sCfg.livesMax === 1 ? "active" : ""}" data-smod="livesMax" data-val="1">1 Mạng (Sudden Death)</button>
                        </div>
                    </div>
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">Số đáp án / câu</span>
                        <div class="arc-chip-row">
                            ${[2, 4, 6, 8].map((n) => `<button type="button" class="arc-chip ${sCfg.optCount === n ? "active" : ""}" data-smod="optCount" data-val="${n}">${n} đáp án</button>`).join("")}
                        </div>
                    </div>
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">${ico("hud_timer")} Thời gian mỗi câu</span>
                        <div class="arc-chip-row">
                            ${[[0, "Tắt"], [20, "20s"], [15, "15s"], [10, "10s"], [5, "5s Siêu tốc"]].map(([val, lbl]) => `<button type="button" class="arc-chip ${val === 5 ? "chal" : ""} ${sCfg.timeLimit === val ? "active" : ""}" data-smod="timeLimit" data-val="${val}">${lbl}</button>`).join("")}
                        </div>
                    </div>
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">${ico("hud_audience")} Lượt Nhờ Khán Giả / ván</span>
                        <div class="arc-chip-row">
                            ${[[0, "0 (Cấm)"], [1, "1"], [2, "2"], [3, "3"], [5, "5"]].map(([val, lbl]) => `<button type="button" class="arc-chip ${val === 0 ? "chal" : ""} ${sCfg.helpBudget === val ? "active" : ""}" data-smod="helpBudget" data-val="${val}">${lbl}</button>`).join("")}
                        </div>
                    </div>
                    <div class="arc-mod-group">
                        <span class="arc-mod-lbl">Bộ lọc bể vũ khí</span>
                        <div class="arc-chip-row">
                            ${[["all", "Tất cả"], ["guns", "Chỉ Súng"], ["melee", "Chỉ Cận chiến"], ["fallout", "Chỉ Fallout"], ["tdoll", "Có T-Doll"]].map(([val, lbl]) => `<button type="button" class="arc-chip ${sCfg.poolFilter === val ? "active" : ""}" data-smod="poolFilter" data-val="${val}">${lbl}</button>`).join("")}
                        </div>
                    </div>
                    <div class="arc-mod-group" style="grid-column: 1 / -1;">
                        <span class="arc-mod-lbl">${ico("hud_modifier")} Biến thể thử thách</span>
                        <div class="arc-chip-row">
                            <button type="button" class="arc-chip chal ${sCfg.noHints ? "active" : ""}" data-stog="noHints">Tắt gợi ý (+0.2×)</button>
                            <button type="button" class="arc-chip chal ${sCfg.rotFlip ? "active" : ""}" data-stog="rotFlip">Xoay &amp; Lật bóng ngẫu nhiên (+0.25×)</button>
                            <button type="button" class="arc-chip chal ${sCfg.zoomCrop ? "active" : ""}" data-stog="zoomCrop">Cắt góc phóng to Zoom Crop (+0.35×)</button>
                            <button type="button" class="arc-chip ${sCfg.onlyTransp ? "active" : ""}" data-stog="onlyTransp">Ưu tiên ảnh tách nền (${SILHOUETTE_TRANSP_WEAPONS.length})</button>
                        </div>
                    </div>
                </div>
                ${inMenu ? "" : `
                    <div class="arc-mod-foot">
                        <span class="arc-mult-badge">Hệ số điểm hiện tại: ×${mult.toFixed(2)}</span>
                        <button type="button" class="g-btn accent" id="arcSApplyModBtn">Áp dụng &amp; Bắt đầu ván mới</button>
                    </div>
                `}
            </div>
        `;
    }

    function renderSilhouetteQuiz() {
        if (modeScreen.silhouette === "menu") { renderModeMainMenu("silhouette"); return; }
        if (!sRun) { startSilRun(); return; }
        const mult = calcQuizMultiplier(sCfg, "sil");
        const q = sRun.current;
        const ctrlHtml = `
            <div class="arc-ctrl-strip">
                <div class="arc-mode-seg">
                    <button type="button" class="arc-diff-btn ${sCfg.runMode === "set" ? "active" : ""}" data-srunmode="set">Chiến Dịch (${sCfg.qCount} câu)</button>
                    <button type="button" class="arc-diff-btn ${sCfg.runMode === "freeplay" ? "active" : ""}" data-srunmode="freeplay">Tự Do (Freeplay)</button>
                    <button type="button" class="arc-diff-btn ${sShowMod ? "active" : ""}" id="arcSToggleModBtn">${ico("hud_modifier")} Modifier</button>
                    <span class="arc-mult-badge">×${mult.toFixed(2)}</span>
                </div>
                <div class="arc-ctrl-actions">
                    ${!sRun.finished ? `<button type="button" class="g-mini-btn" id="arcPauseToggleBtn">${arcadePaused ? "▶ Tiếp tục" : "⏸ Tạm dừng"}</button>` : ""}
                    <button type="button" class="g-mini-btn" id="arcBackMenuBtn">↺ Main Menu</button>
                    <button type="button" class="g-mini-btn" id="arcSRestartBtn" style="display:inline-flex; align-items:center; gap:5px;">${ico("hud_retry")} Ván mới</button>
                </div>
            </div>
            ${sShowMod ? renderSilModifierPanel(false) : ""}
        `;

        let mainStage = "";
        if (sRun.finished) {
            mainStage = renderSetSummaryHtml(sRun, mult, "SOI BÓNG VŨ KHÍ");
        } else if (!q) {
            mainStage = `<div class="arc-stage-box"><div style="color:#fda4af;">Chưa đủ dữ liệu vũ khí cục bộ.</div></div>`;
        } else {
            const w = q.target;
            const isCorrect = sRun.answered && Number(q.chosenId) === Number(w.id);
            const isTimeout = sRun.answered && Number(q.chosenId) === -1;
            const catTxt = CAT_LABELS[w.category] || w.category || "Khí tài";
            const uniTxt = getUniverseDisplayLabel(w.universe);
            const idPad = "#" + String(w.id).padStart(3, "0");
            const imgCls = sRun.answered ? "revealed" : (q.isTransparent ? "" : "opaque-sil");
            const stageCls = (sRun.answered && !q.isTransparent) ? "light-revealed" : "";
            const showHint = !sCfg.noHints || q.forceShowHint || sRun.answered;
            const progPct = sRun.mode === "set" ? Math.min(100, Math.round((sRun.answeredCount / Math.max(1, sRun.totalTarget)) * 100)) : 100;
            const tPct = sCfg.timeLimit ? Math.min(100, Math.round((q.timeLeft / Math.max(1, q.timeMax)) * 100)) : 100;

            let transformStyle = "";
            if (!sRun.answered) {
                const tf = [];
                if (q.zoomCrop) tf.push("scale(1.68)");
                if (q.flipX === -1) tf.push("scaleX(-1)");
                if (q.rotateDeg) tf.push(`rotate(${q.rotateDeg}deg)`);
                if (tf.length) {
                    transformStyle = `transform: ${tf.join(" ")}; transform-origin: ${q.zoomCrop ? q.cropOrigin : "50% 50%"};`;
                }
            }

            mainStage = `
                <div class="arc-stage-box">
                    <div class="arc-run-hud">
                        <span style="font-family:var(--font-mono); font-size:12px; color:#e0f2fe; font-weight:700;">
                            ${sRun.mode === "set" ? `Câu ${Math.min(sRun.qIndex, sRun.totalTarget)} / ${sRun.totalTarget}` : `Tự Do · Câu #${sRun.qIndex}`}
                        </span>
                        ${renderLivesHtml(sRun.livesLeft, sRun.livesMax)}
                    </div>
                    ${sRun.mode === "set" ? `<div class="arc-prog-track"><div class="arc-prog-fill" style="width:${progPct}%;"></div></div>` : ""}
                    ${sRun.fallbackNote ? `<div style="width:100%; font-family:var(--font-mono); font-size:11px; color:#fde68a; background:rgba(120,53,15,0.35); border:1px solid rgba(251,191,36,0.4); border-radius:7px; padding:5px 9px;">${esc(sRun.fallbackNote)}</div>` : ""}
                    ${sCfg.timeLimit ? `
                        <div class="arc-timer-bar-wrap">
                            <div class="arc-timer-track"><div class="arc-timer-fill ${tPct <= 30 ? "low" : (tPct <= 60 ? "warn" : "")}" id="arcSilTimerFill" style="width:${tPct}%;"></div></div>
                            <span class="arc-timer-txt" id="arcSilTimerTxt">${ico("hud_timer")} ${q.timeLeft.toFixed(1)}s</span>
                        </div>
                    ` : ""}

                    <div class="arc-sil-stage ${stageCls}">
                        <img class="arc-sil-img ${imgCls}" style="${transformStyle}" src="${esc(w.weapon_image_url)}" alt="Bóng vũ khí bí ẩn" decoding="async">
                    </div>

                    ${showHint ? `
                        <div style="font-family:var(--font-mono); font-size:11.5px; color:#fde68a; background:rgba(15,23,42,0.88); padding:5px 12px; border-radius:99px; border:1px solid rgba(251,191,36,0.4);">
                            Gợi ý: <strong>${esc(catTxt)}</strong> · ${uniTxt === "Đời thực / Khác" ? `Nguồn: <strong>${esc(uniTxt)}</strong>` : `Vũ trụ <strong>${esc(uniTxt)}</strong>`}
                        </div>
                    ` : `<div style="font-family:var(--font-mono); font-size:11px; color:#fda4af;">Đã tắt gợi ý Loại &amp; Vũ trụ${q.zoomCrop ? " · Zoom Crop" : ""}${q.rotateDeg || q.flipX === -1 ? " · Xoay/Lật bóng" : ""}</div>`}
                    ${q.prefixHint ? `<div style="font-family:var(--font-mono); font-size:11.5px; color:#c084fc;">Trực giác chi viện: Tên vũ khí bắt đầu bằng <strong>"${esc(q.prefixHint)}..."</strong></div>` : ""}

                    <div class="arc-options-grid">
                        ${q.options.map((opt) => {
                            const isElim = q.eliminatedIds.has(Number(opt.id)) && !sRun.answered;
                            let cls = isElim ? "eliminated" : "";
                            if (sRun.answered) {
                                if (Number(opt.id) === Number(w.id)) cls = "correct";
                                else if (Number(opt.id) === Number(q.chosenId)) cls = "wrong";
                            }
                            return `
                                <button type="button" class="arc-opt-btn ${cls}" data-arc-sopt="${opt.id}" ${(sRun.answered || isElim) ? "disabled" : ""}>
                                    <span>${esc(shortWeaponTitle(opt))}</span>
                                    <span style="font-family:var(--font-mono); font-size:10px; color:#94a3b8;">#${String(opt.id).padStart(3, "0")}</span>
                                </button>
                            `;
                        }).join("")}
                    </div>

                    ${sRun.answered ? `
                        <div class="arc-reveal-card ${isCorrect ? "" : "wrong"}">
                            <div style="flex:1; min-width:220px; display:flex; flex-direction:column; gap:6px;">
                                <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15.5px; font-weight:700; color:${isCorrect ? "#6ee7b7" : "#fda4af"};">
                                    ${isCorrect ? `CHUẨN XÁC! ${idPad} ${esc(w.display_title)}` : (isTimeout ? `HẾT GIỜ! Đáp án là ${idPad} ${esc(w.display_title)}` : `Chưa đúng — Đáp án là ${idPad} ${esc(w.display_title)}`)}
                                </div>
                                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                    <button type="button" class="g-btn" id="arcSilOpenDossierBtn">${ico("game_weapon_quiz")} Xem Hồ sơ súng</button>
                                    <button type="button" class="g-btn accent" id="arcSilNextBtn">Câu tiếp theo →</button>
                                </div>
                            </div>
                        </div>
                    ` : ""}
                </div>
            `;
        }

        const kpiRows = [
            ["Đúng / Đã trả lời", `${sRun.correct} / ${sRun.answeredCount}`],
            ["Chuỗi hiện tại", `${sRun.streak}`],
            ["Kỷ lục chuỗi", `${dailyState.bestSilStreak || sRun.bestStreak}`],
            ["Điểm ván (×" + mult.toFixed(2) + ")", sRun.score.toLocaleString("vi-VN")],
        ];

        const wrappedStage = `<div class="arc-stage-rel ${arcadePaused && !sRun.finished ? "is-paused" : ""}">${mainStage}${!sRun.finished ? renderPauseOverlayHtml("SOI BÓNG VŨ KHÍ") : ""}</div>`;
        const body = renderTwoColArcade({
            stageHtml: ctrlHtml + wrappedStage,
            ref: sRun.ref,
            helpLeft: sRun.helpLeft,
            helpTotal: sRun.helpBudget,
            lastHelp: sRun.lastHelp,
            canHelp: Boolean(q && !sRun.answered && !sRun.finished && !arcadePaused),
            kpiRows,
            onCallHelp: applySilAudienceHelp,
        });
        if (!body) return;
        bindInGamePauseMenuBtns("silhouette");

        body.querySelectorAll("[data-srunmode]").forEach((b) => {
            b.addEventListener("click", () => {
                sCfg.runMode = b.getAttribute("data-srunmode") === "freeplay" ? "freeplay" : "set";
                startSilRun();
            });
        });
        const togMod = document.getElementById("arcSToggleModBtn");
        if (togMod) togMod.addEventListener("click", () => { sShowMod = !sShowMod; renderSilhouetteQuiz(); });
        const rstBtn = document.getElementById("arcSRestartBtn");
        if (rstBtn) rstBtn.addEventListener("click", startSilRun);

        body.querySelectorAll("[data-smod]").forEach((b) => {
            b.addEventListener("click", () => {
                const k = b.getAttribute("data-smod");
                const v = b.getAttribute("data-val");
                sCfg[k] = (k === "poolFilter") ? v : Number(v);
                renderSilhouetteQuiz();
            });
        });
        body.querySelectorAll("[data-stog]").forEach((b) => {
            b.addEventListener("click", () => {
                const k = b.getAttribute("data-stog");
                sCfg[k] = !sCfg[k];
                renderSilhouetteQuiz();
            });
        });
        const applyBtn = document.getElementById("arcSApplyModBtn");
        if (applyBtn) applyBtn.addEventListener("click", () => { sShowMod = false; startSilRun(); });

        const sumRep = document.getElementById("arcSumReplayBtn");
        if (sumRep) sumRep.addEventListener("click", startSilRun);
        const sumMod = document.getElementById("arcSumModBtn");
        if (sumMod) sumMod.addEventListener("click", () => { sShowMod = true; renderSilhouetteQuiz(); });
        const sumMenu = document.getElementById("arcSumMenuBtn");
        if (sumMenu) sumMenu.addEventListener("click", () => returnToMainMenu("silhouette"));

        const openBtn = document.getElementById("arcSilOpenDossierBtn");
        if (openBtn && q) openBtn.addEventListener("click", () => {
            if (typeof window.__elmoOpenWeaponById === "function") window.__elmoOpenWeaponById(q.target.id, true, true);
        });
        const nextBtn = document.getElementById("arcSilNextBtn");
        if (nextBtn) nextBtn.addEventListener("click", nextSilQuestion);

        body.querySelectorAll("[data-arc-sopt]").forEach((btn) => {
            btn.addEventListener("click", () => submitSilAnswer(btn.getAttribute("data-arc-sopt")));
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 3: HACK TERMINAL ROBCO V4.0 (4 CẤP FALLOUT 4 · CRT AUTO-HEIGHT KHÔNG CẮT ĐÁY)
    // =========================================================================
    function calcLikeness(a, b) {
        let m = 0;
        for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
            if (a[i] === b[i]) m += 1;
        }
        return m;
    }

    function initHackGame() {
        arcadePaused = false;
        modeScreen.hack = "play";
        const cfg = HACK_BANKS[hackDiff] || HACK_BANKS.advanced;
        hackRef = ElmoAudienceEngine.pickReferee(cfg.tier);
        hackHelpUsed = false;
        hackLastHelp = null;

        const bankList = pickOne(cfg.lists);
        const picked = shuffle(bankList).slice(0, Math.min(cfg.wordCount, bankList.length));
        const answer = pickOne(picked);
        const wordLen = answer.length;
        const rowTotal = Math.max(16, picked.length + cfg.bracketCount + 2);
        const rowCharWidth = Math.max(12, wordLen + 3);
        const junkChars = "!@#$%^&*_+-=;:,.?/|~";
        const randJunk = (len) => {
            let s = "";
            for (let i = 0; i < len; i += 1) s += junkChars[Math.floor(Math.random() * junkChars.length)];
            return s;
        };
        const bracketPairs = [["[", "]"], ["<", ">"], ["{", "}"], ["(", ")"]];
        const rows = [];
        const baseAddr = 0xF940 + Math.floor(Math.random() * 8) * 16;
        const allIndices = Array.from({ length: rowTotal }, (_, idx) => idx);
        const wordSlots = shuffle(allIndices).slice(0, picked.length);
        const wordByRow = {};
        wordSlots.forEach((rIdx, i) => { wordByRow[rIdx] = picked[i]; });
        const freeRows = allIndices.filter((r) => !(r in wordByRow));
        const bracketRows = new Set(shuffle(freeRows).slice(0, Math.min(cfg.bracketCount, freeRows.length)));

        for (let r = 0; r < rowTotal; r += 1) {
            const addr = "0x" + (baseAddr + r * 12).toString(16).toUpperCase();
            if (wordByRow[r]) {
                const w = wordByRow[r];
                const rem = Math.max(2, rowCharWidth - w.length);
                const pre = Math.floor(Math.random() * (rem + 1));
                rows.push({
                    addr,
                    tokens: [
                        { type: "junk", text: randJunk(pre) },
                        { type: "word", text: w, used: false, marked: false },
                        { type: "junk", text: randJunk(rem - pre) },
                    ],
                });
            } else if (bracketRows.has(r)) {
                const bp = pickOne(bracketPairs);
                const innerLen = 1 + Math.floor(Math.random() * 3);
                const bTxt = bp[0] + randJunk(innerLen) + bp[1];
                const rem = Math.max(2, rowCharWidth - bTxt.length);
                const pre = Math.floor(Math.random() * (rem + 1));
                rows.push({
                    addr,
                    tokens: [
                        { type: "junk", text: randJunk(pre) },
                        { type: "bracket", text: bTxt, used: false, effect: Math.random() < 0.30 ? "reset" : "dud" },
                        { type: "junk", text: randJunk(rem - pre) },
                    ],
                });
            } else {
                rows.push({ addr, tokens: [{ type: "junk", text: randJunk(rowCharWidth) }] });
            }
        }
        hackState = {
            diffKey: hackDiff,
            diffLabel: cfg.label,
            wordLen,
            answer,
            attempts: 4,
            status: "playing",
            rows,
            logs: [
                `> ROBCO TERMLINK [${hackDiff.toUpperCase()}]`,
                `> Mật khẩu ${wordLen} ký tự · ${picked.length} từ · Tìm [], <>, {}, () để xóa từ giả hoặc hồi lượt!`,
            ],
        };
        renderHackGame();
    }

    function removeHackDuds(hs, count) {
        const duds = [];
        hs.rows.forEach((rw) => rw.tokens.forEach((x) => {
            if (x.type === "word" && !x.used && x.text !== hs.answer) duds.push(x);
        }));
        let removed = 0;
        shuffle(duds).slice(0, count).forEach((d) => { d.used = true; removed += 1; });
        return removed;
    }

    function applyHackAudienceHelp() {
        if (cutInActive || arcadePaused || hackHelpUsed || !hackState || hackState.status !== "playing") return;
        hackHelpUsed = true;
        const hs = hackState;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        const gid = help.group.id;

        const dudCount = () => {
            let n = 0;
            hs.rows.forEach((rw) => rw.tokens.forEach((x) => {
                if (x.type === "word" && !x.used && x.text !== hs.answer) n += 1;
            }));
            return n;
        };
        const availDuds = dudCount();
        let plannedPos = 0;
        let note = "";
        if (gid === "hacker") {
            plannedPos = Math.floor(Math.random() * hs.answer.length);
            note = `Xóa ${Math.min(2, availDuds)} từ giả & lộ ký tự #${plannedPos + 1} là "${hs.answer[plannedPos]}"`;
        } else if (gid === "sniper") {
            note = "Đánh dấu sáng 2 từ khóa (1 trong 2 là mật khẩu thật!)";
        } else if (gid === "cafe") {
            note = `Hồi ${hs.attempts < 4 ? 4 : 5} lượt thử & xóa ${Math.min(1, availDuds)} từ giả`;
        } else if (gid === "assault") {
            note = `Thổi bay ${Math.min(3, availDuds)} từ giả cùng lúc`;
        } else if (gid === "idol" || gid === "comedy") {
            note = `+1 lượt thử & xóa ${Math.min(2, availDuds)} từ giả`;
        } else if (gid === "blade") {
            note = `Chém ${Math.min(2, availDuds)} từ giả & kích hoạt cụm ngoặc thưởng`;
        } else {
            note = `Lộ chữ đầu "${hs.answer[0]}" & chữ cuối "${hs.answer[hs.answer.length - 1]}" + xóa ${Math.min(1, availDuds)} từ giả`;
        }
        help.effectNote = note;

        showSkillCutIn(help, () => {
            if (!hackState || hackState !== hs || hs.status !== "playing") return;
            let finalNote = note;
            if (gid === "hacker") {
                const rm = removeHackDuds(hs, 2);
                hs.logs.push(`> [${help.name}] Quét xóa ${rm} từ giả · Ký tự #${plannedPos + 1} = '${hs.answer[plannedPos]}'`);
                finalNote = `Xóa ${rm} từ giả & lộ ký tự #${plannedPos + 1} là "${hs.answer[plannedPos]}"`;
            } else if (gid === "sniper") {
                const liveWords = [];
                hs.rows.forEach((rw) => rw.tokens.forEach((x) => { if (x.type === "word" && !x.used) liveWords.push(x); }));
                const ansTok = liveWords.find((x) => x.text === hs.answer);
                const decoy = pickOne(liveWords.filter((x) => x.text !== hs.answer));
                if (ansTok) ansTok.marked = true;
                if (decoy) decoy.marked = true;
                hs.logs.push(`> [${help.name}] Đánh dấu vàng 2 ứng viên mật khẩu (chắc chắn có đáp án thật)!`);
            } else if (gid === "cafe") {
                hs.attempts = hs.attempts < 4 ? 4 : 5;
                const rm = removeHackDuds(hs, 1);
                hs.logs.push(`> [${help.name}] Tiếp sức hồi ${hs.attempts} lượt thử + xóa ${rm} từ giả!`);
                finalNote = `Hồi ${hs.attempts} lượt thử & xóa ${rm} từ giả`;
            } else if (gid === "assault") {
                const rm = removeHackDuds(hs, 3);
                hs.logs.push(`> [${help.name}] Nổ tung ${rm} từ giả khỏi màn hình!`);
                finalNote = `Thổi bay ${rm} từ giả cùng lúc`;
            } else if (gid === "idol" || gid === "comedy") {
                hs.attempts = Math.min(5, hs.attempts + 1);
                const rm = removeHackDuds(hs, 2);
                hs.logs.push(`> [${help.name}] +1 lượt thử (${hs.attempts}) & xóa ${rm} từ giả!`);
                finalNote = `+1 lượt thử & xóa ${rm} từ giả`;
            } else if (gid === "blade") {
                const rm = removeHackDuds(hs, 2);
                let brk = 0;
                hs.rows.forEach((rw) => rw.tokens.forEach((x) => {
                    if (!brk && x.type === "bracket" && !x.used) {
                        x.used = true; brk = 1;
                        if (hs.attempts < 4) hs.attempts = 4; else removeHackDuds(hs, 1);
                    }
                }));
                hs.logs.push(`> [${help.name}] Chém gọn ${rm} từ giả${brk ? " + kích luôn 1 cụm ngoặc thưởng" : ""}!`);
                finalNote = `Chém ${rm} từ giả${brk ? " & kích hoạt cụm ngoặc thưởng" : ""}`;
            } else {
                const rm = removeHackDuds(hs, 1);
                const firstCh = hs.answer[0], lastCh = hs.answer[hs.answer.length - 1];
                hs.logs.push(`> [${help.name}] Mật khẩu bắt đầu '${firstCh}', kết thúc '${lastCh}' (+xóa ${rm} từ giả)!`);
                finalNote = `Lộ chữ đầu "${firstCh}" & chữ cuối "${lastCh}" + xóa ${rm} từ giả`;
            }
            help.effectNote = finalNote;
            hackLastHelp = help;
            if (activeMode === "hack" && modeScreen.hack === "play") renderHackGame();
        });
    }

    function renderHackGame() {
        if (modeScreen.hack === "menu") { renderModeMainMenu("hack"); return; }
        if (!hackState) { initHackGame(); return; }
        const hs = hackState;
        const blocks = "■ ".repeat(hs.attempts).trim() || "—";

        const ctrlHtml = `
            <div class="arc-ctrl-strip">
                <div class="arc-mode-seg">
                    <button type="button" class="arc-diff-btn ${hackDiff === "novice" ? "active" : ""}" data-hdiff="novice">Novice</button>
                    <button type="button" class="arc-diff-btn ${hackDiff === "advanced" ? "active" : ""}" data-hdiff="advanced">Advanced</button>
                    <button type="button" class="arc-diff-btn ${hackDiff === "expert" ? "active" : ""}" data-hdiff="expert">Expert</button>
                    <button type="button" class="arc-diff-btn ${hackDiff === "master" ? "active" : ""}" data-hdiff="master">Master</button>
                </div>
                <div class="arc-ctrl-actions">
                    ${hs.status === "playing" ? `<button type="button" class="g-mini-btn" id="arcPauseToggleBtn">${arcadePaused ? "▶ Tiếp tục" : "⏸ Tạm dừng"}</button>` : ""}
                    <button type="button" class="g-mini-btn" id="arcBackMenuBtn">↺ Main Menu</button>
                    <button type="button" class="g-mini-btn" id="arcHackResetBtn" style="display:inline-flex; align-items:center; gap:5px;">${ico("hud_retry")} Máy mới</button>
                </div>
            </div>
        `;
        const crtHtml = `
            <div class="arc-crt">
                <div class="arc-crt-top">
                    <span class="arc-crt-brand">
                        <img class="arc-crt-vb" src="assets/arcade/icon_robco_vaultboy.webp" alt="RobCo Hacker" decoding="async">
                        <span>ROBCO INDUSTRIES (TM) TERMLINK · ${hs.diffKey.toUpperCase()}</span>
                    </span>
                    <span style="display:inline-flex; align-items:center; gap:6px;">
                        ${ico("hud_life_heart")} ATTEMPTS: <strong style="color:${hs.attempts <= 1 ? "#fbbf24" : "#6ee7b7"}; font-size:15px;">${hs.attempts}</strong> [ ${blocks} ]
                    </span>
                </div>
                <div class="arc-crt-grid">
                    <div class="arc-crt-dump ${hs.wordLen >= 9 ? "wide-words" : ""}">
                        ${hs.rows.map((row, rIdx) => `
                            <div class="arc-crt-line">
                                <span class="arc-crt-addr">${row.addr}</span>
                                <span>${row.tokens.map((tk, tIdx) => {
                                    if (tk.type === "junk") return esc(tk.text);
                                    const disp = tk.used ? ".".repeat(tk.text.length) : tk.text;
                                    const dis = (tk.used || hs.status !== "playing") ? "disabled" : "";
                                    return `<button type="button" class="arc-crt-tok ${tk.type} ${tk.used ? "used" : ""} ${tk.marked && !tk.used ? "sniper-mark" : ""}" data-hk-r="${rIdx}" data-hk-t="${tIdx}" ${dis}>${esc(disp)}</button>`;
                                }).join("")}</span>
                            </div>
                        `).join("")}
                    </div>
                    <div class="arc-crt-log">
                        ${hs.logs.slice(-10).map((l) => `<div>${esc(l)}</div>`).join("")}
                        ${hs.status !== "playing" ? `
                            <div style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(52,211,153,0.45); display:flex; flex-direction:column; gap:7px;">
                                <strong style="color:${hs.status === "won" ? "#fde047" : "#fda4af"};">
                                    ${hs.status === "won" ? `ACCESS GRANTED (${hs.answer})` : `TERMINAL LOCKED — MẬT KHẨU: ${hs.answer}`}
                                </strong>
                                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                                    <button type="button" class="g-btn accent" id="arcHackAgainBtn" style="flex:1; display:inline-flex; align-items:center; justify-content:center; gap:6px;">${ico("hud_retry")} Chơi mới</button>
                                    <button type="button" class="g-btn" id="arcHackMenuBtn">↺ Main Menu</button>
                                </div>
                            </div>
                        ` : ""}
                    </div>
                </div>
            </div>
        `;
        const stageHtml = ctrlHtml + `<div class="arc-stage-rel ${arcadePaused && hs.status === "playing" ? "is-paused" : ""}">${crtHtml}${hs.status === "playing" ? renderPauseOverlayHtml("HACK TERMINAL ROBCO") : ""}</div>`;

        const body = renderTwoColArcade({
            stageHtml,
            ref: hackRef,
            helpLeft: hackHelpUsed ? 0 : 1,
            helpTotal: 1,
            lastHelp: hackLastHelp,
            canHelp: hs.status === "playing" && !arcadePaused,
            kpiRows: [
                ["Cấp độ khóa", hs.diffLabel],
                ["Độ dài mật khẩu", `${hs.wordLen} ký tự`],
                ["Lượt thử còn lại", `${hs.attempts}`],
                ["Tổng máy đã hack", `${dailyState.bestHackWins || 0}`],
            ],
            onCallHelp: applyHackAudienceHelp,
        });
        if (!body) return;
        bindInGamePauseMenuBtns("hack");

        body.querySelectorAll("[data-hdiff]").forEach((b) => {
            b.addEventListener("click", () => {
                hackDiff = b.getAttribute("data-hdiff") || "advanced";
                initHackGame();
            });
        });
        document.getElementById("arcHackResetBtn").addEventListener("click", initHackGame);
        const againBtn = document.getElementById("arcHackAgainBtn");
        if (againBtn) againBtn.addEventListener("click", initHackGame);
        const hkMenuBtn = document.getElementById("arcHackMenuBtn");
        if (hkMenuBtn) hkMenuBtn.addEventListener("click", () => returnToMainMenu("hack"));

        body.querySelectorAll("[data-hk-r]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (arcadePaused || cutInActive || hs.status !== "playing") return;
                const r = Number(btn.getAttribute("data-hk-r"));
                const t = Number(btn.getAttribute("data-hk-t"));
                const tk = hs.rows[r] && hs.rows[r].tokens[t];
                if (!tk || tk.used) return;
                tk.used = true;
                recordAch("arcade_play", "robco_hack");

                if (tk.type === "bracket") {
                    if (tk.effect === "reset" && hs.attempts < 4) {
                        hs.attempts = 4;
                        hs.logs.push(`> ${tk.text} -> Allowance Replenished!`);
                    } else {
                        const rm = removeHackDuds(hs, 1);
                        hs.logs.push(`> ${tk.text} -> ${rm ? "Dud Removed." : "No Duds Left."}`);
                    }
                    playMiniTone(true);
                    renderHackGame();
                    return;
                }

                const guess = tk.text;
                if (guess === hs.answer) {
                    hs.status = "won";
                    hs.logs.push(`> ${guess}`, `> Exact match! Please wait while system is accessed.`);
                    dailyState.bestHackWins = (dailyState.bestHackWins || 0) + 1;
                    if (hackDiffOrd(hs.diffKey) > hackDiffOrd(dailyState.bestHackDiff)) {
                        dailyState.bestHackDiff = hs.diffKey;
                    }
                    saveDailyState(dailyState);
                    playMiniTone(true);
                    ElmoAudienceEngine.setRefereeMood(hackRef, "win");
                    recordAch("robco_hack_win", 1);
                    recordAch("arcade_total_correct", 1);
                    claimDailyReward(`Hack RobCo [${hs.diffKey.toUpperCase()}]`);
                } else {
                    const lk = calcLikeness(guess, hs.answer);
                    hs.attempts = Math.max(0, hs.attempts - 1);
                    hs.logs.push(`> ${guess}`, `> Entry denied. Likeness=${lk}/${hs.answer.length}`);
                    playMiniTone(false);
                    if (hs.attempts <= 0) {
                        hs.status = "lost";
                        hs.logs.push(`> TERMINAL LOCKED. PLEASE CONTACT AN ADMINISTRATOR.`);
                        ElmoAudienceEngine.setRefereeMood(hackRef, "lose");
                    } else if (lk >= Math.ceil(hs.answer.length * 0.6)) {
                        ElmoAudienceEngine.setRefereeMood(hackRef, "streak");
                    }
                }
                renderHackGame();
            });
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 4: LẬT THẺ CHIBI 3D V4.0 (DỄ 3×4 / CHUẨN 4×4 / MASTER 6×4)
    // =========================================================================
    function saveMemoryBestRecord(ms) {
        if (!ms) return;
        let dirty = false;
        if (ms.diffKey === "easy") {
            if (!dailyState.bestMemEasy || ms.moves < dailyState.bestMemEasy) {
                dailyState.bestMemEasy = ms.moves; dirty = true;
            }
        } else if (ms.diffKey === "master") {
            if (!dailyState.bestMemMaster || ms.moves < dailyState.bestMemMaster) {
                dailyState.bestMemMaster = ms.moves; dirty = true;
            }
        } else {
            if (!dailyState.bestMem || ms.moves < dailyState.bestMem) {
                dailyState.bestMem = ms.moves; dirty = true;
            }
        }
        if (dirty) saveDailyState(dailyState);
    }

    function initMemoryGame() {
        if (memLockTimer) { clearTimeout(memLockTimer); memLockTimer = null; }
        if (memPeekTimer) { clearTimeout(memPeekTimer); memPeekTimer = null; }
        arcadePaused = false;
        modeScreen.memory = "play";
        const spec = memDiff === "easy"
            ? { pairs: 6, cols: 4, tier: "easy", label: "Dễ 3×4 (6 cặp)" }
            : (memDiff === "master"
                ? { pairs: 12, cols: 6, tier: "hard", label: "Master 6×4 (12 cặp)" }
                : { pairs: 8, cols: 4, tier: "normal", label: "Chuẩn 4×4 (8 cặp)" });
        memRef = ElmoAudienceEngine.pickReferee(spec.tier);
        memHelpUsed = false;
        memLastHelp = null;

        const chosen = shuffle(MEMORY_CHIBI_DOLLS).slice(0, spec.pairs);
        const deck = [];
        chosen.forEach((d, idx) => {
            const chibi = pickLocalChibi(d, false);
            const vUrl = getDollVoiceUrl(d, true);
            deck.push({ uid: idx * 2, dollId: d.id, name: d.name, chibi, voiceUrl: vUrl, flipped: false, matched: false, peeking: false });
            deck.push({ uid: idx * 2 + 1, dollId: d.id, name: d.name, chibi, voiceUrl: vUrl, flipped: false, matched: false, peeking: false });
        });
        memState = {
            diffKey: memDiff,
            pairsTotal: spec.pairs,
            cols: spec.cols,
            label: spec.label,
            deck: shuffle(deck),
            openUids: [],
            moves: 0,
            matchedPairs: 0,
            locked: false,
            done: false,
        };
        renderMemoryGame();
    }

    function applyMemAudienceHelp() {
        if (cutInActive || arcadePaused || memHelpUsed || !memState || memState.done || memState.locked) return;
        memHelpUsed = true;
        const ms = memState;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        const gid = help.group.id;

        const byDoll = {};
        ms.deck.forEach((c) => {
            if (!c.matched && !c.flipped) {
                (byDoll[c.dollId] = byDoll[c.dollId] || []).push(c);
            }
        });
        const pairs = Object.values(byDoll).filter((arr) => arr.length === 2);
        if (!pairs.length) {
            help.effectNote = "Đã mở gần hết bàn!";
            showSkillCutIn(help, () => {
                if (!memState || memState !== ms) return;
                memLastHelp = help;
                if (activeMode === "memory" && modeScreen.memory === "play") renderMemoryGame();
            });
            return;
        }
        const pair1 = pickOne(pairs);
        const instantMatch = (gid === "assault" || gid === "blade");
        const toPeek = [...pair1];
        if (instantMatch) {
            help.effectNote = `Phá cặp & ghép thẳng 1 cặp (${pair1[0].name}) không tốn lượt!`;
        } else if (gid === "idol" && pairs.length >= 2) {
            const pair2 = pairs.find((p) => p !== pair1);
            if (pair2) toPeek.push(...pair2);
            help.effectNote = "Chiếu sáng 4 thẻ (2 cặp hoàn chỉnh) trong 2.3 giây!";
        } else if (gid === "cafe") {
            help.effectNote = `Giảm -2 lượt lật & hé lộ cặp (${pair1[0].name}) trong 2.3 giây!`;
        } else {
            help.effectNote = `Quét sáng vị trí cặp (${pair1[0].name}) trong 2.3 giây!`;
        }

        showSkillCutIn(help, () => {
            if (!memState || memState !== ms || ms.done) return;
            if (instantMatch) {
                pair1.forEach((c) => { c.flipped = true; c.matched = true; c.peeking = false; });
                ms.matchedPairs += 1;
                if (ms.matchedPairs >= ms.pairsTotal) {
                    ms.done = true;
                    ElmoAudienceEngine.setRefereeMood(memRef, "win");
                    saveMemoryBestRecord(ms);
                    if (ms.diffKey === "normal") recordAch("memory_win", { moves: ms.moves });
                    claimDailyReward(`Lật Thẻ Chibi ${ms.label}`);
                }
                memLastHelp = help;
                if (activeMode === "memory" && modeScreen.memory === "play") renderMemoryGame();
                return;
            }
            if (gid === "cafe") ms.moves = Math.max(0, ms.moves - 2);
            toPeek.forEach((c) => { c.peeking = true; });
            memLastHelp = help;
            if (activeMode === "memory" && modeScreen.memory === "play") renderMemoryGame();
            if (memPeekTimer) clearTimeout(memPeekTimer);
            memPeekTimer = setTimeout(() => {
                memPeekTimer = null;
                if (!memState) return;
                memState.deck.forEach((c) => { c.peeking = false; });
                if (activeMode === "memory" && modeScreen.memory === "play") renderMemoryGame();
            }, 2300);
        });
    }

    function renderMemoryGame() {
        if (modeScreen.memory === "menu") { renderModeMainMenu("memory"); return; }
        if (!memState) { initMemoryGame(); return; }
        const ms = memState;
        const bestTxt = dailyState.bestMem > 0 ? `${dailyState.bestMem} lượt` : "—";

        const ctrlHtml = `
            <div class="arc-ctrl-strip">
                <div class="arc-mode-seg">
                    <button type="button" class="arc-diff-btn ${memDiff === "easy" ? "active" : ""}" data-mdiff="easy">Dễ 3×4</button>
                    <button type="button" class="arc-diff-btn ${memDiff === "normal" ? "active" : ""}" data-mdiff="normal">Chuẩn 4×4</button>
                    <button type="button" class="arc-diff-btn ${memDiff === "master" ? "active" : ""}" data-mdiff="master">Master 6×4</button>
                </div>
                <div class="arc-ctrl-actions">
                    ${!ms.done ? `<button type="button" class="g-mini-btn" id="arcPauseToggleBtn">${arcadePaused ? "▶ Tiếp tục" : "⏸ Tạm dừng"}</button>` : ""}
                    <button type="button" class="g-mini-btn" id="arcBackMenuBtn">↺ Main Menu</button>
                    <button type="button" class="g-mini-btn" id="arcMemResetBtn" style="display:inline-flex; align-items:center; gap:5px;">${ico("hud_retry")} Trộn bàn mới</button>
                </div>
            </div>
        `;
        const boardHtml = `
            <div class="arc-stage-box">
                ${ms.done ? `
                    <div class="arc-reveal-card" style="justify-content:space-between;">
                        <div>
                            <div style="display:flex; align-items:center; gap:6px; font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:16px; font-weight:700; color:#fde047;">
                                ${ico("hud_trophy")} <span>HOÀN THÀNH ${esc(ms.label.toUpperCase())} TRONG ${ms.moves} LƯỢT!</span>
                            </div>
                            <div style="font-size:12px; color:#cbd5e1; margin-top:3px;">
                                ${ms.diffKey === "normal" && ms.moves < 14 ? "Siêu trí nhớ dưới 14 lượt — Đã kích hoạt Thành Tựu #213!" : "Mẹo: Ghép xong bản Chuẩn 4×4 dưới 14 lượt để mở khóa Thành Tựu #213!"}
                            </div>
                        </div>
                        <div style="display:flex; gap:7px; flex-wrap:wrap;">
                            <button type="button" class="g-btn accent" id="arcMemAgainBtn" style="display:inline-flex; align-items:center; gap:6px;">${ico("hud_retry")} Chơi bàn mới</button>
                            <button type="button" class="g-btn" id="arcMemMenuBtn">↺ Main Menu</button>
                        </div>
                    </div>
                ` : ""}
                <div class="arc-mem-grid ${ms.cols === 6 ? "cols-6" : ""}">
                    ${ms.deck.map((card) => `
                        <button type="button" class="arc-mem-card ${card.flipped ? "flipped" : ""} ${card.matched ? "matched" : ""} ${card.peeking ? "peeking" : ""}" data-mem-uid="${card.uid}" ${(card.flipped || card.matched || ms.locked) ? "disabled" : ""} aria-label="Thẻ Chibi">
                            <div class="arc-mem-inner">
                                <div class="arc-mem-face arc-mem-back">
                                    <img src="${ARC_ICONS.tab_command_hub}" alt="" decoding="async">
                                    <span>MBV ELMO</span>
                                </div>
                                <div class="arc-mem-face arc-mem-front">
                                    <img src="${esc(card.chibi)}" alt="${esc(card.name)}" decoding="async">
                                    <div class="arc-mem-lbl">${esc(card.name)}</div>
                                </div>
                            </div>
                        </button>
                    `).join("")}
                </div>
            </div>
        `;
        const stageHtml = ctrlHtml + `<div class="arc-stage-rel ${arcadePaused && !ms.done ? "is-paused" : ""}">${boardHtml}${!ms.done ? renderPauseOverlayHtml("LẬT THẺ CHIBI 3D") : ""}</div>`;

        const body = renderTwoColArcade({
            stageHtml,
            ref: memRef,
            helpLeft: memHelpUsed ? 0 : 1,
            helpTotal: 1,
            lastHelp: memLastHelp,
            canHelp: !ms.done && !ms.locked && !arcadePaused,
            kpiRows: [
                ["Chế độ", ms.label],
                ["Số lượt lật", `${ms.moves}`],
                ["Cặp đã ghép", `${ms.matchedPairs} / ${ms.pairsTotal}`],
                ["Kỷ lục 4×4", bestTxt],
            ],
            onCallHelp: applyMemAudienceHelp,
        });
        if (!body) return;
        bindInGamePauseMenuBtns("memory");

        body.querySelectorAll("[data-mdiff]").forEach((b) => {
            b.addEventListener("click", () => {
                memDiff = b.getAttribute("data-mdiff") || "normal";
                initMemoryGame();
            });
        });
        document.getElementById("arcMemResetBtn").addEventListener("click", initMemoryGame);
        const againBtn = document.getElementById("arcMemAgainBtn");
        if (againBtn) againBtn.addEventListener("click", initMemoryGame);
        const memMenuBtn = document.getElementById("arcMemMenuBtn");
        if (memMenuBtn) memMenuBtn.addEventListener("click", () => returnToMainMenu("memory"));

        body.querySelectorAll("[data-mem-uid]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (arcadePaused || cutInActive || ms.locked || ms.done) return;
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                const uid = Number(btn.getAttribute("data-mem-uid"));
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
                        c1.matched = true; c2.matched = true;
                        ms.openUids = [];
                        ms.matchedPairs += 1;
                        recordAch("arcade_total_correct", 1);
                        if (isSfxEnabled() && c1.voiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
                            window.__elmoPlayTdollVoice(c1.voiceUrl, null, null);
                        } else {
                            playMiniTone(true);
                        }
                        if (ms.matchedPairs >= ms.pairsTotal) {
                            ms.done = true;
                            ElmoAudienceEngine.setRefereeMood(memRef, "win");
                            saveMemoryBestRecord(ms);
                            if (ms.diffKey === "normal") recordAch("memory_win", { moves: ms.moves });
                            claimDailyReward(`Lật Thẻ Chibi ${ms.label} (${ms.moves} lượt)`);
                        } else if (ms.matchedPairs >= Math.ceil(ms.pairsTotal / 2)) {
                            ElmoAudienceEngine.setRefereeMood(memRef, "streak");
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
                            if (activeMode === "memory" && modeScreen.memory === "play") renderMemoryGame();
                        }, 680);
                    }
                } else {
                    renderMemoryGame();
                }
            });
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 5: ELMO 2048 V4.0 (3 ĐỘ KHÓ · CẢM ỨNG VUỐT SAFARI IOS + D-PAD)
    // =========================================================================
    function get2048TileMeta(val) {
        if (TILE_2048_META[val]) return TILE_2048_META[val];
        return {
            rank: `Thệ Ước ${val}`,
            label: "Siêu Thệ Ước",
            icon: "assets/arcade/items/item_oath_ring.webp",
            bg: "linear-gradient(145deg,#ca8a04,#7e22ce)",
            bd: "#fef08a",
            fg: "#fffbeb",
        };
    }

    function spawnTile2048(board, forcedVal = 0) {
        const empties = [];
        for (let r = 0; r < 4; r += 1) {
            for (let c = 0; c < 4; c += 1) {
                if (board[r][c] === 0) empties.push([r, c]);
            }
        }
        if (!empties.length) return false;
        const [rr, cc] = pickOne(empties);
        board[rr][cc] = forcedVal || (Math.random() < 0.88 ? 2 : 4);
        return true;
    }

    function has2048Moves(board) {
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

    function slideLineWithObstacles(line) {
        const out = line.slice();
        let gained = 0;
        let moved = false;
        let segStart = 0;
        const processSeg = (s, e) => {
            const vals = [];
            for (let i = s; i < e; i += 1) { if (line[i] > 0) vals.push(line[i]); }
            const merged = [];
            for (let i = 0; i < vals.length; i += 1) {
                if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
                    const nv = vals[i] * 2;
                    merged.push(nv);
                    gained += nv;
                    i += 1;
                } else {
                    merged.push(vals[i]);
                }
            }
            for (let i = s; i < e; i += 1) {
                const nv = merged[i - s] || 0;
                if (out[i] !== nv) moved = true;
                out[i] = nv;
            }
        };
        for (let i = 0; i <= line.length; i += 1) {
            if (i === line.length || line[i] === -1) {
                if (i > segStart) processSeg(segStart, i);
                segStart = i + 1;
            }
        }
        return { line: out, gained, moved };
    }

    function init2048Game() {
        arcadePaused = false;
        modeScreen["2048"] = "play";
        const tier = g2048Diff === "easy" ? "easy" : (g2048Diff === "hard" ? "hard" : "normal");
        g2048Ref = ElmoAudienceEngine.pickReferee(tier);
        g2048HelpUsed = false;
        g2048LastHelp = null;
        const board = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        if (g2048Diff === "hard") {
            const cratePos = pickOne([[1, 1], [1, 2], [2, 1], [2, 2]]);
            board[cratePos[0]][cratePos[1]] = -1;
        }
        if (g2048Diff === "easy") {
            spawnTile2048(board, 16);
            spawnTile2048(board, 16);
        } else {
            spawnTile2048(board);
            spawnTile2048(board);
        }
        let initMax = 2;
        for (let r = 0; r < 4; r += 1) {
            for (let c = 0; c < 4; c += 1) if (board[r][c] > initMax) initMax = board[r][c];
        }
        g2048 = {
            diffKey: g2048Diff,
            board,
            score: 0,
            maxTile: initMax,
            crateUnlocked: g2048Diff !== "hard",
            rewarded512: false,
            won2048: false,
            over: false,
        };
        render2048Game();
    }

    function sync2048Milestones() {
        if (!g2048) return;
        let mx = 0, hasCrate = false, cratePos = null;
        for (let r = 0; r < 4; r += 1) {
            for (let c = 0; c < 4; c += 1) {
                const v = g2048.board[r][c];
                if (v > mx) mx = v;
                if (v === -1) { hasCrate = true; cratePos = [r, c]; }
            }
        }
        g2048.maxTile = mx;
        if (hasCrate && mx >= 256 && cratePos) {
            g2048.board[cratePos[0]][cratePos[1]] = 32;
            g2048.crateUnlocked = true;
            notify("Ghép đạt 256 (V6) — Hòm Đạn Khóa đã mở thành ô thưởng 32 (5★)!");
            ElmoAudienceEngine.setRefereeMood(g2048Ref, "streak");
            playMiniTone(true);
        }
        if (g2048.score > dailyState.best2048 || mx > dailyState.best2048Tile) {
            dailyState.best2048 = Math.max(dailyState.best2048, g2048.score);
            dailyState.best2048Tile = Math.max(dailyState.best2048Tile, mx);
            saveDailyState(dailyState);
        }
        if (mx >= 512 && !g2048.rewarded512) {
            g2048.rewarded512 = true;
            recordAch("arcade_2048_tile", mx);
            recordAch("arcade_total_correct", 1);
            ElmoAudienceEngine.setRefereeMood(g2048Ref, "win");
            claimDailyReward(`Elmo 2048 đạt mốc ${mx}`);
        }
        if (mx >= 2048 && !g2048.won2048) {
            g2048.won2048 = true;
            recordAch("arcade_2048_tile", 2048);
            notify("KỲ TÍCH ELMO 2048! Đã hợp thành Nhẫn Thệ Ước 2048!");
        }
        if (!has2048Moves(g2048.board)) {
            g2048.over = true;
            ElmoAudienceEngine.setRefereeMood(g2048Ref, mx >= 512 ? "win" : "lose");
        }
    }

    function move2048(dir) {
        if (arcadePaused || cutInActive || !g2048 || g2048.over) return;
        const b = g2048.board;
        let anyMoved = false, totalGained = 0;
        for (let i = 0; i < 4; i += 1) {
            const line = [];
            for (let j = 0; j < 4; j += 1) {
                if (dir === "left") line.push(b[i][j]);
                else if (dir === "right") line.push(b[i][3 - j]);
                else if (dir === "up") line.push(b[j][i]);
                else if (dir === "down") line.push(b[3 - j][i]);
            }
            const res = slideLineWithObstacles(line);
            if (res.moved) anyMoved = true;
            totalGained += res.gained;
            for (let j = 0; j < 4; j += 1) {
                if (dir === "left") b[i][j] = res.line[j];
                else if (dir === "right") b[i][3 - j] = res.line[j];
                else if (dir === "up") b[j][i] = res.line[j];
                else if (dir === "down") b[3 - j][i] = res.line[j];
            }
        }
        if (!anyMoved) return;
        g2048.score += totalGained;
        spawnTile2048(b);
        recordAch("arcade_play", "elmo_2048");
        if (totalGained >= 64) playMiniTone(true);
        sync2048Milestones();
        render2048Game();
    }

    function apply2048AudienceHelp() {
        if (cutInActive || arcadePaused || g2048HelpUsed || !g2048 || g2048.over) return;
        g2048HelpUsed = true;
        const st = g2048;
        const b = st.board;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        const gid = help.group.id;

        const cells = [];
        let crateCell = null;
        for (let r = 0; r < 4; r += 1) {
            for (let c = 0; c < 4; c += 1) {
                if (b[r][c] === -1) crateCell = [r, c];
                else if (b[r][c] > 0) cells.push({ r, c, v: b[r][c] });
            }
        }
        cells.sort((x, y) => x.v - y.v);

        let note = "";
        let applyFn = null;
        if ((gid === "assault" || gid === "comedy") && crateCell) {
            note = "ĐẬP VỠ Hòm Đạn Khóa thành ô thưởng 32 (5★)!";
            applyFn = () => {
                b[crateCell[0]][crateCell[1]] = 32;
                st.crateUnlocked = true;
            };
        } else if (gid === "sniper" || gid === "idol") {
            const mid = cells.filter((x) => x.v <= 256).pop() || cells[cells.length - 1];
            if (mid) {
                note = `Nâng cấp trực tiếp ô ${mid.v} ➔ ${mid.v * 2}!`;
                applyFn = () => {
                    b[mid.r][mid.c] = mid.v * 2;
                    st.score += mid.v * 2;
                };
            }
        } else if (gid === "eccentric") {
            const byV = {};
            cells.forEach((x) => { (byV[x.v] = byV[x.v] || []).push(x); });
            const pairVals = Object.keys(byV).map(Number).filter((v) => byV[v].length >= 2).sort((a, z) => z - a);
            if (pairVals.length) {
                const pv = pairVals[0];
                const [c1, c2] = byV[pv];
                note = `Hợp nhất từ xa 2 ô ${pv} ➔ ${pv * 2}!`;
                applyFn = () => {
                    b[c1.r][c1.c] = pv * 2;
                    b[c2.r][c2.c] = 0;
                    st.score += pv * 2;
                };
            } else if (cells.length) {
                const t = cells[cells.length - 1];
                note = `Thăng cấp tức thì ô ${t.v} ➔ ${t.v * 2}!`;
                applyFn = () => { b[t.r][t.c] = t.v * 2; };
            }
        } else if (gid === "cafe" || gid === "comedy") {
            let matchPair = null;
            for (let i = 0; i < cells.length && !matchPair; i += 1) {
                const cur = cells[i];
                const nbs = [[cur.r - 1, cur.c], [cur.r + 1, cur.c], [cur.r, cur.c - 1], [cur.r, cur.c + 1]]
                    .filter(([rr, cc]) => rr >= 0 && rr < 4 && cc >= 0 && cc < 4 && b[rr][cc] > cur.v && b[rr][cc] <= 128);
                if (nbs.length) matchPair = { cur, targetVal: b[nbs[0][0]][nbs[0][1]] };
            }
            if (matchPair) {
                note = `Chuyển hóa ô ${matchPair.cur.v} ➔ ${matchPair.targetVal} để sẵn sàng ghép combo!`;
                applyFn = () => { b[matchPair.cur.r][matchPair.cur.c] = matchPair.targetVal; };
            } else if (cells.length) {
                const rm = cells[0];
                note = `Dọn sạch ô nhỏ nhất (${rm.v}) giải phóng chỗ trống!`;
                applyFn = () => { b[rm.r][rm.c] = 0; };
            }
        } else {
            const nDel = gid === "assault" ? Math.min(3, Math.max(1, cells.length - 2)) : Math.min(2, Math.max(1, cells.length - 2));
            const dropped = cells.slice(0, nDel);
            note = `Dọn sạch ${dropped.length} ô nhỏ nhất (${dropped.map((x) => x.v).join(", ")})!`;
            applyFn = () => { dropped.forEach((x) => { b[x.r][x.c] = 0; }); };
        }
        help.effectNote = note || "Tiếp sức dọn lưới thành công!";

        showSkillCutIn(help, () => {
            if (!g2048 || g2048 !== st || st.over) return;
            if (typeof applyFn === "function") applyFn();
            g2048LastHelp = help;
            sync2048Milestones();
            if (activeMode === "2048" && modeScreen["2048"] === "play") render2048Game();
        });
    }

    function render2048Game() {
        if (modeScreen["2048"] === "menu") { renderModeMainMenu("2048"); return; }
        if (!g2048) { init2048Game(); return; }
        const st = g2048;

        const ctrlHtml = `
            <div class="arc-ctrl-strip">
                <div class="arc-mode-seg">
                    <button type="button" class="arc-diff-btn ${g2048Diff === "easy" ? "active" : ""}" data-2048diff="easy">Dễ (2×16)</button>
                    <button type="button" class="arc-diff-btn ${g2048Diff === "normal" ? "active" : ""}" data-2048diff="normal">Chuẩn</button>
                    <button type="button" class="arc-diff-btn ${g2048Diff === "hard" ? "active" : ""}" data-2048diff="hard">Khó (Hòm Đạn)</button>
                </div>
                <div class="arc-ctrl-actions">
                    ${!st.over ? `<button type="button" class="g-mini-btn" id="arcPauseToggleBtn">${arcadePaused ? "▶ Tiếp tục" : "⏸ Tạm dừng"}</button>` : ""}
                    <button type="button" class="g-mini-btn" id="arcBackMenuBtn">↺ Main Menu</button>
                    <button type="button" class="g-mini-btn" id="arc2048ResetBtn" style="display:inline-flex; align-items:center; gap:5px;">${ico("hud_retry")} Ván mới</button>
                </div>
            </div>
        `;
        const boardHtml = `
            <div class="arc-stage-box">
                <div class="arc-2048-wrap">
                    <div class="arc-2048-scores">
                        <div class="arc-2048-kpi"><span>ĐIỂM HIỆN TẠI</span><strong>${st.score.toLocaleString("vi-VN")}</strong></div>
                        <div class="arc-2048-kpi"><span>MỐC CAO NHẤT</span><strong style="color:#6ee7b7;">${st.maxTile}</strong></div>
                        <div class="arc-2048-kpi"><span>KỶ LỤC ĐIỂM</span><strong style="color:#7dd3fc;">${dailyState.best2048.toLocaleString("vi-VN")}</strong></div>
                    </div>
                    ${st.over ? `
                        <div class="arc-reveal-card ${st.maxTile >= 512 ? "" : "wrong"}" style="width:min(440px,100%); justify-content:space-between;">
                            <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15px; font-weight:700; color:${st.maxTile >= 512 ? "#fde047" : "#fda4af"};">
                                ${st.maxTile >= 512 ? `HẾT NƯỚC — ĐẠT MỐC ${st.maxTile} (${st.score} ĐIỂM)!` : `HẾT NƯỚC ĐI — MỐC CAO NHẤT: ${st.maxTile}`}
                            </div>
                            <div style="display:flex; gap:7px; flex-wrap:wrap;">
                                <button type="button" class="g-btn accent" id="arc2048OverAgainBtn">${ico("hud_retry")} Chơi lại</button>
                                <button type="button" class="g-btn" id="arc2048MenuBtn">↺ Main Menu</button>
                            </div>
                        </div>
                    ` : ""}
                    <div class="arc-2048-board" id="arc2048Board" aria-label="Bàn cờ Elmo 2048">
                        ${st.board.map((row) => row.map((v) => {
                            if (v === 0) return `<div class="arc-2048-cell"></div>`;
                            if (v === -1) {
                                return `
                                    <div class="arc-2048-cell">
                                        <div class="arc-2048-tile crate" title="Hòm Đạn Khóa — tự mở khi ghép đạt 256 hoặc gọi chi viện phá vỡ!">
                                            <img src="assets/arcade/icon_crate_lock.webp" alt="Hòm Đạn Khóa" decoding="async">
                                            <span class="arc-2048-rank" style="color:#fecaca;">Hòm 256</span>
                                        </div>
                                    </div>
                                `;
                            }
                            const m = get2048TileMeta(v);
                            const cleanRank = String(m.rank || "").replace(/💍\s*/g, "");
                            return `
                                <div class="arc-2048-cell">
                                    <div class="arc-2048-tile" style="background:${m.bg}; border-color:${m.bd}; color:${m.fg};">
                                        <img src="${esc(m.icon)}" alt="${esc(m.label)}" decoding="async">
                                        <span class="arc-2048-num">${v}</span>
                                        <span class="arc-2048-rank">${esc(cleanRank)}</span>
                                    </div>
                                </div>
                            `;
                        }).join("")).join("")}
                    </div>
                    <div class="arc-2048-dpad" aria-label="Phím điều hướng Elmo 2048">
                        <span></span>
                        <button type="button" class="arc-2048-dir-btn" data-2048dir="up" aria-label="Lên">▲</button>
                        <span></span>
                        <button type="button" class="arc-2048-dir-btn" data-2048dir="left" aria-label="Trái">◀</button>
                        <button type="button" class="arc-2048-dir-btn" data-2048dir="down" aria-label="Xuống">▼</button>
                        <button type="button" class="arc-2048-dir-btn" data-2048dir="right" aria-label="Phải">▶</button>
                    </div>
                    <div style="font-family:var(--font-mono); font-size:11px; color:#94a3b8; text-align:center;">
                        PC: Phím mũi tên / WASD · Mobile: Vuốt 4 hướng trên bàn cờ hoặc bấm D-Pad · Đạt mốc 512 nhận thưởng ngày!
                    </div>
                </div>
            </div>
        `;
        const stageHtml = ctrlHtml + `<div class="arc-stage-rel ${arcadePaused && !st.over ? "is-paused" : ""}">${boardHtml}${!st.over ? renderPauseOverlayHtml("ELMO 2048") : ""}</div>`;

        const body = renderTwoColArcade({
            stageHtml,
            ref: g2048Ref,
            helpLeft: g2048HelpUsed ? 0 : 1,
            helpTotal: 1,
            lastHelp: g2048LastHelp,
            canHelp: !st.over && !arcadePaused,
            kpiRows: [
                ["Mục tiêu thưởng ngày", "Mốc 512 (x5)"],
                ["Mốc cao nhất ván", `${st.maxTile}`],
                ["Kỷ lục mốc", `${dailyState.best2048Tile || st.maxTile}`],
            ],
            onCallHelp: apply2048AudienceHelp,
        });
        if (!body) return;
        bindInGamePauseMenuBtns("2048");

        body.querySelectorAll("[data-2048diff]").forEach((b) => {
            b.addEventListener("click", () => {
                g2048Diff = b.getAttribute("data-2048diff") || "normal";
                init2048Game();
            });
        });
        document.getElementById("arc2048ResetBtn").addEventListener("click", init2048Game);
        const overBtn = document.getElementById("arc2048OverAgainBtn");
        if (overBtn) overBtn.addEventListener("click", init2048Game);
        const m2048Btn = document.getElementById("arc2048MenuBtn");
        if (m2048Btn) m2048Btn.addEventListener("click", () => returnToMainMenu("2048"));
        body.querySelectorAll("[data-2048dir]").forEach((b) => {
            b.addEventListener("click", () => move2048(b.getAttribute("data-2048dir")));
        });

        const boardEl = document.getElementById("arc2048Board");
        if (boardEl) {
            let sx = 0, sy = 0, tracking = false;
            boardEl.addEventListener("touchstart", (e) => {
                if (!e.touches || !e.touches.length) return;
                sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
            }, { passive: true });
            boardEl.addEventListener("touchmove", (e) => {
                if (tracking) e.preventDefault();
            }, { passive: false });
            boardEl.addEventListener("touchend", (e) => {
                if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
                tracking = false;
                const dx = e.changedTouches[0].clientX - sx;
                const dy = e.changedTouches[0].clientY - sy;
                if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
                if (Math.abs(dx) > Math.abs(dy)) move2048(dx > 0 ? "right" : "left");
                else move2048(dy > 0 ? "down" : "up");
            }, { passive: true });
        }
    }

    // =========================================================================
    // CHẾ ĐỘ 6: CAFÉ ZUCCHERO RUSH V4.0 (3 ĐỘ KHÓ · 4 VIP LORE EGGS · 8 NHÓM KHÁN GIẢ)
    // =========================================================================
    const CAFE_MENU = [
        { id: "coffee",  label: "Cà Phê Đen", icon: "assets/arcade/items/item_coffee.webp" },
        { id: "tea",     label: "Trà Đen",    icon: "assets/arcade/items/item_tea.webp" },
        { id: "cake",    label: "Bánh Ngọt",  icon: "assets/arcade/items/item_cake.webp" },
        { id: "dessert", label: "Kem Sundae", icon: "assets/arcade/items/item_dessert.webp" },
        { id: "gift",    label: "Hộp Quà",    icon: "assets/arcade/items/item_gift_box.webp" },
    ];
    const CAFE_MENU_MAP = {};
    CAFE_MENU.forEach((m) => { CAFE_MENU_MAP[m.id] = m; });

    const CAFE_DIFFS = {
        easy:   { label: "Dễ (6 đơn · 60s)",    goal: 6,  timeSec: 60, minLen: 2, maxLen: 2, drainPerSec: 2.7, tier: "easy" },
        normal: { label: "Chuẩn (10 đơn · 65s)", goal: 10, timeSec: 65, minLen: 2, maxLen: 3, drainPerSec: 3.7, tier: "normal" },
        hard:   { label: "Khó (14 đơn · 70s)",   goal: 14, timeSec: 70, minLen: 2, maxLen: 3, drainPerSec: 5.2, tier: "hard" },
    };

    const CAFE_VIP_EGGS = [
        {
            id: "speaker:persica",
            name: "Persica (VIP)",
            badge: "Combo 3 Cà Phê Đen",
            order: ["coffee", "coffee", "coffee"],
            say: "3 ly Cà Phê Đen đặc gấp nha Chỉ huy! Pha lẹ chị thưởng thêm +5s & +150đ liền!",
            bonusTime: 5,
            bonusScore: 150,
            fastMsg: "Persica tỉnh ngủ tức thì! Thưởng tốc độ: +5s & +150 điểm!",
        },
        {
            id: "gfl2_makiatto",
            name: "Makiatto (VIP)",
            badge: "Đơn Bánh Tsundere",
            order: ["coffee", "cake"],
            say: "Đ-đừng hiểu lầm! Tôi chỉ ghé mua cà phê với bánh ngọt thử vị thôi, đồ ngốc!",
            bonusTime: 2,
            bonusScore: 100,
            fastMsg: "Makiatto đỏ mặt cầm bánh đi: \"C-cũng tạm được...\" (+100đ, +2s)!",
        },
        {
            id: "gfl2_sabrina",
            name: "Sabrina (VIP)",
            badge: "Tiệc Ngọt Đặc Biệt",
            order: ["cake", "dessert", "gift"],
            say: "Bánh ngọt, kem Sundae và hộp quà tráng miệng~ Ước gì ngày nào cũng ở Café Zucchero!",
            bonusTime: 3,
            bonusScore: 120,
            fastMsg: "Sabrina mắt sáng rực khen ngon không ngớt! (+120đ, +3s)!",
        },
        {
            id: "gfl2_papasha",
            name: "Papasha (VIP)",
            badge: "Nói Không Với Đồ Mạnh",
            order: ["dessert", "cake"],
            say: "Đừng pha đồ uống mạnh cho em nha, em chỉ ăn kem lạnh với bánh ngọt thôi~!",
            bonusTime: 2,
            bonusScore: 100,
            fastMsg: "Papasha mừng rỡ ôm ly kem Sundae! (+100đ, +2s)!",
        },
    ];

    const CAFE_STAFF_LINES = [
        "Springfield: \"Giữ nhịp pha chế thật êm ái nhé Chỉ huy, trà bánh mới ra lò thơm lắm~\"",
        "Centaureissi: \"Chú ý đúng thứ tự 1 → 2 → 3 trên đơn khách gọi, tôi đã xếp sẵn nguyên liệu rồi.\"",
        "Cecilia: \"Khách VIP có thưởng thêm thời gian đó Chỉ huy ơi! Chạm chọn bàn để ưu tiên khách sắp hết kiên nhẫn nhé!\"",
    ];

    const CAFE_REGULAR_QUOTES = [
        "Cho em đơn này đúng thứ tự nha Chỉ huy~",
        "Quán Café Zucchero hôm nay thơm nức mũi luôn!",
        "Đang nghỉ giữa ca tuần tra, làm giúp tôi phần này nhé!",
        "Nghe đồn Chỉ huy trực quầy pha chế siêu chuẩn!",
        "Pha nhanh giúp em chút nha, sắp tới giờ tập kết rồi!",
    ];

    function makeCafeGuest(cfg, existingIds, forceEgg) {
        const usedSet = new Set(existingIds || []);
        const availEggs = CAFE_VIP_EGGS.filter((e) => !usedSet.has(e.id));
        if (availEggs.length && (forceEgg || Math.random() < 0.30)) {
            const egg = pickOne(availEggs);
            const vis = resolveCharacterMeta({ id: egg.id, name: egg.name });
            const ord = (cfg.maxLen === 2 && egg.id !== "speaker:persica") ? egg.order.slice(0, 2) : egg.order.slice();
            return {
                uid: Math.random().toString(36).slice(2, 9),
                id: egg.id, name: egg.name, chibi: vis.chibi, say: egg.say,
                badge: egg.badge, isVip: true, egg, order: ord, patience: 100,
            };
        }
        const excludeStaff = new Set(["gfl2_springfield", "gfl2_centaureissi", "gfl2_cecilia"]);
        const cands = MEMORY_CHIBI_DOLLS.filter((d) => !usedSet.has(d.id) && !excludeStaff.has(d.id));
        const doll = pickOne(cands.length ? cands : MEMORY_CHIBI_DOLLS);
        const len = cfg.minLen === cfg.maxLen ? cfg.minLen : (Math.random() < 0.45 ? cfg.minLen : cfg.maxLen);
        const order = [];
        for (let i = 0; i < len; i += 1) order.push(pickOne(CAFE_MENU).id);
        return {
            uid: Math.random().toString(36).slice(2, 9),
            id: doll ? doll.id : "gfl2_groza",
            name: doll ? doll.name : "Groza",
            chibi: doll ? pickLocalChibi(doll, true) : "assets/chibis/gfl2_groza.webp",
            say: pickOne(CAFE_REGULAR_QUOTES),
            badge: "", isVip: false, egg: null, order, patience: 100,
        };
    }

    function stopCafeTimers() {
        if (cafeTimer) { clearInterval(cafeTimer); cafeTimer = null; }
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
    }

    function startCafeLoop() {
        stopCafeTimers();
        if (modeScreen.cafe !== "play" || !cafeState || cafeState.status !== "playing") return;
        const cfg = CAFE_DIFFS[cafeState.diffKey] || CAFE_DIFFS.normal;
        cafeTimer = setInterval(() => {
            if (!arcadeActive || activeMode !== "cafe" || modeScreen.cafe !== "play" || !cafeState || cafeState.status !== "playing") {
                stopCafeTimers();
                return;
            }
            if (arcadePaused || cutInActive) return;
            const cs = cafeState;
            cs.timeLeft = Math.max(0, Math.round((cs.timeLeft - 0.1) * 10) / 10);
            if (cs.freezeLeft > 0) cs.freezeLeft = Math.max(0, Math.round((cs.freezeLeft - 0.1) * 10) / 10);
            const clk = document.getElementById("cafeClockTxt");
            if (clk) clk.textContent = `${cs.timeLeft.toFixed(1)}s`;
            const fz = document.getElementById("cafeFreezeBadge");
            if (fz) {
                if (cs.freezeLeft > 0) {
                    fz.style.display = "inline-flex";
                    fz.textContent = `Đóng băng ${cs.freezeLeft.toFixed(1)}s`;
                } else {
                    fz.style.display = "none";
                }
            }

            let seatChanged = false;
            if (cs.freezeLeft <= 0) {
                cs.seats.forEach((seat, idx) => {
                    if (!seat) return;
                    const mult = seat.isVip ? 0.92 : 1.0;
                    seat.patience = Math.max(0, seat.patience - cfg.drainPerSec * mult * 0.1);
                    const fill = document.getElementById(`cafePatFill_${idx}`);
                    if (fill) {
                        fill.style.width = `${Math.round(seat.patience)}%`;
                        fill.classList.remove("frozen", "warn", "low");
                        if (seat.patience <= 28) fill.classList.add("low");
                        else if (seat.patience <= 58) fill.classList.add("warn");
                    }
                    if (seat.patience <= 0) {
                        cs.missed += 1;
                        cs.combo = 0;
                        cs.flashMsg = `${seat.name} chờ lâu quá đã rời quán! (-1 chuỗi)`;
                        cs.flashErr = true;
                        playMiniTone(false);
                        const others = cs.seats.filter((x, i) => i !== idx && x).map((x) => x.id);
                        cs.seats[idx] = makeCafeGuest(cfg, others, false);
                        if (cs.activeSeat === idx) cs.tray = [];
                        seatChanged = true;
                    }
                });
            } else {
                cs.seats.forEach((seat, idx) => {
                    const fill = document.getElementById(`cafePatFill_${idx}`);
                    if (fill) { fill.classList.remove("warn", "low"); fill.classList.add("frozen"); }
                });
            }

            if (cs.timeLeft <= 0) { finishCafeGame(false); return; }
            if (seatChanged) renderCafeGame();
        }, 100);
    }

    function finishCafeGame(won) {
        if (!cafeState || cafeState.status !== "playing") return;
        stopCafeTimers();
        cafeState.status = won ? "won" : "lost";
        recordAch("arcade_play", "cafe_zucchero");
        let dirty = false;
        if (cafeState.score > (dailyState.bestCafe || 0)) {
            dailyState.bestCafe = cafeState.score;
            dirty = true;
        }
        if (cafeState.served > (dailyState.bestCafeServed || 0)) {
            dailyState.bestCafeServed = cafeState.served;
            dirty = true;
        }
        if (dirty) saveDailyState(dailyState);
        if (won) {
            playMiniTone(true);
            ElmoAudienceEngine.setRefereeMood(cafeRef, "win");
            recordAch("arcade_total_correct", Math.max(1, cafeState.served));
            claimDailyReward(`Café Zucchero Rush ${CAFE_DIFFS[cafeState.diffKey].label} (${cafeState.score}đ)`);
        } else {
            playMiniTone(false);
            ElmoAudienceEngine.setRefereeMood(cafeRef, "lose");
        }
        renderCafeGame();
    }

    function initCafeGame() {
        stopCafeTimers();
        arcadePaused = false;
        modeScreen.cafe = "play";
        const cfg = CAFE_DIFFS[cafeDiff] || CAFE_DIFFS.normal;
        cafeRef = ElmoAudienceEngine.pickReferee(cfg.tier);
        cafeHelpUsed = false;
        cafeLastHelp = null;
        const seats = [];
        for (let i = 0; i < 3; i += 1) seats.push(makeCafeGuest(cfg, seats.map((s) => s.id), i === 0));
        cafeState = {
            diffKey: cafeDiff,
            goal: cfg.goal,
            timeLeft: cfg.timeSec,
            served: 0,
            missed: 0,
            score: 0,
            combo: 0,
            activeSeat: 0,
            tray: [],
            freezeLeft: 0,
            nextDouble: false,
            staffNote: pickOne(CAFE_STAFF_LINES),
            flashMsg: "Chạm chọn món theo đúng thứ tự 1 → 2 → 3 để tự động giao cho vị khách đang chọn!",
            flashErr: false,
            status: "playing",
            seats,
        };
        renderCafeGame();
        startCafeLoop();
    }

    function serveCafeSeat(seatIdx, viaHelpLabel = "") {
        if (!cafeState || cafeState.status !== "playing") return false;
        const cs = cafeState;
        const seat = cs.seats[seatIdx];
        if (!seat) return false;
        const cfg = CAFE_DIFFS[cs.diffKey] || CAFE_DIFFS.normal;

        cs.served += 1;
        cs.combo += 1;
        let pts = 100 + Math.round(seat.patience * 0.5) + Math.min(80, (cs.combo - 1) * 15);
        let msg = viaHelpLabel
            ? `[${viaHelpLabel}] Giao thần tốc đơn cho ${seat.name}!`
            : `Phục vụ chuẩn xác cho ${seat.name}!`;
        if (seat.isVip && seat.egg) {
            const fastBonus = seat.patience >= 45 || Boolean(viaHelpLabel);
            pts += seat.egg.bonusScore;
            if (fastBonus && seat.egg.bonusTime) cs.timeLeft = Math.round((cs.timeLeft + seat.egg.bonusTime) * 10) / 10;
            if (!viaHelpLabel) msg = seat.egg.fastMsg;
        }
        if (cs.nextDouble) {
            pts *= 2;
            cs.nextDouble = false;
            msg += " (×2 Điểm!)";
        }
        cs.score += pts;
        cs.flashMsg = `${msg} (+${pts}đ · Combo ×${cs.combo})`;
        cs.flashErr = false;
        cs.tray = [];
        cs.staffNote = pickOne(CAFE_STAFF_LINES);
        playMiniTone(true);

        if (cs.served >= cs.goal) { finishCafeGame(true); return true; }
        if (cs.served >= Math.ceil(cs.goal / 2)) ElmoAudienceEngine.setRefereeMood(cafeRef, "streak");
        const others = cs.seats.filter((x, i) => i !== seatIdx && x).map((x) => x.id);
        cs.seats[seatIdx] = makeCafeGuest(cfg, others, false);
        let lowestIdx = 0, lowestPat = 999;
        cs.seats.forEach((s, idx) => { if (s && s.patience < lowestPat) { lowestPat = s.patience; lowestIdx = idx; } });
        cs.activeSeat = lowestIdx;
        return true;
    }

    function arraysEqual(a, b) {
        if (!a || !b || a.length !== b.length) return false;
        for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
        return true;
    }
    function isPrefixOf(prefix, full) {
        if (!prefix || !full || prefix.length > full.length) return false;
        for (let i = 0; i < prefix.length; i += 1) if (prefix[i] !== full[i]) return false;
        return true;
    }

    function pickCafeIngredient(itemId) {
        if (arcadePaused || cutInActive || !cafeState || cafeState.status !== "playing") return;
        const cs = cafeState;
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
        if (cs.tray.length >= 3) cs.tray = [];
        cs.tray.push(itemId);

        const actSeat = cs.seats[cs.activeSeat];
        if (actSeat && arraysEqual(cs.tray, actSeat.order)) {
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
        const validForActive = actSeat && isPrefixOf(cs.tray, actSeat.order);
        const validForAnyIdx = cs.seats.findIndex((s) => s && isPrefixOf(cs.tray, s.order));
        if (validForActive) {
            cs.flashMsg = `Đã đặt ${CAFE_MENU_MAP[itemId].label} lên khay (${cs.tray.length}/${actSeat.order.length})...`;
            cs.flashErr = false;
            renderCafeGame();
            return;
        }
        if (validForAnyIdx >= 0) {
            cs.activeSeat = validForAnyIdx;
            cs.flashMsg = `Khớp đơn của ${cs.seats[validForAnyIdx].name} (${cs.tray.length}/${cs.seats[validForAnyIdx].order.length})...`;
            cs.flashErr = false;
            renderCafeGame();
            return;
        }
        cs.combo = 0;
        cs.flashMsg = "Sai thứ tự món rồi! Đang tự dọn khay để pha lại...";
        cs.flashErr = true;
        playMiniTone(false);
        renderCafeGame();
        cafeClearTrayTimer = setTimeout(() => {
            cafeClearTrayTimer = null;
            if (cafeState && cafeState.status === "playing") {
                cafeState.tray = [];
                renderCafeGame();
            }
        }, 380);
    }

    function applyCafeAudienceHelp() {
        if (cutInActive || arcadePaused || cafeHelpUsed || !cafeState || cafeState.status !== "playing") return;
        cafeHelpUsed = true;
        const cs = cafeState;
        const help = ElmoAudienceEngine.summonAudience("", null, true);
        const gid = help.group.id;

        let note = "";
        let urgentIdx = 0;
        if (gid === "cafe") {
            note = "Hồi đầy 100% thanh kiên nhẫn toàn quán + cộng thêm +5 giây";
        } else if (gid === "hacker" || gid === "sniper") {
            let minPat = 999;
            cs.seats.forEach((s, idx) => { if (s && s.patience < minPat) { minPat = s.patience; urgentIdx = idx; } });
            const guestName = cs.seats[urgentIdx] ? cs.seats[urgentIdx].name : "khách";
            note = `Hoàn thành & giao ngay đơn của khách gấp nhất (${guestName})`;
        } else if (gid === "assault" || gid === "blade") {
            note = "Tốc hành giao liền 2 đơn cùng lúc!";
        } else if (gid === "idol" || gid === "eccentric") {
            note = "Đóng băng toàn bộ thanh kiên nhẫn trong 8 giây + ×2 điểm đơn kế tiếp";
        } else {
            note = "Mang bánh ngọt đi nịnh khách cộng ngay +10 giây (+25% kiên nhẫn)";
        }
        help.effectNote = note;

        showSkillCutIn(help, () => {
            if (!cafeState || cafeState !== cs || cs.status !== "playing") return;
            cafeLastHelp = help;
            if (gid === "cafe") {
                cs.seats.forEach((s) => { if (s) s.patience = 100; });
                cs.timeLeft = Math.round((cs.timeLeft + 5) * 10) / 10;
                cs.flashMsg = `[${help.name}] Hồi 100% kiên nhẫn toàn quán & +5 giây!`;
                cs.flashErr = false;
            } else if (gid === "hacker" || gid === "sniper") {
                serveCafeSeat(urgentIdx, help.name);
            } else if (gid === "assault" || gid === "blade") {
                const orderedIdxs = cs.seats.map((s, idx) => ({ idx, pat: s ? s.patience : 999 })).sort((a, b) => a.pat - b.pat).slice(0, 2).map((x) => x.idx);
                let doneCount = 0;
                orderedIdxs.forEach((idx) => { if (cs.status === "playing" && serveCafeSeat(idx, help.name)) doneCount += 1; });
                help.effectNote = `Tốc hành giao liền ${doneCount} đơn cùng lúc!`;
            } else if (gid === "idol" || gid === "eccentric") {
                cs.freezeLeft = Math.max(cs.freezeLeft, 8);
                cs.nextDouble = true;
                cs.flashMsg = `[${help.name}] Đóng băng kiên nhẫn toàn quán 8 giây + ×2 điểm đơn tới!`;
                cs.flashErr = false;
            } else {
                cs.timeLeft = Math.round((cs.timeLeft + 10) * 10) / 10;
                cs.seats.forEach((s) => { if (s) s.patience = Math.min(100, s.patience + 25); });
                cs.flashMsg = `[${help.name}] Mang bánh ngọt ra nịnh cả quán — cộng ngay +10 giây!`;
                cs.flashErr = false;
            }
            if (activeMode === "cafe" && modeScreen.cafe === "play") renderCafeGame();
        });
    }

    function renderCafeGame() {
        if (modeScreen.cafe === "menu") { renderModeMainMenu("cafe"); return; }
        if (!cafeState) { initCafeGame(); return; }
        const cs = cafeState;
        if (cs.status === "playing" && !cafeTimer && arcadeActive && modeScreen.cafe === "play") startCafeLoop();
        const staffTrio = [
            resolveCharacterMeta({ id: "gfl2_springfield", name: "Springfield" }),
            resolveCharacterMeta({ id: "gfl2_centaureissi", name: "Centaureissi" }),
            resolveCharacterMeta({ id: "gfl2_cecilia", name: "Cecilia" }),
        ];

        const ctrlHtml = `
            <div class="arc-ctrl-strip">
                <div class="arc-mode-seg">
                    <button type="button" class="arc-diff-btn ${cafeDiff === "easy" ? "active" : ""}" data-cdiff="easy">Dễ (6 đơn)</button>
                    <button type="button" class="arc-diff-btn ${cafeDiff === "normal" ? "active" : ""}" data-cdiff="normal">Chuẩn (10 đơn)</button>
                    <button type="button" class="arc-diff-btn ${cafeDiff === "hard" ? "active" : ""}" data-cdiff="hard">Khó (14 đơn)</button>
                </div>
                <div class="arc-ctrl-actions">
                    ${cs.status === "playing" ? `<button type="button" class="g-mini-btn" id="arcPauseToggleBtn">${arcadePaused ? "▶ Tiếp tục" : "⏸ Tạm dừng"}</button>` : ""}
                    <button type="button" class="g-mini-btn" id="arcBackMenuBtn">↺ Main Menu</button>
                    <button type="button" class="g-mini-btn" id="arcCafeResetBtn" style="display:inline-flex; align-items:center; gap:5px;">${ico("hud_retry")} Ca mới</button>
                </div>
            </div>
        `;
        const cafeBoardHtml = `
            <div class="arc-cafe-stage">
                <div class="arc-cafe-top">
                    <div class="arc-cafe-staff">
                        <div class="arc-cafe-staff-avas" title="Bộ ba bếp trưởng Café Zucchero: Springfield · Centaureissi · Cecilia">
                            ${staffTrio.map((st) => `<img src="${esc(st.chibi)}" alt="${esc(st.name)}" decoding="async">`).join("")}
                        </div>
                        <div class="arc-cafe-staff-note">${esc(cs.staffNote)}</div>
                    </div>
                    <div class="arc-cafe-kpis">
                        <div class="arc-cafe-kpi">${ico("hud_timer")} <strong id="cafeClockTxt">${cs.timeLeft.toFixed(1)}s</strong></div>
                        <div class="arc-cafe-kpi">${ico("game_zucchero")} <strong style="color:#6ee7b7;">${cs.served}/${cs.goal}</strong></div>
                        <div class="arc-cafe-kpi">${ico("hud_trophy")} <strong style="color:#7dd3fc;">${cs.score}</strong></div>
                        <div class="arc-cafe-kpi freeze" id="cafeFreezeBadge" style="display:${cs.freezeLeft > 0 ? "inline-flex" : "none"};">Đóng băng ${cs.freezeLeft.toFixed(1)}s</div>
                        ${cs.nextDouble ? `<div class="arc-cafe-kpi" style="border-color:#f472b6; color:#fbcfe8;">×2 ĐƠN TỚI</div>` : ""}
                    </div>
                </div>

                ${cs.status !== "playing" ? `
                    <div class="arc-reveal-card ${cs.status === "won" ? "" : "wrong"}" style="justify-content:space-between;">
                        <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15.5px; font-weight:700; color:${cs.status === "won" ? "#6ee7b7" : "#fda4af"};">
                            ${cs.status === "won"
                                ? `HOÀN THÀNH CA CAFÉ ZUCCHERO! Đã giao ${cs.served}/${cs.goal} đơn · ${cs.score} điểm (Kỷ lục: ${dailyState.bestCafe || cs.score}đ)`
                                : `HẾT GIỜ CA PHỤC VỤ! Đã giao ${cs.served}/${cs.goal} đơn · ${cs.score} điểm`}
                        </div>
                        <div style="display:flex; gap:7px; flex-wrap:wrap;">
                            <button type="button" class="g-btn accent" id="arcCafeAgainBtn" style="display:inline-flex; align-items:center; gap:6px;">${ico("hud_retry")} Mở ca mới</button>
                            <button type="button" class="g-btn" id="arcCafeMenuBtn">↺ Main Menu</button>
                        </div>
                    </div>
                ` : ""}

                <div class="arc-cafe-seats">
                    ${cs.seats.map((seat, idx) => {
                        const isAct = idx === cs.activeSeat;
                        const patCls = cs.freezeLeft > 0 ? "frozen" : (seat.patience <= 28 ? "low" : (seat.patience <= 58 ? "warn" : ""));
                        const prefixMatched = isAct && isPrefixOf(cs.tray, seat.order) ? cs.tray.length : 0;
                        return `
                            <button type="button" class="arc-cafe-seat ${isAct ? "active" : ""} ${seat.isVip ? "vip" : ""}" data-cafe-seat="${idx}">
                                <div class="arc-cafe-guest-head">
                                    <div class="arc-cafe-guest-ava"><img src="${esc(seat.chibi)}" alt="${esc(seat.name)}" decoding="async"></div>
                                    <div class="arc-cafe-guest-meta">
                                        <div class="arc-cafe-guest-name">${isAct ? "▸ " : ""}${esc(seat.name)}</div>
                                        ${seat.badge ? `<span class="arc-cafe-vip-tag">${esc(seat.badge)}</span>` : `<span style="font-family:var(--font-mono); font-size:9.5px; color:#94a3b8;">Bàn #${idx + 1} · ${seat.order.length} món</span>`}
                                    </div>
                                </div>
                                <div class="arc-cafe-guest-say">"${esc(seat.say)}"</div>
                                <div class="arc-cafe-order-row">
                                    ${seat.order.map((mid, oi) => {
                                        const item = CAFE_MENU_MAP[mid];
                                        const stCls = oi < prefixMatched ? "matched" : (isAct && oi === prefixMatched ? "next" : "");
                                        return `
                                            <div class="arc-cafe-ord-slot ${stCls}" title="${esc(item.label)}">
                                                <span class="arc-cafe-ord-idx">${oi + 1}</span>
                                                <img src="${esc(item.icon)}" alt="${esc(item.label)}" decoding="async">
                                            </div>
                                        `;
                                    }).join("")}
                                </div>
                                <div class="arc-cafe-pat-track">
                                    <div class="arc-cafe-pat-fill ${patCls}" id="cafePatFill_${idx}" style="width:${Math.round(seat.patience)}%;"></div>
                                </div>
                            </button>
                        `;
                    }).join("")}
                </div>

                <div class="arc-cafe-tray-box">
                    <div class="arc-cafe-flash ${cs.flashErr ? "err" : ""}">${esc(cs.flashMsg)}</div>
                    <div class="arc-cafe-tray-head">
                        <div class="arc-cafe-tray-slots">
                            <span style="font-family:var(--font-mono); font-size:11px; color:#94a3b8;">KHAY PHA CHẾ:</span>
                            ${cs.tray.length ? cs.tray.map((mid, ti) => {
                                const it = CAFE_MENU_MAP[mid];
                                return `<span class="arc-cafe-tray-chip">${ti + 1}. <img src="${esc(it.icon)}" alt="${esc(it.label)}" decoding="async">${esc(it.label)}</span>`;
                            }).join("") : `<span style="font-size:11.5px; color:#64748b; font-style:italic;">Trống — chạm món bên dưới để pha chế...</span>`}
                        </div>
                        <button type="button" class="g-mini-btn" id="arcCafeClearTrayBtn" style="display:inline-flex; align-items:center; gap:5px;" ${(cs.status !== "playing" || !cs.tray.length) ? "disabled" : ""}>${ico("hud_retry")} Dọn khay</button>
                    </div>
                    <div class="arc-cafe-menu">
                        ${CAFE_MENU.map((it) => `
                            <button type="button" class="arc-cafe-item-btn" data-cafe-item="${it.id}" ${cs.status !== "playing" ? "disabled" : ""}>
                                <img src="${esc(it.icon)}" alt="${esc(it.label)}" decoding="async">
                                <span>${esc(it.label)}</span>
                            </button>
                        `).join("")}
                    </div>
                </div>
            </div>
        `;

        const stageHtml = ctrlHtml + `<div class="arc-stage-rel ${arcadePaused && cs.status === "playing" ? "is-paused" : ""}">${cafeBoardHtml}${cs.status === "playing" ? renderPauseOverlayHtml("CAFÉ ZUCCHERO RUSH") : ""}</div>`;
        const body = renderTwoColArcade({
            stageHtml,
            ref: cafeRef,
            helpLeft: cafeHelpUsed ? 0 : 1,
            helpTotal: 1,
            lastHelp: cafeLastHelp,
            canHelp: cs.status === "playing" && !arcadePaused,
            kpiRows: [
                ["Đơn đã giao", `${cs.served} / ${cs.goal}`],
                ["Chuỗi phục vụ", `×${cs.combo}`],
                ["Điểm ca hiện tại", cs.score.toLocaleString("vi-VN")],
                ["Kỷ lục Café", `${(dailyState.bestCafe || 0).toLocaleString("vi-VN")}đ`],
            ],
            onCallHelp: applyCafeAudienceHelp,
        });
        if (!body) return;
        bindInGamePauseMenuBtns("cafe");

        body.querySelectorAll("[data-cdiff]").forEach((b) => {
            b.addEventListener("click", () => {
                cafeDiff = b.getAttribute("data-cdiff") || "normal";
                initCafeGame();
            });
        });
        document.getElementById("arcCafeResetBtn").addEventListener("click", initCafeGame);
        const againBtn = document.getElementById("arcCafeAgainBtn");
        if (againBtn) againBtn.addEventListener("click", initCafeGame);
        const cafeMenuBtn = document.getElementById("arcCafeMenuBtn");
        if (cafeMenuBtn) cafeMenuBtn.addEventListener("click", () => returnToMainMenu("cafe"));
        const clrBtn = document.getElementById("arcCafeClearTrayBtn");
        if (clrBtn) clrBtn.addEventListener("click", () => {
            if (arcadePaused || cutInActive || !cafeState || cafeState.status !== "playing") return;
            cafeState.tray = [];
            cafeState.flashMsg = "Đã dọn sạch khay pha chế!";
            cafeState.flashErr = false;
            renderCafeGame();
        });
        body.querySelectorAll("[data-cafe-seat]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (arcadePaused || cutInActive || !cafeState || cafeState.status !== "playing") return;
                const idx = Number(btn.getAttribute("data-cafe-seat"));
                if (idx >= 0 && idx < cafeState.seats.length && idx !== cafeState.activeSeat) {
                    cafeState.activeSeat = idx;
                    cafeState.tray = [];
                    renderCafeGame();
                }
            });
        });
        body.querySelectorAll("[data-cafe-item]").forEach((btn) => {
            btn.addEventListener("click", () => pickCafeIngredient(btn.getAttribute("data-cafe-item")));
        });
    }

    // =========================================================================
    // ĐIỀU PHỐI MOUNT / LEAVE TRONG TAB 4 TRẠM ELMO (#arcadeStageHost)
    // =========================================================================
    function renderActiveMode() {
        syncArcadeBgmBarUi();
        syncCutInBtnUi();
        if (activeMode === "voice") renderVoiceQuiz();
        else if (activeMode === "silhouette") renderSilhouetteQuiz();
        else if (activeMode === "hack") renderHackGame();
        else if (activeMode === "memory") renderMemoryGame();
        else if (activeMode === "cafe") renderCafeGame();
        else render2048Game();
    }

    function mountArcadeIntoHost(targetHost, mode) {
        if (!ensureHubFrameMounted(targetHost)) return;
        closeCutInOverlay(false);
        clearAllArcadeTimers();
        stopAllAudioClean();
        arcadePaused = false;
        if (mode && ["voice", "silhouette", "hack", "memory", "2048", "cafe"].includes(mode)) {
            activeMode = mode;
        }
        modeScreen[activeMode] = "menu";
        arcadeActive = true;
        syncModeTabs();
        syncCutInBtnUi();
        syncArcadeBgmPlayback();
        renderActiveMode();
    }

    function onArcadeLeave() {
        closeCutInOverlay(false);
        arcadePaused = false;
        arcadeActive = false;
        clearAllArcadeTimers();
        stopAllAudioClean();
        stopAndReleaseArcadeBgm(true);
    }

    window.__elmoMountArcade = mountArcadeIntoHost;
    window.__elmoOnArcadeLeave = onArcadeLeave;
    window.__elmoOpenArcade = function (mode) {
        if (typeof window.__elmoSwitchMainTab === "function") {
            window.__elmoSwitchMainTab("hub", { hubSub: "arcade", arcadeMode: mode || activeMode });
        } else {
            mountArcadeIntoHost(document.getElementById("arcadeStageHost"), mode);
        }
    };
    window.__elmoCloseArcade = onArcadeLeave;
})();
