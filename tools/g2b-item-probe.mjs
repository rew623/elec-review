// 조달청 API가 받는 조회 조건을 재 보는 도구(키는 저장소 비밀값, 로그에 찍지 않음). GitHub Actions '나라장터 품목 조회 시험'(g2b-item.yml, 수동).
// 2026-12: 공고·낙찰 검색(PPSSrch)이 한 번에 며칠까지 되는지, 기관 이름 일부로 되는지, 브라우저에서 부를 수 있는지(CORS)를 확인
const KEY = process.env.DATA_GO_KR_KEY || '', k = KEY.includes('%') ? KEY : encodeURIComponent(KEY), BASE = 'https://apis.data.go.kr/1230000';
const p2 = (n) => String(n).padStart(2, '0'), ymd = (d) => `${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}`, kst = (n) => new Date(Date.now() + 9 * 36e5 - n * 864e5);
async function call(path, q) {
  const r = await fetch(`${BASE}${path}?serviceKey=${k}&type=json&` + new URLSearchParams(q), { headers: { Origin: 'https://rew623.github.io' } }), t = await r.text(); let s;
  try { const j = JSON.parse(t), h = j.response ? j.response.header : (Object.values(j)[0] || {}).header || {}, b = j.response && j.response.body; s = `${h.resultCode} ${h.resultMsg} 전체 ${b ? b.totalCount : '-'}`; } catch { s = t.replace(/\s+/g, ' ').slice(0, 90); }
  return { s, cors: r.headers.get('access-control-allow-origin') };
}
const A = '/ad/BidPublicInfoService/', S = '/as/ScsbidInfoService/';
const W = (d) => ({ inqryBgnDt: ymd(kst(d - 1)) + '0000', inqryEndDt: ymd(kst(0)) + '2359', pageNo: 1, numOfRows: 100 });
for (const d of [8, 10, 14]) console.log('공사 공고 검색', d + '일', (await call(A + 'getBidPblancListInfoCnstwkPPSSrch', { inqryDiv: 1, ...W(d) })).s);
for (const v of [1, 2, 3, 4]) { const r = await call(S + 'getScsbidListSttusCnstwkPPSSrch', { inqryDiv: v, ...W(7) }); console.log('공사 낙찰 검색 inqryDiv', v, r.s, r.cors); const z = await call(S + 'getScsbidListSttusCnstwkPPSSrch', { inqryDiv: v, ...W(7), ntceInsttNm: '원주' }); console.log('공사 낙찰 검색 inqryDiv+원주', v, z.s); }
for (const v of [1, 2, 3]) console.log('공사 개찰 검색 inqryDiv', v, (await call(S + 'getOpengResultListInfoCnstwkPPSSrch', { inqryDiv: v, ...W(7), ntceInsttNm: '원주' })).s);
for (const n of ['급식소 환기', '환기설비개선', '단구중']) console.log('공사 이름', n, (await call(A + 'getBidPblancListInfoCnstwkPPSSrch', { inqryDiv: 1, inqryBgnDt: '202612050000', inqryEndDt: '202612110000', bidNtceNm: n, pageNo: 1, numOfRows: 10 })).s);
