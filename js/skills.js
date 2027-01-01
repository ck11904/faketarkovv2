'use strict';
// ═════════ 技能與槍枝熟練度：做什麼練什麼。k = 等級/50 ═════════
const SKMAX = 50, pc = v => Math.round(v * 100) + '%';
const SKILLS = {
  search: { n: '搜刮', g: '行動', how: '搜索容器與遺體、拾取物品', fx: k => [`搜索時間 -${pc(.6 * k)}`] },
  endur: { n: '耐力', g: '行動', how: '奔跑、跳躍', fx: k => [`體力消耗 -${pc(.45 * k)}`, `體力回復 +${pc(.35 * k)}`] },
  str: { n: '負重', g: '行動', how: '背著重物移動', fx: k => [`超重門檻 +${(18 * k).toFixed(1)} 公斤`] },
  covert: { n: '潛行', g: '行動', how: '蹲姿與趴姿移動', fx: k => [`腳步傳播距離 -${pc(.5 * k)}`] },
  metab: { n: '代謝', g: '身體', how: '飲食，以及在戰局中撐過時間', fx: k => [`飽食與水分下降 -${pc(.45 * k)}`, `飲食效果 +${pc(.2 * k)}`] },
  vita: { n: '生命力', g: '身體', how: '承受傷害', fx: k => [`出血機率 -${pc(.4 * k)}`, `失血速度 -${pc(.35 * k)}`] },
  aid: { n: '急救', g: '身體', how: '使用醫療用品與藥劑', fx: k => [`醫療動作時間 -${pc(.4 * k)}`, `急救包耗量 -${pc(.25 * k)}`] },
  rifle: { n: '步槍', g: '武器', how: '使用突擊步槍、卡賓槍與戰鬥步槍命中與換彈', w: 1 }, lmg: { n: '機槍', g: '武器', how: '使用機槍命中與換彈', w: 1 }, smg: { n: '衝鋒槍', g: '武器', how: '使用衝鋒槍命中與換彈', w: 1 }, dmr: { n: '精準步槍', g: '武器', how: '使用狙擊與精準步槍命中與換彈', w: 1 }, shotgun: { n: '霰彈槍', g: '武器', how: '使用霰彈槍命中與裝填', w: 1 }, pistol: { n: '手槍', g: '武器', how: '使用手槍命中與換彈', w: 1 },
  steady: { n: '據槍穩定', g: '技術', how: '瞄準命中、屏息', fx: k => [`瞄準晃動 -${pc(.45 * k)}`, `手臂疲勞 -${pc(.4 * k)}`] },
  mag: { n: '壓彈', g: '技術', how: '把子彈壓進彈匣或彈倉', fx: k => [`壓彈時間 -${pc(.6 * k)}`] },
  maint: { n: '保養', g: '技術', how: '排除故障、修復裝備', fx: k => [`排障時間 -${pc(.5 * k)}`, `武器磨損 -${pc(.35 * k)}`, `修復折損 -${pc(.5 * k)}`] },
  trade: { n: '議價', g: '技術', how: '買賣與完成任務', fx: k => [`買價 -${pc(.08 * k)}`, `賣價 +${pc(.1 * k)}`] } };
for (const k in SKILLS) if (SKILLS[k].w) SKILLS[k].fx = k => [`後座力 -${pc(.25 * k)}`, `換彈時間 -${pc(.2 * k)}`, `腰射散布 -${pc(.2 * k)}`];
const skNeed = l => 16 + l * 7; // 升到下一級所需
function skLv(x) { let l = 0; while (l < SKMAX && x >= skNeed(l)) { x -= skNeed(l); l++; } return { l, r: l >= SKMAX ? 1 : x / skNeed(l), x, n: skNeed(l) }; }
const gunClass = t => { const d = IT[t]; return d.pistol ? 'pistol' : d.cal === '12' ? 'shotgun' : ['dmr', 'sr'].includes(d.gt) || t === 'sks' ? 'dmr' : d.gt === 'smg' ? 'smg' : d.gt === 'lmg' ? 'lmg' : 'rifle'; };
const MASTER = [[0, '生疏'], [120, '熟悉'], [420, '熟練'], [1000, '精通']]; const gmTier = t => { const x = (S.gmx || {})[t] || 0; let r = 0; MASTER.forEach((m, i) => { if (x >= m[0]) r = i; }); return r; };
const SK = {
  c: {}, sess: {},
  lv(id) { const x = (S.sk || {})[id] || 0, c = this.c[id]; if (c && c.x === x) return c.v; const v = skLv(x).l; this.c[id] = { x, v }; return v; }, k(id) { return this.lv(id) / SKMAX; },
  add(id, n) { if (!(n > 0) || (RAIDING && RD.range)) return; S.sk = S.sk || {}; if (RAIDING) { const g = this.sess[id] || 0; n /= 1 + g / 220; this.sess[id] = g + n; } const a = this.lv(id); S.sk[id] = (S.sk[id] || 0) + n; const b = this.lv(id); if (b > a) UI.toast(`技能提升：${SKILLS[id].n} ${b} 級`, 'good'); },
  gun(t, n) { if (!t || (RAIDING && RD.range)) return; this.add(gunClass(t), n); S.gmx = S.gmx || {}; const a = gmTier(t); S.gmx[t] = (S.gmx[t] || 0) + n; const b = gmTier(t); if (b > a) UI.toast(`${IT[t].n}：${MASTER[b][1]}`, 'good'); },
  // 槍枝綜合：後座、換彈、瞄準、故障
  gf(t) { const k = this.k(gunClass(t)), m = gmTier(t); return { rc: (1 - .25 * k) * (1 - .025 * m), rl: (1 - .2 * k) * (1 - .05 * m), ads: 1 - .05 * m, jam: 1 - .08 * m }; },
  start() { this.sess = {}; this.s0 = { ...(S.sk || {}) }; }, gains() { const o = []; for (const id in S.sk || {}) { const a = skLv((this.s0 || {})[id] || 0), b = skLv(S.sk[id]), d = S.sk[id] - ((this.s0 || {})[id] || 0); if (d >= 1) o.push([SKILLS[id].n, b.l, b.l - a.l, d]); } return o.sort((a, b) => b[3] - a[3]); } };
UI.v_skill = function () { const G = {}; for (const id in SKILLS) (G[SKILLS[id].g] = G[SKILLS[id].g] || []).push(id); const gs = Object.entries(S.gmx || {}).filter(([t, x]) => IT[t] && x >= 1).sort((a, b) => b[1] - a[1]); return `<div class="skl">${Object.entries(G).map(([g, L]) => `<section><h2>${g}</h2>${L.map(id => { const s = SKILLS[id], q = skLv((S.sk || {})[id] || 0), k = q.l / SKMAX; return `<article><b class="lvn">${q.l}</b><div><h4>${s.n}<small>${q.l >= SKMAX ? '已滿級' : `${Math.floor(q.x)} / ${q.n}`}</small></h4><i><u style="width:${q.r * 100}%"></u></i><p class="fx">${s.fx(k).join('　')}</p><p>${s.how}${q.l < SKMAX ? `。下一級：${s.fx((q.l + 1) / SKMAX)[0]}` : ''}</p></div></article>`; }).join('')}</section>`).join('')}<section class="gmx"><h2>槍枝熟練度</h2>${gs.length ? gs.map(([t, x]) => { const m = gmTier(t), nx = MASTER[m + 1], lo = MASTER[m][0]; return `<article>${imgOf({ t, parts: {} })}<div><h4>${esc(IT[t].n)}<small>${MASTER[m][1]}</small></h4><i><u style="width:${nx ? (x - lo) / (nx[0] - lo) * 100 : 100}%"></u></i><p>${nx ? `${Math.floor(x)} / ${nx[0]} 升到「${nx[1]}」` : '已精通'}　換彈 -${m * 5}%　瞄準 +${m * 5}%　故障 -${m * 8}%</p></div></article>`; }).join('') : '<p class="mut">在戰局中使用槍枝，熟練度就會出現在這裡。命中、擊倒和換彈都會累積。</p>'}</section></div>`; };
