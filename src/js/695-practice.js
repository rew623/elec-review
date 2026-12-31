/* ===================== v12.41 연습용 사업(ts*) =====================
   시험 삼아 넣은 사업은 p.test=1. 현황·홈·예산·지도·달력·공고 연결에서 빼고, 현황 위 '연습용 n개 보기'를 켜면 '연습' 표시와 함께 보인다. 지우는 것이 아니라 가리는 것이다.
   모으는 화면은 저마다 S.projs를 훑으므로, 그 함수가 도는 동안만 연습용을 뺀 목록을 건네준다. 도는 중에 저장하면 전체 목록이 저장되게 막아 둔다(tsAll) */
var TS={all:null,on:false};/* '보기'는 이번에 켠 동안만. 기억해 두면 켠 것을 잊고 '왜 또 나오지' 하게 된다 */
/* 정한 때(tsAt)를 같이 적는다: 기기끼리 합칠 때 늦게 정한 쪽이 이긴다. 표시를 지우지 않고 0으로 두어야 '실제로 되돌림'과 '아직 모름'이 갈린다 */
function tsSet(P,on){var t=Date.now();P.forEach(function(x){x.test=on?1:0;x.tsAt=t})}
/* 한 사업의 공종은 늘 같이: 나중에 더한 공종이나 한 공종만 받은 표시 때문에 반만 보이지 않게 */
function tsEven(L){var G={};(L||[]).forEach(function(p){if(p.biz)(G[p.biz]||(G[p.biz]=[])).push(p)});Object.keys(G).forEach(function(k){var P=G[k];if(P.length<2||!P.some(function(p){return p.test||p.tsAt}))return;var w=P.slice().sort(function(a,b){return (b.tsAt||0)-(a.tsAt||0)||(b.test?1:0)-(a.test?1:0)})[0],on=w.test?1:0;P.forEach(function(p){if((p.test?1:0)!==on)p.test=on;if(w.tsAt&&p.tsAt!==w.tsAt)p.tsAt=w.tsAt})});return L}
/* 두 기기의 같은 사업 l·r을 합친 m에 */
function tsMix(m,l,r){var a=l.tsAt||0,b=r.tsAt||0;if(a===b||!jObj(m))return m;var w=a>b?l:r;m.test=w.test?1:0;m.tsAt=w.tsAt;return m}
function tsWrap(f){return function(){var A=S.projs;if(TS.on||TS.all||!A||!A.some(function(p){return p.test}))return f.apply(this,arguments);var V=A.filter(function(p){return !p.test});TS.all=A;S.projs=V;try{return f.apply(this,arguments)}finally{if(S.projs===V)S.projs=A;TS.all=null}}}
var _pdbSaveTs=PDB.save;PDB.save=function(L){if(!TS.all)tsEven(L);if(TS.all&&L===S.projs)return PDB.tx('meta','readwrite',function(A){return function(o){o.put(A,'list')}}(TS.all));return _pdbSaveTs.apply(this,arguments)};
var _migrateTs=migrate;migrate=function(){return tsEven(_migrateTs.apply(this,arguments))};
renderHome7=tsWrap(renderHome7);v9Projs=tsWrap(v9Projs);renderBud=tsWrap(renderBud);bdBiz=tsWrap(bdBiz);budYearList=tsWrap(budYearList);regRows=tsWrap(regRows);calEvents=tsWrap(calEvents);wjSites=tsWrap(wjSites);gbAuto=tsWrap(gbAuto);gbLinked=tsWrap(gbLinked);dfRows=tsWrap(dfRows);todayItems=tsWrap(todayItems);inbProj=tsWrap(inbProj);smBiz=tsWrap(smBiz);smDraws=tsWrap(smDraws);pjPick=tsWrap(pjPick);projPick=tsWrap(projPick);
/* 현장 고르는 칸: 연습용은 지금 고른 것만 */
var _pjOptsTs=pjOpts;pjOpts=function(sel){var A=S.projs;if(TS.on||TS.all||!A)return _pjOptsTs.apply(this,arguments);TS.all=A;S.projs=A.filter(function(p){return !p.test||p.id===sel});try{return _pjOptsTs.apply(this,arguments)}finally{S.projs=A;TS.all=null}};
/* 보기 켜고 끄기 · 고르기 한 줄 */
function tsBar(re){var B={},n=0,d=document.createElement('div');(S.projs||[]).forEach(function(p){if(p.test&&!B[bdKey(p)]){B[bdKey(p)]=1;n++}});d.className='ts-b';d.innerHTML=(n?'<button type="button" class="v7-btn s" data-tb="on" aria-pressed="'+TS.on+'">연습용 '+n+'개 '+(TS.on?'숨기기':'보기')+'</button>':'')+'<button type="button" class="linkbtn" data-tb="pk">연습용 고르기</button>';d.addEventListener('click',function(e){var b=e.target.closest('[data-tb]');if(!b)return;if(b.dataset.tb==='pk')return tsSheet();TS.on=!TS.on;re();try{v9SideFill()}catch(x){}});return {d:d,n:n}}
/* 폰 간단 모드의 현장 목록 아래에도 */
var _smSitesTs=smSites;smSites=function(){_smSitesTs.apply(this,arguments);var v=$('v-sms');if(!v||!(S.projs||[]).length)return;var o=v.querySelector('.ts-b');if(o)o.remove();v.appendChild(tsBar(smSites).d)};
/* 사업 관리 창: 이 사업만 바로 */
function tsPut(p){var P=bizSibsOf(p),on=!p.test;return edDo(on?'연습용으로 두었어요 — 홈·현황·예산·지도에서 빠져요':'실제 사업으로 바꿨어요',P,function(){tsSet(P,on)})}
/* 현황 위 줄 */
var _renderProgTs=renderProg;renderProg=function(){_renderProgTs.apply(this,arguments);var box=$('v-prog'),f=box&&box.querySelector('.bd2-f');if(!f)return;var z=tsBar(renderProg),n=z.n;f.insertAdjacentElement('afterend',z.d);
  if(TS.on&&n)box.querySelectorAll('[data-hp]').forEach(function(b){var p=projById(b.dataset.hp),t=b.classList.contains('bd2-bh')?b.querySelector('b'):b.matches('tr')?b.querySelector('.bd2-nm b'):null;if(p&&p.test&&t)t.insertAdjacentHTML('afterbegin','<i class="ts-t">연습</i>')})};
/* 여러 사업을 한 번에 연습용으로 */
function tsSheet(){var K={},L=[];(S.projs||[]).forEach(function(p){var k=bdKey(p);if(!K[k])L.push(K[k]={P:[],n:p.bizName||p.name,s:(p.plan||{}).school||''});K[k].P.push(p)});if(!L.length)return;
  var ov=budSheet('<div class="es-head"><div><b>연습용 사업 고르기</b><div class="mini">고른 사업은 홈·현황·예산·지도에서 빠져요. 자료는 그대로 있어요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div class="doc-in ts-l">'+L.map(function(g,i){return '<label class="biz-r"><input type="checkbox" data-ts="'+i+'"'+(g.P.some(function(p){return p.test})?' checked':'')+'><span><b>'+esc(g.n)+'</b>'+(g.s&&g.n.indexOf(g.s)<0?'<small>'+esc(g.s)+'</small>':'')+'</span></label>'}).join('')+'</div><div class="g3 mk-act"><button type="button" class="primary" id="tsOk">저장</button></div>');
  $('tsOk').addEventListener('click',function(){var C=[],on=0;ov.querySelectorAll('[data-ts]').forEach(function(x){var g=L[+x.dataset.ts];if(x.checked)on++;if(g.P.some(function(p){return !!p.test!==x.checked}))C.push([g,x.checked])});closeSheet();/* 고른 것이 바로 빠지게 */var was=TS.on;TS.on=false;if(!C.length){if(was)setTab(S.tab);return}/* 창이 열린 동안 다른 창·기기에서 받은 것으로 바뀌었을 수 있다 */C.forEach(function(c){c[0].P=c[0].P.map(function(p){return projById(p.id)}).filter(Boolean)});edDo('연습용으로 '+on+'개를 두었어요',[].concat.apply([],C.map(function(c){return c[0].P})),function(){C.forEach(function(c){tsSet(c[0].P,c[1])})}).then(function(){setTab(S.tab)})})}
/* 사업 화면: 연습용이면 알리고 바로 실제로 바꿀 수 있게 */
var _renderPjTs=renderPj;renderPj=function(){_renderPjTs.apply(this,arguments);var p=curProj(),h=p&&p.test&&$('v-pj')&&$('v-pj').querySelector('.v7-hd');if(!h||$('tsRl'))return;h.insertAdjacentHTML('afterend','<div class="ts-n"><i class="ts-t">연습</i><span>연습용 사업이에요. 홈·현황·예산에는 안 나와요.</span><button type="button" class="linkbtn" id="tsRl">실제 사업으로</button></div>');$('tsRl').addEventListener('click',function(){tsPut(p).then(renderPj)})};
