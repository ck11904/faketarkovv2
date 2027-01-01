'use strict';
// ═════════ 手機自動橫向：先請瀏覽器鎖定橫向；不支援時（例如 iPhone）把整個畫面轉 90 度 ═════════
// 其他檔案一律用 VW／VH／EX／EY／RC／EFP 取得「畫面座標」，旋轉後仍正確
let ROT = false, PLAY = false; const VW = () => ROT ? innerHeight : innerWidth, VH = () => ROT ? innerWidth : innerHeight, EX = e => ROT ? e.clientY : e.clientX, EY = e => ROT ? innerWidth - e.clientX : e.clientY;
const RC = el => { const r = el.getBoundingClientRect(); return ROT ? { left: r.top, right: r.bottom, top: innerWidth - r.right, bottom: innerWidth - r.left, width: r.height, height: r.width } : r; };
const EFP = (x, y) => ROT ? document.elementFromPoint(innerWidth - y, x) : document.elementFromPoint(x, y);
const Turn = {
  css: null, w: 0, h: 0,
  // 旋轉時寬高對調：把樣式表的寬高條件與 vw／vh 單位互換成另一份
  sheet() {
    if (this.css) return this.css; const un = t => t.replace(/(\d)([dsl]?)v([wh])\b/g, (m, a, b, c) => a + b + 'v' + (c === 'w' ? 'h' : 'w')), md = t => t.replace(/\b(min-|max-)?(width|height)\b/g, (m, a, b) => (a || '') + (b === 'width' ? 'height' : 'width')); const rec = r => r.cssRules && r.media ? `@media ${md(r.conditionText || r.media.mediaText)}{${[...r.cssRules].map(rec).join('\n')}}` : un(r.cssText);
    const e = document.createElement('style'); try { const L = document.querySelector('link[rel=stylesheet]'); e.textContent = [...L.sheet.cssRules].map(rec).join('\n'); this.link = L; } catch (x) { e.textContent = ''; } document.head.append(e); e.disabled = true; return this.css = e;
  },
  tick() {
    const on = PLAY && CFG.touch && CFG.land !== false && innerHeight > innerWidth; if (on === ROT && (!on || innerWidth === this.w && innerHeight === this.h)) return; const b = document.body.style; ROT = on; this.w = innerWidth; this.h = innerHeight; const c = this.sheet(); if (c.textContent) { c.disabled = !on; this.link.disabled = on; }
    if (on) Object.assign(b, { position: 'fixed', left: innerWidth + 'px', top: '0', width: innerHeight + 'px', height: innerWidth + 'px', transform: 'rotate(90deg)', transformOrigin: '0 0' }); else for (const k of ['position', 'left', 'top', 'width', 'height', 'transform', 'transformOrigin']) b[k] = '';
  },
  // 在點按當下呼叫，瀏覽器才允許全螢幕與鎖定方向
  start() { PLAY = true; if (!CFG.touch || CFG.land === false) return; const d = document.documentElement, o = screen.orientation, lock = () => o && o.lock && o.lock('landscape').catch(() => { }); try { const f = d.requestFullscreen || d.webkitRequestFullscreen, p = f && !document.fullscreenElement && Math.min(innerWidth, innerHeight) < 1100 ? f.call(d) : null; p && p.then ? p.then(lock, lock) : lock(); } catch (e) { } this.tick(); },
  end() { PLAY = false; try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) { } this.tick(); },
};
for (const k of ['resize', 'orientationchange']) addEventListener(k, () => Turn.tick());
