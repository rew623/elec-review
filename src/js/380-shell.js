/* ===================== v9.0 '공감' — 새 이름·로고·디자인, PC 왼쪽 메뉴(업무 순서), 더보기 아이콘 목록, 홈 큰 문장 =====================
   이름: 공감 = 공사·감독(학교 전기·통신·소방 공사 관리). 저장·동기화 이름(드라이브 'VOLT 동기화'·'VOLT 백업', 캘린더 'VOLT 일정', _VOLT 폴더, .volt 백업)은 옛 자료와 이어지게 그대로 둔다.
   PC(1100px↑) 왼쪽 메뉴 #v9side — 빠른 일(출장 시작·서류 넣기·새 사업) / 업무(오늘·사업·달력·현장 지도·사진·서류·예산·발주) / 도구(자료실·더보기) / 진행 중 사업 바로가기.
   도면·검토 화면에서는 아이콘만(body.v9-mini) 남겨 도면을 넓게. 폰은 떠 있는 아래 메뉴, 태블릿은 위 알약 메뉴. */
var APP_NAME='공감';
var V9I={fire:'<path d="M12 3c.6 3.2 5 5 5 10a5 5 0 0 1-10 0c0-1.7.7-2.9 1.7-3.9.2 1.4.9 2.1 1.7 2.4C10.200 8.500 10.500 5.500 12 3z"/>',home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
  keys:'<rect x="2.500" y="6" width="19" height="12" rx="2.500"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7.500 14h9"/>',biz:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9.5h18M9 9.5V20"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  map:'<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  cam:'<path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  doc:'<path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  chart:'<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
  book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
  form:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  dots:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  trip:'<path d="M3.5 11 20.5 4l-7 17-2.2-7.8z"/>',
  inbox:'<path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1.5 3h5L16 13h5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  reg:'<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9h17M3.5 14h17M9.5 4v16"/>',
  pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  cloud:'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5 4.3 4.3 0 0 1 17.5 18z"/><path d="M12 11v5M9.8 13.2 12 11l2.2 2.2"/>',
  screen:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  law:'<path d="M12 3v17M6 20h12M5 7h14"/><path d="M7 7l-3 6.5a3 3 0 0 0 6 0zM17 7l-3 6.5a3 3 0 0 0 6 0z"/>',
  bolt:'<path d="M13 2.5 4.5 14H11l-1 7.5L18.5 10H12z"/>',
  flow:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5"/>',
  use:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  chev:'<path d="m9 6 6 6-6 6"/>',side:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>'};
Object.assign(V9I,{gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.900l.1.1a2 2 0 1 1-2.9 2.900l-.1-.1a1.7 1.7 0 0 0-2.9 1.200v.2a2 2 0 0 1-4 0V21a1.7 1.7 0 0 0-2.9-1.100l-.1.1A2 2 0 1 1 4 17.100l.1-.1a1.7 1.7 0 0 0-1.2-2.900h-.2a2 2 0 0 1 0-4H3a1.7 1.7 0 0 0 1.1-2.900L4 7a2 2 0 1 1 2.9-2.900l.1.1a1.7 1.7 0 0 0 2.9-1.200v-.2a2 2 0 0 1 4 0V3a1.7 1.7 0 0 0 2.9 1.100l.1-.1A2 2 0 1 1 19.9 7l-.1.100a1.7 1.7 0 0 0 1.2 2.900h.2a2 2 0 0 1 0 4H21a1.7 1.7 0 0 0-1.6 1z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.500M16 7l2.5 2.500M13.5 9.500l2 2"/>',shield:'<path d="M12 3l7.5 3v5.500c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.500V6z"/><path d="M9 12l2.2 2.200L15.2 10"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>'});
/* 이름이 없는 아이콘은 …로 그리고 표시를 남긴다(tools/smoke.js가 잡아낸다) */
function v9ico(n){var g=V9I[n]||ICON[n];return '<svg viewBox="0 0 24 24" aria-hidden="true"'+(g?'':' data-noic="'+n+'"')+'>'+(g||V9I.dots)+'</svg>'}
var V9LOGO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.6s-7.2-6.1-7.2-12a7.2 7.2 0 0 1 14.4 0c0 5.9-7.2 12-7.2 12z" fill="#fff"/><path d="m8.7 9.6 2.3 2.3 4.3-4.4" fill="none" stroke="#4a6cf7" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* 홈 — 오늘 날짜 아래 큰 문장 하나(토스식 '지금 할 일') */
var _renderHome790=renderHome7;renderHome7=function(){var r=_renderHome790.apply(this,arguments);try{v9HomeCols()}catch(e){}try{var box=$('v-home'),h=box&&box.querySelector('.v7-hello');if(h&&!box.querySelector('.v9-hero')){var L=[];try{L=tdMerge(todayItems())}catch(e){}var late=L.filter(function(x){return x.late}).length,n=L.length,act=(S.projs||[]).filter(function(p){try{return wjActive(wjSup(p).k)}catch(e){return false}}).length;
    var d=document.createElement('div');d.className='v9-hero';d.innerHTML=!(S.projs||[]).length?'사업을 하나 넣으면<br>할 일을 챙겨 드릴게요':late?'늦은 일 <em class="bad">'+late+'건</em>부터 <br>챙겨 볼까요?':n?'오늘 볼 일 <em>'+n+'건</em>이 있어요':act?'공사 중 현장 <em>'+act+'곳</em>, 오늘은 조용해요':'오늘은 급한 일이 없어요';h.parentNode.insertBefore(d,h.nextSibling);if(n&&v9Wide()){d.style.cursor='pointer';d.title='할 일 보기';d.addEventListener('click',function(){var t=box.querySelector('.td-box');if(t)t.scrollIntoView({behavior:'smooth',block:'center'})})}}}catch(e){}return r};
(function(){var rz=function(){if(WJ&&WJ.A)setTimeout(function(){try{WJ.A.resize()}catch(e){}},240)};var o1=wjPanel,o2=wjPanelClose;wjPanel=function(){var r=o1.apply(this,arguments);rz();return r};wjPanelClose=function(){var r=o2.apply(this,arguments);rz();return r}})();
function v9Wide(){return innerWidth>=1000}
/* 홈 달력 칸 높이: 화면 높이에 맞춰 달 전체가 한눈에 */
function v9CalH(weeks){return Math.round(Math.max(76,Math.min(190,(innerHeight-250)/weeks)))}
function v9HomeCols(){var box=$('v-home');if(!box)return;var wide=v9Wide();box.classList.toggle('v9-2c',wide);if(!wide)return;
  var side=box.querySelector(':scope>.v9-ha');if(side)return;side=document.createElement('div');side.className='v9-ha';var main=document.createElement('div');main.className='v9-hm';
  Array.prototype.slice.call(box.children).forEach(function(k){(k.matches('.v71-kpi,.v71-cal,.v71-el,.v7-links,.td-box')?main:side).appendChild(k)});var cal=main.querySelector('.v71-cal');if(cal)main.insertBefore(cal,main.firstChild);var td=main.querySelector(':scope>.td-box');if(td&&cal)main.insertBefore(td,cal.nextSibling);box.appendChild(main);box.appendChild(side)}
var _v9rsT=null;addEventListener('resize',function(){clearTimeout(_v9rsT);_v9rsT=setTimeout(function(){var box=$('v-home');if(!box||S.tab!=='home')return;var w=v9Wide();try{if(w!==box.classList.contains('v9-2c'))renderHome();else if(w)ckHome(box)}catch(e){}},300)});
/* PC 왼쪽 메뉴 */
var V9NAV=[['q','출장 시작','trip',function(){tripMode()}],['q','서류 넣기','inbox',function(){setTab('docs');setTimeout(function(){var c=$('inbIn');if(c)c.click()},250)}],['q','새 사업','plus',function(){projForm()}],
  ['h','업무'],['t','오늘','home','home',['home']],['t','사업','biz','prog',['prog','pj','qty','sum','spec','cab','qa','claude','cmp','dsg','cord','site','cdone','slog','reg']],['t','달력','cal','cal',['cal']],['t','현장 지도','map','map',['map']],['t','사진','cam','photo',['photo']],['t','서류','doc','docs',['docs']],['t','예산·발주','chart','bud',['bud','ord']],
  ['h','도구'],['t','자료실','book','elem',['elem','kec','gd','flow']],['t','더보기','dots','more',['more']]];
/* 왼쪽 메뉴 그림 색(폰 아래 메뉴와 같은 색) */
var V9_C={home:'#e8590c',cal:'#d6336c',map:'#0c9668',photo:'#8250df',docs:'#c27803',bud:'#0e7490',bid:'#3b5bdb',card:'#0d9488',more:'#64748b',set:'#64748b'};
var V9_MINI=['qty','sum','spec','cab','qa','claude','cmp'];
function v9SideHtml(){var h='<div class="v9-sb"><span class="logo">'+V9LOGO+'</span><div><b>'+APP_NAME+'</b><small>학교 전기·통신·소방 공사</small></div><button type="button" class="v9-col" id="v9Col" aria-label="메뉴 접기·펴기">'+v9ico('side')+'</button></div><div class="v9-qk">';
  V9NAV.forEach(function(x,i){if(x[0]==='q')h+='<button type="button" data-v9q="'+i+'" title="'+esc(x[1])+'">'+v9ico(x[2])+'<span>'+esc(x[1])+'</span></button>'});h+='</div><nav class="v9-nv" aria-label="메뉴">';
  V9NAV.forEach(function(x,i){if(x[0]==='h')h+='<div class="v9-nh">'+esc(x[1])+'</div>';else if(x[0]==='t')h+='<button type="button" data-v9t="'+i+'" title="'+esc(x[1])+'" style="--c:'+((ST_C||{})[x[5]]||V9_C[x[3]]||'#2468f2')+'">'+v9ico(x[2])+'<span>'+esc(x[1])+'</span><em data-v9n="'+x[3]+'"></em></button>'});
  return h+'</nav>'+syBtnHtml('v9-sy',1)+'<div class="v9-nh">진행 중 사업</div><div class="v9-pl" id="v9Pl"></div><div class="v9-ft" id="v9Ft"></div>'}
function v9Projs(){var L=(S.projs||[]).slice(),by={},out=[];L.sort(function(a,b){var ka=0,kb=0;try{ka=wjActive(wjSup(a).k)?0:1;kb=wjActive(wjSup(b).k)?0:1}catch(e){}return ka-kb||(b.mt||0)-(a.mt||0)});
  L.forEach(function(p){var k=p.biz||p.id;if(by[k])return;by[k]=1;out.push(p)});return out.slice(0,8)}
function v9SideFill(){var sb=$('v9side');if(!sb)return;var cur=S.cur&&S.cur.p,el=$('v9Pl');if(el){var P=v9Projs();el.innerHTML=P.length?P.map(function(p){var sib=p.biz?(S.projs||[]).filter(function(x){return x.biz===p.biz}):[p],on=sib.some(function(x){return x.id===cur})&&/^(pj|qty|sum|spec|cab|qa|claude|cmp)$/.test(S.tab);
      return '<button type="button" data-v9p="'+esc(p.id)+'"'+(on?' aria-current="true"':'')+'><i>'+sib.map(function(x){return '<s style="background:'+(typeof trC==='function'?trC(x):'#94a3b8')+'"></s>'}).join('')+'</i><span>'+esc(p.bizName||p.name)+'</span></button>'}).join(''):'<div class="v9-emp">사업을 넣으면 여기 바로가기가 생겨요</div>'}
  var t=S.tab;sb.querySelectorAll('[data-v9t]').forEach(function(b){var x=V9NAV[+b.dataset.v9t];b.setAttribute('aria-current',String(v9On(x,t)))});
  var nb=sb.querySelector('[data-v9n="home"]');if(nb){var n=0;try{n=tdMerge(todayItems()).filter(function(x){return x.late}).length}catch(e){}nb.textContent=n?n:'';nb.hidden=!n}
  var ft=$('v9Ft');if(ft)ft.innerHTML='<span>v'+esc(typeof APP_VERSION!=='undefined'?APP_VERSION:'')+'</span>';
  var mn=v9ColK(t);document.body.classList.toggle('v9-mini',mn[1]);var cb=$('v9Col');if(cb){cb.setAttribute('aria-expanded',String(!mn[1]));cb.title=mn[1]?'메뉴 펴기':'메뉴 접기'}}
/* 넓게 보는 화면(도면 등)은 처음에 접어 두고, 펴면 그쪽만 따로 기억한다 → [저장 이름, 접힘] */
function v9ColK(t){var q=V9_MINI.indexOf(t)>=0,k=q?'ed-v9colq':'ed-v9col',v=localStorage.getItem(k);return [k,q?v!=='0':v==='1']}
function v9Side(){if($('v9side'))return;var a=document.createElement('aside');a.id='v9side';a.className='v9-side';a.innerHTML=v9SideHtml();document.body.appendChild(a);document.body.classList.add('v9-hasside');
  a.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
    if(d.v9q!=null)V9NAV[+d.v9q][3]();else if(d.v9t!=null){v9Go(V9NAV[+d.v9t]);window.scrollTo(0,0)}else if(d.v9p)v7go(d.v9p);else if(b.id==='v9Col'){var c=v9ColK(S.tab);try{localStorage.setItem(c[0],c[1]?'0':'1')}catch(x){}v9SideFill();if(S.tab==='qty')setTimeout(function(){resize();if(S.segs.length)fitView();draw()},220)}});v9SideFill()}
var _setTab90=setTab;setTab=function(){var r=_setTab90.apply(this,arguments);try{v9SideFill()}catch(e){}return r};
var _psave90=PDB.save;PDB.save=function(){var r=_psave90.apply(this,arguments);try{setTimeout(v9SideFill,50)}catch(e){}return r};
/* 머리 로고·이름 */
(function(){var b=document.querySelector('header.top .brand');if(b){var l=b.querySelector('.logo');if(l)l.innerHTML=V9LOGO;var h=b.querySelector('h1');if(h)h.textContent=APP_NAME}
  if(!/[?&]win=/.test(location.search))v9Side()})();
setTimeout(function(){try{Object.assign(window.__app||{},{v9SideFill:v9SideFill,APP_NAME:APP_NAME})}catch(e){}},0);

