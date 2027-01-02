'use strict';
// ═════════ 拾荒者模式：免費隨機裝備、中途加入、與拾荒者同陣營；陣亡不影響主角 ═════════
const SVCD = 12 * 60e3; // 冷卻時間
VLINES.greet = [['Здорово, братан!', "zdarOv@ bratAn!", '嘿，兄弟！'], ['О, свой! Не стреляй.', "O svOj! n'i str'il'Aj.", '喔，自己人！別開槍。'], ['Есть закурить?', "jEst' zakur'It'?", '有菸嗎？'], ['Чего надо? Иди куда шёл.', "chivO nAd@? id'I kudA shOl.", '要幹嘛？走你的路。']];
VLINES.traitor = [['Ты чё творишь, сука?!', "ty chO tvar'Ish sUk@?!", '你他媽在幹什麼？！'], ['Крыса! Мочи предателя!', "krYs@! mach'I pr'idAt'il'@!", '叛徒！幹掉這隻老鼠！']];
const SV = {
  // 存檔內的拾荒者資料：rep 聲望、cd 可再出擊時間、kit 下一套裝備、loot 帶回的物品
  d() { return S.sv || (S.sv = { rep: 0, cd: 0, kit: null, loot: [], h: 0, n: 0, out: 0 }); },
  wait() { return Math.max(0, this.d().cd - Date.now()); }, cdLen: () => SVCD * clamp(1 - .1 * SV.d().rep, .5, 1.6),
  tm(ms) { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; },
  kit() {
    const R = Math.random, rep = this.d().rep, k = { eq: {}, pock: [[], [], [], []] }, good = R() < .05 + Math.max(0, rep) * .05, [gt, , am] = wpick(good ? GUARDGUN.filter(g => !['dvl', 't5000', 'g28', 'svdk', 'spear'].includes(g[0])) : SCAVGUN), D = IT[gt];
    const put = (s, L) => { const t = pick(L); if (!IT[t]) return; const i = mk(t); if (IT[t].dur) { i.md = Math.round(IT[t].dur * rnd(.6, .95)); i.d = Math.round(i.md * rnd(.5, 1)); } return k.eq[s] = i; };
    const g = mkGun(gt); g.d = Math.round(rnd(38, 78)); g.md = Math.min(100, g.d + 8); addRails(g); fixParts(g); put('rig', ['scavrig', 'scavrig', 'bandol', 'chicom', 'beltp']); if (R() < .8) put('pack', ['sling', 'duffle', 'rucksack', 'assault', 'vkbo', 'transf']); if (R() < .55) put('head', ['beanie', 'cap', 'ushanka', 'boonie', 'ssh68', 'm1', 'hardhat', 'tankh', 'bandana']); if (R() < .35) put('face', ['balac', 'shemagh', 'halfm', 'respir']); if (R() < .3 + rep * .04) put('armor', ['paca', 'paca', 'm3', 'b13', 'press']);
    const mt = D.fam !== 'int' && pick(Object.keys(IT).filter(t => IT[t].cat === 'mag' && IT[t].fam === D.fam && IT[t].cap <= 45)); if (mt) { g.mag = fillMag(mk(mt), am); for (let i = Math.round(rnd(1, 3)); i--;) putRig(k, fillMag(mk(mt), am)); } else { g.int = Array(D.one ? 0 : D.icap).fill(am); putRig(k, mk(am, { n: Math.round(rnd(.5, 1) * IT[am].max) })); } g.ch = am; k.eq[D.pistol ? 'pis' : 'g1'] = g;
    k.eq.melee = mk(pick(['m6kh5', ...Object.keys(IT).filter(t => IT[t].cat === 'melee' && value(mk(t)) < 9000)])); k.pock[0].push(mk('bandage')); if (R() < .6) k.pock[1].push(mk('ai2')); if (R() < .5) { const f = Object.keys(IT).filter(t => IT[t].cat === 'food' && IT[t].w === 1 && IT[t].h === 1); k.pock[2].push(mk(pick(f))); } if (R() < .4) k.pock[3].push(mk('cash', { n: Math.round(rnd(20, 240)) * 10 })); return k;
  },
  next() { const d = this.d(); return d.kit || (d.kit = this.kit()); },
  side: a => a.type === 'pmc' ? 'P' : a.bk === 'sweeper' || a.boss && a.boss.bk === 'sweeper' ? 'X' : 'S',
  // 帶回物品：依序排進暫存格
  pack(L) { const o = []; let h = 6; for (const i of L) { i.r = 0; while (!putIn(STW, h, o, i)) h++; } return [o, h]; },
  addRep(v) { const r = this.w; if (r) r.rep = (r.rep || 0) + v; },
};
function startScav() { const d = SV.d(); if (SV.wait()) return UI.toast(`拾荒者還在休息，剩 ${SV.tm(SV.wait())}`, 'bad'); if (d.loot.length) { UI.toast('先處理上次帶回的物品', 'bad'); return UI.show('gear'); } SV.q = SV.next(); d.kit = null; d.cd = Date.now() + SV.cdLen(); startRaid(UI.map, UI.tod + '+' + UI.wx); }
Object.assign(RD, {
  svPre() { const k = SV.q; SV.q = null; this.sv = 1; this.bad = 0; this.rsave = JSON.stringify(S); this.cash0 = S.cash; SV.w = { rep: 0, pmc: 0, mate: 0 }; this.rep0 = S.sv.rep; S.eq = k.eq; S.pock = k.pock; S.sec = []; S.nosec = 1; S.q = { act: {}, done: [] }; S.en = rnd(55, 90); S.wa = rnd(55, 90); },
  // 戰局已經開打：時間較少、部分容器被搜過、地上有遺體
  svPost() {
    const w = this.w, sp = this.p.pos; this.v0 = 0; this.left = MAPS[this.mid].min * 60 * rnd(.5, .75); for (const c of this.conts) if (Math.random() < .28) c.items = []; const far = w.zones.filter(z => hyp(z.x - sp[0], z.z - sp[2]) > 70 && z.out), n = this.mid === 'mall' ? 4 : 6;
    for (let i = 0; i < n; i++) { const z = pick(far.length ? far : w.zones); this.spawnAI('pmc', this.inZone(z), z).roam = 1; } const S0 = this.ai.filter(a => a.type === 'scav' && hyp(a.pos[0] - sp[0], a.pos[2] - sp[2]) > 30); for (let i = 0; i < 4 && S0.length; i++) { const a = S0.splice(Math.floor(Math.random() * S0.length), 1)[0]; a.dead = 1; a.state = 'dead'; a.hp.thorax = 0; poseActor(a); }
    const pp = $('#pause p'); pp.textContent = '放棄行動會失去拾荒者身上的物品，主角的裝備不受影響'; setTimeout(() => this.sv && RAIDING && this.toast('你是拾荒者：同伴不會攻擊你，傭兵會'), 1800);
  },
  hos(a) { return !this.sv || SV.side(a) !== 'S' || this.bad || (this.rep0 <= -2 && a.type !== 'scav'); },
  // 目標：一般戰局固定是玩家；拾荒者模式下各陣營互相交戰
  foe(a) {
    const P = this.fP || (this.fP = { pl: 1 }); P.p = this.p; P.c = this.cam; P.over = this.over; if (!this.sv) return P; if (a.ft > this.t && a.fo) return a.fo === 1 ? P : this.fv(a.fo); a.ft = this.t + rnd(.5, .8); const s = SV.side(a), C = [], e = [a.pos[0], a.pos[1] + 1.6, a.pos[2]], R = a.rng * 1.4, add = (q, pos) => { const d = hyp(pos[0] - a.pos[0], pos[1] - a.pos[1], pos[2] - a.pos[2]); if (d < R) C.push([d * (a.fo === q ? .6 : 1) * (a.hb0 === q && this.t < a.hbt ? .25 : 1), q, pos]); };
    if (!this.over && this.hos(a)) add(1, this.p.pos); for (const q of this.ai) if (q !== a && !q.dead && SV.side(q) !== s) add(q, q.pos); C.sort((x, y) => x[0] - y[0]); let b = C[0]; for (const c of C.slice(0, 3)) if (this.w.los(e, [c[2][0], c[2][1] + 1.3, c[2][2]])) { b = c; break; } a.fo = b ? b[1] : 0; if (!b) return this.fN || (this.fN = { p: { pos: [1e5, 0, 1e5], st: 0, eye: 1.6, sp: 0 }, c: [1e5, 1, 1e5], over: 1 }); return b[1] === 1 ? P : this.fv(b[1]);
  },
  fv: q => ({ p: { pos: q.pos, st: q.cr > .5 ? 1 : 0, eye: 1.6, sp: q.sp }, c: [q.pos[0], q.pos[1] + 1.56 - q.cr * .5, q.pos[2]], over: q.dead ? 1 : 0, a: q }),
  // 攻擊同伴：附近的人立刻翻臉，整場戰局都把你當叛徒
  betray(a) { if (!this.sv || this.bad || this.hos(a)) return; this.bad = 1; this.toast('你攻擊了自己人，拾荒者把你當成叛徒', 'bad'); this.vqAdd(a, 'traitor', 3, .2); },
  // 準星對準時標出陣營
  who() { if (!this.sv || this.over || UI.open) return ''; const c = this.cam, f = this.fwd; let b = null, m = 1e9; for (const a of this.ai) { if (a.dead) continue; const v = [a.pos[0] - c[0], a.pos[1] + 1.1 - a.cr * .3 - c[1], a.pos[2] - c[2]], d = hyp(...v), k = vdot(v, f); if (d > 70 || d > m || k < 0) continue; const o = Math.sqrt(Math.max(0, d * d - k * k)); if (o < .75 + d * .006) { m = d; b = a; } } if (!b || !this.w.los(c, [b.pos[0], b.pos[1] + 1.3, b.pos[2]])) return ''; if (!this.hos(b) && m < 7 && b.state === 'idle' && this.t > (b.gt || 0)) { b.gt = this.t + 60; if (Math.random() < .6) this.vqAdd(b, 'greet', 1, .3); } return this.hos(b) ? '' : `${b.n}・同伴`; },
  svEnd(out) {
    const w = S, r = SV.w; S = JSON.parse(this.rsave); this.sv = 0; this.fo = null; $('#pause p').textContent = '放棄行動會失去身上所有裝備，安全箱內的物品除外'; const d = SV.d(); if (out) { r.rep += .1; d.out++; S.cash += Math.max(0, w.cash - this.cash0); const L = [...Object.values(w.eq), ...w.pock.flat()]; L.sort((a, b) => IT[b.t].w * IT[b.t].h - IT[a.t].w * IT[a.t].h); [d.loot, d.h] = SV.pack(L); } d.n++; d.rep = Math.round(clamp(d.rep + r.rep, -5, 5) * 100) / 100; d.cd = Date.now() + SV.cdLen();
  },
  svLine() { const r = SV.w, v = r.rep + (this.over === 'out' ? .1 : 0); return `<dt>擊倒傭兵</dt><dd>${r.pmc}</dd>${r.mate ? `<dt>誤殺同伴</dt><dd>${r.mate}</dd>` : ''}<dt>拾荒者聲望</dt><dd>${v >= 0 ? '+' : ''}${v.toFixed(2)}</dd>`; },
});
{
  const st = RD.start; RD.start = async function (...a) { this.sv = 0; if (SV.q && a[2] !== 'range') this.svPre(); SV.q = null; await st.apply(this, a); if (this.sv) this.svPost(); };
  const sp = RD.spawnAI; RD.spawnAI = function (type, pos, z, bk) { const a = sp.call(this, type === 'pmc' ? 'guard' : type, pos, z, bk); if (type === 'pmc') { a.type = 'pmc'; a.n = '傭兵'; a.skill = rnd(.35, .7); a.rng = 105; a.g.d = Math.round(rnd(72, 98)); if (!a.eq.pack) a.eq.pack = Object.assign(mk(pick(['assault', 'berkut', 'daypk', 'drawb', 'beta2'])), { f: 1 }); } return a; };
  const cp = RD.corpse; RD.corpse = function (a) { const n = !a.loot, L = cp.call(this, a); if (n && a.type === 'pmc') for (let i = 0; i < 3; i++) { const it = Object.assign(rollItem([...LT.safe.t, ['*part', 8], ['*drugs', 4]]), { f: 1 }); putIn(L.w, L.h, L.items, it); } return L; };
  const hd = RD.hud; RD.hud = function (dt) { hd.call(this, dt); if (!RAIDING) return; let e = $('#who'); if (!this.sv) { if (e) e.hidden = true; return; } if (!e) { e = document.createElement('div'); e.id = 'who'; $('#hud').append(e); } this.whT = (this.whT || 0) - dt; if (this.whT < 0) { this.whT = .15; const t = this.who(); e.hidden = !t; if (e.textContent !== t) e.textContent = t; } };
  // 安全箱在拾荒者模式停用
  const ca = carry; carry = s => { const o = ca(s); return s.nosec ? o.filter(c => c.k !== 'sec') : o; };
  const al = allLists; allLists = s => { const o = al(s); if (s.sv && s.sv.loot && s.sv.loot.length) { const rec = L => { o.push(L); L.forEach(i => (i.g || []).forEach(rec)); }; rec(s.sv.loot); } return o; };
  const ve = UI.v_gear; UI.v_gear = function () { const d = SV.d(); let h = ve.call(this); if (d.loot.length) h = h.replace('<div class="inv">', () => `<section class="svl"><h2>拾荒者帶回的物品 <small>估值 ${money(d.loot.reduce((a, i) => a + value(i), 0))}</small><span class="sp"></span><button class="sm pri" data-a="svall">全部移入倉庫</button><button class="sm" data-a="svsell">全部出售 ${money(d.loot.reduce((a, i) => a + (i.t === 'cash' ? i.n : sellPrice(S, i)), 0))}</button></h2>${this.grid({ items: d.loot, w: STW, h: d.h || 6, k: 'svl' }, 'big')}</section><div class="inv">`); return h; };
  const vr = UI.v_raid; UI.v_raid = function () {
    let h = vr.call(this); const sc = this.role === 'scav', d = SV.d(), seg = `<div class="role" role="group" aria-label="出擊身分"><button data-a="rolep" class="${sc ? '' : 'on'}">主角</button><button data-a="roles" class="${sc ? 'on' : ''}">拾荒者<small id="svcd">${SV.wait() ? SV.tm(SV.wait()) : '可出擊'}</small></button></div>`; if (!sc) return h.replace('<div class="go">', () => seg + '<div class="go">');
    const k = SV.next(), its = ['g1', 'pis', 'melee', 'head', 'face', 'armor', 'rig', 'pack'].filter(s => k.eq[s]); h = h.replace(/<div class="chk">.*?<\/div>/, () => `<div class="chk"><span>裝備免費，陣亡不影響主角</span></div>`).replace(/<button class="pri launch" data-a="go">開始行動<\/button>/, () => `<button class="pri launch" id="svgo" data-a="gosv" ${SV.wait() ? 'disabled' : ''}>拾荒者出擊</button>`);
    return h.replace('<div class="go">', () => seg + `<div class="svk"><div class="svi">${its.map(s => `<figure>${imgOf(k.eq[s])}<figcaption>${esc(shortN(k.eq[s].t))}</figcaption></figure>`).join('')}</div><p>中途加入戰局，時間較短，部分容器已被搜過。拾荒者、護衛與首領不會攻擊你，除非你先動手；傭兵和清道夫見人就打。撤離後物品會送到倉庫頁。</p><p class="mut">聲望 ${d.rep >= 0 ? '+' : ''}${d.rep.toFixed(2)}　冷卻 ${Math.round(SV.cdLen() / 60e3)} 分鐘　出擊 ${d.n}　撤離 ${d.out}</p></div><div class="go">`);
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#ui [data-a]'); if (!b) return; const a = b.dataset.a, d = S && SV.d(); if (a === 'rolep' || a === 'roles') { UI.role = a === 'roles' ? 'scav' : 'pmc'; UI.snd(); UI.show('raid'); } else if (a === 'gosv') { UI.snd('boltf'); startScav(); } else if (a === 'svall') { const L = d.loot.splice(0), left = []; for (const i of L) { i.r = 0; if (i.t === 'cash') S.cash += i.n; else if (!putIn(STW, S.sh, S.stash, i)) left.push(i);[d.loot, d.h] = SV.pack(left); } UI.toast(left.length ? `倉庫放不下，剩 ${left.length} 件` : '已全部移入倉庫', left.length ? 'bad' : 'good'); UI.snd('cloth'); Store.save(); UI.show('gear'); } else if (a === 'svsell') UI.confirm('拾荒者帶回的物品會全部賣掉。', '全部出售', () => { let c = 0; for (const i of d.loot.splice(0)) c += i.t === 'cash' ? i.n : sellPrice(S, i); S.cash += c; UI.toast(`售出 ${money(c)}`, 'good'); UI.snd('cash'); Store.save(); UI.show('gear'); }); });
  setInterval(() => { if (RAIDING || !S || UI.tab !== 'raid') return; const e = $('#svcd'); if (!e) return; const w = SV.wait(), t = w ? SV.tm(w) : '可出擊'; if (e.textContent !== t) e.textContent = t; const b = $('#svgo'); if (b && b.disabled && !w) b.disabled = false; }, 1000);
}
