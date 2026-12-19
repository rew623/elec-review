// 공감 도우미(옛 VOLT 도우미) — 일은 공감 앱이 하고, 여기서는
// ① 허락된 조달청·학교알리미 주소의 응답만 대신 받아 준다(브라우저 CORS 우회)
// ② (1.2) 이 PC에 로그인해 둔 나이스 창 안에서: 나이스가 받아 둔 표·조회 요청을 읽고, 같은 조회를 날짜만 바꿔 다시 부른다(나이스 주소에만, 그 창의 로그인 그대로).
// 그래서 앱이 바뀌어도 이 확장은 거의 다시 설치할 일이 없다(앱은 자동 업데이트).
const ALLOW = /^https:\/\/(apis\.data\.go\.kr|shop\.g2b\.go\.kr|www\.g2b\.go\.kr|.*\.g2b\.go\.kr|www\.schoolinfo\.go\.kr)\//;
const NEIS_URLS = ['https://*.neis.go.kr/*', 'https://neis.gwe.go.kr/*'];
const NEIS_RE = /^https:\/\/([a-z0-9-]+\.)*neis\.go\.kr\/|^https:\/\/neis\.gwe\.go\.kr\//;
function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
async function get(a) {
  if (!ALLOW.test(String(a.url || ''))) throw new Error('허락되지 않은 주소예요');
  let r; try { r = await fetch(a.url, { credentials: 'omit' }); } catch (e) { throw new Error('조달청 서버에 연결하지 못했어요(인터넷 연결 확인)'); }
  const ct = r.headers.get('content-type') || '';
  if (a.as === 'data') return { status: r.status, ct, data: 'data:' + (ct || 'application/octet-stream') + ';base64,' + b64(await r.arrayBuffer()) };
  return { status: r.status, ct, text: await r.text() };
}

/* ---- 나이스 (페이지 안에서 실행되는 함수들 — 결과만 돌려줌) ---- */
function pgCaps() { return (window.__gkCap || []).slice(-40); }
function pgMem() {   // eXbuilder 화면의 표(보이는 머리글·줄)와 받아 둔 데이터셋 — 사업노트 nsMem과 같음
  const clean = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim(), dom = [], sets = [];
  document.querySelectorAll('.cl-grid').forEach(g => {
    if (!g.offsetParent) return;
    const head = [...g.querySelectorAll('.cl-grid-header .cl-grid-cell')].map(c => clean(c.textContent));
    const rows = [...g.querySelectorAll('.cl-grid-detail .cl-grid-row')].map(r => [...r.querySelectorAll('.cl-grid-cell')].map(c => clean(c.textContent))).filter(r => r.some(Boolean));
    if (head.length) dom.push({ head, rows: rows.slice(0, 300) });
  });
  try {
    const seen = new Set(), take = ds => { try { if (!ds || seen.has(ds) || !ds.getRowCount || !ds.getColumnNames) return; seen.add(ds); const n = ds.getRowCount(), cols = ds.getColumnNames(); if (!n || !cols || cols.length < 3) return; const rows = []; for (let i = 0; i < n && i < 5000; i++) rows.push(cols.map(c => { const v = ds.getValue(i, c); return v == null ? '' : String(v); })); sets.push({ cols: cols.slice(), rows }); } catch (e) { /* 무시 */ } };
    (window.cpr.core.Platform.INSTANCE.getAllRunningAppInstances() || []).forEach(a => {
      try { (a.getAllDataControls ? a.getAllDataControls() : []).forEach(take); } catch (e) { /* 무시 */ }
      try { (a.getContainer().getAllRecursiveChildren ? a.getContainer().getAllRecursiveChildren() : []).forEach(c => { try { if (c.dataSet) take(c.dataSet); } catch (e) { /* 무시 */ } }); } catch (e) { /* 무시 */ }
    });
  } catch (e) { /* eXbuilder가 아니면 빈 목록 */ }
  return { dom, sets };
}
async function pgFetch(req) {   // 같은 나이스 주소(이 창의 origin)로만, 이 창의 로그인으로
  try { if (new URL(req.u).origin !== location.origin) return { ok: false, status: 0, t: '' }; } catch (e) { return { ok: false, status: 0, t: '' }; }
  const r = await fetch(req.u, { method: req.m, headers: req.h, body: req.m === 'GET' || req.m === 'HEAD' ? undefined : req.b, credentials: 'include' });
  return { ok: r.ok, status: r.status, t: await r.text() };
}
async function neisTabs() { return (await chrome.tabs.query({ url: NEIS_URLS })).filter(t => NEIS_RE.test(t.url || '')).sort((a, b) => (b.active - a.active) || (b.lastAccessed || 0) - (a.lastAccessed || 0)); }
async function run(tabId, func, args, frameId) {
  const target = frameId != null ? { tabId, frameIds: [frameId] } : { tabId, allFrames: true };
  const res = await chrome.scripting.executeScript({ target, func, args: args || [], world: 'MAIN' });
  return res.filter(r => r.result != null).map(r => ({ f: r.frameId, r: r.result }));
}
async function neis(a) {
  const tabs = await neisTabs();
  if (a.act === 'tabs') return tabs.map(t => ({ id: t.id, url: String(t.url).replace(/\?.*$/, ''), title: t.title }));
  if (!tabs.length) throw new Error('NEIS_NOTAB');
  const tab = a.tab ? tabs.find(t => t.id === a.tab) || tabs[0] : tabs[0];
  if (a.act === 'caps') { const out = []; for (const t of tabs) { try { (await run(t.id, pgCaps)).forEach(x => x.r.forEach(c => out.push(Object.assign({ tab: t.id, f: x.f }, c)))); } catch (e) { /* 권한 없는 창 */ } } return out; }
  if (a.act === 'mem') { const out = []; for (const t of tabs) { try { (await run(t.id, pgMem)).forEach(x => out.push(Object.assign({ tab: t.id, f: x.f }, x.r))); } catch (e) { /* 무시 */ } } return out; }
  if (a.act === 'fetch') {
    const req = a.req || {};
    if (!NEIS_RE.test(String(req.u || ''))) throw new Error('나이스 주소가 아니에요');
    // 배운 창이 닫혔으면 같은 주소(origin)를 가진 다른 나이스 창에서
    const origin = new URL(req.u).origin, cand = [tabs.find(t => t.id === a.tab), ...tabs].filter(t => t && String(t.url).indexOf(origin) === 0);
    for (const t of cand) { try { const fr = t.id === a.tab && a.f != null ? a.f : null; const r = await run(t.id, pgFetch, [req], fr); const hit = r.find(x => x.r && x.r.status); if (hit) return hit.r; } catch (e) { /* 다음 창 */ } }
    throw new Error('NEIS_NOTAB');
  }
  throw new Error('모르는 요청이에요');
}
chrome.runtime.onMessage.addListener((m, sender, send) => {
  if (m && m.op === 'fetch') { get(m.args || {}).then(d => send({ ok: 1, data: d })).catch(e => send({ ok: 0, err: String(e && e.message || e) })); return true; }
  if (m && m.op === 'neis') { neis(m.args || {}).then(d => send({ ok: 1, data: d })).catch(e => send({ ok: 0, err: String(e && e.message || e) })); return true; }
  if (m && m.op === 'ver') { send({ ok: 1, data: chrome.runtime.getManifest().version }); return false; }
});

/* ===== 1.3 인증서 자동 로그인 (사업노트 background 업무포털 부분을 옮김) =====
   비밀번호는 작은 창(popup — vault.js)이 PIN으로 암호화해 chrome.storage.local gkVault에, 잠금을 풀면 풀린 비밀번호만 chrome.storage.session gkpw(메모리, 브라우저를 닫으면 사라짐)에 정한 시간까지.
   로그인 화면(login.js)은 할 일(gktask)이 있을 때 한 번만 비밀번호를 받는다 — 틀리면 다시 넣지 않음(인증서 잠김 방지).
   공감 웹앱은 '열어 줘'(go)·'상태'(status)만 — 비밀번호·PIN은 웹앱으로 가지 않는다. */
const PORTAL = 'https://gwe.eduptl.kr/', MAIL = 'https://mail.korea.kr/';
const sess = { get: k => chrome.storage.session.get(k), set: o => chrome.storage.session.set(o), del: k => chrome.storage.session.remove(k) };
const lget = async (k, d) => { const r = await chrome.storage.local.get(k); return r[k] === undefined ? d : r[k]; };
async function gkPw() { const r = await sess.get('gkpw'); const p = r.gkpw; if (!p) return null; if (p.exp && Date.now() > p.exp) { await sess.del('gkpw'); return null; } return p.pw; }
async function gkSites() { return (await lget('gkSites', [])).filter(s => s && /^https:\/\//.test(s.url)); }
async function gkGo(target) {
  if (!(await gkPw())) { try { await chrome.action.openPopup(); } catch (e) { /* 열지 못하면 앱이 안내 */ } return { need: 'unlock' }; }
  if (target === 'edufine' || target === 'neis') {   // 이미 열린 에듀파인·나이스 탭이 있으면 그 탭으로
    const [t] = await chrome.tabs.query({ url: target === 'edufine' ? 'https://klef.gwe.go.kr/*' : NEIS_URLS });
    if (t) { await chrome.tabs.update(t.id, { active: true }); await chrome.windows.update(t.windowId, { focused: true }); await sess.set({ gklast: { state: '열린 탭으로 감', at: Date.now() } }); return { ok: true }; }
  }
  let url, site, host;
  if (target === 'mail') { url = MAIL; site = 'mail'; }
  else if (target === 'portal' || target === 'edufine' || target === 'neis') { url = await lget('gkPortalUrl', PORTAL); site = 'portal'; }
  else { const s = (await gkSites()).find(x => x.id === target); if (!s) return { ok: false }; url = s.url; site = 'site'; }
  host = new URL(url).host;
  await sess.set({ gktask: { target, site, host: new URL(url).hostname, at: Date.now(), tried: false, state: '시작' } });
  const tabs = await chrome.tabs.query({ url: `https://${host}/*` });
  if (tabs[0]) { await chrome.tabs.update(tabs[0].id, { active: true }); await chrome.windows.update(tabs[0].windowId, { focused: true }); chrome.tabs.sendMessage(tabs[0].id, { t: 'gk:kick' }).catch(() => {}); }
  else await chrome.tabs.create({ url });
  return { ok: true };
}
async function gkStatus() { const r = await sess.get(['gkpw', 'gktask', 'gklast']), p = r.gkpw, v = await lget('gkVault', null);
  return { set: !!v, open: !!(p && (!p.exp || Date.now() < p.exp)), exp: p ? p.exp : 0, task: r.gktask || r.gklast || null, sites: (await gkSites()).map(s => ({ id: s.id, name: s.name })) }; }
// 사용자가 더한 사이트에 login.js 붙이기(권한을 받은 주소만)
async function gkRegister() {
  try { await chrome.scripting.unregisterContentScripts({ ids: ['gk-sites'] }); } catch (e) { /* 없음 */ }
  const ms = []; for (const s of await gkSites()) { const o = new URL(s.url).origin + '/*'; if (await chrome.permissions.contains({ origins: [o] })) ms.push(o); }
  if (ms.length) await chrome.scripting.registerContentScripts([{ id: 'gk-sites', matches: [...new Set(ms)], js: ['login.js'], allFrames: true, runAt: 'document_idle' }]);
}
chrome.runtime.onInstalled.addListener(() => gkRegister().catch(() => {}));
chrome.runtime.onStartup.addListener(() => gkRegister().catch(() => {}));
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!msg || !/^gk:/.test(msg.t)) return;
  (async () => {
    const fromExt = sender && sender.url && sender.url.startsWith(chrome.runtime.getURL(''));
    if (msg.t === 'gk:unlock') { if (!fromExt) return null; await sess.set({ gkpw: { pw: msg.pw, exp: msg.mins ? Date.now() + msg.mins * 60000 : 0 } }); return { ok: true }; }
    if (msg.t === 'gk:lock') { await sess.del(['gkpw', 'gktask']); return { ok: true }; }
    if (msg.t === 'gk:status') return gkStatus();
    if (msg.t === 'gk:go') return gkGo(msg.target);
    if (msg.t === 'gk:reg') { if (!fromExt) return null; await gkRegister(); return { ok: true }; }
    // 아래는 로그인 화면(login.js)에서
    if (msg.t === 'gk:task') { const r = await sess.get('gktask'); const k = r.gktask; if (!k || Date.now() - k.at > 180000) return null; return k; }
    if (msg.t === 'gk:pw') {   // 한 번만, 그 할 일의 사이트에서만
      const r = await sess.get('gktask'); const k = r.gktask; if (!k || k.tried || Date.now() - k.at > 180000) return null;
      let h = ''; try { h = new URL(sender.url || (sender.tab && sender.tab.url) || '').hostname; } catch (e) { return null; }
      const okHost = k.site === 'portal' ? /\.eduptl\.kr$/.test(h) : k.site === 'mail' ? h === 'mail.korea.kr' : h === k.host;
      if (!okHost) return null;
      k.tried = true; k.state = '비밀번호 넣음'; await sess.set({ gktask: k }); return { pw: await gkPw() };
    }
    if (msg.t === 'gk:auto') {
      const auto = await lget('gkAuto', {}), key = msg.site === 'site' ? msg.host : msg.site;
      if (!auto[key]) return { ok: false };
      if (msg.fromSite) return { ok: false, why: '로그아웃해서 돌아옴' };
      if (!(await gkPw())) return { ok: false, why: '잠김' };
      const r = await sess.get(['gktask', 'gkauto']); if (r.gktask) return { ok: true };
      const a = r.gkauto; if (a && !a.done && Date.now() - a.at < 120000) { await sess.set({ gklast: { state: '자동 로그인이 끝나지 않은 채 다시 시작돼 멈춤 (인증서 잠김 방지)', at: Date.now() } }); return { ok: false }; }
      await sess.set({ gkauto: { at: Date.now(), done: false }, gktask: { target: msg.site === 'site' ? 'site' : msg.site, site: msg.site, host: msg.host, at: Date.now(), tried: false, state: '자동 로그인 시작', auto: true } });
      return { ok: true };
    }
    if (msg.t === 'gk:open') {   // 업무포털 화면 안의 에듀파인·나이스 주소만 새 탭으로
      let u; try { u = new URL(msg.url); } catch (e) { return { ok: false }; }
      if (u.protocol !== 'https:' || !/(^|\.)klef\.gwe\.go\.kr$|(^|\.)neis\.go\.kr$|^neis\.gwe\.go\.kr$/.test(u.hostname)) return { ok: false };
      const t = sender && sender.tab; await chrome.tabs.create(Object.assign({ url: u.href, active: true }, t ? { index: t.index + 1, openerTabId: t.id } : {})); return { ok: true };
    }
    if (msg.t === 'gk:done') { const r = await sess.get('gktask'); if (r.gktask) await sess.set({ gktask: Object.assign(r.gktask, { state: msg.state || '끝', end: Date.now() }) }); if (msg.stop) { await sess.set({ gklast: { state: msg.state || '끝', at: Date.now() } }); await sess.del('gktask'); if (/로그인됨|엶|열린 탭/.test(msg.state || '')) await sess.del('gkauto'); } return { ok: true }; }
    return null;
  })().then(reply, () => reply(null));
  return true;
});
// 공감 웹앱에서(bridge.js → op 'login'): 상태·열기만
chrome.runtime.onMessage.addListener((m, sender, send) => {
  if (!m || m.op !== 'login') return;
  const a = m.args || {};
  (a.act === 'go' ? gkGo(String(a.target || '')) : gkStatus()).then(d => send({ ok: 1, data: d })).catch(e => send({ ok: 0, err: String(e && e.message || e) }));
  return true;
});
chrome.commands && chrome.commands.onCommand.addListener(cmd => { const t = { 'login-portal': 'portal', 'open-edufine': 'edufine', 'open-neis': 'neis', 'open-mail': 'mail' }[cmd]; if (t) gkGo(t); });
