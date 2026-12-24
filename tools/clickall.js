// 버튼 전부 눌러 보기 (Playwright) — 탭마다 보이는 버튼을 하나씩 눌러 자바스크립트 오류가 나는지 본다.
// 지우기·키·외부 연결처럼 되돌리기 어렵거나 밖으로 나가는 버튼은 건너뛴다. 창(시트)이 열리면 그 안 버튼도 한 번 눌러 본다.
//   cd 저장소 && python3 -m http.server 8767 &
//   NODE_PATH=$(npm root -g) node tools/clickall.js [도면.pdf] [내역.xlsx]   (VW=390 이면 폰 크기, PART=1/4 이면 탭 나눠 돌리기)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.env.URL || 'http://localhost:8767/index.html';
const PDF = process.argv[2], XLSX = process.argv[3];
const SKIP = /삭제|지우기|비우기|모두 지우|키 |API 키|설치|업데이트|Claude에게|검토 요청|다시 검토|그림 보내|연결|구글|드라이브|나라장터에서|폴더 고르기|폴더 바꾸기|허용|지금 새로 받기|지금 정리|인쇄|PDF로|내보내|저장\(|파일|가져오기|불러오기|넣기|열기|사진 찍기|촬영|카메라|보드판 사진|복사|CSV|엑셀|\.xls|다운로드|공유|로그|✕|닫기/;
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const vw = +process.env.VW || 1366;
  const ctx = await b.newContext({ viewport: { width: vw, height: vw < 700 ? 844 : 800 }, serviceWorkers: 'block', permissions: ['camera', 'clipboard-read', 'clipboard-write'] });
  await ctx.addInitScript((v) => { try { localStorage.setItem('ed-simple', v); } catch (e) {} }, process.env.SIMPLE === '1' ? '1' : '0'); // SIMPLE=1 이면 폰 간단 모드
  const pg = await ctx.newPage();
  let cur = '';
  const errs = [];
  pg.on('pageerror', (e) => errs.push(`[${cur}] ${e.message} @ ${(String(e.stack || '').split('\n')[1] || '').trim().replace(/https?:\/\/[^ ]*?index\.html/, 'index.html')}`));
  pg.on('dialog', (d) => d.dismiss().catch(() => {}));
  pg.on('popup', (p) => p.close().catch(() => {}));
  await pg.goto(URL0); await pg.waitForTimeout(1200);
  if (PDF) {
    const pdf = fs.readFileSync(PDF).toString('base64'), xl = XLSX ? fs.readFileSync(XLSX).toString('base64') : '';
    await pg.evaluate(async ([pdf, xl]) => {
      const A = window.__app, S = A.S, bin = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
      const xr = xl ? await A.fileRec(new File([bin(xl)], '내역서.xlsx')) : null;
      S.projs = [{ id: 'p1', name: '시험초 증개축 전기공사', ts: Date.now(), revs: xr ? [{ id: 'r1', label: '초안', date: '2026-11-20', pdf: null, xlsx: [xr] }] : [],
        plan: { school: '시험초등학교', year: 2026, budget: 1250000000, buildStart: '2026-12-10', buildEnd: '2027-02-28', stage: 'auto' }, sup: { chk: {}, logs: [], info: {}, docs: [] } }];
      S.cur = { p: 'p1' }; await A.PDB.save(S.projs);
      await A.openPdf(new File([bin(pdf)], '전기.pdf', { type: 'application/pdf' }));
    }, [pdf, xl]);
    await pg.waitForFunction(() => { const S = window.__app.S; return S.pdf && S.auto && !S.auto.busy; }, null, { timeout: 240000 }).catch(() => {});
  }
  let tabs = await pg.evaluate(() => window.__app.TAB_G.map((g) => g[2]).flat().filter((t) => window.__app.sm.on ? /^(sm|cal|bud|qty|map|photo|pj|bid)/.test(t) : !/^sm/.test(t)));
  // 나눠 돌리기: PART=1/4 이면 탭을 넷으로 나눈 첫 몫만(여러 개를 한꺼번에 띄워 빨리 끝낸다)
  if (process.env.PART) { const [a, b2] = process.env.PART.split('/').map(Number); tabs = tabs.filter((t, i) => i % b2 === a - 1); }
  let n = 0;
  const KMAX = +process.env.KMAX || 9;
  await pg.evaluate(() => { window.kindOf = (x) => x.className.split(' ').slice(0, 2).join('.') + '|' + Object.keys(x.dataset).join(',') + '|' + (x.id ? '#' : ''); });
  const pick = (L, k) => { const G = {}, o = new Set(); L.forEach((x, i) => (G[x[1]] || (G[x[1]] = [])).push(i)); Object.values(G).forEach((a) => { const m = Math.min(k, a.length); for (let q = 0; q < m; q++) o.add(a[Math.floor(q * a.length / m)]); }); return o; };
  // 앱의 닫기(S.m3dClose)로 닫는다 — 사람이 ✕를 누른 것과 같게. 그래도 남은 창은 치운다.
  const closeAll = () => pg.evaluate(async () => { const S = window.__app.S; for (let k = 0; k < 3 && S.m3dClose; k++) { try { S.m3dClose(); } catch (e) {} await new Promise((r) => setTimeout(r, 50)); } document.querySelectorAll('.esheet,.cam').forEach((e) => e.remove()); S.m3dClose = null; });
  for (const t of tabs) {
    await pg.evaluate((t) => window.__app.setTab(t), t); await pg.waitForTimeout(500);
    const labels0 = await pg.evaluate((t) => { const v = document.getElementById('v-' + t); return v ? [...v.querySelectorAll('button:not([disabled]),summary')].filter((x) => x.offsetParent).map((x, i) => [(x.textContent || x.getAttribute('aria-label') || '').trim().slice(0, 30), kindOf(x)]) : []; }, t);
    // 같은 모양 단추(목록 줄 등)는 고르게 KMAX개만 — 모든 종류를 누르되 몇 분씩 걸리지 않게
    const labels = pick(labels0, KMAX);
    for (let i = 0; i < labels0.length && i < 400; i++) {
      if (!labels.has(i)) continue; const lab = labels0[i][0]; if (!lab || SKIP.test(lab)) continue;
      cur = `${t} › ${lab}`;
      const ok = await pg.evaluate(([t, i]) => { const v = document.getElementById('v-' + t); const L = [...v.querySelectorAll('button:not([disabled]),summary')].filter((x) => x.offsetParent); if (!L[i]) return false; L[i].click(); return true; }, [t, i]).catch(() => false);
      if (!ok) continue; n++;
      await pg.waitForTimeout(550);
      // 창이 열렸으면 그 안 버튼도 한 번씩
      const inner0 = await pg.evaluate(() => { const s = document.querySelector('.esheet'); return s ? [...s.querySelectorAll('button:not([disabled])')].map((x) => [(x.textContent || '').trim().slice(0, 24), kindOf(x)]) : []; });
      const inOk = pick(inner0, 5), inner = inner0.map((x) => x[0]);
      for (let j = 0; j < inner.length && j < 60; j++) {
        if (!inOk.has(j) || !inner[j] || SKIP.test(inner[j]) || /저장|보관|만들기|반영|추가|확인|적용|시작/.test(inner[j])) continue;
        cur = `${t} › ${lab} › ${inner[j]}`;
        await pg.evaluate((j) => { const s = document.querySelector('.esheet'); const L = s ? [...s.querySelectorAll('button:not([disabled])')] : []; if (L[j]) L[j].click(); }, j).catch(() => {});
        await pg.waitForTimeout(200); n++;
      }
      await closeAll();
      if (await pg.evaluate((t) => window.__app.S.tab !== t, t)) await pg.evaluate((t) => window.__app.setTab(t), t);
      await pg.waitForTimeout(150);
    }
  }
  console.log(`버튼 ${n}번 눌러 봄 · 오류 ${errs.length}건`);
  [...new Set(errs)].forEach((e) => console.log('  ' + e));
  await b.close();
})();
