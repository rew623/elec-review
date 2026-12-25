// 전 과정 시험 — 한 사업(전기·통신·소방 분리발주)을 만들어 계약 → 착공 → 기성·선금 → 설계변경 2회 → 준공 → 검사 → 정산 → 준공금까지
// 화면으로 돌리면서 단계와 금액이 맞는지 본다. 서류·내역서는 모두 지어낸 것을 그 자리에서 만든다(저장소에 파일을 두지 않음).
//   LANG=C.UTF-8 NODE_PATH=$(npm root -g) node tools/flow-test.js [폭 390]     약 40초. 틀리면 ✗와 함께 끝난다(코드 1)
// 과정·금액을 건드렸으면 꼭 돌린다. 새 과정을 만들면 여기에 한 단계 더한다.
if (!process.env.LANG) process.env.LANG = process.env.LC_ALL = 'C.UTF-8'; /* 한글 이름 파일을 넣을 때 필요 */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), B = require('./build.js'), W = +(process.argv[2] || 390), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'flow-'));
const TR = [['전기', '전기공사', '가상전기(주)'], ['통신', '정보통신공사', '누리통신(주)'], ['소방', '소방시설공사', '다온소방(주)']];
const ITEMS = { 전기: [['1. 전등설비', 'LED 평판등', '50W', 'EA', 60, 90000, 21000], ['2. 전열설비', '콘센트(접지)', '2구', 'EA', 120, 4200, 6500]], 통신: [['1. 통합배선설비', 'UTP케이블', 'CAT.6 4P', 'm', 6000, 520, 610], ['2. 방송설비', '천장형 스피커', '3W', 'EA', 90, 9300, 11200]], 소방: [['1. 자동화재탐지설비', '차동식감지기', '2종', 'EA', 80, 7800, 7100], ['2. 유도등설비', '피난구유도등', '소형', 'EA', 24, 42000, 15000]] };
const T = (r) => '<table border=1 cellpadding=6>' + r.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('') + '</table>';
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const html = B.single().replace(/window\.__app=\{(?![\s\S]*window\.__app=\{)/, 'window.__ev=function(s){return eval(s)};window.__app={');
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/' || u === '/index.html') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(html); } const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.js': 'application/javascript', '.json': 'application/json', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: W, height: W < 700 ? 844 : 900 }, isMobile: W < 700, hasTouch: W < 700, serviceWorkers: 'block' });
  await c.route(/^https?:\/\/(?!localhost)/, (r) => r.abort()); await c.addInitScript(() => localStorage.setItem('ed-simple', '0'));
  const p = await c.newPage(), er = []; p.setDefaultTimeout(15000); p.on('pageerror', (e) => er.push(e.message)); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__ev && __ev('!!S.projs'));
  const ev = (s) => p.evaluate((x) => __ev(x), s), J = async (s) => JSON.parse(await ev(`JSON.stringify(${s})`)), w = (n) => p.waitForTimeout(n), P = (t) => `S.projs.filter(function(x){return x.trade==='${t}'})[0]`;
  const pdf = await b.newPage(), mk = async (n, h) => { await pdf.setContent('<meta charset=utf-8><body style="font-family:Noto Sans CJK KR,NanumGothic,sans-serif">' + h); await pdf.pdf({ path: path.join(TMP, n), format: 'A4' }); return path.join(TMP, n); };
  // 내역서: 앱의 엑셀 만들기로 공종별내역서 + 원가계산서
  const CT = {}; const xls = async (t) => { let A = 0, L = 0; const rows = [['품명', '규격', '단위', '수량', '재료비', '노무비', '경비', '합계', '비고']]; ITEMS[t].forEach(([g, n, s, u, q, m, l]) => { rows.push([g], [n, s, u, q, m, l, 0, m + l, '']); A += q * m; L += q * l; });
    const f = Math.floor, hi = f(L * .03545), np = f(L * .045), K = hi + np, tot = A + L + K, g = f(tot * .06), pr = f((L + K + g) * .15), sup = tot + g + pr, vat = f(sup * .1), con = f((sup + vat) / 1000) * 1000; CT[t] = con;
    const cost = [['구분', '비목', '금액', '요율', '산출근거'], ['재료비', '직접재료비', A, '', '내역서 재료비 합'], ['', '소계', A, '', ''], ['노무비', '직접노무비', L, '', '내역서 노무비 합'], ['', '소계', L, '', ''], ['경비', '국민건강보험료', hi, .03545, '직접노무비의 3.545%'], ['', '국민연금보험료', np, .045, '직접노무비의 4.5%'], ['', '소계', K, '', ''], ['', '계', tot, '', '재료비+노무비+경비'], ['', '일반관리비', g, .06, '계의 6%'], ['', '이윤', pr, .15, '(노무비+경비+일반관리비)의 15%'], ['', '공급가액', sup, '', ''], ['', '부가가치세', vat, .1, '공급가액의 10%'], ['', '도급액', con, '', '천원 미만 버림'], ['', '총공사비', con, '', '']];
    const s = await ev(`xlsxBlob(${JSON.stringify([{ name: '원가계산서', rows: cost }, { name: '공종별내역서', rows }])}).then(function(b){return b.arrayBuffer()}).then(function(a){return btoa(Array.from(new Uint8Array(a),function(x){return String.fromCharCode(x)}).join(''))})`), n = path.join(TMP, `산출내역서_가상초 ${t}공사.xlsx`); fs.writeFileSync(n, Buffer.from(s, 'base64')); return n; };
  const inbox = async (files) => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), ev('inbPick()')]); await fc.setFiles(files); await p.waitForSelector('#inbGo'); const r = await p.evaluate(() => [...document.querySelectorAll('.inb-r')].map((e) => [e.querySelector('b').innerText, ...[...e.querySelectorAll('select')].map((s) => s.options[s.selectedIndex].text)])); await p.click('#inbGo'); await p.waitForFunction(() => !document.querySelector('#inbGo')); await w(300); return r; };
  const st = async () => (await J('S.projs.map(function(x){return stOf(x).t})')).join(' / '), all = async (t, m) => { const s = await st(); ok(s === [t, t, t].join(' / '), m + ' → ' + s); };

  await ev('projForm()'); await p.fill('#pfN', '가상초 증개축'); for (const [t] of TR) { const e = p.locator(`#pfT [data-v="${t}"]`); if (await e.getAttribute('aria-pressed') !== 'true') await e.click(); } await p.click('#pfOk'); await p.waitForFunction(() => __ev('S.projs.length') === 3);
  const F = []; for (const [t, n, co] of TR) { F.push(await xls(t)); F.push(await mk(`공사도급계약서_가상초_${t}.pdf`, '<h1>공사도급 표준계약서</h1>' + T([['공사명', '가상초 증개축 ' + n], ['계약금액', '금' + CT[t].toLocaleString() + '원'], ['계약일자', '2026. 9. 10.'], ['착공년월일', '2026. 9. 17.'], ['준공년월일', '2099. 1. 15.'], ['계약상대자', '상호 : ' + co]]))); }
  const r1 = await inbox(F); ok(r1.every((x) => x[1].endsWith(TR.find((q) => x[0].includes(q[0]))[0])), '계약서·산출내역서가 공종마다 나뉨'); ok(r1.every((x) => x[2] === '계약'), '산출내역서도 계약 절차로');
  ok(JSON.stringify(await J('S.projs.map(function(x){return stCtAmt(x).a})')) === JSON.stringify(TR.map((q) => CT[q[0]])), '계약금액을 계약서에서 읽음');
  const F2 = []; for (const [t, n] of TR) F2.push(await mk(`착공계_가상초 ${t}.pdf`, '<h1>착공신고서</h1>' + T([['공사명', '가상초 증개축 ' + n]]))); await inbox(F2); await all('공사 중', '착공계');

  // 곁들이는 서류만으로 단계가 넘어가지 않는다
  const aux = await inbox([await mk('사용전검사 필증_가상초.pdf', '<h1>정보통신공사 사용전검사 필증</h1>'), await mk('scan0012.pdf', '<h1>소방시설 완공검사증명서</h1><p>가상초등학교 소방시설공사</p>'), await mk('4대보험 납입확인서 가상초 소방.pdf', '<h1>보험료 납입확인서</h1>')]); await all('공사 중', '필증·완공검사증명·납입확인서'); ok(aux[2][2] === '기성', '준공계 전 납입확인서는 기성으로');

  // 기성 1회 40 % + 선금
  await ev(`gisForm(${P('통신')})`); await p.waitForSelector('#gsAll'); await p.fill('#gsAll', '40'); await p.fill('#gsAdv', '3000000'); await p.click('#gsOk'); await p.waitForFunction(() => !document.querySelector('#gsOk')); const g = (await J(`gisList(${P('통신')})`))[0], cum = Math.floor(CT.통신 * .4 / 1000 + 1e-6) * 1000, dd = Math.ceil(3e6 * cum / CT.통신 - 1e-6); ok(g.amt === cum && g.dd === dd && g.pay === cum - dd, `기성 40 %: ${g.amt.toLocaleString()} − 선금 정산 ${g.dd.toLocaleString()} = ${g.pay.toLocaleString()}`);

  // 설계변경 2회: 2회차의 당초 = 1회차의 변경
  await ev(`(async function(){var q=${P('소방')},d=docsOf(q).filter(function(d){return /산출/.test(d.name)})[0];S.cur={p:q.id,r:null};await chgLoadBase(q,d.fid,d.name);var C=chgOf(q),it=C.base.items;for(var k=0;k<2;k++){C.rounds.push({id:pid(),no:k+1,title:(k+1)+'회',date:ymd(),items:{},add:[],st:'draft',rate:88});C.rounds[k].items[it[k].id]=it[k].q+10;await chgSave(q,C,k,true);C.rounds[k].st='done'}await PDB.save(S.projs)})()`);
  const R = (await J(`chgOf(${P('소방')}).rounds.map(function(r){return r.cost})`)); ok(R[0].a === CT.소방 && R[1].a === R[0].b && R[1].b > R[1].a, `설계변경 ${R.map((x) => x.a.toLocaleString() + '→' + x.b.toLocaleString()).join(', ')}`);
  await ev(`openEdu(${P('소방')},'change')`); await p.waitForSelector('#eduSave'); await p.click('#eduSave'); await w(700); ok((await J(`stCtAmt(${P('소방')}).a`)) === R[1].b, '변경 품의 뒤 계약금액 = 2회차 변경금액');

  // 준공 → 검사 → 정산 → 준공금
  const F3 = []; for (const [t, n] of TR) F3.push(await mk(`준공계_가상초 ${t}.pdf`, '<h1>준공신고서</h1>' + T([['공사명', '가상초 증개축 ' + n]]))); await inbox(F3); await all('준공검사', '준공계'); ok((await J('tdMerge(todayItems()).filter(function(x){return x.t==="준공검사 기한"}).length')) === 1, '세 공종의 같은 기한은 한 줄로');
  for (const [t] of TR) { await ev(`formMake(${P(t)},'done_insp')`); await p.click('#fmSave'); await w(600); } await all('준공정산', '준공검사 조서');
  for (const [t] of TR) { await ev(`stlForm(${P(t)})`); await p.waitForSelector('#stlOk'); if (t === '전기') { const e = p.locator('[data-sa*="건강"]'); await e.fill('99999999'); await e.press('Tab'); await w(200); ok((await p.locator('.stl-t .up', { hasText: '계약 금액까지만' }).count()) === 1, '보험료는 계약 금액보다 늘려 정산하지 않음'); await p.locator('[data-sa*="건강"]').fill('1000'); await p.locator('[data-sa*="건강"]').press('Tab'); await w(200); } await p.click('#stlOk'); await p.waitForFunction(() => !document.querySelector('#stlOk')); }
  await all('준공금 지급', '정산'); const SE = await J(`${P('전기')}.sup.stl`); ok(SE.con < CT.전기 && SE.gp === 'ins', `전기 정산 ${CT.전기.toLocaleString()} → ${SE.con.toLocaleString()}`);
  for (const [t] of TR) { await ev(`openEdu(${P(t)},'done')`); await p.waitForSelector('#eduSave'); await p.click('#eduSave'); await w(700); } await all('인수인계', '준공금 품의');
  const BR = await J(`budRows(S.projs[0]).filter(function(r){return r.kind==='공사'}).map(function(r){return [budCur(r),r.paid]})`); ok(BR.every((x) => x[0] === x[1]), '예산: 지출 = 정산 도급액 ' + BR.map((x) => x[1].toLocaleString()).join(' · '));
  ok(!er.length, '화면 오류 ' + er.length + (er.length ? ' — ' + er[0].slice(0, 200) : ''));
  await b.close(); srv.close(); fs.rmSync(TMP, { recursive: true, force: true }); console.log(bad ? `틀린 것 ${bad}` : '모두 맞음'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ 멈춤:', e.message.slice(0, 600)); process.exit(1); });
