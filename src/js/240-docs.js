/* ===================== v3.1 문서함(사업별 자동 분류·드라이브 폴더) · 사용성 다듬기(하단 탭바·스낵바 되돌리기·버튼 로딩·카메라 버튼) ===================== */
var DOC_CATS=[['contract','계약서',/계약서|계약\s*체결|수의\s*계약|표준\s*계약|용역\s*계약|공사\s*계약|계약\s*내역/],['change','설계변경',/설계\s*변경|설변|변경\s*(도면|내역|설계)/],['gov','관급자재 발주내역서',/관급/],['settle','준공정산',/정산/],['done','준공계·준공검사',/준공\s*(계|신고|검사|도면|사진)|준공계/],['start','착공계',/착공/],['silj','실정보고',/실정/],['trip','출장보고',/출장|복명/],['gisung','기성',/기성/],['mat','자재승인·검수',/자재\s*(승인|공급원|검수)|승인\s*요청|시험\s*성적|납품\s*실적/],['test','시험·검사',/사용전\s*검사|절연\s*저항|접지\s*저항|검측|검사\s*(요청|결과)/],['order','공사 발주 도면·내역서',/발주|입찰|도급|공사\s*내역|산출\s*내역/],['deliv','설계 납품 도면·내역서',/납품|실시\s*설계|설계\s*도서|설계\s*내역|설계\s*설명서|시방/],['etc','기타',/$^/]];
function docGuess(s){s=String(s||'');for(var i=0;i<DOC_CATS.length-1;i++)if(DOC_CATS[i][2].test(s))return DOC_CATS[i][0];return 'etc'}
async function docPeek(f){
  try{if(/\.pdf$/i.test(f.name)){var L=lib(),d=await L.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise,t='';for(var i=1;i<=Math.min(2,d.numPages);i++){var tc=await (await d.getPage(i)).getTextContent();t+=tc.items.map(function(x){return x.str}).join(' ')+' '}return t.slice(0,4000)}
    if(/\.xlsx$/i.test(f.name)){var sh=await readXlsx(await f.arrayBuffer());return sh.map(function(x){return x.name+' '+x.rows.slice(0,40).map(function(r){return (r||[]).join(' ')}).join(' ')}).join(' ').slice(0,4000)}}catch(e){}
  return ''}
function docsOf(p){var s=supOf(p);if(!s.docs)s.docs=[];return s.docs}
/* ---------- 공통 UI: 스낵바(되돌리기)·버튼 로딩·빈 화면·카메라 버튼 ---------- */
var snT=null;
function snack(msg,act,onAct,onExpire){var t=$('toast');clearTimeout(toastT);clearTimeout(snT);t.innerHTML='<span>'+esc(msg)+'</span>'+(act?'<button type="button" id="snA">'+esc(act)+'</button>':'');t.hidden=false;t.classList.add('snack');var done=false;
  if(act)$('snA').addEventListener('click',function(){done=true;clearTimeout(snT);t.hidden=true;t.classList.remove('snack');onAct&&onAct()});snT=setTimeout(function(){t.hidden=true;t.classList.remove('snack');if(!done&&onExpire)onExpire()},act?8000:5000)}
function busyBtn(b,pr){if(!b)return pr;var tx=b.innerHTML;b.disabled=true;b.classList.add('is-busy');b.innerHTML='<i class="spin"></i>'+tx;return Promise.resolve(pr).finally(function(){if(b.isConnected){b.disabled=false;b.classList.remove('is-busy');b.innerHTML=tx}})}
ICON.folder='<path d="M3.5 7.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5A1.5 1.5 0 0 0 3.5 7z"/>';
function emptyState(ic,t,d,btn,go){return '<div class="card empty-st">'+ico(ic)+'<b>'+esc(t)+'</b><span>'+esc(d)+'</span>'+(btn?'<button type="button" class="primary" data-ego="'+go+'">'+esc(btn)+'</button>':'')+'</div>'}
function bindEmpty(box){box.querySelectorAll('[data-ego]').forEach(function(b){b.addEventListener('click',function(){var g=b.dataset.ego;if(g==='camera')openCamera();else setTab(g)})})}

/* ===================== v4.0 VOLT — 발주처 전기사업 통합 관리: 사업 현황 대시보드·사업 허브·사업 목록 가져오기 ===================== */
var LIFE=[['plan','기획','사업계획·예산'],['order','설계발주','과업·용역비 산출'],['design','설계·도면검토','차수별 검토'],['build','공사','착공~준공'],['done','준공·정산','준공검사·정산'],['om','유지관리','하자·점검']];
var BIZ_CATS=['증개축','신축','환경개선','LED 교체','태양광','수변전 교체','통신·방송','CCTV','소방','냉난방','전기 안전','기타'];
function planOf(p){if(!p.plan)p.plan={};return p.plan}
/* 사업 단계 자동 판단 — 공사 절차(CON)에서 완료 표시·서류·기록이 있는 가장 늦은 단계. p.sup은 서류만 넣어도 생기므로 '있다'만으로 공사로 보지 않는다 */
function stageOf(p){var pl=p.plan||{};if(pl.stage&&pl.stage!=='auto')return pl.stage;var sp=p.sup||{},sd=sp.stepDone||{},ck=sp.chk||{},D=sp.docs||[];
  var inG=function(gid){var g=CON.filter(function(x){return x.id===gid})[0];return g.steps.some(function(s){return sd[s.id]})||D.some(function(d){var c=conStep(stepOfDoc(d));return c&&c.g.id===gid})};
  if(sd.d_hand)return 'om';
  if(ck['done:2']||ck['done:5']||inG('cdone'))return 'done';
  if(inG('site')||inG('cord')||(sp.logs&&sp.logs.length)||(sp.info&&(sp.info.start||sp.info.vendor)))return 'build';
  if(p.revs&&p.revs.length)return 'design';
  if(pl.orderDate||pl.fee||(pl.contracts||[]).some(function(c){return c.kind==='용역'}))return 'order';return 'plan'}
function won(v){v=+v||0;if(v>=1e8)return (Math.round(v/1e7)/10)+'억';if(v>=1e4)return Math.round(v/1e4).toLocaleString()+'만';return v.toLocaleString()}
function dStr(d){if(!d)return '';var t=new Date(d);return isNaN(t)?'':(t.getMonth()+1)+'.'+t.getDate()}
/* ---------- 사업 추가·고치기 ---------- */
/* ---------- 사업 허브(한 사업의 처음부터 끝까지) ---------- */

