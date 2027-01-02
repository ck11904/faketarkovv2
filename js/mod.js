'use strict';
// ═════════ 戰局中拆裝配件：只用身上或正在搜刮的容器裡的零件；槍管要回改槍台更換 ═════════
Object.assign(UI, {
  // 可用的配件物品（含背包裡的容器）
  modOwn(skip) { const o = [], rec = L => L.forEach(i => { if (i === skip) return; if (IT[i.t].cat === 'part') o.push(i); (i.g || []).forEach(rec); }); carry(S).forEach(c => rec(c.items)); if (this.loot && !this.loot.busy) rec(this.loot.items); return o; },
  modBusy(g) { return RD.curItem() === g && RD.act && RD.act.k !== 'draw' ? (this.toast('先完成手上的動作', 'bad'), true) : false; },
  // 裝上 t（s 為 null 時自動挑部位）或拆下 s；回傳是否成功
  modPart(g, s, t, it) {
    if (this.modBusy(g)) return false; if (t) { it = it || this.modOwn(g).find(i => i.t === t); if (!it) return false; if (!s) { const L = Object.entries(gunSlots(g)).filter(([k, o]) => k !== 'bar' && partFits(k, o.tag, t)).map(e => e[0]); s = L.find(k => !g.parts[k]) || L[0]; } } if (!s) return false; if (s === 'bar') return this.toast('槍管要回基地的改槍台更換', 'bad'), false;
    const old = { ...g.parts }; if (t) g.parts[s] = t; else delete g.parts[s]; const out = [old[s], ...fixParts(g)].filter(Boolean); if (t && g.parts[s] !== t) { g.parts = old; this.toast('這個配件裝不上去', 'bad'); return false; }
    if (it) takeOut(S, it, this.ex()); if (g.fd && !foldOf(g)) g.fd = 0; let n = 0; for (const x of out) { const i = mk(x); if (g.f) i.f = 1; if (!stow(S, i, ['pack', 'pock', 'rig'])) { RD.dropItem(i); n++; } }
    if (Object.values(S.eq).includes(g)) { if (RD.curItem() === g) RD.gearChanged(); else gunMeshes(g); } this.snd(t ? 'magin' : 'click', .6); if (n) this.toast(`身上放不下，${n} 件配件掉在地上`, 'bad'); return true;
  },
  raidMod(g) {
    if (this.modBusy(g)) return; let slot = null; this.modG = g;
    const draw = jump => {
      const y = $('#dlg .wb'), y0 = y ? y.scrollTop : 0, pl = $('#dlg .parts'), y1 = pl && pl.dataset.s === slot ? pl.scrollTop : 0, sl = gunSlots(g), st = gunStats(g), own = {}; delete sl.mag; if (sl.bar) sl.bar = { tag: null, why: '需要改槍台' }; for (const i of this.modOwn(g)) own[i.t] = (own[i.t] || 0) + 1; if (slot && !(sl[slot] && sl[slot].tag)) slot = null; const fit = s => Object.keys(own).some(t => partFits(s, sl[s].tag, t));
      this.dlg(`<h3>拆裝配件</h3><p class="mut">戰局不會暫停。只能使用身上${this.loot ? '或這個容器裡' : ''}的配件，拆下的會放進背包。</p><div class="bench"><section class="bl"><canvas id="mcv" width="1100" height="460"></canvas><div class="bsl">${this.bSlots(g, sl, slot, 'zs')}</div></section><section class="br"><h2>${esc(IT[g.t].n)}</h2>${this.bHead(g, st)}${this.bStats(g, st)}${slot ? this.bParts(g, slot, sl, st, own, ['zi', 'zr'], 1) + (fit(slot) ? '' : '<p class="mut">身上沒有能裝在這個部位的配件</p>') : `<div class="parts"><h3>選擇一個部位</h3><p class="mut">身上有 ${Object.values(own).reduce((a, n) => a + n, 0)} 件配件。有可裝配件的部位：${Object.keys(sl).filter(s => sl[s].tag && fit(s)).map(s => SLOTN[s]).join('、') || '無'}</p></div>`}</section></div><div class="row wba"><button class="pri" data-a="x">完成</button></div>`);
      const B = $('#dlg .box'); B.classList.add('wb'); B.scrollTop = y0; const P = $('#dlg .parts'); if (P) { P.dataset.s = slot || ''; P.scrollTop = y1; if (jump && VW() <= 1000) P.scrollIntoView({ block: 'nearest' }); } this.drawBench(g, $('#mcv')); this.onx = () => { this.modG = null; if (UI.open && RAIDING) this.raidInv(); };
      B.querySelectorAll('[data-zs]').forEach(b => b.onclick = () => { slot = b.dataset.zs; this.snd(); draw(1); }); B.querySelectorAll('[data-zi]').forEach(b => b.onclick = () => { this.modPart(g, slot, b.dataset.zi); draw(); }); B.querySelectorAll('[data-zr]').forEach(b => b.onclick = () => { this.modPart(g, b.dataset.zr); draw(); });
    }; draw();
  },
});
// 陣亡、撤離或關閉背包時一併收起視窗
{ const ci = UI.closeInv, up = RD.update; UI.closeInv = function (...a) { if (this.modG) { this.modG = null; this.onx = null; this.closeDlg(); } return ci.apply(this, a); }; RD.update = function (dt) { if (UI.modG && (this.over || !UI.open)) { UI.modG = null; UI.onx = null; UI.closeDlg(); } return up.call(this, dt); }; }
