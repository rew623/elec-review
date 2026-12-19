// 공감 도우미 작은 창 — PIN 잠금 풀기 · 바로 로그인 · 자동 로그인 설정 (사업노트 popup.js·portal.js 설정 카드를 줄여 옮김)
(function () {
  'use strict';
  const $ = s => document.querySelector(s), L = chrome.storage.local, { seal, open, unlock, send, get } = window.GKVault;
  const msg = (t, bad) => { const m = $('#msg'); m.textContent = t || ''; m.style.color = bad === false ? '#16a34a' : ''; };
  const BASE = [['portal', '업무포털'], ['edufine', 'K-에듀파인'], ['neis', '나이스'], ['mail', '공직자메일']];
  async function paint() {
    const st = (await send({ t: 'gk:status' })) || {}, sites = await get('gkSites', []), auto = await get('gkAuto', {});
    $('#none').hidden = !!st.set; $('#lock').hidden = !st.set || st.open; $('#open').hidden = !st.set || !st.open;
    $('#st').textContent = st.set ? (st.open ? '● 열림' : '● 잠김') : '설정 전'; $('#st').classList.toggle('on', !!st.open);
    $('#go').innerHTML = ''; BASE.concat(sites.map(s => [s.id, s.name])).forEach(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.dataset.go = k; $('#go').appendChild(b); });
    $('#left').textContent = st.open ? (st.exp ? `${Math.max(0, Math.round((st.exp - Date.now()) / 60000))}분 뒤 저절로 잠김` : '브라우저를 닫으면 잠김') : '';
    $('#last').textContent = st.task && st.task.state ? '최근: ' + st.task.state : '';
    const A = $('#autos'); A.innerHTML = '<div class="mini">열면 저절로 로그인(잠금이 풀려 있을 때만 · 로그아웃해서 돌아온 화면은 안 함)</div>';
    [['portal', '업무포털'], ['mail', '공직자메일 (인증서만 고르고 비밀번호는 직접 — 키보드 보안 칸)']].concat(sites.map(s => [new URL(s.url).hostname, s.name, s.id])).forEach(([k, n, id]) => {
      const l = document.createElement('label'); l.className = 'ck'; l.innerHTML = `<input type="checkbox" data-auto="${k}"${auto[k] ? ' checked' : ''}><span></span>${id ? `<button class="link x" data-rm="${id}">빼기</button>` : ''}`; l.querySelector('span').textContent = n; A.appendChild(l); });
    $('#mins').value = String(await get('gkLockMins', 120)); $('#purl').value = await get('gkPortalUrl', '');
    if (st.set && !st.open) setTimeout(() => $('#upin').focus(), 50);
  }
  $('#save').addEventListener('click', async () => {
    const pw = $('#pw').value, pin = $('#pin').value.trim();
    if (!pw) return msg('인증서 비밀번호를 넣어 주세요'); if (pw !== $('#pw2').value) return msg('비밀번호 확인이 달라요');
    if (!/^\d{6,12}$/.test(pin)) return msg('PIN은 숫자 6~12자리'); if (pin !== $('#pin2').value.trim()) return msg('PIN 확인이 달라요');
    await L.set({ gkVault: await seal(pw, pin) }); ['#pw', '#pw2', '#pin', '#pin2'].forEach(s => { $(s).value = ''; });
    const r = await unlock(pin); msg(r.ok ? '저장했어요 — 지금 열려 있어요' : r.msg, r.ok ? false : true); paint();
  });
  const doUnlock = async () => { const pin = $('#upin').value.trim(); if (!pin) return; msg('확인하는 중…', false); const r = await unlock(pin); $('#upin').value = ''; msg(r.ok ? '' : r.msg); paint(); };
  $('#unlock').addEventListener('click', doUnlock); $('#upin').addEventListener('keydown', e => { if (e.key === 'Enter') doUnlock(); });
  $('#lockNow').addEventListener('click', async () => { await send({ t: 'gk:lock' }); paint(); });
  document.addEventListener('click', async e => {
    const g = e.target.closest('[data-go]'); if (g) { const r = await send({ t: 'gk:go', target: g.dataset.go }); if (r && r.need) { msg('잠겨 있어요 — PIN을 넣어 주세요'); paint(); } else window.close(); return; }
    const rm = e.target.closest('[data-rm]'); if (rm) { e.preventDefault(); const s = (await get('gkSites', [])).filter(x => x.id !== rm.dataset.rm); await L.set({ gkSites: s }); await send({ t: 'gk:reg' }); paint(); }
  });
  $('#autos').addEventListener('change', async e => { const k = e.target.dataset.auto; if (!k) return; const a = await get('gkAuto', {}); a[k] = e.target.checked; await L.set({ gkAuto: a }); msg(e.target.checked ? '그 사이트를 열면 저절로 로그인해요' : '자동 로그인을 껐어요', false); });
  $('#mins').addEventListener('change', async e => { await L.set({ gkLockMins: +e.target.value }); msg('다음에 잠금을 풀 때부터', false); });
  $('#purl').addEventListener('change', async e => { const u = e.target.value.trim(); if (u && !/^https:\/\/[^/]+\.eduptl\.kr\/?/.test(u)) return msg('업무포털 주소는 https://○○.eduptl.kr 모양이어야 해요'); await L.set({ gkPortalUrl: u || '' }); msg('저장했어요', false); });
  $('#sadd').addEventListener('click', async () => {
    const name = $('#sname').value.trim(), raw = $('#surl').value.trim(); let u; try { u = new URL(raw); } catch (e) { return msg('주소를 https://로 시작하게 넣어 주세요'); }
    if (u.protocol !== 'https:') return msg('https 주소만 돼요');
    const ok = await chrome.permissions.request({ origins: [u.origin + '/*'] }); if (!ok) return msg('그 사이트 권한을 허락해야 로그인할 수 있어요');
    const s = await get('gkSites', []); s.push({ id: 's' + Date.now().toString(36), name: name || u.hostname, url: u.href }); await L.set({ gkSites: s }); await send({ t: 'gk:reg' });
    $('#sname').value = ''; $('#surl').value = ''; msg('더했어요 — 그 사이트를 다시 열면 적용돼요', false); paint();
  });
  $('#chg').addEventListener('click', async () => {
    const v = await get('gkVault', null); if (!v) return; const pin = prompt('지금 PIN'); if (!pin) return; try { await open(v, pin.trim()); } catch (e) { return msg('PIN이 맞지 않아요'); }
    const nw = prompt('새 인증서 비밀번호'); if (!nw) return; if (nw !== prompt('새 비밀번호 확인')) return msg('확인이 달라요');
    await L.set({ gkVault: await seal(nw, pin.trim()) }); await send({ t: 'gk:lock' }); msg('바꿨어요 — 다시 잠금을 풀어 쓰세요', false); paint();
  });
  $('#del').addEventListener('click', async () => { if (!confirm('저장한 인증서 비밀번호를 지울까요? (PIN도 다시 정해요)')) return; await L.remove(['gkVault', 'gkFail']); await send({ t: 'gk:lock' }); msg('지웠어요', false); paint(); });
  $('#app').addEventListener('click', () => { chrome.tabs.create({ url: 'https://rew623.github.io/elec-review/' }); window.close(); });
  try { chrome.commands.getAll(cs => { const k = (cs || []).filter(c => c.shortcut).map(c => c.shortcut + ' ' + ({ _execute_action: '이 창', 'login-portal': '업무포털', 'open-edufine': '에듀파인', 'open-neis': '나이스', 'open-mail': '메일' }[c.name] || '')); $('#keys').textContent = k.join(' · '); }); } catch (e) { /* 무시 */ }
  paint();
})();
