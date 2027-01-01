'use strict';
// ═════════ 屏息與瞄具倍率 ═════════
const ZSTEP = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 15, 18, 21, 25];
const zoomLv = s => !s || !s.z2 ? null : s.z2s ? [s.z2, s.z] : [s.z2, ...ZSTEP.filter(v => v > s.z2 * 1.08 && v < (s.zx || s.z) * .95), s.zx || s.z];
Object.assign(RD, {
  optic() { const g = this.curItem(), t = g && g.parts.sight; return t ? IT[t] : null; },
  // 目前倍率：記在槍上，換槍或重新出擊仍保留
  zSet() { const g = this.curItem(), s = this.optic(); if (!s) return 1.22; if (s.z <= 1) return 1.25; const L = zoomLv(s); if (!L) return s.z; const v = g.zm && g.zm[0] === g.parts.sight ? g.zm[1] : s.z; return L.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); },
  zWant() { const t = this.zSet(); return this.zS && this.zSi === this.curItem() && this.optic() && this.optic().z2 ? this.zS : t; },
  // d：+1 放大、-1 縮小；省略＝循環
  zoom(d) { const g = this.curItem(), s = this.optic(), L = zoomLv(s); if (!L || this.over) { if (!d && s) this.toast(s.z > 1 ? `固定倍率 ${s.z}×` : '這款瞄具沒有放大倍率'); return; } const i = L.indexOf(this.zSet()), n = d ? clamp(i + d, 0, L.length - 1) : (i + 1) % L.length; if (n === i) return; g.zm = [g.parts.sight, L[n]]; this.zT = this.t + 1.6; AU.play(s.z2s ? 'latch' : 'click', null, { v: .35, rate: s.z2s ? 1.5 : 1.25 + n * .03 }); },
  // 屏息：約 6 秒；憋到底會喘，晃動加大且暫時不能再屏息
  breath(dt, want) {
    const p = this.p, I = this.inp; if (p.br === undefined) { p.br = 100; p.gasp = 0; } const ok = p.ads > .8 && !this.over && !UI.open && p.gr && !(this.act && ['med', 'reload', 'rack', 'brk'].includes(this.act.k)); if (!ok) { I.hold = false; want = false; } if (!want) p.brL = 0;
    if (want && !p.holding && !p.brL && p.br > 18) { p.holding = 1; AU.play('inhale', null, { v: .5 }); }
    if (p.holding) { p.br = Math.max(0, p.br - dt * 16 * (1 - .4 * SK.k('steady')) * (p.sp > .6 ? 1.6 : 1) * (p.stam < 25 ? 1.5 : 1)); if (!want || p.br <= 0) { if (p.br <= 0) { p.gasp = 1; p.brL = 1; I.hold = false; AU.play('breath', null, { v: .7 }); } else AU.play('exhale', null, { v: .4 }); p.holding = 0; } }
    else { p.br = Math.min(100, p.br + dt * (p.run ? 7 : p.gasp > .2 ? 9 : 17)); }
    p.gasp = Math.max(0, p.gasp - dt / 3);
    const g = this.curItem(), s = this.optic(); if (s && s.z2) { const t = this.zSet(); if (this.zSi !== g || this.zSo !== g.parts.sight) { this.zSi = g; this.zSo = g.parts.sight; this.zS = t; } else this.zS = Math.abs(this.zS - t) < .01 ? t : damp(this.zS, t, 13, dt); } else this.zS = 0;
    return !!p.holding;
  },
  hudOpt() {
    const e = $('#opt'); if (!e) return; const p = this.p, s = this.optic(), L = zoomLv(s), a = p.ads > .8 && !this.over && !UI.open, z = a && s && s.z > 1, b = a || p.br < 99; e.hidden = !(a || (p.br < 60 && !UI.open)); const zt = z ? (L ? this.zSet() : s.z) + '×' : '', q = e.children; if (q[0].textContent !== zt) q[0].textContent = zt; q[1].firstChild.style.width = (p.br === undefined ? 100 : p.br) + '%'; q[1].className = p.holding ? 'on' : p.br < 18 || p.brL ? 'lo' : ''; const tx = CFG.touch ? '' : p.holding ? '屏息中' : 'Shift 屏息' + (L ? '　滾輪 倍率' : ''); if (q[2].textContent !== tx) q[2].textContent = tx;
    if (CFG.touch) { const t = $('#tho'); if (t) { t.hidden = !a; t.classList.toggle('on', !!p.holding); $('#tzp').hidden = $('#tzm').hidden = !(a && L); } }
  },
});
{ const h0 = RD.hud; RD.hud = function (dt) { h0.call(this, dt); if (RAIDING) this.hudOpt(); }; }
