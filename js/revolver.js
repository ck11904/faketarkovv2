'use strict';
// ═════════ 轉輪手槍：彈巢擺出、退殼桿退殼、逐發裝填、合上；每發轉動一格 ═════════
const RV = {
  cap: d => d.icap + 1,
  // 從待擊膛室開始依序：還沒打的子彈在前，打過的空殼在最後
  cham(g) { const n = this.cap(IT[g.t]), L = Array(n).fill(null); let k = 0; if (g.ch) L[k++] = { t: g.ch }; for (let i = g.int.length - 1; i >= 0 && k < n; i--) L[k++] = { t: g.int[i] }; const H = g.hull || []; for (let j = 0; j < H.length && n - 1 - j >= k; j++) L[n - 1 - j] = { t: H[H.length - 1 - j], h: 1 }; return L; },
  live: g => g.int.length + (g.ch ? 1 : 0),
  // 新裝的子彈排在最後擊發
  put(g, t) { if (!g.ch && !g.int.length) g.ch = t; else g.int.unshift(t); },
  norm(g) { if (g && g.int && IT[g.t].rev && !g.ch && g.int.length) g.ch = g.int.pop(); },
  // 空殼網格：只有彈殼，底火有擊發痕
  hull(t) { const c = this.H || (this.H = {}); if (!c[t]) { const k = new GK(), L = IT[t].cal === '127' ? 5.2 : 3.28, r = IT[t].cal === '127' ? .75 : .48; k.brass(); k.L([[0, 0], [0, r + .07], [.14, r + .07], [.18, r - .04], [.28, r - .04], [.32, r], [L, r - .01], [L, r - .05], [.5, r - .06], [.5, 0]], 0, 0, 20); k.shiny(); k.X(-.012, .01, 0, 0, .24, .24, 14, .01); k.dark(); k.X(-.02, 0, 0, 0, .07, .07, 10, .005); const b = k.done(); c[t] = G.mesh(b); } return c[t]; },
  x0(m) { return m.bb ? m.bb[0][0] : 0; },
};
Object.assign(RD, {
  revOpen() {
    const g = this.curItem(), d = IT[g.t]; if (this.act) return; const n = RV.cap(d), H = (g.hull || []).length; if (RV.live(g) >= n) return this.toast('彈巢已滿'); if (!this.shells().length && !H) return this.toast('彈掛與口袋裡沒有這個口徑的子彈', 'bad'); this.act = { k: 'rev', ph: 'open', t: 0, d: .46 * this.tM(), s: {} }; AU.play('click', null, { v: .6 });
  },
  revPh(ph, d) { const a = this.act; a.ph = ph; a.t = 0; a.d = d * this.tM(); a.s = {}; },
  revNext() { const a = this.act, g = this.curItem(); const c = !a.stop && RV.live(g) < RV.cap(IT[g.t]) && this.shells()[0]; if (!c) return this.revPh('cl', .40); a.am = { t: c.t }; a.slot = RV.live(g); this.revPh('ld', .54 * (1 - .4 * SK.k('mag'))); },
  revUpd() {
    const a = this.act, g = this.curItem(), u = a.t / a.d; if (!g || !IT[g.t].rev) { this.act = null; return; }
    if (a.ph === 'open') { if (u > .42) this.once('o', 'boltb', .9); if (u >= 1) { (g.hull || []).length ? this.revPh('ej', .74) : this.revNext(); } }
    else if (a.ph === 'ej') { if (u > .36 && this.once('e', 'revej', 1)) { const M = this.cyM, H = g.hull || []; for (const t of H) { this.eject(0, t); const c = this.cas[this.cas.length - 1]; if (c) { if (M) c.p = vadd(M4.pt(M, (this.A.cyl.a - 1.5) * .01, this.A.cyl.cy * .01, 0), [rnd(-.012, .012), rnd(-.012, .012), rnd(-.012, .012)]); c.v = vadd(vmul(this.mzl[1], -rnd(.5, 1.1)), [rnd(-.25, .25), rnd(-.5, .1), rnd(-.25, .25)]); } } AU.play('casing', null, { v: .3, at: .34 }); g.hull = []; } if (u >= 1) this.revNext(); }
    else if (a.ph === 'ld') { if (u > .62 && this.once('r', 'round', .9)) { const c = this.shells()[0]; if (c) { const t = c.t; if (--c.n <= 0) takeOut(S, c); RV.put(g, t); SK.add('mag', .5); this.hudGun(); } } if (u >= 1) this.revNext(); }
    else if (a.ph === 'cl') { if (u > .60) this.once('c', 'boltf', 1); if (u >= 1) { this.act = null; RV.norm(g); this.hudGun(); } }
  },
  // 每格更新：擺出量、彈巢角度、退殼桿、槍身姿勢都用阻尼跟隨，段落之間不會跳
  revTick(dt) {
    const A = this.A, c = A && A.cyl, a = this.act && this.act.k === 'rev' ? this.act : null, V = this.rv || (this.rv = { o: 0, a: 0, e: 0, P: [0, 0, 0, 0] }); if (!c) { this.rv = null; return; } const u = a ? a.t / a.d : 0, st = TAU / c.n;
    const o = !a ? 0 : a.ph === 'open' ? smooth(.30, .85, u) : a.ph === 'cl' ? 1 - smooth(.12, .60, u) : 1; V.o = a ? o : damp(V.o, 0, 18, dt); V.e = a && a.ph === 'ej' ? kf(u, [[.24, 0], [.38, 1], [.52, 1], [.62, 0]]) : 0;
    let tg = V.b || 0; const R = a && a.ph !== 'open' && a.ph !== 'cl', th = -1.75; if (R) { const s = a.ph === 'ld' ? a.slot : 0; tg = (-.35 - th - c.f0) / st - s; } else if (a && a.ph === 'cl') { tg = Math.round(V.a / c.n) * c.n; V.b = tg; } V.a = damp(V.a, tg, R ? 13 : a ? 11 : 24, dt); if (!a && Math.abs(V.a - tg) < .004 && tg) { V.a -= tg; V.b = 0; }
    const T = !a ? [0, 0, 0, 0] : a.ph === 'open' ? [.8, .15, -.25, .25] : a.ph === 'ej' ? [1, lerp(.95, .3, smooth(.66, 1, u)), -.25, .30] : a.ph === 'ld' ? [1.15, .12, .22, .14] : [.5 * (1 - smooth(.5, 1, u)), .10 * (1 - smooth(.5, 1, u)), .35 * (1 - smooth(.55, 1, u)), .05]; { const v = V.v || (V.v = [0, 0, 0, 0]), n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, w = a && a.ph === 'cl' ? 22 : 17; for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) { v[i] += ((T[i] - V.P[i]) * w * w - 2 * w * v[i]) * h; V.P[i] += v[i] * h; } } // 臨界阻尼：起步與停下都平順
  },
  // 彈巢的變換：繞吊臂軸擺到左側，同時往外讓開扳機護弓
  cylMat(M) { const c = this.A.cyl, V = this.rv, o = V ? V.o : 0, t = -1.75 * o; return o > 0 ? M4.chain(M, M4.t(0, c.hy * .01, (c.hz - .55 * smooth(0, .5, o)) * .01), M4.rx(t), M4.t(0, -c.hy * .01, -c.hz * .01)) : M; },
  // 膛室 k（從待擊位置數）中心在彈巢座標的位置（公分）
  chPos(k) { const c = this.A.cyl, t = c.f0 + (k + (this.rv ? this.rv.a : 0)) * TAU / c.n; return [c.a, c.cy + Math.cos(t) * c.cr, Math.sin(t) * c.cr]; },
  revDraw(V, M0) {
    const c = this.A.cyl, g = this.curItem(), R = this.rv || { a: 0, e: 0, o: 0 }, CM = this.cyM = this.cylMat(M0), rot = M4.chain(CM, M4.t(0, c.cy * .01, 0), M4.rx(R.a * TAU / c.n), M4.t(0, -c.cy * .01, 0)); V.push({ m: this.gm.cyl, mat: rot }, { m: this.gm.ext, mat: M4.chain(CM, M4.t(-R.e * c.rod * .01, 0, 0)) });
    RV.cham(g).forEach((q, k) => { if (!q) return; const m = q.h ? RV.hull(q.t) : this.shellM(q.t), p = this.chPos(k); V.push({ m, mat: M4.mul(CM, M4.t((p[0] - .10 - (q.h ? R.e * c.rod : 0)) * .01 - RV.x0(m), p[1] * .01, p[2] * .01)) }); });
  },
  // 左手：推開彈巢、壓退殼桿、從下方取彈塞進膛室、推回
  revPose(a, u, rest, mOn) {
    const c = this.A.cyl, V = this.rv, T = V.P, I = M4.id(), at = (x, y, z) => vmul(M4.pt(this.cylMat(I), x * .01, y * .01, z * .01), 100), side = (x, ou) => { const p = at(x, c.cy, 0); return [p[0], p[1] + .2, p[2] - ou]; }, far = [-6, -24, -9], out = { P: [-.06 * T[0], .075 * T[0], -.03 * T[0]], p: T[1], r: T[2], y: T[3], pose: 'LG', rd: null }; const hold = side(4.4, 2.2);
    if (a.ph === 'open') out.lo = kf(u, [[0, rest], [.28, [4.4, c.cy, -3.4]], [.85, hold], [1, hold]]);
    else if (a.ph === 'ej') { const p = at(c.rx + 1.2 - V.e * c.rod, c.cy, 0), q = [p[0] + 1.2, p[1] + .4, p[2]]; out.lo = kf(u, [[0, hold], [.20, [q[0] + 1.5, q[1], q[2]]], [.24, q], [.62, q], [.8, hold], [1, far]]); }
    else if (a.ph === 'ld') { const k = this.chPos(a.slot), p = at(k[0] - 3.2, k[1], k[2]), e = at(k[0] - .1, k[1], k[2]), w = kf(u, [[0, [far[0], far[1], far[2]]], [.38, [p[0] - 3.2, p[1] + .4, p[2] - .3]], [.46, p], [.62, e], [.70, [e[0] - 1.6, e[1], e[2]]], [1, far]]); out.lo = w; out.pose = 'PN'; out.R = [-.80, .62, 0]; if (u < .62) out.rd = [w[0] - RV.x0(this.shellM(a.am.t)) * 100, w[1], w[2]]; }
    else out.lo = kf(u, [[0, a.stop ? hold : [hold[0], hold[1] - 6, hold[2] - 5]], [.14, hold], [.60, [4.4, c.cy, -2.6]], [1, rest]]);
    return out;
  },
});
{
  const o = {}; for (const k of ['actUpd', 'reload', 'rack', 'equip', 'fire', 'update', 'ammoText', 'feed', 'check']) o[k] = RD[k]; const rev = g => g && IT[g.t].rev;
  Object.assign(RD, {
    actUpd(dt) { if (this.act && this.act.k === 'rev') { this.act.t += dt * (this.p.run ? .88 : 1); return this.revUpd(); } return o.actUpd.call(this, dt); },
    reload() { const g = this.curItem(); if (!rev(g)) return o.reload.call(this); this.inspOff(); if (this.range && !this.act) this.rstock(); return this.revOpen(); },
    rack() { const g = this.curItem(); if (!rev(g)) return o.rack.call(this); this.inspOff(); if (this.busy()) return; RV.norm(g); this.toast(g.ch ? '轉輪手槍不需要上膛' : '沒有子彈，按 R 裝填'); this.hudGun(); },
    equip(s, now) { RV.norm(S.eq[s]); this.rv = null; return o.equip.call(this, s, now); },
    fire(dt) { const g = this.curItem(), r = rev(g), a = this.act; if (r && a && a.k === 'rev') { if (this.inp.fire && !this.lf) a.stop = 1; this.lf = this.inp.fire; return; } const t = r && g.ch, n = r ? RV.live(g) : 0; o.fire.call(this, dt); if (r && RV.live(g) < n) { (g.hull = g.hull || []).push(t); if (this.rv) this.rv.a += 1; } },
    update(dt) { const q = o.update.call(this, dt); return q; },
    ammoText(g) { const d = IT[g.t]; return d.rev ? `${RV.live(g)} / ${RV.cap(d)} 發` : o.ammoText.call(this, g); },
  });
}
