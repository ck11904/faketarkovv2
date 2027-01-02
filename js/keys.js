'use strict';
// ═════════ 鑰匙鏈（3×3，只收鑰匙）與上鎖物資房 ═════════
const KCW = 3, KCH = 3; const kcOf = s => s.kc || (s.kc = []);
{ const c0 = carry; carry = s => { const o = c0(s); if (!s.nosec) o.push({ items: kcOf(s), w: KCW, h: KCH, k: 'kc' }); return o; }; }
{ const a0 = allLists; allLists = s => { const o = a0(s); o.push(kcOf(s)); return o; }; }
{ const s0 = stow; stow = (s, it, ks) => { if (IT[it.t].cat === 'key' && !s.nosec) { const L = kcOf(s); if (!L.includes(it) && putIn(KCW, KCH, L, it)) return true; } return s0(s, it, ks); }; }
{ const c0 = Store.clean; Store.clean = function (o) { const s = c0.call(this, o); const raw = Array.isArray(o.kc) ? o.kc : []; s.kc = []; for (const q of raw) { if (!q || !IT[q.t] || IT[q.t].cat !== 'key') continue; const i = { ...q, id: UID++, x: q.x | 0, y: q.y | 0, r: 0 }; if (i.x < KCW && i.y < KCH && fits(KCW, KCH, s.kc, i, i.x, i.y)) s.kc.push(i); else if (!putIn(KCW, KCH, s.kc, i)) putIn(STW, s.sh, s.stash, i); } return s; }; }
// 地圖生成後：把指定的門換成上鎖鐵門、加窗柵、補上物資
function stashRooms(w, id) {
  w.krs = []; (KEYR[id] || []).forEach(([a, n, x, y, z, R], i) => {
    const d = w.doors.filter(q => Math.abs(q.y - y) < 1.6).sort((p, q) => hyp(p.x - x, p.z - z) - hyp(q.x - x, q.z - z))[0]; if (!d || hyp(d.x - x, d.z - z) > .8) { console.warn('物資房的門不存在', id, n); return; }
    d.key = `kr_${id}_${a}`; d.open = d.a = 0; d.B.on = 1; d.metal = 1; d.B.m = 'm'; d.c = [.25, .27, .28]; d.tag = KTAG[i][1]; const Y = d.y, K = { n, key: d.key, R, y: Y, x: d.x, z: d.z, i }; w.krs.push(K);
    for (const g of w.bx.filter(b => b.gl && b.y1 > Y && b.y0 < Y + 2.6 && b.x1 > R[0] - .5 && b.x0 < R[2] + .5 && b.z1 > R[1] - .5 && b.z0 < R[3] + .5)) { if (Y - w.h(x, z) > 2.5) continue; const ax = g.x1 - g.x0 > g.z1 - g.z0, L = ax ? g.x1 - g.x0 : g.z1 - g.z0, cx = (g.x0 + g.x1) / 2, cz = (g.z0 + g.z1) / 2, H = g.y1 - g.y0; w.put(cx, g.y0, cz, ax ? 0 : PI / 2, b => { b.mat('rust', [.24, .24, .24], 1); for (let q = -L / 2 + .08; q < L / 2; q += .14) b.cyl([q, 0, .05], [q, H, .05], .011, .011, 6); for (const h of [.12, H - .12]) b.box(0, h, .05, L, .03, .03); }); w.col(g.x0, g.y0, g.z0, g.x1, g.y1, g.z1, F_NOSHOT | F_SEE, 'm'); }
    // 沿牆找空位放物資箱
    const clear = (X, Z, hx, hz) => !w.bx.some(b => b.x1 > X - hx && b.x0 < X + hx && b.z1 > Z - hz && b.z0 < Z + hz && b.y1 > Y + .06 && b.y0 < Y + 1.2 && !(b.f & F_FLOOR)) && hyp(X - d.x, Z - d.z) > 1.5; const near = (X, Z) => w.bx.some(b => b.x1 > X - .5 && b.x0 < X + .5 && b.z1 > Z - .5 && b.z0 < Z + .5 && b.y1 > Y + 1.3 && b.y0 < Y + 1 && b.y1 - b.y0 > 1.4); const big = (R[2] - R[0]) * (R[3] - R[1]) > 40, want = big ? ['weapon', 'ammo', 'weapon', 'safe', 'ammo', 'medbag'] : ['weapon', 'ammo', 'safe', 'medbag']; const C = []; for (let X = R[0] + .7; X < R[2] - .6; X += .35) for (let Z = R[1] + .7; Z < R[3] - .6; Z += .35) { const e = Math.min(X - R[0], R[2] - X, Z - R[1], R[3] - Z); C.push([e + w.R.r(0, .5), X, Z, Math.min(X - R[0], R[2] - X) < Math.min(Z - R[1], R[3] - Z)]); } C.sort((p, q) => p[0] - q[0]);
    for (const t of want) { const wd = t === 'weapon' ? .75 : .42; for (const [, X, Z, side] of C) { const hx = side ? .36 : wd, hz = side ? wd : .36; if (!clear(X, Z, hx, hz)) continue; if (t === 'safe') PROP.safe(w, X, Y, Z, side ? (X < (R[0] + R[2]) / 2 ? 1 : 3) : (Z < (R[1] + R[3]) / 2 ? 0 : 2)); else if (t === 'medbag') PROP.medbag(w, X, Y, Z, side ? PI / 2 : 0); else PROP.weaponbox(w, X, Y, Z, side ? PI / 2 : 0, t); break; } }
    for (const c of w.conts) if (c.x > R[0] && c.x < R[2] && c.z > R[1] && c.z < R[3] && c.y > Y - .4 && c.y < Y + 2.5) c.rich = i + 1;
  });
  w.zones = w.zones.filter(z => !inKR(w, [z.x, z.y, z.z])); // 敵人不會生在鎖住的房間裡
}
const inKR = (w, p) => (w.krs || []).some(k => p[0] > k.R[0] && p[0] < k.R[2] && p[2] > k.R[1] && p[2] < k.R[3] && Math.abs(p[1] - k.y) < 2);
{ const o = {}; for (const k of ['inZone', 'search', 'drawMap', 'spawnAll']) o[k] = RD[k]; Object.assign(RD, {
  inZone(z) { let p; for (let i = 0; i < 8; i++) { p = o.inZone.call(this, z); if (!inKR(this.w, p)) return p; } return p; },
  // 每場在地圖上藏一到三把本圖鑰匙
  spawnAll(...a) { const r = o.spawnAll.apply(this, a), ks = Object.keys(IT).filter(t => IT[t].cat === 'key' && IT[t].map === this.mid), C = this.conts.filter(c => !c.rich && ['jacket', 'cabinet', 'duffle', 'register', 'safe'].includes(c.type)); for (let n = Math.min(ks.length, 1 + Math.floor(Math.random() * 3)); n > 0 && C.length; n--) { const k = ks.splice(Math.floor(Math.random() * ks.length), 1)[0], c = pick(C); c.pre = [...(c.pre || []), k]; } return r; },
  search(c) {
    if (c.items || (!c.rich && !c.pre)) return o.search.call(this, c); const T = LT[c.type], n0 = T.c, r0 = rollItem; let it = null; if (c.rich) { T.c = [n0[1], n0[1] + 1]; const m0 = Math.random; try { let first = 1; Math.random = () => { if (first) { first = 0; return .99; } return m0(); }; rollItem = (t, R) => { const L = [r0(t, R), r0(t, R), r0(t, R), r0(t, R)].filter(i => i && IT[i.t]); return L.sort((p, q) => value(q) - value(p))[Math.random() < .75 ? 0 : 1]; }; o.search.call(this, c); } finally { Math.random = m0; rollItem = r0; T.c = n0; } } else o.search.call(this, c);
    for (const k of c.pre || []) { it = mk(k); it.f = 1; if (!putIn(T.g[0], T.g[1], c.items, it)) { c.items.pop(); putIn(T.g[0], T.g[1], c.items, it); } } c.pre = null;
  },
  // 帶著鑰匙時在地圖標出對應的房間
  drawMap(...a) { o.drawMap.apply(this, a); const has = new Set(carry(S).flatMap(c => c.items).filter(i => IT[i.t].cat === 'key').map(i => i.t)); if (!has.size) return; const c = $('#mapc'), x = c.getContext('2d'), N = c.width, W = this.w; for (const k of W.krs || []) { if (!has.has(k.key)) continue; const X = clamp((k.x / W.S + .5) * N, 16, N - 16), Y = clamp((k.z / W.S + .5) * N, 16, N - 16); x.save(); x.fillStyle = '#' + KTAG[k.i][1].map(v => Math.round(clamp(v * 1.25) * 255).toString(16).padStart(2, '0')).join(''); x.strokeStyle = '#fff4dc'; x.lineWidth = 2.5; x.beginPath(); x.arc(X - 5, Y, 6.5, 0, TAU); x.rect(X + 1, Y - 2, 12, 4); x.rect(X + 8, Y, 3, 6); x.fill(); x.stroke(); x.font = '700 20px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = 'rgba(232,224,200,.9)'; x.strokeText(k.n, clamp(X, 90, N - 90), Y + 28); x.fillStyle = '#5a3a12'; x.fillText(k.n, clamp(X, 90, N - 90), Y + 28); x.restore(); } },
}); }
