/* ===================== v5.1 사용 순서: 진행 막대(어디쯤·다음 할 일)·사용 순서 안내 ===================== */
var USE_STG=[['dsg','설계','용역·계약'],['recv','도면 받기','1차 차수'],['rev','검토·의견서','도면·검토 탭'],['fix','수정본 확인','차수 비교'],['cord','공사발주','6절차'],['site','공사감독','착공~기성'],['cdone','준공','준공~하자']];
function flowState(p){var sd=(p.sup&&p.sup.stepDone)||{},R=p.revs||[],r=R[R.length-1],rs=r?roleState(r):[],on={};rs.forEach(function(x){on[x.k]=x.on});
  var conGo=conG('cord').steps.some(function(s){return sd[s.id]}),cnt=function(g){var n=g.steps.filter(function(s){return sd[s.id]}).length;return [n,g.steps.length]};
  var RV=['spec','mark','qty','claude','send'],rn=RV.filter(function(k){return on[k]}).length,a={recv:R.length>0||conGo,rev:!!on.send||!!(on.fix||on.done)||conGo,fix:!!(on.fix||on.done)||conGo,rev_n:R.length?[rn,RV.length]:null};
  CON.forEach(function(g){var c=cnt(g);a[g.id]=c[0]===c[1];a[g.id+'_n']=c});if(R.length||conGo)a.dsg=true;
  var now=null;USE_STG.forEach(function(f){if(!now&&!a[f[0]])now=f[0]});return {done:a,now:now,on:on}}
function flowGoStage(p,k){var R=p.revs||[];
  if(k==='recv'){if(!R.length)return revForm(p);S.homeView='proj';return setTab('home')}
  if(k==='rev'){if(!R.length)return revForm(p);var n=nextStep(p);if(/^(tab:|send$|spec$)/.test(n.go))return nextGo(p,n.go);return setTab('spec')}
  if(k==='fix'){if(R.length<2)return flowGuide(p,'fix');return setTab('cmp')}
  setTab(k)}
var USE_GD=[
 ['사업 만들기','home','홈 › ‘+ 사업’. 사업명·학교·연도와 공종(전기·통신·소방)을 고르면 공종마다 따로 관리돼요(계약·업체·도면이 공종별로 다르니까요). 엑셀 사업 목록이 있으면 한 번에 가져와요.',null],
 ['① 도면 받기','recv','사업 화면 › ‘도면검토 · 차수’ › ‘+ 새 차수’로 업체가 낸 <b>도면 PDF와 내역 엑셀을 함께</b> 넣어요(이름: 초안). 이렇게 보관해야 뒤의 검토·공사발주·설계변경이 전부 이 파일을 이어서 써요. 검토 › 내역 대조에서 엑셀을 넣어도 열린 차수에 같이 보관돼요.','recv'],
 ['② 검토·의견서','rev','사업 화면의 ‘초안 검토 단계’ 1~6을 차례로 하면 돼요(끝낸 단계는 오른쪽 칸 ✓).<br>· <b>시방·법규</b>(검토 탭 1) ‘점검 시작’ — 도면 글자에서 없어진 기준·기준값 찾기<br>· <b>도면 검토 표시</b>(도면 탭) — 쪽을 넘기며 이상한 곳에 핀·의견. 자주 나오는 지적은 오른쪽 ‘가이드’에서 눌러 바로 표시. 쪽이 많으면 ‘쪽 골라내기’<br>· <b>수량·규격 대조</b>(검토 탭 2 간선·분전반은 빨강·주황만, 3 내역 대조는 도면 수량 ↔ 내역서)<br>· <b>Claude 2차 검토</b>(검토 탭 4, 선택 — API 키 필요)<br>· <b>의견서 보내기</b>(도면 탭 › 검토 표시 › 의견서 인쇄·엑셀·표시 넣은 PDF)<br>‘종합 결과’ 탭은 자동 분석 요약이에요.','rev'],
 ['③ 수정본 확인','fix','업체가 수정본을 보내면 다시 ‘+ 새 차수’(1차). 검토 탭 <b>5 차수 비교</b>가 바뀐 자리·내역 수량 변화·지난 지적 반영 여부를 보여 줘요. 다 반영됐으면 검토 단계 ‘수정본 반영 확인’·‘납품 승인’에 ✓.','fix'],
 ['④ 공사발주','cord','공사 탭 › 1 공사발주. <b>설계 납품 확인</b> ‘도면검토에서 가져오기’ 한 번 → <b>공사 발주내역서</b> ‘설계 납품본 그대로 쓰기’ → 관급자재 → 에듀파인 품의(품의서 작성 버튼) → 입찰·개찰 → 계약(계약서를 넣으면 기간·금액·업체가 채워져요). 절차마다 ‘완료 표시’.','cord'],
 ['⑤ 공사감독','site','공사 탭 › 2 공사감독. 착공 → 자재승인 → 시공·검측 → 실정보고 → 설계변경(‘설계변경 대비표’: 계약 내역서에서 수량 바꾸고 신규 품목 → 확정 → 출장복명서·품의서) → 출장보고 → 기성. 현장 사진은 아래 카메라 버튼(보드판)으로 찍으면 날짜별로 정리돼요.','site'],
 ['⑥ 준공','cdone','공사 탭 › 3 준공. 준공계 → 준공검사 → 준공정산 → 에듀파인 지출 → 인수인계 → 하자.','cdone'],
 ['언제든','docs','<b>사업 폴더</b>: 절차마다 넣은 서류가 사업명/공종/단계/절차로 정리돼요(PC 폴더·구글 드라이브도 같은 모양). <b>현장사진</b>·<b>기록·보고</b>는 공사 중 아무 때나. 절차 카드의 ‘완료 표시’를 누르면 위 진행 막대가 다음 단계로 넘어가요.',null]];
function flowGuide(p,focus){p=p||curProj();closeSheet();var F=p?flowState(p):null;
  var h='<div class="es-head"><span class="es-ic">'+ico('layers')+'</span><div><b>사용 순서</b><div class="mini">'+(p?esc(p.name)+' 기준 — ✓는 끝난 단계, 굵은 테두리가 지금 단계':'사업을 하나 만들면 이 순서대로 안내해요.')+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><ol class="gd-ol">';
  USE_GD.forEach(function(g,i){var k=g[3],st=F&&k?(F.done[k]?' done':F.now===k?' now':''):'';
    h+='<li class="gd-li'+st+(focus&&focus===k?' foc':'')+'"><div><b>'+g[0]+(F&&k&&F.done[k]?' ✓':'')+'</b><div class="mini">'+g[2]+'</div></div>'+(k||g[1]==='home'||g[1]==='docs'?'<button type="button" data-gdg="'+g[1]+'">가기</button>':'')+'</li>'});
  h+='</ol>';if(focus==='fix'&&p&&(p.revs||[]).length<2)h+='<div class="con-hint">지금은 차수가 ‘'+esc(((p.revs||[])[0]||{}).label||'없음')+'’ 하나뿐이라 비교할 게 없어요. 업체 수정본이 오면 <button type="button" class="primary" id="gdRev">+ 수정본(새 차수) 넣기</button></div>';
  var ov=document.createElement('div');ov.className='esheet';ov.innerHTML='<div class="es-box" role="dialog" aria-label="사용 순서">'+h+'</div>';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});
  $('esX').addEventListener('click',closeSheet);var gr=$('gdRev');if(gr)gr.addEventListener('click',function(){revForm(p)});
  var foc=ov.querySelector('.gd-li.foc')||ov.querySelector('.gd-li.now');if(foc)setTimeout(function(){foc.scrollIntoView({block:'center'})},60);
  ov.querySelectorAll('[data-gdg]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.gdg;closeSheet();
    if(k==='home'){S.homeView='dash';setTab('home');return}if(k==='docs')return setTab('docs');
    if(!p){toast('먼저 홈에서 사업을 만들거나 골라 주세요.');S.homeView='dash';setTab('home');return}flowGoStage(p,k)})})}
document.addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('[data-guide]');if(g){e.preventDefault();flowGuide()}});
/* 내역 대조에 넣은 엑셀은 열린 차수에도 보관 — 공사발주·설계변경이 그대로 가져가게 */
var _qaAdd1=qaAddFiles;qaAddFiles=async function(list){var a=[].slice.call(list).filter(function(f){return /\.xlsx$/i.test(f.name)});var res=await _qaAdd1(list);
  try{var p=curProj(),r=curRev();if(p&&r&&a.length){var L=S.projs,P=L.filter(function(x){return x.id===p.id})[0],R=P&&P.revs.filter(function(x){return x.id===r.id})[0];if(R){R.xlsx=R.xlsx||[];var n=0;
    for(var i=0;i<a.length;i++){if(R.xlsx.some(function(x){return x.name===a[i].name&&x.size===a[i].size}))continue;R.xlsx=R.xlsx.filter(function(x){return x.name!==a[i].name});R.xlsx.push(await fileRec(a[i]));n++}
    if(n){await PDB.save(L);toast('‘'+R.label+'’ 차수에 내역서 '+n+'개도 보관했어요 — 공사발주에서 그대로 가져가요.',4000)}}}}catch(e){}
  return res};

/* ===================== v6.0 단계별 구조: 아래 탭 사업·설계·검토·공사·준공 + 어디서나 카메라 + 자료실은 오른쪽 위 메뉴 =====================
   설계용역은 사업(묶음) 한 건 — 전기·통신·소방을 나누지 않음. 설계 자료(서류·계약·용역비)는 묶음의 대표 공종(bizLead)에 두고 PDB.save 때 형제 공종에 맞춰 줌(bizDesignSync) */
Object.assign(TAB_SUB,{home:'사업 현황',reg:'사업대장',cal:'달력',dsg:'설계',qty:'도면 보기',cdone:'준공'});
CON.unshift({id:'dsg',t:'설계',steps:[
 {id:'g_fee',t:'설계용역비 산출',d:'전기·통신·소방을 나누지 않고 한 건으로 설계를 발주해요. 총사업비로 설계용역비를 잡고, 산출서를 넣어 두세요(산출서 양식을 주시면 자동 산출서로 바꿔 드려요).',files:['설계용역비 산출서'],cats:['dfee'],act:'fee'},
 {id:'g_task',t:'과업지시서',d:'설계 과업지시서(과업내용서). 양식을 주시면 사업 정보로 자동 작성돼요.',files:['과업지시서'],cats:['dtask']},
 {id:'g_edu',t:'설계용역 품의(에듀파인)',d:'설계용역 계약의뢰 품의서 — 사업명·용역비·기간이 자동으로 들어가요. 에듀파인 자동 입력은 업무 PC 화면을 보고 붙일 예정이에요.',files:['품의서'],cats:['dedu'],act:'edu'},
 {id:'g_ct',t:'설계 계약',d:'계약서를 넣으면 업체·금액·착수일·납품일을 읽어 사업대장과 달력에 넣어요.',files:['설계용역 계약서'],cats:['dct'],act:'ct'},
 {id:'g_deliv',t:'설계 납품',d:'업체가 낸 도면·내역서는 검토 탭에서 차수(1차·2차·최종)로 검토하고, 최종본이 공사발주로 넘어가요.',files:['착수계','납품서'],cats:['ddeliv'],act:'dlv'}]});
function bizLead(p){if(!p)return p;var sib=bizSibs(p);if(sib.length<2)return p;var has=function(x){var sp=x.sup||{};return (sp.docs||[]).some(function(d){return /^g_/.test(d.step||'')})||Object.keys(sp.stepDone||{}).some(function(k){return /^g_/.test(k)})||((x.plan||{}).contracts||[]).some(function(c){return c.kind==='용역'})};return sib.filter(has)[0]||sib[0]}
function bizDesignSync(L){var by={};(L||[]).forEach(function(p){if(p.biz)(by[p.biz]=by[p.biz]||[]).push(p)});
  Object.keys(by).forEach(function(b){var G=by[b];if(G.length<2)return;var lead=null;G.forEach(function(x){if(lead)return;var sp=x.sup||{};if((sp.docs||[]).some(function(d){return /^g_/.test(d.step||'')})||Object.keys(sp.stepDone||{}).some(function(k){return /^g_/.test(k)})||((x.plan||{}).contracts||[]).some(function(c){return c.kind==='용역'}))lead=x});if(!lead)return;
    var lp=lead.plan||{},lc=(lp.contracts||[]).filter(function(c){return c.kind==='용역'}),ld=(lead.sup&&lead.sup.stepDone)||{};
    G.forEach(function(x){if(x===lead)return;var pl=x.plan=x.plan||{};['designer','designStart','designEnd','fee','orderDate'].forEach(function(k){if(lp[k]!=null&&lp[k]!==''&&pl[k]!==lp[k])pl[k]=lp[k]});
      if(!jEq((pl.contracts||[]).filter(function(c){return c.kind==='용역'}),lc)||(pl.contracts||[]).some(function(c){return lc.indexOf(c)>=0}))pl.contracts=(pl.contracts||[]).filter(function(c){return c.kind!=='용역'}).concat(jClone(lc));/* 같은 물건을 나눠 쓰면 한쪽을 되돌릴 때 다른 쪽이 망가진다 */var sd=supOf(x).stepDone=supOf(x).stepDone||{};Object.keys(sd).forEach(function(k){if(/^g_/.test(k)&&!ld[k])delete sd[k]});Object.keys(ld).forEach(function(k){if(/^g_/.test(k))sd[k]=ld[k]})})})}
var _pdbSave6=PDB.save;PDB.save=function(L){try{bizDesignSync(L)}catch(e){}return _pdbSave6.apply(PDB,arguments)};
function bizTotal(p){return bizSibs(p).reduce(function(a,x){return a+(+((x.plan||{}).budget)||0)},0)||(+((p.plan||{}).budget)||0)}
/* 설계 절차 카드 요약: 용역비·계약·납품 */
function dsgSummary(p,id){var L=bizLead(p),pl=L.plan||{},sib=bizSibs(p),h='';
  if(id==='g_fee'){var tot=bizTotal(p);h='<div class="con-sum"><b>설계용역비</b><div class="con-sr"><span>총사업비 '+(tot?wonS(tot)+'원':'— (사업 정보에서 공종별 사업비를 넣어 주세요)')+(sib.length>1?' <em class="mini">'+sib.map(function(x){return x.trade+' '+(x.plan&&x.plan.budget?wonS(x.plan.budget):'-')}).join(' · ')+'</em>':'')+'</span></div>'+
    '<div class="dsg-fee"><label>설계용역비(원)<input type="number" inputmode="numeric" id="dsFee" value="'+esc(pl.fee||'')+'" placeholder="예: 45000000"></label><label>또는 총사업비의 %<input type="number" step="0.01" inputmode="decimal" id="dsPct" placeholder="예: 3.5"></label><button type="button" class="primary" id="dsFeeOk">저장</button></div>'+(pl.fee&&tot?'<div class="mini">총사업비 대비 '+(pl.fee/tot*100).toFixed(2)+'% · 일금 '+korWon(+pl.fee)+'원</div>':'')+'</div>'}
  if(id==='g_ct'){var c=(pl.contracts||[]).filter(function(x){return x.kind==='용역'}).slice(-1)[0];h='<div class="con-sum"><b>설계 계약</b>'+(c?'<div class="con-sr"><span>'+esc(c.contractor||'업체 미상')+' · '+(c.amount?wonS(c.amount)+'원':'')+'</span></div><div class="mini">계약 '+esc(c.date||'-')+' · 착수 '+esc(c.start||'-')+' · 납품 '+esc(c.end||'-')+' — 사업대장·달력에 들어갔어요.</div><div class="tr-q" style="margin-top:6px"><button type="button" class="chip" data-gto="reg">사업대장</button><button type="button" class="chip" data-gto="cal">달력</button></div>':'<div class="mini">아직 계약서가 없어요. ‘서류 넣기’로 계약서(PDF)를 넣으면 자동으로 읽어요.</div>')+'</div>'}
  if(id==='g_deliv'){var R=[];sib.forEach(function(x){(x.revs||[]).forEach(function(r){R.push(x.trade+' '+r.label)})});h='<div class="con-sum"><b>도면검토</b><div class="mini">'+(R.length?'차수 '+R.length+'개: '+esc(R.join(', ')):'아직 받은 도면이 없어요.')+'</div><div class="tr-q" style="margin-top:6px"><button type="button" class="chip" id="dsRev">+ 받은 도면·내역 넣기(차수)</button><button type="button" class="chip" data-gto="qty">검토 탭으로</button></div></div>'}
  return h}
var _renderCon6=renderCon;renderCon=function(gid){if(gid!=='dsg')return _renderCon6.apply(this,arguments);var p0=curProj(),L=bizLead(p0);if(p0&&L&&L.id!==p0.id){S.cur={p:L.id,r:null};try{localStorage.setItem('ed-cur',JSON.stringify(S.cur))}catch(e){}}var r=_renderCon6.apply(this,arguments),box=$('v-dsg'),p=curProj();if(!box||!p)return r;
  var tm=box.querySelector('.trd-mini');if(tm)tm.outerHTML='<div class="mini dsg-one">'+esc(p.bizName||p.name)+' — '+bizSibs(p).map(function(x){return x.trade}).join('·')+' 묶어서 설계 1건</div>';
  box.querySelectorAll('details[data-cs]').forEach(function(d){var h=dsgSummary(p,d.dataset.cs);if(!h)return;var act=d.querySelector('.con-act'),w=document.createElement('div');w.innerHTML=h;if(act)act.parentNode.insertBefore(w.firstChild,act);else d.appendChild(w.firstChild)});
  var fo=$('dsFeeOk');if(fo)fo.addEventListener('click',function(){var v=+$('dsFee').value||0,pc=parseFloat($('dsPct').value),tot=bizTotal(p);if(!v&&pc&&tot)v=Math.floor(tot*pc/100/1000)*1000;if(!v){toast('설계용역비나 %를 넣어 주세요.');return}planOf(p).fee=v;PDB.save(S.projs).then(function(){toast('설계용역비 '+wonS(v)+'원 — 품의서에 자동으로 들어가요.');renderCon('dsg')})});
  box.querySelectorAll('[data-gto]').forEach(function(b){b.addEventListener('click',function(){setTab(b.dataset.gto)})});var dr=$('dsRev');if(dr)dr.addEventListener('click',function(){revForm(p0||p)});
  return r};
/* 사업대장: 계약(설계용역 1건 + 공종별 공사)을 한 표로 */
function regRows(){var R=[],seen={};(S.projs||[]).forEach(function(p){var key=p.biz||p.id;if(!seen[key]){seen[key]=1;var L=bizLead(p),c=((L.plan||{}).contracts||[]).filter(function(x){return x.kind==='용역'}).slice(-1)[0]||{},pl=L.plan||{};R.push({p:L,biz:p.bizName||p.name,kind:'설계용역',trade:bizSibs(p).map(function(x){return x.trade}).join('·')||p.trade||'',vendor:c.contractor||pl.designer||'',amount:+c.amount||+pl.fee||0,date:c.date||'',start:c.start||pl.designStart||'',end:c.end||pl.designEnd||'',ct:!!c.contractor,year:pl.year||''})}
    var cc=((p.plan||{}).contracts||[]).filter(function(x){return x.kind!=='용역'}).slice(-1)[0]||{},I=(p.sup&&p.sup.info)||{},pp=p.plan||{};R.push({p:p,biz:p.bizName||p.name,kind:'공사',trade:p.trade||'',vendor:cc.contractor||I.vendor||pp.builder||'',amount:+cc.amount||0,date:cc.date||'',start:cc.start||I.start||pp.buildStart||'',end:cc.end||I.end||pp.buildEnd||'',ct:!!cc.contractor,budget:+pp.budget||0,year:pp.year||''})});return R}
/* 달력: 계약일·착수·납품·착공·준공 + 처리 중 기록 */
function calEvents(){var E=[];regRows().forEach(function(r){var lab=r.kind==='설계용역'?'설계':r.trade+' 공사';[['date','계약'],['start',r.kind==='설계용역'?'착수':'착공'],['end',r.kind==='설계용역'?'납품':'준공']].forEach(function(k){var d=r[k[0]];if(d&&/^\d{4}-\d{2}-\d{2}/.test(d))E.push({d:d.slice(0,10),t:lab+' '+k[1],biz:r.biz,p:r.p,k:k[0],kind:r.kind})})});
  (S.projs||[]).forEach(function(p){((p.sup&&p.sup.logs)||[]).forEach(function(l){if(l.date&&/^\d{4}-\d{2}-\d{2}/.test(l.date)&&l.st!=='ok')E.push({d:l.date.slice(0,10),t:l.kind+(l.title?' · '+l.title:''),biz:p.bizName||p.name,p:p,k:'log'})})});return E}
/* 사진을 어느 사업에 */
function projPick(){closeSheet();var L=(S.projs||[]).slice().sort(function(a,b){return (b.mt||b.ts||0)-(a.mt||a.ts||0)}),ov=document.createElement('div');ov.className='esheet';
  ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('home')+'</span><div><b>어느 사업 사진인가요?</b><div class="mini">고른 사업으로 사진이 정리돼요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+(L.length?L.map(function(p){return '<button type="button" class="cs-r" data-pp="'+esc(p.id)+'"><span>'+esc(p.name)+'</span><em class="mini">'+esc(((p.plan||{}).school)||'')+'</em></button>'}).join(''):'<div class="mini">사업이 아직 없어요.</div>')+'</div>';
  document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});$('esX').addEventListener('click',closeSheet);
  ov.querySelectorAll('[data-pp]').forEach(function(b){b.addEventListener('click',function(){S.cur={p:b.dataset.pp,r:null};try{localStorage.setItem('ed-cur',JSON.stringify(S.cur))}catch(e){}closeSheet();toast('‘'+(curProj()||{}).name+'’ 사업으로 바꿨어요.');renderTabs()})})}
/* 오른쪽 위 자료실 */
function refMenu(){closeSheet();var ov=document.createElement('div');ov.className='esheet';var L=[['elem','시공요소 사전','기구·배관·케이블별 내역 품목·품셈·감독 포인트'],['kec','법규 검색','KEC·전기공사업법·소방 기준 원문'],['gd','검토 노트','분야별 검토 항목'],['flow','업무 흐름지도','설계→공사→준공 절차와 근거 법령']];
  ov.innerHTML='<div class="es-box"><div class="es-head"><span class="es-ic">'+ico('book')+'</span><div><b>자료실</b><div class="mini">필요할 때 찾아보는 참고 자료예요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+L.map(function(x){return '<button type="button" class="cs-r" data-rf="'+x[0]+'"><span><b>'+x[1]+'</b></span><em class="mini">'+x[2]+'</em></button>'}).join('')+'<button type="button" class="cs-r" data-rf="guide"><span><b>사용 순서</b></span><em class="mini">이 앱을 처음부터 끝까지 쓰는 법</em></button></div>';
  document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});$('esX').addEventListener('click',closeSheet);
  ov.querySelectorAll('[data-rf]').forEach(function(b){b.addEventListener('click',function(){closeSheet();if(b.dataset.rf==='guide')flowGuide();else setTab(b.dataset.rf)})})}
(function(){var hb=document.querySelector('.hbtns');if(!hb)return;var b=document.createElement('button');b.type='button';b.id='refBtn';b.className='ref-btn';b.setAttribute('aria-label','자료실');b.innerHTML=ico('book')+'<span>자료</span>';b.addEventListener('click',refMenu);hb.insertBefore(b,hb.firstChild)})();

/* ===================== v7.0 새 구조(2026-12 사용자와 시안으로 정함 — 처음부터 단순하게) =====================
   아래 메뉴 5개: 홈(사업 카드·오늘 할 일) · 달력 · 사진 · 서류 · 더보기. 진행 막대·작은 탭·'바로 가기'는 없앰.
   사업을 누르면 단계 카드(설계→검토→공사→준공)를 좌우로 넘김 — 지금 할 일 하나만 펼쳐지고 버튼은 1~2개(renderPj·pjModel).
   도면은 검토 카드에서 열고, 위 막대는 ← · 목록 · 도면 · 자동 검토 · 내역 대조 · ⋯ 만. 옛 화면들(절차·서식·자료)은 더보기에서. */
ICON.cal='<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>';ICON.dots='<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>';ICON.back='<path d="M15 5 8 12l7 7"/>';
Object.assign(TAB_SUB,{cls:'목록',qty:'도면',sum:'자동 검토',qa:'내역 대조'});
var V7={open:{},stage:null,tr:null};
function v7save(){try{localStorage.setItem('ed-cur',JSON.stringify(S.cur))}catch(e){}}
function v7go(id,tab){var p=(S.projs||[]).filter(function(x){return x.id===id})[0];if(!p)return;S.cur={p:p.id,r:(S.cur&&S.cur.p===p.id)?S.cur.r:null};v7save();V7.stage=null;V7.tr=null;setTab(tab||'pj')}
function sdOf(x,id){return !!(((x.sup||{}).stepDone||{})[id])}
function hasDoc(x,id){return docsOf(x).some(function(d){return stepOfDoc(d)===id})}
function eduHas(x,f){return (x.edu||[]).some(function(e){return e.form===f})}
function revsOf(x){return (x.revs||[]).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0)})}
function wonK(v){v=+v||0;return v>=1e8?(Math.round(v/1e7)/10)+'억':v>=1e4?Math.round(v/1e4).toLocaleString()+'만':v.toLocaleString()}
/* 사업 하나의 단계·할 일 모델. x = 공사·준공을 볼 공종 */
function pjModel(p,x){var sib=bizSibs(p);if(!sib.length)sib=[p];var L=bizLead(p),lp=L.plan||{},M=[];x=x||p;
  var it=function(k,t,done,sum,body){return {k:k,t:t,done:!!done,sum:sum||'',body:body||''}};
  var lc=ctOf(L,'용역');
  M.push({k:'dsg',t:'설계',items:[
    it('d1','설계용역비 · 과업지시서',sdOf(L,'g_fee')||(lp.fee&&(hasDoc(L,'g_fee')||hasDoc(L,'g_task'))),lp.fee?wonS(lp.fee)+'원'+(hasDoc(L,'g_fee')?' · 산출서':'')+(hasDoc(L,'g_task')?' · 과업지시서':''):'','fee'),
    it('d2','설계용역 품의',sdOf(L,'g_edu')||eduHas(L,'design')||hasDoc(L,'g_edu'),eduHas(L,'design')?'품의서 작성함':'','edu'),
    it('d3','설계 계약',!!lc,lc?(lc.contractor||'')+' · '+(lc.amount?wonS(lc.amount)+'원':'')+(lc.start||lc.end?' · '+(lc.start||'?')+'~'+(lc.end||'?'):''):'','dct')]});
  var nR=Math.max.apply(null,sib.map(function(s){return revsOf(s).length}).concat([0])),fin=sib.some(function(s){return (s.revs||[]).some(function(r){return r.final})||hasDoc(s,'o_design')}),R=[];
  for(var k=1;k<=Math.max(1,nR);k++)R.push(it('r'+k,k+'차 도면검토',k<nR||fin,(function(k){var a=[];sib.forEach(function(s){var r=revsOf(s)[k-1];if(r)a.push(s.trade+' '+r.label)});return a.join(' · ')})(k),'rev:'+k));
  if(!fin&&nR>=1)R.push(it('rn','수정본 받기 (다음 차수)',false,'','next'));
  R.push(it('rf','최종 납품 확정',fin,fin?'공사 단계로 넘김':'','final'));
  M.push({k:'rev',t:'검토',items:R});
  var xc=ctOf(x,'공사'),xs=supOf(x),nl=(xs.logs||[]).length,ch=((xs.chg||{}).rounds||[]).length;
  var doneS=sdOf(x,'d_report')||hasDoc(x,'d_report')||hasDoc(x,'d_insp')||sdOf(x,'d_insp');
  M.push({k:'con',t:'공사',items:[
    it('c1','공사 발주 서류',sdOf(x,'o_edu')||eduHas(x,'order'),eduHas(x,'order')?'공사 품의서 작성함'+(eduHas(x,'gov')?' · 관급 품의':''):'','order'),
    it('c2','공사 계약',!!xc,xc?(xc.contractor||'')+' · '+(xc.amount?wonS(xc.amount)+'원':'')+(xc.start||xc.end?' · '+(xc.start||'?')+'~'+(xc.end||'?'):''):'','cct'),
    it('c3','공사 중',doneS,'기록 '+nl+' · 설계변경 '+ch+'회','mid')]});
  M.push({k:'done',t:'준공',items:[
    it('e1','준공계 · 준공검사',doneS,hasDoc(x,'d_insp')?'준공검사 서류 있음':'','dins'),
    it('e2','준공정산',eduHas(x,'done')||hasDoc(x,'d_settle')||sdOf(x,'d_pay'),eduHas(x,'done')?'준공금 품의서 작성함':'','settle'),
    it('e3','인수인계 · 하자',sdOf(x,'d_hand'),'','hand')]});
  var cur=null;M.forEach(function(s,i){s.n=s.items.filter(function(t){return t.done}).length;s.ok=s.n===s.items.length;if(cur==null&&!s.ok)cur=i;s.items.forEach(function(t){t.cur=false})});if(cur==null)cur=3;
  var ci=M[cur].items.filter(function(t){return !t.done})[0];if(ci)ci.cur=true;return {M:M,cur:cur,next:ci?M[cur].t+' · '+ci.t:'모두 끝남',L:L,sib:sib,x:x}}
/* ---------- 홈 ---------- */
/* ---------- 사업 화면: 좌우 단계 카드 ---------- */
function pjUp(x,step,acc){var i=document.createElement('input');i.type='file';i.multiple=true;if(acc)i.accept=acc;i.addEventListener('change',async function(){var f=[].slice.call(i.files);if(!f.length)return;try{await stepUpload(x,step,f)}catch(e){toast('넣지 못했어요: '+(e&&e.message||e),5000)}if(S.tab==='pj')renderPj()});i.click()}
function pjMark(x,id){var sd=supOf(x).stepDone=supOf(x).stepDone||{};if(sd[id])delete sd[id];else sd[id]=Date.now();PDB.save(S.projs).then(renderPj)}
function pjRevRow(s,r,k){return '<div class="v7-row"><b>'+esc(s.trade||'')+'</b><span>'+(r?esc(r.label)+(r.pdf?' · 도면':'')+((r.xlsx||[]).length?' · 내역 '+r.xlsx.length:'')+(r.final?' · <em class="v7-ok">최종</em>':''):'아직 안 받음')+'</span>'+(r?'<button type="button" class="v7-btn s p" data-ro="'+esc(s.id)+'|'+esc(r.id)+'">열기</button>':'<button type="button" class="v7-btn s" data-radd="'+esc(s.id)+'">도면 넣기</button>')+(r?'<button type="button" class="ed-x" data-rse="'+esc(s.id+'|'+r.id)+'" aria-label="이름·현장 바꾸기, 지우기">'+ico('more')+'</button>':'')+'</div>'}
function pjBody(m,t){var x=m.x,L=m.L,lp=L.plan||{},sib=m.sib,b='';
  var B=function(a,lab,p){return '<button type="button" class="v7-btn'+(p?' p':'')+'" data-a="'+a+'">'+lab+'</button>'};
  var done=function(id){return '<button type="button" class="linkbtn v7-mk" data-mk="'+id+'">'+(t.done?'완료 취소':'완료로 표시')+'</button>'};
  switch(t.body){
   case 'fee':var tot=bizTotal(L);b='<p>전기·통신·소방을 묶어서 설계 1건으로 발주해요.'+(tot?' 총사업비 '+wonS(tot)+'원.':' 사업 정보에서 공종별 사업비를 넣어 주세요.')+'</p><div class="v7-fee"><label>설계용역비(원)<input type="number" inputmode="numeric" id="v7Fee" value="'+esc(lp.fee||'')+'"></label><label>또는 총사업비의 %<input type="number" step="0.01" inputmode="decimal" id="v7Pct"></label><button type="button" class="v7-btn p" id="v7FeeOk">저장</button></div><div class="v7-btns">'+B('up:L:g_fee','산출서 넣기')+B('up:L:g_task','과업지시서 넣기')+'</div>'+done('L:g_fee');break;
   case 'edu':b='<p>사업명·용역비·기간이 자동으로 들어간 설계용역 계약의뢰 품의서예요.</p><div class="v7-btns">'+B('edu:L:design','품의서 만들기',1)+'</div>'+done('L:g_edu');break;
   case 'dct':b='<p>계약서(PDF)를 넣으면 업체·금액·착수·납품일을 읽어 사업대장과 달력에 넣어요.</p><div class="v7-btns">'+B('up:L:g_ct','계약서 넣기',1)+'</div>';break;
   case 'next':b='<p>의견서를 보낸 뒤 업체가 고친 도면·내역을 받으면 공종별로 넣으세요. 앞 차수와 자동으로 비교해요.</p>'+sib.map(function(s){return '<div class="v7-row"><b>'+esc(s.trade||'')+'</b><span>'+revsOf(s).length+'개 차수</span><button type="button" class="v7-btn s" data-radd="'+esc(s.id)+'">수정본 넣기</button></div>'}).join('');break;
   case 'final':b='<p>최종본을 정하면 그 도면·내역서가 공사발주로 넘어가요.</p>'+sib.map(function(s){var r=revsOf(s).slice(-1)[0];return '<div class="v7-row"><b>'+esc(s.trade||'')+'</b><span id="v7m_'+esc(s.id)+'">'+(r?esc(r.label)+(r.final?' · 최종':''):'도면 없음')+'</span>'+(r&&!r.final?'<button type="button" class="v7-btn s p" data-fin="'+esc(s.id)+'|'+esc(r.id)+'">최종으로</button>':'')+(r?'<button type="button" class="v7-btn s" data-mon="'+esc(s.id)+'">금액 읽기</button>':'')+'</div>'}).join('');break;
   case 'order':b='<p>최종 납품 내역서의 공사금액·관급자재 금액이 품의서에 자동으로 들어가요.</p><div class="v7-btns">'+B('edu:x:order','공사 품의서',1)+B('edu:x:gov','관급자재 품의서')+B('up:x:o_boq','발주 서류 넣기')+'</div>'+done('x:o_edu');break;
   case 'cct':b='<p>계약서를 넣으면 업체·금액·착공·준공일이 공사대장과 달력에 들어가요.</p><div class="v7-btns">'+B('up:x:o_ct','계약서 넣기',1)+'</div>';break;
   case 'mid':b='<div class="v7-btns">'+B('form:silj','실정보고')+B('chg','설계변경')+B('trip','출장복명서',1)+B('form:gisung_insp','기성 검사조서')+B('edu:x:gisung','기성금 품의')+B('up:x:o_ct','변경계약서 넣기')+'</div>';break;
   case 'dins':b='<div class="v7-btns">'+B('form:done_insp','준공검사 조서',1)+B('form:done_req','준공계 양식')+B('up:x:d_insp','서류 넣기')+'</div>'+done('x:d_report');break;
   case 'settle':b='<p>보험료·공사내용 정산 내역서를 넣고 준공금 지급 품의서를 만들어요.</p><div class="v7-btns">'+B('up:x:d_settle','정산내역서 넣기')+B('edu:x:done','준공금 품의서',1)+'</div>'+done('x:d_pay');break;
   case 'hand':b='<div class="v7-btns">'+B('form:handover','인수인계서')+B('form:defect','하자검사 조서')+'</div>'+done('x:d_hand');break;
   default:var mm=/^rev:(\d+)/.exec(t.body);if(mm){var k=+mm[1];b=sib.map(function(s){return pjRevRow(s,revsOf(s)[k-1],k)}).join('')+'<p class="v7-note">열면 도면을 읽고(처음 한 번은 시간이 걸려요) 자동 검토 결과와 함께 보여 줘요. 이상한 곳은 ‘검토 표시’로 핀을 꽂으면 의견서에 들어가요.</p>'}}
  return b}
/* ---------- 사진·서류 위에 사업 고르기 ---------- */
function pjChip(){var p=curProj();return '<button type="button" class="v7-pick" data-pick="1">'+ico('home')+'<span>'+(p?esc(p.name):'사업 고르기')+'</span><em>바꾸기 ▾</em></button>'}


/* 사업 고르기 뒤엔 지금 화면 다시 그리기 */
/* ---------- 그리기 바꿔 끼우기 ---------- */
var renderHome=function(){if(S.tab==='pj')renderPj();else if(S.tab==='home')renderHome7();else if(S.tab==='photo'||S.tab==='docs'||S.tab==='more')renderTabs()};
function v7backBar(sb,lab,to){sb.innerHTML='<button type="button" class="v7-rb-back" id="v7RB">'+ico('back')+'<span>'+esc(lab)+'</span></button><span class="v7-rb-t">'+esc(TAB_SUB[S.tab]||'')+'</span>';$('v7RB').addEventListener('click',function(){setTab(to)})}
/* 달력·사업대장에서 누르면 사업 화면으로 */


(function(){var m=$('modeMdl');if(!m)return;var b=document.createElement('button');b.type='button';b.id='v7Tools';b.setAttribute('aria-pressed','false');b.textContent='⋯';b.title='도구 더 보기(심벌 지정·보정·모델링)';b.addEventListener('click',function(){var on=document.body.classList.toggle('v7-tools');b.setAttribute('aria-pressed',on);b.textContent=on?'접기':'⋯'});m.parentNode.appendChild(b)})();
/* 도면이 아닌 PDF 알림: 도면번호를 거의 못 찾으면 */
var _scanAll7=scanAll;scanAll=async function(){S.scanOn=true;var r;try{r=await _scanAll7.apply(this,arguments)}finally{S.scanOn=false}try{var R=S.idx||[],n=R.filter(function(x){return x.no}).length;var wk='';try{wk=String(scanKey())}catch(e){}var W=[];try{W=JSON.parse(localStorage.getItem('ed-nowarn')||'[]')}catch(e){}if(R.length>=4&&n/R.length<0.2&&W.indexOf(wk)<0){try{W.push(wk);localStorage.setItem('ed-nowarn',JSON.stringify(W.slice(-60)))}catch(e){}toast('도면번호를 거의 못 찾았어요('+n+'/'+R.length+'쪽). 도면이 아니라 일반 서류라면 ‘서류’에 넣어 주세요. 도면이면 표제란 모양이 달라서예요 — 파일을 보내 주시면 읽게 고쳐 드려요. (이 파일은 다시 알리지 않아요)',8000)}}catch(e){}return r};

/* ===================== v7.1 홈 = 대시보드+달력+사업 카드, 아래 메뉴 '사업'(진행 현황), 날짜는 계약서로 자동, 나라장터 입찰·개찰, 관급자재 발주내역서 ===================== */
/* 홈: 숫자 4칸 + 이번 달 달력(점) + 고른 날 일정 + 사업 카드 */
var renderHome7=function(){var box=$('v-home');if(!box)return;var L=S.projs||[],now=new Date(),seen={},B=[];L.forEach(function(p){var k=p.biz||p.id;if(!seen[k]){seen[k]=1;B.push(p)}});
  var E=calEvents(),ym=S.hYm||ymd().slice(0,7),y=+ym.slice(0,4),m=+ym.slice(5,7),first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),st=first.getDay(),today=ymd(),by={};E.forEach(function(e){if(e.d.slice(0,7)===ym)(by[e.d]=by[e.d]||[]).push(e)});
  var act=B.filter(function(p){var c=bizStage(p).cur;return c<3}).length,mon=E.filter(function(e){return e.d.slice(0,7)===today.slice(0,7)}).length,amt=regRows().reduce(function(a,r){return a+(r.ct?r.amount:0)},0),todo=L.reduce(function(a,p){return a+((p.sup&&p.sup.logs)||[]).filter(function(l){return l.st!=='ok'}).length},0);
  var wk=['일','월','화','수','목','금','토'],h='<div class="v7-hello">'+(now.getMonth()+1)+'월 '+now.getDate()+'일 '+wk[now.getDay()]+'요일</div>';
  h+='<div class="v71-kpi"><button type="button" data-hg="prog"><b>'+act+'</b><span>진행 중 사업</span></button><button type="button" data-hg="cal"><b>'+mon+'</b><span>이번 달 일정</span></button><button type="button" data-hg="prog"><b>'+(amt?wonK(amt):'0')+'</b><span>계약금액</span></button><button type="button" data-hg="prog"><b>'+todo+'</b><span>처리할 기록</span></button></div>';
  var sel=S.hDay&&S.hDay.slice(0,7)===ym?S.hDay:null;
  h+='<div class="v71-cal"><div class="v71-ch"><button type="button" class="v7-ib" id="hPv" aria-label="이전 달">‹</button><b>'+y+'년 '+m+'월</b><button type="button" class="v7-ib" id="hNx" aria-label="다음 달">›</button></div><div class="v71-g">'+wk.map(function(w,i){return '<span class="w'+(i===0?' sun':i===6?' sat':'')+'">'+w+'</span>'}).join('');
  for(var i=0;i<st;i++)h+='<span></span>';
  for(var d=1;d<=days;d++){var ds=y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'),ev=by[ds]||[],wd=(st+d-1)%7;h+='<button type="button" class="d'+(ds===today?' td':'')+(ds===sel?' sl':'')+(wd===0?' sun':wd===6?' sat':'')+'" data-hd="'+ds+'">'+d+(ev.length?'<i>'+ev.slice(0,3).map(function(e){return '<em class="k-'+e.k+'"></em>'}).join('')+'</i>':'')+'</button>'}
  h+='</div>';var list=(sel?(by[sel]||[]):E.filter(function(e){return e.d>=today})).filter(function(e){return e.p}).slice(0,4);
  h+='<div class="v71-el"><div class="mini">'+(sel?esc(sel.slice(5).replace('-','월 '))+'일':'다가오는 일정')+'</div>'+(list.length?list.map(function(e){return '<button type="button" class="v7-todo" data-hp="'+esc(e.p.id)+'"><i>'+(e.d===today?'오늘':esc(e.d.slice(5).replace('-','.')))+'</i><span>'+esc((e.biz||'').split(' · ')[0])+' · '+esc(e.t)+'</span></button>'}).join(''):'<div class="v7-note">'+(sel?'이 날 일정이 없어요.':'일정이 없어요. 계약서를 넣으면 착수·납품·착공·준공일이 자동으로 들어와요.')+'</div>')+'</div></div>';
  h+='<div class="v7-sec v71-sh"><span>사업 '+B.length+'</span><button type="button" class="linkbtn" data-hg="prog">진행 현황 전체 ›</button></div>';
  if(!B.length)h+='<div class="v7-empty"><b>아직 사업이 없어요</b><span>‘+ 새 사업’으로 사업명·학교·공종(전기·통신·소방)·사업비만 넣으면 시작돼요. 날짜·업체는 계약서를 넣으면 자동으로 채워져요.</span></div>';
  B.forEach(function(p){var mo=bizStage(p),sib=mo.sib,tot=bizTotal(p),pl=p.plan||{};h+='<button type="button" class="v7-pc" data-hp="'+esc(mo.x.id)+'"><span class="v71-pt"><b>'+esc(p.bizName||p.name)+'</b><span class="v71-tg">'+sib.map(function(s){return '<em>'+esc(s.trade||'')+'</em>'}).join('')+'</span></span><span class="v7-s">'+esc([pl.school,tot?'사업비 '+wonK(tot):''].filter(Boolean).join(' · ')||'사업비를 넣으면 여기 보여요')+'</span>'+v71bar(mo)+pcNext(mo,sib)+'</button>'});
  h+='<button type="button" class="v7-add" id="v7New">+ 새 사업</button>';
  box.innerHTML=h;box.querySelectorAll('[data-hp]').forEach(function(b){b.addEventListener('click',function(){v7go(b.dataset.hp)})});box.querySelectorAll('[data-hg]').forEach(function(b){b.addEventListener('click',function(){setTab(b.dataset.hg)})});$('v7New').addEventListener('click',function(){projForm()});
  var mv=function(k){var dt=new Date(y,m-1+k,1);S.hYm=dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0');S.hDay=null;renderHome7()};$('hPv').addEventListener('click',function(){mv(-1)});$('hNx').addEventListener('click',function(){mv(1)});
  box.querySelectorAll('[data-hd]').forEach(function(b){b.addEventListener('click',function(){S.hDay=S.hDay===b.dataset.hd?null:b.dataset.hd;renderHome7()})})};
function v71bar(mo){return '<span class="v71-bar">'+mo.M.map(function(s,i){var c=s.ok||s.skip?'d':i===mo.cur?'c':'';return '<span class="'+c+'"><i style="--p:'+(s.ok||s.skip?100:Math.round(s.n/s.items.length*100))+'%"></i><em>'+s.t+'</em></span>'}).join('')+'</span>'}
/* 사업 탭: 모든 사업 진행 현황(설계 1건 + 공종별) */
/* 단계 판단 고침: 뒤 단계가 이미 움직였으면 앞 단계는 '건너뜀'(앱 밖에서 함)으로 보고 지금 단계로 치지 않음. 빈 계약은 계약으로 안 봄 */
var ctOf=function(x,k){return (((x.plan||{}).contracts)||[]).filter(function(c){return (k==='용역'?c.kind==='용역':c.kind!=='용역')&&(c.contractor||c.amount)}).slice(-1)[0]||null};
var _pjModel71=pjModel;pjModel=function(p,x){var r=_pjModel71.apply(this,arguments),M=r.M,last=-1;
  /* 공사 단계에 나라장터 입찰·개찰 넣기 */
  var con=M.filter(function(s){return s.k==='con'})[0],xx=r.x,bids=(typeof g2bOf==='function'&&G2B)?g2bOf(xx):[],open=bids.filter(function(b){return b.top&&b.top.length||/개찰|낙찰/.test(b.status||'')})[0];
  if(con&&!con.items.some(function(t){return t.k==='c1b'})){con.items.splice(1,0,{k:'c1b',t:'입찰 · 개찰 (나라장터)',done:!!(open||ctOf(xx,'공사')),sum:bids.length?(bids[0].status||'')+' · '+(bids[0].name||''):'',body:'g2b'});con.n=con.items.filter(function(t){return t.done}).length;con.ok=con.n===con.items.length}
  M.forEach(function(s,i){if(s.n>0)last=i});
  M.forEach(function(s,i){s.skip=!s.ok&&i<last;s.items.forEach(function(t){t.cur=false;t.sum=String(t.sum||'').replace(/^[\s·.]+|[\s·.]+$/g,'').replace(/·\s*·/g,'·')})});
  var cur=null;M.forEach(function(s,i){if(cur==null&&!s.ok&&!s.skip)cur=i});if(cur==null)cur=3;var ci=M[cur].items.filter(function(t){return !t.done})[0];if(ci)ci.cur=true;r.cur=cur;r.next=ci?M[cur].t+' · '+ci.t:'모두 끝남';
  return r};
var _pjBody71=pjBody;pjBody=function(m,t){if(t.body==='g2b'){var x=m.x,L=(typeof g2bOf==='function'&&G2B)?g2bOf(x):[];return '<p>공사를 발주하면 우리 기관 이름으로 나라장터 공고·마감·개찰·1순위를 받아 와요. 이 사업과 맞는 공고는 자동으로 붙고, 아니면 ‘사업에 연결’을 누르세요.</p>'+(L.length?L.map(function(b){return g2bRow(b,x)}).join(''):'<div class="v7-note" style="margin-bottom:8px">'+(G2B&&G2B.updated?'아직 맞는 공고가 없어요.':'나라장터 정보를 아직 받지 않았어요.')+'</div>')+g2bInstBox()}
  var h=_pjBody71.apply(this,arguments);if(t.body==='order')h=h.replace('data-a="up:x:o_boq"','data-a="gov"').replace('발주 서류 넣기</button>','관급자재 내역서 만들기</button><button type="button" class="v7-btn" data-a="up:x:o_boq">발주 서류 넣기</button>');return h};

/* 사업 정보: 날짜·업체·용역비는 계약서에서 자동 — 처음엔 안 물어봄(필요하면 펼쳐서 고침) */
var _projForm71=projForm;projForm=function(p){_projForm71.apply(this,arguments);var ov=document.querySelector('.esheet');if(!ov)return;var ds=$('pfDs');if(!ds)return;var rows=[$('pfF')&&$('pfF').closest('.es-sec'),ds.closest('.g3'),$('pfBs').closest('.g3')].filter(Boolean);
  var pl=(p&&p.plan)||{},info=[pl.designStart||pl.designEnd?'설계 '+(pl.designStart||'?')+'~'+(pl.designEnd||'?'):'',pl.buildStart||pl.buildEnd?'공사 '+(pl.buildStart||'?')+'~'+(pl.buildEnd||'?'):'',pl.fee?'용역비 '+wonS(pl.fee)+'원':''].filter(Boolean).join(' · ');
  var d=document.createElement('details');d.className='v71-auto';d.innerHTML='<summary><b>날짜·용역비</b> <span class="mini">'+(info?esc(info):'계약서를 넣으면 자동으로 채워져요')+' · 직접 고치기 ▾</span></summary>';rows[0].parentNode.insertBefore(d,rows[0]);rows.forEach(function(r){d.appendChild(r)})};
/* ---------- 관급자재 발주내역서: 물품식별번호·수량·단가 → 갑지(물품가격+조달수수료)·내역서·물품 사진 xlsx ---------- */
/* 공감 도우미(PC 크롬·엣지 확장 프로그램, extension/) — 조달청 API·쇼핑몰 사진은 브라우저가 직접 못 받으므로(CORS) 확장이 대신 받아 줌. 휴대폰엔 없음 → 기존 방식(번호 복사·사진 넣기) */
var VEXT={ready:false,v:'',cb:{},n:0};
window.addEventListener('message',function(e){if(e.source!==window||!e.data||!e.data.volt)return;var m=e.data;if(m.volt==='ext-ready'){var was=VEXT.ready;VEXT.ready=true;VEXT.v=m.v||'';if(!was){var b=document.querySelector('.v71-gov'),o=b&&b.closest('.esheet');if(o&&typeof o._redraw==='function')o._redraw()}}else if(m.volt==='res'&&VEXT.cb[m.id]){VEXT.cb[m.id](m);delete VEXT.cb[m.id]}});
try{window.postMessage({volt:'ping'},'*')}catch(e){}
function vextCall(op,args){return new Promise(function(res,rej){if(!VEXT.ready)return rej(new Error('공감 도우미(확장 프로그램)가 없어요'));var id='q'+(++VEXT.n),t=setTimeout(function(){delete VEXT.cb[id];rej(new Error('확장 프로그램이 응답하지 않아요'))},30000);VEXT.cb[id]=function(m){clearTimeout(t);m.ok?res(m.data):rej(new Error(m.err||'가져오지 못했어요'))};window.postMessage({volt:'req',id:id,op:op,args:args},'*')})}
function g2bKeyAsk(){var v=prompt('공공데이터포털 일반 인증키(Decoding)를 넣으세요. 이 기기에만 저장돼요.\n(공공데이터포털에서 ‘조달청_나라장터 종합쇼핑몰 품목정보 서비스’ 활용신청이 돼 있어야 해요)',localStorage.getItem('ed-g2b-key')||'');if(v===null)return null;v=v.trim();if(v)localStorage.setItem('ed-g2b-key',v);else localStorage.removeItem('ed-g2b-key');return v}
/* 나라장터쇼핑몰 품목정보(getMASCntrctPrdctInfoList) — 확장은 주소만 대신 받아 오고 읽기는 앱이 함(앱만 고치면 됨) */
async function g2bItem(no,key){no=String(no||'').replace(/\D/g,'');if(!no)throw new Error('물품식별번호가 비어 있어요');var k=key.indexOf('%')>=0?key:encodeURIComponent(key);
  var r=await vextCall('fetch',{url:'https://apis.data.go.kr/1230000/at/ShoppingMallPrdctInfoService/getMASCntrctPrdctInfoList?serviceKey='+k+'&type=json&numOfRows=10&pageNo=1&prdctIdntNo='+no}),t=r.text||'',j;
  try{j=JSON.parse(t)}catch(e){var m=t.match(/<returnAuthMsg>([^<]+)|<errMsg>([^<]+)/);throw new Error('조달청 응답 오류: '+((m&&(m[1]||m[2]))||r.status)+(/SERVICE_KEY|등록되지|SERVICE ERROR/.test(t)?' — 인증키와 ‘나라장터 종합쇼핑몰 품목정보 서비스’ 활용신청을 확인해 주세요':''))}
  var h=j.response&&j.response.header;if(h&&h.resultCode!=='00')throw new Error('조달청: '+h.resultMsg);
  var it=j.response&&j.response.body&&j.response.body.items;it=Array.isArray(it)?it:(it&&it.item?[].concat(it.item):[]);var o=it.filter(function(x){return String(x.prdctIdntNo)===no})[0]||it[0];
  if(!o)throw new Error(no+' — 쇼핑몰(다수공급자계약) 품목에서 찾지 못했어요');var sp=o.prdctSpecNm||'',img=null;
  if(o.prdctImgUrl){try{var ir=await vextCall('fetch',{url:o.prdctImgUrl,as:'data'});if(ir.status===200&&/image/.test(ir.ct))img=ir.data}catch(e){}}
  return {no:String(o.prdctIdntNo||no),spec:sp,unit:o.prdctUnit||'',price:+o.cntrctPrceAmt||0,corp:o.cntrctCorpNm||'',maker:o.prdctMakrNm||'',ent:o.entrprsDivNm||'',mthd:o.cntrctMthdNm||'',
    cls:o.dtilPrdctClsfcNoNm||sp.split(',')[0].trim()||o.prdctClsfcNoNm||'',clsNo:o.dtilPrdctClsfcNo||o.prdctClsfcNo||'',org:String(o.prdctOrgplceNm||'').replace(/\[원산지\]/,''),end:o.cntrctEndDate||'',
    dlv:(o.dlvrTmlmtDaynum?o.dlvrTmlmtDaynum+'일':'')+(o.dlvrTmlmtDscrpt?' ('+o.dlvrTmlmtDscrpt+')':''),cond:o.prdctDlvryCndtnNm||'',rgn:o.prdctSplyRgnNm||'',vat:o.vatAplDivNm||'',smetpr:o.smetprCmptProdctYn==='Y',img:img}}
/* 물품식별번호 하나 조회 → 품목에 채움(단가·단위·규격·업체·사진) */
async function govFill(it){var key=localStorage.getItem('ed-g2b-key')||'';if(!key){key=g2bKeyAsk();if(!key)throw new Error('인증키가 필요해요')}
  var d=await g2bItem(it.no,key);it.g2b={spec:d.spec,corp:d.corp,maker:d.maker,ent:d.ent,mthd:d.mthd,cls:d.cls,clsNo:d.clsNo,org:d.org,end:d.end,dlv:d.dlv,cond:d.cond,rgn:d.rgn,vat:d.vat,smetpr:d.smetpr,price:d.price,unit:d.unit,ts:Date.now()};
  if(d.price)it.p=d.price;if(d.unit&&(!it.u||it.u==='EA'))it.u=d.unit;if(!it.s)it.s=d.spec;if(!it.n)it.n=d.cls||d.spec.split(',')[0];
  if(d.img){var bl=await (await fetch(d.img)).blob(),rec=await fileRec(new File([bl],'g2b_'+it.no+'.jpg',{type:bl.type||'image/jpeg'}));it.img=rec.fid;it.imgType=bl.type||'image/jpeg'}
  return it}
function govOf(x){var sp=supOf(x);if(!sp.gov)sp.gov={rate:0.54,items:[]};return sp.gov}
async function govFromBoq(x){var D=docsOf(x),cand=[];D.forEach(function(d){if(/\.xlsx$/i.test(d.name)&&/o_design|o_boq|o_ct|s_change/.test(stepOfDoc(d)))cand.push(d)});(x.revs||[]).slice().reverse().forEach(function(r){(r.xlsx||[]).forEach(function(f){cand.push(f)})});
  for(var i=0;i<cand.length;i++){try{var bl=await PDB.get(cand[i].fid);if(!bl)continue;var sh=await readXlsx(await bl.arrayBuffer()),B=boqItems(sh);if(!B)continue;var cls=grpClass(sh,B.groups),out=B.items.filter(function(it){var c=cls[it.g];return (c==='gown'||c==='gcon')&&!/조달\s*수수료|수수료/.test(it.n)});
      if(out.length)return {name:cand[i].name,items:out.map(function(it){var m=String(it.note||'').match(/\d{8}\s*-?\s*\d{8}|\d{10,16}/);return {id:pid(),no:m?m[0].replace(/\s/g,''):'',n:it.n,s:it.s||'',u:it.u||'',q:+it.q||0,p:+it.mp||+it.tp||0,g:it.g,cls:cls[it.g]}})}}catch(e){}}
  return null}
function govForm(x){closeSheet();var G=govOf(x),ov=document.createElement('div');ov.className='esheet';document.body.appendChild(ov);ov.addEventListener('click',function(ev){if(ev.target===ov)closeSheet()});
  function sum(){var a=0;G.items.forEach(function(it){a+=Math.floor((+it.q||0)*(+it.p||0))});var f=a?Math.max(0,Math.ceil(a*(+G.rate||0)/100/1000-1e-9)*1000):0;return {a:a,f:f,t:a+f}}
  function draw(){var S2=sum(),h='<div class="es-box v71-gov"><div class="es-head"><span class="es-ic">'+ico('table')+'</span><div><b>관급자재 발주내역서</b><div class="mini">'+esc(x.name)+' — 물품식별번호·수량·단가를 넣으면 갑지(물품가격+조달수수료)·내역서·물품 사진 시트로 엑셀을 만들어요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>';
    h+='<div class="v71-rate"><label for="gvRate">조달수수료율</label><input type="number" step="0.01" inputmode="decimal" id="gvRate" value="'+esc(G.rate)+'"><span>%</span><button type="button" class="linkbtn" id="gvR0">기본값 0.54%</button></div><div class="v7-btns" style="margin:4px 0 10px"><button type="button" class="v7-btn" id="gvBoq">내역서에서 관급 품목 불러오기</button><button type="button" class="v7-btn" id="gvAdd">+ 품목</button><button type="button" class="v7-btn" id="gvShop">나라장터 쇼핑몰 열기</button></div>'+(VEXT.ready?'<div class="v71-ext ok"><b>공감 도우미 연결됨</b><span>물품식별번호만 넣고 누르면 품명규격·단가·업체·사진을 나라장터에서 채워요.</span><button type="button" class="primary" id="gvFillAll">나라장터에서 모두 채우기</button><button type="button" class="linkbtn" id="gvKey">'+(localStorage.getItem('ed-g2b-key')?'인증키 바꾸기':'인증키 넣기')+'</button></div>':'<div class="v71-ext"><b>단가·사진 자동으로 채우기 (PC)</b><span>PC 크롬·엣지에 ‘공감 도우미’를 설치하면 물품식별번호로 나라장터 단가·사진을 가져와요. 휴대폰은 지금처럼 직접 넣어요.</span><a class="linkbtn" href="volt-helper.zip" download>공감 도우미 받기(.zip)</a><button type="button" class="linkbtn" id="gvHow">설치 방법</button></div>');
    h+=G.items.length?G.items.map(function(it,i){return '<div class="v71-gi"><div class="v71-gh"><b>'+(i+1)+'</b><input type="text" data-gk="'+i+':n" value="'+esc(it.n)+'" placeholder="품명"><button type="button" class="linkbtn" data-gx="'+i+'">빼기</button></div><div class="v71-gf"><label>물품식별번호<input type="text" inputmode="numeric" data-gk="'+i+':no" value="'+esc(it.no||'')+'" placeholder="예: 24123456"></label><label>규격<input type="text" data-gk="'+i+':s" value="'+esc(it.s||'')+'"></label><label>단위<input type="text" data-gk="'+i+':u" value="'+esc(it.u||'')+'"></label><label>수량<input type="number" step="any" inputmode="decimal" data-gk="'+i+':q" value="'+esc(it.q)+'"></label><label>단가(원)<input type="number" inputmode="numeric" data-gk="'+i+':p" value="'+esc(it.p)+'"></label><label class="v71-am">금액<b>'+wonS(Math.floor((+it.q||0)*(+it.p||0)))+'</b></label></div><div class="v71-gp">'+(it.img?'<span class="v7-ok">사진 있음</span> ':'')+'<label class="v7-btn s">'+(it.img?'사진 바꾸기':'나라장터 사진 넣기')+'<input type="file" accept="image/*" hidden data-gi="'+i+'"></label>'+(it.no?(VEXT.ready?'<button type="button" class="v7-btn s" data-gf="'+i+'">나라장터에서 채우기</button>':'')+'<button type="button" class="linkbtn" data-gc="'+esc(it.no)+'">번호 복사</button>':'')+(it.g2b?'<div class="v71-gz">'+esc([it.g2b.corp,it.g2b.ent,it.g2b.mthd,it.g2b.end?'계약종료 '+it.g2b.end:''].filter(Boolean).join(' · '))+'</div>':'')+'</div></div>'}).join(''):'<div class="v7-empty"><b>품목이 없어요</b><span>‘내역서에서 관급 품목 불러오기’를 누르면 설계 내역서의 관급자재(관급자설치·도급자설치) 품목이 들어와요. 비고에 물품식별번호가 있으면 같이 읽어요.</span></div>';
    h+='<div class="v71-gs"><div><span>물품가격</span><b>'+wonS(S2.a)+'</b></div><div><span>조달수수료 '+esc(G.rate)+'%</span><b>'+wonS(S2.f)+'</b></div><div class="t"><span>합계</span><b>'+wonS(S2.t)+'</b></div></div><p class="v7-note">조달수수료율은 위에서 바꿀 수 있어요(기본 0.54%). 단가는 나라장터 종합쇼핑몰 계약단가예요 — PC에 공감 도우미가 있으면 자동, 없으면 직접 넣어요(조달청 사이트가 웹앱의 직접 접속을 막음).</p>';
    h+='<div class="g3 mk-act"><button type="button" class="primary" id="gvGo">엑셀 만들기(갑지·내역서·사진)</button></div></div>';
    var y=ov.querySelector('.es-box')?ov.querySelector('.es-box').scrollTop:0;ov.innerHTML=h;ov.querySelector('.es-box').scrollTop=y;$('esX').addEventListener('click',closeSheet);
    var save=function(){return PDB.save(S.projs)};
    ov.querySelectorAll('[data-gk]').forEach(function(e){e.addEventListener('change',function(){var a=e.dataset.gk.split(':'),it=G.items[+a[0]],k=a[1];it[k]=/^(q|p)$/.test(k)?(parseFloat(e.value)||0):e.value.trim();save();if(/^(q|p|no)$/.test(k))setTimeout(draw,0)})});
    $('gvRate').addEventListener('change',function(){var v=parseFloat($('gvRate').value);G.rate=isNaN(v)?0.54:v;save();setTimeout(draw,0)});$('gvR0').addEventListener('click',function(){G.rate=0.54;save();draw()});
    ov.querySelectorAll('[data-gx]').forEach(function(b){b.addEventListener('click',function(){G.items.splice(+b.dataset.gx,1);save();draw()})});
    ov.querySelectorAll('[data-gi]').forEach(function(inp){inp.addEventListener('change',async function(){var f=inp.files[0];if(!f)return;var rec=await fileRec(f);G.items[+inp.dataset.gi].img=rec.fid;G.items[+inp.dataset.gi].imgType=f.type;await save();draw()})});
    ov.querySelectorAll('[data-gc]').forEach(function(b){b.addEventListener('click',function(){copyText(b.dataset.gc);toast('물품식별번호를 복사했어요 — 쇼핑몰 검색칸에 붙여 넣으세요.')})});
    ov.querySelectorAll('[data-gf]').forEach(function(b){b.addEventListener('click',function(){var it=G.items[+b.dataset.gf];busyBtn(b,govFill(it).then(async function(){await save();toast('‘'+(it.g2b.spec||it.no).slice(0,30)+'’ 채웠어요.');draw()}).catch(function(e){toast(e.message,6000)}))})});
    if($('gvFillAll'))$('gvFillAll').addEventListener('click',function(){var b=$('gvFillAll'),L=G.items.filter(function(it){return it.no});if(!L.length){toast('물품식별번호가 있는 품목이 없어요.');return}
      busyBtn(b,(async function(){var ok=0,bad=[];for(var i=0;i<L.length;i++){try{await govFill(L[i]);ok++}catch(e){bad.push(L[i].no+': '+e.message);if(/인증키|키가|SERVICE_KEY|활용신청/.test(e.message))break}}await save();draw();toast(ok+'개 채웠어요'+(bad.length?' · 못 채움 '+bad.length+'개 — '+bad[0]:''),bad.length?8000:3500)})())});
    if($('gvKey'))$('gvKey').addEventListener('click',function(){g2bKeyAsk();draw()});
    if($('gvHow'))$('gvHow').addEventListener('click',function(){alert('공감 도우미 설치(PC, 한 번만)\n\n1. ‘공감 도우미 받기’로 받은 zip을 폴더에 압축 풀기\n2. 크롬 주소창에 chrome://extensions (엣지는 edge://extensions)\n3. ‘개발자 모드’ 켜기\n4. ‘압축해제된 확장 프로그램 로드’(엣지: ‘압축을 푼 항목 로드’) → 풀어 둔 폴더 선택\n5. 공감 화면을 새로 고침\n\n도우미는 공감 페이지에서만 동작하고, 공공데이터포털 인증키는 이 PC에만 저장돼요.')});
    $('gvAdd').addEventListener('click',function(){G.items.push({id:pid(),no:'',n:'',s:'',u:'EA',q:1,p:0});save();draw()});
    $('gvShop').addEventListener('click',function(){window.open('https://shop.g2b.go.kr/','_blank','noopener')});
    $('gvBoq').addEventListener('click',function(){var b=$('gvBoq');busyBtn(b,govFromBoq(x).then(function(r){if(!r){toast('관급자재 품목이 있는 내역서를 찾지 못했어요. 검토 차수나 공사발주 서류에 내역서 엑셀을 넣어 주세요.',5000);return}var have={};G.items.forEach(function(it){have[it.n+'|'+it.s]=1});var n=0;r.items.forEach(function(it){if(!have[it.n+'|'+it.s]){G.items.push(it);n++}});save();toast('‘'+r.name+'’에서 관급 품목 '+n+'개를 불러왔어요.');draw()}))});
    $('gvGo').addEventListener('click',function(){var b=$('gvGo');if(!G.items.length){toast('품목을 먼저 넣어 주세요.');return}busyBtn(b,govXlsx(x).then(async function(bl){var nm='관급자재_발주내역서_'+(x.trade||'')+'.xlsx',f=new File([bl],nm,{type:bl.type}),rec=await fileRec(f),D=docsOf(x),old=D.filter(function(d){return d.step==='o_gov'&&d.name===nm})[0];if(old){old.fid=rec.fid;old.size=f.size;old.ts=Date.now();old.synced=false}else D.push({id:pid(),cat:'gov',step:'o_gov',name:nm,size:f.size,type:f.type,fid:rec.fid,ts:Date.now(),synced:false});await save();syncKick();dlBlob(bl,nm);toast('관급자재 발주내역서를 만들고 ‘관급자재 발주’ 절차에 보관했어요.',4000)}).catch(function(e){toast('만들지 못했어요: '+e.message,5000)}))})}
  draw();ov._redraw=draw}
async function govXlsx(x){var G=govOf(x),It=G.items,H={b:true,fill:'EEF0F3',bd:true,al:'center',wrap:true},T={bd:true,wrap:true},C={bd:true,al:'center'},N={bd:true,nf:'#,##0'},SB={b:true,bd:true,fill:'FFF8E6',nf:'#,##0'},SL={b:true,bd:true,fill:'FFF8E6',al:'center'},TT={b:true,sz:16,al:'center'};
  /* 내역서 */
  var R=[[{v:'관 급 자 재 구 매 내 역 서',s:TT}],[{v:'공사명: '+cnName(x),s:{}}],['번호','물품식별번호','품명','규격','단위','수량','단가','금액','비고'].map(function(v){return {v:v,s:H}})],s0=4,a=0;
  It.forEach(function(it,i){var n=R.length+1,am=Math.floor((+it.q||0)*(+it.p||0));a+=am;R.push([{v:i+1,s:C},{v:it.no||'',s:C},{v:it.n||'',s:T},{v:it.s||'',s:T},{v:it.u||'',s:C},{v:+it.q||0,s:N},{v:+it.p||0,s:N},{v:am,f:'ROUNDDOWN(F'+n+'*G'+n+',0)',s:N},{v:it.cls==='gcon'?'도급자설치':it.cls==='gown'?'관급자설치':'',s:C}])});
  var e=R.length,ns=e+1,fee=a?Math.max(0,Math.ceil(a*(+G.rate||0)/100/1000-1e-9)*1000):0,gt=Math.ceil((a+fee)/1000)*1000;R.push([{v:'',s:SL},{v:'물품가격 계',s:SL},{v:'',s:SB},{v:'',s:SB},{v:'',s:SB},{v:'',s:SB},{v:'',s:SB},{v:a,f:'SUM(H'+s0+':H'+e+')',s:SB},{v:'',s:SB}]);
  R.push([{v:'',s:SL},{v:'조달수수료',s:SL},{v:'물품가격의 '+G.rate+'%',s:T},{v:'',s:T},{v:'',s:C},{v:'',s:N},{v:(+G.rate||0)/100,s:{bd:true,nf:'0.00%'}},{v:fee,f:'ROUNDUP(H'+ns+'*G'+(ns+1)+',-3)',s:N},{v:'',s:C}]);
  R.push([{v:'',s:SL},{v:'합계',s:SL},{v:'(천원 미만 올림)',s:SB},{v:'',s:SB},{v:'',s:SB},{v:'',s:SB},{v:'',s:SB},{v:gt,f:'ROUNDUP(H'+ns+'+H'+(ns+1)+',-3)',s:SB},{v:'',s:SB}]);
  var tot=ns+2,sh2={name:'내역서',rows:R,merges:['A1:I1','A2:I2'],cols:[6,16,30,28,7,8,13,15,12],freeze:3,land:true,titles:'3:3'};
  /* 갑지 */
  var K=[[{v:'관 급 자 재 발 주 내 역 서',s:{b:true,sz:20,al:'center'}}],[],[{v:'공 사 명',s:H},{v:x.name,s:{bd:true,wrap:true}},{v:'',s:T}],[{v:'구매 품목',s:H},{v:It.length+'종',s:T},{v:'',s:T}],[],['구분','금액(원)','비고'].map(function(v){return {v:v,s:H}}),
    [{v:'물품가격',s:C},{v:a,f:"'내역서'!H"+ns,s:N},{v:'나라장터 종합쇼핑몰 계약단가 × 수량',s:T}],[{v:'조달수수료',s:C},{v:fee,f:"'내역서'!H"+(ns+1),s:N},{v:'물품가격의 '+G.rate+'% (천원 미만 올림)',s:T}],[{v:'합      계',s:SL},{v:gt,f:"'내역서'!H"+tot,s:SB},{v:'',s:SB}],[],[{v:'일금 '+korWon(gt)+'원정 (₩'+gt.toLocaleString()+')',s:{b:true,sz:12}}]];
  var sh1={name:'갑지',rows:K,merges:['A1:C1','B3:C3','B4:C4','A11:C11'],cols:[18,22,40],ht:{1:40}};
  /* 물품 사진 — 품목마다 나라장터 쇼핑몰 카드 모양(사진 왼쪽, 정보 오른쪽) */
  var P=[[{v:'구입 물품 내역 (나라장터 종합쇼핑몰)',s:TT}],[{v:'공사명: '+cnName(x),s:{}}]],imgs=[],ht={1:32},M=['A1:E1','A2:E2'],
    LB={bd:true,fill:'F3F5F8',al:'center',color:'555555'},VV={bd:true,wrap:true},TI={b:true,sz:12,bd:true,color:'1F3A93',wrap:true},PR={b:true,sz:12,bd:true,color:'C0392B',nf:'#,##0"원"'},BX={bd:true,al:'center',color:'999999'};
  for(var i=0;i<It.length;i++){var it=It[i],g=it.g2b||{},r=P.length,am=Math.floor((+it.q||0)*(+it.p||0)),Rn=r+1;
    var ttl=(g.cls||it.n||'')+(g.clsNo?'('+g.clsNo+')':''),corp=[g.corp,g.ent].filter(Boolean).join('  ·  ');
    P.push([{v:it.img?'':'사진 없음',s:BX},{v:(i+1)+'.  '+ttl,s:TI},{v:'',s:TI},{v:'',s:TI},{v:'',s:TI}]);
    P.push([{v:'',s:BX},{v:'업체',s:LB},{v:corp||'',s:VV},{v:'',s:VV},{v:'',s:VV}]);
    P.push([{v:'',s:BX},{v:'품명규격',s:LB},{v:g.spec||[it.n,it.s].filter(Boolean).join(', '),s:VV},{v:'',s:VV},{v:'',s:VV}]);
    P.push([{v:'',s:BX},{v:'식별번호',s:LB},{v:(it.no||'')+(g.smetpr?'  [중소기업자간경쟁제품]':''),s:VV},{v:'원산지',s:LB},{v:g.org||'',s:VV}]);
    P.push([{v:'',s:BX},{v:'납품기한',s:LB},{v:g.dlv||'',s:VV},{v:'계약종료일',s:LB},{v:g.end||'',s:VV}]);
    P.push([{v:'',s:BX},{v:'인도조건',s:LB},{v:g.cond||'',s:VV},{v:'계약방식',s:LB},{v:g.mthd||'',s:VV}]);
    P.push([{v:'',s:BX},{v:'공급지역',s:LB},{v:g.rgn||'',s:VV},{v:'',s:VV},{v:'',s:VV}]);
    P.push([{v:'',s:BX},{v:'계약단가',s:LB},{v:+it.p||0,s:PR},{v:'단위',s:LB},{v:it.u||g.unit||'',s:VV}]);
    P.push([{v:'',s:BX},{v:'구매수량',s:LB},{v:+it.q||0,s:{bd:true,nf:'#,##0.##'}},{v:'금액',s:LB},{v:am,f:"'내역서'!H"+(4+i),s:{b:true,bd:true,nf:'#,##0"원"'}}]);
    var e1=r+9;M.push('A'+Rn+':A'+e1,'B'+Rn+':E'+Rn,'C'+(Rn+1)+':E'+(Rn+1),'C'+(Rn+2)+':E'+(Rn+2),'C'+(Rn+6)+':E'+(Rn+6));
    for(var k=0;k<9;k++)ht[Rn+k]=k===0?24:k===2?30:19;P.push([]);ht[e1+1]=10;
    if(it.img){try{var bl=await PDB.get(it.img);if(bl){/* 칸(거의 정사각)에 비율 그대로 가운데 — 엑셀이 늘려 찌그러뜨리지 않게 흰 바탕에 맞춰 넣음 */var bm=await createImageBitmap(bl),Z=480,cv=document.createElement('canvas');cv.width=Z;cv.height=Z;var c2=cv.getContext('2d');c2.fillStyle='#fff';c2.fillRect(0,0,Z,Z);var sc=Math.min((Z-24)/bm.width,(Z-24)/bm.height),w=bm.width*sc,hh=bm.height*sc;c2.drawImage(bm,(Z-w)/2,(Z-hh)/2,w,hh);var jb=await new Promise(function(res){cv.toBlob(res,'image/jpeg',0.92)});imgs.push({c0:0,r0:r,c1:1,r1:r+9,data:new Uint8Array(await jb.arrayBuffer()),ext:'jpeg'})}}catch(er){}}}
  var sh3={name:'물품 사진',rows:P,merges:M,cols:[26,11,30,11,24],ht:ht,images:imgs};
  return xlsxBlob([sh1,sh2,sh3])}


/* v7.3 단계 넘어가기 규칙: 서류(근거)가 들어오면 그 할 일은 끝. 뒤의 할 일에 근거가 생기면 앞의 안 한 일은 '건너뜀(–)'으로 보고 지금 할 일로 치지 않음.
   공사 단계에 '착공'(착공계)을 관문으로 넣음 — 계약 → 착공 → 공사 중 → 준공 */
var _pjModel73=pjModel;pjModel=function(p,x){var r=_pjModel73.apply(this,arguments),M=r.M,xx=r.x,con=M.filter(function(s){return s.k==='con'})[0];
  if(con&&!con.items.some(function(t){return t.k==='c2s'})){var i2=con.items.map(function(t){return t.k}).indexOf('c3');var pl=xx.plan||{},st=hasDoc(xx,'s_start')||sdOf(xx,'s_start');
    con.items.splice(i2<0?con.items.length:i2,0,{k:'c2s',t:'착공 (착공계)',done:!!st,sum:st?(pl.buildStart?'착공 '+pl.buildStart:'착공계 받음'):(pl.buildStart?'착공 예정 '+pl.buildStart:''),body:'start'})}
  var last=-1;M.forEach(function(s,i){var ld=-1;s.items.forEach(function(t,j){if(t.done)ld=j});s.items.forEach(function(t,j){t.skip=!t.done&&j<ld;t.cur=false});s.n=s.items.filter(function(t){return t.done}).length;s.ok=s.items.every(function(t){return t.done||t.skip});if(s.n>0)last=i});
  M.forEach(function(s,i){s.skip=!s.ok&&i<last});var cur=null;M.forEach(function(s,i){if(cur==null&&!s.ok&&!s.skip)cur=i});if(cur==null)cur=M.length-1;
  var ci=M[cur].items.filter(function(t){return !t.done&&!t.skip})[0];if(ci)ci.cur=true;r.cur=cur;r.next=ci?M[cur].t+' · '+ci.t:'모두 끝남';return r};
var _pjBody73=pjBody;pjBody=function(m,t){if(t.body==='start'){var pl=(m.x.plan||{});return '<p>업체가 낸 착공계를 넣으면 공사 중으로 넘어가요.</p><div class="v7-btns"><button type="button" class="v7-btn p" data-a="up:x:s_start">착공계 넣기</button></div><button type="button" class="linkbtn v7-mk" data-mk="x:s_start">'+(t.done?'완료 취소':'서류 없이 완료로 표시')+'</button>'}return _pjBody73.apply(this,arguments)};
