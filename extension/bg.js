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
