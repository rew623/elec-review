/* ===================== v4.3 공사 절차: 공사발주 · 공사감독 · 준공 — 절차마다 서류를 올리면 사업 폴더 안 단계/절차 폴더로 ===================== */
var CON=[
 {id:'cord',t:'공사발주',steps:[
  {id:'o_design',t:'설계 납품 확인',d:'설계용역 최종 납품 도면·내역서·시방서를 공사 발주의 기준으로 보관해요.',files:['최종 납품 도면','설계 내역서·원가계산서','시방서·설계설명서'],cats:['deliv'],act:'rev'},
  {id:'o_boq',t:'공사 발주내역서',d:'공사를 발주할 때 쓰는 내역서·도면이에요. 보통 설계 납품본에서 관급자재를 따로 뺀 것 — 따로 만든 게 없으면 ‘설계 납품본 그대로 쓰기’ 한 번이면 돼요.',files:['공사 발주내역서·원가계산서','발주 도면','현장설명서·특기시방서'],cats:['order'],act:'boq'},
  {id:'o_gov',t:'관급자재 발주',d:'관급자재 발주내역서·구매(수요)요청서·규격서. 전기·통신·소방 분리발주 여부도 확인.',files:['관급자재 발주내역서','구매·수요요청서','규격서'],cats:['gov']},
  {id:'o_edu',t:'에듀파인 품의',d:'공사 발주 품의(기안), 예산 배정·원인행위, 계약 의뢰(조달 요청).',files:['발주 품의서(기안문)','계약 의뢰·조달 요청서','예산 배정 내역'],cats:['edu']},
  {id:'o_bid',t:'입찰·개찰',d:'나라장터 공고문과 개찰 결과. 나라장터 공고를 이 사업에 연결하면 진행 상황이 자동으로 보여요.',files:['입찰 공고문','개찰 결과·적격심사'],cats:['bid'],act:'g2b'},
  {id:'o_ct',t:'계약',d:'계약서·산출내역서·보증서. 계약서를 올리면 업체·금액·공사기간을 읽어 사업에 넣어요.',files:['공사 계약서','산출내역서','계약·선금 보증서'],cats:['contract'],act:'ct'}]},
 {id:'site',t:'공사감독',steps:[
  {id:'s_start',t:'착공',d:'착공신고서를 받아 7일 이내 검토·보고.',files:['착공계(착공신고서)','현장대리인·안전관리자 선임계','예정공정표','품질·안전관리계획서'],cats:['start'],sup:['start','ready'],log:'착공계'},
  {id:'s_mat',t:'자재승인·검수',d:'주요기자재 공급원 승인(반입 7일 전 신청), 반입 검수, 관급자재 수불.',files:['자재 공급원 승인요청서','시험성적서·KS 인증','검수 조서'],cats:['mat'],sup:['plan'],log:'자재승인'},
  {id:'s_build',t:'시공·검측',d:'검측 체크리스트, 매몰 부분은 덮기 전에 사진, 절연·접지 측정.',files:['검측 요청서·체크리스트','절연·접지 측정 결과'],cats:['test'],sup:['build','mgmt'],log:'검측',cam:1},
  {id:'s_silj',t:'실정보고',d:'현장 여건이 설계와 다를 때 육하원칙으로 보고받고 검토 의견을 붙여요.',files:['실정보고서','검토 의견서','관련 사진·도면'],cats:['silj'],sup:['change'],log:'실정보고',cam:1},
  {id:'s_change',t:'설계변경',d:'변경 도면·변경 내역·수량산출조서, 변경 계약.',files:['설계변경 도면','변경 내역서·수량산출서','변경 계약서'],cats:['change'],log:'설계변경'},
  {id:'s_trip',t:'출장보고',d:'현장 점검 출장복명서. 확정된 설계변경·실정보고 등 앞에서 정리된 내용을 끌고 와서 만들고, 사진은 고를 때만 넣어요.',files:['출장복명서','점검 결과'],cats:['trip'],log:'출장보고',act:'trip',cam:1},
  {id:'s_gisung',t:'기성',d:'기성부분이 설계도서대로 시공됐는지, 주요 시공 사진 확인.',files:['기성 검사원','기성 내역서','기성 사진'],cats:['gisung'],sup:['gisung'],log:'기성'}]},
 {id:'cdone',t:'준공',steps:[
  {id:'d_report',t:'준공계',d:'준공신고서와 준공도면·준공 사진첩 접수.',files:['준공계(준공신고서)','준공도면','준공 사진첩'],cats:['done'],log:'준공'},
  {id:'d_insp',t:'준공검사',d:'예비준공검사 → 사용전검사 → 준공검사.',files:['사용전검사 필증','준공검사 조서','시험성적서'],cats:['insp'],sup:['done'],log:'준공'},
  {id:'d_settle',t:'준공정산',d:'설계변경·관급자재를 반영한 준공 정산.',files:['준공정산서','정산 내역서','관급자재 정산'],cats:['settle']},
  {id:'d_pay',t:'에듀파인 지출',d:'준공금 지급 품의·지출결의.',files:['준공금 지급 품의','지출결의서'],cats:['pay']},
  {id:'d_hand',t:'인수인계·하자',d:'하자보수보증서, 인수인계서, 유지관리 지침서.',files:['하자보수보증서','인수인계서','유지관리 지침서'],cats:['defect'],sup:['defect'],log:'하자'}]}];
DOC_CATS=[['contract','계약서',/계약서|계약\s*체결|수의\s*계약|표준\s*계약|공사\s*계약|계약\s*내역/],['change','설계변경',/설계\s*변경|설변|변경\s*(도면|내역|설계|계약)/],['gov','관급자재',/관급/],['settle','준공정산',/정산/],
  ['pay','에듀파인 지출',/지출\s*결의|준공금|대가\s*지급/],['insp','준공검사',/사용전\s*검사|준공\s*검사|검사\s*필증/],['done','준공계',/준공\s*(계|신고|도면|사진)|준공계/],['defect','인수인계·하자',/하자|인수\s*인계|유지\s*관리/],
  ['start','착공',/착공/],['silj','실정보고',/실정/],['trip','출장보고',/출장|복명/],['gisung','기성',/기성/],['mat','자재승인·검수',/자재\s*(승인|공급원|검수)|승인\s*요청|시험\s*성적|납품\s*실적/],['test','시공·검측',/절연\s*저항|접지\s*저항|검측|검사\s*요청/],
  ['edu','에듀파인 품의',/품의|기안|원인\s*행위|에듀파인|계약\s*의뢰|조달\s*요청/],['bid','입찰·개찰',/입찰\s*공고|공고문|개찰|적격\s*심사/],['order','공사 발주내역서·도면',/발주|도급|공사\s*내역|산출\s*내역|현장\s*설명/],['deliv','설계 납품',/납품|실시\s*설계|설계\s*도서|설계\s*내역|설계\s*설명서|시방/],['etc','기타',/$^/]];
function conG(id){return CON.filter(function(g){return g.id===id})[0]}
function conStep(id){for(var g of CON)for(var i=0;i<g.steps.length;i++)if(g.steps[i].id===id)return {g:g,s:g.steps[i],i:i};return null}
function stepOfDoc(d){if(d.step&&conStep(d.step))return d.step;for(var g of CON)for(var s of g.steps)if(s.cats.indexOf(d.cat)>=0)return s.id;return ''}
function docPath(p,d){var c=conStep(stepOfDoc(d));return projPath(p).concat(c?[c.g.t,(c.i+1)+'. '+c.s.t]:['기타'])}
function stepOpts(sel){return CON.map(function(g){return '<optgroup label="'+esc(g.t)+'">'+g.steps.map(function(s){return '<option value="'+s.id+'"'+(s.id===sel?' selected':'')+'>'+esc(s.t)+'</option>'}).join('')+'</optgroup>'}).join('')+'<option value=""'+(sel?'':' selected')+'>기타</option>'}
async function docOpenFile(d){var bl=await PDB.get(d.fid);if(!bl){toast('파일을 찾지 못했어요.');return}var u=URL.createObjectURL(new File([bl],d.name,{type:d.type||bl.type}));var a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';if(!/pdf|image/.test(d.type||''))a.download=d.name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}
function docBind(box,p,rr){var D=docsOf(p);
  box.querySelectorAll('[data-do]').forEach(function(b){b.addEventListener('click',function(){docOpenFile(D.filter(function(x){return x.id===b.dataset.do})[0])})});
  box.querySelectorAll('[data-dv]').forEach(function(b){b.addEventListener('click',function(){docView(D.filter(function(x){return x.id===b.dataset.dv})[0])})});
  box.querySelectorAll('[data-dct]').forEach(function(b){b.addEventListener('click',function(){ctRead(p,D.filter(function(x){return x.id===b.dataset.dct})[0])})});
  box.querySelectorAll('[data-dm]').forEach(function(s){s.addEventListener('change',function(){var d=D.filter(function(x){return x.id===s.dataset.dm})[0],c=conStep(s.value);d.step=s.value;d.cat=c?c.s.cats[0]:'etc';d.synced=false;PDB.save(S.projs).then(function(){rr();syncKick();toast(c?'‘'+c.g.t+' › '+c.s.t+'’로 옮겼어요.':'기타로 옮겼어요.')})})});
  box.querySelectorAll('[data-dx]').forEach(function(b){b.addEventListener('click',function(){var i=D.findIndex(function(x){return x.id===b.dataset.dx}),d=D[i];if(i<0||!d){rr();return}D.splice(i,1);PDB.save(S.projs).then(rr);snack('‘'+d.name+'’을(를) 지웠어요.','되돌리기',function(){D.splice(i,0,d);PDB.save(S.projs).then(rr)},function(){if(!d.from&&!(S.projs||[]).some(function(pp){return (pp.revs||[]).some(function(r){return (r.pdf&&r.pdf.fid===d.fid)||(r.xlsx||[]).some(function(x){return x.fid===d.fid})})}))PDB.del(d.fid)})})})}
async function stepUpload(p,stepId,files){var c=conStep(stepId),D=docsOf(p),add=[];for(var f of files){var rec=await fileRec(f),d={id:pid(),cat:c.s.cats[0],step:stepId,name:f.name,size:f.size,type:f.type,fid:rec.fid,ts:Date.now(),synced:false};D.push(d);add.push(d)}
  await PDB.save(S.projs);toast(files.length+'개를 ‘'+c.s.t+'’에 넣었어요.');syncKick();if(c.s.act==='ct'&&add.length)ctRead(p,add[add.length-1],true);return add}
function conInfo(p,g){var sp=supOf(p),I=sp.info||{},C=((p.plan&&p.plan.contracts)||[]).filter(function(c){return c.kind!=='용역'}).slice(-1)[0]||{},pl=p.plan||{};
  var vendor=I.vendor||C.contractor||pl.builder||'',st=I.start||C.start||pl.buildStart||'',en=I.end||C.end||pl.buildEnd||'';return {title:I.title||C.name||p.name,vendor:vendor,start:st,end:en}}
function renderCon(gid){
  var box=$('v-'+gid);if(!box)return;var p=curProj(),g=CON.filter(function(x){return x.id===gid})[0];
  if(!p){box.innerHTML=emptyState('helmet','사업을 먼저 골라 주세요','홈의 사업 현황에서 사업을 누르면 '+g.t+' 절차가 열려요.','홈으로','home');bindEmpty(box);return}
  var sp=supOf(p);sp.chk=sp.chk||{};sp.logs=sp.logs||[];sp.stepDone=sp.stepDone||{};var D=docsOf(p),I=conInfo(p,g),nd=g.steps.filter(function(s){return sp.stepDone[s.id]}).length,open=S.conOpen||(S.conOpen={});
  var h='<div class="card con-hd"><div class="ph"><h2>'+ico(gid==='cord'?'table':gid==='site'?'helmet':'review')+esc(g.t)+'</h2><span class="mini">'+esc(p.bizName||p.name)+'</span></div>'+tradeMini(p);
  h+='<div class="con-bar"><i style="width:'+Math.round(nd/g.steps.length*100)+'%"></i></div><div class="mini">'+nd+'/'+g.steps.length+' 절차 완료 · 이 단계 서류 '+D.filter(function(d){var c=conStep(stepOfDoc(d));return c&&c.g.id===gid}).length+'개</div>';
  if(gid==='site'){var dd=I.end?Math.ceil((new Date(I.end)-new Date())/864e5):null,ph=(S.photos||[]).filter(function(m){return m.pid===p.id}).length,op=sp.logs.filter(function(l){return l.st!=='ok'}).length;
    h+='<div class="mini" style="margin-top:6px">'+esc([I.title!==p.name?I.title:'',I.vendor,I.start&&I.end?I.start+' ~ '+I.end:''].filter(Boolean).join(' · ')||'공사 정보는 ‘계약’ 절차에 계약서를 올리면 자동으로 채워져요.')+' <button type="button" class="linkbtn" id="stEdit">고치기</button></div>';
    h+='<div class="home-stat"><button type="button" data-go="slog"><b>'+op+'</b><span>처리 중 기록</span></button><button type="button" data-go="photo"><b>'+ph+'</b><span>현장 사진</span></button><button type="button" disabled><b>'+(dd==null?'–':dd<0?'+'+(-dd):'D-'+dd)+'</b><span>준공까지</span></button></div>'}
  h+='</div>';
  g.steps.forEach(function(s,si){var L=D.filter(function(d){return stepOfDoc(d)===s.id}).sort(function(a,b){return b.ts-a.ts}),done=!!sp.stepDone[s.id],CK=[];(s.sup||[]).forEach(function(id){var su=SUP.filter(function(x){return x.id===id})[0];if(su)su.chk.forEach(function(c,i){CK.push({k:id+':'+i,t:c})});});var ck=CK.filter(function(x){return sp.chk[x.k]}).length,lg=sp.logs.filter(function(l){return s.log&&l.kind===s.log});
    var isOpen=open[s.id]!=null?open[s.id]:(!done&&!h.includes('data-first'));
    h+='<details class="card sup-st con-st'+(done?' is-done':'')+'"'+(isOpen?' open':'')+(!done&&!h.includes('data-first')?' data-first':'')+' data-cs="'+s.id+'"><summary><span class="mk-n" style="background:'+(done?'var(--ok)':'var(--ink)')+'">'+(done?'✓':si+1)+'</span><b>'+esc(s.t)+'</b><span class="mini">'+(L.length?'서류 '+L.length:'서류 없음')+(CK.length?' · '+ck+'/'+CK.length:'')+(lg.length?' · 기록 '+lg.length:'')+'</span></summary>';
    h+='<div class="mini" style="margin:6px 0">'+esc(s.d)+'</div><div class="con-need">'+s.files.map(function(f){return '<span>'+esc(f)+'</span>'}).join('')+'</div>';
    if(s.act==='g2b'){var GB=g2bOf(p);h+=GB.length?GB.map(function(b){return g2bRow(b,p)}).join(''):'<div class="mini">'+(G2B&&G2B.updated?'연결된 나라장터 공고가 없어요. 홈 › 나라장터에서 이 사업에 연결하세요.':'나라장터 자동 수집을 켜면 공고·개찰이 여기 표시돼요.')+'</div>'}
    if(s.act==='ct'){var cs=ctSummary(p);if(cs)h+=cs.replace(/^<div class="card">/,'<div class="con-sub">')}
    if(!L.length&&s.act==='rev'&&p.revs.length){var lr=p.revs[p.revs.length-1];h+='<div class="con-hint">'+ico('layers')+'<span>도면검토 ‘'+esc(lr.label)+'’ 차수에 '+esc([lr.pdf?'도면 '+lr.pdf.name:'',(lr.xlsx||[]).length?'내역서 '+lr.xlsx.length+'개':''].filter(Boolean).join(' · '))+'이(가) 있어요. 아래 버튼 한 번이면 여기로 가져와요.</span></div>'}
    if(L.length)h+='<div class="doc-l">'+docRowsHtml(L)+'</div>';
    if(CK.length)h+='<details class="con-ck"><summary class="mini">감독 확인 항목 '+ck+'/'+CK.length+'</summary>'+CK.map(function(x){var on=sp.chk[x.k];return '<button type="button" class="ck'+(on?' on':'')+'" data-sk="'+x.k+'"><i>'+(on?'✓':'')+'</i><span>'+esc(x.t)+'</span></button>'}).join('')+'</details>';
    h+='<div class="con-act"><label class="btn primary">'+ico('open')+' 서류 넣기<input type="file" multiple hidden data-up="'+s.id+'"></label>'+(s.act==='rev'&&p.revs.length?'<button type="button"'+(L.length?'':' class="primary"')+' data-rv="'+s.id+'">도면검토 ‘'+esc(p.revs[p.revs.length-1].label)+'’에서 도면·내역 가져오기</button>':'')+(s.act==='boq'&&D.some(function(d){return stepOfDoc(d)==='o_design'&&!D.some(function(x){return x.step==='o_boq'&&x.fid===d.fid})})?'<button type="button"'+(L.length?'':' class="primary"')+' data-boq="1">설계 납품본 그대로 쓰기'+(L.length?' (새로 들어온 것)':'')+'</button>':'')+(s.act==='trip'?'<button type="button" class="primary" data-trip="1">출장복명서 만들기</button>':'')+(s.id==='s_change'?'<button type="button" class="primary" data-chg="1">설계변경 대비표</button>':'')+({g_edu:'design',o_edu:'order',o_gov:'gov',s_change:'change',s_gisung:'gisung',d_pay:'done'}[s.id]?'<button type="button" data-edu="'+{g_edu:'design',o_edu:'order',o_gov:'gov',s_change:'change',s_gisung:'gisung',d_pay:'done'}[s.id]+'">품의서 작성</button>':'')+(s.log?'<button type="button" data-nl="'+s.id+'">+ '+esc(s.log)+' 기록</button>':'')+(s.cam?'<button type="button" data-cam="'+(s.sup?s.sup[0]:'build')+'">'+ico('camera')+' 사진</button>':'')+'<button type="button" class="ghost" data-dn="'+s.id+'">'+(done?'완료 취소':'완료 표시')+'</button></div></details>'});
  box.innerHTML=h;var rr=function(){renderCon(gid)};docBind(box,p,rr);bindTradeMini(box,p);bindG2b(box,p);
  box.querySelectorAll('[data-cs]').forEach(function(d){d.addEventListener('toggle',function(){open[d.dataset.cs]=d.open})});
  box.querySelectorAll('[data-up]').forEach(function(inp){inp.addEventListener('change',function(e){var fs=[].slice.call(e.target.files);if(fs.length)stepUpload(p,inp.dataset.up,fs).then(function(){open[inp.dataset.up]=true;rr()})})});
  box.querySelectorAll('[data-rv]').forEach(function(b){b.addEventListener('click',async function(){var r=p.revs[p.revs.length-1],n=0;[].concat(r.pdf?[r.pdf]:[],r.xlsx||[]).forEach(function(f){if(D.some(function(d){return d.fid===f.fid}))return;D.push({id:pid(),cat:'deliv',step:'o_design',name:f.name,size:f.size,type:f.type,fid:f.fid,ts:Date.now(),synced:false,from:r.label});n++});await PDB.save(S.projs);rr();toast(n?r.label+' 파일 '+n+'개를 넣었어요.':'이미 들어 있어요.');syncKick()})});
  box.querySelectorAll('[data-chg]').forEach(function(b){b.addEventListener('click',function(){openChg(p)})});
  box.querySelectorAll('[data-edu]').forEach(function(b){b.addEventListener('click',function(){openEdu(p,b.dataset.edu)})});
  box.querySelectorAll('[data-boq]').forEach(function(b){b.addEventListener('click',async function(){var n=0;D.filter(function(d){return stepOfDoc(d)==='o_design'}).forEach(function(d){if(D.some(function(x){return x.step==='o_boq'&&x.fid===d.fid}))return;D.push({id:pid(),cat:'order',step:'o_boq',name:d.name,size:d.size,type:d.type,fid:d.fid,ts:Date.now(),synced:false,from:'납품본'});n++});await PDB.save(S.projs);open.o_boq=true;rr();toast('설계 납품본 '+n+'개를 발주내역서로 썼어요.');syncKick()})});
  box.querySelectorAll('[data-trip]').forEach(function(b){b.addEventListener('click',function(){tripForm(p)})});
  box.querySelectorAll('[data-nl]').forEach(function(b){b.addEventListener('click',function(){var s=conStep(b.dataset.nl).s;logForm({stage:(s.sup||[''])[0],kind:s.log,date:ymd(),title:'',memo:'',st:'in'},true)})});
  box.querySelectorAll('[data-cam]').forEach(function(b){b.addEventListener('click',function(){openCamera(b.dataset.cam)})});
  box.querySelectorAll('[data-sk]').forEach(function(b){b.addEventListener('click',function(){if(sp.chk[b.dataset.sk])delete sp.chk[b.dataset.sk];else sp.chk[b.dataset.sk]=Date.now();PDB.save(S.projs).then(rr)})});
  box.querySelectorAll('[data-dn]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.dn;if(sp.stepDone[k])delete sp.stepDone[k];else{sp.stepDone[k]=Date.now();open[k]=false}PDB.save(S.projs).then(rr)})});
  box.querySelectorAll('[data-go]').forEach(function(b){b.addEventListener('click',function(){setTab(b.dataset.go)})});
  var se=$('stEdit');if(se)se.addEventListener('click',function(){var X=sp.info||(sp.info={}),f=[['title','공사명',I.title],['vendor','시공업체',I.vendor],['start','착공일',I.start],['end','준공예정일',I.end]];f.forEach(function(x){var v=prompt(x[1],x[2]||'');if(v!=null)X[x[0]]=v.trim()});PDB.save(S.projs).then(rr)});
}
function renderSite(){renderCon('site')}
/* 사업 폴더: 단계 › 절차별로 모든 서류, 도면검토 차수, 현장사진 */
/* ===================== v4.4 에듀파인 품의서 — 서식 골라 값 채우기(사업·계약·내역서에서 기본값) → 공문서 형식 기안문(제목·본문) 복사·저장 ===================== */
function korWon(n){n=Math.round(+n||0);if(!n)return '영';var D=['','일','이','삼','사','오','육','칠','팔','구'],U=['','십','백','천'],B=['','만','억','조'],s='',g=0;while(n>0){var c=n%10000,t='';for(var i=0;i<4&&c>0;i++){var d=c%10;if(d)t=D[d]+U[i]+t;c=Math.floor(c/10)}if(t)s=t+B[g]+s;n=Math.floor(n/10000);g++}return s}
function wonFull(n){n=Math.round(+n||0);return '금'+n.toLocaleString()+'원(금'+korWon(n)+'원)'}
function dotDate(s){var m=String(s||'').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);return m?m[1]+'. '+(+m[2])+'. '+(+m[3])+'.':String(s||'')}
function dayCount(a,b){if(!a||!b)return 0;return Math.round((new Date(b)-new Date(a))/864e5)+1}
/* 내역서(xlsx)에서 총공사비·도급액·관급자재 찾기 — 원가계산서 줄의 마지막 큰 숫자 */
async function boqMoney(p){var D=docsOf(p),cand=[];D.forEach(function(d){if(/\.xlsx$/i.test(d.name)&&/o_boq|o_design|s_change/.test(stepOfDoc(d)||''))cand.push({fid:d.fid,ts:d.ts})});(p.revs||[]).slice().reverse().forEach(function(r){(r.xlsx||[]).forEach(function(x){cand.push({fid:x.fid,ts:0})})});
  cand.sort(function(a,b){return b.ts-a.ts});var R={};for(var c of cand.slice(0,3)){try{var bl=await PDB.get(c.fid);if(!bl)continue;var sh=await readXlsx(await bl.arrayBuffer());sh.forEach(function(x){(x.rows||[]).forEach(function(row){var t=(row||[]).join(' ').replace(/\s+/g,''),nums=(row||[]).map(function(v){return +String(v).replace(/,/g,'')}).filter(function(v){return v>=1e5});if(!nums.length)return;var v=nums[nums.length-1];
    if(!R.total&&/총공사비|총사업비/.test(t))R.total=v;if(!R.contract&&/도급(공사비|액|금액)|도급계/.test(t))R.contract=v;if(!R.gov&&/관급(자재)?(비|대|금액|계)/.test(t))R.gov=v;if(!R.vat&&/부가가치세/.test(t))R.vat=v})});if(R.total||R.contract)break}catch(e){}}
  if(!R.total&&R.contract)R.total=R.contract+(R.gov||0);return R}
var EDU_FORMS=[
 {id:'design',t:'설계용역 발주(계약의뢰)',step:'g_edu',f:['name','school','period','start','end','amount','method','budget','attach'],
  title:function(v){return v.name+' 계약 의뢰'},
  body:function(v){return ['1. 관련: '+(v.ref||'○○학교 시설사업 계획'),'','2. '+v.school+' '+v.name+'을(를) 아래와 같이 계약 의뢰하고자 합니다.','  가. 용 역 명: '+v.name,'  나. 과업기간: '+(v.days?'착수일로부터 '+v.days+'일간':'')+(v.start?' ('+dotDate(v.start)+' ~ '+dotDate(v.end)+')':''),'  다. 용역금액: '+wonFull(v.amount)+' (부가가치세 포함)','  라. 계약방법: '+v.method,'  마. 예산과목: '+v.budget,'','붙임  '+v.attach+'  끝.'].join('\n')}},
 {id:'order',t:'공사 발주(계약의뢰)',step:'o_edu',f:['name','school','place','period','start','end','amount','contract','gov','method','budget','attach'],
  title:function(v){return v.name+' 계약 의뢰'},
  body:function(v){return ['1. 관련: '+(v.ref||v.school+' 실시설계 완료'),'','2. '+v.name+'을(를) 아래와 같이 시행하고자 계약을 의뢰합니다.','  가. 공 사 명: '+v.name,'  나. 공사위치: '+(v.place||v.school),'  다. 공사기간: '+(v.days?'착공일로부터 '+v.days+'일간':'')+(v.start?' ('+dotDate(v.start)+' ~ '+dotDate(v.end)+')':''),'  라. 공사금액: '+wonFull(v.amount)+' (부가가치세 포함)']
   .concat(v.contract||v.gov?['    1) 도급액: '+wonFull(v.contract),'    2) 관급자재: '+wonFull(v.gov)]:[]).concat(['  마. 계약방법: '+v.method,'  바. 예산과목: '+v.budget,'','붙임  '+v.attach+'  끝.']).join('\n')}},
 {id:'gov',t:'관급자재 구매 요청',step:'o_gov',f:['name','school','gov','items','budget','attach'],
  title:function(v){return v.name+' 관급자재 구매 요청'},
  body:function(v){return ['1. 관련: '+(v.ref||v.name+' 계약 의뢰'),'','2. '+v.name+'에 필요한 관급자재를 아래와 같이 구매 요청합니다.','  가. 품    명: '+(v.items||'붙임 내역서 참조'),'  나. 소요금액: '+wonFull(v.gov)+' (부가가치세 포함)','  다. 납품장소: '+v.school,'  라. 예산과목: '+v.budget,'','붙임  '+v.attach+'  끝.'].join('\n')}},
 {id:'change',t:'설계변경(변경계약)',step:'s_change',f:['name','vendor','amount','newAmount','reason','period','start','end','attach'],
  title:function(v){return v.name+' 설계변경 및 변경계약 요청'},
  body:function(v){var d=(+v.newAmount||0)-(+v.amount||0);return ['1. 관련: '+(v.ref||v.name+' 실정보고'),'','2. '+v.name+'의 현장 여건 변경에 따라 아래와 같이 설계변경 및 변경계약을 요청합니다.','  가. 공 사 명: '+v.name,'  나. 계약상대자: '+v.vendor,'  다. 계약금액','    1) 당초: '+wonFull(v.amount),'    2) 변경: '+wonFull(v.newAmount),'    3) 증감: '+(v.newAmount?(d<0?'감 ':'증 ')+wonFull(Math.abs(d)):''),'  라. 변경사유: '+(v.reason||''),'  마. 공사기간: '+(v.start?dotDate(v.start)+' ~ '+dotDate(v.end):''),'','붙임  '+v.attach+'  끝.'].join('\n')}},
 {id:'gisung',t:'기성금 지급',step:'s_gisung',f:['name','vendor','amount','round','pay','attach'],
  title:function(v){return v.name+' 제'+(v.round||1)+'회 기성금 지급'},
  body:function(v){return ['1. 관련: '+(v.ref||v.name+' 기성검사 결과'),'','2. '+v.name+'의 기성검사 결과 이상이 없어 아래와 같이 기성금을 지급하고자 합니다.','  가. 공 사 명: '+v.name,'  나. 계약상대자: '+v.vendor,'  다. 계약금액: '+wonFull(v.amount),'  라. 기성회차: 제'+(v.round||1)+'회','  마. 지급금액: '+wonFull(v.pay),'','붙임  '+v.attach+'  끝.'].join('\n')}},
 {id:'done',t:'준공검사 및 준공금 지급',step:'d_pay',f:['name','vendor','amount','start','end','doneDate','pay','attach'],
  title:function(v){return v.name+' 준공검사 결과 및 준공금 지급'},
  body:function(v){return ['1. 관련: '+(v.ref||v.name+' 준공계'),'','2. '+v.name+'의 준공검사 결과 설계도서대로 시공되었기에 아래와 같이 준공금을 지급하고자 합니다.','  가. 공 사 명: '+v.name,'  나. 계약상대자: '+v.vendor,'  다. 계약금액: '+wonFull(v.amount),'  라. 공사기간: '+(v.start?dotDate(v.start)+' ~ '+dotDate(v.end):''),'  마. 준공일자: '+dotDate(v.doneDate),'  바. 지급금액: '+wonFull(v.pay),'','붙임  '+v.attach+'  끝.'].join('\n')}}];
var EDU_F={name:['건명(공사·용역명)','text'],school:['학교(기관)','text'],place:['공사위치','text'],ref:['관련(1항)','text'],start:['시작일','date'],end:['끝나는 날','date'],period:['','none'],amount:['금액(원)','num'],contract:['도급액(원)','num'],gov:['관급자재(원)','num'],newAmount:['변경 금액(원)','num'],pay:['지급금액(원)','num'],round:['기성 회차','num'],vendor:['계약상대자','text'],reason:['변경 사유','area'],items:['품명','area'],method:['계약방법','text'],budget:['예산과목','text'],doneDate:['준공일자','date'],attach:['붙임','area']};
var EDU_METHODS=['제한경쟁입찰(지역제한)','일반경쟁입찰','수의계약(지방계약법 시행령 제25조 제1항 제5호)','수의계약(2인 이상 견적, 지방계약법 시행령 제30조)','조달청 계약 요청'];
async function eduDefaults(p,form){var pl=p.plan||{},C=(pl.contracts||[]),cB=C.filter(function(c){return c.kind!=='용역'}).slice(-1)[0]||{},cD=C.filter(function(c){return c.kind==='용역'}).slice(-1)[0]||{},I=(p.sup&&p.sup.info)||{},m=form.id==='design'?{}:await boqMoney(p);
  var isD=form.id==='design',v={name:isD?(cD.name||p.name.replace(/공사$/,'')+' 설계용역'):(I.title||cB.name||p.name),school:pl.school||'',place:pl.school||'',ref:'',
    start:isD?(cD.start||pl.designStart||''):(I.start||cB.start||pl.buildStart||''),end:isD?(cD.end||pl.designEnd||''):(I.end||cB.end||pl.buildEnd||''),
    amount:isD?(cD.amount||pl.fee||''):(cB.amount||m.total||pl.budget||''),contract:m.contract||'',gov:m.gov||'',newAmount:'',pay:'',round:1,vendor:isD?(cD.contractor||pl.designer||''):(I.vendor||cB.contractor||pl.builder||''),reason:'',items:'',
    method:isD?EDU_METHODS[2]:EDU_METHODS[0],budget:'',doneDate:ymd(),attach:{design:'1. 과업내용서 1부.\n      2. 설계용역 산출내역서 1부.',order:'1. 설계도서 1부.\n      2. 공사 발주내역서 1부.',gov:'1. 관급자재 내역서 1부.',change:'1. 설계변경 도면·내역서 1부.\n      2. 실정보고서 1부.',gisung:'1. 기성검사원 1부.\n      2. 기성내역서 1부.',done:'1. 준공계 1부.\n      2. 준공검사조서 1부.\n      3. 준공정산서 1부.'}[form.id]};
  if(form.id==='done'||form.id==='gisung'){v.pay=v.amount}
  var saved=((p.edu||[]).filter(function(x){return x.form===form.id}).slice(-1)[0]||{}).v;if(saved)Object.keys(saved).forEach(function(k){if(saved[k]!==''&&saved[k]!=null&&(k==='budget'||k==='method'||k==='ref'))v[k]=saved[k]});
  return {v:v,m:m}}
function eduText(form,v){var x=Object.assign({},v);x.days=dayCount(x.start,x.end);x.attach=String(x.attach||'').replace(/\n\s*/g,'\n      ');return {title:form.title(x),body:form.body(x)}}
async function openEdu(p,fid,over){p=p||curProj();if(!p){toast('먼저 사업을 고르세요.');return}var form=EDU_FORMS.filter(function(f){return f.id===fid})[0]||EDU_FORMS[1];var D=await eduDefaults(p,form),v=D.v;var ed=over&&over._ed?(p.edu||[]).filter(function(x){return x.id===over._ed})[0]:null;if(ed)Object.assign(v,ed.v);if(over)Object.keys(over).forEach(function(k){if(k[0]!=='_'&&over[k]!=null&&over[k]!=='')v[k]=over[k]});
  closeSheet();var ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);S.m3dClose=closeSheet;
  function fieldHtml(k){var f=EDU_F[k];if(!f||f[1]==='none')return '';var val=v[k]==null?'':v[k];
    if(k==='method')return '<div class="es-sec"><h4>'+f[0]+'</h4><input type="text" data-ek="method" list="eduM" value="'+esc(val)+'"><datalist id="eduM">'+EDU_METHODS.map(function(m){return '<option value="'+esc(m)+'">'}).join('')+'</datalist></div>';
    if(f[1]==='area')return '<div class="es-sec"><h4>'+f[0]+'</h4><textarea rows="2" data-ek="'+k+'">'+esc(val)+'</textarea></div>';
    return '<div class="es-sec"><h4>'+f[0]+(f[1]==='num'?' <span class="mini" data-eh="'+k+'">'+eduHint(k,val)+'</span>':'')+'</h4><input type="'+(f[1]==='date'?'date':f[1]==='num'?'text':'text')+'"'+(f[1]==='num'?' inputmode="numeric"':'')+' data-ek="'+k+'" value="'+esc(f[1]==='num'&&val?Number(val).toLocaleString():val)+'"></div>'}
  function draw(){if(!ov.isConnected)return;var T=eduText(form,v),src=!/^(order|gov)$/.test(form.id)?'':D.m&&(D.m.total||D.m.contract)?'<div class="mini edu-src">내역서에서 불러옴: '+[D.m.total?'총공사비 '+won(D.m.total)+'원':'',D.m.contract?'도급액 '+won(D.m.contract)+'원':'',D.m.gov?'관급 '+won(D.m.gov)+'원':''].filter(Boolean).join(' · ')+'</div>':(1?'<div class="mini edu-src">공사 발주내역서(xlsx)를 ‘공사 발주내역서·도면’ 절차나 도면검토 차수에 넣으면 금액을 자동으로 불러와요.</div>':'');
    ov.innerHTML='<div class="es-box edu-box"><div class="es-head"><div><b>에듀파인 품의서</b><div class="mini">'+esc(p.name)+(ed?' · 저장한 것 고치기':'')+'</div></div><button type="button" id="esX">✕</button></div><div class="seg wrapseg" id="eduK">'+EDU_FORMS.map(function(f){return '<button type="button" data-v="'+f.id+'" aria-pressed="'+(f.id===form.id)+'">'+esc(f.t)+'</button>'}).join('')+'</div><div class="edu-2"><div class="edu-l">'+src+
      '<div class="edu-grid">'+form.f.map(fieldHtml).join('')+'</div>'+'</div><div class="edu-r"><div class="edu-pv"><div class="edu-t"><span class="mini">제목</span><b>'+esc(T.title)+'</b></div><pre>'+esc(T.body)+'</pre></div>'+
      '<div class="g3 mk-act"><button type="button" id="eduCT">제목 복사</button><button type="button" id="eduCB">본문 복사</button><button type="button" class="primary" id="eduSave">저장</button></div>'+
      '<div class="mini" style="margin-top:6px">에듀파인 기안 화면에 제목·본문을 붙여 넣으면 돼요. </div></div></div></div>';
    $('esX').addEventListener('click',closeSheet);
    ov.querySelectorAll('#eduK button').forEach(function(b){b.addEventListener('click',async function(){form=EDU_FORMS.filter(function(f){return f.id===b.dataset.v})[0];D=await eduDefaults(p,form);v=D.v;draw()})});
    ov.querySelectorAll('[data-ek]').forEach(function(el){el.addEventListener('change',function(){var k=el.dataset.ek,f=EDU_F[k];v[k]=f[1]==='num'?(mnV(el.value)||''):el.value;if(k==='start'||k==='end')v.daysN=v.start&&v.end?dayCount(v.start,v.end):v.daysN;if(f[1]==='num'&&v[k])el.value=Number(v[k]).toLocaleString();var dn=ov.querySelector('[data-ek="daysN"]');if(dn&&k!=='daysN')dn.value=v.daysN||'';eduLive(ov,form,v)});if(EDU_F[el.dataset.ek][1]!=='date')el.addEventListener('input',function(){var k=el.dataset.ek;v[k]=EDU_F[k][1]==='num'?(mnV(el.value)||''):el.value;eduLive(ov,form,v)})});
    var cp=function(t,msg){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast(msg)}).catch(function(){prompt('복사해서 쓰세요',t)})};
    $('eduCT').addEventListener('click',function(){cp(eduText(form,v).title,'제목을 복사했어요.')});
    $('eduCB').addEventListener('click',function(){cp(eduText(form,v).body,'본문을 복사했어요. 에듀파인 기안 본문에 붙여 넣으세요.')});
    $('eduSave').addEventListener('click',function(){busyBtn($('eduSave'),eduPut(p,form,v,ed&&ed.form===form.id?ed:null))});}
  draw()}
