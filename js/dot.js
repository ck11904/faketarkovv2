'use strict';
// ═════════ 紅點與全像瞄具：光點沿瞄具光軸投射到無限遠，只有視線穿過鏡片窗口時才看得到 ═════════
// 鏡片窗口：把瞄具沿光軸投影，從中心往外找到第一個擋住的地方，得到窗口輪廓與前後緣位置（相對於瞄具中心，公尺）
const DOTW = {}, dotWin = t => {
  if (DOTW[t]) return DOTW[t]; const k = new GK(), q = PART_DEF.sight(k, IT[t], 0, 0), b = k.done(), f = b.f, I = b.idx, cy = q.y * .01, N = 96, R = .034, c = v => (v / R + 1) * N / 2, g = new Uint8Array(N * N), A = 40, P = [];
  for (let i = 0; i < b.ni; i += 3) { const a = I[i] * 9, e = I[i + 1] * 9, h = I[i + 2] * 9, x0 = c(f[a + 2]), y0 = c(f[a + 1] - cy), x1 = c(f[e + 2]), y1 = c(f[e + 1] - cy), x2 = c(f[h + 2]), y2 = c(f[h + 1] - cy), D = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), n = Math.max(1, Math.ceil(Math.max(Math.hypot(x1 - x0, y1 - y0), Math.hypot(x2 - x0, y2 - y0), Math.hypot(x2 - x1, y2 - y1)) * 1.5)); if (n > 400) continue;
    if (Math.abs(D) < .02) { for (let s = 0; s <= n; s++) for (const [p, r, u, v] of [[x0, y0, x1, y1], [x1, y1, x2, y2]]) { const X = p + (u - p) * s / n | 0, Y = r + (v - r) * s / n | 0; if (X >= 0 && Y >= 0 && X < N && Y < N) g[Y * N + X] = 1; } continue; }
    for (let Y = Math.max(0, Math.floor(Math.min(y0, y1, y2))); Y <= Math.min(N - 1, Math.max(y0, y1, y2)); Y++) for (let X = Math.max(0, Math.floor(Math.min(x0, x1, x2))); X <= Math.min(N - 1, Math.max(x0, x1, x2)); X++) { const u = ((X + .5 - x0) * (y2 - y0) - (x2 - x0) * (Y + .5 - y0)) / D, v = ((x1 - x0) * (Y + .5 - y0) - (X + .5 - x0) * (y1 - y0)) / D; if (u >= -.02 && v >= -.02 && u + v <= 1.02) g[Y * N + X] = 1; } }
  let m = 0; for (let i = 0; i < A; i++) { const a = i / A * TAU, C = Math.cos(a), S = Math.sin(a); let r = 0; while (r < N / 2 - 1 && !g[(N / 2 + S * r | 0) * N + (N / 2 + C * r | 0)]) r += .5; r = r / N * 2 * R; P.push([C, S, r]); m = Math.max(m, r); } const md = P.map(p => p[2]).sort((a, b) => a - b)[A >> 1]; if (md < .004) for (const p of P) p[2] = q.r * .01; // 中心被擋住時退回圓形窗口
  let x0 = 1e9, x1 = -1e9; for (let i = 0; i < b.n; i++) { const y = f[i * 9 + 1] - cy, z = f[i * 9 + 2], r = Math.hypot(y, z); if (r < m * 1.45 && y > -.2 * m) { x0 = Math.min(x0, f[i * 9]); x1 = Math.max(x1, f[i * 9]); } } if (x0 > x1) { x0 = -.01; x1 = .01; } return DOTW[t] = { P: P.map(p => [p[1] * p[2], p[0] * p[2]]), x0, x1 };
};
Object.assign(RD, {
  // 瞄具目前的世界矩陣：裝在滑套或折開式槍管上時跟著一起動
  dotMat() { const A = this.A, g = this.curItem(); if (!this.vmG || !A || !A.sight || !this.view || !this.view.length) return null; if (A.sightOnBolt && this.gm.bolt) { const e = this.view.find(q => q.m === this.gm.bolt || q.m === this.gm.boltV); if (e) return e.mat; } return A.hinge && this.vmB ? this.vmB : this.vmG; },
  // 紅點指的方向（沒有紅點瞄具時為 null）
  dotDir() { const g = this.curItem(), s = this.aimOpt(g && g.parts.sight && IT[g.parts.sight]); if (!s || s.z > 1) return null; const M = this.dotMat(); return M ? vnorm(M4.dir(M, 1, 0, 0)) : null; },
  dotDraw(x, s, W, H) {
    const M = this.dotMat(), S0 = this.A && this.A.sight; if (!M || !S0) return; const D = vnorm(M4.dir(M, 1, 0, 0)), c = this.cam, df = vdot(D, this.fwd); if (df < .2) return; const T = Math.tan((this.fovM || 1) / 2), X = W / 2 + vdot(D, this.rt) / df / T * H / 2, Y = H / 2 - vdot(D, this.up) / df / T * H / 2; if (X < -60 || Y < -60 || X > W + 60 || Y > H + 60) return;
    const Q = dotWin(this.curItem().parts.sight), tv = Math.tan(lerp(56, 48, this.p.adsE) * PI / 360), px = (S0.px === undefined ? this.A.rail ? this.A.rail[0] : 0 : S0.px) * .01, py = S0.y * .01; x.save();
    for (const e of [Q.x0, Q.x1]) { x.beginPath(); for (let i = 0; i < Q.P.length; i++) { const v = vsub(M4.pt(M, px + e, py + Q.P[i][0], Q.P[i][1]), c), z = vdot(v, this.fwd); if (z < .01) { x.restore(); return; } const a = W / 2 + vdot(v, this.rt) / z / tv * H / 2, b = H / 2 - vdot(v, this.up) / z / tv * H / 2; i ? x.lineTo(a, b) : x.moveTo(a, b); } x.closePath(); x.clip(); }
    const u = M4.dir(M, 0, 1, 0); x.translate(X, Y); x.rotate(Math.atan2(vdot(u, this.rt), vdot(u, this.up))); this.reticle(x, 0, 0, s, H); x.restore();
  },
});
