'use strict';
// ═════════ 敵人俄語語音：裝置俄語語音優先，否則用內建共振峰合成器（有方位、可遮蔽） ═════════
// 台詞：[俄文, 音素轉寫, 中文字幕]。轉寫：大寫母音＝重音，'＝軟音，y＝ы，j＝й，h＝х，@＝弱化母音
const VLINES = {
  spot: [
    ['Вот он! Мочи его!', "vOt On! mach'I jivO!", '他在那！幹掉他！'], ['Эй, сука! Иди сюда!', "Ej sUk@! id'I s'udA!", '喂，賤人！給我過來！'], ['Тебе пиздец, мудак!', "t'ib'E p'izd'Ets mudAk!", '你他媽死定了，混蛋！'],
    ['Я тебя вижу, падла!', "ja t'ib'A v'Izhu pAdl@!", '我看見你了，雜碎！'], ['Ты труп, блядь!', "ty trUp bl'At'!", '你是死人了，操！'], ['Куда пошёл, козёл?', "kudA pashOl kaz'Ol?", '想跑去哪，蠢貨？'],
    ['Щас я тебя порву!', "schAs ja t'ib'A parvU!", '看我撕了你！'], ['Чужой! Огонь, огонь!', "chuzhOj! agOn' agOn'!", '有外人！開火，開火！'], ['Ну всё, пиздец тебе!', "nu fs'O p'izd'Ets t'ib'E!", '好了，你完蛋了！']],
  hit: [
    ['Ай, блядь! Попал, сука!', "Aj bl'At'! papAl sUk@!", '啊，操！被打中了，媽的！'], ['Сука! Больно!', "sUk@! bOl'n@!", '幹！好痛！'], ['Ёбаный в рот!', "jOb@nyj v rOt!", '我操他媽的！'], ['Меня задело!', "m'in'A zad'El@!", '我中彈了！'],
    ['Ты мне за это ответишь!', "ty mn'E za Et@ atv'Et'ish!", '你會為這個付出代價！'], ['Хуй тебе, не сдохну!', "hUj t'ib'E n'i zdOhnu!", '去你的，老子死不了！'], ['Вот мразь!', "vOt mrAs'!", '你這人渣！'], ['Блядь, нога!', "bl'At' nagA!", '操，我的腿！', 'leg'], ['Рука, сука, рука!', "rukA sUk@ rukA!", '手，幹，我的手！', 'arm']],
  armor: [['Броня держит, сука!', "bran'A d'Erzhyt sUk@!", '護甲擋住了，廢物！'], ['И это всё? Слабак!', "i Et@ fs'O? slabAk!", '就這樣？弱雞！']],
  taunt: [
    ['Мазила! Стрелять научись!', "maz'Il@! str'il'At' nauchIs'!", '爛槍法！先去學開槍吧！'], ['Косой, что ли?', "kasOj shtO l'i?", '你是瞎子嗎？'], ['Давай, давай, иди сюда!', "davAj davAj id'I s'udA!", '來啊，來啊，過來！'], ['Выходи, трус!', "vyhad'I trUs!", '出來，膽小鬼！'],
    ['Ссышь, да? Правильно!', "ssYsh dA? prAv'il'n@!", '嚇尿了吧？應該的！'], ['Я твою маму знаю!', "ja tvajU mAmu znAju!", '我認識你媽啦！'], ['Хана тебе, придурок!', "hanA t'ib'E pr'idUr@k!", '你玩完了，白痴！']],
  seek: [['Где ты, крыса?', "gd'E ty krYs@?", '你在哪，老鼠？'], ['Вылезай, не бойся!', "vyl'izAj n'i bOjs'@!", '出來吧，別怕！'], ['Куда он делся, блядь?', "kudA On d'Els'@ bl'At'?", '操，他跑哪去了？'], ['Всё равно найду, сука!', "fs'O ravnO najdU sUk@!", '老子一定找到你，賤人！']],
  hear: [['Кто здесь?', "ktO zd'Es'?", '誰在那裡？'], ['Что за шум?', "shtO za shUm?", '什麼聲音？'], ['Ты слышал? Там кто-то есть.', "ty slYsh@l? tAm ktOt@ jEst'.", '聽到沒？那邊有人。']],
  reload: [['Перезаряжаю!', "p'ir'iz@r'izhAju!", '換彈！'], ['Пустой! Прикрой!', "pustOj! pr'ikrOj!", '沒子彈了！掩護我！']],
  mate: [['Суки, Саню убили!', "sUk'i sAn'u ub'Il'i!", '幹，他們殺了薩尼亞！'], ['Братан! Нет! Убью!', "bratAn! n'Et! ubjU!", '兄弟！不！我宰了你！']],
  nade: [['Лови гранату, сука!', "lav'I granAtu sUk@!", '接手榴彈吧，賤人！'], ['Граната пошла!', "granAt@ pashlA!", '丟手榴彈了！']],
  nadeup: [['Граната! Ложись!', "granAt@! lazhYs'!", '手榴彈！趴下！'], ['Бля, граната!', "bl'A granAt@!", '操，手榴彈！']],
  blind: [['Глаза! Нихуя не вижу!', "glazA! n'ihujA n'i v'Izhu!", '我的眼睛！媽的什麼都看不到！'], ['Ослепили, суки!', "asl'ip'Il'i sUk'i!", '他們把我閃瞎了，混帳！']],
  win: [['Готов! Так тебе и надо!', "gatOf! tAk t'ib'E i nAd@!", '死了！活該！'], ['Обшмонай его.', "apshmanAj jivO.", '去搜他的身。']],
  idle: [['Холодно, блядь...', "hOl@dn@ bl'At'.", '媽的，好冷……'], ['Когда уже жрать?', "kagdA uzhE zhrAt'?", '什麼時候才能吃飯？'], ['Скукота...', "skukatA.", '無聊死了……']],
  grunt: [['', "Ah!", ''], ['', "Uh!", ''], ['', "aAj!", '']], dying: [['', "AAah.", ''], ['', "Oohh.", '']],
};
const VO = {
  C: {}, V: null, next: 0, tts: null, until: 0,
  // 音色：基頻、共振峰比例、語速、粗糙度、TTS 音高
  PERS: [[150, 1, 1, .35, .7], [128, .94, .94, .6, .45], [172, 1.05, 1.1, .25, .95], [138, .97, 1.05, .75, .55], [160, 1.02, .98, .5, .8]],
  VW: { A: [760, 1260, 2500, 150], a: [650, 1280, 2450, 82], '@': [560, 1380, 2450, 62], O: [530, 890, 2450, 150], o: [540, 1000, 2450, 84], E: [550, 1850, 2560, 145], e: [480, 1850, 2500, 80], I: [320, 2240, 2950, 135], i: [365, 2030, 2750, 72], Y: [365, 1600, 2400, 135], y: [400, 1560, 2400, 74], U: [355, 720, 2350, 140], u: [385, 830, 2350, 78] },
  seg(tx) {
    const T = tx.match(/sch|sh|zh|ch|ts|[bdfghklmnprstvz]'?|[a-zA-Z@]|[ ,.!?]/g) || [], o = []; const P = (d, f, av, ah, af, fc = 4000, bw = 2000, x = {}) => o.push({ d, f, av, ah, af, fc, bw, ...x }); const LB = [280, 950, 2250], DN = [300, 1680, 2650], PL = [290, 2150, 2900], VL = [290, 1350, 2250], PA = [310, 1750, 2450];
    T.forEach((t, k) => {
      const s = t.endsWith("'"), c = s ? t.slice(0, -1) : t, L = { p: LB, b: LB, m: LB, f: LB, v: LB, t: DN, d: DN, s: DN, z: DN, n: DN, l: [380, 950, 2600], r: [430, 1350, 2100], k: VL, g: VL, h: VL }[c], F = s && L ? [L[0], c === 'r' ? 1850 : PL[1], c === 'l' ? 2700 : PL[2]] : L; if (this.VW[t]) { const v = this.VW[t]; return P(v[3], v, 1, .05, 0, 4000, 2000, { v: 1, st: t !== '@' && t < 'a' }); }
      const Z = { p: [1100, 1400], b: [900, 1200], t: [s ? 4600 : 4100, 2200], d: [3800, 2000], k: [s ? 2900 : 1700, 900], g: [s ? 2700 : 1500, 800] }[c];
      if (Z) { const vd = 'bdg'.includes(c); P(vd ? 52 : 62, F, vd ? .16 : 0, 0, 0, 4000, 2000, { cl: 1 }); P(vd ? 10 : s ? 30 : 16, F, vd ? .3 : 0, vd ? 0 : .22, vd ? .35 : .62, ...Z); return; }
      switch (c) {
        case 'm': case 'n': return P(62, F, .55, 0, 0, 4000, 2000, { ns: 1 }); case 'l': return P(58, F, .68, 0, 0); case 'r': return P(s ? 58 : 76, F, .8, 0, .03, 3000, 2000, { tr: 1 }); case 'j': return P(52, [300, 2280, 3000], .75, 0, 0); case 'v': return P(52, F, .5, 0, .07, 3200, 3600); case 'f': return P(84, F, 0, .04, .26, 5200, 5200);
        case 's': return P(96, F, 0, .03, .62, s ? 6300 : 5700, 2300); case 'z': return P(66, F, .38, 0, .34, 5500, 2300); case 'sh': return P(104, PA, 0, .05, .74, 2650, 1000); case 'zh': return P(72, PA, .42, 0, .4, 2500, 1000); case 'sch': return P(135, PL, 0, .05, .72, 3900, 1300); case 'h': return P(78, F, 0, .34, .36, 1600, 800);
        case 'ts': P(48, DN, 0, 0, 0, 4000, 2000, { cl: 1 }); return P(72, DN, 0, .03, .66, 5900, 2300); case 'ch': P(44, PL, 0, 0, 0, 4000, 2000, { cl: 1 }); return P(70, PL, 0, .05, .7, 3700, 1300);
        case ' ': return P(T[k + 1] === ' ' ? 60 : 14, [500, 1450, 2450], 0, .02, 0, 4000, 2000, { w: 1 }); default: if ('.!?,'.includes(c)) return P(k === T.length - 1 ? 50 : 120, [480, 1350, 2450], 0, .05, 0, 4000, 2000, { w: 1, e: c });
      }
    }); return o;
  },
  // 共振峰合成：聲門脈衝＋氣音 → F1–F5 串聯；摩擦音另走帶通；最後做喊叫的飽和與胸腔共鳴
  synth(tx, per, sr = 22050, loud = 1) {
    const [f0, fs, rt, ro] = per, G = this.seg(tx), fr = 220; let n = 0; const lst = G.map(g => g.v ? 1 : 0).lastIndexOf(1); G.forEach((g, i) => { g.n = Math.max(2, Math.round(g.d / 1000 / rt * fr * (g.v && g.st ? 1.05 : 1) * (i === lst ? 1.45 : 1) * (loud < .6 ? 1.15 : 1))); g.a = n; n += g.n; }); const A = k => new Float32Array(n), F = [A(), A(), A()], av = A(), ah = A(), af = A(), fc = A(), bw = A(), ns = A(), pt = A();
    for (const g of G) for (let i = 0; i < g.n; i++) { const k = g.a + i; for (let j = 0; j < 3; j++) F[j][k] = g.f[j] * fs * (j === 0 && g.v ? 1 + .1 * loud : 1); av[k] = g.av * (g.tr ? .28 + .72 * Math.abs(Math.cos(i / g.n * PI * 2)) : 1); ah[k] = g.ah; af[k] = g.af; fc[k] = g.fc; bw[k] = g.bw; ns[k] = g.ns ? 1 : 0; }
    const smo = (a, r) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let j = -r; j <= r; j++) { const k = clamp(i + j, 0, n - 1), q = r + 1 - Math.abs(j); s += a[k] * q; w += q; } o[i] = s / w; } return o; }; for (let j = 0; j < 3; j++)F[j] = smo(F[j], 7); const aV = smo(av, 1), aH = smo(ah, 1), nS = smo(ns, 2);
    // 語調：重音拉高、逐步下降；問句句尾上揚
    const K = [[0, f0 * (1 + .18 * loud)]]; let si = 0; G.forEach((g, i) => { if (g.v) { const end = G.slice(i + 1).find(q => q.e), q = end && end.e === '?'; const m = g.a + g.n / 2; if (g.st) { const h = f0 * (1 + (.62 - Math.min(si, 4) * .07) * loud) * (q ? 1.1 : 1); K.push([m, h]); if (i === lst) K.push([g.a + g.n, q ? h * 1.18 : h * .68]); si++; } else K.push([m, f0 * (1 + .2 * loud)]); } if (g.e) si = Math.max(0, si - 2); }); K.push([n, f0 * .8]); for (let i = 0, k = 0; i < n; i++) { while (k < K.length - 2 && i >= K[k + 1][0]) k++; const [a, x] = K[k], [b, y] = K[k + 1]; pt[i] = lerp(x, y, clamp((i - a) / Math.max(1, b - a))); }
    const N = Math.ceil((n / fr + .05) * sr), o = new Float32Array(N), T = 1 / sr, B = [0, 0, 0, 0, 0, 0, 0], Cc = [...B], Aa = [...B], y1 = new Float64Array(7), y2 = new Float64Array(7); let ph = 0, jt = 1, al = 0, rs = per[0] * 977 + tx.length * 131 | 0, hp = 0, dn = 0, bd = 0; const rnd1 = () => { rs = (rs * 1103515245 + 12345) & 0x7fffffff; return rs / 0x40000000 - 1; };
    const co = (i, f, b) => { const r = Math.exp(-PI * b * T); Cc[i] = -r * r; B[i] = 2 * r * Math.cos(TAU * f * T); Aa[i] = 1 - B[i] - Cc[i]; }; const rz = (i, x) => { const y = Aa[i] * x + B[i] * y1[i] + Cc[i] * y2[i]; y2[i] = y1[i]; y1[i] = y; return y; }; co(3, 3450 * fs, 260); co(4, 4500 * fs, 340); const pk = new Float64Array(2); let fq = -1;
    for (let i = 0; i < N; i++) {
      const k = Math.min(n - 1, i / sr * fr | 0); if (k !== fq) { fq = k; const nq = nS[k]; co(0, F[0][k], 85 + 70 * nq + 40 * loud); co(1, F[1][k], 105 + 90 * nq); co(2, F[2][k], 165 + 100 * nq); co(5, Math.min(fc[k], sr * .44), bw[k]); }
      ph += pt[k] * jt * T; if (ph >= 1) { ph -= 1; jt = 1 + rnd1() * .022 * (1 + ro); al = al ? 0 : 1; } const oq = .5, u = ph / oq; let g = 0; if (u < 1) g = 2 * u - 3 * u * u; g *= (al ? 1 - ro * .42 : 1); const nz = rnd1(), vn = nz * (ph < oq ? 1 : .35); let x = g * aV[k] * 1.5 + vn * (aH[k] * .8 + aV[k] * (.05 + ro * .11)); dn += (g * aV[k] - dn) * .06;
      let y = rz(4, rz(3, rz(2, rz(1, rz(0, x))))) + dn * .25; bd = af[k] > .001 ? rz(5, nz) * af[k] * (bw[k] > 4000 ? .5 : .72) : rz(5, 0); hp += (y - hp) * .02; o[i] = y - hp + bd * .55;
    }
    let m = 1e-6; for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(o[i])); const dr = 1.5 + loud * 1.7 + ro; for (let i = 0; i < N; i++) { const e = Math.min(1, i / 90, (N - i) / 500); o[i] = Math.tanh(o[i] / m * dr) * .8 * e; } return o;
  },
  buf(tx, pi, loud) { const k = `v${pi}|${loud}|${tx}`; if (!AU.buf[k]) { const d = this.synth(tx, this.PERS[pi], 22050, loud), b = AU.ctx.createBuffer(1, d.length, 22050); b.getChannelData(0).set(d); AU.buf[k] = [b]; if (this.keys.push(k) > 60) delete AU.buf[this.keys.shift()]; } return k; }, keys: [],
  // 裝置語音：優先挑男聲
  load() { try { const L = speechSynthesis.getVoices().filter(v => /^ru/i.test(v.lang)); this.V = L.find(v => /pavel|dmitr|yuri|maxim|artem|artyom|nikolai|male/i.test(v.name) && !/female/i.test(v.name)) || L[0] || null; } catch (e) { this.V = null; } },
  init() { if (this.rdy) return; this.rdy = 1; try { if (!window.speechSynthesis) return; this.load(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => this.load()); } catch (e) { } },
  stop() { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } this.until = 0; },
  test() { AU.init(); const l = pick([...VLINES.spot, ...VLINES.hit, ...VLINES.taunt]); if (CFG.voice === 'off') return UI.toast('敵人語音已關閉'); UI.toast(l[2]); if (CFG.voice !== 'syn' && this.V) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(l[0]); u.voice = this.V; u.lang = this.V.lang; u.pitch = .5; u.rate = 1.2; u.volume = clamp(CFG.vol); speechSynthesis.speak(u); return; } catch (e) { } } const k = this.buf(l[1], Math.floor(Math.random() * this.PERS.length), 1); setTimeout(() => AU.play(k, null, { v: 1, rev: .15 }), 60); },
  // 讓敵人 a 說話；pri 高者可插隊
  say(a, k, pri = 1, tag) {
    const now = RD.t; if (CFG.voice === 'off' || !AU.ctx || a.dummy || (a.dead && k !== 'dying')) return false; const at = a.hc || vadd(a.pos, [0, 1.6, 0]), d = RD.cam ? hyp(...vsub(at, RD.cam)) : 99; if (d > 75) return false; const gr = k === 'grunt' || k === 'dying'; if (!gr && ((a.vt || 0) > now && pri < 3 || (this.until > now && pri < 2) || (a.vt || 0) > now + 90)) return false;
    let L = VLINES[k]; if (tag) { const q = L.filter(l => l[3] === tag); if (q.length && Math.random() < .6) L = q; else L = L.filter(l => !l[3]); } else L = L.filter(l => !l[3]); let l = pick(L); if (L.length > 1 && l === this.lastL) l = pick(L.filter(x => x !== l)); this.lastL = l; if (a.vp === undefined) a.vp = Math.floor(Math.random() * this.PERS.length); const soft = k === 'idle' || k === 'hear', oc = RD.occ(at), loud = soft ? .45 : 1, len = Math.max(.9, l[0].length * .075);
    if (!gr) { a.vt = now + len + rnd(2.5, 5); this.until = now + len * .8; }
    const tts = !gr && CFG.voice !== 'syn' && this.V && !RD.noTts; if (tts) { try { if (pri > 2) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(l[0]); u.voice = this.V; u.lang = this.V.lang; u.pitch = clamp(this.PERS[a.vp][4] * (/female|milena|irina|katya|google|svetlana/i.test(this.V.name) ? .6 : 1), .1, 2); u.rate = (soft ? 1 : 1.22) * this.PERS[a.vp][2]; u.volume = clamp(CFG.vol * 1.1 * Math.min(1, 9 / (d + 3)) * (oc ? .45 : 1) * (soft ? .6 : 1)); speechSynthesis.speak(u); this.lastTts = l[0]; } catch (e) { this.V = null; } }
    if (!tts || !this.V) AU.play(this.buf(l[1], a.vp, loud), at, { v: gr ? .85 : soft ? .6 : 1.25, r: soft ? 2.2 : 4.5, rev: RD.ind ? .4 : .22, occ: oc * .8, ind: RD.ind, max: 75 });
    if (l[2] && CFG.sub !== false && d < (soft ? 22 : 55)) this.sub(a, l[2], at, len); return true;
  },
  sub(a, t, at, len) { const e = $('#sub'); if (!e) return; const v = vsub(at, RD.cam), x = v[0] * RD.rt[0] + v[2] * RD.rt[2], f = v[0] * -Math.sin(RD.p.yaw) + v[2] * -Math.cos(RD.p.yaw), g = Math.atan2(x, f); const dir = Math.abs(g) < .45 ? '' : Math.abs(g) > 2.5 ? '後方' : g < 0 ? '左側' : '右側'; const q = document.createElement('p'); q.innerHTML = `<b>${esc(a.n)}${dir ? `（${dir}）` : ''}</b>${esc(t)}`; e.append(q); while (e.children.length > 2) e.firstChild.remove(); setTimeout(() => q.remove(), (len + 1.6) * 1000); },
};
