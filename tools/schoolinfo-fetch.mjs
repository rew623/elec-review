// 학교알리미 공시(apiType 62 — 학년별·학급별 학생 수)에서 원주(강원 51 · 51130) 초·중·고·특수학교 학생 수를 받아 data/wonju-stu.json에 쓴다.
// 키는 저장소 시크릿 SCHOOLINFO_KEY에만(파일·커밋에 넣지 않음). 키가 없으면 아무것도 안 하고 끝낸다.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const KEY = (process.env.SCHOOLINFO_KEY || '').trim();
const OUT = new URL('../data/wonju-stu.json', import.meta.url);
if (!KEY) { console.log('SCHOOLINFO_KEY 시크릿이 없어 건너뜀'); process.exit(0); }
const norm = n => String(n || '').replace(/\s/g, '').replace(/^강원(특별자치도)?/, '');
const num = v => { const m = String(v == null ? '' : v).replace(/,/g, '').match(/(\d+)(?:\s*\((\d+)\))?/); return m ? [+m[1], m[2] ? +m[2] : 0] : null; };
function list(t) {
  let j; try { j = JSON.parse(t); } catch (e) { throw new Error('JSON 아님: ' + t.slice(0, 120)); }
  if (Array.isArray(j)) return j; if (Array.isArray(j.list)) return j.list;
  const a = Object.values(j).find(Array.isArray); if (a) return a;
  if (j.resultMsg) console.log('응답:', j.resultCode || '', j.resultMsg);
  return [];
}
const y0 = new Date().getFullYear();
let out = null;
for (const yr of [y0, y0 - 1]) {
  const s = {}; let n = 0;
  for (const k of ['02', '03', '04', '05']) {
    const q = new URLSearchParams({ apiKey: KEY, apiType: '62', pbanYr: String(yr), schulKndCode: k, sidoCode: '51', sggCode: '51130' });
    const r = await fetch('https://www.schoolinfo.go.kr/openApi.do?' + q, { headers: { 'User-Agent': 'school-stats-fetch' } });
    const L = list(await r.text()); n += L.length;
    for (const x of L) { const nm = norm(x.SCHUL_NM), a = num(x.COL_FGR_SUM), c = num(x.COL_SUM); if (!nm || !a) continue; s[nm] = { stu: a[0], sp: a[1], cls: c ? c[0] : 0, avg: parseFloat(x.AVG_FGR_SUM) || 0, code: x.SCHUL_CODE || '' }; }
    console.log(yr, k, L.length + '줄');
  }
  if (n) { out = { src: '학교알리미 공시(학급별 학생 수)', yr, at: new Date().toISOString().slice(0, 10), s }; break; }
}
if (!out) { console.log('받은 학교가 없어 파일을 그대로 둠'); process.exit(0); }
const prev = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
const txt = JSON.stringify(out);
if (prev && JSON.stringify({ ...JSON.parse(prev), at: '' }) === JSON.stringify({ ...out, at: '' })) { console.log('바뀐 것 없음'); process.exit(0); }
writeFileSync(OUT, txt);
console.log('학교 ' + Object.keys(out.s).length + '곳 저장 (' + out.yr + '년 공시)');
