/* ============================================================================
 * ELMO ARMORY V3.9c2 — PHÒNG HUẤN LUYỆN CHIẾN THUẬT MBV ELMO (6 MINI-GAMES)
 * Module rời Lazy-Loaded: assets/data/elmo_arcade.js
 * - 100% tái sử dụng dữ liệu cục bộ từ window.__ELMO_PAYLOAD (387 vũ khí, 165 T-Doll)
 *   + ảnh chủ đề thật đã kiểm định trong assets/arcade/ (V3.9c Phần A & B2)
 * - 6 Chế độ: Đoán Giọng | Soi Bóng Vũ Khí (Chống Bẫy) | Hack RobCo (4 cấp) | Lật Thẻ (3 cấp) | Elmo 2048 | ☕ Café Zucchero Rush
 * - ElmoAudienceEngine: Thanh Giám Khảo theo độ khó + 📣 Nhờ Khán Giả (70 nhân vật Gun Fact chia 8 Nhóm Lore)
 * - Thưởng hằng ngày lành mạnh: tối đa 3 lần/ngày (+2 Vé Thường + 300×4 Tài nguyên Xưởng)
 * - Dọn sạch audio & timer qua window.__elmoStopAllAudio(true) mỗi khi chuyển tab / đóng modal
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
        summonAudience(preferredGroupId = "") {
            let grp = preferredGroupId ? AUDIENCE_GROUPS.find((g) => g.id === preferredGroupId) : null;
            if (!grp) grp = pickOne(AUDIENCE_GROUPS);
            const member = pickOne(grp.members);
            const vis = resolveCharacterMeta(member);
            if (isSfxEnabled()) {
                if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
                if (vis.voiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
                    window.__elmoPlayTdollVoice(vis.voiceUrl, null, null);
                } else {
                    playMiniTone(true);
                }
            }
            return {
                group: grp,
                member,
                name: vis.name,
                chibi: vis.chibi,
                line: member.line,
            };
        },
        totalAudienceCount() {
            return AUDIENCE_GROUPS.reduce((sum, g) => sum + g.members.length, 0);
        },
        renderStripHtml(refState, usedHelp, lastHelp, showGroupsDrawer, canUseHelp = true) {
            if (!refState) return "";
            const refText = refState.customMsg || refState[refState.mood] || refState.start;
            const tierBadge = refState.tier === "easy" ? "☕ Giám khảo Dễ" : (refState.tier === "hard" ? "🔥 Giám khảo Khó" : "⚔️ Giám khảo Chuẩn");
            const totalAud = this.totalAudienceCount();
            const helpBubbleHtml = lastHelp ? `
                <div class="arc-aud-bubble" style="border-color:${esc(lastHelp.group.color)};">
                    <div class="arc-aud-ava"><img src="${esc(lastHelp.chibi)}" alt="${esc(lastHelp.name)}" decoding="async"></div>
                    <div class="arc-aud-content">
                        <div class="arc-aud-head">
                            <span style="color:${esc(lastHelp.group.color)}; font-weight:800;">${esc(lastHelp.group.icon)} ${esc(lastHelp.name)}</span>
                            <span class="arc-aud-grp-tag">${esc(lastHelp.group.name)}</span>
                        </div>
                        <div class="arc-aud-quote">"${esc(lastHelp.line)}"</div>
                        ${lastHelp.effectNote ? `<div class="arc-aud-eff">✨ Hiệu ứng: ${esc(lastHelp.effectNote)}</div>` : ""}
                    </div>
                </div>
            ` : "";
            const groupsDrawerHtml = showGroupsDrawer ? `
                <div class="arc-groups-drawer">
                    <div class="arc-groups-head">
                        <span>📣 ĐỘI NGŨ KHÁN GIẢ TÀU ELMO (${totalAud} NHÂN VẬT · 8 NHÓM LORE)</span>
                        <button type="button" class="g-mini-btn" id="arcCloseGroupsBtn">&times; Đóng</button>
                    </div>
                    <div class="arc-groups-grid">
                        ${AUDIENCE_GROUPS.map((g) => `
                            <div class="arc-grp-card" style="border-left-color:${esc(g.color)};">
                                <div class="arc-grp-title" style="color:${esc(g.color)};">${esc(g.icon)} ${esc(g.name)} (${g.members.length})</div>
                                <div class="arc-grp-desc">${esc(g.skillDesc)}</div>
                                <div class="arc-grp-names">${esc(g.members.map((m) => m.name).join(" · "))}</div>
                            </div>
                        `).join("")}
                    </div>
                </div>
            ` : "";
            return `
                <div class="arc-judge-wrap">
                    <div class="arc-judge-bar">
                        <div class="arc-judge-ava"><img src="${esc(refState.chibi)}" alt="${esc(refState.name)}" decoding="async"></div>
                        <div class="arc-judge-mid">
                            <div class="arc-judge-meta">
                                <span class="arc-judge-name">${esc(refState.name)}</span>
                                <span class="arc-judge-tier">${tierBadge}</span>
                            </div>
                            <div class="arc-judge-txt">"${esc(refText)}"</div>
                        </div>
                        <div class="arc-judge-acts">
                            <button type="button" class="arc-help-btn ${usedHelp ? "used" : ""}" id="arcCallAudienceBtn" ${(!canUseHelp || usedHelp) ? "disabled" : ""} title="Gọi ngẫu nhiên 1 nhân vật trong 8 Nhóm Khán Giả Gun Fact vào trợ giúp (1 lần/ván)">
                                ${usedHelp ? "✓ Đã nhờ (0/1)" : "📣 Nhờ Khán Giả (1/1)"}
                            </button>
                            <button type="button" class="g-mini-btn" id="arcToggleGroupsBtn" title="Xem danh sách 8 Nhóm Khán Giả & kỹ năng trợ giúp">ℹ️ 8 Nhóm</button>
                        </div>
                    </div>
                    ${helpBubbleHtml}
                    ${groupsDrawerHtml}
                </div>
            `;
        },
    };
    window.__elmoAudienceEngine = ElmoAudienceEngine;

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
                    best2048: Number(raw.best2048 || 0),
                    best2048Tile: Number(raw.best2048Tile || 0),
                    bestCafe: Number(raw.bestCafe || 0),
                };
            }
            return {
                date: today,
                claimed: 0,
                bestMem: Number((raw && raw.bestMem) || 0),
                best2048: Number((raw && raw.best2048) || 0),
                best2048Tile: Number((raw && raw.best2048Tile) || 0),
                bestCafe: Number((raw && raw.bestCafe) || 0),
            };
        } catch (_) {
            return { date: today, claimed: 0, bestMem: 0, best2048: 0, best2048Tile: 0, bestCafe: 0 };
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
            ? `🎁 Thưởng hôm nay: <strong>${dailyState.claimed}/${DAILY_MAX_CLAIMS}</strong> · (+${DAILY_REWARD_STD} Vé Thường + ${DAILY_REWARD_PROD}×4 Tài nguyên)`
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

    const LOCAL_VOICE_DOLLS = DOLL_ROSTER.filter((d) => isLocalAsset(d.voice_url) || isLocalAsset(d.greeting_voice_url));
    const ALL_VOICE_DOLLS = DOLL_ROSTER.filter((d) => Boolean((d.voice_url && String(d.voice_url).trim()) || (d.greeting_voice_url && String(d.greeting_voice_url).trim())));
    const SILHOUETTE_TRANSP_WEAPONS = WEAPONS.filter((w) => TRANSPARENT_LOCAL_WEAPON_IDS.has(Number(w.id)) && !SILHOUETTE_EXCLUDED_IDS.has(Number(w.id)) && isLocalAsset(w.weapon_image_url));
    const SILHOUETTE_ALL_LOCAL_WEAPONS = WEAPONS.filter((w) => !SILHOUETTE_EXCLUDED_IDS.has(Number(w.id)) && isLocalAsset(w.weapon_image_url));
    const MEMORY_CHIBI_DOLLS = DOLL_ROSTER.filter((d) => Boolean(pickLocalChibi(d)));

    // === CSS RIÊNG CHO PHÒNG HUẤN LUYỆN (#arcadeModal — V3.9c) ===
    const ARCADE_CSS = `
        .arc-backdrop {
            position: fixed; inset: 0; z-index: 270; display: none;
            align-items: center; justify-content: center; padding: 14px;
            background: rgba(3, 8, 16, 0.88); backdrop-filter: blur(8px);
        }
        .arc-backdrop.open { display: flex; }
        .arc-dialog {
            width: min(1000px, 96vw); max-height: 92vh;
            background: linear-gradient(180deg, #111b2c 0%, #09101a 100%);
            border: 2px solid #38bdf8; border-top: 4px solid #ff6b2b; border-radius: 14px;
            display: flex; flex-direction: column; overflow: hidden;
            box-shadow: 0 26px 80px rgba(0, 0, 0, 0.92), 0 0 36px rgba(56, 189, 248, 0.22);
        }
        .arc-head {
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            padding: 11px 18px; background: rgba(7, 12, 22, 0.96);
            border-bottom: 1px solid rgba(56, 189, 248, 0.32);
        }
        .arc-kicker {
            font-family: var(--font-mono); font-size: 10.5px; font-weight: 700;
            letter-spacing: 0.1em; color: #ff9c66;
        }
        .arc-title {
            margin: 2px 0 0; font-family: "Chakra Petch", var(--font-ui), sans-serif;
            font-size: 18.5px; font-weight: 700; color: #fff;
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
            transition: border-color 0.14s ease, background-color 0.14s ease, color 0.14s ease;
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
            flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 13px 16px 20px;
            display: flex; flex-direction: column; gap: 10px;
        }
        .arc-stat-strip {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            padding: 8px 12px; border-radius: 9px;
            background: rgba(12, 20, 34, 0.88); border: 1px solid rgba(56, 189, 248, 0.28);
            font-family: var(--font-mono); font-size: 11.5px; color: #bae6fd;
        }
        .arc-diff-bar { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 5px; }
        .arc-diff-btn {
            border: 1px solid rgba(100, 116, 139, 0.5); background: rgba(10, 18, 30, 0.88); color: #94a3b8;
            padding: 4px 9px; border-radius: 6px; font-family: var(--font-mono); font-size: 11px; font-weight: 700;
            cursor: pointer; transition: border-color 0.14s ease, color 0.14s ease, background-color 0.14s ease;
        }
        .arc-diff-btn:hover { color: #fff; border-color: #38bdf8; }
        .arc-diff-btn.active { border-color: #fbbf24; background: rgba(245, 158, 11, 0.22); color: #fef08a; }

        /* ELMO AUDIENCE ENGINE — REFEREE BAR & 8 LORE GROUPS */
        .arc-judge-wrap { display: flex; flex-direction: column; gap: 7px; }
        .arc-judge-bar {
            display: flex; align-items: center; gap: 10px; padding: 8px 11px; border-radius: 10px;
            background: linear-gradient(135deg, rgba(16, 26, 44, 0.94), rgba(10, 16, 28, 0.95));
            border: 1px solid rgba(56, 189, 248, 0.38); border-left: 4px solid #38bdf8;
        }
        .arc-judge-ava {
            width: 50px; height: 50px; border-radius: 9px; flex-shrink: 0;
            background: radial-gradient(circle, rgba(56, 189, 248, 0.18), #070c15 78%);
            border: 1px solid rgba(56, 189, 248, 0.45); display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 2px;
        }
        .arc-judge-ava img { width: 100%; height: 100%; object-fit: contain; }
        .arc-judge-mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .arc-judge-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .arc-judge-name { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13px; font-weight: 700; color: #f8fafc; }
        .arc-judge-tier {
            font-family: var(--font-mono); font-size: 9.5px; font-weight: 700; padding: 1px 6px; border-radius: 99px;
            background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.42); color: #7dd3fc;
        }
        .arc-judge-txt { font-size: 12px; color: #dbeafe; line-height: 1.42; font-style: italic; }
        .arc-judge-acts { display: flex; align-items: center; gap: 5px; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end; }
        .arc-help-btn {
            border: 1.5px solid #fbbf24; background: linear-gradient(135deg, rgba(245, 158, 11, 0.28), rgba(234, 88, 12, 0.24));
            color: #fef08a; padding: 6px 11px; border-radius: 8px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 12px; font-weight: 700; white-space: nowrap;
        }
        .arc-help-btn:hover:not(:disabled) { filter: brightness(1.12); transform: translateY(-1px); }
        .arc-help-btn.used, .arc-help-btn:disabled { opacity: 0.48; cursor: not-allowed; border-color: #64748b; background: rgba(30, 41, 59, 0.65); color: #94a3b8; }
        .arc-aud-bubble {
            display: flex; align-items: center; gap: 10px; padding: 8px 11px; border-radius: 10px;
            background: linear-gradient(135deg, rgba(24, 20, 38, 0.94), rgba(10, 16, 28, 0.96));
            border: 1.5px solid #fbbf24; animation: fadeIn 0.18s ease-out;
        }
        .arc-aud-ava {
            width: 56px; height: 56px; border-radius: 9px; flex-shrink: 0;
            background: rgba(7, 11, 20, 0.9); border: 1px solid rgba(251, 191, 36, 0.45);
            display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 2px;
        }
        .arc-aud-ava img { width: 100%; height: 100%; object-fit: contain; }
        .arc-aud-content { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
        .arc-aud-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13px; }
        .arc-aud-grp-tag {
            font-family: var(--font-mono); font-size: 9.5px; padding: 1px 6px; border-radius: 99px;
            background: rgba(255, 255, 255, 0.08); color: #cbd5e1;
        }
        .arc-aud-quote { font-size: 12.2px; color: #f8fafc; line-height: 1.45; }
        .arc-aud-eff { font-family: var(--font-mono); font-size: 10.5px; color: #6ee7b7; font-weight: 700; }
        .arc-groups-drawer {
            padding: 10px 12px; border-radius: 10px; background: rgba(7, 12, 22, 0.96);
            border: 1px solid rgba(56, 189, 248, 0.45); display: flex; flex-direction: column; gap: 8px;
        }
        .arc-groups-head {
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
            font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: #fde68a;
        }
        .arc-groups-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
        @media (max-width: 680px) { .arc-groups-grid { grid-template-columns: 1fr; } }
        .arc-grp-card {
            padding: 7px 9px; border-radius: 7px; background: rgba(14, 22, 36, 0.88);
            border: 1px solid rgba(71, 96, 128, 0.35); border-left: 3px solid #38bdf8;
            display: flex; flex-direction: column; gap: 3px;
        }
        .arc-grp-title { font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 12px; font-weight: 700; }
        .arc-grp-desc { font-size: 11px; color: #cbd5e1; line-height: 1.38; }
        .arc-grp-names { font-family: var(--font-mono); font-size: 10px; color: #94a3b8; line-height: 1.35; }

        /* STAGE BOX & QUIZ */
        .arc-stage-box {
            display: flex; flex-direction: column; align-items: center; gap: 11px;
            padding: 15px 14px; border-radius: 12px;
            background: radial-gradient(circle at 50% 30%, rgba(56, 189, 248, 0.14), rgba(8, 13, 22, 0.96) 72%);
            border: 1.5px solid rgba(56, 189, 248, 0.36);
        }
        .arc-timer-track {
            width: min(440px, 100%); height: 10px; border-radius: 99px; overflow: hidden;
            background: rgba(15, 23, 42, 0.9); border: 1px solid rgba(251, 191, 36, 0.45);
        }
        .arc-timer-fill {
            height: 100%; background: linear-gradient(90deg, #ef4444, #f59e0b, #34d399);
            transition: width 0.1s linear;
        }
        .arc-voice-btn {
            border: 2px solid #fbbf24; background: linear-gradient(135deg, #ea580c, #d97706);
            color: #fff; padding: 11px 22px; border-radius: 999px; cursor: pointer;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 15px; font-weight: 700;
            box-shadow: 0 8px 24px rgba(234, 88, 12, 0.42); transition: transform 0.14s ease, filter 0.14s ease;
        }
        .arc-voice-btn:hover { transform: translateY(-2px); filter: brightness(1.08); }
        .arc-voice-btn.playing { border-color: #34d399; background: linear-gradient(135deg, #059669, #0284c7); }
        .arc-wave { display: inline-flex; align-items: flex-end; gap: 4px; height: 24px; opacity: 0.35; }
        .arc-wave.active { opacity: 1; }
        .arc-wave span { width: 4px; height: 8px; border-radius: 3px; background: #38bdf8; }
        .arc-wave.active span { animation: arcWavePulse 0.65s ease-in-out infinite alternate; }
        .arc-wave.active span:nth-child(2) { animation-delay: 0.12s; }
        .arc-wave.active span:nth-child(3) { animation-delay: 0.24s; }
        .arc-wave.active span:nth-child(4) { animation-delay: 0.36s; }
        .arc-wave.active span:nth-child(5) { animation-delay: 0.18s; }
        @keyframes arcWavePulse { 0% { height: 6px; background: #38bdf8; } 100% { height: 24px; background: #fbbf24; } }
        .arc-options-grid {
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; width: 100%;
        }
        @media (max-width: 600px) { .arc-options-grid { grid-template-columns: 1fr; } }
        .arc-opt-btn {
            border: 1.5px solid rgba(76, 104, 138, 0.55); background: rgba(13, 21, 35, 0.92);
            color: #f1f5f9; padding: 11px 13px; border-radius: 10px; cursor: pointer; text-align: left;
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13.8px; font-weight: 700;
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
            transition: border-color 0.14s ease, background-color 0.14s ease, transform 0.14s ease, opacity 0.14s ease;
        }
        .arc-opt-btn:hover:not(:disabled) { border-color: #fbbf24; background: rgba(24, 36, 56, 0.95); transform: translateY(-1px); }
        .arc-opt-btn.correct { border-color: #34d399 !important; background: rgba(6, 78, 59, 0.55) !important; color: #a7f3d0 !important; }
        .arc-opt-btn.wrong { border-color: #f87171 !important; background: rgba(127, 29, 29, 0.45) !important; color: #fecaca !important; }
        .arc-opt-btn.eliminated { opacity: 0.26; text-decoration: line-through; border-style: dashed; }
        .arc-opt-btn:disabled { cursor: default; }
        .arc-reveal-card {
            width: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 13px;
            padding: 11px 13px; border-radius: 11px;
            background: rgba(10, 18, 30, 0.94); border: 1.5px solid rgba(52, 211, 153, 0.5);
        }
        .arc-reveal-card.wrong { border-color: rgba(248, 113, 113, 0.52); }
        .arc-reveal-chibi {
            width: 92px; height: 92px; border-radius: 10px; flex-shrink: 0;
            background: radial-gradient(circle, rgba(251, 191, 36, 0.2), rgba(8, 12, 22, 0.95));
            border: 1px solid rgba(251, 191, 36, 0.45);
            display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 4px;
        }
        .arc-reveal-chibi img { width: 100%; height: 100%; object-fit: contain; }
        .arc-sil-stage {
            width: min(520px, 100%); height: 205px; border-radius: 11px;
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
        .arc-sil-img.revealed { filter: none !important; transform: rotate(0deg) scale(1.03) !important; }

        /* MODE 3: ROBCO TERMINAL CRT (4 CẤP FALLOUT 4 + ICON VAULT BOY THẬT) */
        .arc-crt {
            position: relative; overflow: hidden;
            background: linear-gradient(180deg, rgba(4, 24, 15, 0.94), rgba(2, 14, 9, 0.97)), url("assets/arcade/bg_robco_terminal.webp") center/cover no-repeat;
            border: 2px solid #34d399; border-radius: 12px; padding: 13px 15px;
            font-family: "Monofonto", "Courier New", Consolas, monospace;
            color: #34d399; text-shadow: 0 0 6px rgba(52, 211, 153, 0.45);
            box-shadow: inset 0 0 40px rgba(0, 0, 0, 0.78);
            display: flex; flex-direction: column; gap: 10px;
        }
        .arc-crt-top {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            border-bottom: 1px dashed rgba(52, 211, 153, 0.42); padding-bottom: 8px; font-size: 12.5px;
        }
        .arc-crt-brand { display: inline-flex; align-items: center; gap: 8px; }
        .arc-crt-vb { width: 32px; height: 32px; object-fit: contain; filter: drop-shadow(0 0 6px rgba(52, 211, 153, 0.65)); }
        .arc-crt-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(210px, 0.85fr); gap: 13px; }
        @media (max-width: 740px) { .arc-crt-grid { grid-template-columns: 1fr; } }
        .arc-crt-dump {
            display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 12px;
            font-size: 13px; line-height: 1.55; letter-spacing: 0.04em;
        }
        .arc-crt-dump.wide-words { grid-template-columns: repeat(2, minmax(0, 1fr)); font-size: 11.8px; gap: 4px 8px; }
        @media (max-width: 640px) { .arc-crt-dump, .arc-crt-dump.wide-words { grid-template-columns: 1fr; font-size: 13px; } }
        .arc-crt-line { display: flex; align-items: center; gap: 5px; white-space: nowrap; overflow: hidden; }
        .arc-crt-addr { color: rgba(52, 211, 153, 0.62); user-select: none; font-size: 11.5px; }
        .arc-crt-tok {
            border: none; background: transparent; color: #34d399; padding: 1px 3px; margin: 0;
            font: inherit; letter-spacing: inherit; cursor: pointer; border-radius: 3px;
        }
        .arc-crt-tok:hover:not(:disabled) { background: #34d399; color: #03110a; text-shadow: none; }
        .arc-crt-tok.word { font-weight: 700; color: #6ee7b7; }
        .arc-crt-tok.word.sniper-mark { background: rgba(251, 191, 36, 0.25); color: #fef08a; box-shadow: 0 0 8px rgba(251, 191, 36, 0.55); }
        .arc-crt-tok.bracket { color: #a7f3d0; }
        .arc-crt-tok.used { opacity: 0.34; cursor: default; }
        .arc-crt-log {
            background: rgba(2, 12, 8, 0.78); border: 1px solid rgba(52, 211, 153, 0.32);
            border-radius: 8px; padding: 10px; font-size: 11.8px; line-height: 1.5;
            display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; min-height: 170px;
        }

        /* MODE 4: MEMORY MATCH (3x4 / 4x4 / 6x4) */
        .arc-mem-grid {
            display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px;
            width: min(560px, 100%); margin: 0 auto;
        }
        .arc-mem-grid.cols-6 { grid-template-columns: repeat(6, minmax(0, 1fr)); width: min(740px, 100%); gap: 7px; }
        .arc-mem-card { aspect-ratio: 1 / 1; perspective: 700px; cursor: pointer; border: none; background: transparent; padding: 0; }
        .arc-mem-inner {
            position: relative; width: 100%; height: 100%;
            transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
            transform-style: preserve-3d;
        }
        .arc-mem-card.flipped .arc-mem-inner,
        .arc-mem-card.matched .arc-mem-inner,
        .arc-mem-card.peeking .arc-mem-inner { transform: rotateY(180deg); }
        .arc-mem-face {
            position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden;
            border-radius: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center;
            padding: 5px; box-sizing: border-box;
        }
        .arc-mem-back {
            background: linear-gradient(145deg, #162338, #0b1320);
            border: 1.5px solid rgba(56, 189, 248, 0.45);
            color: #38bdf8; font-family: "Chakra Petch", var(--font-mono), sans-serif;
            font-size: 16px; font-weight: 700;
        }
        .arc-mem-back span { font-size: 9px; color: #94a3b8; font-family: var(--font-mono); margin-top: 2px; }
        .arc-mem-front {
            transform: rotateY(180deg);
            background: radial-gradient(circle at 50% 42%, rgba(251, 191, 36, 0.16), #0d1624 75%);
            border: 1.5px solid rgba(148, 163, 184, 0.48);
        }
        .arc-mem-card.peeking .arc-mem-front { border-color: #38bdf8; box-shadow: 0 0 14px rgba(56, 189, 248, 0.65); }
        .arc-mem-card.matched .arc-mem-front { border-color: #fbbf24; box-shadow: 0 0 16px rgba(251, 191, 36, 0.38); }
        .arc-mem-front img { width: 76%; height: 72%; object-fit: contain; display: block; }
        .arc-mem-lbl {
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 10.5px; font-weight: 700;
            color: #fef3c7; line-height: 1.1; margin-top: 2px;
            max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }

        /* MODE 5: 🔢 ELMO 2048 (CHOCOMBINATION-INSPIRED) */
        .arc-2048-wrap {
            display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%;
        }
        .arc-2048-scores {
            display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; width: min(440px, 100%);
        }
        .arc-2048-kpi {
            background: rgba(11, 19, 34, 0.94); border: 1px solid rgba(56, 189, 248, 0.35);
            border-radius: 9px; padding: 6px 10px; text-align: center;
        }
        .arc-2048-kpi span { display: block; font-family: var(--font-mono); font-size: 9.5px; color: #94a3b8; }
        .arc-2048-kpi strong { font-family: "Chakra Petch", var(--font-mono), sans-serif; font-size: 17px; color: #fde047; }
        .arc-2048-board {
            width: min(420px, 100%); aspect-ratio: 1 / 1;
            display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr));
            gap: 8px; padding: 9px; border-radius: 13px; box-sizing: border-box;
            background: linear-gradient(160deg, #0b1526, #060b14);
            border: 2px solid rgba(56, 189, 248, 0.48);
            box-shadow: inset 0 0 28px rgba(0, 0, 0, 0.72), 0 12px 30px rgba(0, 0, 0, 0.55);
            touch-action: none; user-select: none; -webkit-user-select: none;
        }
        .arc-2048-cell {
            border-radius: 9px; background: rgba(18, 29, 48, 0.72); border: 1px solid rgba(51, 74, 106, 0.35);
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            position: relative; overflow: hidden; padding: 3px; box-sizing: border-box;
        }
        .arc-2048-tile {
            width: 100%; height: 100%; border-radius: 8px; border: 1.5px solid #64748b;
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            padding: 3px; box-sizing: border-box; gap: 1px; position: relative;
            animation: arcTilePop 0.14s ease-out;
        }
        @keyframes arcTilePop { 0% { transform: scale(0.86); } 100% { transform: scale(1); } }
        .arc-2048-tile.crate {
            background: repeating-linear-gradient(45deg, rgba(127, 29, 29, 0.55) 0 8px, rgba(30, 20, 22, 0.88) 8px 16px);
            border: 1.5px dashed #f87171;
        }
        .arc-2048-tile img { width: 54%; height: 50%; object-fit: contain; pointer-events: none; filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.65)); }
        .arc-2048-num { font-family: "Chakra Petch", var(--font-mono), sans-serif; font-size: 14px; font-weight: 800; line-height: 1.05; }
        .arc-2048-rank { font-family: var(--font-mono); font-size: 9px; font-weight: 700; opacity: 0.92; line-height: 1.05; white-space: nowrap; }
        .arc-2048-dpad {
            display: grid; grid-template-columns: repeat(3, 52px); gap: 6px; justify-content: center;
        }
        .arc-2048-dir-btn {
            height: 42px; border-radius: 9px; border: 1.5px solid rgba(56, 189, 248, 0.55);
            background: rgba(13, 24, 42, 0.92); color: #e0f2fe; font-size: 17px; font-weight: 800;
            cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-2048-dir-btn:active { background: #38bdf8; color: #05111f; }
        .arc-2048-legend {
            display: flex; flex-wrap: wrap; justify-content: center; gap: 5px;
            font-family: var(--font-mono); font-size: 10px; color: #94a3b8;
        }

        /* V3.9b / V3.9c: TỐI ƯU MOBILE & CẢM ỨNG SAFARI IOS CHO PHÒNG HUẤN LUYỆN (5 MINI-GAMES) */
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
            .arc-title { font-size: 15.5px; }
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
            .arc-body { padding: 9px 9px 16px; gap: 8px; }
            .arc-judge-bar { flex-wrap: wrap; padding: 7px 9px; gap: 8px; }
            .arc-judge-ava { width: 42px; height: 42px; }
            .arc-judge-acts { width: 100%; justify-content: space-between; }
            .arc-help-btn { flex: 1 1 auto; min-height: 38px; text-align: center; touch-action: manipulation; }
            .arc-diff-btn { min-height: 34px; padding: 5px 8px; touch-action: manipulation; }
            .arc-stage-box { padding: 11px 9px; gap: 9px; }
            .arc-voice-btn {
                min-height: 46px; width: 100%; max-width: 320px; padding: 10px 16px; font-size: 14.5px;
                touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            }
            .arc-sil-stage { height: 168px; padding: 10px; }
            .arc-options-grid { gap: 7px; }
            .arc-opt-btn {
                min-height: 44px; padding: 9px 11px; font-size: 13px;
                touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            }
            .arc-crt { padding: 9px 8px; overflow-x: hidden; gap: 7px; }
            .arc-crt-top { font-size: 11px; gap: 4px; }
            .arc-crt-grid { grid-template-columns: 1fr; gap: 9px; }
            .arc-crt-dump, .arc-crt-dump.wide-words {
                grid-template-columns: 1fr; gap: 4px;
                font-size: 13px; line-height: 1.5; letter-spacing: 0.03em; overflow-x: hidden;
            }
            .arc-crt-line { gap: 6px; min-height: 33px; overflow: hidden; }
            .arc-crt-addr { font-size: 11px; flex-shrink: 0; }
            .arc-crt-tok {
                padding: 4px 7px; margin: 0 1px; min-height: 32px;
                display: inline-flex; align-items: center; border-radius: 5px;
                touch-action: manipulation; -webkit-tap-highlight-color: transparent;
            }
            .arc-crt-tok.word { background: rgba(52, 211, 153, 0.14); border: 1px solid rgba(52, 211, 153, 0.38); }
            .arc-crt-tok.bracket { background: rgba(167, 243, 208, 0.12); border: 1px solid rgba(167, 243, 208, 0.34); }
            .arc-crt-tok.used { background: transparent; border-color: transparent; }
            .arc-crt-log { min-height: 100px; max-height: 150px; overflow-y: auto; font-size: 11px; padding: 7px; }
            .arc-mem-grid {
                grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px;
                width: min(100%, 420px, calc(100dvh - 285px)); margin: 0 auto;
            }
            .arc-mem-grid.cols-6 { grid-template-columns: repeat(4, minmax(0, 1fr)); width: min(100%, 420px); gap: 5px; }
            .arc-mem-card { aspect-ratio: 1 / 1; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
            .arc-mem-face { padding: 3px; border-radius: 7px; }
            .arc-mem-back { font-size: 12px; } .arc-mem-back span { font-size: 7.5px; }
            .arc-mem-front img { width: 76%; height: 70%; }
            .arc-mem-lbl { font-size: 9px; }
            .arc-2048-board { width: min(100%, 350px); gap: 6px; padding: 7px; }
            .arc-2048-num { font-size: 12.5px; }
            .arc-2048-rank { font-size: 8px; }
        }

        /* CHẾ ĐỘ 6: ☕ CAFÉ ZUCCHERO RUSH (V3.9c2) */
        .arc-cafe-stage {
            position: relative; border-radius: 12px; overflow: hidden;
            border: 1.5px solid rgba(251, 191, 36, 0.42);
            background: linear-gradient(180deg, rgba(16, 11, 18, 0.72), rgba(9, 13, 24, 0.94)),
                        url("assets/arcade/bg_zucchero_cafe.webp") center / cover no-repeat;
            padding: 12px; display: flex; flex-direction: column; gap: 10px;
            box-shadow: inset 0 0 42px rgba(0, 0, 0, 0.65);
        }
        .arc-cafe-top {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
            background: rgba(14, 11, 20, 0.84); border: 1px solid rgba(251, 191, 36, 0.3);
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
            background: rgba(10, 17, 30, 0.9); border: 1px solid rgba(100, 130, 168, 0.42);
            border-radius: 8px; padding: 4px 9px; font-family: var(--font-mono); font-size: 11.5px;
            color: #e2e8f0; display: inline-flex; align-items: center; gap: 5px;
        }
        .arc-cafe-kpi strong { color: #fde047; font-size: 13px; }
        .arc-cafe-kpi.freeze { border-color: #38bdf8; background: rgba(14, 65, 98, 0.85); color: #bae6fd; }
        .arc-cafe-seats {
            display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px;
        }
        .arc-cafe-seat {
            background: rgba(12, 18, 32, 0.9); border: 1.5px solid rgba(100, 130, 168, 0.42);
            border-radius: 11px; padding: 9px; display: flex; flex-direction: column; gap: 7px;
            cursor: pointer; transition: border-color 0.14s ease, box-shadow 0.14s ease, transform 0.12s ease;
            text-align: left; color: #f8fafc;
        }
        .arc-cafe-seat:hover { border-color: rgba(251, 191, 36, 0.65); }
        .arc-cafe-seat.active {
            border-color: #fbbf24; background: rgba(34, 24, 16, 0.92);
            box-shadow: 0 0 0 1px rgba(251, 191, 36, 0.45), 0 6px 18px rgba(251, 191, 36, 0.18);
        }
        .arc-cafe-seat.vip { border-color: rgba(244, 114, 182, 0.72); }
        .arc-cafe-seat.vip.active { border-color: #fde047; box-shadow: 0 0 18px rgba(244, 114, 182, 0.35); }
        .arc-cafe-guest-head { display: flex; align-items: center; gap: 8px; }
        .arc-cafe-guest-ava {
            width: 50px; height: 50px; border-radius: 9px; flex-shrink: 0;
            background: radial-gradient(circle, rgba(251, 191, 36, 0.18), rgba(7, 11, 20, 0.92) 78%);
            border: 1px solid rgba(251, 191, 36, 0.42); display: flex; align-items: center; justify-content: center;
            overflow: hidden; padding: 2px;
        }
        .arc-cafe-guest-ava img { width: 100%; height: 100%; object-fit: contain; }
        .arc-cafe-guest-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .arc-cafe-guest-name {
            font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 13px; font-weight: 700;
            color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .arc-cafe-vip-tag {
            display: inline-block; width: fit-content; font-family: var(--font-mono); font-size: 9.5px; font-weight: 700;
            padding: 1px 6px; border-radius: 99px; background: rgba(244, 114, 182, 0.22);
            border: 1px solid rgba(244, 114, 182, 0.6); color: #fbcfe8;
        }
        .arc-cafe-guest-say {
            font-size: 11px; color: #cbd5e1; line-height: 1.35; font-style: italic;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
            min-height: 29px;
        }
        .arc-cafe-order-row {
            display: flex; align-items: center; justify-content: center; gap: 6px;
            background: rgba(6, 10, 19, 0.85); border: 1px solid rgba(100, 130, 168, 0.35);
            border-radius: 8px; padding: 6px;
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
            font-family: var(--font-mono); font-size: 9px; font-weight: 800;
            display: flex; align-items: center; justify-content: center;
        }
        .arc-cafe-pat-track {
            width: 100%; height: 7px; border-radius: 99px; background: rgba(30, 41, 59, 0.92); overflow: hidden;
        }
        .arc-cafe-pat-fill {
            height: 100%; border-radius: 99px; background: linear-gradient(90deg, #34d399, #22c55e);
            transition: width 0.1s linear;
        }
        .arc-cafe-pat-fill.warn { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
        .arc-cafe-pat-fill.low { background: linear-gradient(90deg, #ef4444, #f43f5e); }
        .arc-cafe-pat-fill.frozen { background: linear-gradient(90deg, #38bdf8, #a5f3fc); }
        .arc-cafe-tray-box {
            background: rgba(11, 16, 28, 0.92); border: 1.5px solid rgba(251, 191, 36, 0.38);
            border-radius: 11px; padding: 9px 11px; display: flex; flex-direction: column; gap: 8px;
        }
        .arc-cafe-tray-head {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
        }
        .arc-cafe-tray-slots { display: flex; align-items: center; gap: 6px; min-height: 44px; flex-wrap: wrap; }
        .arc-cafe-tray-chip {
            display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 8px;
            background: rgba(30, 41, 59, 0.92); border: 1px solid rgba(251, 191, 36, 0.5);
            font-size: 11.5px; color: #fef3c7; font-weight: 700;
        }
        .arc-cafe-tray-chip img { width: 24px; height: 24px; object-fit: contain; }
        .arc-cafe-menu {
            display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 7px;
        }
        .arc-cafe-item-btn {
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
            min-height: 68px; padding: 6px 4px; border-radius: 10px; cursor: pointer;
            border: 1.5px solid rgba(100, 130, 168, 0.48); background: rgba(15, 24, 40, 0.92);
            color: #f1f5f9; font-family: "Chakra Petch", var(--font-ui), sans-serif; font-size: 11.5px; font-weight: 700;
            transition: transform 0.1s ease, border-color 0.14s ease, background-color 0.14s ease;
            touch-action: manipulation; -webkit-tap-highlight-color: transparent;
        }
        .arc-cafe-item-btn:hover:not(:disabled) { border-color: #fbbf24; background: rgba(48, 32, 16, 0.88); transform: translateY(-1px); }
        .arc-cafe-item-btn:active:not(:disabled) { transform: scale(0.96); }
        .arc-cafe-item-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .arc-cafe-item-btn img { width: 34px; height: 34px; object-fit: contain; }
        .arc-cafe-tray-acts { display: flex; gap: 7px; flex-wrap: wrap; }
        .arc-cafe-tray-acts .g-btn, .arc-cafe-tray-acts .g-mini-btn { min-height: 40px; touch-action: manipulation; }
        .arc-cafe-flash {
            font-family: var(--font-mono); font-size: 11.5px; padding: 5px 10px; border-radius: 7px;
            background: rgba(6, 78, 59, 0.65); border: 1px solid rgba(52, 211, 153, 0.55); color: #a7f3d0;
        }
        .arc-cafe-flash.err {
            background: rgba(127, 29, 29, 0.72); border-color: rgba(248, 113, 113, 0.65); color: #fecaca;
        }
        @media (max-width: 768px), (pointer: coarse) {
            .arc-cafe-stage { padding: 9px; gap: 8px; }
            .arc-cafe-seats { grid-template-columns: 1fr; gap: 7px; }
            .arc-cafe-seat { padding: 8px; gap: 5px; touch-action: manipulation; }
            .arc-cafe-guest-ava { width: 44px; height: 44px; }
            .arc-cafe-ord-slot { width: 40px; height: 40px; }
            .arc-cafe-menu { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
            .arc-cafe-item-btn { min-height: 58px; font-size: 11px; padding: 6px 4px; }
            .arc-cafe-item-btn img { width: 30px; height: 30px; }
            .arc-cafe-tray-acts .g-btn { flex: 1 1 auto; min-height: 44px; }
        }
    `;

    // === TRẠNG THÁI 6 MINI-GAME & KHÁN GIẢ ===
    let activeMode = "voice"; // voice | silhouette | hack | memory | 2048 | cafe
    let showGroupsDrawer = false;

    // Mode 1: Voice
    let voiceDiff = "easy"; // easy | hard | speed
    let voiceLocalOnly = (typeof navigator !== "undefined" && navigator.onLine === false);
    let voiceStreak = 0, voiceBest = 0, voiceCurrent = null, voiceAnswered = false, voiceRecent = [];
    let voiceSpeedTimer = null, voiceTimeLeft = 10;
    let voiceRef = null, voiceHelpUsed = false, voiceLastHelp = null;

    // Mode 2: Silhouette
    let silDiff = "easy"; // easy | hard
    let silOnlyTransp = true;
    let silStreak = 0, silBest = 0, silCurrent = null, silAnswered = false, silRecent = [];
    let silRef = null, silHelpUsed = false, silLastHelp = null;

    // Mode 3: Hack RobCo
    let hackDiff = "advanced"; // novice | advanced | expert | master
    let hackState = null;
    let hackRef = null, hackHelpUsed = false, hackLastHelp = null;

    // Mode 4: Memory Match
    let memDiff = "normal"; // easy (6 pairs) | normal (8 pairs) | master (12 pairs)
    let memState = null;
    let memLockTimer = null, memPeekTimer = null;
    let memRef = null, memHelpUsed = false, memLastHelp = null;

    // Mode 5: Elmo 2048
    let g2048Diff = "normal"; // easy | normal | hard
    let g2048 = null;
    let g2048Ref = null, g2048HelpUsed = false, g2048LastHelp = null;

    // Mode 6: Café Zucchero Rush
    let cafeDiff = "normal"; // easy | normal | hard
    let cafeState = null;
    let cafeTimer = null, cafeClearTrayTimer = null;
    let cafeRef = null, cafeHelpUsed = false, cafeLastHelp = null;

    function clearAllArcadeTimers() {
        if (voiceSpeedTimer) { clearInterval(voiceSpeedTimer); voiceSpeedTimer = null; }
        if (memLockTimer) { clearTimeout(memLockTimer); memLockTimer = null; }
        if (memPeekTimer) { clearTimeout(memPeekTimer); memPeekTimer = null; }
        if (cafeTimer) { clearInterval(cafeTimer); cafeTimer = null; }
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
    }

    function bindAudienceControls(onCallHelp) {
        const callBtn = document.getElementById("arcCallAudienceBtn");
        const togBtn = document.getElementById("arcToggleGroupsBtn");
        const clsBtn = document.getElementById("arcCloseGroupsBtn");
        if (callBtn && typeof onCallHelp === "function") {
            callBtn.addEventListener("click", onCallHelp);
        }
        if (togBtn) {
            togBtn.addEventListener("click", () => {
                showGroupsDrawer = !showGroupsDrawer;
                renderActiveMode();
            });
        }
        if (clsBtn) {
            clsBtn.addEventListener("click", () => {
                showGroupsDrawer = false;
                renderActiveMode();
            });
        }
    }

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
                            <div class="arc-kicker">MBV ELMO TACTICAL SIMULATOR // V3.9c · 8 NHÓM KHÁN GIẢ LORE</div>
                            <h3 class="arc-title" id="arcadeModalTitle">🎯 PHÒNG HUẤN LUYỆN ELMO</h3>
                        </div>
                        <button type="button" class="icon-btn close-btn" id="closeArcadeBtn" title="Đóng Phòng Huấn Luyện (Esc)">&times;</button>
                    </div>
                    <div class="arc-subbar">
                        <div class="arc-tabs" id="arcModeTabs" role="tablist">
                            <button type="button" class="arc-tab-btn active" data-arc-mode="voice">🔊 Đoán Giọng</button>
                            <button type="button" class="arc-tab-btn" data-arc-mode="silhouette">🔫 Soi Bóng</button>
                            <button type="button" class="arc-tab-btn" data-arc-mode="hack">💻 Hack RobCo</button>
                            <button type="button" class="arc-tab-btn" data-arc-mode="memory">🃏 Lật Thẻ</button>
                            <button type="button" class="arc-tab-btn" data-arc-mode="2048">🔢 Elmo 2048</button>
                            <button type="button" class="arc-tab-btn" data-arc-mode="cafe">☕ Café Zucchero</button>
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
                showGroupsDrawer = false;
                clearAllArcadeTimers();
                stopAllAudioClean();
                syncModeTabs();
                renderActiveMode();
            });
            document.addEventListener("keydown", (e) => {
                if (!modal.classList.contains("open")) return;
                if (e.key === "Escape") {
                    const det = document.getElementById("detailModal");
                    if (det && det.classList.contains("open")) return;
                    closeArcadeModal();
                    return;
                }
                if (activeMode === "2048" && g2048 && !g2048.over) {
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
    }

    function syncModeTabs() {
        document.querySelectorAll("#arcModeTabs [data-arc-mode]").forEach((b) => {
            b.classList.toggle("active", b.dataset.arcMode === activeMode);
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 1: 🔊 ĐOÁN GIỌNG T-DOLL (DỄ / KHÓ / ⚡ TỐC ĐỘ 10s)
    // =========================================================================
    function startVoiceSpeedCountdown() {
        if (voiceSpeedTimer) { clearInterval(voiceSpeedTimer); voiceSpeedTimer = null; }
        if (voiceDiff !== "speed" || voiceAnswered || !voiceCurrent) return;
        voiceSpeedTimer = setInterval(() => {
            if (activeMode !== "voice" || voiceAnswered || !voiceCurrent) {
                clearInterval(voiceSpeedTimer);
                voiceSpeedTimer = null;
                return;
            }
            voiceTimeLeft = Math.max(0, Math.round((voiceTimeLeft - 0.1) * 10) / 10);
            const bar = document.getElementById("arcVoiceTimerFill");
            const txt = document.getElementById("arcVoiceTimerTxt");
            if (bar) bar.style.width = `${Math.min(100, Math.round((voiceTimeLeft / 10) * 100))}%`;
            if (txt) txt.textContent = `⏱ ${voiceTimeLeft.toFixed(1)}s`;
            if (voiceTimeLeft <= 0) {
                clearInterval(voiceSpeedTimer);
                voiceSpeedTimer = null;
                voiceAnswered = true;
                voiceCurrent.chosenId = "__timeout__";
                voiceStreak = 0;
                playMiniTone(false);
                ElmoAudienceEngine.setRefereeMood(voiceRef, "lose");
                renderVoiceQuiz();
            }
        }, 100);
    }

    function nextVoiceQuestion(repickRef = false) {
        if (voiceSpeedTimer) { clearInterval(voiceSpeedTimer); voiceSpeedTimer = null; }
        stopAllAudioClean();
        const refTier = voiceDiff === "easy" ? "easy" : (voiceDiff === "hard" ? "hard" : "normal");
        if (!voiceRef || repickRef || voiceRef.tier !== refTier) {
            voiceRef = ElmoAudienceEngine.pickReferee(refTier);
        } else {
            ElmoAudienceEngine.setRefereeMood(voiceRef, voiceStreak >= 2 ? "streak" : "start");
        }
        voiceHelpUsed = false;
        voiceLastHelp = null;

        const pool = (voiceLocalOnly || ALL_VOICE_DOLLS.length < 6) ? LOCAL_VOICE_DOLLS : ALL_VOICE_DOLLS;
        const optCount = voiceDiff === "hard" ? Math.min(6, pool.length) : 4;
        if (pool.length < 4) {
            voiceCurrent = null;
            renderVoiceQuiz();
            return;
        }
        let cands = pool.filter((d) => !voiceRecent.includes(d.id));
        if (!cands.length) { voiceRecent = []; cands = pool; }
        const target = pickOne(cands);
        voiceRecent.push(target.id);
        if (voiceRecent.length > Math.min(12, pool.length - 1)) voiceRecent.shift();

        const distractPool = shuffle(pool.filter((d) => d.id !== target.id)).slice(0, optCount - 1);
        const options = shuffle([target, ...distractPool]);
        voiceCurrent = {
            target,
            voiceUrl: getDollVoiceUrl(target, voiceLocalOnly),
            options,
            eliminatedIds: new Set(),
            forceRevealMeta: false,
            prefixHint: "",
            chosenId: null,
        };
        voiceAnswered = false;
        voiceTimeLeft = 10.0;
        renderVoiceQuiz();
        if (voiceDiff === "speed") startVoiceSpeedCountdown();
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

    function applyVoiceAudienceHelp() {
        if (voiceHelpUsed || voiceAnswered || !voiceCurrent) return;
        voiceHelpUsed = true;
        const help = ElmoAudienceEngine.summonAudience();
        const q = voiceCurrent;
        const wrongOpts = q.options.filter((o) => o.id !== q.target.id && !q.eliminatedIds.has(o.id));
        const elimN = (help.group.id === "cafe") ? 1 : Math.min(2, Math.max(1, wrongOpts.length - 1));
        shuffle(wrongOpts).slice(0, elimN).forEach((o) => q.eliminatedIds.add(o.id));
        const notes = [`Loại bỏ ${elimN} đáp án sai`];
        if (help.group.id === "sniper" || help.group.id === "idol") {
            q.forceRevealMeta = true;
            notes.push("Mở khóa thông tin Phe & Lớp súng");
        }
        if ((help.group.id === "cafe" || help.group.id === "idol") && voiceDiff === "speed") {
            const addS = help.group.id === "cafe" ? 6 : 5;
            voiceTimeLeft = Math.min(15, voiceTimeLeft + addS);
            notes.push(`+${addS} giây đồng hồ`);
        }
        if (help.group.id === "eccentric") {
            q.prefixHint = String(q.target.name || "").slice(0, 2).toUpperCase();
            notes.push(`Hé lộ 2 chữ cái đầu: "${q.prefixHint}..."`);
        }
        help.effectNote = notes.join(" · ");
        voiceLastHelp = help;
        renderVoiceQuiz();
    }

    function renderVoiceQuiz() {
        const body = document.getElementById("arcadeBody");
        if (!body) return;
        if (!voiceCurrent) {
            nextVoiceQuestion(true);
            if (!voiceCurrent) {
                body.innerHTML = `<div class="empty-state"><h3>Chưa đủ dữ liệu giọng nói T-Doll</h3></div>`;
                return;
            }
            return;
        }
        const q = voiceCurrent;
        const t = q.target;
        const isCorrect = voiceAnswered && q.chosenId === t.id;
        const isTimeout = voiceAnswered && q.chosenId === "__timeout__";
        const vicSrc = (t.chibi_anim_victory && isChibiAnimEnabled()) ? t.chibi_anim_victory : pickLocalChibi(t);
        const quoteVi = String(t.voice_quote_vi || t.greeting_quote_vi || t.voice_quote || "Chỉ huy nhận ra giọng em ngay từ câu đầu tiên luôn sao?!").trim();
        const showMeta = (voiceDiff !== "hard") || q.forceRevealMeta || voiceAnswered;

        body.innerHTML = `
            <div class="arc-stat-strip">
                <span>🔥 Chuỗi: <strong style="color:#fde047;">${voiceStreak}</strong> · Kỷ lục: <strong style="color:#6ee7b7;">${voiceBest}</strong> (Thưởng: Chuỗi 5)</span>
                <div class="arc-diff-bar">
                    <button type="button" class="arc-diff-btn ${voiceDiff === "easy" ? "active" : ""}" data-vdiff="easy">Dễ (4)</button>
                    <button type="button" class="arc-diff-btn ${voiceDiff === "hard" ? "active" : ""}" data-vdiff="hard">Khó (6 · Ẩn phe)</button>
                    <button type="button" class="arc-diff-btn ${voiceDiff === "speed" ? "active" : ""}" data-vdiff="speed">⚡ Tốc Độ (10s)</button>
                    <button type="button" class="g-mini-btn" id="arcVoicePoolToggle">${voiceLocalOnly ? `💾 Offline (${LOCAL_VOICE_DOLLS.length})` : `📡 Full (${ALL_VOICE_DOLLS.length})`}</button>
                    <button type="button" class="g-mini-btn" id="arcVoiceSkipBtn">⏭ Câu mới</button>
                </div>
            </div>
            ${ElmoAudienceEngine.renderStripHtml(voiceRef, voiceHelpUsed, voiceLastHelp, showGroupsDrawer, !voiceAnswered)}
            <div class="arc-stage-box">
                ${voiceDiff === "speed" ? `
                    <div style="width:min(440px,100%); display:flex; align-items:center; gap:8px;">
                        <span id="arcVoiceTimerTxt" style="font-family:var(--font-mono); font-size:12px; font-weight:700; color:${voiceTimeLeft <= 3 ? "#f87171" : "#fde047"}; min-width:56px;">⏱ ${voiceTimeLeft.toFixed(1)}s</span>
                        <div class="arc-timer-track"><div class="arc-timer-fill" id="arcVoiceTimerFill" style="width:${Math.min(100, Math.round((voiceTimeLeft / 10) * 100))}%;"></div></div>
                    </div>
                ` : ""}
                <button type="button" class="arc-voice-btn" id="arcVoicePlayBtn">🔊 PHÁT GIỌNG T-DOLL</button>
                <div class="arc-wave" id="arcVoiceWave" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
                ${q.prefixHint ? `<div style="font-family:var(--font-mono); font-size:11.5px; color:#c084fc;">🔮 Trực giác Đặc Dị: Tên bắt đầu bằng <strong>"${esc(q.prefixHint)}..."</strong></div>` : ""}
                <div class="arc-options-grid">
                    ${q.options.map((opt) => {
                        const isElim = q.eliminatedIds.has(opt.id) && !voiceAnswered;
                        let cls = isElim ? "eliminated" : "";
                        if (voiceAnswered) {
                            if (opt.id === t.id) cls = "correct";
                            else if (opt.id === q.chosenId) cls = "wrong";
                        }
                        const metaTxt = `${opt.game_version || "GFL2"} · ${opt.wclass || "T-Doll"}`;
                        return `
                            <button type="button" class="arc-opt-btn ${cls}" data-arc-vopt="${esc(opt.id)}" ${(voiceAnswered || isElim) ? "disabled" : ""}>
                                <span>${esc(opt.name)}${opt.gfl1_name && opt.gfl1_name !== opt.name ? ` <small style="color:#94a3b8; font-weight:500;">(${esc(opt.gfl1_name)})</small>` : ""}</span>
                                ${showMeta ? `<span style="font-family:var(--font-mono); font-size:10px; color:#7dd3fc;">${esc(metaTxt)}</span>` : `<span style="font-family:var(--font-mono); font-size:10px; color:#64748b;">???</span>`}
                            </button>
                        `;
                    }).join("")}
                </div>
                ${voiceAnswered ? `
                    <div class="arc-reveal-card ${isCorrect ? "" : "wrong"}">
                        <div class="arc-reveal-chibi"><img src="${esc(vicSrc)}" alt="${esc(t.name)}" decoding="async"></div>
                        <div style="flex:1; min-width:200px; display:flex; flex-direction:column; gap:5px;">
                            <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15.5px; font-weight:700; color:${isCorrect ? "#6ee7b7" : "#fda4af"};">
                                ${isCorrect ? `✓ CHÍNH XÁC! Đó là ${esc(t.name)}!` : (isTimeout ? `⏱ HẾT GIỜ! Đáp án là ${esc(t.name)}!` : `✗ Chưa đúng — Đáp án là ${esc(t.name)}!`)}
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

        bindAudienceControls(applyVoiceAudienceHelp);
        body.querySelectorAll("[data-vdiff]").forEach((b) => {
            b.addEventListener("click", () => {
                voiceDiff = b.dataset.vdiff || "easy";
                voiceStreak = 0;
                nextVoiceQuestion(true);
            });
        });
        document.getElementById("arcVoicePlayBtn").addEventListener("click", playCurrentVoiceQuizAudio);
        document.getElementById("arcVoicePoolToggle").addEventListener("click", () => {
            voiceLocalOnly = !voiceLocalOnly;
            voiceRecent = [];
            nextVoiceQuestion(false);
        });
        document.getElementById("arcVoiceSkipBtn").addEventListener("click", () => {
            voiceStreak = 0;
            nextVoiceQuestion(false);
        });
        const nextBtn = document.getElementById("arcVoiceNextBtn");
        if (nextBtn) nextBtn.addEventListener("click", () => nextVoiceQuestion(false));

        body.querySelectorAll("[data-arc-vopt]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (voiceAnswered) return;
                if (voiceSpeedTimer) { clearInterval(voiceSpeedTimer); voiceSpeedTimer = null; }
                voiceAnswered = true;
                q.chosenId = btn.dataset.arcVopt;
                recordAch("arcade_play", "voice_quiz");
                if (q.chosenId === t.id) {
                    voiceStreak += 1;
                    voiceBest = Math.max(voiceBest, voiceStreak);
                    playMiniTone(true);
                    ElmoAudienceEngine.setRefereeMood(voiceRef, voiceStreak >= 5 ? "win" : "streak");
                    recordAch("quiz_voice_streak", voiceStreak);
                    recordAch("arcade_total_correct", 1);
                    if (voiceStreak > 0 && voiceStreak % 5 === 0) {
                        claimDailyReward(`Đoán Giọng chuỗi ${voiceStreak}`);
                    }
                } else {
                    voiceStreak = 0;
                    playMiniTone(false);
                    ElmoAudienceEngine.setRefereeMood(voiceRef, "lose");
                }
                renderVoiceQuiz();
            });
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 2: 🔫 SOI BÓNG VŨ KHÍ (DỄ / KHÓ — CHỐNG CÂU HỎI BẪY V3.9c2)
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
        // 1. Cấm trùng tuyệt đối đường dẫn ảnh
        const urlA = String(a.weapon_image_url || "").trim().toLowerCase();
        const urlB = String(b.weapon_image_url || "").trim().toLowerCase();
        if (urlA && urlB && urlA === urlB) return true;
        // 2. Cấm trùng nhóm phom dáng / anh em cùng họ đã kiểm toán
        if (SILHOUETTE_CONFLICT_MAP.has(idA) && SILHOUETTE_CONFLICT_MAP.get(idA) === SILHOUETTE_CONFLICT_MAP.get(idB)) {
            return true;
        }
        // 3. Cấm trùng tên gốc / biến thể cùng dòng súng (VD: Desert Eagle vs Twin Eagles, QBZ-191 vs QBZ-19X)
        const sA = normalizeWeaponStem(a);
        const sB = normalizeWeaponStem(b);
        if (sA && sB && (sA === sB || (sA.length >= 6 && sB.includes(sA)) || (sB.length >= 6 && sA.includes(sB)))) {
            return true;
        }
        const modelA = sA.match(/(?:qbz|qbu|sg\s*55|scar|mossberg|winchester|marlin|desert eagle|eagle|saiga|aek|pl\s*1[45]|shishkebab|saturnite|bumper sword|mantis|recharger|power fist|ballistic fist)/);
        const modelB = sB.match(/(?:qbz|qbu|sg\s*55|scar|mossberg|winchester|marlin|desert eagle|eagle|saiga|aek|pl\s*1[45]|shishkebab|saturnite|bumper sword|mantis|recharger|power fist|ballistic fist)/);
        if (modelA && modelB && modelA[0].replace(/\s+/g, "") === modelB[0].replace(/\s+/g, "")) {
            return true;
        }
        return false;
    }

    function nextSilhouetteQuestion(repickRef = false) {
        const refTier = silDiff === "hard" ? "hard" : "easy";
        if (!silRef || repickRef || silRef.tier !== refTier) {
            silRef = ElmoAudienceEngine.pickReferee(refTier);
        } else {
            ElmoAudienceEngine.setRefereeMood(silRef, silStreak >= 2 ? "streak" : "start");
        }
        silHelpUsed = false;
        silLastHelp = null;

        const pool = (silOnlyTransp && SILHOUETTE_TRANSP_WEAPONS.length >= 4)
            ? SILHOUETTE_TRANSP_WEAPONS
            : SILHOUETTE_ALL_LOCAL_WEAPONS;
        if (pool.length < 4) {
            silCurrent = null;
            renderSilhouetteQuiz();
            return;
        }
        let cands = pool.filter((w) => !silRecent.includes(w.id));
        if (!cands.length) { silRecent = []; cands = pool; }
        const target = pickOne(cands);
        silRecent.push(target.id);
        if (silRecent.length > Math.min(16, pool.length - 1)) silRecent.shift();

        // Chọn 3 đáp án nhiễu đảm bảo KHÔNG có bất kỳ cặp nào dính bẫy trùng ảnh / trùng dòng súng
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
        const sameCat = pool.filter((w) => w.id !== target.id && w.category === target.category);
        const otherCat = pool.filter((w) => w.id !== target.id && w.category !== target.category);
        tryAdd(sameCat, 3);  // Tối đa 2 đáp án nhiễu cùng loại (an toàn không trùng dòng)
        tryAdd(otherCat, 4); // Bù cho đủ 4 đáp án
        if (chosen.length < 4) tryAdd(sameCat, 4);
        const options = shuffle(chosen);
        silCurrent = {
            target,
            isTransparent: TRANSPARENT_LOCAL_WEAPON_IDS.has(Number(target.id)),
            rotateDeg: silDiff === "hard" ? (Math.random() < 0.5 ? 12 : -12) : 0,
            forceShowHint: false,
            prefixHint: "",
            eliminatedIds: new Set(),
            options,
            chosenId: null,
        };
        silAnswered = false;
        renderSilhouetteQuiz();
    }

    function applySilAudienceHelp() {
        if (silHelpUsed || silAnswered || !silCurrent) return;
        silHelpUsed = true;
        const help = ElmoAudienceEngine.summonAudience();
        const q = silCurrent;
        const wrongOpts = q.options.filter((o) => Number(o.id) !== Number(q.target.id) && !q.eliminatedIds.has(Number(o.id)));
        const elimN = help.group.id === "cafe" ? 1 : Math.min(2, Math.max(1, wrongOpts.length - 1));
        shuffle(wrongOpts).slice(0, elimN).forEach((o) => q.eliminatedIds.add(Number(o.id)));
        const notes = [`Loại bỏ ${elimN} đáp án sai`];
        if (help.group.id === "sniper" || help.group.id === "idol") {
            q.forceShowHint = true;
            notes.push("Mở gợi ý Loại & Vũ trụ");
        }
        if (help.group.id === "cafe" && q.rotateDeg !== 0) {
            q.rotateDeg = 0;
            notes.push("Cân thẳng góc bóng súng về 0°");
        }
        if (help.group.id === "eccentric") {
            q.prefixHint = shortWeaponTitle(q.target).slice(0, 2).toUpperCase();
            notes.push(`Hé lộ 2 ký tự đầu: "${q.prefixHint}..."`);
        }
        help.effectNote = notes.join(" · ");
        silLastHelp = help;
        renderSilhouetteQuiz();
    }

    function renderSilhouetteQuiz() {
        const body = document.getElementById("arcadeBody");
        if (!body) return;
        if (!silCurrent) {
            nextSilhouetteQuestion(true);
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
        const showHint = silDiff === "easy" || q.forceShowHint || silAnswered;
        const rotStyle = (!silAnswered && q.rotateDeg) ? `transform: rotate(${q.rotateDeg}deg);` : "";

        body.innerHTML = `
            <div class="arc-stat-strip">
                <span>🎯 Chuỗi: <strong style="color:#fde047;">${silStreak}</strong> · Kỷ lục: <strong style="color:#6ee7b7;">${silBest}</strong> (Thưởng: Chuỗi 5)</span>
                <div class="arc-diff-bar">
                    <button type="button" class="arc-diff-btn ${silDiff === "easy" ? "active" : ""}" data-sdiff="easy">Dễ (Có gợi ý)</button>
                    <button type="button" class="arc-diff-btn ${silDiff === "hard" ? "active" : ""}" data-sdiff="hard">🔥 Khó (Ẩn gợi ý · Xoay 12°)</button>
                    <button type="button" class="g-mini-btn" id="arcSilPoolToggle">${silOnlyTransp ? `✨ Trong suốt (${SILHOUETTE_TRANSP_WEAPONS.length})` : `📦 Tất cả (${SILHOUETTE_ALL_LOCAL_WEAPONS.length})`}</button>
                    <button type="button" class="g-mini-btn" id="arcSilSkipBtn">⏭ Câu mới</button>
                </div>
            </div>
            ${ElmoAudienceEngine.renderStripHtml(silRef, silHelpUsed, silLastHelp, showGroupsDrawer, !silAnswered)}
            <div class="arc-stage-box">
                <div class="arc-sil-stage ${stageCls}">
                    <img class="arc-sil-img ${imgCls}" style="${rotStyle}" src="${esc(w.weapon_image_url)}" alt="Bóng vũ khí bí ẩn" decoding="async">
                </div>
                ${showHint ? `
                    <div style="font-family:var(--font-mono); font-size:11.5px; color:#fde68a; background:rgba(15,23,42,0.85); padding:5px 12px; border-radius:99px; border:1px solid rgba(251,191,36,0.38);">
                        💡 Gợi ý: <strong>${esc(catTxt)}</strong> · Vũ trụ <strong>${esc(uniTxt)}</strong>
                    </div>
                ` : `<div style="font-family:var(--font-mono); font-size:11px; color:#fda4af;">🔥 Chế độ Khó: Đã ẩn gợi ý Loại &amp; Vũ trụ + xoay góc 12°!</div>`}
                ${q.prefixHint ? `<div style="font-family:var(--font-mono); font-size:11.5px; color:#c084fc;">🔮 Trực giác Đặc Dị: Tên súng bắt đầu bằng <strong>"${esc(q.prefixHint)}..."</strong></div>` : ""}
                <div class="arc-options-grid">
                    ${q.options.map((opt) => {
                        const isElim = q.eliminatedIds.has(Number(opt.id)) && !silAnswered;
                        let cls = isElim ? "eliminated" : "";
                        if (silAnswered) {
                            if (Number(opt.id) === Number(w.id)) cls = "correct";
                            else if (Number(opt.id) === Number(q.chosenId)) cls = "wrong";
                        }
                        return `
                            <button type="button" class="arc-opt-btn ${cls}" data-arc-sopt="${opt.id}" ${(silAnswered || isElim) ? "disabled" : ""}>
                                <span>${esc(shortWeaponTitle(opt))}</span>
                                <span style="font-family:var(--font-mono); font-size:10px; color:#94a3b8;">#${String(opt.id).padStart(3, "0")}</span>
                            </button>
                        `;
                    }).join("")}
                </div>
                ${silAnswered ? `
                    <div class="arc-reveal-card ${isCorrect ? "" : "wrong"}">
                        <div style="flex:1; min-width:220px; display:flex; flex-direction:column; gap:5px;">
                            <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15.5px; font-weight:700; color:${isCorrect ? "#6ee7b7" : "#fda4af"};">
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

        bindAudienceControls(applySilAudienceHelp);
        body.querySelectorAll("[data-sdiff]").forEach((b) => {
            b.addEventListener("click", () => {
                silDiff = b.dataset.sdiff === "hard" ? "hard" : "easy";
                silStreak = 0;
                nextSilhouetteQuestion(true);
            });
        });
        document.getElementById("arcSilPoolToggle").addEventListener("click", () => {
            silOnlyTransp = !silOnlyTransp;
            silRecent = [];
            nextSilhouetteQuestion(false);
        });
        document.getElementById("arcSilSkipBtn").addEventListener("click", () => {
            silStreak = 0;
            nextSilhouetteQuestion(false);
        });
        const openBtn = document.getElementById("arcSilOpenDossierBtn");
        if (openBtn) openBtn.addEventListener("click", () => {
            if (typeof window.__elmoOpenWeaponById === "function") window.__elmoOpenWeaponById(w.id, true, true);
        });
        const nextBtn = document.getElementById("arcSilNextBtn");
        if (nextBtn) nextBtn.addEventListener("click", () => nextSilhouetteQuestion(false));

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
                    ElmoAudienceEngine.setRefereeMood(silRef, silStreak >= 5 ? "win" : "streak");
                    recordAch("quiz_weapon_streak", silStreak);
                    recordAch("arcade_total_correct", 1);
                    if (silStreak > 0 && silStreak % 5 === 0) {
                        claimDailyReward(`Soi Bóng Vũ Khí chuỗi ${silStreak}`);
                    }
                } else {
                    silStreak = 0;
                    playMiniTone(false);
                    ElmoAudienceEngine.setRefereeMood(silRef, "lose");
                }
                renderSilhouetteQuiz();
            });
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 3: 💻 HACK TERMINAL ROBCO (4 CẤP FALLOUT 4: NOVICE / ADVANCED / EXPERT / MASTER)
    // =========================================================================
    function calcLikeness(a, b) {
        let m = 0;
        for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
            if (a[i] === b[i]) m += 1;
        }
        return m;
    }

    function initHackGame() {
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
        if (hackHelpUsed || !hackState || hackState.status !== "playing") return;
        hackHelpUsed = true;
        const hs = hackState;
        const help = ElmoAudienceEngine.summonAudience();
        const gid = help.group.id;
        let note = "";

        if (gid === "hacker") {
            const rm = removeHackDuds(hs, 2);
            const pos = Math.floor(Math.random() * hs.answer.length);
            hs.logs.push(`> [${help.name}] Quét xóa ${rm} từ giả · Ký tự #${pos + 1} = '${hs.answer[pos]}'`);
            note = `Xóa ${rm} từ giả & lộ ký tự #${pos + 1} là "${hs.answer[pos]}"`;
        } else if (gid === "sniper") {
            const liveWords = [];
            hs.rows.forEach((rw) => rw.tokens.forEach((x) => { if (x.type === "word" && !x.used) liveWords.push(x); }));
            const ansTok = liveWords.find((x) => x.text === hs.answer);
            const decoy = pickOne(liveWords.filter((x) => x.text !== hs.answer));
            if (ansTok) ansTok.marked = true;
            if (decoy) decoy.marked = true;
            hs.logs.push(`> [${help.name}] Đánh dấu vàng 2 ứng viên mật khẩu (chắc chắn có đáp án thật)!`);
            note = "Đánh dấu sáng 2 từ khóa (1 trong 2 là mật khẩu thật!)";
        } else if (gid === "cafe") {
            hs.attempts = hs.attempts < 4 ? 4 : 5;
            const rm = removeHackDuds(hs, 1);
            hs.logs.push(`> [${help.name}] Tiếp sức hồi ${hs.attempts} lượt thử + xóa ${rm} từ giả!`);
            note = `Hồi ${hs.attempts} lượt thử & xóa ${rm} từ giả`;
        } else if (gid === "assault") {
            const rm = removeHackDuds(hs, 3);
            hs.logs.push(`> [${help.name}] Nổ tung ${rm} từ giả khỏi màn hình!`);
            note = `Thổi bay ${rm} từ giả cùng lúc`;
        } else if (gid === "idol" || gid === "comedy") {
            hs.attempts = Math.min(5, hs.attempts + 1);
            const rm = removeHackDuds(hs, 2);
            hs.logs.push(`> [${help.name}] +1 lượt thử (${hs.attempts}) & xóa ${rm} từ giả!`);
            note = `+1 lượt thử & xóa ${rm} từ giả`;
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
            note = `Chém ${rm} từ giả${brk ? " & kích hoạt cụm ngoặc thưởng" : ""}`;
        } else {
            const rm = removeHackDuds(hs, 1);
            const firstCh = hs.answer[0], lastCh = hs.answer[hs.answer.length - 1];
            hs.logs.push(`> [${help.name}] Mật khẩu bắt đầu '${firstCh}', kết thúc '${lastCh}' (+xóa ${rm} từ giả)!`);
            note = `Lộ chữ đầu "${firstCh}" & chữ cuối "${lastCh}" + xóa ${rm} từ giả`;
        }
        help.effectNote = note;
        hackLastHelp = help;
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
                <span>💻 <strong>${esc(hs.diffLabel)}</strong> · Thắng nhận ngay thưởng hằng ngày!</span>
                <div class="arc-diff-bar">
                    <button type="button" class="arc-diff-btn ${hackDiff === "novice" ? "active" : ""}" data-hdiff="novice">Novice</button>
                    <button type="button" class="arc-diff-btn ${hackDiff === "advanced" ? "active" : ""}" data-hdiff="advanced">Advanced</button>
                    <button type="button" class="arc-diff-btn ${hackDiff === "expert" ? "active" : ""}" data-hdiff="expert">Expert</button>
                    <button type="button" class="arc-diff-btn ${hackDiff === "master" ? "active" : ""}" data-hdiff="master">🔥 Master</button>
                    <button type="button" class="g-mini-btn" id="arcHackResetBtn">↻ Mới</button>
                </div>
            </div>
            ${ElmoAudienceEngine.renderStripHtml(hackRef, hackHelpUsed, hackLastHelp, showGroupsDrawer, hs.status === "playing")}
            <div class="arc-crt">
                <div class="arc-crt-top">
                    <span class="arc-crt-brand">
                        <img class="arc-crt-vb" src="assets/arcade/icon_robco_vaultboy.webp" alt="RobCo Hacker" decoding="async">
                        <span>ROBCO INDUSTRIES (TM) TERMLINK · ${hs.diffKey.toUpperCase()}</span>
                    </span>
                    <span>ATTEMPTS: <strong style="color:${hs.attempts <= 1 ? "#fbbf24" : "#6ee7b7"}; font-size:14.5px;">${hs.attempts}</strong> [ ${blocks} ]</span>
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

        bindAudienceControls(applyHackAudienceHelp);
        body.querySelectorAll("[data-hdiff]").forEach((b) => {
            b.addEventListener("click", () => {
                hackDiff = b.dataset.hdiff || "advanced";
                initHackGame();
            });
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
                    } else if (removeHackDuds(hs, 1) > 0) {
                        hs.logs.push(`> ${tk.text} → Dud removed.`);
                    } else {
                        hs.attempts = 4;
                        hs.logs.push(`> ${tk.text} → Allowance replenished!`);
                    }
                    playMiniTone(true);
                    renderHackGame();
                    return;
                }

                const like = calcLikeness(tk.text, hs.answer);
                if (tk.text === hs.answer) {
                    hs.status = "won";
                    hs.logs.push(`> ${tk.text}`, `> EXACT MATCH! ACCESS GRANTED!`);
                    playMiniTone(true);
                    ElmoAudienceEngine.setRefereeMood(hackRef, "win");
                    recordAch("hack_win", { master: hs.diffKey === "master" || hs.diffKey === "expert", difficulty: hs.wordLen });
                    recordAch("arcade_total_correct", 1);
                    claimDailyReward(`Hack RobCo (${hs.diffKey.toUpperCase()})`);
                } else {
                    hs.attempts -= 1;
                    hs.logs.push(`> ${tk.text}`, `> ENTRY DENIED. LIKENESS = ${like}/${hs.answer.length}`);
                    playMiniTone(false);
                    if (hs.attempts <= 0) {
                        hs.status = "locked";
                        hs.logs.push("> INIT LOCKOUT... PLEASE CONTACT ADMINISTRATOR.");
                        ElmoAudienceEngine.setRefereeMood(hackRef, "lose");
                    }
                }
                renderHackGame();
            });
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 4: 🃏 LẬT THẺ KÝ ỨC CHIBI (DỄ 3×4 / CHUẨN 4×4 / MASTER 6×4)
    // =========================================================================
    function initMemoryGame() {
        if (memLockTimer) { clearTimeout(memLockTimer); memLockTimer = null; }
        if (memPeekTimer) { clearTimeout(memPeekTimer); memPeekTimer = null; }
        stopAllAudioClean();
        const cfgMap = {
            easy:   { pairs: 6,  cols: 4, label: "Dễ (3×4 · 6 cặp)",    tier: "easy" },
            normal: { pairs: 8,  cols: 4, label: "Chuẩn (4×4 · 8 cặp)", tier: "normal" },
            master: { pairs: 12, cols: 6, label: "Master (6×4 · 12 cặp)", tier: "hard" },
        };
        const cfg = cfgMap[memDiff] || cfgMap.normal;
        memRef = ElmoAudienceEngine.pickReferee(cfg.tier);
        memHelpUsed = false;
        memLastHelp = null;

        const voicedLocal = shuffle(MEMORY_CHIBI_DOLLS.filter((d) => isLocalAsset(d.voice_url) || isLocalAsset(d.greeting_voice_url)));
        const others = shuffle(MEMORY_CHIBI_DOLLS.filter((d) => !isLocalAsset(d.voice_url) && !isLocalAsset(d.greeting_voice_url)));
        const chosen = [...voicedLocal.slice(0, Math.min(6, cfg.pairs)), ...others].slice(0, cfg.pairs);
        const deck = shuffle([...chosen, ...chosen].map((d, idx) => ({
            uid: idx,
            dollId: d.id,
            name: d.name,
            chibi: pickLocalChibi(d),
            voiceUrl: getDollVoiceUrl(d, true),
            flipped: false,
            matched: false,
            peeking: false,
        })));
        memState = {
            diffKey: memDiff,
            pairsTotal: cfg.pairs,
            cols: cfg.cols,
            label: cfg.label,
            deck,
            openUids: [],
            moves: 0,
            matchedPairs: 0,
            locked: false,
            done: false,
        };
        renderMemoryGame();
    }

    function applyMemAudienceHelp() {
        if (memHelpUsed || !memState || memState.done || memState.locked) return;
        memHelpUsed = true;
        const ms = memState;
        const help = ElmoAudienceEngine.summonAudience();
        const gid = help.group.id;

        // Tìm 1 cặp chưa ghép
        const unmatched = ms.deck.filter((c) => !c.matched && !c.flipped);
        const byDoll = {};
        unmatched.forEach((c) => { (byDoll[c.dollId] = byDoll[c.dollId] || []).push(c); });
        const fullPairs = Object.values(byDoll).filter((arr) => arr.length >= 2);
        const targetPair = pickOne(fullPairs);

        if ((gid === "assault" || gid === "blade") && targetPair) {
            targetPair[0].flipped = true; targetPair[0].matched = true;
            targetPair[1].flipped = true; targetPair[1].matched = true;
            ms.matchedPairs += 1;
            help.effectNote = `Ghép thành công ngay cặp ${targetPair[0].name}!`;
            if (ms.matchedPairs >= ms.pairsTotal) {
                ms.done = true;
                ElmoAudienceEngine.setRefereeMood(memRef, "win");
                if (ms.diffKey === "normal") recordAch("memory_win", { moves: ms.moves });
                claimDailyReward(`Lật Thẻ Chibi (${ms.label})`);
            }
            memLastHelp = help;
            renderMemoryGame();
            return;
        }

        const toPeek = [];
        if (targetPair) toPeek.push(targetPair[0], targetPair[1]);
        if (gid === "idol") {
            const extra = shuffle(unmatched.filter((c) => !toPeek.includes(c))).slice(0, 2);
            toPeek.push(...extra);
        }
        if (gid === "cafe") {
            ms.moves = Math.max(0, ms.moves - 2);
        }
        toPeek.forEach((c) => { c.peeking = true; });
        help.effectNote = gid === "cafe"
            ? `Giảm -2 lượt lật & hé lộ cặp ${targetPair ? targetPair[0].name : "thẻ"} trong 2.2s`
            : `Soi sáng ${toPeek.length} thẻ (${targetPair ? `có cặp ${targetPair[0].name}` : "ngẫu nhiên"}) trong 2.3s!`;
        memLastHelp = help;
        renderMemoryGame();
        if (memPeekTimer) clearTimeout(memPeekTimer);
        memPeekTimer = setTimeout(() => {
            memPeekTimer = null;
            if (!memState) return;
            memState.deck.forEach((c) => { c.peeking = false; });
            if (activeMode === "memory") renderMemoryGame();
        }, 2300);
    }

    function renderMemoryGame() {
        const body = document.getElementById("arcadeBody");
        if (!body) return;
        if (!memState) { initMemoryGame(); return; }
        const ms = memState;
        const bestTxt = dailyState.bestMem > 0 ? `${dailyState.bestMem} lượt` : "—";

        body.innerHTML = `
            <div class="arc-stat-strip">
                <span>🃏 Lượt: <strong style="color:#fde047;">${ms.moves}</strong> · Ghép: <strong style="color:#6ee7b7;">${ms.matchedPairs}/${ms.pairsTotal}</strong> · Kỷ lục 4×4: <strong style="color:#7dd3fc;">${bestTxt}</strong></span>
                <div class="arc-diff-bar">
                    <button type="button" class="arc-diff-btn ${memDiff === "easy" ? "active" : ""}" data-mdiff="easy">Dễ 3×4</button>
                    <button type="button" class="arc-diff-btn ${memDiff === "normal" ? "active" : ""}" data-mdiff="normal">Chuẩn 4×4</button>
                    <button type="button" class="arc-diff-btn ${memDiff === "master" ? "active" : ""}" data-mdiff="master">🔥 Master 6×4</button>
                    <button type="button" class="g-mini-btn" id="arcMemResetBtn">↻ Trộn</button>
                </div>
            </div>
            ${ElmoAudienceEngine.renderStripHtml(memRef, memHelpUsed, memLastHelp, showGroupsDrawer, !ms.done && !ms.locked)}
            ${ms.done ? `
                <div class="arc-reveal-card" style="justify-content:space-between;">
                    <div>
                        <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:16px; font-weight:700; color:#fde047;">
                            🎉 HOÀN THÀNH ${esc(ms.label.toUpperCase())} TRONG ${ms.moves} LƯỢT!
                        </div>
                        <div style="font-size:12px; color:#cbd5e1;">
                            ${ms.diffKey === "normal" && ms.moves < 14 ? "🌟 Siêu trí nhớ dưới 14 lượt — Đã kích hoạt Thành Tựu #213!" : "Mẹo: Ghép xong bản Chuẩn 4×4 dưới 14 lượt để mở khóa Thành Tựu #213!"}
                        </div>
                    </div>
                    <button type="button" class="g-btn accent" id="arcMemAgainBtn">▶ Chơi bàn mới</button>
                </div>
            ` : ""}
            <div class="arc-mem-grid ${ms.cols === 6 ? "cols-6" : ""}">
                ${ms.deck.map((card) => `
                    <button type="button" class="arc-mem-card ${card.flipped ? "flipped" : ""} ${card.matched ? "matched" : ""} ${card.peeking ? "peeking" : ""}" data-mem-uid="${card.uid}" ${(card.flipped || card.matched || ms.locked) ? "disabled" : ""} aria-label="Thẻ Chibi">
                        <div class="arc-mem-inner">
                            <div class="arc-mem-face arc-mem-back">
                                ELMO
                                <span>${ms.pairsTotal * 2} THẺ</span>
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

        bindAudienceControls(applyMemAudienceHelp);
        body.querySelectorAll("[data-mdiff]").forEach((b) => {
            b.addEventListener("click", () => {
                memDiff = b.dataset.mdiff || "normal";
                initMemoryGame();
            });
        });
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
                            if (ms.diffKey === "normal") {
                                if (!dailyState.bestMem || ms.moves < dailyState.bestMem) {
                                    dailyState.bestMem = ms.moves;
                                    saveDailyState(dailyState);
                                }
                                recordAch("memory_win", { moves: ms.moves });
                            }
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
                            if (activeMode === "memory") renderMemoryGame();
                        }, 680);
                    }
                } else {
                    renderMemoryGame();
                }
            });
        });
    }

    // =========================================================================
    // CHẾ ĐỘ 5: 🔢 ELMO 2048 (CẢM HỨNG CHOCOMBINATION IOP WIKI — 3 ĐỘ KHÓ)
    // =========================================================================
    function get2048TileMeta(val) {
        if (TILE_2048_META[val]) return TILE_2048_META[val];
        return {
            rank: `💍 ${val}`,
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
                if (v < 0) continue; // Crate obstacle
                if (c < 3 && board[r][c + 1] === v) return true;
                if (r < 3 && board[r + 1][c] === v) return true;
            }
        }
        return false;
    }

    function slideLineWithObstacles(line) {
        // Chia mảng theo chướng ngại (-1: 🔒 Hòm Đạn) để không trượt/gộp xuyên qua hòm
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
        const tier = g2048Diff === "easy" ? "easy" : (g2048Diff === "hard" ? "hard" : "normal");
        g2048Ref = ElmoAudienceEngine.pickReferee(tier);
        g2048HelpUsed = false;
        g2048LastHelp = null;
        const board = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        if (g2048Diff === "hard") {
            const cratePos = pickOne([[1, 1], [1, 2], [2, 1], [2, 2]]);
            board[cratePos[0]][cratePos[1]] = -1; // 🔒 Hòm Đạn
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
            for (let c = 0; c < 4; c += 1) {
                if (board[r][c] > initMax) initMax = board[r][c];
            }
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
        let mx = 0;
        let hasCrate = false;
        let cratePos = null;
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
            notify("🔓 Ghép đạt 256 (V6) — 🔒 Hòm Đạn đã tự mở khóa thành ô thưởng 32 (5★)!");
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
            notify("💍 KỲ TÍCH ELMO 2048! Đã hợp thành Nhẫn Thệ Ước 2048 (có thể tiếp tục cày điểm cao)!");
        }
        if (!has2048Moves(g2048.board)) {
            g2048.over = true;
            ElmoAudienceEngine.setRefereeMood(g2048Ref, mx >= 512 ? "win" : "lose");
        }
    }

    function move2048(dir) {
        if (!g2048 || g2048.over) return;
        const b = g2048.board;
        let anyMoved = false;
        let totalGained = 0;

        for (let i = 0; i < 4; i += 1) {
            let line = [];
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
        if (g2048HelpUsed || !g2048 || g2048.over) return;
        g2048HelpUsed = true;
        const b = g2048.board;
        const help = ElmoAudienceEngine.summonAudience();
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

        if ((gid === "assault" || gid === "comedy") && crateCell) {
            b[crateCell[0]][crateCell[1]] = 32;
            g2048.crateUnlocked = true;
            note = "ĐẬP VỠ 🔒 Hòm Đạn thành ô thưởng 32 (5★)!";
        } else if (gid === "sniper" || gid === "idol") {
            const mid = cells.filter((x) => x.v <= 256).pop() || cells[cells.length - 1];
            if (mid) {
                b[mid.r][mid.c] = mid.v * 2;
                g2048.score += mid.v * 2;
                note = `Nâng cấp trực tiếp ô ${mid.v} ➔ ${mid.v * 2}!`;
            }
        } else if (gid === "eccentric") {
            // Hợp nhất 2 ô giống nhau cao nhất ở bất kỳ đâu trên bàn
            const byV = {};
            cells.forEach((x) => { (byV[x.v] = byV[x.v] || []).push(x); });
            const pairVals = Object.keys(byV).map(Number).filter((v) => byV[v].length >= 2).sort((a, z) => z - a);
            if (pairVals.length) {
                const pv = pairVals[0];
                const [c1, c2] = byV[pv];
                b[c1.r][c1.c] = pv * 2;
                b[c2.r][c2.c] = 0;
                g2048.score += pv * 2;
                note = `Phép thuật hợp nhất từ xa 2 ô ${pv} ➔ ${pv * 2}!`;
            } else if (cells.length) {
                const t = cells[cells.length - 1];
                b[t.r][t.c] = t.v * 2;
                note = `Thăng cấp tức thì ô ${t.v} ➔ ${t.v * 2}!`;
            }
        } else if (gid === "cafe" || gid === "comedy") {
            // Biến 1 ô nhỏ nhất thành giống ô kề cạnh để ghép ngay
            let upgraded = false;
            for (let i = 0; i < cells.length && !upgraded; i += 1) {
                const cur = cells[i];
                const nbs = [[cur.r - 1, cur.c], [cur.r + 1, cur.c], [cur.r, cur.c - 1], [cur.r, cur.c + 1]]
                    .filter(([rr, cc]) => rr >= 0 && rr < 4 && cc >= 0 && cc < 4 && b[rr][cc] > cur.v && b[rr][cc] <= 128);
                if (nbs.length) {
                    const [nr, nc] = nbs[0];
                    b[cur.r][cur.c] = b[nr][nc];
                    note = `Chuyển hóa ô ${cur.v} ➔ ${b[nr][nc]} để sẵn sàng ghép combo!`;
                    upgraded = true;
                }
            }
            if (!upgraded && cells.length) {
                const rm = cells[0];
                b[rm.r][rm.c] = 0;
                note = `Dọn sạch ô rác ${rm.v} giải phóng chỗ trống!`;
            }
        } else {
            // hacker / blade / assault (no crate): dọn 2–3 ô nhỏ nhất
            const nDel = gid === "assault" ? Math.min(3, Math.max(1, cells.length - 2)) : Math.min(2, Math.max(1, cells.length - 2));
            const dropped = cells.slice(0, nDel);
            dropped.forEach((x) => { b[x.r][x.c] = 0; });
            note = `Dọn sạch ${dropped.length} ô nhỏ nhất (${dropped.map((x) => x.v).join(", ")}) giải phóng lưới!`;
        }
        help.effectNote = note || "Tiếp sức dọn lưới thành công!";
        g2048LastHelp = help;
        sync2048Milestones();
        render2048Game();
    }

    function render2048Game() {
        const body = document.getElementById("arcadeBody");
        if (!body) return;
        if (!g2048) { init2048Game(); return; }
        const st = g2048;

        body.innerHTML = `
            <div class="arc-stat-strip">
                <span>🔢 <strong>Elmo 2048</strong> · Đạt mốc <strong style="color:#fde047;">512 (x5)</strong> nhận thưởng hằng ngày!</span>
                <div class="arc-diff-bar">
                    <button type="button" class="arc-diff-btn ${g2048Diff === "easy" ? "active" : ""}" data-2048diff="easy">Dễ (2×16)</button>
                    <button type="button" class="arc-diff-btn ${g2048Diff === "normal" ? "active" : ""}" data-2048diff="normal">Chuẩn</button>
                    <button type="button" class="arc-diff-btn ${g2048Diff === "hard" ? "active" : ""}" data-2048diff="hard">🔒 Khó (Hòm Đạn)</button>
                    <button type="button" class="g-mini-btn" id="arc2048ResetBtn">↻ Ván mới</button>
                </div>
            </div>
            ${ElmoAudienceEngine.renderStripHtml(g2048Ref, g2048HelpUsed, g2048LastHelp, showGroupsDrawer, !st.over)}
            <div class="arc-stage-box">
                <div class="arc-2048-wrap">
                    <div class="arc-2048-scores">
                        <div class="arc-2048-kpi"><span>ĐIỂM HIỆN TẠI</span><strong>${st.score.toLocaleString("vi-VN")}</strong></div>
                        <div class="arc-2048-kpi"><span>MỐC CAO NHẤT</span><strong style="color:#6ee7b7;">${st.maxTile}</strong></div>
                        <div class="arc-2048-kpi"><span>KỶ LỤC ĐIỂM</span><strong style="color:#7dd3fc;">${dailyState.best2048.toLocaleString("vi-VN")}</strong></div>
                    </div>
                    ${st.over ? `
                        <div class="arc-reveal-card ${st.maxTile >= 512 ? "" : "wrong"}" style="width:min(440px,100%); justify-content:space-between;">
                            <div>
                                <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15px; font-weight:700; color:${st.maxTile >= 512 ? "#fde047" : "#fda4af"};">
                                    ${st.maxTile >= 512 ? `🏆 HẾT NƯỚC — ĐẠT MỐC ${st.maxTile} (${st.score} ĐIỂM)!` : `🔒 HẾT NƯỚC ĐI — MỐC CAO NHẤT: ${st.maxTile}`}
                                </div>
                            </div>
                            <button type="button" class="g-btn accent" id="arc2048OverAgainBtn">▶ Chơi lại</button>
                        </div>
                    ` : ""}
                    <div class="arc-2048-board" id="arc2048Board" aria-label="Bàn cờ Elmo 2048 — Vuốt 4 hướng hoặc dùng phím mũi tên">
                        ${st.board.map((row) => row.map((v) => {
                            if (v === 0) return `<div class="arc-2048-cell"></div>`;
                            if (v === -1) {
                                return `
                                    <div class="arc-2048-cell">
                                        <div class="arc-2048-tile crate" title="Ô chướng ngại Hòm Đạn — mở tự động khi ghép đạt 256 hoặc gọi nhóm Đột Kích phá vỡ!">
                                            <img src="assets/arcade/icon_crate_lock.webp" alt="Hòm Đạn Khóa" decoding="async">
                                            <span class="arc-2048-rank" style="color:#fecaca;">🔒 Hòm 256</span>
                                        </div>
                                    </div>
                                `;
                            }
                            const m = get2048TileMeta(v);
                            return `
                                <div class="arc-2048-cell">
                                    <div class="arc-2048-tile" style="background:${m.bg}; border-color:${m.bd}; color:${m.fg};">
                                        <img src="${esc(m.icon)}" alt="${esc(m.label)}" decoding="async">
                                        <span class="arc-2048-num">${v}</span>
                                        <span class="arc-2048-rank">${esc(m.rank)}</span>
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
                    <div class="arc-2048-legend">
                        <span>PC: Phím mũi tên / WASD · Mobile: Vuốt 4 hướng trên bàn cờ hoặc bấm nút mũi tên</span>
                    </div>
                </div>
            </div>
        `;

        bindAudienceControls(apply2048AudienceHelp);
        body.querySelectorAll("[data-2048diff]").forEach((b) => {
            b.addEventListener("click", () => {
                g2048Diff = b.getAttribute("data-2048diff") || "normal";
                init2048Game();
            });
        });
        document.getElementById("arc2048ResetBtn").addEventListener("click", init2048Game);
        const overBtn = document.getElementById("arc2048OverAgainBtn");
        if (overBtn) overBtn.addEventListener("click", init2048Game);
        body.querySelectorAll("[data-2048dir]").forEach((b) => {
            b.addEventListener("click", () => move2048(b.getAttribute("data-2048dir")));
        });

        // Vuốt cảm ứng 4 hướng chuẩn Safari iOS (touch-action: none trên #arc2048Board chống cuộn trang)
        const boardEl = document.getElementById("arc2048Board");
        if (boardEl) {
            let sx = 0, sy = 0, tracking = false;
            boardEl.addEventListener("touchstart", (e) => {
                if (!e.touches || !e.touches.length) return;
                sx = e.touches[0].clientX;
                sy = e.touches[0].clientY;
                tracking = true;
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
    // CHẾ ĐỘ 6: ☕ CAFÉ ZUCCHERO RUSH (CẢM HỨNG ZUCCHERO CAT CAFÉ GFL2 — 3 ĐỘ KHÓ)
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
        hard:   { label: "🔥 Khó (14 đơn · 70s)", goal: 14, timeSec: 70, minLen: 2, maxLen: 3, drainPerSec: 5.2, tier: "hard" },
    };

    const CAFE_VIP_EGGS = [
        {
            id: "speaker:persica",
            name: "Persica (VIP)",
            badge: "☕ Combo 3 Cà Phê Đen",
            order: ["coffee", "coffee", "coffee"],
            say: "3 ly Cà Phê Đen đặc gấp nha Chỉ huy! Pha lẹ chị thưởng thêm +5s & +150đ liền!",
            bonusTime: 5,
            bonusScore: 150,
            fastMsg: "☕ Persica tỉnh ngủ tức thì! Thưởng tốc độ: +5s & +150 điểm!",
        },
        {
            id: "gfl2_makiatto",
            name: "Makiatto (VIP)",
            badge: "🍰 Đơn Bánh Tsundere",
            order: ["coffee", "cake"],
            say: "Đ-đừng hiểu lầm! Tôi chỉ ghé mua cà phê với bánh ngọt thử vị thôi, đồ ngốc!",
            bonusTime: 2,
            bonusScore: 100,
            fastMsg: "🍰 Makiatto đỏ mặt cầm bánh đi: \"C-cũng tạm được...\" (+100đ, +2s)!",
        },
        {
            id: "gfl2_sabrina",
            name: "Sabrina (VIP)",
            badge: "🍨 Tiệc Ngọt Đặc Biệt",
            order: ["cake", "dessert", "gift"],
            say: "Bánh ngọt, kem Sundae và hộp quà tráng miệng~ Ước gì ngày nào cũng ở Café Zucchero!",
            bonusTime: 3,
            bonusScore: 120,
            fastMsg: "🍨 Sabrina mắt sáng rực khen ngon không ngớt! (+120đ, +3s)!",
        },
        {
            id: "gfl2_papasha",
            name: "Papasha (VIP)",
            badge: "🍨 Nói Không Với Đồ Mạnh",
            order: ["dessert", "cake"],
            say: "Đừng pha đồ uống mạnh cho em nha, em chỉ ăn kem lạnh với bánh ngọt thôi~!",
            bonusTime: 2,
            bonusScore: 100,
            fastMsg: "🍨 Papasha mừng rỡ ôm ly kem Sundae! (+100đ, +2s)!",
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
        // 30% tỉ lệ gọi khách Lore Easter Egg (hoặc ép lần đầu để người chơi chắc chắn gặp!)
        const availEggs = CAFE_VIP_EGGS.filter((e) => !usedSet.has(e.id));
        if (availEggs.length && (forceEgg || Math.random() < 0.30)) {
            const egg = pickOne(availEggs);
            const vis = resolveCharacterMeta({ id: egg.id, name: egg.name });
            // Ở chế độ Dễ, vẫn giữ nguyên combo 3 cà phê đặc trưng của Persica, còn Sabrina 2-3 món
            const ord = (cfg.maxLen === 2 && egg.id !== "speaker:persica") ? egg.order.slice(0, 2) : egg.order.slice();
            return {
                uid: Math.random().toString(36).slice(2, 9),
                id: egg.id,
                name: egg.name,
                chibi: vis.chibi,
                say: egg.say,
                badge: egg.badge,
                isVip: true,
                egg,
                order: ord,
                patience: 100,
            };
        }
        const excludeStaff = new Set(["gfl2_springfield", "gfl2_centaureissi", "gfl2_cecilia"]);
        const cands = MEMORY_CHIBI_DOLLS.filter((d) => !usedSet.has(d.id) && !excludeStaff.has(d.id));
        const doll = pickOne(cands.length ? cands : MEMORY_CHIBI_DOLLS);
        const len = cfg.minLen === cfg.maxLen ? cfg.minLen : (Math.random() < 0.45 ? cfg.minLen : cfg.maxLen);
        const order = [];
        for (let i = 0; i < len; i += 1) {
            order.push(pickOne(CAFE_MENU).id);
        }
        return {
            uid: Math.random().toString(36).slice(2, 9),
            id: doll ? doll.id : "gfl2_groza",
            name: doll ? doll.name : "Groza",
            chibi: doll ? pickLocalChibi(doll, true) : "assets/chibis/gfl2_groza.webp",
            say: pickOne(CAFE_REGULAR_QUOTES),
            badge: "",
            isVip: false,
            egg: null,
            order,
            patience: 100,
        };
    }

    function stopCafeTimers() {
        if (cafeTimer) { clearInterval(cafeTimer); cafeTimer = null; }
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
    }

    function startCafeLoop() {
        stopCafeTimers();
        if (!cafeState || cafeState.status !== "playing") return;
        const cfg = CAFE_DIFFS[cafeState.diffKey] || CAFE_DIFFS.normal;
        cafeTimer = setInterval(() => {
            if (activeMode !== "cafe" || !cafeState || cafeState.status !== "playing") {
                stopCafeTimers();
                return;
            }
            const cs = cafeState;
            cs.timeLeft = Math.max(0, Math.round((cs.timeLeft - 0.1) * 10) / 10);
            if (cs.freezeLeft > 0) {
                cs.freezeLeft = Math.max(0, Math.round((cs.freezeLeft - 0.1) * 10) / 10);
            }
            const clk = document.getElementById("cafeClockTxt");
            if (clk) clk.textContent = `${cs.timeLeft.toFixed(1)}s`;
            const fz = document.getElementById("cafeFreezeBadge");
            if (fz) {
                if (cs.freezeLeft > 0) {
                    fz.style.display = "inline-flex";
                    fz.textContent = `❄️ Đóng băng ${cs.freezeLeft.toFixed(1)}s`;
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
                        cs.flashMsg = `😥 ${seat.name} chờ lâu quá đã rời quán! (-1 chuỗi)`;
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
                    if (fill) {
                        fill.classList.remove("warn", "low");
                        fill.classList.add("frozen");
                    }
                });
            }

            if (cs.timeLeft <= 0) {
                finishCafeGame(false);
                return;
            }
            if (seatChanged) renderCafeGame();
        }, 100);
    }

    function finishCafeGame(won) {
        if (!cafeState || cafeState.status !== "playing") return;
        stopCafeTimers();
        cafeState.status = won ? "won" : "lost";
        recordAch("arcade_play", "cafe_zucchero");
        if (cafeState.score > (dailyState.bestCafe || 0)) {
            dailyState.bestCafe = cafeState.score;
            saveDailyState(dailyState);
        }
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
        const cfg = CAFE_DIFFS[cafeDiff] || CAFE_DIFFS.normal;
        cafeRef = ElmoAudienceEngine.pickReferee(cfg.tier);
        cafeHelpUsed = false;
        cafeLastHelp = null;
        const seats = [];
        for (let i = 0; i < 3; i += 1) {
            seats.push(makeCafeGuest(cfg, seats.map((s) => s.id), i === 0));
        }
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
            flashMsg: "☕ Chạm chọn món theo đúng thứ tự 1 → 2 → 3 để tự động giao cho vị khách đang chọn!",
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
            ? `✨ [${viaHelpLabel}] Giao thần tốc đơn cho ${seat.name}!`
            : `✅ Phục vụ chuẩn xác cho ${seat.name}!`;

        if (seat.isVip && seat.egg) {
            const fastBonus = seat.patience >= 45 || Boolean(viaHelpLabel);
            pts += seat.egg.bonusScore;
            if (fastBonus && seat.egg.bonusTime) {
                cs.timeLeft = Math.round((cs.timeLeft + seat.egg.bonusTime) * 10) / 10;
            }
            if (!viaHelpLabel) msg = seat.egg.fastMsg;
        }
        if (cs.nextDouble) {
            pts *= 2;
            cs.nextDouble = false;
            msg += " (×2 Điểm Thần Tượng!)";
        }
        cs.score += pts;
        cs.flashMsg = `${msg} (+${pts}đ · Combo ×${cs.combo})`;
        cs.flashErr = false;
        cs.tray = [];
        cs.staffNote = pickOne(CAFE_STAFF_LINES);
        playMiniTone(true);

        if (cs.served >= cs.goal) {
            finishCafeGame(true);
            return true;
        }
        if (cs.served >= Math.ceil(cs.goal / 2)) {
            ElmoAudienceEngine.setRefereeMood(cafeRef, "streak");
        }
        const others = cs.seats.filter((x, i) => i !== seatIdx && x).map((x) => x.id);
        cs.seats[seatIdx] = makeCafeGuest(cfg, others, false);
        // Tự chuyển trọng tâm sang vị khách đang có thanh kiên nhẫn thấp nhất
        let lowestIdx = 0;
        let lowestPat = 999;
        cs.seats.forEach((s, idx) => {
            if (s && s.patience < lowestPat) { lowestPat = s.patience; lowestIdx = idx; }
        });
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
        if (!cafeState || cafeState.status !== "playing") return;
        const cs = cafeState;
        if (cafeClearTrayTimer) { clearTimeout(cafeClearTrayTimer); cafeClearTrayTimer = null; }
        if (cs.tray.length >= 3) cs.tray = [];
        cs.tray.push(itemId);

        // 1) Kiểm tra khớp hoàn toàn khách đang chọn
        const actSeat = cs.seats[cs.activeSeat];
        if (actSeat && arraysEqual(cs.tray, actSeat.order)) {
            serveCafeSeat(cs.activeSeat);
            if (cs.status === "playing") renderCafeGame();
            return;
        }
        // 2) Nếu trùng khớp hoàn toàn 1 vị khách khác trong quán, tự động giao luôn!
        for (let i = 0; i < cs.seats.length; i += 1) {
            if (i !== cs.activeSeat && cs.seats[i] && arraysEqual(cs.tray, cs.seats[i].order)) {
                serveCafeSeat(i);
                if (cs.status === "playing") renderCafeGame();
                return;
            }
        }
        // 3) Nếu vẫn là tiền tố hợp lệ của khách đang chọn (hoặc bất kỳ khách nào), giữ nguyên chờ món tiếp
        const validForActive = actSeat && isPrefixOf(cs.tray, actSeat.order);
        const validForAnyIdx = cs.seats.findIndex((s) => s && isPrefixOf(cs.tray, s.order));
        if (validForActive) {
            cs.flashMsg = `🍵 Đã đặt ${CAFE_MENU_MAP[itemId].label} lên khay (${cs.tray.length}/${actSeat.order.length})...`;
            cs.flashErr = false;
            renderCafeGame();
            return;
        }
        if (validForAnyIdx >= 0) {
            cs.activeSeat = validForAnyIdx;
            cs.flashMsg = `↪ Khớp đơn của ${cs.seats[validForAnyIdx].name} (${cs.tray.length}/${cs.seats[validForAnyIdx].order.length})...`;
            cs.flashErr = false;
            renderCafeGame();
            return;
        }
        // 4) Sai thứ tự không khớp vị khách nào -> báo nhẹ & dọn khay sau 380ms
        cs.combo = 0;
        cs.flashMsg = `✗ Sai thứ tự món rồi! Đang tự dọn khay để pha lại...`;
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
        if (cafeHelpUsed || !cafeState || cafeState.status !== "playing") return;
        cafeHelpUsed = true;
        const cs = cafeState;
        const help = ElmoAudienceEngine.summonAudience();
        const gid = help.group.id;
        let note = "";

        if (gid === "cafe") {
            cs.seats.forEach((s) => { if (s) s.patience = 100; });
            cs.timeLeft = Math.round((cs.timeLeft + 5) * 10) / 10;
            cs.flashMsg = `☕ [${help.name}] Tiếp sức hồi 100% kiên nhẫn toàn quán & +5 giây!`;
            cs.flashErr = false;
            note = "Hồi đầy 100% thanh kiên nhẫn toàn quán + cộng thêm +5 giây";
        } else if (gid === "hacker" || gid === "sniper") {
            let urgentIdx = 0, minPat = 999;
            cs.seats.forEach((s, idx) => {
                if (s && s.patience < minPat) { minPat = s.patience; urgentIdx = idx; }
            });
            const guestName = cs.seats[urgentIdx] ? cs.seats[urgentIdx].name : "khách";
            serveCafeSeat(urgentIdx, help.name);
            note = `Hoàn thành & giao ngay đơn của khách gấp nhất (${guestName})`;
        } else if (gid === "assault" || gid === "blade") {
            const orderedIdxs = cs.seats
                .map((s, idx) => ({ idx, pat: s ? s.patience : 999 }))
                .sort((a, b) => a.pat - b.pat)
                .slice(0, 2)
                .map((x) => x.idx);
            let doneCount = 0;
            orderedIdxs.forEach((idx) => {
                if (cs.status === "playing" && serveCafeSeat(idx, help.name)) doneCount += 1;
            });
            note = `Tốc hành giao liền ${doneCount} đơn cùng lúc!`;
        } else if (gid === "idol" || gid === "eccentric") {
            cs.freezeLeft = Math.max(cs.freezeLeft, 8);
            cs.nextDouble = true;
            cs.flashMsg = `❄️ [${help.name}] Đóng băng kiên nhẫn toàn quán 8 giây + ×2 điểm đơn tới!`;
            cs.flashErr = false;
            note = "Đóng băng toàn bộ thanh kiên nhẫn trong 8 giây + ×2 điểm đơn kế tiếp";
        } else {
            // comedy: mang bánh ngọt đi nịnh khách +10 giây
            cs.timeLeft = Math.round((cs.timeLeft + 10) * 10) / 10;
            cs.seats.forEach((s) => { if (s) s.patience = Math.min(100, s.patience + 25); });
            cs.flashMsg = `🎂 [${help.name}] Mang bánh ngọt ra nịnh cả quán — cộng ngay +10 giây!`;
            cs.flashErr = false;
            note = "Mang bánh ngọt đi nịnh khách cộng ngay +10 giây (+25% kiên nhẫn)";
        }
        help.effectNote = note;
        cafeLastHelp = help;
        if (cs.status === "playing") renderCafeGame();
    }

    function renderCafeGame() {
        const body = document.getElementById("arcadeBody");
        if (!body) return;
        if (!cafeState) { initCafeGame(); return; }
        const cs = cafeState;
        if (cs.status === "playing" && !cafeTimer) startCafeLoop();
        const cfg = CAFE_DIFFS[cs.diffKey] || CAFE_DIFFS.normal;
        const staffTrio = [
            resolveCharacterMeta({ id: "gfl2_springfield", name: "Springfield" }),
            resolveCharacterMeta({ id: "gfl2_centaureissi", name: "Centaureissi" }),
            resolveCharacterMeta({ id: "gfl2_cecilia", name: "Cecilia" }),
        ];

        body.innerHTML = `
            <div class="arc-stat-strip">
                <span>☕ <strong>Café Zucchero Rush</strong> · Giao đủ <strong>${cs.goal} đơn</strong> nhận ngay thưởng hằng ngày!</span>
                <div class="arc-diff-bar">
                    <button type="button" class="arc-diff-btn ${cafeDiff === "easy" ? "active" : ""}" data-cdiff="easy">Dễ (6 đơn)</button>
                    <button type="button" class="arc-diff-btn ${cafeDiff === "normal" ? "active" : ""}" data-cdiff="normal">Chuẩn (10 đơn)</button>
                    <button type="button" class="arc-diff-btn ${cafeDiff === "hard" ? "active" : ""}" data-cdiff="hard">🔥 Khó (14 đơn)</button>
                    <button type="button" class="g-mini-btn" id="arcCafeResetBtn">↻ Ván mới</button>
                </div>
            </div>
            ${ElmoAudienceEngine.renderStripHtml(cafeRef, cafeHelpUsed, cafeLastHelp, showGroupsDrawer, cs.status === "playing")}
            <div class="arc-cafe-stage">
                <div class="arc-cafe-top">
                    <div class="arc-cafe-staff">
                        <div class="arc-cafe-staff-avas" title="Bộ ba bếp trưởng Café Zucchero: Springfield · Centaureissi · Cecilia">
                            ${staffTrio.map((st) => `<img src="${esc(st.chibi)}" alt="${esc(st.name)}" decoding="async">`).join("")}
                        </div>
                        <div class="arc-cafe-staff-note">${esc(cs.staffNote)}</div>
                    </div>
                    <div class="arc-cafe-kpis">
                        <div class="arc-cafe-kpi">⏱ <strong id="cafeClockTxt">${cs.timeLeft.toFixed(1)}s</strong></div>
                        <div class="arc-cafe-kpi">🍽️ <strong style="color:#6ee7b7;">${cs.served}/${cs.goal}</strong></div>
                        <div class="arc-cafe-kpi">⭐ <strong style="color:#7dd3fc;">${cs.score}</strong></div>
                        <div class="arc-cafe-kpi freeze" id="cafeFreezeBadge" style="display:${cs.freezeLeft > 0 ? "inline-flex" : "none"};">❄️ Đóng băng ${cs.freezeLeft.toFixed(1)}s</div>
                        ${cs.nextDouble ? `<div class="arc-cafe-kpi" style="border-color:#f472b6; color:#fbcfe8;">×2 ĐƠN TỚI</div>` : ""}
                    </div>
                </div>

                ${cs.status !== "playing" ? `
                    <div class="arc-reveal-card ${cs.status === "won" ? "" : "wrong"}" style="justify-content:space-between;">
                        <div>
                            <div style="font-family:'Chakra Petch',var(--font-ui),sans-serif; font-size:15.5px; font-weight:700; color:${cs.status === "won" ? "#6ee7b7" : "#fda4af"};">
                                ${cs.status === "won"
                                    ? `🏆 HOÀN THÀNH CA CAFÉ ZUCCHERO! Đã giao ${cs.served}/${cs.goal} đơn · ${cs.score} điểm (Kỷ lục: ${dailyState.bestCafe || cs.score}đ)`
                                    : `⏱ HẾT GIỜ CA PHỤC VỤ! Đã giao ${cs.served}/${cs.goal} đơn · ${cs.score} điểm`}
                            </div>
                        </div>
                        <button type="button" class="g-btn accent" id="arcCafeAgainBtn">▶ Mở ca mới</button>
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
                                        <div class="arc-cafe-guest-name">${isAct ? "👉 " : ""}${esc(seat.name)}</div>
                                        ${seat.badge ? `<span class="arc-cafe-vip-tag">${esc(seat.badge)}</span>` : `<span style="font-family:var(--font-mono); font-size:9.5px; color:#94a3b8;">Bàn #${idx + 1} · ${seat.order.length} món</span>`}
                                    </div>
                                </div>
                                <div class="arc-cafe-guest-say">"${esc(seat.say)}"</div>
                                <div class="arc-cafe-order-row" title="Chọn đúng thứ tự món 1 → ${seat.order.length}">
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
                        <div class="arc-cafe-tray-acts">
                            <button type="button" class="g-mini-btn" id="arcCafeClearTrayBtn" ${(cs.status !== "playing" || !cs.tray.length) ? "disabled" : ""}>🗑️ Dọn khay</button>
                        </div>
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

        bindAudienceControls(applyCafeAudienceHelp);
        body.querySelectorAll("[data-cdiff]").forEach((b) => {
            b.addEventListener("click", () => {
                cafeDiff = b.getAttribute("data-cdiff") || "normal";
                initCafeGame();
            });
        });
        document.getElementById("arcCafeResetBtn").addEventListener("click", initCafeGame);
        const againBtn = document.getElementById("arcCafeAgainBtn");
        if (againBtn) againBtn.addEventListener("click", initCafeGame);
        const clrBtn = document.getElementById("arcCafeClearTrayBtn");
        if (clrBtn) clrBtn.addEventListener("click", () => {
            if (!cafeState || cafeState.status !== "playing") return;
            cafeState.tray = [];
            cafeState.flashMsg = "🧹 Đã dọn sạch khay pha chế!";
            cafeState.flashErr = false;
            renderCafeGame();
        });
        body.querySelectorAll("[data-cafe-seat]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (!cafeState || cafeState.status !== "playing") return;
                const idx = Number(btn.getAttribute("data-cafe-seat"));
                if (idx >= 0 && idx < cafeState.seats.length && idx !== cafeState.activeSeat) {
                    cafeState.activeSeat = idx;
                    cafeState.tray = [];
                    renderCafeGame();
                }
            });
        });
        body.querySelectorAll("[data-cafe-item]").forEach((btn) => {
            btn.addEventListener("click", () => {
                pickCafeIngredient(btn.getAttribute("data-cafe-item"));
            });
        });
    }

    function renderActiveMode() {
        syncDailyPill();
        if (activeMode === "voice") renderVoiceQuiz();
        else if (activeMode === "silhouette") renderSilhouetteQuiz();
        else if (activeMode === "hack") renderHackGame();
        else if (activeMode === "memory") renderMemoryGame();
        else if (activeMode === "cafe") renderCafeGame();
        else render2048Game();
    }

    function openArcadeModal(mode) {
        ensureUiInjected();
        if (mode && ["voice", "silhouette", "hack", "memory", "2048", "cafe"].includes(mode)) activeMode = mode;
        showGroupsDrawer = false;
        syncModeTabs();
        renderActiveMode();
        const modal = document.getElementById("arcadeModal");
        if (modal) modal.classList.add("open");
    }

    function closeArcadeModal() {
        clearAllArcadeTimers();
        stopAllAudioClean();
        const modal = document.getElementById("arcadeModal");
        if (modal) modal.classList.remove("open");
    }

    window.__elmoOpenArcade = openArcadeModal;
    window.__elmoCloseArcade = closeArcadeModal;
})();
