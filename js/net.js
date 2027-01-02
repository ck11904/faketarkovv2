'use strict';
// ═════════ 連線層：瀏覽器之間直接互連（WebRTC），房主為中心的星狀架構 ═════════
// 配對只負責交換連線資料，優先用 PeerJS 公用伺服器，連不上時改用邀請碼手動交換。遊戲資料不經過配對伺服器
let WQ = null; // 多人戰局共用的場景細節等級（取全隊最低），單人時為 null
const NETCF = {
  sig: 'wss://0.peerjs.com/peerjs', key: 'peerjs', pre: 'rustport-coop-',
  ice: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }],
  abc: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', max: 4, ver: 1,
};
const NET = {
  role: null, code: '', me: 0, peers: new Map(), ws: null, on: null, state: '', err: '',
  get live() { return !!this.role; }, get host() { return this.role === 'host'; }, get client() { return this.role === 'client'; },
  rndCode() { const a = new Uint8Array(6); crypto.getRandomValues(a); return [...a].map(v => NETCF.abc[v % NETCF.abc.length]).join(''); },
  cleanCode: s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[01ILO]/g, c => ({ 0: 'Q', 1: 'J', I: 'J', L: 'J', O: 'Q' }[c])).slice(0, 6),
  emit(t, d) { if (this.on) this.on(t, d); },
  // ───── 配對伺服器 ─────
  sig(id) {
    return new Promise((ok, no) => {
      let ws, done = 0; const tm = setTimeout(() => fail('timeout'), 9000), fail = m => { if (done) return; done = 1; clearTimeout(tm); try { ws && ws.close(); } catch (e) { } no(new Error(m)); };
      try { ws = new WebSocket(`${NETCF.sig}?key=${NETCF.key}&id=${encodeURIComponent(id)}&token=${Math.random().toString(36).slice(2, 12)}&version=1.5.4`); } catch (e) { return fail('blocked'); }
      ws.onerror = () => fail('blocked'); ws.onclose = () => { fail('closed'); clearInterval(ws.hb); if (this.ws === ws) { this.ws = null; if (this.host) this.resig(); } };
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.type === 'OPEN') { if (done) return; done = 1; clearTimeout(tm); ws.hb = setInterval(() => ws.readyState === 1 && ws.send('{"type":"HEARTBEAT"}'), 5000); ok(ws); } else if (m.type === 'ID-TAKEN') fail('taken'); else if (m.type === 'ERROR' || m.type === 'INVALID-KEY') fail('server'); else this.onSig(m); };
    });
  },
  // 房主的配對連線中斷（伺服器重啟、手機切換網路）：已連上的隊友不受影響，背景重連讓新隊友還能加入
  resig() { if (!this.host || this.rsT) return; this.rsT = setTimeout(async () => { this.rsT = 0; if (!this.host || this.ws) return; try { this.ws = await this.sig(NETCF.pre + this.code); this.emit('sig', 1); } catch (e) { this.emit('sig', 0); this.resig(); } }, 6000); },
  async onSig(m) {
    try {
      if (m.type === 'OFFER' && this.host) { if (!m.src || !m.payload || this.peers.size >= 12) return; const p = this.mkPeer(), a = await this.answer(p, (m.payload.sdp || {}).sdp); this.ws && this.ws.send(JSON.stringify({ type: 'ANSWER', payload: { sdp: { sdp: a, type: 'answer' }, type: 'data', connectionId: String(m.payload.connectionId) }, dst: m.src })); }
      else if (m.type === 'ANSWER' && this.pend) { const q = this.pend; await q.p.pc.setRemoteDescription({ type: 'answer', sdp: String(m.payload.sdp.sdp) }); }
      else if ((m.type === 'EXPIRE' || m.type === 'LEAVE') && this.pend) this.pend.no(new Error('noroom'));
    } catch (e) { if (this.pend) this.pend.no(e); }
  },
  // ───── 點對點 ─────
  mkPeer() { const pc = new RTCPeerConnection({ iceServers: NETCF.ice }), p = { pc, id: 0, r: null, u: null, q: [], up: 0, seen: performance.now(), rtt: 0 }; pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) this.drop(p); }; pc.ondatachannel = e => this.chan(p, e.channel); return p; },
  chan(p, c) {
    c.binaryType = 'arraybuffer'; p[c.label === 'u' ? 'u' : 'r'] = c; c.onmessage = e => this.recv(p, e.data); c.onclose = () => this.drop(p);
    c.onopen = () => { if (p.r && p.u && p.r.readyState === 'open' && p.u.readyState === 'open' && !p.up) { p.up = 1; this.peers.set(p, p); p.seen = performance.now(); clearTimeout(p.tm); if (this.pend && this.pend.p === p) this.pend.ok(p); this.emit('open', p); } };
  },
  gather(pc) { return new Promise(r => { let t; const f = () => { clearTimeout(t); r(); }; if (pc.iceGatheringState === 'complete') return f(); pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && f()); t = setTimeout(f, 2600); }); },
  async offer(p) { this.chan(p, p.pc.createDataChannel('r', { ordered: true })); this.chan(p, p.pc.createDataChannel('u', { ordered: false, maxRetransmits: 0 })); await p.pc.setLocalDescription(await p.pc.createOffer()); await this.gather(p.pc); return p.pc.localDescription.sdp; },
  async answer(p, sdp) { await p.pc.setRemoteDescription({ type: 'offer', sdp: String(sdp) }); await p.pc.setLocalDescription(await p.pc.createAnswer()); await this.gather(p.pc); p.tm = setTimeout(() => { if (!p.up) this.drop(p); }, 30000); return p.pc.localDescription.sdp; },
  // 建立房間：配對伺服器不可用時 state 為 manual，仍可用邀請碼
  async create() { this.leave(); this.role = 'host'; this.me = 0; for (let i = 0; i < 3; i++) { this.code = this.rndCode(); try { this.ws = await this.sig(NETCF.pre + this.code); this.state = 'open'; return true; } catch (e) { this.err = e.message; if (e.message !== 'taken') break; } } if (!this.host) return false; this.state = 'manual'; return false; },
  async join(code) {
    this.leave(); code = this.cleanCode(code); if (code.length !== 6) throw new Error('code'); this.code = code; this.ws = await this.sig(NETCF.pre + code + '-' + this.rndCode() + this.rndCode()); const p = this.mkPeer(); this.role = 'client'; this.hp = p;
    try { const sdp = await this.offer(p); await new Promise((ok, no) => { this.pend = { p, ok, no }; const c = 'dc_' + Math.random().toString(36).slice(2, 13); this.ws.send(JSON.stringify({ type: 'OFFER', payload: { sdp: { sdp, type: 'offer' }, type: 'data', connectionId: c, label: c, reliable: false, serialization: 'binary' }, dst: NETCF.pre + code })); // 伺服器會檢查欄位，少一個就斷線
      setTimeout(() => no(new Error(p.pc.remoteDescription ? 'nat' : 'noroom')), 18000); }); } catch (e) { this.pend = null; this.ws && this.ws.close(); this.ws = null; p.pc.close(); throw e; }
    this.pend = null; this.ws && this.ws.close(); this.ws = null; this.state = 'open'; return p;
  },
  // ───── 邀請碼：把連線資料壓縮成文字，由玩家自己傳給對方 ─────
  async pack(s) { let b = new TextEncoder().encode(s), k = 'R'; if (window.CompressionStream) { b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); k = 'Z'; } let t = ''; for (const v of b) t += String.fromCharCode(v); return k + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  async unpack(s) { s = String(s).replace(/\s/g, ''); const t = atob(s.slice(1).replace(/-/g, '+').replace(/_/g, '/')), b = Uint8Array.from(t, c => c.charCodeAt(0)); return s[0] === 'Z' ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(b); },
  async invite() { const p = this.mkPeer(); this.inv && !this.inv.up && this.inv.pc.close(); this.inv = p; return 'RP1' + await this.pack(await this.offer(p)); },
  async inviteBack(c) { if (!this.inv || !/^RP2/.test(c.trim())) throw new Error('code'); await this.inv.pc.setRemoteDescription({ type: 'answer', sdp: await this.unpack(c.trim().slice(3)) }); },
  async accept(c) { if (!/^RP1/.test(c.trim())) throw new Error('code'); this.leave(); const p = this.mkPeer(), a = await this.answer(p, await this.unpack(c.trim().slice(3))); clearTimeout(p.tm); this.role = 'client'; this.hp = p; this.state = 'wait'; this.peers.set(p, p); return 'RP2' + await this.pack(a); },
  // ───── 收送：r 可靠有序、u 不重送；超過 14 KB 的訊息切塊 ─────
  sendTo(p, m, un) { const c = un ? p.u : p.r; if (!c || c.readyState !== 'open') return; if (un && c.bufferedAmount > 60000) return; const s = JSON.stringify(m); try { if (s.length <= 14000) return c.send(s); const id = (this.cid = (this.cid || 0) + 1) % 1e6, n = Math.ceil(s.length / 14000); for (let i = 0; i < n; i++) p.r.send(`#${id},${i},${n},` + s.slice(i * 14000, (i + 1) * 14000)); } catch (e) { } },
  send(m, un, not) { for (const p of this.peers.keys()) if (p !== not && p.up && (p.id || this.client)) this.sendTo(p, m, un); },
  recv(p, d) { if (typeof d !== 'string') return; p.seen = performance.now(); if (d[0] === '#') { const a = d.indexOf(','), b = d.indexOf(',', a + 1), c = d.indexOf(',', b + 1), id = d.slice(1, a), i = +d.slice(a + 1, b), n = +d.slice(b + 1, c); if (!(n > 0 && n < 400 && i >= 0 && i < n)) return; const K = p.ck || (p.ck = {}), o = K[id] || (K[id] = { n: 0, L: [] }); if (o.L[i] === undefined) o.n++; o.L[i] = d.slice(c + 1); if (o.n < n) return; delete K[id]; d = o.L.join(''); } let m; try { m = JSON.parse(d); } catch (e) { return; } if (m && typeof m === 'object' && m.k) this.emit('msg', { p, m }); },
  count() { let n = 1; for (const p of this.peers.keys()) if (p.up) n++; return n; },
  drop(p) { if (p.gone) return; p.gone = 1; const had = this.peers.has(p) || p.up; this.peers.delete(p); setTimeout(() => { try { p.pc.close(); } catch (e) { } }, 0); if (this.pend && this.pend.p === p) this.pend.no(new Error('nat')); if (had) this.emit('close', p); },
  leave() { const r = this.role; this.role = null; clearTimeout(this.rsT); this.rsT = 0; for (const p of [...this.peers.keys()]) { p.gone = 1; try { p.pc.close(); } catch (e) { } } if (this.inv) { this.inv.gone = 1; try { this.inv.pc.close(); } catch (e) { } this.inv = null; } this.peers.clear(); if (this.ws) { const w = this.ws; this.ws = null; try { w.close(); } catch (e) { } } this.hp = null; this.pend = null; this.code = ''; this.state = ''; this.err = ''; if (r) this.emit('left'); },
};
addEventListener('pagehide', () => { if (NET.live) for (const p of NET.peers.keys()) try { p.r && p.r.send('{"k":"bye"}'); p.pc.close(); } catch (e) { } });
