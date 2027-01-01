'use strict';
// ═════════ 可擊破的玻璃：子彈、近戰、手榴彈與爆炸都會打碎；完整的玻璃會擋住人 ═════════
// 登記一片玻璃：b 玻璃網格、i0..i1 索引範圍、M 片中心座標框（x 沿寬、y 向上、z 法線）
function pane(w, b, i0, M, W, H) {
  const c = [M[12], M[13], M[14]], ax = Math.abs(M[0]), az = Math.abs(M[2]), B = w.cc(c[0], c[1] - H / 2, c[2], W * ax + .03 * az + .012, H, W * az + .03 * ax + .012, F_SEE | F_GLASS, 'x'); B.gl = { b, i0, n: b.ni - i0, M, W, H }; (w.panes = w.panes || []).push(B); return B;
}
AU.glassInit = function () {
  const sr = this.ctx.sampleRate, mk = (seed, big) => { const L = big ? 1.3 : .8, n = Math.floor(sr * L), b = this.ctx.createBuffer(1, n, sr), d = b.getChannelData(0), R = RNG(seed), P = []; for (let i = 0; i < (big ? 46 : 26); i++) { const t0 = i < 9 ? R.r(0, .02) : Math.pow(R(), 1.5) * L * .7; P.push([t0, R.r(2100, 9200), R.r(18, 60), R.r(.05, .22) * (i < 9 ? 1.5 : 1), R.r(0, 6)]); } let y = 0; for (let i = 0; i < n; i++) { const t = i / sr, z = Math.random() * 2 - 1; y += (z - y) * .35; let s = (z - y) * Math.exp(-t * 26) * .9 + y * Math.exp(-t * 60) * .8; for (const [t0, f, k, a, ph] of P) if (t > t0) { const q = t - t0; if (q < .3) s += Math.sin(TAU * f * q + ph) * Math.exp(-q * k) * a; } d[i] = Math.tanh(s) * .8; } return b; }; this.buf.glass = [mk(3, 1), mk(8, 1), mk(21, 0), mk(34, 0)];
};
{ const i0 = AU.init; AU.init = function (...a) { const r = i0.apply(this, a); if (this.ctx && this.buf && !this.buf.glass) this.glassInit(); return r; }; }
Object.assign(RD, {
  // 打碎：清掉該片索引，留下框邊殘片、噴出碎片
  shatter(B, q, d = [0, 0, 0], quiet) {
    if (!B.on || !B.gl) return; const g = B.gl, gl = G.gl, m = g.b.gm, w = this.w; B.on = 0; if (m) { gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.bufs[1]); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, g.i0 * 4, new Uint32Array(g.n)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null); }
    const { W, H, M } = g, n = M4.dir(M, 0, 0, 1), b = new MB(160); b.mat('plain', [.42, .50, .48], .08, 0); b.a = .55; const T = (...P) => { const k = b.n; for (const p of P) { const v = M4.pt(M, p[0], p[1], 0); b.v(v[0], v[1], v[2], n[0], n[1], n[2], 0, 0); } b.tri(k, k + 1, k + 2); }; const L = (W + H) * 2, N = Math.min(26, Math.round(L / .22)); for (let i = 0; i < N; i++) { if (Math.random() < .35) continue; const s = (i + Math.random()) / N * L, e = s < W ? [s - W / 2, -H / 2, 0, 1] : s < W + H ? [W / 2, s - W - H / 2, -1, 0] : s < 2 * W + H ? [W / 2 - (s - W - H), H / 2, 0, -1] : [-W / 2, H / 2 - (s - 2 * W - H), 1, 0], l = .05 + Math.pow(Math.random(), 1.6) * .26 * (e[3] === 1 ? 1.3 : 1), h = rnd(.06, .15), tx = e[3] ? 1 : 0, c = (v, r) => clamp(v, -r / 2, r / 2); T([c(e[0] - h * tx, W), c(e[1] - h * (1 - tx), H)], [c(e[0] + h * tx, W), c(e[1] + h * (1 - tx), H)], [e[0] + e[2] * l + rnd(-.04, .04) * tx, e[1] + e[3] * l + rnd(-.04, .04) * (1 - tx)]); } if (b.ni) { w.glass.push(G.mesh(b)); if ((w.shd = (w.shd || 0) + 1) > 90) { const k = w.glass.length - 91; G.free(w.glass.splice(k, 1)[0]); w.shd--; } }
    const A = Math.min(34, 10 + W * H * 9); for (let i = 0; i < A; i++) { const near = q && i < A * .5, p = near ? vadd(q, [rnd(-.2, .2), rnd(-.2, .2), rnd(-.2, .2)]) : M4.pt(M, rnd(-W / 2, W / 2), rnd(-H / 2, H / 2), 0), sd = Math.random() < .25 ? -1 : 1; this.par.push({ p, v: [d[0] * rnd(.6, 3.6) * sd + rnd(-.8, .8), rnd(-.6, 1.3), d[2] * rnd(.6, 3.6) * sd + rnd(-.8, .8)], s: rnd(.006, .022), l: rnd(.5, 1.1), t: 0, c: [.78, .88, .86, .8], y: 2, r: rnd(6), g: 9.5 }); }
    const c = [M[12], M[13], M[14]]; AU.play('glass', c, { v: clamp(.7 + W * H * .12, .7, 1.2), r: 3, max: 110, rev: .25, occ: quiet ? .4 : this.occ(vadd(c, vmul(n, vdot(vsub(this.cam, c), n) > 0 ? .1 : -.1))), ind: this.ind }); this.noise(c, 42, 0);
  },
  // 爆炸：範圍內的玻璃全碎
  blastGlass(o, R) { for (const B of this.w.panes || []) { if (!B.on) continue; const M = B.gl.M, d = hyp(M[12] - o[0], M[13] - o[1], M[14] - o[2]); if (d < R) this.shatter(B, null, vmul(vnorm([M[12] - o[0], 0, M[14] - o[2]]), 1.6 * (1 - d / R) + .4), d > R * .6); } },
});
