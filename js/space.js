/* 星空聲音天文台：每位女性是一顆會哼歌的星球
 * 兩種排列：spiral（時間螺旋，中心 1816 → 外圈今天）／constellation（依知識地圖連結聚成星座）
 * 空間音訊：星球的哼聲與展品聲音都經 HRTF PannerNode 定位在星球上
 */
var WIMT = window.WIMT = window.WIMT || {};
WIMT.Space = (function () {
  const T = THREE, A = WIMT.Audio;
  let renderer, scene, camera, clock, container, lang = "en";
  let yaw = 0, pitch = -0.42; const pos = new T.Vector3(0, 120, 245);
  const planets = [], ideaNodes = [], labels = [], clickables = [], unlit = [];
  let edgeLines, edgeData = [], spiralLine, yearLabels = [];
  const joy = { f: 0, s: 0, u: 0 };           // 手機虛擬搖桿（-1..1）
  let layout = "spiral", layoutT = 1, selected = null, glide = null, keys = {}, drag = null, holdTarget = null;
  let cb = { onSelect() {}, onExhibit() {}, onCompanion() {}, onUnlit() {} };
  let keeper, pi, humBus;
  const raycaster = new T.Raycaster(), ptr = new T.Vector2();
  const SERIF = '"Cormorant Garamond", "Noto Serif TC", Georgia, serif', SANS = '"Inter", "Noto Sans TC", "PingFang TC", system-ui, sans-serif';

  /* ---------- 小工具 ---------- */
  function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  const glowTex = (() => { let t; return () => t || (t = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); })); })();
  function glow(color, size, opacity = 0.8) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending }));
    s.scale.set(size, size, 1); return s;
  }
  /* 文字標籤 sprite：語言切換時重畫 */
  function label(drawFn, w = 512, h = 128, worldW = 6) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    s.scale.set(worldW, worldW * h / w, 1);
    const L = { sprite: s, redraw() { const x = c.getContext("2d"); x.clearRect(0, 0, w, h); drawFn(x, w, h, lang); tex.needsUpdate = true; } };
    L.redraw(); labels.push(L); return s;
  }
  const nm = p => lang === "en" ? p.name : p.zh;
  const hallOf = p => WIMT.HALLS.find(h => h.id === p.hall);

  /* ---------- 版面 ---------- */
  const firstYear = p => Math.min(...p.events.map(e => e.y));
  function tYear(y) { return y < 1900 ? 0.2 * (y - 1800) / 100 : 0.2 + 0.8 * (y - 1900) / 130; }
  function spiralPos(y, k = 0) {
    const t = tYear(y), R = 24 + t * 150, a = t * Math.PI * 2.3 + 0.6;
    return new T.Vector3(Math.cos(a) * R, (k % 2 ? 5 : -5) * Math.min(1, t * 3), Math.sin(a) * R);
  }
  function constellationLayout() {
    // 人物＋概念節點的 3D 力導向排列
    const nodes = [], idx = {};
    WIMT.PEOPLE.forEach(p => { idx[p.id] = nodes.length; nodes.push({ id: p.id, person: true, p: spiralPos(firstYear(p)).multiplyScalar(0.5), v: new T.Vector3() }); });
    WIMT.MAP_NODES.forEach(n => { idx[n.id] = nodes.length; nodes.push({ id: n.id, person: false, p: new T.Vector3((Math.random() - .5) * 60, (Math.random() - .5) * 30, (Math.random() - .5) * 60), v: new T.Vector3() }); });
    const E = WIMT.MAP_EDGES.map(e => [idx[e[0]], idx[e[1]]]);
    const d = new T.Vector3();
    for (let it = 0; it < 420; it++) {
      const alpha = 1 - it / 460;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        d.subVectors(nodes[i].p, nodes[j].p); const l2 = d.lengthSq() + 0.1;
        const want = (nodes[i].person && nodes[j].person) ? 2600 : 900;
        d.multiplyScalar(want / l2 / Math.sqrt(l2)); nodes[i].v.add(d); nodes[j].v.sub(d);
      }
      E.forEach(([a, b]) => { d.subVectors(nodes[b].p, nodes[a].p); const l = d.length() + 0.01; const rest = (nodes[a].person && nodes[b].person) ? 16 : 11; d.multiplyScalar((l - rest) * 0.03 / l); nodes[a].v.add(d); nodes[b].v.sub(d); });
      nodes.forEach(n => { n.v.addScaledVector(n.p, -0.004); n.v.y -= n.p.y * 0.01; n.p.addScaledVector(n.v, alpha * 0.6); n.v.multiplyScalar(0.55); });
    }
    const out = {}; nodes.forEach(n => out[n.id] = n.p.multiplyScalar(1.15)); return out;
  }

  /* ---------- 星空背景 ---------- */
  function buildSky() {
    const N = 7000, g = new T.BufferGeometry(), p = new Float32Array(N * 3), col = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const v = new T.Vector3().randomDirection().multiplyScalar(380 + Math.random() * 300);
      p.set([v.x, v.y, v.z], i * 3);
      const c = new T.Color().setHSL(0.55 + Math.random() * 0.15 - (Math.random() < 0.2 ? 0.45 : 0), 0.5, 0.75 + Math.random() * 0.25); col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("color", new T.BufferAttribute(col, 3));
    scene.add(new T.Points(g, new T.PointsMaterial({ size: 2.2, map: glowTex(), vertexColors: true, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false, blending: T.AdditiveBlending })));
    // 星系盤面的細塵
    const M = 5000, g2 = new T.BufferGeometry(), p2 = new Float32Array(M * 3);
    for (let i = 0; i < M; i++) { const t = Math.random(), a = t * Math.PI * 2.3 + 0.6 + (Math.random() - .5) * 0.9, R = 24 + t * 150 + (Math.random() - .5) * 22; p2.set([Math.cos(a) * R, (Math.random() - .5) * 6 * (1 - t * 0.5), Math.sin(a) * R], i * 3); }
    g2.setAttribute("position", new T.BufferAttribute(p2, 3));
    scene.add(new T.Points(g2, new T.PointsMaterial({ size: 1.8, map: glowTex(), color: 0xc9b8ff, transparent: true, opacity: 0.75, depthWrite: false, blending: T.AdditiveBlending })));
    // 星雲
    [[0x6a3cff, -160, 40, -260, 260], [0xff4f8b, 220, -30, -180, 220], [0x2fb4c8, -60, -60, 260, 240], [0xffb347, 300, 80, 200, 180]].forEach(([c, x, y, z, s]) => { const n = glow(c, s, 0.22); n.position.set(x, y, z); scene.add(n); });
    // 星系核心
    const core = glow(0xffe2a8, 70, 0.9); scene.add(core);
    scene.add(glow(0xffffff, 18, 1));
  }

  /* ---------- 星球 ---------- */
  function planetTex(hue, seed) {
    let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return canvasTex(512, 256, (c, w, h) => {
      for (let y = 0; y < h; y++) { const band = Math.sin(y / h * Math.PI * (4 + rnd() * 0.02 * 0) + seed) * 0.5 + 0.5; c.fillStyle = `hsl(${hue + band * 30 - 15},${45 + band * 25}%,${32 + band * 30}%)`; c.fillRect(0, y, w, 1); }
      for (let i = 0; i < 260; i++) { c.fillStyle = `hsla(${hue + (rnd() - .5) * 60},60%,${50 + rnd() * 30}%,${rnd() * 0.25})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 60, 2 + rnd() * 8, 0, 0, 7); c.fill(); }
    });
  }
  const portraitSrc = key => (window.PORTRAIT_DATA && window.PORTRAIT_DATA[key]) || `assets/portraits/${key}.jpg`;
  const texCache = {};
  function portraitTex(key) { if (!texCache[key]) { const t = new T.TextureLoader().load(portraitSrc(key)); t.colorSpace = T.SRGBColorSpace; texCache[key] = t; } return texCache[key]; }
  const HUES = { science: 190, pioneers: 335, future: 255 };

  function buildPlanets(cons) {
    const sorted = [...WIMT.PEOPLE].sort((a, b) => firstYear(a) - firstYear(b));
    sorted.forEach((p, i) => {
      const hall = hallOf(p), dim = !p.portrait, r = 2 + (i % 3) * 0.35;
      const root = new T.Group(); scene.add(root);
      const pivot = new T.Group(); root.add(pivot);          // 轉向觀眾
      const mat = new T.MeshStandardMaterial({ map: planetTex(HUES[p.hall] + (i * 13) % 40, i + 1), roughness: 0.75, metalness: 0.05, emissive: new T.Color(hall.accent), emissiveIntensity: dim ? 0.04 : 0.12 });
      const ball = new T.Mesh(new T.SphereGeometry(r, 48, 32), mat); ball.userData.person = p.id; root.add(ball); clickables.push(ball);
      ball.rotation.z = 0.3;
      const halo = glow(new T.Color(hall.accent), r * 5, dim ? 0.25 : 0.55); root.add(halo);
      if (i % 3 === 1) { const ring = new T.Mesh(new T.RingGeometry(r * 1.4, r * 2.1, 64), new T.MeshBasicMaterial({ color: hall.accent, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = Math.PI / 2.4; root.add(ring); }
      // 名字
      const nameL = label((c, w, h, L) => {
        c.textAlign = "center"; c.shadowColor = "rgba(0,0,0,0.9)"; c.shadowBlur = 10;
        c.fillStyle = "#f5efe2"; c.font = `600 ${h * 0.42}px ${L === "en" ? SERIF : SANS}`; c.fillText(L === "en" ? p.name : p.zh, w / 2, h * 0.48);
        c.fillStyle = hall.accent; c.font = `500 ${h * 0.24}px ${SANS}`; c.fillText(WIMT.lifespan(p, L), w / 2, h * 0.85);
      }, 640, 128, 9);
      nameL.position.set(0, r + 1.6, 0); pivot.add(nameL); nameL.userData.person = p.id; clickables.push(nameL);
      // 肖像全像片
      const pg = new T.Group(); pg.position.set(r + 3.0, 1.4, 0); pivot.add(pg);
      const frameGlow = new T.Mesh(new T.PlaneGeometry(3.0, 3.9), new T.MeshBasicMaterial({ map: glowTex(), color: hall.accent, transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending })); frameGlow.scale.set(1.6, 1.4, 1); frameGlow.position.z = -0.05; pg.add(frameGlow);
      const frame = new T.Mesh(new T.PlaneGeometry(2.62, 3.42), new T.MeshBasicMaterial({ color: 0xc9a24a })); frame.position.z = -0.02; pg.add(frame);
      const pic = new T.Mesh(new T.PlaneGeometry(2.4, 3.2), new T.MeshBasicMaterial({ map: portraitTex(p.portrait || "placeholder"), transparent: true, opacity: dim ? 0.75 : 1 }));
      pic.userData.person = p.id; pg.add(pic); clickables.push(pic);
      if (dim) { const w = label((c, w, h, L) => { c.fillStyle = "rgba(59,53,102,0.9)"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `600 ${h * 0.5}px ${SANS}`; c.fillText(WIMT.UI[L].portraitWanted, w / 2, h * 0.68); }, 256, 64, 1.8); w.position.set(0, 1.25, 0.05); pg.add(w); }
      // 展品：浮在小行星平台上
      const ex = WIMT.Exhibits.make(p.exhibit);
      const plat = new T.Group(); plat.position.set(r + 3.4, -3.9, 1.2); pivot.add(plat);
      const rock = new T.Mesh(new T.DodecahedronGeometry(1.2, 0), new T.MeshStandardMaterial({ color: 0x5a5560, roughness: 0.95, flatShading: true })); rock.scale.set(1.3, 0.35, 1.1); rock.position.y = -0.2; plat.add(rock);
      ex.group.scale.setScalar(1.25); plat.add(ex.group);
      ex.group.traverse(o => { if (o.isMesh) { o.userData.exhibit = p.id; clickables.push(o); } });
      rock.userData.exhibit = p.id; clickables.push(rock);
      const playL = label((c, w, h, L) => { c.fillStyle = "rgba(232,199,122,0.92)"; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, h / 2 - 4); c.fill(); c.fillStyle = "#1a1410"; c.textAlign = "center"; c.font = `600 ${h * 0.46}px ${SANS}`; c.fillText(L === "en" ? "▶ Play" : "▶ 播放", w / 2, h * 0.66); }, 256, 72, 1.6);
      playL.position.set(0, -0.95, 0.9); plat.add(playL); playL.userData.exhibit = p.id; clickables.push(playL);
      const P = { p, i, r, root, pivot, ball, ex, plat, nameL, dim, posS: spiralPos(firstYear(p), i), posC: cons[p.id].clone(), hum: null, panner: null };
      root.position.copy(P.posS); planets.push(P);
    });
    // 年代太近的星球互相推開（至少 15 單位）
    for (let it = 0; it < 60; it++) for (let a = 0; a < planets.length; a++) for (let b = a + 1; b < planets.length; b++) {
      const A1 = planets[a].posS, B1 = planets[b].posS, d = B1.clone().sub(A1), l = d.length();
      if (l < 15) { d.multiplyScalar((15 - l) / 2 / (l || 1)); A1.sub(d); B1.add(d); }
    }
    planets.forEach(P => P.root.position.copy(P.posS));
  }
  function buildIdeas(cons) {
    WIMT.MAP_NODES.forEach(n => {
      const g = new T.Group(); g.position.copy(cons[n.id]); scene.add(g);
      const col = n.type === "place" ? 0xe8c77a : n.type === "man" ? 0x8a8590 : 0x7fc8d6;
      const st = glow(col, n.type === "man" ? 2.2 : 3.2, 0.9); g.add(st);
      const core = new T.Mesh(new T.SphereGeometry(n.type === "man" ? 0.18 : 0.3, 12, 8), new T.MeshBasicMaterial({ color: col })); g.add(core);
      const L = label((c, w, h, Lg) => { c.textAlign = "center"; c.shadowColor = "#000"; c.shadowBlur = 8; c.fillStyle = n.type === "man" ? "#a9a3ad" : (n.type === "place" ? "#f3d99a" : "#bfe9f0"); c.font = `${n.type === "man" ? 400 : 500} ${h * 0.42}px ${SANS}`; c.fillText(Lg === "en" ? n.en : n.zh, w / 2, h * 0.6); }, 640, 96, n.type === "man" ? 5 : 6.5);
      L.position.y = 1.3; g.add(L);
      ideaNodes.push({ n, g, mats: [st.material, core.material, L.material] });
    });
    // 星座連線
    const idPos = id => { const P = planets.find(q => q.p.id === id); return P ? P.root.position : ideaNodes.find(q => q.n.id === id).g.position; };
    edgeData = WIMT.MAP_EDGES.map(e => ({ a: e[0], b: e[1], pa: idPos(e[0]), pb: idPos(e[1]) }));
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(new Float32Array(edgeData.length * 6), 3)); geo.setAttribute("color", new T.BufferAttribute(new Float32Array(edgeData.length * 6), 3));
    edgeLines = new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
    scene.add(edgeLines);
  }
  function buildSpiralPath() {
    const pts = []; for (let y = 1800; y <= 2032; y += 1) pts.push(spiralPos(y).setY(0));
    const geo = new T.BufferGeometry().setFromPoints(pts);
    spiralLine = new T.Line(geo, new T.LineBasicMaterial({ color: 0xe8c77a, transparent: true, opacity: 0.45, depthWrite: false, blending: T.AdditiveBlending }));
    scene.add(spiralLine);
    [1800, 1825, 1850, 1875, 1900, 1920, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].forEach(y => {
      const s = label((c, w, h) => { c.textAlign = "center"; c.fillStyle = "rgba(232,199,122,0.85)"; c.font = `600 ${h * 0.6}px ${SANS}`; c.fillText(String(y), w / 2, h * 0.7); }, 256, 80, 4);
      s.position.copy(spiralPos(y)).setY(-1.5); scene.add(s); yearLabels.push(s);
      const dot = glow(0xe8c77a, 1.6, 0.9); dot.position.copy(spiralPos(y)).setY(0); scene.add(dot); yearLabels.push(dot);
    });
    // 還沒亮的星：等下一個故事
    for (let k = 0; k < 6; k++) {
      const g = new T.Group(); const sp = spiralPos(2027 + k * 0.6, k); sp.multiplyScalar(1 + k * 0.03); g.position.copy(sp); scene.add(g);
      const ball = new T.Mesh(new T.SphereGeometry(1.2, 24, 16), new T.MeshStandardMaterial({ color: 0x2a2a33, roughness: 0.9, emissive: 0x111122 }));
      ball.userData.unlit = true; g.add(ball); clickables.push(ball);
      const q = label((c, w, h) => { c.textAlign = "center"; c.fillStyle = "rgba(200,200,220,0.7)"; c.font = `600 ${h * 0.7}px ${SERIF}`; c.fillText("?", w / 2, h * 0.75); }, 128, 128, 2);
      q.position.y = 2.4; g.add(q); unlit.push({ g, posS: sp.clone(), posC: sp.clone().multiplyScalar(0.75) });
    }
  }

  /* ---------- 空間音訊：星球哼聲 ---------- */
  const HUM_NOTES = [50, 53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89];
  function makePanner(v) {
    const c = A.ac(), pn = c.createPanner();
    pn.panningModel = "HRTF"; pn.distanceModel = "inverse"; pn.refDistance = 5; pn.rolloffFactor = 1.4; pn.maxDistance = 200;
    pn.positionX.value = v.x; pn.positionY.value = v.y; pn.positionZ.value = v.z; return pn;
  }
  function updateHums() {
    if (!humBus) return;
    const c = A.ac(), now = c.currentTime;
    planets.forEach(P => {
      const d = P.root.position.distanceTo(pos);
      if (d < 40 && !P.hum) {
        const pn = makePanner(P.root.position); pn.connect(humBus);
        const g = c.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(P.dim ? 0.05 : 0.08, now + 2); g.connect(pn);
        const f = A.midi(HUM_NOTES[P.i % HUM_NOTES.length] - 12);
        const o1 = c.createOscillator(); o1.type = ["sine", "triangle", "sine"][P.i % 3]; o1.frequency.value = f;
        const o2 = c.createOscillator(); o2.type = "sine"; o2.frequency.value = f * 1.5 + 0.3 + (P.i % 4) * 0.2;
        const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.1 + (P.i % 5) * 0.05; lg.gain.value = 0.04; lfo.connect(lg); lg.connect(g.gain);
        const g2 = c.createGain(); g2.gain.value = 0.35; o2.connect(g2); g2.connect(g); o1.connect(g);
        [o1, o2, lfo].forEach(o => o.start());
        P.hum = { g, pn, oscs: [o1, o2, lfo] };
      } else if (d > 52 && P.hum) {
        const h = P.hum; P.hum = null; h.g.gain.cancelScheduledValues(now); h.g.gain.setValueAtTime(h.g.gain.value, now); h.g.gain.linearRampToValueAtTime(0, now + 1.5);
        setTimeout(() => { h.oscs.forEach(o => { try { o.stop(); } catch (e) {} }); h.pn.disconnect(); }, 1700);
      }
      if (P.hum) { const v = P.root.position; P.hum.pn.positionX.value = v.x; P.hum.pn.positionY.value = v.y; P.hum.pn.positionZ.value = v.z; }
    });
  }
  function updateListener() {
    const c = A.ac(), L = c.listener, f = new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), u = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    if (L.positionX) { L.positionX.value = pos.x; L.positionY.value = pos.y; L.positionZ.value = pos.z; L.forwardX.value = f.x; L.forwardY.value = f.y; L.forwardZ.value = f.z; L.upX.value = u.x; L.upY.value = u.y; L.upZ.value = u.z; }
    else { L.setPosition(pos.x, pos.y, pos.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
  }
  function duck(on, level) { if (humBus) humBus.gain.setTargetAtTime(on ? (level ?? 0.25) : 1, A.now(), 0.3); }

  /* ---------- 排列切換 ---------- */
  function setLayout(L) { if (L === layout) return; layout = L; layoutT = 0; selected = null; }
  function applyLayout(dt) {
    if (layoutT < 1) layoutT = Math.min(1, layoutT + dt / 3.2);
    const k = layoutT < 0.5 ? 4 * layoutT ** 3 : 1 - Math.pow(-2 * layoutT + 2, 3) / 2;
    const toC = layout === "constellation";
    planets.forEach(P => P.root.position.lerpVectors(toC ? P.posS : P.posC, toC ? P.posC : P.posS, k));
    unlit.forEach(U => U.g.position.lerpVectors(toC ? U.posS : U.posC, toC ? U.posC : U.posS, k));
    const cOp = toC ? k : 1 - k;
    ideaNodes.forEach(I => { I.mats[0].opacity = 0.9 * cOp; I.mats[1].opacity = cOp; I.mats[1].transparent = true; I.mats[2].opacity = cOp; I.g.visible = cOp > 0.02; });
    spiralLine.material.opacity = 0.45 * (1 - cOp); yearLabels.forEach(y => { y.material.opacity = (1 - cOp) * 0.9; y.visible = cOp < 0.98; });
    edgeLines.material.opacity = cOp * 0.9; edgeLines.visible = cOp > 0.02;
    const pa = edgeLines.geometry.attributes.position.array, ca = edgeLines.geometry.attributes.color.array;
    edgeData.forEach((e, i) => {
      pa.set([e.pa.x, e.pa.y, e.pa.z, e.pb.x, e.pb.y, e.pb.z], i * 6);
      const lit = selected && (e.a === selected || e.b === selected), dimmed = selected && !lit;
      const c = lit ? [1, 0.82, 0.45] : dimmed ? [0.06, 0.06, 0.08] : [0.32, 0.3, 0.42];
      ca.set([...c, ...c], i * 6);
    });
    edgeLines.geometry.attributes.position.needsUpdate = true; edgeLines.geometry.attributes.color.needsUpdate = true;
  }

  /* ---------- 飛行 ---------- */
  function lookQuat(from, target) { const m = new T.Matrix4().lookAt(from, target, new T.Vector3(0, 1, 0)); return new T.Quaternion().setFromRotationMatrix(m); }
  function focusPos(P) {
    const dir = new T.Vector3().subVectors(pos, P.root.position).setY(0);
    if (dir.lengthSq() < 1) dir.set(0, 0, 1); dir.normalize();
    return P.root.position.clone().addScaledVector(dir, camera.aspect < 1 ? 27 : 17).add(new T.Vector3(0, camera.aspect < 1 ? 1.0 : 2.0, 0));
  }
  function flyTo(target, lookFn, dur) {
    const from = pos.clone(), d = from.distanceTo(target);
    glide = { from, to: target, lookFn, t: 0, dur: dur || Math.min(5, 1.4 + d / 45), q0: camera.quaternion.clone() };
  }
  function focusPerson(id) {
    const P = planets.find(q => q.p.id === id); if (!P) return;
    selected = id;
    const fp = focusPos(P);
    flyTo(fp, () => { const dir = new T.Vector3().subVectors(P.root.position, fp).setY(0).normalize(); const right = new T.Vector3(-dir.z, 0, dir.x); return camera.aspect < 1 ? P.root.position.clone().addScaledVector(right, 2.6).add(new T.Vector3(0, -5.2, 0)) : P.root.position.clone().addScaledVector(right, 4.2).add(new T.Vector3(0, -0.6, 0)); });
  }
  function overview() { selected = null; flyTo(new T.Vector3(0, layout === "spiral" ? 120 : 75, layout === "spiral" ? 245 : 150), () => new T.Vector3(0, 0, 0)); }

  /* ---------- 輸入 ---------- */
  function pickAt(cx, cy) {
    const rc = renderer.domElement.getBoundingClientRect();
    ptr.set(((cx - rc.left) / rc.width) * 2 - 1, -((cy - rc.top) / rc.height) * 2 + 1);
    raycaster.setFromCamera(ptr, camera);
    return raycaster.intersectObjects(clickables.filter(o => o.visible !== false), false)[0];
  }
  function bindInput() {
    const el = renderer.domElement;
    const touches = new Map(); let pinchD = 0;
    const pinchDist = () => { const p = [...touches.values()]; return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); };
    el.addEventListener("pointerdown", e => { if (e.pointerType === "touch") { touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touches.size === 2) { pinchD = pinchDist(); drag = null; } } }, true);
    el.addEventListener("pointermove", e => {
      if (e.pointerType !== "touch" || !touches.has(e.pointerId)) return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { const d = pinchDist(); if (glide) { syncAngles(); glide = null; } const f = new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); pos.addScaledVector(f, (d - pinchD) * 0.12); pinchD = d; e.stopImmediatePropagation(); }
    }, true);
    const tEnd = e => { touches.delete(e.pointerId); if (touches.size < 2) pinchD = 0; };
    el.addEventListener("pointerup", tEnd, true); el.addEventListener("pointercancel", tEnd, true);
    el.addEventListener("pointerdown", e => {
      if (touches.size >= 2) return;
      el.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), yaw, pitch, moved: false };
      const h = pickAt(e.clientX, e.clientY);
      if (h && h.object.userData.exhibit) { const P = planets.find(q => q.p.id === h.object.userData.exhibit); if (P && P.ex.hold) { holdTarget = P; routeTo(P); P.ex.hold.start(e.clientX / innerWidth, e.clientY / innerHeight); A.route = null; drag.hold = true; duck(true, 0); cb.onExhibit(P.p, "hold"); } }
    });
    el.addEventListener("pointermove", e => {
      if (!drag) { const h = pickAt(e.clientX, e.clientY); const u = h && h.object.userData; el.style.cursor = u && (u.person || u.exhibit || u.companion || u.unlit) ? "pointer" : "grab"; return; }
      if (drag.hold && holdTarget) { holdTarget.ex.hold.move(e.clientX / innerWidth, e.clientY / innerHeight); return; }
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
      if (drag.moved) { if (glide) { syncAngles(); drag.yaw = yaw; drag.pitch = pitch; drag.x = e.clientX; drag.y = e.clientY; glide = null; return; } yaw = drag.yaw + dx * 0.004; pitch = Math.max(-1.4, Math.min(1.4, drag.pitch + dy * 0.004)); el.style.cursor = "grabbing"; }
    });
    el.addEventListener("pointerup", e => {
      if (!drag) return;
      if (drag.hold && holdTarget) { holdTarget.ex.hold.end(); holdTarget = null; duck(false); cb.onExhibit(null, false); drag = null; return; }
      if (!drag.moved && performance.now() - drag.t < 600) click(e.clientX, e.clientY);
      drag = null;
    });
    el.addEventListener("pointercancel", () => { drag = null; });
    addEventListener("keydown", e => { if (e.target.closest && e.target.closest("input,textarea")) return; keys[e.key.toLowerCase()] = true; if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase())) e.preventDefault(); });
    addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });
    addEventListener("blur", () => { keys = {}; });
    el.addEventListener("wheel", e => { e.preventDefault(); if (glide) { syncAngles(); glide = null; } const f = new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); pos.addScaledVector(f, -Math.sign(e.deltaY) * 3); }, { passive: false });
  }
  function click(cx, cy) {
    const h = pickAt(cx, cy); if (!h) { if (layout === "constellation") selected = null; return; }
    const u = h.object.userData;
    if (u.companion) return cb.onCompanion(u.companion);
    if (u.unlit) return cb.onUnlit();
    if (u.exhibit) return playExhibit(u.exhibit);
    if (u.person) { focusPerson(u.person); cb.onSelect(u.person); }
  }
  function syncAngles() { const e = new T.Euler().setFromQuaternion(camera.quaternion, "YXZ"); yaw = e.y; pitch = e.x; }

  /* ---------- 展品播放（聲音定位在星球上） ---------- */
  function routeTo(P) {
    if (P.panner) try { P.panner.disconnect(); } catch (e) {}
    P.panner = makePanner(P.root.position); P.panner.refDistance = 18; P.panner.rolloffFactor = 1; P.panner.connect(A.out()); A.route = P.panner;
  }
  function playExhibit(id) {
    const P = planets.find(q => q.p.id === id); if (!P) return 0;
    planets.forEach(q => { if (q !== P) q.ex.stop(); });
    A.ac(); routeTo(P);
    if (P.ex.hold) cb.onExhibit(P.p, "hold");
    const secs = P.ex.play(() => { duck(false); cb.onExhibit(P.p, false); });
    A.route = null; duck(true, 0); cb.onExhibit(P.p, true, secs);
    return secs;
  }
  function stopAll() { planets.forEach(P => P.ex.stop()); duck(false); }

  /* ---------- 導覽員 ---------- */
  function buildCompanions() {
    keeper = WIMT.Characters.keeper(); pi = WIMT.Characters.littlePi();
    [[keeper, "keeper", 0.75], [pi, "pi", 0.6]].forEach(([ch, id, s]) => {
      ch.group.scale.setScalar(s); scene.add(ch.group);
      ch.group.traverse(o => { if (o.isMesh) { o.userData.companion = id; clickables.push(o); } });
    });
    keeper.group.position.set(-3, 117, 238); pi.group.position.set(-4.5, 116.5, 239);
  }
  const KEEPER_OFF = new T.Vector3(-2.15, -1.25, -4.6), PI_OFF = new T.Vector3(-3.25, -1.45, -5.2);
  function updateCompanions(dt, t) {
    [[keeper, KEEPER_OFF, 2.2], [pi, PI_OFF, 1.7]].forEach(([ch, off, rate]) => {
      const aspect = camera.aspect, o = off.clone(); o.x *= aspect < 1 ? 0.32 : Math.min(1.4, Math.max(0.55, aspect / 1.6)); if (aspect < 1) { o.y *= 1.25; o.z *= 1.9; o.x *= 1.9; }
      const target = o.applyQuaternion(camera.quaternion).add(pos);
      ch.group.position.lerp(target, Math.min(1, dt * rate));
      const toCam = new T.Vector3().subVectors(pos, ch.group.position); ch.group.rotation.y = Math.atan2(toCam.x, toCam.z) + 0.35;
      ch.update(dt, t);
    });
  }

  /* ---------- 主迴圈 ---------- */
  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
    const sp = (keys["shift"] ? 40 : 14) * dt;
    const fw = new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), rt = new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    let moved = false;
    if (keys["w"] || keys["arrowup"]) { pos.addScaledVector(fw, sp); moved = true; }
    if (keys["s"] || keys["arrowdown"]) { pos.addScaledVector(fw, -sp); moved = true; }
    if (keys["a"]) { pos.addScaledVector(rt, -sp); moved = true; }
    if (keys["d"]) { pos.addScaledVector(rt, sp); moved = true; }
    if (keys[" "] || keys["r"]) { pos.y += sp; moved = true; }
    if (keys["c"] || keys["f"]) { pos.y -= sp; moved = true; }
    if (keys["arrowleft"] || keys["q"]) { yaw += dt * 1.6; moved = true; }
    if (keys["arrowright"] || keys["e"]) { yaw -= dt * 1.6; moved = true; }
    if (joy.f || joy.s || joy.u) { pos.addScaledVector(fw, joy.f * sp * 1.3); pos.addScaledVector(rt, joy.s * sp); pos.y += joy.u * sp; moved = true; }
    if (moved && glide) { syncAngles(); glide = null; }
    if (glide) {
      glide.t += dt; const k = Math.min(1, glide.t / glide.dur), e = k < 0.5 ? 4 * k ** 3 : 1 - Math.pow(-2 * k + 2, 3) / 2;
      pos.lerpVectors(glide.from, glide.to, e); pos.y += Math.sin(Math.PI * e) * glide.from.distanceTo(glide.to) * 0.12;
      const q = lookQuat(pos, glide.lookFn()); camera.quaternion.slerp(q, Math.min(1, dt * (k > 0.8 ? 6 : 3)));
      camera.position.copy(pos);
      if (k >= 1 && glide.t > glide.dur + 0.6) { syncAngles(); glide = null; }
    } else {
      camera.position.copy(pos); camera.quaternion.setFromEuler(new T.Euler(pitch, yaw, 0, "YXZ"));
    }
    applyLayout(dt);
    planets.forEach(P => {
      P.ball.rotation.y += dt * 0.08;
      const toCam = new T.Vector3().subVectors(pos, P.root.position);
      const want = Math.atan2(toCam.x, toCam.z); let d = want - P.pivot.rotation.y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      P.pivot.rotation.y += d * Math.min(1, dt * 2);
      const near = toCam.length() < 60; P.plat.visible = near;
      if (near) P.ex.update(dt, t);
      P.nameL.material.opacity = selected && layout === "constellation" && !isNeighbor(P.p.id) ? 0.25 : 1;
    });
    updateCompanions(dt, t);
    if (humBus) { updateListener(); updateHums(); }
    renderer.render(scene, camera);
  }
  let neighborCache = {};
  function isNeighbor(id) { if (!selected) return true; if (id === selected) return true; const k = selected; if (!neighborCache[k]) { const s = new Set(); WIMT.MAP_EDGES.forEach(e => { if (e[0] === k) s.add(e[1]); if (e[1] === k) s.add(e[0]); }); WIMT.MAP_EDGES.forEach(e => { if (s.has(e[0])) s.add(e[1]); if (s.has(e[1])) s.add(e[0]); }); neighborCache[k] = s; } return neighborCache[k].has(id); }

  function init(o) {
    container = o.container; lang = o.lang || "en"; Object.assign(cb, o.callbacks || {});
    renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    scene = new T.Scene(); scene.background = new T.Color(0x04030a); scene.fog = new T.FogExp2(0x04030a, 0.0012);
    camera = new T.PerspectiveCamera(62, container.clientWidth / container.clientHeight, 0.1, 2000);
    scene.add(new T.HemisphereLight(0xbfd4ff, 0x2a1f3a, 1.0));
    const sun = new T.PointLight(0xffe2b0, 3.2, 0, 0); scene.add(sun);
    const fill = new T.DirectionalLight(0xffffff, 0.9); fill.position.set(60, 120, 160); scene.add(fill);
    clock = new T.Clock();
    buildSky(); const cons = constellationLayout(); buildPlanets(cons); buildIdeas(cons); buildSpiralPath(); buildCompanions(); bindInput();
    addEventListener("resize", () => { camera.aspect = container.clientWidth / container.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(container.clientWidth, container.clientHeight); });
    loop();
  }
  function startAudio() { const c = A.ac(); if (!humBus) { humBus = c.createGain(); humBus.gain.value = 1; humBus.connect(A.out()); } }
  function setLang(L) { lang = L; labels.forEach(l => l.redraw()); }
  function tourOrder() { return [...planets].sort((a, b) => firstYear(a.p) - firstYear(b.p)).map(P => P.p.id); }
  function talk(who, on) { (who === "pi" ? pi : keeper).talk(on); }
  function setPose(x, y, z, yw, pt) { pos.set(x, y, z); yaw = yw; pitch = pt; glide = null; }
  function select(id) { selected = id; }
  function debug() { return { pos: pos.toArray().map(v => +v.toFixed(1)), glide: glide && { t: +glide.t.toFixed(2), dur: glide.dur, to: glide.to.toArray().map(v => +v.toFixed(1)) }, kp: keeper.group.position.toArray().map(v => +v.toFixed(1)) }; }
  function setJoy(f, sd, u) { joy.f = f; joy.s = sd; joy.u = u; if ((f || sd || u) && glide) { syncAngles(); glide = null; } }
  return { setJoy, debug, init, startAudio, setLang, setLayout, getLayout: () => layout, focusPerson, overview, playExhibit, stopAll, tourOrder, talk, duck, setPose, select, snapshotKeeper: () => WIMT.Characters.snapshot(WIMT.Characters.keeper, { y: 1.0 }) };
})();
