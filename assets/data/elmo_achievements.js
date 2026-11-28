/* ============================================================================
 * ELMO GUN FACT — HỆ THỐNG 100 THÀNH TỰU ĐA VŨ TRỤ + EASTER EGGS + 1% DOROTHY
 * File mô-đun rời: assets/data/elmo_achievements.js (không làm phình preview.html)
 * ============================================================================ */
(function () {
    "use strict";

    const ACH_STORAGE_KEY = "elmo_achievements_v1";

    const GROUPS = [
        { id: "all", label: "Tất cả", icon: "🏆", accent: "#fbbf24" },
        { id: "armory", label: "Kho Khí Tài", icon: "🔫", accent: "#ff6b2b" },
        { id: "gfl", label: "GFL1 & GFL2", icon: "⚡", accent: "#38bdf8" },
        { id: "fallout", label: "Fallout", icon: "☢️", accent: "#34d399" },
        { id: "multiverse", label: "Đa Vũ Trụ", icon: "🌌", accent: "#22d3ee" },
        { id: "gacha", label: "Thần Tài Gacha", icon: "🎁", accent: "#f59e0b" },
        { id: "story", label: "Mọt Sách Elmo", icon: "📖", accent: "#c084fc" },
        { id: "squad", label: "Đội Hình Squad", icon: "🛡️", accent: "#10b981" },
        { id: "secret", label: "Bí Mật & Easter Eggs", icon: "✨", accent: "#f472b6" },
    ];

    const DOROTHY_PROFILE = {
        name: "Dorothy",
        title: "✨ DOROTHY — PILGRIM 5★ (GODDESS OF VICTORY)",
        subtitle: "INHERIT SQUAD · OVER ZONE · GODDESS OF VICTORY: NIKKE",
        fullImg: "assets/chibis/nikke_dorothy_full.png",
        chibiImg: "assets/chibis/nikke_dorothy_chibi.png",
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
        { num: 54, id: "mv_filter_all", group: "multiverse", title: "Du Hành Gia 12 Vũ Trụ", desc: "Bấm lọc khám phá ít nhất 6 vũ trụ khác nhau trên thanh 🌌 Vũ trụ.", reward: { targeted: 3, standard: 3 }, check: (t) => t.filteredUniverses.length >= 6, prog: (t) => [Math.min(6, t.filteredUniverses.length), 6] },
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
        { num: 75, id: "st_season_1", group: "story", title: "Chốt Sổ Mùa 1 (12 Tập MO2)", desc: "Đọc trọn bộ 12 tập Mùa 1 (ep_01 – ep_12).", reward: { targeted: 5, standard: 5 }, check: (t) => hasRangeEps(t.readGunFactEps, 1, 12), prog: (t) => [countRangeEps(t.readGunFactEps, 1, 12), 12] },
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

        // --- NHÓM 8: BÍ MẬT & EASTER EGGS TƯƠNG TÁC VUI (10 THÀNH TỰU ẨN: #91 - #100) ---
        { num: 91, id: "sec_logo_elmo", group: "secret", hidden: true, title: "Còi Tàu Chiến Xa MBV Elmo!", desc: "Bấm liên tiếp 7 lần vào Logo Girls' Frontline 2 / MBV Elmo trên Header.", reward: { targeted: 3, cores: 15 }, check: (t) => t.elmoLogoClicks >= 7, prog: (t) => [Math.min(7, t.elmoLogoClicks), 7] },
        { num: 92, id: "sec_logo_fo4", group: "secret", hidden: true, title: "War... War Never Changes!", desc: "Bấm liên tiếp 7 lần vào Logo Fallout 4 trên Header.", reward: { lunchbox: 2, cores: 15 }, check: (t) => t.fo4LogoClicks >= 7, prog: (t) => [Math.min(7, t.fo4LogoClicks), 7] },
        { num: 93, id: "sec_poke_mechty", group: "secret", hidden: true, title: "Đánh Thức Con Sâu Ngủ", desc: "Chọc liên tục vào bé Chibi Mechty (G11) 5 lần đến khi cô nàng càu nhàu đòi ngủ tiếp!", reward: { targeted: 3, cores: 15 }, check: (t) => t.mechtyPokes >= 5, prog: (t) => [Math.min(5, t.mechtyPokes), 5] },
        { num: 94, id: "sec_mayling_5", group: "secret", hidden: true, title: "Bóc Lột Sức Lao Động Thợ Máy", desc: "Bấm nút Ứng vé Mayling (+10/+10) 5 lần khiến Mayling khóc thét đòi tăng lương!", reward: { targeted: 5, standard: 5 }, check: (t) => t.maylingBegs >= 5, prog: (t) => [Math.min(5, t.maylingBegs), 5] },
        { num: 95, id: "sec_poke_doro", group: "secret", hidden: true, title: "Kẻ Đi Lậu Vé Màu Hồng", desc: "Chọc vào bé Chibi Doro 10 lần để nghe bản giao hưởng \"Dorororo~!\" cực vui tai!", reward: { targeted: 3, lunchbox: 1 }, check: (t) => t.doroPokes >= 10, prog: (t) => [Math.min(10, t.doroPokes), 10] },
        { num: 96, id: "sec_kw_konami", group: "secret", hidden: true, title: "↑↑↓↓←→←→BA — Mã Bất Tử Cổ Điển", desc: "Gõ từ khóa bí mật \"konami\" vào ô tìm kiếm Kho Khí Tài.", reward: { targeted: 3, standard: 3 }, check: (t) => t.secretKeywords.includes("konami") },
        { num: 97, id: "sec_kw_war", group: "secret", hidden: true, title: "Lời Tiên Tri Năm 2077", desc: "Gõ từ khóa bí mật \"war never changes\" vào ô tìm kiếm Kho Khí Tài.", reward: { lunchbox: 2, cores: 15 }, check: (t) => t.secretKeywords.includes("war never changes") },
        { num: 98, id: "sec_kw_gugu", group: "secret", hidden: true, title: "Gugu Gaga — Em Bé Đất Hoang", desc: "Gõ từ khóa bí mật \"gugu gaga\" vào ô tìm kiếm Kho Khí Tài.", reward: { standard: 3, cores: 15 }, check: (t) => t.secretKeywords.includes("gugu gaga") },
        { num: 99, id: "sec_kw_zako", group: "secret", hidden: true, title: "Zako~ Zako~ Bị Khịa Công Khai!", desc: "Gõ từ khóa bí mật \"zako\" vào ô tìm kiếm Kho Khí Tài.", reward: { targeted: 3, cores: 15 }, check: (t) => t.secretKeywords.includes("zako") },
        { num: 100, id: "sec_dorothy_1pct", group: "secret", hidden: true, title: "✨ Huyền Thoại Nữ Thần Thắng Lợi (1% Miracle)", desc: "Kích hoạt sự kiện biến hình 1% hiếm gặp ✨ Dorothy (NIKKE: Goddess of Victory) khi mở Hồ Sơ Doro hoặc bấm Chibi Doro!", reward: { targeted: 20, rings: 1 }, check: (t) => Boolean(t.dorothyMiracle) },
    ];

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
            ["viewedWeapons", "viewedUniverses", "viewedDolls", "viewedNpcs", "filteredUniverses", "heardSfx", "readGunFactEps", "lnChaptersDone", "mapModes", "secretKeywords"].forEach((k) => {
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
            transition: all 0.16s ease; white-space: nowrap;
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
            font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.14s ease;
        }
        .ach-fbtn:hover { border-color: #fbbf24; color: #fff; }
        .ach-fbtn.active { border-color: #fbbf24; background: rgba(251, 191, 36, 0.18); color: #fef08a; }
        .ach-scroll {
            flex: 1; overflow-y: auto; padding: 14px 18px 20px;
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-content: start;
        }
        @media (max-width: 760px) { .ach-scroll { grid-template-columns: 1fr; } }
        .ach-card {
            background: rgba(13, 20, 32, 0.92); border: 1px solid rgba(56, 78, 106, 0.52);
            border-left: 4px solid var(--g-accent, #64748b); border-radius: 10px;
            padding: 10px 12px; display: flex; flex-direction: column; gap: 6px;
        }
        .ach-card.unlocked { border-color: rgba(251, 191, 36, 0.55); background: linear-gradient(135deg, rgba(36, 26, 12, 0.82), rgba(13, 20, 32, 0.94)); }
        .ach-card.claimable { border-color: #fbbf24; box-shadow: 0 0 18px rgba(251, 191, 36, 0.24); }
        .ach-card.locked { opacity: 0.78; }
        .ach-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
        .ach-num { font-family: var(--font-mono); font-size: 10px; font-weight: 700; color: var(--g-accent, #94a3b8); }
        .ach-title { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 14.5px; font-weight: 700; color: #f8fafc; line-height: 1.25; }
        .ach-desc { font-size: 12px; color: #cbd5e1; line-height: 1.45; margin: 0; }
        .ach-card-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 7px; margin-top: auto; padding-top: 4px; border-top: 1px solid rgba(255, 255, 255, 0.06); }
        .ach-rew-pill { font-family: var(--font-mono); font-size: 10.5px; color: #fde68a; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); padding: 2px 7px; border-radius: 5px; }
        .ach-prog-txt { font-family: var(--font-mono); font-size: 10.5px; color: #94a3b8; }
        .ach-claim-btn {
            border: 1px solid #fde047; background: linear-gradient(135deg, #f59e0b, #ea580c); color: #090d14;
            padding: 4px 11px; border-radius: 6px; font-family: "Chakra Petch", var(--font-ui), sans-serif;
            font-size: 12px; font-weight: 700; cursor: pointer;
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
            cursor: pointer; transition: all 0.16s ease; white-space: nowrap;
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
            transition: all 0.15s ease;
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
    `;

    function injectUi() {
        if (!document.getElementById("elmoAchStyles")) {
            const st = document.createElement("style");
            st.id = "elmoAchStyles";
            st.textContent = ACH_CSS;
            document.head.appendChild(st);
        }

        // Nút phụ 🏆 Thành Tựu (0/100) gắn gọn đẹp cuối hàng .hud-stats trong Header (KHÔNG làm rớt dòng 3 Tab chính!)
        const statsHost = document.querySelector(".hud-header .hud-stats") || document.querySelector(".hud-header");
        if (statsHost && !document.getElementById("btnOpenAchievements")) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "btnOpenAchievements";
            btn.className = "ach-nav-btn";
            btn.title = "Mở Bảng 100 Thành Tựu Đa Vũ Trụ & Nhận Thưởng Gacha";
            btn.innerHTML = `🏆 Thành Tựu <span class="tab-pill" id="achNavCount">0/100</span><span class="ach-red-dot" id="achRedDot" aria-label="Có thưởng chưa nhận"></span>`;
            btn.addEventListener("click", openAchievementModal);
            statsHost.appendChild(btn);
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
                            <div style="font-family:var(--font-mono); font-size:10.5px; color:#fbbf24; font-weight:700; letter-spacing:0.10em;">MULTIVERSE MEDALS // MBV ELMO × FALLOUT × NIKKE</div>
                            <h3 style="margin:2px 0 0; font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:20px; color:#fff;">🏆 100 THÀNH TỰU ĐA VŨ TRỤ</h3>
                        </div>
                        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                            <button type="button" class="g-btn claim-260" id="btnClaimAllAch" style="display:none;">🎁 Nhận Tất Cả Phần Thưởng</button>
                            <button type="button" class="icon-btn close-btn" id="closeAchModalBtn">&times;</button>
                        </div>
                    </div>
                    <div class="ach-progress-strip">
                        <span style="font-family:'Chakra Petch',var(--font-mono),sans-serif; font-size:14px; font-weight:700; color:#fde047;" id="achProgressVal">0 / 100 (0%)</span>
                        <div class="ach-bar-track"><div class="ach-bar-fill" id="achProgressFill" style="width:0%"></div></div>
                        <span style="font-family:var(--font-mono); font-size:11px; color:#6ee7b7;" id="achUnclaimedMeta">Chưa nhận: 0</span>
                    </div>
                    <div class="ach-filters-bar">
                        <div class="ach-group-row" id="achGroupFilters"></div>
                        <div class="ach-status-row" id="achStatusFilters">
                            <button type="button" class="ach-fbtn active" data-ach-status="all">Tất cả</button>
                            <button type="button" class="ach-fbtn" data-ach-status="claimable">🎁 Chưa nhận thưởng</button>
                            <button type="button" class="ach-fbtn" data-ach-status="unlocked">✓ Đã đạt</button>
                            <button type="button" class="ach-fbtn" data-ach-status="locked">🔒 Chưa đạt</button>
                            <input type="text" id="achSearchInput" class="search-input" style="max-width:220px; padding:4px 9px; margin-left:auto; font-size:12px;" placeholder="Tìm tên thành tựu...">
                        </div>
                    </div>
                    <div class="ach-scroll" id="achGridHost"></div>
                </div>
            `;
            document.body.appendChild(modal);

            modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });
            document.getElementById("closeAchModalBtn").addEventListener("click", () => modal.classList.remove("open"));
            document.getElementById("btnClaimAllAch").addEventListener("click", claimAllAchievements);
            document.getElementById("achSearchInput").addEventListener("input", renderAchievementModal);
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
        }
    }

    let activeAchGroup = "all";
    let activeAchStatus = "all";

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
        if (rew.rings) parts.push(`+${rew.rings} 💍 Nhẫn Thệ Ước`);
        return parts.join(" · ");
    }

    function getGachaSnapshot() {
        if (typeof window.__elmoGetGachaAchSnapshot === "function") {
            return window.__elmoGetGachaAchSnapshot();
        }
        return {
            ownedDolls: {}, ownedDollCount: 0, ownedCrossoverWeapons: 0,
            totalPulls: 0, star5Count: 0, minPity: 0, maxPity: 0, losses5050: 0,
            standard260Claimed: 0, maxGfl2Lvl: 0, maxGfl1Lvl: 1, maxWeaponLvl: 1,
            oathCount: 0, lnClaimed: {}, bestSquadFilled: 0, bestSquadSync: 0,
            bestSquadPower: 0, fullSquadPresets: 0,
        };
    }

    function showUnlockBanner(ach) {
        const host = document.getElementById("achBannerHost");
        if (!host) return;
        const gMeta = GROUPS.find((g) => g.id === ach.group) || GROUPS[0];
        const card = document.createElement("div");
        card.className = `ach-toast-card ${ach.num === 100 ? "miracle" : ""}`;
        card.innerHTML = `
            <div class="ach-toast-ico">${ach.num === 100 ? "✨" : gMeta.icon}</div>
            <div style="min-width:0; flex:1;">
                <div class="ach-toast-kicker">🏆 MỞ KHÓA THÀNH TỰU #${String(ach.num).padStart(3, "0")} · ${esc(gMeta.label)}</div>
                <div class="ach-toast-title">${esc(ach.title)}</div>
                <div class="ach-toast-rew">🎁 ${esc(formatRewardText(ach.reward))} — Bấm để nhận!</div>
            </div>
        `;
        card.addEventListener("click", () => {
            card.remove();
            openAchievementModal();
        });
        host.appendChild(card);
        while (host.children.length > 3) host.firstChild.remove();
        setTimeout(() => {
            card.classList.add("leaving");
            setTimeout(() => card.remove(), 300);
        }, 4600);
    }

    function syncNavBadge() {
        const total = ACH_DEFS.length;
        const unlockedCnt = ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id])).length;
        const unclaimedCnt = ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id]) && !achState.claimed[a.id]).length;
        const cntEl = document.getElementById("achNavCount");
        const dotEl = document.getElementById("achRedDot");
        if (cntEl) cntEl.textContent = `${unlockedCnt}/${total}`;
        if (dotEl) dotEl.classList.toggle("visible", unclaimedCnt > 0);
    }

    function syncLegacyStorageOnce() {
        const tr = achState.tracker;
        try {
            const favs = JSON.parse(localStorage.getItem("elmo_armory_loadout_v1") || "[]");
            if (Array.isArray(favs)) tr.favCount = Math.max(tr.favCount || 0, favs.length);
        } catch (_) {}
        try {
            const lnRead = JSON.parse(localStorage.getItem("elmo_ln_read_v1") || "[]");
            if (Array.isArray(lnRead) && lnRead.length) {
                const s = new Set(lnRead);
                if (s.has("ch0_08") || s.has("ch0_09") || s.has("ch0_10")) { if (!tr.lnChaptersDone.includes("0")) tr.lnChaptersDone.push("0"); }
                if (s.has("ch1_12")) { if (!tr.lnChaptersDone.includes("1")) tr.lnChaptersDone.push("1"); }
                if (s.has("ch2_19")) { if (!tr.lnChaptersDone.includes("2")) tr.lnChaptersDone.push("2"); }
            }
        } catch (_) {}
    }

    function evaluateAll(silent = false) {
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
                const hasMiracle = newlyUnlocked.some((a) => a.num === 100);
                playAchSfx(hasMiracle ? "dorothy" : "medal");
                newlyUnlocked.slice(0, 3).forEach((a) => showUnlockBanner(a));
            }
            const m = document.getElementById("achievementModal");
            if (m && m.classList.contains("open")) renderAchievementModal();
        }
        syncNavBadge();
    }

    function claimOneAchievement(achId) {
        const ach = ACH_DEFS.find((a) => a.id === achId);
        if (!ach || !achState.unlocked[ach.id] || achState.claimed[ach.id]) return;
        achState.claimed[ach.id] = true;
        saveAchState();
        if (typeof window.__elmoGrantAchReward === "function") {
            window.__elmoGrantAchReward(ach.reward);
        }
        playAchSfx("claim");
        syncNavBadge();
        renderAchievementModal();
        if (typeof window.__elmoShowToast === "function") {
            window.__elmoShowToast(`🎁 Đã nhận thưởng Thành Tựu #${String(ach.num).padStart(3, "0")} "${ach.title}": ${formatRewardText(ach.reward)}!`);
        }
    }

    function claimAllAchievements() {
        const list = ACH_DEFS.filter((a) => Boolean(achState.unlocked[a.id]) && !achState.claimed[a.id]);
        if (!list.length) return;
        const agg = { targeted: 0, standard: 0, lunchbox: 0, cores: 0, dummyCores: 0, rings: 0 };
        list.forEach((a) => {
            achState.claimed[a.id] = true;
            const r = a.reward || {};
            agg.targeted += r.targeted || 0;
            agg.standard += r.standard || 0;
            agg.lunchbox += r.lunchbox || 0;
            agg.cores += r.cores || 0;
            agg.dummyCores += r.dummyCores || 0;
            agg.rings += r.rings || 0;
        });
        saveAchState();
        if (typeof window.__elmoGrantAchReward === "function") {
            window.__elmoGrantAchReward(agg);
        }
        playAchSfx("medal");
        syncNavBadge();
        renderAchievementModal();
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
        if (uncEl) uncEl.textContent = `Chưa nhận thưởng: ${unclaimedCnt}`;
        if (claimAllBtn) {
            claimAllBtn.style.display = unclaimedCnt > 0 ? "inline-flex" : "none";
            claimAllBtn.textContent = `🎁 Nhận Tất Cả Phần Thưởng (${unclaimedCnt})`;
        }

        const grpHost = document.getElementById("achGroupFilters");
        if (grpHost) {
            grpHost.innerHTML = GROUPS.map((g) => {
                const sub = g.id === "all" ? ACH_DEFS : ACH_DEFS.filter((a) => a.group === g.id);
                const done = sub.filter((a) => Boolean(achState.unlocked[a.id])).length;
                return `<button type="button" class="ach-fbtn ${activeAchGroup === g.id ? "active" : ""}" data-ach-grp="${g.id}">${g.icon} ${esc(g.label)} (${done}/${sub.length})</button>`;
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
                const hay = `${a.num} ${a.title} ${a.desc} ${a.group}`.toLowerCase();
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
        grid.innerHTML = filtered.map((a) => {
            const gMeta = GROUPS.find((g) => g.id === a.group) || GROUPS[0];
            const isUnl = Boolean(achState.unlocked[a.id]);
            const isClm = Boolean(achState.claimed[a.id]);
            const isSecretLocked = Boolean(a.hidden && !isUnl);
            const titleTxt = isSecretLocked ? `??? Thành Tựu Ẩn #${String(a.num).padStart(3, "0")}` : a.title;
            const descTxt = isSecretLocked ? "Tương tác bí mật với các chi tiết ẩn trên tàu Elmo để khám phá!" : a.desc;
            const pr = (!isUnl && typeof a.prog === "function") ? a.prog(tr, gSnap) : null;
            const progHtml = pr ? `<span class="ach-prog-txt">Tiến độ: ${pr[0]} / ${pr[1]}</span>` : "";

            let actionHtml = `<span class="ach-prog-txt">🔒 Chưa đạt</span>`;
            if (isUnl && !isClm) {
                actionHtml = `<button type="button" class="ach-claim-btn" data-claim-ach="${esc(a.id)}">🎁 Nhận Thưởng</button>`;
            } else if (isUnl && isClm) {
                actionHtml = `<span class="ach-done-badge">✓ Đã nhận (${esc(achState.unlocked[a.id])})</span>`;
            }

            return `
                <div class="ach-card ${isUnl ? (isClm ? "unlocked" : "unlocked claimable") : "locked"}" style="--g-accent:${gMeta.accent}">
                    <div class="ach-card-top">
                        <div>
                            <div class="ach-num">#${String(a.num).padStart(3, "0")} · ${gMeta.icon} ${esc(gMeta.label)}${a.hidden ? " · ẨN" : ""}</div>
                            <div class="ach-title">${esc(titleTxt)}</div>
                        </div>
                        ${progHtml}
                    </div>
                    <p class="ach-desc">${esc(descTxt)}</p>
                    <div class="ach-card-foot">
                        <span class="ach-rew-pill">🎁 ${esc(formatRewardText(a.reward))}</span>
                        ${actionHtml}
                    </div>
                </div>
            `;
        }).join("");
    }

    function openAchievementModal() {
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
            case "font_adjust": {
                tr.fontAdjusted = (tr.fontAdjusted || 0) + 1;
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
        // 1. Logo MBV Elmo ×7
        const elmoLogo = document.querySelector(".logo-slot.elmo-slot");
        if (elmoLogo) {
            elmoLogo.style.cursor = "pointer";
            let elmoTap = 0;
            let elmoTimer = null;
            elmoLogo.addEventListener("click", () => {
                elmoTap += 1;
                clearTimeout(elmoTimer);
                elmoTimer = setTimeout(() => { elmoTap = 0; }, 3500);
                achState.tracker.elmoLogoClicks = Math.max(achState.tracker.elmoLogoClicks || 0, elmoTap);
                if (elmoTap === 7) {
                    elmoTap = 0;
                    playAchSfx("elmo_horn");
                    if (typeof window.__elmoPlayTdollVoice === "function") {
                        setTimeout(() => window.__elmoPlayTdollVoice("assets/sfx/mayling_done.mp3", null, null), 520);
                    }
                    notify("🚂💨 CÒI TÀU ELMO! Mayling: 'Chỉ huy bấm còi tàu 7 lần làm cả kho súng rung lắc hết rồi kìa!! Hảảả?!'");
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
                                <img class="easter-chibi-img" id="easterHometeImg" src="assets/chibis/doll_faelynn.png" alt="G41 / Faelynn Chibi" decoding="async">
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
                            <div class="easter-kicker">📻 RADIO NEW VEGAS // MOJAVE EXPRESS</div>
                            <h4 class="easter-title">🤠 BIG IRON ON HIS HIP</h4>
                            <p class="easter-quote"><em>"To the town of Agua Fria rode a stranger one fine day..."</em> — Nhạc cao bồi vang lên khắp kho súng Elmo! Mở nhanh 2 khẩu lục ổ quay huyền thoại của Mojave:</p>
                            <div class="easter-actions">
                                <button type="button" class="easter-act-btn" data-easter-wid="194">🔫 #194 Colt SAA "Peacemaker"</button>
                                <button type="button" class="easter-act-btn" data-easter-wid="199">🔫 #199 Ranger Sequoia</button>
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
                                <img class="easter-chibi-img" src="assets/chibis/speaker_mayling.png" alt="Mayling Shen Chibi" decoding="async">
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
                    if (pushUnique(achState.tracker.secretKeywords, val)) {
                        saveAchState();
                        evaluateAll(false);
                    }
                } else if (!hit) {
                    lastKwFired = "";
                }
            }

            searchEl.addEventListener("input", () => {
                clearTimeout(kwDebounceTimer);
                const val = String(searchEl.value || "").trim().toLowerCase();
                if (!SECRET_KW_MAP[val]) {
                    lastKwFired = "";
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

        // Phím Esc đóng #achievementModal
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                const m = document.getElementById("achievementModal");
                if (m && m.classList.contains("open")) m.classList.remove("open");
            }
        });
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
