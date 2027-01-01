'use strict';
// ═════════ 第一人稱身體：低頭看得到自己的軀幹、腿和靴子 ═════════
// 取角色模型，去掉頭、手臂與背包，胸口以上收攏封口；低頭時身體往後讓，像真的把頭往前探
function selfMesh(o) {
  const b = bodyMesh({ ...o, hi: CFG.q === 'low' ? 0 : 1 }), f = b.f, CUT = 1.22, keep = new Uint8Array(b.n); for (let i = 0; i < b.n; i++) { const k = i * 36, B = b.u[k + 32], y = f[i * 9 + 1]; keep[i] = B <= 2 || B >= 10 ? 1 : 0; if (!keep[i]) continue; const sb = .15 * smooth(.30, .95, y) + .17 * smooth(.92, 1.30, y), fl = 1 - .22 * smooth(1.0, 1.2, y); f[i * 9 + 2] *= fl; if (y <= CUT) { f[i * 9 + 2] += sb; continue; } const t = Math.min(1, (y - CUT) / .16) * PI / 2, c = Math.cos(t), z0 = .012; f[i * 9] *= c; f[i * 9 + 2] = z0 + (f[i * 9 + 2] - z0) * c; f[i * 9 + 2] += sb; f[i * 9 + 1] = CUT + .085 * Math.sin(t); const n = [b.i8[k + 12] * c, b.i8[k + 13] * c + 127 * Math.sin(t), b.i8[k + 14] * c], l = 127 / (hyp(...n) || 1); for (let j = 0; j < 3; j++) b.i8[k + 12 + j] = n[j] * l; }  // 只留用得到的三角形與頂點
  const mp = new Int32Array(b.n).fill(-1), F = new Float32Array(b.n * 9); let m = 0, q = 0; for (let i = 0; i < b.ni; i += 3) { const t = [b.idx[i], b.idx[i + 1], b.idx[i + 2]]; if (!t.every(v => keep[v]) || t.every(v => f[v * 9 + 1] > CUT + .08499)) continue; for (const v of t) { if (mp[v] < 0) { mp[v] = m; F.set(f.subarray(v * 9, v * 9 + 9), m * 9); m++; } b.idx[q++] = mp[v]; } }
  b.f = F; b.u = new Uint8Array(F.buffer); b.i8 = new Int8Array(F.buffer); b.n = m; b.ni = q; return G.mesh(b);
}
Object.assign(RD, {
  selfUpd(dt) {
    const p = this.p, s = this.self || (this.self = { pos: [0, 0, 0], yaw: p.yaw, ph: 0, off: 0, rest: 1, cr: 0, key: '' }), key = 'self';
    if (s.key !== key || !s.m) { G.free(s.m); s.key = key; s.m = selfMesh({ jacket: this.slv || [.30, .31, .26], pants: [.27, .27, .23], boot: [.17, .145, .115], skin: SKINS[0], seed: 5, pads: 1, face: '', head: 'cap'}); }
    // 下半身朝移動方向轉，後退時反向踏步；原地轉身先轉頭、超過角度才移動腳步
    const v = hyp(...p.vel), d = a => Math.atan2(Math.sin(a), Math.cos(a)); let off = 0, rv = 1; if (v > .5) { off = d(Math.atan2(-p.vel[0], -p.vel[1]) - p.yaw); if (Math.abs(off) > 1.75) { off = d(off + PI); rv = -1; } off = clamp(off, -.62, .62); s.yaw += d(p.yaw - s.yaw) * (1 - Math.exp(-dt * 12)); } else { const q = d(p.yaw - s.yaw); if (Math.abs(q) > (p.pitch < -.6 ? .28 : .6)) s.tr = 1; if (s.tr) { s.yaw += q * (1 - Math.exp(-dt * 7)); s.ph += dt * 5 * Math.sign(q); if (Math.abs(q) < .06) s.tr = 0; } }
    s.off = damp(s.off, off, 9, dt); if (s.lph !== undefined) s.ph += (p.ph - s.lph) * rv; s.lph = p.ph; s.sp = damp(s.sp || 0, p.gr ? Math.max(v, s.tr ? .9 : 0) : .6, 10, dt); s.cr = clamp((1.64 - p.eye) / .56, 0, 1) * 1.12; s.aim = 0; if (v > .5) s.tr = 0;
    const dn = smooth(.35, 1.35, -p.pitch), y = s.yaw, k = -.05 + .03 * dn + .15 * s.cr + .04 * clamp((v - 2.6) / 2); s.tilt = -.02 - .05 * dn * (1 - s.cr); // 低頭時頭往前探，軀幹相對在眼睛後方
    if (p.vlt) { const q = Math.sin(PI * clamp(p.vlt.t / p.vlt.d)); s.cr = Math.max(s.cr, q * .95); s.sp = Math.max(s.sp, 1.2 * q); s.ph += dt * 4; }
    s.pos = [p.pos[0] + Math.sin(p.yaw) * k, p.pos[1] - p.dip * .3, p.pos[2] + Math.cos(p.yaw) * k]; const y0 = s.yaw; s.yaw = y + s.off; poseActor(s); s.yaw = y0;
  },
  // 趴下或陣亡時不畫；平視時看不到，也省下繪製
  selfSkin() { const p = this.p, s = this.self; return s && s.m && s.bones && !this.over && p.eye > .8 && this.fwd[1] < -.25 ? { m: s.m, bones: s.bones, ctr: [s.pos[0], s.pos[1] + .7, s.pos[2]], self: 1 } : null; },
  selfFree() { if (this.self) { G.free(this.self.m); this.self = null; } },
});
