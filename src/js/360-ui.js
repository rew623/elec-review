/* ===================== 화면 조절 · 뒤로/닫기 (사업노트 mnav·글씨 크기 방식) ===================== */
var UI_PH=matchMedia('(max-width:700px)').matches,UI_Z=UI_PH?[70,80,90,100,110,125]:[80,90,100,110,125,140];
function uiCfg(){try{return JSON.parse(localStorage.getItem('ed-ui')||'{}')||{}}catch(e){return {}}}
function uiSet(k,v){var o=uiCfg();o[k]=v;try{localStorage.setItem('ed-ui',JSON.stringify(o))}catch(e){}uiApply()}
function uiApply(){var o=uiCfg(),z=+o.z||100,ex=/^(qty|map)$/.test(S.tab)||!!document.getElementById('camX');document.body.style.zoom=(ex||z===100)?'':String(z/100);var H=document.documentElement;H.classList.toggle('ui-wide',!!o.wide);H.dataset.nav=o.nav||'show';var zv=document.getElementById('uiZv');if(zv)zv.textContent=z+'%'}
function uiZoom(d){var z=+uiCfg().z||100,i=UI_Z.indexOf(z);z=UI_Z[Math.min(UI_Z.length-1,Math.max(0,(i<0?UI_Z.indexOf(100):i)+d))];var y0=scrollY/Math.max(1,document.documentElement.scrollHeight);uiSet('z',z);requestAnimationFrame(function(){scrollTo(0,y0*document.documentElement.scrollHeight)});toast('글씨 '+z+'%',1200)}
(function(){uiApply();
  /* 적던 중 표시: 창 안 입력이 바뀌면 */
  document.addEventListener('input',function(e){var s=e.target.closest&&e.target.closest('.esheet');if(s&&/INPUT|TEXTAREA/.test(e.target.tagName)&&!/file|checkbox|radio/.test(e.target.type))s.dataset.dirty='1'},true);
  var warnAt=0,dirty=function(){var s=document.querySelector('.esheet');return s&&s.dataset.dirty==='1'?s:null},hold=function(){if(Date.now()-warnAt<2500)return false;warnAt=Date.now();toast('적던 중이에요 — 한 번 더 하면 닫혀요.',2500);return true};
  /* 뒤로: 적던 중이면 한 번 막기 (원래 처리보다 먼저) */
  window.addEventListener('popstate',function(e){if(history.state&&history.state.erGuard)return;},true);
  /* 창 바깥을 누를 때도 */
  document.addEventListener('click',function(e){var s=e.target;if(s&&s.classList&&s.classList.contains('esheet')&&s.dataset.dirty==='1'&&hold()){e.stopPropagation();e.preventDefault()}},true);
  /* 폰: 창 머리를 아래로 끌면 닫기 */
  var dg=null;document.addEventListener('touchstart',function(e){var b=e.target.closest&&e.target.closest('.esheet .es-box');if(!b||e.touches.length!==1)return;var y=e.touches[0].clientY,r=b.getBoundingClientRect();if(y-r.top>56||b.scrollTop>0||e.target.closest('input,textarea,select,button'))return;dg={b:b,y0:y,dy:0}},{passive:true});
  document.addEventListener('touchmove',function(e){if(!dg)return;dg.dy=Math.max(0,e.touches[0].clientY-dg.y0);dg.b.style.transform='translateY('+dg.dy+'px)'},{passive:true});
  document.addEventListener('touchend',function(){if(!dg)return;var o=dg;dg=null;o.b.style.transform='';if(o.dy>90){if(dirty()&&hold())return;if(S.m3dClose)S.m3dClose();else closeSheet()}});
  /* 아래 메뉴: 내릴 때 숨기기 · 자판이 올라오면 숨기기 */
  var ly=scrollY;addEventListener('scroll',function(){var y=scrollY,B=document.body;if(document.documentElement.dataset.nav==='auto'){if(y>ly+8&&y>160)B.classList.add('nav-hid');else if(y<ly-4||y<80)B.classList.remove('nav-hid')}ly=y;fabSync()},{passive:true});
  if(window.visualViewport)visualViewport.addEventListener('resize',function(){document.body.classList.toggle('kb-open',UI_PH&&innerHeight-visualViewport.height>150)});
  /* 맨 위로 · 맨 아래로 (폰, 많이 내렸을 때) */
  var fab=document.createElement('div');fab.className='ui-fab';fab.hidden=true;fab.innerHTML='<button type="button" data-uf="top" aria-label="맨 위로">▲</button><button type="button" data-uf="end" aria-label="맨 아래로">▼</button>';document.body.appendChild(fab);
  fab.addEventListener('click',function(e){var b=e.target.closest('[data-uf]');if(!b)return;scrollTo({top:b.dataset.uf==='top'?0:document.documentElement.scrollHeight,behavior:'smooth'})});
  function fabSync(){var v=UI_PH&&scrollY>500&&!document.querySelector('.esheet')&&!/^(qty|map)$/.test(S.tab);if(fab.hidden===v)fab.hidden=!v}window.uiFabSync=fabSync})();

/* ===================== 앱 아이콘 길게 누르기 바로 가기 (manifest shortcuts: ?go=…) ===================== */
(function(){var go=(location.search.match(/[?&]go=([a-z]+)/)||[])[1];if(!go)return;var n=0,t=setInterval(function(){if(!S.projs&&++n<40)return;clearInterval(t);try{history.replaceState(history.state,'',location.pathname)}catch(e){}
  try{if(go==='cam')openCamera();else if(go==='trip')tripMode();else if(go==='cal')setTab('cal');else if(go==='bud')setTab('bud');else if(go==='map')setTab('map');else setTab('home')}catch(e){}},250)})();

setTimeout(function(){if(window.__app)Object.assign(window.__app,{budOf:budOf,budRows:budRows,budSum:budSum,budChecks:budChecks,eduRead:eduRead,eduImport:eduImport,eduMatch:eduMatch,dlvParse:dlvParse,dlvForm:dlvForm,budXlsx:budXlsx,renderBud:renderBud,cmLoad:cmLoad,cmUpsert:cmUpsert,cmOn:cmOn,cmDay:cmDay,cmIcsText:cmIcsText,cmMergeRemote:cmMergeRemote,gcEvents:gcEvents,uiZoom:uiZoom,uiCfg:uiCfg,todayItems:todayItems})},0);
/* ===================== v8.6 현장 지도: 공사 동·공사 내용·현장 사진 + 거의 실시간 동기화 =====================
   plan.site(공종마다) = {bld:[{n 동 이름, fl 층, c:[lat,lng], ring:[[lng,lat]..] (브이월드 건물에서 고르면)}], work 공사 내용}
   지도: 공사 동은 공종 색 테두리로 늘 보임(누르면 공종·내용·그 건물 안에서 찍은 사진), 학교 팝업에 공사 위치·내용·현장 사진 줄, '사진' 칩 = 위치 있는 사진을 지도에 */
var TR_C={'전기':'#2563eb','통신':'#059669','소방':'#dc2626'};
function trC(p){return TR_C[p.trade]||'#7c3aed'}
function siteOf(p){var pl=planOf(p);if(!pl.site)pl.site={bld:[],work:''};if(!pl.site.bld)pl.site.bld=[];return pl.site}
function siteSibs(site){var o=[];site.B.forEach(function(p){var sib=p.biz?bizSibs(p):[p];if(!sib.length)sib=[p];sib.forEach(function(s){if(o.indexOf(s)<0)o.push(s)})});return o}
function siteById(id){return wjSites().sites.filter(function(x){return x.r.id===id})[0]||null}
function wjRing(pg){var R=pg[0]||[],st=Math.max(1,Math.ceil(R.length/60));return R.filter(function(q,i){return i%st===0}).map(function(q){return [+(+q[0]).toFixed(6),+(+q[1]).toFixed(6)]})}
function sitePhotos(ps){var ids={};ps.forEach(function(p){ids[p.id]=1});return (S.photos||[]).filter(function(m){return ids[m.pid]&&!m.video}).sort(function(a,b){return (b.ts||0)-(a.ts||0)})}
function wjThumbs(L,max){if(!L.length)return '';var h='<div class="wj-ths">'+L.slice(0,max).map(function(m){return '<button type="button" class="wj-th" data-wjph="'+esc(m.id)+'" aria-label="사진 '+esc(m.date||'')+'"><img alt=""'+(m.th?' src="'+m.th+'"':' data-wjth="'+esc(m.id)+'"')+'></button>'}).join('')+(L.length>max?'<span class="wj-thm">+'+(L.length-max)+'</span>':'')+'</div>';return h}
function wjThFill(){document.querySelectorAll('img[data-wjth]').forEach(function(im){var id=im.dataset.wjth;im.removeAttribute('data-wjth');PHDB.blob(id).then(function(b){if(b)im.src=URL.createObjectURL(b)}).catch(function(){})})}
function wjSiteTxt(p){var s=(p.plan||{}).site||{},b=(s.bld||[]).map(function(x){return x.n}).filter(Boolean);return {b:b.join(' · '),w:s.work||''}}
/* 학교 팝업: 공사 위치·내용(공종마다) + 현장 사진 */


/* 공사 동(공종 색 테두리) + 사진 표시 */
function wjBldPop(p,b){var pts=(S.photos||[]).filter(function(m){return m.pid===p.id&&m.geo&&!m.video&&(b.ring?wjInRing(m.geo.lng,m.geo.lat,b.ring)||geoDist(m.geo,{lat:b.c[0],lng:b.c[1]})<25:false)}).sort(function(a,c){return (c.ts||0)-(a.ts||0)});var t=wjSiteTxt(p);
  return '<div class="wj-pop"><b>'+esc(b.n)+(b.fl?' <small>'+esc(b.fl)+'</small>':'')+'</b><small><i class="wj-dot" style="background:'+trC(p)+'"></i>'+esc((p.bizName||p.name)+(p.trade?' · '+p.trade:''))+'</small>'+(t.w?'<small>'+esc(t.w)+'</small>':'')+
    '<div class="wj-phs"><b>이 건물에서 찍은 사진 '+pts.length+'장</b>'+(pts.length?wjThumbs(pts,8):'<small>위치(GPS)를 켜고 찍으면 건물별로 모여요.</small>')+'</div>'+
    '<div class="wj-pa"><button type="button" class="v7-btn s p" data-wjgo="'+esc(p.id)+'">사업 열기</button><button type="button" class="v7-btn s" data-wjcam="'+esc(p.id)+'">찍기</button><button type="button" class="v7-btn s" data-wjis="'+esc(p.id)+'">지적</button></div></div>'}
function wjCons(){var A=WJ.A;(WJ.cb||[]).forEach(function(h){h.rm()});WJ.cb=[];if(!A)return;
  wjSites().sites.forEach(function(site){siteSibs(site).forEach(function(p){var s=(p.plan||{}).site;if(!s||!s.bld)return;s.bld.forEach(function(b,i){if(!b.ring||!b.c)return;var html=wjBldPop(p,b);
    WJ.cb.push(A.poly([b.ring],{c:trC(p),w:3,f:.38},html));var n=document.createElement('div');n.className='wj-mk';n.innerHTML='<span class="wj-lb wj-cl" style="border-color:'+trC(p)+'">'+esc(b.n+' · '+(p.trade||'공사'))+'</span>';
    n.addEventListener('click',function(e){e.stopPropagation();A.popup(b.c[0],b.c[1],html);setTimeout(wjThFill,30)});WJ.cb.push(A.dot(b.c[0],b.c[1],n))})})})}

/* 브이월드 건물에서 '공사 동으로' */
function wjPkBtn(i){return '<div class="wj-pa"><button type="button" class="v7-btn s p" data-wjpk="'+i+'">공사 동으로 넣기/빼기</button></div>'}
function wjPick(i,pid){var B=(WJ.blds||[])[i],site=siteById(WJ.bldR);if(!B)return;var sib=site?siteSibs(site):[];if(!sib.length){toast('이 학교에 연결된 사업이 없어요 — 감독할 현장 목록에서 학교를 먼저 정하세요.',4000);return}
  if(!pid&&sib.length>1){WJ.A.popup(B.c[0],B.c[1],'<div class="wj-pop"><b>'+esc(B.n)+'</b><small>어느 공종의 공사 동인가요? (다시 누르면 빠져요)</small><div class="wj-pa">'+sib.map(function(p){var on=siteOf(p).bld.some(function(x){return x.n===B.n});return '<button type="button" class="v7-btn s'+(on?' p':'')+'" data-wjpk="'+i+'" data-wjpp="'+esc(p.id)+'">'+(on?'✓ ':'')+esc(p.trade||p.name)+'</button>'}).join('')+'</div></div>');return}
  var p=pid?projById(pid):sib[0];if(!p)return;var s=siteOf(p),k=-1;s.bld.forEach(function(x,j){if(x.n===B.n)k=j});
  if(k>=0){s.bld.splice(k,1);toast((p.trade||'')+' 공사 동에서 뺐어요 — '+B.n)}else{s.bld.push({n:B.n,fl:B.fl,c:B.c,ring:B.ring});toast((p.trade||'')+' 공사 동으로 넣었어요 — '+B.n)}
  PDB.save(S.projs);WJ.A.close();wjMarks()}
/* 공사 위치·내용 정하기 — 학교 건물 목록을 눌러 고르기(한 번 누르면 넣고, 다시 누르면 뺌), 내용은 한 줄 */
async function wjSiteForm(id){var site=siteById(id),r=wjFind(id);if(!site||!r)return;var sib=siteSibs(site),SB=await wjSbOf(id);if(WJ.A)WJ.A.close();
  SB.sort(function(a,b){return (b.named-a.named)||(b.ga-a.ga)});
  var chips=function(p){var s=siteOf(p),on={};s.bld.forEach(function(b){on[b.n]=1});var h=SB.map(function(b,j){return '<button type="button" class="chip" data-sb="'+j+'" aria-pressed="'+(on[b.n]?'true':'false')+'">'+esc(b.n)+(b.fl?' <small>'+esc(b.fl.replace('지상 ',''))+'</small>':'')+'</button>'}).join('');
    s.bld.filter(function(b){return !SB.some(function(x){return x.n===b.n})}).forEach(function(b){h+='<button type="button" class="chip" data-own="'+esc(b.n)+'" aria-pressed="true">'+esc(b.n)+' ✕</button>'});return h};
  var ov=budSheet('<div class="es-head"><span class="es-ic">'+ico('pin')+'</span><div><b>'+esc(wjShort(r.name))+' · 공사 위치·내용</b><div class="mini">건물을 누르면 넣고, 다시 누르면 빠져요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    sib.map(function(p){var s=siteOf(p);return '<div class="wj-sf" data-sp="'+esc(p.id)+'"><div class="wj-sfh"><i style="background:'+trC(p)+'"></i><b>'+esc(p.trade||'공사')+'</b><small>'+esc(p.bizName||p.name)+'</small></div>'+
      '<div class="chips wj-sbc" data-chips>'+chips(p)+'</div>'+
      '<div class="wj-sfr"><input data-nb placeholder="'+(SB.length?'목록에 없는 곳 (예: 체육관 2층)':'공사 동 (예: 본관, 체육관)')+'" autocomplete="off"><input data-w placeholder="공사 내용 (예: 수변전설비 교체)" value="'+esc(s.work||'')+'" autocomplete="off"></div></div>'}).join('')+
    '<div class="v7-btns"><button type="button" class="v7-btn p" id="sfOk">저장</button></div>');
  ov.querySelectorAll('.wj-sf').forEach(function(box){var p=projById(box.dataset.sp);
    box.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var s=siteOf(p);
      if(t.dataset.sb!=null){var b=SB[+t.dataset.sb],k=-1;s.bld.forEach(function(x,j){if(x.n===b.n)k=j});if(k>=0)s.bld.splice(k,1);else s.bld.push({n:b.n,fl:b.fl,c:b.c,ring:b.ring});t.setAttribute('aria-pressed',String(k<0))}
      else if(t.dataset.own){s.bld=s.bld.filter(function(x){return x.n!==t.dataset.own});t.remove()}})});
  $('sfOk').addEventListener('click',function(){ov.querySelectorAll('.wj-sf').forEach(function(box){var p=projById(box.dataset.sp),s=siteOf(p),v=box.querySelector('[data-nb]').value.trim();
      if(v)v.split(/[,·]/).map(function(x){return x.trim()}).filter(Boolean).forEach(function(n){if(!s.bld.some(function(x){return x.n===n}))s.bld.push({n:n})});s.work=box.querySelector('[data-w]').value.trim()});
    PDB.save(S.projs);closeSheet();toast('저장했어요 — 지도에 공사 동이 공종 색으로 보여요.');wjRefresh()})}
/* 다른 화면에서도: 사업 화면·출장복명서가 쓰게 */
function siteLine(p){var t=wjSiteTxt(p);return [t.b,t.w].filter(Boolean).join(' — ')}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-wjph],[data-wjsf],[data-wjphm],[data-wjpk],[data-wjall],#wjPhB');if(!b)return;var d=b.dataset;
  if(b.id==='wjPhB'){WJ.ph=WJ.ph==='all'?null:'all';var L=wjPhMarks();b.setAttribute('aria-pressed',String(WJ.ph==='all'));if(WJ.ph)toast(L.length?'위치가 있는 사진 '+L.length+'장을 지도에 띄웠어요.':'위치(GPS)가 있는 사진이 아직 없어요 — 카메라 설정에서 위치를 켜거나 출장 모드로 찍으세요.',3500);return}
  if(d.wjph){e.stopPropagation();phView(d.wjph)}else if(d.wjsf)wjSiteForm(d.wjsf);else if(d.wjphm){WJ.ph=d.wjphm;var L2=wjPhMarks();if(WJ.A&&L2.length){WJ.A.close();WJ.A.fit(L2.map(function(m){return [m.geo.lat,m.geo.lng]}),40)}}
  else if(d.wjpk!=null)wjPick(+d.wjpk,d.wjpp||'');else if(d.wjall){S.cur={p:d.wjall,r:null};v7save();setTab('photo')}});

/* 감독할 현장 목록에 공사 위치·내용 한 줄 */

/* ---------- 거의 실시간 동기화: 사진이 드라이브에 올라가면 곧 동기화 파일도, 화면이 켜져 있으면 1분마다 다른 기기 것 확인 ---------- */
/* 위치(GPS) 있는 사진이 공사 동 안(또는 25m 안)이면 사진 '위치'에 그 동 이름을 자동으로(보드판에 적은 위치가 있으면 그대로) */
function phBldOf(m){var p=projById(m.pid);if(!p||!m.geo)return null;var best=null,bd=1e9;siteOf(p).bld.forEach(function(b){if(!b.ring||!b.c)return;if(wjInRing(m.geo.lng,m.geo.lat,b.ring)){best=b;bd=0;return}var d=geoDist(m.geo,{lat:b.c[0],lng:b.c[1]});if(d<25&&d<bd){best=b;bd=d}});return best}
var _phMeta86=PHDB.meta;PHDB.meta=function(m){try{if(m&&m.geo&&m.pid&&!m.loc&&!m.bldA&&!m.video){var bb=phBldOf(m);if(bb){m.loc=bb.n;m.bldA=1}}}catch(e){}var had=m&&m.gid;var r=_phMeta86.apply(this,arguments);try{if(m&&m.gid&&!m.synced0){m.synced0=1;if(typeof cloudSoon==='function')cloudSoon()}}catch(e){}return r};
setTimeout(function(){try{Object.assign(window.__app||{},{wjSiteForm:wjSiteForm,wjPick:wjPick,wjCons:wjCons,wjOpen:function(i){wjOpen(i)},wjBld:function(i){return wjBld(i)},wjBldPop:wjBldPop,siteOf:siteOf,siteLine:siteLine,wjPhMarks:wjPhMarks})}catch(e){}},0);
/* ---------- 학교 건물 모양 내장 자료(사업노트 gwsbld — 국토교통부 GIS건물통합정보 강원, 원주 학교만 data/wonju-bld.json) — 브이월드 키 없이도 동을 고름 ---------- */
function wjSbLoad(){if(!WJ.sbP)WJ.sbP=fetch('data/wonju-bld.json').then(function(r){return r.json()}).then(function(j){return j.s||{}}).catch(function(){WJ.sbP=null;return {}});return WJ.sbP}
function wjSbDec(a,i){var R=[];(a[9]||[]).forEach(function(rg){var x=rg[0],y=rg[1],o=[[x/2e5,y/2e5]];for(var k=2;k+1<rg.length;k+=2){x+=rg[k];y+=rg[k+1];o.push([x/2e5,y/2e5])}if(o.length>2)R.push(o)});var ring=R[0]||[],c=ring.length?wjC(ring):[0,0];
  var apr=String(a[7]||'');return {n:a[0]||((a[1]||'건물')+' '+(i+1)),named:!!a[0],use:a[1]||'',str:a[2]||'',ba:+a[3]||0,ga:+a[4]||0,fl:a[5]?'지상 '+a[5]+'층'+(a[6]?' · 지하 '+a[6]+'층':''):'',apr:apr.length>=6?apr.slice(0,4)+'.'+apr.slice(4,6):'',ring:ring.map(function(q){return [+q[0].toFixed(6),+q[1].toFixed(6)]}),c:[+c[1].toFixed(6),+c[0].toFixed(6)]}}
async function wjSbOf(id){var all=await wjSbLoad();return (all[id]||[]).map(wjSbDec).filter(function(b){return b.ring.length>2})}
function wjSbPop(b,i){return '<div class="wj-pop"><b>'+esc(b.n)+'</b><small>'+esc([b.use,b.str].filter(Boolean).join(' · ')||'용도 정보 없음')+'</small><small>'+esc([b.fl,b.ga?'연면적 '+Math.round(b.ga).toLocaleString()+'㎡':'',b.apr?'사용승인 '+b.apr:''].filter(Boolean).join(' · ')||'층수 정보 없음')+'</small>'+wjPkBtn(i)+'</div>'}
async function wjSbShow(r){var A=WJ.A;if(!A)return;A.close();var SB=await wjSbOf(r.id);(WJ.site||[]).forEach(function(h){h.rm()});WJ.site=[];WJ.bldR=r.id;
  WJ.blds=SB.map(function(b){return {n:b.n,fl:b.fl,c:b.c,ring:b.ring}});SB.forEach(function(b,i){WJ.site.push(A.poly([b.ring],{c:'#fb923c',w:1.5,f:.45},wjSbPop(b,i)))});
  if(SB.length){var all=[];SB.forEach(function(b){b.ring.forEach(function(q){all.push([q[1],q[0]])})});A.fit(all,30)}else A.view(r.lat,r.lng,18);
  wjNote('‘'+r.name+'’ 건물 '+SB.length+'동 (국토교통부 건물통합정보, 사업노트와 같은 자료). 주황 건물을 누르면 이름·층수·사용승인'+(WJ.pick===r.id?' — ‘공사 동으로’를 눌러 고르세요.':'.')+' 학교 땅 경계는 브이월드 키를 넣으면 같이 보여요.');WJ.pick=null}

/* ===================== v8.7 일 줄이기(2026-12 사용자 요청 — 스마트하게, 절차는 늘리지 않게) =====================
   ① 출장 끝 → 감독일지 바로(같은 날 사진·지적으로 초안)  ② 받는 곳에 사진을 넣으면 찍은 날짜·위치로 학교·동까지(위치 없으면 한 번 눌러 현장)
   ③ 에듀파인 품목 업로드 엑셀(관급자재 품목 → 에듀파인 양식 열 순서, 양식은 한 번만 넣으면 기억 ed-eduup)
   ④ 지적사항 도면 위치(이 기기에서 도면 PDF를 그려 자리를 찍고 작은 그림만 지적에 남김 it.dw)  ⑤ 사용 기록(이 기기에만 ed-use — 기능별 횟수·일 하나에 누른 횟수) */
/* ---------- ① 출장 끝 → 감독일지 ---------- */
function tripDailyOffer(P){snack('복명서를 보관하고 출장을 끝냈어요 — 같은 사진으로 감독일지도?','감독일지',function(){tripDailyPick(P)})}
function tripDailyPick(P){P=(P||[]).filter(Boolean);if(!P.length)return;if(P.length===1){formMake(P[0],'daily');return}
  var ov=budSheet('<div class="es-head"><span class="es-ic">'+ico('sheet')+'</span><div><b>감독일지 — 어느 공사?</b><div class="mini">오늘 사진·지적으로 초안을 채워요.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div class="chips">'+P.map(function(p){return '<button type="button" class="chip" data-tdp="'+esc(p.id)+'">'+esc(p.name)+'</button>'}).join('')+'</div>');
  ov.querySelectorAll('[data-tdp]').forEach(function(b){b.addEventListener('click',function(){formMake(projById(b.dataset.tdp),'daily')})})}
/* ---------- ② 받는 곳에 사진 ---------- */
var INB_IMG=/\.(jpe?g|png|heic|heif|webp)$/i;
function kakaoDate(name){var m=String(name||'').match(/(20\d{2})(\d{2})(\d{2})[_\-\s]?(\d{2})?(\d{2})?(\d{2})?/);if(!m||+m[2]<1||+m[2]>12||+m[3]<1||+m[3]>31)return null;var d=new Date(+m[1],+m[2]-1,+m[3],+(m[4]||12),+(m[5]||0),+(m[6]||0));return isNaN(d)?null:d}
var _inboxRun87=inboxRun;inboxRun=function(files,src){files=files||[];var self=this,I=files.filter(function(f){return /^image\//.test(f.type||'')||INB_IMG.test(f.name||'')}),O=files.filter(function(f){return I.indexOf(f)<0});
  var pr=I.length?phInbox(I,src):Promise.resolve();return pr.then(function(){return O.length?_inboxRun87.call(self,O,src):undefined})};
async function phInbox(I,src){var L=await phImport(I,{noCur:1});if(src&&src.dir)I.forEach(function(f){try{var r=src.dir.removeEntry(f.name);if(r&&r.catch)r.catch(function(){})}catch(e){}});
  if(!L.length){toast('사진 '+I.length+'장은 이미 들어와 있어요.');return}
  var bl=0;for(var m of L){if(m.pid&&m.geo&&!m.loc){var b=phBldOf(m);if(b){m.loc=b.n;m.bldA=1;await PHDB.meta(m);bl++}}}
  var by={};L.forEach(function(m){if(!m.pid)return;var p=projById(m.pid),k=p?wjShort((p.plan&&p.plan.school)||p.bizName||p.name):'?';by[k]=(by[k]||0)+1});
  var msg='사진 '+L.length+'장'+(Object.keys(by).length?' — '+Object.keys(by).map(function(k){return k+' '+by[k]}).join(' · '):'')+(bl?' (공사 동 '+bl+'장)':'');
  var un=L.filter(function(m){return !m.pid});if(un.length)phAssign(un,msg);else toast(msg+' 넣었어요.',4000);
  if(S.tab==='photo')renderPhoto()}
/* ---------- ③ 에듀파인 품목 업로드 엑셀 ---------- */
var EU_SYN=[[/물품\s*식별\s*번호|식별\s*번호/,'no'],[/물품\s*분류\s*번호|분류\s*번호/,'cls'],[/품\s*명|물품\s*명|품목/,'n'],[/규\s*격/,'s'],[/단\s*위/,'u'],[/수\s*량/,'q'],[/단\s*가/,'p'],[/금\s*액/,'amt'],[/납품\s*(장소|처)/,'place'],[/비\s*고/,'etc']];
var EU_DEF=['품명','규격','단위','수량','단가','금액','물품분류번호','물품식별번호','비고'];
function euLS(){try{return JSON.parse(localStorage.getItem('ed-eduup')||'null')}catch(e){return null}}
function euKey(h){h=String(h||'');for(var i=0;i<EU_SYN.length;i++)if(EU_SYN[i][0].test(h))return EU_SYN[i][1];return ''}
function euVal(k,it,p){var q=budNum(it.q),pr=budNum(it.p);switch(k){case 'no':return it.no||'';case 'cls':return String(it.no||'').replace(/\D/g,'').slice(0,8);case 'n':return it.n||'';case 's':return it.s||'';case 'u':return it.u||'';case 'q':return q||'';case 'p':return pr||'';case 'amt':return q&&pr?q*pr:'';case 'place':return (p.plan&&p.plan.school)||'';default:return ''}}
function euBook(p){var T=euLS(),head=T&&T.cols&&T.cols.length?T.cols:EU_DEF,items=govOf(p).items||[],H={b:true,fill:'EEF0F3',bd:true,al:'center'},R=[];
  ((T&&T.pre)||[]).forEach(function(r){R.push(r.map(function(v){return {v:v==null?'':v}}))});R.push(head.map(function(h){return {v:h,s:H}}));
  items.forEach(function(it){R.push(head.map(function(h){var v=euVal(euKey(h),it,p);return {v:v,s:typeof v==='number'?{bd:true,nf:'#,##0'}:{bd:true}}}))});
  return xlsxBlob([{name:(T&&T.sheet)||'품목',rows:R,cols:head.map(function(h){return /품명|규격/.test(h)?28:/번호/.test(h)?16:11})}])}
async function euTplRead(f){var sh=await readXlsx(await f.arrayBuffer()),s=sh[0];if(!s)throw new Error('시트가 없어요');var rows=s.rows||[],hi=-1;
  for(var i=0;i<Math.min(rows.length,30);i++){var r=rows[i]||[],hit=0;for(var c=0;c<r.length;c++)if(euKey(r[c]))hit++;if(hit>=3){hi=i;break}}
  if(hi<0)throw new Error('품명·규격·수량 같은 머리줄을 못 찾았어요');var cols=[];for(var c2=0;c2<(rows[hi]||[]).length;c2++)cols.push(rows[hi][c2]==null?'':String(rows[hi][c2]).trim());while(cols.length&&!cols[cols.length-1])cols.pop();
  var o={cols:cols,pre:rows.slice(0,hi).map(function(r){return (r||[]).slice()}),sheet:s.name,file:f.name,mt:Date.now()};try{localStorage.setItem('ed-eduup',JSON.stringify(o))}catch(e){}if(typeof cloudSoon==='function')cloudSoon();return o}
function euSheet(p){var T=euLS(),items=govOf(p).items||[],head=T&&T.cols&&T.cols.length?T.cols:EU_DEF;
  var ov=budSheet('<div class="es-head"><span class="es-ic">'+ico('sheet')+'</span><div><b>에듀파인 품목 엑셀</b><div class="mini">'+esc(p.name)+' · 관급자재 '+items.length+'품목</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+
    '<div class="mini">에듀파인 품의 화면의 <b>엑셀 업로드</b>에 바로 올릴 품목 파일이에요. '+(T?'넣어 둔 양식(<b>'+esc(T.file||'')+'</b>)의 열 순서로 만들어요.':'에듀파인에서 받은 <b>업로드 양식을 한 번만 넣어 주면</b> 그 열 순서를 기억해요. 지금은 기본 열로 만들어요.')+'</div>'+
    '<div class="eu-cols">'+head.map(function(h){var k=euKey(h);return '<span class="'+(k?'':'eu-x')+'">'+esc(h||'(빈 열)')+'</span>'}).join('')+'</div>'+
    '<div class="v7-btns"><button type="button" class="v7-btn p" id="euGo">엑셀 내려받기</button><label class="v7-btn">'+(T?'양식 바꾸기':'에듀파인 양식 넣기')+'<input type="file" id="euTpl" accept=".xlsx" hidden></label></div>'+(T?'':'<div class="mini">회색 열은 앱이 모르는 열이라 비워 둬요.</div>'));
  $('euGo').addEventListener('click',function(){if(!items.length){toast('관급자재 품목이 없어요 — 내역서에서 불러오거나 넣어 주세요.');return}dlBlob(euBook(p),'에듀파인_품목_'+((p.plan&&p.plan.school)||p.name).replace(/[\\\/:*?"<>|]/g,'')+'.xlsx');toast('내려받았어요 — 에듀파인 품의 › 엑셀 업로드에 올리세요.',4000)});
  $('euTpl').addEventListener('change',function(e){var f=e.target.files[0];e.target.value='';if(!f)return;euTplRead(f).then(function(o){toast('양식 열 '+o.cols.length+'개를 기억했어요.');euSheet(p)}).catch(function(er){toast('양식을 못 읽었어요 — '+(er.message||er),4500)})})}
var _govForm87=govForm;govForm=function(x){var r=_govForm87.apply(this,arguments);try{var g=$('gvGo');if(g&&!$('gvEu')){var b=document.createElement('button');b.type='button';b.id='gvEu';b.className=g.className.replace(/\bprimary\b/,'');b.textContent='에듀파인 품목 엑셀';g.parentNode.insertBefore(b,g.nextSibling);b.addEventListener('click',function(){euSheet(x||curProj())})}}catch(e){}return r};
/* ---------- ④ 지적사항 도면 위치 ---------- */
var ISS_DW={it:null,v:null};
function dwRevs(p){return (p&&p.revs||[]).filter(function(r){return r.pdf}).slice().reverse()}
function dwBlock(P,it){if(it)ISS_DW={it:it,v:it.dw||null};var box=$('isDwS');if(!box)return;var v=ISS_DW.v;if(!dwRevs(P).length&&!v){box.hidden=true;return}box.hidden=false;
  box.innerHTML='<h4>도면 위치 <span class="mini">찍어 두면 업체에 보낼 때 같이 가요</span></h4>'+(v?'<img src="'+v.img+'" alt="" class="is-dw"><div class="mini">'+esc([v.no,v.title,v.pg?v.pg+'쪽':'',v.rev].filter(Boolean).join(' · '))+'</div><div class="tr-q"><button type="button" class="chip" id="isDwP">다시 찍기</button><button type="button" class="chip" id="isDwX">빼기</button></div>':'<button type="button" class="chip" id="isDwP">'+ico('pin')+' 도면에서 자리 찍기</button>');
  $('isDwP').addEventListener('click',function(){dwPick(P,function(v2){ISS_DW.v=v2;dwBlock(P)})});var x=$('isDwX');if(x)x.addEventListener('click',function(){ISS_DW.v=null;dwBlock(P)})}
async function dwPick(P,cb){var R=dwRevs(P);if(!R.length){toast('이 공사에 보관한 도면이 없어요.');return}var r=R[0],f=null;try{f=await fileOf(r.pdf)}catch(e){}if(!f){toast('도면 파일을 이 기기에서 못 찾았어요.');return}
  var L=lib();if(!L){toast('도면 판독기를 아직 못 불러왔어요 — 잠시 뒤 다시.');return}
  var ov=document.createElement('div');ov.className='dwp';ov.innerHTML='<div class="dwp-h"><select id="dwPg" class="ovsel" aria-label="도면"></select><button type="button" id="dwPv" aria-label="앞 도면">‹</button><button type="button" id="dwNx" aria-label="다음 도면">›</button><button type="button" id="dwX" aria-label="닫기">✕</button></div><div class="dwp-m" id="dwM">도면을 여는 중…</div><div class="dwp-c" id="dwC"><canvas id="dwCv"></canvas></div><div class="dwp-f" id="dwF" hidden></div>';
  document.body.appendChild(ov);var prev=S.m3dClose,close=function(){ov.remove();S.m3dClose=prev};S.m3dClose=close;$('dwX').addEventListener('click',close);
  var doc;try{doc=await docOf(f)}catch(e){$('dwM').textContent='도면을 못 열었어요 — '+(e.message||e);return}
  var N=doc.numPages,rows=[];try{var fp=await fileFp(f),sv=fp?await SCANSAVE.get('fp:'+fp):null;if(sv&&sv.key==='fp:'+fp&&sv.rows)rows=sv.rows}catch(e){}if(doc.cad)rows=doc.fr.map(function(x,i){return {page:i+1,no:x.no,title:x.t}});
  var lab=function(i){var w=rows.filter(function(x){return x.page===i})[0];return w&&(w.no||w.title)?[w.no,w.title].filter(Boolean).join(' '):i+'쪽'};
  var sel=$('dwPg');for(var i=1;i<=N;i++){var o=document.createElement('option');o.value=i;o.textContent=(rows.length?i+'. ':'')+lab(i);sel.appendChild(o)}
  var pg=0;try{pg=+localStorage.getItem('ed-dwpg-'+P.id)||0}catch(e){}if(!pg||pg>N){var fl=rows.filter(function(x){return /평면도/.test(x.title||'')&&!/확대/.test(x.title||'')})[0];pg=fl?fl.page:1}
  var cv=$('dwCv'),box=$('dwC'),busy=0;
  var draw=async function(n){pg=Math.max(1,Math.min(N,n));sel.value=pg;$('dwF').hidden=true;$('dwM').textContent='그리는 중…';var my=++busy;var page=await doc.getPage(pg),b=page.getViewport({scale:1}),k=(box.clientWidth||360)*(innerWidth<700?3:2)/b.width;k=Math.min(k,4096/Math.max(b.width,b.height));var vp=page.getViewport({scale:k});
    var c2=document.createElement('canvas');c2.width=Math.round(vp.width);c2.height=Math.round(vp.height);await page.render({canvasContext:c2.getContext('2d'),viewport:vp}).promise;if(my!==busy)return;
    cv.width=c2.width;cv.height=c2.height;cv.getContext('2d').drawImage(c2,0,0);box.scrollLeft=(cv.width-box.clientWidth)/2;box.scrollTop=(cv.height-box.clientHeight)/2;$('dwM').textContent='지적할 자리를 누르세요 — 밀어서 옮길 수 있어요.'};
  sel.addEventListener('change',function(){draw(+sel.value)});$('dwPv').addEventListener('click',function(){draw(pg-1)});$('dwNx').addEventListener('click',function(){draw(pg+1)});
  cv.addEventListener('click',function(e){var rc=cv.getBoundingClientRect(),x=(e.clientX-rc.left)*cv.width/rc.width,y=(e.clientY-rc.top)*cv.height/rc.height,W=560,H=380,sx=Math.max(0,Math.min(cv.width-W,x-W/2)),sy=Math.max(0,Math.min(cv.height-H,y-H/2));
    var c3=document.createElement('canvas');c3.width=Math.min(W,cv.width);c3.height=Math.min(H,cv.height);var g=c3.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c3.width,c3.height);g.drawImage(cv,sx,sy,c3.width,c3.height,0,0,c3.width,c3.height);
    g.strokeStyle='#e11d48';g.lineWidth=4;g.beginPath();g.arc(x-sx,y-sy,22,0,Math.PI*2);g.stroke();g.beginPath();g.moveTo(x-sx-34,y-sy);g.lineTo(x-sx-24,y-sy);g.moveTo(x-sx+24,y-sy);g.lineTo(x-sx+34,y-sy);g.moveTo(x-sx,y-sy-34);g.lineTo(x-sx,y-sy-24);g.moveTo(x-sx,y-sy+24);g.lineTo(x-sx,y-sy+34);g.stroke();
    var w=rows.filter(function(q){return q.page===pg})[0]||{},v={pg:pg,no:w.no||'',title:w.title||'',x:+(x/cv.width).toFixed(4),y:+(y/cv.height).toFixed(4),rev:r.label||'',file:r.pdf.name||'',img:c3.toDataURL('image/jpeg',0.72)};
    var F=$('dwF');F.hidden=false;F.innerHTML='<img src="'+v.img+'" alt=""><div class="v7-btns"><button type="button" class="v7-btn p" id="dwOk">이 자리로</button><button type="button" class="v7-btn" id="dwRe">다시</button></div>';
    $('dwOk').addEventListener('click',function(){try{localStorage.setItem('ed-dwpg-'+P.id,String(pg))}catch(e){}close();cb(v)});$('dwRe').addEventListener('click',function(){F.hidden=true})});
  draw(pg)}
/* 업체에 보낼 때·조치 현황 인쇄에 도면 자리 그림을 같이 */
function dwFile(i,n){var d=i.dw;if(!d||!d.img)return null;try{var b=atob(d.img.split(',')[1]),u=new Uint8Array(b.length);for(var k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return new File([u],'지적'+(n+1)+'_도면_'+String(d.no||(d.pg+'쪽')).replace(/[\\\/:*?"<>|\s]/g,'')+'.jpg',{type:'image/jpeg'})}catch(e){return null}}
var _phFiles87=phFiles;phFiles=async function(A,max){var fs=await _phFiles87.apply(this,arguments);try{if(PH_DW.L){PH_DW.L.forEach(function(i,n){var f=dwFile(i,n);if(f)fs.push(f)});PH_DW.L=null}}catch(e){}return fs};
var PH_DW={L:null};
var _issueSend87=issueSend;issueSend=async function(p){var r=await _issueSend87.apply(this,arguments);try{var L=issOpen(p).filter(function(i){return i.dw&&i.dw.img});if(L.length){var lb=document.querySelector('label.tr-src #isPh');if(lb&&lb.parentNode)lb.parentNode.querySelector('em').textContent+=' · 도면 자리 '+L.length+'장';['isShr','isMl'].forEach(function(id){var b=$(id);if(b)b.addEventListener('click',function(){if($('isPh')&&$('isPh').checked)PH_DW.L=L},true)})}}catch(e){}return r};
var _issueText87=issueText;issueText=function(p,L){var t=_issueText87.apply(this,arguments);try{var D=(L||[]).map(function(i,n){return i.dw?(n+1)+'. 도면 '+[i.dw.no,i.dw.title,i.dw.pg?i.dw.pg+'쪽':''].filter(Boolean).join(' '):''}).filter(Boolean);if(D.length)t+='\n\n[도면 위치]\n'+D.join('\n')}catch(e){}return t};
/* ---------- 지적 저장 뒤 바로 '업체에 보내기' (누르는 횟수 줄이기) ---------- */
function issAfterSave(P){if(!P)return;setTimeout(function(){snack('지적사항을 넣었어요.','업체에 보내기',function(){issueSend(P)})},60)}
/* ---------- ⑤ 사용 기록(이 기기에만) ---------- */
var USE={d:null,cur:null,t:0};
function useLS(){if(USE.d)return USE.d;try{USE.d=JSON.parse(localStorage.getItem('ed-use')||'null')}catch(e){}if(!USE.d||!USE.d.ev)USE.d={since:ymd(),ev:{},task:[]};return USE.d}
function useSave(){clearTimeout(USE.t);USE.t=setTimeout(function(){try{localStorage.setItem('ed-use',JSON.stringify(USE.d))}catch(e){}},800)}
function useHit(k){var d=useLS();d.ev[k]=(d.ev[k]||0)+1;useSave()}
function useStart(k,long){useEnd();USE.cur={k:k,t0:Date.now(),taps:0,save:0,long:!!long};useHit(k)}
function useEnd(ok){var c=USE.cur;if(!c)return;USE.cur=null;var d=useLS();d.task.push({k:c.k,d:ymd(),taps:c.taps,s:Math.round((Date.now()-c.t0)/1000),ok:ok!=null?(ok?1:0):(c.save?1:0)});if(d.task.length>600)d.task=d.task.slice(-600);useSave()}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('button,a,label,select,input[type=checkbox],[role=button],.chip');if(!t)return;if(USE.cur)USE.cur.taps++;var d=useLS();d.taps=(d.taps||0)+1;useSave()},true);
setInterval(function(){var c=USE.cur;if(c&&!c.long&&Date.now()-c.t0>2500&&!document.querySelector('.esheet,.dwp'))useEnd()},1000);
var USE_F=[['openEdu','품의서'],['openChg','설계변경'],['tripMode','출장 모드'],['issueForm','지적 등록'],['issueSend','지적 보내기'],['issueList','지적 목록'],['formMake','서식함 서식'],['mailForm','업체 안내 메일'],['govForm','관급자재'],['euSheet','에듀파인 품목 엑셀'],['inboxRun','서류 받는 곳'],['tripMulti','출장 복명서'],['tripForm','출장복명서(사업)'],['budForm','예산 고치기'],['eduImport','에듀파인 엑셀'],['wjSiteForm','공사 동·내용'],['dwPick','도면 자리 찍기'],['phImport','받은 사진 가져오기'],['cmDay','달력 일정'],['projForm','사업 정보'],['revOpen','도면 열기'],['backupMake','백업']];
function useW(f,lab,sheet){return function(){if(sheet)useStart(lab);else useHit(lab);return f.apply(this,arguments)}}
openEdu=useW(openEdu,'품의서',1);openChg=useW(openChg,'설계변경',1);issueForm=useW(issueForm,'지적 등록',1);issueSend=useW(issueSend,'지적 보내기',1);issueList=useW(issueList,'지적 목록',1);formMake=useW(formMake,'서식함 서식',1);mailForm=useW(mailForm,'업체 안내 메일',1);govForm=useW(govForm,'관급자재',1);euSheet=useW(euSheet,'에듀파인 품목 엑셀',1);
tripForm=useW(tripForm,'출장복명서(사업)',1);budForm=useW(budForm,'예산 고치기',1);wjSiteForm=useW(wjSiteForm,'공사 동·내용',1);cmDay=useW(cmDay,'달력 일정',1);projForm=useW(projForm,'사업 정보',1);
inboxRun=useW(inboxRun,'서류 받는 곳',0);eduImport=useW(eduImport,'에듀파인 엑셀',0);dwPick=useW(dwPick,'도면 자리 찍기',0);phImport=useW(phImport,'받은 사진 가져오기',0);revOpen=useW(revOpen,'도면 열기',0);backupMake=useW(backupMake,'백업',0);
var _tripMode87=tripMode;tripMode=function(){useHit('출장 모드');return _tripMode87.apply(this,arguments)};
var _tripMulti87=tripMulti;tripMulti=function(){var c=USE.cur;if(c&&c.k==='출장 (시작~복명서)'){c.long=false}else useStart('출장 복명서');useHit('출장 복명서');return _tripMulti87.apply(this,arguments)};
var _tripSave87=tripSave;tripSave=function(T){var was=tripLS();var r=_tripSave87.apply(this,arguments);try{if(T&&T.on&&!(was&&was.on))useStart('출장 (시작~복명서)',true)}catch(e){}return r};
var _openCamera87=openCamera;openCamera=function(){useHit('카메라');return _openCamera87.apply(this,arguments)};
var _setTab87=setTab;setTab=function(t){if(t!==S.tab)useHit('화면:'+t);return _setTab87.apply(this,arguments)};
var _pdbSave87=PDB.save;PDB.save=function(){if(USE.cur)USE.cur.save=1;return _pdbSave87.apply(this,arguments)};
var USE_TAB={home:'홈',prog:'사업',bud:'예산',ord:'발주 현황',map:'현장 지도',photo:'사진',docs:'서류',more:'더보기',pj:'사업 화면',cal:'달력',qty:'도면',cls:'도면 목록',qa:'내역 대조',claude:'Claude 검토'};
function useSum(){var d=useLS(),ev=d.ev,lab=function(k){return /^화면:/.test(k)?'화면 · '+(USE_TAB[k.slice(3)]||k.slice(3)):k};
  var top=Object.keys(ev).sort(function(a,b){return ev[b]-ev[a]}),never=USE_F.map(function(x){return x[1]}).filter(function(n){return !ev[n]});
  var T={};d.task.forEach(function(t){var o=T[t.k]=T[t.k]||{n:0,taps:0,s:0,ok:0};o.n++;o.taps+=t.taps;o.s+=t.s;o.ok+=t.ok});
  var days=Math.max(1,Math.round((Date.now()-new Date(d.since).getTime())/864e5)+1);
  return {since:d.since,days:days,taps:d.taps||0,top:top.map(function(k){return [lab(k),ev[k]]}),never:never,task:Object.keys(T).map(function(k){var o=T[k];return {k:k,n:o.n,taps:+(o.taps/o.n).toFixed(1),s:Math.round(o.s/o.n),ok:Math.round(o.ok/o.n*100)}}).sort(function(a,b){return b.n-a.n})}}
function useText(){var u=useSum();return '[공감 사용 기록 — '+devName()+' · '+u.since+'부터 '+u.days+'일 · 누른 횟수 '+u.taps+']\n\n많이 쓴 것:\n'+u.top.slice(0,25).map(function(x){return '- '+x[0]+' '+x[1]+'번'}).join('\n')+
  '\n\n일 하나에 누른 횟수(평균):\n'+u.task.map(function(t){return '- '+t.k+': '+t.n+'번 · 평균 '+t.taps+'번 누름 · '+t.s+'초 · 저장까지 간 비율 '+t.ok+'%'}).join('\n')+'\n\n아직 안 쓴 기능: '+(u.never.join(', ')||'없음')+'\n\n(이 기록을 Claude Code 대화에 붙여 넣으면 → 많이 쓰는 일은 누르는 횟수를 줄이고, 안 쓰는 기능은 숨기거나 빼는 방향으로 앱을 고쳐요.)'}
function useCardHtml(){var u=useSum();return '<div class="card use-card"><div class="ph"><h2>'+ico('chart')+'사용 기록</h2><span class="mini">이 기기 · '+esc(u.since)+'부터</span></div>'+
  '<div class="mini">어떤 기능을 얼마나 쓰는지, 일 하나에 몇 번 누르는지 <b>이 기기에만</b> 쌓아요(밖으로 안 보냄). 몇 주 쓰고 ‘복사’해서 Claude Code에 붙여 넣으면 그걸 보고 앱을 줄이고 고쳐요.</div>'+
  (u.task.length?'<table class="use-t"><tr><th>일</th><th>번</th><th>평균 누름</th><th>시간</th></tr>'+u.task.slice(0,8).map(function(t){return '<tr><td>'+esc(t.k)+'</td><td>'+t.n+'</td><td>'+t.taps+'</td><td>'+(t.s>=60?Math.round(t.s/60)+'분':t.s+'초')+'</td></tr>'}).join('')+'</table>':'<div class="mini" style="margin-top:6px">아직 기록이 없어요.</div>')+
  '<div class="v7-btns"><button type="button" class="v7-btn p" id="useCp">복사 (Claude Code용)</button><button type="button" class="v7-btn" id="useClr">지우기</button></div></div>'}
function useCardBind(box){var c=box.querySelector('#useCp');if(c)c.addEventListener('click',function(){clipCopy(useText()).then(function(){toast('사용 기록을 복사했어요 — Claude Code 대화에 붙여 넣으세요.',4000)})});var x=box.querySelector('#useClr');if(x)x.addEventListener('click',function(){if(!confirm('이 기기의 사용 기록을 지울까요?'))return;USE.d={since:ymd(),ev:{},task:[]};try{localStorage.setItem('ed-use',JSON.stringify(USE.d))}catch(e){}renderMore()})}
var _ccSnap87=ccSnap;ccSnap=function(){var o=_ccSnap87.apply(this,arguments);try{if(o&&typeof o==='object'&&!o.then)o.use=useSum()}catch(e){}return o};
setTimeout(function(){try{Object.assign(window.__app||{},{euSheet:function(p){return euSheet(p)},euBook:euBook,euTplRead:euTplRead,phInbox:phInbox,kakaoDate:kakaoDate,dwPick:function(a,b){return dwPick(a,b)},useSum:useSum,useText:useText,tripDailyPick:tripDailyPick,issueText:function(p,L){return issueText(p,L)},inboxRun:function(a,b){return inboxRun(a,b)},issueForm:function(a,b,c){return issueForm(a,b,c)},issueSend:function(p){return issueSend(p)}})}catch(e){}},0);

