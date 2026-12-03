// 나라장터쇼핑몰 품목정보 서비스가 무엇을 돌려주는지 한 번 살펴보는 도구(키는 저장소 비밀값, 로그에 찍지 않음).
// 실행: GitHub Actions '나라장터 품목 조회 시험'(g2b-item.yml, 수동) — 입력: 물품식별번호
const KEY = process.env.DATA_GO_KR_KEY || '';
const NO = process.env.NO || '26325314';
const k = KEY.includes('%') ? KEY : encodeURIComponent(KEY);
const mask = s => String(s).split(k).join('***').split(KEY).join('***');
async function get(url) { try { const r = await fetch(url); const t = await r.text(); return { st: r.status, t }; } catch (e) { return { st: 0, t: String(e) }; } }
const spec = await get('https://www.data.go.kr/catalog/15129471/openapi.json');
console.log('spec', spec.st, spec.t.length);
let ops = [];
try {
  const d = JSON.parse(spec.t);
  const base = (d.servers && d.servers[0] && d.servers[0].url) || 'https://apis.data.go.kr/1230000/at/ShoppingMallPrdctInfoService';
  console.log('base', base);
  for (const [p, v] of Object.entries(d.paths || {})) for (const [m, o] of Object.entries(v)) {
    console.log('OP', p, '|', o.summary || '', '| params:', (o.parameters || []).map(x => x.name + (x.required ? '*' : '')).join(','));
    ops.push(base + p);
  }
} catch (e) { console.log('spec parse fail', spec.t.slice(0, 300)); }
if (!ops.length) ops = ['getMASCntrctPrdctInfoList', 'getShoppingMallPrdctInfoList', 'getUcntrctPrdctInfoList'].map(o => 'https://apis.data.go.kr/1230000/at/ShoppingMallPrdctInfoService/' + o);
for (const u of ops) {
  for (const pn of ['prdctIdntNo', 'prdctIdntNoList']) {
    const r = await get(`${u}?serviceKey=${k}&type=json&numOfRows=3&pageNo=1&${pn}=${NO}`);
    console.log('\n==', u.split('/').pop(), pn, r.st);
    console.log(mask(r.t).slice(0, 2500));
  }
}
