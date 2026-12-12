/* 3D 展品：每位人物一件可以播放的小機器
 * 每個建構函式回傳 { group, update(dt, t), play() → 秒數, stop(), hold? }
 * hold: 有的話代表「按住拖曳」互動（特雷門琴）
 * 新增展品：在 EXHIBITS 加一個 key，data.js 的 exhibit 填同一個 key
 */
var WIMT = window.WIMT = window.WIMT || {};
WIMT.Exhibits = (function () {
  const A = WIMT.Audio;
  const T = THREE;
  const M = (color, o = {}) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.1 }, o));
  const GOLD = () => M(0xc9a24a, { metalness: 0.8, roughness: 0.3 });
  const BRASS = () => M(0xb08d57, { metalness: 0.7, roughness: 0.35 });
  const WOOD = () => M(0x6b4528, { roughness: 0.7 });
  const DARK = () => M(0x222228, { roughness: 0.6 });
  const box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
  const cyl = (rt, rb, h, m, seg = 24) => new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m);

  function pedestal(g, h = 0.95, w = 0.9, d = 0.9) {
    const p = box(w, h, d, M(0xe9e2d4, { roughness: 0.8 }));
    p.position.y = h / 2; g.add(p);
    const top = box(w + 0.06, 0.04, d + 0.06, M(0x2b2b30));
    top.position.y = h + 0.02; g.add(top);
    return h + 0.04;
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  /* 每個展品共用：播放中旗標與計時 */
  function base() { return { playing: false, t0: 0, bus: null }; }
  function finish(s, secs, onEnd) {
    clearTimeout(s.timer);
    s.timer = setTimeout(() => { s.playing = false; onEnd && onEnd(); }, secs * 1000);
    return secs;
  }
  function stopBus(s) { clearTimeout(s.timer); s.playing = false; if (s.bus) { s.bus.stop(); s.bus = null; } }

  const EXHIBITS = {};

  /* ── Germain：克拉尼板 ── */
  EXHIBITS.chladni = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 0.9, 0.7, 0.7);
    const stem = cyl(0.02, 0.02, 0.25, BRASS()); stem.position.y = y + 0.125; g.add(stem);
    const plateY = y + 0.26, P = 0.9;
    const plate = box(P, 0.012, P, M(0x8a8f96, { metalness: 0.85, roughness: 0.35 }));
    plate.position.y = plateY; g.add(plate);
    const N = 2600, pos = new Float32Array(N * 3), uv = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { uv[i * 2] = Math.random(); uv[i * 2 + 1] = Math.random(); }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xf3e2b3, size: 0.012 }));
    g.add(pts);
    const MODES = [[1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [3, 5], [1, 5]];
    let mode = 0;
    const f = (x, y2, m, n) => Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y2) - Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y2);
    function place() {
      for (let i = 0; i < N; i++) {
        pos[i * 3] = (uv[i * 2] - 0.5) * P; pos[i * 3 + 1] = plateY + 0.008; pos[i * 3 + 2] = (uv[i * 2 + 1] - 0.5) * P;
      }
      geo.attributes.position.needsUpdate = true;
    }
    place();
    return {
      group: g,
      update(dt) {
        if (!s.playing) return;
        const [m, n] = MODES[mode];
        for (let i = 0; i < N; i++) {
          const a = Math.abs(f(uv[i * 2], uv[i * 2 + 1], m, n)) * 0.5; // 振幅大的地方沙子被彈開
          const k = 0.03 * a * Math.min(dt * 60, 2);
          uv[i * 2] = Math.min(1, Math.max(0, uv[i * 2] + (Math.random() - 0.5) * k));
          uv[i * 2 + 1] = Math.min(1, Math.max(0, uv[i * 2 + 1] + (Math.random() - 0.5) * k));
        }
        place();
        plate.position.y = plateY + Math.sin(performance.now() * 0.08) * 0.0015;
      },
      play(onEnd) {
        stopBus(s); s.playing = true; mode = (mode + 1) % MODES.length;
        const [m, n] = MODES[mode], fr = 55 * (m * m + n * n) / 2;
        s.bus = A.bus(0.9); const t = A.now();
        A.tone(s.bus, fr, t, 4, { gain: 0.25, attack: 0.05, release: 0.6 });
        A.tone(s.bus, fr * 2.01, t, 4, { gain: 0.05, attack: 0.05, release: 0.6 });
        return finish(s, 4, onEnd);
      },
      stop() { stopBus(s); },
      label() { const [m, n] = MODES[mode]; return `mode (${m}, ${n})`; },
    };
  };

  /* ── Lovelace：音符機（白努利數旋律） ── */
  EXHIBITS.engine = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 0.75, 0.9, 0.6);
    const frame = box(0.8, 0.04, 0.45, WOOD()); frame.position.y = y + 0.02; g.add(frame);
    const cols = [];
    for (let c = 0; c < 3; c++) {
      const col = new T.Group(); col.position.set(-0.25 + c * 0.25, y + 0.04, 0);
      for (let k = 0; k < 7; k++) {
        const wheel = cyl(0.09, 0.09, 0.05, k % 2 ? BRASS() : GOLD(), 20);
        wheel.position.y = 0.06 + k * 0.075; col.add(wheel);
        for (let tth = 0; tth < 10; tth++) {
          const tooth = box(0.02, 0.04, 0.02, BRASS());
          const a = tth / 10 * Math.PI * 2; tooth.position.set(Math.cos(a) * 0.095, wheel.position.y, Math.sin(a) * 0.095);
          col.add(tooth);
        }
      }
      const axle = cyl(0.012, 0.012, 0.62, DARK()); axle.position.y = 0.31; col.add(axle);
      g.add(col); cols.push(col);
    }
    // 白努利數 B0..B20 的分母（非零項）：1, 2, 6, 30, 42, 30, 66, 2730, 6, 510, 798
    const B = [1, 2, 6, 30, 42, 30, 66, 2730, 6, 510, 798, 330, 138, 2730, 6, 870];
    const scale = [0, 2, 4, 5, 7, 9, 11, 12];
    return {
      group: g,
      update(dt) { if (s.playing) cols.forEach((c, i) => c.rotation.y += dt * (1.5 + i * 0.7) * (i % 2 ? -1 : 1)); },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.9);
        const t = A.now() + 0.05, d = 0.24;
        B.forEach((b, i) => {
          const deg = scale[b % 8], m = 60 + deg + (b % 3 === 0 ? 0 : 12) - 12;
          A.tone(s.bus, A.midi(m + 12), t + i * d, d * 0.95, { type: "triangle", gain: 0.22 });
          if (i % 4 === 0) A.tone(s.bus, A.midi(48 + scale[b % 5]), t + i * d, d * 3.8, { type: "sine", gain: 0.12, release: 0.3 });
        });
        return finish(s, B.length * d + 0.6, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Lamarr：跳頻紙卷 ── */
  EXHIBITS.hopping = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 0.85, 1.0, 0.55);
    const rollTex = canvasTex(512, 128, (c, w, h) => {
      c.fillStyle = "#efe4c8"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a2a2a";
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 60; i++) c.fillRect(i * 8.5, rnd() * (h - 10), 6, 9);
    });
    rollTex.wrapS = T.RepeatWrapping;
    const rolls = [];
    for (const side of [-1, 1]) {
      const holder = box(0.36, 0.3, 0.3, WOOD()); holder.position.set(side * 0.27, y + 0.15, 0); g.add(holder);
      const roll = cyl(0.08, 0.08, 0.3, new T.MeshStandardMaterial({ map: rollTex, roughness: 0.8 }), 32);
      roll.rotation.z = Math.PI / 2; roll.position.set(side * 0.27, y + 0.38, 0); g.add(roll); rolls.push(roll);
    }
    const link = cyl(0.008, 0.008, 0.6, BRASS()); link.rotation.z = Math.PI / 2; link.position.set(0, y + 0.38, 0); g.add(link);
    const melody = [67, 69, 71, 74, 71, 69, 67, 64, 67, 69, 71, 69];
    return {
      group: g,
      update(dt) { if (s.playing) { rollTex.offset.x += dt * 0.3; } },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.85);
        const t = A.now() + 0.05, d = 0.27;
        let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const hops = melody.map(() => Math.floor(rnd() * 88));
        // 先：竊聽者聽到的（音高亂跳）
        hops.forEach((k, i) => A.tone(s.bus, 27.5 * Math.pow(2, k / 12), t + i * d, d * 0.9, { type: "square", gain: 0.06 }));
        // 後：同步的接收端還原的旋律
        const t2 = t + melody.length * d + 0.5;
        melody.forEach((m, i) => A.tone(s.bus, A.midi(m), t2 + i * d, d * 0.9, { type: "triangle", gain: 0.22 }));
        return finish(s, (melody.length * d) * 2 + 0.8, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Lochbaum：會唱歌的聲道管 ── */
  EXHIBITS.tract = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 0.95, 1.0, 0.5);
    const segs = [];
    const mat = M(0xd98a7a, { roughness: 0.4, transparent: true, opacity: 0.92 });
    for (let i = 0; i < 8; i++) {
      const c = cyl(1, 1, 0.1, mat, 24); c.rotation.z = Math.PI / 2;
      c.position.set(-0.385 + i * 0.11, y + 0.22, 0); c.scale.set(0.08, 1, 0.08); g.add(c); segs.push(c);
    }
    const AREA = { a: [.3, .25, .35, .6, .9, 1, .95, .8], i: [.9, 1, .9, .6, .3, .18, .2, .4], u: [.6, .8, .7, .5, .6, .7, .35, .15], o: [.4, .5, .6, .8, .9, .7, .45, .3], e: [.7, .8, .7, .5, .4, .4, .5, .6] };
    let cur = AREA.a.slice(), target = AREA.a;
    // 〈Daisy Bell〉(1892) 開頭：Dai-sy, Dai-sy, give me your an-swer do
    const NOTES = [[74, 3, "a", "i"], [71, 3, "i", "i"], [67, 3, "a", "i"], [62, 3, "i", "i"], [64, 1, "i", "i"], [66, 1, "i", "i"], [67, 1, "o", "u"], [64, 2, "a", "a"], [67, 1, "a", "e"], [62, 6, "u", "u"]];
    let schedule = [];
    return {
      group: g,
      update(dt) {
        if (s.playing) {
          const el = A.now() - s.t0; const ev = schedule.filter(e => e[0] <= el).pop();
          if (ev) target = AREA[ev[1]];
        } else target = AREA.a;
        for (let i = 0; i < 8; i++) { cur[i] += (target[i] - cur[i]) * Math.min(1, dt * 10); const r = 0.03 + cur[i] * 0.09; segs[i].scale.set(r, 1, r); }
      },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.9);
        const beat = 0.26; let t = A.now() + 0.05; s.t0 = t; schedule = [];
        NOTES.forEach(([m, b, v1, v2]) => {
          const dur = b * beat;
          A.voice(s.bus, A.midi(m - 12), t, dur * 0.97, [[0, v1], [0.6, v2]], { gain: 0.55 });
          schedule.push([t - s.t0, v1], [t - s.t0 + dur * 0.6, v2]);
          t += dur;
        });
        return finish(s, t - s.t0 + 0.3, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Daubechies：小波雕塑（D4 小波用 cascade 演算法算出） ── */
  function d4psi(J = 6) { // cascade：Φ = H(z)H(z²)H(z⁴)…，ψ = G(z)Φ(z²)
    const r3 = Math.sqrt(3), h = [(1 + r3) / 4, (3 + r3) / 4, (3 - r3) / 4, (1 - r3) / 4];
    const gk = h.map((_, k) => (k % 2 ? -1 : 1) * h[3 - k]);
    const up = a => { const o = new Array(a.length * 2 - 1).fill(0); a.forEach((v, i) => o[2 * i] = v); return o; };
    const conv = (a, b) => { const o = new Array(a.length + b.length - 1).fill(0); a.forEach((v, i) => b.forEach((w, j) => o[i + j] += v * w)); return o; };
    let c = [1]; for (let j = 0; j < J; j++) c = conv(h, up(c));
    return conv(gk, up(c));
  }
  EXHIBITS.wavelet = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 0.7, 1.0, 0.5);
    const psi = d4psi(6), mx = Math.max(...psi.map(Math.abs));
    const tubes = [];
    for (let lvl = 0; lvl < 3; lvl++) {
      const sc = [0.9, 0.5, 0.28][lvl], pts = [];
      const nUse = psi.length;
      for (let i = 0; i < nUse; i += 2) pts.push(new T.Vector3((i / nUse - 0.5) * sc, psi[i] / mx * 0.18 * (lvl === 0 ? 1 : 0.8), 0));
      const curve = new T.CatmullRomCurve3(pts);
      const mat = M([0x7fc8d6, 0xc6b5ff, 0xf0a3b8][lvl], { emissive: 0x000000, metalness: 0.4, roughness: 0.3 });
      const tube = new T.Mesh(new T.TubeGeometry(curve, 200, 0.012 - lvl * 0.003, 8), mat);
      tube.position.set(lvl === 0 ? 0 : (lvl === 1 ? -0.22 : 0.3), y + 0.35 + lvl * 0.28, 0); g.add(tube); tubes.push(tube);
      const rod = cyl(0.006, 0.006, 0.35 + lvl * 0.28, DARK()); rod.position.set(tube.position.x, y + (0.35 + lvl * 0.28) / 2, -0.02); g.add(rod);
    }
    return {
      group: g,
      update(dt) {
        const el = s.playing ? A.now() - s.t0 : -1;
        tubes.forEach((tb, i) => { tb.material.emissive.setHex(el > i * 1.8 ? [0x1d4a52, 0x3a2f66, 0x5a2f45][i] : 0); tb.rotation.y += dt * 0.2 * (i + 1); });
      },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.8);
        const c = A.ac(), t = A.now() + 0.05; s.t0 = t;
        const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.7; lp.connect(s.bus.node);
        [125, 250, 500, 1000, 2000, 4000, 9000].forEach((fc, i) => lp.frequency.setValueAtTime(fc, t + i * 0.8));
        [48, 55, 60, 64, 67, 71].forEach((m, i) => A.tone(s.bus, A.midi(m), t, 6.2, { type: "sawtooth", gain: 0.06, attack: 0.1, release: 0.5, dest: lp, detune: i * 3 }));
        A.noise(s.bus, t, 6.2, { filter: "highpass", freq: 200, gain: 0.05, dest: lp });
        return finish(s, 6.4, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Chew：五度螺旋 ── */
  EXHIBITS.spiral = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 0.6, 0.8, 0.8);
    const NAMES = ["C", "G", "D", "A", "E", "B", "F#", "C#", "G#", "D#", "A#", "F"]; // 五度圈
    const order = [-1, 0, 1, 2, 3, 4, 5]; // F C G D A E B 在螺旋上的位置（F = −1）
    const spheres = {}, R = 0.22, H = 0.065;
    const pts = [];
    for (let k = -3; k <= 8; k++) {
      const a = k * Math.PI / 2, p = new T.Vector3(Math.cos(a) * R, y + 0.25 + (k + 3) * H, Math.sin(a) * R); pts.push(p);
      const sp = new T.Mesh(new T.SphereGeometry(0.035, 16, 12), M(0xe8e0ff, { emissive: 0x000000 }));
      sp.position.copy(p); g.add(sp);
      spheres[k] = sp;
    }
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, 0.006, 6), M(0x9f8fd8)));
    const center = new T.Mesh(new T.SphereGeometry(0.045, 16, 12), M(0xffd27a, { emissive: 0x6a4a00 }));
    center.position.set(0, y + 0.5, 0); g.add(center);
    void NAMES; void order;
    // 螺旋位置 k：C=0, G=1, D=2, A=3, E=4, B=5, F=−1；和弦以位置表示
    const CH = [{ m: [60, 64, 67], k: [0, 4, 1] }, { m: [57, 60, 64], k: [3, 0, 4] }, { m: [53, 57, 60], k: [-1, 3, 0] }, { m: [55, 59, 62], k: [1, 5, 2] }, { m: [60, 64, 67], k: [0, 4, 1] }];
    let lit = [], ctarget = center.position.clone();
    return {
      group: g,
      update(dt) {
        Object.entries(spheres).forEach(([k, sp]) => sp.material.emissive.setHex(lit.includes(+k) ? 0x7a5cff : 0));
        center.position.lerp(ctarget, Math.min(1, dt * 4));
        g.rotation.y += dt * 0.15;
      },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.9);
        const t = A.now() + 0.05, d = 1.1;
        CH.forEach((c, i) => {
          c.m.forEach(m => A.tone(s.bus, A.midi(m), t + i * d, d * 0.95, { type: "triangle", gain: 0.13, attack: 0.03, release: 0.3 }));
          A.tone(s.bus, A.midi(c.m[0] - 12), t + i * d, d * 0.95, { gain: 0.15 });
          setTimeout(() => {
            if (!s.playing) return; lit = c.k;
            const v = new T.Vector3(); c.k.forEach(k => v.add(spheres[k].position)); v.multiplyScalar(1 / 3); ctarget = v;
          }, (i * d + 0.05) * 1000);
        });
        return finish(s, CH.length * d + 0.4, () => { lit = []; onEnd && onEnd(); });
      },
      stop() { stopBus(s); lit = []; },
    };
  };

  /* ── Rockmore：特雷門琴（按住左右移動） ── */
  EXHIBITS.theremin = function () {
    const g = new T.Group(), s = base();
    const cab = box(0.55, 0.9, 0.35, WOOD()); cab.position.y = 0.45; g.add(cab);
    const top = box(0.6, 0.06, 0.4, M(0x3a2414)); top.position.y = 0.93; g.add(top);
    const ant = cyl(0.008, 0.008, 0.62, M(0xdddddd, { metalness: 0.9, roughness: 0.2 })); ant.position.set(0.22, 1.27, 0); g.add(ant);
    const loop = new T.Mesh(new T.TorusGeometry(0.11, 0.008, 8, 32, Math.PI * 1.6), M(0xdddddd, { metalness: 0.9, roughness: 0.2 }));
    loop.position.set(-0.36, 0.98, 0); loop.rotation.y = Math.PI / 2; g.add(loop);
    const glow = new T.Mesh(new T.SphereGeometry(0.03, 12, 8), new T.MeshBasicMaterial({ color: 0xfff1b0 }));
    glow.position.set(0.22, 1.59, 0); g.add(glow);
    let osc = null, gainN = null;
    function startVoice() {
      const c = A.ac(); s.bus = A.bus(0.8);
      osc = c.createOscillator(); osc.type = "sine";
      const sh = c.createWaveShaper(); const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 1.6); } sh.curve = cv;
      gainN = c.createGain(); gainN.gain.value = 0;
      const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 5.8; vg.gain.value = 4; vib.connect(vg); vg.connect(osc.frequency);
      osc.connect(sh); sh.connect(gainN); gainN.connect(s.bus.node); osc.start(); vib.start();
      s.bus.track(osc); s.bus.track(vib);
    }
    function setHand(nx, ny) { // nx, ny: 0..1
      if (!osc) return; const c = A.ac();
      osc.frequency.setTargetAtTime(180 * Math.pow(2, nx * 3), c.currentTime, 0.03);
      gainN.gain.setTargetAtTime(0.08 + (1 - ny) * 0.22, c.currentTime, 0.05);
    }
    return {
      group: g,
      update() { glow.material.color.setHex(s.playing ? 0xffe066 : 0x887755); },
      hold: {
        start(nx, ny) { stopBus(s); s.playing = true; startVoice(); setHand(nx, ny); },
        move(nx, ny) { setHand(nx, ny); },
        end() { if (gainN) gainN.gain.setTargetAtTime(0, A.now(), 0.08); setTimeout(() => stopBus(s), 300); osc = null; },
      },
      play(onEnd) { // 卡片按鈕：自動滑奏一段
        stopBus(s); s.playing = true; startVoice();
        const path = [[0, .35, .3], [1, .5, .2], [1.6, .45, .2], [2.4, .62, .15], [3.4, .55, .2], [4.2, .7, .1], [5.4, .4, .3]];
        path.forEach(([tt, nx, ny]) => setTimeout(() => s.playing && setHand(nx, ny), tt * 1000));
        setTimeout(() => { if (gainN) gainN.gain.setTargetAtTime(0, A.now(), 0.2); }, 6000);
        return finish(s, 6.8, () => { stopBus(s); onEnd && onEnd(); });
      },
      stop() { stopBus(s); osc = null; },
    };
  };

  /* ── Barron：活的電路（logistic map 混沌振盪器） ── */
  EXHIBITS.circuit = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 0.85, 0.9, 0.6);
    const board = box(0.8, 0.03, 0.5, M(0x1f5a3a)); board.position.y = y + 0.015; g.add(board);
    const tubes = [];
    for (let i = 0; i < 5; i++) {
      const tube = new T.Mesh(new T.CapsuleGeometry(0.045, 0.14, 6, 12), new T.MeshStandardMaterial({ color: 0x553322, emissive: 0x000000, transparent: true, opacity: 0.85 }));
      tube.position.set(-0.3 + i * 0.15, y + 0.13, -0.08); g.add(tube); tubes.push(tube);
    }
    for (let i = 0; i < 9; i++) {
      const r = box(0.06, 0.02, 0.02, M([0xc9a24a, 0x884422, 0x2255aa][i % 3])); r.position.set(-0.34 + i * 0.085, y + 0.04, 0.14); g.add(r);
    }
    let x = 0.4;
    return {
      group: g,
      update() { tubes.forEach((tb, i) => tb.material.emissive.setRGB(s.playing ? 0.6 + 0.4 * Math.random() * ((i + Math.floor(x * 10)) % 2) : 0.05, s.playing ? 0.25 : 0.02, 0.02)); },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.7);
        const c = A.ac(), t = A.now() + 0.05;
        const car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), og = c.createGain();
        car.type = "sawtooth"; mod.type = "square";
        const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 8;
        mod.connect(mg); mg.connect(car.frequency); car.connect(lp); lp.connect(og); og.connect(s.bus.node);
        const del = c.createDelay(); del.delayTime.value = 0.23; const fb = c.createGain(); fb.gain.value = 0.45;
        og.connect(del); del.connect(fb); fb.connect(del); del.connect(s.bus.node);
        A.env(og, t, 7, 0.18, 0.3, 1.5);
        let r = 3.7 + Math.random() * 0.25; x = Math.random();
        for (let k = 0; k < 56; k++) {
          x = r * x * (1 - x); const tt = t + k * 0.125;
          car.frequency.setTargetAtTime(60 + x * 520, tt, 0.02);
          mod.frequency.setTargetAtTime(3 + x * 90, tt, 0.05);
          mg.gain.setTargetAtTime(x * 300, tt, 0.05);
          lp.frequency.setTargetAtTime(300 + x * 3000, tt, 0.04);
          if (k % 16 === 15) r = 3.6 + Math.random() * 0.39;
        }
        car.start(t); mod.start(t); car.stop(t + 7.2); mod.stop(t + 7.2); s.bus.track(car); s.bus.track(mod);
        return finish(s, 7.6, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Oram：Oramics 機器（膠捲上的手繪曲線） ── */
  EXHIBITS.oramics = function () {
    const g = new T.Group(), s = base();
    const frame = box(1.0, 1.3, 0.3, M(0x3d3d44)); frame.position.y = 0.65; g.add(frame);
    let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const curves = [];
    for (let k = 0; k < 10; k++) { const pts = []; let v = 0.5; for (let i = 0; i < 64; i++) { v = Math.min(0.95, Math.max(0.05, v + (rnd() - 0.5) * 0.18)); pts.push(v); } curves.push(pts); }
    const filmTex = canvasTex(1024, 512, (c, w, h) => {
      c.fillStyle = "#16161a"; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 10; k++) {
        const x0 = 12 + k * 101, sw = 86;
        c.fillStyle = "rgba(240,235,220,0.85)"; c.fillRect(x0, 0, sw, h);
        c.fillStyle = "#16161a"; for (let y2 = 4; y2 < h; y2 += 16) { c.fillRect(x0 + 3, y2, 6, 8); c.fillRect(x0 + sw - 9, y2, 6, 8); }
        c.strokeStyle = "#111"; c.lineWidth = 7; c.beginPath();
        curves[k].forEach((v, i) => { const yy = i / 63 * h, xx = x0 + 14 + v * (sw - 28); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); });
        c.stroke();
      }
    });
    filmTex.wrapT = T.RepeatWrapping;
    const film = new T.Mesh(new T.PlaneGeometry(0.9, 0.75), new T.MeshBasicMaterial({ map: filmTex }));
    film.position.set(0, 0.85, 0.152); g.add(film);
    const lamp = box(0.9, 0.03, 0.04, new T.MeshBasicMaterial({ color: 0x777766 })); lamp.position.set(0, 0.85, 0.17); g.add(lamp);
    return {
      group: g,
      update(dt) {
        lamp.material.color.setHex(s.playing ? 0xfff4b0 : 0x777766);
        if (s.playing) filmTex.offset.y = ((A.now() - s.t0) / 7) % 1;
      },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.8);
        const c = A.ac(), t = A.now() + 0.05; s.t0 = t; const D = 7;
        const o = c.createOscillator(); o.type = "sawtooth"; const f = c.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 3;
        const gg = c.createGain(); gg.gain.value = 0; o.connect(f); f.connect(gg); gg.connect(s.bus.node);
        const o2 = c.createOscillator(); o2.type = "sine"; const g2 = c.createGain(); g2.gain.value = 0; o2.connect(g2); g2.connect(s.bus.node);
        for (let i = 0; i < 64; i++) {
          const tt = t + i / 64 * D;
          o.frequency.linearRampToValueAtTime(110 * Math.pow(2, curves[0][i] * 3), tt);
          f.frequency.linearRampToValueAtTime(300 + curves[2][i] * 4000, tt);
          gg.gain.linearRampToValueAtTime(curves[1][i] * 0.16, tt);
          o2.frequency.linearRampToValueAtTime(220 * Math.pow(2, curves[3][i] * 2), tt);
          g2.gain.linearRampToValueAtTime(curves[4][i] * 0.1, tt);
        }
        gg.gain.linearRampToValueAtTime(0, t + D + 0.2); g2.gain.linearRampToValueAtTime(0, t + D + 0.2);
        o.start(t); o2.start(t); o.stop(t + D + 0.3); o2.stop(t + D + 0.3); s.bus.track(o); s.bus.track(o2);
        return finish(s, D + 0.4, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Derbyshire：磁帶機（一個撥弦音，不同帶速） ── */
  let pluckBuf = null;
  function pluck() { // Karplus-Strong，110 Hz
    const c = A.ac(); if (pluckBuf) return pluckBuf;
    const sr = c.sampleRate, len = Math.floor(sr * 1.6), buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const P = Math.floor(sr / 110), line = new Float32Array(P); for (let i = 0; i < P; i++) line[i] = Math.random() * 2 - 1;
    let idx = 0; for (let i = 0; i < len; i++) { const a = line[idx], b = line[(idx + 1) % P]; d[i] = a; line[idx] = 0.497 * (a + b); idx = (idx + 1) % P; }
    return (pluckBuf = buf);
  }
  EXHIBITS.tape = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 0.8, 0.9, 0.5);
    const deck = box(0.8, 0.5, 0.18, M(0x8b8b86, { metalness: 0.5 })); deck.position.set(0, y + 0.25, 0); g.add(deck);
    const reels = [];
    for (const side of [-1, 1]) {
      const reel = new T.Group(); reel.position.set(side * 0.2, y + 0.32, 0.1);
      const disc = cyl(0.15, 0.15, 0.01, M(0x9aa3ad, { metalness: 0.8, roughness: 0.3 }), 32); disc.rotation.x = Math.PI / 2; reel.add(disc);
      const tapeR = cyl(side < 0 ? 0.12 : 0.07, side < 0 ? 0.12 : 0.07, 0.012, M(0x3a2a1a), 32); tapeR.rotation.x = Math.PI / 2; reel.add(tapeR);
      for (let k = 0; k < 3; k++) { const hole = box(0.03, 0.09, 0.014, DARK()); hole.position.set(Math.cos(k * 2.09) * 0.05, Math.sin(k * 2.09) * 0.05, 0.002); hole.rotation.z = k * 2.09; reel.add(hole); }
      g.add(reel); reels.push(reel);
    }
    const rates = [1, 1, 2, 1, 1.5, 1, 0.75, 2, 1, 1, 2, 1, 1.335, 1.5, 0.89, 1];
    return {
      group: g,
      update(dt) { if (s.playing) reels.forEach(r => r.rotation.z -= dt * 4); },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.9);
        const c = A.ac(), t = A.now() + 0.05, d = 0.2, buf = pluck();
        for (let rep = 0; rep < 2; rep++) rates.forEach((r, i) => {
          const src = c.createBufferSource(); src.buffer = buf; src.playbackRate.value = r;
          const gg = c.createGain(); const tt = t + (rep * rates.length + i) * d; A.env(gg, tt, d * 1.8, 0.6, 0.002, 0.1);
          src.connect(gg); gg.connect(s.bus.node); src.start(tt); src.stop(tt + d * 2); s.bus.track(src);
        });
        A.noise(s.bus, t + 1.6, 2.4, { freq: 300, freqTo: 5000, q: 6, gain: 0.08, attack: 1.2, release: 0.8 });
        return finish(s, rates.length * 2 * d + 0.5, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Oliveros：蓄水池裡的手風琴 ── */
  EXHIBITS.cistern = function () {
    const g = new T.Group(), s = base();
    const pool = cyl(0.55, 0.55, 0.3, M(0x5d6066, { roughness: 0.9 }), 40); pool.position.y = 0.15; g.add(pool);
    const water = cyl(0.5, 0.5, 0.02, M(0x1b2a3a, { metalness: 0.6, roughness: 0.1 }), 40); water.position.y = 0.3; g.add(water);
    const acc = new T.Group(); acc.position.set(0, 0.85, 0);
    const kb = box(0.12, 0.42, 0.18, M(0x9b1d2a)); kb.position.x = -0.2; acc.add(kb);
    const bass = box(0.12, 0.42, 0.18, M(0x9b1d2a)); bass.position.x = 0.2; acc.add(bass);
    const keys = box(0.02, 0.38, 0.1, M(0xf2efe6)); keys.position.set(-0.27, 0, 0); acc.add(keys);
    const bellows = []; for (let i = 0; i < 7; i++) { const b = box(0.035, 0.4, 0.17, M(i % 2 ? 0x1c1c22 : 0xd8d0c0)); b.position.x = -0.12 + i * 0.04; acc.add(b); bellows.push(b); }
    const stand = cyl(0.02, 0.02, 0.5, DARK()); stand.position.y = 0.55; g.add(stand);
    g.add(acc);
    const ripples = [];
    for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.RingGeometry(0.1, 0.11, 40), new T.MeshBasicMaterial({ color: 0x9fc5e8, transparent: true, opacity: 0 })); r.rotation.x = -Math.PI / 2; r.position.y = 0.315; g.add(r); ripples.push(r); }
    return {
      group: g,
      update(dt) {
        const el = s.playing ? A.now() - s.t0 : 99;
        const squeeze = el < 3.5 ? 1 + Math.sin(el * 2) * 0.25 : 1;
        bellows.forEach((b, i) => b.position.x = (-0.12 + i * 0.04) * squeeze);
        ripples.forEach((r, i) => { const p = ((el * 0.25 + i / 3) % 1); r.scale.setScalar(1 + p * 4); r.material.opacity = s.playing ? (1 - p) * 0.5 * Math.max(0, 1 - el / 16) : 0; });
      },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.9);
        const c = A.ac(), t = A.now() + 0.05; s.t0 = t;
        const rv = A.reverb(9, 1.6); const wet = c.createGain(); wet.gain.value = 0.9; rv.connect(wet); wet.connect(s.bus.node);
        const dry = c.createGain(); dry.gain.value = 0.35; dry.connect(s.bus.node); dry.connect(rv);
        const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1400; bp.Q.value = 0.6; bp.connect(dry);
        [50, 57, 62, 65, 69].forEach((m, i) => { // D 小調和弦
          A.tone(s.bus, A.midi(m), t, 3.2, { type: "square", gain: 0.05, attack: 0.25, release: 0.6, dest: bp, detune: -6 });
          A.tone(s.bus, A.midi(m), t, 3.2, { type: "sawtooth", gain: 0.05, attack: 0.25, release: 0.6, dest: bp, detune: 6 + i });
        });
        return finish(s, 13, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Radigue：ARP 2500 長音 ── */
  EXHIBITS.arp = function () {
    const g = new T.Group(), s = base();
    const cab = box(1.1, 1.25, 0.35, M(0x2a2a2e)); cab.position.y = 0.625; g.add(cab);
    const panel = box(1.0, 0.75, 0.01, M(0x1a1a1c)); panel.position.set(0, 0.9, 0.18); g.add(panel);
    const sliders = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) {
      const sl = box(0.035, 0.035, 0.03, M(r < 3 ? 0xe8e8e8 : 0xd04020)); sl.position.set(-0.43 + c * 0.095, 0.62 + r * 0.1, 0.2); g.add(sl); sliders.push(sl);
    }
    const kbd = box(1.0, 0.06, 0.25, M(0xf1eee6)); kbd.position.set(0, 0.32, 0.3); g.add(kbd);
    return {
      group: g,
      update() {
        const el = s.playing ? A.now() - s.t0 : 0;
        sliders.forEach((sl, i) => sl.position.x = -0.43 + (i % 10) * 0.095 + (s.playing ? Math.sin(el * 0.2 + i) * 0.02 : 0));
      },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.9);
        const t = A.now() + 0.05; s.t0 = t; const D = 22;
        // 筆電喇叭放不出 55 Hz，主體移到 110–330 Hz；兩個差 0.4 Hz 的音慢慢拍動
        [[110, 0.2], [110.4, 0.18], [220.6, 0.1], [331.2, 0.06], [165.3, 0.08], [55, 0.12]].forEach(([f, gn], i) =>
          A.tone(s.bus, f, t + i * 0.4, D - i * 0.4, { type: i < 2 ? "triangle" : "sine", gain: gn, attack: 1.2, release: 5 }));
        return finish(s, D + 0.3, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Carlos：Moog 模組合成器＋巴哈 C 大調前奏曲 BWV 846 ── */
  EXHIBITS.moog = function () {
    const g = new T.Group(), s = base();
    const cab = box(1.1, 0.8, 0.35, WOOD()); cab.position.y = 1.15; g.add(cab);
    const face = box(1.02, 0.7, 0.01, M(0x18181a)); face.position.set(0, 1.15, 0.18); g.add(face);
    const knobs = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
      const k = cyl(0.025, 0.025, 0.03, M(0x0b0b0b), 12); k.rotation.x = Math.PI / 2; k.position.set(-0.42 + c * 0.105, 0.95 + r * 0.2, 0.2); g.add(k); knobs.push(k);
      const dot = box(0.004, 0.012, 0.002, M(0xffffff)); dot.position.set(0, 0.018, 0.016); k.add(dot);
    }
    const table = box(1.15, 0.7, 0.5, WOOD()); table.position.y = 0.35; g.add(table);
    const kb = box(1.0, 0.05, 0.22, M(0xf3f0e8)); kb.position.set(0, 0.73, 0.1); g.add(kb);
    for (let i = 0; i < 20; i++) if ([1, 3, 6, 8, 10].includes(i % 12)) { const bk = box(0.03, 0.03, 0.12, M(0x111111)); bk.position.set(-0.48 + i * 0.05, 0.77, 0.05); g.add(bk); }
    const BARS = [[48, 52, 55, 60, 64], [48, 50, 57, 62, 65], [47, 50, 55, 62, 65], [48, 52, 55, 60, 64]];
    return {
      group: g,
      update(dt) { if (s.playing) knobs.forEach((k, i) => k.rotation.y += dt * Math.sin(i) * 2); },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.85);
        const c = A.ac(), t = A.now() + 0.05, d = 0.14; let n = 0;
        BARS.forEach(b => { for (let rep = 0; rep < 2; rep++) [0, 1, 2, 3, 4, 2, 3, 4].forEach(j => {
          const tt = t + n * d, f = c.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 6;
          f.frequency.setValueAtTime(3500, tt); f.frequency.exponentialRampToValueAtTime(400, tt + d * 1.6); f.connect(s.bus.node);
          A.tone(s.bus, A.midi(b[j]), tt, j < 2 ? d * 8 : d * 1.7, { type: "sawtooth", gain: 0.11, dest: f, release: 0.06 });
          n++;
        }); });
        return finish(s, n * d + 0.8, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Ciani：Buchla 接線＋啵、氣泡 ── */
  EXHIBITS.buchla = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 0.8, 1.0, 0.5);
    const panel = box(0.95, 0.5, 0.12, M(0x1d1d22)); panel.position.set(0, y + 0.25, -0.1); panel.rotation.x = -0.35; g.add(panel);
    const jacks = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) {
      const j = cyl(0.012, 0.012, 0.02, M([0xe63946, 0xf1c40f, 0x3498db, 0x2ecc71][r]), 10); j.rotation.x = Math.PI / 2 - 0.35;
      j.position.set(-0.4 + c * 0.09, y + 0.1 + r * 0.11, -0.05 - r * 0.04); g.add(j); jacks.push(j.position.clone());
    }
    const cables = [];
    const cols = [0xff4d6d, 0xffd166, 0x06d6a0, 0x4cc9f0, 0xb388ff, 0xff9f1c];
    for (let i = 0; i < 6; i++) {
      const a = jacks[(i * 7) % 40], b = jacks[(i * 13 + 5) % 40];
      const mid = a.clone().add(b).multiplyScalar(0.5); mid.z += 0.12; mid.y -= 0.12;
      const tube = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, mid, b), 30, 0.008, 6), M(cols[i], { emissive: 0x000000 }));
      g.add(tube); cables.push(tube);
    }
    return {
      group: g,
      update() { cables.forEach((cb, i) => cb.material.emissive.setHex(s.playing && Math.random() < 0.3 ? cols[i] : 0)); },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.9);
        const t = A.now() + 0.05;
        A.noise(s.bus, t, 0.08, { freq: 900, q: 2, gain: 0.5 });                        // 啵
        A.tone(s.bus, 380, t, 0.12, { glideTo: 90, gain: 0.35, release: 0.05 });
        A.noise(s.bus, t + 0.25, 2.2, { freq: 2500, freqTo: 1200, q: 0.8, gain: 0.07, attack: 0.15, release: 0.8 }); // 倒
        for (let i = 0; i < 70; i++) {                                                   // 氣泡
          const tt = t + 0.35 + Math.random() * 2.6, f0 = 600 + Math.random() * 1800;
          A.tone(s.bus, f0, tt, 0.05 + Math.random() * 0.05, { glideTo: f0 * 1.8, gain: 0.05 + Math.random() * 0.05, attack: 0.003, release: 0.03 });
        }
        return finish(s, 3.4, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Spiegel：金唱片＋Music Mouse 風格即興 ── */
  EXHIBITS.record = function () {
    const g = new T.Group(), s = base();
    const y = pedestal(g, 1.0, 0.7, 0.4);
    const holder = box(0.6, 0.6, 0.05, M(0x2a2a30)); holder.position.set(0, y + 0.3, -0.05); g.add(holder);
    const recTex = canvasTex(512, 512, (c, w, h) => {
      const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      gr.addColorStop(0, "#f6d77a"); gr.addColorStop(1, "#b88a2a"); c.fillStyle = gr; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill();
      c.strokeStyle = "rgba(90,60,10,0.35)"; for (let r = 60; r < 250; r += 4) { c.beginPath(); c.arc(w / 2, h / 2, r, 0, 7); c.stroke(); }
      c.fillStyle = "#7a5a14"; c.font = "bold 26px serif"; c.textAlign = "center"; c.fillText("THE SOUNDS OF EARTH", w / 2, h / 2 + 8);
    });
    const disc = new T.Mesh(new T.CircleGeometry(0.26, 64), new T.MeshStandardMaterial({ map: recTex, metalness: 0.7, roughness: 0.3 }));
    disc.position.set(0, y + 0.3, -0.02); g.add(disc);
    const SCALE = [0, 2, 3, 5, 7, 9, 10]; // dorian
    return {
      group: g,
      update(dt) { disc.rotation.z -= dt * (s.playing ? 1.2 : 0.1); },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.85);
        const t = A.now() + 0.05, d = 0.18; let p = 7;
        for (let i = 0; i < 40; i++) {
          p = Math.max(0, Math.min(16, p + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]));
          const deg = q => 62 + SCALE[q % 7] + 12 * Math.floor(q / 7);
          A.tone(s.bus, A.midi(deg(p)), t + i * d, d * 0.9, { type: "triangle", gain: 0.13 });
          A.tone(s.bus, A.midi(deg(p + 2) - 12), t + i * d, d * 0.9, { type: "triangle", gain: 0.09 });
          if (i % 4 === 0) A.tone(s.bus, A.midi(deg(Math.floor(p / 2)) - 24), t + i * d, d * 3.9, { type: "sine", gain: 0.12 });
        }
        return finish(s, 40 * d + 0.4, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Amacher：兩支喇叭，耳朵自己產生的差音 ── */
  EXHIBITS.speakers = function () {
    const g = new T.Group(), s = base();
    const cones = [];
    for (const side of [-1, 1]) {
      const cab = box(0.38, 1.05, 0.34, M(0x1b1b1f)); cab.position.set(side * 0.38, 0.525, 0); g.add(cab);
      for (const [yy, r] of [[0.75, 0.12], [0.35, 0.09]]) {
        const cone = new T.Mesh(new T.CircleGeometry(r, 32), M(0x55555c, { roughness: 0.9 }));
        cone.position.set(side * 0.38, yy, 0.172); g.add(cone); cones.push(cone);
      }
    }
    return {
      group: g,
      update() { cones.forEach(c => c.position.z = 0.172 + (s.playing ? Math.random() * 0.004 : 0)); },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.8);
        const t = A.now() + 0.05;
        A.tone(s.bus, 2000, t, 7, { gain: 0.11, attack: 0.3, release: 0.5 });
        A.tone(s.bus, 2400, t + 2, 5, { gain: 0.11, attack: 0.3, release: 0.5 });   // 差音 400 Hz、2f1−f2 = 1600 Hz
        return finish(s, 7.3, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  /* ── Herndon：麥克風＋神經網路合唱 ── */
  EXHIBITS.voice = function () {
    const g = new T.Group(), s = base();
    const stand = cyl(0.012, 0.012, 1.35, DARK()); stand.position.y = 0.675; g.add(stand);
    const footM = cyl(0.18, 0.2, 0.03, DARK(), 24); footM.position.y = 0.015; g.add(footM);
    const mic = new T.Mesh(new T.CapsuleGeometry(0.035, 0.08, 6, 12), M(0x888890, { metalness: 0.8, roughness: 0.3 })); mic.position.y = 1.42; g.add(mic);
    const nodes = [], layers = [3, 5, 5, 3];
    const lineMat = new T.LineBasicMaterial({ color: 0xc6b5ff, transparent: true, opacity: 0.35 });
    const pos = [];
    layers.forEach((n, l) => { for (let i = 0; i < n; i++) {
      const p = new T.Vector3(-0.45 + l * 0.3, 1.5 + (i - (n - 1) / 2) * 0.13, -0.15);
      const sp = new T.Mesh(new T.SphereGeometry(0.025, 12, 8), M(0xc6b5ff, { emissive: 0x000000 })); sp.position.copy(p); g.add(sp); nodes.push(sp);
      pos.push({ l, p });
    } });
    const segs = []; pos.forEach(a => pos.forEach(b => { if (b.l === a.l + 1) segs.push(a.p, b.p); }));
    g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(segs), lineMat));
    return {
      group: g,
      update() { const el = A.now(); nodes.forEach((n, i) => n.material.emissive.setRGB(s.playing ? 0.3 + 0.3 * Math.sin(el * 6 + i) : 0, s.playing ? 0.15 : 0, s.playing ? 0.5 : 0)); },
      play(onEnd) {
        stopBus(s); s.playing = true; s.bus = A.bus(0.85);
        const c = A.ac(), t = A.now() + 0.05;
        const rv = A.reverb(3, 2.5); const wet = c.createGain(); wet.gain.value = 0.5; rv.connect(wet); wet.connect(s.bus.node);
        const dry = c.createGain(); dry.gain.value = 0.8; dry.connect(s.bus.node); dry.connect(rv);
        [[48, "a"], [55, "o"], [60, "i"], [64, "u"], [67, "e"]].forEach(([m, v], i) => {
          const seq = ["a", "o", "i", "u", "e"]; const k = seq.indexOf(v);
          A.voice(s.bus, A.midi(m), t + i * 0.25, 6.5 - i * 0.25, [[0, seq[k]], [0.3, seq[(k + 1) % 5]], [0.6, seq[(k + 2) % 5]], [0.9, seq[(k + 3) % 5]]], { gain: 0.28, attack: 0.6, release: 1, dest: dry });
        });
        return finish(s, 7, onEnd);
      },
      stop() { stopBus(s); },
    };
  };

  function make(key) { return (EXHIBITS[key] || EXHIBITS.chladni)(); }
  return { make, keys: Object.keys(EXHIBITS) };
})();
