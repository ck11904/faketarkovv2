'use strict';
// ═════════ 局外配樂：即時合成的軍事陰沉曲風（低音長音、戰鼓、行軍小鼓、低弦頓弓、銅管動機）═════════
const MUS = {
  on: false, bar: 0, next: 0, BPM: 76, root: [0, 0, -4, -7, 0, -2, -4, -5], minor: [1, 1, 0, 1, 1, 0, 0, 0],
  f: n => 73.416 * Math.pow(2, n / 12), // n：相對 D2 的半音
  init() { const c = AU.ctx; this.g = c.createGain(); this.g.gain.value = 0; const lp = this.lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; this.g.connect(lp); lp.connect(AU.master); this.rv = c.createGain(); this.rv.gain.value = 1.15; this.rv.connect(this.g); const cv = c.createConvolver(), n = c.sampleRate * 3.6 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let h = 0; h < 2; h++) { const a = b.getChannelData(h); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += ((Math.random() * 2 - 1) - y) * lerp(.55, .06, Math.sqrt(t)); a[i] = y * Math.pow(1 - t, 2.6); } } cv.buffer = b; this.send = c.createGain(); this.send.gain.value = .5; this.send.connect(cv); cv.connect(this.rv); const N = this.nz = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = N.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1; },
  env(t, a, d, v, wet = .4) { const c = AU.ctx, g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(this.g); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.send); } return g; },
  osc(ty, f, t, d, to, det = 0) { const o = AU.ctx.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + d); return o; },
  flt(ty, f, q, to) { const b = AU.ctx.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; },
  noise(t, d, to) { const s = AU.ctx.createBufferSource(); s.buffer = this.nz; s.connect(to); s.start(t, Math.random() * 1.2, d); return s; },
  // 戰鼓：音高急降的正弦＋皮面敲擊
  taiko(t, v, f = 84) { const g = this.env(t, .004, .75, v, .55), o = this.osc('sine', f * 1.9, t, .9, g); o.frequency.exponentialRampToValueAtTime(f * .55, t + .16); const h = this.env(t, .002, .09, v * .55, .3); this.noise(t, .12, this.flt('lowpass', 900, .7, h)); },
  snare(t, v) { const g = this.env(t, .002, .11, v, .6); this.noise(t, .14, this.flt('bandpass', 2100, .8, g)); const b = this.env(t, .002, .07, v * .5, .2); this.osc('triangle', 190, t, .1, b); },
  clang(t, v) { const g = this.env(t, .003, 2.4, v, .9); for (const [f, a] of [[211, 1], [347, .7], [523, .55], [787, .3]]) { const q = AU.ctx.createGain(); q.gain.value = a * .3; q.connect(g); this.osc('sine', f * (1 + Math.random() * .012), t, 2.5, q); } },
  // 低弦頓弓
  cello(t, n, v, d = .17) { const g = this.env(t, .012, d, v, .35), l = this.flt('lowpass', 1100, 1.2, g); l.frequency.setValueAtTime(1500, t); l.frequency.exponentialRampToValueAtTime(340, t + d); for (const q of [-7, 6]) this.osc('sawtooth', this.f(n), t, d + .1, l, q); },
  // 銅管長音：濾波器隨力度打開
  brass(t, n, d, v) { const c = AU.ctx, g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .14); g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d + .25); g.connect(this.g); const w = c.createGain(); w.gain.value = .75; g.connect(w); w.connect(this.send); const l = this.flt('lowpass', 300, .9, g); l.frequency.setValueAtTime(260, t); l.frequency.linearRampToValueAtTime(1250, t + .3); l.frequency.linearRampToValueAtTime(520, t + d + .2); for (const q of [-9, 0, 8]) this.osc('sawtooth', this.f(n), t, d + .3, l, q); },
  // 長音墊底：根音、五度與三度
  pad(t, r, mi, d, v) { const c = AU.ctx; for (const [n, a, ty] of [[r - 12, 1, 'sawtooth'], [r, .7, 'sawtooth'], [r + 7, .4, 'sawtooth'], [r + 12 + (mi ? 3 : 4), .26, 'triangle']]) { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * a, t + d * .3); g.gain.linearRampToValueAtTime(.0001, t + d * 1.25); g.connect(this.g); const w = c.createGain(); w.gain.value = .5; g.connect(w); w.connect(this.send); const l = this.flt('lowpass', 230 + 90 * Math.random(), .8, g); l.frequency.linearRampToValueAtTime(420, t + d * .6); l.frequency.linearRampToValueAtTime(200, t + d * 1.2); for (const q of [-6, 7]) this.osc(ty, this.f(n), t, d * 1.28, l, q); } },
  play(b, t) {
    const B = 60 / this.BPM, i = b % 8, s = [0, 1, 2, 3, 3, 0, 2, 3][(b >> 3) % 8], r = this.root[i], mi = this.minor[i]; this.pad(t, r, mi, B * 4, .085);
    this.taiko(t, s ? .5 : .30, 78); if (s) { this.taiko(t + B * 2.5, .28, 92); if (i % 2) { this.taiko(t + B * 3, .3, 84); this.taiko(t + B * 3.5, .36, 84); } } if (s === 3) this.taiko(t + B * 2, .4, 70);
    if (s >= 1) for (let k = 0; k < 16; k++) { const ac = k % 4 === 0 ? 1 : k % 4 === 3 ? .55 : k % 2 ? .18 : .34; if (s === 1 && k % 2) continue; this.snare(t + B * k / 4 + Math.random() * .006, .055 * ac * (s === 3 ? 1.3 : 1) * (i === 7 ? 1 + k / 14 : 1)); }
    if (s >= 2) { const P = [0, 0, 12, 0, mi ? 3 : 4, 0, 7, 5]; for (let k = 0; k < 8; k++)this.cello(t + B * k / 2, r + P[k], k % 2 ? .075 : .11); }
    if (s === 3) { const M = [[[0, 24, 2], [2, 27, 1], [3, 26, 1]], [[0, 24, 3], [3, 22, 1]], [[0, 20, 2], [2, 24, 2]], [[0, 22, 1.5], [1.5, 20, .5], [2, 17, 2]], [[0, 24, 1], [1, 27, 1], [2, 31, 2]], [[0, 29, 2], [2, 27, 1], [3, 26, 1]], [[0, 27, 2], [2, 24, 2]], [[0, 25, 4]]][i]; for (const [q, n, d] of M) { this.brass(t + B * q, n, B * d * .95, .075); this.brass(t + B * q, n - 12, B * d * .95, .060); } }
    if (i === 0 || (s === 0 && i === 4)) this.clang(t + B * (s ? 0 : 2), .10); if (s === 0 && Math.random() < .6) this.taiko(t + B * 3.5, .16, 110); if (i === 7 && s < 3) for (let k = 0; k < 6; k++)this.taiko(t + B * (2.5 + k * .25), .12 + k * .05, 96);
  },
  // 每 250 毫秒檢查：在基地時淡入並排程下一小節；進戰局淡出
  tick() {
    const c = AU.ctx, v = CFG.mus === undefined ? .5 : CFG.mus, want = c && c.state === 'running' && !RAIDING && !BUSY && v > 0 && !document.hidden; if (!c) return; if (!this.g) { if (!want) return; this.init(); } const now = c.currentTime;
    if (want) { if (!this.on) { this.on = true; if (this.next < now) this.next = now + .15; } this.g.gain.setTargetAtTime(v * 1.7, now, .9); if (this.next < now) this.next = now + .1; while (this.next < now + 1.4) { this.play(this.bar++, this.next); this.next += 240 / this.BPM; } } else if (this.on) { this.on = false; this.g.gain.cancelScheduledValues(now); this.g.gain.setTargetAtTime(0, now, BUSY || RAIDING ? .45 : .2); this.bar = (this.bar + 7 >> 3) << 3; }
  },
};
setInterval(() => MUS.tick(), 250);
