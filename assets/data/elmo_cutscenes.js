/* ============================================================================
 * ELMO ARMORY V3.6.2 — 12 SPECIAL CUTSCENES SỐNG ĐỘNG, TƯƠNG TÁC & CHỐNG NHÀM
 * File mô-đun rời: assets/data/elmo_cutscenes.js
 * - 100% ảnh PNG/WebP chính chủ (iopwiki.com, fallout.fandom.com & FO4) — CẤM tự vẽ SVG!
 * - Cooldown thông minh 120s cho các cảnh tự động để không gây phiền
 * - 3–4 câu thoại ngẫu nhiên mỗi cảnh + tương tác bấm trực tiếp (Dinergate +1 Mảnh,
 *   6 Robot Wattz +2 Mảnh & voice gốc FO4, Doro pháo giấy, Mechty đổi thoại, Basti mìn!)
 * - Xuất danh mục cho 🎬 Rạp Cutscene bên trong Modal Thành Tựu
 * ============================================================================ */
(function () {
    "use strict";

    const STORAGE_KEY = "elmo_cutscenes_en_v1";
    const SEEN_STORAGE_KEY = "elmo_cutscenes_seen_v1";
    const AUTO_COOLDOWN_MS = 120000; // 120s cooldown chống phiền cho kích hoạt tự động

    const ASSETS = {
        klukaiSpeedStar: "assets/cutscenes/klukai_speed_star.webp",
        klukaiChibi: "assets/chibis/gfl2_klukai.webp",
        dinergateLead: "assets/cutscenes/dinergate_lead.webp",
        dinergateMini: "assets/cutscenes/dinergate_mini.png",
        dinergateBanana: "assets/cutscenes/dinergate_banana.webp",
        doro: "assets/chibis/doll_doro.webp",
        mechtyChibi: "assets/chibis/gfl2_mechty.webp",
        mechtyCat: "assets/cutscenes/mechty_catcafe.webp",
        miniNuke: "assets/cutscenes/fo4_mini_nuke.webp",
        voymastinaLogo: "assets/cutscenes/voymastina_logo.webp",
        hide404Logo: "assets/cutscenes/hide404_logo.webp",
        levaChibi: "assets/chibis/gfl2_leva.webp",
        lennaChibi: "assets/chibis/doll_lenna.webp",
        bastiCutieMine: "assets/cutscenes/basti_cutie_mine.webp",
        bastiChibi: "assets/chibis/gfl2_basti.webp",
        maylingChibi: "assets/chibis/speaker_mayling.webp",
        wrench: "assets/cutscenes/fo4_wrench.webp",
        wine: "assets/cutscenes/fo4_wine.webp",
        // V3.6 — 3 Special Cutscenes mới (100% ảnh thật, CẤM SVG)
        ursulaSprite: "assets/cutscenes/cs_ursula_sprite.webp",
        mrHandyBlue: "assets/cutscenes/cs_mr_handy_blue.webp",
        mrGutsy: "assets/cutscenes/cs_mr_gutsy.webp",
        rk62Prop: "assets/cutscenes/cs_rk62_prop.webp",
        rk95Prop: "assets/cutscenes/cs_rk95_prop.webp",
        minutemenEmblem: "assets/cutscenes/cs_minutemen_emblem.webp",
        ppsh41Prop: "assets/cutscenes/cs_ppsh41_prop.webp",
        suomiChibi: "assets/chibis/gfl2_suomi.webp",
        balthildeChibi: "assets/chibis/doll_balthilde.webp",
        koledaChibi: "assets/chibis/gfl2_koleda.webp",
        papashaChibi: "assets/chibis/gfl2_papasha.webp",
        mosinChibi: "assets/chibis/gfl2_mosin_nagant.webp",
        nagantChibi: "assets/chibis/gfl2_nagant.webp",
        // V3.6.2 — 4 Robot cửa hàng Wattz tách nền trong suốt
        wattzProtectronGreen: "assets/cutscenes/robots/protectron_green.webp",
        wattzProtectronBlue: "assets/cutscenes/robots/protectron_blue.webp",
        wattzMrHandySilver: "assets/cutscenes/robots/mr_handy_silver.webp",
        wattzMrGutsyGreen: "assets/cutscenes/robots/mr_gutsy_green.webp",
    };

    // V3.8: Ánh xạ Chibi Cutscene -> doll_id để ưu tiên phát Animated .webp khi công tắc Chibi Động đang BẬT
    const CHIBI_DOLL_ID_MAP = {
        klukaiChibi: "gfl2_klukai",
        mechtyChibi: "gfl2_mechty",
        levaChibi: "gfl2_leva",
        lennaChibi: "doll_lenna",
        suomiChibi: "gfl2_suomi",
        koledaChibi: "gfl2_koleda",
        papashaChibi: "gfl2_papasha",
        mosinChibi: "gfl2_mosin_nagant",
        nagantChibi: "gfl2_nagant",
    };
    function resolveCutsceneChibi(assetKey) {
        const staticSrc = ASSETS[assetKey] || "";
        const dollId = CHIBI_DOLL_ID_MAP[assetKey] || "";
        const api = window.__elmoChibiAnim;
        if (dollId && api && typeof api.isActive === "function" && api.isActive()) {
            const animSrc = typeof api.getIdleByDollId === "function" ? api.getIdleByDollId(dollId) : "";
            if (animSrc) return { src: animSrc, isAnim: true };
        }
        return { src: staticSrc, isAnim: false };
    }

    const WATTZ_ROBOT_VOICES = {
        protectron: [
            { file: "assets/sfx/robots/protectron_1.mp3", text: "Multiple hostile targets detected. Requesting backup." },
            { file: "assets/sfx/robots/protectron_2.mp3", text: "Engaging hostile target." },
            { file: "assets/sfx/robots/protectron_3.mp3", text: "Protect and serve." },
        ],
        handy: [
            { file: "assets/sfx/robots/mr_handy_1.mp3", text: "Oh, back to the usual daily tedium." },
            { file: "assets/sfx/robots/mr_handy_2.mp3", text: "Didn't you hear me coming? Now I have to fight you. Bloody fantastic." },
            { file: "assets/sfx/robots/mr_handy_3.mp3", text: "Sigh. Why must you humans always resort to violence?" },
        ],
        gutsy: [
            { file: "assets/sfx/robots/mr_gutsy_1.mp3", text: "I'm just getting warmed up! Hoo-ah!" },
            { file: "assets/sfx/robots/mr_gutsy_2.mp3", text: "Pain is just weakness leaving the body!" },
            { file: "assets/sfx/robots/mr_gutsy_3.mp3", text: "You just made my day! Opening fire!" },
        ],
        ursula: [
            { file: "assets/sfx/robots/ursula_1.mp3", text: "Impressive technology." },
            { file: "assets/sfx/robots/ursula_2.mp3", text: "Are you all right? Your silence is troubling." },
        ],
    };

    const CUTSCENE_CATALOG = [
        {
            id: "klukai_drift",
            title: "Klukai's Speed Star Drift",
            tag: "H.I.D.E. 404 · ĂN MÒN",
            thumb: ASSETS.klukaiSpeedStar,
            accent: "#c084fc",
            desc: "Klukai phóng xe nghiêng thân đốt lốp để lại 2 vệt cao su cháy và khói tím Ăn Mòn.",
            quotes: [
                "🏍️ KLUKAI: '416 là tất cả những gì Chỉ huy cần — bám chắc vào!'",
                "🏍️ SPEED STAR: 'Quét sạch khói bụi đất hoang bằng tốc độ tối đa!'",
                "🏍️ KLUKAI: 'Đừng nhìn người khác nữa, tốc độ này chỉ dành riêng cho Chỉ huy.'",
                "🏍️ KLUKAI: 'Khởi động động cơ Ăn Mòn — H.I.D.E. 404 xuất kích!'",
            ],
        },
        {
            id: "soppo_dinergates",
            title: "Diễu Hành Dinergate & Banana",
            tag: "AR TEAM · TƯƠNG TÁC +1 MẢNH",
            thumb: ASSETS.dinergateBanana,
            accent: "#fbbf24",
            desc: "Đoàn Dinergate nhún nhảy lệch pha cùng RO635 Banana phát sóng âm — bấm trúng để lộn nhào +1 Mảnh!",
            quotes: [
                "🤖 SOPPO: 'Ê Chỉ huy! Mấy bé Dinergate với Banana vừa xổng chuồng kìa — bấm bắt lấy chúng đi!'",
                "🍌 BANANA RO635: 'Gâu— à không! Phóng loa phóng thanh cấp độ tối đa!!'",
                "🤖 DINERGATE JR.: 'Jr.~! Jr.~! (Bấm vào bé để xem cú lộn nhào +1 Mảnh!)'",
                "🤖 SOPPO: 'Hehe, bộ phận thay thế của mấy đứa hôm nay chạy êm ru luôn!'",
            ],
        },
        {
            id: "doro_dash",
            title: "Doro Dash Phóng Sao Hồng",
            tag: "NIKKE CROSSOVER · BẮT TRÚNG",
            thumb: ASSETS.doro,
            accent: "#ff4d94",
            desc: "Cục hồng Doro chạy nhún 4 chân kéo theo vệt sao hồng — bấm trúng giữa lúc chạy để bung pháo giấy!",
            quotes: [
                "Dorororo~!!",
                "Bắt được ta đi~!",
                "Doro tốc biến~!!",
                "Cam ngọt đâu rồi~?",
            ],
        },
        {
            id: "mechty_sleep",
            title: "Hộp Ngủ Của Mechty (G11)",
            tag: "H.I.D.E. 404 · CHỌC CHĂN",
            thumb: ASSETS.mechtyChibi,
            accent: "#94a3b8",
            desc: "Mechty kéo chăn trồi lên cùng chữ Zzz bay lơ lửng — bấm chọc vào chăn để đổi câu thoại ngẫu nhiên!",
            quotes: [
                "\"Zzz... Chỉ huy chưa ngủ nữa hả... cho em ngủ ké 5 phút thôi...\"",
                "\"Ư ư... đừng giật chăn mà... ngoài boong tàu lạnh lắm...\"",
                "\"Klukai gọi hả? Bảo chị ấy là Mechty đang bận... bảo vệ giấc mơ...\"",
                "\"Mơ thấy một núi gối ôm mềm xốp với nước tăng lực vị đào... Zzz...\"",
            ],
        },
        {
            id: "sinbreaker_drill",
            title: "Cọc Khoan Sinbreaker & Mini Nuke",
            tag: "DEFY × FALLOUT 4 · VA CHẠM",
            thumb: ASSETS.miniNuke,
            accent: "#f59e0b",
            desc: "Bóng rơi phình to ➔ va chạm chớp sáng + sóng xung kích Voymastina + hiệu ứng nứt kính + bass trầm.",
            quotes: [
                "☢️ SINBREAKER IMPACT — 'Hỏa lực phá giáp cấp chiến lược đã chạm mục tiêu!'",
                "💥 VOYMASTINA: 'Đất hoang hay boong-ke thép, một đòn là tan xác!'",
                "☢️ MINI NUKE DROP — 'Cảnh báo dư chấn cấp 9 trên boong tàu MBV Elmo!'",
                "⚡ DEFY ORBITAL STRIKE — 'Kính bảo vệ kho vũ khí vừa nứt một đường nhẹ...'",
            ],
        },
        {
            id: "zener_glitch",
            title: "Xâm Nhập Mạng Zener (H.I.D.E. 404)",
            tag: "H.I.D.E. 404 · LEVA & LENNA",
            thumb: ASSETS.hide404Logo,
            accent: "#10b981",
            desc: "Hiệu ứng RGB Split + scanlines + mã hex chạy nhanh cùng Logo H.I.D.E. 404 và chị em UMP Leva & Lenna.",
            quotes: [
                "H.I.D.E. 404 // ZENER BREACH — LEVA: 'Tường lửa này hơi mỏng đấy, Chỉ huy~'",
                "H.I.D.E. 404 // LENNA: 'Gia đình 404 ghé thăm kho vũ khí rồi đây — :3'",
                "H.I.D.E. 404 // ROOT ACCESS — LEVA: 'Đừng quên thanh toán phí bảo kê nhé!'",
                "H.I.D.E. 404 // GHOST PROTOCOL — LEVA & LENNA: '404 Not Found — Đã chiếm quyền!'",
            ],
        },
        {
            id: "basti_cutie_mine",
            title: "Mìn Cutie (Landmine Girl) Của Basti",
            tag: "GFL2 BASTI · HOVER BÍP & NỔ",
            thumb: ASSETS.bastiCutieMine,
            accent: "#f472b6",
            desc: "Icon kỹ năng Skill_BastiSSR_Active_2 rơi nảy có gia tốc + chớp bíp nhanh khi hover ➔ bấm nổ màn sương tím hồng!",
            quotes: [
                "💥 BASTI: 'BÙM!! Mìn Cutie đáng yêu đã ôm trọn Chỉ huy trong màn sương ăn mòn rồi đó~ 💗'",
                "💥 BASTI: 'Hehe, biết ngay là Chỉ huy không cưỡng lại nổi cái nơ xinh này mà!'",
                "💥 BASTI: 'Nổ tim chưa Chỉ huy? Đừng bỏ rơi Cutie của em ở góc màn hình nữa nha~'",
                "💥 BASTI: 'Màn sương tím hồng ăn mòn đạt 100% độ ngọt ngào chuẩn Landmine Girl!'",
            ],
        },
        {
            id: "mayling_ricewine",
            title: "Cờ-lê & Bình Rượu Gạo Của Mayling",
            tag: "MBV ELMO · LĂN PARABOL",
            thumb: ASSETS.maylingChibi,
            accent: "#38bdf8",
            desc: "Cờ-lê và vỏ bình rượu xoay lăn nảy parabol kêu leng keng với Chibi Mayling hớt hải chạy đuổi phía sau!",
            quotes: [
                "🍶🔧 MAYLING: 'Ááá! Bình rượu gạo quý của em! Đừng lăn xuống hầm máy chứ!!'",
                "🍶🔧 MAYLING: 'Hức... 187 ngày tăng ca rồi mà cờ-lê cũng rủ nhau bỏ trốn nữa!!'",
                "🍶🔧 MAYLING: 'Chỉ huy cuộn trang nhanh quá làm rơi sạch đồ nghề của em rồi kìaaa!!'",
                "🍶🔧 MAYLING: 'Khoan đã! Bình đó em mới giấu sáng nay mà — đứng lại đi!!'",
            ],
        },
        {
            id: "cs_ch4_ursula_parade",
            title: "🐙 Cuộc Diễu Hành Bạch Tuộc 5 Tay & Đội Robot Xanh Lam",
            tag: "CHƯƠNG 4 · TƯƠNG TÁC +2 MẢNH",
            thumb: ASSETS.ursulaSprite,
            accent: "#a855f7",
            desc: "Ursula tím thẫm lướt ngang dẫn đầu Mr. Handy Xanh Lam và Mr. Gutsy — bấm trúng Ursula để nhún chào nhận +2 Mảnh!",
            quotes: [
                "🐙 MR. GUTSY: 'Tao mới chỉ khởi động thôi! Hoo-ah!'",
                "🤖 URSULA (5 TAY): 'Tuyệt vời. Thật sự tuyệt vời.'",
                "🔵 MR. HANDY XANH LAM: 'Một vạch trắng để nhắc mọi người đừng bắn tôi!'",
                "🐙 ĐỘI ROBOT STARLIGHT: 'Pháo đài tôn rỉ đã có 7 hộ vệ thép — bấm trúng Ursula nhận +2 Mảnh!'",
            ],
        },
        {
            id: "cs_t42_arctic_steel",
            title: "❄️ Bão Tuyết Bắc Cực: Suomi & Balthilde Khoe Thép Phần Lan",
            tag: "MÙA 6 TẬP 42 · THÉP BẮC CỰC",
            thumb: ASSETS.suomiChibi,
            accent: "#38bdf8",
            desc: "Bão tuyết nhẹ thổi ngang cùng Suomi & Balthilde khoe cặp Valmet Rk 62 / SAKO Rk 95 TP — kèm Koleda híp mắt cà khịa!",
            quotes: [
                "❄️ SUOMI: 'Nhìn thép phay CNC Phần Lan của Valmet Rk 62 này — lạnh âm 40 độ vẫn bắn êm ru!'",
                "🔧 BALTHILDE: 'SAKO Rk 95 TP đúng chuẩn tinh hoa Bắc Âu, báng gập gọn mà đầm tay cực kỳ!'",
                "🐺 KOLEDA: 'Hừm~ khen cho lắm vào, mở nắp hộp khóa nòng ra ruột vẫn nhà Kalashnikov nhé~'",
                "❄️ MÙA 6 TẬP 42: 'Thép Bắc Cực đổ bộ khoang tàu MBV Elmo!'",
            ],
        },
        {
            id: "cs_ch4_pol03_minutemen",
            title: "📻 Sóng Radio Minutemen & Đột Kích POL-03",
            tag: "CHƯƠNG 4 · POL-03 × MINUTEMEN",
            thumb: ASSETS.minutemenEmblem,
            accent: "#34d399",
            desc: "Quét sóng xanh Pip-Boy 'Minutemen đã trở lại!' kết hợp bộ ba Papasha, Mosin-Nagant, Tiền bối Nagant lao ngang xả băng trống PPSh-41!",
            quotes: [
                "📻 RADIO MINUTEMEN: 'Minutemen đã trở lại! Ngọn hải đăng Starlight đang phát tín hiệu toàn Bắc Commonwealth!'",
                "🔫 PAPASHA: 'Sở An ninh POL-03 xung phong!! Xả hết băng trống PPSh-41 luôn nào!'",
                "🎯 MOSIN-NAGANT: 'Đội hình giữ cự ly, khóa mục tiêu sạch sẽ — vì danh dự POL-03!'",
                "⭐ TIỀN BỐI NAGANT: 'Mấy nhóc đừng chạy nhanh quá, chờ tiền bối lên đạn ổ quay với nào!'",
            ],
        },
        {
            id: "cs_ch4_wattz_robots",
            title: "🤖 Đội Hình 6 Robot Cửa Hàng Wattz (Voice Gốc FO4)",
            tag: "NGOẠI TRUYỆN 4.X · WATTZ ELECTRONICS",
            thumb: ASSETS.wattzMrGutsyGreen,
            accent: "#ef4444",
            desc: "Chế Độ Trưng Bày bật sáng! 1 Mr. Gutsy dẫn đầu bắn tia laser đỏ, 3 Mr. Handy bay kèm tia lửa cưa đĩa và 2 Protectron xanh lá/xanh dương khóa mục tiêu — bấm từng robot nghe thoại gốc Fallout 4 + thưởng +2 Mảnh!",
            quotes: [
                "🤖 MR. GUTSY: 'I'm just getting warmed up! Hoo-ah! Bắn hết đạn laser đỏ đi nào!!'",
                "🛡️ PROTECTRON: 'Multiple hostile targets detected! Chế độ bảo vệ cửa hàng Wattz kích hoạt!'",
                "⚙️ MR. HANDY: 'Oh, back to the usual daily tedium... Sao loài người lúc nào cũng đánh nhau vậy?'",
                "⚡ WATTZ ELECTRONICS: 'Bấm trực tiếp vào bất kỳ robot nào đang diễu hành để nghe thoại gốc FO4 & nhận +2 Mảnh!'",
            ],
        },
    ];

    const CUTSCENE_NAMES = CUTSCENE_CATALOG.map((c) => c.id);
    const CATALOG_BY_ID = Object.create(null);
    CUTSCENE_CATALOG.forEach((c) => { CATALOG_BY_ID[c.id] = c; });

    function pickQuote(id) {
        const meta = CATALOG_BY_ID[id];
        if (!meta || !meta.quotes || !meta.quotes.length) return "";
        return meta.quotes[Math.floor(Math.random() * meta.quotes.length)];
    }

    const prefersReduced = Boolean(
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    let enabled = !prefersReduced;
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "1") enabled = true;
        else if (saved === "0") enabled = false;
    } catch (_) {}

    let seenSet = new Set();
    try {
        const rawSeen = JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY) || "[]");
        if (Array.isArray(rawSeen)) rawSeen.forEach((x) => { if (CATALOG_BY_ID[x]) seenSet.add(x); });
    } catch (_) {}
    // Đồng bộ thêm các cảnh đã lưu trong elmo_achievements_v1 (nếu người chơi từng mở khóa ở V3.1/V3.2)
    try {
        const rawAch = JSON.parse(localStorage.getItem("elmo_achievements_v1") || "null");
        const arr = rawAch && rawAch.tracker && rawAch.tracker.cutscenesSeen;
        if (Array.isArray(arr)) arr.forEach((x) => { if (CATALOG_BY_ID[x]) seenSet.add(x); });
    } catch (_) {}

    function markSeen(id) {
        if (!CATALOG_BY_ID[id]) return;
        if (!seenSet.has(id)) {
            seenSet.add(id);
            try { localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(Array.from(seenSet))); } catch (_) {}
        }
        recordAch("cutscene_seen", id);
    }

    const lastAutoAt = Object.create(null);
    let lastAnyAutoAt = 0;
    let sharedAudioCtx = null;

    function getAudioCtx() {
        try {
            if (!sharedAudioCtx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (AC) sharedAudioCtx = new AC();
            }
            if (sharedAudioCtx && sharedAudioCtx.state === "suspended") {
                sharedAudioCtx.resume().catch(() => {});
            }
            return sharedAudioCtx;
        } catch (_) {
            return null;
        }
    }

    function getMasterVol() {
        if (typeof window.__elmoGetAudioConfig === "function") {
            const cfg = window.__elmoGetAudioConfig();
            if (!cfg || !cfg.enabled || cfg.volume <= 0) return 0;
            return Math.max(0.05, Math.min(1, Number(cfg.volume || 0.45)));
        }
        return 0.4;
    }

    let activeRobotAudio = null;
    function playRobotVoiceClip(src) {
        const vol = getMasterVol();
        if (vol <= 0 || !src) return;
        try {
            if (activeRobotAudio) {
                activeRobotAudio.pause();
                activeRobotAudio.currentTime = 0;
            }
            const a = new Audio(src);
            a.volume = Math.max(0.08, Math.min(1, vol * 1.15));
            activeRobotAudio = a;
            a.play().catch(() => {});
        } catch (_) {}
    }

    function playSynthSfx(kind) {
        const vol = getMasterVol();
        if (vol <= 0) return;
        const ctx = getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime + 0.01;

        const playTone = (f0, f1, start, dur, type, gainMul) => {
            try {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = type || "triangle";
                osc.frequency.setValueAtTime(f0, now + start);
                if (f1 && f1 !== f0) {
                    osc.frequency.exponentialRampToValueAtTime(Math.max(22, f1), now + start + dur);
                }
                const peak = Math.min(0.32, vol * (gainMul || 0.24));
                g.gain.setValueAtTime(0.0001, now + start);
                g.gain.exponentialRampToValueAtTime(peak, now + start + 0.015);
                g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
                osc.connect(g);
                g.connect(ctx.destination);
                osc.start(now + start);
                osc.stop(now + start + dur + 0.03);
            } catch (_) {}
        };

        const playNoise = (start, dur, filterFreq, gainMul) => {
            try {
                const sampleCount = Math.max(128, Math.floor(ctx.sampleRate * dur));
                const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
                const data = buf.getChannelData(0);
                for (let i = 0; i < sampleCount; i++) data[i] = (Math.random() * 2 - 1);
                const src = ctx.createBufferSource();
                src.buffer = buf;
                const flt = ctx.createBiquadFilter();
                flt.type = "bandpass";
                flt.frequency.setValueAtTime(filterFreq || 900, now + start);
                const g = ctx.createGain();
                const peak = Math.min(0.28, vol * (gainMul || 0.22));
                g.gain.setValueAtTime(0.0001, now + start);
                g.gain.exponentialRampToValueAtTime(peak, now + start + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
                src.connect(flt);
                flt.connect(g);
                g.connect(ctx.destination);
                src.start(now + start);
                src.stop(now + start + dur + 0.02);
            } catch (_) {}
        };

        if (kind === "klukai_drift") {
            // Rồ ga mô-tô + rít lốp khi drift
            playTone(95, 380, 0.0, 0.36, "sawtooth", 0.24);
            playTone(380, 140, 0.34, 0.56, "sawtooth", 0.18);
            playNoise(0.20, 0.65, 2250, 0.19);
            playTone(1380, 1120, 0.24, 0.38, "triangle", 0.09);
        } else if (kind === "soppo_dinergates") {
            [0, 0.14, 0.28, 0.44].forEach((t, idx) => {
                playTone(680 + idx * 95, 920 + idx * 80, t, 0.09, "square", 0.11);
            });
        } else if (kind === "dino_flip") {
            playTone(620, 1240, 0.0, 0.11, "triangle", 0.22);
            playTone(1180, 1560, 0.10, 0.12, "sine", 0.20);
        } else if (kind === "doro_dash") {
            playTone(540, 1280, 0.0, 0.14, "sine", 0.19);
            playTone(1120, 740, 0.14, 0.16, "triangle", 0.17);
        } else if (kind === "doro_catch") {
            playTone(660, 880, 0.0, 0.09, "triangle", 0.26);
            playTone(880, 1320, 0.09, 0.14, "sine", 0.28);
            playTone(1320, 1760, 0.21, 0.22, "sine", 0.24);
        } else if (kind === "mechty_sleep") {
            playTone(440, 329.6, 0.0, 0.32, "sine", 0.14);
            playTone(329.6, 261.6, 0.30, 0.42, "sine", 0.12);
        } else if (kind === "sinbreaker_drill") {
            // Tiếng rít rơi + bass nổ trầm + kính rạn
            playTone(740, 110, 0.0, 0.38, "sine", 0.16);
            playTone(145, 32, 0.34, 0.62, "sawtooth", 0.32);
            playTone(90, 28, 0.34, 0.70, "sine", 0.30);
            playNoise(0.35, 0.44, 1500, 0.28);
            playTone(2100, 720, 0.38, 0.16, "triangle", 0.15);
        } else if (kind === "zener_glitch") {
            playNoise(0.0, 0.24, 1800, 0.20);
            playTone(980, 210, 0.04, 0.15, "square", 0.17);
            playTone(320, 1260, 0.22, 0.18, "square", 0.16);
        } else if (kind === "mine_drop") {
            playTone(620, 420, 0.0, 0.10, "sine", 0.16);
            playTone(920, 920, 0.22, 0.07, "sine", 0.13);
            playTone(1040, 1040, 0.42, 0.06, "sine", 0.10);
        } else if (kind === "mine_beep") {
            playTone(1480, 1540, 0.0, 0.055, "sine", 0.15);
        } else if (kind === "mine_boom") {
            playTone(210, 44, 0.0, 0.46, "sawtooth", 0.28);
            playNoise(0.02, 0.50, 620, 0.26);
            playTone(920, 1460, 0.12, 0.20, "sine", 0.18);
        } else if (kind === "mayling_ricewine") {
            // Tiếng leng keng cờ-lê & chai thủy tinh nảy parabol
            [0.0, 0.28, 0.58, 0.92, 1.32].forEach((t, idx) => {
                const f = idx % 2 === 0 ? 1850 : 1240;
                playTone(f, f * 0.86, t, 0.13, "triangle", 0.16);
                playTone(f * 1.48, f * 1.32, t + 0.01, 0.09, "sine", 0.11);
            });
        } else if (kind === "ursula_parade") {
            // Tiếng động cơ đẩy hover Mr. Handy + tiếng chào cơ khí
            playNoise(0.0, 0.65, 520, 0.16);
            playTone(320, 480, 0.05, 0.20, "triangle", 0.15);
            playTone(480, 640, 0.24, 0.18, "sine", 0.14);
        } else if (kind === "ursula_tap") {
            playTone(540, 960, 0.0, 0.10, "triangle", 0.24);
            playTone(960, 1440, 0.09, 0.16, "sine", 0.22);
        } else if (kind === "arctic_steel") {
            // Tiếng gió tuyết Bắc Cực + chốt khóa nòng kim loại giòn
            playNoise(0.0, 0.85, 1950, 0.14);
            playTone(1320, 1760, 0.12, 0.12, "sine", 0.14);
            playTone(1760, 2090, 0.26, 0.16, "triangle", 0.13);
        } else if (kind === "pol03_minutemen") {
            // Tín hiệu sóng radio Pip-Boy + loạt tiểu liên PPSh-41 nhanh
            playTone(880, 1320, 0.0, 0.14, "square", 0.12);
            playTone(1320, 1760, 0.14, 0.18, "triangle", 0.14);
            [0.34, 0.42, 0.50, 0.58, 0.66, 0.74].forEach((t) => {
                playNoise(t, 0.055, 1450, 0.19);
                playTone(210, 95, t, 0.05, "sawtooth", 0.13);
            });
        } else if (kind === "wattz_laser") {
            // Tiếng tia laser đỏ Protectron / Mr. Gutsy đặc trưng Fallout 4
            playTone(1760, 260, 0.0, 0.16, "sawtooth", 0.18);
            playTone(1240, 190, 0.02, 0.14, "square", 0.11);
            playNoise(0.0, 0.08, 2800, 0.12);
        } else if (kind === "wattz_saw") {
            // Tiếng cưa đĩa & tia lửa điện Mr. Handy
            playNoise(0.0, 0.22, 2200, 0.14);
            playTone(290, 520, 0.0, 0.14, "sawtooth", 0.12);
            playTone(520, 340, 0.14, 0.12, "triangle", 0.10);
        }
    }

    function notify(msg) {
        if (typeof window.__elmoShowToast === "function") window.__elmoShowToast(msg);
    }

    function recordAch(evName, data) {
        if (window.__elmoAch && typeof window.__elmoAch.record === "function") {
            window.__elmoAch.record(evName, data);
        }
    }

    const ECS_CSS = `
        .ecs-overlay {
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 9999;
            overflow: hidden;
        }
        .ecs-toggle-btn {
            position: fixed;
            left: 14px;
            bottom: 16px;
            z-index: 120;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 5px 10px;
            border-radius: 99px;
            border: 1px solid rgba(56, 189, 248, 0.42);
            background: rgba(8, 13, 22, 0.88);
            color: #cbd5e1;
            font-family: "JetBrains Mono", var(--font-mono, monospace);
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
            transition: border-color 0.16s ease, color 0.16s ease, transform 0.16s ease;
        }
        .ecs-toggle-btn:hover { border-color: #fbbf24; color: #fef08a; transform: translateY(-1px); }
        .ecs-toggle-btn.off { border-color: rgba(148, 163, 184, 0.35); color: #64748b; }
        @media (max-width: 640px) {
            .ecs-toggle-btn { left: 10px; bottom: 12px; font-size: 10px; padding: 4px 8px; }
        }

        @keyframes ecsScreenShake {
            0%, 100% { transform: translate3d(0, 0, 0); }
            15% { transform: translate3d(-6px, 3px, 0); }
            30% { transform: translate3d(6px, -3px, 0); }
            45% { transform: translate3d(-5px, -2px, 0); }
            60% { transform: translate3d(4px, 3px, 0); }
            75% { transform: translate3d(-3px, 1px, 0); }
        }
        .ecs-shaking { animation: ecsScreenShake 0.48s ease-out; }

        /* === 1. KLUKAI SPEED STAR DRIFT (Nghiêng thân xe + hạt khói tím Ăn Mòn + 2 vệt lốp) === */
        .ecs-klukai-skids {
            position: absolute;
            left: 0; right: 0; bottom: 15.5vh; height: 28px;
            background:
                linear-gradient(90deg, transparent 0%, rgba(12, 8, 18, 0.90) 10%, rgba(12, 8, 18, 0.95) 88%, transparent 100%) 0 4px / 100% 6px no-repeat,
                linear-gradient(90deg, transparent 0%, rgba(12, 8, 18, 0.90) 10%, rgba(12, 8, 18, 0.95) 88%, transparent 100%) 0 18px / 100% 6px no-repeat;
            opacity: 0;
            animation: ecsSkidFade 3.4s ease-out forwards;
        }
        @keyframes ecsSkidFade {
            0% { opacity: 0; clip-path: inset(0 100% 0 0); }
            24% { opacity: 0.94; clip-path: inset(0 0 0 0); }
            76% { opacity: 0.72; }
            100% { opacity: 0; }
        }
        .ecs-klukai-smoke {
            position: absolute;
            left: 0; right: 0; bottom: calc(15.5vh + 2px); height: 74px;
            background: linear-gradient(90deg, transparent 0%, rgba(168, 85, 247, 0.68) 24%, rgba(217, 70, 239, 0.36) 66%, transparent 100%);
            filter: blur(13px);
            animation: ecsSmokeSweep 2.2s ease-out forwards;
        }
        @keyframes ecsSmokeSweep {
            0% { opacity: 0; transform: translateX(-42vw) scaleY(0.55); }
            26% { opacity: 0.96; }
            100% { opacity: 0; transform: translateX(34vw) scaleY(1.75); }
        }
        .ecs-corr-puff {
            position: absolute;
            bottom: calc(15.5vh + 6px);
            width: 34px;
            height: 34px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(217, 70, 239, 0.85) 0%, rgba(147, 51, 234, 0.55) 45%, transparent 74%);
            filter: blur(3px);
            animation: ecsCorrPuff 1.35s ease-out forwards;
        }
        @keyframes ecsCorrPuff {
            0% { opacity: 0.92; transform: translate3d(0, 0, 0) scale(0.45); }
            100% { opacity: 0; transform: translate3d(-95px, -48px, 0) scale(2.3); }
        }
        .ecs-klukai-bike {
            position: absolute;
            left: -290px;
            bottom: calc(15.5vh - 10px);
            display: flex;
            align-items: flex-end;
            animation: ecsBikeZoom 1.42s cubic-bezier(0.22, 0.84, 0.36, 1) forwards;
            will-change: transform;
        }
        .ecs-klukai-bike img {
            width: 226px;
            height: auto;
            object-fit: contain;
            transform: scaleX(-1) rotate(-7deg);
            filter: drop-shadow(-14px 4px 18px rgba(192, 132, 252, 0.82)) drop-shadow(0 12px 18px rgba(0, 0, 0, 0.78));
        }
        @keyframes ecsBikeZoom {
            0% { transform: translate3d(0, 6px, 0) skewX(-4deg) rotate(0deg); }
            35% { transform: translate3d(38vw, -4px, 0) skewX(-12deg) rotate(-4deg); }
            72% { transform: translate3d(80vw, 2px, 0) skewX(-10deg) rotate(-2deg); }
            100% { transform: translate3d(calc(100vw + 470px), 0, 0) skewX(-8deg) rotate(-1deg); }
        }
        .ecs-klukai-tag {
            position: absolute;
            left: 50%;
            bottom: calc(15.5vh + 178px);
            transform: translateX(-50%);
            padding: 6px 14px;
            border-radius: 99px;
            border: 1.5px solid #c084fc;
            background: rgba(15, 10, 28, 0.94);
            color: #f3e8ff;
            font-family: "Chakra Petch", sans-serif;
            font-size: 13px;
            font-weight: 700;
            white-space: nowrap;
            box-shadow: 0 8px 28px rgba(168, 85, 247, 0.45);
            animation: ecsPillPop 2.8s ease forwards;
        }

        /* === 2. SOPPO DINERGATES PARADE (Nhún lệch pha + sóng âm Banana + BẤM LỘN NHÀO +1 MẢNH!) === */
        .ecs-dinergate-train {
            position: absolute;
            right: -620px;
            bottom: 12px;
            display: flex;
            align-items: flex-end;
            gap: 16px;
            animation: ecsDinoMarch 8.2s linear forwards;
            will-change: transform;
        }
        @keyframes ecsDinoMarch {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(calc(-100vw - 740px), 0, 0); }
        }
        .ecs-dino-unit {
            position: relative;
            pointer-events: auto;
            cursor: pointer;
            user-select: none;
            display: flex;
            flex-direction: column;
            align-items: center;
            animation: ecsDinoHop 0.42s cubic-bezier(0.35, 0.05, 0.55, 0.95) infinite alternate;
        }
        .ecs-dino-unit:hover img { filter: drop-shadow(0 0 12px rgba(251, 191, 36, 0.92)) drop-shadow(0 6px 10px rgba(0, 0, 0, 0.65)); }
        .ecs-dino-unit img {
            object-fit: contain;
            pointer-events: none;
            filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.65));
            transition: transform 0.16s ease;
        }
        .ecs-dino-unit.lead img { width: 88px; height: 88px; }
        .ecs-dino-unit.banana img { width: 78px; height: 78px; }
        .ecs-dino-unit.mini img { width: 62px; height: 62px; }
        .ecs-dino-unit.flipped img { animation: ecsDinoFlip 0.58s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        @keyframes ecsDinoHop {
            0% { transform: translateY(0) rotate(-4deg) scaleY(0.95); }
            100% { transform: translateY(-13px) rotate(4deg) scaleY(1.04); }
        }
        @keyframes ecsDinoFlip {
            0% { transform: translateY(0) rotate(0deg) scale(1); }
            45% { transform: translateY(-34px) rotate(-200deg) scale(1.16); }
            100% { transform: translateY(0) rotate(-360deg) scale(1); }
        }
        .ecs-banana-wave {
            position: absolute;
            top: 26px;
            left: 50%;
            width: 56px;
            height: 56px;
            margin-left: -28px;
            border-radius: 50%;
            border: 2px solid rgba(253, 224, 71, 0.85);
            box-shadow: 0 0 12px rgba(251, 191, 36, 0.55);
            pointer-events: none;
            animation: ecsSonicWave 1.15s ease-out infinite;
        }
        .ecs-banana-wave.w2 { animation-delay: 0.45s; }
        @keyframes ecsSonicWave {
            0% { transform: scale(0.5); opacity: 0.92; }
            100% { transform: scale(2.1); opacity: 0; }
        }
        .ecs-bubble {
            padding: 3px 9px;
            border-radius: 99px;
            background: rgba(10, 16, 26, 0.94);
            border: 1.5px solid #fbbf24;
            color: #fef08a;
            font-family: "Chakra Petch", sans-serif;
            font-size: 12px;
            font-weight: 800;
            white-space: nowrap;
            margin-bottom: 4px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
        }

        /* === 3. DORO DASH (Chạy nhún 4 chân + vệt sao hồng + pháo giấy khi bắt trúng!) === */
        .ecs-doro-runner {
            position: absolute;
            left: -180px;
            pointer-events: auto;
            cursor: crosshair;
            display: flex;
            flex-direction: column;
            align-items: center;
            user-select: none;
            animation: ecsDoroRun 3.3s linear forwards;
            will-change: transform;
        }
        @keyframes ecsDoroRun {
            0% { transform: translate3d(0, 0, 0); }
            16% { transform: translate3d(20vw, -18px, 0); }
            33% { transform: translate3d(40vw, 8px, 0); }
            50% { transform: translate3d(60vw, -20px, 0); }
            67% { transform: translate3d(80vw, 10px, 0); }
            84% { transform: translate3d(98vw, -16px, 0); }
            100% { transform: translate3d(calc(100vw + 260px), 0, 0); }
        }
        .ecs-doro-sprite {
            position: relative;
            width: 90px;
            height: 90px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(255, 77, 148, 0.36), rgba(24, 10, 22, 0.84));
            border: 2px solid #ff4d94;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 24px rgba(255, 77, 148, 0.78);
            animation: ecsDoroTrot 0.24s ease-in-out infinite alternate;
            transition: transform 0.12s ease, border-color 0.12s ease;
        }
        @keyframes ecsDoroTrot {
            0% { transform: translateY(0) rotate(-6deg) scaleX(1.04) scaleY(0.95); }
            100% { transform: translateY(-9px) rotate(6deg) scaleX(0.96) scaleY(1.05); }
        }
        .ecs-doro-runner:hover .ecs-doro-sprite { border-color: #fde047; box-shadow: 0 0 32px rgba(253, 224, 71, 0.85); }
        .ecs-doro-sprite img {
            width: 72px;
            height: 72px;
            object-fit: contain;
            pointer-events: none;
            filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.6));
        }
        .ecs-doro-star {
            position: absolute;
            font-size: 16px;
            color: #ff85b8;
            text-shadow: 0 0 10px #ff4d94;
            pointer-events: none;
            animation: ecsStarFade 0.85s ease-out forwards;
        }
        @keyframes ecsStarFade {
            0% { opacity: 0.95; transform: translate(0, 0) scale(1) rotate(0deg); }
            100% { opacity: 0; transform: translate(-42px, 14px) scale(0.35) rotate(90deg); }
        }
        .ecs-confetti {
            position: absolute;
            width: 9px;
            height: 14px;
            border-radius: 2px;
            pointer-events: none;
            animation: ecsConfettiPop 1.05s cubic-bezier(0.18, 0.82, 0.35, 1) forwards;
        }
        @keyframes ecsConfettiPop {
            0% { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(1); }
            100% { opacity: 0; transform: translate(var(--dx, 40px), var(--dy, -70px)) rotate(var(--rot, 240deg)) scale(0.65); }
        }

        /* === 4. MECHTY SLEEP BOX (Chữ Zzz bay lên + bấm chọc chăn đổi thoại!) === */
        .ecs-mechty-box {
            position: absolute;
            right: 22px;
            bottom: 0;
            width: 312px;
            padding: 12px 14px 10px;
            border-radius: 14px 14px 0 0;
            border: 1.5px solid rgba(148, 163, 184, 0.58);
            border-bottom: none;
            background: linear-gradient(180deg, rgba(20, 29, 44, 0.97), rgba(10, 15, 24, 0.99));
            box-shadow: 0 -10px 34px rgba(0, 0, 0, 0.72);
            display: flex;
            align-items: center;
            gap: 10px;
            pointer-events: auto;
            cursor: pointer;
            animation: ecsMechtyPeek 6.4s ease-in-out forwards;
        }
        .ecs-mechty-box:hover { border-color: #93c5fd; }
        @keyframes ecsMechtyPeek {
            0% { transform: translateY(105%); opacity: 0; }
            11% { transform: translateY(0); opacity: 1; }
            88% { transform: translateY(0); opacity: 1; }
            100% { transform: translateY(105%); opacity: 0; }
        }
        .ecs-mechty-ava {
            position: relative;
            width: 76px;
            height: 76px;
            border-radius: 10px;
            overflow: hidden;
            flex-shrink: 0;
            background: rgba(15, 23, 42, 0.88);
            border: 1px solid rgba(148, 163, 184, 0.45);
        }
        .ecs-mechty-ava img { width: 100%; height: 100%; object-fit: contain; }
        .ecs-mechty-blanket {
            position: absolute;
            left: 0; right: 0; bottom: 0; height: 64%;
            background: linear-gradient(180deg, rgba(71, 85, 105, 0.95), rgba(30, 41, 59, 0.98));
            border-top: 3px solid #cbd5e1;
            transform: translateY(88%);
            animation: ecsBlanketPull 3.8s ease-in-out 0.55s forwards;
            transition: transform 0.16s ease;
        }
        .ecs-mechty-box.poked .ecs-mechty-ava { animation: ecsBlanketWiggle 0.36s ease; }
        @keyframes ecsBlanketWiggle {
            0%, 100% { transform: rotate(0deg); }
            25% { transform: rotate(-7deg) translateY(-3px); }
            65% { transform: rotate(6deg) translateY(-2px); }
        }
        @keyframes ecsBlanketPull {
            0% { transform: translateY(88%); }
            35% { transform: translateY(16%); }
            100% { transform: translateY(12%); }
        }
        .ecs-zzz-item {
            position: absolute;
            top: -8px;
            left: 54px;
            font-family: "Chakra Petch", sans-serif;
            font-weight: 800;
            color: #93c5fd;
            text-shadow: 0 0 10px rgba(56, 189, 248, 0.85);
            pointer-events: none;
            animation: ecsZzzFloat 2.2s ease-out infinite;
        }
        .ecs-zzz-item.z2 { left: 66px; font-size: 15px; animation-delay: 0.7s; }
        .ecs-zzz-item.z3 { left: 42px; font-size: 12px; animation-delay: 1.4s; }
        @keyframes ecsZzzFloat {
            0% { opacity: 0; transform: translate(0, 6px) scale(0.7); }
            25% { opacity: 1; }
            100% { opacity: 0; transform: translate(16px, -46px) scale(1.25); }
        }

        /* === 5. SINBREAKER / MINI-NUKE DROP (Bóng rơi phình to -> chớp sáng + sóng xung kích + nứt kính!) === */
        .ecs-nuke-shadow {
            position: absolute;
            left: 50%;
            top: 52vh;
            width: 220px;
            height: 68px;
            margin-left: -110px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(0, 0, 0, 0.88) 0%, rgba(245, 158, 11, 0.25) 55%, transparent 76%);
            animation: ecsShadowGrow 1.55s ease-in forwards;
        }
        @keyframes ecsShadowGrow {
            0% { transform: scale(0.12); opacity: 0.2; }
            28% { transform: scale(1.35); opacity: 0.95; }
            55% { transform: scale(1.65); opacity: 0.6; }
            100% { transform: scale(2.1); opacity: 0; }
        }
        .ecs-nuke-drop {
            position: absolute;
            top: -220px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            animation: ecsNukePlunge 1.55s cubic-bezier(0.24, 0.9, 0.3, 1) forwards;
        }
        .ecs-nuke-drop img {
            width: 170px;
            height: auto;
            transform: rotate(-90deg);
            filter: drop-shadow(0 0 22px rgba(245, 158, 11, 0.85)) drop-shadow(0 12px 24px rgba(0, 0, 0, 0.8));
        }
        @keyframes ecsNukePlunge {
            0% { transform: translate(-50%, 0); opacity: 1; }
            28% { transform: translate(-50%, 44vh); opacity: 1; }
            48% { transform: translate(-50%, 46vh) scale(1.12); opacity: 0.95; }
            100% { transform: translate(-50%, 46vh) scale(1.45); opacity: 0; }
        }
        .ecs-nuke-flash {
            position: absolute;
            inset: 0;
            background: radial-gradient(circle at 50% 50%, rgba(255, 251, 235, 0.92) 0%, rgba(251, 191, 36, 0.55) 38%, transparent 74%);
            opacity: 0;
            animation: ecsImpactFlash 0.65s ease-out 0.34s forwards;
        }
        @keyframes ecsImpactFlash {
            0% { opacity: 0; }
            18% { opacity: 0.95; }
            100% { opacity: 0; }
        }
        .ecs-glass-crack {
            position: absolute;
            left: 50%;
            top: 50%;
            width: 440px;
            height: 440px;
            margin: -220px 0 0 -220px;
            border-radius: 50%;
            background:
                repeating-conic-gradient(
                    from 12deg,
                    transparent 0deg 26deg,
                    rgba(255, 255, 255, 0.72) 26.5deg 27.6deg,
                    transparent 28deg 58deg
                ),
                radial-gradient(circle, transparent 18%, rgba(254, 240, 138, 0.55) 18.6% 19.4%, transparent 20% 42%, rgba(255, 255, 255, 0.42) 42.5% 43.2%, transparent 44%);
            mask-image: radial-gradient(circle, #000 0%, #000 42%, transparent 72%);
            -webkit-mask-image: radial-gradient(circle, #000 0%, #000 42%, transparent 72%);
            opacity: 0;
            animation: ecsCrackFade 2.1s ease-out 0.36s forwards;
        }
        @keyframes ecsCrackFade {
            0% { opacity: 0; transform: scale(0.35) rotate(-8deg); }
            12% { opacity: 0.92; transform: scale(1.04) rotate(0deg); }
            72% { opacity: 0.68; transform: scale(1.08); }
            100% { opacity: 0; transform: scale(1.14); }
        }
        .ecs-nuke-shockwave {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: radial-gradient(circle at 50% 48%, rgba(251, 191, 36, 0.42) 0%, rgba(234, 88, 12, 0.22) 34%, transparent 68%);
            opacity: 0;
            animation: ecsShockFlash 2.2s ease-out 0.35s forwards;
        }
        .ecs-nuke-shockwave img {
            width: 210px;
            height: auto;
            opacity: 0.90;
            filter: drop-shadow(0 0 26px rgba(251, 191, 36, 0.9));
        }
        @keyframes ecsShockFlash {
            0% { opacity: 0; transform: scale(0.45); }
            14% { opacity: 1; transform: scale(1.06); }
            70% { opacity: 0.72; transform: scale(1.16); }
            100% { opacity: 0; transform: scale(1.32); }
        }

        /* === 6. ZENER CRT GLITCH (RGB Split + scanlines + mã hex chạy nhanh + H.I.D.E. 404 + Leva & Lenna) === */
        .ecs-zener-crt {
            position: absolute;
            inset: 0;
            background:
                repeating-linear-gradient(0deg, rgba(16, 185, 129, 0.19) 0 2px, rgba(0, 0, 0, 0.16) 2px 4px),
                radial-gradient(circle at center, rgba(16, 185, 129, 0.28), rgba(2, 10, 8, 0.84));
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 10px;
            animation: ecsZenerFlash 1.45s steps(6, end) forwards;
        }
        .ecs-zener-hex {
            position: absolute;
            inset: 0;
            overflow: hidden;
            font-family: "JetBrains Mono", monospace;
            font-size: 11px;
            line-height: 1.45;
            color: rgba(52, 211, 153, 0.34);
            white-space: pre;
            padding: 14px 20px;
            animation: ecsHexScroll 1.3s linear forwards;
        }
        @keyframes ecsHexScroll {
            0% { transform: translateY(0); }
            100% { transform: translateY(-90px); }
        }
        .ecs-zener-stage {
            position: relative;
            z-index: 2;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 18px;
        }
        .ecs-zener-logo {
            width: 204px;
            height: auto;
            animation: ecsRgbSplit 0.22s steps(2, end) infinite;
        }
        .ecs-zener-chibi {
            width: 86px;
            height: 86px;
            object-fit: contain;
            filter: drop-shadow(-3px 0 0 rgba(244, 63, 94, 0.72)) drop-shadow(3px 0 0 rgba(56, 189, 248, 0.72)) drop-shadow(0 0 14px rgba(52, 211, 153, 0.82));
        }
        @keyframes ecsRgbSplit {
            0% { filter: drop-shadow(-5px 0 0 rgba(244, 63, 94, 0.82)) drop-shadow(5px 0 0 rgba(56, 189, 248, 0.85)) drop-shadow(0 0 18px #10b981); transform: translateX(-2px); }
            50% { filter: drop-shadow(5px -1px 0 rgba(244, 63, 94, 0.82)) drop-shadow(-5px 1px 0 rgba(56, 189, 248, 0.85)) drop-shadow(0 0 18px #6ee7b7); transform: translateX(3px); }
            100% { filter: drop-shadow(-3px 0 0 rgba(244, 63, 94, 0.78)) drop-shadow(3px 0 0 rgba(56, 189, 248, 0.82)) drop-shadow(0 0 16px #10b981); transform: translateX(0); }
        }
        @keyframes ecsZenerFlash {
            0% { opacity: 0; transform: skewX(6deg); }
            12% { opacity: 1; transform: skewX(-4deg) translateX(4px); }
            50% { opacity: 0.96; transform: skewX(2deg) translateX(-3px); }
            84% { opacity: 0.92; transform: skewX(0); }
            100% { opacity: 0; }
        }

        /* === 7. BASTI CUTIE MINE (Skill_BastiSSR_Active_2 rơi nảy gia tốc + đèn chớp bíp nhanh khi hover!) === */
        .ecs-cutie-mine {
            position: absolute;
            right: 28px;
            bottom: 122px;
            pointer-events: auto;
            cursor: pointer;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            animation: ecsMineBounceDrop 0.92s linear forwards;
            transition: transform 0.15s ease;
        }
        .ecs-cutie-mine:hover { transform: scale(1.13); }
        .ecs-mine-visual {
            position: relative;
            width: 84px;
            height: 84px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(217, 70, 239, 0.38) 0%, rgba(126, 34, 206, 0.46) 58%, rgba(20, 9, 32, 0.94) 100%);
            border: 2px solid rgba(244, 114, 182, 0.88);
            box-shadow: 0 0 22px rgba(232, 121, 249, 0.65), inset 0 0 14px rgba(244, 114, 182, 0.48);
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .ecs-mine-led {
            position: absolute;
            top: 4px;
            left: 50%;
            width: 11px;
            height: 11px;
            margin-left: -5.5px;
            border-radius: 50%;
            background: #ff2e93;
            box-shadow: 0 0 12px #ff2e93, 0 0 20px #f472b6;
            animation: ecsMineBlink 0.9s steps(2, end) infinite;
        }
        .ecs-cutie-mine.hover-arming .ecs-mine-led {
            animation-duration: 0.18s;
            background: #fde047;
            box-shadow: 0 0 16px #fde047, 0 0 26px #ff2e93;
        }
        @keyframes ecsMineBlink {
            0%, 49% { opacity: 1; transform: scale(1.15); }
            50%, 100% { opacity: 0.25; transform: scale(0.8); }
        }
        .ecs-mine-visual img.mine-prop {
            width: 64px;
            height: 64px;
            object-fit: contain;
            filter: drop-shadow(0 0 12px rgba(244, 114, 182, 0.95)) drop-shadow(0 4px 10px rgba(88, 28, 135, 0.85));
            animation: ecsMinePulse 1.05s ease-in-out infinite alternate;
        }
        .ecs-cutie-mine.hover-arming .ecs-mine-visual img.mine-prop { animation-duration: 0.22s; }
        .ecs-mine-visual img.mine-basti {
            position: absolute;
            right: -12px;
            bottom: -6px;
            width: 40px;
            height: 40px;
            object-fit: contain;
            border-radius: 50%;
            border: 1.5px solid #f472b6;
            background: rgba(18, 10, 26, 0.94);
            box-shadow: 0 0 10px rgba(244, 114, 182, 0.65);
        }
        @keyframes ecsMinePulse {
            0% { transform: scale(1); }
            100% { transform: scale(1.08); }
        }
        @keyframes ecsMineBounceDrop {
            0% { transform: translateY(-160px) scale(0.78); opacity: 0; }
            36% { transform: translateY(0) scale(1.08, 0.88); opacity: 1; }
            54% { transform: translateY(-42px) scale(0.95, 1.06); }
            72% { transform: translateY(0) scale(1.04, 0.93); }
            86% { transform: translateY(-14px) scale(0.98, 1.02); }
            100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .ecs-mine-mist {
            position: absolute;
            right: -64px;
            bottom: 12px;
            width: 430px;
            height: 430px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(244, 114, 182, 0.90) 0%, rgba(217, 70, 239, 0.70) 32%, rgba(147, 51, 234, 0.48) 56%, transparent 76%);
            filter: blur(12px);
            animation: ecsMistBoom 1.52s ease-out forwards;
        }
        .ecs-mine-ring {
            position: absolute;
            right: 4px;
            bottom: 84px;
            width: 140px;
            height: 140px;
            border-radius: 50%;
            border: 3px solid rgba(244, 114, 182, 0.94);
            box-shadow: 0 0 28px rgba(217, 70, 239, 0.88), inset 0 0 20px rgba(192, 132, 252, 0.68);
            animation: ecsMistRing 1.08s cubic-bezier(0.16, 0.84, 0.32, 1) forwards;
        }
        .ecs-basti-pop {
            position: absolute;
            right: 26px;
            bottom: 112px;
            width: 82px;
            height: 82px;
            object-fit: contain;
            filter: drop-shadow(0 0 18px rgba(244, 114, 182, 0.95));
            animation: ecsBastiCheeky 1.45s cubic-bezier(0.22, 1.35, 0.45, 1) forwards;
        }
        @keyframes ecsBastiCheeky {
            0% { opacity: 0; transform: scale(0.3) translateY(20px) rotate(-14deg); }
            24% { opacity: 1; transform: scale(1.12) translateY(-10px) rotate(6deg); }
            78% { opacity: 1; transform: scale(1) translateY(-6px) rotate(-3deg); }
            100% { opacity: 0; transform: scale(0.85) translateY(18px); }
        }
        @keyframes ecsMistBoom {
            0% { transform: scale(0.16); opacity: 0.98; }
            42% { transform: scale(1.36); opacity: 0.94; }
            100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes ecsMistRing {
            0% { transform: scale(0.35); opacity: 0.95; }
            100% { transform: scale(3.25); opacity: 0; }
        }

        /* === 8. MAYLING WRENCH & RICE-WINE (Xoay lăn nảy parabol + Chibi Mayling hớt hải đuổi theo!) === */
        .ecs-mayling-stage {
            position: absolute;
            left: -320px;
            bottom: 12px;
            display: flex;
            align-items: flex-end;
            gap: 28px;
            animation: ecsMaylingAcross 4.4s cubic-bezier(0.22, 0.68, 0.34, 1) forwards;
            will-change: transform;
        }
        .ecs-mayling-chaser {
            display: flex;
            flex-direction: column;
            align-items: center;
            animation: ecsMaylingSprint 0.28s ease-in-out infinite alternate;
        }
        .ecs-mayling-chaser img {
            width: 72px;
            height: 72px;
            object-fit: contain;
            filter: drop-shadow(0 6px 12px rgba(56, 189, 248, 0.58));
        }
        @keyframes ecsMaylingSprint {
            0% { transform: translateY(0) rotate(-6deg); }
            100% { transform: translateY(-11px) rotate(7deg); }
        }
        .ecs-parabola-wrap {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            animation: ecsParabolaBounce 0.72s cubic-bezier(0.33, 0.0, 0.66, 1) infinite;
        }
        .ecs-parabola-wrap.p2 { animation-delay: 0.28s; animation-duration: 0.84s; }
        .ecs-parabola-wrap img {
            width: 58px;
            height: 58px;
            object-fit: contain;
            filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.7));
            animation: ecsPropSpin 0.68s linear infinite;
        }
        .ecs-parabola-wrap.p2 img { animation-direction: reverse; animation-duration: 0.86s; }
        @keyframes ecsParabolaBounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-48px); }
        }
        @keyframes ecsMaylingAcross {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(calc(100vw + 440px), 0, 0); }
        }
        @keyframes ecsPropSpin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        .ecs-bottom-caption {
            position: absolute;
            left: 50%;
            bottom: 92px;
            transform: translateX(-50%);
            padding: 7px 16px;
            border-radius: 99px;
            border: 1.5px solid #38bdf8;
            background: rgba(9, 15, 26, 0.94);
            color: #e0f2fe;
            font-family: "Chakra Petch", sans-serif;
            font-size: 13.5px;
            font-weight: 700;
            white-space: nowrap;
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.65);
            animation: ecsPillPop 3.7s ease forwards;
        }
        @keyframes ecsPillPop {
            0% { opacity: 0; transform: translate(-50%, 10px) scale(0.92); }
            12% { opacity: 1; transform: translate(-50%, 0) scale(1); }
            84% { opacity: 1; transform: translate(-50%, 0) scale(1); }
            100% { opacity: 0; transform: translate(-50%, -8px) scale(0.96); }
        }
        .ecs-spark-burst {
            position: absolute;
            font-family: "Chakra Petch", sans-serif;
            font-size: 16px;
            font-weight: 800;
            color: #fde047;
            text-shadow: 0 2px 10px rgba(236, 72, 153, 0.85);
            white-space: nowrap;
            animation: ecsSparkUp 1.15s ease-out forwards;
        }
        @keyframes ecsSparkUp {
            0% { opacity: 1; transform: translate(-50%, 0) scale(0.8); }
            100% { opacity: 0; transform: translate(-50%, -48px) scale(1.18); }
        }

        /* === 9. URSULA 5 TAY & ĐỘI ROBOT XANH LAM MINUTEMEN === */
        .ecs-ursula-parade {
            position: absolute; right: -640px; bottom: 26px;
            display: flex; align-items: flex-end; gap: 22px;
            animation: ecsUrsulaFloatAcross 7.8s linear forwards;
            will-change: transform;
        }
        @keyframes ecsUrsulaFloatAcross {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(calc(-100vw - 760px), 0, 0); }
        }
        .ecs-bot-unit {
            position: relative; display: flex; flex-direction: column; align-items: center;
            animation: ecsBotHover 1.1s ease-in-out infinite alternate;
        }
        .ecs-bot-unit.is-ursula {
            pointer-events: auto; cursor: pointer;
        }
        .ecs-bot-unit.is-ursula.salute img {
            animation: ecsUrsulaSalute 0.55s cubic-bezier(0.22, 1.45, 0.36, 1) 1 !important;
        }
        .ecs-bot-unit img {
            width: 108px; height: 132px; object-fit: cover; border-radius: 14px;
            border: 2px solid rgba(56, 189, 248, 0.78);
            box-shadow: 0 10px 24px rgba(14, 165, 233, 0.45), 0 0 16px rgba(0, 0, 0, 0.72);
        }
        .ecs-bot-unit.is-ursula img {
            width: 124px; height: 152px; border-color: #c084fc;
            box-shadow: 0 12px 30px rgba(168, 85, 247, 0.65), 0 0 18px rgba(192, 132, 252, 0.42);
        }
        .ecs-bot-unit.is-gutsy img {
            width: 118px; height: 118px; object-fit: contain; border: none; border-radius: 0;
            box-shadow: none; filter: drop-shadow(0 10px 16px rgba(52, 211, 153, 0.55));
        }
        .ecs-bot-thruster {
            width: 34px; height: 12px; margin-top: 4px; border-radius: 50%;
            background: radial-gradient(circle, rgba(251, 191, 36, 0.92), rgba(249, 115, 22, 0.45), transparent 72%);
            filter: blur(2px); animation: ecsThrusterPulse 0.25s ease-in-out infinite alternate;
        }
        @keyframes ecsBotHover {
            0% { transform: translateY(0) rotate(-1.5deg); }
            100% { transform: translateY(-14px) rotate(1.5deg); }
        }
        @keyframes ecsUrsulaSalute {
            0% { transform: scale(1) rotate(0deg); }
            45% { transform: scale(1.18) translateY(-18px) rotate(-8deg); }
            100% { transform: scale(1) rotate(0deg); }
        }
        @keyframes ecsThrusterPulse {
            0% { transform: scaleX(0.85); opacity: 0.65; }
            100% { transform: scaleX(1.22); opacity: 1; }
        }

        /* === 10. BÃO TUYẾT BẮC CỰC: SUOMI & BALTHILDE + KOLEDA CAMEO === */
        .ecs-snow-layer {
            position: absolute; inset: 0; pointer-events: none; overflow: hidden;
            animation: ecsSnowFade 6.4s ease-out forwards;
        }
        @keyframes ecsSnowFade {
            0% { opacity: 0; }
            10% { opacity: 1; }
            84% { opacity: 1; }
            100% { opacity: 0; }
        }
        .ecs-snowflake {
            position: absolute; top: -20px; border-radius: 50%;
            background: radial-gradient(circle, #ffffff 0%, #bae6fd 68%, transparent 100%);
            box-shadow: 0 0 8px rgba(186, 230, 253, 0.85);
            animation: ecsSnowFall linear forwards;
        }
        @keyframes ecsSnowFall {
            0% { transform: translate3d(0, 0, 0); opacity: 0.95; }
            100% { transform: translate3d(-180px, 108vh, 0); opacity: 0.15; }
        }
        .ecs-arctic-duo {
            position: absolute; left: -460px; bottom: 26px;
            display: flex; align-items: flex-end; gap: 26px;
            animation: ecsArcticSlide 6.0s cubic-bezier(0.22, 0.65, 0.36, 1) forwards;
            will-change: transform;
        }
        @keyframes ecsArcticSlide {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(calc(100vw + 580px), 0, 0); }
        }
        .ecs-arctic-char {
            position: relative; display: flex; flex-direction: column; align-items: center;
            pointer-events: auto; cursor: pointer;
            animation: ecsBotHover 0.85s ease-in-out infinite alternate;
        }
        .ecs-arctic-char img.chibi {
            width: 98px; height: 98px; object-fit: contain;
            filter: drop-shadow(0 8px 16px rgba(56, 189, 248, 0.65));
        }
        .ecs-arctic-char img.prop {
            width: 148px; height: auto; margin-top: -16px; object-fit: contain;
            border-radius: 6px; border: 1.5px solid rgba(125, 211, 252, 0.65);
            background: rgba(15, 23, 42, 0.88); padding: 3px 6px;
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.68);
        }
        .ecs-koleda-cameo {
            position: fixed; right: 24px; bottom: -160px; z-index: 10000;
            display: flex; flex-direction: column; align-items: flex-end; gap: 6px;
            pointer-events: auto; cursor: pointer;
            animation: ecsKoledaPeek 5.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .ecs-koleda-cameo img {
            width: 106px; height: 106px; object-fit: contain;
            filter: drop-shadow(0 8px 18px rgba(148, 163, 184, 0.72));
        }
        @keyframes ecsKoledaPeek {
            0%, 18% { transform: translateY(0); opacity: 0; }
            30%, 78% { transform: translateY(-174px); opacity: 1; }
            100% { transform: translateY(0); opacity: 0; }
        }

        /* === 11. SÓNG RADIO MINUTEMEN & ĐỘT KÍCH POL-03 === */
        .ecs-radio-sweep {
            position: absolute; inset: 0; pointer-events: none;
            background:
                repeating-linear-gradient(180deg, rgba(52, 211, 153, 0.08) 0px, rgba(52, 211, 153, 0.08) 2px, transparent 2px, transparent 5px),
                linear-gradient(90deg, transparent 0%, rgba(16, 185, 129, 0.24) 48%, rgba(52, 211, 153, 0.42) 50%, rgba(16, 185, 129, 0.18) 52%, transparent 100%);
            animation: ecsRadioScan 2.6s ease-out forwards;
        }
        @keyframes ecsRadioScan {
            0% { transform: translateX(-100%); opacity: 0.95; }
            100% { transform: translateX(100%); opacity: 0; }
        }
        .ecs-mm-beacon {
            position: absolute; top: 16%; left: 50%; transform: translateX(-50%);
            display: inline-flex; align-items: center; gap: 12px; padding: 10px 18px; border-radius: 12px;
            background: rgba(5, 24, 17, 0.94); border: 2px solid #34d399;
            box-shadow: 0 0 36px rgba(16, 185, 129, 0.55), 0 12px 30px rgba(0, 0, 0, 0.78);
            animation: ecsPillPop 4.8s ease forwards;
        }
        .ecs-mm-beacon img {
            width: 48px; height: 48px; border-radius: 8px; object-fit: contain;
            border: 1px solid rgba(52, 211, 153, 0.65);
        }
        .ecs-mm-beacon-txt {
            font-family: "Chakra Petch", var(--font-mono, monospace); font-size: 15px; font-weight: 800;
            color: #a7f3d0; letter-spacing: 0.05em; text-shadow: 0 0 10px rgba(52, 211, 153, 0.6);
        }
        .ecs-pol03-charge {
            position: absolute; left: -520px; bottom: 24px;
            display: flex; align-items: flex-end; gap: 20px;
            animation: ecsPolCharge 5.6s cubic-bezier(0.24, 0.72, 0.34, 1) forwards;
            will-change: transform;
        }
        @keyframes ecsPolCharge {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(calc(100vw + 640px), 0, 0); }
        }
        .ecs-pol-unit {
            position: relative; display: flex; flex-direction: column; align-items: center;
            animation: ecsMaylingSprint 0.24s ease-in-out infinite alternate;
        }
        .ecs-pol-unit img.chibi {
            width: 96px; height: 96px; object-fit: contain;
            filter: drop-shadow(0 8px 16px rgba(52, 211, 153, 0.58));
        }
        .ecs-pol-chibi-stage {
            position: relative; width: 96px; height: 96px; overflow: visible;
            display: flex; align-items: center; justify-content: center;
        }
        .ecs-pol-ppsh-wrap {
            position: absolute; left: 26px; bottom: 15px; z-index: 3;
            display: inline-flex; align-items: center; pointer-events: none;
            transform: rotate(-2deg); transform-origin: left center;
        }
        .ecs-pol-ppsh-wrap img {
            width: 108px; height: auto; object-fit: contain;
            filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.8));
        }
        .ecs-muzzle-flash {
            position: absolute; right: -20px; top: 24%; transform: translateY(-50%);
            width: 28px; height: 28px; border-radius: 50%;
            background: radial-gradient(circle, #ffffff 0%, #fde047 38%, #f97316 68%, transparent 80%);
            box-shadow: 0 0 18px #fbbf24;
            animation: ecsMuzzleBlink 0.11s linear infinite;
        }
        @keyframes ecsMuzzleBlink {
            0%, 49% { opacity: 1; transform: translateY(-50%) scale(1.15); }
            50%, 100% { opacity: 0.15; transform: translateY(-50%) scale(0.55); }
        }

        /* === 12. ĐỘI HÌNH 6 ROBOT WATTZ ELECTRONICS (VOICE GỐC FO4 + LASER ĐỎ) === */
        .ecs-wattz-banner {
            position: absolute; top: 14%; left: 50%; transform: translateX(-50%);
            display: inline-flex; align-items: center; gap: 10px; padding: 9px 18px; border-radius: 12px;
            background: rgba(24, 8, 12, 0.94); border: 2px solid #ef4444;
            box-shadow: 0 0 34px rgba(239, 68, 68, 0.52), 0 12px 28px rgba(0, 0, 0, 0.82);
            font-family: "Chakra Petch", var(--font-mono, monospace); font-size: 13.5px; font-weight: 800;
            color: #fecaca; letter-spacing: 0.05em; white-space: nowrap;
            animation: ecsPillPop 8.6s ease forwards;
        }
        .ecs-wattz-parade {
            position: absolute; left: -900px; bottom: 26px;
            display: flex; align-items: flex-end; gap: 16px;
            animation: ecsWattzMarch 10.2s linear forwards;
            will-change: transform;
        }
        @keyframes ecsWattzMarch {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(calc(100vw + 1050px), 0, 0); }
        }
        .ecs-wattz-unit {
            position: relative; display: flex; flex-direction: column; align-items: center;
            pointer-events: auto; cursor: pointer; user-select: none;
            transition: filter 0.15s ease;
        }
        .ecs-wattz-unit:hover { filter: brightness(1.16) drop-shadow(0 0 16px rgba(251, 191, 36, 0.72)); }
        .ecs-wattz-unit.clicked .ecs-wattz-sprite { transform: scale(1.12); }
        .ecs-wattz-sprite {
            position: relative; display: flex; align-items: center; justify-content: center;
            transition: transform 0.14s ease;
        }
        .ecs-wattz-sprite img {
            display: block; object-fit: contain; pointer-events: none;
            filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.78));
        }
        .ecs-wattz-unit.is-protectron .ecs-wattz-sprite {
            animation: ecsProtWaddle 0.58s ease-in-out infinite alternate;
        }
        .ecs-wattz-unit.is-protectron .ecs-wattz-sprite img { height: 122px; width: auto; }
        @keyframes ecsProtWaddle {
            0% { transform: translateY(0) rotate(-4.5deg); }
            100% { transform: translateY(-4px) rotate(4.5deg); }
        }
        .ecs-wattz-unit.is-handy { margin-bottom: 24px; }
        .ecs-wattz-unit.is-handy .ecs-wattz-sprite {
            animation: ecsHandyHover 1.05s ease-in-out infinite alternate;
        }
        .ecs-wattz-unit.is-handy .ecs-wattz-sprite img { height: 112px; width: auto; }
        .ecs-wattz-unit.is-gutsy { margin-bottom: 34px; margin-left: 8px; }
        .ecs-wattz-unit.is-gutsy .ecs-wattz-sprite {
            animation: ecsHandyHover 0.78s ease-in-out infinite alternate;
        }
        .ecs-wattz-unit.is-gutsy .ecs-wattz-sprite img {
            height: 126px; width: auto;
            filter: drop-shadow(0 0 14px rgba(239, 68, 68, 0.55)) drop-shadow(0 10px 18px rgba(0, 0, 0, 0.8));
        }
        @keyframes ecsHandyHover {
            0% { transform: translateY(0px) rotate(-1.5deg); }
            100% { transform: translateY(-12px) rotate(2deg); }
        }
        .ecs-wattz-thruster {
            position: absolute; bottom: -10px; left: 50%; transform: translateX(-50%);
            width: 24px; height: 22px; border-radius: 50% 50% 60% 60%;
            background: radial-gradient(circle at 50% 25%, #fffbeb 0%, #fbbf24 38%, #f97316 70%, transparent 90%);
            filter: blur(1px); opacity: 0.9; pointer-events: none;
            animation: ecsThrusterPulse 0.16s ease-in-out infinite alternate;
        }
        @keyframes ecsThrusterPulse {
            0% { transform: translateX(-50%) scaleY(0.85) scaleX(0.9); opacity: 0.72; }
            100% { transform: translateX(-50%) scaleY(1.22) scaleX(1.08); opacity: 1; }
        }
        .ecs-wattz-spark {
            position: absolute; left: 8px; bottom: 8px;
            width: 18px; height: 18px; border-radius: 50%; pointer-events: none;
            background: radial-gradient(circle, #ffffff 0%, #fef08a 42%, #f59e0b 72%, transparent 90%);
            box-shadow: 0 0 12px #fbbf24, 8px -6px 0 -6px #fde047, -7px 5px 0 -6px #fb923c;
            animation: ecsSparkFlicker 0.22s linear infinite;
        }
        @keyframes ecsSparkFlicker {
            0%, 40% { opacity: 1; transform: scale(1.15) rotate(0deg); }
            50%, 80% { opacity: 0.2; transform: scale(0.55) rotate(35deg); }
            100% { opacity: 0.95; transform: scale(1.05) rotate(60deg); }
        }
        .ecs-wattz-laser {
            position: absolute; left: 82%; top: 48%;
            height: 4px; width: 138px; border-radius: 99px; pointer-events: none;
            transform-origin: left center;
            background: linear-gradient(90deg, #ffffff 0%, #ff4d4d 24%, #ef4444 76%, rgba(239, 68, 68, 0) 100%);
            box-shadow: 0 0 10px #ef4444, 0 0 22px rgba(239, 68, 68, 0.85);
            animation: ecsLaserBolt 1.35s ease-out infinite;
        }
        .ecs-wattz-unit.is-gutsy .ecs-wattz-laser {
            left: 78%; top: 64%; height: 5px; width: 180px;
            animation-duration: 0.95s;
        }
        .ecs-wattz-laser::before {
            content: ""; position: absolute; left: -6px; top: 50%; transform: translateY(-50%);
            width: 14px; height: 14px; border-radius: 50%;
            background: radial-gradient(circle, #fff 0%, #fca5a5 45%, #ef4444 75%, transparent 90%);
        }
        @keyframes ecsLaserBolt {
            0%, 10% { opacity: 0; transform: scaleX(0.05) translateX(0); }
            18% { opacity: 1; transform: scaleX(1) translateX(6px); }
            34% { opacity: 0.95; transform: scaleX(1.15) translateX(48px); }
            46%, 100% { opacity: 0; transform: scaleX(0.3) translateX(96px); }
        }
        .ecs-wattz-unit .ecs-bubble {
            max-width: 175px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
            font-size: 10px; padding: 3px 8px;
        }
    `;

    let layerEl = null;
    let toggleBtnEl = null;

    function ensureUi() {
        if (!document.getElementById("elmoCutsceneStyles")) {
            const st = document.createElement("style");
            st.id = "elmoCutsceneStyles";
            st.textContent = ECS_CSS;
            document.head.appendChild(st);
        }
        if (!layerEl) {
            layerEl = document.getElementById("elmoCutsceneLayer");
            if (!layerEl) {
                layerEl = document.createElement("div");
                layerEl.id = "elmoCutsceneLayer";
                layerEl.className = "ecs-overlay";
                layerEl.setAttribute("aria-hidden", "true");
                document.body.appendChild(layerEl);
            }
        }
        if (!toggleBtnEl) {
            toggleBtnEl = document.getElementById("elmoCutsceneToggleBtn");
            if (!toggleBtnEl) {
                toggleBtnEl = document.createElement("button");
                toggleBtnEl.type = "button";
                toggleBtnEl.id = "elmoCutsceneToggleBtn";
                toggleBtnEl.className = "ecs-toggle-btn";
                toggleBtnEl.title = `Bật / Tắt ${CUTSCENE_CATALOG.length} hiệu ứng Special Cutscene (Cooldown thông minh 120s)`;
                toggleBtnEl.addEventListener("click", () => {
                    setEnabled(!enabled);
                    notify(enabled
                        ? `🎬 Special Cutscenes: ĐÃ BẬT! (${CUTSCENE_CATALOG.length} hiệu ứng sống động & tương tác đang hoạt động)`
                        : "🎬 Special Cutscenes: ĐÃ TẮT (ưu tiên chế độ tĩnh gọn nhẹ)");
                });
                document.body.appendChild(toggleBtnEl);
            }
            syncToggleBtn();
        }
    }

    function syncToggleBtn() {
        if (!toggleBtnEl) return;
        toggleBtnEl.textContent = enabled ? "🎬 Cutscene: BẬT" : "🎬 Cutscene: TẮT";
        toggleBtnEl.classList.toggle("off", !enabled);
        toggleBtnEl.setAttribute("aria-pressed", enabled ? "true" : "false");
    }

    function setEnabled(val) {
        enabled = Boolean(val);
        try { localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0"); } catch (_) {}
        syncToggleBtn();
        if (!enabled && layerEl) layerEl.innerHTML = "";
    }

    function shakeShell() {
        const sh = document.querySelector(".shell");
        if (!sh) return;
        sh.classList.remove("ecs-shaking");
        void sh.offsetWidth;
        sh.classList.add("ecs-shaking");
        setTimeout(() => sh.classList.remove("ecs-shaking"), 520);
    }

    // Cooldown thông minh 120s cho các cảnh tự động (auto); tự tắt khi bật ☕ Đọc Tĩnh; bấm xem lại thủ công (force=true) chạy ngay!
    function canFire(name, force, isManualUserAction) {
        if (!enabled && !force) return false;
        if (!force && document.body && document.body.classList.contains("reader-calm-mode")) return false;
        const expOv = document.getElementById("expeditionOverlay");
        if (!force && expOv && expOv.classList.contains("open")) return false;
        const now = Date.now();
        if (force) return true;
        const cd = isManualUserAction ? 5000 : AUTO_COOLDOWN_MS;
        if (lastAutoAt[name] && (now - lastAutoAt[name]) < cd) return false;
        if (!isManualUserAction && lastAnyAutoAt && (now - lastAnyAutoAt) < 45000) return false;
        lastAutoAt[name] = now;
        if (!isManualUserAction) lastAnyAutoAt = now;
        return true;
    }

    // === 1. KLUKAI'S SPEED STAR DRIFT ===
    function runKlukaiDrift(force, isManual) {
        if (!canFire("klukai_drift", force, isManual)) return false;
        ensureUi();
        shakeShell();
        playSynthSfx("klukai_drift");

        const skids = document.createElement("div");
        skids.className = "ecs-klukai-skids";
        const smoke = document.createElement("div");
        smoke.className = "ecs-klukai-smoke";
        const bike = document.createElement("div");
        bike.className = "ecs-klukai-bike";
        bike.innerHTML = `<img src="${ASSETS.klukaiSpeedStar}" alt="Klukai Speed Star" decoding="async" onerror="this.src='${ASSETS.klukaiChibi}'">`;
        const tag = document.createElement("div");
        tag.className = "ecs-klukai-tag";
        tag.textContent = pickQuote("klukai_drift");

        layerEl.appendChild(skids);
        layerEl.appendChild(smoke);
        layerEl.appendChild(bike);
        layerEl.appendChild(tag);

        // Bung các hạt khói tím Ăn Mòn dọc đường chạy của bánh sau
        const puffTimers = [];
        for (let i = 0; i < 9; i++) {
            const tm = setTimeout(() => {
                if (!layerEl) return;
                const pf = document.createElement("div");
                pf.className = "ecs-corr-puff";
                pf.style.left = `${Math.round(8 + i * 10)}vw`;
                pf.style.bottom = `calc(15.5vh + ${Math.round(Math.random() * 24)}px)`;
                layerEl.appendChild(pf);
                setTimeout(() => pf.remove(), 1400);
            }, 90 + i * 115);
            puffTimers.push(tm);
        }

        setTimeout(() => {
            puffTimers.forEach(clearTimeout);
            skids.remove(); smoke.remove(); bike.remove(); tag.remove();
        }, 3550);
        markSeen("klukai_drift");
        return true;
    }

    // === 2. SOPPO DINERGATES PARADE (Nhún lệch pha + sóng âm Banana + bấm lộn nhào +1 Mảnh!) ===
    function runSoppoDinergates(force, isManual) {
        if (!canFire("soppo_dinergates", force, isManual)) return false;
        ensureUi();
        playSynthSfx("soppo_dinergates");

        const train = document.createElement("div");
        train.className = "ecs-dinergate-train";
        const units = [
            { cls: "lead", src: ASSETS.dinergateLead, alt: "Dinergate Lead", bubble: "Jr.!", delay: "0.00s" },
            { cls: "mini", src: ASSETS.dinergateMini, alt: "Dinergate Mini", bubble: "", delay: "0.14s" },
            { cls: "banana", src: ASSETS.dinergateBanana, alt: "RO635 Banana Dinergate", bubble: "🍌 Banana!", delay: "0.26s", isBanana: true },
            { cls: "mini", src: ASSETS.dinergateMini, alt: "Dinergate Mini", bubble: "", delay: "0.39s" },
            { cls: "mini", src: ASSETS.dinergateMini, alt: "Dinergate Mini", bubble: "Jr.~", delay: "0.52s" },
        ];
        train.innerHTML = units.map((u, idx) => `
            <div class="ecs-dino-unit ${u.cls}" data-dino-idx="${idx}" style="animation-delay:${u.delay};" title="Bấm vào Dinergate để lộn nhào kêu Jr.! (+1 Mảnh)">
                ${u.bubble ? `<span class="ecs-bubble">${u.bubble}</span>` : ""}
                ${u.isBanana ? `<span class="ecs-banana-wave"></span><span class="ecs-banana-wave w2"></span>` : ""}
                <img src="${u.src}" alt="${u.alt}" decoding="async">
            </div>
        `).join("");

        const cap = document.createElement("div");
        cap.className = "ecs-bottom-caption";
        cap.style.borderColor = "#fbbf24";
        cap.style.color = "#fef08a";
        cap.textContent = pickQuote("soppo_dinergates");

        train.addEventListener("click", (ev) => {
            const unitEl = ev.target.closest(".ecs-dino-unit");
            if (!unitEl) return;
            ev.stopPropagation();
            unitEl.classList.remove("flipped");
            void unitEl.offsetWidth;
            unitEl.classList.add("flipped");
            playSynthSfx("dino_flip");

            const rect = unitEl.getBoundingClientRect();
            const rewarded = unitEl.dataset.rewarded === "1";
            unitEl.dataset.rewarded = "1";
            const burst = document.createElement("div");
            burst.className = "ecs-spark-burst";
            burst.style.left = `${rect.left + rect.width / 2}px`;
            burst.style.top = `${rect.top}px`;
            if (!rewarded) {
                if (typeof window.__elmoGrantAchReward === "function") {
                    window.__elmoGrantAchReward({ cores: 1 });
                }
                burst.textContent = "🤖 Jr.! (+1 Mảnh)";
                notify("🤖 Dinergate lộn nhào vui sướng kêu 'Jr.!' — Tặng Chỉ huy +1 Mảnh Tái Cấu Trúc!");
            } else {
                burst.textContent = "🤖 Jr.~!";
            }
            layerEl.appendChild(burst);
            setTimeout(() => burst.remove(), 1150);
        });

        layerEl.appendChild(train);
        layerEl.appendChild(cap);
        setTimeout(() => { train.remove(); cap.remove(); }, 8400);
        markSeen("soppo_dinergates");
        return true;
    }

    // === 3. DORO DASH (Chạy nhún 4 chân + vệt sao hồng + bấm trúng bung pháo giấy!) ===
    function runDoroDash(force, isManual) {
        if (!canFire("doro_dash", force, isManual)) return false;
        ensureUi();
        playSynthSfx("doro_dash");

        const runner = document.createElement("div");
        runner.className = "ecs-doro-runner";
        const topPct = Math.round(22 + Math.random() * 44);
        runner.style.top = `${topPct}vh`;
        runner.title = "BẮT LẤY CỤC HỒNG DORO!!";
        runner.innerHTML = `
            <span class="ecs-bubble" style="border-color:#ff4d94; color:#fbcfe8;">${pickQuote("doro_dash")}</span>
            <div class="ecs-doro-sprite">
                <img src="${ASSETS.doro}" alt="Doro" decoding="async">
            </div>
        `;

        let caught = false;
        const starTimer = setInterval(() => {
            if (caught || !runner.isConnected || !layerEl) {
                clearInterval(starTimer);
                return;
            }
            const r = runner.getBoundingClientRect();
            if (r.right < 0 || r.left > window.innerWidth) return;
            const st = document.createElement("div");
            st.className = "ecs-doro-star";
            st.textContent = Math.random() < 0.5 ? "✦" : "★";
            st.style.left = `${Math.round(r.left + 8)}px`;
            st.style.top = `${Math.round(r.top + r.height * 0.55 + (Math.random() * 20 - 10))}px`;
            layerEl.appendChild(st);
            setTimeout(() => st.remove(), 880);
        }, 125);

        runner.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (caught) return;
            caught = true;
            clearInterval(starTimer);
            const rect = runner.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            runner.remove();
            playSynthSfx("doro_catch");

            // Bung 18 mảnh pháo giấy sắc màu!
            const palette = ["#ff4d94", "#fde047", "#38bdf8", "#a855f7", "#34d399", "#fb923c"];
            for (let i = 0; i < 18; i++) {
                const cf = document.createElement("div");
                cf.className = "ecs-confetti";
                const ang = (Math.PI * 2 * i) / 18 + (Math.random() * 0.25);
                const dist = 55 + Math.random() * 75;
                cf.style.left = `${cx}px`;
                cf.style.top = `${cy}px`;
                cf.style.background = palette[i % palette.length];
                cf.style.setProperty("--dx", `${Math.round(Math.cos(ang) * dist)}px`);
                cf.style.setProperty("--dy", `${Math.round(Math.sin(ang) * dist - 20)}px`);
                cf.style.setProperty("--rot", `${Math.round(Math.random() * 480 - 240)}deg`);
                layerEl.appendChild(cf);
                setTimeout(() => cf.remove(), 1100);
            }

            const burst = document.createElement("div");
            burst.className = "ecs-spark-burst";
            burst.style.left = `${cx}px`;
            burst.style.top = `${cy}px`;
            burst.textContent = "🩷 DORORORO~!! BẮT DÍNH DORO!";
            layerEl.appendChild(burst);
            setTimeout(() => burst.remove(), 1250);
            notify("🩷 BẮT DÍNH CỤC HỒNG DORO! 'Dorororo~!! Chỉ huy phản xạ đỉnh quá đi~!'");
            recordAch("ee_doro_catch", 1);
        });

        layerEl.appendChild(runner);
        setTimeout(() => {
            clearInterval(starTimer);
            if (!caught) runner.remove();
        }, 3500);
        markSeen("doro_dash");
        return true;
    }

    // === 4. MECHTY SLEEP BOX (Chữ Zzz bay lên + bấm chọc chăn đổi thoại ngẫu nhiên!) ===
    function runMechtySleep(force, isManual) {
        if (!canFire("mechty_sleep", force, isManual)) return false;
        ensureUi();
        playSynthSfx("mechty_sleep");

        const quotes = CATALOG_BY_ID["mechty_sleep"].quotes;
        let qIdx = Math.floor(Math.random() * quotes.length);

        const box = document.createElement("div");
        box.className = "ecs-mechty-box";
        box.title = "Bấm chọc vào chăn Mechty để đổi câu thoại!";
        box.innerHTML = `
            <span class="ecs-zzz-item">Z</span>
            <span class="ecs-zzz-item z2">z</span>
            <span class="ecs-zzz-item z3">z</span>
            <div class="ecs-mechty-ava">
                ${(() => { const r = resolveCutsceneChibi("mechtyChibi"); return `<img class="${r.isAnim ? "is-webp-anim" : ""}" src="${r.src}" alt="Mechty Chibi" decoding="async">`; })()}
                <div class="ecs-mechty-blanket"></div>
            </div>
            <div style="min-width:0; flex:1;">
                <div style="font-family:'JetBrains Mono',monospace; font-size:10px; color:#94a3b8; font-weight:700;">H.I.D.E. 404 // SLEEP POD · CHỌT CHĂN</div>
                <div class="ecs-mechty-quote" style="font-family:'Chakra Petch',sans-serif; font-size:13px; color:#f1f5f9; font-weight:700; margin-top:2px; line-height:1.35;">${quotes[qIdx]}</div>
            </div>
            <img src="${ASSETS.mechtyCat}" alt="" style="width:42px; height:42px; object-fit:contain; opacity:0.92; flex-shrink:0;" decoding="async">
        `;

        box.addEventListener("click", (ev) => {
            ev.stopPropagation();
            qIdx = (qIdx + 1) % quotes.length;
            const qEl = box.querySelector(".ecs-mechty-quote");
            if (qEl) qEl.textContent = quotes[qIdx];
            box.classList.remove("poked");
            void box.offsetWidth;
            box.classList.add("poked");
            playSynthSfx("mechty_sleep");
            recordAch("chibi_poke", "gfl2_mechty");
        });

        layerEl.appendChild(box);
        setTimeout(() => box.remove(), 6600);
        markSeen("mechty_sleep");
        return true;
    }

    // === 5. SINBREAKER / MINI-NUKE DROP (Bóng rơi -> Chớp sáng + Sóng xung kích + Nứt kính + Bass trầm!) ===
    function runSinbreakerDrill(force, isManual) {
        if (!canFire("sinbreaker_drill", force, isManual)) return false;
        ensureUi();
        playSynthSfx("sinbreaker_drill");
        setTimeout(shakeShell, 340);

        const shadow = document.createElement("div");
        shadow.className = "ecs-nuke-shadow";
        const nuke = document.createElement("div");
        nuke.className = "ecs-nuke-drop";
        nuke.innerHTML = `<img src="${ASSETS.miniNuke}" alt="Fallout 4 Mini Nuke" decoding="async">`;
        const flash = document.createElement("div");
        flash.className = "ecs-nuke-flash";
        const crack = document.createElement("div");
        crack.className = "ecs-glass-crack";
        const shock = document.createElement("div");
        shock.className = "ecs-nuke-shockwave";
        shock.innerHTML = `<img src="${ASSETS.voymastinaLogo}" alt="Sinbreaker Impact" decoding="async">`;
        const cap = document.createElement("div");
        cap.className = "ecs-bottom-caption";
        cap.style.borderColor = "#f59e0b";
        cap.style.color = "#fef3c7";
        cap.textContent = pickQuote("sinbreaker_drill");

        layerEl.appendChild(shadow);
        layerEl.appendChild(nuke);
        layerEl.appendChild(flash);
        layerEl.appendChild(crack);
        layerEl.appendChild(shock);
        layerEl.appendChild(cap);
        setTimeout(() => {
            shadow.remove(); nuke.remove(); flash.remove(); crack.remove(); shock.remove(); cap.remove();
        }, 2800);
        markSeen("sinbreaker_drill");
        return true;
    }

    // === 6. ZENER CRT GLITCH (RGB Split + Scanlines + Mã Hex chạy nhanh + H.I.D.E. 404 + Leva & Lenna!) ===
    function runZenerGlitch(force, isManual) {
        if (!canFire("zener_glitch", force, isManual)) return false;
        ensureUi();
        playSynthSfx("zener_glitch");

        const hexLines = [];
        for (let i = 0; i < 24; i++) {
            const addr = (0x404000 + i * 16).toString(16).toUpperCase();
            const words = Array.from({ length: 8 }, () => Math.floor(Math.random() * 0xFFFF).toString(16).padStart(4, "0").toUpperCase()).join(" ");
            hexLines.push(`0x${addr}  ${words}  // HIDE_404::ZENER_SYNC`);
        }

        const crt = document.createElement("div");
        crt.className = "ecs-zener-crt";
        crt.innerHTML = `
            <div class="ecs-zener-hex">${hexLines.join("\n")}</div>
            <div class="ecs-zener-stage">
                ${(() => { const r = resolveCutsceneChibi("levaChibi"); return `<img class="ecs-zener-chibi ${r.isAnim ? "is-webp-anim" : ""}" src="${r.src}" alt="Leva (UMP45)" decoding="async">`; })()}
                <img class="ecs-zener-logo" src="${ASSETS.hide404Logo}" alt="H.I.D.E. 404 Official Logo" decoding="async">
                ${(() => { const r = resolveCutsceneChibi("lennaChibi"); return `<img class="ecs-zener-chibi ${r.isAnim ? "is-webp-anim" : ""}" src="${r.src}" alt="Lenna (UMP9)" decoding="async">`; })()}
            </div>
            <div style="position:relative; z-index:2; font-family:'JetBrains Mono',monospace; font-size:14.5px; font-weight:800; color:#6ee7b7; letter-spacing:0.12em; text-shadow:0 0 14px #10b981; text-align:center; padding:0 16px;">${pickQuote("zener_glitch")}</div>
        `;
        layerEl.appendChild(crt);
        setTimeout(() => crt.remove(), 1500);
        markSeen("zener_glitch");
        return true;
    }

    // === 7. BASTI CUTIE MINE (Skill_BastiSSR_Active_2 rơi nảy gia tốc + đèn bíp nhanh khi hover -> nổ màn sương!) ===
    let activeMineEl = null;
    function runBastiCutieMine(force, isManual) {
        if (!canFire("basti_cutie_mine", force, isManual)) return false;
        ensureUi();
        if (activeMineEl && activeMineEl.isConnected) return false;
        playSynthSfx("mine_drop");

        const mine = document.createElement("div");
        mine.className = "ecs-cutie-mine";
        mine.title = "💣 Mìn Cutie (Landmine Girl) của Basti — Bấm chuột để kích nổ màn sương tím hồng ăn mòn!!";
        mine.innerHTML = `
            <span class="ecs-bubble" style="border-color:#f472b6; color:#fbcfe8; font-size:10.5px;">Cutie Mine! 💗</span>
            <div class="ecs-mine-visual">
                <span class="ecs-mine-led"></span>
                <img class="mine-prop" src="${ASSETS.bastiCutieMine}" alt="Basti Cutie Mine (Landmine Girl)" decoding="async">
                <img class="mine-basti" src="${ASSETS.bastiChibi}" alt="Basti" decoding="async">
            </div>
        `;
        activeMineEl = mine;

        let hoverBeepTimer = null;
        const stopHoverBeep = () => {
            mine.classList.remove("hover-arming");
            if (hoverBeepTimer) { clearInterval(hoverBeepTimer); hoverBeepTimer = null; }
        };
        mine.addEventListener("mouseenter", () => {
            mine.classList.add("hover-arming");
            playSynthSfx("mine_beep");
            if (!hoverBeepTimer) {
                hoverBeepTimer = setInterval(() => {
                    if (!mine.isConnected) { stopHoverBeep(); return; }
                    playSynthSfx("mine_beep");
                }, 200);
            }
        });
        mine.addEventListener("mouseleave", stopHoverBeep);

        const despawnTimer = setTimeout(() => {
            stopHoverBeep();
            if (activeMineEl === mine) {
                mine.remove();
                activeMineEl = null;
            }
        }, 26000);

        mine.addEventListener("click", (ev) => {
            ev.stopPropagation();
            stopHoverBeep();
            clearTimeout(despawnTimer);
            mine.remove();
            activeMineEl = null;
            playSynthSfx("mine_boom");
            shakeShell();

            const mist = document.createElement("div");
            mist.className = "ecs-mine-mist";
            const ring = document.createElement("div");
            ring.className = "ecs-mine-ring";
            const bastiPop = document.createElement("img");
            bastiPop.className = "ecs-basti-pop";
            bastiPop.src = ASSETS.bastiChibi;
            bastiPop.alt = "Basti";
            const burst = document.createElement("div");
            burst.className = "ecs-spark-burst";
            burst.style.right = "42px";
            burst.style.bottom = "162px";
            burst.style.left = "auto";
            burst.style.color = "#f9a8d4";
            burst.textContent = "💥 CUTIE CORROSION BOOM!!";
            layerEl.appendChild(mist);
            layerEl.appendChild(ring);
            layerEl.appendChild(bastiPop);
            layerEl.appendChild(burst);
            setTimeout(() => { mist.remove(); ring.remove(); bastiPop.remove(); burst.remove(); }, 1600);
            notify(pickQuote("basti_cutie_mine"));
            recordAch("ee_mine_boom", 1);
        });

        layerEl.appendChild(mine);
        markSeen("basti_cutie_mine");
        return true;
    }

    // === 8. MAYLING RICE-WINE & WRENCH (Cờ-lê & vỏ bình xoay nảy parabol + Chibi Mayling hớt hải đuổi sau!) ===
    function runMaylingRicewine(force, isManual) {
        if (!canFire("mayling_ricewine", force, isManual)) return false;
        ensureUi();
        playSynthSfx("mayling_ricewine");

        const stage = document.createElement("div");
        stage.className = "ecs-mayling-stage";
        // Mayling chạy đuổi phía sau (bên trái), cờ-lê và bình rượu nảy parabol phía trước (bên phải)!
        stage.innerHTML = `
            <div class="ecs-mayling-chaser">
                <span class="ecs-bubble" style="border-color:#38bdf8; color:#bae6fd; font-size:10.5px;">💦 Đứng lại!!</span>
                <img src="${ASSETS.maylingChibi}" alt="Mayling Shen" decoding="async">
            </div>
            <div class="ecs-parabola-wrap">
                <img src="${ASSETS.wrench}" alt="Fallout 4 Wrench" decoding="async">
            </div>
            <div class="ecs-parabola-wrap p2">
                <img src="${ASSETS.wine}" alt="Fallout 4 Wine Bottle" decoding="async">
            </div>
        `;
        const cap = document.createElement("div");
        cap.className = "ecs-bottom-caption";
        cap.textContent = pickQuote("mayling_ricewine");

        layerEl.appendChild(stage);
        layerEl.appendChild(cap);
        setTimeout(() => { stage.remove(); cap.remove(); }, 4600);
        markSeen("mayling_ricewine");
        return true;
    }

    // === 9. URSULA 5 TAY & ĐỘI ROBOT XANH LAM MINUTEMEN (Bấm trúng Ursula nhún chào +2 Mảnh!) ===
    function runUrsulaParade(force, isManual) {
        if (!canFire("cs_ch4_ursula_parade", force, isManual)) return false;
        ensureUi();
        playSynthSfx("ursula_parade");

        const parade = document.createElement("div");
        parade.className = "ecs-ursula-parade";
        parade.innerHTML = `
            <div class="ecs-bot-unit is-ursula" data-ursula-tap="1" title="Bấm trúng Ursula 5 tay để nhún chào +2 Mảnh!">
                <span class="ecs-bubble" style="border-color:#c084fc; color:#f3e8ff;">🐙 Ursula · Tuyệt vời!</span>
                <img src="${ASSETS.ursulaSprite}" alt="Ursula 5 tay" decoding="async">
                <div class="ecs-bot-thruster"></div>
            </div>
            <div class="ecs-bot-unit" style="animation-delay:0.22s;">
                <span class="ecs-bubble" style="border-color:#38bdf8; color:#bae6fd;">🔵 Một vạch trắng!</span>
                <img src="${ASSETS.mrHandyBlue}" alt="Mr. Handy Xanh Lam" decoding="async">
                <div class="ecs-bot-thruster"></div>
            </div>
            <div class="ecs-bot-unit is-gutsy" style="animation-delay:0.42s;">
                <span class="ecs-bubble" style="border-color:#34d399; color:#a7f3d0;">💥 Hoo-ah!!</span>
                <img src="${ASSETS.mrGutsy}" alt="Mr. Gutsy" decoding="async">
                <div class="ecs-bot-thruster"></div>
            </div>
        `;

        const cap = document.createElement("div");
        cap.className = "ecs-bottom-caption";
        cap.style.borderColor = "#a855f7";
        cap.style.color = "#f3e8ff";
        cap.textContent = pickQuote("cs_ch4_ursula_parade");

        parade.addEventListener("click", (ev) => {
            const uEl = ev.target.closest("[data-ursula-tap]");
            if (!uEl) return;
            ev.stopPropagation();
            uEl.classList.remove("salute");
            void uEl.offsetWidth;
            uEl.classList.add("salute");
            const uVoices = WATTZ_ROBOT_VOICES.ursula || [];
            if (uVoices.length) {
                const uv = uVoices[Math.floor(Math.random() * uVoices.length)];
                playRobotVoiceClip(uv.file);
            }
            const rect = uEl.getBoundingClientRect();
            const rewarded = uEl.dataset.rewarded === "1";
            uEl.dataset.rewarded = "1";
            const burst = document.createElement("div");
            burst.className = "ecs-spark-burst";
            burst.style.left = `${rect.left + rect.width / 2}px`;
            burst.style.top = `${rect.top}px`;
            burst.style.color = "#e9d5ff";
            if (!rewarded) {
                if (typeof window.__elmoGrantAchReward === "function") {
                    window.__elmoGrantAchReward({ cores: 2 });
                }
                burst.textContent = "🐙 Ursula nhún chào! (+2 Mảnh)";
                notify("🐙 Ursula (5 tay tím thẫm) nhún chào Chỉ huy: 'Tuyệt vời. Thật sự tuyệt vời.' (+2 Mảnh Tái Cấu Trúc!)");
            } else {
                burst.textContent = "🐙 Hoo-ah~!";
            }
            layerEl.appendChild(burst);
            setTimeout(() => burst.remove(), 1150);
        });

        layerEl.appendChild(parade);
        layerEl.appendChild(cap);
        setTimeout(() => { parade.remove(); cap.remove(); }, 8000);
        markSeen("cs_ch4_ursula_parade");
        return true;
    }

    // === 10. BÃO TUYẾT BẮC CỰC: SUOMI & BALTHILDE KHOE THÉP PHẦN LAN + KOLEDA CAMEO ===
    function runArcticSteel(force, isManual) {
        if (!canFire("cs_t42_arctic_steel", force, isManual)) return false;
        ensureUi();
        playSynthSfx("arctic_steel");

        const snowLayer = document.createElement("div");
        snowLayer.className = "ecs-snow-layer";
        for (let i = 0; i < 26; i++) {
            const fl = document.createElement("span");
            fl.className = "ecs-snowflake";
            const sz = 4 + Math.random() * 6;
            fl.style.width = `${sz.toFixed(1)}px`;
            fl.style.height = `${sz.toFixed(1)}px`;
            fl.style.left = `${Math.random() * 110}%`;
            fl.style.animationDuration = `${(2.6 + Math.random() * 2.8).toFixed(2)}s`;
            fl.style.animationDelay = `${(Math.random() * 1.4).toFixed(2)}s`;
            snowLayer.appendChild(fl);
        }

        const duo = document.createElement("div");
        duo.className = "ecs-arctic-duo";
        duo.innerHTML = `
            <div class="ecs-arctic-char" title="Suomi khoe Valmet Rk 62">
                <span class="ecs-bubble" style="border-color:#38bdf8; color:#e0f2fe;">❄️ Valmet Rk 62!</span>
                ${(() => { const r = resolveCutsceneChibi("suomiChibi"); return `<img class="chibi ${r.isAnim ? "is-webp-anim" : ""}" src="${r.src}" alt="Suomi" decoding="async">`; })()}
                <img class="prop" src="${ASSETS.rk62Prop}" alt="Valmet Rk 62" decoding="async">
            </div>
            <div class="ecs-arctic-char" style="animation-delay:0.28s;" title="Balthilde khoe SAKO Rk 95 TP">
                <span class="ecs-bubble" style="border-color:#7dd3fc; color:#f0f9ff;">🔧 SAKO Rk 95 TP!</span>
                <img class="chibi" src="${ASSETS.balthildeChibi}" alt="Balthilde" decoding="async">
                <img class="prop" src="${ASSETS.rk95Prop}" alt="SAKO Rk 95 TP" decoding="async">
            </div>
        `;

        const koleda = document.createElement("div");
        koleda.className = "ecs-koleda-cameo";
        koleda.innerHTML = `
            <span class="ecs-bubble" style="border-color:#f59e0b; color:#fef08a;">🐺 Koleda: "Ruột vẫn nhà Kalashnikov nhé~"</span>
            ${(() => { const r = resolveCutsceneChibi("koledaChibi"); return `<img class="${r.isAnim ? "is-webp-anim" : ""}" src="${r.src}" alt="Koleda (AK-12)" decoding="async">`; })()}
        `;

        const cap = document.createElement("div");
        cap.className = "ecs-bottom-caption";
        cap.style.borderColor = "#38bdf8";
        cap.style.color = "#e0f2fe";
        cap.textContent = pickQuote("cs_t42_arctic_steel");

        koleda.addEventListener("click", (ev) => {
            ev.stopPropagation();
            playSynthSfx("arctic_steel");
            notify("🐺 KOLEDA: 'Hì hì, thép Bắc Cực xịn thật nhưng tim máy vẫn mang họ AK đấy nhé Suomi~'");
        });

        layerEl.appendChild(snowLayer);
        layerEl.appendChild(duo);
        layerEl.appendChild(koleda);
        layerEl.appendChild(cap);
        setTimeout(() => { snowLayer.remove(); duo.remove(); koleda.remove(); cap.remove(); }, 6500);
        markSeen("cs_t42_arctic_steel");
        return true;
    }

    // === 11. SÓNG RADIO MINUTEMEN & ĐỘT KÍCH POL-03 ===
    function runPol03Minutemen(force, isManual) {
        if (!canFire("cs_ch4_pol03_minutemen", force, isManual)) return false;
        ensureUi();
        shakeShell();
        playSynthSfx("pol03_minutemen");

        const sweep = document.createElement("div");
        sweep.className = "ecs-radio-sweep";

        const beacon = document.createElement("div");
        beacon.className = "ecs-mm-beacon";
        beacon.innerHTML = `
            <img src="${ASSETS.minutemenEmblem}" alt="Minutemen Emblem" decoding="async">
            <span class="ecs-mm-beacon-txt">📻 MINUTEMEN ĐÃ TRỞ LẠI! // POL-03 XUẤT KÍCH</span>
        `;

        const squad = document.createElement("div");
        squad.className = "ecs-pol03-charge";
        squad.innerHTML = `
            <div class="ecs-pol-unit" style="animation-delay:0.0s;">
                <span class="ecs-bubble" style="border-color:#34d399; color:#d1fae5;">⭐ Nagant!</span>
                ${(() => { const r = resolveCutsceneChibi("nagantChibi"); return `<img class="chibi ${r.isAnim ? "is-webp-anim" : ""}" src="${r.src}" alt="Nagant" decoding="async">`; })()}
            </div>
            <div class="ecs-pol-unit" style="animation-delay:0.12s;">
                <span class="ecs-bubble" style="border-color:#6ee7b7; color:#ecfdf5;">🎯 Mosin-Nagant!</span>
                ${(() => { const r = resolveCutsceneChibi("mosinChibi"); return `<img class="chibi ${r.isAnim ? "is-webp-anim" : ""}" src="${r.src}" alt="Mosin-Nagant" decoding="async">`; })()}
            </div>
            <div class="ecs-pol-unit ecs-pol-papasha" style="animation-delay:0.06s;">
                <span class="ecs-bubble" style="border-color:#fbbf24; color:#fef08a;">🔥 Xả băng PPSh-41!!</span>
                <div class="ecs-pol-chibi-stage">
                    ${(() => { const r = resolveCutsceneChibi("papashaChibi"); return `<img class="chibi ${r.isAnim ? "is-webp-anim" : ""}" src="${r.src}" alt="Papasha" decoding="async">`; })()}
                    <div class="ecs-pol-ppsh-wrap">
                        <img src="${ASSETS.ppsh41Prop}" alt="PPSh-41" decoding="async">
                        <span class="ecs-muzzle-flash"></span>
                    </div>
                </div>
            </div>
        `;

        const cap = document.createElement("div");
        cap.className = "ecs-bottom-caption";
        cap.style.borderColor = "#34d399";
        cap.style.color = "#a7f3d0";
        cap.textContent = pickQuote("cs_ch4_pol03_minutemen");

        layerEl.appendChild(sweep);
        layerEl.appendChild(beacon);
        layerEl.appendChild(squad);
        layerEl.appendChild(cap);
        setTimeout(() => { sweep.remove(); beacon.remove(); squad.remove(); cap.remove(); }, 5900);
        markSeen("cs_ch4_pol03_minutemen");
        return true;
    }

    // === 12. ĐỘI HÌNH 6 ROBOT WATTZ ELECTRONICS (2 PROTECTRON · 3 MR. HANDY · 1 MR. GUTSY + VOICE GỐC FO4) ===
    function runWattzRobots(force, isManual) {
        if (!canFire("cs_ch4_wattz_robots", force, isManual)) return false;
        ensureUi();
        shakeShell();

        const pickVoice = (role) => {
            const list = WATTZ_ROBOT_VOICES[role] || WATTZ_ROBOT_VOICES.handy;
            return list[Math.floor(Math.random() * list.length)];
        };

        const banner = document.createElement("div");
        banner.className = "ecs-wattz-banner";
        banner.innerHTML = `<span>⚡ WATTZ ELECTRONICS // CHẾ ĐỘ TRƯNG BÀY (6 ROBOT · BẤM NGHE VOICE FO4 +2 MẢNH)</span>`;

        const unitsSpec = [
            {
                id: "prot_green", role: "protectron", cls: "is-protectron",
                img: ASSETS.wattzProtectronGreen, name: "Protectron (Xanh Lá)",
                badge: "🛡️ Protectron", color: "#4ade80", textCol: "#dcfce7",
                laser: true, laserDelay: "0.25s", hoverOffset: "0px",
            },
            {
                id: "prot_blue", role: "protectron", cls: "is-protectron",
                img: ASSETS.wattzProtectronBlue, name: "Protectron (Xanh Lam)",
                badge: "🛡️ Protectron", color: "#38bdf8", textCol: "#e0f2fe",
                laser: true, laserDelay: "0.85s", hoverOffset: "0px",
            },
            {
                id: "handy_1", role: "handy", cls: "is-handy",
                img: ASSETS.wattzMrHandySilver, name: "Mr. Handy #1",
                badge: "⚙️ Mr. Handy", color: "#cbd5e1", textCol: "#f1f5f9",
                spark: true, thruster: true, hoverOffset: "20px",
            },
            {
                id: "handy_2", role: "handy", cls: "is-handy",
                img: ASSETS.wattzMrHandySilver, name: "Mr. Handy #2",
                badge: "⚙️ Mr. Handy", color: "#94a3b8", textCol: "#f8fafc",
                spark: true, thruster: true, hoverOffset: "44px",
            },
            {
                id: "handy_3", role: "handy", cls: "is-handy",
                img: ASSETS.wattzMrHandySilver, name: "Mr. Handy #3",
                badge: "⚙️ Mr. Handy", color: "#fbbf24", textCol: "#fef3c7",
                spark: true, thruster: true, hoverOffset: "28px",
            },
            {
                id: "gutsy_lead", role: "gutsy", cls: "is-gutsy",
                img: ASSETS.wattzMrGutsyGreen, name: "Mr. Gutsy Quân Đội",
                badge: "🎖️ Mr. Gutsy", color: "#ef4444", textCol: "#fecaca",
                laser: true, laserDelay: "0.05s", thruster: true, hoverOffset: "36px",
            },
        ];

        const parade = document.createElement("div");
        parade.className = "ecs-wattz-parade";
        parade.innerHTML = unitsSpec.map((u, idx) => `
            <div class="ecs-wattz-unit ${u.cls}" data-wattz-robot-role="${u.role}" data-wattz-robot-name="${u.name}" style="margin-bottom:${u.hoverOffset};" title="Bấm vào ${u.name} để phát thoại gốc Fallout 4 & nhận +2 Mảnh!">
                <span class="ecs-bubble" style="border-color:${u.color}; color:${u.textCol};">${u.badge}</span>
                <div class="ecs-wattz-sprite" style="animation-delay:${(idx * 0.14).toFixed(2)}s;">
                    <img src="${u.img}" alt="${u.name}" decoding="async">
                    ${u.thruster ? `<span class="ecs-wattz-thruster"></span>` : ""}
                    ${u.spark ? `<span class="ecs-wattz-spark"></span>` : ""}
                    ${u.laser ? `<span class="ecs-wattz-laser" style="animation-delay:${u.laserDelay};"></span>` : ""}
                </div>
            </div>
        `).join("");

        const cap = document.createElement("div");
        cap.className = "ecs-bottom-caption";
        cap.style.borderColor = "#ef4444";
        cap.style.color = "#fecaca";
        cap.textContent = pickQuote("cs_ch4_wattz_robots");

        // Phát chuỗi thoại gốc Fallout 4 theo nhịp đội hình (chỉ giọng nói thật 100%, không chèn tiếng bíp giả đè lên giọng)
        let userInteracted = false;
        const autoTimers = [];
        autoTimers.push(setTimeout(() => {
            if (!parade.isConnected || userInteracted) return;
            const v = pickVoice("gutsy");
            playRobotVoiceClip(v.file);
            cap.textContent = `🎖️ MR. GUTSY: "${v.text}"`;
        }, 260));
        autoTimers.push(setTimeout(() => {
            if (!parade.isConnected || userInteracted) return;
            const v = pickVoice("protectron");
            playRobotVoiceClip(v.file);
            cap.textContent = `🛡️ PROTECTRON: "${v.text}"`;
        }, 3600));
        autoTimers.push(setTimeout(() => {
            if (!parade.isConnected || userInteracted) return;
            const v = pickVoice("handy");
            playRobotVoiceClip(v.file);
            cap.textContent = `⚙️ MR. HANDY: "${v.text}"`;
        }, 6800));

        parade.addEventListener("click", (ev) => {
            const unitEl = ev.target.closest(".ecs-wattz-unit");
            if (!unitEl) return;
            ev.stopPropagation();
            userInteracted = true;
            autoTimers.forEach((t) => clearTimeout(t));

            const role = unitEl.dataset.wattzRobotRole || "handy";
            const rName = unitEl.dataset.wattzRobotName || "Robot Wattz";
            const v = pickVoice(role);
            playRobotVoiceClip(v.file);

            unitEl.classList.remove("clicked");
            void unitEl.offsetWidth;
            unitEl.classList.add("clicked");
            setTimeout(() => unitEl.classList.remove("clicked"), 240);

            const bub = unitEl.querySelector(".ecs-bubble");
            if (bub) bub.textContent = `"${v.text}"`;
            cap.textContent = `🔊 ${rName.toUpperCase()}: "${v.text}"`;

            const rect = unitEl.getBoundingClientRect();
            const rewarded = unitEl.dataset.rewarded === "1";
            unitEl.dataset.rewarded = "1";
            const burst = document.createElement("div");
            burst.className = "ecs-spark-burst";
            burst.style.left = `${rect.left + rect.width / 2}px`;
            burst.style.top = `${rect.top}px`;
            if (!rewarded) {
                if (typeof window.__elmoAddRedundantPieces === "function") {
                    window.__elmoAddRedundantPieces(2);
                } else if (typeof window.__elmoGrantAchReward === "function") {
                    window.__elmoGrantAchReward({ cores: 2 });
                }
                burst.textContent = "⚡ +2 Mảnh!";
                notify(`🤖 ${rName}: "${v.text}" — Thu thập +2 Mảnh Tái Cấu Trúc!`);
            } else {
                burst.textContent = "🔊 Voice FO4!";
            }
            layerEl.appendChild(burst);
            setTimeout(() => burst.remove(), 1200);
        });

        layerEl.appendChild(banner);
        layerEl.appendChild(parade);
        layerEl.appendChild(cap);
        setTimeout(() => {
            autoTimers.forEach((t) => clearTimeout(t));
            banner.remove();
            parade.remove();
            cap.remove();
        }, 10500);
        markSeen("cs_ch4_wattz_robots");
        return true;
    }

    function trigger(name, force = false, isManual = false) {
        switch (name) {
            case "klukai_drift": return runKlukaiDrift(force, isManual);
            case "soppo_dinergates": return runSoppoDinergates(force, isManual);
            case "doro_dash": return runDoroDash(force, isManual);
            case "mechty_sleep": return runMechtySleep(force, isManual);
            case "sinbreaker_drill": return runSinbreakerDrill(force, isManual);
            case "zener_glitch": return runZenerGlitch(force, isManual);
            case "basti_cutie_mine": return runBastiCutieMine(force, isManual);
            case "mayling_ricewine": return runMaylingRicewine(force, isManual);
            case "cs_ch4_ursula_parade": return runUrsulaParade(force, isManual);
            case "cs_t42_arctic_steel": return runArcticSteel(force, isManual);
            case "cs_ch4_pol03_minutemen": return runPol03Minutemen(force, isManual);
            case "cs_ch4_wattz_robots": return runWattzRobots(force, isManual);
            default: return false;
        }
    }

    // === AUTO-TRIGGER BINDINGS (Tôn trọng cooldown thông minh 120s) ===
    function bindAutoTriggers() {
        const searchEl = document.getElementById("searchInput");
        if (searchEl) {
            let last416 = "";
            let last404 = "";
            searchEl.addEventListener("input", () => {
                const v = String(searchEl.value || "").trim().toLowerCase();
                if ((v === "416" || v === "hk416" || v === "klukai") && last416 !== v) {
                    last416 = v;
                    trigger("klukai_drift", false, true);
                } else if (v !== "416" && v !== "hk416" && v !== "klukai") {
                    last416 = "";
                }
                if ((v === "404" || v === "hide404" || v === "leva" || v === "lenna") && last404 !== v) {
                    last404 = v;
                    trigger("zener_glitch", false, true);
                } else if (v !== "404" && v !== "hide404" && v !== "leva" && v !== "lenna") {
                    last404 = "";
                }
                if (v === "ursula") {
                    trigger("cs_ch4_ursula_parade", false, true);
                } else if (v === "pol-03" || v === "pol03" || v === "minutemen") {
                    trigger("cs_ch4_pol03_minutemen", false, true);
                } else if (v === "wattz" || v === "protectron" || v === "gutsy" || v === "automatron") {
                    trigger("cs_ch4_wattz_robots", false, true);
                }
            });
        }

        document.addEventListener("elmo:weapon-open", (ev) => {
            const w = ev && ev.detail;
            if (!w) return;
            const text = `${w.display_title || ""} ${w.raw_heading || ""} ${w.weapon_search_name || ""}`.toLowerCase();
            if (w.id === 370 || w.id === 371) {
                trigger("cs_t42_arctic_steel", false, false);
            } else if (w.id === 265 || w.id === 132 || w.id === 142 || /4-?bore|fat\s*man|ntw-?20|6p62|mini.?nuke|sinbreaker/.test(text)) {
                trigger("sinbreaker_drill", false, false);
            } else if (w.id === 282 || w.id === 59 || /\bm4a1\b|\bar-?15\b|\bm16|\bsopmod|\bcar-?15|\bmk18|\bst ar-?15/.test(text)) {
                trigger("soppo_dinergates", false, false);
            }
        });

        document.addEventListener("elmo:tab-change", () => {
            const roll = Math.random();
            if (roll < 0.05) trigger("doro_dash", false, false);
            else if (roll < 0.09) trigger("cs_ch4_wattz_robots", false, false);
        });

        let cornerClicks = [];
        document.addEventListener("click", (e) => {
            const x = e.clientX, y = e.clientY;
            const vw = window.innerWidth || 1280;
            const vh = window.innerHeight || 720;
            const inCorner = (x < 115 || x > vw - 115) && (y < 115 || y > vh - 115);
            if (!inCorner) return;
            const now = Date.now();
            cornerClicks = cornerClicks.filter((t) => now - t < 2400);
            cornerClicks.push(now);
            if (cornerClicks.length >= 5) {
                cornerClicks = [];
                trigger("doro_dash", false, true);
            }
        }, true);

        document.addEventListener("elmo:prod-start", (ev) => {
            const d = ev && ev.detail;
            if (d && d.mp === 404 && d.am === 404 && d.ra === 404 && d.pa === 230) {
                trigger("zener_glitch", false, true);
                recordAch("ee_prod_404", 1);
            }
        });

        let lastActivityMs = Date.now();
        let fired60 = false;
        let fired180 = false;
        const resetIdle = () => {
            lastActivityMs = Date.now();
            fired60 = false;
            fired180 = false;
        };
        ["mousemove", "mousedown", "keydown", "scroll", "touchstart"].forEach((evName) => {
            window.addEventListener(evName, resetIdle, { passive: true });
        });
        setInterval(() => {
            if (document.hidden) return;
            const idleSec = (Date.now() - lastActivityMs) / 1000;
            if (idleSec >= 60 && !fired60) {
                fired60 = true;
                trigger("soppo_dinergates", false, false);
            }
            if (idleSec >= 180 && !fired180) {
                fired180 = true;
                trigger("mechty_sleep", false, false);
            }
        }, 5000);

        const hr = new Date().getHours();
        if (hr >= 0 && hr < 4) {
            setTimeout(() => trigger("mechty_sleep", false, false), 5200);
        }

        let topSeenAt = 0;
        window.addEventListener("scroll", () => {
            const docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
            const vh = window.innerHeight || 720;
            if (docH - vh < 900) return;
            const y = window.scrollY || window.pageYOffset || 0;
            if (y <= 140) {
                topSeenAt = Date.now();
            } else if (topSeenAt && (y + vh >= docH - 160)) {
                const dt = Date.now() - topSeenAt;
                topSeenAt = 0;
                if (dt > 80 && dt < 2000) {
                    trigger("mayling_ricewine", false, false);
                }
            }
        }, { passive: true });

        setTimeout(() => {
            if (enabled && !document.hidden) trigger("basti_cutie_mine", false, false);
        }, 65000);
        setInterval(() => {
            if (!enabled || document.hidden) return;
            const r = Math.random();
            if (r < 0.35) trigger("basti_cutie_mine", false, false);
            else if (r < 0.55) trigger("cs_ch4_wattz_robots", false, false);
        }, 180000);
    }

    // V4.3: Map clip hoạt ảnh chiêu mộ 3D từng Doll (nướng tĩnh lúc build từ tools/v43_gfl2_cutscenes_manifest.json)
    const GACHA_3D_CLIPS = /*__V43_GACHA_CLIPS_MAP__*/ {"doll_balthilde":"assets/videos/gacha/doll_balthilde.mp4","doll_colphne":"assets/videos/gacha/doll_colphne.mp4","doll_faelynn":"assets/videos/gacha/doll_faelynn.mp4","doll_faye":"assets/videos/gacha/doll_faye.mp4","doll_florence":"assets/videos/gacha/doll_florence.mp4","doll_helen":"assets/videos/gacha/doll_helen.mp4","doll_krolik":"assets/videos/gacha/doll_krolik.mp4","doll_lainie":"assets/videos/gacha/doll_lainie.mp4","doll_lenna":"assets/videos/gacha/doll_lenna.mp4","doll_peritya":"assets/videos/gacha/doll_peritya.mp4","doll_sharkry":"assets/videos/gacha/doll_sharkry.mp4","doll_soppo":"assets/videos/gacha/doll_soppo.mp4","doll_tololo":"assets/videos/gacha/doll_tololo.mp4","doll_voymastina":"assets/videos/gacha/doll_voymastina.mp4","gfl2_agent":"assets/videos/gacha/gfl2_agent.mp4","gfl2_alva":"assets/videos/gacha/gfl2_alva.mp4","gfl2_andoris":"assets/videos/gacha/gfl2_andoris.mp4","gfl2_asteria":"assets/videos/gacha/gfl2_asteria.mp4","gfl2_basti":"assets/videos/gacha/gfl2_basti.mp4","gfl2_belka":"assets/videos/gacha/gfl2_belka.mp4","gfl2_cecilia":"assets/videos/gacha/gfl2_cecilia.mp4","gfl2_centaureissi":"assets/videos/gacha/gfl2_centaureissi.mp4","gfl2_cheeta":"assets/videos/gacha/gfl2_cheeta.mp4","gfl2_cheyanne":"assets/videos/gacha/gfl2_cheyanne.mp4","gfl2_daiyan":"assets/videos/gacha/gfl2_daiyan.mp4","gfl2_destroyer":"assets/videos/gacha/gfl2_destroyer.mp4","gfl2_dushevnaya":"assets/videos/gacha/gfl2_dushevnaya.mp4","gfl2_eagletta":"assets/videos/gacha/gfl2_eagletta.mp4","gfl2_groza":"assets/videos/gacha/gfl2_groza.mp4","gfl2_harpsy":"assets/videos/gacha/gfl2_harpsy.mp4","gfl2_igla":"assets/videos/gacha/gfl2_igla.mp4","gfl2_jiangyu":"assets/videos/gacha/gfl2_jiangyu.mp4","gfl2_klukai":"assets/videos/gacha/gfl2_klukai.mp4","gfl2_koleda":"assets/videos/gacha/gfl2_koleda.mp4","gfl2_ksenia":"assets/videos/gacha/gfl2_ksenia.mp4","gfl2_kuro":"assets/videos/gacha/gfl2_kuro.mp4","gfl2_leva":"assets/videos/gacha/gfl2_leva.mp4","gfl2_lewis":"assets/videos/gacha/gfl2_lewis.mp4","gfl2_lind":"assets/videos/gacha/gfl2_lind.mp4","gfl2_lisbeth":"assets/videos/gacha/gfl2_lisbeth.mp4","gfl2_littara":"assets/videos/gacha/gfl2_littara.mp4","gfl2_liushih":"assets/videos/gacha/gfl2_liushih.mp4","gfl2_loreley":"assets/videos/gacha/gfl2_loreley.mp4","gfl2_lotta":"assets/videos/gacha/gfl2_lotta.mp4","gfl2_makiatto":"assets/videos/gacha/gfl2_makiatto.mp4","gfl2_mechty":"assets/videos/gacha/gfl2_mechty.mp4","gfl2_mityl":"assets/videos/gacha/gfl2_mityl.mp4","gfl2_mosin_nagant":"assets/videos/gacha/gfl2_mosin_nagant.mp4","gfl2_nagant":"assets/videos/gacha/gfl2_nagant.mp4","gfl2_nemesis":"assets/videos/gacha/gfl2_nemesis.mp4","gfl2_nikketa":"assets/videos/gacha/gfl2_nikketa.mp4","gfl2_ots14s":"assets/videos/gacha/gfl2_ots14s.mp4","gfl2_papasha":"assets/videos/gacha/gfl2_papasha.mp4","gfl2_peri":"assets/videos/gacha/gfl2_peri.mp4","gfl2_phaetusa":"assets/videos/gacha/gfl2_phaetusa.mp4","gfl2_qiongjiu":"assets/videos/gacha/gfl2_qiongjiu.mp4","gfl2_qiuhua":"assets/videos/gacha/gfl2_qiuhua.mp4","gfl2_robella":"assets/videos/gacha/gfl2_robella.mp4","gfl2_sabrina":"assets/videos/gacha/gfl2_sabrina.mp4","gfl2_sakura":"assets/videos/gacha/gfl2_sakura.mp4","gfl2_sextans":"assets/videos/gacha/gfl2_sextans.mp4","gfl2_springfield":"assets/videos/gacha/gfl2_springfield.mp4","gfl2_suomi":"assets/videos/gacha/gfl2_suomi.mp4","gfl2_ullrid":"assets/videos/gacha/gfl2_ullrid.mp4","gfl2_vector":"assets/videos/gacha/gfl2_vector.mp4","gfl2_vepley":"assets/videos/gacha/gfl2_vepley.mp4","gfl2_welrod":"assets/videos/gacha/gfl2_welrod.mp4","gfl2_yoohee":"assets/videos/gacha/gfl2_yoohee.mp4","gfl2_zhaohui":"assets/videos/gacha/gfl2_zhaohui.mp4"} /*__V43_GACHA_CLIPS_MAP_END__*/;
    window.__ELMO_GACHA_CLIPS = GACHA_3D_CLIPS;
    window.__ELMO_PULL_VIDEO_URLS = GACHA_3D_CLIPS;

    window.__elmoCutscenes = {
        trigger,
        list: () => CUTSCENE_NAMES.slice(),
        getCatalog: () => CUTSCENE_CATALOG.map((c) => Object.assign({}, c)),
        getSeen: () => Array.from(seenSet),
        isSeen: (id) => seenSet.has(id),
        assets: () => Object.assign({}, ASSETS),
        isEnabled: () => enabled,
        setEnabled,
        cooldownMs: AUTO_COOLDOWN_MS,
        spawnCutieMine: () => runBastiCutieMine(true, true),
        getGachaClip: (dollId) => (dollId && GACHA_3D_CLIPS[dollId]) ? GACHA_3D_CLIPS[dollId] : "",
        getPullVideoUrl: (dollId) => (dollId && GACHA_3D_CLIPS[dollId]) ? GACHA_3D_CLIPS[dollId] : "",
        getGachaClipsMap: () => Object.assign({}, GACHA_3D_CLIPS),
    };

    function boot() {
        ensureUi();
        bindAutoTriggers();
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
