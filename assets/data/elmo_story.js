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
    const storyEpList = document.getElementById("storyEpList");

    const storyReaderTopBar = document.getElementById("storyReaderTopBar");
    const storyReaderLabel = document.getElementById("storyReaderLabel");
    const storyReaderBody = document.getElementById("storyReaderBody");
    const storyBackLobbyBtn = document.getElementById("storyBackLobbyBtn");
    const storyBackLobbyBtnFoot = document.getElementById("storyBackLobbyBtnFoot");
    const storyFontDecBtn = document.getElementById("storyFontDecBtn");
    const storyFontIncBtn = document.getElementById("storyFontIncBtn");
    const storyFontVal = document.getElementById("storyFontVal");
    const storyPrevEpBtn = document.getElementById("storyPrevEpBtn");
    const storyNextEpBtn = document.getElementById("storyNextEpBtn");
    const storyPrevEpBtnFoot = document.getElementById("storyPrevEpBtnFoot");
    const storyNextEpBtnFoot = document.getElementById("storyNextEpBtnFoot");

    const FONT_KEY = "elmo_story_fontsize_v1";
    let storyFontSize = 16;
    try {
        const savedFs = parseInt(localStorage.getItem(FONT_KEY) || "16", 10);
        if (!Number.isNaN(savedFs) && savedFs >= 13 && savedFs <= 21) storyFontSize = savedFs;
    } catch (_) {}

    let storyIndexData = null;
    const episodeCache = {};
    const pendingEpisodeResolvers = {};
    let activeSeason = 1; // Mặc định mở Mùa 1 cho gọn gàng & dễ duyệt
    let filterCastKey = "";
    let searchQuery = "";
    let activeEpisodeId = "";
    let storyLoaded = false;

    // Hook nạp động từng tập rời (ep_01.js .. ep_37.js + EX) — chạy mượt toàn bộ tập cả offline file:// lẫn online!
    window.__elmoRegisterEpisode = function (epId, data) {
        if (!epId || !data) return;
        episodeCache[epId] = data;
        const resolvers = pendingEpisodeResolvers[epId];
        if (Array.isArray(resolvers) && resolvers.length) {
            delete pendingEpisodeResolvers[epId];
            resolvers.forEach((fn) => { try { fn(data); } catch (_) {} });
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
        const sCnt = storyIndexData.regular_seasons || (storyIndexData.seasons || []).filter((s) => Number(s.id) !== 99).length || 1;
        const exTail = exEp ? " + EX" : "";
        if (tabStoryPill) tabStoryPill.textContent = `${sCnt} Mùa · ${regEp} Tập${exTail}`;
        if (storySeriesGunfactBtn) {
            storySeriesGunfactBtn.textContent = `🔧 Elmo Gun Fact (${sCnt} Mùa · ${regEp}${exEp ? "+EX" : ""})`;
            storySeriesGunfactBtn.title = `Ngoại Truyện: Elmo Gun Fact (${sCnt} Mùa · ${regEp} Tập${exTail})`;
        }
    }

    async function loadStoryIndex() {
        if (storyIndexData) return storyIndexData;
        try {
            const resp = await fetch("assets/story/story_index.json", { cache: "no-cache" });
            if (resp.ok) {
                storyIndexData = await resp.json();
                syncStoryCountsUI();
                return storyIndexData;
            }
        } catch (_) {}
        if (window.__ELMO_STORY_FALLBACK && window.__ELMO_STORY_FALLBACK.index) {
            storyIndexData = window.__ELMO_STORY_FALLBACK.index;
            syncStoryCountsUI();
            return storyIndexData;
        }
        return null;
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
        storyCastStrip.innerHTML = cast.map((c, idx) => {
            const isFilt = c.key === filterCastKey;
            const delay = ((idx % 8) * 0.28).toFixed(2);
            const tip = c.doll_id
                ? `${c.name} — Bấm mở thẳng Hồ Sơ Nhân Vật`
                : `${c.name} — Kỹ sư tàu MBV Elmo`;
            return `
                <button type="button" class="story-chibi-pill ${isFilt ? "filtered" : ""}" data-cast-key="${esc(c.key)}" data-cast-doll-id="${esc(c.doll_id || "")}" title="${esc(tip)}">
                    <div class="story-chibi-ava">
                        ${c.chibi_url
                            ? `<img class="idle-anim" style="animation-delay:${delay}s" src="${esc(c.chibi_url)}" alt="${esc(c.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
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
                    storySeasonBanner.style.display = "flex";
                    storySeasonBanner.style.setProperty("--s-accent", "#fbbf24");
                    if (storySeasonBannerTitle) storySeasonBannerTitle.textContent = `Toàn Bộ ${regS} Mùa Ngoại Truyện Elmo Gun Fact + ★ Tập EX`;
                    if (storySeasonBannerMeta) storySeasonBannerMeta.textContent = `${allEps.length} tập · #1–#${storyIndexData.total_weapons || 291}`;
                }
            }
        }

        if (!shown.length) {
            storyEpList.innerHTML = `<div class="empty-state"><h3>Không tìm thấy tập nào khớp điều kiện</h3><p>Hãy thử đổi từ khóa hoặc bấm "Xóa lọc" để xem lại toàn bộ 36 tập Elmo Gun Fact.</p></div>`;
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
            const badgeTxt = isEx ? "★ TẬP EX · GRAND FINALE" : `${esc(ep.season_short || "Mùa 1")} &middot; TẬP ${esc(ep.number)}`;
            const coverTip = isEx ? "Bấm để đọc ★ Tập EX (Grand Finale)" : `Bấm để đọc Tập ${ep.number}`;

            return `
                <article class="story-ep-card" style="--ep-accent:${esc(ep.accent || "#ff6b2b")}">
                    <div class="story-ep-cover" data-read-ep="${esc(ep.id)}" title="${esc(coverTip)}">
                        <div class="story-ep-cover-img" style="background-image:url('${esc(ep.cover_bg || "assets/story/covers/ep_01.jpg")}')"></div>
                        <div class="story-ep-cover-scrim"></div>
                        <span class="story-ep-num-badge">${badgeTxt}</span>
                        <span class="story-ep-cover-watermark">${esc(ep.number)}</span>
                    </div>
                    <div class="story-ep-info">
                        <span class="story-ep-kicker">${esc(ep.tag)}</span>
                        <h3 class="story-ep-title ${themeCls}" data-read-ep="${esc(ep.id)}">${titleInner}</h3>
                        <p class="story-ep-summary">${esc(ep.summary)}</p>
                        <div class="story-ep-bottom">
                            <div class="story-ep-cast-row">
                                <div class="story-ep-chibis">${chibisHtml}</div>
                                <span class="story-ep-stat-pill">${ep.weapon_count} khẩu súng &middot; ${ep.dialogue_count} đoạn thoại</span>
                            </div>
                            <button type="button" class="story-read-cta" data-read-ep="${esc(ep.id)}">▶ ĐỌC TẬP</button>
                        </div>
                    </div>
                </article>
            `;
        }).join("");
    }

    async function openEpisodeReader(epId) {
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        const ep = await loadEpisodeJson(epId);
        if (!ep) {
            if (typeof window.__elmoShowToast === "function") {
                window.__elmoShowToast("⚠️ Tập 04–36 tải rời qua fetch() để nhẹ trang — hãy mở trên GitHub Pages hoặc chạy server cục bộ (python -m http.server)!");
            }
            return;
        }
        activeEpisodeId = ep.id;
        if (window.__elmoAch) window.__elmoAch.record("gunfact_read", ep.id);
        const allEps = (storyIndexData && storyIndexData.episodes) ? storyIndexData.episodes : [];
        const curIdx = allEps.findIndex((x) => x.id === ep.id);
        const prevEp = curIdx > 0 ? allEps[curIdx - 1] : null;
        const nextEp = curIdx >= 0 && curIdx < allEps.length - 1 ? allEps[curIdx + 1] : null;

        if (storyReaderTopBar) storyReaderTopBar.style.setProperty("--ep-accent", ep.accent || "#ff6b2b");
        if (storyReaderBody) storyReaderBody.style.setProperty("--ep-accent", ep.accent || "#ff6b2b");
        if (storyReaderLabel) {
            const isEx = Boolean(ep.is_ex || ep.number === "EX");
            const sPrefix = isEx ? "★ Tập EX" : `${ep.season_short ? `${ep.season_short} · ` : ""}Tập ${ep.number}`;
            storyReaderLabel.textContent = `${sPrefix} — ${ep.title}`;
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
        const blocksHtml = (ep.blocks || []).map((b, bIdx) => {
            if (b.type === "scene") {
                return `<h3 class="story-scene-div">${esc(b.title)}</h3>`;
            }
            if (b.type === "narration") {
                const body = b.text_html || esc(b.text || "");
                return `<p class="story-narration">${body}</p>`;
            }
            if (b.type === "note") {
                const body = b.text_html || esc(b.text || "");
                return `
                    <div class="story-note-card">
                        <div class="story-note-lbl">${esc(b.label || "GHI CHÚ")}</div>
                        <div>${body}</div>
                    </div>
                `;
            }
            if (b.type === "weapon") {
                const specId = `storySpec_${ep.id}_${bIdx}`;
                const specsHtml = (b.specs_html && b.specs_html.length)
                    ? b.specs_html.map((sp) => `<p>${sp}</p>`).join("")
                    : (b.specs || []).map((sp) => `<p>${esc(sp)}</p>`).join("");
                const tdollChip = b.tdoll_name ? ` &middot; ${esc(b.tdoll_name)}${b.tdoll_version ? ` (${esc(b.tdoll_version)})` : ""}` : "";
                return `
                    <div class="story-weapon-card">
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
                const uni = b.universe || "gfl2";
                const tagCls = uni === "nikke" ? "nikke" : (uni === "gfl1" ? "gfl1" : "gfl2");
                const tagTxt = uni === "nikke" ? "NIKKE" : (b.speaker_key === "mayling shen" ? "Elmo Engineer" : (b.speaker_key === "persica" ? "16Lab" : (uni === "gfl1" ? "GFL1" : "GFL2")));
                const initials = (b.speaker_label || "EL").slice(0, 2).toUpperCase();
                const delay = ((turnIdx++) * 0.38).toFixed(2);
                const greetId = `storyGreet_${ep.id}_${bIdx}`;
                const gVi = b.greeting_quote_vi || `${b.speaker_label} chào Chỉ huy!`;
                const gEn = b.greeting_quote_en || gVi;
                const gVoice = b.greeting_voice_url || "";
                const avaHtml = b.chibi_url
                    ? `<img class="chibi-img idle-anim" style="animation-delay:${delay}s" src="${esc(b.chibi_url)}" alt="${esc(b.speaker_label)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
                    : `<span class="chibi-monogram">${esc(initials)}</span>`;
                const linesArr = (b.lines_html && b.lines_html.length)
                    ? b.lines_html.map((ln) => `<p>${ln}</p>`).join("")
                    : (b.lines || []).map((ln) => `<p>${esc(ln)}</p>`).join("");
                return `
                    <div class="chat-card story-chat-card" data-universe="${esc(uni)}">
                        <div class="chibi-avatar-box greetable-chibi"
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

        const heroThemeCls = ep.title_theme ? `ep-theme-${esc(ep.title_theme)}` : "";
        const heroTitleInner = ep.title_html || esc(ep.title);
        const heroPrefix = (ep.is_ex || ep.number === "EX") ? "★ Tập EX" : `Tập ${esc(ep.number)}`;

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
            ${blocksHtml}
        `;

        storyLobbyView.classList.add("hidden");
        storyReaderView.classList.remove("hidden");
        requestAnimationFrame(() => {
            if (storyReaderTopBar) {
                storyReaderTopBar.scrollIntoView({ behavior: "smooth", block: "start" });
            } else {
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        });
        if (typeof window.__elmoPlaySfx === "function") window.__elmoPlaySfx("gfl2");
    }

    function backToStoryLobby() {
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio();
        storyReaderView.classList.add("hidden");
        storyLobbyView.classList.remove("hidden");
        requestAnimationFrame(() => {
            if (storyShell) storyShell.scrollIntoView({ behavior: "smooth", block: "start" });
            else window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // Series switcher (Ngoại Truyện Gun Fact <-> Chính Truyện Light Novel 3 Chương · 39 Hồi)
    storySeriesBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("tab");
            const s = btn.dataset.storySeries;
            storySeriesBtns.forEach((b) => b.classList.toggle("active", b === btn));
            if (storyReaderView && !storyReaderView.classList.contains("hidden")) {
                storyReaderView.classList.add("hidden");
                storyLobbyView.classList.remove("hidden");
            }
            if (storyGunfactArchive) storyGunfactArchive.style.display = s === "gunfact" ? "flex" : "none";
            if (storyMainLnArea) storyMainLnArea.style.display = s === "mainln" ? "block" : "none";
            if (s === "mainln") {
                if (typeof window.__elmoOnLnSeriesActivated === "function") window.__elmoOnLnSeriesActivated();
            } else {
                if (typeof window.__elmoOnLnSeriesDeactivated === "function") window.__elmoOnLnSeriesDeactivated();
            }
        });
    });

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
            const readTrigger = e.target.closest("[data-read-ep]");
            if (readTrigger) {
                openEpisodeReader(readTrigger.dataset.readEp);
            }
        });
    }

    // Reader controls, inline weapon spec toggles & dialogue Chibi Greeting interaction
    if (storyBackLobbyBtn) storyBackLobbyBtn.addEventListener("click", backToStoryLobby);
    if (storyBackLobbyBtnFoot) storyBackLobbyBtnFoot.addEventListener("click", backToStoryLobby);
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
        if (storyLoaded) return;
        storyLoaded = true;
        const idx = await loadStoryIndex();
        if (!idx) {
            storyEpList.innerHTML = `<div class="empty-state"><h3>Không nạp được mục lục Truyện</h3><p>Hãy kiểm tra thư mục <code>assets/story/</code> hoặc mở qua server cục bộ / GitHub Pages.</p></div>`;
            return;
        }
        populateFilterSelect();
        renderSeasonBar();
        renderCastStrip();
        renderEpisodeCards();
    };

    // Cầu nối Liên kết chéo từ Hồ sơ Vũ khí (#detailModal) -> Nhảy thẳng sang đúng Tập Ngoại Truyện Gun Fact!
    window.__elmoOpenGunFactEpisode = async function (epId) {
        if (!epId) return;
        const storyTabBtn = document.querySelector('.main-tab-btn[data-tab="story"]');
        if (storyTabBtn && !storyTabBtn.classList.contains("active")) {
            storyTabBtn.click();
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
            }
        }
        await openEpisodeReader(epId);
    };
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
    const lnChaptersList = document.getElementById("lnChaptersList");

    const lnReaderTopBar = document.getElementById("lnReaderTopBar");
    const lnQuickJumpSelect = document.getElementById("lnQuickJumpSelect");
    const lnReaderLabel = document.getElementById("lnReaderLabel");
    const lnReaderBody = document.getElementById("lnReaderBody");
    const lnReaderMapBtn = document.getElementById("lnReaderMapBtn");
    const lnReaderStatusBtn = document.getElementById("lnReaderStatusBtn");
    const lnSceneBgmToggleBtn = document.getElementById("lnSceneBgmToggleBtn");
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

    const storyShell = document.getElementById("storyShell");
    const storyViewEl = document.getElementById("storyView");

    // Đưa mọi Modal & thanh tiến độ cố định ra trực tiếp dưới <body> tránh bị .shell (backdrop-filter) kẹp position:fixed
    [lnScrollProgressBar, lnMapModal, npcModal, lnStatusModal].forEach((el) => {
        if (el && el.parentElement !== document.body) {
            document.body.appendChild(el);
        }
    });

    const LN_READ_KEY = "elmo_ln_read_v1";
    const LN_LAST_KEY = "elmo_ln_last_ep_v1";
    const LN_SCENE_BGM_KEY = "elmo_ln_scene_bgm_v1";
    const LN_MAP_MODE_KEY = "elmo_ln_map_mode_v1";
    const LN_MAP_COORDS_KEY = "elmo_ln_map_coords_v1";
    const FONT_KEY = "elmo_story_fontsize_v1";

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
    let mapChapFilter = "all"; // "all" | "0" | "1" | "2"
    let mapZoom = 1.0;
    let mapCalibActive = false;
    let activeStatusCh = "0";
    let draggingPin = null;
    const expandedChapters = { ch0: true, ch1: false, ch2: false };

    let readSet = new Set();
    let lastEpId = "";
    let sceneBgmEnabled = true;
    try {
        const rawRead = JSON.parse(localStorage.getItem(LN_READ_KEY) || "[]");
        if (Array.isArray(rawRead)) readSet = new Set(rawRead);
        lastEpId = localStorage.getItem(LN_LAST_KEY) || "";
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

    function saveLnProgress() {
        try {
            localStorage.setItem(LN_READ_KEY, JSON.stringify(Array.from(readSet)));
            if (lastEpId) localStorage.setItem(LN_LAST_KEY, lastEpId);
        } catch (_) {}
    }

    function saveCustomMapCoords() {
        if (!lnIndexData || !Array.isArray(lnIndexData.map_nodes)) return;
        const out = {};
        lnIndexData.map_nodes.forEach((n) => { out[n.id] = { xp: n.xp, yp: n.yp }; });
        try { localStorage.setItem(LN_MAP_COORDS_KEY, JSON.stringify(out)); } catch (_) {}
    }

    function applySavedMapCoords(idx) {
        if (!idx || !Array.isArray(idx.map_nodes)) return;
        defaultMapCoords = {};
        idx.map_nodes.forEach((n) => { defaultMapCoords[n.id] = { xp: n.xp, yp: n.yp }; });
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
    }
    syncSceneBgmToggleUi();

    // Thanh tiến độ đọc dính đỉnh màn hình
    function updateScrollProgress() {
        if (!lnScrollProgressBar || !lnScrollProgressFill) return;
        const isStoryVisible = storyViewEl && !storyViewEl.classList.contains("hidden");
        const isLnActive = lnArea && lnArea.style.display !== "none";
        const isReaderOpen = lnReaderView && !lnReaderView.classList.contains("hidden") && Boolean(activeLnEp);
        if (!isStoryVisible || !isLnActive || !isReaderOpen || !lnReaderBody) {
            lnScrollProgressBar.classList.remove("visible");
            lnScrollProgressFill.style.width = "0%";
            return;
        }
        lnScrollProgressBar.classList.add("visible");
        const rect = lnReaderBody.getBoundingClientRect();
        const totalScrollable = Math.max(1, lnReaderBody.offsetHeight - window.innerHeight * 0.65);
        const passed = Math.max(0, -rect.top + window.innerHeight * 0.15);
        const pct = Math.max(0, Math.min(100, Math.round((passed / totalScrollable) * 100)));
        lnScrollProgressFill.style.width = `${pct}%`;
    }
    let scrollRafPending = false;
    window.addEventListener("scroll", () => {
        if (scrollRafPending) return;
        scrollRafPending = true;
        requestAnimationFrame(() => {
            scrollRafPending = false;
            updateScrollProgress();
        });
    }, { passive: true });

    // Hook nhận dữ liệu từ script động (chạy mượt cả offline file:// lẫn online GitHub Pages!)
    window.__elmoRegisterLnIndex = function (data) {
        if (!data) return;
        applySavedMapCoords(data);
        lnIndexData = data;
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
        lnQuickJumpSelect.innerHTML = (lnIndexData.chapters || []).map((ch) => {
            const opts = (ch.episodes || []).map((ep) => {
                const mark = readSet.has(ep.id) ? "✓ " : "";
                const sel = ep.id === selectedId ? "selected" : "";
                return `<option value="${esc(ep.id)}" ${sel}>${mark}${esc(ep.code)} — ${esc(ep.title)}</option>`;
            }).join("");
            return `<optgroup label="${esc(ch.code)}: ${esc(ch.title)}">${opts}</optgroup>`;
        }).join("");
    }

    function getClaimedChaptersMap() {
        if (typeof window.__elmoGetClaimedChapters === "function") {
            return window.__elmoGetClaimedChapters() || {};
        }
        return {};
    }

    function renderLnLobby() {
        if (!lnIndexData || !lnChaptersList) return;
        const totalEps = lnIndexData.total_episodes || 39;
        const totalWords = lnIndexData.total_words || 0;
        const readCnt = (lnIndexData.episodes_order || []).filter((id) => readSet.has(id)).length;
        const claimedMap = getClaimedChaptersMap();
        if (lnProgressSummary) {
            lnProgressSummary.textContent = `${lnIndexData.total_chapters} Chương · ${totalEps} Hồi · ~${Math.round(totalWords / 1000)}k từ · Đã đọc ${readCnt}/${totalEps} Hồi`;
        }
        const contEp = (lastEpId && findEpSummary(lastEpId)) ? findEpSummary(lastEpId) : findEpSummary("ch0_01");
        if (lnContinueBtn && contEp) {
            lnContinueBtn.dataset.lnReadEp = contEp.id;
            lnContinueBtn.textContent = lastEpId
                ? `▶ ĐỌC TIẾP: ${contEp.code}`
                : `▶ BẮT ĐẦU: ${contEp.code}`;
            lnContinueBtn.title = `${contEp.code}: ${contEp.title}`;
        }

        lnChaptersList.innerHTML = (lnIndexData.chapters || []).map((ch) => {
            const eps = ch.episodes || [];
            const chRead = eps.filter((e) => readSet.has(e.id)).length;
            const pct = eps.length ? Math.round((chRead / eps.length) * 100) : 0;
            const isOpen = Boolean(expandedChapters[ch.id]);
            const endEpId = ch.end_episode || (eps.length ? eps[eps.length - 1].id : "");
            const isChCompleted = Boolean(claimedMap[String(ch.num)] || (endEpId && readSet.has(endEpId)));
            const ps = ch.poster_scene || {};
            const posterBgHtml = (ps.exists && ps.file)
                ? `<div class="ln-poster-bg-img" style="background-image:url('${esc(ps.file)}')"></div>`
                : "";
            const medalHtml = isChCompleted
                ? `<span class="ln-ch-complete-medal" title="Đã hoàn thành ${esc(ch.code)} và nhận thưởng Gacha!">🏆 HOÀN THÀNH · +10 VÉ &amp; +1 LUNCHBOX</span>`
                : `<span class="ln-ch-reward-hint" title="Đọc tới Hồi kết (${esc(endEpId)}) để nhận thưởng Gacha!">🎁 Thưởng kết Chương: +10 Vé · +1 Lunchbox</span>`;
            const rowsHtml = eps.map((ep) => {
                const isR = readSet.has(ep.id);
                const isCur = lastEpId === ep.id;
                const isFin = ep.id === endEpId;
                const badges = [
                    isFin ? `<span class="ln-media-badge finale" title="Hồi kết Chương — nhận thưởng Gacha!">🏆 Kết Chương</span>` : "",
                    ep.has_video ? `<span class="ln-media-badge vid" title="Có Video Cutscene">🎬 Video</span>` : "",
                    ep.has_holotape ? `<span class="ln-media-badge holo" title="Có Pip-Boy Terminal / Holotape">📼 Holotape</span>` : "",
                    ep.has_voice ? `<span class="ln-media-badge voice" title="Có Voice Chip / SFX">🔊 Voice</span>` : "",
                ].join("");
                return `
                    <button type="button" class="ln-ep-row ${isR ? "is-read" : ""} ${isCur ? "is-current" : ""}" data-ln-read-ep="${esc(ep.id)}">
                        <div class="ln-ep-row-left">
                            <span class="ln-ep-status-dot">${isR ? "✓" : "•"}</span>
                            <span class="ln-ep-code">${esc(ep.code)}</span>
                            <span class="ln-ep-name">${esc(ep.title)}</span>
                        </div>
                        <div class="ln-ep-row-right">
                            <span class="ln-loc-chip">📍 ${esc(ep.location)}</span>
                            ${badges}
                        </div>
                    </button>
                `;
            }).join("");

            return `
                <section class="ln-chapter-card ${isChCompleted ? "ch-completed" : ""}" style="--ln-accent:${esc(ch.accent || "#ff6b2b")}">
                    <div class="ln-poster-banner" style="background:${esc(ps.gradient || "linear-gradient(135deg,#0f172a,#1e293b)")}">
                        ${posterBgHtml}
                        <div class="ln-poster-scrim"></div>
                        <div class="ln-poster-inner">
                            <div class="ln-poster-head">
                                <div class="ln-poster-badges">
                                    <span class="ln-ch-badge">${esc(ch.code)} // ${eps.length} HỒI</span>
                                    ${medalHtml}
                                </div>
                                <span class="ln-ch-route">${esc(ch.subtitle)}</span>
                            </div>
                            <h3 class="ln-ch-title">${esc(ch.title)}</h3>
                            <p class="ln-ch-summary">${esc(ch.summary)}</p>
                            <div class="ln-ch-progress-row">
                                <div class="ln-progress-wrap">
                                    <div class="ln-progress-bar"><div class="ln-progress-fill" style="width:${pct}%"></div></div>
                                    <span class="ln-progress-txt">${chRead}/${eps.length} Hồi (${pct}%)</span>
                                </div>
                                <button type="button" class="ln-ch-toggle-btn" data-ln-toggle-ch="${esc(ch.id)}">
                                    ${isOpen ? `▴ Thu gọn ${eps.length} Hồi` : `▾ Mở danh sách ${eps.length} Hồi`}
                                </button>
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
    window.__elmoRefreshLnLobby = renderLnLobby;

    function applyEpisodeSceneBgm(ep) {
        if (typeof window.__elmoSetSceneBgm !== "function") return;
        if (sceneBgmEnabled && ep && ep.bgm && ep.bgm.exists && ep.bgm.file) {
            window.__elmoSetSceneBgm(ep.bgm.file, ep.bgm.label);
        } else {
            window.__elmoSetSceneBgm(null);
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
        readSet.add(ep.id);
        saveLnProgress();
        syncLnFontLabel();

        // Kiểm tra Hồi kết Chương để tự động trao Huy hiệu + Thưởng Gacha (+10 Vé Giới Hạn & +1 Lunchbox, 1 lần/Chương)!
        const endMap = (lnIndexData && lnIndexData.chapter_end_episodes) ? lnIndexData.chapter_end_episodes : { "0": "ch0_08", "1": "ch1_12", "2": "ch2_19" };
        const isChapterEnd = endMap[String(ep.chapter_num)] === ep.id;
        if (isChapterEnd) {
            if (typeof window.__elmoGrantChapterReward === "function") {
                window.__elmoGrantChapterReward(ep.chapter_num, ep.chapter_title);
            }
            if (window.__elmoAch) window.__elmoAch.record("ln_chapter_done", String(ep.chapter_num));
        }

        const order = (lnIndexData && lnIndexData.episodes_order) ? lnIndexData.episodes_order : [];
        const curIdx = order.indexOf(ep.id);
        const prevId = curIdx > 0 ? order[curIdx - 1] : "";
        const nextId = curIdx >= 0 && curIdx < order.length - 1 ? order[curIdx + 1] : "";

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

        const blocksHtml = (ep.blocks || []).map((b) => {
            if (b.type === "video") {
                if (!b.exists || !b.file) return "";
                return `
                    <div class="ln-video-box">
                        <video class="ln-cutscene-video" controls playsinline preload="metadata" src="${esc(b.file)}"></video>
                        <div class="ln-video-cap">🎬 ${esc(b.label)}</div>
                    </div>
                `;
            }
            if (b.type === "subscene") return `<h3 class="ln-subscene">${esc(b.title)}</h3>`;
            if (b.type === "divider") return `<hr class="ln-divider">`;
            if (b.type === "sfx") return `<div class="ln-sfx">${b.html}</div>`;
            if (b.type === "thought") return `<p class="ln-thought">${b.html}</p>`;
            if (b.type === "terminal") {
                const cls = b.variant === "alert" ? "ln-terminal alert" : "ln-terminal";
                const lines = (b.lines_html || []).map((ln) => `<p>${ln}</p>`).join("");
                return `
                    <div class="${cls}">
                        <div class="ln-terminal-hdr"><span>▸ ${esc(b.header || "PIP-BOY TERMINAL")}</span><span>[2287]</span></div>
                        ${lines}
                    </div>
                `;
            }
            if (b.type === "holotape") {
                const c = b.cue || {};
                const btnHtml = (c.exists && c.file)
                    ? `<button type="button" class="ln-cue-btn" data-ln-play-cue="${esc(c.file)}">${esc(c.label || "▶ Phát Holotape")}</button>`
                    : "";
                const lines = (b.lines_html || []).map((ln) => `<p>${ln}</p>`).join("");
                return `
                    <div class="ln-terminal">
                        <div class="ln-terminal-hdr">
                            <span>📼 ${esc(b.header || "ROBCO HOLOTAPE")}</span>
                            ${btnHtml}
                        </div>
                        ${lines}
                    </div>
                `;
            }
            if (b.type === "cue") {
                if (!b.exists || !b.file) return "";
                return `
                    <div class="ln-cue-card">
                        <div class="ln-cue-info">
                            <span class="ln-cue-spk">🎙️ ${esc(b.speaker || "Voice Chip")}</span>
                            <span class="ln-cue-quote">${esc(b.quote || "")}</span>
                        </div>
                        <button type="button" class="ln-cue-btn" data-ln-play-cue="${esc(b.file)}">${esc(b.label || "🔊 Phát giọng")}</button>
                    </div>
                `;
            }
            const cls = b.type === "dialogue_p" ? "ln-prose dialogue-p" : "ln-prose";
            return `<p class="${cls}">${b.html || ""}</p>`;
        }).join("");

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
                        const tip = c.doll_id
                            ? `Bấm mở Hồ Sơ T-Doll ${c.name}`
                            : `Bấm mở Hồ Sơ Nhân Vật ${c.name}${c.cue_exists ? " (có Voice Chip 🔊)" : ""}`;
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
                                    <span class="ln-comp-name">${esc(c.name)}${c.cue_exists ? " 🔊" : ""}</span>
                                    <span class="ln-comp-role">${esc(c.role)}</span>
                                </span>
                            </button>
                        `;
                    }).join("")}
                </div>
            </div>
        ` : "";

        lnReaderBody.innerHTML = `
            <div class="ln-scene-hero" style="background:${esc(sc.gradient || "linear-gradient(135deg,#0f172a,#1e293b)")}">
                ${sceneImgHtml}
                <div class="ln-scene-hero-scrim"></div>
                <div class="ln-scene-hero-inner">
                    <span class="story-ep-kicker">${esc(ep.chapter_code)} &middot; ${esc(ep.code)} &middot; 📍 ${esc(ep.location)}</span>
                    <h2 class="ln-scene-title">${esc(ep.title)}</h2>
                    <div class="ln-scene-meta">
                        <span>⏱ ~${ep.read_minutes || 4} phút đọc (${(ep.word_count || 0).toLocaleString("vi-VN")} từ)</span>
                        ${bgmNote ? `<span>&middot;</span><span>${bgmNote}</span>` : ""}
                    </div>
                </div>
            </div>
            ${blocksHtml}
            ${clearBannerHtml}
            ${compHtml}
        `;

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

        requestAnimationFrame(() => {
            if (lnReaderTopBar) lnReaderTopBar.scrollIntoView({ behavior: "smooth", block: "start" });
            else window.scrollTo({ top: 0, behavior: "smooth" });
            updateScrollProgress();
        });
        if (typeof window.__elmoPlaySfx === "function") window.__elmoPlaySfx("gfl2");
    }

    function backToLnLobby() {
        if (typeof window.__elmoStopAllAudio === "function") window.__elmoStopAllAudio(true);
        if (typeof window.__elmoStopCueAudio === "function") window.__elmoStopCueAudio(true);
        if (typeof window.__elmoSetSceneBgm === "function") window.__elmoSetSceneBgm(null);
        releaseLnVideos();
        if (typeof window.__elmoPlayUiSfx === "function") window.__elmoPlayUiSfx("modal_close");
        activeLnEp = null;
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

        const voiceHtml = (prof.cue_exists && prof.cue_file)
            ? `<button type="button" class="ln-cue-btn" style="width:100%;padding:9px 12px;" data-npc-play-cue="${esc(prof.cue_file)}">🔊 Nghe Voice Chip — ${esc(prof.name)}</button>`
            : "";

        const eps = prof.episodes || [];
        const epBtnsHtml = eps.length
            ? eps.map((eid) => {
                const meta = findEpSummary(eid);
                if (!meta) return "";
                const mark = readSet.has(eid) ? "✓" : "▶";
                return `
                    <button type="button" class="ln-map-ep-btn" data-npc-jump-ep="${esc(eid)}">
                        <span><strong>${esc(meta.code)}</strong>: ${esc(meta.title)}</span>
                        <span>${mark}</span>
                    </button>
                `;
            }).join("")
            : `<div style="font-size:12.5px; color:#94a3b8;">Nhân vật xuất hiện trong biên niên sử Chương 0–2.</div>`;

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
        const st = map[key];
        if (!st) return;

        if (lnStatusTabs) {
            lnStatusTabs.querySelectorAll("[data-status-ch]").forEach((b) => {
                b.classList.toggle("active", b.dataset.statusCh === key);
            });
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

    function getFilteredRouteNodes(nodes) {
        if (mapChapFilter === "all") return nodes;
        const chNum = Number(mapChapFilter);
        return nodes.filter((n) => Array.isArray(n.chapters) && n.chapters.includes(chNum));
    }

    function buildProportionalRouteSvg(routeNodes) {
        if (!routeNodes || routeNodes.length < 2) {
            return `<svg class="ln-route-svg" viewBox="0 0 1000 800" aria-hidden="true"></svg>`;
        }
        const pts = routeNodes.map((n) => ({ x: Math.round(n.xp * 10 * 10) / 10, y: Math.round(n.yp * 8 * 10) / 10 }));
        const polyPts = pts.map((p) => `${p.x},${p.y}`).join(" ");
        // Vẽ từng đoạn thẳng rút ngắn nhẹ ở điểm giữa để gắn mũi tên chỉ hướng sắc nét!
        const arrows = [];
        for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], b = pts[i + 1];
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 28) continue;
            const ux = dx / dist, uy = dy / dist;
            const x1 = mx - ux * 6, y1 = my - uy * 6;
            const x2 = mx + ux * 6, y2 = my + uy * 6;
            arrows.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#ef4444" stroke-width="2.6" marker-end="url(#lnRouteArrow)"/>`);
        }
        return `
            <svg class="ln-route-svg" viewBox="0 0 1000 800" aria-hidden="true">
                <defs>
                    <marker id="lnRouteArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill="#f87171"/>
                    </marker>
                </defs>
                <polyline class="ln-route-glow" points="${polyPts}"/>
                <polyline class="ln-route-dash" points="${polyPts}"/>
                ${arrows.join("")}
            </svg>
        `;
    }

    function updateRouteAndCalibLive() {
        if (!lnIndexData || !lnMapStage) return;
        const nodes = lnIndexData.map_nodes || [];
        const routeNodes = getFilteredRouteNodes(nodes);
        const oldSvg = lnMapStage.querySelector("svg.ln-route-svg");
        if (oldSvg) {
            const tmp = document.createElement("div");
            tmp.innerHTML = buildProportionalRouteSvg(routeNodes).trim();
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
        const routeSvgHtml = buildProportionalRouteSvg(routeNodes);

        const pinsHtml = nodes.map((n) => {
            const isSel = n.id === selectedMapNodeId;
            const isDim = mapChapFilter !== "all" && !routeSet.has(n.id);
            const lpos = n.label_pos || (n.yp > 72 ? "top" : "bottom");
            const icHtml = (n.icon_exists && n.icon)
                ? `<img src="${esc(n.icon)}" alt="${esc(n.name)}" loading="lazy" decoding="async">`
                : `<span style="font-family:var(--font-mono); font-size:11px; font-weight:700; color:#34d399;">${n.order}</span>`;
            return `
                <button type="button" class="ln-map-pin ${isSel ? "selected" : ""} ${isDim ? "dimmed" : ""} lpos-${esc(lpos)}"
                        data-map-node="${esc(n.id)}"
                        style="left:${n.xp}%; top:${n.yp}%;"
                        title="${n.order}. ${esc(n.name)} (${n.xp}%, ${n.yp}%)">
                    ${isSel ? `<span class="ln-pin-radar"></span>` : ""}
                    ${icHtml}
                    <span class="ln-pin-num">${n.order}</span>
                    <span class="ln-pin-label">${esc(n.name)}</span>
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
                ? `⚙ Chọn 1 trong 10 mốc Commonwealth và kéo thả trực tiếp để chỉnh tọa độ!`
                : `⚙ Kéo thả trực tiếp các mốc · Đang chọn #${activeNode.order} ${activeNode.name} (${activeNode.xp}%, ${activeNode.yp}%)`;
        }

        const epBtns = (activeNode.episodes || []).map((eid) => {
            const meta = findEpSummary(eid);
            if (!meta) return "";
            const mark = readSet.has(eid) ? "✓" : "▶";
            return `
                <button type="button" class="ln-map-ep-btn" data-ln-map-read="${esc(eid)}">
                    <span><strong>${esc(meta.code)}</strong>: ${esc(meta.title)}</span>
                    <span>${mark}</span>
                </button>
            `;
        }).join("");

        const detIcon = (activeNode.icon_exists && activeNode.icon)
            ? `<img class="ln-map-detail-icon" src="${esc(activeNode.icon)}" alt="" style="filter:${mapVisualMode === "pipboy" ? "brightness(0) saturate(100%) invert(78%) sepia(44%) saturate(560%) hue-rotate(92deg)" : "brightness(0) saturate(100%) invert(86%) sepia(38%) saturate(750%) hue-rotate(350deg)"}" decoding="async">`
            : "📍";

        const orderTag = activeNode.order === 0
            ? `KHỞI NGUỒN // ${activeNode.tag}`
            : `MỐC #${String(activeNode.order).padStart(2, "0")} // ${activeNode.tag}`;

        lnMapDetail.innerHTML = `
            <span class="ln-map-detail-tag">${esc(orderTag)}</span>
            <h3 class="ln-map-detail-name">${detIcon}<span>${esc(activeNode.name)}</span></h3>
            <p class="ln-map-detail-desc">${esc(activeNode.summary)}</p>
            <div style="font-family:var(--font-mono); font-size:10.5px; color:${mapVisualMode === "pipboy" ? "#6ee7b7" : "#fcd34d"}; margin-top:4px;">CÁC HỒI TẠI ĐỊA DANH NÀY (${(activeNode.episodes || []).length}):</div>
            <div class="ln-map-ep-list">${epBtns}</div>
        `;
        syncMapModeClasses();
    }

    function openPipboyMap() {
        if (!lnMapModal) return;
        mapRegion = "commonwealth";
        if (activeLnEp && activeLnEp.map_node) selectedMapNodeId = activeLnEp.map_node;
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
    if (lnOpenMapBtn) lnOpenMapBtn.addEventListener("click", openPipboyMap);
    if (lnReaderMapBtn) lnReaderMapBtn.addEventListener("click", openPipboyMap);
    if (lnOpenStatusBtn) lnOpenStatusBtn.addEventListener("click", () => openElmoStatusModal());
    if (lnReaderStatusBtn) lnReaderStatusBtn.addEventListener("click", () => openElmoStatusModal());
    if (lnQuickJumpSelect) {
        lnQuickJumpSelect.addEventListener("change", () => {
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
                    if (typeof window.__elmoShowToast === "function") window.__elmoShowToast("📋 Đã copy JSON tọa độ 10 điểm mốc Commonwealth vào Clipboard!");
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
            if (lnIndexData && Array.isArray(lnIndexData.map_nodes)) {
                lnIndexData.map_nodes.forEach((n) => {
                    if (defaultMapCoords[n.id]) {
                        n.xp = defaultMapCoords[n.id].xp;
                        n.yp = defaultMapCoords[n.id].yp;
                    }
                });
            }
            renderPipboyMap();
            if (typeof window.__elmoShowToast === "function") window.__elmoShowToast("↺ Đã khôi phục tọa độ mặc định cho 10 địa danh Commonwealth!");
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
                if (typeof window.__elmoPlayCueAudio === "function") {
                    window.__elmoPlayCueAudio(cueBtn.dataset.npcPlayCue, cueBtn);
                }
                if (window.__elmoAch) window.__elmoAch.record("ln_holotape");
                return;
            }
            const epBtn = e.target.closest("[data-npc-jump-ep]");
            if (epBtn) {
                closeNpcModal();
                openLnEpisode(epBtn.dataset.npcJumpEp);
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

    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (npcModal && npcModal.classList.contains("open")) { closeNpcModal(); return; }
        if (lnStatusModal && lnStatusModal.classList.contains("open")) { closeElmoStatusModal(); return; }
        if (lnMapModal && lnMapModal.classList.contains("open")) { closePipboyMap(); }
    });

    if (lnChaptersList) {
        lnChaptersList.addEventListener("click", (e) => {
            const tBtn = e.target.closest("[data-ln-toggle-ch]");
            if (tBtn) {
                const cid = tBtn.dataset.lnToggleCh;
                expandedChapters[cid] = !expandedChapters[cid];
                renderLnLobby();
                return;
            }
            const epBtn = e.target.closest("[data-ln-read-ep]");
            if (epBtn) openLnEpisode(epBtn.dataset.lnReadEp);
        });
    }

    if (lnBackLobbyBtn) lnBackLobbyBtn.addEventListener("click", backToLnLobby);
    if (lnBackLobbyBtnFoot) lnBackLobbyBtnFoot.addEventListener("click", backToLnLobby);
    if (lnSceneBgmToggleBtn) {
        lnSceneBgmToggleBtn.addEventListener("click", () => {
            sceneBgmEnabled = !sceneBgmEnabled;
            try { localStorage.setItem(LN_SCENE_BGM_KEY, sceneBgmEnabled ? "1" : "0"); } catch (_) {}
            syncSceneBgmToggleUi();
            applyEpisodeSceneBgm(activeLnEp);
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

    if (lnReaderBody) {
        lnReaderBody.addEventListener("click", (e) => {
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
        }
        updateScrollProgress();
    };
    window.__elmoOnLnSeriesDeactivated = function () {
        releaseLnVideos();
        if (typeof window.__elmoSetSceneBgm === "function") window.__elmoSetSceneBgm(null);
        if (typeof window.__elmoStopCueAudio === "function") window.__elmoStopCueAudio(true);
        if (lnScrollProgressBar) lnScrollProgressBar.classList.remove("visible");
    };
})();
