'use strict';
// ═════════ 屏息與瞄具倍率 ═════════
// 翻開式倍率鏡（EXPS3＋G33）：倍率鏡翻到側邊時只用全像鏡
const ZSTEP = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 15, 18, 21, 25];
const zoomLv = s => !s || !s.z2 ? null : s.z2s ? [s.z2, s.z] : [s.z2, ...ZSTEP.filter(v => v > s.z2 * 1.08 && v < (s.zx || s.z) * .95), s.zx || s.z];
// 歸零距離（公尺）：依槍枝的射程決定可調範圍，每把槍各自記住
const ZEROS = [25, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 600, 700, 800];
const zeroLv = g => { const d = IT[g.t], r = d.pistol || SHOT(d.cal) ? 100 : clamp((GER[g.t] || 200) * 1.2, 200, 800); return ZEROS.filter(v => v <= r); };
const zeroOf = g => { const d = IT[g.t], L = zeroLv(g), v = L.includes(g.z0) ? g.z0 : d.pistol ? 25 : SHOT(d.cal) || (GER[g.t] || 200) <= 200 ? 50 : 100; return v; };
Object.assign(RD, {
  zero() { const g = this.curItem(); return g && IT[g.t].cat === 'gun' ? zeroOf(g) : 50; },
  // d：+1 調遠、-1 調近
  zeroSet(d) { const g = this.curItem(); if (!g || IT[g.t].cat !== 'gun' || this.mlk || this.over || UI.open) return; const L = zeroLv(g), i = L.indexOf(zeroOf(g)), n = clamp(i + d, 0, L.length - 1); if (n !== i) { g.z0 = L[n]; AU.play('click', null, { v: .3, rate: 1.5 + n * .02 }); } if (!(this.p.ads > .8)) this.toast(`歸零 ${L[n]} 公尺${n === i ? (d > 0 ? '（已是最遠）' : '（已是最近）') : ''}`); },
  optic() { const g = this.curItem(), t = g && g.parts.sight; return t ? IT[t] : null; },
  // 目前倍率：記在槍上，換槍或重新出擊仍保留
  zSet() { const g = this.curItem(), s = this.optic(); if (!s) return 1.22; if (s.z <= 1) return 1.25; const L = zoomLv(s); if (!L) return s.z; const v = g.zm && g.zm[0] === g.parts.sight ? g.zm[1] : s.z; return L.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); },
  zWant() { const t = this.zSet(); if (this.A && this.A.sight && this.A.sight.mg) return lerp(3, 1.25, smooth(.2, .8, this.mgK || 0)); return this.zS && this.zSi === this.curItem() && this.optic() && this.optic().z2 ? this.zS : t; },
  // d：+1 放大、-1 縮小；省略＝循環
  zoom(d) { const g = this.curItem(), s = this.optic(), L = zoomLv(s); if (!L || this.over) { if (!d && s) this.toast(s.z > 1 ? `固定倍率 ${s.z}×` : '這款瞄具沒有放大倍率'); return; } const i = L.indexOf(this.zSet()), n = d ? clamp(i + d, 0, L.length - 1) : (i + 1) % L.length; if (n === i) return; g.zm = [g.parts.sight, L[n]]; this.zT = this.t + 1.6; if (this.A.sight && this.A.sight.mg) { this.mgA = { t: 0, f: this.mgK || 0, to: L[n] < s.z ? 1 : 0, h: this.act || this.p.vlt ? 0 : 1 }; return; } AU.play(s.z2s ? 'latch' : 'click', null, { v: .35, rate: s.z2s ? 1.5 : 1.25 + n * .03 }); },
  // 側翻動畫：左手扶住倍率鏡，推到底才上鎖
  mgUpd(dt) { const S0 = this.A && this.A.sight; if (!S0 || !S0.mg) { this.mgA = null; this.mgK = 0; this.mgI = null; return; } const g = this.curItem(), to = this.zSet() < this.optic().z ? 1 : 0; if (this.mgI !== g) { this.mgI = g; this.mgA = null; this.mgK = to; return; } const m = this.mgA; if (!m) { this.mgK = to; return; } const t0 = m.t; m.t += dt / .62; const u = m.t, c = (a) => t0 < a && u >= a; if (c(.30)) AU.play('click', null, { v: .4, rate: 1.5 }); if (c(.60)) AU.play('latch', null, { v: .5, rate: m.to ? 1.2 : 1.45 }); const q = smooth(.30, .60, u); this.mgK = lerp(m.f, m.to, q * q * (3 - 2 * q) * .35 + q * .65) + (u > .6 ? (m.to ? -1 : 1) * Math.exp(-(u - .6) * 26) * Math.sin((u - .6) * 70) * .035 : 0); if (u >= 1) { this.mgA = null; this.mgK = m.to; } },
  // 目前實際對著眼睛的準星
  aimOpt(s) { return s && s.z2s && this.mgK > .88 ? { ...s, z: 1, ret: 'eo' } : s; },
  // 屏息：約 6 秒；憋到底會喘，晃動加大且暫時不能再屏息
  breath(dt, want) {
    const p = this.p, I = this.inp; if (p.br === undefined) { p.br = 100; p.gasp = 0; } const ok = p.ads > .8 && !this.over && !UI.open && p.gr && !(this.act && ['med', 'reload', 'rack', 'brk'].includes(this.act.k)); if (!ok) { I.hold = false; want = false; } if (!want) p.brL = 0;
    if (want && !p.holding && !p.brL && p.br > 18) { p.holding = 1; AU.play('inhale', null, { v: .5 }); }
    if (p.holding) { p.br = Math.max(0, p.br - dt * 16 * (1 - .4 * SK.k('steady')) * (p.sp > .6 ? 1.6 : 1) * (p.stam < 25 ? 1.5 : 1)); if (!want || p.br <= 0) { if (p.br <= 0) { p.gasp = 1; p.brL = 1; I.hold = false; } else AU.play('exhale', null, { v: .4 }); p.holding = 0; } }
    else { p.br = Math.min(100, p.br + dt * (p.run ? 7 : p.gasp > .2 ? 9 : 17)); }
    p.gasp = Math.max(0, p.gasp - dt / 3);
    const g = this.curItem(), s = this.optic(); if (s && s.z2) { const t = this.zSet(); if (this.zSi !== g || this.zSo !== g.parts.sight) { this.zSi = g; this.zSo = g.parts.sight; this.zS = t; } else this.zS = Math.abs(this.zS - t) < .01 ? t : damp(this.zS, t, 13, dt); } else this.zS = 0;
    return !!p.holding;
  },
  hudOpt() {
    const e = $('#opt'); if (!e) return; const p = this.p, s = this.optic(), L = zoomLv(s), a = p.ads > .8 && !this.over && !UI.open, z = a && s && s.z > 1, b = a || p.br < 99; e.hidden = !(a || (p.br < 60 && !UI.open)); const zt = z ? (L ? this.zSet() : s.z) + '×' : '', q = e.children; if (q[0].textContent !== zt) q[0].textContent = zt; q[1].firstChild.style.width = (p.br === undefined ? 100 : p.br) + '%'; q[1].className = p.holding ? 'on' : p.br < 18 || p.brL ? 'lo' : ''; const tx = CFG.touch ? '' : p.holding ? '屏息中' : 'Shift 屏息' + (L ? '　滾輪 倍率' : '') + '　[ ] 歸零'; if (q[2].textContent !== tx) q[2].textContent = tx; const g0 = this.curItem(), z0 = a && g0 && IT[g0.t].cat === 'gun' ? `歸零 ${zeroOf(g0)} m` : ''; if (q[3].textContent !== z0) q[3].textContent = z0;
    if (CFG.touch) { const t = $('#tho'); if (t) { t.hidden = !a; t.classList.toggle('on', !!p.holding); $('#tzp').hidden = $('#tzm').hidden = !(a && L); $('#t0p').hidden = $('#t0m').hidden = !(a && g0 && IT[g0.t].cat === 'gun'); } }
  },
});
{ const h0 = RD.hud; RD.hud = function (dt) { h0.call(this, dt); if (RAIDING) this.hudOpt(); }; }
