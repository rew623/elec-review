// 앱 전체 화면 점검 (Playwright) — 폰·태블릿·PC 크기마다 모든 탭을 열어 오류·가로 넘침·작은 글자·빈 화면을 찾는다.
// 앱을 크게 바꾼 뒤 꼭 돌려 볼 것.
//   cd 저장소 && python3 -m http.server 8767 &
//   NODE_PATH=$(npm root -g) node tools/smoke.js [도면.pdf] [내역.xlsx]   → 결과: /tmp/smoke/report.txt, 화면 그림 /tmp/smoke/*.png
//   도면 PDF를 주면 '빈 앱'과 '사업+도면을 연 앱' 두 상태를 모두 본다(PDF는 기기 밖으로 나가지 않음 — 로컬 시험용).
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.env.OUT || '/tmp/smoke';
const URL0 = process.env.URL || 'http://localhost:8767/index.html';
const PDF = process.argv[2], XLSX = process.argv[3];
const VIEWS = [
  ['phone', { ...devices['Galaxy S9+'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }],
  ['tablet', { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, hasTouch: true }],
  ['pc', { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }],
  ['wide', { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }],
].filter((v) => !process.env.ONLY || process.env.ONLY.split(',').includes(v[0])); // ONLY=phone 처럼 하나만(나눠서 동시에 돌릴 때, OUT도 따로)
fs.mkdirSync(OUT, { recursive: true });
const report = [];
const log = (s) => { report.push(s); console.log(s); };

// 화면 한 장 점검: 가로 넘침, 화면 밖으로 나간 요소, 11px보다 작은 글자, 비어 있는 화면, 글꼴
function inspect() {
  const vw = document.documentElement.clientWidth, out = { sw: document.documentElement.scrollWidth, vw, over: [], tiny: [], font: '' };
  const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'hidden' || o === 'auto' || o === 'scroll' || o === 'clip') return true; } return false; };
  const vis = (el) => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden]'); };
  const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  document.querySelectorAll('body *').forEach((el) => {
    if (!vis(el)) return; const r = el.getBoundingClientRect();
    if (r.right > vw + 1 && !clipped(el) && out.over.length < 8) out.over.push(name(el) + ' →' + Math.round(r.right));
    if (el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 11 && out.tiny.length < 6) out.tiny.push(name(el) + ' ' + fs + 'px "' + el.textContent.trim().slice(0, 14) + '"');
    }
  });
  document.querySelectorAll('[data-noic]').forEach((e) => { if (out.over.length < 8) out.over.push('아이콘 없음 ' + e.dataset.noic); });
  const view = [...document.querySelectorAll('section.view')].find((s) => !s.hidden);
  out.view = view ? view.id : '(없음)'; out.viewH = view ? Math.round(view.getBoundingClientRect().height) : 0;
  out.viewW = view ? Math.round(view.getBoundingClientRect().width) : 0;
  out.text = view ? view.innerText.trim().length : 0;
  out.font = document.fonts ? (document.fonts.check('16px "Pretendard Variable"') ? 'Pretendard' : '대체 글꼴') : '?';
  return out;
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  for (const [vname, opt] of VIEWS) {
    const ctx = await browser.newContext({ ...opt, serviceWorkers: 'block', locale: 'ko-KR' });
    await ctx.addInitScript((v) => { try { localStorage.setItem('ed-simple', v); } catch (e) {} }, process.env.SIMPLE === '1' ? '1' : '0'); // SIMPLE=1 이면 폰 간단 모드
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    pg.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|net::|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
    await pg.goto(URL0); await pg.waitForTimeout(1500);
    const tabs = await pg.evaluate(() => window.__app.TAB_G.map((g) => g[2]).flat().filter((t) => window.__app.sm.on ? /^(sm|cal|bud|qty|map|photo|pj|bid)/.test(t) : !/^sm/.test(t)));
    for (const state of PDF ? ['empty', 'data'] : ['empty']) {
      if (state === 'data') {
        const pdf = fs.readFileSync(PDF).toString('base64'), xl = XLSX ? fs.readFileSync(XLSX).toString('base64') : '';
        await pg.evaluate(async ([pdf, xl]) => {
          const A = window.__app, S = A.S, bin = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
          const xr = xl ? await A.fileRec(new File([bin(xl)], '내역서.xlsx')) : null;
          S.projs = [{ id: 'p1', name: '시험초 증개축 전기공사', ts: Date.now(), revs: xr ? [{ id: 'r1', label: '초안', date: '2026-11-20', pdf: null, xlsx: [xr] }] : [],
            plan: { school: '시험초등학교', year: 2026, cat: '증개축', budget: 1250000000, fee: 39800000, designStart: '2026-09-01', designEnd: '2026-11-30', buildStart: '2026-12-10', buildEnd: '2027-02-28', stage: 'auto' },
            sup: { chk: {}, logs: [{ id: 'l1', stage: 'start', kind: '착공계', date: '2026-12-10', title: '착공신고서 접수', memo: '', st: 'in', ts: Date.now() }], info: {}, docs: [] } }];
          S.cur = { p: 'p1' }; await A.PDB.save(S.projs);
          await A.openPdf(new File([bin(pdf)], '전기.pdf', { type: 'application/pdf' }));
        }, [pdf, xl]);
        await pg.waitForFunction(() => { const S = window.__app.S; return S.pdf && S.auto && !S.auto.busy; }, null, { timeout: 240000 }).catch(() => log('  (도면 분석이 시간 안에 끝나지 않음)'));
        await pg.waitForTimeout(1500);
      }
      for (const t of tabs) {
        await pg.evaluate((t) => window.__app.setTab(t), t);
        await pg.waitForTimeout(t === 'qty' ? 1500 : 700);
        const r = await pg.evaluate(inspect);
        const bad = [];
        if (r.sw > r.vw + 1) bad.push('가로 넘침 ' + r.sw + '>' + r.vw);
        if (r.over.length) bad.push('화면 밖: ' + r.over.join(', '));
        if (r.tiny.length) bad.push('작은 글자: ' + r.tiny.join(' | '));
        if (r.view !== 'v-' + t && !(t === 'qty' && r.view === '(없음)')) bad.push('열린 화면 ' + r.view);
        if (r.text < 10 && t !== 'qty') bad.push('빈 화면');
        log(`[${vname}/${state}] ${t.padEnd(6)} ${r.viewW}×${r.viewH} 글자 ${r.text} ${r.font}${bad.length ? '\n    ! ' + bad.join('\n    ! ') : ''}`);
        await pg.screenshot({ path: path.join(OUT, `${vname}-${state}-${t}.png`), fullPage: vname === 'phone' });
      }
    }
    if (errs.length) log(`[${vname}] 오류 ${errs.length}건:\n    ` + [...new Set(errs)].join('\n    '));
    else log(`[${vname}] 오류 없음`);
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'report.txt'), report.join('\n'));
})();
