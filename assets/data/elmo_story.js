(function () {
    const storyShell = document.getElementById("storyShell");
    if (!storyShell) return;

    const storyLobbyView = document.getElementById("storyLobbyView");
    const storyReaderView = document.getElementById("storyReaderView");
    const storyGunfactArchive = document.getElementById("storyGunfactArchive");
    const storyMainLnArea = document.getElementById("storyMainLnArea");
    const storySeriesBtns = Array.from(document.querySelectorAll("[data-story-series]"));
    const storySeriesGunfactBtn = document.getElementById("storySeriesGunfactBtn");
    const tabStoryPill = document.getElementById("tabStoryPill");

    const storyCastStrip = document.getElementById("storyCastStrip");
    const storyCastTitle = document.getElementById("storyCastTitle");
    const storyCastFilterSelect = document.getElementById("storyCastFilterSelect");
    const storyFilterStatus = document.getElementById("storyFilterStatus");
    const storyFilterText = document.getElementById("storyFilterText");
    const storyClearFilterBtn = document.getElementById("storyClearFilterBtn");
    const storySeasonBar = document.getElementById("storySeasonBar");
    const storySeasonBanner = document.getElementById("storySeasonBanner");
    const storySeasonBannerTitle = document.getElementById("storySeasonBannerTitle");
    const storySeasonBannerMeta = document.getElementById("storySeasonBannerMeta");
    const storySearchInput = document.getElementById("storySearchInput");
    const storySearchClearBtn = document.getElementById("storySearchClearBtn");
    const storySortToggleBtn = document.getElementById("storySortToggleBtn");
    const storyEpList = document.getElementById("storyEpList");

    const storyReaderTopBar = document.getElementById("storyReaderTopBar");
    const storyReaderLabel = document.getElementById("storyReaderLabel");
    const storyReaderBody = document.getElementById("storyReaderBody");
    const storyOpenVnBtn = document.getElementById("storyOpenVnBtn");
    const storyBackLobbyBtn = document.getElementById("storyBackLobbyBtn");
    const storyBackLobbyBtnFoot = document.getElementById("storyBackLobbyBtnFoot");
    const storyCalmToggleBtn = document.getElementById("storyCalmToggleBtn");
    const storyLineHeightBtn = document.getElementById("storyLineHeightBtn");
    const storyResetScrollBtn = document.getElementById("storyResetScrollBtn");
    const storyFontDecBtn = document.getElementById("storyFontDecBtn");
    const storyFontIncBtn = document.getElementById("storyFontIncBtn");
    const storyFontVal = document.getElementById("storyFontVal");
    const storyPrevEpBtn = document.getElementById("storyPrevEpBtn");
    const storyNextEpBtn = document.getElementById("storyNextEpBtn");
    const storyPrevEpBtnFoot = document.getElementById("storyPrevEpBtnFoot");
    const storyNextEpBtnFoot = document.getElementById("storyNextEpBtnFoot");

    const storyResumeBtn = document.getElementById("storyResumeBtn");
    const storyResumeTitle = document.getElementById("storyResumeTitle");
    const storyResumePct = document.getElementById("storyResumePct");
    const storyLatestLnChip = document.getElementById("storyLatestLnChip");
    const storyLatestGunChip = document.getElementById("storyLatestGunChip");
    const storyLatestMeleeChip = document.getElementById("storyLatestMeleeChip");

    const storyAmmoToc = document.getElementById("storyAmmoToc");
    const storyAmmoEdgeTab = document.getElementById("storyAmmoEdgeTab");
    const storyAmmoFab = document.getElementById("storyAmmoFab");
    const storyAmmoBackdrop = document.getElementById("storyAmmoBackdrop");
    const storyAmmoSheet = document.getElementById("storyAmmoSheet");
    const storyAmmoSheetTitle = document.getElementById("storyAmmoSheetTitle");
    const storyAmmoSheetList = document.getElementById("storyAmmoSheetList");
    const storyAmmoSheetCloseBtn = document.getElementById("storyAmmoSheetCloseBtn");
    const storyViewEl = document.getElementById("storyView");

    // Đưa các overlay position:fixed ra trực tiếp dưới <body> tránh bị .shell kẹp!
    [storyAmmoToc, storyAmmoEdgeTab, storyAmmoFab, storyAmmoBackdrop, storyAmmoSheet].forEach((el) => {
        if (el && el.parentElement !== document.body) {
            document.body.appendChild(el);
        }
    });

    const FONT_KEY = "elmo_story_fontsize_v1";
    const CALM_KEY = "elmo_reader_calm_v1";
    const LH_KEY = "elmo_reader_lh_v1";
    const PROG_KEY = "elmo_reader_progress_v1";
    const LH_STEPS = [1.65, 1.85, 2.05];

    let storyFontSize = 16;
    try {
        const savedFs = parseInt(localStorage.getItem(FONT_KEY) || "16", 10);
        if (!Number.isNaN(savedFs) && savedFs >= 13 && savedFs <= 21) storyFontSize = savedFs;
    } catch (_) {}

    // === BỘ LÕI DÙNG CHUNG CHO CẢ CHÍNH TRUYỆN LN & GUN/MELEE FACT (window.__elmoReaderCore) ===
    const readerCore = (function initReaderCore() {
        let calmMode = false;
        let lineHeight = 1.85;
        let progressStore = { items: {}, lastKey: "" };
        let activeCtx = null; // { kind: "ln"|"story", id, code, title, bodyEl, theme }
        let saveDebounceTimer = null;
        let rafPending = false;
        let npcProfilesMap = {};
        let loreCompiled = null; // { regex, byLower }

        const progressBarEl = document.getElementById("lnScrollProgressBar");
        const progressFillEl = document.getElementById("lnScrollProgressFill");
        const loreBackdropEl = document.getElementById("elmoLoreBackdrop");
        const lorePopoverEl = document.getElementById("elmoLorePopover");

        [progressBarEl, loreBackdropEl, lorePopoverEl].forEach((el) => {
            if (el && el.parentElement !== document.body) document.body.appendChild(el);
        });

        try {
            calmMode = localStorage.getItem(CALM_KEY) === "1";
            const savedLh = parseFloat(localStorage.getItem(LH_KEY) || "1.85");
            if (LH_STEPS.includes(savedLh)) lineHeight = savedLh;
            const rawProg = JSON.parse(localStorage.getItem(PROG_KEY) || "null");
            if (rawProg && typeof rawProg === "object") {
                progressStore = {
                    items: (rawProg.items && typeof rawProg.items === "object") ? rawProg.items : {},
                    lastKey: typeof rawProg.lastKey === "string" ? rawProg.lastKey : "",
                };
            }
        } catch (_) {}

        function persistProgress() {
            try { localStorage.setItem(PROG_KEY, JSON.stringify(progressStore)); } catch (_) {}
        }

        function syncCalmUi() {
            document.body.classList.toggle("reader-calm-mode", calmMode);
            document.querySelectorAll(".reader-calm-btn").forEach((btn) => {
                btn.classList.toggle("active", calmMode);
                btn.setAttribute("aria-pressed", calmMode ? "true" : "false");
                btn.textContent = calmMode ? "☕ Đọc Tĩnh: BẬT" : "☕ Đọc Tĩnh";
            });
            if (window.__elmoChibiAnim && typeof window.__elmoChibiAnim.syncAll === "function") {
                window.__elmoChibiAnim.syncAll();
            }
        }

        function syncLineHeightUi() {
            const lhStr = String(lineHeight);
            if (storyShell) storyShell.style.setProperty("--reader-lh", lhStr);
            document.documentElement.style.setProperty("--reader-lh", lhStr);
            document.querySelectorAll(".reader-lh-btn").forEach((btn) => {
                btn.textContent = `↕ ${lhStr}`;
            });
        }

        function toggleCalm() {
            calmMode = !calmMode;
            try { localStorage.setItem(CALM_KEY, calmMode ? "1" : "0"); } catch (_) {}
            syncCalmUi();
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
            if (typeof window.__elmoShowToast === "function") {
                window.__elmoShowToast(calmMode
                    ? "☕ Đã bật Đọc Tĩnh Café Zucchero — tắt nền mờ & dịu ấm mắt!"
                    : "✨ Đã tắt chế độ Đọc Tĩnh — khôi phục giao diện tiêu chuẩn.");
            }
        }

        function cycleLineHeight() {
            const idx = LH_STEPS.indexOf(lineHeight);
            lineHeight = LH_STEPS[(idx + 1) % LH_STEPS.length];
            try { localStorage.setItem(LH_KEY, String(lineHeight)); } catch (_) {}
            syncLineHeightUi();
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
        }

        function computeBodyScrollPct(bodyEl) {
            if (!bodyEl) return 0;
            const rect = bodyEl.getBoundingClientRect();
            const totalScrollable = Math.max(1, bodyEl.offsetHeight - window.innerHeight * 0.65);
            const passed = Math.max(0, -rect.top + window.innerHeight * 0.15);
            return Math.max(0, Math.min(100, Math.round((passed / totalScrollable) * 100)));
        }

        function isContextVisible(ctx) {
            if (!ctx || !ctx.bodyEl) return false;
            if (!storyViewEl || storyViewEl.classList.contains("hidden")) return false;
            if (ctx.kind === "ln") {
                const lnView = document.getElementById("lnReaderView");
                return Boolean(storyMainLnArea && storyMainLnArea.style.display !== "none" && lnView && !lnView.classList.contains("hidden"));
            }
            return Boolean(storyReaderView && !storyReaderView.classList.contains("hidden"));
        }

        function updateProgressBarNow() {
            if (!progressBarEl || !progressFillEl) return;
            if (!isContextVisible(activeCtx)) {
                progressBarEl.classList.remove("visible");
                progressFillEl.style.width = "0%";
                return;
            }
            const theme = activeCtx.theme === "pipboy" ? "pipboy" : "elmo";
            progressBarEl.classList.toggle("theme-pipboy", theme === "pipboy");
            progressBarEl.classList.toggle("theme-elmo", theme !== "pipboy");
            progressBarEl.classList.add("visible");
            const pct = computeBodyScrollPct(activeCtx.bodyEl);
            progressFillEl.style.width = `${pct}%`;

            // Debounce 400ms lưu tiến độ % và scrollY vào localStorage
            if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
            const snapCtx = activeCtx;
            const snapY = Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0));
            saveDebounceTimer = setTimeout(() => {
                if (!snapCtx || !snapCtx.id) return;
                const k = `${snapCtx.kind}:${snapCtx.id}`;
                progressStore.items[k] = {
                    kind: snapCtx.kind,
                    id: snapCtx.id,
                    code: snapCtx.code || snapCtx.id,
                    title: snapCtx.title || "",
                    pct: computeBodyScrollPct(snapCtx.bodyEl),
                    scrollY: snapY,
                    updatedAt: Date.now(),
                };
                progressStore.lastKey = k;
                persistProgress();
                if (typeof window.__elmoRefreshResumeStrip === "function") {
                    window.__elmoRefreshResumeStrip();
                }
            }, 400);
        }

        window.addEventListener("scroll", () => {
            if (rafPending) return;
            rafPending = true;
            requestAnimationFrame(() => {
                rafPending = false;
                updateProgressBarNow();
            });
        }, { passive: true });

        function setActiveReader(ctx) {
            activeCtx = ctx || null;
            if (activeCtx && activeCtx.id) {
                const k = `${activeCtx.kind}:${activeCtx.id}`;
                const prev = progressStore.items[k] || {};
                progressStore.items[k] = {
                    kind: activeCtx.kind,
                    id: activeCtx.id,
                    code: activeCtx.code || activeCtx.id,
                    title: activeCtx.title || "",
                    pct: typeof prev.pct === "number" ? prev.pct : 0,
                    scrollY: typeof prev.scrollY === "number" ? prev.scrollY : 0,
                    updatedAt: Date.now(),
                };
                progressStore.lastKey = k;
                persistProgress();
                if (typeof window.__elmoRefreshResumeStrip === "function") {
                    window.__elmoRefreshResumeStrip();
                }
            }
            updateProgressBarNow();
        }

        function clearActiveReader(kindFilter) {
            if (kindFilter && activeCtx && activeCtx.kind !== kindFilter) return;
            activeCtx = null;
            if (saveDebounceTimer) { clearTimeout(saveDebounceTimer); saveDebounceTimer = null; }
            updateProgressBarNow();
        }

        function getProgress(kind, id) {
            if (!kind || !id) return null;
            return progressStore.items[`${kind}:${id}`] || null;
        }

        function getLastRead() {
            if (progressStore.lastKey && progressStore.items[progressStore.lastKey]) {
                return progressStore.items[progressStore.lastKey];
            }
            const vals = Object.values(progressStore.items || {});
            if (!vals.length) return null;
            vals.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
            return vals[0] || null;
        }

        function resetCurrentScroll(topBarEl) {
            if (activeCtx && activeCtx.id) {
                const k = `${activeCtx.kind}:${activeCtx.id}`;
                if (progressStore.items[k]) {
                    progressStore.items[k].scrollY = 0;
                    progressStore.items[k].pct = 0;
                    progressStore.items[k].updatedAt = Date.now();
                    persistProgress();
                }
            }
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
            if (topBarEl) topBarEl.scrollIntoView({ behavior: "smooth", block: "start" });
            else window.scrollTo({ top: 0, behavior: "smooth" });
            setTimeout(updateProgressBarNow, 180);
            if (typeof window.__elmoRefreshResumeStrip === "function") window.__elmoRefreshResumeStrip();
        }

        function restoreScroll(kind, id, fallbackBarEl) {
            const saved = getProgress(kind, id);
            requestAnimationFrame(() => {
                if (saved && saved.scrollY > 140 && (saved.pct || 0) < 98) {
                    setTimeout(() => {
                        const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                        const targetY = Math.min(saved.scrollY, maxY);
                        window.scrollTo({ top: targetY, behavior: "smooth" });
                        updateProgressBarNow();
                        if (typeof window.__elmoShowToast === "function") {
                            window.__elmoShowToast(`📖 Tiếp tục từ vị trí cũ (~${saved.pct || 0}%) — bấm ↺ Về đầu để đọc lại`);
                        }
                    }, 90);
                } else {
                    if (fallbackBarEl) fallbackBarEl.scrollIntoView({ behavior: "smooth", block: "start" });
                    else window.scrollTo({ top: 0, behavior: "smooth" });
                    updateProgressBarNow();
                }
            });
        }

        // === SMART LORE DICTIONARY & INLINE POPOVER ===
        const GENERIC_SKIP = new Set([
            "rifle", "pistol", "shotgun", "sniper", "smg", "lmg", "gun", "knife", "sword", "blade",
            "cannon", "carbine", "revolver", "launcher", "combat", "assault", "hunting", "service",
            "tactical", "heavy", "light", "custom", "classic", "standard", "compact", "laser", "plasma",
            "pipe", "submachine", "machine", "melee", "weapon", "model", "mark", "type", "fallout",
            "power", "super", "auto", "semi", "bolt", "pump", "lever", "double", "single", "short",
            "long", "mini", "micro", "mega", "ultra", "guard", "steel", "iron", "knife", "club",
        ]);

        function escapeRegex(s) {
            return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        }

        function buildLoreCompiled() {
            const byLower = new Map();
            const addTerm = (term, entry) => {
                const clean = String(term || "").trim();
                const low = clean.toLowerCase();
                if ((clean.length < 4 && low !== "ada") || clean.length > 44) return;
                if (GENERIC_SKIP.has(low)) return;
                if (/^\d+$/.test(low)) return;
                if (!byLower.has(low)) byLower.set(low, entry);
            };

            // 1. NPC Fallout 4 từ ln_index.json
            Object.keys(npcProfilesMap || {}).forEach((k) => {
                const prof = npcProfilesMap[k];
                if (!prof || !prof.name) return;
                const entry = {
                    uid: `npc:${k}`,
                    kind: "npc",
                    id: k,
                    title: prof.name,
                    kicker: prof.faction || prof.role || "COMMONWEALTH NPC",
                    img: (prof.avatar_exists && prof.avatar) ? prof.avatar : "",
                    desc: prof.bio || prof.role || "Hồ sơ nhân vật Commonwealth.",
                };
                const baseName = String(prof.name).replace(/\s*\([^)]*\)/g, "").trim();
                addTerm(baseName, entry);
                if (baseName.includes(" ")) {
                    const parts = baseName.split(/\s+/);
                    const last = parts[parts.length - 1];
                    const first = parts[0];
                    if (last.length >= 5 && !["deathclaw", "raider", "synth", "knight", "paladin", "scribe", "doctor", "elder", "general"].includes(last.toLowerCase())) {
                        addTerm(last, entry);
                    }
                    if (first.length >= 5 && !["paladin", "scribe", "knight", "doctor", "elder", "honest", "trashcan", "colonel", "captain", "overseer", "institute"].includes(first.toLowerCase())) {
                        addTerm(first, entry);
                    }
                }
            });

            // 2. Vũ khí chủ chốt từ WEAPONS
            const weapons = typeof window.__elmoGetWeaponsList === "function" ? (window.__elmoGetWeaponsList() || []) : [];
            weapons.forEach((w) => {
                if (!w || !w.id) return;
                const entry = {
                    uid: `w:${w.id}`,
                    kind: "weapon",
                    id: String(w.id),
                    title: w.display_title || w.weapon_search_name || `Khí tài #${w.id}`,
                    kicker: `#${String(w.id).padStart(3, "0")} · ${w.category_label || "KHÍ TÀI"}${w.tdoll_name ? ` · ${w.tdoll_name}` : ""}`,
                    img: w.weapon_image_url || w.mod_cover_image_url || "",
                    desc: w.specs_excerpt || "Mở hồ sơ đầy đủ để xem thông số kỹ thuật và bình luận tại xưởng Elmo.",
                };
                const rawCandidates = [
                    w.weapon_search_name,
                    String(w.display_title || "").split(/[—–|(]/)[0],
                ];
                rawCandidates.forEach((cand) => {
                    const c = String(cand || "").replace(/^#?\d+\s*[\.\-:–—]?\s*/, "").trim();
                    if (!c) return;
                    addTerm(c, entry);
                    // Hỗ trợ tên mã súng nổi bật (ví dụ HK416, UMP45, M4A1, OTs-14, AK-12, SPAS-12, MG42...)
                    const codeM = c.match(/\b([A-Z]{1,4}[-\s]?\d{2,4}[A-Z0-9-]*)\b/);
                    if (codeM && codeM[1].length >= 4) addTerm(codeM[1], entry);
                });
            });

            const terms = Array.from(byLower.keys()).sort((a, b) => b.length - a.length);
            if (!terms.length) return { regex: null, byLower };
            const regex = new RegExp(`(${terms.map(escapeRegex).join("|")})`, "gi");
            return { regex, byLower };
        }

        function setNpcProfiles(mapObj) {
            if (mapObj && typeof mapObj === "object") {
                npcProfilesMap = mapObj;
                loreCompiled = null; // Rebuild lại từ điển khi có NPC profiles
            }
        }

        function isWordChar(ch) {
            return Boolean(ch && /[A-Za-z0-9À-ỹ_]/.test(ch));
        }

        function injectLoreLinks(htmlStr, maxPerPara = 3) {
            if (!htmlStr || typeof htmlStr !== "string") return htmlStr || "";
            if (!loreCompiled) loreCompiled = buildLoreCompiled();
            if (!loreCompiled || !loreCompiled.regex) return htmlStr;

            const parts = htmlStr.split(/(<[^>]+>)/g);
            let skipDepth = 0;
            const seenInPara = new Set();
            let linkCount = 0;

            for (let i = 0; i < parts.length; i++) {
                const seg = parts[i];
                if (!seg) continue;
                if (seg[0] === "<" && seg[seg.length - 1] === ">") {
                    const mTag = seg.match(/^<\s*(\/?)\s*([a-z0-9]+)/i);
                    if (mTag) {
                        const isClose = mTag[1] === "/";
                        const tag = mTag[2].toLowerCase();
                        if (tag === "a" || tag === "button" || tag === "script" || tag === "style" || tag === "code") {
                            skipDepth = isClose ? Math.max(0, skipDepth - 1) : (skipDepth + 1);
                        }
                    }
                    continue;
                }
                if (skipDepth > 0 || linkCount >= maxPerPara) continue;

                loreCompiled.regex.lastIndex = 0;
                parts[i] = seg.replace(loreCompiled.regex, (matched, _g1, offset, fullStr) => {
                    if (linkCount >= maxPerPara) return matched;
                    const beforeCh = offset > 0 ? fullStr[offset - 1] : "";
                    const afterCh = (offset + matched.length) < fullStr.length ? fullStr[offset + matched.length] : "";
                    if (isWordChar(beforeCh) || isWordChar(afterCh)) return matched;
                    const entry = loreCompiled.byLower.get(matched.toLowerCase());
                    if (!entry || seenInPara.has(entry.uid)) return matched;
                    seenInPara.add(entry.uid);
                    linkCount += 1;
                    return `<button type="button" class="lore-link" data-lore-kind="${entry.kind}" data-lore-id="${esc(entry.id)}" title="Xem nhanh hồ sơ ${esc(entry.title)}">${matched}</button>`;
                });
            }
            return parts.join("");
        }

        function closeLorePopover() {
            if (lorePopoverEl) lorePopoverEl.classList.remove("open");
            if (loreBackdropEl) loreBackdropEl.classList.remove("open");
        }

        function openLorePopover(anchorBtn) {
            if (!lorePopoverEl || !anchorBtn) return;
            const kind = anchorBtn.dataset.loreKind || "";
            const id = anchorBtn.dataset.loreId || "";
            let entry = null;
            if (kind === "weapon") {
                const list = typeof window.__elmoGetWeaponsList === "function" ? (window.__elmoGetWeaponsList() || []) : [];
                const w = list.find((x) => String(x.id) === String(id));
                if (w) {
                    entry = {
                        kind: "weapon",
                        id: String(w.id),
                        title: w.display_title || w.weapon_search_name || `Khí tài #${w.id}`,
                        kicker: `#${String(w.id).padStart(3, "0")} · ${w.category_label || "KHÍ TÀI"}${w.tdoll_name ? ` · ${w.tdoll_name}` : ""}`,
                        img: w.weapon_image_url || w.mod_cover_image_url || "",
                        desc: w.specs_excerpt || "Bấm Mở Hồ Sơ Đầy Đủ để xem chi tiết thông số & đối thoại xưởng Elmo.",
                    };
                }
            } else if (kind === "npc") {
                const prof = npcProfilesMap[id];
                if (prof) {
                    entry = {
                        kind: "npc",
                        id,
                        title: prof.name || id,
                        kicker: prof.faction || prof.role || "COMMONWEALTH NPC",
                        img: (prof.avatar_exists && prof.avatar) ? prof.avatar : "",
                        desc: prof.bio || prof.role || "Hồ sơ nhân vật Fallout 4 Commonwealth.",
                    };
                }
            }
            if (!entry) return;

            lorePopoverEl.classList.toggle("kind-npc", entry.kind === "npc");
            const imgHtml = entry.img
                ? `<img src="${esc(entry.img)}" alt="${esc(entry.title)}" decoding="async" referrerpolicy="no-referrer">`
                : `<span style="font-family:var(--font-mono); font-size:12px; color:#fbbf24;">${esc(entry.title.slice(0, 2).toUpperCase())}</span>`;

            lorePopoverEl.innerHTML = `
                <div class="lore-pop-top">
                    <div class="lore-pop-thumb">${imgHtml}</div>
                    <div class="lore-pop-meta">
                        <span class="lore-pop-kicker">${esc(entry.kicker)}</span>
                        <span class="lore-pop-title">${esc(entry.title)}</span>
                    </div>
                    <button type="button" class="lore-pop-close" id="lorePopCloseBtn" title="Đóng">&times;</button>
                </div>
                <p class="lore-pop-desc">${esc(entry.desc)}</p>
                <div class="lore-pop-foot">
                    <button type="button" class="lore-pop-open-btn" data-lore-full-kind="${esc(entry.kind)}" data-lore-full-id="${esc(entry.id)}">↗ Mở Hồ Sơ Đầy Đủ</button>
                </div>
            `;

            lorePopoverEl.classList.add("open");
            const isMobile = window.innerWidth <= 768;
            if (isMobile) {
                if (loreBackdropEl) loreBackdropEl.classList.add("open");
            } else {
                if (loreBackdropEl) loreBackdropEl.classList.remove("open");
                const rect = anchorBtn.getBoundingClientRect();
                const popW = Math.min(330, window.innerWidth - 24);
                const popH = lorePopoverEl.offsetHeight || 168;
                let left = rect.left + rect.width / 2 - popW / 2;
                left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));
                let top = rect.bottom + 8;
                if (top + popH > window.innerHeight - 12) {
                    top = Math.max(12, rect.top - popH - 8);
                }
                lorePopoverEl.style.left = `${Math.round(left)}px`;
                lorePopoverEl.style.top = `${Math.round(top)}px`;
            }
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
        }

        if (loreBackdropEl) loreBackdropEl.addEventListener("click", closeLorePopover);
        if (lorePopoverEl) {
            lorePopoverEl.addEventListener("click", (e) => {
                if (e.target.closest("#lorePopCloseBtn")) {
                    closeLorePopover();
                    return;
                }
                const openBtn = e.target.closest("[data-lore-full-kind]");
                if (openBtn) {
                    const k = openBtn.dataset.loreFullKind;
                    const tid = openBtn.dataset.loreFullId;
                    closeLorePopover();
                    if (k === "weapon" && typeof window.__elmoOpenWeaponById === "function") {
                        window.__elmoOpenWeaponById(Number(tid), true, true);
                    } else if (k === "npc" && typeof window.__elmoOpenNpcModal === "function") {
                        window.__elmoOpenNpcModal(tid);
                    }
                }
            });
        }
        document.addEventListener("click", (e) => {
            if (!lorePopoverEl || !lorePopoverEl.classList.contains("open")) return;
            if (e.target.closest("#elmoLorePopover") || e.target.closest(".lore-link")) return;
            closeLorePopover();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && lorePopoverEl && lorePopoverEl.classList.contains("open")) {
                closeLorePopover();
            }
        });

        syncCalmUi();
        syncLineHeightUi();

        return {
            toggleCalm,
            cycleLineHeight,
            syncCalmUi,
            syncLineHeightUi,
            setActiveReader,
            clearActiveReader,
            updateProgressBarNow,
            getProgress,
            getLastRead,
            resetCurrentScroll,
            restoreScroll,
            setNpcProfiles,
            injectLoreLinks,
            openLorePopover,
            closeLorePopover,
        };
    })();
    window.__elmoReaderCore = readerCore;

    // Bản đồ các tập thực sự đã có file assets/story/vn_<key>.json trên đĩa (được render_web.py đồng bộ tự động)
    const VN_EPISODE_MAP = /*__VN_EPISODE_MAP__*/ {"ep_13":"ep13","ep_14":"ep14","ep_15":"ep15","ep_16":"ep16","ep_17":"ep17","ep_18":"ep18","ep_19":"ep19","ep_20":"ep20","ep_21":"ep21","ep_22":"ep22","ep_23":"ep23","ep_24":"ep24","ep_25":"ep25","ep_26":"ep26","ep_27":"ep27","ep_28":"ep28","ep_29":"ep29","ep_30":"ep30","ep_31":"ep31","ep_32":"ep32","ep_33":"ep33","ep_34":"ep34","ep_35":"ep35","ep_36":"ep36","ep_37":"ep37","ep_38":"ep38","ep_39":"ep39","ep_40":"ep40","ep_41":"ep41","ep_42":"ep42","ep_43":"ep43","ep_44":"ep44","ep_m1":"m1","ep_m2":"m2","ep_m3":"m3","ep_m4":"m4","ep_m5":"m5","ep_m6":"m6","ep_m7":"m7"} /*__VN_EPISODE_MAP_END__*/;

    function getVnKeyForEpisode(epId) {
        if (!epId) return "";
        const key = VN_EPISODE_MAP[String(epId)];
        return typeof key === "string" ? key : "";
    }

    function rememberLobbyReturnTarget() {
        try {
            const curFile = (window.location && window.location.pathname
                ? window.location.pathname.split("/").pop() || ""
                : "").toLowerCase();
            const retPage = curFile === "preview.html" ? "preview.html#story" : "index.html#story";
            sessionStorage.setItem("elmo_vn_return_page", retPage);
        } catch (_) {}
    }

    function openVnEpisode(vnKey, epId) {
        if (!vnKey) return;
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        if (epId && window.__elmoAch) window.__elmoAch.record("gunfact_read", epId);
        rememberLobbyReturnTarget();
        window.location.href = `vn_player.html?ep=${encodeURIComponent(vnKey)}`;
    }

    let storyIndexData = null;
    const episodeCache = {};
    const pendingEpisodeResolvers = {};
    const pendingIndexResolvers = [];
    const STORY_SORT_KEY = "elmo_story_sort_v1";
    let storySortMode = "newest"; // Mặc định Mới nhất -> Mùa 6 (Tập 44 mới nhất) lên ngay đầu!
    try {
        const sv = localStorage.getItem(STORY_SORT_KEY);
        if (sv === "oldest" || sv === "newest") storySortMode = sv;
    } catch (_) {}
    let activeSeason = 0; // Mặc định xem Tất cả để Mùa 6 (Tập 44 mới nhất) hiện ngay đầu danh sách
    let filterCastKey = "";
    let searchQuery = "";
    let activeEpisodeId = "";
    let activeMicSpeaker = "";
    let ammoObserver = null;
    let storyLoaded = false;

    function syncStorySortBtn() {
        if (!storySortToggleBtn) return;
        storySortToggleBtn.textContent = storySortMode === "newest" ? "↓ Mới nhất" : "↑ Cũ nhất";
        storySortToggleBtn.title = storySortMode === "newest"
            ? "Đang xếp Tập mới nhất lên đầu (Mùa 6 · Tập 44 đầu bảng) — bấm để đổi sang Cũ nhất"
            : "Đang xếp từ Tập 1 ➔ Tập mới nhất — bấm để đưa Tập mới nhất lên đầu";
    }
    syncStorySortBtn();

    // Hook nạp động từng tập rời (ep_01.js .. ep_42.js + Melee + EX) — chạy mượt toàn bộ tập cả offline file:// lẫn online!
    window.__elmoRegisterEpisode = function (epId, data) {
        if (!epId || !data) return;
        episodeCache[epId] = data;
        const resolvers = pendingEpisodeResolvers[epId];
        if (Array.isArray(resolvers) && resolvers.length) {
            delete pendingEpisodeResolvers[epId];
            resolvers.forEach((fn) => { try { fn(data); } catch (_) {} });
        }
    };
    window.__elmoRegisterStoryEpisode = window.__elmoRegisterEpisode;
    window.__elmoRegisterStoryIndex = function (data) {
        if (!data) return;
        storyIndexData = data;
        syncStoryCountsUI();
        while (pendingIndexResolvers.length) {
            const fn = pendingIndexResolvers.shift();
            try { fn(data); } catch (_) {}
        }
    };

    function loadEpisodeViaDynamicScript(epId) {
        if (episodeCache[epId]) return Promise.resolve(episodeCache[epId]);
        return new Promise((resolve) => {
            if (!pendingEpisodeResolvers[epId]) pendingEpisodeResolvers[epId] = [];
            let settled = false;
            const done = (val) => {
                if (settled) return;
                settled = true;
                resolve(val || null);
            };
            pendingEpisodeResolvers[epId].push(done);

            const jsUrl = `assets/story/${epId}.js`;
            const existing = document.querySelector(`script[data-elmo-ep="${epId}"]`);
            if (existing) {
                setTimeout(() => done(episodeCache[epId] || null), 4000);
                return;
            }
            const sc = document.createElement("script");
            sc.src = jsUrl;
            sc.async = true;
            sc.dataset.elmoEp = epId;
            sc.onerror = () => {
                if (pendingEpisodeResolvers[epId]) {
                    const list = pendingEpisodeResolvers[epId];
                    delete pendingEpisodeResolvers[epId];
                    list.forEach((fn) => { try { fn(null); } catch (_) {} });
                }
                done(null);
            };
            document.head.appendChild(sc);
            setTimeout(() => done(episodeCache[epId] || null), 6000);
        });
    }

    function esc(str) {
        return String(str || "")
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function applyStoryFontSize() {
        storyShell.style.setProperty("--story-font-size", `${storyFontSize}px`);
        if (storyFontVal) storyFontVal.textContent = `${storyFontSize}px`;
    }
    applyStoryFontSize();

    function syncStoryCountsUI() {
        if (!storyIndexData) return;
        const regEp = storyIndexData.regular_episodes || (storyIndexData.episodes || []).filter((e) => !e.is_ex).length;
        const exEp = storyIndexData.ex_episodes || (storyIndexData.episodes || []).filter((e) => e.is_ex).length;
        const meleeEp = Number(storyIndexData.melee_episodes || 0);
        const sCnt = storyIndexData.regular_seasons || (storyIndexData.seasons || []).filter((s) => Number(s.id) !== 99 && s.code !== "MELEE").length || 1;
        const meleeTail = meleeEp > 0 ? " + Melee" : "";
        const exTail = exEp ? " + EX" : "";
        if (tabStoryPill) tabStoryPill.textContent = `${sCnt} Mùa${meleeTail} · ${regEp} Tập${exTail}`;
        if (storySeriesGunfactBtn) {
            storySeriesGunfactBtn.textContent = `🔧 Elmo Gun Fact (${sCnt} Mùa${meleeTail} · ${regEp}${exEp ? "+EX" : ""})`;
            storySeriesGunfactBtn.title = `Ngoại Truyện: Elmo Gun Fact (${sCnt} Mùa${meleeTail} · ${regEp} Tập${exTail})`;
        }
    }

    let storyIndexPromise = null;
    async function loadStoryIndex() {
        if (storyIndexData) return storyIndexData;
        if (storyIndexPromise) return storyIndexPromise;
        storyIndexPromise = (async () => {
            const isHttp = window.location && (window.location.protocol === "http:" || window.location.protocol === "https:");
            if (isHttp) {
                try {
                    const resp = await fetch("assets/story/story_index.json", { cache: "no-cache" });
                    if (resp.ok) {
                        storyIndexData = await resp.json();
                        syncStoryCountsUI();
                        return storyIndexData;
                    }
                } catch (_) {}
            }
            if (window.__ELMO_STORY_FALLBACK && window.__ELMO_STORY_FALLBACK.index) {
                storyIndexData = window.__ELMO_STORY_FALLBACK.index;
                syncStoryCountsUI();
                return storyIndexData;
            }
            // Fallback động qua assets/story/story_index.js khi chạy offline file://
            const dynIdx = await new Promise((resolve) => {
                let done = false;
                const finish = (v) => { if (!done) { done = true; resolve(v || null); } };
                pendingIndexResolvers.push(finish);
                const sc = document.createElement("script");
                sc.src = "assets/story/story_index.js";
                sc.async = true;
                sc.onerror = () => finish(null);
                document.head.appendChild(sc);
                setTimeout(() => finish(storyIndexData || null), 5000);
            });
            if (dynIdx) return dynIdx;
            storyIndexPromise = null;
            return null;
        })();
        return storyIndexPromise;
    }

    // Tự đồng bộ pill đếm tập ngay khi trang vừa nạp (từ fallback index nhẹ)
    if (window.__ELMO_STORY_FALLBACK && window.__ELMO_STORY_FALLBACK.index) {
        storyIndexData = window.__ELMO_STORY_FALLBACK.index;
        syncStoryCountsUI();
        storyIndexData = null; // Để lúc mở Tab 3 vẫn ưu tiên fetch mới nhất trên GitHub Pages
    }

    async function loadEpisodeJson(epId) {
        if (episodeCache[epId]) return episodeCache[epId];
        const meta = storyIndexData && (storyIndexData.episodes || []).find((e) => e.id === epId);
        const url = meta ? meta.file : `assets/story/${epId}.json`;
        const isHttp = window.location && (window.location.protocol === "http:" || window.location.protocol === "https:");

        // 1. Khi chạy qua HTTP/HTTPS (GitHub Pages / server cục bộ): ưu tiên fetch JSON rời
        if (isHttp) {
            try {
                const resp = await fetch(url, { cache: "no-cache" });
                if (resp.ok) {
                    const data = await resp.json();
                    episodeCache[epId] = data;
                    return data;
                }
            } catch (_) {}
        }

        // 2. Khi chạy offline (file://) hoặc fetch lỗi: tự động nạp động đúng 1 file script rời cho tập đó!
        const dynData = await loadEpisodeViaDynamicScript(epId);
        if (dynData) return dynData;

        // 3. Fallback cuối cho 3 tập đầu nếu file rời chưa có
        if (window.__ELMO_STORY_FALLBACK && window.__ELMO_STORY_FALLBACK.episodes && window.__ELMO_STORY_FALLBACK.episodes[epId]) {
            episodeCache[epId] = window.__ELMO_STORY_FALLBACK.episodes[epId];
            return episodeCache[epId];
        }
        return null;
    }

    function populateFilterSelect() {
        if (!storyIndexData || !storyCastFilterSelect) return;
        const cast = storyIndexData.lobby_cast || [];
        const allEps = storyIndexData.episodes || [];
        const regEp = storyIndexData.regular_episodes || allEps.filter((e) => !e.is_ex && Number(e.season) !== 99).length;
        const exEp = storyIndexData.ex_episodes || allEps.filter((e) => e.is_ex || Number(e.season) === 99).length;
        const epSummary = `${regEp} tập${exEp ? " + EX" : ""}`;
        const opts = [`<option value="">Tất cả nhân vật (${epSummary})</option>`];
        cast.forEach((c) => {
            const cnt = (c.episodes || []).length;
            opts.push(`<option value="${esc(c.key)}" ${c.key === filterCastKey ? "selected" : ""}>${esc(c.name)} (${cnt} tập)</option>`);
        });
        storyCastFilterSelect.innerHTML = opts.join("");
    }

    function renderSeasonBar() {
        if (!storyIndexData || !storySeasonBar) return;
        const allEps = storyIndexData.episodes || [];
        const seasons = storyIndexData.seasons || [];
        const isGlobalFilter = Boolean(filterCastKey || searchQuery.trim());
        const effectiveSeason = isGlobalFilter ? 0 : activeSeason;
        const btns = [
            `<button type="button" class="story-season-btn ${effectiveSeason === 0 ? "active" : ""}" data-season="0" style="--s-accent:#fbbf24">Tất cả <span class="story-season-cnt">${allEps.length}</span></button>`,
        ];
        seasons.forEach((s) => {
            const isAct = effectiveSeason === Number(s.id);
            btns.push(
                `<button type="button" class="story-season-btn ${isAct ? "active" : ""}" data-season="${s.id}" style="--s-accent:${esc(s.accent || "#ff6b2b")}" title="${esc(s.title)} (${esc(s.weapon_range)})">${esc(s.short)} <span class="story-season-cnt">${s.episode_count}</span></button>`
            );
        });
        storySeasonBar.innerHTML = btns.join("");
    }

    function renderCastStrip() {
        if (!storyIndexData || !storyCastStrip) return;
        const cast = storyIndexData.lobby_cast || [];
        if (storyCastTitle) {
            storyCastTitle.textContent = `Dàn Nhân Vật Tàu Elmo (${cast.length}) · Bấm bé Chibi để mở Hồ Sơ Nhân Vật`;
        }
        storyCastStrip.innerHTML = cast.map((c, idx) => {
            const isFilt = c.key === filterCastKey;
            const delay = ((idx % 8) * 0.28).toFixed(2);
            const aliasHint = (c.gfl1_name && c.gfl1_name.toLowerCase() !== String(c.name || "").toLowerCase()) ? ` (${c.gfl1_name})` : "";
            const epCnt = (c.episodes || []).length;
            const tip = c.doll_id
                ? `${c.name}${aliasHint} (${epCnt} tập) — Bấm mở thẳng Hồ Sơ Nhân Vật`
                : `${c.name}${aliasHint} (${epCnt} tập) — Nhân sự hỗ trợ Tàu Elmo`;
            const animIdle = (window.__elmoChibiAnim && typeof window.__elmoChibiAnim.getIdle === "function")
                ? window.__elmoChibiAnim.getIdle(c.key, c.doll_id || "")
                : "";
            const hasHoverAnim = Boolean(animIdle && c.chibi_url);
            return `
                <button type="button" class="story-chibi-pill ${isFilt ? "filtered" : ""}" ${hasHoverAnim ? 'data-chibi-hover-card="1"' : ""} data-cast-key="${esc(c.key)}" data-cast-doll-id="${esc(c.doll_id || "")}" title="${esc(tip)}">
                    <div class="story-chibi-ava">
                        ${c.chibi_url
                            ? `<img class="idle-anim" style="animation-delay:${delay}s" src="${esc(c.chibi_url)}" ${hasHoverAnim ? `data-static-src="${esc(c.chibi_url)}" data-anim-src="${esc(animIdle)}" data-had-idle="1"` : ""} alt="${esc(c.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
                            : `<span style="font-family:var(--font-mono); font-size:12px; color:#fbbf24;">${esc(c.name.slice(0, 2).toUpperCase())}</span>`}
                    </div>
                    <span class="story-chibi-name">${esc(c.name)}</span>
                </button>
            `;
        }).join("");
    }

    function renderEpisodeCards() {
        if (!storyIndexData || !storyEpList) return;
        const allEps = storyIndexData.episodes || [];
        const seasons = storyIndexData.seasons || [];
        const q = searchQuery.trim().toLowerCase();
        const isGlobalFilter = Boolean(filterCastKey || q);

        // Khi lọc nhân vật hoặc gõ ô tìm kiếm -> quét rộng toàn bộ danh sách tập để không bỏ sót!
        let shown = allEps.filter((ep) => {
            if (!isGlobalFilter && activeSeason > 0 && Number(ep.season) !== activeSeason) return false;
            if (filterCastKey && !(ep.cast_keys || []).includes(filterCastKey)) return false;
            if (q) {
                const hay = (ep.search_blob || `${ep.title} ${ep.tag} ${ep.summary}`).toLowerCase();
                return q.split(/\s+/).every((tok) => hay.includes(tok));
            }
            return true;
        });

        // Sắp xếp theo Mới nhất (Tập 42 Mùa 6 lên ngay đầu!) hoặc Cũ nhất
        if (storySortMode === "newest") {
            const epWeight = (ep) => {
                const id = String(ep.id || "");
                const mGun = id.match(/^ep_(\d+)$/);
                if (mGun) return 10000 + parseInt(mGun[1], 10);
                const mMelee = id.match(/^ep_m(\d+)$/);
                if (mMelee) return 5000 + parseInt(mMelee[1], 10);
                if (ep.is_ex || id === "ep_ex") return 4000;
                return 1000;
            };
            shown = shown.slice().sort((a, b) => epWeight(b) - epWeight(a));
        }

        if (storyCastFilterSelect) storyCastFilterSelect.value = filterCastKey;
        if (storySearchClearBtn) storySearchClearBtn.classList.toggle("visible", Boolean(q));

        if (isGlobalFilter) {
            const parts = [];
            if (filterCastKey) {
                const cObj = (storyIndexData.lobby_cast || []).find((c) => c.key === filterCastKey);
                parts.push(cObj ? cObj.name : filterCastKey);
            }
            if (q) parts.push(`"${searchQuery.trim()}"`);
            storyFilterStatus.style.display = "inline-flex";
            storyFilterText.textContent = `${parts.join(" + ")}: ${shown.length}/${allEps.length} tập`;
            if (storySeasonBanner) storySeasonBanner.style.display = "none";
        } else {
            storyFilterStatus.style.display = "none";
            if (storySeasonBanner) {
                if (activeSeason > 0) {
                    const sObj = seasons.find((s) => Number(s.id) === activeSeason);
                    if (sObj) {
                        storySeasonBanner.style.display = "flex";
                        storySeasonBanner.style.setProperty("--s-accent", sObj.accent || "#ff6b2b");
                        if (storySeasonBannerTitle) storySeasonBannerTitle.textContent = sObj.title;
                        if (storySeasonBannerMeta) storySeasonBannerMeta.textContent = `${sObj.episode_count} tập · Kho ${sObj.weapon_range}`;
                    }
                } else {
                    const regS = storyIndexData.regular_seasons || 5;
                    const meleeCnt = Number(storyIndexData.melee_episodes || 0);
                    storySeasonBanner.style.display = "flex";
                    storySeasonBanner.style.setProperty("--s-accent", "#fbbf24");
                    if (storySeasonBannerTitle) {
                        storySeasonBannerTitle.textContent = meleeCnt > 0
                            ? `Toàn Bộ ${regS} Mùa Elmo Gun Fact + ⚔️ Melee Fact + ★ Tập EX`
                            : `Toàn Bộ ${regS} Mùa Ngoại Truyện Elmo Gun Fact + ★ Tập EX`;
                    }
                    const dynW = storyIndexData.total_weapons || (window.__ELMO_PAYLOAD && window.__ELMO_PAYLOAD.weapons ? window.__ELMO_PAYLOAD.weapons.length : 0);
                    if (storySeasonBannerMeta) storySeasonBannerMeta.textContent = `${allEps.length} tập · ${dynW} khí tài`;
                }
            }
        }

        if (!shown.length) {
            storyEpList.innerHTML = `<div class="empty-state"><h3>Không tìm thấy tập nào khớp điều kiện</h3><p>Hãy thử đổi từ khóa hoặc bấm "Xóa lọc" để xem lại toàn bộ ${allEps.length} tập Elmo Gun Fact.</p></div>`;
            return;
        }

        storyEpList.innerHTML = shown.map((ep) => {
            const allCast = ep.cast_previews || [];
            const top6 = allCast.slice(0, 6);
            const extraCnt = Math.max(0, (ep.cast_keys || []).length - top6.length);
            const chibisHtml = top6.map((c) => `
                <span class="story-round-chibi" title="${esc(c.label)}">
                    <img src="${esc(c.chibi_url)}" alt="${esc(c.label)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
                </span>
            `).join("") + (extraCnt > 0 ? `<span class="story-round-more">+${extraCnt}</span>` : "");

            const themeCls = ep.title_theme ? `ep-theme-${esc(ep.title_theme)}` : "";
            const titleInner = ep.title_html || esc(ep.title);
            const isEx = Boolean(ep.is_ex || ep.number === "EX");
            const vnKey = getVnKeyForEpisode(ep.id);
            const hasVn = Boolean(vnKey);
            const badgeTxt = isEx ? "★ TẬP EX · GRAND FINALE" : `${esc(ep.season_short || "Mùa 1")} &middot; TẬP ${esc(ep.number)}`;
            const coverTip = hasVn
                ? `Bấm để xem Tập ${ep.number} bản Visual Novel`
                : (isEx ? "Bấm để đọc ★ Tập EX (Grand Finale)" : `Bấm để đọc Tập ${ep.number}`);
            const vnBadgeHtml = hasVn
                ? `<span class="story-ep-vn-badge" title="Tập này đã có phiên bản Visual Novel có lồng tiếng, nhân vật &amp; SFX">🎬 VISUAL NOVEL</span>`
                : "";
            const actionsHtml = hasVn
                ? `<div class="story-ep-actions">
                        <button type="button" class="story-text-fallback-btn" data-read-text-ep="${esc(ep.id)}" title="Đọc bản văn bản tra cứu truyền thống">📄 Bản chữ</button>
                        <button type="button" class="story-read-cta story-read-cta-vn" data-open-vn="${esc(vnKey)}" data-ep-id="${esc(ep.id)}" title="Mở Tập ${esc(ep.number)} bản Visual Novel">▶ VISUAL NOVEL</button>
                   </div>`
                : `<button type="button" class="story-read-cta" data-read-ep="${esc(ep.id)}">▶ ĐỌC TẬP</button>`;

            return `
                <article class="story-ep-card${hasVn ? " has-vn" : ""}" style="--ep-accent:${esc(ep.accent || "#ff6b2b")}"${hasVn ? ` data-vn-key="${esc(vnKey)}" data-ep-id="${esc(ep.id)}"` : ""}>
                    <div class="story-ep-cover" ${hasVn ? `data-open-vn="${esc(vnKey)}" data-ep-id="${esc(ep.id)}"` : `data-read-ep="${esc(ep.id)}"`} title="${esc(coverTip)}">
                        <div class="story-ep-cover-img" style="background-image:url('${esc(ep.cover_bg || "assets/story/covers/ep_01.jpg")}')"></div>
                        <div class="story-ep-cover-scrim"></div>
                        <span class="story-ep-num-badge">${badgeTxt}</span>
                        ${vnBadgeHtml}
                        <span class="story-ep-cover-watermark">${esc(ep.number)}</span>
                    </div>
                    <div class="story-ep-info">
                        <span class="story-ep-kicker">${esc(ep.tag)}</span>
                        <h3 class="story-ep-title ${themeCls}" ${hasVn ? `data-open-vn="${esc(vnKey)}" data-ep-id="${esc(ep.id)}"` : `data-read-ep="${esc(ep.id)}"`}>${titleInner}</h3>
                        <p class="story-ep-summary">${esc(ep.summary)}</p>
                        <div class="story-ep-bottom">
                            <div class="story-ep-cast-row">
                                <div class="story-ep-chibis">${chibisHtml}</div>
                                <span class="story-ep-stat-pill">${ep.weapon_count} ${String(ep.id || "").startsWith("ep_m") ? "món cận chiến" : "khẩu súng"} &middot; ${ep.dialogue_count} đoạn thoại</span>
                            </div>
                            ${actionsHtml}
                        </div>
                    </div>
                </article>
            `;
        }).join("");
    }

    // === DẢI "▶ ĐỌC TIẾP & MỚI NHẤT" ===
    function getLatestEpisodesInfo() {
        const eps = (storyIndexData && Array.isArray(storyIndexData.episodes)) ? storyIndexData.episodes : [];
        const gunEps = eps.filter((e) => !e.is_ex && !String(e.id || "").startsWith("ep_m") && Number(e.season) !== 99);
        const meleeEps = eps.filter((e) => String(e.id || "").startsWith("ep_m"));
        return {
            latestGun: gunEps.length ? gunEps[gunEps.length - 1] : (eps[0] || null),
            latestMelee: meleeEps.length ? meleeEps[meleeEps.length - 1] : null,
        };
    }

    let latestLnCode = "Hồi EX-3D";

    function renderResumeStrip() {
        if (!storyResumeBtn || !storyResumeTitle || !storyResumePct) return;
        const last = readerCore.getLastRead();
        if (last && last.id) {
            storyResumeBtn.dataset.resumeKind = last.kind || "story";
            storyResumeBtn.dataset.resumeId = last.id;
            const prefix = last.kind === "ln" ? "📖 Chính Truyện" : "🔧 Ngoại Truyện";
            storyResumeTitle.textContent = `${prefix} · ${last.code || last.id}${last.title ? ` — ${last.title}` : ""}`;
            storyResumePct.textContent = `${Math.max(0, Math.min(100, Number(last.pct || 0)))}%`;
        } else {
            const eps = (storyIndexData && Array.isArray(storyIndexData.episodes)) ? storyIndexData.episodes : [];
            const firstEp = eps[0] || null;
            storyResumeBtn.dataset.resumeKind = "story";
            storyResumeBtn.dataset.resumeId = firstEp ? firstEp.id : "ep_01";
            storyResumeTitle.textContent = firstEp ? `Bắt đầu: Tập ${firstEp.number} — ${firstEp.title}` : "Bắt đầu đọc Tập 1 — Elmo Gun Fact";
            storyResumePct.textContent = "Mới";
        }
        const { latestGun, latestMelee } = getLatestEpisodesInfo();
        if (storyLatestLnChip) {
            storyLatestLnChip.innerHTML = `<img class="ui-icon-img sm" src="assets/icons/ui/book.webp" alt="" aria-hidden="true"> LN mới nhất (${esc(latestLnCode)})`;
            storyLatestLnChip.title = `Mở ngay Hồi mới nhất của Chính Truyện Chương 4 (${latestLnCode})`;
        }
        if (storyLatestGunChip && latestGun) {
            storyLatestGunChip.dataset.targetEp = latestGun.id;
            storyLatestGunChip.textContent = `🔧 Gun Fact mới nhất (T.${latestGun.number})`;
            storyLatestGunChip.title = `Mở ngay Tập ${latestGun.number}: ${latestGun.title}`;
        }
        if (storyLatestMeleeChip && latestMelee) {
            storyLatestMeleeChip.dataset.targetEp = latestMelee.id;
            storyLatestMeleeChip.textContent = `⚔️ Melee Fact mới nhất (${latestMelee.number})`;
            storyLatestMeleeChip.title = `Mở ngay Tập ${latestMelee.number}: ${latestMelee.title}`;
        }
    }
    window.__elmoRefreshResumeStrip = renderResumeStrip;

    // === MỤC LỤC TRƯỢT NHANH CÓ NÚT ẨN/THU GỌN (elmo_toc_collapsed_v1) ===
    const TOC_COLLAPSED_KEY = "elmo_toc_collapsed_v1";
    let tocCollapsed = false;
    let tocHasItems = false;
    try { tocCollapsed = localStorage.getItem(TOC_COLLAPSED_KEY) === "1"; } catch (_) {}

    function closeAmmoSheet() {
        if (storyAmmoSheet) storyAmmoSheet.classList.remove("open");
        if (storyAmmoBackdrop) storyAmmoBackdrop.classList.remove("open");
    }
    function openAmmoSheet() {
        if (storyAmmoSheet) storyAmmoSheet.classList.add("open");
        if (storyAmmoBackdrop) storyAmmoBackdrop.classList.add("open");
    }
    function syncTocDisplay() {
        const readerOpen = Boolean(
            tocHasItems &&
            storyViewEl && !storyViewEl.classList.contains("hidden") &&
            storyReaderView && !storyReaderView.classList.contains("hidden")
        );
        if (!readerOpen) {
            if (storyAmmoToc) storyAmmoToc.classList.remove("visible");
            if (storyAmmoEdgeTab) storyAmmoEdgeTab.classList.remove("visible");
            if (storyAmmoFab) storyAmmoFab.classList.remove("visible");
            return;
        }
        if (storyAmmoFab) storyAmmoFab.classList.add("visible");
        if (storyAmmoToc) storyAmmoToc.classList.toggle("visible", !tocCollapsed);
        if (storyAmmoEdgeTab) storyAmmoEdgeTab.classList.toggle("visible", tocCollapsed);
    }
    function setTocCollapsed(val) {
        tocCollapsed = Boolean(val);
        try { localStorage.setItem(TOC_COLLAPSED_KEY, tocCollapsed ? "1" : "0"); } catch (_) {}
        syncTocDisplay();
    }
    function hideAmmoBeltToc() {
        closeAmmoSheet();
        tocHasItems = false;
        if (ammoObserver) { ammoObserver.disconnect(); ammoObserver = null; }
        syncTocDisplay();
    }
    function setActiveAmmoTocItem(anchorId) {
        if (!anchorId) return;
        [storyAmmoToc, storyAmmoSheetList].forEach((container) => {
            if (!container) return;
            container.querySelectorAll("[data-ammo-jump]").forEach((btn) => {
                btn.classList.toggle("active", btn.dataset.ammoJump === anchorId);
            });
        });
    }
    function renderAmmoBeltToc(ammoList) {
        hideAmmoBeltToc();
        if (!ammoList || !ammoList.length) return;
        tocHasItems = true;
        const itemsHtml = ammoList.map((w, idx) => `
            <button type="button" class="story-ammo-item ${idx === 0 ? "active" : ""}" data-ammo-jump="${esc(w.anchorId)}" title="${esc(w.title)}">
                <span class="story-ammo-num">#${String(w.weapon_id).padStart(3, "0")}</span>
                <span class="story-ammo-name">${esc(w.shortName)}</span>
            </button>
        `).join("");
        if (storyAmmoToc) {
            storyAmmoToc.innerHTML = `<div class="story-ammo-toc-hdr"><span>📑 MỤC LỤC (${ammoList.length})</span><button type="button" class="story-toc-collapse-btn" id="storyTocCollapseBtn" title="Ẩn Mục lục" aria-label="Ẩn Mục lục">&times;</button></div>${itemsHtml}`;
        }
        if (storyAmmoFab) {
            storyAmmoFab.textContent = `📑 ${ammoList.length}`;
        }
        if (storyAmmoSheetTitle) {
            storyAmmoSheetTitle.textContent = `📑 MỤC LỤC (${ammoList.length})`;
        }
        if (storyAmmoSheetList) {
            storyAmmoSheetList.innerHTML = itemsHtml;
        }
        syncTocDisplay();
        if (typeof IntersectionObserver !== "undefined") {
            ammoObserver = new IntersectionObserver((entries) => {
                const visible = entries.filter((en) => en.isIntersecting);
                if (visible.length) {
                    visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                    setActiveAmmoTocItem(visible[0].target.id);
                }
            }, { rootMargin: "-14% 0px -68% 0px", threshold: 0.05 });
            ammoList.forEach((w) => {
                const el = document.getElementById(w.anchorId);
                if (el) ammoObserver.observe(el);
            });
        }
    }

    function detectStoryProgressTheme(ep) {
        if (!ep) return "elmo";
        const weapons = typeof window.__elmoGetWeaponsList === "function" ? (window.__elmoGetWeaponsList() || []) : [];
        const wids = Array.isArray(ep.weapon_ids) ? ep.weapon_ids.map(Number) : [];
        if (wids.length && weapons.length) {
            let foCnt = 0;
            wids.forEach((wid) => {
                const w = weapons.find((x) => Number(x.id) === wid);
                if (w && ["fo1", "fo2", "fo3", "fnv"].includes(w.universe || "")) foCnt += 1;
            });
            if (foCnt * 2 >= wids.length) return "pipboy";
        }
        const metaTxt = `${ep.tag || ""} ${ep.title || ""} ${ep.summary || ""}`.toLowerCase();
        if (/(fallout|commonwealth|wasteland|vault|pip-boy|nuka|super sledge|power fist|melee fact)/i.test(metaTxt)) {
            return "pipboy";
        }
        return "elmo";
    }

    function applyMicHighlight(speakerKey) {
        if (!storyReaderBody) return;
        activeMicSpeaker = (activeMicSpeaker && activeMicSpeaker === speakerKey) ? "" : (speakerKey || "");
        const hasFocus = Boolean(activeMicSpeaker);
        storyReaderBody.classList.toggle("mic-focus-active", hasFocus);
        storyReaderBody.querySelectorAll(".story-chat-card").forEach((card) => {
            const match = hasFocus && card.dataset.speakerKey === activeMicSpeaker;
            card.classList.toggle("mic-highlighted", match);
        });
        storyReaderBody.querySelectorAll("[data-mic-speaker]").forEach((btn) => {
            const isAct = hasFocus && btn.dataset.micSpeaker === activeMicSpeaker;
            btn.classList.toggle("active", isAct);
            btn.setAttribute("aria-pressed", isAct ? "true" : "false");
        });
        const clearBtn = storyReaderBody.querySelector("[data-mic-clear]");
        if (clearBtn) clearBtn.style.display = hasFocus ? "inline-flex" : "none";
    }

    async function openEpisodeReader(epId) {
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        const ep = await loadEpisodeJson(epId);
        if (!ep) {
            if (typeof window.__elmoShowToast === "function") {
                window.__elmoShowToast("⚠️ Các tập truyện tải rời qua fetch() để nhẹ trang — hãy mở trên GitHub Pages hoặc chạy server cục bộ (python -m http.server)!");
            }
            return;
        }
        activeEpisodeId = ep.id;
        activeMicSpeaker = "";
        if (window.__elmoAch) window.__elmoAch.record("gunfact_read", ep.id);
        if (ep.id === "ep_42" && window.__elmoCutscenes && typeof window.__elmoCutscenes.trigger === "function") {
            setTimeout(() => { window.__elmoCutscenes.trigger("cs_t42_arctic_steel", false); }, 550);
        }
        const allEps = (storyIndexData && storyIndexData.episodes) ? storyIndexData.episodes : [];
        const curIdx = allEps.findIndex((x) => x.id === ep.id);
        const prevEp = curIdx > 0 ? allEps[curIdx - 1] : null;
        const nextEp = curIdx >= 0 && curIdx < allEps.length - 1 ? allEps[curIdx + 1] : null;

        const isEx = Boolean(ep.is_ex || ep.number === "EX");
        const sPrefix = isEx ? "★ Tập EX" : `${ep.season_short ? `${ep.season_short} · ` : ""}Tập ${ep.number}`;
        if (storyReaderTopBar) storyReaderTopBar.style.setProperty("--ep-accent", ep.accent || "#ff6b2b");
        if (storyReaderBody) storyReaderBody.style.setProperty("--ep-accent", ep.accent || "#ff6b2b");
        if (storyReaderLabel) {
            storyReaderLabel.textContent = `${sPrefix} — ${ep.title}`;
        }
        if (storyOpenVnBtn) {
            const vnKey = getVnKeyForEpisode(ep.id);
            if (vnKey) {
                storyOpenVnBtn.href = `vn_player.html?ep=${encodeURIComponent(vnKey)}`;
                storyOpenVnBtn.dataset.vnKey = vnKey;
                storyOpenVnBtn.dataset.epId = ep.id;
                storyOpenVnBtn.classList.remove("hidden");
            } else {
                storyOpenVnBtn.href = "#";
                storyOpenVnBtn.dataset.vnKey = "";
                storyOpenVnBtn.dataset.epId = "";
                storyOpenVnBtn.classList.add("hidden");
            }
        }

        [storyPrevEpBtn, storyPrevEpBtnFoot].forEach((b) => {
            if (!b) return;
            b.disabled = !prevEp;
            b.dataset.targetEp = prevEp ? prevEp.id : "";
            b.title = prevEp ? `Tập ${prevEp.number}: ${prevEp.title}` : "";
        });
        [storyNextEpBtn, storyNextEpBtnFoot].forEach((b) => {
            if (!b) return;
            b.disabled = !nextEp;
            b.dataset.targetEp = nextEp ? nextEp.id : "";
            b.title = nextEp ? `Tập ${nextEp.number}: ${nextEp.title}` : "";
        });

        let turnIdx = 0;
        const ammoList = [];
        const speakersMap = new Map();
        const blocksHtml = (ep.blocks || []).map((b, bIdx) => {
            if (b.type === "scene" || b.type === "section") {
                return `<h3 class="story-scene-div">${esc(b.title)}</h3>`;
            }
            if (b.type === "narration") {
                const body = readerCore.injectLoreLinks(b.text_html || esc(b.text || ""), 3);
                return `<p class="story-narration">${body}</p>`;
            }
            if (b.type === "note") {
                const body = readerCore.injectLoreLinks(b.text_html || esc(b.text || ""), 2);
                return `
                    <div class="story-note-card">
                        <div class="story-note-lbl">${esc(b.label || "GHI CHÚ")}</div>
                        <div>${body}</div>
                    </div>
                `;
            }
            if (b.type === "weapon") {
                const specId = `storySpec_${ep.id}_${bIdx}`;
                const anchorId = `storyWeap_${ep.id}_${ammoList.length}`;
                const shortName = String(b.title || `Khí tài #${b.weapon_id}`).split(/[—–(]/)[0].trim();
                ammoList.push({ anchorId, weapon_id: b.weapon_id, title: b.title || shortName, shortName });
                const specsHtml = (b.specs_html && b.specs_html.length)
                    ? b.specs_html.map((sp) => `<p>${sp}</p>`).join("")
                    : (b.specs || []).map((sp) => `<p>${esc(sp)}</p>`).join("");
                const tdollChip = b.tdoll_name ? ` &middot; ${esc(b.tdoll_name)}${b.tdoll_version ? ` (${esc(b.tdoll_version)})` : ""}` : "";
                return `
                    <div class="story-weapon-card" id="${anchorId}">
                        <div class="story-weapon-head">
                            <div class="story-weapon-left">
                                <div class="story-weapon-thumb">
                                    ${b.image ? `<img src="${esc(b.image)}" alt="${esc(b.title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ""}
                                </div>
                                <div class="story-weapon-meta">
                                    <div class="story-weapon-id">#${String(b.weapon_id).padStart(3, "0")} &middot; ${esc(b.category || "Khí tài")}${tdollChip}</div>
                                    <div class="story-weapon-name">${esc(b.title)}</div>
                                </div>
                            </div>
                            <div class="story-weapon-actions">
                                <button type="button" class="g-mini-btn" data-toggle-spec="${specId}" aria-expanded="false">▾ Thông số</button>
                                <button type="button" class="g-mini-btn" data-story-open-wid="${b.weapon_id}" title="Mở hồ sơ đầy đủ trong Kho Khí Tài">↗ Hồ sơ</button>
                            </div>
                        </div>
                        <div class="story-weapon-specs" id="${specId}">
                            ${specsHtml || `<p>${esc(b.excerpt || "")}</p>`}
                        </div>
                    </div>
                `;
            }
            if (b.type === "dialogue") {
                const spKey = String(b.speaker_key || b.speaker_label || "").trim().toLowerCase();
                if (spKey) {
                    if (!speakersMap.has(spKey)) {
                        speakersMap.set(spKey, {
                            key: spKey,
                            label: b.speaker_label || spKey,
                            chibi_url: b.chibi_url || "",
                            count: 0,
                        });
                    }
                    speakersMap.get(spKey).count += 1;
                }
                const uni = b.universe || "gfl2";
                const tagCls = uni === "nikke" ? "nikke" : (uni === "gfl1" ? "gfl1" : "gfl2");
                const tagTxt = uni === "nikke" ? "NIKKE" : (b.speaker_key === "mayling shen" ? "Elmo Engineer" : (b.speaker_key === "persica" ? "16Lab" : (uni === "gfl1" ? "GFL1" : "GFL2")));
                const initials = (b.speaker_label || "EL").slice(0, 2).toUpperCase();
                const delay = ((turnIdx++) * 0.38).toFixed(2);
                const greetId = `storyGreet_${ep.id}_${bIdx}`;
                const gVi = b.greeting_quote_vi || `${b.speaker_label} chào Chỉ huy!`;
                const gEn = b.greeting_quote_en || gVi;
                const gVoice = b.greeting_voice_url || "";
                const animIdle = (window.__elmoChibiAnim && typeof window.__elmoChibiAnim.getIdle === "function")
                    ? window.__elmoChibiAnim.getIdle(b.speaker_key || "", "")
                    : "";
                const hasHoverAnim = Boolean(animIdle && b.chibi_url);
                const avaHtml = b.chibi_url
                    ? `<img class="chibi-img idle-anim" style="animation-delay:${delay}s" src="${esc(b.chibi_url)}" ${hasHoverAnim ? `data-static-src="${esc(b.chibi_url)}" data-anim-src="${esc(animIdle)}" data-had-idle="1"` : ""} alt="${esc(b.speaker_label)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
                    : `<span class="chibi-monogram">${esc(initials)}</span>`;
                const linesArr = (b.lines_html && b.lines_html.length)
                    ? b.lines_html.map((ln) => `<p>${ln}</p>`).join("")
                    : (b.lines || []).map((ln) => `<p>${esc(ln)}</p>`).join("");
                return `
                    <div class="chat-card story-chat-card" data-universe="${esc(uni)}" data-speaker-key="${esc(spKey)}">
                        <div class="chibi-avatar-box greetable-chibi"
                             ${hasHoverAnim ? 'data-chibi-hover-card="1"' : ""}
                             data-greet-target="${greetId}"
                             data-greet-speaker="${esc(b.speaker_key || "")}"
                             data-greet-voice="${esc(gVoice)}"
                             data-greet-uni="${esc(uni)}"
                             title="🔊 Bấm bé Chibi để nhảy &amp; nghe giọng Greeting!">${avaHtml}</div>
                        <div class="chat-body">
                            <div class="chat-speaker-row">
                                <span class="chat-speaker-name">${esc(b.speaker_label)}</span>
                                <span class="chat-avatar-tag ${tagCls}">${tagTxt}</span>
                            </div>
                            <div class="story-inline-greet" id="${greetId}" data-qvi="${esc(gVi)}" data-qen="${esc(gEn)}" data-voice="${esc(gVoice)}" data-uni="${esc(uni)}">
                                <span class="story-inline-greet-bar">
                                    ${gVoice ? `<button type="button" class="g-mini-btn" data-greet-replay="${greetId}" title="Phát lại giọng Greeting">🔊</button>` : ""}
                                    <button type="button" class="g-lang-toggle" data-greet-lang="${greetId}" data-lang="vi" title="Đổi phụ đề Tiếng Việt / Tiếng Anh">[VI/EN]</button>
                                    <button type="button" class="g-mini-btn" data-greet-close="${greetId}" title="Đóng bong bóng chào">&times;</button>
                                </span>
                                <span class="story-inline-greet-txt" id="${greetId}_txt">"${esc(gVi)}"</span>
                            </div>
                            <div class="chat-lines">${linesArr}</div>
                        </div>
                    </div>
                `;
            }
            return "";
        }).join("");

        const speakerList = Array.from(speakersMap.values());
        const micStripHtml = speakerList.length ? `
            <div class="story-mic-strip" id="storyMicStrip" role="region" aria-label="Bộ lọc Soi Mic nhân vật">
                <span class="story-mic-lbl">🎙️ Soi Mic (${speakerList.length}):</span>
                <div class="story-mic-avatars">
                    ${speakerList.map((sp) => {
                        const ava = sp.chibi_url
                            ? `<img src="${esc(sp.chibi_url)}" alt="${esc(sp.label)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
                            : esc((sp.label || "EL").slice(0, 2).toUpperCase());
                        return `
                            <button type="button" class="story-mic-chip" data-mic-speaker="${esc(sp.key)}" aria-pressed="false" title="Soi Mic: làm nổi bật mọi lời thoại của ${esc(sp.label)} (${sp.count} lượt)">
                                <span class="story-mic-ava">${ava}</span>
                                <span>${esc(sp.label)}</span>
                                <span class="story-mic-cnt">×${sp.count}</span>
                            </button>
                        `;
                    }).join("")}
                </div>
                <button type="button" class="g-mini-btn" data-mic-clear="1" style="display:none;" title="Tắt Soi Mic">&times; Tắt</button>
            </div>
        ` : "";

        const heroThemeCls = ep.title_theme ? `ep-theme-${esc(ep.title_theme)}` : "";
        const heroTitleInner = ep.title_html || esc(ep.title);
        const heroPrefix = (ep.is_ex || ep.number === "EX") ? "★ Tập EX" : `Tập ${esc(ep.number)}`;

        storyReaderBody.classList.remove("mic-focus-active");
        storyReaderBody.innerHTML = `
            <div class="story-reader-hero">
                <div class="story-reader-hero-bg" style="background-image:url('${esc(ep.cover_bg || "assets/story/covers/ep_01.jpg")}')"></div>
                <div class="story-reader-hero-scrim"></div>
                <div style="position:relative; z-index:2; display:flex; flex-direction:column; gap:7px;">
                    <span class="story-ep-kicker">${esc(ep.tag)}</span>
                    <h2 class="story-hero-title ${heroThemeCls}">${heroPrefix} — ${heroTitleInner}</h2>
                    <p style="margin:0; font-size:13.5px; color:#cbd5e1; line-height:1.58;">${esc(ep.summary)}</p>
                </div>
            </div>
            ${micStripHtml}
            ${blocksHtml}
        `;

        storyLobbyView.classList.add("hidden");
        storyReaderView.classList.remove("hidden");

        renderAmmoBeltToc(ammoList);
        readerCore.closeLorePopover();
        readerCore.setActiveReader({
            kind: "story",
            id: ep.id,
            code: sPrefix,
            title: ep.title,
            bodyEl: storyReaderBody,
            theme: detectStoryProgressTheme(ep),
        });
        readerCore.restoreScroll("story", ep.id, storyReaderTopBar);
        if (typeof window.__elmoPlaySfx === "function") window.__elmoPlaySfx("gfl2");
    }

    function backToStoryLobby() {
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        hideAmmoBeltToc();
        readerCore.closeLorePopover();
        readerCore.clearActiveReader("story");
        storyReaderView.classList.add("hidden");
        storyLobbyView.classList.remove("hidden");
        renderResumeStrip();
        requestAnimationFrame(() => {
            if (storyShell) storyShell.scrollIntoView({ behavior: "smooth", block: "start" });
            else window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // Đóng gọn thanh tiến độ / Mục lục / Popover khi chuyển rời khỏi Tab Truyện
    document.querySelectorAll(".main-tab-btn").forEach((tbtn) => {
        tbtn.addEventListener("click", () => {
            if (tbtn.dataset.tab !== "story") {
                closeAmmoSheet();
                if (storyAmmoToc) storyAmmoToc.classList.remove("visible");
                if (storyAmmoEdgeTab) storyAmmoEdgeTab.classList.remove("visible");
                if (storyAmmoFab) storyAmmoFab.classList.remove("visible");
                readerCore.closeLorePopover();
                readerCore.updateProgressBarNow();
            } else {
                setTimeout(() => {
                    readerCore.updateProgressBarNow();
                    syncTocDisplay();
                }, 40);
            }
        });
    });

    // Series switcher (Ngoại Truyện Gun Fact <-> Chính Truyện Light Novel)
    storySeriesBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("tab");
            const s = btn.dataset.storySeries;
            storySeriesBtns.forEach((b) => b.classList.toggle("active", b === btn));
            hideAmmoBeltToc();
            readerCore.closeLorePopover();
            if (storyReaderView && !storyReaderView.classList.contains("hidden")) {
                readerCore.clearActiveReader("story");
                storyReaderView.classList.add("hidden");
                storyLobbyView.classList.remove("hidden");
            }
            if (storyGunfactArchive) storyGunfactArchive.style.display = s === "gunfact" ? "flex" : "none";
            if (storyMainLnArea) storyMainLnArea.style.display = s === "mainln" ? "block" : "none";
            if (s === "mainln") {
                if (typeof window.__elmoOnLnSeriesActivated === "function") window.__elmoOnLnSeriesActivated();
            } else {
                if (typeof window.__elmoOnLnSeriesDeactivated === "function") window.__elmoOnLnSeriesDeactivated();
                renderResumeStrip();
            }
        });
    });

    // Sự kiện Dải "▶ Đọc Tiếp & Mới Nhất"
    if (storyResumeBtn) {
        storyResumeBtn.addEventListener("click", () => {
            const k = storyResumeBtn.dataset.resumeKind || "story";
            const id = storyResumeBtn.dataset.resumeId || "ep_01";
            if (k === "ln" && typeof window.__elmoOpenLnEpisode === "function") {
                window.__elmoOpenLnEpisode(id, false);
            } else {
                openEpisodeReader(id);
            }
        });
    }
    if (storyLatestLnChip) {
        storyLatestLnChip.addEventListener("click", () => {
            if (typeof window.__elmoOpenLnEpisode === "function") {
                window.__elmoOpenLnEpisode("", true);
            }
        });
    }
    if (storyLatestGunChip) {
        storyLatestGunChip.addEventListener("click", () => {
            const tid = storyLatestGunChip.dataset.targetEp || getLatestEpisodesInfo().latestGun?.id;
            if (!tid) return;
            const vnKey = getVnKeyForEpisode(tid);
            if (vnKey) openVnEpisode(vnKey, tid);
            else openEpisodeReader(tid);
        });
    }
    if (storyLatestMeleeChip) {
        storyLatestMeleeChip.addEventListener("click", () => {
            const tid = storyLatestMeleeChip.dataset.targetEp || getLatestEpisodesInfo().latestMelee?.id;
            if (!tid) return;
            const vnKey = getVnKeyForEpisode(tid);
            if (vnKey) openVnEpisode(vnKey, tid);
            else openEpisodeReader(tid);
        });
    }

    // Sự kiện Mục lục (PC Rail + Nút Ẩn/Mở + Mobile FAB & Sheet)
    function handleAmmoJumpClick(e) {
        if (e.target.closest("#storyTocCollapseBtn")) {
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
            setTocCollapsed(true);
            return;
        }
        const btn = e.target.closest("[data-ammo-jump]");
        if (!btn) return;
        const targetId = btn.dataset.ammoJump;
        const el = document.getElementById(targetId);
        closeAmmoSheet();
        if (el) {
            setActiveAmmoTocItem(targetId);
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
        }
    }
    if (storyAmmoToc) storyAmmoToc.addEventListener("click", handleAmmoJumpClick);
    if (storyAmmoEdgeTab) {
        storyAmmoEdgeTab.addEventListener("click", () => {
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
            setTocCollapsed(false);
        });
    }
    if (storyAmmoSheetList) storyAmmoSheetList.addEventListener("click", handleAmmoJumpClick);
    if (storyAmmoFab) storyAmmoFab.addEventListener("click", openAmmoSheet);
    if (storyAmmoBackdrop) storyAmmoBackdrop.addEventListener("click", closeAmmoSheet);
    if (storyAmmoSheetCloseBtn) storyAmmoSheetCloseBtn.addEventListener("click", closeAmmoSheet);

    // Thanh chọn 5 Mùa
    if (storySeasonBar) {
        storySeasonBar.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-season]");
            if (!btn) return;
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
            activeSeason = Number(btn.dataset.season || 0);
            // Nếu đang lọc thì xóa bộ lọc tìm kiếm để thấy đúng mùa vừa chọn
            if (filterCastKey || searchQuery) {
                filterCastKey = "";
                searchQuery = "";
                if (storySearchInput) storySearchInput.value = "";
                renderCastStrip();
            }
            renderSeasonBar();
            renderEpisodeCards();
        });
    }

    if (storySortToggleBtn) {
        storySortToggleBtn.addEventListener("click", () => {
            storySortMode = storySortMode === "newest" ? "oldest" : "newest";
            try { localStorage.setItem(STORY_SORT_KEY, storySortMode); } catch (_) {}
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
            syncStorySortBtn();
            renderEpisodeCards();
        });
    }

    // Ô tìm kiếm nhanh tập / súng / nhân vật (tự sáng nút "Tất cả" khi đang tìm kiếm!)
    if (storySearchInput) {
        storySearchInput.addEventListener("input", () => {
            searchQuery = storySearchInput.value || "";
            renderSeasonBar();
            renderEpisodeCards();
        });
    }
    if (storySearchClearBtn) {
        storySearchClearBtn.addEventListener("click", () => {
            searchQuery = "";
            if (storySearchInput) {
                storySearchInput.value = "";
                storySearchInput.focus();
            }
            renderSeasonBar();
            renderEpisodeCards();
        });
    }

    // Dãy Chibi trên Sảnh Tập: BẤM VÀO NHÂN VẬT NÀO -> MỞ THẲNG HỒ SƠ NHÂN VẬT (openDollDossierModal)!
    if (storyCastStrip) {
        storyCastStrip.addEventListener("click", (e) => {
            const pill = e.target.closest("[data-cast-key]");
            if (!pill || !storyIndexData) return;
            const key = pill.dataset.castKey || "";
            const did = pill.dataset.castDollId || "";
            if (did && typeof window.__elmoOpenDollById === "function") {
                window.__elmoOpenDollById(did);
                return;
            }
            if (key && key !== "persica" && typeof window.__elmoOpenDollBySpeakerKey === "function") {
                window.__elmoOpenDollBySpeakerKey(key);
                return;
            }
            const cObj = (storyIndexData.lobby_cast || []).find((c) => c.key === key);
            if (cObj && typeof window.__elmoShowToast === "function") {
                window.__elmoShowToast(`🔧 ${cObj.name}: "${cObj.greeting_quote_vi || "Kỹ sư tàu MBV Elmo sẵn sàng hỗ trợ Chỉ huy!"}"`);
            }
        });
    }

    if (storyCastFilterSelect) {
        storyCastFilterSelect.addEventListener("change", () => {
            filterCastKey = storyCastFilterSelect.value || "";
            renderSeasonBar();
            renderCastStrip();
            renderEpisodeCards();
        });
    }

    if (storyClearFilterBtn) {
        storyClearFilterBtn.addEventListener("click", () => {
            filterCastKey = "";
            searchQuery = "";
            if (storySearchInput) storySearchInput.value = "";
            renderSeasonBar();
            renderCastStrip();
            renderEpisodeCards();
        });
    }

    // Episode cards click delegation
    if (storyEpList) {
        storyEpList.addEventListener("click", (e) => {
            const textBtn = e.target.closest("[data-read-text-ep]");
            if (textBtn) {
                e.stopPropagation();
                e.preventDefault();
                openEpisodeReader(textBtn.dataset.readTextEp);
                return;
            }
            const vnTrigger = e.target.closest("[data-open-vn]");
            if (vnTrigger && vnTrigger.dataset.openVn) {
                openVnEpisode(vnTrigger.dataset.openVn, vnTrigger.dataset.epId || "");
                return;
            }
            const vnCard = e.target.closest(".story-ep-card[data-vn-key]");
            if (vnCard && vnCard.dataset.vnKey) {
                openVnEpisode(vnCard.dataset.vnKey, vnCard.dataset.epId || "");
                return;
            }
            const readTrigger = e.target.closest("[data-read-ep]");
            if (readTrigger) {
                openEpisodeReader(readTrigger.dataset.readEp);
            }
        });
    }
    if (storyOpenVnBtn) {
        storyOpenVnBtn.addEventListener("click", () => {
            if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
            rememberLobbyReturnTarget();
        });
    }

    // Reader controls, inline weapon spec toggles & dialogue Chibi Greeting interaction
    const storyReaderGearBtn = document.getElementById("storyReaderGearBtn");
    const storyReaderSettingsDrawer = document.getElementById("storyReaderSettingsDrawer");
    function closeStorySettingsDrawer() {
        if (storyReaderSettingsDrawer) storyReaderSettingsDrawer.classList.remove("open");
        if (storyReaderGearBtn) {
            storyReaderGearBtn.classList.remove("active");
            storyReaderGearBtn.setAttribute("aria-expanded", "false");
        }
    }
    if (storyReaderGearBtn && storyReaderSettingsDrawer) {
        storyReaderGearBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const willOpen = !storyReaderSettingsDrawer.classList.contains("open");
            storyReaderSettingsDrawer.classList.toggle("open", willOpen);
            storyReaderGearBtn.classList.toggle("active", willOpen);
            storyReaderGearBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
        });
        document.addEventListener("click", (e) => {
            if (!storyReaderSettingsDrawer.classList.contains("open")) return;
            if (storyReaderTopBar && storyReaderTopBar.contains(e.target)) return;
            closeStorySettingsDrawer();
        });
    }
    if (storyBackLobbyBtn) storyBackLobbyBtn.addEventListener("click", () => { closeStorySettingsDrawer(); backToStoryLobby(); });
    if (storyBackLobbyBtnFoot) storyBackLobbyBtnFoot.addEventListener("click", () => { closeStorySettingsDrawer(); backToStoryLobby(); });
    if (storyCalmToggleBtn) storyCalmToggleBtn.addEventListener("click", () => readerCore.toggleCalm());
    if (storyLineHeightBtn) storyLineHeightBtn.addEventListener("click", () => readerCore.cycleLineHeight());
    if (storyResetScrollBtn) storyResetScrollBtn.addEventListener("click", () => { closeStorySettingsDrawer(); readerCore.resetCurrentScroll(storyReaderTopBar); });
    if (storyFontDecBtn) {
        storyFontDecBtn.addEventListener("click", () => {
            storyFontSize = Math.max(13, storyFontSize - 1);
            try { localStorage.setItem(FONT_KEY, String(storyFontSize)); } catch (_) {}
            applyStoryFontSize();
            if (window.__elmoAch) window.__elmoAch.record("font_adjust");
        });
    }
    if (storyFontIncBtn) {
        storyFontIncBtn.addEventListener("click", () => {
            storyFontSize = Math.min(21, storyFontSize + 1);
            try { localStorage.setItem(FONT_KEY, String(storyFontSize)); } catch (_) {}
            applyStoryFontSize();
            if (window.__elmoAch) window.__elmoAch.record("font_adjust");
        });
    }
    [storyPrevEpBtn, storyPrevEpBtnFoot, storyNextEpBtn, storyNextEpBtnFoot].forEach((b) => {
        if (!b) return;
        b.addEventListener("click", () => {
            closeStorySettingsDrawer();
            const tid = b.dataset.targetEp;
            if (tid) openEpisodeReader(tid);
        });
    });

    function playInlineGreeting(greetId, avaBoxEl) {
        const bubble = document.getElementById(greetId);
        if (!bubble) return;
        if (avaBoxEl && window.__elmoAch) {
            const spLow = String(avaBoxEl.dataset.greetSpeaker || "").toLowerCase();
            if (spLow === "mechty" || spLow === "g11" || spLow === "gfl2_mechty") window.__elmoAch.record("chibi_poke", "gfl2_mechty");
            else if (spLow === "doro" || spLow === "doll_doro") window.__elmoAch.record("chibi_poke", "doll_doro");
        }
        bubble.classList.add("open");
        if (avaBoxEl) {
            const img = avaBoxEl.querySelector("img");
            if (img) {
                img.classList.remove("chibi-bounce");
                void img.offsetWidth;
                img.classList.add("chibi-bounce");
                setTimeout(() => img.classList.remove("chibi-bounce"), 580);
            }
        }
        const voiceUrl = bubble.dataset.voice || "";
        const uni = bubble.dataset.uni || "gfl2";
        if (typeof window.__elmoUnlockVoiceAudio === "function") window.__elmoUnlockVoiceAudio();
        if (voiceUrl && typeof window.__elmoPlayTdollVoice === "function") {
            window.__elmoPlayTdollVoice(voiceUrl, null, null);
        } else if (typeof window.__elmoPlaySfx === "function") {
            window.__elmoPlaySfx(uni === "gfl1" ? "gfl1" : "gfl2");
        }
    }

    if (storyReaderBody) {
        storyReaderBody.addEventListener("click", (e) => {
            const loreBtn = e.target.closest(".lore-link");
            if (loreBtn) {
                e.stopPropagation();
                readerCore.openLorePopover(loreBtn);
                return;
            }
            const micClear = e.target.closest("[data-mic-clear]");
            if (micClear) {
                if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
                applyMicHighlight("");
                return;
            }
            const micChip = e.target.closest("[data-mic-speaker]");
            if (micChip) {
                if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
                applyMicHighlight(micChip.dataset.micSpeaker);
                return;
            }
            const specBtn = e.target.closest("[data-toggle-spec]");
            if (specBtn) {
                const target = document.getElementById(specBtn.dataset.toggleSpec);
                if (target) {
                    const isOpen = target.classList.toggle("open");
                    specBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
                    specBtn.textContent = isOpen ? "▴ Thu gọn" : "▾ Thông số";
                }
                return;
            }
            const wBtn = e.target.closest("[data-story-open-wid]");
            if (wBtn) {
                const wid = Number(wBtn.dataset.storyOpenWid || 0);
                if (wid && typeof window.__elmoOpenWeaponById === "function") window.__elmoOpenWeaponById(wid, true, true);
                return;
            }
            const langBtn = e.target.closest("[data-greet-lang]");
            if (langBtn) {
                e.stopPropagation();
                const gid = langBtn.dataset.greetLang;
                const bubble = document.getElementById(gid);
                const txtEl = document.getElementById(`${gid}_txt`);
                if (bubble && txtEl) {
                    const nextLang = langBtn.dataset.lang === "vi" ? "en" : "vi";
                    langBtn.dataset.lang = nextLang;
                    langBtn.classList.toggle("is-en", nextLang === "en");
                    langBtn.textContent = nextLang === "vi" ? "[VI/EN]" : "[EN/VI]";
                    txtEl.textContent = `"${nextLang === "vi" ? (bubble.dataset.qvi || "") : (bubble.dataset.qen || "")}"`;
                }
                return;
            }
            const repBtn = e.target.closest("[data-greet-replay]");
            if (repBtn) {
                e.stopPropagation();
                const gid = repBtn.dataset.greetReplay;
                const card = repBtn.closest(".story-chat-card");
                playInlineGreeting(gid, card ? card.querySelector(".greetable-chibi") : null);
                return;
            }
            const closeBtn = e.target.closest("[data-greet-close]");
            if (closeBtn) {
                e.stopPropagation();
                const bubble = document.getElementById(closeBtn.dataset.greetClose);
                if (bubble) bubble.classList.remove("open");
                return;
            }
            // Bấm bé Chibi trong khung hội thoại Chương Truyện -> Nhảy + phát giọng Greeting + bật bong bóng [VI/EN]!
            const avaBox = e.target.closest("[data-greet-target]");
            if (avaBox) {
                playInlineGreeting(avaBox.dataset.greetTarget, avaBox);
            }
        });
    }

    window.__elmoOnStoryTabActivated = async function () {
        if (storyLoaded) {
            renderResumeStrip();
            if (storyMainLnArea && storyMainLnArea.style.display !== "none" && typeof window.__elmoOnLnSeriesActivated === "function") {
                window.__elmoOnLnSeriesActivated();
            }
            return;
        }
        storyLoaded = true;
        const idx = await loadStoryIndex();
        if (!idx) {
            storyEpList.innerHTML = `<div class="empty-state"><h3>Không nạp được mục lục Truyện</h3><p>Hãy kiểm tra thư mục <code>assets/story/</code> hoặc mở qua server cục bộ / GitHub Pages.</p></div>`;
            return;
        }
        // Nạp nhẹ mục lục LN nền để cập nhật đúng nhãn "📖 LN mới nhất" + từ điển NPC cho Smart Lore Popover
        if (typeof window.__elmoLoadLnIndex === "function") {
            window.__elmoLoadLnIndex().then((lnIdx) => {
                if (lnIdx && Array.isArray(lnIdx.episodes_order) && lnIdx.episodes_order.length && storyLatestLnChip) {
                    const allEpMap = new Map();
                    for (const ch of (lnIdx.chapters || [])) {
                        for (const e of (ch.episodes || [])) allEpMap.set(e.id, e);
                    }
                    const revIds = lnIdx.episodes_order.slice().reverse();
                    const lastId = revIds.find((eid) => {
                        const obj = allEpMap.get(eid);
                        return obj && !obj.is_side_ops;
                    }) || lnIdx.episodes_order[lnIdx.episodes_order.length - 1];
                    const hit = allEpMap.get(lastId);
                    const lastCode = hit ? hit.code : lastId;
                    latestLnCode = lastCode;
                    storyLatestLnChip.innerHTML = `<img class="ui-icon-img sm" src="assets/icons/ui/book.webp" alt="" aria-hidden="true"> LN mới nhất (${esc(lastCode)})`;
                    storyLatestLnChip.title = `Mở ngay Hồi mới nhất của Chính Truyện Chương 4 (${lastCode})`;
                }
            }).catch(() => {});
        }
        populateFilterSelect();
        renderSeasonBar();
        renderCastStrip();
        renderEpisodeCards();
        renderResumeStrip();
    };
    window.__elmoOnStoryTabActivatedReal = window.__elmoOnStoryTabActivated;

    // Cầu nối Liên kết chéo từ Hồ sơ Vũ khí (#detailModal) -> Nhảy thẳng sang đúng Tập Ngoại Truyện Gun Fact!
    window.__elmoOpenGunFactEpisode = async function (epId) {
        if (!epId) return;
        const storyTabBtn = document.querySelector('.main-tab-btn[data-tab="story"]');
        if (storyTabBtn && !storyTabBtn.classList.contains("active")) {
            storyTabBtn.click();
        }
        if (typeof window.__elmoSyncCompareTray === "function") {
            window.__elmoSyncCompareTray();
        }
        if (storySeriesGunfactBtn && !storySeriesGunfactBtn.classList.contains("active")) {
            storySeriesGunfactBtn.click();
        }
        if (!storyIndexData) {
            storyLoaded = true;
            await loadStoryIndex();
            if (storyIndexData) {
                populateFilterSelect();
                renderSeasonBar();
                renderCastStrip();
                renderEpisodeCards();
                renderResumeStrip();
            }
        }
        await openEpisodeReader(epId);
    };
    window.__elmoOpenGunFactEpisodeReal = window.__elmoOpenGunFactEpisode;
})();


(function () {
    const lnArea = document.getElementById("storyMainLnArea");
    if (!lnArea) return;

    const lnLobbyView = document.getElementById("lnLobbyView");
    const lnReaderView = document.getElementById("lnReaderView");
    const lnProgressSummary = document.getElementById("lnProgressSummary");
    const lnContinueBtn = document.getElementById("lnContinueBtn");
    const lnOpenMapBtn = document.getElementById("lnOpenMapBtn");
    const lnOpenStatusBtn = document.getElementById("lnOpenStatusBtn");
    const lnSortChaptersBtn = document.getElementById("lnSortChaptersBtn");
    const lnTgmUnlockBtn = document.getElementById("lnTgmUnlockBtn");
    const lnChaptersList = document.getElementById("lnChaptersList");

    const lnReaderTopBar = document.getElementById("lnReaderTopBar");
    const lnQuickJumpSelect = document.getElementById("lnQuickJumpSelect");
    const lnReaderLabel = document.getElementById("lnReaderLabel");
    const lnReaderBody = document.getElementById("lnReaderBody");
    const lnReaderMapBtn = document.getElementById("lnReaderMapBtn");
    const lnReaderStatusBtn = document.getElementById("lnReaderStatusBtn");
    const lnSceneBgmToggleBtn = document.getElementById("lnSceneBgmToggleBtn");
    const lnCalmToggleBtn = document.getElementById("lnCalmToggleBtn");
    const lnLineHeightBtn = document.getElementById("lnLineHeightBtn");
    const lnResetScrollBtn = document.getElementById("lnResetScrollBtn");
    const lnBackLobbyBtn = document.getElementById("lnBackLobbyBtn");
    const lnBackLobbyBtnFoot = document.getElementById("lnBackLobbyBtnFoot");
    const lnFontDecBtn = document.getElementById("lnFontDecBtn");
    const lnFontIncBtn = document.getElementById("lnFontIncBtn");
    const lnFontVal = document.getElementById("lnFontVal");
    const lnPrevEpBtn = document.getElementById("lnPrevEpBtn");
    const lnNextEpBtn = document.getElementById("lnNextEpBtn");
    const lnPrevEpBtnFoot = document.getElementById("lnPrevEpBtnFoot");
    const lnNextEpBtnFoot = document.getElementById("lnNextEpBtnFoot");

    const lnScrollProgressBar = document.getElementById("lnScrollProgressBar");
    const lnScrollProgressFill = document.getElementById("lnScrollProgressFill");

    const lnMapModal = document.getElementById("lnMapModal");
    const lnMapDialog = document.getElementById("lnMapDialog");
    const lnMapTitle = document.getElementById("lnMapTitle");
    const lnCloseMapBtn = document.getElementById("lnCloseMapBtn");
    const lnMapStage = document.getElementById("lnMapStage");
    const lnMapOriginBtn = document.getElementById("lnMapOriginBtn");
    const lnMapDetail = document.getElementById("lnMapDetail");
    const lnMapModePipBtn = document.getElementById("lnMapModePipBtn");
    const lnMapModeOrigBtn = document.getElementById("lnMapModeOrigBtn");
    const lnMapCalibToggleBtn = document.getElementById("lnMapCalibToggleBtn");
    const lnMapCalibBar = document.getElementById("lnMapCalibBar");
    const lnMapCalibInfo = document.getElementById("lnMapCalibInfo");
    const lnMapCopyCoordsBtn = document.getElementById("lnMapCopyCoordsBtn");
    const lnMapResetCoordsBtn = document.getElementById("lnMapResetCoordsBtn");
    const lnMapZoomOutBtn = document.getElementById("lnMapZoomOutBtn");
    const lnMapZoomInBtn = document.getElementById("lnMapZoomInBtn");
    const lnMapZoomVal = document.getElementById("lnMapZoomVal");
    const lnMapChapFilters = document.getElementById("lnMapChapFilters");

    const npcModal = document.getElementById("npcModal");
    const npcModalKicker = document.getElementById("npcModalKicker");
    const npcModalTitle = document.getElementById("npcModalTitle");
    const npcModalBody = document.getElementById("npcModalBody");
    const closeNpcModalBtn = document.getElementById("closeNpcModalBtn");

    const lnStatusModal = document.getElementById("lnStatusModal");
    const lnStatusTabs = document.getElementById("lnStatusTabs");
    const lnStatusBody = document.getElementById("lnStatusBody");
    const closeLnStatusBtn = document.getElementById("closeLnStatusBtn");

    const lnWattzLightbox = document.getElementById("lnWattzLightbox");
    const lnWattzLbImg = document.getElementById("lnWattzLbImg");
    const lnWattzLbCap = document.getElementById("lnWattzLbCap");
    const lnWattzLbCloseBtn = document.getElementById("lnWattzLbCloseBtn");

    const storyShell = document.getElementById("storyShell");
    const storyViewEl = document.getElementById("storyView");

    // Đưa mọi Modal, Popover & thanh tiến độ cố định ra trực tiếp dưới <body> tránh bị .shell (backdrop-filter) kẹp position:fixed
    [
        lnScrollProgressBar,
        document.getElementById("elmoLoreBackdrop"),
        document.getElementById("elmoLorePopover"),
        lnMapModal,
        npcModal,
        lnStatusModal,
        lnWattzLightbox,
    ].forEach((el) => {
        if (el && el.parentElement !== document.body) {
            document.body.appendChild(el);
        }
    });

    const LN_READ_KEY = "elmo_ln_read_v1";
    const LN_LAST_KEY = "elmo_ln_last_ep_v1";
    const LN_TGM_KEY = "elmo_ln_tgm_v1";
    const LN_SCENE_BGM_KEY = "elmo_ln_scene_bgm_v1";
    const LN_MAP_MODE_KEY = "elmo_ln_map_mode_v1";
    const LN_MAP_COORDS_KEY = "elmo_ln_map_coords_v37c";
    const LN_SORT_KEY = "elmo_ln_sort_v1";

    // Bảng manifest 29 địa danh chuẩn hóa V3.7c (100% tọa độ khớp nền north_commonwealth.jpg 1000x800, 0 đè nhãn)
    const V37A_MAP_MANIFEST = {"vault111_hill":{"id":"vault111_hill","order":1,"name":"Đồi Vault 111","x":16.7,"y":18.3,"icon_type":"vault","thumb":"assets/ln/map_thumbs/01_vault111_hill.webp","labelPos":"top","is_ex_node":false,"branch":""},"sanctuary_hills":{"id":"sanctuary_hills","order":2,"name":"Sanctuary Hills","x":21.9,"y":21.5,"icon_type":"settlement","thumb":"assets/ln/map_thumbs/02_sanctuary_hills.webp","labelPos":"right","is_ex_node":false,"branch":""},"red_rocket":{"id":"red_rocket","order":3,"name":"Red Rocket","x":28.6,"y":27.2,"icon_type":"filling_station","thumb":"assets/ln/map_thumbs/03_red_rocket.webp","labelPos":"right","is_ex_node":false,"branch":""},"concord":{"id":"concord","order":4,"name":"Concord","x":34.4,"y":33.1,"icon_type":"town","thumb":"assets/ln/map_thumbs/04_concord.webp","labelPos":"right","is_ex_node":false,"branch":""},"robotics_disposal":{"id":"robotics_disposal","order":5,"name":"Robotics Disposal Ground","x":38.3,"y":12.3,"icon_type":"junkyard","thumb":"assets/ln/map_thumbs/05_robotics_disposal.webp","labelPos":"right","is_ex_node":false,"branch":""},"usaf_olivia":{"id":"usaf_olivia","order":6,"name":"USAF Olivia","x":46.1,"y":17.6,"icon_type":"satellite","thumb":"assets/ln/map_thumbs/06_usaf_olivia.webp","labelPos":"left","is_ex_node":false,"branch":""},"abernathy_farm":{"id":"abernathy_farm","order":7,"name":"Abernathy Farm","x":24.3,"y":36.2,"icon_type":"farm","thumb":"assets/ln/map_thumbs/07_abernathy_farm.webp","labelPos":"top","is_ex_node":false,"branch":""},"drumlin_diner":{"id":"drumlin_diner","order":8,"name":"Drumlin Diner","x":40.2,"y":45.9,"icon_type":"diner","thumb":"assets/ln/map_thumbs/08_drumlin_diner.webp","labelPos":"left","is_ex_node":false,"branch":""},"starlight_drivein":{"id":"starlight_drivein","order":9,"name":"Starlight Drive-In","x":47.2,"y":44.5,"icon_type":"drive_in","thumb":"assets/ln/map_thumbs/09_starlight_drivein.webp","labelPos":"right","is_ex_node":false,"branch":""},"lexington_corvega":{"id":"lexington_corvega","order":10,"name":"Lexington & Corvega","x":49.5,"y":63.9,"icon_type":"factory","thumb":"assets/ln/map_thumbs/10_lexington_corvega.webp","labelPos":"left","is_ex_node":false,"branch":""},"covenant":{"id":"covenant","order":11,"name":"Covenant & The Compound","x":65.9,"y":52.3,"icon_type":"settlement","thumb":"assets/ln/map_thumbs/11_covenant.webp","labelPos":"top","is_ex_node":false,"branch":""},"bunker_hill":{"id":"bunker_hill","order":12,"name":"Bunker Hill","x":81.7,"y":77.3,"icon_type":"monument","thumb":"assets/ln/map_thumbs/12_bunker_hill.webp","labelPos":"right","is_ex_node":false,"branch":""},"cambridge_pd":{"id":"cambridge_pd","order":13,"name":"Cambridge & College Square","x":53.1,"y":79.9,"icon_type":"police","thumb":"assets/ln/map_thumbs/13_cambridge_pd.webp","labelPos":"right","is_ex_node":false,"branch":""},"graygarden":{"id":"graygarden","order":14,"name":"Nhà Kính Graygarden","x":41.7,"y":74.1,"icon_type":"farm","thumb":"assets/ln/map_thumbs/14_graygarden.webp","labelPos":"top","is_ex_node":false,"branch":""},"arcjet_systems":{"id":"arcjet_systems","order":15,"name":"ArcJet Systems","x":29.9,"y":72.8,"icon_type":"office","thumb":"assets/ln/map_thumbs/15_arcjet_systems.webp","labelPos":"top","is_ex_node":false,"branch":""},"weston_water":{"id":"weston_water","order":16,"name":"Nhà Máy Nước Weston","x":33.8,"y":89.6,"icon_type":"factory","thumb":"assets/ln/map_thumbs/16_weston_water.webp","labelPos":"left","is_ex_node":false,"branch":""},"covenant_mine_bridge":{"id":"covenant_mine_bridge","order":17,"name":"Tucker Memorial Bridge (Cầu Mìn Nam Covenant)","x":71.7,"y":63.6,"icon_type":"bridge","thumb":"assets/ln/map_thumbs/17_tucker_bridge.webp","labelPos":"right","is_ex_node":false,"branch":""},"wattz_electronics":{"id":"wattz_electronics","order":18,"name":"Tòa Nhà Điện Tử Wattz","x":67.0,"y":70.7,"icon_type":"office","thumb":"assets/ln/wattz_dossier/wattz_06_showroom_hero.webp","labelPos":"bottom","is_ex_node":false,"branch":""},"t51_checkpoint":{"id":"t51_checkpoint","order":19,"name":"Chốt Quân Sự T-51","x":63.2,"y":62.5,"icon_type":"military","thumb":"assets/ln/map_thumbs/19_t51_checkpoint.webp","labelPos":"top","is_ex_node":false,"branch":""},"thicket_excavations":{"id":"thicket_excavations","order":20,"name":"Thicket Excavations","x":43.5,"y":25.4,"icon_type":"quarry","thumb":"assets/ln/map_thumbs/20_thicket_excavations.webp","labelPos":"right","is_ex_node":true,"branch":"EX-1"},"tenpines_bluff":{"id":"tenpines_bluff","order":21,"name":"Tenpines Bluff","x":57.4,"y":20.8,"icon_type":"settlement","thumb":"assets/ln/map_thumbs/21_tenpines_bluff.webp","labelPos":"top","is_ex_node":true,"branch":"EX-1"},"skylanes_1981":{"id":"skylanes_1981","order":22,"name":"Skylanes Flight 1981","x":67.8,"y":27.5,"icon_type":"plane","thumb":"assets/ln/map_thumbs/22_skylanes_1981.webp","labelPos":"bottom","is_ex_node":true,"branch":"EX-1"},"general_atomics_galleria":{"id":"general_atomics_galleria","order":23,"name":"General Atomics Galleria","x":74.4,"y":25.9,"icon_type":"office","thumb":"assets/ln/map_thumbs/23_ga_galleria.webp","labelPos":"top","is_ex_node":true,"branch":"EX-1"},"oberland_station":{"id":"oberland_station","order":24,"name":"Oberland Station","x":42.8,"y":91.7,"icon_type":"settlement","thumb":"assets/ln/map_thumbs/24_oberland_station.webp","labelPos":"right","is_ex_node":true,"branch":"EX-2"},"beantown_brewery":{"id":"beantown_brewery","order":25,"name":"Beantown Brewery","x":45.2,"y":84.7,"icon_type":"factory","thumb":"assets/ln/map_thumbs/25_beantown_brewery.webp","labelPos":"right","is_ex_node":true,"branch":"EX-2"},"wicked_shipping":{"id":"wicked_shipping","order":26,"name":"Wicked Shipping Fleet Lockup","x":19.7,"y":41.0,"icon_type":"factory","thumb":"assets/ln/map_thumbs/26_wicked_shipping.webp","labelPos":"right","is_ex_node":true,"branch":"EX-3"},"sunshine_tidings":{"id":"sunshine_tidings","order":27,"name":"Sunshine Tidings Co-op","x":18.3,"y":59.0,"icon_type":"settlement","thumb":"assets/ln/map_thumbs/27_sunshine_tidings.webp","labelPos":"right","is_ex_node":true,"branch":"EX-3"},"lonely_chapel":{"id":"lonely_chapel","order":28,"name":"Lonely Chapel","x":15.7,"y":65.8,"icon_type":"church","thumb":"assets/ln/map_thumbs/28_lonely_chapel.webp","labelPos":"right","is_ex_node":true,"branch":"EX-3"},"federal_ration_stockpile":{"id":"federal_ration_stockpile","order":29,"name":"Federal Ration Stockpile","x":19.9,"y":70.3,"icon_type":"bunker","thumb":"assets/ln/map_thumbs/29_federal_ration.webp","labelPos":"bottom","is_ex_node":true,"branch":"EX-3"}};

    // Bộ biểu tượng Pip-Boy Fallout 4 chuẩn theo từng icon_type (đơn sắc currentColor, sắc nét ở cả chế độ Pip-Boy & Màu Gốc)
    const PIPBOY_SVG_ICONS = {
        vault: `<path fill="currentColor" fill-rule="evenodd" d="M10.4 2.2h3.2l.5 2.1c.6.2 1.2.4 1.7.8l1.9-1.1 2.3 2.3-1.1 1.9c.3.5.6 1.1.8 1.7l2.1.5v3.2l-2.1.5c-.2.6-.4 1.2-.8 1.7l1.1 1.9-2.3 2.3-1.9-1.1c-.5.3-1.1.6-1.7.8l-.5 2.1h-3.2l-.5-2.1c-.6-.2-1.2-.4-1.7-.8l-1.9 1.1-2.3-2.3 1.1-1.9c-.3-.5-.6-1.1-.8-1.7l-2.1-.5v-3.2l2.1-.5c.2-.6.4-1.2.8-1.7L4 6.3 6.3 4l1.9 1.1c.5-.3 1.1-.6 1.7-.8l.5-2.1zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 2.3a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4z"/>`,
        settlement: `<path fill="currentColor" d="M12 3.2 6.8 7.6v2.1l-3.6 2.8v7.3h5.1v-3.2h2.2v3.2h3v-3.2h2.2v3.2h5.1v-7.3l-3.6-2.8V7.6L12 3.2zm0 2.7 3.1 2.6v1.4H8.9V8.5L12 5.9zm-5.4 7.7h1.8v1.8H6.6v-1.8zm4.5-1.2h1.8v1.8h-1.8v-1.8zm4.5 1.2h1.8v1.8h-1.8v-1.8z"/>`,
        town: `<path fill="currentColor" d="M7.5 4.2 3 8.2v11.6h4.2v-3.4h2v3.4h5.6v-3.4h2v3.4H21V10.6l-3.8-3.4-2.4 2.1V6.6L12 4.2 9.6 6.2V6L7.5 4.2zM5.6 10h2.1v2.1H5.6V10zm0 3.3h2.1v2.1H5.6v-2.1zm5.3-4.7H13v2h-2.1v-2zm0 3.4H13v2.1h-2.1V12zm5.5 0h2.1v2.1h-2.1V12zm0 3.3h2.1v2.1h-2.1v-2.1zM2.2 19.4V21h19.6v-1.6H2.2z"/>`,
        filling_station: `<path fill="currentColor" d="M19.8 3.2c-3.8.3-7.2 2-9.6 4.7L6.7 8.4l-2.9 3 3.3 1.2 4.3 4.3 1.2 3.3 3-2.9.5-3.5c2.7-2.4 4.4-5.8 4.7-9.6l-.1-1-.9-.1zm-4.1 6.7a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zM5.6 15.6c-1.4 1.1-2 2.8-2.2 4.9 2.1-.2 3.8-.8 4.9-2.2l-2.7-2.7z"/>`,
        city: `<path fill="currentColor" d="M12 3 2.8 8.4V10h18.4V8.4L12 3zm-7.4 8.4v6.8h2.2v-6.8H4.6zm4.1 0v6.8h2.2v-6.8H8.7zm4.4 0v6.8h2.2v-6.8h-2.2zm4.1 0v6.8h2.2v-6.8h-2.2zM2.5 19.4V21h19v-1.6h-19z"/>`,
        junkyard: `<path fill="currentColor" d="M6.5 4.2 5 6.8H3.4v2.7h1.4a1.4 1.4 0 0 0 2.7 0h9a1.4 1.4 0 0 0 2.7 0h1.4V6.8H19l-1.5-2.6h-11zm1.3 1.4h8.4l.7 1.2H7.1l.7-1.2zM4.8 11.4l-1.3 2.4H2.4v2.6h1.3a1.4 1.4 0 0 0 2.6 0h11.4a1.4 1.4 0 0 0 2.6 0h1.3v-2.6h-1.1l-1.3-2.4H4.8zm-1.4 7.4V21h17.2v-2.2H3.4z"/>`,
        satellite: `<path fill="currentColor" d="M16.6 3.1a7.4 7.4 0 0 0-8.9 10.6l9.9-9.9c-.3-.3-.6-.5-1-.7zm2.2 2.1-9.9 9.9a7.4 7.4 0 0 0 9.9-9.9zM17.3 7.8l2.5-2.5 1.1 1.1-2.5 2.5-1.1-1.1zM10.5 16.7 7 21h2.4l2.2-2.7 2.2 2.7h2.4l-3.5-4.3h-2.2z"/>`,
        farm: `<path fill="currentColor" d="M12 3.4 3.5 8.5v7.2h5.2v-4.2h6.6v4.2h5.2V8.5L12 3.4zm-2 4.3h4v2h-4v-2zM2.5 17.4v1.4h19v-1.4h-19zm2 2.4v1.4h15v-1.4h-15z"/>`,
        diner: `<path fill="currentColor" d="M4 5.2h16v2.2H4V5.2zm-1.4 3.4h18.8l-.9 3.2c-.3 1-1.1 1.6-2.1 1.6-.9 0-1.6-.5-2-1.2-.4.7-1.1 1.2-2 1.2s-1.6-.5-2-1.2c-.4.7-1.1 1.2-2 1.2s-1.6-.5-2-1.2c-.4.7-1.1 1.2-2 1.2-1 0-1.8-.6-2.1-1.6l-.7-3.2zM4.6 14.6h14.8v4.6h1.4V21H3.2v-1.8h1.4v-4.6zm3.2 1.8v2.8h3.2v-2.8H7.8zm5.2 0v2.8h3.2v-2.8H13z"/>`,
        drive_in: `<path fill="currentColor" d="M3.2 3.6h17.6v7.6H3.2V3.6zm1.8 1.8v4h14v-4H5zM7 13.6l-1.6 2.6H3.8v3.2h1.6v1.2h2.2v-1.2h8.8v1.2h2.2v-1.2h1.6v-3.2h-1.6L17 13.6H7zm1 1.6h8l.9 1.4H7.1l.9-1.4z"/>`,
        factory: `<path fill="currentColor" d="M16.4 3h2.8v8.4h1.6V21H3.2v-9.6l4.6-3v3l4.6-3v3l4-2.6V3zM6.4 14.6v2.2h2.4v-2.2H6.4zm4.4 0v2.2h2.4v-2.2h-2.4zm4.4 0v2.2h2.4v-2.2h-2.4z"/>`,
        monument: `<path fill="currentColor" d="M12 2.2 9.4 6.1 8.3 18.2H6.4V21h11.2v-2.8h-1.9L14.6 6.1 12 2.2zm0 3.2 1 1.5h-2l1-1.5z"/>`,
        police: `<path fill="currentColor" d="M12 2.4 4.2 5.2v5.9c0 5 3.3 9.3 7.8 10.7 4.5-1.4 7.8-5.7 7.8-10.7V5.2L12 2.4zm0 4.3 1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4L12 6.7z"/>`,
        office: `<path fill="currentColor" d="M4.6 3h14.8v16.4H21V21H3v-1.6h1.6V3zm2.6 2.4v2.1h2.4V5.4H7.2zm3.6 0v2.1h2.4V5.4h-2.4zm3.6 0v2.1h2.4V5.4h-2.4zm-7.2 3.7v2.1h2.4V9.1H7.2zm3.6 0v2.1h2.4V9.1h-2.4zm3.6 0v2.1h2.4V9.1h-2.4zm-7.2 3.7v2.1h2.4v-2.1H7.2zm3.6 0v2.1h2.4v-2.1h-2.4zm3.6 0v2.1h2.4v-2.1h-2.4zm-4.2 3.7v2.9h3.6v-2.9h-3.6z"/>`,
        bridge: `<path fill="currentColor" d="M2.4 7.8h19.2v2.4H20v6.2h-2.4v-2.1c-.9-2.2-3.1-3.6-5.6-3.6s-4.7 1.4-5.6 3.6v2.1H4v-6.2H2.4V7.8zm3.2-2.4h2.2v2H5.6v-2zm10.6 0h2.2v2h-2.2v-2zM2.5 18.2c1.4 0 2.1.8 3.2.8s1.8-.8 3.2-.8 2.1.8 3.1.8 1.8-.8 3.1-.8 2.1.8 3.2.8 1.8-.8 3.2-.8V20c-1.4 0-2.1.8-3.2.8s-1.8-.8-3.2-.8-2.1.8-3.1.8-1.8-.8-3.1-.8-2.1.8-3.2.8-1.8-.8-3.2-.8v-1.8z"/>`,
        military: `<path fill="currentColor" fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6zm0 2.2a7.6 7.6 0 1 1 0 15.2 7.6 7.6 0 0 1 0-15.2zm0 1.4 1.6 3.7 4 .4-3 2.6.9 3.9L12 14.3l-3.5 2.1.9-3.9-3-2.6 4-.4L12 5.8z"/>`,
        bunker: `<path fill="currentColor" d="M12 5.2c-5.2 0-9.2 3.4-9.8 8.3V19H2v2h20v-2h-.2v-5.5C21.2 8.6 17.2 5.2 12 5.2zm-4.8 4.4h3v1.6h-3V9.6zm6.6 0h3v1.6h-3V9.6zM9.2 13.4h5.6V19H9.2v-5.6zm1.6 1.5v4.1h2.4v-4.1h-2.4z"/>`,
        quarry: `<path fill="currentColor" d="M3 10.2h4.2l1.8 2.8h6l1.8-2.8H21v2.2h-2.9l-2 3.2H7.9l-2-3.2H3v-2.2zm2.2 5.8h13.6v2.2H5.2V16zm2.6 3.2h8.4V21H7.8v-1.8zM11 3.4l5.8 5.2-1.5 1.5-2.3-2.1-3.2 3.2-1.4-1.4 3.2-3.2-2.1-1.9L11 3.4z"/>`,
        plane: `<path fill="currentColor" d="M21 15.8 13.8 11.4l.2-5.4c0-1-.8-1.8-1.8-1.8s-1.8.8-1.8 1.8l-.2 4.6-7.4 2.2.4 2 6.8-1.2-.2 4.1-2.2 1.4.2 1.7 3.8-.8 3.6 1.2.4-1.6-2-1.6.2-3.8 6.8 3.2.4-1.6z"/>`,
        airfield: `<path fill="currentColor" d="M20.8 15.2v-2l-7.2-4.4V4.2c0-.9-.7-1.7-1.6-1.7s-1.6.8-1.6 1.7v4.6l-7.2 4.4v2l7.2-2.2v4.6l-2 1.5v1.6l3.6-1 3.6 1v-1.6l-2-1.5V13l7.2 2.2z"/>`,
        church: `<path fill="currentColor" d="M11.1 2.2h1.8v2.2h2.1v1.7h-2.1v1.7l5.9 4.2V21H5.2v-9l5.9-4.2V6.1H9V4.4h2.1V2.2zm.9 7.8-4.5 3.2v5.8h2.9v-3.8c0-.9.7-1.6 1.6-1.6s1.6.7 1.6 1.6V19h2.9v-5.8L12 10z"/>`,
        alert: `<path fill="currentColor" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm0 1.8a7.7 7.7 0 1 1 0 15.4 7.7 7.7 0 0 1 0-15.4zm-3.2 2.1a6.4 6.4 0 0 0-3.2 5.5h3.7a2.7 2.7 0 0 1 1.4-2.3L8.8 6.4zm6.4 0-1.9 3.2a2.7 2.7 0 0 1 1.4 2.3h3.7a6.4 6.4 0 0 0-3.2-5.5zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-1.4 4-1.9 3.2a6.4 6.4 0 0 0 6.6 0l-1.9-3.2a2.7 2.7 0 0 1-2.8 0z"/>`,
    };

    function renderPipboyMapIcon(iconType, cls) {
        const key = String(iconType || "").toLowerCase();
        const body = PIPBOY_SVG_ICONS[key] || PIPBOY_SVG_ICONS.office;
        return `<svg class="${cls || "ln-pip-icon"}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
    }
    const FONT_KEY = "elmo_story_fontsize_v1";
    let lnSortMode = "asc"; // "asc" (Ch.0 -> Ch.4) | "desc" (Chương mới nhất lên đầu)
    try {
        const ls = localStorage.getItem(LN_SORT_KEY);
        if (ls === "desc" || ls === "asc") lnSortMode = ls;
    } catch (_) {}
    function syncLnSortBtn() {
        if (!lnSortChaptersBtn) return;
        lnSortChaptersBtn.classList.toggle("tgm-on", lnSortMode === "desc");
        lnSortChaptersBtn.textContent = lnSortMode === "desc" ? "↓ Chương mới nhất" : "↑ Ch.0 ➔ Ch.4";
        lnSortChaptersBtn.title = lnSortMode === "desc"
            ? "Đang đưa Chương mới nhất (Ch.4) lên đầu — bấm để quay lại thứ tự Ch.0 ➔ Ch.4"
            : "Đang xếp theo thứ tự Ch.0 ➔ Ch.4 — bấm để đưa Chương 4 mới nhất lên đầu!";
    }
    syncLnSortBtn();

    let lnIndexData = null;
    let defaultMapCoords = {};
    const lnChapterCache = {};
    const lnIndexResolvers = [];
    const lnChapterResolvers = {};
    let lnLoaded = false;
    let activeLnEp = null;
    let selectedMapNodeId = "vault111_hill";
    let mapVisualMode = "pipboy"; // "pipboy" | "original"
    let mapRegion = "commonwealth"; // "commonwealth" | "far_harbor" | "nuka_world"
    let mapChapFilter = "all"; // "all" | "0" | "1" | "2" | "2.5" | "3" | "4" | "EX-1" | "EX-2" | "EX-3"
    let mapZoom = 1.0;
    let mapCalibActive = false;
    let activeStatusCh = "0";
    let activeExBranch = "ex1"; // "ex1" | "ex2" | "ex3"
    let draggingPin = null;
    const expandedChapters = { ch0: true, ch1: false, ch2: false, ch25: false, ch3: false, ch4: false };

    let readSet = new Set();
    let lastEpId = "";
    let lnTgmUnlock = false;
    let sceneBgmEnabled = true;
    try {
        const rawRead = JSON.parse(localStorage.getItem(LN_READ_KEY) || "[]");
        if (Array.isArray(rawRead)) readSet = new Set(rawRead);
        lastEpId = localStorage.getItem(LN_LAST_KEY) || "";
        lnTgmUnlock = localStorage.getItem(LN_TGM_KEY) === "1";
        const sb = localStorage.getItem(LN_SCENE_BGM_KEY);
        if (sb !== null) sceneBgmEnabled = sb === "1";
        const mm = localStorage.getItem(LN_MAP_MODE_KEY);
        if (mm === "original" || mm === "pipboy") mapVisualMode = mm;
    } catch (_) {}

    function esc(str) {
        return String(str || "")
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function isLnSpoilerBypassOn() {
        return Boolean(lnTgmUnlock || (typeof window.__elmoIsGodMode === "function" && window.__elmoIsGodMode()));
    }
    function isEpisodeUnlocked(epId) {
        if (isLnSpoilerBypassOn()) return true;
        const meta = findEpSummary(epId);
        if (meta && meta.unlock_after) {
            return readSet.has(epId) || readSet.has(meta.unlock_after);
        }
        const order = (lnIndexData && Array.isArray(lnIndexData.episodes_order)) ? lnIndexData.episodes_order : [];
        if (!order.length) return epId === "ch0_01";
        const idx = order.indexOf(epId);
        if (idx <= 0) return true; // Hồi 0.1 luôn mở sẵn!
        return readSet.has(epId) || readSet.has(order[idx - 1]);
    }
    function getPrevEpisodeCode(epId) {
        const meta = findEpSummary(epId);
        if (meta && meta.unlock_after) {
            const req = findEpSummary(meta.unlock_after);
            return req ? req.code : meta.unlock_after;
        }
        const order = (lnIndexData && Array.isArray(lnIndexData.episodes_order)) ? lnIndexData.episodes_order : [];
        const idx = order.indexOf(epId);
        if (idx <= 0) return "Hồi 0.1";
        const prev = findEpSummary(order[idx - 1]);
        return prev ? prev.code : order[idx - 1];
    }
    function isChapterUnlocked(ch) {
        if (!ch) return false;
        if (isLnSpoilerBypassOn()) return true;
        const eps = ch.episodes || [];
        if (!eps.length) return true;
        return isEpisodeUnlocked(eps[0].id);
    }
    function isChapterNumUnlocked(chNumStr) {
        if (isLnSpoilerBypassOn()) return true;
        if (!lnIndexData || !Array.isArray(lnIndexData.chapters)) return String(chNumStr) === "0";
        const ch = lnIndexData.chapters.find((c) => String(c.num) === String(chNumStr));
        return ch ? isChapterUnlocked(ch) : String(chNumStr) === "0";
    }
    function isMapNodeUnlocked(node) {
        if (!node) return false;
        if (isLnSpoilerBypassOn() || node.id === "red_zone" || node.order === 0) return true;
        return (node.episodes || []).some((eid) => isEpisodeUnlocked(eid));
    }
    function syncLnTgmUi() {
        if (!lnTgmUnlockBtn) return;
        const on = isLnSpoilerBypassOn();
        const tEps = (lnIndexData && lnIndexData.total_episodes) ? lnIndexData.total_episodes : 96;
        const tNodes = (lnIndexData && Array.isArray(lnIndexData.map_nodes)) ? lnIndexData.map_nodes.length : 29;
        const tChaps = (lnIndexData && lnIndexData.total_chapters) ? lnIndexData.total_chapters : 6;
        lnTgmUnlockBtn.classList.toggle("tgm-on", on);
        lnTgmUnlockBtn.textContent = on ? "🔓 TGM: ĐÃ MỞ HẾT" : "🔓 Mở nhanh (TGM)";
        lnTgmUnlockBtn.title = on
            ? `Đang bật Mở khóa nhanh TGM (hiện toàn bộ ${tEps} Hồi, ${tNodes} địa danh & ${tChaps} Chặng). Bấm để khôi phục khóa chống Spoiler!`
            : "Công tắc Mở khóa nhanh (TGM / Đã đọc trước đó) — tạm gỡ khóa Spoiler Relic–Faraday";
    }
    syncLnTgmUi();

    function saveLnProgress() {
        try {
            localStorage.setItem(LN_READ_KEY, JSON.stringify(Array.from(readSet)));
            if (lastEpId) localStorage.setItem(LN_LAST_KEY, lastEpId);
            localStorage.setItem(LN_TGM_KEY, lnTgmUnlock ? "1" : "0");
        } catch (_) {}
    }

    // Bridge đồng bộ tiến độ đọc Chính Truyện & TGM vào Save Code ELMO1:...
    window.__elmoExportLnState = function () {
        return {
            read: Array.from(readSet),
            last: lastEpId || "",
            tgm: Boolean(lnTgmUnlock),
        };
    };
    window.__elmoImportLnState = function (obj) {
        if (!obj || typeof obj !== "object") return;
        if (Array.isArray(obj.read)) {
            readSet = new Set(obj.read.map(String).filter(Boolean));
        }
        if (typeof obj.last === "string") lastEpId = obj.last;
        if (typeof obj.tgm === "boolean") lnTgmUnlock = obj.tgm;
        saveLnProgress();
        syncLnTgmUi();
        if (lnIndexData) {
            renderLnLobby();
            if (activeLnEp) populateQuickJumpSelect(activeLnEp.id);
            if (lnMapModal && lnMapModal.classList.contains("open")) renderPipboyMap();
            if (lnStatusModal && lnStatusModal.classList.contains("open")) renderElmoStatusModal(activeStatusCh);
        }
    };

    function saveCustomMapCoords() {
        if (!lnIndexData || !Array.isArray(lnIndexData.map_nodes)) return;
        const out = {};
        lnIndexData.map_nodes.forEach((n) => { out[n.id] = { xp: n.xp, yp: n.yp }; });
        try { localStorage.setItem(LN_MAP_COORDS_KEY, JSON.stringify(out)); } catch (_) {}
    }

    function applySavedMapCoords(idx) {
        if (!idx || !Array.isArray(idx.map_nodes)) return;
        // 1. Nạp chuẩn hóa 29 địa danh từ manifest V3.7a + V3.7b (tên, tọa độ, icon_type, thumb, labelPos)
        idx.map_nodes.forEach((n) => {
            const m = V37A_MAP_MANIFEST && V37A_MAP_MANIFEST[n.id];
            if (m) {
                if (m.name) n.name = m.name;
                if (typeof m.x === "number") n.xp = m.x;
                if (typeof m.y === "number") n.yp = m.y;
                if (m.icon_type) {
                    n.icon_type = m.icon_type;
                    n.icon_exists = true;
                }
                if (m.thumb) {
                    n.thumb = m.thumb;
                    n.image = m.thumb;
                    n.image_exists = true;
                }
                if (m.labelPos) {
                    n.labelPos = m.labelPos;
                    n.label_pos = m.labelPos;
                }
                if (m.is_ex_node) {
                    n.is_ex_node = true;
                    if (m.branch) n.branch = m.branch;
                }
            }
        });
        defaultMapCoords = {};
        idx.map_nodes.forEach((n) => { defaultMapCoords[n.id] = { xp: n.xp, yp: n.yp }; });
        // 2. Chỉ áp dụng tọa độ kéo-thả thủ công từ phiên bản v3.7 trở đi (bỏ qua key v1 cũ bị lệch)
        try {
            const saved = JSON.parse(localStorage.getItem(LN_MAP_COORDS_KEY) || "null");
            if (saved && typeof saved === "object") {
                idx.map_nodes.forEach((n) => {
                    if (saved[n.id] && typeof saved[n.id].xp === "number" && typeof saved[n.id].yp === "number") {
                        n.xp = Math.max(2, Math.min(98, saved[n.id].xp));
                        n.yp = Math.max(2, Math.min(98, saved[n.id].yp));
                    }
                });
            }
        } catch (_) {}
    }

    function syncLnFontLabel() {
        let fs = 16;
        try {
            const sv = parseInt(localStorage.getItem(FONT_KEY) || "16", 10);
            if (!Number.isNaN(sv) && sv >= 13 && sv <= 21) fs = sv;
        } catch (_) {}
        if (storyShell) storyShell.style.setProperty("--story-font-size", `${fs}px`);
        if (lnFontVal) lnFontVal.textContent = `${fs}px`;
        const sVal = document.getElementById("storyFontVal");
        if (sVal) sVal.textContent = `${fs}px`;
        return fs;
    }

    function syncSceneBgmToggleUi() {
        if (!lnSceneBgmToggleBtn) return;
        lnSceneBgmToggleBtn.textContent = sceneBgmEnabled ? "🎵 Cảnh: BẬT" : "🔇 Cảnh: TẮT";
        lnSceneBgmToggleBtn.classList.toggle("off", !sceneBgmEnabled);
        lnSceneBgmToggleBtn.title = sceneBgmEnabled
            ? "Đang bật Nhạc theo cảnh (ghi đè Pip-Radio/BGM chung khi đổi Hồi) — bấm để nhả về Pip-Radio xuyên suốt"
            : "Đang tắt Nhạc theo cảnh (giữ nguyên nhạc Pip-Radio/BGM chung xuyên suốt mọi Hồi) — bấm để bật lại nhạc cảnh";
    }
    syncSceneBgmToggleUi();

    window.__elmoGetLnSceneBgmEnabled = function () {
        return Boolean(sceneBgmEnabled);
    };
    window.__elmoSetLnSceneBgmEnabled = function (enabled, opts = {}) {
        const o = (opts && typeof opts === "object") ? opts : {};
        const next = Boolean(enabled);
        const changed = sceneBgmEnabled !== next;
        sceneBgmEnabled = next;
        try { localStorage.setItem(LN_SCENE_BGM_KEY, sceneBgmEnabled ? "1" : "0"); } catch (_) {}
        syncSceneBgmToggleUi();
        if (!o.skipApply) {
            applyEpisodeSceneBgm(activeLnEp, o);
        }
        return changed;
    };

    // Thanh tiến độ đọc dùng chung qua window.__elmoReaderCore
    function updateScrollProgress() {
        if (window.__elmoReaderCore && typeof window.__elmoReaderCore.updateProgressBarNow === "function") {
            window.__elmoReaderCore.updateProgressBarNow();
        }
    }

    function detectLnProgressTheme(ep) {
        if (!ep) return "elmo";
        const locTxt = `${ep.location || ""} ${ep.title || ""} ${ep.map_node || ""}`.toLowerCase();
        // Cảnh trên tàu MBV Elmo -> vàng hổ phách; cảnh ngoài thực địa Commonwealth -> xanh Pip-Boy
        if (/\b(elmo|boong|khoang|đài chỉ huy|hangar|café|cafe|xưởng|phòng chỉ huy|red zone|vùng đỏ)\b/i.test(locTxt)) {
            return "elmo";
        }
        return "pipboy";
    }

    function isLnSideOrPovEpisode(ep) {
        if (!ep) return false;
        if (ep.is_side_ops) return true;
        if (String(ep.chapter_num) === "2.5") return true;
        if (/[bB]$/.test(String(ep.id || ""))) return true;
        return /(pov|ngoại|side\s*log|side-ops)/i.test(`${ep.chapter_code || ""} ${ep.code || ""} ${ep.title || ""}`);
    }

    function isLnRadioLine(b) {
        if (!b || (b.type !== "dialogue_p" && b.type !== "prose")) return false;
        const raw = String(b.html || "").replace(/<[^>]+>/g, " ");
        return /(—\s*rẹt|rẹt!|bộ đàm|kênh liên lạc|kênh nội bộ|tín hiệu radio|tĩnh điện|loa ngoài|\[kênh|\[radio)/i.test(raw);
    }

    // Hook nhận dữ liệu từ script động (chạy mượt cả offline file:// lẫn online GitHub Pages!)
    window.__elmoRegisterLnIndex = function (data) {
        if (!data) return;
        applySavedMapCoords(data);
        lnIndexData = data;
        if (window.__elmoReaderCore && data.npc_profiles) {
            window.__elmoReaderCore.setNpcProfiles(data.npc_profiles);
        }
        while (lnIndexResolvers.length) {
            const fn = lnIndexResolvers.shift();
            try { fn(data); } catch (_) {}
        }
    };
    window.__elmoRegisterLnChapter = function (epId, data) {
        if (!epId || !data) return;
        lnChapterCache[epId] = data;
        const list = lnChapterResolvers[epId];
        if (Array.isArray(list) && list.length) {
            delete lnChapterResolvers[epId];
            list.forEach((fn) => { try { fn(data); } catch (_) {} });
        }
    };

    function loadScriptDynamic(url, attrName, attrVal, registerWaiter) {
        return new Promise((resolve) => {
            let settled = false;
            const done = (val) => {
                if (settled) return;
                settled = true;
                resolve(val || null);
            };
            registerWaiter(done);
            if (document.querySelector(`script[${attrName}="${attrVal}"]`)) {
                setTimeout(() => done(null), 3500);
                return;
            }
            const sc = document.createElement("script");
            sc.src = url;
            sc.async = true;
            sc.setAttribute(attrName, attrVal);
            sc.onerror = () => done(null);
            document.head.appendChild(sc);
            setTimeout(() => done(null), 6000);
        });
    }

    async function loadLnIndex() {
        if (lnIndexData) return lnIndexData;
        const isHttp = window.location && (window.location.protocol === "http:" || window.location.protocol === "https:");
        if (isHttp) {
            try {
                const resp = await fetch("assets/ln/ln_index.json", { cache: "no-cache" });
                if (resp.ok) {
                    const parsed = await resp.json();
                    applySavedMapCoords(parsed);
                    lnIndexData = parsed;
                    if (window.__elmoReaderCore && parsed.npc_profiles) {
                        window.__elmoReaderCore.setNpcProfiles(parsed.npc_profiles);
                    }
                    return lnIndexData;
                }
            } catch (_) {}
        }
        const dyn = await loadScriptDynamic("assets/ln/ln_index.js", "data-elmo-ln-idx", "1", (cb) => lnIndexResolvers.push(cb));
        return dyn || lnIndexData || null;
    }

    async function loadLnChapter(epId) {
        if (lnChapterCache[epId]) return lnChapterCache[epId];
        const isHttp = window.location && (window.location.protocol === "http:" || window.location.protocol === "https:");
        if (isHttp) {
            try {
                const resp = await fetch(`assets/ln/${epId}.json`, { cache: "no-cache" });
                if (resp.ok) {
                    const data = await resp.json();
                    lnChapterCache[epId] = data;
                    return data;
                }
            } catch (_) {}
        }
        const dyn = await loadScriptDynamic(
            `assets/ln/${epId}.js`,
            "data-elmo-ln-ep",
            epId,
            (cb) => {
                if (!lnChapterResolvers[epId]) lnChapterResolvers[epId] = [];
                lnChapterResolvers[epId].push(cb);
            }
        );
        return dyn || lnChapterCache[epId] || null;
    }

    function findEpSummary(epId) {
        if (!lnIndexData) return null;
        for (const ch of (lnIndexData.chapters || [])) {
            const hit = (ch.episodes || []).find((e) => e.id === epId);
            if (hit) return hit;
        }
        return null;
    }

    function populateQuickJumpSelect(selectedId) {
        if (!lnQuickJumpSelect || !lnIndexData) return;
        const optHtml = (ep) => {
            const unl = isEpisodeUnlocked(ep.id);
            const mark = !unl ? "🔒 " : (readSet.has(ep.id) ? "✓ " : "");
            const sel = ep.id === selectedId ? "selected" : "";
            const labelTxt = unl ? `${mark}${ep.code} — ${ep.title}` : `🔒 ${ep.code} — [Nhiễu sóng Relic–Faraday]`;
            return `<option value="${esc(ep.id)}" ${sel} ${unl ? "" : "disabled"}>${esc(labelTxt)}</option>`;
        };
        const groups = [];
        (lnIndexData.chapters || []).forEach((ch) => {
            const chUnl = isChapterUnlocked(ch);
            const exBranches = Array.isArray(ch.ex_branches) ? ch.ex_branches : [];
            if (!exBranches.length) {
                const grpLabel = chUnl ? `${ch.code}: ${ch.title}` : `🔒 ${ch.code}: [Tín hiệu mã hóa Relic–Faraday]`;
                groups.push(`<optgroup label="${esc(grpLabel)}">${(ch.episodes || []).map(optHtml).join("")}</optgroup>`);
                return;
            }
            const mainEps = (ch.episodes || []).filter((e) => !e.is_ex_branch);
            const grpLabel = chUnl ? `${ch.code}: ${ch.title}` : `🔒 ${ch.code}: [Tín hiệu mã hóa Relic–Faraday]`;
            groups.push(`<optgroup label="${esc(grpLabel)}">${mainEps.map(optHtml).join("")}</optgroup>`);
            exBranches.forEach((br) => {
                const brEps = (ch.episodes || []).filter((e) => e.ex_branch === br.id);
                if (!brEps.length) return;
                const brLbl = `${ch.code} · ${br.icon} ${br.label} (${br.squad_tag})`;
                groups.push(`<optgroup label="${esc(brLbl)}">${brEps.map(optHtml).join("")}</optgroup>`);
            });
        });
        lnQuickJumpSelect.innerHTML = groups.join("");
    }

    function getClaimedChaptersMap() {
        if (typeof window.__elmoGetClaimedChapters === "function") {
            return window.__elmoGetClaimedChapters() || {};
        }
        return {};
    }

    function renderLnLobby() {
        if (!lnIndexData || !lnChaptersList) return;
        syncLnTgmUi();
        const totalEps = lnIndexData.total_episodes || 96;
        const totalWords = lnIndexData.total_words || 0;
        const order = lnIndexData.episodes_order || [];
        const readCnt = order.filter((id) => readSet.has(id)).length;
        const unlockedCnt = order.filter((id) => isEpisodeUnlocked(id)).length;
        const claimedMap = getClaimedChaptersMap();
        const lockNote = isLnSpoilerBypassOn()
            ? " · 🔓 TGM đang bật"
            : ` · Đã giải mã ${unlockedCnt}/${totalEps} Hồi`;
        if (lnProgressSummary) {
            lnProgressSummary.textContent = `${lnIndexData.total_chapters} Chặng · ${totalEps} Hồi · ~${Math.round(totalWords / 1000)}k từ · Đã đọc ${readCnt}/${totalEps} Hồi${lockNote}`;
        }
        const contCand = (lastEpId && isEpisodeUnlocked(lastEpId)) ? findEpSummary(lastEpId) : null;
        const contEp = contCand || findEpSummary("ch0_01");
        if (lnContinueBtn && contEp) {
            lnContinueBtn.dataset.lnReadEp = contEp.id;
            lnContinueBtn.textContent = (lastEpId && contCand)
                ? `▶ ĐỌC TIẾP: ${contEp.code}`
                : `▶ BẮT ĐẦU: ${contEp.code}`;
            lnContinueBtn.title = `${contEp.code}: ${contEp.title}`;
        }

        const chaptersOrdered = lnSortMode === "desc"
            ? (lnIndexData.chapters || []).slice().reverse()
            : (lnIndexData.chapters || []);
        lnChaptersList.innerHTML = chaptersOrdered.map((ch) => {
            const eps = ch.episodes || [];
            const chUnl = isChapterUnlocked(ch);
            const chRead = eps.filter((e) => readSet.has(e.id)).length;
            const pct = eps.length ? Math.round((chRead / eps.length) * 100) : 0;
            const isOpen = chUnl && Boolean(expandedChapters[ch.id]);
            const endEpId = ch.end_episode || (eps.length ? eps[eps.length - 1].id : "");
            const isChCompleted = Boolean(claimedMap[String(ch.num)] || (endEpId && readSet.has(endEpId)));
            const ps = ch.poster_scene || {};
            const posterBgHtml = (ps.exists && ps.file)
                ? `<div class="ln-poster-bg-img" style="background-image:url('${esc(ps.file)}')"></div>`
                : "";
            const medalHtml = !chUnl
                ? `<span class="ln-faraday-tag" title="Hoàn thành Hồi kết của chặng trước để giải mã chặng này">📡 NHIỄU SÓNG RELIC–FARADAY · KHÓA SPOILER</span>`
                : (isChCompleted
                    ? `<span class="ln-ch-complete-medal" title="Đã hoàn thành ${esc(ch.code)} và nhận thưởng Gacha!">🏆 HOÀN THÀNH · +10 VÉ &amp; +1 LUNCHBOX</span>`
                    : `<span class="ln-ch-reward-hint" title="Đọc tới Hồi kết (${esc(endEpId)}) để nhận thưởng Gacha!">🎁 Thưởng kết Chương: +10 Vé · +1 Lunchbox</span>`);
            const chTitleText = chUnl ? ch.title : `[DỮ LIỆU MÃ HÓA // ${ch.code} · CHƯA GIẢI MÃ]`;
            const chRouteText = chUnl ? ch.subtitle : "TỌA ĐỘ BỊ NHIỄU SÓNG FARADAY // HOÀN THÀNH CHẶNG TRƯỚC ĐỂ MỞ KHÓA";
            const chSummaryText = chUnl
                ? ch.summary
                : `Tín hiệu biên niên sử ${ch.code} đang bị khóa tuần tự chống Spoiler (nhiễu sóng Relic–Faraday). Hãy đọc hoàn thành ${getPrevEpisodeCode(eps[0] ? eps[0].id : "")} để giải mã — hoặc bật công tắc 🔓 Mở nhanh (TGM) ở góc trên.`;

            const renderEpRow = (ep, exAccent) => {
                const unl = isEpisodeUnlocked(ep.id);
                const isR = readSet.has(ep.id);
                const isCur = lastEpId === ep.id;
                const isFin = ep.id === endEpId;
                const styleAttr = exAccent ? ` style="--ex-accent:${esc(exAccent)}"` : "";
                if (!unl) {
                    const prevCode = getPrevEpisodeCode(ep.id);
                    return `
                        <button type="button" class="ln-ep-row is-locked ${ep.is_ex_branch ? "is-ex-ep" : ""}"${styleAttr} data-ln-locked-ep="${esc(ep.id)}" data-ln-prev-code="${esc(prevCode)}" title="Hoàn thành ${esc(prevCode)} để giải mã ${esc(ep.code)}">
                            <div class="ln-ep-row-left">
                                <span class="ln-ep-status-dot">🔒</span>
                                <span class="ln-ep-code">${esc(ep.code)}</span>
                                <span class="ln-ep-cipher">[TÍN HIỆU MÃ HÓA · NHIỄU SÓNG RELIC–FARADAY]</span>
                            </div>
                            <div class="ln-ep-row-right">
                                <span class="ln-loc-chip" style="opacity:0.55;">📍 [Tọa độ ẩn]</span>
                                <span class="ln-lock-pill">🔒 Đọc ${esc(prevCode)}</span>
                            </div>
                        </button>
                    `;
                }
                const badges = [
                    ep.is_side_ops ? `<span class="ln-media-badge sideops" title="Side-Ops độc lập cùng mạch Chương 4">📂 Side-Ops</span>` : "",
                    ep.has_dossier ? `<span class="ln-media-badge holo" title="Kèm Hồ sơ 10 ảnh thực địa (thu gọn ẩn ở cuối bài)">📷 10 ảnh</span>` : "",
                    isFin ? `<span class="ln-media-badge finale" title="Hồi kết Chương — nhận thưởng Gacha!">🏆 Kết Chương</span>` : "",
                    ep.has_video ? `<span class="ln-media-badge vid" title="Có Video Cutscene">🎬 Video</span>` : "",
                    ep.has_holotape ? `<span class="ln-media-badge holo" title="Có Pip-Boy Terminal / Holotape">📼 Holotape</span>` : "",
                    ep.has_voice ? `<span class="ln-media-badge voice" title="Có Voice Chip / SFX">🔊 Voice</span>` : "",
                ].join("");
                const sideHintRow = (ep.is_side_ops && ep.side_ops_hint)
                    ? `<div class="ln-sideops-row-hint">💡 ${esc(ep.side_ops_hint)}</div>`
                    : "";
                return `
                    <button type="button" class="ln-ep-row ${isR ? "is-read" : ""} ${isCur ? "is-current" : ""} ${ep.is_side_ops ? "is-side-ops" : ""} ${ep.is_ex_branch ? "is-ex-ep" : ""}"${styleAttr} data-ln-read-ep="${esc(ep.id)}">
                        <div class="ln-ep-row-left">
                            <span class="ln-ep-status-dot">${isR ? "✓" : "•"}</span>
                            <span class="ln-ep-code">${esc(ep.code)}</span>
                            <span class="ln-ep-name">${esc(ep.title)}</span>
                        </div>
                        <div class="ln-ep-row-right">
                            <span class="ln-loc-chip">📍 ${esc(ep.location)}</span>
                            ${badges}
                        </div>
                        ${sideHintRow}
                    </button>
                `;
            };

            const exBranches = Array.isArray(ch.ex_branches) ? ch.ex_branches : [];
            const mainEps = exBranches.length ? eps.filter((e) => !e.is_ex_branch) : eps;
            let rowsHtml = mainEps.map((ep) => renderEpRow(ep, "")).join("");

            if (exBranches.length) {
                const allExEps = eps.filter((e) => e.is_ex_branch);
                const exReadTotal = allExEps.filter((e) => readSet.has(e.id)).length;
                const activeBr = exBranches.find((b) => b.id === activeExBranch) || exBranches[0];
                const tabsHtml = exBranches.map((br) => {
                    const brEps = allExEps.filter((e) => e.ex_branch === br.id);
                    const brRead = brEps.filter((e) => readSet.has(e.id)).length;
                    const isAct = br.id === activeBr.id;
                    return `
                        <button type="button" class="ln-ex-tab ${isAct ? "active" : ""}" data-ln-ex-branch="${esc(br.id)}" style="--ex-accent:${esc(br.accent || "#38bdf8")}" role="tab" aria-selected="${isAct ? "true" : "false"}">
                            <div class="ln-ex-tab-top">
                                <span class="ln-ex-tab-name">${esc(br.icon)} ${esc(br.label)}</span>
                                <span class="ln-ex-tab-cnt">${brRead}/${brEps.length} Hồi</span>
                            </div>
                            <span class="ln-ex-tab-squad">${esc(br.squad_tag)}</span>
                            <span class="ln-ex-tab-route">${esc(br.route)}</span>
                        </button>
                    `;
                }).join("");
                const activeBrEps = allExEps.filter((e) => e.ex_branch === activeBr.id);
                const activeBrRowsHtml = activeBrEps.map((ep) => renderEpRow(ep, activeBr.accent || "#38bdf8")).join("");
                rowsHtml += `
                    <div class="ln-ex-hub" style="--ex-accent:${esc(activeBr.accent || "#38bdf8")}">
                        <div class="ln-ex-hub-head">
                            <div>
                                <div class="ln-ex-hub-kicker">PARALLEL CAMPAIGN // SAU HỒI 4.4D · ĐỘC LẬP 3 CÁNH QUÂN</div>
                                <h4 class="ln-ex-hub-title">⚔️ Chiến Dịch Phân Nhánh — 3 Mũi Viễn Chinh</h4>
                            </div>
                            <span class="ln-ex-hub-pill">Đã đọc ${exReadTotal}/${allExEps.length} Hồi EX</span>
                        </div>
                        <div class="ln-ex-tabs" role="tablist" aria-label="Chọn mũi viễn chinh Chương 4">
                            ${tabsHtml}
                        </div>
                        <div class="ln-ex-active-bar" style="--ex-accent:${esc(activeBr.accent || "#38bdf8")}">
                            <span class="ln-ex-active-title">${esc(activeBr.icon)} ${esc(activeBr.label)} (${esc(activeBr.squad_tag)})</span>
                            <span class="ln-ex-active-route">🗺️ ${esc(activeBr.route)}</span>
                        </div>
                        <div class="ln-ex-ep-list">
                            ${activeBrRowsHtml}
                        </div>
                    </div>
                `;
            }

            const toggleBtnHtml = chUnl
                ? `<button type="button" class="ln-ch-toggle-btn" data-ln-toggle-ch="${esc(ch.id)}">${isOpen ? `▴ Thu gọn ${eps.length} Hồi` : `▾ Mở danh sách ${eps.length} Hồi`}</button>`
                : `<button type="button" class="ln-ch-toggle-btn" data-ln-locked-ch="${esc(ch.code)}" data-ln-prev-code="${esc(getPrevEpisodeCode(eps[0] ? eps[0].id : ""))}" style="opacity:0.75; border-style:dashed;">🔒 Đọc ${esc(getPrevEpisodeCode(eps[0] ? eps[0].id : ""))} để giải mã</button>`;

            return `
                <section class="ln-chapter-card ${isChCompleted ? "ch-completed" : ""} ${chUnl ? "" : "is-locked"}" style="--ln-accent:${esc(ch.accent || "#ff6b2b")}">
                    <div class="ln-poster-banner" style="background:${esc(ps.gradient || "linear-gradient(135deg,#0f172a,#1e293b)")}">
                        ${posterBgHtml}
                        <div class="ln-poster-scrim"></div>
                        <div class="ln-poster-inner">
                            <div class="ln-poster-head">
                                <div class="ln-poster-badges">
                                    <span class="ln-ch-badge">${chUnl ? "" : "🔒 "}${esc(ch.code)} // ${eps.length} HỒI</span>
                                    ${medalHtml}
                                </div>
                                <span class="ln-ch-route">${esc(chRouteText)}</span>
                            </div>
                            <h3 class="ln-ch-title">${esc(chTitleText)}</h3>
                            <p class="ln-ch-summary">${esc(chSummaryText)}</p>
                            <div class="ln-ch-progress-row">
                                <div class="ln-progress-wrap">
                                    <div class="ln-progress-bar"><div class="ln-progress-fill" style="width:${pct}%"></div></div>
                                    <span class="ln-progress-txt">${chRead}/${eps.length} Hồi (${pct}%)</span>
                                </div>
                                ${toggleBtnHtml}
                            </div>
                        </div>
                    </div>
                    <div class="ln-ep-rows ${isOpen ? "open" : ""}" id="lnChRows_${esc(ch.id)}">
                        ${rowsHtml}
                    </div>
                </section>
            `;
        }).join("");
    }
    window.__elmoRefreshLnLobby = function () {
        syncLnTgmUi();
        renderLnLobby();
        if (activeLnEp) populateQuickJumpSelect(activeLnEp.id);
        if (lnMapModal && lnMapModal.classList.contains("open")) renderPipboyMap();
        if (lnStatusModal && lnStatusModal.classList.contains("open")) renderElmoStatusModal(activeStatusCh);
    };

    function applyEpisodeSceneBgm(ep, opts = {}) {
        if (typeof window.__elmoSetSceneBgm !== "function") return;
        const o = (opts && typeof opts === "object") ? opts : {};
        if (sceneBgmEnabled && ep && ep.bgm && ep.bgm.exists && ep.bgm.file) {
            window.__elmoSetSceneBgm(ep.bgm.file, ep.bgm.label, o);
        } else {
            window.__elmoSetSceneBgm(null, "", o);
        }
    }

    function releaseLnVideos() {
        if (!lnReaderBody) return;
        lnReaderBody.querySelectorAll("video").forEach((v) => {
            try {
                v.pause();
                v.removeAttribute("src");
                v.load();
            } catch (_) {}
        });
    }

    async function openLnEpisode(epId) {
        if (lnIndexData && !isEpisodeUnlocked(epId)) {
            const prevCode = getPrevEpisodeCode(epId);
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
            if (typeof window.__elmoShowToast === "function") {
                window.__elmoShowToast(`🔒 Hồi này đang bị nhiễu sóng Relic–Faraday chống Spoiler! Hãy đọc xong ${prevCode} để giải mã (hoặc bấm 🔓 Mở nhanh TGM).`);
            }
            return;
        }
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio(true);
        if (typeof window.__elmoStopCueAudio === "function") window.__elmoStopCueAudio(true);
        releaseLnVideos();
        const ep = await loadLnChapter(epId);
        if (!ep) {
            if (typeof window.__elmoShowToast === "function") {
                window.__elmoShowToast(`⚠️ Không tải được dữ liệu ${epId} — hãy kiểm tra thư mục dữ liệu Chính Truyện.`);
            }
            return;
        }
        activeLnEp = ep;
        lastEpId = ep.id;
        if (ep.ex_branch) {
            activeExBranch = ep.ex_branch;
            expandedChapters.ch4 = true;
        }
        readSet.add(ep.id);
        saveLnProgress();
        syncLnFontLabel();
        if (window.__elmoAch) window.__elmoAch.record("ln_ep_read", ep.id);
        if (window.__elmoCutscenes && typeof window.__elmoCutscenes.trigger === "function") {
            if (ep.id === "ch4_04c") {
                setTimeout(() => { window.__elmoCutscenes.trigger("cs_ch4_ursula_parade", false); }, 700);
            } else if (ep.id === "ch4_03b" || ep.id === "ch4_04d") {
                setTimeout(() => { window.__elmoCutscenes.trigger("cs_ch4_pol03_minutemen", false); }, 700);
            }
        }

        // Kiểm tra Hồi kết Chương để tự động trao Huy hiệu + Thưởng Gacha (+10 Vé Giới Hạn & +1 Lunchbox, 1 lần/Chương)!
        const endMap = (lnIndexData && lnIndexData.chapter_end_episodes) ? lnIndexData.chapter_end_episodes : { "0": "ch0_08", "1": "ch1_12", "2": "ch2_19", "2.5": "ch25_07", "3": "ch3_20", "4": "ch4_04d" };
        const isChapterEnd = endMap[String(ep.chapter_num)] === ep.id;
        if (isChapterEnd) {
            if (typeof window.__elmoGrantChapterReward === "function") {
                window.__elmoGrantChapterReward(ep.chapter_num, ep.chapter_title);
            }
            if (window.__elmoAch) window.__elmoAch.record("ln_chapter_done", String(ep.chapter_num));
        }

        const order = (lnIndexData && lnIndexData.episodes_order) ? lnIndexData.episodes_order : [];
        let navOrder = order;
        if (ep.ex_branch) {
            // Điều hướng Trước / Sau đi trọn trong đúng mũi viễn chinh (EX-1 / EX-2 / EX-3), không nhảy loạn sang nhánh khác!
            navOrder = order.filter((eid) => {
                const m = findEpSummary(eid);
                return m && m.ex_branch === ep.ex_branch;
            });
        } else if (ep.is_side_ops) {
            navOrder = [ep.id];
        } else {
            navOrder = order.filter((eid) => {
                const m = findEpSummary(eid);
                return m && !m.is_ex_branch && !m.is_side_ops;
            });
        }
        const curIdx = navOrder.indexOf(ep.id);
        const prevId = curIdx > 0 ? navOrder[curIdx - 1] : "";
        const nextId = curIdx >= 0 && curIdx < navOrder.length - 1 ? navOrder[curIdx + 1] : "";

        if (lnReaderTopBar) lnReaderTopBar.style.setProperty("--ep-accent", ep.accent || "#ff6b2b");
        if (lnReaderBody) lnReaderBody.style.setProperty("--ep-accent", ep.accent || "#ff6b2b");
        if (lnReaderLabel) lnReaderLabel.textContent = `📍 ${ep.location}`;
        populateQuickJumpSelect(ep.id);

        [lnPrevEpBtn, lnPrevEpBtnFoot].forEach((b) => {
            if (!b) return;
            b.disabled = !prevId;
            b.dataset.lnTargetEp = prevId;
        });
        [lnNextEpBtn, lnNextEpBtnFoot].forEach((b) => {
            if (!b) return;
            b.disabled = !nextId;
            b.dataset.lnTargetEp = nextId;
        });

        const sc = ep.scene || {};
        const bgm = ep.bgm || {};
        const sceneImgHtml = (sc.exists && sc.file)
            ? `<div class="ln-scene-hero-img" style="background-image:url('${esc(sc.file)}')"></div>`
            : "";
        const bgmNote = bgm.exists ? `🎵 Ambient: ${esc(bgm.label)}` : "";
        const isSidePov = isLnSideOrPovEpisode(ep);
        const heroVariantCls = isSidePov ? "ln-hero-side" : "ln-hero-main";
        const logBadgeHtml = ep.is_side_ops
            ? `<span class="ln-log-badge side">SIDE-OPS // POL-03</span>`
            : (ep.is_ex_branch
                ? `<span class="ln-log-badge ex">EXPEDITION // ${esc(ep.ex_branch_code || "EX")}</span>`
                : (isSidePov
                    ? `<span class="ln-log-badge side">SIDE LOG // POV</span>`
                    : `<span class="ln-log-badge main">MAIN LOG // MBV ELMO</span>`));
        const sideOpsHeroHintHtml = (ep.is_side_ops && ep.side_ops_hint)
            ? `<div class="ln-sideops-hero-hint">💡 ${esc(ep.side_ops_hint)}</div>`
            : "";

        const injectLore = (htmlStr) => (
            window.__elmoReaderCore && typeof window.__elmoReaderCore.injectLoreLinks === "function"
                ? window.__elmoReaderCore.injectLoreLinks(htmlStr)
                : (htmlStr || "")
        );

        const renderedParts = [];
        let proseChunkBuf = [];
        const flushProseChunk = () => {
            if (!proseChunkBuf.length) return;
            renderedParts.push(`<div class="ln-prose-chunk">${proseChunkBuf.join("")}</div>`);
            proseChunkBuf = [];
        };

        (ep.blocks || []).forEach((b) => {
            if (b.type === "video") {
                flushProseChunk();
                if (!b.exists || !b.file) return;
                renderedParts.push(`
                    <div class="ln-video-box">
                        <video class="ln-cutscene-video" controls playsinline preload="metadata" src="${esc(b.file)}"></video>
                        <div class="ln-video-cap">🎬 ${esc(b.label)}</div>
                    </div>
                `);
                return;
            }
            if (b.type === "subscene") {
                flushProseChunk();
                renderedParts.push(`<h3 class="ln-subscene">${esc(b.title)}</h3>`);
                return;
            }
            if (b.type === "divider") {
                flushProseChunk();
                renderedParts.push(`<hr class="ln-divider">`);
                return;
            }
            if (b.type === "terminal") {
                flushProseChunk();
                const cls = b.variant === "alert" ? "ln-terminal alert" : "ln-terminal is-holotape";
                const lines = (b.lines_html || []).map((ln) => `<p>${ln}</p>`).join("");
                renderedParts.push(`
                    <div class="${cls}">
                        <div class="ln-terminal-hdr"><span>▸ ${esc(b.header || "PIP-BOY TERMINAL")}</span><span>[2287]</span></div>
                        ${lines}
                    </div>
                `);
                return;
            }
            if (b.type === "holotape") {
                flushProseChunk();
                const c = b.cue || {};
                const btnHtml = (c.exists && c.file)
                    ? `<button type="button" class="ln-cue-btn" data-ln-play-cue="${esc(c.file)}">${esc(c.label || "▶ Phát Holotape")}</button>`
                    : "";
                const lines = (b.lines_html || []).map((ln) => `<p>${ln}</p>`).join("");
                renderedParts.push(`
                    <div class="ln-terminal is-holotape">
                        <div class="ln-terminal-hdr">
                            <span>📼 ${esc(b.header || "ROBCO HOLOTAPE")}</span>
                            ${btnHtml}
                        </div>
                        ${lines}
                    </div>
                `);
                return;
            }
            if (b.type === "cue") {
                flushProseChunk();
                if (!b.exists || !b.file) return;
                renderedParts.push(`
                    <div class="ln-cue-card">
                        <div class="ln-cue-info">
                            <span class="ln-cue-spk">🎙️ ${esc(b.speaker || "Voice Chip")}</span>
                            <span class="ln-cue-quote">${esc(b.quote || "")}</span>
                        </div>
                        <button type="button" class="ln-cue-btn" data-ln-play-cue="${esc(b.file)}">${esc(b.label || "🔊 Phát giọng")}</button>
                    </div>
                `);
                return;
            }
            if (b.type === "sfx") {
                proseChunkBuf.push(`<div class="ln-sfx">${b.html}</div>`);
            } else if (b.type === "thought") {
                proseChunkBuf.push(`<p class="ln-thought">${injectLore(b.html || "")}</p>`);
            } else {
                const isRadio = isLnRadioLine(b);
                const cls = `${b.type === "dialogue_p" ? "ln-prose dialogue-p" : "ln-prose"}${isRadio ? " ln-radio-line" : ""}`;
                proseChunkBuf.push(`<p class="${cls}">${injectLore(b.html || "")}</p>`);
            }
            if (proseChunkBuf.length >= 6) flushProseChunk();
        });
        flushProseChunk();
        const blocksHtml = renderedParts.join("");

        const clearBannerHtml = isChapterEnd ? `
            <div class="ln-chapter-clear-banner">
                <div>
                    <div class="ln-clear-title">🏆 HOÀN THÀNH ${esc(ep.chapter_code)} — ${esc(ep.chapter_title)}</div>
                    <div class="ln-clear-sub">Huy hiệu Chương đã sáng trên Sảnh · Đã cộng thưởng +10 Vé Giới Hạn &amp; +1 Vault-Tec Lunchbox vào Kho Gacha!</div>
                </div>
                <button type="button" class="ln-status-btn" data-ln-open-status="${ep.chapter_num}">📊 Xem Trạng thái Elmo</button>
            </div>
        ` : "";

        const companions = ep.companions || [];
        const chStatusMap = (lnIndexData && lnIndexData.elmo_status_by_chapter) ? lnIndexData.elmo_status_by_chapter : {};
        const chSt = chStatusMap[String(ep.chapter_num)] || chStatusMap["0"] || null;
        const hudSquadHtml = companions.length
            ? companions.slice(0, 8).map((c) => {
                const isNpc = c.kind === "fo4_npc";
                const imgCls = (isNpc && c.key !== "doro") ? "npc-portrait-thumb" : "";
                const ava = c.chibi_url
                    ? `<img class="${imgCls}" src="${esc(c.chibi_url)}" alt="${esc(c.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
                    : "";
                return `<button type="button" class="ln-hud-ava-btn ${isNpc ? "fo4-npc" : ""}" data-ln-comp-doll="${esc(c.doll_id || "")}" data-ln-comp-key="${esc(c.key || "")}" data-ln-comp-name="${esc(c.name || "")}" data-ln-comp-cue="${esc(c.cue_exists ? (c.cue_file || "") : "")}" data-ln-comp-cue-ok="${c.cue_exists ? "1" : "0"}" title="Mở hồ sơ ${esc(c.name)}">${ava}<span>${esc(c.name)}</span></button>`;
            }).join("")
            : `<span style="color:#94a3b8; font-size:11.5px;">Đội hình trực chiến MBV Elmo</span>`;
        const shortSupply = chSt && chSt.supply_status ? String(chSt.supply_status).split("—")[0].trim() : "Bảo toàn";
        const hudRamHtml = chSt
            ? `
                <button type="button" class="ln-hud-ram-pill" data-ln-open-status="${esc(ep.chapter_num)}" title="Xem chi tiết Trạng thái Elmo Chương ${esc(ep.chapter_num)}">RAM-1 GIÁP: ${chSt.hull_pct}%</button>
                <button type="button" class="ln-hud-ram-pill ram-power" data-ln-open-status="${esc(ep.chapter_num)}" title="Lò phản ứng &amp; điện năng MBV Elmo">RAM-2 ĐIỆN: ${chSt.power_pct}%</button>
                <button type="button" class="ln-hud-ram-pill ram-supply" data-ln-open-status="${esc(ep.chapter_num)}" title="${esc(chSt.elmo_state || "")}">RAM-3 HẬU CẦN: ${esc(shortSupply)}</button>
            `
            : `<span class="ln-hud-ram-pill">RAM ELMO: ỔN ĐỊNH</span>`;
        const epHudHtml = `
            <details class="ln-ep-hud" id="lnEpisodeHud">
                <summary>
                    <span>📡 TRẠNG THÁI HỒI // ĐỘI HÌNH · 3 KHE RAM ELMO · TỌA ĐỘ</span>
                    <span class="ln-ep-hud-summary-right">👥 ${companions.length} · ${chSt ? `🛡️${chSt.hull_pct}% ⚡${chSt.power_pct}%` : "ELMO"} · 📍 ${esc(ep.location)} ▾</span>
                </summary>
                <div class="ln-ep-hud-body">
                    <div class="ln-ep-hud-row">
                        <span class="ln-ep-hud-lbl">👥 Đội hình:</span>
                        <div class="ln-hud-squad-strip">${hudSquadHtml}</div>
                    </div>
                    <div class="ln-ep-hud-row">
                        <span class="ln-ep-hud-lbl">💾 3 Khe RAM:</span>
                        <div class="ln-hud-ram-slots">${hudRamHtml}</div>
                    </div>
                    <div class="ln-ep-hud-row">
                        <span class="ln-ep-hud-lbl">📍 Tọa độ:</span>
                        <button type="button" class="ln-hud-coord-btn" data-ln-hud-map="${esc(ep.map_node || "")}" title="Mở Bản đồ Hành quân trỏ thẳng địa danh này">🗺️ ${esc(ep.location)} ↗</button>
                    </div>
                </div>
            </details>
        `;

        const compHtml = companions.length ? `
            <div class="ln-companions-box">
                <div class="ln-comp-title">📋 Nhật Ký Đồng Hành Trong Hồi · Bấm T-Doll hoặc NPC Fallout 4 để mở Hồ Sơ chi tiết &amp; nghe Voice Chip</div>
                <div class="ln-comp-grid">
                    ${companions.map((c) => {
                        const isNpc = c.kind === "fo4_npc";
                        const imgCls = (isNpc && c.key !== "doro") ? "npc-portrait-thumb" : "";
                        const ava = c.chibi_url
                            ? `<img class="${imgCls}" src="${esc(c.chibi_url)}" alt="${esc(c.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
                            : `<span>${esc((c.name || "NP").slice(0, 2).toUpperCase())}</span>`;
                        const isTermOnly = isNpc && !c.cue_exists && (c.voice_mode === "terminal_only" || !c.cue_file);
                        const badgeHtml = c.cue_exists
                            ? " 🔊"
                            : (isTermOnly ? ` <span class="ln-comp-term-badge" title="Hồ sơ ghi nhận qua nhật ký RobCo Terminal">📟 Terminal</span>` : "");
                        const tip = c.doll_id
                            ? `Bấm mở Hồ Sơ T-Doll ${c.name}`
                            : `Bấm mở Hồ Sơ Nhân Vật ${c.name}${c.cue_exists ? " (có Voice Chip 🔊)" : (isTermOnly ? " (📟 Nhật ký Terminal)" : "")}`;
                        return `
                            <button type="button" class="ln-comp-chip ${isNpc ? "fo4-npc" : ""}"
                                    data-ln-comp-doll="${esc(c.doll_id || "")}"
                                    data-ln-comp-key="${esc(c.key || "")}"
                                    data-ln-comp-name="${esc(c.name || "")}"
                                    data-ln-comp-cue="${esc(c.cue_exists ? (c.cue_file || "") : "")}"
                                    data-ln-comp-cue-ok="${c.cue_exists ? "1" : "0"}"
                                    title="${esc(tip)}">
                                <span class="ln-comp-ava">${ava}</span>
                                <span class="ln-comp-meta">
                                    <span class="ln-comp-name">${esc(c.name)}${badgeHtml}</span>
                                    <span class="ln-comp-role">${esc(c.role)}</span>
                                </span>
                            </button>
                        `;
                    }).join("")}
                </div>
            </div>
        ` : "";

        const WATTZ_DORO_STORAGE_KEY = "elmo_wattz_doro_caught_v1";
        const WATTZ_01_ORIG_IMG = "assets/ln/wattz_dossier/wattz_01_pit.webp";
        const WATTZ_01_CLEAN_IMG = "assets/ln/wattz_dossier/wattz_01_no_doro.webp";
        let wattzDoroCaughtNow = false;
        try { wattzDoroCaughtNow = localStorage.getItem(WATTZ_DORO_STORAGE_KEY) === "1"; } catch (_) {}

        const dossierList = Array.isArray(ep.dossier_gallery) ? ep.dossier_gallery.filter((x) => x && x.exists && x.file) : [];
        const cleanDossierTitle = String(ep.dossier_title || "Xem Hồ Sơ Ảnh Thực Địa POL-03 — Wattz").replace(/^(?:📷\s*)+/u, "").trim();
        const dossierHtml = dossierList.length ? `
            <details class="ln-wattz-dossier" id="lnWattzDossier">
                <summary>
                    <span>📷 ${esc(cleanDossierTitle)}</span>
                    <span class="ln-wattz-dossier-toggle">${dossierList.length} ảnh · Bấm để mở ▾</span>
                </summary>
                <div class="ln-wattz-dossier-body">
                    <p class="ln-wattz-dossier-note">Phụ lục ảnh thực địa thu thập tại Tòa Nhà Điện Tử Wattz (gấp gọn mặc định để giữ nguyên nhịp đọc Light Novel sạch sẽ). Bấm vào từng tấm ảnh để phóng lớn.</p>
                    <div class="ln-wattz-grid">
                        ${dossierList.map((item) => {
                            const isDoro01 = String(item.file || "").indexOf("wattz_01_pit.webp") !== -1;
                            if (!isDoro01) {
                                return `
                                    <button type="button" class="ln-wattz-card" data-wattz-img="${esc(item.file)}" data-wattz-cap="${esc(item.caption || "")}" title="Bấm phóng lớn ảnh thực địa">
                                        <img src="${esc(item.file)}" alt="${esc(item.caption || "Ảnh thực địa Wattz")}" loading="lazy" decoding="async">
                                        <span class="ln-wattz-cap">${esc(item.caption || "")}</span>
                                    </button>
                                `;
                            }
                            const origCap = item.caption || "01 · Đáy hố sập tầng hầm — Nơi POL-03 đáp xuống sau cơn say đêm (cùng vị khách hồng bí ẩn)";
                            const cleanCap = origCap.replace("cùng vị khách hồng bí ẩn", "vị khách hồng vừa giật mình chạy mất dạng!");
                            const curImg = wattzDoroCaughtNow ? WATTZ_01_CLEAN_IMG : WATTZ_01_ORIG_IMG;
                            const curCap = wattzDoroCaughtNow ? cleanCap : origCap;
                            const curMode = wattzDoroCaughtNow ? "clean" : "orig";
                            return `
                                <div class="ln-wattz-card-wrap" data-wattz-doro-wrap="1">
                                    <button type="button" class="ln-wattz-card" data-wattz-doro-card="1" data-wattz-doro-mode="${curMode}" data-wattz-orig-img="${WATTZ_01_ORIG_IMG}" data-wattz-clean-img="${WATTZ_01_CLEAN_IMG}" data-wattz-orig-cap="${esc(origCap)}" data-wattz-clean-cap="${esc(cleanCap)}" data-wattz-img="${esc(curImg)}" data-wattz-cap="${esc(curCap)}" title="Bấm phóng lớn ảnh thực địa">
                                        <img src="${esc(curImg)}" alt="${esc(curCap)}" loading="lazy" decoding="async">
                                        <span class="ln-wattz-cap">${esc(curCap)}</span>
                                    </button>
                                    <button type="button" class="ln-wattz-doro-recall" data-wattz-doro-recall="1" title="Chuyển xem lại ảnh gốc có Doro (không nhận thưởng lần 2)" style="${wattzDoroCaughtNow ? "" : "display:none;"}">↺ Gọi lại Doro</button>
                                </div>
                            `;
                        }).join("")}
                    </div>
                </div>
            </details>
        ` : "";

        lnReaderBody.innerHTML = `
            <div class="ln-scene-hero ${heroVariantCls}" style="background:${esc(sc.gradient || "linear-gradient(135deg,#0f172a,#1e293b)")}">
                ${sceneImgHtml}
                <div class="ln-scene-hero-scrim"></div>
                <div class="ln-scene-hero-inner">
                    ${logBadgeHtml}
                    <span class="story-ep-kicker">${esc(ep.chapter_code)} &middot; ${esc(ep.code)} &middot; 📍 ${esc(ep.location)}</span>
                    <h2 class="ln-scene-title">${esc(ep.title)}</h2>
                    ${sideOpsHeroHintHtml}
                    <div class="ln-scene-meta">
                        <span>⏱ ~${ep.read_minutes || 4} phút đọc (${(ep.word_count || 0).toLocaleString("vi-VN")} từ)</span>
                        ${bgmNote ? `<span>&middot;</span><span>${bgmNote}</span>` : ""}
                    </div>
                </div>
            </div>
            ${epHudHtml}
            ${blocksHtml}
            ${dossierHtml}
            ${clearBannerHtml}
            ${compHtml}
        `;

        const wattzDet = document.getElementById("lnWattzDossier");
        if (wattzDet) {
            wattzDet.addEventListener("toggle", () => {
                if (wattzDet.open && window.__elmoAch) {
                    window.__elmoAch.record("ln_wattz_dossier");
                }
            });
        }

        lnReaderBody.querySelectorAll("video.ln-cutscene-video").forEach((vid) => {
            vid.addEventListener("play", () => {
                if (typeof window.__elmoDuckBgm === "function") window.__elmoDuckBgm("video");
            });
            vid.addEventListener("pause", () => {
                if (typeof window.__elmoDuckBgm === "function") window.__elmoDuckBgm(false);
            });
            vid.addEventListener("ended", () => {
                if (typeof window.__elmoDuckBgm === "function") window.__elmoDuckBgm(false);
            });
        });

        lnLobbyView.classList.add("hidden");
        lnReaderView.classList.remove("hidden");
        applyEpisodeSceneBgm(ep);
        renderLnLobby();

        const progressTheme = detectLnProgressTheme(ep);
        if (window.__elmoReaderCore) {
            window.__elmoReaderCore.closeLorePopover();
            window.__elmoReaderCore.setActiveReader({
                kind: "ln",
                id: ep.id,
                code: ep.code,
                title: ep.title,
                bodyEl: lnReaderBody,
                theme: progressTheme,
            });
            window.__elmoReaderCore.restoreScroll("ln", ep.id, lnReaderTopBar);
        } else {
            requestAnimationFrame(() => {
                if (lnReaderTopBar) lnReaderTopBar.scrollIntoView({ behavior: "smooth", block: "start" });
                else window.scrollTo({ top: 0, behavior: "smooth" });
                updateScrollProgress();
            });
        }
        if (typeof window.__elmoPlaySfx === "function") window.__elmoPlaySfx("gfl2");
    }

    function backToLnLobby() {
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio(true);
        if (typeof window.__elmoStopCueAudio === "function") window.__elmoStopCueAudio(true);
        if (typeof window.__elmoSetSceneBgm === "function") window.__elmoSetSceneBgm(null, "", { crossfade: true });
        releaseLnVideos();
        if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("modal_close");
        activeLnEp = null;
        if (window.__elmoReaderCore) {
            window.__elmoReaderCore.closeLorePopover();
            window.__elmoReaderCore.clearActiveReader("ln");
        }
        lnReaderView.classList.add("hidden");
        lnLobbyView.classList.remove("hidden");
        renderLnLobby();
        updateScrollProgress();
        requestAnimationFrame(() => {
            if (storyShell) storyShell.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    }

    // === MODAL HỒ SƠ NPC FALLOUT 4 (#npcModal) ===
    function openNpcModal(npcKey) {
        if (!npcModal || !npcModalBody || !lnIndexData) return;
        const profiles = lnIndexData.npc_profiles || {};
        const prof = profiles[npcKey];
        if (!prof) return;

        if (npcModalKicker) npcModalKicker.textContent = `PIP-BOY 3000 // ${prof.faction || "COMMONWEALTH DOSSIER"}`;
        if (npcModalTitle) npcModalTitle.textContent = prof.name || npcKey;

        const isChibi = prof.key === "mayling shen" || prof.key === "doro";
        const imgHtml = (prof.avatar_exists && prof.avatar)
            ? `<img src="${esc(prof.avatar)}" alt="${esc(prof.name)}" decoding="async">`
            : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:38px;font-weight:700;color:#34d399;">${esc((prof.name || "NP").slice(0, 2).toUpperCase())}</div>`;

        const cuePool = Array.isArray(prof.cue_files) && prof.cue_files.length
            ? prof.cue_files.filter((f) => f && String(f).trim())
            : ((prof.cue_exists && prof.cue_file && String(prof.cue_file).trim()) ? [prof.cue_file] : []);
        const hasVoiceChip = Boolean(prof.cue_exists && cuePool.length > 0);
        const voiceQuoteTxt = String(prof.voice_quote_vi || prof.voice_quote_en || "").trim();
        const isTerminalOnly = !hasVoiceChip;
        const voiceHtml = hasVoiceChip
            ? `<button type="button" class="ln-cue-btn ln-npc-voice-btn" data-npc-play-cue="${esc(cuePool[0])}" data-npc-play-pool="${esc(JSON.stringify(cuePool))}">🔊 Nghe Voice Chip</button>${voiceQuoteTxt ? `<div class="ln-npc-voice-quote">"${esc(voiceQuoteTxt)}"</div>` : ""}`
            : `<div class="ln-npc-terminal-pill" title="Lưu trữ dạng nhật ký RobCo Terminal chuẩn lore Fallout 4">📟 Terminal · Lore Log</div>`;
        const termHeader = String(prof.terminal_header || `ROBCO INDUSTRIES TERMLINK // ${(prof.faction || "COMMONWEALTH").toUpperCase()}`);
        const termBody = String(prof.terminal_log || `GHI NHẬN HỒ SƠ PIP-BOY: Dữ liệu của ${prof.name || npcKey} được lưu trữ dưới dạng bản ghi văn bản Terminal trên mạng lưới liên lạc Commonwealth.`);
        const termAutoPath = String(prof.auto_detect_path || "");
        const terminalLogHtml = isTerminalOnly ? `
            <div class="ln-npc-terminal-box">
                <div class="ln-npc-terminal-hdr">📟 ${esc(termHeader)}</div>
                <div>${esc(termBody)}</div>
                ${termAutoPath ? `<div class="ln-npc-terminal-hint">&gt; Voice Slot dự phòng (B.A.E.): <code>${esc(termAutoPath)}</code></div>` : ""}
            </div>
        ` : "";

        const eps = prof.episodes || [];
        const epBtnsHtml = eps.length
            ? eps.map((eid) => {
                const meta = findEpSummary(eid);
                if (!meta) return "";
                const unl = isEpisodeUnlocked(eid);
                if (!unl) {
                    return `
                        <button type="button" class="ln-map-ep-btn is-locked-ep" data-npc-locked-ep="${esc(eid)}">
                            <span><strong>${esc(meta.code)}</strong>: [Tín hiệu mã hóa · Relic–Faraday]</span>
                            <span>🔒</span>
                        </button>
                    `;
                }
                const mark = readSet.has(eid) ? "✓" : "▶";
                return `
                    <button type="button" class="ln-map-ep-btn" data-npc-jump-ep="${esc(eid)}">
                        <span><strong>${esc(meta.code)}</strong>: ${esc(meta.title)}</span>
                        <span>${mark}</span>
                    </button>
                `;
            }).join("")
            : `<div style="font-size:12.5px; color:#94a3b8;">Nhân vật xuất hiện trong biên niên sử Chính Truyện.</div>`;

        npcModalBody.innerHTML = `
            <div class="ln-npc-portrait-col">
                <div class="ln-npc-portrait-frame ${isChibi ? "chibi-fit" : ""}">
                    ${imgHtml}
                </div>
                <div class="ln-npc-tag-chip">${esc(prof.role || "Nhân vật Fallout 4")}</div>
                <div class="ln-npc-tag-chip" style="background:rgba(15,23,42,0.85); color:#94a3b8; border-color:rgba(148,163,184,0.28);">${esc(prof.faction || "Commonwealth")}</div>
                ${voiceHtml}
            </div>
            <div class="ln-npc-info-col">
                <div class="ln-npc-bio-box">${esc(prof.bio || "")}</div>
                ${terminalLogHtml}
                <div class="ln-npc-ep-hdr">📖 CÁC HỒI XUẤT HIỆN (${eps.length} HỒI · KHÔNG SPOILER CHƯƠNG SAU)</div>
                <div class="ln-npc-ep-list">${epBtnsHtml}</div>
            </div>
        `;
        npcModal.classList.add("open");
        if (window.__elmoAch) window.__elmoAch.record("ln_npc_open", npcKey);
        if (typeof window.__elmoPlaySfx === "function") window.__elmoPlaySfx("fo2");
    }

    function closeNpcModal() {
        if (typeof window.__elmoStopCueAudio === "function") window.__elmoStopCueAudio(true);
        if (npcModal) npcModal.classList.remove("open");
        if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("modal_close");
    }

    // === MODAL TRẠNG THÁI ELMO CANON (#lnStatusModal) ===
    function renderElmoStatusModal(chKey) {
        if (!lnIndexData || !lnStatusBody) return;
        const map = lnIndexData.elmo_status_by_chapter || {};
        const key = map[String(chKey)] ? String(chKey) : "0";
        activeStatusCh = key;
        if (window.__elmoAch) window.__elmoAch.record("ln_status_tab", key);
        const st = map[key];
        if (!st) return;

        if (lnStatusTabs) {
            lnStatusTabs.querySelectorAll("[data-status-ch]").forEach((b) => {
                const ck = b.dataset.statusCh;
                const unl = isChapterNumUnlocked(ck);
                b.classList.toggle("active", ck === key);
                b.classList.toggle("is-locked", !unl);
                const baseLbl = `Ch.${ck}`;
                b.textContent = unl ? baseLbl : `🔒 ${baseLbl}`;
            });
        }

        if (!isChapterNumUnlocked(key)) {
            const chObj = (lnIndexData.chapters || []).find((c) => String(c.num) === key);
            const firstEp = chObj && chObj.episodes && chObj.episodes[0] ? chObj.episodes[0].id : "";
            const prevCode = firstEp ? getPrevEpisodeCode(firstEp) : "chặng trước";
            lnStatusBody.innerHTML = `
                <div class="ln-status-locked-box">
                    <div style="font-size:34px;">📡🔒</div>
                    <div style="font-family:var(--font-mono); font-size:12px; font-weight:700; color:#fda4af; letter-spacing:0.08em;">NHIỄU SÓNG RELIC–FARADAY // TRẠNG THÁI CHƯƠNG ${esc(key)} ĐANG KHÓA</div>
                    <p style="margin:0; max-width:460px; font-size:13.5px; color:#cbd5e1; line-height:1.6;">
                        Hồ sơ biên chế chiến xa MBV Elmo, quân số và trang bị mở khóa của <strong>Ch.${esc(key)}</strong> đang được niêm phong chống Spoiler.
                        Hãy đọc hoàn thành <strong>${esc(prevCode)}</strong> để tự động giải mã (hoặc bật <strong>🔓 Mở nhanh TGM</strong>).
                    </p>
                </div>
            `;
            return;
        }

        const squadHtml = (st.squad || []).map((m) => `
            <button type="button" class="ln-comp-chip ${m.doll_id ? "" : "fo4-npc"}"
                    data-status-doll="${esc(m.doll_id || "")}"
                    data-status-npc="${esc(m.doll_id ? "" : (m.key || ""))}"
                    title="Bấm mở hồ sơ ${esc(m.name)}">
                <span class="ln-comp-ava">${m.chibi_url ? `<img src="${esc(m.chibi_url)}" alt="${esc(m.name)}" loading="lazy" decoding="async">` : esc(m.name.slice(0, 2))}</span>
                <span class="ln-comp-meta">
                    <span class="ln-comp-name">${esc(m.name)}</span>
                    <span class="ln-comp-role">${esc(m.role)}</span>
                </span>
            </button>
        `).join("");

        const unlockHtml = (st.unlocked || []).map((u) => `<li>${esc(u)}</li>`).join("");
        const fleetList = Array.isArray(st.robot_fleet) ? st.robot_fleet : [];
        const fleetHtml = fleetList.length ? `
            <div class="ln-status-box">
                <div class="ln-status-box-title">🤖 Đội Hình Robot Tự Động, Bàn Chế Tạo &amp; An Ninh Pháo Đài (${fleetList.length} Hạng Mục)</div>
                <div class="ln-status-fleet-grid">
                    ${fleetList.map((rf) => {
                        const imgSrc = rf.img || rf.image || "";
                        const thumb = imgSrc
                            ? `<div class="ln-status-fleet-thumb"><img src="${esc(imgSrc)}" alt="${esc(rf.name)}" loading="lazy" decoding="async"></div>`
                            : "";
                        const badge = rf.badge ? `<span class="ln-status-fleet-badge">${esc(rf.badge)}</span>` : "";
                        const inner = `
                            ${thumb}
                            <div class="ln-status-fleet-meta">
                                ${badge}
                                <div class="ln-status-fleet-name">${esc(rf.name)}</div>
                                <div class="ln-status-fleet-role">${esc(rf.role || "")}</div>
                            </div>
                        `;
                        if (rf.npc_key) {
                            return `<button type="button" class="ln-status-fleet-card" data-status-npc="${esc(rf.npc_key)}" title="Bấm mở Hồ Sơ ${esc(rf.name)}">${inner}</button>`;
                        }
                        return `<div class="ln-status-fleet-card">${inner}</div>`;
                    }).join("")}
                </div>
            </div>
        ` : "";

        const exStatusList = Array.isArray(st.ex_branches_status) ? st.ex_branches_status : [];
        const exStatusHtml = exStatusList.length ? `
            <div class="ln-status-box">
                <div class="ln-status-box-title">⚔️ Tiến Độ 3 Mũi Viễn Chinh Song Song (Sau Hồi 4.4D)</div>
                <div class="ln-status-ex-grid">
                    ${exStatusList.map((br) => {
                        const epIds = Array.isArray(br.episode_ids) ? br.episode_ids : [];
                        const doneCnt = epIds.filter((eid) => readSet.has(eid)).length;
                        return `
                            <div class="ln-status-ex-card" style="--ex-accent:${esc(br.accent || "#38bdf8")}">
                                <div class="ln-status-ex-head">
                                    <span>${esc(br.icon || "🧭")} ${esc(br.title)}</span>
                                    <span class="ln-ex-tab-cnt">${doneCnt}/${epIds.length} Hồi</span>
                                </div>
                                <div class="ln-status-ex-route">🗺️ ${esc(br.route || "")}</div>
                                <div class="ln-status-ex-desc">${esc(br.summary || "")}</div>
                            </div>
                        `;
                    }).join("")}
                </div>
            </div>
        ` : "";

        lnStatusBody.innerHTML = `
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:10px 14px; border-radius:9px; background:rgba(56,189,248,0.10); border:1px solid rgba(56,189,248,0.34);">
                <div>
                    <div style="font-family:var(--font-mono); font-size:10.5px; font-weight:700; color:#7dd3fc;">${esc(st.code)} — ${esc(st.title)}</div>
                    <div style="font-size:14.5px; font-weight:700; color:#f8fafc; margin-top:2px;">🚂 ${esc(st.elmo_state)}</div>
                </div>
                <span style="font-family:var(--font-mono); font-size:11px; color:#a7f3d0;">📍 ${esc(st.territory)}</span>
            </div>
            <div class="ln-status-meters">
                <div class="ln-meter-card">
                    <div class="ln-meter-row"><span>🛡️ Toàn vẹn Giáp &amp; Khung Elmo</span><span style="color:#38bdf8;">${st.hull_pct}%</span></div>
                    <div class="ln-meter-track"><div class="ln-meter-fill" style="width:${st.hull_pct}%; background:linear-gradient(90deg,#0284c7,#38bdf8);"></div></div>
                </div>
                <div class="ln-meter-card">
                    <div class="ln-meter-row"><span>⚡ Lò Phản Ứng &amp; Điện Năng</span><span style="color:#34d399;">${st.power_pct}%</span></div>
                    <div class="ln-meter-track"><div class="ln-meter-fill" style="width:${st.power_pct}%; background:linear-gradient(90deg,#059669,#34d399);"></div></div>
                </div>
            </div>
            <div class="ln-status-box">
                <div class="ln-status-box-title">📦 Hậu Cần &amp; Tiếp Tế</div>
                <div style="font-size:13.5px; color:#cbd5e1;">${esc(st.supply_status)}</div>
            </div>
            ${exStatusHtml}
            ${fleetHtml}
            <div class="ln-status-box">
                <div class="ln-status-box-title">👥 Đội Hình Hoạt Động Hiện Tại (${(st.squad || []).length} Thành Viên · Bấm mở Hồ Sơ)</div>
                <div class="ln-comp-grid">${squadHtml}</div>
            </div>
            <div class="ln-status-box">
                <div class="ln-status-box-title">🔓 Trang Bị, Công Nghệ &amp; Liên Minh Đã Mở Khóa</div>
                <ul class="ln-unlock-list">${unlockHtml}</ul>
            </div>
        `;
    }

    function openElmoStatusModal(preferCh) {
        if (!lnStatusModal || !lnIndexData) return;
        let ch = preferCh;
        if (ch === undefined || ch === null || ch === "") {
            if (activeLnEp) ch = String(activeLnEp.chapter_num);
            else if (lastEpId && lastEpId.startsWith("ch25_")) ch = "2.5";
            else if (lastEpId && lastEpId.startsWith("ch")) ch = lastEpId[2];
            else ch = "0";
        }
        renderElmoStatusModal(ch);
        lnStatusModal.classList.add("open");
        if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("modal_open");
        if (window.__elmoAch) window.__elmoAch.record("ln_status_open");
    }

    function closeElmoStatusModal() {
        if (lnStatusModal) lnStatusModal.classList.remove("open");
        if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("modal_close");
    }

    // === MODAL BẢN ĐỒ HÀNH QUÂN ẢNH THẬT FALLOUT 4 V3 ===
    function syncMapModeClasses() {
        if (lnMapDialog) lnMapDialog.classList.toggle("mode-original", mapVisualMode === "original");
        if (lnMapStage) {
            lnMapStage.classList.toggle("mode-pipboy", mapVisualMode === "pipboy");
            lnMapStage.classList.toggle("mode-original", mapVisualMode === "original");
            lnMapStage.classList.toggle("calib-cursor", mapCalibActive);
            lnMapStage.classList.toggle("is-all-compact", mapChapFilter === "all");
        }
        if (lnMapModePipBtn) lnMapModePipBtn.classList.toggle("active-pip", mapVisualMode === "pipboy");
        if (lnMapModeOrigBtn) lnMapModeOrigBtn.classList.toggle("active-orig", mapVisualMode === "original");
        if (lnMapCalibToggleBtn) lnMapCalibToggleBtn.classList.toggle("calib-on", mapCalibActive);
        if (lnMapCalibBar) lnMapCalibBar.classList.toggle("open", mapCalibActive && mapRegion === "commonwealth");
        if (lnMapZoomVal) lnMapZoomVal.textContent = `${Math.round(mapZoom * 100)}%`;

        document.querySelectorAll("[data-map-region]").forEach((b) => {
            b.classList.toggle("active-pip", b.dataset.mapRegion === mapRegion);
        });
        if (lnMapChapFilters) {
            lnMapChapFilters.querySelectorAll("[data-map-ch]").forEach((b) => {
                b.classList.toggle("active-pip", b.dataset.mapCh === mapChapFilter);
            });
        }
    }

    const MAP_EX_BRANCH_DEFS = [
        { code: "EX-1", anchor: "starlight_drivein", color: "#06b6d4", markerId: "lnRouteArrowEx1" },
        { code: "EX-2", anchor: "graygarden", color: "#f59e0b", markerId: "lnRouteArrowEx2" },
        { code: "EX-3", anchor: "abernathy_farm", color: "#a78bfa", markerId: "lnRouteArrowEx3" },
    ];
    const MAP_CH4_CORE_SEQ = ["covenant", "covenant_mine_bridge", "t51_checkpoint", "wattz_electronics"];

    function getFilteredRouteNodes(nodes) {
        if (mapChapFilter === "all") return nodes;
        const target = String(mapChapFilter);
        const exDef = MAP_EX_BRANCH_DEFS.find((b) => b.code === target);
        if (exDef) {
            return nodes.filter((n) => n.id === exDef.anchor || (n.is_ex_node && n.branch === exDef.code));
        }
        return nodes.filter((n) => Array.isArray(n.chapters) && n.chapters.map(String).includes(target));
    }

    function buildProportionalRouteSvg(routeNodes, allNodes) {
        if (!routeNodes || !routeNodes.length) {
            return `<svg class="ln-route-svg" viewBox="0 0 1000 800" aria-hidden="true"></svg>`;
        }
        const toPt = (n) => ({ x: Math.round(n.xp * 10 * 10) / 10, y: Math.round(n.yp * 8 * 10) / 10 });
        const byId = {};
        (allNodes || routeNodes).forEach((n) => { byId[n.id] = n; });
        const routeById = {};
        routeNodes.forEach((n) => { routeById[n.id] = n; });

        const makeArrows = (pts, strokeCol, markerId) => {
            const out = [];
            for (let i = 0; i < pts.length - 1; i++) {
                const a = pts[i], b = pts[i + 1];
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 26) continue;
                const ux = dx / dist, uy = dy / dist;
                const x1 = mx - ux * 6, y1 = my - uy * 6;
                const x2 = mx + ux * 6, y2 = my + uy * 6;
                out.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${strokeCol}" stroke-width="2.5" marker-end="url(#${markerId})"/>`);
            }
            return out;
        };

        const isSingleEx = MAP_EX_BRANCH_DEFS.some((b) => b.code === mapChapFilter);
        let mainNodes = [];
        if (!isSingleEx) {
            if (mapChapFilter === "4") {
                // Ch.4: Chỉ nối trục hành quân cốt lõi Covenant -> Cầu Tucker -> Chốt T-51 -> Wattz (tránh mạng nhện nối chéo về Vault 111/Sanctuary!)
                mainNodes = MAP_CH4_CORE_SEQ.map((id) => routeById[id]).filter(Boolean);
            } else {
                mainNodes = routeNodes.filter((n) => !n.is_ex_node);
            }
        }
        const pts = mainNodes.map(toPt);
        const polyPts = pts.length >= 2 ? pts.map((p) => `${p.x},${p.y}`).join(" ") : "";
        const arrows = makeArrows(pts, "#ef4444", "lnRouteArrow");

        // Vẽ 3 tia nhánh viễn chinh tách biệt bằng 3 màu riêng (EX-1 Cyan, EX-2 Amber, EX-3 Violet)
        const exPolys = [];
        const exArrows = [];
        MAP_EX_BRANCH_DEFS.forEach((bd) => {
            if (isSingleEx && bd.code !== mapChapFilter) return;
            const brNodes = routeNodes.filter((n) => n.is_ex_node && n.branch === bd.code);
            if (!brNodes.length) return;
            const seq = [];
            if (byId[bd.anchor]) seq.push(byId[bd.anchor]);
            brNodes.forEach((n) => seq.push(n));
            if (seq.length >= 2) {
                const sPts = seq.map(toPt);
                const pStr = sPts.map((p) => `${p.x},${p.y}`).join(" ");
                if (isSingleEx) {
                    exPolys.push(`<polyline class="ln-ex-route-glow" points="${pStr}" stroke="${bd.color}"/>`);
                }
                exPolys.push(`<polyline class="ln-ex-route-line" points="${pStr}" stroke="${bd.color}"${isSingleEx ? ' style="stroke-width:3.2;opacity:1;"' : ""}/>`);
                exArrows.push(...makeArrows(sPts, bd.color, bd.markerId));
            }
        });

        return `
            <svg class="ln-route-svg" viewBox="0 0 1000 800" aria-hidden="true">
                <defs>
                    <marker id="lnRouteArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill="#f87171"/>
                    </marker>
                    <marker id="lnRouteArrowEx1" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill="#22d3ee"/>
                    </marker>
                    <marker id="lnRouteArrowEx2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill="#fbbf24"/>
                    </marker>
                    <marker id="lnRouteArrowEx3" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill="#c4b5fd"/>
                    </marker>
                </defs>
                ${polyPts ? `<polyline class="ln-route-glow" points="${polyPts}"/><polyline class="ln-route-dash" points="${polyPts}"/>` : ""}
                ${arrows.join("")}
                ${exPolys.join("")}
                ${exArrows.join("")}
            </svg>
        `;
    }

    function updateRouteAndCalibLive() {
        if (!lnIndexData || !lnMapStage) return;
        const nodes = lnIndexData.map_nodes || [];
        const routeNodes = getFilteredRouteNodes(nodes).filter((n) => isMapNodeUnlocked(n));
        const oldSvg = lnMapStage.querySelector("svg.ln-route-svg");
        if (oldSvg) {
            const tmp = document.createElement("div");
            tmp.innerHTML = buildProportionalRouteSvg(routeNodes, nodes).trim();
            if (tmp.firstElementChild) oldSvg.replaceWith(tmp.firstElementChild);
        }
        const activeNode = nodes.find((n) => n.id === selectedMapNodeId);
        if (lnMapCalibInfo && activeNode) {
            lnMapCalibInfo.textContent = `⚙ Đang chỉnh #${activeNode.order} ${activeNode.name}: (${activeNode.xp}%, ${activeNode.yp}%) — Tự động lưu!`;
        }
    }

    function renderPipboyMap() {
        if (!lnIndexData || !lnMapStage || !lnMapDetail) return;

        // Xử lý 2 vùng DLC đang khóa (Far Harbor / Nuka-World)
        if (mapRegion !== "commonwealth") {
            if (lnMapOriginBtn) lnMapOriginBtn.style.display = "none";
            lnMapStage.style.width = "100%";
            lnMapStage.style.aspectRatio = "1000 / 800";
            const isFh = mapRegion === "far_harbor";
            const title = isFh ? "🌫️ ĐẢO SƯƠNG MÙ FAR HARBOR (KHÓA)" : "🎡 CÔNG VIÊN NUKA-WORLD (KHÓA)";
            const desc = isFh
                ? "Khu vực mở rộng DLC Far Harbor sẽ mở khóa khi chiến xa MBV Elmo hoàn thành hành trình Bắc & Trung Commonwealth. Kho tư liệu 22 ảnh địa điểm Far Harbor và 2 bản nhạc nền sương mù (The Fog · Our Island) đã được tập kết sẵn trong Media Vault!"
                : "Khu vực mở rộng DLC Nuka-World sẽ mở khóa ở các Chương sau của Chính Truyện Light Novel. Kho tư liệu 22 ảnh địa điểm Nuka-World cùng nhạc nền Ambient đã sẵn sàng trong Media Vault!";
            lnMapStage.innerHTML = `
                <div class="ln-map-locked-region">
                    <div style="font-size:40px;">${isFh ? "🌫️🔒" : "🎡🔒"}</div>
                    <h3>${title}</h3>
                    <p>${desc}</p>
                    <button type="button" class="ln-map-btn" data-map-region="commonwealth">↩ Quay lại Bản đồ Commonwealth</button>
                </div>
            `;
            lnMapDetail.innerHTML = `
                <span class="ln-map-detail-tag">DLC REGION // STANDBY IN MEDIA VAULT</span>
                <h3 class="ln-map-detail-name"><span>${title}</span></h3>
                <p class="ln-map-detail-desc">${desc}</p>
            `;
            syncMapModeClasses();
            return;
        }

        const nodes = lnIndexData.map_nodes || [];
        const originNode = lnIndexData.map_origin || null;
        if (!nodes.length) return;
        if (lnMapTitle) {
            lnMapTitle.textContent = `🗺️ PIP-BOY 3000 // BẢN ĐỒ BẮC COMMONWEALTH & CAMBRIDGE (${nodes.length} ĐỊA DANH THẬT)`;
        }
        const mapCfg = lnIndexData.map_config || {};
        const mapImgUrl = (mapCfg.exists && mapCfg.image) ? mapCfg.image : "";
        const natW = mapCfg.width || 1000;
        const natH = mapCfg.height || 800;

        if (lnMapOriginBtn && originNode) {
            lnMapOriginBtn.style.display = "inline-flex";
            lnMapOriginBtn.textContent = originNode.badge_label || "🌀 Điểm Khởi Nguồn: Vùng Đỏ ➔ Đồi 111";
            lnMapOriginBtn.classList.toggle("selected", selectedMapNodeId === originNode.id);
        }

        lnMapStage.style.width = `${Math.round(mapZoom * 100)}%`;
        lnMapStage.style.aspectRatio = `${natW} / ${natH}`;

        const routeNodes = getFilteredRouteNodes(nodes);
        const routeSet = new Set(routeNodes.map((n) => n.id));
        const unlockedRouteNodes = routeNodes.filter((n) => isMapNodeUnlocked(n));
        const routeSvgHtml = buildProportionalRouteSvg(unlockedRouteNodes, nodes);

        const pinsHtml = nodes.map((n) => {
            const isSel = n.id === selectedMapNodeId;
            const isUnl = isMapNodeUnlocked(n);
            const isDim = mapChapFilter !== "all" && !routeSet.has(n.id);
            const lpos = n.labelPos || n.label_pos || (n.yp > 72 ? "top" : "bottom");
            const edgeCls = (lpos === "top" || lpos === "bottom")
                ? (n.xp >= 78 ? "lpos-edge-right" : (n.xp <= 16 ? "lpos-edge-left" : ""))
                : "";
            const icHtml = !isUnl
                ? `<span style="font-family:var(--font-mono); font-size:11px; font-weight:700; color:#94a3b8;">🔒</span>`
                : (n.icon_type
                    ? renderPipboyMapIcon(n.icon_type, "ln-pip-icon")
                    : ((n.icon_exists && n.icon)
                        ? `<img src="${esc(n.icon)}" alt="${esc(n.name)}" loading="lazy" decoding="async">`
                        : `<span style="font-family:var(--font-mono); font-size:11px; font-weight:700; color:#34d399;">${n.order}</span>`));
            // Rút gọn chú thích trong ngoặc đơn trên ghim nhỏ cho thoáng, giữ tên đầy đủ trong tooltip & khung chi tiết
            const pinLbl = isUnl
                ? String(n.name || "").replace(/\s*\([^)]*\)\s*$/, "").trim()
                : "[Vùng chưa tới]";
            const pinTip = isUnl
                ? `${n.order}. ${n.name} (${n.xp}%, ${n.yp}%)`
                : `Mốc #${n.order} — Chưa khám phá (đọc Chính Truyện để mở sáng)`;
            return `
                <button type="button" class="ln-map-pin ${isSel ? "selected" : ""} ${isDim ? "dimmed" : ""} ${isUnl ? "" : "is-locked-node"} ${n.is_ex_node ? "is-ex-node" : ""} lpos-${esc(lpos)} ${edgeCls}"
                        data-map-node="${esc(n.id)}"
                        data-label-pos="${esc(lpos)}"
                        ${n.branch ? `data-ex-branch="${esc(n.branch)}"` : ""}
                        style="left:${n.xp}%; top:${n.yp}%;"
                        title="${esc(pinTip)}">
                    ${isSel && isUnl ? `<span class="ln-pin-radar"></span>` : ""}
                    ${icHtml}
                    <span class="ln-pin-num">${isUnl ? n.order : "?"}</span>
                    <span class="ln-pin-label">${esc(pinLbl)}</span>
                </button>
            `;
        }).join("");

        lnMapStage.innerHTML = `
            ${mapImgUrl ? `<img class="ln-real-map-img" id="lnRealMapImg" src="${esc(mapImgUrl)}" alt="Bản đồ Tây Bắc Commonwealth Fallout 4" decoding="async">` : ""}
            <div class="ln-map-crt-overlay"></div>
            ${routeSvgHtml}
            ${pinsHtml}
        `;

        // Đồng bộ chính xác aspect-ratio thực tế từ naturalWidth / naturalHeight của ảnh bản đồ
        const mapImgEl = lnMapStage.querySelector("#lnRealMapImg");
        if (mapImgEl) {
            const syncRatio = () => {
                if (mapImgEl.naturalWidth > 0 && mapImgEl.naturalHeight > 0) {
                    lnMapStage.style.aspectRatio = `${mapImgEl.naturalWidth} / ${mapImgEl.naturalHeight}`;
                }
            };
            if (mapImgEl.complete) syncRatio();
            else mapImgEl.addEventListener("load", syncRatio, { once: true });
        }

        const activeNode = (originNode && selectedMapNodeId === originNode.id)
            ? originNode
            : (nodes.find((n) => n.id === selectedMapNodeId) || nodes[0]);

        if (lnMapCalibInfo && activeNode) {
            lnMapCalibInfo.textContent = activeNode.id === "red_zone"
                ? `⚙ Chọn 1 trong ${nodes.length} mốc Commonwealth và kéo thả trực tiếp để chỉnh tọa độ!`
                : `⚙ Kéo thả trực tiếp các mốc · Đang chọn #${activeNode.order} ${activeNode.name} (${activeNode.xp}%, ${activeNode.yp}%)`;
        }

        const activeUnlocked = isMapNodeUnlocked(activeNode);
        if (!activeUnlocked) {
            const firstEp = (activeNode.episodes || [])[0] || "";
            const prevCode = firstEp ? getPrevEpisodeCode(firstEp) : "các Hồi trước";
            lnMapDetail.innerHTML = `
                <span class="ln-map-detail-tag" style="color:#fda4af;">📡 RELIC–FARADAY // TỌA ĐỘ CHƯA GIẢI MÃ</span>
                <h3 class="ln-map-detail-name">🔒 <span>Mốc #${String(activeNode.order).padStart(2, "0")} — [Vùng Chưa Khám Phá]</span></h3>
                <p class="ln-map-detail-desc">Tín hiệu địa danh và nhật ký hành quân tại mốc này đang được che mờ chống Spoiler. Hãy đọc Chính Truyện tới sau <strong>${esc(prevCode)}</strong> để tự động bật sáng địa danh trên bản đồ Pip-Boy (hoặc bật công tắc <strong>🔓 Mở nhanh TGM</strong>).</p>
            `;
            syncMapModeClasses();
            return;
        }

        const epBtns = (activeNode.episodes || []).map((eid) => {
            const meta = findEpSummary(eid);
            if (!meta) return "";
            const unl = isEpisodeUnlocked(eid);
            if (!unl) {
                const prevCode = getPrevEpisodeCode(eid);
                return `
                    <button type="button" class="ln-map-ep-btn is-locked-ep" data-ln-map-read="${esc(eid)}" title="Hoàn thành ${esc(prevCode)} để mở">
                        <span><strong>${esc(meta.code)}</strong>: [Tín hiệu mã hóa · Relic–Faraday]</span>
                        <span>🔒</span>
                    </button>
                `;
            }
            const mark = readSet.has(eid) ? "✓" : "▶";
            return `
                <button type="button" class="ln-map-ep-btn" data-ln-map-read="${esc(eid)}">
                    <span><strong>${esc(meta.code)}</strong>: ${esc(meta.title)}</span>
                    <span>${mark}</span>
                </button>
            `;
        }).join("");

        const detIconType = activeNode.icon_type || (activeNode.id === "red_zone" ? "alert" : "");
        const detIcon = detIconType
            ? renderPipboyMapIcon(detIconType, "ln-map-detail-icon-svg")
            : ((activeNode.icon_exists && activeNode.icon)
                ? `<img class="ln-map-detail-icon" src="${esc(activeNode.icon)}" alt="" style="filter:${mapVisualMode === "pipboy" ? "brightness(0) saturate(100%) invert(78%) sepia(44%) saturate(560%) hue-rotate(92deg)" : "brightness(0) saturate(100%) invert(86%) sepia(38%) saturate(750%) hue-rotate(350deg)"}" decoding="async">`
                : "📍");

        const orderTag = activeNode.order === 0
            ? `KHỞI NGUỒN // ${activeNode.tag}`
            : `MỐC #${String(activeNode.order).padStart(2, "0")} // ${activeNode.tag}`;
        const detailImgSrc = activeNode.thumb || activeNode.image || "";
        const photoHtml = detailImgSrc
            ? `<div class="ln-map-detail-photo"><img src="${esc(detailImgSrc)}" alt="${esc(activeNode.name)}" loading="lazy" decoding="async"></div>`
            : "";

        lnMapDetail.innerHTML = `
            <span class="ln-map-detail-tag">${esc(orderTag)}</span>
            <h3 class="ln-map-detail-name">${detIcon}<span>${esc(activeNode.name)}</span></h3>
            ${photoHtml}
            <p class="ln-map-detail-desc">${esc(activeNode.summary)}</p>
            <div style="font-family:var(--font-mono); font-size:10.5px; color:${mapVisualMode === "pipboy" ? "#6ee7b7" : "#fcd34d"}; margin-top:4px;">CÁC HỒI TẠI ĐỊA DANH NÀY (${(activeNode.episodes || []).length}):</div>
            <div class="ln-map-ep-list">${epBtns}</div>
        `;
        if (lnMapModal && lnMapModal.classList.contains("open") && activeNode && window.__elmoAch) {
            window.__elmoAch.record("ln_map_node", activeNode.id);
        }
        syncMapModeClasses();
    }

    function openPipboyMap(focusNodeId) {
        if (!lnMapModal) return;
        mapRegion = "commonwealth";
        if (typeof focusNodeId === "string" && focusNodeId) {
            selectedMapNodeId = focusNodeId;
        } else if (activeLnEp && activeLnEp.map_node) {
            selectedMapNodeId = activeLnEp.map_node;
        }
        renderPipboyMap();
        lnMapModal.classList.add("open");
        if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("modal_open");
        if (window.__elmoAch) window.__elmoAch.record("ln_map_open", mapVisualMode);
    }

    function closePipboyMap() {
        if (lnMapModal) lnMapModal.classList.remove("open");
        if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("modal_close");
    }

    // === EVENT LISTENERS ===
    if (lnContinueBtn) {
        lnContinueBtn.addEventListener("click", () => {
            openLnEpisode(lnContinueBtn.dataset.lnReadEp || "ch0_01");
        });
    }
    const lnReaderGearBtn = document.getElementById("lnReaderGearBtn");
    const lnReaderSettingsDrawer = document.getElementById("lnReaderSettingsDrawer");
    function closeLnSettingsDrawer() {
        if (lnReaderSettingsDrawer) lnReaderSettingsDrawer.classList.remove("open");
        if (lnReaderGearBtn) {
            lnReaderGearBtn.classList.remove("active");
            lnReaderGearBtn.setAttribute("aria-expanded", "false");
        }
    }
    if (lnReaderGearBtn && lnReaderSettingsDrawer) {
        lnReaderGearBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const willOpen = !lnReaderSettingsDrawer.classList.contains("open");
            lnReaderSettingsDrawer.classList.toggle("open", willOpen);
            lnReaderGearBtn.classList.toggle("active", willOpen);
            lnReaderGearBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
        });
        document.addEventListener("click", (e) => {
            if (!lnReaderSettingsDrawer.classList.contains("open")) return;
            if (lnReaderTopBar && lnReaderTopBar.contains(e.target)) return;
            closeLnSettingsDrawer();
        });
    }
    if (lnOpenMapBtn) lnOpenMapBtn.addEventListener("click", () => { closeLnSettingsDrawer(); openPipboyMap(); });
    if (lnReaderMapBtn) lnReaderMapBtn.addEventListener("click", () => { closeLnSettingsDrawer(); openPipboyMap(); });
    if (lnOpenStatusBtn) lnOpenStatusBtn.addEventListener("click", () => { closeLnSettingsDrawer(); openElmoStatusModal(); });
    if (lnReaderStatusBtn) lnReaderStatusBtn.addEventListener("click", () => { closeLnSettingsDrawer(); openElmoStatusModal(); });
    if (lnSortChaptersBtn) {
        lnSortChaptersBtn.addEventListener("click", () => {
            lnSortMode = lnSortMode === "desc" ? "asc" : "desc";
            try { localStorage.setItem(LN_SORT_KEY, lnSortMode); } catch (_) {}
            if (lnSortMode === "desc") expandedChapters.ch4 = true;
            syncLnSortBtn();
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
            if (lnIndexData) renderLnLobby();
        });
    }
    if (lnTgmUnlockBtn) {
        lnTgmUnlockBtn.addEventListener("click", () => {
            lnTgmUnlock = !lnTgmUnlock;
            saveLnProgress();
            syncLnTgmUi();
            if (lnIndexData) {
                renderLnLobby();
                if (activeLnEp) populateQuickJumpSelect(activeLnEp.id);
                if (lnMapModal && lnMapModal.classList.contains("open")) renderPipboyMap();
                if (lnStatusModal && lnStatusModal.classList.contains("open")) renderElmoStatusModal(activeStatusCh);
            }
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
            if (typeof window.__elmoShowToast === "function") {
                const tEps = (lnIndexData && lnIndexData.total_episodes) ? lnIndexData.total_episodes : 96;
                const tNodes = (lnIndexData && Array.isArray(lnIndexData.map_nodes)) ? lnIndexData.map_nodes.length : 29;
                const tChaps = (lnIndexData && lnIndexData.total_chapters) ? lnIndexData.total_chapters : 6;
                window.__elmoShowToast(
                    lnTgmUnlock
                        ? `🔓 Đã bật Mở khóa nhanh (TGM) — toàn bộ ${tEps} Hồi, ${tNodes} địa danh & ${tChaps} Chặng đã giải mã!`
                        : "🔒 Đã bật lại lớp khóa tuần tự chống Spoiler (Relic–Faraday) cho các Hồi chưa đọc!"
                );
            }
        });
    }
    if (lnQuickJumpSelect) {
        lnQuickJumpSelect.addEventListener("change", () => {
            closeLnSettingsDrawer();
            if (lnQuickJumpSelect.value) openLnEpisode(lnQuickJumpSelect.value);
        });
    }

    if (lnCloseMapBtn) lnCloseMapBtn.addEventListener("click", closePipboyMap);
    if (lnMapModal) {
        lnMapModal.addEventListener("click", (e) => {
            if (e.target === lnMapModal) closePipboyMap();
            const regBtn = e.target.closest("[data-map-region]");
            if (regBtn) {
                mapRegion = regBtn.dataset.mapRegion || "commonwealth";
                renderPipboyMap();
                return;
            }
            const chBtn = e.target.closest("[data-map-ch]");
            if (chBtn) {
                mapChapFilter = chBtn.dataset.mapCh || "all";
                if (mapRegion !== "commonwealth") mapRegion = "commonwealth";
                renderPipboyMap();
            }
        });
    }
    if (lnMapOriginBtn) {
        lnMapOriginBtn.addEventListener("click", () => {
            if (lnIndexData && lnIndexData.map_origin) {
                selectedMapNodeId = lnIndexData.map_origin.id;
                renderPipboyMap();
            }
        });
    }
    if (lnMapZoomInBtn) {
        lnMapZoomInBtn.addEventListener("click", () => {
            mapZoom = Math.min(2.2, Math.round((mapZoom + 0.25) * 100) / 100);
            renderPipboyMap();
        });
    }
    if (lnMapZoomOutBtn) {
        lnMapZoomOutBtn.addEventListener("click", () => {
            mapZoom = Math.max(1.0, Math.round((mapZoom - 0.25) * 100) / 100);
            renderPipboyMap();
        });
    }
    if (lnMapModePipBtn) {
        lnMapModePipBtn.addEventListener("click", () => {
            mapVisualMode = "pipboy";
            try { localStorage.setItem(LN_MAP_MODE_KEY, mapVisualMode); } catch (_) {}
            renderPipboyMap();
            if (window.__elmoAch) window.__elmoAch.record("ln_map_mode", "pipboy");
        });
    }
    if (lnMapModeOrigBtn) {
        lnMapModeOrigBtn.addEventListener("click", () => {
            mapVisualMode = "original";
            try { localStorage.setItem(LN_MAP_MODE_KEY, mapVisualMode); } catch (_) {}
            renderPipboyMap();
            if (window.__elmoAch) window.__elmoAch.record("ln_map_mode", "original");
        });
    }
    if (lnMapCalibToggleBtn) {
        lnMapCalibToggleBtn.addEventListener("click", () => {
            mapCalibActive = !mapCalibActive;
            syncMapModeClasses();
        });
    }
    if (lnMapCopyCoordsBtn) {
        lnMapCopyCoordsBtn.addEventListener("click", () => {
            const nodes = (lnIndexData && lnIndexData.map_nodes) ? lnIndexData.map_nodes : [];
            const payload = JSON.stringify(nodes.map((n) => ({ id: n.id, name: n.name, xp: n.xp, yp: n.yp })), null, 2);
            if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
                navigator.clipboard.writeText(payload).then(() => {
                    if (typeof window.__elmoShowToast === "function") window.__elmoShowToast(`📋 Đã copy JSON tọa độ ${nodes.length} điểm mốc Commonwealth vào Clipboard!`);
                }).catch(() => {});
            } else if (typeof window.__elmoShowToast === "function") {
                window.__elmoShowToast("📋 Tọa độ đã in trong Console (F12).");
                console.log(payload);
            }
        });
    }
    if (lnMapResetCoordsBtn) {
        lnMapResetCoordsBtn.addEventListener("click", () => {
            try { localStorage.removeItem(LN_MAP_COORDS_KEY); } catch (_) {}
            const nCnt = (lnIndexData && Array.isArray(lnIndexData.map_nodes)) ? lnIndexData.map_nodes.length : 16;
            if (lnIndexData && Array.isArray(lnIndexData.map_nodes)) {
                lnIndexData.map_nodes.forEach((n) => {
                    if (defaultMapCoords[n.id]) {
                        n.xp = defaultMapCoords[n.id].xp;
                        n.yp = defaultMapCoords[n.id].yp;
                    }
                });
            }
            renderPipboyMap();
            if (typeof window.__elmoShowToast === "function") window.__elmoShowToast(`↺ Đã khôi phục tọa độ mặc định cho ${nCnt} địa danh Commonwealth!`);
        });
    }

    // Kéo thả (Pointer Drag & Drop) trực tiếp trên pin khi bật ⚙ Chỉnh tọa độ!
    if (lnMapStage) {
        lnMapStage.addEventListener("pointerdown", (e) => {
            if (!mapCalibActive || mapRegion !== "commonwealth") return;
            const pin = e.target.closest(".ln-map-pin[data-map-node]");
            if (!pin) return;
            e.preventDefault();
            const nid = pin.dataset.mapNode;
            selectedMapNodeId = nid;
            draggingPin = { pin, nodeId: nid, moved: false };
            pin.classList.add("dragging");
            if (pin.setPointerCapture) {
                try { pin.setPointerCapture(e.pointerId); } catch (_) {}
            }
        });
        lnMapStage.addEventListener("pointermove", (e) => {
            if (!draggingPin) return;
            const rect = lnMapStage.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const xp = Math.max(2, Math.min(98, Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10));
            const yp = Math.max(2, Math.min(98, Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10));
            const nodes = (lnIndexData && lnIndexData.map_nodes) ? lnIndexData.map_nodes : [];
            const target = nodes.find((n) => n.id === draggingPin.nodeId);
            if (target) {
                target.xp = xp;
                target.yp = yp;
                draggingPin.moved = true;
                draggingPin.pin.style.left = `${xp}%`;
                draggingPin.pin.style.top = `${yp}%`;
                updateRouteAndCalibLive();
            }
        });
        const finishPinDrag = () => {
            if (!draggingPin) return;
            const wasMoved = draggingPin.moved;
            draggingPin.pin.classList.remove("dragging");
            draggingPin = null;
            if (wasMoved) {
                saveCustomMapCoords();
                renderPipboyMap();
            }
        };
        lnMapStage.addEventListener("pointerup", finishPinDrag);
        lnMapStage.addEventListener("pointercancel", finishPinDrag);

        lnMapStage.addEventListener("click", (e) => {
            const pin = e.target.closest("[data-map-node]");
            if (pin && !e.ctrlKey) {
                selectedMapNodeId = pin.dataset.mapNode;
                renderPipboyMap();
                if (lnMapDetail) lnMapDetail.scrollTop = 0;
                return;
            }
            // Vẫn hỗ trợ Ctrl+Click nhanh lên ảnh map để đặt lại vị trí mốc đang chọn
            if (e.ctrlKey && mapRegion === "commonwealth") {
                if (!mapCalibActive) {
                    mapCalibActive = true;
                    syncMapModeClasses();
                }
                const rect = lnMapStage.getBoundingClientRect();
                const xp = Math.max(2, Math.min(98, Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10));
                const yp = Math.max(2, Math.min(98, Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10));
                const nodes = (lnIndexData && lnIndexData.map_nodes) ? lnIndexData.map_nodes : [];
                const target = nodes.find((n) => n.id === selectedMapNodeId);
                if (target) {
                    target.xp = xp;
                    target.yp = yp;
                    saveCustomMapCoords();
                    renderPipboyMap();
                }
            }
        });
    }
    if (lnMapDetail) {
        lnMapDetail.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-ln-map-read]");
            if (!btn) return;
            closePipboyMap();
            openLnEpisode(btn.dataset.lnMapRead);
        });
    }

    // Sự kiện Modal Hồ Sơ NPC (#npcModal)
    if (closeNpcModalBtn) closeNpcModalBtn.addEventListener("click", closeNpcModal);
    if (npcModal) {
        npcModal.addEventListener("click", (e) => {
            if (e.target === npcModal) closeNpcModal();
        });
    }
    if (npcModalBody) {
        npcModalBody.addEventListener("click", (e) => {
            const cueBtn = e.target.closest("[data-npc-play-cue]");
            if (cueBtn) {
                let targetCue = cueBtn.dataset.npcPlayCue || "";
                if (cueBtn.dataset.npcPlayPool) {
                    try {
                        const pool = JSON.parse(cueBtn.dataset.npcPlayPool);
                        if (Array.isArray(pool) && pool.length > 1) {
                            const last = cueBtn.dataset.npcLastCue || "";
                            const choices = pool.filter((u) => u !== last);
                            const arr = choices.length ? choices : pool;
                            targetCue = arr[Math.floor(Math.random() * arr.length)];
                            cueBtn.dataset.npcLastCue = targetCue;
                        }
                    } catch (_) {}
                }
                if (typeof window.__elmoPlayCueAudio === "function" && targetCue) {
                    window.__elmoPlayCueAudio(targetCue, cueBtn);
                }
                if (window.__elmoAch) window.__elmoAch.record("ln_holotape");
                return;
            }
            const epBtn = e.target.closest("[data-npc-jump-ep]");
            if (epBtn) {
                closeNpcModal();
                openLnEpisode(epBtn.dataset.npcJumpEp);
                return;
            }
            const lockedNpcEp = e.target.closest("[data-npc-locked-ep]");
            if (lockedNpcEp) {
                openLnEpisode(lockedNpcEp.dataset.npcLockedEp);
            }
        });
    }

    // Sự kiện Modal Trạng Thái Elmo (#lnStatusModal)
    if (closeLnStatusBtn) closeLnStatusBtn.addEventListener("click", closeElmoStatusModal);
    if (lnStatusModal) {
        lnStatusModal.addEventListener("click", (e) => {
            if (e.target === lnStatusModal) closeElmoStatusModal();
        });
    }
    if (lnStatusTabs) {
        lnStatusTabs.addEventListener("click", (e) => {
            const t = e.target.closest("[data-status-ch]");
            if (t) renderElmoStatusModal(t.dataset.statusCh);
        });
    }
    if (lnStatusBody) {
        lnStatusBody.addEventListener("click", (e) => {
            const chip = e.target.closest("[data-status-doll], [data-status-npc]");
            if (!chip) return;
            const did = chip.dataset.statusDoll || "";
            const nkey = chip.dataset.statusNpc || "";
            if (did && typeof window.__elmoOpenDollById === "function") {
                closeElmoStatusModal();
                window.__elmoOpenDollById(did);
            } else if (nkey) {
                closeElmoStatusModal();
                openNpcModal(nkey);
            }
        });
    }

    function closeWattzLightbox() {
        if (lnWattzLightbox) lnWattzLightbox.classList.remove("open");
    }
    if (lnWattzLbCloseBtn) lnWattzLbCloseBtn.addEventListener("click", closeWattzLightbox);
    if (lnWattzLightbox) {
        lnWattzLightbox.addEventListener("click", (e) => {
            if (e.target === lnWattzLightbox) closeWattzLightbox();
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (lnWattzLightbox && lnWattzLightbox.classList.contains("open")) { closeWattzLightbox(); return; }
        const pipMod = document.getElementById("pipRadioModal");
        if (pipMod && pipMod.classList.contains("open")) return;
        if (lnMapModal && lnMapModal.classList.contains("open")) { closePipboyMap(); return; }
        const overIds = ["pullPlannerModal", "historyModal", "saveCodeModal", "achievementModal"];
        if (overIds.some((id) => { const m = document.getElementById(id); return m && m.classList.contains("open"); })) return;
        if (npcModal && npcModal.classList.contains("open")) { closeNpcModal(); return; }
        if (lnStatusModal && lnStatusModal.classList.contains("open")) { closeElmoStatusModal(); }
    });

    if (lnChaptersList) {
        lnChaptersList.addEventListener("click", (e) => {
            const exTab = e.target.closest("[data-ln-ex-branch]");
            if (exTab) {
                const nextBr = exTab.dataset.lnExBranch || "ex1";
                if (nextBr !== activeExBranch) {
                    activeExBranch = nextBr;
                    if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
                    renderLnLobby();
                }
                return;
            }
            const tBtn = e.target.closest("[data-ln-toggle-ch]");
            if (tBtn) {
                const cid = tBtn.dataset.lnToggleCh;
                expandedChapters[cid] = !expandedChapters[cid];
                renderLnLobby();
                return;
            }
            const lockedChBtn = e.target.closest("[data-ln-locked-ch]");
            if (lockedChBtn) {
                const chCode = lockedChBtn.dataset.lnLockedCh || "Chặng này";
                const prevCode = lockedChBtn.dataset.lnPrevCode || "Hồi trước";
                if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("filter");
                if (typeof window.__elmoShowToast === "function") {
                    window.__elmoShowToast(`🔒 ${chCode} đang bị khóa nhiễu sóng Relic–Faraday! Hãy hoàn thành ${prevCode} để giải mã (hoặc bật 🔓 Mở nhanh TGM).`);
                }
                return;
            }
            const lockedEpBtn = e.target.closest("[data-ln-locked-ep]");
            if (lockedEpBtn) {
                openLnEpisode(lockedEpBtn.dataset.lnLockedEp);
                return;
            }
            const epBtn = e.target.closest("[data-ln-read-ep]");
            if (epBtn) openLnEpisode(epBtn.dataset.lnReadEp);
        });
    }

    if (lnBackLobbyBtn) lnBackLobbyBtn.addEventListener("click", () => { closeLnSettingsDrawer(); backToLnLobby(); });
    if (lnBackLobbyBtnFoot) lnBackLobbyBtnFoot.addEventListener("click", () => { closeLnSettingsDrawer(); backToLnLobby(); });
    if (lnCalmToggleBtn) {
        lnCalmToggleBtn.addEventListener("click", () => {
            if (window.__elmoReaderCore) window.__elmoReaderCore.toggleCalm();
        });
    }
    if (lnLineHeightBtn) {
        lnLineHeightBtn.addEventListener("click", () => {
            if (window.__elmoReaderCore) window.__elmoReaderCore.cycleLineHeight();
        });
    }
    if (lnResetScrollBtn) {
        lnResetScrollBtn.addEventListener("click", () => {
            closeLnSettingsDrawer();
            if (window.__elmoReaderCore) window.__elmoReaderCore.resetCurrentScroll(lnReaderTopBar);
        });
    }
    if (lnSceneBgmToggleBtn) {
        lnSceneBgmToggleBtn.addEventListener("click", () => {
            sceneBgmEnabled = !sceneBgmEnabled;
            try { localStorage.setItem(LN_SCENE_BGM_KEY, sceneBgmEnabled ? "1" : "0"); } catch (_) {}
            syncSceneBgmToggleUi();
            if (sceneBgmEnabled) {
                applyEpisodeSceneBgm(activeLnEp, { userReEnabled: true });
            } else {
                if (typeof window.__elmoSetSceneBgm === "function") window.__elmoSetSceneBgm(null);
            }
            if (typeof window.__elmoShowToast === "function") {
                window.__elmoShowToast(sceneBgmEnabled
                    ? `🎵 Đã bật nhạc nền theo cảnh${activeLnEp && activeLnEp.bgm && activeLnEp.bgm.label ? `: ${activeLnEp.bgm.label}` : ""}`
                    : "📻 Đã tắt Nhạc theo cảnh — phát xuyên suốt nhạc Pip-Radio / BGM chung");
            }
        });
    }
    if (lnFontDecBtn) {
        lnFontDecBtn.addEventListener("click", () => {
            const cur = syncLnFontLabel();
            const nxt = Math.max(13, cur - 1);
            try { localStorage.setItem(FONT_KEY, String(nxt)); } catch (_) {}
            syncLnFontLabel();
            if (window.__elmoAch) window.__elmoAch.record("font_adjust");
        });
    }
    if (lnFontIncBtn) {
        lnFontIncBtn.addEventListener("click", () => {
            const cur = syncLnFontLabel();
            const nxt = Math.min(21, cur + 1);
            try { localStorage.setItem(FONT_KEY, String(nxt)); } catch (_) {}
            syncLnFontLabel();
            if (window.__elmoAch) window.__elmoAch.record("font_adjust");
        });
    }
    [lnPrevEpBtn, lnPrevEpBtnFoot, lnNextEpBtn, lnNextEpBtnFoot].forEach((b) => {
        if (!b) return;
        b.addEventListener("click", () => {
            const tid = b.dataset.lnTargetEp;
            if (tid) openLnEpisode(tid);
        });
    });

    const WATTZ_DORO_KEY = "elmo_wattz_doro_caught_v1";
    let wattzDoroChaseActive = false;

    function isWattzDoroCaught() {
        try { return localStorage.getItem(WATTZ_DORO_KEY) === "1"; } catch (_) { return false; }
    }

    function applyWattz01CardMode(cardEl, mode) {
        if (!cardEl) return;
        const isClean = mode === "clean";
        const nextImg = isClean ? (cardEl.dataset.wattzCleanImg || "assets/ln/wattz_dossier/wattz_01_no_doro.webp") : (cardEl.dataset.wattzOrigImg || "assets/ln/wattz_dossier/wattz_01_pit.webp");
        const nextCap = isClean ? (cardEl.dataset.wattzCleanCap || "") : (cardEl.dataset.wattzOrigCap || "");
        cardEl.dataset.wattzDoroMode = isClean ? "clean" : "orig";
        cardEl.dataset.wattzImg = nextImg;
        cardEl.dataset.wattzCap = nextCap;
        const thumbImg = cardEl.querySelector("img");
        if (thumbImg) {
            thumbImg.src = nextImg;
            thumbImg.alt = nextCap;
        }
        const capSpan = cardEl.querySelector(".ln-wattz-cap");
        if (capSpan) capSpan.textContent = nextCap;
        const wrap = cardEl.closest("[data-wattz-doro-wrap]");
        const recallBtn = wrap ? wrap.querySelector("[data-wattz-doro-recall]") : null;
        if (recallBtn && isWattzDoroCaught()) {
            recallBtn.style.display = "";
            recallBtn.textContent = isClean ? "↺ Gọi lại Doro" : "✨ Ẩn Doro";
        }
    }

    function spawnWattzFloatReward(cx, cy, label) {
        const el = document.createElement("div");
        el.className = "ln-wattz-float-reward";
        el.style.left = `${Math.round(cx)}px`;
        el.style.top = `${Math.round(cy)}px`;
        el.textContent = label;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1350);
    }

    function playWattzDoroChirp() {
        try {
            const cfg = (typeof window.__elmoGetAudioConfig === "function") ? window.__elmoGetAudioConfig() : { enabled: true, volume: 0.45 };
            if (!cfg || !cfg.enabled || cfg.volume <= 0) return;
            const a = new Audio("assets/sfx/doro_chirp.mp3");
            a.volume = Math.max(0.1, Math.min(1, Number(cfg.volume || 0.45) * 1.15));
            a.play().catch(() => {});
        } catch (_) {}
    }

    function launchWattzDoroEscape(cardEl) {
        if (wattzDoroChaseActive || isWattzDoroCaught()) return;
        wattzDoroChaseActive = true;
        playWattzDoroChirp();

        const claimReward = (cx, cy, viaDrop) => {
            if (isWattzDoroCaught()) return;
            try { localStorage.setItem(WATTZ_DORO_KEY, "1"); } catch (_) {}
            wattzDoroChaseActive = false;
            if (typeof window.__elmoAddRedundantPieces === "function") {
                window.__elmoAddRedundantPieces(10);
            } else if (typeof window.__elmoGrantAchReward === "function") {
                window.__elmoGrantAchReward({ cores: 10 });
            }
            applyWattz01CardMode(cardEl, "clean");
            spawnWattzFloatReward(cx, cy, "🎀 +10 Mảnh Tái Cấu Trúc!");
            if (typeof window.__elmoPlayLunchboxSfx === "function") {
                window.__elmoPlayLunchboxSfx("lb_collect");
            } else if (typeof window.__elmoPlaySfx === "function") {
                window.__elmoPlaySfx("gfl2");
            }
            if (typeof window.__elmoShowToast === "function") {
                window.__elmoShowToast(
                    viaDrop
                        ? "✨ Đã nhặt viên Mảnh Doro làm rớt! +10 Mảnh Tái Cấu Trúc đã cộng vào ví Gacha!"
                        : "🎀 Bắt dính vị khách hồng Wattz! +10 Mảnh Tái Cấu Trúc đã cộng vào ví Gacha!"
                );
            }
        };

        const runner = document.createElement("div");
        runner.className = "ln-wattz-doro-runner";
        runner.id = "lnWattzDoroRunner";
        runner.title = "Bấm bắt lấy Doro để nhận +10 Mảnh Tái Cấu Trúc!";
        runner.innerHTML = `
            <span class="ln-wattz-doro-bubble">Doro?!</span>
            <img class="ln-wattz-doro-sprite" src="assets/chibis/doll_doro.webp" alt="Doro" decoding="async">
        `;

        let handled = false;
        const escapeTimer = setTimeout(() => {
            if (handled) return;
            if (runner.isConnected) runner.remove();
            if (isWattzDoroCaught()) { wattzDoroChaseActive = false; return; }
            const drop = document.createElement("button");
            drop.type = "button";
            drop.className = "ln-wattz-piece-drop";
            drop.id = "lnWattzPieceDrop";
            drop.innerHTML = `
                <img src="assets/icons/icon_piece.png" alt="Mảnh Tái Cấu Trúc" decoding="async">
                <span>✨ Doro chạy mất nhưng làm rớt +10 Mảnh! Bấm để nhặt</span>
            `;
            drop.addEventListener("click", (ev) => {
                ev.stopPropagation();
                if (handled) return;
                handled = true;
                const r = drop.getBoundingClientRect();
                drop.remove();
                claimReward(r.left + r.width / 2, r.top, true);
            });
            document.body.appendChild(drop);
        }, 4850);

        runner.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (handled) return;
            handled = true;
            clearTimeout(escapeTimer);
            const r = runner.getBoundingClientRect();
            runner.remove();
            claimReward(r.left + r.width / 2, r.top, false);
        });

        document.body.appendChild(runner);
    }

    if (lnReaderBody) {
        lnReaderBody.addEventListener("click", (e) => {
            const recallBtn = e.target.closest("[data-wattz-doro-recall]");
            if (recallBtn) {
                e.stopPropagation();
                const wrap = recallBtn.closest("[data-wattz-doro-wrap]");
                const card = wrap ? wrap.querySelector("[data-wattz-doro-card]") : null;
                if (card) {
                    const nextMode = card.dataset.wattzDoroMode === "orig" ? "clean" : "orig";
                    applyWattz01CardMode(card, nextMode);
                }
                return;
            }
            const wCard = e.target.closest("[data-wattz-img]");
            if (wCard && lnWattzLightbox && lnWattzLbImg) {
                if (wCard.dataset.wattzDoroCard === "1" && !isWattzDoroCaught()) {
                    applyWattz01CardMode(wCard, "clean");
                    launchWattzDoroEscape(wCard);
                }
                lnWattzLbImg.src = wCard.dataset.wattzImg || "";
                lnWattzLbImg.alt = wCard.dataset.wattzCap || "Ảnh thực địa POL-03 Wattz";
                if (lnWattzLbCap) lnWattzLbCap.textContent = wCard.dataset.wattzCap || "";
                lnWattzLightbox.classList.add("open");
                return;
            }
            const loreBtn = e.target.closest(".lore-link");
            if (loreBtn && window.__elmoReaderCore) {
                e.stopPropagation();
                window.__elmoReaderCore.openLorePopover(loreBtn);
                return;
            }
            const hudMapBtn = e.target.closest("[data-ln-hud-map]");
            if (hudMapBtn) {
                openPipboyMap(hudMapBtn.dataset.lnHudMap || "");
                return;
            }
            const stBtn = e.target.closest("[data-ln-open-status]");
            if (stBtn) {
                openElmoStatusModal(stBtn.dataset.lnOpenStatus);
                return;
            }
            const playBtn = e.target.closest("[data-ln-play-cue]");
            if (playBtn) {
                if (typeof window.__elmoPlayCueAudio === "function") {
                    window.__elmoPlayCueAudio(playBtn.dataset.lnPlayCue, playBtn);
                }
                if (window.__elmoAch) window.__elmoAch.record("ln_holotape");
                return;
            }
            const compBtn = e.target.closest("[data-ln-comp-key]");
            if (compBtn) {
                const did = compBtn.dataset.lnCompDoll || "";
                const nKey = compBtn.dataset.lnCompKey || "";
                if (did && typeof window.__elmoOpenDollById === "function") {
                    window.__elmoOpenDollById(did);
                    return;
                }
                if (nKey && lnIndexData && lnIndexData.npc_profiles && lnIndexData.npc_profiles[nKey]) {
                    openNpcModal(nKey);
                    return;
                }
                const cFile = compBtn.dataset.lnCompCue || "";
                const cOk = compBtn.dataset.lnCompCueOk === "1";
                if (cFile && cOk && typeof window.__elmoPlayCueAudio === "function") {
                    window.__elmoPlayCueAudio(cFile, compBtn);
                }
            }
        });
    }

    // Bridge mở thẳng Hồ Sơ NPC & Hồi Chính Truyện LN từ Lore Popover và Dải "Đọc Tiếp & Mới Nhất"
    window.__elmoOpenNpcModal = async function (npcKey) {
        if (!lnIndexData) await loadLnIndex();
        if (npcKey) openNpcModal(npcKey);
    };
    window.__elmoLoadLnIndex = loadLnIndex;
    window.__elmoOpenLnEpisode = async function (epId, allowLatestFallback) {
        const storyTabBtn = document.querySelector('.main-tab-btn[data-tab="story"]');
        if (storyTabBtn && !storyTabBtn.classList.contains("active")) {
            storyTabBtn.click();
        }
        const lnSeriesBtn = document.getElementById("storySeriesMainLnBtn");
        if (lnSeriesBtn && !lnSeriesBtn.classList.contains("active")) {
            lnSeriesBtn.click();
        }
        if (!lnLoaded) {
            lnLoaded = true;
            await loadLnIndex();
            if (lnIndexData) renderLnLobby();
        } else if (!lnIndexData) {
            await loadLnIndex();
            if (lnIndexData) renderLnLobby();
        }
        let targetId = epId;
        if (!targetId && lnIndexData && Array.isArray(lnIndexData.episodes_order) && lnIndexData.episodes_order.length) {
            // Ưu tiên Hồi mới nhất (bỏ qua Side-Ops 4.X để nhảy đúng Hồi EX mới nhất của Chương 4)
            const revOrder = lnIndexData.episodes_order.slice().reverse();
            const mainLatest = revOrder.find((eid) => {
                const m = findEpSummary(eid);
                return m && !m.is_side_ops;
            });
            targetId = mainLatest || lnIndexData.episodes_order[lnIndexData.episodes_order.length - 1];
        }
        if (targetId && allowLatestFallback && !isEpisodeUnlocked(targetId)) {
            const tMeta = findEpSummary(targetId);
            if (tMeta && tMeta.ex_branch) {
                activeExBranch = tMeta.ex_branch;
                expandedChapters.ch4 = true;
                renderLnLobby();
            }
            // Nếu Hồi mới nhất đang bị khóa chống Spoiler, báo nhẹ & mở Sảnh LN cho người dùng chọn bật TGM hoặc đọc tiếp
            openLnEpisode(targetId);
            return;
        }
        if (targetId) await openLnEpisode(targetId);
    };

    // Hook kích hoạt khi người dùng bấm sang "📖 Chính Truyện Light Novel"
    window.__elmoOnLnSeriesActivated = async function () {
        if (!lnLoaded) {
            lnLoaded = true;
            const idx = await loadLnIndex();
            if (!idx) {
                if (lnChaptersList) {
                    lnChaptersList.innerHTML = `<div class="empty-state"><h3>Chưa nạp được mục lục Chính Truyện</h3><p>Hãy kiểm tra thư mục dữ liệu <code>ln_index</code> của Chính Truyện.</p></div>`;
                }
                return;
            }
            renderLnLobby();
        } else if (activeLnEp && !lnReaderView.classList.contains("hidden")) {
            applyEpisodeSceneBgm(activeLnEp);
            if (window.__elmoReaderCore) {
                window.__elmoReaderCore.setActiveReader({
                    kind: "ln",
                    id: activeLnEp.id,
                    code: activeLnEp.code,
                    title: activeLnEp.title,
                    bodyEl: lnReaderBody,
                    theme: detectLnProgressTheme(activeLnEp),
                });
            }
        }
        updateScrollProgress();
    };
    window.__elmoOnLnSeriesDeactivated = function () {
        releaseLnVideos();
        if (typeof window.__elmoSetSceneBgm === "function") window.__elmoSetSceneBgm(null, "", { crossfade: true });
        if (typeof window.__elmoStopCueAudio === "function") window.__elmoStopCueAudio(true);
        if (window.__elmoReaderCore) {
            window.__elmoReaderCore.closeLorePopover();
            window.__elmoReaderCore.clearActiveReader("ln");
        } else if (lnScrollProgressBar) {
            lnScrollProgressBar.classList.remove("visible");
        }
    };
})();
