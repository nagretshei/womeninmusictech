/* 共用聲音工具：Web Audio API，全部即時合成，不用音檔 */
var WIMT = window.WIMT = window.WIMT || {};
WIMT.Audio = (function () {
  let ctx = null, master = null, comp = null, reverbCache = {};
  function ac() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      master = ctx.createGain(); master.gain.value = 0.55;
      master.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function out() { ac(); return master; }
  function now() { return ac().currentTime; }

  /* 一個「聲部匯流排」：每個展品播放時建一個，stop() 時淡出並斷開 */
  function bus(level = 1) {
    const c = ac(), g = c.createGain();
    g.gain.value = level; g.connect(api.route || master);   // route：太空版把展品聲音送進星球的 PannerNode
    const nodes = [];
    return {
      node: g, track(n) { nodes.push(n); return n; },
      stop(fade = 0.25) {
        const t = c.currentTime;
        g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t);
        g.gain.linearRampToValueAtTime(0, t + fade);
        setTimeout(() => { nodes.forEach(n => { try { n.stop && n.stop(); } catch (e) {} }); try { g.disconnect(); } catch (e) {} }, (fade + 0.1) * 1000);
      },
    };
  }

  function env(g, t0, dur, peak, a = 0.01, r = 0.08) {
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + a);
    g.gain.setValueAtTime(peak, t0 + Math.max(a, dur - r));
    g.gain.linearRampToValueAtTime(0, t0 + dur);
  }

  function tone(b, freq, t0, dur, o = {}) {
    const c = ac(), osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || "sine"; osc.frequency.setValueAtTime(freq, t0);
    if (o.detune) osc.detune.value = o.detune;
    if (o.glideTo) osc.frequency.exponentialRampToValueAtTime(o.glideTo, t0 + dur);
    env(g, t0, dur, o.gain ?? 0.2, o.attack ?? 0.01, o.release ?? 0.08);
    osc.connect(g); g.connect(o.dest || b.node);
    osc.start(t0); osc.stop(t0 + dur + 0.05); b.track(osc);
    return { osc, g };
  }

  let noiseBuf = null;
  function noise(b, t0, dur, o = {}) {
    const c = ac();
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = c.createBiquadFilter(); f.type = o.filter || "bandpass";
    f.frequency.setValueAtTime(o.freq || 1000, t0); f.Q.value = o.q ?? 1;
    if (o.freqTo) f.frequency.exponentialRampToValueAtTime(o.freqTo, t0 + dur);
    const g = c.createGain(); env(g, t0, dur, o.gain ?? 0.2, o.attack ?? 0.005, o.release ?? 0.05);
    s.connect(f); f.connect(g); g.connect(o.dest || b.node);
    s.start(t0); s.stop(t0 + dur + 0.05); b.track(s);
    return { s, f, g };
  }

  /* 人造殘響：指數衰減的雜訊脈衝響應 */
  function reverb(seconds = 3, decay = 2.5) {
    const key = seconds + ":" + decay;
    const c = ac();
    if (!reverbCache[key]) {
      const len = Math.floor(c.sampleRate * seconds), buf = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
      reverbCache[key] = buf;
    }
    const conv = c.createConvolver(); conv.buffer = reverbCache[key];
    return conv;
  }

  const VOWELS = { a: [800, 1150, 2900], e: [450, 1800, 2600], i: [280, 2250, 3000], o: [450, 800, 2830], u: [325, 700, 2530] };
  /* 母音人聲：鋸齒波 → 三個共振峰帶通。vowels: [[時間比例, 母音], ...] */
  function voice(b, freq, t0, dur, vowels, o = {}) {
    const c = ac(), src = c.createOscillator(); src.type = "sawtooth";
    src.frequency.setValueAtTime(freq, t0);
    const vib = c.createOscillator(), vg = c.createGain();
    vib.frequency.value = 5.2; vg.gain.value = freq * 0.012; vib.connect(vg); vg.connect(src.frequency);
    const g = c.createGain(); env(g, t0, dur, o.gain ?? 0.5, o.attack ?? 0.06, o.release ?? 0.12);
    const gains = [1, 0.5, 0.25];
    for (let k = 0; k < 3; k++) {
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 9 + k * 3;
      vowels.forEach(([p, v], j) => {
        const t = t0 + p * dur;
        if (j === 0) f.frequency.setValueAtTime(VOWELS[v][k], t);
        else f.frequency.linearRampToValueAtTime(VOWELS[v][k], t);
      });
      const fg = c.createGain(); fg.gain.value = gains[k];
      src.connect(f); f.connect(fg); fg.connect(g);
    }
    g.connect(o.dest || b.node);
    src.start(t0); src.stop(t0 + dur + 0.1); vib.start(t0); vib.stop(t0 + dur + 0.1);
    b.track(src); b.track(vib);
  }

  const midi = m => 440 * Math.pow(2, (m - 69) / 12);
  const api = { ac, out, now, bus, tone, noise, reverb, voice, env, midi, VOWELS, route: null };
  return api;
})();
