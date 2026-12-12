/* 兩位導覽員（three.js 幾何體組成的 Q 版角色）
 * keeper：賽巴斯汀·那個誰（館長，林哪位老師的化身）— 光頭、兩側白髮、細框眼鏡、黑襯衫、金錶、太空頭盔
 * pi：小皮 — 白色圓角方頭、黑螢幕臉、發光笑眼、天線發光球、發光耳機
 * 每個角色回傳 { group, update(dt, t), talk(on) }
 */
var WIMT = window.WIMT = window.WIMT || {};
WIMT.Characters = (function () {
  const T = THREE;
  const std = (color, o = {}) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.05 }, o));
  const sph = (r, m, ws = 32, hs = 24) => new T.Mesh(new T.SphereGeometry(r, ws, hs), m);
  function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }

  function keeper() {
    const g = new T.Group(), body = new T.Group(); g.add(body);
    const SKIN = std(0xf6c7a0, { roughness: 0.7, emissive: 0x5a2c18, emissiveIntensity: 0.55 }), SHIRT = std(0x1d2238, { roughness: 0.8 }), HAIR = std(0xeeeeee, { roughness: 0.9 });
    // 頭（大頭身）
    const head = new T.Group(); head.position.y = 1.15; body.add(head);
    const skull = sph(0.42, SKIN); skull.scale.set(1, 1.02, 0.95); head.add(skull);
    const shine = sph(0.1, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })); shine.position.set(-0.13, 0.3, 0.2); shine.scale.set(1.4, 0.6, 0.4); head.add(shine);
    // 兩側白髮
    [-1, 1].forEach(s => {
      for (let k = 0; k < 4; k++) { const tuft = sph(0.1, HAIR, 12, 10); tuft.position.set(s * 0.39, 0.05 - k * 0.07, -0.05 - k * 0.06); tuft.scale.set(0.7, 1, 1.1); head.add(tuft); }
      const ear = sph(0.08, SKIN, 12, 10); ear.position.set(s * 0.42, -0.02, 0.02); ear.scale.set(0.5, 1, 0.8); head.add(ear);
    });
    // 眼睛（大大的、亮點）
    const eyes = [];
    [-1, 1].forEach(s => {
      const e = sph(0.055, std(0x1a1a1a, { roughness: 0.2 }), 16, 12); e.position.set(s * 0.14, 0.03, 0.37); head.add(e); eyes.push(e);
      const hl = sph(0.018, new T.MeshBasicMaterial({ color: 0xffffff }), 8, 6); hl.position.set(s * 0.14 + 0.02, 0.055, 0.42); head.add(hl);
      // 細框眼鏡
      const rim = new T.Mesh(new T.TorusGeometry(0.1, 0.012, 8, 28), std(0x6b3e2a, { metalness: 0.4 })); rim.position.set(s * 0.15, 0.03, 0.4); rim.scale.set(1.15, 0.85, 1); head.add(rim);
      const arm = new T.Mesh(new T.BoxGeometry(0.012, 0.012, 0.32), std(0x6b3e2a)); arm.position.set(s * 0.29, 0.04, 0.24); head.add(arm);
      const blush = new T.Mesh(new T.CircleGeometry(0.05, 16), new T.MeshBasicMaterial({ color: 0xff9a9a, transparent: true, opacity: 0.55 })); blush.position.set(s * 0.25, -0.1, 0.36); blush.rotation.y = s * 0.5; head.add(blush);
    });
    const bridge = new T.Mesh(new T.BoxGeometry(0.08, 0.012, 0.012), std(0x6b3e2a)); bridge.position.set(0, 0.04, 0.42); head.add(bridge);
    // 眉毛、鼻子、嘴
    [-1, 1].forEach(s => { const b = new T.Mesh(new T.BoxGeometry(0.1, 0.02, 0.02), HAIR); b.position.set(s * 0.15, 0.16, 0.38); b.rotation.z = s * -0.15; head.add(b); });
    const nose = sph(0.04, SKIN, 12, 10); nose.position.set(0, -0.05, 0.41); head.add(nose);
    const mouth = new T.Mesh(new T.TorusGeometry(0.07, 0.014, 8, 20, Math.PI), std(0x7a3030)); mouth.position.set(0, -0.15, 0.37); mouth.rotation.z = Math.PI; head.add(mouth);
    const mouthOpen = sph(0.045, std(0x5a1f1f), 12, 10); mouthOpen.position.set(0, -0.17, 0.36); mouthOpen.scale.set(1.2, 0, 0.5); head.add(mouthOpen);
    // 身體：黑襯衫
    const torso = new T.Mesh(new T.CapsuleGeometry(0.26, 0.25, 8, 16), SHIRT); torso.position.y = 0.55; body.add(torso);
    const collar = new T.Mesh(new T.ConeGeometry(0.08, 0.12, 3), SKIN); collar.position.set(0, 0.78, 0.2); collar.rotation.x = Math.PI; body.add(collar);
    // 手臂：指尖相合（招牌動作）
    [-1, 1].forEach(s => {
      const up = new T.Mesh(new T.CapsuleGeometry(0.075, 0.22, 6, 10), SHIRT); up.position.set(s * 0.3, 0.6, 0.08); up.rotation.set(-0.6, 0, s * 0.35); body.add(up);
      const fore = new T.Mesh(new T.CapsuleGeometry(0.07, 0.2, 6, 10), SHIRT); fore.position.set(s * 0.17, 0.5, 0.26); fore.rotation.set(-1.3, 0, s * -0.9); body.add(fore);
      const hand = sph(0.075, SKIN, 12, 10); hand.position.set(s * 0.05, 0.55, 0.36); hand.scale.set(0.8, 1.2, 0.8); body.add(hand);
      if (s > 0) { const watch = new T.Mesh(new T.TorusGeometry(0.068, 0.026, 8, 20), std(0xd8b24a, { metalness: 0.9, roughness: 0.25, emissive: 0x3a2a00 })); watch.position.set(0.13, 0.52, 0.29); watch.rotation.set(-0.3, -0.9, 0); body.add(watch); }
    });
    // 腿
    [-1, 1].forEach(s => { const leg = new T.Mesh(new T.CapsuleGeometry(0.08, 0.15, 6, 10), std(0x2a2a30)); leg.position.set(s * 0.11, 0.17, 0); body.add(leg); const shoe = sph(0.09, std(0x111111), 12, 8); shoe.position.set(s * 0.11, 0.04, 0.05); shoe.scale.set(1, 0.6, 1.4); body.add(shoe); });
    // 太空裝背包＋頭盔
    const pack = new T.Mesh(new T.BoxGeometry(0.38, 0.4, 0.16), std(0xd9dde3, { metalness: 0.3 })); pack.position.set(0, 0.62, -0.28); body.add(pack);
    const ring = new T.Mesh(new T.TorusGeometry(0.33, 0.04, 10, 32), std(0xd9dde3, { metalness: 0.5, roughness: 0.3 })); ring.position.y = 0.82; ring.rotation.x = Math.PI / 2; body.add(ring);
    const helmet = sph(0.62, new T.MeshPhysicalMaterial({ color: 0xbfe3ff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false }));
    helmet.position.y = 1.12; body.add(helmet);
    const glint = new T.Mesh(new T.TorusGeometry(0.5, 0.012, 6, 30, 1.0), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); glint.position.set(0, 1.12, 0.3); glint.rotation.z = 2.2; body.add(glint);
    const antLight = sph(0.035, new T.MeshBasicMaterial({ color: 0xffd27a })); antLight.position.set(0.18, 0.92, -0.32); body.add(antLight);
    let talking = false;
    return {
      group: g, head,
      talk(on) { talking = on; },
      update(dt, t) {
        body.position.y = Math.sin(t * 1.6) * 0.08;
        body.rotation.z = Math.sin(t * 0.9) * 0.05;
        head.rotation.z = Math.sin(t * 1.1) * 0.06;
        const open = talking ? Math.max(0, Math.sin(t * 18) * 0.5 + Math.sin(t * 7) * 0.5) : 0;
        mouthOpen.scale.y = open * 0.9; mouth.visible = !talking;
        const blink = (t % 4) < 0.12 ? 0.1 : 1; eyes.forEach(e => e.scale.y = blink);
        antLight.material.color.setHSL(0.12, 1, 0.5 + 0.3 * Math.sin(t * 4));
      },
    };
  }

  function littlePi() {
    const g = new T.Group(), body = new T.Group(); g.add(body);
    const WHITE = std(0xf2efe8, { roughness: 0.45 }), BLACK = std(0x15151a, { roughness: 0.4 });
    const head = new T.Group(); head.position.y = 0.95; body.add(head);
    const shell = sph(0.42, WHITE); shell.scale.set(1.25, 0.95, 0.95); head.add(shell);
    // 螢幕臉：可切換表情的貼圖
    const faceCanvas = document.createElement("canvas"); faceCanvas.width = 256; faceCanvas.height = 160;
    const faceTex = new T.CanvasTexture(faceCanvas); faceTex.colorSpace = T.SRGBColorSpace;
    function drawFace(mode, mouthOpen) {
      const c = faceCanvas.getContext("2d"); c.fillStyle = "#0b0b10"; c.fillRect(0, 0, 256, 160);
      c.strokeStyle = "#ffe6a0"; c.lineWidth = 12; c.lineCap = "round"; c.shadowColor = "#ffcf6a"; c.shadowBlur = 16;
      if (mode === "wink") { c.beginPath(); c.arc(80, 78, 26, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.moveTo(196, 58); c.lineTo(166, 76); c.lineTo(196, 94); c.stroke(); }
      else if (mode === "blink") { c.beginPath(); c.moveTo(58, 74); c.lineTo(102, 74); c.moveTo(154, 74); c.lineTo(198, 74); c.stroke(); }
      else { c.beginPath(); c.arc(80, 78, 26, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(176, 78, 26, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      c.shadowBlur = 0; c.fillStyle = "#ff8aa0";
      if (mouthOpen > 0.05) { c.beginPath(); c.ellipse(128, 118, 16, 6 + mouthOpen * 12, 0, 0, Math.PI * 2); c.fill(); }
      else { c.strokeStyle = "#ffe6a0"; c.lineWidth = 6; c.beginPath(); c.arc(128, 104, 14, 0.2, Math.PI - 0.2); c.stroke(); c.beginPath(); c.ellipse(132, 122, 7, 9, 0, 0, Math.PI * 2); c.fill(); }
      faceTex.needsUpdate = true;
    }
    drawFace("happy", 0);
    // 球面片：phi 從 −x 起算，π/2 是正前方 +z
    // 圓角螢幕：獨立一片貼在臉前（避免和頭殼重疊閃爍）
    const scrShape = new T.Shape(); const sw = 0.36, sh = 0.23, rr = 0.09;
    scrShape.moveTo(-sw + rr, -sh); scrShape.lineTo(sw - rr, -sh); scrShape.quadraticCurveTo(sw, -sh, sw, -sh + rr); scrShape.lineTo(sw, sh - rr); scrShape.quadraticCurveTo(sw, sh, sw - rr, sh);
    scrShape.lineTo(-sw + rr, sh); scrShape.quadraticCurveTo(-sw, sh, -sw, sh - rr); scrShape.lineTo(-sw, -sh + rr); scrShape.quadraticCurveTo(-sw, -sh, -sw + rr, -sh);
    const scrGeo = new T.ShapeGeometry(scrShape, 12); const uv = scrGeo.attributes.uv, pp = scrGeo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + sw) / (2 * sw), (pp.getY(i) + sh) / (2 * sh));
    const screen = new T.Mesh(scrGeo, new T.MeshBasicMaterial({ map: faceTex })); screen.position.set(0, -0.02, 0.405); head.add(screen);
    // 耳機
    [-1, 1].forEach(s => {
      const cup = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.1, 24), BLACK); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.53, 0, 0); head.add(cup);
      const glow = new T.Mesh(new T.TorusGeometry(0.1, 0.018, 8, 24), new T.MeshBasicMaterial({ color: 0xffd98a })); glow.rotation.y = Math.PI / 2; glow.position.set(s * 0.59, 0, 0); head.add(glow);
    });
    // 天線
    const base = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 0.06, 16), BLACK); base.position.y = 0.4; head.add(base);
    const stalk = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0, 0.42, 0), new T.Vector3(0.05, 0.55, 0), new T.Vector3(-0.02, 0.66, 0)), 12, 0.012, 6), BLACK); head.add(stalk);
    const bulb = sph(0.06, new T.MeshBasicMaterial({ color: 0xfff2c4 }), 16, 12); bulb.position.set(-0.02, 0.7, 0); head.add(bulb);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, "rgba(255,230,160,0.9)"); gr.addColorStop(1, "rgba(255,230,160,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    halo.scale.set(0.35, 0.35, 1); halo.position.copy(bulb.position); head.add(halo);
    // 身體＋音符徽章
    const torso = new T.Mesh(new T.CylinderGeometry(0.24, 0.28, 0.42, 24), WHITE); torso.position.y = 0.38; body.add(torso);
    const badge = new T.Mesh(new T.CircleGeometry(0.09, 20), new T.MeshBasicMaterial({ map: canvasTex(64, 64, (c) => { c.fillStyle = "#f2efe8"; c.fillRect(0, 0, 64, 64); c.fillStyle = "#15151a"; c.font = "bold 50px serif"; c.textAlign = "center"; c.fillText("♫", 32, 50); }) }));
    badge.position.set(0, 0.42, 0.265); body.add(badge);
    [-1, 1].forEach(s => { const arm = new T.Mesh(new T.CapsuleGeometry(0.065, 0.2, 6, 10), WHITE); arm.position.set(s * 0.33, 0.4, 0); arm.rotation.z = s * 0.4; body.add(arm); const hand = sph(0.075, BLACK, 12, 10); hand.position.set(s * 0.4, 0.25, 0.02); body.add(hand); });
    const jet = new T.Mesh(new T.ConeGeometry(0.12, 0.25, 16), new T.MeshBasicMaterial({ color: 0x7fd8ff, transparent: true, opacity: 0.6 })); jet.position.y = 0.06; jet.rotation.x = Math.PI; body.add(jet);
    let talking = false, faceT = 0;
    return {
      group: g, head,
      talk(on) { talking = on; },
      update(dt, t) {
        body.position.y = Math.sin(t * 2.2 + 1) * 0.1;
        head.rotation.z = Math.sin(t * 1.4) * 0.12;
        jet.scale.y = 0.8 + Math.random() * 0.4;
        faceT += dt;
        if (faceT > 0.08) { faceT = 0;
          const mode = (t % 5) < 0.15 ? "blink" : ((t % 11) < 1.2 ? "wink" : "happy");
          drawFace(mode, talking ? Math.abs(Math.sin(t * 16)) : 0); }
      },
    };
  }

  /* 把角色拍成頭像（對話框用） */
  function snapshot(make, opts = {}) {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(256, 256); r.outputColorSpace = T.SRGBColorSpace;
    const sc = new T.Scene(); sc.add(new T.HemisphereLight(0xffffff, 0x445566, 2.2)); const dl = new T.DirectionalLight(0xffffff, 1.4); dl.position.set(1, 2, 3); sc.add(dl);
    const ch = make(); ch.update(0, 1); sc.add(ch.group);
    const cam = new T.PerspectiveCamera(30, 1, 0.1, 10); cam.position.set(0.25, opts.y || 1.1, 2.6); cam.lookAt(0, opts.y || 1.1, 0);
    r.render(sc, cam); const url = r.domElement.toDataURL(); r.dispose(); return url;
  }

  return { keeper, littlePi, snapshot };
})();
