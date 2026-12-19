// 공감 도우미(옛 VOLT 도우미) — 일은 공감 앱이 하고, 여기서는 허락된 조달청·학교알리미 주소의 응답만 대신 받아 준다(브라우저 CORS 우회).
// 그래서 앱이 바뀌어도 이 확장은 거의 다시 설치할 일이 없다(앱은 자동 업데이트).
const ALLOW = /^https:\/\/(apis\.data\.go\.kr|shop\.g2b\.go\.kr|www\.g2b\.go\.kr|.*\.g2b\.go\.kr|www\.schoolinfo\.go\.kr)\//;
function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
async function get(a) {
  if (!ALLOW.test(String(a.url || ''))) throw new Error('허락되지 않은 주소예요');
  let r; try { r = await fetch(a.url, { credentials: 'omit' }); } catch (e) { throw new Error('조달청 서버에 연결하지 못했어요(인터넷 연결 확인)'); }
  const ct = r.headers.get('content-type') || '';
  if (a.as === 'data') return { status: r.status, ct, data: 'data:' + (ct || 'application/octet-stream') + ';base64,' + b64(await r.arrayBuffer()) };
  return { status: r.status, ct, text: await r.text() };
}
chrome.runtime.onMessage.addListener((m, sender, send) => {
  if (m && m.op === 'fetch') { get(m.args || {}).then(d => send({ ok: 1, data: d })).catch(e => send({ ok: 0, err: String(e && e.message || e) })); return true; }
  if (m && m.op === 'ver') { send({ ok: 1, data: chrome.runtime.getManifest().version }); return false; }
});
