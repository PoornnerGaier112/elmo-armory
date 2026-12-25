/* ============================================================================
 * ELMO GUN FACT — HỆ THỐNG 267 THÀNH TỰU ĐA VŨ TRỤ (222 GỐC/V4.1c + 27 FNV V5.4b + 6 VIỄN CHINH V6.0d + 12 THỰC ĐỊA V6.2)
 * File mô-đun rời: assets/data/elmo_achievements.js (gộp chung duy nhất 1 Modal Thành Tựu)
 * ============================================================================ */
(function () {
    "use strict";

    const ACH_STORAGE_KEY = "elmo_achievements_v1";

    const ACH_UI_ICONS = {
        trophy: "assets/icons/ui/trophy.webp",
        armory: "assets/icons/ui/armory_target.webp",
        gfl2: "assets/icons/factions/gfl2.webp",
        gfl1: "assets/icons/factions/gfl1.webp",
        fo4: "assets/icons/factions/fo4.webp",
        fnv: "assets/icons/factions/fnv.webp",
        multiverse: "assets/icons/ui/multiverse.webp",
        gacha: "assets/icons/icon_targeted.png",
        story: "assets/icons/ui/book.webp",
        squad: "assets/icons/ui/squad_shield.webp",
        secret: "assets/icons/ui/secret_doro.webp",
        reward: "assets/icons/icon_piece.png",
        radio: "assets/icons/ui/radio.webp",
    };

    function achIconImg(src, cls = "sm") {
        return `<img class="ui-icon-img ${cls}" src="${src}" alt="" aria-hidden="true">`;
    }

    const GROUPS = [
        { id: "all", label: "Tất cả", icon: ACH_UI_ICONS.trophy, accent: "#fbbf24" },
        { id: "armory", label: "Kho Khí Tài", icon: ACH_UI_ICONS.armory, accent: "#ff6b2b" },
        { id: "gfl", label: "GFL1 & GFL2", icon: ACH_UI_ICONS.gfl2, accent: "#38bdf8" },
        { id: "fallout", label: "Fallout", icon: ACH_UI_ICONS.fo4, accent: "#34d399" },
        { id: "multiverse", label: "Đa Vũ Trụ", icon: ACH_UI_ICONS.multiverse, accent: "#22d3ee" },
        { id: "gacha", label: "Thần Tài Gacha", icon: ACH_UI_ICONS.gacha, accent: "#f59e0b" },
        { id: "story", label: "Mọt Sách Elmo", icon: ACH_UI_ICONS.story, accent: "#c084fc" },
        { id: "squad", label: "Đội Hình Squad", icon: ACH_UI_ICONS.squad, accent: "#10b981" },
        { id: "expedition", label: "Viễn Chinh · FNV", icon: ACH_UI_ICONS.fnv, accent: "#ff6b2b" },
        { id: "easter_egg", label: "Bí Mật & Easter Egg", icon: ACH_UI_ICONS.secret, accent: "#f59e0b" },
        { id: "weapon_combo", label: "Combo Súng", icon: ACH_UI_ICONS.gfl1, accent: "#fb923c" },
    ];

    // 55 Ảnh nền nghệ thuật sắc nét (assets/ach_bg/*.webp, < 90KB/ảnh): ảnh riêng cho thành tựu nhân vật/cột mốc + xoay vòng danh mục 100% thẻ
    const ACH_BG_MAP = {
        arm_open_1: "assets/ach_bg/ach_armory_workbench.webp",
        arm_open_291: "assets/ach_bg/ach_armory_workbench.webp",
        arm_4bore: "assets/ach_bg/ach_antimateriel.webp",
        arm_chinalake: "assets/ach_bg/ach_chinalake.webp",
        arm_holorifle: "assets/ach_bg/ach_fnv.webp",
        gfl_ar_team: "assets/ach_bg/ach_ar_team.webp",
        gfl_404: "assets/ach_bg/ach_404.webp",
        gfl_defy: "assets/ach_bg/ach_defy.webp",
        gfl_zucchero: "assets/ach_bg/ach_zucchero.webp",
        gfl_monsoon: "assets/ach_bg/ach_gfl_breakout.webp",
        gfl_prod_1: "assets/ach_bg/ach_griffin_prod.webp",
        gfl_prod_10: "assets/ach_bg/ach_griffin_base.webp",
        gfl_prod_50: "assets/ach_bg/ach_griffin_prod.webp",
        gfl_v1: "assets/ach_bg/ach_elmo_cabin.webp",
        gfl_v6: "assets/ach_bg/ach_gfl_breakout.webp",
        gfl_x5: "assets/ach_bg/ach_gfl1_dummy.webp",
        gfl_oath_1: "assets/ach_bg/ach_elmo.webp",
        gfl_oath_5: "assets/ach_bg/ach_oath_ceremony.webp",
        gfl_dolls_15: "assets/ach_bg/ach_elmo_squad.webp",
        gfl_mayling_prof: "assets/ach_bg/ach_mayling.webp",
        fo_lb_1: "assets/ach_bg/ach_fo4_lunchbox.webp",
        fo_lb_10: "assets/ach_bg/ach_fo4_pipboy.webp",
        fo_lb_30: "assets/ach_bg/ach_fo4_lunchbox.webp",
        fo_w_fo1: "assets/ach_bg/ach_fo1.webp",
        fo_w_fo2: "assets/ach_bg/ach_fo2.webp",
        fo_w_fo3: "assets/ach_bg/ach_fo3.webp",
        fo_w_fnv: "assets/ach_bg/ach_fnv.webp",
        fo_map_open: "assets/ach_bg/ach_fo4_pipboy.webp",
        fo_map_mode: "assets/ach_bg/ach_fo4_minutemen.webp",
        fo_npc_preston: "assets/ach_bg/ach_fo4_minutemen.webp",
        fo_holotape: "assets/ach_bg/ach_fo4_pipboy.webp",
        mv_psychopass: "assets/ach_bg/ach_dominator.webp",
        mv_gits_mateba: "assets/ach_bg/ach_gits.webp",
        mv_gits_seburo: "assets/ach_bg/ach_gits_section9.webp",
        mv_metro_all: "assets/ach_bg/ach_metro_artyom.webp",
        mv_mgsv_snake: "assets/ach_bg/ach_diamond_dogs.webp",
        mv_mgsv_uragan: "assets/ach_bg/ach_mgsv_uragan.webp",
        mv_tlou: "assets/ach_bg/ach_tlou.webp",
        mv_rust: "assets/ach_bg/ach_rust_scrap.webp",
        mv_filter_all: "assets/ach_bg/ach_elmo.webp",
        mv_sfx_5: "assets/ach_bg/ach_fo4_pipboy.webp",
        mv_all_6: "assets/ach_bg/ach_multiverse_lord.webp",
        mv_gacha_xover: "assets/ach_bg/ach_metro.webp",
        ga_pull_1: "assets/ach_bg/ach_gacha_procurement.webp",
        ga_pull_100: "assets/ach_bg/ach_gacha_procurement.webp",
        ga_pull_300: "assets/ach_bg/ach_elmo.webp",
        ga_double5: "assets/ach_bg/ach_gacha_contest.webp",
        ga_win3_streak: "assets/ach_bg/ach_oath_ceremony.webp",
        ga_m260: "assets/ach_bg/ach_gacha_procurement.webp",
        ga_weap_r6: "assets/ach_bg/ach_armory_workbench.webp",
        st_read_ex: "assets/ach_bg/ach_elmo_squad.webp",
        st_ln_ch0: "assets/ach_bg/ach_fo4_minutemen.webp",
        st_ln_ch1: "assets/ach_bg/ach_elmo_cabin.webp",
        st_ln_ch2: "assets/ach_bg/ach_fo4_minutemen.webp",
        sq_full_4: "assets/ach_bg/ach_elmo_squad.webp",
        sq_sync_1: "assets/ach_bg/ach_gfl_breakout.webp",
        sq_sync_4: "assets/ach_bg/ach_oath_ceremony.webp",
        sq_power_10k: "assets/ach_bg/ach_griffin_base.webp",
        sq_power_20k: "assets/ach_bg/ach_antimateriel.webp",
        sec_logo_elmo: "assets/ach_bg/ach_elmo.webp",
        sec_logo_fo4: "assets/ach_bg/ach_fo4_minutemen.webp",
        sec_mayling_5: "assets/ach_bg/ach_mayling.webp",
        sec_dorothy_1pct: "assets/ach_bg/ach_dorothy.webp",
        ee_01: "assets/ach_bg/ach_404.webp",
        ee_02: "assets/ach_bg/ach_elmo.webp",
        ee_03: "assets/ach_bg/ach_404.webp",
        ee_06: "assets/ach_bg/ach_dorothy.webp",
        ee_09: "assets/ach_bg/ach_elmo_cabin.webp",
        ee_13: "assets/ach_bg/ach_defy.webp",
        ee_14: "assets/ach_bg/ach_zucchero.webp",
        ee_18: "assets/ach_bg/ach_antimateriel.webp",
        ee_20: "assets/ach_bg/ach_fnv.webp",
        ee_21: "assets/ach_bg/ach_404.webp",
        ee_31: "assets/ach_bg/ach_griffin_prod.webp",
        ee_32: "assets/ach_bg/ach_griffin_base.webp",
        ee_33: "assets/ach_bg/ach_gfl1_dummy.webp",
        ee_36: "assets/ach_bg/ach_gacha_contest.webp",
        ee_37: "assets/ach_bg/ach_mayling.webp",
        ee_40: "assets/ach_bg/ach_oath_ceremony.webp",
        ee_42: "assets/ach_bg/ach_elmo_squad.webp",
        ee_46: "assets/ach_bg/ach_fo4_pipboy.webp",
        ee_51: "assets/ach_bg/ach_fo4_minutemen.webp",
        combo_01: "assets/ach_bg/ach_browning.webp",
        combo_04: "assets/ach_bg/ach_winter_war.webp",
        combo_05: "assets/ach_bg/ach_defy.webp",
        combo_06: "assets/ach_bg/ach_ar_team.webp",
        combo_08: "assets/ach_bg/ach_german_pistols.webp",
        combo_12: "assets/ach_bg/ach_antimateriel.webp",
        combo_13: "assets/ach_bg/ach_fnv.webp",
        // V3.6 — 15 Ảnh nền riêng sắc nét cho #176 -> #190 (0 trùng lặp!)
        v36_arctic_steel: "assets/ach_bg/ach_v36_176_arctic_steel.webp",
        v36_pdw_46mm: "assets/ach_bg/ach_v36_177_pdw_46mm.webp",
        v36_swiss_vip: "assets/ach_bg/ach_v36_178_swiss_vip.webp",
        v36_rpl20_defy: "assets/ach_bg/ach_v36_179_rpl20_defy.webp",
        v36_beretta_italy: "assets/ach_bg/ach_v36_180_beretta_italy.webp",
        v36_s6_open: "assets/ach_bg/ach_v36_181_s6_elmo_winter.webp",
        v36_starlight_fort: "assets/ach_bg/ach_v36_182_starlight_fort.webp",
        v36_contract_3days: "assets/ach_bg/ach_v36_183_sanctuary_dawn.webp",
        v36_tilted_cat: "assets/ach_bg/ach_v36_184_cat_painting.webp",
        v36_pol03_unite: "assets/ach_bg/ach_v36_185_pol03_squad.webp",
        v36_wattz_shift: "assets/ach_bg/ach_v36_186_wattz_night.webp",
        v36_ursula_witch: "assets/ach_bg/ach_v36_187_ursula_workbench.webp",
        v36_ada_soul: "assets/ach_bg/ach_v36_188_ada_soul.webp",
        v36_minutemen_beacon: "assets/ach_bg/ach_v36_189_minutemen_beacon.webp",
        v36_elmo_cinema_director: "assets/ach_bg/ach_v36_190_elmo_cinema.webp",
        // V4.1c — 7 Thành Tựu Mayling Shen (Kỹ Sư Elmo V0 -> V6 MAX)
        ach_mayling_v0: "assets/ach_bg/ach_mayling.webp",
        ach_mayling_v1: "assets/ach_bg/ach_elmo_cabin.webp",
        ach_mayling_v2: "assets/ach_bg/ach_armory_workbench.webp",
        ach_mayling_v3: "assets/ach_bg/ach_fo4_pipboy.webp",
        ach_mayling_v4: "assets/ach_bg/ach_elmo_squad.webp",
        ach_mayling_v5: "assets/ach_bg/ach_griffin_prod.webp",
        ach_mayling_v6: "assets/ach_bg/ach_zucchero.webp",
    };

    const ACH_GROUP_BG_POOLS = {
        armory: [
            "assets/ach_bg/ach_armory_workbench.webp",
            "assets/ach_bg/ach_browning.webp",
            "assets/ach_bg/ach_elmo_concepts.webp",
            "assets/ach_bg/ach_antimateriel.webp",
        ],
        gfl: [
            "assets/ach_bg/ach_elmo_squad.webp",
            "assets/ach_bg/ach_griffin_base.webp",
            "assets/ach_bg/ach_elmo_cabin.webp",
            "assets/ach_bg/ach_gfl_breakout.webp",
        ],
        fallout: [
            "assets/ach_bg/ach_fo4_minutemen.webp",
            "assets/ach_bg/ach_fo4_pipboy.webp",
            "assets/ach_bg/ach_fo4_lunchbox.webp",
            "assets/ach_bg/ach_fo3.webp",
        ],
        multiverse: [
            "assets/ach_bg/ach_metro_artyom.webp",
            "assets/ach_bg/ach_gits_section9.webp",
            "assets/ach_bg/ach_mgsv_uragan.webp",
            "assets/ach_bg/ach_tlou.webp",
            "assets/ach_bg/ach_rust_scrap.webp",
            "assets/ach_bg/ach_dominator.webp",
        ],
        gacha: [
            "assets/ach_bg/ach_gacha_procurement.webp",
            "assets/ach_bg/ach_gacha_contest.webp",
            "assets/ach_bg/ach_elmo_corridor.webp",
            "assets/ach_bg/ach_elmo.webp",
        ],
        story: [
            "assets/ach_bg/ach_elmo_cabin.webp",
            "assets/ach_bg/ach_elmo_corridor.webp",
            "assets/ach_bg/ach_elmo_concepts.webp",
            "assets/ach_bg/ach_fo4_minutemen.webp",
        ],
        squad: [
            "assets/ach_bg/ach_elmo_squad.webp",
            "assets/ach_bg/ach_gfl_breakout.webp",
            "assets/ach_bg/ach_griffin_base.webp",
            "assets/ach_bg/ach_elmo.webp",
        ],
        expedition: [
            "assets/ach_bg/ach_fnv.webp",
            "assets/ach_bg/ach_fo4_pipboy.webp",
            "assets/ach_bg/ach_fo4_minutemen.webp",
            "assets/ach_bg/ach_rust_scrap.webp",
            "assets/ach_bg/ach_elmo_squad.webp",
        ],
        easter_egg: [
            "assets/ach_bg/ach_elmo_corridor.webp",
            "assets/ach_bg/ach_elmo_cabin.webp",
            "assets/ach_bg/ach_elmo_concepts.webp",
            "assets/ach_bg/ach_griffin_base.webp",
            "assets/ach_bg/ach_fo4_pipboy.webp",
        ],
        weapon_combo: [
            "assets/ach_bg/ach_armory_workbench.webp",
            "assets/ach_bg/ach_browning.webp",
            "assets/ach_bg/ach_winter_war.webp",
            "assets/ach_bg/ach_german_pistols.webp",
            "assets/ach_bg/ach_antimateriel.webp",
        ],
    };

    const DOROTHY_PROFILE = {
        name: "Dorothy",
        title: "✨ DOROTHY — PILGRIM 5★ (GODDESS OF VICTORY)",
        subtitle: "INHERIT SQUAD · OVER ZONE · GODDESS OF VICTORY: NIKKE",
        fullImg: "assets/chibis/nikke_dorothy_full.webp",
        chibiImg: "assets/chibis/nikke_dorothy_chibi.webp",
        voiceUrl: "assets/sfx/dorothy/recruited.mp3",
        recruitedVoiceUrl: "assets/sfx/dorothy/recruited.mp3",
        bond10VoiceUrl: "assets/sfx/dorothy/bond10.mp3",
        lobbyTapVoiceUrl: "assets/sfx/dorothy/lobby_tap.mp3",
        quoteEn: "You called me? My name is Dorothy, and I guide others to paradise, Your Grace.",
        quoteVi: "Ngài đã gọi ta sao? Tên ta là Dorothy, người dẫn dắt muôn loài tới Thiên Đường, thưa Điện hạ.",
        greetEn: "I will guide you to paradise, Your Grace.",
        greetVi: "Ta sẽ dẫn dắt ngài tới Thiên Đường, thưa Điện hạ.",
        bond10En: "Go ahead if you have a mission to complete. I'll keep watch over you here.",
        bond10Vi: "Cứ tiến bước nếu ngài có nhiệm vụ cần hoàn thành, Điện hạ. Ta sẽ luôn ở đây dõi theo và bảo vệ ngài.",
        weaponTitle: "Ungrateful OZ — Pilgrim Assault Rifle (Eden)",
        roleNote: "Cựu thành viên huyền thoại của Đội Nữ Thần (Goddess Squad) và là thủ lĩnh sáng lập Đội Inherit tại Eden. Mang trên mình nỗi đau bị Ark phản bội sau chiến dịch Over Zone, nàng luôn giữ nụ cười thanh nhã tựa thiên sứ cùng khát vọng dẫn lối nhân loại tới Thiên Đường của riêng mình.",
    };

    // === 100 THÀNH TỰU ĐA VŨ TRỤ (8 NHÓM: 15 + 15 + 15 + 12 + 15 + 13 + 5 + 10 = 100) ===
    const ACH_DEFS = [
        // --- NHÓM 1: KHO KHÍ TÀI & BỘ SƯU TẬP (15: #01 - #15) ---
        { num: 1, id: "arm_open_1", group: "armory", title: "Khui Hồ Sơ Đầu Tiên", desc: "Mở xem chi tiết 1 hồ sơ vũ khí bất kỳ trong Kho Khí Tài.", reward: { standard: 2 }, check: (t) => t.viewedWeapons.length >= 1, prog: (t) => [Math.min(1, t.viewedWeapons.length), 1] },
        { num: 2, id: "arm_open_10", group: "armory", title: "Kỹ Thuật Viên Tập Sự", desc: "Thẩm định 10 hồ sơ súng khác nhau trong Kho Khí Tài.", reward: { standard: 3, cores: 10 }, check: (t) => t.viewedWeapons.length >= 10, prog: (t) => [Math.min(10, t.viewedWeapons.length), 10] },
        { num: 3, id: "arm_open_50", group: "armory", title: "Quân Khí Sư Tàu Elmo", desc: "Thẩm định 50 hồ sơ súng khác nhau trong Kho Khí Tài.", reward: { targeted: 3, cores: 20 }, check: (t) => t.viewedWeapons.length >= 50, prog: (t) => [Math.min(50, t.viewedWeapons.length), 50] },
        { num: 4, id: "arm_open_100", group: "armory", title: "Bách Khoa Súng Đạn Sống", desc: "Kiểm kê 100 hồ sơ súng khác nhau trong Kho Khí Tài.", reward: { targeted: 5, cores: 35 }, check: (t) => t.viewedWeapons.length >= 100, prog: (t) => [Math.min(100, t.viewedWeapons.length), 100] },
        { num: 5, id: "arm_open_291", group: "armory", title: "Toàn Tri Kho Khí Tài (291/291)", desc: "Mở xem trọn vẹn toàn bộ 291 khẩu súng trong đại kho Elmo.", reward: { targeted: 15, rings: 1 }, check: (t) => t.viewedWeapons.length >= 291, prog: (t) => [Math.min(291, t.viewedWeapons.length), 291] },
        { num: 6, id: "arm_fav_1", group: "armory", title: "Khẩu Ruột Đầu Tiên", desc: "Đánh dấu ★ Yêu thích 1 khẩu súng vào Loadout cá nhân.", reward: { standard: 2 }, check: (t) => t.favCount >= 1, prog: (t) => [Math.min(1, t.favCount), 1] },
        { num: 7, id: "arm_fav_10", group: "armory", title: "Tủ Súng Cá Nhân", desc: "Đánh dấu ★ Yêu thích ít nhất 10 khẩu súng vào Loadout.", reward: { targeted: 2, cores: 15 }, check: (t) => t.favCount >= 10, prog: (t) => [Math.min(10, t.favCount), 10] },
        { num: 8, id: "arm_fav_25", group: "armory", title: "Kho Vũ Khí Hoàng Gia", desc: "Đánh dấu ★ Yêu thích ít nhất 25 khẩu súng vào Loadout.", reward: { targeted: 5, lunchbox: 2 }, check: (t) => t.favCount >= 25, prog: (t) => [Math.min(25, t.favCount), 25] },
        { num: 9, id: "arm_random_5", group: "armory", title: "Vận Mệnh Xúc Xắc", desc: "Bấm nút 🎲 Ngẫu nhiên trong Kho Khí Tài 5 lần.", reward: { standard: 2, cores: 10 }, check: (t) => t.randomClicks >= 5, prog: (t) => [Math.min(5, t.randomClicks), 5] },
        { num: 10, id: "arm_obrez", group: "armory", title: "Cắt Nòng Cực Gắt (Obrez)", desc: "Mở hồ sơ Mosin-Nagant (#80), Bolt Actions (#85) hoặc Remington 700 Obrez (#230).", reward: { standard: 2, cores: 10 }, check: (t) => hasAny(t.viewedWeapons, [80, 85, 230]) },
        { num: 11, id: "arm_4bore", group: "armory", title: "Pháo Săn Voi 26.7mm", desc: "Mở hồ sơ khẩu súng gãy vai huyền thoại #265 The Almighty 4-Bore.", reward: { targeted: 2, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [265]) },
        { num: 12, id: "arm_am180", group: "armory", title: "Bầy Ong Giận Dữ (Đĩa 177 Viên)", desc: "Mở hồ sơ khẩu tiểu liên đĩa tròn bắn đạn .22LR #220 American 180.", reward: { standard: 3, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [220]) },
        { num: 13, id: "arm_gyrojet", group: "armory", title: "Bịt Ngón Tay Là Tắc!", desc: "Mở hồ sơ khẩu súng phóng tên lửa lập dị #288 MBA Gyrojet Mark I.", reward: { targeted: 2, cores: 10 }, check: (t) => hasAny(t.viewedWeapons, [288]) },
        { num: 14, id: "arm_chinalake", group: "armory", title: "Ống Bơm 40mm Huyền Thoại", desc: "Mở hồ sơ súng phóng lựu bơm tay #290 China Lake 40mm.", reward: { targeted: 2, lunchbox: 1 }, check: (t) => hasAny(t.viewedWeapons, [290]) },
        { num: 15, id: "arm_holorifle", group: "armory", title: "Quang Ảnh Cứng Sierra Madre", desc: "Mở hồ sơ vũ khí năng lượng Cha Elijah #291 Holorifle.", reward: { targeted: 3, lunchbox: 1 }, check: (t) => hasAny(t.viewedWeapons, [291]) },

        // --- NHÓM 2: VŨ TRỤ GFL1 & GFL2 (15: #16 - #30) ---
        { num: 16, id: "gfl_ar_team", group: "gfl", title: "Hội Ngộ Đội AR Huyền Thoại", desc: "Sở hữu trọn 4 thành viên AR Team: M4A1, Asteria, Soppo & Robella.", reward: { targeted: 10, dummyCores: 30 }, check: (t, g) => hasAllDolls(g, ["gfl1_m4a1", "gfl2_asteria", "doll_soppo", "gfl2_robella"]), prog: (t, g) => [countDolls(g, ["gfl1_m4a1", "gfl2_asteria", "doll_soppo", "gfl2_robella"]), 4] },
        { num: 17, id: "gfl_404", group: "gfl", title: "Biệt Đội Bóng Ma H.I.D.E. 404", desc: "Sở hữu trọn 5 thành viên 404: Klukai, Leva, Lenna, Mechty & Andoris.", reward: { targeted: 10, cores: 50 }, check: (t, g) => hasAllDolls(g, ["gfl2_klukai", "gfl2_leva", "doll_lenna", "gfl2_mechty", "gfl2_andoris"]), prog: (t, g) => [countDolls(g, ["gfl2_klukai", "gfl2_leva", "doll_lenna", "gfl2_mechty", "gfl2_andoris"]), 5] },
        { num: 18, id: "gfl_defy", group: "gfl", title: "Sói Tuyết DEFY Tập Kết", desc: "Sở hữu đủ 3 thành viên DEFY: Voymastina, Alva & Koleda.", reward: { targeted: 8, cores: 40 }, check: (t, g) => hasAllDolls(g, ["doll_voymastina", "gfl2_alva", "gfl2_koleda"]), prog: (t, g) => [countDolls(g, ["doll_voymastina", "gfl2_alva", "gfl2_koleda"]), 3] },
        { num: 19, id: "gfl_zucchero", group: "gfl", title: "Khách VIP Quán Café Zucchero", desc: "Sở hữu đủ 4 nhân viên Zucchero: Springfield, Makiatto, Centaureissi & Sharkry.", reward: { targeted: 8, cores: 40 }, check: (t, g) => hasAllDolls(g, ["gfl2_springfield", "gfl2_makiatto", "gfl2_centaureissi", "doll_sharkry"]), prog: (t, g) => [countDolls(g, ["gfl2_springfield", "gfl2_makiatto", "gfl2_centaureissi", "doll_sharkry"]), 4] },
        { num: 20, id: "gfl_monsoon", group: "gfl", title: "Cơn Gió Mùa Monsoon", desc: "Sở hữu cặp song sát Đội Monsoon: Faye (CZ75) & Jiangyu.", reward: { targeted: 5, standard: 5 }, check: (t, g) => hasAllDolls(g, ["doll_faye", "gfl2_jiangyu"]), prog: (t, g) => [countDolls(g, ["doll_faye", "gfl2_jiangyu"]), 2] },
        { num: 21, id: "gfl_prod_1", group: "gfl", title: "Hợp Đồng Griffin Đầu Tiên", desc: "Hoàn tất 1 đơn chế tạo T-Doll tại Xưởng Chế Tạo Doll.", reward: { dummyCores: 15, standard: 2 }, check: (t) => t.prodCount >= 1, prog: (t) => [Math.min(1, t.prodCount), 1] },
        { num: 22, id: "gfl_prod_10", group: "gfl", title: "Dây Chuyền Lắp Ráp Kryuger", desc: "Hoàn tất 10 đơn chế tạo T-Doll tại Xưởng Chế Tạo Doll.", reward: { dummyCores: 30, targeted: 3 }, check: (t) => t.prodCount >= 10, prog: (t) => [Math.min(10, t.prodCount), 10] },
        { num: 23, id: "gfl_prod_50", group: "gfl", title: "Đại Công Xưởng Thép Griffin", desc: "Hoàn tất 50 đơn chế tạo T-Doll tại Xưởng Chế Tạo Doll.", reward: { dummyCores: 75, targeted: 10 }, check: (t) => t.prodCount >= 50, prog: (t) => [Math.min(50, t.prodCount), 50] },
        { num: 24, id: "gfl_v1", group: "gfl", title: "Tăng Cường Neural V1", desc: "Nâng cấp thành công bất kỳ nhân vật GFL2 nào lên V1 trở lên.", reward: { targeted: 2, cores: 15 }, check: (t, g) => g.maxGfl2Lvl >= 1 },
        { num: 25, id: "gfl_v6", group: "gfl", title: "Đỉnh Cao Tối Thượng V6", desc: "Nâng cấp thành công bất kỳ nhân vật GFL2 nào đạt MAX V6.", reward: { targeted: 10, rings: 1 }, check: (t, g) => g.maxGfl2Lvl >= 6 },
        { num: 26, id: "gfl_x5", group: "gfl", title: "Ngũ Trùng Dummy Link x5", desc: "Nâng cấp thành công 1 T-Doll GFL1 lên MAX Dummy Link x5.", reward: { targeted: 8, dummyCores: 45 }, check: (t, g) => g.maxGfl1Lvl >= 5 },
        { num: 27, id: "gfl_oath_1", group: "gfl", title: "Lời Thề Trên Chiến Xa Elmo", desc: "Trao chiếc 💍 Nhẫn Thệ Ước đầu tiên cho nhân vật đã MAX cấp.", reward: { targeted: 5, cores: 30 }, check: (t, g) => g.oathCount >= 1, prog: (t, g) => [Math.min(1, g.oathCount), 1] },
        { num: 28, id: "gfl_oath_5", group: "gfl", title: "Chỉ Huy Đa Tình (5 Thệ Ước)", desc: "Trao tổng cộng 5 chiếc 💍 Nhẫn Thệ Ước cho các chiến hữu MAX cấp.", reward: { targeted: 15, rings: 1 }, check: (t, g) => g.oathCount >= 5, prog: (t, g) => [Math.min(5, g.oathCount), 5] },
        { num: 29, id: "gfl_dolls_15", group: "gfl", title: "Tiểu Đội Elmo Đông Đúc", desc: "Sở hữu ít nhất 15 nhân vật T-Doll trong Sổ Sưu Tầm.", reward: { targeted: 5, standard: 5 }, check: (t, g) => g.ownedDollCount >= 15, prog: (t, g) => [Math.min(15, g.ownedDollCount), 15] },
        { num: 30, id: "gfl_mayling_prof", group: "gfl", title: "Tri Ân Kỹ Sư 187 Ngày Tăng Ca", desc: "Mở Hồ Sơ nhân vật của Sĩ quan Hậu cần Mayling Shen.", reward: { targeted: 3, cores: 15 }, check: (t) => t.viewedDolls.includes("doll_mayling") },

        // --- NHÓM 3: VŨ TRỤ FALLOUT (15: #31 - #45) ---
        { num: 31, id: "fo_lb_1", group: "fallout", title: "Bật Nắp Hộp Cơm Vault-Tec", desc: "Mở Hộp Cơm Vault-Tec Lunchbox lần đầu tiên.", reward: { lunchbox: 1, cores: 10 }, check: (t) => t.lunchboxOpens >= 1, prog: (t) => [Math.min(1, t.lunchboxOpens), 1] },
        { num: 32, id: "fo_lb_10", group: "fallout", title: "Tín Đồ Hộp Thiếc 2077", desc: "Mở tổng cộng 10 Hộp Cơm Vault-Tec Lunchbox.", reward: { lunchbox: 2, cores: 25 }, check: (t) => t.lunchboxOpens >= 10, prog: (t) => [Math.min(10, t.lunchboxOpens), 10] },
        { num: 33, id: "fo_lb_30", group: "fallout", title: "Kho Lương Thực Vault 111", desc: "Mở tổng cộng 30 Hộp Cơm Vault-Tec Lunchbox.", reward: { lunchbox: 5, targeted: 5 }, check: (t) => t.lunchboxOpens >= 30, prog: (t) => [Math.min(30, t.lunchboxOpens), 30] },
        { num: 34, id: "fo_dismantle_1", group: "fallout", title: "Thợ Rã Phế Liệu Đất Hoang", desc: "Rã phế liệu súng gốc Fallout 4 lấy Mảnh & Dummy Core lần đầu.", reward: { cores: 15, dummyCores: 10 }, check: (t) => t.dismantleCount >= 1, prog: (t) => [Math.min(1, t.dismantleCount), 1] },
        { num: 35, id: "fo_dismantle_20", group: "fallout", title: "Vua Đồng Nát Commonwealth", desc: "Rã tổng cộng ít nhất 20 món phế liệu Fallout 4.", reward: { cores: 40, lunchbox: 2 }, check: (t) => t.dismantleItems >= 20, prog: (t) => [Math.min(20, t.dismantleItems), 20] },
        { num: 36, id: "fo_w_fo1", group: "fallout", title: "Di Sản Fallout 1 (1997)", desc: "Mở hồ sơ 1 khẩu vũ khí kinh điển của vũ trụ Fallout 1.", reward: { standard: 2, cores: 10 }, check: (t) => t.viewedUniverses.includes("fo1") },
        { num: 37, id: "fo_w_fo2", group: "fallout", title: "Ký Ức Arroyo — Fallout 2", desc: "Mở hồ sơ 1 khẩu vũ khí huyền thoại của vũ trụ Fallout 2.", reward: { standard: 2, cores: 10 }, check: (t) => t.viewedUniverses.includes("fo2") },
        { num: 38, id: "fo_w_fo3", group: "fallout", title: "Thủ Đô Đổ Nát — Fallout 3", desc: "Mở hồ sơ 1 khẩu vũ khí của vũ trụ Fallout 3.", reward: { standard: 2, cores: 10 }, check: (t) => t.viewedUniverses.includes("fo3") },
        { num: 39, id: "fo_w_fnv", group: "fallout", title: "Cao Bồi Sa Mạc Mojave", desc: "Mở hồ sơ ít nhất 5 khẩu súng thuộc vũ trụ Fallout: New Vegas.", reward: { targeted: 3, lunchbox: 2 }, check: (t) => t.viewedFnvCount >= 5, prog: (t) => [Math.min(5, t.viewedFnvCount), 5] },
        { num: 40, id: "fo_map_open", group: "fallout", title: "Hoa Tiêu Bản Đồ Pip-Boy", desc: "Mở Bản Đồ Hành Quân Fallout 4 trong mục Chính Truyện Light Novel.", reward: { lunchbox: 1, standard: 2 }, check: (t) => t.mapOpened >= 1 },
        { num: 41, id: "fo_map_mode", group: "fallout", title: "Hai Sắc Thái Commonwealth", desc: "Chuyển đổi qua lại giữa chế độ Bản đồ Màu Gốc và Pip-Boy Xanh.", reward: { cores: 15, standard: 2 }, check: (t) => t.mapModes.length >= 2, prog: (t) => [Math.min(2, t.mapModes.length), 2] },
        { num: 42, id: "fo_npc_codsworth", group: "fallout", title: "Quản Gia Thép Đánh Bóng 200 Năm", desc: "Mở Hồ Sơ NPC Fallout 4 của Codsworth trong Chính Truyện.", reward: { standard: 2, cores: 10 }, check: (t) => t.viewedNpcs.includes("codsworth") },
        { num: 43, id: "fo_npc_preston", group: "fallout", title: "Lại Có Khu Định Cư Cần Giúp!", desc: "Mở Hồ Sơ NPC của Preston Garvey hoặc Mama Murphy trong Chính Truyện.", reward: { lunchbox: 1, cores: 10 }, check: (t) => hasAny(t.viewedNpcs, ["preston", "mama_murphy"]) },
        { num: 44, id: "fo_npc_carla_dc", group: "fallout", title: "Thương Nhân & Tử Thần Đất Hoang", desc: "Mở Hồ Sơ NPC của Trashcan Carla hoặc Quái Vật Deathclaw.", reward: { targeted: 2, lunchbox: 1 }, check: (t) => hasAny(t.viewedNpcs, ["carla", "deathclaw"]) },
        { num: 45, id: "fo_holotape", group: "fallout", title: "Băng Ghi Âm \"Hi Honey!\"", desc: "Phát băng Holotape hoặc Voice Chip ký ức Fallout 4 trong Chính Truyện.", reward: { targeted: 3, lunchbox: 1 }, check: (t) => t.holotapePlayed >= 1 },

        // --- NHÓM 4: ĐA VŨ TRỤ CROSSOVER (12: #46 - #57) ---
        { num: 46, id: "mv_psychopass", group: "multiverse", title: "Hệ Số Tội Phạm Vượt 300 — Lethal Eliminator", desc: "Mở hồ sơ khẩu súng thông minh #263 Dominator Mk2 (Psycho-Pass).", reward: { targeted: 3, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [263]) },
        { num: 47, id: "mv_gits_mateba", group: "multiverse", title: "Bóng Ma Trong Vỏ Thép — Khẩu Súng Của Togusa", desc: "Mở hồ sơ khẩu ổ quay bán tự động #008 Mateba Model 6 Unica (GitS 1995).", reward: { targeted: 3, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [8]) },
        { num: 48, id: "mv_gits_seburo", group: "multiverse", title: "Đặc Vụ Section 9", desc: "Mở hồ sơ khẩu #262 Seburo CX Exploder (Ghost in the Shell).", reward: { standard: 3, cores: 10 }, check: (t) => hasAny(t.viewedWeapons, [262]) },
        { num: 49, id: "mv_metro_all", group: "multiverse", title: "Thợ Săn Đường Hầm Artyom", desc: "Mở trọn vẹn cả 2 khẩu súng thuộc vũ trụ Metro 2033 (#021 & #026).", reward: { targeted: 3, lunchbox: 1 }, check: (t) => hasAll(t.viewedWeapons, [21, 26]), prog: (t) => [countIn(t.viewedWeapons, [21, 26]), 2] },
        { num: 50, id: "mv_mgsv_snake", group: "multiverse", title: "Kept You Waiting, Huh? ❗", desc: "Kích hoạt Easter Egg Solid Snake bằng cách mở hồ sơ #001 HK Mark 23.", reward: { targeted: 3, cores: 20 }, check: (t) => hasAny(t.viewedWeapons, [1]) },
        { num: 51, id: "mv_mgsv_uragan", group: "multiverse", title: "Chó Săn Kim Cương (Diamond Dogs)", desc: "Mở hồ sơ khẩu #057 Uragan-5 Shotgun Revolver (Metal Gear Solid V).", reward: { standard: 3, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [57]) },
        { num: 52, id: "mv_tlou", group: "multiverse", title: "Kẻ Sống Sót Giữa Nấm Cordyceps", desc: "Mở hồ sơ vũ khí #176 The Flamer Rifle (The Last of Us).", reward: { standard: 3, lunchbox: 1 }, check: (t) => hasAny(t.viewedWeapons, [176]) },
        { num: 53, id: "mv_rust", group: "multiverse", title: "Thợ Rèn Đồng Nát Đảo Hoang", desc: "Mở hồ sơ khẩu súng tự chế #025 The Scrap Revolver (Rust).", reward: { standard: 3, cores: 10 }, check: (t) => hasAny(t.viewedWeapons, [25]) },
        { num: 54, id: "mv_filter_all", group: "multiverse", title: "Du Hành Gia 12 Vũ Trụ", desc: "Bấm lọc khám phá ít nhất 6 vũ trụ khác nhau trên thanh Vũ trụ.", reward: { targeted: 3, standard: 3 }, check: (t) => t.filteredUniverses.length >= 6, prog: (t) => [Math.min(6, t.filteredUniverses.length), 6] },
        { num: 55, id: "mv_sfx_5", group: "multiverse", title: "Thính Giác Liên Không Gian", desc: "Lắng nghe ít nhất 5 hiệu ứng âm thanh (SFX) vũ trụ khác nhau.", reward: { standard: 3, cores: 15 }, check: (t) => t.heardSfx.length >= 5, prog: (t) => [Math.min(5, t.heardSfx.length), 5] },
        { num: 56, id: "mv_all_6", group: "multiverse", title: "Chúa Tể Khe Nứt Đa Vũ Trụ", desc: "Mở hồ sơ súng thuộc đủ 6 vũ trụ Crossover (Psycho-Pass, GitS, Metro, MGS V, TLOU, Rust).", reward: { targeted: 10, lunchbox: 2 }, check: (t) => hasAll(t.viewedUniverses, ["psychopass", "gits", "metro", "mgsv", "tlou", "rust"]), prog: (t) => [countIn(t.viewedUniverses, ["psychopass", "gits", "metro", "mgsv", "tlou", "rust"]), 6] },
        { num: 57, id: "mv_gacha_xover", group: "multiverse", title: "Chiến Lợi Phẩm Dị Giới", desc: "Quay trúng ít nhất 1 khẩu vũ khí Crossover (Metro/MGS V/TLOU/Rust/GitS/Psycho-Pass) trong Gacha.", reward: { targeted: 5, cores: 25 }, check: (t, g) => g.ownedCrossoverWeapons >= 1 },

        // --- NHÓM 5: THẦN TÀI & NHÂN PHẨM GACHA (15: #58 - #72) ---
        { num: 58, id: "ga_pull_1", group: "gacha", title: "Phát Súng Khai Xuân", desc: "Thực hiện lượt quay Gacha đầu tiên trên tàu Elmo.", reward: { standard: 2 }, check: (t, g) => g.totalPulls >= 1, prog: (t, g) => [Math.min(1, g.totalPulls), 1] },
        { num: 59, id: "ga_pull_10", group: "gacha", title: "Xả Băng x10 Đầu Tay", desc: "Đạt tổng cộng 10 lượt quay Gacha.", reward: { targeted: 2, standard: 2 }, check: (t, g) => g.totalPulls >= 10, prog: (t, g) => [Math.min(10, g.totalPulls), 10] },
        { num: 60, id: "ga_pull_50", group: "gacha", title: "Dân Chơi Hệ Đổ Nhựa", desc: "Đạt tổng cộng 50 lượt quay Gacha.", reward: { targeted: 5, cores: 20 }, check: (t, g) => g.totalPulls >= 50, prog: (t, g) => [Math.min(50, g.totalPulls), 50] },
        { num: 61, id: "ga_pull_100", group: "gacha", title: "Đại Gia Procurement", desc: "Đạt tổng cộng 100 lượt quay Gacha.", reward: { targeted: 8, lunchbox: 2 }, check: (t, g) => g.totalPulls >= 100, prog: (t, g) => [Math.min(100, g.totalPulls), 100] },
        { num: 62, id: "ga_pull_300", group: "gacha", title: "Cá Voi Chiến Xa Elmo", desc: "Đạt tổng cộng 300 lượt quay Gacha.", reward: { targeted: 15, rings: 1 }, check: (t, g) => g.totalPulls >= 300, prog: (t, g) => [Math.min(300, g.totalPulls), 300] },
        { num: 63, id: "ga_5star_1", group: "gacha", title: "Tia Sáng Vàng Đầu Tiên", desc: "Nổ ra Nhân Vật hoặc Vũ Khí 5★ Huyền Thoại lần đầu tiên.", reward: { targeted: 3, cores: 15 }, check: (t, g) => g.star5Count >= 1 },
        { num: 64, id: "ga_luck10", group: "gacha", title: "🍀 LUCK 10 S.P.E.C.I.A.L", desc: "Nổ 5★ cực sớm dưới 10 nháy (Pity ≤ 10).", reward: { targeted: 5, lunchbox: 2 }, check: (t, g) => g.minPity > 0 && g.minPity <= 10 },
        { num: 65, id: "ga_hard_pity", group: "gacha", title: "Chiến Sĩ Bảo Hiểm Cứng", desc: "Trải nghiệm cảm giác cày sát Hard Pity (≥ 70 Vũ khí hoặc 80 Nhân vật) mới nổ 5★.", reward: { targeted: 5, cores: 30 }, check: (t, g) => g.maxPity >= 70 },
        { num: 66, id: "ga_double5", group: "gacha", title: "Song Hỷ Lâm Môn (Double 5★)", desc: "Nổ từ 2 lá 5★ trở lên trong cùng 1 đợt quay x10!", reward: { targeted: 10, cores: 50 }, check: (t) => t.double5In10 >= 1 },
        { num: 67, id: "ga_win3_streak", group: "gacha", title: "Bất Bại 50/50 (Chuỗi ×3)", desc: "Thắng 50/50 liên tiếp 3 lần không lệch phát nào!", reward: { targeted: 10, rings: 1 }, check: (t) => t.bestWin50Streak >= 3, prog: (t) => [Math.min(3, t.bestWin50Streak), 3] },
        { num: 68, id: "ga_idiot_savant", group: "gacha", title: "💀 Idiot Savant (Lệch ×3)", desc: "Thua 50/50 tổng cộng 3 lần — Mayling xin chia buồn bằng vé đền bù!", reward: { targeted: 10, cores: 30 }, check: (t, g) => g.losses5050 >= 3, prog: (t, g) => [Math.min(3, g.losses5050), 3] },
        { num: 69, id: "ga_m260", group: "gacha", title: "Kiên Trì Hái Quả Ngọt (Mốc 260)", desc: "Đổi thưởng 5★ Tự Chọn miễn phí tại Mốc 260 Standard Banner.", reward: { standard: 10, cores: 30 }, check: (t, g) => g.standard260Claimed >= 1 },
        { num: 70, id: "ga_shop_buy", group: "gacha", title: "Khách Quen Trading Post", desc: "Mua vật phẩm bất kỳ trong Trading Post bằng Mảnh Tái Cấu Trúc.", reward: { standard: 2, cores: 10 }, check: (t) => t.shopBuys >= 1 },
        { num: 71, id: "ga_save_export", group: "gacha", title: "Sao Lưu Hộp Đen Elmo", desc: "Mở và sao chép chuỗi Save Code (ELMO1:...) để bảo vệ tiến độ.", reward: { standard: 3, cores: 10 }, check: (t) => t.saveExports >= 1 },
        { num: 72, id: "ga_weap_r6", group: "gacha", title: "Hiệu Chuẩn Vũ Khí MAX R6", desc: "Nâng cấp thành công bất kỳ khẩu Vũ Khí Mod nào lên Calibration R6.", reward: { targeted: 8, cores: 40 }, check: (t, g) => g.maxWeaponLvl >= 6 },

        // --- NHÓM 6: MỌT SÁCH TÀU ELMO — GUN FACT & CHÍNH TRUYỆN (13: #73 - #85) ---
        { num: 73, id: "st_read_1", group: "story", title: "Độc Giả Xưởng Súng Đầu Tiên", desc: "Mở đọc 1 tập Ngoại Truyện Elmo Gun Fact bất kỳ.", reward: { standard: 2 }, check: (t) => t.readGunFactEps.length >= 1, prog: (t) => [Math.min(1, t.readGunFactEps.length), 1] },
        { num: 74, id: "st_read_10", group: "story", title: "Mọt Sách Gun Fact (10 Tập)", desc: "Đọc ít nhất 10 tập Ngoại Truyện Elmo Gun Fact khác nhau.", reward: { targeted: 4, cores: 20 }, check: (t) => t.readGunFactEps.length >= 10, prog: (t) => [Math.min(10, t.readGunFactEps.length), 10] },
        { num: 75, id: "st_season_1", group: "story", title: "Chốt Sổ Mùa 1 (12 Tập)", desc: "Đọc trọn bộ 12 tập Mùa 1 (ep_01 – ep_12).", reward: { targeted: 5, standard: 5 }, check: (t) => hasRangeEps(t.readGunFactEps, 1, 12), prog: (t) => [countRangeEps(t.readGunFactEps, 1, 12), 12] },
        { num: 76, id: "st_season_2", group: "story", title: "Chốt Sổ Mùa 2 (10 Tập)", desc: "Đọc trọn bộ 10 tập Mùa 2 (ep_13 – ep_22).", reward: { targeted: 5, standard: 5 }, check: (t) => hasRangeEps(t.readGunFactEps, 13, 22), prog: (t) => [countRangeEps(t.readGunFactEps, 13, 22), 10] },
        { num: 77, id: "st_season_3", group: "story", title: "Chốt Sổ Mùa 3 (8 Tập)", desc: "Đọc trọn bộ 8 tập Mùa 3 (ep_23 – ep_30).", reward: { targeted: 5, lunchbox: 2 }, check: (t) => hasRangeEps(t.readGunFactEps, 23, 30), prog: (t) => [countRangeEps(t.readGunFactEps, 23, 30), 8] },
        { num: 78, id: "st_season_4", group: "story", title: "Chốt Sổ Mùa 4 (6 Tập)", desc: "Đọc trọn bộ 6 tập Mùa 4 (ep_31 – ep_36).", reward: { targeted: 5, cores: 25 }, check: (t) => hasRangeEps(t.readGunFactEps, 31, 36), prog: (t) => [countRangeEps(t.readGunFactEps, 31, 36), 6] },
        { num: 79, id: "st_season_5", group: "story", title: "Tiên Phong Mùa 5 (Tập 37)", desc: "Mở đọc Tập 37 — Mở Màn Mùa 5 với Faye, Andoris & Song Sát Mojave.", reward: { targeted: 3, cores: 15 }, check: (t) => t.readGunFactEps.includes("ep_37") },
        { num: 80, id: "st_read_ex", group: "story", title: "Huyền Thoại Trở Về (★ Tập EX)", desc: "Mở đọc tập đặc biệt ★ Tập EX — Grand Finale M4A1, HK416 & Giải đua Dinergate.", reward: { targeted: 5, dummyCores: 20 }, check: (t) => t.readGunFactEps.includes("ep_ex") },
        { num: 81, id: "st_crosslink", group: "story", title: "Cầu Nối Không Gian 2 Chiều", desc: "Dùng nút liên kết chéo trong Hồ Sơ Súng nhảy thẳng sang tập Gun Fact tương ứng.", reward: { standard: 3, cores: 10 }, check: (t) => t.crosslinkJumps >= 1 },
        { num: 82, id: "st_ln_ch0", group: "story", title: "Chính Truyện · Hoàn Thành Chương 0", desc: "Đọc hết hoặc nhận thưởng hoàn thành Chương 0 Chính Truyện Light Novel.", reward: { targeted: 3, lunchbox: 1 }, check: (t, g) => Boolean(g.lnClaimed["0"]) || t.lnChaptersDone.includes("0") },
        { num: 83, id: "st_ln_ch1", group: "story", title: "Chính Truyện · Hoàn Thành Chương 1", desc: "Đọc hết hoặc nhận thưởng hoàn thành Chương 1 Chính Truyện Light Novel.", reward: { targeted: 4, lunchbox: 1 }, check: (t, g) => Boolean(g.lnClaimed["1"]) || t.lnChaptersDone.includes("1") },
        { num: 84, id: "st_ln_ch2", group: "story", title: "Chính Truyện · Hoàn Thành Chương 2", desc: "Đọc hết hoặc nhận thưởng hoàn thành Chương 2 Chính Truyện Light Novel.", reward: { targeted: 5, lunchbox: 2 }, check: (t, g) => Boolean(g.lnClaimed["2"]) || t.lnChaptersDone.includes("2") },
        { num: 85, id: "st_status_font", group: "story", title: "Độc Giả Kỹ Tính", desc: "Mở Bảng Trạng Thái Elmo (#lnStatusModal) hoặc tùy chỉnh cỡ chữ (A-/A+).", reward: { standard: 2, cores: 10 }, check: (t) => t.statusOpened >= 1 || t.fontAdjusted >= 1 },

        // --- NHÓM 7: ĐỘI HÌNH CHIẾN THUẬT SQUAD (5: #86 - #90) ---
        { num: 86, id: "sq_full_4", group: "squad", title: "Tiểu Đội 4 Người Xuất Kích", desc: "Xếp đủ 4 nhân vật vào cùng 1 Đội Hình tác chiến.", reward: { targeted: 3, cores: 15 }, check: (t, g) => g.bestSquadFilled >= 4, prog: (t, g) => [Math.min(4, g.bestSquadFilled), 4] },
        { num: 87, id: "sq_sync_1", group: "squad", title: "★ Cộng Hưởng Trấn Phái Đầu Tiên", desc: "Kích hoạt hiệu ứng ★ SIGNATURE SYNC (+25% POWER) cho 1 vị trí trong Đội Hình.", reward: { targeted: 4, cores: 20 }, check: (t, g) => g.bestSquadSync >= 1, prog: (t, g) => [Math.min(1, g.bestSquadSync), 1] },
        { num: 88, id: "sq_sync_4", group: "squad", title: "Đội Hình Hoàn Mỹ (4/4 Sync)", desc: "Kích hoạt trọn vẹn 4/4 ★ SIGNATURE SYNC trong cùng 1 Đội Hình!", reward: { targeted: 12, rings: 1 }, check: (t, g) => g.bestSquadSync >= 4, prog: (t, g) => [Math.min(4, g.bestSquadSync), 4] },
        { num: 89, id: "sq_power_10k", group: "squad", title: "Lực Chiến Cấp Tiểu Đội (10.000+)", desc: "Xây dựng 1 Đội Hình có tổng chỉ số POWER đạt từ 10.000 trở lên.", reward: { targeted: 5, cores: 25 }, check: (t, g) => g.bestSquadPower >= 10000, prog: (t, g) => [Math.min(10000, g.bestSquadPower), 10000] },
        { num: 90, id: "sq_power_20k", group: "squad", title: "Hỏa Lực Hủy Diệt Elmo (20.000+)", desc: "Xây dựng 1 Đội Hình đạt từ 20.000 POWER (hoặc xếp đủ 2 đội hình 4 người).", reward: { targeted: 10, lunchbox: 3 }, check: (t, g) => g.bestSquadPower >= 20000 || g.fullSquadPresets >= 2, prog: (t, g) => [Math.min(20000, g.bestSquadPower), 20000] },

        // --- NHÓM 8 (GỘP CHUNG): 🥚 BÍ MẬT & EASTER EGG (70 THÀNH TỰU ẨN SPOILER: #91 - #160) ---
        // --- PHÂN NHÓM S: BÍ MẬT TƯƠNG TÁC GỐC (#91 - #100) ---
        { num: 91, id: "sec_logo_elmo", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "Còi Tàu Chiến Xa MBV Elmo!", hint: "Thử gõ nhịp liên tục vào huy hiệu chiến xa MBV Elmo trên nóc boong tàu xem điều gì vang lên.", desc: "Bấm liên tiếp 7 lần vào Logo Girls' Frontline 2 / MBV Elmo trên Header.", reward: { targeted: 3, cores: 15 }, check: (t) => t.elmoLogoClicks >= 7, prog: (t) => [Math.min(7, t.elmoLogoClicks), 7] },
        { num: 92, id: "sec_logo_fo4", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "War... War Never Changes!", hint: "Chạm bền bỉ vào biểu tượng vùng đất hoang trên thanh tiêu đề để đánh thức lời phát thanh cổ.", desc: "Bấm liên tiếp 7 lần vào Logo Fallout 4 trên Header.", reward: { lunchbox: 2, cores: 15 }, check: (t) => t.fo4LogoClicks >= 7, prog: (t) => [Math.min(7, t.fo4LogoClicks), 7] },
        { num: 93, id: "sec_poke_mechty", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "Đánh Thức Con Sâu Ngủ", hint: "Có một cô nàng mê ngủ rất ghét bị làm phiền giữa giấc nồng...", desc: "Chọc liên tục vào bé Chibi Mechty (G11) 5 lần đến khi cô nàng càu nhàu đòi ngủ tiếp!", reward: { targeted: 3, cores: 15 }, check: (t) => t.mechtyPokes >= 5, prog: (t) => [Math.min(5, t.mechtyPokes), 5] },
        { num: 94, id: "sec_mayling_5", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "Bóc Lột Sức Lao Động Thợ Máy", hint: "Kỹ sư hậu cần tàu Elmo sẽ không chịu nổi nếu Chỉ huy cứ liên tục đòi ứng thêm tiếp tế.", desc: "Bấm nút Ứng vé Mayling (+10/+10) 5 lần khiến Mayling khóc thét đòi tăng lương!", reward: { targeted: 5, standard: 5 }, check: (t) => t.maylingBegs >= 5, prog: (t) => [Math.min(5, t.maylingBegs), 5] },
        { num: 95, id: "sec_poke_doro", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "Kẻ Đi Lậu Vé Màu Hồng", hint: "Kiên nhẫn trêu chọc sinh vật màu hồng đáng ngờ kia xem nó có lộ bản chất không.", desc: "Chọc vào bé Chibi Doro 10 lần để nghe bản giao hưởng \"Dorororo~!\" và chiêu mộ 1 bản Doro (5★) gốc lên Tàu Elmo!", reward: { targeted: 3, lunchbox: 1, doro: 1 }, check: (t) => t.doroPokes >= 10, prog: (t) => [Math.min(10, t.doroPokes), 10] },
        { num: 96, id: "sec_kw_konami", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "↑↑↓↓←→←→BA — Mã Bất Tử Cổ Điển", hint: "Huyền thoại máy chơi game cổ điển có một mật danh bất tử vang danh trong thanh tìm kiếm.", desc: "Gõ từ khóa bí mật \"konami\" vào ô tìm kiếm Kho Khí Tài.", reward: { targeted: 3, standard: 3 }, check: (t) => t.secretKeywords.includes("konami") },
        { num: 97, id: "sec_kw_war", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "Lời Tiên Tri Năm 2077", hint: "Câu thoại kinh điển mở màn lịch sử hậu tận thế vẫn luôn âm ỉ chờ được gọi tên.", desc: "Gõ từ khóa bí mật \"war never changes\" vào ô tìm kiếm Kho Khí Tài.", reward: { lunchbox: 2, cores: 15 }, check: (t) => t.secretKeywords.includes("war never changes") },
        { num: 98, id: "sec_kw_gugu", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "Gugu Gaga — Em Bé Đất Hoang", hint: "Tiếng kêu ngộ nghĩnh của chú chim cánh cụt dị giới dường như cũng có phản hồi trong kho súng.", desc: "Gõ từ khóa bí mật \"gugu gaga\" vào ô tìm kiếm Kho Khí Tài.", reward: { standard: 3, cores: 15 }, check: (t) => t.secretKeywords.includes("gugu gaga") },
        { num: 99, id: "sec_kw_zako", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "Zako~ Zako~ Bị Khịa Công Khai!", hint: "Một câu trêu chọc tinh nghịch quen thuộc có thể đánh thức bộ đôi thích cà khịa trên tàu.", desc: "Gõ từ khóa bí mật \"zako\" vào ô tìm kiếm Kho Khí Tài.", reward: { targeted: 3, cores: 15 }, check: (t) => t.secretKeywords.includes("zako") },
        { num: 100, id: "sec_dorothy_1pct", group: "easter_egg", subgroup: "Nhóm S · Bí Mật Tương Tác", hidden: true, title: "✨ Huyền Thoại Nữ Thần Thắng Lợi (1% Miracle)", hint: "Trong khoảnh khắc kỳ diệu hiếm hoi, bóng dáng màu hồng kia sẽ hé lộ chân thân Nữ Thần Eden.", desc: "Kích hoạt sự kiện biến hình 1% hiếm gặp ✨ Dorothy (NIKKE: Goddess of Victory) khi mở Hồ Sơ Doro hoặc bấm Chibi Doro!", reward: { targeted: 20, rings: 1 }, check: (t) => Boolean(t.dorothyMiracle) },

        // --- PHÂN NHÓM A: GIAO DIỆN & PHÍM TẮT (ee_01 -> ee_15) ---
        { num: 101, id: "ee_01", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "All You Need (416)", hint: "Gọi đúng danh tính nữ chiến binh tự tin nhất Biệt đội bóng ma trong thanh tìm kiếm.", desc: "Gõ mật ngữ \"416\" hoặc \"klukai\" vào ô tìm kiếm để gọi Klukai's Speed Star drift ngang màn hình.", reward: { targeted: 2, cores: 10 }, check: (t) => t.secretKeywords.includes("416") || t.secretKeywords.includes("klukai") || t.secretKeywords.includes("hk416") },
        { num: 102, id: "ee_02", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Homete! Xoa Đầu Logo ×10", hint: "Tiếp tục vỗ về huy hiệu chiến xa Elmo lâu hơn nữa cho tới khi có chú cún phấn khích chạy ra.", desc: "Xoa (bấm liên tiếp) vào Logo MBV Elmo trên thanh Header đủ 10 lần.", reward: { standard: 2, cores: 10 }, check: (t) => (t.elmoLogoClicks || 0) >= 10, prog: (t) => [Math.min(10, t.elmoLogoClicks || 0), 10] },
        { num: 103, id: "ee_03", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Phí Hoa Hồng 5.000 Caps (UMP ×3)", hint: "Cứ ghé thăm hồ sơ khẩu tiểu liên tủ của đội trưởng bóng ma mãi, coi chừng bị lập hóa đơn đấy.", desc: "Bấm mở xem hồ sơ dòng súng UMP (#280) 3 lần — Leva lập hóa đơn thu phí 5.000 Caps!", reward: { targeted: 2, cores: 10 }, check: (t) => (t.umpClicks || 0) >= 3, prog: (t) => [Math.min(3, t.umpClicks || 0), 3] },
        { num: 104, id: "ee_04", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Konami Code Huyền Thoại", hint: "Đôi tay game thủ lâu năm hẳn vẫn nhớ chuỗi phím định hướng huyền thoại trên bàn phím.", desc: "Bấm tổ hợp phím vật lý ↑ ↑ ↓ ↓ ← → ← → B A trên bàn phím (hoặc nhập mật mã Konami).", reward: { targeted: 2, standard: 2 }, check: (t) => Boolean(t.konamiPhysical) || t.secretKeywords.includes("konami") },
        { num: 105, id: "ee_05", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Dương Quá Săn Đêm (Pin <20% / Sau 0h)", hint: "Kẻ thức khuya canh tàu hoặc chiếc máy sắp cạn năng lượng sẽ nghe thấy lời nhắc nhở đặc biệt.", desc: "Mở Elmo Armory khi pin thiết bị dưới 20% hoặc duyệt web khung giờ sau nửa đêm (00:00–05:00).", reward: { standard: 3, cores: 10 }, check: (t) => Boolean(t.nightOrLowBattery) },
        { num: 106, id: "ee_06", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Bắt Dính Cục Hồng Doro!", hint: "Đôi mắt tinh tường hãy tóm gọn sinh vật màu hồng đang lướt vút ngang màn hình!", desc: "Bấm trúng cục hồng Doro đội mũ sắt đang phóng ngang màn hình trong Cutscene Doro Dash!", reward: { targeted: 3, lunchbox: 1 }, check: (t) => (t.doroCaught || 0) >= 1 },
        { num: 107, id: "ee_07", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Gỡ Mìn Cutie Bằng... Chuột!", hint: "Cẩn thận món quà nổ nhỏ xinh có chiếc nơ đặt lén dưới góc màn hình — dám chạm thử không?", desc: "Bấm kích nổ quả Mìn Cutie (Landmine Girl) của Basti (Mk23) rơi ở góc phải dưới màn hình!", reward: { targeted: 3, cores: 15 }, check: (t) => (t.mineDetonated || 0) >= 1 },
        { num: 108, id: "ee_08", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Cuộn Trang Tốc Độ Ánh Sáng (<2s)", hint: "Lao vút một mạch từ đỉnh xuống đáy trang thật chóng mặt xem ai đánh rơi đồ nghề.", desc: "Cuộn một mạch từ đỉnh xuống đáy trang dưới 2 giây khiến cờ-lê và bình rượu gạo Mayling lăn lóc!", reward: { standard: 2, cores: 10 }, check: (t) => Boolean(t.fastScrollDone) },
        { num: 109, id: "ee_09", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Cư Dân Thường Trú Tàu Elmo (30p)", hint: "Chỉ huy gắn bó lâu dài trên boong tàu Elmo sẽ sớm được cấp thẻ cư dân thường trực.", desc: "Gắn bó duyệt Kho Khí Tài / Gacha / Chính Truyện tích lũy đủ 30 phút hoạt động.", reward: { targeted: 4, cores: 20 }, check: (t) => (t.activeSeconds || 0) >= 1800, prog: (t) => [Math.min(30, Math.floor((t.activeSeconds || 0) / 60)), 30] },
        { num: 110, id: "ee_10", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Mật Ngữ Ngoài Hành Tinh", hint: "Thử gõ một đoạn mật ngữ rối rắm dài ngoằng chẳng hề tồn tại trong kho khí tài xem sao.", desc: "Gõ chuỗi tìm kiếm vô nghĩa dài hơn 15 ký tự trả về đúng 0 khí tài phù hợp.", reward: { standard: 2, cores: 5 }, check: (t) => Boolean(t.gibberishSearch) },
        { num: 111, id: "ee_11", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Test Độ Bền Switch Chuột (×10/3s)", hint: "Thử độ bền nút chuột bằng cách bấm dồn dập thật nhanh vào cùng một hồ sơ súng.", desc: "Click liên tiếp vào cùng một thẻ khí tài 10 lần trong vòng 3 giây.", reward: { standard: 2, cores: 10 }, check: (t) => Boolean(t.cardSpam10) },
        { num: 112, id: "ee_12", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Ngủ Gật Giữa Ca Trực (3 Phút Idle)", hint: "Hãy thử buông chuột đứng yên thật lâu, có ai đó sẽ tranh thủ mang chăn ra ngủ ké.", desc: "Để yên trang không thao tác trong 3 phút để đón Hộp Ngủ của Mechty trồi lên!", reward: { targeted: 2, cores: 10 }, check: (t) => Boolean(t.idle3Min) },
        { num: 113, id: "ee_13", group: "easter_egg", subgroup: "Nhóm A · Biệt Đội Sói DEFY", hidden: true, title: "Mắt Thần Sói Bạc", hint: "Kẻ tò mò mở công cụ soi mã nguồn trình duyệt sẽ bị ánh mắt sói bạc của Biệt Đội DEFY bắt tại trận.", desc: "Bấm phím F12 Inspect trên bàn phím — Koleda (AK-12 · Biệt Đội Sói DEFY) lập tức mở Mắt Thần Sói Bạc tóm gọn Chỉ huy đang soi mã nguồn!", reward: { targeted: 2, cores: 10 }, check: (t) => Boolean(t.f12Pressed) },
        { num: 114, id: "ee_14", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Giờ Trà Chiều Café Zucchero", hint: "Ghé tàu Elmo đúng vào những khung giờ nghỉ trưa hay trà chiều ấm áp để nghe mùi hương Café Zucchero.", desc: "Ghé thăm Elmo Armory đúng khung giờ trà (12:00–13:00 hoặc 15:00–16:00).", reward: { standard: 2, cores: 10 }, check: (t) => Boolean(t.teaTimeVisit) },
        { num: 115, id: "ee_15", group: "easter_egg", subgroup: "Nhóm A · Giao diện & Phím tắt", hidden: true, title: "Thẩm Định Siêu Tốc (4 Súng / 5s)", hint: "Chớp mắt duyệt qua liên tiếp nhiều hồ sơ khí tài khác nhau với tốc độ kiểm kê thần tốc.", desc: "Mở xem liên tiếp 4 hồ sơ vũ khí khác nhau trong vòng 5 giây.", reward: { targeted: 2, cores: 10 }, check: (t) => Boolean(t.rapid4Weapons) },

        // --- PHÂN NHÓM B: BÁCH KHOA KHÍ TÀI (ee_16 -> ee_30) ---
        { num: 116, id: "ee_16", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Kraut Space Magic (HK G11)", hint: "Tìm đến khẩu súng trường không vỏ đạn Đức nổi danh là phép màu cơ khí không gian.", desc: "Mở hồ sơ cỗ máy đồng hồ cơ khí Đức #58 Heckler & Koch G11.", reward: { standard: 2, cores: 10 }, check: (t) => hasAny(t.viewedWeapons, [58]) },
        { num: 117, id: "ee_17", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Bóng Ma SOCOM (HK Mark 23)", hint: "Mở hồ sơ khẩu lục đặc nhiệm gắn giảm thanh từng đi cùng điệp viên huyền thoại lẫn cô nàng đặt mìn.", desc: "Mở hồ sơ khẩu lục tác chiến đặc nhiệm #1 HK Mark 23 & USP của Solid Snake & Basti.", reward: { standard: 2, cores: 10 }, check: (t) => hasAny(t.viewedWeapons, [1]) },
        { num: 118, id: "ee_18", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Thần Sấm Anti-Tank 1918–2026", hint: "Đối chiếu những khẩu đại pháo bắn tỉa chống tăng xuyên thời đại từ thế chiến tới hiện đại.", desc: "Mở cả #219 Tankgewehr M1918 và #132 NTW-20 (hoặc #82 Barrett M82).", reward: { targeted: 2, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [219]) && hasAny(t.viewedWeapons, [132, 82]) },
        { num: 119, id: "ee_19", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Tiếng \"PING!\" Vang Vọng Lịch Sử", hint: "Tìm lại cặp đôi súng trường Mỹ cổ điển gắn liền với tiếng kẹp đạn ngân vang lịch sử.", desc: "Mở hồ sơ bộ đôi nhà Springfield kinh điển #79 M1 Garand và #133 M1 Carbine.", reward: { standard: 2, cores: 10 }, check: (t) => hasAll(t.viewedWeapons, [79, 133]) },
        { num: 120, id: "ee_20", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Đạo Cao Bồi Big Iron Mojave", hint: "Khám phá cặp lục ổ quay biểu tượng của những gã cao bồi sa mạc Mojave.", desc: "Mở cả hai khẩu lục ổ quay huyền thoại #194 Cattleman Revolver và #199 Ranger Sequoia.", reward: { lunchbox: 1, cores: 10 }, check: (t) => hasAll(t.viewedWeapons, [194, 199]) },
        { num: 121, id: "ee_21", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Kho Khí Tài H.I.D.E. 404", hint: "Duyệt đủ bộ khí tài gắn liền với những bóng ma mang mật danh khuyết số.", desc: "Mở trọn bộ 4 khẩu đại diện Biệt đội 404: #279 HK416, #280 UMP, #58 G11 và #286 G36K.", reward: { targeted: 3, cores: 20 }, check: (t) => hasAll(t.viewedWeapons, [279, 280, 58, 286]), prog: (t) => [countIn(t.viewedWeapons, [279, 280, 58, 286]), 4] },
        { num: 122, id: "ee_22", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Bảo Tàng Đồ Cổ Thế Chiến", hint: "Ghé thăm nhiều cổ vật chiến tranh lừng danh từ hai cuộc đại chiến thế giới.", desc: "Mở ít nhất 3 khẩu kinh điển Thế chiến (#112 Mauser C96, #255 Luger, #131 PPSh-41, #130 Suomi, #107 M1911, #80 Mosin).", reward: { standard: 3, cores: 15 }, check: (t) => countIn(t.viewedWeapons, [112, 255, 131, 130, 107, 80]) >= 3, prog: (t) => [Math.min(3, countIn(t.viewedWeapons, [112, 255, 131, 130, 107, 80])), 3] },
        { num: 123, id: "ee_23", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Kiếm Sĩ Công Nghệ Cao (⚔️ Cận Chiến)", hint: "Khám phá sâu hơn bộ sưu tập vũ khí giáp lá cà sắc bén trong kho khí tài.", desc: "Mở xem ít nhất 5 món vũ khí trong hạng mục ⚔️ Cận Chiến mới nạp.", reward: { targeted: 2, cores: 15 }, check: (t) => (t.viewedMeleeIds || []).length >= 5, prog: (t) => [Math.min(5, (t.viewedMeleeIds || []).length), 5] },
        { num: 124, id: "ee_24", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Cưa Xích & Lửa Hồng Đất Hoang", hint: "Tìm đến những lưỡi cưa gầm rú và thanh kiếm rực lửa khét tiếng nơi vùng đất hoang.", desc: "Mở ít nhất 2 trong 3 món cận chiến Fallout trứ danh: #338 Ripper, #339 Chainsaw, #347 Shishkebab.", reward: { lunchbox: 1, cores: 15 }, check: (t) => countIn(t.viewedWeapons, [338, 339, 347]) >= 2, prog: (t) => [Math.min(2, countIn(t.viewedWeapons, [338, 339, 347])), 2] },
        { num: 125, id: "ee_25", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Thanh Long Kiếm Đạo (#369)", hint: "Tìm kiếm thanh katana ánh sáng công nghệ cao nằm tận cùng danh mục cận chiến.", desc: "Mở hồ sơ món cận chiến cuối bảng #369 AE-86 Seiryuu Beam Katana (hoặc #349 Laser Sword / #350 Plasma Katana).", reward: { targeted: 2, cores: 10 }, check: (t) => hasAny(t.viewedWeapons, [369, 349, 350]) },
        { num: 126, id: "ee_26", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Thực Tế Hay Giả Tưởng?", hint: "Thử thu hẹp bộ lọc vũ trụ để tách riêng những mẫu khí tài mang hơi thở đời thực.", desc: "Bấm bộ lọc Vũ trụ mới 'Đời thực / Khác' (default) trên thanh Kho Khí Tài.", reward: { standard: 2, cores: 5 }, check: (t) => t.filteredUniverses.includes("default") },
        { num: 127, id: "ee_27", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Chạm Trán Cọc Khoan Sinbreaker", hint: "Chạm trán một trong những siêu vũ khí công phá giáp nặng đủ sức rung chuyển màn hình.", desc: "Mở 1 trong 3 siêu vũ khí phá giáp kích hoạt Cutscene Sinbreaker (#265 4-Bore, #132 NTW-20, #142 6P62).", reward: { targeted: 2, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [265, 132, 142]) },
        { num: 128, id: "ee_28", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Kỹ Sư Vũ Khí Năng Lượng", hint: "Thẩm định thêm những món vũ khí bắn tia năng lượng tối tân trong bách khoa.", desc: "Mở thẩm định ít nhất 3 món vũ khí Năng lượng (Laser / Plasma / Gauss / Holorifle).", reward: { standard: 3, cores: 10 }, check: (t) => (t.viewedEnergyIds || []).length >= 3, prog: (t) => [Math.min(3, (t.viewedEnergyIds || []).length), 3] },
        { num: 129, id: "ee_29", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Tâm Sự Đêm Khuya Với Bé Chibi", hint: "Chăm chỉ trò chuyện cùng các bé chibi đáng yêu ngay trong khung bình luận hồ sơ súng.", desc: "Bấm vào bé Chibi (hoặc nút 👤 mở Hồ Sơ) trong khung hội thoại Hồ Sơ Vũ Khí đủ 5 lần.", reward: { standard: 2, cores: 10 }, check: (t) => (t.chibiDetailClicks || 0) >= 5, prog: (t) => [Math.min(5, t.chibiDetailClicks || 0), 5] },
        { num: 130, id: "ee_30", group: "easter_egg", subgroup: "Nhóm B · Bách Khoa Khí Tài", hidden: true, title: "Hệ Soi Ảnh Bìa Mod Nexus", hint: "So sánh qua lại giữa ảnh nguyên mẫu thực tế và ảnh trong bản mod nhiều lần để soi từng chi tiết.", desc: "Gạt nút chuyển đổi ảnh Nguyên mẫu ↔ Bìa Mod trong Hồ Sơ Khí Tài đủ 3 lần.", reward: { standard: 2, cores: 10 }, check: (t) => (t.modSwitchClicks || 0) >= 3, prog: (t) => [Math.min(3, t.modSwitchClicks || 0), 3] },

        // --- PHÂN NHÓM C: CHIÊU MỘ & ĐỘI HÌNH (ee_31 -> ee_45) ---
        { num: 131, id: "ee_31", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Mật Mã Xưởng 404/404/404/230", hint: "Vận hành buồng chế tạo với một công thức tài nguyên huyền thoại gắn liền cùng biệt đội bóng ma.", desc: "Khởi chạy buồng chế tạo Doll với đúng công thức huyền thoại 404/404/404/230!", reward: { targeted: 2, dummyCores: 10 }, check: (t) => Boolean(t.prod404Done) },
        { num: 132, id: "ee_32", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Thợ Rèn Lò Hạng Nặng", hint: "Chuyển sang dây chuyền đúc nặng tốn kém hơn trong xưởng để đón những cỗ máy uy lực.", desc: "Khởi chạy ít nhất 1 lượt Chế Tạo Hạng Nặng trong Xưởng Chế Tạo Doll.", reward: { targeted: 2, dummyCores: 15 }, check: (t) => (t.heavyProdCount || 0) >= 1 },
        { num: 133, id: "ee_33", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Săn Doll Độc Quyền Của Xưởng", hint: "Đúc thành công một trong những T-Doll đặc biệt chỉ xuất hiện ở lò chế tạo hạng nặng.", desc: "Sở hữu Papasha hoặc Balthilde thông qua Xưởng Chế Tạo Hạng Nặng.", reward: { targeted: 4, dummyCores: 15 }, check: (t, g) => Boolean((g.ownedDolls["gfl2_papasha"] || 0) > 0 || (g.ownedDolls["doll_balthilde"] || 0) > 0) },
        { num: 134, id: "ee_34", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Chuyến Tàu Có Kẻ Đi Lậu Vé", hint: "Chiêu mộ bằng được vị khách màu hồng đi lậu vé lên chiến xa Elmo.", desc: "Sở hữu Doro (5★) qua tỷ lệ ẩn 1% trong Vault-Tec Lunchbox hoặc thành tựu chọc Doro.", reward: { targeted: 3, lunchbox: 1 }, check: (t, g) => Boolean((g.ownedDolls["doll_doro"] || 0) > 0) },
        { num: 135, id: "ee_35", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Cố Vấn Xác Suất (Monte Carlo 10K)", hint: "Thử chạy mô phỏng xác suất tích vé trước khi quyết định xuống tay chiêu mộ.", desc: "Mở 🧮 Pull Planner và chạy mô phỏng 10.000 kịch bản tích vé GFL2 ít nhất 1 lần.", reward: { standard: 2, cores: 10 }, check: (t) => (t.plannerRuns || 0) >= 1 },
        { num: 136, id: "ee_36", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Lên Sàn ⚔️ Đọ Nhân Phẩm", hint: "Đặt nhân phẩm của bản thân lên bàn cân đối chiếu cùng dữ liệu chiến trường thật.", desc: "Import dữ liệu Game Thật (hoặc bấm 🧪 Nạp dữ liệu mẫu để xem thử) trong tab Đọ Nhân Phẩm.", reward: { targeted: 2, cores: 10 }, check: (t) => (t.clashImports || 0) >= 1 },
        { num: 137, id: "ee_37", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Vò Rượu Gạo Của Mayling", hint: "Liên tục trêu chọc hoặc đòi tiếp tế từ cô thợ máy vất vả nhất tàu Elmo.", desc: "Chọc bé Mayling hoặc xin Mayling ứng vé tổng cộng 5 lần khiến cờ-lê & bình rượu lăn ngang màn hình!", reward: { targeted: 2, standard: 2 }, check: (t) => ((t.maylingPokes || 0) + (t.maylingBegs || 0)) >= 5, prog: (t) => [Math.min(5, (t.maylingPokes || 0) + (t.maylingBegs || 0)), 5] },
        { num: 138, id: "ee_38", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Tướng Quân Bàn Cờ 4×4", hint: "Sắp xếp và điều động lại vị trí các chiến hữu trên sa bàn chiến thuật thu nhỏ.", desc: "Kéo thả hoặc di chuyển vị trí nhân vật trên bàn cờ chiến thuật 4×4 ít nhất 3 lần.", reward: { standard: 3, cores: 10 }, check: (t) => (t.squadMoves || 0) >= 3, prog: (t) => [Math.min(3, t.squadMoves || 0), 3] },
        { num: 139, id: "ee_39", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Đạo Diễn Sân Khấu Elmo", hint: "Thay đổi nhiều phông nền chiến trường khác nhau cho sân khấu đội hình.", desc: "Đổi phông nền sân khấu 3D Đội Hình sang ít nhất 3 bối cảnh khác nhau.", reward: { standard: 2, cores: 10 }, check: (t) => (t.squadBgs || []).length >= 3, prog: (t) => [Math.min(3, (t.squadBgs || []).length), 3] },
        { num: 140, id: "ee_40", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Đọc Lời Thề Song Ngữ [VI/EN]", hint: "Lắng nghe và chuyển đổi song ngữ những câu thoại tâm tình trong hồ sơ nhân vật.", desc: "Chuyển nút ngôn ngữ [VI/EN] trong Hồ Sơ Nhân Vật để thưởng thức câu thoại bản gốc & bản dịch Việt.", reward: { standard: 2, cores: 10 }, check: (t, g) => (t.oathLangToggles || 0) >= 1 || g.oathCount >= 1 },
        { num: 141, id: "ee_41", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Chuyên Gia Rã Phế Liệu 2077", hint: "Chăm chỉ tái chế phế liệu vùng đất hoang để thu về tài nguyên hữu ích.", desc: "Rã phế liệu Fallout 4 lấy Mảnh Tái Cấu Trúc ít nhất 3 lần.", reward: { lunchbox: 1, cores: 15 }, check: (t) => (t.dismantleCount || 0) >= 3, prog: (t) => [Math.min(3, t.dismantleCount || 0), 3] },
        { num: 142, id: "ee_42", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Giám Đốc Nhân Sự Griffin & Elmo", hint: "Dành thời gian mở xem hồ sơ của thật nhiều T-Doll khác nhau trong sổ sưu tầm.", desc: "Mở chiêm ngưỡng Hồ Sơ ít nhất 10 T-Doll khác nhau trong Sổ Sưu Tầm.", reward: { standard: 3, cores: 15 }, check: (t) => t.viewedDolls.length >= 10, prog: (t) => [Math.min(10, t.viewedDolls.length), 10] },
        { num: 143, id: "ee_43", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Hiệu Chuẩn Vũ Khí Bậc R3+", hint: "Tinh chỉnh hiệu chuẩn một khẩu vũ khí lên bậc cao hơn trong kho trang bị.", desc: "Nâng cấp Calibration ít nhất 1 khẩu vũ khí lên bậc R3 trở lên.", reward: { targeted: 3, cores: 15 }, check: (t, g) => (g.maxWeaponLvl || 1) >= 3, prog: (t, g) => [Math.min(3, g.maxWeaponLvl || 1), 3] },
        { num: 144, id: "ee_44", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Khách VIP Trading Post", hint: "Trở thành khách hàng quen thuộc thường xuyên trao đổi vật phẩm tại trạm giao dịch.", desc: "Giao dịch đổi vật phẩm tại Trading Post ít nhất 5 lần.", reward: { standard: 3, cores: 15 }, check: (t) => (t.shopBuys || 0) >= 5, prog: (t) => [Math.min(5, t.shopBuys || 0), 5] },
        { num: 145, id: "ee_45", group: "easter_egg", subgroup: "Nhóm C · Chiêu Mộ & Đội Hình", hidden: true, title: "Đội Hình Cộng Hưởng Tinh Nhuệ", hint: "Hoàn thiện một đội hình đầy đủ với nhiều cặp cộng hưởng vũ khí trấn phái ăn ý.", desc: "Xếp đủ 4 nhân vật vào Đội Hình với ít nhất 2 vị trí kích hoạt ★ Signature Sync.", reward: { targeted: 4, cores: 20 }, check: (t, g) => g.bestSquadFilled >= 4 && g.bestSquadSync >= 2, prog: (t, g) => [Math.min(2, g.bestSquadSync || 0), 2] },

        // --- PHÂN NHÓM D: TRUYỆN, PIP-RADIO & LORE (ee_46 -> ee_60) ---
        { num: 146, id: "ee_46", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "DJ Boong Tàu Elmo", hint: "Bật chiếc đài phát thanh đa vũ trụ trên boong tàu Elmo lên nghe thử một bản nhạc.", desc: "Mở trình phát nhạc đa vũ trụ Elmo Pip-Radio (#pipRadioModal) lần đầu tiên.", reward: { standard: 2, cores: 10 }, check: (t) => (t.radioOpens || 0) >= 1 },
        { num: 147, id: "ee_47", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Đài Phát Thanh Xuyên Vũ Trụ", hint: "Vặn núm dò sóng chuyển qua lại giữa nhiều tần số phát thanh khác nhau.", desc: "Chuyển nghe ít nhất 3 kênh Radio khác nhau trong Elmo Pip-Radio.", reward: { standard: 3, cores: 10 }, check: (t) => (t.radioChannels || []).length >= 3, prog: (t) => [Math.min(3, (t.radioChannels || []).length), 3] },
        { num: 148, id: "ee_48", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Đĩa Nhạc Mang Từ Nhà (Local PC)", hint: "Thử nạp trực tiếp một bản nhạc yêu thích từ thiết bị cá nhân vào danh sách phát riêng.", desc: "Dùng nút 📂 Nạp nhạc cục bộ (.mp3/.ogg) để đưa nhạc từ máy PC vào Custom Playlist.", reward: { targeted: 2, cores: 15 }, check: (t) => (t.radioLocalLoads || 0) >= 1 },
        { num: 149, id: "ee_49", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Vòng Lặp Bất Tận (Loop / Shuffle)", hint: "Đổi chế độ lặp lại hoặc phát ngẫu nhiên ngay trên bảng điều khiển đài phát thanh.", desc: "Chuyển đổi chế độ phát (Loop List / Loop 1 bài / Shuffle) trong Elmo Pip-Radio.", reward: { standard: 2, cores: 5 }, check: (t) => (t.radioModeSwitches || 0) >= 1 },
        { num: 150, id: "ee_50", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Học Viện Cận Chiến & Gun Fact", hint: "Đọc thêm các tập ngoại truyện về vũ khí cận chiến hoặc kiến thức súng đạn trên tàu.", desc: "Mở đọc ít nhất 1 tập Elmo Melee Fact (M1–M7) hoặc tối thiểu 3 tập Ngoại Truyện Elmo.", reward: { standard: 3, cores: 10 }, check: (t) => t.readGunFactEps.some((e) => /^melee|^m[1-7]/i.test(String(e))) || t.readGunFactEps.length >= 3, prog: (t) => [Math.min(3, t.readGunFactEps.length), 3] },
        { num: 151, id: "ee_51", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Bóng Ma Thị Trấn Covenant & Cambridge", hint: "Tiến xa hơn trên hành trình Chính Truyện hướng tới những thị trấn bí ẩn vùng Bắc Commonwealth.", desc: "Hoàn thành Ngoại Chương 2.5 hoặc Chương 3 Chính Truyện Light Novel (hoặc đã hoàn thành ≥3 chặng LN).", reward: { targeted: 3, lunchbox: 1 }, check: (t, g) => Boolean(g.lnClaimed["2.5"] || g.lnClaimed["3"]) || t.lnChaptersDone.includes("2.5") || t.lnChaptersDone.includes("3") || t.lnChaptersDone.length >= 3 },
        { num: 152, id: "ee_52", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Mật Lệnh Tối Cao (TGM)", hint: "Một câu lệnh bất tử ngắn gọn quen thuộc của dòng game đất hoang vẫn còn tác dụng trong thanh tìm kiếm.", desc: "Nhập từ khóa bí mật \"tgm\" kích hoạt bảng điều khiển God Mode của Chỉ huy.", reward: { standard: 2, cores: 10 }, check: (t) => t.secretKeywords.includes("tgm") },
        { num: 153, id: "ee_53", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Thám Tử Đất Hoang Commonwealth", hint: "Mở đọc hồ sơ nhiều cư dân và sinh vật bản địa khác nhau trong Chính Truyện.", desc: "Mở xem hồ sơ ít nhất 5 nhân vật NPC Fallout 4 khác nhau trong Chính Truyện.", reward: { lunchbox: 1, cores: 15 }, check: (t) => t.viewedNpcs.length >= 5, prog: (t) => [Math.min(5, t.viewedNpcs.length), 5] },
        { num: 154, id: "ee_54", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Chiến Lược Gia Bản Đồ Pip-Boy", hint: "Thường xuyên mở tấm bản đồ hành quân để nắm rõ địa hình vùng đất hoang.", desc: "Mở Bản Đồ Hành Quân Bắc Commonwealth (#lnMapModal) ít nhất 2 lần.", reward: { standard: 2, cores: 10 }, check: (t) => (t.mapOpened || 0) >= 2, prog: (t) => [Math.min(2, t.mapOpened || 0), 2] },
        { num: 155, id: "ee_55", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Nhà Sưu Tập Holotape Cổ", hint: "Lắng nghe nhiều cuộn băng ký ức âm thanh ẩn giấu dọc theo các hồi Chính Truyện.", desc: "Bấm phát Voice Chip / Holotape trong Chính Truyện ít nhất 3 lần.", reward: { standard: 2, cores: 10 }, check: (t) => (t.holotapePlayed || 0) >= 3, prog: (t) => [Math.min(3, t.holotapePlayed || 0), 3] },
        { num: 156, id: "ee_56", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Nhà Phê Bình Điện Ảnh Elmo (3/8)", hint: "Tình cờ bắt gặp nhiều phân cảnh đặc biệt sống động diễn ra ngay trên màn hình.", desc: "Kích hoạt và chiêm ngưỡng ít nhất 3 trong 8 Special Cutscenes độc quyền trên trang!", reward: { targeted: 2, cores: 15 }, check: (t) => (t.cutscenesSeen || []).length >= 3, prog: (t) => [Math.min(3, (t.cutscenesSeen || []).length), 3] },
        { num: 157, id: "ee_57", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Đạo Diễn Special Cutscenes (5/8)", hint: "Chứng kiến gần trọn bộ các phân cảnh tương tác bất ngờ ẩn giấu khắp trang web.", desc: "Kích hoạt ít nhất 5 trong 8 Special Cutscenes trên Elmo Armory!", reward: { targeted: 4, cores: 20 }, check: (t) => (t.cutscenesSeen || []).length >= 5, prog: (t) => [Math.min(5, (t.cutscenesSeen || []).length), 5] },
        { num: 158, id: "ee_58", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Chuyên Gia Giải Mã Mật Ngữ", hint: "Giải mã liên tiếp nhiều mật ngữ bí mật khác nhau giấu trong ô tìm kiếm.", desc: "Kích hoạt ít nhất 4 từ khóa bí mật khác nhau trong ô tìm kiếm Kho Khí Tài.", reward: { targeted: 3, cores: 15 }, check: (t) => t.secretKeywords.length >= 4, prog: (t) => [Math.min(4, t.secretKeywords.length), 4] },
        { num: 159, id: "ee_59", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "Thợ Săn Trứng Phục Sinh (20/70)", hint: "Kiên trì săn lùng và mở khóa thật nhiều bí mật ẩn giấu trên khắp chiến xa Elmo.", desc: "Mở khóa thành công 20 thành tựu thuộc nhóm Bí Mật & Easter Egg!", reward: { targeted: 5, lunchbox: 2 }, check: () => countUnlockedEasterEggs(["ee_59", "ee_60"]) >= 20, prog: () => [Math.min(20, countUnlockedEasterEggs(["ee_59", "ee_60"])), 20] },
        { num: 160, id: "ee_60", group: "easter_egg", subgroup: "Nhóm D · Truyện, Pip-Radio & Lore", hidden: true, title: "👑 Bậc Thầy Bí Mật & Easter Egg (40/70)", hint: "Chinh phục phần lớn mọi bí mật và trứng phục sinh để chứng minh đẳng cấp Chỉ huy huyền thoại.", desc: "Mở khóa ít nhất 40 / 70 thành tựu trong nhóm Bí Mật & Easter Egg — Thưởng cực khủng!", reward: { targeted: 10, rings: 1 }, check: () => countUnlockedEasterEggs(["ee_60"]) >= 40, prog: () => [Math.min(40, countUnlockedEasterEggs(["ee_60"])), 40] },

        // =====================================================================
        // --- NHÓM 10: 🔫 COMBO SÚNG (15 THÀNH TỰU BỘ SƯU TẬP: combo_01 -> combo_15) ---
        // Mở khóa khi sở hữu đủ bộ trong Sổ Sưu Tầm Gacha HOẶC đã mở hồ sơ / đánh dấu ★ Loadout đủ bộ!
        // =====================================================================
        { num: 161, id: "combo_01", group: "weapon_combo", title: "Di Sản Browning", desc: "Sở hữu (hoặc mở hồ sơ / đánh dấu ★ Loadout) trọn bộ kiệt tác John Browning: M1911 (#107) + Hi-Power (#5) + M1897 (#111) + M1918 BAR (#64) hoặc M2HB (#106).", reward: { targeted: 3, cores: 15 }, check: (t, g) => hasComboSet(t, g, [107, 5, 111, [64, 106]]), prog: (t, g) => progComboSet(t, g, [107, 5, 111, [64, 106]]) },
        { num: 162, id: "combo_02", group: "weapon_combo", title: "Bộ Tam Sát 12.7mm Mojave", desc: "Hoàn thiện tam sát cỡ đạn 12.7mm New Vegas: 12.7mm Pistol (#19) + 12.7mm SMG (#42) + 12.7mm Carbine (#101).", reward: { targeted: 3, lunchbox: 1 }, check: (t, g) => hasComboSet(t, g, [19, 42, 101]), prog: (t, g) => progComboSet(t, g, [19, 42, 101]) },
        { num: 163, id: "combo_03", group: "weapon_combo", title: "Đồng Hồ Thụy Sĩ Đủ Bộ", desc: "Thu thập trọn 4 biến thể dòng trường Thụy Sĩ: SIG SG 550 (#160) + SG 551 (#221) + SG 552 (#292) + SG 553 (#293).", reward: { targeted: 3, cores: 15 }, check: (t, g) => hasComboSet(t, g, [160, 221, 292, 293]), prog: (t, g) => progComboSet(t, g, [160, 221, 292, 293]) },
        { num: 164, id: "combo_04", group: "weapon_combo", title: "Kèo Chiến Tranh Mùa Đông", desc: "Đủ cặp kỳ phùng địch thủ tiểu liên băng trống: Suomi KP-31 (#130) + PPSh-41 (#131).", reward: { standard: 3, cores: 15 }, check: (t, g) => hasComboSet(t, g, [130, 131]), prog: (t, g) => progComboSet(t, g, [130, 131]) },
        { num: 165, id: "combo_05", group: "weapon_combo", title: "Kho Đạn Biệt Đội Sói", desc: "Hoàn chỉnh kho vũ khí Nga tinh nhuệ của DEFY: AK-12 Zenit (#127) + AN-94 (#128) + AKM (#70 / #198) + RSh-12 (#134).", reward: { targeted: 4, cores: 20 }, check: (t, g) => hasComboSet(t, g, [127, 128, [70, 198], 134]), prog: (t, g) => progComboSet(t, g, [127, 128, [70, 198], 134]) },
        { num: 166, id: "combo_06", group: "weapon_combo", title: "Huyết Thống AR Team", desc: "Quy tụ đủ 4 nòng cốt họ AR: M4A1 (#282) + M16A1 (#59) + Mk 12 SPR (#67) + Colt 9mm SMG (#60).", reward: { targeted: 4, dummyCores: 15 }, check: (t, g) => hasComboSet(t, g, [282, 59, 67, 60]), prog: (t, g) => progComboSet(t, g, [282, 59, 67, 60]) },
        { num: 167, id: "combo_07", group: "weapon_combo", title: "Đại Chiến PDW Của Cheeta", desc: "Đủ tứ đại PDW xuyên giáp: HK MP7 (#123) + FN P90 (#28) + CBJ-MS (#29) + Honey Badger (#281).", reward: { targeted: 3, cores: 20 }, check: (t, g) => hasComboSet(t, g, [123, 28, 29, 281]), prog: (t, g) => progComboSet(t, g, [123, 28, 29, 281]) },
        { num: 168, id: "combo_08", group: "weapon_combo", title: "Nửa Thế Kỷ Súng Lục Đức", desc: "Hoàn thành chuỗi tiến hóa súng lục Đức: Borchardt C93 (#136) + Luger P08 (#255) + Walther P.38 (#211).", reward: { standard: 3, cores: 15 }, check: (t, g) => hasComboSet(t, g, [136, 255, 211]), prog: (t, g) => progComboSet(t, g, [136, 255, 211]) },
        { num: 169, id: "combo_09", group: "weapon_combo", title: "Hội Sát Thủ Cận Âm 9×39mm", desc: "Đủ 4 sát thủ giảm thanh cận âm 9×39mm: OTs-14 Groza (#126) + AS Val (#208) + VSS Vintorez (#209) + AMB-17 (#140).", reward: { targeted: 4, cores: 20 }, check: (t, g) => hasComboSet(t, g, [126, 208, 209, 140]), prog: (t, g) => progComboSet(t, g, [126, 208, 209, 140]) },
        { num: 170, id: "combo_10", group: "weapon_combo", title: "Tam Đại Katana Công Nghệ", desc: "Đủ bộ ba thanh kiếm tương lai hạng Cận Chiến: CyberOut 77 Katana (#324) + Plasma Katana (#350) + AE-86 Seiryuu Beam Katana (#369).", reward: { targeted: 3, cores: 20 }, check: (t, g) => hasComboSet(t, g, [324, 350, 369]), prog: (t, g) => progComboSet(t, g, [324, 350, 369]) },
        { num: 171, id: "combo_11", group: "weapon_combo", title: "Hội Bắn Quẹt .22 Của Colphne", desc: "Thu thập bộ tứ xả đạn .22LR vui nhộn: Ruger 10/22 (#97) + Calico M100 (#35) + American 180 (#220) + .22 Pistol Pack (#22 / #23).", reward: { standard: 4, cores: 15 }, check: (t, g) => hasComboSet(t, g, [97, 35, 220, [22, 23]]), prog: (t, g) => progComboSet(t, g, [97, 35, 220, [22, 23]]) },
        { num: 172, id: "combo_12", group: "weapon_combo", title: "Câu Lạc Bộ Đại Bác Bẻ Vai", desc: "Đủ 5 khẩu pháo chống tăng & săn voi hạng nặng: NTW-20 (#132) + PTRD-41 (#81) + Barrett M82 (#82) + 4-Bore (#265) + KATT-AMR (#317).", reward: { targeted: 5, lunchbox: 2 }, check: (t, g) => hasComboSet(t, g, [132, 81, 82, 265, 317]), prog: (t, g) => progComboSet(t, g, [132, 81, 82, 265, 317]) },
        { num: 173, id: "combo_13", group: "weapon_combo", title: "Huyền Thoại Sa Mạc Mojave", desc: "Hội tụ 5 bảo vật biểu tượng Fallout: New Vegas: Riot Shotgun (#55) + That Gun (#20) + Bozar (#177) + China Lake (#290) + Holorifle (#291).", reward: { targeted: 5, lunchbox: 2 }, check: (t, g) => hasComboSet(t, g, [55, 20, 177, 290, 291]), prog: (t, g) => progComboSet(t, g, [55, 20, 177, 290, 291]) },
        { num: 174, id: "combo_14", group: "weapon_combo", title: "Đại Gia Đình Nhà Mossberg", desc: "Sưu tập trọn 4 đời shotgun bơm trứ danh nhà Mossberg: Mossberg 500 (#44) + Maverick 88 (#51) + Bryson 800 (#320) + Bryson 890 (#321).", reward: { targeted: 3, cores: 15 }, check: (t, g) => hasComboSet(t, g, [44, 51, 320, 321]), prog: (t, g) => progComboSet(t, g, [44, 51, 320, 321]) },
        { num: 175, id: "combo_15", group: "weapon_combo", title: "Bảo Tàng Kỳ Quan Ngược", desc: "Hoàn thành bộ ba kỳ dị nhất Kho Elmo: MBA Gyrojet Mark I (#288) + Hi-Point JXP 10 (#119) + The Scrap Revolver (#25).", reward: { targeted: 3, lunchbox: 1 }, check: (t, g) => hasComboSet(t, g, [288, 119, 25]), prog: (t, g) => progComboSet(t, g, [288, 119, 25]) },

        // =====================================================================
        // --- V3.6 MỞ RỘNG: MÙA 6 TẬP 42 THÉP BẮC CỰC & CHƯƠNG 4 MINUTEMEN (#176 -> #190) ---
        // =====================================================================
        { num: 176, id: "v36_arctic_steel", group: "weapon_combo", title: "Thép Bắc Cực Phần Lan", desc: "Mở hồ sơ hoặc sở hữu cặp quốc bảo thép phay Phần Lan: Valmet Rk 62 (#370) & SAKO Rk 95 TP (#371).", reward: { targeted: 4, cores: 20 }, check: (t, g) => hasComboSet(t, g, [370, 371]), prog: (t, g) => progComboSet(t, g, [370, 371]) },
        { num: 177, id: "v36_pdw_46mm", group: "easter_egg", subgroup: "Nhóm V3.6 · Mùa 6 & Chương 4", hidden: true, title: "Hóa Đơn Bản Quyền 4.6mm", hint: "Khẩu PDW dùng cỡ đạn 4.6×30mm từng gây ra cú kiện bản quyền chấn động phòng lab của Cheeta.", desc: "Mở hồ sơ #373 Superi-46 (CMMG FourSix) hoặc ghim so sánh cùng #123 HK MP7 trên Bàn So Sánh.", reward: { targeted: 3, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [373]) || Boolean(t.compared46mm) },
        { num: 178, id: "v36_swiss_vip", group: "armory", title: "Cận Vệ VIP Thụy Sĩ", desc: "Mở hồ sơ tiểu liên cận vệ Thụy Sĩ #372 ISO 9mm (B&T APC9K PRO G).", reward: { standard: 3, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [372]) },
        { num: 179, id: "v36_rpl20_defy", group: "armory", title: "Dây Đạn Mềm Không Lệch Zero", desc: "Mở hồ sơ trung liên nạp dây thế hệ mới #374 Kastov LSW (Kalashnikov RPL-20).", reward: { targeted: 3, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [374]) },
        { num: 180, id: "v36_beretta_italy", group: "armory", title: "Chiến Binh Polymer Nước Ý", desc: "Mở hồ sơ súng trường chiến đấu #375 SOA Subverter (Beretta ARX200).", reward: { standard: 3, cores: 15 }, check: (t) => hasAny(t.viewedWeapons, [375]) },
        { num: 181, id: "v36_s6_open", group: "story", title: "Mở Màn Mùa 6: Thép Bắc Cực", desc: "Mở đọc Tập 42 — Elmo Gun Fact (Mùa 6: Thép Bắc Cực & Dàn Hỏa Lực Thế Hệ Mới).", reward: { targeted: 4, cores: 20 }, check: (t) => t.readGunFactEps.includes("ep_42") },
        { num: 182, id: "v36_starlight_fort", group: "fallout", title: "Pháo Đài Tôn Rỉ Starlight", desc: "Đọc tới Hồi 4.2C Chính Truyện Light Novel — Đại công trường pháo đài Starlight Drive-In.", reward: { lunchbox: 2, cores: 15 }, check: (t) => (t.readLnEps || []).includes("ch4_02c") },
        { num: 183, id: "v36_contract_3days", group: "story", title: "Bản Hợp Đồng Ba Ngày", desc: "Đọc hoàn tất cảnh chia tay bên cầu gỗ Sanctuary của Nora (mở Hồi 4.1B + Hồi 4.2C hoặc Hồi 4.2C).", reward: { targeted: 3, lunchbox: 1 }, check: (t) => hasAll(t.readLnEps || [], ["ch4_01b", "ch4_02c"]) || (t.readLnEps || []).includes("ch4_02c") },
        { num: 184, id: "v36_tilted_cat", group: "easter_egg", subgroup: "Nhóm V3.6 · Mùa 6 & Chương 4", hidden: true, title: "Di Tích Nghiêng Ba Độ", hint: "Một bức tranh con mèo treo hơi nghiêng do cô nàng mê ngủ dựng giữa đại công trường Starlight...", desc: "Đọc Hồi 4.2B (màn Mechty ngủ mớ xây nhà) hoặc gõ mật ngữ \"ba do\" / \"meo beo\" vào ô tìm kiếm Kho Khí Tài.", reward: { targeted: 3, cores: 15 }, check: (t) => (t.readLnEps || []).includes("ch4_02b") || t.secretKeywords.includes("ba do") || t.secretKeywords.includes("meo beo") },
        { num: 185, id: "v36_pol03_unite", group: "gfl", title: "Sở An Ninh POL-03 Tập Kết", desc: "Đọc Hồi 4.3B Chính Truyện hoặc sở hữu đủ bộ ba POL-03: Papasha, Mosin-Nagant & Tiền bối Nagant.", reward: { targeted: 5, dummyCores: 20 }, check: (t, g) => (t.readLnEps || []).includes("ch4_03b") || hasAllDolls(g, ["gfl2_papasha", "gfl2_mosin_nagant", "gfl2_nagant"]), prog: (t, g) => [(t.readLnEps || []).includes("ch4_03b") ? 3 : countDolls(g, ["gfl2_papasha", "gfl2_mosin_nagant", "gfl2_nagant"]), 3] },
        { num: 186, id: "v36_wattz_shift", group: "story", title: "Ca Trực Đêm Tại Tòa Nhà Wattz", desc: "Đọc Ngoại Truyện 4.X (POL-03) và bấm mở ngăn Hồ Sơ 10 Ảnh Thực Địa Wattz ở cuối bài.", reward: { targeted: 4, lunchbox: 1 }, check: (t) => (t.readLnEps || []).includes("ch4_4x") && Boolean(t.wattzDossierOpened), prog: (t) => [((t.readLnEps || []).includes("ch4_4x") ? 1 : 0) + (t.wattzDossierOpened ? 1 : 0), 2] },
        { num: 187, id: "v36_ursula_witch", group: "fallout", title: "Phù Thủy Bạch Tuộc Năm Tay", desc: "Mở Hồ Sơ NPC của Ursula (robot 5 tay tím thẫm) hoặc chiêm ngưỡng Cutscene #9 Cuộc Diễu Hành Ursula.", reward: { targeted: 3, lunchbox: 1 }, check: (t) => t.viewedNpcs.includes("ursula") || (t.cutscenesSeen || []).includes("cs_ch4_ursula_parade") },
        { num: 188, id: "v36_ada_soul", group: "fallout", title: "Cỗ Máy Mang Linh Hồn (Ada)", desc: "Mở Hồ Sơ NPC Automatron Ada hoặc bấm kiểm tra ghim Tòa Nhà Điện Tử Wattz trên Bản Đồ Hành Quân.", reward: { targeted: 3, lunchbox: 1 }, check: (t) => t.viewedNpcs.includes("ada") || (t.viewedMapNodes || []).includes("wattz_electronics") },
        { num: 189, id: "v36_minutemen_beacon", group: "fallout", title: "Ngọn Hải Đăng Minutemen", desc: "Đọc Hồi 4.4D Chính Truyện và mở Tab Ch.4 trong Bảng Trạng Thái Elmo (#lnStatusModal).", reward: { targeted: 5, lunchbox: 2 }, check: (t) => (t.readLnEps || []).includes("ch4_04d") && (t.statusTabsViewed || []).includes("4"), prog: (t) => [((t.readLnEps || []).includes("ch4_04d") ? 1 : 0) + ((t.statusTabsViewed || []).includes("4") ? 1 : 0), 2] },
        { num: 190, id: "v36_elmo_cinema_director", group: "easter_egg", subgroup: "Nhóm V3.6 · Mùa 6 & Chương 4", hidden: true, title: "Đạo Diễn Rạp Chiếu Elmo", hint: "Chiêm ngưỡng hầu hết mọi phân cảnh Special Cutscenes sống động đang lưu trữ trong Rạp Chiếu Elmo.", desc: "Mở khóa ít nhất 9 / 11 Special Cutscenes trong Rạp Cutscene trên chiến xa Elmo!", reward: { targeted: 8, rings: 1 }, check: (t) => (t.cutscenesSeen || []).length >= 9, prog: (t) => [Math.min(9, (t.cutscenesSeen || []).length), 9] },

        // =====================================================================
        // --- V3.9 MỞ RỘNG: MÙA 6 TẬP 43–44, EX-1/2/3, SẢNH THỆ ƯỚC & PHÒNG HUẤN LUYỆN (#191 -> #215) ---
        // =====================================================================
        { num: 191, id: "v39_ep43_zucchero", group: "story", icon: "assets/icons/achievements/ach_191.webp", title: "Khách Quen Café Zucchero", desc: "Đọc hoàn chỉnh Gun Fact Mùa 6 Tập 43 — Café Zucchero & Tam Chị Em Nhà G36.", reward: { targeted: 4, cores: 20 }, check: (t) => (t.readGunFactEps || []).includes("ep_43") },
        { num: 192, id: "v39_ep44_range_6am", group: "story", icon: "assets/icons/achievements/ach_192.webp", title: "Bãi Bắn 6 Giờ Sáng", desc: "Đọc hoàn chỉnh Gun Fact Mùa 6 Tập 44 — Tứ Hùng Shotgun, Đại Chiến 6.8mm & Hỏa Tiễn Diệt Bia.", reward: { targeted: 4, cores: 20 }, check: (t) => (t.readGunFactEps || []).includes("ep_44") },
        { num: 193, id: "v39_ex1_northeast", group: "story", icon: "assets/icons/achievements/ach_193.webp", title: "Mũi Viễn Chinh Đông Bắc (EX-1)", desc: "Hoàn thành toàn bộ 6 hồi Ngoại Truyện EX-1 từ Thicket Excavations đến General Atomics Galleria.", reward: { targeted: 5, lunchbox: 2 }, check: (t) => hasAll(t.readLnEps || [], ["ch4_ex1a", "ch4_ex1b", "ch4_ex1c", "ch4_ex1d", "ch4_ex1e", "ch4_ex1f"]), prog: (t) => [countIn(t.readLnEps || [], ["ch4_ex1a", "ch4_ex1b", "ch4_ex1c", "ch4_ex1d", "ch4_ex1e", "ch4_ex1f"]), 6] },
        { num: 194, id: "v39_ex2_south", group: "story", icon: "assets/icons/achievements/ach_194.webp", title: "Mũi Viễn Chinh Phía Nam (EX-2)", desc: "Hoàn thành toàn bộ 6 hồi Ngoại Truyện EX-2 qua Graygarden, Oberland Station & Beantown Brewery.", reward: { targeted: 5, lunchbox: 2 }, check: (t) => hasAll(t.readLnEps || [], ["ch4_ex2a", "ch4_ex2b", "ch4_ex2c", "ch4_ex2d", "ch4_ex2e", "ch4_ex2f"]), prog: (t) => [countIn(t.readLnEps || [], ["ch4_ex2a", "ch4_ex2b", "ch4_ex2c", "ch4_ex2d", "ch4_ex2e", "ch4_ex2f"]), 6] },
        { num: 195, id: "v39_ex3_southwest", group: "story", icon: "assets/icons/achievements/ach_195.webp", title: "Mũi Viễn Chinh Tây Nam (EX-3)", desc: "Hoàn thành toàn bộ 4 hồi Ngoại Truyện EX-3 qua Wicked Shipping, Sunshine Tidings & Federal Ration Stockpile.", reward: { targeted: 5, lunchbox: 2 }, check: (t) => hasAll(t.readLnEps || [], ["ch4_ex3a", "ch4_ex3b", "ch4_ex3c", "ch4_ex3d"]), prog: (t) => [countIn(t.readLnEps || [], ["ch4_ex3a", "ch4_ex3b", "ch4_ex3c", "ch4_ex3d"]), 4] },
        { num: 196, id: "v39_map_29_nodes", group: "fallout", icon: "assets/icons/achievements/ach_196.webp", title: "Chinh Phục 29 Địa Danh Commonwealth", desc: "Mở và khám phá đầy đủ cả 29 tọa độ địa danh trên Bản đồ Chiến thuật Pip-Boy Commonwealth.", reward: { targeted: 8, lunchbox: 3 }, check: (t) => (t.viewedMapNodes || []).length >= 29, prog: (t) => [Math.min(29, (t.viewedMapNodes || []).length), 29] },
        { num: 197, id: "v39_g36_sisters", group: "gfl", icon: "assets/icons/achievements/ach_197.webp", title: "Tam Chị Em Nhà G36", desc: "Chiêu mộ trọn bộ 3 chị em dòng súng G36: Centaureissi (G36), Andoris (G36K) & Cecilia (G36C).", reward: { targeted: 8, cores: 40 }, check: (t, g) => hasAllDolls(g, ["gfl2_centaureissi", "gfl2_andoris", "gfl2_cecilia"]), prog: (t, g) => [countDolls(g, ["gfl2_centaureissi", "gfl2_andoris", "gfl2_cecilia"]), 3] },
        { num: 198, id: "v39_idol_squad", group: "gfl", icon: "assets/icons/achievements/ach_198.webp", title: "Hội Thần Tượng Sân Khấu Elmo", desc: "Chiêu mộ trọn bộ tam ca thần tượng: Yoohee (K2), Vepley & Sharkry vào Kho Elmo.", reward: { targeted: 8, cores: 40 }, check: (t, g) => hasAllDolls(g, ["gfl2_yoohee", "gfl2_vepley", "doll_sharkry"]), prog: (t, g) => [countDolls(g, ["gfl2_yoohee", "gfl2_vepley", "doll_sharkry"]), 3] },
        { num: 199, id: "v39_chibi_switch", group: "gfl", icon: "assets/icons/achievements/ach_199.webp", title: "Biến Hóa Chibi GFL1 ⇄ GFL2", desc: "Chuyển đổi phong cách Chibi động giữa GFL1 và GFL2 trong hồ sơ T-Doll.", reward: { standard: 3, cores: 15 }, check: (t) => (t.chibiStyleSwitches || 0) >= 1, prog: (t) => [Math.min(1, t.chibiStyleSwitches || 0), 1] },
        { num: 200, id: "v39_victory_dance_10", group: "gfl", icon: "assets/icons/achievements/ach_200.webp", title: "Vũ Điệu Chiến Thắng ×10", desc: "Chạm Chibi T-Doll kích hoạt hoạt ảnh múa ăn mừng Victory đủ 10 lần trên tàu Elmo.", reward: { targeted: 4, cores: 20 }, check: (t) => (t.chibiVictoryCount || 0) >= 10, prog: (t) => [Math.min(10, t.chibiVictoryCount || 0), 10] },
        { num: 201, id: "v39_iop_historian", group: "armory", icon: "assets/icons/achievements/ach_201.webp", title: "Nhà Sử Học Vũ Khí IOP", desc: "Đọc mục Mô tả chính thức (Official Description · IOPWiki) trong hồ sơ ít nhất 5 T-Doll khác nhau.", reward: { standard: 4, cores: 20 }, check: (t) => (t.officialDescDolls || []).length >= 5, prog: (t) => [Math.min(5, (t.officialDescDolls || []).length), 5] },
        { num: 202, id: "v39_oath_hall_open", group: "gfl", icon: "assets/icons/achievements/ach_202.webp", title: "Mở Cửa Sảnh Thệ Ước", desc: "Đặt chân vào Sảnh Thệ Ước MBV Elmo (#oathHallModal) để xem phòng kỷ niệm & Thẻ Chỉ Huy.", reward: { standard: 3, cores: 15 }, check: (t) => (t.oathHallOpens || 0) >= 1 },
        { num: 203, id: "v39_oath_harem_3", group: "gfl", icon: "assets/icons/achievements/ach_203.webp", title: "Hậu Cung Ba Chiếc Nhẫn", desc: "Trao Nhẫn Thệ Ước (Covenant Ring) cho ít nhất 3 T-Doll khác nhau trên chiến xa Elmo.", reward: { targeted: 10, rings: 1 }, check: (t, g) => (g.oathCount || 0) >= 3, prog: (t, g) => [Math.min(3, g.oathCount || 0), 3] },
        { num: 204, id: "v39_custom_nickname", group: "gfl", icon: "assets/icons/achievements/ach_204.webp", title: "Biệt Danh Dành Riêng Cho Em", desc: "Đặt và lưu biệt danh riêng cho một T-Doll đã trao Nhẫn Thệ Ước.", reward: { targeted: 3, cores: 15 }, check: (t, g) => (t.oathNicknamesSet || 0) >= 1 || (g.oathNicknameCount || 0) >= 1 },
        { num: 205, id: "v39_export_commander_card", group: "squad", icon: "assets/icons/achievements/ach_205.webp", title: "Thẻ Định Danh Chỉ Huy Elmo", desc: "Xuất thành công ảnh Thẻ Căn Cước Chỉ Huy MBV Elmo định dạng .PNG trong Sảnh Thệ Ước.", reward: { targeted: 4, cores: 20 }, check: (t) => (t.commanderCardExports || 0) >= 1 },
        { num: 206, id: "v39_training_rookie", group: "armory", icon: "assets/icons/achievements/ach_206.webp", title: "Tân Binh Phòng Huấn Luyện", desc: "Tham gia thử thách đầu tiên tại Phòng Huấn Luyện Chiến Thuật Elmo.", reward: { standard: 3, cores: 15 }, check: (t) => (t.arcadePlays || 0) >= 1, prog: (t) => [Math.min(1, t.arcadePlays || 0), 1] },
        { num: 207, id: "v39_voice_streak_5", group: "armory", icon: "assets/icons/achievements/ach_207.webp", title: "Thính Giác Chuẩn Xác (Chuỗi 5)", desc: "Đạt chuỗi 5 câu trả lời đúng liên tiếp trong chế độ Đoán Giọng T-Doll.", reward: { targeted: 3, cores: 15 }, check: (t) => (t.bestVoiceStreak || 0) >= 5, prog: (t) => [Math.min(5, t.bestVoiceStreak || 0), 5] },
        { num: 208, id: "v39_voice_streak_10", group: "armory", icon: "assets/icons/achievements/ach_208.webp", title: "Đôi Tai Vàng Chiến Xa (Chuỗi 10)", desc: "Đạt chuỗi 10 câu trả lời đúng liên tiếp trong chế độ Đoán Giọng T-Doll.", reward: { targeted: 6, cores: 30 }, check: (t) => (t.bestVoiceStreak || 0) >= 10, prog: (t) => [Math.min(10, t.bestVoiceStreak || 0), 10] },
        { num: 209, id: "v39_silhouette_streak_5", group: "armory", icon: "assets/icons/achievements/ach_209.webp", title: "Thợ Súng Nhìn Bóng Biết Tên (Chuỗi 5)", desc: "Đạt chuỗi 5 câu trả lời đúng liên tiếp trong chế độ Soi Bóng Vũ Khí.", reward: { targeted: 3, cores: 15 }, check: (t) => (t.bestWeaponStreak || 0) >= 5, prog: (t) => [Math.min(5, t.bestWeaponStreak || 0), 5] },
        { num: 210, id: "v39_silhouette_streak_10", group: "armory", icon: "assets/icons/achievements/ach_210.webp", title: "Xạ Thủ Soi Bóng Bách Phát (Chuỗi 10)", desc: "Đạt chuỗi 10 câu trả lời đúng liên tiếp trong chế độ Soi Bóng Vũ Khí.", reward: { targeted: 6, cores: 30 }, check: (t) => (t.bestWeaponStreak || 0) >= 10, prog: (t) => [Math.min(10, t.bestWeaponStreak || 0), 10] },
        { num: 211, id: "v39_robco_hack_clear", group: "fallout", icon: "assets/icons/achievements/ach_211.webp", title: "Phá Khóa Terminal RobCo", desc: "Giải mã thành công màn hình Terminal RobCo Industries (TM) Termlink đầu tiên.", reward: { lunchbox: 2, cores: 15 }, check: (t) => (t.hackWins || 0) >= 1, prog: (t) => [Math.min(1, t.hackWins || 0), 1] },
        { num: 212, id: "v39_robco_hack_master", group: "fallout", icon: "assets/icons/achievements/ach_212.webp", title: "Ác Mộng Của RobCo", desc: "Phá khóa thành công Terminal RobCo ở cấp bậc thầy hoặc thắng đủ 5 màn không khóa máy.", reward: { targeted: 5, lunchbox: 2 }, check: (t) => (t.hackMasterWins || 0) >= 1 || (t.hackWins || 0) >= 5, prog: (t) => [(t.hackMasterWins || 0) >= 1 ? 5 : Math.min(5, t.hackWins || 0), 5] },
        { num: 213, id: "v39_chibi_memory_14", group: "gfl", icon: "assets/icons/achievements/ach_213.webp", title: "Siêu Trí Nhớ Lật Thẻ Chibi", desc: "Hoàn thành bàn mini-game Lật Thẻ Chibi T-Doll trong dưới 14 lượt lật.", reward: { targeted: 5, cores: 25 }, check: (t) => (t.bestMemoryMoves || 0) > 0 && (t.bestMemoryMoves || 999) < 14 },
        { num: 214, id: "v39_quiz_50_correct", group: "armory", icon: "assets/icons/achievements/ach_214.webp", title: "Giáo Quan Trường Bắn Elmo (50 Câu)", desc: "Tích lũy tổng cộng 50 câu trả lời đúng trên tất cả các chế độ Phòng Huấn Luyện.", reward: { targeted: 8, cores: 40 }, check: (t) => (t.arcadeTotalCorrect || 0) >= 50, prog: (t) => [Math.min(50, t.arcadeTotalCorrect || 0), 50] },
        { num: 215, id: "v39_gacha_ticket_hunter", group: "gacha", icon: "assets/icons/achievements/ach_215.webp", title: "Thợ Săn Vé Procurement", desc: "Nhận phần thưởng Vé Gacha từ các thử thách Phòng Huấn Luyện Elmo.", reward: { targeted: 5, standard: 5 }, check: (t) => (t.arcadeRewardsClaimed || 0) >= 1, prog: (t) => [Math.min(1, t.arcadeRewardsClaimed || 0), 1] },

        // =====================================================================
        // --- V4.1c: 7 THÀNH TỰU TRẠM ELMO THƯỞNG MAYLING SHEN (KỸ SƯ ELMO · V0 -> V6 MAX) (#216 -> #222) ---
        // =====================================================================
        { num: 216, id: "ach_mayling_v0", group: "gfl", subgroup: "🔧 Mayling · Trạm Elmo", icon: "assets/chibis/speaker_mayling.webp", maylingMilestone: true, title: "Giải Cứu Tàu Elmo (Mayling V0)", desc: "Hoàn thành đủ 6/6 Chương Chiến Dịch \"Sự Cố Đồng Bộ 404\" tại Phòng Huấn Luyện Trạm Elmo để chiêu mộ Kỹ Sư Mayling Shen (V0).", reward: { mayling: 1 }, check: (t) => Boolean(t.arcadeCampaignCleared6) || (t.arcadeCampaignChapters || 0) >= 6, prog: (t) => [t.arcadeCampaignCleared6 ? 6 : Math.min(6, t.arcadeCampaignChapters || 0), 6] },
        { num: 217, id: "ach_mayling_v1", group: "gfl", subgroup: "🔧 Mayling · Trạm Elmo", icon: "assets/chibis/speaker_mayling.webp", maylingMilestone: true, title: "Tai Nghe Tần Số Chuẩn (01 Đoán Giọng)", desc: "Đạt chuỗi 5 câu đúng liên tiếp hoặc thắng 1 ván Tự Do từ mức Chuẩn trở lên ở 01 Đoán Giọng T-Doll (+1 Bản sao Mayling).", reward: { mayling: 1 }, check: (t) => (t.bestVoiceStreak || 0) >= 5 || (t.maylingVoiceFreeWin || 0) >= 1, prog: (t) => [(t.maylingVoiceFreeWin || 0) >= 1 ? 5 : Math.min(5, t.bestVoiceStreak || 0), 5] },
        { num: 218, id: "ach_mayling_v2", group: "gfl", subgroup: "🔧 Mayling · Trạm Elmo", icon: "assets/chibis/speaker_mayling.webp", maylingMilestone: true, title: "Mắt Thần X-Ray (02 Soi Bóng)", desc: "Thắng 1 ván Tự Do từ mức Chuẩn trở lên mất tối đa 1 mạng ở 02 Soi Bóng Vũ Khí (+1 Bản sao Mayling).", reward: { mayling: 1 }, check: (t) => (t.maylingSilFreeWin || 0) >= 1, prog: (t) => [Math.min(1, t.maylingSilFreeWin || 0), 1] },
        { num: 219, id: "ach_mayling_v3", group: "gfl", subgroup: "🔧 Mayling · Trạm Elmo", icon: "assets/chibis/speaker_mayling.webp", maylingMilestone: true, title: "Thợ Phá Khóa 2077 (03 Hack RobCo)", desc: "Phá thành công Terminal RobCo từ cấp Expert trở lên hoặc tích lũy tổng 3 máy (+1 Bản sao Mayling).", reward: { mayling: 1 }, check: (t) => (t.hackExpertPlusWins || 0) >= 1 || (t.hackMasterWins || 0) >= 1 || (t.hackWins || 0) >= 3, prog: (t) => [((t.hackExpertPlusWins || 0) >= 1 || (t.hackMasterWins || 0) >= 1) ? 3 : Math.min(3, t.hackWins || 0), 3] },
        { num: 220, id: "ach_mayling_v4", group: "gfl", subgroup: "🔧 Mayling · Trạm Elmo", icon: "assets/chibis/speaker_mayling.webp", maylingMilestone: true, title: "Trí Nhớ Neural Cloud (04 Lật Thẻ)", desc: "Hoàn thành 1 bàn cỡ 4×4 trở lên trong chế độ Tự Do ở 04 Lật Thẻ Chibi (+1 Bản sao Mayling).", reward: { mayling: 1 }, check: (t) => (t.maylingMem4x4FreeWin || 0) >= 1, prog: (t) => [Math.min(1, t.maylingMem4x4FreeWin || 0), 1] },
        { num: 221, id: "ach_mayling_v5", group: "gfl", subgroup: "🔧 Mayling · Trạm Elmo", icon: "assets/chibis/speaker_mayling.webp", maylingMilestone: true, title: "Kiện Hàng Hậu Cần (05 Elmo 2048)", desc: "Ghép đạt ô mốc 256 trở lên trong chế độ Tự Do ở 05 Elmo 2048 (+1 Bản sao Mayling).", reward: { mayling: 1 }, check: (t) => (t.mayling2048Free256 || 0) >= 1, prog: (t) => [Math.min(1, t.mayling2048Free256 || 0), 1] },
        { num: 222, id: "ach_mayling_v6", group: "gfl", subgroup: "🔧 Mayling · Trạm Elmo", icon: "assets/chibis/speaker_mayling.webp", maylingMilestone: true, title: "Barista Hoàng Kim (06 Café Zucchero)", desc: "Hoàn thành 1 ca Tự Do có kích hoạt 🔥 FEVER và không để khách bỏ đi ở 06 Café Zucchero Rush (+1 Bản sao Mayling).", reward: { mayling: 1 }, check: (t) => (t.maylingCafeFeverZeroMiss || 0) >= 1, prog: (t) => [Math.min(1, t.maylingCafeFeverZeroMiss || 0), 1] },

        // =====================================================================
        // --- V5.4b: 27 THÀNH TỰU CHALLENGE FALLOUT: NEW VEGAS & VIỄN CHINH (#223 -> #249) ---
        // =====================================================================
        // Nhóm Diệt Chủng Loại (5)
        { num: 223, id: "fnv_mutant_massacrer", group: "expedition", subgroup: "☠️ FNV Challenge · Chủng Loại", icon: "assets/patrol/perks/mutant_massacrer.webp", title: "Super Mutant Massacre", desc: "Hạ gục 20 Super Mutant / Behemoth trong Viễn Chinh — mở khóa Challenge Perk Mutant Massacrer (+18% DMG lên Super Mutant & Boss sinh học).", reward: { standard: 2, techScrap: 30 }, check: (t, g) => (((g.expStats && g.expStats.killsByType && g.expStats.killsByType.super_mutant) || 0) >= 20), prog: (t, g) => [Math.min(20, (g.expStats && g.expStats.killsByType && g.expStats.killsByType.super_mutant) || 0), 20] },
        { num: 224, id: "fnv_machine_head", group: "expedition", subgroup: "☠️ FNV Challenge · Chủng Loại", icon: "assets/patrol/perks/machine_head.webp", title: "Demise of the Machines", desc: "Hạ gục 20 Robot / Automatron / Synth trong Viễn Chinh — mở khóa Challenge Perk Machine Head (+18% DMG & xuyên 20% Giáp Robot).", reward: { standard: 2, techScrap: 30 }, check: (t, g) => (((g.expStats && g.expStats.killsByType && g.expStats.killsByType.robot) || 0) >= 20), prog: (t, g) => [Math.min(20, (g.expStats && g.expStats.killsByType && g.expStats.killsByType.robot) || 0), 20] },
        { num: 225, id: "fnv_bug_stomper", group: "expedition", subgroup: "☠️ FNV Challenge · Chủng Loại", icon: "assets/patrol/perks/bug_stomper.webp", title: "Bug Stomper", desc: "Hạ gục 20 Côn trùng đột biến (Radroach, Bloatfly, Bloodbug, Stingwing, Radscorpion) — mở khóa Challenge Perk Bug Stomper.", reward: { standard: 2, techScrap: 30 }, check: (t, g) => (((g.expStats && g.expStats.killsByType && g.expStats.killsByType.insect) || 0) >= 20), prog: (t, g) => [Math.min(20, (g.expStats && g.expStats.killsByType && g.expStats.killsByType.insect) || 0), 20] },
        { num: 226, id: "fnv_animal_control", group: "expedition", subgroup: "☠️ FNV Challenge · Chủng Loại", icon: "assets/patrol/perks/animal_control.webp", title: "Animal Control", desc: "Hạ gục 20 Thú đột biến đất hoang trong Viễn Chinh — mở khóa Challenge Perk Animal Control (+20% DMG lên thú & tăng lực thú đồng hành).", reward: { standard: 2, techScrap: 30 }, check: (t, g) => (((g.expStats && g.expStats.killsByType && g.expStats.killsByType.animal) || 0) >= 20), prog: (t, g) => [Math.min(20, (g.expStats && g.expStats.killsByType && g.expStats.killsByType.animal) || 0), 20] },
        { num: 227, id: "fnv_abominable", group: "expedition", subgroup: "☠️ FNV Challenge · Chủng Loại", icon: "assets/patrol/perks/abominable.webp", title: "Abominable", desc: "Hạ gục 15 Quái dị biến (Deathclaw, Mirelurk, Glowing One) — mở khóa Challenge Perk Abominable (+20% DMG lên quái dị biến & Boss).", reward: { targeted: 2, techScrap: 40 }, check: (t, g) => (((g.expStats && g.expStats.killsByType && g.expStats.killsByType.abomination) || 0) >= 15), prog: (t, g) => [Math.min(15, (g.expStats && g.expStats.killsByType && g.expStats.killsByType.abomination) || 0), 15] },

        // Nhóm Chiến Đấu & Sát Thương (13)
        { num: 228, id: "fnv_lord_death_1", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/lord_death.webp", title: "Lord Death", desc: "Hạ gục tổng cộng 50 kẻ địch trong Viễn Chinh — mở khóa Challenge Perk Lord Death [V1] (+6% toàn bộ DMG, có thể Thức Tỉnh V2!).", reward: { standard: 2, techScrap: 35 }, check: (t, g) => (((g.expStats && g.expStats.totalKills) || 0) >= 50), prog: (t, g) => [Math.min(50, (g.expStats && g.expStats.totalKills) || 0), 50] },
        { num: 229, id: "fnv_lord_death_2", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/lord_death.webp", title: "Lord Death of Murder Mountain", desc: "Hạ gục tổng cộng 150 kẻ địch trong Viễn Chinh Bắc Commonwealth.", reward: { targeted: 2, cores: 15, techScrap: 60 }, check: (t, g) => (((g.expStats && g.expStats.totalKills) || 0) >= 150), prog: (t, g) => [Math.min(150, (g.expStats && g.expStats.totalKills) || 0), 150] },
        { num: 230, id: "fnv_lord_death_3", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/lord_death_alternative.webp", title: "Apocalypse Ain't Got Nothin' On Me", desc: "Hạ gục tổng cộng 300 kẻ địch trong Viễn Chinh — khắc tên bất tử giữa đất hoang!", reward: { targeted: 4, cores: 30, techScrap: 100 }, check: (t, g) => (((g.expStats && g.expStats.totalKills) || 0) >= 300), prog: (t, g) => [Math.min(300, (g.expStats && g.expStats.totalKills) || 0), 300] },
        { num: 231, id: "fnv_tough_guy", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/tough_guy.webp", title: "Tough Guy", desc: "Sống sót qua 5 lần Glitch Reboot hoặc thắng trận khi HP thấp — mở khóa Challenge Perk Tough Guy (-15% DMG nhận & giảm tác hại Glitch).", reward: { standard: 2, techScrap: 35 }, check: (t, g) => (((g.expStats && g.expStats.glitchReboots) || 0) >= 5), prog: (t, g) => [Math.min(5, (g.expStats && g.expStats.glitchReboots) || 0), 5] },
        { num: 232, id: "fnv_mysterious_ways", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/friendly_help.webp", title: "He Moves in Mysterious Ways", desc: "Kích hoạt Mysterious Stranger 5 lần trong chiến đấu — mở khóa Challenge Perk Friendly Help.", reward: { targeted: 2, techScrap: 35 }, check: (t, g) => (((g.expStats && g.expStats.mysteriousStrangerProcs) || 0) >= 5), prog: (t, g) => [Math.min(5, (g.expStats && g.expStats.mysteriousStrangerProcs) || 0), 5] },
        { num: 233, id: "fnv_miss_fortunate", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/friendly_help.webp", title: "Miss Fortunate Son (or Daughter)", desc: "Tích lũy 15 đòn Chí mạng sắc bén trong Viễn Chinh — mở khóa Challenge Perk Friendly Help.", reward: { standard: 3, techScrap: 35 }, check: (t, g) => (((g.expStats && g.expStats.critStreakProcs) || 0) >= 15), prog: (t, g) => [Math.min(15, (g.expStats && g.expStats.critStreakProcs) || 0), 15] },
        { num: 234, id: "fnv_set_lasers", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/set_lasers_for_fun.webp", title: "Set Lasers for Fun", desc: "Gây 60.000 sát thương Năng lượng / Nguyên tố trong Viễn Chinh — mở khóa Challenge Perk Set Lasers for Fun.", reward: { standard: 2, techScrap: 35 }, check: (t, g) => (((g.expStats && g.expStats.energyDmg) || 0) >= 60000), prog: (t, g) => [Math.min(60000, (g.expStats && g.expStats.energyDmg) || 0), 60000] },
        { num: 235, id: "fnv_beam_me_up", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/set_lasers_for_fun.webp", title: "Beam (Weapon) Me Up", desc: "Gây 150.000 sát thương Năng lượng / Nguyên tố trong Viễn Chinh.", reward: { targeted: 3, cores: 20, techScrap: 60 }, check: (t, g) => (((g.expStats && g.expStats.energyDmg) || 0) >= 150000), prog: (t, g) => [Math.min(150000, (g.expStats && g.expStats.energyDmg) || 0), 150000] },
        { num: 236, id: "fnv_one_handed", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/melee_hacker.webp", title: "I Can Do It One Handed", desc: "Gây 50.000 sát thương Tiền tuyến / Cận chiến trong Viễn Chinh — mở khóa Challenge Perk Melee Hacker.", reward: { standard: 2, techScrap: 35 }, check: (t, g) => (((g.expStats && g.expStats.meleeDmg) || 0) >= 50000), prog: (t, g) => [Math.min(50000, (g.expStats && g.expStats.meleeDmg) || 0), 50000] },
        { num: 237, id: "fnv_two_hands", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/melee_hacker.webp", title: "Two Hands are Better than One", desc: "Gây 120.000 sát thương Tiền tuyến / Cận chiến trong Viễn Chinh.", reward: { targeted: 2, cores: 20, techScrap: 55 }, check: (t, g) => (((g.expStats && g.expStats.meleeDmg) || 0) >= 120000), prog: (t, g) => [Math.min(120000, (g.expStats && g.expStats.meleeDmg) || 0), 120000] },
        { num: 238, id: "fnv_beautiful_beatdown", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/beautiful_beatdown.webp", title: "Destroy Something Not So Beautiful", desc: "Hạ gục 25 kẻ địch tầm gần / phá giáp trong Viễn Chinh — mở khóa Beautiful Beatdown [V1] (Thức Tỉnh V2!).", reward: { targeted: 2, techScrap: 40 }, check: (t, g) => (((g.expStats && g.expStats.closeKills) || 0) >= 25), prog: (t, g) => [Math.min(25, (g.expStats && g.expStats.closeKills) || 0), 25] },
        { num: 239, id: "fnv_power_armor", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/power_armor_training.webp", title: "Power Armor Training", desc: "Hạ 10 Raider Power Armor / Sentry Bot hoặc san phẳng 1 Ổ Truy Sát — mở khóa Challenge Perk Power Armor Training.", reward: { targeted: 2, techScrap: 45 }, check: (t, g) => (((g.expStats && g.expStats.powerArmorKills) || 0) >= 10 || ((g.expStats && g.expStats.outpostsCleared) || 0) >= 1), prog: (t, g) => [((g.expStats && g.expStats.outpostsCleared) || 0) >= 1 ? 10 : Math.min(10, (g.expStats && g.expStats.powerArmorKills) || 0), 10] },
        { num: 240, id: "fnv_meat_champions", group: "expedition", subgroup: "⚔️ FNV Challenge · Chiến Đấu", icon: "assets/patrol/perks/meat_of_champions.webp", title: "Meat of Champions", desc: "Hoàn tất đủ cả 3 Mục Tiêu Chiến Dịch Viễn Chinh — mở khóa Challenge Perk Meat of Champions (+12% HP, ATK & Nộ đầu trận).", reward: { targeted: 5, cores: 30, techScrap: 90 }, check: (t, g) => (((g.expStats && Array.isArray(g.expStats.campaignsCleared)) ? g.expStats.campaignsCleared.length : 0) >= 3), prog: (t, g) => [Math.min(3, (g.expStats && Array.isArray(g.expStats.campaignsCleared)) ? g.expStats.campaignsCleared.length : 0), 3] },

        // Nhóm Sinh Tồn & Thuốc Fallout (5)
        { num: 241, id: "fnv_free_radical", group: "expedition", subgroup: "☢️ FNV Challenge · Sinh Tồn", icon: "assets/patrol/perks/rad_resistance.webp", title: "Free Radical", desc: "Dùng 5 Thuốc X-111 hoặc quét 5 mốc trong Radstorm — mở khóa Challenge Perk Free Radical (-40% rút máu Radstorm).", reward: { standard: 2, techScrap: 35 }, check: (t, g) => (((g.expStats && g.expStats.x111OrRadClears) || 0) >= 5), prog: (t, g) => [Math.min(5, (g.expStats && g.expStats.x111OrRadClears) || 0), 5] },
        { num: 242, id: "fnv_fast_times", group: "expedition", subgroup: "☢️ FNV Challenge · Sinh Tồn", icon: "assets/patrol/perks/fast_times.webp", title: "Fast Times", desc: "Dùng tổng cộng 8 ống Jet trong Viễn Chinh — mở khóa Challenge Perk Fast Times (+1 lượt Jet & +10% V.A.T.S.).", reward: { standard: 2, techScrap: 30 }, check: (t, g) => (((g.expStats && g.expStats.jetUsed) || 0) >= 8), prog: (t, g) => [Math.min(8, (g.expStats && g.expStats.jetUsed) || 0), 8] },
        { num: 243, id: "fnv_day_tripper", group: "expedition", subgroup: "☢️ FNV Challenge · Sinh Tồn", icon: "assets/patrol/perks/day_tripper.webp", title: "Day Tripper", desc: "Dùng tổng cộng 12 ống thuốc Chem (Psycho/Jet/Med-X) — mở khóa Day Tripper [V1] (Thức Tỉnh V2!).", reward: { standard: 3, techScrap: 40 }, check: (t, g) => (((g.expStats && g.expStats.chemsUsed) || 0) >= 12), prog: (t, g) => [Math.min(12, (g.expStats && g.expStats.chemsUsed) || 0), 12] },
        { num: 244, id: "fnv_dine_and_dash", group: "expedition", subgroup: "☢️ FNV Challenge · Sinh Tồn", icon: "assets/patrol/perks/dine_and_dash.webp", title: "Dine and Dash", desc: "Hạ gục 15 địch khi đang có hiệu ứng hút máu / Hematophage — mở khóa Dine and Dash [V1] (Thức Tỉnh V2!).", reward: { targeted: 2, techScrap: 40 }, check: (t, g) => (((g.expStats && g.expStats.vampireKills) || 0) >= 15), prog: (t, g) => [Math.min(15, (g.expStats && g.expStats.vampireKills) || 0), 15] },
        { num: 245, id: "fnv_camel_mojave", group: "expedition", subgroup: "☢️ FNV Challenge · Sinh Tồn", icon: "assets/patrol/perks/camel_of_the_mojave.webp", title: "...And Not a Drop to Drink", desc: "Dùng 15 vật phẩm hồi phục (Stimpak / Quantum) trong Viễn Chinh — mở khóa Camel of the Mojave [V1] (Thức Tỉnh V2!).", reward: { standard: 3, techScrap: 35 }, check: (t, g) => (((g.expStats && g.expStats.healItemsUsed) || 0) >= 15), prog: (t, g) => [Math.min(15, (g.expStats && g.expStats.healItemsUsed) || 0), 15] },

        // Nhóm Sưu Tầm & Lore Viễn Chinh (4)
        { num: 246, id: "exp_outpost_breaker", group: "expedition", subgroup: "🏴 Chiến Thuật Viễn Chinh", icon: "assets/patrol/perks/power_armor_training.webp", title: "Người Phá Vây", desc: "Xóa sổ Ổ Truy Sát Cố Định bằng chiến thuật Bao Vây Cô Lập hoặc phá hủy bằng Perk Chiến Thuật.", reward: { targeted: 2, cores: 15, techScrap: 50 }, check: (t, g) => (((g.expStats && g.expStats.outpostsBrokenTactical) || 0) >= 1), prog: (t, g) => [Math.min(1, (g.expStats && g.expStats.outpostsBrokenTactical) || 0), 1] },
        { num: 247, id: "exp_soppo_brood", group: "expedition", subgroup: "🏴 Chiến Thuật Viễn Chinh", icon: "assets/cutscenes/dinergate_banana.webp", title: "Đàn Con Của Soppo", desc: "Mở khóa trọn bộ 3 Dinergate Tầng 3 tại Xưởng Hậu Cần: Pháo Tím Jr.!, Trinh Sát Jr.~ & RO635 Banana.", reward: { targeted: 3, cores: 25, techScrap: 80 }, check: (t, g) => { const u = (g.expUnlockedComps || []); return ["dinergate_heavy", "dinergate_scout", "dinergate_banana"].every((id) => u.includes(id)); }, prog: (t, g) => { const u = (g.expUnlockedComps || []); return [["dinergate_heavy", "dinergate_scout", "dinergate_banana"].filter((id) => u.includes(id)).length, 3]; } },
        { num: 248, id: "exp_codex_30", group: "expedition", subgroup: "📖 Sổ Ký Ức Commonwealth", icon: "assets/patrol/perks/friendly_help.webp", title: "Sổ Ký Ức Commonwealth (30/68)", desc: "Khám phá ít nhất 30/68 sự kiện Viễn Chinh Bắc Commonwealth trong Sổ Ký Ức.", reward: { targeted: 3, cores: 20, techScrap: 60 }, check: (t, g) => (((g.expStats && Array.isArray(g.expStats.seenEncounters)) ? g.expStats.seenEncounters.length : 0) >= 30), prog: (t, g) => [Math.min(30, (g.expStats && Array.isArray(g.expStats.seenEncounters)) ? g.expStats.seenEncounters.length : 0), 30] },
        { num: 249, id: "exp_codex_68", group: "expedition", subgroup: "📖 Sổ Ký Ức Commonwealth", icon: "assets/patrol/perks/meat_of_champions.webp", title: "Toàn Thư Commonwealth (68/68)", desc: "Khám phá trọn vẹn 68/68 sự kiện Viễn Chinh Bắc Commonwealth trong Sổ Ký Ức!", reward: { targeted: 8, rings: 1, techScrap: 150 }, check: (t, g) => (((g.expStats && Array.isArray(g.expStats.seenEncounters)) ? g.expStats.seenEncounters.length : 0) >= 68), prog: (t, g) => [Math.min(68, (g.expStats && Array.isArray(g.expStats.seenEncounters)) ? g.expStats.seenEncounters.length : 0), 68] },

        // =====================================================================
        // --- V6.0d: 6 THÀNH TỰU VIỄN CHINH BẮC COMMONWEALTH V6.0 (#250 -> #255) ---
        // =====================================================================
        { num: 250, id: "exp_v60_fog_walker", group: "expedition", subgroup: "📡 Viễn Chinh V6.0 · Khám Phá", icon: "assets/patrol/perks/awareness.webp", title: "Kẻ Đi Xuyên Sương Mù", desc: "Mở sáng Sương Mù Radar cho ít nhất 15 địa danh trong 1 chuyến Viễn Chinh (hoặc leo đỉnh Tượng Đài #12 Bunker Hill quét sạch Vành Đai 3–4).", reward: { standard: 2, techScrap: 35 }, check: (t) => (t.v60MaxDiscoveredInRun || 0) >= 15 || Boolean(t.v60BunkerTowerScan), prog: (t) => [t.v60BunkerTowerScan ? 15 : Math.min(15, t.v60MaxDiscoveredInRun || 0), 15] },
        { num: 251, id: "exp_v60_caravan_guard", group: "expedition", subgroup: "🚚 Viễn Chinh V6.0 · Caravan", icon: "assets/patrol/perks/cap_collector.webp", title: "Lính Gác Đường Mòn", desc: "Hoàn tất 1 chuyến hộ tống Caravan của Lucas Miller hoặc Trashcan Carla vượt qua Caravan Ambush an toàn (0 tốn Pin).", reward: { targeted: 2, techScrap: 40 }, check: (t) => (t.v60CaravanEscortsDone || 0) >= 1, prog: (t) => [Math.min(1, t.v60CaravanEscortsDone || 0), 1] },
        { num: 252, id: "exp_v60_boss_rush", group: "expedition", subgroup: "⚔️ Viễn Chinh V6.0 · Đột Kích", icon: "assets/patrol/perks/blitz.webp", title: "Độc Thủ Thẳng Mặt Trùm", desc: "Xông thẳng vào tọa độ ? NGHI VẤN TRÙM khi chưa thu đủ Manh Mối (< 3) và giành chiến thắng trước Boss Cuối hoặc Chốt Nghi Binh Tinh Anh.", reward: { targeted: 2, lunchbox: 1, techScrap: 45 }, check: (t) => (t.v60BossRushWins || 0) >= 1, prog: (t) => [Math.min(1, t.v60BossRushWins || 0), 1] },
        { num: 253, id: "exp_v60_cross_quest", group: "expedition", subgroup: "🔗 Viễn Chinh V6.0 · Móc Chéo", icon: "assets/patrol/perks/locksmith.webp", title: "Kẻ Giải Mã Dây Chuyền", desc: "Hoàn tất bất kỳ 1 nhánh nhiệm vụ móc chéo đặc biệt nào trên Bắc Commonwealth (#06➔#07, #14⟷#16, #15➔#13, #25➔#29, #28➔#29, hoặc #20 Thicket GĐ2).", reward: { targeted: 2, cores: 15, techScrap: 50 }, check: (t) => (t.v60CrossQuestsDone || 0) >= 1, prog: (t) => [Math.min(1, t.v60CrossQuestsDone || 0), 1] },
        { num: 254, id: "exp_v60_major_hub", group: "expedition", subgroup: "🏙️ Viễn Chinh V6.0 · Đô Thị Lớn", icon: "assets/patrol/perks/commando.webp", title: "Chủ Nhân Đô Thị Lớn", desc: "Quét sạch đủ 3/3 Phân Khu Unique trong 1 chuyến tại #10 Lexington & Corvega hoặc #13 Cambridge & College Square.", reward: { standard: 2, lunchbox: 1, techScrap: 45 }, check: (t) => (t.v60MajorHubFullClears || 0) >= 1, prog: (t) => [Math.min(1, t.v60MajorHubFullClears || 0), 1] },
        { num: 255, id: "exp_v60_squad_rotation", group: "expedition", subgroup: "🔄 Viễn Chinh V6.0 · Xoay Vòng", icon: "assets/patrol/perks/action_girl.webp", title: "Nhịp Xoay Vòng Tàu Elmo", desc: "Hoàn tất chuyến Viễn Chinh bằng một Đội Hình khác trong lúc có Đội Hình đang bảo trì để kích hoạt mở khóa xoay vòng.", reward: { targeted: 3, techScrap: 50 }, check: (t) => (t.v60SquadRotations || 0) >= 1, prog: (t) => [Math.min(1, t.v60SquadRotations || 0), 1] },

        // =====================================================================
        // --- 12 THÀNH TỰU THỰC ĐỊA BẮC COMMONWEALTH (#256 -> #267) ---
        // =====================================================================
        { num: 256, id: "exp_v62_directive_clear", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/grunt.webp", title: "Kẻ Nhận Kèo Khó", desc: "Hoàn tất 1 chuyến Viễn Chinh dưới bất kỳ Chỉ Thị Tác Chiến nào.", reward: { standard: 2, techScrap: 30 }, check: (t) => (t.v62DirectiveClears || 0) >= 1, prog: (t) => [Math.min(1, t.v62DirectiveClears || 0), 1] },
        { num: 257, id: "exp_v62_bounty_hunt", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/mysterious_stranger.webp", title: "Thợ Săn Tiền Thưởng", desc: "Truy chặn và tiêu diệt Mục Tiêu Truy Nã di động trên bản đồ Bắc Commonwealth.", reward: { targeted: 2, techScrap: 40 }, check: (t) => (t.v62BountyHunts || 0) >= 1, prog: (t) => [Math.min(1, t.v62BountyHunts || 0), 1] },
        { num: 258, id: "exp_v62_race_time", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/fast_times.webp", title: "Chạy Đua Cùng Thời Gian", desc: "Hoàn tất Chiến Dịch dưới Chỉ Thị Hạn Định Water Chip hoặc Hành Quân Khắc Nghiệt.", reward: { targeted: 2, lunchbox: 1 }, check: (t) => (t.v62RaceTimeClears || 0) >= 1, prog: (t) => [Math.min(1, t.v62RaceTimeClears || 0), 1] },
        { num: 259, id: "exp_v62_relic_collector", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/fortune_finder.webp", title: "Nhà Sưu Tầm Cổ Vật", desc: "Trang bị tối thiểu 5 loại Cổ Vật khác nhau (cộng dồn qua các chuyến Viễn Chinh).", reward: { standard: 2, techScrap: 40 }, check: (t, g) => { const s = new Set([...(Array.isArray(t.v62SeenRelicIds) ? t.v62SeenRelicIds : []), ...(Array.isArray(g && g.expSeenRelicIds) ? g.expSeenRelicIds : [])]); return s.size >= 5; }, prog: (t, g) => { const s = new Set([...(Array.isArray(t.v62SeenRelicIds) ? t.v62SeenRelicIds : []), ...(Array.isArray(g && g.expSeenRelicIds) ? g.expSeenRelicIds : [])]); return [Math.min(5, s.size), 5]; } },
        { num: 260, id: "exp_v62_orbital_fire", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/set_lasers_for_fun.webp", title: "Hỏa Lực Từ Quỹ Đạo", desc: "Kích hoạt C-Finder Archimedes II xóa chốt trên bản đồ hoặc giáng đòn quỹ đạo lên Trùm.", reward: { targeted: 2, techScrap: 45 }, check: (t) => (t.v62ArchimedesUses || 0) >= 1, prog: (t) => [Math.min(1, t.v62ArchimedesUses || 0), 1] },
        { num: 261, id: "exp_v62_back_from_dead", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/grim_reapers_sprint.webp", title: "Từ Cõi Chết Trở Về", desc: "Kích hoạt Lá Bài Tử Thần Mojave chặn đòn chí tử, hoặc dọn địch mở màn bằng Lõi Phá Ổn Định 9/9.", reward: { targeted: 2, techScrap: 40 }, check: (t) => (t.v62DeathDefies || 0) >= 1, prog: (t) => [Math.min(1, t.v62DeathDefies || 0), 1] },
        { num: 262, id: "exp_v62_no_stopping", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/pain_train.webp", title: "Kẻ Không Biết Điểm Dừng", desc: "Chọn Tiến Sâu Vượt Ngưỡng (Tầng +1) và đánh bại Trùm kế tiếp.", reward: { targeted: 3, techScrap: 50 }, check: (t) => (t.v62OverstayT1Wins || 0) >= 1, prog: (t) => [Math.min(1, t.v62OverstayT1Wins || 0), 1] },
        { num: 263, id: "exp_v62_apex_limit", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/nuclear_physicist.webp", title: "Đỉnh Cao Cực Hạn", desc: "Chinh phục Đột Kích Cực Hạn (Tầng +2) và hạ gục Trùm Cuối Cực Hạn.", reward: { targeted: 3, lunchbox: 1, techScrap: 60 }, check: (t) => (t.v62OverstayT2Wins || 0) >= 1, prog: (t) => [Math.min(1, t.v62OverstayT2Wins || 0), 1] },
        { num: 264, id: "exp_v62_iron_resolve", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/adamantium_skeleton.webp", title: "Bản Lĩnh Thép", desc: "Phá tan 1 Chốt Chặn Vùng Đỏ giữa tuyến tiến sâu.", reward: { standard: 2, techScrap: 35 }, check: (t) => (t.v62ChokepointClears || 0) >= 1, prog: (t) => [Math.min(1, t.v62ChokepointClears || 0), 1] },
        { num: 265, id: "exp_v62_right_doll", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/inspirational.webp", title: "Đúng Người Đúng Việc", desc: "Kích hoạt thành công 3 lần nhánh hành động đặc quyền T-Doll trong các sự kiện thực địa.", reward: { targeted: 2, techScrap: 40 }, check: (t, g) => Math.max(t.v62QuirkTriggers || 0, (g && g.expQuirkTriggerCount) || 0) >= 3, prog: (t, g) => [Math.min(3, Math.max(t.v62QuirkTriggers || 0, (g && g.expQuirkTriggerCount) || 0)), 3] },
        { num: 266, id: "exp_v62_card_mastery", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/concentrated_fire.webp", title: "Nghệ Thuật Phối Thẻ", desc: "Đạt Cộng Hưởng tối đa 4/4 ★★ cho bất kỳ cột S.P.E.C.I.A.L. nào trong bảng Perk 7 cột.", reward: { standard: 2, techScrap: 45 }, check: (t) => (t.v62Synergy4Hits || 0) >= 1, prog: (t) => [Math.min(1, t.v62Synergy4Hits || 0), 1] },
        { num: 267, id: "exp_v62_elmo_legend", group: "expedition", subgroup: "🧭 Viễn Chinh · Thực Địa Bắc Commonwealth", icon: "assets/patrol/perks/local_leader.webp", title: "Huyền Thoại Tàu Elmo", desc: "Hoàn tất 1 chuyến đi có đồng thời Chỉ Thị Tác Chiến, mang đủ 3/3 Cổ Vật và vượt qua từ Tầng +1 trở lên.", reward: { targeted: 4, cores: 15, techScrap: 60 }, check: (t) => (t.v62LegendClears || 0) >= 1, prog: (t) => [Math.min(1, t.v62LegendClears || 0), 1] },
    ];
    // Phủ nền đồng đều 100% cho toàn bộ 175 thẻ Thành Tựu (ảnh riêng + xoay vòng danh mục chống trùng nền liền kề)
    (function assignAchievementBackgrounds() {
        const groupCursor = {};
        const prevGroupBg = {};
        let prevGlobalBg = "";
        let prev2GlobalBg = "";
        for (let i = 0; i < ACH_DEFS.length; i += 1) {
            const a = ACH_DEFS[i];
            const nextA = ACH_DEFS[i + 1];
            const nextFixed = nextA ? (ACH_BG_MAP[nextA.id] || "") : "";
            const fixed = ACH_BG_MAP[a.id];
            if (fixed) {
                a.bg_image = fixed;
            } else {
                const pool = ACH_GROUP_BG_POOLS[a.group] || ACH_GROUP_BG_POOLS.armory;
                const start = groupCursor[a.group] || 0;
                let chosen = pool[start % pool.length];
                for (let step = 0; step < pool.length; step += 1) {
                    const cand = pool[(start + step) % pool.length];
                    if (cand !== prevGlobalBg && cand !== prev2GlobalBg && cand !== prevGroupBg[a.group] && cand !== nextFixed) {
                        chosen = cand;
                        groupCursor[a.group] = start + step + 1;
                        break;
                    }
                }
                if (chosen === prevGlobalBg || chosen === prevGroupBg[a.group]) {
                    for (let step = 0; step < pool.length; step += 1) {
                        const cand = pool[(start + step) % pool.length];
                        if (cand !== prevGlobalBg && cand !== prevGroupBg[a.group]) {
                            chosen = cand;
                            groupCursor[a.group] = start + step + 1;
                            break;
                        }
                    }
                }
                a.bg_image = chosen;
            }
            prev2GlobalBg = prevGlobalBg;
            prevGlobalBg = a.bg_image;
            prevGroupBg[a.group] = a.bg_image;
        }
    })();

    function getLoadoutFavSet() {
        try {
            const arr = JSON.parse(localStorage.getItem("elmo_armory_loadout_v1") || "[]");
            if (Array.isArray(arr)) return new Set(arr.map(Number));
        } catch (_) {}
        return new Set();
    }

    function hasWeaponForCombo(t, g, wid, favSet) {
        const owned = g && g.ownedWeapons && Number(g.ownedWeapons[wid] || g.ownedWeapons[String(wid)] || 0) > 0;
        if (owned) return true;
        if (Array.isArray(t.viewedWeapons) && t.viewedWeapons.includes(wid)) return true;
        if (favSet && favSet.has(wid)) return true;
        return false;
    }

    function countComboSlots(t, g, slots) {
        const favSet = getLoadoutFavSet();
        let hit = 0;
        slots.forEach((slot) => {
            if (Array.isArray(slot)) {
                if (slot.some((wid) => hasWeaponForCombo(t, g, wid, favSet))) hit += 1;
            } else if (hasWeaponForCombo(t, g, slot, favSet)) {
                hit += 1;
            }
        });
        return hit;
    }

    function hasComboSet(t, g, slots) {
        return countComboSlots(t, g, slots) >= slots.length;
    }

    function progComboSet(t, g, slots) {
        return [Math.min(slots.length, countComboSlots(t, g, slots)), slots.length];
    }

    function countUnlockedEasterEggs(excludeIds = []) {
        return ACH_DEFS.filter((a) => a.group === "easter_egg" && !excludeIds.includes(a.id) && Boolean(achState.unlocked[a.id])).length;
    }

    function hasAny(arr, ids) { return ids.some((x) => arr.includes(x)); }
    function hasAll(arr, ids) { return ids.every((x) => arr.includes(x)); }
    function countIn(arr, ids) { return ids.filter((x) => arr.includes(x)).length; }
    function hasAllDolls(g, ids) { return ids.every((id) => (g.ownedDolls[id] || 0) > 0); }
    function countDolls(g, ids) { return ids.filter((id) => (g.ownedDolls[id] || 0) > 0).length; }
    function hasRangeEps(arr, a, b) {
        for (let i = a; i <= b; i++) if (!arr.includes("ep_" + String(i).padStart(2, "0"))) return false;
        return true;
    }
    function countRangeEps(arr, a, b) {
        let c = 0;
        for (let i = a; i <= b; i++) if (arr.includes("ep_" + String(i).padStart(2, "0"))) c += 1;
        return c;
    }

    function defaultTracker() {
        return {
            viewedWeapons: [],
            viewedUniverses: [],
            viewedFnvCount: 0,
            viewedDolls: [],
            viewedNpcs: [],
            filteredUniverses: [],
            heardSfx: [],
            readGunFactEps: [],
            lnChaptersDone: [],
            mapModes: [],
            secretKeywords: [],
            favCount: 0,
            randomClicks: 0,
            prodCount: 0,
            lunchboxOpens: 0,
            dismantleCount: 0,
            dismantleItems: 0,
            mapOpened: 0,
            holotapePlayed: 0,
            double5In10: 0,
            curWin50Streak: 0,
            bestWin50Streak: 0,
            shopBuys: 0,
            saveExports: 0,
            crosslinkJumps: 0,
            statusOpened: 0,
            fontAdjusted: 0,
            elmoLogoClicks: 0,
            fo4LogoClicks: 0,
            mechtyPokes: 0,
            maylingBegs: 0,
            doroPokes: 0,
            dorothyMiracle: false,
            dorothyActiveForm: false,
            // V3.1 — 60 Easter Egg Tracker Fields
            umpClicks: 0,
            konamiPhysical: false,
            nightOrLowBattery: false,
            doroCaught: 0,
            mineDetonated: 0,
            fastScrollDone: false,
            activeSeconds: 0,
            gibberishSearch: false,
            cardSpam10: false,
            idle3Min: false,
            f12Pressed: false,
            teaTimeVisit: false,
            rapid4Weapons: false,
            viewedMeleeIds: [],
            viewedEnergyIds: [],
            chibiDetailClicks: 0,
            modSwitchClicks: 0,
            prod404Done: false,
            heavyProdCount: 0,
            plannerRuns: 0,
            clashImports: 0,
            maylingPokes: 0,
            squadMoves: 0,
            squadBgs: [],
            oathLangToggles: 0,
            radioOpens: 0,
            radioChannels: [],
            radioLocalLoads: 0,
            radioModeSwitches: 0,
            cutscenesSeen: [],
            // V3.6 Tracker Fields
            readLnEps: [],
            wattzDossierOpened: false,
            viewedMapNodes: [],
            statusTabsViewed: [],
            compared46mm: false,
            // V3.9 Tracker Fields (Sảnh Thệ Ước, Thẻ Chỉ Huy & Hooks Phòng Huấn Luyện Phần B2)
            chibiStyleSwitches: 0,
            chibiVictoryCount: 0,
            officialDescDolls: [],
            oathHallOpens: 0,
            oathNicknamesSet: 0,
            commanderCardExports: 0,
            arcadePlays: 0,
            bestVoiceStreak: 0,
            bestWeaponStreak: 0,
            hackWins: 0,
            hackMasterWins: 0,
            bestMemoryMoves: 0,
            arcadeTotalCorrect: 0,
            arcadeRewardsClaimed: 0,
            // V4.1c Tracker Fields (7 Thành Tựu Mayling Shen V0 -> V6 MAX)
            arcadeCampaignCleared6: false,
            arcadeCampaignChapters: 0,
            maylingVoiceFreeWin: 0,
            maylingSilFreeWin: 0,
            hackExpertPlusWins: 0,
            maylingMem4x4FreeWin: 0,
            mayling2048Free256: 0,
            maylingCafeFeverZeroMiss: 0,
            // V6.0d Tracker Fields (6 Thành Tựu Viễn Chinh V6.0 #250 -> #255)
            v60MaxDiscoveredInRun: 0,
            v60BunkerTowerScan: false,
            v60CaravanEscortsDone: 0,
            v60BossRushWins: 0,
            v60CrossQuestsDone: 0,
            v60MajorHubFullClears: 0,
            v60SquadRotations: 0,
            // 12 Thành Tựu Thực Địa Bắc Commonwealth (#256 -> #267)
            v62DirectiveClears: 0,
            v62BountyHunts: 0,
            v62RaceTimeClears: 0,
            v62SeenRelicIds: [],
            v62ArchimedesUses: 0,
            v62DeathDefies: 0,
            v62OverstayT1Wins: 0,
            v62OverstayT2Wins: 0,
            v62ChokepointClears: 0,
            v62QuirkTriggers: 0,
            v62Synergy4Hits: 0,
            v62LegendClears: 0,
        };
    }

    let achState = {
        unlocked: {},  // { achId: "HH:MM DD/MM" }
        claimed: {},   // { achId: true }
        tracker: defaultTracker(),
    };

    function sanitizeAchState(raw) {
        const base = { unlocked: {}, claimed: {}, tracker: defaultTracker() };
        if (!raw || typeof raw !== "object") return base;
        if (raw.unlocked && typeof raw.unlocked === "object") base.unlocked = Object.assign({}, raw.unlocked);
        if (raw.claimed && typeof raw.claimed === "object") base.claimed = Object.assign({}, raw.claimed);
        if (raw.tracker && typeof raw.tracker === "object") {
            const tr = Object.assign(defaultTracker(), raw.tracker);
            [
                "viewedWeapons", "viewedUniverses", "viewedDolls", "viewedNpcs",
                "filteredUniverses", "heardSfx", "readGunFactEps", "lnChaptersDone",
                "mapModes", "secretKeywords", "viewedMeleeIds", "viewedEnergyIds",
                "squadBgs", "radioChannels", "cutscenesSeen",
                "readLnEps", "viewedMapNodes", "statusTabsViewed", "officialDescDolls",
                "v62SeenRelicIds",
            ].forEach((k) => {
                tr[k] = Array.isArray(tr[k]) ? Array.from(new Set(tr[k])) : [];
            });
            base.tracker = tr;
        }
        return base;
    }

    function loadAchState() {
        try {
            const raw = JSON.parse(localStorage.getItem(ACH_STORAGE_KEY) || "null");
            achState = sanitizeAchState(raw);
        } catch (_) {
            achState = sanitizeAchState(null);
        }
    }

    function saveAchState() {
        try { localStorage.setItem(ACH_STORAGE_KEY, JSON.stringify(achState)); } catch (_) {}
    }

    loadAchState();

    // === ÂM THANH WEBAUDIO VUI TAI & SẠCH SẼ (ĐỒNG BỘ VỚI CÀI ĐẶT SFX TOÀN TRANG) ===
    let achAudioCtx = null;
    function getAchAudioCtx() {
        try {
            if (!achAudioCtx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (AC) achAudioCtx = new AC();
            }
            if (achAudioCtx && achAudioCtx.state === "suspended") achAudioCtx.resume().catch(() => {});
            return achAudioCtx;
        } catch (_) {
            return null;
        }
    }

    function getAudioVol() {
        if (typeof window.__elmoGetAudioConfig === "function") {
            const cfg = window.__elmoGetAudioConfig();
            if (!cfg || !cfg.enabled || cfg.volume <= 0) return 0;
            return Math.max(0.05, Math.min(1, Number(cfg.volume || 0.45)));
        }
        return 0.45;
    }

    function playToneSequence(notes, volScale = 0.28) {
        const master = getAudioVol();
        if (master <= 0) return;
        const ctx = getAchAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime + 0.01;
        notes.forEach(([freq, start, dur, type = "triangle", gainMul = 1.0]) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now + start);
            const peak = Math.min(0.45, master * volScale * gainMul);
            g.gain.setValueAtTime(0.0001, now + start);
            g.gain.exponentialRampToValueAtTime(peak, now + start + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + start);
            osc.stop(now + start + dur + 0.03);
        });
    }

    function playAchSfx(kind) {
        if (getAudioVol() <= 0) return;
        if (kind === "medal") {
            // Fallout Perk / GFL2 Medal Fanfare (C5 -> E5 -> G5 -> C6)
            playToneSequence([
                [523.25, 0.00, 0.11, "triangle", 1.0],
                [659.25, 0.09, 0.11, "triangle", 1.0],
                [783.99, 0.18, 0.13, "triangle", 1.1],
                [1046.50, 0.28, 0.36, "sine", 1.2],
                [783.99, 0.28, 0.30, "triangle", 0.5],
            ], 0.32);
        } else if (kind === "dorothy") {
            // Angelic Pilgrim Bell / Celestial Harp Chord (F#5 - A#5 - C#6 - F#6)
            playToneSequence([
                [739.99, 0.00, 0.55, "sine", 1.0],
                [932.33, 0.08, 0.55, "sine", 1.0],
                [1108.73, 0.16, 0.65, "sine", 1.1],
                [1479.98, 0.25, 0.90, "sine", 1.2],
                [2217.46, 0.34, 0.70, "triangle", 0.55],
            ], 0.34);
        } else if (kind === "doro") {
            // Playful "Dorororo~!" bouncy bubbly chirp
            playToneSequence([
                [660, 0.00, 0.08, "sine", 1.0],
                [880, 0.07, 0.08, "sine", 1.0],
                [988, 0.14, 0.08, "sine", 1.1],
                [1175, 0.21, 0.09, "sine", 1.1],
                [880, 0.30, 0.09, "triangle", 0.9],
                [1318, 0.38, 0.22, "sine", 1.15],
            ], 0.30);
        } else if (kind === "konami") {
            // Nostalgic 8-bit 1-UP Power-up
            playToneSequence([
                [330, 0.00, 0.08, "square", 0.55],
                [392, 0.08, 0.08, "square", 0.55],
                [659, 0.16, 0.08, "square", 0.6],
                [523, 0.24, 0.08, "square", 0.6],
                [587, 0.32, 0.08, "square", 0.6],
                [784, 0.40, 0.20, "square", 0.65],
            ], 0.22);
        } else if (kind === "fo4_pip") {
            // Vault-Tec Pip-Boy Retro Chime
            playToneSequence([
                [880, 0.00, 0.07, "square", 0.45],
                [1174, 0.08, 0.07, "square", 0.45],
                [1396, 0.16, 0.16, "triangle", 0.85],
                [1760, 0.28, 0.24, "sine", 0.9],
            ], 0.26);
        } else if (kind === "elmo_horn") {
            // MBV Elmo Train-Truck Double Horn + Tactical Chime
            playToneSequence([
                [220, 0.00, 0.18, "sawtooth", 0.45],
                [277, 0.00, 0.18, "sawtooth", 0.40],
                [220, 0.22, 0.28, "sawtooth", 0.48],
                [277, 0.22, 0.28, "sawtooth", 0.42],
                [880, 0.50, 0.20, "triangle", 0.7],
            ], 0.26);
        } else if (kind === "sleepy") {
            // Sleepy descending yawn chime for Mechty
            playToneSequence([
                [587, 0.00, 0.16, "sine", 0.9],
                [523, 0.15, 0.18, "sine", 0.8],
                [440, 0.32, 0.28, "sine", 0.7],
                [392, 0.52, 0.36, "sine", 0.6],
            ], 0.28);
        } else if (kind === "zako" || kind === "gugu") {
            // Cheeky boing / taunt chime
            playToneSequence([
                [740, 0.00, 0.09, "triangle", 0.95],
                [987, 0.09, 0.09, "triangle", 1.0],
                [740, 0.18, 0.09, "triangle", 0.95],
                [1174, 0.27, 0.22, "sine", 1.1],
            ], 0.28);
        } else if (kind === "claim") {
            playToneSequence([
                [784, 0.00, 0.08, "sine", 1.0],
                [1046, 0.07, 0.10, "sine", 1.1],
                [1568, 0.15, 0.22, "sine", 1.15],
            ], 0.28);
        }
    }

    // === CSS + DOM TỰ CHÈN (KHÔNG LÀM PHÌNH preview.html) ===
    const ACH_CSS = `
        .ach-nav-btn {
            position: relative;
            border: 1.5px solid rgba(251, 191, 36, 0.58);
            background: linear-gradient(135deg, rgba(44, 28, 10, 0.90), rgba(14, 20, 32, 0.94));
            color: #fef08a; padding: 7px 14px; border-radius: 8px;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13px; font-weight: 700;
            letter-spacing: 0.03em; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
            transition: transform 0.16s ease, border-color 0.16s ease, opacity 0.16s ease, background-color 0.16s ease, color 0.16s ease; white-space: nowrap;
            box-shadow: 0 4px 14px rgba(245, 158, 11, 0.14);
        }
        .ach-nav-btn:hover { border-color: #fde047; background: linear-gradient(135deg, rgba(245, 158, 11, 0.28), rgba(255, 107, 43, 0.22)); color: #fff; transform: translateY(-1px); box-shadow: 0 6px 18px rgba(251, 191, 36, 0.26); }
        .ach-red-dot {
            display: none; width: 9px; height: 9px; border-radius: 50%;
            background: #ef4444; box-shadow: 0 0 10px #ef4444, 0 0 0 2px rgba(239, 68, 68, 0.35);
            animation: achDotPulse 1.3s infinite;
        }
        .ach-red-dot.visible { display: inline-block; }
        @keyframes achDotPulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.3); opacity: 0.72; } }

        /* Banner trượt Fallout Perk / GFL2 Medal khi mở khóa thành tựu */
        .ach-banner-host {
            position: fixed; top: 18px; right: 18px; z-index: 320;
            display: flex; flex-direction: column; gap: 9px; pointer-events: none;
            max-width: min(390px, calc(100vw - 28px));
        }
        .ach-toast-card {
            pointer-events: auto; cursor: pointer;
            background: linear-gradient(135deg, rgba(22, 18, 12, 0.97), rgba(11, 16, 26, 0.98));
            border: 1.5px solid #fbbf24; border-left: 5px solid #ff6b2b; border-radius: 11px;
            padding: 11px 14px; display: flex; align-items: center; gap: 11px;
            box-shadow: 0 14px 36px rgba(0, 0, 0, 0.72), 0 0 24px rgba(251, 191, 36, 0.28);
            animation: achSlideIn 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .ach-toast-card.miracle {
            border-color: #f472b6; border-left-color: #f9a8d4;
            background: linear-gradient(135deg, rgba(72, 16, 52, 0.97), rgba(20, 14, 34, 0.98));
            box-shadow: 0 14px 40px rgba(244, 114, 182, 0.45), 0 0 32px rgba(251, 191, 36, 0.35);
        }
        .ach-toast-card.leaving { animation: achSlideOut 0.28s ease-in forwards; }
        @keyframes achSlideIn { from { opacity: 0; transform: translateX(46px) scale(0.95); } to { opacity: 1; transform: translateX(0) scale(1); } }
        @keyframes achSlideOut { to { opacity: 0; transform: translateX(46px) scale(0.96); } }
        .ach-toast-ico {
            width: 40px; height: 40px; border-radius: 9px; flex-shrink: 0;
            background: radial-gradient(circle, rgba(251, 191, 36, 0.28), rgba(15, 23, 42, 0.92));
            border: 1px solid rgba(251, 191, 36, 0.55);
            display: flex; align-items: center; justify-content: center; font-size: 21px;
        }
        .ach-toast-kicker { font-family: var(--font-mono); font-size: 10px; font-weight: 700; color: #fbbf24; letter-spacing: 0.08em; text-transform: uppercase; }
        .ach-toast-title { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 14.5px; font-weight: 700; color: #fff; line-height: 1.25; margin-top: 1px; }
        .ach-toast-rew { font-family: var(--font-mono); font-size: 10.5px; color: #6ee7b7; margin-top: 2px; }
        @media (max-width: 768px) {
            .ach-banner-host {
                top: 6px; right: 8px; left: 8px; max-width: none; gap: 0;
            }
            .ach-toast-card {
                padding: 6px 10px; gap: 8px; border-radius: 8px;
                box-shadow: 0 6px 16px rgba(0, 0, 0, 0.65);
            }
            .ach-toast-ico { width: 30px; height: 30px; border-radius: 6px; font-size: 16px; }
            .ach-toast-ico img { width: 24px !important; height: 24px !important; }
            .ach-toast-kicker { font-size: 9px; letter-spacing: 0.05em; }
            .ach-toast-title { font-size: 12.5px; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .ach-toast-rew { font-size: 9.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        }

        /* Modal Bảng 100 Thành Tựu */
        .ach-modal-backdrop {
            position: fixed; inset: 0; z-index: 270; background: rgba(4, 8, 14, 0.88);
            backdrop-filter: blur(8px); display: none; align-items: center; justify-content: center; padding: 14px;
        }
        @media (max-width: 960px), (hover: none) {
            .ach-modal-backdrop { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; background: rgba(4, 8, 14, 0.94); }
        }
        .ach-modal-backdrop.open { display: flex; animation: fadeIn 0.16s ease-out; }
        .ach-dialog {
            width: min(1040px, 100%); max-height: 90vh;
            background: linear-gradient(180deg, #151e2d 0%, #0a1019 100%);
            border: 2px solid #fbbf24; border-radius: 14px;
            display: flex; flex-direction: column; overflow: hidden;
            box-shadow: 0 26px 76px rgba(0, 0, 0, 0.90);
        }
        .ach-head {
            padding: 14px 18px; background: rgba(8, 13, 21, 0.96);
            border-bottom: 1px solid rgba(251, 191, 36, 0.32);
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
        }
        .ach-progress-strip {
            padding: 10px 18px; background: rgba(9, 15, 25, 0.90);
            border-bottom: 1px solid rgba(56, 78, 106, 0.42);
            display: flex; flex-wrap: wrap; align-items: center; gap: 12px;
        }
        .ach-bar-track { flex: 1; min-width: 180px; height: 10px; border-radius: 99px; background: #0f172a; border: 1px solid rgba(251, 191, 36, 0.35); overflow: hidden; }
        .ach-bar-fill { height: 100%; background: linear-gradient(90deg, #ff6b2b, #fbbf24, #34d399); border-radius: 99px; transition: width 0.3s ease; }
        .ach-filters-bar {
            padding: 10px 18px; background: rgba(7, 11, 19, 0.86);
            border-bottom: 1px solid rgba(56, 78, 106, 0.38);
            display: flex; flex-direction: column; gap: 8px;
        }
        .ach-group-row, .ach-status-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .ach-fbtn {
            border: 1px solid rgba(64, 88, 118, 0.60); background: #0b121e; color: #cbd5e1;
            padding: 5px 10px; border-radius: 7px; font-family: "Chakra Petch", var(--font-ui), sans-serif;
            font-size: 12px; font-weight: 700; cursor: pointer;
            display: inline-flex; align-items: center; gap: 5px;
            transition: transform 0.14s ease, border-color 0.14s ease, opacity 0.14s ease, background-color 0.14s ease, color 0.14s ease;
        }
        .ach-fbtn:hover { border-color: #fbbf24; color: #fff; }
        .ach-fbtn.active { border-color: #fbbf24; background: rgba(251, 191, 36, 0.18); color: #fef08a; }
        .ach-scroll {
            flex: 1; min-height: 0; overflow-y: auto; padding: 14px 18px 20px;
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: max-content; gap: 10px; align-content: start;
        }
        @media (max-width: 760px) { .ach-scroll { grid-template-columns: 1fr; } }
        .ach-card {
            position: relative; min-height: 104px;
            background: rgba(13, 20, 32, 0.92); border: 1px solid rgba(56, 78, 106, 0.52);
            border-left: 4px solid var(--g-accent, #64748b); border-radius: 10px;
            padding: 10px 12px; display: flex; flex-direction: column; gap: 6px;
        }
        .ach-card.unlocked { border-color: rgba(251, 191, 36, 0.55); background: linear-gradient(135deg, rgba(36, 26, 12, 0.82), rgba(13, 20, 32, 0.94)); }
        .ach-card.has-bg {
            background-image:
                linear-gradient(90deg, rgba(11, 16, 24, 0.96) 0%, rgba(11, 16, 24, 0.72) 55%, rgba(11, 16, 24, 0.45) 100%),
                var(--ach-bg);
            background-size: cover;
            background-position: right center;
        }
        .ach-card.has-bg.unlocked {
            background-image:
                linear-gradient(90deg, rgba(24, 18, 10, 0.94) 0%, rgba(14, 19, 28, 0.68) 55%, rgba(11, 16, 24, 0.36) 100%),
                var(--ach-bg);
        }
        .ach-card.has-bg.secret-blur {
            background-image:
                linear-gradient(90deg, rgba(11, 16, 24, 0.97) 0%, rgba(11, 16, 24, 0.88) 58%, rgba(11, 16, 24, 0.78) 100%),
                var(--ach-bg);
        }
        .ach-card.has-bg .ach-title,
        .ach-card.has-bg .ach-desc {
            text-shadow: 0 1px 4px rgba(0, 0, 0, 0.88);
        }
        .ach-card.claimable { border-color: #fbbf24; box-shadow: 0 0 18px rgba(251, 191, 36, 0.24); }
        .ach-card.locked { opacity: 0.84; }
        .ach-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
        .ach-card-head-left { display: flex; align-items: flex-start; gap: 10px; min-width: 0; flex: 1; }
        .ach-icon-badge {
            width: 48px; height: 48px; border-radius: 9px; flex-shrink: 0;
            background: radial-gradient(circle at 50% 45%, rgba(251, 191, 36, 0.16), rgba(8, 13, 22, 0.90));
            border: 1.5px solid rgba(148, 163, 184, 0.38);
            display: flex; align-items: center; justify-content: center; padding: 3px; box-sizing: border-box;
        }
        .ach-card.unlocked .ach-icon-badge { border-color: rgba(251, 191, 36, 0.68); box-shadow: 0 0 12px rgba(251, 191, 36, 0.22); }
        .ach-icon-badge img { width: 100%; height: 100%; object-fit: contain; display: block; }
        .ach-card.locked .ach-icon-badge img { filter: grayscale(0.45) brightness(0.82); }
        .ach-num { font-family: var(--font-mono); font-size: 10px; font-weight: 700; color: var(--g-accent, #94a3b8); display: inline-flex; align-items: center; gap: 5px; }
        .ach-title { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 14.5px; font-weight: 700; color: #f8fafc; line-height: 1.25; }
        .ach-desc { font-size: 12px; color: #cbd5e1; line-height: 1.45; margin: 0; }
        .ach-card-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 7px; margin-top: auto; padding-top: 4px; border-top: 1px solid rgba(255, 255, 255, 0.08); }
        .ach-rew-pill { font-family: var(--font-mono); font-size: 10.5px; color: #fde68a; background: rgba(18, 14, 8, 0.72); border: 1px solid rgba(245, 158, 11, 0.42); padding: 2px 7px; border-radius: 5px; display: inline-flex; align-items: center; gap: 5px; }
        .ach-prog-txt { font-family: var(--font-mono); font-size: 10.5px; color: #cbd5e1; }
        .ach-claim-btn {
            border: 1px solid #fde047; background: linear-gradient(135deg, #f59e0b, #ea580c); color: #090d14;
            padding: 4px 11px; border-radius: 6px; font-family: "Chakra Petch", var(--font-ui), sans-serif;
            font-size: 12px; font-weight: 700; cursor: pointer;
            display: inline-flex; align-items: center; gap: 5px;
        }
        .ach-claim-btn:hover { filter: brightness(1.1); }
        .ach-done-badge { font-family: var(--font-mono); font-size: 10.5px; font-weight: 700; color: #34d399; }

        /* Chớp sáng hồng-trắng thánh khiết 1% Dorothy Miracle */
        .dorothy-holy-flash {
            position: fixed; inset: 0; z-index: 330; pointer-events: none; opacity: 0;
            background: radial-gradient(circle at 50% 45%, #ffffff 0%, #fbcfe8 38%, #f472b6 78%, rgba(236, 72, 153, 0.4) 100%);
        }
        .dorothy-holy-flash.flashing { animation: dorothyHolyAnim 1.15s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        @keyframes dorothyHolyAnim {
            0% { opacity: 0; }
            22% { opacity: 0.96; }
            48% { opacity: 0.85; }
            100% { opacity: 0; }
        }
        .roast-dialog.dorothy-pilgrim {
            border: 2.5px solid #f9a8d4 !important;
            background: linear-gradient(180deg, #3b1230 0%, #1d0c24 45%, #0c0a16 100%) !important;
            box-shadow: 0 0 60px rgba(244, 114, 182, 0.55), 0 0 100px rgba(255, 255, 255, 0.22) !important;
        }
        .dorothy-toggle-btn {
            border: 1.5px solid #f9a8d4; background: linear-gradient(135deg, rgba(244, 114, 182, 0.28), rgba(255, 255, 255, 0.16));
            color: #fdf2f8; padding: 4px 11px; border-radius: 99px;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 12px; font-weight: 700;
            cursor: pointer; transition: transform 0.16s ease, border-color 0.16s ease, opacity 0.16s ease; white-space: nowrap;
        }
        .dorothy-toggle-btn:hover { background: linear-gradient(135deg, #ec4899, #f9a8d4); color: #090d14; box-shadow: 0 0 16px rgba(244, 114, 182, 0.65); }

        /* === RICH EASTER EGG POPUPS (HOMETE / BIG IRON / MGS ALERT ! / MAYLING OVERTIME) === */
        .easter-visual-host {
            position: fixed; inset: 0; z-index: 295; pointer-events: none;
            display: flex; align-items: center; justify-content: center; padding: 18px;
        }
        .easter-card {
            pointer-events: auto; position: relative;
            max-width: min(460px, 92vw); padding: 16px 20px; border-radius: 14px;
            background: linear-gradient(155deg, rgba(16, 24, 38, 0.97), rgba(8, 12, 22, 0.98));
            border: 2px solid #fbbf24;
            box-shadow: 0 24px 65px rgba(0, 0, 0, 0.86), 0 0 36px rgba(251, 191, 36, 0.28);
            display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center;
            animation: easterPopIn 0.34s cubic-bezier(0.22, 1.32, 0.36, 1) forwards;
        }
        .easter-card.homete { border-color: #f9a8d4; box-shadow: 0 24px 65px rgba(0,0,0,0.85), 0 0 42px rgba(244,114,182,0.36); }
        .easter-card.bigiron { border-color: #f59e0b; background: linear-gradient(155deg, rgba(44, 26, 8, 0.97), rgba(16, 10, 6, 0.98)); box-shadow: 0 24px 65px rgba(0,0,0,0.88), 0 0 40px rgba(245,158,11,0.38); }
        .easter-card.mayling { border-color: #38bdf8; box-shadow: 0 24px 65px rgba(0,0,0,0.86), 0 0 38px rgba(56,189,248,0.35); }
        .easter-card.mgs {
            border-color: #ef4444; background: radial-gradient(circle at 50% 30%, rgba(72, 10, 14, 0.97), rgba(10, 6, 10, 0.98));
            box-shadow: 0 24px 70px rgba(0, 0, 0, 0.92), 0 0 55px rgba(239, 68, 68, 0.55);
        }
        .easter-close-x {
            position: absolute; top: 8px; right: 10px; border: none; background: transparent;
            color: #94a3b8; font-size: 20px; line-height: 1; cursor: pointer; padding: 2px 6px; border-radius: 6px;
        }
        .easter-close-x:hover { color: #fff; background: rgba(255, 255, 255, 0.10); }
        .easter-chibi-stage {
            position: relative; width: 132px; height: 132px; display: flex; align-items: center; justify-content: center;
        }
        .easter-chibi-img {
            width: 124px; height: 124px; object-fit: contain;
            filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.65));
            animation: easterChibiBounce 0.62s ease-in-out infinite alternate;
        }
        .easter-chibi-img.pat-boost { animation: easterPatBoost 0.45s cubic-bezier(0.22, 1.4, 0.36, 1) 2; }
        .easter-badge-float {
            position: absolute; top: 2px; right: 4px; font-size: 24px;
            animation: easterFloatDrop 0.85s ease-in-out infinite;
            filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.7));
        }
        .easter-mgs-bang {
            font-family: "Russo One", "Impact", "Chakra Petch", sans-serif;
            font-size: 112px; line-height: 0.92; font-weight: 900; color: #ff2e2e;
            text-shadow: 0 0 28px rgba(239, 68, 68, 0.95), 0 0 60px rgba(255, 60, 60, 0.65), 0 6px 0 #7f1d1d;
            animation: easterMgsBang 0.42s cubic-bezier(0.18, 1.55, 0.36, 1) forwards;
            user-select: none;
        }
        .easter-kicker {
            font-family: var(--font-mono); font-size: 10.5px; font-weight: 700;
            letter-spacing: 0.12em; text-transform: uppercase; color: #fde68a;
        }
        .easter-title {
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 18px; font-weight: 700; color: #fff; margin: 0;
        }
        .easter-quote {
            font-size: 13px; color: #e2e8f0; line-height: 1.5; margin: 0;
        }
        .easter-actions {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin-top: 4px;
        }
        .easter-act-btn {
            border: 1.5px solid #fbbf24; background: linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(234, 88, 12, 0.35));
            color: #fef3c7; padding: 6px 13px; border-radius: 8px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 12.5px; font-weight: 700;
            transition: transform 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
        }
        .easter-act-btn:hover { background: linear-gradient(135deg, #f59e0b, #ea580c); color: #090d14; transform: translateY(-1px); }
        .easter-act-btn.pink { border-color: #f9a8d4; background: rgba(244, 114, 182, 0.22); color: #fdf2f8; }
        .easter-act-btn.pink:hover { background: #ec4899; color: #fff; }
        @keyframes easterPopIn {
            0% { opacity: 0; transform: scale(0.74) translateY(18px); }
            100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes easterChibiBounce {
            0% { transform: translateY(0) rotate(-3deg) scale(1); }
            100% { transform: translateY(-12px) rotate(3deg) scale(1.05); }
        }
        @keyframes easterPatBoost {
            0%, 100% { transform: translateY(0) scale(1); }
            45% { transform: translateY(-20px) scale(1.12, 0.94); }
        }
        @keyframes easterFloatDrop {
            0% { transform: translateY(-4px) scale(0.92); opacity: 0.85; }
            60% { transform: translateY(8px) scale(1.1); opacity: 1; }
            100% { transform: translateY(12px) scale(0.9); opacity: 0.35; }
        }
        @keyframes easterMgsBang {
            0% { transform: scale(0.25) rotate(-8deg); opacity: 0; }
            65% { transform: scale(1.22) rotate(2deg); opacity: 1; }
            100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        .ach-theater-btn {
            border: 1px solid rgba(192, 132, 252, 0.55); background: rgba(88, 28, 135, 0.28);
            color: #e9d5ff; padding: 6px 12px; border-radius: 8px;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 12.5px; font-weight: 700;
            cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
            transition: transform 0.14s ease, border-color 0.14s ease, background-color 0.14s ease, color 0.14s ease;
        }
        .ach-theater-btn:hover { border-color: #fbbf24; color: #fef08a; transform: translateY(-1px); }
        .ach-theater-btn.active { border-color: #fbbf24; background: rgba(251, 191, 36, 0.22); color: #fef08a; }
        .ach-theater-grid {
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px;
            padding: 14px 18px 20px; overflow-y: auto; flex: 1; align-content: start;
        }
        @media (max-width: 760px) { .ach-theater-grid { grid-template-columns: 1fr; } }
        .ach-cs-card {
            display: flex; align-items: center; gap: 12px; padding: 11px 13px; border-radius: 11px;
            background: rgba(13, 20, 32, 0.94); border: 1px solid rgba(71, 96, 128, 0.52);
            border-left: 4px solid var(--cs-acc, #c084fc);
        }
        .ach-cs-card.locked { opacity: 0.72; }
        .ach-cs-thumb {
            width: 64px; height: 64px; border-radius: 9px; flex-shrink: 0;
            background: rgba(7, 11, 19, 0.92); border: 1px solid rgba(148, 163, 184, 0.28);
            display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 4px;
        }
        .ach-cs-thumb img { width: 100%; height: 100%; object-fit: contain; }
        .ach-cs-card.locked .ach-cs-thumb img { filter: brightness(0.18) blur(1px); }
        .ach-cs-replay {
            border: 1px solid rgba(192, 132, 252, 0.65); background: linear-gradient(135deg, rgba(147, 51, 234, 0.38), rgba(56, 189, 248, 0.22));
            color: #f3e8ff; padding: 5px 11px; border-radius: 7px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 12px; font-weight: 700;
            white-space: nowrap; transition: transform 0.14s ease, border-color 0.14s ease;
        }
        .ach-cs-replay:hover { border-color: #fbbf24; color: #fef08a; transform: translateY(-1px); }
    `;

    function injectUi() {
        if (!document.getElementById("elmoAchStyles")) {
            const st = document.createElement("style");
            st.id = "elmoAchStyles";
            st.textContent = ACH_CSS;
            document.head.appendChild(st);
        }

        // Nút phụ 🏆 Thành Tựu (0/160) gắn gọn đẹp cuối hàng .hud-stats trong Header (KHÔNG làm rớt dòng 3 Tab chính!)
        const statsHost = document.querySelector(".hud-header .hud-stats") || document.querySelector(".hud-header");
        if (statsHost && !document.getElementById("btnOpenAchievements")) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "btnOpenAchievements";
            btn.className = "ach-nav-btn";
            btn.title = `Mở Bảng ${ACH_DEFS.length} Thành Tựu Đa Vũ Trụ & Easter Egg`;
            btn.innerHTML = `${achIconImg(ACH_UI_ICONS.trophy, "md")} Thành Tựu <span class="tab-pill" id="achNavCount">0/${ACH_DEFS.length}</span><span class="ach-red-dot" id="achRedDot" aria-label="Có thưởng chưa nhận"></span>`;
            btn.addEventListener("click", openAchievementModal);
            statsHost.appendChild(btn);
            statsHost.classList.add("has-ach-btn");
        }

        if (!document.getElementById("achBannerHost")) {
            const host = document.createElement("div");
            host.id = "achBannerHost";
            host.className = "ach-banner-host";
            document.body.appendChild(host);
        }

        if (!document.getElementById("dorothyHolyFlash")) {
            const fl = document.createElement("div");
            fl.id = "dorothyHolyFlash";
            fl.className = "dorothy-holy-flash";
            fl.setAttribute("aria-hidden", "true");
            document.body.appendChild(fl);
        }

        if (!document.getElementById("achievementModal")) {
            const modal = document.createElement("div");
            modal.id = "achievementModal";
            modal.className = "ach-modal-backdrop";
            modal.setAttribute("role", "dialog");
            modal.setAttribute("aria-modal", "true");
            modal.innerHTML = `
                <div class="ach-dialog">
                    <div class="ach-head">
                        <div>
                            <h3 style="margin:0; font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:20px; color:#fff; display:inline-flex; align-items:center; gap:8px;">${achIconImg(ACH_UI_ICONS.trophy, "lg")} THÀNH TỰU</h3>
                        </div>
                        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                            <button type="button" class="ach-theater-btn" id="btnToggleCutsceneTheater" title="Mở Rạp Cutscene để xem lại mọi cảnh đặc biệt đã mở khóa">🎬 Rạp Cutscene (0/11)</button>
                            <button type="button" class="g-btn claim-260" id="btnClaimAllAch" style="display:none; align-items:center; gap:6px;">${achIconImg(ACH_UI_ICONS.reward, "sm")} Nhận Tất Cả Phần Thưởng</button>
                            <button type="button" class="icon-btn close-btn" id="closeAchModalBtn">&times;</button>
                        </div>
                    </div>
                    <div class="ach-progress-strip" id="achProgressStrip">
                        <span style="font-family:'Chakra Petch',var(--font-mono),sans-serif; font-size:14px; font-weight:700; color:#fde047;" id="achProgressVal">0 / ${ACH_DEFS.length} (0%)</span>
                        <div class="ach-bar-track"><div class="ach-bar-fill" id="achProgressFill" style="width:0%"></div></div>
                        <button type="button" class="ach-fbtn" id="achMaylingProgPill" title="Lọc 7 Thành Tựu thưởng Kỹ Sư Elmo Mayling Shen (V0 → V6 MAX)" style="border-color:rgba(251,191,36,0.65); color:#fde047; font-family:var(--font-mono); font-size:11px; font-weight:800;">🔧 Mayling Thành Tựu: 0/7</button>
                        <span style="font-family:var(--font-mono); font-size:11px; color:#6ee7b7;" id="achUnclaimedMeta">Chưa nhận: 0</span>
                    </div>
                    <div class="ach-filters-bar" id="achFiltersBar">
                        <div class="ach-group-row" id="achGroupFilters"></div>
                        <div class="ach-status-row" id="achStatusFilters">
                            <button type="button" class="ach-fbtn active" data-ach-status="all">Tất cả</button>
                            <button type="button" class="ach-fbtn" data-ach-status="claimable">${achIconImg(ACH_UI_ICONS.reward, "sm")} Chưa nhận thưởng</button>
                            <button type="button" class="ach-fbtn" data-ach-status="unlocked">✓ Đã đạt</button>
                            <button type="button" class="ach-fbtn" data-ach-status="locked">🔒 Chưa đạt</button>
                            <input type="text" id="achSearchInput" class="search-input" style="max-width:220px; padding:4px 9px; margin-left:auto; font-size:12px;" placeholder="Tìm tên thành tựu...">
                        </div>
                    </div>
                    <div class="ach-scroll" id="achGridHost"></div>
                    <div class="ach-theater-grid" id="achTheaterHost" style="display:none;"></div>
                </div>
            `;
            document.body.appendChild(modal);

            modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });
            document.getElementById("closeAchModalBtn").addEventListener("click", () => modal.classList.remove("open"));
            document.getElementById("btnClaimAllAch").addEventListener("click", claimAllAchievements);
            document.getElementById("btnToggleCutsceneTheater").addEventListener("click", () => {
                achTheaterMode = !achTheaterMode;
                renderAchievementModal();
            });
            document.getElementById("achSearchInput").addEventListener("input", renderAchievementModal);
            const mayPill = document.getElementById("achMaylingProgPill");
            if (mayPill) {
                mayPill.addEventListener("click", () => {
                    achTheaterMode = false;
                    activeAchGroup = "all";
                    activeAchStatus = "all";
                    document.querySelectorAll("#achStatusFilters [data-ach-status]").forEach((x) => x.classList.toggle("active", x.dataset.achStatus === "all"));
                    const inp = document.getElementById("achSearchInput");
                    if (inp) inp.value = inp.value.trim().toLowerCase() === "ach_mayling" ? "" : "ach_mayling";
                    renderAchievementModal();
                });
            }
            document.getElementById("achStatusFilters").addEventListener("click", (e) => {
                const b = e.target.closest("[data-ach-status]");
                if (!b) return;
                activeAchStatus = b.dataset.achStatus || "all";
                document.querySelectorAll("#achStatusFilters [data-ach-status]").forEach((x) => x.classList.toggle("active", x === b));
                renderAchievementModal();
            });
            document.getElementById("achGridHost").addEventListener("click", (e) => {
                const c = e.target.closest("[data-claim-ach]");
                if (c) claimOneAchievement(c.dataset.claimAch);
            });
            document.getElementById("achTheaterHost").addEventListener("click", (e) => {
                const rep = e.target.closest("[data-replay-cs]");
                if (!rep) return;
                const csId = rep.dataset.replayCs;
                if (!csId) return;
                modal.classList.remove("open");
                setTimeout(() => {
                    if (window.__elmoCutscenes && typeof window.__elmoCutscenes.trigger === "function") {
                        window.__elmoCutscenes.trigger(csId, true, true);
                    }
                }, 120);
            });
        }
    }

    let activeAchGroup = "all";
    let activeAchStatus = "all";
    let achTheaterMode = false;

    function esc(s) {
        return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function nowShort() {
        const d = new Date();
        return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    }

    function formatRewardText(rew) {
        if (!rew) return "";
        const parts = [];
        if (rew.targeted) parts.push(`+${rew.targeted} Vé Giới Hạn`);
        if (rew.standard) parts.push(`+${rew.standard} Vé Thường`);
        if (rew.lunchbox) parts.push(`+${rew.lunchbox} Lunchbox`);
        if (rew.cores) parts.push(`+${rew.cores} Mảnh`);
        if (rew.dummyCores) parts.push(`+${rew.dummyCores} Dummy Core`);
        if (rew.techScrap) parts.push(`+${rew.techScrap} ⚙️ Tech Scrap`);
        if (rew.rings) parts.push(`+${rew.rings} 💍 Nhẫn Thệ Ước`);
        if (rew.doro) parts.push(`+${rew.doro} 🎀 Doro (5★)`);
        if (rew.mayling) parts.push(`+${rew.mayling} 🔧 Mayling Shen (KỸ SƯ ELMO)`);
        return parts.join(" · ");
    }

    function getGachaSnapshot() {
        if (typeof window.__elmoGetGachaAchSnapshot === "function") {
            return window.__elmoGetGachaAchSnapshot();
        }
        return {
            ownedDolls: {}, ownedWeapons: {}, ownedDollCount: 0, ownedCrossoverWeapons: 0,
            totalPulls: 0, star5Count: 0, minPity: 0, maxPity: 0, losses5050: 0,
            standard260Claimed: 0, maxGfl2Lvl: 0, maxGfl1Lvl: 1, maxWeaponLvl: 1,
            oathCount: 0, lnClaimed: {}, bestSquadFilled: 0, bestSquadSync: 0,
            bestSquadPower: 0, fullSquadPresets: 0,
        };
    }

    const achMobileToastQueue = [];
    let achMobileToastBusy = false;

    function isMobileViewportForToast() {
        return Boolean(window.matchMedia && window.matchMedia("(max-width: 768px)").matches);
    }

    function mountUnlockBannerCard(ach, onDone) {
        const host = document.getElementById("achBannerHost");
        if (!host) { if (onDone) onDone(); return; }
        const gMeta = GROUPS.find((g) => g.id === ach.group) || GROUPS[0];
        const card = document.createElement("div");
        card.className = `ach-toast-card ${ach.num === 100 ? "miracle" : ""}`;
        const toastIcoHtml = ach.icon
            ? `<img class="ui-icon-img lg" src="${esc(ach.icon)}" alt="" aria-hidden="true" style="width:36px;height:36px;object-fit:contain;">`
            : (ach.num === 100 ? achIconImg(ACH_UI_ICONS.secret, "lg") : achIconImg(gMeta.icon, "lg"));
        card.innerHTML = `
            <div class="ach-toast-ico">${toastIcoHtml}</div>
            <div style="min-width:0; flex:1;">
                <div class="ach-toast-kicker">MỞ KHÓA THÀNH TỰU #${String(ach.num).padStart(3, "0")} · ${esc(gMeta.label)}</div>
                <div class="ach-toast-title">${esc(ach.title)}</div>
                <div class="ach-toast-rew">${esc(formatRewardText(ach.reward))} — Bấm để nhận!</div>
            </div>
        `;
        let finished = false;
        const finishCard = () => {
            if (finished) return;
            finished = true;
            card.remove();
            if (onDone) onDone();
        };
        card.addEventListener("click", () => {
            finishCard();
            openAchievementModal();
        });
        if (isMobileViewportForToast()) {
            while (host.firstChild) host.firstChild.remove();
        } else {
            while (host.children.length >= 3) host.firstChild.remove();
        }
        host.appendChild(card);
        const holdMs = isMobileViewportForToast() ? 2600 : 4600;
        setTimeout(() => {
            if (finished) return;
            card.classList.add("leaving");
            setTimeout(finishCard, 280);
        }, holdMs);
    }

    function drainMobileToastQueue() {
        const host = document.getElementById("achBannerHost");
        if (achMobileToastBusy && host && !host.children.length) {
            achMobileToastBusy = false;
        }
        if (achMobileToastBusy || !achMobileToastQueue.length) return;
        achMobileToastBusy = true;
        const nextAch = achMobileToastQueue.shift();
        mountUnlockBannerCard(nextAch, () => {
            achMobileToastBusy = false;
            if (achMobileToastQueue.length) {
                setTimeout(drainMobileToastQueue, 120);
            }
        });
    }

    function showUnlockBanner(ach) {
        if (isMobileViewportForToast()) {
            achMobileToastQueue.push(ach);
            drainMobileToastQueue();
            return;
        }
        mountUnlockBannerCard(ach, null);
    }

    function syncNavBadge() {
        const total = ACH_DEFS.length;
        const unlockedCnt = ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id])).length;
        const unclaimedCnt = ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id]) && !achState.claimed[a.id]).length;
        const cntEl = document.getElementById("achNavCount");
        const dotEl = document.getElementById("achRedDot");
        if (cntEl) cntEl.textContent = `${unlockedCnt}/${total}`;
        if (dotEl) dotEl.classList.toggle("visible", unclaimedCnt > 0);
        if (typeof window.__elmoSyncMaylingArcadePill === "function") {
            try { window.__elmoSyncMaylingArcadePill(); } catch (_) {}
        }
    }

    const MAYLING_ACH_IDS = [
        "ach_mayling_v0", "ach_mayling_v1", "ach_mayling_v2",
        "ach_mayling_v3", "ach_mayling_v4", "ach_mayling_v5", "ach_mayling_v6",
    ];

    function getMaylingProgress() {
        const unlocked = MAYLING_ACH_IDS.filter((id) => Boolean(achState.unlocked[id])).length;
        const claimed = MAYLING_ACH_IDS.filter((id) => Boolean(achState.claimed[id])).length;
        return { unlocked, claimed, total: MAYLING_ACH_IDS.length };
    }

    function syncArcadeProgressFromStorage() {
        const tr = achState.tracker;
        try {
            const cRaw = JSON.parse(localStorage.getItem("elmo_arcade_campaign_v41") || "null");
            if (cRaw && typeof cRaw === "object") {
                const clr = (cRaw.cleared && typeof cRaw.cleared === "object") ? cRaw.cleared : {};
                const cnt = ["ch01", "ch02", "ch03", "ch04", "ch05", "ch06"].filter((k) => Boolean(clr[k])).length;
                tr.arcadeCampaignChapters = Math.max(tr.arcadeCampaignChapters || 0, cnt);
                if (cnt >= 6) {
                    tr.arcadeCampaignCleared6 = true;
                    tr.arcadeCampaignChapters = 6;
                }
            }
        } catch (_) {}
        try {
            const dRaw = JSON.parse(localStorage.getItem("elmo_arcade_daily_v1") || "null");
            if (dRaw && typeof dRaw === "object") {
                if (Number(dRaw.bestVoiceStreak || 0) > (tr.bestVoiceStreak || 0)) tr.bestVoiceStreak = Number(dRaw.bestVoiceStreak);
                if (Number(dRaw.bestSilStreak || 0) > (tr.bestWeaponStreak || 0)) tr.bestWeaponStreak = Number(dRaw.bestSilStreak);
                if (Number(dRaw.bestHackWins || 0) > (tr.hackWins || 0)) tr.hackWins = Number(dRaw.bestHackWins);
            }
        } catch (_) {}
    }

    function syncLegacyStorageOnce() {
        const tr = achState.tracker;
        syncArcadeProgressFromStorage();
        try {
            const favs = JSON.parse(localStorage.getItem("elmo_armory_loadout_v1") || "[]");
            if (Array.isArray(favs)) tr.favCount = Math.max(tr.favCount || 0, favs.length);
        } catch (_) {}
        try {
            const lnRead = JSON.parse(localStorage.getItem("elmo_ln_read_v1") || "[]");
            if (Array.isArray(lnRead) && lnRead.length) {
                const s = new Set(lnRead);
                lnRead.forEach((eid) => { if (eid) pushUnique(tr.readLnEps, String(eid)); });
                if (s.has("ch0_08") || s.has("ch0_09") || s.has("ch0_10")) { if (!tr.lnChaptersDone.includes("0")) tr.lnChaptersDone.push("0"); }
                if (s.has("ch1_12")) { if (!tr.lnChaptersDone.includes("1")) tr.lnChaptersDone.push("1"); }
                if (s.has("ch2_19")) { if (!tr.lnChaptersDone.includes("2")) tr.lnChaptersDone.push("2"); }
                if (s.has("ch25_07")) { if (!tr.lnChaptersDone.includes("2.5")) tr.lnChaptersDone.push("2.5"); }
                if (s.has("ch3_20")) { if (!tr.lnChaptersDone.includes("3")) tr.lnChaptersDone.push("3"); }
                if (s.has("ch4_04d")) { if (!tr.lnChaptersDone.includes("4")) tr.lnChaptersDone.push("4"); }
            }
        } catch (_) {}
    }

    function evaluateAll(silent = false) {
        syncArcadeProgressFromStorage();
        const gSnap = getGachaSnapshot();
        const tr = achState.tracker;

        let newlyUnlocked = [];
        ACH_DEFS.forEach((ach) => {
            if (achState.unlocked[ach.id]) return;
            let ok = false;
            try { ok = Boolean(ach.check(tr, gSnap)); } catch (_) { ok = false; }
            if (ok) {
                achState.unlocked[ach.id] = nowShort();
                newlyUnlocked.push(ach);
            }
        });

        if (newlyUnlocked.length) {
            saveAchState();
            if (!silent) {
                const hasMiracle = newlyUnlocked.some((a) => a.num === 100 || a.id === "ee_60");
                playAchSfx(hasMiracle ? "dorothy" : "medal");
                newlyUnlocked.slice(0, 3).forEach((a) => showUnlockBanner(a));
                if (newlyUnlocked.some((a) => a.id === "gfl_404" || a.id === "ee_01" || a.id === "ee_21")) {
                    if (window.__elmoCutscenes && typeof window.__elmoCutscenes.trigger === "function") {
                        window.__elmoCutscenes.trigger("klukai_drift");
                    }
                }
            }
            const m = document.getElementById("achievementModal");
            if (m && m.classList.contains("open")) renderAchievementModal();
        }
        syncNavBadge();
        if (typeof window.__elmoSyncMaylingArcadePill === "function") {
            try { window.__elmoSyncMaylingArcadePill(); } catch (_) {}
        }
    }

    function claimOneAchievement(achId) {
        const ach = ACH_DEFS.find((a) => a.id === achId);
        if (!ach || !achState.unlocked[ach.id] || achState.claimed[ach.id]) return;
        achState.claimed[ach.id] = true;
        saveAchState();
        if (typeof window.__elmoGrantAchReward === "function") {
            window.__elmoGrantAchReward(ach.reward, ach.title);
        }
        playAchSfx("claim");
        syncNavBadge();
        renderAchievementModal();
        if (typeof window.__elmoSyncMaylingArcadePill === "function") {
            try { window.__elmoSyncMaylingArcadePill(); } catch (_) {}
        }
        if (typeof window.__elmoShowToast === "function" && !(ach.reward && ach.reward.mayling)) {
            window.__elmoShowToast(`🎁 Đã nhận thưởng Thành Tựu #${String(ach.num).padStart(3, "0")} "${ach.title}": ${formatRewardText(ach.reward)}!`);
        }
    }

    function claimAllAchievements() {
        const list = ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id]) && !achState.claimed[a.id]);
        if (!list.length) return;
        const agg = { targeted: 0, standard: 0, lunchbox: 0, cores: 0, dummyCores: 0, techScrap: 0, rings: 0, doro: 0, mayling: 0 };
        list.forEach((a) => {
            achState.claimed[a.id] = true;
            const r = a.reward || {};
            agg.targeted += r.targeted || 0;
            agg.standard += r.standard || 0;
            agg.lunchbox += r.lunchbox || 0;
            agg.cores += r.cores || 0;
            agg.dummyCores += r.dummyCores || 0;
            agg.techScrap += r.techScrap || 0;
            agg.rings += r.rings || 0;
            agg.doro += r.doro || 0;
            agg.mayling += r.mayling || 0;
        });
        saveAchState();
        if (typeof window.__elmoGrantAchReward === "function") {
            window.__elmoGrantAchReward(agg, "Nhận Tất Cả Thành Tựu");
        }
        playAchSfx("medal");
        syncNavBadge();
        renderAchievementModal();
        if (typeof window.__elmoSyncMaylingArcadePill === "function") {
            try { window.__elmoSyncMaylingArcadePill(); } catch (_) {}
        }
        if (typeof window.__elmoShowToast === "function") {
            window.__elmoShowToast(`🎁 Đã nhận tất cả ${list.length} Thành Tựu: ${formatRewardText(agg)}!`);
        }
    }

    function renderAchievementModal() {
        const gSnap = getGachaSnapshot();
        const tr = achState.tracker;
        const total = ACH_DEFS.length;
        const unlockedCnt = ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id])).length;
        const unclaimedCnt = ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id]) && !achState.claimed[a.id]).length;

        const valEl = document.getElementById("achProgressVal");
        const fillEl = document.getElementById("achProgressFill");
        const uncEl = document.getElementById("achUnclaimedMeta");
        const claimAllBtn = document.getElementById("btnClaimAllAch");
        if (valEl) valEl.textContent = `${unlockedCnt} / ${total} (${Math.round((unlockedCnt / total) * 100)}%)`;
        if (fillEl) fillEl.style.width = `${(unlockedCnt / total) * 100}%`;
        const mayPill = document.getElementById("achMaylingProgPill");
        if (mayPill) {
            const mp = getMaylingProgress();
            mayPill.textContent = `🔧 Mayling Thành Tựu: ${mp.unlocked}/${mp.total}`;
            const curQ = (document.getElementById("achSearchInput")?.value || "").trim().toLowerCase();
            mayPill.classList.toggle("active", curQ === "ach_mayling");
        }
        if (uncEl) uncEl.textContent = `Chưa nhận thưởng: ${unclaimedCnt}`;
        if (claimAllBtn) {
            claimAllBtn.style.display = (!achTheaterMode && unclaimedCnt > 0) ? "inline-flex" : "none";
            claimAllBtn.innerHTML = `${achIconImg(ACH_UI_ICONS.reward, "sm")} Nhận Tất Cả Phần Thưởng (${unclaimedCnt})`;
        }

        // Đồng bộ nút 🎬 Rạp Cutscene (X/8) & chế độ hiển thị Rạp
        const theaterBtn = document.getElementById("btnToggleCutsceneTheater");
        const theaterHost = document.getElementById("achTheaterHost");
        const filtersBar = document.getElementById("achFiltersBar");
        const gridEl = document.getElementById("achGridHost");
        const csApi = window.__elmoCutscenes;
        const csCatalog = (csApi && typeof csApi.getCatalog === "function") ? csApi.getCatalog() : [];
        const seenMerged = new Set([
            ...((achState.tracker && achState.tracker.cutscenesSeen) || []),
            ...((csApi && typeof csApi.getSeen === "function") ? csApi.getSeen() : []),
        ]);
        const csTotal = csCatalog.length || 11;
        const csUnlockedCnt = csCatalog.filter((c) => seenMerged.has(c.id)).length;
        if (theaterBtn) {
            theaterBtn.classList.toggle("active", achTheaterMode);
            theaterBtn.textContent = achTheaterMode
                ? "← Quay lại Thành Tựu"
                : `🎬 Rạp Cutscene (${csUnlockedCnt}/${csTotal})`;
        }
        if (filtersBar) filtersBar.style.display = achTheaterMode ? "none" : "";
        if (gridEl) gridEl.style.display = achTheaterMode ? "none" : "";
        if (theaterHost) {
            theaterHost.style.display = achTheaterMode ? "grid" : "none";
            if (achTheaterMode) {
                theaterHost.innerHTML = csCatalog.map((c, idx) => {
                    const isSeen = seenMerged.has(c.id);
                    return `
                        <div class="ach-cs-card ${isSeen ? "unlocked" : "locked"}" style="--cs-acc:${esc(c.accent || "#c084fc")}">
                            <div class="ach-cs-thumb">
                                <img src="${esc(c.thumb)}" alt="${esc(isSeen ? c.title : "Cutscene ẩn")}" decoding="async">
                            </div>
                            <div style="min-width:0; flex:1; display:flex; flex-direction:column; gap:3px;">
                                <div style="font-family:var(--font-mono); font-size:10px; font-weight:700; color:${isSeen ? esc(c.accent || "#c084fc") : "#94a3b8"};">
                                    #${String(idx + 1).padStart(2, "0")} · ${isSeen ? esc(c.tag) : "🔒 CHƯA MỞ KHÓA"}
                                </div>
                                <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:14.5px; font-weight:700; color:#f8fafc;">
                                    ${isSeen ? esc(c.title) : "???"}
                                </div>
                                <div style="font-size:11.5px; color:#94a3b8; line-height:1.45;">
                                    ${isSeen ? esc(c.desc) : "Hãy khám phá các tương tác bí mật trên tàu Elmo để mở khóa cảnh đặc biệt này!"}
                                </div>
                            </div>
                            ${isSeen
                                ? `<button type="button" class="ach-cs-replay" data-replay-cs="${esc(c.id)}">▶ Xem lại</button>`
                                : `<span class="ach-prog-txt">🔒 Ẩn</span>`}
                        </div>
                    `;
                }).join("");
                return;
            }
        }

        const grpHost = document.getElementById("achGroupFilters");
        if (grpHost) {
            grpHost.innerHTML = GROUPS.map((g) => {
                const sub = g.id === "all" ? ACH_DEFS : ACH_DEFS.filter((a) => a.group === g.id);
                const done = sub.filter((a) => Boolean(achState.unlocked[a.id])).length;
                return `<button type="button" class="ach-fbtn ${activeAchGroup === g.id ? "active" : ""}" data-ach-grp="${g.id}">${achIconImg(g.icon, "sm")} <span>${esc(g.label)} (${done}/${sub.length})</span></button>`;
            }).join("");
            grpHost.querySelectorAll("[data-ach-grp]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    activeAchGroup = btn.dataset.achGrp || "all";
                    renderAchievementModal();
                });
            });
        }

        const q = (document.getElementById("achSearchInput")?.value || "").trim().toLowerCase();
        const filtered = ACH_DEFS.filter((a) => {
            if (activeAchGroup !== "all" && a.group !== activeAchGroup) return false;
            const isUnl = Boolean(achState.unlocked[a.id]);
            const isClm = Boolean(achState.claimed[a.id]);
            if (activeAchStatus === "claimable" && !(isUnl && !isClm)) return false;
            if (activeAchStatus === "unlocked" && !isUnl) return false;
            if (activeAchStatus === "locked" && isUnl) return false;
            if (q) {
                const isSecLocked = Boolean((a.hidden || a.group === "easter_egg") && !isUnl);
                const hay = isSecLocked
                    ? `${a.num} ??? ${a.hint || ""} ${a.group}`.toLowerCase()
                    : `${a.num} ${a.id} ${a.title} ${a.desc} ${a.group} ${a.subgroup || ""}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        // Ưu tiên đẩy các thành tựu sẵn sàng nhận thưởng lên đầu!
        filtered.sort((a, b) => {
            const ca = Boolean(achState.unlocked[a.id]) && !achState.claimed[a.id] ? 2 : (achState.unlocked[a.id] ? 1 : 0);
            const cb = Boolean(achState.unlocked[b.id]) && !achState.claimed[b.id] ? 2 : (achState.unlocked[b.id] ? 1 : 0);
            return (cb - ca) || (a.num - b.num);
        });

        const grid = document.getElementById("achGridHost");
        if (!grid) return;
        if (!filtered.length) {
            grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Không có thành tựu nào trong bộ lọc này</h3><p>Hãy tiếp tục khám phá Kho Khí Tài, quay Gacha và đọc Truyện Elmo nhé!</p></div>`;
            return;
        }
        let prevRenderedBg = "";
        grid.innerHTML = filtered.map((a) => {
            const gMeta = GROUPS.find((g) => g.id === a.group) || GROUPS[0];
            const isUnl = Boolean(achState.unlocked[a.id]);
            const isClm = Boolean(achState.claimed[a.id]);
            const isSecretLocked = Boolean((a.hidden || a.group === "easter_egg") && !isUnl);
            const titleTxt = isSecretLocked ? "???" : a.title;
            const descTxt = isSecretLocked
                ? (a.hint || "Bí mật ẩn giấu trên chiến xa Elmo — hãy tiếp tục khám phá!")
                : a.desc;
            const pr = (!isUnl && !isSecretLocked && typeof a.prog === "function") ? a.prog(tr, gSnap) : null;
            const progHtml = pr ? `<span class="ach-prog-txt">Tiến độ: ${pr[0]} / ${pr[1]}</span>` : "";
            const badgeLabel = isSecretLocked ? `${gMeta.label} · ẨN` : (a.subgroup || gMeta.label);

            let actionHtml = `<span class="ach-prog-txt">🔒 Chưa đạt</span>`;
            if (isUnl && !isClm) {
                actionHtml = `<button type="button" class="ach-claim-btn" data-claim-ach="${esc(a.id)}">${achIconImg(ACH_UI_ICONS.reward, "sm")} Nhận Thưởng</button>`;
            } else if (isUnl && isClm) {
                actionHtml = `<span class="ach-done-badge">✓ Đã nhận (${esc(achState.unlocked[a.id])})</span>`;
            }

            let cardBg = a.bg_image || "";
            if (cardBg && cardBg === prevRenderedBg) {
                const pool = ACH_GROUP_BG_POOLS[a.group] || ACH_GROUP_BG_POOLS.armory;
                const alt = pool.find((p) => p !== prevRenderedBg);
                if (alt) cardBg = alt;
            }
            prevRenderedBg = cardBg;
            const hasBg = Boolean(cardBg);
            const bgClass = hasBg ? (isSecretLocked ? " has-bg secret-blur" : " has-bg") : "";
            const bgStyle = hasBg ? `; --ach-bg:url('${esc(cardBg)}')` : "";

            const iconBadgeHtml = (a.icon && !isSecretLocked)
                ? `<div class="ach-icon-badge"><img src="${esc(a.icon)}" alt="" loading="lazy" decoding="async" aria-hidden="true"></div>`
                : "";

            return `
                <div class="ach-card ${isUnl ? (isClm ? "unlocked" : "unlocked claimable") : "locked"}${bgClass}" style="--g-accent:${gMeta.accent}${bgStyle}">
                    <div class="ach-card-top">
                        <div class="ach-card-head-left">
                            ${iconBadgeHtml}
                            <div style="min-width:0; flex:1;">
                                <div class="ach-num">#${String(a.num).padStart(3, "0")} · ${achIconImg(gMeta.icon, "sm")} ${esc(badgeLabel)}</div>
                                <div class="ach-title">${esc(titleTxt)}</div>
                            </div>
                        </div>
                        ${progHtml}
                    </div>
                    <p class="ach-desc">${esc(descTxt)}</p>
                    <div class="ach-card-foot">
                        <span class="ach-rew-pill">${achIconImg(ACH_UI_ICONS.reward, "sm")} ${esc(formatRewardText(a.reward))}</span>
                        ${actionHtml}
                    </div>
                </div>
            `;
        }).join("");
    }

    function openAchievementModal() {
        achTheaterMode = false;
        evaluateAll(true);
        renderAchievementModal();
        const m = document.getElementById("achievementModal");
        if (m) m.classList.add("open");
        if (typeof window.__elmoPlaySfx === "function") window.__elmoPlaySfx("gfl2");
    }

    // === CƠ CHẾ SỰ KIỆN & EASTER EGGS TƯƠNG TÁC VUI ===
    function pushUnique(arr, val) {
        if (val !== undefined && val !== null && val !== "" && !arr.includes(val)) {
            arr.push(val);
            return true;
        }
        return false;
    }

    function notify(msg) {
        if (typeof window.__elmoShowToast === "function") window.__elmoShowToast(msg);
    }

    function recordEvent(evName, data) {
        const tr = achState.tracker;
        switch (evName) {
            case "weapon_open": {
                const wid = Number(data && data.id);
                const uni = String((data && data.universe) || "default").toLowerCase();
                if (wid > 0 && pushUnique(tr.viewedWeapons, wid)) {
                    if (uni === "fnv") tr.viewedFnvCount = (tr.viewedFnvCount || 0) + 1;
                }
                if (uni) pushUnique(tr.viewedUniverses, uni);
                break;
            }
            case "fav_change": {
                tr.favCount = Math.max(tr.favCount || 0, Number(data || 0));
                break;
            }
            case "random_click": {
                tr.randomClicks = (tr.randomClicks || 0) + 1;
                break;
            }
            case "universe_filter": {
                const u = String(data || "").toLowerCase();
                if (u && u !== "all") pushUnique(tr.filteredUniverses, u);
                break;
            }
            case "sfx_played": {
                const u = String(data || "").toLowerCase();
                if (u) pushUnique(tr.heardSfx, u);
                break;
            }
            case "doll_open": {
                const did = String(data || "");
                if (did) pushUnique(tr.viewedDolls, did);
                break;
            }
            case "chibi_poke": {
                const did = String(data || "");
                if (did === "gfl2_mechty") {
                    tr.mechtyPokes = (tr.mechtyPokes || 0) + 1;
                    if (tr.mechtyPokes === 5) {
                        playAchSfx("sleepy");
                        notify("😴 Mechty (G11): 'Ư ư... Chỉ huy chọc 5 lần rồi đấy... Cho em ngủ thêm 5 phút nữa đi mà... Zzz...'");
                    }
                } else if (did === "doll_doro") {
                    tr.doroPokes = (tr.doroPokes || 0) + 1;
                    if (tr.doroPokes === 10) {
                        playAchSfx("doro");
                        notify("🩷 Doro: 'Dorororo~!! Kẻ đi lậu vé màu hồng đã chiếm lĩnh boong tàu Elmo rồi nhé Chỉ huy~!'");
                    } else if (tr.doroPokes % 3 === 0) {
                        playAchSfx("doro");
                    }
                } else if (did === "doll_mayling") {
                    tr.maylingPokes = (tr.maylingPokes || 0) + 1;
                    if (((tr.maylingPokes || 0) + (tr.maylingBegs || 0)) >= 5) {
                        if (window.__elmoCutscenes && typeof window.__elmoCutscenes.trigger === "function") {
                            window.__elmoCutscenes.trigger("mayling_ricewine");
                        }
                    }
                }
                break;
            }
            case "dorothy_miracle": {
                tr.dorothyMiracle = true;
                break;
            }
            case "mayling_beg": {
                tr.maylingBegs = (tr.maylingBegs || 0) + 1;
                if (tr.maylingBegs === 5) {
                    notify("😭 Mayling Shen: '5 LẦN ỨNG VÉ LIÊN TIẾP RỒI CHỈ HUY ƠI!! Tăng lương và cấp ngay 1 vò rượu gạo cho em đi!!'");
                    if (window.__elmoCutscenes && typeof window.__elmoCutscenes.trigger === "function") {
                        window.__elmoCutscenes.trigger("mayling_ricewine");
                    }
                }
                break;
            }
            case "prod_done": {
                tr.prodCount = (tr.prodCount || 0) + Number(data || 1);
                break;
            }
            case "lunchbox_open": {
                tr.lunchboxOpens = (tr.lunchboxOpens || 0) + 1;
                break;
            }
            case "dismantle": {
                tr.dismantleCount = (tr.dismantleCount || 0) + 1;
                tr.dismantleItems = (tr.dismantleItems || 0) + Number(data || 1);
                break;
            }
            case "gacha_batch": {
                const c5 = Number((data && data.count5) || 0);
                if (c5 >= 2 && Number((data && data.batchSize) || 0) >= 10) {
                    tr.double5In10 = (tr.double5In10 || 0) + 1;
                }
                break;
            }
            case "gacha_5050": {
                if (data === "win") {
                    tr.curWin50Streak = (tr.curWin50Streak || 0) + 1;
                    tr.bestWin50Streak = Math.max(tr.bestWin50Streak || 0, tr.curWin50Streak);
                } else if (data === "lose") {
                    tr.curWin50Streak = 0;
                }
                break;
            }
            case "shop_buy": {
                tr.shopBuys = (tr.shopBuys || 0) + 1;
                break;
            }
            case "save_export": {
                tr.saveExports = (tr.saveExports || 0) + 1;
                break;
            }
            case "gunfact_read": {
                const eid = String(data || "");
                if (eid) pushUnique(tr.readGunFactEps, eid);
                break;
            }
            case "crosslink_jump": {
                tr.crosslinkJumps = (tr.crosslinkJumps || 0) + 1;
                break;
            }
            case "ln_chapter_done": {
                const ch = String(data);
                if (ch) pushUnique(tr.lnChaptersDone, ch);
                break;
            }
            case "ln_map_open": {
                tr.mapOpened = (tr.mapOpened || 0) + 1;
                if (data) pushUnique(tr.mapModes, String(data));
                break;
            }
            case "ln_map_mode": {
                if (data) pushUnique(tr.mapModes, String(data));
                break;
            }
            case "ln_npc_open": {
                const key = String(data || "").toLowerCase();
                if (key) pushUnique(tr.viewedNpcs, key);
                break;
            }
            case "ln_holotape": {
                tr.holotapePlayed = (tr.holotapePlayed || 0) + 1;
                break;
            }
            case "ln_status_open": {
                tr.statusOpened = (tr.statusOpened || 0) + 1;
                break;
            }
            case "ln_ep_read": {
                const lid = String(data || "");
                if (lid) pushUnique(tr.readLnEps, lid);
                break;
            }
            case "ln_wattz_dossier": {
                tr.wattzDossierOpened = true;
                break;
            }
            case "ln_map_node": {
                const nid = String(data || "");
                if (nid) pushUnique(tr.viewedMapNodes, nid);
                break;
            }
            case "ln_status_tab": {
                const ck = String(data || "");
                if (ck) pushUnique(tr.statusTabsViewed, ck);
                break;
            }
            case "compare_weapons": {
                const arr = Array.isArray(data) ? data.map(Number) : [];
                if (arr.includes(373) && arr.includes(123)) {
                    tr.compared46mm = true;
                }
                break;
            }
            case "font_adjust": {
                tr.fontAdjusted = (tr.fontAdjusted || 0) + 1;
                break;
            }
            case "ee_doro_catch": {
                tr.doroCaught = (tr.doroCaught || 0) + 1;
                break;
            }
            case "ee_mine_boom": {
                tr.mineDetonated = (tr.mineDetonated || 0) + 1;
                break;
            }
            case "ee_prod_404": {
                tr.prod404Done = true;
                break;
            }
            case "cutscene_seen": {
                const cs = String(data || "");
                if (cs) pushUnique(tr.cutscenesSeen, cs);
                break;
            }
            case "radio_open": {
                tr.radioOpens = (tr.radioOpens || 0) + 1;
                if (data) pushUnique(tr.radioChannels, String(data));
                break;
            }
            case "radio_channel": {
                if (data) pushUnique(tr.radioChannels, String(data));
                break;
            }
            case "radio_local": {
                tr.radioLocalLoads = (tr.radioLocalLoads || 0) + Number(data || 1);
                break;
            }
            case "radio_mode": {
                tr.radioModeSwitches = (tr.radioModeSwitches || 0) + 1;
                break;
            }
            case "clash_import": {
                tr.clashImports = (tr.clashImports || 0) + 1;
                break;
            }
            case "planner_run": {
                tr.plannerRuns = (tr.plannerRuns || 0) + 1;
                break;
            }
            // === V3.9 EVENTS (#199-#205) ===
            case "doll_chibi_switch": {
                tr.chibiStyleSwitches = (tr.chibiStyleSwitches || 0) + 1;
                break;
            }
            case "chibi_victory_dance": {
                tr.chibiVictoryCount = (tr.chibiVictoryCount || 0) + 1;
                break;
            }
            case "official_desc_read": {
                const did = String(data || "");
                if (did) pushUnique(tr.officialDescDolls, did);
                break;
            }
            case "oath_hall_open": {
                tr.oathHallOpens = (tr.oathHallOpens || 0) + 1;
                break;
            }
            case "oath_nickname_set": {
                tr.oathNicknamesSet = (tr.oathNicknamesSet || 0) + 1;
                break;
            }
            case "commander_card_export": {
                tr.commanderCardExports = (tr.commanderCardExports || 0) + 1;
                break;
            }
            // === V3.9 PART B2 READY HOOKS (PHÒNG HUẤN LUYỆN ELMO #206-#215) ===
            case "arcade_play": {
                tr.arcadePlays = (tr.arcadePlays || 0) + 1;
                break;
            }
            case "quiz_voice_streak": {
                const stv = Number(typeof data === "object" && data ? (data.streak ?? data.best ?? 0) : data) || 0;
                tr.bestVoiceStreak = Math.max(tr.bestVoiceStreak || 0, stv);
                break;
            }
            case "quiz_weapon_streak": {
                const stw = Number(typeof data === "object" && data ? (data.streak ?? data.best ?? 0) : data) || 0;
                tr.bestWeaponStreak = Math.max(tr.bestWeaponStreak || 0, stw);
                break;
            }
            case "hack_win": {
                tr.hackWins = (tr.hackWins || 0) + 1;
                if (data && typeof data === "object") {
                    if (data.master || data.hard || Number(data.difficulty || 0) >= 2) {
                        tr.hackMasterWins = (tr.hackMasterWins || 0) + 1;
                    }
                    if (data.expertPlus || data.master || data.diff === "expert" || data.diff === "master") {
                        tr.hackExpertPlusWins = (tr.hackExpertPlusWins || 0) + 1;
                    }
                }
                break;
            }
            case "memory_win": {
                const mv = Number(typeof data === "object" && data ? (data.moves ?? data.turns ?? 0) : data) || 0;
                if (mv > 0) {
                    tr.bestMemoryMoves = tr.bestMemoryMoves > 0 ? Math.min(tr.bestMemoryMoves, mv) : mv;
                }
                if (data && typeof data === "object" && data.isFreeplay && (data.sizeKey === "4x4" || data.sizeKey === "4x6")) {
                    tr.maylingMem4x4FreeWin = (tr.maylingMem4x4FreeWin || 0) + 1;
                }
                break;
            }
            case "arcade_campaign_clear": {
                const cnt = Number(typeof data === "object" && data ? (data.clearedCount ?? 0) : data) || 0;
                tr.arcadeCampaignChapters = Math.max(tr.arcadeCampaignChapters || 0, cnt);
                if (cnt >= 6) {
                    tr.arcadeCampaignCleared6 = true;
                    tr.arcadeCampaignChapters = 6;
                }
                break;
            }
            case "mayling_voice_free_win": {
                tr.maylingVoiceFreeWin = (tr.maylingVoiceFreeWin || 0) + 1;
                break;
            }
            // === V6.0d EVENTS (#250-#255) ===
            case "exp_v60_fog": {
                const cnt = Number((data && typeof data === "object") ? (data.count ?? 0) : data) || 0;
                if (cnt > (tr.v60MaxDiscoveredInRun || 0)) tr.v60MaxDiscoveredInRun = cnt;
                if (data && typeof data === "object" && data.towerScan) tr.v60BunkerTowerScan = true;
                break;
            }
            case "exp_v60_caravan": {
                tr.v60CaravanEscortsDone = (tr.v60CaravanEscortsDone || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v60_boss_rush": {
                tr.v60BossRushWins = (tr.v60BossRushWins || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v60_cross_quest": {
                tr.v60CrossQuestsDone = (tr.v60CrossQuestsDone || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v60_major_hub": {
                tr.v60MajorHubFullClears = (tr.v60MajorHubFullClears || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v60_squad_rotation": {
                tr.v60SquadRotations = (tr.v60SquadRotations || 0) + (Number(data || 1) || 1);
                break;
            }
            // === 12 THÀNH TỰU THỰC ĐỊA (#256-#267) ===
            case "exp_v62_directive_clear": {
                tr.v62DirectiveClears = (tr.v62DirectiveClears || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_bounty_hunt": {
                tr.v62BountyHunts = (tr.v62BountyHunts || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_race_time": {
                tr.v62RaceTimeClears = (tr.v62RaceTimeClears || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_relic_seen": {
                if (!Array.isArray(tr.v62SeenRelicIds)) tr.v62SeenRelicIds = [];
                if (Array.isArray(data)) {
                    data.forEach((rid) => { if (rid) pushUnique(tr.v62SeenRelicIds, String(rid)); });
                } else if (data) {
                    pushUnique(tr.v62SeenRelicIds, String(data));
                }
                break;
            }
            case "exp_v62_archimedes": {
                tr.v62ArchimedesUses = (tr.v62ArchimedesUses || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_death_defy": {
                tr.v62DeathDefies = (tr.v62DeathDefies || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_overstay_t1": {
                tr.v62OverstayT1Wins = (tr.v62OverstayT1Wins || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_overstay_t2": {
                tr.v62OverstayT2Wins = (tr.v62OverstayT2Wins || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_chokepoint": {
                tr.v62ChokepointClears = (tr.v62ChokepointClears || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_quirk": {
                tr.v62QuirkTriggers = (tr.v62QuirkTriggers || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_synergy4": {
                tr.v62Synergy4Hits = (tr.v62Synergy4Hits || 0) + (Number(data || 1) || 1);
                break;
            }
            case "exp_v62_legend": {
                tr.v62LegendClears = (tr.v62LegendClears || 0) + (Number(data || 1) || 1);
                break;
            }
            case "mayling_sil_free_win": {
                tr.maylingSilFreeWin = (tr.maylingSilFreeWin || 0) + 1;
                break;
            }
            case "mayling_2048_free_256": {
                tr.mayling2048Free256 = (tr.mayling2048Free256 || 0) + 1;
                break;
            }
            case "mayling_cafe_fever_clean": {
                tr.maylingCafeFeverZeroMiss = (tr.maylingCafeFeverZeroMiss || 0) + 1;
                break;
            }
            case "arcade_total_correct": {
                if (data && typeof data === "object" && data.total !== undefined) {
                    tr.arcadeTotalCorrect = Math.max(tr.arcadeTotalCorrect || 0, Number(data.total) || 0);
                } else {
                    const inc = Number(typeof data === "object" && data ? (data.delta ?? 1) : (data ?? 1)) || 1;
                    tr.arcadeTotalCorrect = (tr.arcadeTotalCorrect || 0) + inc;
                }
                break;
            }
            case "arcade_reward_claim": {
                tr.arcadeRewardsClaimed = (tr.arcadeRewardsClaimed || 0) + 1;
                break;
            }
            case "gacha_state_sync": {
                break;
            }
        }
        saveAchState();
        evaluateAll(false);
    }

    // === BỘ LẮNG NGHE EASTER EGGS TRỰC TIẾP TRÊN GIAO DIỆN (LOGO ×7 & TỪ KHÓA TÌM KIẾM) ===
    function bindEasterEggs() {
        // 1. Logo MBV Elmo ×7 (Còi tàu) & ×10 (Homete xoa đầu ee_02!)
        const elmoLogo = document.querySelector(".logo-slot.elmo-slot");
        if (elmoLogo) {
            elmoLogo.style.cursor = "pointer";
            let elmoTap = 0;
            let elmoTimer = null;
            elmoLogo.addEventListener("click", () => {
                elmoTap += 1;
                clearTimeout(elmoTimer);
                elmoTimer = setTimeout(() => { elmoTap = 0; }, 4500);
                achState.tracker.elmoLogoClicks = Math.max(achState.tracker.elmoLogoClicks || 0, elmoTap);
                if (elmoTap === 7) {
                    playAchSfx("elmo_horn");
                    if (typeof window.__elmoPlayTdollVoice === "function") {
                        setTimeout(() => window.__elmoPlayTdollVoice("assets/sfx/mayling_done.mp3", null, null), 520);
                    }
                    notify("🚂💨 CÒI TÀU ELMO! Mayling: 'Chỉ huy bấm còi tàu 7 lần làm cả kho súng rung lắc hết rồi kìa!! Hảảả?!'");
                    saveAchState();
                    evaluateAll(false);
                } else if (elmoTap === 10) {
                    elmoTap = 0;
                    playAchSfx("doro");
                    notify("🐾 Homete! Chỉ huy đã xoa đầu Logo Elmo đủ 10 lần — G41 / Faelynn vẫy đuôi rối rít!");
                    saveAchState();
                    evaluateAll(false);
                } else if (elmoTap >= 4) {
                    playAchSfx("claim");
                }
            });
        }

        // 2. Logo Fallout 4 ×7
        const fo4Logo = document.querySelector(".logo-slot.fo4-slot");
        if (fo4Logo) {
            fo4Logo.style.cursor = "pointer";
            let fo4Tap = 0;
            let fo4Timer = null;
            fo4Logo.addEventListener("click", () => {
                fo4Tap += 1;
                clearTimeout(fo4Timer);
                fo4Timer = setTimeout(() => { fo4Tap = 0; }, 3500);
                achState.tracker.fo4LogoClicks = Math.max(achState.tracker.fo4LogoClicks || 0, fo4Tap);
                if (fo4Tap === 7) {
                    fo4Tap = 0;
                    playAchSfx("fo4_pip");
                    if (typeof window.__elmoPlaySfx === "function") window.__elmoPlaySfx("fnv");
                    notify("☢️ VAULT-TEC BROADCAST: \"War... War Never Changes!\" — Chào mừng Độc Hành Giả bước ra từ Vault 111!");
                    saveAchState();
                    evaluateAll(false);
                } else if (fo4Tap >= 4) {
                    playAchSfx("fo4_pip");
                }
            });
        }

        // 3. Từ khóa bí mật trong ô tìm kiếm Kho Khí Tài (#searchInput) — 8 Easter Egg âm thanh thật (assets/sfx/easter/) + popup tương tác + chống spam!
        const searchEl = document.getElementById("searchInput");
        if (searchEl) {
            let lastKwFired = "";
            let kwDebounceTimer = null;
            let easterAudioEl = null;
            let easterPopupTimer = null;

            function closeEasterPopup() {
                clearTimeout(easterPopupTimer);
                const host = document.getElementById("easterVisualHost");
                if (host) host.remove();
            }

            function showEasterVisualPopup(kind, cfg) {
                closeEasterPopup();
                const host = document.createElement("div");
                host.id = "easterVisualHost";
                host.className = "easter-visual-host";
                host.setAttribute("role", "status");
                host.setAttribute("aria-live", "polite");

                let innerHtml = "";
                if (kind === "homete") {
                    innerHtml = `
                        <div class="easter-card homete">
                            <button type="button" class="easter-close-x" title="Đóng">&times;</button>
                            <div class="easter-chibi-stage">
                                <img class="easter-chibi-img" id="easterHometeImg" src="assets/chibis/doll_faelynn.webp" alt="G41 / Faelynn Chibi" decoding="async">
                                <span class="easter-badge-float">✨</span>
                            </div>
                            <div class="easter-kicker">G41 / FAELYNN // HOMETE PROTOCOL</div>
                            <h4 class="easter-title">🐾 "Homete! Homete! Goshujin-sama~!"</h4>
                            <p class="easter-quote" id="easterHometeQuote">G41 / Faelynn đang nhún nhảy đòi xoa đầu khen thưởng: <em>"Chủ nhân hôm nay làm gì đây? Trước hết cứ khen em và xoa đầu em đi mà~!"</em></p>
                            <div class="easter-actions">
                                <button type="button" class="easter-act-btn pink" id="btnEasterPatG41">👋 Xoa đầu G41 / Faelynn!</button>
                            </div>
                        </div>
                    `;
                } else if (kind === "bigiron") {
                    innerHtml = `
                        <div class="easter-card bigiron">
                            <button type="button" class="easter-close-x" title="Đóng">&times;</button>
                            <div class="easter-kicker">${achIconImg(ACH_UI_ICONS.fnv, "sm")} RADIO NEW VEGAS // MOJAVE EXPRESS</div>
                            <h4 class="easter-title">${achIconImg(ACH_UI_ICONS.fnv, "md")} BIG IRON ON HIS HIP</h4>
                            <p class="easter-quote"><em>"To the town of Agua Fria rode a stranger one fine day..."</em> — Nhạc cao bồi vang lên khắp kho súng Elmo! Mở nhanh 2 khẩu lục ổ quay huyền thoại của Mojave:</p>
                            <div class="easter-actions">
                                <button type="button" class="easter-act-btn" data-easter-wid="194">${achIconImg(ACH_UI_ICONS.armory, "sm")} #194 Colt SAA "Peacemaker"</button>
                                <button type="button" class="easter-act-btn" data-easter-wid="199">${achIconImg(ACH_UI_ICONS.armory, "sm")} #199 Ranger Sequoia</button>
                            </div>
                        </div>
                    `;
                } else if (kind === "mgs") {
                    innerHtml = `
                        <div class="easter-card mgs">
                            <button type="button" class="easter-close-x" title="Đóng">&times;</button>
                            <div class="easter-mgs-bang">!</div>
                            <div class="easter-kicker" style="color:#fca5a5;">ALERT 99.99 // TACTICAL ESPIONAGE ACTION</div>
                            <h4 class="easter-title">📦 SOLID SNAKE: "Kept you waiting, huh?"</h4>
                            <p class="easter-quote">Cảm biến phát hiện chiếc thùng các-tông biết đi đang bò ngang boong tàu MBV Elmo! Báo động đỏ toàn khu vực!</p>
                        </div>
                    `;
                } else if (kind === "mayling") {
                    innerHtml = `
                        <div class="easter-card mayling">
                            <button type="button" class="easter-close-x" title="Đóng">&times;</button>
                            <div class="easter-chibi-stage">
                                <img class="easter-chibi-img" src="assets/chibis/speaker_mayling.webp" alt="Mayling Shen Chibi" decoding="async">
                                <span class="easter-badge-float">💦</span>
                            </div>
                            <div class="easter-kicker" style="color:#7dd3fc;">MBV ELMO MAINTENANCE // DAY 187 OVERTIME</div>
                            <h4 class="easter-title">🔧 MAYLING SHEN ĐÒI TĂNG LƯƠNG!!</h4>
                            <p class="easter-quote"><em>"Tính đến hôm nay là 187 ngày tăng ca liên tiếp sửa con tàu Elmo không có ngày nghỉ rồi đó Chỉ huy!! Không có tiền thưởng thì ít nhất cũng tăng lương cho em đi mààà!! 💦"</em></p>
                        </div>
                    `;
                }

                if (!innerHtml) return;
                host.innerHTML = innerHtml;
                document.body.appendChild(host);

                const closeBtn = host.querySelector(".easter-close-x");
                if (closeBtn) closeBtn.addEventListener("click", closeEasterPopup);

                const patBtn = host.querySelector("#btnEasterPatG41");
                if (patBtn) {
                    let pats = 0;
                    patBtn.addEventListener("click", () => {
                        pats += 1;
                        const img = host.querySelector("#easterHometeImg");
                        const qt = host.querySelector("#easterHometeQuote");
                        if (img) {
                            img.classList.remove("pat-boost");
                            void img.offsetWidth;
                            img.classList.add("pat-boost");
                        }
                        if (qt) qt.innerHTML = `✨ <strong>Ehehe~! Đã xoa đầu ×${pats}!</strong> G41 / Faelynn vẫy đuôi rối rít: <em>"Motto motto! Homete kudasai, Goshujin-sama~!"</em>`;
                        playRealEasterFile("assets/sfx/easter/homete.mp3", "doro");
                        clearTimeout(easterPopupTimer);
                        easterPopupTimer = setTimeout(closeEasterPopup, 6500);
                    });
                }

                host.querySelectorAll("[data-easter-wid]").forEach((wBtn) => {
                    wBtn.addEventListener("click", () => {
                        const wid = Number(wBtn.dataset.easterWid);
                        closeEasterPopup();
                        if (wid && typeof window.__elmoOpenWeaponById === "function") {
                            window.__elmoOpenWeaponById(wid, true, false);
                        }
                    });
                });

                easterPopupTimer = setTimeout(closeEasterPopup, kind === "bigiron" ? 9000 : (kind === "mgs" ? 4800 : 6800));
            }

            const SECRET_KW_MAP = {
                "konami": {
                    audioUrl: "assets/sfx/easter/konami.mp3",
                    sfx: "konami",
                    msg: "🎮 ↑↑↓↓←→←→BA! Klukai: 'Chỉ huy định nhập mã bất tử Konami trong kho súng sao? Thật là hết thuốc chữa...'",
                },
                "war never changes": {
                    audioUrl: "assets/sfx/easter/war_never_changes.mp3",
                    sfx: "fo4_pip",
                    msg: "☢️ Nate (Fallout 4): \"War... War never changes.\" — Chào mừng Độc Hành Giả trở lại Commonwealth!",
                },
                "gugu gaga": {
                    audioUrl: "assets/sfx/easter/gugu_gaga.mp3",
                    sfx: "gugu",
                    msg: "🐧 Endmin Penguin (Arknights: Endfield): 'GUGU GAGA!!' — Soppo & Doro đang cười lăn trên boong tàu Elmo!",
                },
                "zako": {
                    audioUrl: "assets/sfx/easter/zako.mp3",
                    sfx: "zako",
                    msg: "😏 Zako~ Zako~! Cheeta & Florence: 'Chỉ huy còn không tìm nổi khẩu súng mạnh hơn sao? Đúng là dễ bị khịa quá đi~!'",
                },
                "homete": {
                    audioUrl: "assets/sfx/easter/homete.mp3",
                    sfx: "doro",
                    popupKind: "homete",
                    msg: "🐾 G41 / Faelynn: 'Homete! Homete! Goshujin-sama, xoa đầu khen em đi mà~!'",
                },
                "big iron": {
                    audioUrl: "assets/sfx/easter/big_iron.mp3",
                    sfx: "fo4_pip",
                    popupKind: "bigiron",
                    msg: "🤠 Radio New Vegas: 'Big Iron on his hip!' — Đã mở lối tắt tới #194 Colt SAA & #199 Ranger Sequoia!",
                },
                "snake": {
                    audioUrl: "assets/sfx/easter/mgs_alert.mp3",
                    sfx: "konami",
                    popupKind: "mgs",
                    msg: "❗ SOLID SNAKE: \"Kept you waiting, huh?\" — Phát hiện thùng các-tông khả nghi trên tàu Elmo!",
                },
                "kept you waiting": {
                    audioUrl: "assets/sfx/easter/mgs_alert.mp3",
                    sfx: "konami",
                    popupKind: "mgs",
                    msg: "❗ SOLID SNAKE: \"Kept you waiting, huh?\" — Báo động đỏ MGS toàn boong tàu Elmo!",
                },
                "mayling": {
                    audioUrl: "assets/sfx/easter/mayling_overtime.mp3",
                    sfx: "elmo_horn",
                    popupKind: "mayling",
                    msg: "🔧💦 Mayling Shen: '187 ngày tăng ca sửa tàu Elmo rồi Chỉ huy ơi!! Tăng lương cho em đi mààà!!'",
                },
                "overtime": {
                    audioUrl: "assets/sfx/easter/mayling_overtime.mp3",
                    sfx: "elmo_horn",
                    popupKind: "mayling",
                    msg: "🔧💦 Mayling Shen: 'Ai vừa nhắc tới hai chữ TĂNG CA đấy?! Em đã bảo trì Elmo 187 ngày không nghỉ rồi đó Chỉ huy!!'",
                },
                "tgm": {
                    audioUrl: "",
                    sfx: "fo4_pip",
                    isTgm: true,
                    msg: "🛠️ God Mode (TGM) đã kích hoạt — mở khóa bảng điều khiển Chỉ huy!",
                },
                "416": {
                    audioUrl: "",
                    sfx: "medal",
                    cutscene: "klukai_drift",
                    msg: "🏍️ Klukai (HK416): 'Chỉ huy, 416 là tất cả những gì ngài cần!'",
                },
                "klukai": {
                    audioUrl: "",
                    sfx: "medal",
                    cutscene: "klukai_drift",
                    msg: "🏍️ Klukai (HK416): 'Speed Star đã sẵn sàng xuất kích!'",
                },
                "hk416": {
                    audioUrl: "",
                    sfx: "medal",
                    cutscene: "klukai_drift",
                    msg: "🏍️ Klukai (HK416): '416 — All You Need!'",
                },
                "ba do": {
                    audioUrl: "",
                    sfx: "sleepy",
                    msg: "🖼️🐱 Mechty (G11): 'Zzz... bức tranh con mèo chỉ nghiêng đúng 3 độ thôi mà... đừng bắt em treo lại...'",
                },
                "meo beo": {
                    audioUrl: "",
                    sfx: "sleepy",
                    msg: "🐱🖼️ Di Tích Nghiêng Ba Độ: Bức tranh Mèo Béo cầm tên lửa đồ chơi ở mái hiên Starlight Drive-In đã được xác thực!",
                },
            };

            function playRealEasterFile(url, fallbackSfx) {
                const vol = getAudioVol();
                if (vol <= 0) return;
                if (!url) { playAchSfx(fallbackSfx); return; }
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                if (typeof window.__elmoPlayPooledSfx === "function") {
                    window.__elmoPlayPooledSfx(url, 1.15, () => playAchSfx(fallbackSfx));
                    return;
                }
                try {
                    if (!easterAudioEl) {
                        easterAudioEl = new Audio();
                        easterAudioEl.preload = "none";
                    }
                    easterAudioEl.onended = null;
                    easterAudioEl.onerror = () => playAchSfx(fallbackSfx);
                    easterAudioEl.pause();
                    easterAudioEl.src = url;
                    easterAudioEl.volume = Math.min(1, vol * 1.15);
                    const p = easterAudioEl.play();
                    if (p && typeof p.catch === "function") p.catch(() => playAchSfx(fallbackSfx));
                } catch (_) {
                    playAchSfx(fallbackSfx);
                }
            }

            function triggerSecretKeywordIfMatched() {
                const val = String(searchEl.value || "").trim().toLowerCase();
                const hit = SECRET_KW_MAP[val];
                if (hit && lastKwFired !== val) {
                    lastKwFired = val;
                    if (hit.isTgm) {
                        const nowOn = typeof window.__elmoToggleGodMode === "function" ? window.__elmoToggleGodMode() : true;
                        playAchSfx(nowOn ? "fo4_pip" : "claim");
                        notify(nowOn
                            ? "🛠️ God Mode (TGM) đã kích hoạt — mở khóa bảng điều khiển Chỉ huy!"
                            : "🔒 Đã khóa ẩn bảng điều khiển God Mode (TGM)!");
                        if (pushUnique(achState.tracker.secretKeywords, val)) {
                            saveAchState();
                            evaluateAll(false);
                        }
                        return;
                    }
                    playRealEasterFile(hit.audioUrl, hit.sfx);
                    notify(hit.msg);
                    if (hit.popupKind) showEasterVisualPopup(hit.popupKind, hit);
                    if (hit.cutscene && window.__elmoCutscenes && typeof window.__elmoCutscenes.trigger === "function") {
                        window.__elmoCutscenes.trigger(hit.cutscene);
                    }
                    if (pushUnique(achState.tracker.secretKeywords, val)) {
                        saveAchState();
                        evaluateAll(false);
                    }
                } else if (!hit) {
                    lastKwFired = "";
                    // ee_10: Tìm chuỗi >15 ký tự vô nghĩa trả về 0 kết quả
                    if (val.length > 15) {
                        setTimeout(() => {
                            const metaTxt = (document.getElementById("resultMeta")?.textContent || "");
                            if (/Hiển thị\s+0\s*\//.test(metaTxt) && !achState.tracker.gibberishSearch) {
                                achState.tracker.gibberishSearch = true;
                                saveAchState();
                                evaluateAll(false);
                            }
                        }, 180);
                    }
                }
            }

            searchEl.addEventListener("input", () => {
                clearTimeout(kwDebounceTimer);
                const val = String(searchEl.value || "").trim().toLowerCase();
                if (!SECRET_KW_MAP[val]) {
                    lastKwFired = "";
                    if (val.length > 15) {
                        kwDebounceTimer = setTimeout(triggerSecretKeywordIfMatched, 420);
                    }
                    return;
                }
                kwDebounceTimer = setTimeout(triggerSecretKeywordIfMatched, 300);
            });
            searchEl.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    clearTimeout(kwDebounceTimer);
                    triggerSecretKeywordIfMatched();
                }
            });
        }

        // === V3.1 BỘ LẮNG NGHE 60 EASTER EGGS (NHÓM A–B–C–D) ===
        // 4. Konami Code vật lý: ↑ ↑ ↓ ↓ ← → ← → B A (ee_04)
        const KONAMI_SEQ = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
        let konamiIdx = 0;
        document.addEventListener("keydown", (e) => {
            // ee_13: F12 Inspect — Mắt Thần Sói Bạc (Koleda / AK-12 · Biệt Đội Sói DEFY)
            if (e.key === "F12") {
                notify("🐺 Koleda (AK-12 · Biệt Đội Sói DEFY): \"Mắt Thần Sói Bạc vừa mở — định soi mã nguồn tàu Elmo lén lút sao, Chỉ huy?\"");
                if (!achState.tracker.f12Pressed) {
                    achState.tracker.f12Pressed = true;
                    saveAchState();
                    evaluateAll(false);
                }
                return;
            }
            // Esc đóng #achievementModal (chỉ khi KHÔNG có modal cao hơn z-index 270 đang mở!)
            if (e.key === "Escape") {
                const upper = ["pipRadioModal", "lnMapModal", "pullPlannerModal", "historyModal", "saveCodeModal"];
                if (upper.some((id) => { const el = document.getElementById(id); return el && el.classList.contains("open"); })) return;
                const m = document.getElementById("achievementModal");
                if (m && m.classList.contains("open")) m.classList.remove("open");
                return;
            }
            const k = String(e.key || "").toLowerCase();
            if (k === KONAMI_SEQ[konamiIdx]) {
                konamiIdx += 1;
                if (konamiIdx === KONAMI_SEQ.length) {
                    konamiIdx = 0;
                    if (!achState.tracker.konamiPhysical) {
                        achState.tracker.konamiPhysical = true;
                        playAchSfx("konami");
                        notify("🎮 ↑↑↓↓←→←→BA! Mật mã Konami cổ điển đã được kích hoạt!");
                        saveAchState();
                        evaluateAll(false);
                    }
                }
            } else {
                konamiIdx = (k === KONAMI_SEQ[0]) ? 1 : 0;
            }
        });

        // 5. Giờ hệ thống: Sau nửa đêm 00:00–05:00 (ee_05) & Giờ trà 12:00–13:00 / 15:00–16:00 (ee_14) + Pin < 20%
        const checkTimeAndBattery = () => {
            const hr = new Date().getHours();
            let changed = false;
            if ((hr >= 0 && hr < 5) && !achState.tracker.nightOrLowBattery) {
                achState.tracker.nightOrLowBattery = true;
                changed = true;
            }
            if ((hr === 12 || hr === 15) && !achState.tracker.teaTimeVisit) {
                achState.tracker.teaTimeVisit = true;
                changed = true;
            }
            if (changed) { saveAchState(); evaluateAll(false); }
        };
        checkTimeAndBattery();
        if (typeof navigator !== "undefined" && typeof navigator.getBattery === "function") {
            navigator.getBattery().then((bat) => {
                const checkBat = () => {
                    if (bat && typeof bat.level === "number" && bat.level < 0.20 && !achState.tracker.nightOrLowBattery) {
                        achState.tracker.nightOrLowBattery = true;
                        saveAchState();
                        evaluateAll(false);
                    }
                };
                checkBat();
                if (bat && typeof bat.addEventListener === "function") bat.addEventListener("levelchange", checkBat);
            }).catch(() => {});
        }

        // 6. Tích lũy 30 phút hoạt động (ee_09) & Treo chuột 3 phút (ee_12)
        let lastUserActMs = Date.now();
        const touchUserAct = () => { lastUserActMs = Date.now(); };
        ["mousemove", "mousedown", "keydown", "scroll", "touchstart"].forEach((evN) => {
            window.addEventListener(evN, touchUserAct, { passive: true });
        });
        setInterval(() => {
            const idleSec = (Date.now() - lastUserActMs) / 1000;
            if (idleSec >= 180 && !achState.tracker.idle3Min) {
                achState.tracker.idle3Min = true;
                saveAchState();
                evaluateAll(false);
            }
            if (!document.hidden && idleSec < 180) {
                achState.tracker.activeSeconds = (achState.tracker.activeSeconds || 0) + 15;
                if (achState.tracker.activeSeconds % 60 === 0 || achState.tracker.activeSeconds >= 1800) {
                    saveAchState();
                    evaluateAll(false);
                }
            }
        }, 15000);

        // 7. Cuộn cực nhanh đỉnh -> đáy dưới 2 giây (ee_08)
        let eeTopAt = 0;
        window.addEventListener("scroll", () => {
            if (achState.tracker.fastScrollDone) return;
            const docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
            const vh = window.innerHeight || 720;
            if (docH - vh < 900) return;
            const y = window.scrollY || window.pageYOffset || 0;
            if (y <= 140) eeTopAt = Date.now();
            else if (eeTopAt && (y + vh >= docH - 160)) {
                const dt = Date.now() - eeTopAt;
                eeTopAt = 0;
                if (dt > 80 && dt < 2000) {
                    achState.tracker.fastScrollDone = true;
                    saveAchState();
                    evaluateAll(false);
                }
            }
        }, { passive: true });

        // 8. Click cùng 1 thẻ vũ khí 10 lần / 3 giây (ee_11)
        const cardsGridEl = document.getElementById("cardsGrid");
        if (cardsGridEl) {
            let spamCardKey = "";
            let spamTimes = [];
            cardsGridEl.addEventListener("click", (e) => {
                const card = e.target.closest(".weapon-card");
                if (!card) return;
                const key = card.dataset.filteredIdx || card.querySelector(".card-num")?.textContent || "card";
                const now = Date.now();
                if (key !== spamCardKey) { spamCardKey = key; spamTimes = []; }
                spamTimes = spamTimes.filter((t) => now - t < 3000);
                spamTimes.push(now);
                if (spamTimes.length >= 10 && !achState.tracker.cardSpam10) {
                    achState.tracker.cardSpam10 = true;
                    saveAchState();
                    evaluateAll(false);
                }
            }, true);
        }

        // 9. Theo dõi mở Hồ Sơ Vũ Khí: UMP ×3 (ee_03), 4 súng / 5s (ee_15), Melee (ee_23) & Energy (ee_28)
        let recentOpenLog = [];
        document.addEventListener("elmo:weapon-open", (ev) => {
            const w = ev && ev.detail;
            if (!w) return;
            const tr = achState.tracker;
            const wid = Number(w.id);
            const txt = `${w.display_title || ""} ${w.raw_heading || ""}`.toLowerCase();
            if (wid === 280 || /\bump(?:45|9|40|\b)/i.test(txt)) {
                tr.umpClicks = (tr.umpClicks || 0) + 1;
                if (tr.umpClicks === 3) {
                    notify("💸 Leva (UMP45): 'Xem hồ sơ UMP 3 lần rồi nhé Chỉ huy — phí bảo kê 5.000 Caps tính vào sổ nợ tàu Elmo!'");
                }
            }
            if (w.category === "melee" && wid > 0) pushUnique(tr.viewedMeleeIds, wid);
            if (w.category === "energy" && wid > 0) pushUnique(tr.viewedEnergyIds, wid);
            const now = Date.now();
            recentOpenLog = recentOpenLog.filter((item) => now - item.t < 5000);
            if (!recentOpenLog.some((item) => item.id === wid)) recentOpenLog.push({ id: wid, t: now });
            if (recentOpenLog.length >= 4 && !tr.rapid4Weapons) {
                tr.rapid4Weapons = true;
            }
            saveAchState();
            evaluateAll(false);
        });

        // 10. Theo dõi Xưởng Chế Tạo Hạng Nặng (ee_32) & công thức 404/404/404/230 (ee_31)
        document.addEventListener("elmo:prod-start", (ev) => {
            const d = ev && ev.detail;
            if (!d) return;
            if (d.isHeavy) achState.tracker.heavyProdCount = (achState.tracker.heavyProdCount || 0) + 1;
            if (d.mp === 404 && d.am === 404 && d.ra === 404 && d.pa === 230) achState.tracker.prod404Done = true;
            saveAchState();
            evaluateAll(false);
        });

        // 11. Theo dõi tương tác trong #detailModal (Chibi ee_29 & đổi ảnh Mod ee_30), Squad 4x4 (ee_38, ee_39), và [VI/EN] (ee_40)
        const detMod = document.getElementById("detailModal");
        if (detMod) {
            detMod.addEventListener("click", (e) => {
                if (e.target.closest("[data-banter-speaker]") || e.target.closest("[data-open-speaker-dossier]")) {
                    achState.tracker.chibiDetailClicks = (achState.tracker.chibiDetailClicks || 0) + 1;
                    saveAchState();
                    evaluateAll(false);
                } else if (e.target.closest(".switch-btn")) {
                    achState.tracker.modSwitchClicks = (achState.tracker.modSwitchClicks || 0) + 1;
                    saveAchState();
                    evaluateAll(false);
                }
            });
        }
        const sqBoard = document.getElementById("squad3dBoard");
        if (sqBoard) {
            const countSqMove = () => {
                achState.tracker.squadMoves = (achState.tracker.squadMoves || 0) + 1;
                saveAchState();
                evaluateAll(false);
            };
            sqBoard.addEventListener("drop", countSqMove);
            sqBoard.addEventListener("click", (e) => {
                if (e.target.closest(".squad-3d-cell")) countSqMove();
            });
        }
        const sqBgEl = document.getElementById("squadBgPicker");
        if (sqBgEl) {
            sqBgEl.addEventListener("click", (e) => {
                const btn = e.target.closest("[data-squad-bg]");
                if (btn && btn.dataset.squadBg) {
                    pushUnique(achState.tracker.squadBgs, btn.dataset.squadBg);
                    saveAchState();
                    evaluateAll(false);
                }
            });
        }
        const dollModEl = document.getElementById("dollModal");
        if (dollModEl) {
            dollModEl.addEventListener("click", (e) => {
                if (e.target.closest("#dollModalQuoteLangBtn")) {
                    achState.tracker.oathLangToggles = (achState.tracker.oathLangToggles || 0) + 1;
                    saveAchState();
                    evaluateAll(false);
                }
            });
        }
    }

    function triggerDorothyFlash() {
        const fl = document.getElementById("dorothyHolyFlash");
        if (!fl) return;
        fl.classList.remove("flashing");
        void fl.offsetWidth;
        fl.classList.add("flashing");
        setTimeout(() => fl.classList.remove("flashing"), 1250);
    }

    // === BRIDGE TOÀN CỤC ===
    window.__elmoAch = {
        defs: ACH_DEFS,
        groups: GROUPS,
        dorothyProfile: DOROTHY_PROFILE,
        record: recordEvent,
        evaluate: evaluateAll,
        openModal: openAchievementModal,
        openMaylingModal: () => {
            achTheaterMode = false;
            activeAchGroup = "all";
            activeAchStatus = "all";
            openAchievementModal();
            const inp = document.getElementById("achSearchInput");
            if (inp) {
                inp.value = "ach_mayling";
                renderAchievementModal();
            }
        },
        getMaylingProgress,
        isUnlocked: (id) => Boolean(achState.unlocked[id]),
        playSfx: playAchSfx,
        triggerDorothyFlash,
        isDorothyUnlocked: () => Boolean(achState.unlocked["sec_dorothy_1pct"] || achState.tracker.dorothyMiracle),
        isDorothyFormActive: () => Boolean(achState.tracker.dorothyActiveForm && (achState.unlocked["sec_dorothy_1pct"] || achState.tracker.dorothyMiracle)),
        setDorothyFormActive: (on) => {
            achState.tracker.dorothyActiveForm = Boolean(on);
            saveAchState();
        },
        rollDorothy1Pct: (force = false) => {
            if (force || Math.random() < 0.01) {
                achState.tracker.dorothyActiveForm = true;
                triggerDorothyFlash();
                playAchSfx("dorothy");
                recordEvent("dorothy_miracle", true);
                return true;
            }
            return false;
        },
        exportData: () => JSON.parse(JSON.stringify(achState)),
        importData: (raw) => {
            achState = sanitizeAchState(raw);
            saveAchState();
            evaluateAll(true);
        },
        resetData: (isHard) => {
            if (isHard) {
                achState = sanitizeAchState(null);
                saveAchState();
                syncNavBadge();
            }
        },
        getCounts: () => ({
            total: ACH_DEFS.length,
            unlocked: ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id])).length,
            unclaimed: ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id]) && !achState.claimed[a.id]).length,
        }),
    };

    // Khởi chạy sau khi DOM & các mô-đun chính đã sẵn sàng
    function boot() {
        injectUi();
        bindEasterEggs();
        syncLegacyStorageOnce();
        evaluateAll(true);
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
