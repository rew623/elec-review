/* ===================== v11.9 서류 읽기: 떨어진 글자 붙이기 · 계약서 새로 =====================
   PDF는 '계 약 금 액'처럼 글자가 한 자씩 떨어져 들어 있는 것이 많다 → 자리(x·글자 크기)를 보고 붙여 줄로 만든다(pkLines).
   계약서는 이름표(계약금액·착공일…)를 띄어쓰기와 상관없이 모두 찾고, 이름표와 다음 이름표 사이를 그 값으로 본다(ctLab). */
function pkLines(items){var A=items.filter(function(x){return x.str&&x.str.length}).map(function(x){var m=x.transform||[1,0,0,1,0,0],rot=Math.abs(m[1])>Math.abs(m[0]);return {s:x.str,x:rot?m[5]:m[4],y:rot?-m[4]:m[5],h:x.height||Math.hypot(m[2],m[3])||10,w:x.width||0}}),L=[],out=[];
  A.forEach(function(t){var l=null;for(var i=L.length-1;i>=0&&i>L.length-40;i--)if(Math.abs(L[i].y-t.y)<Math.max(2,Math.min(L[i].h,t.h)*.45)){l=L[i];break}if(!l){l={y:t.y,h:t.h,T:[]};L.push(l)}l.T.push(t);if(t.s.trim())l.h=Math.max(l.h,t.h)});
  L.sort(function(a,b){return b.y-a.y});L.forEach(function(l){l.T.sort(function(a,b){return a.x-b.x});var s='',e=null;l.T.forEach(function(t){if(!t.s.trim()){return}if(e!=null){var g=t.x-e;if(g>l.h*1.6)s+='   ';else if(g>l.h*.22&&!/\s$/.test(s))s+=' '}s+=t.s;e=t.x+t.w});s=pkTight(s.replace(/\s+$/,''));if(s.trim())out.push(s)});return out.join('\n')}
/* 한 자씩 띄어 쓴 이름표·숫자 붙이기: '계 약 금 액' → '계약금액', '23 , 400 , 000' → '23,400,000' */
function pkTight(s){return s.replace(/(\d)\s*,\s*(?=\d{3}(?!\d))/g,'$1,').replace(/\(\s*(주|유|합|사|재)\s*\)\s*/g,'($1)').replace(/(^|[\s:：|])((?:[가-힣] {1,2}){2,}[가-힣])(?=$|[\s:：|])/g,function(a,b,c){return b+c.replace(/ /g,'')})}
docPeek=(function(old){return async function(f){if(/\.pdf$/i.test(f.name))try{var d=await lib().getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise,t='';for(var i=1;i<=Math.min(3,d.numPages);i++)t+=pkLines((await (await d.getPage(i)).getTextContent()).items)+'\n';try{d.destroy()}catch(e){}return t.slice(0,6000)}catch(e){return ''}return old.apply(this,arguments)}})(docPeek);
var CT_LAB={name:['계약건명','용역명','과업명','공사명','사업명','계약명','건명'],amount:['총계약금액','계약금액','도급금액','총공사부기금액','용역금액','공사금액'],date:['계약년월일','계약체결일','계약일자','계약일'],start:['착공년월일','착수년월일','착공예정일','착공일자','착수일자','착공일','착수일'],end:['준공년월일','준공예정일','완수년월일','완료년월일','준공일자','완수일자','완료일자','납품기한','준공일','완수일','완료일','준공기한'],per:['계약기간','공사기간','용역기간','과업기간'],corp:['상호또는법인명칭','법인명칭','상호','업체명','회사명'],who:['계약상대자','수급인','계약자'],
  x:['계약번호','입찰공고번호','계약보증금','하자보수보증금률','하자보수보증금','하자담보책임기간','하자담보','지체상금률','지연배상금률','지체상금','지연배상금','물가변동','선금','대표자','성명','주소','사업자등록번호','법인등록번호','전화번호','전화','팩스','전자우편','이메일','공사장소','현장','위치','발주기관','발주자','계약담당자','계약담당','부가가치세','붙임','기타사항','공급가액','산출내역','연대보증인','보증금']};
function ctLab(t){var P=[];Object.keys(CT_LAB).forEach(function(k){CT_LAB[k].forEach(function(w){var re=new RegExp(w.split('').join('\\s*'),'g'),m;while((m=re.exec(t)))P.push({k:k,a:m.index,b:m.index+m[0].length,n:w.length})})});
  P.sort(function(a,b){return a.a-b.a||b.n-a.n});var Q=[],e=-1;P.forEach(function(p){if(p.a<e)return;Q.push(p);e=p.b});
  /* 문장 속 낱말(‘계약상대자는 …’, ‘착공일로부터’)은 이름표가 아니다 */
  Q=Q.filter(function(p){return !/^(은|는|이|가|을|를|와|과|의|에|로|으로|로부터|및|까지|부터|이내|에서)(?=[\s,.])|^(로부터|으로부터)/.test(t.slice(p.b,p.b+6))});
  var V={};Q.forEach(function(p,i){var s=t.slice(p.b,i+1<Q.length?Q[i+1].a:p.b+160).replace(/^[\s:：|.\-)]+/,'').replace(/[\s|(]+$/,'');if(s)(V[p.k]=V[p.k]||[]).push(s)});return V}
/* 한글 금액: 일억사천구백삼십이만 → 149320000 */
function korNum(s){s=String(s||'').replace(/\s/g,'');var D={일:1,이:2,삼:3,사:4,오:5,육:6,륙:6,칠:7,팔:8,구:9},U={십:10,백:100,천:1000},B={만:1e4,억:1e8,조:1e12},tot=0,sec=0,n=0,hit=false;for(var i=0;i<s.length;i++){var c=s[i];if(D[c]){n=D[c];hit=true}else if(U[c]){sec+=(n||1)*U[c];n=0;hit=true}else if(B[c]){tot+=(sec+n||1)*B[c];sec=0;n=0;hit=true}else if(hit)break}return tot+sec+n}
function ctDay(s){var m=String(s||'').match(/(20\d\d)\s*[.\-년\/]\s*(\d{1,2})\s*[.\-월\/]\s*(\d{1,2})/);return m&&+m[2]<13&&+m[3]<32?m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2):''}
function ctWon(s){s=pkTight(String(s||''));var m=s.match(/[₩￦\\]\s*([\d,]{5,})/)||s.match(/금\s*([\d,]{5,})\s*원/)||s.match(/([\d,]{5,})\s*원/)||s.match(/(\d{1,3}(?:,\d{3})+)/);if(m)return +m[1].replace(/,/g,'');m=s.match(/일?금\s*([일이삼사오육륙칠팔구십백천만억\s]{2,})\s*원/);return m?korNum(m[1]):0}
var ctParse=function(t){t=pkTight(String(t||'').replace(/[ \t\u00a0]+/g,' ')).replace(/\r/g,'');var V=ctLab(t),one=function(k,f){var L=V[k]||[];for(var i=0;i<L.length;i++){var v=f(L[i]);if(v)return v}return ''},line=function(s){return s.split(/\n| {2,}/)[0].trim()};
  var per=(V.per||[]).map(function(s){return s.match(/(20\d\d\s*[.\-년\/][^~∼\-부]{3,14}?일?)\s*\.?\s*(?:~|∼|부터|-|–)\s*(20\d\d\s*[.\-년\/]\s*\d{1,2}\s*[.\-월\/]\s*\d{1,2})/)}).filter(Boolean)[0],
    start=one('start',ctDay)||(per?ctDay(per[1]):'')||one('per',ctDay),end=one('end',ctDay)||(per?ctDay(per[2]):'');
  /* '착공일로부터 120일' */
  if(!end&&start){var n=0,m=(V.end||[]).concat(V.per||[]).join(' ').match(/(?:부터|후)?\s*(\d{2,4})\s*일/)||t.replace(/\s+/g,' ').match(/착\s*[공수]\s*일?\s*(?:로)?\s*부터\s*(\d{2,4})\s*일/);if(m)n=+m[1];if(n&&n<2000){var e=new Date(start+'T00:00:00');e.setDate(e.getDate()+n-1);end=ymd(e)}}
  var corp=one('corp',function(s){return line(s)})||one('who',function(s){s=line(s);return /^(20\d\d|금|일금)/.test(s)?'':s})||(t.match(/((?:\((?:주|유|합|사|재)\)|주식회사\s?)[가-힣A-Za-z0-9&·]{2,20}|[가-힣A-Za-z0-9&·]{2,20}(?:\((?:주|유|합|사|재)\)|\s?주식회사))/)||[])[1]||'';
  corp=corp.replace(/\s*[(（]?\s*인\s*[)）]?$/,'').replace(/^[:：\s]+/,'').replace(/\s{2,}.*$/,'').replace(/\s+(대표자?|성명|주소|사업자).*$/,'').slice(0,40).trim();if(!/[가-힣A-Za-z]/.test(corp))corp='';
  var nm=one('name',function(s){s=s.replace(/\n\s*/g,' ').trim();return s.length>2&&!/^\d/.test(s)||/공사|용역|설계/.test(s)?s.slice(0,80):''}),hd=t.slice(0,400).replace(/\s+/g,''),mail=(t.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/)||[])[0];
  var o={name:nm,contractor:corp,amount:one('amount',ctWon)||0,start:start,end:end,date:one('date',ctDay),kind:/용역/.test(nm)?'용역':/공사/.test(nm)?'공사':/용역/.test(hd)?'용역':/공사/.test(hd)?'공사':'용역',sui:/수의\s*계약/.test(t)};if(mail)o.email=mail;return o};

/* ===================== v11.9 사업 흐름(ST) — 공종 차례(전기·통신·소방)·단계 모델·지금 상태 한 줄. 모의 운영에서 찾은 것 반영 =====================
   pjModel: 검토는 공종마다 따로 셈(전에는 한 공종만 끝나도 셋 다 끝으로 보였음), 관급자재·준공계·준공검사·준공금을 각각의 할 일로 나눔.
   stOf(x): 공종 하나의 지금 상태 {g 묶음, t 글, d 남은 날, dl, late} — 사업 화면·현황·오늘이 같이 씀 */
var ST_O={'전기':0,'통신':1,'소방':2};
function pjSortL(L){if(!Array.isArray(L)||L.length<2)return L;var g={},n=0,ix=new Map(),o=function(p){var v=ST_O[p.trade];return v==null?9:v};L.forEach(function(p,i){var k=p.biz||p.id;if(g[k]==null)g[k]=n++;ix.set(p,i)});
  var R=L.slice().sort(function(a,b){return g[a.biz||a.id]-g[b.biz||b.id]||o(a)-o(b)||ix.get(a)-ix.get(b)});if(R.some(function(p,i){return p!==L[i]}))R.forEach(function(p,i){L[i]=p});return L}
var _pdbSave119s=PDB.save;PDB.save=function(L){try{pjSortL(L)}catch(e){}return _pdbSave119s.apply(PDB,arguments)};

function stDays(a,b){if(!a||!b)return null;var x=Date.parse(a+'T00:00:00'),y=Date.parse(b+'T00:00:00');return isNaN(x)||isNaN(y)?null:Math.round((y-x)/864e5)}
function stAdd(d,n){var t=new Date(d+'T00:00:00');t.setDate(t.getDate()+n);return ymd(t)}
function stDocs(x,id){return ((x.sup||{}).docs||[]).filter(function(d){return stepOfDoc(d)===id})}
function stDocDay(x,id){var L=stDocs(x,id).map(function(d){return d.ts||0}).filter(Boolean);var sd=((x.sup||{}).stepDone||{})[id];if(!L.length&&sd>1e6)L=[sd];return L.length?ymd(new Date(Math.min.apply(0,L))):''}
function stGov(x){var sp=x.sup||{},n=((sp.gov||{}).items||[]).length,dl=(sp.dlv||[]).length,ed=eduHas(x,'gov'),eo=eduLast(x,'order'),on=n||dl||ed||hasDoc(x,'o_gov')||(eo&&budNum(eo.gov)>0);
  return {on:!!on,n:n,dl:dl,ed:ed,done:!!(ed||dl||sdOf(x,'o_gov')),sum:[n?'내역서 '+n+'품목':'',ed?'품의함':'',dl?'납품요구 '+dl+'건':''].filter(Boolean).join(' · ')}}
function stCh(x){return ((((x.sup||{}).chg||{}).rounds)||[])}
/* 지금 계약금액은 여기서만 정한다: 정산 > 나중에 넣은 변경계약서 > 변경계약 품의 > 확정한 설계변경(품의·변경계약서가 아직 없을 때) > 계약 */
function ctChg(x){var K=((x.plan||{}).contracts||[]).filter(function(c){return c.kind!=='용역'&&(c.contractor||c.amount)}),c=K[K.length-1],E=(x.edu||[]).filter(function(e){return e.form==='change'}).slice(-1)[0],n=E?budNum((E.v||{}).newAmount):0;return !c||!n||K.length>1&&(c.ts||0)>(E.ts||0)?0:n-budNum(c.amount)}
function stCtAmt(x){var c=ctOf(x,'공사'),a=c?budNum(c.amount):0,s=(x.sup||{}).stl,d,q;if(s&&s.done&&+s.con)return {a:+s.con,b:a,k:'정산'};d=ctChg(x);if(d)return {a:a+d,b:a,k:'변경'};
  if(a&&!eduLast(x,'change')&&((x.plan||{}).contracts||[]).filter(function(z){return z.kind!=='용역'&&z.amount}).length===1&&(q=chgLast(x))&&q.b&&q.b!==a)return {a:q.b,b:a,k:'변경'};return {a:a,b:a,k:''}}
function pjModel(p,x){x=x||p;var sib=bizSibs(p);if(!sib.length)sib=[p];var L=bizLead(p),lp=L.plan||{},M=[],pl=x.plan||{};
  var it=function(k,t,done,sum,body,o){return Object.assign({k:k,t:t,done:!!done,sum:String(sum||'').replace(/^[\s·.]+|[\s·.]+$/g,'').replace(/·\s*·/g,'·'),body:body||''},o||{})};
  var dt=function(d){return String(d||'?').replace(/^20(\d\d)-(\d\d)-(\d\d)$/,'$1.$2.$3')},per=function(c){return c&&(c.start||c.end)?dt(c.start)+' ~ '+dt(c.end):''},lc=ctOf(L,'용역');
  M.push({k:'dsg',t:'설계',items:[
    it('d1','설계용역비 · 과업지시서',sdOf(L,'g_fee')||(lp.fee&&(hasDoc(L,'g_fee')||hasDoc(L,'g_task'))),[lp.fee?wonS(lp.fee)+'원':'',hasDoc(L,'g_fee')?'산출서':'',hasDoc(L,'g_task')?'과업지시서':''].filter(Boolean).join(' · '),'fee'),
    it('d2','설계용역 품의',sdOf(L,'g_edu')||eduHas(L,'design')||hasDoc(L,'g_edu'),eduHas(L,'design')?'품의서 작성함':'','edu'),
    it('d3','설계 계약',!!lc,lc?[lc.contractor,lc.amount?wonS(lc.amount)+'원':'',per(lc)].filter(Boolean).join(' · '):'','dct')]});
  var RV=revsOf(x),nR=RV.length,sk=sdOf(x,'rv_skip'),fin=RV.some(function(r){return r.final})||hasDoc(x,'o_design')||sk,R=[];
  for(var k=1;k<=Math.max(1,nR);k++){var r=RV[k-1],ms=r?[/^(초안|\d+차( 수정본)?)$/.test(String(r.label||'').trim())?'':r.label,r.date?String(r.date).slice(5).replace('-','.'):(r.ts?ymd(new Date(r.ts)).slice(5).replace('-','.'):''),r.mkn?'의견 '+r.mkn+'건':'',r.rep&&r.rep.sent?'보냄':r.rep?'의견서 만듦':''].filter(Boolean).join(' · '):'';
    R.push(it('r'+k,r||fin?k+'차 도면검토':'도면 받기 · 1차 검토',k<nR||fin,sk&&!r?'다른 공종 도면에 들어 있음':ms,'rev:'+k))}
  if(!fin&&nR>=1)R.push(it('rn','수정본 받기 (다음 차수)',false,'','next'));
  R.push(it('rf','최종 납품 확정',fin,sk&&!nR?'':fin?'공사 단계로 넘김':'','final'));
  M.push({k:'rev',t:'검토',items:R});
  var xc=ctOf(x,'공사'),nl=((x.sup||{}).logs||[]).length,ch=stCh(x).length,rep=sdOf(x,'d_report')||hasDoc(x,'d_report'),ins=sdOf(x,'d_insp')||hasDoc(x,'d_insp'),g=stGov(x),eo=eduLast(x,'order'),td=ymd();
  var st=hasDoc(x,'s_start')||sdOf(x,'s_start'),bids=(typeof g2bOf==='function'&&G2B)?g2bOf(x):[],open=bids.filter(function(b){return b.top&&b.top.length||/개찰|낙찰/.test(b.status||'')})[0];
  var pg=xc&&xc.start&&xc.end&&td>=xc.start?Math.min(100,Math.round(stDays(xc.start,td)/Math.max(1,stDays(xc.start,xc.end))*100)):null,am=stCtAmt(x);
  M.push({k:'con',t:'공사',items:[
    it('c1','공사 발주 품의',sdOf(x,'o_edu')||!!eo||hasDoc(x,'o_edu'),eo?(budNum(eo.contract)||budNum(eo.amount)?wonS(budNum(eo.contract)||budNum(eo.amount))+'원 품의':'품의서 작성함'):'','order'),
    it('c1g','관급자재'+(g.on?'':' (있을 때만)'),g.done,g.sum,'gov',{opt:!g.on}),
    it('c1b','입찰 · 개찰 (나라장터)',!!(open||xc),bids.length?(bids[0].status||'')+' · '+(bids[0].name||''):'','g2b'),
    it('c2','공사 계약',!!xc,xc?[xc.contractor,am.a?wonS(am.a)+'원'+(am.k?' ('+am.k+')':''):'',per(xc)].filter(Boolean).join(' · '):'','cct'),
    it('c2s','착공 (착공계)',!!st,st?(pl.buildStart?'착공 '+dt(pl.buildStart):'착공계 받음'):(pl.buildStart?'착공 예정 '+dt(pl.buildStart):''),'start'),
    it('c3','공사 중',rep||ins,[pg!=null&&!rep?'공기 '+pg+'%':'','기록 '+nl,ch?'설계변경 '+ch+'회':''].filter(Boolean).join(' · '),'mid')]});
  var rd=stDocDay(x,'d_report'),sl=(x.sup||{}).stl;
  M.push({k:'done',t:'준공',items:[
    it('e0','준공계 접수',rep||ins,rep&&rd?dt(rd)+' 받음':'','drep'),
    it('e1','준공검사',ins,ins?'':(rep&&rd?'기한 '+dt(stAdd(rd,14))+' (14일 안)':''),'dins'),
    it('e2','준공정산',(sl&&sl.done)||hasDoc(x,'d_settle')||sdOf(x,'d_settle'),sl&&sl.done?'정산 '+wonS(Math.round(sl.con))+'원':'','settle'),
    it('e2p','준공금 지급 품의',eduHas(x,'done')||sdOf(x,'d_pay')||hasDoc(x,'d_pay'),eduHas(x,'done')?stPayTx(x):'','pay'),
    it('e3','인수인계 · 하자보증',sdOf(x,'d_hand')||stDocs(x,'d_hand').some(function(d){return /인수/.test(d.name||'')}),stDocs(x,'d_hand').some(function(d){return /보증/.test(d.name||'')})?'하자보증서 받음':'','hand')]});
  var last=-1;M.forEach(function(s,i){var ld=-1;s.items.forEach(function(t,j){if(t.done)ld=j});s.items.forEach(function(t,j){t.skip=!t.done&&((t.k==='e1'?s.items.slice(j+2).some(function(z){return z.done}):j<ld)||!!t.opt);t.cur=false});s.n=s.items.filter(function(t){return t.done}).length;s.all=s.items.filter(function(t){return t.done||!t.opt}).length;s.ok=s.items.every(function(t){return t.done||t.skip})&&s.n>0;if(s.n>0)last=i});
  /* 관급자재가 있는데 품의·납품요구 전이면 계약 뒤라도 남은 일로 알림(지금 할 일을 막지는 않음) */
  M.forEach(function(s,i){s.skip=!s.ok&&i<last});var cur=null;M.forEach(function(s,i){if(cur==null&&!s.ok&&!s.skip)cur=i});var all=cur==null;if(all)cur=3;
  var ci=all?null:M[cur].items.filter(function(t){return !t.done&&!t.skip})[0];if(ci)ci.cur=true;
  return {M:M,cur:cur,item:ci||null,next:ci?M[cur].t+' · '+ci.t:'모두 끝남',end:all,L:L,sib:sib,x:x}}
/* 여러 공종 가운데 가장 앞에 있는 것(아직 할 일이 있는 것) */
var bizStage=function(p){var sib=bizSibs(p);if(!sib.length)sib=[p];var best=null;sib.forEach(function(s){var m=pjModel(s);if(!best||(best.end&&!m.end)||(!m.end&&m.cur<best.cur))best=m});return best};
var ST_G=[['dsg','설계 현황','설계'],['ord','발주 현황','발주'],['con','공사 현황','공사'],['don','준공 · 정산','준공'],['end','끝난 공사','끝']];
var ST_C={dsg:'#7c5cff',ord:'#0ea5e9',con:'#f97316',don:'#10b981',end:'#8b95a1'};
function stDl(n){return n==null?'':n===0?'오늘':n>0?'D-'+n:(-n)+'일 지남'}
function stOf(x){var m=pjModel(x),td=ymd(),k=m.item?m.item.k:'',L=m.L,lc=ctOf(L,'용역'),xc=ctOf(x,'공사'),o={x:x,m:m,k:k,d:null,dl:'',late:false,g:'dsg',t:''};
  if(m.end){o.g='end';o.t='끝'}
  else if(m.cur===0){o.t=k==='d1'?'설계 발주 준비':k==='d2'?'설계 품의 전':k==='d3'?'설계 계약 전':'설계'}
  else if(m.cur===1){var R=revsOf(x),r=R[R.length-1];if(!R.length){var got=m.sib.some(function(s){return revsOf(s).length});o.t=got?'도면 넣기 전':lc?'설계 중':'도면 받기 전';if(lc&&lc.end&&!got){o.d=stDays(td,lc.end);o.dw='납품'}}else o.t=r.final?'최종 확정':r.rep&&r.rep.sent?R.length+'차 의견 보냄 · 수정본 기다림':R.length+'차 도면검토'}
  else if(m.cur===2&&!xc){o.g='ord';o.t=k==='c1'?'공사 품의 전':'입찰 · 계약 전'}
  else if(m.cur===2){o.g='con';if(k==='c2s'){var sd=xc.start?stDays(td,xc.start):null;o.t='착공 전';if(sd!=null&&sd>=0){o.d=sd;o.dw='착공'}else if(sd!=null){o.t='착공계 안 받음'}}else o.t='공사 중';if(o.d==null&&xc.end){o.d=stDays(td,xc.end);o.dw='준공'}}
  else{o.g='don';o.t={e0:'준공계 기다림',e1:'준공검사',e2:'준공정산',e2p:'준공금 지급',e3:'인수인계'}[k]||'준공';if(k==='e1'){var rd=stDocDay(x,'d_report');if(rd){o.d=stDays(td,stAdd(rd,14));o.dw='검사 기한'}}}
  if(o.d!=null){o.late=o.d<0;o.dl=(o.dw?o.dw+' ':'')+stDl(o.d)}return o}
stOf=mmOf('st',stOf);
/* ---------- 예산: 설계용역이 배정에 들어 있지 않으면 빼고 셈, 사업관리카드가 있으면 예산현액은 그 값 ---------- */
var _budSum119=budSum;budSum=function(p){var S0=_budSum119.apply(this,arguments),b=S0.b,E=S0.E||{},mine=budNum(b.parts.mine)||bizTotal(p),dA=budNum(b.parts.dsg);
  if(E.mine&&E.mine.cur){mine=E.mine.cur;S0.byCard=1}if(E.dsg&&E.dsg.cur)dA=E.dsg.cur;S0.mineA=mine;S0.dsgA=dA;S0.alloc=mine+dA;
  if(!dA){S0.dsgX=1;S0.R.forEach(function(r){if(r.kind!=='용역')return;r.out=1;var c=budCur(r),pd=Math.min(r.paid||0,c);S0.used-=c;if(r.ct){S0.ct-=c;S0.commit-=c}else if(r.ord){S0.ord-=c;S0.wait-=c}else S0.est-=c;S0.paid-=r.paid||0;S0.spent-=pd;S0.plan-=Math.max(0,c-pd)});S0.pre=S0.ord+S0.est;S0.unpaid=Math.max(0,S0.commit-S0.spent)}
  S0.bal=S0.alloc-S0.used;S0.avail=S0.alloc-S0.commit-S0.ord;return S0};
var _budChecks119=budChecks;budChecks=function(p,Sx){Sx=Sx||budSum(p);return _budChecks119.call(this,p,Sx).filter(function(c){return !/^전통소 예산현액\(에듀파인/.test(c[1])})};
var budBanner=function(p){if(!p)return '';var Sx=budSum(p);if(!Sx.alloc)return '';var bad=Sx.avail<0;return '<div class="bd-ban'+(bad?' bad':'')+'">'+ico('won')+'<span>예산현액 '+wonS(Sx.alloc)+'원 · 원인행위 '+wonS(Sx.commit)+'원'+(Sx.wait?' · 대기 중 '+wonS(Sx.wait)+'원':'')+' · <b>품의 가능 '+(bad?'−':'')+wonS(Math.abs(Sx.avail))+'원</b>'+(bad?' — 예산을 넘어요':'')+'</span></div>'};

/* ===================== v11.9 사업 화면 새로(PJ2) =====================
   위: 공종 탭(전기·통신·소방 — 지금 상태) / 가운데: 지금 할 일 한 칸(설명·단추·챙길 것) + 옆에 업체·계약·공기 / 아래: 단계별 할 일 목록(누르면 가운데 칸에 열림).
   전에는 4칸 카드 안에서 단추가 좁게 접혔고, 공종 고르기가 공사·준공 칸에만 있어 헷갈렸음 */
function rvSrc(x){if(revsOf(x).length||!sdOf(x,'rv_skip'))return x;return bizSibs(x).filter(function(s){return s!==x&&revsOf(s).length})[0]||x}
function rvName(x,r){var i=revsOf(x).indexOf(r),n=(i+1)+'차',l=String(r.label||'').trim();return !l||l==='초안'||/^\d+차( 수정본)?$/.test(l)?n:n+' '+l}
function rvDay(r){var d=String(r.date||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(d)?d:(r.ts?ymd(new Date(r.ts)):'')}
var revLabel=function(n){return (n+1)+'차'};
/* 할 일 칸 내용 — 새로 나눈 할 일(관급자재·준공계·준공검사·준공금)과 묶음 단추 */
var _pjBody119=pjBody;pjBody=function(m,t){var x=m.x,B=function(a,l,p){return '<button type="button" class="v7-btn'+(p?' p':'')+'" data-a="'+a+'">'+l+'</button>'},mk=function(id,w){return '<button type="button" class="linkbtn v7-mk" data-mk="'+id+'">'+(sdOf(id[0]==='L'?m.L:x,id.slice(2))?'완료 표시 풀기':(w||'완료로 표시'))+'</button>'},
    G=function(ti,b){return '<div class="pj-g"><em>'+ti+'</em><div class="v7-btns">'+b+'</div></div>'},ml=function(k,l){var s=((x.sup||{}).mails||[]).filter(function(q){return q.kind===k}).slice(-1)[0];return '<button type="button" class="v7-btn" data-mail="'+k+'">'+l+(s?' <small>'+esc(String(s.sent||'').slice(5).replace('-','.'))+' 보냄</small>':'')+'</button>'},
    iss=function(){var n=issOpen(x).length,a=issuesOf(x).length;return '<button type="button" class="v7-btn" data-iss="'+esc(x.id)+'">지적사항'+(a?' <small'+(n?' class="r"':'')+'>미조치 '+n+' / '+a+'</small>':'')+'</button>'};
  var mm=/^rev:(\d+)/.exec(t.body);
  if(mm||t.body==='next'||t.body==='final'){var src=rvSrc(x),RV=revsOf(src),k=mm?+mm[1]:0,r=k?RV[k-1]:RV[RV.length-1],oth=m.sib.filter(function(s){return s!==x}),h='';
    var drop=function(l){return '<button type="button" class="pj-drop" data-rvm="'+esc(x.id)+'">'+ico('open')+'<b>'+l+'</b><span>도면 PDF·DWG와 내역 엑셀을 한꺼번에 — 전기·통신·소방은 파일 이름으로 나눠요</span></button>'};
    var row=function(s,big){var R=revsOf(s),q=k?R[k-1]:R[R.length-1];return '<div class="v7-row"><b>'+esc(s.trade||'')+'</b><span>'+(q?esc(rvName(s,q))+' · '+esc(rvDay(q).slice(5).replace('-','.'))+(q.pdf?' · 도면':'')+((q.xlsx||[]).length?' · 내역':'')+(q.mkn?' · 의견 '+q.mkn+'건':'')+(q.final?' · <em class="v7-ok">최종</em>':''):sdOf(s,'rv_skip')?'다른 공종 도면에 같이':'아직 안 받음')+'</span>'+(q?'<button type="button" class="v7-btn s'+(big?' p':'')+'" data-ro="'+esc(s.id)+'|'+esc(q.id)+'">'+(big?'검토 열기':'열기')+'</button><button type="button" class="ed-x" data-rse="'+esc(s.id+'|'+q.id)+'" aria-label="이름·현장 바꾸기, 지우기">'+ico('more')+'</button>':'')+'</div>'};
    if(!RV.length){h=drop('받은 도면·내역 넣기');if(m.sib.length>1)h+='<button type="button" class="linkbtn v7-mk" data-mk="x:rv_skip">'+(sdOf(x,'rv_skip')?'따로 받는 것으로 바꾸기':'이 공종은 다른 공종 도면에 같이 들어 있어요')+'</button>'}
    else if(t.body==='final'){h='<p>최종본을 정하면 그 도면·내역서가 공사발주로 넘어가고 품의서 금액도 거기서 읽어요.</p>'+[src].concat(oth.filter(function(s){return revsOf(s).length&&s!==src})).map(function(s){var q=revsOf(s).slice(-1)[0];return '<div class="v7-row"><b>'+esc(s.trade||'')+'</b><span id="v7m_'+esc(s.id)+'">'+esc(rvName(s,q))+' · '+esc(rvDay(q).slice(5).replace('-','.'))+(q.final?' · <em class="v7-ok">최종</em>':'')+((q.xlsx||[]).length?'':' · 내역서 없음')+'</span>'+(q.final?'':'<button type="button" class="v7-btn s p" data-fin="'+esc(s.id)+'|'+esc(q.id)+'">최종으로</button>')+'<button type="button" class="v7-btn s" data-mon="'+esc(s.id)+'">금액 보기</button></div>'}).join('')}
    else{h=row(src,1);if(r&&r===RV[RV.length-1]&&!r.final&&(t.body==='next'||mm)){var sent=r.rep&&r.rep.sent;
        h+='<div class="v7-btns">'+(t.body==='next'?'':'')+'<button type="button" class="v7-btn" data-rvs="'+esc(src.id+'|'+r.id)+'">'+(sent?'의견서 보냄 · '+esc(String(sent).slice(5).replace('-','.')):'의견서를 업체에 보냈어요')+'</button><button type="button" class="v7-btn" data-fin="'+esc(src.id)+'|'+esc(r.id)+'">고칠 것 없음 — 최종으로</button></div>'+(sent||t.body==='next'?drop('수정본 넣기 ('+(RV.length+1)+'차)'):'')}
      var O=oth.filter(function(s){return s!==src&&(k?revsOf(s)[k-1]:revsOf(s).length)});if(O.length)h+='<div class="pj-ot"><em>다른 공종</em>'+O.map(function(s){return row(s)}).join('')+'</div>'}
    return h}
  if(t.body==='order')return '<p>최종 납품 내역서의 공사금액이 품의서에 자동으로 들어가요.</p><div class="v7-btns">'+B('edu:x:order','공사 품의서',1)+B('up:x:o_boq','발주 도면·내역서 넣기')+'</div>'+mk('x:o_edu');
  if(t.body==='gov'){var g=stGov(x);return '<p>물품식별번호로 발주내역서를 만들면 조달수수료까지 품의서에 들어가요. 없으면 그냥 두면 돼요.</p><ol class="pj-ol"><li class="'+(g.n?'d':'')+'">발주내역서 '+(g.n?g.n+'품목':'')+'</li><li class="'+(g.ed?'d':'')+'">구매 품의</li><li class="'+(g.dl?'d':'')+'">분할납품요구서'+(g.dl?' '+g.dl+'건':'')+'</li></ol><div class="v7-btns">'+B('gov','관급자재 내역서',!g.n)+B('edu:x:gov','관급 품의서',g.n&&!g.ed)+B('dlv','납품요구서 넣기',g.ed&&!g.dl)+'</div>'+mk('x:o_gov')}
  if(t.body==='mid')return G('현장',B('trip','출장복명서',1)+iss()+'<button type="button" class="v7-btn" data-pjt="photo">사진</button>')+G('변경',B('form:silj','실정보고')+B('chg','설계변경')+B('up:x:o_ct','변경계약서 넣기'))+G('기성',B('gis','기성금 계산')+ml('gisung','업체 안내')+B('edu:x:gisung','기성금 품의'));
  if(t.body==='drep')return '<p>업체가 낸 준공계를 넣으면 14일 준공검사 기한이 자동으로 잡혀요.</p><div class="v7-btns">'+B('up:x:d_report','준공계 넣기',1)+ml('done','준공 서류 안내')+B('form:done_req','준공계 양식')+iss()+'</div>'+mk('x:d_report','서류 없이 완료로 표시');
  if(t.body==='dins'){var n=issOpen(x).length;return (n?'<p class="pj-w">미조치 지적 '+n+'건 — 검사 전에 조치 사진을 받으세요.</p>':'')+'<div class="v7-btns">'+B('form:done_insp','준공검사 조서',1)+B('up:x:d_insp','검사 서류 넣기')+iss()+'</div>'+mk('x:d_insp','검사 끝 — 완료로 표시')}
  if(t.body==='settle'){var s=(x.sup||{}).stl;return '<p>보험료·퇴직공제·안전관리비 같은 사후정산 항목을 납부확인서 금액으로 바꾸면 정산 도급액과 준공금이 나와요.'+(s&&s.done?' <b>정산 '+wonS(Math.round(s.con))+'원</b>':'')+'</p><div class="v7-btns"><button type="button" class="v7-btn p" data-stl="1">정산서 만들기</button>'+B('up:x:d_settle','정산 서류 넣기')+'</div>'+mk('x:d_settle','정산할 것 없음 — 완료로 표시')}
  if(t.body==='pay'){var ca=stCtAmt(x).a,bz=stDocs(x,'d_hand').some(function(d){return /보증/.test(d.name||'')});return '<p>청구받은 날부터 5일(공휴일·토요일 빼고) 안에 지급해요.</p>'+(ca>3e7&&!bz?'<p class="pj-w">하자보수보증서를 먼저 받으세요(3천만원 초과).</p>':'')+'<div class="v7-btns">'+B('edu:x:done','준공금 품의서',1)+(bz?'':B('up:x:d_hand','하자보증서 넣기'))+'</div>'+mk('x:d_pay')}
  if(t.body==='hand')return '<div class="v7-btns">'+B('form:handover','인수인계서',1)+B('up:x:d_hand','인수인계·보증서 넣기')+'</div>'+mk('x:d_hand');
  return _pjBody119.apply(this,arguments)};
/* 옆 칸: 업체·계약·공기 */
function pjFacts(x,m,i){var L=m.L,c=i<2?ctOf(L,'용역'):ctOf(x,'공사'),k=i<2?'d':'b',V=bcOf(x,k),P=V.ppl[0]||{},ph=P.mobile||V.tel||P.tel||'',em=V.email||P.email||(k==='b'?(x.plan||{}).builderEmail:'')||'',td=ymd(),R=[];
  var row=function(l,v,a){return '<div class="pj-f"'+(a?' '+a:'')+'><em>'+l+'</em><div>'+v+'</div></div>'};
  R.push(row(i<2?'설계업체':'시공업체',c||V.corp?'<b>'+esc((c&&c.contractor)||V.corp)+'</b>'+(P.n?'<span>'+esc(P.n+(P.role?' '+P.role.split(' / ')[0]:''))+'</span>':'')+'<div class="pj-ct">'+(ph?'<a class="v7-btn s" href="tel:'+esc(String(ph).replace(/[^\d+]/g,''))+'">'+esc(ph)+'</a>':'')+(em?'<a class="v7-btn s" href="mailto:'+esc(em)+'">메일</a>':'')+'<button type="button" class="v7-btn s" data-bcp="'+esc(x.id)+'" data-bck="'+k+'">'+(P.n||ph?'명함':'명함 넣기')+'</button></div>':'<span class="mini">계약하면 여기에 나와요</span>'));
  if(c){var am=i<2?{a:budNum(c.amount),k:''}:stCtAmt(x);R.push(row('계약금액','<b>'+wonS(am.a)+'원</b>'+(am.k?'<span>'+am.k+' · 당초 '+wonS(am.b)+'원</span>':'')));
    if(c.start||c.end){var pg=c.start&&c.end?Math.max(0,Math.min(100,Math.round(stDays(c.start,td)/Math.max(1,stDays(c.start,c.end))*100))):null,fin=i<2?m.sib.some(function(s){return revsOf(s).length}):m.M[3].n>0,d=c.end?stDays(td,c.end):null;R.push(row(i<2?'과업기간':'공사기간','<b>'+esc((c.start||'?').slice(2).replace(/-/g,'.')+' ~ '+(c.end||'?').slice(2).replace(/-/g,'.'))+'</b>'+(fin?'<span>'+(i<2?'납품 받음':'준공')+'</span>':pg!=null?'<i class="pj-bar"><i style="width:'+pg+'%"'+(d<0?' class="r"':'')+'></i></i><span'+(d<0?' class="r"':'')+'>'+pg+'% · '+(d<0?(-d)+'일 지남':'D-'+d)+'</span>':'')))}}
  var np=(S.photos||[]).filter(function(q){return q.pid===x.id}).length,nd=docsOf(x).length,bs=budSum(x);
  R.push('<div class="pj-n"><button type="button" data-pjt="photo"><b>'+np+'</b>사진</button><button type="button" data-pjt="docs"><b>'+nd+'</b>서류</button><button type="button" data-iss="'+esc(x.id)+'"><b'+(issOpen(x).length?' class="r"':'')+'>'+issOpen(x).length+'</b>미조치</button></div>');
  var ar=ahGet(x);R.push('<button type="button" class="pj-bd2" data-pjar="1"><em>건축 도면</em><span>'+(ar?esc(ahSum(ar)):'마감표·단면도 넣기')+'</span>›</button>');
  if(bs.alloc)R.push('<button type="button" class="pj-bd2" data-pjt="bud"><em>예산</em><span>품의 가능 <b'+(bs.avail<0?' class="r"':'')+'>'+(bs.avail<0?'−':'')+wonK(Math.abs(bs.avail))+'</b> / '+wonK(bs.alloc)+'</span>›</button>');
  return '<aside class="pj-fx">'+R.join('')+'</aside>'}
var renderPj=function(){var box=$('v-pj');if(!box)return;var p=curProj();if(!p){box.innerHTML='<div class="v7-empty"><b>사업을 골라 주세요</b><span>왼쪽 메뉴나 홈에서 사업을 누르세요.</span></div>';return}
  if(!G2B&&typeof g2bLoad==='function'&&!S.g2bTry){S.g2bTry=1;g2bLoad().then(function(){if(S.tab==='pj')renderPjKeep()})}
  if(!S.photos&&typeof phLoad==='function')phLoad().then(function(){if(S.tab==='pj'&&(S.photos||[]).length)renderPjKeep()});
  var sib=bizSibs(p);if(!sib.length)sib=[p];var x=V7.tr&&sib.filter(function(s){return s.id===V7.tr})[0]||p,m=pjModel(x),pl=p.plan||{},tot=bizTotal(p);
  var find=function(key){var a=String(key||'').split(':'),s=m.M.filter(function(z){return z.k===a[0]})[0],t=s&&s.items.filter(function(z){return z.k===a[1]})[0];return t?{i:m.M.indexOf(s),s:s,t:t}:null};
  var sel=find(V7.sel);if(sel&&sel.t.done&&V7.selD===false)sel=null;if(!sel)V7.sel=null;var cur=m.item?{i:m.cur,s:m.M[m.cur],t:m.item}:null,at=sel||cur,isCur=!!(cur&&at&&at.t===cur.t);if(sel)V7.selD=!!sel.t.done;
  var ai=at?at.i:3;if(V7.stage==null)V7.stage=ai;
  var h='<div class="v7-hd"><button type="button" class="v7-ib" id="v7Back" aria-label="뒤로">'+ico('back')+'</button><div><b>'+esc(p.bizName||p.name)+'</b><span>'+esc([pl.school,tot?'사업비 '+wonK(tot):'',pl.year].filter(Boolean).join(' · '))+'</span></div><button type="button" class="v7-tl" id="v7Mg" data-mg="'+esc(p.id)+'">'+ico('folder')+'<span>자료 정리</span></button><button type="button" class="v7-tl" id="v7Info">'+ico('info')+'<span>사업 정보</span></button></div>';
  if(sib.length>1||p.trade)h+='<div class="pj-trs'+(sib.length===1?' one':'')+'" role="tablist">'+sib.map(function(s){var o=stOf(s);return '<button type="button" role="tab" data-tr="'+esc(s.id)+'" aria-selected="'+(s===x)+'" style="--c:'+((TRADES.filter(function(t){return t[0]===s.trade})[0]||TRADES[0])[1])+'"><b><i></i>'+esc(s.trade||'')+'</b><span'+(o.late?' class="r"':'')+'>'+esc(o.t+(o.dl?' · '+o.dl:''))+'</span></button>'}).join('')+'</div>';
  /* 챙길 것: 이 공종의 기한 있는 일 */
  var al=[];try{al=todayItems().filter(function(q){return q.p===x&&!/^착공계|^원인행위/.test(q.t)}).slice(0,3)}catch(e){}
  h+='<div class="pj-top"><section class="pj-now" id="pjNow"><div class="pj-ey"><span>'+(isCur?'지금 할 일':at?esc(at.s.t)+(at.t.done?' · 끝남':at.t.skip?' · 건너뜀':''):'모두 끝')+'</span>'+(at?'<em>'+esc(at.s.t)+' '+at.s.n+'/'+at.s.all+'</em>':'')+(at&&!isCur&&cur?'<button type="button" class="linkbtn" id="pjCur">지금 할 일로 ›</button>':'')+'</div>';
  if(at)h+='<h2>'+esc(at.t.t)+'</h2>'+(at.t.sum?'<div class="pj-sm">'+esc(at.t.sum)+'</div>':'')+'<div class="pj-bd v7-bd">'+pjBody(m,at.t)+'</div>';
  else h+='<h2>이 공종은 준공까지 끝났어요</h2><div class="pj-bd v7-bd"><p>하자담보 기간에는 해마다 두 번 하자검사를 해요.</p><div class="v7-btns"><button type="button" class="v7-btn p" data-pjdf="1">하자 관리</button></div></div>';
  if(al.length)h+='<div class="pj-al"><em>챙길 것</em>'+al.map(function(q,i){return '<button type="button" data-al="'+i+'"'+(q.late?' class="r"':'')+'><i>'+(q.late?'지남':q.d===ymd()?'오늘':esc(String(q.d||'').slice(5).replace('-','.')))+'</i><span>'+esc(q.t)+'</span>›</button>'}).join('')+'</div>';
  h+='</section>'+pjFacts(x,m,ai)+'</div>';
  h+='<div class="v7-step" id="v7Stp">'+m.M.map(function(s,i){return '<button type="button" data-st="'+i+'" class="'+(s.ok?'d':s.skip?'k':i===m.cur&&!m.end?'c':'')+(i===V7.stage?' on':'')+'"><i>'+(s.ok?'✓':s.skip?'–':i+1)+'</i>'+s.t+'</button>'}).join('')+'</div><div class="v7-deck pj-deck" id="v7Dk">'+m.M.map(function(s,i){return '<section class="v7-card'+(i===m.cur&&!m.end?' on':'')+'"><h3>'+s.t+'<em>'+s.n+'/'+s.all+'</em></h3>'+(s.k==='dsg'&&sib.length>1?'<div class="v7-pr">세 공종 묶어서 1건</div>':'')+s.items.map(function(t){return '<button type="button" class="pj-li'+(t.done?' d':t.skip?' k':'')+(t.cur?' c':'')+'" data-tk="'+s.k+':'+t.k+'"'+(at&&at.t===t?' aria-current="true"':'')+'><i>'+(t.done?'✓':t.skip?'–':'')+'</i><span>'+esc(t.t)+(t.sum?'<small>'+esc(t.sum)+'</small>':'')+'</span></button>'}).join('')+'</section>'}).join('')+'</div>';
  var y=window.scrollY;box.innerHTML=h;
  var dk=$('v7Dk'),C=dk.querySelectorAll('.v7-card'),sw=function(){return C.length>1?C[1].offsetLeft-C[0].offsetLeft:dk.clientWidth},wide=function(){return dk.scrollWidth<=dk.clientWidth+4};
  requestAnimationFrame(function(){if(!wide())dk.scrollLeft=V7.stage*sw();window.scrollTo(0,y)});
  var mark=function(){box.querySelectorAll('#v7Stp button').forEach(function(b,n){b.classList.toggle('on',n===V7.stage)})},to;
  dk.addEventListener('scroll',function(){clearTimeout(to);to=setTimeout(function(){if(wide())return;var i=Math.round(dk.scrollLeft/sw());if(i!==V7.stage){V7.stage=i;mark()}},80)});
  var all=function(q,f){box.querySelectorAll(q).forEach(function(b){b.addEventListener('click',function(e){f(b,b.dataset,e)})})};
  all('[data-st]',function(b,d){V7.stage=+d.st;mark();if(!wide())dk.scrollTo({left:V7.stage*sw(),behavior:'smooth'})});
  all('[data-tk]',function(b,d){var isC=cur&&d.tk===cur.s.k+':'+cur.t.k;V7.sel=isC?null:d.tk;V7.selD=undefined;renderPjKeep();var n=$('pjNow');if(n){var r=n.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)window.scrollTo({top:Math.max(0,window.scrollY+r.top-(innerWidth>700?20:70)),behavior:'smooth'})}});
  all('[data-tr]',function(b,d){V7.tr=d.tr;V7.sel=null;V7.stage=null;var s=projById(d.tr);if(s&&S.cur){S.cur={p:s.id,r:S.cur.p===s.id?S.cur.r:null};v7save()}renderPj();try{v9SideFill()}catch(e){}});
  $('v7Back').addEventListener('click',function(){if(!bkPrev())setTab('home')});$('v7Info').addEventListener('click',function(){projForm(p)});if($('pjCur'))$('pjCur').addEventListener('click',function(){V7.sel=null;renderPjKeep()});
  var L=m.L,P=function(w){return w==='L'?L:x};
  all('[data-a]',function(b,d){var a=d.a.split(':');if(a[0]==='up'){var st=a[2];pjUp(P(a[1]),st,/ct$/.test(st)?'.pdf,application/pdf,.hwp,.hwpx,image/*':'')}else if(a[0]==='edu')openEdu(P(a[1]),a[2]);else if(a[0]==='form')formMake(x,a[1]);else if(a[0]==='chg')openChg(x);else if(a[0]==='gis')gisForm(x);else if(a[0]==='trip')tripForm(x);else if(a[0]==='gov')govForm(x);
    else if(a[0]==='dlv')pickFile('.xlsx,.xls,.pdf,.hwpx,image/*',function(fs){busyBtn(b,(async function(){for(var f of fs){var txt='';try{txt=await docPeek(f)}catch(e){}dlvForm(x,dlvParse(txt),f,null);if(fs.length>1)await new Promise(function(ok){var t=setInterval(function(){if(!document.querySelector('.esheet')){clearInterval(t);ok()}},250)})}})())},{many:1})});
  all('[data-mk]',function(b,d){var a=d.mk.split(':');pjMark(P(a[0]),a[1])});
  all('[data-pjt]',function(b,d){S.cur={p:x.id,r:S.cur&&S.cur.p===x.id?S.cur.r:null};v7save();setTab(d.pjt)});all('[data-pjdf]',function(){dfSheet()});all('[data-pjar]',function(){ahSheet(x)});
  all('[data-al]',function(b,d){var q=al[+d.al];if(q.fn)q.fn();else if(q.go==='iss')issueList(x);else if(/준공검사/.test(q.t)){V7.sel='done:e1';V7.selD=undefined;renderPjKeep()}else if(q.go==='trip')tripMode();else{V7.sel=null;renderPjKeep()}});
  all('[data-ro]',function(b,d){var q=d.ro.split('|'),s=projById(q[0]),r=s&&s.revs.filter(function(z){return z.id===q[1]})[0];if(!s||!r)return;busyBtn(b,rvGo(s,r))});
  all('[data-rvm]',function(b,d){rvPick(projById(d.rvm))});
  all('[data-rvs]',function(b,d){var q=d.rvs.split('|'),s=projById(q[0]),r=s&&s.revs.filter(function(z){return z.id===q[1]})[0];if(r)edDo(r.rep&&r.rep.sent?'보냄 표시를 풀었어요':'의견서 보냄으로 표시했어요 — 이제 수정본을 기다려요',[s],function(){r.rep=r.rep||{};r.rep.sent=r.rep.sent?'':ymd()})});
  all('[data-fin]',function(b,d){var q=d.fin.split('|'),s=projById(q[0]);if(s)pjFinal(s,q[1])});
  all('[data-mon]',function(b,d){var s=projById(d.mon);busyBtn(b,boqMoney(s).then(function(mo){var el=$('v7m_'+s.id),t=mo&&(mo.total||mo.contract)?'도급 '+wonS(mo.contract||mo.total)+'원'+(mo.gov?' · 관급 '+wonS(mo.gov)+'원':'')+(mo.from?' ('+mo.from+')':''):'내역서에서 금액을 못 찾았어요';if(el)el.innerHTML='<b class="pj-mo">'+esc(t)+'</b>'}).catch(function(){toast('금액을 읽지 못했어요.')}))});
  all('[data-stl]',function(){stlForm(x)});
  var fo=$('v7FeeOk');if(fo)fo.addEventListener('click',function(){var v=mnV($('v7Fee').value)||0,pc=parseFloat($('v7Pct').value),t2=bizTotal(L);if(!v&&pc&&t2)v=Math.floor(t2*pc/100/1000)*1000;if(!v){toast('설계용역비나 %를 넣어 주세요.');return}planOf(L).fee=v;var sp=supOf(L);sp.stepDone=sp.stepDone||{};if(!sp.stepDone.g_fee)sp.stepDone.g_fee=ymd();PDB.save(S.projs).then(function(){toast('설계용역비 '+wonS(v)+'원 — 품의서에 자동으로 들어가요.');renderPj()})});
  try{if(box.querySelector('#g2bInst'))bindG2b(box,x)}catch(e){}};
var renderPjKeep=function(){var y=window.scrollY,dk=$('v7Dk'),sl=dk?dk.scrollLeft:0;renderPj();var d2=$('v7Dk');if(d2)requestAnimationFrame(function(){d2.scrollLeft=sl;window.scrollTo(0,y)})};
function pjFinal(s,rid){var r=s.revs.filter(function(z){return z.id===rid})[0];if(!r)return;(s.revs||[]).forEach(function(q){q.final=q===r?Date.now():0});var D=docsOf(s),src=r,note='';
  /* 최종 차수에 내역서가 없으면 앞 차수의 가장 최근 내역서를 같이 넘김 */
  var X=r.xlsx||[];if(!X.length){var b=revsOf(s).filter(function(q){return (q.xlsx||[]).length}).slice(-1)[0];if(b){X=b.xlsx;src=b;note=' 내역서는 '+rvName(s,b)+' 것을 넣었어요.'}else note=' 내역서가 없어요 — 받으면 ‘발주 도면·내역서 넣기’로 넣으세요.'}
  [].concat(r.pdf?[r.pdf]:[],X).forEach(function(f){if(!D.some(function(d){return d.fid===f.fid}))D.push({id:pid(),cat:'deliv',step:'o_design',name:f.name,size:f.size,type:f.type,fid:f.fid,ts:Date.now(),synced:false,from:X.indexOf(f)>=0?src.label:r.label})});
  var sp=supOf(s);sp.stepDone=sp.stepDone||{};sp.stepDone.o_design=Date.now();PDB.save(S.projs).then(function(){toast(s.trade+' '+rvName(s,r)+'를 최종 납품본으로 정했어요.'+note,note?5500:2600);syncKick();if(S.tab==='pj')renderPj()})}
/* 내역서 금액: 최종본·그 차수에 없으면 앞 차수, 다른 공종 도면에 같이 있으면 그 공종 것 */
var _boqMoney119=boqMoney;boqMoney=async function(p){var r=await _boqMoney119.apply(this,arguments);if(r&&(r.total||r.contract))return r;var s=rvSrc(p);if(s!==p){r=await _boqMoney119.call(this,s);if(r&&(r.total||r.contract))r.from=s.trade+' 내역서'}return r};

/* ---------- 받은 도면·내역 한꺼번에 넣기: 파일 이름·첫 쪽으로 공종을 나눠 새 차수로 ---------- */
function rvPick(p){pickFile('application/pdf,.pdf,.dwg,.dxf,.xlsx,.xlsm,.xls',function(f){rvMulti(p,f)},{many:1})}
function rvTradeOf(name,txt){var N=String(name||''),H=[['전기',/전기/],['통신',/통신|방송|CCTV/i],['소방',/소방/]].filter(function(q){return q[1].test(N)}).map(function(q){return q[0]});if(H.length===1)return H[0];if(H.length>1)return '*';
  var T=String(txt||'').slice(0,4000),c=[['전기',(T.match(/전기\s*(설비)?\s*공사|\bE-?\d{2,3}/g)||[]).length],['통신',(T.match(/통신\s*(설비)?\s*공사|\b(T|IT|ET)-?\d{2,3}/g)||[]).length],['소방',(T.match(/소방\s*(설비|전기)?\s*공사|\b(F|FE|EF)-?\d{2,3}/g)||[]).length]].filter(function(q){return q[1]}).sort(function(a,b){return b[1]-a[1]});
  return !c.length?'':c.length>1&&c[1][1]>=3&&c[1][1]*3>=c[0][1]?'*':c[0][0]}
async function rvMulti(p,files){if(!p||!files.length)return;var sib=bizSibs(p);if(!sib.length)sib=[p];var ok=files.filter(function(f){return /\.(pdf|dwg|dxf|xlsx|xlsm|xls)$/i.test(f.name)}),R=[];if(!ok.length){toast('도면(PDF·DWG·DXF)이나 내역 엑셀을 골라 주세요.');return}
  toast(ok.length+'개 파일을 살펴보는 중…',2000);for(var f of ok){var t='',xl=isXl(f.name),g=rvTradeOf(f.name,'');if(!g&&sib.length>1&&/\.(pdf|xlsx|xlsm|xls)$/i.test(f.name)){try{t=await docPeek(f)}catch(e){}g=rvTradeOf('',t)}
    if(g==='*'&&(xl||sib.length<2))g='';R.push({f:f,xl:xl,g:g==='*'?'*':sib.some(function(s){return s.trade===g})?g:p.trade})}
  closeSheet();var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);S.m3dClose=closeSheet;ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});var day=ymd();
  function draw(){var by={};R.forEach(function(r){(by[r.g]=by[r.g]||[]).push(r)});
    ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('open')+'</span><div><b>받은 도면·내역 '+R.length+'개</b><div class="mini">'+esc(p.bizName||p.name)+' — 공종이 다르면 바꿔 주세요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
      R.map(function(r,i){return '<div class="rvm-r"><span class="rvm-k'+(r.xl?' x':'')+'">'+(r.xl?'내역':'도면')+'</span><b>'+esc(r.f.name)+'</b><select class="ovsel" data-ri="'+i+'" aria-label="공종">'+sib.map(function(s){return '<option value="'+esc(s.trade)+'"'+(r.g===s.trade?' selected':'')+'>'+esc(s.trade)+' '+(revsOf(s).length+1)+'차</option>'}).join('')+(sib.length>1&&!r.xl?'<option value="*"'+(r.g==='*'?' selected':'')+'>세 공종이 한 파일</option>':'')+'</select><button type="button" class="ed-x" data-rx="'+i+'" aria-label="빼기">✕</button></div>'}).join('')+
      '<div class="es-sec rvm-d"><h4>받은 날</h4><input type="date" id="rvmD" value="'+day+'"></div><div class="g3 mk-act"><button type="button" class="primary" id="rvmGo">넣고 검토 열기</button><button type="button" id="rvmK">넣기만</button></div></div>';
    $('esX').addEventListener('click',closeSheet);$('rvmD').addEventListener('change',function(e){day=e.target.value||ymd()});
    ov.querySelectorAll('[data-ri]').forEach(function(e){e.addEventListener('change',function(){R[+e.dataset.ri].g=e.value})});ov.querySelectorAll('[data-rx]').forEach(function(e){e.addEventListener('click',function(){R.splice(+e.dataset.rx,1);if(R.length)draw();else closeSheet()})});
    var go=function(open){return async function(){var b=$(open?'rvmGo':'rvmK');busyBtn(b,(async function(){var made=await rvPut(p,sib,R,day);closeSheet();if(!made.length)return;
      toast(made.map(function(z){return z.s.trade+' '+rvName(z.s,z.r)}).join(' · ')+' 넣었어요.');var z=made.filter(function(q){return q.s===p&&q.r.pdf})[0]||made.filter(function(q){return q.r.pdf})[0];if(open&&z)await rvGo(z.s,z.r);else if(S.tab==='pj')renderPj()})().catch(function(e){toast('보관하지 못했어요(저장 공간 부족일 수 있어요): '+(e&&e.message||e),6000)}))}};
    $('rvmGo').addEventListener('click',go(1));$('rvmK').addEventListener('click',go(0))}
  draw()}
async function rvPut(p,sib,R,day){var made=[];for(var s of sib){var A=R.filter(function(r){return r.g===s.trade||(r.g==='*'&&s===sib[0])});if(!A.length)continue;var D=A.filter(function(r){return !r.xl}).map(function(r){return r.f}),X=A.filter(function(r){return r.xl}).map(function(r){return r.f});
    var r={id:pid(),label:revLabel(revsOf(s).length),date:day,memo:'',ts:Date.now(),pdf:null,xlsx:[]},rest=[];if(D.length>1){var mg=await rvMerge(D).catch(function(){return null});if(mg){D=[mg]}else{D.sort(function(a,b){return b.size-a.size});rest=D.slice(1);D=[D[0]]}}
    if(D.length)r.pdf=await fileRec(D[0]);for(var x of X)r.xlsx.push(await fileRec(x));s.revs=s.revs||[];s.revs.push(r);for(var q of rest){var rec=await fileRec(q);docsOf(s).push({id:pid(),cat:'deliv',step:'o_design',name:q.name,size:q.size,type:q.type,fid:rec.fid,ts:Date.now(),synced:false,from:r.label})}made.push({s:s,r:r})}
  if(R.some(function(r){return r.g==='*'}))sib.slice(1).forEach(function(s){if(!revsOf(s).length){var sp=supOf(s);sp.stepDone=sp.stepDone||{};sp.stepDone.rv_skip=Date.now()}});
  await PDB.save(S.projs);syncKick();return made}
/* 같은 공종 PDF가 여러 개면 하나로 이어 붙임 */
async function rvMerge(F){if(F.some(function(f){return !/\.pdf$/i.test(f.name)}))return null;await loadPdfLib();var P=window.PDFLib,o=await P.PDFDocument.create();for(var f of F){var d=await P.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true}),pg=await o.copyPages(d,d.getPageIndices());pg.forEach(function(q){o.addPage(q)})}
  return new File([await o.save()],F[0].name.replace(/\.pdf$/i,'')+' 외 '+(F.length-1)+'개.pdf',{type:'application/pdf',lastModified:Date.now()})}
revForm=(function(f){return function(p,useCur){if(useCur)return f.apply(this,arguments);rvPick(p)}})(revForm);
/* 차수 열기: PC는 검토(한눈에) 화면, 폰은 도면으로 */
async function rvGo(s,r){S.cur={p:s.id,r:r.id};v7save();await revOpen(s,r);setTab(r.pdf?(innerWidth>=900?'sum':'qty'):'qa')}

