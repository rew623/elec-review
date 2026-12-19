// 공감(옛 VOLT) 화면 ↔ 확장 프로그램 사이 다리. 공감 페이지에서만 동작.
const V = chrome.runtime.getManifest().version;
const hello = () => window.postMessage({ volt: 'ext-ready', v: V }, '*');
window.addEventListener('message', (e) => {
  if (e.source !== window || !e.data || !e.data.volt) return;
  const m = e.data;
  if (m.volt === 'ping') return hello();
  if (m.volt !== 'req') return;
  chrome.runtime.sendMessage({ op: m.op, args: m.args }, (res) => {
    const err = chrome.runtime.lastError;
    window.postMessage({ volt: 'res', id: m.id, ok: !err && res && res.ok, data: res && res.data, err: err ? err.message : (res && res.err) }, '*');
  });
});
hello();
document.addEventListener('DOMContentLoaded', hello);
