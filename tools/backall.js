// 뒤로 버튼 점검 (Playwright) — 화면마다 버튼을 눌러 창을 띄우고, 창 안 버튼도 눌러 창 위에 창이 뜨게 한 뒤 '뒤로'를 누른다.
// 확인: ① 뒤로 한 번에 맨 위 창 하나만(또는 창 안 한 단계만) 닫히는가 ② 창이 떠 있는데 뒤 화면이 바뀌지 않는가 ③ 창이 끝까지 닫히는가
//   NODE_PATH=$(npm root -g) VW=390 [SIMPLE=1] [PART=1/6] node tools/backall.js   (SIMPLE=1 = 폰 간단 모드)
const { chromium } = require('playwright');
const URL0 = process.env.URL || 'http://localhost:8767/index.html';
const vw = +process.env.VW || 390, simple = process.env.SIMPLE === '1';
const SKIP = /삭제|지우|비우|키 |API|설치|업데이트|구글|드라이브|연결|나라장터|폴더|허용|인쇄|PDF|내보내|내려받|엑셀|파일|가져오기|복사|공유|모든 기능|켜기|백업|복원|보내|전화|길찾기|로드뷰/;
const SKIN = new RegExp(SKIP.source + '|저장|보관|만들기|반영|적용|확정|끝내기|빼기|취소|✕|완료|열기|카톡');
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const ctx = await b.newContext({ viewport: { width: vw, height: vw < 700 ? 844 : 800 }, serviceWorkers: 'block', permissions: ['camera'] });
  await ctx.route(/cdnjs|kakao|open-meteo|jsdelivr|googleapis|google\.com/, (r) => r.abort());
  await ctx.addInitScript((v) => { try { localStorage.setItem('ed-simple', v); } catch (e) {} }, simple ? '1' : '0');
  const pg = await ctx.newPage(); const bad = [], errs = []; let cur = '', n = 0, stacks = 0;
  pg.on('pageerror', (e) => errs.push(`[${cur}] ${e.message}`)); pg.on('dialog', (d) => (/닫/.test(d.message()) ? d.accept() : d.dismiss()).catch(() => {})); pg.on('popup', (p) => p.close().catch(() => {})); pg.on('filechooser', () => {});
  await pg.goto(URL0); await pg.waitForTimeout(900);
  await pg.evaluate(async () => {
    const A = window.__app, S = A.S, d = (n) => new Date(Date.now() + 324e5 + n * 864e5).toISOString().slice(0, 10);
    const mk = (id, tr, a, e) => ({ id, name: '시험초 증축 · ' + tr, biz: 'B1', bizName: '시험초 증축', trade: tr, revs: [], plan: { school: '시험초등학교', year: 2026, cat: '증개축', budget: 25e7, contracts: [{ kind: '공사', contractor: '가나전기', amount: 18e7, start: d(a), end: d(e), date: d(a - 9) }] }, sup: { chk: {}, info: {}, docs: [], logs: [{ id: 'l' + id, stage: 'build', kind: '지시', date: d(-2), title: '분전반 위치 변경 지시', memo: '', st: 'ok', ts: 1 }], issues: [{ id: 'i' + id, date: d(-3), ph: '', loc: '2층', txt: '접지선 미결선', due: d(2), st: 'open', ts: 1 }] } });
    S.projs = [mk('p1', '전기', -40, 30), mk('p2', '통신', -30, 35)]; S.cur = { p: 'p1', r: null }; await A.PDB.save(S.projs);
    const c = document.createElement('canvas'); c.width = 80; c.height = 60; c.getContext('2d').fillRect(0, 0, 80, 60); S.photos = [0, 1, 2].map((i) => ({ id: 'ph' + i, pid: 'p1', pname: '시험초 증축 · 전기', date: d(-i), ts: Date.now() - i * 864e5, loc: '2층', work: '배관', tags: [], memo: '', th: c.toDataURL() })); A.setTab('home');
  }); await pg.waitForTimeout(400);
  const st = () => pg.evaluate(() => { const o = window.__app.bkTop(), v = [...document.querySelectorAll('.esheet,.cam,.cam-set,.cs-pick,.m3d,.fab-m,.dwp,.ihelp,.ph-z')].filter((e) => e.getClientRects().length); return { tab: window.__app.S.tab, n: v.length, top: o ? (o.querySelector('.es-head b,.cs-h b') || {}).textContent || o.className : '', len: o ? o.innerHTML.length : 0 }; });
  const back = async () => { await pg.evaluate(() => history.back()); await pg.waitForTimeout(170); };
  const unwind = async (tab) => { for (let k = 0; k < 9; k++) { const a = await st(); if (!a.n) return; await back(); const c = await st(); if (c.tab !== a.tab) { bad.push(`[${cur}] 창 '${a.top}'이 떠 있는데 화면이 바뀜 ${a.tab}→${c.tab}`); return; } if (c.n < a.n - 1) bad.push(`[${cur}] 한 번에 창 ${a.n - c.n}개가 닫힘 ('${a.top}')`); if (c.n === a.n && c.len === a.len) { await back(); const e = await st(); if (e.n === a.n && e.len === a.len) { bad.push(`[${cur}] '${a.top}'이 안 닫힘`); await pg.evaluate(() => document.querySelectorAll('.esheet,.cam,.m3d,.fab-m,.dwp,.ph-z').forEach((x) => x.remove())); return; } } } bad.push(`[${cur}] 9번 눌러도 창이 남음`); };
  let tabs = simple ? ['smh', 'sms', 'smi', 'smf', 'smd', 'cal', 'bud', 'map', 'bid'] : await pg.evaluate(() => window.__app.TAB_G.map((g) => g[2]).flat().filter((t) => !/^sm/.test(t)));
  if (process.env.PART) { const [a, k] = process.env.PART.split('/').map(Number); tabs = tabs.filter((t, i) => i % k === a - 1); }
  const Q = (t) => `[...document.getElementById('v-${t}').querySelectorAll('button:not([disabled]),[data-ckd]')].filter((x) => x.offsetParent)`, seen = {}, t0 = Date.now();
  for (const t of tabs) {
    await pg.evaluate((t) => window.__app.setTab(t), t); await pg.waitForTimeout(350);
    const L = await pg.evaluate(`${Q(t)}.map((x) => (x.textContent || x.getAttribute('aria-label') || '').trim().slice(0, 26))`).catch(() => []);
    const done = {};
    for (let i = 0; i < L.length && i < 70 && Date.now() - t0 < 60000; i++) {
      const kind = L[i].replace(/\d+/g, '#'); if (!L[i] || SKIP.test(L[i]) || (done[kind] = (done[kind] || 0) + 1) > 2) continue; cur = `${t} › ${L[i]}`;
      if (!(await pg.evaluate(`(() => { const e = ${Q(t)}[${i}]; if (!e) return false; e.click(); return true; })()`).catch(() => false))) continue; n++; await pg.waitForTimeout(260);
      const a = await st();
      if (a.n && !seen[a.top]) {
        seen[a.top] = 1; const IN = `[...window.__app.bkTop().querySelectorAll('button:not([disabled])')].filter((x) => x.offsetParent)`;
        const inn = await pg.evaluate(`${IN}.map((x) => (x.textContent || x.getAttribute('aria-label') || '').trim().slice(0, 24))`).catch(() => []);
        for (let j = 0; j < inn.length && j < 26; j++) { if (!inn[j] || SKIN.test(inn[j]) || inn[j] === '닫기') continue; const c0 = cur; cur += ' › ' + inn[j]; await pg.evaluate(`(() => { const e = ${IN}[${j}]; if (e) e.click(); })()`).catch(() => {}); await pg.waitForTimeout(150); n++; const c = await st(); if (c.n > a.n) { stacks++; await back(); const d = await st(); if (d.n !== c.n - 1) bad.push(`[${cur}] 창 ${c.n}개에서 뒤로 → ${d.n}개 ('${c.top}')`); } cur = c0; if (!(await st()).n || (await st()).tab !== t) break; }
      }
      await unwind(t); if ((await st()).tab !== t) { await pg.evaluate((t) => window.__app.setTab(t), t); await pg.waitForTimeout(120); }
    }
  }
  console.log(`${vw}px${simple ? ' 간단' : ''} ${process.env.PART || ''}: 버튼 ${n}번 · 창 ${Object.keys(seen).length}종 · 창 위 창 ${stacks}번 · 뒤로 문제 ${bad.length} · 오류 ${errs.length}`);
  [...new Set(bad)].slice(0, 12).forEach((x) => console.log('  ' + x)); [...new Set(errs)].slice(0, 6).forEach((x) => console.log('  오류 ' + x)); await b.close();
})();
