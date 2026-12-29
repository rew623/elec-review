// 나라장터(조달청 공공데이터) 발주·개찰 정보를 모아 data/g2b.json으로 저장한다.
// GitHub Actions(.github/workflows/g2b.yml)가 매일 실행. 서비스키는 저장소 비밀값 DATA_GO_KR_KEY(공공데이터포털 '일반 인증키(Decoding)').
// 필요한 활용신청: 조달청_나라장터 입찰공고정보서비스, 조달청_나라장터 낙찰정보서비스, 조달청_나라장터 계약정보서비스.
// 지켜볼 대상은 data/g2b-watch.json: 전국 교육청·학교의 전기 관련 공고를 넓게 모으고, 어느 기관 것을 볼지는 앱(우리 기관 설정)에서 고른다.
// { "insts": ["교육청","학교"], "keywords": ["전기","LED"], "days": 90, "bids": ["R26BK0000000"] }
import fs from 'node:fs';
const KEY = process.env.DATA_GO_KR_KEY || '';
const OUT = 'data/g2b.json', WATCH = 'data/g2b-watch.json';
const BASE = 'https://apis.data.go.kr/1230000';
const W = fs.existsSync(WATCH) ? JSON.parse(fs.readFileSync(WATCH, 'utf8')) : {};
const insts = (W.insts || []).filter(Boolean), kws = (W.keywords || []).filter(Boolean), days = Math.min(+W.days || 120, 365), extra = (W.bids || []).filter(Boolean);
let ENDP = 'PPSSrch';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let NCALL = 0;
export async function api(path, params, fetchImpl = fetch) {
  if (++NCALL > 900) throw new Error('하루 호출 한도 보호(900회) — 나머지는 다음 실행에');
  const k = KEY.includes('%') ? KEY : encodeURIComponent(KEY);
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')).toString();
  const url = `${BASE}${path}?serviceKey=${k}&type=json&${q}`;
  for (let t = 0; t < 3; t++) {
    try {
      const res = await fetchImpl(url);
      const txt = await res.text();
      if (txt.trim().startsWith('<')) { const m = txt.match(/<returnAuthMsg>([^<]*)/) || txt.match(/<resultMsg>([^<]*)/); const h = !m && /<html/i.test(txt) ? '조달청이 안내 화면을 보냄(' + (res.status || '') + ') ' + txt.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160) : ''; throw new Error('API 오류: ' + (m ? m[1] : h || txt.slice(0, 120))); }
      let j; try { j = JSON.parse(txt); } catch { throw new Error('응답을 읽지 못함: ' + txt.slice(0, 200)); }
      if (!j.response) { const k0 = Object.keys(j)[0], e0 = j[k0] || {}, h0 = e0.header || e0; throw new Error('API 오류 ' + (h0.resultCode || '') + ' ' + (h0.resultMsg || JSON.stringify(j).slice(0, 200))); }
      const h = j.response.header;
      if (h && h.resultCode !== '00') throw new Error('API 오류 ' + h.resultCode + ' ' + h.resultMsg);
      const it = j.response && j.response.body && j.response.body.items;
      const items = !it ? [] : Array.isArray(it) ? it : Array.isArray(it.item) ? it.item : it.item ? [it.item] : [];
      return { items, total: +(j.response.body.totalCount || 0) };
    } catch (e) { if (t === 2 || /오류 0[0-9] |SERVICE_KEY|SERVICE KEY|인증|등록되지|NOT_REGISTERED|ACCESS DENIED|LIMITED/i.test(e.message)) throw e; await sleep(1500 * (t + 1)); }
  }
}
const ymdhm = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
const hit = (b) => {
  const s = [b.ntceInsttNm, b.dminsttNm].join(' ');
  const ns = s.replace(/\s+/g, ''); // '원주+학교' = 두 글자 모두 들어간 기관
  const okInst = !insts.length || insts.some((i) => i.split('+').every((x) => ns.includes(x.replace(/\s+/g, ''))));
  const okKw = !kws.length || kws.some((k) => (b.bidNtceNm || '').includes(k));
  return okInst && okKw;
};
export function toBid(b, kind) {
  return { no: b.bidNtceNo, ord: String(b.bidNtceOrd || '000').padStart(3, '0'), name: b.bidNtceNm, kind, inst: b.ntceInsttNm || '', dinst: b.dminsttNm || '',
    ntceDt: b.bidNtceDt || '', clseDt: b.bidClseDt || '', opengDt: b.opengDt || '', presmpt: +b.presmptPrce || 0, budget: +b.asignBdgtAmt || 0,
    method: b.cntrctCnclsMthdNm || b.bidMethdNm || '', state: b.bidNtceSttusNm || b.ntceKindNm || '', url: b.bidNtceDtlUrl || '' };
}
// 계약정보(조달청_나라장터 계약정보서비스, 2026-11 명세). 대표자·담당자 이름과 전화는 받아도 버린다(공개 저장소).
// 업체목록 [순번^업체구분^공동도급방식^업체명^대표자명^국적^지분율^채권자명^담당자명^사업자번호],…
export function toCt(x, kind) {
  const d = (v) => (/^\d{4}-\d{2}-\d{2}/.test(String(v || '')) ? String(v).slice(0, 10) : /^\d{8}$/.test(String(v || '')) ? String(v).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3') : '');
  const corps = (String(x.corpList || '').match(/\[[^\]]*\]/g) || []).map((c) => c.slice(1, -1).split('^')).filter((c) => c[3]).map((c) => ({ n: c[3].trim(), biz: (c[9] || '').replace(/\D/g, ''), sh: +c[6] || 0, m: /주계약|대표/.test(c[1] || '') ? 1 : 0 }));
  const tot = +x.totCntrctAmt || 0, now = +x.thtmCntrctAmt || 0;
  return { no: String(x.untyCntrctNo || ''), kind, name: x.cnstwkNm || x.cntrctNm || '', nt: String(x.ntceNo || '').trim(), date: d(x.cntrctCnclsDate) || d(x.cntrctDate), start: d(x.cbgnDate), end: d(x.ttalCcmpltDate) || d(x.ttalScmpltDate) || d(x.thtmCcmpltDate) || d(x.thtmScmpltDate), prd: x.cntrctPrd || '',
    amt: now || tot, tot: tot > now ? tot : 0, corps, mth: x.cntrctCnclsMthdNm || '', ld: +x.dfrcmpnstRt || 0, inst: x.cntrctInsttNm || '', dinst: ((String(x.dminsttList || '').match(/\[[^\]]*\]/) || [''])[0].slice(1, -1).split('^')[2] || '').trim(), url: x.cntrctDtlInfoUrl || '', chg: String(x.chgDt || '').slice(0, 10) };
}
// 공고번호: 옛 자료는 번호(11)+차수(2), 새 나라장터는 R26BK…(13). 계약의 공고번호가 이 공고의 것인지
export const sameNt = (nt, no) => { const a = String(nt || '').replace(/[^0-9A-Z]/gi, ''), b = String(no || '').replace(/[^0-9A-Z]/gi, ''); return !!a && !!b && (a === b || (a.startsWith(b) && a.length - b.length <= 3)); };
export function status(b, now = new Date()) {
  const t = (s) => (s ? new Date(String(s).replace(' ', 'T')) : null), clse = t(b.clseDt), op = t(b.opengDt);
  if (b.top && b.top.length) return '개찰 완료';
  if (op && now >= op) return '개찰 결과 대기';
  if (clse && now >= clse) return '개찰 대기';
  return '입찰 중';
}
export async function run(fetchImpl = fetch, now = new Date()) {
  if (!KEY) { console.log('DATA_GO_KR_KEY 없음 — 건너뜀'); return null; }
  // 매일 조금씩: 지난 결과를 이어받아 최근 며칠은 다시 받고(정정공고), 더 옛날은 하루 몇 날씩 거슬러 채운다. 개찰결과는 남은 호출 안에서 최근 것부터.
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { bids: [] };
  const oldest = new Date(now - days * 864e5), found = new Map();
  for (const b of prev.bids || []) if (b.ntceDt && new Date(b.ntceDt.replace(' ', 'T')) >= new Date(oldest - 30 * 864e5)) found.set(b.no, b);
  let WIN = 1, ROWS = 100, ok = false;
  // 조달청은 한 번에 달력으로 7일까지만 받는다(8일부터 '07 입력범위값 초과', 2026-12 확인) → 6일 간격
  for (const [w, ep] of [[6, 'PPSSrch'], [1, 'PPSSrch'], [1, '']]) {
    try { const r = await api(`/ad/BidPublicInfoService/getBidPblancListInfoCnstwk${ep}`, { inqryDiv: 1, inqryBgnDt: ymdhm(new Date(now - w * 864e5 + 60000)), inqryEndDt: ymdhm(now), bidNtceNm: ep ? '전기' : undefined, pageNo: 1, numOfRows: ROWS }, fetchImpl);
      console.log(`조회 단위 ${w}일·${ep || '기본'} 사용(시험 ${r.total}건)`); WIN = w; ok = true; if (!ep) ENDP = ''; break; }
    catch (e) { console.log(`시험 ${w}일·${ep || '기본'} → ${e.message}`); if (/SERVICE|인증|등록되지|LIMITED|DENIED/i.test(e.message)) throw e; }
  }
  if (!ok) throw new Error('조달청 API가 어떤 조회 조건도 받지 않았어요.');
  const LIST_BUDGET = 450;
  async function grab(bgn, end) {
    for (const kind of [['Servc', '용역'], ['Cnstwk', '공사']]) for (const kw of (kws.length && ENDP ? kws : [undefined])) for (let page = 1; page <= 40; page++) {
      if (NCALL > LIST_BUDGET) return false;
      let r;
      try { r = await api(`/ad/BidPublicInfoService/getBidPblancListInfo${kind[0]}${kw && ENDP ? 'PPSSrch' : ''}`, { inqryDiv: 1, inqryBgnDt: ymdhm(bgn), inqryEndDt: ymdhm(end), bidNtceNm: ENDP ? kw : undefined, pageNo: page, numOfRows: ROWS }, fetchImpl); }
      catch (e) { if (/SERVICE|인증|등록되지|LIMITED|DENIED/i.test(e.message)) throw e; console.log(`건너뜀(${kind[1]} ${kw || ''}): ${e.message}`); break; }
      r.items.filter(hit).forEach((b) => { const x = toBid(b, kind[1]), o = found.get(x.no); if (!o || x.ord >= o.ord) { if (o && o.ord === x.ord && o.top) { x.top = o.top; x.nBid = o.nBid; } if (o && o.ct) x.ct = o.ct; if (o && o.ctq) x.ctq = o.ctq; found.set(x.no, x); } });
      if (page * ROWS >= r.total) break;
      await sleep(250);
    }
    return true;
  }
  // 우리 기관(감시 대상 중 '+' 없는 이름)이 낸 공고는 키워드를 가리지 않고 모두 — 공사명에 '전기'가 없어도 찾을 수 있게
  const own = insts.filter((i) => !i.includes('+'));
  if (ENDP) for (const nm of own) for (const kind of [['Servc', '용역'], ['Cnstwk', '공사']]) for (let w = 0; w * WIN < days; w++) {
    const end = new Date(now - w * WIN * 864e5), bgn = new Date(end - WIN * 864e5 + 60000);
    try { const r = await api(`/ad/BidPublicInfoService/getBidPblancListInfo${kind[0]}PPSSrch`, { inqryDiv: 1, inqryBgnDt: ymdhm(bgn), inqryEndDt: ymdhm(end), ntceInsttNm: nm, pageNo: 1, numOfRows: 100 }, fetchImpl);
      r.items.forEach((b) => { const x = toBid(b, kind[1]), o = found.get(x.no); if (!o || x.ord >= o.ord) { if (o && o.ord === x.ord && o.top) { x.top = o.top; x.nBid = o.nBid; } if (o && o.ct) x.ct = o.ct; if (o && o.ctq) x.ctq = o.ctq; found.set(x.no, x); } });
    } catch (e) { if (/SERVICE|인증|등록되지|LIMITED|DENIED/i.test(e.message)) throw e; console.log(`기관 조회 건너뜀(${kind[1]} ${w}): ${e.message}`); }
    await sleep(200);
  }
  console.log(`기관 이름으로 모은 뒤 ${found.size}건`);
  // 1) 최근 3일
  for (let end = new Date(now); end > new Date(now - 3 * 864e5); end = new Date(end - WIN * 864e5)) if (!(await grab(new Date(end - WIN * 864e5 + 60000), end))) break;
  // 2) 거슬러 채우기
  let back = prev.back ? new Date(prev.back) : new Date(now - 3 * 864e5);
  while (back > oldest && NCALL <= LIST_BUDGET) { const bgn = new Date(back - WIN * 864e5 + 60000); if (!(await grab(bgn, back))) break; back = new Date(back - WIN * 864e5); }
  console.log(`공고 목록 호출 ${NCALL}회 · 채운 범위 ~${back.toISOString().slice(0, 10)}`);
  for (const no of extra) if (!found.has(no)) {
    for (const kind of [['Servc', '용역'], ['Cnstwk', '공사']]) {
      const r = await api(`/ad/BidPublicInfoService/getBidPblancListInfo${kind[0]}`, { inqryDiv: 2, bidNtceNo: no, pageNo: 1, numOfRows: 10 }, fetchImpl).catch(() => ({ items: [] }));
      if (r.items.length) { const x = toBid(r.items[r.items.length - 1], kind[1]); found.set(no, x); break; }
    }
  }
  // 3) 개찰결과 — 개찰이 지났고 아직 없는 것, 최근 개찰부터
  const t = (s) => (s ? new Date(String(s).replace(' ', 'T')) : null);
  const need = [...found.values()].filter((b) => !(b.top && b.top.length) && t(b.opengDt) && now >= t(b.opengDt)).sort((a, c) => (c.opengDt || '').localeCompare(a.opengDt || ''));
  let got = 0;
  for (const b of need) {
    if (NCALL >= 880) break;
    try {
      const r = await api('/as/ScsbidInfoService/getOpengResultListInfoOpengCompt', { bidNtceNo: b.no, bidNtceOrd: b.ord, pageNo: 1, numOfRows: 100 }, fetchImpl);
      const L = r.items.sort((a, c) => (+a.opengRank || 999) - (+c.opengRank || 999));
      if (L.length) { b.nBid = L.length; b.top = L.slice(0, 5).map((x) => ({ rank: +x.opengRank || null, name: x.prcbdrNm, biz: x.prcbdrBizno || '', amt: +x.bidprcAmt || 0, rate: x.bidprcrt || '', note: x.rmrk || x.opengRsltDivNm || '' })); got++; }
      delete b.err;
    } catch (e) { b.err = e.message; if (/LIMITED|한도/.test(e.message)) break; }
    await sleep(200);
  }
  console.log(`개찰결과 ${got}건 새로 받음 · 남은 대기 ${need.length - got}건`);
  // 4) 계약 — 개찰이 끝난 공고는 공고번호로, 우리 기관이 맺은 계약은 날짜로(공고 없는 수의계약까지). 계약 조회만 안 되면 공고·개찰은 그대로 저장한다
  // 우리 기관 계약은 공고보다 오래(1년 남짓) 둔다: 여름에 계약한 공사도 앱이 저절로 찾게. 넉 달 지난 것은 우리 공종만(파일이 커지지 않게)
  const ctOld = new Date(now - Math.max(days, 400) * 864e5), CT_RE = /전기|통신|소방|조명|LED|방송|CCTV|네트워크|태양광|수변전|승강기|화재|감지|냉난방|증축|개축|신축|리모델링/i;
  const cts = new Map((prev.cts || []).filter((c) => c.date && new Date(c.date) >= ctOld && (new Date(c.date) >= new Date(oldest - 60 * 864e5) || CT_RE.test(c.name || ''))).map((c) => [c.no, c]));
  let ctBack = prev.ctBack && prev.ctV === 2 ? new Date(prev.ctBack) : null /* ctV 2: 기관의 온 이름으로 다시 거슬러 받기 */, ctN = 0, ctErr = '';
  const day8 = (d) => ymdhm(d).slice(0, 8), CT = '/ao/CntrctInfoService/getCntrctInfoList', stop = (e) => /SERVICE|인증|등록되지|LIMITED|DENIED|한도/i.test(e.message);
  const ctCap = NCALL + 220, room = () => NCALL < Math.min(ctCap, 895) && !ctErr;
  const wait = (b) => { const o = t(b.opengDt); return o && now - o > 2 * 864e5 && !(b.ct && b.ct.length) && !(b.ctq && now - new Date(b.ctq) < 2 * 864e5) && now - o < 100 * 864e5; };
  for (const b of [...found.values()].filter((b) => b.top && b.top.length && wait(b)).sort((a, c) => (c.opengDt || '').localeCompare(a.opengDt || ''))) {
    const mine = [...cts.values()].filter((c) => sameNt(c.nt, b.no)); if (mine.length) { b.ct = mine; continue; }
    if (!room()) break;
    try { const k = b.kind === '용역' ? ['Servc', '용역'] : ['Cnstwk', '공사'], r = await api(`${CT}${k[0]}PPSSrch`, { inqryDiv: 4, ntceNo: b.no, pageNo: 1, numOfRows: 20 }, fetchImpl), L = r.items.map((x) => toCt(x, k[1])).filter((c) => c.no && sameNt(c.nt, b.no)); if (L.length) { b.ct = L; ctN += L.length; delete b.ctq; } else b.ctq = now.toISOString().slice(0, 10); }
    catch (e) { if (stop(e)) { ctErr = e.message; break; } console.log(`계약 조회 건너뜀(${b.no}): ${e.message}`); }
    await sleep(120);
  }
  /* 계약기관 이름은 줄여 쓰면 0건이다: 이미 붙은 계약에 적힌 우리 기관의 온 이름('○○도교육청 ○○교육지원청')을 배워 같이 찾는다 */
  const ctNm = new Set(own), hitNm = {}; for (const b of found.values()) for (const c of b.ct || []) if (own.some((o) => String(c.inst || '').trim().endsWith(o))) ctNm.add(c.inst.trim());
  const win = async (end) => { const bgn = new Date(end - 6 * 864e5);
    for (const nm of ctNm) if (hitNm[nm] !== 0) for (const kind of [['Cnstwk', '공사'], ['Servc', '용역']]) { if (!room()) return false;
      try { const r = await api(`${CT}${kind[0]}PPSSrch`, { inqryDiv: 1, inqryBgnDate: day8(bgn), inqryEndDate: day8(end), insttNm: nm, pageNo: 1, numOfRows: 100 }, fetchImpl); r.items.map((x) => toCt(x, kind[1])).filter((c) => c.no).forEach((c) => { cts.set(c.no, c); ctN++; hitNm[nm] = 1; }); }
      catch (e) { if (stop(e)) { ctErr = e.message; return false; } console.log(`계약 건너뜀(${kind[1]} ${day8(bgn)}): ${e.message}`); }
      await sleep(120); }
    return true; };
  await win(new Date(now)); await win(new Date(now - 7 * 864e5)); /* 늦게 올라오는 것까지 */ await win(new Date(now - 14 * 864e5));
  if (Object.keys(hitNm).length) for (const nm of ctNm) if (!hitNm[nm]) hitNm[nm] = 0; console.log('계약기관 이름 ' + ctNm.size + '가지 가운데 ' + Object.keys(hitNm).filter((k) => hitNm[k]).length + '가지에서 받음');
  let back2 = ctBack && ctBack > ctOld ? ctBack : ctBack ? null : new Date(now - 21 * 864e5);
  while (back2 && back2 > ctOld && room()) { if (!(await win(back2))) break; back2 = new Date(back2 - 7 * 864e5); ctBack = back2; }
  console.log(ctErr ? `계약정보를 받지 못함: ${ctErr} — 공공데이터포털에서 '조달청_나라장터 계약정보서비스' 활용신청을 확인하세요` : `계약 ${ctN}건 받음 · 우리 기관 계약 ${cts.size}건 · 계약이 붙은 공고 ${[...found.values()].filter((b) => b.ct && b.ct.length).length}건`);
  for (const b of found.values()) b.status = status(b, now);
  const out = { updated: now.toISOString(), back: back.toISOString(), watch: { insts, keywords: kws, days }, cts: [...cts.values()].sort((a, c) => (c.date || '').localeCompare(a.date || '')), ctBack: ctBack ? ctBack.toISOString() : undefined, ctV: 2, ctErr: ctErr || undefined, bids: [...found.values()].sort((a, c) => (c.ntceDt || '').localeCompare(a.ntceDt || '')) };
  fs.writeFileSync(OUT, JSON.stringify(out, (k, v) => (v === '' || (v === 0 && k !== 'rank') ? undefined : v)));
  console.log('나라장터 ' + out.bids.length + '건 저장 · API 호출 ' + NCALL + '회');
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`) run().catch((e) => { console.error(e.message); process.exit(1); });
