// 여는 속도 재기 (Playwright) — PDF·CAD를 열 때 단계별로 몇 초 걸리는지. 속도 작업 전후로 돌려 비교한다.
//   cd 저장소 && python3 -m http.server 8767 &
//   NODE_PATH=$(npm root -g) node tools/perf.js 도면.pdf [CAD.dwg|dxf]      (CPU=4 이면 폰처럼 4배 느리게)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.env.URL || 'http://localhost:8767/index.html';
const [PDF, CAD] = process.argv.slice(2);
const CPU = +process.env.CPU || 1;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 800 }, serviceWorkers: 'block' });
  // CDN이 막힌 시험 환경: LIBDIR=…/package 를 주면 CAD 판독기(libredwg-web)를 그 폴더에서 준다
  if (process.env.LIBDIR) await ctx.route(/cdn\.jsdelivr\.net\/npm\/@mlightcad\/libredwg-web@0\.9\.4\/(.*)/, (r) => { const rel = new URL(r.request().url()).pathname.replace(/^.*libredwg-web@0\.9\.4\//, ''); const f = process.env.LIBDIR + '/' + rel; if (!fs.existsSync(f)) return r.fulfill({ status: 404 }); r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': /wasm$/.test(f) ? 'application/wasm' : 'text/javascript', 'access-control-allow-origin': '*' } }); });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  if (CPU > 1) { const c = await ctx.newCDPSession(pg); await c.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
  await pg.goto(URL0); await pg.waitForFunction(() => window.pdfjsLib, null, { timeout: 30000 });
  const open = async (path, label) => {
    const b64 = fs.readFileSync(path).toString('base64'), name = path.split('/').pop();
    await pg.evaluate(([b64, name]) => { window.__t0 = performance.now(); window.__marks = {}; const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); const f = new File([bin], name, { type: /pdf$/i.test(name) ? 'application/pdf' : '' });
      const mark = (k, ok) => { const t = setInterval(() => { try { if (ok()) { window.__marks[k] = Math.round(performance.now() - window.__t0); clearInterval(t); } } catch (e) {} }, 50); };
      if (/pdf$/i.test(name)) { mark('첫 쪽 그림', () => window.__app.S.segs.length > 0); mark('전체 훑기', () => /분석 완료|불러왔습니다/.test(document.getElementById('status').textContent)); window.__app.openPdf(f); }
      else { mark('CAD 그림', () => window.__app.S.cad && window.__app.S.segs.length > 0); window.__steps = []; const W0 = window.Worker; window.Worker = function (u, o) { const w = new W0(u, o); w.addEventListener('message', (e) => { if (e.data && e.data.type === 'step') window.__steps.push(Math.round(performance.now() - window.__t0) + 'ms ' + e.data.step); }); return w; }; window.__app.openCad(f); }
    }, [b64, name]);
    const keys = /pdf$/i.test(name) ? ['첫 쪽 그림', '전체 훑기'] : ['CAD 그림'];
    await pg.waitForFunction((keys) => keys.every((k) => window.__marks[k] != null), keys, { timeout: 300000 }).catch(() => console.log('  (5분 안에 끝나지 않음)'));
    await pg.waitForTimeout(500);
    const m = await pg.evaluate(() => window.__marks);
    console.log(`${label} ${name}: ` + Object.entries(m).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)}초`).join(' · '));
    const st = await pg.evaluate(() => window.__steps || []); if (st.length) console.log('    단계: ' + st.join(' → '));
  };
  if (PDF) { await open(PDF, '처음 열기'); await open(PDF, '다시 열기'); }
  if (CAD) { await open(CAD, '처음 열기'); await open(CAD, '다시 열기'); }
  if (errs.length) console.log('오류', errs);
  await b.close();
})();
