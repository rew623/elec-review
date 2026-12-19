// 공감 도우미 1.3 인증서 비밀번호 금고(사업노트 pvault.js와 같은 방식) — 작은 창(popup.js)이 씀.
// PIN → PBKDF2-SHA256 20만 회 → AES-GCM. 평문 비밀번호는 저장하지 않고, 잠금을 풀면 bg.js가 메모리(chrome.storage.session)에만 정한 시간까지 둔다.
// 공감 웹앱(github.io)에는 비밀번호도 PIN도 가지 않는다 — 앱은 '열어 줘'·'상태'만 물을 수 있음.
(function () {
  'use strict';
  const L = chrome.storage.local;
  const get = async (k, d) => { const r = await L.get(k); return r[k] === undefined ? d : r[k]; };
  const send = m => new Promise(res => { try { chrome.runtime.sendMessage(m, r => res(chrome.runtime.lastError ? null : r)); } catch (e) { res(null); } });
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), ub64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function keyOf(pin, salt) { const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
  async function seal(pw, pin) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyOf(pin, salt), enc.encode(pw)); return { salt: b64(salt), iv: b64(iv), ct: b64(ct), at: new Date().toISOString() }; }
  async function open(v, pin) { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub64(v.iv) }, await keyOf(pin, ub64(v.salt)), ub64(v.ct)); return dec.decode(pt); }
  async function unlock(pin) {
    const v = await get('gkVault', null); if (!v) return { ok: false, msg: '먼저 인증서 비밀번호와 PIN을 저장하세요', none: true };
    const f = (await get('gkFail', null)) || { n: 0, until: 0 };
    if (f.until > Date.now()) return { ok: false, msg: `PIN을 여러 번 틀려 ${Math.ceil((f.until - Date.now()) / 60000)}분 동안 잠겼어요` };
    let pw; try { pw = await open(v, pin); } catch (e) { f.n++; if (f.n >= 5) { f.until = Date.now() + 10 * 60000; f.n = 0; } await L.set({ gkFail: f }); return { ok: false, msg: f.until > Date.now() ? 'PIN을 5번 틀려 10분 동안 잠겼어요' : `PIN이 맞지 않아요 (${f.n}/5)` }; }
    await L.set({ gkFail: { n: 0, until: 0 } });
    await send({ t: 'gk:unlock', pw, mins: await get('gkLockMins', 120) }); pw = null;
    return { ok: true };
  }
  window.GKVault = { seal, open, unlock, send, get };
})();
