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
    cx = CHX[o.id] || 30; GSW = p.grpa && !o.sl.grip ? p : null; GSLV = p.grip && IT[p.grip].m === 'psl' ? 1 : 0; let r; try { r = b0(k, o, p); } finally { GSW = null; GSLV = 0; } const M = p.mount && IT[p.mount].m, all = [k.b, r.bolt, r.lever];
    if (M === 'top') { // 機匣／肋條頂部導軌座
      const [x, h] = TOP[o.id] || [0, 5], onB = f === 'sxs'; let y = -9; for (let i = -4; i <= 4; i++) { const s = slice(onB ? [r.bolt] : [k.b], 0, x + i * h / 4.3, onB ? 2 : 1.3); if (s[1] > y && s[1] < 6) y = s[1]; } const Y = y + 1.15, g = onB ? new GK() : k; g.alu(.25); g.rail(x - h, x + h, Y); g.R(x - h, x + h, y - .25, Y - .75, 1.5, .1); for (const s of [-1, 1]) { for (const q of [-.62, .62]) { g.P([[x + q * h - 1, Y - .7], [x + q * h + 1, Y - .7], [x + q * h + .8, y - 1.0, .2], [x + q * h - .8, y - 1.0, .2]], .28, .05, s * Math.min(1.7, slice(all, 0, x + q * h, 3)[2] + .1)); } }
      r.rail = [x, Y]; r.dove = null; if (onB) { if (p.sight) { const q = PART_DEF.sight(g, IT[p.sight], x, Y); r.sightOnBolt = 1; r.sx = q; } merge(r.bolt, g.done()); }
    } else if (M === 'plate' && r.sightOnBolt) { const g = new GK(); g.steel(.3); g.R(r.rail[0] - 2, r.rail[0] + 2.4, r.rail[1] - .25, r.rail[1] + .12, 2.1, .06); merge(r.bolt, g.done()); }
    if (r.sightOnBolt && p.sight && !r.sx && IT[p.sight].m !== 'rmr') { const q = PART_DEF.sight(new GK(), IT[p.sight], r.rail[0], r.rail[1]); r.sx = { ...q, ex: -38 }; }
    const ty = o.id === 'pp91' ? p.tac === 'peq2' ? 2.1 : 1.3 : .6, cl = p.railb && IT[p.railb].m === 'clamp' ? IT[p.railb] : null; if (cl) { // 夾具：貼著槍身下緣
      const x = CLX[o.id] || r.lh[0], L = cl.len * .5, old = r.railHg, own = [k.b, r.bolt]; let y = 9, w = 0; for (const q of [-.8, -.3, .3, .8]) { const s = slice(own, 0, x + q * L); if (s[0] < 8) { y = Math.min(y, s[0]); w = Math.max(w, s[2]); } } if (y > 8) { y = -1; w = 1; } w = clamp(w, 1, 2.7); const yb = y - 1.0, c = y + 1.2, on = r.pump || r.hinge, g = on ? new GK() : k;
      g.alu(.26); g.rail(x - L, x + L, c - yb, 'b', c); g.R(x - L, x + L, y - .45, y + .3, Math.min(2.2, w * 2), .1); for (const q of [-.66, .66]) for (const s of [-1, 1]) { g.P([[x + q * L - .7, y - .4], [x + q * L + .7, y - .4], [x + q * L + .6, y + 1.7, .2], [x + q * L - .6, y + 1.7, .2]], .26, .05, s * (w + .12)); g.screw && g.screw(x + q * L, y + 1.1, s * (w + .28), .22); }
      const fg = p.fg && IT[p.fg]; if (on) { if (fg) { PART_DEF.fg(g, fg, x, yb); if (fg.m !== 'bipod') { r.lh = [x, yb - (fg.m === 'afg' ? 1.4 : 4)]; if (fg.m !== 'afg') r.lhPose = 'grip'; } } merge(r.bolt, g.done()); if (old) r.railHg = { ...old, nofg: 1 }; else if (p.tac && r.hinge) { const h = new GK(); h.alu(.26); h.rail(x - 1, x + 5, w + .55, 'r', c - ty); h.R(x - 1, x + 5, c - 1, c - .2, .5, .05, w + .1); merge(r.bolt, h.done()); r.railHg = { x, yb, s: x + 2, cy: c - ty, z: w + .55, nofg: 1 }; } else if (p.tac) { r.railHg = { x: 44, yb: -3.3, z: 1.45, cy: -1.95, s: 47.8, nofg: 1 }; } }
      else { r.railHg = { ...(old || { s: x + 2, cy: c - ty, z: w + .55 }), x, yb, nofg: 0 }; if (!old && p.tac) { k.alu(.26); k.rail(x - 1, x + 5, w + .55, 'r', c - ty); k.R(x - 1, x + 5, c - 1, c - .2, .5, .05, w + .1); } }
    }
    if (p.grip && IT[p.grip].m === 'psl' && r.dim) { // 手槍握把套：照握把輪廓外擴一層橡膠，前緣三道指槽、兩側防滑粒
      const { a, lo, D } = r.dim, P = gripPts(D, a, lo), bt = IT[p.grip].bt, yb = p.stock ? -8.5 : -10.1, y0 = lo - 2.0, at = y => { let i = 0; while (i < P.length - 2 && y < P[i + 1][0]) i++; const q = clamp((P[i][0] - y) / (P[i][0] - P[i + 1][0])); return [1, 2, 3].map(n => lerp(P[i][n], P[i + 1][n], q)); }, W = D.fr / 2 + .24, R = [];
      for (let i = 0; i <= 9; i++) { const u = i / 9, y = lerp(y0, yb, u), [f, b] = at(y), e = u < .06 ? -.16 : 0; R.push([y, f + .26 + e, b - .24 - .30 * Math.sin(PI * clamp(u * 1.15)) - (bt ? .55 * Math.exp(-((u / .16) ** 2)) : 0) - e, W + e + .10 * Math.sin(PI * u)]); }
      k.rub(); const c0 = k.b.c, L = y0 - yb; sculpt(k, R, (y, c, s) => { const u = (y0 - y) / L; if (u < .05 || u > .97) return 0; const sd = smooth(.4, .7, Math.abs(s)), fr = smooth(.45, .85, c); return fr * .17 * -Math.cos(u * TAU * 3.15) + sd * (1 - fr) * .05 * Math.sin(y * 17) * Math.sin(c * 19 + y * 4) + (c < -.75 ? ribs(y, .42, .04) : 0); }, { m: 110, p: 2.9 }); k.b.c = c0;
    }
    return r; }; }
  // 放在槍機／槍管上的瞄具，用實際高度當視線
  const bg = buildGun; buildGun = (t, parts = {}) => { const A = bg(t, parts); if (A.sx && parts.sight) A.sight = A.sx; return A; };
}

// ═════════ 彈鼓：軸心與槍管平行，鼓面朝前後；頸部是一般彈匣的供彈口 ═════════
{
  // 鼓身：沿 x 軸的車削輪廓，外圈帶凸肋；pr=[x, 半徑]
  const body = (k, cy, cx, pr, ribs = 0, rd = .14, seg = 64) => { const L = [], n = ribs ? ribs * 8 : seg; for (const [x, r, f] of pr) { const g = []; for (let i = 0; i < n; i++) { const t = i / n * TAU, q = ribs && f ? rd * smooth(-.25, .25, Math.cos(t * ribs)) : 0; g.push([cx + x, cy + Math.cos(t) * (r + q), Math.sin(t) * (r + q)]); } L.push(g); } k.b.loft(L, 3); };
  const ring = (k, cy, cx, x0, x1, r0, r1, seg = 48) => { k.b.push(M4.t(cx, cy, 0)); k.b.lathe([[x0, r0], [x0, r1], [x1, r1], [x1, r0]], seg); k.b.pop(); };
  const spokes = (k, cy, x0, x1, n, r0, r1, w, f0 = 0) => { for (let i = 0; i < n; i++) { k.b.push(M4.chain(M4.t(0, cy, 0), M4.rx(f0 + i / n * TAU))); k.R(x0, x1, r0, r1, w, .05); k.b.pop(); } };
  const bolts = (k, cy, x, n, r, q = .28, f0 = 0) => { for (let i = 0; i < n; i++) { const t = f0 + i / n * TAU, y = cy + Math.cos(t) * r, z = Math.sin(t) * r; k.steel(.42); k.X(x - .08, x + .08, y, z, q, q, 14, .03); k.dark(); k.X(x - .10, x + .10, y, z, q * .45, q * .45, 6, .005); } };
  Object.assign(MAG2, {
    // Saiga：聚合物 20 發，前蓋有六根放射肋與上鏈旋鈕，後蓋有觀察窗看得到彈殼
    drums(k, c, { top }) {
      const cy = -12.2, cx = .5, R = 7.7; k.poly(.155); k.P([[-3.5, .2, .2], [3.5, .2, .2], [3.7, -5.6, .2], [3.9, -7.4], [-3.0, -7.4], [-3.4, -5.6, .2]], 3.1, .28); DIM(k, .82); for (const x of [-2.2, -.3, 1.6]) k.P([[x, -1.4], [x + .45, -1.4], [x + .5, -5.4], [x + .05, -5.4]], 3.26, .05); k.poly(.155); k.P([[-3.6, -4.6, .5], [4.1, -4.6, .5], [4.5, -7.6], [-3.5, -7.6]], 6.2, 1.2);
      body(k, cy, cx, [[-4.1, .6, 0], [-4.1, R - 1.2, 0], [-3.7, R - .45, 0], [-3.1, R - .12, 1], [0, R, 1], [3.1, R - .12, 1], [3.7, R - .45, 0], [4.1, R - 1.2, 0], [4.1, .6, 0]], 20, .16);
      k.steel(.33); ring(k, cy, cx, -.16, .16, R - .4, R + .24, 64); k.poly(.125); ring(k, cy, cx, 3.95, 4.38, 5.6, 6.2); ring(k, cy, cx, 3.95, 4.32, 1.6, 2.15); spokes(k, cy, cx + 3.95, cx + 4.3, 6, 2.0, 5.8, .62); k.steel(.36); k.X(cx + 4.0, cx + 4.75, cy, 0, 1.15, 1.05, 28, .1); k.R(cx + 4.7, cx + 5.35, cy - .95, cy + .95, .38, .1); bolts(k, cy, cx + 4.14, 6, 6.55, .26, PI / 6);
      k.poly(.125); ring(k, cy, cx, -4.36, -3.95, 5.6, 6.2); ring(k, cy, cx, -4.36, -3.95, 1.2, 1.9); k.b.mat('plain', [.10, .10, .11], .18, .1); ring(k, cy, cx, -4.16, -4.0, 2.0, 5.5); k.b.mat('polymer', [.42, .07, .05], .8, 0); for (let i = 0; i < 9; i++) { const t = i / 11 * TAU + .5; k.X(cx - 4.2, cx - 4.13, cy + Math.cos(t) * 4.4, Math.sin(t) * 4.4, .95, .95, 18, .02); } k.brass(); for (let i = 0; i < 9; i++) { const t = i / 11 * TAU + .5; k.X(cx - 4.24, cx - 4.18, cy + Math.cos(t) * 4.4, Math.sin(t) * 4.4, .8, .8, 18, .02); } bolts(k, cy, cx - 4.1, 6, 6.55, .26); k.mark(63, cx + .6, -3.2, 1.58, 3.6); top();
    },
    // AA-12：較大的全聚合物 20 發鼓，前後蓋同心階梯，頸部較長
    druma(k, c, { top }) {
      const cy = -13.0, cx = .45, R = 8.3; k.poly(.15); k.P([[-4, .2, .2], [4, .2, .2], [4.2, -5.4, .2], [4.5, -8], [-3.8, -8], [-3.8, -5.4, .2]], 3.3, .3); DIM(k, .8); for (let i = 0; i < 4; i++) k.P([[-3.3, -1.4 - i * 1.05], [3.5, -1.1 - i * 1.05], [3.5, -1.65 - i * 1.05], [-3.3, -1.95 - i * 1.05]], 3.44, .05); k.poly(.15); k.P([[-4.1, -5.2, .6], [4.6, -5.2, .6], [5.0, -8.6], [-4.2, -8.6]], 6.8, 1.4);
      body(k, cy, cx, [[-4.4, .5, 0], [-4.4, 3.4, 0], [-4.15, 3.6, 0], [-4.15, R - 1.5, 0], [-3.6, R - .5, 0], [-3.0, R - .1, 1], [3.0, R - .1, 1], [3.6, R - .5, 0], [4.15, R - 1.5, 0], [4.15, 3.6, 0], [4.4, 3.4, 0], [4.4, .5, 0]], 28, .13); k.poly(.12); ring(k, cy, cx, -.9, .9, R - .5, R + .22, 72);
      for (const s of [-1, 1]) { k.poly(.125); ring(k, cy, cx, s > 0 ? 4.05 : -4.32, s > 0 ? 4.32 : -4.05, 6.0, 6.55); spokes(k, cy, cx + (s > 0 ? 4.1 : -4.3), cx + (s > 0 ? 4.3 : -4.1), 12, 3.6, 6.1, .42); k.steel(.38); k.X(cx + (s > 0 ? 4.35 : -4.75), cx + (s > 0 ? 4.75 : -4.35), cy, 0, .8, .8, 6, .06); bolts(k, cy, cx + s * 4.2, 8, 7.0, .25, PI / 8); } k.b.mat('plain', [.62, .60, .55], .8); for (let i = 0; i < 4; i++) k.R(cx - .5 + i * .32, cx - .32 + i * .32, cy + R + .18, cy + R + .24, .9, .01); k.mark(62, cx - .2, -3.0, 1.68, 3.8); top();
    },
    // RPK 75 發：沖壓鋼鼓，前蓋有壓筋與開蓋扳片
    drum75(k, c, { lips, top }) {
      const cy = -10.4, cx = .2, R = 6.5; k.steel(.29); k.P([[-3.1, 0], [3.2, 0], [3.3, -4.6], [3.1, -5.6], [-3.0, -5.6], [-3.2, -4.4]], 2.5, .2); k.P([[-3.0, -4.0, .4], [3.1, -4.0, .4], [3.2, -6.2], [-3.1, -6.2]], 4.4, .8);
      body(k, cy, cx, [[-3.05, .4, 0], [-3.05, 1.9, 0], [-2.85, 2.1, 0], [-2.85, R - 1.0, 0], [-2.6, R - .3, 0], [-2.2, R, 0], [2.0, R, 0], [2.1, R + .16, 0], [2.55, R + .16, 0], [2.75, R - .2, 0], [2.95, R - .9, 0], [2.95, .4, 0]], 0, 0, 72); k.steel(.25); ring(k, cy, cx, 2.9, 3.05, 4.3, 4.8); spokes(k, cy, cx + 2.88, cx + 3.04, 6, 1.9, 4.5, .5, PI / 6); ring(k, cy, cx, -3.02, -2.8, 4.2, 4.6); k.steel(.36); k.X(cx + 2.9, cx + 3.5, cy, 0, 1.35, 1.2, 30, .12); k.R(cx + 3.4, cx + 3.7, cy - .25, cy + 3.4, .7, .12); k.X(cx + 3.35, cx + 3.85, cy, 0, .5, .5, 20, .05); k.R(cx + 2.0, cx + 2.9, cy + R - .2, cy + R + .5, 1.1, .1); for (const s of [-1, 1]) k.Z(cx + 2.3, cy - 1, .3, .5, s * R, 12); k.R(3, 3.8, -1.6, -.6, 1.6, .1); k.R(-3.9, -3, -1.9, -.8, 1.4, .1); k.mark(61, cx - .4, -2.9, 1.28, 2.6); lips(6.6, 2.5); top();
    },
    // RPK-16 95 發：聚合物鼓，側面有餘彈窗、後方有撥桿
    drum95(k, c, { lips, top }) {
      const cy = -10.9, cx = .1, R = 6.9; k.poly(.16); k.P([[-2.8, 0], [2.9, 0], [3.0, -4.8], [3.0, -6], [-2.9, -6], [-2.9, -4.6]], 2.5, .24); k.P([[-2.9, -4.2, .5], [3.0, -4.2, .5], [3.2, -6.6], [-3.1, -6.6]], 5.2, 1); body(k, cy, cx, [[-3.1, .5, 0], [-3.1, R - 1.3, 0], [-2.7, R - .35, 0], [-2.2, R - .08, 1], [2.2, R - .08, 1], [2.7, R - .35, 0], [3.1, R - 1.3, 0], [3.1, .5, 0]], 16, .15); k.poly(.13); ring(k, cy, cx, 3.0, 3.25, 5.0, 5.4); ring(k, cy, cx, -3.25, -3.0, 5.0, 5.4); spokes(k, cy, cx + 3.0, cx + 3.2, 8, 1.7, 5.1, .46); k.steel(.34); k.X(cx + 3.05, cx + 3.6, cy, 0, 1.3, 1.2, 28, .1); k.X(cx - 3.55, cx - 3.05, cy, 0, 1.0, 1.0, 24, .1); k.R(cx - 3.85, cx - 3.5, cy - .3, cy + 2.6, .6, .1); k.b.mat('plain', [.34, .28, .16], .15, .1); for (const s of [-1, 1]) k.P([[cx - .9, cy + 3.2, .2], [cx + .9, cy + 3.2, .2], [cx + .9, cy - 3.2, .2], [cx - .9, cy - 3.2, .2]], .12, .03, s * (R - .02)); bolts(k, cy, cx + 3.06, 8, 5.9, .22, PI / 8); k.steel(.33); k.R(2.7, 3.5, -1.6, -.6, 1.6, .1); k.R(-3.6, -2.7, -1.9, -.8, 1.4, .1); lips(6, 2.5); top();
    },
  });
}
