'use strict';
// ═════════ 互動遮擋：隔著牆、地板或關上的門不能搜刮；打開的門扇也有碰撞 ═════════
// 找出容器自己的碰撞箱：含中心點的最小箱子
World.prototype.ownBox = function (c) {
  if (c.ob !== undefined) return c.ob; let b = null, s = 4; for (const B of this.cell(c.x, c.z)) { if (B.f & F_ROOF || B.y1 - B.y0 < .25 || B.lf || B.y0 > c.y + .5 || B.y1 < c.y - .7 || B.y1 - B.y0 > 2.6 || !this.inB(B, c.x, c.z, .02)) continue; const a = B.r ? B.r[4] * B.r[5] * 4 : (B.x1 - B.x0) * (B.z1 - B.z0); if (a < s) { s = a; b = B; } } return c.ob = b;
};
// 從眼睛 e 伸手能不能碰到 q：途中先碰到別的東西就不行
World.prototype.clearTo = function (e, q, O, tol = .16) { const d = vsub(q, e), l = hyp(...d); if (l < .05) return true; const u = vmul(d, 1 / l), r = this.ray(e[0], e[1], e[2], u[0], u[1], u[2], l, 0); if (!r || r.t > l - tol) return true; if (!O) return false; const h = [e[0] + u[0] * r.t, e[1] + u[1] * r.t, e[2] + u[2] * r.t]; return h[1] > O.y0 - .05 && h[1] < O.y1 + .6 && this.inB(O, h[0], h[2], .055); };
Object.assign(RD, {
  canReach(o, p) {
    const w = this.w, e = this.cam; if (o.k === 'item') return w.los(e, vadd(p, [0, .08, 0]), 0) || w.los(e, vadd(p, [0, .22, 0]), 0); if (o.k === 'body') { for (const i of [1, 2, 0]) { const q = o.o.J && o.o.J[i]; if (q && w.clearTo(e, [q[0], q[1] + .12, q[2]], null, .3)) return true; } return false; } if (o.k === 'door') return w.clearTo(e, p, null, o.o.W * .6 + .3); if (o.k !== 'cont') return true;
    const c = o.o, O = w.ownBox(c), top = O ? O.y1 : c.y + .25, dx = c.x - e[0], dz = c.z - e[2], l = hyp(dx, dz) || 1, sx = -dz / l * .26, sz = dx / l * .26; for (const q of [[c.x, c.y, c.z], [c.x, Math.min(top + .05, e[1] + .1), c.z], [c.x + sx, c.y, c.z + sz], [c.x - sx, c.y, c.z - sz]]) if (w.clearTo(e, q, O)) return true; return false;
  },
});
// ───── 打開的門扇 ─────
// 兩個開啟方向各放一片旋轉的薄箱，門開過一半後才啟用。只擋玩家、子彈與視線；敵人尋路不受影響
function doorLeaves(w) { for (const d of w.doors) { const ax = d.ax === 'x', hx = d.x - (ax ? d.W / 2 : 0), hz = d.z - (ax ? 0 : d.W / 2); d.lv = [1, -1].map(s => { const a = (ax ? 0 : -PI / 2) + 1.62 * s * (ax ? 1 : -1), L = d.W - .08, m = d.W / 2, B = w.colR(hx + Math.cos(a) * m, d.y + .02, hz - Math.sin(a) * m, a, L, d.H - .04, .05, 0, d.metal ? 'm' : 'w'); B.lf = 1; B.on = 0; return B; }); leafSet(d); } }
function leafSet(d) { if (!d.lv) return; const o = d.open && d.a > .5; d.lv[0].on = o && d.dir > 0 ? 1 : 0; d.lv[1].on = o && d.dir < 0 ? 1 : 0; }
{
  const p0 = World.prototype.push; World.prototype.push = function (p, r, h, step, leaf) { if (leaf) return p0.call(this, p, r, h, step); const q = this.lvs; if (!q) return p0.call(this, p, r, h, step); const on = []; for (const d of this.doors) if (d.open && d.lv && Math.abs(d.x - p[0]) < 3 && Math.abs(d.z - p[2]) < 3) for (const B of d.lv) if (B.on) { B.on = 0; on.push(B); } p0.call(this, p, r, h, step); for (const B of on) B.on = 1; };
  const b0 = World.prototype.bake; World.prototype.bake = function* (...a) { const r = yield* b0.apply(this, a); doorLeaves(this); this.lvs = 1; return r; };
}
