// 원주 전기·통신·소방 업체 명부와 최근 낙찰 공사를 data/corps-wonju.json 으로 모은다.
// 원본: 사용자의 낙찰 예측 프로그램(rew623/bid-predictor)이 조달청 공개자료(개찰·낙찰 목록)로 매일 만드는 data/*.json
//   corps.json(업체 색인 — 사업자번호·상호·낙찰 수·대표·주소·전화·소재지·면허(투찰한 공고로 추정)), scsbid/강원.json(강원 공사 낙찰 목록)
// 실행: node tools/corps-build.mjs [원본 폴더]  (폴더를 안 주면 GitHub 에서 받음). GitHub Actions(.github/workflows/corps.yml)가 월·목 실행.
import fs from 'node:fs';
const SRC = process.argv[2] || '', RAW = 'https://raw.githubusercontent.com/rew623/bid-predictor/main/data/', OUT = 'data/corps-wonju.json';
const CITY = '원주시', HOME = '강원|원주시', LIC = ['전기', '정보통신', '소방시설'];
const get = async (f) => { if (SRC) return JSON.parse(fs.readFileSync(`${SRC}/${f}`, 'utf8')); const r = await fetch(RAW + f.split('/').map(encodeURIComponent).join('/')); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); };
const mask = (L) => LIC.reduce((a, k, i) => a | ((L || []).includes(k) ? 1 << i : 0), 0);
const shortOrg = (s) => { const t = String(s || '').trim().split(/\s+/), l = t[t.length - 1] || ''; const u = l.replace(/^강원특별자치도(?=.)/, ''); return t.length > 1 && /^(학교|본부|사업소|센터|교육청|사무소|.{0,3}캠퍼스)$/.test(u) ? t.slice(-2).join(' ') : u || l; };
export function build(idx, scs, now = new Date()) {
  const lic = (a) => (a || []).map((i) => idx.lics[i]), C = [], G = [], inC = new Map(); // C 원주, G 강원 다른 시군(끝 칸에 시군 이름)
  for (const x of idx.items) {
    const hm = x.length < 14 ? '' : String(idx.homes[x[12]] || ''); if (!hm.startsWith('강원|')) continue;
    const m = mask(lic(x[13])); if (!m) continue;
    inC.set(x[0], 1);
    const r = [x[0], x[1], x[9] || '', x[10] || '', x[11] || '', m, x[2] || 0, x[3] || '', x[5] || 0, x[6] || 0]; if (hm === HOME) C.push(r); else G.push(r.concat(hm.split('|')[1]));
  }
  const N = [], nI = new Map(), W = [];
  for (const b of scs.items) {
    const m = mask(b.lic); if (!m || !b.win) continue;
    const o = `${b.org || ''} ${b.dmd || ''}`, here = b.sgg === CITY || o.includes('원주'), edu = /교육|학교|유치원/.test(o);
    if (!here && !edu && !inC.has(b.winBiz)) continue;
    const k = b.winBiz || b.win; let i = nI.get(k); if (i == null) { i = N.length; nI.set(k, i); N.push([b.winBiz || '', b.win]); }
    W.push([b.date, b.nm, shortOrg(b.dmd || b.org), b.amt || 0, b.base || 0, b.rate || 0, b.cnt || 0, i, m, b.no + '-' + (b.ord || '000'), here ? 1 : 0]);
  }
  W.sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0));
  for (const L of [C, G]) L.sort((a, b) => (a[7] < b[7] ? 1 : a[7] > b[7] ? -1 : b[6] - a[6]));
  return { v: 1, at: idx.updated_at || now.toISOString(), city: CITY, lics: ['전기', '통신', '소방'], C, G, N, W };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const [idx, scs] = [await get('corps.json'), await get('scsbid/강원.json')], o = build(idx, scs);
  if (o.C.length < 100 || o.W.length < 500) throw new Error(`자료가 너무 적어 저장하지 않음(업체 ${o.C.length}, 낙찰 ${o.W.length})`);
  const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null, same = old && JSON.stringify([old.C, old.G, old.N, old.W]) === JSON.stringify([o.C, o.G, o.N, o.W]);
  if (!same) fs.writeFileSync(OUT, JSON.stringify(o).replace(/\],\[/g, '],\n['));
  console.log(`강원 다른 시군 ${o.G.length}곳 · 원주 업체 ${o.C.length}곳(전기 ${o.C.filter((c) => c[5] & 1).length}·통신 ${o.C.filter((c) => c[5] & 2).length}·소방 ${o.C.filter((c) => c[5] & 4).length}) · 낙찰 공사 ${o.W.length}건 · ${same ? '바뀐 것 없음' : (fs.statSync(OUT).size >> 10) + 'KB 저장'}`);
}
