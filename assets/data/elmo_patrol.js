/* ============================================================================
 * ELMO ARMORY V5.4e — ACTIVE SUPPORT & SUMMON PHASE · CLEAN 50/50 LOBBY TOOLS ·
 *                     5-POINT GREEN ZONE RANDOM SPAWN · CHIBI STATE MACHINE
 * - Độc lập 100% với elmo_story.js (lazy-load elmo_expedition_data.js qua <script>)
 * - Kỷ luật đơn luồng: toàn bộ Combat & Pha Chi Viện tuần tự bằng async/await,
 *   có cờ khóa isResolvingAction + runToken + battleAnimTimers chống kẹt & chống tràn RAM Safari iOS.
 * ============================================================================ */
(function () {
    "use strict";

    const esc = (s) => String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const PREP_STORAGE_KEY = "elmo_exp_prep_v52a";
    const LEGACY_EXP_META_KEY = "elmo_expedition_meta_v1";
    const LEGACY_EXP_RUN_KEY = "elmo_expedition_run_v1";
    const ULTI_ANIM_STORAGE_KEY = "elmo_exp_ulti_anim_v53b";
    const MAP_LEGEND_STORAGE_KEY = "elmo_exp_map_legend_v53b2";
    const SETTLEMENT_OR_SHOP_NODES = new Set([2, 7, 8, 11, 12, 14, 21, 24, 27]);
    const TECH_SCAV_NODES = new Set([5, 15, 18, 23]);
    const MILITARY_SCAV_NODES = new Set([1, 6, 19, 22, 29]);
    const INDOOR_REST_NODES = new Set([1, 6, 15, 16, 18, 25, 29]);
    const ACTION_ART_DEFAULTS = {
        scav_workbench: "assets/patrol/actions/act_scav_workbench.webp",
        scav_tech: "assets/patrol/actions/act_scav_tech.webp",
        scav_military: "assets/patrol/actions/act_scav_military.webp",
        rest_campfire: "assets/patrol/actions/act_rest_campfire.webp",
        rest_indoor: "assets/patrol/actions/act_rest_indoor.webp",
        rest_settlement: "assets/patrol/actions/act_rest_settlement.webp",
        rumor_map: "assets/patrol/actions/act_rumor_map.webp",
        rumor_board: "assets/patrol/actions/act_rumor_board.webp",
    };
    const SPECIAL_ICON_DEFAULTS = {
        S: "assets/patrol/special/s.webp",
        P: "assets/patrol/special/p.webp",
        E: "assets/patrol/special/e.webp",
        C: "assets/patrol/special/c.webp",
        I: "assets/patrol/special/i.webp",
        A: "assets/patrol/special/a.webp",
        L: "assets/patrol/special/l.webp",
    };
    const DYNAMIC_EVENT2_RATE = 0.45;
    const SPECIAL_COLS = [
        { k: "S", full: "Strength (Sức Mạnh)" },
        { k: "P", full: "Perception (Nhận Thức)" },
        { k: "E", full: "Endurance (Bền Bỉ)" },
        { k: "C", full: "Charisma (Uy Tín)" },
        { k: "I", full: "Intelligence (Trí Tuệ)" },
        { k: "A", full: "Agility (Linh Hoạt)" },
        { k: "L", full: "Luck (May Mắn)" },
    ];
    const SPECIAL_COL_MAP = Object.fromEntries(SPECIAL_COLS.map((c) => [c.k, c.full]));
    const NON_COMBAT_IDS = new Set(["doll_mayling"]);

    let selectedPerkSlugs = [];
    let selectedCompanionId = "auto_mr_handy";
    let expUltiAnimEnabled = true;
    let expMapLegendVisible = false;
    try {
        const savedUlti = localStorage.getItem(ULTI_ANIM_STORAGE_KEY);
        if (savedUlti === "0" || savedUlti === "false") expUltiAnimEnabled = false;
        const savedLeg = localStorage.getItem(MAP_LEGEND_STORAGE_KEY);
        if (savedLeg === "1" || savedLeg === "true") expMapLegendVisible = true;
    } catch (_) {}
    let expDataCache = null;
    let activeRun = null;
    let runToken = 0;

    // === V5.4d / V6.0b: QUẢN LÝ TIMER HOẠT ẢNH CHIBI, TRAVEL CHẤM ĐEN & SQUAD-ONLY PRELOAD ===
    const battleAnimTimers = new Set();
    let preloadedSquadImages = [];
    let marchDelayTimer = null;
    let travelStepTimer = null;
    let forceRoadEncounterNext = false;

    const BASE_PILLAR_NODES = [2, 7, 8, 10, 11, 12, 13, 14, 21, 24];
    const SQUAD_MAINT_DURATION_MS = 2 * 3600 * 1000;
    const SQUAD_HOT_REPAIR_COST = 25;

    // Picker, Logistics & Codex Modal states
    let perkPickerColFilter = "ALL";
    let perkPickerBrowseOnly = false;
    let compPickerCatFilter = "ALL";
    let logisticsActiveTab = "companions";
    let codexFilter = "ALL";

    // === V5.4a/V5.4b: CẤU HÌNH XƯỞNG HẬU CẦN ELMO (4 KỆ · COMPANION 4 TẦNG + 3 DINERGATE · 6 MÔ-ĐUN · 4 ALT · 5 V2 CHALLENGE) ===
    const LOGISTICS_COMP_UPGRADE_COSTS = { 1: 80, 2: 150 };
    const LOGISTICS_ELMO_UPGRADE_COSTS = [60, 120, 200];
    const LOGISTICS_ALT_UNLOCK_COST = 150;
    const LOGISTICS_V2_UNLOCK_COST = 120;
    const LOGISTICS_SPECIAL5_COST = 350;

    const LOGISTICS_FLAG_LABELS = {
        salvage_civilian_bot: "Thu xác hoặc Hack sống Robot Dân Dụng",
        salvage_tactical_bot: "Thu xác hoặc Hack sống Robot Chiến Thuật",
        salvage_heavy_bot: "Thu xác hoặc Hack sống Robot Hạng Nặng",
        recruit_dogmeat: "Gặp & chiêu mộ Dogmeat gần trạm xăng",
        arc_automatron_done: "Hoàn tất chiến dịch The Mechanist",
        recruit_ursula: "Vượt đố hoặc mời Phù Thủy Ursula",
        recruit_mech_puppet: "Thắng bài đấu tập Mech Puppet của Mayling",
        bp_dinergate_heavy: "Bản Vẽ Dinergate Pháo Tím Jr.! (Soppo)",
        bp_dinergate_scout: "Bản Vẽ Dinergate Trinh Sát Jr.~ (Soppo)",
        bp_dinergate_banana: "Bản Vẽ RO635 Banana 🍌 (Soppo)",
    };

    const DINERGATE_BLUEPRINTS = [
        { flag: "bp_dinergate_heavy", id: "dinergate_heavy", compId: "dinergate_heavy", name: "Dinergate Pháo Tím Jr.!", label: "Bản Vẽ Dinergate Pháo Tím Jr.!", sprite: "assets/cutscenes/dinergate_lead.webp", desc: "Pháo tím xuyên 35% Giáp & đẩy lùi địch", atkMult: 1.35 },
        { flag: "bp_dinergate_scout", id: "dinergate_scout", compId: "dinergate_scout", name: "Dinergate Trinh Sát Jr.~", label: "Bản Vẽ Dinergate Trinh Sát Jr.~", sprite: "assets/cutscenes/dinergate_mini.png", desc: "Bắn bồi 2 phát nhanh + tăng +12% chính xác V.A.T.S.", atkMult: 1.30 },
        { flag: "bp_dinergate_banana", id: "dinergate_banana", compId: "dinergate_banana", name: "RO635 Banana 🍌", label: "Bản Vẽ RO635 Banana 🍌", sprite: "assets/cutscenes/dinergate_banana.webp", desc: "Loa phóng thanh buff +18% ATK & +12 Nộ toàn đội", atkMult: 1.25 },
    ];

    const V2_AWAKEN_CHALLENGE_IDS = [
        "lord_death", "beautiful_beatdown", "camel_of_the_mojave", "dine_and_dash", "day_tripper",
    ];

    const HACK_ALLY_TO_SALVAGE_FLAG = {
        auto_mr_handy: "salvage_civilian_bot",
        auto_protectron: "salvage_civilian_bot",
        auto_eyebot: "salvage_tactical_bot",
        auto_assaultron: "salvage_tactical_bot",
        auto_robobrain: "salvage_tactical_bot",
        auto_sentry: "salvage_heavy_bot",
        auto_securitron: "salvage_heavy_bot",
    };

    const GUEST_ALLY_TO_UNIQUE_FLAG = {
        comp_dogmeat: "recruit_dogmeat",
        comp_ada: "arc_automatron_done",
        comp_ursula: "recruit_ursula",
        comp_mech_puppet: "recruit_mech_puppet",
    };

    const LOGISTICS_COMP_TIERS = [
        {
            tierKey: "tier1_elmo",
            title: "Tầng 1 — Robot Tàu Elmo",
            subtitle: "Mua thẳng bằng Tech Scrap tại Xưởng Hậu Cần",
            items: [
                { id: "auto_mr_handy", cost: 0, defaultUnlocked: true, reqFlag: "", effectDesc: "Phun lửa + bơm +15% Khiên cả đội mỗi lượt (+25% mỗi cấp)" },
                { id: "gfl2_diner_mo", cost: 90, defaultUnlocked: false, reqFlag: "", effectDesc: "Đánh dấu điểm yếu + phá 20% Giáp mục tiêu mỗi lượt" },
                { id: "gfl2_support_scholar", cost: 120, defaultUnlocked: false, reqFlag: "", effectDesc: "Bơm +12% Khiên & +5 Nộ toàn đội mỗi lượt" },
            ],
        },
        {
            tierKey: "tier2_automatron",
            title: "Tầng 2 — Phục Chế Xác Automatron",
            subtitle: "Thu xác hoặc Hack sống Automatron trên bản đồ (giữ sống tới lúc Rút về Elmo) rồi đổ Tech Scrap phục chế vĩnh viễn",
            items: [
                { id: "auto_protectron", cost: 80, reqFlag: "salvage_civilian_bot", effectDesc: "Bơm +10% Khiên Tiền Tuyến + phá 18% Giáp địch" },
                { id: "auto_eyebot", cost: 100, reqFlag: "salvage_tactical_bot", effectDesc: "Radar phá 22% Giáp + nạp +4 Nộ toàn đội" },
                { id: "auto_robobrain", cost: 150, reqFlag: "salvage_tactical_bot", effectDesc: "Xung kích điện tử phá 24% Giáp + nạp +4 Nộ" },
                { id: "auto_assaultron", cost: 160, reqFlag: "salvage_tactical_bot", effectDesc: "Tia laser đầu đốt xuyên 25% Giáp (+15% ATK)" },
                { id: "auto_securitron", cost: 220, reqFlag: "salvage_heavy_bot", effectDesc: "Tên lửa vai đánh lan 25% sang địch phụ" },
                { id: "auto_sentry", cost: 240, reqFlag: "salvage_heavy_bot", effectDesc: "Pháo đài giáp dày + bơm Khiên Tiền Tuyến & phá giáp mạnh" },
            ],
        },
        {
            tierKey: "tier3_unique",
            title: "Tầng 3 — Đồng Hành Độc Bản",
            subtitle: "Mở điều kiện qua Encounter / Arc đặc biệt rồi kích hoạt vĩnh viễn vào Ô #5 tại Xưởng",
            items: [
                { id: "comp_dogmeat", cost: 60, reqFlag: "recruit_dogmeat", effectDesc: "Cắn khóa chân phá 22% Giáp + đánh hơi +6 Caps/lượt" },
                { id: "comp_ada", cost: 140, reqFlag: "arc_automatron_done", effectDesc: "Laser kép Assaultron xuyên 25% Giáp (+15% ATK)" },
                { id: "comp_ursula", cost: 160, reqFlag: "recruit_ursula", effectDesc: "5 cánh tay nguyên tố đánh lan 28% sang địch phụ" },
                { id: "comp_mech_puppet", cost: 180, reqFlag: "recruit_mech_puppet", effectDesc: "Giáp khối vuông Mayling: đánh lan 25% + bơm +10% Khiên cả đội" },
                { id: "dinergate_heavy", cost: 120, reqFlag: "bp_dinergate_heavy", effectDesc: "Pháo tím xuyên 35% Giáp & đẩy lùi địch mỗi lượt" },
                { id: "dinergate_scout", cost: 110, reqFlag: "bp_dinergate_scout", effectDesc: "Bắn bồi 2 phát nhanh liên tiếp + tăng +12% chính xác V.A.T.S." },
                { id: "dinergate_banana", cost: 150, reqFlag: "bp_dinergate_banana", effectDesc: "Loa phóng thanh buff +18% ATK & +12 Nộ toàn đội + tỷ lệ Choáng địch" },
            ],
        },
    ];

    const LOGISTICS_SUPPLIES = [
        { id: "sup_targeted", name: "Vé Giới Hạn (Targeted) ×1", desc: "Cộng thẳng +1 Vé Giới Hạn lên HUD Gacha.", icon: "assets/icons/icon_targeted.png", cost: 45, period: "weekly", maxQty: 5, grant: { targetedTickets: 1 } },
        { id: "sup_standard", name: "Vé Thường (Standard) ×1", desc: "Cộng thẳng +1 Vé Thường lên HUD Gacha.", icon: "assets/icons/icon_standard.png", cost: 30, period: "weekly", maxQty: 5, grant: { standardTickets: 1 } },
        { id: "sup_lunchbox", name: "Vault-Tec Lunchbox ×1", desc: "Cộng thẳng +1 Hộp Lunchbox 5 lá lật tay.", icon: "assets/icons/icon_lunchbox.png", cost: 55, period: "weekly", maxQty: 2, grant: { lunchboxes: 1 } },
        { id: "sup_pieces", name: "Gói Mảnh Tái Cấu Trúc (+15 Mảnh)", desc: "Cộng thẳng +15 Mảnh đổi Trading Post.", icon: "assets/icons/icon_piece.png", cost: 40, period: "weekly", maxQty: 4, grant: { cores: 15 } },
        { id: "sup_dummy", name: "Gói Dummy Core (+5 Core)", desc: "Cộng thẳng +5 Dummy Core nâng x1–x5 GFL1.", icon: "assets/icons/gfl1_dummy_core.png", cost: 35, period: "weekly", maxQty: 4, grant: { dummyCores: 5 } },
        { id: "sup_prod", name: "Tiếp Tế Xưởng Doll (+1500 ×4)", desc: "Cộng +1500 MP / AM / RA / PA vào Xưởng Chế Tạo.", icon: "assets/icons/gfl1_contract.png", cost: 30, period: "weekly", maxQty: 5, grant: { prodRes: 1500 } },
        { id: "sup_oath_ring", name: "Nhẫn Thệ Ước (Oath Ring) ×1", desc: "Trao nhẫn kết Thệ Ước cho nhân vật đạt MAX cấp.", icon: "assets/icons/arcade/tab_oath_hall.webp", cost: 280, period: "monthly", maxQty: 1, grant: { covenantRings: 1 } },
    ];

    const LOGISTICS_ELMO_UPGRADES = [
        {
            id: "pin_cap",
            icon: "⚡",
            name: "Lò Fusion Core Mở Rộng",
            desc: "Tăng trần & Pin khởi đầu mỗi chuyến Viễn Chinh mới.",
            levels: ["100% Pin", "115% Pin", "130% Pin", "145% Pin"],
        },
        {
            id: "start_caps",
            icon: "🟡",
            name: "Quỹ Tác Chiến Đầu Chuyến",
            desc: "Cấp thêm Run Caps ngân sách ngay khi rời Đồi Vault 111.",
            levels: ["50 Caps", "75 Caps", "100 Caps", "130 Caps"],
        },
        {
            id: "start_kit",
            icon: "🎒",
            name: "Kho Dã Chiến Sẵn Sàng",
            desc: "Bổ sung vật phẩm dã chiến miễn phí vào túi CAMP đầu chuyến.",
            levels: ["Cơ bản", "+1 Stimpak", "+1 Stimpak, +1 Plasma", "+2 Stimpak, +1 Plasma, +1 Psycho"],
        },
        {
            id: "rad_armor",
            icon: "☢️",
            name: "Giáp Chắn Phóng Xạ & Radar",
            desc: "Giảm rút HP mỗi bước trong Radstorm & tăng thưởng Caps khi hạ Tốp Truy Sát.",
            levels: ["Rad 8% · Truy sát +0%", "Rad 6% · Truy sát +15%", "Rad 4% · Truy sát +30%", "Rad 2% · Truy sát +45%"],
        },
        {
            id: "shop_disc",
            icon: "🏷️",
            name: "Thẻ Đối Tác Commonwealth",
            desc: "Giảm giá mặc định tại toàn bộ 4 Trạm Tiếp Tế & Carla lưu động.",
            levels: ["0% giảm giá", "-5% mọi Shop", "-10% mọi Shop", "-15% mọi Shop"],
        },
        {
            id: "scrap_yield",
            icon: "⚙️",
            name: "Lò Lọc Phế Liệu",
            desc: "Tăng hệ số quy đổi Run Caps ➔ Tech Scrap khi rút quân an toàn.",
            levels: ["Chuẩn ×1.00", "+15% quy đổi", "+30% quy đổi", "+50% quy đổi"],
        },
    ];

    const LOGISTICS_ALT_PERK_IDS = [
        { id: "implant_grx_dio", origin: "Chiếc Xe Lu Vàng (DIO)" },
        { id: "hematophage_mavis", origin: "Khế Ước Mavis" },
        { id: "hematophage_seras", origin: "Khế Ước Seras" },
        { id: "hematophage_jeanette", origin: "Khế Ước Jeanette" },
    ];
    const LOGISTICS_ALT_ID_SET = new Set(LOGISTICS_ALT_PERK_IDS.map((x) => x.id));

    function isPlainObject(v) {
        return Boolean(v && typeof v === "object" && !Array.isArray(v));
    }

    function safeReadStorageJson(key) {
        try {
            const rawStr = localStorage.getItem(key);
            if (!rawStr) return null;
            return JSON.parse(rawStr);
        } catch (_) {
            return null;
        }
    }

    function getSpecialIcon(colKey) {
        const k = String(colKey || "S").toUpperCase();
        const data = getExpData();
        const fromData = data && isPlainObject(data.specialIcons) ? data.specialIcons[k] : "";
        return String(fromData || SPECIAL_ICON_DEFAULTS[k] || SPECIAL_ICON_DEFAULTS.S);
    }

    function getRawActionArt(key) {
        const data = getExpData();
        const fromData = data && isPlainObject(data.actionArts) ? data.actionArts[key] : "";
        return String(fromData || ACTION_ART_DEFAULTS[key] || ACTION_ART_DEFAULTS.scav_workbench);
    }

    function pickContextActionArt(kind, nodeId, runSeed) {
        const ord = isPlainObject(nodeId)
            ? Number(nodeId.order || 0)
            : Number(nodeId || (activeRun && activeRun.currentOrder) || 1);
        const seed = Math.abs(Math.floor(Number(runSeed !== undefined ? runSeed : (activeRun && activeRun.runSeed) || 1))) || 0;
        const k = String(kind || "scavenge").toLowerCase();
        if (k === "scavenge" || k === "scav") {
            if (TECH_SCAV_NODES.has(ord)) return getRawActionArt("scav_tech");
            if (MILITARY_SCAV_NODES.has(ord)) return getRawActionArt("scav_military");
            return getRawActionArt("scav_workbench");
        }
        if (k === "rest" || k === "rest_camp" || k === "rest_safe") {
            if (SETTLEMENT_OR_SHOP_NODES.has(ord)) return getRawActionArt("rest_settlement");
            if (INDOOR_REST_NODES.has(ord)) return getRawActionArt("rest_indoor");
            return getRawActionArt("rest_campfire");
        }
        if (k === "rumor" || k === "rumor_contract") {
            const pool = ["rumor_map", "rumor_board"];
            return getRawActionArt(pool[Math.abs(ord + seed) % pool.length]);
        }
        return getRawActionArt(k);
    }

    function getActionArt(key, nodeId, runSeed) {
        if (key === "scavenge" || key === "rest_camp" || key === "rest_safe" || key === "rumor_contract" || key === "rest" || key === "rumor") {
            return pickContextActionArt(key, nodeId, runSeed);
        }
        return getRawActionArt(key);
    }

    function isInhabitedNode(orderOrNode) {
        const ord = isPlainObject(orderOrNode) ? Number(orderOrNode.order || 0) : Number(orderOrNode || 0);
        return SETTLEMENT_OR_SHOP_NODES.has(ord);
    }

    function sanitizeExpMeta(raw) {
        const src = isPlainObject(raw) ? raw : {};
        const rawComps = Array.isArray(src.unlockedCompanions)
            ? Array.from(new Set(src.unlockedCompanions.map((x) => String(x || "").trim()).filter(Boolean)))
            : [];
        if (!rawComps.includes("auto_mr_handy")) rawComps.unshift("auto_mr_handy");

        const compLevels = {};
        if (isPlainObject(src.companionLevels)) {
            Object.keys(src.companionLevels).forEach((cid) => {
                const lv = Math.max(1, Math.min(3, Math.floor(Number(src.companionLevels[cid] || 1)) || 1));
                compLevels[String(cid)] = lv;
            });
        }
        rawComps.forEach((cid) => {
            if (!compLevels[cid]) compLevels[cid] = 1;
        });

        const salvagedFlags = {};
        if (isPlainObject(src.salvagedFlags)) {
            Object.keys(src.salvagedFlags).forEach((k) => {
                if (src.salvagedFlags[k]) salvagedFlags[String(k)] = true;
            });
        }

        const upgKeys = ["pin_cap", "start_caps", "start_kit", "rad_armor", "shop_disc", "scrap_yield"];
        const elmoUpgrades = {};
        const rawUpg = isPlainObject(src.elmoUpgrades) ? src.elmoUpgrades : {};
        upgKeys.forEach((k) => {
            elmoUpgrades[k] = Math.max(0, Math.min(3, Math.floor(Number(rawUpg[k] || 0)) || 0));
        });

        const rawSt = isPlainObject(src.stats) ? src.stats : {};
        const rawKbt = isPlainObject(rawSt.killsByType) ? rawSt.killsByType : {};
        const cleanStats = {
            killsByType: {
                super_mutant: Math.max(0, Math.floor(Number(rawKbt.super_mutant || 0)) || 0),
                robot: Math.max(0, Math.floor(Number(rawKbt.robot || 0)) || 0),
                insect: Math.max(0, Math.floor(Number(rawKbt.insect || 0)) || 0),
                animal: Math.max(0, Math.floor(Number(rawKbt.animal || 0)) || 0),
                abomination: Math.max(0, Math.floor(Number(rawKbt.abomination || 0)) || 0),
            },
            totalKills: Math.max(0, Math.floor(Number(rawSt.totalKills || 0)) || 0),
            mysteriousStrangerProcs: Math.max(0, Math.floor(Number(rawSt.mysteriousStrangerProcs || 0)) || 0),
            critStreakProcs: Math.max(0, Math.floor(Number(rawSt.critStreakProcs || 0)) || 0),
            glitchReboots: Math.max(0, Math.floor(Number(rawSt.glitchReboots || 0)) || 0),
            energyDmg: Math.max(0, Math.floor(Number(rawSt.energyDmg || 0)) || 0),
            meleeDmg: Math.max(0, Math.floor(Number(rawSt.meleeDmg || 0)) || 0),
            closeKills: Math.max(0, Math.floor(Number(rawSt.closeKills || 0)) || 0),
            x111OrRadClears: Math.max(0, Math.floor(Number(rawSt.x111OrRadClears || 0)) || 0),
            jetUsed: Math.max(0, Math.floor(Number(rawSt.jetUsed || 0)) || 0),
            chemsUsed: Math.max(0, Math.floor(Number(rawSt.chemsUsed || 0)) || 0),
            vampireKills: Math.max(0, Math.floor(Number(rawSt.vampireKills || 0)) || 0),
            healItemsUsed: Math.max(0, Math.floor(Number(rawSt.healItemsUsed || 0)) || 0),
            powerArmorKills: Math.max(0, Math.floor(Number(rawSt.powerArmorKills || 0)) || 0),
            outpostsCleared: Math.max(0, Math.floor(Number(rawSt.outpostsCleared || 0)) || 0),
            outpostsBrokenTactical: Math.max(0, Math.floor(Number(rawSt.outpostsBrokenTactical || 0)) || 0),
            campaignsCleared: Array.isArray(rawSt.campaignsCleared) ? rawSt.campaignsCleared.map(String).filter(Boolean) : [],
            seenEncounters: Array.isArray(rawSt.seenEncounters) ? rawSt.seenEncounters.map(String).filter(Boolean) : [],
        };

        const rawLp = isPlainObject(src.logisticsPurchases) ? src.logisticsPurchases : {};
        const cleanLp = {
            weekly: isPlainObject(rawLp.weekly) ? Object.assign({}, rawLp.weekly) : {},
            monthly: isPlainObject(rawLp.monthly) ? Object.assign({}, rawLp.monthly) : {},
        };

        const cleanCleared = {};
        if (isPlainObject(src.clearedNodesEver)) {
            Object.keys(src.clearedNodesEver).forEach((k) => {
                const n = Math.max(0, Math.floor(Number(src.clearedNodesEver[k] || 0)) || 0);
                if (n > 0) cleanCleared[String(k)] = n;
            });
        }

        const cleanCooldowns = {};
        if (isPlainObject(src.squadCooldowns)) {
            Object.keys(src.squadCooldowns).forEach((k) => {
                const rec = src.squadCooldowns[k];
                if (isPlainObject(rec)) {
                    const untilVal = Math.floor(Number(rec.until || 0)) || 0;
                    if (untilVal > 0) {
                        cleanCooldowns[String(k)] = {
                            until: untilVal,
                            reason: String(rec.reason || "Bảo trì dã chiến").slice(0, 80),
                        };
                    }
                }
            });
        }

        const rawSpBonus = isPlainObject(src.specialBonus) ? src.specialBonus : {};
        const cleanSpBonus = {};
        ["S", "P", "E", "C", "I", "A", "L"].forEach((k) => {
            cleanSpBonus[k] = Math.floor(Number(rawSpBonus[k] || 0)) || 0;
        });

        const dailyMax = Math.max(1, Math.floor(Number(src.dailyMax || 3)) || 3);
        const dailyRunsUsed = Math.max(0, Math.min(dailyMax, Math.floor(Number(src.dailyRunsUsed || 0)) || 0));

        return {
            v: Math.max(61, Number(src.v || 61) || 61),
            techScrap: Math.max(0, Math.floor(Number(src.techScrap || 0)) || 0),
            unlockedCompanions: rawComps,
            companionLevels: compLevels,
            salvagedFlags,
            salvagedChassis: isPlainObject(src.salvagedChassis) ? Object.assign({}, src.salvagedChassis) : {},
            elmoUpgrades,
            seenAltPerks: Array.isArray(src.seenAltPerks) ? Array.from(new Set(src.seenAltPerks.map(String).filter(Boolean))) : [],
            unlockedAltPerks: Array.isArray(src.unlockedAltPerks) ? Array.from(new Set(src.unlockedAltPerks.map(String).filter(Boolean))) : [],
            awakenedChallenges: Array.isArray(src.awakenedChallenges) ? Array.from(new Set(src.awakenedChallenges.map(String).filter(Boolean))) : [],
            unlockedV2Challenges: Array.isArray(src.unlockedV2Challenges) ? Array.from(new Set(src.unlockedV2Challenges.map(String).filter(Boolean))) : [],
            stats: cleanStats,
            logisticsPurchases: cleanLp,
            clearedNodesEver: cleanCleared,
            squadCooldowns: cleanCooldowns,
            questFlags: isPlainObject(src.questFlags) ? Object.assign({}, src.questFlags) : {},
            visitedHubZones: isPlainObject(src.visitedHubZones) ? Object.assign({}, src.visitedHubZones) : {},
            specialBonus: cleanSpBonus,
            dailyRunsUsed,
            dailyMax,
            lastRunDate: typeof src.lastRunDate === "string" ? src.lastRunDate : "",
            weekKey: typeof src.weekKey === "string" ? src.weekKey : "",
            monthKey: typeof src.monthKey === "string" ? src.monthKey : "",
        };
    }

    function loadExpMeta() {
        let rawMeta = null;
        try {
            const br = getBridge();
            if (br && typeof br.getExpMeta === "function") {
                rawMeta = br.getExpMeta();
            }
        } catch (_) {
            rawMeta = null;
        }
        if (!isPlainObject(rawMeta)) {
            const legacyRaw = safeReadStorageJson(LEGACY_EXP_META_KEY);
            if (isPlainObject(legacyRaw)) rawMeta = legacyRaw;
        }
        return sanitizeExpMeta(rawMeta);
    }

    function sanitizeRunState(raw) {
        if (!isPlainObject(raw)) return null;
        const r = raw;
        if (!isPlainObject(r.discoveredNodes)) {
            const discMap = {};
            if (Array.isArray(r.discoveredNodes)) {
                r.discoveredNodes.forEach((n) => {
                    const ord = Number(n || 0);
                    if (ord > 0) discMap[ord] = true;
                });
            }
            r.discoveredNodes = discMap;
        }
        if (!Array.isArray(r.bossSuspects)) r.bossSuspects = [];
        else r.bossSuspects = r.bossSuspects.map((x) => Number(x || 0)).filter((x) => x > 0);
        if (!isPlainObject(r.flags)) {
            r.flags = isPlainObject(r.questFlags) ? Object.assign({}, r.questFlags) : {};
        }
        r.questFlags = r.flags;
        if (!isPlainObject(r.hubCleared)) {
            r.hubCleared = isPlainObject(r.visitedHubZones) ? Object.assign({}, r.visitedHubZones) : {};
        }
        r.visitedHubZones = r.hubCleared;
        const spDefaults = { S: 0, P: 0, E: 0, C: 0, I: 0, A: 0, L: 0 };
        const rawSp = isPlainObject(r.specialBonuses)
            ? r.specialBonuses
            : (isPlainObject(r.specialBonus) ? r.specialBonus : {});
        r.specialBonuses = Object.assign({}, spDefaults);
        Object.keys(spDefaults).forEach((k) => {
            r.specialBonuses[k] = Math.floor(Number(rawSp[k] || 0)) || 0;
        });
        r.specialBonus = r.specialBonuses;
        if (!isPlainObject(r.clearedInRun)) r.clearedInRun = {};
        if (!Array.isArray(r.clearedNonBaseOrderList)) r.clearedNonBaseOrderList = [];
        if (!isPlainObject(r.locEventDone)) r.locEventDone = {};
        if (!isPlainObject(r.nodeCardsByOrder)) r.nodeCardsByOrder = {};
        if (!isPlainObject(r.nodeDynamicEvent2)) r.nodeDynamicEvent2 = {};
        if (!Array.isArray(r.usedDynamicEvent2Ids)) r.usedDynamicEvent2Ids = [];
        if (!isPlainObject(r.nodeRumorDone)) r.nodeRumorDone = {};
        if (!isPlainObject(r.shopStockByOrder)) r.shopStockByOrder = {};
        if (!isPlainObject(r.questMarkedNodes)) r.questMarkedNodes = {};
        if (!isPlainObject(r.runBuffs)) r.runBuffs = {};
        if (!Array.isArray(r.timedBuffs)) r.timedBuffs = [];
        if (!isPlainObject(r.caravanPresence)) r.caravanPresence = {};
        if (!isPlainObject(r.visitedEdges)) r.visitedEdges = {};
        if (!Array.isArray(r.routeHistory)) r.routeHistory = [Number(r.currentOrder || r.startOrder || 1) || 1];
        if (!Array.isArray(r.usedEncounterIds)) r.usedEncounterIds = [];
        if (!isPlainObject(r.hackedSalvageState)) r.hackedSalvageState = {};
        if (!Array.isArray(r.earnedSalvageFlags)) r.earnedSalvageFlags = [];
        if (!Array.isArray(r.seenAltPerksInRun)) r.seenAltPerksInRun = [];
        if (!Array.isArray(r.runAwakenedPerks)) r.runAwakenedPerks = [];
        if (!isPlainObject(r.nodeAllies)) r.nodeAllies = {};
        if (!isPlainObject(r.collectibles)) r.collectibles = { techDocs: 0, bloodSamples: 0 };
        if (!Array.isArray(r.guestAssists)) r.guestAssists = [];
        if (!isPlainObject(r.teamBuffs)) r.teamBuffs = { psycho: 0, jet: 0, med_x: 0 };
        if (!Array.isArray(r.party)) r.party = [];
        if (!Array.isArray(r.equippedPerks)) r.equippedPerks = [];
        if (!Array.isArray(r.activePerks)) r.activePerks = [];
        if (!Array.isArray(r.runPerks)) r.runPerks = [];
        if (!isPlainObject(r.perkRanks)) r.perkRanks = {};
        if (!isPlainObject(r.bag)) {
            r.bag = {
                stimpak: 2, quantum: 1, plasma_grenade: 1, psycho: 1,
                jet: 0, med_x: 0, neural_defib: 1, alien_cell: 0, ar_flare: 0, x111_chem: 0, mini_nuke: 0,
            };
        }
        if (!Array.isArray(r.logs)) r.logs = [];
        if (!isPlainObject(r.decoyClearedNodes)) r.decoyClearedNodes = {};
        if (!Number.isFinite(Number(r.runSeed)) || Number(r.runSeed) <= 0) r.runSeed = 1;
        if (!isPlainObject(r.pendingTravel)) r.pendingTravel = null;
        else {
            const pt = r.pendingTravel;
            const fromId = Number(pt.fromId || pt.fromOrder || r.currentOrder || 1);
            const toId = Number(pt.toId || pt.toOrder || 0);
            const targetNodeId = Number(pt.targetNodeId || pt.destOrder || toId || 0);
            const remPath = Array.isArray(pt.remainingPath)
                ? pt.remainingPath.map((x) => Number(x || 0)).filter((x) => x > 0)
                : (toId > 0 ? [fromId, toId] : []);
            r.pendingTravel = targetNodeId > 0 && remPath.length >= 2
                ? {
                    fromId,
                    toId: toId || remPath[1],
                    remainingPath: remPath,
                    targetNodeId,
                    encounterTitle: String(pt.encounterTitle || "Sự kiện đường đi"),
                    resolvedRoadSegKey: String(pt.resolvedRoadSegKey || `${Math.min(fromId, toId || remPath[1])}-${Math.max(fromId, toId || remPath[1])}`),
                }
                : null;
        }
        if (!Array.isArray(r.perkStash)) {
            r.perkStash = [];
        } else {
            const cleanStash = [];
            const seenSt = new Set();
            r.perkStash.forEach((entry) => {
                const sl = typeof entry === "string" ? entry : (entry && entry.slug ? String(entry.slug) : "");
                const rk = typeof entry === "string" ? 1 : Math.max(1, Math.min(3, Math.floor(Number((entry && entry.rank) || 1)) || 1));
                if (sl && !seenSt.has(sl)) {
                    seenSt.add(sl);
                    cleanStash.push({ slug: sl, rank: rk });
                }
            });
            r.perkStash = cleanStash;
        }
        if (r.campTab !== "stash" && r.campTab !== "bag") r.campTab = "stash";
        if (typeof r.campSelectedPerk !== "string") r.campSelectedPerk = "";
        if (typeof r.campOpenSynCol !== "string") r.campOpenSynCol = "";
        return r;
    }

    function loadActiveRun() {
        if (activeRun) return sanitizeRunState(activeRun);
        const legacyRun = safeReadStorageJson(LEGACY_EXP_RUN_KEY);
        if (isPlainObject(legacyRun) && Array.isArray(legacyRun.party) && legacyRun.party.length) {
            return sanitizeRunState(legacyRun);
        }
        return null;
    }

    function getSafeExpMeta() {
        return loadExpMeta();
    }

    function getElmoUpgradeLv(key) {
        const meta = getSafeExpMeta();
        const u = (meta && meta.elmoUpgrades) || {};
        return Math.max(0, Math.min(3, Math.floor(Number(u[key] || 0))));
    }

    function getCompanionLevel(compId, metaObj) {
        const meta = metaObj || getSafeExpMeta();
        const lvMap = (meta && meta.companionLevels) || {};
        return Math.max(1, Math.min(3, Math.floor(Number(lvMap[compId] || 1))));
    }

    function getCompanionStatMult(lv) {
        return 1 + (Math.max(1, Math.min(3, Number(lv || 1))) - 1) * 0.25;
    }

    function findLogisticsCompSpec(compId) {
        for (const t of LOGISTICS_COMP_TIERS) {
            const found = t.items.find((it) => it.id === compId);
            if (found) return Object.assign({ tierKey: t.tierKey, tierTitle: t.title }, found);
        }
        return null;
    }

    function recordMetaProgress(opts) {
        const br = getBridge();
        if (br && typeof br.recordExpProgressFlags === "function") {
            br.recordExpProgressFlags(opts || {});
        }
    }

    function recordExpStats(patch) {
        const br = getBridge();
        if (br && typeof br.recordExpStats === "function") {
            br.recordExpStats(patch || {});
        }
    }

    function classifyEnemyType(enemyId) {
        const id = String(enemyId || "").toLowerCase();
        if (/super_mutant|behemoth/.test(id)) return "super_mutant";
        if (/bot|synth|gutsy|sentry|assaultron|ahab|protectron|robobrain|eyebot|securitron/.test(id)) return "robot";
        if (/roach|fly|bloodbug|stingwing|scorpion/.test(id)) return "insect";
        if (/molerat|mongrel|yaoguai|dog|hound/.test(id)) return "animal";
        if (/deathclaw|mirelurk|glowing/.test(id)) return "abomination";
        return "human";
    }

    function isChallengePerkUnlocked(pk, metaObj) {
        if (!pk || !pk.isChallengePerk) return false;
        const achIds = Array.isArray(pk.challengeAchIds) ? pk.challengeAchIds : [];
        if (window.__elmoAch && typeof window.__elmoAch.isUnlocked === "function") {
            if (achIds.some((aid) => window.__elmoAch.isUnlocked(aid))) return true;
        }
        const meta = metaObj || getSafeExpMeta();
        const st = (meta && meta.stats) || {};
        const kbt = st.killsByType || {};
        switch (pk.slug) {
            case "mutant_massacrer": return (kbt.super_mutant || 0) >= 20;
            case "machine_head": return (kbt.robot || 0) >= 20;
            case "bug_stomper": return (kbt.insect || 0) >= 20;
            case "animal_control": return (kbt.animal || 0) >= 20;
            case "abominable": return (kbt.abomination || 0) >= 15;
            case "lord_death": return (st.totalKills || 0) >= 50;
            case "tough_guy": return (st.glitchReboots || 0) >= 5;
            case "friendly_help": return (st.mysteriousStrangerProcs || 0) >= 5 || (st.critStreakProcs || 0) >= 15;
            case "set_lasers_for_fun": return (st.energyDmg || 0) >= 60000;
            case "melee_hacker": return (st.meleeDmg || 0) >= 50000;
            case "beautiful_beatdown": return (st.closeKills || 0) >= 25;
            case "power_armor_training": return (st.powerArmorKills || 0) >= 10 || (st.outpostsCleared || 0) >= 1;
            case "meat_of_champions": return Array.isArray(st.campaignsCleared) && st.campaignsCleared.length >= 3;
            case "free_radical": return (st.x111OrRadClears || 0) >= 5;
            case "fast_times": return (st.jetUsed || 0) >= 8;
            case "day_tripper": return (st.chemsUsed || 0) >= 12;
            case "dine_and_dash": return (st.vampireKills || 0) >= 15;
            case "camel_of_the_mojave": return (st.healItemsUsed || 0) >= 15;
            default: return false;
        }
    }

    function isChallengeV2Active(slug, metaObj) {
        if (!slug) return false;
        if (activeRun && Array.isArray(activeRun.runAwakenedPerks) && activeRun.runAwakenedPerks.includes(slug)) {
            return true;
        }
        const meta = metaObj || getSafeExpMeta();
        return Array.isArray(meta.unlockedV2Challenges) && meta.unlockedV2Challenges.includes(slug);
    }

    function getPerkVisualMeta(pk, metaObj) {
        if (!pk) return { name: "", icon: "", iconHd: "", desc: "", isV2: false };
        if (pk.hasAwakenV2 && isChallengeV2Active(pk.slug, metaObj)) {
            const v2Thumb = pk.v2Icon || pk.icon || "assets/patrol/perks/gun_nut.webp";
            return {
                name: pk.v2Name || pk.name,
                icon: v2Thumb,
                iconHd: pk.v2IconHd || pk.icon_hd || v2Thumb,
                desc: pk.v2CombatDesc || pk.combat_desc || "",
                isV2: true,
            };
        }
        const baseThumb = pk.icon || "assets/patrol/perks/gun_nut.webp";
        return {
            name: pk.name || pk.label || pk.slug,
            icon: baseThumb,
            iconHd: pk.icon_hd || baseThumb,
            desc: pk.combat_desc || pk.descVi || "",
            isV2: false,
        };
    }

    function hasSoppoInSquad() {
        return Boolean(activeRun && Array.isArray(activeRun.party) && activeRun.party.some((u) => u && u.dollId === "doll_soppo"));
    }

    function getNextUnownedDinergateBp() {
        const meta = getSafeExpMeta();
        const fl = meta.salvagedFlags || {};
        return DINERGATE_BLUEPRINTS.find((bp) => !fl[bp.flag]) || null;
    }

    function trackGuestAssistProgress(ga) {
        if (!activeRun || !ga) return;
        const aid = String(ga.ally_id || "").trim();
        if (!aid) return;
        if (GUEST_ALLY_TO_UNIQUE_FLAG[aid]) {
            const uf = GUEST_ALLY_TO_UNIQUE_FLAG[aid];
            if (!Array.isArray(activeRun.earnedSalvageFlags)) activeRun.earnedSalvageFlags = [];
            if (!activeRun.earnedSalvageFlags.includes(uf)) activeRun.earnedSalvageFlags.push(uf);
            recordMetaProgress({ salvagedFlags: [uf] });
            addRunLog(`🔓 Ghi nhận điều kiện Đồng Hành Độc Bản [${LOGISTICS_FLAG_LABELS[uf] || uf}] cho Xưởng Hậu Cần!`);
        }
        if (HACK_ALLY_TO_SALVAGE_FLAG[aid]) {
            const sf = HACK_ALLY_TO_SALVAGE_FLAG[aid];
            if (!activeRun.hackedSalvageState) activeRun.hackedSalvageState = {};
            activeRun.hackedSalvageState[sf] = "alive";
            ga.salvageFlag = sf;
            addRunLog(`🤖 Hack nóng thành công: giữ robot sống tới lúc 🚁 Rút về Elmo sẽ mở cờ [${LOGISTICS_FLAG_LABELS[sf] || sf}]!`);
        }
    }

    // Cut-In & Victory MVP states
    let cutInResolver = null;
    let cutInTimer = null;
    let mvpActive = false;
    let mvpTimer = null;
    let mvpOnFinish = null;
    let mvpSpeakerInfo = null;
    let lastDmgVoiceMs = 0;

    function loadPrepPrefs() {
        try {
            const raw = safeReadStorageJson(PREP_STORAGE_KEY);
            if (isPlainObject(raw)) {
                if (Array.isArray(raw.perks)) {
                    selectedPerkSlugs = raw.perks.map((x) => String(x || "").trim()).filter(Boolean).slice(0, 3);
                } else {
                    selectedPerkSlugs = [];
                }
                if (typeof raw.companion === "string" && raw.companion.trim()) {
                    selectedCompanionId = raw.companion.trim();
                } else {
                    selectedCompanionId = "auto_mr_handy";
                }
            }
        } catch (_) {
            selectedPerkSlugs = [];
            selectedCompanionId = "auto_mr_handy";
        }
        // Dọn/xác nhận an toàn key legacy nếu tồn tại để tránh corrupt JSON về sau
        try {
            const legMetaRaw = localStorage.getItem(LEGACY_EXP_META_KEY);
            if (legMetaRaw) {
                try { sanitizeExpMeta(JSON.parse(legMetaRaw)); } catch (_) {}
            }
            const legRunRaw = localStorage.getItem(LEGACY_EXP_RUN_KEY);
            if (legRunRaw) {
                try { sanitizeRunState(JSON.parse(legRunRaw)); } catch (_) {}
            }
        } catch (_) {}
    }

    function savePrepPrefs() {
        try {
            localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify({
                perks: selectedPerkSlugs.slice(0, 3),
                companion: selectedCompanionId,
            }));
        } catch (_) {}
    }
    loadPrepPrefs();

    function getBridge() { return window.__elmoPatrolBridge || null; }

    function getExpData() {
        if (window.__ELMO_EXPEDITION_DATA) expDataCache = window.__ELMO_EXPEDITION_DATA;
        return expDataCache;
    }

    function ensureDataLoaded() {
        if (getExpData()) return Promise.resolve(getExpData());
        if (typeof window.__elmoEnsureExpeditionDataLoaded === "function") {
            return window.__elmoEnsureExpeditionDataLoaded().then(() => getExpData());
        }
        return Promise.resolve(null);
    }

    function normalizePerkSlug(key) {
        return String(key || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    }

    function getNodeByOrder(order) {
        const d = getExpData();
        if (!d || !Array.isArray(d.nodes)) return null;
        return d.nodes.find((n) => Number(n.order) === Number(order)) || null;
    }

    function playUi(kind) {
        const br = getBridge();
        if (br && typeof br.playUiSfx === "function") {
            try { br.playUiSfx(kind); } catch (_) {}
        }
    }

    function playGunSfx(wclass) {
        const br = getBridge();
        if (!br || typeof br.playSfxFile !== "function") return;
        const map = {
            HG: "assets/sfx/vn/gunshot_rifle.mp3",
            SMG: "assets/sfx/vn/gunshot_burst.mp3",
            AR: "assets/sfx/vn/gunshot_rifle.mp3",
            RF: "assets/sfx/vn/gunshot_sniper.mp3",
            MG: "assets/sfx/vn/gunshot_burst.mp3",
            SG: "assets/sfx/vn/gunshot_shotgun.mp3",
            BOOM: "assets/sfx/vn/shock_boom.mp3",
        };
        const f = map[String(wclass || "AR").toUpperCase()] || "assets/sfx/vn/gunshot_rifle.mp3";
        try { br.playSfxFile(f, 0.36); } catch (_) {}
    }

    function playCombatVoice(url, opts) {
        const br = getBridge();
        if (br && typeof br.playCombatVoice === "function") {
            br.playCombatVoice(url, opts || {});
        } else if (opts && typeof opts.onEnd === "function") {
            opts.onEnd();
        }
    }

    function stopCombatVoice() {
        const br = getBridge();
        if (br && typeof br.stopCombatVoice === "function") br.stopCombatVoice();
    }

    // =========================================================================
    // BỘ PHÁT ExpeditionAudio ĐỘC LẬP 6 TRẠNG THÁI (CÔ LẬP TUYỆT ĐỐI VỚI PIP-RADIO)
    // lobby | explore | battle (random không lặp) | boss (khóa cứng) | victory | defeat
    // =========================================================================
    const EXP_OST_EN_KEY = "elmo_exp_bgm_en_v52d";
    const EXP_OST_BASE_VOL = 0.34;
    const EXP_OST_DEFAULTS = {
        lobby: { path: "assets/bgm/refitting_room.mp3", title: "GFL2 — Refitting Room" },
        explore: { path: "assets/bgm/arcade/bgm_robco.mp3", title: "Commonwealth Recon · RobCo" },
        battle: { path: "assets/bgm/ost_gfl2/gfl2_one_hit_kill.mp3", title: "GFL2 — One-Hit Kill" },
        boss: { path: "assets/bgm/ost_gfl2/gfl2_aphelion.mp3", title: "GFL2 — Aphelion" },
        victory: { path: "assets/bgm/expedition/gfl2_victory.mp3", title: "GFL2 — Battle Victory (BGM_Win)" },
        defeat: { path: "assets/bgm/calm/whisper.mp3", title: "Elmo Aftermath — Whisper" },
    };
    const EXP_BOSS_OST_FIXED = {
        campaign: { path: "assets/bgm/ost_gfl2/gfl2_aphelion.mp3", title: "GFL2 — Aphelion" },
        story_arc: { path: "assets/bgm/ost_gfl1/gfl1_made_in_heaven.mp3", title: "GFL1 — Made in Heaven" },
    };

    const expBgmAudio = new Audio();
    expBgmAudio.loop = true;
    expBgmAudio.preload = "none";

    let expBgmEnabled = true;
    try {
        const sv = localStorage.getItem(EXP_OST_EN_KEY);
        if (sv !== null) expBgmEnabled = sv === "1";
    } catch (_) {}

    let expBgmActive = false;
    let expBgmState = "lobby";
    let expBgmBossKind = "campaign";
    let expBgmCurrentTrack = Object.assign({}, EXP_OST_DEFAULTS.lobby);
    let expBgmLastBattlePath = "";
    let expBgmTrackPath = "";
    let expBgmTrackTitle = EXP_OST_DEFAULTS.lobby.title;
    let expBgmDuckLevel = 1.0;
    let expBgmFadeTimer = null;
    let expBgmCrossfadeSeq = 0;
    let expBgmPendingSwap = null;
    let expBgmPendingGesture = false;
    let expBgmUnlocked = false;

    function isExpeditionZoneVisible() {
        const ov = document.getElementById("expeditionOverlay");
        if (ov && ov.classList.contains("open")) return true;
        const hub = document.getElementById("hubView");
        const sq = document.getElementById("gSubSquad");
        return Boolean(hub && !hub.classList.contains("hidden") && sq && !sq.classList.contains("hidden"));
    }

    function getBattleOstPool() {
        const data = getExpData();
        const list = (data && data.bgm && Array.isArray(data.bgm.battle) && data.bgm.battle.length)
            ? data.bgm.battle.filter((t) => t && t.path)
            : [];
        return list.length ? list : [EXP_OST_DEFAULTS.battle];
    }

    function pickBattleOstNoRepeat() {
        const pool = getBattleOstPool();
        const candidates = pool.length > 1
            ? pool.filter((t) => String(t.path) !== String(expBgmLastBattlePath || ""))
            : pool;
        const picked = candidates[Math.floor(Math.random() * candidates.length)] || pool[0] || EXP_OST_DEFAULTS.battle;
        const tr = {
            path: String(picked.path),
            title: String(picked.title || EXP_OST_DEFAULTS.battle.title),
        };
        expBgmLastBattlePath = tr.path;
        return tr;
    }

    function resolveFixedBossOst(bossKind) {
        const kind = bossKind === "story_arc" ? "story_arc" : "campaign";
        const data = getExpData();
        const list = (data && data.bgm && Array.isArray(data.bgm.boss)) ? data.bgm.boss : [];
        let found = list.find((t) => t && t.bossKind === kind);
        if (!found) {
            const pat = kind === "story_arc" ? /made_in_heaven/i : /aphelion/i;
            found = list.find((t) => t && pat.test(String(t.path || "")));
        }
        if (found && found.path) {
            return { path: String(found.path), title: String(found.title || EXP_BOSS_OST_FIXED[kind].title) };
        }
        return Object.assign({}, EXP_BOSS_OST_FIXED[kind]);
    }

    function resolveExpOstTrack(mode, opts = {}) {
        const m = Object.prototype.hasOwnProperty.call(EXP_OST_DEFAULTS, mode) ? mode : "lobby";
        if (m === "battle") {
            const pool = getBattleOstPool();
            const curInPool = expBgmCurrentTrack && pool.some((t) => String(t.path) === String(expBgmCurrentTrack.path));
            if (opts.rollNew || !curInPool) {
                return pickBattleOstNoRepeat();
            }
            return Object.assign({}, expBgmCurrentTrack);
        }
        if (m === "boss") {
            return resolveFixedBossOst(opts.bossKind || expBgmBossKind);
        }
        const data = getExpData();
        const list = (data && data.bgm && Array.isArray(data.bgm[m]) && data.bgm[m].length) ? data.bgm[m] : null;
        if (list && list[0] && list[0].path) {
            return { path: String(list[0].path), title: String(list[0].title || EXP_OST_DEFAULTS[m].title) };
        }
        return Object.assign({}, EXP_OST_DEFAULTS[m]);
    }

    function computeDesiredExpOstState() {
        const ov = document.getElementById("expeditionOverlay");
        if (!ov || !ov.classList.contains("open") || !activeRun) return "lobby";
        if (mvpActive || activeRun.screen === "REWARD") return "victory";
        if (activeRun.screen === "DEFEAT") return "defeat";
        if (activeRun.screen === "EXTRACT") {
            return (activeRun.extractConfirmed || (activeRun.clearedNonBaseOrderList && activeRun.clearedNonBaseOrderList.length > 0))
                ? "victory"
                : "explore";
        }
        if (activeRun.screen === "BATTLE" && activeRun.battle) {
            if (activeRun.battle.ostMode === "boss") {
                expBgmBossKind = activeRun.battle.ostBossKind || "campaign";
                return "boss";
            }
            if (activeRun.battle.ostMode === "battle") {
                if (activeRun.battle.ostTrack) expBgmCurrentTrack = Object.assign({}, activeRun.battle.ostTrack);
                return "battle";
            }
            const node = getNodeByOrder(activeRun.currentOrder);
            return (node && (node.tier >= 4 || node.hasBoss)) ? "boss" : "battle";
        }
        return "explore";
    }

    function syncExpOstUi() {
        const tr = (expBgmCurrentTrack && expBgmCurrentTrack.path)
            ? expBgmCurrentTrack
            : resolveExpOstTrack(expBgmState);
        expBgmTrackTitle = tr.title;
        document.querySelectorAll("[data-exp-ost-title]").forEach((el) => {
            el.textContent = expBgmEnabled ? tr.title : `${tr.title} (Đang tắt)`;
        });
        document.querySelectorAll("[data-exp-ost-toggle]").forEach((btn) => {
            btn.textContent = expBgmEnabled ? "🔊" : "🔇";
            btn.classList.toggle("is-muted", !expBgmEnabled);
            btn.setAttribute("aria-pressed", expBgmEnabled ? "true" : "false");
            btn.title = expBgmEnabled
                ? `Tắt nhạc OST Viễn Chinh (${tr.title})`
                : `Bật nhạc OST Viễn Chinh (${tr.title})`;
        });
        document.querySelectorAll(".exp-ost-mini").forEach((bar) => {
            bar.classList.toggle("is-muted", !expBgmEnabled);
        });
    }

    function isUltiAnimOn() {
        return Boolean(expUltiAnimEnabled);
    }

    function toggleUltiAnim() {
        expUltiAnimEnabled = !expUltiAnimEnabled;
        try { localStorage.setItem(ULTI_ANIM_STORAGE_KEY, expUltiAnimEnabled ? "1" : "0"); } catch (_) {}
        syncCutInToggleUi();
        return expUltiAnimEnabled;
    }

    function syncCutInToggleUi() {
        const on = isUltiAnimOn();
        const topBtn = document.getElementById("expCutInToggleBtn");
        if (topBtn) {
            topBtn.classList.toggle("active", on);
            topBtn.classList.toggle("is-off", !on);
            topBtn.setAttribute("aria-pressed", on ? "true" : "false");
            topBtn.innerHTML = on
                ? `🎬<span class="exp-btn-txt"> Ulti: BẬT</span>`
                : `🎬<span class="exp-btn-txt"> Ulti: TẮT</span>`;
            topBtn.title = on
                ? "Hoạt ảnh Ultimate Viễn Chinh đang BẬT (độc lập với Gacha) — bấm để chuyển sang chớp tên gọn ~0.45s"
                : "Hoạt ảnh Ultimate đang TẮT (chỉ hiện dải chớp gọn + giữ giọng MP3) — bấm để bật lại";
        }
        const combatBtn = document.getElementById("expUltiAnimBtn");
        if (combatBtn) {
            combatBtn.classList.toggle("active", on);
            combatBtn.classList.toggle("is-off", !on);
            combatBtn.setAttribute("aria-pressed", on ? "true" : "false");
            combatBtn.textContent = on ? "🎬 Ulti: BẬT" : "🎬 Ulti: TẮT";
        }
    }

    function fadeExpBgmTo(targetVol, durationMs = 250, onDone = null) {
        if (expBgmFadeTimer) { clearInterval(expBgmFadeTimer); expBgmFadeTimer = null; }
        const clampT = Math.max(0, Math.min(1, Number(targetVol) || 0));
        if (durationMs <= 16) {
            try { expBgmAudio.volume = clampT; } catch (_) {}
            if (typeof onDone === "function") onDone();
            return;
        }
        const startVol = Number.isFinite(expBgmAudio.volume) ? expBgmAudio.volume : clampT;
        const steps = 10;
        const stepMs = Math.max(16, Math.round(durationMs / steps));
        let cur = 0;
        expBgmFadeTimer = setInterval(() => {
            cur += 1;
            const t = Math.min(1, cur / steps);
            try { expBgmAudio.volume = Math.max(0, Math.min(1, startVol + (clampT - startVol) * t)); } catch (_) {}
            if (cur >= steps) {
                clearInterval(expBgmFadeTimer);
                expBgmFadeTimer = null;
                if (typeof onDone === "function") onDone();
            }
        }, stepMs);
    }

    function safePlayExpBgm() {
        if (!expBgmActive || !expBgmEnabled || document.hidden) return;
        try {
            const p = expBgmAudio.play();
            if (p && typeof p.then === "function") {
                p.then(() => { expBgmPendingGesture = false; }).catch(() => { expBgmPendingGesture = true; });
            } else {
                expBgmPendingGesture = false;
            }
        } catch (_) {
            expBgmPendingGesture = true;
        }
    }

    function crossfadeExpBgmTo(tr, totalMs = 250) {
        const mySeq = ++expBgmCrossfadeSeq;
        const halfMs = Math.max(80, Math.round(totalMs / 2));
        const swapAndFadeIn = () => {
            expBgmPendingSwap = null;
            if (mySeq !== expBgmCrossfadeSeq || !expBgmActive || !expBgmEnabled) return;
            expBgmTrackPath = tr.path;
            expBgmTrackTitle = tr.title;
            expBgmAudio.src = tr.path;
            expBgmAudio.currentTime = 0;
            try { expBgmAudio.volume = 0.001; } catch (_) {}
            safePlayExpBgm();
            fadeExpBgmTo(EXP_OST_BASE_VOL * expBgmDuckLevel, halfMs);
            syncExpOstUi();
        };
        if (!expBgmAudio.paused && expBgmTrackPath && expBgmTrackPath !== tr.path) {
            expBgmPendingSwap = swapAndFadeIn;
            fadeExpBgmTo(0, halfMs, swapAndFadeIn);
        } else {
            expBgmPendingSwap = null;
            swapAndFadeIn();
        }
    }

    function deactivateExpeditionAudio(resumeGlobal = true) {
        expBgmActive = false;
        expBgmPendingSwap = null;
        expBgmPendingGesture = false;
        expBgmCrossfadeSeq += 1;
        expBgmDuckLevel = 1.0;
        if (expBgmFadeTimer) { clearInterval(expBgmFadeTimer); expBgmFadeTimer = null; }
        expBgmTrackPath = "";
        try {
            expBgmAudio.pause();
            expBgmAudio.removeAttribute("src");
            expBgmAudio.load();
        } catch (_) {}
        document.body.classList.remove("hub-expedition-active");
        if (resumeGlobal && window.__elmoGlobalBgmBridge && typeof window.__elmoGlobalBgmBridge.resumeFromExpedition === "function") {
            window.__elmoGlobalBgmBridge.resumeFromExpedition();
        }
    }

    function syncExpeditionAudioPlayback(useFade = true) {
        if (!isExpeditionZoneVisible()) {
            deactivateExpeditionAudio(true);
            return;
        }
        document.body.classList.add("hub-expedition-active");
        // Cô lập tuyệt đối: tạm dừng Pip-Radio toàn cục (và nhạc Arcade nếu đang chạy)
        if (typeof window.__elmoOnArcadeLeave === "function") {
            try { window.__elmoOnArcadeLeave(); } catch (_) {}
        }
        if (window.__elmoGlobalBgmBridge && typeof window.__elmoGlobalBgmBridge.suspendForExpedition === "function") {
            window.__elmoGlobalBgmBridge.suspendForExpedition();
        }
        expBgmActive = true;
        const tr = (expBgmCurrentTrack && expBgmCurrentTrack.path)
            ? expBgmCurrentTrack
            : resolveExpOstTrack(expBgmState);
        expBgmCurrentTrack = tr;
        syncExpOstUi();
        if (!expBgmEnabled) {
            expBgmPendingSwap = null;
            if (expBgmFadeTimer) { clearInterval(expBgmFadeTimer); expBgmFadeTimer = null; }
            try { expBgmAudio.pause(); } catch (_) {}
            return;
        }
        if (expBgmTrackPath !== tr.path) {
            if (useFade) {
                crossfadeExpBgmTo(tr, 250);
            } else {
                expBgmPendingSwap = null;
                expBgmCrossfadeSeq += 1;
                expBgmTrackPath = tr.path;
                expBgmTrackTitle = tr.title;
                expBgmAudio.src = tr.path;
                expBgmAudio.currentTime = 0;
                try { expBgmAudio.volume = EXP_OST_BASE_VOL * expBgmDuckLevel; } catch (_) {}
                safePlayExpBgm();
            }
            return;
        }
        const targetV = EXP_OST_BASE_VOL * expBgmDuckLevel;
        if (expBgmAudio.paused) {
            try { expBgmAudio.volume = targetV; } catch (_) {}
            safePlayExpBgm();
        } else if (Math.abs(expBgmAudio.volume - targetV) > 0.008) {
            fadeExpBgmTo(targetV, 180);
        }
    }

    function setExpeditionBgm(mode, opts = {}) {
        const next = Object.prototype.hasOwnProperty.call(EXP_OST_DEFAULTS, mode) ? mode : "lobby";
        const prevState = expBgmState;
        expBgmState = next;
        if (next === "boss") {
            expBgmBossKind = opts && opts.bossKind === "story_arc" ? "story_arc" : "campaign";
        }
        const shouldRoll = next === "battle" && Boolean((opts && opts.rollNew) || prevState !== "battle");
        const tr = resolveExpOstTrack(next, { rollNew: shouldRoll, bossKind: expBgmBossKind });
        expBgmCurrentTrack = tr;
        expBgmTrackTitle = tr.title;
        syncExpOstUi();
        if (isExpeditionZoneVisible()) {
            syncExpeditionAudioPlayback(true);
        }
        return tr;
    }

    function toggleExpeditionOstEnabled() {
        expBgmEnabled = !expBgmEnabled;
        try { localStorage.setItem(EXP_OST_EN_KEY, expBgmEnabled ? "1" : "0"); } catch (_) {}
        playUi("click");
        syncExpeditionAudioPlayback(false);
    }

    function duckExpeditionBgm(mode) {
        const nextLevel = mode === "video" ? 0.0 : ((mode === "voice" || mode === true) ? 0.22 : 1.0);
        if (expBgmDuckLevel === nextLevel) return;
        expBgmDuckLevel = nextLevel;
        if (!expBgmActive || !expBgmEnabled) return;
        if (typeof expBgmPendingSwap === "function") {
            const runSwap = expBgmPendingSwap;
            expBgmPendingSwap = null;
            runSwap();
            return;
        }
        if (expBgmAudio.paused) return;
        fadeExpBgmTo(EXP_OST_BASE_VOL * expBgmDuckLevel, mode ? 140 : 300);
    }
    window.__elmoDuckExpeditionBgm = duckExpeditionBgm;

    function unlockExpeditionAudio() {
        if (!expBgmUnlocked) {
            expBgmUnlocked = true;
            if (!expBgmActive && !expBgmTrackPath) {
                try {
                    expBgmAudio.muted = true;
                    const p = expBgmAudio.play();
                    if (p && typeof p.then === "function") {
                        p.then(() => { try { expBgmAudio.pause(); } catch (_) {} expBgmAudio.muted = false; })
                         .catch(() => { expBgmAudio.muted = false; });
                    } else {
                        try { expBgmAudio.pause(); } catch (_) {}
                        expBgmAudio.muted = false;
                    }
                } catch (_) { expBgmAudio.muted = false; }
            }
        }
        if (expBgmActive && expBgmEnabled && (expBgmPendingGesture || (expBgmTrackPath && expBgmAudio.paused))) {
            expBgmPendingGesture = false;
            syncExpeditionAudioPlayback(false);
        }
    }

    window.__elmoExpeditionAudio = {
        activate(mode, opts = {}) {
            setExpeditionBgm(mode || computeDesiredExpOstState(), opts);
        },
        deactivate(resumeGlobal = true) {
            deactivateExpeditionAudio(resumeGlobal);
        },
        syncVisibility() {
            if (isExpeditionZoneVisible()) {
                const desired = computeDesiredExpOstState();
                setExpeditionBgm(desired, desired === "boss" ? { bossKind: expBgmBossKind } : {});
            } else {
                deactivateExpeditionAudio(true);
            }
        },
        setState(mode, opts = {}) { return setExpeditionBgm(mode, opts); },
        toggleEnabled() { toggleExpeditionOstEnabled(); },
        duck(mode) { duckExpeditionBgm(mode); },
        unlock() { unlockExpeditionAudio(); },
        getState() {
            const tr = (expBgmCurrentTrack && expBgmCurrentTrack.path) ? expBgmCurrentTrack : resolveExpOstTrack(expBgmState);
            return {
                active: expBgmActive,
                enabled: expBgmEnabled,
                mode: expBgmState,
                bossKind: expBgmBossKind,
                trackPath: tr.path,
                playingPath: expBgmTrackPath || tr.path,
                trackTitle: tr.title,
                lastBattlePath: expBgmLastBattlePath,
                battlePool: getBattleOstPool().map((t) => ({ path: t.path, title: t.title })),
                paused: Boolean(expBgmAudio.paused),
                duckLevel: expBgmDuckLevel,
            };
        },
    };

    function isDorothyUnlocked() {
        const br = getBridge();
        return Boolean(br && typeof br.isDorothyUnlocked === "function" && br.isDorothyUnlocked());
    }

    function getUltCost(unit) {
        return (unit && unit.isDorothyAwakened) ? 50 : 100;
    }

    function getUnitVoiceEntry(unit) {
        const data = getExpData();
        if (!data || !unit) return null;
        if (unit.isDorothyAwakened && data.dorothyAwakened) {
            return data.dorothyAwakened;
        }
        return (data.voices && data.voices[unit.dollId]) || null;
    }

    function getUnitDisplayName(unit) {
        if (!unit) return "";
        return unit.isDorothyAwakened ? "✨ Dorothy" : unit.name;
    }

    const DEFAULT_GREEN_SPAWN_ORDERS = [1, 5, 7, 21, 27];
    let lastRandomSpawnOrder = 0;

    function cleanGuestDisplayName(rawName) {
        return String(rawName || "")
            .replace(/\s*\(\s*Chi\s*Vi(?:ện|\.{0,3})?\s*\)\s*/gi, "")
            .replace(/\s*\(\s*Khách\s*Mời\s*\)\s*/gi, "")
            .trim();
    }

    function pickRandomStartOrder(data, forcedOrder = 0) {
        const cfgPool = (data && data.mapConfig && Array.isArray(data.mapConfig.spawnOrders) && data.mapConfig.spawnOrders.length)
            ? data.mapConfig.spawnOrders
            : DEFAULT_GREEN_SPAWN_ORDERS;
        const nodes = (data && Array.isArray(data.nodes)) ? data.nodes : [];
        const valid = cfgPool
            .map((o) => Number(o))
            .filter((o) => {
                const n = nodes.find((x) => Number(x.order) === o);
                return Boolean(n && !n.isShop && !n.hasBoss && Array.isArray(n.neighbors) && n.neighbors.length > 0);
            });
        const pool = valid.length ? valid : [1];
        const fOrd = Number(forcedOrder || 0);
        if (fOrd > 0 && pool.includes(fOrd)) {
            lastRandomSpawnOrder = fOrd;
            return fOrd;
        }
        const nonRepeat = pool.length > 1 ? pool.filter((o) => o !== lastRandomSpawnOrder) : pool;
        const pickPool = nonRepeat.length ? nonRepeat : pool;
        const picked = pickPool[Math.floor(Math.random() * pickPool.length)];
        lastRandomSpawnOrder = picked;
        return picked;
    }

    function isSafeStartOrder(order) {
        if (!activeRun) return Number(order) === 1;
        return Number(order) === Number(activeRun.startOrder || 1);
    }

    function getUnitChibiSrc(unit) {
        const data = getExpData();
        if (!unit) return "";
        if (unit.isDorothyAwakened) {
            return (data && data.dorothyAwakened && data.dorothyAwakened.chibi) || "assets/chibis/nikke_dorothy_chibi.webp";
        }
        return unit.chibiUrl || unit.staticSrc || unit.portraitUrl || "";
    }

    function getUnitAnimAssets(unit) {
        const staticSrc = getUnitChibiSrc(unit);
        if (!unit) return { staticSrc: "", idle: "", move: "", attack: "", staticOnly: true };
        if (unit.isDorothyAwakened) {
            return { staticSrc, idle: "", move: "", attack: "", staticOnly: true };
        }
        const api = window.__elmoChibiAnim;
        const idle = String(unit.animIdle || (api && typeof api.getIdleByDollId === "function" ? api.getIdleByDollId(unit.dollId) : "") || "").trim();
        const move = String(unit.animMove || (api && typeof api.getMoveByDollId === "function" ? api.getMoveByDollId(unit.dollId) : "") || "").trim();
        const attack = String(unit.animAttack || (api && typeof api.getAttackByDollId === "function" ? api.getAttackByDollId(unit.dollId) : "") || "").trim();
        return { staticSrc, idle, move, attack, staticOnly: false };
    }

    function releaseSquadPreloadCache() {
        for (let i = 0; i < preloadedSquadImages.length; i++) {
            try {
                preloadedSquadImages[i].onload = null;
                preloadedSquadImages[i].onerror = null;
                preloadedSquadImages[i].src = "";
            } catch (_) {}
        }
        preloadedSquadImages = [];
    }

    function preloadSquadAnimAssets(partyUnits) {
        releaseSquadPreloadCache();
        const api = window.__elmoChibiAnim;
        if (api && typeof api.isPrefOn === "function" && !api.isPrefOn()) return;
        const urls = new Set();
        (partyUnits || []).slice(0, 4).forEach((u) => {
            if (!u || u.isDorothyAwakened) return;
            const a = getUnitAnimAssets(u);
            if (a.idle) urls.add(a.idle);
            if (a.move) urls.add(a.move);
            if (a.attack) urls.add(a.attack);
        });
        urls.forEach((url) => {
            try {
                const im = new Image();
                im.decoding = "async";
                im.src = url;
                preloadedSquadImages.push(im);
            } catch (_) {}
        });
    }

    function isMapSelectedReachable() {
        if (!activeRun || activeRun.screen !== "MAP") return false;
        if (activeRun.roadPopup) return false;
        if (activeRun.isMarching || (activeRun.travel && activeRun.travel.active)) return true;
        const curOrder = Number(activeRun.currentOrder || 0);
        const selOrder = Number(activeRun.selectedOrder || 0);
        if (!curOrder || !selOrder || selOrder === curOrder) return false;
        if (!isNodeMapSelectable(selOrder)) return false;
        return findPathBfs(curOrder, selOrder).length >= 2;
    }

    function getDesiredPartyAnimState(partyIdx) {
        if (!activeRun || !Array.isArray(activeRun.party)) return "idle";
        const u = activeRun.party[partyIdx];
        if (!u) return "idle";
        if (u.offline || u.hp <= 0) return "offline";
        if (activeRun.screen === "BATTLE" && activeRun.battle) {
            return activeRun.battle.attackingPartyIdx === partyIdx ? "attack" : "idle";
        }
        if (activeRun.screen === "MAP") {
            if (activeRun.roadPopup) return "idle";
            if (activeRun.isMarching || (activeRun.travel && activeRun.travel.active)) return "move";
            return isMapSelectedReachable() ? "move" : "idle";
        }
        return "idle";
    }

    function applyChibiStateToImg(imgEl, unit, state, opts = {}) {
        if (!imgEl || !unit) return "idle";
        const a = getUnitAnimAssets(unit);
        imgEl.dataset.dollId = unit.dollId || "";
        imgEl.dataset.staticSrc = a.staticSrc;
        imgEl.dataset.animIdle = a.idle;
        imgEl.dataset.animMove = a.move;
        imgEl.dataset.animAttack = a.attack;
        imgEl.dataset.chibiStaticOnly = a.staticOnly ? "1" : "0";
        const api = window.__elmoChibiAnim;
        if (api && typeof api.setChibiAnimState === "function") {
            return api.setChibiAnimState(imgEl, state, {
                dollId: unit.dollId,
                staticSrc: a.staticSrc,
                idleSrc: a.idle,
                moveSrc: a.move,
                attackSrc: a.attack,
                staticOnly: a.staticOnly,
                forceRestart: Boolean(opts && opts.forceRestart),
            });
        }
        imgEl.dataset.animState = state;
        if (a.staticSrc && imgEl.getAttribute("src") !== a.staticSrc) imgEl.setAttribute("src", a.staticSrc);
        return state;
    }

    function syncPartyChibiAnimStates(opts = {}) {
        if (!activeRun || !Array.isArray(activeRun.party)) return;
        const ov = document.getElementById("expeditionOverlay");
        if (!ov) return;
        const inBattle = activeRun.screen === "BATTLE" && Boolean(activeRun.battle);
        const b = activeRun.battle;
        const mapMoving = activeRun.screen === "MAP" && isMapSelectedReachable() && !opts.forceIdle;

        for (let i = 0; i < 4; i++) {
            const u = activeRun.party[i];
            if (!u) continue;
            const isDown = Boolean(u.offline || u.hp <= 0);
            const st = isDown ? "offline" : (opts.forceIdle ? "idle" : getDesiredPartyAnimState(i));
            const forceRestart = opts.forceRestartIdx === i;

            ov.querySelectorAll(`img[data-exp-party-chibi="${i}"]`).forEach((img) => {
                applyChibiStateToImg(img, u, st, { forceRestart });
            });
            ov.querySelectorAll(`.exp-pcard[data-party-idx="${i}"]`).forEach((card) => {
                card.dataset.animState = st;
                card.classList.toggle("is-acting", Boolean(inBattle && b && b.actingPartyIdx === i));
                card.classList.toggle("is-ulti-casting", Boolean(inBattle && b && b.ultiCastingIdx === i));
                card.classList.toggle("is-moving", st === "move");
                card.classList.toggle("is-down", isDown);
            });
            ov.querySelectorAll(`.exp-map-msquad-chip[data-party-idx="${i}"]`).forEach((chip) => {
                chip.dataset.animState = st;
                chip.classList.toggle("is-moving", st === "move");
                chip.classList.toggle("is-down", isDown);
            });
        }

        const mStrip = document.getElementById("expMapMobileSquadStrip");
        if (mStrip) {
            mStrip.classList.toggle("is-moving", Boolean(mapMoving));
            const lbl = document.getElementById("expMapMsquadLbl");
            if (lbl) {
                lbl.textContent = activeRun.isMarching
                    ? "🏃 ĐANG HÀNH QUÂN..."
                    : (mapMoving ? "🏃 SẴN SÀNG XUẤT KÍCH" : "ĐỘI HÌNH TRỰC CHIẾN");
            }
        }
    }

    function updatePartyCardsInPlace() {
        if (!activeRun || !Array.isArray(activeRun.party)) return;
        const grid = document.getElementById("expPartyGrid");
        if (!grid) return;
        for (let i = 0; i < activeRun.party.length; i++) {
            const u = activeRun.party[i];
            if (!u) continue;
            const card = grid.querySelector(`.exp-pcard[data-party-idx="${i}"]`);
            if (!card) continue;
            const isDown = Boolean(u.offline || u.hp <= 0);
            const hpPct = Math.max(0, Math.min(100, Math.round((u.hp / Math.max(1, u.maxHp)) * 100)));
            const shPct = Math.max(0, Math.min(100, Math.round((u.shield / Math.max(1, u.maxHp)) * 100)));
            const ultCost = getUltCost(u);
            const curRage = Math.max(0, Math.min(100, Math.round(u.rage || 0)));
            const rageFillPct = Math.max(0, Math.min(100, Math.round((curRage / ultCost) * 100)));

            const hpFill = card.querySelector("[data-pcard-hp-fill]");
            if (hpFill) hpFill.style.width = `${hpPct}%`;
            const shFill = card.querySelector("[data-pcard-sh-fill]");
            if (shFill) {
                shFill.style.width = `${Math.min(100, shPct)}%`;
                shFill.style.display = shPct > 0 ? "" : "none";
            }
            const hpVal = card.querySelector("[data-pcard-hp-val]");
            if (hpVal) hpVal.textContent = isDown ? "OFF" : `${hpPct}%`;
            const rageFill = card.querySelector("[data-pcard-rage-fill]");
            if (rageFill) rageFill.style.width = `${rageFillPct}%`;
            const rageVal = card.querySelector("[data-pcard-rage-val]");
            if (rageVal) rageVal.textContent = `${curRage}/${ultCost}`;
            const hpNum = card.querySelector("[data-pcard-hp-num]");
            if (hpNum) hpNum.textContent = `${u.hp}/${u.maxHp}`;
            const shNum = card.querySelector("[data-pcard-sh-num]");
            if (shNum) shNum.textContent = String(u.shield);
        }
    }

    function clearTravelTimers(opts = {}) {
        if (travelStepTimer) {
            clearTimeout(travelStepTimer);
            travelStepTimer = null;
        }
        if (marchDelayTimer) {
            clearTimeout(marchDelayTimer);
            marchDelayTimer = null;
        }
        if (activeRun && opts.resetState !== false) {
            activeRun.isMarching = false;
            activeRun.marchingTargetOrder = 0;
            activeRun.isResolvingAction = false;
            if (activeRun.travel) {
                activeRun.travel.active = false;
                if (!opts.keepPausedForPopup) activeRun.travel.pausedForPopup = false;
            }
        }
    }

    function clearBattleAnimTimers(opts = {}) {
        const entries = Array.from(battleAnimTimers);
        battleAnimTimers.clear();
        entries.forEach((ent) => {
            try { clearTimeout(ent.id); } catch (_) {}
            if (typeof ent.resolve === "function") {
                try { ent.resolve(false); } catch (_) {}
            }
        });
        clearTravelTimers({ resetState: true });
        if (activeRun) {
            if (activeRun.battle) {
                activeRun.battle.actingPartyIdx = -1;
                activeRun.battle.attackingPartyIdx = -1;
                activeRun.battle.ultiCastingIdx = -1;
                activeRun.battle.actingSupportKey = "";
            }
            if (opts.resetDom !== false) {
                syncPartyChibiAnimStates({ forceIdle: true });
                resetAllSupportActingVisuals();
            }
        }
    }

    function resetAllSupportActingVisuals() {
        const bay = document.getElementById("expBattleSupportBay");
        if (!bay) return;
        const api = window.__elmoChibiAnim;
        bay.querySelectorAll(".exp-sup-live-card").forEach((card) => {
            card.classList.remove("is-acting");
            const img = card.querySelector("img[data-sup-sprite]");
            if (!img) return;
            img.classList.remove("chibi-fx-attack");
            if (img.dataset.guestTdoll === "1" && api && typeof api.setChibiAnimState === "function") {
                api.setChibiAnimState(img, "idle", { dollId: img.dataset.dollId || "" });
            } else {
                img.dataset.animState = "idle";
            }
        });
    }

    function setSupportActingVisual(supKey, isActing, opts = {}) {
        const b = activeRun && activeRun.battle;
        if (b) b.actingSupportKey = isActing ? String(supKey || "") : "";
        const bay = document.getElementById("expBattleSupportBay");
        if (!bay) return;
        const api = window.__elmoChibiAnim;

        bay.querySelectorAll(".exp-sup-live-card").forEach((card) => {
            const key = card.dataset.supportKey || "";
            const match = Boolean(isActing && key === supKey);
            card.classList.toggle("is-acting", match);
            const img = card.querySelector("img[data-sup-sprite]");
            if (!img) return;
            const isGuestTdoll = Boolean(img.dataset.guestTdoll === "1" || (match && opts.isGuestTdoll));
            const dollId = String((match && opts.dollId) || img.dataset.dollId || "").trim();
            if (match) {
                try {
                    if (window.matchMedia && window.matchMedia("(max-width: 768px)").matches) {
                        card.scrollIntoView({ behavior: "auto", inline: "nearest", block: "nearest" });
                    }
                } catch (_) {}
                if (isGuestTdoll && api && typeof api.setChibiAnimState === "function") {
                    api.setChibiAnimState(img, "attack", { dollId, forceRestart: true });
                } else {
                    img.dataset.animState = "attack";
                    img.classList.remove("chibi-fx-attack");
                    void img.offsetWidth;
                    img.classList.add("chibi-fx-attack");
                }
            } else if (key === supKey || !isActing) {
                img.classList.remove("chibi-fx-attack");
                if (isGuestTdoll && api && typeof api.setChibiAnimState === "function") {
                    api.setChibiAnimState(img, "idle", { dollId });
                } else {
                    img.dataset.animState = "idle";
                }
            }
        });
    }

    function updateSupportCardsInPlace() {
        const bay = document.getElementById("expBattleSupportBay");
        const b = activeRun && activeRun.battle;
        if (!bay || !b) return;
        const comp = activeRun.companion;
        if (comp) {
            const cCard = bay.querySelector('.exp-sup-live-card[data-support-key="comp"]');
            if (cCard) {
                const pct = Math.max(0, Math.min(100, Math.round((comp.hp / Math.max(1, comp.maxHp)) * 100)));
                cCard.classList.toggle("is-down", comp.hp <= 0);
                const fill = cCard.querySelector(".exp-bar-fill");
                if (fill) fill.style.width = `${pct}%`;
                const num = cCard.querySelector(".exp-sup-hp-num");
                if (num) num.textContent = `${comp.hp}/${comp.maxHp}`;
            }
        }
        (b.activeSummons || []).forEach((sm, sIdx) => {
            const sCard = bay.querySelector(`.exp-sup-live-card[data-support-key="sum_${sIdx}"]`);
            if (!sCard) return;
            const pct = Math.max(0, Math.min(100, Math.round((sm.hp / Math.max(1, sm.maxHp)) * 100)));
            sCard.classList.toggle("is-down", sm.hp <= 0);
            const fill = sCard.querySelector(".exp-bar-fill");
            if (fill) fill.style.width = `${pct}%`;
            const num = sCard.querySelector(".exp-sup-hp-num");
            if (num) num.textContent = `${sm.hp}/${sm.maxHp}`;
        });
    }

    function showSupportPopOnCard(supKey, text, cls = "") {
        const bay = document.getElementById("expBattleSupportBay");
        if (!bay) return;
        const card = bay.querySelector(`.exp-sup-live-card[data-support-key="${supKey}"]`);
        if (!card) return;
        const pop = document.createElement("span");
        pop.className = `exp-sup-float-pop ${cls}`;
        pop.textContent = text;
        card.appendChild(pop);
        setTimeout(() => { try { pop.remove(); } catch (_) {} }, 780);
    }

    function showPartyPop(partyIdx, text, cls = "") {
        const grid = document.getElementById("expPartyGrid");
        if (!grid) return;
        const card = grid.querySelector(`.exp-pcard[data-party-idx="${partyIdx}"]`);
        if (!card) return;
        const pop = document.createElement("span");
        pop.className = `exp-party-float-pop ${cls}`;
        pop.textContent = text;
        card.appendChild(pop);
        setTimeout(() => { try { pop.remove(); } catch (_) {} }, 820);
    }

    function waitAnimTimer(rawMs, tok) {
        const dur = Math.max(40, Math.round(Number(rawMs) || 40));
        return new Promise((resolve) => {
            const entry = { id: null, resolve };
            entry.id = setTimeout(() => {
                battleAnimTimers.delete(entry);
                resolve(Boolean(activeRun && activeRun.token === tok));
            }, dur);
            battleAnimTimers.add(entry);
        });
    }

    function getUnitFullSrc(unit) {
        const data = getExpData();
        if (!unit) return "";
        if (unit.isDorothyAwakened) {
            return (data && data.dorothyAwakened && data.dorothyAwakened.full) || "assets/chibis/nikke_dorothy_full.webp";
        }
        return unit.fullImageUrl || unit.portraitUrl || "";
    }

    function notify(msg) {
        const br = getBridge();
        if (br && typeof br.notify === "function") br.notify(msg);
        else if (typeof window.__elmoShowToast === "function") window.__elmoShowToast(msg);
    }

    function isCutsceneOn() {
        return isUltiAnimOn();
    }

    function renderItemIconHtml(itemDef, extraCls = "") {
        if (!itemDef) return "";
        if (itemDef.iconImg) {
            return `<img class="exp-item-ico ${extraCls}" src="${esc(itemDef.iconImg)}" alt="${esc(itemDef.name || "")}" decoding="async">`;
        }
        return `<span class="exp-item-ico-fallback ${extraCls}">${esc(itemDef.icon || "•")}</span>`;
    }

    function sleep(ms) {
        const spd = (activeRun && activeRun.battle && activeRun.battle.speed === 2) ? 2 : 1;
        const dur = Math.max(40, Math.round(ms / spd));
        return new Promise((resolve) => setTimeout(resolve, dur));
    }

    function getSquadInnatePerkMap() {
        const map = {};
        if (!activeRun || !Array.isArray(activeRun.party)) return map;
        activeRun.party.forEach((u) => {
            if (!u || !u.perkSlug) return;
            const sl = String(u.perkSlug);
            const nm = getUnitDisplayName(u);
            if (!map[sl]) map[sl] = [];
            if (!map[sl].includes(nm)) map[sl].push(nm);
        });
        return map;
    }

    function getSquadInnatePerkSlugs() {
        return Object.keys(getSquadInnatePerkMap());
    }

    function getRunAllPerkSlugs() {
        if (!activeRun) return selectedPerkSlugs.slice();
        const set = new Set();
        (activeRun.activePerks || []).forEach((s) => { if (s) set.add(s); });
        getSquadInnatePerkSlugs().forEach((s) => { if (s) set.add(s); });
        return Array.from(set);
    }

    function getPerkSlotUsage() {
        const max = Number((activeRun && activeRun.maxPerkSlots) || 6);
        const list = (activeRun && Array.isArray(activeRun.activePerks)) ? activeRun.activePerks : selectedPerkSlugs.slice(0, 3);
        const used = list.length;
        const innateCount = activeRun ? getSquadInnatePerkSlugs().length : 0;
        return { used, max, free: Math.max(0, max - used), isFull: used >= max, innateCount };
    }

    function getPerkRank(slug) {
        if (!activeRun || !slug) return 0;
        const activeList = activeRun.activePerks || [];
        const innateSlugs = getSquadInnatePerkSlugs();
        const isActive = activeList.includes(slug) || innateSlugs.includes(slug);
        if (!isActive) return 0;
        const r = Number((activeRun.perkRanks && activeRun.perkRanks[slug]) || 0);
        return r > 0 ? Math.min(3, r) : 1;
    }

    function getStashedPerkEntry(slug) {
        if (!activeRun || !Array.isArray(activeRun.perkStash) || !slug) return null;
        return activeRun.perkStash.find((it) => it && it.slug === slug) || null;
    }

    function stashNewPerkInRun(slug, minRank = 1) {
        if (!activeRun || !slug) return { ok: false, rank: 0, isUpgrade: false };
        if (!Array.isArray(activeRun.perkStash)) activeRun.perkStash = [];
        const existing = getStashedPerkEntry(slug);
        let nextRank = Math.min(3, Math.max(1, Number(minRank) || 1));
        let isUpgrade = false;
        if (existing) {
            if (existing.rank < 3) {
                existing.rank = Math.min(3, Math.max(existing.rank + 1, nextRank));
                isUpgrade = true;
            }
            nextRank = existing.rank;
        } else {
            activeRun.perkStash.push({ slug, rank: nextRank });
        }
        if (LOGISTICS_ALT_ID_SET.has(slug)) {
            if (!Array.isArray(activeRun.seenAltPerksInRun)) activeRun.seenAltPerksInRun = [];
            if (!activeRun.seenAltPerksInRun.includes(slug)) activeRun.seenAltPerksInRun.push(slug);
            recordMetaProgress({ seenAltPerks: [slug] });
        }
        return { ok: true, rank: nextRank, isUpgrade };
    }

    function unequipPerkToStash(slug) {
        if (!activeRun || !slug) return { ok: false, reason: "Không có chuyến đi." };
        if (activeRun.battle) {
            notify("Chỉ đổi thẻ Perk ngoài trận!");
            return { ok: false, reason: "Chỉ đổi ngoài trận" };
        }
        if (!Array.isArray(activeRun.activePerks)) activeRun.activePerks = [];
        const idx = activeRun.activePerks.indexOf(slug);
        if (idx < 0) return { ok: false, reason: "Thẻ không nằm trong khe Chỉ Huy." };
        const savedRank = Math.max(1, Math.min(3, Number((activeRun.perkRanks && activeRun.perkRanks[slug]) || 1)));
        activeRun.activePerks.splice(idx, 1);
        activeRun.equippedPerks = activeRun.activePerks.slice();
        const rpIdx = (activeRun.runPerks || []).indexOf(slug);
        if (rpIdx >= 0) activeRun.runPerks.splice(rpIdx, 1);
        const innateSlugs = getSquadInnatePerkSlugs();
        if (!innateSlugs.includes(slug) && activeRun.perkRanks) {
            delete activeRun.perkRanks[slug];
        }
        if (!Array.isArray(activeRun.perkStash)) activeRun.perkStash = [];
        const exist = getStashedPerkEntry(slug);
        if (exist) exist.rank = Math.max(exist.rank, savedRank);
        else activeRun.perkStash.push({ slug, rank: savedRank });
        if (activeRun.campSelectedPerk === slug) activeRun.campSelectedPerk = "";
        const data = getExpData();
        const pk = data && data.perks && data.perks[slug];
        const pSlot = getPerkSlotUsage();
        playUi("click");
        addRunLog(`⬇️ Đã tháo ${pk ? pk.name : slug} (Rank ${savedRank}) xuống Kho Thẻ Dự Bị (Khe ${pSlot.used}/${pSlot.max}).`);
        renderOverlayAll();
        return { ok: true, slug, rank: savedRank, slots: pSlot };
    }

    function equipPerkFromStash(slug) {
        if (!activeRun || !slug) return { ok: false, reason: "Không có chuyến đi." };
        if (activeRun.battle) {
            notify("Chỉ đổi thẻ Perk ngoài trận!");
            return { ok: false, reason: "Chỉ đổi ngoài trận" };
        }
        if (!Array.isArray(activeRun.perkStash)) activeRun.perkStash = [];
        const stIdx = activeRun.perkStash.findIndex((it) => it && it.slug === slug);
        if (stIdx < 0) return { ok: false, reason: "Không tìm thấy thẻ trong Kho Dự Bị." };
        const entry = activeRun.perkStash[stIdx];
        const alreadyActiveCmd = (activeRun.activePerks || []).includes(slug);
        const pSlot = getPerkSlotUsage();
        if (!alreadyActiveCmd && pSlot.isFull) {
            notify(`Đầy khe (${pSlot.used}/${pSlot.max}) — hãy tháo bớt 1 lá ở trên!`);
            return { ok: false, reason: "Đầy khe" };
        }
        activeRun.perkStash.splice(stIdx, 1);
        if (!Array.isArray(activeRun.activePerks)) activeRun.activePerks = [];
        if (!activeRun.perkRanks) activeRun.perkRanks = {};
        let restoredRank = Math.max(1, Math.min(3, Number(entry.rank || 1)));
        if (alreadyActiveCmd) {
            restoredRank = Math.min(3, Math.max(Number(activeRun.perkRanks[slug] || 1) + 1, restoredRank));
        } else {
            activeRun.activePerks.push(slug);
            activeRun.equippedPerks = activeRun.activePerks.slice();
            if (!activeRun.runPerks.includes(slug)) activeRun.runPerks.push(slug);
            restoredRank = Math.min(3, Math.max(Number(activeRun.perkRanks[slug] || 0), restoredRank));
        }
        activeRun.perkRanks[slug] = restoredRank;
        const data = getExpData();
        const pk = data && data.perks && data.perks[slug];
        const nextSlot = getPerkSlotUsage();
        playUi("grid_optimal");
        addRunLog(`⬆️ Đã lắp ${pk ? pk.name : slug} (Rank ${restoredRank}) lên cột [${pk ? pk.special_col : "?"}] (Khe ${nextSlot.used}/${nextSlot.max}).`);
        renderOverlayAll();
        return { ok: true, slug, rank: restoredRank, slots: nextSlot };
    }

    function salvagePerkForCaps(slug, source = "active") {
        if (!activeRun || !slug) return { ok: false, reason: "Không có chuyến đi." };
        if (activeRun.battle) {
            notify("Chỉ đổi/rã thẻ Perk ngoài trận!");
            return { ok: false, reason: "Chỉ đổi ngoài trận" };
        }
        let removed = false;
        if (source === "stash") {
            const stIdx = (activeRun.perkStash || []).findIndex((it) => it && it.slug === slug);
            if (stIdx >= 0) {
                activeRun.perkStash.splice(stIdx, 1);
                removed = true;
            }
        } else {
            const idx = (activeRun.activePerks || []).indexOf(slug);
            if (idx >= 0) {
                activeRun.activePerks.splice(idx, 1);
                activeRun.equippedPerks = activeRun.activePerks.slice();
                const rpIdx = (activeRun.runPerks || []).indexOf(slug);
                if (rpIdx >= 0) activeRun.runPerks.splice(rpIdx, 1);
                const innateSlugs = getSquadInnatePerkSlugs();
                if (!innateSlugs.includes(slug) && activeRun.perkRanks) {
                    delete activeRun.perkRanks[slug];
                }
                if (activeRun.campSelectedPerk === slug) activeRun.campSelectedPerk = "";
                removed = true;
            }
        }
        if (!removed) return { ok: false, reason: "Không thể rã lá Perk này." };
        adjustRunCaps(30);
        const data = getExpData();
        const pk = data && data.perks && data.perks[slug];
        playUi("grid_optimal");
        addRunLog(`💰 Đã rã thẻ ${pk ? pk.name : slug} thu ngay +30 Run Caps (Tổng: ${activeRun.runCaps} Caps)!`);
        notify(`💰 Đã rã ${pk ? pk.name : slug}: +30 Run Caps!`);
        renderOverlayAll();
        return { ok: true, caps: activeRun.runCaps, slots: getPerkSlotUsage() };
    }

    function canAcquirePerkInRun(slug) {
        if (!activeRun || !slug) return { ok: false, isUpgrade: false, isFull: false, reason: "" };
        const curR = getPerkRank(slug);
        if (curR >= 3) return { ok: false, isUpgrade: false, isFull: false, reason: "MAX RANK 3" };
        if (curR > 0) return { ok: true, isUpgrade: true, isFull: false, reason: "" };
        const slot = getPerkSlotUsage();
        if (slot.isFull) {
            return { ok: false, isUpgrade: false, isFull: true, reason: `ĐẦY KHE (${slot.used}/${slot.max})` };
        }
        return { ok: true, isUpgrade: false, isFull: false, reason: "" };
    }

    function getPerkRankMult(slug) {
        const r = getPerkRank(slug);
        if (r >= 3) return 2.1;
        if (r === 2) return 1.5;
        if (r === 1) return 1.0;
        return 0;
    }

    function hasRunPerk(slug) {
        return getPerkRank(slug) > 0;
    }

    function grantOrUpgradePerk(slug, minRank = 1, opts = {}) {
        if (!activeRun || !slug) return { ok: false, prevRank: 0, newRank: 0, isUpgrade: false, blockedByCap: false };
        if (!activeRun.perkRanks) activeRun.perkRanks = {};
        if (!Array.isArray(activeRun.activePerks)) activeRun.activePerks = [];
        const prev = getPerkRank(slug);
        let next = prev;
        if (prev === 0) {
            const slot = getPerkSlotUsage();
            if (!opts.bypassCap && slot.isFull) {
                return { ok: false, prevRank: 0, newRank: 0, isUpgrade: false, blockedByCap: true };
            }
            next = Math.min(3, Math.max(1, Number(minRank) || 1));
            if (!activeRun.activePerks.includes(slug)) activeRun.activePerks.push(slug);
            if (!activeRun.runPerks.includes(slug)) activeRun.runPerks.push(slug);
        } else if (prev < 3) {
            next = Math.min(3, Math.max(prev + 1, Number(minRank) || (prev + 1)));
        }
        activeRun.perkRanks[slug] = next;
        if (LOGISTICS_ALT_ID_SET.has(slug)) {
            if (!Array.isArray(activeRun.seenAltPerksInRun)) activeRun.seenAltPerksInRun = [];
            if (!activeRun.seenAltPerksInRun.includes(slug)) activeRun.seenAltPerksInRun.push(slug);
            recordMetaProgress({ seenAltPerks: [slug] });
        }
        return { ok: true, prevRank: prev, newRank: next, isUpgrade: prev > 0 && next > prev, blockedByCap: false };
    }

    function computeSynergyCounts() {
        const counts = { S: 0, P: 0, E: 0, C: 0, I: 0, A: 0, L: 0 };
        const data = getExpData();
        if (!data || !data.perks) return counts;
        const slugs = getRunAllPerkSlugs();
        slugs.forEach((sl) => {
            const pk = data.perks[sl];
            const col = pk && String(pk.special_col || "").toUpperCase();
            if (col && Object.prototype.hasOwnProperty.call(counts, col)) {
                counts[col] += 1;
            }
        });
        return counts;
    }

    function getSynergyTier(col) {
        const counts = computeSynergyCounts();
        const c = counts[String(col || "").toUpperCase()] || 0;
        if (c >= 4) return 4;
        if (c >= 2) return 2;
        return 0;
    }

    function getTotalBagCount() {
        if (!activeRun || !activeRun.bag) return 0;
        return Object.values(activeRun.bag).reduce((s, v) => s + Math.max(0, Number(v) || 0), 0);
    }

    function getActiveGlitchesForUnit(u) {
        return (u && u.glitch) ? u.glitch : null;
    }

    function assignRandomGlitch(u) {
        if (!u) return null;
        const data = getExpData();
        const pool = (data && Array.isArray(data.glitches) && data.glitches.length)
            ? data.glitches
            : [{ id: "overload_core", name: "⚡ Quá Tải Lõi", desc: "+22% ATK nhưng mỗi lượt mất 6% HP", atkPct: 22, selfDotPct: 6 }];
        const g = pool[Math.floor(Math.random() * pool.length)];
        u.glitch = Object.assign({}, g);
        return u.glitch;
    }

    function clearGlitchesFromSquad(limit = 1) {
        if (!activeRun) return 0;
        let cleared = 0;
        for (const u of (activeRun.party || [])) {
            if (u && u.glitch) {
                u.glitch = null;
                cleared += 1;
                if (limit > 0 && cleared >= limit) break;
            }
        }
        return cleared;
    }

    function adjustFusionCore(delta) {
        if (!activeRun) return;
        const prev = Number(activeRun.fusionCore || 0);
        const capMax = Math.max(100, Number(activeRun.maxFusionCore || 100));
        const next = Math.max(0, Math.min(capMax, Math.round(prev + Number(delta || 0))));
        activeRun.fusionCore = next;
        const wasRad = Boolean(activeRun.radstorm);
        activeRun.radstorm = next <= 0;
        if (!wasRad && activeRun.radstorm) {
            const radDrain = [8, 6, 4, 2][getElmoUpgradeLv("rad_armor")];
            addRunLog(`☢️ FUSION CORE CẠN 0%! Kích hoạt BÃO PHÓNG XẠ RADSTORM ×2 (Địch +25% ATK · Đi bước rút ${radDrain}% HP · Nhân đôi ×2.0 Caps & Tech Scrap!)`);
            notify("☢️ RADSTORM ×2 ĐÃ KÍCH HOẠT! Phần thưởng nhân đôi!");
        } else if (wasRad && !activeRun.radstorm) {
            addRunLog(`⚡ Đã sạc lại Fusion Core lên ${next}% — thoát khỏi vùng Bão Phóng Xạ Radstorm!`);
        }
    }

    function adjustRunCaps(delta) {
        if (!activeRun) return 0;
        const next = Math.max(0, Math.round((activeRun.runCaps || 0) + Number(delta || 0)));
        activeRun.runCaps = next;
        return next;
    }

    function getShopDiscountRate(nodeOrder, isRoaming = false) {
        if (!activeRun) return 0;
        let disc = [0, 0.05, 0.10, 0.15][getElmoUpgradeLv("shop_disc")];
        const sp = computeSquadSpecialMax(activeRun.party || []);
        if ((sp.C && sp.C.val) >= 8) disc += 0.10;
        if (hasRunPerk("local_leader")) disc += 0.15;
        const cSyn = getSynergyTier("C");
        if (cSyn >= 4) disc += 0.25;
        else if (cSyn >= 2) disc += 0.15;
        if (activeRun.flags && activeRun.flags.caravan_hero) disc += 0.35;
        if (isRoaming && activeRun.flags && activeRun.flags.carla_flirt_disc) disc += 0.10;
        if (!isRoaming && Number(nodeOrder) === 14 && activeRun.flags && activeRun.flags.graygarden_water_discount) disc += 0.20;
        if (!isRoaming && Number(nodeOrder) === 11 && activeRun.flags && activeRun.flags.covenant_discount) disc += 0.15;
        if (!isRoaming && Number(nodeOrder) === 23 && activeRun.flags && activeRun.flags.galleria_discount) disc += 0.15;
        return Math.min(0.65, disc);
    }

    function calcShopPrice(basePrice, nodeOrder, extraSpecDisc = 0, isRoaming = false) {
        const rate = Math.min(0.65, getShopDiscountRate(nodeOrder, isRoaming) + (extraSpecDisc || 0));
        return Math.max(5, Math.round(basePrice * (1 - rate)));
    }

    // --- V6.0b: RADAR FOG, SAFE ROUTE, MULTI-HOP BFS & DÒ MANH MỐI BOSS ---
    function padOrder2(n) {
        return String(Number(n || 0)).padStart(2, "0");
    }

    function formatCooldownHHMM(ms) {
        const totalMin = Math.max(1, Math.ceil(Math.max(0, Number(ms || 0)) / 60000));
        const h = Math.floor(totalMin / 60);
        const m = totalMin % 60;
        return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    }

    function isNodeDiscovered(order) {
        if (!activeRun || !activeRun.discoveredNodes) return true;
        return Boolean(activeRun.discoveredNodes[Number(order)]);
    }

    function isNodeRadarTarget(order) {
        if (!activeRun) return false;
        const ord = Number(order || 0);
        const c = activeRun.campaign;
        if (c && !c.completed) {
            if (activeRun.bossConfirmed && Number(activeRun.bossNodeId || 0) === ord) return true;
            if (Array.isArray(activeRun.bossSuspects) && activeRun.bossSuspects.includes(ord)) return true;
        }
        if (activeRun.questMarkedNodes && activeRun.questMarkedNodes[ord]) return true;
        if (activeRun.pursuerOutpost && activeRun.pursuerOutpost.active && !activeRun.pursuerOutpost.destroyed
            && Number(activeRun.pursuerOutpost.nodeId) === ord) return true;
        return false;
    }

    function isNodeMapSelectable(order) {
        return isNodeDiscovered(order) || isNodeRadarTarget(order);
    }

    function getLocationDef(order) {
        const data = getExpData();
        if (!data || !data.locations) return null;
        return data.locations[String(Number(order || 0))] || null;
    }

    function isThicketStage2Ready() {
        if (!activeRun || !activeRun.flags) return false;
        if (!activeRun.flags.thicket_drained || activeRun.flags.thicket_stage2_done) return false;
        const atStep = Number(activeRun.thicketDrainedAtStep ?? -1);
        if (atStep < 0) return false;
        return (Number(activeRun.stepsTaken || 0) - atStep) >= 2;
    }

    function getLocationActiveArt(order) {
        const ord = Number(order || 0);
        const locDef = getLocationDef(ord);
        const node = getNodeByOrder(ord);
        if (ord === 20 && locDef) {
            const drained = isThicketStage2Ready() || Boolean(activeRun && activeRun.flags && activeRun.flags.thicket_stage2_done);
            if (drained && locDef.stage2 && locDef.stage2.artImage) return locDef.stage2.artImage;
            return locDef.artImage || (node && (node.locationArt || node.scene)) || "";
        }
        return (locDef && locDef.artImage) || (node && (node.locationArt || node.scene)) || "";
    }

    function getHubDistrictsClearedMap(order) {
        if (!activeRun) return {};
        if (!activeRun.hubCleared) activeRun.hubCleared = {};
        const k = String(Number(order || 0));
        if (!activeRun.hubCleared[k]) activeRun.hubCleared[k] = {};
        return activeRun.hubCleared[k];
    }

    function getRemainingHubDistricts(order) {
        const locDef = getLocationDef(order);
        if (!locDef || locDef.kind !== "major_hub" || !Array.isArray(locDef.districts)) return [];
        const clrMap = getHubDistrictsClearedMap(order);
        return locDef.districts.filter((d) => !clrMap[d.key]);
    }

    function getPendingCrossQuestForNode(order) {
        if (!activeRun) return null;
        const fl = activeRun.flags || {};
        const ord = Number(order || 0);
        if (ord === 7 && fl.mary_locket && !fl.mary_locket_returned) {
            return { id: "abernathy_locket", label: "📜 Trả Quest #06: Giao 🏅 Dây Chuyền Của Mary cho Blake (+110 Caps · 2 Stimpak · Đồng Minh)" };
        }
        if (ord === 13 && fl.arcjet_transmitter && !fl.arcjet_quest_done) {
            return { id: "arcjet_danse", label: "📜 Trả Quest #15: Giao 📡 Bộ Phát Tầm Xa cho Paladin Danse (+130 Caps · Righteous Authority)" };
        }
        if (ord === 14 && fl.weston_water_fixed && !fl.weston_quest_returned) {
            return { id: "graygarden_weston", label: "📜 Trả Quest #16: Báo Cáo Nước Sạch Weston (+150 Caps · -20% Shop · Sửa Robot miễn phí)" };
        }
        if (ord === 21 && fl.corvega_jared_dead && !fl.tenpines_quest_done) {
            return { id: "tenpines_corvega", label: "📜 Trả Quest #10: Báo Cáo Hạ Trùm Jared Corvega (+95 Caps · Đồng Minh Sân Nhà #21)" };
        }
        if (ord === 8 && fl.wicked_key && !fl.wicked_drumlin_opened) {
            return { id: "wicked_drumlin", label: "🔑 Mở Container Wicked Shipping tại #08 (+75 Caps · 1× Plasma Grenade · +20 Scrap)" };
        }
        return null;
    }

    function rollCaravanPresenceForNode(order, forceCarrier = "") {
        if (!activeRun) return null;
        const ord = Number(order || 0);
        if (!activeRun.caravanPresence) activeRun.caravanPresence = {};
        if (forceCarrier) {
            activeRun.caravanPresence[ord] = forceCarrier;
            return forceCarrier;
        }
        if (ord === 11 || ord === 21) {
            if (activeRun.flags && activeRun.flags.lucas_hostile) {
                activeRun.caravanPresence[ord] = "";
                return "";
            }
            const hit = Math.random() < 0.40 ? "lucas" : "";
            activeRun.caravanPresence[ord] = hit;
            return hit;
        }
        if (ord === 2 || ord === 8) {
            const carlaReady = Boolean(activeRun.flags && activeRun.flags.carla_unlocked && !activeRun.flags.carla_robbed);
            const hit = (carlaReady && Math.random() < 0.40) ? "carla" : "";
            activeRun.caravanPresence[ord] = hit;
            return hit;
        }
        return "";
    }

    function getActiveCaravanAtNode(order) {
        if (!activeRun || !activeRun.caravanPresence) return "";
        const ord = Number(order || 0);
        const carrier = String(activeRun.caravanPresence[ord] || "");
        if (carrier === "carla" && activeRun.flags && (activeRun.flags.carla_robbed || !activeRun.flags.carla_unlocked)) return "";
        if (carrier === "lucas" && activeRun.flags && activeRun.flags.lucas_hostile) return "";
        return carrier;
    }

    function discoverNodeAndNeighbors(order, opts = {}) {
        if (!activeRun) return [];
        if (!activeRun.discoveredNodes) activeRun.discoveredNodes = {};
        const ord = Number(order || 0);
        const node = getNodeByOrder(ord);
        if (!node) return [];
        const newly = [];
        const toMark = [ord, ...((node.neighbors || []).map((x) => Number(x)))];
        toMark.forEach((id) => {
            if (id > 0 && !activeRun.discoveredNodes[id]) {
                activeRun.discoveredNodes[id] = true;
                newly.push(id);
            }
        });
        if (!opts.silent && newly.length) {
            newly.forEach((id) => {
                const nn = getNodeByOrder(id);
                addRunLog(`📡 Radar phát hiện tọa độ mới: #${padOrder2(id)}${nn ? ` ${nn.shortName}` : ""}`);
            });
        }
        const totalDisc = Object.keys(activeRun.discoveredNodes || {}).length;
        if (totalDisc >= 15 && window.__elmoAch && typeof window.__elmoAch.record === "function") {
            window.__elmoAch.record("exp_v60_fog", { count: totalDisc });
        }
        return newly;
    }

    function revealRegionFog(ringList, opts = {}) {
        if (!activeRun) return [];
        const data = getExpData();
        if (!data || !Array.isArray(data.nodes)) return [];
        const rings = new Set((Array.isArray(ringList) ? ringList : [ringList]).map((r) => Number(r)));
        if (!activeRun.discoveredNodes) activeRun.discoveredNodes = {};
        const newly = [];
        data.nodes.forEach((n) => {
            if (rings.has(Number(n.tier)) && !activeRun.discoveredNodes[n.order]) {
                activeRun.discoveredNodes[n.order] = true;
                newly.push(n.order);
            }
        });
        if (newly.length) {
            addRunLog(`📡 Quét Radar diện rộng: lộ sáng ${newly.length} tọa độ mới!`);
        }
        if (window.__elmoAch && typeof window.__elmoAch.record === "function") {
            const totalDisc = Object.keys(activeRun.discoveredNodes || {}).length;
            const isTower = Boolean(opts && opts.fromBunkerTower) || (rings.has(3) && rings.has(4));
            window.__elmoAch.record("exp_v60_fog", { count: totalDisc, towerScan: isTower });
        }
        return newly;
    }

    function isNodeClearedForSafe(order) {
        if (!activeRun) return false;
        const ord = Number(order || 0);
        if (ord === 1 || isSafeStartOrder(ord)) return true;
        return Boolean(activeRun.clearedInRun && activeRun.clearedInRun[ord]);
    }

    function isSafeRouteEdge(uOrder, vOrder) {
        return isNodeClearedForSafe(uOrder) && isNodeClearedForSafe(vOrder);
    }

    function calcSegmentPinCost(uOrder, vOrder) {
        const vNode = getNodeByOrder(vOrder);
        if (!vNode) return 0;
        const rawBase = vNode.tier >= 3 ? 15 : 12;
        let mult = getSynergyTier("I") >= 4 ? 0.75 : 1.0;
        const fl = (activeRun && activeRun.flags) || {};
        if (fl.repair_bobblehead) mult *= 0.80;
        const southNodes = new Set([14, 15, 16, 24, 25]);
        if (fl.oberland_rail_fixed && (southNodes.has(Number(uOrder)) || southNodes.has(Number(vOrder)))) {
            mult *= 0.70;
        }
        if (fl.tucker_bridge_safe && (Number(uOrder) === 17 || Number(vOrder) === 17)) {
            mult *= 0.70;
        }
        const adjBase = Math.max(5, Math.round(rawBase * mult));
        if (isSafeRouteEdge(uOrder, vOrder)) {
            return Math.max(3, Math.round(adjBase * 0.5));
        }
        if (vNode.isShop) return 0;
        return adjBase;
    }

    function findPathBfs(fromOrder, toOrder, opts = {}) {
        const start = Number(fromOrder || 0);
        const goal = Number(toOrder || 0);
        if (!start || !goal || start === goal) return [];
        const data = getExpData();
        if (!data || !Array.isArray(data.nodes)) return [];
        const byOrd = {};
        data.nodes.forEach((n) => { byOrd[Number(n.order)] = n; });
        if (!byOrd[start] || !byOrd[goal]) return [];

        const runBfs = (discoveredOnly) => {
            const q = [start];
            const prev = { [start]: 0 };
            while (q.length) {
                const cur = q.shift();
                if (cur === goal) {
                    const path = [];
                    let p = goal;
                    while (p) {
                        path.push(p);
                        p = prev[p] || 0;
                    }
                    return path.reverse();
                }
                const nbrs = (byOrd[cur] && byOrd[cur].neighbors) || [];
                for (let i = 0; i < nbrs.length; i++) {
                    const nb = Number(nbrs[i]);
                    if (prev[nb] !== undefined) continue;
                    if (discoveredOnly && nb !== goal && !isNodeDiscovered(nb)) continue;
                    prev[nb] = cur;
                    q.push(nb);
                }
            }
            return [];
        };

        if (opts.discoveredOnly) return runBfs(true);
        const knownPath = runBfs(true);
        if (knownPath.length >= 2) return knownPath;
        return runBfs(false);
    }

    function computePathSummary(path) {
        if (!Array.isArray(path) || path.length < 2) {
            return { hops: 0, totalPin: 0, safeCount: 0, allSafe: false, edgeKeys: new Set(), segCosts: [] };
        }
        let totalPin = 0;
        let safeCount = 0;
        const edgeKeys = new Set();
        const segCosts = [];
        for (let i = 0; i < path.length - 1; i++) {
            const u = Number(path[i]);
            const v = Number(path[i + 1]);
            const safe = isSafeRouteEdge(u, v);
            const pin = activeRun && activeRun.radstorm ? 0 : calcSegmentPinCost(u, v);
            if (safe) safeCount += 1;
            totalPin += pin;
            edgeKeys.add(`${Math.min(u, v)}-${Math.max(u, v)}`);
            segCosts.push({ u, v, safe, pin });
        }
        return {
            hops: path.length - 1,
            totalPin,
            safeCount,
            allSafe: safeCount === path.length - 1,
            edgeKeys,
            segCosts,
        };
    }

    function computeSegDots(nu, nv) {
        if (!nu || !nv) return [];
        const dx = (nv.x - nu.x) * 10;
        const dy = (nv.y - nu.y) * 8;
        const dist = Math.hypot(dx, dy);
        const count = Math.max(4, Math.min(9, Math.round(dist / 24)));
        const pts = [];
        for (let i = 1; i <= count; i++) {
            const t = i / (count + 1);
            pts.push({
                x: nu.x + (nv.x - nu.x) * t,
                y: nu.y + (nv.y - nu.y) * t,
            });
        }
        return pts;
    }

    function getBossArmorShredPct() {
        if (!activeRun) return 0;
        return Math.min(36, Math.max(0, Number(activeRun.bossClues || 0)) * 12);
    }

    function isBossSuspectNode(node) {
        if (!activeRun || !node) return false;
        const c = activeRun.campaign;
        if (!c || c.completed) return false;
        const ord = Number(node.order || 0);
        return Array.isArray(activeRun.bossSuspects) && activeRun.bossSuspects.includes(ord);
    }

    function isBossDecoyNode(node) {
        if (!activeRun || !node) return false;
        const c = activeRun.campaign;
        if (!c || c.completed) return false;
        const ord = Number(node.order || 0);
        return (
            Array.isArray(activeRun.bossSuspects) &&
            activeRun.bossSuspects.includes(ord) &&
            ord !== Number(activeRun.bossNodeId || 0) &&
            !(activeRun.decoyClearedNodes && activeRun.decoyClearedNodes[ord])
        );
    }

    function grantBossClue(sourceLabel = "") {
        if (!activeRun || !activeRun.campaign || activeRun.campaign.completed) return { granted: false };
        const bossOrd = Number(activeRun.bossNodeId || activeRun.campaign.targetOrder || 0);
        const curClues = Number(activeRun.bossClues || 0);
        const maxClues = Number(activeRun.bossClueMax || 3);
        const decoys = (activeRun.bossSuspects || []).filter((o) => Number(o) !== bossOrd);

        if (curClues >= maxClues && decoys.length === 0 && activeRun.bossConfirmed) {
            return { granted: false, alreadyConfirmed: true };
        }

        const nextClues = Math.min(3, curClues + 1);
        activeRun.bossClues = nextClues;
        let removedOrder = 0;
        if (decoys.length > 0) {
            removedOrder = decoys[Math.floor(Math.random() * decoys.length)];
            activeRun.bossSuspects = (activeRun.bossSuspects || []).filter((o) => Number(o) !== Number(removedOrder));
        }
        const shredPct = getBossArmorShredPct();
        let lockedNow = false;
        if ((activeRun.bossSuspects || []).length <= 1 && bossOrd > 0) {
            activeRun.bossSuspects = [bossOrd];
            activeRun.bossConfirmed = true;
            lockedNow = true;
            const bNode = getNodeByOrder(bossOrd);
            addRunLog(`🎯 RADAR KHÓA HỒNG TÂM: Ổ Boss thật tại #${padOrder2(bossOrd)} ${bNode ? bNode.shortName : ""} (Khắc chế -${shredPct}% Giáp Boss)!`);
            notify(`🎯 Đã khóa Hồng Tâm Đỏ: #${padOrder2(bossOrd)} ${bNode ? bNode.shortName : ""}!`);
        } else {
            const rmNode = removedOrder ? getNodeByOrder(removedOrder) : null;
            addRunLog(`🔍 Manh mối (${sourceLabel || "Trinh sát"}): Loại trừ #${padOrder2(removedOrder)}${rmNode ? ` ${rmNode.shortName}` : ""} · Khắc chế -${shredPct}% Giáp Boss.`);
        }
        return { granted: true, bossClues: nextClues, removedOrder, lockedNow, shredPct };
    }

    function initRunDiscoveryAndSuspects() {
        if (!activeRun) return;
        const camp = activeRun.campaign;
        const suspects = (camp && Array.isArray(camp.suspects) && camp.suspects.length)
            ? camp.suspects.map((x) => Number(x))
            : [18, 16, 25, 13];
        const bossOrd = Number((camp && camp.targetOrder) || suspects[0] || 18);
        activeRun.bossSuspects = suspects.includes(bossOrd) ? suspects.slice() : [bossOrd, ...suspects.slice(0, 3)];
        activeRun.bossNodeId = bossOrd;
        activeRun.bossClues = 0;
        activeRun.bossClueMax = Math.max(1, Math.min(3, activeRun.bossSuspects.length - 1));
        activeRun.bossConfirmed = activeRun.bossSuspects.length <= 1;
        activeRun.decoyClearedNodes = {};

        // V6.0c: CHỈ mở sáng điểm Spawn + mốc kề trực tiếp! Ẩn toàn bộ 4 Trạm Shop (#08, #11, #12, #14)
        // và mọi mốc xa dưới Sương Mù Radar; 3–4 tọa độ ? NGHI VẤN TRÙM hiển thị dạng tín hiệu radar đỏ mờ (Speedrun được).
        activeRun.discoveredNodes = {};
        discoverNodeAndNeighbors(activeRun.startOrder || activeRun.currentOrder || 1, { silent: true });
    }

    // --- MỤC TIÊU CHIẾN DỊCH (3 CAMPAIGN OBJECTIVES) ---
    const CAMPAIGN_SUSPECT_POOLS = {
        camp_north_clear: [18, 16, 25, 13],
        camp_automatron_arc: [18, 17, 13, 25],
        camp_redzone_supply: [18, 16, 25, 24],
    };

    function buildCampaignState(campaignId = "", excludeStartOrder = 0) {
        const data = getExpData();
        const list = (data && Array.isArray(data.campaigns) && data.campaigns.length) ? data.campaigns : [];
        if (!list.length) return null;
        const chosen = list.find((c) => c.id === campaignId) || list[0];
        const exOrd = Number(excludeStartOrder || (activeRun && activeRun.startOrder) || 0);
        const suspectBase = CAMPAIGN_SUSPECT_POOLS[chosen.id] || [18, 16, 25, 13];
        const suspects = suspectBase.filter((o) => Number(o) !== exOrd);
        const rawPool = Array.isArray(chosen.targetNodesPool) && chosen.targetNodesPool.length ? chosen.targetNodesPool : [18];
        const poolInSuspects = rawPool.filter((o) => suspects.includes(Number(o)) && Number(o) !== exOrd);
        const pool = poolInSuspects.length ? poolInSuspects : (suspects.length ? suspects : [18]);
        const targetOrder = Number(pool[Math.floor(Math.random() * pool.length)]);
        const tNode = getNodeByOrder(targetOrder);
        const targetName = tNode ? tNode.name : `Mốc #${targetOrder}`;
        const descMap = {
            camp_north_clear: "Tín hiệu chỉ huy Vùng Đỏ đang ẩn tại một trong các cứ điểm nghi vấn.",
            camp_automatron_arc: "Dò chuỗi tín hiệu cơ giới Rust Devils xuyên Bắc Commonwealth.",
            camp_redzone_supply: "Quét 5 cứ điểm thu ≥ 250 Caps hoặc vượt 1 mốc trong bão Radstorm.",
        };
        return {
            id: chosen.id,
            name: chosen.name,
            badge: chosen.badge || "CHIẾN DỊCH",
            targetOrder,
            targetName,
            suspects,
            desc: descMap[chosen.id] || "Quét tín hiệu chỉ huy tại Vành Đai 4.",
            rewardScrap: Number(chosen.rewardScrap || 80),
            minNodes: Number(chosen.minNodes || 5),
            minCaps: Number(chosen.minCaps || 250),
            completed: false,
            claimedBonus: false,
        };
    }

    function getCampaignProgressText() {
        if (!activeRun || !activeRun.campaign) return "";
        const c = activeRun.campaign;
        if (c.completed) return `✓ HOÀN TẤT · +${c.rewardScrap} Tech Scrap`;
        const clues = Number(activeRun.bossClues || 0);
        const clueMax = Number(activeRun.bossClueMax || 3);
        const shred = getBossArmorShredPct();
        if (c.id === "camp_north_clear") {
            if (activeRun.bossConfirmed) {
                const bNode = getNodeByOrder(activeRun.bossNodeId || c.targetOrder);
                return `🎯 Đã khóa: #${padOrder2(activeRun.bossNodeId || c.targetOrder)} ${bNode ? bNode.shortName : c.targetName}${shred > 0 ? ` · -${shred}% Giáp Boss` : ""}`;
            }
            return `🔍 Manh mối: ${clues}/${clueMax} · ${(activeRun.bossSuspects || []).length} nghi vấn${shred > 0 ? ` · -${shred}% Giáp Boss` : ""}`;
        }
        if (c.id === "camp_automatron_arc") {
            const steps = (activeRun.flags.arc_auto_1 ? 1 : 0) + (activeRun.flags.arc_auto_2 ? 1 : 0) + (activeRun.flags.arc_auto_3 ? 1 : 0);
            return `Arc Automatron: ${steps}/3 · 🔍 Manh mối: ${clues}/${clueMax}`;
        }
        const clr = activeRun.clearedNonBaseOrderList.length;
        const radC = Number(activeRun.radstormClears || 0);
        return `Quét ${clr}/${c.minNodes} · ${activeRun.runCaps}/${c.minCaps} Caps · 🔍 ${clues}/${clueMax}${radC > 0 ? " · ☢️ RAD" : ""}`;
    }

    function checkCampaignCompletion() {
        if (!activeRun || !activeRun.campaign || activeRun.campaign.completed) return false;
        const c = activeRun.campaign;
        let done = false;
        if (c.id === "camp_north_clear") {
            done = Boolean(activeRun.clearedInRun && activeRun.clearedInRun[c.targetOrder]);
        } else if (c.id === "camp_automatron_arc") {
            done = Boolean(activeRun.flags && (activeRun.flags.arc_auto_3 || activeRun.flags.arc_automatron_done))
                || (activeRun.usedEncounterIds || []).includes("E23");
        } else if (c.id === "camp_redzone_supply") {
            done = (activeRun.clearedNonBaseOrderList.length >= c.minNodes && (activeRun.runCaps || 0) >= c.minCaps)
                || Number(activeRun.radstormClears || 0) >= 1;
        }
        if (done) {
            c.completed = true;
            if (!c.claimedBonus) {
                c.claimedBonus = true;
                activeRun.runTechScrap = (activeRun.runTechScrap || 0) + c.rewardScrap;
            }
            recordExpStats({ campaignsCleared: [c.id] });
            addRunLog(`🎯 HOÀN THÀNH MỤC TIÊU CHIẾN DỊCH [${c.name}]! Thưởng nóng +${c.rewardScrap} Tech Scrap — có thể Rút về Elmo chốt thưởng ngay!`);
            notify(`🎯 HOÀN THÀNH CHIẾN DỊCH: ${c.name} (+${c.rewardScrap} Tech Scrap)!`);
            return true;
        }
        return false;
    }

    function getVariantForNode(node, slotIdx) {
        const d = getExpData();
        const variants = (d && d.enemyCssVariants) || {};
        if (!node) return null;
        if (node.bossVariant && variants[node.bossVariant]) return variants[node.bossVariant];
        if (node.tier >= 4) return slotIdx === 1 ? (variants.devil || variants.quantum) : variants.cybermech;
        if (node.tier === 3) return slotIdx === 0 ? variants.cybermech : variants.gunner;
        if (node.tier === 2) return slotIdx === 1 ? variants.integrated : variants.servomech;
        return null;
    }

    function getUnlockedPerkSlugSet(snapUnits) {
        const br = getBridge();
        const set = new Set();
        const raw = (br && typeof br.getUnlockedPerks === "function") ? br.getUnlockedPerks() : [];
        raw.forEach((p) => { if (p && p.unlocked) set.add(p.slug || normalizePerkSlug(p.key)); });
        (snapUnits || []).forEach((u) => { if (u && u.perkSlug) set.add(u.perkSlug); });
        const meta = getSafeExpMeta();
        (meta.unlockedAltPerks || []).forEach((pid) => { if (pid) set.add(String(pid)); });
        const data = getExpData();
        Object.values((data && data.challengePerks) || {}).forEach((cp) => {
            if (cp && isChallengePerkUnlocked(cp, meta)) set.add(cp.slug);
        });
        if (set.size === 0) {
            set.add("gun_nut");
            set.add("inspirational");
            set.add("medic");
        }
        return set;
    }

    function getUnlockedCompIdSet(meta) {
        const data = getExpData();
        const br = getBridge();
        const raw = (meta && Array.isArray(meta.unlockedCompanions) && meta.unlockedCompanions.length)
            ? meta.unlockedCompanions.slice()
            : ["auto_mr_handy"];
        if (!raw.includes("auto_mr_handy")) raw.unshift("auto_mr_handy");
        if (br && typeof br.isDorothyUnlocked === "function" && br.isDorothyUnlocked() && !raw.includes("comp_doro")) {
            raw.push("comp_doro");
        }
        return new Set(raw.filter((id) => data && data.companions && data.companions[id] && !data.companions[id].tempOnly));
    }

    // =========================================================================
    // 0. S.P.E.C.I.A.L. MAX ĐỘI HÌNH & MODAL #perkZoomModal (z: 270)
    // =========================================================================
    function computeSquadSpecialMax(units) {
        const out = {};
        const runBonuses = (activeRun && activeRun.specialBonuses) || {};
        const xcellAdd = (activeRun && Number(activeRun.xcellStepsLeft || 0) > 0) ? 2 : 0;
        SPECIAL_COLS.forEach(({ k }) => {
            let maxVal = 0;
            let holder = "";
            (units || []).forEach((u) => {
                const sp = u && u.special;
                const v = sp && typeof sp[k] === "number" ? sp[k] : 0;
                if (v > maxVal) {
                    maxVal = v;
                    holder = u.name || "";
                }
            });
            const extra = Number(runBonuses[k] || 0) + xcellAdd;
            out[k] = { val: maxVal > 0 ? Math.min(12, maxVal + extra) : 0, holder };
        });
        return out;
    }

    function renderSpecialBarHtml(units) {
        const stats = computeSquadSpecialMax(units);
        return `
            <div class="exp-special-bar" aria-label="7 chỉ số S.P.E.C.I.A.L. cao nhất của đội hình">
                ${SPECIAL_COLS.map(({ k, full }) => {
                    const st = stats[k] || { val: 0, holder: "" };
                    const hi = st.val >= 9 ? "is-high" : "";
                    const tip = st.val > 0
                        ? `${full}: ${st.val}/10 (Cao nhất: ${st.holder})`
                        : `${full}: Chưa có T-Doll trong đội`;
                    return `
                        <div class="exp-sp-pill ${hi}" title="${esc(tip)}">
                            <span class="exp-sp-col">${k}</span>
                            <span class="exp-sp-val">${st.val || "—"}</span>
                        </div>
                    `;
                }).join("")}
            </div>
        `;
    }

    function openPerkZoomModal(rawSlug) {
        const slug = normalizePerkSlug(rawSlug);
        const modal = document.getElementById("perkZoomModal");
        const dialog = document.getElementById("perkZoomDialog");
        if (!modal || !dialog) return;

        const openWithData = (data) => {
            const pk = (data && data.perks && data.perks[slug]) || null;
            if (!pk) return;
            const pv = getPerkVisualMeta(pk);
            const hdSrc = pv.iconHd || pv.icon;
            const colName = SPECIAL_COL_MAP[pk.special_col] || pk.special_col || "SPECIAL";
            dialog.innerHTML = `
                <button type="button" class="perk-zoom-close" id="perkZoomCloseBtn" aria-label="Đóng">&times;</button>
                <div class="perk-zoom-hero">
                    <div class="perk-zoom-art">
                        <img class="vg-perk-ico perk-zoom-hd-img" src="${esc(hdSrc)}" data-fallback="${esc(pv.icon)}" alt="${esc(pv.name)}" decoding="async">
                    </div>
                    <div class="perk-zoom-meta">
                        <span class="perk-zoom-kicker">${pk.isChallengePerk ? (pv.isV2 ? "FNV CHALLENGE PERK // THỨC TỈNH V2" : "FNV CHALLENGE PERK // PIP-BOY 3000") : "VAULT GIRL UNIQUE PERK // PIP-BOY 3000"}</span>
                        <h3 class="perk-zoom-title" id="perkZoomTitle">${esc(pv.name)}</h3>
                        <div class="perk-zoom-tags">
                            <span class="perk-zoom-tag sp">${esc(pk.special_col)} · ${esc(colName)}</span>
                            <span class="perk-zoom-tag src">${esc(pk.source_game || "FO4")}</span>
                            <span class="perk-zoom-tag enc">[${esc(pk.encounter_tag || "RECON")}]</span>
                        </div>
                    </div>
                </div>
                <div class="perk-zoom-boxes">
                    <div class="perk-zoom-box">
                        <div class="perk-zoom-box-lbl">⚔️ HIỆU ỨNG CHIẾN ĐẤU</div>
                        <p>${esc(pv.desc)}</p>
                    </div>
                    <div class="perk-zoom-box is-enc">
                        <div class="perk-zoom-box-lbl">❓ AUTO-PASS TRONG RANDOM ENCOUNTER [${esc(pk.encounter_tag || "RECON")}]</div>
                        <p>${esc(pk.encounter_desc || "")}</p>
                    </div>
                    <div class="perk-zoom-box is-unlock">
                        <div class="perk-zoom-box-lbl">🔓 CÁCH MỞ KHÓA</div>
                        <p>${pk.isChallengePerk ? esc(pk.unlockHint || "Mở khóa qua Thành Tựu Challenge Fallout: New Vegas.") : (Array.isArray(pk.unlockDolls) && pk.unlockDolls.length ? `Chiêu mộ: <strong>${esc(pk.unlockDolls.join(", "))}</strong>` : "Rơi ngẫu nhiên tại màn Thưởng 3 Perk Vault Girl trong chuyến Viễn Chinh.")}</p>
                    </div>
                </div>
            `;
            const hdImgEl = dialog.querySelector(".perk-zoom-hd-img");
            if (hdImgEl) {
                hdImgEl.addEventListener("error", () => {
                    const fb = hdImgEl.getAttribute("data-fallback") || "";
                    if (fb && hdImgEl.getAttribute("src") !== fb) hdImgEl.setAttribute("src", fb);
                }, { once: true });
            }
            modal.classList.add("open");
            playUi("modal_open");
        };

        const curData = getExpData();
        if (curData) openWithData(curData);
        else ensureDataLoaded().then((d) => { if (d) openWithData(d); }).catch(() => {});
    }

    function closePerkZoomModal() {
        const modal = document.getElementById("perkZoomModal");
        if (modal && modal.classList.contains("open")) {
            modal.classList.remove("open");
            playUi("modal_close");
        }
    }

    // =========================================================================
    // 1. SẢNH BLUE ARCHIVE: HÀNG SUPPORT (#baSupportBar) + CỘT PHẢI (#patrolShell)
    // =========================================================================
    function renderBaSupportBar(supBar, data, meta, units) {
        if (!supBar) return;
        try {
            const hasData = Boolean(data && isPlainObject(data.perks) && isPlainObject(data.companions));
            const perksMap = hasData ? data.perks : {};
            const compsMap = hasData ? data.companions : {};
            if (hasData) {
                const unlockedSlugSet = getUnlockedPerkSlugSet(units);
                selectedPerkSlugs = (Array.isArray(selectedPerkSlugs) ? selectedPerkSlugs : [])
                    .filter((sl) => unlockedSlugSet.has(sl) && perksMap[sl])
                    .slice(0, 3);
                if (selectedPerkSlugs.length === 0) {
                    selectedPerkSlugs = Array.from(unlockedSlugSet).filter((sl) => perksMap[sl]).slice(0, 3);
                }

                const unlockedCompSet = getUnlockedCompIdSet(meta);
                if (!selectedCompanionId || !unlockedCompSet.has(selectedCompanionId)) {
                    selectedCompanionId = Array.from(unlockedCompSet)[0] || "";
                }
            }

            const compObj = (selectedCompanionId && compsMap[selectedCompanionId])
                ? compsMap[selectedCompanionId]
                : null;
            const compLv = compObj ? getCompanionLevel(compObj.id, meta) : 1;
            const compLabel = String((compObj && compObj.label) || "Đồng Hành").replace(/\s*\([^)]*\)/g, "");
            const compCardHtml = compObj
                ? `
                    <button type="button" class="ba-sup-card is-comp active" data-open-comp-picker="1" title="Bấm để đổi Đồng Hành Ô #5 (Lv.${compLv}${compLv >= 3 ? " MAX" : ""})">
                        <span class="ba-sup-tag">ĐỒNG HÀNH #5 · <strong class="ba-comp-lv ${compLv >= 3 ? "is-max" : ""}">Lv.${compLv}</strong></span>
                        <div class="ba-sup-body">
                            <div class="ba-sup-ava"><img src="${esc(compObj.sprite || "assets/patrol/sprites/auto_mr_handy.webp")}" alt="${esc(compLabel)}" decoding="async"></div>
                            <div class="ba-sup-meta">
                                <div class="ba-sup-name">${esc(compLabel)}</div>
                                <div class="ba-sup-sub">${esc(compObj.role || "Chi viện")}</div>
                            </div>
                        </div>
                    </button>
                `
                : `
                    <button type="button" class="ba-sup-card is-comp is-empty" data-open-comp-picker="1" title="Bấm để chọn Đồng Hành Ô #5">
                        <span class="ba-sup-tag">ĐỒNG HÀNH #5</span>
                        <div class="ba-sup-empty-in">+ Chọn Đồng Hành</div>
                    </button>
                `;

            const perkCardsHtml = [0, 1, 2].map((idx) => {
                const sl = selectedPerkSlugs[idx] || "";
                const pk = sl && perksMap[sl] ? perksMap[sl] : null;
                if (!pk) {
                    return `
                        <button type="button" class="ba-sup-card is-perk is-empty" data-open-perk-picker="1" title="Bấm mở kho 97 Perk Vault Girl (75 cơ bản · 4 Alt · 18 Challenge)">
                            <span class="ba-sup-tag">PERK #${idx + 1}</span>
                            <div class="ba-sup-empty-in">+ Chọn Perk</div>
                        </button>
                    `;
                }
                const pv = getPerkVisualMeta(pk, meta);
                return `
                    <div class="ba-sup-card is-perk active ${pk.isAltCrossover ? "is-alt-perk" : ""} ${pk.isChallengePerk ? "is-chal-perk" : ""}" data-open-perk-picker="1" role="button" tabindex="0" title="${esc(pv.name)} [${esc(pk.special_col)}] — Bấm để đổi trong kho Perk Vault Girl">
                        <span class="ba-sup-tag">PERK #${idx + 1} · ${esc(pk.special_col)}${pk.isAltCrossover ? " · ✨ALT" : (pv.isV2 ? " · ★V2" : (pk.isChallengePerk ? " · 🏆FNV" : ""))}</span>
                        <button type="button" class="exp-perk-zoom-dot" data-perk-zoom="${esc(pk.slug)}" title="Phóng to ${esc(pv.name)}" aria-label="Phóng to ${esc(pv.name)}">i</button>
                        <div class="ba-sup-body">
                            <div class="ba-sup-ava"><img class="vg-perk-ico" src="${esc(pv.icon)}" alt="${esc(pv.name)}" decoding="async"></div>
                            <div class="ba-sup-meta">
                                <div class="ba-sup-name">${esc(pv.name)}</div>
                                <div class="ba-sup-sub">[${esc(pk.encounter_tag)}]</div>
                            </div>
                        </div>
                    </div>
                `;
            }).join("");

            supBar.innerHTML = `
                <div class="ba-sup-group comp-group">${compCardHtml}</div>
                <div class="ba-sup-group perks-group">${perkCardsHtml}</div>
            `;
        } catch (err) {
            try { console.error("[ElmoPatrol] renderBaSupportBar fallback:", err); } catch (_) {}
            supBar.innerHTML = `
                <div class="ba-sup-group comp-group">
                    <button type="button" class="ba-sup-card is-comp is-empty" data-open-comp-picker="1"><span class="ba-sup-tag">ĐỒNG HÀNH #5</span><div class="ba-sup-empty-in">+ Chọn Đồng Hành</div></button>
                </div>
                <div class="ba-sup-group perks-group">
                    ${[1, 2, 3].map((i) => `<button type="button" class="ba-sup-card is-perk is-empty" data-open-perk-picker="1"><span class="ba-sup-tag">PERK #${i}</span><div class="ba-sup-empty-in">+ Chọn Perk</div></button>`).join("")}
                </div>
            `;
        }
    }

    function renderPatrolPrepPanel(shell, br, data, meta, units, canLaunch) {
        if (!shell) return;
        const clearedEverObj = isPlainObject(meta.clearedNodesEver) ? meta.clearedNodesEver : {};
        const clearedEverCount = Object.keys(clearedEverObj).filter((k) => Number(clearedEverObj[k]) > 0 && Number(k) >= 1 && Number(k) <= 29).length;
        const pct = Math.round((clearedEverCount / 29) * 100);
        const mapImg = (data && data.mapConfig && data.mapConfig.image) || "assets/ln/map/north_commonwealth.jpg";
        const upgObj = isPlainObject(meta.elmoUpgrades) ? meta.elmoUpgrades : {};
        const upgCount = Object.values(upgObj).reduce((acc, v) => acc + Math.max(0, Number(v || 0) || 0), 0);
        const seenEncCnt = (meta.stats && Array.isArray(meta.stats.seenEncounters)) ? meta.stats.seenEncounters.length : 0;
        const totalEncCnt = (data && Array.isArray(data.encountersDb)) ? data.encountersDb.length : 68;
        const techScrapVal = Math.max(0, Number(meta.techScrap || 0) || 0);
        const hasScrapAlert = techScrapVal >= 60;

        shell.innerHTML = `
            <div class="exp-prep-head">
                <h4 class="exp-prep-title">VIỄN CHINH BẮC COMMONWEALTH</h4>
                <span class="exp-prep-daily" title="Số lượt nhận Thưởng Chính hôm nay (quét tối thiểu 3 mốc để nhận)">THƯỞNG NGÀY: ${meta.dailyRunsUsed}/${meta.dailyMax}</span>
            </div>

            <div class="exp-prep-map-card ba-map-card">
                <div class="exp-prep-map-thumb">
                    <img src="${esc(mapImg)}" alt="Bản đồ Commonwealth" decoding="async">
                </div>
                <div class="exp-prep-map-meta">
                    <div class="exp-prep-map-name">Bản Đồ Commonwealth</div>
                    <div class="exp-prep-map-sub">World Map FO1/2 · 29 Địa Danh · Sương Mù Radar · Bến Caravan</div>
                    <div class="exp-prep-progress-row">
                        <div class="exp-prep-bar"><div class="exp-prep-bar-fill" style="width:${pct}%;"></div></div>
                        <span class="exp-prep-prog-txt">${clearedEverCount}/29 MỐC</span>
                    </div>
                </div>
            </div>

            <div class="exp-logistics-bar">
                <div class="exp-logistics-top">
                    <span class="exp-scrap-pill" id="expLobbyScrapChip" title="Tech Scrap tích lũy từ các chuyến Viễn Chinh — lưu trong Save Code ELMO1:">
                        ⚙️ <span class="exp-scrap-lbl">TECH SCRAP:</span> <strong>${techScrapVal.toLocaleString("vi-VN")}</strong>${hasScrapAlert ? `<span class="exp-scrap-dot" aria-label="Đủ Scrap nâng cấp"></span>` : ""}
                    </span>
                    <span class="exp-logistics-hint">${hasScrapAlert ? "✨ Đủ Scrap mua/nâng cấp" : "Lưu Save Code ELMO1:"}</span>
                </div>
                <div class="exp-lobby-tool-btns">
                    <button type="button" class="exp-logistics-open-btn" id="btnOpenExpLogistics" title="Mở Xưởng Hậu Cần Elmo (4 Kệ: Đồng Hành 4 Tầng + 3 Dinergate · Tiếp Tế · 6 Mô-đun · Vé 5★ & V2)">
                        <span>⚙️ Xưởng Hậu Cần</span><small>${upgCount}/18</small>
                    </button>
                    <button type="button" class="exp-codex-open-btn" id="btnOpenExpCodex" title="Mở Sổ Ký Ức Viễn Chinh (68 Sự kiện Bắc Commonwealth + 5 Thức Tỉnh FNV)">
                        <span>📖 Sổ Ký Ức</span><small>${seenEncCnt}/${totalEncCnt}</small>
                    </button>
                </div>
            </div>

            <div class="ba-right-special">
                <div class="exp-prep-sec-head">
                    <span class="exp-prep-sec-lbl">7 CỘT S.P.E.C.I.A.L. (MAX 4 NGƯỜI)</span>
                    <span class="exp-prep-sec-hint">Check Encounter</span>
                </div>
                ${renderSpecialBarHtml(units)}
            </div>

            <div class="ba-right-cta-wrap">
                ${(() => {
                    if (activeRun && !activeRun.extractConfirmed) {
                        const curRunNode = getNodeByOrder(activeRun.currentOrder);
                        const curRunLbl = curRunNode ? `#${padOrder2(curRunNode.order)} ${curRunNode.shortName}` : `#${padOrder2(activeRun.currentOrder || 1)}`;
                        return `
                            <button type="button" class="exp-launch-btn is-resume-run" id="btnLaunchExpedition">
                                ▶ TIẾP TỤC CHUYẾN ĐANG ĐI (${esc(curRunLbl)})
                            </button>
                            <div class="exp-maint-actions is-paused-note" id="expPausedRunHint">
                                <span class="exp-maint-tgm-tag">⏸ Đang tạm ẩn · ⚡ ${Math.max(0, Math.round(activeRun.fusionCore || 0))}% Pin · 🟡 ${Math.max(0, Math.round(activeRun.runCaps || 0))} Caps</span>
                            </div>
                        `;
                    }
                    const curSqIdx = (br && typeof br.getActiveSquadIdx === "function") ? br.getActiveSquadIdx() : 0;
                    const tgmOn = Boolean(br && typeof br.isTgmActive === "function" && br.isTgmActive());
                    const cdMap = isPlainObject(meta.squadCooldowns) ? meta.squadCooldowns : {};
                    const cdRec = isPlainObject(cdMap[String(curSqIdx)]) ? cdMap[String(curSqIdx)] : null;
                    const remainMs = cdRec ? Math.max(0, Number(cdRec.until || 0) - Date.now()) : 0;
                    const onMaint = remainMs > 0;
                    let allSq = [];
                    try {
                        allSq = (br && typeof br.getAllSquadsSummary === "function") ? (br.getAllSquadsSummary() || []) : [];
                    } catch (_) { allSq = []; }
                    const readyOther = allSq.find((s) => s && s.idx !== curSqIdx && !s.onCooldown && s.unitCount > 0)
                        || allSq.find((s) => s && s.idx !== curSqIdx && !s.onCooldown)
                        || null;
                    if (onMaint && !tgmOn) {
                        const hhmm = formatCooldownHHMM(remainMs);
                        const canRepair = techScrapVal >= SQUAD_HOT_REPAIR_COST;
                        return `
                            <button type="button" class="exp-launch-btn is-maint-locked" id="btnLaunchExpedition" disabled>
                                🔧 Đang Bảo Trì · Còn ${hhmm}
                            </button>
                            <div class="exp-maint-actions" id="expSquadMaintActions">
                                ${readyOther ? `<button type="button" class="exp-maint-btn is-switch" data-switch-ready-squad="${readyOther.idx}">🔄 Chuyển sang Đội ${readyOther.idx + 1}</button>` : ""}
                                <button type="button" class="exp-maint-btn is-repair" data-hot-repair-squad="${curSqIdx}" ${canRepair ? "" : "disabled"} title="${canRepair ? "Chi 25 Tech Scrap gỡ bảo trì ngay" : "Cần 25 Tech Scrap"}">⚙️ Sửa Nóng (-${SQUAD_HOT_REPAIR_COST} ⚙️)</button>
                            </div>
                        `;
                    }
                    const tgmMaintStrip = (onMaint && tgmOn)
                        ? `
                            <div class="exp-maint-actions is-tgm-bypass" id="expSquadMaintActions">
                                <span class="exp-maint-tgm-tag">🔓 TGM miễn bảo trì (${formatCooldownHHMM(remainMs)})</span>
                                <button type="button" class="exp-maint-btn is-repair" data-hot-repair-squad="${curSqIdx}" ${techScrapVal >= SQUAD_HOT_REPAIR_COST ? "" : "disabled"}>⚙️ Sửa Nóng (-${SQUAD_HOT_REPAIR_COST} ⚙️)</button>
                            </div>
                        `
                        : "";
                    return `
                        <button type="button" class="exp-launch-btn" id="btnLaunchExpedition" ${canLaunch ? "" : "disabled"}>
                            ${canLaunch ? "▶ MỞ BẢN ĐỒ VIỄN CHINH" : "CẦN XẾP ÍT NHẤT 1 T-DOLL"}
                        </button>
                        ${tgmMaintStrip}
                    `;
                })()}
            </div>
        `;
    }

    function renderPrepShell() {
        const shell = document.getElementById("patrolShell");
        const supBar = document.getElementById("baSupportBar");
        const br = getBridge();
        if (!shell || !br) return;

        let units = [];
        try {
            const snap = br.getSquadSnapshot();
            units = (snap && Array.isArray(snap.units) ? snap.units : []).filter((u) => u && !NON_COMBAT_IDS.has(u.dollId));
        } catch (_) {
            units = [];
        }
        const canLaunch = units.length > 0;
        const meta = loadExpMeta();
        const data = getExpData();

        if (!data) {
            shell.innerHTML = `
                <div class="exp-prep-head"><h4 class="exp-prep-title">VIỄN CHINH COMMONWEALTH</h4></div>
                <div style="padding:18px 8px;color:#94a3b8;font-size:12px;">Đang nạp dữ liệu Bản Đồ 29 Địa Danh...</div>
                <button type="button" class="exp-launch-btn" id="btnLaunchExpedition" ${canLaunch ? "" : "disabled"}>${canLaunch ? "▶ MỞ BẢN ĐỒ VIỄN CHINH" : "CẦN XẾP ÍT NHẤT 1 T-DOLL"}</button>
            `;
            renderBaSupportBar(supBar, null, meta, units);
            ensureDataLoaded()
                .then((loaded) => { if (loaded) renderPrepShell(); })
                .catch((err) => { try { console.error("[ElmoPatrol] ensureDataLoaded failed:", err); } catch (_) {} });
            return;
        }

        try {
            renderBaSupportBar(supBar, data, meta, units);
            renderPatrolPrepPanel(shell, br, data, meta, units, canLaunch);
        } catch (err) {
            try { console.error("[ElmoPatrol] renderPrepShell fallback:", err); } catch (_) {}
            const safeMeta = sanitizeExpMeta(null);
            renderBaSupportBar(supBar, data, safeMeta, units);
            renderPatrolPrepPanel(shell, br, data, safeMeta, units, canLaunch);
        }
    }

    // =========================================================================
    // 1.5. 2 MODAL CHỌN MỚI: #perkPickerModal & #companionPickerModal (z: 255)
    // =========================================================================
    function openPerkPickerModal(opts = {}) {
        const modal = document.getElementById("perkPickerModal");
        if (!modal) return;
        const openNow = () => {
            perkPickerBrowseOnly = Boolean(opts && opts.browseOnly);
            perkPickerColFilter = "ALL";
            const srch = document.getElementById("perkPickerSearch");
            if (srch) srch.value = "";
            renderPerkPickerModal();
            modal.classList.add("open");
            playUi("modal_open");
        };
        if (getExpData()) openNow();
        else ensureDataLoaded().then((d) => { if (d) openNow(); }).catch(() => {});
    }

    function renderPerkPickerModal() {
        const data = getExpData();
        const br = getBridge();
        const tabsEl = document.getElementById("perkPickerTabs");
        const gridEl = document.getElementById("perkPickerGrid");
        const cntEl = document.getElementById("perkPickerCount");
        const titleEl = document.getElementById("perkPickerTitle");
        const srchEl = document.getElementById("perkPickerSearch");
        if (!data || !tabsEl || !gridEl) return;

        const snap = br ? br.getSquadSnapshot() : { units: [] };
        const meta = getSafeExpMeta();
        const unlockedSet = getUnlockedPerkSlugSet(snap.units || []);
        const seenAltSet = new Set(meta.seenAltPerks || []);
        const unlockedAltSet = new Set(meta.unlockedAltPerks || []);
        const q = String((srchEl && srchEl.value) || "").trim().toLowerCase();

        const kickerEl = document.querySelector("#perkPickerModal .exp-picker-kicker");
        const allCatalogCount = Object.keys(data.perks || {}).length;
        const altCatalogCount = Object.values(data.perks || {}).filter((p) => p.isAltCrossover).length;
        const chalCatalogCount = Object.values(data.perks || {}).filter((p) => p.isChallengePerk).length;
        const baseCatalogCount = allCatalogCount - altCatalogCount - chalCatalogCount;
        if (kickerEl) {
            kickerEl.textContent = `PIP-BOY 3000 // KHO ${allCatalogCount} PERK VAULT GIRL (${baseCatalogCount} CƠ BẢN · ${altCatalogCount} ALT · ${chalCatalogCount} CHALLENGE)`;
        }
        if (titleEl) {
            titleEl.textContent = perkPickerBrowseOnly ? `📖 TRA CỨU ${allCatalogCount} PERK VAULT GIRL` : "CHỌN 3 PERK CHỈ HUY";
        }
        if (cntEl) {
            cntEl.textContent = perkPickerBrowseOnly ? "CHẾ ĐỘ TRA CỨU · BẤM THẺ XEM HD" : `ĐÃ GẮN: ${selectedPerkSlugs.length}/3`;
        }

        const allPerks = Object.values(data.perks || {}).filter((p) => !p.encounterOnly || p.isAltCrossover || p.isChallengePerk);
        const unlockedCount = allPerks.filter((p) => unlockedSet.has(p.slug)).length;
        const colTabs = [
            { k: "ALL", lbl: `Tất cả (${allPerks.length})`, sp: false },
            { k: "UNLOCKED", lbl: `Đã mở (${unlockedCount})`, sp: false },
            { k: "CHALLENGE", lbl: `🏆 Challenge (${chalCatalogCount})`, sp: false },
            { k: "ALT", lbl: `✨ ALT (${altCatalogCount})`, sp: false },
            ...SPECIAL_COLS.map((c) => ({ k: c.k, lbl: c.k, sp: true })),
        ];
        tabsEl.innerHTML = colTabs.map((t) => `
            <button type="button" class="exp-ptab ${t.sp ? "has-sp-ico" : ""} ${perkPickerColFilter === t.k ? "active" : ""}" data-perk-col-filter="${esc(t.k)}">${t.sp ? `<img class="exp-ptab-sp-ico" src="${esc(getSpecialIcon(t.k))}" alt="" aria-hidden="true" decoding="async">` : ""}<span>${esc(t.lbl)}</span></button>
        `).join("");

        let list = allPerks.slice();
        if (perkPickerColFilter === "UNLOCKED") {
            list = list.filter((p) => unlockedSet.has(p.slug));
        } else if (perkPickerColFilter === "CHALLENGE") {
            list = list.filter((p) => Boolean(p.isChallengePerk));
        } else if (perkPickerColFilter === "ALT") {
            list = list.filter((p) => Boolean(p.isAltCrossover));
        } else if (perkPickerColFilter !== "ALL") {
            list = list.filter((p) => String(p.special_col || "").toUpperCase() === perkPickerColFilter);
        }
        if (q) {
            list = list.filter((p) => {
                const dollsStr = Array.isArray(p.unlockDolls) ? p.unlockDolls.join(" ") : "";
                return `${p.name} ${p.v2Name || ""} ${p.combat_desc || ""} ${p.v2CombatDesc || ""} ${p.encounter_tag || ""} ${p.special_col || ""} ${dollsStr} ${p.altOrigin || ""}`.toLowerCase().includes(q);
            });
        }
        list.sort((a, b) => {
            const aScore = selectedPerkSlugs.includes(a.slug) ? 3 : (unlockedSet.has(a.slug) ? (a.isAltCrossover || a.isChallengePerk ? 2 : 1) : 0);
            const bScore = selectedPerkSlugs.includes(b.slug) ? 3 : (unlockedSet.has(b.slug) ? (b.isAltCrossover || b.isChallengePerk ? 2 : 1) : 0);
            return (bScore - aScore) || a.name.localeCompare(b.name);
        });

        if (!list.length) {
            gridEl.innerHTML = `<div style="grid-column:1/-1;padding:28px;text-align:center;color:#94a3b8;">Không tìm thấy Perk Vault Girl phù hợp.</div>`;
            return;
        }

        gridEl.innerHTML = list.map((pk) => {
            const isAlt = Boolean(pk.isAltCrossover);
            const isChal = Boolean(pk.isChallengePerk);
            const isUnl = isAlt ? unlockedAltSet.has(pk.slug) : (isChal ? isChallengePerkUnlocked(pk, meta) : unlockedSet.has(pk.slug));
            const isSel = selectedPerkSlugs.includes(pk.slug);
            const pv = getPerkVisualMeta(pk, meta);
            const uDolls = Array.isArray(pk.unlockDolls) ? pk.unlockDolls : [];
            let lockLabel = "";
            let lockTitle = "";
            if (isAlt && !isUnl) {
                const seen = seenAltSet.has(pk.slug);
                lockLabel = seen ? "🔓 Giải mã 150 Scrap (Kệ 4)" : "🔒 Gặp ở Sự kiện ẩn · Xưởng Kệ 4";
                lockTitle = seen
                    ? "Đã gặp trong chuyến đi! Mở Xưởng Hậu Cần ➔ Kệ 4 Đặc Quyền chi 150 Tech Scrap để giải mã vĩnh viễn."
                    : `Kích hoạt trong ${pk.altOrigin || "Sự kiện Crossover ẩn"} rồi giải mã tại Xưởng Hậu Cần Kệ 4 (150 Tech Scrap).`;
            } else if (isChal && !isUnl) {
                lockLabel = "🔒 Thành Tựu Challenge FNV";
                lockTitle = pk.unlockHint || "Mở khóa qua Thành Tựu Challenge Fallout: New Vegas.";
            } else {
                lockLabel = uDolls.length === 1
                    ? `🔒 Chiêu mộ ${uDolls[0]}`
                    : (uDolls.length > 1 ? `🔒 Chiêu mộ ${uDolls[0]} +${uDolls.length - 1}` : "🔒 Thưởng Viễn Chinh");
                lockTitle = uDolls.length
                    ? `Chiêu mộ để mở khóa: ${uDolls.join(", ")}`
                    : "Mở tạm trong Thưởng 3 Perk Vault Girl khi Viễn Chinh";
            }
            return `
                <div class="exp-ppick-card ${isSel ? "active" : ""} ${isUnl ? "" : "locked"} ${isAlt ? "is-alt" : ""} ${isChal ? "is-chal" : ""}" data-pick-perk-slug="${esc(pk.slug)}" data-pick-perk-unlocked="${isUnl ? "1" : "0"}" data-unlock-hint="${esc(lockTitle)}" role="button" tabindex="${isUnl ? "0" : "-1"}">
                    <button type="button" class="exp-perk-zoom-dot" data-perk-zoom="${esc(pk.slug)}" title="Phóng to ${esc(pv.name)}" aria-label="Phóng to ${esc(pv.name)}">i</button>
                    <div class="exp-ppick-top">
                        <div class="exp-ppick-ico"><img class="vg-perk-ico ${isUnl ? "" : "is-locked"}" src="${esc(pv.icon)}" alt="${esc(pv.name)}" decoding="async"></div>
                        <div class="exp-ppick-head">
                            <div class="exp-ppick-name">${esc(pv.name)}</div>
                            <div class="exp-ppick-tags">
                                <span class="perk-zoom-tag sp">${esc(pk.special_col)}</span>
                                <span class="perk-zoom-tag enc">[${esc(pk.encounter_tag)}]</span>
                                ${isAlt ? `<span class="exp-ppick-alt">✨ ALT</span>` : ""}
                                ${isChal ? `<span class="exp-ppick-chal">${pv.isV2 ? "★ FNV V2" : "🏆 FNV"}</span>` : ""}
                                ${isSel ? `<span class="exp-ppick-eq">✓ ĐANG GẮN</span>` : (!isUnl ? `<span class="exp-ppick-lock" title="${esc(lockTitle)}">${esc(lockLabel)}</span>` : "")}
                            </div>
                        </div>
                    </div>
                    <div class="exp-ppick-desc">${esc(pv.desc)}</div>
                </div>
            `;
        }).join("");
    }

    function openCompanionPickerModal() {
        const modal = document.getElementById("companionPickerModal");
        if (!modal) return;
        const openNow = () => {
            compPickerCatFilter = "ALL";
            renderCompanionPickerModal();
            modal.classList.add("open");
            playUi("modal_open");
        };
        if (getExpData()) openNow();
        else ensureDataLoaded().then((d) => { if (d) openNow(); }).catch(() => {});
    }

    function classifyCompanionCat(comp) {
        const tier = String((comp && comp.tier) || "").toLowerCase();
        const id = String((comp && comp.id) || "").toLowerCase();
        if (tier === "tier1_elmo" || id === "auto_mr_handy" || id.startsWith("gfl2_")) return "TIER1";
        if (tier === "tier2_automatron" || id.startsWith("auto_")) return "TIER2";
        if (tier === "tier4_wild" || id.startsWith("temp_")) return "TIER4";
        return "TIER3";
    }

    function renderCompanionPickerModal() {
        const data = getExpData();
        const tabsEl = document.getElementById("compPickerTabs");
        const gridEl = document.getElementById("compPickerGrid");
        if (!data || !tabsEl || !gridEl) return;

        const meta = getSafeExpMeta();
        const unlockedSet = getUnlockedCompIdSet(meta);
        const salvFlags = meta.salvagedFlags || {};

        const cats = [
            { k: "ALL", lbl: "Tất cả (Ô #5)" },
            { k: "TIER1", lbl: "Tầng 1 · Elmo" },
            { k: "TIER2", lbl: "Tầng 2 · Automatron" },
            { k: "TIER3", lbl: "Tầng 3 · Độc Bản" },
        ];
        tabsEl.innerHTML = cats.map((c) => `
            <button type="button" class="exp-ptab ${compPickerCatFilter === c.k ? "active" : ""}" data-comp-cat-filter="${esc(c.k)}">${esc(c.lbl)}</button>
        `).join("") + `<button type="button" class="exp-ptab is-logistics-jump" data-open-logistics="companions">⚙️ Mở Xưởng Hậu Cần (${Number(meta.techScrap || 0)} Scrap)</button>`;

        let list = Object.values(data.companions || {}).filter((c) => !c.tempOnly && classifyCompanionCat(c) !== "TIER4");
        if (compPickerCatFilter !== "ALL") {
            list = list.filter((c) => classifyCompanionCat(c) === compPickerCatFilter);
        }
        const tierOrder = { TIER1: 1, TIER2: 2, TIER3: 3 };
        list.sort((a, b) => {
            const aS = (selectedCompanionId === a.id ? 2 : (unlockedSet.has(a.id) ? 1 : 0));
            const bS = (selectedCompanionId === b.id ? 2 : (unlockedSet.has(b.id) ? 1 : 0));
            const aT = tierOrder[classifyCompanionCat(a)] || 9;
            const bT = tierOrder[classifyCompanionCat(b)] || 9;
            return (bS - aS) || (aT - bT) || a.label.localeCompare(b.label);
        });

        const noneCard = `
            <button type="button" class="exp-cpick-card ${selectedCompanionId === "" ? "active" : ""}" data-pick-comp-id="">
                <div class="exp-cpick-art"><span style="font-size:28px;color:#64748b;font-weight:800;">&mdash;</span></div>
                <div class="exp-cpick-name">Không mang</div>
                <div class="exp-cpick-role">Xuất kích thuần 4 T-Doll</div>
                <span class="exp-cpick-badge ${selectedCompanionId === "" ? "eq" : "ok"}">${selectedCompanionId === "" ? "✓ ĐANG CHỌN" : "Chọn"}</span>
            </button>
        `;

        const catBadgeMap = { TIER1: "T1 · ELMO", TIER2: "T2 · AUTO", TIER3: "T3 · ĐỘC BẢN" };
        gridEl.innerHTML = noneCard + list.map((c) => {
            const isUnl = unlockedSet.has(c.id);
            const isSel = selectedCompanionId === c.id;
            const catK = classifyCompanionCat(c);
            const catLbl = catBadgeMap[catK] || "ĐỒNG HÀNH";
            const lv = getCompanionLevel(c.id, meta);
            const bonusPct = (lv - 1) * 25;
            const spec = findLogisticsCompSpec(c.id);
            const reqFlag = (spec && spec.reqFlag) || c.reqFlag || "";
            const hasFlag = !reqFlag || Boolean(salvFlags[reqFlag]);
            const cost = spec ? spec.cost : Number(c.costScrap || 0);
            let lockText = c.unlockHint || "🔒 Mở tại Xưởng Hậu Cần";
            if (!isUnl) {
                if (c.achievementOnly) {
                    lockText = "🔒 Thành Tựu 5★ Doro";
                } else if (reqFlag && !hasFlag) {
                    lockText = `🔒 Cần ${LOGISTICS_FLAG_LABELS[reqFlag] || reqFlag}`;
                } else if (cost > 0) {
                    lockText = `🔓 Đủ cờ · Mở ${cost} Scrap ở Xưởng`;
                }
            }
            return `
                <button type="button" class="exp-cpick-card ${isSel ? "active" : ""} ${isUnl ? "" : "locked"}" data-pick-comp-id="${esc(c.id)}" title="${esc(isUnl ? `${c.label} Lv.${lv} (${bonusPct > 0 ? `+${bonusPct}% HP & ATK` : "Cơ bản"})` : (c.unlockHint || lockText))}" ${isUnl ? "" : "disabled"}>
                    <span class="exp-cpick-cat">${esc(catLbl)}</span>
                    ${isUnl ? `<span class="exp-cpick-lv ${lv >= 3 ? "is-max" : ""}">Lv.${lv}${lv >= 3 ? " MAX" : ""}</span>` : ""}
                    <div class="exp-cpick-art"><img src="${esc(c.sprite)}" alt="${esc(c.label)}" decoding="async"></div>
                    <div class="exp-cpick-name">${esc(c.label.replace(/\s*\([^)]*\)/g, ""))}</div>
                    <div class="exp-cpick-role">${esc(c.role || c.tierTag || "Đồng Hành")}${isUnl && bonusPct > 0 ? ` · +${bonusPct}%` : ""}</div>
                    <span class="exp-cpick-badge ${isSel ? "eq" : (isUnl ? "ok" : "lock")}">${isSel ? "✓ ĐANG CHỌN" : (isUnl ? "Chọn Ô #5" : esc(lockText))}</span>
                </button>
            `;
        }).join("") + `
            <div class="exp-cpick-tier4-note">
                🐾 <strong>Tầng 4 — Thú Hoang Đất Hoang:</strong> Chuột Chũi, Chó Hoang &amp; Gấu Yao Guai chỉ thuần phục tạm khi giải cứu thú hoang (ô Chi Viện), không mở cố định ở Ô #5.
            </div>
        `;
    }

    // =========================================================================
    // 1.6. MODAL XƯỞNG HẬU CẦN ELMO (#expLogisticsModal, z: 256 — 4 KỆ TECH SCRAP)
    // =========================================================================
    function openLogisticsModal(defaultTab) {
        const modal = document.getElementById("expLogisticsModal");
        if (!modal) return;
        const openNow = () => {
            if (defaultTab && ["companions", "supplies", "upgrades", "special"].includes(defaultTab)) {
                logisticsActiveTab = defaultTab;
            }
            renderLogisticsModal();
            modal.classList.add("open");
            playUi("modal_open");
        };
        if (getExpData()) openNow();
        else ensureDataLoaded().then((d) => { if (d) openNow(); }).catch(() => {});
    }

    function closeLogisticsModal() {
        const modal = document.getElementById("expLogisticsModal");
        if (modal && modal.classList.contains("open")) {
            modal.classList.remove("open");
            playUi("modal_close");
            return true;
        }
        return false;
    }

    function renderLogisticsModal() {
        const modal = document.getElementById("expLogisticsModal");
        const bodyEl = document.getElementById("expLogisticsBody");
        const tabsEl = document.getElementById("expLogisticsTabs");
        const scrapValEl = document.getElementById("expLogScrapVal");
        const data = getExpData();
        if (!modal || !bodyEl || !data) return;

        const meta = getSafeExpMeta();
        const curScrap = Number(meta.techScrap || 0);
        if (scrapValEl) scrapValEl.textContent = curScrap.toLocaleString("vi-VN");
        if (tabsEl) {
            tabsEl.querySelectorAll("[data-log-tab]").forEach((btn) => {
                const isAct = btn.dataset.logTab === logisticsActiveTab;
                btn.classList.toggle("active", isAct);
                btn.setAttribute("aria-selected", isAct ? "true" : "false");
            });
        }

        const unlockedCompSet = getUnlockedCompIdSet(meta);
        const salvFlags = meta.salvagedFlags || {};

        // --- KỆ 1: XƯỞNG ĐỒNG HÀNH 4 TẦNG + NÂNG CẤP LV.1–LV.3 ---
        if (logisticsActiveTab === "companions") {
            const sectionsHtml = LOGISTICS_COMP_TIERS.map((tier) => {
                const cardsHtml = tier.items.map((spec) => {
                    const c = (data.companions && data.companions[spec.id]) || null;
                    if (!c) return "";
                    const isUnl = unlockedCompSet.has(c.id);
                    const lv = getCompanionLevel(c.id, meta);
                    const bonusPct = (lv - 1) * 25;
                    const hasFlag = !spec.reqFlag || Boolean(salvFlags[spec.reqFlag]);
                    const nextUpgCost = LOGISTICS_COMP_UPGRADE_COSTS[lv] || 0;
                    const canBuy = !isUnl && hasFlag && curScrap >= spec.cost;
                    const canUpg = isUnl && lv < 3 && curScrap >= nextUpgCost;
                    const isEquipped = selectedCompanionId === c.id;

                    let statusPill = "";
                    let actionHtml = "";
                    if (isUnl) {
                        const lvStatLabel = lv <= 1 ? "Cơ bản" : `+${bonusPct}%`;
                        statusPill = `<span class="exp-log-lv-pill ${lv >= 3 ? "is-max" : ""}">Lv.${lv}${lv >= 3 ? " MAX" : ""} · ${lvStatLabel}</span>`;
                        actionHtml = `
                            <div class="exp-log-card-actions">
                                ${lv < 3
                                    ? `<button type="button" class="exp-log-btn is-upgrade" data-log-act="upgrade_comp" data-log-id="${esc(c.id)}" data-log-cost="${nextUpgCost}" ${canUpg ? "" : "disabled"}>▲ Lên Lv.${lv + 1} (${nextUpgCost} ⚙️)</button>`
                                    : `<span class="exp-log-max-tag">★ ĐẠT TỐI ĐA Lv.3</span>`}
                                <button type="button" class="exp-log-btn is-equip ${isEquipped ? "active" : ""}" data-log-act="equip_comp" data-log-id="${esc(c.id)}">${isEquipped ? "✓ Ô #5" : "Gắn Ô #5"}</button>
                            </div>
                        `;
                    } else if (!hasFlag) {
                        statusPill = `<span class="exp-log-lock-pill">🔒 CHƯA ĐỦ ĐIỀU KIỆN</span>`;
                        actionHtml = `
                            <div class="exp-log-req-hint">Cần: <strong>${esc(LOGISTICS_FLAG_LABELS[spec.reqFlag] || spec.reqFlag)}</strong></div>
                            <button type="button" class="exp-log-btn" disabled>🔒 Khóa (${spec.cost} ⚙️)</button>
                        `;
                    } else {
                        const verb = tier.tierKey === "tier1_elmo" ? "Mua ngay" : (tier.tierKey === "tier2_automatron" ? "Phục chế" : "Kích hoạt");
                        statusPill = `<span class="exp-log-ready-pill">✓ SẴN SÀNG</span>`;
                        actionHtml = `
                            ${spec.reqFlag ? `<div class="exp-log-req-hint is-ok">✓ Đã thu: ${esc(LOGISTICS_FLAG_LABELS[spec.reqFlag] || spec.reqFlag)}</div>` : ""}
                            <button type="button" class="exp-log-btn is-buy" data-log-act="unlock_comp" data-log-id="${esc(c.id)}" data-log-cost="${spec.cost}" ${canBuy ? "" : "disabled"}>⚙️ ${verb} (${spec.cost} Scrap)</button>
                        `;
                    }

                    return `
                        <div class="exp-log-comp-card ${isUnl ? "is-unlocked" : (!hasFlag ? "is-locked" : "is-ready")}" data-comp-card="${esc(c.id)}">
                            <div class="exp-log-comp-top">
                                <div class="exp-log-comp-art"><img src="${esc(c.sprite)}" alt="${esc(c.label)}" decoding="async"></div>
                                <div class="exp-log-comp-info">
                                    <div class="exp-log-comp-name">${esc(c.label.replace(/\s*\([^)]*\)/g, ""))}</div>
                                    <div class="exp-log-comp-role">${esc(c.role || "")}</div>
                                    ${statusPill}
                                </div>
                            </div>
                            <div class="exp-log-comp-desc">${esc(spec.effectDesc || c.desc || "")}</div>
                            ${actionHtml}
                        </div>
                    `;
                }).join("");

                return `
                    <section class="exp-log-section">
                        <div class="exp-log-sec-head">
                            <h4>${esc(tier.title)}</h4>
                            <span>${esc(tier.subtitle)}</span>
                        </div>
                        <div class="exp-log-comp-grid">${cardsHtml}</div>
                    </section>
                `;
            }).join("");

            const wildCards = ["temp_molerat", "temp_mongrel", "temp_yaoguai"]
                .map((id) => data.companions && data.companions[id])
                .filter(Boolean)
                .map((w) => `
                    <div class="exp-log-wild-chip">
                        <img src="${esc(w.sprite)}" alt="${esc(w.label)}" decoding="async">
                        <div><strong>${esc(w.label)}</strong><small>Chỉ thuần phục tạm khi giải cứu thú hoang</small></div>
                    </div>
                `).join("");

            bodyEl.innerHTML = sectionsHtml + `
                <section class="exp-log-section is-tier4">
                    <div class="exp-log-sec-head">
                        <h4>🐾 Tầng 4 — Thú Hoang Đất Hoang</h4>
                        <span>Chỉ thuần phục tạm khi giải cứu thú hoang vào ô Chi Viện — không bán cố định tại Xưởng</span>
                    </div>
                    <div class="exp-log-wild-row">${wildCards}</div>
                </section>
            `;
            return;
        }

        // --- KỆ 2: TIẾP TẾ GACHA & XƯỞNG CHẾ TẠO (GIỚI HẠN TUẦN ISO / THÁNG) ---
        if (logisticsActiveTab === "supplies") {
            const weeklyMap = (meta.logisticsPurchases && meta.logisticsPurchases.weekly && meta.logisticsPurchases.weekly[meta.weekKey]) || {};
            const monthlyMap = (meta.logisticsPurchases && meta.logisticsPurchases.monthly && meta.logisticsPurchases.monthly[meta.monthKey]) || {};
            const cardsHtml = LOGISTICS_SUPPLIES.map((it) => {
                const used = it.period === "monthly" ? Number(monthlyMap[it.id] || 0) : Number(weeklyMap[it.id] || 0);
                const rem = Math.max(0, it.maxQty - used);
                const canBuy = rem > 0 && curScrap >= it.cost;
                const periodLbl = it.period === "monthly" ? `Tháng (${meta.monthKey})` : `Tuần (${meta.weekKey})`;
                return `
                    <div class="exp-log-supply-card ${rem <= 0 ? "is-soldout" : ""} ${it.period === "monthly" ? "is-monthly" : ""}" data-supply-id="${esc(it.id)}">
                        <div class="exp-log-sup-ico"><img src="${esc(it.icon)}" alt="${esc(it.name)}" decoding="async"></div>
                        <div class="exp-log-sup-meta">
                            <div class="exp-log-sup-name">${esc(it.name)}</div>
                            <div class="exp-log-sup-desc">${esc(it.desc)}</div>
                            <div class="exp-log-sup-limit">${esc(periodLbl)} · Còn <strong>${rem}/${it.maxQty}</strong></div>
                        </div>
                        <button type="button" class="exp-log-btn is-buy" data-log-act="buy_supply" data-log-id="${esc(it.id)}" ${canBuy ? "" : "disabled"}>
                            ${rem <= 0 ? "✓ Đã hết lượt" : `⚙️ Đổi (${it.cost} Scrap)`}
                        </button>
                    </div>
                `;
            }).join("");

            bodyEl.innerHTML = `
                <section class="exp-log-section">
                    <div class="exp-log-sec-head">
                        <h4>🎫 Tiếp Tế Gacha &amp; Xưởng Chế Tạo Doll</h4>
                        <span>Tự động reset theo Tuần ISO (<code>${esc(meta.weekKey)}</code>) &amp; Tháng (<code>${esc(meta.monthKey)}</code>) · Cộng trực tiếp lên HUD Gacha</span>
                    </div>
                    <div class="exp-log-supply-grid">${cardsHtml}</div>
                </section>
            `;
            return;
        }

        // --- KỆ 3: 6 MÔ-ĐUN NÂNG CẤP TÀU ELMO VĨNH VIỄN (LV.0 ➔ LV.3) ---
        if (logisticsActiveTab === "upgrades") {
            const upgMap = meta.elmoUpgrades || {};
            const cardsHtml = LOGISTICS_ELMO_UPGRADES.map((m) => {
                const lv = Math.max(0, Math.min(3, Number(upgMap[m.id] || 0)));
                const nextCost = lv < 3 ? LOGISTICS_ELMO_UPGRADE_COSTS[lv] : 0;
                const canUpg = lv < 3 && curScrap >= nextCost;
                const pips = [1, 2, 3].map((step) => `
                    <div class="exp-log-mod-step ${lv >= step ? "is-on" : ""}">
                        <span class="step-lv">Lv.${step}</span>
                        <span class="step-val">${esc(m.levels[step])}</span>
                    </div>
                `).join("");
                return `
                    <div class="exp-log-mod-card ${lv >= 3 ? "is-max" : ""}" data-mod-id="${esc(m.id)}">
                        <div class="exp-log-mod-head">
                            <span class="exp-log-mod-ico">${m.icon}</span>
                            <div class="exp-log-mod-titles">
                                <div class="exp-log-mod-name">${esc(m.name)}</div>
                                <div class="exp-log-mod-cur">Hiện tại: <strong>Lv.${lv}/3 — ${esc(m.levels[lv])}</strong></div>
                            </div>
                        </div>
                        <div class="exp-log-mod-desc">${esc(m.desc)}</div>
                        <div class="exp-log-mod-steps">${pips}</div>
                        ${lv < 3
                            ? `<button type="button" class="exp-log-btn is-upgrade" data-log-act="upgrade_module" data-log-id="${esc(m.id)}" data-log-cost="${nextCost}" ${canUpg ? "" : "disabled"}>🛠️ Nâng lên Lv.${lv + 1} (${nextCost} Tech Scrap)</button>`
                            : `<div class="exp-log-max-tag">★ ĐÃ NÂNG TỐI ĐA LV.3</div>`}
                    </div>
                `;
            }).join("");

            bodyEl.innerHTML = `
                <section class="exp-log-section">
                    <div class="exp-log-sec-head">
                        <h4>🛠️ 6 Mô-đun Nâng Cấp Tàu MBV Elmo Vĩnh Viễn (Lv.0 ➔ Lv.3)</h4>
                        <span>Giá: 60 ➔ 120 ➔ 200 Tech Scrap · Áp dụng ngay khi khởi tạo chuyến Viễn Chinh mới</span>
                    </div>
                    <div class="exp-log-mod-grid">${cardsHtml}</div>
                </section>
            `;
            return;
        }

        // --- KỆ 4: MỐC ĐẶC QUYỀN — VÉ CHỌN ĐẶC BIỆT 5★ TỰ DO + GIẢI MÃ 4 PERK ALT CROSSOVER ---
        const monthlyMap = (meta.logisticsPurchases && meta.logisticsPurchases.monthly && meta.logisticsPurchases.monthly[meta.monthKey]) || {};
        const special5Used = Number(monthlyMap.special_5_selector || 0) >= 1;
        const canUseSpecial5 = !special5Used && curScrap >= LOGISTICS_SPECIAL5_COST;
        const seenAlts = new Set(meta.seenAltPerks || []);
        const unlockedAlts = new Set(meta.unlockedAltPerks || []);
        const awakenedSet = new Set(meta.awakenedChallenges || []);
        const unlockedV2Set = new Set(meta.unlockedV2Challenges || []);

        const v2CardsHtml = V2_AWAKEN_CHALLENGE_IDS.map((cid) => {
            const pk = (data.perks && data.perks[cid]) || null;
            if (!pk) return "";
            const isV2Perm = unlockedV2Set.has(cid);
            const isAwakened = awakenedSet.has(cid);
            const canBuyV2 = !isV2Perm && isAwakened && curScrap >= LOGISTICS_V2_UNLOCK_COST;
            return `
                <div class="exp-log-alt-card is-v2-chal ${isV2Perm ? "is-unlocked" : (isAwakened ? "is-ready" : "is-locked")}" data-v2-chal-id="${esc(cid)}">
                    <div class="exp-log-alt-top">
                        <div class="exp-log-alt-ico"><img class="vg-perk-ico ${isV2Perm || isAwakened ? "" : "is-locked"}" src="${esc(pk.v2Icon || pk.icon)}" alt="${esc(pk.v2Name || pk.name)}" decoding="async"></div>
                        <div class="exp-log-alt-meta">
                            <div class="exp-log-alt-name">${esc(pk.v2Name || pk.name)}</div>
                            <div class="exp-log-alt-origin">Challenge FNV V1 ➔ V2 · [${esc(pk.special_col)}]</div>
                        </div>
                    </div>
                    <div class="exp-log-alt-desc">${esc(pk.v2CombatDesc || pk.combat_desc || "")}</div>
                    ${isV2Perm
                        ? `<div class="exp-log-max-tag is-alt-done">★ ĐÃ NÂNG V2 VĨNH VIỄN — GẮN TẠI SẢNH</div>`
                        : (isAwakened
                            ? `<button type="button" class="exp-log-btn is-buy" data-log-act="unlock_v2_chal" data-log-id="${esc(cid)}" ${canBuyV2 ? "" : "disabled"}>✨ Nâng Cấp Vĩnh Viễn Bản V2 (${LOGISTICS_V2_UNLOCK_COST} Tech Scrap)</button>`
                            : `<div class="exp-log-req-hint">🔒 Mang ${esc(pk.name)} vào chuyến &amp; vượt màn Thức Tỉnh ẩn để mở nâng cấp V2 (${LOGISTICS_V2_UNLOCK_COST} ⚙️)</div>`)}
                </div>
            `;
        }).join("");

        const altCardsHtml = LOGISTICS_ALT_PERK_IDS.map((entry) => {
            const pk = (data.perks && data.perks[entry.id]) || null;
            if (!pk) return "";
            const isUnl = unlockedAlts.has(entry.id);
            const isSeen = seenAlts.has(entry.id);
            const canUnlock = !isUnl && isSeen && curScrap >= LOGISTICS_ALT_UNLOCK_COST;
            return `
                <div class="exp-log-alt-card ${isUnl ? "is-unlocked" : (isSeen ? "is-ready" : "is-locked")}" data-alt-perk-id="${esc(entry.id)}">
                    <div class="exp-log-alt-top">
                        <div class="exp-log-alt-ico"><img class="vg-perk-ico ${isUnl || isSeen ? "" : "is-locked"}" src="${esc(pk.icon)}" alt="${esc(pk.name)}" decoding="async"></div>
                        <div class="exp-log-alt-meta">
                            <div class="exp-log-alt-name">${esc(pk.name)}</div>
                            <div class="exp-log-alt-origin">${esc(entry.origin)} · [${esc(pk.special_col)}]</div>
                        </div>
                        <button type="button" class="exp-perk-zoom-dot" data-perk-zoom="${esc(pk.slug)}" title="Phóng to ${esc(pk.name)}">i</button>
                    </div>
                    <div class="exp-log-alt-desc">${esc(pk.combat_desc || "")}</div>
                    ${isUnl
                        ? `<div class="exp-log-max-tag is-alt-done">✓ ĐÃ GIẢI MÃ VĨNH VIỄN — CHỌN GẮN TẠI SẢNH</div>`
                        : (isSeen
                            ? `<button type="button" class="exp-log-btn is-buy" data-log-act="unlock_alt_perk" data-log-id="${esc(entry.id)}" ${canUnlock ? "" : "disabled"}>🔓 Giải Mã Vĩnh Viễn (${LOGISTICS_ALT_UNLOCK_COST} Tech Scrap)</button>`
                            : `<div class="exp-log-req-hint">🔒 Chưa gặp: kích hoạt 1 lần trong Sự kiện Crossover ẩn trên bản đồ rồi quay lại giải mã (${LOGISTICS_ALT_UNLOCK_COST} ⚙️)</div>`)}
                </div>
            `;
        }).join("");

        bodyEl.innerHTML = `
            <section class="exp-log-section is-special5-hero">
                <div class="exp-log-special5-card ${special5Used ? "is-used" : ""}">
                    <div class="exp-log-s5-icons">
                        <img src="assets/icons/icon_doll_selector.png" alt="Chọn Doll 5★" decoding="async">
                        <img src="assets/icons/icon_weapon_selector.png" alt="Chọn Vũ Khí 5★" decoding="async">
                    </div>
                    <div class="exp-log-s5-info">
                        <span class="exp-log-s5-kicker">⭐ ĐẶC QUYỀN HÀNG THÁNG (${esc(meta.monthKey)}) · KHÔNG TẠO ID RÁC · BẢO TOÀN 576 MỤC DEX</span>
                        <h4>🎟️ Vé Chọn Đặc Biệt 5★ Tự Do (Special 5★ Selector)</h4>
                        <p>Mở thẳng kho chọn 5★ toàn bộ Elmo Armory: tự do nhận <strong>BẤT KỲ 1 Nhân Vật 5★ nào</strong> (GFL2 / GFL1 / Limited / Standard / Elmo) <strong>HOẶC BẤT KỲ 1 Vũ Khí 5★ Mod nào</strong> — hỗ trợ nâng cấp bản sao trùng V1–V6 / R2–R6!</p>
                        <div class="exp-log-s5-meta">
                            <span>Chi phí: <strong>${LOGISTICS_SPECIAL5_COST} Tech Scrap</strong></span>
                            <span>Giới hạn: <strong>${special5Used ? "0/1 (Đã đổi tháng này)" : "1/1 tháng này"}</strong></span>
                        </div>
                    </div>
                    <div class="exp-log-s5-cta">
                        <button type="button" class="exp-log-btn is-special5" id="btnLogOpenSpecial5" data-log-act="open_special5" ${canUseSpecial5 ? "" : "disabled"}>
                            ${special5Used ? "✓ Đã dùng tháng này" : `🎟️ ĐỔI VÉ 5★ (${LOGISTICS_SPECIAL5_COST} ⚙️)`}
                        </button>
                    </div>
                </div>
            </section>

            <section class="exp-log-section">
                <div class="exp-log-sec-head">
                    <h4>🏆 Nâng Cấp Vĩnh Viễn 5 Challenge Perk Thức Tỉnh (V1 ➔ V2 · 120 Tech Scrap / lá)</h4>
                    <span>Thức tỉnh trong chuyến đi rồi nâng cấp 1 lần duy nhất tại đây để gắn thẳng bản V2 từ Sảnh</span>
                </div>
                <div class="exp-log-alt-grid">${v2CardsHtml}</div>
            </section>

            <section class="exp-log-section">
                <div class="exp-log-sec-head">
                    <h4>✨ Giải Mã Vĩnh Viễn 4 Perk Alt Crossover (150 Tech Scrap / lá)</h4>
                    <span>Sau khi giải mã 1 lần duy nhất, lá Alt được bỏ khóa và gắn thẳng vào 3 ô Perk Chỉ Huy tại Sảnh Viễn Chinh</span>
                </div>
                <div class="exp-log-alt-grid">${altCardsHtml}</div>
            </section>
        `;
    }

    // =========================================================================
    // 1.7. MODAL SỔ KÝ ỨC VIỄN CHINH (#expCodexModal, z: 256 — X/68 + 5 THỨC TỈNH)
    // =========================================================================
    function openCodexModal() {
        const modal = document.getElementById("expCodexModal");
        if (!modal) return;
        const openNow = () => {
            codexFilter = "ALL";
            renderCodexModal();
            modal.classList.add("open");
            playUi("modal_open");
        };
        if (getExpData()) openNow();
        else ensureDataLoaded().then((d) => { if (d) openNow(); }).catch(() => {});
    }

    function closeCodexModal() {
        const modal = document.getElementById("expCodexModal");
        if (modal && modal.classList.contains("open")) {
            modal.classList.remove("open");
            playUi("modal_close");
            return true;
        }
        return false;
    }

    function renderCodexModal() {
        const bodyEl = document.getElementById("expCodexBody");
        const tabsEl = document.getElementById("expCodexTabs");
        const pillEl = document.getElementById("expCodexProgressPill");
        const fillEl = document.getElementById("expCodexProgFill");
        const data = getExpData();
        if (!bodyEl || !data) return;

        const meta = getSafeExpMeta();
        const seenSet = new Set((meta.stats && Array.isArray(meta.stats.seenEncounters)) ? meta.stats.seenEncounters : []);
        const awakSet = new Set(meta.awakenedChallenges || []);
        const allEncs = Array.isArray(data.encountersDb) ? data.encountersDb : [];
        const allAwak = Array.isArray(data.awakenEncounters) ? data.awakenEncounters : [];
        const seenCnt = allEncs.filter((e) => seenSet.has(e.id)).length;
        const totalCnt = allEncs.length || 68;
        const pct = Math.round((seenCnt / Math.max(1, totalCnt)) * 100);

        if (pillEl) pillEl.innerHTML = `ĐÃ GẶP: <strong>${seenCnt}/${totalCnt} (${pct}%)</strong>`;
        if (fillEl) fillEl.style.width = `${pct}%`;

        if (tabsEl) {
            const tabs = [
                { k: "ALL", lbl: `Tất cả (${totalCnt})` },
                { k: "SEEN", lbl: `Đã gặp (${seenCnt})` },
                { k: "UNSEEN", lbl: `Chưa gặp (${totalCnt - seenCnt})` },
                { k: "AWAKEN", lbl: `✨ 5 Thức Tỉnh (${awakSet.size}/5)` },
            ];
            tabsEl.innerHTML = tabs.map((t) => `
                <button type="button" class="exp-ptab ${codexFilter === t.k ? "active" : ""}" data-codex-filter="${esc(t.k)}">${esc(t.lbl)}</button>
            `).join("");
        }

        if (codexFilter === "AWAKEN") {
            bodyEl.innerHTML = `
                <div class="exp-codex-grid">
                    ${allAwak.map((aw, idx) => {
                        const isDone = awakSet.has(aw.perkId);
                        const tiersTxt = Array.isArray(aw.tiers) ? `Vành Đai ${aw.tiers.join("–")}` : "Vành Đai 2–4";
                        return `
                            <div class="exp-codex-card ${isDone ? "is-seen is-awaken" : "is-unseen"}">
                                <div class="exp-codex-thumb is-perk-art"><img class="vg-perk-ico" src="${esc(aw.artImage)}" alt="${esc(isDone ? aw.title : "Thức Tỉnh ẩn")}" loading="lazy" decoding="async"></div>
                                <div class="exp-codex-meta">
                                    <span class="exp-codex-id">THỨC TỈNH #${idx + 1} · ${esc(tiersTxt)}</span>
                                    <div class="exp-codex-name">${isDone ? esc(aw.title) : "??? (Chưa Thức Tỉnh)"}</div>
                                    <div class="exp-codex-desc">${isDone ? esc(aw.artCaption || aw.desc) : `Gắn Challenge Perk V1 tương ứng vào đội để kích hoạt màn ẩn này (${tiersTxt}).`}</div>
                                </div>
                            </div>
                        `;
                    }).join("")}
                </div>
            `;
            return;
        }

        let list = allEncs.slice();
        if (codexFilter === "SEEN") list = list.filter((e) => seenSet.has(e.id));
        else if (codexFilter === "UNSEEN") list = list.filter((e) => !seenSet.has(e.id));

        const cardsHtml = list.map((e) => {
            const isSeen = seenSet.has(e.id);
            const tiersTxt = Array.isArray(e.tiers) && e.tiers.length ? `Vành Đai ${e.tiers[0]}–${e.tiers[e.tiers.length - 1]}` : "Mọi Vành Đai";
            return `
                <div class="exp-codex-card ${isSeen ? "is-seen" : "is-unseen"}" data-codex-id="${esc(e.id)}">
                    <div class="exp-codex-thumb">
                        <img src="${esc(e.artImage)}" alt="${esc(isSeen ? e.title : "Chưa khám phá")}" loading="lazy" decoding="async">
                    </div>
                    <div class="exp-codex-meta">
                        <span class="exp-codex-id">${esc(e.id)} · ${esc(tiersTxt)}</span>
                        <div class="exp-codex-name">${isSeen ? esc(e.title) : "???"}</div>
                        <div class="exp-codex-desc">${isSeen ? esc(e.artCaption || (e.desc || "").slice(0, 78)) : `Chưa gặp — Thám hiểm tại ${tiersTxt} để mở khóa hồ sơ ký ức này.`}</div>
                    </div>
                </div>
            `;
        }).join("");

        const awakenStrip = codexFilter === "ALL" ? `
            <section class="exp-log-section" style="margin-top:8px;">
                <div class="exp-log-sec-head">
                    <h4>✨ 5 Màn Thức Tỉnh Challenge Perk FNV (${awakSet.size}/5)</h4>
                    <span>Gắn Challenge Perk V1 ra trận để kích hoạt tiến hóa V2</span>
                </div>
                <div class="exp-codex-grid">
                    ${allAwak.map((aw, idx) => {
                        const isDone = awakSet.has(aw.perkId);
                        const tiersTxt = Array.isArray(aw.tiers) ? `Vành Đai ${aw.tiers[0]}–${aw.tiers[aw.tiers.length - 1]}` : "Vành Đai 2–4";
                        return `
                            <div class="exp-codex-card ${isDone ? "is-seen is-awaken" : "is-unseen"}">
                                <div class="exp-codex-thumb is-perk-art"><img class="vg-perk-ico" src="${esc(aw.artImage)}" alt="${esc(isDone ? aw.title : "Thức Tỉnh ẩn")}" loading="lazy" decoding="async"></div>
                                <div class="exp-codex-meta">
                                    <span class="exp-codex-id">THỨC TỈNH #${idx + 1} · ${esc(tiersTxt)}</span>
                                    <div class="exp-codex-name">${isDone ? esc(aw.title) : "??? (Chưa Thức Tỉnh)"}</div>
                                    <div class="exp-codex-desc">${isDone ? esc(aw.artCaption || "") : `Cần gắn bản V1 vào chuyến Viễn Chinh (${tiersTxt}).`}</div>
                                </div>
                            </div>
                        `;
                    }).join("")}
                </div>
            </section>
        ` : "";

        bodyEl.innerHTML = `<div class="exp-codex-grid">${cardsHtml || `<div style="grid-column:1/-1;padding:24px;text-align:center;color:#94a3b8;">Chưa có mục nào trong bộ lọc này.</div>`}</div>${awakenStrip}`;
    }

    function closePickerModals() {
        let closed = false;
        ["expCodexModal", "expLogisticsModal", "perkPickerModal", "companionPickerModal"].forEach((id) => {
            const el = document.getElementById(id);
            if (el && el.classList.contains("open")) {
                el.classList.remove("open");
                closed = true;
            }
        });
        if (closed) playUi("modal_close");
        return closed;
    }

    // =========================================================================
    // 2. PHÂN TÁCH 3 LOẠI HỖ TRỢ / TRIỆU HỒI (LOẠI A Ô #6 · B MÌN · C BẮN BỒI)
    // =========================================================================
    function shortenSummonChip(unitName) {
        const s = String(unitName || "Triệu Hồi");
        if (/mirage/i.test(s)) return "Mirage";
        if (/arios/i.test(s)) return "Arios";
        if (/city warden/i.test(s)) return "Warden";
        if (/tin soldier/i.test(s)) return "Lính Chì";
        if (/cutie/i.test(s)) return "Cutie";
        if (/construct/i.test(s)) return "Construct";
        if (/taryz/i.test(s)) return "Taryz";
        if (/sinveiler/i.test(s)) return "Sinveiler";
        if (/turret/i.test(s)) return "Turret";
        if (/ranger/i.test(s)) return "Ranger";
        if (/squirrel/i.test(s)) return "Squirrel";
        return s.split(/\s+/)[0].slice(0, 10);
    }

    function isPhysicalSummoner(owner, sk) {
        if (!owner) return false;
        const stype = (sk && sk.summonType) || owner.summonType || "";
        if (owner.dollId === "gfl2_basti" || stype === "tactical_mine") return false;
        if (owner.dollId === "gfl2_lewis" || stype === "assist_unit") return false;
        return Boolean((sk && sk.hasSummon) || owner.hasSummon);
    }

    function buildPhysicalSummonDef(owner, data) {
        const sk = (data && data.skillsByDollId && data.skillsByDollId[owner.dollId]) || null;
        const unitName = ((sk && sk.summonUnit) || owner.summonUnit || "Đơn Vị Triệu Hồi").replace(/\s*\([^)]*\)/g, "").trim();
        const summonType = (sk && sk.summonType) || owner.summonType || "summon_unit";
        const isHolo = summonType === "hologram_self";
        const sprite = isHolo
            ? (owner.chibiUrl || owner.staticSrc || "")
            : ((sk && sk.summonSprite) || owner.summonSprite || "");
        const maxHp = Math.round(owner.def * 2.6 + (owner.dollId === "doll_florence" ? 950 : 620));
        const isConstruct = Boolean(
            owner.dollId === "doll_balthilde"
            || owner.dollId === "gfl2_papasha"
            || /construct|turret|warden/i.test(unitName)
        );
        return {
            ownerName: owner.name,
            ownerDollId: owner.dollId,
            shortTab: shortenSummonChip(unitName),
            unitName,
            summonType,
            isHolo,
            isConstruct,
            taunt: owner.dollId === "doll_florence" || isHolo,
            counter: owner.dollId === "doll_florence",
            dmgReduce: owner.dollId === "doll_balthilde" ? 0.18 : 0,
            sprite,
            roleLabel: isHolo ? "HOLO · TAUNT" : (owner.dollId === "doll_florence" ? "TAUNT" : "VẬT LÝ"),
            roleDesc: (sk && sk.summonRoleDesc) || owner.summonRoleDesc || "Đơn vị triệu hồi vật lý bám sân",
            hp: maxHp,
            maxHp,
            atk: Math.round(owner.atk * 0.55 + 140),
        };
    }

    function buildPreviewSummonBay(units, data) {
        const list = [];
        (units || []).forEach((owner) => {
            const sk = (data && data.skillsByDollId && data.skillsByDollId[owner.dollId]) || null;
            if (!isPhysicalSummoner(owner, sk)) return;
            list.push(buildPhysicalSummonDef(owner, data));
        });
        return list;
    }

    // =========================================================================
    // 2B. HỆ TỐP TRUY SÁT BẢN ĐỒ (PURSUER SQUAD — BFS THEO BƯỚC & CHI VIỆN SÂN NHÀ)
    // =========================================================================
    const PURSUER_TEMPLATES = {
        gunner_bounty: {
            id: "gunner_bounty",
            name: "Biệt Đội Săn Tiền Thưởng Gunner",
            faction: "Gunner",
            enemyId: "fo4_gunner",
            waveEnemyIds: ["fo4_gunner", "fo4_gunner", "fo4_mister_gutsy"],
        },
        synth_hunters: {
            id: "synth_hunters",
            name: "Toán Truy Quét Synth",
            faction: "Institute",
            enemyId: "fo4_synth",
            waveEnemyIds: ["fo4_synth", "fo4_synth", "fo4_turretbot"],
        },
        rust_devils_pack: {
            id: "rust_devils_pack",
            name: "Đoàn Thiết Giáp Rust Devils",
            faction: "Rust Devils",
            enemyId: "fo4_rust_devil",
            waveEnemyIds: ["fo4_rust_devil", "fo4_swarmbot", "fo4_tankbot"],
        },
        caravan_bounty: {
            id: "caravan_bounty",
            name: "Biệt Đội Truy Nã Caravan",
            faction: "Gunner",
            enemyId: "fo4_gunner",
            waveEnemyIds: ["fo4_gunner", "fo4_raider_pa"],
        },
    };

    const GUEST_DOLL_BY_ENC_ID = {
        E01: { dollId: "gfl2_springfield", label: "Springfield" },
        E02: { dollId: "doll_voymastina", label: "Voymastina" },
        E03: { dollId: "gfl2_makiatto", label: "Makiatto" },
        E04: { dollId: "doll_soppo", label: "Soppo" },
        E05: { dollId: "gfl2_klukai", label: "Klukai" },
        E06: { dollId: "gfl2_mechty", label: "Mechty" },
        E07: { dollId: "gfl2_vector", label: "Vector" },
        E08: { dollId: "gfl2_suomi", label: "Suomi" },
        E09: { dollId: "gfl2_sabrina", label: "Sabrina" },
        E10: { dollId: "gfl2_cheeta", label: "Cheeta" },
        E11: { dollId: "gfl2_koleda", label: "Koleda" },
        E12: { dollId: "gfl1_m4a1", label: "M4A1" },
        E13: { dollId: "doll_helen", label: "Helen" },
        E14: { dollId: "gfl2_groza", label: "Groza" },
    };

    function createEmptyPursuer() {
        return {
            active: false,
            id: "",
            name: "",
            faction: "",
            avatar: "",
            nodeId: 0,
            reason: "",
            waveEnemyIds: [],
        };
    }

    function registerNodeAlly(nodeOrder, allyInfo) {
        if (!activeRun || !nodeOrder || !allyInfo) return;
        if (!activeRun.nodeAllies) activeRun.nodeAllies = {};
        activeRun.nodeAllies[Number(nodeOrder)] = Object.assign({
            type: "shop",
            label: "Đồng Minh Elmo",
            intact: true,
        }, allyInfo, { intact: true });
    }

    function removeNodeAlly(nodeOrder) {
        if (!activeRun || !activeRun.nodeAllies || !nodeOrder) return;
        delete activeRun.nodeAllies[Number(nodeOrder)];
    }

    function computeBfsFrom(startOrder) {
        const data = getExpData();
        const dist = {};
        const parent = {};
        if (!data || !Array.isArray(data.nodes) || !startOrder) return { dist, parent };
        const byOrder = {};
        data.nodes.forEach((n) => { byOrder[Number(n.order)] = n; });
        const s = Number(startOrder);
        if (!byOrder[s]) return { dist, parent };
        dist[s] = 0;
        parent[s] = 0;
        const q = [s];
        while (q.length) {
            const cur = q.shift();
            const nbrs = (byOrder[cur] && Array.isArray(byOrder[cur].neighbors)) ? byOrder[cur].neighbors : [];
            for (const nxtRaw of nbrs) {
                const nxt = Number(nxtRaw);
                if (dist[nxt] === undefined) {
                    dist[nxt] = dist[cur] + 1;
                    parent[nxt] = cur;
                    q.push(nxt);
                }
            }
        }
        return { dist, parent };
    }

    function getBfsDistance(aOrder, bOrder) {
        const a = Number(aOrder);
        const b = Number(bOrder);
        if (!a || !b) return 99;
        if (a === b) return 0;
        const { dist } = computeBfsFrom(a);
        return dist[b] !== undefined ? dist[b] : 99;
    }

    function getNextBfsStep(fromOrder, toOrder) {
        const from = Number(fromOrder);
        const to = Number(toOrder);
        if (!from || !to) return { nextNode: from, dist: 0 };
        if (from === to) return { nextNode: to, dist: 0 };
        const { dist, parent } = computeBfsFrom(to);
        const d = dist[from] !== undefined ? dist[from] : 99;
        const nxt = parent[from] || from;
        if (nxt === 1 && to === 1) return { nextNode: from, dist: d };
        return { nextNode: nxt, dist: d };
    }

    function pickPursuerSpawnNode(playerOrder, reqDist = null) {
        const data = getExpData();
        if (!data || !Array.isArray(data.nodes)) return 0;
        const pOrd = Number(playerOrder || 1);
        const { dist } = computeBfsFrom(pOrd);
        const validNodes = data.nodes
            .map((n) => Number(n.order))
            .filter((ord) => ord !== 1 && ord !== pOrd && dist[ord] !== undefined);
        const pickFrom = (arr) => (arr.length ? arr[Math.floor(Math.random() * arr.length)] : 0);

        if (reqDist && Number.isFinite(Number(reqDist))) {
            const targetD = Math.max(2, Math.min(6, Number(reqDist)));
            const exact = validNodes.filter((ord) => dist[ord] === targetD);
            if (exact.length) return pickFrom(exact);
            const near = validNodes.filter((ord) => Math.abs(dist[ord] - targetD) <= 1);
            if (near.length) return pickFrom(near);
        }
        const ring34 = validNodes.filter((ord) => dist[ord] >= 3 && dist[ord] <= 4);
        if (ring34.length) return pickFrom(ring34);
        const ring25 = validNodes.filter((ord) => dist[ord] >= 2 && dist[ord] <= 5);
        if (ring25.length) return pickFrom(ring25);
        return pickFrom(validNodes);
    }

    function pickOutpostSpawnNode(playerOrder, preferredOrder = 0) {
        const data = getExpData();
        if (!data || !Array.isArray(data.nodes)) return 0;
        const pOrd = Number(playerOrder || 1);
        const cleared = (activeRun && activeRun.clearedInRun) || {};
        if (preferredOrder) {
            const prefN = getNodeByOrder(Number(preferredOrder));
            if (prefN && !prefN.isBase && !isSafeStartOrder(prefN.order) && !prefN.isShop && !isCampaignBossTargetNode(prefN)) {
                return Number(prefN.order);
            }
        }
        const { dist } = computeBfsFrom(pOrd);
        const candidates = data.nodes.filter((n) => {
            if (!n || n.isBase || isSafeStartOrder(n.order) || n.isShop) return false;
            if (isCampaignBossTargetNode(n)) return false;
            if (Number(n.order) === pOrd) return false;
            if (cleared[n.order]) return false;
            return n.tier === 2 || n.tier === 3;
        });
        const farOnes = candidates.filter((n) => (dist[n.order] || 0) >= 2);
        const pool = farOnes.length ? farOnes : candidates;
        if (!pool.length) return 0;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        return Number(picked.order);
    }

    function spawnPursuerOutpost(opts = {}) {
        if (!activeRun) return null;
        if (activeRun.pursuerOutpost && !opts.forceReplace) return activeRun.pursuerOutpost;
        const nodeId = pickOutpostSpawnNode(activeRun.currentOrder, opts.nodeId || 0);
        if (!nodeId) return null;
        const node = getNodeByOrder(nodeId);
        const data = getExpData();
        const hintStr = `${opts.faction || ""} ${opts.reason || ""}`.toLowerCase();
        let tplKey = "gunner_bounty";
        if (/rust|devil/.test(hintStr)) tplKey = "rust_devils_pack";
        else if (/synth|institute/.test(hintStr)) tplKey = "synth_hunters";
        else if (/caravan|carla/.test(hintStr)) tplKey = "caravan_bounty";
        const tpl = PURSUER_TEMPLATES[tplKey] || PURSUER_TEMPLATES.gunner_bounty;
        const eDef = (data && data.enemies && data.enemies[tpl.enemyId]) || { sprite: "assets/patrol/sprites/fo4_gunner.webp" };
        const outpost = {
            active: true,
            destroyed: false,
            nodeId,
            templateId: tplKey,
            name: opts.name || `Ổ Truy Sát ${tpl.faction}`,
            faction: opts.faction || tpl.faction,
            avatar: String(eDef.sprite || "assets/patrol/sprites/fo4_gunner.webp"),
            reason: String(opts.reason || "patrol_depth"),
        };
        activeRun.pursuerOutpost = outpost;
        activeRun.outpostStepsSinceSpawn = 0;
        addRunLog(`🏴 RADAR: Phát hiện Ổ TRUY SÁT cố định tại #${String(nodeId).padStart(2, "0")} ${node ? node.shortName : ""}! Đột kích / Phá bằng Perk / Bao vây 100% mốc kề để xóa sổ!`);
        return outpost;
    }

    function getOutpostEncircleProgress() {
        const op = activeRun && activeRun.pursuerOutpost;
        if (!op || !op.active || op.destroyed || !op.nodeId) return { cleared: 0, total: 0, ready: false };
        const node = getNodeByOrder(op.nodeId);
        const nbrs = (node && Array.isArray(node.neighbors)) ? node.neighbors : [];
        if (!nbrs.length) return { cleared: 0, total: 0, ready: false };
        let clr = 0;
        nbrs.forEach((nb) => {
            if ((activeRun.clearedInRun && activeRun.clearedInRun[nb]) || Number(nb) === 1) clr += 1;
        });
        return { cleared: clr, total: nbrs.length, ready: clr >= nbrs.length };
    }

    function destroyPursuerOutpost(method = "assault") {
        if (!activeRun || !activeRun.pursuerOutpost || activeRun.pursuerOutpost.destroyed) return false;
        const op = activeRun.pursuerOutpost;
        const opNode = getNodeByOrder(op.nodeId);
        op.active = false;
        op.destroyed = true;
        op.destroyedMethod = method;
        activeRun.pursuer = createEmptyPursuer();
        activeRun.outpostStepsSinceSpawn = 0;
        const isTactical = method === "tactical" || method === "encircle";
        recordExpStats({
            outpostsCleared: 1,
            outpostsBrokenTactical: isTactical ? 1 : 0,
        });
        if (method === "encircle") {
            activeRun.runTechScrap = (activeRun.runTechScrap || 0) + 30;
            adjustRunCaps(80);
            if (opNode && !activeRun.clearedInRun[opNode.order]) {
                activeRun.clearedInRun[opNode.order] = true;
                activeRun.clearedNonBaseOrderList.push(opNode.order);
            }
            const msg = `🏴 BAO VÂY CÔ LẬP THÀNH CÔNG! 100% mốc kề quanh #${String(op.nodeId).padStart(2, "0")} đã bị dọn — ${op.name} cắt đứt tiếp tế & tự tan rã (+30 Tech Scrap · +80 Caps · Chặn đứng spawn tới hết chuyến)!`;
            addRunLog(msg);
            notify(msg);
        } else {
            addRunLog(`🏴 ĐÃ XÓA SỔ VĨNH VIỄN ${op.name} (${method === "tactical" ? "Phá Chiến Thuật" : "Đột Kích Trực Diện"}) — Chặn đứng Tốp Truy Sát tới hết chuyến!`);
        }
        grantBossClue("Ổ Truy Sát");
        return true;
    }

    function checkOutpostEncirclement() {
        if (!activeRun || !activeRun.pursuerOutpost || !activeRun.pursuerOutpost.active || activeRun.pursuerOutpost.destroyed) return false;
        const prog = getOutpostEncircleProgress();
        if (prog.total > 0 && prog.ready) {
            return destroyPursuerOutpost("encircle");
        }
        return false;
    }

    function buildOutpostAssaultEncounter() {
        const op = (activeRun && activeRun.pursuerOutpost) || {
            nodeId: (activeRun && activeRun.currentOrder) || 10,
            name: "Ổ Truy Sát Đất Hoang",
            faction: "Gunners",
            avatar: "assets/patrol/sprites/fo4_gunner.webp",
        };
        const opNode = getNodeByOrder(op.nodeId);
        const prog = getOutpostEncircleProgress();
        const choices = [
            {
                id: "A",
                label: "Đột kích trực diện san phẳng Ổ Truy Sát",
                desc: "Đánh trận cứng (Địch Tinh Anh + Viện binh) ➔ Xóa sổ vĩnh viễn Ổ Truy Sát + thưởng +140 Caps, +35 Tech Scrap & 1 Perk!",
                trigger_combat: true,
                outpost_action: "direct_assault",
                result_ok: "Đội hình Elmo siết cò lao thẳng vào pháo đài của quân truy sát!",
            },
        ];
        if (hasRunPerk("hacker") || hasRunPerk("robotics_expert")) {
            choices.push({
                id: "B",
                label: "[Hacker / Robotics Expert] Đảo quyền Turret Ổ Truy Sát",
                desc: "Hack ngược hệ thống phòng thủ ➔ Bào 50% HP & Phá sạch Giáp địch trước khi giao tranh (+140 Caps · +35 Scrap · 1 Perk)!",
                outpost_action: "tactical_hack",
                autopass_perk: ["hacker", "robotics_expert"],
                result_ok: "Turret tự động xoay nòng nã đạn vào lưng quân gác — địch mất 50% HP & toàn bộ Giáp!",
            });
        }
        if (hasRunPerk("demolition_expert")) {
            choices.push({
                id: "C",
                label: "[Demolition Expert] Cài mìn nổ kho đạn Ổ Truy Sát",
                desc: "Đặt mìn phá hủy một nửa lực lượng gác trước khi vào trận (+140 Caps · +35 Scrap · 1 Perk)!",
                outpost_action: "tactical_demo",
                autopass_perk: ["demolition_expert"],
                result_ok: "Kho đạn nổ tung rúng động cả vùng — nửa lực lượng gác Ổ Truy Sát bị thổi bay!",
            });
        }
        if (hasRunPerk("mister_sandman") || hasRunPerk("ninja")) {
            choices.push({
                id: "D",
                label: "[Mister Sandman / Ninja] Ám sát chỉ huy Ổ Truy Sát",
                desc: "Tập kích thầm lặng khiến đội địch hoang mang mất 35% ATK & 35% Giáp (+140 Caps · +35 Scrap · 1 Perk)!",
                outpost_action: "tactical_stealth",
                autopass_perk: ["mister_sandman", "ninja"],
                result_ok: "Tên chỉ huy Ổ gục ngã trong bóng tối — quân gác mất 35% ATK & Giáp!",
            });
        }
        const hasArtilleryOpt = hasRunPerk("local_leader")
            || Boolean(activeRun && activeRun.flags && (activeRun.flags.caravan_hero || activeRun.flags.artillery_support > 0))
            || Boolean(activeRun && activeRun.bag && activeRun.bag.ar_flare > 0);
        if (hasArtilleryOpt) {
            choices.push({
                id: "E",
                label: "[Local Leader / Pháo Yểm Trợ / Caravan] Gọi pháo cối dọn sạch Ổ!",
                desc: "Hủy diệt tức thì phòng tuyến Ổ Truy Sát KHÔNG cần giao tranh ➔ Nhận ngay +140 Caps, +35 Tech Scrap & 1 Perk!",
                outpost_action: "tactical_artillery",
                autopass_perk: ["local_leader"],
                result_ok: "Loạt pháo cối giáng xuống chính xác từng mét vuông — Ổ Truy Sát bị san phẳng hoàn toàn!",
            });
        }
        choices.push({
            id: "F",
            label: `Rút lui tạm thời (Tiến độ Bao Vây: ${prog.cleared}/${prog.total} mốc kề)`,
            desc: "Rời khỏi Ổ không giao tranh — bạn có thể dọn sạch 100% mốc kề trên bản đồ để cắt tiếp tế khiến Ổ tự tan rã!",
            outpost_action: "leave",
            result_ok: "Đội hình rút lui chiến thuật, chuẩn bị phương án vây lấn hậu cần.",
        });
        return {
            id: "E_OUTPOST_ASSAULT",
            group: "pursuer_outpost",
            signal: "🏴 PHÁO ĐÀI ĐỊCH · Ổ TRUY SÁT CỐ ĐỊNH",
            title: `${op.name} — Chốt #${String(op.nodeId).padStart(2, "0")} ${opNode ? opNode.shortName : ""}`,
            artImage: op.avatar || "assets/patrol/sprites/fo4_gunner.webp",
            artKind: "sprite",
            artCaption: `${op.name} — Xóa sổ để chặn đứng hoàn toàn quân truy sát!`,
            desc: `Đây là căn cứ xuất quân cố định của ${op.faction}. Cứ mỗi 3–4 bước hành quân, Ổ sẽ thả ra 1 Tốp Truy Sát mới. Bạn có thể Đột kích trực diện, dùng Perk/Pháo chiến thuật phá phòng tuyến, hoặc dọn sạch 100% mốc kề (${prog.cleared}/${prog.total}) để bao vây cô lập!`,
            choices,
        };
    }

    function spawnPursuerSquad(opts = {}) {
        if (!activeRun) return null;
        if (activeRun.pursuerOutpost && activeRun.pursuerOutpost.destroyed && !opts.forceReplace) return null;
        if (activeRun.pursuer && activeRun.pursuer.active && !opts.forceReplace) return null;
        // Nếu bị gây thù chủ động (cướp Carla/Trudy/Scavenger/Rust Devils) -> dựng Ổ Truy Sát cố định trước!
        if ((opts.provoked || ["trudy_killed", "carla_robbed", "encounter", "scav_robbed", "rust_devils"].includes(opts.reason))
            && !activeRun.pursuerOutpost) {
            spawnPursuerOutpost({
                reason: opts.reason || "provoked",
                faction: opts.faction || "",
            });
        }
        const data = getExpData();
        const naturalKeys = ["gunner_bounty", "synth_hunters", "rust_devils_pack"];
        let inferredKey = "";
        const hintStr = `${opts.faction || ""} ${opts.enemyId || opts.enemy_id || ""} ${opts.name || ""}`.toLowerCase();
        if (/synth|institute/.test(hintStr)) inferredKey = "synth_hunters";
        else if (/rust|devil|swarmbot|tankbot/.test(hintStr)) inferredKey = "rust_devils_pack";
        else if (/caravan/.test(hintStr)) inferredKey = "caravan_bounty";
        else if (/gunner/.test(hintStr)) inferredKey = "gunner_bounty";
        const chosenKey = (opts.templateId && PURSUER_TEMPLATES[opts.templateId])
            ? opts.templateId
            : (inferredKey || naturalKeys[Math.floor(Math.random() * naturalKeys.length)]);
        const tpl = PURSUER_TEMPLATES[chosenKey] || PURSUER_TEMPLATES.gunner_bounty;

        const leadEnemyId = String(opts.enemyId || opts.enemy_id || tpl.enemyId || "fo4_gunner");
        const eDef = (data && data.enemies && data.enemies[leadEnemyId])
            || (data && data.enemies && data.enemies.fo4_gunner)
            || { sprite: "assets/patrol/sprites/fo4_gunner.webp" };
        const outpostNode = (activeRun.pursuerOutpost && activeRun.pursuerOutpost.active && !activeRun.pursuerOutpost.destroyed)
            ? Number(activeRun.pursuerOutpost.nodeId)
            : 0;
        const spawnOrder = opts.nodeId
            ? Number(opts.nodeId)
            : (outpostNode && outpostNode !== Number(activeRun.currentOrder)
                ? outpostNode
                : pickPursuerSpawnNode(activeRun.currentOrder, opts.dist || null));
        if (!spawnOrder) return null;

        const curNode = getNodeByOrder(activeRun.currentOrder);
        const defaultWave = Array.isArray(opts.waveEnemyIds) && opts.waveEnemyIds.length
            ? opts.waveEnemyIds.slice(0, 3)
            : ((curNode && curNode.tier <= 2 && tpl.waveEnemyIds.length > 2)
                ? tpl.waveEnemyIds.slice(0, 2)
                : tpl.waveEnemyIds.slice(0, 3));
        if (opts.enemyId || opts.enemy_id) {
            defaultWave[0] = leadEnemyId;
        }

        const p = {
            active: true,
            id: `pursuer_${chosenKey}_${Date.now()}`,
            name: String(opts.name || tpl.name),
            faction: String(opts.faction || tpl.faction),
            avatar: String(eDef.sprite || "assets/patrol/sprites/fo4_gunner.webp"),
            nodeId: spawnOrder,
            reason: String(opts.reason || "patrol"),
            waveEnemyIds: defaultWave,
        };
        activeRun.pursuer = p;
        const dNow = getBfsDistance(activeRun.currentOrder, spawnOrder);
        addRunLog(`🚨 RADAR: ${p.name} tại #${String(spawnOrder).padStart(2, "0")} — cách ${dNow} bước!`);
        return p;
    }

    function triggerPursuerIntercept(node, wasClearedBeforeMove) {
        if (!activeRun || !node || !activeRun.pursuer || !activeRun.pursuer.active) return false;
        const p = activeRun.pursuer;
        const ally = activeRun.nodeAllies ? activeRun.nodeAllies[Number(node.order)] : null;
        const hasIntactAlly = Boolean(ally && ally.intact === true);

        let terrain = "clear";
        let enemyPool = (Array.isArray(p.waveEnemyIds) && p.waveEnemyIds.length)
            ? p.waveEnemyIds.slice(0, 3)
            : ["fo4_gunner", "fo4_gunner"];
        let capsMult = 1.4;
        let isEliteFight = false;

        if (hasIntactAlly) {
            terrain = "ally";
            capsMult = 1.45;
        } else if (!wasClearedBeforeMove && !node.isBase) {
            terrain = "pincer";
            const localPool = (Array.isArray(node.enemyPool) && node.enemyPool.length) ? node.enemyPool : ["fo4_raider"];
            const extraCount = enemyPool.length <= 2 ? 2 : 1;
            for (let i = 0; i < extraCount && enemyPool.length < 4; i++) {
                enemyPool.push(localPool[i % localPool.length]);
            }
            capsMult = 1.6;
            isEliteFight = true;
        } else {
            terrain = "clear";
            capsMult = 1.4;
        }

        startBattleForNode(node, {
            enemyPool,
            elite: isEliteFight,
            capsMult,
            label: `Đánh Chặn · ${p.name}`,
            isPursuerBattle: true,
            pursuerTerrain: terrain,
            pursuerAlly: hasIntactAlly ? Object.assign({}, ally) : null,
            pursuerName: p.name,
            pursuerWasUnclearNode: Boolean(!wasClearedBeforeMove && !node.isBase),
        });
        return true;
    }

    // =========================================================================
    // 3. KHỞI TẠO CHUYẾN VIỄN CHINH & STATE MACHINE
    // =========================================================================
    function addRunLog(text) {
        if (!activeRun) return;
        activeRun.logs.push(String(text || ""));
        if (activeRun.logs.length > 40) activeRun.logs = activeRun.logs.slice(-40);
        renderBottomLog();
    }

    function resumePausedExpedition() {
        if (!activeRun || activeRun.extractConfirmed) return false;
        const ov = document.getElementById("expeditionOverlay");
        if (ov) {
            ov.classList.add("open");
            ov.classList.toggle("is-radstorm", Boolean(activeRun.radstorm));
        }
        document.body.classList.add("exp-overlay-open");
        const br = getBridge();
        if (br && typeof br.setPatrolRunning === "function") br.setPatrolRunning(true);
        if (activeRun.screen === "EXTRACT" && !activeRun.extractConfirmed) {
            activeRun.screen = (activeRun.prevScreen && activeRun.prevScreen !== "EXTRACT") ? activeRun.prevScreen : "MAP";
        }
        preloadSquadAnimAssets(activeRun.party);
        syncCutInToggleUi();
        setExpeditionBgm(activeRun.screen === "BATTLE" ? "battle" : "explore");
        playUi("modal_open");
        renderOverlayAll();
        return true;
    }

    async function launchExpedition(launchOpts = {}) {
        const br = getBridge();
        if (!br) return;
        if (activeRun && !activeRun.extractConfirmed && !(launchOpts && launchOpts.forceNew)) {
            resumePausedExpedition();
            return;
        }
        const snap = br.getSquadSnapshot();
        const eligibleUnits = (snap && snap.units ? snap.units : []).filter((u) => !NON_COMBAT_IDS.has(u.dollId));
        if (!eligibleUnits.length) {
            notify("Hãy xếp tối thiểu 1 T-Doll chiến đấu vào Đội Hình trước khi mở Bản Đồ Viễn Chinh!");
            return;
        }
        const curSqIdx = typeof br.getActiveSquadIdx === "function" ? br.getActiveSquadIdx() : 0;
        const metaBefore = getSafeExpMeta();
        const tgmActiveNow = typeof br.isTgmActive === "function" && br.isTgmActive();
        const cdRecNow = metaBefore.squadCooldowns && metaBefore.squadCooldowns[String(curSqIdx)];
        if (cdRecNow && Number(cdRecNow.until || 0) > Date.now() && !tgmActiveNow) {
            notify(`🔧 Đội ${curSqIdx + 1} đang bảo trì (còn ${formatCooldownHHMM(Number(cdRecNow.until) - Date.now())}) — chuyển đội khác hoặc Sửa Nóng (-${SQUAD_HOT_REPAIR_COST} Tech Scrap).`);
            renderPrepShell();
            return;
        }
        const data = await ensureDataLoaded();
        if (!data || !Array.isArray(data.nodes) || !data.nodes.length) {
            notify("Không thể nạp dữ liệu 29 địa danh Bắc Commonwealth!");
            return;
        }

        closePickerModals();
        runToken += 1;
        const meta = getSafeExpMeta();
        const pinLv = getElmoUpgradeLv("pin_cap");
        const capsLv = getElmoUpgradeLv("start_caps");
        const kitLv = getElmoUpgradeLv("start_kit");
        const startOrder = pickRandomStartOrder(data, launchOpts && launchOpts.forcedStartOrder);
        const startNode = (data.nodes || []).find((n) => Number(n.order) === Number(startOrder)) || null;
        const startNodeLabel = startNode ? `#${String(startNode.order).padStart(2, "0")} ${startNode.name}` : "#01 Đồi Vault 111";
        const startFusionCore = [100, 115, 130, 145][pinLv];
        const startRunCaps = [50, 75, 100, 130][capsLv];
        const unlockedCompSet = getUnlockedCompIdSet(meta);
        const compDef = (selectedCompanionId && unlockedCompSet.has(selectedCompanionId) && data.companions && data.companions[selectedCompanionId])
            ? data.companions[selectedCompanionId]
            : null;
        const compLv = compDef ? getCompanionLevel(compDef.id, meta) : 1;
        const compLvMult = getCompanionStatMult(compLv);

        const hasArmorer = selectedPerkSlugs.includes("armorer");
        const hasLifegiver = selectedPerkSlugs.includes("lifegiver");
        const hasMeatChamp = selectedPerkSlugs.includes("meat_of_champions");
        const partyDolls = eligibleUnits.map((u) => {
            const hpBase = (u.def * 4.2 + u.power * 0.25 + 700) * (hasLifegiver ? 1.18 : 1) * (hasMeatChamp ? 1.12 : 1);
            const maxHp = Math.max(1000, Math.round(hpBase));
            const maxShield = Math.round((u.def * 1.45 + 220) * (hasArmorer ? 1.2 : 1));
            return Object.assign({}, u, {
                atk: hasMeatChamp ? Math.round((u.atk || 250) * 1.12) : u.atk,
                hp: maxHp,
                maxHp,
                shield: maxShield,
                maxShield,
                rage: hasMeatChamp ? 42 : 30,
                isDorothyAwakened: false,
                offline: false,
                glitch: null,
                overclocked: false,
            });
        });

        const maxPerkSlotsBase = (data.mapConfig && data.mapConfig.maxPerkSlotsBase) || 6;
        const initActivePerks = selectedPerkSlugs.slice(0, 3).filter(Boolean);
        const initPerkRanks = {};
        initActivePerks.forEach((sl) => { initPerkRanks[sl] = 1; });
        partyDolls.forEach((u) => { if (u && u.perkSlug && !initPerkRanks[u.perkSlug]) initPerkRanks[u.perkSlug] = 1; });

        const compBaseHp = compDef && compDef.tier === "tier3_unique" ? 2350 : (compDef && (compDef.id === "auto_sentry" || compDef.id === "auto_securitron") ? 2450 : 1950);
        const compBaseShd = compDef && (compDef.id === "auto_sentry" || compDef.id === "auto_protectron") ? 650 : 450;
        const compBaseAtk = Math.round(Math.max(240, snap.totalAtk * 0.16) * (compDef && compDef.tier === "tier3_unique" ? 1.15 : 1.0));
        const compState = compDef
            ? {
                id: compDef.id,
                label: compDef.label,
                role: compDef.role || "Automatron",
                sprite: compDef.sprite,
                level: compLv,
                lvMult: compLvMult,
                hp: Math.round(compBaseHp * compLvMult),
                maxHp: Math.round(compBaseHp * compLvMult),
                shield: Math.round(compBaseShd * compLvMult),
                maxShield: Math.round(compBaseShd * compLvMult),
                atk: Math.round(compBaseAtk * compLvMult),
            }
            : null;

        const initBag = {
            stimpak: 2 + (kitLv >= 3 ? 2 : (kitLv >= 1 ? 1 : 0)),
            quantum: 1,
            plasma_grenade: 1 + (kitLv >= 2 ? 1 : 0),
            psycho: 1 + (kitLv >= 3 ? 1 : 0),
            jet: 0,
            med_x: 0,
            neural_defib: 1,
            alien_cell: 0,
            ar_flare: 0,
            x111_chem: 0,
            mini_nuke: 0,
        };

        const initFlags = { carla_unlocked: false };
        activeRun = {
            token: runToken,
            launchedSquadIdx: curSqIdx,
            screen: "MAP",
            prevScreen: "MAP",
            startOrder,
            currentOrder: startOrder,
            selectedOrder: startOrder,
            isMarching: false,
            marchingTargetOrder: 0,
            discoveredNodes: {},
            bossSuspects: [],
            bossNodeId: 0,
            bossClues: 0,
            bossClueMax: 3,
            bossConfirmed: false,
            decoyClearedNodes: {},
            bossPrepApplied: false,
            travel: {
                active: false,
                pausedForPopup: false,
                path: [],
                segIdx: 0,
                dotIdx: 0,
                dotsPerSeg: 6,
                dotX: startNode ? startNode.x : 15,
                dotY: startNode ? startNode.y : 15,
                isSafeSeg: false,
                encCheckedInSeg: false,
                destOrder: 0,
            },
            roadPopup: null,
            pendingTravel: null,
            pendingTravelResume: null,
            runSeed: Math.floor(Math.random() * 9973) + 1,
            perkStash: [],
            campTab: "stash",
            campSelectedPerk: "",
            campOpenSynCol: "",
            fusionCore: startFusionCore,
            maxFusionCore: startFusionCore,
            radstorm: false,
            radstormClears: 0,
            runCaps: startRunCaps,
            runTechScrap: 0,
            campaign: buildCampaignState("camp_north_clear", startOrder),
            clearedInRun: { [startOrder]: true },
            clearedNonBaseOrderList: [],
            locEventDone: {},
            hubCleared: {},
            visitedHubZones: {},
            questMarkedNodes: {},
            runBuffs: {},
            timedBuffs: [],
            specialBonuses: { S: 0, P: 0, E: 0, C: 0, I: 0, A: 0, L: 0 },
            specialBonus: { S: 0, P: 0, E: 0, C: 0, I: 0, A: 0, L: 0 },
            xcellStepsLeft: 0,
            nextBattleShieldPct: 0,
            thicketDrainedAtStep: -1,
            caravanPresence: {},
            caravanArrived: null,
            visitedEdges: {},
            routeHistory: [startOrder],
            usedEncounterIds: [],
            nodeDynamicEvent2: {},
            usedDynamicEvent2Ids: [],
            nodeRumorDone: {},
            flags: initFlags,
            questFlags: initFlags,
            hackedSalvageState: {},
            earnedSalvageFlags: [],
            seenAltPerksInRun: [],
            pursuer: createEmptyPursuer(),
            pursuerOutpost: null,
            stepsTaken: 0,
            outpostStepsSinceSpawn: 0,
            soppoBpStep: 0,
            soppoBpDueStep: 0,
            runAwakenedPerks: [],
            nodeAllies: {},
            collectibles: { techDocs: 0, bloodSamples: 0 },
            guestAssists: [],
            permElemBonusPct: 0,
            teamBuffs: { psycho: 0, jet: 0, med_x: 0 },
            nodeCardsByOrder: {},
            shopStockByOrder: {},
            activeShopOrder: 0,
            activeShopKey: "",
            salvageState: null,
            restCampState: null,
            multiWave: null,
            deepestTier: 0,
            maxMult: 1.0,
            cameraPose: "",
            encounter: null,
            battle: null,
            rewardChoices: [],
            rewardSource: "",
            rewardForcedMinRank: 1,
            rewardRerollCount: 0,
            isResolvingAction: false,
            extractConfirmed: false,
            extractResult: null,
            party: partyDolls,
            companion: compState,
            summonBayPreview: [],
            selectedSummonIdx: 0,
            totalPower: snap.totalPower,
            maxPerkSlots: maxPerkSlotsBase,
            persicaExpansions: 0,
            equippedPerks: initActivePerks.slice(),
            activePerks: initActivePerks.slice(),
            runPerks: [],
            perkRanks: initPerkRanks,
            bag: initBag,
            logs: [
                `📡 Pip-Boy 3000 kết nối — ⚡ Fusion Core ${startFusionCore}% · 🟡 ${startRunCaps} Run Caps · Khe Perk ${initActivePerks.length}/${maxPerkSlotsBase}${compState ? ` · 🤖 ${compState.label.replace(/\s*\([^)]*\)/g, "")} Lv.${compState.level}` : ""}!`,
                `🚁 Tàu Elmo thả đội xuống [${startNodeLabel}] — Radar đánh dấu 4 tọa độ nghi vấn Vùng Đỏ.`,
            ],
        };
        sanitizeRunState(activeRun);
        initRunDiscoveryAndSuspects();

        // Áp dụng thưởng Max HP nếu khởi đầu đã đủ Cộng Hưởng E [2]/[4]
        const eSyn = getSynergyTier("E");
        if (eSyn >= 2) {
            const mult = eSyn >= 4 ? 1.30 : 1.15;
            activeRun.party.forEach((u) => {
                u.maxHp = Math.round(u.maxHp * mult);
                u.hp = u.maxHp;
                u.shield = Math.min(u.maxShield, u.shield + Math.round(u.maxHp * 0.12));
            });
        }
        const aSyn = getSynergyTier("A");
        if (aSyn >= 4) {
            activeRun.party.forEach((u) => { u.rage = Math.min(100, (u.rage || 0) + 25); });
        }

        const ov = document.getElementById("expeditionOverlay");
        if (ov) {
            ov.classList.add("open");
            ov.classList.remove("is-radstorm");
        }
        document.body.classList.add("exp-overlay-open");
        if (typeof br.setPatrolRunning === "function") br.setPatrolRunning(true);
        preloadSquadAnimAssets(activeRun.party);
        syncCutInToggleUi();
        setExpeditionBgm("explore");
        playUi("modal_open");
        renderOverlayAll();
    }

    function forceCloseCutIn() {
        if (cutInTimer) { clearTimeout(cutInTimer); cutInTimer = null; }
        const ci = document.getElementById("expCutInOverlay");
        if (ci) ci.classList.remove("open");
        if (cutInResolver) {
            const fn = cutInResolver;
            cutInResolver = null;
            fn();
        }
    }

    function finishMvpOverlay(triggerCb = true) {
        if (mvpTimer) { clearTimeout(mvpTimer); mvpTimer = null; }
        const ov = document.getElementById("expMvpOverlay");
        if (ov) ov.classList.remove("open");
        stopCombatVoice();
        mvpActive = false;
        const cb = mvpOnFinish;
        mvpOnFinish = null;
        if (triggerCb && typeof cb === "function") cb();
    }

    function pauseExpeditionToLobby() {
        if (!activeRun) {
            closeExpeditionOverlay();
            return false;
        }
        clearTravelTimers({ resetState: false });
        if (activeRun.travel && activeRun.travel.active) {
            activeRun.travel.active = false;
            activeRun.isMarching = false;
        }
        if (activeRun.screen === "EXTRACT" && !activeRun.extractConfirmed) {
            activeRun.screen = (activeRun.prevScreen && activeRun.prevScreen !== "EXTRACT") ? activeRun.prevScreen : "MAP";
        }
        forceCloseCutIn();
        finishMvpOverlay(false);
        closePerkZoomModal();
        closePickerModals();
        stopCombatVoice();
        const ov = document.getElementById("expeditionOverlay");
        if (ov) ov.classList.remove("open");
        document.body.classList.remove("exp-overlay-open");
        const br = getBridge();
        if (br && typeof br.setPatrolRunning === "function") br.setPatrolRunning(false);
        if (isExpeditionZoneVisible()) setExpeditionBgm("lobby");
        else deactivateExpeditionAudio(true);
        playUi("modal_close");
        renderPrepShell();
        notify("⏸ Đã tạm ẩn về Sảnh Elmo — tiến độ chuyến đi vẫn được giữ nguyên!");
        return true;
    }

    function handleEscapeKey() {
        if (!activeRun) {
            closeExpeditionOverlay();
            return;
        }
        if (activeRun.screen === "DEFEAT") {
            closeExpeditionOverlay();
            return;
        }
        if (activeRun.screen === "EXTRACT") {
            if (activeRun.extractConfirmed) {
                closeExpeditionOverlay();
            } else {
                activeRun.screen = (activeRun.prevScreen && activeRun.prevScreen !== "EXTRACT") ? activeRun.prevScreen : "MAP";
                setExpeditionBgm(activeRun.screen === "BATTLE" ? "battle" : "explore");
                playUi("modal_close");
                renderOverlayAll();
            }
            return;
        }
        if (activeRun.isResolvingAction) return;
        openExtractScreen();
    }

    function closeExpeditionOverlay() {
        runToken += 1;
        clearBattleAnimTimers({ resetDom: false });
        releaseSquadPreloadCache();
        forceCloseCutIn();
        finishMvpOverlay(false);
        closePerkZoomModal();
        closePickerModals();
        stopCombatVoice();
        const ov = document.getElementById("expeditionOverlay");
        if (ov) ov.classList.remove("open");
        document.body.classList.remove("exp-overlay-open");
        const br = getBridge();
        if (br && typeof br.setPatrolRunning === "function") br.setPatrolRunning(false);
        activeRun = null;
        if (isExpeditionZoneVisible()) setExpeditionBgm("lobby");
        else deactivateExpeditionAudio(true);
        playUi("modal_close");
        renderPrepShell();
    }

    // =========================================================================
    // 4. CUT-IN XÉ KHUNG PERSONA 5 TỨC THÌ (#expCutInOverlay, z: 260)
    // =========================================================================
    function getElementAccent(el) {
        const low = String(el || "").toLowerCase();
        if (low === "burn") return "#f97316";
        if (low === "freeze" || low === "hydro") return "#38bdf8";
        if (low === "corrosion") return "#a855f7";
        if (low === "electric") return "#facc15";
        if (low === "pilgrim") return "#f472b6";
        return "#ff6b2b";
    }

    function playPersonaCutIn(unit, overrideOpts) {
        if (!unit) return Promise.resolve();
        const o = overrideOpts || {};
        const acc = getElementAccent(o.element || (unit.isDorothyAwakened ? "pilgrim" : unit.element));
        const dispName = o.dispName || getUnitDisplayName(unit);
        const titleTxt = o.title || unit.ultName || unit.skillName;
        const vEntry = getUnitVoiceEntry(unit);
        const voiceSrc = o.voiceSrc || (vEntry && vEntry.atk) || "";
        if (voiceSrc) {
            playCombatVoice(voiceSrc, { duckBgm: true });
        }

        // Khi nút 🎬 Ulti đặt TẮT: hiện dải chớp tên Ultimate mini ~0.45s + vẫn phát giọng MP3 cục bộ rồi đánh ngay!
        if (!isUltiAnimOn()) {
            spawnBattleFx(`
                <div class="exp-ulti-mini-flash" style="--exp-ci-acc:${acc};">
                    <span class="exp-ulti-mini-doll">⚡ ${esc(dispName)}</span>
                    <strong class="exp-ulti-mini-title">${esc(titleTxt)}</strong>
                </div>
            `);
            return new Promise((resolve) => setTimeout(resolve, 450));
        }

        const ci = document.getElementById("expCutInOverlay");
        const rig = document.getElementById("expCiDollRig");
        const typo = document.getElementById("expCiTypo");
        if (!ci || !rig || !typo) return Promise.resolve();

        forceCloseCutIn();
        ci.style.setProperty("--exp-ci-acc", acc);
        const imgSrc = o.fullImg || getUnitFullSrc(unit);
        const kickerTxt = o.kicker || `${String(unit.element || "PHYSICAL").toUpperCase()} ULTIMATE`;
        const quoteTxt = o.quote || unit.quoteVi || "Toàn đội yểm trợ — khai hỏa!";

        rig.innerHTML = `
            <img class="ci-shadow" src="${esc(imgSrc)}" alt="" decoding="async">
            <img class="ci-white" src="${esc(imgSrc)}" alt="" decoding="async">
            <img class="ci-main" src="${esc(imgSrc)}" alt="${esc(dispName)}" decoding="async">
        `;
        typo.innerHTML = `
            <div class="exp-ci-meta-row">
                <span class="exp-ci-pop">${esc(kickerTxt)}</span>
                <span class="exp-ci-doll-lbl">${esc(dispName)}</span>
            </div>
            <h2 class="exp-ci-title">${esc(titleTxt)}</h2>
            <div class="exp-ci-quote">“${esc(quoteTxt)}”</div>
        `;
        ci.classList.add("open");

        const spd = (activeRun && activeRun.battle && activeRun.battle.speed === 2) ? 2 : 1;
        const dur = spd === 2 ? 640 : 1120;
        return new Promise((resolve) => {
            cutInResolver = resolve;
            cutInTimer = setTimeout(() => {
                forceCloseCutIn();
            }, dur);
        });
    }

    // =========================================================================
    // 4.5. MÀN ĂN MỪNG THẮNG TRẬN — SPINE VICTORY + RANDOM ROLL MVP (#expMvpOverlay)
    // =========================================================================
    function showVictoryMvpAndThenReward(node, wasAuto, forcedMinRank = 1, customOnDone = null) {
        const finalizeToReward = () => {
            if (!activeRun) return;
            // Trả Doro về trạng thái thường khi rời màn Victory sang REWARD / EXTRACT / MAP!
            (activeRun.party || []).forEach((u) => { if (u) u.isDorothyAwakened = false; });
            if (typeof customOnDone === "function") {
                customOnDone();
                return;
            }
            openRewardScreen("BATTLE", forcedMinRank);
        };

        if (!activeRun) return;
        const survivors = (activeRun.party || []).filter((u) => u && u.hp > 0);
        // Lọc các Doll còn sống có hasMvpVoice === true (loại tuyệt đối 6 Doll không VA & Mayling!)
        const eligible = [];
        survivors.forEach((u) => {
            const v = getUnitVoiceEntry(u);
            if (v && v.hasMvpVoice && v.mvp) {
                eligible.push({ unit: u, voice: v });
            }
        });

        // Nếu cả 4 Doll còn sống đều không có has_mvp_voice -> KHÔNG hiện màn MVP, đi thẳng REWARD!
        if (!eligible.length) {
            mvpSpeakerInfo = null;
            finalizeToReward();
            return;
        }

        // Random Roll chọn ngẫu nhiên 1 Doll phát ngôn Victory (KHÔNG tính theo sát thương!)
        const pick = eligible[Math.floor(Math.random() * eligible.length)];
        const spk = pick.unit;
        const vInfo = pick.voice;
        const spkName = getUnitDisplayName(spk);
        const spkFull = getUnitFullSrc(spk);
        const spkQuote = vInfo.mvpQuote || "Nhiệm vụ hoàn tất — toàn đội an toàn trở về!";
        const sceneImg = (node && node.scene) || "assets/ln/scenes/sanctuary_hills.webp";
        const animOn = Boolean(getBridge() && typeof getBridge().isChibiAnimOn === "function" && getBridge().isChibiAnimOn());

        mvpSpeakerInfo = {
            dollId: spk.dollId,
            name: spkName,
            isDorothyAwakened: Boolean(spk.isDorothyAwakened),
            voice: vInfo.mvp,
            quote: spkQuote,
        };

        const ov = document.getElementById("expMvpOverlay");
        const stage = document.getElementById("expMvpStage");
        if (!ov || !stage) {
            finalizeToReward();
            return;
        }

        const chibisHtml = survivors.map((u, idx) => {
            const uName = getUnitDisplayName(u);
            const useSpineVic = Boolean(animOn && !u.isDorothyAwakened && u.animVictory);
            const src = useSpineVic ? u.animVictory : getUnitChibiSrc(u);
            const delay = (idx * 0.14).toFixed(2);
            return `
                <div class="exp-mvp-chibi ${useSpineVic ? "is-spine" : "is-hop"}" style="animation-delay:${delay}s">
                    <img src="${esc(src)}" alt="${esc(uName)}" decoding="async">
                    <span>${esc(uName)}</span>
                </div>
            `;
        }).join("");

        stage.innerHTML = `
            <img class="exp-mvp-bg" src="${esc(sceneImg)}" alt="" decoding="async">
            <div class="exp-mvp-scrim"></div>
            <div class="exp-mvp-body">
                <div class="exp-mvp-art">
                    <img src="${esc(spkFull)}" alt="${esc(spkName)}" decoding="async">
                </div>
                <div class="exp-mvp-info">
                    <span class="exp-mvp-kicker">${spk.isDorothyAwakened ? "✨ PILGRIM VICTORY // THỨC TỈNH DOROTHY" : "VICTORY // CHIẾN THẮNG GIAO TRANH"}</span>
                    <h2 class="exp-mvp-speaker">${esc(spkName)}</h2>
                    <blockquote class="exp-mvp-quote">“${esc(spkQuote)}”</blockquote>
                    <div class="exp-mvp-chibis">${chibisHtml}</div>
                    <div class="exp-mvp-foot">
                        <button type="button" class="exp-march-btn" id="expMvpContinueBtn">▶ CHỌN THƯỞNG 3 PERK VAULT GIRL</button>
                        <span class="exp-mvp-hint">${wasAuto ? "🤖 AUTO: tự động chuyển sau khi đọc xong thoại..." : "Chạm màn hình / Space / Esc để tiếp tục"}</span>
                    </div>
                </div>
            </div>
        `;

        mvpActive = true;
        mvpOnFinish = finalizeToReward;
        ov.classList.add("open");

        const tok = activeRun.token;
        playCombatVoice(vInfo.mvp, {
            duckBgm: true,
            onEnd: () => {
                if (wasAuto && mvpActive && activeRun && activeRun.token === tok) {
                    if (mvpTimer) clearTimeout(mvpTimer);
                    mvpTimer = setTimeout(() => {
                        if (mvpActive && activeRun && activeRun.token === tok) finishMvpOverlay(true);
                    }, 480);
                }
            },
        });

        // Nếu bật AUTO -> đảm bảo tự chuyển tối đa sau 3.4 giây (chống kẹt tuyệt đối!)
        if (wasAuto) {
            if (mvpTimer) clearTimeout(mvpTimer);
            mvpTimer = setTimeout(() => {
                if (mvpActive && activeRun && activeRun.token === tok) finishMvpOverlay(true);
            }, 3400);
        }
    }

    // =========================================================================
    // 5. HỆ RÚT 3 THẺ ĐỘNG (6 LOẠI) · EncounterEngine DATA-DRIVEN (E01–E34) ·
    //    4 TRẠM TIẾP TẾ (SHOP) · LỤC PHẾ LIỆU (SALVAGE) · TRẠI NGHỈ (REST)
    // =========================================================================
    function checkFlagCondition(flagObj) {
        if (!flagObj || !activeRun) return true;
        const fl = activeRun.flags || {};
        if (flagObj.forbid) {
            if (typeof flagObj.forbid === "string" && Number(fl[flagObj.forbid] || 0) > 0) return false;
            if (typeof flagObj.forbid === "object") {
                for (const [k, v] of Object.entries(flagObj.forbid)) {
                    if (Number(fl[k] || 0) === Number(v)) return false;
                }
            }
        }
        if (flagObj.req) {
            if (typeof flagObj.req === "string" && !(Number(fl[flagObj.req] || 0) > 0)) return false;
            if (typeof flagObj.req === "object") {
                for (const [k, v] of Object.entries(flagObj.req)) {
                    if (Number(fl[k] || 0) !== Number(v)) return false;
                }
            }
        }
        return true;
    }

    function applyFlagMutation(flagObj) {
        if (!flagObj || !activeRun) return;
        if (!activeRun.flags) activeRun.flags = {};
        const persistFlags = [];
        const inspectFlag = (k, v) => {
            if (!v) return;
            if (k === "salvage_civilian_bot" || k === "salvage_tactical_bot" || k === "salvage_heavy_bot") {
                persistFlags.push(k);
            } else if ((k === "arc_auto" && Number(v) >= 3) || k === "arc_auto_3" || k === "arc_automatron_done") {
                persistFlags.push("arc_automatron_done");
            } else if (k === "recruit_dogmeat" || k === "recruit_ursula" || k === "recruit_mech_puppet") {
                persistFlags.push(k);
            }
        };
        if (flagObj.set && typeof flagObj.set === "object") {
            Object.entries(flagObj.set).forEach(([k, v]) => {
                activeRun.flags[k] = v;
                inspectFlag(k, v);
            });
        } else if (typeof flagObj.set === "string") {
            activeRun.flags[flagObj.set] = 1;
            inspectFlag(flagObj.set, 1);
        }
        if (persistFlags.length) {
            if (!Array.isArray(activeRun.earnedSalvageFlags)) activeRun.earnedSalvageFlags = [];
            persistFlags.forEach((pf) => {
                if (!activeRun.earnedSalvageFlags.includes(pf)) activeRun.earnedSalvageFlags.push(pf);
            });
            recordMetaProgress({ salvagedFlags: persistFlags });
        }
        if (flagObj.clear) {
            if (typeof flagObj.clear === "string") delete activeRun.flags[flagObj.clear];
            else if (Array.isArray(flagObj.clear)) flagObj.clear.forEach((k) => { delete activeRun.flags[k]; });
        }
    }

    function hasCompanionOrGuest(compId) {
        if (!activeRun || !compId) return false;
        if (activeRun.companion && activeRun.companion.id === compId && activeRun.companion.hp > 0) return true;
        return (activeRun.guestAssists || []).some((ga) => ga && (ga.ally_id === compId || ga.doll_id === compId));
    }

    function findChoiceAutoPass(autoList, compList) {
        if (!activeRun) return null;
        const data = getExpData();
        const perks = (data && data.perks) || {};
        // 0. Kiểm tra Auto-Pass Đồng Hành Ô #5 / Khung Chi Viện (VD: Dogmeat ở #01 Vault 111, Ada ở #19 T-51)
        if (Array.isArray(compList) && compList.length) {
            for (const cid of compList) {
                if (hasCompanionOrGuest(cid)) {
                    const cDef = data && data.companions && data.companions[cid];
                    const cLabel = (cDef && cDef.label) || cid;
                    return {
                        holder: cLabel,
                        perk: { name: cLabel, icon: (cDef && cDef.sprite) || "assets/patrol/perks/animal_friend.webp", encounter_tag: "COMPANION" },
                        reason: `Đồng hành ${cLabel}`,
                    };
                }
            }
        }
        if (!Array.isArray(autoList) || !autoList.length) return null;
        // 1. Kiểm tra trùng trực tiếp doll_id đang trong đội hình (VD: gfl2_welrod, doll_doro, doll_krolik)
        for (const u of (activeRun.party || [])) {
            if (!u || u.offline) continue;
            if (autoList.includes(u.dollId)) {
                const pk = perks[u.perkSlug] || { name: u.name, icon: "assets/patrol/perks/gun_nut.webp", encounter_tag: "SQUAD" };
                return { holder: getUnitDisplayName(u), perk: pk, reason: `Có ${getUnitDisplayName(u)} trong đội` };
            }
        }
        // 2. Kiểm tra trùng perk_slug đang sở hữu trong chuyến
        for (const sl of getRunAllPerkSlugs()) {
            const pk = perks[sl];
            if (pk && autoList.includes(sl)) {
                return { holder: "Perk Chỉ Huy", perk: pk, reason: `Perk ${pk.name}` };
            }
        }
        // 3. Kiểm tra trùng encounter_tag (VD: TECH, MED, FORCE, RECON, CHARM...)
        for (const u of (activeRun.party || [])) {
            if (!u || u.offline) continue;
            const pk = perks[u.perkSlug];
            if (pk && autoList.includes(pk.encounter_tag)) {
                return { holder: getUnitDisplayName(u), perk: pk, reason: `${pk.name} [${pk.encounter_tag}]` };
            }
        }
        for (const sl of getRunAllPerkSlugs()) {
            const pk = perks[sl];
            if (pk && autoList.includes(pk.encounter_tag)) {
                return { holder: "Perk Đội Hình", perk: pk, reason: `${pk.name} [${pk.encounter_tag}]` };
            }
        }
        return null;
    }

    function calcSpecialCheckRate(checkObj) {
        if (!checkObj || !activeRun) return { stat: "", dc: 0, cur: 0, holder: "", rate: 100, isGamble: false };
        const sp = computeSquadSpecialMax(activeRun.party || []);
        const st = sp[checkObj.stat] || { val: 0, holder: "" };
        const cur = Number(st.val || 0);
        const dc = Number(checkObj.dc || 7);
        if (cur >= dc) return { stat: checkObj.stat, dc, cur, holder: st.holder || "Đội hình", rate: 100, isGamble: false };
        if (!checkObj.allow_gamble) return { stat: checkObj.stat, dc, cur, holder: st.holder || "Đội hình", rate: 0, isGamble: false };
        const diff = dc - cur;
        const rate = Math.max(40, Math.min(70, 75 - diff * 10));
        return { stat: checkObj.stat, dc, cur, holder: st.holder || "Đội hình", rate, isGamble: true };
    }

    function canPayChoiceCost(costObj) {
        if (!costObj || !activeRun) return { ok: true, reason: "" };
        if (costObj.caps && (activeRun.runCaps || 0) < costObj.caps) {
            return { ok: false, reason: `Cần ${costObj.caps} Caps` };
        }
        if (costObj.item && !((activeRun.bag && activeRun.bag[costObj.item]) > 0)) {
            const data = getExpData();
            const it = data && data.fieldItems && data.fieldItems[costObj.item];
            return { ok: false, reason: `Cần 1 ${it ? it.name : costObj.item}` };
        }
        if (Array.isArray(costObj.item_bundle)) {
            const data = getExpData();
            for (const req of costObj.item_bundle) {
                const have = Number((activeRun.bag && activeRun.bag[req.id]) || 0);
                if (have < Number(req.qty || 1)) {
                    const it = data && data.fieldItems && data.fieldItems[req.id];
                    return { ok: false, reason: `Cần ${req.qty}× ${it ? it.name : req.id}` };
                }
            }
        }
        if (costObj.min_active_perks && (activeRun.activePerks || []).length < Number(costObj.min_active_perks)) {
            return { ok: false, reason: `Cần ít nhất ${costObj.min_active_perks} Perk đang mang` };
        }
        if (costObj.fusion_core && (activeRun.fusionCore || 0) < costObj.fusion_core) {
            return { ok: false, reason: `Cần ${costObj.fusion_core}% Pin` };
        }
        return { ok: true, reason: "" };
    }

    function payChoiceCost(costObj) {
        if (!costObj || !activeRun) return;
        if (costObj.caps) adjustRunCaps(-costObj.caps);
        if (costObj.item && activeRun.bag && activeRun.bag[costObj.item] > 0) activeRun.bag[costObj.item] -= 1;
        if (Array.isArray(costObj.item_bundle) && activeRun.bag) {
            costObj.item_bundle.forEach((req) => {
                activeRun.bag[req.id] = Math.max(0, Number(activeRun.bag[req.id] || 0) - Number(req.qty || 1));
            });
        }
        if (costObj.fusion_core) adjustFusionCore(-costObj.fusion_core);
        if (costObj.hp_pct) {
            activeRun.party.forEach((u) => {
                if (u && u.hp > 0 && !u.offline) {
                    u.hp = Math.max(1, u.hp - Math.round(u.maxHp * (costObj.hp_pct / 100)));
                }
            });
        }
        if (costObj.max_hp_pct) {
            activeRun.party.forEach((u) => {
                if (u && !u.offline) {
                    u.maxHp = Math.max(500, Math.round(u.maxHp * (1 - costObj.max_hp_pct / 100)));
                    u.hp = Math.min(u.hp, u.maxHp);
                }
            });
        }
    }

    function getEligibleEncountersForNode(node, preferGroup = "") {
        const data = getExpData();
        const rawDb = Array.isArray(data && data.encountersDb) ? data.encountersDb.slice() : [];
        if (data && data.caravanEscort) rawDb.push(data.caravanEscort);
        // Lọc chặt vùng địa lý: tạm cất mọi sự kiện ngoài Bắc Commonwealth (VD: E29 Combat Zone -> boston_downtown)
        const db = rawDb.filter((enc) => !enc.region || enc.region === "north_commonwealth");
        if (!db.length || !activeRun) return [];
        const squadIds = new Set((activeRun.party || []).map((u) => u && u.dollId).filter(Boolean));
        const tier = Math.max(1, Number((node && node.tier) || 1));

        const isHiddenBySquad = (enc) => {
            if (enc.squad_mode === "hide") {
                const targets = Array.isArray(enc.target_dolls) && enc.target_dolls.length
                    ? enc.target_dolls
                    : (Array.isArray(enc.exclude_if_in_squad) ? enc.exclude_if_in_squad : []);
                return targets.some((id) => squadIds.has(id));
            }
            if (enc.squad_mode === "variant") return false;
            return Array.isArray(enc.exclude_if_in_squad) && enc.exclude_if_in_squad.some((id) => squadIds.has(id));
        };

        let list = db.filter((enc) => {
            if (!enc.repeatable && activeRun.usedEncounterIds.includes(enc.id)) return false;
            if (node && node.isSettlement && enc.no_settlement) return false;
            if (enc.id === "E38") {
                const dlv = Number((activeRun.flags && activeRun.flags.dummy_lv) || 0);
                if (dlv >= 3) return false;
                if (dlv === 2 && tier < 3) return false;
            }
            if (Array.isArray(enc.tiers) && enc.tiers.length && !enc.tiers.includes(tier)) return false;
            if (isHiddenBySquad(enc)) return false;
            if (enc.requires_flag && !checkFlagCondition({ req: enc.requires_flag })) return false;
            if (enc.flag && !checkFlagCondition(enc.flag)) return false;
            return true;
        });
        // Nếu cạn pool theo Vành đai -> nới tier (vẫn giữ region, settlement lore, squad_mode hide & flag)
        if (!list.length) {
            list = db.filter((enc) => {
                if (!enc.repeatable && activeRun.usedEncounterIds.includes(enc.id)) return false;
                if (node && node.isSettlement && enc.no_settlement) return false;
                if (enc.id === "E38" && Number((activeRun.flags && activeRun.flags.dummy_lv) || 0) >= 3) return false;
                if (isHiddenBySquad(enc)) return false;
                if (enc.requires_flag && !checkFlagCondition({ req: enc.requires_flag })) return false;
                if (enc.flag && !checkFlagCondition(enc.flag)) return false;
                return true;
            });
        }
        if (preferGroup) {
            const sub = list.filter((e) => e.group === preferGroup);
            if (sub.length) return sub;
        }
        return list;
    }

    function buildDrumlinOrderUpEncounter() {
        const data = getExpData();
        const base = (data && data.drumlinOrderUp) || {
            id: "E_ORDER_UP",
            signal: "⚖️ ĐỐI ĐẦU TẠI DRUMLIN DINER · ORDER UP",
            title: "Order Up — Căng Thẳng Tại Drumlin Diner",
            artImage: "assets/patrol/vendors/trudy.webp",
            artKind: "npc",
            artCaption: "Trudy đối đầu Wolfgang & Simone trước cửa Drumlin Diner",
            desc: "Trước cửa quán ăn Drumlin Diner, Wolfgang và Simone đang chĩa súng đòi Trudy trả món nợ mua Jet của con trai cô (Patrick). Cửa quán đang khóa chặt — bạn phải giải quyết vụ đối đầu này trước khi giao dịch!",
        };
        return Object.assign({}, base, {
            choices: [
                {
                    id: "A",
                    label: "Đàm phán hòa bình — Thuyết phục Trudy trả nợ cho Wolfgang",
                    desc: "Cả Trudy LẪN Wolfgang đều sống! Mở Quầy Tổng Hợp Trudy + Kệ Phụ Thuốc/Chem giá ưu đãi của Wolfgang ngay trong Shop Drumlin.",
                    check_special: { stat: "C", dc: 8, allow_gamble: true },
                    autopass_perk: ["local_leader", "CHARM"],
                    order_up_action: "peace",
                    result_ok: "Trudy thở dài đồng ý thanh toán nợ — Wolfgang hạ súng và quyết định mở thêm kệ thuốc Chem phụ ngay cạnh quầy Trudy!",
                    result_fail: "Wolfgang mất kiên nhẫn nổ súng cảnh cáo! Không khí căng như dây đàn — hãy chọn lại cách xử lý hoặc rút lui.",
                },
                {
                    id: "B",
                    label: "Đe dọa Wolfgang & Simone rút lui khỏi quán",
                    desc: "Dọa Wolfgang cuốn gói ngay lập tức ➔ Trudy cảm kích thưởng +50 Caps và mở khóa Quầy Trudy.",
                    check_special: { stat: "C", dc: 9, allow_gamble: true },
                    autopass_perk: ["intimidation", "terrifying_presence"],
                    order_up_action: "intimidate",
                    result_ok: "Wolfgang tái mặt kéo Simone chạy thục mạng! Trudy mừng rỡ mở cửa quán và gửi tặng +50 Caps cảm ơn!",
                    result_fail: "Wolfgang cười khẩy không chịu lùi bước — cuộc đối đầu vẫn tiếp diễn!",
                },
                {
                    id: "C",
                    label: "Về phe Trudy — Nổ súng hạ Wolfgang & Simone",
                    desc: "Đánh 1 trận dọn Wolfgang & Simone ➔ Trudy thưởng +75 Caps và mở khóa Quầy Trudy.",
                    trigger_combat: true,
                    order_up_action: "side_trudy",
                    result_ok: "Đội hình Elmo che chắn cho Trudy — Wolfgang và Simone giương súng phản công!",
                },
                {
                    id: "D",
                    label: "Về phe Wolfgang — Ép / Hạ gục Trudy chiếm quán",
                    desc: "Hạ Trudy ➔ Wolfgang thưởng +90 Caps, đóng vĩnh viễn Quầy Trudy nhưng mở Quầy Chợ Đen Chem của riêng Wolfgang tại Drumlin!",
                    trigger_combat: true,
                    order_up_action: "side_wolfgang",
                    result_ok: "Wolfgang nhếch mép gật đầu — Trudy rút súng từ sau quầy bar quyết tử!",
                },
                {
                    id: "E",
                    label: "Rút lui chưa can thiệp",
                    desc: "Rời khỏi Drumlin Diner an toàn — lần sau quay lại vẫn tiếp tục vụ đối đầu này.",
                    order_up_action: "leave",
                    result_ok: "Bạn lùi lại quan sát từ xa — cửa Drumlin Diner vẫn đóng chặt chờ người giải quyết.",
                },
            ],
        });
    }

    function isCampaignBossTargetNode(node) {
        if (!activeRun || !node) return false;
        const c = activeRun.campaign;
        if (!c || c.completed) return false;
        const bossOrd = Number(activeRun.bossNodeId || c.targetOrder || 0);
        if (Number(node.order) !== bossOrd) return false;
        if (c.id === "camp_north_clear") return true;
        return Boolean(node.hasBoss && node.tier >= 4);
    }

    function buildPersicaLabEncounter() {
        const data = getExpData();
        const base = (data && data.persicaLab) || {
            id: "E_PERSICA_LAB",
            group: "persica_lab",
            signal: "🧪 PHÒNG THÍ NGHIỆM DÃ CHIẾN · 16LAB",
            title: "Phòng Thí Nghiệm Dã Chiến Của Tiến Sĩ Persica",
            artImage: "assets/tdolls/speaker_persica_full.webp",
            artKind: "doll_full",
            artCaption: "Tiến Sĩ Persica — Chuyên Gia Ép Xung Neural 16Lab",
            desc: "Giữa đống thiết bị bốc khói cà phê đặc quánh, Tiến sĩ Persica ngáp dài vẫy tay: \"Khung Neural của đội cô chật khe Perk rồi đúng không? Chọn 1 trong 2 phương án trả giá bên dưới để tôi ép xung mở thêm khe!\"",
            maxExpansions: 2,
            baseCapsCost: 110,
            secondCapsCost: 160,
        };
        const expCnt = Number((activeRun && activeRun.persicaExpansions) || 0);
        const capsCost = expCnt >= 1 ? Number(base.secondCapsCost || 160) : Number(base.baseCapsCost || 110);
        const itemBundles = [
            { label: "2× Stimpak", req: [{ id: "stimpak", qty: 2 }] },
            { label: "1× Lựu Đạn Plasma + 1× Jet", req: [{ id: "plasma_grenade", qty: 1 }, { id: "jet", qty: 1 }] },
            { label: "1× Nuka-Cola Quantum", req: [{ id: "quantum", qty: 1 }] },
        ];
        const pickedBundle = itemBundles[Math.floor(Math.random() * itemBundles.length)];
        const slot = getPerkSlotUsage();
        const capMax = (data && data.mapConfig && data.mapConfig.maxPerkSlotsCap) || 8;
        const canAddTwo = Math.min(capMax, slot.max + 2) - slot.max;

        const allOffers = [
            {
                key: "caps",
                label: "Trả Tiền Nghiên Cứu",
                desc: `Nộp ${capsCost} Run Caps ➔ mở ngay +1 Khe Perk (${slot.max} ➔ ${Math.min(capMax, slot.max + 1)} khe).`,
                cost: { caps: capsCost },
                persica_action: { type: "expand", delta: 1 },
                result_ok: `Persica nhấp ngụm cà phê rồi vặn tua-vít — khung Neural được mở rộng thêm +1 Khe Perk (${Math.min(capMax, slot.max + 1)} khe)!`,
            },
            {
                key: "hp",
                label: "Lấy Mẫu Thử Cơ Thể",
                desc: `Trích mẫu Neural (-15% Max HP toàn đội tới hết chuyến) ➔ mở ngay +1 Khe Perk (${slot.max} ➔ ${Math.min(capMax, slot.max + 1)} khe).`,
                cost: { max_hp_pct: 15 },
                persica_action: { type: "expand", delta: 1 },
                result_ok: `Dữ liệu mẫu sinh trắc vừa khớp hoàn hảo — toàn đội hơi mệt nhưng đã mở rộng thêm +1 Khe Perk (${Math.min(capMax, slot.max + 1)} khe)!`,
            },
            {
                key: "items",
                label: `Nộp Vật Phẩm (${pickedBundle.label})`,
                desc: `Giao ${pickedBundle.label} từ túi CAMP ➔ mở ngay +1 Khe Perk (${slot.max} ➔ ${Math.min(capMax, slot.max + 1)} khe).`,
                cost: { item_bundle: pickedBundle.req, item_bundle_label: pickedBundle.label },
                persica_action: { type: "expand", delta: 1 },
                result_ok: `Persica gật gù thu nhận ${pickedBundle.label} và mở khóa thành công +1 Khe Perk (${Math.min(capMax, slot.max + 1)} khe)!`,
            },
            {
                key: "sacrifice",
                label: "Tái Cấu Trúc Cưỡng Bức (Hy Sinh 1 Perk)",
                desc: `Hy sinh 1 Perk ngẫu nhiên đang mang ➔ mở ngay +${Math.max(1, canAddTwo)} Khe Perk mới (tối đa trần ${capMax} khe)!`,
                cost: { min_active_perks: 1 },
                persica_action: { type: "sacrifice_expand", delta: 2 },
                result_ok: `Quá trình Tái Cấu Trúc Cưỡng Bức thành công — hy sinh 1 lõi cũ để giải phóng thêm khung trống lên ${Math.min(capMax, slot.max + 2)} Khe Perk!`,
            },
        ];

        // Bốc ngẫu nhiên 2 phương án trả giá khác nhau (ưu tiên có ít nhất 1 phương án người chơi có thể chọn nếu được)
        const shuffled = allOffers.slice().sort(() => Math.random() - 0.5);
        const twoOffers = shuffled.slice(0, 2);
        const choices = [
            Object.assign({ id: "A" }, twoOffers[0]),
            Object.assign({ id: "B" }, twoOffers[1]),
            {
                id: "C",
                label: "Để lần sau, cảm ơn Tiến sĩ",
                desc: "Từ chối lịch sự và tiếp tục hành quân an toàn.",
                persica_action: { type: "leave" },
                result_ok: "Persica vẫy tay uể oải: \"Ừm, khi nào chật khe Perk quá thì quay lại tìm tôi nhé...\"",
            },
        ];

        return Object.assign({}, base, { choices });
    }

    function pickEncounterForNode(node, excludeIds = [], preferAnomaly = false) {
        const data = getExpData();
        const capMax = (data && data.mapConfig && data.mapConfig.maxPerkSlotsCap) || 8;
        const slot = getPerkSlotUsage();
        const nodeTier = Number((node && node.tier) || 1);
        // V5.3b2: KHÓA CỨNG Lab Tiến Sĩ Persica CHỈ xuất hiện ở Vành Đai 3–4 (Ô Vàng/Cam & Ô Đỏ), CẤM ở Vành Đai 1–2!
        if (
            activeRun &&
            nodeTier >= 3 &&
            (activeRun.persicaExpansions || 0) < 2 &&
            slot.max < capMax &&
            slot.used >= slot.max - 1 &&
            !excludeIds.includes("E_PERSICA_LAB") &&
            Math.random() < 0.48
        ) {
            return buildPersicaLabEncounter();
        }

        // V5.4b: Chuỗi 2 chặng Soppo & Bộ 3 Dinergate khi Soppo KHÔNG ở trong đội 4 người
        if (activeRun && !hasSoppoInSquad() && getNextUnownedDinergateBp()) {
            const soppoList = Array.isArray(data && data.soppoBpEncounters) ? data.soppoBpEncounters : [];
            if (activeRun.soppoBpStep === 1 && (activeRun.stepsTaken || 0) >= (activeRun.soppoBpDueStep || 0) && !excludeIds.includes("E_SOPPO_BP_2")) {
                const e2 = soppoList.find((x) => x.id === "E_SOPPO_BP_2");
                if (e2) return e2;
            }
            if (activeRun.soppoBpStep === 0 && (activeRun.stepsTaken || 0) >= 1 && !excludeIds.includes("E_SOPPO_BP_1") && Math.random() < 0.30) {
                const e1 = soppoList.find((x) => x.id === "E_SOPPO_BP_1");
                if (e1) return e1;
            }
        }

        // V5.4b: 5 Màn Thức Tỉnh Challenge Perk (V1 ➔ V2) khi đội đang mang phiên bản V1
        if (activeRun && Array.isArray(data && data.awakenEncounters)) {
            const awakenReady = data.awakenEncounters.filter((aw) => {
                if (!aw || !aw.perkId) return false;
                if (excludeIds.includes(aw.id) || (activeRun.usedEncounterIds || []).includes(aw.id)) return false;
                if (!hasRunPerk(aw.perkId)) return false;
                if (isChallengeV2Active(aw.perkId)) return false;
                if (Array.isArray(aw.tiers) && aw.tiers.length && !aw.tiers.includes(nodeTier)) return false;
                return true;
            });
            if (awakenReady.length && Math.random() < 0.38) {
                return awakenReady[Math.floor(Math.random() * awakenReady.length)];
            }
        }

        let pool = getEligibleEncountersForNode(node).filter((e) => !excludeIds.includes(e.id));
        if (!pool.length) pool = getEligibleEncountersForNode(node);
        if (!pool.length) return null;

        // Ưu tiên Arc tiếp theo đang dang dở nếu đủ điều kiện cờ
        const arcNext = pool.find((e) => e.group === "story_arc" && e.arc_step >= 2);
        if (arcNext && Math.random() < 0.65) return arcNext;

        // Trong Radstorm ×2: nhân đôi cơ hội bốc Sự Kiện Dị Thường (E15-E20)
        if (preferAnomaly || (activeRun && activeRun.radstorm && Math.random() < 0.52)) {
            const anomalies = pool.filter((e) => e.group === "crossover_alt");
            if (anomalies.length) return anomalies[Math.floor(Math.random() * anomalies.length)];
        }
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function getTeamHealthStatus() {
        if (!activeRun || !activeRun.party.length) return { avgPct: 100, offlineCount: 0 };
        let sum = 0;
        let off = 0;
        activeRun.party.forEach((u) => {
            if (!u || u.offline || u.hp <= 0) off += 1;
            else sum += (u.hp / Math.max(1, u.maxHp)) * 100;
        });
        return { avgPct: Math.round(sum / activeRun.party.length), offlineCount: off };
    }

    // --- HỆ RÚT 3 THẺ ĐỘNG (6 LOẠI THẺ · CẤM 3 LÁ TRÙNG · LOW-HP MERCY · RADSTORM) ---
    function rollNodeCards(node) {
        if (!activeRun || !node) return [];
        if (activeRun.nodeCardsByOrder[node.order]) {
            return activeRun.nodeCardsByOrder[node.order];
        }
        const data = getExpData();
        const isRad = Boolean(activeRun.radstorm);
        const hpStat = getTeamHealthStatus();
        const lowHpMercy = hpStat.avgPct < 45 || hpStat.offlineCount > 0;
        const usedEncIds = [];

        const makeCard = (kind, dir) => {
            if (kind === "shop") {
                const shopDef = node.isShop
                    ? ((data && data.shops && data.shops[node.order]) || {})
                    : ((data && data.roamingShop) || {
                        label: "Thương Nhân Lưu Động",
                        keeper: "Trashcan Carla",
                        specialty: "Vật phẩm CAMP giới hạn · 3 lá Perk · Giao dịch đường trường",
                    });
                return {
                    dir,
                    kind: "shop",
                    badge: node.isShop ? "🛒 TRẠM TIẾP TẾ · 0% PIN" : "🛒 THƯƠNG NHÂN LƯU ĐỘNG",
                    title: node.isShop ? (shopDef.label || "Trạm Tiếp Tế") : "Thương Nhân Lưu Động — Trashcan Carla",
                    sub: `${shopDef.keeper || "Trashcan Carla"} — ${shopDef.specialty || "Hàng dã chiến giới hạn & Perk Vault Girl"}`,
                    accent: "shop",
                };
            }
            if (kind === "boss" || kind === "arc_boss") {
                const arcBoss = getEligibleEncountersForNode(node).find((e) => e.group === "story_arc" && e.arc_step === 3);
                if (kind === "arc_boss" && arcBoss) {
                    usedEncIds.push(arcBoss.id);
                    return {
                        dir,
                        kind: "encounter",
                        encId: arcBoss.id,
                        badge: arcBoss.signal || "💀 CHUNG KẾT CỐT TRUYỆN ARC",
                        title: arcBoss.title,
                        sub: "Trận quyết đấu cuối chuỗi Arc — Thưởng Perk Rank 3 MAX!",
                        accent: "boss",
                    };
                }
                return {
                    dir,
                    kind: "boss",
                    badge: "💀 TRÙM VÙNG ĐỎ",
                    title: node.bossName || `Đột Kích Trùm ${node.shortName}`,
                    sub: `Hỏa lực tối đa · Thưởng ×${Number(node.rewardMult || 3).toFixed(1)} Run Caps & Perk hiếm`,
                    accent: "boss",
                };
            }
            if (kind === "elite") {
                if (node.isSettlement) {
                    return {
                        dir,
                        kind: "elite",
                        badge: "🛡️ PHÒNG THỦ LÀNG 2–3 ĐỢT · ×1.8 CAPS",
                        title: `Đánh Đuổi Tập Kích Làng ${node.shortName}`,
                        sub: "Toán Raider Giáp Nặng / Super Mutant áp sát khu định cư theo từng đợt — đẩy lùi nhận quà dân làng!",
                        accent: "elite",
                    };
                }
                return {
                    dir,
                    kind: "elite",
                    badge: isRad ? "☠️ Ổ TINH ANH · RADSTORM ×2" : "☠️ Ổ ĐỊCH TINH ANH · ×1.8 CAPS",
                    title: `Ổ Địch Tinh Anh ${node.shortName}`,
                    sub: "Quái mạnh hơn nhưng rơi ×1.8 Run Caps & ưu tiên nâng Rank Perk!",
                    accent: "elite",
                };
            }
            if (kind === "combat") {
                if (node.isSettlement) {
                    return {
                        dir,
                        kind: "combat",
                        badge: "🛡️ PHÒNG THỦ KHU ĐỊNH CƯ",
                        title: `Đánh Đuổi Tập Kích Làng ${node.shortName}`,
                        sub: "Toán Raider / Super Mutant đang tập kích hàng rào làng — giữ vững nhiều đợt để ăn thưởng lớn!",
                        accent: "combat",
                    };
                }
                const eNames = (node.enemyPool || []).slice(0, 2).map((eid) => (data && data.enemies && data.enemies[eid] && data.enemies[eid].label) || "Địch").join(" · ");
                return {
                    dir,
                    kind: "combat",
                    badge: isRad ? "⚔️ GIAO TRANH · RADSTORM ×2" : "⚔️ ĐỤNG ĐỘ TIỀN TUYẾN",
                    title: `Càn Quét Chốt ${node.shortName}`,
                    sub: `Trinh sát phát hiện: ${eNames || "Toán tuần tra địch"}`,
                    accent: "combat",
                };
            }
            if (kind === "salvage") {
                if (isInhabitedNode(node)) {
                    return {
                        dir,
                        kind: "rumor",
                        badge: "📋 TIN ĐỒN & HỢP ĐỒNG",
                        title: `Tin Đồn & Hợp Đồng · ${node.shortName}`,
                        sub: "Hỏi tin trinh sát, nhận hợp đồng dọn mối họa ven làng hoặc đổi đồ tiếp tế nhanh.",
                        accent: "rumor",
                    };
                }
                return {
                    dir,
                    kind: "salvage",
                    badge: "⚙️ LỤC PHẾ LIỆU · RỦI RO/THƯỞNG",
                    title: `Kho Phế Liệu ${node.shortName}`,
                    sub: "Thu gom Caps & Tech Scrap — có thể đánh liều lục sâu tìm đồ hiếm!",
                    accent: "salvage",
                };
            }
            if (kind === "rest") {
                return {
                    dir,
                    kind: "rest",
                    badge: lowHpMercy ? "⛺ TRẠI NGHỈ KHẨN CẤP" : "⛺ TRẠI NGHỈ DÃ CHIẾN",
                    title: `Điểm Trú Ẩn ${node.shortName}`,
                    sub: "Chọn 1: Hồi 35% HP đội · Glitch Reboot miễn phí · Sửa 50% Robot + Nạp +15% Pin",
                    accent: "rest",
                };
            }
            // Default: encounter
            const enc = pickEncounterForNode(node, usedEncIds, isRad);
            if (!enc) return makeCard("salvage", dir);
            usedEncIds.push(enc.id);
            const accent = enc.group === "crossover_alt" ? "anomaly"
                : (enc.group === "story_arc" ? "arc"
                : (enc.group === "multi_wave" ? "elite" : "event"));
            return {
                dir,
                kind: "encounter",
                encId: enc.id,
                badge: enc.signal || "❓ SỰ KIỆN ĐẤT HOANG",
                title: enc.title,
                sub: (enc.desc || "").slice(0, 74) + ((enc.desc || "").length > 74 ? "…" : ""),
                accent,
            };
        };

        // Chọn 3 loại thẻ cho 3 vị trí [left, center, right]
        const slots = [null, null, null]; // 0:left, 1:center, 2:right
        const counts = { encounter: 0, combat: 0, salvage: 0, rest: 0, shop: 0 };

        // 1. Khóa giữa (center) cho Trùm Vành Đai 4 hoặc Arc 3/3
        const readyArc3 = getEligibleEncountersForNode(node).find((e) => e.group === "story_arc" && e.arc_step === 3);
        if (node.hasBoss || node.tier >= 4) {
            slots[1] = "boss";
            counts.combat += 1;
        } else if (readyArc3) {
            slots[1] = "arc_boss";
            counts.encounter += 1;
        }

        // 2. 100% xuất hiện Thương Nhân ở 4 mốc Shop cố định (#8, #11, #14, #12)
        if (node.isShop) {
            slots[2] = "shop";
            counts.shop += 1;
        }

        // 3. Low-HP Mercy: HP TB < 45% hoặc có Doll Offline -> 60% đảm bảo Trại Nghỉ hoặc Shop (Carla chỉ xuất hiện sau khi vào Concord!)
        const carlaRobbed = Boolean(activeRun.flags && activeRun.flags.carla_robbed);
        const carlaUnlocked = Boolean(activeRun.flags && activeRun.flags.carla_unlocked) && !carlaRobbed;
        if (lowHpMercy && counts.rest === 0 && counts.shop === 0 && Math.random() < 0.60) {
            const idx = slots[0] === null ? 0 : (slots[2] === null ? 2 : 1);
            slots[idx] = (!carlaUnlocked || Math.random() < 0.72) ? "rest" : "shop";
            if (slots[idx] === "rest") counts.rest += 1;
            else counts.shop += 1;
        }

        // 4. V5.3b2: Ở mốc thường, ~40% khả năng rút bộ 2 Sự Kiện + 1 Thẻ Phi Giao Tranh (Lục Phế Liệu / Trại Nghỉ / Shop) thay vì ép luôn có Đấm Nhau!
        const nonCombatRoll = !node.hasBoss && !node.isShop && slots[0] === null && slots[1] === null && slots[2] === null && Math.random() < 0.40;
        if (nonCombatRoll) {
            slots[0] = "encounter";
            slots[2] = "encounter";
            counts.encounter = 2;
            const utilityPool = ["salvage", "rest"];
            if (carlaUnlocked) utilityPool.push("shop");
            const uKind = utilityPool[Math.floor(Math.random() * utilityPool.length)];
            slots[1] = uKind;
            counts[uKind] = 1;
        } else {
            // Đảm bảo ít nhất 1 lá Giao Tranh / Tinh Anh ở giữa nếu giữa còn trống
            if (slots[1] === null) {
                const eliteChance = isRad ? 0.56 : (node.tier >= 3 ? 0.34 : 0.16);
                slots[1] = Math.random() < eliteChance ? "elite" : "combat";
                counts.combat += 1;
            }
            // Đảm bảo ít nhất 1 lá Sự Kiện ở cánh trái nếu cánh trái còn trống
            if (slots[0] === null && counts.encounter < 2) {
                slots[0] = "encounter";
                counts.encounter += 1;
            }
        }

        // 5. Điền nốt các ô còn trống tuân thủ giới hạn: encounter <= 2, combat <= 2, salvage <= 1, rest <= 1, shop <= 1 (chỉ ra Carla khi đã mở Concord!)
        const hasNormalCombat = slots.includes("combat");
        const pickFillerKind = () => {
            const candidates = [];
            if (counts.encounter < 2) {
                candidates.push({ k: "encounter", w: isRad ? 38 : 34 });
            }
            if (counts.salvage < 1) candidates.push({ k: "salvage", w: 26 });
            if (counts.rest < 1) candidates.push({ k: "rest", w: lowHpMercy ? 38 : 18 });
            if (counts.shop < 1 && !node.isShop && carlaUnlocked) candidates.push({ k: "shop", w: 18 });
            if (counts.combat < 2) {
                candidates.push({ k: hasNormalCombat ? "elite" : (isRad ? "elite" : "combat"), w: isRad ? 26 : 14 });
            }
            const totalW = candidates.reduce((s, c) => s + c.w, 0);
            let roll = Math.random() * totalW;
            for (const c of candidates) {
                roll -= c.w;
                if (roll <= 0) return c.k;
            }
            return "salvage";
        };

        for (let i = 0; i < 3; i++) {
            if (slots[i] !== null) continue;
            const k = pickFillerKind();
            slots[i] = k;
            if (k === "encounter") counts.encounter += 1;
            else if (k === "combat" || k === "elite") counts.combat += 1;
            else if (k === "salvage") counts.salvage += 1;
            else if (k === "rest") counts.rest += 1;
            else if (k === "shop") counts.shop += 1;
        }

        const dirs = ["left", "center", "right"];
        const built = slots.map((k, idx) => makeCard(k, dirs[idx]));
        activeRun.nodeCardsByOrder[node.order] = built;
        return built;
    }

    function openEncounterById(encId, dir = "left", extraOpts = {}) {
        const data = getExpData();
        const node = getNodeByOrder(activeRun.currentOrder);
        let enc = null;
        if (encId === "E_PERSICA_LAB") {
            enc = buildPersicaLabEncounter();
        } else if (encId === "E_ORDER_UP") {
            enc = buildDrumlinOrderUpEncounter();
        } else if (encId === "E_OUTPOST_ASSAULT") {
            enc = buildOutpostAssaultEncounter();
        } else if (encId === "E_CARAVAN_ESCORT" && data && data.caravanEscort) {
            enc = data.caravanEscort;
        } else {
            const awList = (data && data.awakenEncounters) || [];
            const spList = (data && data.soppoBpEncounters) || [];
            const db = (data && data.encountersDb) || [];
            enc = awList.find((e) => e.id === encId)
                || spList.find((e) => e.id === encId)
                || db.find((e) => e.id === encId);
        }
        if (!enc) {
            if (node) startBattleForNode(node);
            return;
        }
        // V5.4b: Ghi nhận vào Sổ Ký Ức (X/68) mỗi khi chạm Encounter E01..E68
        if (/^E\d{2}$/.test(String(enc.id || ""))) {
            recordExpStats({ seenEncounters: [enc.id] });
        }
        // V5.4b: Điền động sprite & tên Dinergate kế tiếp cho chặng 2 Soppo
        if (enc.id === "E_SOPPO_BP_2") {
            const nextBp = getNextUnownedDinergateBp();
            if (nextBp) {
                enc = Object.assign({}, enc, {
                    artImage: nextBp.sprite || enc.artImage,
                    artCaption: `${nextBp.name} — Bản Vẽ Dinergate tự chế của Soppo!`,
                    desc: `Tiếng chân máy chạy lạch cạch vang lên: Soppo hớn hở bế chú ${nextBp.name} vừa hàn xong chạy tới trao tận tay bạn cuộn Bản Vẽ Kỹ Thuật!`,
                });
            }
        }
        // V5.4b: squad_mode: "variant" — Khi Doll mục tiêu đang ở trong đội 4 người -> KHÔNG ẩn, tự đổi lời thoại biến thể + Auto-Pass 100% + khóa nhánh đẻ bản sao temp_slot6 trùng lặp!
        if (enc.squad_mode === "variant" && Array.isArray(enc.target_dolls) && enc.target_dolls.length) {
            const squadParty = activeRun.party || [];
            const matchedUnits = squadParty.filter((u) => u && enc.target_dolls.includes(u.dollId));
            if (matchedUnits.length > 0) {
                const squadIds = new Set(squadParty.map((u) => u && u.dollId).filter(Boolean));
                const mNames = Array.from(new Set(matchedUnits.map((u) => getUnitDisplayName(u)))).join(" & ");
                const clonedChoices = (enc.choices || []).map((ch, idx) => {
                    const cCopy = Object.assign({}, ch);
                    const hasDupTempSlot6 = Boolean(cCopy.guest_assist && cCopy.guest_assist.mode === "temp_slot6" && squadIds.has(cCopy.guest_assist.doll_id));
                    if (hasDupTempSlot6) {
                        delete cCopy.guest_assist;
                        cCopy.reward = Object.assign({}, cCopy.reward || {}, {
                            caps: Number((cCopy.reward && cCopy.reward.caps) || 0) + 30,
                            energy: Math.max(20, Number((cCopy.reward && cCopy.reward.energy) || 0)),
                        });
                        cCopy.desc = `${cCopy.desc || ""} [🤝 ${mNames} đã ở trong đội: chuyển thành buff trực tiếp +30 Caps & +20% Nộ, không nhân bản trùng!]`;
                    }
                    if (idx === 0 || cCopy.check_special || cCopy.autopass_perk || hasDupTempSlot6) {
                        cCopy.squadVariantAutoPass = true;
                        cCopy.squadVariantDollName = mNames;
                    }
                    return cCopy;
                });
                enc = Object.assign({}, enc, {
                    isSquadVariant: true,
                    signal: `${enc.signal || "🤝 ĐỒNG ĐỘI TRONG ĐỘI"} · 🤝 BIẾN THỂ ĐỘI HÌNH (${mNames.toUpperCase()})`,
                    desc: enc.variant_desc || enc.desc,
                    choices: clonedChoices,
                });
            }
        }
        // V5.3d: Leo thang 3 cấp cho E38 (Đơn Vị Dummy 0348 Học Hỏi: dummy_lv 0 -> 1 -> 2 -> 3)
        if (enc.id === "E38") {
            const dlv = Number((activeRun.flags && activeRun.flags.dummy_lv) || 0);
            if (dlv === 1) {
                enc = Object.assign({}, enc, {
                    desc: "Đơn vị Dummy 0348 bạn từng sửa lại xuất hiện với bộ vỏ tự vá gọn gàng! Nó giơ cao túi Run Caps và xin được bắn yểm trợ cho trận kế tiếp để ghi thêm dữ liệu tác chiến.",
                    choices: [
                        {
                            id: "A",
                            label: "Nhận quà tiếp tế & cho Dummy 0348 bắn chi viện trận tới",
                            desc: "Nhận +45 Caps & đầu trận kế tiếp Dummy 0348 bắn phủ đầu bào 25% HP địch (nâng cấp Dummy lên bậc 2)!",
                            flag: {"set": {"dummy_lv": 2}},
                            reward: { caps: 45 },
                            guest_assist: {
                                ally_id: "gfl2_support_scholar",
                                name: "Dummy 0348",
                                sprite: "assets/patrol/sprites/gfl2_support_scholar.webp",
                                mode: "pre_strike",
                                duration_battles: 1,
                                hp_cut_pct: 25,
                                target: "all",
                                desc: "Dummy 0348 bắn phủ đầu bào 25% HP toàn bộ địch",
                            },
                            result_ok: "Dummy 0348 gửi tặng +45 Caps và hiệu chỉnh nòng súng sẵn sàng chi viện đầu trận tới!",
                        },
                        {
                            id: "B",
                            label: "Khen ngợi nó rồi nhận +55 Caps đi tiếp",
                            desc: "Thu +55 Caps và nâng Dummy lên bậc 2.",
                            flag: {"set": {"dummy_lv": 2}},
                            reward: { caps: 55 },
                            result_ok: "Dummy 0348 nhấp nháy đèn mừng rỡ gửi +55 Caps rồi tiếp tục tự rèn luyện!",
                        },
                    ],
                });
            } else if (dlv >= 2) {
                enc = Object.assign({}, enc, {
                    desc: "Một đơn vị Dummy 0348 nâng cấp cứng cáp với đầy đủ giáp phản ứng bước tới chào điều lệnh chuẩn xác: \"Đã hoàn tất chu trình học chiến thuật — xin phép gia nhập đội hình chi viện tới hết chuyến!\"",
                    choices: [
                        {
                            id: "A",
                            label: "Thu nạp Dummy 0348 Tiến Hóa vào khung Chi Viện tới hết chuyến",
                            desc: "Dummy 0348 nhảy thẳng vào khung CHI VIỆN & TRIỆU HỒI chiến đấu cùng đội tới hết chuyến!",
                            flag: {"set": {"dummy_lv": 3}},
                            guest_assist: {
                                ally_id: "gfl2_support_scholar",
                                name: "Dummy 0348",
                                sprite: "assets/patrol/sprites/gfl2_support_scholar.webp",
                                mode: "temp_slot6",
                                duration_battles: 99,
                                atk_mult: 1.4,
                                desc: "Dummy 0348 tiến hóa chiến đấu tới hết chuyến",
                            },
                            result_ok: "Dummy 0348 khóa khớp vũ khí gia nhập khung Chi Viện — đồng hành sát cánh tới hết chuyến!",
                        },
                        {
                            id: "B",
                            label: "Nhờ nó tiếp tế +90 Caps & +25% Fusion Core",
                            desc: "Thu gọn vật tư hỗ trợ và hoàn tất chuỗi Dummy 0348.",
                            flag: {"set": {"dummy_lv": 3}},
                            reward: { caps: 90, fusion_core: 25 },
                            result_ok: "Dummy 0348 chuyển giao toàn bộ kho tiếp tế (+90 Caps & +25% Pin) rồi chào tạm biệt!",
                        },
                    ],
                });
            }
        }
        if (enc.id !== "E_PERSICA_LAB" && enc.id !== "E_ORDER_UP" && enc.id !== "E_OUTPOST_ASSAULT" && !enc.repeatable && !activeRun.usedEncounterIds.includes(enc.id)) {
            activeRun.usedEncounterIds.push(enc.id);
        }
        activeRun.cameraPose = dir;
        activeRun.encounter = {
            def: enc,
            resolved: false,
            resultText: "",
            grantedPerk: false,
            grantedPerkMinRank: 1,
            isRoadEncounter: Boolean(extraOpts && extraOpts.isRoadEncounter),
        };
        activeRun.screen = "ENCOUNTER";
        setExpeditionBgm("explore");
        playUi("click");
        addRunLog(`❓ Sự kiện: ${enc.title}`);
        renderOverlayAll();
    }

    function applyEffectBundle(bundle, opts = {}) {
        if (!activeRun || !bundle) return { openRewardRank: 0 };
        const data = getExpData();
        const radMult = activeRun.radstorm ? 2.0 : 1.0;
        let openRewardRank = 0;

        if (bundle.caps) {
            const gain = bundle.caps > 0 ? Math.round(bundle.caps * radMult) : bundle.caps;
            adjustRunCaps(gain);
        }
        if (bundle.scrap) {
            const sMult = (getSynergyTier("I") >= 2 ? 1.2 : 1.0) * radMult;
            const sGain = Math.round(bundle.scrap * sMult);
            activeRun.runTechScrap = Math.max(0, (activeRun.runTechScrap || 0) + sGain);
        }
        if (bundle.hp_pct) {
            activeRun.party.forEach((u) => {
                if (!u || u.offline || u.hp <= 0) return;
                const d = Math.round(u.maxHp * (bundle.hp_pct / 100));
                u.hp = Math.max(1, Math.min(u.maxHp, u.hp + d));
            });
        }
        if (bundle.max_hp_pct) {
            activeRun.party.forEach((u) => {
                if (!u) return;
                const d = Math.round(u.maxHp * (bundle.max_hp_pct / 100));
                u.maxHp = Math.max(500, u.maxHp + d);
                if (!u.offline && u.hp > 0) u.hp = Math.min(u.maxHp, Math.max(1, u.hp + Math.max(0, d)));
            });
        }
        if (bundle.fusion_core) {
            adjustFusionCore(bundle.fusion_core);
        }
        if (bundle.boss_clue) {
            grantBossClue("Tình báo hiện trường");
        }
        if (bundle.energy || bundle.start_rage_next) {
            const rAdd = Number(bundle.energy || bundle.start_rage_next || 0);
            activeRun.party.forEach((u) => {
                if (u && !u.offline && u.hp > 0) u.rage = Math.min(100, (u.rage || 0) + rAdd);
            });
        }
        const normItemKey = (it) => (it === "x111_compound" ? "x111_chem" : it);
        if (bundle.item) {
            const ik = normItemKey(bundle.item);
            if (activeRun.bag[ik] !== undefined) activeRun.bag[ik] += 1;
        }
        if (Array.isArray(bundle.items)) {
            bundle.items.forEach((it) => {
                const ik = normItemKey(it);
                if (activeRun.bag[ik] !== undefined) activeRun.bag[ik] += 1;
            });
        }
        if (bundle.random_item) {
            const rPool = ["stimpak", "psycho", "jet", "med_x", "plasma_grenade", "quantum"];
            const rPick = rPool[Math.floor(Math.random() * rPool.length)];
            if (activeRun.bag[rPick] !== undefined) activeRun.bag[rPick] += 1;
            const rDef = data && data.fieldItems && data.fieldItems[rPick];
            addRunLog(`🎒 Nhận vật phẩm dã chiến: 1 ${rDef ? rDef.name : rPick}!`);
        }
        if (bundle.clear_glitch) {
            clearGlitchesFromSquad(Number(bundle.clear_glitch) || 1);
        }
        if (bundle.glitch) {
            const alive = (activeRun.party || []).filter((u) => u && !u.offline && u.hp > 0);
            if (alive.length) {
                const pick = alive[Math.floor(Math.random() * alive.length)];
                const gl = assignRandomGlitch(pick);
                if (gl) addRunLog(`⚠️ ${getUnitDisplayName(pick)} dính Glitch: ${gl.name}!`);
            }
        }
        if (bundle.repair_comp && activeRun.companion) {
            activeRun.companion.hp = activeRun.companion.maxHp;
            activeRun.companion.shield = activeRun.companion.maxShield;
        }
        if (bundle.upgrade_comp_pct && activeRun.companion) {
            const mult = 1 + Number(bundle.upgrade_comp_pct) / 100;
            activeRun.companion.maxHp = Math.round(activeRun.companion.maxHp * mult);
            activeRun.companion.hp = activeRun.companion.maxHp;
            activeRun.companion.atk = Math.round(activeRun.companion.atk * mult);
            addRunLog(`🔧 Độ giáp ${activeRun.companion.label}: +${bundle.upgrade_comp_pct}% HP & ATK!`);
        }
        if (bundle.elem_dmg_perm_pct) {
            activeRun.permElemBonusPct = (activeRun.permElemBonusPct || 0) + Number(bundle.elem_dmg_perm_pct);
        }
        if (bundle.overclock_free || bundle.overclock_safe || bundle.overclock_risky) {
            const alive = (activeRun.party || []).filter((u) => u && !u.offline && u.hp > 0);
            if (alive.length) {
                const u0 = alive[0];
                const mult = bundle.overclock_risky ? 1.45 : (bundle.overclock_safe ? 1.20 : 1.35);
                const pctLbl = Math.round((mult - 1) * 100);
                u0.overclocked = true;
                u0.atk = Math.round(u0.atk * mult);
                if (bundle.overclock_risky) {
                    u0.glitch = { id: "overload_core", name: "⚡ Quá Tải Lõi", desc: "+45% ATK nhưng mỗi lượt tự rút 6% HP", atkPct: 0, selfDotPct: 6 };
                    addRunLog(`⚡ Ép xung liều mạng ${getUnitDisplayName(u0)}: +${pctLbl}% ATK (-6% HP/lượt)!`);
                } else {
                    addRunLog(`⚡ Độ súng cho ${getUnitDisplayName(u0)}: +${pctLbl}% ATK tới hết chuyến!`);
                }
            }
        }
        if (bundle.special_debuff) {
            const cols = ["S", "P", "E", "C", "I", "A", "L"];
            const col = cols[Math.floor(Math.random() * cols.length)];
            const delta = Math.max(1, Number(bundle.special_debuff) || 2);
            (activeRun.party || []).forEach((u) => {
                if (u && u.special && typeof u.special[col] === "number") {
                    u.special[col] = Math.max(1, u.special[col] - delta);
                }
            });
            addRunLog(`⚠️ Lời nguyền hộp cơm: chỉ số ${col} toàn đội -${delta} tới hết chuyến!`);
        }
        if (bundle.alt_perk_id && data && data.perks && data.perks[bundle.alt_perk_id]) {
            const res = grantOrUpgradePerk(bundle.alt_perk_id, 1, { bypassCap: true });
            const pk = data.perks[bundle.alt_perk_id];
            addRunLog(`✨ Nhận Perk Độc Bản Crossover: ${pk.name} (Rank ${res.newRank})!`);
        }
        if (bundle.grant_perk_id && data && data.perks && data.perks[bundle.grant_perk_id]) {
            const res = grantOrUpgradePerk(bundle.grant_perk_id, 1);
            if (res.ok) {
                const pk = data.perks[bundle.grant_perk_id];
                addRunLog(`★ Nhận Perk Vault Girl: ${pk.name} (Rank ${res.newRank})!`);
            } else {
                const upg = upgradeRandomOwnedPerk();
                if (upg) addRunLog(`▲ Đầy khe Perk ➔ Nâng bậc ${upg.name} lên Rank ${upg.newRank}!`);
                else { adjustRunCaps(45); addRunLog("🟡 Đầy khe & Max Rank ➔ Quy đổi +45 Run Caps!"); }
            }
        }
        if (bundle.grant_random_perk || bundle.grant_perk_tag) {
            const allP = Object.values((data && data.perks) || {}).filter((p) => !p.encounterOnly);
            const tagFilter = bundle.grant_perk_tag ? String(bundle.grant_perk_tag).toUpperCase() : "";
            const slotFull = getPerkSlotUsage().isFull;
            let picked = null;
            if (!slotFull) {
                const tagged = tagFilter ? allP.filter((p) => String(p.encounter_tag || "").toUpperCase() === tagFilter && getPerkRank(p.slug) < 3) : [];
                const pool = tagged.length ? tagged : allP.filter((p) => getPerkRank(p.slug) < 3);
                if (pool.length) picked = pool[Math.floor(Math.random() * pool.length)];
            }
            if (picked) {
                const res = grantOrUpgradePerk(picked.slug, 1);
                if (res.ok) addRunLog(`★ Nhận Perk: ${picked.name} (Rank ${res.newRank})!`);
            } else {
                const upg = upgradeRandomOwnedPerk();
                if (upg) addRunLog(`▲ Đầy khe Perk ➔ Nâng bậc ${upg.name} lên Rank ${upg.newRank}!`);
                else { adjustRunCaps(45); addRunLog("🟡 Đầy khe Perk ➔ Quy đổi +45 Run Caps!"); }
            }
        }
        if (bundle.rank_up) {
            const upg = upgradeRandomOwnedPerk();
            if (upg) addRunLog(`▲ Rèn nâng bậc: ${upg.name} ➔ Rank ${upg.newRank}!`);
        }
        if (bundle.swap_perk_rank) {
            const owned = getRunAllPerkSlugs().filter((sl) => data && data.perks && data.perks[sl] && !data.perks[sl].encounterOnly);
            if (owned.length) {
                const oldSl = owned[Math.floor(Math.random() * owned.length)];
                const oldR = getPerkRank(oldSl);
                const candidates = Object.values(data.perks).filter((p) => !p.encounterOnly && !owned.includes(p.slug));
                if (candidates.length) {
                    const np = candidates[Math.floor(Math.random() * candidates.length)];
                    delete activeRun.perkRanks[oldSl];
                    activeRun.runPerks = activeRun.runPerks.filter((x) => x !== oldSl);
                    const nr = grantOrUpgradePerk(np.slug, Math.min(3, oldR + 1));
                    addRunLog(`🌀 Thời không chuyển hóa ${data.perks[oldSl].name} ➔ ${np.name} (Rank ${nr.newRank})!`);
                }
            }
        }
        if (bundle.guest_assist) {
            const gaObj = Object.assign({}, bundle.guest_assist, {
                remainingBattles: Number(bundle.guest_assist.duration_battles || 1),
            });
            activeRun.guestAssists.push(gaObj);
            trackGuestAssistProgress(gaObj);
        }
        if (bundle.register_ally && bundle.register_ally.order) {
            registerNodeAlly(Number(bundle.register_ally.order), bundle.register_ally);
        }
        if (bundle.run_buff) {
            if (!activeRun.runBuffs) activeRun.runBuffs = {};
            activeRun.runBuffs[String(bundle.run_buff)] = true;
            const buffLabels = {
                cryo_rounds: "❄️ Đạn Đông Lạnh Cryo (+15% DMG & đóng băng địch cả chuyến)",
                righteous_authority: "🔫 Righteous Authority (+25% nạp Nộ & +15% Crit cả chuyến)",
                piezonucleic_armor: "🛡️ Giáp Piezonucleic (Ăn đòn tự nạp +15% Nộ cả chuyến)",
                junk_jet_buff: "🔧 Pháo Phế Liệu Junk Jet (tăng hỏa lực nguyên tố)",
                total_hack_robots: "🤖 Total Hack: Control Robots (tự Hack 1 Robot địch đầu trận)",
                t51_shield_buff: "🛡️ Giáp T-51b (+30% Khiên đầu mỗi trận cả chuyến)",
            };
            addRunLog(`✨ Kích hoạt Buff cả chuyến: ${buffLabels[bundle.run_buff] || bundle.run_buff}!`);
        }
        if (bundle.timed_buff && typeof bundle.timed_buff === "object") {
            if (!Array.isArray(activeRun.timedBuffs)) activeRun.timedBuffs = [];
            activeRun.timedBuffs.push(Object.assign({ battles: 3 }, bundle.timed_buff));
            addRunLog(`✨ Nhận Buff ${bundle.timed_buff.label || "chiến thuật"} (${bundle.timed_buff.battles || 3} trận)!`);
        }
        if (bundle.xcell_steps) {
            activeRun.xcellStepsLeft = Math.max(Number(activeRun.xcellStepsLeft || 0), Number(bundle.xcell_steps || 3));
            addRunLog(`💉 Kích hoạt X-Cell: +2 cả 7 chỉ số S.P.E.C.I.A.L. trong ${activeRun.xcellStepsLeft} mốc!`);
        }
        if (bundle.next_battle_shield_pct) {
            activeRun.nextBattleShieldPct = Math.max(Number(activeRun.nextBattleShieldPct || 0), Number(bundle.next_battle_shield_pct));
        }
        if (bundle.cha7_bonus_caps) {
            const spC = computeSquadSpecialMax(activeRun.party || []);
            if (Number((spC.C && spC.C.val) || 0) >= 7) {
                adjustRunCaps(Number(bundle.cha7_bonus_caps));
                addRunLog(`💬 Uy tín CHA ≥ 7 ép giá thành công: thưởng thêm +${bundle.cha7_bonus_caps} Caps!`);
            }
        }
        if (bundle.set_thicket_drained) {
            applyFlagMutation({ set: { thicket_drained: 1 } });
            activeRun.thicketDrainedAtStep = Number(activeRun.stepsTaken || 0);
        }
        if (Array.isArray(bundle.reveal_rings) && bundle.reveal_rings.length) {
            revealRegionFog(bundle.reveal_rings);
        }
        if (bundle.set_flag) {
            applyFlagMutation({ set: bundle.set_flag });
        }
        if (bundle.awaken_perk_id) {
            const pid = String(bundle.awaken_perk_id);
            if (!Array.isArray(activeRun.runAwakenedPerks)) activeRun.runAwakenedPerks = [];
            if (!activeRun.runAwakenedPerks.includes(pid)) activeRun.runAwakenedPerks.push(pid);
            recordExpStats({ awakenedChallenges: [pid] });
            const pkA = data && data.perks && data.perks[pid];
            const v2Name = (pkA && pkA.v2Name) || `${pkA ? pkA.name : pid} [V2]`;
            addRunLog(`✨ THỨC TỈNH V1 ➔ V2: ${v2Name}! Đã mở khóa nâng cấp vĩnh viễn tại Kệ 4 Xưởng Hậu Cần!`);
            notify(`✨ THỨC TỈNH THÀNH CÔNG: ${v2Name}!`);
        }
        if (bundle.destroy_outpost) {
            destroyPursuerOutpost(String(bundle.destroy_outpost));
        }
        if (bundle.spawn_pursuer) {
            const spCfg = (typeof bundle.spawn_pursuer === "object" && bundle.spawn_pursuer) ? bundle.spawn_pursuer : {};
            spawnPursuerSquad({
                name: spCfg.name,
                faction: spCfg.faction,
                enemyId: spCfg.enemy_id || spCfg.enemyId,
                dist: spCfg.dist,
                waveEnemyIds: spCfg.wave_enemy_ids || spCfg.waveEnemyIds,
                reason: spCfg.reason || "encounter",
                provoked: true,
            });
        }
        if (bundle.perk_pick_rank) openRewardRank = Math.max(openRewardRank, Number(bundle.perk_pick_rank) || 1);
        else if (bundle.perk_pick) openRewardRank = Math.max(openRewardRank, 1);

        return { openRewardRank };
    }

    function upgradeRandomOwnedPerk() {
        if (!activeRun) return null;
        const data = getExpData();
        const elig = getRunAllPerkSlugs().filter((sl) => getPerkRank(sl) < 3 && data && data.perks && data.perks[sl]);
        if (!elig.length) return null;
        const pick = elig[Math.floor(Math.random() * elig.length)];
        const res = grantOrUpgradePerk(pick, getPerkRank(pick) + 1);
        return { slug: pick, name: data.perks[pick].name, newRank: res.newRank };
    }

    function markCurrentNodeCleared(opts = {}) {
        if (!activeRun) return;
        const node = getNodeByOrder(activeRun.currentOrder);
        if (!node || node.isBase || isSafeStartOrder(node.order)) return;
        let newlyCleared = false;
        if (!activeRun.clearedInRun[node.order]) {
            activeRun.clearedInRun[node.order] = true;
            activeRun.clearedNonBaseOrderList.push(node.order);
            newlyCleared = true;
            if (activeRun.radstorm) {
                activeRun.radstormClears = Number(activeRun.radstormClears || 0) + 1;
                recordExpStats({ x111OrRadClears: 1 });
            }
            if (node.tier > activeRun.deepestTier) activeRun.deepestTier = node.tier;
            if (Number(node.rewardMult || 1) > activeRun.maxMult) activeRun.maxMult = Number(node.rewardMult || 1);
        }
        if (
            newlyCleared &&
            !opts.skipClue &&
            node.tier >= 3 &&
            Number(node.order) !== Number(activeRun.bossNodeId || 0)
        ) {
            grantBossClue(`Quét #${padOrder2(node.order)} ${node.shortName}`);
        }
        checkOutpostEncirclement();
        checkCampaignCompletion();
    }

    // === V6.0c: 29 ĐỊA DANH ĐẶC THÙ · 7 DÂY QUEST MÓC CHÉO · BẾN ĐỖ CARAVAN ===
    function executeCrossQuestAction(actionKey, nodeOrder) {
        if (!activeRun) return { ok: false, msg: "" };
        const fl = activeRun.flags || {};
        if (!activeRun.questMarkedNodes) activeRun.questMarkedNodes = {};

        if (actionKey === "abernathy_locket") {
            if (fl.mary_locket && !fl.mary_locket_returned) {
                applyFlagMutation({ set: { mary_locket_returned: 1 } });
                delete activeRun.questMarkedNodes[6];
                applyEffectBundle({ caps: 110, items: ["stimpak", "stimpak"] });
                registerNodeAlly(7, { type: "settlement", label: "Dân Quân Trang Trại Abernathy" });
                if (window.__elmoAch && typeof window.__elmoAch.record === "function") window.__elmoAch.record("exp_v60_cross_quest", 1);
                const msg = "Blake nhận lại 🏅 Dây Chuyền Của Mary với đôi tay run run, mở kho gửi tặng +110 Caps, 2× Stimpak & bật Đồng Minh Sân Nhà #07!";
                addRunLog(`🏅 ${msg}`);
                return { ok: true, msg };
            }
            applyFlagMutation({ set: { quest_abernathy_active: 1 } });
            activeRun.questMarkedNodes[6] = { label: "🏅 Tìm Dây Chuyền Mary (#07)" };
            const msg = "Blake ủy thác thu hồi Dây Chuyền của Mary từ băng Ack-Ack — đã bật đánh dấu vàng lên #06 USAF Olivia kể cả qua Sương Mù!";
            addRunLog(`📜 ${msg}`);
            return { ok: true, msg };
        }
        if (actionKey === "graygarden_weston") {
            if (fl.weston_water_fixed && !fl.weston_quest_returned) {
                applyFlagMutation({ set: { weston_quest_returned: 1, graygarden_water_discount: 1 } });
                delete activeRun.questMarkedNodes[16];
                applyEffectBundle({ caps: 150 });
                const st14 = getOrBuildShopStock(14);
                if (st14) st14.freeRobotRepair = true;
                if (window.__elmoAch && typeof window.__elmoAch.record === "function") window.__elmoAch.record("exp_v60_cross_quest", 1);
                const msg = "Supervisor White mừng rỡ đón dòng nước sạch từ Weston! Thưởng +150 Caps, giảm giá -20% Shop Graygarden & tặng sửa Robot Ô #5 miễn phí!";
                addRunLog(`💧 ${msg}`);
                return { ok: true, msg };
            }
            applyFlagMutation({ set: { quest_weston_active: 1, weston_turret_code: 1 } });
            activeRun.questMarkedNodes[16] = { label: "💧 Sửa Bơm Mark-VI (#14)" };
            if (!fl.weston_x111_given) {
                applyFlagMutation({ set: { weston_x111_given: 1 } });
                activeRun.bag.x111_chem = (activeRun.bag.x111_chem || 0) + 1;
            }
            const msg = "Supervisor White trao Mã Bảo Trì Thủy Lực (tự tắt sạch Turret trần ở #16 Weston) + 1× Thuốc X-111 & đánh dấu vàng lên #16!";
            addRunLog(`📜 ${msg}`);
            return { ok: true, msg };
        }
        if (actionKey === "tenpines_corvega") {
            if (fl.corvega_jared_dead && !fl.tenpines_quest_done) {
                applyFlagMutation({ set: { tenpines_quest_done: 1 } });
                delete activeRun.questMarkedNodes[10];
                applyEffectBundle({ caps: 95 });
                registerNodeAlly(21, { type: "settlement", label: "Dân Đồi Tenpines Bluff" });
                if (window.__elmoAch && typeof window.__elmoAch.record === "function") window.__elmoAch.record("exp_v60_cross_quest", 1);
                const msg = "Dân đồi Tenpines Bluff thở phào nhẹ nhõm khi nghe tin trùm Jared đã bị dọn sạch — gửi +95 Caps & bật Đồng Minh Sân Nhà #21!";
                addRunLog(`🛡️ ${msg}`);
                return { ok: true, msg };
            }
            applyFlagMutation({ set: { quest_tenpines_active: 1 } });
            activeRun.questMarkedNodes[10] = { label: "🎯 Hạ Trùm Jared Corvega (#21)" };
            const msg = "Dân đồi Tenpines ủy thác quét băng Raider của Jared — đã bật đánh dấu vàng lên #10 Lexington & Corvega!";
            addRunLog(`📜 ${msg}`);
            return { ok: true, msg };
        }
        if (actionKey === "arcjet_danse") {
            if (fl.arcjet_transmitter && !fl.arcjet_quest_done) {
                applyFlagMutation({ set: { arcjet_quest_done: 1 } });
                applyEffectBundle({ caps: 130, run_buff: "righteous_authority" });
                if (window.__elmoAch && typeof window.__elmoAch.record === "function") window.__elmoAch.record("exp_v60_cross_quest", 1);
                const msg = "Paladin Danse kiểm tra 📡 Bộ Phát Tầm Xa rồi trao tận tay khẩu Righteous Authority (+130 Caps · +25% nạp Nộ & Crit cả chuyến)!";
                addRunLog(`📡 ${msg}`);
                return { ok: true, msg };
            }
            return { ok: false, msg: "Cần 📡 Bộ Phát Tầm Xa từ #15 ArcJet Systems." };
        }
        if (actionKey === "wicked_drumlin") {
            if (fl.wicked_key && !fl.wicked_drumlin_opened) {
                applyFlagMutation({ set: { wicked_drumlin_opened: 1 } });
                applyEffectBundle({ caps: 75, item: "plasma_grenade", scrap: 20 });
                const msg = "Dùng 🔑 Chìa Khóa Xe Tải Wicked mở miễn phí container bỏ lại sau quán Drumlin: +75 Caps · 1× Plasma Grenade · +20 Tech Scrap!";
                addRunLog(`🔑 ${msg}`);
                return { ok: true, msg };
            }
            return { ok: false, msg: "Container Wicked tại #08 đã mở." };
        }
        if (actionKey === "deezer_lemonade") {
            if (!fl.deezer_lemonade_used) {
                applyFlagMutation({ set: { deezer_lemonade_used: 1 } });
                applyEffectBundle({ hp_pct: 25 });
                const msg = "Nước Chanh Deezer mát lạnh đặc biệt của Covenant giúp toàn đội hồi miễn phí +25% HP!";
                addRunLog(`🍋 ${msg}`);
                return { ok: true, msg };
            }
            return { ok: false, msg: "Đã uống nước chanh Deezer miễn phí trong chuyến này." };
        }
        return { ok: false, msg: "" };
    }

    function openLocationEvent(order, subKey = "") {
        if (!activeRun) return false;
        const ord = Number(order || activeRun.currentOrder || 0);
        const node = getNodeByOrder(ord);
        const locDef = getLocationDef(ord);
        if (!node || !locDef) return false;
        const fl = activeRun.flags || {};

        let title = `${locDef.name} — ${locDef.subtitle}`;
        let signal = `⭐ ĐỊA DANH ĐẶC THÙ · #${padOrder2(ord)}`;
        let artImage = getLocationActiveArt(ord);
        let artCaption = locDef.name;
        let desc = locDef.desc;
        let rawChoices = Array.isArray(locDef.choices) ? locDef.choices : [];
        let locMeta = { order: ord, subKey: subKey || "main", isMajorDistrict: false, isStage2: false, isSecondary: false };

        if (locDef.kind === "major_hub") {
            const dists = Array.isArray(locDef.districts) ? locDef.districts : [];
            const dObj = dists.find((d) => d.key === subKey) || dists[0];
            if (!dObj) return false;
            title = dObj.title;
            signal = `🏙️ ${dObj.badge || "PHÂN KHU ĐÔ THỊ"}`;
            artImage = dObj.artImage || artImage;
            artCaption = `${locDef.name} · ${dObj.title}`;
            desc = dObj.desc;
            rawChoices = Array.isArray(dObj.choices) ? dObj.choices : [];
            locMeta.subKey = dObj.key;
            locMeta.isMajorDistrict = true;
        } else if (ord === 20 && (subKey === "stage2" || isThicketStage2Ready()) && locDef.stage2) {
            const st2 = locDef.stage2;
            title = `${locDef.name} — ${st2.subtitle}`;
            signal = "☢️ BIẾN HÌNH GIAI ĐOẠN 2 · THICKET EXCAVATIONS";
            artImage = st2.artImage || artImage;
            artCaption = "Pháo Đài Raider Sully Mathis (Lòng Hố Đã Rút Cạn)";
            desc = st2.desc;
            rawChoices = Array.isArray(st2.choices) ? st2.choices : [];
            locMeta.subKey = "stage2";
            locMeta.isStage2 = true;
        } else if (subKey === "secondary" && locDef.secondaryEvent) {
            const sec = locDef.secondaryEvent;
            title = sec.title;
            signal = sec.badge || signal;
            artImage = sec.artImage || artImage;
            artCaption = sec.title;
            desc = sec.desc;
            rawChoices = Array.isArray(sec.choices) ? sec.choices : [];
            locMeta.subKey = "secondary";
            locMeta.isSecondary = true;
        }

        // Lọc và biến hóa động các nhánh lựa chọn theo Quest Flags / Pursuer / Ada
        const pursuer = activeRun.pursuer && activeRun.pursuer.active ? activeRun.pursuer : null;
        const pursuerNear17 = Boolean(ord === 17 && pursuer && getBfsDistance(17, pursuer.nodeId) <= 2);
        const adaDoneOrOwned = Boolean(fl.ada_rescued_19 || hasCompanionOrGuest("comp_ada"));

        const builtChoices = [];
        rawChoices.forEach((rawCh) => {
            if (rawCh.reqFlag && !fl[rawCh.reqFlag]) return;
            if (rawCh.forbidFlag && fl[rawCh.forbidFlag]) return;
            const ch = Object.assign({}, rawCh);

            if (ch.quest_action === "abernathy_locket") {
                if (fl.mary_locket_returned) return;
                if (!fl.mary_locket) {
                    ch.label = ch.altLabelWhenMissing || ch.label;
                    ch.desc = ch.altDescWhenMissing || ch.desc;
                    ch.tag = ch.altTagWhenMissing || ch.tag;
                }
            } else if (ch.quest_action === "graygarden_weston") {
                if (fl.weston_quest_returned) return;
                if (fl.weston_water_fixed) {
                    ch.label = "Trả ủy thác Troubled Waters (Nguồn nước #16 Weston đã sạch)";
                    ch.desc = "Supervisor White xác nhận chỉ số nước tưới đã trong lành trở lại, lập tức chi thưởng hậu hĩnh.";
                    ch.tag = "Trả Quest #16 ➔ +150 Caps · Giảm 20% Shop #14 · Sửa Robot #5 miễn phí";
                } else {
                    ch.label = "Nhận ủy thác sửa nguồn nước #16 Weston";
                    ch.tag = "Nhận Quest ➔ Mã Bảo Trì Thủy Lực (Tắt Turret trần #16) + 1× X-111 · Đánh dấu #16";
                }
            } else if (ch.quest_action === "tenpines_corvega") {
                if (fl.tenpines_quest_done) return;
                if (!fl.corvega_jared_dead) {
                    ch.label = ch.altLabelWhenMissing || ch.label;
                    ch.desc = ch.altDescWhenMissing || ch.desc;
                    ch.tag = ch.altTagWhenMissing || ch.tag;
                }
            } else if (ch.tucker_pursuer_trap && pursuerNear17) {
                ch.label = ch.altLabelWhenPursuerNear || ch.label;
                ch.desc = ch.altDescWhenPursuerNear || ch.desc;
                ch.tag = ch.altTagWhenPursuerNear || ch.tag;
                ch.isPursuerBridgeTrap = true;
            } else if (ch.ada_rescue_choice && adaDoneOrOwned) {
                ch.label = ch.altLabelWhenAdaDone || "Lục Kho Xe Bọc Thép APC";
                ch.desc = ch.altDescWhenAdaDone || ch.desc;
                ch.tag = ch.altTagWhenAdaDone || "An toàn ➔ +70 Caps · 1× Stimpak";
                delete ch.trigger_combat;
                ch.reward = { caps: 70, item: "stimpak" };
                ch.result_ok = "Khoang chở quân sau hàng xe APC vẫn còn +70 Caps và 1× Stimpak.";
            } else if (ch.optional_caps_or_cha) {
                const spC = computeSquadSpecialMax(activeRun.party || []);
                const chaVal = Number((spC.C && spC.C.val) || 0);
                if (chaVal < Number(ch.optional_caps_or_cha.chaDc || 7)) {
                    ch.cost = Object.assign({}, ch.cost || {}, { caps: Number(ch.optional_caps_or_cha.caps || 20) });
                } else {
                    ch.chaFreePass = true;
                }
            }

            builtChoices.push(ch);
        });

        // Khởi tạo màn ENCOUNTER tái sử dụng khung 2 cột sắc nét
        activeRun.cameraPose = "center";
        activeRun.encounter = {
            def: {
                id: `LOC_${padOrder2(ord)}_${locMeta.subKey}`,
                signal,
                title,
                artImage,
                artKind: "scene",
                artCaption,
                desc,
                choices: builtChoices,
            },
            resolved: false,
            resultText: "",
            grantedPerk: false,
            grantedPerkMinRank: 1,
            isRoadEncounter: false,
            isLocationEvent: true,
            locMeta,
            awaitingSpecialBook: false,
        };
        activeRun.screen = "ENCOUNTER";
        setExpeditionBgm("explore");
        playUi("click");
        addRunLog(`⭐ Hiện trường #${padOrder2(ord)}: ${title}`);
        renderOverlayAll();
        return true;
    }

    function openCaravanHubScreen() {
        if (!activeRun) return;
        activeRun.screen = "CARAVAN_HUB";
        setExpeditionBgm("explore");
        playUi("click");
        addRunLog("🚚 Bước vào Bến Đỗ Caravan tại #12 Bunker Hill.");
        renderOverlayAll();
    }

    function startCaravanEscort(carrier, fromOrder, toOrder, isReturnTrip = false) {
        if (!activeRun) return;
        const fromOrd = Number(fromOrder || activeRun.currentOrder || 12);
        const toOrd = Number(toOrder || 12);
        const destNode = getNodeByOrder(toOrd);
        if (!destNode) return;
        const isLucas = carrier === "lucas";
        const carrierName = isLucas ? "Đoàn Giáp Lucas Miller" : "Đoàn Brahmin Trashcan Carla";
        const rewardCaps = isReturnTrip ? 60 : (85 + Math.floor(Math.random() * 36));
        const ambushPool = isLucas
            ? ["fo4_raider_pa", "fo4_gunner"]
            : ["fo4_raider", "fo4_raider_pa"];
        addRunLog(`🚚 Khởi hành hộ tống ${carrierName} (#${padOrder2(fromOrd)} ➔ #${padOrder2(toOrd)} · 0% Pin Fusion Core)!`);
        startBattleForNode(destNode, {
            enemyPool: ambushPool,
            capsMult: 1.0,
            label: `Caravan Ambush · Hộ Tống ${carrierName}`,
            isCaravanAmbush: true,
            caravanEscort: {
                carrier,
                carrierName,
                fromOrder: fromOrd,
                toOrder: toOrd,
                isReturnTrip: Boolean(isReturnTrip),
                rewardCaps,
            },
        });
    }

    function handleCaravanQuickShop(carrier) {
        if (!activeRun) return;
        if (carrier === "carla") {
            openShopScreen(activeRun.currentOrder);
            return;
        }
        // Lucas Miller bán đồ thủ nhanh: Med-X (25 Caps) hoặc Stimpak (22 Caps)
        const price = calcShopPrice(25, activeRun.currentOrder, 0, true);
        if ((activeRun.runCaps || 0) < price) {
            notify(`Lucas Miller: Cần ${price} Run Caps cho gói giáp phòng hộ (1× Med-X + 20% Khiên trận tới)!`);
            return;
        }
        adjustRunCaps(-price);
        activeRun.bag.med_x = (activeRun.bag.med_x || 0) + 1;
        activeRun.nextBattleShieldPct = Math.max(Number(activeRun.nextBattleShieldPct || 0), 20);
        playUi("grid_optimal");
        addRunLog(`🛡️ Mua gói đồ thủ của Lucas Miller (-${price} Caps): +1 Med-X & +20% Khiên trận tới!`);
        notify(`🛡️ Đã mua 1× Med-X + 20% Khiên trận tới từ Lucas Miller (-${price} Caps)!`);
        renderOverlayAll();
    }

    function applySpecialBookBonus(col) {
        if (!activeRun || !activeRun.encounter || !activeRun.encounter.awaitingSpecialBook) return;
        const k = String(col || "").toUpperCase();
        if (!["S", "P", "E", "C", "I", "A", "L"].includes(k)) return;
        if (!activeRun.specialBonuses) activeRun.specialBonuses = { S: 0, P: 0, E: 0, C: 0, I: 0, A: 0, L: 0 };
        activeRun.specialBonuses[k] = Number(activeRun.specialBonuses[k] || 0) + 2;
        activeRun.encounter.awaitingSpecialBook = false;
        activeRun.encounter.resolved = true;
        activeRun.encounter.resultText = `📖 Đọc xong cuốn You're S.P.E.C.I.A.L.! — Chỉ số [${k}] (${SPECIAL_COL_MAP[k] || k}) của toàn đội tăng +2 tới hết chuyến!`;
        if (activeRun.encounter.locMeta && activeRun.encounter.locMeta.order) {
            activeRun.locEventDone[activeRun.encounter.locMeta.order] = true;
        }
        markCurrentNodeCleared();
        playUi("grid_optimal");
        addRunLog(`📖 Cuốn You're S.P.E.C.I.A.L.! (#02 Sanctuary): +2 ${k} tới hết chuyến!`);
        renderOverlayAll();
    }

    function resolveEncounterChoice(choiceId) {
        if (!activeRun || !activeRun.encounter || activeRun.encounter.resolved) return;
        const enc = activeRun.encounter.def;
        const choice = (enc.choices || []).find((c) => c.id === choiceId);
        if (!choice) return;
        const node = getNodeByOrder(activeRun.currentOrder);
        const locMeta = activeRun.encounter.isLocationEvent ? activeRun.encounter.locMeta : null;

        // V6.0c: Nhánh đặc thù cuốn You're S.P.E.C.I.A.L.! (#02 Sanctuary) -> hiện 7 nút chọn S/P/E/C/I/A/L
        if (choice.special_book_pick) {
            activeRun.encounter.awaitingSpecialBook = true;
            playUi("click");
            renderOverlayAll();
            return;
        }

        // V6.1a: Nhánh 📋 Tin Đồn & Hợp Đồng Địa Phương tại 9 Khu Dân Cư
        if (choice.rumor_action) {
            const ra = choice.rumor_action;
            const payR = canPayChoiceCost(choice.cost);
            if (!payR.ok) {
                notify(`Không đủ điều kiện: ${payR.reason}!`);
                return;
            }
            if (choice.cost) payChoiceCost(choice.cost);
            if (ra === "intel") {
                if (!activeRun.bossConfirmed) {
                    const clueRes = grantBossClue(`Tin đồn ${node ? node.shortName : "địa phương"}`);
                    const rmNode = clueRes && clueRes.removedOrder ? getNodeByOrder(clueRes.removedOrder) : null;
                    activeRun.encounter.resultText = (choice.chaFreePass ? "★ CHA ≥ 7 (miễn phí): " : "")
                        + (clueRes && clueRes.lockedNow
                            ? `Dân định cư xác nhận hướng hành quân của địch — Radar đã khóa thẳng Hồng Tâm Boss!`
                            : `Một trinh sát địa phương chỉ rõ hướng rút của đám đột kích — nhận +1 Manh Mối Boss${rmNode ? ` (loại trừ #${padOrder2(rmNode.order)} ${rmNode.shortName})` : ""}!`);
                } else {
                    const revealed = revealNearestFogNodes(node ? node.order : activeRun.currentOrder, 2);
                    const names = revealed.map((o) => {
                        const nn = getNodeByOrder(o);
                        return `#${padOrder2(o)}${nn ? ` ${nn.shortName}` : ""}`;
                    }).join(", ");
                    activeRun.encounter.resultText = (choice.chaFreePass ? "★ CHA ≥ 7 (miễn phí): " : "")
                        + (revealed.length
                            ? `Dân địa phương vạch thẳng lộ trình an toàn trên bản đồ Pip-Boy — mở Sương Mù Radar cho ${revealed.length} mốc gần nhất: ${names}!`
                            : `Toàn bộ khu vực quanh đây đã hiện sáng trên Radar — dân làng gửi tạm +25 Run Caps tiền công trinh sát!`);
                    if (!revealed.length) adjustRunCaps(25);
                }
            } else if (ra === "quick_supply") {
                activeRun.bag.stimpak = (activeRun.bag.stimpak || 0) + 1;
                if (choice.supply_pin_mode) {
                    adjustFusionCore(15);
                    activeRun.encounter.resultText = `Giao dịch gọn bên quầy hậu cần (-30 Caps): nhận 1× Stimpak & nạp +15% Pin Fusion Core (➔ ${activeRun.fusionCore}%)!`;
                } else {
                    activeRun.bag.x111_chem = (activeRun.bag.x111_chem || 0) + 1;
                    activeRun.encounter.resultText = "Giao dịch gọn bên quầy hậu cần (-30 Caps): nhận 1× Stimpak & 1× Thuốc X-111!";
                }
            }
            if (node && activeRun.nodeRumorDone) activeRun.nodeRumorDone[node.order] = true;
            activeRun.encounter.resolved = true;
            playUi("grid_optimal");
            addRunLog(`📋 Tin Đồn & Hợp Đồng (${node ? node.shortName : ""}): ${activeRun.encounter.resultText}`);
            renderOverlayAll();
            return;
        }

        // V6.1a: Nhánh Hòm Mù Chợ Đen (EVT2_BLACK_MARKET)
        if (choice.black_market_mystery) {
            const payM = canPayChoiceCost(choice.cost);
            if (!payM.ok) {
                notify(`Không đủ điều kiện: ${payM.reason}!`);
                return;
            }
            if (choice.cost) payChoiceCost(choice.cost);
            const roll = Math.random();
            let openRw = 0;
            if (roll < 0.40) {
                openRw = 1;
                activeRun.encounter.resultText = "🎲 Lật nắp hòm kẹp chì: bên trong là băng holotape huấn luyện tiền chiến — mở chọn ngay 1 Perk Vault Girl!";
                addRunLog("🎲 Hòm Mù Chợ Đen (-50 Caps): trúng băng huấn luyện ➔ chọn 1 Perk Vault Girl!");
            } else if (roll < 0.70) {
                activeRun.bag.mini_nuke = (activeRun.bag.mini_nuke || 0) + 1;
                activeRun.encounter.resultText = "☢️ Lật nắp hòm kẹp chì: một đầu đạn Mini Nuke còn nguyên ngòi nằm gọn trong lớp xốp chống sốc (+1× ☢️ Mini Nuke)!";
                addRunLog("☢️ Hòm Mù Chợ Đen (-50 Caps): trúng 1× Mini Nuke!");
            } else {
                activeRun.runTechScrap = (activeRun.runTechScrap || 0) + 10;
                activeRun.encounter.resultText = "🔩 Lật nắp hòm kẹp chì: chỉ toàn ống đồng rỉ và ốc vít vỡ vụn... vớt vát được +10 Tech Scrap.";
                addRunLog("🔩 Hòm Mù Chợ Đen (-50 Caps): hòm phế liệu rỉ sét (+10 Tech Scrap).");
            }
            if (locMeta && locMeta.isDynamicEvent2 && activeRun.nodeDynamicEvent2 && activeRun.nodeDynamicEvent2[locMeta.order]) {
                activeRun.nodeDynamicEvent2[locMeta.order].done = true;
            }
            markCurrentNodeCleared();
            activeRun.encounter.resolved = true;
            playUi(openRw > 0 || roll < 0.70 ? "grid_optimal" : "click");
            if (openRw > 0) {
                openRewardScreen("ENCOUNTER", openRw);
                return;
            }
            renderOverlayAll();
            return;
        }

        // V6.0c: Nhánh Quest Móc Chéo (#07 Abernathy, #14 Graygarden, #21 Tenpines)
        if (choice.quest_action) {
            const qRes = executeCrossQuestAction(choice.quest_action, node ? node.order : 0);
            activeRun.encounter.resultText = qRes.msg || choice.result_ok || "Hoàn tất ủy thác.";
            activeRun.encounter.resolved = true;
            if (locMeta && !locMeta.isSecondary) activeRun.locEventDone[locMeta.order] = true;
            if (locMeta && locMeta.isSecondary) activeRun.flags[`sec_done_${locMeta.order}`] = 1;
            markCurrentNodeCleared();
            playUi("grid_optimal");
            renderOverlayAll();
            return;
        }

        // V6.0c: Nhánh #17 Cầu Tucker nhử Tốp Truy Sát đang ở cách <= 2 bước lên cầu kích nổ (bào 50% HP & Phá sạch Giáp!)
        if (choice.isPursuerBridgeTrap && activeRun.pursuer && activeRun.pursuer.active) {
            const p = activeRun.pursuer;
            const tpl = PURSUER_TEMPLATES[p.templateId] || PURSUER_TEMPLATES.gunner_bounty;
            activeRun.encounter = null;
            if (locMeta) activeRun.locEventDone[locMeta.order] = true;
            playUi("grid_place");
            addRunLog(`🔥 Nhử ${p.name} lên mặt cầu Tucker và kích nổ chuỗi mìn dầu — thổi bay 50% HP & phá sạch giáp quân truy sát!`);
            startBattleForNode(node, {
                enemyPool: tpl.waveEnemyIds || ["fo4_gunner", "fo4_raider_pa"],
                enemyHpMult: 0.50,
                enemyArmorMult: 0.0,
                capsMult: 1.5,
                isPursuerBattle: true,
                pursuerTerrain: "clear",
                pursuerName: p.name,
                label: `Bẫy Cầu Tucker · Tiêu Diệt ${p.name}`,
            });
            return;
        }

        // 0. Xử lý Ổ Truy Sát Cố Định (E_OUTPOST_ASSAULT)
        if (choice.outpost_action) {
            const oa = choice.outpost_action;
            const op = activeRun.pursuerOutpost;
            if (oa === "leave") {
                activeRun.encounter = null;
                activeRun.screen = "MAP";
                playUi("tab");
                addRunLog("↩ Rút lui khỏi Ổ Truy Sát — có thể dọn 100% mốc kề để Bao Vây Cô Lập!");
                renderOverlayAll();
                return;
            }
            if (oa === "tactical_artillery") {
                if (activeRun.flags && activeRun.flags.artillery_support > 0) activeRun.flags.artillery_support -= 1;
                else if (activeRun.bag && activeRun.bag.ar_flare > 0 && !hasRunPerk("local_leader") && !(activeRun.flags && activeRun.flags.caravan_hero)) activeRun.bag.ar_flare -= 1;
                activeRun.encounter = null;
                destroyPursuerOutpost("tactical");
                applyEffectBundle({ caps: 140, scrap: 35 });
                markCurrentNodeCleared();
                playUi("grid_optimal");
                addRunLog("💥 PHÁO CỐI SAN PHẲNG Ổ TRUY SÁT! Nhận +140 Caps · +35 Tech Scrap & 1 Perk!");
                openRewardScreen("ENCOUNTER", 2);
                return;
            }
            const opTpl = (op && PURSUER_TEMPLATES[op.templateId]) || PURSUER_TEMPLATES.gunner_bounty;
            const basePool = (opTpl.waveEnemyIds || ["fo4_gunner", "fo4_gunner", "fo4_raider_pa"]).slice();
            if (basePool.length < 3) basePool.push("fo4_raider_pa");
            const battleCfg = {
                enemyPool: basePool,
                elite: true,
                capsMult: 1.5,
                label: `Đột Kích ${op ? op.name : "Ổ Truy Sát"}`,
                victoryBundle: {
                    caps: 140,
                    scrap: 35,
                    destroy_outpost: oa === "direct_assault" ? "assault" : "tactical",
                    log: `🏴 San phẳng ${op ? op.name : "Ổ Truy Sát"}! Nhận +140 Caps · +35 Tech Scrap & chặn đứng spawn tới hết chuyến!`,
                },
            };
            if (oa === "tactical_hack") {
                battleCfg.enemyHpMult = 0.50;
                battleCfg.enemyArmorMult = 0;
                battleCfg.label = `Đảo Quyền Turret · ${op ? op.name : "Ổ Truy Sát"}`;
            } else if (oa === "tactical_demo") {
                battleCfg.enemyCountCap = Math.max(1, Math.ceil(basePool.length / 2));
                battleCfg.enemyHpMult = 0.72;
                battleCfg.label = `Nổ Kho Đạn · ${op ? op.name : "Ổ Truy Sát"}`;
            } else if (oa === "tactical_stealth") {
                battleCfg.enemyAtkMult = 0.65;
                battleCfg.enemyArmorMult = 0.65;
                battleCfg.label = `Ám Sát Chỉ Huy · ${op ? op.name : "Ổ Truy Sát"}`;
            }
            activeRun.encounter = null;
            playUi("grid_place");
            addRunLog(`⚔️ ${choice.result_ok}`);
            startBattleForNode(node, battleCfg);
            return;
        }

        // 0C. Xử lý Chuỗi 2 Chặng Soppo & Bộ 3 Dinergate (khi Soppo KHÔNG trong đội 4 người)
        if (choice.soppo_bp_action) {
            const sa = choice.soppo_bp_action;
            if (sa === "fund_step1" || sa === "fund_step1_scrap") {
                if (sa === "fund_step1_scrap") {
                    const brS = getBridge();
                    const spendRes = (brS && typeof brS.spendExpTechScrap === "function") ? brS.spendExpTechScrap(20) : { ok: false, reason: "Không đủ 20 Tech Scrap!" };
                    if (!spendRes || !spendRes.ok) {
                        notify((spendRes && spendRes.reason) || "Cần 20 Tech Scrap trong khoang tàu!");
                        return;
                    }
                } else {
                    const payChkS = canPayChoiceCost(choice.cost);
                    if (!payChkS.ok) {
                        notify(`Không đủ điều kiện: ${payChkS.reason}!`);
                        return;
                    }
                    if (choice.cost) payChoiceCost(choice.cost);
                }
                activeRun.soppoBpStep = 1;
                activeRun.soppoBpDueStep = (activeRun.stepsTaken || 0) + 1;
                activeRun.encounter.resultText = choice.result_ok;
                activeRun.encounter.resolved = true;
                markCurrentNodeCleared();
                playUi("grid_optimal");
                addRunLog("🤖 Đã ứng đồ nghề cho Soppo — sau 1–2 mốc kế tiếp Soppo sẽ quay lại giao Bản Vẽ Dinergate!");
                renderOverlayAll();
                return;
            }
            if (sa === "claim_step2") {
                const bp = getNextUnownedDinergateBp();
                activeRun.soppoBpStep = 2;
                if (bp) {
                    if (!Array.isArray(activeRun.earnedSalvageFlags)) activeRun.earnedSalvageFlags = [];
                    if (!activeRun.earnedSalvageFlags.includes(bp.flag)) activeRun.earnedSalvageFlags.push(bp.flag);
                    recordMetaProgress({ salvagedFlags: [bp.flag] });
                    activeRun.guestAssists.push({
                        ally_id: bp.compId,
                        name: bp.name,
                        sprite: bp.sprite,
                        mode: "temp_slot6",
                        duration_battles: 99,
                        remainingBattles: 99,
                        atk_mult: 1.35,
                        desc: `${bp.name} của Soppo chi viện tới hết chuyến`,
                    });
                    activeRun.encounter.resultText = `📐 Đã mở khóa vĩnh viễn [${bp.label}] trong Xưởng Hậu Cần Kệ 1 & thả ${bp.name} vào khung Chi Viện tới hết chuyến!`;
                    addRunLog(`🤖 Soppo bàn giao ${bp.label} + thả ${bp.name} vào khung Chi Viện!`);
                } else {
                    adjustRunCaps(95);
                    activeRun.encounter.resultText = "Bạn đã sở hữu đủ cả 3 Bản Vẽ Dinergate — Soppo thưởng nóng +95 Run Caps!";
                }
                activeRun.encounter.resolved = true;
                markCurrentNodeCleared();
                playUi("grid_optimal");
                renderOverlayAll();
                return;
            }
        }

        // 0A. Xử lý Quest Order Up tại #08 Drumlin Diner (5 nhánh chuẩn Fallout 4!)
        if (choice.order_up_action) {
            const act = choice.order_up_action;
            if (act === "leave") {
                activeRun.encounter = null;
                activeRun.screen = "MAP";
                playUi("tab");
                addRunLog("↩ Rút lui khỏi Drumlin Diner — vụ đối đầu giữa Trudy & Wolfgang vẫn chưa được giải quyết.");
                renderOverlayAll();
                return;
            }
            if (act === "peace" || act === "intimidate") {
                const autoM = findChoiceAutoPass(choice.autopass_perk);
                const chkI = calcSpecialCheckRate(choice.check_special);
                const passed = Boolean(autoM) || chkI.rate >= 100 || (Math.random() * 100) < chkI.rate;
                if (!passed) {
                    notify(choice.result_fail || "Đàm phán bất thành — thử phương án khác hoặc rút lui!");
                    addRunLog(`⚠️ Order Up: ${choice.result_fail}`);
                    playUi("modal_close");
                    renderOverlayAll();
                    return;
                }
                activeRun.encounter = null;
                if (act === "peace") {
                    activeRun.flags.drumlin_order_up = "peace";
                    registerNodeAlly(8, { type: "shop", label: "Trudy & Bảo Vệ Drumlin", intact: true });
                    delete activeRun.shopStockByOrder["fixed_8"];
                    addRunLog("⚖️ Order Up (Hòa Bình): Trudy & Wolfgang cùng mở quầy Drumlin!");
                } else {
                    activeRun.flags.drumlin_order_up = "intimidated";
                    adjustRunCaps(50);
                    registerNodeAlly(8, { type: "shop", label: "Trudy & Bảo Vệ Drumlin", intact: true });
                    delete activeRun.shopStockByOrder["fixed_8"];
                    addRunLog("⚖️ Order Up (Đe Dọa): Wolfgang rút chạy — Trudy +50 Caps & mở quầy!");
                }
                playUi("grid_optimal");
                openShopScreen(8);
                return;
            }
            if (act === "side_trudy") {
                activeRun.encounter = null;
                playUi("grid_place");
                startBattleForNode(getNodeByOrder(8), {
                    enemyPool: ["fo4_raider", "fo4_raider"],
                    capsMult: 1.2,
                    label: "Order Up — Bảo Vệ Trudy",
                    shopCombatBonus: {
                        caps: 75,
                        setFlag: { drumlin_order_up: "sided_trudy" },
                        registerAlly: { order: 8, type: "shop", label: "Trudy & Bảo Vệ Drumlin" },
                        openShopOrder: 8,
                        log: "⚖️ Hạ Wolfgang & Simone! Trudy +75 Caps & mở Quầy Drumlin!",
                    },
                });
                return;
            }
            if (act === "side_wolfgang") {
                activeRun.encounter = null;
                playUi("grid_place");
                startBattleForNode(getNodeByOrder(8), {
                    enemyPool: ["fo4_raider", "fo4_turretbot"],
                    capsMult: 1.25,
                    label: "Order Up — Chiếm Drumlin Diner",
                    shopCombatBonus: {
                        caps: 90,
                        setFlag: { drumlin_order_up: "sided_wolfgang" },
                        removeAllyOrder: 8,
                        spawnPursuer: {
                            reason: "trudy_killed",
                            templateId: "gunner_bounty",
                            name: "Toán Truy Nã Drumlin",
                            dist: 3,
                        },
                        openShopOrder: 8,
                        log: "🔫 Hạ Trudy! Wolfgang +90 Caps & mở Chợ Đen — lệnh truy nã bật!",
                    },
                });
                return;
            }
        }

        // 0B. Xử lý riêng các lựa chọn của Phòng Thí Nghiệm Tiến Sĩ Persica (E_PERSICA_LAB)
        if (choice.persica_action) {
            const pa = choice.persica_action;
            if (pa.type === "leave") {
                activeRun.encounter.resultText = choice.result_ok;
                activeRun.encounter.resolved = true;
                markCurrentNodeCleared();
                playUi("click");
                addRunLog(`🧪 Phòng Thí Nghiệm Persica: ${choice.result_ok}`);
                renderOverlayAll();
                return;
            }
            const payChkP = canPayChoiceCost(choice.cost);
            if (!payChkP.ok) {
                notify(`Không đủ điều kiện: ${payChkP.reason}!`);
                return;
            }
            if (choice.cost) payChoiceCost(choice.cost);
            const dataP = getExpData();
            const capMax = (dataP && dataP.mapConfig && dataP.mapConfig.maxPerkSlotsCap) || 8;
            let extraNote = "";
            if (pa.type === "sacrifice_expand") {
                const poolSac = (activeRun.activePerks || []).slice();
                if (poolSac.length) {
                    const sacSlug = poolSac[Math.floor(Math.random() * poolSac.length)];
                    const sacIdx = activeRun.activePerks.indexOf(sacSlug);
                    if (sacIdx >= 0) activeRun.activePerks.splice(sacIdx, 1);
                    const rpIdx = activeRun.runPerks.indexOf(sacSlug);
                    if (rpIdx >= 0) activeRun.runPerks.splice(rpIdx, 1);
                    const eqIdx = activeRun.equippedPerks.indexOf(sacSlug);
                    if (eqIdx >= 0) activeRun.equippedPerks.splice(eqIdx, 1);
                    delete activeRun.perkRanks[sacSlug];
                    const sacName = (dataP && dataP.perks && dataP.perks[sacSlug] && dataP.perks[sacSlug].name) || sacSlug;
                    extraNote = ` (Đã tháo lõi cũ: ${sacName})`;
                }
            }
            const beforeMax = Number(activeRun.maxPerkSlots || 6);
            activeRun.maxPerkSlots = Math.min(capMax, beforeMax + Number(pa.delta || 1));
            activeRun.persicaExpansions = Number(activeRun.persicaExpansions || 0) + 1;
            activeRun.encounter.resultText = `${choice.result_ok}${extraNote} [Khe Perk: ${activeRun.activePerks.length}/${activeRun.maxPerkSlots}]`;
            activeRun.encounter.resolved = true;
            markCurrentNodeCleared();
            playUi("grid_optimal");
            addRunLog(`🧪 Tiến sĩ Persica ép xung mở rộng Khe Perk ${beforeMax} ➔ ${activeRun.maxPerkSlots}${extraNote}!`);
            renderOverlayAll();
            return;
        }

        // 1. Kiểm tra & thanh toán chi phí (cost)
        const payChk = canPayChoiceCost(choice.cost);
        if (!payChk.ok) {
            notify(`Không đủ điều kiện: ${payChk.reason}!`);
            return;
        }
        if (choice.cost) payChoiceCost(choice.cost);

        // 2. Xác định thành công qua Auto-Pass (hoặc squad_mode: "variant") hoặc Check S.P.E.C.I.A.L. (có đánh liều %)
        const autoMatch = findChoiceAutoPass(choice.autopass_perk, choice.autopass_companion);
        const chkInfo = calcSpecialCheckRate(choice.check_special);
        let succeeded = true;
        let usedAutoPass = false;
        let autoPassReason = autoMatch ? autoMatch.reason : "";

        if (choice.squadVariantAutoPass) {
            succeeded = true;
            usedAutoPass = true;
            autoPassReason = `Đồng đội ${choice.squadVariantDollName || "trong đội"}`;
        } else if (autoMatch) {
            succeeded = true;
            usedAutoPass = true;
        } else if (choice.check_special) {
            if (chkInfo.rate >= 100) succeeded = true;
            else if (choice.fallback_combat) succeeded = false;
            else succeeded = (Math.random() * 100) < chkInfo.rate;
        }

        const wasRoadEncBefore = Boolean(activeRun.encounter && activeRun.encounter.isRoadEncounter);
        const roadEncTitleBefore = wasRoadEncBefore ? String((enc && enc.title) || "Sự kiện đường đi") : "";

        // V6.0c: Nếu có fallback_combat (VD: #04 Concord STR 8/Gun Nut hoặc đánh Raider, #10 PK1 PER 8/Sniper hoặc đánh PA, #18 lầu 2, #26 Wicked)
        if (!succeeded && choice.fallback_combat) {
            const fc = choice.fallback_combat;
            activeRun.encounter = null;
            playUi("grid_place");
            addRunLog(`⚔️ Không đủ ngưỡng kiểm tra nhanh — chuyển sang giao tranh: ${fc.label || enc.title}!`);
            startBattleForNode(node, {
                enemyPool: fc.enemy_pool,
                elite: Boolean(fc.elite),
                capsMult: Number(fc.caps_mult || 1.2),
                victoryBundle: fc.victory_bundle || null,
                locMetaAfterWin: locMeta,
                label: fc.label || enc.title,
                isRoadBattle: wasRoadEncBefore,
                roadEncounterTitle: roadEncTitleBefore,
            });
            return;
        }

        // 3. Áp dụng kết quả
        let openRewardRank = 0;
        let dynamicOutcomeMsg = "";
        if (succeeded) {
            if (choice.flag) applyFlagMutation(choice.flag);
            if (choice.collectible) {
                if (choice.collectible.add_doc) activeRun.collectibles.techDocs += Number(choice.collectible.add_doc);
                if (choice.collectible.add_blood) activeRun.collectibles.bloodSamples += Number(choice.collectible.add_blood);
                if (choice.collectible.turn_in_all) {
                    const docs = Number((activeRun.collectibles && activeRun.collectibles.techDocs) || 0);
                    const bloods = Number((activeRun.collectibles && activeRun.collectibles.bloodSamples) || 0);
                    const parts = [];
                    if (docs > 0) {
                        const cGain = docs * 40;
                        adjustRunCaps(cGain);
                        activeRun.collectibles.techDocs = 0;
                        parts.push(`nộp ${docs} Tài Liệu Kỹ Thuật (+${cGain} Caps)`);
                    }
                    if (bloods > 0) {
                        activeRun.bag.x111_chem = (activeRun.bag.x111_chem || 0) + bloods;
                        const healPct = Math.min(80, bloods * 20);
                        activeRun.party.forEach((u) => {
                            if (u && !u.offline && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * (healPct / 100)));
                        });
                        activeRun.collectibles.bloodSamples = 0;
                        parts.push(`nộp ${bloods} Mẫu Máu (+${bloods} Thuốc X-111 & +${healPct}% HP)`);
                    }
                    if (parts.length) {
                        dynamicOutcomeMsg = `Brotherhood tiếp nhận thành công: ${parts.join(" · ")}!`;
                    } else {
                        adjustRunCaps(25);
                        dynamicOutcomeMsg = "Chưa có Tài Liệu hay Mẫu Máu nào — Quinlan gửi +25 Caps phụ cấp trinh sát!";
                    }
                }
            }
            if (choice.clown_wheel) {
                const sp = computeSquadSpecialMax(activeRun.party || []);
                const highLuck = ((sp.L && sp.L.val) || 0) >= 8;
                const outcomes = [
                    { msg: "🎡 Trúng ô KHO BÁU: +120 Run Caps!", bundle: { caps: 120 } },
                    { msg: "🎡 Trúng ô Y TẾ: Hồi 100% HP cho toàn đội!", bundle: { hp_pct: 100 } },
                    { msg: "🎡 Trúng ô PERK: Mở màn chọn 1 Perk Vault Girl!", bundle: { perk_pick: true } },
                    { msg: "🎡 Trúng ô RÈN BẬC: Nâng +1 Rank cho 1 Perk đang có!", bundle: { rank_up: true } },
                ];
                if (!highLuck) {
                    outcomes.push({ msg: "🎡 Trúng ô NHIỄU LÕI: 1 T-Doll dính Glitch ngẫu nhiên!", bundle: { glitch: true } });
                    outcomes.push({ msg: "🎡 Trúng ô DAO PHI: Cả đội bị xước nhẹ -15% HP!", bundle: { hp_pct: -15 } });
                }
                const rolled = outcomes[Math.floor(Math.random() * outcomes.length)];
                const rWheel = applyEffectBundle(rolled.bundle);
                openRewardRank = Math.max(openRewardRank, rWheel.openRewardRank);
                dynamicOutcomeMsg = `${highLuck ? "[LCK ≥ 8 đã bỏ 2 ô xấu] " : ""}${rolled.msg}`;
            }
            if (choice.recruit_ally && choice.recruit_ally.ally_id) {
                const data = getExpData();
                const compDef = data && data.companions && data.companions[choice.recruit_ally.ally_id];
                if (compDef) {
                    const cLv = getCompanionLevel(compDef.id);
                    const cMult = getCompanionStatMult(cLv);
                    activeRun.companion = {
                        id: compDef.id,
                        label: compDef.label,
                        role: compDef.role || "Unique",
                        sprite: compDef.sprite,
                        level: cLv,
                        lvMult: cMult,
                        hp: Math.round(2400 * cMult),
                        maxHp: Math.round(2400 * cMult),
                        shield: Math.round(650 * cMult),
                        maxShield: Math.round(650 * cMult),
                        atk: Math.round(Math.max(360, Math.round((activeRun.totalPower || 3000) * 0.08)) * cMult),
                    };
                    if (GUEST_ALLY_TO_UNIQUE_FLAG[compDef.id]) {
                        const uf = GUEST_ALLY_TO_UNIQUE_FLAG[compDef.id];
                        if (!Array.isArray(activeRun.earnedSalvageFlags)) activeRun.earnedSalvageFlags = [];
                        if (!activeRun.earnedSalvageFlags.includes(uf)) activeRun.earnedSalvageFlags.push(uf);
                        recordMetaProgress({ salvagedFlags: [uf] });
                    }
                    addRunLog(`🤝 ${compDef.label} (Lv.${cLv}) đã gia nhập Ô #5 đồng hành tới hết chuyến!`);
                }
            }
            if (choice.guest_assist) {
                const gaObj = Object.assign({}, choice.guest_assist, {
                    remainingBattles: Number(choice.guest_assist.duration_battles || 1),
                });
                activeRun.guestAssists.push(gaObj);
                trackGuestAssistProgress(gaObj);
            }
            if (Array.isArray(choice.reveal_rings) && choice.reveal_rings.length) {
                revealRegionFog(choice.reveal_rings, { fromBunkerTower: Boolean(locMeta && locMeta.order === 12) });
            }
            if (choice.reqFlag && locMeta && ["arcjet_transmitter", "lily_truth_letter", "chapel_backdoor"].includes(choice.reqFlag)) {
                if (window.__elmoAch && typeof window.__elmoAch.record === "function") window.__elmoAch.record("exp_v60_cross_quest", 1);
            }
            if (choice.reward) {
                const r1 = applyEffectBundle(choice.reward);
                openRewardRank = Math.max(openRewardRank, r1.openRewardRank);
            }
            if (usedAutoPass && choice.bonus_on_autopass) {
                const r2 = applyEffectBundle(choice.bonus_on_autopass);
                openRewardRank = Math.max(openRewardRank, r2.openRewardRank);
            }
            if (choice.squadVariantAutoPass) {
                const rSv = applyEffectBundle({ caps: 25, scrap: 10 });
                openRewardRank = Math.max(openRewardRank, rSv.openRewardRank);
            }

            // Nếu lựa chọn kích hoạt multi_wave -> khởi chạy chuỗi trận liên hoàn!
            if (choice.multi_wave) {
                const mw = choice.multi_wave;
                activeRun.encounter = null;
                activeRun.multiWave = {
                    encId: enc.id,
                    label: mw.label || enc.title,
                    flavor: mw.flavor || "generic",
                    waves: Number(mw.waves || 2),
                    curWaveIdx: 0,
                    pushLuck: Boolean(mw.push_luck),
                    tierScale: Number(mw.tier_scale || 1.15),
                    enemyPools: mw.enemy_pools || [],
                    waveRewards: mw.wave_rewards || [],
                    clearReward: mw.clear_reward || null,
                    awaitingDecision: false,
                    isRoadBattle: wasRoadEncBefore,
                    roadEncounterTitle: roadEncTitleBefore,
                };
                playUi("grid_place");
                addRunLog(`🔥 ${choice.result_ok || enc.title}`);
                startBattleForNode(node, {
                    enemyPool: activeRun.multiWave.enemyPools[0],
                    tierScale: activeRun.multiWave.tierScale,
                    label: `${activeRun.multiWave.label} · Chặng 1/${activeRun.multiWave.waves}`,
                    isMultiWave: true,
                    isRoadBattle: wasRoadEncBefore,
                    roadEncounterTitle: roadEncTitleBefore,
                });
                return;
            }

            // Ghi nhận Đồng Minh T-Doll Khách Mời (E01–E14) giữ chốt để Chi Viện Sân Nhà khi Pursuer đuổi tới!
            let guestNodeAlly = null;
            if (enc && (enc.group === "guest_doll" || GUEST_DOLL_BY_ENC_ID[enc.id])) {
                const gMap = GUEST_DOLL_BY_ENC_ID[enc.id];
                const ga = choice.guest_assist || (choice.reward && choice.reward.guest_assist) || null;
                const dId = (ga && ga.doll_id) || (gMap && gMap.dollId) || "";
                const dLbl = (gMap && gMap.label) || (ga && ga.name) || "T-Doll Chi Viện";
                if (node && !node.isBase && dId) {
                    guestNodeAlly = { order: node.order, type: "tdoll", label: dLbl, dollId: dId };
                }
            }

            // Nếu lựa chọn kích hoạt giao tranh trực tiếp
            if (choice.trigger_combat) {
                const tc = choice.trigger_combat;
                let ePool = Array.isArray(tc.enemy_pool) ? tc.enemy_pool.slice() : undefined;
                let eHpMult = typeof tc.enemyHpMult === "number" ? tc.enemyHpMult : undefined;
                let advLog = "";
                if (tc.perk_advantage) {
                    const pa = tc.perk_advantage;
                    const hasAdvPerk = Array.isArray(pa.perks) && pa.perks.some((sl) => hasRunPerk(sl));
                    const hasAdvStat = Boolean(pa.stat && Number(((computeSquadSpecialMax(activeRun.party || {})[pa.stat] || {}).val) || 0) >= Number(pa.dc || 99));
                    if (hasAdvPerk || hasAdvStat) {
                        eHpMult = Math.min(eHpMult || 1.0, Number(pa.enemyHpMult || 0.75));
                        advLog = pa.log || "";
                    }
                }
                // #16 Weston Bơm Mark-VI: Mã Bảo Trì từ #14 hoặc Hacker / INT 8 tự động tắt sạch Turret trần!
                if (tc.weston_turret_disable && ePool) {
                    const spI = computeSquadSpecialMax(activeRun.party || []);
                    const canDisableTurret = Boolean((activeRun.flags && activeRun.flags.weston_turret_code) || hasRunPerk("hacker") || Number((spI.I && spI.I.val) || 0) >= 8);
                    if (canDisableTurret) {
                        ePool = ePool.filter((id) => id !== "fo4_turretbot");
                        advLog = (activeRun.flags && activeRun.flags.weston_turret_code)
                            ? "🔑 Mã Bảo Trì Thủy Lực từ #14 Graygarden tự động tắt sạch dàn Turret trần Weston!"
                            : "💻 Hacker / INT 8 tắt sạch dàn Turret trần hầm bơm Weston!";
                    }
                }
                // #25 Beantown Tower Tom: nếu đã đầu độc mẻ bia Gwinnett (nhánh C) -> bào 40% HP địch!
                if (choice.beantown_tower_tom && activeRun.flags && activeRun.flags.beantown_poisoned) {
                    eHpMult = Math.min(eHpMult || 1.0, 0.60);
                    advLog = "☠️ Mẻ bia Gwinnett tẩm hóa chất phát tác — toàn bộ băng Tower Tom lảo đảo giảm 40% HP!";
                }
                activeRun.encounter = null;
                playUi("grid_place");
                if (advLog) addRunLog(advLog);
                addRunLog(`⚔️ ${choice.result_ok || enc.title}`);
                startBattleForNode(node, {
                    enemyPool: ePool,
                    enemyHpMult: eHpMult,
                    elite: Boolean(tc.elite),
                    capsMult: Number(tc.caps_mult || 1.25),
                    rankUpOnWin: Boolean(tc.rank_up_on_win),
                    victoryBundle: tc.victory_bundle || null,
                    victoryAlly: guestNodeAlly,
                    locMetaAfterWin: locMeta,
                    label: tc.label || enc.title,
                    bossKind: (enc.group === "story_arc" && enc.arc_step === 3) ? "story_arc" : "",
                    isRoadBattle: wasRoadEncBefore,
                    roadEncounterTitle: roadEncTitleBefore || tc.label || enc.title,
                });
                return;
            }

            if (guestNodeAlly) {
                registerNodeAlly(guestNodeAlly.order, guestNodeAlly);
            }

            // V6.0c: stay_in_encounter (VD: #25 Beantown đầu độc mẻ bia xong vẫn được đánh Tower Tom ngay lập tức!)
            if (choice.stay_in_encounter && locMeta) {
                playUi("grid_optimal");
                addRunLog(`✓ ${choice.result_ok}`);
                notify(choice.result_ok);
                openLocationEvent(locMeta.order, locMeta.subKey);
                return;
            }

            activeRun.encounter.resultText = (usedAutoPass ? `★ AUTO-PASS (${autoPassReason || (autoMatch && autoMatch.reason) || "Đội hình"}): ` : "") + (dynamicOutcomeMsg || choice.result_ok || "Hoàn tất sự kiện thành công!");
            playUi("grid_optimal");
            addRunLog(`✓ ${activeRun.encounter.resultText}`);
        } else {
            // Trượt đánh liều % -> áp dụng risk_penalty!
            const pen = choice.risk_penalty || { hp_pct: -10 };
            applyEffectBundle(pen);
            if (pen.ambush_combat) {
                activeRun.encounter = null;
                playUi("modal_close");
                addRunLog(`⚠️ ${choice.result_fail || "Đánh liều thất bại — bị phục kích!"}`);
                startBattleForNode(node, {
                    enemyPool: Array.isArray(pen.ambush_enemies) ? pen.ambush_enemies : undefined,
                    label: `Phục Kích · ${enc.title}`,
                    capsMult: 1.15,
                    isRoadBattle: wasRoadEncBefore,
                    roadEncounterTitle: roadEncTitleBefore || enc.title,
                });
                return;
            }
            activeRun.encounter.resultText = choice.result_fail || `Đánh liều (${chkInfo.rate}%) không thành công!`;
            playUi("modal_close");
            addRunLog(`✗ ${activeRun.encounter.resultText}`);
        }

        const wasRoadEnc = Boolean(activeRun.encounter && activeRun.encounter.isRoadEncounter);
        const encGrp = String((enc && enc.group) || "");
        const gotTechIntel = Boolean(choice && choice.reward && (choice.reward.tech_doc || choice.reward.boss_clue));
        if (wasRoadEnc && (encGrp === "story_arc" || encGrp === "intel" || gotTechIntel)) {
            grantBossClue(`Tín hiệu ${enc.title}`);
        }
        if (locMeta && locMeta.order) {
            if (locMeta.isDynamicEvent2) {
                if (activeRun.nodeDynamicEvent2 && activeRun.nodeDynamicEvent2[locMeta.order]) {
                    activeRun.nodeDynamicEvent2[locMeta.order].done = true;
                }
            } else if (locMeta.isRumorContract) {
                if (activeRun.nodeRumorDone) activeRun.nodeRumorDone[locMeta.order] = true;
            } else if (locMeta.isMajorDistrict) {
                const hm = getHubDistrictsClearedMap(locMeta.order);
                hm[locMeta.subKey] = true;
                if (getRemainingHubDistricts(locMeta.order).length === 0 && window.__elmoAch && typeof window.__elmoAch.record === "function") {
                    window.__elmoAch.record("exp_v60_major_hub", 1);
                }
            } else if (locMeta.isSecondary) {
                activeRun.flags[`sec_done_${locMeta.order}`] = 1;
            } else {
                activeRun.locEventDone[locMeta.order] = true;
            }
        }
        if (!wasRoadEnc) {
            markCurrentNodeCleared();
        }
        activeRun.encounter.resolved = true;
        activeRun.encounter.grantedPerk = openRewardRank > 0;
        activeRun.encounter.grantedPerkMinRank = openRewardRank;
        if (openRewardRank > 0) {
            openRewardScreen("ENCOUNTER", openRewardRank);
            return;
        }
        renderOverlayAll();
    }

    // --- 4 TRẠM TIẾP TẾ CỐ ĐỊNH + THƯƠNG NHÂN LƯU ĐỘNG TRASHCAN CARLA ---
    function getShopKey(nodeOrder) {
        const node = getNodeByOrder(nodeOrder);
        return (node && node.isShop) ? `fixed_${nodeOrder}` : `roam_${nodeOrder}`;
    }

    function pickVendorLine(def, field, fallback) {
        const arr = def && Array.isArray(def[field]) ? def[field] : [];
        if (!arr.length) return fallback;
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function rollShopItemInventory(def, data) {
        const allItems = (data && data.fieldItems) || {};
        const pool = (def && Array.isArray(def.itemPool) && def.itemPool.length)
            ? def.itemPool.filter((id) => allItems[id] && allItems[id].shopStock)
            : Object.keys(allItems).filter((id) => allItems[id] && allItems[id].shopStock);
        const count = Math.min(pool.length, Math.random() < 0.5 ? 4 : 5);
        const pickedIds = [];
        // Bunker Hill ưu tiên giữ ít nhất 2 món hiếm trong kệ
        if (def && def.rareBias) {
            ["quantum", "neural_defib", "plasma_grenade", "med_x"].forEach((rid) => {
                if (pool.includes(rid) && pickedIds.length < 2 && Math.random() < 0.85) pickedIds.push(rid);
            });
        }
        const rem = pool.filter((id) => !pickedIds.includes(id)).sort(() => Math.random() - 0.5);
        while (pickedIds.length < count && rem.length) pickedIds.push(rem.shift());
        return pickedIds.map((id) => {
            const isRare = id === "quantum" || id === "neural_defib" || id === "plasma_grenade";
            const maxStock = id === "stimpak" ? (Math.random() < 0.5 ? 3 : 2) : (isRare ? (Math.random() < 0.35 ? 2 : 1) : (Math.random() < 0.5 ? 2 : 1));
            return { id, stock: maxStock, maxStock };
        });
    }

    function getOrBuildShopStock(nodeOrder) {
        const data = getExpData();
        const node = getNodeByOrder(nodeOrder);
        if (!activeRun || !data) return null;
        const isFixed = Boolean(node && node.isShop && data.shops && data.shops[nodeOrder]);
        const key = getShopKey(nodeOrder);
        if (!activeRun.shopStockByOrder[key]) {
            let shopDef = isFixed
                ? Object.assign({}, data.shops[nodeOrder])
                : (data.roamingShop || {
                    id: "shop_roaming_carla",
                    kind: "roaming",
                    label: "Thương Nhân Lưu Động",
                    keeper: "Trashcan Carla",
                    role: "Đoàn Caravan Lưu Động Commonwealth",
                    avatar: "assets/patrol/vendors/carla.webp",
                    specialty: "Gặp dọc đường · Giảm -10% khi thả thính",
                    perkSlots: 3,
                    preferredCol: "",
                    isRoaming: true,
                });
            // V5.3b2: Tại #08 Drumlin Diner, tùy kết quả Quest Order Up sẽ mở Quầy Trudy, Quầy Trudy + Kệ Wolfgang, hoặc Quầy Chợ Đen Chem của riêng Wolfgang!
            let wolfgangChems = null;
            if (isFixed && nodeOrder === 8) {
                const ouState = activeRun.flags && activeRun.flags.drumlin_order_up;
                if (ouState === "sided_wolfgang") {
                    shopDef = Object.assign({}, shopDef, {
                        label: "Chợ Đen Chem Drumlin Diner",
                        keeper: "Wolfgang",
                        role: "Trùm Phân Phối Chem · Chiếm Quản Drumlin Diner",
                        avatar: shopDef.wolfgangAvatar || "assets/ln/npcs/wolfgang.webp",
                        specialty: "Chuyên Psycho · Jet · Med-X giảm -20% (Quầy Trudy đã đóng vĩnh viễn)",
                        itemPool: ["psycho", "jet", "med_x", "stimpak"],
                        stimpakDiscount: 0,
                        chemDiscount: 0.20,
                        greetings: [
                            "Cảm ơn đã dọn bà già Trudy hộ tôi! Cần Psycho, Jet hay Med-X thì cứ lấy giá hữu nghị.",
                            "Drumlin Diner giờ thuộc quyền quản lý của Wolfgang — hàng kích thích lúc nào cũng có sẵn!",
                        ],
                        buyLines: [
                            "Hàng xịn đấy! Tiêm xong vào trận bắn cháy máy luôn!",
                            "Giao dịch gọn gàng đúng chất người làm ăn!",
                        ],
                    });
                } else if (ouState === "peace") {
                    wolfgangChems = ["psycho", "jet", "med_x"].map((cid) => ({ id: cid, stock: 2, maxStock: 2, extraDisc: 0.20 }));
                    shopDef = Object.assign({}, shopDef, {
                        specialty: "Trudy (Stimpak -15%) + Kệ Phụ Chem Wolfgang (-20% Psycho/Jet/Med-X)",
                        greetings: [
                            "Cảm ơn Chỉ huy đã hòa giải êm đẹp! Quầy tôi và kệ thuốc Chem của Wolfgang bên cạnh đều giảm giá chào mừng đội cô!",
                            "Wolfgang đã hạ súng làm ăn đàng hoàng rồi — đội tàu Elmo cứ thoải mái mua cả Stimpak lẫn thuốc kích thích nhé!",
                        ],
                    });
                }
            }
            const slotCnt = Number(shopDef.perkSlots || 3);
            const perksList = drawShopPerks(slotCnt, shopDef.preferredCol || "");
            const itemsList = rollShopItemInventory(shopDef, data);
            const needsSafe = Boolean(shopDef.requiresSafeTest && !(activeRun.flags && activeRun.flags.covenant_safe_passed));
            // V5.4b: Khi Soppo ĐANG CÓ MẶT trong đội 4 người -> ~35% xuất hiện kệ đặc biệt Bản Vẽ Dinergate (85 Caps)
            let soppoBpOffer = null;
            if (hasSoppoInSquad()) {
                const nextBp = getNextUnownedDinergateBp();
                if (nextBp && Math.random() < 0.35) {
                    soppoBpOffer = {
                        bp: Object.assign({}, nextBp),
                        price: 85,
                        bought: false,
                        quote: "Soppo ghé sát tai bạn thì thầm: \"Chỉ huy ơi, em vừa độ lại bản vẽ bé Dinergate này trên quầy — mua gấp đi cho nóng!\"",
                    };
                }
            }
            activeRun.shopStockByOrder[key] = {
                key,
                nodeOrder,
                isRoaming: !isFixed,
                def: shopDef,
                items: itemsList,
                wolfgangChems,
                soppoBpOffer,
                perks: perksList.map((pk) => ({
                    slug: pk.slug,
                    basePrice: getPerkRank(pk.slug) > 0 ? 85 : 70,
                    bought: false,
                })),
                rerolls: 0,
                chahgeRedeemed: false,
                freeRobotRepair: false,
                dialogue: pickVendorLine(shopDef, "greetings", "Chào mừng Chỉ huy! Hàng có giới hạn, chọn sớm nhé."),
                safeTestStep: needsSafe ? 0 : -1,
                safeTestFailed: Boolean(shopDef.requiresSafeTest && activeRun.flags && activeRun.flags.covenant_hostile),
                gameShowOpen: false,
                gameShowQ: null,
            };
        }
        return activeRun.shopStockByOrder[key];
    }

    function drawShopPerks(count = 3, preferredCol = "") {
        const data = getExpData();
        const all = Object.values((data && data.perks) || {}).filter((p) => !p.encounterOnly && !p.isChallengePerk && getPerkRank(p.slug) < 3);
        const weighted = [];
        all.forEach((p) => {
            let w = 10;
            if (getPerkRank(p.slug) > 0) w += 24;
            if (preferredCol && String(p.special_col).toUpperCase() === preferredCol.toUpperCase()) w += 22;
            weighted.push({ p, w });
        });
        const picked = [];
        const pool = weighted.slice();
        while (picked.length < count && pool.length) {
            const tot = pool.reduce((s, x) => s + x.w, 0);
            let r = Math.random() * tot;
            let idx = 0;
            for (let i = 0; i < pool.length; i++) {
                r -= pool[i].w;
                if (r <= 0) { idx = i; break; }
            }
            picked.push(pool[idx].p);
            pool.splice(idx, 1);
        }
        return picked;
    }

    function openShopScreen(nodeOrder) {
        if (!activeRun) return;
        const ord = nodeOrder || activeRun.currentOrder;
        const node = getNodeByOrder(ord);
        // V5.3b2: Quest Order Up bắt buộc hoàn tất lần đầu vào #08 Drumlin Diner (y hệt SAFE Test của Covenant!)
        if (ord === 8 && node && node.isShop && !(activeRun.flags && activeRun.flags.drumlin_order_up)) {
            activeRun.currentOrder = 8;
            openEncounterById("E_ORDER_UP", "center");
            return;
        }
        if (!(node && node.isShop) && activeRun.flags && activeRun.flags.carla_robbed) {
            notify("🚫 Trashcan Carla đã né toàn bộ tuyến đường của bạn sau vụ cướp hàng!");
            activeRun.screen = "MAP";
            renderOverlayAll();
            return;
        }
        activeRun.activeShopOrder = ord;
        activeRun.activeShopKey = getShopKey(ord);
        const st = getOrBuildShopStock(ord);
        // Ghi nhận Đồng Minh giữ chốt tại 4 Trạm Shop hòa bình (#08, #11, #14, #12)
        if (node && node.isShop) {
            if (ord === 14) {
                registerNodeAlly(14, { type: "shop", label: "Đội Mr. Handy Graygarden" });
            } else if (ord === 12) {
                registerNodeAlly(12, { type: "shop", label: "Hộ Vệ & Turret Bunker Hill" });
            } else if (ord === 11 && activeRun.flags && activeRun.flags.covenant_safe_passed && !activeRun.flags.covenant_hostile) {
                registerNodeAlly(11, { type: "shop", label: "Lính Gác & Turret Covenant" });
            } else if (ord === 8 && activeRun.flags && ["peace", "intimidated", "sided_trudy"].includes(activeRun.flags.drumlin_order_up)) {
                registerNodeAlly(8, { type: "shop", label: "Trudy & Bảo Vệ Drumlin" });
            }
        }
        activeRun.screen = "SHOP";
        setExpeditionBgm("explore");
        playUi("modal_open");
        addRunLog(`🛒 Ghé ${st && st.def ? st.def.label : "Trạm Tiếp Tế"} (${st && st.def ? st.def.keeper : "Thương nhân"}).`);
        renderOverlayAll();
    }

    function handleShopAction(action, param) {
        if (!activeRun || activeRun.screen !== "SHOP") return;
        const data = getExpData();
        const ord = activeRun.activeShopOrder || activeRun.currentOrder;
        const node = getNodeByOrder(ord);
        const st = getOrBuildShopStock(ord);
        if (!st) return;
        const def = st.def || {};
        const isRoam = Boolean(st.isRoaming);

        // --- TƯƠNG TÁC LORE ĐẶC THÙ TỪNG TRẠM ---
        if (action === "safe_answer") {
            const qList = Array.isArray(def.safeTest) ? def.safeTest : [];
            const curQ = qList[st.safeTestStep];
            const opt = curQ && curQ.options && curQ.options[Number(param)];
            if (!opt) return;
            if (!opt.pass) {
                st.safeTestFailed = true;
                activeRun.flags.covenant_hostile = true;
                removeNodeAlly(11);
                st.dialogue = "Cổng Covenant khóa chặt! Bảo vệ đang rút súng ngắm thẳng vào đội hình của cô!";
                playUi("modal_close");
                addRunLog("🚫 Trượt S.A.F.E. Test Covenant — quầy bị khóa!");
            } else if (st.safeTestStep + 1 < qList.length) {
                st.safeTestStep += 1;
                playUi("click");
            } else {
                st.safeTestStep = -1;
                st.safeTestFailed = false;
                activeRun.flags.covenant_safe_passed = true;
                registerNodeAlly(11, { type: "shop", label: "Lính Gác & Turret Covenant" });
                st.dialogue = "Hoan hô! Vượt qua S.A.F.E. Test xuất sắc! Mời vào quầy của Penny — nhớ thử nước chanh Deezer nhé!";
                playUi("grid_optimal");
                addRunLog("✓ Qua S.A.F.E. Test Covenant — mở quầy Penny & chốt Đồng Minh!");
            }
            renderOverlayAll();
            return;
        }
        if (action === "safe_refuse") {
            st.safeTestFailed = true;
            activeRun.flags.covenant_hostile = true;
            removeNodeAlly(11);
            st.dialogue = "Từ chối S.A.F.E. Test? Vậy đừng trách lính gác Covenant mời cô ra ngoài bằng họng súng!";
            playUi("modal_close");
            renderOverlayAll();
            return;
        }
        if (action === "covenant_assault") {
            activeRun.flags.covenant_hostile = true;
            removeNodeAlly(11);
            startBattleForNode(node, {
                enemyPool: ["fo4_gunner", "fo4_turretbot", "fo4_gunner"],
                capsMult: 1.5,
                label: "Đột Kích Cổng Bảo Vệ Covenant",
                shopCombatBonus: {
                    caps: 85,
                    items: ["med_x", "stimpak"],
                    flag: "covenant_safe_passed",
                    removeAllyOrder: 11,
                    log: "🏆 Phá cổng Covenant: +85 Caps, 1 Med-X & 1 Stimpak!",
                },
            });
            return;
        }
        if (action === "drumlin_wolfgang") {
            removeNodeAlly(8);
            startBattleForNode(node, {
                enemyPool: ["fo4_raider", "fo4_turretbot"],
                capsMult: 1.2,
                label: "Can Thiệp Drumlin Diner (Theo Wolfgang)",
                shopCombatBonus: {
                    caps: 95,
                    randomItems: 2,
                    flag: "drumlin_closed",
                    removeAllyOrder: 8,
                    spawnPursuer: {
                        reason: "trudy_killed",
                        templateId: "gunner_bounty",
                        name: "Toán Truy Nã Drumlin",
                        dist: 3,
                    },
                    log: "🔫 Hạ Drumlin Diner: +95 Caps + 2 đồ CAMP — Quán đóng cửa!",
                },
            });
            return;
        }
        if (action === "graygarden_quiz_open") {
            if (activeRun.flags.graygarden_quiz_done) { notify("Bạn đã tham gia Game Show Graygarden trong chuyến này rồi!"); return; }
            const poolQ = Array.isArray(def.gameShowPool) ? def.gameShowPool : [];
            if (!poolQ.length) return;
            st.gameShowOpen = true;
            st.gameShowQ = poolQ[Math.floor(Math.random() * poolQ.length)];
            st.dialogue = "Chào mừng tới Game Show Đố Vui Graygarden! Trả lời đúng nhận ngay +60 Caps & 1 lần Sửa Robot Ô #5 MIỄN PHÍ!";
            playUi("click");
            renderOverlayAll();
            return;
        }
        if (action === "graygarden_quiz_ans") {
            const qObj = st.gameShowQ;
            const opt = qObj && qObj.options && qObj.options[Number(param)];
            activeRun.flags.graygarden_quiz_done = true;
            st.gameShowOpen = false;
            st.gameShowQ = null;
            if (opt && opt.correct) {
                adjustRunCaps(60);
                st.freeRobotRepair = true;
                st.dialogue = "CHÍNH XÁC TUYỆT ĐỐI! Phần thưởng +60 Run Caps và 1 phiếu Sửa Robot Ô #5 MIỄN PHÍ đã gửi tới quý khách!";
                playUi("grid_optimal");
                addRunLog("🎙️ Thắng Game Show Graygarden: +60 Run Caps & 1 lần Sửa Robot Ô #5 miễn phí!");
                checkCampaignCompletion();
            } else {
                st.dialogue = "Rất tiếc chưa chính xác! Đừng buồn, quầy hàng Graygarden vẫn mở cửa phục vụ quý khách bình thường!";
                playUi("modal_close");
                addRunLog("🎙️ Trả lời sai câu đố Graygarden — vẫn tiếp tục mua sắm bình thường.");
            }
            renderOverlayAll();
            return;
        }
        if (action === "carla_flirt") {
            if (activeRun.flags.carla_flirt_disc) return;
            activeRun.flags.carla_flirt_disc = true;
            st.dialogue = def.flirtLine || "Khéo miệng đấy cưng! Giảm vĩnh viễn -10% giá hàng trên chuyến đi này cho cô!";
            playUi("grid_optimal");
            addRunLog("💬 Thả thính Trashcan Carla thành công — mở khóa giảm giá vĩnh viễn -10% khi gặp Carla!");
            renderOverlayAll();
            return;
        }
        if (action === "carla_rob") {
            activeRun.flags.carla_robbed = true;
            adjustRunCaps(90);
            const poolRob = ["stimpak", "psycho", "jet", "med_x", "plasma_grenade", "quantum"];
            const lootNames = [];
            for (let i = 0; i < 2; i++) {
                const pick = poolRob[Math.floor(Math.random() * poolRob.length)];
                activeRun.bag[pick] = (activeRun.bag[pick] || 0) + 1;
                lootNames.push((data.fieldItems[pick] && data.fieldItems[pick].name) || pick);
            }
            playUi("modal_close");
            addRunLog(`🔫 Cướp Carla (+90 Caps · ${lootNames.join(", ")}) — bị truy nã!`);
            notify("🔫 Đã cướp hàng Carla (+90 Caps + 2 đồ CAMP). Biệt Đội Truy Nã đã xuất hiện!");
            markCurrentNodeCleared();
            spawnPursuerSquad({
                reason: "carla_robbed",
                templateId: "caravan_bounty",
                name: "Biệt Đội Truy Nã Caravan",
                dist: 3,
                provoked: true,
            });
            activeRun.screen = "MAP";
            checkCampaignCompletion();
            renderOverlayAll();
            return;
        }
        if (action === "buy_soppo_bp") {
            const offer = st.soppoBpOffer;
            if (!offer || offer.bought || !offer.bp) return;
            const bpPrice = calcShopPrice(Number(offer.price || 85), ord, 0, isRoam);
            if (activeRun.runCaps < bpPrice) {
                st.dialogue = `Soppo phồng má: "Thiếu rồi Chỉ huy ơi, cần ${bpPrice} Run Caps để mua bản vẽ ${offer.bp.name} cơ!"`;
                notify(`Cần ${bpPrice} Run Caps!`);
                renderOverlayAll();
                return;
            }
            adjustRunCaps(-bpPrice);
            offer.bought = true;
            if (!Array.isArray(activeRun.earnedSalvageFlags)) activeRun.earnedSalvageFlags = [];
            if (!activeRun.earnedSalvageFlags.includes(offer.bp.flag)) activeRun.earnedSalvageFlags.push(offer.bp.flag);
            recordMetaProgress({ salvagedFlags: [offer.bp.flag] });
            st.dialogue = `Soppo nhảy cẫng lên vỗ tay: "Tuyệt cú mèo! Em đã nạp thẳng ${offer.bp.label} về Xưởng Hậu Cần Elmo rồi đó Chỉ huy!"`;
            playUi("grid_optimal");
            addRunLog(`📐 Mua ${offer.bp.label} từ kệ Soppo (-${bpPrice} Caps) ➔ Mở khóa vĩnh viễn tại Xưởng Hậu Cần Kệ 1!`);
            notify(`📐 Đã mở khóa ${offer.bp.label} tại Xưởng Hậu Cần Kệ 1!`);
            renderOverlayAll();
            return;
        }

        // --- KỆ 1: DỊCH VỤ (ĐÃ XÓA BỎ NÚT OP RÈN +1 RANK) ---
        if (action === "heal_team") {
            const price = calcShopPrice(45, ord, def.healDiscount || 0, isRoam);
            if (activeRun.runCaps < price) { st.dialogue = pickVendorLine(def, "rejectLines", `Cần ${price} Caps!`); notify(`Cần ${price} Caps!`); renderOverlayAll(); return; }
            adjustRunCaps(-price);
            activeRun.party.forEach((u) => {
                if (u && !u.offline && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.5));
            });
            st.dialogue = pickVendorLine(def, "buyLines", "Đội hình đã được băng bó gọn gàng!");
            playUi("grid_optimal");
            addRunLog(`💉 Trạm y tế hồi +50% HP toàn đội (-${price} Caps).`);
        } else if (action === "revive_clean") {
            const offU = (activeRun.party || []).find((u) => u && (u.offline || u.hp <= 0));
            if (!offU) { notify("Không có T-Doll nào đang NEURAL OFFLINE!"); return; }
            const price = calcShopPrice(65, ord, def.healDiscount || 0, isRoam);
            if (activeRun.runCaps < price) { st.dialogue = pickVendorLine(def, "rejectLines", `Cần ${price} Caps!`); notify(`Cần ${price} Caps!`); renderOverlayAll(); return; }
            adjustRunCaps(-price);
            offU.offline = false;
            offU.glitch = null;
            offU.hp = Math.round(offU.maxHp * 0.6);
            st.dialogue = pickVendorLine(def, "buyLines", "Khởi động lại lõi Neural thành công!");
            playUi("grid_optimal");
            addRunLog(`🏥 Hồi sinh sạch ${getUnitDisplayName(offU)} (60% HP · sạch Glitch · -${price} Caps)!`);
        } else if (action === "glitch_reboot") {
            const offU = (activeRun.party || []).find((u) => u && (u.offline || u.hp <= 0));
            if (!offU) { notify("Không có T-Doll nào đang NEURAL OFFLINE!"); return; }
            offU.offline = false;
            offU.hp = Math.round(offU.maxHp * 0.5);
            const gl = assignRandomGlitch(offU);
            recordExpStats({ glitchReboots: 1 });
            st.dialogue = "Nối tạm mạch dự phòng rồi đấy — miễn phí nhưng nhớ để ý nhiễu Glitch nhé!";
            playUi("click");
            addRunLog(`⚡ Glitch Reboot miễn phí cho ${getUnitDisplayName(offU)} (50% HP + ${gl ? gl.name : "Glitch"})!`);
        } else if (action === "repair_comp") {
            if (!activeRun.companion) { notify("Đội chưa mang Đồng Hành Ô #5!"); return; }
            const isFree = Boolean(st.freeRobotRepair);
            const extraD = (def.robotDiscount || 0) + (activeRun.flags.gold_paint_shop ? 0.5 : 0);
            const price = isFree ? 0 : calcShopPrice(35, ord, extraD, isRoam);
            if (activeRun.runCaps < price) { st.dialogue = pickVendorLine(def, "rejectLines", `Cần ${price} Caps!`); notify(`Cần ${price} Caps!`); renderOverlayAll(); return; }
            if (price > 0) adjustRunCaps(-price);
            if (isFree) st.freeRobotRepair = false;
            activeRun.companion.hp = activeRun.companion.maxHp;
            activeRun.companion.shield = activeRun.companion.maxShield;
            st.dialogue = pickVendorLine(def, "buyLines", "Robot Ô #5 đã sáng bóng như mới!");
            playUi("grid_optimal");
            addRunLog(`🤖 Sửa chữa 100% HP & Khiên cho ${activeRun.companion.label} (${isFree ? "MIỄN PHÍ từ Game Show" : `-${price} Caps`}).`);
        } else if (action === "charge_pin") {
            if (activeRun.fusionCore >= 100) { notify("Fusion Core đã đầy 100%!"); return; }
            const price = calcShopPrice(40, ord, 0, isRoam);
            if (activeRun.runCaps < price) { st.dialogue = pickVendorLine(def, "rejectLines", `Cần ${price} Caps!`); notify(`Cần ${price} Caps!`); renderOverlayAll(); return; }
            adjustRunCaps(-price);
            adjustFusionCore(40);
            st.dialogue = pickVendorLine(def, "buyLines", "Lõi Fusion Core đã nạp căng điện!");
            playUi("grid_optimal");
            addRunLog(`⚡ Sạc +40% Fusion Core ➔ ${activeRun.fusionCore}% (-${price} Caps).`);
        } else if (action === "buy_item") {
            const entry = (st.items || []).find((x) => x.id === param);
            const itemDef = data && data.fieldItems && data.fieldItems[param];
            if (!itemDef || !entry) return;
            if (entry.stock <= 0) { notify(`${itemDef.name} đã HẾT HÀNG tại quầy này!`); return; }
            const extraD = param === "stimpak"
                ? (def.stimpakDiscount || 0)
                : ((param === "psycho" || param === "jet" || param === "med_x") ? (def.chemDiscount || 0) : 0);
            const price = calcShopPrice(itemDef.buyPrice, ord, extraD, isRoam);
            if (activeRun.runCaps < price) {
                st.dialogue = pickVendorLine(def, "rejectLines", `Cần ${price} Caps để mua ${itemDef.name}!`);
                notify(`Cần ${price} Caps để mua ${itemDef.name}!`);
                renderOverlayAll();
                return;
            }
            adjustRunCaps(-price);
            entry.stock -= 1;
            activeRun.bag[param] = (activeRun.bag[param] || 0) + 1;
            st.dialogue = pickVendorLine(def, "buyLines", `Đã giao 1 ${itemDef.name}!`);
            playUi("click");
            addRunLog(`🛒 Mua 1 ${itemDef.name} (-${price} Caps · quầy còn ${entry.stock}).`);
        } else if (action === "buy_wolfgang_chem") {
            const entry = (st.wolfgangChems || []).find((x) => x.id === param);
            const itemDef = data && data.fieldItems && data.fieldItems[param];
            if (!itemDef || !entry) return;
            if (entry.stock <= 0) { notify(`${itemDef.name} trên kệ Wolfgang đã HẾT HÀNG!`); return; }
            const price = calcShopPrice(itemDef.buyPrice, ord, entry.extraDisc || 0.20, false);
            if (activeRun.runCaps < price) {
                st.dialogue = `Wolfgang nhún vai: "Cần ${price} Caps cho ${itemDef.name} ưu đãi đấy Chỉ huy!"`;
                notify(`Cần ${price} Caps!`);
                renderOverlayAll();
                return;
            }
            adjustRunCaps(-price);
            entry.stock -= 1;
            activeRun.bag[param] = (activeRun.bag[param] || 0) + 1;
            st.dialogue = `Wolfgang tung lọ ${itemDef.name} qua quầy: "Hàng chuẩn giá ưu đãi cho người hòa giải!"`;
            playUi("click");
            addRunLog(`🧪 Mua 1 ${itemDef.name} từ Kệ Phụ Wolfgang (-${price} Caps · còn ${entry.stock}).`);
        } else if (action === "sell_item") {
            const itemDef = data && data.fieldItems && data.fieldItems[param];
            if (!itemDef || !(activeRun.bag[param] > 0)) return;
            const sellVal = Number(itemDef.sellPrice || Math.max(5, Math.floor((itemDef.buyPrice || 20) / 2)));
            activeRun.bag[param] -= 1;
            adjustRunCaps(sellVal);
            st.dialogue = `Tôi thu mua lại ${itemDef.name} với giá +${sellVal} Caps nhé!`;
            playUi("click");
            addRunLog(`💰 Đã bán 1 ${itemDef.name} thu +${sellVal} Caps.`);
            checkCampaignCompletion();
        } else if (action === "buy_perk") {
            const idx = Number(param);
            const slot = st && st.perks && st.perks[idx];
            if (!slot || slot.bought) return;
            const acq = canAcquirePerkInRun(slot.slug);
            if (!acq.ok) {
                notify(acq.isFull ? `🔒 Đầy khe Perk (${getPerkSlotUsage().used}/${getPerkSlotUsage().max})! Tìm Lab Persica hoặc chỉ mua lá ▲ Nâng Rank.` : acq.reason);
                return;
            }
            const price = calcShopPrice(slot.basePrice, ord, 0, isRoam);
            if (activeRun.runCaps < price) {
                st.dialogue = pickVendorLine(def, "rejectLines", `Cần ${price} Caps!`);
                notify(`Cần ${price} Caps!`);
                renderOverlayAll();
                return;
            }
            adjustRunCaps(-price);
            slot.bought = true;
            const res = grantOrUpgradePerk(slot.slug, 1);
            const pk = data && data.perks && data.perks[slot.slug];
            st.dialogue = pickVendorLine(def, "buyLines", `Đã nạp Perk ${pk ? pk.name : slot.slug}!`);
            playUi("grid_optimal");
            addRunLog(`★ Mua Perk ${pk ? pk.name : slot.slug} (${res.isUpgrade ? `▲ Rank ${res.newRank}` : `Rank 1 · Khe ${getPerkSlotUsage().used}/${getPerkSlotUsage().max}`} · -${price} Caps)!`);
        } else if (action === "buy_perk_stash") {
            const idx = Number(param);
            const slot = st && st.perks && st.perks[idx];
            if (!slot || slot.bought) return;
            const price = calcShopPrice(slot.basePrice, ord, 0, isRoam);
            if (activeRun.runCaps < price) {
                st.dialogue = pickVendorLine(def, "rejectLines", `Cần ${price} Caps!`);
                notify(`Cần ${price} Caps!`);
                renderOverlayAll();
                return;
            }
            adjustRunCaps(-price);
            slot.bought = true;
            const stRes = stashNewPerkInRun(slot.slug, 1);
            const pk = data && data.perks && data.perks[slot.slug];
            st.dialogue = pickVendorLine(def, "buyLines", `Đã gói gọn ${pk ? pk.name : slot.slug} vào Kho Thẻ Dự Bị của Chỉ huy!`);
            playUi("grid_optimal");
            addRunLog(`🃏 Mua cất Kho Dự Bị: ${pk ? pk.name : slot.slug} (Rank ${stRes.rank} · -${price} Caps)!`);
        } else if (action === "reroll_perks") {
            const price = calcShopPrice(20, ord, 0, isRoam);
            if (activeRun.runCaps < price) {
                st.dialogue = pickVendorLine(def, "rejectLines", `Cần ${price} Caps để đổi Kệ Perk!`);
                notify(`Cần ${price} Caps để đổi Kệ Perk!`);
                renderOverlayAll();
                return;
            }
            adjustRunCaps(-price);
            st.rerolls += 1;
            const slotCnt = Number((st.def && st.def.perkSlots) || 3);
            st.perks = drawShopPerks(slotCnt, (st.def && st.def.preferredCol) || "").map((pk) => ({
                slug: pk.slug,
                basePrice: getPerkRank(pk.slug) > 0 ? 85 : 70,
                bought: false,
            }));
            st.dialogue = "Vừa bày lô thẻ Perk Vault Girl mới toanh lên kệ! (Tồn kho vật phẩm vẫn giữ nguyên nhé)";
            playUi("filter");
            addRunLog(`🎲 Đổi Kệ Perk Vault Girl mới (-${price} Caps).`);
        } else if (action === "redeem_chahge") {
            if (!activeRun.flags.has_chahge_cahd || st.chahgeRedeemed) return;
            st.chahgeRedeemed = true;
            delete activeRun.flags.has_chahge_cahd;
            upgradeRandomOwnedPerk();
            upgradeRandomOwnedPerk();
            activeRun.bag.quantum = (activeRun.bag.quantum || 0) + 1;
            st.dialogue = "Chà! 'Thẻ Chahge Cahd' thật luôn kìa! Nâng +1 Rank cho 2 Perk & tặng kèm 1 Quantum!";
            playUi("grid_optimal");
            addRunLog("💳 Đổi Thẻ Chahge Cahd thành công! Nâng +1 Rank cho 2 Perk & tặng 1 Nuka-Cola Quantum!");
        }
        renderOverlayAll();
    }

    // --- V6.1a: 📋 TIN ĐỒN & HỢP ĐỒNG ĐỊA PHƯƠNG (9 KHU DÂN CƯ) + ĐỘT BIẾN 2 SỰ KIỆN ĐẶC BIỆT ---
    function revealNearestFogNodes(fromOrder, maxCount = 2) {
        if (!activeRun) return [];
        const data = getExpData();
        if (!data || !Array.isArray(data.nodes)) return [];
        if (!isPlainObject(activeRun.discoveredNodes)) activeRun.discoveredNodes = {};
        const bossOrd = Number(activeRun.bossNodeId || 0);
        const candidates = data.nodes
            .filter((n) => n && !activeRun.discoveredNodes[n.order] && Number(n.order) !== bossOrd)
            .map((n) => ({ order: Number(n.order), dist: getBfsDistance(Number(fromOrder || activeRun.currentOrder || 1), Number(n.order)) }))
            .sort((a, b) => (a.dist - b.dist) || (a.order - b.order));
        const revealed = [];
        for (let i = 0; i < Math.min(maxCount, candidates.length); i++) {
            const ord = candidates[i].order;
            activeRun.discoveredNodes[ord] = true;
            revealed.push(ord);
        }
        return revealed;
    }

    function openRumorContractScreen(targetNode) {
        if (!activeRun) return false;
        const node = targetNode || getNodeByOrder(activeRun.currentOrder);
        if (!node) return false;
        const spC = computeSquadSpecialMax(activeRun.party || []);
        const chaVal = Number((spC.C && spC.C.val) || 0);
        const chaFree = chaVal >= 7;
        const needPin = Number(activeRun.fusionCore || 0) <= 60;
        const contractCaps = 85 + Math.floor(Math.random() * 31);
        const enemyPool = Number(node.tier || 1) >= 3
            ? ["fo4_super_mutant", "fo4_raider_pa"]
            : (Math.random() < 0.5 ? ["fo4_raider", "fo4_mongrel"] : ["fo4_raider", "fo4_feral_ghoul"]);
        const bossLocked = Boolean(activeRun.bossConfirmed);

        const choiceA = {
            id: "A",
            label: "Hỏi tin trinh sát từ dân địa phương",
            desc: bossLocked
                ? "Ngồi nghe đám gác cổng và dân buôn kể lại vết chân tuần tra — mở Sương Mù Radar cho 2 mốc phụ gần nhất."
                : "Hỏi thăm đám lái buôn và dân gác cổng về lộ trình đám đột kích — nhận ngay +1 Manh Mối Boss.",
            tag: bossLocked
                ? (chaFree ? "CHA ≥ 7 miễn phí ➔ Mở Radar 2 mốc gần nhất" : "-20 Caps (hoặc CHA 7 miễn phí) ➔ Mở Radar 2 mốc gần nhất")
                : (chaFree ? "CHA ≥ 7 miễn phí ➔ +1 Manh Mối Boss" : "-20 Caps (hoặc CHA 7 miễn phí) ➔ +1 Manh Mối Boss"),
            rumor_action: "intel",
            chaFreePass: chaFree,
        };
        if (!chaFree) choiceA.cost = { caps: 20 };

        const choiceB = {
            id: "B",
            label: "Nhận hợp đồng dọn mối họa ven làng",
            desc: `Đám quái và Raider lảng vảng ngoài hàng rào đang quấy phá tuyến tiếp tế của ${node.shortName}. Đánh dẹp 1 trận để nhận thù lao ngay.`,
            tag: `⚔️ Giao tranh ➔ +${contractCaps} Run Caps · +15 Tech Scrap`,
            trigger_combat: {
                enemy_pool: enemyPool,
                caps_mult: 1.0,
                label: `Hợp Đồng Ven Làng · ${node.shortName}`,
                victory_bundle: {
                    caps: contractCaps,
                    scrap: 15,
                    log: `📋 Hoàn tất hợp đồng ven làng ${node.shortName}: nhận nóng +${contractCaps} Run Caps & +15 Tech Scrap!`,
                },
            },
            result_ok: `Trưởng khu định cư gật đầu chốt kèo — đội hình Elmo tiến ra mép hàng rào dọn sạch mối họa cho ${node.shortName}!`,
        };

        const choiceC = {
            id: "C",
            label: needPin ? "Đổi đồ tiếp tế nhanh (Stimpak + Pin Fusion Core)" : "Đổi đồ tiếp tế nhanh (Stimpak + Thuốc X-111)",
            desc: needPin
                ? "Ghép nhanh một gói y tế kèm tế bào sạc nóng từ kho dự phòng khu định cư."
                : "Mua gọn bộ y tế dã chiến kèm ống giải xạ X-111 từ quầy hậu cần dân cư.",
            tag: needPin ? "-30 Caps ➔ 1× Stimpak · +15% Pin Fusion Core" : "-30 Caps ➔ 1× Stimpak · 1× Thuốc X-111",
            cost: { caps: 30 },
            rumor_action: "quick_supply",
            supply_pin_mode: needPin,
        };

        activeRun.cameraPose = "center";
        activeRun.encounter = {
            def: {
                id: `RUMOR_${padOrder2(node.order)}`,
                signal: `📋 TIN ĐỒN & HỢP ĐỒNG · #${padOrder2(node.order)} ${node.shortName.toUpperCase()}`,
                title: `Bảng Tin & Hậu Cần — ${node.shortName}`,
                artImage: pickContextActionArt("rumor", node.order, activeRun.runSeed),
                artKind: "scene",
                artCaption: `Khu định cư ${node.shortName} — Tin trinh sát & hợp đồng địa phương`,
                desc: `Quanh bảng tin gỗ đóng đầy mẩu giấy viết tay ở ${node.shortName}, vài người gác cổng và lái buôn đang trao đổi tin đường sá bên ly nước lọc ấm. Chọn một đầu việc địa phương hoặc đổi nhanh hàng tiếp tế.`,
                choices: [choiceA, choiceB, choiceC],
            },
            resolved: false,
            resultText: "",
            grantedPerk: false,
            grantedPerkMinRank: 1,
            isRoadEncounter: false,
            isLocationEvent: true,
            isRumorContract: true,
            locMeta: { order: node.order, subKey: "rumor", isRumorContract: true },
            awaitingSpecialBook: false,
        };
        activeRun.screen = "ENCOUNTER";
        setExpeditionBgm("explore");
        playUi("click");
        addRunLog(`📋 Xem bảng Tin Đồn & Hợp Đồng tại #${padOrder2(node.order)} ${node.shortName}.`);
        renderOverlayAll();
        return true;
    }

    function getDynamicEvent2Pool() {
        const data = getExpData();
        if (data && Array.isArray(data.dynamicEvent2Pool) && data.dynamicEvent2Pool.length) {
            return data.dynamicEvent2Pool;
        }
        return [];
    }

    function isEligibleForDynamicEvent2(node) {
        if (!activeRun || !node) return false;
        const ord = Number(node.order || 0);
        if (ord === 10 || ord === 13) return false; // 2 Đô Thị Lớn đã có 3 Phân Khu Unique
        if (activeRun.clearedInRun && activeRun.clearedInRun[ord]) return false;
        if (isCampaignBossTargetNode(node) || isBossDecoyNode(node)) return false;
        if (ord === 20 && isThicketStage2Ready()) return false;
        return true;
    }

    function getOrRollDynamicEvent2(node) {
        if (!isEligibleForDynamicEvent2(node)) return null;
        if (!isPlainObject(activeRun.nodeDynamicEvent2)) activeRun.nodeDynamicEvent2 = {};
        if (!Array.isArray(activeRun.usedDynamicEvent2Ids)) activeRun.usedDynamicEvent2Ids = [];
        const ord = Number(node.order);
        if (activeRun.nodeDynamicEvent2[ord]) {
            const cached = activeRun.nodeDynamicEvent2[ord];
            return cached.eventId ? cached : null;
        }
        const pool = getDynamicEvent2Pool().filter((e) => e && !activeRun.usedDynamicEvent2Ids.includes(e.id));
        if (!pool.length || Math.random() >= DYNAMIC_EVENT2_RATE) {
            activeRun.nodeDynamicEvent2[ord] = { rolled: true, eventId: "", replacedSlot: "", done: false };
            return null;
        }
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const replacedSlot = Math.random() < 0.5 ? "center" : "right";
        activeRun.usedDynamicEvent2Ids.push(picked.id);
        const rec = { rolled: true, eventId: picked.id, replacedSlot, done: false };
        activeRun.nodeDynamicEvent2[ord] = rec;
        addRunLog(`⭐ Cảm biến ghi nhận biến cố thứ 2 tại #${padOrder2(ord)} ${node.shortName}: ${picked.title}!`);
        return rec;
    }

    function getDynamicEvent2Def(evtId, node) {
        const pool = getDynamicEvent2Pool();
        const raw = pool.find((e) => e && e.id === evtId);
        if (!raw) return null;
        const def = JSON.parse(JSON.stringify(raw));
        if (def.id === "EVT2_SQUAD_BANTER") {
            const party = Array.isArray(activeRun && activeRun.party) ? activeRun.party : [];
            const alive = party.filter((u) => u && !u.offline && u.hp > 0);
            const picks = (alive.length >= 2 ? alive : party).filter(Boolean).slice(0, 2);
            const nameA = picks[0] ? getUnitDisplayName(picks[0]) : "Đội trưởng Elmo";
            const nameB = picks[1] ? getUnitDisplayName(picks[1]) : "Chỉ huy";
            const locName = node ? node.shortName : "Commonwealth";
            const banterLines = [
                `Giữa khoảng lặng hiếm hoi ở ${locName}, ${nameA} gõ nhẹ hộp tiếp đạn vào đế giày cho rơi lớp bụi phóng xạ rồi liếc sang ${nameB}: "Đạn dược vùng này ẩm và dính cát quá. Nếu có năm phút, tôi chỉnh lại thước ngắm luôn cho gọn." ${nameB} khẽ gật đầu, đặt bình nước xuống thùng gỗ bên cạnh: "Ừ, tiện kiểm tra lại cảm biến với thay băng đi — chặng tới chắc chắn không yên ả đâu."`,
                `Tựa lưng vào bức tường gạch nguội ở ${locName}, ${nameA} tháo băng đạn kiểm tra lò xo rồi nói nhỏ với ${nameB}: "Cảm giác đất hoang ở đây còn khô hơn cả khu vành đai cũ của Elmo. Xong đợt này chắc phải nhắc Mayling pha thêm cà phê đặc." ${nameB} bật cười khẽ, vỗ lên báng súng: "Giữ sức mà về tới tàu đã — chọn nhanh xem đội mình ưu tiên bảo dưỡng súng, hiệu chỉnh cảm biến hay chia khẩu phần trước?"`,
            ];
            def.desc = banterLines[(Number(node ? node.order : 1) + party.length) % banterLines.length];
            def.artImage = pickContextActionArt("rest", node ? node.order : 1, activeRun && activeRun.runSeed);
            def.artCaption = `${nameA} & ${nameB} dừng chân giữa hành trình ${locName}`;
        }
        return def;
    }

    function openDynamicEvent2(targetNode, evtId) {
        if (!activeRun) return false;
        const node = targetNode || getNodeByOrder(activeRun.currentOrder);
        if (!node) return false;
        const def = getDynamicEvent2Def(evtId, node);
        if (!def) return false;
        activeRun.cameraPose = "center";
        activeRun.encounter = {
            def,
            resolved: false,
            resultText: "",
            grantedPerk: false,
            grantedPerkMinRank: 1,
            isRoadEncounter: false,
            isLocationEvent: true,
            isDynamicEvent2: true,
            locMeta: { order: node.order, subKey: def.id, isDynamicEvent2: true },
            awaitingSpecialBook: false,
        };
        activeRun.screen = "ENCOUNTER";
        setExpeditionBgm("explore");
        playUi("click");
        addRunLog(`⭐ Kích hoạt Biến Cố Thứ 2 tại #${padOrder2(node.order)}: ${def.title}`);
        renderOverlayAll();
        return true;
    }

    // --- ⚙️ LỤC PHẾ LIỆU (SALVAGE + NHÁNH LIỀU "LỤC SÂU HƠN") ---
    function openSalvageScreen() {
        const node = getNodeByOrder(activeRun.currentOrder);
        if (!activeRun || !node) return;
        if (isInhabitedNode(node)) {
            openRumorContractScreen(node);
            return;
        }
        const radMult = activeRun.radstorm ? 2.0 : 1.0;
        const baseCaps = Math.round((30 + node.tier * 16) * radMult);
        const baseScrap = Math.round((10 + node.tier * 6) * (getSynergyTier("I") >= 2 ? 1.2 : 1) * radMult);
        adjustRunCaps(baseCaps);
        activeRun.runTechScrap += baseScrap;
        activeRun.salvageState = {
            baseCaps,
            baseScrap,
            pushed: false,
            resultText: `Đội thu gọn +${baseCaps} Run Caps & +${baseScrap} Tech Scrap từ lớp ngoài kho phế liệu. Phía trong vẫn còn khoang tối chưa mở — bạn muốn chốt gọn hay đánh liều lục sâu hơn?`,
        };
        activeRun.screen = "SALVAGE";
        playUi("click");
        addRunLog(`⚙️ Lục kho phế liệu ${node.shortName}: +${baseCaps} Caps & +${baseScrap} Tech Scrap.`);
        renderOverlayAll();
    }

    function resolveSalvageAction(kind) {
        if (!activeRun || !activeRun.salvageState) return;
        const node = getNodeByOrder(activeRun.currentOrder);
        if (kind === "leave") {
            markCurrentNodeCleared();
            activeRun.salvageState = null;
            activeRun.screen = "MAP";
            playUi("tab");
            renderOverlayAll();
            return;
        }
        if (kind === "deep" && !activeRun.salvageState.pushed) {
            activeRun.salvageState.pushed = true;
            const sp = computeSquadSpecialMax(activeRun.party || []);
            const lck = (sp.L && sp.L.val) || 6;
            const winRate = Math.min(82, 46 + lck * 4 + (hasRunPerk("scrounger") ? 15 : 0));
            if (Math.random() * 100 < winRate) {
                const radMult = activeRun.radstorm ? 2.0 : 1.0;
                const bonusCaps = Math.round((45 + node.tier * 20) * radMult);
                const itemsPool = ["psycho", "jet", "med_x", "quantum", "plasma_grenade", "neural_defib"];
                const pickedIt = itemsPool[Math.floor(Math.random() * itemsPool.length)];
                const data = getExpData();
                const itDef = data && data.fieldItems && data.fieldItems[pickedIt];
                adjustRunCaps(bonusCaps);
                activeRun.bag[pickedIt] = (activeRun.bag[pickedIt] || 0) + 1;
                activeRun.salvageState.resultText = `★ TRÚNG ĐẬM (${winRate}%)! Lục sâu khoang kín thu thêm +${bonusCaps} Caps và 1 ${itDef ? `${itDef.icon} ${itDef.name}` : pickedIt}!`;
                playUi("grid_optimal");
                addRunLog(`★ Lục sâu thành công: +${bonusCaps} Caps + 1 ${itDef ? itDef.name : pickedIt}!`);
                markCurrentNodeCleared();
                renderOverlayAll();
            } else {
                activeRun.salvageState = null;
                playUi("modal_close");
                addRunLog("⚠️ Chạm phải bẫy cảm biến trong khoang kín — bị ổ địch phục kích!");
                startBattleForNode(node, { label: `Phục Kích Kho Phế Liệu ${node.shortName}`, capsMult: 1.35 });
            }
        }
    }

    // --- ⛺ TRẠI NGHỈ DÃ CHIẾN (REST: AN TOÀN 100% TẠI SETTLEMENT & SHOP; VÀNH ĐAI 3-4: -6% PIN AN TOÀN HOẶC MIỄN PHÍ 25% PHỤC KÍCH ĐÊM) ---
    function openRestCampScreen() {
        if (!activeRun) return;
        const node = getNodeByOrder(activeRun.currentOrder);
        const isSafeRest = Boolean(node && (node.isBase || node.isSettlement || node.isShop || Number(node.tier || 1) <= 2));
        activeRun.restCampState = { resolved: false, resultText: "", isSafeRest, securedByPin: isSafeRest };
        activeRun.screen = "REST";
        setExpeditionBgm("explore");
        playUi("click");
        addRunLog(isSafeRest
            ? "⛺ Dựng trại nghỉ dã chiến an toàn 100% — chọn 1 thao tác phục hồi!"
            : "⛺ Khu Vành Đai 3–4 nguy hiểm: chi -6% Pin bật rào điện an toàn hoặc nghỉ trần (25% bị đánh úp đêm).");
        renderOverlayAll();
    }

    function resolveRestCampAction(kind) {
        if (!activeRun || !activeRun.restCampState || activeRun.restCampState.resolved) return;
        const node = getNodeByOrder(activeRun.currentOrder);
        if (kind === "secure_pin") {
            if (activeRun.restCampState.securedByPin) return;
            if ((activeRun.fusionCore || 0) < 6) {
                notify("Không đủ 6% Pin Fusion Core để bật rào điện phòng vệ!");
                return;
            }
            adjustFusionCore(-6);
            activeRun.restCampState.securedByPin = true;
            playUi("grid_optimal");
            addRunLog("⚡ Tiêu -6% Pin dựng rào điện quanh trại — nghỉ ngơi an toàn 100%!");
            renderOverlayAll();
            return;
        }
        if (!activeRun.restCampState.securedByPin && Math.random() < 0.25) {
            activeRun.restCampState = null;
            playUi("modal_close");
            addRunLog(`⚠️ Đánh úp đêm tại ${node ? node.shortName : "Vành Đai cao"} — đội hình lập tức vào vị trí chiến đấu!`);
            startBattleForNode(node, { label: `Đánh Úp Đêm · ${node ? node.shortName : ""}`, capsMult: 1.25 });
            return;
        }
        if (kind === "heal") {
            const medMult = hasRunPerk("medic") ? 1.25 : 1.0;
            const pct = Math.round(35 * medMult);
            activeRun.party.forEach((u) => {
                if (u && !u.offline && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * (pct / 100)));
            });
            activeRun.restCampState.resultText = `Toàn đội nghỉ ngơi hồi +${pct}% HP và nạp nhẹ +15% Nộ!`;
            activeRun.party.forEach((u) => { if (u && !u.offline && u.hp > 0) u.rage = Math.min(100, (u.rage || 0) + 15); });
            playUi("grid_optimal");
        } else if (kind === "glitch_reboot") {
            const offU = (activeRun.party || []).find((u) => u && (u.offline || u.hp <= 0));
            if (!offU) { notify("Hiện không có T-Doll nào bị NEURAL OFFLINE!"); return; }
            offU.offline = false;
            offU.hp = Math.round(offU.maxHp * 0.5);
            const gl = assignRandomGlitch(offU);
            activeRun.restCampState.resultText = `⚡ Ép Khởi Động Chắp Vá miễn phí thành công cho ${getUnitDisplayName(offU)} (50% HP + ${gl ? gl.name : "Glitch"})!`;
            playUi("click");
        } else if (kind === "maintain") {
            const parts = [];
            if (activeRun.companion) {
                const healC = Math.round(activeRun.companion.maxHp * 0.5);
                activeRun.companion.hp = Math.min(activeRun.companion.maxHp, activeRun.companion.hp + healC);
                activeRun.companion.shield = activeRun.companion.maxShield;
                parts.push(`sửa +50% HP cho ${activeRun.companion.label}`);
            }
            adjustFusionCore(15);
            parts.push(`nạp +15% Pin Fusion Core (➔ ${activeRun.fusionCore}%)`);
            activeRun.restCampState.resultText = `🔧 Bảo trì kỹ thuật hoàn tất: ${parts.join(" & ")}!`;
            playUi("grid_optimal");
        } else {
            return;
        }
        activeRun.restCampState.resolved = true;
        markCurrentNodeCleared();
        addRunLog(`⛺ ${activeRun.restCampState.resultText}`);
        renderOverlayAll();
    }

    // =========================================================================
    // 6. ENGINE CHIẾN ĐẤU THEO LƯỢT TUẦN TỰ 2A-SMART + V.A.T.S. + VOICE RIÊNG
    // =========================================================================
    function spawnEnemiesForNode(node, data, battleOpts = {}) {
        const isSettlementRaid = Boolean(!battleOpts.enemyPool && node && node.isSettlement);
        const settlementPool = node && node.tier >= 3 ? ["fo4_super_mutant", "fo4_raider_pa"] : ["fo4_raider", "fo4_raider_pa"];
        const pool = (Array.isArray(battleOpts.enemyPool) && battleOpts.enemyPool.length)
            ? battleOpts.enemyPool
            : (isSettlementRaid ? settlementPool : ((node.enemyPool && node.enemyPool.length) ? node.enemyPool : ["fo4_raider", "fo4_molerat"]));
        const count = battleOpts.enemyPool ? battleOpts.enemyPool.length : (node.tier >= 3 ? 3 : 2);
        const clearedCnt = (activeRun.clearedNonBaseOrderList || []).length;
        const radAtkMult = activeRun.radstorm ? 1.25 : 1.0;
        const waveScale = Number(battleOpts.tierScale || 1.0);
        const baseScale = (1 + (node.tier || 1) * 0.42 + clearedCnt * 0.06) * waveScale;
        const squadAtk = Math.max(450, activeRun.party.reduce((s, u) => s + (u.atk || 200), 0));
        const weaknesses = ["Burn", "Corrosion", "Freeze", "Physical"];
        const list = [];

        for (let i = 0; i < count; i++) {
            const isBossSlot = Boolean(!battleOpts.enemyPool && node.hasBoss && i === 1 && node.bossSprite);
            const eid = isBossSlot ? node.bossSprite : pool[i % pool.length];
            const eDef = (data.enemies && data.enemies[eid]) || { id: eid, label: "Địch Commonwealth", sprite: "assets/patrol/sprites/fo4_raider.webp" };
            const isNamedBoss = isBossSlot || /ahab|mirelurk_queen|behemoth|sentry_siege/i.test(eid);
            const isElite = Boolean(!isNamedBoss && battleOpts.elite && i === 0);
            const variant = getVariantForNode(node, i);
            const varHp = variant ? Number(variant.hp_mult || 1) : 1;
            const varAtk = variant ? Number(variant.atk_mult || 1) : 1;
            // V5.3c Fix #1 + V5.4d Fix #4:
            // - Địch Tinh Anh (isElite === true): ×1.35 Max HP · ×1.20 Giáp · ×1.15 ATK
            // - Địch Giáp Nặng (power_armor / raider_pa / sentry / behemoth / assaultron / tankbot): ×1.18 HP · ×1.32 ARM (tách biệt hẳn Raider Giáp Power Armor với Raider Đất Hoang!)
            const isHeavyArmor = /power_armor|raider_pa|sentry|behemoth|assaultron|tankbot/i.test(String(eid || ""))
                || /power\s*armor|sentry|behemoth|assaultron/i.test(String((eDef && eDef.label) || ""));
            const heavyHpMult = isHeavyArmor ? 1.18 : 1.0;
            const heavyArmMult = isHeavyArmor ? 1.32 : 1.0;
            const eliteHpMult = isElite ? 1.35 : 1.0;
            const eliteArmMult = isElite ? 1.20 : 1.0;
            const eliteAtkMult = isElite ? 1.15 : 1.0;
            const bossHpMult = isNamedBoss ? 1.5 : 1.0;
            const bossAtkMult = isNamedBoss ? 1.28 : 1.0;
            const baseHp = (squadAtk * 1.12 + 600) * baseScale * varHp * bossHpMult / (Math.max(1.5, count) * 0.62);
            const maxHp = Math.round(baseHp * eliteHpMult * heavyHpMult);
            const maxArmor = Math.round(baseHp * (0.26 + node.tier * 0.05) * eliteArmMult * heavyArmMult);
            const atk = Math.round((130 + node.tier * 66) * varAtk * bossAtkMult * eliteAtkMult * radAtkMult);
            const prefix = isElite
                ? "Tinh Anh "
                : ((variant && !isNamedBoss) ? `${variant.label.split(" ")[0]} ` : "");
            list.push({
                uid: `e_${i}_${Date.now()}`,
                id: eid,
                name: isBossSlot ? (node.bossName || eDef.label) : `${prefix}${eDef.label}`,
                sprite: eDef.sprite,
                cssFilter: variant && variant.css_filter ? variant.css_filter : "",
                isBoss: isNamedBoss,
                isElite,
                isHeavyArmor,
                hp: maxHp,
                maxHp,
                armor: maxArmor,
                maxArmor,
                atk,
                weakness: weaknesses[(node.order + i) % weaknesses.length],
                statuses: { burn: 0, toxic: 0, stun: 0, shred: 0, confused: 0, bleed: 0, vuln: 0 },
            });
        }
        return list;
    }

    function startBattleForNode(node, battleOpts = {}) {
        if (!activeRun || !node) return;
        clearBattleAnimTimers({ resetDom: false });
        const data = getExpData();
        let enemies = spawnEnemiesForNode(node, data, battleOpts);
        if (battleOpts.enemyCountCap && enemies.length > Number(battleOpts.enemyCountCap)) {
            enemies = enemies.slice(0, Number(battleOpts.enemyCountCap));
        }
        if (typeof battleOpts.enemyHpMult === "number") {
            enemies.forEach((e) => { e.hp = Math.max(1, Math.round(e.hp * battleOpts.enemyHpMult)); });
        }
        if (typeof battleOpts.enemyArmorMult === "number") {
            enemies.forEach((e) => { e.armor = Math.max(0, Math.round(e.armor * battleOpts.enemyArmorMult)); });
        }
        if (typeof battleOpts.enemyAtkMult === "number") {
            enemies.forEach((e) => { e.atk = Math.max(30, Math.round(e.atk * battleOpts.enemyAtkMult)); });
        }
        // V6.0b: Buff Khắc Chế Boss theo số Manh Mối (-12% Giáp Boss mỗi manh mối, tối đa -36%)
        const bossArmorShredPct = getBossArmorShredPct();
        if (bossArmorShredPct > 0 && (battleOpts.isCampaignBossDuel || enemies.some((e) => e.isBoss))) {
            enemies.forEach((e) => {
                if (battleOpts.isCampaignBossDuel || e.isBoss) {
                    const mult = Math.max(0.64, 1 - bossArmorShredPct / 100);
                    e.maxArmor = Math.max(0, Math.round(e.maxArmor * mult));
                    e.armor = Math.min(e.maxArmor, Math.max(0, Math.round(e.armor * mult)));
                }
            });
        }
        (activeRun.party || []).forEach((u) => { if (u) u.isDorothyAwakened = false; });

        // V5.4b: Challenge Perks đầu trận — Power Armor Training (+20% Khiên) & Meat of Champions (+12% Nộ)
        if (hasRunPerk("power_armor_training")) {
            (activeRun.party || []).forEach((u) => {
                if (u && !u.offline && u.hp > 0) {
                    const addSh = Math.round(u.maxHp * 0.20);
                    u.shield = Math.min(Math.max(u.maxShield * 2, u.maxHp), u.shield + addSh);
                }
            });
        }
        if (hasRunPerk("meat_of_champions")) {
            (activeRun.party || []).forEach((u) => {
                if (u && !u.offline && u.hp > 0) {
                    u.rage = Math.min(100, (u.rage || 0) + 12);
                }
            });
        }

        const activeSummons = [];
        const papasha = activeRun.party.find((u) => u.dollId === "gfl2_papasha" && !u.offline && u.hp > 0);
        if (papasha) {
            activeSummons.push(buildPhysicalSummonDef(papasha, data));
        }

        // Xử lý Guest Assists (pre_strike / temp_slot6 / buff_next) & cờ Pháo Yểm Trợ / Ân Nhân Caravan / 3 Thế Truy Sát
        const battleBuffs = {
            regenPct: 0, vatsHeadBonus: 0, explosivePct: 0, atkPct: 0, burnRounds: false,
            dmgReducePct: 0, rageGainPct: 0, guaranteedCrit: false,
        };
        const preLogs = [];
        let pursuerBanner = null;

        // V5.3c: 3 Thế Địa Hình Khi Chạm Mặt Tốp Truy Sát
        if (battleOpts.isPursuerBattle) {
            const terrain = battleOpts.pursuerTerrain || "clear";
            if (terrain === "pincer") {
                enemies.forEach((e) => {
                    e.atk = Math.round(e.atk * 1.12);
                    e.maxArmor = Math.round(e.maxArmor * 1.15);
                    e.armor = e.maxArmor;
                });
                pursuerBanner = {
                    cls: "is-pincer",
                    title: "☠️ BỊ KẸP GỌNG KÌM (MỐC CHƯA CLEAR)",
                    desc: "Quân truy sát hợp lực địch bản địa (+12% ATK · +15% Giáp). Thắng dọn sạch mốc + ×1.6 Caps & 1 Perk!",
                };
                preLogs.push("☠️ Kẹp Gọng Kìm! Địch đông hơn & tăng cường — thắng dọn sạch mốc + ×1.6 Caps!");
            } else if (terrain === "clear") {
                activeRun.party.forEach((u) => {
                    if (u && !u.offline && u.hp > 0) u.rage = Math.min(100, (u.rage || 0) + 25);
                });
                battleBuffs.vatsHeadBonus += 15;
                pursuerBanner = {
                    cls: "is-clear",
                    title: "🧭 NẮM RÕ ĐỊA HÌNH (MỐC ĐÃ CLEAR)",
                    desc: "Quân truy sát đánh lẻ — Đội ta mở màn +25% Nộ & +15% chính xác V.A.T.S.!",
                };
                preLogs.push("🧭 Nắm Rõ Địa Hình: Toàn đội +25% Nộ & +15% chính xác V.A.T.S.!");
            } else if (terrain === "ally" && battleOpts.pursuerAlly) {
                const ally = battleOpts.pursuerAlly;
                if (ally.type === "shop") {
                    enemies.forEach((e) => {
                        e.hp = Math.max(1, Math.round(e.hp * 0.75));
                        e.armor = Math.round(e.armor * 0.50);
                        e.statuses.shred = Math.max(e.statuses.shred, 2);
                    });
                    pursuerBanner = {
                        cls: "is-ally",
                        title: `🛡️ CHI VIỆN SÂN NHÀ · ${String(ally.label || "TRẠM SHOP").toUpperCase()}`,
                        desc: "Bảo vệ/Turret quán bắn phủ đầu bào 25% HP & Phá Giáp quân truy sát! Thắng tặng thêm 1 Stimpak!",
                    };
                    preLogs.push(`🛡️ Chi Viện ${ally.label}: -25% HP & Phá Giáp địch!`);
                } else if (ally.type === "settlement") {
                    enemies.forEach((e) => {
                        e.hp = Math.max(1, Math.round(e.hp * 0.80));
                    });
                    activeRun.party.forEach((u) => {
                        if (u && !u.offline && u.hp > 0) {
                            const addSh = Math.round(u.maxHp * 0.25);
                            u.shield = Math.min(Math.max(u.maxShield * 2, u.maxHp), u.shield + addSh);
                        }
                    });
                    pursuerBanner = {
                        cls: "is-ally",
                        title: `🛡️ CHI VIỆN SÂN NHÀ · ${String(ally.label || "MINUTEMEN").toUpperCase()}`,
                        desc: "Pháo cối Minutemen bào 20% HP quân truy sát + tạo Khiên dày (+25% Max HP) cho toàn đội!",
                    };
                    preLogs.push(`🛡️ Chi Viện ${ally.label}: pháo cối -20% HP địch & +25% Khiên đội!`);
                } else if (ally.type === "tdoll") {
                    const strongest = enemies.slice().sort((a, b) => b.maxHp - a.maxHp)[0];
                    if (strongest) {
                        strongest.hp = Math.max(1, Math.round(strongest.hp * 0.75));
                    }
                    const rosterList = (window.__ELMO_PAYLOAD && window.__ELMO_PAYLOAD.gacha && window.__ELMO_PAYLOAD.gacha.dollRoster) || [];
                    const gDoll = rosterList.find((d) => d.id === ally.dollId || d.name === ally.label);
                    const gStatic = (gDoll && (gDoll.chibi_gfl1_static || gDoll.chibi_gfl2_static || gDoll.chibi_url || gDoll.portrait_url)) || "assets/chibis/doll_doro.webp";
                    const gSprite = (gDoll && (gDoll.chibi_anim_idle || gStatic)) || gStatic;
                    const gSkill = (gDoll && data && data.skillsByDollId && data.skillsByDollId[gDoll.id]) || null;
                    const cleanLabel = cleanGuestDisplayName(ally.label || "T-Doll");
                    const isGuestTdoll = Boolean(gDoll && gDoll.id);
                    if (isGuestTdoll && window.__elmoChibiAnim && typeof window.__elmoChibiAnim.isPrefOn === "function" && window.__elmoChibiAnim.isPrefOn()) {
                        [gDoll.chibi_anim_idle, gDoll.chibi_anim_attack].filter(Boolean).forEach((uUrl) => {
                            try { const im = new Image(); im.decoding = "async"; im.src = uUrl; preloadedSquadImages.push(im); } catch (_) {}
                        });
                    }
                    activeSummons.push({
                        ownerName: cleanLabel,
                        ownerDollId: (gDoll && gDoll.id) || ally.dollId || "guest_ally",
                        isGuestTdoll,
                        element: String((gSkill && gSkill.element) || (gDoll && gDoll.element) || "Physical"),
                        wclass: String((gDoll && gDoll.wclass) || "AR").toUpperCase(),
                        shortTab: cleanLabel.slice(0, 10),
                        unitName: cleanLabel,
                        summonType: "guest_slot6",
                        isHolo: false,
                        taunt: false,
                        counter: false,
                        dmgReduce: 0,
                        roleLabel: "GUEST",
                        roleDesc: "T-Doll sân nhà chạy tới chi viện trọn trận",
                        sprite: gSprite,
                        staticSprite: gStatic,
                        hp: 2400,
                        maxHp: 2400,
                        atk: Math.round(Math.max(380, (activeRun.totalPower || 3000) * 0.12) * 1.25),
                    });
                    pursuerBanner = {
                        cls: "is-ally",
                        title: `🤝 CHI VIỆN SÂN NHÀ · ${String(cleanLabel).toUpperCase()}`,
                        desc: `${cleanLabel} bắn phủ đầu bào 25% HP địch mạnh nhất & nhảy vào hỗ trợ trọn trận!`,
                    };
                    preLogs.push(`🤝 ${cleanLabel} chi viện sân nhà: -25% HP địch mạnh nhất & tham chiến!`);
                }
            }
        }

        if (activeRun.flags && activeRun.flags.saved_scav && node.tier >= 3) {
            delete activeRun.flags.saved_scav;
            const strongestScavT = enemies.slice().sort((a, b) => b.maxHp - a.maxHp)[0];
            if (strongestScavT) {
                strongestScavT.hp = Math.max(1, Math.round(strongestScavT.hp * 0.70));
                preLogs.push(`🤝 Đoàn Scavenger bắn chi viện bào 30% HP ${strongestScavT.name}!`);
            }
        }
        if (bossArmorShredPct > 0 && (battleOpts.isCampaignBossDuel || enemies.some((e) => e.isBoss))) {
            preLogs.push(`🔍 Khắc Chế Tình Báo (${activeRun.bossClues} manh mối): Giáp Boss giảm -${bossArmorShredPct}%!`);
        }
        if (activeRun.flags && activeRun.flags.caravan_hero && enemies.some((e) => e.isBoss)) {
            enemies.forEach((e) => {
                if (e.isBoss) e.hp = Math.max(1, Math.round(e.hp * 0.70));
            });
            preLogs.push("🚐 Pháo đoàn Lucas Miller chi viện bào 30% HP Boss!");
        }
        if (activeRun.flags && activeRun.flags.artillery_support > 0) {
            activeRun.flags.artillery_support -= 1;
            enemies.forEach((e) => {
                e.hp = Math.max(1, Math.round(e.hp * 0.78));
                e.armor = Math.round(e.armor * 0.5);
                e.statuses.shred = 2;
            });
            preLogs.push("💥 Pháo cối 105mm oanh tạc mở màn (-22% HP & Phá Giáp)!");
        }
        // V6.0c: Caravan Ambush — lính bảo vệ đoàn bắn phủ đầu bào 20% HP địch đầu trận!
        if (battleOpts.isCaravanAmbush && battleOpts.caravanEscort) {
            enemies.forEach((e) => {
                e.hp = Math.max(1, Math.round(e.hp * 0.80));
            });
            pursuerBanner = {
                cls: "is-ally",
                title: `🚚 CARAVAN AMBUSH · ${String(battleOpts.caravanEscort.carrierName || "ĐOÀN CARAVAN").toUpperCase()}`,
                desc: "Lính bảo vệ đoàn Caravan lập tức bắn phủ đầu bào 20% HP toàn bộ địch! Thắng dịch chuyển thẳng tới đích (0% Pin)!",
            };
            preLogs.push(`🚚 Bảo vệ ${battleOpts.caravanEscort.carrierName} bắn phủ đầu bào 20% HP toàn bộ quân phục kích!`);
        }
        // V6.0c: #05 Robotics Disposal — Prototype Sentry Bot MKIV bào 30% HP & Phá Giáp ở Ổ Truy Sát / Boss Vùng Đỏ!
        if (activeRun.flags && activeRun.flags.proto_sentry_deployed
            && (battleOpts.isCampaignBossDuel || enemies.some((e) => e.isBoss) || /Ổ Truy Sát/i.test(battleOpts.label || ""))) {
            delete activeRun.flags.proto_sentry_deployed;
            enemies.forEach((e) => {
                e.hp = Math.max(1, Math.round(e.hp * 0.70));
                e.armor = 0;
                e.statuses.shred = 2;
            });
            preLogs.push("🤖 Prototype Sentry Bot MKIV từ #05 Robotics lao tới càn quét — bào 30% HP & Phá sạch Giáp địch!");
        }
        // V6.0c: Buff địa danh đầu trận (#03 Red Rocket, #19 T-51b, #18 Total Hack Robots, Timed Buffs)
        const rb = activeRun.runBuffs || {};
        if (rb.t51_shield_buff) {
            activeRun.party.forEach((u) => {
                if (u && !u.offline && u.hp > 0) u.shield = Math.min(Math.max(u.maxShield * 2, u.maxHp), u.shield + Math.round(u.maxHp * 0.30));
            });
            preLogs.push("🛡️ Cụm giáp T-51b (#19): +30% Khiên mở màn toàn đội!");
        }
        if (Number(activeRun.nextBattleShieldPct || 0) > 0) {
            const shP = Number(activeRun.nextBattleShieldPct);
            activeRun.nextBattleShieldPct = 0;
            activeRun.party.forEach((u) => {
                if (u && !u.offline && u.hp > 0) u.shield = Math.min(Math.max(u.maxShield * 2, u.maxHp), u.shield + Math.round(u.maxHp * (shP / 100)));
            });
            preLogs.push(`🛡️ Lớp giáp gia cố đầu trận: +${shP}% Khiên cho toàn đội!`);
        }
        if (rb.total_hack_robots) {
            const roboEnemy = enemies.find((e) => classifyEnemyType(e.id) === "robot");
            if (roboEnemy) {
                roboEnemy.hp = Math.max(1, Math.round(roboEnemy.hp * 0.80));
                roboEnemy.statuses.confused = 1;
                preLogs.push(`💻 Total Hack (#18 Wattz) đảo mạch ${roboEnemy.name} (-20% HP & Hỗn Loạn)!`);
            }
        }
        const activeTimed = [];
        (activeRun.timedBuffs || []).forEach((tbItem) => {
            if (!tbItem || Number(tbItem.battles || 0) <= 0) return;
            if (tbItem.atkPct) battleBuffs.atkPct += Number(tbItem.atkPct);
            if (tbItem.dodgePct) battleBuffs.dodgePct = (battleBuffs.dodgePct || 0) + Number(tbItem.dodgePct);
            if (tbItem.critPct) battleBuffs.critPct = (battleBuffs.critPct || 0) + Number(tbItem.critPct);
            if (tbItem.armorPenPct) battleBuffs.armorPenPct = (battleBuffs.armorPenPct || 0) + Number(tbItem.armorPenPct);
            if (tbItem.frontDmgPct) battleBuffs.frontDmgPct = (battleBuffs.frontDmgPct || 0) + Number(tbItem.frontDmgPct);
            if (tbItem.shieldPct) {
                activeRun.party.forEach((u) => {
                    if (u && !u.offline && u.hp > 0) u.shield = Math.min(Math.max(u.maxShield * 2, u.maxHp), u.shield + Math.round(u.maxHp * (Number(tbItem.shieldPct) / 100)));
                });
            }
            if (tbItem.battles > 1) activeTimed.push(Object.assign({}, tbItem, { battles: tbItem.battles - 1 }));
        });
        activeRun.timedBuffs = activeTimed;

        const nextAssists = [];
        (activeRun.guestAssists || []).forEach((ga) => {
            if (ga.mode === "pre_strike") {
                if (ga.target === "strongest") {
                    const strongest = enemies.slice().sort((a, b) => b.maxHp - a.maxHp)[0];
                    if (strongest && ga.hp_cut_pct) {
                        strongest.hp = Math.max(1, Math.round(strongest.hp * (1 - ga.hp_cut_pct / 100)));
                    }
                } else {
                    enemies.forEach((e) => {
                        if (ga.hp_cut_pct) e.hp = Math.max(1, Math.round(e.hp * (1 - ga.hp_cut_pct / 100)));
                        if (ga.armor_cut_pct) e.armor = Math.round(e.armor * (1 - ga.armor_cut_pct / 100));
                        if (ga.apply_toxic) e.statuses.toxic = Math.max(e.statuses.toxic, ga.apply_toxic);
                        if (ga.apply_stun) e.statuses.stun = Math.max(e.statuses.stun, ga.apply_stun);
                    });
                }
                preLogs.push(`🎯 Chi viện ${ga.name}: ${ga.desc}!`);
            } else if (ga.mode === "temp_slot6") {
                const rosterList = (window.__ELMO_PAYLOAD && window.__ELMO_PAYLOAD.gacha && window.__ELMO_PAYLOAD.gacha.dollRoster) || [];
                const cleanGaName = cleanGuestDisplayName(ga.name || "Chi Viện");
                const gDoll = rosterList.find((d) => (ga.doll_id && d.id === ga.doll_id) || d.name === cleanGaName);
                const compLookup = (ga.ally_id && data && data.companions && data.companions[ga.ally_id]) || null;
                const isNonDollGuest = Boolean(ga.ally_id && /^(dinergate_|temp_|comp_|auto_)/i.test(String(ga.ally_id)));
                const isGuestTdoll = Boolean(!isNonDollGuest && gDoll && gDoll.id);
                const gStatic = ga.sprite
                    || (compLookup && compLookup.sprite)
                    || (gDoll && (gDoll.chibi_gfl1_static || gDoll.chibi_gfl2_static || gDoll.chibi_url || gDoll.portrait_url))
                    || "assets/patrol/sprites/auto_mr_handy.webp";
                const gSprite = (isGuestTdoll && gDoll && gDoll.chibi_anim_idle) ? gDoll.chibi_anim_idle : gStatic;
                const gSkill = (isGuestTdoll && gDoll && data && data.skillsByDollId && data.skillsByDollId[gDoll.id]) || null;
                if (isGuestTdoll && window.__elmoChibiAnim && typeof window.__elmoChibiAnim.isPrefOn === "function" && window.__elmoChibiAnim.isPrefOn()) {
                    [gDoll.chibi_anim_idle, gDoll.chibi_anim_attack].filter(Boolean).forEach((uUrl) => {
                        try { const im = new Image(); im.decoding = "async"; im.src = uUrl; preloadedSquadImages.push(im); } catch (_) {}
                    });
                }
                activeSummons.push({
                    ownerName: cleanGaName,
                    ownerDollId: (isGuestTdoll && gDoll.id) || ga.doll_id || "guest",
                    isGuestTdoll,
                    allyId: ga.ally_id || "",
                    salvageFlag: ga.salvageFlag || "",
                    element: String((gSkill && gSkill.element) || (gDoll && gDoll.element) || ga.element || "Physical"),
                    wclass: String((gDoll && gDoll.wclass) || "AR").toUpperCase(),
                    shortTab: cleanGaName.slice(0, 10),
                    unitName: cleanGaName,
                    summonType: "guest_slot6",
                    isHolo: false,
                    taunt: false,
                    counter: false,
                    dmgReduce: 0,
                    roleLabel: "GUEST",
                    roleDesc: ga.desc || "T-Doll khách mời hỗ trợ hỏa lực",
                    sprite: gSprite,
                    staticSprite: gStatic,
                    hp: 2200,
                    maxHp: 2200,
                    atk: Math.round(Math.max(360, (activeRun.totalPower || 3000) * 0.11) * (ga.atk_mult || 1.25)),
                });
                preLogs.push(`🤝 ${cleanGaName} vào khu Chi Viện hỗ trợ hỏa lực!`);
            } else if (ga.mode === "buff_next") {
                if (ga.regen_pct) battleBuffs.regenPct += ga.regen_pct;
                if (ga.vats_head_bonus) battleBuffs.vatsHeadBonus += ga.vats_head_bonus;
                if (ga.explosive_pct) battleBuffs.explosivePct += ga.explosive_pct;
                if (ga.atk_pct) battleBuffs.atkPct += ga.atk_pct;
                if (ga.burn_rounds) battleBuffs.burnRounds = true;
                if (ga.shield_pct) {
                    activeRun.party.forEach((u) => {
                        if (u && !u.offline && u.hp > 0) u.shield = Math.min(u.maxShield * 2, u.shield + Math.round(u.maxHp * (ga.shield_pct / 100)));
                    });
                }
                if (ga.dmg_reduce_pct) battleBuffs.dmgReducePct += ga.dmg_reduce_pct;
                if (ga.rage_gain_pct) battleBuffs.rageGainPct += ga.rage_gain_pct;
                if (ga.start_rage) {
                    activeRun.party.forEach((u) => { if (u && !u.offline && u.hp > 0) u.rage = Math.min(100, (u.rage || 0) + ga.start_rage); });
                }
                if (ga.guaranteed_crit) battleBuffs.guaranteedCrit = true;
                preLogs.push(`✨ Buff ${ga.name}: ${ga.desc}!`);
            }
            const rem = (ga.remainingBattles || 1) - 1;
            if (rem > 0) nextAssists.push(Object.assign({}, ga, { remainingBattles: rem }));
        });
        activeRun.guestAssists = nextAssists;

        const battleLabel = battleOpts.label || (node.isSettlement && !battleOpts.enemyPool ? `Đánh Đuổi Tập Kích Làng ${node.shortName}` : `#${String(node.order).padStart(2, "0")} ${node.name}`);
        const isStoryArcBoss = Boolean(
            battleOpts.bossKind === "story_arc"
            || (activeRun.multiWave && (activeRun.multiWave.encId === "E23" || activeRun.multiWave.encId === "E28"))
            || /mechanist|k-09/i.test(battleLabel)
        );
        const isCampaignOrRedBoss = Boolean(
            !battleOpts.isPursuerBattle && (
                battleOpts.bossKind === "campaign"
                || battleOpts.isCampaignBossDuel
                || node.hasBoss
                || node.tier >= 4
                || enemies.some((e) => e.isBoss)
            )
        );
        const ostMode = (isStoryArcBoss || isCampaignOrRedBoss) ? "boss" : "battle";
        const ostBossKind = isStoryArcBoss ? "story_arc" : "campaign";
        const pickedOst = ostMode === "boss"
            ? setExpeditionBgm("boss", { bossKind: ostBossKind })
            : setExpeditionBgm("battle", { rollNew: true });

        activeRun.battle = {
            uid: `bt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            nodeOrder: node.order,
            label: battleLabel,
            isElite: Boolean(battleOpts.elite),
            isMultiWave: Boolean(battleOpts.isMultiWave),
            isCampaignBossDuel: Boolean(battleOpts.isCampaignBossDuel),
            isDecoyBossBattle: Boolean(battleOpts.isDecoyBossBattle),
            isRoadBattle: Boolean(battleOpts.isRoadBattle),
            roadEncounterTitle: String(battleOpts.roadEncounterTitle || battleOpts.label || ""),
            isSettlementDefense: Boolean(!battleOpts.enemyPool && node.isSettlement),
            isPursuerBattle: Boolean(battleOpts.isPursuerBattle),
            pursuerTerrain: battleOpts.pursuerTerrain || "",
            pursuerAlly: battleOpts.pursuerAlly || null,
            pursuerName: battleOpts.pursuerName || "",
            pursuerBanner,
            shopCombatBonus: battleOpts.shopCombatBonus || null,
            victoryBundle: battleOpts.victoryBundle || null,
            victoryAlly: battleOpts.victoryAlly || null,
            locMetaAfterWin: battleOpts.locMetaAfterWin || null,
            isCaravanAmbush: Boolean(battleOpts.isCaravanAmbush),
            caravanEscort: battleOpts.caravanEscort || null,
            capsMult: Number(battleOpts.capsMult || (battleOpts.elite ? 1.8 : 1.0)),
            rankUpOnWin: Boolean(battleOpts.rankUpOnWin),
            ostMode,
            ostBossKind,
            ostTrack: pickedOst ? Object.assign({}, pickedOst) : null,
            battleBuffs,
            turn: 1,
            phase: "PLAYER_TURN",
            enemies,
            targetIdx: 0,
            vatsPart: "body",
            usedItemThisTurn: false,
            bagOpen: false,
            activeSummons,
            lewisVolleyBoostTurns: 0,
            lewisVolleyUsedThisTurn: 0,
            autoMode: false,
            speed: 1,
            actingPartyIdx: -1,
            attackingPartyIdx: -1,
            ultiCastingIdx: -1,
            actingSupportKey: "",
            hitPartyIdx: -1,
            actingEnemyIdx: -1,
        };
        activeRun.isResolvingAction = false;
        activeRun.screen = "BATTLE";
        playUi("grid_place");
        addRunLog(`⚔️ ${activeRun.battle.isPursuerBattle ? activeRun.battle.label : `Vào trận: ${activeRun.battle.label}`} [${enemies.length} địch]${activeRun.radstorm ? " [☢️×2]" : ""}!`);
        preLogs.forEach((l) => addRunLog(l));
        renderOverlayAll();
    }

    function getHeadHitChance(unitOpt) {
        if (!activeRun) return 70;
        const sp = computeSquadSpecialMax(activeRun.party);
        const per = (sp.P && sp.P.val) || 6;
        let bonus = (hasRunPerk("sniper") || hasRunPerk("awareness") || hasRunPerk("concentrated_fire")) ? 7 : 0;
        if (hasRunPerk("fast_times")) bonus += 10;
        if (activeRun.companion && activeRun.companion.id === "dinergate_scout" && activeRun.companion.hp > 0) {
            bonus += Math.round(12 * Number(activeRun.companion.lvMult || 1));
        }
        const pSyn = getSynergyTier("P");
        if (pSyn >= 4) bonus += 18;
        else if (pSyn >= 2) bonus += 10;
        if (activeRun.battle && activeRun.battle.battleBuffs && activeRun.battle.battleBuffs.vatsHeadBonus) {
            bonus += activeRun.battle.battleBuffs.vatsHeadBonus;
        }
        if (unitOpt && unitOpt.glitch && unitOpt.glitch.headPenalty) {
            bonus -= unitOpt.glitch.headPenalty;
        }
        return Math.min(95, Math.max(50, 56 + per * 3 + bonus));
    }

    function ensureValidTargetIdx() {
        const b = activeRun && activeRun.battle;
        if (!b) return -1;
        if (b.enemies[b.targetIdx] && b.enemies[b.targetIdx].hp > 0) return b.targetIdx;
        const firstAlive = b.enemies.findIndex((e) => e.hp > 0);
        b.targetIdx = firstAlive >= 0 ? firstAlive : 0;
        return firstAlive;
    }

    function spawnBattleFx(html) {
        const fx = document.getElementById("expBattleFxLayer");
        if (!fx) return;
        const wrap = document.createElement("div");
        wrap.innerHTML = html;
        const el = wrap.firstElementChild;
        if (!el) return;
        fx.appendChild(el);
        setTimeout(() => { try { el.remove(); } catch (_) {} }, 1050);
    }

    function getEnemyCenterPct(idx) {
        const b = activeRun && activeRun.battle;
        const n = b ? b.enemies.length : 1;
        if (n === 1) return 50;
        if (n === 2) return idx === 0 ? 32 : 68;
        if (n === 3) return idx === 0 ? 22 : (idx === 1 ? 50 : 78);
        return Math.round(((idx + 0.5) / Math.max(1, n)) * 100);
    }

    function showDmgPop(enemyIdx, text, cls = "", tag = "") {
        const x = getEnemyCenterPct(enemyIdx) + (Math.random() * 8 - 4);
        const y = 34 + (Math.random() * 14 - 7);
        spawnBattleFx(`<div class="exp-dmg-pop ${cls}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;">${esc(text)}${tag ? `<span class="exp-dmg-tag">${esc(tag)}</span>` : ""}</div>`);
    }

    function showTracer(enemyIdx) {
        const x = getEnemyCenterPct(enemyIdx);
        spawnBattleFx(`<div class="exp-tracer-beam" style="left:${x}%;"></div>`);
    }

    function flashEnemyHit(enemyIdx) {
        const card = document.querySelector(`.exp-enemy-card[data-enemy-idx="${enemyIdx}"]`);
        if (card) {
            card.classList.remove("is-hit");
            void card.offsetWidth;
            card.classList.add("is-hit");
        }
    }

    function shakeBattleScreen() {
        const sc = document.querySelector(".exp-battle-screen");
        if (!sc) return;
        sc.classList.remove("is-shaking");
        void sc.offsetWidth;
        sc.classList.add("is-shaking");
    }

    function applyDamageToEnemy(enemy, rawDmg, opts = {}) {
        if (!enemy || enemy.hp <= 0) return { dmg: 0, killed: false };
        const eType = classifyEnemyType(enemy.id);
        let mult = 1.0;
        let extraArmorPierce = 0;

        // V5.4b: 18 Challenge Perks FNV (Chủng loại, Lord Death V1/V2, Beatdown V1/V2, Lasers, Melee Hacker)
        if (eType === "super_mutant" && hasRunPerk("mutant_massacrer")) mult *= 1.18;
        if (eType === "robot" && hasRunPerk("machine_head")) { mult *= 1.18; extraArmorPierce += 0.20; }
        if (eType === "insect" && hasRunPerk("bug_stomper")) mult *= 1.22;
        if (eType === "animal" && hasRunPerk("animal_control")) mult *= 1.20;
        if (eType === "abomination" && hasRunPerk("abominable")) mult *= 1.20;
        if (hasRunPerk("lord_death")) {
            mult *= isChallengeV2Active("lord_death") ? 1.15 : 1.06;
        }
        if (opts.isFrontLine && hasRunPerk("melee_hacker")) {
            mult *= 1.20;
        }
        if (opts.element && opts.element !== "Physical" && hasRunPerk("set_lasers_for_fun")) {
            mult *= 1.15;
        }
        if ((opts.isFrontLine || opts.element === "Physical") && hasRunPerk("beautiful_beatdown")) {
            const bdV2 = isChallengeV2Active("beautiful_beatdown");
            extraArmorPierce += bdV2 ? 0.35 : 0.18;
            if (bdV2 && Math.random() < 0.25) {
                enemy.statuses.stun = Math.max(enemy.statuses.stun || 0, 1);
            }
        }

        if (enemy.statuses && enemy.statuses.vuln > 0) {
            mult *= 1.15;
        }
        const armorRatio = (enemy.statuses.shred > 0 ? 0.55 : 1.0) * Math.max(0, 1 - extraArmorPierce);
        const armorCut = opts.ignoreArmor ? 0 : Math.min(0.45, (enemy.armor / Math.max(1, enemy.maxArmor)) * 0.32 * armorRatio);
        let finalDmg = Math.max(28, Math.round(rawDmg * mult * (1 - armorCut)));
        if (opts.element && enemy.weakness === opts.element) {
            finalDmg = Math.round(finalDmg * 1.2);
        }
        if (opts.armorShredPct && enemy.armor > 0) {
            enemy.armor = Math.max(0, enemy.armor - Math.round(enemy.maxArmor * opts.armorShredPct));
        }
        enemy.hp = Math.max(0, enemy.hp - finalDmg);
        // Lord Death [V2]: tất sát địch thường/tinh anh khi HP < 12%
        if (enemy.hp > 0 && !enemy.isBoss && hasRunPerk("lord_death") && isChallengeV2Active("lord_death")) {
            if (enemy.hp < enemy.maxHp * 0.12) {
                finalDmg += enemy.hp;
                enemy.hp = 0;
            }
        }

        // Ghi nhận bộ đếm thống kê Challenge FNV
        const statPatch = {};
        if (opts.element && opts.element !== "Physical") statPatch.energyDmg = finalDmg;
        if (opts.isFrontLine) statPatch.meleeDmg = finalDmg;
        if (enemy.hp <= 0) {
            statPatch.totalKills = 1;
            if (["super_mutant", "robot", "insect", "animal", "abomination"].includes(eType)) {
                statPatch.killsByType = { [eType]: 1 };
            }
            if (opts.isFrontLine || (enemy.armor <= 0 && enemy.maxArmor > 0)) statPatch.closeKills = 1;
            if (/raider_pa|sentry|ahab|mechanist/.test(String(enemy.id || "").toLowerCase())) statPatch.powerArmorKills = 1;
            if (hasRunPerk("hematophage_mavis") || hasRunPerk("hematophage_seras") || hasRunPerk("hematophage_jeanette") || hasRunPerk("dine_and_dash")) {
                statPatch.vampireKills = 1;
            }
        }
        if (Object.keys(statPatch).length) recordExpStats(statPatch);

        return { dmg: finalDmg, killed: enemy.hp <= 0 };
    }

    function checkBattleOutcome() {
        if (!activeRun || !activeRun.battle) return "NONE";
        const anyEnemyAlive = activeRun.battle.enemies.some((e) => e.hp > 0);
        if (!anyEnemyAlive) return "WIN";
        const anyAllyAlive = activeRun.party.some((u) => u.hp > 0);
        if (!anyAllyAlive) return "LOSE";
        return "NONE";
    }

    function drawThreeRewardPerks(forcedMinRank = 1) {
        const data = getExpData();
        const all = Object.values((data && data.perks) || {}).filter((p) => !p.encounterOnly && !p.isChallengePerk && getPerkRank(p.slug) < 3);
        const partyClasses = new Set((activeRun.party || []).map((u) => u && u.wclass).filter(Boolean));
        const partyElems = new Set((activeRun.party || []).map((u) => u && u.element).filter(Boolean));
        const ownedUpgradeable = all.filter((p) => getPerkRank(p.slug) > 0 && getPerkRank(p.slug) < 3);

        const weighted = all.map((p) => {
            let w = 10;
            const r = getPerkRank(p.slug);
            if (r > 0) w += 26; // Ưu tiên mạnh để nâng Rank 1 -> 2 -> 3!
            if (partyClasses.has("AR") || partyClasses.has("SMG") || partyClasses.has("MG")) {
                if (["commando", "concentrated_fire", "rapid_reload", "gun_nut"].includes(p.slug)) w += 12;
            }
            if (partyElems.has("Burn") && p.slug === "pyromaniac") w += 14;
            if ((partyElems.has("Corrosion") || partyElems.has("Freeze")) && p.slug === "nuclear_physicist") w += 14;
            return { p, w };
        });

        const picked = [];
        const usedSlugs = new Set();
        // Đảm bảo luôn có ít nhất 1 thẻ ▲ NÂNG RANK khi đội đang sở hữu Perk bậc < 3 (tăng chiều sâu build!)
        if (ownedUpgradeable.length) {
            const up = ownedUpgradeable[Math.floor(Math.random() * ownedUpgradeable.length)];
            picked.push(up);
            usedSlugs.add(up.slug);
        }
        // Khi đã đầy khe Perk (6/6), đảm bảo vẫn có ít nhất 1 lá Perk mới (để hiện rõ khóa ĐẦY KHE cạnh lá ▲ NÂNG RANK)
        if (getPerkSlotUsage().isFull) {
            const brandNew = all.filter((p) => getPerkRank(p.slug) === 0 && !usedSlugs.has(p.slug));
            if (brandNew.length) {
                const nw = brandNew[Math.floor(Math.random() * brandNew.length)];
                picked.push(nw);
                usedSlugs.add(nw.slug);
            }
        }
        const pool = weighted.filter((x) => !usedSlugs.has(x.p.slug));
        while (picked.length < 3 && pool.length) {
            const tot = pool.reduce((s, x) => s + x.w, 0);
            let roll = Math.random() * tot;
            let idx = 0;
            for (let i = 0; i < pool.length; i++) {
                roll -= pool[i].w;
                if (roll <= 0) { idx = i; break; }
            }
            picked.push(pool[idx].p);
            pool.splice(idx, 1);
        }
        return picked.map((p) => Object.assign({}, p, { forcedMinRank }));
    }

    function getRewardRerollCost() {
        const c = Number((activeRun && activeRun.rewardRerollCount) || 0);
        if (c === 0) return 25;
        if (c === 1) return 45;
        return 70;
    }

    function openRewardScreen(sourceLabel, forcedMinRank = 1) {
        if (!activeRun) return;
        clearBattleAnimTimers({ resetDom: false });
        activeRun.battle = null;
        activeRun.encounter = null;
        activeRun.isResolvingAction = false;
        activeRun.rewardRerollCount = 0;
        activeRun.rewardForcedMinRank = Number(forcedMinRank || 1);
        activeRun.rewardChoices = drawThreeRewardPerks(activeRun.rewardForcedMinRank);
        activeRun.rewardSource = sourceLabel || "BATTLE";
        activeRun.screen = "REWARD";
        setExpeditionBgm("victory");
        playUi("grid_optimal");
        renderOverlayAll();
    }

    function handleBattleVictory() {
        if (!activeRun) return;
        clearBattleAnimTimers({ resetDom: false });
        const node = getNodeByOrder(activeRun.currentOrder);
        const b = activeRun.battle || {};
        const wasAuto = Boolean(b.autoMode);

        // Nếu đang ở giữa chuỗi Đánh Nhiều Đợt (Hộ Tống Caravan / Phòng Thủ Làng) -> chọn đi tiếp hay chốt thưởng!
        if (activeRun.multiWave && b.isMultiWave) {
            const mw = activeRun.multiWave;
            const isLastWave = (mw.curWaveIdx + 1) >= mw.waves;
            activeRun.battle = null;
            activeRun.summonBayPreview = [];
            activeRun.isResolvingAction = false;
            if (!isLastWave && mw.pushLuck) {
                mw.awaitingDecision = true;
                activeRun.screen = "MULTI_WAVE_DECIDE";
                setExpeditionBgm("victory");
                playUi("grid_optimal");
                addRunLog(`🏆 Hoàn tất Đợt ${mw.curWaveIdx + 1}/${mw.waves} ${mw.label}! Chọn tiếp tục hay chốt thưởng rút lui.`);
                renderOverlayAll();
                return;
            }
            if (!isLastWave && !mw.pushLuck) {
                mw.curWaveIdx += 1;
                addRunLog(`🔥 Xông sang Đợt ${mw.curWaveIdx + 1}/${mw.waves} ${mw.label}!`);
                startBattleForNode(node, {
                    enemyPool: mw.enemyPools[mw.curWaveIdx] || mw.enemyPools[0],
                    tierScale: mw.tierScale + mw.curWaveIdx * 0.25,
                    label: `${mw.label} · Đợt ${mw.curWaveIdx + 1}/${mw.waves}`,
                    isMultiWave: true,
                    isRoadBattle: Boolean(mw.isRoadBattle),
                    roadEncounterTitle: mw.roadEncounterTitle || mw.label,
                });
                return;
            }
            // Hoàn thành toàn bộ chuỗi Nhiều Đợt!
            const finalRw = mw.clearReward || (mw.waveRewards && mw.waveRewards[mw.curWaveIdx]) || { caps: 120, perk_pick: true };
            const res = applyEffectBundle(finalRw);
            if (mw.flavor === "settlement") {
                adjustRunCaps(20);
                activeRun.party.forEach((u) => {
                    if (u && !u.offline && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.15));
                });
                registerNodeAlly(node.order, { type: "settlement", label: `Dân Quân Minutemen ${node.shortName}` });
                addRunLog(`🏡 Thủ làng ${node.shortName} thành công: +20 Caps, +15% HP & chốt Minutemen!`);
            }
            if (mw.encId === "E23") {
                applyFlagMutation({ set: { arc_auto: 3, arc_automatron_done: 1 } });
            }
            const mwWasRoad = Boolean(mw.isRoadBattle);
            activeRun.multiWave = null;
            if (!mwWasRoad) {
                markCurrentNodeCleared();
            }
            setExpeditionBgm("victory");
            addRunLog(`🏆 CHINH PHỤC TRỌN VẸN ${mw.label}!`);
            if (res.openRewardRank > 0) {
                showVictoryMvpAndThenReward(node, wasAuto, res.openRewardRank);
            } else {
                showVictoryMvpAndThenReward(node, wasAuto, 1);
            }
            return;
        }

        // Tính thưởng Run Caps thắng trận (40–130 × hệ số Vành Đai × Tinh Anh 1.8 × Radstorm 2.0 + Perk/Synergy + Radar Truy Sát)
        const baseCaps = 40 + Math.floor(Math.random() * 45) + (node.tier || 1) * 16;
        const tierMult = Number(node.rewardMult || 1.0);
        const extraMult = Number(b.capsMult || 1.0);
        const radMult = activeRun.radstorm ? 2.0 : 1.0;
        const pursuerRadarMult = b.isPursuerBattle ? [1.0, 1.15, 1.30, 1.45][getElmoUpgradeLv("rad_armor")] : 1.0;
        const perkCapsMult = (hasRunPerk("cap_collector") ? (1 + 0.20 * getPerkRankMult("cap_collector")) : 1.0)
            * (getSynergyTier("C") >= 4 ? 1.30 : 1.0)
            * (getSynergyTier("L") >= 2 ? 1.15 : 1.0);
        const capsGain = Math.round(baseCaps * tierMult * extraMult * radMult * pursuerRadarMult * perkCapsMult);
        adjustRunCaps(capsGain);

        if (b.rankUpOnWin) {
            const up = upgradeRandomOwnedPerk();
            if (up) addRunLog(`▲ Hợp kích AR Team nâng bậc: ${up.name} ➔ Rank ${up.newRank}!`);
        }

        // Thưởng từ Encounter trigger_combat (VD: E30 Lucas Miller / E45 / E48 Mech Puppet)
        if (b.victoryBundle) {
            const vb = b.victoryBundle;
            if (vb.set_flag) applyFlagMutation({ set: vb.set_flag });
            applyEffectBundle(vb);
            if (vb.log) addRunLog(vb.log);
        }
        if (b.victoryAlly && b.victoryAlly.order) {
            registerNodeAlly(b.victoryAlly.order, b.victoryAlly);
        }
        // V6.0c: Cập nhật cờ hoàn thành địa danh / phân khu đô thị sau khi thắng trận từ Location Event
        if (b.locMetaAfterWin && b.locMetaAfterWin.order) {
            const lm = b.locMetaAfterWin;
            if (lm.isDynamicEvent2) {
                if (activeRun.nodeDynamicEvent2 && activeRun.nodeDynamicEvent2[lm.order]) {
                    activeRun.nodeDynamicEvent2[lm.order].done = true;
                }
            } else if (lm.isRumorContract) {
                if (activeRun.nodeRumorDone) activeRun.nodeRumorDone[lm.order] = true;
            } else if (lm.isMajorDistrict) {
                const hm = getHubDistrictsClearedMap(lm.order);
                hm[lm.subKey] = true;
                if (getRemainingHubDistricts(lm.order).length === 0 && window.__elmoAch && typeof window.__elmoAch.record === "function") {
                    window.__elmoAch.record("exp_v60_major_hub", 1);
                }
            } else if (lm.isSecondary) {
                activeRun.flags[`sec_done_${lm.order}`] = 1;
            } else {
                activeRun.locEventDone[lm.order] = true;
            }
            if ((lm.isStage2 && lm.order === 20) || (b.victoryBundle && b.victoryBundle.set_flag && b.victoryBundle.set_flag.thicket_stage2_done)) {
                if (window.__elmoAch && typeof window.__elmoAch.record === "function") window.__elmoAch.record("exp_v60_cross_quest", 1);
            }
        }
        // V6.0c: Thắng Boss #16 Nhà Máy Nước Weston tự bật cờ nước sạch
        if ((b.isCampaignBossDuel || isCampaignBossTargetNode(node)) && Number(node.order) === 16) {
            applyFlagMutation({ set: { weston_water_fixed: 1 } });
            addRunLog("💧 Hạ Trùm Dị Biến Nhà Máy Nước Weston — nguồn nước sạch đã được khôi phục (mở trả kèo tại #14 Graygarden)!");
        }
        // V6.0c: Thắng trận CARAVAN AMBUSH -> dịch chuyển thẳng tới đích (0 tốn Pin), mở Radar Fog, trả công & mở màn chốt Quay Về / Chia Tay!
        if (b.isCaravanAmbush && b.caravanEscort) {
            const ce = b.caravanEscort;
            const destOrd = Number(ce.toOrder || activeRun.currentOrder);
            const destNode = getNodeByOrder(destOrd);
            activeRun.currentOrder = destOrd;
            activeRun.selectedOrder = destOrd;
            activeRun.routeHistory.push(destOrd);
            discoverNodeAndNeighbors(destOrd, { silent: false });
            rollCaravanPresenceForNode(destOrd);
            adjustRunCaps(Number(ce.rewardCaps || 95));
            activeRun.battle = null;
            activeRun.summonBayPreview = [];
            activeRun.isResolvingAction = false;
            activeRun.caravanArrived = Object.assign({}, ce, {
                destName: destNode ? destNode.name : `Mốc #${padOrder2(destOrd)}`,
                fromName: (getNodeByOrder(ce.fromOrder) && getNodeByOrder(ce.fromOrder).name) || `Mốc #${padOrder2(ce.fromOrder)}`,
            });
            activeRun.screen = "CARAVAN_ARRIVED";
            setExpeditionBgm("victory");
            playUi("grid_optimal");
            if (window.__elmoAch && typeof window.__elmoAch.record === "function") {
                window.__elmoAch.record("exp_v60_caravan", 1);
            }
            addRunLog(`🚚 Hộ tống ${ce.carrierName} tới #${padOrder2(destOrd)} ${destNode ? destNode.shortName : ""} an toàn (0% Pin)! Nhận thù lao +${ce.rewardCaps} Run Caps!`);
            renderOverlayAll();
            return;
        }

        // Thưởng đặc thù nếu thắng trận Tập Kích Làng Định Cư (Settlements Lore)
        if (b.isSettlementDefense) {
            registerNodeAlly(node.order, { type: "settlement", label: `Dân Quân Minutemen ${node.shortName}` });
            if (Math.random() < 0.5) {
                adjustRunCaps(20);
                addRunLog(`🏡 Dân làng ${node.shortName} cảm kích tặng +20 Caps & giữ chốt chi viện!`);
            } else {
                activeRun.party.forEach((u) => {
                    if (u && !u.offline && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.15));
                });
                addRunLog(`🏡 Dân làng ${node.shortName} hồi +15% HP đội & giữ chốt chi viện!`);
            }
        }

        // Thưởng đặc thù nếu thắng trận Đánh Chặn Tốp Truy Sát (Pursuer Squad)
        if (b.isPursuerBattle) {
            activeRun.pursuer = createEmptyPursuer();
            if (b.pursuerTerrain === "ally" && b.pursuerAlly && b.pursuerAlly.type === "shop") {
                activeRun.bag.stimpak = (activeRun.bag.stimpak || 0) + 1;
                addRunLog("🎁 Quán Shop chi viện tặng thêm +1 Stimpak!");
            }
            addRunLog(`☠️ Đã tiêu diệt ${b.pursuerName || "Tốp Truy Sát"}!`);
        }

        // Thưởng đặc thù nếu thắng trận Can Thiệp Shop (Order Up Drumlin / Covenant)
        let openShopAfterWin = 0;
        if (b.shopCombatBonus) {
            const sb = b.shopCombatBonus;
            if (sb.caps) adjustRunCaps(sb.caps);
            if (sb.flag) activeRun.flags[sb.flag] = true;
            if (sb.setFlag && typeof sb.setFlag === "object") {
                Object.assign(activeRun.flags, sb.setFlag);
                delete activeRun.shopStockByOrder["fixed_8"];
            }
            if (sb.registerAlly && sb.registerAlly.order) {
                registerNodeAlly(sb.registerAlly.order, sb.registerAlly);
            }
            if (sb.removeAllyOrder) {
                removeNodeAlly(sb.removeAllyOrder);
            }
            if (sb.spawnPursuer) {
                spawnPursuerSquad(sb.spawnPursuer);
            }
            if (Array.isArray(sb.items)) {
                sb.items.forEach((iid) => { activeRun.bag[iid] = (activeRun.bag[iid] || 0) + 1; });
            }
            if (sb.randomItems) {
                const rPool = ["stimpak", "psycho", "jet", "med_x", "plasma_grenade", "quantum"];
                for (let k = 0; k < sb.randomItems; k++) {
                    const pick = rPool[Math.floor(Math.random() * rPool.length)];
                    activeRun.bag[pick] = (activeRun.bag[pick] || 0) + 1;
                }
            }
            if (sb.openShopOrder) openShopAfterWin = Number(sb.openShopOrder);
            if (sb.log) addRunLog(sb.log);
        }

        const wasBossCampaignDuel = Boolean(b.isCampaignBossDuel || isCampaignBossTargetNode(node));
        const wasDecoyBossBattle = Boolean(b.isDecoyBossBattle);
        // V6.0d: Thành Tựu #252 Độc Thủ Thẳng Mặt Trùm (Thắng Boss Cuối hoặc Chốt Nghi Binh khi chưa thu đủ 3 Manh Mối)
        if ((wasBossCampaignDuel || wasDecoyBossBattle) && Number(activeRun.bossClues || 0) < 3) {
            if (window.__elmoAch && typeof window.__elmoAch.record === "function") {
                window.__elmoAch.record("exp_v60_boss_rush", 1);
            }
        }
        // V5.4b: Ghi nhận thắng trận khi HP thấp (< 30%) cho Challenge Tough Guy
        if ((activeRun.party || []).some((u) => u && !u.offline && u.hp > 0 && u.hp < u.maxHp * 0.30)) {
            recordExpStats({ glitchReboots: 1 });
        }
        if (wasDecoyBossBattle) {
            const dOrd = Number(node.order);
            if (!activeRun.decoyClearedNodes) activeRun.decoyClearedNodes = {};
            activeRun.decoyClearedNodes[dOrd] = true;
            activeRun.bossSuspects = (activeRun.bossSuspects || []).filter((o) => Number(o) !== dOrd);
            if ((activeRun.bossSuspects || []).length <= 1) {
                const realOrd = Number(activeRun.bossNodeId || (activeRun.campaign && activeRun.campaign.targetOrder) || 0);
                if (realOrd > 0) {
                    activeRun.bossSuspects = [realOrd];
                    activeRun.bossConfirmed = true;
                    const rn = getNodeByOrder(realOrd);
                    addRunLog(`🎯 Phá chốt nghi binh #${padOrder2(dOrd)} — lộ thẳng Hồng Tâm Boss thật tại #${padOrder2(realOrd)} ${rn ? rn.shortName : ""}!`);
                }
            } else {
                addRunLog(`✓ Đã đánh bật chốt nghi binh tại #${padOrder2(dOrd)} — loại trừ tọa độ giả.`);
                grantBossClue("Chốt nghi binh");
            }
        }
        const isRoadOrAmbush = Boolean(b.isRoadBattle || b.isCaravanAmbush);
        if (!isRoadOrAmbush) {
            markCurrentNodeCleared({ skipClue: wasDecoyBossBattle });
        }
        if (hasRunPerk("lifegiver") || getSynergyTier("C") >= 4) {
            const healPct = (hasRunPerk("lifegiver") ? 0.08 * getPerkRankMult("lifegiver") : 0) + (getSynergyTier("C") >= 4 ? 0.08 : 0);
            activeRun.party.forEach((u) => {
                if (u && !u.offline && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * healPct));
            });
        }
        // V5.3b2: Tự động dọn sạch Triệu Hồi Ultimate khỏi Ô #6 sau trận!
        activeRun.battle = null;
        activeRun.summonBayPreview = [];
        activeRun.isResolvingAction = false;
        setExpeditionBgm("victory");
        if (b.isRoadBattle) {
            const roadWinTitle = b.roadEncounterTitle || b.label || (activeRun.pendingTravel && activeRun.pendingTravel.encounterTitle) || "Sự kiện đường đi";
            addRunLog(`🏆 ${roadWinTitle}: +${capsGain} Run Caps${activeRun.radstorm ? " (☢️ ×2 Radstorm)" : ""}!`);
        } else {
            addRunLog(`🏆 Thắng #${String(node.order).padStart(2, "0")} ${node.shortName}: +${capsGain} Run Caps${activeRun.radstorm ? " (☢️ ×2 Radstorm)" : ""}!`);
        }

        // Nếu vừa hạ gục Boss Mục Tiêu Chiến Dịch -> Victory/MVP xong CHỐT THẲNG MÀN TỔNG KẾT THẮNG LỢI CHIẾN DỊCH!
        if (wasBossCampaignDuel && activeRun.campaign && activeRun.campaign.completed) {
            showVictoryMvpAndThenReward(node, wasAuto, 1, () => {
                activeRun.screen = "EXTRACT";
                confirmExtractRun({ campaignVictory: true });
            });
            return;
        }
        if (openShopAfterWin > 0) {
            showVictoryMvpAndThenReward(node, wasAuto, 1, () => openShopScreen(openShopAfterWin));
            return;
        }
        showVictoryMvpAndThenReward(node, wasAuto, b.isElite ? 2 : 1);
    }

    function handleBattleDefeat() {
        if (!activeRun) return;
        clearBattleAnimTimers({ resetDom: false });
        const lostCaps = Number(activeRun.runCaps || 0);
        activeRun.runCaps = 0;
        activeRun.multiWave = null;
        (activeRun.party || []).forEach((u) => { if (u) u.isDorothyAwakened = false; });
        activeRun.battle = null;
        activeRun.isResolvingAction = false;
        activeRun.screen = "DEFEAT";
        setExpeditionBgm("defeat");
        playUi("modal_close");
        addRunLog(`💀 Toàn đội gục ngã! Mất ${lostCaps} Run Caps chưa chốt — MBV Elmo kéo rút khẩn cấp...`);
        renderOverlayAll();
    }

    // --- KÍCH HOẠT ULTIMATE TỨC THÌ (HỖ TRỢ ĐỘNG getUltCost & THỨC TỈNH ✨ DOROTHY) ---
    async function castImmediateUltimate(partyIdx) {
        if (!activeRun || activeRun.screen !== "BATTLE" || !activeRun.battle) return;
        const b = activeRun.battle;
        if (b.phase !== "PLAYER_TURN" || activeRun.isResolvingAction) return;
        const unit = activeRun.party[partyIdx];
        const reqRage = getUltCost(unit);
        if (!unit || unit.hp <= 0 || (unit.rage || 0) < reqRage) return;

        const tok = activeRun.token;
        const ultiAnimOn = isUltiAnimOn();
        activeRun.isResolvingAction = true;
        b.actingPartyIdx = partyIdx;
        b.attackingPartyIdx = ultiAnimOn ? -1 : partyIdx;
        b.ultiCastingIdx = ultiAnimOn ? -1 : partyIdx;
        b.bagOpen = false;
        renderOverlayAll();
        if (!ultiAnimOn) {
            syncPartyChibiAnimStates({ forceRestartIdx: partyIdx });
        }

        try {
            const data = getExpData();
            const doroData = (data && data.dorothyAwakened) || {};
            const isDoroFirstAwaken = Boolean(unit.dollId === "doll_doro" && !unit.isDorothyAwakened && isDorothyUnlocked());

            if (isDoroFirstAwaken) {
                await playPersonaCutIn(unit, {
                    element: "pilgrim",
                    kicker: "✨ PILGRIM AWAKENING // THỨC TỈNH",
                    dispName: "✨ Dorothy",
                    title: "PARADISE LOST — THỨC TỈNH DOROTHY",
                    quote: "Mọi thứ dư thừa sẽ bị trục xuất khỏi thiên đường!",
                    fullImg: doroData.full || "assets/chibis/nikke_dorothy_full.webp",
                    voiceSrc: doroData.atk || "",
                });
            } else if (unit.isDorothyAwakened) {
                await playPersonaCutIn(unit, {
                    element: "pilgrim",
                    kicker: "✨ PILGRIM ULTIMATE · ½ NỘ",
                    dispName: "✨ Dorothy",
                    title: `${unit.ultName || "Paradise Lost"} (✨ Dorothy)`,
                    quote: "Bản án thiên đường đã định!",
                    fullImg: doroData.full || "assets/chibis/nikke_dorothy_full.webp",
                    voiceSrc: doroData.atk || "",
                });
            } else {
                await playPersonaCutIn(unit);
            }
            if (!activeRun || activeRun.token !== tok || !activeRun.battle) return;

            // V5.4d: Khi Cut-In đóng (Ulti: BẬT) hoặc đang đánh nhanh (Ulti: TẮT) -> bật trạng thái "attack" + hào quang cam trên thẻ #i
            b.actingPartyIdx = partyIdx;
            b.attackingPartyIdx = partyIdx;
            b.ultiCastingIdx = partyIdx;
            if (ultiAnimOn) {
                syncPartyChibiAnimStates({ forceRestartIdx: partyIdx });
            }

            const targetIdx = ensureValidTargetIdx();
            const target = targetIdx >= 0 ? b.enemies[targetIdx] : null;
            const elemMult = hasRunPerk("nuclear_physicist") ? 1.2 : 1.0;
            const demoMult = hasRunPerk("demolition_expert") ? 1.25 : 1.0;

            unit.rage = Math.max(0, (unit.rage || 0) - reqRage);
            updatePartyCardsInPlace();
            shakeBattleScreen();

            // === THỨC TỈNH ✨ DOROTHY GIAI ĐOẠN 1 (100% NỘ -> BIẾN HÌNH + GIẢM NỬA NỘ CÒN 50%) ===
            if (isDoroFirstAwaken) {
                unit.isDorothyAwakened = true;
                playGunSfx("RF");
                if (target) {
                    const raw = (unit.atk * 2.15 + 310) * 1.65 * elemMult;
                    const res = applyDamageToEnemy(target, raw, { ignoreArmor: true, armorShredPct: 0.35 });
                    renderViewport();
                    renderPartyGrid2x3();
                    flashEnemyHit(targetIdx);
                    showDmgPop(targetIdx, `-${res.dmg}`, "is-crit", "✨ PILGRIM!");
                }
                addRunLog("✨ Doro thức tỉnh dạng Pilgrim: ✨ Dorothy (+65% Sát thương & giảm mốc Ultimate xuống ½ NỘ = 50%)!");
            }
            // === GIAI ĐOẠN 2+ CỦA ✨ DOROTHY (50% NỘ) ===
            else if (unit.isDorothyAwakened) {
                playGunSfx("RF");
                if (target) {
                    const raw = (unit.atk * 2.35 + 340) * 1.65 * elemMult * (hasRunPerk("better_criticals") ? 1.25 : 1);
                    const res = applyDamageToEnemy(target, raw, { ignoreArmor: true, armorShredPct: 0.40 });
                    renderViewport();
                    renderPartyGrid2x3();
                    flashEnemyHit(targetIdx);
                    showDmgPop(targetIdx, `-${res.dmg}`, "is-crit", "✨ DOROTHY!");
                }
                addRunLog("✨ Dorothy kích hoạt Ultimate ½ NỘ cường hóa Pilgrim — sát thương xuyên giáp chí mạng!");
            }
            // === LOẠI B: BASTI -> CUTIE MINE BẪY NỔ TỨC THÌ (KHÔNG NẰM TRÊN Ô #6!) ===
            else if (unit.dollId === "gfl2_basti" || unit.summonType === "tactical_mine") {
                spawnBattleFx(`<div class="exp-cutie-ring"></div>`);
                spawnBattleFx(`<div class="exp-cutie-bomb"><img src="assets/patrol/sprites/summon_cutie.webp" alt="Cutie Mine"></div>`);
                playGunSfx("BOOM");
                await sleep(320);
                if (!activeRun || activeRun.token !== tok || !activeRun.battle) return;

                b.enemies.forEach((e, eIdx) => {
                    if (e.hp <= 0) return;
                    const raw = (unit.atk * 1.55 + 220) * elemMult * demoMult;
                    const res = applyDamageToEnemy(e, raw, { element: "Corrosion", armorShredPct: 0.25 });
                    e.statuses.stun = Math.max(e.statuses.stun, 1);
                    e.statuses.toxic = Math.max(e.statuses.toxic, 2);
                    showDmgPop(eIdx, `-${res.dmg}`, "is-corr", "CHOÁNG!");
                });
                const healAmt = Math.round(unit.maxHp * 0.22);
                unit.hp = Math.min(unit.maxHp, unit.hp + healAmt);
                renderViewport();
                renderPartyGrid2x3();
                b.enemies.forEach((e, eIdx) => { flashEnemyHit(eIdx); });
                addRunLog(`💣 Basti kích nổ Mìn Cutie! AoE Ăn Mòn + ⚡ Choáng 1 lượt + ☣️ Sương Độc 2 lượt & hồi +${healAmt} HP!`);
            }
            // === LOẠI C: LEWIS -> TOY CARNIVAL CƯỜNG HÓA TIN SOLDIER ×3 BẮN BỒI BURN ===
            else if (unit.dollId === "gfl2_lewis" || unit.summonType === "assist_unit") {
                b.lewisVolleyBoostTurns = 2;
                playGunSfx("MG");
                if (target) {
                    const raw = (unit.atk * 1.95 + 260) * elemMult * (hasRunPerk("pyromaniac") ? 1.25 : 1);
                    const res = applyDamageToEnemy(target, raw, { element: "Burn", armorShredPct: 0.2 });
                    target.statuses.burn = Math.max(target.statuses.burn, 2);
                    renderViewport();
                    flashEnemyHit(targetIdx);
                    showDmgPop(targetIdx, `-${res.dmg}`, "is-burn", "BURN!");
                    const tx = getEnemyCenterPct(targetIdx);
                    spawnBattleFx(`<div class="exp-tin-popup" style="left:${tx}%;top:28%;"><img src="assets/patrol/sprites/summon_lewis_toy.webp" alt="Tin Soldier"><span>TIN SOLDIER ×3!</span></div>`);
                }
                addRunLog(`🔥 Lewis tung Toy Carnival! Tin Soldier nâng lên 3 lượt bắn bồi Burn cường hóa trong 2 lượt!`);
            }
            // === LOẠI A: TRIỆU HỒI VẬT LÝ BÁM SÂN Ô #6 ===
            else if (isPhysicalSummoner(unit, data.skillsByDollId && data.skillsByDollId[unit.dollId])) {
                const smDef = buildPhysicalSummonDef(unit, data);
                const existIdx = b.activeSummons.findIndex((s) => s.ownerDollId === unit.dollId);
                if (existIdx >= 0) b.activeSummons[existIdx] = smDef;
                else if (b.activeSummons.length < 3) b.activeSummons.push(smDef);
                else b.activeSummons[b.activeSummons.length - 1] = smDef;
                activeRun.selectedSummonIdx = b.activeSummons.findIndex((s) => s.ownerDollId === unit.dollId);
                if (target) {
                    const raw = (unit.atk * 1.45 + 180) * elemMult;
                    const res = applyDamageToEnemy(target, raw, { element: unit.element, armorShredPct: 0.2 });
                    renderViewport();
                    flashEnemyHit(targetIdx);
                    showDmgPop(targetIdx, `-${res.dmg}`, "is-crit", "SUMMON!");
                }
                if (unit.dollId === "doll_florence") {
                    activeRun.party.forEach((u) => { if (u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.18)); });
                    addRunLog(`🛡️ Florence triệu hồi Arios [TAUNT + PHẢN KÍCH] lên Ô #6 & hồi 18% HP toàn đội!`);
                } else if (unit.dollId === "doll_lainie") {
                    addRunLog(`💠 Lainie triển khai Mirage Clone (Hologram UMP40) lên Ô #6 thu hút hỏa lực & bắn phụ!`);
                } else {
                    addRunLog(`✦ ${unit.name} triển khai ${smDef.unitName} lên Khoang Đa Triệu Hồi Ô #6!`);
                }
            }
            // === HỒI MÁU & KHIÊN ===
            else if (unit.archetype === "shield_heal" || unit.archetype === "buff") {
                const medMult = hasRunPerk("medic") ? 1.3 : 1.0;
                activeRun.party.forEach((u) => {
                    if (u.hp <= 0) return;
                    u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.28 * medMult));
                    u.shield = Math.min(u.maxShield, u.shield + Math.round(u.maxShield * 0.65));
                });
                playUi("grid_optimal");
                addRunLog(`💚 ${unit.name} tung ${unit.ultName}! Hồi phục HP & tái tạo Khiên cho toàn đội!`);
            }
            // === DIỆN RỘNG AoE ===
            else if (unit.archetype === "aoe") {
                playGunSfx(unit.wclass);
                b.enemies.forEach((e, eIdx) => {
                    if (e.hp <= 0) return;
                    const raw = (unit.atk * 1.52 + 210) * elemMult * demoMult;
                    const res = applyDamageToEnemy(e, raw, { element: unit.element, armorShredPct: 0.25 });
                    e.statuses.shred = Math.max(e.statuses.shred, 2);
                    showDmgPop(eIdx, `-${res.dmg}`, "is-crit", "AoE!");
                });
                renderViewport();
                b.enemies.forEach((e, eIdx) => { flashEnemyHit(eIdx); });
                addRunLog(`💥 ${unit.name} tung ${unit.ultName}! Oanh tạc diện rộng & Phá Giáp toàn bộ địch!`);
            }
            // === XUYÊN GIÁP / CHÍ MẠNG ĐƠN MỤC TIÊU ===
            else {
                playGunSfx(unit.wclass);
                if (target) {
                    const raw = (unit.atk * 2.25 + 280) * elemMult * (hasRunPerk("better_criticals") ? 1.25 : 1);
                    const res = applyDamageToEnemy(target, raw, { element: unit.element, ignoreArmor: true, armorShredPct: 0.35 });
                    renderViewport();
                    flashEnemyHit(targetIdx);
                    showDmgPop(targetIdx, `-${res.dmg}`, "is-crit", "ULTI!");
                }
                if (unit.archetype === "extra_turn") unit.rage = 45;
                addRunLog(`⚡ ${unit.name} tung ${unit.ultName}! Gây sát thương xuyên giáp chí mạng!`);
            }

            const ultHoldMs = (b.speed === 2) ? 320 : 520;
            const okUltWait = await waitAnimTimer(ultHoldMs, tok);
            if (!okUltWait || !activeRun || activeRun.token !== tok || !activeRun.battle) return;

            b.actingPartyIdx = -1;
            b.attackingPartyIdx = -1;
            b.ultiCastingIdx = -1;
            syncPartyChibiAnimStates();

            if (checkBattleOutcome() === "WIN") {
                handleBattleVictory();
                return;
            }
            ensureValidTargetIdx();
            b.phase = "PLAYER_TURN";
        } finally {
            if (activeRun && activeRun.token === tok) {
                activeRun.isResolvingAction = false;
                if (activeRun.battle) {
                    activeRun.battle.actingPartyIdx = -1;
                    activeRun.battle.attackingPartyIdx = -1;
                    activeRun.battle.ultiCastingIdx = -1;
                }
                if (activeRun.screen === "BATTLE") renderOverlayAll();
            }
        }
    }

    // --- DÙNG ĐỒ HỒI PHỤC TRỰC TIẾP TRONG CAMP (NGOÀI TRẬN) ---
    function useFieldItemInCamp(itemId, allyIdx = -1) {
        if (!activeRun || activeRun.battle || activeRun.isResolvingAction) {
            notify("Chỉ dùng đồ trực tiếp trong CAMP khi đang ngoài trận!");
            return false;
        }
        if (!(activeRun.bag && activeRun.bag[itemId] > 0)) {
            notify("Vật phẩm này đã hết trong túi!");
            return false;
        }
        const party = activeRun.party || [];
        const camelMult = hasRunPerk("camel_of_the_mojave")
            ? (isChallengeV2Active("camel_of_the_mojave") ? 1.50 : 1.25)
            : 1.0;

        if (itemId === "stimpak") {
            let target = (allyIdx >= 0 && party[allyIdx]) ? party[allyIdx] : null;
            if (!target) {
                target = party
                    .filter((u) => u && !u.offline && u.hp > 0 && u.hp < u.maxHp)
                    .sort((a, b) => (a.hp / Math.max(1, a.maxHp)) - (b.hp / Math.max(1, b.maxHp)))[0] || null;
            }
            if (!target) {
                notify("Toàn bộ T-Doll còn hoạt động đều đang đầy 100% HP!");
                return false;
            }
            if (target.offline || target.hp <= 0) {
                notify("Stimpak không thể hồi sinh Doll đang Offline — hãy dùng Bộ Kích Lõi (Defib)!");
                return false;
            }
            if (target.hp >= target.maxHp) {
                notify(`${getUnitDisplayName(target)} đang đầy 100% HP!`);
                return false;
            }
            const medMult = (hasRunPerk("medic") ? (1 + 0.25 * getPerkRankMult("medic")) : 1.0) * camelMult;
            const heal = Math.round(target.maxHp * 0.45 * medMult);
            const beforeHp = target.hp;
            target.hp = Math.min(target.maxHp, target.hp + heal);
            const actualGain = target.hp - beforeHp;
            activeRun.bag.stimpak -= 1;
            recordExpStats({ healItemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog(`💉 [CAMP] Dùng Stimpak cho ${getUnitDisplayName(target)}: hồi +${actualGain} HP (${target.hp}/${target.maxHp})!`);
            renderOverlayAll();
            return true;
        }

        if (itemId === "quantum") {
            let target = (allyIdx >= 0 && party[allyIdx]) ? party[allyIdx] : null;
            if (!target) {
                target = party
                    .filter((u) => u && !u.offline && u.hp > 0 && (u.hp < u.maxHp || (u.rage || 0) < 100))
                    .sort((a, b) => ((a.hp / Math.max(1, a.maxHp)) + (a.rage || 0) / 100) - ((b.hp / Math.max(1, b.maxHp)) + (b.rage || 0) / 100))[0] || null;
            }
            if (!target) {
                notify("Toàn đội đều đã đầy HP và 100% Nộ!");
                return false;
            }
            if (target.offline || target.hp <= 0) {
                notify("Không thể dùng Nuka-Cola Quantum cho Doll đang Offline!");
                return false;
            }
            const heal = Math.round(target.maxHp * 0.30 * camelMult);
            target.hp = Math.min(target.maxHp, target.hp + heal);
            target.rage = 100;
            activeRun.bag.quantum -= 1;
            recordExpStats({ healItemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog(`⚡ [CAMP] Dùng Nuka-Cola Quantum cho ${getUnitDisplayName(target)}: hồi +${heal} HP & nạp đầy 100% Nộ!`);
            renderOverlayAll();
            return true;
        }

        if (itemId === "x111_chem") {
            const needsHealOrGlitch = party.some((u) => u && !u.offline && u.hp > 0 && (u.hp < u.maxHp || u.glitch));
            if (!needsHealOrGlitch) {
                notify("Toàn đội đang đầy HP và không có Glitch nào!");
                return false;
            }
            activeRun.bag.x111_chem -= 1;
            party.forEach((u) => {
                if (u && !u.offline && u.hp > 0) {
                    u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.50 * camelMult));
                }
            });
            const clearedG = clearGlitchesFromSquad(99);
            recordExpStats({ x111OrRadClears: 1, healItemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog(`🧬 [CAMP] Dùng Thuốc X-111: Hồi +50% HP toàn đội${clearedG > 0 ? ` & giải sạch ${clearedG} Glitch` : ""}!`);
            renderOverlayAll();
            return true;
        }

        if (itemId === "neural_defib") {
            let target = (allyIdx >= 0 && party[allyIdx]) ? party[allyIdx] : null;
            if (!target) {
                target = party.find((u) => u && (u.offline || u.hp <= 0)) || null;
            }
            if (!target || (!target.offline && target.hp > 0)) {
                notify("Không có T-Doll nào đang NEURAL OFFLINE cần hồi sinh!");
                return false;
            }
            target.offline = false;
            target.hp = Math.round(target.maxHp * 0.35);
            target.rage = Math.min(100, Math.max(50, (target.rage || 0) + 50));
            activeRun.bag.neural_defib -= 1;
            playUi("grid_optimal");
            addRunLog(`🔋 [CAMP] Dùng Bộ Kích Lõi (Defib) hồi sinh ${getUnitDisplayName(target)} (35% HP + 50% Nộ)!`);
            renderOverlayAll();
            return true;
        }

        notify("Vật phẩm chiến đấu này chỉ dùng trong trận giao tranh!");
        return false;
    }

    // --- DÙNG ĐỒ DÃ CHIẾN (10 MÓN · TỐI ĐA 1 MÓN/LƯỢT, KHÔNG MẤT LƯỢT BẮN!) ---
    function useFieldItem(itemId, allyIdx) {
        if (!activeRun || !activeRun.battle || activeRun.isResolvingAction) return;
        const b = activeRun.battle;
        if (b.phase !== "PLAYER_TURN") return;
        if (b.usedItemThisTurn) {
            notify("Mỗi lượt chỉ được dùng tối đa 1 món đồ dã chiến!");
            return;
        }
        if (!(activeRun.bag[itemId] > 0)) return;

        const camelMult = hasRunPerk("camel_of_the_mojave")
            ? (isChallengeV2Active("camel_of_the_mojave") ? 1.50 : 1.25)
            : 1.0;
        const chemExtraTurns = hasRunPerk("day_tripper") ? 1 : 0;

        if (itemId === "stimpak") {
            const u = activeRun.party[allyIdx];
            if (!u || u.offline || u.hp <= 0) {
                notify("Stimpak không thể hồi sinh T-Doll đang NEURAL OFFLINE — hãy dùng Bộ Kích Lõi (Defib)!");
                return;
            }
            const medMult = (hasRunPerk("medic") ? (1 + 0.25 * getPerkRankMult("medic")) : 1.0) * camelMult;
            const heal = Math.round(u.maxHp * 0.45 * medMult);
            u.hp = Math.min(u.maxHp, u.hp + heal);
            activeRun.bag.stimpak -= 1;
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            recordExpStats({ healItemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog(`💉 Dùng Stimpak cho ${getUnitDisplayName(u)}: hồi +${heal} HP (vẫn giữ nguyên lượt bắn!).`);
        } else if (itemId === "neural_defib") {
            const u = activeRun.party[allyIdx];
            if (!u || (!u.offline && u.hp > 0)) return;
            u.offline = false;
            u.hp = Math.round(u.maxHp * 0.35);
            u.rage = Math.min(100, Math.max(50, (u.rage || 0) + 50));
            activeRun.bag.neural_defib -= 1;
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            playUi("grid_optimal");
            addRunLog(`🔋 Dùng Bộ Kích Lõi hồi sinh ${getUnitDisplayName(u)} (35% HP + 50% Nộ) ngay giữa trận!`);
        } else if (itemId === "quantum") {
            const u = activeRun.party[allyIdx];
            if (!u || u.offline || u.hp <= 0) return;
            u.rage = 100;
            if (camelMult > 1.0) {
                u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.18 * camelMult));
            }
            activeRun.bag.quantum -= 1;
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            recordExpStats({ healItemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog(`⚡ Dùng Nuka-Cola Quantum cho ${getUnitDisplayName(u)}: nạp đầy 100% Nộ Ultimate tức thì!`);
        } else if (itemId === "psycho") {
            const dur = 2 + chemExtraTurns;
            activeRun.bag.psycho -= 1;
            activeRun.teamBuffs.psycho = Math.max(activeRun.teamBuffs.psycho || 0, dur);
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            recordExpStats({ chemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog(`🧪 Tiêm Psycho toàn đội: +35% ATK & +15% Chí mạng trong ${dur} lượt!`);
        } else if (itemId === "jet") {
            const dur = 2 + chemExtraTurns + (hasRunPerk("fast_times") ? 1 : 0);
            activeRun.bag.jet -= 1;
            activeRun.teamBuffs.jet = Math.max(activeRun.teamBuffs.jet || 0, dur);
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            recordExpStats({ jetUsed: 1, chemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog(`💨 Hít Jet toàn đội: +20% né đòn, +25% nạp Nộ & -15% sát thương nhận trong ${dur} lượt!`);
        } else if (itemId === "med_x") {
            const dur = 2 + chemExtraTurns;
            activeRun.bag.med_x -= 1;
            activeRun.teamBuffs.med_x = Math.max(activeRun.teamBuffs.med_x || 0, dur);
            activeRun.party.forEach((u) => {
                if (u && !u.offline && u.hp > 0) u.shield = Math.min(u.maxShield * 2, u.shield + Math.round(u.maxHp * 0.2 * (isChallengeV2Active("day_tripper") ? 1.2 : 1)));
            });
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            recordExpStats({ chemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog(`🛡️ Tiêm Med-X: -30% sát thương nhận & cấp Khiên 20% Max HP trong ${dur} lượt!`);
        } else if (itemId === "x111_chem") {
            activeRun.bag.x111_chem -= 1;
            activeRun.party.forEach((u) => {
                if (u && !u.offline && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.5 * camelMult));
            });
            clearGlitchesFromSquad(99);
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            recordExpStats({ x111OrRadClears: 1, healItemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog("🧬 Dùng Thuốc X-111: Hồi 50% HP toàn đội & xóa sạch toàn bộ Glitch!");
        } else if (itemId === "alien_cell") {
            const tIdx = ensureValidTargetIdx();
            if (tIdx < 0) return;
            const target = b.enemies[tIdx];
            activeRun.bag.alien_cell -= 1;
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            shakeBattleScreen();
            playGunSfx("RF");
            // V5.3b2: Pin Alien Blaster gây 35% Max HP (Boss: 22% Max HP) sát thương chuẩn xuyên 100% giáp!
            const pct = target.isBoss ? 0.22 : 0.35;
            const trueDmg = Math.max(400, Math.round(target.maxHp * pct));
            target.hp = Math.max(0, target.hp - trueDmg);
            renderViewport();
            flashEnemyHit(tIdx);
            showDmgPop(tIdx, `-${trueDmg}`, "is-crit", "👽 ZETAN TRUE DMG!");
            addRunLog(`👽 Pin Alien Blaster (${target.name}): -${trueDmg} chuẩn (${Math.round(pct * 100)}% HP)!`);
            if (checkBattleOutcome() === "WIN") { handleBattleVictory(); return; }
            ensureValidTargetIdx();
        } else if (itemId === "ar_flare") {
            activeRun.bag.ar_flare -= 1;
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            shakeBattleScreen();
            playGunSfx("BOOM");
            // V5.3b2: Đèn Pháo AR gây 35% Max HP (Boss: 22% Max HP) sát thương chuẩn xuyên 100% giáp + Choáng!
            b.enemies.forEach((e, eIdx) => {
                if (e.hp <= 0) return;
                const pct = e.isBoss ? 0.22 : 0.35;
                const trueDmg = Math.max(400, Math.round(e.maxHp * pct));
                e.hp = Math.max(0, e.hp - trueDmg);
                e.armor = Math.max(0, e.armor - Math.round(e.maxArmor * 0.60));
                e.statuses.shred = 2;
                e.statuses.stun = Math.max(e.statuses.stun, 1);
                showDmgPop(eIdx, `-${trueDmg}`, "is-crit", "📡 JUPITER AR!");
            });
            renderViewport();
            b.enemies.forEach((e, eIdx) => { flashEnemyHit(eIdx); });
            addRunLog("📡 Đèn Pháo AR: Jupiter bắn chuẩn 35% HP (Boss 22%) + ⚡ Choáng!");
            if (checkBattleOutcome() === "WIN") { handleBattleVictory(); return; }
            ensureValidTargetIdx();
        } else if (itemId === "plasma_grenade") {
            activeRun.bag.plasma_grenade -= 1;
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            shakeBattleScreen();
            playGunSfx("BOOM");
            // V5.3b2: Lựu Đạn Plasma = 24% Max HP mục tiêu (Boss: 14%) + 1.2× ATK trung bình đội + Phá 60% Giáp + Perk Demolition Expert / Pyromaniac!
            const aliveAllies = (activeRun.party || []).filter((u) => u && !u.offline && u.hp > 0);
            const avgAtk = aliveAllies.length
                ? (aliveAllies.reduce((s, u) => s + Number(u.atk || 250), 0) / aliveAllies.length)
                : 350;
            const demoMult = hasRunPerk("demolition_expert") ? (0.22 * getPerkRankMult("demolition_expert")) : 0;
            const pyroMult = hasRunPerk("pyromaniac") ? (0.16 * getPerkRankMult("pyromaniac")) : 0;
            const buffExp = (b.battleBuffs && b.battleBuffs.explosivePct) ? (b.battleBuffs.explosivePct / 100) : 0;
            const expBoost = 1 + demoMult + pyroMult + buffExp;
            let totalDealt = 0;
            b.enemies.forEach((e, eIdx) => {
                if (e.hp <= 0) return;
                const hpPct = e.isBoss ? 0.14 : 0.24;
                const scaledDmg = (e.maxHp * hpPct + avgAtk * 1.2) * expBoost;
                const res = applyDamageToEnemy(e, scaledDmg, { ignoreArmor: true, armorShredPct: 0.60 });
                totalDealt += res.dmg;
                e.statuses.shred = Math.max(e.statuses.shred, 2);
                showDmgPop(eIdx, `-${res.dmg}`, "is-corr", "PLASMA!");
            });
            renderViewport();
            b.enemies.forEach((e, eIdx) => { flashEnemyHit(eIdx); });
            addRunLog(`💣 Lựu Đạn Plasma: -${totalDealt} DMG AoE & phá 60% giáp địch!`);
            if (checkBattleOutcome() === "WIN") { handleBattleVictory(); return; }
            ensureValidTargetIdx();
        } else if (itemId === "mini_nuke") {
            activeRun.bag.mini_nuke -= 1;
            b.usedItemThisTurn = true;
            b.bagOpen = false;
            shakeBattleScreen();
            playGunSfx("BOOM");
            let totalNuke = 0;
            b.enemies.forEach((e, eIdx) => {
                if (e.hp <= 0) return;
                const nukeDmg = Math.max(450, Math.round(e.maxHp * 0.45));
                e.hp = Math.max(0, e.hp - nukeDmg);
                e.armor = Math.max(0, e.armor - Math.round(e.maxArmor * 0.70));
                e.statuses.shred = Math.max(e.statuses.shred, 2);
                totalNuke += nukeDmg;
                showDmgPop(eIdx, `-${nukeDmg}`, "is-crit", "☢️ MINI NUKE -45%!");
            });
            renderViewport();
            b.enemies.forEach((e, eIdx) => { flashEnemyHit(eIdx); });
            addRunLog(`☢️ ĐẦU ĐẠN MINI NUKE: Nổ AoE bốc hơi 45% Max HP toàn bộ địch (-${totalNuke} DMG)!`);
            if (checkBattleOutcome() === "WIN") { handleBattleVictory(); return; }
            ensureValidTargetIdx();
        }
        renderOverlayAll();
    }

    // --- CHUỖI KHAI HỎA 1 LƯỢT TUẦN TỰ (ASYNC/AWAIT 1 LUỒNG · PERK RANK · CỘNG HƯỞNG · STRANGER · 4 ALT PERKS) ---
    async function executeCombatTurn() {
        if (!activeRun || activeRun.screen !== "BATTLE" || !activeRun.battle) return;
        const b = activeRun.battle;
        if (b.phase !== "PLAYER_TURN" || activeRun.isResolvingAction) return;

        const tok = activeRun.token;
        activeRun.isResolvingAction = true;
        b.phase = "RESOLVING";
        b.bagOpen = false;
        renderOverlayAll();

        try {
            const lewisUnit = activeRun.party.find((u) => u.dollId === "gfl2_lewis" && !u.offline && u.hp > 0);
            const hasWelrod = activeRun.party.some((u) => u && u.dollId === "gfl2_welrod" && !u.offline && u.hp > 0);
            const maxLewisVolleys = b.lewisVolleyBoostTurns > 0 ? 3 : 1;
            const sSyn = getSynergyTier("S");
            const pSyn = getSynergyTier("P");
            const eSyn = getSynergyTier("E");
            const cSyn = getSynergyTier("C");
            const iSyn = getSynergyTier("I");
            const aSyn = getSynergyTier("A");
            const lSyn = getSynergyTier("L");
            const bb = b.battleBuffs || {};
            const tb = activeRun.teamBuffs || {};

            const critPerkMult = 1 + (hasRunPerk("better_criticals") ? 0.25 * getPerkRankMult("better_criticals") : 0) + (lSyn >= 4 ? 0.35 : 0);
            const bloodyMult = hasRunPerk("bloody_mess") ? (1 + 0.12 * getPerkRankMult("bloody_mess")) : 1.0;
            const dtV2 = hasRunPerk("day_tripper") && isChallengeV2Active("day_tripper");
            const psychoAtkMult = (tb.psycho > 0 ? (dtV2 ? 1.42 : 1.35) : 1.0) * (1 + (bb.atkPct || 0) / 100);
            const elemTotalMult = 1 + (iSyn >= 4 ? 0.32 : (iSyn >= 2 ? 0.15 : 0)) + ((activeRun.permElemBonusPct || 0) / 100);
            const runBuffsNow = activeRun.runBuffs || {};
            const baseRageGainMult = (hasRunPerk("action_girl") ? (1 + 0.18 * getPerkRankMult("action_girl")) : 1.0)
                * (aSyn >= 4 ? 1.30 : (aSyn >= 2 ? 1.15 : 1.0))
                * (tb.jet > 0 ? (dtV2 ? 1.30 : 1.25) : 1.0)
                * (runBuffsNow.righteous_authority ? 1.25 : 1.0)
                * (1 + (bb.rageGainPct || 0) / 100);

            const hasStranger = hasRunPerk("mysterious_stranger") || hasRunPerk("friendly_help");
            const hasMavis = hasRunPerk("hematophage_mavis");
            const hasSeras = hasRunPerk("hematophage_seras");
            const hasJeanette = hasRunPerk("hematophage_jeanette");
            const hasDineDash = hasRunPerk("dine_and_dash");
            const dineDashV2 = hasDineDash && isChallengeV2Active("dine_and_dash");

            let turnAtkVoicePlayed = false;
            let firstAtkVoiceFallback = "";
            let strangerTriggeredThisTurn = false;

            // 1. 4 T-DOLL LẦN LƯỢT BẮN THƯỜNG VÀO MỤC TIÊU V.A.T.S. (V5.4d: ATTACK STATE MACHINE ĐÚNG NHỊP #1 -> #2 -> #3 -> #4)
            for (let i = 0; i < activeRun.party.length; i++) {
                if (!activeRun || activeRun.token !== tok || !activeRun.battle) return;
                const u = activeRun.party[i];
                if (!u || u.offline || u.hp <= 0) continue;
                const tIdx = ensureValidTargetIdx();
                if (tIdx < 0) break;
                const target = b.enemies[tIdx];

                const shotStartMs = Date.now();
                b.actingPartyIdx = i;
                b.attackingPartyIdx = i;
                syncPartyChibiAnimStates({ forceRestartIdx: i });
                playGunSfx(u.wclass);
                showTracer(tIdx);

                const uVoice = getUnitVoiceEntry(u);
                if (!firstAtkVoiceFallback && uVoice && uVoice.atk) firstAtkVoiceFallback = uVoice.atk;

                const gl = getActiveGlitchesForUnit(u);
                const rageGainMult = baseRageGainMult * (gl && gl.rageBonusPct ? (1 + gl.rageBonusPct / 100) : 1.0) * (u.isFrontLine && hasRunPerk("melee_hacker") ? 1.25 : 1.0);
                const headChance = getHeadHitChance(u);
                const isHead = b.vatsPart === "head";
                const hitRate = isHead ? headChance : 95;
                const hit = (Math.random() * 100) <= hitRate;

                if (!hit) {
                    showDmgPop(tIdx, "MISS", "is-miss");
                    addRunLog(`• ${getUnitDisplayName(u)} ngắm ĐẦU/LÕI bắn trượt ${target.name} (${hitRate}%).`);
                    u.rage = Math.min(100, (u.rage || 0) + Math.round(14 * rageGainMult));
                } else {
                    const isElemUnit = u.element && u.element !== "Physical";
                    const doroCritAdd = (u.doroCritBonusTurns || 0) > 0 ? 0.15 : 0;
                    if (doroCritAdd > 0) u.doroCritBonusTurns = Math.max(0, (u.doroCritBonusTurns || 0) - 1);
                    const critBase = (hasRunPerk("finesse") ? 0.34 : 0.20)
                        + (lSyn >= 4 ? 0.24 : (lSyn >= 2 ? 0.12 : 0))
                        + (tb.psycho > 0 ? (dtV2 ? 0.18 : 0.15) : 0)
                        + (hasRunPerk("friendly_help") ? 0.10 : 0)
                        + (isElemUnit && hasRunPerk("set_lasers_for_fun") ? 0.14 : 0)
                        + (runBuffsNow.righteous_authority ? 0.15 : 0)
                        + ((bb.critPct || 0) / 100)
                        + doroCritAdd;
                    const isCrit = Boolean(bb.guaranteedCrit) || isHead || (Math.random() < critBase);
                    if (isCrit) recordExpStats({ critStreakProcs: 1 });
                    const glCritBonus = (gl && gl.critBonusPct) ? (1 + gl.critBonusPct / 100) : 1.0;
                    const glAtkBonus = (gl && gl.atkPct) ? (1 + gl.atkPct / 100) : 1.0;
                    const synSAtk = (sSyn >= 4 ? 1.25 : ((sSyn >= 2 && u.isFrontLine) ? 1.12 : 1.0))
                        * (u.isFrontLine && bb.frontDmgPct ? (1 + bb.frontDmgPct / 100) : 1.0);
                    const partMult = isHead ? (1.65 * critPerkMult * glCritBonus) : (isCrit ? (1.35 * critPerkMult * glCritBonus) : 1.0);
                    const classMult = (hasRunPerk("commando") && ["AR", "SMG", "MG"].includes(u.wclass))
                        ? (1 + 0.15 * getPerkRankMult("commando")) : 1.0;
                    const cryoMult = runBuffsNow.cryo_rounds ? 1.15 : 1.0;
                    const dorothyMult = u.isDorothyAwakened ? 1.65 : 1.0;
                    const raw = (u.atk * 0.72 + 125) * partMult * classMult * bloodyMult * dorothyMult * psychoAtkMult * synSAtk * glAtkBonus * cryoMult * (isElemUnit ? elemTotalMult : 1.0);
                    const res = applyDamageToEnemy(target, raw, {
                        element: runBuffsNow.cryo_rounds ? "Freeze" : u.element,
                        isFrontLine: Boolean(u.isFrontLine),
                        ignoreArmor: Boolean((isHead && pSyn >= 4) || (bb.armorPenPct && Math.random() < (bb.armorPenPct / 100))),
                        armorShredPct: (isHead ? 0.30 : 0.05) + (sSyn >= 2 ? 0.10 : 0) + ((bb.armorPenPct || 0) / 200),
                    });
                    if (runBuffsNow.cryo_rounds && target.hp > 0 && Math.random() < 0.25) {
                        target.statuses.vuln = Math.max(target.statuses.vuln || 0, 2);
                    }

                    // Burn rounds từ E07 Vector
                    if (bb.burnRounds && target.hp > 0) target.statuses.burn = Math.max(target.statuses.burn, 2);
                    // S [4] Tiền Tuyến gây Choáng 20%
                    if (sSyn >= 4 && u.isFrontLine && target.hp > 0 && Math.random() < 0.20) {
                        target.statuses.stun = Math.max(target.statuses.stun, 1);
                    }

                    // Hematophage — Mavis (15% hút máu) & Jeanette (8% hút máu + 30% Hỗn Loạn)
                    if (hasMavis && res.dmg > 0) {
                        const lh = Math.round(res.dmg * 0.15);
                        u.hp = Math.min(u.maxHp, u.hp + lh);
                    }
                    if (hasJeanette && res.dmg > 0) {
                        u.hp = Math.min(u.maxHp, u.hp + Math.round(res.dmg * 0.08));
                        if (target.hp > 0 && Math.random() < 0.30) {
                            target.statuses.confused = 1;
                            addRunLog(`🩸 Huyết Mị (Jeanette) gây Hỗn Loạn lên ${target.name} — lượt địch sẽ tự bắn đồng bọn!`);
                        }
                    }

                    if (isHead) shakeBattleScreen();
                    showDmgPop(tIdx, `-${res.dmg}`, isCrit ? "is-crit" : "", isCrit ? "CRIT!" : "");
                    u.rage = Math.min(100, (u.rage || 0) + Math.round((isCrit ? 32 : 25) * rageGainMult));

                    // Hematophage — Seras (Kết liễu bằng súng lớn nổ lan 35% + hồi 20% HP & +35 Nộ)
                    if (res.killed && hasSeras && ["AR", "MG", "SG", "RF"].includes(u.wclass)) {
                        const splash = Math.max(120, Math.round(res.dmg * 0.35));
                        b.enemies.forEach((oe, oIdx) => {
                            if (oe.hp > 0) {
                                const sr = applyDamageToEnemy(oe, splash, { ignoreArmor: true });
                                showDmgPop(oIdx, `-${sr.dmg}`, "is-burn", "🩸 HUYẾT PHÁO!");
                            }
                        });
                        u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.20));
                        u.rage = Math.min(100, (u.rage || 0) + 35);
                        addRunLog(`🩸 Huyết Pháo (Seras) bùng nổ lan ${splash} sát thương & hồi 20% HP + 35 Nộ cho ${getUnitDisplayName(u)}!`);
                    }

                    if (res.killed && hasDineDash) {
                        const ddHeal = Math.round(u.maxHp * (dineDashV2 ? 0.12 : 0.06));
                        u.hp = Math.min(u.maxHp, u.hp + ddHeal);
                        if (dineDashV2) u.rage = Math.min(100, (u.rage || 0) + 15);
                    }
                    if (res.killed && hasRunPerk("grim_reapers_sprint")) {
                        u.rage = Math.min(100, u.rage + 40);
                    }
                    if (!turnAtkVoicePlayed && (isCrit || res.killed) && uVoice && uVoice.atk) {
                        turnAtkVoicePlayed = true;
                        playCombatVoice(uVoice.atk, { duckBgm: false });
                    }
                    renderViewport();
                    updatePartyCardsInPlace();
                    flashEnemyHit(tIdx);
                    addRunLog(`🔫 ${getUnitDisplayName(u)} bắn ${target.name} ${isHead ? "[ĐẦU/LÕI]" : "[THÂN]"}: -${res.dmg} HP${isCrit ? " (CRIT!)" : ""}!`);

                    // === HIỆU ỨNG MYSTERIOUS STRANGER (TẤT SÁT 9999 QUÁI / 35% MAX HP BOSS) ===
                    if (hasStranger && !strangerTriggeredThisTurn && target.hp > 0) {
                        let stChance = (hasRunPerk("mysterious_stranger") ? 0.12 * getPerkRankMult("mysterious_stranger") : 0.08)
                            + (hasRunPerk("friendly_help") ? 0.15 : 0);
                        if (hasWelrod) stChance *= 2;
                        if (lSyn >= 4) stChance *= 2;
                        if (Math.random() < Math.min(0.65, stChance)) {
                            strangerTriggeredThisTurn = true;
                            recordExpStats({ mysteriousStrangerProcs: 1 });
                            await sleep(200);
                            if (!activeRun || activeRun.token !== tok || !activeRun.battle) return;
                            playGunSfx("RF");
                            shakeBattleScreen();
                            if (target.isBoss) {
                                const bossTrue = target.hp < target.maxHp * 0.25 ? target.hp : Math.round(target.maxHp * 0.35);
                                target.hp = Math.max(0, target.hp - bossTrue);
                                showDmgPop(tIdx, `-${bossTrue}`, "is-crit", "🎩 STRANGER 35%!");
                                addRunLog(`🎩 MYSTERIOUS STRANGER xuất hiện từ bóng tối! Bào thẳng ${bossTrue} sát thương chuẩn lên Boss ${target.name}!`);
                            } else {
                                target.hp = 0;
                                showDmgPop(tIdx, "-9999", "is-crit", "🎩 MYSTERIOUS STRANGER!");
                                addRunLog(`🎩 MYSTERIOUS STRANGER nổ 1 phát .44 Magnum tất sát 9999 DMG hạ gục ${target.name}!`);
                            }
                            renderViewport();
                            flashEnemyHit(tIdx);
                        }
                    }

                    // === LOẠI C: TIN SOLDIER BẮN BỒI BURN CỦA LEWIS ===
                    if (lewisUnit && target.hp > 0 && b.lewisVolleyUsedThisTurn < maxLewisVolleys) {
                        b.lewisVolleyUsedThisTurn += 1;
                        await sleep(180);
                        if (!activeRun || activeRun.token !== tok || !activeRun.battle) return;
                        const tinDmgRaw = (lewisUnit.atk * (b.lewisVolleyBoostTurns > 0 ? 0.52 : 0.34) + 75) * (hasRunPerk("pyromaniac") ? 1.25 : 1);
                        const tinRes = applyDamageToEnemy(target, tinDmgRaw, { element: "Burn" });
                        target.statuses.burn = Math.max(target.statuses.burn, 2);
                        const tx = Math.min(86, getEnemyCenterPct(tIdx) + 12);
                        spawnBattleFx(`<div class="exp-tin-popup" style="left:${tx}%;top:28%;"><img src="assets/patrol/sprites/summon_lewis_toy.webp" alt="Tin Soldier"><span>TIN SOLDIER · BURN</span></div>`);
                        showDmgPop(tIdx, `-${tinRes.dmg}`, "is-burn", "BURN");
                        renderViewport();
                        flashEnemyHit(tIdx);
                        addRunLog(`🔥 Lính Chì Tin Soldier (Lewis) bắn bồi ${target.name}: -${tinRes.dmg} HP Burn!`);
                    }
                }

                // Glitch ⚡ Quá Tải Lõi tự rút 6% HP mỗi lượt bắn
                if (gl && gl.selfDotPct && u.hp > 0) {
                    u.hp = Math.max(1, u.hp - Math.round(u.maxHp * (gl.selfDotPct / 100)));
                }
                if (bb.regenPct && u.hp > 0) {
                    u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * (bb.regenPct / 100)));
                }

                updatePartyCardsInPlace();
                const targetShotMs = (b.speed === 2) ? 380 : 720;
                const remShotMs = Math.max(120, targetShotMs - (Date.now() - shotStartMs));
                const okShotWait = await waitAnimTimer(remShotMs, tok);
                if (!okShotWait || !activeRun || activeRun.token !== tok || !activeRun.battle) return;

                b.actingPartyIdx = -1;
                b.attackingPartyIdx = -1;
                syncPartyChibiAnimStates();

                if (checkBattleOutcome() === "WIN") {
                    handleBattleVictory();
                    return;
                }
                const okGapWait = await waitAnimTimer(b.speed === 2 ? 40 : 70, tok);
                if (!okGapWait || !activeRun || activeRun.token !== tok || !activeRun.battle) return;
            }
            if (!turnAtkVoicePlayed && firstAtkVoiceFallback) {
                playCombatVoice(firstAtkVoiceFallback, { duckBgm: false });
            }
            b.actingPartyIdx = -1;
            b.attackingPartyIdx = -1;
            renderPartyGrid2x3();

            // =====================================================================
            // V5.4e — PHA CHI VIỆN CHỦ ĐỘNG (SUPPORT & SUMMON ACTION PHASE)
            // Chạy tuần tự ngay sau 4 T-Doll chính & trước lượt địch (~360ms 1× / ~200ms 2×)
            // =====================================================================
            const curBattleNode = getNodeByOrder(activeRun.currentOrder);
            const nodeTierScale = 1 + (Math.max(1, Number((curBattleNode && curBattleNode.tier) || 1)) - 1) * 0.14;
            const aliveMainDolls = activeRun.party.filter((u) => u && !u.offline && u.hp > 0);
            const avgSquadAtk = aliveMainDolls.length
                ? Math.round(aliveMainDolls.reduce((s, u) => s + Number(u.atk || 260), 0) / aliveMainDolls.length)
                : Math.max(260, Math.round((activeRun.totalPower || 2400) * 0.12));
            const supStepMs = (b.speed === 2) ? 200 : 360;
            const hasAliveComp = Boolean(activeRun.companion && activeRun.companion.hp > 0);
            const hasAliveSummon = (b.activeSummons || []).some((s) => s && s.hp > 0);

            if (hasAliveComp || hasAliveSummon) {
                b.phase = "SUPPORT_TURN";
                renderViewport();
            }

            // 2. Ô #5 ĐỒNG HÀNH CHỦ ĐỘNG HÀNH ĐỘNG (DORO · DINERGATE · MECH PUPPET · DOGMEAT · ROBOT · THÚ)
            if (activeRun.companion && activeRun.companion.hp > 0) {
                const tIdx = ensureValidTargetIdx();
                if (tIdx >= 0) {
                    const target = b.enemies[tIdx];
                    const cid = activeRun.companion.id;
                    const compLv = activeRun.companion.level || 1;
                    const lvMult = Number(activeRun.companion.lvMult || getCompanionStatMult(compLv));
                    const cleanCompName = cleanGuestDisplayName(activeRun.companion.label.replace(/\s*\([^)]*\)/g, ""));
                    const roboMult = (hasRunPerk("robotics_expert") ? (1 + 0.24 * getPerkRankMult("robotics_expert")) : 1.0)
                        * (cSyn >= 2 ? 1.15 : 1.0)
                        * (cid === "comp_dogmeat" && hasRunPerk("animal_control") ? 1.25 : 1.0);

                    setSupportActingVisual("comp", true, { isGuestTdoll: false });

                    if (cid === "comp_doro") {
                        // DORO (Ô #5): Ném Cam Nổ (Doro Rush — 55% ATK TB đội × Lv.1-3 sát thương chuẩn + 25% Choáng/Hỗn Loạn)
                        // HOẶC tung trò meme buff +15% Crit & +8 Nộ cho 1 T-Doll ngẫu nhiên lượt tới!
                        const doMemeBuff = Boolean(b.turn > 1 && Math.random() < 0.30 && aliveMainDolls.length > 0);
                        if (doMemeBuff) {
                            const livingIdxs = activeRun.party
                                .map((u, idx) => ({ u, idx }))
                                .filter((x) => x.u && !x.u.offline && x.u.hp > 0);
                            const pickAlly = livingIdxs[Math.floor(Math.random() * livingIdxs.length)];
                            if (pickAlly) {
                                pickAlly.u.doroCritBonusTurns = Math.max(pickAlly.u.doroCritBonusTurns || 0, 1);
                                pickAlly.u.rage = Math.min(100, (pickAlly.u.rage || 0) + 8);
                                playUi("grid_optimal");
                                showSupportPopOnCard("comp", "🍊 DORO BUFF!", "is-buff");
                                showPartyPop(pickAlly.idx, "🍊 +15% CRIT · +8 NỘ", "is-buff");
                                updatePartyCardsInPlace();
                                addRunLog(`🍊 Doro tung trò meme tặng cam cho ${getUnitDisplayName(pickAlly.u)}: +15% Crit & +8 Nộ lượt tới!`);
                            }
                        } else {
                            const doroRaw = Math.max(120, Math.round(avgSquadAtk * 0.55 * lvMult * roboMult));
                            const res = applyDamageToEnemy(target, doroRaw, { ignoreArmor: true });
                            let ccTag = "";
                            if (target.hp > 0 && Math.random() < 0.25) {
                                if (Math.random() < 0.5) {
                                    target.statuses.stun = Math.max(target.statuses.stun || 0, 1);
                                    ccTag = " + ⚡ Choáng";
                                } else {
                                    target.statuses.confused = Math.max(target.statuses.confused || 0, 1);
                                    ccTag = " + 🌀 Hỗn Loạn";
                                }
                            }
                            playGunSfx("BOOM");
                            showTracer(tIdx);
                            renderViewport();
                            flashEnemyHit(tIdx);
                            showDmgPop(tIdx, `-${res.dmg}`, "is-crit", "🍊 DORO RUSH!");
                            addRunLog(`🍊 Doro ném Cam Nổ vào ${target.name}: -${res.dmg} sát thương chuẩn${ccTag}!`);
                        }
                    } else {
                        const isPrecisionLaser = cid === "auto_assaultron" || cid === "comp_ada" || cid === "dinergate_heavy";
                        const baseShred = cid === "dinergate_heavy" ? 0.35
                            : (isPrecisionLaser ? 0.25 : (cid === "auto_robobrain" ? 0.24 : (cid === "auto_eyebot" || cid === "comp_dogmeat" ? 0.22 : (cid === "gfl2_diner_mo" ? 0.20 : 0.14))));
                        const rawCompAtk = Math.max(activeRun.companion.atk + Math.round(110 * lvMult), Math.round(avgSquadAtk * 0.56 * lvMult)) * (isPrecisionLaser ? 1.15 : 1.0) * roboMult;
                        const res = applyDamageToEnemy(target, rawCompAtk, { armorShredPct: Math.min(0.55, baseShred * lvMult) });
                        playGunSfx(isPrecisionLaser ? "RF" : (cid === "comp_mech_puppet" || cid === "auto_securitron" ? "BOOM" : "SMG"));
                        showTracer(tIdx);
                        let extraFxNote = "";
                        let popTag = `LV.${compLv}`;
                        let popCls = "";

                        if (cid === "dinergate_heavy") {
                            target.statuses.shred = Math.max(target.statuses.shred || 0, 2);
                            target.atk = Math.max(30, Math.round(target.atk * 0.90));
                            popTag = "PHÁO TÍM!";
                            popCls = "is-corr";
                            extraFxNote = ` · Pháo Tím xuyên ${Math.min(55, Math.round(35 * lvMult))}% Giáp & đẩy lùi`;
                        } else if (cid === "dinergate_scout") {
                            popTag = "JR.~";
                            if (target.hp > 0) {
                                const r2 = applyDamageToEnemy(target, Math.round(rawCompAtk * 0.55), { armorShredPct: 0.10 });
                                showDmgPop(tIdx, `-${r2.dmg}`, "is-crit", "JR.~ ×2");
                                extraFxNote = ` · bắn bồi -${r2.dmg} & +${Math.round(12 * lvMult)}% V.A.T.S.`;
                            } else {
                                extraFxNote = ` · +${Math.round(12 * lvMult)}% V.A.T.S.`;
                            }
                        } else if (cid === "dinergate_banana") {
                            const rgAdd = Math.round(12 * lvMult);
                            const atkBoost = Math.round(18 * lvMult);
                            activeRun.party.forEach((u, pIdx) => {
                                if (u && !u.offline && u.hp > 0) {
                                    u.rage = Math.min(100, (u.rage || 0) + rgAdd);
                                    showPartyPop(pIdx, `+${rgAdd} NỘ`, "is-buff");
                                }
                            });
                            if (b.battleBuffs) b.battleBuffs.atkPct = Math.max(b.battleBuffs.atkPct || 0, atkBoost);
                            showSupportPopOnCard("comp", `🍌 +${atkBoost}% ATK`, "is-buff");
                            popTag = "🍌 LOA!";
                            if (target.hp > 0 && Math.random() < Math.min(0.60, 0.20 * lvMult)) {
                                target.statuses.stun = Math.max(target.statuses.stun || 0, 1);
                                extraFxNote = ` · Loa +${atkBoost}% ATK, +${rgAdd} Nộ & ⚡ Choáng`;
                            } else {
                                extraFxNote = ` · Loa +${atkBoost}% ATK & +${rgAdd} Nộ đội`;
                            }
                        } else if (cid === "comp_mech_puppet") {
                            const aoePct = 0.55 * lvMult;
                            b.enemies.forEach((oe, oIdx) => {
                                if (oIdx !== tIdx && oe && oe.hp > 0) {
                                    const rAoe = applyDamageToEnemy(oe, Math.round(rawCompAtk * aoePct), { armorShredPct: 0.10 });
                                    flashEnemyHit(oIdx);
                                    showDmgPop(oIdx, `-${rAoe.dmg}`, "", "KHỐI VUÔNG");
                                }
                            });
                            const shPct = 0.10 * lvMult;
                            activeRun.party.forEach((u, pIdx) => {
                                if (u && !u.offline && u.hp > 0) {
                                    u.shield = Math.min(u.maxShield, u.shield + Math.round(u.maxShield * shPct));
                                    showPartyPop(pIdx, `+${Math.round(shPct * 100)}% SHD`, "is-shield");
                                }
                            });
                            showSupportPopOnCard("comp", `🛡️ +${Math.round(shPct * 100)}% SHD`, "is-shield");
                            popTag = "ĐẤM AOE!";
                            extraFxNote = ` · AoE toàn địch & +${Math.round(shPct * 100)}% Khiên đội`;
                        } else if (cid === "comp_dogmeat") {
                            const cBonus = Math.round(6 * lvMult);
                            adjustRunCaps(cBonus);
                            if (target.hp > 0) target.statuses.bleed = Math.max(target.statuses.bleed || 0, 2);
                            showSupportPopOnCard("comp", `+${cBonus} CAPS`, "is-buff");
                            popTag = "🩸 CẮN!";
                            popCls = "is-burn";
                            extraFxNote = ` · phá 22% Giáp, Chảy Máu & +${cBonus} Caps`;
                        } else if (cid === "auto_mr_handy") {
                            const shPct = 0.15 * lvMult;
                            if (target.hp > 0) target.statuses.burn = Math.max(target.statuses.burn || 0, 1);
                            activeRun.party.forEach((u, pIdx) => {
                                if (u && !u.offline && u.hp > 0) {
                                    u.shield = Math.min(u.maxShield, u.shield + Math.round(u.maxShield * shPct));
                                    showPartyPop(pIdx, `+${Math.round(shPct * 100)}% SHD`, "is-shield");
                                }
                            });
                            showSupportPopOnCard("comp", `🛡️ +${Math.round(shPct * 100)}% SHD`, "is-shield");
                            extraFxNote = ` · phun lửa & +${Math.round(shPct * 100)}% Khiên đội`;
                        } else if (cid === "gfl2_support_scholar") {
                            const shPct = 0.12 * lvMult;
                            const rgAdd = Math.round(5 * lvMult);
                            activeRun.party.forEach((u) => {
                                if (u && !u.offline && u.hp > 0) {
                                    u.shield = Math.min(u.maxShield, u.shield + Math.round(u.maxShield * shPct));
                                    u.rage = Math.min(100, (u.rage || 0) + rgAdd);
                                }
                            });
                            showSupportPopOnCard("comp", `🛡️+${Math.round(shPct * 100)}% · +${rgAdd} NỘ`, "is-shield");
                            extraFxNote = ` · +${Math.round(shPct * 100)}% Khiên & +${rgAdd} Nộ`;
                        } else if (cid === "auto_protectron" || cid === "auto_sentry") {
                            const shPct = 0.10 * lvMult;
                            activeRun.party.forEach((u, pIdx) => {
                                if (u && !u.offline && u.hp > 0 && u.isFrontLine) {
                                    u.shield = Math.min(u.maxShield, u.shield + Math.round(u.maxShield * shPct));
                                    showPartyPop(pIdx, `+${Math.round(shPct * 100)}% SHD`, "is-shield");
                                }
                            });
                            showSupportPopOnCard("comp", `🛡️ +${Math.round(shPct * 100)}% TIỀN`, "is-shield");
                            extraFxNote = ` · +${Math.round(shPct * 100)}% Khiên Tiền Tuyến`;
                        } else if (cid === "auto_eyebot" || cid === "auto_robobrain") {
                            const rgAdd = Math.round(4 * lvMult);
                            activeRun.party.forEach((u) => { if (u && !u.offline && u.hp > 0) u.rage = Math.min(100, (u.rage || 0) + rgAdd); });
                            showSupportPopOnCard("comp", `⚡ +${rgAdd} NỘ`, "is-buff");
                            extraFxNote = ` · phá Giáp & +${rgAdd} Nộ đội`;
                        } else if (cid === "auto_securitron" || cid === "comp_ursula") {
                            const splashPct = (cid === "comp_ursula" ? 0.30 : 0.26) * lvMult;
                            b.enemies.forEach((oe, oIdx) => {
                                if (oIdx !== tIdx && oe && oe.hp > 0) {
                                    const rSp = applyDamageToEnemy(oe, Math.round(rawCompAtk * splashPct), { armorShredPct: 0.08 });
                                    flashEnemyHit(oIdx);
                                    showDmgPop(oIdx, `-${rSp.dmg}`, "", "LAN");
                                }
                            });
                            extraFxNote = ` · đánh lan ${Math.round(splashPct * 100)}%`;
                        } else if (/^temp_/.test(cid)) {
                            if (target.hp > 0) target.statuses.bleed = Math.max(target.statuses.bleed || 0, 2);
                            popTag = "🐾 VỒ!";
                            popCls = "is-burn";
                            extraFxNote = " · xé giáp & Chảy Máu";
                        } else if (isPrecisionLaser) {
                            popTag = "LASER!";
                            popCls = "is-crit";
                            extraFxNote = " · tia Laser xuyên 25% Giáp";
                        }

                        renderViewport();
                        flashEnemyHit(tIdx);
                        showDmgPop(tIdx, `-${res.dmg}`, popCls, popTag);
                        updatePartyCardsInPlace();
                        addRunLog(`🤖 ${cleanCompName} đánh ${target.name}: -${res.dmg} HP${extraFxNote}!`);
                    }

                    const okCompWait = await waitAnimTimer(supStepMs, tok);
                    if (!okCompWait || !activeRun || activeRun.token !== tok || !activeRun.battle) return;
                    setSupportActingVisual("comp", false, { isGuestTdoll: false });

                    if (checkBattleOutcome() === "WIN") {
                        handleBattleVictory();
                        return;
                    }
                }
            }

            // 3. Ô #6 TOÀN BỘ KHÁCH MỜI (GUEST T-DOLL / DINERGATE / THÚ) & TRIỆU HỒI ULTI (ARIOS / MIRAGE / CONSTRUCT) CHỦ ĐỘNG HÀNH ĐỘNG
            for (let sIdx = 0; sIdx < (b.activeSummons || []).length; sIdx++) {
                if (!activeRun || activeRun.token !== tok || !activeRun.battle) return;
                const sm = b.activeSummons[sIdx];
                if (!sm || sm.hp <= 0) continue;
                const tIdx = ensureValidTargetIdx();
                if (tIdx < 0) break;

                const supKey = `sum_${sIdx}`;
                const cleanSmName = cleanGuestDisplayName(sm.unitName || sm.ownerName || "Chi Viện");
                const isGuest = sm.summonType === "guest_slot6";
                const isGuestTdoll = Boolean(isGuest && sm.isGuestTdoll);

                setSupportActingVisual(supKey, true, { isGuestTdoll, dollId: sm.ownerDollId });

                if (isGuest) {
                    const target = b.enemies[tIdx];
                    const aId = String(sm.allyId || "");
                    const dId = String(sm.ownerDollId || "");
                    const guestBaseRaw = Math.max(sm.atk || 260, Math.round(avgSquadAtk * 0.62 * nodeTierScale));

                    if (aId === "dinergate_heavy") {
                        const res = applyDamageToEnemy(target, Math.round(guestBaseRaw * 1.12), { armorShredPct: 0.35 });
                        target.statuses.shred = Math.max(target.statuses.shred || 0, 2);
                        target.atk = Math.max(30, Math.round(target.atk * 0.90));
                        playGunSfx("RF");
                        showTracer(tIdx);
                        renderViewport();
                        flashEnemyHit(tIdx);
                        showDmgPop(tIdx, `-${res.dmg}`, "is-corr", "PHÁO TÍM!");
                        addRunLog(`🤖 ${cleanSmName} bắn Pháo Tím vào ${target.name}: -${res.dmg} HP · xuyên 35% Giáp!`);
                    } else if (aId === "dinergate_scout") {
                        const r1 = applyDamageToEnemy(target, Math.round(guestBaseRaw * 0.78), { armorShredPct: 0.14 });
                        let totalD = r1.dmg;
                        playGunSfx("SMG");
                        showTracer(tIdx);
                        showDmgPop(tIdx, `-${r1.dmg}`, "", "JR.~");
                        if (target.hp > 0) {
                            const r2 = applyDamageToEnemy(target, Math.round(guestBaseRaw * 0.55), { armorShredPct: 0.10 });
                            totalD += r2.dmg;
                            showDmgPop(tIdx, `-${r2.dmg}`, "is-crit", "JR.~ ×2");
                        }
                        renderViewport();
                        flashEnemyHit(tIdx);
                        addRunLog(`🤖 ${cleanSmName} bắn bồi 2 phát vào ${target.name}: -${totalD} HP!`);
                    } else if (aId === "dinergate_banana") {
                        const res = applyDamageToEnemy(target, Math.round(guestBaseRaw * 0.72), { armorShredPct: 0.12 });
                        activeRun.party.forEach((u, pIdx) => {
                            if (u && !u.offline && u.hp > 0) {
                                u.rage = Math.min(100, (u.rage || 0) + 12);
                                showPartyPop(pIdx, "+12 NỘ", "is-buff");
                            }
                        });
                        if (b.battleBuffs) b.battleBuffs.atkPct = Math.max(b.battleBuffs.atkPct || 0, 18);
                        if (target.hp > 0 && Math.random() < 0.20) target.statuses.stun = Math.max(target.statuses.stun || 0, 1);
                        playUi("grid_optimal");
                        showSupportPopOnCard(supKey, "🍌 +18% ATK", "is-buff");
                        renderViewport();
                        flashEnemyHit(tIdx);
                        showDmgPop(tIdx, `-${res.dmg}`, "", "🍌 LOA!");
                        updatePartyCardsInPlace();
                        addRunLog(`🍌 ${cleanSmName} hét loa +18% ATK & +12 Nộ đội, gây -${res.dmg} HP lên ${target.name}!`);
                    } else if (aId === "comp_dogmeat" || /^temp_/.test(aId)) {
                        const res = applyDamageToEnemy(target, Math.round(guestBaseRaw * 0.95), { armorShredPct: 0.22 });
                        if (target.hp > 0) target.statuses.bleed = Math.max(target.statuses.bleed || 0, 2);
                        if (aId === "comp_dogmeat") adjustRunCaps(6);
                        playGunSfx("SG");
                        renderViewport();
                        flashEnemyHit(tIdx);
                        showDmgPop(tIdx, `-${res.dmg}`, "is-burn", "🩸 CẮN!");
                        addRunLog(`🐾 ${cleanSmName} cắn xé ${target.name}: -${res.dmg} HP · Chảy Máu${aId === "comp_dogmeat" ? " & +6 Caps" : ""}!`);
                    } else if (dId === "gfl2_mechty" || /mechty/i.test(cleanSmName)) {
                        const res = applyDamageToEnemy(target, Math.round(guestBaseRaw * 1.15), { element: "Corrosion", armorShredPct: 0.18 });
                        if (target.hp > 0) target.statuses.toxic = Math.max(target.statuses.toxic || 0, 2);
                        playGunSfx("AR");
                        showTracer(tIdx);
                        renderViewport();
                        flashEnemyHit(tIdx);
                        showDmgPop(tIdx, `-${res.dmg}`, "is-corr", "MECHTY BURST!");
                        addRunLog(`☣️ ${cleanSmName} xả Burst Ăn Mòn vào ${target.name}: -${res.dmg} HP & Sương Độc!`);
                    } else if (dId === "doll_voymastina" || /voymastina/i.test(cleanSmName)) {
                        const res = applyDamageToEnemy(target, Math.round(guestBaseRaw * 1.18), { element: "Physical", armorShredPct: 0.30 });
                        target.statuses.shred = Math.max(target.statuses.shred || 0, 2);
                        playGunSfx("AR");
                        showTracer(tIdx);
                        renderViewport();
                        flashEnemyHit(tIdx);
                        showDmgPop(tIdx, `-${res.dmg}`, "is-crit", "XUYÊN 30% GIÁP!");
                        addRunLog(`💥 ${cleanSmName} đấm xuyên 30% Giáp ${target.name}: -${res.dmg} HP!`);
                    } else if (dId === "gfl2_springfield" || /springfield/i.test(cleanSmName)) {
                        const res = applyDamageToEnemy(target, Math.round(guestBaseRaw * 1.05), { element: "Hydro", armorShredPct: 0.20 });
                        const lowest = activeRun.party
                            .map((u, idx) => ({ u, idx, ratio: u && !u.offline && u.hp > 0 ? (u.hp / Math.max(1, u.maxHp)) : 9 }))
                            .filter((x) => x.ratio < 9)
                            .sort((a, z) => a.ratio - z.ratio)[0];
                        let healTxt = "";
                        if (lowest) {
                            const hAmt = Math.round(lowest.u.maxHp * 0.06);
                            lowest.u.hp = Math.min(lowest.u.maxHp, lowest.u.hp + hAmt);
                            showPartyPop(lowest.idx, `+${hAmt} HP`, "is-heal");
                            healTxt = ` & hồi +${hAmt} HP cho ${getUnitDisplayName(lowest.u)}`;
                        }
                        playGunSfx("RF");
                        showTracer(tIdx);
                        renderViewport();
                        flashEnemyHit(tIdx);
                        showDmgPop(tIdx, `-${res.dmg}`, "is-crit", "BẮN TỈA!");
                        updatePartyCardsInPlace();
                        addRunLog(`🎯 ${cleanSmName} bắn tỉa ${target.name}: -${res.dmg} HP${healTxt}!`);
                    } else if (dId === "gfl2_klukai" || /klukai/i.test(cleanSmName)) {
                        const res = applyDamageToEnemy(target, Math.round(guestBaseRaw * 1.15), { element: "Corrosion", armorShredPct: 0.22 });
                        if (target.hp > 0) target.statuses.toxic = Math.max(target.statuses.toxic || 0, 2);
                        playGunSfx("AR");
                        showTracer(tIdx);
                        renderViewport();
                        flashEnemyHit(tIdx);
                        showDmgPop(tIdx, `-${res.dmg}`, "is-corr", "KLUKAI!");
                        addRunLog(`☣️ ${cleanSmName} bắn loạt Ăn Mòn vào ${target.name}: -${res.dmg} HP!`);
                    } else {
                        const el = sm.element || "Physical";
                        const res = applyDamageToEnemy(target, guestBaseRaw, { element: el, armorShredPct: 0.20 });
                        playGunSfx(sm.wclass || "AR");
                        showTracer(tIdx);
                        renderViewport();
                        flashEnemyHit(tIdx);
                        showDmgPop(tIdx, `-${res.dmg}`, el === "Corrosion" ? "is-corr" : (el === "Burn" ? "is-burn" : ""), cleanSmName.toUpperCase().slice(0, 12));
                        addRunLog(`🤝 ${cleanSmName} xả đạn vào ${target.name}: -${res.dmg} HP!`);
                    }
                } else if (sm.ownerDollId === "doll_florence" || /arios/i.test(cleanSmName)) {
                    // ARIOS (Florence): Giữ TAUNT + đánh phụ + hồi nhẹ 6% HP cho T-Doll thấp máu nhất!
                    const target = b.enemies[tIdx];
                    const res = applyDamageToEnemy(target, Math.round(Math.max(sm.atk, avgSquadAtk * 0.48)), { armorShredPct: 0.12 });
                    const lowest = activeRun.party
                        .map((u, idx) => ({ u, idx, ratio: u && !u.offline && u.hp > 0 ? (u.hp / Math.max(1, u.maxHp)) : 9 }))
                        .filter((x) => x.ratio < 9)
                        .sort((a, z) => a.ratio - z.ratio)[0];
                    let healNote = "";
                    if (lowest) {
                        const hAmt = Math.round(lowest.u.maxHp * 0.06);
                        lowest.u.hp = Math.min(lowest.u.maxHp, lowest.u.hp + hAmt);
                        showPartyPop(lowest.idx, `💚 +${hAmt} HP`, "is-heal");
                        showSupportPopOnCard(supKey, `💚 +${hAmt} HP`, "is-heal");
                        healNote = ` & hồi +${hAmt} HP cho ${getUnitDisplayName(lowest.u)}`;
                    }
                    playGunSfx("SG");
                    renderViewport();
                    flashEnemyHit(tIdx);
                    showDmgPop(tIdx, `-${res.dmg}`, "", "ARIOS");
                    updatePartyCardsInPlace();
                    addRunLog(`🛡️ Arios tấn công ${target.name} (-${res.dmg} HP)${healNote}!`);
                } else if (sm.isHolo || /mirage/i.test(cleanSmName)) {
                    // MIRAGE CLONE (Lainie): Giữ TAUNT + bắn bồi Vật Lý thật mỗi lượt
                    const target = b.enemies[tIdx];
                    const res = applyDamageToEnemy(target, Math.round(Math.max(sm.atk, avgSquadAtk * 0.52)), { element: "Physical", armorShredPct: 0.10 });
                    playGunSfx("SMG");
                    showTracer(tIdx);
                    renderViewport();
                    flashEnemyHit(tIdx);
                    showDmgPop(tIdx, `-${res.dmg}`, "", "MIRAGE!");
                    addRunLog(`💠 Mirage Clone bắn bồi Vật Lý vào ${target.name}: -${res.dmg} HP!`);
                } else if (sm.isConstruct || sm.ownerDollId === "gfl2_papasha" || sm.ownerDollId === "doll_balthilde" || /construct|turret|warden/i.test(cleanSmName)) {
                    // CONSTRUCT / TURRET (Balthilde / Papasha): Bắn địch đầu hàng + gắn debuff +15% DMG nhận vào
                    const frontIdx = b.enemies.findIndex((e) => e && e.hp > 0);
                    const fIdx = frontIdx >= 0 ? frontIdx : tIdx;
                    const frontTarget = b.enemies[fIdx];
                    const res = applyDamageToEnemy(frontTarget, Math.round(Math.max(sm.atk, avgSquadAtk * 0.54)), { armorShredPct: 0.22 });
                    if (frontTarget.hp > 0) frontTarget.statuses.vuln = Math.max(frontTarget.statuses.vuln || 0, 2);
                    playGunSfx("MG");
                    showTracer(fIdx);
                    renderViewport();
                    flashEnemyHit(fIdx);
                    showDmgPop(fIdx, `-${res.dmg}`, "is-corr", "+15% DMG!");
                    addRunLog(`⚙️ ${cleanSmName} bắn ${frontTarget.name} (-${res.dmg} HP) & gắn dấu +15% DMG nhận!`);
                } else {
                    const target = b.enemies[tIdx];
                    const res = applyDamageToEnemy(target, Math.max(sm.atk, Math.round(avgSquadAtk * 0.50)), { armorShredPct: 0.15 });
                    playGunSfx("AR");
                    showTracer(tIdx);
                    renderViewport();
                    flashEnemyHit(tIdx);
                    showDmgPop(tIdx, `-${res.dmg}`, "is-corr", sm.shortTab.toUpperCase());
                    addRunLog(`✦ ${cleanSmName} tấn công ${target.name}: -${res.dmg} HP!`);
                }

                const okSumWait = await waitAnimTimer(supStepMs, tok);
                if (!okSumWait || !activeRun || activeRun.token !== tok || !activeRun.battle) return;
                setSupportActingVisual(supKey, false, { isGuestTdoll, dollId: sm.ownerDollId });

                if (checkBattleOutcome() === "WIN") {
                    handleBattleVictory();
                    return;
                }
            }

            // === HIỆU ỨNG PERK ALT DIO: IMPLANT GRX — ZA WARUDO! (DỪNG THỜI GIAN ĐỊCH 1 LƯỢT, PHE TA BẮN 2 LƯỢT LIÊN TIẾP!) ===
            if (hasRunPerk("implant_grx_dio") && (b.turn % 3 === 1)) {
                spawnBattleFx(`<div class="exp-zawarudo-banner">⏳ ZA WARUDO! THỜI GIAN DỪNG LẠI — PHE TA BẮN THÊM 1 LƯỢT!</div>`);
                addRunLog("⏳ Implant GRX — ZA WARUDO! Toàn bộ kẻ địch đóng băng 1 lượt — đội Elmo được khai hỏa liên tiếp!");
                await sleep(520);
            } else {
                // 4. ENEMY_TURN — ĐỊCH HÀNH ĐỘNG & PHÁT GIỌNG DMG KHI TRÚNG ĐÒN NẶNG (COOLDOWN >= 1.8s)
                b.phase = "ENEMY_TURN";
                renderOverlayAll();
                await sleep(220);

                const constructAlive = (b.activeSummons || []).find((s) => s.hp > 0 && s.dmgReduce > 0);
                const teamDmgReduce = (constructAlive ? (1 - constructAlive.dmgReduce) : 1.0)
                    * (tb.med_x > 0 ? (dtV2 ? 0.64 : 0.70) : 1.0)
                    * (tb.jet > 0 ? 0.85 : 1.0)
                    * (eSyn >= 4 ? 0.85 : 1.0)
                    * (hasRunPerk("tough_guy") ? 0.85 : 1.0)
                    * (1 - Math.min(0.4, (bb.dmgReducePct || 0) / 100));
                const dodgeChance = (tb.jet > 0 ? (dtV2 ? 0.24 : 0.20) : 0)
                    + (aSyn >= 4 ? 0.20 : (aSyn >= 2 ? 0.10 : 0))
                    + ((bb.dodgePct || 0) / 100)
                    + ((hasMavis && activeRun.radstorm) ? 0.25 : 0);

                for (let eIdx = 0; eIdx < b.enemies.length; eIdx++) {
                    if (!activeRun || activeRun.token !== tok || !activeRun.battle) return;
                    const e = b.enemies[eIdx];
                    if (e.hp <= 0) continue;

                    if (e.statuses.stun > 0) {
                        e.statuses.stun -= 1;
                        showDmgPop(eIdx, "CHOÁNG!", "is-miss");
                        addRunLog(`⚡ ${e.name} đang bị Choáng — bỏ qua lượt tấn công!`);
                        await sleep(260);
                        continue;
                    }

                    // Hematophage Jeanette — Hỗn Loạn khiến địch tự bắn đồng bọn!
                    if (e.statuses.confused > 0) {
                        e.statuses.confused -= 1;
                        const otherAlive = b.enemies.map((oe, oi) => ({ oe, oi })).filter((x) => x.oi !== eIdx && x.oe.hp > 0);
                        const selfTarget = otherAlive.length ? otherAlive[Math.floor(Math.random() * otherAlive.length)] : { oe: e, oi: eIdx };
                        const ffDmg = Math.max(90, Math.round(e.atk * 1.1));
                        selfTarget.oe.hp = Math.max(0, selfTarget.oe.hp - ffDmg);
                        renderViewport();
                        flashEnemyHit(selfTarget.oi);
                        showDmgPop(selfTarget.oi, `-${ffDmg}`, "is-corr", "🩸 HỖN LOẠN!");
                        addRunLog(`🩸 ${e.name} bị Huyết Mị Hỗn Loạn tự bắn vào ${selfTarget.oe.name}: -${ffDmg} HP!`);
                        await sleep(280);
                        if (checkBattleOutcome() === "WIN") { handleBattleVictory(); return; }
                        continue;
                    }

                    const tauntSummon = (b.activeSummons || []).find((s) => s.hp > 0 && s.taunt && s.counter)
                        || (b.activeSummons || []).find((s) => s.hp > 0 && s.taunt);
                    const otherSummon = (b.activeSummons || []).find((s) => s.hp > 0 && s.isHolo && s !== tauntSummon);
                    const frontAllies = activeRun.party.map((u, idx) => ({ u, idx })).filter((x) => !x.u.offline && x.u.hp > 0 && x.u.isFrontLine);
                    const backAllies = activeRun.party.map((u, idx) => ({ u, idx })).filter((x) => !x.u.offline && x.u.hp > 0 && !x.u.isFrontLine);

                    const cardEl = document.querySelector(`.exp-enemy-card[data-enemy-idx="${eIdx}"]`);
                    if (cardEl) { cardEl.classList.add("is-lunge"); setTimeout(() => cardEl.classList.remove("is-lunge"), 320); }

                    const rawEnemyDmg = Math.max(45, Math.round(e.atk * (0.88 + Math.random() * 0.24) * teamDmgReduce));

                    if (tauntSummon) {
                        const tSumIdx = (b.activeSummons || []).indexOf(tauntSummon);
                        tauntSummon.hp = Math.max(0, tauntSummon.hp - rawEnemyDmg);
                        updateSupportCardsInPlace();
                        addRunLog(`🛡️ ${e.name} đánh vào ${tauntSummon.unitName} [TAUNT]: -${rawEnemyDmg} HP!`);
                        if (tauntSummon.hp > 0 && tauntSummon.counter) {
                            const aKey = `sum_${tSumIdx}`;
                            setSupportActingVisual(aKey, true, { isGuestTdoll: false });
                            const ctr = applyDamageToEnemy(e, Math.round(Math.max(tauntSummon.atk, avgSquadAtk * 0.52) * 0.95), {});
                            playGunSfx("SG");
                            renderViewport();
                            flashEnemyHit(eIdx);
                            showDmgPop(eIdx, `-${ctr.dmg}`, "is-crit", "⚡ PHẢN KÍCH!");
                            showSupportPopOnCard(aKey, "⚡ PHẢN KÍCH!", "is-buff");
                            addRunLog(`⚡ Arios lập tức Phản Kích ${e.name}: -${ctr.dmg} HP!`);
                            const okCtr = await waitAnimTimer(b.speed === 2 ? 180 : 280, tok);
                            if (!okCtr || !activeRun || activeRun.token !== tok || !activeRun.battle) return;
                            setSupportActingVisual(aKey, false, { isGuestTdoll: false });
                        }
                    } else if (otherSummon && Math.random() < 0.55) {
                        otherSummon.hp = Math.max(0, otherSummon.hp - rawEnemyDmg);
                        updateSupportCardsInPlace();
                        addRunLog(`💠 ${e.name} bắn trúng ${otherSummon.unitName} (Hologram): -${rawEnemyDmg} HP!`);
                    } else {
                        const targetPool = frontAllies.length ? frontAllies : backAllies;
                        if (!targetPool.length) break;
                        const chosen = targetPool[Math.floor(Math.random() * targetPool.length)];
                        const u = chosen.u;

                        if (dodgeChance > 0 && Math.random() < Math.min(0.55, dodgeChance)) {
                            addRunLog(`💨 ${getUnitDisplayName(u)} né gọn đòn tấn công của ${e.name}!`);
                            await sleep(220);
                            continue;
                        }

                        const gl = getActiveGlitchesForUnit(u);
                        const glDefPen = (gl && gl.defPenaltyPct) ? (1 - gl.defPenaltyPct / 100) : 1.0;
                        const defCut = Math.min(0.42, ((u.def || 180) * glDefPen) / 1400);
                        let rem = Math.max(35, Math.round(rawEnemyDmg * (1 - defCut)));
                        const hpBefore = u.hp;
                        if (u.shield > 0) {
                            const absorb = Math.min(u.shield, rem);
                            u.shield -= absorb;
                            rem -= absorb;
                        }
                        if (rem > 0) u.hp = Math.max(0, u.hp - rem);
                        if (u.hp <= 0) {
                            u.hp = 0;
                            u.offline = true;
                            addRunLog(`⚠️ ${getUnitDisplayName(u)} rơi vào trạng thái NEURAL OFFLINE! (Cần Bộ Kích Lõi / Shop / Glitch Reboot)`);
                        } else {
                            const piezoAdd = (activeRun.runBuffs && activeRun.runBuffs.piezonucleic_armor) ? 15 : 0;
                            u.rage = Math.min(100, (u.rage || 0) + 14 + piezoAdd);
                        }
                        b.hitPartyIdx = chosen.idx;

                        const actualHpLoss = hpBefore - u.hp;
                        const nowMs = Date.now();
                        if ((actualHpLoss >= u.maxHp * 0.18 || u.hp < u.maxHp * 0.5) && (nowMs - lastDmgVoiceMs >= 1800)) {
                            const dv = getUnitVoiceEntry(u);
                            if (dv && dv.dmg) {
                                lastDmgVoiceMs = nowMs;
                                playCombatVoice(dv.dmg, { duckBgm: false });
                            }
                        }

                        addRunLog(`💥 ${e.name} tấn công ${getUnitDisplayName(u)} (${u.lineRole}): -${rawEnemyDmg} sát thương!`);
                        if (!u.offline && u.dollId === "doll_florence") {
                            const ariosIdx = (b.activeSummons || []).findIndex((s) => s.hp > 0 && s.counter);
                            if (ariosIdx >= 0) {
                                const arios = b.activeSummons[ariosIdx];
                                const aKey = `sum_${ariosIdx}`;
                                setSupportActingVisual(aKey, true, { isGuestTdoll: false });
                                const ctr = applyDamageToEnemy(e, Math.round(Math.max(arios.atk, avgSquadAtk * 0.52) * 0.95), {});
                                playGunSfx("SG");
                                renderViewport();
                                flashEnemyHit(eIdx);
                                showDmgPop(eIdx, `-${ctr.dmg}`, "is-crit", "⚡ PHẢN KÍCH!");
                                showSupportPopOnCard(aKey, "⚡ PHẢN KÍCH!", "is-buff");
                                addRunLog(`⚡ Arios bảo vệ Florence, phản kích ${e.name}: -${ctr.dmg} HP!`);
                                const okCtr2 = await waitAnimTimer(b.speed === 2 ? 180 : 280, tok);
                                if (!okCtr2 || !activeRun || activeRun.token !== tok || !activeRun.battle) return;
                                setSupportActingVisual(aKey, false, { isGuestTdoll: false });
                            }
                        }
                    }

                    renderViewport();
                    renderPartyGrid2x3();
                    await sleep(320);
                    b.hitPartyIdx = -1;

                    const midOut = checkBattleOutcome();
                    if (midOut === "WIN") { handleBattleVictory(); return; }
                    if (midOut === "LOSE") { handleBattleDefeat(); return; }
                }
            }

            // 5. XỬ LÝ RÚT MÁU SƯƠNG ĐỘC / CHÁY CUỐI LƯỢT
            let hadDot = false;
            b.enemies.forEach((e, eIdx) => {
                if (e.hp <= 0) return;
                if (e.statuses.burn > 0) {
                    const dmg = Math.max(45, Math.round(e.maxHp * 0.08));
                    e.hp = Math.max(0, e.hp - dmg);
                    e.statuses.burn -= 1;
                    showDmgPop(eIdx, `-${dmg}`, "is-burn", "CHÁY");
                    hadDot = true;
                }
                if (e.hp > 0 && e.statuses.toxic > 0) {
                    const dmg = Math.max(55, Math.round(e.maxHp * 0.09));
                    e.hp = Math.max(0, e.hp - dmg);
                    e.statuses.toxic -= 1;
                    showDmgPop(eIdx, `-${dmg}`, "is-corr", "ĐỘC");
                    hadDot = true;
                }
                if (e.hp > 0 && e.statuses.bleed > 0) {
                    const dmg = Math.max(40, Math.round(e.maxHp * 0.07));
                    e.hp = Math.max(0, e.hp - dmg);
                    e.statuses.bleed -= 1;
                    showDmgPop(eIdx, `-${dmg}`, "is-burn", "🩸 CHẢY MÁU");
                    hadDot = true;
                }
                if (e.statuses.shred > 0) e.statuses.shred -= 1;
                if (e.statuses.vuln > 0) e.statuses.vuln -= 1;
            });
            if (hadDot) {
                renderViewport();
                await sleep(240);
                if (checkBattleOutcome() === "WIN") { handleBattleVictory(); return; }
            }

            // 6. GIẢM LƯỢT BUFF CAMP & SANG LƯỢT MỚI PLAYER_TURN
            if (activeRun.teamBuffs) {
                if (activeRun.teamBuffs.psycho > 0) activeRun.teamBuffs.psycho -= 1;
                if (activeRun.teamBuffs.jet > 0) activeRun.teamBuffs.jet -= 1;
                if (activeRun.teamBuffs.med_x > 0) activeRun.teamBuffs.med_x -= 1;
            }
            if (b.lewisVolleyBoostTurns > 0) b.lewisVolleyBoostTurns -= 1;
            b.lewisVolleyUsedThisTurn = 0;
            b.usedItemThisTurn = false;
            b.turn += 1;
            b.phase = "PLAYER_TURN";
            ensureValidTargetIdx();
        } finally {
            if (activeRun && activeRun.token === tok) {
                activeRun.isResolvingAction = false;
                if (activeRun.battle) {
                    activeRun.battle.actingPartyIdx = -1;
                    activeRun.battle.attackingPartyIdx = -1;
                    activeRun.battle.ultiCastingIdx = -1;
                    activeRun.battle.actingSupportKey = "";
                    activeRun.battle.hitPartyIdx = -1;
                }
                resetAllSupportActingVisuals();
                if (activeRun.screen === "BATTLE") renderOverlayAll();
                else syncPartyChibiAnimStates({ forceIdle: true });
            }
        }

        if (activeRun && activeRun.token === tok && activeRun.screen === "BATTLE" && activeRun.battle && activeRun.battle.autoMode) {
            runAutoLoop(tok);
        }
    }

    async function runAutoLoop(tok) {
        while (activeRun && activeRun.token === tok && activeRun.screen === "BATTLE" && activeRun.battle && activeRun.battle.autoMode) {
            if (activeRun.isResolvingAction || activeRun.battle.phase !== "PLAYER_TURN") {
                await sleep(160);
                continue;
            }
            const b = activeRun.battle;
            ensureValidTargetIdx();
            b.vatsPart = getHeadHitChance() >= 76 ? "head" : "body";
            // Kiểm tra sẵn sàng Ultimate bằng hàm động getUltCost(u) (50% cho ✨ Dorothy, 100% bình thường!)
            const readyIdx = activeRun.party.findIndex((u) => u && u.hp > 0 && (u.rage || 0) >= getUltCost(u));
            if (readyIdx >= 0) {
                await castImmediateUltimate(readyIdx);
                await sleep(140);
                continue;
            }
            await executeCombatTurn();
            await sleep(150);
        }
    }

    // =========================================================================
    // 7. RENDER TOP BAR, BẢNG 2×3 PHẢI (100% ICON CHIBI), THANH ĐÁY & VIEWPORT
    // =========================================================================
    function renderTopBar() {
        if (!activeRun) return;
        const node = getNodeByOrder(activeRun.currentOrder);
        const ov = document.getElementById("expeditionOverlay");
        const locEl = document.getElementById("expTopLoc");
        const tierEl = document.getElementById("expTopTier");
        const pinEl = document.getElementById("expPinPill");
        const capsEl = document.getElementById("expCapsPill");
        const clrEl = document.getElementById("expClearedPill");
        const perkTopEl = document.getElementById("expPerkTopPill");
        const extBtn = document.getElementById("expExtractBtn");

        if (ov) {
            ov.classList.toggle("is-radstorm", Boolean(activeRun.radstorm));
            ov.dataset.screen = String(activeRun.screen || "MAP").toLowerCase();
        }
        if (locEl && node) locEl.textContent = `#${String(node.order).padStart(2, "0")} ${node.name}`;
        if (tierEl && node) tierEl.textContent = `${node.tierShort} · ×${Number(node.rewardMult || 1).toFixed(1)}`;
        if (pinEl) {
            pinEl.classList.toggle("is-radstorm", Boolean(activeRun.radstorm));
            pinEl.innerHTML = activeRun.radstorm
                ? `☢️ <strong>RADSTORM ×2</strong>`
                : `⚡ PIN: <strong>${Math.max(0, Math.round(activeRun.fusionCore || 0))}%</strong>`;
        }
        if (capsEl) capsEl.innerHTML = `🟡 CAPS: <strong>${Math.max(0, Math.round(activeRun.runCaps || 0))}</strong>`;
        if (clrEl) clrEl.textContent = `ĐÃ QUÉT: ${activeRun.clearedNonBaseOrderList.length}`;
        if (perkTopEl) {
            const pSlotTop = getPerkSlotUsage();
            perkTopEl.classList.toggle("is-full", Boolean(pSlotTop.isFull));
            perkTopEl.innerHTML = `PERK <strong>${pSlotTop.used}/${pSlotTop.max}</strong>`;
        }
        if (extBtn) {
            const hideExt = activeRun.screen === "EXTRACT" || activeRun.screen === "BATTLE" || activeRun.screen === "REWARD" || activeRun.screen === "DEFEAT" || activeRun.screen === "MULTI_WAVE_DECIDE";
            extBtn.style.display = hideExt ? "none" : "inline-flex";
        }
    }

    function renderBottomLog() {
        const box = document.getElementById("expLogBox");
        if (!box || !activeRun) return;
        const tail = activeRun.logs.slice(-2);
        box.innerHTML = tail.map((line, idx) => (
            `<div class="exp-log-line ${idx === tail.length - 1 ? "latest" : ""}" title="${esc(line)}">${esc(line)}</div>`
        )).join("");
        box.scrollTop = box.scrollHeight;
    }

    function syncBottomControls() {
        if (!activeRun) return;
        const navPad = document.getElementById("expNavPad");
        const battleCtrl = document.getElementById("expBattleCtrl");
        const campBtn = document.getElementById("expCampBtn");
        const mapBtn = document.getElementById("expMapBtn");

        const inBattle = activeRun.screen === "BATTLE" && Boolean(activeRun.battle);
        if (navPad) navPad.style.display = inBattle ? "none" : "inline-flex";
        if (battleCtrl) {
            battleCtrl.style.display = inBattle ? "inline-flex" : "none";
            if (inBattle) {
                const b = activeRun.battle;
                const locked = activeRun.isResolvingAction || b.phase !== "PLAYER_TURN";
                const totalItems = getTotalBagCount();
                const tb = activeRun.teamBuffs || {};
                const buffChips = [];
                if (tb.psycho > 0) buffChips.push(`<span class="exp-tbuff-chip psycho" title="Psycho: +35% ATK & +15% Crit">🧪${tb.psycho}</span>`);
                if (tb.jet > 0) buffChips.push(`<span class="exp-tbuff-chip jet" title="Jet: +20% Né, +25% Nộ, -15% DMG nhận">💨${tb.jet}</span>`);
                if (tb.med_x > 0) buffChips.push(`<span class="exp-tbuff-chip medx" title="Med-X: -30% DMG nhận">🛡️${tb.med_x}</span>`);
                const ultiOn = isUltiAnimOn();
                battleCtrl.innerHTML = `
                    <button type="button" class="exp-fire-btn" id="expFireTurnBtn" ${locked ? "disabled" : ""} title="Khai hỏa lượt bắn thường (Phím Space)">▶ KHAI HỎA</button>
                    ${buffChips.length ? `<div class="exp-tbuff-row">${buffChips.join("")}</div>` : ""}
                    <button type="button" class="exp-bctrl-btn ${b.autoMode ? "active" : ""}" id="expAutoBtn" title="Bật/Tắt Tự động chọn V.A.T.S., xả Ulti &amp; Khai hỏa">🤖 AUTO${b.autoMode ? ": BẬT" : ""}</button>
                    <button type="button" class="exp-bctrl-btn ${b.speed === 2 ? "active" : ""}" id="expSpeedBtn" title="Đổi tốc độ diễn biến 1× / 2×">${b.speed}×</button>
                    <button type="button" class="exp-bctrl-btn ${ultiOn ? "active" : "is-off"}" id="expUltiAnimBtn" aria-pressed="${ultiOn ? "true" : "false"}" title="Bật/Tắt hoạt ảnh Ultimate (độc lập với Gacha — khi TẮT vẫn phát giọng MP3 &amp; dải chớp tên gọn ~0.45s)">${ultiOn ? "🎬 Ulti: BẬT" : "🎬 Ulti: TẮT"}</button>
                    <button type="button" class="exp-bctrl-btn ${b.bagOpen ? "active" : ""}" id="expBagToggleBtn" ${locked ? "disabled" : ""} title="Túi đồ dã chiến (${totalItems} món)">🎒 ${totalItems}</button>
                `;
            }
        }

        if (!inBattle) {
            const curNode = getNodeByOrder(activeRun.currentOrder);
            const canExploreDirs = activeRun.screen === "EXPLORE" && curNode && !curNode.isBase && !activeRun.clearedInRun[curNode.order];
            const padLeft = document.getElementById("expPadLeft");
            const padUp = document.getElementById("expPadUp");
            const padRight = document.getElementById("expPadRight");
            const padBack = document.getElementById("expPadBack");
            if (padLeft) padLeft.disabled = !canExploreDirs;
            if (padUp) padUp.disabled = !canExploreDirs;
            if (padRight) padRight.disabled = !canExploreDirs;
            if (padBack) padBack.disabled = activeRun.screen === "MAP" || activeRun.screen === "REWARD" || activeRun.screen === "DEFEAT" || (activeRun.screen === "EXTRACT" && activeRun.extractConfirmed);
        }

        if (campBtn) {
            const dataNow = getExpData();
            const perkTotal = dataNow && dataNow.perks ? Object.keys(dataNow.perks).length : 97;
            campBtn.classList.toggle("active", activeRun.screen === "CAMP" || Boolean(inBattle && activeRun.battle.bagOpen));
            // V5.3b: Mở khóa nút CAMP khi đang ở màn chọn 3 Perk (REWARD) để soi Cộng Hưởng & quay lại đúng 3 lá cũ!
            campBtn.disabled = activeRun.screen === "DEFEAT" || activeRun.isResolvingAction;
            campBtn.title = `Xem ${perkTotal} Perk Vault Girl, Cộng Hưởng 7 cột & túi đồ dã chiến`;
        }
        if (mapBtn) {
            mapBtn.classList.toggle("active", activeRun.screen === "MAP");
            mapBtn.classList.toggle("is-battle-locked", inBattle);
            mapBtn.disabled = inBattle || activeRun.screen === "REWARD" || activeRun.screen === "DEFEAT" || activeRun.isResolvingAction;
            mapBtn.title = inBattle
                ? "Hoàn tất giao tranh để mở Bản Đồ"
                : "Mở Bản Đồ 29 Địa Danh Bắc Commonwealth";
        }
    }

    function renderPartyGrid2x3() {
        const grid = document.getElementById("expPartyGrid");
        const pwrEl = document.getElementById("expPartyPwr");
        const rightCol = document.querySelector(".exp-right-col");
        if (!grid || !activeRun) return;

        const pSlot = getPerkSlotUsage();
        if (pwrEl) {
            pwrEl.innerHTML = `⚡ PWR ${Number(activeRun.totalPower || 0).toLocaleString("vi-VN")} · <span class="exp-perk-cap-pill ${pSlot.isFull ? "is-full" : ""}">PERK ${pSlot.used}/${pSlot.max}</span>`;
        }

        const inBattle = activeRun.screen === "BATTLE" && Boolean(activeRun.battle);
        if (rightCol) rightCol.classList.toggle("in-battle", inBattle);
        const b = activeRun.battle;
        const canCastNow = inBattle && b.phase === "PLAYER_TURN" && !activeRun.isResolvingAction;

        const cards = [];
        const tb = activeRun.teamBuffs || {};
        for (let i = 0; i < 4; i++) {
            const u = activeRun.party[i];
            if (!u) {
                cards.push(`<div class="exp-pcard is-empty"><div class="exp-pcard-empty-txt">Ô #0${i + 1} · TRỐNG<br>Chưa biên chế T-Doll</div></div>`);
                continue;
            }
            const dispName = getUnitDisplayName(u);
            const chibiIcon = getUnitChibiSrc(u);
            const hpPct = Math.max(0, Math.min(100, Math.round((u.hp / Math.max(1, u.maxHp)) * 100)));
            const shPct = Math.max(0, Math.min(100, Math.round((u.shield / Math.max(1, u.maxHp)) * 100)));
            const ultCost = getUltCost(u);
            const curRage = Math.max(0, Math.min(100, Math.round(u.rage || 0)));
            const rageFillPct = Math.max(0, Math.min(100, Math.round((curRage / ultCost) * 100)));
            const isReady = inBattle && !u.offline && u.hp > 0 && curRage >= ultCost;
            const isActing = inBattle && b.actingPartyIdx === i;
            const isUltiCasting = inBattle && b.ultiCastingIdx === i;
            const isHit = inBattle && b.hitPartyIdx === i;
            const isDown = Boolean(u.offline || u.hp <= 0);
            const initAnimState = getDesiredPartyAnimState(i);
            const roleCls = u.isFrontLine ? "front" : "back";
            const gl = getActiveGlitchesForUnit(u);
            const buffMini = [];
            if (inBattle) {
                if (tb.psycho > 0) buffMini.push(`<span class="exp-bmini psycho" title="Psycho +35% ATK">🧪</span>`);
                if (tb.jet > 0) buffMini.push(`<span class="exp-bmini jet" title="Jet +20% Né">💨</span>`);
                if (tb.med_x > 0) buffMini.push(`<span class="exp-bmini medx" title="Med-X -30% DMG">🛡️</span>`);
            }

            // V5.3c/V5.4c/V5.4d: Giữ NGUYÊN 4 thẻ T-Doll đầy đủ trên Desktop + gắn data-anim-state; trên Mobile BATTLE thu gọn thành 4 cột ngang chạm thẳng vào ô đầy Nộ để tung Ulti!
            cards.push(`
                <div class="exp-pcard ${u.isFrontLine ? "is-front" : "is-back"} ${u.isDorothyAwakened ? "is-dorothy-awake" : ""} ${isReady ? "ulti-ready" : ""} ${isActing ? "is-acting" : ""} ${isUltiCasting ? "is-ulti-casting" : ""} ${initAnimState === "move" ? "is-moving" : ""} ${isHit ? "is-hit" : ""} ${isDown ? "is-down" : ""}" data-party-idx="${i}" data-anim-state="${initAnimState}" ${isReady && canCastNow ? `data-mobile-ulti-card="${i}"` : ""}>
                    <div class="exp-pcard-top">
                        <div class="exp-pcard-ava is-chibi">
                            <img src="${esc(chibiIcon)}" alt="${esc(dispName)}" decoding="async" data-exp-party-chibi="${i}" data-doll-id="${esc(u.dollId)}" data-static-src="${esc(chibiIcon)}" data-anim-state="${initAnimState}">
                            <span class="exp-pcard-slotno">#${i + 1}</span>
                            ${isDown ? `<span class="exp-offline-tag">OFFLINE</span>` : (u.isDorothyAwakened ? `<span class="exp-half-rage-tag">½ NỘ</span>` : "")}
                        </div>
                        <div class="exp-pcard-meta">
                            <div class="exp-pcard-namerow">
                                <span class="exp-pcard-name" title="${esc(dispName)}">${esc(dispName)}</span>
                                <span class="exp-pcard-role ${roleCls}">${esc(u.lineRole)} · ${esc(u.coord)}</span>
                            </div>
                            <div class="exp-bar-row">
                                <span class="exp-bar-lbl">HP</span>
                                <div class="exp-bar-track">
                                    <div class="exp-bar-fill hp" data-pcard-hp-fill="1" style="width:${hpPct}%;"></div>
                                    <div class="exp-bar-fill sh" data-pcard-sh-fill="1" style="width:${Math.min(100, shPct)}%;${shPct > 0 ? "" : "display:none;"}"></div>
                                </div>
                                <span class="exp-bar-val" data-pcard-hp-val="1">${isDown ? "OFF" : `${hpPct}%`}</span>
                            </div>
                            <div class="exp-bar-row">
                                <span class="exp-bar-lbl">NỘ</span>
                                <div class="exp-bar-track">
                                    <div class="exp-bar-fill rage ${u.isDorothyAwakened ? "dorothy" : ""}" data-pcard-rage-fill="1" style="width:${rageFillPct}%;"></div>
                                </div>
                                <span class="exp-bar-val" data-pcard-rage-val="1">${curRage}/${ultCost}</span>
                            </div>
                            <div class="exp-pcard-stats-mini">
                                ${isDown
                                    ? `<span style="color:#fca5a5;font-weight:800;">⚠️ NEURAL OFFLINE</span>`
                                    : `<span>HP <strong data-pcard-hp-num="1">${u.hp}/${u.maxHp}</strong></span><span>SHD <strong data-pcard-sh-num="1">${u.shield}</strong>${buffMini.length ? `<span class="exp-bmini-inline">${buffMini.join("")}</span>` : ""}</span>`}
                            </div>
                            ${gl ? `<div class="exp-glitch-mini" title="${esc(gl.desc)}">${esc(gl.name)}</div>` : ""}
                            <button type="button" class="exp-pcard-perk-mini" data-perk-zoom="${esc(u.perkSlug || "gun_nut")}" title="Bấm phóng to Perk Vault Girl: ${esc(u.perkKey || "Gun Nut")}">
                                <img class="vg-perk-ico" src="${esc(u.perkIcon || "assets/patrol/perks/gun_nut.webp")}" alt="" decoding="async">
                                <span>${esc(u.perkKey || "Gun Nut")}</span>
                            </button>
                        </div>
                    </div>
                    <div class="exp-pcard-weap" title="${esc(u.weaponFullName || "Chưa gắn vũ khí")}">
                        ${u.weaponImg ? `<span class="exp-wpn-thumb"><img src="${esc(u.weaponImg)}" alt="" decoding="async" onerror="this.parentElement.style.display='none'"></span>` : ""}
                        <span class="exp-wpn-name">${esc(u.weaponFullName || "Chưa gắn vũ khí")}</span>
                    </div>
                    <div class="exp-pcard-ult" title="Ultimate: ${esc(u.ultName)} (${esc(u.element)})">
                        <span class="exp-pcard-ult-name">⚡ ${esc(u.isDorothyAwakened ? "Paradise Lost (½ Nộ)" : u.ultName)}</span>
                        ${isReady
                            ? `<button type="button" class="exp-ulti-cast-btn ${u.isDorothyAwakened ? "dorothy" : ""}" data-cast-ulti="${i}" ${canCastNow ? "" : "disabled"}>${u.isDorothyAwakened ? "✨ ULTI ½ NỘ" : "⚡ TUNG ULTI"}</button>`
                            : `<span class="exp-pcard-role ${roleCls}" style="font-size:9px;opacity:0.88;">${esc(u.wclass)}</span>`}
                    </div>
                </div>
            `);
        }

        // V5.3c / V5.4e: TRONG TRẬN (BATTLE) -> KHU "CHI VIỆN & TRIỆU HỒI TRỰC QUAN" CÓ PHÁT SÁNG .is-acting & HOẠT ẢNH THẬT CHO GUEST T-DOLL
        if (inBattle) {
            const supportItems = [];
            const comp = activeRun.companion;
            if (comp) {
                const cHpPct = Math.max(0, Math.min(100, Math.round((comp.hp / Math.max(1, comp.maxHp)) * 100)));
                const compCleanName = cleanGuestDisplayName(comp.label.replace(/\s*\([^)]*\)/g, ""));
                const compActing = b.actingSupportKey === "comp";
                supportItems.push(`
                    <div class="exp-sup-live-card is-comp ${comp.hp <= 0 ? "is-down" : ""} ${compActing ? "is-acting" : ""}" data-support-key="comp">
                        <div class="exp-sup-live-ava"><img src="${esc(comp.sprite)}" alt="${esc(compCleanName)}" decoding="async" data-sup-sprite="comp" data-anim-state="${compActing ? "attack" : "idle"}"><span class="exp-sup-slot-tag">#5</span></div>
                        <div class="exp-sup-live-info">
                            <div class="exp-sup-live-top">
                                <span class="exp-sup-live-name" title="${esc(compCleanName)}">${esc(compCleanName)}</span>
                                <span class="exp-sup-role-pill comp">ĐH · LV.${comp.level || 1}</span>
                            </div>
                            <div class="exp-bar-row is-sup">
                                <div class="exp-bar-track"><div class="exp-bar-fill hp" style="width:${cHpPct}%;"></div></div>
                                <span class="exp-sup-hp-num">${comp.hp}/${comp.maxHp}</span>
                            </div>
                        </div>
                    </div>
                `);
            }
            const liveSummons = Array.isArray(b.activeSummons) ? b.activeSummons : [];
            liveSummons.forEach((sm, sIdx) => {
                const smHpPct = Math.max(0, Math.min(100, Math.round((sm.hp / Math.max(1, sm.maxHp)) * 100)));
                const isGuest = sm.summonType === "guest_slot6";
                const isGuestTdoll = Boolean(isGuest && sm.isGuestTdoll);
                const cleanSmName = cleanGuestDisplayName(sm.unitName || sm.ownerName || "Chi Viện");
                const supKey = `sum_${sIdx}`;
                const smActing = b.actingSupportKey === supKey;
                const pillCls = isGuest ? "guest" : (sm.isHolo ? "holo" : "summon");
                const pillText = isGuest
                    ? "GUEST"
                    : (sm.taunt ? "SUM · TAUNT" : (sm.isHolo ? "SUM · HOLO" : "SUM"));
                const staticSp = sm.staticSprite || sm.sprite || "";
                supportItems.push(`
                    <div class="exp-sup-live-card ${isGuest ? "is-guest" : "is-summon"} ${sm.hp <= 0 ? "is-down" : ""} ${smActing ? "is-acting" : ""}" data-live-summon="${sIdx}" data-support-key="${supKey}">
                        <div class="exp-sup-live-ava ${sm.isHolo ? "exp-holo-wrap" : ""}">
                            ${sm.sprite ? `<img class="${sm.isHolo ? "exp-holo-clone" : ""}" src="${esc(staticSp)}" alt="${esc(cleanSmName)}" decoding="async" data-sup-sprite="${supKey}" data-guest-tdoll="${isGuestTdoll ? "1" : "0"}" data-doll-id="${esc(sm.ownerDollId || "")}" data-static-src="${esc(staticSp)}" data-anim-state="${smActing ? "attack" : "idle"}">` : `<span style="font-size:18px;color:#c084fc;">✦</span>`}
                        </div>
                        <div class="exp-sup-live-info">
                            <div class="exp-sup-live-top">
                                <span class="exp-sup-live-name" title="${esc(cleanSmName)}">${esc(cleanSmName)}</span>
                                <span class="exp-sup-role-pill ${pillCls}">${esc(pillText)}</span>
                            </div>
                            <div class="exp-bar-row is-sup">
                                <div class="exp-bar-track"><div class="exp-bar-fill ${isGuest ? "hp" : "sh"}" style="width:${smHpPct}%;"></div></div>
                                <span class="exp-sup-hp-num">${sm.hp}/${sm.maxHp}</span>
                            </div>
                        </div>
                    </div>
                `);
            });
            const supportBayHtml = `
                <div class="exp-battle-support-bay" id="expBattleSupportBay">
                    <div class="exp-sup-bay-head">
                        <span>🤖 CHI VIỆN &amp; TRIỆU HỒI TRỰC QUAN (${supportItems.length})</span>
                        <span class="exp-sup-bay-hint">Tự dọn Triệu Hồi Ulti sau trận</span>
                    </div>
                    <div class="exp-sup-live-grid">
                        ${supportItems.length ? supportItems.join("") : `<div class="exp-sup-empty">Chưa có Đồng Hành hoặc Vật Triệu Hồi hoạt động — tung Ultimate để triển khai!</div>`}
                    </div>
                </div>
            `;
            grid.className = "exp-party-grid in-battle";
            grid.innerHTML = `<div class="exp-battle-dolls-grid">${cards.join("")}</div>${supportBayHtml}`;
            syncPartyChibiAnimStates();
            const apiChibi = window.__elmoChibiAnim;
            if (apiChibi && typeof apiChibi.setChibiAnimState === "function") {
                grid.querySelectorAll('#expBattleSupportBay img[data-guest-tdoll="1"]').forEach((imgEl) => {
                    apiChibi.setChibiAnimState(imgEl, imgEl.dataset.animState || "idle", { dollId: imgEl.dataset.dollId || "" });
                });
            }
            return;
        }

        grid.className = "exp-party-grid";
        // NGOÀI TRẬN: Ô #5 Đồng Hành đầy đủ
        const comp = activeRun.companion;
        if (comp) {
            const cHpPct = Math.max(0, Math.min(100, Math.round((comp.hp / Math.max(1, comp.maxHp)) * 100)));
            cards.push(`
                <div class="exp-pcard is-comp">
                    <div class="exp-pcard-top">
                        <div class="exp-pcard-ava is-chibi">
                            <img src="${esc(comp.sprite)}" alt="${esc(comp.label)}" decoding="async">
                            <span class="exp-pcard-slotno">#5</span>
                        </div>
                        <div class="exp-pcard-meta">
                            <div class="exp-pcard-namerow">
                                <span class="exp-pcard-name" title="${esc(comp.label)}">${esc(comp.label.replace(/\s*\([^)]*\)/g, ""))}</span>
                                <span class="exp-pcard-role comp">ĐH · LV.${comp.level || 1}</span>
                            </div>
                            <div class="exp-bar-row">
                                <span class="exp-bar-lbl">HP</span>
                                <div class="exp-bar-track"><div class="exp-bar-fill hp" style="width:${cHpPct}%;"></div></div>
                                <span class="exp-bar-val">${cHpPct}%</span>
                            </div>
                            <div style="font-size:10.5px;color:#a7f3d0;line-height:1.3;">${esc(comp.role)}</div>
                        </div>
                    </div>
                    <div class="exp-pcard-ult">
                        <span class="exp-pcard-ult-name" style="color:#6ee7b7;">🤖 Chi viện chiến thuật</span>
                        <span class="exp-pcard-role comp">SẴN SÀNG</span>
                    </div>
                </div>
            `);
        } else {
            cards.push(`<div class="exp-pcard is-empty"><div class="exp-pcard-empty-txt">Ô #05 · ĐỒNG HÀNH TRỐNG<br>Chọn Đồng Hành tại Sảnh</div></div>`);
        }

        // NGOÀI TRẬN: Ô #6 CHỈ hiển thị Đồng Hành Tạm / T-Doll Khách Mời còn số trận chi viện (V5.4b: tra đúng sprite riêng từ g0.sprite / COMPANIONS, CẤM fallback sang Doro!)
        const activeGuests = (activeRun.guestAssists || []).filter((ga) => ga.mode === "temp_slot6" && (ga.remainingBattles || 0) > 0);
        if (activeGuests.length > 0) {
            const g0 = activeGuests[0];
            const dataNow = getExpData();
            const compLookup = (g0.ally_id && dataNow && dataNow.companions && dataNow.companions[g0.ally_id]) || null;
            const rosterList = (window.__ELMO_PAYLOAD && window.__ELMO_PAYLOAD.gacha && window.__ELMO_PAYLOAD.gacha.dollRoster) || [];
            const gDoll = rosterList.find((d) => (g0.doll_id && d.id === g0.doll_id) || d.name === g0.name);
            const gSprite = g0.sprite
                || (compLookup && compLookup.sprite)
                || (gDoll && (gDoll.chibi_anim_idle || gDoll.chibi_url || gDoll.portrait_url))
                || "assets/patrol/sprites/auto_mr_handy.webp";
            const durText = Number(g0.remainingBattles || 0) >= 50
                ? `<strong style="color:#6ee7b7;">Theo hết chuyến</strong>`
                : `Còn <strong>${g0.remainingBattles}</strong> trận chi viện`;
            cards.push(`
                <div class="exp-pcard is-summon" id="expSlot6GuestCard">
                    <div class="exp-pcard-top">
                        <div class="exp-pcard-ava is-chibi">
                            <img src="${esc(gSprite)}" alt="${esc(g0.name)}" decoding="async">
                            <span class="exp-pcard-slotno">#6</span>
                        </div>
                        <div class="exp-pcard-meta">
                            <div class="exp-pcard-namerow">
                                <span class="exp-pcard-name" title="${esc(g0.name)}">${esc(g0.name)}</span>
                                <span class="exp-pcard-role front">CHI VIỆN</span>
                            </div>
                            <div style="font-size:10.5px;color:#fde68a;" id="expSlot6GuestDur">${durText}</div>
                            <div style="font-size:10.5px;color:#cbd5e1;line-height:1.3;">${esc(g0.desc || "Đồng hành tạm thời hỗ trợ hỏa lực")}</div>
                        </div>
                    </div>
                    <div class="exp-pcard-ult">
                        <span class="exp-pcard-ult-name" style="color:#e9d5ff;">🤝 Khách mời chi viện (${activeGuests.length})</span>
                        <span class="exp-pcard-role summon">SẴN SÀNG</span>
                    </div>
                </div>
            `);
        } else {
            cards.push(`
                <div class="exp-pcard is-empty">
                    <div class="exp-pcard-empty-txt">Ô #06 · KHOANG CHI VIỆN<br>Triệu hồi Ulti sẽ tự hiện khi vào trận &amp; tự dọn sau trận</div>
                </div>
            `);
        }

        grid.innerHTML = cards.join("");
        syncPartyChibiAnimStates();
    }

    // --- STATE: MAP (WORLD MAP FALLOUT 1/2 — TUYẾN CHẤM ĐEN · MULTI-HOP BFS · RADAR FOG · DÒ MANH MỐI · POP-UP ĐƯỜNG ĐI) ---
    function renderViewportMap(vp) {
        const data = getExpData();
        const curNode = getNodeByOrder(activeRun.currentOrder);
        if (!curNode) return;
        const rawSel = getNodeByOrder(activeRun.selectedOrder);
        const selNode = (rawSel && isNodeMapSelectable(rawSel.order)) ? rawSel : curNode;
        if (selNode.order !== activeRun.selectedOrder) activeRun.selectedOrder = selNode.order;
        const mapImg = (data.mapConfig && data.mapConfig.image) || "assets/ln/map/north_commonwealth.jpg";
        const nodeByOrder = {};
        data.nodes.forEach((n) => { nodeByOrder[n.order] = n; });

        const tr = activeRun.travel || {};
        const isTraveling = Boolean(tr.active && Array.isArray(tr.path) && tr.path.length >= 2);
        const activeTravelEdgeKeys = new Set();
        const curTravelSegKey = isTraveling && tr.segIdx < tr.path.length - 1
            ? `${Math.min(tr.path[tr.segIdx], tr.path[tr.segIdx + 1])}-${Math.max(tr.path[tr.segIdx], tr.path[tr.segIdx + 1])}`
            : "";
        if (isTraveling) {
            for (let i = tr.segIdx; i < tr.path.length - 1; i++) {
                const a = Number(tr.path[i]);
                const b = Number(tr.path[i + 1]);
                activeTravelEdgeKeys.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
            }
        }

        const previewPath = (!isTraveling && selNode.order !== curNode.order && isNodeMapSelectable(selNode.order))
            ? findPathBfs(curNode.order, selNode.order)
            : [];
        const previewSummary = computePathSummary(previewPath);
        const previewEdgeKeys = previewSummary.edgeKeys;

        // V6.0c Fix #1: XÓA SẠCH ĐƯỜNG CHẤM ĐEN THỪA!
        // - Khi đang đứng yên không chọn đích: 0 đường chấm đen thừa trên nền World Map!
        // - CHỈ vẽ tuyến sáng cam/vàng khi đang chọn mốc đích (inPreview) hoặc đang hành quân (inTravel / isCurSeg).
        // - Tuyến đã đi qua (visitedEdges) chỉ vẽ nét xanh mảnh sạch sẽ, tuyệt đối 0 chấm đen lốm đốm.
        const linesHtml = (data.edges || []).map(([u, v]) => {
            const nu = nodeByOrder[u];
            const nv = nodeByOrder[v];
            if (!nu || !nv) return "";
            const key = `${Math.min(u, v)}-${Math.max(u, v)}`;
            const inPreview = previewEdgeKeys.has(key);
            const inTravel = activeTravelEdgeKeys.has(key);
            const isCurSeg = key === curTravelSegKey;
            const isVisited = Boolean(activeRun.visitedEdges && activeRun.visitedEdges[key]);
            if (!inPreview && !inTravel && !isCurSeg && !isVisited) return "";

            const x1 = (nu.x * 10).toFixed(1);
            const y1 = (nu.y * 8).toFixed(1);
            const x2 = (nv.x * 10).toFixed(1);
            const y2 = (nv.y * 8).toFixed(1);

            if (!inPreview && !inTravel && !isCurSeg) {
                return `<line class="exp-edge-visited-clean" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
            }

            const cls = isCurSeg ? "exp-edge-marching" : "exp-edge-preview";
            const dots = computeSegDots(nu, nv);
            const dotsSvg = dots.map((pt, dIdx) => {
                let dCls = "exp-trail-dot";
                if (isCurSeg) {
                    dCls += dIdx < tr.dotIdx ? " is-passed" : " is-active";
                } else {
                    dCls += " is-preview";
                }
                return `<circle class="${dCls}" cx="${(pt.x * 10).toFixed(1)}" cy="${(pt.y * 8).toFixed(1)}" r="3.1" />`;
            }).join("");

            return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />${dotsSvg}`;
        }).join("");

        const camp = activeRun.campaign;
        const bossOrd = Number(activeRun.bossNodeId || (camp && camp.targetOrder) || 0);
        const bossConfirmed = Boolean(activeRun.bossConfirmed);
        const suspectSet = new Set((activeRun.bossSuspects || []).map((x) => Number(x)));
        const questMarks = activeRun.questMarkedNodes || {};
        const pursuer = activeRun.pursuer && activeRun.pursuer.active ? activeRun.pursuer : null;
        const pursuerDist = pursuer ? getBfsDistance(activeRun.currentOrder, pursuer.nodeId) : -1;
        const pursuerNode = pursuer ? nodeByOrder[pursuer.nodeId] : null;
        const outpost = (activeRun.pursuerOutpost && activeRun.pursuerOutpost.active && !activeRun.pursuerOutpost.destroyed)
            ? activeRun.pursuerOutpost : null;
        const outpostNode = outpost ? nodeByOrder[outpost.nodeId] : null;
        const outpostProg = outpost ? getOutpostEncircleProgress() : { cleared: 0, total: 0 };
        const alliesMap = activeRun.nodeAllies || {};
        const reachSet = new Set((curNode && curNode.neighbors) || []);

        const pinsHtml = data.nodes.map((n) => {
            const isDisc = isNodeDiscovered(n.order);
            const isCur = n.order === activeRun.currentOrder;
            const isReach = isDisc && reachSet.has(n.order);
            const isClr = Boolean(activeRun.clearedInRun[n.order]);
            const isSel = selNode && n.order === selNode.order;
            const isConfirmedBoss = Boolean(camp && !camp.completed && bossConfirmed && bossOrd > 0 && n.order === bossOrd);
            const isSuspect = Boolean(camp && !camp.completed && !bossConfirmed && suspectSet.has(n.order));
            const questMark = questMarks[n.order] || null;
            const hasPursuerHere = Boolean(pursuer && Number(pursuer.nodeId) === Number(n.order));
            const hasOutpostHere = Boolean(outpost && Number(outpost.nodeId) === Number(n.order));
            const allyHere = alliesMap[n.order] && alliesMap[n.order].intact ? alliesMap[n.order] : null;
            const isMarchDest = Boolean((isTraveling && Number(tr.destOrder) === Number(n.order)) || (activeRun.isMarching && Number(activeRun.marchingTargetOrder) === Number(n.order)));
            const isOnPreview = previewPath.includes(n.order) && !isCur;

            // V6.0c Fix #2: Ẩn toàn bộ 4 Trạm Shop (#08, #11, #12, #14) & các mốc chưa tới dưới Sương Mù Radar
            if (!isDisc && !isConfirmedBoss && !isSuspect && !questMark && !hasOutpostHere) {
                return `
                    <button type="button"
                            class="exp-map-pin is-fogged ${isOnPreview ? "is-on-preview" : ""}"
                            style="left:${n.x}%;top:${n.y}%;"
                            data-fog-order="${n.order}"
                            title="Tọa độ chưa quét Radar">
                        <span>?</span>
                    </button>
                `;
            }

            // Tọa độ ? NGHI VẤN TRÙM hoặc Đánh Dấu Quest khi CHƯA quét Radar: cho bấm Speedrun chạy xuyên sương mù, KHÔNG lộ icon Shop!
            if (!isDisc) {
                const blindTag = isConfirmedBoss ? "🎯" : (isSuspect ? "?" : (questMark ? "!" : "🏴"));
                const blindTitle = isConfirmedBoss
                    ? "🎯 Tín hiệu Hồng Tâm Boss Vùng Đỏ (Bấm để chạy xuyên sương mù)"
                    : (isSuspect
                        ? "? NGHI VẤN TRÙM — Tín hiệu radar đỏ Vùng Đỏ (Bấm để chạy thẳng xuyên sương mù)"
                        : (questMark ? `📜 ${questMark.label} (Bấm để chạy xuyên sương mù)` : "🏴 Tín hiệu Ổ Truy Sát"));
                return `
                    <button type="button"
                            class="exp-map-pin is-radar-blind ${isSel ? "is-selected" : ""} ${isOnPreview ? "is-on-preview" : ""} ${isMarchDest ? "is-march-dest" : ""} ${isConfirmedBoss ? "is-campaign-target" : ""} ${isSuspect ? "is-suspect" : ""} ${questMark ? "is-quest-mark" : ""} ${hasOutpostHere ? "has-outpost" : ""}"
                            style="left:${n.x}%;top:${n.y}%;"
                            data-map-order="${n.order}"
                            title="${esc(blindTitle)}">
                        <span class="exp-pin-tag ${isConfirmedBoss ? "is-target" : (isSuspect ? "is-suspect-tag" : "is-quest-tag")}">${blindTag}</span>
                        <span>${isConfirmedBoss ? "🎯" : (questMark && !isSuspect ? "!" : "?")}</span>
                    </button>
                `;
            }

            const tag = isConfirmedBoss
                ? "🎯"
                : (isSuspect ? "?" : (questMark ? "!" : (hasOutpostHere ? "🏴" : (n.isShop ? "🛒" : ""))));
            const labelInside = (isCur && !isTraveling) ? "★" : (isClr && !n.isBase ? "✓" : String(n.order));
            // Chống đè chữ nhãn Desktop (cụm #04/#08/#09, #13/#24/#25, #01/#02)
            const curSelClose = Boolean(selNode && selNode.order !== curNode.order && Math.abs(selNode.x - curNode.x) < 13 && Math.abs(selNode.y - curNode.y) < 11);
            const flipLblTop = Boolean(isCur && curSelClose);
            const questTooClose = Boolean(
                questMark && !isCur && !isSel && (
                    (Math.abs(n.x - curNode.x) < 13 && Math.abs(n.y - curNode.y) < 10)
                    || (selNode && Math.abs(n.x - selNode.x) < 13 && Math.abs(n.y - selNode.y) < 10)
                )
            );
            const outpostMarkerHtml = hasOutpostHere
                ? `<div class="exp-outpost-marker" id="expOutpostMapMarker" data-outpost-node="${n.order}"><span class="exp-outpost-tag">🏴 Ổ TRUY SÁT</span></div>`
                : "";
            const pursuerMarkerHtml = hasPursuerHere
                ? `<div class="exp-pursuer-marker" id="expPursuerMapMarker" data-pursuer-node="${n.order}"><div class="exp-pursuer-ava-ring"><img src="${esc(pursuer.avatar)}" alt="${esc(pursuer.name)}" decoding="async"></div><span class="exp-pursuer-tag">☠️ TRUY SÁT</span></div>`
                : "";
            return `
                <button type="button"
                        class="exp-map-pin tier-${n.tier} ${isCur ? "is-current" : ""} ${isReach ? "is-reachable" : ""} ${isClr ? "is-cleared" : ""} ${isSel ? "is-selected" : ""} ${isOnPreview ? "is-on-preview" : ""} ${isMarchDest ? "is-march-dest" : ""} ${isConfirmedBoss ? "is-campaign-target" : ""} ${isSuspect ? "is-suspect" : ""} ${questMark ? "is-quest-mark" : ""} ${questTooClose ? "is-quest-lbl-suppressed" : ""} ${flipLblTop ? "is-lbl-flip-top" : ""} ${hasPursuerHere ? "has-pursuer" : ""} ${hasOutpostHere ? "has-outpost" : ""}"
                        style="left:${n.x}%;top:${n.y}%;"
                        data-map-order="${n.order}"
                        title="#${n.order} ${esc(n.name)} (${esc(n.tierName)} · ×${Number(n.rewardMult).toFixed(1)})${isConfirmedBoss ? " — 🎯 Ổ BOSS THẬT" : (isSuspect ? " — ? NGHI VẤN TRÙM" : "")}">
                    ${outpostMarkerHtml}
                    ${pursuerMarkerHtml}
                    ${tag ? `<span class="exp-pin-tag ${isConfirmedBoss ? "is-target" : (isSuspect ? "is-suspect-tag" : (questMark ? "is-quest-tag" : ""))}">${tag}</span>` : ""}
                    ${allyHere ? `<span class="exp-pin-ally-dot" title="Chi Viện Sân Nhà: ${esc(allyHere.label)}">🛡️</span>` : ""}
                    <span>${labelInside}</span>
                    <span class="exp-pin-name exp-node-lbl">${esc(n.shortName)}</span>
                </button>
            `;
        }).join("");

        const showPawn = isTraveling || Boolean(activeRun.roadPopup);
        const pawnX = showPawn ? (activeRun.roadPopup ? activeRun.roadPopup.x : tr.dotX) : curNode.x;
        const pawnY = showPawn ? (activeRun.roadPopup ? activeRun.roadPopup.y : tr.dotY) : curNode.y;
        const travelPawnHtml = showPawn
            ? `<div class="exp-travel-pawn ${tr.isSafeSeg ? "is-safe" : ""}" id="expTravelPawn" style="left:${pawnX.toFixed(2)}%;top:${pawnY.toFixed(2)}%;" aria-hidden="true">★</div>`
            : "";

        const rp = activeRun.roadPopup;
        const roadLightningHtml = rp
            ? `<div class="exp-road-lightning" id="expRoadLightning" style="left:${rp.x.toFixed(2)}%;top:${rp.y.toFixed(2)}%;" aria-hidden="true">⚡</div>`
            : "";
        const canWickedRoadLoot = Boolean(rp && activeRun.flags && activeRun.flags.wicked_key && Number(activeRun.flags.wicked_road_used || 0) < 2);
        const roadPopupHtml = rp
            ? `
                <div class="exp-road-popup" id="expRoadPopup" role="dialog" aria-modal="false" aria-label="Tín hiệu lạ trên đường">
                    <div class="exp-road-popup-head">
                        <span class="exp-road-popup-kicker">⚡ TÍN HIỆU LẠ TRÊN ĐƯỜNG</span>
                        <span class="exp-road-popup-seg">#${padOrder2(rp.fromOrder)} ➔ #${padOrder2(rp.toOrder)}</span>
                    </div>
                    <div class="exp-road-popup-body">
                        ${rp.enc && rp.enc.artImage ? `<div class="exp-road-popup-thumb"><img src="${esc(rp.enc.artImage)}" alt="${esc(rp.enc.title || "")}" decoding="async"></div>` : ""}
                        <div class="exp-road-popup-info">
                            <h5 class="exp-road-popup-title">${esc((rp.enc && rp.enc.title) || "Tín hiệu lạ ngoài tuyến")}</h5>
                            <p class="exp-road-popup-desc">${esc(rp.shortDesc || "")}</p>
                        </div>
                    </div>
                    <div class="exp-road-popup-actions">
                        <button type="button" class="exp-march-btn is-pip exp-road-btn" id="expRoadEngageBtn" data-road-action="engage">▶ Tiếp cận</button>
                        <button type="button" class="exp-mode-btn exp-road-btn" id="expRoadDodgeBtn" data-road-action="dodge">💨 Lách qua (${rp.dodgeRate}%)</button>
                        ${rp.hasJet ? `<button type="button" class="exp-mode-btn is-jet exp-road-btn" id="expRoadJetBtn" data-road-action="dodge_jet">💉 1× Jet (100%)</button>` : ""}
                        ${canWickedRoadLoot ? `<button type="button" class="exp-mode-btn is-jet exp-road-btn" data-road-action="wicked_loot">🔑 Mở Hòm Wicked (+55 Caps)</button>` : ""}
                    </div>
                    <div class="exp-road-popup-tags">
                        <span class="exp-road-tag">PER+AGI${rp.bonusPerkLabel ? ` · ${esc(rp.bonusPerkLabel)}` : ""}</span>
                        ${rp.hasJet ? `<span class="exp-road-tag is-jet">Túi còn ${Number(activeRun.bag.jet || 0)}× Jet</span>` : ""}
                    </div>
                </div>
            `
            : "";

        const selIsDisc = isNodeDiscovered(selNode.order);
        const selIsCur = selNode.order === activeRun.currentOrder;
        const selIsCleared = Boolean(activeRun.clearedInRun[selNode.order]);
        const selIsStart = isSafeStartOrder(selNode.order) || Boolean(selNode.isBase);
        const selIsSuspect = Boolean(camp && !camp.completed && !bossConfirmed && suspectSet.has(selNode.order));
        const selIsConfirmedBoss = Boolean(camp && !camp.completed && bossConfirmed && bossOrd > 0 && selNode.order === bossOrd);
        const selQuestMark = questMarks[selNode.order] || null;
        const selHasPursuer = Boolean(pursuer && Number(pursuer.nodeId) === Number(selNode.order));
        const selHasOutpost = Boolean(outpost && Number(outpost.nodeId) === Number(selNode.order));
        const selAlly = alliesMap[selNode.order] && alliesMap[selNode.order].intact ? alliesMap[selNode.order] : null;
        const selLocDone = Boolean(activeRun.locEventDone && activeRun.locEventDone[selNode.order]);
        const selHasHubLeft = getRemainingHubDistricts(selNode.order).length > 0;
        const selHasPendingQuest = Boolean(getPendingCrossQuestForNode(selNode.order));
        const selThicket2 = selNode.order === 20 && isThicketStage2Ready();
        const selHasCaravan = selNode.order === 12 || Boolean(getActiveCaravanAtNode(selNode.order));

        let btnLabel = "CHỌN TỌA ĐỘ ĐÍCH";
        let btnDisabled = true;
        let btnExtraCls = "";
        let btnAttr = `data-march-order="${selNode.order}"`;
        let hintTxt = "Bấm bất kỳ mốc sáng hoặc ? NGHI VẤN TRÙM để lập lộ trình";

        if (isTraveling && !rp) {
            btnLabel = "⏹ DỪNG BƯỚC";
            btnDisabled = false;
            btnExtraCls = "is-stop-travel";
            btnAttr = `data-stop-travel="1"`;
            const dNode = getNodeByOrder(tr.destOrder);
            hintTxt = `Đang hành quân tới #${padOrder2(tr.destOrder)} ${dNode ? dNode.shortName : ""}${tr.isSafeSeg ? " · 🛡️ Tuyến An Toàn ×3" : ""}`;
        } else if (rp) {
            btnLabel = "⚡ ĐANG XỬ LÝ TÍN HIỆU";
            btnDisabled = true;
            btnExtraCls = "is-marching";
            hintTxt = "Chọn Tiếp cận hoặc Lách qua trên khung tín hiệu";
        } else if (selIsCur) {
            if (selHasOutpost) {
                btnLabel = "🏴 ĐỘT KÍCH / PHÁ Ổ TRUY SÁT";
                btnDisabled = false;
                hintTxt = "Đột kích, phá bằng Perk hoặc rút ra bao vây";
            } else if (selThicket2) {
                btnLabel = "☢️ VÀO PHÁO ĐÀI SULLY MATHIS (GĐ2)";
                btnDisabled = false;
                hintTxt = "Hố đá Thicket đã rút cạn — Sully Mathis lộ mặt thật!";
            } else if (selNode.isShop || selHasPendingQuest || selHasCaravan || selHasHubLeft || !selLocDone) {
                btnLabel = selNode.isShop
                    ? "🛒 VÀO KHU TRẠM & DỊCH VỤ"
                    : (selHasPendingQuest
                        ? "📜 TRẢ NHIỆM VỤ / TIỆN ÍCH MỐC"
                        : (selHasHubLeft && selIsCleared
                            ? "🏙️ QUÉT PHÂN KHU ĐÔ THỊ"
                            : "⭐ KHÁM PHÁ HIỆN TRƯỜNG"));
                btnDisabled = false;
                btnExtraCls = "is-pip";
                hintTxt = selNode.isShop
                    ? "Mở Trạm Giao Dịch · Sự Kiện Đặc Thù · Bến Caravan"
                    : (selHasPendingQuest
                        ? "Đang mang vật phẩm nhiệm vụ móc chéo có thể trả tại đây"
                        : "Mở sự kiện đặc thù địa danh, lục phế liệu hoặc nghỉ ngơi");
            } else if (selIsStart || selIsCleared) {
                btnLabel = "⛺ TIỆN ÍCH / NGHỈ NGƠI";
                btnDisabled = false;
                hintTxt = selIsStart
                    ? "Điểm tập kết an toàn — chọn mốc kế tiếp hoặc mở tiện ích"
                    : "Khu vực đã dọn sạch (✓) — mở tiện ích hoặc chọn tọa độ kế tiếp";
            } else {
                btnLabel = "▶ TIẾP TỤC THÁM HIỂM";
                btnDisabled = false;
                hintTxt = isBossDecoyNode(selNode) ? "Chốt nghi binh Vùng Đỏ" : (isCampaignBossTargetNode(selNode) ? "Ổ Boss Mục Tiêu" : "Mở 3 thẻ địa danh");
            }
        } else if (previewPath.length >= 2) {
            const hopsTxt = `${previewSummary.hops} chặng`;
            if (activeRun.radstorm) {
                btnLabel = `☢️ HÀNH QUÂN RADSTORM (${hopsTxt})`;
                btnDisabled = false;
                hintTxt = `Pin 0% · Rút xạ từng chặng · ×2.0 Caps & Scrap`;
            } else {
                btnLabel = `▶ HÀNH QUÂN (-${previewSummary.totalPin}% PIN · ${hopsTxt})`;
                btnDisabled = false;
                if (previewSummary.allSafe) btnExtraCls = "is-pip";
                hintTxt = !selIsDisc
                    ? `🚀 Chạy xuyên Sương Mù ${hopsTxt} · tự mở Radar dọc đường · -${previewSummary.totalPin}% Pin`
                    : (previewSummary.allSafe
                        ? `🛡️ Tuyến An Toàn ×3 tốc độ · -50% Pin · 0% phục kích`
                        : (previewSummary.safeCount > 0
                            ? `Có ${previewSummary.safeCount}/${previewSummary.hops} chặng Tuyến An Toàn (-50% Pin) · Còn ${activeRun.fusionCore}% Pin`
                            : `Lộ trình ${hopsTxt} · Tiêu ${previewSummary.totalPin}% Pin (hiện còn ${activeRun.fusionCore}%)`));
            }
        }

        const canSwitchCamp = activeRun.clearedNonBaseOrderList.length === 0 && camp && !camp.completed && !isTraveling;
        const campList = Array.isArray(data.campaigns) ? data.campaigns : [];
        const campBannerHtml = camp ? `
            <div class="exp-campaign-banner ${camp.completed ? "is-done" : ""}" id="expCampaignBanner">
                <div class="exp-camp-obj-main">
                    <span class="exp-camp-obj-badge">${camp.completed ? "🏆 HOÀN TẤT CHIẾN DỊCH" : `🎯 ${esc(camp.badge)}`}</span>
                    <strong class="exp-camp-obj-name">${esc(camp.name)}</strong>
                    <span class="exp-camp-obj-desc">${esc(camp.desc)}</span>
                </div>
                <div class="exp-camp-obj-right">
                    <span class="exp-camp-obj-prog" id="expCampaignProgTxt">${esc(getCampaignProgressText())}</span>
                    ${camp.completed
                        ? `<button type="button" class="exp-camp-extract-cta" data-exp-go-extract="1">🚁 Rút về Elmo (+${camp.rewardScrap} Scrap)</button>`
                        : (canSwitchCamp && campList.length > 1
                            ? `<div class="exp-camp-switcher">${campList.map((cItem, ci) => `<button type="button" class="exp-camp-sw-btn ${cItem.id === camp.id ? "active" : ""}" data-switch-campaign="${esc(cItem.id)}" title="${esc(cItem.name)}">CD ${ci + 1}</button>`).join("")}</div>`
                            : `<span class="exp-camp-reward-pill">⚙️ +${camp.rewardScrap} Scrap</span>`)}
                </div>
            </div>
        ` : "";

        const outpostBarHtml = outpost ? `
            <div class="exp-outpost-alert-bar" id="expOutpostAlertBar">
                <div class="exp-outpost-alert-left">
                    <span class="exp-outpost-alert-pill">🏴 Ổ TRUY SÁT</span>
                    <span class="exp-outpost-alert-txt"><strong>${esc(outpost.name)}</strong> tại <strong>#${padOrder2(outpost.nodeId)} ${esc(outpostNode ? outpostNode.shortName : "")}</strong> · Thả quân mỗi 3 bước</span>
                </div>
                <span class="exp-outpost-alert-tip">Bao vây ${outpostProg.cleared}/${outpostProg.total} mốc kề · Phá: +1 Manh mối</span>
            </div>
        ` : "";
        const pursuerBarHtml = pursuer ? `
            <div class="exp-pursuer-alert-bar" id="expPursuerAlertBar">
                <div class="exp-pursuer-alert-left">
                    <img class="exp-pursuer-alert-ava" src="${esc(pursuer.avatar)}" alt="${esc(pursuer.name)}" decoding="async">
                    <span class="exp-pursuer-alert-pill">☠️ TRUY SÁT</span>
                    <span class="exp-pursuer-alert-txt"><strong>${esc(pursuer.name)}</strong> tại <strong>#${padOrder2(pursuer.nodeId)} ${esc(pursuerNode ? pursuerNode.shortName : "")}</strong> · cách <strong>${pursuerDist} bước</strong></span>
                </div>
                <span class="exp-pursuer-alert-tip">🛡️ Kéo về chốt Đồng Minh để nổ Chi Viện</span>
            </div>
        ` : "";

        const isMovePreview = isMapSelectedReachable();
        const mobileMiniDollsHtml = (activeRun.party || []).slice(0, 4).map((u, idx) => {
            if (!u) return "";
            const isDown = Boolean(u.offline || u.hp <= 0);
            const mState = isDown ? "offline" : (isMovePreview ? "move" : "idle");
            const chibiStatic = getUnitChibiSrc(u);
            const dispName = getUnitDisplayName(u);
            return `
                <div class="exp-map-msquad-chip ${mState === "move" ? "is-moving" : ""} ${isDown ? "is-down" : ""}" data-party-idx="${idx}" data-anim-state="${mState}">
                    <img src="${esc(chibiStatic)}" alt="${esc(dispName)}" decoding="async" data-exp-party-chibi="${idx}" data-doll-id="${esc(u.dollId)}" data-static-src="${esc(chibiStatic)}" data-anim-state="${mState}">
                    <span class="exp-map-msquad-name">${esc(dispName)}</span>
                </div>
            `;
        }).join("");

        const inspThumbSrc = selIsDisc ? getLocationActiveArt(selNode.order) : mapImg;
        const inspTitleTxt = selIsDisc
            ? selNode.name
            : (selIsConfirmedBoss ? "Tọa Độ Hồng Tâm Đỏ Vùng Đỏ" : (selQuestMark ? `Mục Tiêu Ủy Thác (${selQuestMark.label})` : "Tín Hiệu Nghi Vấn Vùng Đỏ"));
        const inspDescTxt = selIsDisc
            ? ((getLocationDef(selNode.order) && getLocationDef(selNode.order).subtitle) ? `${getLocationDef(selNode.order).subtitle} — ${selNode.brief}` : selNode.brief)
            : "Tín hiệu radar xuyên Sương Mù — có thể bấm Hành Quân chạy thẳng tới đây, đội sẽ tự quét sáng các mốc đi ngang qua.";

        const pt = (!isTraveling && !rp && activeRun.pendingTravel && Number(activeRun.pendingTravel.targetNodeId || 0) > 0 && Number(activeRun.pendingTravel.targetNodeId) !== Number(activeRun.currentOrder))
            ? activeRun.pendingTravel
            : null;
        const ptTargetNode = pt ? getNodeByOrder(pt.targetNodeId) : null;
        const ptFromNode = pt ? getNodeByOrder(pt.fromId || activeRun.currentOrder) : null;
        const pendingTravelBarHtml = (pt && ptTargetNode)
            ? `
                <div class="exp-pending-travel-bar" id="expPendingTravelBar" role="region" aria-label="Tiếp tục lộ trình hành quân">
                    <div class="exp-pt-info">
                        <span class="exp-pt-kicker">⚡ XONG SỰ KIỆN ĐƯỜNG ĐI · ${esc(pt.encounterTitle || "LỘ TRÌNH ĐANG DỞ")}</span>
                        <span class="exp-pt-route">Tuyến <strong>#${padOrder2(pt.fromId)} ➔ #${padOrder2(pt.toId)}</strong> · Đích <strong>#${padOrder2(ptTargetNode.order)} ${esc(ptTargetNode.shortName)}</strong></span>
                    </div>
                    <div class="exp-pt-btns">
                        <button type="button" class="exp-march-btn is-pip exp-pt-resume-btn" id="expResumePendingTravelBtn" data-resume-road-travel="${ptTargetNode.order}">▶ Tiếp tục hành quân tới #${padOrder2(ptTargetNode.order)} ${esc(ptTargetNode.shortName)}</button>
                        <button type="button" class="exp-mode-btn exp-pt-stop-btn" id="expCancelPendingTravelBtn" data-cancel-pending-travel="1">⏹ Dừng lại tại #${padOrder2(ptFromNode ? ptFromNode.order : activeRun.currentOrder)}</button>
                    </div>
                </div>
            `
            : "";

        vp.innerHTML = `
            <div class="exp-map-screen">
                ${campBannerHtml}
                ${outpostBarHtml}
                ${pursuerBarHtml}
                ${pendingTravelBarHtml}
                <div class="exp-map-canvas-wrap">
                    <div class="exp-map-legend-wrap">
                        <button type="button" class="exp-legend-toggle-btn ${expMapLegendVisible ? "active" : ""}" id="expMapLegendToggleBtn" data-toggle-map-legend="1" aria-pressed="${expMapLegendVisible ? "true" : "false"}" title="Ẩn / Hiện dải chú thích ký hiệu Bản Đồ">👁️ Chú thích</button>
                        <div class="exp-map-legend ${expMapLegendVisible ? "is-open" : ""}" id="expMapLegendBar">
                            <span class="exp-leg-chip" style="border-color:#ff6b2b;color:#ffedd5;">★ VỊ TRÍ ELMO</span>
                            <span class="exp-leg-chip" style="border-color:#fb923c;color:#fed7aa;">? NGHI VẤN TRÙM</span>
                            <span class="exp-leg-chip" style="border-color:#ef4444;color:#fecaca;">🎯 Ổ BOSS THẬT</span>
                            <span class="exp-leg-chip" style="border-color:#facc15;color:#fef08a;">! MỤC TIÊU QUEST</span>
                            <span class="exp-leg-chip" style="border-color:#64748b;color:#cbd5e1;">? SƯƠNG MÙ RADAR</span>
                            <span class="exp-leg-chip" style="border-color:#fbbf24;color:#fef08a;">🛒 TRẠM SHOP</span>
                        </div>
                    </div>
                    <div class="exp-map-stage">
                        <img class="exp-map-bg-img" src="${esc(mapImg)}" alt="Bản đồ Pip-Boy Bắc Commonwealth" decoding="async">
                        <div class="exp-map-crt"></div>
                        <svg class="exp-map-svg" viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true">${linesHtml}</svg>
                        ${pinsHtml}
                        ${travelPawnHtml}
                        ${roadLightningHtml}
                    </div>
                    ${roadPopupHtml}
                </div>
                <div class="exp-map-inspector">
                    <img class="exp-insp-thumb ${selIsDisc ? "" : "is-radar-dim"}" src="${esc(inspThumbSrc)}" alt="${esc(inspTitleTxt)}" decoding="async">
                    <div class="exp-insp-info">
                        <div class="exp-insp-row1">
                            <span class="exp-insp-id">${selIsDisc ? `#${padOrder2(selNode.order)}` : "#??"}</span>
                            <span class="exp-insp-name">${esc(inspTitleTxt)}</span>
                            ${selIsDisc ? `<span class="exp-insp-badge tier">${esc(selNode.tierName)} · ×${Number(selNode.rewardMult).toFixed(1)}</span>` : ""}
                            ${selIsDisc && selNode.isShop ? `<span class="exp-insp-badge shop">🛒 ${selNode.shopKind === "major" ? "SHOP LỚN" : "THƯƠNG NHÂN"}</span>` : ""}
                            ${selIsConfirmedBoss ? `<span class="exp-insp-badge boss">🎯 Ổ BOSS THẬT</span>` : (selIsSuspect ? `<span class="exp-insp-badge suspect">? NGHI VẤN TRÙM</span>` : "")}
                            ${selQuestMark ? `<span class="exp-insp-badge shop">! QUEST</span>` : ""}
                            ${selIsDisc && selIsCleared && !selNode.isBase ? `<span class="exp-insp-badge done">✓ ĐÃ DỌN</span>` : ""}
                            ${selIsDisc && selAlly ? `<span class="exp-insp-badge ally">🛡️ ${esc(selAlly.label)}</span>` : ""}
                            ${selHasOutpost ? `<span class="exp-insp-badge outpost">🏴 Ổ TRUY SÁT</span>` : ""}
                            ${selHasPursuer ? `<span class="exp-insp-badge pursuer">☠️ TRUY SÁT · ${pursuerDist} BƯỚC</span>` : ""}
                        </div>
                        <div class="exp-insp-desc">${esc(inspDescTxt)}</div>
                    </div>
                    <div class="exp-map-mobile-squad-strip ${isMovePreview ? "is-moving" : ""}" id="expMapMobileSquadStrip">
                        <div class="exp-map-msquad-head">
                            <span class="exp-map-msquad-lbl" id="expMapMsquadLbl">${isTraveling ? "🏃 ĐANG HÀNH QUÂN..." : (isMovePreview ? "🏃 LỘ TRÌNH SẴN SÀNG" : "ĐỘI HÌNH TRỰC CHIẾN")}</span>
                            <span class="exp-map-msquad-hint">${isTraveling ? "Bấm ⏹ để dừng bước" : (previewPath.length >= 2 ? `${previewSummary.hops} chặng · -${previewSummary.totalPin}% Pin` : "Chạm mốc sáng để đi")}</span>
                        </div>
                        <div class="exp-map-msquad-row">${mobileMiniDollsHtml}</div>
                    </div>
                    <div class="exp-insp-actions">
                        <button type="button" class="exp-march-btn ${btnExtraCls}" id="expMarchBtn" ${btnAttr} ${btnDisabled ? "disabled" : ""}>${btnLabel}</button>
                        <span class="exp-insp-hint">${esc(hintTxt)}</span>
                    </div>
                </div>
            </div>
        `;
        syncPartyChibiAnimStates();
    }

    // --- STATE: EXPLORE (29 ĐỊA DANH ĐẶC THÙ · 2 ĐÔ THỊ LỚN 3 PHÂN KHU · BIẾN HÌNH #20 · BẾN CARAVAN) ---
    function renderCaravanPresenceStripHtml(order) {
        const carrier = getActiveCaravanAtNode(order);
        if (!carrier) return "";
        if (carrier === "lucas") {
            return `
                <div class="exp-caravan-strip is-lucas" id="expCaravanPresenceStrip">
                    <div class="exp-caravan-strip-info">
                        <strong>🛡️ Đoàn Giáp Lucas Miller đang dừng chân</strong>
                        <span>Mua nhanh gói đồ thủ (1× Med-X + 20% Khiên) hoặc quá giang hộ tống 0% Pin về #12 Bunker Hill.</span>
                    </div>
                    <div class="exp-caravan-strip-btns">
                        <button type="button" class="exp-mode-btn" data-caravan-quickshop="lucas">🛒 Mua đồ thủ nhanh</button>
                        <button type="button" class="exp-march-btn is-pip" data-caravan-escort="lucas" data-caravan-dest="12">🚚 Hộ tống về #12 Bunker Hill (0% Pin)</button>
                    </div>
                </div>
            `;
        }
        return `
            <div class="exp-caravan-strip is-carla" id="expCaravanPresenceStrip">
                <div class="exp-caravan-strip-info">
                    <strong>🛒 Đoàn Brahmin Trashcan Carla đang đỗ</strong>
                    <span>Mở quầy hàng lưu động nhanh hoặc quá giang hộ tống 0% Pin xuống #12 Bunker Hill.</span>
                </div>
                <div class="exp-caravan-strip-btns">
                    <button type="button" class="exp-mode-btn" data-caravan-quickshop="carla">🛒 Mua hàng nhanh</button>
                    <button type="button" class="exp-march-btn is-pip" data-caravan-escort="carla" data-caravan-dest="12">🚚 Hộ tống về #12 Bunker Hill (0% Pin)</button>
                </div>
            </div>
        `;
    }

    function renderViewportExplore(vp) {
        const data = getExpData();
        const node = getNodeByOrder(activeRun.currentOrder);
        if (!node) return;
        const locDef = getLocationDef(node.order);
        const isCleared = Boolean(activeRun.clearedInRun[node.order]);
        const isLocDone = Boolean(activeRun.locEventDone && activeRun.locEventDone[node.order]);
        const camCls = activeRun.cameraPose ? `cam-${activeRun.cameraPose}` : "";
        const activeBg = getLocationActiveArt(node.order) || node.scene;
        const fl = activeRun.flags || {};
        const pendingQuest = getPendingCrossQuestForNode(node.order);
        const caravanStripHtml = renderCaravanPresenceStripHtml(node.order);
        const isThicket2 = node.order === 20 && isThicketStage2Ready();
        const isMajorHub = Boolean(locDef && locDef.kind === "major_hub" && Array.isArray(locDef.districts));
        const remDistricts = isMajorHub ? getRemainingHubDistricts(node.order) : [];
        const clrDistrictsCnt = isMajorHub ? (locDef.districts.length - remDistricts.length) : 0;

        let stageContent = "";
        let statusPillTxt = isCleared ? "✓ ĐÃ DỌN" : "CHỌN HƯỚNG HÀNH ĐỘNG";
        let statusPillCls = isCleared ? "cleared" : "";

        if (!isCleared && isCampaignBossTargetNode(node)) {
            // PHẦN I: KỊCH BẢN MỞ MÀN 4 BOSS VÙNG ĐỎ CHUẨN 1:1 TỪ tools/elmo_v60_locations_script.md
            const bossDef = (data && data.enemies && node.bossSprite && data.enemies[node.bossSprite]) || null;
            const bossSprite = (bossDef && bossDef.sprite) || "assets/patrol/sprites/fo4_ahab.webp";
            const bossIntro = (data && data.bossIntros && data.bossIntros[String(node.order)]) || null;
            const bossTitle = (bossIntro && bossIntro.title) || node.bossName || `Trùm ${node.name}`;
            const bossNarrative = (bossIntro && bossIntro.desc)
                || "Cả ngã tư quảng trường chìm trong tiếng gầm trầm đục. Giữa đống xác xe cháy rụi, kẻ cầm đầu đám quái dị đứng chắn ngang lối vào, bước chân nặng trịch làm rung chuyển cả mặt đường nhựa nứt toác.";
            const primaryBtnTxt = (bossIntro && bossIntro.primaryBtn) || "Khai hỏa áp chế";
            const scrapReward = activeRun.campaign ? activeRun.campaign.rewardScrap : 80;
            const primaryTagTxt = (bossIntro && bossIntro.primaryTag) || `☠️ Trùm Vùng Đỏ · +${scrapReward} Tech Scrap`;
            const prepOpt = bossIntro && bossIntro.prepOption ? bossIntro.prepOption : null;
            const canBossPrep = Boolean(prepOpt && Array.isArray(prepOpt.reqPerks) && prepOpt.reqPerks.some((sl) => hasRunPerk(sl)) && !activeRun.bossPrepApplied);
            const shredPct = getBossArmorShredPct();
            statusPillTxt = "💀 TRÙM VÙNG ĐỎ";
            statusPillCls = "boss";
            stageContent = `
                <div class="exp-boss-lock-card" id="expBossLockCard">
                    <div class="exp-boss-lock-art">
                        <img src="${esc(bossSprite)}" alt="${esc(bossTitle)}" decoding="async">
                    </div>
                    <div class="exp-boss-lock-info">
                        <span class="exp-action-kicker" style="color:#f87171;">💀 TRÙM VÙNG ĐỎ</span>
                        <h4 class="exp-action-title" style="text-align:left;color:#fecaca;">${esc(bossTitle)}</h4>
                        <div class="exp-enc-story" style="border-left-color:#ef4444;background:rgba(127,29,29,0.28);color:#fee2e2;">
                            ${esc(bossNarrative)}
                        </div>
                        ${canBossPrep ? `
                            <div class="exp-boss-prep-box">
                                <button type="button" class="exp-enc-btn is-gold" id="expBossPrepBtn" data-boss-prep="1">
                                    <div class="exp-enc-left">
                                        <div>
                                            <div class="exp-enc-title">🔧 ${esc(prepOpt.label)}</div>
                                            <div class="exp-enc-sub">${esc(prepOpt.desc)}</div>
                                            <div class="exp-enc-tag-chip">${esc(prepOpt.tag)}</div>
                                        </div>
                                    </div>
                                    <span class="exp-enc-badge gold">★ TIỀN TRẠM</span>
                                </button>
                            </div>
                        ` : (activeRun.bossPrepApplied ? `<div class="exp-boss-reward-strip" style="margin-bottom:6px;"><span class="exp-boss-reward-tag is-clue">✓ Đã đảo mạch tầng hầm: Boss Ahab -20% HP & Phá Giáp!</span></div>` : "")}
                        <div class="exp-action-btns" style="justify-content:flex-start;">
                            <button type="button" class="exp-march-btn is-boss-cta" id="expStartBossDuelBtn" data-start-campaign-boss="1">💀 ${esc(primaryBtnTxt.toUpperCase())}</button>
                            <button type="button" class="exp-mode-btn" data-exp-go-map="1">↩ Rút ra Bản Đồ</button>
                        </div>
                        <div class="exp-boss-reward-strip">
                            <span class="exp-boss-reward-tag">${esc(primaryTagTxt)}</span>
                            ${shredPct > 0 ? `<span class="exp-boss-reward-tag is-clue">🔍 Khắc Chế Tình Báo · -${shredPct}% Giáp Boss</span>` : ""}
                        </div>
                    </div>
                </div>
            `;
        } else if (!isCleared && isBossDecoyNode(node)) {
            const firstEnemyId = (node.enemyPool && node.enemyPool[0]) || "fo4_gunner";
            const decoyDef = (data && data.enemies && data.enemies[firstEnemyId]) || null;
            const decoySprite = (decoyDef && decoyDef.sprite) || "assets/patrol/sprites/fo4_raider_pa.webp";
            statusPillTxt = "⚠️ CHỐT NGHI BINH";
            statusPillCls = "boss";
            stageContent = `
                <div class="exp-boss-lock-card is-decoy" id="expDecoyLockCard">
                    <div class="exp-boss-lock-art">
                        <img src="${esc(decoySprite)}" alt="Chốt Nghi Binh Vùng Đỏ" decoding="async">
                    </div>
                    <div class="exp-boss-lock-info">
                        <span class="exp-action-kicker" style="color:#fbbf24;">⚠️ TỌA ĐỘ NGHI BINH</span>
                        <h4 class="exp-action-title" style="text-align:left;color:#fef3c7;">Phục Kích Chốt Nghi Binh · ${esc(node.shortName)}</h4>
                        <div class="exp-enc-story" style="border-left-color:#f59e0b;background:rgba(120,53,15,0.28);color:#fef3c7;">
                            Tín hiệu nhiệt trong khu vực chỉ là trạm phát mồi nhử. Cửa chắn thép sập xuống sau lưng — toán tinh anh Vùng Đỏ giữ chốt nghi binh đã khóa nòng từ trên gác lửng.
                        </div>
                        <div class="exp-action-btns" style="justify-content:flex-start;">
                            <button type="button" class="exp-march-btn is-boss-cta" id="expStartDecoyBattleBtn" data-start-decoy-battle="1">⚔️ ĐÁNH BẬT CHỐT NGHI BINH</button>
                            <button type="button" class="exp-mode-btn" data-exp-go-map="1">↩ Rút ra Bản Đồ</button>
                        </div>
                        <div class="exp-boss-reward-strip">
                            <span class="exp-boss-reward-tag is-decoy-tag">🔍 Thắng: Loại ô giả · +1 Manh Mối Boss</span>
                        </div>
                    </div>
                </div>
            `;
        } else if (isMajorHub && remDistricts.length > 0) {
            // 2 ĐÔ THỊ LỚN (#10 LEXINGTON & CORVEGA, #13 CAMBRIDGE & COLLEGE SQUARE): 3 THẺ PHÂN KHU UNIQUE VỚI 3 ẢNH .WEBP RIÊNG
            const clrMap = getHubDistrictsClearedMap(node.order);
            const extraPinRequired = clrDistrictsCnt > 0;
            statusPillTxt = `🏙️ ĐÔ THỊ LỚN (${clrDistrictsCnt}/3 PHÂN KHU)`;
            statusPillCls = clrDistrictsCnt > 0 ? "cleared" : "";
            stageContent = `
                <div class="exp-hub-wrap" id="expMajorHubStage">
                    ${pendingQuest ? `
                        <div class="exp-quest-turnin-strip">
                            <button type="button" class="exp-march-btn is-pip" data-cross-quest="${esc(pendingQuest.id)}">${esc(pendingQuest.label)}</button>
                        </div>
                    ` : ""}
                    ${extraPinRequired ? `
                        <div class="exp-hub-continue-bar">
                            <span>✓ Đã dọn ${clrDistrictsCnt}/3 phân khu — có thể tự do rời ra Bản Đồ, hoặc đốt <strong>-8% Pin</strong> để quét tiếp phân khu chưa dọn ngay tại chỗ!</span>
                            <button type="button" class="exp-mode-btn" data-exp-go-map="1">🗺️ Rời ra Bản Đồ</button>
                        </div>
                    ` : ""}
                    <div class="exp-dir-grid is-loc-cards">
                        ${locDef.districts.map((dist, idx) => {
                            const done = Boolean(clrMap[dist.key]);
                            const kbds = ["A", "W", "D"];
                            return `
                                <button type="button"
                                        class="exp-dir-btn exp-loc-card ${done ? "is-done" : ""} card-accent-${idx === 2 ? "boss" : (idx === 0 ? "event" : "arc")}"
                                        data-hub-district="${esc(dist.key)}"
                                        data-hub-cost="${extraPinRequired ? "8" : "0"}"
                                        ${done ? "disabled" : ""}>
                                    <span class="exp-dir-kbd">${kbds[idx]}</span>
                                    <div class="exp-loc-card-thumb">
                                        <img src="${esc(dist.artImage)}" alt="${esc(dist.title)}" decoding="async">
                                        ${done ? `<span class="exp-loc-done-stamp">✓ ĐÃ QUÉT</span>` : (extraPinRequired ? `<span class="exp-loc-pin-stamp">⚡ -8% PIN</span>` : "")}
                                    </div>
                                    <span class="exp-dir-badge accent-${idx === 2 ? "boss" : (idx === 0 ? "event" : "arc")}">${esc(dist.badge)}</span>
                                    <span class="exp-dir-title">${esc(dist.title)}</span>
                                    <span class="exp-dir-sub">${esc(dist.desc)}</span>
                                </button>
                            `;
                        }).join("")}
                    </div>
                </div>
            `;
        } else if (isThicket2) {
            // #20 THICKET EXCAVATIONS BIẾN HÌNH GIAI ĐOẠN 2 (loc_20b_thicket_drained.webp)
            const st2 = locDef && locDef.stage2;
            const scavengeArt = pickContextActionArt("scavenge", node.order, activeRun.runSeed);
            const restCampArt = pickContextActionArt("rest", node.order, activeRun.runSeed);
            statusPillTxt = "☢️ BIẾN HÌNH GĐ2 · HỐ CẠN";
            statusPillCls = "boss";
            stageContent = `
                <div class="exp-hub-wrap" id="expThicketStage2">
                    <div class="exp-dir-grid is-loc-cards">
                        <button type="button" class="exp-dir-btn exp-loc-card card-accent-boss" data-open-loc-event="20" data-loc-sub="stage2">
                            <span class="exp-dir-kbd">A</span>
                            <div class="exp-loc-card-thumb">
                                <img src="${esc(st2 ? st2.artImage : activeBg)}" alt="Pháo Đài Raider Sully Mathis" decoding="async">
                            </div>
                            <span class="exp-dir-badge accent-boss">☢️ BIẾN HÌNH GĐ2 · PHÁO ĐÀI SULLY</span>
                            <span class="exp-dir-title">${esc(st2 ? st2.subtitle : "Pháo Đài Raider Sully Mathis")}</span>
                            <span class="exp-dir-sub">${esc(st2 ? st2.desc : "")}</span>
                        </button>
                        <button type="button" class="exp-dir-btn exp-loc-card card-accent-salvage" data-exp-dir="salvage">
                            <span class="exp-dir-kbd">W</span>
                            <div class="exp-loc-card-thumb">
                                <img src="${esc(scavengeArt)}" alt="Lục Phế Liệu Bờ Mỏ Đá" decoding="async">
                            </div>
                            <span class="exp-dir-badge accent-salvage">⚙️ LỤC PHẾ LIỆU</span>
                            <span class="exp-dir-title">Lục Phế Liệu Bờ Mỏ Đá</span>
                            <span class="exp-dir-sub">Thu gom Run Caps, Tech Scrap hoặc vật phẩm CAMP ven giàn máy bơm.</span>
                        </button>
                        <button type="button" class="exp-dir-btn exp-loc-card card-accent-rest" data-exp-dir="rest">
                            <span class="exp-dir-kbd">D</span>
                            <div class="exp-loc-card-thumb">
                                <img src="${esc(restCampArt)}" alt="Điểm Trú Ẩn Thicket" decoding="async">
                            </div>
                            <span class="exp-dir-badge accent-rest">⛺ TRÚ ẨN DÃ CHIẾN</span>
                            <span class="exp-dir-title">Điểm Trú Ẩn Thicket</span>
                            <span class="exp-dir-sub">Hồi 35% HP đội, Glitch Reboot miễn phí hoặc sửa 50% Robot Ô #5.</span>
                        </button>
                    </div>
                </div>
            `;
        } else if (isCleared && isLocDone && !node.isShop) {
            // QUAY LẠI MỐC ĐÃ CLEARED: KHÔNG BẮT ĐÁNH LẠI SỰ KIỆN CŨ — MỞ MENU TIỆN ÍCH GỌN CÒN HIỆU LỰC
            const hasGalleriaShop = node.order === 23 && fl.galleria_shop_open && !fl.galleria_shop_closed;
            const isPeacefulRest = Boolean(node.isBase || isInhabitedNode(node) || hasGalleriaShop);
            statusPillTxt = "✓ MỐC ĐÃ DỌN · TIỆN ÍCH";
            statusPillCls = "cleared";
            stageContent = `
                <div class="exp-hub-wrap">
                    ${caravanStripHtml}
                    <div class="exp-action-card">
                        <span class="exp-action-kicker">✓ KHU VỰC ĐÃ DỌN SẠCH // MENU TIỆN ÍCH</span>
                        <h4 class="exp-action-title">#${padOrder2(node.order)} ${esc(node.name)}</h4>
                        <div class="exp-action-desc">
                            Hiện trường chính tại địa danh này đã được xử lý xong trong chuyến đi. Bạn có thể dùng các tiện ích còn hiệu lực bên dưới hoặc mở Bản Đồ đi tiếp.
                        </div>
                        <div class="exp-action-btns exp-cleared-utility-btns">
                            ${pendingQuest ? `<button type="button" class="exp-march-btn is-pip" data-cross-quest="${esc(pendingQuest.id)}">${esc(pendingQuest.label)}</button>` : ""}
                            ${hasGalleriaShop ? `<button type="button" class="exp-march-btn is-pip" data-open-shop="${node.order}">🛒 Quầy General Atomics Galleria</button>` : ""}
                            ${isInhabitedNode(node) ? `<button type="button" class="exp-mode-btn" data-exp-dir="rumor">📋 Tin Đồn &amp; Hợp Đồng</button>` : ""}
                            ${isPeacefulRest ? `<button type="button" class="exp-mode-btn" data-exp-dir="rest">⛺ Nghỉ Ngơi An Toàn</button>` : ""}
                            <button type="button" class="exp-march-btn is-pip" data-exp-go-map="1">🗺️ MỞ BẢN ĐỒ ĐI TIẾP</button>
                        </div>
                    </div>
                </div>
            `;
        } else if (node.isShop && locDef) {
            // 4 TRẠM SHOP (#08 Drumlin, #11 Covenant, #12 Bunker Hill, #14 Graygarden) — CẤM LỤC PHẾ LIỆU, ĐỦ ẢNH .WEBP 100%
            const secDone = Boolean(fl[`sec_done_${node.order}`]);
            const shopClosed = (node.order === 11 && Boolean(fl.covenant_shop_closed || fl.covenant_hostile));
            const deezerReady = node.order === 11 && Boolean(fl.covenant_safe_passed) && !fl.covenant_hostile && !fl.deezer_lemonade_used;
            const orderUpPending = node.order === 8 && !fl.drumlin_order_up;
            const rumorArt = pickContextActionArt("rumor", node.order, activeRun.runSeed);
            const restSafeArt = pickContextActionArt("rest", node.order, activeRun.runSeed);
            const dyn2 = getOrRollDynamicEvent2(node);
            const dyn2Def = (dyn2 && dyn2.eventId) ? getDynamicEvent2Def(dyn2.eventId, node) : null;

            const buildDyn2Card = (kbd) => {
                if (!dyn2Def) return "";
                const doneD2 = Boolean(dyn2 && dyn2.done);
                return `
                    <button type="button" class="exp-dir-btn exp-loc-card card-accent-event2 ${doneD2 ? "is-done" : ""}" id="expDyn2EventCardBtn" data-open-dyn2="${esc(dyn2Def.id)}" ${doneD2 ? "disabled" : ""}>
                        <span class="exp-dir-kbd">${kbd}</span>
                        <div class="exp-loc-card-thumb">
                            <img src="${esc(dyn2Def.artImage)}" alt="${esc(dyn2Def.title)}" decoding="async">
                            ${doneD2 ? `<span class="exp-loc-done-stamp">✓ ĐÃ XONG</span>` : `<span class="exp-loc-pin-stamp">⭐ BIẾN CỐ</span>`}
                        </div>
                        <span class="exp-dir-badge accent-event2">${esc(dyn2Def.badge || "⭐ BIẾN CỐ TẠI CHỖ")}</span>
                        <span class="exp-dir-title">${esc(dyn2Def.title)}</span>
                        <span class="exp-dir-sub">${esc(dyn2Def.cardSub || dyn2Def.desc)}</span>
                    </button>
                `;
            };

            const buildRumorCard = (kbd) => `
                <button type="button" class="exp-dir-btn exp-loc-card card-accent-rumor" data-exp-dir="rumor">
                    <span class="exp-dir-kbd">${kbd}</span>
                    <div class="exp-loc-card-thumb">
                        <img src="${esc(rumorArt)}" alt="Tin Đồn & Hợp Đồng ${esc(node.shortName)}" decoding="async">
                    </div>
                    <span class="exp-dir-badge accent-rumor">📋 TIN ĐỒN &amp; HỢP ĐỒNG</span>
                    <span class="exp-dir-title">Tin Đồn &amp; Hợp Đồng ${esc(node.shortName)}</span>
                    <span class="exp-dir-sub">Hỏi tin trinh sát (+1 Manh Mối), nhận hợp đồng dọn mối họa ven làng hoặc đổi nhanh đồ tiếp tế.</span>
                </button>
            `;

            const buildSafeRestCard = (kbd) => `
                <button type="button" class="exp-dir-btn exp-loc-card card-accent-rest" data-exp-dir="rest">
                    <span class="exp-dir-kbd">${kbd}</span>
                    <div class="exp-loc-card-thumb">
                        <img src="${esc(restSafeArt)}" alt="Nghỉ Ngơi An Toàn ${esc(node.shortName)}" decoding="async">
                    </div>
                    <span class="exp-dir-badge accent-rest">⛺ NGHỈ NGƠI AN TOÀN 100%</span>
                    <span class="exp-dir-title">Nghỉ Ngơi An Toàn · ${esc(node.shortName)}</span>
                    <span class="exp-dir-sub">An toàn 100% — hồi 35% HP đội, Glitch Reboot miễn phí hoặc sửa 50% Robot Ô #5.</span>
                </button>
            `;

            let card1Badge = "🛒 TRẠM GIAO DỊCH";
            let card1Title = node.shopLabel || locDef.name;
            let card1Sub = "Mở 3 kệ: Dịch vụ · Kho đồ CAMP · Perk Vault Girl (0% Pin).";
            if (orderUpPending) {
                card1Badge = "⭐ SỰ KIỆN MỞ MÀN · ORDER UP";
                card1Title = "Quán Ăn Drumlin Diner — Order Up";
                card1Sub = locDef.desc;
            } else if (node.order === 11) {
                card1Title = shopClosed ? "Cổng Làng Covenant (Quầy Đã Đóng)" : "Cổng Làng Covenant & Quầy Penny";
                card1Sub = shopClosed ? "Covenant đã cắt đứt giao dịch sau sự cố The Compound." : "S.A.F.E. Test ➔ Quầy Penny Fitzgerald + Nước Chanh Deezer hồi 25% HP.";
            } else if (node.order === 12) {
                card1Title = "Thương Xá Cricket & Deb";
                card1Sub = "Kệ VIP 4 lá Perk · Hàng hiếm Vành Đai 4 · Quán Bar Joe Savoldi.";
            } else if (node.order === 14) {
                card1Title = "Game Show & Quầy Giám Sát Greene";
                card1Sub = "Game Show Đố Vui (+60 Caps) · Sửa Robot #5 -30% · Perk hệ INT.";
            }

            const shopCard1 = `
                <button type="button" class="exp-dir-btn exp-loc-card card-accent-shop ${shopClosed ? "is-done" : ""}" data-open-shop="${node.order}" ${shopClosed ? "disabled" : ""}>
                    <span class="exp-dir-kbd">A</span>
                    <div class="exp-loc-card-thumb">
                        <img src="${esc(activeBg)}" alt="${esc(card1Title)}" decoding="async">
                    </div>
                    <span class="exp-dir-badge accent-shop">${esc(card1Badge)}</span>
                    <span class="exp-dir-title">${esc(card1Title)}</span>
                    <span class="exp-dir-sub">${esc(card1Sub)}</span>
                </button>
            `;

            const extraTopBtns = [];
            if (pendingQuest) {
                extraTopBtns.push(`<button type="button" class="exp-march-btn is-pip" data-cross-quest="${esc(pendingQuest.id)}">${esc(pendingQuest.label)}</button>`);
            }
            if (deezerReady) {
                extraTopBtns.push(`<button type="button" class="exp-mode-btn" data-cross-quest="deezer_lemonade">🍋 Uống Nước Chanh Deezer miễn phí (+25% HP)</button>`);
            }
            if (node.order === 12 && locDef.secondaryEvent && !secDone) {
                extraTopBtns.push(`<button type="button" class="exp-mode-btn" data-open-loc-event="12" data-loc-sub="secondary">📜 ${esc(locDef.secondaryEvent.title)}</button>`);
            }

            let shopCardsHtml = "";
            let shopGridCls = "exp-dir-grid is-loc-cards";
            if (node.order === 12) {
                // #12 Bunker Hill: 4 thẻ đều có ảnh .webp (Shop · Caravan · Tin Đồn & Hợp Đồng · Nghỉ Ngơi An Toàn)
                shopGridCls = "exp-dir-grid is-loc-cards cols-4";
                const caravanCard = `
                    <button type="button" class="exp-dir-btn exp-loc-card card-accent-shop" id="expOpenCaravanHubBtn" data-open-caravan-hub="1">
                        <span class="exp-dir-kbd">W</span>
                        <div class="exp-loc-card-thumb">
                            <img src="${esc(activeBg)}" alt="Bến Đỗ Caravan Bunker Hill" decoding="async">
                        </div>
                        <span class="exp-dir-badge accent-shop">🚚 BẾN ĐỖ CARAVAN · 0% PIN</span>
                        <span class="exp-dir-title">Hộ Tống Caravan Xuyên Bản Đồ</span>
                        <span class="exp-dir-sub">${esc(locDef.caravanDesc || "Lucas Miller & Trashcan Carla đang chuẩn bị xuất phát lên phía Bắc.")}</span>
                    </button>
                `;
                const cRumorOrDyn2 = (dyn2Def && dyn2.replacedSlot === "center") ? buildDyn2Card("D") : buildRumorCard("D");
                const cRestOrDyn2 = (dyn2Def && dyn2.replacedSlot === "right") ? buildDyn2Card("R") : buildSafeRestCard("R");
                shopCardsHtml = `${shopCard1}${caravanCard}${cRumorOrDyn2}${cRestOrDyn2}`;
            } else if (locDef.secondaryEvent) {
                // #11 Covenant & #14 Graygarden: 4 thẻ đều có ảnh .webp (Shop · Sự Kiện Phụ · Tin Đồn & Hợp Đồng · Nghỉ Ngơi An Toàn)
                shopGridCls = "exp-dir-grid is-loc-cards cols-4";
                const sec = locDef.secondaryEvent;
                const secArt = sec.artImage || activeBg;
                const westonTurnIn = node.order === 14 && fl.weston_water_fixed && !fl.weston_quest_returned;
                const secCard = `
                    <button type="button" class="exp-dir-btn exp-loc-card card-accent-${westonTurnIn ? "shop" : "arc"} ${(secDone && !westonTurnIn) ? "is-done" : ""}" data-open-loc-event="${node.order}" data-loc-sub="secondary" ${(secDone && !westonTurnIn) ? "disabled" : ""}>
                        <span class="exp-dir-kbd">W</span>
                        <div class="exp-loc-card-thumb">
                            <img src="${esc(secArt)}" alt="${esc(sec.title)}" decoding="async">
                            ${(secDone && !westonTurnIn) ? `<span class="exp-loc-done-stamp">✓ ĐÃ XONG</span>` : ""}
                        </div>
                        <span class="exp-dir-badge accent-${westonTurnIn ? "shop" : "arc"}">${esc(westonTurnIn ? "📜 TRẢ QUEST WESTON" : sec.badge)}</span>
                        <span class="exp-dir-title">${esc(sec.title)}</span>
                        <span class="exp-dir-sub">${esc(sec.desc)}</span>
                    </button>
                `;
                const cRumorOrDyn2 = (dyn2Def && dyn2.replacedSlot === "center") ? buildDyn2Card("D") : buildRumorCard("D");
                const cRestOrDyn2 = (dyn2Def && dyn2.replacedSlot === "right") ? buildDyn2Card("R") : buildSafeRestCard("R");
                shopCardsHtml = `${shopCard1}${secCard}${cRumorOrDyn2}${cRestOrDyn2}`;
            } else {
                // #08 Drumlin Diner: 3 thẻ đều có ảnh .webp (Shop/Order Up · Tin Đồn & Hợp Đồng · Nghỉ Ngơi An Toàn)
                const c2 = (dyn2Def && dyn2.replacedSlot === "center") ? buildDyn2Card("W") : buildRumorCard("W");
                const c3 = (dyn2Def && dyn2.replacedSlot === "right") ? buildDyn2Card("D") : buildSafeRestCard("D");
                shopCardsHtml = `${shopCard1}${c2}${c3}`;
            }

            if (dyn2Def && !dyn2.done) {
                statusPillTxt = "⭐ 2 SỰ KIỆN TẠI CHỖ";
                statusPillCls = "boss";
            }

            stageContent = `
                <div class="exp-hub-wrap">
                    ${caravanStripHtml}
                    ${extraTopBtns.length ? `<div class="exp-quest-turnin-strip">${extraTopBtns.join("")}</div>` : ""}
                    <div class="${shopGridCls}">
                        ${shopCardsHtml}
                    </div>
                </div>
            `;
        } else {
            // 23 ĐỊA DANH THƯỜNG CHƯA DỌN: 3 THẺ ĐỀU CÓ ẢNH .WEBP ĐỒNG ĐỀU + 9 KHU DÂN CƯ DÙNG TIN ĐỒN + 45% ĐỘT BIẾN 2 SỰ KIỆN
            const isInhabited = isInhabitedNode(node);
            const isSafeZoneRest = Boolean(node.isBase || isInhabited || Number(node.tier || 1) <= 2);
            const scavengeArt = pickContextActionArt("scavenge", node.order, activeRun.runSeed);
            const rumorArt = pickContextActionArt("rumor", node.order, activeRun.runSeed);
            const restArt = pickContextActionArt("rest", node.order, activeRun.runSeed);
            const dyn2 = getOrRollDynamicEvent2(node);
            const dyn2Def = (dyn2 && dyn2.eventId) ? getDynamicEvent2Def(dyn2.eventId, node) : null;

            const restHint = isSafeZoneRest
                ? "An toàn 100% — hồi 35% HP, Glitch Reboot miễn phí hoặc sửa 50% Robot Ô #5."
                : "Vành Đai 3–4: tốn -6% Pin dựng rào điện an toàn hoặc nghỉ trần (25% bị đánh úp đêm).";
            const salvageHint = Number(node.tier || 1) >= 2
                ? "Đào Run Caps, Tech Scrap hoặc vật phẩm CAMP (có tỷ lệ đụng quái bản địa canh đồ, thắng ăn đậm hơn)."
                : "Đào Run Caps, Tech Scrap hoặc vật phẩm CAMP quanh khu vực.";

            const buildDyn2StdCard = (kbd) => {
                const doneD2 = Boolean(dyn2 && dyn2.done);
                return `
                    <button type="button" class="exp-dir-btn exp-loc-card card-accent-event2 ${doneD2 ? "is-done" : ""}" id="expDyn2EventCardBtn" data-open-dyn2="${esc(dyn2Def.id)}" ${doneD2 ? "disabled" : ""}>
                        <span class="exp-dir-kbd">${kbd}</span>
                        <div class="exp-loc-card-thumb">
                            <img src="${esc(dyn2Def.artImage)}" alt="${esc(dyn2Def.title)}" decoding="async">
                            ${doneD2 ? `<span class="exp-loc-done-stamp">✓ ĐÃ XONG</span>` : `<span class="exp-loc-pin-stamp">⭐ BIẾN CỐ</span>`}
                        </div>
                        <span class="exp-dir-badge accent-event2">${esc(dyn2Def.badge || "⭐ BIẾN CỐ TẠI CHỖ")}</span>
                        <span class="exp-dir-title">${esc(dyn2Def.title)}</span>
                        <span class="exp-dir-sub">${esc(dyn2Def.cardSub || dyn2Def.desc)}</span>
                    </button>
                `;
            };

            const card2Html = (dyn2Def && dyn2.replacedSlot === "center")
                ? buildDyn2StdCard("W")
                : (isInhabited
                    ? `
                        <button type="button" class="exp-dir-btn exp-loc-card card-accent-rumor" data-exp-dir="rumor">
                            <span class="exp-dir-kbd">W</span>
                            <div class="exp-loc-card-thumb">
                                <img src="${esc(rumorArt)}" alt="Tin Đồn & Hợp Đồng ${esc(node.shortName)}" decoding="async">
                            </div>
                            <span class="exp-dir-badge accent-rumor">📋 TIN ĐỒN &amp; HỢP ĐỒNG</span>
                            <span class="exp-dir-title">Tin Đồn &amp; Hợp Đồng ${esc(node.shortName)}</span>
                            <span class="exp-dir-sub">Hỏi tin trinh sát (+1 Manh Mối), nhận hợp đồng dọn mối họa ven làng hoặc đổi nhanh đồ tiếp tế.</span>
                        </button>
                    `
                    : `
                        <button type="button" class="exp-dir-btn exp-loc-card card-accent-salvage" data-exp-dir="salvage">
                            <span class="exp-dir-kbd">W</span>
                            <div class="exp-loc-card-thumb">
                                <img src="${esc(scavengeArt)}" alt="Lục Phế Liệu ${esc(node.shortName)}" decoding="async">
                            </div>
                            <span class="exp-dir-badge accent-salvage">⚙️ LỤC PHẾ LIỆU</span>
                            <span class="exp-dir-title">Lục Phế Liệu ${esc(node.shortName)}</span>
                            <span class="exp-dir-sub">${esc(salvageHint)}</span>
                        </button>
                    `);

            const card3Html = (dyn2Def && dyn2.replacedSlot === "right")
                ? buildDyn2StdCard("D")
                : `
                    <button type="button" class="exp-dir-btn exp-loc-card card-accent-rest" data-exp-dir="rest">
                        <span class="exp-dir-kbd">D</span>
                        <div class="exp-loc-card-thumb">
                            <img src="${esc(restArt)}" alt="${isInhabited || node.isBase ? "Nghỉ Ngơi An Toàn" : "Trú Ẩn"} ${esc(node.shortName)}" decoding="async">
                        </div>
                        <span class="exp-dir-badge accent-rest">${isInhabited || node.isBase ? "⛺ NGHỈ NGƠI AN TOÀN" : "⛺ TRÚ ẨN DÃ CHIẾN"}</span>
                        <span class="exp-dir-title">${isInhabited || node.isBase ? `Nghỉ Ngơi An Toàn · ${esc(node.shortName)}` : `Trú Ẩn Tại ${esc(node.shortName)}`}</span>
                        <span class="exp-dir-sub">${esc(restHint)}</span>
                    </button>
                `;

            if (dyn2Def && !dyn2.done) {
                statusPillTxt = "⭐ 2 SỰ KIỆN TẠI CHỖ";
                statusPillCls = "boss";
            }

            stageContent = `
                <div class="exp-hub-wrap">
                    ${caravanStripHtml}
                    ${pendingQuest ? `
                        <div class="exp-quest-turnin-strip">
                            <button type="button" class="exp-march-btn is-pip" data-cross-quest="${esc(pendingQuest.id)}">${esc(pendingQuest.label)}</button>
                        </div>
                    ` : ""}
                    <div class="exp-dir-grid is-loc-cards">
                        <button type="button" class="exp-dir-btn exp-loc-card card-accent-event" id="expLocUniqueCardBtn" data-open-loc-event="${node.order}" data-loc-sub="main">
                            <span class="exp-dir-kbd">A</span>
                            <div class="exp-loc-card-thumb">
                                <img src="${esc(activeBg)}" alt="${esc(locDef ? locDef.name : node.name)}" decoding="async">
                            </div>
                            <span class="exp-dir-badge accent-event">⭐ SỰ KIỆN ĐẶC THÙ · #${padOrder2(node.order)}</span>
                            <span class="exp-dir-title">${esc(locDef ? locDef.subtitle : node.name)}</span>
                            <span class="exp-dir-sub">${esc(locDef ? locDef.desc : node.brief)}</span>
                        </button>
                        ${card2Html}
                        ${card3Html}
                    </div>
                </div>
            `;
        }

        vp.innerHTML = `
            <div class="exp-explore-screen">
                <img class="exp-fp-bg ${camCls}" src="${esc(activeBg)}" alt="${esc(node.name)}" decoding="async">
                <div class="exp-fp-scrim"></div>
                <div class="exp-fp-hud-top">
                    <div class="exp-fp-title-box">
                        <div class="exp-fp-code">#${String(node.order).padStart(2, "0")} · ${esc(node.tierName)} · HỆ SỐ ×${Number(node.rewardMult).toFixed(1)}${activeRun.radstorm ? " · ☢️ RADSTORM ×2" : ""}</div>
                        <div class="exp-fp-name">${esc(node.name)}</div>
                        <div class="exp-fp-brief">${esc((locDef && locDef.subtitle) ? locDef.subtitle : node.brief)}</div>
                    </div>
                    <span class="exp-fp-status-pill ${statusPillCls}">${esc(statusPillTxt)}</span>
                </div>
                <div class="exp-dir-stage">${stageContent}</div>
            </div>
        `;
    }

    // --- STATE: ENCOUNTER (2 CỘT CÓ ẢNH MINH HỌA THẬT + 29 ĐỊA DANH ĐẶC THÙ + 68 ENCOUNTERS + CUỐN S.P.E.C.I.A.L.) ---
    function renderViewportEncounter(vp) {
        const data = getExpData();
        const node = getNodeByOrder(activeRun.currentOrder);
        const encState = activeRun.encounter;
        if (!node || !encState) return;
        const enc = encState.def;
        const artSrc = enc.artImage || getLocationActiveArt(node.order) || node.scene;
        const artKind = enc.artKind || "scene";
        const artCap = enc.artCaption || enc.title;
        const isAltPerkArt = artKind === "alt_perk";

        const previewSlugs = (enc.preview_alt_perks || enc.preview_perks || []).filter((sl) => data && data.perks && data.perks[sl]);
        const previewHtml = previewSlugs.length
            ? `
                <div class="exp-enc-alt-showcase">
                    ${previewSlugs.map((sl) => {
                        const pk = data.perks[sl];
                        return `
                            <button type="button" class="exp-enc-alt-chip" data-perk-zoom="${esc(sl)}" title="Bấm phóng to ${esc(pk.name)}">
                                <img class="vg-perk-ico" src="${esc(pk.icon)}" alt="${esc(pk.name)}" decoding="async">
                                <span><strong>${esc(pk.name)}</strong><small>${esc(pk.source_game || "ALT")}</small></span>
                            </button>
                        `;
                    }).join("")}
                </div>
            `
            : "";

        let bodyHtml = "";
        if (encState.awaitingSpecialBook) {
            const spStats = computeSquadSpecialMax(activeRun.party || []);
            bodyHtml = `
                <div class="exp-special-book-box" id="expSpecialBookBox">
                    <div class="exp-special-book-head">📖 YOU'RE S.P.E.C.I.A.L.! — CHỌN 1 CHỈ SỐ CỘNG +2 TỚI HẾT CHUYẾN</div>
                    <div class="exp-special-book-grid">
                        ${SPECIAL_COLS.map(({ k, full }) => {
                            const curV = (spStats[k] && spStats[k].val) || 0;
                            return `
                                <button type="button" class="exp-special-book-btn" data-special-book-col="${k}" title="${esc(full)}">
                                    <strong>${k}</strong>
                                    <span>${curV} ➔ ${Math.min(12, curV + 2)}</span>
                                </button>
                            `;
                        }).join("")}
                    </div>
                </div>
            `;
        } else if (encState.resolved) {
            const pend = encState.isRoadEncounter ? (activeRun.pendingTravel || activeRun.pendingTravelResume) : null;
            const pendTargetOrd = pend ? Number(pend.targetNodeId || pend.destOrder || 0) : 0;
            const pendDestNode = pendTargetOrd > 0 ? getNodeByOrder(pendTargetOrd) : null;
            const lm = encState.locMeta;
            const hubRem = (lm && lm.isMajorDistrict) ? getRemainingHubDistricts(lm.order) : [];
            bodyHtml = `
                <div class="exp-enc-story" style="border-left-color:#34d399;background:rgba(6,78,59,0.28);color:#ecfdf5;">
                    ${esc(encState.resultText)}
                </div>
                <div class="exp-action-btns" style="justify-content:flex-end;">
                    ${hubRem.length > 0
                        ? `<button type="button" class="exp-march-btn" data-hub-continue-scan="${lm.order}">⚡ Quét tiếp phân khu khác (-8% Pin · còn ${hubRem.length})</button>`
                        : ""}
                    ${pend && pendDestNode
                        ? `<button type="button" class="exp-march-btn is-pip" data-resume-road-travel="${pendDestNode.order}">▶ Tiếp tục hành quân tới #${padOrder2(pendDestNode.order)} ${esc(pendDestNode.shortName)}</button>
                           <button type="button" class="exp-mode-btn" data-cancel-pending-travel="1">⏹ Dừng lại tại #${padOrder2(activeRun.currentOrder)}</button>`
                        : `<button type="button" class="exp-march-btn is-pip" data-exp-go-map="1">🗺️ QUAY VỀ BẢN ĐỒ (⚡ ${activeRun.fusionCore}% PIN · 🟡 ${activeRun.runCaps} CAPS)</button>`}
                </div>
            `;
        } else {
            const choicesHtml = (enc.choices || []).map((ch) => {
                const autoMatch = findChoiceAutoPass(ch.autopass_perk, ch.autopass_companion);
                const chkInfo = calcSpecialCheckRate(ch.check_special);
                const payChk = canPayChoiceCost(ch.cost);

                let badgeHtml = `<span class="exp-enc-badge safe">CHỌN</span>`;
                let cardCls = "";
                let icoHtml = "";

                if (ch.persica_action) {
                    if (ch.persica_action.type === "leave") badgeHtml = `<span class="exp-enc-badge safe">RỜI ĐI</span>`;
                    else {
                        cardCls = ch.persica_action.type === "sacrifice_expand" ? "is-gold" : "";
                        badgeHtml = `<span class="exp-enc-badge gold">🧪 +${ch.persica_action.delta || 1} KHE PERK</span>`;
                    }
                } else if (ch.outpost_action) {
                    if (ch.outpost_action === "leave") badgeHtml = `<span class="exp-enc-badge safe">↩ BAO VÂY</span>`;
                    else if (ch.outpost_action === "direct_assault") badgeHtml = `<span class="exp-enc-badge elite">⚔️ ĐỘT KÍCH</span>`;
                    else {
                        cardCls = "is-gold";
                        badgeHtml = `<span class="exp-enc-badge gold">★ PHÁ CHIẾN THUẬT</span>`;
                    }
                } else if (ch.reqFlag) {
                    cardCls = "is-gold";
                    badgeHtml = `<span class="exp-enc-badge gold">🔗 MÓC CHÉO</span>`;
                } else if (ch.special_book_pick) {
                    cardCls = "is-gold";
                    badgeHtml = `<span class="exp-enc-badge gold">📖 +2 S.P.E.C.I.A.L.</span>`;
                } else if (ch.squadVariantAutoPass) {
                    cardCls = "is-gold";
                    badgeHtml = `<span class="exp-enc-badge gold">🤝 ĐỒNG ĐỘI · AUTO-PASS 100%</span>`;
                } else if (autoMatch) {
                    cardCls = "is-gold";
                    icoHtml = `<img class="vg-perk-ico" src="${esc(autoMatch.perk.icon)}" alt="" decoding="async">`;
                    badgeHtml = `<span class="exp-enc-badge gold">★ AUTO-PASS 100% · ${esc(autoMatch.reason)}</span>`;
                } else if (ch.chaFreePass) {
                    cardCls = "is-gold";
                    badgeHtml = `<span class="exp-enc-badge pass">✓ CHA ≥ 7 · MIỄN PHÍ</span>`;
                } else if (ch.check_special) {
                    if (chkInfo.rate >= 100) {
                        badgeHtml = `<span class="exp-enc-badge pass">✓ ${esc(chkInfo.stat)} ${chkInfo.cur}/${chkInfo.dc} · 100%</span>`;
                    } else if (ch.fallback_combat) {
                        badgeHtml = `<span class="exp-enc-badge elite">⚔️ GIAO TRANH (${esc(chkInfo.stat)} ${chkInfo.cur}/${chkInfo.dc})</span>`;
                    } else {
                        badgeHtml = `<span class="exp-enc-badge gamble">🎲 ĐÁNH LIỀU ${chkInfo.rate}% (${esc(chkInfo.stat)} ${chkInfo.cur}/${chkInfo.dc})</span>`;
                    }
                } else if (ch.multi_wave) {
                    badgeHtml = `<span class="exp-enc-badge elite">🔥 ${ch.multi_wave.waves} ĐỢT LIÊN HOÀN</span>`;
                } else if (ch.trigger_combat) {
                    badgeHtml = `<span class="exp-enc-badge elite">⚔️ GIAO TRANH</span>`;
                }

                const costParts = [];
                if (ch.cost) {
                    if (ch.cost.caps) costParts.push(`-${ch.cost.caps} Caps`);
                    if (ch.cost.hp_pct) costParts.push(`-${ch.cost.hp_pct}% HP`);
                    if (ch.cost.max_hp_pct) costParts.push(`-${ch.cost.max_hp_pct}% Max HP`);
                    if (ch.cost.fusion_core) costParts.push(`-${ch.cost.fusion_core}% Pin`);
                    if (ch.cost.item) {
                        const itD = data && data.fieldItems && data.fieldItems[ch.cost.item];
                        costParts.push(`-1 ${itD ? itD.name : ch.cost.item}`);
                    }
                    if (ch.cost.item_bundle_label) costParts.push(`-${ch.cost.item_bundle_label}`);
                    if (ch.cost.min_active_perks) costParts.push(`Hy sinh 1 Perk`);
                }

                return `
                    <button type="button" class="exp-enc-btn ${cardCls}" data-enc-choice="${esc(ch.id)}" ${payChk.ok ? "" : "disabled"}>
                        <div class="exp-enc-left">
                            ${icoHtml}
                            <div>
                                <div class="exp-enc-title">${esc(ch.id)}) ${esc(ch.label)}${costParts.length ? ` <span class="exp-enc-cost">[${esc(costParts.join(" · "))}]</span>` : ""}</div>
                                <div class="exp-enc-sub">${esc(ch.desc || "")}${!payChk.ok ? ` — <strong style="color:#fca5a5;">${esc(payChk.reason)}</strong>` : ""}</div>
                                ${ch.tag ? `<div class="exp-enc-tag-chip">${esc(ch.tag)}</div>` : ""}
                            </div>
                        </div>
                        ${badgeHtml}
                    </button>
                `;
            }).join("");

            bodyHtml = `<div class="exp-enc-choices">${choicesHtml}</div>`;
        }

        const pSlot = getPerkSlotUsage();
        const extraPersicaPill = enc.id === "E_PERSICA_LAB"
            ? `<span class="exp-perk-cap-pill ${pSlot.isFull ? "is-full" : ""}" style="margin-left:8px;">KHE PERK: ${pSlot.used}/${pSlot.max}</span>`
            : "";

        vp.innerHTML = `
            <div class="exp-explore-screen">
                <img class="exp-fp-bg cam-${esc(activeRun.cameraPose || "left")}" src="${esc(artSrc)}" alt="${esc(node.name)}" decoding="async">
                <div class="exp-fp-scrim"></div>
                <div class="exp-dir-stage">
                    <div class="exp-enc-card has-art">
                        <div class="exp-enc-art-col kind-${esc(artKind)}">
                            <div class="exp-enc-art-frame">
                                <img class="${isAltPerkArt ? "vg-perk-ico is-giant-alt" : ""}" src="${esc(artSrc)}" alt="${esc(artCap)}" decoding="async">
                            </div>
                            <div class="exp-enc-art-cap">${esc(artCap)}</div>
                        </div>
                        <div class="exp-enc-main-col">
                            <div class="exp-enc-kicker-row">
                                <span class="exp-action-kicker">${esc(enc.signal || "❓ SỰ KIỆN ĐẤT HOANG")}</span>
                                ${extraPersicaPill}
                            </div>
                            <h4 class="exp-action-title" style="text-align:left;">${esc(enc.title)}</h4>
                            <div class="exp-enc-story">${esc(enc.desc)}</div>
                            ${previewHtml}
                            ${bodyHtml}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // --- STATE: SHOP (AVATAR CHỦ SHOP + KHO RANDOM GIỚI HẠN + TƯƠNG TÁC LORE + TRẦN 6 KHE PERK) ---
    function renderViewportShop(vp) {
        const data = getExpData();
        const ord = activeRun.activeShopOrder || activeRun.currentOrder;
        const node = getNodeByOrder(ord);
        const st = getOrBuildShopStock(ord);
        if (!st || !data) return;
        const def = st.def || {};
        const isRoam = Boolean(st.isRoaming);
        const discPct = Math.round(getShopDiscountRate(ord, isRoam) * 100);
        const pSlot = getPerkSlotUsage();
        const hasOffline = (activeRun.party || []).some((u) => u && (u.offline || u.hp <= 0));
        const hasChahge = Boolean(activeRun.flags && activeRun.flags.has_chahge_cahd && node && node.tier >= 3 && !st.chahgeRedeemed);

        const pHeal = calcShopPrice(45, ord, def.healDiscount || 0, isRoam);
        const pRevive = calcShopPrice(65, ord, def.healDiscount || 0, isRoam);
        const pRobo = st.freeRobotRepair ? 0 : calcShopPrice(35, ord, (def.robotDiscount || 0) + (activeRun.flags.gold_paint_shop ? 0.5 : 0), isRoam);
        const pPin = calcShopPrice(40, ord, 0, isRoam);
        const pReroll = calcShopPrice(20, ord, 0, isRoam);

        const avatarSrc = def.avatar || "assets/patrol/vendors/carla.webp";
        const avatarAltSrc = def.avatarAlt || "";

        // Nút tương tác Lore đặc thù từng Trạm Shop (Drumlin Diner đã xử lý qua Quest Order Up trước khi mở Shop!)
        const loreBtns = [];
        if (!isRoam && ord === 14) {
            const qDone = Boolean(activeRun.flags && activeRun.flags.graygarden_quiz_done);
            loreBtns.push(`<button type="button" class="exp-shop-lore-btn game" data-shop-action="graygarden_quiz_open" ${qDone ? "disabled" : ""} title="1 lần/chuyến: Trả lời đúng nhận +60 Caps & 1 lần Sửa Robot Ô #5 miễn phí!">🎙️ ${qDone ? "Đã thi Game Show Graygarden" : "Tham gia Game Show Đố Vui (+60 Caps)"}</button>`);
        }
        if (isRoam) {
            const flirted = Boolean(activeRun.flags && activeRun.flags.carla_flirt_disc);
            loreBtns.push(`<button type="button" class="exp-shop-lore-btn charm" data-shop-action="carla_flirt" ${flirted ? "disabled" : ""}>💬 ${flirted ? "Đã mở giảm giá -10% Carla" : "\"Chỉ đang đi tìm tình yêu thôi, người đẹp à\""}</button>`);
            loreBtns.push(`<button type="button" class="exp-shop-lore-btn danger" data-shop-action="carla_rob" title="Hốt +90 Caps + 2 đồ CAMP nhưng Carla sẽ biến mất vĩnh viễn khỏi chuyến đi!">🔫 Cướp Hàng Carla (+90 Caps · Mất vĩnh viễn)</button>`);
        }
        if (hasChahge) {
            loreBtns.push(`<button type="button" class="exp-shop-lore-btn game" data-shop-action="redeem_chahge">💳 Đổi Thẻ Chahge Cahd!</button>`);
        }

        const headerHtml = `
            <div class="exp-shop-head is-living">
                <div class="exp-shop-vendor-box">
                    <div class="exp-shop-avatar-wrap">
                        <img src="${esc(avatarSrc)}" alt="${esc(def.keeper || "Thương nhân")}" decoding="async">
                        ${avatarAltSrc ? `<img class="exp-shop-avatar-sub" src="${esc(avatarAltSrc)}" alt="Deb" decoding="async">` : ""}
                    </div>
                    <div class="exp-shop-vendor-meta">
                        <span class="exp-action-kicker" style="color:#fbbf24;">🛒 ${isRoam ? "THƯƠNG NHÂN LƯU ĐỘNG" : "TRẠM TIẾP TẾ COMMONWEALTH · 0% PIN"}</span>
                        <h4 class="exp-shop-title">${esc(def.label || "Trạm Tiếp Tế")} — <span>${esc(def.keeper || "Trashcan Carla")}</span></h4>
                        <div class="exp-shop-role">${esc(def.role || def.specialty || "")}${discPct > 0 ? ` · <strong style="color:#34d399;">Giảm giá: -${discPct}%</strong>` : ""}</div>
                        <div class="exp-shop-quote">“${esc(st.dialogue || "")}”</div>
                    </div>
                </div>
                <div class="exp-shop-head-right">
                    <span class="exp-shop-caps-big">🟡 ${activeRun.runCaps} CAPS</span>
                    <span class="exp-perk-cap-pill ${pSlot.isFull ? "is-full" : ""}">PERK: ${pSlot.used}/${pSlot.max}</span>
                    <button type="button" class="exp-mode-btn" data-exp-go-map="1">🗺️ Rời Shop</button>
                </div>
            </div>
        `;

        // Màn chắn S.A.F.E. Test tại #11 Covenant trước khi mở quầy Penny
        if (!isRoam && ord === 11 && (st.safeTestStep >= 0 || st.safeTestFailed)) {
            const qList = Array.isArray(def.safeTest) ? def.safeTest : [];
            const curQ = qList[st.safeTestStep];
            let safeBody = "";
            if (st.safeTestFailed) {
                safeBody = `
                    <div class="exp-shop-gate-card is-hostile">
                        <span class="exp-action-kicker" style="color:#fca5a5;">🚫 CỔNG COVENANT ĐÃ KHÓA</span>
                        <h4>Bạn đã chọc giận hội đồng gác cổng Covenant!</h4>
                        <p>Quầy hàng của Penny Fitzgerald đã sập cửa sắt. Bạn có thể rút lui an toàn về Bản Đồ hoặc xông thẳng vào giao tranh với bảo vệ Covenant!</p>
                        <div class="exp-action-btns">
                            <button type="button" class="exp-mode-btn" data-exp-go-map="1">🗺️ Rút lui về Bản Đồ</button>
                            <button type="button" class="exp-march-btn" data-shop-action="covenant_assault">⚔️ XÔNG VÀO ĐÁNH BẢO VỆ COVENANT</button>
                        </div>
                    </div>
                `;
            } else if (curQ) {
                safeBody = `
                    <div class="exp-shop-gate-card">
                        <span class="exp-action-kicker" style="color:#34d399;">📋 BÀI KIỂM TRA S.A.F.E. TEST — CỔNG COVENANT (${st.safeTestStep + 1}/${qList.length})</span>
                        <h4>${esc(curQ.q)}</h4>
                        <div class="exp-enc-choices">
                            ${curQ.options.map((opt, oi) => `
                                <button type="button" class="exp-enc-btn" data-shop-action="safe_answer" data-shop-param="${oi}">
                                    <div class="exp-enc-left"><div class="exp-enc-title">${String.fromCharCode(65 + oi)}) ${esc(opt.label)}</div></div>
                                    <span class="exp-enc-badge safe">TRẢ LỜI</span>
                                </button>
                            `).join("")}
                        </div>
                        <div class="exp-action-btns" style="margin-top:8px;">
                            <button type="button" class="exp-shop-lore-btn danger" data-shop-action="safe_refuse">🚫 Từ chối làm bài kiểm tra</button>
                        </div>
                    </div>
                `;
            }
            vp.innerHTML = `<div class="exp-shop-screen">${headerHtml}<div class="exp-shop-shelves">${safeBody}</div></div>`;
            return;
        }

        // Hộp Game Show Đố Vui nội tuyến tại #14 Graygarden
        const gameShowHtml = (st.gameShowOpen && st.gameShowQ) ? `
            <div class="exp-shop-gate-card is-quiz">
                <span class="exp-action-kicker" style="color:#fbbf24;">🎙️ GAME SHOW ĐỐ VUI GRAYGARDEN (1 LẦN/CHUYẾN)</span>
                <h4>${esc(st.gameShowQ.q)}</h4>
                <div class="exp-enc-choices">
                    ${st.gameShowQ.options.map((opt, oi) => `
                        <button type="button" class="exp-enc-btn" data-shop-action="graygarden_quiz_ans" data-shop-param="${oi}">
                            <div class="exp-enc-left"><div class="exp-enc-title">${String.fromCharCode(65 + oi)}) ${esc(opt.label)}</div></div>
                            <span class="exp-enc-badge gold">CHỌN ĐÁP ÁN</span>
                        </button>
                    `).join("")}
                </div>
            </div>
        ` : "";

        // Vật phẩm trên kệ (4-5 món random stock 1..3) + đồ dư trong túi để bán lại 50%
        const shelfItemIds = new Set((st.items || []).map((x) => x.id));
        const extraSellItems = Object.values(data.fieldItems || {}).filter((it) => !shelfItemIds.has(it.id) && (activeRun.bag[it.id] || 0) > 0);

        vp.innerHTML = `
            <div class="exp-shop-screen">
                ${headerHtml}
                ${loreBtns.length ? `<div class="exp-shop-lore-bar">${loreBtns.join("")}</div>` : ""}
                <div class="exp-shop-shelves">
                    ${gameShowHtml}
                    <!-- KỆ 1: DỊCH VỤ (5 DỊCH VỤ CÂN BẰNG — ĐÃ GỠ NÚT OP RÈN +1 RANK) -->
                    <section class="exp-shop-shelf">
                        <div class="exp-shelf-title">1. DỊCH VỤ KỸ THUẬT &amp; Y TẾ</div>
                        <div class="exp-shop-svc-grid cols-5">
                            <button type="button" class="exp-shop-svc-btn" data-shop-action="heal_team" ${activeRun.runCaps < pHeal ? "disabled" : ""}>
                                <span>💉 Hồi 50% HP đội</span><strong>🟡 ${pHeal}</strong>
                            </button>
                            <button type="button" class="exp-shop-svc-btn" data-shop-action="revive_clean" ${(!hasOffline || activeRun.runCaps < pRevive) ? "disabled" : ""}>
                                <span>🏥 Hồi sinh sạch (60% HP)</span><strong>🟡 ${pRevive}</strong>
                            </button>
                            <button type="button" class="exp-shop-svc-btn is-free" data-shop-action="glitch_reboot" ${!hasOffline ? "disabled" : ""}>
                                <span>⚡ Glitch Reboot (50% HP+Glitch)</span><strong>MIỄN PHÍ</strong>
                            </button>
                            <button type="button" class="exp-shop-svc-btn ${st.freeRobotRepair ? "is-free" : ""}" data-shop-action="repair_comp" ${(!activeRun.companion || activeRun.runCaps < pRobo) ? "disabled" : ""}>
                                <span>🤖 Sửa 100% Robot Ô #5</span><strong>${st.freeRobotRepair ? "MIỄN PHÍ" : `🟡 ${pRobo}`}</strong>
                            </button>
                            <button type="button" class="exp-shop-svc-btn" data-shop-action="charge_pin" ${(activeRun.fusionCore >= 100 || activeRun.runCaps < pPin) ? "disabled" : ""}>
                                <span>⚡ Sạc +40% Fusion Core</span><strong>🟡 ${pPin}</strong>
                            </button>
                        </div>
                    </section>

                    <!-- KỆ 2: KHO VẬT PHẨM GIỚI HẠN (ICON .WEBP THẬT + STOCK CÒN X / HẾT HÀNG + DẢI THANH LÝ GỌN) -->
                    <section class="exp-shop-shelf">
                        <div class="exp-shelf-title">2. KHO VẬT PHẨM DÃ CHIẾN GIỚI HẠN (MUA THEO TỒN KHO / BÁN LẠI 50%)</div>
                        <div class="exp-shop-item-grid cols-3">
                            ${(st.items || []).map((entry) => {
                                const it = data.fieldItems && data.fieldItems[entry.id];
                                if (!it) return "";
                                const qty = activeRun.bag[it.id] || 0;
                                const soldOut = entry.stock <= 0;
                                const extraD = it.id === "stimpak"
                                    ? (def.stimpakDiscount || 0)
                                    : ((it.id === "psycho" || it.id === "jet" || it.id === "med_x") ? (def.chemDiscount || 0) : 0);
                                const bPrice = calcShopPrice(it.buyPrice, ord, extraD, isRoam);
                                const sPrice = Number(it.sellPrice || Math.max(5, Math.floor((it.buyPrice || 20) / 2)));
                                return `
                                    <div class="exp-shop-item-card ${soldOut ? "is-soldout" : ""}" title="${esc(it.desc)}">
                                        <div class="exp-shop-it-top">
                                            <span class="exp-shop-it-ident">${renderItemIconHtml(it, "is-shop")} <strong>${esc(it.name)}</strong></span>
                                            <span class="exp-shop-it-stock ${soldOut ? "zero" : ""}">${soldOut ? "HẾT HÀNG" : `Còn: ${entry.stock}`}</span>
                                        </div>
                                        <div class="exp-shop-it-sub">Trong túi: <strong>${qty}</strong></div>
                                        <div class="exp-shop-it-btns">
                                            <button type="button" class="exp-shop-mini-btn buy ${soldOut ? "soldout" : ""}" data-shop-action="buy_item" data-shop-param="${esc(it.id)}" ${(soldOut || activeRun.runCaps < bPrice) ? "disabled" : ""}>
                                                ${soldOut ? "HẾT HÀNG" : `Mua 🟡${bPrice}`}
                                            </button>
                                            ${qty > 0 ? `<button type="button" class="exp-shop-mini-btn sell" data-shop-action="sell_item" data-shop-param="${esc(it.id)}">Bán +${sPrice}</button>` : ""}
                                        </div>
                                    </div>
                                `;
                            }).join("")}
                        </div>
                        ${st.soppoBpOffer && st.soppoBpOffer.bp ? (() => {
                            const so = st.soppoBpOffer;
                            const sbpPrice = calcShopPrice(Number(so.price || 85), ord, 0, isRoam);
                            return `
                                <div class="exp-soppo-shop-shelf ${so.bought ? "is-bought" : ""}" id="expSoppoBpShelf">
                                    <div class="exp-soppo-shop-art">
                                        <img src="${esc(so.bp.sprite)}" alt="${esc(so.bp.name)}" decoding="async">
                                    </div>
                                    <div class="exp-soppo-shop-info">
                                        <span class="exp-soppo-shop-kicker">📐 KỆ ĐỘC QUYỀN · SOPPO TRONG ĐỘI HÌNH</span>
                                        <strong>Bản Vẽ Dinergate Tự Chế Của Soppo — ${esc(so.bp.name)}</strong>
                                        <p>${esc(so.quote || "Soppo nháy mắt: Mua bản vẽ này về Xưởng Hậu Cần là lắp được bé Dinergate vĩnh viễn luôn đó Chỉ huy!")}</p>
                                    </div>
                                    <button type="button" class="exp-soppo-shop-btn" id="btnBuySoppoBp" data-shop-action="buy_soppo_bp" ${(so.bought || activeRun.runCaps < sbpPrice) ? "disabled" : ""}>
                                        ${so.bought ? "✓ ĐÃ LƯU XƯỞNG" : `📐 Mua 🟡 ${sbpPrice} Caps`}
                                    </button>
                                </div>
                            `;
                        })() : ""}
                        ${Array.isArray(st.wolfgangChems) && st.wolfgangChems.length ? `
                            <div class="exp-wolfgang-subshelf" id="expWolfgangChemShelf">
                                <div class="exp-wolfgang-sub-head">
                                    <img src="${esc(def.wolfgangAvatar || "assets/ln/npcs/wolfgang.webp")}" alt="Wolfgang" decoding="async">
                                    <span>🧪 <strong>KỆ PHỤ CHEM CỦA WOLFGANG (-20% ƯU ĐÃI HÒA GIẢI)</strong></span>
                                </div>
                                <div class="exp-wolfgang-sub-items">
                                    ${st.wolfgangChems.map((wc) => {
                                        const it = data.fieldItems && data.fieldItems[wc.id];
                                        if (!it) return "";
                                        const soldOut = wc.stock <= 0;
                                        const wPrice = calcShopPrice(it.buyPrice, ord, wc.extraDisc || 0.20, false);
                                        return `
                                            <button type="button" class="exp-wolfgang-chem-btn ${soldOut ? "soldout" : ""}" data-shop-action="buy_wolfgang_chem" data-shop-param="${esc(wc.id)}" ${(soldOut || activeRun.runCaps < wPrice) ? "disabled" : ""}>
                                                ${renderItemIconHtml(it, "is-mini")}
                                                <span>${esc(it.name)} <em>(${soldOut ? "Hết" : `Còn ${wc.stock}`})</em></span>
                                                <strong>${soldOut ? "HẾT" : `🟡${wPrice}`}</strong>
                                            </button>
                                        `;
                                    }).join("")}
                                </div>
                            </div>
                        ` : ""}
                        ${extraSellItems.length ? `
                            <div class="exp-shop-sell-strip" id="expShopSellStrip">
                                <span class="exp-sell-strip-lbl">💰 Bán đồ trong túi (50%):</span>
                                <div class="exp-sell-strip-chips">
                                    ${extraSellItems.map((it) => {
                                        const qty = activeRun.bag[it.id] || 0;
                                        const sPrice = Number(it.sellPrice || Math.max(5, Math.floor((it.buyPrice || 20) / 2)));
                                        return `
                                            <button type="button" class="exp-sell-strip-btn" data-shop-action="sell_item" data-shop-param="${esc(it.id)}" title="Bán 1 ${esc(it.name)} lấy +${sPrice} Caps">
                                                ${renderItemIconHtml(it, "is-mini")}
                                                <span>${esc(it.name)} ×${qty}</span>
                                                <strong>+${sPrice} Caps</strong>
                                            </button>
                                        `;
                                    }).join("")}
                                </div>
                            </div>
                        ` : ""}
                    </section>

                    <!-- KỆ 3: PERK VAULT GIRL (KHÓA LÁ MỚI KHI ĐẦY KHE 6/6, MỞ LÁ ▲ NÂNG RANK) -->
                    <section class="exp-shop-shelf">
                        <div class="exp-shelf-head-row">
                            <span class="exp-shelf-title">3. KỆ PERK VAULT GIRL (${st.perks.length} LÁ · KHE ${pSlot.used}/${pSlot.max})</span>
                            <button type="button" class="exp-shop-mini-btn reroll" data-shop-action="reroll_perks" ${activeRun.runCaps < pReroll ? "disabled" : ""}>🎲 Đổi Kệ Perk (🟡 ${pReroll})</button>
                        </div>
                        <div class="exp-shop-perk-grid cols-${st.perks.length}">
                            ${st.perks.map((ps, pIdx) => {
                                const pk = data.perks && data.perks[ps.slug];
                                if (!pk) return "";
                                const curR = getPerkRank(pk.slug);
                                const acq = canAcquirePerkInRun(pk.slug);
                                const price = calcShopPrice(ps.basePrice, ord, 0, isRoam);
                                const blockedFull = !ps.bought && acq.isFull;
                                const canBuyStash = blockedFull && activeRun.runCaps >= price;
                                const btnAction = blockedFull ? "buy_perk_stash" : "buy_perk";
                                const btnDisabled = ps.bought || (!blockedFull && !acq.ok) || activeRun.runCaps < price;
                                const btnTxt = ps.bought
                                    ? "✓ ĐÃ MUA"
                                    : (blockedFull ? `🃏 Mua cất Kho · 🟡 ${price}` : `${curR > 0 ? "▲ Nâng Rank" : "Mua"} · 🟡 ${price}`);
                                return `
                                    <div class="exp-shop-perk-card ${ps.bought ? "is-sold" : ""} ${curR > 0 ? "is-rank-up" : ""} ${blockedFull ? "is-stash-offer" : ""}">
                                        <button type="button" class="exp-perk-zoom-dot" data-perk-zoom="${esc(pk.slug)}" title="Phóng to ${esc(pk.name)}">i</button>
                                        <div class="exp-shop-pk-top">
                                            <img class="vg-perk-ico" src="${esc(pk.icon)}" alt="${esc(pk.name)}" decoding="async">
                                            <div>
                                                <div class="exp-shop-pk-name">${esc(pk.name)}</div>
                                                <div class="exp-shop-pk-meta">[${esc(pk.special_col)}] ${curR > 0 ? `<strong style="color:#fbbf24;">▲ R${curR}➔R${Math.min(3, curR + 1)}</strong>` : (blockedFull ? `<strong style="color:#38bdf8;">🃏 Vào Kho Dự Bị</strong>` : "Rank 1 ★")}</div>
                                            </div>
                                        </div>
                                        <div class="exp-shop-pk-desc">${esc(pk.combat_desc)}</div>
                                        <button type="button" class="exp-shop-mini-btn buy full ${blockedFull ? (canBuyStash ? "is-stash" : "cap-locked") : ""}" data-shop-action="${btnAction}" data-shop-param="${pIdx}" ${btnDisabled ? "disabled" : ""}>
                                            ${btnTxt}
                                        </button>
                                    </div>
                                `;
                            }).join("")}
                        </div>
                    </section>
                </div>
            </div>
        `;
    }

    // --- STATE: SALVAGE (⚙️ LỤC PHẾ LIỆU + LỤC SÂU HƠN) ---
    function renderViewportSalvage(vp) {
        const node = getNodeByOrder(activeRun.currentOrder);
        const sv = activeRun.salvageState;
        if (!node || !sv) return;
        const sp = computeSquadSpecialMax(activeRun.party || []);
        const lck = (sp.L && sp.L.val) || 6;
        const winRate = Math.min(82, 46 + lck * 4 + (hasRunPerk("scrounger") ? 15 : 0));
        const scavengeArt = pickContextActionArt("scavenge", node.order, activeRun.runSeed);

        vp.innerHTML = `
            <div class="exp-explore-screen">
                <img class="exp-fp-bg cam-right" src="${esc(getLocationActiveArt(node.order) || node.scene)}" alt="${esc(node.name)}" decoding="async">
                <div class="exp-fp-scrim"></div>
                <div class="exp-dir-stage">
                    <div class="exp-enc-card has-art">
                        <div class="exp-enc-art-col kind-scene">
                            <div class="exp-enc-art-frame">
                                <img src="${esc(scavengeArt)}" alt="Lục Phế Liệu ${esc(node.shortName)}" decoding="async">
                            </div>
                            <div class="exp-enc-art-cap">Kho Phế Liệu · ${esc(node.shortName)}</div>
                        </div>
                        <div class="exp-enc-main-col">
                            <span class="exp-action-kicker" style="color:#38bdf8;">⚙️ LỤC PHẾ LIỆU · ${esc(node.shortName)}</span>
                            <h4 class="exp-action-title" style="text-align:left;">Kho Phế Liệu Đất Hoang</h4>
                            <div class="exp-enc-story">${esc(sv.resultText)}</div>
                            <div class="exp-action-btns" style="justify-content:flex-end;">
                                ${!sv.pushed ? `<button type="button" class="exp-march-btn" data-salvage-act="deep">🎲 LỤC SÂU HƠN (${winRate}% TRÚNG ĐỒ HIẾM · TRƯỢT PHỤC KÍCH)</button>` : ""}
                                <button type="button" class="exp-march-btn is-pip" data-salvage-act="leave">🗺️ CHỐT ĐỒ &amp; VỀ BẢN ĐỒ</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // --- STATE: REST (⛺ TRẠI NGHỈ DÃ CHIẾN — AN TOÀN 100% TẠI SETTLEMENT/SHOP; VÀNH ĐAI 3-4: -6% PIN HOẶC MIỄN PHÍ 25% PHỤC KÍCH ĐÊM) ---
    function renderViewportRest(vp) {
        const node = getNodeByOrder(activeRun.currentOrder);
        const rc = activeRun.restCampState;
        if (!node || !rc) return;
        const hasOffline = (activeRun.party || []).some((u) => u && (u.offline || u.hp <= 0));
        const safeNow = Boolean(rc.isSafeRest || rc.securedByPin);
        const restArt = pickContextActionArt("rest", node.order, activeRun.runSeed);

        vp.innerHTML = `
            <div class="exp-explore-screen">
                <img class="exp-fp-bg" src="${esc(getLocationActiveArt(node.order) || node.scene)}" alt="${esc(node.name)}" decoding="async">
                <div class="exp-fp-scrim"></div>
                <div class="exp-dir-stage">
                    <div class="exp-enc-card has-art">
                        <div class="exp-enc-art-col kind-scene">
                            <div class="exp-enc-art-frame">
                                <img src="${esc(restArt)}" alt="Điểm Trú Ẩn ${esc(node.shortName)}" decoding="async">
                            </div>
                            <div class="exp-enc-art-cap">${isInhabitedNode(node) || node.isBase ? `Nghỉ Ngơi An Toàn · ${esc(node.shortName)}` : `Trú Ẩn Dã Chiến · ${esc(node.shortName)}`}</div>
                        </div>
                        <div class="exp-enc-main-col">
                            <span class="exp-action-kicker" style="color:${safeNow ? "#6ee7b7" : "#fbbf24"};">⛺ ${isInhabitedNode(node) || node.isBase ? "NGHỈ NGƠI AN TOÀN" : "TRẠI NGHỈ DÃ CHIẾN"} // ${safeNow ? "AN TOÀN 100%" : "VÀNH ĐAI CAO · CẢNH BÁO ĐÁNH ÚP 25%"}</span>
                            <h4 class="exp-action-title" style="text-align:left;">Điểm Trú Ẩn — ${esc(node.shortName)}</h4>
                            ${!safeNow && !rc.resolved ? `
                                <div class="exp-rest-warn-bar">
                                    <span>⚠️ Vành Đai 3–4 có 25% bị đánh úp đêm nếu nghỉ trần. Chi <strong>-6% Pin</strong> để bật rào điện an toàn tuyệt đối.</span>
                                    <button type="button" class="exp-mode-btn" data-rest-act="secure_pin" ${(activeRun.fusionCore || 0) < 6 ? "disabled" : ""}>⚡ Bật Rào Điện (-6% Pin)</button>
                                </div>
                            ` : ""}
                            ${rc.resolved
                                ? `<div class="exp-enc-story" style="border-left-color:#34d399;color:#ecfdf5;">${esc(rc.resultText)}</div>
                                   <div class="exp-action-btns" style="justify-content:flex-end;"><button type="button" class="exp-march-btn is-pip" data-exp-go-map="1">🗺️ QUAY VỀ BẢN ĐỒ</button></div>`
                                : `<div class="exp-enc-choices">
                                    <button type="button" class="exp-enc-btn" data-rest-act="heal">
                                        <div class="exp-enc-left"><div><div class="exp-enc-title">🔥 Nghỉ Ngơi Hồi Phục</div><div class="exp-enc-sub">Hồi +35% HP &amp; +15% Nộ cho toàn bộ T-Doll còn hoạt động.</div></div></div>
                                        <span class="exp-enc-badge ${safeNow ? "pass" : "gamble"}">${safeNow ? "AN TOÀN" : "75% ÊM"}</span>
                                    </button>
                                    <button type="button" class="exp-enc-btn" data-rest-act="glitch_reboot" ${hasOffline ? "" : "disabled"}>
                                        <div class="exp-enc-left"><div><div class="exp-enc-title">⚡ Ép Khởi Động Chắp Vá (Glitch Reboot)</div><div class="exp-enc-sub">Hồi sinh miễn phí 1 Doll đang NEURAL OFFLINE với 50% HP + gắn 1 Glitch vừa hại vừa lợi.</div></div></div>
                                        <span class="exp-enc-badge ${hasOffline ? "gold" : "safe"}">${hasOffline ? "0 CAPS" : "KHÔNG CÓ DOLL OFFLINE"}</span>
                                    </button>
                                    <button type="button" class="exp-enc-btn" data-rest-act="maintain">
                                        <div class="exp-enc-left"><div><div class="exp-enc-title">🔧 Bảo Trì Kỹ Thuật &amp; Nạp Lõi</div><div class="exp-enc-sub">Sửa +50% HP &amp; đầy Khiên cho Robot Ô #5, đồng thời nạp thêm +15% Pin Fusion Core!</div></div></div>
                                        <span class="exp-enc-badge ${safeNow ? "pass" : "gamble"}">${safeNow ? "AN TOÀN" : "75% ÊM"}</span>
                                    </button>
                                   </div>`}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // --- STATE: CARAVAN_HUB (#12 BUNKER HILL · LUCAS MILLER & TRASHCAN CARLA · 0 NHÁNH RAILROAD) ---
    function renderViewportCaravanHub(vp) {
        const loc12 = getLocationDef(12);
        const bg = getLocationActiveArt(12) || "assets/patrol/locations/loc_12_bunker_hill.webp";
        const fl = activeRun.flags || {};
        const lucasOk = !fl.lucas_hostile;
        const carlaOk = Boolean(fl.carla_unlocked && !fl.carla_robbed);
        const desc = (loc12 && loc12.caravanDesc)
            || "Mùi phân bò Brahmin và tiếng leng keng của hàng hóa chất đầy yên thồ. Lucas Miller và Trashcan Carla đang kiểm tra lại dây thừng trước khi xuất phát lên phía Bắc.";

        vp.innerHTML = `
            <div class="exp-explore-screen">
                <img class="exp-fp-bg" src="${esc(bg)}" alt="Bến Đỗ Caravan Bunker Hill" decoding="async">
                <div class="exp-fp-scrim"></div>
                <div class="exp-dir-stage">
                    <div class="exp-enc-card has-art" id="expCaravanHubCard">
                        <div class="exp-enc-art-col kind-scene">
                            <div class="exp-enc-art-frame">
                                <img src="${esc(bg)}" alt="Bến Đỗ Caravan Bunker Hill" decoding="async">
                            </div>
                            <div class="exp-enc-art-cap">#12 Bunker Hill — Bến Đỗ Caravan Tuyến Bắc</div>
                        </div>
                        <div class="exp-enc-main-col">
                            <div class="exp-enc-kicker-row">
                                <span class="exp-action-kicker" style="color:#fbbf24;">🚚 BẾN ĐỖ CARAVAN · HỘ TỐNG XUYÊN BẢN ĐỒ (0% PIN)</span>
                            </div>
                            <h4 class="exp-action-title" style="text-align:left;">Hộ Tống Đoàn Hàng Rời Bunker Hill</h4>
                            <div class="exp-enc-story">${esc(desc)}</div>
                            <div class="exp-enc-choices">
                                <button type="button" class="exp-enc-btn is-gold" data-caravan-escort="lucas" data-caravan-dest="11" ${lucasOk ? "" : "disabled"}>
                                    <div class="exp-enc-left"><div>
                                        <div class="exp-enc-title">A) Hộ tống đoàn Lucas Miller ➔ #11 Covenant</div>
                                        <div class="exp-enc-sub">Đi cùng đoàn giáp bảo hộ của Lucas lên tường cao Covenant — 0 tốn Pin, bảo vệ bắn phủ đầu -20% HP địch giữa đường.</div>
                                        <div class="exp-enc-tag-chip">0% Pin · 1 trận Caravan Ambush · +85–120 Caps · Chọn vòng về #12 (+60 Caps) hoặc chia tay</div>
                                    </div></div>
                                    <span class="exp-enc-badge gold">🚚 ➔ #11</span>
                                </button>
                                <button type="button" class="exp-enc-btn is-gold" data-caravan-escort="lucas" data-caravan-dest="21" ${lucasOk ? "" : "disabled"}>
                                    <div class="exp-enc-left"><div>
                                        <div class="exp-enc-title">B) Hộ tống đoàn Lucas Miller ➔ #21 Tenpines Bluff</div>
                                        <div class="exp-enc-sub">Xuyên tuyến Đông Bắc thẳng lên đỉnh đồi Tenpines Bluff không tốn một giọt Pin Fusion Core nào.</div>
                                        <div class="exp-enc-tag-chip">0% Pin · 1 trận Caravan Ambush · +85–120 Caps · Chọn vòng về #12 (+60 Caps) hoặc chia tay</div>
                                    </div></div>
                                    <span class="exp-enc-badge gold">🚚 ➔ #21</span>
                                </button>
                                <button type="button" class="exp-enc-btn ${carlaOk ? "is-gold" : ""}" data-caravan-escort="carla" data-caravan-dest="8" ${carlaOk ? "" : "disabled"}>
                                    <div class="exp-enc-left"><div>
                                        <div class="exp-enc-title">C) Hộ tống đoàn Trashcan Carla ➔ #08 Drumlin Diner</div>
                                        <div class="exp-enc-sub">${carlaOk ? "Theo đoàn Brahmin của Carla thẳng về quán ăn Drumlin Diner — 0 tốn Pin." : "Cần ghé #04 Concord mở khóa Trashcan Carla (và chưa cướp hàng của bà)."}</div>
                                        <div class="exp-enc-tag-chip">0% Pin · 1 trận Caravan Ambush · +85–120 Caps · ${carlaOk ? "Tuyến Carla sẵn sàng" : "Cần ghé #04 Concord trước"}</div>
                                    </div></div>
                                    <span class="exp-enc-badge ${carlaOk ? "pass" : "safe"}">${carlaOk ? "🚚 ➔ #08" : "🔒 CHƯA MỞ"}</span>
                                </button>
                                <button type="button" class="exp-enc-btn ${carlaOk ? "is-gold" : ""}" data-caravan-escort="carla" data-caravan-dest="2" ${carlaOk ? "" : "disabled"}>
                                    <div class="exp-enc-left"><div>
                                        <div class="exp-enc-title">D) Hộ tống đoàn Trashcan Carla ➔ #02 Sanctuary Hills</div>
                                        <div class="exp-enc-sub">${carlaOk ? "Đưa đoàn Carla xuyên thẳng về tận thung lũng Sanctuary Hills phía Tây Bắc — 0 tốn Pin." : "Cần ghé #04 Concord mở khóa Trashcan Carla (và chưa cướp hàng của bà)."}</div>
                                        <div class="exp-enc-tag-chip">0% Pin · 1 trận Caravan Ambush · +85–120 Caps · ${carlaOk ? "Tuyến Carla sẵn sàng" : "Cần ghé #04 Concord trước"}</div>
                                    </div></div>
                                    <span class="exp-enc-badge ${carlaOk ? "pass" : "safe"}">${carlaOk ? "🚚 ➔ #02" : "🔒 CHƯA MỞ"}</span>
                                </button>
                            </div>
                            <div class="exp-action-btns" style="justify-content:flex-end;margin-top:8px;">
                                <button type="button" class="exp-mode-btn" data-open-explore="1">↩ Quay lại #12 Bunker Hill</button>
                                <button type="button" class="exp-mode-btn" data-exp-go-map="1">🗺️ Mở Bản Đồ</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // --- STATE: CARAVAN_ARRIVED (CHỐT HỘ TỐNG SAU CARAVAN AMBUSH: QUAY VỀ BẾN CŨ +60 CAPS HOẶC CHIA TAY TẠI ĐÍCH) ---
    function renderViewportCaravanArrived(vp) {
        const ca = activeRun.caravanArrived;
        if (!ca) return;
        const destArt = getLocationActiveArt(ca.toOrder) || "assets/patrol/locations/loc_12_bunker_hill.webp";
        vp.innerHTML = `
            <div class="exp-explore-screen">
                <img class="exp-fp-bg" src="${esc(destArt)}" alt="${esc(ca.destName)}" decoding="async">
                <div class="exp-fp-scrim"></div>
                <div class="exp-dir-stage">
                    <div class="exp-enc-card has-art" id="expCaravanArrivedCard">
                        <div class="exp-enc-art-col kind-scene">
                            <div class="exp-enc-art-frame">
                                <img src="${esc(destArt)}" alt="${esc(ca.destName)}" decoding="async">
                            </div>
                            <div class="exp-enc-art-cap">#${padOrder2(ca.toOrder)} ${esc(ca.destName)}</div>
                        </div>
                        <div class="exp-enc-main-col">
                            <span class="exp-action-kicker" style="color:#34d399;">🚚 HỘ TỐNG CARAVAN HOÀN TẤT · 0% PIN</span>
                            <h4 class="exp-action-title" style="text-align:left;">Cập Bến #${padOrder2(ca.toOrder)} ${esc(ca.destName)}</h4>
                            <div class="exp-enc-story" style="border-left-color:#34d399;background:rgba(6,78,59,0.28);color:#ecfdf5;">
                                ${esc(ca.carrierName)} đã cập bến an toàn sau khi đánh bật toán phục kích dọc đường! Đội Elmo nhận đủ thù lao <strong>+${ca.rewardCaps} Run Caps</strong> (0% Pin tiêu hao) và mở sáng Radar toàn bộ khu vực quanh #${padOrder2(ca.toOrder)}.
                            </div>
                            <div class="exp-action-btns" style="justify-content:flex-start;flex-wrap:wrap;">
                                ${!ca.isReturnTrip ? `<button type="button" class="exp-march-btn" id="expCaravanReturnBtn" data-caravan-return="1">↩ Tiếp tục hộ tống vòng về bến cũ #${padOrder2(ca.fromOrder)} (+60 Caps)</button>` : ""}
                                <button type="button" class="exp-march-btn is-pip" id="expCaravanPartBtn" data-caravan-part="1">👋 Chia tay tại đây</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // --- STATE: MULTI_WAVE_DECIDE (LỜI THOẠI NHẬP VAI THEO BỐI CẢNH CARAVAN / PHÒNG THỦ LÀNG) ---
    function renderViewportMultiWaveDecide(vp) {
        const mw = activeRun.multiWave;
        if (!mw) return;
        const doneWave = mw.curWaveIdx + 1;
        const nextWave = doneWave + 1;
        const curRw = (mw.waveRewards && mw.waveRewards[mw.curWaveIdx]) || { caps: 50 };
        const nextRw = (mw.waveRewards && mw.waveRewards[mw.curWaveIdx + 1]) || { caps: 120 };
        const flv = mw.flavor || "generic";
        const cashoutLbl = flv === "caravan"
            ? `💰 Chia tay chốt công chặng này (+${curRw.caps || 50} Caps)`
            : (flv === "settlement"
                ? `🚁 Chốt thưởng rút lui (+${curRw.caps || 50} Caps)`
                : `💰 Chốt thưởng đợt ${doneWave} (+${curRw.caps || 50} Caps)`);
        const contLbl = flv === "caravan"
            ? `▶ Tiếp tục đi theo bảo vệ đoàn Caravan (Chặng ${nextWave})`
            : (flv === "settlement"
                ? `🛡️ Giữ vững hàng rào làng — Đón đợt tập kích ${nextWave}/${mw.waves}`
                : `▶ Tiếp tục tiến công Đợt ${nextWave}/${mw.waves}`);

        vp.innerHTML = `
            <div class="exp-extract-screen">
                <div class="exp-extract-card" style="border-color:#ff6b2b;">
                    <span class="exp-action-kicker" style="color:#fbbf24;">⚔️ CHIẾN BÁO THỰC ĐỊA // HOÀN TẤT ĐỢT ${doneWave}/${mw.waves}</span>
                    <h3 class="exp-action-title" style="text-align:left;">${esc(mw.label)}</h3>
                    <div class="exp-enc-story">Đội hình giữ nguyên HP &amp; Nộ hiện tại! Bạn có thể dừng lại nhận công Đợt ${doneWave} (+${curRw.caps || 50} Caps${curRw.perk_pick ? " + 1 Perk" : ""}) hoặc bám trụ sang Đợt ${nextWave}/${mw.waves} để ăn thưởng gấp bội (+${nextRw.caps || 120} Caps${nextRw.perk_pick_rank ? ` + Perk Rank ${nextRw.perk_pick_rank}` : ""})!</div>
                    <div class="exp-action-btns" style="justify-content:flex-end;">
                        <button type="button" class="exp-march-btn is-pip" data-mw-act="cashout">${esc(cashoutLbl)}</button>
                        <button type="button" class="exp-march-btn" data-mw-act="continue">${esc(contLbl)}</button>
                    </div>
                </div>
            </div>
        `;
    }

    // --- STATE: BATTLE (2A-SMART + V.A.T.S. + TÚI ĐỒ DÃ CHIẾN) ---
    function renderViewportBattle(vp) {
        const node = getNodeByOrder(activeRun.currentOrder);
        const b = activeRun.battle;
        if (!node || !b) return;

        const spMax = computeSquadSpecialMax(activeRun.party);
        const showWeakness = hasRunPerk("living_anatomy") || ((spMax.P && spMax.P.val) || 0) >= 9;
        const headRate = getHeadHitChance();
        const phaseTxt = b.phase === "PLAYER_TURN"
            ? "LƯỢT CHỈ HUY"
            : (b.phase === "SUPPORT_TURN" ? "PHA CHI VIỆN" : (b.phase === "ENEMY_TURN" ? "LƯỢT PHE ĐỊCH" : "ĐANG KHAI HỎA..."));
        const phaseCls = b.phase === "PLAYER_TURN"
            ? ""
            : (b.phase === "SUPPORT_TURN" ? "support" : (b.phase === "ENEMY_TURN" ? "enemy" : "resolving"));

        const enemiesHtml = b.enemies.map((e, idx) => {
            const isDead = e.hp <= 0;
            const isTarget = !isDead && idx === b.targetIdx;
            const hpPct = Math.max(0, Math.min(100, Math.round((e.hp / Math.max(1, e.maxHp)) * 100)));
            const armPct = Math.max(0, Math.min(100, Math.round((e.armor / Math.max(1, e.maxArmor)) * 100)));
            const stChips = [];
            if (e.statuses.burn > 0) stChips.push(`<span class="exp-st-chip burn">🔥 CHÁY (${e.statuses.burn})</span>`);
            if (e.statuses.bleed > 0) stChips.push(`<span class="exp-st-chip burn">🩸 CHẢY MÁU (${e.statuses.bleed})</span>`);
            if (e.statuses.toxic > 0) stChips.push(`<span class="exp-st-chip toxic">☣️ ĐỘC (${e.statuses.toxic})</span>`);
            if (e.statuses.stun > 0) stChips.push(`<span class="exp-st-chip stun">⚡ CHOÁNG (${e.statuses.stun})</span>`);
            if (e.statuses.confused > 0) stChips.push(`<span class="exp-st-chip stun">🌀 HỖN LOẠN (${e.statuses.confused})</span>`);
            if (e.statuses.shred > 0) stChips.push(`<span class="exp-st-chip shred">🛡️ PHÁ GIÁP</span>`);
            if (e.statuses.vuln > 0) stChips.push(`<span class="exp-st-chip shred">🎯 +15% DMG (${e.statuses.vuln})</span>`);
            if (showWeakness) stChips.push(`<span class="exp-st-chip weak">YẾU: ${esc(e.weakness.toUpperCase())}</span>`);

            return `
                <div class="exp-enemy-card ${e.isElite ? "is-elite" : ""} ${isTarget ? "is-target" : ""} ${isDead ? "is-dead" : ""}" data-enemy-idx="${idx}">
                    <div class="exp-enemy-head">
                        <div class="exp-enemy-name">${e.isBoss ? "💀 " : (e.isElite ? "⭐ " : "")}${esc(e.name)}</div>
                        <div class="exp-enemy-bars">
                            <div class="exp-enemy-hp-track"><div class="exp-enemy-hp-fill" style="width:${hpPct}%;"></div></div>
                            <div class="exp-enemy-armor-track"><div class="exp-enemy-armor-fill" style="width:${armPct}%;"></div></div>
                        </div>
                        <div class="exp-enemy-hp-num">
                            <span>HP ${e.hp}/${e.maxHp}</span>
                            <span style="color:#7dd3fc;">ARM ${e.armor}</span>
                        </div>
                        <div class="exp-enemy-statuses">${stChips.join("")}</div>
                    </div>
                    <div class="exp-enemy-sprite-box">
                        ${isTarget ? `<div class="exp-vats-reticle ${b.vatsPart === "head" ? "is-head" : ""}"></div>` : ""}
                        <img class="exp-enemy-sprite-img" src="${esc(e.sprite)}" alt="${esc(e.name)}" style="${e.cssFilter ? `filter:${e.cssFilter} drop-shadow(0 10px 14px rgba(0,0,0,0.86));` : ""}" decoding="async">
                    </div>
                    <div class="exp-vats-foot">
                        ${isTarget ? `
                            <div class="exp-vats-btns">
                                <button type="button" class="exp-vats-btn ${b.vatsPart === "body" ? "active" : ""}" data-vats-part="body">THÂN 95%</button>
                                <button type="button" class="exp-vats-btn head ${b.vatsPart === "head" ? "active" : ""}" data-vats-part="head">ĐẦU/LÕI ${headRate}%</button>
                            </div>
                        ` : ""}
                    </div>
                </div>
            `;
        }).join("");

        const bagDrawerHtml = b.bagOpen ? renderBagDrawerHtml() : "";
        const stageCls = b.enemies.length >= 4 ? "exp-battle-stage has-4" : "exp-battle-stage";
        const pursuerBannerHtml = b.pursuerBanner ? `
            <div class="exp-pursuer-battle-banner ${esc(b.pursuerBanner.cls || "is-clear")}" id="expPursuerBattleBanner">
                <strong>${esc(b.pursuerBanner.title)}</strong>
                <span>${esc(b.pursuerBanner.desc)}</span>
            </div>
        ` : "";
        const existingScreen = vp.querySelector(".exp-battle-screen");
        if (existingScreen && existingScreen.dataset.battleUid === String(b.uid || "")) {
            const turnEl = existingScreen.querySelector(".exp-battle-turn");
            const phaseEl = existingScreen.querySelector(".exp-phase-badge");
            const stageEl = existingScreen.querySelector(".exp-battle-stage");
            const oldBag = existingScreen.querySelector(".exp-bag-drawer");
            if (turnEl) turnEl.textContent = `LƯỢT #${b.turn}`;
            if (phaseEl) {
                phaseEl.textContent = phaseTxt;
                phaseEl.className = `exp-phase-badge ${phaseCls}`;
            }
            if (stageEl) {
                stageEl.className = stageCls;
                stageEl.innerHTML = enemiesHtml;
            }
            if (oldBag) oldBag.remove();
            if (bagDrawerHtml) existingScreen.insertAdjacentHTML("beforeend", bagDrawerHtml);
            return;
        }

        vp.innerHTML = `
            <div class="exp-battle-screen" data-battle-node="${node.order}" data-battle-uid="${esc(b.uid || "")}">
                <img class="exp-fp-bg" src="${esc(node.scene)}" alt="${esc(node.name)}" decoding="async">
                <div class="exp-fp-scrim"></div>
                <div class="exp-battle-hud">
                    <div class="exp-battle-loc">
                        <strong>#${String(node.order).padStart(2, "0")} ${esc(node.name)}</strong>
                        <span class="exp-battle-turn">LƯỢT #${b.turn}</span>
                    </div>
                    <span class="exp-phase-badge ${phaseCls}">${phaseTxt}</span>
                </div>
                ${pursuerBannerHtml}
                <div class="${stageCls}">${enemiesHtml}</div>
                <div class="exp-fx-layer" id="expBattleFxLayer" aria-hidden="true"></div>
                ${bagDrawerHtml}
            </div>
        `;
    }

    function renderBagDrawerHtml() {
        const data = getExpData();
        const b = activeRun.battle;
        const used = Boolean(b && b.usedItemThisTurn);
        const allies = activeRun.party || [];
        const allItems = Object.values((data && data.fieldItems) || {});
        // Hiển thị món đang có số lượng > 0 trước, gọn 2 cột chống tràn Mobile 390×844
        const visibleItems = allItems.filter((it) => (activeRun.bag[it.id] || 0) > 0 || !it.exclusive);

        return `
            <div class="exp-bag-drawer" id="expBagDrawer">
                <div class="exp-bag-head">
                    <span>🎒 TÚI ĐỒ DÃ CHIẾN (${used ? "ĐÃ DÙNG 1/1 MÓN LƯỢT NÀY" : "DÙNG 1 MÓN/LƯỢT · KHÔNG MẤT LƯỢT BẮN"})</span>
                    <button type="button" class="exp-bctrl-btn" style="height:24px;padding:0 8px;" id="expBagCloseBtn">&times;</button>
                </div>
                <div class="exp-bag-grid compact-2col">
                    ${visibleItems.map((it) => {
                        const qty = activeRun.bag[it.id] || 0;
                        let targetsHtml = "";
                        if (it.targetMode === "ally_alive") {
                            targetsHtml = allies.map((u, idx) => `<button type="button" class="exp-bag-use-btn" data-use-item="${esc(it.id)}" data-item-ally="${idx}" ${(used || qty <= 0 || u.offline || u.hp <= 0) ? "disabled" : ""}>${esc(getUnitDisplayName(u))}</button>`).join("");
                        } else if (it.targetMode === "ally_offline") {
                            targetsHtml = allies.map((u, idx) => `<button type="button" class="exp-bag-use-btn" data-use-item="${esc(it.id)}" data-item-ally="${idx}" ${(used || qty <= 0 || (!u.offline && u.hp > 0)) ? "disabled" : ""}>${esc(getUnitDisplayName(u))}</button>`).join("");
                        } else {
                            const actLbl = it.targetMode === "team_buff" ? "Kích hoạt toàn đội (2 lượt)"
                                : (it.targetMode === "team_heal" ? "Hồi 50% HP + Xóa Glitch"
                                : (it.targetMode === "enemy_target" ? "Bắn mục tiêu V.A.T.S." : "Tung lên toàn bộ địch"));
                            targetsHtml = `<button type="button" class="exp-bag-use-btn" data-use-item="${esc(it.id)}" data-item-ally="-1" ${(used || qty <= 0) ? "disabled" : ""}>${actLbl}</button>`;
                        }
                        return `
                            <div class="exp-bag-item ${qty <= 0 ? "is-zero" : ""}">
                                <div class="exp-bag-item-top"><span class="exp-bag-item-name">${renderItemIconHtml(it, "is-bag")} ${esc(it.name)}</span><span class="exp-bag-qty">×${qty}</span></div>
                                <div class="exp-bag-item-desc">${esc(it.desc)}</div>
                                <div class="exp-bag-targets">${targetsHtml}</div>
                            </div>
                        `;
                    }).join("")}
                </div>
            </div>
        `;
    }

    // --- STATE: REWARD (RANK 1–3 · TRẦN 6 KHE PERK · REROLL 25➔45➔70 CAPS · BỎ QUA +35 CAPS) ---
    function renderViewportReward(vp) {
        const choices = activeRun.rewardChoices || [];
        const rerollCost = getRewardRerollCost();
        const canReroll = (activeRun.runCaps || 0) >= rerollCost;
        const forcedMin = Number(activeRun.rewardForcedMinRank || 1);
        const pSlot = getPerkSlotUsage();

        vp.innerHTML = `
            <div class="exp-reward-screen">
                <div class="exp-reward-head">
                    <div class="exp-reward-kicker-row">
                        <span class="exp-action-kicker" style="color:#6ee7b7;">${activeRun.rewardSource === "ENCOUNTER" ? "SỰ KIỆN ĐẤT HOANG // THƯỞNG PERK" : "CHIẾN THẮNG GIAO TRANH // BẢO LƯU HP & NỘ"}</span>
                        <span class="exp-perk-cap-pill ${pSlot.isFull ? "is-full" : ""}" id="expRewardSlotPill">PERK: ${pSlot.used} / ${pSlot.max}</span>
                    </div>
                    <h3 class="exp-reward-title">CHỌN 1 TRONG 3 PERK VAULT GIRL CỘNG DỒN</h3>
                    ${pSlot.isFull ? `<div class="exp-reward-cap-note">🔒 Đã đầy ${pSlot.used}/${pSlot.max} khe Chỉ Huy — Có thể <strong>▲ NÂNG RANK</strong>, bấm <strong>🃏 Cất vào Kho Dự Bị</strong> để đổi sau trong ⛺ CAMP, hoặc tìm Lab Persica mở thêm khe!</div>` : ""}
                </div>
                <div class="exp-reward-grid">
                    ${choices.map((pk) => {
                        const curR = getPerkRank(pk.slug);
                        const acq = canAcquirePerkInRun(pk.slug);
                        const isUp = curR > 0 && curR < 3;
                        const blockedFull = !isUp && acq.isFull;
                        const nextR = isUp ? Math.min(3, Math.max(curR + 1, forcedMin)) : Math.min(3, Math.max(1, forcedMin));
                        const starsNext = "★".repeat(nextR);
                        const multTxt = nextR === 3 ? "×2.1 MAX" : (nextR === 2 ? "×1.5" : "×1.0");
                        const btnLbl = blockedFull
                            ? `🃏 CẤT VÀO KHO DỰ BỊ (${starsNext})`
                            : (isUp ? `▲ NÂNG LÊN RANK ${nextR} ${starsNext}` : `★ NHẬN PERK (${starsNext})`);
                        const btnDataAttr = blockedFull
                            ? `data-stash-reward-perk="${esc(pk.slug)}"`
                            : `data-pick-reward-perk="${esc(pk.slug)}"`;
                        return `
                            <div class="exp-reward-card ${isUp ? "is-rank-up" : ""} ${blockedFull ? "is-stash-offer" : ""}">
                                <button type="button" class="exp-perk-zoom-dot" style="top:8px;right:8px;width:22px;height:22px;font-size:12px;" data-perk-zoom="${esc(pk.slug)}" title="Phóng to ${esc(pk.name)}">i</button>
                                ${isUp ? `<span class="exp-rankup-badge">▲ NÂNG RANK R${curR} ➔ R${nextR} (${multTxt})</span>` : (blockedFull ? `<span class="exp-ranknew-badge is-stash">🃏 CẤT KHO · R${nextR}</span>` : `<span class="exp-ranknew-badge">RANK ${nextR} ${starsNext}</span>`)}
                                <div class="exp-reward-icon-box">
                                    <img class="vg-perk-ico" src="${esc(pk.icon)}" alt="${esc(pk.name)}" decoding="async">
                                </div>
                                <div class="exp-reward-name">${esc(pk.name)}</div>
                                <div class="exp-reward-tags">
                                    <span class="perk-zoom-tag sp">${esc(pk.special_col)}</span>
                                    <span class="perk-zoom-tag enc">[${esc(pk.encounter_tag)}]</span>
                                </div>
                                <div class="exp-reward-desc">${esc(pk.combat_desc)}</div>
                                <button type="button" class="exp-reward-pick-btn ${isUp ? "is-rank-up" : ""} ${blockedFull ? "is-stash" : ""}" ${btnDataAttr} ${(!blockedFull && !acq.ok) ? "disabled" : ""}>
                                    ${btnLbl}
                                </button>
                            </div>
                        `;
                    }).join("")}
                </div>
                <div class="exp-reward-footer">
                    <button type="button" class="exp-reward-util-btn reroll" id="expRewardRerollBtn" ${canReroll ? "" : "disabled"} title="Đổi 3 lá Perk Vault Girl khác (25 ➔ 45 ➔ 70 Caps)">
                        🎲 Đổi 3 Perk khác (🟡 ${rerollCost} Caps)
                    </button>
                    <button type="button" class="exp-reward-util-btn skip" id="expRewardSkipBtn" title="Không lấy Perk — nhận ngay +35 Run Caps & hồi 10% HP toàn đội">
                        💰 Bỏ qua (+35 Caps · Hồi 10% HP đội)
                    </button>
                </div>
            </div>
        `;
    }

    // --- STATE: DEFEAT ---
    function renderViewportDefeat(vp) {
        vp.innerHTML = `
            <div class="exp-extract-screen">
                <div class="exp-extract-card" style="border-color:#f87171;">
                    <span class="exp-action-kicker" style="color:#fca5a5;">SQUAD DOWN // RÚT KHẨN CẤP</span>
                    <h3 class="exp-action-title" style="text-align:left;">💀 Đội Hình Viễn Chinh Đã Gục Ngã</h3>
                    <div class="exp-ext-warn" style="border-color:#f87171;background:rgba(127,29,29,0.28);color:#fee2e2;">
                        Toàn bộ Run Caps chưa chốt trong chuyến đã bị mất. Chiến xa MBV Elmo đã kéo đội về boong sửa chữa an toàn (không tiêu hao lượt thưởng ngày).
                    </div>
                    <div class="exp-action-btns" style="justify-content:flex-end;">
                        <button type="button" class="exp-march-btn" data-exp-close-done="1">↩ QUAY VỀ SẢNH TRẠM ELMO</button>
                    </div>
                </div>
            </div>
        `;
    }

    // --- STATE: CAMP (V6.1b: BẢNG PERK 7 CỘT KIỂU FALLOUT 76 · 7 ẢNH VAULT GIRL S.P.E.C.I.A.L. · KHO THẺ DỰ BỊ · DÙNG TÚI ĐỒ TRỰC TIẾP) ---
    function renderViewportCamp(vp) {
        const data = getExpData();
        const perksMap = (data && data.perks) || {};
        const totalCatalogPerks = Object.keys(perksMap).length || 97;
        const synCounts = computeSynergyCounts();
        const synDefs = (data && data.synergies) || {};
        const spStats = computeSquadSpecialMax(activeRun.party || []);
        const pSlot = getPerkSlotUsage();
        const innateMap = getSquadInnatePerkMap();
        const innateSlugs = Object.keys(innateMap);
        const cmdSlugs = (activeRun.activePerks || []).filter((sl) => Boolean(perksMap[sl]));
        const stash = Array.isArray(activeRun.perkStash) ? activeRun.perkStash.filter((it) => it && perksMap[it.slug]) : [];
        const inBattle = Boolean(activeRun.battle);
        const activeTab = activeRun.campTab === "bag" ? "bag" : "stash";
        const selSlug = String(activeRun.campSelectedPerk || "");
        const openSynCol = String(activeRun.campOpenSynCol || "");
        const totalBagItems = getTotalBagCount();

        // Nhóm các lá Perk đang kích hoạt theo đúng 7 cột S.P.E.C.I.A.L.
        const colEntries = { S: [], P: [], E: [], C: [], I: [], A: [], L: [] };
        innateSlugs.forEach((sl) => {
            const pk = perksMap[sl];
            if (!pk) return;
            const col = String(pk.special_col || "S").toUpperCase();
            if (!colEntries[col]) return;
            colEntries[col].push({
                kind: "innate",
                slug: sl,
                pk,
                rank: getPerkRank(sl),
                owners: innateMap[sl] || [],
            });
        });
        cmdSlugs.forEach((sl) => {
            const pk = perksMap[sl];
            if (!pk) return;
            const col = String(pk.special_col || "S").toUpperCase();
            if (!colEntries[col]) return;
            colEntries[col].push({
                kind: "cmd",
                slug: sl,
                pk,
                rank: getPerkRank(sl),
                owners: [],
            });
        });

        const columnsHtml = SPECIAL_COLS.map(({ k, full }) => {
            const cnt = synCounts[k] || 0;
            const sDef = synDefs[k] || { name: full, t2: "", t4: "" };
            const spVal = (spStats[k] && spStats[k].val) || 0;
            const tierCls = cnt >= 4 ? "is-syn4" : (cnt >= 2 ? "is-syn2" : "");
            const synBadgeTxt = cnt >= 4 ? `${cnt}/4 ★★` : (cnt >= 2 ? `${cnt}/4 ★` : `${cnt}/4`);
            const spImg = getSpecialIcon(k);
            const cards = colEntries[k] || [];
            const isSynOpen = openSynCol === k;

            const cardsHtml = cards.length
                ? cards.map((entry) => {
                    const pk = entry.pk;
                    const vis = getPerkVisualMeta(pk);
                    const stars = "★".repeat(Math.max(1, Math.min(3, entry.rank || 1)));
                    if (entry.kind === "innate") {
                        const ownerTxt = entry.owners.length ? entry.owners.join(", ") : "Đội hình";
                        return `
                            <div class="exp-f76-card is-innate" data-perk-zoom="${esc(pk.slug)}" role="button" tabindex="0" title="Nội tại T-Doll (${esc(ownerTxt)}) — Không tốn Khe Chỉ Huy · Bấm xem HD (i)">
                                <div class="exp-f76-card-top">
                                    <span class="exp-f76-badge-innate">🔒 ĐỘI</span>
                                    <span class="exp-f76-stars">${stars}</span>
                                </div>
                                <div class="exp-f76-card-body">
                                    <img class="vg-perk-ico exp-f76-perk-ico" src="${esc(vis.icon)}" alt="${esc(vis.name)}" decoding="async">
                                    <div class="exp-f76-card-name">${esc(vis.name)}</div>
                                </div>
                                <div class="exp-f76-card-sub">${esc(ownerTxt)}</div>
                            </div>
                        `;
                    }
                    const isExp = selSlug === pk.slug;
                    return `
                        <div class="exp-f76-card is-cmd ${isExp ? "is-expanded" : ""} ${pk.isAltCrossover ? "is-alt" : ""} ${vis.isV2 ? "is-v2" : ""}" data-camp-select-perk="${esc(pk.slug)}">
                            <button type="button" class="exp-f76-zoom-btn" data-perk-zoom="${esc(pk.slug)}" title="🔍 Chi tiết HD (${esc(vis.name)})" aria-label="Xem HD ${esc(vis.name)}">i</button>
                            <div class="exp-f76-card-top">
                                <span class="exp-f76-badge-cmd">★ CHỈ HUY</span>
                                <span class="exp-f76-stars">${stars}</span>
                            </div>
                            <div class="exp-f76-card-body">
                                <img class="vg-perk-ico exp-f76-perk-ico" src="${esc(vis.icon)}" alt="${esc(vis.name)}" decoding="async">
                                <div class="exp-f76-card-name">${esc(vis.name)}</div>
                            </div>
                            <div class="exp-f76-card-actions">
                                ${isExp ? `<button type="button" class="exp-f76-act-btn is-info" data-perk-zoom="${esc(pk.slug)}">🔍 Chi tiết (i)</button>` : ""}
                                <button type="button" class="exp-f76-act-btn is-unequip" data-camp-unequip="${esc(pk.slug)}" ${inBattle ? "disabled" : ""} title="${inBattle ? "Chỉ đổi ngoài trận" : "Tháo xuống Kho Dự Bị (giữ nguyên Rank)"}">⬇️ ${isExp ? "Tháo xuống Kho" : "Tháo"}</button>
                                <button type="button" class="exp-f76-act-btn is-salvage" data-camp-salvage="${esc(pk.slug)}" data-salvage-src="active" ${inBattle ? "disabled" : ""} title="${inBattle ? "Chỉ đổi ngoài trận" : "Rã lấy +30 Run Caps"}">💰 ${isExp ? "Rã (+30 Caps)" : "+30"}</button>
                                ${inBattle && isExp ? `<span class="exp-f76-battle-lock">Chỉ đổi ngoài trận</span>` : ""}
                            </div>
                        </div>
                    `;
                }).join("")
                : `<div class="exp-f76-empty">Trống</div>`;

            return `
                <div class="exp-f76-col ${tierCls}" data-f76-col="${k}">
                    <button type="button" class="exp-f76-col-head ${isSynOpen ? "is-tip-open" : ""}" data-camp-syn-col="${k}" title="${esc(sDef.name)} — [2]: ${esc(sDef.t2)} | [4]: ${esc(sDef.t4)}">
                        <div class="exp-f76-art-wrap">
                            <img class="exp-f76-sp-img" src="${esc(spImg)}" alt="${esc(full)}" decoding="async">
                        </div>
                        <div class="exp-f76-col-meta">
                            <span class="exp-f76-letter">${k} <strong>${spVal}</strong></span>
                            <span class="exp-f76-syn-pill ${tierCls}">${synBadgeTxt}</span>
                        </div>
                        <div class="exp-f76-syn-popover" role="tooltip">
                            <div class="exp-f76-pop-title">${esc(sDef.name || full)} (${cnt}/4)</div>
                            <div class="exp-f76-pop-row ${cnt >= 2 ? "is-on" : ""}"><strong>[2]</strong> ${esc(sDef.t2)}</div>
                            <div class="exp-f76-pop-row ${cnt >= 4 ? "is-on" : ""}"><strong>[4]</strong> ${esc(sDef.t4)}</div>
                        </div>
                    </button>
                    <div class="exp-f76-col-cards">${cardsHtml}</div>
                </div>
            `;
        }).join("");

        // Nửa dưới — Tab 1: Kho Thẻ Dự Bị (perkStash) | Tab 2: Túi Đồ Dã Chiến (dùng trực tiếp ngoài trận)
        let bottomPanelHtml = "";
        if (activeTab === "stash") {
            if (!stash.length) {
                bottomPanelHtml = `
                    <div class="exp-f76-stash-empty" id="expCampStashEmpty">
                        <span>🃏 Kho Thẻ Dự Bị hiện đang trống — bấm <strong>⬇️ Tháo</strong> trên thẻ Chỉ Huy ở bảng 7 cột phía trên (giữ nguyên Rank ★), hoặc chọn <strong>🃏 Cất vào Kho Dự Bị</strong> khi nhặt Perk lúc đã đầy khe!</span>
                    </div>
                `;
            } else {
                bottomPanelHtml = `
                    <div class="exp-f76-stash-grid" id="expCampStashGrid">
                        ${stash.map((stEntry) => {
                            const pk = perksMap[stEntry.slug];
                            if (!pk) return "";
                            const vis = getPerkVisualMeta(pk);
                            const stars = "★".repeat(Math.max(1, Math.min(3, stEntry.rank || 1)));
                            const equipBlocked = inBattle || pSlot.isFull;
                            const equipTitle = inBattle
                                ? "Chỉ đổi ngoài trận"
                                : (pSlot.isFull ? "Đầy khe — hãy tháo bớt 1 lá ở trên" : `Lắp lên cột [${pk.special_col}] (giữ Rank ${stEntry.rank})`);
                            return `
                                <div class="exp-f76-stash-card" data-stash-slug="${esc(pk.slug)}">
                                    <button type="button" class="exp-f76-zoom-btn" data-perk-zoom="${esc(pk.slug)}" title="Xem HD ${esc(vis.name)}">i</button>
                                    <div class="exp-f76-stash-top">
                                        <img class="vg-perk-ico" src="${esc(vis.icon)}" alt="${esc(vis.name)}" decoding="async">
                                        <div class="exp-f76-stash-info">
                                            <div class="exp-f76-stash-name">${esc(vis.name)} <span class="exp-f76-stash-col">[${esc(pk.special_col)}]</span> <span class="exp-f76-stars">${stars}</span></div>
                                            <div class="exp-f76-stash-desc">${esc(vis.desc)}</div>
                                        </div>
                                    </div>
                                    <div class="exp-f76-stash-btns">
                                        <button type="button" class="exp-f76-act-btn is-equip" data-camp-equip-stash="${esc(pk.slug)}" ${equipBlocked ? "disabled" : ""} title="${esc(equipTitle)}">
                                            ${pSlot.isFull ? "🔒 Đầy khe (tháo bớt 1 lá)" : `⬆️ Lắp lên cột [${esc(pk.special_col)}]`}
                                        </button>
                                        <button type="button" class="exp-f76-act-btn is-salvage" data-camp-salvage="${esc(pk.slug)}" data-salvage-src="stash" ${inBattle ? "disabled" : ""}>💰 Rã (+30 Caps)</button>
                                    </div>
                                </div>
                            `;
                        }).join("")}
                    </div>
                `;
            }
        } else {
            const RECOVERY_IDS = new Set(["stimpak", "quantum", "x111_chem", "neural_defib"]);
            const allItems = Object.values((data && data.fieldItems) || {});
            const ownedItems = allItems
                .filter((it) => (activeRun.bag[it.id] || 0) > 0)
                .sort((a, b) => (RECOVERY_IDS.has(b.id) ? 1 : 0) - (RECOVERY_IDS.has(a.id) ? 1 : 0));
            const allies = activeRun.party || [];

            if (!ownedItems.length) {
                bottomPanelHtml = `<div class="exp-f76-stash-empty">🎒 Túi Đồ Dã Chiến hiện không còn vật phẩm nào — ghé Trạm Shop hoặc Lục Phế Liệu để bổ sung.</div>`;
            } else {
                bottomPanelHtml = `
                    <div class="exp-f76-bag-grid" id="expCampBagGrid">
                        ${ownedItems.map((it) => {
                            const qty = Number(activeRun.bag[it.id] || 0);
                            const isRec = RECOVERY_IDS.has(it.id);
                            let actionRowHtml = "";
                            if (!isRec) {
                                actionRowHtml = `<span class="exp-f76-combat-only-tag">⚔️ Dùng trong trận</span>`;
                            } else if (inBattle) {
                                actionRowHtml = `<span class="exp-f76-combat-only-tag">Đang trong trận — dùng từ nút 🎒 Túi</span>`;
                            } else if (it.id === "x111_chem") {
                                const canUse = allies.some((u) => u && !u.offline && u.hp > 0 && (u.hp < u.maxHp || u.glitch));
                                actionRowHtml = `<button type="button" class="exp-f76-bag-use-btn is-primary" data-camp-use-item="x111_chem" data-camp-ally="-1" ${canUse ? "" : "disabled"}>🧬 Dùng cho cả đội (+50% HP · Xóa Glitch)</button>`;
                            } else if (it.id === "neural_defib") {
                                const offList = allies.map((u, idx) => ({ u, idx })).filter(({ u }) => u && (u.offline || u.hp <= 0));
                                actionRowHtml = offList.length
                                    ? offList.map(({ u, idx }) => `<button type="button" class="exp-f76-bag-use-btn is-primary" data-camp-use-item="neural_defib" data-camp-ally="${idx}">🔋 Hồi sinh ${esc(getUnitDisplayName(u))}</button>`).join("")
                                    : `<span class="exp-f76-combat-only-tag">✓ Không có Doll Offline</span>`;
                            } else if (it.id === "stimpak") {
                                const hasInjured = allies.some((u) => u && !u.offline && u.hp > 0 && u.hp < u.maxHp);
                                actionRowHtml = `
                                    <button type="button" class="exp-f76-bag-use-btn is-primary" data-camp-use-item="stimpak" data-camp-ally="-1" ${hasInjured ? "" : "disabled"}>💉 Hồi Doll yếu nhất</button>
                                    ${allies.map((u, idx) => {
                                        if (!u) return "";
                                        const pct = Math.round((Math.max(0, u.hp) / Math.max(1, u.maxHp)) * 100);
                                        const dis = u.offline || u.hp <= 0 || u.hp >= u.maxHp;
                                        return `<button type="button" class="exp-f76-bag-use-btn" data-camp-use-item="stimpak" data-camp-ally="${idx}" ${dis ? "disabled" : ""}>${esc(getUnitDisplayName(u))} (${u.offline ? "OFF" : `${pct}%`})</button>`;
                                    }).join("")}
                                `;
                            } else if (it.id === "quantum") {
                                const hasNeed = allies.some((u) => u && !u.offline && u.hp > 0 && (u.hp < u.maxHp || (u.rage || 0) < 100));
                                actionRowHtml = `
                                    <button type="button" class="exp-f76-bag-use-btn is-primary" data-camp-use-item="quantum" data-camp-ally="-1" ${hasNeed ? "" : "disabled"}>⚡ Dùng nhanh (+HP &amp; 100% Nộ)</button>
                                    ${allies.map((u, idx) => {
                                        if (!u) return "";
                                        const dis = u.offline || u.hp <= 0 || (u.hp >= u.maxHp && (u.rage || 0) >= 100);
                                        return `<button type="button" class="exp-f76-bag-use-btn" data-camp-use-item="quantum" data-camp-ally="${idx}" ${dis ? "disabled" : ""}>${esc(getUnitDisplayName(u))} (${Math.round(u.rage || 0)}%⚡)</button>`;
                                    }).join("")}
                                `;
                            }
                            return `
                                <div class="exp-f76-bag-card ${isRec ? "is-recovery" : "is-combat"}">
                                    <div class="exp-f76-bag-top">
                                        <span class="exp-f76-bag-name">${renderItemIconHtml(it, "is-bag")} <strong>${esc(it.name)}</strong></span>
                                        <span class="exp-f76-bag-qty">×${qty}</span>
                                    </div>
                                    <div class="exp-f76-bag-desc">${esc(it.desc)}</div>
                                    <div class="exp-f76-bag-acts">${actionRowHtml}</div>
                                </div>
                            `;
                        }).join("")}
                    </div>
                `;
            }
        }

        vp.innerHTML = `
            <div class="exp-camp-screen is-f76" id="expCampF76Screen">
                <div class="exp-camp76-head">
                    <div class="exp-camp76-title-group">
                        <h4 class="exp-camp76-title">⛺ TRẠM DÃ CHIẾN · BẢNG PERK 7 CỘT</h4>
                        <div class="exp-camp76-chips">
                            <span class="exp-perk-cap-pill ${pSlot.isFull ? "is-full" : ""}" id="expCampCmdSlotChip">Khe Chỉ Huy: <strong>${pSlot.used}/${pSlot.max}</strong></span>
                            <span class="exp-camp76-chip is-innate" id="expCampInnateChip">+${pSlot.innateCount} Nội Tại Đội</span>
                            <span class="exp-camp76-chip is-caps" id="expCampCapsChip">🟡 ${activeRun.runCaps} Caps</span>
                            <span class="exp-camp76-chip is-scrap">⚙️ +${activeRun.runTechScrap || 0} Scrap</span>
                        </div>
                    </div>
                    <div class="exp-camp76-head-btns">
                        <button type="button" class="exp-mode-btn exp-camp76-catalog-btn" id="expCampBrowse97Btn" data-open-camp-catalog="1" title="Tra cứu toàn bộ ${totalCatalogPerks} Perk Vault Girl">📖 Tra cứu ${totalCatalogPerks} Perk</button>
                        <button type="button" class="exp-mode-btn" data-exp-camp-back="1">↩ Quay lại${activeRun.prevScreen === "REWARD" ? " chọn Perk" : ""}</button>
                    </div>
                </div>

                <div class="exp-f76-board" id="expF76Board" aria-label="Bảng Perk 7 cột S.P.E.C.I.A.L. kiểu Fallout 76">
                    ${columnsHtml}
                </div>

                <div class="exp-camp76-bottom" id="expCamp76Bottom">
                    <div class="exp-camp76-tabs" role="tablist">
                        <button type="button" class="exp-camp76-tab ${activeTab === "stash" ? "active" : ""}" id="expCampTabStash" data-camp-tab="stash" role="tab" aria-selected="${activeTab === "stash" ? "true" : "false"}">🃏 Kho Thẻ Dự Bị (${stash.length})</button>
                        <button type="button" class="exp-camp76-tab ${activeTab === "bag" ? "active" : ""}" id="expCampTabBag" data-camp-tab="bag" role="tab" aria-selected="${activeTab === "bag" ? "true" : "false"}">🎒 Túi Đồ Dã Chiến (${totalBagItems})</button>
                    </div>
                    <div class="exp-camp76-panel">
                        ${bottomPanelHtml}
                    </div>
                </div>
            </div>
        `;
    }

    // --- STATE: EXTRACT (QUY ĐỔI 5 RUN CAPS = 1 TECH SCRAP × LÒ LỌC PHẾ LIỆU VÀO SAVE CODE ELMO1:...) ---
    function renderViewportExtract(vp) {
        const clearedCnt = activeRun.clearedNonBaseOrderList.length;
        const scrapYieldLv = getElmoUpgradeLv("scrap_yield");
        const yieldMult = [1.0, 1.15, 1.30, 1.50][scrapYieldLv];
        const capsToScrap = Math.floor(((activeRun.runCaps || 0) / 5) * yieldMult);
        const estScrap = Math.round(clearedCnt * 12 * Math.max(1, activeRun.maxMult || 1)) + (activeRun.runTechScrap || 0) + capsToScrap;
        const yieldNote = scrapYieldLv > 0 ? ` × ${yieldMult.toFixed(2)} Lò Lọc Lv.${scrapYieldLv}` : "";
        const aliveHackFlags = Object.entries(activeRun.hackedSalvageState || {}).filter(([, st]) => st === "alive").map(([fk]) => fk);
        const routeNames = activeRun.routeHistory.map((ord) => {
            const n = getNodeByOrder(ord);
            return n ? `#${String(n.order).padStart(2, "0")} ${n.shortName}` : `#${ord}`;
        }).join(" ➔ ");

        if (!activeRun.extractConfirmed) {
            const needMore = clearedCnt < 3;
            vp.innerHTML = `
                <div class="exp-extract-screen">
                    <div class="exp-extract-card">
                        <span class="exp-action-kicker">PIP-BOY EXTRACTION PROTOCOL</span>
                        <h3 class="exp-action-title" style="text-align:left;">🚁 Xác Nhận Rút Quân Về Tàu MBV Elmo</h3>
                        <div class="exp-extract-stats">
                            <div class="exp-ext-stat"><div class="exp-ext-stat-lbl">Mốc đã quét</div><div class="exp-ext-stat-val">${clearedCnt}</div></div>
                            <div class="exp-ext-stat"><div class="exp-ext-stat-lbl">Run Caps dư</div><div class="exp-ext-stat-val">🟡 ${activeRun.runCaps}</div></div>
                            <div class="exp-ext-stat"><div class="exp-ext-stat-lbl">Quy đổi Tech Scrap</div><div class="exp-ext-stat-val">⚙️ +${estScrap}</div></div>
                        </div>
                        <div class="exp-ext-warn" style="border-color:#fbbf24;background:rgba(251,191,36,0.10);color:#fef3c7;">
                            💰 Quy đổi tự động: <strong>${activeRun.runCaps} Run Caps ÷ 5${yieldNote} = +${capsToScrap} Tech Scrap</strong> (cộng thêm ${activeRun.runTechScrap || 0} phế liệu thu gom + thưởng quét mốc = <strong>+${estScrap} Tech Scrap</strong> lưu thẳng vào Save Code <code>ELMO1:...</code>).
                        </div>
                        ${aliveHackFlags.length ? `<div class="exp-ext-warn" style="border-color:#38bdf8;background:rgba(56,189,248,0.12);color:#e0f2fe;">🤖 Robot Hack Nóng sống sót về tàu ➔ tự động mở khóa cờ phục chế: <strong>${esc(aliveHackFlags.map((fk) => LOGISTICS_FLAG_LABELS[fk] || fk).join(" · "))}</strong>!</div>` : ""}
                        ${needMore ? `<div class="exp-ext-warn">⚠️ Đội hình mới quét <strong>${clearedCnt} / 3 mốc</strong> — chưa đủ tối thiểu 3 mốc để nhận <strong>Thưởng Chính Hằng Ngày</strong>. Bạn vẫn rút an toàn và giữ 100% Tech Scrap quy đổi!</div>` : `<div class="exp-ext-warn" style="border-color:#34d399;background:rgba(16,185,129,0.14);color:#d1fae5;">✓ Đủ điều kiện nhận Thưởng Chính Viễn Chinh theo hệ số Vành Đai <strong>×${Number(activeRun.maxMult).toFixed(1)}</strong>!</div>`}
                        <div class="exp-ext-route"><strong>Lộ trình hành quân:</strong> ${esc(routeNames)}</div>
                        <div class="exp-action-btns exp-extract-3btns" style="justify-content:flex-end;">
                            <button type="button" class="exp-mode-btn" id="expExtractResumeBtn" data-exp-resume-from-extract="1">↩ Tiếp tục hành quân</button>
                            <button type="button" class="exp-mode-btn is-pause-lobby" id="expPauseToLobbyBtn" data-exp-pause-lobby="1">⏸ Tạm ẩn về Sảnh (Giữ chuyến)</button>
                            <button type="button" class="exp-march-btn" id="expConfirmExtractBtn" data-exp-confirm-extract="1">🚁 Chốt chuyến &amp; Rút về Elmo</button>
                        </div>
                    </div>
                </div>
            `;
            return;
        }

        const res = activeRun.extractResult || {};
        const rwText = res.claimedDaily
            ? `+${res.rewards.pieces} Mảnh Tái Cấu Trúc · +${res.rewards.dummyCores} Dummy Core · +${res.rewards.prodRes} Tài nguyên Xưởng · +${res.techScrapGain} Tech Scrap${res.rewards.standardTickets ? ` · +${res.rewards.standardTickets} Vé Thường` : ""}`
            : (clearedCnt >= 3
                ? `Hết 3/3 lượt thưởng ngày hôm nay — Đã lưu tiến độ chinh phục bản đồ & quy đổi +${res.techScrapGain || 0} Tech Scrap.`
                : `Rút quân an toàn (< 3 mốc) — Không tiêu hao lượt thưởng ngày, đã quy đổi +${res.techScrapGain || 0} Tech Scrap vào Save Code ELMO1:.`);

        const isCampWin = Boolean(res.campaignVictory);
        vp.innerHTML = `
            <div class="exp-extract-screen">
                <div class="exp-extract-card ${isCampWin ? "is-campaign-victory" : ""}">
                    <span class="exp-action-kicker" style="color:${isCampWin ? "#fbbf24" : "#6ee7b7"};">${isCampWin ? "🏆 CAMPAIGN VICTORY // HOÀN THÀNH CHIẾN DỊCH" : "EXTRACTION COMPLETE // ĐÃ VỀ TÀU MBV ELMO"}</span>
                    <h3 class="exp-action-title" style="text-align:left;">${isCampWin ? `🏆 Thắng Lợi Chiến Dịch: ${esc((activeRun.campaign && activeRun.campaign.name) || "Bắc Commonwealth")}` : "🏁 Tổng Kết Chuyến Viễn Chinh Bắc Commonwealth"}</h3>
                    <div class="exp-extract-stats">
                        <div class="exp-ext-stat"><div class="exp-ext-stat-lbl">Mốc đã quét</div><div class="exp-ext-stat-val">${clearedCnt}</div></div>
                        <div class="exp-ext-stat"><div class="exp-ext-stat-lbl">Run Caps quy đổi</div><div class="exp-ext-stat-val">🟡 ${res.capsConverted || 0}</div></div>
                        <div class="exp-ext-stat"><div class="exp-ext-stat-lbl">Tổng Tech Scrap</div><div class="exp-ext-stat-val">⚙️ +${res.techScrapGain || 0}</div></div>
                    </div>
                    <div class="exp-ext-warn" style="border-color:#34d399;background:rgba(16,185,129,0.14);color:#ecfdf5;"><strong>Kết quả thu hồi:</strong> ${esc(rwText)}</div>
                    <div class="exp-ext-route"><strong>Lộ trình:</strong> ${esc(routeNames)}</div>
                    <div class="exp-action-btns" style="justify-content:flex-end;">
                        <button type="button" class="exp-march-btn is-pip" data-exp-close-done="1">↩ QUAY VỀ SẢNH TRẠM ELMO</button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderViewport() {
        const vp = document.getElementById("expViewport");
        if (!vp || !activeRun) return;
        if (activeRun.screen === "MAP") renderViewportMap(vp);
        else if (activeRun.screen === "EXPLORE") renderViewportExplore(vp);
        else if (activeRun.screen === "ENCOUNTER") renderViewportEncounter(vp);
        else if (activeRun.screen === "SHOP") renderViewportShop(vp);
        else if (activeRun.screen === "SALVAGE") renderViewportSalvage(vp);
        else if (activeRun.screen === "REST") renderViewportRest(vp);
        else if (activeRun.screen === "MULTI_WAVE_DECIDE") renderViewportMultiWaveDecide(vp);
        else if (activeRun.screen === "BATTLE") renderViewportBattle(vp);
        else if (activeRun.screen === "REWARD") renderViewportReward(vp);
        else if (activeRun.screen === "DEFEAT") renderViewportDefeat(vp);
        else if (activeRun.screen === "CAMP") renderViewportCamp(vp);
        else if (activeRun.screen === "EXTRACT") renderViewportExtract(vp);
        else if (activeRun.screen === "CARAVAN_HUB") renderViewportCaravanHub(vp);
        else if (activeRun.screen === "CARAVAN_ARRIVED") renderViewportCaravanArrived(vp);
    }

    function renderOverlayAll() {
        if (!activeRun) return;
        renderTopBar();
        renderViewport();
        renderPartyGrid2x3();
        syncBottomControls();
        renderBottomLog();
        syncPartyChibiAnimStates();
    }

    // =========================================================================
    // 8. DI CHUYỂN WORLD MAP FO1/2 (CHẠY CHẤM ĐEN · SAFE ROUTE · POP-UP ĐƯỜNG ĐI) & EXTRACT
    // =========================================================================
    function calcRoadDodgeMeta() {
        if (!activeRun) return { rate: 55, bonusPerkLabel: "" };
        const sp = computeSquadSpecialMax(activeRun.party || []);
        const per = Number((sp.P && sp.P.val) || 6);
        const agi = Number((sp.A && sp.A.val) || 6);
        let rate = 28 + per * 3 + agi * 3;
        let bonusPerkLabel = "";
        if (hasRunPerk("light_step")) { rate += 22; bonusPerkLabel = "Light Step"; }
        else if (hasRunPerk("silent_running")) { rate += 20; bonusPerkLabel = "Silent Running"; }
        else if (hasRunPerk("ninja")) { rate += 16; bonusPerkLabel = "Ninja"; }
        else if (hasRunPerk("mister_sandman")) { rate += 14; bonusPerkLabel = "Mister Sandman"; }
        else if (hasRunPerk("night_person")) { rate += 12; bonusPerkLabel = "Night Person"; }
        return {
            rate: Math.max(30, Math.min(95, Math.round(rate))),
            bonusPerkLabel,
        };
    }

    function pickRoadEncounter(toNode) {
        const used = activeRun ? (activeRun.usedEncounterIds || []) : [];
        const picked = pickEncounterForNode(toNode, used, false);
        if (picked && picked.id !== "E_ORDER_UP" && picked.id !== "E_OUTPOST_ASSAULT") return picked;
        const data = getExpData();
        const db = (data && data.encountersDb) || [];
        const fresh = db.filter((e) => !used.includes(e.id));
        const pool = fresh.length ? fresh : db;
        return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    }

    function triggerRoadSignalPopup(fromOrder, toOrder, xPct, yPct) {
        if (!activeRun) return;
        const toNode = getNodeByOrder(toOrder);
        const enc = pickRoadEncounter(toNode || getNodeByOrder(fromOrder));
        if (!enc) return false;
        clearTravelTimers({ resetState: true, keepPausedForPopup: true });
        if (activeRun.travel) {
            activeRun.travel.pausedForPopup = true;
            activeRun.travel.dotX = xPct;
            activeRun.travel.dotY = yPct;
        }
        const dodge = calcRoadDodgeMeta();
        // V6.0c Fix #3: Hiển thị trọn vẹn nguyên câu mô tả trong Pop-up Road Signal, KHÔNG cắt chuỗi "..."
        const rawDesc = String(enc.desc || "").trim();
        const shortDesc = rawDesc;
        activeRun.roadPopup = {
            enc,
            fromOrder: Number(fromOrder),
            toOrder: Number(toOrder),
            x: Number(xPct),
            y: Number(yPct),
            shortDesc,
            dodgeRate: dodge.rate,
            bonusPerkLabel: dodge.bonusPerkLabel,
            hasJet: Number((activeRun.bag && activeRun.bag.jet) || 0) > 0,
        };
        playUi("alert");
        addRunLog(`⚡ Tín hiệu lạ trên tuyến #${padOrder2(fromOrder)} ➔ #${padOrder2(toOrder)}: ${enc.title}`);
        renderViewport();
        syncPartyChibiAnimStates({ forceIdle: true });
        return true;
    }

    function stopTravelNow() {
        if (!activeRun) return;
        const wasRunning = Boolean((activeRun.travel && activeRun.travel.active) || activeRun.isMarching);
        clearTravelTimers({ resetState: true });
        activeRun.roadPopup = null;
        activeRun.pendingTravel = null;
        activeRun.pendingTravelResume = null;
        activeRun.selectedOrder = activeRun.currentOrder;
        if (wasRunning) {
            const curN = getNodeByOrder(activeRun.currentOrder);
            playUi("click");
            addRunLog(`⏹ Đã dừng bước tại #${padOrder2(activeRun.currentOrder)}${curN ? ` ${curN.shortName}` : ""}.`);
        }
        renderViewport();
        syncPartyChibiAnimStates({ forceIdle: true });
    }

    function resumeCurrentTravelSegment() {
        if (!activeRun || !activeRun.travel || !Array.isArray(activeRun.travel.path) || activeRun.travel.path.length < 2) {
            renderOverlayAll();
            return;
        }
        const tok = activeRun.token;
        activeRun.roadPopup = null;
        activeRun.travel.active = true;
        activeRun.travel.pausedForPopup = false;
        activeRun.isMarching = true;
        activeRun.marchingTargetOrder = activeRun.travel.destOrder;
        renderViewport();
        syncPartyChibiAnimStates();
        const delayMs = activeRun.travel.isSafeSeg ? 70 : 210;
        travelStepTimer = setTimeout(() => stepTravelTick(tok), delayMs);
    }

    function resolveRoadPopupAction(action) {
        if (!activeRun || !activeRun.roadPopup) return;
        const rp = activeRun.roadPopup;
        const tr = activeRun.travel || {};
        const remainDest = Number(tr.destOrder || rp.toOrder || 0);
        const enc = rp.enc;

        if (action === "wicked_loot") {
            if (!(activeRun.flags && activeRun.flags.wicked_key)) return;
            activeRun.flags.wicked_road_used = Number(activeRun.flags.wicked_road_used || 0) + 1;
            adjustRunCaps(55);
            activeRun.runTechScrap = (activeRun.runTechScrap || 0) + 15;
            playUi("grid_optimal");
            addRunLog("🔑 Dùng Chìa Khóa Xe Tải Wicked mở miễn phí container bỏ lại ven đường (+55 Caps · +15 Scrap) — tiếp tục hành quân!");
            resumeCurrentTravelSegment();
            return;
        }

        if (action === "dodge_jet") {
            if (Number((activeRun.bag && activeRun.bag.jet) || 0) <= 0) {
                notify("Trong túi CAMP không còn ống Jet nào!");
                return;
            }
            activeRun.bag.jet -= 1;
            recordExpStats({ jetUsed: 1, chemsUsed: 1 });
            playUi("grid_optimal");
            addRunLog(`💉 Dùng 1× Jet lách 100% qua tín hiệu lạ — tiếp tục hành quân.`);
            resumeCurrentTravelSegment();
            return;
        }

        if (action === "dodge") {
            const roll = Math.random() * 100;
            if (roll < Number(rp.dodgeRate || 50)) {
                playUi("grid_optimal");
                addRunLog(`💨 Lách gọn qua tín hiệu lạ (${rp.dodgeRate}%) — tiếp tục hành quân.`);
                resumeCurrentTravelSegment();
                return;
            }
            playUi("modal_close");
            addRunLog(`⚠️ Lách qua thất bại (${rp.dodgeRate}%) — buộc tiếp cận hiện trường!`);
        }

        // Nhánh Tiếp cận (hoặc Lách thất bại) -> lưu đầy đủ lộ trình đang dở (pendingTravel) & mở thẳng màn Encounter!
        const trPath = Array.isArray(tr.path) ? tr.path.map((x) => Number(x)) : [];
        const trSeg = Math.max(0, Number(tr.segIdx || 0));
        const remPath = (trPath.length >= 2 && trSeg < trPath.length - 1)
            ? trPath.slice(trSeg)
            : [Number(rp.fromOrder), Number(rp.toOrder)];
        const finalTargetId = Number(remPath[remPath.length - 1] || remainDest || rp.toOrder || 0);
        const segKeyResolved = `${Math.min(Number(rp.fromOrder), Number(rp.toOrder))}-${Math.max(Number(rp.fromOrder), Number(rp.toOrder))}`;
        clearTravelTimers({ resetState: true });
        activeRun.roadPopup = null;
        if (finalTargetId > 0 && finalTargetId !== Number(activeRun.currentOrder)) {
            activeRun.pendingTravel = {
                fromId: Number(rp.fromOrder),
                toId: Number(rp.toOrder),
                remainingPath: remPath,
                targetNodeId: finalTargetId,
                encounterTitle: String((enc && enc.title) || "Tín hiệu lạ trên đường"),
                resolvedRoadSegKey: segKeyResolved,
            };
            activeRun.pendingTravelResume = { destOrder: finalTargetId, fromOrder: Number(rp.fromOrder), toOrder: Number(rp.toOrder) };
        } else {
            activeRun.pendingTravel = null;
            activeRun.pendingTravelResume = null;
        }
        if (enc && enc.id) {
            openEncounterById(enc.id, "center", { isRoadEncounter: true });
        } else {
            renderOverlayAll();
        }
    }

    function arriveAtSegmentNode(uOrder, vOrder, isFinalHop) {
        if (!activeRun) return { stopped: true };
        const cur = getNodeByOrder(uOrder);
        const target = getNodeByOrder(vOrder);
        if (!cur || !target) return { stopped: true };

        const isSafe = isSafeRouteEdge(uOrder, vOrder);
        const alreadyCleared = Boolean(activeRun.clearedInRun[target.order] || target.isBase || isSafeStartOrder(target.order));
        const edgeKey = `${Math.min(cur.order, target.order)}-${Math.max(cur.order, target.order)}`;
        activeRun.visitedEdges[edgeKey] = true;
        activeRun.currentOrder = target.order;
        if (isFinalHop) activeRun.selectedOrder = target.order;
        activeRun.routeHistory.push(target.order);
        activeRun.stepsTaken = Number(activeRun.stepsTaken || 0) + 1;
        if (Number(activeRun.xcellStepsLeft || 0) > 0) {
            activeRun.xcellStepsLeft = Math.max(0, Number(activeRun.xcellStepsLeft) - 1);
        }
        activeRun.cameraPose = "";
        activeRun.encounter = null;

        // Trừ Pin theo đúng luật Safe Route (-50% Pin, tối thiểu 4%) / chặng thường / Radstorm
        const segPin = calcSegmentPinCost(uOrder, vOrder);
        if (activeRun.radstorm) {
            if (!isSafe && !target.isShop) {
                const radBase = [8, 6, 4, 2][getElmoUpgradeLv("rad_armor")];
                let radMult = getSynergyTier("E") >= 4 ? 0.5 : 1.0;
                if (hasRunPerk("free_radical")) radMult *= 0.6;
                if (hasRunPerk("camel_of_the_mojave") && isChallengeV2Active("camel_of_the_mojave")) radMult *= 0.5;
                const hpDrainPct = Math.max(1, Math.round(radBase * radMult));
                activeRun.party.forEach((u) => {
                    if (u && !u.offline && u.hp > 0) {
                        u.hp = Math.max(1, u.hp - Math.round(u.maxHp * (hpDrainPct / 100)));
                    }
                });
                addRunLog(`☢️ Hành quân trong RADSTORM ×2: mỗi Doll mất ${hpDrainPct}% HP phóng xạ.`);
            }
        } else if (segPin > 0) {
            adjustFusionCore(-segPin);
        }

        // Tự động mở Sương Mù Radar cho mốc vừa tới & toàn bộ mốc kề
        discoverNodeAndNeighbors(target.order, { silent: false });

        // Concord mở khóa Trashcan Carla
        if ((target.isConcord || /concord/i.test(target.name || "")) && !(activeRun.flags && activeRun.flags.carla_unlocked)) {
            activeRun.flags.carla_unlocked = true;
            addRunLog("📡 Bắt gặp đoàn Trashcan Carla ở Concord — mở Shop lưu động.");
        }

        // Bước thẳng vào mốc Ổ TRUY SÁT CỐ ĐỊNH -> dừng lộ trình mở màn Ổ Truy Sát
        if (activeRun.pursuerOutpost && activeRun.pursuerOutpost.active && !activeRun.pursuerOutpost.destroyed
            && Number(activeRun.pursuerOutpost.nodeId) === Number(target.order)) {
            clearTravelTimers({ resetState: true });
            activeRun.pendingTravelResume = null;
            openEncounterById("E_OUTPOST_ASSAULT", "center");
            return { stopped: true };
        }

        // Hệ Tốp Truy Sát BFS (ngoại lệ duy nhất chặn được cả Safe Route!)
        const curPursuer = activeRun.pursuer;
        if (curPursuer && curPursuer.active) {
            if (Number(curPursuer.nodeId) === Number(target.order)) {
                clearTravelTimers({ resetState: true });
                activeRun.pendingTravelResume = null;
                addRunLog(`☠️ Chạm trán trực diện ${curPursuer.name} tại #${padOrder2(target.order)}!`);
                triggerPursuerIntercept(target, alreadyCleared);
                return { stopped: true };
            }
            if (!target.isBase) {
                const step = getNextBfsStep(curPursuer.nodeId, target.order);
                curPursuer.nodeId = step.nextNode;
                if (Number(curPursuer.nodeId) === Number(target.order)) {
                    clearTravelTimers({ resetState: true });
                    activeRun.pendingTravelResume = null;
                    addRunLog(`☠️ ${curPursuer.name} áp sát bắt kịp tại #${padOrder2(target.order)}!`);
                    triggerPursuerIntercept(target, alreadyCleared);
                    return { stopped: true };
                }
                const remainSteps = Math.max(1, getBfsDistance(curPursuer.nodeId, target.order));
                addRunLog(`⚠️ ${curPursuer.name} áp sát tới #${padOrder2(curPursuer.nodeId)} — cách ${remainSteps} bước.`);
            }
        } else if (!target.isBase) {
            if (!activeRun.pursuerOutpost && ((activeRun.stepsTaken || 0) >= 4 || activeRun.clearedNonBaseOrderList.length >= 4)) {
                spawnPursuerOutpost({ reason: "patrol_depth" });
            }
            if (activeRun.pursuerOutpost && activeRun.pursuerOutpost.active && !activeRun.pursuerOutpost.destroyed) {
                activeRun.outpostStepsSinceSpawn = Number(activeRun.outpostStepsSinceSpawn || 0) + 1;
                if (activeRun.outpostStepsSinceSpawn >= 3 && !(activeRun.pursuer && activeRun.pursuer.active)) {
                    activeRun.outpostStepsSinceSpawn = 0;
                    spawnPursuerSquad({
                        reason: "outpost_dispatch",
                        templateId: activeRun.pursuerOutpost.templateId,
                        nodeId: activeRun.pursuerOutpost.nodeId,
                    });
                }
            }
        }

        if (!isFinalHop) {
            return { stopped: false, isSafe, segPin };
        }

        // ĐÃ TỚI MỐC ĐÍCH CUỐI
        clearTravelTimers({ resetState: true });
        activeRun.pendingTravel = null;
        activeRun.pendingTravelResume = null;
        rollCaravanPresenceForNode(target.order);

        // Đường Liều / Speedrun: chạm thẳng Boss thật -> bật Hồng Tâm Đỏ ngay lập tức!
        if (Number(target.order) === Number(activeRun.bossNodeId || 0) && activeRun.campaign && !activeRun.campaign.completed) {
            if (!activeRun.bossConfirmed) {
                activeRun.bossConfirmed = true;
                activeRun.bossSuspects = [Number(target.order)];
                addRunLog(`🎯 ĐỤNG THẲNG Ổ BOSS THẬT tại #${padOrder2(target.order)} ${target.shortName}!`);
            }
            activeRun.screen = "EXPLORE";
            playUi("grid_place");
            renderOverlayAll();
            return { stopped: true };
        }

        // Đường Liều / Speedrun: chạm ô nghi vấn GIẢ -> mở khung phục kích Chốt Nghi Binh!
        if (isBossDecoyNode(target)) {
            activeRun.screen = "EXPLORE";
            playUi("alert");
            addRunLog(`⚠️ #${padOrder2(target.order)} ${target.shortName} là chốt nghi binh Vùng Đỏ!`);
            renderOverlayAll();
            return { stopped: true };
        }

        // V6.0c: #20 Thicket GĐ2 / 4 Trạm Shop Hub / Đô Thị Lớn còn phân khu / Mốc có Quest cần trả hoặc Caravan -> mở màn EXPLORE!
        const hasHubLeft = getRemainingHubDistricts(target.order).length > 0;
        const hasQuestHere = Boolean(getPendingCrossQuestForNode(target.order));
        const hasCaravanHere = target.order === 12 || Boolean(getActiveCaravanAtNode(target.order));
        const thicket2Ready = target.order === 20 && isThicketStage2Ready();
        const locNotDoneYet = !(activeRun.locEventDone && activeRun.locEventDone[target.order]);

        if (target.isShop || thicket2Ready || hasHubLeft || hasQuestHere || hasCaravanHere || !alreadyCleared || locNotDoneYet) {
            activeRun.screen = "EXPLORE";
            playUi("grid_place");
            addRunLog(`🧭 Tới #${padOrder2(target.order)} ${target.shortName} (×${Number(target.rewardMult).toFixed(1)}).`);
        } else {
            activeRun.screen = "MAP";
            playUi("tab");
            addRunLog(isSafe
                ? `🛡️ Tuyến An Toàn tới #${padOrder2(target.order)} ${target.shortName} (-${segPin}% Pin · 0% phục kích).`
                : `↩ Qua mốc đã dọn #${padOrder2(target.order)} ${target.shortName}.`);
        }
        renderOverlayAll();
        return { stopped: true };
    }

    function stepTravelTick(tok) {
        travelStepTimer = null;
        if (!activeRun || activeRun.token !== tok) return;
        const tr = activeRun.travel;
        if (!tr || !tr.active || !Array.isArray(tr.path) || tr.segIdx >= tr.path.length - 1) {
            clearTravelTimers({ resetState: true });
            renderOverlayAll();
            return;
        }
        const uOrder = Number(tr.path[tr.segIdx]);
        const vOrder = Number(tr.path[tr.segIdx + 1]);
        const nu = getNodeByOrder(uOrder);
        const nv = getNodeByOrder(vOrder);
        if (!nu || !nv) {
            clearTravelTimers({ resetState: true });
            renderOverlayAll();
            return;
        }

        const dots = computeSegDots(nu, nv);
        const totalSteps = dots.length + 1;
        tr.dotIdx += 1;

        if (tr.dotIdx <= dots.length) {
            const pt = dots[tr.dotIdx - 1];
            tr.dotX = pt.x;
            tr.dotY = pt.y;
            const pawn = document.getElementById("expTravelPawn");
            if (pawn) {
                pawn.style.left = `${pt.x.toFixed(2)}%`;
                pawn.style.top = `${pt.y.toFixed(2)}%`;
            }
            // Kiểm tra nổ Pop-up Random Encounter ở giữa chặng (Safe Route = 0%! Cấm nổ lần 2 trên chặng vừa đánh xong!)
            const midDot = Math.max(1, Math.ceil(dots.length / 2));
            const curSegKey = `${Math.min(uOrder, vOrder)}-${Math.max(uOrder, vOrder)}`;
            if (tr.dotIdx === midDot && !tr.encCheckedInSeg) {
                tr.encCheckedInSeg = true;
                const isJustResolvedSeg = Boolean(tr.skipRoadEncSegKey && tr.skipRoadEncSegKey === curSegKey);
                if (!tr.isSafeSeg && !isJustResolvedSeg) {
                    const tierMax = Math.max(Number(nu.tier || 1), Number(nv.tier || 1));
                    const chance = tierMax >= 3 ? 0.42 : 0.32;
                    if (forceRoadEncounterNext || Math.random() < chance) {
                        forceRoadEncounterNext = false;
                        if (triggerRoadSignalPopup(uOrder, vOrder, pt.x, pt.y)) {
                            return;
                        }
                    }
                }
            }
            const delayMs = tr.isSafeSeg ? 70 : 210;
            travelStepTimer = setTimeout(() => stepTravelTick(tok), delayMs);
            return;
        }

        // Chạm tới đỉnh vOrder của chặng hiện tại
        tr.dotX = nv.x;
        tr.dotY = nv.y;
        const isFinalHop = tr.segIdx >= tr.path.length - 2;
        const arrRes = arriveAtSegmentNode(uOrder, vOrder, isFinalHop);
        if (arrRes.stopped || isFinalHop) return;

        // Tiếp tục sang chặng kế tiếp trong lộ trình Multi-Hop BFS
        tr.segIdx += 1;
        tr.dotIdx = 0;
        const nextU = Number(tr.path[tr.segIdx]);
        const nextV = Number(tr.path[tr.segIdx + 1]);
        const nU = getNodeByOrder(nextU);
        const nV = getNodeByOrder(nextV);
        tr.dotsPerSeg = computeSegDots(nU, nV).length;
        tr.isSafeSeg = isSafeRouteEdge(nextU, nextV);
        tr.encCheckedInSeg = false;
        renderTopBar();
        renderViewport();
        renderBottomLog();
        syncPartyChibiAnimStates();
        const delayMs = tr.isSafeSeg ? 70 : 210;
        travelStepTimer = setTimeout(() => stepTravelTick(tok), delayMs);
    }

    function completeMarchToOrder(target, cur) {
        if (!activeRun || !target || !cur) return;
        arriveAtSegmentNode(cur.order, target.order, true);
    }

    function marchAlongPath(path, opts = {}) {
        if (!activeRun || !Array.isArray(path) || path.length < 2) return false;
        const cur = getNodeByOrder(path[0]);
        const target = getNodeByOrder(path[path.length - 1]);
        const firstNext = getNodeByOrder(path[1]);
        if (!cur || !target || !firstNext) return false;

        if (opts && opts.immediate) {
            activeRun.pendingTravel = null;
            activeRun.pendingTravelResume = null;
            for (let i = 0; i < path.length - 1; i++) {
                const isLast = i === path.length - 2;
                const r = arriveAtSegmentNode(path[i], path[i + 1], isLast);
                if (r.stopped) break;
            }
            return true;
        }

        clearTravelTimers({ resetState: true });
        const tok = activeRun.token;
        const firstDots = computeSegDots(cur, firstNext);
        const firstSafe = isSafeRouteEdge(cur.order, firstNext.order);
        const firstSegKey = `${Math.min(cur.order, firstNext.order)}-${Math.max(cur.order, firstNext.order)}`;
        const skipSegKey = String((opts && opts.skipRoadEncSegKey) || "");
        const resumeMid = Boolean(opts && opts.resumeFromMidpoint && skipSegKey && skipSegKey === firstSegKey);
        const startDotIdx = resumeMid ? Math.min(firstDots.length, Math.max(1, Math.ceil(firstDots.length / 2))) : 0;
        const initPt = (resumeMid && startDotIdx > 0 && firstDots[startDotIdx - 1]) ? firstDots[startDotIdx - 1] : { x: cur.x, y: cur.y };

        activeRun.isMarching = true;
        activeRun.marchingTargetOrder = target.order;
        activeRun.selectedOrder = target.order;
        activeRun.roadPopup = null;
        activeRun.pendingTravel = null;
        activeRun.pendingTravelResume = null;
        activeRun.travel = {
            active: true,
            pausedForPopup: false,
            path: path.slice(),
            segIdx: 0,
            dotIdx: startDotIdx,
            dotsPerSeg: firstDots.length,
            dotX: initPt.x,
            dotY: initPt.y,
            isSafeSeg: firstSafe,
            encCheckedInSeg: Boolean(skipSegKey && skipSegKey === firstSegKey),
            skipRoadEncSegKey: skipSegKey,
            destOrder: target.order,
        };
        playUi("grid_place");
        renderViewport();
        syncPartyChibiAnimStates();

        const initDelay = firstSafe ? 70 : 210;
        travelStepTimer = setTimeout(() => stepTravelTick(tok), initDelay);
        return true;
    }

    function resumePendingTravel() {
        if (!activeRun || !activeRun.pendingTravel) return false;
        const pt = activeRun.pendingTravel;
        const curOrd = Number(activeRun.currentOrder || 1);
        let path = Array.isArray(pt.remainingPath) && pt.remainingPath.length >= 2
            ? pt.remainingPath.map((x) => Number(x))
            : findPathBfs(curOrd, Number(pt.targetNodeId || pt.toId || curOrd));
        if (!path.length || path[0] !== curOrd) {
            path = findPathBfs(curOrd, Number(pt.targetNodeId || pt.toId || curOrd));
        }
        const skipSegKey = pt.resolvedRoadSegKey || `${Math.min(pt.fromId, pt.toId)}-${Math.max(pt.fromId, pt.toId)}`;
        activeRun.encounter = null;
        activeRun.roadPopup = null;
        activeRun.screen = "MAP";
        if (path.length < 2) {
            activeRun.pendingTravel = null;
            activeRun.pendingTravelResume = null;
            setExpeditionBgm("explore");
            renderOverlayAll();
            return false;
        }
        const destNode = getNodeByOrder(path[path.length - 1]);
        setExpeditionBgm("explore");
        addRunLog(`▶ Tiếp tục hành quân theo lộ trình tới #${padOrder2(path[path.length - 1])}${destNode ? ` ${destNode.shortName}` : ""}...`);
        return marchAlongPath(path, { skipRoadEncSegKey: skipSegKey, resumeFromMidpoint: true });
    }

    function cancelPendingTravel() {
        if (!activeRun) return false;
        const curN = getNodeByOrder(activeRun.currentOrder);
        activeRun.pendingTravel = null;
        activeRun.pendingTravelResume = null;
        activeRun.encounter = null;
        activeRun.roadPopup = null;
        activeRun.screen = "MAP";
        activeRun.selectedOrder = activeRun.currentOrder;
        setExpeditionBgm("explore");
        playUi("click");
        addRunLog(`⏹ Dừng lại tại #${padOrder2(activeRun.currentOrder)}${curN ? ` ${curN.shortName}` : ""}.`);
        renderOverlayAll();
        return true;
    }

    function marchToOrder(targetOrder, opts = {}) {
        if (!activeRun || activeRun.roadPopup) return;
        if (activeRun.travel && activeRun.travel.active) return;
        const target = getNodeByOrder(targetOrder);
        const cur = getNodeByOrder(activeRun.currentOrder);
        if (!target || !cur) return;

        if (target.order === cur.order) {
            if (activeRun.pursuerOutpost && activeRun.pursuerOutpost.active && !activeRun.pursuerOutpost.destroyed
                && Number(activeRun.pursuerOutpost.nodeId) === Number(target.order)) {
                openEncounterById("E_OUTPOST_ASSAULT", "center");
                return;
            }
            activeRun.screen = "EXPLORE";
            activeRun.cameraPose = "";
            playUi("click");
            renderOverlayAll();
            return;
        }

        if (!isNodeMapSelectable(target.order) && !(opts && opts.ignoreFog)) {
            notify("📡 Tọa độ ngoài tầm quét Radar — cần áp sát mốc lân cận.");
            return;
        }

        const path = findPathBfs(cur.order, target.order);
        if (path.length < 2) {
            notify("Không tìm thấy tuyến đường hợp lệ tới tọa độ đã chọn.");
            return;
        }

        marchAlongPath(path, opts);
    }

    function chooseExploreDirection(dir) {
        if (!activeRun || activeRun.screen !== "EXPLORE" || activeRun.isResolvingAction) return;
        const node = getNodeByOrder(activeRun.currentOrder);
        if (!node) return;
        if (dir === "rumor") {
            activeRun.cameraPose = "center";
            openRumorContractScreen(node);
            return;
        }
        if (dir === "salvage") {
            activeRun.cameraPose = "center";
            if (isInhabitedNode(node)) openRumorContractScreen(node);
            else openSalvageScreen();
            return;
        }
        if (dir === "rest") {
            activeRun.cameraPose = "right";
            openRestCampScreen();
            return;
        }
        if (!activeRun.clearedInRun[node.order] && isCampaignBossTargetNode(node)) {
            startBattleForNode(node, {
                isCampaignBossDuel: true,
                enemyHpMult: activeRun.bossPrepApplied ? 0.80 : undefined,
                enemyArmorMult: activeRun.bossPrepApplied ? 0.0 : undefined,
                capsMult: 2.0,
                label: node.bossName || `Quyết Đấu Trùm ${node.shortName}`,
            });
            return;
        }
        const locDef = getLocationDef(node.order);
        if (locDef && locDef.kind === "major_hub" && Array.isArray(locDef.districts)) {
            const idxMap = { left: 0, center: 1, right: 2 };
            const dObj = locDef.districts[idxMap[dir] ?? 0];
            if (dObj) {
                const clrMap = getHubDistrictsClearedMap(node.order);
                if (!clrMap[dObj.key]) {
                    const alreadyDoneSome = Object.keys(clrMap).some((k) => clrMap[k]);
                    if (alreadyDoneSome) {
                        if ((activeRun.fusionCore || 0) < 8 && !activeRun.radstorm) {
                            notify("Cần 8% Pin Fusion Core để quét tiếp phân khu khác!");
                            return;
                        }
                        if (!activeRun.radstorm) adjustFusionCore(-8);
                    }
                    openLocationEvent(node.order, dObj.key);
                }
            }
            return;
        }
        if (node.order === 20 && isThicketStage2Ready()) {
            if (dir === "left") { openLocationEvent(20, "stage2"); return; }
            if (dir === "center") { openSalvageScreen(); return; }
            if (dir === "right") { openRestCampScreen(); return; }
        }
        const dyn2 = (activeRun.nodeDynamicEvent2 && activeRun.nodeDynamicEvent2[node.order]) || null;
        if (node.isShop) {
            if (dir === "left") { openShopScreen(node.order); return; }
            if (dir === "center") {
                if (node.order === 12) openCaravanHubScreen();
                else if (locDef && locDef.secondaryEvent) openLocationEvent(node.order, "secondary");
                else if (dyn2 && dyn2.eventId && !dyn2.done && dyn2.replacedSlot === "center") openDynamicEvent2(node, dyn2.eventId);
                else openRumorContractScreen(node);
                return;
            }
            if (dir === "right") {
                if (dyn2 && dyn2.eventId && !dyn2.done && dyn2.replacedSlot === "right") openDynamicEvent2(node, dyn2.eventId);
                else openRestCampScreen();
                return;
            }
        }
        if (dir === "left") {
            openLocationEvent(node.order, "main");
            return;
        }
        if (dir === "center") {
            if (dyn2 && dyn2.eventId && !dyn2.done && dyn2.replacedSlot === "center") openDynamicEvent2(node, dyn2.eventId);
            else if (isInhabitedNode(node)) openRumorContractScreen(node);
            else openSalvageScreen();
            return;
        }
        if (dir === "right") {
            if (dyn2 && dyn2.eventId && !dyn2.done && dyn2.replacedSlot === "right") openDynamicEvent2(node, dyn2.eventId);
            else openRestCampScreen();
        }
    }

    function openExtractScreen() {
        if (!activeRun || activeRun.isResolvingAction) return;
        activeRun.prevScreen = activeRun.screen === "EXTRACT" ? activeRun.prevScreen : activeRun.screen;
        activeRun.screen = "EXTRACT";
        setExpeditionBgm((activeRun.extractConfirmed || activeRun.clearedNonBaseOrderList.length > 0) ? "victory" : "explore");
        playUi("modal_open");
        renderOverlayAll();
    }

    function confirmExtractRun(opts = {}) {
        if (!activeRun || activeRun.extractConfirmed) return;
        const br = getBridge();
        const clearedCnt = activeRun.clearedNonBaseOrderList.length;
        const mult = Math.max(1.0, Number(activeRun.maxMult || 1.0));
        const meta = br && typeof br.getExpMeta === "function" ? br.getExpMeta() : { dailyRunsUsed: 0, dailyMax: 3 };
        const isCampWin = Boolean(opts && opts.campaignVictory);
        const canClaimDaily = (clearedCnt >= 3 || isCampWin) && meta.dailyRunsUsed < meta.dailyMax;
        const capsConverted = Math.max(0, Math.round(activeRun.runCaps || 0));
        const scrapYieldMult = [1.0, 1.15, 1.30, 1.50][getElmoUpgradeLv("scrap_yield")];
        const scrapFromCaps = Math.floor((capsConverted / 5) * scrapYieldMult);
        const techScrapGain = Math.round(clearedCnt * 12 * mult) + (activeRun.runTechScrap || 0) + scrapFromCaps;
        const aliveHackFlags = Object.entries(activeRun.hackedSalvageState || {}).filter(([, st]) => st === "alive").map(([fk]) => fk);
        const finalSalvageFlags = Array.from(new Set([...(activeRun.earnedSalvageFlags || []), ...aliveHackFlags]));
        const finalSeenAlts = Array.from(new Set(activeRun.seenAltPerksInRun || []));
        const rewards = canClaimDaily
            ? {
                pieces: Math.round(14 * mult + clearedCnt * 2),
                dummyCores: Math.round(8 * mult + clearedCnt),
                prodRes: Math.round(320 * mult),
                standardTickets: mult >= 2.2 ? 2 : (mult >= 1.5 ? 1 : 0),
            }
            : {};

        if (br && typeof br.recordExpeditionExtract === "function") {
            br.recordExpeditionExtract({
                clearedOrders: activeRun.clearedNonBaseOrderList.slice(),
                deepestTier: activeRun.deepestTier,
                rewardMult: mult,
                techScrapGain,
                salvagedFlags: finalSalvageFlags,
                seenAltPerks: finalSeenAlts,
                consumeDaily: canClaimDaily,
                rewards,
            });
        }
        // V6.0b: Khóa Bảo Trì 2h đội vừa xuất kích (nếu thắng Chiến Dịch hoặc rút quân >= 3 mốc) & tự động mở khóa ngay mọi đội hình khác!
        if ((isCampWin || clearedCnt >= 3) && br && typeof br.setSquadMaintenanceAfterRun === "function") {
            const sqUsed = Number(activeRun.launchedSquadIdx || 0);
            const maintRes = br.setSquadMaintenanceAfterRun(
                sqUsed,
                SQUAD_MAINT_DURATION_MS,
                isCampWin ? "Bảo trì sau Chiến Dịch" : "Bảo trì sau Viễn Chinh"
            );
            const unlockedTxt = (maintRes && maintRes.unlockedOthers && maintRes.unlockedOthers.length)
                ? ` · Tự mở khóa Đội ${maintRes.unlockedOthers.map((x) => x + 1).join(", ")}`
                : "";
            if (maintRes && maintRes.unlockedOthers && maintRes.unlockedOthers.length > 0 && window.__elmoAch && typeof window.__elmoAch.record === "function") {
                window.__elmoAch.record("exp_v60_squad_rotation", 1);
            }
            addRunLog(`🔧 Đội ${sqUsed + 1} vào xưởng bảo trì (2h)${unlockedTxt}.`);
        }
        activeRun.runCaps = 0;
        activeRun.extractConfirmed = true;
        activeRun.extractResult = { claimedDaily: canClaimDaily, rewards, techScrapGain, capsConverted, campaignVictory: isCampWin };
        activeRun.screen = "EXTRACT";
        setExpeditionBgm("victory");
        playUi("grid_optimal");
        addRunLog(isCampWin
            ? `🏆 CHIẾN THẮNG CHIẾN DỊCH! Quy đổi ${capsConverted} Run Caps ➔ Tổng +${techScrapGain} Tech Scrap lưu vào Save Code!`
            : `🚁 Rút quân an toàn về MBV Elmo! Quy đổi ${capsConverted} Run Caps ➔ +${techScrapGain} Tech Scrap lưu vào Save Code!`);
        renderOverlayAll();
    }

    // =========================================================================
    // 9. EVENT DELEGATION & PHÍM TẮT (A / W / D / S / M / C / SPACE)
    // =========================================================================
    function bindEvents() {
        document.addEventListener("input", (e) => {
            if (e.target && e.target.id === "perkPickerSearch") {
                renderPerkPickerModal();
            }
        });

        document.addEventListener("click", (e) => {
            // 0. Nút bật/tắt OST độc lập của Viễn Chinh (hoạt động cả Sảnh & Overlay) + nút Cut-In
            if (e.target.closest("[data-exp-ost-toggle]")) {
                toggleExpeditionOstEnabled();
                return;
            }
            if (e.target.closest("#expCutInToggleBtn") || e.target.closest("#expUltiAnimBtn")) {
                toggleUltiAnim();
                playUi("click");
                return;
            }

            // 1. #perkZoomModal (z: 270)
            const pzModal = document.getElementById("perkZoomModal");
            if (pzModal && pzModal.classList.contains("open")) {
                if (e.target === pzModal || e.target.closest("#perkZoomCloseBtn")) {
                    closePerkZoomModal();
                    return;
                }
            }

            // 2. #expMvpOverlay (z: 262) — chạm để sang REWARD ngay!
            const mvpOv = document.getElementById("expMvpOverlay");
            if (mvpOv && mvpOv.classList.contains("open") && mvpOv.contains(e.target)) {
                finishMvpOverlay(true);
                return;
            }

            // 3. #expCutInOverlay (z: 260) — chạm bỏ qua nhanh
            const ci = document.getElementById("expCutInOverlay");
            if (ci && ci.classList.contains("open") && ci.contains(e.target)) {
                forceCloseCutIn();
                return;
            }

            // 4. Nút [i] phóng to Perk Vault Girl (hoạt động trên cả Sảnh, #perkPickerModal, bảng 2×3, REWARD & CAMP)
            const zoomBtn = e.target.closest("[data-perk-zoom]");
            if (zoomBtn) {
                e.stopPropagation();
                openPerkZoomModal(zoomBtn.dataset.perkZoom);
                return;
            }

            // 4A. #expCodexModal (z: 256) — Sổ Ký Ức Viễn Chinh X/68 + 5 Thức Tỉnh
            const codexM = document.getElementById("expCodexModal");
            if (codexM && codexM.classList.contains("open")) {
                if (e.target === codexM || e.target.closest("#expCodexCloseBtn")) {
                    closeCodexModal();
                    return;
                }
                const fBtn = e.target.closest("[data-codex-filter]");
                if (fBtn) {
                    codexFilter = fBtn.dataset.codexFilter || "ALL";
                    playUi("filter");
                    renderCodexModal();
                    return;
                }
                return;
            }

            // 4B. #expLogisticsModal (z: 256) — Xưởng Hậu Cần Elmo 4 Kệ Tech Scrap
            const logModal = document.getElementById("expLogisticsModal");
            if (logModal && logModal.classList.contains("open")) {
                if (e.target === logModal || e.target.closest("#expLogisticsCloseBtn")) {
                    closeLogisticsModal();
                    return;
                }
                const logTabBtn = e.target.closest("[data-log-tab]");
                if (logTabBtn) {
                    logisticsActiveTab = logTabBtn.dataset.logTab || "companions";
                    playUi("tab");
                    renderLogisticsModal();
                    return;
                }
                if (e.target.closest("#btnExpLogTgmCheat")) {
                    const br = getBridge();
                    if (br && typeof br.tgmLogisticsTestBoost === "function") {
                        br.tgmLogisticsTestBoost();
                        playUi("grid_optimal");
                        notify("🛠️ TGM: Đã cộng +500 Tech Scrap, mở toàn bộ cờ xác/độc bản & đánh dấu 4 Perk Alt!");
                        renderLogisticsModal();
                        renderPrepShell();
                    }
                    return;
                }
                const logActBtn = e.target.closest("[data-log-act]");
                if (logActBtn && !logActBtn.disabled) {
                    const act = logActBtn.dataset.logAct;
                    const tid = logActBtn.dataset.logId || "";
                    const br = getBridge();
                    if (!br) return;
                    if (act === "unlock_comp") {
                        const cost = Number(logActBtn.dataset.logCost || 0);
                        const r = typeof br.unlockExpCompanion === "function" ? br.unlockExpCompanion(tid, cost) : { ok: false };
                        if (r && r.ok) {
                            selectedCompanionId = tid;
                            savePrepPrefs();
                            playUi("grid_optimal");
                            notify(`🤖 Đã mở khóa & biên chế Đồng Hành Ô #5 (-${cost} Tech Scrap)!`);
                            renderLogisticsModal();
                            renderPrepShell();
                        } else if (r && r.reason) notify(r.reason);
                    } else if (act === "upgrade_comp") {
                        const cost = Number(logActBtn.dataset.logCost || 0);
                        const r = typeof br.upgradeExpCompanion === "function" ? br.upgradeExpCompanion(tid, cost) : { ok: false };
                        if (r && r.ok) {
                            playUi("grid_optimal");
                            notify(`▲ Nâng cấp Đồng Hành lên Lv.${r.newLevel} (+${(r.newLevel - 1) * 25}% HP & ATK/Chi viện)!`);
                            renderLogisticsModal();
                            renderPrepShell();
                        } else if (r && r.reason) notify(r.reason);
                    } else if (act === "equip_comp") {
                        selectedCompanionId = tid;
                        savePrepPrefs();
                        playUi("click");
                        notify("✓ Đã gắn Đồng Hành vào Ô #5!");
                        renderLogisticsModal();
                        renderPrepShell();
                    } else if (act === "buy_supply") {
                        const item = LOGISTICS_SUPPLIES.find((x) => x.id === tid);
                        if (item && typeof br.buyLogisticsSupply === "function") {
                            const r = br.buyLogisticsSupply({
                                itemId: item.id,
                                costScrap: item.cost,
                                period: item.period,
                                maxQty: item.maxQty,
                                grant: item.grant,
                            });
                            if (r && r.ok) {
                                playUi("grid_optimal");
                                notify(`🎫 Đã đổi ${item.name} (-${item.cost} Tech Scrap)!`);
                                renderLogisticsModal();
                                renderPrepShell();
                            } else if (r && r.reason) notify(r.reason);
                        }
                    } else if (act === "upgrade_module") {
                        const cost = Number(logActBtn.dataset.logCost || 0);
                        const r = typeof br.upgradeElmoModule === "function" ? br.upgradeElmoModule(tid, cost) : { ok: false };
                        if (r && r.ok) {
                            playUi("grid_optimal");
                            notify(`🛠️ Đã nâng cấp Mô-đun tàu Elmo lên Lv.${r.newLevel} (-${cost} Tech Scrap)!`);
                            renderLogisticsModal();
                            renderPrepShell();
                        } else if (r && r.reason) notify(r.reason);
                    } else if (act === "open_special5") {
                        if (typeof br.openSpecial5Selector === "function") {
                            br.openSpecial5Selector();
                        }
                    } else if (act === "unlock_alt_perk") {
                        const r = typeof br.unlockAltPerkPermanent === "function"
                            ? br.unlockAltPerkPermanent(tid, LOGISTICS_ALT_UNLOCK_COST)
                            : { ok: false };
                        if (r && r.ok) {
                            playUi("grid_optimal");
                            notify(`✨ Đã giải mã vĩnh viễn Perk Alt Crossover (-${LOGISTICS_ALT_UNLOCK_COST} Tech Scrap) — có thể gắn ngay tại Sảnh!`);
                            renderLogisticsModal();
                            renderPrepShell();
                        } else if (r && r.reason) notify(r.reason);
                    } else if (act === "unlock_v2_chal") {
                        const r = typeof br.unlockChallengeV2Permanent === "function"
                            ? br.unlockChallengeV2Permanent(tid, LOGISTICS_V2_UNLOCK_COST)
                            : { ok: false };
                        if (r && r.ok) {
                            playUi("grid_optimal");
                            notify(`✨ Đã nâng cấp vĩnh viễn Challenge Perk bản V2 (-${LOGISTICS_V2_UNLOCK_COST} Tech Scrap) — gắn thẳng bản V2 từ Sảnh!`);
                            renderLogisticsModal();
                            renderPrepShell();
                        } else if (r && r.reason) notify(r.reason);
                    }
                    return;
                }
                return;
            }

            // 5. #perkPickerModal (z: 255)
            const ppModal = document.getElementById("perkPickerModal");
            if (ppModal && ppModal.classList.contains("open")) {
                if (e.target === ppModal || e.target.closest("#perkPickerCloseBtn")) {
                    ppModal.classList.remove("open");
                    perkPickerBrowseOnly = false;
                    playUi("modal_close");
                    return;
                }
                const colTab = e.target.closest("[data-perk-col-filter]");
                if (colTab) {
                    perkPickerColFilter = colTab.dataset.perkColFilter || "ALL";
                    playUi("filter");
                    renderPerkPickerModal();
                    return;
                }
                const pickCard = e.target.closest("[data-pick-perk-slug]");
                if (pickCard) {
                    const slug = pickCard.dataset.pickPerkSlug;
                    if (perkPickerBrowseOnly) {
                        openPerkZoomModal(slug);
                        return;
                    }
                    if (pickCard.dataset.pickPerkUnlocked !== "1") {
                        const hint = pickCard.dataset.unlockHint || "Hãy chiêu mộ T-Doll sở hữu Perk này trong Gacha để mở khóa!";
                        notify(`🔒 ${hint}`);
                        return;
                    }
                    const idx = selectedPerkSlugs.indexOf(slug);
                    if (idx >= 0) selectedPerkSlugs.splice(idx, 1);
                    else if (selectedPerkSlugs.length < 3) selectedPerkSlugs.push(slug);
                    else { selectedPerkSlugs.shift(); selectedPerkSlugs.push(slug); }
                    savePrepPrefs();
                    playUi("click");
                    renderPerkPickerModal();
                    renderPrepShell();
                    return;
                }
                return;
            }

            // 6. #companionPickerModal (z: 255)
            const cpModal = document.getElementById("companionPickerModal");
            if (cpModal && cpModal.classList.contains("open")) {
                if (e.target === cpModal || e.target.closest("#compPickerCloseBtn")) {
                    cpModal.classList.remove("open");
                    playUi("modal_close");
                    return;
                }
                const jumpLog = e.target.closest("[data-open-logistics]");
                if (jumpLog) {
                    cpModal.classList.remove("open");
                    openLogisticsModal(jumpLog.dataset.openLogistics || "companions");
                    return;
                }
                const catTab = e.target.closest("[data-comp-cat-filter]");
                if (catTab) {
                    compPickerCatFilter = catTab.dataset.compCatFilter || "ALL";
                    playUi("filter");
                    renderCompanionPickerModal();
                    return;
                }
                const pickComp = e.target.closest("[data-pick-comp-id]");
                if (pickComp && !pickComp.disabled) {
                    selectedCompanionId = String(pickComp.dataset.pickCompId || "");
                    savePrepPrefs();
                    playUi("grid_optimal");
                    cpModal.classList.remove("open");
                    renderPrepShell();
                    return;
                }
                return;
            }

            // 7. Sảnh Blue Archive: Mở Xưởng Hậu Cần, Sổ Ký Ức X/68, Picker Modal & Mở Bản Đồ Viễn Chinh
            if (e.target.closest("#btnOpenExpCodex") || e.target.closest("[data-open-codex]")) {
                openCodexModal();
                return;
            }
            if (e.target.closest("#btnOpenExpLogistics") || e.target.closest("[data-open-logistics]")) {
                const btnL = e.target.closest("[data-open-logistics]");
                openLogisticsModal(btnL ? btnL.dataset.openLogistics : "companions");
                return;
            }
            if (e.target.closest("[data-open-perk-picker]")) {
                openPerkPickerModal();
                return;
            }
            if (e.target.closest("[data-open-comp-picker]")) {
                openCompanionPickerModal();
                return;
            }
            if (e.target.closest("#btnLaunchExpedition")) {
                launchExpedition();
                return;
            }
            const swReadySq = e.target.closest("[data-switch-ready-squad]");
            if (swReadySq) {
                const br = getBridge();
                const targetIdx = Number(swReadySq.dataset.switchReadySquad || 0);
                if (br && typeof br.switchActiveSquad === "function") {
                    br.switchActiveSquad(targetIdx);
                    playUi("tab");
                    notify(`🔄 Đã chuyển sang Đội ${targetIdx + 1}!`);
                }
                return;
            }
            const hotRepairBtn = e.target.closest("[data-hot-repair-squad]");
            if (hotRepairBtn && !hotRepairBtn.disabled) {
                const br = getBridge();
                const targetIdx = Number(hotRepairBtn.dataset.hotRepairSquad || 0);
                if (br && typeof br.hotRepairSquad === "function") {
                    const res = br.hotRepairSquad(targetIdx, SQUAD_HOT_REPAIR_COST);
                    if (res && res.ok) {
                        playUi("grid_optimal");
                        notify(`⚙️ Sửa Nóng hoàn tất — Đội ${targetIdx + 1} sẵn sàng xuất kích!`);
                        renderPrepShell();
                    } else if (res && res.reason) {
                        notify(res.reason);
                    }
                }
                return;
            }

            // 8. Trong #expeditionOverlay
            const ov = document.getElementById("expeditionOverlay");
            if (!ov || !ov.classList.contains("open") || !activeRun) return;

            if (e.target.closest("[data-exp-close-done]")) {
                closeExpeditionOverlay();
                return;
            }
            if (e.target.closest("[data-exp-pause-lobby]")) {
                pauseExpeditionToLobby();
                return;
            }
            if (e.target.closest("[data-exp-resume-from-extract]")) {
                activeRun.screen = (activeRun.prevScreen && activeRun.prevScreen !== "EXTRACT") ? activeRun.prevScreen : "MAP";
                setExpeditionBgm(activeRun.screen === "BATTLE" ? "battle" : "explore");
                playUi("tab");
                renderOverlayAll();
                return;
            }

            const ultiBtn = e.target.closest("[data-cast-ulti]");
            if (ultiBtn && !ultiBtn.disabled) {
                castImmediateUltimate(Number(ultiBtn.dataset.castUlti));
                return;
            }
            const mobileUltiCard = e.target.closest("[data-mobile-ulti-card]");
            if (mobileUltiCard && !e.target.closest("[data-perk-zoom]") && window.matchMedia && window.matchMedia("(max-width: 768px)").matches) {
                castImmediateUltimate(Number(mobileUltiCard.dataset.mobileUltiCard));
                return;
            }

            const smChip = e.target.closest("[data-exp-summon-idx]");
            if (smChip) {
                activeRun.selectedSummonIdx = Number(smChip.dataset.expSummonIdx) || 0;
                playUi("click");
                renderPartyGrid2x3();
                return;
            }

            if (e.target.closest("#expFireTurnBtn")) {
                executeCombatTurn();
                return;
            }
            if (e.target.closest("#expAutoBtn") && activeRun.battle) {
                activeRun.battle.autoMode = !activeRun.battle.autoMode;
                playUi("click");
                syncBottomControls();
                if (activeRun.battle.autoMode) runAutoLoop(activeRun.token);
                return;
            }
            if (e.target.closest("#expSpeedBtn") && activeRun.battle) {
                activeRun.battle.speed = activeRun.battle.speed === 2 ? 1 : 2;
                playUi("click");
                syncBottomControls();
                return;
            }
            if ((e.target.closest("#expBagToggleBtn") || e.target.closest("#expBagCloseBtn")) && activeRun.battle) {
                activeRun.battle.bagOpen = !activeRun.battle.bagOpen;
                playUi("click");
                renderViewport();
                syncBottomControls();
                return;
            }
            const useItemBtn = e.target.closest("[data-use-item]");
            if (useItemBtn && !useItemBtn.disabled) {
                useFieldItem(useItemBtn.dataset.useItem, Number(useItemBtn.dataset.itemAlly));
                return;
            }

            const vatsBtn = e.target.closest("[data-vats-part]");
            if (vatsBtn && activeRun.battle && activeRun.battle.phase === "PLAYER_TURN") {
                e.stopPropagation();
                activeRun.battle.vatsPart = vatsBtn.dataset.vatsPart === "head" ? "head" : "body";
                playUi("click");
                renderViewport();
                return;
            }
            const enemyCard = e.target.closest(".exp-enemy-card[data-enemy-idx]");
            if (enemyCard && activeRun.battle && activeRun.battle.phase === "PLAYER_TURN") {
                const idx = Number(enemyCard.dataset.enemyIdx);
                if (activeRun.battle.enemies[idx] && activeRun.battle.enemies[idx].hp > 0) {
                    activeRun.battle.targetIdx = idx;
                    playUi("click");
                    renderViewport();
                }
                return;
            }

            const encBtn = e.target.closest("[data-enc-choice]");
            if (encBtn && !encBtn.disabled) {
                resolveEncounterChoice(encBtn.dataset.encChoice);
                return;
            }

            const shopBtn = e.target.closest("[data-shop-action]");
            if (shopBtn && !shopBtn.disabled) {
                handleShopAction(shopBtn.dataset.shopAction, shopBtn.dataset.shopParam || "");
                return;
            }

            const salvBtn = e.target.closest("[data-salvage-act]");
            if (salvBtn && !salvBtn.disabled) {
                resolveSalvageAction(salvBtn.dataset.salvageAct);
                return;
            }

            const restBtn = e.target.closest("[data-rest-act]");
            if (restBtn && !restBtn.disabled) {
                resolveRestCampAction(restBtn.dataset.restAct);
                return;
            }

            const mwBtn = e.target.closest("[data-mw-act]");
            if (mwBtn && activeRun.multiWave) {
                const mw = activeRun.multiWave;
                const node = getNodeByOrder(activeRun.currentOrder);
                if (mwBtn.dataset.mwAct === "cashout") {
                    const rw = (mw.waveRewards && mw.waveRewards[mw.curWaveIdx]) || { caps: 50 };
                    const res = applyEffectBundle(rw);
                    if (mw.encId === "E23") {
                applyFlagMutation({ set: { arc_auto: 3, arc_automatron_done: 1 } });
            }
            activeRun.multiWave = null;
                    markCurrentNodeCleared();
                    playUi("grid_optimal");
                    addRunLog(`💰 Chốt lời sau Hiệp ${mw.curWaveIdx + 1}/${mw.waves} ${mw.label}!`);
                    if (res.openRewardRank > 0) openRewardScreen("ENCOUNTER", res.openRewardRank);
                    else { activeRun.screen = "MAP"; setExpeditionBgm("explore"); renderOverlayAll(); }
                } else {
                    mw.curWaveIdx += 1;
                    mw.awaitingDecision = false;
                    addRunLog(`🔥 Xông sang Hiệp ${mw.curWaveIdx + 1}/${mw.waves} ${mw.label}!`);
                    startBattleForNode(node, {
                        enemyPool: mw.enemyPools[mw.curWaveIdx] || mw.enemyPools[0],
                        tierScale: mw.tierScale + mw.curWaveIdx * 0.28,
                        label: `${mw.label} · Hiệp ${mw.curWaveIdx + 1}/${mw.waves}`,
                        isMultiWave: true,
                    });
                }
                return;
            }

            if (e.target.closest("#expRewardRerollBtn") && activeRun.screen === "REWARD") {
                const cost = getRewardRerollCost();
                if ((activeRun.runCaps || 0) < cost) { notify(`Cần ${cost} Run Caps để đổi 3 Perk!`); return; }
                adjustRunCaps(-cost);
                activeRun.rewardRerollCount = (activeRun.rewardRerollCount || 0) + 1;
                activeRun.rewardChoices = drawThreeRewardPerks(activeRun.rewardForcedMinRank || 1);
                playUi("filter");
                addRunLog(`🎲 Đổi 3 lá Perk Vault Girl mới (-${cost} Caps).`);
                renderOverlayAll();
                return;
            }

            if (e.target.closest("#expRewardSkipBtn") && activeRun.screen === "REWARD") {
                clearBattleAnimTimers({ resetDom: false });
                adjustRunCaps(35);
                activeRun.party.forEach((u) => {
                    if (u && !u.offline && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.10));
                });
                playUi("click");
                addRunLog("💰 Bỏ qua chọn Perk: nhận +35 Run Caps & hồi +10% HP toàn đội!");
                activeRun.screen = "MAP";
                activeRun.selectedOrder = activeRun.currentOrder;
                setExpeditionBgm("explore");
                renderOverlayAll();
                return;
            }

            const rwStashPick = e.target.closest("[data-stash-reward-perk]");
            if (rwStashPick && activeRun.screen === "REWARD") {
                const slug = rwStashPick.dataset.stashRewardPerk;
                clearBattleAnimTimers({ resetDom: false });
                const minR = Number(activeRun.rewardForcedMinRank || 1);
                const stRes = stashNewPerkInRun(slug, minR);
                const data = getExpData();
                const pk = data && data.perks && data.perks[slug];
                playUi("grid_optimal");
                addRunLog(`🃏 Đã cất ${pk ? pk.name : slug} (Rank ${stRes.rank}) vào Kho Thẻ Dự Bị trong ⛺ CAMP!`);
                activeRun.screen = "MAP";
                activeRun.selectedOrder = activeRun.currentOrder;
                setExpeditionBgm("explore");
                renderOverlayAll();
                return;
            }

            const rwPick = e.target.closest("[data-pick-reward-perk]");
            if (rwPick && activeRun.screen === "REWARD") {
                const slug = rwPick.dataset.pickRewardPerk;
                const acq = canAcquirePerkInRun(slug);
                if (!acq.ok) {
                    notify(acq.isFull ? `🔒 Đầy khe Perk (${getPerkSlotUsage().used}/${getPerkSlotUsage().max})! Chọn ▲ Nâng Rank, đổi thẻ hoặc bấm Bỏ qua.` : acq.reason);
                    return;
                }
                clearBattleAnimTimers({ resetDom: false });
                const minR = Number(activeRun.rewardForcedMinRank || 1);
                const res = grantOrUpgradePerk(slug, minR);
                const data = getExpData();
                const pk = data && data.perks && data.perks[slug];
                playUi("grid_optimal");
                addRunLog(`${res.isUpgrade ? `▲ Nâng bậc Perk` : `★ Nhận Perk`}: ${pk ? pk.name : slug} (Rank ${res.newRank} · Khe ${getPerkSlotUsage().used}/${getPerkSlotUsage().max})!`);
                activeRun.screen = "MAP";
                activeRun.selectedOrder = activeRun.currentOrder;
                setExpeditionBgm("explore");
                renderOverlayAll();
                return;
            }

            if (e.target.closest("[data-toggle-map-legend]")) {
                expMapLegendVisible = !expMapLegendVisible;
                try { localStorage.setItem(MAP_LEGEND_STORAGE_KEY, expMapLegendVisible ? "1" : "0"); } catch (_) {}
                playUi("click");
                renderViewport();
                return;
            }

            if (e.target.closest("[data-boss-prep]")) {
                activeRun.bossPrepApplied = true;
                playUi("grid_optimal");
                addRunLog("🔧 Đảo mạch dàn Robot trưng bày tầng hầm Wattz: bào sẵn 20% HP & Phá Giáp Boss Ahab!");
                notify("🔧 Tiền trạm thành công: Boss Ahab -20% HP & Phá sạch Giáp!");
                renderOverlayAll();
                return;
            }

            if (e.target.closest("[data-start-campaign-boss]")) {
                const node = getNodeByOrder(activeRun.currentOrder);
                if (node) {
                    const usePrep = Boolean(activeRun.bossPrepApplied && Number(node.order) === 18);
                    activeRun.bossPrepApplied = false;
                    startBattleForNode(node, {
                        isCampaignBossDuel: true,
                        enemyHpMult: usePrep ? 0.80 : undefined,
                        enemyArmorMult: usePrep ? 0.0 : undefined,
                        capsMult: 2.0,
                        label: node.bossName || `Quyết Đấu Trùm ${node.shortName}`,
                    });
                }
                return;
            }

            const openLocBtn = e.target.closest("[data-open-loc-event]");
            if (openLocBtn && !openLocBtn.disabled) {
                openLocationEvent(Number(openLocBtn.dataset.openLocEvent), openLocBtn.dataset.locSub || "main");
                return;
            }

            const openDyn2Btn = e.target.closest("[data-open-dyn2]");
            if (openDyn2Btn && !openDyn2Btn.disabled) {
                openDynamicEvent2(getNodeByOrder(activeRun.currentOrder), openDyn2Btn.dataset.openDyn2);
                return;
            }

            const hubDistBtn = e.target.closest("[data-hub-district]");
            if (hubDistBtn && !hubDistBtn.disabled) {
                const costPin = Number(hubDistBtn.dataset.hubCost || 0);
                if (costPin > 0 && !activeRun.radstorm) {
                    if ((activeRun.fusionCore || 0) < costPin) {
                        notify(`Cần ${costPin}% Pin Fusion Core để quét tiếp phân khu khác!`);
                        return;
                    }
                    adjustFusionCore(-costPin);
                    addRunLog(`⚡ Đốt -${costPin}% Pin Fusion Core để quét tiếp phân khu tại #${padOrder2(activeRun.currentOrder)}!`);
                }
                openLocationEvent(activeRun.currentOrder, hubDistBtn.dataset.hubDistrict);
                return;
            }

            const hubContBtn = e.target.closest("[data-hub-continue-scan]");
            if (hubContBtn) {
                const hOrd = Number(hubContBtn.dataset.hubContinueScan || activeRun.currentOrder);
                activeRun.currentOrder = hOrd;
                activeRun.encounter = null;
                activeRun.screen = "EXPLORE";
                playUi("click");
                renderOverlayAll();
                return;
            }

            const spBookBtn = e.target.closest("[data-special-book-col]");
            if (spBookBtn) {
                applySpecialBookBonus(spBookBtn.dataset.specialBookCol);
                return;
            }

            const crossQBtn = e.target.closest("[data-cross-quest]");
            if (crossQBtn) {
                const res = executeCrossQuestAction(crossQBtn.dataset.crossQuest, activeRun.currentOrder);
                if (res && res.ok) {
                    playUi("grid_optimal");
                    notify(res.msg);
                    renderOverlayAll();
                }
                return;
            }

            const openShopBtn = e.target.closest("[data-open-shop]");
            if (openShopBtn && !openShopBtn.disabled) {
                openShopScreen(Number(openShopBtn.dataset.openShop || activeRun.currentOrder));
                return;
            }

            if (e.target.closest("[data-open-explore]")) {
                activeRun.screen = "EXPLORE";
                playUi("tab");
                renderOverlayAll();
                return;
            }

            if (e.target.closest("[data-open-caravan-hub]")) {
                openCaravanHubScreen();
                return;
            }

            const caravanQShop = e.target.closest("[data-caravan-quickshop]");
            if (caravanQShop) {
                handleCaravanQuickShop(caravanQShop.dataset.caravanQuickshop);
                return;
            }

            const caravanEscortBtn = e.target.closest("[data-caravan-escort]");
            if (caravanEscortBtn && !caravanEscortBtn.disabled) {
                startCaravanEscort(
                    caravanEscortBtn.dataset.caravanEscort,
                    activeRun.currentOrder,
                    Number(caravanEscortBtn.dataset.caravanDest || 12),
                    false
                );
                return;
            }

            if (e.target.closest("[data-caravan-return]") && activeRun.caravanArrived) {
                const ca = activeRun.caravanArrived;
                activeRun.caravanArrived = null;
                startCaravanEscort(ca.carrier, ca.toOrder, ca.fromOrder, true);
                return;
            }

            if (e.target.closest("[data-caravan-part]") && activeRun.caravanArrived) {
                const ca = activeRun.caravanArrived;
                activeRun.caravanArrived = null;
                activeRun.screen = "EXPLORE";
                playUi("tab");
                addRunLog(`👋 Chia tay ${ca.carrierName} tại #${padOrder2(ca.toOrder)} ${ca.destName}.`);
                renderOverlayAll();
                return;
            }

            if (e.target.closest("[data-start-decoy-battle]")) {
                const node = getNodeByOrder(activeRun.currentOrder);
                if (node) {
                    startBattleForNode(node, {
                        isDecoyBossBattle: true,
                        elite: true,
                        capsMult: 1.7,
                        label: `Chốt Nghi Binh · ${node.shortName}`,
                    });
                }
                return;
            }

            const roadActBtn = e.target.closest("[data-road-action]");
            if (roadActBtn) {
                resolveRoadPopupAction(roadActBtn.dataset.roadAction);
                return;
            }

            const resumeRoadBtn = e.target.closest("[data-resume-road-travel]");
            if (resumeRoadBtn) {
                if (activeRun.pendingTravel) {
                    resumePendingTravel();
                } else {
                    const destOrd = Number(resumeRoadBtn.dataset.resumeRoadTravel || 0);
                    activeRun.encounter = null;
                    activeRun.pendingTravelResume = null;
                    activeRun.screen = "MAP";
                    setExpeditionBgm("explore");
                    renderOverlayAll();
                    if (destOrd > 0 && destOrd !== Number(activeRun.currentOrder)) {
                        marchToOrder(destOrd);
                    }
                }
                return;
            }

            if (e.target.closest("[data-cancel-pending-travel]")) {
                cancelPendingTravel();
                return;
            }

            // V6.1b: Thao tác CAMP 7 cột kiểu Fallout 76 (Kho Thẻ Dự Bị · Tháo/Lắp/Rã · Tra cứu 97 Perk · Dùng Túi Đồ trực tiếp)
            if (e.target.closest("[data-open-camp-catalog]")) {
                openPerkPickerModal({ browseOnly: true });
                return;
            }
            const campTabBtn = e.target.closest("[data-camp-tab]");
            if (campTabBtn) {
                activeRun.campTab = campTabBtn.dataset.campTab === "bag" ? "bag" : "stash";
                playUi("tab");
                renderViewport();
                return;
            }
            const campSynColBtn = e.target.closest("[data-camp-syn-col]");
            if (campSynColBtn) {
                const col = String(campSynColBtn.dataset.campSynCol || "").toUpperCase();
                activeRun.campOpenSynCol = activeRun.campOpenSynCol === col ? "" : col;
                playUi("click");
                renderViewport();
                return;
            }
            const campUnequipBtn = e.target.closest("[data-camp-unequip]");
            if (campUnequipBtn && !campUnequipBtn.disabled) {
                e.stopPropagation();
                unequipPerkToStash(campUnequipBtn.dataset.campUnequip);
                return;
            }
            const campEquipStashBtn = e.target.closest("[data-camp-equip-stash]");
            if (campEquipStashBtn && !campEquipStashBtn.disabled) {
                e.stopPropagation();
                equipPerkFromStash(campEquipStashBtn.dataset.campEquipStash);
                return;
            }
            const campSalvageBtn = e.target.closest("[data-camp-salvage]");
            if (campSalvageBtn && !campSalvageBtn.disabled) {
                e.stopPropagation();
                salvagePerkForCaps(campSalvageBtn.dataset.campSalvage, campSalvageBtn.dataset.salvageSrc || "active");
                return;
            }
            const campUseItemBtn = e.target.closest("[data-camp-use-item]");
            if (campUseItemBtn && !campUseItemBtn.disabled) {
                useFieldItemInCamp(campUseItemBtn.dataset.campUseItem, Number(campUseItemBtn.dataset.campAlly ?? -1));
                return;
            }
            const campSelectPerkCard = e.target.closest("[data-camp-select-perk]");
            if (campSelectPerkCard && !e.target.closest("[data-perk-zoom]")) {
                const slug = String(campSelectPerkCard.dataset.campSelectPerk || "");
                activeRun.campSelectedPerk = activeRun.campSelectedPerk === slug ? "" : slug;
                playUi("click");
                renderViewport();
                return;
            }

            if (e.target.closest("[data-stop-travel]")) {
                stopTravelNow();
                return;
            }

            const swCamp = e.target.closest("[data-switch-campaign]");
            if (swCamp && activeRun.screen === "MAP" && activeRun.clearedNonBaseOrderList.length === 0) {
                activeRun.campaign = buildCampaignState(swCamp.dataset.switchCampaign, activeRun.startOrder);
                initRunDiscoveryAndSuspects();
                playUi("filter");
                if (activeRun.campaign) addRunLog(`🎯 Đổi Mục Tiêu Chiến Dịch: ${activeRun.campaign.name}`);
                renderOverlayAll();
                return;
            }

            if (e.target.closest("#expExtractBtn") || e.target.closest("[data-exp-go-extract]")) {
                openExtractScreen();
                return;
            }
            if (e.target.closest("#expMapBtn") || e.target.closest("[data-exp-go-map]")) {
                if (activeRun.isResolvingAction || activeRun.screen === "BATTLE" || activeRun.screen === "REWARD") return;
                if (activeRun.screen === "EXTRACT" && activeRun.extractConfirmed) { closeExpeditionOverlay(); return; }
                clearBattleAnimTimers({ resetDom: false });
                activeRun.roadPopup = null;
                activeRun.screen = "MAP";
                activeRun.selectedOrder = activeRun.currentOrder;
                activeRun.cameraPose = "";
                activeRun.encounter = null;
                setExpeditionBgm("explore");
                playUi("tab");
                renderOverlayAll();
                return;
            }
            if (e.target.closest("#expCampBtn")) {
                if (activeRun.isResolvingAction || activeRun.screen === "DEFEAT") return;
                if (activeRun.screen === "BATTLE" && activeRun.battle) {
                    activeRun.battle.bagOpen = !activeRun.battle.bagOpen;
                    playUi("click");
                    renderViewport();
                    syncBottomControls();
                    return;
                }
                if (activeRun.screen === "EXTRACT" && activeRun.extractConfirmed) return;
                if (activeRun.screen === "CAMP") activeRun.screen = activeRun.prevScreen || "MAP";
                else { activeRun.prevScreen = activeRun.screen; activeRun.screen = "CAMP"; }
                playUi("tab");
                renderOverlayAll();
                return;
            }
            if (e.target.closest("[data-exp-camp-back]")) {
                activeRun.screen = activeRun.prevScreen || "MAP";
                playUi("tab");
                renderOverlayAll();
                return;
            }

            const fogPin = e.target.closest("[data-fog-order]");
            if (fogPin) {
                playUi("filter");
                notify("📡 Tọa độ ngoài tầm quét Radar — cần áp sát mốc lân cận.");
                return;
            }

            const pin = e.target.closest("[data-map-order]");
            if (pin) {
                if (activeRun.isMarching || (activeRun.travel && activeRun.travel.active) || activeRun.roadPopup || activeRun.isResolvingAction) return;
                activeRun.selectedOrder = Number(pin.dataset.mapOrder);
                playUi("click");
                renderViewport();
                syncPartyChibiAnimStates();
                return;
            }
            // V5.4d / V6.0b: Bấm ra vùng trống trên nền Bản Đồ (không trúng mốc/nút/popup) -> bỏ chọn & trả đội về "idle"!
            if (activeRun.screen === "MAP" && !activeRun.isMarching && !(activeRun.travel && activeRun.travel.active) && !activeRun.roadPopup && !activeRun.isResolvingAction
                && e.target.closest(".exp-map-canvas-wrap")
                && !e.target.closest("[data-map-order]")
                && !e.target.closest("[data-fog-order]")
                && !e.target.closest(".exp-road-popup")
                && !e.target.closest(".exp-map-legend-wrap")) {
                if (activeRun.selectedOrder !== activeRun.currentOrder) {
                    activeRun.selectedOrder = activeRun.currentOrder;
                    renderViewport();
                    syncPartyChibiAnimStates();
                } else {
                    syncPartyChibiAnimStates();
                }
                return;
            }
            const marchBtn = e.target.closest("[data-march-order]");
            if (marchBtn && !marchBtn.disabled) {
                marchToOrder(Number(marchBtn.dataset.marchOrder));
                return;
            }

            const dirBtn = e.target.closest("[data-exp-dir]");
            if (dirBtn && !dirBtn.disabled) {
                const dir = dirBtn.dataset.expDir;
                if (dir === "back") {
                    if (activeRun.screen !== "MAP") {
                        clearBattleAnimTimers({ resetDom: false });
                        activeRun.screen = "MAP";
                        activeRun.selectedOrder = activeRun.currentOrder;
                        activeRun.cameraPose = "";
                        activeRun.encounter = null;
                        playUi("tab");
                        renderOverlayAll();
                    }
                    return;
                }
                chooseExploreDirection(dir);
                return;
            }

            if (e.target.closest("[data-exp-confirm-extract]")) {
                confirmExtractRun();
            }
        });

        document.addEventListener("keydown", (e) => {
            const pzModal = document.getElementById("perkZoomModal");
            if (pzModal && pzModal.classList.contains("open")) return;
            const mvpOv = document.getElementById("expMvpOverlay");
            if (mvpOv && mvpOv.classList.contains("open")) {
                if (e.code === "Space") { e.preventDefault(); finishMvpOverlay(true); }
                return;
            }
            const ci = document.getElementById("expCutInOverlay");
            if (ci && ci.classList.contains("open")) return;

            const ov = document.getElementById("expeditionOverlay");
            if (!ov || !ov.classList.contains("open") || !activeRun) return;
            if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

            const k = String(e.key || "").toLowerCase();
            if (activeRun.screen === "BATTLE" && activeRun.battle) {
                if (e.code === "Space" && activeRun.battle.phase === "PLAYER_TURN" && !activeRun.isResolvingAction) {
                    e.preventDefault();
                    executeCombatTurn();
                }
                return;
            }
            if (activeRun.screen === "EXPLORE") {
                if (k === "a" || k === "arrowleft") { e.preventDefault(); chooseExploreDirection("left"); return; }
                if (k === "w" || k === "arrowup") { e.preventDefault(); chooseExploreDirection("center"); return; }
                if (k === "d" || k === "arrowright") { e.preventDefault(); chooseExploreDirection("right"); return; }
            }
            if (k === "s" && activeRun.screen !== "MAP" && activeRun.screen !== "REWARD" && activeRun.screen !== "DEFEAT" && !(activeRun.screen === "EXTRACT" && activeRun.extractConfirmed)) {
                clearBattleAnimTimers({ resetDom: false });
                activeRun.screen = "MAP";
                activeRun.selectedOrder = activeRun.currentOrder;
                activeRun.cameraPose = "";
                activeRun.encounter = null;
                renderOverlayAll();
            } else if (k === "m" && activeRun.screen !== "REWARD" && activeRun.screen !== "DEFEAT" && !(activeRun.screen === "EXTRACT" && activeRun.extractConfirmed)) {
                clearBattleAnimTimers({ resetDom: false });
                activeRun.screen = "MAP";
                activeRun.selectedOrder = activeRun.currentOrder;
                activeRun.cameraPose = "";
                activeRun.encounter = null;
                renderOverlayAll();
            } else if (k === "c" && activeRun.screen !== "DEFEAT" && !(activeRun.screen === "EXTRACT" && activeRun.extractConfirmed)) {
                activeRun.prevScreen = activeRun.screen === "CAMP" ? activeRun.prevScreen : activeRun.screen;
                activeRun.screen = activeRun.screen === "CAMP" ? (activeRun.prevScreen || "MAP") : "CAMP";
                renderOverlayAll();
            }
        });
    }

    function init() {
        bindEvents();
        document.addEventListener("pointerdown", () => unlockExpeditionAudio(), { passive: true });
        document.addEventListener("keydown", () => unlockExpeditionAudio(), { passive: true });
        document.addEventListener("elmo:tab-change", () => {
            if (window.__elmoExpeditionAudio) window.__elmoExpeditionAudio.syncVisibility();
        });
        document.addEventListener("elmo:chibi-anim-change", (ev) => {
            if (!activeRun) return;
            const prefOn = Boolean(ev && ev.detail && ev.detail.pref);
            if (prefOn) preloadSquadAnimAssets(activeRun.party);
            else releaseSquadPreloadCache();
            syncPartyChibiAnimStates();
        });
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                if (expBgmActive && !expBgmAudio.paused) {
                    try { expBgmAudio.pause(); } catch (_) {}
                }
            } else if (expBgmActive && expBgmEnabled && isExpeditionZoneVisible()) {
                syncExpeditionAudioPlayback(false);
            }
            if (activeRun) syncPartyChibiAnimStates();
        });
        window.__elmoOpenPerkZoom = openPerkZoomModal;
        window.__elmoClosePerkZoom = closePerkZoomModal;
        syncExpOstUi();
        syncCutInToggleUi();
        window.__elmoPatrol = {
            onSquadUpdated() { renderPrepShell(); },
            onMetaUpdated() {
                renderPrepShell();
                const logM = document.getElementById("expLogisticsModal");
                if (logM && logM.classList.contains("open")) renderLogisticsModal();
                const cpM = document.getElementById("companionPickerModal");
                if (cpM && cpM.classList.contains("open")) renderCompanionPickerModal();
                const ppM = document.getElementById("perkPickerModal");
                if (ppM && ppM.classList.contains("open")) renderPerkPickerModal();
            },
            openLogisticsModal(tab) { openLogisticsModal(tab); },
            closeLogisticsModal() { return closeLogisticsModal(); },
            openCodexModal() { openCodexModal(); },
            closeCodexModal() { return closeCodexModal(); },
            refreshLogistics() {
                const logM = document.getElementById("expLogisticsModal");
                if (logM && logM.classList.contains("open")) renderLogisticsModal();
                const cdM = document.getElementById("expCodexModal");
                if (cdM && cdM.classList.contains("open")) renderCodexModal();
                renderPrepShell();
            },
            closeOverlay() { closeExpeditionOverlay(); },
            handleEscapeKey() { handleEscapeKey(); },
            openExtractScreen() { openExtractScreen(); },
            pauseToLobby() { return pauseExpeditionToLobby(); },
            resumePausedRun() { return resumePausedExpedition(); },
            resumePendingTravel() { return resumePendingTravel(); },
            cancelPendingTravel() { return cancelPendingTravel(); },
            unequipPerkToStash(slug) { return unequipPerkToStash(slug); },
            equipPerkFromStash(slug) { return equipPerkFromStash(slug); },
            salvagePerkForCaps(slug, src) { return salvagePerkForCaps(slug, src); },
            useFieldItemInCamp(itemId, allyIdx) { return useFieldItemInCamp(itemId, allyIdx); },
            pickContextActionArt(kind, nodeId, seed) { return pickContextActionArt(kind, nodeId, seed); },
            clearBattleAnimTimers() { clearBattleAnimTimers(); },
            getPreloadCount() { return preloadedSquadImages.length; },
            skipCutIn() { forceCloseCutIn(); },
            skipMvp() { finishMvpOverlay(true); },
            closePickers() { return closePickerModals(); },
            getUltCost(partyIdx) {
                if (!activeRun || !activeRun.party || !activeRun.party[partyIdx]) return 100;
                return getUltCost(activeRun.party[partyIdx]);
            },
            getActiveRunState() {
                return activeRun ? {
                    screen: activeRun.screen,
                    prevScreen: activeRun.prevScreen,
                    startOrder: activeRun.startOrder || 1,
                    launchedSquadIdx: Number(activeRun.launchedSquadIdx || 0),
                    currentOrder: activeRun.currentOrder,
                    selectedOrder: activeRun.selectedOrder,
                    isMarching: Boolean(activeRun.isMarching || (activeRun.travel && activeRun.travel.active)),
                    discoveredNodes: Object.keys(activeRun.discoveredNodes || {}).map((k) => Number(k)).sort((a, b) => a - b),
                    bossSuspects: (activeRun.bossSuspects || []).slice(),
                    bossNodeId: Number(activeRun.bossNodeId || 0),
                    bossClues: Number(activeRun.bossClues || 0),
                    bossClueMax: Number(activeRun.bossClueMax || 3),
                    bossConfirmed: Boolean(activeRun.bossConfirmed),
                    bossArmorShredPct: getBossArmorShredPct(),
                    roadPopup: activeRun.roadPopup ? {
                        fromOrder: activeRun.roadPopup.fromOrder,
                        toOrder: activeRun.roadPopup.toOrder,
                        dodgeRate: activeRun.roadPopup.dodgeRate,
                        hasJet: activeRun.roadPopup.hasJet,
                        encId: activeRun.roadPopup.enc ? activeRun.roadPopup.enc.id : "",
                        title: activeRun.roadPopup.enc ? activeRun.roadPopup.enc.title : "",
                    } : null,
                    fusionCore: activeRun.fusionCore,
                    radstorm: Boolean(activeRun.radstorm),
                    runCaps: activeRun.runCaps,
                    runTechScrap: activeRun.runTechScrap,
                    campaign: activeRun.campaign ? Object.assign({}, activeRun.campaign) : null,
                    perkSlots: getPerkSlotUsage(),
                    activePerks: (activeRun.activePerks || []).slice(),
                    perkStash: (activeRun.perkStash || []).map((x) => Object.assign({}, x)),
                    pendingTravel: activeRun.pendingTravel ? Object.assign({}, activeRun.pendingTravel, { remainingPath: (activeRun.pendingTravel.remainingPath || []).slice() }) : null,
                    runSeed: Number(activeRun.runSeed || 1),
                    campTab: activeRun.campTab || "stash",
                    persicaExpansions: Number(activeRun.persicaExpansions || 0),
                    ultiAnimOn: isUltiAnimOn(),
                    clearedCount: activeRun.clearedNonBaseOrderList.length,
                    clearedOrders: activeRun.clearedNonBaseOrderList.slice(),
                    runPerks: (activeRun.runPerks || []).slice(),
                    perkRanks: Object.assign({}, activeRun.perkRanks || {}),
                    rewardChoices: (activeRun.rewardChoices || []).map((c) => c.slug),
                    synergies: computeSynergyCounts(),
                    flags: Object.assign({}, activeRun.flags || {}),
                    questFlags: Object.assign({}, activeRun.flags || {}),
                    locEventDone: Object.assign({}, activeRun.locEventDone || {}),
                    hubCleared: JSON.parse(JSON.stringify(activeRun.hubCleared || {})),
                    runBuffs: Object.assign({}, activeRun.runBuffs || {}),
                    specialBonuses: Object.assign({}, activeRun.specialBonuses || {}),
                    questMarkedNodes: Object.assign({}, activeRun.questMarkedNodes || {}),
                    caravanPresence: Object.assign({}, activeRun.caravanPresence || {}),
                    caravanArrived: activeRun.caravanArrived ? Object.assign({}, activeRun.caravanArrived) : null,
                    stepsTaken: Number(activeRun.stepsTaken || 0),
                    thicketDrainedAtStep: Number(activeRun.thicketDrainedAtStep ?? -1),
                    thicketStage2Ready: isThicketStage2Ready(),
                    pursuer: activeRun.pursuer ? Object.assign({}, activeRun.pursuer) : createEmptyPursuer(),
                    pursuerOutpost: activeRun.pursuerOutpost ? Object.assign({}, activeRun.pursuerOutpost) : null,
                    guestAssists: (activeRun.guestAssists || []).map((g) => Object.assign({}, g)),
                    runAwakenedPerks: (activeRun.runAwakenedPerks || []).slice(),
                    soppoBpStep: Number(activeRun.soppoBpStep || 0),
                    nodeAllies: JSON.parse(JSON.stringify(activeRun.nodeAllies || {})),
                    bag: Object.assign({}, activeRun.bag),
                    teamBuffs: Object.assign({}, activeRun.teamBuffs || {}),
                    nodeCards: activeRun.nodeCardsByOrder[activeRun.currentOrder] || [],
                    multiWave: activeRun.multiWave ? { encId: activeRun.multiWave.encId, curWaveIdx: activeRun.multiWave.curWaveIdx, waves: activeRun.multiWave.waves, awaitingDecision: activeRun.multiWave.awaitingDecision } : null,
                    battlePhase: activeRun.battle ? activeRun.battle.phase : "",
                    battleTurn: activeRun.battle ? activeRun.battle.turn : 0,
                    actingPartyIdx: activeRun.battle ? activeRun.battle.actingPartyIdx : -1,
                    attackingPartyIdx: activeRun.battle ? activeRun.battle.attackingPartyIdx : -1,
                    actingSupportKey: activeRun.battle ? (activeRun.battle.actingSupportKey || "") : "",
                    battleOstTrack: activeRun.battle ? activeRun.battle.ostTrack : null,
                    pursuerTerrain: activeRun.battle ? activeRun.battle.pursuerTerrain : "",
                    pursuerBanner: activeRun.battle ? activeRun.battle.pursuerBanner : null,
                    battleEnemies: activeRun.battle ? activeRun.battle.enemies.map((e) => ({
                        id: e.id, name: e.name, isBoss: Boolean(e.isBoss), isElite: Boolean(e.isElite), isHeavyArmor: Boolean(e.isHeavyArmor),
                        hp: e.hp, maxHp: e.maxHp, armor: e.armor, maxArmor: e.maxArmor, atk: e.atk,
                    })) : [],
                    activeSummons: activeRun.battle ? activeRun.battle.activeSummons.map((s) => s.unitName) : [],
                    isResolvingAction: Boolean(activeRun.isResolvingAction),
                    mvpOpen: mvpActive,
                    mvpSpeaker: mvpSpeakerInfo,
                    partyStates: (activeRun.party || []).map((u, pIdx) => {
                        const a = getUnitAnimAssets(u);
                        return {
                            dollId: u.dollId,
                            name: getUnitDisplayName(u),
                            hp: u.hp,
                            maxHp: u.maxHp,
                            offline: Boolean(u.offline),
                            glitch: u.glitch ? u.glitch.id : "",
                            rage: u.rage,
                            ultCost: getUltCost(u),
                            isDorothyAwakened: Boolean(u.isDorothyAwakened),
                            chibiSrc: getUnitChibiSrc(u),
                            animState: getDesiredPartyAnimState(pIdx),
                            animIdle: a.idle,
                            animMove: a.move,
                            animAttack: a.attack,
                        };
                    }),
                    logs: activeRun.logs.slice(),
                } : null;
            },
            openEncounterForTest(encId) {
                if (!activeRun) return false;
                openEncounterById(encId, "left");
                return true;
            },
            setFusionCoreForTest(val) {
                if (!activeRun) return false;
                adjustFusionCore(Number(val) - Number(activeRun.fusionCore || 0));
                renderOverlayAll();
                return true;
            },
            openShopForTest(nodeOrder) {
                if (!activeRun) return false;
                openShopScreen(Number(nodeOrder) || 8);
                return true;
            },
            openRewardForTest(forcedMinRank = 1) {
                if (!activeRun) return false;
                openRewardScreen("BATTLE", Number(forcedMinRank || 1));
                return true;
            },
            fillPerkSlotsForTest() {
                if (!activeRun) return null;
                const data = getExpData();
                const all = Object.values((data && data.perks) || {}).filter((p) => !p.encounterOnly && getPerkRank(p.slug) === 0);
                let i = 0;
                while (activeRun.activePerks.length < activeRun.maxPerkSlots && i < all.length) {
                    grantOrUpgradePerk(all[i].slug, 1);
                    i += 1;
                }
                renderOverlayAll();
                return getPerkSlotUsage();
            },
            toggleUltiAnimForTest() {
                return toggleUltiAnim();
            },
            jumpToNodeForTest(order, asExplore = true) {
                if (!activeRun) return false;
                const n = getNodeByOrder(Number(order));
                if (!n) return false;
                activeRun.currentOrder = n.order;
                activeRun.selectedOrder = n.order;
                activeRun.battle = null;
                activeRun.encounter = null;
                activeRun.screen = asExplore ? "EXPLORE" : "MAP";
                setExpeditionBgm("explore");
                renderOverlayAll();
                return true;
            },
            spawnTestSummonsForBattle() {
                if (!activeRun || !activeRun.battle) return false;
                const data = getExpData();
                const lainie = (activeRun.party || []).find((u) => u && /lainie/i.test(u.dollId + u.name));
                const florence = (activeRun.party || []).find((u) => u && /florence/i.test(u.dollId + u.name));
                if (florence) {
                    const arios = buildPhysicalSummonDef(florence, data);
                    if (arios) activeRun.battle.activeSummons.push(arios);
                }
                if (lainie) {
                    const mirage = buildPhysicalSummonDef(lainie, data);
                    if (mirage) activeRun.battle.activeSummons.push(mirage);
                }
                renderOverlayAll();
                return activeRun.battle.activeSummons.map((s) => s.unitName);
            },
            winCurrentBattleForTest() {
                if (!activeRun || !activeRun.battle) return false;
                activeRun.battle.enemies.forEach((e) => { e.hp = 0; });
                handleBattleVictory();
                return true;
            },
            testPersicaRollAtTier(tier) {
                if (!activeRun) return false;
                const fakeNode = { order: 99, tier: Number(tier), isBase: false, isShop: false };
                for (let i = 0; i < 60; i++) {
                    const e = pickEncounterForNode(fakeNode, [], false);
                    if (e && e.id === "E_PERSICA_LAB") return true;
                }
                return false;
            },
            spawnPursuerForTest(opts = {}) {
                if (!activeRun) return null;
                const p = spawnPursuerSquad(Object.assign({ forceReplace: true }, opts || {}));
                renderOverlayAll();
                return p ? Object.assign({}, p) : null;
            },
            registerNodeAllyForTest(nodeOrder, allyInfo) {
                if (!activeRun) return false;
                registerNodeAlly(Number(nodeOrder), allyInfo);
                renderOverlayAll();
                return true;
            },
            moveToNodeForTest(nodeOrder, opts = {}) {
                if (!activeRun) return false;
                marchToOrder(Number(nodeOrder), Object.assign({ immediate: true }, opts || {}));
                return true;
            },
            applyEffectBundleForTest(bundle) {
                if (!activeRun) return null;
                const r = applyEffectBundle(bundle);
                renderOverlayAll();
                return r;
            },
            startBattleForTest(nodeOrder, opts = {}) {
                if (!activeRun) return false;
                const n = getNodeByOrder(Number(nodeOrder) || activeRun.currentOrder);
                if (!n) return false;
                activeRun.currentOrder = n.order;
                activeRun.selectedOrder = n.order;
                startBattleForNode(n, opts || {});
                return true;
            },
            getBfsDistanceForTest(a, b) {
                return getBfsDistance(Number(a), Number(b));
            },
            setPartyForOrderUpTest() {
                if (!activeRun) return false;
                activeRun.activePerks = ["commando"];
                activeRun.equippedPerks = ["commando"];
                activeRun.runPerks = [];
                activeRun.perkRanks = { commando: 1 };
                (activeRun.party || []).forEach((u) => {
                    if (!u) return;
                    u.perkSlug = "commando";
                    u.perkKey = "Commando";
                    if (u.special) u.special.C = 6;
                });
                renderOverlayAll();
                return true;
            },
            spawnOutpostForTest(nodeOrder) {
                if (!activeRun) return null;
                const op = spawnPursuerOutpost({ nodeId: Number(nodeOrder) || 0, forceReplace: true, reason: "test" });
                renderOverlayAll();
                return op ? Object.assign({}, op) : null;
            },
            clearNodesForEncircleTest(orders) {
                if (!activeRun || !Array.isArray(orders)) return false;
                orders.forEach((o) => {
                    const ord = Number(o);
                    if (ord > 1 && !activeRun.clearedInRun[ord]) {
                        activeRun.clearedInRun[ord] = true;
                        activeRun.clearedNonBaseOrderList.push(ord);
                    }
                });
                const collapsed = checkOutpostEncirclement();
                renderOverlayAll();
                return collapsed;
            },
            forceSoppoShopOfferForTest(nodeOrder = 14) {
                if (!activeRun) return false;
                const ord = Number(nodeOrder) || 14;
                if (!activeRun.party.some((u) => u && (u.dollId === "doll_soppo" || /soppo|sopmod/i.test(`${u.dollId} ${u.name}`)))) {
                    if (activeRun.party[0]) {
                        activeRun.party[0].dollId = "doll_soppo";
                        activeRun.party[0].name = "M4 SOPMOD II";
                    }
                }
                const key = getShopKey(ord);
                delete activeRun.shopStockByOrder[key];
                const st = getOrBuildShopStock(ord);
                const nextBp = getNextUnownedDinergateBp();
                if (st && nextBp) {
                    st.soppoBpOffer = {
                        bp: Object.assign({}, nextBp),
                        price: 85,
                        bought: false,
                        quote: "Soppo ghé sát tai bạn thì thầm: \"Chỉ huy ơi, em vừa độ lại bản vẽ bé Dinergate này trên quầy — mua gấp đi cho nóng!\"",
                    };
                }
                openShopScreen(ord);
                return Boolean(st && st.soppoBpOffer);
            },
            openAwakenForTest(perkId = "lord_death") {
                if (!activeRun) return false;
                const data = getExpData();
                if (!hasRunPerk(perkId)) grantOrUpgradePerk(perkId, 1, { bypassCap: true });
                const aw = ((data && data.awakenEncounters) || []).find((x) => x.perkId === perkId);
                if (!aw) return false;
                openEncounterById(aw.id, "center");
                return true;
            },
            recordStatsForTest(patch) {
                recordExpStats(patch || {});
                renderPrepShell();
                return getSafeExpMeta();
            },
            injectPartyDollForTest(slotIdx, dollId, name) {
                if (!activeRun || !activeRun.party[slotIdx]) return false;
                activeRun.party[slotIdx].dollId = String(dollId);
                if (name) activeRun.party[slotIdx].name = String(name);
                renderOverlayAll();
                return true;
            },
            launchExpeditionForTest(opts = {}) {
                return launchExpedition(opts || {});
            },
            setCompanionForTest(compId) {
                if (!activeRun) return false;
                const data = getExpData();
                const compDef = data && data.companions && data.companions[compId];
                if (!compDef) return false;
                activeRun.companion = {
                    id: compDef.id,
                    label: compDef.label,
                    role: compDef.role || "Unique",
                    sprite: compDef.sprite,
                    level: 2,
                    lvMult: getCompanionStatMult(2),
                    hp: 2600,
                    maxHp: 2600,
                    shield: 500,
                    maxShield: 500,
                    atk: 380,
                };
                renderOverlayAll();
                return true;
            },
            addGuestAssistForTest(ga) {
                if (!activeRun || !ga) return false;
                activeRun.guestAssists.push(Object.assign({ mode: "temp_slot6", remainingBattles: 5, atk_mult: 1.25 }, ga));
                renderOverlayAll();
                return true;
            },
            revealRegionFog(ringList) {
                const res = revealRegionFog(ringList);
                renderOverlayAll();
                return res;
            },
            grantBossClueForTest(srcLabel = "QA") {
                const res = grantBossClue(srcLabel);
                renderOverlayAll();
                return res;
            },
            forceRoadEncounterNextForTest(flag = true) {
                forceRoadEncounterNext = Boolean(flag);
                return forceRoadEncounterNext;
            },
            stopTravelForTest() {
                stopTravelNow();
                return true;
            },
            confirmExtractForTest(opts = {}) {
                confirmExtractRun(opts || {});
                return activeRun ? activeRun.extractResult : null;
            },
            findPathBfsForTest(a, b) {
                return findPathBfs(Number(a), Number(b));
            },
            openLocationEventForTest(order, subKey = "main") {
                if (!activeRun) return false;
                const ord = Number(order || activeRun.currentOrder);
                activeRun.currentOrder = ord;
                activeRun.selectedOrder = ord;
                discoverNodeAndNeighbors(ord, { silent: true });
                return openLocationEvent(ord, subKey);
            },
            openCaravanHubForTest() {
                if (!activeRun) return false;
                activeRun.currentOrder = 12;
                activeRun.selectedOrder = 12;
                openCaravanHubScreen();
                return true;
            },
            forceCaravanPresenceForTest(order, carrier) {
                if (!activeRun) return false;
                return Boolean(rollCaravanPresenceForNode(Number(order), String(carrier || "")));
            },
            advanceStepsForTest(n = 2) {
                if (!activeRun) return 0;
                activeRun.stepsTaken = Number(activeRun.stepsTaken || 0) + Number(n || 0);
                renderOverlayAll();
                return activeRun.stepsTaken;
            },
            getSpecialStatsForTest() {
                if (!activeRun) return {};
                return computeSquadSpecialMax(activeRun.party || []);
            },
            setQuestFlagForTest(patch) {
                if (!activeRun || !patch) return false;
                applyFlagMutation({ set: patch });
                renderOverlayAll();
                return true;
            },
            sanitizeExpMeta(raw) { return sanitizeExpMeta(raw); },
            sanitizeRunState(raw) { return sanitizeRunState(raw); },
            loadExpMeta() { return loadExpMeta(); },
            loadActiveRun() { return loadActiveRun(); },
            openRumorContractForTest(order) {
                if (!activeRun) return false;
                const ord = Number(order || activeRun.currentOrder);
                activeRun.currentOrder = ord;
                activeRun.selectedOrder = ord;
                return openRumorContractScreen(getNodeByOrder(ord));
            },
            forceDynamicEvent2ForTest(order, eventId = "EVT2_FACTION_CLASH", replacedSlot = "center") {
                if (!activeRun) return null;
                const ord = Number(order || activeRun.currentOrder);
                const node = getNodeByOrder(ord);
                if (!node) return null;
                if (!isPlainObject(activeRun.nodeDynamicEvent2)) activeRun.nodeDynamicEvent2 = {};
                if (!Array.isArray(activeRun.usedDynamicEvent2Ids)) activeRun.usedDynamicEvent2Ids = [];
                delete activeRun.clearedInRun[ord];
                const rec = {
                    rolled: true,
                    eventId: eventId === "" ? "" : String(eventId || "EVT2_FACTION_CLASH"),
                    replacedSlot: replacedSlot === "right" ? "right" : "center",
                    done: false,
                };
                activeRun.nodeDynamicEvent2[ord] = rec;
                if (rec.eventId && !activeRun.usedDynamicEvent2Ids.includes(rec.eventId)) {
                    activeRun.usedDynamicEvent2Ids.push(rec.eventId);
                }
                activeRun.currentOrder = ord;
                activeRun.selectedOrder = ord;
                activeRun.battle = null;
                activeRun.encounter = null;
                activeRun.screen = "EXPLORE";
                renderOverlayAll();
                return Object.assign({}, rec);
            },
            getNodeDynamicEvent2ForTest(order) {
                if (!activeRun || !activeRun.nodeDynamicEvent2) return null;
                return activeRun.nodeDynamicEvent2[Number(order || activeRun.currentOrder)] || null;
            },
        };
        if (isExpeditionZoneVisible()) {
            renderPrepShell();
            syncExpeditionAudioPlayback(false);
        }
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
    else init();
})();
