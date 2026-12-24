/* ===================== 메뉴·화면 등록 — 여기 한 곳 =====================
   TAB_G  [묶음, 이름, [화면…], 숨김]  · 숨김이 아닌 것이 폰·태블릿 아래(위) 메뉴. PC 왼쪽 메뉴는 V9NAV(620-board.js), 폰 간단 모드는 SM(540)
   VIEW   화면 키 → 그리기. 새 화면은 index.html에 <section class="view" id="v-키" hidden>를 넣고 여기에 한 줄, TAB_G의 묶음에 키, TAB_SUB에 이름 */
[['home','홈',['home']],['prog','현황',['prog','bud','bid']],['mapg','지도',['map']],['photo','사진',['photo']],['docs','서류',['docs']],['more','더보기',['more']],
 ['set','설정',['set'],1],['pjg','사업',['pj'],1],['rev','검토',['cls','qty','sum','qa','spec','cab','claude','cmp'],1],['old','절차',['dsg','cord','site','slog','cdone','reg'],1],['ref','자료',['card','elem','kec','gd','flow'],1],['calg','달력',['cal'],1],['smg','간단',['smh','sms','smi','smd','smf'],1]].forEach(function(x){TAB_G.push(x)});
Object.assign(TAB_SUB,{sum:'종합 결과',cab:'간선·분전반',qa:'내역 대조',cmp:'차수 비교',spec:'시방·법규',claude:'Claude 2차 검토',cls:'도면 목록',dsg:'설계 절차',cord:'공사발주 절차',site:'공사감독 절차',cdone:'준공 절차',photo:'현장사진',slog:'기록·보고',docs:'사업 폴더',reg:'사업대장',
  elem:'시공요소 사전',kec:'법규 검색',gd:'검토 노트',flow:'업무 흐름지도',card:'그림 카드',prog:'추진 사업',bud:'예산',bid:'나라장터·업체',cal:'달력',map:'현장 지도',set:'설정',smh:'오늘',sms:'현장',smi:'현장',smd:'도면',smf:'사진'});
var VIEW={home:function(){renderHome7()},pj:function(){renderPj()},more:function(){renderMore()},set:function(){renderSet()},reg:function(){renderReg()},cal:function(){renderCal()},prog:function(){renderProg()},bud:function(){renderBud()},bid:function(){renderBid()},map:function(){renderMap()},card:function(){renderCard()},
  cls:function(){renderCls()},sum:function(){renderSum()},cab:function(){renderCab()},qa:function(){renderQA()},cmp:function(){renderCmp()},spec:function(){renderSpec()},claude:function(){renderClaude()},elem:function(){renderElemDict()},kec:function(){renderKEC()},gd:function(){renderGuide()},flow:function(){renderFlow()},
  site:function(){vwPh('site',renderSite)},photo:function(){vwPh('photo',function(){renderPhoto()})},slog:function(){renderSlog()},docs:function(){renderDocs()},cord:function(){renderCon('cord')},cdone:function(){renderCon('cdone')},dsg:function(){renderCon('dsg')}};
function vwPh(t,f){if(!S.photos)phLoad().then(function(){if(S.tab===t)f()});f()}
var TAB_IC={home:'home',prog:'layers',mapg:'pin',photo:'camera',docs:'folder',more:'dots'},TAB_ACT={pjg:'home',rev:'prog',old:'more',ref:'more',calg:'home',set:'more'};
function renderTabs(){mmClr();var t=S.tab,g=tabGroup(t),box=$('tabs2'),B=document.body;if(t!=='map')WJ.from=t;TAB_LAST[g[0]]=t;B.dataset.grp=g[0];B.dataset.tab=t;B.classList.add('v7');B.classList.toggle('wjfs',t==='map');
  var act=TAB_ACT[g[0]]||g[0];box.innerHTML='';TAB_G.forEach(function(a){if(a[3])return;var b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',act===a[0]?'true':'false');b.innerHTML=ico(TAB_IC[a[0]]||'layers')+'<span>'+a[1]+'</span>';b.addEventListener('click',function(){setTab(a[0])});box.appendChild(b)});
  var sb=$('tabs3'),bar=/^(rev|old|ref|set)$/.test(g[0]);sb.innerHTML='';sb.className=bar?'tabs3 v7-rb':'tabs3';sb.hidden=!bar;
  if(g[0]==='rev')v7revBar(sb);else if(g[0]==='old')v7backBar(sb,t==='reg'||!curProj()?'더보기':'사업',t==='reg'||!curProj()?'more':'pj');else if(g[0]==='ref')v7backBar(sb,'더보기','more');else if(g[0]==='set')sb.hidden=true;
  document.querySelectorAll('.view').forEach(function(v){v.hidden=v.id!=='v-'+t});
  try{if(VIEW[t])VIEW[t]()}catch(e){console.error('화면 '+t,e)}
  var st=$('status');if(st)st.hidden=!/^(qty|cls|sum)$/.test(t)&&!st.classList.contains('bad');
  if(t!=='qty'&&B.classList.contains('stbig'))stBig(true);if(t==='qty')setTimeout(function(){resize();if(S.segs.length&&!S.pxFit){S.pxFit=1;fitView()}draw()},30);mdBar();
  if(t==='map'){B.classList.toggle('mp-root',SM.on);if(WJ.A)setTimeout(function(){try{WJ.A.resize()}catch(e){}},60)}else{mpUnwatch();mpMsOff()}
  uiApply();tmBar();smTabs();if(g[0]==='ref')refTabs();progTabs()}
