'use strict';
// ═════════ 伸縮槍托的滑動動畫：槍身、托體與滑桿分開畫，托體沿緩衝管前後移動 ═════════
{ const o = RD.vmUpd, drop = m => { if (m) for (const k in m) G.free(m[k]); }; RD.vmUpd = function (dt) {
  o.call(this, dt); const a = this.act, tl = a && a.k === 'fold' && a.tl; if (!tl) { if (this.tlM) { drop(this.tlM); this.tlM = null; } return; }
  const V = this.view, g = this.curItem(), e = V && V.find(q => q.m === this.gm.body || q.m === this.gm.bodyV); if (!e || !g) return; if (a.from === undefined) a.from = g.fd ? 1 : 0; const m = this.tlM || (this.tlM = tl.mesh()), s = smooth(.34, .60, a.t / a.d), k = a.from ? 1 - s : s, M = e.mat; // k：0 拉長、1 縮短；網格本身是縮短的狀態
  e.m = m.b; V.push({ m: m.s, mat: M4.mul(M, M4.t(-tl.T * (1 - k), 0, 0)) }); if (m.r) { const r = lerp(1 / tl.r, 1, k); V.push({ m: m.r, mat: M4.chain(M, M4.t(tl.sx, 0, 0), M4.s(r, 1, 1), M4.t(-tl.sx, 0, 0)) }); }
}; }
