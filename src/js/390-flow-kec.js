/* ===================== 전기공사 업무 흐름지도 (설계 → 발주 → 착공 → 시공·감독 → 준공 → 유지관리) ===================== */
function flowFind(a,t){var A=FLOW.filter(function(x){return x.id===a})[0];return A?{A:A,T:t?A.tasks.filter(function(x){return x.id===t})[0]:null}:{}}
function flowGo(a,t){navPush();S.flowSel=t?{a:a,t:t}:null;S.tab='flow';renderTabs();window.scrollTo(0,0)}
function flowAppBtn(x){var lab={home:'홈(도면 목차)',qty:'도면 보기',cls:'도면 목록',sum:'전체 검토',cab:'간선·분전반 표',gd:'검토 가이드',kec:'법규 검색'}[x.go]||x.go;return '<button type="button" class="chip fl-app" data-fgo="'+x.go+'">'+(x.l||lab)+'</button>'}
function flowRefs(r){return r&&r.length?'<div class="chips">'+r.map(refChip).join('')+'</div>':''}
function renderFlow(){
  var box=$('v-flow');if(!box)return;var h='';
  var sel=S.flowSel,q=(S.flowQ||'').trim();
  if(sel){
    var f=flowFind(sel.a,sel.t),A=f.A,T=f.T;
    if(!A||!T){S.flowSel=null;return renderFlow()}
    var ai=FLOW.indexOf(A),ti=A.tasks.indexOf(T),nx=A.tasks[ti+1]?{a:A.id,t:A.tasks[ti+1].id,n:A.tasks[ti+1].t}:(FLOW[ai+1]?{a:FLOW[ai+1].id,t:FLOW[ai+1].tasks[0].id,n:FLOW[ai+1].tasks[0].t}:null);
    h+='<div class="card fl-detail" style="--c:'+A.c+'"><button type="button" class="fl-back" id="flBack">← 흐름지도</button>';
    h+='<div class="fl-lab">STEP '+A.no+' · '+esc(A.t)+'</div><h2 class="fl-h">'+esc(T.t)+'</h2>';
    if(T.why)h+='<div class="mini fl-why">'+esc(T.why)+'</div>';
    if(T.who)h+='<div class="chips" style="margin:6px 0">'+T.who.map(function(w){return '<span class="chip fl-who">'+esc(w)+'</span>'}).join('')+'</div>';
    var ck=flowStore('chk'),pg=flowProg(A,T);
    h+='<div class="fl-pbar"><span style="width:'+(pg.m?Math.round(100*pg.n/pg.m):0)+'%"></span></div><div class="mini">✔ '+pg.n+' / '+pg.m+' 확인 · 현장: <b>'+esc(flowProj())+'</b> (체크하면 날짜가 남아요)</div>';
    h+='<ol class="fl-steps">'+T.steps.map(function(s,i){return '<li><span class="fl-n">'+(i+1)+'</span><div><div class="fl-st"><b>'+esc(s.t)+'</b>'+ckBox(A.id+'/'+T.id+'/s'+i,ck)+'</div>'+(s.d?'<div class="mini">'+esc(s.d)+'</div>':'')+(s.doc?'<div class="mini fl-doc">'+esc(s.doc)+'</div>':'')+flowRefs(s.r)+(s.app?'<div class="chips">'+s.app.map(flowAppBtn).join('')+'</div>':'')+'</div></li>'}).join('')+'</ol>';
    var FE={'build/pipe':['cd','flex','steel','elp','box','tray'],'build/wire':['hfix','fcv','gv'],'build/panel':['panel','mccb','elb','spd'],'build/light':['lum','led','dl','sw','sensor','outlet','exit'],'build/earth':['earth','lpz','spd'],'build/power':['swgr','tr','gen','ups'],'build/weak':['exit'],'design/sys':['swgr','tr','fcv','panel','lum','earth','pvm'],'start/mat':['lum','mccb','elb','fcv','hfix','cd']}[A.id+'/'+T.id];
    if(FE)h+='<div class="fl-tool"><h3>시공요소 카드</h3><div class="mini">요소마다 내역 품목·시공 사진·KS·근거</div><div class="chips">'+FE.map(function(id){var e=elemOf(id);return '<button type="button" class="chip" data-elx="'+id+'">'+ecodeH(e.id)+esc(e.nm)+'</button>'}).join('')+'</div></div>';
    if(T.edu&&T.edu.length)h+='<div class="fl-tool"><h3>학교시설사업 자료</h3><div class="mini">학교건축 표준업무매뉴얼(2025)·단계별 관계법령(2023)에서 이 업무에 해당하는 부분</div><div class="chips">'+T.edu.map(eduChip).join('')+'</div></div>';
    if(T.site&&T.site.length)h+='<div class="ssite"><b>감독 체크</b><div class="fl-sitel">'+T.site.map(function(x,i){return '<div class="fl-st"><span>'+esc(x)+'</span>'+ckBox(A.id+'/'+T.id+'/c'+i,ck)+'</div>'}).join('')+'</div></div>';
    if(T.tool)T.tool.forEach(function(k){h+=measHtml(k)});
    var memo=flowStore('memo')[A.id+'/'+T.id]||'';
    h+='<div class="fl-tool"><h3>현장 메모</h3><textarea id="flMemo" rows="3" placeholder="지적 사항, 조치 결과, 확인한 날짜 등">'+esc(memo)+'</textarea><div class="g3" style="margin-top:6px"><button type="button" id="flCopy">이 업무 기록 복사</button><button type="button" id="flClr">체크 지우기</button></div></div>';
    if(T.pr&&T.pr.length)h+='<div class="chips" style="margin-top:8px"><span class="mini">작업 순서·사진(서울시 공사 절차서):</span>'+T.pr.map(function(n){return '<button type="button" class="chip" data-kec="L:proc:'+esc(n)+'">'+esc(n)+' '+esc(procName(n))+'</button>'}).join('')+'</div>';
    if(T.ph&&T.ph.length)h+='<div class="chips sph"><span class="mini">시공 사진 찾아보기:</span>'+T.ph.map(function(x){return '<a class="chip" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q='+encodeURIComponent(x)+'">'+esc(x)+'</a>'}).join('')+'</div>';
    if(nx)h+='<button type="button" class="fl-next" data-fa="'+nx.a+'" data-ft="'+nx.t+'"><span class="mini">다음 업무</span><b>'+esc(nx.n)+' →</b></button>';
    h+='</div>';
    box.innerHTML=h;
    $('flBack').addEventListener('click',function(){if(!goBack()){S.flowSel=null;renderFlow()}});
    box.querySelectorAll('[data-ck]').forEach(function(c){c.addEventListener('change',function(){var o=flowStore('chk');if(c.checked)o[c.dataset.ck]=today();else delete o[c.dataset.ck];flowSave('chk',o);var y=window.scrollY;renderFlow();window.scrollTo(0,y)})});
    $('flMemo').addEventListener('change',function(){var o=flowStore('memo');o[A.id+'/'+T.id]=$('flMemo').value;flowSave('memo',o)});
    $('flClr').addEventListener('click',function(){if(!confirm('이 업무의 체크를 모두 지울까요?'))return;var o=flowStore('chk');flowKeys(A,T).forEach(function(k){delete o[k]});flowSave('chk',o);renderFlow()});
    $('flCopy').addEventListener('click',function(){var o=flowStore('chk'),L=['['+flowProj()+'] STEP '+A.no+' '+A.t+' > '+T.t];T.steps.forEach(function(s,i){var k=A.id+'/'+T.id+'/s'+i;L.push((o[k]?'☑ '+o[k]:'☐ ----------')+'  '+s.t)});(T.site||[]).forEach(function(s,i){var k=A.id+'/'+T.id+'/c'+i;L.push((o[k]?'☑ '+o[k]:'☐ ----------')+'  [감독] '+s)});var m=flowStore('memo')[A.id+'/'+T.id];if(m)L.push('메모: '+m);copyText(L.join('\n'))});
    bindMeas(box);
    box.querySelectorAll('[data-elx]').forEach(function(x){x.addEventListener('click',function(){openElem(x.dataset.elx)})});
  }else{
    var nT=0,nS=0;FLOW.forEach(function(A){nT+=A.tasks.length;A.tasks.forEach(function(T){nS+=T.steps.length})});
    h+='<div class="card flw-top"><h2 class="fl-title"><span>전기공사 업무 흐름지도</span></h2><div class="mini">학교시설사업 기획부터 설계·발주·착공·시공 감독·준공·유지관리까지, 단계별로 할 일과 근거(KEC·법령·KDS/KCS·공사 절차서 사진)를 찾아보세요. 업무 카드를 누르면 세부 흐름으로 이동합니다.</div>'+
      '<div class="fl-stats"><span>'+FLOW.length+'개 단계</span><span>'+nT+'개 업무</span><span>'+nS+'개 세부 흐름</span></div>'+
      (function(){var tn=0,tm=0;FLOW.forEach(function(A){A.tasks.forEach(function(T){var g=flowProg(A,T);tn+=g.n;tm+=g.m})});var ps=flowProjs();if(ps.indexOf(flowProj())<0)ps.unshift(flowProj());return '<div class="fl-proj"><label class="mini">현장(공사)</label><select id="flProj">'+ps.map(function(x){return '<option'+(x===flowProj()?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'<option value="__new">+ 새 현장 추가</option></select><span class="mini">체크 '+tn+' / '+tm+'</span></div><div class="fl-pbar"><span style="width:'+(tm?Math.round(100*tn/tm):0)+'%"></span></div>'})()+
      '<input type="search" id="flQ" class="fl-q" placeholder="업무·단계 검색 (예: 사용전검사, 접지, 시공계획서)" value="'+esc(q)+'"></div>';
    if(q){
      var ql=q.toLowerCase(),res=[];
      FLOW.forEach(function(A){A.tasks.forEach(function(T){var hit=(T.t+' '+(T.why||'')).toLowerCase().indexOf(ql)>=0;var st=T.steps.filter(function(s){return (s.t+' '+(s.d||'')+' '+(s.doc||'')).toLowerCase().indexOf(ql)>=0});if(hit||st.length)res.push({A:A,T:T,st:st})})});
      h+='<div class="card"><h2>검색 결과 '+res.length+'</h2>'+(res.length?res.map(function(x){return '<button type="button" class="fl-task" data-fa="'+x.A.id+'" data-ft="'+x.T.id+'" style="--c:'+x.A.c+'"><div><div class="fl-lab">STEP '+x.A.no+' · '+esc(x.A.t)+'</div><b>'+esc(x.T.t)+'</b>'+(x.st.length?'<div class="mini">'+x.st.slice(0,3).map(function(s){return '· '+esc(s.t)}).join('<br>')+'</div>':'')+'</div><span class="fl-arr">→</span></button>'}).join(''):'<div class="mini">찾는 업무가 없어요.</div>')+'</div>';
    }else{
      h+='<div class="fl-road">'+FLOW.map(function(A,i){return '<a href="#fl-'+A.id+'" style="--c:'+A.c+'">'+A.no+' '+esc(A.short||A.t)+'</a>'}).join('<span>›</span>')+'</div>';
      h+=FLOW.map(function(A){return '<section class="fl-area" id="fl-'+A.id+'" style="--c:'+A.c+'"><div class="fl-ah"><div><div class="fl-lab">STEP '+A.no+'</div><h3>'+esc(A.t)+'</h3></div><span class="fl-badge">'+A.tasks.length+'개 업무</span></div><div class="mini fl-ad">'+esc(A.d)+'</div>'+
        A.tasks.map(function(T){var pg=flowProg(A,T);return '<button type="button" class="fl-task" data-fa="'+A.id+'" data-ft="'+T.id+'"><div><b>'+esc(T.t)+'</b><div class="mini">'+T.steps.length+'개 세부 흐름'+(T.pr&&T.pr.length?' · 사진 '+T.pr.length:'')+(T.tool?' · 측정 기록':'')+(pg.n?' · <span class="fl-done">✔ '+pg.n+'/'+pg.m+'</span>':'')+'</div></div><span class="fl-arr">→</span></button>'}).join('')+'</section>'}).join('');
      h+='<div class="mini" style="margin:10px 4px">근거: 학교건축 표준업무매뉴얼(2025)·교육시설 사업 단계별 관계법령(2023), KEC(2026.1.5 시행), 전기공사업법·전력기술관리법·전기안전관리법, 전력시설물 공사감리업무 수행지침, KDS·KCS 32, 서울시 (전기) 공사 절차서(2026.9), 2026 전기부문 표준품셈. 실제 업무는 발주기관 지침과 계약 문서를 우선합니다.</div>';
    }
    box.innerHTML=h;
    var pj=$('flProj');if(pj)pj.addEventListener('change',function(){var v=pj.value;if(v==='__new'){v=(prompt('새 현장(공사) 이름','')||'').trim();if(!v){renderFlow();return}}var ps=flowProjs();if(ps.indexOf(v)<0){ps.push(v);try{localStorage.setItem('ed-flowprojs',JSON.stringify(ps))}catch(e){}}try{localStorage.setItem('ed-flowproj',v)}catch(e){}renderFlow()});
    var qi=$('flQ');if(qi){qi.addEventListener('input',function(){S.flowQ=qi.value;var p=qi.selectionStart;renderFlow();var n=$('flQ');n.focus();try{n.setSelectionRange(p,p)}catch(e){}})}
    box.querySelectorAll('.fl-road a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var el=document.querySelector(a.getAttribute('href'));if(el)el.scrollIntoView({behavior:'smooth',block:'start'})})});
  }
  box.querySelectorAll('[data-ft]').forEach(function(b){b.addEventListener('click',function(){flowGo(b.dataset.fa,b.dataset.ft)})});
  box.querySelectorAll('[data-fgo]').forEach(function(b){b.addEventListener('click',function(){navPush();setTabKeep(b.dataset.fgo)})});
  bindStudy(box);
  if(!KEC&&!S.flowKL){S.flowKL=1;loadKEC().then(function(){if(S.tab==='flow')renderFlow()}).catch(function(){})}
}
/* ---------- 흐름지도 ↔ 앱 기능 연결, 공사감독 체크리스트, 측정 기록 ---------- */
function eduChip(r){var nm={man:'매뉴얼',rel:'관계법령',bid:'발주'},p=r.split(':'),i=KEC&&KEC.idx?KEC.idx[r]:null,t=i!=null?KEC.c[i].t.replace(/^.* — /,''):'';return '<button type="button" class="chip" data-kec="'+esc(r)+'">'+esc((nm[p[1]]||p[1])+' '+p.slice(2).join(':')+(t?' '+t:''))+'</button>'}
var STUDY_EDU={light:['L:man:2.2.4 라','L:man:3.2.7 다'],outlet:['L:man:2.2.4 마'],panel:['L:man:2.2.4 다','L:man:3.2.7 가'],feeder:['L:man:2.2.4 다','L:man:3.2.7 나'],tray:['L:man:3.2.7 나'],sub:['L:man:2.2.4 가','L:man:3.2.7 가'],ltn:['L:man:3.2.7 사','L:man:3.2.7 아','L:rel:18'],pv:['L:man:2.2.4 바','L:rel:25'],gen:['L:man:3.2.7 마'],fire:['L:man:2.2.6','L:man:3.2.8 나'],exit:['L:man:3.2.8 나'],seis:['L:man:3.2.7 가'],cost:['L:man:2.3.2','L:rel:27']};
function flowChips(list){return '<div class="chips fl-links"><span class="mini">업무 흐름지도:</span>'+list.map(function(x){var f=flowFind(x[0],x[1]);return f.T?'<button type="button" class="chip" data-flowgo="'+x[0]+'/'+x[1]+'">'+esc(x[2]||f.T.t)+'</button>':''}).join('')+'</div>'}
var STUDY_FLOW={light:[['build','light'],['design','drw']],exit:[['build','weak']],outlet:[['build','light']],panel:[['build','panel']],feeder:[['design','sys'],['build','wire']],tray:[['build','pipe']],sub:[['build','power']],ltn:[['build','earth']],pv:[['design','sys']],seis:[['build','misc']],gen:[['build','power']],cost:[['design','boq']],fire:[['build','weak']]};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-flowgo]');if(!b)return;e.preventDefault();var p=b.dataset.flowgo.split('/');flowGo(p[0],p[1])});
/* 현장(공사)별로 체크·메모·측정 기록을 따로 저장 */
function flowProj(){try{return localStorage.getItem('ed-flowproj')||'기본 현장'}catch(e){return '기본 현장'}}
function flowProjs(){try{return JSON.parse(localStorage.getItem('ed-flowprojs')||'[]')}catch(e){return []}}
function flowStore(kind){try{return JSON.parse(localStorage.getItem('ed-fl-'+kind+':'+flowProj())||'{}')||{}}catch(e){return {}}}
function flowSave(kind,o){try{localStorage.setItem('ed-fl-'+kind+':'+flowProj(),JSON.stringify(o))}catch(e){toast('이 브라우저에서는 기록을 저장할 수 없어요.')}}
function flowKeys(A,T){var k=[];T.steps.forEach(function(s,i){k.push(A.id+'/'+T.id+'/s'+i)});(T.site||[]).forEach(function(s,i){k.push(A.id+'/'+T.id+'/c'+i)});return k}
function flowProg(A,T){var ck=flowStore('chk'),ks=flowKeys(A,T),n=ks.filter(function(k){return ck[k]}).length;return {n:n,m:ks.length}}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function ckBox(k,ck){return '<label class="fl-ck"><input type="checkbox" data-ck="'+k+'"'+(ck[k]?' checked':'')+'><span>'+(ck[k]?esc(ck[k]):'')+'</span></label>'}
/* 절연저항: 전기설비기술기준 제52조(KEC 132가 인용) — 저압 전로 */
var INS_STD=[['selv','SELV·PELV',250,0.5],['low','FELV, 500 V 이하',500,1.0],['high','500 V 초과',1000,1.0],['spd','SPD 등 분리 곤란',250,1.0]];
function insJudge(r){var st=INS_STD.filter(function(x){return x[0]===r.v})[0]||INS_STD[1],v=parseFloat(r.m);if(isNaN(v))return {t:'',c:''};return v>=st[3]?{t:'적합 (≥'+st[3]+' MΩ)',c:'ok'}:{t:'부적합 (<'+st[3]+' MΩ)',c:'bad'}}
function gndJudge(r){var v=parseFloat(r.m),s=parseFloat(r.s);if(isNaN(v)||isNaN(s))return {t:'',c:''};return v<=s?{t:'적합 (≤'+s+' Ω)',c:'ok'}:{t:'초과 (>'+s+' Ω)',c:'bad'}}
function measHtml(kind){
  var M=flowStore('meas'),rows=M[kind]||[],ins=kind==='ins';
  var h='<div class="fl-tool"><h3>'+(ins?'절연저항 측정 기록':'접지저항 측정 기록')+'</h3>';
  h+=ins?'<div class="mini">저압 전로 기준(전기설비기술기준 제52조, KEC 132): 개폐기·차단기로 구분되는 전로마다 SELV·PELV는 DC 250 V로 0.5 MΩ 이상, FELV·500 V 이하는 DC 500 V로 1.0 MΩ 이상, 500 V 초과는 DC 1000 V로 1.0 MΩ 이상. SPD 등을 분리하기 어려우면 DC 250 V로 낮춰 측정하되 1 MΩ 이상. 정전이 어려우면 누설전류 1 mA 이하로 갈음(KEC 132).</div><div class="chips">'+refChip('L:tech:제52조')+refChip('K:132')+'</div>'
         :'<div class="mini">기준값은 설계도서(접지 계산서·시방서)의 목표 저항값을 넣으세요. 변압기 중성점 접지는 KEC 142.5 식(150·300·600 ÷ 1선 지락전류)으로 정합니다.</div>';
  h+='<table class="sum fl-mt"><tr><th>'+(ins?'회로·분전반':'접지 위치')+'</th><th>'+(ins?'구분':'기준 Ω')+'</th><th class="n">'+(ins?'MΩ':'측정 Ω')+'</th><th>판정</th><th></th></tr>';
  rows.forEach(function(r,i){var j=ins?insJudge(r):gndJudge(r);
    h+='<tr><td><input data-mk="'+kind+'" data-mi="'+i+'" data-mf="n" value="'+esc(r.n||'')+'" placeholder="'+(ins?'예: LC-1 1번':'예: 전기실 공통')+'"></td><td>'+(ins?'<select data-mk="'+kind+'" data-mi="'+i+'" data-mf="v">'+INS_STD.map(function(x){return '<option value="'+x[0]+'"'+((r.v||'low')===x[0]?' selected':'')+'>'+x[1]+' · DC '+x[2]+'V</option>'}).join('')+'</select>':'<input inputmode="decimal" data-mk="'+kind+'" data-mi="'+i+'" data-mf="s" value="'+esc(r.s||'')+'" placeholder="10">')+'</td><td><input inputmode="decimal" data-mk="'+kind+'" data-mi="'+i+'" data-mf="m" value="'+esc(r.m||'')+'"></td><td class="fl-j '+j.c+'">'+j.t+'</td><td><button type="button" data-mdel="'+kind+'" data-mi="'+i+'">✕</button></td></tr>'});
  h+='</table><div class="g3" style="margin-top:6px"><button type="button" data-madd="'+kind+'">+ 줄 추가</button><button type="button" data-mcopy="'+kind+'">기록 복사</button></div></div>';
  return h;
}
function bindMeas(box){
  box.querySelectorAll('[data-mf]').forEach(function(el){el.addEventListener('change',function(){var M=flowStore('meas'),k=el.dataset.mk,i=+el.dataset.mi;(M[k]=M[k]||[])[i]=M[k][i]||{};M[k][i][el.dataset.mf]=el.value;flowSave('meas',M);renderFlow()})});
  box.querySelectorAll('[data-madd]').forEach(function(b){b.addEventListener('click',function(){var M=flowStore('meas'),k=b.dataset.madd;(M[k]=M[k]||[]).push({v:'low',d:today()});flowSave('meas',M);renderFlow()})});
  box.querySelectorAll('[data-mdel]').forEach(function(b){b.addEventListener('click',function(){var M=flowStore('meas'),k=b.dataset.mdel;(M[k]||[]).splice(+b.dataset.mi,1);flowSave('meas',M);renderFlow()})});
  box.querySelectorAll('[data-mcopy]').forEach(function(b){b.addEventListener('click',function(){var M=flowStore('meas'),k=b.dataset.mcopy,ins=k==='ins',rows=[[ins?'회로':'위치',ins?'구분':'기준(Ω)',ins?'측정(MΩ)':'측정(Ω)','판정','기록일']];
    (M[k]||[]).forEach(function(r){var st=INS_STD.filter(function(x){return x[0]===r.v})[0]||INS_STD[1];rows.push([r.n||'',ins?st[1]+' DC'+st[2]+'V':(r.s||''),r.m||'',(ins?insJudge(r):gndJudge(r)).t,r.d||''])});
    copyText(rows.map(function(r){return r.join('\t')}).join('\n'))})});
}
function setTabKeep(t){S.tab=t;renderTabs();if(t==='qty'){resize();if(S.segs.length)fitView();draw()}window.scrollTo({top:0})}
function procName(n){var i=KEC&&KEC.idx?KEC.idx['L:proc:'+n]:null;return i!=null?KEC.c[i].t:''}
/* ---------- 검토 가이드 (도면 종류별: 무엇을 봐야 하나) ---------- */
var GUIDE=[
 {t:'도면 일반 (0xx)',i:[['도면목록표와 실제 쪽의 번호·도면명 일치','auto'],['시방서·주기사항의 적용 기준(KEC·내선규정·KS) 확인','man'],['범례 심벌과 평면도 심벌 일치','man'],['설계개요(면적·층수)와 도면 일치','man']]},
 {t:'수변전 (1xx)',i:[['수전 전압·변압기 용량 읽기','auto'],['변압기 용량 대비 부하 합계(수용률·부등률)','man'],['차단용량(kA)과 단락전류','man'],['고압 케이블 규격과 인입 경로','man'],['계량기함·한전 경계(책임분계점)','man'],['피뢰기·서지보호장치(SPD) 설치','man']]},
 {t:'분전반 결선도 (2xx)',i:[['인입 차단기 AF ≥ AT, 표준 정격','auto'],['전열·콘센트 회로의 누전차단기 (KEC 211.2.4)','auto'],['예비 회로 개수','auto'],['결선도 FROM과 간선 목록 FROM 일치','auto'],['상(3상4선·단상2선)과 간선 케이블 심수 일치','auto'],['부하 합계 대비 인입 차단기 용량, 상 평형','man'],['분기 차단기 AT와 분기 전선 굵기','soon']]},
 {t:'간선 케이블 (1xx·3xx 간선 목록)',i:[['허용전류 ≥ 차단기 AT (KEC 212.4.1)','auto'],['보호도체 굵기 (KEC 142.3.2)','auto'],['전압강하 — 거리·전류 입력, 누적 (KEC 232.3.9)','man'],['병렬 포설·단심 케이블 배열','man'],['저압·고압 케이블 분리','auto']]},
 {t:'배관 (간선 목록·평면도 배선표)',i:[['배관 안 전선 가닥 수와 굵기 → 충전율','auto'],['관 종류(ELP·박강 E·후강 C·CD·FX)가 장소에 맞는지 (KEC 232.11~232.13)','man'],['지중 구간 관 종류·매설 깊이','man'],['풀박스 간격·굴곡 수','man']]},
 {t:'케이블트레이',i:[['케이블 바깥지름 합계 ≤ 트레이 내측폭, 단층 포설 (KEC 232.41.1)','auto'],['저압·고압 케이블 같은 트레이 금지 (KEC 232.41.1)','auto'],['트레이 다회로 허용전류 저감계수','man'],['지지 간격·접지 본딩','man'],['트레이 길이·부속(엘보·티) 물량','soon']]},
 {t:'접지·피뢰 (3xx)',i:[['접지시스템 구분·시설 (KEC 141·142)','man'],['접지도체 굵기','man'],['피뢰시스템 (KEC 151)','man'],['등전위본딩','man']]},
 {t:'전열 (4xx)',i:[['콘센트·스위치 수량 = 도면 표기 수량','qty'],['콘센트의 시설 (KEC 234.5)','man'],['분기회로당 콘센트 수·회로명과 분전반 일치','man'],['AV·전원 설비 용량','man']]},
 {t:'전등 (5xx)',i:[['등기구 종류별 수량 = 전등표','qty'],['조도·등기구 배치','man'],['유도등·비상조명','man'],['일괄소등·점멸 회로 구성','man']]},
 {t:'냉난방·난방·전열교환 전원 (6xx~8xx)',i:[['장비 일람표 용량 vs 분전반 차단기','soon'],['전원 케이블 규격과 배관','soon'],['장비 수량','qty']]},
 {t:'태양광·기타 (9xx)',i:[['태양광설비 시설 기준 (KEC 522)','man'],['태양광 용량·인버터 용량 일치','soon'],['AC 선로 전압강하','man'],['접속함·인버터 연결','soon']]},
 {t:'철거·제로에너지·상세 (10xx~12xx)',i:[['철거 범위가 신설 도면과 충돌하지 않는지','man'],['상세도 규격이 시방·내역서와 일치','man']]}
];
/* 공사감독 현장 체크 — 『KEC 시공 가이드북 2025』(한국전기공사협회)의 해당 쪽을 읽고 정리. 가이드북은 해설서이며 KEC 고시 본문이 아님 */
var GUIDE_SITE=[
 {t:'케이블트레이 시공 (KEC 232.41)',src:'가이드북 p.194~198',i:[
  '트레이 위 전선은 난연 케이블(F-CV·FR-CV·TFR-CV·HFCO·FR-8). 그 밖의 케이블은 난연 도료·난연 테이프 등 연소방지 조치',
  '케이블 바깥지름 합계 ≤ 트레이 내측폭, 단층 포설. 삼각 포설은 묶음 사이를 단심 케이블 지름의 2배 이상 띄움',
  '벽면과 20mm 이상, 트레이 단(위아래) 사이 수직 300mm 이상. 이보다 좁으면 허용전류 저감계수 적용 (KS C IEC 60364-5-52 표 B.52.21)',
  '수직 트레이는 수평 포설 외 케이블을 가로대에 케이블 타이로 견고히 고정',
  '저압 케이블과 고압·특고압 케이블은 같은 트레이 금지. 단, 견고한 불연성 격벽이 있거나 금속외장 케이블이면 가능',
  '트레이 안에서 전선을 접속하면 접속부가 측면 레일 위로 나오지 않게 하고 절연 처리',
  '트레이 안전율 1.5 이상, 측면 레일·방향 변경 부속재·난연 커버(방호 필요 구간) 구비, 금속제는 접지 (KEC 211·140)',
  '방화구획 벽·마루·천장 관통부는 KEC 232.3.6 (화재 확산 방지)에 맞게 처리',
  '다심 신호·제어 케이블은 트레이 시설 규정 비적용, 보호도체(PE)는 상부 2단 포설 가능',
  '트레이·부속재는 KS C 8464 또는 KEPIC ECD 3100']},
 {t:'케이블공사 (KEC 232.51)',src:'가이드북 p.199~201',i:[
  '저압 옥내 케이블은 0.6/1kV CV 케이블 등. 조영재에 붙일 때 지지점 간격 2m 이하(캡타이어 1m 이하)',
  '중량물 압력·기계적 충격을 받을 곳은 방호장치. 방호장치 금속부·접속함은 접지공사(건조한 곳 4m 이하 등은 생략 가능)',
  '콘크리트 직접 매설은 콘크리트 직매용 케이블, 콘크리트 안에서는 접속점 금지, 박스 인입부는 물이 스며들지 않는 부싱',
  '수직 샤프트 케이블: 동 25㎟ 이상(알루미늄 35㎟), 지지부 안전율 4 이상, 분기선은 케이블']},
 {t:'옥내 저압 배·분전반 (KEC 232.84·232.86)',src:'가이드북 p.206~207',i:[
  '노출 충전부가 있는 배·분전반은 취급자 외 사람이 쉽게 출입할 수 없는 곳에 설치',
  '분전반 1개에는 1회선의 간선만 공급(격벽 설치 시 예외)',
  '주택용 분전반은 노출된 장소(신발장·옷장 등 은폐 장소 제외), 앞면판이 탈락하지 않는 구조',
  '캐비닛은 불연성·난연성(KS C 8326 8.10 내연성 시험 합격)',
  '전력량계함: 점검·보수가 쉬운 노출 장소, 한전용 계량기는 바닥에서 2.0m 이하, 세대별 식별 표시']},
 {t:'허용전류·차단기 협조 (KEC 212.4)',src:'가이드북 p.154~159',i:[
  'IB ≤ In ≤ Iz (설계전류 ≤ 차단기 정격 ≤ 전선 허용전류) — 앱이 간선 카드에서 자동 비교',
  'I2 ≤ 1.45×Iz. 산업용 열동전자형 MCCB는 I2=1.3×In이라 위 식을 만족하면 자동 충족, 퓨즈·바이메탈형만 별도 확인',
  '절연물 허용온도: PVC(450/750V 비닐절연전선·VV) 70℃, XLPE·EPR(HFIX·F-CV·FR-8) 90℃. 주위온도·공사방법·묶음에 따라 보정',
  '간선 설계전류 IB = ΣPi ÷ (K·V) × 수용률 × 고조파계수 × 불평형계수 (K: 3상 √3, 단상 1)',
  '전동기 분기: In ≥ Im×β÷δ (β 기동배율, δ 규약동작배율). 예: 22kW 44A·직입기동 → MCCB 63A, HFIX 16㎟×3(80A)로 상향',
  '펌프 등 기동시간 2초 이하 부하는 전부하전류(FLC)로 설계해도 무방']},
 {t:'전압강하 (KEC 232.3.9)',src:'가이드북 p.144~147',i:[
  '저압 수전: 조명 3%·기타 5% 이하 / 고압 이상 수전: 조명 6%·기타 8% 이하',
  '배선 100m 초과분은 m당 0.005% 가산 가능, 가산 한도 0.5%',
  '계산은 저압 차단기(MCCB) 2차측 간선부터. 모선(버스바)의 전압강하는 무시 가능',
  '간략식(300A 이하, 약 300m 이하): 3상3선 e=30.8·L·I/(1000·A), 단상2선 e=35.6·L·I/(1000·A), 3상4선·단상3선 e\'=17.8·L·I/(1000·A)',
  '기동 중 전동기·돌입전류 큰 기기는 더 큰 전압강하 허용 가능, 특별저압(AC 50V 이하) 제어회로는 제한 없음']},
 {t:'수전실 이격거리 (KEC 핸드북 부록 350)',src:'핸드북 부록 350-1·350-2, 협회 전기상담실 답변(2025-11-04)',i:[
  '고압·저압 배전반: 앞면 1.5m, 뒷면(점검면) 0.6m, 열 상호간 1.2m 이상 / 특별고압: 1.7m·0.8m·1.4m 이상',
  '뒷면에 개폐문이 있는 큐비클: 문 폭 최대값 + 0.3m 이상(통행 편의 시 +0.6m), 어떤 경우에도 1.2m 이상 (350-2 비고4)',
  '협회 답변: 보수점검·방화상 공간 확보를 위한 최소 이격거리이므로 가급적 준수하는 것이 바람직 → 의견서에는 "법정 의무"가 아니라 "KEC 핸드북 권장 기준 미달"로 표현',
  '표 원문은 아직 확인하지 못함 — 설계 의견에 쓰기 전 핸드북 원문 표와 대조']}
];
var TAGS={auto:['자동','auto'],qty:['수량 탭','qty'],man:['직접 확인','man'],soon:['준비 중','soon']};
var SEV_L={ok:'정상',info:'참고',warn:'주의',bad:'오류'},SEV_I={bad:'',warn:'',info:'ℹ️',ok:''};

/* ---------- 설정 저장 ---------- */
var LS_SET='ed-set-v1';
S.set=defaultSettings();S.an={sched:[],schedPage:0,panels:[],supply:null,textPages:0,pages:0};S.rev=null;S.tab='home';S.filter='all';S.find='';
function loadSet(){
  try{var r=JSON.parse(localStorage.getItem(LS_SET)||'null');
    if(r){['recv','kind','distAllow','loadRate','tempF','groupF','recvManual','condFill','condFill1','condFillSame'].forEach(function(k){if(r[k]!=null)S.set[k]=r[k]});if(r.od&&r.od.CV1)S.set.od=odNew(r.od);
      if(r.limits)S.set.limits=r.limits;if(r.amp&&r.amp.E)S.set.amp=amNew(r.amp)}}catch(e){}
}
function saveSet(){
  try{var o={};['recv','kind','distAllow','loadRate','tempF','groupF','recvManual','limits','amp','od','condFill','condFill1','condFillSame'].forEach(function(k){o[k]=S.set[k]});localStorage.setItem(LS_SET,JSON.stringify(o))}catch(e){}
}
function fileKey(){return S.file?S.file.name+'|'+S.file.size:'none'}
function loadIn(){
  S.set.len={};S.set.cur={};S.set.kindRow={};S.set.trays=[];
  try{var r=JSON.parse(localStorage.getItem('ed-in-'+fileKey())||'null');if(r){S.set.len=r.len||{};S.set.cur=r.cur||{};S.set.kindRow=r.kindRow||{};S.set.trays=r.trays||[]}}catch(e){}
}
function saveIn(){try{localStorage.setItem('ed-in-'+fileKey(),JSON.stringify({len:S.set.len,cur:S.set.cur,kindRow:S.set.kindRow,trays:S.set.trays}))}catch(e){}}

/* ---------- 전체 분석(쪽마다 글자만 읽음) ---------- */
/* 도면 전체 분석 결과를 기기에 저장 → 앱을 다시 켜면 다시 훑지 않고 바로 쓴다 */
function scanKey(){return S.file?S.file.name+'|'+S.file.size+'|'+(S.file.lastModified||0):''}
/* 도면 분석 결과 기억: 파일 내용 지문(앞·뒤 256KB + 크기의 SHA-256)마다 저장, 최근 40개. 같은 도면이면 이름·날짜가 달라도 바로 불러온다 */
var SCANSAVE={
  tx:function(mode,fn){return PDFSAVE.db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('f',mode),o=t.objectStore('f'),r=fn(o);t.oncomplete=function(){res(r&&r.result)};t.onerror=rej})})},
  put:function(v){return SCANSAVE.tx('readwrite',function(o){o.put(v,'scan:'+v.key);var q=o.get('scanidx');q.onsuccess=function(){var ix=q.result||{};ix[v.key]=Date.now();var ks=Object.keys(ix).sort(function(a,b){return ix[b]-ix[a]});ks.slice(40).forEach(function(k){delete ix[k];o.delete('scan:'+k)});o.put(ix,'scanidx')}})},
  /* 도면 전체 글자도 최근 8개까지 — 다시 열었을 때 검토가 바로 돌아가게 */putTx:function(k,P){var J=P.map(function(x){return {w:x.w,i:x.items.map(function(t){return t.r?[t.s,t.x,t.y,t.z,t.w,1]:[t.s,t.x,t.y,t.z,t.w]})}});return SCANSAVE.tx('readwrite',function(o){o.put(J,'tx:'+k);var q=o.get('txidx');q.onsuccess=function(){var ix=q.result||{};ix[k]=Date.now();Object.keys(ix).sort(function(a,b){return ix[b]-ix[a]}).slice(8).forEach(function(z){delete ix[z];o.delete('tx:'+z)});o.put(ix,'txidx')}})},
  getTx:function(k){return SCANSAVE.tx('readonly',function(o){return o.get('tx:'+k)}).then(function(J){return J&&J[0]&&J[0].i?J.map(function(o,i){return {page:i+1,w:o.w,items:o.i.map(function(t){var q={s:t[0],x:t[1],y:t[2],z:t[3],w:t[4]};if(t[5])q.r=1;return q})}}):null}).catch(function(){return null})},
  get:function(k){return SCANSAVE.tx('readonly',function(o){return o.get('scan:'+k)}).then(function(v){return v||SCANSAVE.tx('readonly',function(o){return o.get('scan')}).then(function(o2){return o2&&o2.key===scanKey()?o2:null})})}
};
async function fileFp(f){try{var n=262144,a=await f.slice(0,n).arrayBuffer(),b=await f.slice(Math.max(0,f.size-n)).arrayBuffer(),u=new Uint8Array(a.byteLength+b.byteLength+8);u.set(new Uint8Array(a),0);u.set(new Uint8Array(b),a.byteLength);new DataView(u.buffer).setFloat64(a.byteLength+b.byteLength,f.size);var h=new Uint8Array(await crypto.subtle.digest('SHA-256',u));return Array.prototype.map.call(h.slice(0,12),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')}catch(e){return ''}}
function scanCacheKey(){return S.fileFp?'fp:'+S.fileFp:scanKey()}
function lastPageKey(){return 'ed-last-'+scanKey()}
async function scanAll(){
  try{var sv=await SCANSAVE.get(scanCacheKey());
    if(sv&&(sv.key===scanCacheKey()||sv.key===scanKey())&&sv.ver===6&&S.pdf&&sv.an&&sv.an.pages===S.pdf.numPages&&(sv.an.textPages>0||!(S.pdf.scan&&S.pdf.scan.done))){
      S.idx=sv.rows;S.an=sv.an;S.noW=sv.an.noW||0;S.noP=sv.an.noP||'';S.noPs=sv.an.noPs||null;S.rev=null;S.autoOpened=true;S.userPicked=false;
      if(S.an.supply&&S.an.supply.kv&&!S.set.recvManual)S.set.recv=S.an.supply.kv>=1?'high':'low';
      loadIn();setProg(1);setStatus('저장해 둔 분석 결과를 불러왔습니다 · '+S.file.name+' · '+S.an.pages+'쪽');
      runReview();fillPageSelect();
      var lp=0;try{lp=parseInt(localStorage.getItem(lastPageKey())||'0',10)}catch(e){}
      var first=lp||((S.idx.filter(function(r){return cellKey(r.no,r.page,r.title)==='5'&&/평면도/.test(r.title||'')&&!/확대|PIT/.test(r.title||'')})[0]||S.idx.filter(function(r){return r.no})[0]||{page:1}).page);
      if(!S.segs.length){loadPage(first)}
      if(!sv.an.textPages)dsStart();return;
    }
  }catch(e){}
  var pdf=S.pdf,n=pdf.numPages,rows=[],LT={},panels=[],scheds=[],trays={},supply={kv:0,kva:0,kvs:{},tr:[]},textPages=0,lst=[];
  S.noW=0;S.noP='';S.noPs=null;S.idx=null;S.rev=null;S.autoOpened=false;S.userPicked=false;S.an={sched:[],schedPage:0,panels:[],supply:null,textPages:0,pages:n};
  renderAll();
  var VT=S.file&&S.file.vw&&S.file.vw.tt;/* 폰용 PDF: 도면 번호·이름은 DWG에서 읽은 것 그대로 */if(VT){S.noPs=S.file.vw.ps&&S.file.vw.ps.length>1?S.file.vw.ps:null;S.noP=(S.file.vw.ps||[])[0]||'';S.noW=S.file.vw.w||2}
  var TP=txPool(pdf,S.file),TX=[];try{
  for(var p=1;p<=n;p++){
    if(pdf!==S.pdf)return;
    setProg(p/n);setStatus('도면을 읽는 중… '+p+'/'+n+'쪽');
    var waited=0;while(!TP.many&&(S.pageLoading||(S.auto&&S.auto.busy))&&waited<600){await new Promise(function(r){setTimeout(r,100)});waited++}
    var tc=await TP.get(p),pg=tc.pg,vp=tc.vp,it=normItems(tc.items,vp);if(pdf!==S.pdf)return;TX.push({page:p,w:vp.width,items:txPos(tc.items,vp)});
    if(it.length>30)textPages++;
    var no=findSheetNo(it,vp.width,vp.height),no2=no?0:findSheetNo2(it,vp.width,vp.height);if(!no&&no2){no=no2;S.noW=2}
    var ttl=no?blockTitle(it,vp.width,vp.height):'';if(no2){ttl=cleanTitle(ttl);if(ttl.replace(/[^가-힣]/g,'').length<3){ttl=cleanTitle(blockTitle2(it,vp.width,vp.height));var fb=1}}
    if(VT&&VT[p-1]){no=VT[p-1][0]||0;ttl=VT[p-1][1]||'';fb=0}
    rows.push({page:p,no:no,title:ttl,fb:typeof fb!=='undefined'&&fb?1:0});var fb=0;if(!VT)rows[rows.length-1].hd=hdPage(it,vp.width,vp.height);if(p<=6)lst.push([it,vp.width,vp.height]);
    if(p===6&&!S.segs.length&&!S.userPicked&&!S.autoOpened){
      var nos=Object.keys(LT).map(Number).sort(function(a,b){return a-b}),tgt=nos.filter(function(k){return k>=500&&k<600&&/전등/.test(LT[k])&&/평면도/.test(LT[k])&&!/확대|PIT/.test(LT[k])})[0];
      var off=rows.filter(function(r){return r.no===nos[0]})[0];
      if(tgt&&off){var gp=off.page+nos.indexOf(tgt);if(gp>=1&&gp<=n){S.autoOpened=true;S.idx=rows.slice();fillPageSelect();loadPage(gp)}}
    }
    var lr=rows[rows.length-1];
    if(!S.segs.length&&!S.userPicked&&!S.autoOpened&&cellKey(lr.no,p)==='5'&&/평면도/.test(lr.title)&&!/확대|PIT/.test(lr.title)){S.autoOpened=true;S.idx=rows.slice();fillPageSelect();loadPage(p)}
    if(!VT&&no>=1&&no<=3){var lp=parseListPos(it,vp.width,vp.height);for(var k in lp)if(!LT[k])LT[k]=lp[k]}
    if(!VT&&p<=6&&/도면목록/.test(tc.items.map(function(x){return x.str}).join('').replace(/\s+/g,''))){var lp2=parseListLines(it,vp.width,vp.height);for(var k3 in lp2)if(!LT[k3])LT[k3]=lp2[k3]}
    try{
      var sc=parseSchedule(it,vp.width,vp.height);
      if(sc&&sc.length)scheds.push({page:p,no:no,rows:sc,complete:sc.filter(function(r){return r.complete}).length});
      var ps=parsePanels(it,vp.width,vp.height);
      ps.forEach(function(x){x.page=p;x.no=no;panels.push(x)});
      findTrays(it).forEach(function(k){(trays[k]||(trays[k]=[])).indexOf(p)<0&&trays[k].push(p)});
      var sp=parseSupply(it);
      for(var kk in sp.kvs)supply.kvs[kk]=(supply.kvs[kk]||0)+sp.kvs[kk];
      sp.tr.forEach(function(v){supply.tr.push(v)});
    }catch(e){}
    try{pg.cleanup()}catch(e){}
    if(p%8===0){if(!S.rev){S.idx=rows.slice();fillPageSelect()}await new Promise(function(r){setTimeout(r,0)})}
  }}finally{TP.end()}
  S._at={k:scanKey(),p:TX};
  /* 같은 '번호'가 쪽마다 되풀이되면 도면번호가 아니라 표제란의 등록번호(제 서울E-2-503호)다 → 버리고 진짜 번호 칸(EF-102)에서 다시 */if(!VT){var rn={};rows.forEach(function(r){if(r.no)rn[r.no]=(rn[r.no]||0)+1});rows.forEach(function(r){if(rn[r.no]>=3&&rn[r.no]>n*.25){r.no=0;r.title='';r.fb=0;LT={};S.noW=0}});rows.forEach(function(r){if(r.hd&&r.no&&r.title.replace(/[^가-힣]/g,'').length>=3)delete r.hd})}
  /* E-000 모양이 아닌 도면번호(T-·F-·통신-…)와 도면명 */
  var hf=VT?null:hdFix(rows);if(hf){if(hf.pres.length>1||hf.pres[0]!=='E-'){S.noP=hf.pres[0];S.noPs=hf.pres;if(hf.w)S.noW=hf.w}if(!Object.keys(LT).length||hf.pres[0]!=='E-')lst.forEach(function(a){if(!/도면목록|목록표/.test(a[0].map(function(x){return x.str}).join('').replace(/\s+/g,'')))return;var L=hdList(a[0],a[1],a[2],hf.pres);for(var k in L)if(!LT[k])LT[k]=L[k]})}
  rows.forEach(function(r){
    if(!r.no)return;var lt=LT[r.no]||'';r.listTitle=lt;
    if(lt&&(!r.title||r.fb)){r.title=lt}
    else if(r.title&&lt&&normTitle(r.title)!==normTitle(lt)){var a1=normTitle(String(r.title).replace(/[(（][^)）]*[)）]/g,'')),b1=normTitle(String(lt).replace(/[(（][^)）]*[)）]/g,''));if(a1!==b1&&a1.indexOf(b1)<0&&b1.indexOf(a1)<0)r.diff=true}
  });
  if(S.pdf.scan)dsTitle(rows);
  var bk=0;for(var k2 in supply.kvs){if(supply.kvs[k2]>bk){bk=supply.kvs[k2];supply.kv=parseFloat(k2)}}
  if(supply.kvs[22.9])supply.kv=22.9;
  supply.kva=supply.tr.length?Math.max.apply(null,supply.tr):0;
  var best=null;scheds.forEach(function(s){if(!best||s.complete>best.complete)best=s});
  cvNm(rows,'title');S.idx=rows;
  var main=best&&best.complete>=3?best:null;
  S.an={sched:main?main.rows:[],schedPage:main?main.page:0,panels:panels,supply:supply,textPages:textPages,pages:n,trays:trays,extra:scheds.filter(function(s){return s!==main})};
  if(supply.kv&&!S.set.recvManual)S.set.recv=supply.kv>=1?'high':'low';
  loadIn();
  setProg(1);setStatus('분석 완료 · '+S.file.name+' · '+n+'쪽');
  try{S.an.noW=S.noW||0;S.an.noP=S.noP;S.an.noPs=S.noPs;SCANSAVE.put({ver:6,key:scanCacheKey(),rows:rows,an:S.an,at:Date.now()}).then(function(){return SCANSAVE.putTx(scanCacheKey(),TX)}).catch(function(){})}catch(e){}
  runReview();
  fillPageSelect();
  var first=rows.filter(function(r){return cellKey(r.no,r.page,r.title)==='5'&&/평면도/.test(r.title||'')&&!/확대|PIT/.test(r.title||'')})[0]||rows.filter(function(r){return r.no})[0];
  if(first&&!S.segs.length&&!S.autoOpened){loadPage(first.page)}
  if(!textPages)dsStart();
}
function setProg(f){var b=$('prog');if(!b)return;b.parentNode.hidden=f>=1;b.style.width=Math.round(f*100)+'%'}
function runReview(){
  S.rev=buildReview({settings:S.set,panels:S.an.panels,schedule:S.an.sched,schedPage:S.an.schedPage,extra:S.an.extra||[]});
  renderAll();
}

/* ---------- 화면 ---------- */
function badge(sev){return '<span class="badge '+sev+'">'+SEV_L[sev]+'</span>'}
function counts(){
  var c={bad:0,warn:0,info:0,ok:0};
  if(!S.rev)return c;
  S.rev.cables.forEach(function(o){if(!o.skip||o.skipConduitOnly)c[o.sev]++});
  (S.rev.wires||[]).forEach(function(o){c[o.sev]++});
  (S.rev.trays||[]).forEach(function(o){c[o.sev]++});
  S.rev.panels.forEach(function(o){c[o.sev]++});
  S.rev.cross.forEach(function(o){c[o.sev]++});
  if(S.idx)S.idx.forEach(function(r){if(r.diff)c.warn++});
  return c;
}
function renderAll(){renderTabs();renderSumTable();renderSum();renderCls();renderCab();renderGuide();if(S.tab==='home')renderHome()}
/* ---------- 화면 이동 기록·안드로이드 뒤로가기 ----------
   조항 원문을 열 때 그 전 화면(탭·열린 조항·스크롤)을 NAV에 쌓고, 뒤로가기·‘← 검색 결과’는 goBack()으로 되돌린다.
   history에 ‘지킴이’ 칸을 하나 더 넣어 두어, 뒤로가기 한 번에 앱이 꺼지지 않게 한다. */
var NAV=[];
function navPush(){NAV.push({tab:S.tab,kSel:S.kSel||null,fl:S.flowSel||null,y:window.scrollY||0});if(NAV.length>30)NAV.shift()}
function goBack(){
  var e=NAV.pop();if(!e)return false;
  S.tab=e.tab;S.kSel=e.kSel;S.flowSel=e.fl||null;renderTabs();
  if(e.tab==='qty'){resize();draw()}
  window.scrollTo(0,e.y);requestAnimationFrame(function(){window.scrollTo(0,e.y)});
  return true;
}
/* 묶음 이름과 같은 이름의 화면이 있으면(prog 등) 그 화면으로 — 안 그러면 묶음에서 마지막에 본 화면(예산)으로 되돌아감 */
function setTab(t){
  for(var i=0;i<TAB_G.length;i++)if(TAB_G[i][0]===t){if(TAB_G[i][2].indexOf(t)<0)t=TAB_LAST[t]||TAB_G[i][2][0];break}
  NAV.length=0;if(t==='flow')S.flowSel=null;S.tab=t;renderTabs();
  if(t==='qty'){resize();if(S.segs.length)fitView();draw()}
  window.scrollTo({top:0})
}
function openFromCls(page){$('pageNo').value=page;setTab('qty');loadPage(page)}
function jumpBtn(page,label){return page?'<button type="button" data-pg="'+page+'">'+(label||'도면 보기')+'</button>':''}
function bindJumps(root){root.querySelectorAll('[data-pg]').forEach(function(b){b.addEventListener('click',function(){openFromCls(parseInt(b.dataset.pg,10))})});
  root.querySelectorAll('[data-kec]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();openKEC(a.dataset.kec)})})}
function lk(s){return esc(s).replace(/KEC\s*(\d{3}(?:\.\d+)*)/g,'<a href="#" class="keclink" data-kec="$1">KEC $1</a>')}

function renderSum(){
  var box=$('v-sum'),h='';
  if(!S.pdf){
    box.innerHTML='<div class="card hero"><div class="big"></div><h2>전기 도면 PDF를 열어 보세요</h2><div class="mini">177쪽짜리 도면도 한 번에 읽어서 분류하고 검토합니다.</div>'+
      '<div class="steps"><div class="step"><b>① PDF 열기</b><span>오른쪽 위 버튼으로 도면을 고르세요.</span></div><div class="step"><b>② 자동 분석</b><span>도면번호·분전반·간선 목록을 글자로 읽어요.</span></div><div class="step"><b>③ 결과 확인</b><span>문제가 있는 곳부터 알려 드려요. 거리·전류만 직접 넣으면 전압강하도 계산해요.</span></div></div></div>';
    return;
  }
  if(!S.rev){box.innerHTML='<div class="card hero"><div class="big"></div><h2>도면을 읽는 중입니다…</h2><div class="mini">쪽 수가 많으면 1~2분 걸릴 수 있어요. 이 화면을 닫지 마세요.</div></div>';return}
  var an=S.an,c=counts();
  if(an.textPages<an.pages*0.3){
    h+='<div class="banner warn">글자가 거의 없는 <b>그림 도면(스캔)</b>이에요. '+(S.pdf&&S.pdf.scan&&S.pdf.scan.done?'글자를 읽어 도면 이름과 수량표를 찾았어요. 흐린 글자는 틀릴 수 있으니 그림과 함께 봐 주세요.':'글자를 읽으면 도면 이름과 ‘심볼·규격·수량’ 표를 찾아 내역과 맞춰 봐요.')+' 심벌을 하나씩 세려면 CAD에서 낸 PDF나 DWG가 더 정확해요.</div>';
  }
  var noC=S.idx?S.idx.filter(function(r){return r.no}).length:0;
  h+='<div class="stats">'+
    '<div class="stat"><div class="n">'+an.pages+'</div><div class="l">전체 쪽</div></div>'+
    '<div class="stat"><div class="n">'+noC+'</div><div class="l">도면번호 인식</div></div>'+
    '<div class="stat"><div class="n">'+an.panels.length+'</div><div class="l">분전반 결선도</div></div>'+
    '<div class="stat"><div class="n">'+an.sched.length+'</div><div class="l">간선 목록 줄</div></div>'+
    '<div class="stat bad"><div class="n">'+c.bad+'</div><div class="l">오류</div></div>'+
    '<div class="stat warn"><div class="n">'+c.warn+'</div><div class="l">주의</div></div>'+
    '<div class="stat info"><div class="n">'+c.info+'</div><div class="l">ℹ️ 참고</div></div>'+
    '<div class="stat ok"><div class="n">'+c.ok+'</div><div class="l">정상</div></div></div>';
  /* 수전 */
  var sp=an.supply,limit=S.set.limits[S.set.recv];
  h+='<div class="card"><h2>수전 방식과 전압강하 기준</h2>';
  if(sp&&sp.kv){h+='<div>수변전 도면에서 <b>'+sp.kv+'kV 수전</b>'+(sp.kva?', 변압기 <b>'+sp.kva+'kVA</b>':'')+'을(를) 읽었습니다. </div>'}
  else h+='<div>수변전 도면에서 수전 전압을 읽지 못했습니다. 아래 기준을 직접 고르세요.</div>';
  h+='<div class="mini" style="margin-top:6px">현재 기준: <b>'+(S.set.recv==='high'?'고압 이상 수전 · 자가 변압기':'저압 수전')+'</b> → 조명 '+limit['조명']+'% / 기타 '+limit['기타']+'% ('+lk('KEC 232.3.9')+')'+(S.set.distAllow?' · 100m 초과분 0.005%/m 가산(최대 0.5%)':'')+'</div>'+
    '<div style="margin-top:8px"><button type="button" id="goSet">기준 바꾸기</button></div></div>';
  /* 먼저 확인 */
  var iss=[];
  S.rev.cables.forEach(function(o){if(o.skip&&!o.skipConduitOnly)return;o.findings.forEach(function(f){if(f.sev==='bad'||f.sev==='warn')iss.push({sev:f.sev,t:f.t,w:'간선 #'+o.no+' · '+o.to+' ← '+o.from,pg:S.an.schedPage})})});
  S.rev.panels.forEach(function(o){o.findings.forEach(function(f){if(f.sev==='bad'||f.sev==='warn')iss.push({sev:f.sev,t:f.t,w:'분전반 '+o.name+(o.no?' · '+shNo(o.no):''),pg:o.page})})});
  S.rev.cross.forEach(function(o){if(o.sev!=='info')iss.push({sev:o.sev,t:o.t,w:'도면 간 대조',pg:0})});
  (S.rev.wires||[]).forEach(function(o){o.findings.forEach(function(f){if(f.sev!=='info')iss.push({sev:f.sev,t:f.t,w:'배선표 '+(o.no?shNo(o.no):o.page+'쪽')+' · '+o.cable,pg:o.page})})});
  (S.rev.trays||[]).forEach(function(o){o.findings.forEach(function(f){if(f.sev!=='info')iss.push({sev:f.sev,t:f.t,w:'트레이 '+(o.name||''),pg:0})})});
  if(S.idx)S.idx.forEach(function(r){if(r.diff)iss.push({sev:'warn',t:shNo(r.no)+' 쪽의 도면명 “'+r.title+'”가 도면목록표 “'+r.listTitle+'”와 다릅니다.',w:'도면목록표 대조',pg:r.page})});
  iss.sort(function(a,b){return sevRank(b.sev)-sevRank(a.sev)});
  h+='<div class="card"><h2>먼저 확인할 것 <span class="mini">('+iss.length+'건)</span></h2>';
  if(!iss.length)h+='<div class="empty2">자동으로 찾은 오류·주의 항목이 없습니다. <br><span class="mini">거리·전류를 입력하면 전압강하도 검토합니다.</span></div>';
  iss.slice(0,15).forEach(function(x){h+='<div class="issue"><div class="ic">'+SEV_I[x.sev]+'</div><div class="tx">'+lk(x.t)+'<small>'+esc(x.w)+'</small></div>'+jumpBtn(x.pg)+'</div>'});
  if(iss.length>15)h+='<div class="mini" style="padding-top:8px">…외 '+(iss.length-15)+'건은 각 탭에서 확인하세요.</div>';
  h+='</div>';
  if(!an.sched.length)h+='<div class="banner info">ℹ️ 간선 목록(CABLE SCHEDULE: 번호·규격·FROM·TO)을 찾지 못했습니다. 이 도면은 간선 목록이 없거나 형식이 달라서 허용전류·전압강하 검토를 건너뜁니다.</div>';
  box.innerHTML=h;bindJumps(box);
  var gs=$('goSet');if(gs)gs.addEventListener('click',function(){setTab('cab');var d=$('setBox');d.open=true;d.scrollIntoView({behavior:'smooth'})});
}

function renderCls(){
  var box=$('cells'),q=($('clsFind').value||'').trim().toLowerCase();
  box.innerHTML='';
  if(!S.idx){$('clsInfo').textContent=S.pdf?'도면을 읽는 중…':'PDF를 열면 자동으로 분류됩니다.';return}
  $('clsInfo').textContent=S.idx.length+'쪽 · '+S.idx.filter(function(r){return r.no}).length+'개 도면번호';
  var mism=S.idx.filter(function(r){return r.diff}).length;
  $('clsNote').textContent=(mism?'쪽의 도면명이 도면목록표와 다른 도면 '+mism+'개는 주황색으로 표시했습니다. ':'')+'번호·도면명은 각 쪽 표제란에서 읽었습니다.';
  cellsOf().forEach(function(c){
    var rows=S.idx.filter(function(r){return cellKey(r.no,r.page,r.title)===c.k});
    if(!rows.length)return;
    var shown=q?rows.filter(function(r){return (String(r.no)+' '+r.title+' p'+r.page).toLowerCase().indexOf(q)>=0}):rows;
    if(q&&!shown.length)return;
    var d=document.createElement('details');d.className='cell';if(q)d.open=true;
    d.innerHTML='<summary><span class="cn">'+esc(c.name)+'</span><span class="cc">'+rows.length+'쪽</span><span class="rv '+c.rv+'">'+esc(c.rt)+'</span></summary><div class="plist"></div>';
    var pl=d.querySelector('.plist');
    shown.forEach(function(r){
      var b=document.createElement('button');b.type='button';b.className='prow'+(r.no&&!r.title?' miss':'')+(r.diff?' diff':'');
      b.innerHTML='<span class="pn">'+(r.no?shNo(r.no):'-')+'</span><span class="pt">'+esc(r.title||(r.no?'(도면명 확인 필요)':r.bk?'(바탕만 있는 장 — 표제란 없음)':'(번호 없음)'))+(r.diff?'<br><small class="sub">목록표: '+esc(r.listTitle)+'</small>':'')+'</span><span class="pp">'+r.page+'쪽</span>';
      b.addEventListener('click',function(){openFromCls(r.page)});
      pl.appendChild(b);
    });
    box.appendChild(d);
  });
  if(!box.children.length)box.innerHTML='<p class="empty2">검색 결과가 없습니다.</p>';
}

function fnum(n,d){return n==null||isNaN(n)?'-':(Math.round(n*Math.pow(10,d||0))/Math.pow(10,d||0)).toString()}
function renderCab(){
  var box=$('v-cab');
  if(!S.rev){box.innerHTML='<div class="card empty2">'+(S.pdf?'도면을 읽는 중입니다…':'PDF를 열면 간선·분전반 검토 결과가 여기에 나옵니다.')+'</div>';return}
  var keep=$('setBox')&&$('setBox').open,h='';
  h+=flowChips([['design','sys','설비별 설계 기준'],['build','panel','분전반·차단기 시공'],['build','wire','배선·케이블 시공']]);
  h+=ampTableHtml(false);
  h+=settingsHtml(keep);
  h+='<div class="chips" id="chipbar"></div>';
  h+='<div id="cablist"></div>';
  box.innerHTML=h;
  bindSettings();
  renderChips();renderCabList();
}
/* 지금 검토에 쓰는 케이블 허용전류표(설정값) — 간선·분전반 검토할 때 같이 본다 */
function ampTableHtml(open){
  var s=S.set,E=s.amp.E||{},F=s.amp.F||{},E2=s.amp.E2||{},tf=s.tempF||1,gf=s.groupF||1;
  var ks=Object.keys(E).concat(Object.keys(F)).map(Number).filter(function(v,i,a){return a.indexOf(v)===i}).sort(function(a,b){return a-b});
  var cf=(tf!==1||gf!==1);
  var rows=ks.map(function(k){var e=E[k],f=F[k];
    return '<tr><td>'+k+'</td><td>'+(e!=null?e:'-')+'</td><td>'+(f!=null?f:'-')+'</td><td>'+(E2[k]!=null?E2[k]:'-')+'</td>'+(cf?'<td>'+(e!=null?Math.round(e*tf*gf):'-')+'</td><td>'+(f!=null?Math.round(f*tf*gf):'-')+'</td>':'')+'</tr>'}).join('');
  return '<details class="card amptbl"'+(open?' open':'')+'><summary>케이블 허용전류표 <span class="mini">(지금 검토에 쓰는 값, A)</span></summary>'+
    '<div class="tblwrap"><table><thead><tr><th>㎟</th><th>3·4심 3상</th><th>단심 3상</th><th>2심 단상</th>'+(cf?'<th>다심×보정</th><th>단심×보정</th>':'')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<div class="mini" style="margin-top:6px"><button type="button" class="am-go" data-amgo="1">전선관·지중·저감까지 보기</button> 구리·XLPE(90℃) 기본값 — '+lk('KEC 232.5')+'는 KS C IEC 60364-5-52 부속서 B 표를 따르게 하고 그 표는 KEC 본문에 없어서, 설계도서·시방서 값과 다르면 ‘검토 기준 설정’에서 고쳐 쓰세요. 보정계수: 온도 '+tf+' · 집합 '+gf+'. 판정: 허용전류(보정 후) ≥ 차단기 AT ('+lk('KEC 212.4.1')+')</div></details>';
}
function settingsHtml(open){
  var s=S.set,lm=s.limits;
  var aRow=function(t,n){return '<div class="mini" style="margin-top:6px">'+n+'</div><div class="amp">'+Object.keys(s.amp[t]||{}).sort(function(a,b){return a-b}).map(function(k){return ampIn(t,k)}).join('')+'</div>'};
  function ampIn(t,k){return '<label>'+k+'㎟<input type="number" data-amp="'+t+':'+k+'" value="'+s.amp[t][k]+'" min="1"></label>'}
  return '<details class="set card" id="setBox"'+(open?' open':'')+'><summary>검토 기준 설정 <span class="mini">(직접 정하는 값 — 바꾸면 바로 다시 계산)</span></summary>'+
   '<div class="setgrid">'+
   '<label>수전 방식<select id="sRecv"><option value="high"'+(s.recv==='high'?' selected':'')+'>고압 이상 수전(자가 변압기)</option><option value="low"'+(s.recv==='low'?' selected':'')+'>저압 수전</option></select></label>'+
   '<label>기본 부하 구분<select id="sKind"><option value="기타"'+(s.kind==='기타'?' selected':'')+'>기타(전열·동력 등)</option><option value="조명"'+(s.kind==='조명'?' selected':'')+'>조명</option></select></label>'+
   '<label>고압 수전 한계 조명 / 기타(%)<span style="display:flex;gap:6px"><input type="number" step="0.1" id="lhL" value="'+lm.high['조명']+'"><input type="number" step="0.1" id="lhE" value="'+lm.high['기타']+'"></span></label>'+
   '<label>저압 수전 한계 조명 / 기타(%)<span style="display:flex;gap:6px"><input type="number" step="0.1" id="llL" value="'+lm.low['조명']+'"><input type="number" step="0.1" id="llE" value="'+lm.low['기타']+'"></span></label>'+
   '<label>부하율(차단기 AT 대비 %) — 전류를 안 넣었을 때<input type="number" id="sRate" value="'+s.loadRate+'" min="1" max="100"></label>'+
   '<label>온도 보정계수<input type="number" step="0.01" id="sTemp" value="'+s.tempF+'"></label>'+
   '<label>다회로(그룹) 보정계수<input type="number" step="0.01" id="sGrp" value="'+s.groupF+'"></label>'+
   '<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="sDist"'+(s.distAllow?' checked':'')+' style="min-height:auto;width:auto"> 100m 초과 가산(0.005%/m, 최대 0.5%)</label>'+
   '</div>'+
   '<div class="mini" style="margin-top:10px"><b>허용전류 표</b> — '+lk('KEC 232.5.2')+'는 KS C IEC 60364-5-52 부속서 B의 표를 따르도록 정하고 있고, 그 표는 KEC 본문에 없습니다. 아래는 구리·XLPE·공기 중(트레이)·30℃ 값입니다(LS전선·대한전선·KBI 카탈로그의 KS 값). 3·4심은 3상, 2심은 단상 값을 씁니다('+lk('KEC 232.5.4')+').</div>'+
   aRow('E','3·4심 케이블, 3상(E)')+aRow('F','단심 케이블, 3상 삼각(F)')+aRow('E2','2심 케이블, 단상(E)')+aRow('F2','단심 2가닥, 단상(F)')+
   '<div class="mini" style="margin-top:12px"><b>배관 충전율 기준</b> — 전선 바깥지름으로 구한 단면적 합 ÷ 관 내단면적. KEC에는 수치 기준이 없어 직접 정합니다(기본값: 여러 가닥·다른 굵기 32%, 같은 굵기 48%, 1가닥 53%). 관 내경은 호칭(예: E 51 → 51mm)으로 계산합니다.</div>'+
   '<div class="setgrid"><label>다른 굵기 섞임(%)<input type="number" id="cf" value="'+s.condFill+'"></label><label>같은 굵기(%)<input type="number" id="cfs" value="'+s.condFillSame+'"></label><label>1가닥(%)<input type="number" id="cf1" value="'+s.condFill1+'"></label></div>'+
   '<div class="mini" style="margin-top:12px"><b>전선 바깥지름(mm)</b> — 근사값입니다. 실제 쓰는 제조사 카탈로그 값으로 고치세요(트레이·배관 계산에 씁니다).</div>'+odGrid(s)+
   '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="sReset">기본값으로 되돌리기</button><button type="button" id="copyCab">간선 결과 복사(엑셀용)</button></div><div class="mini" id="copyMsg"></div></details>';
}
function bindSettings(){
  function chg(fn){return function(e){fn(e.target);S.set.recvManual=S.set.recvManual||false;saveSet();runReview()}}
  var el=$('sRecv');if(!el)return;
  el.addEventListener('change',function(e){S.set.recv=e.target.value;S.set.recvManual=true;saveSet();runReview()});
  $('sKind').addEventListener('change',chg(function(t){S.set.kind=t.value}));
  $('lhL').addEventListener('change',chg(function(t){S.set.limits.high['조명']=parseFloat(t.value)||0}));
  $('lhE').addEventListener('change',chg(function(t){S.set.limits.high['기타']=parseFloat(t.value)||0}));
  $('llL').addEventListener('change',chg(function(t){S.set.limits.low['조명']=parseFloat(t.value)||0}));
  $('llE').addEventListener('change',chg(function(t){S.set.limits.low['기타']=parseFloat(t.value)||0}));
  $('sRate').addEventListener('change',chg(function(t){S.set.loadRate=Math.min(100,Math.max(1,parseFloat(t.value)||100))}));
  $('sTemp').addEventListener('change',chg(function(t){S.set.tempF=parseFloat(t.value)||1}));
  $('sGrp').addEventListener('change',chg(function(t){S.set.groupF=parseFloat(t.value)||1}));
  $('sDist').addEventListener('change',chg(function(t){S.set.distAllow=t.checked}));
  [['cf','condFill'],['cfs','condFillSame'],['cf1','condFill1']].forEach(function(a){$(a[0]).addEventListener('change',function(e){S.set[a[1]]=parseFloat(e.target.value)||S.set[a[1]];saveSet();runReview()})});
  document.querySelectorAll('[data-od]').forEach(function(i){i.addEventListener('change',function(){var a=i.dataset.od.split(':');S.set.od[a[0]][a[1]]=parseFloat(i.value)||0;saveSet();runReview()})});
  document.querySelectorAll('[data-amp]').forEach(function(i){i.addEventListener('change',function(e){var a=i.dataset.amp.split(':');S.set.amp[a[0]][a[1]]=parseFloat(i.value)||0;saveSet();runReview()})});
  $('sReset').addEventListener('click',function(){var d=defaultSettings();['recv','kind','limits','distAllow','loadRate','tempF','groupF','amp','od','condFill','condFill1','condFillSame'].forEach(function(k){S.set[k]=d[k]});S.set.recvManual=false;if(S.an.supply&&S.an.supply.kv)S.set.recv=S.an.supply.kv>=1?'high':'low';saveSet();runReview();toast('기본값으로 되돌렸습니다.')});
  $('copyCab').addEventListener('click',copyCab);
}
function renderChips(){
  var bar=$('chipbar');if(!bar)return;
  var items=[['all','전체'],['bad','오류'],['warn','주의'],['info','ℹ️ 참고'],['ok','정상']];
  var mode=S.cabMode||'cab';
  bar.innerHTML='<button type="button" class="chip" data-m="cab" aria-pressed="'+(mode==='cab')+'">간선 케이블 '+S.rev.cables.length+'</button><button type="button" class="chip" data-m="pnl" aria-pressed="'+(mode==='pnl')+'">분전반 '+S.rev.panels.length+'</button><button type="button" class="chip" data-m="wire" aria-pressed="'+(mode==='wire')+'">평면도 배선표 '+(S.rev.wires||[]).length+'</button><button type="button" class="chip" data-m="tray" aria-pressed="'+(mode==='tray')+'">케이블트레이 '+(S.set.trays||[]).length+'</button><span style="width:8px"></span>'+
    items.map(function(a){return '<button type="button" class="chip" data-f="'+a[0]+'" aria-pressed="'+(S.filter===a[0])+'">'+a[1]+'</button>'}).join('')+
    '<input type="text" id="cabFind" placeholder="이름 검색" value="'+esc(S.find)+'" style="flex:1 1 140px;min-height:34px">';
  bar.querySelectorAll('[data-m]').forEach(function(b){b.addEventListener('click',function(){S.cabMode=b.dataset.m;renderChips();renderCabList()})});
  bar.querySelectorAll('[data-f]').forEach(function(b){b.addEventListener('click',function(){S.filter=b.dataset.f;renderChips();renderCabList()})});
  $('cabFind').addEventListener('input',function(e){S.find=e.target.value;renderCabList()});
}
function passF(sev,txt){
  if(S.filter!=='all'&&sev!==S.filter)return false;
  if(S.find&&txt.toLowerCase().indexOf(S.find.toLowerCase())<0)return false;
  return true;
}
function renderCabList(){
  var box=$('cablist');if(!box)return;var h='';
  if((S.cabMode||'cab')==='cab'){
    if(!S.rev.cables.length)h='<div class="card empty2">간선 목록을 읽지 못했습니다.<br><span class="mini">도면에 CABLE SCHEDULE(번호·규격·FROM·TO 표)가 있어야 검토할 수 있어요.</span></div>';
    else{
      h='<div class="list two">';var n=0;
      S.rev.cables.forEach(function(o){
        var txt=o.no+' '+o.cable+' '+o.from+' '+o.to;if(!passF(o.sev,txt))return;n++;
        h+=cabCard(o);
      });
      h+='</div>';if(!n)h='<div class="card empty2">조건에 맞는 항목이 없습니다.</div>';
    }
  }else if(S.cabMode==='wire'){
    var ws=S.rev.wires||[];h='<div class="list two">';var k=0;
    ws.forEach(function(o){if(!passF(o.sev,o.cable+' '+o.route))return;k++;h+=wireCard(o)});
    h+='</div>';if(!ws.length)h='<div class="card empty2">평면도에서 배선표(번호·배선규격·배관규격)를 찾지 못했습니다.</div>';else if(!k)h='<div class="card empty2">조건에 맞는 항목이 없습니다.</div>';
  }else if(S.cabMode==='tray'){
    h=trayHtml();
  }else{
    h='<div class="list two">';var m=0;
    S.rev.panels.forEach(function(o){if(!passF(o.sev,o.name+' '+o.loc))return;m++;h+=panelCard(o)});
    h+='</div>';if(!m)h='<div class="card empty2">조건에 맞는 분전반이 없습니다.</div>';
  }
  box.innerHTML=h;bindJumps(box);if(S.cabMode==='tray')bindTray(box);
  box.querySelectorAll('input[data-len]').forEach(function(i){i.addEventListener('change',function(){setIn('len',i.dataset.len,i.value)})});
  box.querySelectorAll('input[data-cur]').forEach(function(i){i.addEventListener('change',function(){setIn('cur',i.dataset.cur,i.value)})});
  box.querySelectorAll('select[data-kind]').forEach(function(i){i.addEventListener('change',function(){setIn('kindRow',i.dataset.kind,i.value)})});
}
function setIn(k,no,v){
  if(v===''||v==null)delete S.set[k][no];else S.set[k][no]=(k==='kindRow')?v:parseFloat(v);
  saveIn();runReview();
}
function cabCard(o){
  var h='<div class="card cab sev-'+o.sev+'"><div class="ch"><span class="no">#'+o.no+'</span><b>'+esc(o.to||'?')+' ← '+esc(o.from||'?')+'</b>'+(o.skip?'<span class="badge info">검토 제외</span>':badge(o.sev))+'</div>'+
    '<div class="cs">'+esc(o.cable)+(o.tray?' · '+esc(o.tray):'')+'</div>';
  if(o.skipConduitOnly&&o.conduit)h+='<div class="kv">'+condKV(o.conduit)+'</div>';
  if(!o.skip){
    var izc=o.iz!=null&&o.at?(o.iz<o.at?'bad':(o.iz<o.at*1.1?'warn':'ok')):'';
    h+='<div class="kv"><div>허용전류<b class="'+izc+'">'+(o.iz!=null?fnum(o.iz,0)+' A':'-')+'</b></div><div>차단기 AT<b>'+(o.at?o.at+' A':'-')+'</b><span style="font-size:11px">'+esc(o.atBy||'')+'</span></div>'+
      '<div>보호도체<b class="'+(o.pe?(o.pe>=o.peNeed?'ok':'bad'):'')+'">'+(o.pe?o.pe+'㎟':'-')+'</b><span style="font-size:11px">'+(o.peNeed?'최소 '+fnum(o.peNeed,1)+'㎟':'')+'</span></div>'+condKV(o.conduit)+'</div>';
    var Lv=S.set.len[o.no]!=null?S.set.len[o.no]:'',Cv=S.set.cur[o.no]!=null?S.set.cur[o.no]:'',kd=S.set.kindRow[o.no]||'';
    h+='<div class="vdin"><label>거리 <input type="number" min="0" step="1" data-len="'+o.no+'" value="'+Lv+'" placeholder="m" inputmode="decimal"> m</label>'+
      '<label>전류 <input type="number" min="0" step="1" data-cur="'+o.no+'" value="'+Cv+'" placeholder="'+(o.at?fnum(o.at*S.set.loadRate/100,0):'A')+'" inputmode="decimal"> A</label>'+
      '<label>구분 <select data-kind="'+o.no+'"><option value="">기본('+S.set.kind+')</option><option value="조명"'+(kd==='조명'?' selected':'')+'>조명</option><option value="기타"'+(kd==='기타'?' selected':'')+'>기타</option></select></label></div>';
    if(o.cumPct!=null){
      var f=Math.min(100,o.cumPct/o.limit*100),cl=o.cumPct>o.limit?'bad':(o.cumPct>o.limit*.8?'warn':'ok');
      h+='<div class="gauge"><i class="'+cl+'" style="width:'+f+'%"></i><span>누적 '+fnum(o.cumPct,2)+'% / 허용 '+fnum(o.limit,2)+'%'+(o.selfPct!=null?' (이 구간 '+fnum(o.selfPct,2)+'%)':'')+'</span></div>';
    }else h+='<div class="gauge"><span>거리를 넣으면 전압강하를 계산합니다'+(o.partial&&o.cumLen?' (상위 구간 거리도 필요)':'')+'</span></div>';
  }
  if(o.findings.length){h+='<ul class="fl">'+o.findings.map(function(f){return '<li class="'+f.sev+'">'+SEV_I[f.sev]+' '+lk(f.t)+'</li>'}).join('')+'</ul>'}
  h+='<div style="margin-top:8px">'+jumpBtn(S.an.schedPage,'간선 목록 보기')+'</div></div>';
  return h;
}
function panelCard(o){
  var P=S.an.panels.filter(function(p){return p.name===o.name&&p.page===o.page})[0];
  var h='<div class="card cab sev-'+o.sev+'"><div class="ch"><b>'+esc(o.label||o.name)+'</b>'+badge(o.sev)+'</div>'+
    '<div class="cs">'+(o.no?shNo(o.no)+' · ':'')+esc(o.loc||'위치 미표기')+(o.from?' · 전원: '+esc(o.from):'')+(o.phase?' · '+o.phase:'')+'</div>'+
    '<div class="kv"><div>인입 차단기<b>'+(o.main?(o.main.type?o.main.type+' ':'')+o.main.af+'/'+o.main.at+'A':'-')+'</b></div><div>분기 회로<b>'+o.count+'</b></div><div>예비 회로<b>'+o.sp+'</b></div><div>분기 AT 합<b>'+o.sumAT+' A</b></div></div>';
  if(o.findings.length)h+='<ul class="fl">'+o.findings.map(function(f){return '<li class="'+f.sev+'">'+SEV_I[f.sev]+' '+lk(f.t)+'</li>'}).join('')+'</ul>';
  if(P&&P.br.length){h+='<details style="margin-top:8px"><summary class="mini" style="cursor:pointer">회로 목록 보기 ('+P.br.length+')</summary><ul class="cir">'+P.br.map(function(b){return '<li>'+esc(b.name||'(이름 미확인)')+' — '+(b.type?b.type+' ':'')+(b.poles?b.poles+'P ':'')+b.af+'AF/'+b.at+'AT</li>'}).join('')+'</ul></details>'}
  h+='<div style="margin-top:8px">'+jumpBtn(o.page)+'</div></div>';
  return h;
}
function copyCab(){
  var rows=[['번호','도착','발신','케이블','허용전류(A)','차단기AT(A)','보호도체(㎟)','거리(m)','전류(A)','구간 전압강하(%)','누적(%)','허용(%)','판정']];
  S.rev.cables.forEach(function(o){rows.push([o.no,o.to,o.from,o.cable,o.iz!=null?fnum(o.iz,0):'',o.at||'',o.pe||'',S.set.len[o.no]||'',S.set.cur[o.no]||'',o.selfPct!=null?fnum(o.selfPct,2):'',o.cumPct!=null?fnum(o.cumPct,2):'',o.limit?fnum(o.limit,2):'',o.skip?'제외':SEV_L[o.sev]])});
  var txt=rows.map(function(r){return r.join('\t')}).join('\n'),m=$('copyMsg');
  function fb(){var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');m.textContent='복사했습니다. 엑셀에 붙여넣으세요.'}catch(e){m.textContent='복사하지 못했습니다.'}document.body.removeChild(ta)}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){m.textContent='복사했습니다. 엑셀에 붙여넣으세요.'},fb);else fb();
}
function renderGuide(){
  var box=$('v-gd'),h='<div class="card"><h2>분야별 검토 노트</h2><div class="mini">도면 쪽을 열면 그 도면에 맞는 노트가 도면 옆에 자동으로 뜹니다. 여기서는 전체를 볼 수 있어요.</div>'+STUDY.map(function(s){return studyCard(s,false)}).join('')+'</div><div class="card"><h2>도면 종류별 검토 가이드</h2><div class="mini">무엇을 봐야 하는지, 그중 앱이 대신 해 주는 것과 직접 확인할 것을 나눴어요. <span class="tag auto">자동</span> <span class="tag qty">수량 탭</span> <span class="tag man">직접 확인</span> <span class="tag soon">준비 중</span></div></div><div class="gd">';
  GUIDE.forEach(function(g){h+='<div class="card"><h2>'+esc(g.t)+'</h2><ul>'+g.i.map(function(i){var t=TAGS[i[1]];return '<li><span class="tag '+t[1]+'">'+t[0]+'</span><span>'+lk(i[0])+'</span></li>'}).join('')+'</ul></div>'});
  h+='</div><div class="card"><h2>공사감독 현장 체크</h2><div class="mini">『KEC 시공 가이드북 2025』(한국전기공사협회)에서 해당 쪽을 읽고 정리했습니다. 가이드북은 해설서이고 KEC 고시 본문이 아닙니다. 아직 반영하지 않은 장: 전선 종류·접속, 접지시스템, 피뢰, 배관·덕트·애자·버스덕트·조명 시공, 허용전류 표, 고압·특고압.</div></div><div class="gd">';
  GUIDE_SITE.forEach(function(g){h+='<div class="card"><h2>'+esc(g.t)+'</h2><div class="mini">출처: '+esc(g.src)+'</div><ul>'+g.i.map(function(x){return '<li><span class="tag man">현장 확인</span><span>'+lk(x)+'</span></li>'}).join('')+'</ul></div>'});
  h+='</div><div class="card"><h2>알아 두세요</h2><div class="mini">· 전압강하 한계(KEC 232.3.9)와 보호도체 기준(KEC 142.3.2)은 KEC 원문(2026.1.5 시행)과 대조해 넣었습니다. 허용전류 표는 KEC가 KS C IEC 60364-5-52 부속서 B를 따르도록 해서 기본값으로 넣었으니 KS 표로 확인하세요.<br>· 전압강하는 간이식(리액턴스 무시) <b>e = K·L·I / (1000·A)</b>, 3상4선 K=17.8, 단상2선 K=35.6, 기준전압 220V로 계산합니다.<br>· 거리는 도면에서 직접 재어 넣으세요(트레이 길이는 평면도 스케일로 측정).<br>· 인터넷이 없는 PC에서는 pdf.min.js와 pdf.worker.min.js를 이 파일과 같은 폴더에 두면 그 파일을 먼저 씁니다.</div></div>';
  box.innerHTML=h;bindStudy(box);
}
$('clsFind').addEventListener('input',renderCls);

/* ---------- KEC 검색 (원문 내장, 인터넷 불필요) ---------- */
var KEC=null,KEC_LOADING=null;
var KEC_QTF={T:[['L:gt:제28조','배관 32 %·예비관·굽힘'],['L:gt:제5조','통신 접지저항'],['L:gt:제23조','전선과의 거리'],['L:gt:제29조','국선단자함'],['L:gt:제30조','중간단자함'],['L:gt:제32조','케이블 등급'],['L:gt:제33조','구내배선(성형)'],['L:f202:2.1','비상방송 스피커'],['L:twd:제8조','감리 대상'],['L:twd:제34조','기술자 배치'],['L:twd:제35조','사용전검사 대상'],['L:twd:제37조','하자담보 기간'],['L:twd:제25조','분리도급 예외'],['L:twd:별표 1','공사의 종류']],
  F:[['L:fad:별표 4(2)','경보설비 설치 대상'],['L:fad:별표 4(1)','소화설비 설치 대상'],['L:fad:별표 4(3)','유도등·비상조명 대상'],['L:fad:별표 5','설치 면제'],['L:f203:2.4','감지기'],['L:f203:2.1','경계구역·수신기'],['L:f203:2.5','발신기·시각경보·배선'],['L:f303:2.2','피난구유도등'],['L:f303:2.3','통로유도등'],['L:f202:2.1','비상방송'],['L:f101:2.1','소화기'],['L:p102:제7조','옥내소화전'],['L:p102:제10조','내화·내열배선'],['L:fwd:제4조','착공신고 대상'],['L:fwd:별표 2','기술자 배치'],['L:fwd:제6조','하자보수 기간'],['L:fwd:제10조','감리 대상']]};
var KEC_QUICK=[['L:pv:제20조','피뢰설비'],['L:sch:별표 2','교실 조도'],['L:en:제10조','에너지 전기부문'],['L:f303:2.2','유도등'],['L:f304:2.1','비상조명등'],['L:f504:2.1','비상콘센트'],['232.3.9','전압강하'],['142.3.2','보호도체'],['212.4.1','과부하 보호 협조'],['232.5','허용전류'],['232.41','케이블트레이공사'],['211.2.4','누전차단기'],['234.5','콘센트'],['142','접지시스템'],['151','피뢰시스템'],['522','태양광설비']];
/* base64로 담은 gzip JSON 풀기 */
async function gunz(b64){b64=b64.replace(/\s+/g,'');var st;try{st=(await fetch('data:application/octet-stream;base64,'+b64)).body}catch(e){var bin=atob(b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);st=new Blob([u]).stream()}return JSON.parse(await new Response(st.pipeThrough(new DecompressionStream('gzip'))).text())}
function loadKEC(){
  if(KEC)return Promise.resolve(KEC);
  if(KEC_LOADING)return KEC_LOADING;
  KEC_LOADING=(async function(){
    if(!window.DecompressionStream)throw new Error('이 브라우저는 내장 원문 압축 해제를 지원하지 않습니다. 크롬·엣지·삼성인터넷 최신 버전으로 열어 주세요.');
    var src=$('kecData')?$('kecData').textContent:window.KEC_B64;
    if(!src){await new Promise(function(ok,no){var s=document.createElement('script');s.src='kec-data.js';s.onload=ok;s.onerror=function(){no(new Error('KEC 원문 파일(kec-data.js)을 불러오지 못했습니다.'))};document.head.appendChild(s)});src=window.KEC_B64}
    /* 나머지 자료 파일은 한꺼번에 받기 시작 */
    var DF=[['LAW_B64','law-data.js'],['KDS_B64','kds-data.js'],['PUM_B64','pum-data.js'],['EDU_B64','edu-data.js'],['PUM2_B64','pum2-data.js'],['PUM3_B64','pum3-data.js']].map(function(f){return (window[f[0]]?Promise.resolve():new Promise(function(ok){var s=document.createElement('script');s.src=f[1];s.onload=ok;s.onerror=ok;document.head.appendChild(s)})).then(function(){var b=window[f[0]];if(!b)return null;window[f[0]]='';return gunz(b).catch(function(){return null})})});
    var d=await gunz(src);
    d.idx={};d.c.forEach(function(c,i){d.idx[c.n]=i;c.T=c.t.toLowerCase().replace(/\s+/g,'');c.L=c.b.toLowerCase().replace(/\s+/g,'')});
    /* 법령·기준(law-data.js): 못 불러와도 KEC 검색은 그대로 쓴다 */
    d.laws={d:[],got:''};
    for(var si=0;si<DF.length;si++){try{var LD=await DF[si];if(!LD)continue;
      if(si===0)d.laws.got=LD.got;
      LD.d.forEach(function(doc){d.laws.d.push(doc);var kds=/^k[dc]s/.test(doc.k),pum=/^pum/.test(doc.k),edu=/^(man|rel|bid)$/.test(doc.k);doc.c.forEach(function(c){
        if(c.s)c.b=c.n+' '+c.t+'\n'+segText(c.s);var e={n:'L:'+doc.k+':'+c.n,t:c.t,b:c.b,s:c.s,img:c.img,pg:c.pg,edu:edu,law:doc.name,num:c.n,ef:doc.meta&&doc.meta.ef,kds:kds,pum:pum,adm:/고시|공고|훈령|예규/.test(doc.meta&&doc.meta.type||'')};
        e.T=(e.t+' '+e.law).toLowerCase().replace(/\s+/g,'');e.L=e.b.toLowerCase().replace(/\s+/g,'');
        d.idx[e.n]=d.c.length;d.c.push(e);
      })});
    }catch(e){}}
    KEC=d;return d;
  })();
  KEC_LOADING.catch(function(){KEC_LOADING=null});
  return KEC_LOADING;
}
function openKEC(n,go){if(!go&&document.querySelector('.esheet'))return lawPeek(n);navPush();S.kSel=n;S.tab='kec';renderTabs();window.scrollTo({top:0})}
/* 창(품의·정산·기성 등)에서 근거를 누르면 쓰던 창은 두고 그 위에 조문만 띄운다 — 전에는 뒤 화면만 법규로 바뀌고 창에 가려 안 보였음 */
async function lawPeek(n){var o=$('lawPk');if(o)o.remove();o=document.createElement('div');o.id='lawPk';o.className='lawpk';o.innerHTML='<div class="es-box" role="dialog" aria-label="근거 조문"><div class="es-head"><div><b id="lpT">조문을 여는 중…</b><div class="mini" id="lpS"></div></div><button type="button" id="lpX" aria-label="닫기">✕</button></div><div class="kecb" id="lpB"></div><div class="g3 mk-act"><button type="button" id="lpC">복사</button><button type="button" id="lpG">법규에서 보기</button></div></div>';document.body.appendChild(o);
  var cl=function(){o.remove()};$('lpX').addEventListener('click',cl);o.addEventListener('click',function(e){if(e.target===o)cl()});$('lpG').addEventListener('click',function(){cl();document.querySelectorAll('.esheet').forEach(function(x){x.remove()});S.m3dClose=null;openKEC(n,1)});
  var K=null;try{K=await loadKEC()}catch(e){}if(!o.isConnected)return;var i=K?K.idx[n]:null;if(K&&i==null){var a=K.c.filter(function(c){return c.n.indexOf(n+'.')===0})[0];if(a)i=K.idx[a.n]}if(i==null){$('lpT').textContent='조항을 찾지 못했어요';return}
  var c=K.c[i];$('lpT').textContent=(c.law?c.num:'KEC '+c.n)+' '+c.t;$('lpS').textContent=c.law?c.law+(c.ef?' · 시행 '+kdate(c.ef):''):'한국전기설비규정';if(c.s&&c.s.length){$('lpB').className='kecb ptx';$('lpB').innerHTML=segHtml(c.s)}else $('lpB').textContent=c.b||'이 조항은 제목만 있어요. ‘법규에서 보기’에서 세부 조항을 보세요.';$('lpC').addEventListener('click',function(){navigator.clipboard.writeText(kname(c)+' '+c.t+'\n'+c.b).then(function(){toast('조항을 복사했어요.')},function(){toast('복사하지 못했어요.')})})}
function hl(text,terms){
  var h=esc(text);
  terms.forEach(function(t){if(!t)return;var re=new RegExp(t.split('').map(function(ch){return ch.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('\\s*'),'gi');h=h.replace(re,function(m){return '<mark>'+m+'</mark>'})});
  return h;
}
function renderKEC(){
  var box=$('v-kec');
  if(!$('kecQ')){
    box.innerHTML='<div class="card"><h2>전기·통신·소방 법규 검색</h2><div class="mini" id="kecVer">원문을 여는 중…</div>'+
      '<div class="cls-top" style="margin-top:10px"><input id="kecQ" type="text" placeholder="조항번호(232.3.9)·품셈 절(4-3-1)·낱말(전압강하, 감지기)" aria-label="KEC 검색"></div>'+
      '<div class="chips" id="kecSrc" style="margin-top:8px"><button type="button" class="chip" data-src="all">전체</button><button type="button" class="chip" data-src="kec">KEC만</button><button type="button" class="chip" data-src="law">법령·기준만</button><button type="button" class="chip" data-src="pum">품셈만</button></div>'+
      '<div class="cx-seg" id="kecQt" role="group" aria-label="자주 보는 조항" style="margin-top:10px"><button type="button" data-qt="E">전기</button><button type="button" data-qt="T">통신</button><button type="button" data-qt="F">소방</button></div><div class="chips" id="kecQuick" style="margin-top:8px"></div></div><div id="kecOut"></div>';
    S.kSrc=S.kSrc||'all';
    $('kecSrc').querySelectorAll('[data-src]').forEach(function(b){b.addEventListener('click',function(){S.kSrc=b.dataset.src;markSrc();S.kSel=null;kecResults()})});
    $('kecQ').addEventListener('input',function(){S.kSel=null;S.kq=this.value;kecResults()});
    var qk=function(t){S.kQk=t;var G=$('kecQt');if(G)G.querySelectorAll('[data-qt]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.qt===t)});$('kecQuick').innerHTML=(t==='E'?KEC_QUICK:KEC_QTF[t]).map(function(q){return '<button type="button" class="chip" data-kec="'+esc(q[0])+'">'+(q[0].indexOf('L:')===0?'':q[0]+' ')+q[1]+'</button>'}).join('');bindJumps($('kecQuick'))};
    $('kecQt').querySelectorAll('[data-qt]').forEach(function(b){b.addEventListener('click',function(){qk(b.dataset.qt)})});qk(S.kQk||docTr());
  }
  loadKEC().then(function(d){
    var nk=d.c.filter(function(c){return !c.law}).length;
    $('kecVer').innerHTML='<details><summary>KEC 조항 '+nk.toLocaleString()+'개'+(d.laws&&d.laws.d.length?' · 법령·기준·건설기준·품셈 '+d.laws.d.length+'종 '+(d.c.length-nk).toLocaleString()+'개':'')+' — 자료 목록 보기</summary><div style="margin-top:6px">'+esc(d.title+' '+d.ver+' · 출처: '+d.src)+(d.laws&&d.laws.d.length?'<br>법령은 국가법령정보센터('+esc(d.laws.got)+' 받음), KDS·KCS·품셈·절차서는 제공받은 원문: '+d.laws.d.map(function(x){return esc(x.name)}).join(', '):'')+'</div></details>';markSrc();
    if(S.kSel)kecDetail(S.kSel);else kecResults();
  },function(e){$('kecOut').innerHTML='<div class="banner warn">'+esc(e.message||String(e))+'</div>'});
}
function kno(c){return c.law?c.num:c.n}
function kname(c){return c.law?c.law+' '+c.num:'KEC '+c.n}
function kdate(v){v=String(v||'');return v.length===8?v.slice(0,4)+'.'+v.slice(4,6)+'.'+v.slice(6):v}
function markSrc(){var b=$('kecSrc');if(b)b.querySelectorAll('[data-src]').forEach(function(x){x.classList.toggle('on',x.dataset.src===S.kSrc)})}
function kecTerms(q){return q.toLowerCase().split(/\s+/).filter(Boolean).map(function(t){return t})}
function kecResults(){
  var out=$('kecOut'),q=($('kecQ').value||'').trim();$('v-kec').classList.remove('k-sel');if(!KEC)return;
  if(!q){out.innerHTML='<div class="card empty2">위 칸에 조항번호나 낱말을 넣거나, 자주 보는 조항을 누르세요.<br><span class="mini">여러 낱말은 띄어 쓰면 모두 들어간 조항만 찾습니다. 수식·그림은 원문에서 빠질 수 있으니 원문 쪽 번호로 확인하세요.</span></div>';return}
  var res=[];
  if(/^\d{3}(\.\d+)*$/.test(q)){
    KEC.c.forEach(function(c){if(c.n===q||c.n.indexOf(q+'.')===0)res.push({c:c,s:c.n===q?1e6:1})});
  }else if(/^\d{1,2}(-\d{1,3}){1,4}$/.test(q)){
    var pb={T:'pumt',F:'pumf'}[S.kQk||docTr()]||'pum';/* 지금 공종의 품셈 먼저 */
    KEC.c.forEach(function(c){if(c.pum&&(c.num===q||c.num.indexOf(q+'-')===0))res.push({c:c,s:(c.num===q?1e6:1)+(c.n.indexOf('L:'+pb+':')===0?1e5:0)})});res.sort(function(a,b){return b.s-a.s});
  }else{
    var terms=kecTerms(q).map(function(t){return t.replace(/\s+/g,'')});
    KEC.c.forEach(function(c){
      if(S.kSrc==='kec'&&c.law||S.kSrc==='law'&&(!c.law||c.pum)||S.kSrc==='pum'&&!c.pum)return;
      var ok=true,s=0;
      terms.forEach(function(t){var inT=c.T.indexOf(t)>=0,cnt=c.L.split(t).length-1;if(!inT&&!cnt)ok=false;s+=(inT?50:0)+Math.min(cnt,20)});
      if(ok)res.push({c:c,s:s});
    });
    res.sort(function(a,b){return b.s-a.s});
  }
  var terms2=kecTerms(q),h='<div class="mini" style="margin:2px 4px 8px">'+res.length+'개 조항'+(res.length>80?' (상위 80개 표시)':'')+'</div><div class="list">';
  res.slice(0,80).forEach(function(r){
    var c=r.c,snip='';
    if(!/^\d/.test(q)){var t=terms2[0],raw=c.b,ix=raw.toLowerCase().indexOf(t);if(ix<0)ix=0;snip=raw.slice(Math.max(0,ix-50),ix+110).replace(/\s+/g,' ')}
    else snip=c.b.slice(0,140).replace(/\s+/g,' ');
    h+='<button type="button" class="card kres" data-k="'+esc(c.n)+'"><div class="ch"><span class="no">'+esc(kno(c))+'</span><b>'+hl(c.t,terms2)+'</b><span class="mini">'+(c.law?esc(c.law):'KEC 원문 '+(c.p||'-')+'쪽')+'</span></div><div class="cs" style="margin:4px 0 0">'+hl(snip,terms2)+'…</div></button>';
  });
  h+='</div>';if(!res.length)h='<div class="card empty2">찾는 조항이 없습니다. 낱말을 줄이거나 다르게 써 보세요.</div>';
  out.innerHTML=h;
  out.querySelectorAll('[data-k]').forEach(function(b){b.addEventListener('click',function(){navPush();S.kSel=b.dataset.k;kecDetail(b.dataset.k)})});
}
function kecDetail(n){
  $('v-kec').classList.add('k-sel');
  var out=$('kecOut'),i=KEC.idx[n];
  if(i==null){var alt=KEC.c.filter(function(c){return c.n.indexOf(n+'.')===0})[0];if(alt)i=KEC.idx[alt.n]}
  if(i==null){out.innerHTML='<div class="card empty2">'+esc(n)+' 조항을 찾지 못했습니다.</div>';return}
  var c=KEC.c[i],terms=kecTerms(($('kecQ').value||'').trim()).filter(function(t){return !/^\d/.test(t)});
  var parent=c.n.indexOf('.')>0?c.n.replace(/\.\d+$/,''):null,kids=KEC.c.filter(function(x){return x.n.indexOf(c.n+'.')===0&&x.n.split('.').length===c.n.split('.').length+1});
  if(c.pum&&/-/.test(c.num)){parent=/-\d+-/.test(c.num)?c.n.replace(/-\d+$/,''):null;kids=KEC.c.filter(function(x){return x.pum&&x.n.indexOf(c.n+'-')===0&&x.num.split('-').length===c.num.split('-').length+1})}
  var src=c.edu?'교육부·한국교육시설안전원 자료(제공받은 PDF·hwp에서 추출'+(c.pg?', 원문 '+c.pg+'쪽':'')+') — 표·그림은 원문 확인':c.img?'서울특별시 발간 — 작업 사진 '+c.img.length+'쪽(아래)':c.pum?'제공받은 PDF에서 추출(표·그림은 원문 확인)':c.kds?'국가건설기준 '+esc(c.ef||'')+' · <a href="https://www.kcsc.re.kr" target="_blank" rel="noopener">국가건설기준센터</a>':c.law?'시행 '+kdate(c.ef)+' · <a href="https://www.law.go.kr/'+(c.adm?'행정규칙':'법령')+'/'+encodeURIComponent(c.law)+'" target="_blank" rel="noopener">국가법령정보센터에서 보기</a>':'원문 '+(c.p||'-')+'쪽 (PDF '+c.q+'쪽)';
  var h='<div class="card"><div class="ch"><span class="no">'+esc(c.law?c.num:'KEC '+c.n)+'</span><b style="font-size:17px">'+esc(c.t)+'</b><span class="mini">'+(c.law?esc(c.law)+' · ':'')+src+'</span></div>'+
    '<div class="chips" style="margin:10px 0">'+(($('kecQ').value||'').trim()?'<button type="button" class="chip" id="kBack">← 검색 결과</button>':'')+
    (i>0?'<button type="button" class="chip" data-k2="'+esc(KEC.c[i-1].n)+'">◀ '+esc(kno(KEC.c[i-1]))+'</button>':'')+
    (parent&&KEC.idx[parent]!=null?'<button type="button" class="chip" data-k2="'+parent+'">↑ '+parent.replace(/^L:\w+:/,'')+'</button>':'')+
    (i<KEC.c.length-1?'<button type="button" class="chip" data-k2="'+esc(KEC.c[i+1].n)+'">'+esc(kno(KEC.c[i+1]))+' ▶</button>':'')+
    '<button type="button" class="chip" id="kCopy">복사</button></div>'+
    (c.img?'<div class="procimgs">'+c.img.map(function(u){return '<a href="'+u+'" target="_blank" rel="noopener"><img loading="lazy" src="'+u+'" alt="공사 절차서 '+esc(c.num)+' 쪽"></a>'}).join('')+'</div><details style="margin-top:8px"><summary class="mini">글자로 보기</summary>':'')+
    (c.s&&c.s.length?'<div class="kecb ptx">'+segHtml(c.s,terms)+'</div>':'<div class="kecb">'+(c.b&&!c.s?hl(c.b,terms):'<span class="mini">(이 조항은 제목만 있고 내용은 아래 세부 조항에 있습니다)</span>')+'</div>')+(c.img?'</details>':'');
  if(kids.length)h+='<div class="mini" style="margin-top:12px">세부 조항</div><div class="chips" style="margin-top:6px">'+kids.map(function(k){return '<button type="button" class="chip" data-k2="'+k.n+'">'+esc((k.law?k.num:k.n)+' '+k.t)+'</button>'}).join('')+'</div>';
  h+='</div>';
  out.innerHTML=h;
  out.querySelectorAll('[data-k2]').forEach(function(b){b.addEventListener('click',function(){navPush();S.kSel=b.dataset.k2;kecDetail(b.dataset.k2)})});
  var kb=$('kBack');if(kb)kb.addEventListener('click',function(){if(NAV.length)goBack();else{S.kSel=null;kecResults()}});
  $('kCopy').addEventListener('click',function(){var t=kname(c)+' '+c.t+'\n'+c.b;if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('조항을 복사했습니다.')},function(){toast('복사하지 못했습니다.')});});
}

