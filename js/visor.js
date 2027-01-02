'use strict';
// ═════════ 面罩掀放：左手伸到面罩下緣，沿兩側轉軸推上額頭或拉下；隊友看得到你的動作 ═════════
// 第一人稱的面罩內側：以雙眼為原點，轉軸在耳側（公尺）
const VSH = [0, .035, .055], VSR = [.118, .185], VSY = [.098, -.108], VSMX = {};
const vsArc = (y, a, k = 1) => { const q = 1 - .09 * ((y - .01) / .1) ** 2; return [Math.cos(a) * VSR[0] * q * k, y, VSH[2] + Math.sin(a) * VSR[1] * q * k]; };
function vsMesh(t) {
  if (VSMX[t]) return VSMX[t]; const d = IT[t], al = d.visor > 1, b = new MB(4096); b.uvs = 5; const A0 = PI + .1, A1 = TAU - .1, n = 28;
  const plate = (y0, y1, a0 = A0, a1 = A1, th = .955) => { const L = []; for (let j = 0; j <= 4; j++) { const y = lerp(y0, y1, j / 4), g = []; for (let i = 0; i <= n; i++) g.push(vsArc(y, lerp(a0, a1, i / n))); for (let i = n; i >= 0; i--) g.push(vsArc(y, lerp(a0, a1, i / n), th)); L.push(g); } b.loft(L, 0); for (const y of [y0, y1]) for (let i = 0; i < n; i++) { const p = [lerp(a0, a1, i / n), lerp(a0, a1, (i + 1) / n)], u = y === y0 ? 1 : -1, v = [vsArc(y, p[0]), vsArc(y, p[1]), vsArc(y, p[1], th), vsArc(y, p[0], th)].map(q => b.v(q[0], q[1], q[2], 0, u, 0, 0, 0)); b.q4(...v); } }, rope = (y, r) => b.tube(Array.from({ length: 19 }, (_, i) => vsArc(y, lerp(A0, A1, i / 18), .975)), r, 8);
  if (al) { b.mat('plain', shade(d.c, .42), .8, .1); plate(VSY[0], .047); plate(-.040, VSY[1]); for (const s of [0, 1]) plate(.047, -.040, s ? TAU - .62 : A0, s ? A1 : PI + .62); b.mat('polymer', [.05, .05, .05], 1, 0); rope(.047, .0032); rope(-.040, .0032); rope(VSY[1], .0042); rope(VSY[0], .0042); b.mat('gunmetal', [.4, .41, .38], 1, 1); for (const s of [-1, 1]) for (const y of [.07, -.07]) { const p = vsArc(y, s < 0 ? PI + .85 : TAU - .85, .94); b.sph(p[0], p[1], p[2], .0045); } }
  else { b.mat('polymer', [.10, .11, .11], .8, 0); rope(VSY[1], .0036); rope(VSY[0], .007); for (const s of [0, 1]) plate(VSY[0], VSY[1], s ? A1 - .05 : A0, s ? A1 : A0 + .05, .94); }
  // 兩側轉軸臂
  b.mat('gunmetal', [.3, .31, .3], 1, .9); for (const s of [-1, 1]) { b.tube([[s * .119, VSH[1], VSH[2]], [s * .120, .05, .01], vsArc(.06, s < 0 ? A0 + .12 : A1 - .12)], .005, 8); b.cyl([s * .114, VSH[1], VSH[2]], [s * .126, VSH[1], VSH[2]], .013, .013, 18); } return VSMX[t] = G.mesh(b);
}
// 掀起角度（弧度）：到頂時略為過頭再卡住
const vsAng = k => 1.72 * k + .05 * Math.sin(clamp((k - .8) / .2) * PI);
const vsEdge = (a, x = PI + .95) => { const p = vsArc(VSY[1], x), y = p[1] - VSH[1], z = p[2] - VSH[2], c = Math.cos(a), s = Math.sin(a); return [p[0], VSH[1] + y * c - z * s, VSH[2] + y * s + z * c]; };
const vsOn = () => { const f = S.eq.face; return f && IT[f.t].visor ? f : null; };
Object.assign(RD, {
  visor() {
    const f = vsOn(); if (!f || this.over || this.p.vlt || UI.open || this.vsA) return; const a = this.act; if (a && !['insp', 'draw'].includes(a.k)) return this.toast('先完成手上的動作', 'bad');
    this.adsOff(); const to = this.vz ? 0 : 1; this.vsA = { t: 0, d: to ? .98 : .88, to, f: f.t, s: {} }; if (this.A && !(a && a.k === 'draw')) this.act = { k: 'vis', t: 0, d: this.vsA.d, s: {} }; AU.play('cloth', null, { v: .35 });
  },
  visorUpd(dt) {
    const v = this.vsA, f = vsOn(); if (!v) { this.vsK = f && this.vz ? 1 : 0; return; } v.t += dt; const u = v.t / v.d, k = v.to ? smooth(.28, .66, u) : smooth(.28, .64, u); this.vsK = v.to ? k : 1 - k; const on = n => !v.s[n] && (v.s[n] = 1);
    if (u > .27 && on('a')) AU.play('click', null, { v: .5 }); if (u > .46 && on('b')) { this.vz = !!v.to; this.hudGun(); } if (u > .64 && on('c')) { AU.play(v.to ? 'latch' : 'magin', null, { v: .5, rate: v.to ? 1.25 : 1 }); this.toast(v.to ? '面罩已掀起，臉部沒有防護' : '面罩已放下'); }
    if (u >= 1 || !f || f.t !== v.f || this.over) { if (f) this.vz = !!v.to; this.vsA = null; this.vsK = this.vz ? 1 : 0; if (this.act && this.act.k === 'vis') this.act = null; this.hudGun(); }
  },
  // 左手：扣住面罩下緣，跟著下緣的弧線走
  visorPose(C) {
    const v = this.vsA, u = v ? clamp(v.t / v.d) : 1, h = smooth(.03, .27, u) * (1 - smooth(v && v.to ? .58 : .66, .95, u)), t = Math.min(1.12, vsAng(this.vsK || 0)), e = vsEdge(t, PI + .62), T = t * .62; // 手掌只跟著轉一部分，手腕才自然
    const X = vnorm([.30, Math.cos(T) * .95, -.25 + Math.sin(T) * .95]), z0 = [-.28, -Math.sin(T) * .6, 1], Z = vnorm(vsub(z0, vmul(X, vdot(z0, X)))), Y = vcross(Z, X), o = vadd(e, vadd(vmul(X, -.017), vmul(Y, .012))), W = M4.mul(C, basis(X, Y, Z, o));
    const mat = N => { const o = new Float32Array(16); for (let i = 0; i < 16; i++) o[i] = lerp(N[i], W[i], h); for (let c = 0; c < 2; c++) { let a = [o[c * 4], o[c * 4 + 1], o[c * 4 + 2]]; if (c) { const x = [o[0], o[1], o[2]]; a = vsub(a, vmul(x, vdot(a, x))); } a = vnorm(a); o.set(a, c * 4); } o.set(vcross([o[0], o[1], o[2]], [o[4], o[5], o[6]]), 8); const q = Math.sin(h * PI); for (let i = 0; i < 3; i++) o[12 + i] += (C[i] * -.05 - C[4 + i] * .03) * q; o[15] = 1; return o; };
    return { P: [.012 * h, -.035 * h, .01 * h], y: -.06 * h, p: -.10 * h, r: .16 * h, h: h > .01 ? { pose: 'LG', mat, el: [-.44, -.40, -.10] } : null };
  },
  visorCss() {
    const e = this.vsE || (this.vsE = $('#visor')), f = vsOn(), a = this.vsA, k = this.vsK || 0; let c = '', s = ''; if (f && (a || !this.vz)) { c = 'v' + IT[f.t].visor; if (a) { if (IT[f.t].visor > 1) s = `opacity:${(1 - smooth(0, .05, k)).toFixed(3)}`; else { const p = vsEdge(vsAng(k), PI * 1.5), y = p[2] > -.01 ? 1 : p[1] / -p[2] / Math.tan(28 * PI / 180); s = `clip-path:inset(0 0 ${clamp((y + 1) / 2 * 100, 0, 100).toFixed(1)}% 0);opacity:${(1 - smooth(.75, 1, k)).toFixed(3)}`; } } } else if (S.eq.face && S.eq.face.t === 'gp5') c = 'v3'; if (e.className !== c) e.className = c; if (this.vsC !== s) { this.vsC = s; e.style.cssText = s; }
  },
  // 第三人稱：面罩獨立成一塊，掛在頭骨上繞耳側轉動
  vsMat: a => M4.chain(a.bones.subarray(48, 64), M4.t(0, HC[1] + .045, .005), M4.rx(vsAng(smooth(0, 1, a.vk || 0)) * .84), M4.t(0, -HC[1] - .045, -.005)),
});
const vsFaceM = {}, vsFace = t => { if (!vsFaceM[t]) { const b = new MB(4096); b.uvs = 4; gearFace(b, IT[t]); vsFaceM[t] = G.mesh(b); } return vsFaceM[t]; };
{ const o = bodyMesh; bodyMesh = k => { if (!k.vis || !k.face) return o(k); const c = { ...k, face: undefined }, b = o(c); k.sup = c.sup; return b; }; const g = bodyHiG; bodyHiG = k => g(k.vis && k.face ? { ...k, face: undefined } : k); }
{ const o = { vmUpd: RD.vmUpd, actUpd: RD.actUpd, update: RD.update, hudGun: RD.hudGun, touchInit: RD.touchInit };
  RD.vmUpd = function (dt) { o.vmUpd.call(this, dt); const v = this.vsA; if (!v || !this.view || this.over) return; const C = basis(this.rt, this.up, vmul(this.fwd, -1), this.cam); this.view.push({ m: vsMesh(v.f), mat: M4.chain(C, M4.t(...VSH), M4.rx(vsAng(this.vsK)), M4.t(-VSH[0], -VSH[1], -VSH[2])) }); };
  RD.actUpd = function (dt) { const a = this.act; if (a && a.k === 'vis') { a.t += dt; if (!this.vsA) this.act = null; return; } return o.actUpd.call(this, dt); };
  RD.update = function (dt) { const r = o.update.call(this, dt); this.visorUpd(dt); return r; };
  RD.hudGun = function () { o.hudGun.call(this); const b = $('#tvz'); if (b) { const f = vsOn(); b.hidden = !f; b.textContent = this.vz ? '放面罩' : '掀面罩'; } };
  RD.touchInit = function () { o.touchInit.call(this); const b = $('#tvz'); if (b) b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); this.visor(); }; };
}
