// 나이스 페이지 안(MAIN)에서 처음부터 실행: 나이스가 조회할 때 주고받는 요청·응답을 잠깐(최근 60개) 기억만 한다.
// 공감 앱이 이것으로 '근무상황 조회' 요청을 배워 날짜만 바꿔 다시 부른다. 밖으로 보내지 않음(사업노트 neis-hook과 같은 방식).
(function () {
  if (window.__gkCap) return;
  const cap = window.__gkCap = [];
  const keep = o => { if (o.t && o.t.length > 60 && o.t.length < 4e6) { cap.push(o); if (cap.length > 60) cap.shift(); } };
  const X = XMLHttpRequest.prototype, open = X.open, send = X.send, setH = X.setRequestHeader;
  X.open = function (m, u) { try { this.__gk = { m: String(m || 'GET').toUpperCase(), u: new URL(String(u), location.href).href, h: {} }; } catch (e) { /* 무시 */ } return open.apply(this, arguments); };
  X.setRequestHeader = function (k, v) { if (this.__gk) this.__gk.h[k] = v; return setH.apply(this, arguments); };
  X.send = function (b) {
    const w = this.__gk;
    if (w) {
      w.b = typeof b === 'string' ? b : '';
      this.addEventListener('load', () => { try { const t = this.responseType === '' || this.responseType === 'text' ? this.responseText : (this.responseType === 'json' ? JSON.stringify(this.response) : ''); keep({ m: w.m, u: w.u, h: w.h, b: w.b, t, at: Date.now() }); } catch (e) { /* 무시 */ } });
    }
    return send.apply(this, arguments);
  };
  const f = window.fetch;
  if (f) window.fetch = function (input, init) {
    const p = f.apply(this, arguments);
    p.then(r => { try { const u = new URL(typeof input === 'string' ? input : input.url, location.href).href, h = {}, ih = init && init.headers; if (ih) (ih.forEach ? ih.forEach((v, k) => { h[k] = v; }) : Object.assign(h, ih)); r.clone().text().then(t => keep({ m: String((init && init.method) || 'GET').toUpperCase(), u, h, b: init && typeof init.body === 'string' ? init.body : '', t, at: Date.now() })); } catch (e) { /* 무시 */ } }).catch(() => {});
    return p;
  };
})();
