'use strict';
// ═════════ 喘息與哀號：都以聲道共振合成。喘息跟著體力快慢輕重變化；重傷且沒有止痛時，任何角色都會哀號 ═════════
const GR = {
  // g：逐段 {d 秒, f:[起,迄] 基頻倍率, v:[F1,F2,F3] 起, w: 迄, a 聲帶, h 氣音, s 齒擦音}
  synth(g, per, o = {}) {
    const sr = 24000, T = 1 / sr, [f0, fs, , ro] = per, N = Math.ceil((g.reduce((s, q) => s + q.d, 0) + .06) * sr), out = new Float32Array(N), y1 = new Float64Array(6), y2 = new Float64Array(6), A = new Float64Array(6), B = new Float64Array(6), C = new Float64Array(6), co = (i, f, b) => { const r = Math.exp(-PI * b * T); C[i] = -r * r; B[i] = 2 * r * Math.cos(TAU * Math.min(f, sr * .46) * T); A[i] = 1 - B[i] - C[i]; }, rz = (i, x) => { const y = A[i] * x + B[i] * y1[i] + C[i] * y2[i]; y2[i] = y1[i]; y1[i] = y; return y; };
    const tr = rnd(4.6, 7.2), p0 = rnd(6), bw = o.bw || 1; let ph = 0, jt = 1, sh = 1, al = 0, n0 = 0, a = 0, h = 0, s = 0, am = 1, hp = 0, k = 0, t0 = 0, lp = 0; co(3, 3450 * fs, 280 * bw); co(4, 4400 * fs, 380 * bw); co(5, 5600, 2400);
    for (let i = 0; i < N; i++) {
      const t = i * T; while (k < g.length - 1 && t >= t0 + g[k].d) { t0 += g[k].d; k++; } const q = g[k], u = clamp((t - t0) / q.d), e = smooth(0, 1, u); if (!(i & 31)) { const w = q.w || q.v; co(0, lerp(q.v[0], w[0], e) * fs, (90 + 60 * (q.h || 0)) * bw); co(1, lerp(q.v[1], w[1], e) * fs, (120 + 80 * (q.h || 0)) * bw); co(2, lerp(q.v[2], w[2], e) * fs, 190 * bw); am = 1 + (Math.random() - .5) * (o.fl || .25); }
      const end = t > N * T - .09 ? clamp((N * T - t) / .09) : 1, sl = q.at || .0016; a += ((q.a || 0) * end - a) * sl; h += ((q.h || 0) * end - h) * sl; s += ((q.s || 0) * end - s) * sl; const f = f0 * lerp(q.f ? q.f[0] : 1, q.f ? q.f[1] : 1, e) * (1 + .028 * Math.sin(TAU * tr * t + p0) + .012 * Math.sin(TAU * 11.3 * t));
      ph += f * jt * T; if (ph >= 1) { ph -= 1; jt = 1 + (Math.random() - .5) * .05 * (1 + ro); sh = 1 + (Math.random() - .5) * .22 * (1 + ro); al ^= 1; } const oq = .56, z = ph / oq; let gl = 0; if (z < 1) gl = 2 * z - 3 * z * z; gl *= sh * (al ? 1 - (q.r === undefined ? ro * .3 : q.r) : 1);
      const sw = o.sw ? 1 + .16 * Math.sin(TAU * tr * .62 * t + p0 * 2) + .07 * Math.sin(TAU * 9.1 * t) : 1, n = Math.random() * 2 - 1; n0 += (n - n0) * .62; const x = gl * a * sw * 1.5 + n0 * (h * am * .62 + a * (ph < oq ? .12 : .04)); let y = rz(4, rz(3, rz(2, rz(1, rz(0, x))))); y += n0 * h * am * (o.air || .10); y += rz(5, n) * s * am * .7; hp += (y - hp) * .018; lp += (y - hp - lp) * (o.lp || 1); out[i] = lp;
    }
    let m = 1e-6; for (const v of out) m = Math.max(m, Math.abs(v)); const dr = o.dr || 1.6; for (let i = 0; i < N; i++) out[i] = Math.tanh(out[i] / m * dr) / Math.tanh(dr) * .85 * Math.min(1, i / 120, (N - i) / 600); const b = AU.ctx.createBuffer(1, N, sr); b.getChannelData(0).set(out); return b;
  },
  // 哀號的種類：悶哼、慘叫、咬牙、抽氣後呻吟、齒間吸氣、啜泣似的斷續呻吟
  KIND: (() => { const A = [740, 1240, 2500], a = [620, 1260, 2450], u = [520, 1350, 2400], o = [500, 950, 2400], m = [290, 1080, 2250], i = [560, 1700, 2750], R = rnd; return [
    () => [{ d: R(.10, .16), f: [.9, 1.15], v: u, a: .5, h: .25 }, { d: R(.45, .7), f: [1.2, 1.02], v: a, w: u, a: .8, h: .18 }, { d: R(.35, .55), f: [1.0, .72], v: u, w: o, a: .5, h: .32 }, { d: .22, f: [.72, .7], v: o, a: 0, h: .3 }],
    () => [{ d: .09, f: [1.1, 1.45], v: u, a: .6, h: .3 }, { d: R(.3, .5), f: [1.5, 1.72], v: a, w: A, a: 1, h: .12, r: .35 }, { d: R(.3, .5), f: [1.7, 1.25], v: A, a: .95, h: .16, r: .45 }, { d: R(.3, .45), f: [1.2, .78], v: A, w: u, a: .55, h: .34 }, { d: .25, v: u, a: 0, h: .34 }],
    () => [{ d: .07, f: [1, 1.1], v: m, a: .5 }, { d: R(.5, .8), f: [1.12, 1.38], v: m, w: [330, 1150, 2250], a: .9, h: .04, r: .5 }, { d: R(.2, .35), f: [1.35, .95], v: m, a: .7, h: .06, r: .3 }, { d: R(.35, .5), v: u, w: o, a: 0, h: .5 }],
    () => [{ d: R(.28, .4), v: i, w: [640, 1850, 2850], a: 0, h: .55, at: .0006 }, { d: .06, v: a, a: 0, h: 0 }, { d: R(.5, .8), f: [1.3, 1.0], v: A, w: a, a: .85, h: .22 }, { d: R(.3, .5), f: [.98, .74], v: a, w: u, a: .4, h: .4 }],
    () => [{ d: R(.3, .45), v: [420, 2000, 2900], a: 0, h: .05, s: .6, at: .0007 }, { d: .07, v: a, a: 0, h: 0 }, { d: R(.12, .18), f: [1.2, 1.35], v: a, a: .75, h: .2 }, { d: R(.4, .65), f: [1.3, .82], v: A, w: u, a: .7, h: .28 }],
    () => { const L = []; for (let k = 0, n = 2 + (Math.random() * 2 | 0); k < n; k++) L.push({ d: R(.13, .2), f: [1.35 - k * .08, 1.15 - k * .08], v: a, w: u, a: .75 - k * .1, h: .3, at: .004 }, { d: R(.07, .12), v: i, a: 0, h: .28, at: .004 }); L.push({ d: R(.5, .8), f: [1.1, .72], v: a, w: o, a: .6, h: .32 }, { d: .2, v: o, a: 0, h: .3 }); return L; },
  ]; })(),
  C: {}, K: [],
  groan(k, vp) { const q = `gr${k}|${vp}`, n = AU.buf[q]; if (!n) { AU.buf[q] = [this.synth(this.KIND[k](), VO.PERS[vp], { dr: 1.15, sw: 1 })]; if (this.K.push(q) > 40) delete AU.buf[this.K.shift()]; } else if (n.length < 2) n.push(this.synth(this.KIND[k](), VO.PERS[vp], { dr: 1.15, sw: 1 })); return q; },
  // 喘息：lv 0 鼻息 1 張口 2 急喘；x 0 吸 1 呼
  air(lv, x) {
    const q = `br${lv}${x}`; if (AU.buf[q]) return q; const P = [118, 1, 1, .2], L = []; for (let j = 0; j < 3; j++) { const r = rnd(.9, 1.1), I = [[380, 1500, 2500], [560, 1750, 2750], [640, 1700, 2700]][lv], E = [[330, 1150, 2300], [520, 1180, 2400], [650, 1220, 2450]][lv]; const d = [1.0, .72, .46][lv] * r;
      L.push(x ? this.synth([{ d: d * .16, v: E, a: 0, h: .9, at: lv > 1 ? .004 : .0018 }, { d: d * .34, f: [.95, .88], v: E, w: [E[0] * .92, E[1] * .96, E[2]], a: lv > 1 ? .10 : 0, h: .8, at: .0012 }, { d: d * .5, f: [.85, .75], v: E, w: [E[0] * .75, E[1] * .88, E[2] * .96], a: 0, h: .12, at: .00022 }], P, { dr: .7, fl: .5, bw: 1.9, air: [.05, .09, .12][lv], lp: [.35, .6, .75][lv] })
        : this.synth([{ d: d * .5, v: [I[0] * .85, I[1] * .9, I[2]], w: I, a: 0, h: .8, at: .0003 }, { d: d * .2, v: I, w: [I[0] * 1.08, I[1] * 1.06, I[2] * 1.03], a: 0, h: .9, at: .0005 }, { d: d * .3, v: I, a: 0, h: 0, at: .0009 }], P, { dr: .7, fl: .4, bw: 2.1, air: [.08, .15, .2][lv], lp: [.4, .7, .85][lv] })); } AU.buf[q] = L; return q;
  },
  // 重傷的部位數：骨折、重度出血、壞死，或血量低於四分之一
  sev(hp, mx, p) { let n = 0; for (const z of ZONES) if (hp[z] <= (mx && mx[z] || BODY[z]) * .25 || p && (p.fx[z] || p.hb[z])) n++; return n; },
};
Object.assign(RD, {
  // 體力越低喘得越急越重；停下來之後慢慢平復
  pant(dt) {
    const p = this.p, b = p.pt || (p.pt = { e: 0, x: 0, t: 0 }), off = this.over || p.holding || (p.moT || 0) > this.t; const tg = Math.max(clamp(1.06 - p.stam / 100) * (p.run ? 1 : .94), (p.gasp || 0) * .95, Math.min(.5, Object.keys(p.hb).length * .2 + (p.pain || 0) * .25)); b.e += (tg - b.e) * (1 - Math.exp(-dt * (tg > b.e ? 1.5 : .42))); if (p.gasp > .9 && !b.g) { b.g = 1; b.x = 0; b.t = 0; b.e = Math.max(b.e, .8); } if (!(p.gasp > .5)) b.g = 0;
    b.t -= dt; if (off || b.t > 0) return; if (b.e < .33 || !AU.ctx || AU.ctx.state !== 'running') { b.x = 0; return; } const e = b.e, lv = e > .78 ? 2 : e > .52 ? 1 : 0, T = lerp(2.7, .88, smooth(.3, 1, e)) * rnd(.93, 1.07), d = T * (b.x ? .55 : .45), base = [1, .72, .46][lv], v = lerp(.05, .5, smooth(.3, .95, e)) * (b.x ? 1 : .78) * rnd(.88, 1.1); const f = S.eq.face && ['gp5', 'm50', 'respir'].includes(S.eq.face.t);
    AU.play(GR.air(lv, b.x), null, { v: v * (f ? 1.15 : 1), rate: clamp(base / (d * .92), .72, 1.35) * (f ? .86 : 1), occ: f ? .55 : 0, rev: this.ind ? .06 : 0, ind: this.ind }); if (f) AU.play('click', null, { v: .035 + v * .05, rate: b.x ? .5 : .7, at: .02 }); b.x ^= 1; b.t = d;
  },
  moanAt(a, k, me) {
    if (!AU.ctx || AU.ctx.state !== 'running') return 0; if (a && a.vp === undefined) a.vp = a.mate ? (a.id || 0) % VO.PERS.length : Math.floor(Math.random() * VO.PERS.length); const at = me ? null : a.hc || vadd(a.pos, [0, 1.4, 0]); if (at && this.cam && hyp(...vsub(at, this.cam)) > 55) return 0;
    const q = GR.groan(k, me ? 1 : a.vp), o = at ? this.occ(at) : 0, s = AU.play(q, at, me ? { v: .5, rev: this.ind ? .22 : .1, ind: this.ind } : { v: 1.05, r: 3.4, rev: this.ind ? .42 : .24, occ: o * .8, ind: this.ind, max: 55 }); if (s) { const w = me ? this.p : a; w.moS = s; w.moE = this.t + s.buffer.duration / s.playbackRate.value; } return s ? s.buffer.duration : 0;
  },
  hush(a) { if (a.moS) { if (a.moE > this.t) try { a.moS.stop(AU.ctx.currentTime + .05); } catch (e) { } a.moS = null; } },
  moanUpd(dt) {
    const p = this.p, cli = CP.on && !NET.host; if (this.range) return; if ((this.moK = (this.moK || 0) - dt) > 0) return; const st = .2; this.moK = st; const now = this.t, gap = n => rnd(5.5, 10) / (1 + Math.min(3, n - 1) * .22);
    // 玩家
    const dn = this.over === 'down', n = !this.over || dn ? Math.max(dn ? 1 : 0, GR.sev(p.hp, p.mx, p)) : 0; if (!n || this.buf('pk') > 0) { p.moN = 0; if (this.over && !dn || this.buf('pk') > 0) this.hush(p); } else { if (!p.moN) p.moN = now + rnd(.7, 1.3); else if (now >= p.moN) { const k = p.pain > .9 && Math.random() < .35 ? 1 : pick([0, 2, 3, 4, 5, 0, 2]), d = this.moanAt(null, k, 1); p.moT = now + Math.max(.9, d) + .15; p.moN = now + d + gap(n); this.noise(p.pos, 20, 0); if (CP.on) CP.ev(['mo', 0, k]); if (!this.moTip && !dn) { this.moTip = 1; this.toast('重傷讓你忍不住哀號，附近的人都聽得到；止痛藥可以壓住', 'bad'); } } }
    if (cli) return; let one = 0; for (const a of this.ai) { if (a.dead) { this.hush(a); continue; } if (a.dummy || a.net) continue; const c = GR.sev(a.hp, a.hm); if (!c) { a.moN = 0; continue; } if (!a.moN) { a.moN = now + rnd(.9, 2); continue; } if (now < a.moN) continue; if (one || (a.vt || 0) - 2.5 > now || VO.until > now && Math.random() < .7) { a.moN = now + rnd(.4, 1); continue; } one = 1; const k = a.state === 'combat' ? pick([0, 1, 2, 4]) : pick([0, 2, 3, 5, 3, 0]); a.moN = now + gap(c) + .9; this.moanAt(a, k); if (CP.on) CP.ev(['mo', a.nid, k]); if (this.sv) this.noise(a.pos, 20, 0, a); }
  },
});
{ const o = { update: RD.update, spawnAI: RD.spawnAI, killAI: RD.killAI, die: RD.die };
  RD.update = function (dt) { const r = o.update.call(this, dt); this.pant(dt); this.moanUpd(dt); return r; };
  RD.spawnAI = function (...a) { const q = o.spawnAI.apply(this, a); if (q && q.hp && !q.hm) q.hm = { ...q.hp }; return q; };
  RD.killAI = function (a, ...b) { this.hush(a); return o.killAI.call(this, a, ...b); };
  RD.die = function (...a) { if (this.p) this.hush(this.p); return o.die.apply(this, a); };
}
