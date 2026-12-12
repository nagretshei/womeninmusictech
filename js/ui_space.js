/* 太空版介面：人物卡、阿伯與小皮的對話（文字＋TTS）、導覽、排列切換、年代列表 */
var WIMT = window.WIMT = window.WIMT || {};
(function () {
  const $ = s => document.querySelector(s);
  const P = id => WIMT.PEOPLE.find(p => p.id === id);
  const params = new URLSearchParams(location.search);
  let lang = params.get("lang") || localStorage.getItem("wimt-lang") || "en";
  let voiceOn = localStorage.getItem("wimt-voice") !== "off";
  let current = null, tour = null, overlay = null;
  const S = WIMT.Space;
  const t = k => WIMT.UI[lang][k] ?? WIMT.UI.en[k];
  const nm = p => lang === "en" ? p.name : p.zh;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const portraitSrc = p => (window.PORTRAIT_DATA && window.PORTRAIT_DATA[p.portrait || "placeholder"]) || `assets/portraits/${p.portrait || "placeholder"}.jpg`;
  const wikiUrl = (p, L) => { if (L === "zh" && p.wikiZh) return "https://zh.wikipedia.org/wiki/" + encodeURIComponent(p.wikiZh); if (!p.wikiEn) return null; return p.wikiEn.startsWith("http") ? p.wikiEn : "https://en.wikipedia.org/wiki/" + encodeURIComponent(p.wikiEn); };
  const UIX = {
    en: { spiral: "Spiral of time", constellation: "Constellations", list: "Year list", voiceOn: "🔊 Voice", voiceOff: "🔇 Voice", next: "Next ›", done: "Thanks!", skip: "Skip", piName: "Little Pi", piTitle: "Guide robot", overview: "Back to overview", hold: "Press and hold the theremin, then move left/right (up/down for volume).", help: "Drag to look · W A S D to fly · Space / C up & down · Shift = faster · Click a planet", helpTouch: "Drag to look · Joystick to fly · Pinch to zoom · Tap a planet", tourOf: "of" },
    zh: { spiral: "時間螺旋", constellation: "星座", list: "年代列表", voiceOn: "🔊 語音", voiceOff: "🔇 語音", next: "下一句 ›", done: "謝謝！", skip: "略過", piName: "小皮", piTitle: "導覽機器人", overview: "回到全景", hold: "按住特雷門琴，左右移動改變音高（上下改變音量）。", help: "拖曳環顧 · W A S D 飛行 · 空白鍵／C 上下 · Shift 加速 · 點星球", helpTouch: "拖曳環顧 · 搖桿飛行 · 兩指縮放 · 點星球飛過去", tourOf: "／" },
  };
  const x = k => UIX[lang][k];

  /* ---------- 對話：文字＋語音 ---------- */
  const audio = new Audio(); audio.preload = "auto";
  let queue = [], line = null, advanceTimer = null, onQueueDone = null;
  let keeperAvatar = null;
  function say(lines, done, auto = true) {
    clearTimeout(advanceTimer); audio.pause();
    queue = lines.slice(); onQueueDone = done || null; queue.auto = auto; nextLine();
  }
  function nextLine() {
    clearTimeout(advanceTimer); audio.pause(); if (line) S.talk(line.who, false);
    line = queue.shift();
    if (!line) { $("#dialog").classList.remove("show"); S.duck(false); const d = onQueueDone; onQueueDone = null; d && d(); return; }
    const isPi = line.who === "pi", K = WIMT.KEEPER;
    if (!keeperAvatar) keeperAvatar = S.snapshotKeeper();
    $("#dlgFace").src = isPi ? "assets/characters/xiaopi.png" : keeperAvatar;
    $("#dlgName").textContent = isPi ? x("piName") : (lang === "en" ? K.name : K.zh);
    $("#dlgTitle").textContent = isPi ? x("piTitle") : (lang === "en" ? K.titleEn : K.titleZh);
    $("#dlgText").textContent = line[lang];
    $("#dlgNext").textContent = queue.length ? x("next") : x("done");
    $("#dialog").classList.toggle("pi", isPi);
    $("#dialog").classList.toggle("compact", innerWidth <= 760 && !!current && line.id.startsWith("bio_"));
    $("#dialog").classList.add("show");
    S.duck(true);
    const finish = () => { S.talk(line && line.who, false); if (queue.auto) advanceTimer = setTimeout(nextLine, tour ? 1600 : 900); };
    if (voiceOn) {
      audio.src = `assets/voice/${line.id}_${lang}.mp3`;
      audio.onended = finish; audio.onerror = () => { S.talk(line.who, false); };
      audio.play().then(() => S.talk(line.who, true)).catch(() => {});
    } else if (queue.auto && tour) { advanceTimer = setTimeout(nextLine, 1200 + line[lang].length * (lang === "en" ? 55 : 160)); }
  }
  $("#dlgNext").onclick = () => nextLine();
  $("#dlgClose").onclick = () => { queue = []; onQueueDone = null; nextLine(); };
  function setVoice(on) { voiceOn = on; localStorage.setItem("wimt-voice", on ? "on" : "off"); $("#voiceBtn").textContent = on ? x("voiceOn") : x("voiceOff"); if (!on) { audio.pause(); line && S.talk(line.who, false); } }
  $("#voiceBtn").onclick = () => setVoice(!voiceOn);
  const bioLine = p => ({ id: "bio_" + p.id, who: "keeper", en: p.bioEn, zh: p.bioZh });

  /* ---------- 人物卡 ---------- */
  function openCard(id, keep) {
    const p = P(id); if (!p) return; current = id;
    const oldPod = $("#podAudio"); if (oldPod && !keep) oldPod.pause();
    const hall = WIMT.HALLS.find(h => h.id === p.hall), cr = WIMT.CREDITS[p.portrait];
    const wk = wikiUrl(p, lang), wkEn = wikiUrl(p, "en");
    $("#card").innerHTML = `
      <button class="x" aria-label="${t("close")}">×</button>
      <div class="hall" style="color:${hall.accent}">${esc(lang === "en" ? hall.en : hall.zh)}</div>
      <div class="pic${p.portrait ? "" : " wanted"}"><img src="${portraitSrc(p)}" alt="${esc(p.name)}">${p.portrait ? "" : `<span>${t("portraitWanted")}</span>`}</div>
      <h2>${esc(nm(p))}</h2>
      <div class="sub">${lang === "zh" && p.zh !== p.name ? esc(p.name) + " · " : ""}${esc(WIMT.lifespan(p, lang))}${p.years ? " · " : ""}${esc(lang === "en" ? p.roleEn : p.roleZh)}</div>
      <div class="quick"><button class="play" id="playTop">▶ ${t("play")}</button><button class="listen" id="listenBtn">🎧 ${lang === "en" ? "Sebastian tells her story" : "聽館長說她的故事"}</button><button class="expand" id="expandBtn">${lang === "en" ? "More ▴" : "展開 ▴"}</button></div>
      <p>${esc(lang === "en" ? p.bioEn : p.bioZh)}</p>
      <ul class="events">${p.events.map(e => `<li><b>${e.y}</b> ${esc(lang === "en" ? e.en : e.zh)}</li>`).join("")}</ul>
      <div class="exhibit"><div>${esc(lang === "en" ? p.exhibitEn : p.exhibitZh)}</div><button class="play" id="playBtn">▶ ${t("play")}</button></div>
      <div class="links">
        ${lang === "en" && p.podcastEp ? `<div class="pod"><div class="podt">🎧 Little Pi's podcast episode about her</div><audio id="podAudio" controls preload="none" src="https://zoelin.me/podcast/audio/en/ep${p.podcastEp}.mp3"></audio>${p.appleEn ? `<a href="${p.appleEn}" target="_blank" rel="noopener">Apple Podcasts</a> · ` : ""}<a href="${WIMT.PODCAST.spotifyEn}" target="_blank" rel="noopener">Spotify</a> · <a href="https://zoelin.me/podcast.html" target="_blank" rel="noopener">All episodes</a>${p.video ? ` · <a href="https://www.youtube.com/watch?v=${p.video}" target="_blank" rel="noopener">Video (in Mandarin)</a>` : ""} · <a href="${WIMT.PODCAST.ytPlaylist}" target="_blank" rel="noopener">All videos</a></div>` :
          p.video ? `<a class="yt" href="https://www.youtube.com/watch?v=${p.video}" target="_blank" rel="noopener">▶ ${t("watch")}</a>${lang === "zh" && p.appleZh ? `<span class="podlinks">🎧 小皮 Podcast：<a href="${p.appleZh}" target="_blank" rel="noopener">Apple Podcasts</a> · <a href="${WIMT.PODCAST.spotifyZh}" target="_blank" rel="noopener">Spotify</a> · <a href="${WIMT.PODCAST.ytPlaylist}" target="_blank" rel="noopener">全部影片</a></span>` : ""}` : `<span class="muted">${t("noVideo")}</span>`}
        ${wk ? `<a href="${wk}" target="_blank" rel="noopener">${t("wiki")}${lang === "zh" && !p.wikiZh ? "（英文）" : ""}</a>` : ""}
        ${lang === "zh" && p.wikiZh && wkEn ? `<a href="${wkEn}" target="_blank" rel="noopener">Wikipedia (EN)</a>` : ""}
      </div>
      ${p.wikiNoteEn ? `<p class="note">${esc(lang === "en" ? p.wikiNoteEn : p.wikiNoteZh)}</p>` : ""}
      <p class="credit">${p.portrait && cr ? `${t("credit")} <a href="${cr.src}" target="_blank" rel="noopener">${esc(cr.artist)}</a>, ${esc(cr.license)}${cr.license.startsWith("CC BY") ? (lang === "en" ? " (this adaptation is shared under the same license)" : "（本改繪以相同授權分享）") : ""}.` : esc(t("portraitWantedText"))}</p>`;
    $("#card").classList.add("open"); if (!keep) $("#card").classList.remove("full"); document.body.classList.add("cardopen"); if (!keep) $("#card").scrollTop = 0;
    $("#card .x").onclick = closeCard;
    $("#playBtn").onclick = () => { S.focusPerson(id); S.playExhibit(id); };
    $("#listenBtn").onclick = () => say([bioLine(p)], null, false);
    $("#playTop").onclick = () => { S.focusPerson(id); S.playExhibit(id); };
    $("#expandBtn").onclick = () => { const c = $("#card"); c.classList.toggle("full"); $("#expandBtn").textContent = c.classList.contains("full") ? (lang === "en" ? "Less ▾" : "收合 ▾") : (lang === "en" ? "More ▴" : "展開 ▴"); c.scrollTop = 0; };
    const pod = $("#podAudio");
    if (pod) { pod.onplay = () => { S.stopAll(); audio.pause(); line && S.talk(line.who, false); S.duck(true, 0); }; pod.onpause = pod.onended = () => S.duck(false); }
  }
  function closeCard() { const pod = $("#podAudio"); if (pod) pod.pause(); $("#card").classList.remove("open"); document.body.classList.remove("cardopen"); current = null; }

  /* ---------- 導覽 ---------- */
  function tourGo(i) {
    if (!tour) return;
    if (i >= tour.order.length) { const end = tour; tour = null; updateTourBar(); say(WIMT.SCRIPT.tourEnd); void end; return; }
    tour.i = Math.max(0, i); const id = tour.order[tour.i], p = P(id);
    S.stopAll(); S.focusPerson(id); openCard(id); updateTourBar();
    const pre = tour.fresh ? WIMT.SCRIPT.tourStart : []; tour.fresh = false;
    // 講完不自動跳下一位：停下來讓大家按 ▶ 播放展品，準備好再按「下一位」
    $("#tourNext").classList.remove("pulse");
    setTimeout(() => { if (tour && tour.order[tour.i] === id) say([...pre, bioLine(p)], () => { if (tour && tour.order[tour.i] === id) { $("#tourNext").classList.add("pulse"); const st = $("#nowPlaying"); st.textContent = lang === "en" ? "▶ Try her machine, then press Next when you're ready" : "▶ 按她的機器聽聽看，準備好再按「下一位」"; st.classList.add("show"); clearTimeout(st._t); st._t = setTimeout(() => st.classList.remove("show"), 7000); } }); }, pre.length ? 200 : 1800);
  }
  function updateTourBar() {
    $("#tourBar").classList.toggle("show", !!tour); if (!tour) return;
    $("#tourName").textContent = innerWidth <= 760 ? `${tour.i + 1}/${tour.order.length}` : `${tour.i + 1} ${x("tourOf")} ${tour.order.length} · ${nm(P(tour.order[tour.i]))}`;
    $("#tourEnd").textContent = innerWidth <= 760 ? "✕" : t("exitTour");
  }
  $("#tourBtn").onclick = () => { closeOverlay(); tour = { order: S.tourOrder(), i: 0, fresh: true }; if (S.getLayout() !== "spiral") setLayout("spiral", true); tourGo(0); };
  $("#tourPrev").onclick = () => { if (tour) { queue = []; onQueueDone = null; tourGo(tour.i - 1); } };
  $("#tourNext").onclick = () => { if (tour) { queue = []; onQueueDone = null; tourGo(tour.i + 1); } };
  $("#tourEnd").onclick = () => { tour = null; queue = []; onQueueDone = null; nextLine(); updateTourBar(); };

  /* ---------- 排列切換 ---------- */
  const said = {};
  function setLayout(L, silent) {
    S.setLayout(L); closeOverlay();
    document.querySelectorAll("nav [data-layout]").forEach(b => b.classList.toggle("on", b.dataset.layout === L));
    if (!silent && !tour) { S.overview(); if (!said[L]) { said[L] = true; say(L === "spiral" ? WIMT.SCRIPT.spiral : WIMT.SCRIPT.constellation); } }
  }
  document.querySelectorAll("nav [data-layout]").forEach(b => b.onclick = () => setLayout(b.dataset.layout));
  $("#overviewBtn").onclick = () => { closeCard(); S.overview(); };

  /* ---------- 年代列表（2D 時間軸） ---------- */
  function closeOverlay() { overlay = null; $("#timeline").classList.remove("show"); $("#listBtn").classList.remove("on"); }
  $("#listBtn").onclick = () => { if (overlay) return closeOverlay(); overlay = "list"; $("#timeline").classList.add("show"); $("#listBtn").classList.add("on"); drawTimeline(); };
  function yearX(y, W) { const L = 80, R = W - 60; return y < 1900 ? L + (y - 1800) / 100 * (R - L) * 0.14 : L + (R - L) * 0.14 + (y - 1900) / 130 * (R - L) * 0.86; }
  function lines(s, n) {
    const out = []; if (lang !== "en") { for (let i = 0; i < s.length; i += n) out.push(s.slice(i, i + n)); if (out.length > 2) out[1] = out[1].slice(0, n - 1) + "…"; return out; }
    let cur = ""; s.split(" ").forEach(w => { if ((cur + " " + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += " " + w; }); if (cur.trim()) out.push(cur.trim());
    if (out.length > 2) out[1] = out[1].replace(/.{0,2}$/, "…"); return out;
  }
  function drawTimeline() {
    const box = $("#tlInner"), W = Math.max(2600, innerWidth * 2.2), evs = [];
    WIMT.PEOPLE.forEach(p => p.events.forEach(e => evs.push({ p, e }))); evs.sort((a, b) => a.e.y - b.e.y);
    const CW = 210, RH = 74, rows = { sci: [], music: [] };
    evs.forEach(o => { const xx = yearX(o.e.y, W), l = o.e.lane; let r = 0; while ((rows[l][r] ?? -1e9) > xx - CW - 8) r++; rows[l][r] = xx; o.x = xx; o.row = r; });
    const axisY = 60 + rows.sci.length * RH + 30, H = axisY + 40 + rows.music.length * RH + 40, top = { sci: axisY - 30, music: axisY + 40 };
    let svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><text x="20" y="34" class="lane">${esc(t("lanes")[0])} ↑</text><text x="20" y="${axisY + 32}" class="lane">↓ ${esc(t("lanes")[1])}</text><line x1="60" x2="${W - 40}" y1="${axisY}" y2="${axisY}" class="axis"/>`;
    for (let y = 1800; y <= 2030; y += (y < 1900 ? 25 : 10)) { const xx = yearX(y, W); svg += `<line x1="${xx}" x2="${xx}" y1="${axisY - 6}" y2="${axisY + 6}" class="tick"/><text x="${xx}" y="${axisY + 22}" class="yr">${y}</text>`; }
    evs.forEach((o, i) => {
      const hall = WIMT.HALLS.find(h => h.id === o.p.hall), up = o.e.lane === "sci", cy = up ? top.sci - o.row * RH - RH + 8 : top.music + o.row * RH, txt = lang === "en" ? o.e.en : o.e.zh;
      svg += `<line x1="${o.x}" x2="${o.x}" y1="${axisY}" y2="${up ? cy + RH - 12 : cy}" class="stem" stroke="${hall.accent}"/><circle cx="${o.x}" cy="${axisY}" r="5" fill="${hall.accent}"/>
      <g class="ev" data-id="${o.p.id}" transform="translate(${o.x},${cy})"><clipPath id="c${i}"><circle cx="22" cy="22" r="20"/></clipPath>
      <rect x="0" y="0" width="${CW}" height="${RH - 14}" rx="8" class="evbg" stroke="${hall.accent}"/>
      <image href="${portraitSrc(o.p)}" x="2" y="-4" width="40" height="54" clip-path="url(#c${i})" preserveAspectRatio="xMidYMin slice"/>
      <text x="50" y="18" class="evh"><tspan class="evy" fill="${hall.accent}">${o.e.y}</tspan> ${esc(nm(o.p))}</text>
      ${lines(txt, lang === "en" ? 27 : 13).slice(0, 2).map((ln, k) => `<text x="50" y="${35 + k * 14}" class="evt">${esc(ln)}</text>`).join("")}<title>${esc(txt)}</title></g>`;
    });
    box.innerHTML = svg + "</svg>";
    box.querySelectorAll(".ev").forEach(g => g.onclick = () => { closeOverlay(); S.focusPerson(g.dataset.id); openCard(g.dataset.id); });
  }

  /* ---------- 展品狀態提示 ---------- */
  function onExhibit(p, on, secs) {
    const st = $("#nowPlaying");
    if (on) { clearTimeout(advanceTimer); if (!audio.paused) { audio.pause(); line && S.talk(line.who, false); } }
    if (on === "hold") { st.textContent = x("hold"); st.classList.add("show"); clearTimeout(st._t); st._t = setTimeout(() => st.classList.remove("show"), 5000); return; }
    if (on && p) { st.textContent = "♪ " + (lang === "en" ? p.exhibitEn.split(" — ")[0] : p.exhibitZh.split("：")[0]) + " · " + nm(p); st.classList.add("show"); clearTimeout(st._t); if (secs) st._t = setTimeout(() => st.classList.remove("show"), secs * 1000 + 300); }
    else if (!on) { clearTimeout(st._t); st._t = setTimeout(() => st.classList.remove("show"), 400); }
  }

  /* ---------- 語言 ---------- */
  function applyLang() {
    document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
    document.querySelectorAll("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
    document.querySelectorAll("[data-x]").forEach(el => el.textContent = x(el.dataset.x));
    $("#langBtn").textContent = lang === "en" ? "中文" : "EN";
    $("#aboutBody").innerHTML = t("aboutBody");
    $("#help").textContent = matchMedia("(pointer: coarse)").matches ? x("helpTouch") : x("help");
    setVoice(voiceOn); S.setLang(lang);
    if (current) openCard(current, true);
    if (overlay) drawTimeline();
    if (line) { $("#dlgText").textContent = line[lang]; }
    updateTourBar();
  }
  $("#langBtn").onclick = () => { lang = lang === "en" ? "zh" : "en"; localStorage.setItem("wimt-lang", lang); applyLang(); };
  $("#aboutBtn").onclick = () => $("#about").classList.add("show");
  $("#about").onclick = e => { if (e.target.id === "about" || e.target.classList.contains("x")) $("#about").classList.remove("show"); };

  /* ---------- 手機觸控：搖桿＋上升下降 ---------- */
  if (matchMedia("(pointer: coarse)").matches || "ontouchstart" in window) {
    document.body.classList.add("touch");
    const joyEl = $("#joy"), knob = $("#knob"); let jid = null, u = 0, jf = 0, js = 0;
    const R = 46;
    const setK = (dx, dy) => { const l = Math.hypot(dx, dy), k = l > R ? R / l : 1; dx *= k; dy *= k; knob.style.transform = `translate(${dx}px,${dy}px)`; jf = -dy / R; js = dx / R; S.setJoy(jf, js, u); };
    joyEl.addEventListener("pointerdown", e => { jid = e.pointerId; joyEl.setPointerCapture(jid); const r = joyEl.getBoundingClientRect(); joyEl._c = [r.left + r.width / 2, r.top + r.height / 2]; setK(e.clientX - joyEl._c[0], e.clientY - joyEl._c[1]); e.preventDefault(); });
    joyEl.addEventListener("pointermove", e => { if (e.pointerId === jid) setK(e.clientX - joyEl._c[0], e.clientY - joyEl._c[1]); });
    const jEnd = e => { if (e.pointerId !== jid) return; jid = null; knob.style.transform = ""; jf = js = 0; S.setJoy(0, 0, u); };
    joyEl.addEventListener("pointerup", jEnd); joyEl.addEventListener("pointercancel", jEnd);
    [["#upBtn", 1], ["#downBtn", -1]].forEach(([sel, v]) => { const b = $(sel);
      b.addEventListener("pointerdown", e => { u = v; S.setJoy(jf, js, u); b.setPointerCapture(e.pointerId); e.preventDefault(); });
      const off = () => { u = 0; S.setJoy(jf, js, 0); }; b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); });
  }

  /* ---------- 啟動 ---------- */
  let piIdx = 0;
  S.init({ container: $("#stage"), lang, callbacks: {
    onSelect: id => openCard(id),
    onExhibit,
    onCompanion: who => who === "pi" ? say([WIMT.SCRIPT.pi[piIdx++ % WIMT.SCRIPT.pi.length]]) : say(WIMT.SCRIPT.intro),
    onUnlit: () => say([WIMT.SCRIPT.pi[2]]),
  } });
  applyLang();
  $("#enterBtn").onclick = () => {
    S.startAudio(); $("#splash").classList.add("hide"); setTimeout(() => $("#splash").remove(), 900);
    setTimeout(() => say(WIMT.SCRIPT.intro), 900);
  };
  const deep = params.get("p"); if (deep && P(deep)) { $("#splash").remove(); S.startAudio(); S.focusPerson(deep); openCard(deep); }
  if (params.get("layout")) { $("#splash") && $("#splash").remove(); setLayout(params.get("layout"), true); }
  window.WIMT_DEBUG = { say, openCard, setLayout, S };
})();
