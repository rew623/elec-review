/* ===================== v11.8 현장 지도: 지도 앱처럼 =====================
   · 찾기(mpSr): 누르면 최근 찾은 곳·즐겨찾기·급한 현장, 적으면 학교(초성 ㅂㄱㅊ)·사업·업체·동네
   · 아래 시트: 조금·반·크게 3단계, 내용을 잡고 밀어도 움직임(크게일 때만 안쪽이 스크롤), 휙 밀면 한 단계. 지도 단추는 시트를 따라 오르내리고, 지도 가운데는 시트를 뺀 자리 기준(mpIn)
   · 표시: 멀리서는 점, 가까이서는 배지, 이름표는 겹치면 덜 급한 것을 숨김(mpTidy). 사진은 가까운 것끼리 묶어 장수로
   · 내 위치: 누르면 따라다님(watchPosition — 지도 화면에 있을 때만), 300m 안에 학교가 있으면 '지금 여기'
   · 길찾기(mpNav): 카카오맵·네이버지도·티맵 중 쓰는 앱으로(이 기기 ed-wj-nav). 거리 재기(mpMs)
   · 즐겨찾기·최근: ed-wjx {fav:{id:때},rec:[{id,t}]} 동기화 */
var MP={fl:false,ms:null,srt:'',wid:null};
function mpLS(){try{return Object.assign({fav:{},rec:[]},JSON.parse(ls('ed-wjx')||'{}'))}catch(e){return {fav:{},rec:[]}}}
function mpFav(id){var L=mpLS();if(L.fav[id])delete L.fav[id];else L.fav[id]=Date.now();ls('ed-wjx',JSON.stringify(L));return !!L.fav[id]}
function mpRec(id){var L=mpLS();L.rec=[{id:id,t:Date.now()}].concat(L.rec.filter(function(x){return x.id!==id})).slice(0,10);ls('ed-wjx',JSON.stringify(L))}
/* 초성: 가 → ㄱ */
var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
function choOf(s){return String(s||'').replace(/[가-힣]/g,function(c){return CHO[Math.floor((c.charCodeAt(0)-44032)/588)]})}
/* 낱말 찾기: 띄어쓰기 무시, 초성만 적으면 초성으로 */
function choHit(t,q){t=String(t||'').replace(/\s/g,'').toLowerCase();q=String(q||'').replace(/\s/g,'').toLowerCase();if(!q)return true;return t.indexOf(q)>=0||(/^[ㄱ-ㅎ]+$/.test(q)&&choOf(t).indexOf(q)>=0)}
function mpDist(r){if(!WJ.me)return null;return geoDist(WJ.me,{lat:r.lat,lng:r.lng})}
function mpKm(d){return d==null?'':d<950?Math.round(d/10)*10+'m':(d/1000).toFixed(d<9950?1:0)+'km'}
function mpPhone(){return innerWidth<=700}

/* ---------- 화면 뼈대 ---------- */
var wjfHtml=function(){return '<div id="wjMap" class="wj-map wjf-map"><div class="wj-load">지도를 불러오는 중…</div></div>'+
  '<div class="wjf-top"><div class="wjf-bar"><button type="button" class="wjf-b" id="wjBack" aria-label="뒤로">'+wjfIco('back')+'</button><label class="wjf-q">'+wjfIco('search')+'<input type="search" id="wjQ" placeholder="학교·공사·업체 찾기" autocomplete="off" enterkeyhint="search" aria-label="학교·공사·업체 찾기"><button type="button" id="wjQx" aria-label="지우기" hidden>'+wjfIco('x')+'</button></label></div>'+
  '<div class="wjf-qr" id="wjQr" hidden></div><div class="wjf-chips" id="wjCh"></div></div>'+
  '<div class="wjf-fab"><button type="button" class="wjf-b" id="wjLy" aria-label="지도 종류·도구">'+wjfIco('layers')+'</button><button type="button" class="wjf-b" id="wjMeB" aria-label="내 위치">'+wjfIco('me')+'</button></div>'+
  '<div class="wjf-lay" id="wjLyM" hidden></div><div class="mp-ms" id="mpMs" hidden></div>'+
  '<div id="wjNote" class="wj-note wjf-note" hidden></div><div class="wjf-bc" id="wjBc" hidden></div>'+
  '<section class="wjs" id="wjPn" data-st="peek" aria-label="학교·현장 정보"><div class="wjs-hd" id="wjPnH"><span class="wjs-grip"></span><div id="wjPnHd"></div></div><div class="wjs-c" id="wjPnC"></div></section>'};
var wjfChips=function(){try{WJ.dfN=dfMapN()}catch(e){WJ.dfN={}}/* 이번 반기에 하자검사할 학교 */var X=wjSites(),md=wjMode(),nb=X.sites.filter(function(s){return wjActive(wjSiteSt(s).k)}).length,nf=Object.keys(mpLS().fav).length;
  var h=[['all','전체 학교',''],['mine','내 현장',X.sites.length],['build','공사 중',nb],['fav','★',nf]].filter(function(c){return c[0]==='all'||c[2]||md===c[0]}).map(function(c){return '<button type="button" class="wjf-chip" data-wjmd="'+c[0]+'" aria-pressed="'+(md===c[0])+'">'+c[1]+(c[2]?' <b>'+c[2]+'</b>':'')+'</button>'}).join('');
  h+='<button type="button" class="wjf-chip" id="wjPhB" aria-pressed="'+(WJ.ph==='all')+'">'+wjfIco('cam')+'사진</button>';if((WJ.dfN&&Object.keys(WJ.dfN).length)||md==='df')h+='<button type="button" class="wjf-chip" data-wjmd="df" aria-pressed="'+(md==='df')+'">하자검사 <b>'+Object.keys(WJ.dfN||{}).length+'</b></button>';
  ['초','중','고'].forEach(function(k){h+='<button type="button" class="wjf-chip k" data-wjkd="'+k+'" aria-pressed="'+(WJ.kd===k)+'" style="--k:'+WJ_K[k]+'"><i></i>'+k+'</button>'});var c=$('wjCh');if(c)c.innerHTML=h};
var wjChips=function(){wjfChips();var mb=$('wjMeB');if(mb){mb.classList.toggle('on',!!WJ.me);mb.classList.toggle('fl',MP.fl)}};
function mpLayHtml(){var o=mpOpt();return '<div class="mp-lg">'+WJF_BM.map(function(x){return '<button type="button" data-wjbm="'+x[0]+'" aria-pressed="'+(WJ.bm===x[0])+'"><i class="bm-'+x[0]+'"></i>'+x[1]+'</button>'}).join('')+'</div><button type="button" class="mp-lt" data-mpo="nm" aria-pressed="'+!!o.nm+'">학교 이름 모두 보기<i></i></button><button type="button" class="mp-lt" data-mpo="stu" aria-pressed="'+!!o.stu+'">학생 수 보기<i></i></button><button type="button" class="mp-lr" data-mpt="ms">'+ico('ruler')+'거리 재기</button><button type="button" class="mp-lr" data-mpt="set">'+ico('dots')+'지도 설정·학교 자료</button>'}
function mpOpt(){try{return Object.assign({stu:1},JSON.parse(ls('ed-wj-opt')||'{}'))}catch(e){return {stu:1}}}

/* ---------- 지도 엔진 더하기: 픽셀 자리·멈춤·보이는 가운데·선 ---------- */
var _wjMapMake118=wjMapMake;wjMapMake=async function(el){var A=await _wjMapMake118.apply(this,arguments),m=A.map,Lf=A.kind==='leaflet'?await wjLib():null;
  if(A.kind==='kakao'){var K=kakao.maps,LL=function(a,b){return new K.LatLng(a,b)};
    A.pt=function(a,b){var p=m.getProjection().containerPointFromCoords(LL(a,b));return {x:p.x,y:p.y}};A.idle=function(cb){K.event.addListener(m,'idle',cb)};A.drag=function(cb){K.event.addListener(m,'dragstart',cb)};A.tap=function(cb){K.event.addListener(m,'click',function(e){cb(e.latLng.getLat(),e.latLng.getLng())})};
    A.fitIn=function(P,q){var b=new K.LatLngBounds();P.forEach(function(p){b.extend(LL(p[0],p[1]))});m.setBounds(b,q[0],q[1],q[2],q[3]);if(A.zoom()>16)m.setLevel(4)};
    A.go=function(a,b,z,dy,soft){if(z&&Math.abs(A.zoom()-z)>.5)m.setLevel(wjLv(z));if(!soft)m.setCenter(LL(a,b));var pr=m.getProjection(),c=pr.containerPointFromCoords(LL(a,b)),t=pr.coordsFromContainerPoint(new K.Point(c.x,c.y+dy));if(soft)m.panTo(t);else m.setCenter(t)};
    A.line=function(P){var l=new K.Polyline({path:P.map(function(p){return LL(p[0],p[1])}),strokeWeight:4,strokeColor:'#FF3B5C',strokeOpacity:.95,zIndex:8});l.setMap(m);return {rm:function(){l.setMap(null)}}}}
  else{A.pt=function(a,b){var p=m.latLngToContainerPoint([a,b]);return {x:p.x,y:p.y}};A.idle=function(cb){m.on('moveend zoomend',cb)};A.drag=function(cb){m.on('dragstart',cb)};A.tap=function(cb){m.on('click',function(e){cb(e.latlng.lat,e.latlng.lng)})};
    A.fitIn=function(P,q){m.fitBounds(P,{paddingTopLeft:[q[3],q[0]],paddingBottomRight:[q[1],q[2]],maxZoom:16,animate:false})};
    A.go=function(a,b,z,dy,soft){z=z||m.getZoom();var p=m.project([a,b],z);p.y+=dy;var t=m.unproject(p,z);if(soft&&z===m.getZoom())m.panTo(t,{duration:.35});else m.setView(t,z,{animate:!!soft})};
    A.line=function(P){var l=Lf.polyline(P,{color:'#FF3B5C',weight:4}).addTo(m);return {rm:function(){m.removeLayer(l)}}}}
  var T=0,tidy=function(){clearTimeout(T);T=setTimeout(mpTidy,70)};A.idle(tidy);A.onZoom(tidy);A.drag(function(){if(MP.fl){MP.fl=false;wjChips()}var q=$('wjQ');if(q&&document.activeElement===q)q.blur();mpSrX()});A.tap(function(a,b){if(MP.ms)mpMsAdd(a,b);else{var y=$('wjLyM');if(y)y.hidden=true}});return A};
/* 시트·찾기 막대를 뺀 보이는 자리 [위,오른,아래,왼] */
function mpIn(){var H=($('wjMap')||{}).clientHeight||600,pn=$('wjPn'),w=wjfWide();return [116,w&&pn&&WJ.sel?60:56,w?40:Math.min(H*.6,(pn?mpH(pn.dataset.st):0))+24,24]}
function mpGo(a,b,z,soft){if(!WJ.A)return;var q=mpIn();WJ.A.go(a,b,z,(q[2]-q[0])/2,soft)}
function mpFit(){var A=WJ.A;if(!A)return;var X=wjSites(),md=wjMode(),P=X.sites.filter(function(s){return md!=='build'||wjActive(wjSiteSt(s).k)}).map(function(s){return [s.r.lat,s.r.lng]});if(md==='fav')P=Object.keys(mpLS().fav).map(wjFind).filter(Boolean).map(function(r){return [r.lat,r.lng]});if(!P.length)P=(WJ.rows||[]).map(function(r){return [r.lat,r.lng]});if(P.length===1)mpGo(P[0][0],P[0][1],16);else if(P.length)A.fitIn(P,mpIn())}

/* ---------- 아래 시트 ---------- */
function mpNavH(){var t=$('tabs2');if(!t||!mpPhone()||getComputedStyle(t).display==='none')return 0;return Math.max(0,innerHeight-t.offsetTop)}
function mpH(st){var box=$('v-map'),H=box?box.clientHeight:600,hd=$('wjPnH'),n=mpNavH();return Math.round(st==='peek'?Math.min(H*.5,(hd?hd.offsetHeight:80)+n):st==='full'?H-Math.max(66,((document.querySelector('.wjf-bar')||{}).offsetHeight||46)+24):Math.max(H*.52,n+260))}
var wjsSet=function(st){var pn=$('wjPn'),box=$('v-map');if(!pn||!box)return;pn.dataset.st=st;box.dataset.st=st;if(wjfWide()){pn.style.height='';box.style.setProperty('--sh','0px');return}var h=mpH(st);pn.style.height=h+'px';box.style.setProperty('--sh',h+'px');box.style.setProperty('--nv',mpNavH()+'px');if(st!=='full'&&$('wjPnC'))$('wjPnC').scrollTop=0;wjBcPos()};
var wjsBind=function(){var pn=$('wjPn'),hd=$('wjPnH'),c=$('wjPnC'),box=$('v-map');if(!pn||pn.dataset.b)return;pn.dataset.b='1';var g=null,ORD=['peek','half','full'];
  var beg=function(y,inC){g={y0:y,h0:pn.offsetHeight,y:y,t:performance.now(),v:0,mv:false,inC:inC}},mv=function(y){var n=performance.now(),dt=Math.max(1,n-g.t);g.v=.6*g.v+.4*((y-g.y)/dt);g.y=y;g.t=n;if(!g.mv&&Math.abs(y-g.y0)>5){g.mv=true;pn.classList.add('drag');box.classList.add('mp-dr')}if(g.mv){var h=Math.max(70,Math.min(mpH('full'),g.h0-(y-g.y0)));pn.style.height=h+'px';box.style.setProperty('--sh',h+'px')}},
    end=function(){if(!g)return;var G=g;g=null;pn.classList.remove('drag');box.classList.remove('mp-dr');var st=pn.dataset.st,i=ORD.indexOf(st);if(!G.mv){if(!G.inC)wjsSet(st==='peek'?'half':st==='half'?'full':'half');return}
      var h=pn.offsetHeight,to;if(Math.abs(G.v)>.45){var L=ORD.filter(function(k){return G.v<0?mpH(k)>h-4:mpH(k)<h+4});to=G.v<0?L[0]||'full':L[L.length-1]||'peek'}else to=ORD.slice().sort(function(a,b){return Math.abs(mpH(a)-h)-Math.abs(mpH(b)-h)})[0];wjsSet(to)};
  hd.addEventListener('pointerdown',function(e){if(wjfWide()||e.target.closest('button,a,input'))return;beg(e.clientY,false);try{hd.setPointerCapture(e.pointerId)}catch(_){}});hd.addEventListener('pointermove',function(e){if(g&&!g.inC)mv(e.clientY)});hd.addEventListener('pointerup',end);hd.addEventListener('pointercancel',end);
  /* 안쪽을 잡고 밀기: 크게가 아니면 시트가 움직이고, 크게일 때 맨 위에서 내리면 시트가 내려간다. 옆으로 미는 것(칩 줄)은 그대로 */
  var ts=null;c.addEventListener('touchstart',function(e){ts=null;if(wjfWide()||e.touches.length>1||e.target.closest('input,textarea,select'))return;ts={x:e.touches[0].clientX,y:e.touches[0].clientY,ok:null}},{passive:true});
  c.addEventListener('touchmove',function(e){if(!ts)return;var x=e.touches[0].clientX,y=e.touches[0].clientY,dy=y-ts.y;if(ts.ok===null){if(Math.abs(dy)<5&&Math.abs(x-ts.x)<5)return;ts.ok=Math.abs(dy)>Math.abs(x-ts.x)&&(pn.dataset.st!=='full'||(dy>0&&c.scrollTop<=0));if(ts.ok)beg(y,true)}if(ts.ok&&g){e.preventDefault();mv(y)}},{passive:false});
  c.addEventListener('touchend',function(){if(ts&&ts.ok)end();ts=null});c.addEventListener('touchcancel',function(){if(ts&&ts.ok)end();ts=null});
  c.addEventListener('wheel',function(){if(!wjfWide()&&pn.dataset.st!=='full')wjsSet('full')},{passive:true});
  addEventListener('resize',function(){if(S.tab==='map')wjsSet(pn.dataset.st||'peek')})};

/* ---------- 첫 시트: 감독할 현장 ---------- */
function mpRows(){var X=wjSites();var A=X.sites.map(function(s){return {s:s,ss:wjSiteSt(s),d:mpDist(s.r)}});var by=MP.srt||(WJ.me?'near':'hot');A.sort(by==='near'&&WJ.me?function(a,b){return a.d-b.d}:by==='nm'?function(a,b){return a.s.r.name.localeCompare(b.s.r.name)}:function(a,b){return WJ_ORD.indexOf(a.ss.k)-WJ_ORD.indexOf(b.ss.k)||(b.ss.od||0)-(a.ss.od||0)});return A}
function mpHere(){if(!WJ.me)return null;var b=null,d=300;(WJ.rows||[]).forEach(function(r){var x=mpDist(r);if(x<d){d=x;b=r}});return b}
var wjfHome=function(){var hd=$('wjPnHd'),c=$('wjPnC');if(!hd||!c)return;var X=wjSites(),A=mpRows(),ac=A.filter(function(x){return wjActive(x.ss.k)}).length,od=A.reduce(function(n,x){return n+(x.ss.od||0)},0),hr=mpHere(),T=tripLS()||{pids:[]},inT={};(T.pids||[]).forEach(function(i){inT[i]=1});var by=MP.srt||(WJ.me?'near':'hot');
  hd.innerHTML='<div class="wjs-h"><div class="wjs-ht"><b>감독할 현장 '+X.sites.length+'곳</b><span class="wjs-hs">'+(ac?'공사 중 '+ac:'학교를 누르면 정보·공사·사진')+(od?' · <em>기한 지난 지적 '+od+'</em>':'')+'</span></div>'+(hr?'<button type="button" class="mp-here" data-wjf="'+esc(hr.id)+'"><small>지금 여기</small>'+esc(wjShort(hr.name))+' ›</button>':'')+'</div>';
  var tr=wjTripHtml();c.innerHTML='<div id="wjSum"></div><div id="wjTrip">'+(/wj-trip mini/.test(tr)?'':tr)+'</div>'+(A.length?'<div class="mp-srt">'+[['hot','급한 순'],['near','가까운 순'],['nm','이름 순']].map(function(x){return '<button type="button" data-mps="'+x[0]+'" aria-pressed="'+(by===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>':'')+
    '<div id="wjList" class="mp-l">'+(A.map(function(x){var r=x.s.r,ss=x.ss,ids=ss.T.map(function(u){return u.p.id}),on=ids.some(function(i){return inT[i]}),n=sitePhotos(siteSibs(x.s)).length;
      return '<div class="mp-li" style="--st:'+WJ_SS[ss.k][1]+';--k:'+(WJ_K[wjKind(r)]||'#64748b')+'"><button type="button" class="mp-lm" data-wjf="'+esc(r.id)+'"><i>'+wjKindL(r)+'</i><span><b>'+esc(wjShort(r.name))+'</b><small><u>'+WJ_SS[ss.k][0]+'</u>'+esc([ss.T.map(function(u){return u.p.trade}).filter(Boolean).join('·'),ss.lab||'',n?'사진 '+n:'',x.d!=null?mpKm(x.d):''].filter(Boolean).join(' · '))+(ss.io?' · <em>지적 '+ss.io+'</em>':'')+'</small></span></button><button type="button" class="mp-ad" data-wjtrip="'+esc(ids.join(','))+'" aria-pressed="'+on+'" aria-label="출장에 담기">'+(on?'✓':'+')+'<small>출장</small></button></div>'}).join('')||'<div class="wjs-empty">내 사업이 아직 없어요. 학교를 눌러 학교 정보는 볼 수 있어요.</div>')+'</div>'+
    (X.noM.length?'<div class="wjs-sec">학교를 못 찾은 사업 <small>'+X.noM.length+'건</small></div>'+X.noM.slice(0,20).map(function(p){return '<div class="mp-nm"><span>'+esc(p.bizName||p.name)+'</span><button type="button" class="v7-btn s" data-wjln="'+esc(p.id)+'">학교 고르기</button></div>'}).join(''):'')+
    (SM.on?'':'<details class="mp-more"><summary>학교 자료 · 나라장터 공고</summary><div id="wjfSnBox">'+wjfSnHtml()+'</div><div class="wjs-sec">나라장터 · 원주 공사 공고</div><div id="wjBid">'+wjBidHtml()+'</div></details>');wjThFill()};
var wjRefresh=function(){if(!$('wjPnHd'))return;wjChips();wjMarks();if(!WJ.sel)wjfHome();else{var r=wjFind(WJ.sel),D=(WJ.snC||{})[WJ.sel];if(r&&D){mpHead(r,D);var c=$('wjPnC'),y=c.scrollTop;c.innerHTML=wjTabHtml(r,D);c.scrollTop=y;wjThFill()}}};

/* ---------- 학교 창 ---------- */
function mpHead(r,D){var site=siteById(r.id),ss=site?wjSiteSt(site):null,fav=!!mpLS().fav[r.id],d=mpDist(r),ph=site?sitePhotos(siteSibs(site)).length:0,tel='';if(ss)ss.T.some(function(u){var v=(u.p.plan||{}).vendorInfo;if(v){var q=(v.ppl||[])[0];tel=(q&&(q.mobile||q.tel))||v.tel||'';return !!tel}});
  var ids=ss?ss.T.map(function(u){return u.p.id}):[],T=tripLS()||{pids:[]},on=ids.some(function(i){return (T.pids||[]).indexOf(i)>=0}),ac=function(a,i,t,p){return '<button type="button" class="mp-a'+(p?' p':'')+'" '+a+'>'+ico(i)+'<span>'+t+'</span></button>'};
  $('wjPnHd').innerHTML='<div class="wjs-h"><div class="wjs-k" style="--k:'+(WJ_K[wjKind(r)]||WJ_K['기타'])+'">'+wjKindL(r)+'</div><div class="wjs-ht"><b>'+esc(r.name)+'</b><small>'+esc([wjDong(r),d!=null?mpKm(d):'',r.est].filter(Boolean).join(' · '))+(ss?' · <u style="color:'+WJ_SS[ss.k][1]+'">'+esc(ss.lab||WJ_SS[ss.k][0])+'</u>':'')+'</small></div><button type="button" class="wjs-x mp-fv" data-mpfav="'+esc(r.id)+'" aria-pressed="'+fav+'" aria-label="즐겨찾기">'+(fav?'★':'☆')+'</button><button type="button" class="wjs-x" id="wjPnX" aria-label="닫기">'+wjfIco('x')+'</button></div>'+
    '<div class="mp-as">'+ac('data-mpnav="'+esc(r.id)+'"','nav','길찾기',1)+(site?ac('data-wjcam="'+esc(ids[0])+'"','camera','찍기')+ac('data-mpis="'+esc(r.id)+'"','flag','지적'):'')+(tel?'<a class="mp-a" href="tel:'+esc(tel.replace(/[^\d+]/g,''))+'">'+ico('tel')+'<span>업체 전화</span></a>':'')+ac('data-mprv="'+esc(r.id)+'"','eye','로드뷰')+(site?ac('data-wjtrip="'+esc(ids.join(','))+'" aria-pressed="'+on+'"','pin',on?'출장 담김':'출장 담기')+ac('data-wjgo="'+esc(ids[0])+'"','folder','사업 열기'):'')+ac('data-mpshare="'+esc(r.id)+'"','share','공유')+'</div>'+
    '<div class="wjs-tabs" role="tablist">'+WJT.map(function(t){var n=t[0]==='con'?(ss?ss.T.length:0):t[0]==='ph'?ph:t[0]==='bld'&&D?D.B.length:0;return '<button type="button" role="tab" data-wjt="'+t[0]+'" aria-selected="'+(WJ.tab===t[0])+'">'+t[1]+(n?' <em>'+n+'</em>':'')+'</button>'}).join('')+'</div>';
  $('wjPnX').addEventListener('click',function(){wjPanelClose()})}
WJT=[['sum','한눈에'],['con','공사'],['ph','사진'],['bld','건물']];
var wjPanel=async function(id,tab){var r=wjFind(id),A=WJ.A;if(!r)return;if(A)A.close();wjBcClose();mpSrX();var first=WJ.sel!==id;WJ.sel=id;if(tab)WJ.tab=tab;else if(first){WJ.tab='sum';PF.f.mp={};PF.n.mp=1;PF.o.mp=null}
  var pn=$('wjPn');if(!pn){setTab('map');return}document.body.classList.add('wj-pn-on');
  if(first)mpRec(id);if(S.m3dClose!==wjPanelClose){WJ.pnPrev=S.m3dClose;S.m3dClose=wjPanelClose}
  mpHead(r,(WJ.snC||{})[id]);if(first){$('wjPnC').innerHTML='<div class="mp-sk"><i></i><i></i><i></i></div>';if(pn.dataset.st!=='full')wjsSet('half');if(A){if(wjfWide())setTimeout(function(){try{A.resize()}catch(e){}},30);mpGo(r.lat,r.lng,Math.max(A.zoom?A.zoom():16,17))}wjMarks()}
  var D=await wjSchool(r);await siLoad();if(WJ.sel!==id)return;
  if(first)wjDrawSchool(r,D);mpHead(r,D);$('wjPnC').innerHTML=wjTabHtml(r,D);if(first||tab)$('wjPnC').scrollTop=0;wjThFill()};
var wjPanelClose=function(){wjBcClose();WJ.sel=null;document.body.classList.remove('wj-pn-on');(WJ.selB||[]).forEach(function(h){h.rm()});WJ.selB=[];if(S.m3dClose===wjPanelClose)S.m3dClose=WJ.pnPrev||null;if(WJ.A){WJ.A.close();wjMarks()}wjfHome();wjsSet('peek');if(wjfWide()&&WJ.A)setTimeout(function(){try{WJ.A.resize()}catch(e){}},30)};
/* 통합정보망 자료가 없을 때 안내는 맨 아래 한 줄로 접어 둔다 */
var wjNoSnHtml=function(){return ''};
function mpNoSn(){return SN.d?'':'<details class="wjs-nosn"><summary>건물 내진·구조·공사 이력도 보려면</summary><div><small>통합정보망 자료가 이 기기에 없어 건물 모양만 보여요. PC에서 넣었다면 드라이브에서 받고, 아니면 사업노트 백업(.saeop)이나 통합정보망 지도 묶음(GW_TSX zip)을 넣어 주세요.</small><span>'+(syncOn()?'<button type="button" class="v7-btn s p" data-sndl="1">드라이브에서 받기</button> ':'')+'<button type="button" class="v7-btn s" data-snimp="1">파일 넣기</button></span></div></details>'}
var _wjTabBld118=wjTabBld;wjTabBld=function(){return _wjTabBld118.apply(this,arguments)+mpNoSn()};
/* 한눈에: 위 단추 줄과 겹치는 옛 단추 묶음은 뺀다 */
var _wjTabSum118=wjTabSum;wjTabSum=function(r,D){return _wjTabSum118.apply(this,arguments).replace(/<div class="wjs-act">(?:(?!<\/div>)[\s\S])*학교알리미<\/a><\/div>/,'<div class="wjs-act"><a class="v7-btn s" target="_blank" rel="noopener" href="https://www.schoolinfo.go.kr/ei/ss/Pneiss_a01_l0.do?SEARCH_KIND=&SEARCH_SCHUL_NM='+encodeURIComponent(r.name)+'">학교알리미에서 보기</a></div>')+mpNoSn()};
/* 사진: 언제·어디·무엇으로 좁혀 찾기 + 기록·지적 */
var wjTabPh=function(r,D){var site=siteById(r.id);if(!site)return '<div class="wjs-empty">내 사업이 있는 학교만 사진·기록이 모여요.</div>';var sib=siteSibs(site),h=pfHtml('mp');
  var Lg=[];sib.forEach(function(p){wjLogs(p).forEach(function(l){Lg.push({l:l,p:p})})});Lg.sort(function(a,b){return String(b.l.date||'').localeCompare(String(a.l.date||''))||(b.l.ts||0)-(a.l.ts||0)});
  var I=[];sib.forEach(function(p){issOpen(p).forEach(function(i){I.push({i:i,p:p})})});if(I.length)h+='<div class="wjs-sec">미조치 지적 <small>'+I.length+'건</small></div>'+I.slice(0,8).map(function(o){return '<button type="button" class="wjs-lg is" data-wjis="'+esc(o.p.id)+'"><small>'+esc(o.p.trade||'')+(o.i.due?' · 기한 '+esc(o.i.due.slice(5).replace('-','.')):'')+'</small><span>'+esc((o.i.loc?o.i.loc+' · ':'')+o.i.txt)+'</span></button>'}).join('');
  h+='<div class="wjs-sec">기록 <small>'+Lg.length+'건</small></div><div class="wj-qlog"><input type="text" data-wjql="'+esc(sib[0].id)+'" placeholder="한 줄 기록 (예: 3층 배관 검측 완료)" autocomplete="off"><button type="button" class="v7-btn s" data-wjqls="'+esc(sib[0].id)+'">남기기</button></div>'+Lg.slice(0,12).map(function(o){var l=o.l;return '<div class="wjs-lg"><small>'+esc(String(l.date||'').slice(2).replace(/-/g,'.'))+' · '+esc(o.p.trade||'')+' '+esc(l.kind||'')+'</small><span>'+esc(l.title||l.t||String(l.memo||'').slice(0,80))+'</span></div>'}).join('');return h};

/* ---------- 표시: 겹치면 정리 ---------- */
var wjMarks=function(){var A=WJ.A;if(!A)return;(WJ.mk||[]).forEach(function(h){h.rm()});WJ.mk=[];var X=wjSites(),by={},md=wjMode(),fav=mpLS().fav,o=mpOpt();X.sites.forEach(function(s){by[s.r.id]=s});WJ.byId={};MP.mk=[];var el=$('wjMap');if(el)el.classList.toggle('nmall',!!o.nm);
  (WJ.rows||[]).forEach(function(r){var s=by[r.id],ss=s?wjSiteSt(s):null,k=wjKind(r),sel=WJ.sel===r.id;if(!sel){if(md==='df'){if(!(WJ.dfN||{})[r.id])return}else if(md==='fav'){if(!fav[r.id])return}else if(md!=='all'&&!s)return;if(md==='build'&&!wjActive(ss.k))return;if(WJ.kd&&k!==WJ.kd&&(!s||md==='all'))return}var c=WJ_K[k]||WJ_K['기타'],st=o.stu?siOf(r):null;
    var n=document.createElement('div');n.className='wj-mk'+(sel?' ms':s?' mm':'');
    n.innerHTML='<button type="button" class="wj-sbg'+(s?' mine':'')+(sel?' sel':'')+(fav[r.id]?' fv':'')+'" style="--k:'+c+(ss?';--st:'+WJ_SS[ss.k][1]:'')+'" aria-label="'+esc(r.name)+'"><b>'+wjKindL(r)+'</b></button><span class="wj-lb'+(s||sel||fav[r.id]?'':' o')+'">'+esc(wjShort(r.name))+(s&&ss&&ss.lab?' <em class="st" style="color:'+WJ_SS[ss.k][1]+'">'+esc(ss.lab)+'</em>':st?' <em>'+st.stu.toLocaleString()+'명</em>':'')+(ss&&ss.io?' <em class="is">지적 '+ss.io+'</em>':'')+(md==='df'?' <em class="is">하자검사 '+WJ.dfN[r.id]+'</em>':'')+'</span>';
    n.addEventListener('click',function(e){e.stopPropagation();if(MP.ms)return;wjPanel(r.id)});WJ.byId[r.id]=1;WJ.mk.push(A.dot(r.lat,r.lng,n));MP.mk.push({r:r,n:n,p:sel?-9:ss?WJ_ORD.indexOf(ss.k):fav[r.id]?20:50,mine:!!s})});
  if(WJ.me){var me=document.createElement('div');me.className='wj-mk me';me.innerHTML='<span class="wj-me"></span>';WJ.mk.push(A.dot(WJ.me.lat,WJ.me.lng,me))}
  try{wjCons();wjPhMarks()}catch(e){}setTimeout(mpTidy,30)};
function mpTidy(){var A=WJ.A,el=$('wjMap');if(!A||!A.pt||!el||!el.offsetWidth)return;var W=el.clientWidth,H=el.clientHeight,B=[],M=(MP.mk||[]).slice().sort(function(a,b){return a.p-b.p}),z=A.zoom(),far=z<13,nmall=el.classList.contains('nmall'),hit=function(x,y,w,h){if(x<2||x+w>W-2)return true;for(var i=0;i<B.length;i++){var q=B[i];if(x<q[0]+q[2]&&q[0]<x+w&&y<q[1]+q[3]&&q[1]<y+h)return true}return false};
  try{M.forEach(function(m){var p=A.pt(m.r.lat,m.r.lng);m.x=p.x;m.y=p.y;m.on=p.x>-40&&p.y>-40&&p.x<W+40&&p.y<H+40;if(m.on){var s=m.mine?17:far?6:12;B.push([p.x-s,p.y-s,s*2,s*2])}})}catch(e){return}
  M.forEach(function(m){if(!m.on)return;var lb=m.n.lastChild,want=m.p<30||nmall||z>=15;if(!want){lb.classList.add('nl');return}lb.classList.remove('nl','lf');var w=lb.offsetWidth,h=lb.offsetHeight||22,off=m.mine?20:15,x=m.x+off,y=m.y-h/2;
    var C=[['',x,y]];if(m.p<30)C.push(['lf',m.x-off-w,y],['dn',m.x-w/2,m.y+(m.mine?21:14)],['up',m.x-w/2,m.y-(m.mine?21:14)-h]);lb.classList.remove('dn','up');for(var i=0;i<C.length;i++)if(!hit(C[i][1],C[i][2],w,h)){if(C[i][0])lb.classList.add(C[i][0]);B.push([C[i][1],C[i][2],w,h]);return}if(m.p>=0)lb.classList.add('nl')})}
/* 사진: 화면에서 가까운 것끼리 묶음 */
var wjPhMarks=function(){var A=WJ.A;(WJ.pm||[]).forEach(function(h){h.rm()});WJ.pm=[];if(!A||!WJ.ph)return [];var ps=[];wjSites().sites.forEach(function(s){if(WJ.ph!=='all'&&s.r.id!==WJ.ph)return;ps=ps.concat(siteSibs(s))});
  var L=sitePhotos(ps).filter(function(m){return m.geo});if(WJ.ph!=='all'&&WJ.sel===WJ.ph)L=pfRun(L,pfF('mp'));var C=[];if(A.pt)try{L.forEach(function(m){var p=A.pt(m.geo.lat,m.geo.lng),c=null;for(var i=0;i<C.length;i++)if(Math.abs(C[i].x-p.x)<44&&Math.abs(C[i].y-p.y)<44){c=C[i];break}if(c)c.L.push(m);else C.push({x:p.x,y:p.y,L:[m]})})}catch(e){}
  C.slice(0,120).forEach(function(c){var m=c.L[0],n=document.createElement('div');n.className='wj-mk ph';n.innerHTML='<button type="button" class="wj-pd" aria-label="사진 '+c.L.length+'장">'+(m.th?'<img alt="" src="'+m.th+'">':ico('camera'))+'</button>'+(c.L.length>1?'<em class="mp-pn">'+c.L.length+'</em>':'');n.addEventListener('click',function(e){e.stopPropagation();if(c.L.length===1){PHV.L=L.map(function(x){return x.id});phView(m.id)}else mpPhs(c.L)});WJ.pm.push(A.dot(m.geo.lat,m.geo.lng,n))});MP.pz=A.zoom();return L};
function mpPhs(L){var ov=budSheet('<div class="es-head"><span class="es-ic">'+ico('camera')+'</span><div><b>이 자리 사진 '+L.length+'장</b><div class="mini">'+esc(Array.from(new Set(L.map(function(m){return m.loc}).filter(Boolean))).slice(0,4).join(' · '))+'</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div>'+pfGrid(L,200));wjThFill();return ov}

/* ---------- 내 위치 ---------- */
var wjMe=function(){if(!navigator.geolocation){toast('이 기기는 위치를 못 받아요.');return}if(MP.fl){MP.fl=false;wjChips();return}MP.fl=true;wjChips();if(WJ.me)mpGo(WJ.me.lat,WJ.me.lng,15,true);
  if(MP.wid!=null)return;var n=0;MP.wid=navigator.geolocation.watchPosition(function(g){var o=WJ.me;WJ.me={lat:g.coords.latitude,lng:g.coords.longitude,ac:g.coords.accuracy};var mv=!o||geoDist(o,WJ.me)>8;if(!n++){if(!MP.srt)MP.srt='near';wjRefresh();mpGo(WJ.me.lat,WJ.me.lng,15);return}if(!mv)return;wjMarks();if(!WJ.sel)wjfHome();if(MP.fl)mpGo(WJ.me.lat,WJ.me.lng,0,true)},function(e){MP.fl=false;mpUnwatch();wjChips();if(!WJ.me)toast(e&&e.code===1?'위치 권한이 꺼져 있어요 — 주소창 자물쇠 › 권한에서 위치를 켜 주세요.':'위치를 못 받았어요. 밖에서 다시 눌러 보세요.',4500)},{enableHighAccuracy:true,timeout:15000,maximumAge:15000})};
function mpUnwatch(){if(MP.wid!=null){navigator.geolocation.clearWatch(MP.wid);MP.wid=null}MP.fl=false}
/* 허락해 둔 기기는 물어보지 않고 내 위치를 안다 */
async function mpMeQ(){try{if(WJ.me||!navigator.permissions||!navigator.geolocation)return WJ.me||null;var s=await navigator.permissions.query({name:'geolocation'});if(s.state!=='granted')return null;return await new Promise(function(ok){navigator.geolocation.getCurrentPosition(function(g){WJ.me={lat:g.coords.latitude,lng:g.coords.longitude,ac:g.coords.accuracy,t:Date.now()};ok(WJ.me)},function(){ok(null)},{timeout:8000,maximumAge:120000})})}catch(e){return null}}

/* ---------- 찾기 ---------- */
function mpSrX(){var q=$('wjQr');if(q&&!q.hidden){q.hidden=true;$('v-map').classList.remove('mp-sr')}}
var wjfFind=function(v){v=String(v||'').trim();if(!v)return [];var out=[],seen={};wjSites().sites.forEach(function(s){siteSibs(s).forEach(function(p){if(seen[s.r.id])return;var c=ctOf(p)||{};if(choHit(p.name,v)||choHit(p.bizName,v)||choHit(c.contractor,v)||choHit(wjShort(s.r.name),v)){seen[s.r.id]=1;out.push({r:s.r,t:(choHit(c.contractor,v)&&c.contractor?c.contractor+' · ':'')+(p.bizName||p.name),m:1})}})});
  (WJ.rows||[]).forEach(function(r){if(seen[r.id])return;if(choHit(r.name,v)||choHit(wjShort(r.name),v)||choHit(wjDong(r),v)||choHit(r.road,v)){seen[r.id]=1;out.push({r:r})}});return out.slice(0,14)};
function mpSrRow(r,t,x){return '<div class="mp-sr1"><button type="button" data-wjqf="'+esc(r.id)+'"><i style="background:'+(WJ_K[wjKind(r)]||'#64748b')+'">'+wjKindL(r)+'</i><span><b>'+esc(r.name)+'</b><small>'+esc([t||wjDong(r),mpKm(mpDist(r))].filter(Boolean).join(' · '))+'</small></span></button>'+(x?'<button type="button" class="mp-srx" data-mprx="'+esc(r.id)+'" aria-label="지우기">✕</button>':'')+'</div>'}
function mpSr(){var qi=$('wjQ'),qr=$('wjQr'),v=qi.value.trim(),h='';$('wjQx').hidden=!v;if(v){var L=wjfFind(v);h=L.length?L.map(function(o){return mpSrRow(o.r,o.t)}).join(''):'<div class="mini" style="padding:14px">찾는 학교·사업이 없어요. 초성(ㅂㄱㅊ)이나 동네 이름으로도 찾아요.</div>'}
  else{var o=mpLS(),R=o.rec.map(function(x){return wjFind(x.id)}).filter(Boolean),F=Object.keys(o.fav).sort(function(a,b){return o.fav[b]-o.fav[a]}).map(wjFind).filter(Boolean),A=mpRows().slice(0,5);if(F.length)h+='<div class="mp-sh">즐겨찾기</div>'+F.slice(0,6).map(function(r){return mpSrRow(r)}).join('');if(R.length)h+='<div class="mp-sh">최근 본 학교<button type="button" data-mprx="*">모두 지우기</button></div>'+R.slice(0,6).map(function(r){return mpSrRow(r,'',1)}).join('');if(A.length)h+='<div class="mp-sh">감독할 현장</div>'+A.map(function(x){return mpSrRow(x.s.r,(x.ss.lab||WJ_SS[x.ss.k][0]))}).join('');if(!h)h='<div class="mini" style="padding:14px">학교 이름·초성·동네·업체로 찾아요.</div>'}
  qr.innerHTML=h;qr.hidden=false;$('v-map').classList.add('mp-sr')}

/* ---------- 길찾기·로드뷰·공유 ---------- */
var MP_NV={kakao:['카카오맵',function(a,b,n){return 'https://map.kakao.com/link/to/'+encodeURIComponent(n.replace(/,/g,' '))+','+a+','+b}],naver:['네이버지도',function(a,b,n){var q='route/car?dlat='+a+'&dlng='+b+'&dname='+encodeURIComponent(n)+'&appname='+encodeURIComponent(location.origin+location.pathname);return /Android/i.test(navigator.userAgent)?'intent://'+q+'#Intent;scheme=nmap;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.nhn.android.nmap;end':/iPhone|iPad/.test(navigator.userAgent)?'nmap://'+q:'https://map.naver.com/p/search/'+encodeURIComponent(n)}],tmap:['티맵',function(a,b,n){return 'tmap://route?rGoName='+encodeURIComponent(n)+'&rGoX='+b+'&rGoY='+a}]};
function mpNav(a,b,n,ask){var go=function(k){var u=MP_NV[k][1](a,b,n||'목적지');if(/^https/.test(u)){window.open(u,'_blank','noopener');return}location.href=u;setTimeout(function(){if(document.visibilityState==='visible')toast(MP_NV[k][0]+' 앱이 안 열리면 설치돼 있는지 보세요. 다른 앱은 지도 설정 › 길찾기 앱에서 골라요.',4500)},1800)},k=ls('ed-wj-nav');if(!mpPhone()&&!/Mobi/i.test(navigator.userAgent)){go('kakao');return}if(k&&MP_NV[k]&&!ask){go(k);return}
  var ov=budSheet('<div class="es-head"><span class="es-ic">'+ico('nav')+'</span><div><b>길찾기 앱</b><div class="mini">고른 앱을 기억해요. 바꾸려면 지도 설정 › 길찾기 앱.</div></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div class="mp-nv">'+Object.keys(MP_NV).map(function(x){return '<button type="button" data-nv="'+x+'">'+MP_NV[x][0]+'</button>'}).join('')+'</div>');ov.querySelectorAll('[data-nv]').forEach(function(x){x.addEventListener('click',function(){ls('ed-wj-nav',x.dataset.nv);closeSheet();if(a!=null)go(x.dataset.nv);else toast('길찾기 앱을 '+MP_NV[x.dataset.nv][0]+'(으)로 정했어요.')})})}
document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[href*="map.kakao.com/link/to/"]');if(!l||(!mpPhone()&&!/Mobi/i.test(navigator.userAgent)))return;var m=decodeURIComponent(l.href).match(/link\/to\/(.*),([\d.]+),([\d.]+)$/);if(!m)return;e.preventDefault();mpNav(+m[2],+m[3],m[1])});

/* ---------- 거리 재기 ---------- */
function mpMsOn(){MP.ms={P:[],h:[]};var y=$('wjLyM');if(y)y.hidden=true;$('v-map').classList.add('mp-msn');if(!wjfWide())wjsSet('peek');mpMsDraw()}
function mpMsAdd(a,b){MP.ms.P.push([a,b]);mpMsDraw()}
function mpMsDraw(){var M=MP.ms,A=WJ.A,b=$('mpMs');if(!M||!A)return;M.h.forEach(function(h){h.rm()});M.h=[];var d=0;M.P.forEach(function(p,i){if(i)d+=geoDist({lat:M.P[i-1][0],lng:M.P[i-1][1]},{lat:p[0],lng:p[1]});var n=document.createElement('div');n.className='wj-mk';n.innerHTML='<span class="mp-md"></span>'+(i?'<span class="mp-ml">'+mpM(d)+'</span>':'');M.h.push(A.dot(p[0],p[1],n))});if(M.P.length>1)M.h.push(A.line(M.P));
  b.hidden=false;b.innerHTML='<b>'+(M.P.length>1?mpM(d):'지도에서 시작할 곳을 누르세요')+'</b>'+(M.P.length?'<button type="button" data-mpm="z">한 점 지우기</button>':'')+'<button type="button" data-mpm="x">끝내기</button>'}
function mpM(d){return d<1000?d.toFixed(d<100?1:0)+'m':(d/1000).toFixed(2)+'km'}
function mpMsOff(){if(!MP.ms)return;MP.ms.h.forEach(function(h){h.rm()});MP.ms=null;$('mpMs').hidden=true;$('v-map').classList.remove('mp-msn')}

/* ---------- 누르기 ---------- */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-mps],[data-mpfav],[data-mpnav],[data-mprv],[data-mpis],[data-mpshare],[data-mprx],[data-mpo],[data-mpt],[data-mpm],[data-wjln]');if(!b)return;var d=b.dataset,r;
  if(d.mps){if(d.mps==='near'&&!WJ.me){MP.srt='near';wjMe();return}MP.srt=d.mps;wjfHome()}
  else if(d.mpfav){var on=mpFav(d.mpfav);b.textContent=on?'★':'☆';b.setAttribute('aria-pressed',String(on));toast(on?'즐겨찾기에 넣었어요.':'즐겨찾기에서 뺐어요.',1600);wjChips();wjMarks()}
  else if(d.mpnav){r=wjFind(d.mpnav);if(r)mpNav(r.lat,r.lng,r.name)}
  else if(d.mprv){r=wjFind(d.mprv);if(r)window.open('https://map.kakao.com/link/roadview/'+r.lat+','+r.lng,'_blank','noopener')}
  else if(d.mpis){var st=siteById(d.mpis),ps=st?siteSibs(st):[];if(ps.length===1)issueForm(ps[0]);else if(ps.length)mpPick('어느 공종의 지적인가요?',ps,function(p){issueForm(p)})}
  else if(d.mpshare){r=wjFind(d.mpshare);if(!r)return;var t=r.name+'\n'+(r.road||r.jibun||'')+'\nhttps://map.kakao.com/link/map/'+encodeURIComponent(r.name)+','+r.lat+','+r.lng;if(navigator.share)navigator.share({title:r.name,text:t}).catch(function(){});else clipCopy(t).then(function(){toast('학교 이름·주소·지도 주소를 복사했어요.')})}
  else if(d.mprx){var L=mpLS();L.rec=d.mprx==='*'?[]:L.rec.filter(function(x){return x.id!==d.mprx});ls('ed-wjx',JSON.stringify(L));mpSr()}
  else if(d.mpo){var o=mpOpt();o[d.mpo]=o[d.mpo]?0:1;ls('ed-wj-opt',JSON.stringify(o));$('wjLyM').innerHTML=mpLayHtml();wjMarks()}
  else if(d.mpt){if(d.mpt==='ms')mpMsOn();else{$('wjLyM').hidden=true;wjfSettings()}}
  else if(d.mpm){if(d.mpm==='x')mpMsOff();else{MP.ms.P.pop();mpMsDraw()}}
  else if(d.wjln){var p=projById(d.wjln);if(p)wjLink(p)}});
function mpPick(t,ps,cb){var ov=budSheet('<div class="es-head"><span class="es-ic">'+ico('pin')+'</span><div><b>'+esc(t)+'</b></div><button type="button" id="esX" aria-label="닫기">✕</button></div><div class="mp-nv">'+ps.map(function(p,i){return '<button type="button" data-pk="'+i+'">'+esc(p.trade||p.name)+(ps.some(function(q){return q!==p&&q.trade===p.trade})?' <small>'+esc(p.bizName||p.name)+'</small>':'')+'</button>'}).join('')+'</div>');ov.querySelectorAll('[data-pk]').forEach(function(b){b.addEventListener('click',function(){closeSheet();cb(ps[+b.dataset.pk])})})}
var _wjfSettings118=wjfSettings;wjfSettings=function(){_wjfSettings118.apply(this,arguments);var h=document.querySelector('.esheet .es-head');if(h&&mpPhone()){var k=ls('ed-wj-nav');h.insertAdjacentHTML('afterend','<div class="wjs-sec" style="margin-top:4px">길찾기 앱</div><button type="button" class="v7-btn s" id="mpNvC">'+(k&&MP_NV[k]?MP_NV[k][0]:'누를 때 고르기')+' — 바꾸기</button>');$('mpNvC').addEventListener('click',function(){mpNav(null,null,'',true)})}};

/* ---------- 화면 열기: 뼈대·지도를 먼저 띄우고 자료는 오는 대로 ---------- */
var renderMap=async function(){var box=$('v-map');if(!box)return;document.body.classList.add('wjfs');if(!WJ.bm||WJ.bm==='sat'&&!localStorage.getItem('ed-wj-base'))WJ.bm='hyb';var ph=!S.photos;
  if(!box.dataset.wj92){box.dataset.wj92='1';box.innerHTML=wjfHtml();wjsBind();wjsSet('peek');
    $('wjBack').addEventListener('click',function(){if(!bkPrev())setTab(WJ.from&&WJ.from!=='map'?WJ.from:'prog')});
    $('wjLy').addEventListener('click',function(e){e.stopPropagation();var m=$('wjLyM');if(m.hidden)m.innerHTML=mpLayHtml();m.hidden=!m.hidden});
    $('wjLyM').addEventListener('click',function(e){var t=e.target.closest('[data-wjbm]');if(!t)return;WJ.bm=t.dataset.wjbm;ls('ed-wj-base',WJ.bm);wjBase();$('wjLyM').innerHTML=mpLayHtml()});$('wjMeB').addEventListener('click',wjMe);
    box.addEventListener('click',function(e){var m=$('wjLyM');if(m&&!m.hidden&&!e.target.closest('#wjLyM,#wjLy'))m.hidden=true;if(!e.target.closest('.wjf-bar,.wjf-qr'))mpSrX();var t=e.target.closest&&e.target.closest('[data-wjmd],[data-wjf],#wjPhB');if(!t)return;if(t.dataset.wjf){wjPanel(t.dataset.wjf);return}if(t.id==='wjPhB')return;WJ.flt.mode=t.dataset.wjmd;wjRefresh();if(!WJ.sel)mpFit()});
    var qi=$('wjQ'),qr=$('wjQr');qi.addEventListener('focus',mpSr);qi.addEventListener('input',mpSr);$('wjQx').addEventListener('click',function(e){e.preventDefault();qi.value='';qi.focus();mpSr()});
    qi.addEventListener('keydown',function(e){if(e.key==='Enter'){var f=qr.querySelector('[data-wjqf]');if(f)f.click()}else if(e.key==='Escape'){mpSrX();qi.blur()}});
    qr.addEventListener('click',function(e){var t=e.target.closest('[data-wjqf]');if(!t)return;qi.value='';$('wjQx').hidden=true;qi.blur();mpSrX();wjPanel(t.dataset.wjqf)});
    var mk=wjMapMake($('wjMap'));await wjLoad();wjGeoFill();wjfHome();wjChips();wjsSet(WJ.sel?'half':'peek');
    try{WJ.A=await mk;wjBase();if(!WJ.sel)mpFit();wjMarks()}catch(e){var el2=$('wjMap');if(el2)el2.innerHTML='<div class="wj-load">'+esc(e.message||String(e))+'</div>'}}
  else{await wjLoad();if(!WJ.sel)wjfHome();else wjRefresh();wjChips();wjMarks()}
  if(WJ.sel&&!(WJ.snC||{})[WJ.sel]){var r0=WJ.sel;WJ.sel=null;wjPanel(r0,WJ.tab)}if(WJ.A)setTimeout(function(){try{WJ.A.resize();wjsSet(($('wjPn')||{dataset:{}}).dataset.st||'peek')}catch(e){}},80);
  Promise.all([siLoad(),snLoad(),ph?phLoad():0,g2bLoad().catch(function(){}),mpMeQ()]).then(function(){if(S.tab!=='map')return;wjChips();if(ph||WJ.me||!MP.ld){MP.ld=1;wjMarks();if(!WJ.sel)wjfHome()}}).catch(function(e){console.warn(e)})};
var _bkBack118=bkBack;bkBack=function(){if(S.tab==='map'&&!bkTop()){if(MP.ms){mpMsOff();return true}var q=$('wjQr');if(q&&!q.hidden){mpSrX();$('wjQ').value='';$('wjQ').blur();return true}var p=$('wjPn');if(!WJ.sel&&p&&!wjfWide()&&p.dataset.st!=='peek'&&$('wjLyM').hidden){wjsSet('peek');return true}}return _bkBack118.apply(this,arguments)};
