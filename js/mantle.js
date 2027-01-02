'use strict';
// ═════════ 翻越與翻上：面對膝上到胸口下（0.5–1.4 公尺）的障礙按跳 ═════════
Object.assign(RD, {
  // 找出正前方可翻的障礙：{k:'over'|'on', top, c 落點, st 姿勢, dip 低頭量}
  ledge() {
    const p = this.p, w = this.w, [x, y, z] = p.pos, f = [-Math.sin(p.yaw), -Math.cos(p.yaw)], at = d => [x + f[0] * d, z + f[1] * d]; if (!p.gr || p.vlt || p.st === 2 || this.over) return null;
    let E = 9; for (const h of [.35, .55, .75, .95, 1.15]) { const r = w.ray(x, y + h, z, f[0], 0, f[1], .95, F_WALK, false); if (r && r.t < E) E = r.t; } if (E > .95) return null;
    const [ex, ez] = at(E + .08), top = w.ground(ex, ez, y + 1.42, 0, .02), h = top - y; if (h < .5 || h > 1.42) return null;
    for (const q of [.22, .55, .9]) if (w.ray(x, top + q, z, f[0], 0, f[1], E + .5, F_WALK, false)) return null; if (w.ceil(x, z, y, h + 1.15) < 1e8) return null;
    const free = (d, Y, H) => { const [a, b] = at(d), c = [a, Y, b]; w.push(c, .25, H, .3); return hyp(c[0] - a, c[2] - b) < .28 ? [c[0], Y, c[2]] : null; }, cl = w.ceil(ex, ez, top, 2.4) - top, dip = clamp(1.9 - cl, .3, .85);
    const sure = (c, g) => c && Math.abs(w.ground(c[0], c[2], g + .2, 0, .1) - g) < .22 ? c : null; // 落點被推開後腳下仍要有地面
    let e = 0; for (let d = .1; d <= 1.05; d += .08) { const [a, b] = at(E + d); if (w.ground(a, b, top + .05, 0, .02) < top - .3) { e = d; break; } }
    if (e) { const L = E + e + .36, [a, b] = at(L), g = w.ground(a, b, top + .05, 0, .12), c = y - g < 2.4 && g < top - .2 && sure(free(L, g, 1.2), g); if (c) return { k: 'over', top, c, dip, st: free(L, g, 1.75) ? p.st : 1 }; if (e < .55) return null; }
    const L = E + .38, c = sure(free(L, top, 1.75), top), c2 = c || sure(free(L, top, 1.15), top); return c2 ? { k: 'on', top, c: c2, dip: .25, st: c ? p.st : 1 } : null;
  },
  vault(L) { const p = this.p, h = L.top - p.pos[1]; this.vc = null; if (this.opening) this.opening = null; p.vlt = { ...L, a: [...p.pos], t: 0, d: (L.k === 'over' ? .58 + h * .14 : .5 + h * .28) * (this.legBad(1) ? 1.5 : 1) * (1 + clamp((this.wt - OVW) / 60) * .35), yaw: p.yaw }; p.stam = Math.max(0, p.stam - 9 * (1 - .45 * SK.k('endur'))); SK.add('endur', .8); p.run = false; AU.play('cloth', null, { v: .75 }); this.noise(p.pos, 12); return true; },
  vaultUpd(dt) {
    const p = this.p, v = p.vlt; if (!v) { this.vcT = (this.vcT || 0) - dt; if (this.vcT < 0) { this.vcT = .14; this.vc = UI.open ? null : this.ledge(); } return; }
    v.t += dt; const k = clamp(v.t / v.d), on = v.k === 'on', s = smooth(on ? .3 : .22, on ? .95 : 1, k), up = smooth(0, on ? .68 : .48, k), dn = on ? 0 : smooth(.62, 1, k), H = v.top + (on ? 0 : .05); p.pos = [lerp(v.a[0], v.c[0], s), lerp(lerp(v.a[1], H, up), v.c[1], dn), lerp(v.a[2], v.c[2], s)]; p.vy = 0; p.gr = true; p.vel = [0, 0]; const q = Math.sin(PI * k); p.dip = v.dip * q ** 1.3; p.roll = q * (on ? .03 : .075); p.opn = Math.max(p.opn || 0, Math.min(1, q * 1.5));
    if (!v.s1 && k > .4) { v.s1 = 1; this.w.ground(v.c[0], v.c[2], v.top + .05); AU.play('step' + this.w.gm, null, { v: .7 }); } if (k < 1) return;
    p.pos = [...v.c]; if (v.st !== p.st) p.st = v.st; const K = this.keys, go = K.KeyW || this.inp.mz < -.4; p.vel = go ? [-Math.sin(p.yaw) * (on ? 1 : 2.3), -Math.cos(p.yaw) * (on ? 1 : 2.3)] : [0, 0]; p.dip = .07; p.vlt = null; this.w.ground(p.pos[0], p.pos[2], p.pos[1] + .05); AU.play('step' + this.w.gm, null, { v: .8 }); this.vcT = .2;
  },
  hudVault() { const on = !!this.vc && !UI.open && !this.p.vlt, n = on ? this.vc.k === 'over' ? '翻越' : '翻上' : ''; if (CFG.touch) { const b = $('#tj'), t = n || '跳'; if (b && b.textContent !== t) { b.textContent = t; b.classList.toggle('on', on); } } else if (on && !this.tgt && !this.busy()) { const t = $('#tip'); t.hidden = false; const x = '空白鍵　' + n; if (t.textContent !== x) t.textContent = x; } },
});
{ const j0 = RD.jump; RD.jump = function () { const p = this.p; if (p.vlt) return; if (p.st !== 2 && p.stam > 8 && !UI.open) { const L = this.ledge(); if (L) return this.vault(L); } return j0.call(this); }; const h0 = RD.hud; RD.hud = function (dt) { h0.call(this, dt); if (RAIDING) this.hudVault(); }; }
