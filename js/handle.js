'use strict';
// ═════════ 持槍：舉槍穩定度、檢視武器、翻越時的手部、槍口真實指向、折疊槍托的操作 ═════════
// 舉槍穩定度：零件各自的影響（點）
const STBP = { stock: { prs: 9, mba: 8, wood: 6, sga: 6, a2: 6, ubr: 6, sopmod: 5, ctr: 4, std: 4, zhu: 4, cqr: 4, pt1: 3, ak12: 3, mcx: 2, m4: 2, tri: 1, min: 1, skel: 0, sba3: 0, pdw: -1, fac: 4, chas: 7 }, fg: { afg: 3, bipod: 2 }, grip: { hogue: 3, moe: 2, skel: -1, psl: 3, rub686: 3 } };
for (const k in IT) { const p = IT[k]; if (p.cat !== 'part') continue; const T = STBP[p.slot]; p.stb = T ? (T[p.m] !== undefined ? T[p.m] : { fg: 5, stock: 3, grip: 0 }[p.slot]) : p.slot === 'pad' ? 2 : p.slot === 'muz' && p.sil ? -Math.round((p.L || 16) / 5) : p.slot === 'bar' && p.heavy ? 2 : p.slot === 'tac' ? -1 : p.slot === 'sight' ? (p.wt > .5 ? -2 : p.z > 1 ? -1 : 0) : 0; if (p.saw) p.stb = -4; }
const BULL = new Set(['aug', 'p90', 'famas', 'mdr', 'mdr762', 'rfb', 'ash12', 'groza', 'l85a1']);
const GSTB = {}, gunStb = t => GSTB[t] || (GSTB[t] = gunStats({ t, parts: FAC[t] || {}, d: 100, md: 100 }).stb.toFixed(0));
const STBV = s => lerp(1.8, .42, clamp(s / 100)); // 換算成瞄準晃動倍率
{
  const s0 = gunStats; gunStats = it => {
    const s = s0(it), d = IT[it.t], P = it.parts || {}, tl = it.fd && foldOf(it) === 's', fd = it.fd && folded(it) && !tl; let v = d.pistol ? 27 : 30; for (const k in P) { if (!P[k] || fd && ['stock', 'stka', 'pad'].includes(k)) continue; v += IT[P[k]].stb || 0; }
    if (!fd && (P.stock || !d.sl.stock && !d.pistol)) v += 12; else if (!d.pistol) v -= 3; if (tl) v -= 3; if (d.pistol && P.stock) v += 8; // 有沒有抵肩
    const w = s.wt + (it.mag ? weight(it.mag) : 0); v += (d.pistol ? 9 : 17) * (1 - Math.exp(-w / (d.pistol ? .7 : 2))) - Math.max(0, w - (d.pistol ? 1.3 : 5)) * 4.5; v += (s.erg - 50) * .2; if (BULL.has(d.id)) v += 6; if (!P.hg && d.sl.hg) v -= 8; v = d.pistol ? 38 + (v - 40) * 1.6 : 56 + (v - 59) * 1.75 - (d.w - 4.4) * 3.2; s.stb = clamp(Math.round(v), 3, 97); return s;
  };
}
// 子彈的空氣阻力係數
const BDRAG = am => SHOT(am.cal) ? (am.pel > 1 ? .0052 : .0026) : am.vel < 480 ? .0013 : .00075, CP_ON = () => typeof CP !== 'undefined' && CP.on;
Object.assign(RD, {
  // 瞄準晃動倍率；有兩腳架時趴姿、蹲姿更穩
  swK() { const g = this.gs; return g && this.A ? STBV(g.stb) * (g.bip && this.p.st ? (this.p.st === 2 ? .45 : .75) : 1) : 1; },
  // 歸零：槍口要抬高多少，子彈才會剛好在 L 公尺處落在準星上（含空氣阻力）；其他距離仍會偏高或偏低
  zeroUp(am, L = 55) { let v = am.vel, vy = 0, x = 0, y = 0; const k = BDRAG(am), h = .008; for (let i = 0; i < 400 && x < L; i++) { const q = Math.min(1, (L - x) / (v * h)); vy -= 9.81 * (i ? h : h / 2); y += vy * h * q; x += v * h * q; const e = 1 / (1 + k * v * h); v *= e; vy *= e; } return -y / Math.max(1, x); },
  // 遠處敵人的骨架（也就是畫面位置與命中範圍）：看得到的方向每格更新，其他方向隔格更新
  farPose(a) { const f = this.fwd, x = a.pos[0] - this.p.pos[0], z = a.pos[2] - this.p.pos[2], L = hyp(x, z) || 1; a.fpz = (a.fpz || 0) + 1; return !f || CP_ON() || (x * f[0] + z * f[2]) / L > .4 || a.fpz % 3 === 0; },
  // 子彈從槍口模型的位置射出：腰射沿槍管軸線；瞄準時槍口方向交會在準星所指的點，下墜量則只看玩家自己調的歸零距離
  bore() {
    const c = this.cam, w = this.w; if (!this.mzl) return { o: vadd(c, vmul(this.fwd, .12)), d: this.fwd }; const [m, d] = this.mzl, v = vsub(m, c), L = hyp(...v), n = vmul(v, 1 / L); let o = [...m];
    const h = w.ray(...c, ...n, L + .02, F_NOSHOT), near = this.ai.some(a => !(a.dead >= 1) && hitActor(a, c, n, L)); if (h || near) o = vadd(c, vmul(n, near ? .05 : Math.max(.05, h.t - .03))); // 槍口伸進牆裡或貼著人：退回看得到的位置
    const k = smooth(.55, .95, this.p.adsE); if (k <= 0) return { o, d }; const dt = this.dotDir(), f = dt || this.fwd; // 紅點瞄具：彈著點就是紅點指的地方
    const r = w.ray(...c, ...f, 600, F_NOSHOT); let t = r ? r.t : 600; for (const a of this.ai) { if (a.dead >= 1) continue; const q = hitActor(a, c, f, t); if (q && q.t < t) t = q.t; }
    const g = vnorm(vsub(vadd(c, vmul(f, clamp(t, 2, 600))), o)); return { o, d: k >= 1 ? g : vnorm(vlerp(d, g, k)), z: lerp(50, this.zero(), k) };
  },
  // ───── 檢視武器 ─────
  inspect() { const g = this.curItem(); if (!g || !this.A || this.act || this.over || UI.open || this.p.vlt || this.mlk) return; this.inp.ads = false; this.adsTg = false; this.act = { k: 'insp', t: 0, d: this.A.pistol ? 3.3 : 3.9, s: {} }; },
  inspOff() { if (this.act && this.act.k === 'insp') this.act = null; },
  inspUpd(a, u, g) { if (u > .04) this.once('a', 'rattle', .7); if (u > .42) this.once('b', 'rattle', .6); if (u > .80) this.once('c', 'rattle', .6); if (u > .30 && this.once('t')) { const q = g.d, c = g.ch ? '，膛內有彈' : '，膛內無彈'; this.toast(`${IT[g.t].n}　耐久 ${q.toFixed(0)}%${q < 60 ? '（容易卡彈）' : ''}　${this.ammoText(g)}${c}`); } if (u >= 1) this.act = null; },
  // 先把槍身橫過來看左側，再翻到右側看拋殼口，最後收回
  inspPose(u, pi, A) { const L = smooth(.03, .17, u) * (1 - smooth(.42, .54, u)), R = smooth(.44, .58, u) * (1 - smooth(.84, .99, u)), w = Math.sin(u * 15) * .025, on = Math.max(L, R), lg = clamp(((A.muz || 20) - 20) / 45); return pi ? { P: [-.085 * L - .075 * R, .075 * on, -.06 * on], y: 1.15 * L - 1.0 * R + w * on, p: .12 * L + .22 * R, r: -.35 * L + .5 * R } : { P: [(-.04 - .05 * lg) * L + (-.13 + .03 * lg) * R, .055 * L + .075 * R, (-.16 - .10 * lg) * L + (-.17 - .08 * lg) * R], y: 1.02 * L - .95 * R + w * on, p: .10 * L + .16 * R, r: -.30 * L + .42 * R, lo: R > .01 && !A.pump ? [-4 * R, -1 * R, 0] : null }; },
  // ───── 翻越：右手把槍收到身側，左手撐住障礙頂端 ─────
  vaultPose(C, A, pi) {
    const v = this.p.vlt, k = clamp(v.t / v.d), on = v.k === 'on', q = smooth(0, .18, k) * (1 - smooth(.72, 1, k)), h = smooth(0, .13, k) * (1 - smooth(on ? .66 : .58, on ? .86 : .78, k)); let m = null;
    if (h > 0 && v.e) { const f = [-Math.sin(v.yaw), 0, -Math.cos(v.yaw)], r = [Math.cos(v.yaw), 0, -Math.sin(v.yaw)], fw = on ? .26 : .12, W = M4.chain(basis(r, [0, 1, 0], vmul(f, -1), [v.e[0] + f[0] * fw + r[0] * v.sd, v.top + .012, v.e[2] + f[2] * fw + r[2] * v.sd]), M4.ry(-.22), GBASE); m = { pose: 'V', mat: N => { const o = new Float32Array(16); for (let i = 0; i < 16; i++) o[i] = lerp(N[i], W[i], h); for (let c = 0; c < 2; c++) { let a = [o[c * 4], o[c * 4 + 1], o[c * 4 + 2]]; if (c) { const x = [o[0], o[1], o[2]]; a = vsub(a, vmul(x, vdot(a, x))); } a = vnorm(a); o.set(a, c * 4); } o.set(vcross([o[0], o[1], o[2]], [o[4], o[5], o[6]]), 8); return o; } }; }
    return { P: pi ? [.03 * q, -.03 * q, .05 * q] : [.06 * q, -.035 * q, .09 * q], y: (pi ? .25 : .5) * q, p: (pi ? .5 : .62) * q, r: -.35 * q, h: m };
  },
  // ───── 折疊或伸縮槍托（同一個按鍵）─────
  foldStock() { const g = this.curItem(); if (!g || this.act && this.act.k !== 'insp' || UI.open || this.over || this.p.vlt) return; const f = foldOf(g); if (!f) return this.toast('這把槍的槍托不能折疊或伸縮'); this.inp.ads = false; this.adsTg = false; this.act = { k: 'fold', t: 0, d: (f === 's' ? .9 : .95) * this.tM(), s: {} }; if (f === 's') this.act.tl = gunMeshes({ ...g, fd: 1 }).A.tl; },
  foldUpd(a) { const u = a.t / a.d, g = this.curItem(); if (!g) { this.act = null; return; } if (a.tl) { if (u > .30) this.once('s', 'click', .7); if (u > .60) this.once('e', 'foldk', .8); } else if (u > .22) this.once('s', 'foldk', .9); if (u > (a.tl ? .62 : .5) && this.once('x')) { g.fd = g.fd ? 0 : 1; this.gm = gunMeshes(g); this.A = this.gm.A; this.gs = gunStats(g); this.toast(a.tl ? (g.fd ? '槍托已縮短：操控變快，後座略增' : '槍托已拉長') : g.fd ? '槍托已折疊：操控變快，後座變大' : '槍托已展開'); this.hudGun(); } if (u >= 1) this.act = null; },
});
// ───── 掛接 ─────
{
  const o = {}; for (const k of ['vmUpd', 'update', 'actUpd', 'key', 'reload', 'rack', 'check', 'mode', 'swap', 'light', 'heal', 'use', 'nadeStart', 'meleeDn', 'bag', 'useItem', 'jump', 'vault', 'fire', 'busy', 'touchInit', 'hudInit', 'hudGun']) o[k] = RD[k];
  for (const k of ['reload', 'rack', 'check', 'mode', 'swap', 'heal', 'use', 'nadeStart', 'meleeDn', 'bag', 'useItem', 'jump']) if (o[k]) RD[k] = function (...a) { this.inspOff(); return o[k].apply(this, a); };
  Object.assign(RD, {
    actUpd(dt) { if (this.act && this.act.k === 'fold') { this.act.t += dt; return this.foldUpd(this.act); } return o.actUpd.call(this, dt); },
    update(dt) { const a = this.act, I = this.inp; if (a && a.k === 'insp' && (I.ads || I.fire || this.p.run && this.p.sp > 3 || this.p.vlt)) this.act = null; if (this.act && this.act.k === 'fold' && this.p.vlt) this.act = null; const g0 = this.curItem(), so = this.A && this.A.boltAct && g0 && IT[g0.t].sso && !g0.ch && !(g0.int && g0.int.length) && !(a && a.k === 'rack'), r = so || a && a.k === 'round' && this.A && this.A.boltAct; this.ldB = this.A && this.A.boltAct ? clamp((this.ldB || 0) + (r ? dt / (so ? .16 : .40) : -dt / .38)) : 0; return o.update.call(this, dt); },
    vault(L) { const f = [-Math.sin(this.p.yaw), -Math.cos(this.p.yaw)], p = this.p.pos; let E = .5; for (const h of [.35, .55, .75, .95, 1.15]) { const r = this.w.ray(p[0], p[1] + h, p[2], f[0], 0, f[1], .95, F_WALK, false); if (r && r.t < E + .2) E = Math.min(E, r.t); } const q = o.vault.call(this, L); const r = [-f[1], f[0]], fw = L.k === 'on' ? .36 : .22; let sd = -.16; for (const d of [-.16, -.08, .02, .1]) { const g = this.w.ground(p[0] + f[0] * (E + fw) + r[0] * d, p[2] + f[1] * (E + fw) + r[1] * d, L.top + .25, 0, .02); if (Math.abs(g - L.top) < .12) { sd = d; break; } } this.p.vlt.e = [p[0] + f[0] * (E + .10), L.top, p[2] + f[1] * (E + .10)]; this.p.vlt.sd = sd; return q; },
    key(e, dn) { if (dn && !e.repeat && RAIDING && !this.over && !UI.open && !this.paused) { if (e.code === 'KeyI') { this.act && this.act.k === 'insp' ? this.inspOff() : this.inspect(); return; } if (e.code === 'KeyK') return this.foldStock(); } return o.key.call(this, e, dn); },
    touchInit() { o.touchInit.call(this); const B = (i, f) => { const b = $('#' + i); if (b) b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); f(); }; }; B('ti', () => this.act && this.act.k === 'insp' ? this.inspOff() : this.inspect()); B('tfo', () => this.foldStock()); },
    hudGun() { o.hudGun.call(this); const b = $('#tfo'), g = this.curItem(); if (b) { const f = g && foldOf(g); b.hidden = !f; b.textContent = f === 's' ? (g.fd ? '伸托' : '縮托') : g && g.fd ? '展托' : '折托'; } const e = $('#gun span'); if (e && g && folded(g)) e.insertAdjacentHTML('beforeend', foldOf(g) === 's' ? '　槍托縮短' : '　槍托折疊'); },
  });
}
