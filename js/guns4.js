'use strict';
// ═════════ 相容性補齊：導軌座、夾具式下導軌、底盤、握把轉接 ═════════
{
  // 把 MB c 併入 MB a
  const merge = (a, c) => { const o = a.n; while ((a.n + c.n) * 9 > a.f.length) { const g = new Float32Array(a.f.length * 2); g.set(a.f); a.f = g; a.u = new Uint8Array(g.buffer); a.i8 = new Int8Array(g.buffer); } a.f.set(c.f.subarray(0, c.n * 9), o * 9); a.n += c.n; for (let i = 0; i < c.ni; i += 3) a.tri(c.idx[i] + o, c.idx[i + 1] + o, c.idx[i + 2] + o); return a; };
  // 網格在 ax 軸（0=x 1=y）= v 公分處的切面範圍：[另一軸最小, 最大, 半寬]
  const slice = (bs, ax, v, lim = 9) => { const o = 1 - ax, V = v * .01, r = [1e9, -1e9, 0]; for (const b of bs) if (b) for (let i = 0; i < b.ni; i += 3) for (let e = 0; e < 3; e++) { const p = b.idx[i + e] * 9, q = b.idx[i + (e + 1) % 3] * 9, f = b.f, a = f[p + ax], c = f[q + ax]; if ((a < V) === (c < V)) continue; const t = (V - a) / (c - a), y = lerp(f[p + o], f[q + o], t) * 100, z = Math.abs(lerp(f[p + 2], f[q + 2], t)) * 100; if (z > lim) continue; r[0] = Math.min(r[0], y); r[1] = Math.max(r[1], y); r[2] = Math.max(r[2], z); } return r; };
  // 底盤前托長度；夾具位置（未列者取左手位置）
  const CHX = { mosin: 44, sks: 30, m700: 36, vpo215: 34, toz: 27, m14: 40, svt40: 40, avt40: 40 }, CLX = { mosin: 30, m700: 30, axmc: 33, sv98: 33, t5000: 36, dvl: 36, pkm: 27, mp43: 24, mp18: 24, ppsh: 23, uzi: 14.5, pp91: 13.5, aa12: 30, sks: 27, svd: 31, famas: 15, toz: 24 };
  const TOP = { uzi: [-2, 5], ppsh: [-3, 5], pp91: [-3, 4.5], mp133: [0, 7], toz: [-2, 5], m686: [6, 7], mp43: [17, 5], mp18: [17, 5] }; // 導軌座中心、半長
  let cx = 30, GSW = null;
  const s0 = PART_DEF.stka; PART_DEF.stka = (k, m, x, y) => { if (m !== 'chas') return s0(k, m, x, y); k.alu(.25); const e = cx;
    k.P([[x + .4, -.3, .3], [x + .2, y - 2.0, .3], [x + 3, -3.1, .5], [2.6, -3.3, .3], [3.2, -3.9, .4], [11.4, -3.9, .4], [12.6, -3.3, .6], [e - 1.5, -2.9, .8], [e, -1.9, .5], [e, -.3, .3]], 3.9, .35); k.dark(); for (let X = 14.5; X < e - 4; X += 4.4) for (const s of [-1, 1]) k.P([[X, -1.3, .28], [X + 3.2, -1.3, .28], [X + 3.2, -1.95, .28], [X, -1.95, .28]], .03, .005, s * 1.95); k.steel(.42); for (const X of [4, 10.2]) k.Z(X, -3.0, .34, 3.96); s0(k, 'std', x, y); };
  const g0 = gripModel; gripModel = (k, kind, x, y, st) => { if (GSW) { const q = GSW; GSW = null; GRIP(k, { grpa: q.grpa, grip: q.grip }, x, y, st); return; } return g0(k, kind, x, y, st); };
  const mt0 = PART_DEF.mount;
  for (const f of Object.keys(GUNB)) { const b0 = GUNB[f]; GUNB[f] = (k, o, p) => {
    cx = CHX[o.id] || 30; GSW = p.grpa && !o.sl.grip ? p : null; let r; try { r = b0(k, o, p); } finally { GSW = null; } const M = p.mount && IT[p.mount].m, all = [k.b, r.bolt, r.lever];
    if (M === 'top') { // 機匣／肋條頂部導軌座
      const [x, h] = TOP[o.id] || [0, 5], onB = f === 'sxs'; let y = -9; for (let i = -4; i <= 4; i++) { const s = slice(onB ? [r.bolt] : [k.b], 0, x + i * h / 4.3, onB ? 2 : 1.3); if (s[1] > y && s[1] < 6) y = s[1]; } const Y = y + 1.15, g = onB ? new GK() : k; g.alu(.25); g.rail(x - h, x + h, Y); g.R(x - h, x + h, y - .25, Y - .75, 1.5, .1); for (const s of [-1, 1]) { for (const q of [-.62, .62]) { g.P([[x + q * h - 1, Y - .7], [x + q * h + 1, Y - .7], [x + q * h + .8, y - 1.0, .2], [x + q * h - .8, y - 1.0, .2]], .28, .05, s * Math.min(1.7, slice(all, 0, x + q * h, 3)[2] + .1)); } }
      r.rail = [x, Y]; r.dove = null; if (onB) { if (p.sight) { const q = PART_DEF.sight(g, IT[p.sight], x, Y); r.sightOnBolt = 1; r.sx = q; } merge(r.bolt, g.done()); }
    } else if (M === 'plate' && r.sightOnBolt) { const g = new GK(); g.steel(.3); g.R(r.rail[0] - 2, r.rail[0] + 2.4, r.rail[1] - .25, r.rail[1] + .12, 2.1, .06); merge(r.bolt, g.done()); }
    if (r.sightOnBolt && p.sight && !r.sx && IT[p.sight].m !== 'rmr') { const q = PART_DEF.sight(new GK(), IT[p.sight], r.rail[0], r.rail[1]); r.sx = { ...q, ex: -38 }; }
    const cl = p.railb && IT[p.railb].m === 'clamp' ? IT[p.railb] : null; if (cl) { // 夾具：貼著槍身下緣
      const x = CLX[o.id] || r.lh[0], L = cl.len * .5, old = r.railHg, own = [k.b, r.bolt]; let y = 9, w = 0; for (const q of [-.8, -.3, .3, .8]) { const s = slice(own, 0, x + q * L); if (s[0] < 8) { y = Math.min(y, s[0]); w = Math.max(w, s[2]); } } if (y > 8) { y = -1; w = 1; } w = clamp(w, 1, 2.7); const yb = y - 1.0, c = y + 1.2, g = r.pump ? new GK() : k;
      g.alu(.26); g.rail(x - L, x + L, c - yb, 'b', c); g.R(x - L, x + L, y - .45, y + .3, Math.min(2.2, w * 2), .1); for (const q of [-.66, .66]) for (const s of [-1, 1]) { g.P([[x + q * L - .7, y - .4], [x + q * L + .7, y - .4], [x + q * L + .6, y + 1.7, .2], [x + q * L - .6, y + 1.7, .2]], .26, .05, s * (w + .12)); g.screw && g.screw(x + q * L, y + 1.1, s * (w + .28), .22); }
      const fg = p.fg && IT[p.fg]; if (r.pump) { if (fg) { PART_DEF.fg(g, fg, x, yb); if (fg.m !== 'bipod') { r.lh = [x, yb - (fg.m === 'afg' ? 1.4 : 4)]; if (fg.m !== 'afg') r.lhPose = 'grip'; } } merge(r.bolt, g.done()); if (old) r.railHg = { ...old, nofg: 1 }; else if (p.tac) { r.railHg = { x: 44, yb: -3.3, z: 1.45, cy: -1.95, s: 45, nofg: 1 }; } }
      else { r.railHg = { ...(old || { s: x + 2, cy: c - .6, z: w + .55 }), x, yb, nofg: 0 }; if (!old && p.tac) { k.alu(.26); k.rail(x - 1, x + 5, w + .55, 'r', c - .6); k.R(x - 1, x + 5, c - 1, c - .2, .5, .05, w + .1); } }
    }
    if (p.grip && IT[p.grip].m === 'psl') { // 手槍握把套：沿握把前後緣包覆
      const A = slice([k.b], 1, -6.4, 1.9), C = slice([k.b], 1, -9.2, 1.9); if (A[1] > A[0] && C[1] > C[0]) { const w = Math.max(A[2], C[2]) * 2 + .28, L = (a, c, y) => a + (c - a) * (y + 6.4) / -2.8, F = [], B = []; for (let y = -3.9; y > -10.1; y -= .31) F.push([L(A[1], C[1], y) + .2 + .13 * Math.sin((y + 3.9) * 3.35), y]); for (let y = -10.0; y < -3.6; y += .8) B.push([L(A[0], C[0], y) - .22 - .18 * Math.sin(clamp((y + 10) / 6.2) * PI), y]); if (IT[p.grip].bt) B.push([L(A[0], C[0], -3.4) - .7, -3.3, .3]);
        k.rub(); k.P([...F, ...B], w, .55); DIM(k, .72); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const y = -4.6 - i * .58, X = (L(A[0], C[0], y) + L(A[1], C[1], y)) / 2; k.R(X - 1.35, X + 1.35, y - .1, y + .1, .06, .02, s * (w / 2 + .01)); } }
    }
    return r; }; }
  // 放在槍機／槍管上的瞄具，用實際高度當視線
  const bg = buildGun; buildGun = (t, parts = {}) => { const A = bg(t, parts); if (A.sx && parts.sight) A.sight = A.sx; return A; };
}
