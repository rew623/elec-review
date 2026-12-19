// 공감 도우미 1.3 인증서 자동 로그인 — 사업노트 auto/portal.js를 옮김(업무포털 KCase·공직자메일 AnySign 화면 맞춤 그대로) + 사용자가 더한 인증서 사이트(일반 모양으로 찾음).
// 차례: ① '인증서 로그인' 단추 → ② 인증서 창(목록이 뜨고 고른 줄이 보인 뒤) 비밀번호 칸에 넣고 [확인] → ③ 로그인되면 (업무포털이면) K-에듀파인·나이스로.
// 비밀번호는 할 일마다 한 번만 받음 — 틀렸다는 글이 보이거나 창이 다시 뜨면 멈춤(인증서 잠김 방지). 결재·상신 같은 단추는 누르지 않음.
// 공직자메일의 비밀번호 칸은 키보드 보안(nProtect)이라 프로그램이 넣은 값을 안 받음 → 인증서만 골라 두고 칸에 커서를 둔 채 멈춤(직접 입력).
(function () {
  'use strict';
  if (window.__gkLogin) return; window.__gkLogin = true;
  const ask = m => new Promise(res => { try { chrome.runtime.sendMessage(m, r => res(chrome.runtime.lastError ? null : r)); } catch (e) { res(null); } });
  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const txt = el => (el.innerText || el.value || el.getAttribute('alt') || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
  const clickables = () => [...document.querySelectorAll('a, button, input[type=button], input[type=submit], input[type=image], [role=button], img[alt], span[onclick], div[onclick], li[onclick]')].filter(vis);
  const findBtn = (re, scope) => [...(scope ? scope.querySelectorAll('a, button, input[type=button], input[type=submit], input[type=image], [role=button], span, div, img') : clickables())].filter(vis).find(el => re.test(txt(el)) && txt(el).length < 40);
  const press = el => { try { el.scrollIntoView({ block: 'center' }); } catch (e) { /* 무시 */ } ['mousedown', 'mouseup'].forEach(t => el.dispatchEvent(new MouseEvent(t, { bubbles: true }))); el.click(); };
  const setVal = (inp, v) => { const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(inp, v); ['input', 'keyup', 'change'].forEach(t => inp.dispatchEvent(new Event(t, { bubbles: true }))); };
  const bodyTxt = () => (document.body && document.body.innerText) || '';
  const H = location.hostname, MAILH = H === 'mail.korea.kr', PORTH = /\.eduptl\.kr$/.test(H), SITE = MAILH ? 'mail' : PORTH ? 'portal' : 'site';
  const SELQ = 'tr[aria-selected="true"], .xwup-tableview-selected-row, .kc-tableview-selected-row, tr.selected, tr.on, tr.active, li.selected, li.on, li.active, [aria-selected="true"]';
  const rowsOf = box => [...box.querySelectorAll('tbody tr, [role=row], li, [class*="tableview"][class*="row"], [class*="cert"][class*="row"], [class*="list"] > div')].filter(r => vis(r) && /\S/.test(r.innerText || '') && !/인증서가 없|선택하세요|^\s*(구분|인증서 이름|사용자|만료일)/.test(r.innerText || '') && !r.querySelector('input[type=password]'));
  const certRow = box => [...box.querySelectorAll(SELQ)].some(r => vis(r) && /\S/.test(r.innerText || ''));
  const LOADRE = /보안\s*프로그램.{0,10}로딩|로딩\s*중입니다|잠시만\s*기다려/;
  const loadingNow = () => { if (!LOADRE.test(bodyTxt())) return false; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (!LOADRE.test(n.nodeValue || '') && !(n.parentElement && LOADRE.test(n.parentElement.innerText || '') && (n.parentElement.innerText || '').length < 80)) continue; let el = n.parentElement, ok = true;
      for (let k = 0; el && k < 12; k++, el = el.parentElement) { if (!vis(el)) { ok = false; break; } }
      if (ok) { const r = n.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth) return true; } }
    return false; };
  let boxSeen = 0, pickTried = 0, rowSeen = 0, rowsAt = 0, clickN = 0, loadAt = document.readyState === 'complete' ? Date.now() : 0, quietAt = 0, loginAt = 0, busy = false, filled = false, filledAt = 0, clickedLogin = 0, navDone = false, until = 0;
  function certBox() {
    const xi = document.getElementById('xwup_certselect_tek_input1');   // AnySign(공직자메일 등)
    if (xi && vis(xi) && !xi.disabled) { let box = xi; const tb = document.getElementById('xwup_cert_table'); while (box.parentElement && (tb ? !box.contains(tb) : box.id !== 'xwup_body')) box = box.parentElement; return { inp: xi, box, ok: document.getElementById('xwup_OkButton'), kbd: true }; }
    for (const dlg of document.querySelectorAll('.kc-dialog, [role=dialog]')) {   // KCase(업무포털 등)
      const inp = dlg.querySelector('input[name=certPassword], input.kc-pw-box');
      if (inp && vis(inp) && !inp.disabled) return { inp, box: dlg, ok: dlg.querySelector('.kc-buttons-layout .kc-btn-blue') };
    }
    for (const inp of document.querySelectorAll('input[type=password]')) {   // 그 밖: 둘레 글에 '인증서'가 있는 비밀번호 칸
      if (!vis(inp) || inp.disabled || inp.readOnly) continue;
      let box = inp; for (let i = 0; i < 8 && box.parentElement; i++) { box = box.parentElement; if (/인증서/.test(box.innerText || '')) return { inp, box, kbd: /npkencrypt|nppfs|kdefense|transkey/i.test(inp.outerHTML) && SITE !== 'portal' }; }
    }
    return null;
  }
  const MENU = { edufine: 'a.menuBtn[id*="klef."]', neis: 'a.menuBtn[id*="neis.go.kr"]' };
  const mailLogin = () => !!document.querySelector('.login_menu li.no1 a, .login_menu a[onclick*=loginCert]');
  const LOGINRE = /인증서\s*로그인|전자서명\s*인증서|공동\s*인증서|GPKI|EPKI|행정전자서명/;
  const loggedIn = () => MAILH ? (!mailLogin() && document.readyState === 'complete' && !document.getElementById('xwup_certselect_tek_input1'))
    : PORTH ? /bpm_man_mn/.test(location.pathname) || !!document.querySelector('a.menuBtn[id*="klef."], a.menuBtn[id*="neis.go.kr"]') || !!findBtn(/^로그아웃$|^Logout$/i)
    : !!findBtn(/^로그아웃$|^Logout$/i) || (filled && !certBox() && !findBtn(LOGINRE) && Date.now() - filledAt > 3000);
  const TARGET = { edufine: /^K-?에듀파인(\s*바로가기)?$|^케이에듀파인$/i, neis: /^(업무용\s*)?나이스(\s*바로가기)?$|^NEIS$/i };
  const failTxt = () => { for (const el of document.querySelectorAll('.kc-dialog, [role=dialog], [role=alertdialog], .layer-pop, .popup, .modal, [id^=xwup_message], .xwup-message')) { if (!vis(el)) continue; const t = el.innerText || ''; if (/암호.{0,10}(틀|일치하지|올바르지|잘못|오류)|비밀번호.{0,12}(틀|일치하지|오류|잘못)|일치하지 않습니다|인증서 암호.{0,12}(틀|올바르지|확인하|확인해)|로그인.{0,6}실패/.test(t)) return t.replace(/\s+/g, ' ').trim().slice(0, 60); } return ''; };
  const mine = task => task && (task.site === 'mail' ? MAILH : task.site === 'portal' ? PORTH : task.host === H);

  async function step() {
    if (busy || Date.now() > until) return; busy = true;
    try {
      const task = await ask({ t: 'gk:task' }); if (!task) { until = 0; return; }
      if (!mine(task)) return;
      const ft = filled && (failTxt() || (/비밀번호.{0,12}(틀|일치하지|오류|잘못)|잘못된 비밀번호|암호가 (틀|일치)/.test(bodyTxt()) ? '비밀번호가 맞지 않음' : ''));
      if (ft) { await ask({ t: 'gk:done', state: '멈춤 — ' + ft + ' (공감 도우미에서 비밀번호 확인)', stop: true }); until = 0; return; }
      const cb = certBox();
      if (cb) {
        if (filled && (cb.inp.value || Date.now() - filledAt < 2500)) return;
        if (filled) { await ask({ t: 'gk:done', state: '인증서 창이 다시 떠서 멈춤 (비밀번호 확인 필요)', stop: true }); until = 0; return; }
        const now = Date.now(); if (!boxSeen) boxSeen = now;
        if (loadingNow()) { rowSeen = 0; rowsAt = 0; quietAt = 0; return; }
        if (!quietAt) quietAt = now;
        const R = rowsOf(cb.box);
        if (!R.length && !certRow(cb.box) && now - quietAt >= 5000) { rowSeen = now - 500; rowsAt = now - 1500; }
        else if (!R.length) { rowSeen = 0; rowsAt = 0; if (now - boxSeen > 60000) { await ask({ t: 'gk:done', state: '멈춤 — 인증서 목록이 1분 넘게 안 떠서 비밀번호를 넣지 않았어요 (직접 넣어 주세요)', stop: true }); until = 0; } return; }
        if (!rowsAt) rowsAt = now;
        if (!rowSeen && certRow(cb.box)) rowSeen = now;
        if (!rowSeen && now - rowsAt > 400 && !pickTried && R.length === 1) { pickTried = now; press(R[0]); }
        if (!(rowSeen ? now - rowSeen >= 500 : (R.length === 1 && now - rowsAt >= 1500))) { if (!rowSeen && R.length > 1 && now - rowsAt > 30000) { await ask({ t: 'gk:done', state: '멈춤 — 인증서가 여러 개인데 고른 것이 없어요 (한 번 직접 골라 주세요)', stop: true }); until = 0; } return; }
        if (cb.kbd) { try { cb.inp.focus(); } catch (e) { /* 무시 */ } await ask({ t: 'gk:done', state: '인증서를 골라 두었어요 — 키보드 보안 칸이라 비밀번호는 직접 입력해 주세요', stop: true }); until = 0; return; }
        const r = await ask({ t: 'gk:pw' }); if (!r || !r.pw) { until = 0; return; }
        try { cb.inp.focus(); } catch (e) { /* 무시 */ } setVal(cb.inp, r.pw); filled = true; filledAt = Date.now();
        const ok = cb.ok || findBtn(/^확인$|^로그인$|^OK$/i, cb.box) || findBtn(/^확인$/);
        setTimeout(() => { if (ok) press(ok); else cb.inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true })); }, 60);
        await ask({ t: 'gk:done', state: '인증서 비밀번호 넣음' });
        return;
      }
      if (loggedIn()) {
        if (!PORTH || task.target === 'portal' || navDone) { await ask({ t: 'gk:done', state: '로그인됨', stop: true }); until = 0; return; }
        const nm = task.target === 'neis' ? '나이스' : 'K-에듀파인', HOST = task.target === 'neis' ? /neis\.go\.kr|neis\.gwe\.go\.kr/ : /klef\.gwe\.go\.kr/;
        const URLRE = new RegExp('https://[^\'"\\s)<>]*(' + HOST.source + ')[^\'"\\s)<>]*');
        const attrs = el => [el.id, el.getAttribute('href'), el.getAttribute('onclick'), ...[...el.attributes].filter(a => /^data-/.test(a.name)).map(a => a.value)].filter(Boolean).join(' ');
        let m = document.querySelector(MENU[task.target]), url = m && /^https:\/\//.test(m.id) ? m.id : '';
        if (!url) for (const el of document.querySelectorAll('a, button, [onclick], [data-url], [data-href], img[alt], li, span')) { const a = attrs(el), u = URLRE.exec(a); if (u) { url = u[0]; m = el; break; } }
        if (!m) m = [...document.querySelectorAll('a, button, [role=button], [onclick], img[alt]')].find(el => TARGET[task.target].test(txt(el)) || TARGET[task.target].test((el.getAttribute('alt') || '').trim())) || null;
        if (url) { navDone = true; const r = await ask({ t: 'gk:open', url }); if ((!r || !r.ok) && m) press(m); await ask({ t: 'gk:done', state: `${nm} 엶`, stop: true }); until = 0; return; }
        const b = (m && vis(m) ? m : null) || findBtn(TARGET[task.target]) || m;
        if (b) { navDone = true; press(b); await ask({ t: 'gk:done', state: `${nm} 메뉴를 눌렀어요 — 새 창이 안 뜨면 주소창 오른쪽 팝업 차단 표시에서 '항상 허용'`, stop: true }); until = 0; return; }
        if (!loginAt) loginAt = Date.now();
        if (Date.now() - loginAt > 15000) { await ask({ t: 'gk:done', state: `멈춤 — 로그인은 됐는데 ${nm} 메뉴를 못 찾음`, stop: true }); until = 0; }
        return;
      }
      const ready = document.readyState === 'complete' && Date.now() - loadAt >= 1200, again = clickedLogin && Date.now() - clickedLogin > 4000 && clickN < 4 && !loadingNow();
      if (!filled && ready && (!clickedLogin || again)) {
        const bl = MAILH ? document.querySelector('.login_menu li.no1 a, .login_menu a[onclick*=loginCert]') : PORTH ? document.getElementById('btnLgn') : null; const lb = (bl && vis(bl) ? bl : null) || findBtn(LOGINRE);
        if (lb) { clickedLogin = Date.now(); clickN++; press(lb); await ask({ t: 'gk:done', state: '인증서 로그인 단추 누름' }); }
      }
    } finally { busy = false; }
  }
  let mo = null, moT = 0;
  function run() {
    until = Date.now() + 150000; const tick = () => { if (Date.now() > until) { if (mo) { mo.disconnect(); mo = null; } return; } step(); setTimeout(tick, 200); }; tick();
    if (!mo && document.documentElement) { mo = new MutationObserver(() => { if (moT) return; moT = setTimeout(() => { moT = 0; step(); }, 40); }); mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] }); }
  }
  chrome.runtime.onMessage.addListener(m => { if (m && m.t === 'gk:kick') { clickN = 0; clickedLogin = 0; filled = false; navDone = false; loginAt = 0; run(); } });
  addEventListener('load', () => { loadAt = Date.now(); });
  // 자동 로그인: 할 일이 없을 때 로그인 화면이면(그 사이트 자동이 켜져 있고 잠금이 풀려 있을 때만) 시작. 로그아웃해서 돌아온 화면은 안 함
  (async () => {
    const t = await ask({ t: 'gk:task' }); if (t && mine(t)) { run(); return; }
    const isLogin = () => (MAILH ? mailLogin() : PORTH ? !!document.getElementById('btnLgn') || /bpm_lgn/.test(location.pathname) : !!findBtn(LOGINRE));
    let n = 0; while (!isLogin() && n++ < 25) await new Promise(r => setTimeout(r, 200));
    if (!isLogin() || loggedIn()) return;
    let from = false; try { const u = new URL(document.referrer); from = u.hostname === H && /bpm_man|logout|lgout|lgot|mail/i.test(u.pathname + u.search) && u.pathname.length > 1; } catch (e) { /* 무시 */ }
    const r = await ask({ t: 'gk:auto', fromSite: from, site: SITE, host: H }); if (r && r.ok) run();
  })();
})();
