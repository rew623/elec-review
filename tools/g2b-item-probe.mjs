// 조달청 API가 받는 조회 조건을 재 보는 도구(키는 저장소 비밀값, 로그에 찍지 않음). GitHub Actions '나라장터 품목 조회 시험'(g2b-item.yml, 수동).
// 2026-12: 쇼핑몰 품목정보(다수공급자·제3자·일반단가·등록 내역)를 품명·규격명·번호로 어떻게 찾아야 나오는지
const KEY = process.env.DATA_GO_KR_KEY || '', k = KEY.includes('%') ? KEY : encodeURIComponent(KEY), BASE = 'https://apis.data.go.kr/1230000/at/ShoppingMallPrdctInfoService/';
const p2 = (n) => String(n).padStart(2, '0'), day = (n) => { const d = new Date(Date.now() + 9 * 36e5 - n * 864e5); return `${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}`; };
async function call(op, q, show) {
  let s, L = [], cors = ''; const t0 = Date.now();
  try { const r = await fetch(`${BASE}${op}?serviceKey=${k}&type=json&` + new URLSearchParams({ pageNo: 1, numOfRows: 100, ...q }), { headers: { Origin: 'https://rew623.github.io' }, signal: AbortSignal.timeout(40000) }), t = await r.text(); cors = r.headers.get('access-control-allow-origin') || '없음';
    try { const j = JSON.parse(t), h = j.response ? j.response.header : (Object.values(j)[0] || {}).header || {}, b = j.response && j.response.body, it = b && b.items; L = !it ? [] : Array.isArray(it) ? it : [].concat(it.item || []); s = `${h.resultCode} ${h.resultMsg} 전체 ${b ? b.totalCount : '-'}`; } catch { s = t.split(k).join('*').split(KEY || '\0').join('*').replace(/\s+/g, ' ').slice(0, 120); } } catch (e) { s = '실패 ' + e.name; }
  console.log(op.replace(/^get|PrdctInfoList$/g, ''), JSON.stringify(q), '→', s, (Date.now() - t0) + 'ms', 'CORS', cors);
  if (show && L.length) { const c = {}; L.forEach((x) => { const n = [x.prdctClsfcNoNm, x.dtilPrdctClsfcNoNm, x.dtilPrdctClsfcNo].join('/'); c[n] = (c[n] || 0) + 1; }); console.log('   품명', JSON.stringify(c).slice(0, 500)); L.slice(0, 3).forEach((x) => console.log('   ', [x.prdctIdntNo, x.prdctSpecNm || x.prdctIdntNoNm, x.cntrctPrceAmt, x.rgstDt, x.cntrctEndDate, x.prdctSplyRgnNm].join(' | '))); if (show > 1) console.log('   칸', Object.keys(L[0]).join(',')); }
  return L;
}
const M = 'getMASCntrctPrdctInfoList', T = 'getThptyUcntrctPrdctInfoList', U = 'getUcntrctPrdctInfoList', S = 'getShoppingMallPrdctInfoList';
const R = (a, b) => ({ rgstDtBgnDt: day(a) + '0000', rgstDtEndDt: day(b) + '2359' }), C = (a, b) => ({ chgDtBgnDt: day(a) + '0000', chgDtEndDt: day(b) + '2359' }), Q = (a, b) => ({ inqryBgnDate: day(a), inqryEndDate: day(b) });
const N = 'LED다운라이트';
await call(M, { inqryDiv: 1, prdctClsfcNoNm: N }, 1); await call(M, { prdctClsfcNoNm: N }, 1); await call(M, { inqryDiv: 2, prdctClsfcNoNm: N }, 1);
await call(M, { inqryDiv: 1, prdctClsfcNoNm: N, ...R(360, 0) }, 2); await call(M, { prdctClsfcNoNm: N, ...R(360, 0) }, 1); await call(M, { inqryDiv: 1, prdctClsfcNoNm: N, ...R(30, 0) }, 1); await call(M, { inqryDiv: 2, prdctClsfcNoNm: N, ...C(360, 0) }, 1); await call(M, { inqryDiv: 1, prdctClsfcNoNm: N, ...R(720, 361) }, 1);
const L = await call(M, { inqryDiv: 1, ...R(5, 0) }, 2);
await call(T, { inqryDiv: 1, prdctClsfcNoNm: N, ...R(360, 0) }, 1); await call(U, { inqryDiv: 1, prdctClsfcNoNm: N, ...R(360, 0) }, 1);
for (const n of ['LED실내조명등', 'LED', '다운라이트', '분전반', '배전반', '케이블트레이', '유도등', '영상감시장치', 'LED보안등기구']) { await call(M, { inqryDiv: 1, prdctClsfcNoNm: n, ...R(360, 0) }, 1); await call(T, { inqryDiv: 1, prdctClsfcNoNm: n, ...R(360, 0) }, 1); }
await call(S, { inqryDiv: 1, prdctClsfcNoNm: N, ...Q(360, 0) }, 2); await call(S, { inqryDiv: 1, dtilPrdctClsfcNoNm: N, ...Q(360, 0) }, 1); await call(S, { inqryDiv: 1, prdctIdntNoNm: N, ...Q(360, 0) }, 1);
const no = (L[0] || {}).prdctIdntNo || process.env.NO; await call(M, { inqryDiv: 1, prdctIdntNo: no }, 1); await call(M, { inqryDiv: 1, prdctIdntNo: no, ...R(360, 0) }, 1);
